'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AdminLayout } from '@/components/admin/AdminLayout';

interface Stats {
  apartments: { total: number; available: number; reserved: number; sold: number };
  leads: { total: number; today: number };
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    Promise.all([
      fetch('/api/admin/apartments').then((r) => r.json()),
      fetch('/api/admin/leads').then((r) => r.json()),
    ]).then(([apts, leadsData]) => {
      const items = apts.items ?? [];
      const leads = leadsData.leads ?? [];
      const today = new Date().toDateString();
      setStats({
        apartments: {
          total: items.length,
          available: items.filter((a: { status: string }) => a.status === 'AVAILABLE').length,
          reserved: items.filter((a: { status: string }) => a.status === 'RESERVED').length,
          sold: items.filter((a: { status: string }) => a.status === 'SOLD').length,
        },
        leads: {
          total: leads.length,
          today: leads.filter((l: { createdAt: string }) =>
            new Date(l.createdAt).toDateString() === today,
          ).length,
        },
      });
    }).catch(() => {});
  }, []);

  return (
    <AdminLayout title="Dashboard">

      {/* Stat cards row */}
      <div className="stats-grid">
        <StatCard
          label="Jami xonadon"
          value={stats?.apartments.total}
          icon="building"
          accent="#0d2218"
          bg="#f0ede4"
        />
        <StatCard
          label="Sotuvda"
          value={stats?.apartments.available}
          icon="check"
          accent="#065f46"
          bg="#ecfdf5"
        />
        <StatCard
          label="Band qilingan"
          value={stats?.apartments.reserved}
          icon="clock"
          accent="#b45309"
          bg="#fffbeb"
        />
        <StatCard
          label="Sotilgan"
          value={stats?.apartments.sold}
          icon="sold"
          accent="#991b1b"
          bg="#fef2f2"
        />
      </div>

      {/* Second row */}
      <div className="stats-grid stats-grid--2 mt">
        <StatCard
          label="Jami murojaatlar"
          value={stats?.leads.total}
          icon="inbox"
          accent="#065f46"
          bg="#ecfdf5"
        />
        <StatCard
          label="Bugungi murojaatlar"
          value={stats?.leads.today}
          icon="star"
          accent="#7c3aed"
          bg="#f5f3ff"
        />
      </div>

      {/* Quick links */}
      <div className="section-title">Tezkor havolalar</div>
      <div className="links-grid">
        <QuickLink
          href="/admin/apartments/new"
          title="Yangi xonadon qo'shish"
          desc="Xonadon ma'lumotlari, narx, rasmlar"
          icon="plus"
        />
        <QuickLink
          href="/admin/apartments"
          title="Xonadonlarni boshqarish"
          desc="Tahrirlash, o'chirish, holat o'zgartirish"
          icon="list"
        />
        <QuickLink
          href="/admin/leads"
          title="Murojaatlar ro'yxati"
          desc="Mijozlarning so'rovlari va ma'lumotlari"
          icon="inbox"
        />
        <QuickLink
          href="/"
          title="Saytni ko'rish"
          desc="Asosiy sayt ochiladi (yangi oynada)"
          icon="eye"
          external
        />
      </div>

      <style jsx>{`
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
        }
        .stats-grid--2 {
          grid-template-columns: repeat(2, 1fr);
        }
        .mt { margin-top: 16px; }
        .section-title {
          font-size: 13px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.8px;
          color: #5c6b65;
          margin: 28px 0 12px;
        }
        .links-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 14px;
        }
        @media (max-width: 900px) {
          .stats-grid { grid-template-columns: repeat(2, 1fr); }
          .links-grid { grid-template-columns: 1fr; }
        }
        @media (max-width: 500px) {
          .stats-grid { grid-template-columns: 1fr; }
          .stats-grid--2 { grid-template-columns: 1fr; }
        }
      `}</style>
    </AdminLayout>
  );
}

function StatCard({
  label, value, icon, accent, bg,
}: {
  label: string; value?: number; icon: string; accent: string; bg: string;
}) {
  return (
    <div style={{
      background: '#fff',
      border: '1px solid rgba(0,0,0,0.06)',
      borderRadius: 14,
      padding: '20px 22px',
      display: 'flex',
      alignItems: 'flex-start',
      gap: 14,
    }}>
      <div style={{
        width: 44, height: 44, borderRadius: 12,
        background: bg,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: accent, flexShrink: 0,
        border: `1px solid ${accent}20`,
      }}>
        <CardIcon name={icon} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.7px', color: '#9ca3af', marginBottom: 4 }}>
          {label}
        </div>
        <div style={{ fontSize: 32, fontWeight: 700, color: '#0d2218', letterSpacing: '-0.5px', fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>
          {value ?? '—'}
        </div>
      </div>
    </div>
  );
}

function QuickLink({
  href, title, desc, icon, external,
}: {
  href: string; title: string; desc: string; icon: string; external?: boolean;
}) {
  const props = external ? { target: '_blank', rel: 'noopener noreferrer' } : {};
  return (
    <Link href={href} {...props} style={{
      display: 'flex', alignItems: 'center', gap: 14,
      background: '#fff',
      border: '1px solid rgba(0,0,0,0.06)',
      borderRadius: 12, padding: '16px 18px',
      textDecoration: 'none', transition: 'all 0.15s',
    }}
    onMouseEnter={(e) => {
      (e.currentTarget as HTMLAnchorElement).style.borderColor = 'rgba(6,95,70,0.25)';
      (e.currentTarget as HTMLAnchorElement).style.boxShadow = '0 4px 20px rgba(6,95,70,0.08)';
    }}
    onMouseLeave={(e) => {
      (e.currentTarget as HTMLAnchorElement).style.borderColor = 'rgba(0,0,0,0.06)';
      (e.currentTarget as HTMLAnchorElement).style.boxShadow = 'none';
    }}>
      <div style={{
        width: 40, height: 40, borderRadius: 10,
        background: '#f5f3ee',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: '#0d2218', flexShrink: 0,
      }}>
        <CardIcon name={icon} />
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: '#0d2218' }}>{title}</div>
        <div style={{ fontSize: 12, color: '#9ca3af', marginTop: 2 }}>{desc}</div>
      </div>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#d1d5db" strokeWidth="2">
        <path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    </Link>
  );
}

function CardIcon({ name }: { name: string }) {
  const p = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  switch (name) {
    case 'building': return <svg {...p}><rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M8 10h.01M16 10h.01M8 14h.01M16 14h.01"/></svg>;
    case 'check': return <svg {...p}><path d="M20 6L9 17l-5-5"/></svg>;
    case 'clock': return <svg {...p}><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>;
    case 'sold': return <svg {...p}><path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 21 12 17.77 5.82 21 7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>;
    case 'inbox': return <svg {...p}><path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11L2 12v6a2 2 0 002 2h16a2 2 0 002-2v-6l-3.45-6.89A2 2 0 0016.76 4H7.24a2 2 0 00-1.79 1.11z"/></svg>;
    case 'star': return <svg {...p}><path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 21 12 17.77 5.82 21 7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>;
    case 'plus': return <svg {...p}><path d="M12 5v14M5 12h14"/></svg>;
    case 'list': return <svg {...p}><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>;
    case 'eye': return <svg {...p}><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>;
    default: return null;
  }
}
