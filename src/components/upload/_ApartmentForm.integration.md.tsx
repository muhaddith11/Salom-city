/**
 * ApartmentForm patch — upload integratsiyasi.
 *
 * Bu fayl — ko'rsatma. Mavjud `src/components/admin/ApartmentForm.tsx`
 * ichida quyidagi o'zgarishlarni qilish kerak:
 */

// ============================================================
// 1. Import qo'shing:
// ============================================================
/*
import { ImageUpload, UploadedImage } from '@/components/upload/ImageUpload';
import { SingleImageUpload } from '@/components/upload/SingleImageUpload';
*/

// ============================================================
// 2. Form values interface'ni yangilang:
// ============================================================
/*
export interface ApartmentFormValues {
  // ... mavjud maydonlar ...

  // BEFORE:
  // floorPlanUrl: string;
  // model3dPoster: string;
  // images: Array<{ src: string; thumb: string; alt: string }>;

  // AFTER:
  floorPlanUrl: string;          // Cloudinary URL (SingleImageUpload chiqaradi)
  floorPlanPublicId?: string;    // Cloudinary public_id (o'chirish uchun)
  model3dPoster: string;
  model3dPosterPublicId?: string;

  // UploadedImage shakli:
  images: UploadedImage[];       // {src, thumb, alt, publicId}
}
*/

// ============================================================
// 3. Media bo'limini yangilang:
// ============================================================
/*
<Section title="Media fayllar">
  <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
    <Field label="2D plan rasmi *" error={fieldErrors.floorPlanUrl}>
      <SingleImageUpload
        value={values.floorPlanUrl}
        onChange={(url, publicId) => {
          update('floorPlanUrl', url);
          update('floorPlanPublicId', publicId ?? '');
        }}
        folder="salomcity/floor-plans"
        placeholder="2D plan rasmini yuklang"
        previewHeight={220}
      />
    </Field>

    <Field label="2D plan alt" error={fieldErrors.floorPlanAlt}>
      <input
        type="text"
        value={values.floorPlanAlt}
        onChange={(e) => update('floorPlanAlt', e.target.value)}
        placeholder="3B xonadon rejasi"
      />
    </Field>

    <Field label="3D model URL (.glb)" error={fieldErrors.model3dUrl}>
      <input
        type="url"
        value={values.model3dUrl}
        onChange={(e) => update('model3dUrl', e.target.value)}
        placeholder="https://…model.glb"
      />
    </Field>

    <Field label="3D poster rasmi" error={fieldErrors.model3dPoster}>
      <SingleImageUpload
        value={values.model3dPoster}
        onChange={(url, publicId) => {
          update('model3dPoster', url);
          update('model3dPosterPublicId', publicId ?? '');
        }}
        folder="salomcity/3d-posters"
        placeholder="3D poster yuklang"
        previewHeight={160}
      />
    </Field>
  </div>
</Section>
*/

// ============================================================
// 4. Galereya bo'limini yangilang — ImagesManager o'rniga ImageUpload:
// ============================================================
/*
<Section title="Galereya rasmlari">
  <ImageUpload
    images={values.images}
    onChange={(images) => update('images', images)}
    maxCount={20}
    folder="salomcity/apartments"
    defaultAlt={values.name}
  />
</Section>
*/

// ============================================================
// 5. ImagesManager, RoomsManager, FeaturesManager mavjud bo'lsa
//    olib tashlash shart emas — ularni saqlab qolishingiz mumkin,
//    faqat ImageUpload'dan foydalanishni tanlashingiz kifoya.
// ============================================================

// ============================================================
// 6. Submit vaqtida serverga yuboriladigan payload:
//    UploadedImage {src, thumb, alt, publicId} -> backend kutadigan
//    ApartmentImageInput {src, thumb, alt, sortOrder} ga moslanadi.
// ============================================================
/*
const payload = {
  // ...
  floorPlanUrl: values.floorPlanUrl,
  model3dPoster: values.model3dPoster || undefined,
  images: values.images.map((img, idx) => ({
    src: img.src,
    thumb: img.thumb,
    alt: img.alt || values.name,
    sortOrder: idx,
    // publicId'ni DB'da saqlash uchun (kelajakda ImageDeletion webhook uchun)
    publicId: img.publicId,
  })),
};
*/

// ============================================================
// 7. Eslatma: Rasm o'chirilganda Cloudinary'dan ham o'chirish uchun
//    PATCH endpoint'da `deleteFromCloudinary(publicId)` chaqirish kerak.
//    Hozir sodda: DB'da rasm o'chirilsa, Cloudinary'da qoladi (orphan).
//    Orphan cleanup uchun cron job yozilishi mumkin.
// ============================================================

export {};
