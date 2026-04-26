/**
 * Umumiy CRM tiplari
 * Barcha provider'lar (Bitrix24, AmoCRM, va boshqalar) shu interfeysni implement qiladi.
 */

export type CrmProviderName = 'bitrix24' | 'amocrm' | 'mock';

export interface LeadInput {
  /** Mijoz ismi */
  name: string;
  /** Telefon raqami (E.164 formatida afzal: +998...) */
  phone: string;
  /** Email (majburiy emas) */
  email?: string;
  /** Qiziqtirgan loyiha (masalan: "Mavarounnahr 2.0") */
  project?: string;
  /** Xonadon turi: "2-xonali", "3-xonali", "4-xonali" */
  apartmentType?: string;
  /** Byudjet (USD) */
  budget?: number;
  /** Qo'shimcha izoh / xabar */
  message?: string;
  /** Lead manbai: "website", "instagram", "telegram", "call", ... */
  source?: string;
  /** UTM yorliqlari */
  utm?: {
    source?: string;
    medium?: string;
    campaign?: string;
    term?: string;
    content?: string;
  };
}

export interface LeadResult {
  /** Yaratilgan lead ID si (CRM tizimidagi) */
  id: string;
  /** Qaysi provider orqali yaratildi */
  provider: CrmProviderName;
  /** Lead'ni CRM da ochish uchun URL (agar mavjud bo'lsa) */
  url?: string;
  /** Provider qaytargan raw javob (debug uchun) */
  raw?: unknown;
}

export interface CrmError extends Error {
  provider: CrmProviderName;
  statusCode?: number;
  retryable: boolean;
}

export interface CrmProvider {
  readonly name: CrmProviderName;
  /** Lead yaratish */
  createLead(input: LeadInput): Promise<LeadResult>;
  /** Ulanishni tekshirish (health check) */
  ping(): Promise<boolean>;
}

/**
 * Provider yaratishda ishlatiladigan Error class.
 */
export class CrmProviderError extends Error implements CrmError {
  public readonly provider: CrmProviderName;
  public readonly statusCode?: number;
  public readonly retryable: boolean;

  constructor(
    message: string,
    provider: CrmProviderName,
    options: { statusCode?: number; retryable?: boolean; cause?: unknown } = {},
  ) {
    super(message);
    this.name = 'CrmProviderError';
    this.provider = provider;
    this.statusCode = options.statusCode;
    this.retryable = options.retryable ?? false;
    if (options.cause !== undefined) {
      (this as { cause?: unknown }).cause = options.cause;
    }
  }
}
