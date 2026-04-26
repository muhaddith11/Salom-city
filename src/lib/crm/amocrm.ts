import {
  CrmProvider,
  CrmProviderError,
  CrmProviderName,
  LeadInput,
  LeadResult,
} from './types';

/**
 * AmoCRM provider konfiguratsiyasi.
 *
 * AmoCRM odatda Long-lived Access Token (integratsiya sozlamalaridan olinadi)
 * yoki OAuth2 access token ishlatadi. Token muddati tugaganda refresh qilish
 * API-darajasida qilinadi (refreshToken callback orqali).
 */
export interface AmoCrmConfig {
  /** AmoCRM subdomen: "salomcity" (salomcity.amocrm.ru uchun) */
  subdomain: string;
  /** Access token (Bearer) */
  accessToken: string;
  /** Responsible user ID (manager) — lead shu userga biriktiriladi */
  responsibleUserId?: number;
  /** Pipeline ID (voronka) — qaysi pipeline'ga qo'shiladi */
  pipelineId?: number;
  /** Dastlabki bosqich ID si (status_id) */
  statusId?: number;
  /**
   * Custom field ID lari — AmoCRM'da har bir maydon ID orqali ishlaydi.
   * Admin panelda `Sozlamalar → Maydonlar` dan olinadi.
   */
  customFieldIds?: {
    project?: number;
    apartmentType?: number;
    budget?: number;
    utmSource?: number;
    utmMedium?: number;
    utmCampaign?: number;
  };
  /** So'rov timeout (ms), default 10000 */
  timeoutMs?: number;
  /** Domen: ru | com (default ru) — .ru yoki kommerciya .com uchun */
  domain?: 'ru' | 'com';
  /**
   * Token yangilash uchun callback (ixtiyoriy).
   * 401 qaytganda chaqiriladi va yangi accessToken qaytarilishi kutiladi.
   */
  onTokenRefresh?: () => Promise<string>;
}

// AmoCRM javob tiplari (soddalashtirilgan)
interface AmoEmbedded<T> {
  _embedded: { [key: string]: T[] };
}
interface AmoLeadCreated {
  id: number;
  request_id?: string;
}
interface AmoContactCreated {
  id: number;
  request_id?: string;
}
interface AmoErrorResponse {
  status?: number;
  title?: string;
  detail?: string;
  'validation-errors'?: unknown;
}

export class AmoCrmProvider implements CrmProvider {
  public readonly name: CrmProviderName = 'amocrm';

  private readonly baseUrl: string;
  private accessToken: string;
  private readonly responsibleUserId?: number;
  private readonly pipelineId?: number;
  private readonly statusId?: number;
  private readonly customFieldIds: NonNullable<AmoCrmConfig['customFieldIds']>;
  private readonly timeoutMs: number;
  private readonly onTokenRefresh?: () => Promise<string>;

  constructor(config: AmoCrmConfig) {
    if (!config.subdomain) {
      throw new CrmProviderError(
        'AmoCRM: subdomain talab qilinadi',
        'amocrm',
      );
    }
    if (!config.accessToken) {
      throw new CrmProviderError(
        'AmoCRM: accessToken talab qilinadi',
        'amocrm',
      );
    }

    const domain = config.domain ?? 'ru';
    this.baseUrl = `https://${config.subdomain}.amocrm.${domain}`;
    this.accessToken = config.accessToken;
    this.responsibleUserId = config.responsibleUserId;
    this.pipelineId = config.pipelineId;
    this.statusId = config.statusId;
    this.customFieldIds = config.customFieldIds ?? {};
    this.timeoutMs = config.timeoutMs ?? 10_000;
    this.onTokenRefresh = config.onTokenRefresh;
  }

  async createLead(input: LeadInput): Promise<LeadResult> {
    // AmoCRM da contact va lead alohida. Avval contact yaratamiz, keyin uni lead'ga biriktiramiz.
    const contactId = await this.createContact(input);
    const leadId = await this.createLeadEntity(input, contactId);

    return {
      id: String(leadId),
      provider: this.name,
      url: `${this.baseUrl}/leads/detail/${leadId}`,
      raw: { leadId, contactId },
    };
  }

  async ping(): Promise<boolean> {
    try {
      await this.request<unknown>('GET', '/api/v4/account');
      return true;
    } catch {
      return false;
    }
  }

  // ------- internal: contact -------

  private async createContact(input: LeadInput): Promise<number> {
    const customFields: unknown[] = [
      {
        field_code: 'PHONE',
        values: [{ value: input.phone, enum_code: 'MOB' }],
      },
    ];
    if (input.email) {
      customFields.push({
        field_code: 'EMAIL',
        values: [{ value: input.email, enum_code: 'WORK' }],
      });
    }

    const body: unknown[] = [
      {
        name: input.name,
        responsible_user_id: this.responsibleUserId,
        custom_fields_values: customFields,
      },
    ];

    const res = await this.request<AmoEmbedded<AmoContactCreated>>(
      'POST',
      '/api/v4/contacts',
      body,
    );
    const contact = res._embedded?.contacts?.[0];
    if (!contact?.id) {
      throw new CrmProviderError(
        'AmoCRM: contact yaratilmadi (javobda ID yo\'q)',
        'amocrm',
      );
    }
    return contact.id;
  }

