'use client';

interface StatusBadgeProps {
  status: 'AVAILABLE' | 'RESERVED' | 'SOLD';
}

const config = {
  AVAILABLE: { label: 'Sotuvda', bg: '#ecfdf5', fg: '#065f46', dot: '#10b981' },
  RESERVED: { label: 'Band', bg: '#fef3c7', fg: '#92400e', dot: '#f59e0b' },
  SOLD: { label: 'Sotilgan', bg: '#fee2e2', fg: '#991b1b', dot: '#ef4444' },
} as const;

export function StatusBadge({ status }: StatusBadgeProps) {
  const c = config[status];
  return (
    <span className="badge" style={{ background: c.bg, color: c.fg }}>
      <span className="dot" style={{ background: c.dot }} />
      {c.label}
      <style jsx>{`
        .badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 4px 10px;
          border-radius: 100px;
          font-size: 12px;
          font-weight: 500;
          font-family: 'DM Sans', system-ui, sans-serif;
          white-space: nowrap;
        }
        .dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
        }
      `}</style>
    </span>
  );
}
