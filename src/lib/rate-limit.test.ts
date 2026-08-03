import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { rateLimit, getClientIp } from './rate-limit';

describe('rateLimit', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('limitgacha bo‘lgan so‘rovlarga ruxsat beradi', () => {
    const opts = { limit: 3, windowMs: 60_000 };
    const key = 'ip:test-allow';
    expect(rateLimit(key, opts).success).toBe(true);
    expect(rateLimit(key, opts).success).toBe(true);
    const third = rateLimit(key, opts);
    expect(third.success).toBe(true);
    expect(third.remaining).toBe(0);
  });

  it('limitdan oshsa bloklaydi va retryAfter qaytaradi', () => {
    const opts = { limit: 2, windowMs: 60_000 };
    const key = 'ip:test-block';
    rateLimit(key, opts);
    rateLimit(key, opts);
    const blocked = rateLimit(key, opts);
    expect(blocked.success).toBe(false);
    expect(blocked.remaining).toBe(0);
    expect(blocked.retryAfterSec).toBeGreaterThan(0);
  });

  it('oyna tugagach hisoblagich tiklanadi', () => {
    const opts = { limit: 1, windowMs: 60_000 };
    const key = 'ip:test-reset';
    expect(rateLimit(key, opts).success).toBe(true);
    expect(rateLimit(key, opts).success).toBe(false);
    // Oynadan keyinga o'tamiz
    vi.advanceTimersByTime(60_001);
    expect(rateLimit(key, opts).success).toBe(true);
  });

  it('turli key’lar bir-biriga ta’sir qilmaydi', () => {
    const opts = { limit: 1, windowMs: 60_000 };
    expect(rateLimit('ip:a', opts).success).toBe(true);
    expect(rateLimit('ip:b', opts).success).toBe(true);
    expect(rateLimit('ip:a', opts).success).toBe(false);
  });
});

describe('getClientIp', () => {
  it('x-forwarded-for dagi birinchi IP’ni oladi', () => {
    const req = new Request('http://x', {
      headers: { 'x-forwarded-for': '203.0.113.7, 10.0.0.1' },
    });
    expect(getClientIp(req)).toBe('203.0.113.7');
  });

  it('x-real-ip’ga fallback qiladi', () => {
    const req = new Request('http://x', {
      headers: { 'x-real-ip': '198.51.100.9' },
    });
    expect(getClientIp(req)).toBe('198.51.100.9');
  });

  it('header bo‘lmasa "unknown" qaytaradi', () => {
    expect(getClientIp(new Request('http://x'))).toBe('unknown');
  });
});
