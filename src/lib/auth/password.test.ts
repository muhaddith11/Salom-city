import { describe, it, expect } from 'vitest';
import {
  hashPassword,
  verifyPassword,
  checkPasswordStrength,
} from './password';

describe('hashPassword / verifyPassword', () => {
  it('to‘g‘ri parolni tasdiqlaydi', async () => {
    const hash = await hashPassword('Str0ng!Pass');
    expect(hash).not.toBe('Str0ng!Pass');
    expect(await verifyPassword('Str0ng!Pass', hash)).toBe(true);
  });

  it('noto‘g‘ri parolni rad etadi', async () => {
    const hash = await hashPassword('Str0ng!Pass');
    expect(await verifyPassword('boshqa-parol', hash)).toBe(false);
  });

  it('8 belgidan qisqa parolda xato tashlaydi', async () => {
    await expect(hashPassword('qisqa')).rejects.toThrow();
  });

  it('buzuq hash uchun false qaytaradi (xato tashlamaydi)', async () => {
    expect(await verifyPassword('parol', 'not-a-valid-hash')).toBe(false);
  });
});

describe('checkPasswordStrength', () => {
  it('bo‘sh/zaif parolga past skor beradi', () => {
    const r = checkPasswordStrength('abc');
    expect(r.score).toBeLessThanOrEqual(1);
    expect(r.issues.length).toBeGreaterThan(0);
  });

  it('kuchli parolga yuqori skor beradi', () => {
    const r = checkPasswordStrength('Str0ng!Password');
    expect(r.score).toBeGreaterThanOrEqual(3);
  });

  it('skor har doim 0..4 oralig‘ida', () => {
    const r = checkPasswordStrength('Aa1!Aa1!Aa1!');
    expect(r.score).toBeGreaterThanOrEqual(0);
    expect(r.score).toBeLessThanOrEqual(4);
    expect(r.message).toBeTruthy();
  });
});
