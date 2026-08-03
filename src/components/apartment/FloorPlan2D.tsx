'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';

interface FloorPlan2DProps {
  plan: { src: string; alt: string };
}

interface Transform {
  scale: number;
  x: number;
  y: number;
}

const MIN_SCALE = 1;
const MAX_SCALE = 4;
const SCALE_STEP = 0.2;

export function FloorPlan2D({ plan }: FloorPlan2DProps) {
  const trn = useTranslations('apartment_modal');
  const containerRef = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState<Transform>({ scale: 1, x: 0, y: 0 });
  const dragging = useRef(false);
  const lastPoint = useRef({ x: 0, y: 0 });
  const pinchStart = useRef<{ dist: number; scale: number } | null>(null);

  const clamp = (val: number, min: number, max: number) =>
    Math.min(Math.max(val, min), max);

  const zoom = useCallback((delta: number, cx?: number, cy?: number) => {
    setTransform((prev) => {
      const newScale = clamp(prev.scale + delta, MIN_SCALE, MAX_SCALE);
      if (newScale === prev.scale) return prev;

      // Zoom kursor atrofida
      if (cx !== undefined && cy !== undefined && containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        const originX = cx - rect.left - rect.width / 2;
        const originY = cy - rect.top - rect.height / 2;
        const ratio = newScale / prev.scale;
        return {
          scale: newScale,
          x: originX - (originX - prev.x) * ratio,
          y: originY - (originY - prev.y) * ratio,
        };
      }
      return { ...prev, scale: newScale };
    });
  }, []);

  const reset = () => setTransform({ scale: 1, x: 0, y: 0 });

  // Wheel zoom
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? SCALE_STEP : -SCALE_STEP;
      zoom(delta, e.clientX, e.clientY);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [zoom]);

  // Mouse drag
  const onMouseDown = (e: React.MouseEvent) => {
    if (transform.scale <= 1) return;
    dragging.current = true;
    lastPoint.current = { x: e.clientX, y: e.clientY };
  };
  const onMouseMove = (e: React.MouseEvent) => {
    if (!dragging.current) return;
    const dx = e.clientX - lastPoint.current.x;
    const dy = e.clientY - lastPoint.current.y;
    lastPoint.current = { x: e.clientX, y: e.clientY };
    setTransform((p) => ({ ...p, x: p.x + dx, y: p.y + dy }));
  };
  const endDrag = () => {
    dragging.current = false;
  };

  // Touch: pinch + pan
  const onTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const [a, b] = [e.touches[0], e.touches[1]];
      const dist = Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY);
      pinchStart.current = { dist, scale: transform.scale };
    } else if (e.touches.length === 1 && transform.scale > 1) {
      dragging.current = true;
      lastPoint.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
      };
    }
  };
  const onTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && pinchStart.current) {
      e.preventDefault();
      const [a, b] = [e.touches[0], e.touches[1]];
      const dist = Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY);
      const ratio = dist / pinchStart.current.dist;
      const newScale = clamp(
        pinchStart.current.scale * ratio,
        MIN_SCALE,
        MAX_SCALE,
      );
      setTransform((p) => ({ ...p, scale: newScale }));
    } else if (e.touches.length === 1 && dragging.current) {
      const dx = e.touches[0].clientX - lastPoint.current.x;
      const dy = e.touches[0].clientY - lastPoint.current.y;
      lastPoint.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
      };
      setTransform((p) => ({ ...p, x: p.x + dx, y: p.y + dy }));
    }
  };
  const onTouchEnd = () => {
    dragging.current = false;
    pinchStart.current = null;
  };

  return (
    <div className="plan-wrap">
      <div
        ref={containerRef}
        className="plan-viewport"
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={endDrag}
        onMouseLeave={endDrag}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        style={{ cursor: transform.scale > 1 ? 'grab' : 'zoom-in' }}
      >
        {/*
          Bu yerda ataylab next/image ishlatilmaydi: zoom/pan uchun rasmga
          dinamik CSS `transform` (translate + scale) qo'llanadi va u `translate`
          bilan markazlashtiriladi. next/image wrapper/fill pozitsiyalashi bu
          erkin transform sxemasini buzadi. Shuning uchun xom <img> saqlanadi.
        */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={plan.src}
          alt={plan.alt}
          className="plan-img"
          draggable={false}
          loading="eager"
          decoding="async"
          style={{
            transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`,
          }}
        />
      </div>

      <div className="plan-controls">
        <button
          type="button"
          onClick={() => zoom(-SCALE_STEP)}
          disabled={transform.scale <= MIN_SCALE}
          aria-label="Kichraytirish"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M5 12h14" strokeLinecap="round" />
          </svg>
        </button>
        <span className="plan-zoom-label">{Math.round(transform.scale * 100)}%</span>
        <button
          type="button"
          onClick={() => zoom(SCALE_STEP)}
          disabled={transform.scale >= MAX_SCALE}
          aria-label="Kattalashtirish"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M12 5v14M5 12h14" strokeLinecap="round" />
          </svg>
        </button>
        <button
          type="button"
          onClick={reset}
          disabled={transform.scale === 1 && transform.x === 0 && transform.y === 0}
          aria-label={trn('plan_reset')}
          className="plan-reset"
        >
          {trn('plan_reset')}
        </button>
      </div>

      <p className="plan-hint">
        · {trn('plan_hint')}
      </p>

      <style jsx>{`
        .plan-wrap {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .plan-viewport {
          position: relative;
          width: 100%;
          aspect-ratio: 4 / 3;
          background:
            linear-gradient(135deg, #f7f5ef 0%, #ecfdf5 100%),
            repeating-linear-gradient(
              0deg,
              rgba(6, 95, 70, 0.04) 0,
              rgba(6, 95, 70, 0.04) 1px,
              transparent 1px,
              transparent 32px
            );
          background-blend-mode: multiply;
          border: 1px solid rgba(6, 95, 70, 0.12);
          border-radius: 16px;
          overflow: hidden;
          touch-action: none;
          user-select: none;
        }
        .plan-img {
          position: absolute;
          top: 50%;
          left: 50%;
          max-width: 100%;
          max-height: 100%;
          transform-origin: center;
          will-change: transform;
          transition: transform 0.05s linear;
          /* Center the image before transform */
          translate: -50% -50%;
        }
        .plan-controls {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          background: #f7f5ef;
          border: 1px solid rgba(6, 95, 70, 0.12);
          border-radius: 100px;
          padding: 4px;
          width: fit-content;
          align-self: center;
        }
        .plan-controls button {
          width: 36px;
          height: 36px;
          border-radius: 100px;
          background: transparent;
          border: none;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: #0c1814;
          transition: background 0.15s ease;
        }
        .plan-controls button:hover:not(:disabled) {
          background: rgba(6, 95, 70, 0.12);
        }
        .plan-controls button:disabled {
          opacity: 0.35;
          cursor: not-allowed;
        }
        .plan-zoom-label {
          font-family: 'DM Sans', system-ui, sans-serif;
          font-size: 13px;
          font-weight: 600;
          color: #0c1814;
          min-width: 48px;
          text-align: center;
          font-variant-numeric: tabular-nums;
        }
        .plan-reset {
          font-family: 'DM Sans', system-ui, sans-serif;
          font-size: 12px !important;
          font-weight: 500;
          padding: 0 14px !important;
          width: auto !important;
          color: #5c6b65 !important;
        }
        .plan-hint {
          text-align: center;
          font-family: 'DM Sans', system-ui, sans-serif;
          font-size: 12px;
          color: #5c6b65;
          margin: 0;
        }
      `}</style>
    </div>
  );
}
