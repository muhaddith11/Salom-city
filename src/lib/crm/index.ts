/**
 * CRM factory — konfiguratsiya asosida kerakli provider'ni tanlaydi.
 *
 * Env o'zgaruvchilari:
 *   CRM_PROVIDER        = "bitrix24" | "amocrm" | "mock"
 *   # Bitrix24:
 *   BITRIX24_WEBHOOK_URL
 *   BITRIX24_ASSIGNED_BY_ID
 *   # AmoCRM:
 *   AMOCRM_SUBDOMAIN
 *   AMOCRM_ACCESS_TOKEN
 *   AMOCRM_RESPONSIBLE_USER_ID
 *   AMOCRM_PIPELINE_ID
 *   AMOCRM_STATUS_ID
 *   AMOCRM_DOMAIN              ("ru" | "com")
 *   AMOCRM_CF_PROJECT          (custom field ID)
 *   AMOCRM_CF_APARTMENT
 *   AMOCRM_CF_BUDGET
 *   AMOCRM_CF_UTM_SOURCE
 *   AMOCRM_CF_UTM_MEDIUM
 *   AMOCRM_CF_UTM_CAMPAIGN
 */

import { AmoCrmProvider, AmoCrmConfig } from './amocrm';
import { Bitrix24Provider, Bitrix24Config } from './bitrix24';
import {
  CrmProvider,
  CrmProviderError,
  CrmProviderName,
  LeadInput,
  LeadResult,
} from './types';

export * from './types';
export { AmoCrmProvider } from './amocrm';
export { Bitrix24Provider } from './bitrix24';

/** Testlar va offline rejim uchun mock provider */
export class MockCrmProvider implements CrmProvider {
  public readonly name: CrmProviderName = 'mock';
  private counter = 1000;
  public readonly leads: Array<LeadInput & { id: string; createdAt: Date }> = [];

  async createLead(input: LeadInput): Promise<LeadResult> {
    const id = String(++this.counter);
    this.leads.push({ ...input, id, createdAt: new Date() });
    // eslint-disable-next-line no-console
    console.log('[MockCRM] Lead yaratildi:', id, input);
    return { id, provider: this.name, raw: { mocked: true } };
  }

  async ping(): Promise<boolean> {
    return true;
  }
}

type Env = Record<string, string | undefined>;

function readEnv(): Env {
  if (typeof process !== 'undefined' && process.env) return process.env;
  return {};
}

function parseIntOrUndef(v: string | undefined): number | undefined {
  if (!v) return undefined;
  const n = Number.parseInt(v, 10);
  return Number.isFinite(n) ? n : undefined;
}

/**
 * Env asosida provider yaratadi.
 * Agar `env.CRM_PROVIDER` berilmagan bo'lsa — mock qaytaradi.
 */
export function createCrmProvider(env: Env = readEnv()): CrmProvider {
  const name = (env.CRM_PROVIDER ?? 'mock').toLowerCase() as CrmProviderName;

  switch (name) {
    case 'bitrix24': {
      if (!env.BITRIX24_WEBHOOK_URL) {
        throw new CrmProviderError(
          'BITRIX24_WEBHOOK_URL belgilanmagan',
          'bitrix24',
        );
      }
      const config: Bitrix24Config = {
        webhookUrl: env.BITRIX24_WEBHOOK_URL,
        assignedById: parseIntOrUndef(env.BITRIX24_ASSIGNED_BY_ID),
      };
      return new Bitrix24Provider(config);
    }

    case 'amocrm': {
      if (!env.AMOCRM_SUBDOMAIN || !env.AMOCRM_ACCESS_TOKEN) {
        throw new CrmProviderError(
          'AMOCRM_SUBDOMAIN va AMOCRM_ACCESS_TOKEN talab qilinadi',
          'amocrm',
        );
      }
      const config: AmoCrmConfig = {
        subdomain: env.AMOCRM_SUBDOMAIN,
        accessToken: env.AMOCRM_ACCESS_TOKEN,
        responsibleUserId: parseIntOrUndef(env.AMOCRM_RESPONSIBLE_USER_ID),
        pipelineId: parseIntOrUndef(env.AMOCRM_PIPELINE_ID),
        statusId: parseIntOrUndef(env.AMOCRM_STATUS_ID),
        domain: (env.AMOCRM_DOMAIN as 'ru' | 'com') ?? 'ru',
        customFieldIds: {
          project: parseIntOrUndef(env.AMOCRM_CF_PROJECT),
          apartmentType: parseIntOrUndef(env.AMOCRM_CF_APARTMENT),
          budget: parseIntOrUndef(env.AMOCRM_CF_BUDGET),
          utmSource: parseIntOrUndef(env.AMOCRM_CF_UTM_SOURCE),
          utmMedium: parseIntOrUndef(env.AMOCRM_CF_UTM_MEDIUM),
          utmCampaign: parseIntOrUndef(env.AMOCRM_CF_UTM_CAMPAIGN),
        },
      };
      return new AmoCrmProvider(config);
    }

    case 'mock':
      return new MockCrmProvider();

    default:
      throw new CrmProviderError(
        `Noma'lum CRM_PROVIDER: "${name}". Ruxsat etilganlar: bitrix24, amocrm, mock`,
        'mock' as CrmProviderName,
      );
  }
}

// ------- High-level API: retry + fallback -------

export interface CreateLeadOptions {
  /** Xatolik bo'lganda necha marta qayta urinish (faqat retryable xatoliklarda). Default 2 */
  retries?: number;
  /** Urinishlar orasidagi base delay (ms), exponential backoff. Default 500 */
  retryDelayMs?: number;
  /** Primary xatolik bersa, fallback provider ishlatish (masalan, DB'ga saqlash) */
  fallback?: CrmProvider;
}

async function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

/**
 * Lead yaratishni retry + fallback bilan o'rab oladi.
 * — Retryable xatolarda (timeout, 5xx, 429) exponential backoff bilan qayta uradi.
 * — Barcha urinishlar muvaffaqiyatsiz bo'lsa va `fallback` berilgan bo'lsa, unga o'tadi.
 */
export async function createLeadSafe(
  provider: CrmProvider,
  input: LeadInput,
  options: CreateLeadOptions = {},
): Promise<LeadResult> {
  const retries = options.retries ?? 2;
  const baseDelay = options.retryDelayMs ?? 500;

  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await provider.createLead(input);
    } catch (e) {
      lastError = e;
      const isRetryable =
        e instanceof CrmProviderError ? e.retryable : true;
      if (!isRetryable || attempt === retries) break;
      await sleep(baseDelay * Math.pow(2, attempt));
    }
  }

  if (options.fallback) {
    // eslint-disable-next-line no-console
    console.warn(
      `[CRM] Primary provider "${provider.name}" ishlamadi, fallback ishlatilmoqda:`,
      (lastError as Error)?.message,
    );
    return options.fallback.createLead(input);
  }

  throw lastError;
}
