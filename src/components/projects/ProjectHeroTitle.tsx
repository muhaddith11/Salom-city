'use client';

import { useEffect, useState } from 'react';

interface ProjectHeroTitleProps {
  title: string;
  phase: string;
  statusText: string;
  statusBg: string;
  statusFg: string;
  theme: 'emerald' | 'navy' | 'amber';
}

const themeAccents = {
  emerald: { dot: '#10b981', phase: 'rgba(110,231,183,0.7)' },
  navy:    { dot: '#60a5fa', phase: 'rgba(147,197,253,0.7)' },
  amber:   { dot: '#f59e0b', phase: 'rgba(252,211,77,0.7)' },
};

export function ProjectHeroTitle({
  title, phase, statusText, statusBg, statusFg, theme,
}: ProjectHeroTitleProps) {
  const [visible, setVisible] = useState(false);
  const accent = themeAccents[theme];

  useEffect(() => {
    // Small delay so CSS transition fires after mount
    const t = setTimeout(() => setVisible(true), 80);
    return () => clearTimeout(t);
  }, []);

  // Split title into "Salom City —" and the project name part
  const dashIdx = title.indexOf('—');
  const prefix = dashIdx !== -1 ? title.slice(0, dashIdx + 1).trim() : '';
  const projectName = dashIdx !== -1 ? title.slice(dashIdx + 1).trim() : title;

  return (
    <div>
      {/* Status + phase row */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          marginBottom: 20,
          opacity: visible ? 1 : 0,
          transform: visible ? 'translateY(0)' : 'translateY(16px)',
          transition: 'opacity 0.6s ease 0.1s, transform 0.6s ease 0.1s',
        }}
      >
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '5px 14px',
            borderRadius: 100,
            fontSize: 11,
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            background: statusBg,
            color: statusFg,
          }}
        >
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'currentColor', display: 'inline-block' }} />
          {statusText}
        </span>
        <span style={{ color: accent.phase, fontSize: 13, textTransform: 'uppercase', letterSpacing: '0.2em', fontWeight: 500 }}>
          {phase}
        </span>
      </div>

      {/* Prefix line: "Salom City —" */}
      {prefix && (
        <div style={{ overflow: 'hidden', marginBottom: 4 }}>
          <div
            style={{
              fontFamily: "'Instrument Serif', Georgia, serif",
              fontSize: 'clamp(20px, 3vw, 32px)',
              color: 'rgba(255,255,255,0.55)',
              letterSpacing: '-0.01em',
              fontWeight: 400,
              transform: visible ? 'translateY(0)' : 'translateY(110%)',
              transition: 'transform 0.7s cubic-bezier(0.16,1,0.3,1) 0.25s',
            }}
          >
            {prefix}
          </div>
        </div>
      )}

      {/* Main project name — big, character-by-character reveal */}
      <div
        style={{
          fontFamily: "'Instrument Serif', Georgia, serif",
          fontSize: 'clamp(42px, 7vw, 88px)',
          color: '#ffffff',
          letterSpacing: '-0.025em',
          lineHeight: 1.05,
          fontWeight: 400,
        }}
      >
        {projectName.split('').map((char, i) => (
          <span
            key={i}
            style={{
              display: 'inline-block',
              opacity: visible ? 1 : 0,
              transform: visible ? 'translateY(0) rotateX(0deg)' : 'translateY(30px) rotateX(-30deg)',
              transition: `opacity 0.5s ease ${0.4 + i * 0.035}s, transform 0.6s cubic-bezier(0.16,1,0.3,1) ${0.4 + i * 0.035}s`,
              whiteSpace: char === ' ' ? 'pre' : 'normal',
            }}
          >
            {char === ' ' ? ' ' : char}
          </span>
        ))}
      </div>

      {/* Accent underline */}
      <div
        style={{
          height: 3,
          borderRadius: 2,
          background: `linear-gradient(90deg, ${accent.dot}, transparent)`,
          marginTop: 20,
          width: visible ? '180px' : '0px',
          transition: 'width 0.8s cubic-bezier(0.16,1,0.3,1) 0.9s',
        }}
      />
    </div>
  );
}
