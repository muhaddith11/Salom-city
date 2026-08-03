'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { StatusBadge } from '@/components/admin/StatusBadge';

interface AdminApartment {
  id: string;
  code: string;
  name: string;
  project: string;
  area: number;
  rooms: number;
  floor: number | null;
  price: number | null;
  status: 'AVAILABLE' | 'RESERVED' | 'SOLD';
  isPublished: boolean;
  images: Array<{ src: string; thumb: string | null; alt: string }>;
  _count: { leads: number };
  createdAt: string;
}

export default function AdminApartmentsPage() {
  const [items, setItems] = useState<AdminApartment[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/apartments');
      if (!res.ok) throw new Error('Yuklab bo‘lmadi');
      const data = await res.json();
      setItems(data.items);
    } catch (e) {
      // eslint-disable-next-line no-console
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    return items.filter((a) => {
      if (statusFilter !== 'all' && a.status !== statusFilter) return false;
      if (search) {
        const q = search.toLowerCase();
        return (
          a.code.toLowerCase().includes(q) ||
          a.name.toLowerCase().includes(q) ||
          a.project.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [items, search, statusFilter]);

  const handleDelete = async (apt: AdminApartment) => {
    if (
      !confirm(
        `"${apt.code} — ${apt.name}" xonadonini o‘chirishni tasdiqlaysizmi?`,
      )
    ) {
      return;
    }
    const res = await fetch(`/api/admin/apartments/${apt.id}`, {
      method: 'DELETE',
    });
    if (!res.ok) {
      alert('O‘chirib bo‘lmadi');
      return;
    }
    setItems((prev) => prev.filter((i) => i.id !== apt.id));
  };

  const stats = useMemo(
    () => ({
      total: items.length,
      available: items.filter((i) => i.status === 'AVAILABLE').length,
      reserved: items.filter((i) => i.status === 'RESERVED').length,
      sold: items.filter((i) => i.status === 'SOLD').length,
    }),
    [items],
  );

  return (
    <AdminLayout title="Xonadonlar">
      {/* Top bar */}
      <div className="topbar">
        <div className="stats">
          <StatItem label="Jami" value={stats.total} />
          <StatItem label="Sotuvda" value={stats.available} tone="available" />
          <StatItem label="Band" value={stats.reserved} tone="reserved" />
          <StatItem label="Sotilgan" value={stats.sold} tone="sold" />
        </div>
        <Link href="/admin/apartments/new" className="btn-primary">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 5v14M5 12h14" strokeLinecap="round" />
          </svg>
          Yangi qo&apos;shish
        </Link>
      </div>

      {/* Filters */}
      <div className="filters">
        <div className="search">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-4-4" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            placeholder="Kod, nom yoki loyiha bo'yicha qidiring..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="select"
        >
          <option value="all">Barcha holatlar</option>
          <option value="AVAILABLE">Sotuvda</option>
          <option value="RESERVED">Band</option>
          <option value="SOLD">Sotilgan</option>
        </select>
      </div>

      {/* Table */}
      {loading ? (
        <div className="loading">Yuklanmoqda...</div>
      ) : filtered.length === 0 ? (
        <div className="empty">
          {items.length === 0 ? (
            <>
              <p>Hali xonadonlar yo&apos;q.</p>
              <Link href="/admin/apartments/new" className="btn-primary">
                Birinchi xonadonni qo&apos;shish
              </Link>
            </>
          ) : (
            <p>Filtrga mos xonadon topilmadi.</p>
          )}
        </div>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th></th>
                <th>Kod</th>
                <th>Nomi</th>
                <th>Loyiha</th>
                <th className="num">Maydon</th>
                <th className="num">Xonalar</th>
                <th className="num">Qavat</th>
                <th className="num">Narx</th>
                <th>Holat</th>
                <th className="num">Lead</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((apt) => (
                <tr key={apt.id}>
                  <td>
                    {apt.images[0] ? (
                      <Image
                        src={apt.images[0].thumb ?? apt.images[0].src}
                        alt=""
                        width={48}
                        height={36}
                        sizes="48px"
                        className="thumb"
                      />
                    ) : (
                      <div className="thumb thumb-placeholder" />
                    )}
                  </td>
                  <td>
                    <span className="code">{apt.code}</span>
                  </td>
                  <td>
                    <div>{apt.name}</div>
                    {!apt.isPublished && (
                      <span className="draft">Chernovik</span>
                    )}
                  </td>
                  <td className="muted">{apt.project}</td>
                  <td className="num">{apt.area} m²</td>
                  <td className="num">{apt.rooms}</td>
                  <td className="num">{apt.floor ?? '—'}</td>
                  <td className="num">
                    {apt.price ? `$${apt.price.toLocaleString()}` : '—'}
                  </td>
                  <td>
                    <StatusBadge status={apt.status} />
                  </td>
                  <td className="num">{apt._count.leads}</td>
                  <td className="actions">
                    <Link
                      href={`/admin/apartments/${apt.id}`}
                      className="btn-icon"
                      title="Tahrirlash"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <path d="M12 20h9M16.5 3.5a2.121 2.121 0 113 3L7 19l-4 1 1-4L16.5 3.5z" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(apt)}
                      className="btn-icon btn-icon-danger"
                      title="O‘chirish"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2M5 6l1 14a2 2 0 002 2h8a2 2 0 002-2l1-14" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <style jsx>{`
        .topbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          margin-bottom: 24px;
          flex-wrap: wrap;
        }
        .stats {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }

        .filters {
          display: flex;
          gap: 12px;
          margin-bottom: 20px;
        }
        .search {
          flex: 1;
          position: relative;
          display: flex;
          align-items: center;
        }
        .search :global(svg) {
          position: absolute;
          left: 14px;
          color: #9ca3af;
        }
        .search input {
          width: 100%;
          padding: 11px 14px 11px 40px;
          background: #fff;
          border: 1px solid rgba(0,0,0,0.08);
          border-radius: 10px;
          font-size: 14px;
          font-family: inherit;
          color: #0d2218;
          transition: all 0.15s ease;
        }
        .search input:focus {
          outline: none;
          border-color: #065f46;
          box-shadow: 0 0 0 3px rgba(6, 95, 70, 0.12);
        }
        .select {
          padding: 11px 14px;
          background: #fff;
          border: 1px solid rgba(0,0,0,0.08);
          border-radius: 10px;
          font-size: 14px;
          font-family: inherit;
          color: #0d2218;
          cursor: pointer;
        }

        .loading,
        .empty {
          text-align: center;
          padding: 80px 20px;
          background: #fff;
          border-radius: 14px;
          border: 1px dashed rgba(0,0,0,0.1);
          color: #9ca3af;
          font-size: 15px;
        }
        .empty p {
          margin: 0 0 16px 0;
        }

        .table-wrap {
          background: #fff;
          border-radius: 14px;
          overflow: auto;
          border: 1px solid rgba(0,0,0,0.06);
          box-shadow: 0 1px 4px rgba(0,0,0,0.04);
        }
        .table {
          width: 100%;
          border-collapse: collapse;
          font-size: 14px;
          min-width: 900px;
        }
        .table th {
          text-align: left;
          padding: 12px 16px;
          font-size: 10.5px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.8px;
          color: #9ca3af;
          background: #fafaf8;
          border-bottom: 1px solid rgba(0,0,0,0.06);
          white-space: nowrap;
        }
        .table th.num,
        .table td.num {
          text-align: right;
          font-variant-numeric: tabular-nums;
        }
        .table td {
          padding: 13px 16px;
          border-bottom: 1px solid rgba(0,0,0,0.05);
          color: #0d2218;
          vertical-align: middle;
        }
        .table tr:last-child td {
          border-bottom: none;
        }
        .table tr:hover td {
          background: #fafaf8;
        }
        .muted { color: #9ca3af; }

        .thumb {
          width: 48px;
          height: 36px;
          border-radius: 6px;
          object-fit: cover;
          display: block;
        }
        .thumb-placeholder {
          background: linear-gradient(135deg, #ecfdf5, #d1fae5);
        }
        .code {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 4px 10px;
          background: #065f46;
          color: #fdfcf9;
          border-radius: 6px;
          font-family: 'Instrument Serif', Georgia, serif;
          font-size: 14px;
        }
        .draft {
          display: inline-block;
          margin-top: 2px;
          padding: 2px 8px;
          background: #fef3c7;
          color: #92400e;
          border-radius: 4px;
          font-size: 11px;
          font-weight: 500;
        }
        .actions {
          display: flex;
          gap: 6px;
          justify-content: flex-end;
        }
        .btn-icon {
          width: 32px;
          height: 32px;
          border-radius: 8px;
          background: transparent;
          border: 1px solid rgba(6, 95, 70, 0.12);
          color: #0c1814;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          transition: all 0.15s ease;
        }
        .btn-icon:hover {
          background: #0c1814;
          color: #fdfcf9;
          border-color: #0c1814;
        }
        .btn-icon-danger:hover {
          background: #991b1b;
          border-color: #991b1b;
        }

        .btn-primary {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 10px 18px;
          background: #0d2218;
          color: #fff;
          border: none;
          border-radius: 10px;
          font-size: 13.5px;
          font-weight: 600;
          cursor: pointer;
          text-decoration: none;
          transition: all 0.15s ease;
          font-family: inherit;
          white-space: nowrap;
        }
        .btn-primary:hover {
          background: #065f46;
          transform: translateY(-1px);
        }
      `}</style>
    </AdminLayout>
  );
}

function StatItem({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone?: 'available' | 'reserved' | 'sold';
}) {
  const color =
    tone === 'available'
      ? '#065f46'
      : tone === 'reserved'
        ? '#b45309'
        : tone === 'sold'
          ? '#991b1b'
          : '#0c1814';

  return (
    <div className="stat">
      <span className="stat-label">{label}</span>
      <span className="stat-value" style={{ color }}>
        {value}
      </span>
      <style jsx>{`
        .stat {
          display: flex;
          flex-direction: column;
          gap: 2px;
          padding: 10px 16px;
          background: #fff;
          border: 1px solid rgba(0,0,0,0.07);
          border-radius: 10px;
          min-width: 88px;
        }
        .stat-label {
          font-size: 11px;
          color: #5c6b65;
          text-transform: uppercase;
          letter-spacing: 0.8px;
          font-weight: 500;
        }
        .stat-value {
          font-family: 'Instrument Serif', Georgia, serif;
          font-size: 24px;
          letter-spacing: -0.3px;
          font-variant-numeric: tabular-nums;
        }
      `}</style>
    </div>
  );
}
