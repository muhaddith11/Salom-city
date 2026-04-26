'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ImageUpload, UploadedImage } from '@/components/upload/ImageUpload';
import { SingleImageUpload } from '@/components/upload/SingleImageUpload';

export interface ApartmentFormValues {
  code: string;
  name: string;
  project: string;
  building: string;
  floor: string; // form'da string, submit vaqtida number
  rooms: string;
  area: string;
  price: string;
  pricePerSqm: string;
  status: 'AVAILABLE' | 'RESERVED' | 'SOLD';
  description: string;
  floorPlanUrl: string;
  floorPlanPublicId: string;
  floorPlanAlt: string;
  model3dUrl: string;
  model3dPoster: string;
  model3dPosterPublicId: string;
  roomsDetail: Array<{ name: string; area: string }>;
  features: string[];
  images: UploadedImage[];
  isPublished: boolean;
  sortOrder: string;
}

export const emptyFormValues: ApartmentFormValues = {
  code: '',
  name: '',
  project: '',
  building: '',
  floor: '',
  rooms: '3',
  area: '',
  price: '',
  pricePerSqm: '',
  status: 'AVAILABLE',
  description: '',
  floorPlanUrl: '',
  floorPlanPublicId: '',
  floorPlanAlt: '',
  model3dUrl: '',
  model3dPoster: '',
  model3dPosterPublicId: '',
  roomsDetail: [],
  features: [],
  images: [],
  isPublished: true,
  sortOrder: '0',
};

interface ApartmentFormProps {
  initial?: ApartmentFormValues;
  apartmentId?: string; // Tahrirlashda
  onSuccess?: (id: string) => void;
}

