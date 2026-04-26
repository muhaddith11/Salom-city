'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';

interface ApartmentViewer3DProps {
  model: { src: string; poster?: string };
}

// <model-viewer> web component tiplari src/types/global.d.ts da e'lon qilingan

export function ApartmentViewer3D({ model }: ApartmentViewer3DProps) {
  const t = useTranslations('apartment_modal');
  const [scriptLoaded, setScriptLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const viewerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    // Web component allaqachon yuklanganmi?
    if (
      typeof window !== 'undefined' &&
      customElements.get('model-viewer')
    ) {
      setScriptLoaded(true);
      return;
    }

    // Dinamik yuklash
    const id = 'model-viewer-script';
    if (document.getElementById(id)) {
      // Boshqa komponent tomonidan yuklanmoqda — kutamiz
      const check = setInterval(() => {
        if (customElements.get('model-viewer')) {
          setScriptLoaded(true);
          clearInterval(check);
        }
      }, 100);
      return () => clearInterval(check);
    }

    const script = document.createElement('script');
    script.id = id;
    script.type = 'module';
    script.src =
      'https://cdn.jsdelivr.net/npm/@google/model-viewer@3.5.0/dist/model-viewer.min.js';
    script.onload = () => setScriptLoaded(true);
    script.onerror = () =>
      setError('3D kutubxonasini yuklab bo\u2018lmadi');
    document.head.appendChild(script);
  }, []);

  // model-viewer event listener
  useEffect(() => {
    const el = viewerRef.current;
    if (!el || !scriptLoaded) return;
    const onLoad = () => setError(null);
    const onError = () => setError(t('viewer3d_error'));
    el.addEventListener('load', onLoad);
    el.addEventListener('error', onError);
    return () => {
      el.removeEventListener('load', onLoad);
      el.removeEventListener('error', onError);
    };
  }, [scriptLoaded, t]);

  return (
    <div className="v3d">
      <div className="v3d-stage">
        {!scriptLoaded && !error && (
          <div className="v3d-loading">
            <div className="v3d-spinner" />
            <p>{t('viewer3d_loading')}</p>
          </div>
        )}

        {error && (
          <div className="v3d-error">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 8v4M12 16h.01" strokeLinecap="round" />
            </svg>
            <p>{error}</p>
          </div>
        )}

        {scriptLoaded && !error && (
          <model-viewer
            ref={(el: HTMLElement | null) => {
              viewerRef.current = el;
            }}
            src={model.src}
            poster={model.poster}
            alt="Xonadon 3D ko\u2018rinishi"
            camera-controls
            auto-rotate
            auto-rotate-delay={3000}
            shadow-intensity="1"
            shadow-softness="0.8"
            exposure="1"
            ar
            ar-modes="webxr scene-viewer quick-look"
            touch-action="pan-y"
            interaction-prompt="none"
            loading="eager"
            style={{
              width: '100%',
              height: '100%',
              background: 'transparent',
              ['--poster-color' as string]: 'transparent',
            }}
          />
        )}
      </div>

      <div className="v3d-hint">
        <div className="v3d-hint-item">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M12 2v4M12 18v4M2 12h4M18 12h4" strokeLinecap="round" />
            <circle cx="12" cy="12" r="3" />
          </svg>
          <span>{t('viewer3d_hints.rotate')}</span>
        </div>
        <div className="v3d-hint-item">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-4-4" strokeLinecap="round" />
            <path d="M8 11h6M11 8v6" strokeLinecap="round" />
          </svg>
          <span>{t('viewer3d_hints.zoom')}</span>
        </div>
        <div className="v3d-hint-item">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
            <rect x="5" y="2" width="14" height="20" rx="2" />
            <path d="M12 18h.01" strokeLinecap="round" />
          </svg>
          <span>{t('viewer3d_hints.ar')}</span>
        </div>
      </div>

      <style jsx>{`
        .v3d {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .v3d-stage {
          position: relative;
          width: 100%;
          aspect-ratio: 16 / 10;
          background:
            radial-gradient(
              ellipse at center,
              #ecfdf5 0%,
              #f7f5ef 60%,
              #e8ebe5 100%
            );
          border: 1px solid rgba(6, 95, 70, 0.12);
          border-radius: 16px;
          overflow: hidden;
        }
        .v3d-loading,
        .v3d-error {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 14px;
          font-family: 'DM Sans', system-ui, sans-serif;
          color: #5c6b65;
          font-size: 14px;
        }
        .v3d-error { color: #b45309; }
        .v3d-error p { margin: 0; }
        .v3d-loading p { margin: 0; }
        .v3d-spinner {
          width: 40px;
          height: 40px;
          border: 2px solid rgba(6, 95, 70, 0.15);
          border-top-color: #065f46;
          border-radius: 50%;
          animation: v3dSpin 0.8s linear infinite;
        }
        @keyframes v3dSpin {
          to { transform: rotate(360deg); }
        }

        .v3d-hint {
          display: flex;
          flex-wrap: wrap;
          gap: 16px;
          padding: 14px 18px;
          background: #f7f5ef;
          border-radius: 12px;
        }
        .v3d-hint-item {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-family: 'DM Sans', system-ui, sans-serif;
          font-size: 12px;
          color: #5c6b65;
        }
        .v3d-hint-item :global(svg) {
          color: #065f46;
          flex-shrink: 0;
        }

        @media (max-width: 640px) {
          .v3d-stage { aspect-ratio: 4 / 3; }
          .v3d-hint { gap: 10px; padding: 12px; }
        }
      `}</style>
    </div>
  );
}
