/**
 * Apartment ma'lumot tiplari.
 * Backend (DB yoki CMS) shu shakldagi obyekt qaytarishi kerak.
 */

export interface ApartmentImage {
  /** To'liq rasm URL */
  src: string;
  /** Alt matn (erkin til — odatda uz) */
  alt: string;
  /** Thumbnail URL (ixtiyoriy — bo'lmasa `src` ishlatiladi) */
  thumb?: string;
}

export interface Apartment {
  /** Noyob ID (DB'dan) */
  id: string;
  /** Marketing kodi, masalan "3B" yoki "2A" */
  code: string;
  /** Xonadon nomi, masalan "3 xonali uy" */
  name: string;
  /** Loyiha nomi — "Mavarounnahr 2.0" */
  project: string;
  /** Binoning raqami yoki bloki */
  building?: string;
  /** Qavat */
  floor?: number;
  /** Umumiy maydoni (m²) */
  area: number;
  /** Xonalar soni */
  rooms: number;
  /** Narxi (USD) */
  price?: number;
  /** m² uchun narx (USD) — agar berilmasa price/area dan hisoblanadi */
  pricePerSqm?: number;
  /** Status: sotuvda, band qilingan, sotilgan */
  status: 'available' | 'reserved' | 'sold';
  /** Qisqa tavsif */
  description?: string;

  /** Xonadon galereyasi (interyer fotolar) */
  gallery: ApartmentImage[];
  /** 2D plan rasmi (odatda yuqori sifatli PNG/JPG) */
  floorPlan: {
    src: string;
    alt: string;
  };
  /**
   * 3D model URL (.glb yoki .gltf).
   * Agar berilmasa, 3D tab ko'rsatilmaydi.
   */
  model3d?: {
    src: string;
    /** poster rasmi — model yuklangunga qadar ko'rsatiladi */
    poster?: string;
  };

  /** Xonalar ro'yxati va maydonlari */
  rooms_detail?: Array<{
    name: string;
    area: number;
  }>;

  /** Xususiyatlar — checklist sifatida ko'rsatiladi */
  features?: string[];
}

/** Lead form jo'natadigan payload */
export interface ApartmentLeadPayload {
  name: string;
  phone: string;
  message?: string;
  apartmentId: string;
  apartmentCode: string;
  project: string;
  /**
   * Honeypot — foydalanuvchiga ko'rinmaydigan maydon.
   * Odam bo'sh qoldiradi, bot esa to'ldiradi. Server tomonda tekshiriladi.
   */
  website?: string;
}