export function ApartmentForm({
  initial = emptyFormValues,
  apartmentId,
  onSuccess,
}: ApartmentFormProps) {
  const router = useRouter();
  const [values, setValues] = useState<ApartmentFormValues>(initial);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const isEdit = Boolean(apartmentId);

  const update = <K extends keyof ApartmentFormValues>(
    k: K,
    v: ApartmentFormValues[K],
  ) => setValues((prev) => ({ ...prev, [k]: v }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});
    setSubmitting(true);

    try {
      const payload = {
        code: values.code,
        name: values.name,
        project: values.project,
        building: values.building || undefined,
        floor: values.floor ? Number(values.floor) : undefined,
        rooms: Number(values.rooms),
        area: Number(values.area),
        price: values.price ? Number(values.price) : undefined,
        pricePerSqm: values.pricePerSqm ? Number(values.pricePerSqm) : undefined,
        status: values.status,
        description: values.description || undefined,
        floorPlanUrl: values.floorPlanUrl,
        floorPlanPublicId: values.floorPlanPublicId || undefined,
        floorPlanAlt: values.floorPlanAlt || undefined,
        model3dUrl: values.model3dUrl || undefined,
        model3dPoster: values.model3dPoster || undefined,
        model3dPosterPublicId: values.model3dPosterPublicId || undefined,
        roomsDetail: values.roomsDetail
          .filter((r) => r.name && r.area)
          .map((r) => ({ name: r.name, area: Number(r.area) })),
        features: values.features.filter(Boolean),
        images: values.images
          .filter((i) => i.src)
          .map((i, idx) => ({
            src: i.src,
            thumb: i.thumb || undefined,
            alt: i.alt || values.name,
            publicId: i.publicId || undefined,
            sortOrder: idx,
          })),
        isPublished: values.isPublished,
        sortOrder: Number(values.sortOrder) || 0,
      };

      const res = await fetch(
        isEdit
          ? `/api/admin/apartments/${apartmentId}`
          : '/api/admin/apartments',
        {
          method: isEdit ? 'PATCH' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        },
      );

      const data = await res.json();
      if (!res.ok) {
        if (data.issues) {
          const errs: Record<string, string> = {};
          for (const issue of data.issues) {
            const path = issue.path.join('.');
            errs[path] = issue.message;
          }
          setFieldErrors(errs);
        }
        throw new Error(data.error ?? 'Saqlab bo\u2018lmadi');
      }

      if (onSuccess) onSuccess(data.id);
      else router.push('/admin/apartments');
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="form">
      {error && <div className="error">{error}</div>}

      {/* Asosiy ma'lumot */}
      <Section title="Asosiy ma'lumot">
        <Grid cols={2}>
          <Field label="Kod *" error={fieldErrors.code} hint="Masalan: 3B">
            <input
              type="text"
              value={values.code}
              onChange={(e) => update('code', e.target.value.toUpperCase())}
              required
              maxLength={20}
            />
          </Field>
          <Field label="Nomi *" error={fieldErrors.name}>
            <input
              type="text"
              value={values.name}
              onChange={(e) => update('name', e.target.value)}
              placeholder="3 xonali uy"
              required
            />
          </Field>
          <Field label="Loyiha *" error={fieldErrors.project}>
            <input
              type="text"
              value={values.project}
              onChange={(e) => update('project', e.target.value)}
              placeholder="Mavarounnahr 2.0"
              required
            />
          </Field>
          <Field label="Bino" error={fieldErrors.building}>
            <input
              type="text"
              value={values.building}
              onChange={(e) => update('building', e.target.value)}
              placeholder="A-bino"
            />
          </Field>
        </Grid>
      </Section>

      {/* Maydon va narx */}
      <Section title="Maydon va narx">
        <Grid cols={3}>
          <Field label="Xonalar soni *" error={fieldErrors.rooms}>
            <input
              type="number"
              min="1"
              max="20"
              value={values.rooms}
              onChange={(e) => update('rooms', e.target.value)}
              required
            />
          </Field>
          <Field label="Umumiy maydon (m\u00b2) *" error={fieldErrors.area}>
            <input
              type="number"
              step="0.01"
              min="0"
              value={values.area}
              onChange={(e) => update('area', e.target.value)}
              required
            />
          </Field>
          <Field label="Qavat" error={fieldErrors.floor}>
            <input
              type="number"
              value={values.floor}
              onChange={(e) => update('floor', e.target.value)}
            />
          </Field>
          <Field label="Narx (USD)" error={fieldErrors.price}>
            <input
              type="number"
              min="0"
              value={values.price}
              onChange={(e) => update('price', e.target.value)}
              placeholder="85000"
            />
          </Field>
          <Field
            label="m\u00b2 narxi (USD)"
            hint="Bo\u2018sh qoldirsangiz, avtomatik hisoblanadi"
            error={fieldErrors.pricePerSqm}
          >
            <input
              type="number"
              min="0"
              value={values.pricePerSqm}
              onChange={(e) => update('pricePerSqm', e.target.value)}
            />
          </Field>
          <Field label="Holati">
            <select
              value={values.status}
              onChange={(e) =>
                update('status', e.target.value as ApartmentFormValues['status'])
              }
            >
              <option value="AVAILABLE">Sotuvda</option>
              <option value="RESERVED">Band qilingan</option>
              <option value="SOLD">Sotilgan</option>
            </select>
          </Field>
        </Grid>
      </Section>

      {/* Tavsif */}
      <Section title="Tavsif">
        <Field label="Tavsif matni" error={fieldErrors.description}>
          <textarea
            value={values.description}
            onChange={(e) => update('description', e.target.value)}
            rows={4}
            placeholder="Xonadon haqida qisqa tavsif\u2026"
          />
        </Field>
      </Section>

      {/* Media */}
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
              placeholder="2D plan rasmini yuklang yoki URL kiriting"
              previewHeight={220}
            />
          </Field>

          <Field label="2D plan alt matni" error={fieldErrors.floorPlanAlt}>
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
              placeholder="https://\u2026model.glb"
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
              placeholder="3D poster yuklang (model yuklangunga qadar ko\u2018rsatiladi)"
              previewHeight={160}
            />
          </Field>
        </div>
      </Section>

      {/* Galereya */}
      <Section title="Galereya rasmlari">
        <ImageUpload
          images={values.images}
          onChange={(images) => update('images', images)}
          maxCount={20}
          folder="salomcity/apartments"
          defaultAlt={values.name}
        />
      </Section>

      {/* Xonalar */}
      <Section title="Xonalar tafsiloti">
        <RoomsManager
          rooms={values.roomsDetail}
          onChange={(r) => update('roomsDetail', r)}
        />
      </Section>

      {/* Xususiyatlar */}
      <Section title="Xususiyatlar">
        <FeaturesManager
          features={values.features}
          onChange={(f) => update('features', f)}
        />
      </Section>

      {/* Chop etish */}
      <Section title="Chop etish">
        <Grid cols={2}>
          <Field label="Holat">
            <label className="toggle">
              <input
                type="checkbox"
                checked={values.isPublished}
                onChange={(e) => update('isPublished', e.target.checked)}
              />
              <span>Saytda ko\u2018rsatilsin</span>
            </label>
          </Field>
          <Field label="Tartib raqami" hint="Kichik sonlar yuqoriroq chiqadi">
            <input
              type="number"
              value={values.sortOrder}
              onChange={(e) => update('sortOrder', e.target.value)}
            />
          </Field>
        </Grid>
      </Section>

      {/* Submit bar */}
      <div className="submit-bar">
        <button
          type="button"
          onClick={() => router.back()}
          className="btn-secondary"
          disabled={submitting}
        >
          Bekor qilish
        </button>
        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting
            ? 'Saqlanmoqda\u2026'
            : isEdit
              ? 'O\u2018zgarishlarni saqlash'
              : 'Yaratish'}
        </button>
      </div>

      <style jsx>{`
        .form {
          display: flex;
          flex-direction: column;
          gap: 24px;
          font-family: 'DM Sans', system-ui, sans-serif;
        }
        .error {
          background: #fee2e2;
          color: #991b1b;
          padding: 12px 16px;
          border-radius: 10px;
          font-size: 14px;
          border: 1px solid #fecaca;
        }
        .submit-bar {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
          padding: 20px 0;
          position: sticky;
          bottom: 0;
          background: linear-gradient(to top, #ede9df 70%, transparent);
          margin-top: 10px;
        }
        .btn-primary,
        .btn-secondary {
          padding: 12px 22px;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          font-family: inherit;
          transition: all 0.15s ease;
          border: none;
        }
        .btn-primary {
          background: #0c1814;
          color: #fdfcf9;
        }
        .btn-primary:hover:not(:disabled) {
          background: #065f46;
        }
        .btn-secondary {
          background: transparent;
          color: #0c1814;
          border: 1px solid rgba(6, 95, 70, 0.15);
        }
        .btn-secondary:hover:not(:disabled) {
          background: #fdfcf9;
        }
        button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
        .toggle {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          cursor: pointer;
          font-size: 14px;
          color: #0c1814;
          padding: 10px 0;
        }
      `}</style>
    </form>
  );
}

