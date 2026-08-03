import { describe, it, expect } from 'vitest';
import { signUploadParams, buildThumbnailUrl } from './cloudinary';

describe('signUploadParams', () => {
  const secret = 'test-secret';

  it('SHA-1 hex (40 belgi) qaytaradi', () => {
    const sig = signUploadParams({ timestamp: 123, folder: 'a' }, secret);
    expect(sig).toMatch(/^[a-f0-9]{40}$/);
  });

  it('deterministik — bir xil kirim bir xil imzo', () => {
    const a = signUploadParams({ timestamp: 1, folder: 'x' }, secret);
    const b = signUploadParams({ timestamp: 1, folder: 'x' }, secret);
    expect(a).toBe(b);
  });

  it('param tartibiga bog‘liq emas (alfavit bo‘yicha saralanadi)', () => {
    const a = signUploadParams({ folder: 'x', timestamp: 1 }, secret);
    const b = signUploadParams({ timestamp: 1, folder: 'x' }, secret);
    expect(a).toBe(b);
  });

  it('boshqa secret — boshqa imzo', () => {
    const a = signUploadParams({ timestamp: 1 }, 'secret-1');
    const b = signUploadParams({ timestamp: 1 }, 'secret-2');
    expect(a).not.toBe(b);
  });

  it('bo‘sh qiymatli paramlarni imzodan chiqaradi', () => {
    const withEmpty = signUploadParams(
      { timestamp: 1, folder: '' },
      secret,
    );
    const without = signUploadParams({ timestamp: 1 }, secret);
    expect(withEmpty).toBe(without);
  });
});

describe('buildThumbnailUrl', () => {
  it('upload segmentiga transformatsiya qo‘shadi', () => {
    const url =
      'https://res.cloudinary.com/demo/image/upload/v1234/photo.jpg';
    const thumb = buildThumbnailUrl(url, { width: 400, height: 300 });
    expect(thumb).toContain('/image/upload/w_400,h_300,c_fill,q_auto,f_auto/');
    expect(thumb).toContain('v1234/photo.jpg');
  });

  it('standart o‘lchamlarni qo‘llaydi', () => {
    const url =
      'https://res.cloudinary.com/demo/image/upload/v1/a.png';
    expect(buildThumbnailUrl(url)).toContain('w_400,h_300,c_fill');
  });
});
