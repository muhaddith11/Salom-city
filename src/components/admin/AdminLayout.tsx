'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ReactNode, useState } from 'react';
import { useSession } from 'next-auth/react';
import { LogoutButton } from '@/components/auth/LogoutButton';

interface AdminLayoutProps {
  title: string;
  children: ReactNode;
  /** Optional action buttons shown in the top-bar */
  actions?: ReactNode;
}

interface NavItem {
  href: string;
  label: string;
  icon: string;
  exact?: boolean;
  badge?: number | null;
  external?: boolean;
}

interface NavSection {
  label: string;
  items: NavItem[];
}

const navSections: NavSection[] = [
  {
    label: 'ASOSIY',
    items: [
      { href: '/admin', label: 'Dashboard', icon: 'dashboard', exact: true },
      { href: '/admin/apartments', label: 'Xonadonlar', icon: 'building' },
      { href: '/admin/leads', label: "So'rovlar", icon: 'inbox', badge: null },
    ],
  },
  {
    label: 'BOSHQARUV',
    items: [
      { href: '/admin/settings', label: 'Sozlamalar', icon: 'settings' },
    ],
  },
  {
    label: 'SAYT',
    items: [
      { href: '/', label: "Saytga o'tish", icon: 'external', external: true },
    ],
  },
];

