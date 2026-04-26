import { UploadedFile, UploadSignature } from './types';

function buildThumbnailUrl(
  originalUrl: string,
  opts: { width?: number; height?: number; crop?: 'fill' | 'fit' | 'limit' } = {},
): string {
  const { width = 400, height = 300, crop = 'fill' } = opts;
  const transform = `w_${width},h_${height},c_${crop},q_auto,f_auto`;
  return originalUrl.replace(/\/image\/upload\//, `/image/upload/${transform}/`);
}

/**
 * Faylni Cloudinary'ga to'g'ridan-to'g'ri yuklaydi.
 * Avval server'dan signature oladi, keyin to'g'ridan-to'g'ri Cloudinary'ga POST qiladi.
 */

interface UploadOptions {
  file: File;
  folder?: string;
  /** Progress callback (0-100) */
  onProgress?: (percent: number) => void;
  /** Abort signal — cancellation uchun */
  signal?: AbortSignal;
}

// Fayl turlari validatsiyasi
const ALLOWED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
];
const MAX_SIZE_MB = 10;

export class UploadError extends Error {
  constructor(message: string, public readonly code?: string) {
    super(message);
    this.name = 'UploadError';
  }
}

/**
 * Faylni validatsiya qiladi.
 */
export function validateFile(file: File): void {
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new UploadError(
      `Fayl turi qo\u2018llab-quvvatlanmaydi. Ruxsat etilgan: JPEG, PNG, WebP, GIF`,
      'INVALID_TYPE',
    );
  }
  const sizeMb = file.size / (1024 * 1024);
  if (sizeMb > MAX_SIZE_MB) {
    throw new UploadError(
      `Fayl hajmi ${MAX_SIZE_MB}MB dan oshmasligi kerak (${sizeMb.toFixed(1)}MB)`,
      'FILE_TOO_LARGE',
    );
  }
}

/**
 * Signature serverdan oladi.
 */
async function fetchSignature(folder?: string): Promise<UploadSignature> {
  const res = await fetch('/api/admin/upload/sign', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ folder }),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new UploadError(
      data.error ?? 'Signature olib bo\u2018lmadi',
      'SIGN_FAILED',
    );
  }

  return (await res.json()) as UploadSignature;
}

/**
 * Cloudinary javobidan UploadedFile obyekti yaratadi.
 */
interface CloudinaryUploadResponse {
  public_id: string;
  secure_url: string;
  url: string;
  bytes: number;
  format: string;
  width: number;
  height: number;
  original_filename: string;
}

function parseResponse(data: CloudinaryUploadResponse): UploadedFile {
  return {
    url: data.url,
    secureUrl: data.secure_url,
    thumbUrl: buildThumbnailUrl(data.secure_url, {
      width: 400,
      height: 300,
      crop: 'fill',
    }),
    publicId: data.public_id,
    originalFilename: data.original_filename,
    size: data.bytes,
    format: data.format,
    width: data.width,
    height: data.height,
  };
}

/**
 * Asosiy upload funksiyasi — XHR bilan, progress bilan.
 */
export function uploadToCloudinary({
  file,
  folder,
  onProgress,
  signal,
}: UploadOptions): Promise<UploadedFile> {
  validateFile(file);

  return new Promise(async (resolve, reject) => {
    try {
      const sig = await fetchSignature(folder);

      const form = new FormData();
      form.append('file', file);
      form.append('api_key', sig.apiKey);
      form.append('timestamp', String(sig.timestamp));
      form.append('signature', sig.signature);
      form.append('folder', sig.folder);
      if (sig.params) {
        for (const [k, v] of Object.entries(sig.params)) {
          form.append(k, v);
        }
      }

      const xhr = new XMLHttpRequest();
      xhr.open(
        'POST',
        `https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`,
      );

      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable && onProgress) {
          const percent = Math.round((e.loaded / e.total) * 100);
          onProgress(percent);
        }
      });

      xhr.addEventListener('load', () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            const data = JSON.parse(xhr.responseText) as CloudinaryUploadResponse;
            resolve(parseResponse(data));
          } catch {
            reject(new UploadError('Javobni parse qilib bo\u2018lmadi', 'PARSE_ERROR'));
          }
        } else {
          try {
            const errData = JSON.parse(xhr.responseText) as { error?: { message?: string } };
            reject(
              new UploadError(
                errData.error?.message ?? `Yuklash xatosi: ${xhr.status}`,
                'UPLOAD_FAILED',
              ),
            );
          } catch {
            reject(new UploadError(`Yuklash xatosi: ${xhr.status}`, 'UPLOAD_FAILED'));
          }
        }
      });

      xhr.addEventListener('error', () => {
        reject(new UploadError('Tarmoq xatosi', 'NETWORK_ERROR'));
      });

      xhr.addEventListener('abort', () => {
        reject(new UploadError('Yuklash bekor qilindi', 'ABORTED'));
      });

      // AbortSignal qo'llab-quvvatlash
      if (signal) {
        if (signal.aborted) {
          xhr.abort();
          return;
        }
        signal.addEventListener('abort', () => xhr.abort());
      }

      xhr.send(form);
    } catch (e) {
      reject(e);
    }
  });
}

/**
 * Cloudinary'dan rasmni o'chiradi (admin API orqali).
 */
export async function deleteFromCloudinary(publicId: string): Promise<boolean> {
  const res = await fetch('/api/admin/upload/destroy', {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ publicId }),
  });
  return res.ok;
}

// cloudinary.ts dagi buildThumbnailUrl'ni re-export qilamiz (client ham ishlatishi mumkin)
export { buildThumbnailUrl };