  // ------- internal: lead -------

  private async createLeadEntity(
    input: LeadInput,
    contactId: number,
  ): Promise<number> {
    const customFieldsValues: Array<{
      field_id: number;
      values: Array<{ value: string | number }>;
    }> = [];

    const pushCF = (id: number | undefined, value: string | number | undefined) => {
      if (id && value !== undefined && value !== null && value !== '') {
        customFieldsValues.push({ field_id: id, values: [{ value }] });
      }
    };

    pushCF(this.customFieldIds.project, input.project);
    pushCF(this.customFieldIds.apartmentType, input.apartmentType);
    pushCF(this.customFieldIds.budget, input.budget);
    pushCF(this.customFieldIds.utmSource, input.utm?.source);
    pushCF(this.customFieldIds.utmMedium, input.utm?.medium);
    pushCF(this.customFieldIds.utmCampaign, input.utm?.campaign);

    const leadBody: Record<string, unknown> = {
      name: this.buildLeadName(input),
      _embedded: {
        contacts: [{ id: contactId }],
      },
    };

    if (this.responsibleUserId) {
      leadBody.responsible_user_id = this.responsibleUserId;
    }
    if (this.pipelineId) leadBody.pipeline_id = this.pipelineId;
    if (this.statusId) leadBody.status_id = this.statusId;
    if (customFieldsValues.length > 0) {
      leadBody.custom_fields_values = customFieldsValues;
    }
    if (input.message) {
      // AmoCRM'da message "note" sifatida biriktiriladi, lekin soddalik uchun
      // lead nomiga ham qo'shib yuboramiz
    }

    const res = await this.request<AmoEmbedded<AmoLeadCreated>>(
      'POST',
      '/api/v4/leads',
      [leadBody],
    );
    const lead = res._embedded?.leads?.[0];
    if (!lead?.id) {
      throw new CrmProviderError(
        'AmoCRM: lead yaratilmadi (javobda ID yo\'q)',
        'amocrm',
      );
    }

    // Agar message bo'lsa, unga note sifatida qo'shamiz (best-effort)
    if (input.message) {
      await this.addNote(lead.id, input.message).catch(() => {
        // Note yaratilmasa lead baribir yaratilgan — jim ketamiz
      });
    }

    return lead.id;
  }

  private async addNote(leadId: number, text: string): Promise<void> {
    const body = [
      {
        entity_id: leadId,
        note_type: 'common',
        params: { text },
      },
    ];
    await this.request('POST', `/api/v4/leads/${leadId}/notes`, body);
  }

  // ------- internal: http -------

  private async request<T>(
    method: 'GET' | 'POST' | 'PATCH' | 'DELETE',
    path: string,
    body?: unknown,
    isRetry = false,
  ): Promise<T> {
    const url = `${this.baseUrl}${path}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.accessToken}`,
        },
        body: body !== undefined ? JSON.stringify(body) : undefined,
        signal: controller.signal,
      });

      // 401 — token eskirgan, refresh qilishga urinamiz
      if (res.status === 401 && !isRetry && this.onTokenRefresh) {
        try {
          this.accessToken = await this.onTokenRefresh();
          return await this.request<T>(method, path, body, true);
        } catch (e) {
          throw new CrmProviderError(
            'AmoCRM: token yangilanmadi',
            'amocrm',
            { statusCode: 401, retryable: false, cause: e },
          );
        }
      }

      // 204 No Content
      if (res.status === 204) return undefined as T;

      const text = await res.text();
      const json = text ? (JSON.parse(text) as T | AmoErrorResponse) : (undefined as T);

      if (!res.ok) {
        const err = (json as AmoErrorResponse) ?? {};
        throw new CrmProviderError(
          `AmoCRM xatolik: ${err.title ?? res.statusText}${
            err.detail ? ` — ${err.detail}` : ''
          }`,
          'amocrm',
          {
            statusCode: res.status,
            retryable: res.status >= 500 || res.status === 429,
          },
        );
      }

      return json as T;
    } catch (e) {
      if (e instanceof CrmProviderError) throw e;
      if ((e as Error).name === 'AbortError') {
        throw new CrmProviderError('AmoCRM: so\'rov timeout', 'amocrm', {
          retryable: true,
        });
      }
      throw new CrmProviderError(
        `AmoCRM tarmoq xatosi: ${(e as Error).message}`,
        'amocrm',
        { retryable: true, cause: e },
      );
    } finally {
      clearTimeout(timer);
    }
  }

  private buildLeadName(input: LeadInput): string {
    const parts = ['Salom City'];
    if (input.project) parts.push(input.project);
    if (input.apartmentType) parts.push(input.apartmentType);
    parts.push(input.name);
    return parts.join(' — ');
  }
}
