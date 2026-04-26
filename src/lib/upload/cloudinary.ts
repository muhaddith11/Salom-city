import crypto from 'node:crypto';

/**
 * Cloudinary signed upload uchun signature yaratish.
 *
 * API secret server-side'da saqlanadi va hech qachon client'ga yuborilmaydi.
 * Client signed URL oladi va keyin Cloudinary'ga to'g'ridan-to'g'ri yuklaydi.
 *
 * Hujjat: https://cloudinary.com/documentation/upload_images#generating_authentication_signatures
 */

export interface CloudinaryConfig {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
}

export function getCloudinaryConfig(): CloudinaryConfig {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      'Cloudinary env variables sozlanmagan: CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET',
    );
  }

  return { cloudName, apiKey, apiSecret };
}

/**
 * Signature'ni yaratadi.
 * Cloudinary qoidasi: param'larni alphabet tartibda joylash,
 * `key1=val1&key2=val2` formatida birlashtirish va oxiriga API secret qo'shish.
 * SHA-1 hash olinadi.
 */
export function signUploadParams(
  params: Record<string, string | number>,
  apiSecret: string,
): string {
  const sorted = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`)
    .join('&');

  return crypto
    .createHash('sha1')
    .update(sorted + apiSecret)
    .digest('hex');
}

/**
 * Signed upload uchun to'liq payload.
 *
 * @param folder - Cloudinary'dagi papka (masalan "salomcity/apartments")
 * @param publicIdPrefix - Fayl nomi uchun prefix (ixtiyoriy)
 */
export function createSignedUploadPayload(
  folder: string,
  publicIdPrefix?: string,
) {
  const config = getCloudinaryConfig();
  const timestamp = Math.floor(Date.now() / 1000);

  const paramsToSign: Record<string, string | number> = {
    timestamp,
    folder,
  };

  if (publicIdPrefix) {
    paramsToSign.public_id = `${publicIdPrefix}-${timestamp}-${crypto.randomBytes(4).toString('hex')}`;
  }

  const signature = signUploadParams(paramsToSign, config.apiSecret);

  return {
    timestamp,
    signature,
    apiKey: config.apiKey,
    cloudName: config.cloudName,
    folder,
    params: publicIdPrefix
      ? { public_id: String(paramsToSign.public_id) }
      : undefined,
  };
}

/**
 * Cloudinary URL dan thumbnail URL yaratadi (transformations).
 * Masalan: /image/upload/v1234/photo.jpg → /image/upload/w_400,h_300,c_fill/v1234/photo.jpg
 */
export function buildThumbnailUrl(
  originalUrl: string,
  opts: { width?: number; height?: number; crop?: 'fill' | 'fit' | 'limit' } = {},
): string {
  const { width = 400, height = 300, crop = 'fill' } = opts;
  const transform = `w_${width},h_${height},c_${crop},q_auto,f_auto`;

  return originalUrl.replace(
    /\/image\/upload\//,
    `/image/upload/${transform}/`,
  );
}

/**
 * Cloudinary'dan rasmni o'chirish uchun signed destroy payload.
 * Server-side'dan chaqiriladi.
 */
export async function destroyImage(publicId: string): Promise<boolean> {
  const config = getCloudinaryConfig();
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = signUploadParams(
    { public_id: publicId, timestamp },
    config.apiSecret,
  );

  const body = new URLSearchParams();
  body.append('public_id', publicId);
  body.append('timestamp', String(timestamp));
  body.append('api_key', config.apiKey);
  body.append('signature', signature);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${config.cloudName}/image/destroy`,
    {
      method: 'POST',
      body,
    },
  );

  if (!res.ok) return false;
  const data = (await res.json()) as { result?: string };
  return data.result === 'ok';
}
