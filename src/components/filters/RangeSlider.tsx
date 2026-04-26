'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

interface RangeSliderProps {
  min: number;
  max: number;
  step?: number;
  valueMin?: number;
  valueMax?: number;
  onChange: (min: number | undefined, max: number | undefined) => void;
  format?: (v: number) => string;
}

/**
 * Dual-handle slider (min/max tanlash uchun).
 * Native HTML range'lar ikkitadan foydalanadi.
 */
export function RangeSlider({
  min,
  max,
  step = 1,
  valueMin,
  valueMax,
  onChange,
  format = (v) => v.toLocaleString(),
}: RangeSliderProps) {
  const [localMin, setLocalMin] = useState(valueMin ?? min);
  const [localMax, setLocalMax] = useState(valueMax ?? max);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Tashqi qiymat o'zgarsa, lokal holat yangilanadi
  useEffect(() => {
    setLocalMin(valueMin ?? min);
    setLocalMax(valueMax ?? max);
  }, [valueMin, valueMax, min, max]);

  // Debounce — onChange juda tez chaqirilmasin
  const debouncedChange = useCallback(
    (nextMin: number, nextMax: number) => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        onChange(
          nextMin === min ? undefined : nextMin,
          nextMax === max ? undefined : nextMax,
        );
      }, 300);
    },
    [min, max, onChange],
  );

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  const handleMinChange = (v: number) => {
    const clamped = Math.min(v, localMax - step);
    setLocalMin(clamped);
    debouncedChange(clamped, localMax);
  };
  const handleMaxChange = (v: number) => {
    const clamped = Math.max(v, localMin + step);
    setLocalMax(clamped);
    debouncedChange(localMin, clamped);
  };

  const minPercent = ((localMin - min) / (max - min)) * 100;
  const maxPercent = ((localMax - min) / (max - min)) * 100;

  return (
    <div className="range-slider">
      <div className="range-header">
        <span className="range-value">{format(localMin)}</span>
        <span className="range-sep" aria-hidden>
          &mdash;
        </span>
        <span className="range-value">{format(localMax)}</span>
      </div>

      <div className="range-track-wrap">
        <div className="range-track-bg" />
        <div
          className="range-track-fill"
          style={{
            left: `${minPercent}%`,
            right: `${100 - maxPercent}%`,
          }}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={localMin}
          onChange={(e) => handleMinChange(Number(e.target.value))}
          className="range-input range-input-min"
          aria-label="Minimum"
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={localMax}
          onChange={(e) => handleMaxChange(Number(e.target.value))}
          className="range-input range-input-max"
          aria-label="Maksimum"
        />
      </div>

      <style jsx>{`
        .range-slider {
          display: flex;
          flex-direction: column;
          gap: 12px;
          padding: 4px 0;
        }
        .range-header {
          display: flex;
          align-items: center;
          gap: 8px;
          font-family: 'Instrument Serif', Georgia, serif;
          font-size: 16px;
          color: var(--color-ink-900, #0c1814);
          font-variant-numeric: tabular-nums;
        }
        .range-sep {
          color: var(--color-ink-400, #b4b3a9);
        }
        .range-track-wrap {
          position: relative;
          height: 36px;
          margin: 0 10px;
        }
        .range-track-bg {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          left: 0;
          right: 0;
          height: 4px;
          background: rgba(6, 95, 70, 0.12);
          border-radius: 2px;
        }
        .range-track-fill {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          height: 4px;
          background: var(--color-brand-800, #065f46);
          border-radius: 2px;
        }
        .range-input {
          position: absolute;
          top: 0;
          left: -10px;
          right: -10px;
          width: calc(100% + 20px);
          height: 36px;
          background: transparent;
          appearance: none;
          -webkit-appearance: none;
          pointer-events: none;
          z-index: 3;
        }
        .range-input::-webkit-slider-thumb {
          appearance: none;
          -webkit-appearance: none;
          width: 22px;
          height: 22px;
          background: var(--color-ink-50, #fdfcf9);
          border: 2px solid var(--color-brand-800, #065f46);
          border-radius: 50%;
          cursor: grab;
          pointer-events: auto;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
          transition: transform 0.1s ease;
        }
        .range-input::-webkit-slider-thumb:hover {
          transform: scale(1.15);
        }
        .range-input::-webkit-slider-thumb:active {
          cursor: grabbing;
          transform: scale(1.1);
        }
        .range-input::-moz-range-thumb {
          width: 22px;
          height: 22px;
          background: var(--color-ink-50, #fdfcf9);
          border: 2px solid var(--color-brand-800, #065f46);
          border-radius: 50%;
          cursor: grab;
          pointer-events: auto;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
        }
      `}</style>
    </div>
  );
}
