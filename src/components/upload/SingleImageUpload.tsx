'use client';

import { useRef, useState } from 'react';
import {
  uploadToCloudinary,
  validateFile,
  UploadError,
} from '@/lib/upload/client';

interface SingleImageUploadProps {
  /** Mavjud rasm URL (URL yoki bo'sh) */
  value: string;
  /** URL o'zgarganda */
  onChange: (url: string, publicId?: string) => void;
  /** Cloudinary papkasi */
  folder?: string;
  /** Placeholder matni */
  placeholder?: string;
  /** Bo'yi (preview uchun) */
  previewHeight?: number;
  /** Manual URL input'ni ham ko'rsatish (fallback) */
  allowManualUrl?: boolean;
}

/**
 * Bitta rasm yuklash.
 * Floor plan yoki 3D poster uchun ishlatiladi.
 */
export function SingleImageUpload({
  value,
  onChange,
  folder = 'salomcity/apartments',
  placeholder = 'Rasm tanlang yoki URL kiriting',
  previewHeight = 180,
  allowManualUrl = true,
}: SingleImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    setError(null);
    try {
      validateFile(file);
    } catch (e) {
      setError((e as UploadError).message);
      return;
    }

    setUploading(true);
    setProgress(0);
    try {
      const result = await uploadToCloudinary({
        file,
        folder,
        onProgress: setProgress,
      });
      onChange(result.secureUrl, result.publicId);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setUploading(false);
    }
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) handleFile(e.target.files[0]);
    e.target.value = '';
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]);
  };

  return (
    <div className="single-upload">
      {value ? (
        <div className="preview-wrap" style={{ height: previewHeight }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="Preview" className="preview" />
          <div className="preview-actions">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="preview-btn"
            >
              Almashtirish
            </button>
            <button
              type="button"
              onClick={() => onChange('')}
              className="preview-btn preview-btn-danger"
            >
              O&apos;chirish
            </button>
          </div>
        </div>
      ) : (
        <div
          onDrop={onDrop}
          onDragOver={(e) => e.preventDefault()}
          onClick={() => inputRef.current?.click()}
          className="dropzone"
          style={{ minHeight: previewHeight }}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
        >
          {uploading ? (
            <>
              <div className="uploading-bar">
                <div
                  className="uploading-fill"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="uploading-text">
                Yuklanmoqda&hellip; {progress}%
              </div>
            </>
          ) : (
            <>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" strokeLinecap="round" strokeLinejoin="round" />
                <polyline points="17 8 12 3 7 8" strokeLinecap="round" strokeLinejoin="round" />
                <line x1="12" y1="3" x2="12" y2="15" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <div className="dropzone-text">{placeholder}</div>
            </>
          )}
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={onFileChange}
        style={{ display: 'none' }}
      />

      {error && <div className="error">{error}</div>}

      {allowManualUrl && !value && !uploading && (
        <div className="manual">
          {showUrlInput ? (
            <div className="manual-row">
              <input
                type="url"
                placeholder="https://..."
                onBlur={(e) => {
                  if (e.target.value) {
                    onChange(e.target.value);
                    setShowUrlInput(false);
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    const val = (e.target as HTMLInputElement).value;
                    if (val) {
                      onChange(val);
                      setShowUrlInput(false);
                    }
                  }
                }}
                autoFocus
              />
              <button
                type="button"
                onClick={() => setShowUrlInput(false)}
                className="manual-cancel"
              >
                Bekor
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowUrlInput(true)}
              className="manual-toggle"
            >
              yoki URL kiriting
            </button>
          )}
        </div>
      )}

      <style jsx>{`
        .single-upload {
          display: flex;
          flex-direction: column;
          gap: 8px;
          font-family: 'DM Sans', system-ui, sans-serif;
        }

        .preview-wrap {
          position: relative;
          border-radius: 10px;
          overflow: hidden;
          background: var(--color-ink-200, #ecebe4);
          border: 1px solid rgba(6, 95, 70, 0.12);
        }
        .preview {
          width: 100%;
          height: 100%;
          object-fit: contain;
          display: block;
        }
        .preview-actions {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          padding: 10px;
          background: linear-gradient(to top, rgba(12, 24, 20, 0.85), transparent);
          display: flex;
          gap: 6px;
          opacity: 0;
          transition: opacity 0.2s ease;
        }
        .preview-wrap:hover .preview-actions,
        .preview-wrap:focus-within .preview-actions {
          opacity: 1;
        }
        .preview-btn {
          padding: 6px 12px;
          background: var(--color-ink-50, #fdfcf9);
          color: var(--color-ink-900, #0c1814);
          border: none;
          border-radius: 6px;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          font-family: inherit;
        }
        .preview-btn:hover {
          background: var(--color-brand-50, #ecfdf5);
        }
        .preview-btn-danger {
          background: #fef2f2;
          color: #991b1b;
        }
        .preview-btn-danger:hover {
          background: #991b1b;
          color: var(--color-ink-50, #fdfcf9);
        }

        .dropzone {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 20px;
          background: var(--color-ink-100, #f7f5ef);
          border: 2px dashed rgba(6, 95, 70, 0.25);
          border-radius: 10px;
          cursor: pointer;
          color: var(--color-ink-700, #3d4944);
          text-align: center;
          transition: all 0.2s ease;
        }
        .dropzone:hover,
        .dropzone:focus-visible {
          border-color: var(--color-brand-800, #065f46);
          background: var(--color-brand-50, #ecfdf5);
          outline: none;
        }
        .dropzone :global(svg) {
          color: var(--color-brand-800, #065f46);
        }
        .dropzone-text {
          font-size: 13px;
        }

        .uploading-bar {
          width: 100%;
          max-width: 200px;
          height: 4px;
          background: rgba(6, 95, 70, 0.15);
          border-radius: 2px;
          overflow: hidden;
        }
        .uploading-fill {
          height: 100%;
          background: var(--color-brand-800, #065f46);
          transition: width 0.2s ease;
        }
        .uploading-text {
          font-size: 12px;
          color: var(--color-ink-700, #3d4944);
        }

        .error {
          padding: 8px 12px;
          background: #fef2f2;
          color: #991b1b;
          border: 1px solid #fecaca;
          border-radius: 8px;
          font-size: 12px;
        }

        .manual {
          margin-top: 2px;
        }
        .manual-toggle {
          background: transparent;
          border: none;
          color: var(--color-ink-500, #8a968f);
          font-size: 12px;
          cursor: pointer;
          padding: 2px 4px;
          font-family: inherit;
          text-decoration: underline;
          text-underline-offset: 2px;
        }
        .manual-toggle:hover {
          color: var(--color-brand-800, #065f46);
        }
        .manual-row {
          display: flex;
          gap: 6px;
        }
        .manual-row input {
          flex: 1;
          padding: 8px 12px;
          background: var(--color-ink-50, #fdfcf9);
          border: 1px solid rgba(6, 95, 70, 0.15);
          border-radius: 8px;
          font-size: 13px;
          font-family: inherit;
          color: var(--color-ink-900, #0c1814);
        }
        .manual-row input:focus {
          outline: none;
          border-color: var(--color-brand-800, #065f46);
        }
        .manual-cancel {
          padding: 8px 14px;
          background: transparent;
          border: 1px solid rgba(6, 95, 70, 0.15);
          border-radius: 8px;
          font-size: 12px;
          cursor: pointer;
          font-family: inherit;
        }
      `}</style>
    </div>
  );
}
