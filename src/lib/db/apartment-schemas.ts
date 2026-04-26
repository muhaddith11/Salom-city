import { z } from 'zod';

/**
 * Apartment CRUD uchun validatsiya sxemalari.
 * Frontend form va API route ikkalasida ham ishlatiladi.
 */

export const apartmentStatusSchema = z.enum([
  'AVAILABLE',
  'RESERVED',
  'SOLD',
]);
export type ApartmentStatus = z.infer<typeof apartmentStatusSchema>;

export const roomDetailSchema = z.object({
  name: z.string().min(1, 'Xona nomi bo\u2018sh bo\u2018lishi mumkin emas'),
  area: z.number().positive('Maydon musbat bo\u2018lishi kerak'),
});
export type RoomDetail = z.infer<typeof roomDetailSchema>;

export const apartmentImageInputSchema = z.object({
  src: z.string().url('Rasm URL noto\u2018g\u2018ri'),
  thumb: z.string().url().optional().or(z.literal('')).transform((v) => v || undefined),
  alt: z.string().min(1, 'Alt matn kerak'),
  sortOrder: z.number().int().min(0).default(0),
});
export type ApartmentImageInput = z.infer<typeof apartmentImageInputSchema>;

export const apartmentCreateSchema = z.object({
  code: z
    .string()
    .min(1, 'Kod kerak')
    .max(20, 'Kod juda uzun')
    .regex(/^[A-Za-z0-9-]+$/, 'Faqat harf, raqam va tire'),
  name: z.string().min(2, 'Nom kerak'),
  project: z.string().min(1, 'Loyiha nomi kerak'),
  building: z.string().optional(),
  floor: z
    .number()
    .int()
    .min(-3, 'Qavat -3 dan past bo\u2018la olmaydi')
    .max(100, 'Qavat juda baland')
    .optional(),
  rooms: z.number().int().min(1).max(20),
  area: z.number().positive('Maydon musbat bo\u2018lishi kerak'),
  price: z.number().int().positive().optional(),
  pricePerSqm: z.number().int().positive().optional(),
  status: apartmentStatusSchema.default('AVAILABLE'),
  description: z.string().max(5000).optional(),

  floorPlanUrl: z.string().url('2D plan URL noto\u2018g\u2018ri'),
  floorPlanAlt: z.string().optional(),
  model3dUrl: z
    .string()
    .url()
    .optional()
    .or(z.literal(''))
    .transform((v) => v || undefined),
  model3dPoster: z
    .string()
    .url()
    .optional()
    .or(z.literal(''))
    .transform((v) => v || undefined),

  roomsDetail: z.array(roomDetailSchema).optional(),
  features: z.array(z.string().min(1)).default([]),
  images: z.array(apartmentImageInputSchema).default([]),

  isPublished: z.boolean().default(true),
  sortOrder: z.number().int().default(0),
});
export type ApartmentCreateInput = z.infer<typeof apartmentCreateSchema>;

/** Update uchun barcha maydonlar optional */
export const apartmentUpdateSchema = apartmentCreateSchema.partial();
export type ApartmentUpdateInput = z.infer<typeof apartmentUpdateSchema>;

/** Public list uchun query parametrlari */
export const apartmentListQuerySchema = z.object({
  project: z.string().optional(),
  status: apartmentStatusSchema.optional(),
  rooms: z.coerce.number().int().optional(),
  minArea: z.coerce.number().optional(),
  maxArea: z.coerce.number().optional(),
  minPrice: z.coerce.number().optional(),
  maxPrice: z.coerce.number().optional(),
  available: z.coerce.boolean().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  offset: z.coerce.number().int().min(0).default(0),
});
export type ApartmentListQuery = z.infer<typeof apartmentListQuerySchema>;
