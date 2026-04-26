import {
  CrmProvider,
  CrmProviderError,
  CrmProviderName,
  LeadInput,
  LeadResult,
} from './types';

/**
 * Bitrix24 provider konfiguratsiyasi.
 * Webhook URL odatda shunday ko'rinadi:
 *   https://<portal>.bitrix24.ru/rest/<user_id>/<webhook_code>/
 */
export interface Bitrix24Config {
  /** To'liq webhook URL (oxirida "/" bilan) */
  webhookUrl: string;
  /** Lead'ga biriktiriladigan default manager ID (ASSIGNED_BY_ID) */
  assignedById?: number;
  /** So'rov timeout (ms), default 10000 */
  timeoutMs?: number;
}

interface BitrixOkResponse<T> {
  result: T;
  time: { start: number; finish: number; duration: number };
}

interface BitrixErrResponse {
  error: string;
  error_description?: string;
}

export class Bitrix24Provider implements CrmProvider {
  public readonly name: CrmProviderName = 'bitrix24';

  private readonly webhookUrl: string;
  private readonly assignedById?: number;
  private readonly timeoutMs: number;

  constructor(config: Bitrix24Config) {
    if (!config.webhookUrl) {
      throw new CrmProviderError(
        'Bitrix24: webhookUrl talab qilinadi',
        'bitrix24',
      );
    }
    // Oxirida "/" bo'lishini ta'minlaymiz
    this.webhookUrl = config.webhookUrl.endsWith('/')
      ? config.webhookUrl
      : `${config.webhookUrl}/`;
    this.assignedById = config.assignedById;
    this.timeoutMs = config.timeoutMs ?? 10_000;
  }

  async createLead(input: LeadInput): Promise<LeadResult> {
    const fields: Record<string, unknown> = {
      TITLE: this.buildTitle(input),
      NAME: input.name,
      PHONE: [{ VALUE: input.phone, VALUE_TYPE: 'MOBILE' }],
      SOURCE_DESCRIPTION: input.message,
      COMMENTS: this.buildComments(input),
      SOURCE_ID: this.mapSource(input.source),
    };

    if (input.email) {
      fields.EMAIL = [{ VALUE: input.email, VALUE_TYPE: 'WORK' }];
    }
    if (this.assignedById) {
      fields.ASSIGNED_BY_ID = this.assignedById;
    }
    if (input.utm?.source) fields.UTM_SOURCE = input.utm.source;
    if (input.utm?.medium) fields.UTM_MEDIUM = input.utm.medium;
    if (input.utm?.campaign) fields.UTM_CAMPAIGN = input.utm.campaign;
    if (input.utm?.term) fields.UTM_TERM = input.utm.term;
    if (input.utm?.content) fields.UTM_CONTENT = input.utm.content;

    const data = await this.call<number>('crm.lead.add', {
      fields,
      params: { REGISTER_SONET_EVENT: 'Y' },
    });

    const leadId = String(data);
    const portalRoot = this.portalRootUrl();

    return {
      id: leadId,
      provider: this.name,
      url: portalRoot
        ? `${portalRoot}/crm/lead/details/${leadId}/`
        : undefined,
      raw: data,
    };
  }

  async ping(): Promise<boolean> {
    try {
      await this.call<unknown>('profile', {});
      return true;
    } catch {
      return false;
    }
  }

  // ------- internal -------

  private async call<T>(
    method: string,
    body: Record<string, unknown>,
  ): Promise<T> {
    const url = `${this.webhookUrl}${method}.json`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: controller.signal,
      });

      const json = (await res.json()) as
        | BitrixOkResponse<T>
        | BitrixErrResponse;

      if (!res.ok || 'error' in json) {
        const err = json as BitrixErrResponse;
        throw new CrmProviderError(
          `Bitrix24 xatolik: ${err.error ?? res.statusText}${
            err.error_description ? ` — ${err.error_description}` : ''
          }`,
          'bitrix24',
          { statusCode: res.status, retryable: res.status >= 500 },
        );
      }

      return (json as BitrixOkResponse<T>).result;
    } catch (e) {
      if (e instanceof CrmProviderError) throw e;
      if ((e as Error).name === 'AbortError') {
        throw new CrmProviderError('Bitrix24: so\'rov timeout', 'bitrix24', {
          retryable: true,
        });
      }
      throw new CrmProviderError(
        `Bitrix24 tarmoq xatosi: ${(e as Error).message}`,
        'bitrix24',
        { retryable: true, cause: e },
      );
    } finally {
      clearTimeout(timer);
    }
  }

  private buildTitle(input: LeadInput): string {
    const parts = ['Salom City — Yangi lead'];
    if (input.project) parts.push(input.project);
    if (input.apartmentType) parts.push(input.apartmentType);
    return parts.join(' | ');
  }

  private buildComments(input: LeadInput): string {
    const lines: string[] = [];
    if (input.project) lines.push(`Loyiha: ${input.project}`);
    if (input.apartmentType) lines.push(`Xonadon: ${input.apartmentType}`);
    if (input.budget) lines.push(`Byudjet: $${input.budget.toLocaleString()}`);
    if (input.message) lines.push(`Xabar: ${input.message}`);
    if (input.utm?.source) {
      const utm = [
        input.utm.source,
        input.utm.medium,
        input.utm.campaign,
      ]
        .filter(Boolean)
        .join(' / ');
      lines.push(`UTM: ${utm}`);
    }
    return lines.join('\n');
  }

  private mapSource(source?: string): string {
    // Bitrix24 ning standart SOURCE_ID qiymatlari
    switch (source) {
      case 'call':
        return 'CALL';
      case 'email':
        return 'EMAIL';
      case 'website':
        return 'WEB';
      case 'instagram':
      case 'facebook':
      case 'telegram':
        return 'OTHER';
      default:
        return 'WEB';
    }
  }

  private portalRootUrl(): string | null {
    try {
      const u = new URL(this.webhookUrl);
      return `${u.protocol}//${u.host}`;
    } catch {
      return null;
    }
  }
}
