import { describe, it, expect } from 'vitest';
import {
  isLocked,
  minutesUntilUnlock,
  nextFailedLoginState,
  MAX_FAILED_ATTEMPTS,
} from './lockout';

const now = new Date('2026-01-01T12:00:00Z');

describe('isLocked', () => {
  it('kelajakdagi lockedUntil uchun true', () => {
    const future = new Date(now.getTime() + 5 * 60_000);
    expect(isLocked(future, now)).toBe(true);
  });
  it('o‘tmishdagi lockedUntil uchun false', () => {
    const past = new Date(now.getTime() - 60_000);
    expect(isLocked(past, now)).toBe(false);
  });
  it('null/undefined uchun false', () => {
    expect(isLocked(null, now)).toBe(false);
    expect(isLocked(undefined, now)).toBe(false);
  });
});

describe('minutesUntilUnlock', () => {
  it('qolgan daqiqalarni yuqoriga yaxlitlaydi', () => {
    const until = new Date(now.getTime() + 4 * 60_000 + 1000); // 4 daq 1 son
    expect(minutesUntilUnlock(until, now)).toBe(5);
  });
  it('o‘tib ketgan bo‘lsa 0', () => {
    expect(minutesUntilUnlock(new Date(now.getTime() - 1000), now)).toBe(0);
  });
});

describe('nextFailedLoginState', () => {
  it('limitdan past bo‘lsa bloklamaydi', () => {
    const s = nextFailedLoginState(2, { now });
    expect(s.failedAttempts).toBe(3);
    expect(s.shouldLock).toBe(false);
    expect(s.lockedUntil).toBeNull();
  });

  it('limitga yetganda bloklaydi va lockedUntil qo‘yadi', () => {
    const s = nextFailedLoginState(MAX_FAILED_ATTEMPTS - 1, {
      now,
      lockDurationMinutes: 15,
    });
    expect(s.failedAttempts).toBe(MAX_FAILED_ATTEMPTS);
    expect(s.shouldLock).toBe(true);
    expect(s.lockedUntil).toEqual(new Date(now.getTime() + 15 * 60_000));
  });

  it('maxAttempts’ni override qilish mumkin', () => {
    const s = nextFailedLoginState(2, { now, maxAttempts: 3 });
    expect(s.shouldLock).toBe(true);
  });
});
