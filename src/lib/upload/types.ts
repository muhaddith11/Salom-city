/**
 * Upload tizimi uchun tiplar.
 */

export interface UploadSignature {
  /** Timestamp (Unix seconds) */
  timestamp: number;
  /** Cloudinary'ga yuboriladigan signature */
  signature: string;
  /** API key (public) */
  apiKey: string;
  /** Cloud name (public) */
  cloudName: string;
  /** Qaysi papkaga yuklanadi */
  folder: string;
  /** Qo\u2018shimcha parametrlar (masalan upload_preset) */
  params?: Record<string, string>;
}

export interface UploadedFile {
  /** Cloudinary URL (asl rasm) */
  url: string;
  /** Secure URL (https) */
  secureUrl: string;
  /** Thumbnail URL (400x300 crop) */
  thumbUrl: string;
  /** Cloudinary public_id (o'chirish uchun kerak) */
  publicId: string;
  /** Asl fayl nomi */
  originalFilename: string;
  /** Bytes */
  size: number;
  /** Format: jpg, png, webp */
  format: string;
  /** O'lchamlari */
  width: number;
  height: number;
}

/** Upload jarayonida holati */
export type UploadStatus =
  | { kind: 'idle' }
  | { kind: 'uploading'; progress: number }
  | { kind: 'success'; file: UploadedFile }
  | { kind: 'error'; message: string };
