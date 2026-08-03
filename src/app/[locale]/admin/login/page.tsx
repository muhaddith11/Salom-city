'use client';

import { Suspense, useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import Image from 'next/image';
import { Link } from '@/lib/i18n/navigation';

/**
 * Admin login sahifasi.
 *
 * NextAuth'ning CredentialsProvider orqali ishlaydi.
 * Muvaffaqiyatli kirishdan keyin callbackUrl'ga yoki /admin/apartments'ga redirect.
 */

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="loading-full">
          <div className="spinner" />
          <style jsx>{`
            .loading-full {
              min-height: 100vh;
              display: flex;
              align-items: center;
              justify-content: center;
              background: var(--color-ink-900, #0c1814);
            }
            .spinner {
              width: 32px;
              height: 32px;
              border: 3px solid rgba(253, 252, 249, 0.2);
              border-top-color: #fdfcf9;
              border-radius: 50%;
              animation: spin 0.8s linear infinite;
            }
            @keyframes spin {
              to { transform: rotate(360deg); }
            }
          `}</style>
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const callbackUrl = params.get('callbackUrl') ?? '/admin/apartments';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await signIn('credentials', {
        email: email.trim().toLowerCase(),
        password,
        redirect: false,
      });

      if (res?.error) {
        setError(res.error);
        setLoading(false);
        return;
      }

      if (res?.ok) {
        router.push(callbackUrl);
        router.refresh();
      }
    } catch (err) {
      setError((err as Error).message || 'Kutilmagan xatolik');
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      {/* Background */}
      <div className="login-bg" aria-hidden>
        <svg className="login-noise" xmlns="http://www.w3.org/2000/svg">
          <filter id="noise">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" />
            <feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.04 0" />
          </filter>
          <rect width="100%" height="100%" filter="url(#noise)" />
        </svg>
      </div>

      <main className="login-main">
        {/* Brand */}
        <div className="login-brand">
          <Image
            src="/assets/logo.png"
            alt="Salom City"
            width={44}
            height={44}
            className="login-logo"
            priority
          />
          <div>
            <div className="login-brand-name">Salom City</div>
            <div className="login-brand-sub">Admin paneli</div>
          </div>
        </div>

        {/* Form card */}
        <div className="login-card">
          <h1 className="login-title">
            Xush kelibsiz
          </h1>
          <p className="login-sub">
            Davom etish uchun hisob ma&apos;lumotlaringizni kiriting.
          </p>

          <form onSubmit={onSubmit} className="login-form">
            <label className="login-field">
              <span>Email</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@salomcity.uz"
                autoComplete="email"
                autoFocus
                required
                disabled={loading}
              />
            </label>

            <label className="login-field">
              <span>Parol</span>
              <div className="login-password-wrap">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                  minLength={8}
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="login-password-toggle"
                  aria-label={showPassword ? 'Parolni yashirish' : 'Parolni ko‘rsatish'}
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                      <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" strokeLinecap="round" strokeLinejoin="round" />
                      <line x1="1" y1="1" x2="23" y2="23" strokeLinecap="round" />
                    </svg>
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </label>

            {error && (
              <div className="login-error" role="alert">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" strokeLinecap="round" />
                  <line x1="12" y1="16" x2="12.01" y2="16" strokeLinecap="round" />
                </svg>
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              className="login-submit"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="login-spinner" />
                  Tekshirilmoqda...
                </>
              ) : (
                <>
                  Kirish
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </>
              )}
            </button>
          </form>

          <p className="login-note">
            Kirish ma&apos;lumotlarini unutgan bo&apos;lsangiz, tizim
            administratori bilan bog&apos;laning.
          </p>
        </div>

        <div className="login-footer">
          <span>&copy; {new Date().getFullYear()} Salom City Development</span>
          <Link href="/" className="login-home-link">
            &larr; Saytga qaytish
          </Link>
        </div>
      </main>

      <style jsx>{`
        .login-page {
          min-height: 100vh;
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
          font-family: 'DM Sans', system-ui, sans-serif;
          color: var(--color-ink-50, #fdfcf9);
          overflow: hidden;
        }
        .login-bg {
          position: absolute;
          inset: 0;
          background:
            radial-gradient(ellipse at 30% 20%, rgba(6, 95, 70, 0.35), transparent 50%),
            radial-gradient(ellipse at 70% 80%, rgba(16, 185, 129, 0.2), transparent 50%),
            linear-gradient(135deg, #022c22 0%, #0c1814 60%, #022c22 100%);
          z-index: -1;
        }
        .login-noise {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          opacity: 0.6;
          mix-blend-mode: overlay;
        }

        .login-main {
          width: 100%;
          max-width: 420px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 32px;
          animation: fadeUp 0.6s cubic-bezier(0.16, 1, 0.3, 1);
        }
        @keyframes fadeUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .login-brand {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .login-logo {
          filter: brightness(0) invert(1);
        }
        .login-brand-name {
          font-family: 'Instrument Serif', Georgia, serif;
          font-size: 22px;
          letter-spacing: -0.3px;
        }
        .login-brand-sub {
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 2px;
          color: rgba(253, 252, 249, 0.5);
        }

        .login-card {
          width: 100%;
          background: rgba(253, 252, 249, 0.05);
          border: 1px solid rgba(253, 252, 249, 0.1);
          border-radius: 20px;
          padding: 36px 32px;
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
        }
        .login-title {
          font-family: 'Instrument Serif', Georgia, serif;
          font-size: 36px;
          font-weight: 400;
          margin: 0;
          letter-spacing: -0.4px;
          line-height: 1.1;
        }
        .login-sub {
          font-size: 14px;
          color: rgba(253, 252, 249, 0.6);
          margin: 10px 0 28px 0;
          line-height: 1.6;
        }

        .login-form {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .login-field {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .login-field > span {
          font-size: 11px;
          font-weight: 500;
          color: rgba(253, 252, 249, 0.5);
          text-transform: uppercase;
          letter-spacing: 1.5px;
        }
        .login-field input {
          width: 100%;
          padding: 14px 16px;
          background: rgba(253, 252, 249, 0.04);
          border: 1px solid rgba(253, 252, 249, 0.12);
          border-radius: 12px;
          color: var(--color-ink-50, #fdfcf9);
          font-size: 15px;
          font-family: inherit;
          transition: all 0.2s ease;
        }
        .login-field input:focus {
          outline: none;
          border-color: #10b981;
          background: rgba(253, 252, 249, 0.08);
          box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.2);
        }
        .login-field input::placeholder {
          color: rgba(253, 252, 249, 0.3);
        }
        .login-field input:disabled {
          opacity: 0.5;
        }

        .login-password-wrap {
          position: relative;
        }
        .login-password-wrap input {
          padding-right: 48px;
        }
        .login-password-toggle {
          position: absolute;
          right: 8px;
          top: 50%;
          transform: translateY(-50%);
          width: 36px;
          height: 36px;
          border-radius: 8px;
          background: transparent;
          border: none;
          color: rgba(253, 252, 249, 0.5);
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          transition: color 0.15s ease;
        }
        .login-password-toggle:hover {
          color: var(--color-ink-50, #fdfcf9);
        }

        .login-error {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 12px 14px;
          background: rgba(239, 68, 68, 0.15);
          border: 1px solid rgba(239, 68, 68, 0.35);
          border-radius: 10px;
          color: #fecaca;
          font-size: 13px;
          animation: shake 0.4s;
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20%, 60% { transform: translateX(-4px); }
          40%, 80% { transform: translateX(4px); }
        }

        .login-submit {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          width: 100%;
          padding: 15px 24px;
          background: var(--color-ink-50, #fdfcf9);
          color: var(--color-ink-900, #0c1814);
          border: none;
          border-radius: 12px;
          font-size: 15px;
          font-weight: 700;
          cursor: pointer;
          font-family: inherit;
          margin-top: 6px;
          transition: all 0.2s ease;
        }
        .login-submit:hover:not(:disabled) {
          background: #10b981;
          transform: translateY(-1px);
          box-shadow: 0 10px 30px rgba(16, 185, 129, 0.3);
        }
        .login-submit:active:not(:disabled) {
          transform: translateY(0);
        }
        .login-submit:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        .login-spinner {
          width: 14px;
          height: 14px;
          border: 2px solid rgba(12, 24, 20, 0.3);
          border-top-color: var(--color-ink-900, #0c1814);
          border-radius: 50%;
          animation: spin 0.6s linear infinite;
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .login-note {
          margin: 24px 0 0 0;
          font-size: 12px;
          text-align: center;
          color: rgba(253, 252, 249, 0.4);
          line-height: 1.6;
        }

        .login-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          width: 100%;
          font-size: 12px;
          color: rgba(253, 252, 249, 0.4);
        }
        .login-home-link {
          color: rgba(253, 252, 249, 0.6);
          text-decoration: none;
          transition: color 0.15s ease;
        }
        .login-home-link:hover {
          color: var(--color-ink-50, #fdfcf9);
        }
      `}</style>
    </div>
  );
}
