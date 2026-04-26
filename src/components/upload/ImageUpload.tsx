'use client';

import { useCallback, useRef, useState } from 'react';
import {
  uploadToCloudinary,
  validateFile,
  UploadError,
} from '@/lib/upload/client';
import { UploadedFile } from '@/lib/upload/types';

export interface UploadedImage {
  /** Server'da saqlash uchun: Cloudinary URL */
  src: string;
  /** Thumbnail URL (400x300 crop) */
  thumb: string;
  /** Alt matn (foydalanuvchi tahrirlaydi) */
  alt: string;
  /** Cloudinary publicId — o'chirish uchun */
  publicId: string;
  /** Asl fayl nomi (alt uchun default) */
  originalFilename?: string;
}

interface ImageUploadProps {
  /** Mavjud rasmlar */
  images: UploadedImage[];
  /** Rasmlar o'zgarganda chaqiriladi */
  onChange: (images: UploadedImage[]) => void;
  /** Maksimum rasmlar soni */
  maxCount?: number;
  /** Cloudinary'da qaysi papkaga yuklanadi */
  folder?: string;
  /** Alt matn default */
  defaultAlt?: string;
  /** Bitta yoki ko'p rasm */
  multiple?: boolean;
}

interface UploadProgress {
  id: string;
  filename: string;
  progress: number;
  error?: string;
}

