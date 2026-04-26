'use client';

import { AdminLayout } from '@/components/admin/AdminLayout';

export default function AdminSettingsPage() {
  return (
    <AdminLayout title="Sozlamalar">

      {/* Company info */}
      <SettingsSection
        title="Kompaniya ma'lumotlari"
        fields={[
          { label: 'KOMPANIYA NOMI', cols: 1, value: 'Salom City Development' },
          { label: 'VEB-SAYT', cols: 1, value: 'salomcity.uz' },
          { label: 'TELEFON', cols: 1, value: '+998 91 505 77 74' },
          { label: 'EMAIL', cols: 1, value: 'info@salomcity.uz' },
        ]}
      />

      {/* Admin info */}
      <SettingsSection
        title="Administrator"
        fields={[
          { label: 'ISM', cols: 1, value: 'Admin' },
          { label: 'LAVOZIM', cols: 1, value: 'Bosh Direktor' },
          { label: 'LOGIN', cols: 2, value: 'admin@salomcity.uz' },
        ]}
      />

      {/* Social links */}
      <SettingsSection
        title="Ijtimoiy tarmoqlar"
        fields={[
          { label: 'TELEGRAM', cols: 1, value: 'https://t.me/salom_city_manager' },
          { label: 'INSTAGRAM', cols: 1, value: 'https://www.instagram.com/salomcity.uz/' },
          { label: 'FACEBOOK', cols: 1, value: 'https://www.facebook.com/salomqoqoncity' },
          { label: 'YOUTUBE', cols: 1, value: 'https://www.youtube.com/channel/UCTCt2juo-rR1yNVFJ4y2itQ' },
        ]}
      />

      <style jsx>{`
        :global(.settings-wrapper) {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
      `}</style>
    </AdminLayout>
  );
}

function SettingsSection({
  title,
  fields,
}: {
  title: string;
  fields: { label: string; value: string; cols: 1 | 2 }[];
}) {
  return (
    <div style={{
      background: '#fff',
      border: '1px solid rgba(0,0,0,0.07)',
      borderRadius: 14,
      overflow: 'hidden',
      marginBottom: 20,
      boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
    }}>
      {/* Section header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '18px 24px',
        borderBottom: '1px solid rgba(0,0,0,0.06)',
      }}>
        <div style={{ fontSize: 15, fontWeight: 700, color: '#0d2218' }}>{title}</div>
        <button
          type="button"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 7,
            padding: '7px 16px',
            background: 'transparent',
            border: '1px solid rgba(0,0,0,0.15)',
            borderRadius: 8,
            fontSize: 12.5,
            fontWeight: 600,
            color: '#374151',
            cursor: 'pointer',
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
            fontFamily: 'inherit',
            transition: 'all 0.15s',
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLButtonElement).style.borderColor = '#065f46';
            (e.currentTarget as HTMLButtonElement).style.color = '#065f46';
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(0,0,0,0.15)';
            (e.currentTarget as HTMLButtonElement).style.color = '#374151';
          }}
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 20h9M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Tahrirlash
        </button>
      </div>

      {/* Fields grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 1fr)',
        gap: '0',
        borderBottom: 'none',
      }}>
        {fields.map((field, i) => (
          <div
            key={field.label}
            style={{
              padding: '18px 24px',
              borderBottom: i < fields.length - 2 ? '1px solid rgba(0,0,0,0.05)' : 'none',
              borderRight: field.cols === 1 && i % 2 === 0 ? '1px solid rgba(0,0,0,0.05)' : 'none',
              gridColumn: field.cols === 2 ? 'span 2' : 'span 1',
            }}
          >
            <div style={{
              fontSize: 10.5,
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '1px',
              color: '#9ca3af',
              marginBottom: 8,
            }}>
              {field.label}
            </div>
            <div style={{
              padding: '10px 14px',
              background: '#f5f3ee',
              border: '1px solid rgba(0,0,0,0.06)',
              borderRadius: 8,
              fontSize: 14,
              color: '#374151',
              fontFamily: 'inherit',
            }}>
              {field.value}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