export function AdminLayout({ title, children, actions }: AdminLayoutProps) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string, exact?: boolean) => {
    if (exact) return pathname === href || pathname?.endsWith('/admin');
    return pathname?.includes(href);
  };

  const userInitial = session?.user?.name?.[0]?.toUpperCase() ?? 'A';

  return (
    <div className="al-root">
      {/* ── SIDEBAR ── */}
      <aside className={`al-sidebar ${mobileOpen ? 'al-sidebar--open' : ''}`}>

        {/* Brand */}
        <div className="al-brand">
          <div className="al-brand-logo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/logo.png" alt="Salom City" className="al-brand-img" />
          </div>
          <div>
            <div className="al-brand-name">Salom City</div>
            <div className="al-brand-sub">ADMIN PANEL</div>
          </div>
        </div>

        {/* Nav */}
        <nav className="al-nav" aria-label="Admin navigatsiya">
          {navSections.map((section) => (
            <div key={section.label} className="al-nav-section">
              <div className="al-nav-label">{section.label}</div>
              {section.items.map((item) => {
                const active = isActive(item.href, 'exact' in item ? item.exact : false);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    target={'external' in item && item.external ? '_blank' : undefined}
                    rel={'external' in item && item.external ? 'noopener noreferrer' : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={`al-nav-item ${active ? 'al-nav-item--active' : ''}`}
                  >
                    <NavIcon name={item.icon} />
                    <span className="al-nav-item-label">{item.label}</span>
                    {'badge' in item && typeof item.badge === 'number' && item.badge > 0 && (
                      <span className="al-nav-badge">{item.badge}</span>
                    )}
                    {'external' in item && item.external && (
                      <svg className="al-nav-external" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        {/* User footer */}
        <div className="al-sidebar-footer">
          <div className="al-user">
            <div className="al-user-avatar">{userInitial}</div>
            <div className="al-user-info">
              <div className="al-user-name">{session?.user?.name ?? 'Admin'}</div>
              <div className="al-user-role">Super Admin</div>
            </div>
          </div>
          <div className="al-logout">
            <LogoutButton />
          </div>
        </div>
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="al-overlay" onClick={() => setMobileOpen(false)} />
      )}

      {/* ── MAIN ── */}
      <div className="al-main">

        {/* Top bar */}
        <header className="al-topbar">
          <div className="al-topbar-left">
            {/* Mobile hamburger */}
            <button
              type="button"
              className="al-hamburger"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Menyuni ochish"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round"/>
              </svg>
            </button>
            <h1 className="al-page-title">{title}</h1>
          </div>
          <div className="al-topbar-right">
            {actions && <div className="al-topbar-actions">{actions}</div>}
            <div className="al-search">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4" strokeLinecap="round"/>
              </svg>
              <input type="search" placeholder="Qidirish..." />
            </div>
            <button type="button" className="al-icon-btn" aria-label="Bildirishnomalar">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M13.73 21a2 2 0 01-3.46 0" strokeLinecap="round"/>
              </svg>
            </button>
            <button type="button" className="al-icon-btn" aria-label="Sozlamalar">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <circle cx="12" cy="12" r="3"/>
                <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </div>
        </header>

        {/* Content */}
        <main className="al-content">
          {children}
        </main>
      </div>

      <style jsx>{`
        /* ─── ROOT ─── */
        .al-root {
          display: grid;
          grid-template-columns: 272px 1fr;
          min-height: 100vh;
          background: #ede9df;
          font-family: 'DM Sans', system-ui, sans-serif;
        }

        /* ─── SIDEBAR ─── */
        .al-sidebar {
          background: linear-gradient(180deg, #0d2218 0%, #122a1e 60%, #0d1e14 100%);
          color: #fff;
          display: flex;
          flex-direction: column;
          position: sticky;
          top: 0;
          height: 100vh;
          overflow-y: auto;
          overflow-x: hidden;
          z-index: 100;
          scrollbar-width: none;
        }
        .al-sidebar::-webkit-scrollbar { display: none; }

        /* ─── BRAND ─── */
        .al-brand {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 22px 20px 18px;
          border-bottom: 1px solid rgba(255,255,255,0.07);
          flex-shrink: 0;
        }
        .al-brand-logo {
          width: 42px;
          height: 42px;
          border-radius: 10px;
          background: rgba(255,255,255,0.08);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          overflow: hidden;
        }
        .al-brand-img {
          width: 28px;
          height: 28px;
          object-fit: contain;
          filter: brightness(0) invert(1);
        }
        .al-brand-name {
          font-size: 16px;
          font-weight: 700;
          letter-spacing: -0.2px;
          color: #fff;
        }
        .al-brand-sub {
          font-size: 9.5px;
          font-weight: 700;
          letter-spacing: 1.5px;
          color: #c9a84c;
          margin-top: 1px;
        }

        /* ─── NAV ─── */
        .al-nav {
          flex: 1;
          padding: 12px 12px;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .al-nav-section {
          margin-bottom: 6px;
        }
        .al-nav-label {
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 1.2px;
          color: rgba(255,255,255,0.3);
          padding: 10px 12px 6px;
          text-transform: uppercase;
        }
        .al-nav-item {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 14px;
          border-radius: 9px;
          color: rgba(255,255,255,0.58);
          text-decoration: none;
          font-size: 14px;
          font-weight: 500;
          transition: all 0.16s ease;
          position: relative;
          cursor: pointer;
        }
        .al-nav-item:hover {
          background: rgba(255,255,255,0.07);
          color: #fff;
        }
        .al-nav-item--active {
          background: rgba(16,185,129,0.12);
          color: #fff;
          border: 1px solid rgba(16,185,129,0.18);
        }
        .al-nav-item--active::before {
          content: '';
          position: absolute;
          left: 0;
          top: 25%;
          bottom: 25%;
          width: 3px;
          border-radius: 0 3px 3px 0;
          background: #10b981;
        }
        .al-nav-item-label { flex: 1; }
        .al-nav-badge {
          min-width: 20px;
          height: 20px;
          padding: 0 6px;
          border-radius: 10px;
          background: #c9a84c;
          color: #fff;
          font-size: 11px;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .al-nav-external {
          color: rgba(255,255,255,0.3);
          flex-shrink: 0;
        }

        /* ─── SIDEBAR FOOTER ─── */
        .al-sidebar-footer {
          padding: 14px 12px;
          border-top: 1px solid rgba(255,255,255,0.07);
          flex-shrink: 0;
        }
        .al-user {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 12px;
          border-radius: 10px;
          background: rgba(255,255,255,0.05);
          margin-bottom: 8px;
        }
        .al-user-avatar {
          width: 36px;
          height: 36px;
          border-radius: 8px;
          background: linear-gradient(135deg, #c9a84c, #b8942c);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 14px;
          font-weight: 700;
          color: #fff;
          flex-shrink: 0;
        }
        .al-user-name {
          font-size: 13.5px;
          font-weight: 600;
          color: #fff;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .al-user-role {
          font-size: 11px;
          color: rgba(255,255,255,0.38);
          margin-top: 1px;
        }
        .al-logout :global(button) {
          width: 100%;
          padding: 9px 14px;
          background: transparent;
          border: 1px solid rgba(255,255,255,0.09);
          border-radius: 8px;
          color: rgba(255,255,255,0.42);
          font-size: 13px;
          cursor: pointer;
          font-family: inherit;
          transition: all 0.15s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }
        .al-logout :global(button:hover) {
          background: rgba(239,68,68,0.12);
          border-color: rgba(239,68,68,0.3);
          color: #fca5a5;
        }

        /* ─── MOBILE overlay ─── */
        .al-overlay {
          display: none;
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.5);
          z-index: 99;
        }

        /* ─── MAIN ─── */
        .al-main {
          display: flex;
          flex-direction: column;
          min-height: 100vh;
          overflow-x: hidden;
        }

        /* ─── TOP BAR ─── */
        .al-topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          padding: 14px 28px;
          background: #fff;
          border-bottom: 1px solid rgba(0,0,0,0.06);
          position: sticky;
          top: 0;
          z-index: 50;
        }
        .al-topbar-left {
          display: flex;
          align-items: center;
          gap: 14px;
        }
        .al-topbar-right {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .al-topbar-actions {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .al-hamburger {
          display: none;
          width: 36px;
          height: 36px;
          background: transparent;
          border: 1px solid rgba(0,0,0,0.1);
          border-radius: 8px;
          cursor: pointer;
          color: #374151;
          align-items: center;
          justify-content: center;
        }
        .al-page-title {
          font-size: 18px;
          font-weight: 600;
          color: #0d2218;
          margin: 0;
          letter-spacing: -0.2px;
        }
        .al-search {
          display: flex;
          align-items: center;
          gap: 0;
          position: relative;
        }
        .al-search svg {
          position: absolute;
          left: 12px;
          color: #9ca3af;
          pointer-events: none;
        }
        .al-search input {
          padding: 8px 14px 8px 34px;
          background: #f5f3ee;
          border: 1px solid rgba(0,0,0,0.08);
          border-radius: 8px;
          font-size: 13.5px;
          font-family: inherit;
          color: #374151;
          width: 200px;
          transition: all 0.15s;
        }
        .al-search input:focus {
          outline: none;
          border-color: #065f46;
          box-shadow: 0 0 0 3px rgba(6,95,70,0.1);
          background: #fff;
          width: 240px;
        }
        .al-icon-btn {
          width: 36px;
          height: 36px;
          background: transparent;
          border: 1px solid rgba(0,0,0,0.08);
          border-radius: 8px;
          cursor: pointer;
          color: #6b7280;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.15s;
        }
        .al-icon-btn:hover {
          background: #f5f3ee;
          color: #374151;
          border-color: rgba(0,0,0,0.12);
        }

        /* ─── CONTENT ─── */
        .al-content {
          flex: 1;
          padding: 28px 32px;
          background: #ede9df;
        }

        /* ─── MOBILE ─── */
        @media (max-width: 768px) {
          .al-root {
            grid-template-columns: 1fr;
          }
          .al-sidebar {
            position: fixed;
            left: -272px;
            transition: left 0.25s ease;
          }
          .al-sidebar--open {
            left: 0;
          }
          .al-overlay {
            display: block;
          }
          .al-hamburger {
            display: flex;
          }
          .al-topbar {
            padding: 12px 20px;
          }
          .al-content {
            padding: 20px 20px;
          }
          .al-search {
            display: none;
          }
        }
      `}</style>
    </div>
  );
}

function NavIcon({ name }: { name: string }) {
  const p = {
    width: 17, height: 17, viewBox: '0 0 24 24', fill: 'none',
    stroke: 'currentColor', strokeWidth: 1.8 as number,
    strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const,
  };
  switch (name) {
    case 'dashboard':
      return <svg {...p}><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>;
    case 'building':
      return <svg {...p}><rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M8 10h.01M16 10h.01M8 14h.01M16 14h.01"/></svg>;
    case 'inbox':
      return <svg {...p}><path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11L2 12v6a2 2 0 002 2h16a2 2 0 002-2v-6l-3.45-6.89A2 2 0 0016.76 4H7.24a2 2 0 00-1.79 1.11z"/></svg>;
    case 'settings':
      return <svg {...p}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>;
    case 'external':
      return <svg {...p}><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3"/></svg>;
    default:
      return null;
  }
}