// ---- Sub-components ----

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="section">
      <h3 className="section-title">{title}</h3>
      <div className="section-body">{children}</div>
      <style jsx>{`
        .section {
          background: #fff;
          border: 1px solid rgba(0, 0, 0, 0.07);
          border-radius: 14px;
          overflow: hidden;
          box-shadow: 0 1px 4px rgba(0,0,0,0.04);
        }
        .section-title {
          font-size: 14px;
          font-weight: 700;
          color: #0d2218;
          margin: 0;
          padding: 16px 24px;
          background: #fafaf8;
          border-bottom: 1px solid rgba(0,0,0,0.06);
          letter-spacing: -0.1px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          font-size: 12px;
          color: #374151;
        }
        .section-body {
          padding: 24px;
        }
      `}</style>
    </section>
  );
}

function Grid({
  cols,
  children,
}: {
  cols: number;
  children: React.ReactNode;
}) {
  return (
    <div className="grid" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
      {children}
      <style jsx>{`
        .grid {
          display: grid;
          gap: 16px;
        }
        @media (max-width: 640px) {
          .grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}

function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      <span className="field-input">{children}</span>
      {error ? (
        <span className="field-error">{error}</span>
      ) : hint ? (
        <span className="field-hint">{hint}</span>
      ) : null}

      <style jsx>{`
        .field {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .field-label {
          font-size: 10.5px;
          font-weight: 700;
          color: #9ca3af;
          text-transform: uppercase;
          letter-spacing: 0.9px;
        }
        .field :global(input),
        .field :global(select),
        .field :global(textarea) {
          padding: 11px 14px;
          background: #f5f3ee;
          border: 1px solid rgba(0, 0, 0, 0.09);
          border-radius: 10px;
          font-size: 14px;
          color: #0d2218;
          font-family: inherit;
          width: 100%;
          transition: all 0.15s ease;
        }
        .field :global(input:focus),
        .field :global(select:focus),
        .field :global(textarea:focus) {
          outline: none;
          border-color: #065f46;
          background: #fff;
          box-shadow: 0 0 0 3px rgba(6, 95, 70, 0.12);
        }
        .field :global(textarea) {
          resize: vertical;
          min-height: 80px;
        }
        .field-hint {
          font-size: 12px;
          color: #8a968f;
        }
        .field-error {
          font-size: 12px;
          color: #991b1b;
        }
      `}</style>
    </label>
  );
}


function RoomsManager({
  rooms,
  onChange,
}: {
  rooms: ApartmentFormValues['roomsDetail'];
  onChange: (v: ApartmentFormValues['roomsDetail']) => void;
}) {
  const add = () => onChange([...rooms, { name: '', area: '' }]);
  const remove = (i: number) => onChange(rooms.filter((_, idx) => idx !== i));
  const update = (i: number, field: 'name' | 'area', v: string) =>
    onChange(rooms.map((r, idx) => (idx === i ? { ...r, [field]: v } : r)));

  return (
    <div className="rooms">
      {rooms.length === 0 && (
        <p className="muted">Hali xonalar qo\u2018shilmagan.</p>
      )}
      {rooms.map((r, i) => (
        <div key={i} className="room-row">
          <input
            type="text"
            value={r.name}
            onChange={(e) => update(i, 'name', e.target.value)}
            placeholder="Xona nomi (Zal, Yotoqxona...)"
          />
          <input
            type="number"
            step="0.01"
            value={r.area}
            onChange={(e) => update(i, 'area', e.target.value)}
            placeholder="m\u00b2"
          />
          <button type="button" onClick={() => remove(i)} className="danger">
            \u2715
          </button>
        </div>
      ))}
      <button type="button" onClick={add} className="add-btn">
        + Xona qo\u2018shish
      </button>

      <style jsx>{`
        .rooms { display: flex; flex-direction: column; gap: 8px; }
        .muted { color: #5c6b65; font-size: 13px; margin: 0; }
        .room-row {
          display: grid;
          grid-template-columns: 2fr 1fr auto;
          gap: 8px;
        }
        .room-row :global(input) {
          padding: 9px 12px;
          background: #fdfcf9;
          border: 1px solid rgba(6, 95, 70, 0.15);
          border-radius: 8px;
          font-size: 13px;
          font-family: inherit;
          color: #0c1814;
        }
        .room-row :global(input:focus) {
          outline: none;
          border-color: #065f46;
        }
        .danger {
          width: 36px;
          height: 36px;
          border-radius: 8px;
          background: #fdfcf9;
          border: 1px solid rgba(6, 95, 70, 0.15);
          color: #991b1b;
          cursor: pointer;
          font-size: 14px;
        }
        .danger:hover {
          background: #991b1b;
          color: #fdfcf9;
          border-color: #991b1b;
        }
        .add-btn {
          padding: 9px 16px;
          background: transparent;
          border: 1px dashed rgba(6, 95, 70, 0.3);
          border-radius: 8px;
          color: #065f46;
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          align-self: flex-start;
          font-family: inherit;
        }
        .add-btn:hover {
          background: #ecfdf5;
          border-color: #065f46;
        }
      `}</style>
    </div>
  );
}

function FeaturesManager({
  features,
  onChange,
}: {
  features: string[];
  onChange: (v: string[]) => void;
}) {
  const [input, setInput] = useState('');
  const add = () => {
    const v = input.trim();
    if (!v) return;
    if (features.includes(v)) return;
    onChange([...features, v]);
    setInput('');
  };
  const remove = (f: string) => onChange(features.filter((x) => x !== f));

  return (
    <div className="features">
      <div className="input-row">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              add();
            }
          }}
          placeholder="Xususiyatni kiriting va Enter bosing"
        />
        <button type="button" onClick={add} className="add-btn">
          Qo\u2018shish
        </button>
      </div>
      {features.length > 0 && (
        <div className="chips">
          {features.map((f) => (
            <span key={f} className="chip">
              {f}
              <button type="button" onClick={() => remove(f)} aria-label={`${f} ni o\u2018chirish`}>
                \u2715
              </button>
            </span>
          ))}
        </div>
      )}

      <style jsx>{`
        .features { display: flex; flex-direction: column; gap: 12px; }
        .input-row {
          display: flex;
          gap: 8px;
        }
        .input-row :global(input) {
          flex: 1;
          padding: 10px 14px;
          background: #fdfcf9;
          border: 1px solid rgba(6, 95, 70, 0.15);
          border-radius: 10px;
          font-size: 14px;
          font-family: inherit;
          color: #0c1814;
        }
        .input-row :global(input:focus) {
          outline: none;
          border-color: #065f46;
        }
        .add-btn {
          padding: 10px 18px;
          background: #065f46;
          color: #fdfcf9;
          border: none;
          border-radius: 10px;
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          font-family: inherit;
        }
        .add-btn:hover { background: #047857; }

        .chips {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }
        .chip {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 5px 6px 5px 12px;
          background: #ecfdf5;
          color: #065f46;
          border-radius: 100px;
          font-size: 13px;
          font-weight: 500;
        }
        .chip button {
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: rgba(6, 95, 70, 0.15);
          border: none;
          color: #065f46;
          cursor: pointer;
          font-size: 11px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        .chip button:hover {
          background: #065f46;
          color: #fdfcf9;
        }
      `}</style>
    </div>
  );
}
