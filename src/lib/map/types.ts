/**
 * Xarita markerlari uchun umumiy tiplar.
 */

export interface LatLng {
  lat: number;
  lng: number;
}

/** Shahar xaritasidagi loyiha markeri */
export interface ProjectMarker {
  slug: string;
  title: string;
  phase: string;
  status: 'active' | 'coming-soon' | 'completed';
  position: LatLng;
  /** Preview rasmi (popup uchun) */
  image?: string;
  /** Qisqa tavsif */
  description?: string;
  /** Xonadonlar soni */
  apartmentsCount?: number;
  /** Minimum narx ($) */
  priceFrom?: number;
  /** Google Maps yoki Yandex Maps havolasi */
  mapUrl?: string;
}

/** Loyiha ichidagi xonadon/bino markeri */
export interface ApartmentMarker {
  id: string;
  code: string;
  name: string;
  position: LatLng;
  /** Qavat (balandlik effekti uchun) */
  floor?: number;
  /** Blok raqami */
  block?: string;
  status: 'available' | 'reserved' | 'sold';
  area: number;
  rooms: number;
  price?: number;
}

/** Butun loyiha uchun xarita konfiguratsiyasi */
export interface ProjectMapConfig {
  /** Xarita markazi */
  center: LatLng;
  /** Boshlang'ich zoom darajasi */
  zoom: number;
  /** Loyiha chegaralari (polygon — binoni o'rab turadi) */
  boundary?: LatLng[];
  /** Bino markazi (site plan uchun) */
  buildingCenter?: LatLng;
}

/** Toshkent, Farg'ona vodiysi uchun default koordinatalar */
export const DEFAULT_CITY_CENTER: LatLng = {
  lat: 40.5283, // Qo'qon shahri
  lng: 70.9425,
};

export const DEFAULT_ZOOM = 12;
export const DEFAULT_BUILDING_ZOOM = 18;
