'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Apartment, ApartmentLeadPayload } from './types';

interface ApartmentLeadFormProps {
  apartment: Apartment;
  onClose: () => void;
  /** Override qilinadigan endpoint — default: /api/leads */
  endpoint?: string;
}

type Status = 'idle' | 'loading' | 'success' | 'error';

export function ApartmentLeadForm({
  apartment,
  onClose,
  endpoint = '/api/leads',
}: ApartmentLeadFormProps) {
  const t = useTranslations('lead_form');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+998 ');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  // Honeypot — botlar to'ldiradigan yashirin maydon (odamlar ko'rmaydi).
  const [website, setWebsite] = useState('');

  const validate = (): string | null => {
    if (name.trim().length < 2) return t('error_name');
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 12) return t('error_phone');
    return null;
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validate();
    if (err) {
      setErrorMsg(err);
      setStatus('error');
      return;
    }
    setStatus('loading');
    setErrorMsg('');

    const payload: ApartmentLeadPayload = {
      name: name.trim(),
      phone: phone.replace(/\s+/g, ''),
      message: message.trim() || undefined,
      apartmentId: apartment.id,
      apartmentCode: apartment.code,
      project: apartment.project,
      website, // honeypot — odatda bo'sh
    };

    // Reklama kampaniyasi UTM parametrlarini sahifa URL'idan olib,
    // API'ga uzatamiz (API ularni req.url'dan o'qiydi).
    let target = endpoint;
    if (typeof window !== 'undefined') {
      const pageParams = new URLSearchParams(window.location.search);
      const utmParams = new URLSearchParams();
      for (const key of ['utm_source', 'utm_medium', 'utm_campaign']) {
        const value = pageParams.get(key);
        if (value) utmParams.set(key, value);
      }
      const qs = utmParams.toString();
      if (qs) target = `${endpoint}?${qs}`;
    }

    try {
      const res = await fetch(target, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? `Server xatosi (${res.status})`);
      }
      setStatus('success');
    } catch (e) {
      setStatus('error');
      setErrorMsg((e as Error).message || t('error_generic'));
    }
  };

  // Telefon formati: +998 XX XXX XX XX
  const formatPhone = (v: string) => {
    const digits = v.replace(/\D/g, '').slice(0, 12);
    const parts = ['+'];
    if (digits.length > 0) parts.push(digits.slice(0, 3));
    if (digits.length > 3) parts.push(' ' + digits.slice(3, 5));
    if (digits.length > 5) parts.push(' ' + digits.slice(5, 8));
    if (digits.length > 8) parts.push(' ' + digits.slice(8, 10));
    if (digits.length > 10) parts.push(' ' + digits.slice(10, 12));
    return parts.join('');
  };

  return (
    <div
      className="lf-backdrop"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="lf-card" role="dialog" aria-labelledby="lf-title">
        <button
          type="button"
          className="lf-close"
          onClick={onClose}
          aria-label="Yopish"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
          </svg>
        </button>

        {status === 'success' ? (
          <div className="lf-success">
            <div className="lf-check">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <h3 id="lf-title">Rahmat, {name.split(' ')[0]}!</h3>
            <p>
              So‘rovingiz qabul qilindi. Menejerimiz 24 soat ichida
              siz bilan bog‘lanadi.
            </p>
            <button type="button" className="lf-submit" onClick={onClose}>
              Yopish
            </button>
          </div>
        ) : (
          <>
            <h3 id="lf-title" className="lf-title">
              Maslahatchi bilan bog‘lanish
            </h3>
            <p className="lf-sub">
              <span className="lf-apt-code">{apartment.code}</span>
              <span>
                {apartment.name} · {apartment.area} m² ·{' '}
                {apartment.project}
              </span>
            </p>

            <form onSubmit={onSubmit} className="lf-form">
              {/* Honeypot — ko'zga ko'rinmaydi. Botlar to'ldiradi, odamlar yo'q. */}
              <input
                type="text"
                name="website"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="lf-honeypot"
              />

              <label className="lf-field">
                <span>{t('name_label')}</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t('name_placeholder')}
                  autoComplete="name"
                  required
                  disabled={status === 'loading'}
                />
              </label>

              <label className="lf-field">
                <span>{t('phone_label')}</span>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(formatPhone(e.target.value))}
                  placeholder="+998 XX XXX XX XX"
                  autoComplete="tel"
                  inputMode="tel"
                  required
                  disabled={status === 'loading'}
                />
              </label>

              <label className="lf-field">
                <span>{t('message_label')}</span>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={t('message_placeholder')}
                  rows={3}
                  disabled={status === 'loading'}
                />
              </label>

              {status === 'error' && errorMsg && (
                <div className="lf-error" role="alert">
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                className="lf-submit"
                disabled={status === 'loading'}
              >
                {status === 'loading' ? (
                  <>
                    <span className="lf-spinner" />
                    {t('submitting')}
                  </>
                ) : (
                  t('submit')
                )}
              </button>

              <p className="lf-consent">
                {t('consent')}
              </p>
            </form>
          </>
        )}

        <style jsx>{`
          .lf-backdrop {
            position: absolute;
            inset: 0;
            background: rgba(12, 24, 20, 0.55);
            backdrop-filter: blur(4px);
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
            z-index: 10;
            animation: lfFade 0.2s ease;
          }
          .lf-card {
            position: relative;
            width: 100%;
            max-width: 440px;
            background: #fdfcf9;
            border-radius: 20px;
            padding: 32px;
            box-shadow: 0 20px 60px -10px rgba(0, 0, 0, 0.3);
            animation: lfSlide 0.35s cubic-bezier(0.16, 1, 0.3, 1);
            max-height: calc(100vh - 40px);
            overflow-y: auto;
          }
          .lf-close {
            position: absolute;
            top: 16px;
            right: 16px;
            width: 36px;
            height: 36px;
            border-radius: 10px;
            background: transparent;
            border: 1px solid rgba(6, 95, 70, 0.12);
            color: #0c1814;
            cursor: pointer;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            transition: all 0.15s ease;
          }
          .lf-close:hover {
            background: #0c1814;
            color: #fdfcf9;
          }

          .lf-title {
            font-family: 'Instrument Serif', 'Fraunces', Georgia, serif;
            font-size: 26px;
            font-weight: 400;
            color: #0c1814;
            margin: 0 0 8px 0;
            letter-spacing: -0.3px;
            padding-right: 40px;
          }
          .lf-sub {
            font-family: 'DM Sans', system-ui, sans-serif;
            font-size: 13px;
            color: #5c6b65;
            margin: 0 0 24px 0;
            display: flex;
            align-items: center;
            gap: 8px;
          }
          .lf-apt-code {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            padding: 3px 8px;
            background: #065f46;
            color: #fdfcf9;
            border-radius: 6px;
            font-family: 'Instrument Serif', 'Fraunces', Georgia, serif;
            font-size: 13px;
            flex-shrink: 0;
          }

          .lf-form {
            display: flex;
            flex-direction: column;
            gap: 14px;
          }
          /* Honeypot — ekrandan butunlay yashiriladi (display:none emas,
             ba'zi botlar uni o'tkazib yuboradi; shuning uchun off-screen). */
          .lf-honeypot {
            position: absolute;
            left: -9999px;
            width: 1px;
            height: 1px;
            opacity: 0;
            pointer-events: none;
          }
          .lf-field {
            display: flex;
            flex-direction: column;
            gap: 6px;
            font-family: 'DM Sans', system-ui, sans-serif;
          }
          .lf-field > span {
            font-size: 12px;
            font-weight: 500;
            color: #5c6b65;
            text-transform: uppercase;
            letter-spacing: 0.8px;
          }
          .lf-field input,
          .lf-field textarea {
            font-family: inherit;
            background: #f7f5ef;
            border: 1px solid rgba(6, 95, 70, 0.12);
            border-radius: 10px;
            padding: 12px 14px;
            font-size: 15px;
            color: #0c1814;
            transition: all 0.15s ease;
            width: 100%;
          }
          .lf-field input:focus,
          .lf-field textarea:focus {
            outline: none;
            border-color: #065f46;
            background: #fdfcf9;
            box-shadow: 0 0 0 3px rgba(6, 95, 70, 0.12);
          }
          .lf-field textarea {
            resize: vertical;
            min-height: 72px;
            font-family: inherit;
          }

          .lf-error {
            background: #fef2f2;
            color: #991b1b;
            border: 1px solid #fecaca;
            padding: 10px 14px;
            border-radius: 10px;
            font-size: 13px;
            font-family: 'DM Sans', system-ui, sans-serif;
          }

          .lf-submit {
            font-family: 'DM Sans', system-ui, sans-serif;
            background: #0c1814;
            color: #fdfcf9;
            border: none;
            padding: 14px 20px;
            border-radius: 12px;
            font-size: 15px;
            font-weight: 600;
            cursor: pointer;
            letter-spacing: 0.3px;
            transition: all 0.2s ease;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
            margin-top: 4px;
          }
          .lf-submit:hover:not(:disabled) {
            background: #065f46;
          }
          .lf-submit:disabled {
            opacity: 0.6;
            cursor: not-allowed;
          }

          .lf-spinner {
            width: 14px;
            height: 14px;
            border: 2px solid rgba(253, 252, 249, 0.3);
            border-top-color: #fdfcf9;
            border-radius: 50%;
            animation: lfSpin 0.6s linear infinite;
          }

          .lf-consent {
            font-family: 'DM Sans', system-ui, sans-serif;
            font-size: 11px;
            color: #8a968f;
            text-align: center;
            margin: 4px 0 0 0;
            line-height: 1.5;
          }

          /* Success state */
          .lf-success {
            text-align: center;
            padding: 8px 0;
          }
          .lf-success h3 {
            font-family: 'Instrument Serif', 'Fraunces', Georgia, serif;
            font-size: 28px;
            font-weight: 400;
            color: #0c1814;
            margin: 18px 0 8px 0;
            letter-spacing: -0.3px;
          }
          .lf-success p {
            font-family: 'DM Sans', system-ui, sans-serif;
            font-size: 14px;
            color: #5c6b65;
            line-height: 1.6;
            margin: 0 0 24px 0;
          }
          .lf-check {
            width: 72px;
            height: 72px;
            border-radius: 50%;
            background: #ecfdf5;
            color: #065f46;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            margin: 16px auto 0;
            animation: lfPop 0.5s cubic-bezier(0.16, 1, 0.3, 1);
          }

          @keyframes lfFade {
            from { opacity: 0; } to { opacity: 1; }
          }
          @keyframes lfSlide {
            from { opacity: 0; transform: translateY(12px) scale(0.96); }
            to { opacity: 1; transform: translateY(0) scale(1); }
          }
          @keyframes lfSpin { to { transform: rotate(360deg); } }
          @keyframes lfPop {
            0% { transform: scale(0); }
            60% { transform: scale(1.1); }
            100% { transform: scale(1); }
          }

          @media (max-width: 480px) {
            .lf-card { padding: 24px 20px; }
            .lf-title { font-size: 22px; }
          }
        `}</style>
      </div>
    </div>
  );
}
