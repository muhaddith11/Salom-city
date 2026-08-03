import { describe, it, expect } from 'vitest';
import { MockCrmProvider, createLeadSafe } from './index';
import { CrmProviderError } from './types';
import type { CrmProvider, LeadInput, LeadResult } from './types';

const sampleLead: LeadInput = {
  name: 'Ali Valiyev',
  phone: '+998901234567',
  project: 'Mavarounnahr 2.0',
  source: 'website',
};

/** Belgilangan marta xato beruvchi, keyin muvaffaqiyat qaytaruvchi provider. */
class FlakyProvider implements CrmProvider {
  readonly name = 'bitrix24' as const;
  public attempts = 0;
  constructor(
    private failTimes: number,
    private retryable = true,
  ) {}

  async createLead(): Promise<LeadResult> {
    this.attempts += 1;
    if (this.attempts <= this.failTimes) {
      throw new CrmProviderError('vaqtincha xato', this.name, {
        retryable: this.retryable,
        statusCode: 503,
      });
    }
    return { id: `ok-${this.attempts}`, provider: this.name };
  }
  async ping() {
    return true;
  }
}

describe('MockCrmProvider', () => {
  it('lead yaratadi va ichki ro‘yxatga qo‘shadi', async () => {
    const mock = new MockCrmProvider();
    const res = await mock.createLead(sampleLead);
    expect(res.provider).toBe('mock');
    expect(res.id).toBeTruthy();
    expect(mock.leads).toHaveLength(1);
    expect(mock.leads[0].name).toBe('Ali Valiyev');
  });
});

describe('createLeadSafe', () => {
  it('birinchi urinishda muvaffaqiyatli bo‘lsa, qayta urinmaydi', async () => {
    const p = new FlakyProvider(0);
    const res = await createLeadSafe(p, sampleLead, { retryDelayMs: 0 });
    expect(res.id).toBe('ok-1');
    expect(p.attempts).toBe(1);
  });

  it('retryable xatolarda backoff bilan qayta uradi', async () => {
    const p = new FlakyProvider(2); // 2 marta xato, 3-da muvaffaqiyat
    const res = await createLeadSafe(p, sampleLead, {
      retries: 3,
      retryDelayMs: 0,
    });
    expect(res.id).toBe('ok-3');
    expect(p.attempts).toBe(3);
  });

  it('retries tugagach oxirgi xatoni tashlaydi', async () => {
    const p = new FlakyProvider(5);
    await expect(
      createLeadSafe(p, sampleLead, { retries: 2, retryDelayMs: 0 }),
    ).rejects.toBeInstanceOf(CrmProviderError);
    // 1 boshlang'ich + 2 qayta urinish = 3 ta chaqiruv
    expect(p.attempts).toBe(3);
  });

  it('retryable=false bo‘lsa umuman qayta urinmaydi', async () => {
    const p = new FlakyProvider(1, false);
    await expect(
      createLeadSafe(p, sampleLead, { retries: 3, retryDelayMs: 0 }),
    ).rejects.toBeInstanceOf(CrmProviderError);
    expect(p.attempts).toBe(1);
  });

  it('barcha urinish muvaffaqiyatsiz bo‘lsa fallback’ga o‘tadi', async () => {
    const p = new FlakyProvider(10);
    const fallback = new MockCrmProvider();
    const res = await createLeadSafe(p, sampleLead, {
      retries: 1,
      retryDelayMs: 0,
      fallback,
    });
    expect(res.provider).toBe('mock');
    expect(fallback.leads).toHaveLength(1);
  });
});
