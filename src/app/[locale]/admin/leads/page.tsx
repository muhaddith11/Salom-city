'use client';

import { useEffect, useState } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';

interface Lead {
  id: string;
  name: string;
  phone: string;
  message: string | null;
  project: string | null;
  apartmentCode: string | null;
  source: string | null;
  crmId: string | null;
  crmProvider: string | null;
  createdAt: string;
}

export default function AdminLeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetch('/api/admin/leads')
      .then((r) => r.json())
      .then((data) => setLeads(data.leads ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = leads.filter((l) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      l.name.toLowerCase().includes(q) ||
      l.phone.includes(q) ||
      (l.project?.toLowerCase().includes(q) ?? false) ||
      (l.apartmentCode?.toLowerCase().includes(q) ?? false)
    );
  });

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleString('uz-UZ', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  };

  return (
    <AdminLayout title="So'rovlar">

      {/* Top controls */}
      <div className="topbar">
        <div className="count-pill">
          <span className="count-num">{leads.length}</span>
          <span className="count-label">ta murojaat</span>
        </div>
        <div className="search-wrap">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4" strokeLinecap="round"/>
          </svg>
          <input
            type="search"
            placeholder="Ism, telefon yoki loyiha..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="empty-state">
          <div className="empty-icon">⏳</div>
          <div>Yuklanmoqda...</div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📭</div>
          <div>{leads.length === 0 ? 'Hali murojaatlar yo\'q.' : 'Filtrga mos murojaat topilmadi.'}</div>
        </div>
      ) : (
        <div className="table-card">
          <table className="table">
            <thead>
              <tr>
                <th>#</th>
                <th>Ism</th>
                <th>Telefon</th>
                <th>Loyiha</th>
                <th>Xonadon</th>
                <th>Xabar</th>
                <th>CRM</th>
                <th>Sana</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((lead, idx) => (
                <tr key={lead.id}>
                  <td className="num muted">{idx + 1}</td>
                  <td className="strong">{lead.name}</td>
                  <td>
                    <a href={`tel:${lead.phone}`} className="phone-link">
                      {lead.phone}
                    </a>
                  </td>
                  <td className="muted">{lead.project ?? '—'}</td>
                  <td>
                    {lead.apartmentCode ? (
                      <span className="code-badge">{lead.apartmentCode}</span>
                    ) : <span className="muted">—</span>}
                  </td>
                  <td className="message">{lead.message || <span className="muted">—</span>}</td>
                  <td>
                    {lead.crmId ? (
                      <span className="crm-badge">{lead.crmProvider ?? 'CRM'}</span>
                    ) : <span className="muted">—</span>}
                  </td>
                  <td className="date muted">{formatDate(lead.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <style jsx>{`
        .topbar {
          display: flex;
          align-items: center;
          gap: 16px;
          margin-bottom: 20px;
          flex-wrap: wrap;
        }
        .count-pill {
          display: flex;
          align-items: baseline;
          gap: 5px;
          padding: 8px 16px;
          background: #fff;
          border: 1px solid rgba(0,0,0,0.06);
          border-radius: 10px;
          white-space: nowrap;
        }
        .count-num {
          font-size: 18px;
          font-weight: 700;
          color: #0d2218;
          font-variant-numeric: tabular-nums;
        }
        .count-label {
          font-size: 13px;
          color: #9ca3af;
        }
        .search-wrap {
          flex: 1;
          position: relative;
          display: flex;
          align-items: center;
          min-width: 220px;
        }
        .search-wrap :global(svg) {
          position: absolute;
          left: 13px;
          color: #9ca3af;
          pointer-events: none;
        }
        .search-wrap input {
          width: 100%;
          padding: 10px 14px 10px 38px;
          background: #fff;
          border: 1px solid rgba(0,0,0,0.08);
          border-radius: 10px;
          font-size: 14px;
          font-family: inherit;
          color: #0d2218;
          transition: all 0.15s;
        }
        .search-wrap input:focus {
          outline: none;
          border-color: #065f46;
          box-shadow: 0 0 0 3px rgba(6,95,70,0.1);
        }

        .empty-state {
          text-align: center;
          padding: 80px 20px;
          background: #fff;
          border-radius: 14px;
          border: 1px dashed rgba(0,0,0,0.1);
          color: #9ca3af;
          font-size: 15px;
        }
        .empty-icon { font-size: 36px; margin-bottom: 12px; }

        .table-card {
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
          min-width: 820px;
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
        .table td {
          padding: 13px 16px;
          border-bottom: 1px solid rgba(0,0,0,0.05);
          color: #0d2218;
          vertical-align: middle;
        }
        .table tr:last-child td { border-bottom: none; }
        .table tr:hover td { background: #fafaf8; }
        .num { text-align: right; font-variant-numeric: tabular-nums; }
        .muted { color: #9ca3af; }
        .strong { font-weight: 600; }
        .message { max-width: 200px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: #6b7280; font-size: 13px; }
        .date { white-space: nowrap; font-size: 13px; }
        .phone-link {
          color: #065f46;
          font-weight: 600;
          text-decoration: none;
          font-variant-numeric: tabular-nums;
        }
        .phone-link:hover { text-decoration: underline; }
        .code-badge {
          display: inline-flex;
          align-items: center;
          padding: 3px 9px;
          background: #0d2218;
          color: #fff;
          border-radius: 6px;
          font-size: 12.5px;
          font-weight: 600;
          letter-spacing: 0.2px;
        }
        .crm-badge {
          display: inline-flex;
          padding: 3px 9px;
          background: #ecfdf5;
          color: #065f46;
          border: 1px solid #a7f3d0;
          border-radius: 6px;
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
      `}</style>
    </AdminLayout>
  );
}