export function ImageUpload({
  images,
  onChange,
  maxCount = 20,
  folder = 'salomcity/apartments',
  defaultAlt = '',
  multiple = true,
}: ImageUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploads, setUploads] = useState<UploadProgress[]>([]);
  const [globalError, setGlobalError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const canUploadMore = images.length < maxCount;
  const remaining = maxCount - images.length;

  // Fayllarni yuklash (drag yoki input'dan)
  const handleFiles = useCallback(
    async (files: FileList | File[]) => {
      setGlobalError(null);
      const filesArr = Array.from(files).slice(0, remaining);
      if (filesArr.length === 0) return;

      // Validatsiya
      const validated: File[] = [];
      for (const f of filesArr) {
        try {
          validateFile(f);
          validated.push(f);
        } catch (e) {
          setGlobalError(`${f.name}: ${(e as UploadError).message}`);
        }
      }
      if (validated.length === 0) return;

      // Har bir faylni parallel ravishda yuklash
      const uploadPromises = validated.map(async (file) => {
        const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        setUploads((prev) => [...prev, { id, filename: file.name, progress: 0 }]);

        try {
          const result: UploadedFile = await uploadToCloudinary({
            file,
            folder,
            onProgress: (percent) => {
              setUploads((prev) =>
                prev.map((u) => (u.id === id ? { ...u, progress: percent } : u)),
              );
            },
          });

          // Progress'ni olib tashlash va rasmga qo'shish
          setUploads((prev) => prev.filter((u) => u.id !== id));

          return {
            src: result.secureUrl,
            thumb: result.thumbUrl,
            alt: defaultAlt || result.originalFilename,
            publicId: result.publicId,
            originalFilename: result.originalFilename,
          } as UploadedImage;
        } catch (e) {
          setUploads((prev) =>
            prev.map((u) =>
              u.id === id ? { ...u, error: (e as Error).message } : u,
            ),
          );
          // 5s dan keyin error'ni olib tashlash
          setTimeout(() => {
            setUploads((prev) => prev.filter((u) => u.id !== id));
          }, 5000);
          return null;
        }
      });

      const results = (await Promise.all(uploadPromises)).filter(
        (r): r is UploadedImage => r !== null,
      );
      if (results.length > 0) {
        onChange([...images, ...results]);
      }
    },
    [remaining, folder, defaultAlt, images, onChange],
  );

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (!canUploadMore) return;
    if (e.dataTransfer.files?.length) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (canUploadMore) setIsDragging(true);
  };

  const onDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) handleFiles(e.target.files);
    e.target.value = ''; // reset, shu bilan bir xil fayl qayta yuklanadi
  };

  const updateAlt = (idx: number, alt: string) => {
    onChange(images.map((img, i) => (i === idx ? { ...img, alt } : img)));
  };

  const removeImage = (idx: number) => {
    onChange(images.filter((_, i) => i !== idx));
  };

  const moveImage = (idx: number, dir: -1 | 1) => {
    const j = idx + dir;
    if (j < 0 || j >= images.length) return;
    const next = [...images];
    [next[idx], next[j]] = [next[j], next[idx]];
    onChange(next);
  };

  return (
    <div className="uploader">
      {/* Drop zone */}
      {canUploadMore && (
        <div
          onDrop={onDrop}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onClick={() => inputRef.current?.click()}
          className={`dropzone ${isDragging ? 'is-dragging' : ''}`}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple={multiple}
            onChange={onInputChange}
            style={{ display: 'none' }}
          />
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" strokeLinecap="round" strokeLinejoin="round" />
            <polyline points="17 8 12 3 7 8" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="12" y1="3" x2="12" y2="15" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div>
            <strong>Rasmlarni shu yerga tashlang</strong> yoki bosing
          </div>
          <div className="hint">
            JPEG, PNG, WebP, GIF &middot; maks. 10 MB &middot;{' '}
            {remaining} ta joy qoldi
          </div>
        </div>
      )}

      {/* Global error */}
      {globalError && (
        <div className="error-global">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" strokeLinecap="round" />
            <line x1="12" y1="16" x2="12.01" y2="16" strokeLinecap="round" />
          </svg>
          {globalError}
          <button type="button" onClick={() => setGlobalError(null)} aria-label="Yopish">
            &times;
          </button>
        </div>
      )}

      {/* Yuklanmoqda bo'lgan fayllar */}
      {uploads.length > 0 && (
        <ul className="uploads">
          {uploads.map((u) => (
            <li key={u.id} className={u.error ? 'upload-error' : ''}>
              <div className="upload-filename">{u.filename}</div>
              {u.error ? (
                <div className="upload-err-msg">{u.error}</div>
              ) : (
                <>
                  <div className="upload-bar">
                    <div
                      className="upload-bar-fill"
                      style={{ width: `${u.progress}%` }}
                    />
                  </div>
                  <div className="upload-percent">{u.progress}%</div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}

      {/* Yuklangan rasmlar ro'yxati */}
      {images.length > 0 && (
        <ul className="images">
          {images.map((img, i) => (
            <li key={img.publicId || i} className="image-item">
              <div className="image-preview">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.thumb} alt={img.alt} />
                <span className="image-index">{i + 1}</span>
              </div>

              <div className="image-fields">
                <input
                  type="text"
                  value={img.alt}
                  onChange={(e) => updateAlt(i, e.target.value)}
                  placeholder="Alt matn"
                  className="alt-input"
                />
                {img.originalFilename && (
                  <div className="image-filename">{img.originalFilename}</div>
                )}
              </div>

              <div className="image-actions">
                <button
                  type="button"
                  onClick={() => moveImage(i, -1)}
                  disabled={i === 0}
                  aria-label="Yuqoriga"
                >
                  &uarr;
                </button>
                <button
                  type="button"
                  onClick={() => moveImage(i, 1)}
                  disabled={i === images.length - 1}
                  aria-label="Pastga"
                >
                  &darr;
                </button>
                <button
                  type="button"
                  onClick={() => removeImage(i)}
                  className="remove"
                  aria-label="O&apos;chirish"
                >
                  &times;
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <style jsx>{`
        .uploader {
          display: flex;
          flex-direction: column;
          gap: 12px;
          font-family: 'DM Sans', system-ui, sans-serif;
        }

        .dropzone {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 10px;
          padding: 32px 20px;
          background: var(--color-ink-100, #f7f5ef);
          border: 2px dashed rgba(6, 95, 70, 0.25);
          border-radius: 14px;
          cursor: pointer;
          transition: all 0.2s ease;
          color: var(--color-ink-700, #3d4944);
          text-align: center;
        }
        .dropzone:hover,
        .dropzone:focus-visible {
          border-color: var(--color-brand-800, #065f46);
          background: var(--color-brand-50, #ecfdf5);
          outline: none;
        }
        .dropzone.is-dragging {
          border-color: var(--color-brand-800, #065f46);
          background: var(--color-brand-50, #ecfdf5);
          transform: scale(1.01);
        }
        .dropzone :global(svg) {
          color: var(--color-brand-800, #065f46);
        }
        .dropzone .hint {
          font-size: 12px;
          color: var(--color-ink-500, #8a968f);
        }

        .error-global {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 14px;
          background: #fef2f2;
          color: #991b1b;
          border: 1px solid #fecaca;
          border-radius: 10px;
          font-size: 13px;
        }
        .error-global button {
          margin-left: auto;
          background: transparent;
          border: none;
          color: #991b1b;
          font-size: 18px;
          cursor: pointer;
          padding: 0;
          line-height: 1;
        }

        .uploads {
          list-style: none;
          padding: 0;
          margin: 0;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .uploads li {
          display: grid;
          grid-template-columns: 1fr 120px 48px;
          gap: 10px;
          align-items: center;
          padding: 10px 12px;
          background: var(--color-ink-50, #fdfcf9);
          border: 1px solid rgba(6, 95, 70, 0.1);
          border-radius: 10px;
        }
        .uploads li.upload-error {
          background: #fef2f2;
          border-color: #fecaca;
          grid-template-columns: 1fr auto;
        }
        .upload-filename {
          font-size: 13px;
          color: var(--color-ink-900, #0c1814);
          font-weight: 500;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .upload-err-msg {
          font-size: 12px;
          color: #991b1b;
        }
        .upload-bar {
          height: 6px;
          background: rgba(6, 95, 70, 0.1);
          border-radius: 3px;
          overflow: hidden;
        }
        .upload-bar-fill {
          height: 100%;
          background: var(--color-brand-800, #065f46);
          transition: width 0.2s ease;
        }
        .upload-percent {
          font-size: 12px;
          color: var(--color-ink-700, #3d4944);
          font-variant-numeric: tabular-nums;
          text-align: right;
          font-weight: 500;
        }

        .images {
          list-style: none;
          padding: 0;
          margin: 0;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .image-item {
          display: grid;
          grid-template-columns: 100px 1fr auto;
          gap: 12px;
          padding: 10px;
          background: var(--color-ink-100, #f7f5ef);
          border: 1px solid rgba(6, 95, 70, 0.08);
          border-radius: 10px;
          align-items: center;
        }
        .image-preview {
          position: relative;
          width: 100px;
          height: 72px;
          border-radius: 8px;
          overflow: hidden;
          background: var(--color-ink-200, #ecebe4);
        }
        .image-preview img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }
        .image-index {
          position: absolute;
          top: 4px;
          left: 4px;
          padding: 1px 6px;
          background: rgba(12, 24, 20, 0.7);
          color: var(--color-ink-50, #fdfcf9);
          border-radius: 4px;
          font-size: 10px;
          font-weight: 600;
          backdrop-filter: blur(4px);
        }

        .image-fields {
          display: flex;
          flex-direction: column;
          gap: 4px;
          min-width: 0;
        }
        .alt-input {
          padding: 8px 12px;
          background: var(--color-ink-50, #fdfcf9);
          border: 1px solid rgba(6, 95, 70, 0.12);
          border-radius: 8px;
          font-size: 13px;
          color: var(--color-ink-900, #0c1814);
          font-family: inherit;
          width: 100%;
        }
        .alt-input:focus {
          outline: none;
          border-color: var(--color-brand-800, #065f46);
        }
        .image-filename {
          font-size: 11px;
          color: var(--color-ink-500, #8a968f);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .image-actions {
          display: flex;
          flex-direction: column;
          gap: 3px;
        }
        .image-actions button {
          width: 28px;
          height: 28px;
          border-radius: 6px;
          background: var(--color-ink-50, #fdfcf9);
          border: 1px solid rgba(6, 95, 70, 0.12);
          color: var(--color-ink-900, #0c1814);
          cursor: pointer;
          font-size: 12px;
          font-family: inherit;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          transition: all 0.15s ease;
        }
        .image-actions button:hover:not(:disabled) {
          background: var(--color-ink-900, #0c1814);
          color: var(--color-ink-50, #fdfcf9);
          border-color: var(--color-ink-900, #0c1814);
        }
        .image-actions button:disabled {
          opacity: 0.4;
          cursor: not-allowed;
        }
        .image-actions .remove:hover {
          background: #991b1b;
          border-color: #991b1b;
        }
      `}</style>
    </div>
  );
}
