'use client';

import { signOut, useSession } from 'next-auth/react';

/**
 * Logout tugmasi va foydalanuvchi ma'lumotlari.
 *
 * AdminLayout'ning pastki qismida ishlatiladi.
 * AdminLayout.tsx ichida quyidagi o'zgarishni qiling:
 *
 *   BEFORE:
 *     <button onClick={() => { document.cookie = 'admin_token=...'; ... }}>
 *       Chiqish
 *     </button>
 *
 *   AFTER:
 *     <LogoutButton />
 */

export function LogoutButton() {
  const { data: session } = useSession();

  return (
    <div className="logout-wrap">
      {session?.user && (
        <div className="logout-user">
          <div className="logout-avatar">
            {session.user.email?.[0].toUpperCase()}
          </div>
          <div className="logout-info">
            <div className="logout-name">
              {session.user.name || session.user.email?.split('@')[0]}
            </div>
            <div className="logout-email">{session.user.email}</div>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => signOut({ callbackUrl: '/admin/login' })}
        className="logout-btn"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
          <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Chiqish
      </button>

      <style jsx>{`
        .logout-wrap {
          display: flex;
          flex-direction: column;
          gap: 10px;
          font-family: 'DM Sans', system-ui, sans-serif;
        }
        .logout-user {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 12px;
          background: rgba(253, 252, 249, 0.04);
          border-radius: 10px;
        }
        .logout-avatar {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: linear-gradient(135deg, #065f46, #10b981);
          color: #fdfcf9;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-family: 'Instrument Serif', Georgia, serif;
          font-size: 16px;
          font-weight: 400;
          flex-shrink: 0;
        }
        .logout-info {
          flex: 1;
          min-width: 0;
        }
        .logout-name {
          font-size: 13px;
          font-weight: 500;
          color: #fdfcf9;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .logout-email {
          font-size: 11px;
          color: rgba(253, 252, 249, 0.5);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .logout-btn {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          width: 100%;
          padding: 10px 12px;
          background: transparent;
          border: 1px solid rgba(253, 252, 249, 0.12);
          border-radius: 8px;
          color: rgba(253, 252, 249, 0.7);
          font-size: 13px;
          cursor: pointer;
          font-family: inherit;
          transition: all 0.15s ease;
        }
        .logout-btn:hover {
          background: rgba(253, 252, 249, 0.06);
          color: #fdfcf9;
        }
      `}</style>
    </div>
  );
}
