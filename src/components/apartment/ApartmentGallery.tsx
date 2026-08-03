'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ApartmentImage } from './types';

interface ApartmentGalleryProps {
  images: ApartmentImage[];
}

export function ApartmentGallery({ images }: ApartmentGalleryProps) {
  const [index, setIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

  const go = useCallback(
    (delta: number) => {
      setIndex((i) => {
        const next = i + delta;
        if (next < 0) return images.length - 1;
        if (next >= images.length) return 0;
        return next;
      });
    },
    [images.length],
  );

  // Klaviatura navigatsiyasi
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') go(-1);
      if (e.key === 'ArrowRight') go(1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go]);

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(delta) > 50) go(delta > 0 ? -1 : 1);
    touchStartX.current = null;
  };

  if (images.length === 0) {
    return <div className="gal-empty">Rasmlar hali qo‘shilmagan</div>;
  }

  const current = images[index];

  return (
    <div className="gal">
      <div
        className="gal-main"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <Image
          src={current.src}
          alt={current.alt}
          fill
          priority
          sizes="(max-width: 640px) 100vw, 720px"
          className="gal-img"
          style={{ objectFit: 'cover' }}
          key={current.src}
        />
        {images.length > 1 && (
          <>
            <button
              type="button"
              className="gal-nav gal-prev"
              onClick={() => go(-1)}
              aria-label="Oldingi rasm"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button
              type="button"
              className="gal-nav gal-next"
              onClick={() => go(1)}
              aria-label="Keyingi rasm"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <span className="gal-counter">
              {index + 1} / {images.length}
            </span>
          </>
        )}
      </div>

      {images.length > 1 && (
        <div className="gal-thumbs" role="tablist">
          {images.map((img, i) => (
            <button
              key={img.src}
              type="button"
              className={`gal-thumb ${i === index ? 'is-active' : ''}`}
              onClick={() => setIndex(i)}
              aria-label={`${i + 1}-rasm: ${img.alt}`}
              aria-selected={i === index}
              role="tab"
            >
              <Image
                src={img.thumb ?? img.src}
                alt=""
                width={90}
                height={64}
                sizes="90px"
                loading="lazy"
              />
            </button>
          ))}
        </div>
      )}

      <style jsx>{`
        .gal {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .gal-empty {
          text-align: center;
          padding: 80px 20px;
          color: #5c6b65;
          font-family: 'DM Sans', system-ui, sans-serif;
        }
        .gal-main {
          position: relative;
          width: 100%;
          aspect-ratio: 16 / 10;
          background: #0c1814;
          border-radius: 16px;
          overflow: hidden;
        }
        .gal-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          animation: galFade 0.35s ease;
        }
        @keyframes galFade {
          from { opacity: 0.5; transform: scale(1.02); }
          to { opacity: 1; transform: scale(1); }
        }
        .gal-nav {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          width: 44px;
          height: 44px;
          border-radius: 50%;
          background: rgba(253, 252, 249, 0.92);
          border: none;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: #0c1814;
          transition: all 0.2s ease;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }
        .gal-nav:hover {
          background: #fdfcf9;
          transform: translateY(-50%) scale(1.05);
        }
        .gal-prev { left: 16px; }
        .gal-next { right: 16px; }
        .gal-counter {
          position: absolute;
          bottom: 16px;
          right: 16px;
          background: rgba(12, 24, 20, 0.7);
          color: #fdfcf9;
          padding: 6px 12px;
          border-radius: 100px;
          font-family: 'DM Sans', system-ui, sans-serif;
          font-size: 12px;
          font-weight: 500;
          letter-spacing: 0.5px;
          backdrop-filter: blur(8px);
        }

        .gal-thumbs {
          display: flex;
          gap: 8px;
          overflow-x: auto;
          padding-bottom: 4px;
          scrollbar-width: thin;
        }
        .gal-thumb {
          flex-shrink: 0;
          width: 90px;
          height: 64px;
          border-radius: 8px;
          overflow: hidden;
          border: 2px solid transparent;
          background: transparent;
          cursor: pointer;
          padding: 0;
          transition: all 0.2s ease;
          opacity: 0.6;
        }
        .gal-thumb:hover { opacity: 1; }
        .gal-thumb.is-active {
          border-color: #065f46;
          opacity: 1;
        }
        .gal-thumb img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }

        @media (max-width: 640px) {
          .gal-main { aspect-ratio: 4 / 3; }
          .gal-nav { width: 38px; height: 38px; }
          .gal-prev { left: 10px; }
          .gal-next { right: 10px; }
          .gal-thumb { width: 72px; height: 52px; }
        }
      `}</style>
    </div>
  );
}
