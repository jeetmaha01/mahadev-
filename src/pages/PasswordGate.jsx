import React, { useState, useEffect, useRef } from 'react';

// ─── Session Config ───────────────────────────────────────────────────────────
const SESSION_KEY      = 'sg_access_token';
const SESSION_DURATION = 5 * 60 * 60 * 1000; // 5 hours

export function isSessionValid() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return false;
    const { ts, token } = JSON.parse(raw);
    if (!token || typeof token !== 'string') return false;
    return typeof ts === 'number' && Date.now() - ts < SESSION_DURATION;
  } catch {
    return false;
  }
}

export function grantSession(token) {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify({ ts: Date.now(), token }));
}

export function getSessionToken() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const { token } = JSON.parse(raw);
    return token || null;
  } catch {
    return null;
  }
}

// ─── PasswordGate Component ───────────────────────────────────────────────────
export default function PasswordGate({ onUnlock }) {
  const [password, setPassword]   = useState('');
  const [agreed, setAgreed]       = useState(false);
  const [status, setStatus]       = useState('idle');
  const [message, setMessage]     = useState('');
  const [isExiting, setIsExiting] = useState(false);
  const inputRef                  = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (status === 'loading' || status === 'blocked' || isExiting) return;
    if (!password.trim()) return;

    setStatus('loading');
    setMessage('');

    try {
      const res = await fetch('/api/check-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });

      const data = await res.json();

      if (data.success && data.token) {
        setStatus('idle');
        grantSession(data.token);
        setIsExiting(true);
        setTimeout(() => onUnlock(), 700);
        return;
      }

      if (data.blocked) {
        setStatus('blocked');
        setMessage(data.message || 'Too many attempts. Try again later.');
      } else {
        setStatus('error');
        setMessage(data.message || 'Incorrect password.');
        setPassword('');
        inputRef.current?.focus();
      }
    } catch (err) {
      if (import.meta.env.DEV) {
        const DEV_PASSWORD = import.meta.env.VITE_DEV_PASSWORD;
        if (DEV_PASSWORD && password === DEV_PASSWORD) {
          setStatus('idle');
          setIsExiting(true);
          setTimeout(() => onUnlock(), 700);
        } else {
          setStatus('error');
          setMessage(DEV_PASSWORD ? 'Wrong password.' : 'Password not configured in .env');
          setPassword('');
          inputRef.current?.focus();
        }
      } else {
        setStatus('error');
        setMessage('Connection error.');
      }
    }
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9999,
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      backgroundColor: '#E8E6DF',
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      overflow: 'hidden',
      animation: isExiting ? 'pgSlideUp 0.7s cubic-bezier(0.77, 0, 0.175, 1) forwards' : 'none',
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@800;900&family=Playfair+Display:ital,wght@1,300;1,400&display=swap');

        @keyframes pgSlideUp {
          0%   { transform: translateY(0);     opacity: 1; }
          100% { transform: translateY(-100%); opacity: 0; }
        }
        @keyframes pgFadeUp {
          0%   { opacity: 0; transform: translateY(30px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes pgClipReveal {
          0%   { clip-path: inset(100% 0 0 0); opacity: 0; }
          10%  { opacity: 1; }
          100% { clip-path: inset(0% 0 0 0);   opacity: 1; }
        }

        .pg-brand-mahadev {
          font-family: 'Montserrat', 'Helvetica Neue', sans-serif;
          font-size: clamp(64px, 12vw, 200px);
          font-weight: 900;
          letter-spacing: 0.02em;
          color: rgba(0,0,0,0.1);
          text-transform: uppercase;
          line-height: 0.85;
          animation: pgClipReveal 1.4s cubic-bezier(0.77,0,0.175,1) forwards;
          user-select: none;
        }
        .pg-brand-prints {
          font-family: 'Playfair Display', serif;
          font-style: italic;
          font-weight: 300;
          font-size: clamp(48px, 9vw, 150px);
          color: rgba(0,0,0,0.85);
          letter-spacing: -0.02em;
          line-height: 0.9;
          margin-top: -4%;
          animation: pgClipReveal 1.4s 0.2s cubic-bezier(0.77,0,0.175,1) forwards;
          opacity: 0;
          user-select: none;
        }
        .pg-subtitle {
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: rgba(0,0,0,0.3);
          animation: pgFadeUp 1s 0.5s ease forwards;
          opacity: 0;
          margin-top: 28px;
          user-select: none;
        }
        .pg-form-wrap {
          animation: pgFadeUp 1s 0.7s ease forwards;
          opacity: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          width: 100%;
          max-width: 340px;
          margin-top: 56px;
        }
        .pg-label {
          font-size: 14px;
          font-weight: 500;
          letter-spacing: 0.15em;
          text-transform: uppercase;
          color: rgba(0,0,0,0.8);
          margin-bottom: 24px;
        }
        .pg-input {
          width: 100%;
          background: transparent;
          border: none;
          border-bottom: 1px solid rgba(0,0,0,0.15);
          padding: 14px 0;
          color: #0F0F0F;
          font-size: 20px;
          text-align: center;
          letter-spacing: 0.3em;
          font-family: inherit;
          transition: border-color 0.3s;
          box-sizing: border-box;
        }
        .pg-input::placeholder { color: rgba(0,0,0,0.2); }
        .pg-input:focus { outline: none; border-bottom-color: rgba(0,0,0,0.6); }
        .pg-input.error { border-bottom-color: #c0392b; }

        .pg-msg {
          height: 20px;
          margin: 16px 0;
          font-size: 11px;
          letter-spacing: 0.05em;
          color: #c0392b;
        }
        .pg-btn {
          background: transparent;
          border: 1px solid rgba(0,0,0,0.2);
          color: rgba(0,0,0,0.7);
          width: 52px;
          height: 52px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.35s cubic-bezier(0.25,1,0.5,1);
        }
        .pg-btn:hover:not(:disabled) {
          background: #0F0F0F;
          border-color: #0F0F0F;
          color: #E8E6DF;
          transform: scale(1.08);
        }
        .pg-btn:disabled { opacity: 0.25; cursor: not-allowed; }

        /* Grain texture */
        .pg-grain {
          position: absolute;
          inset: 0;
          pointer-events: none;
          opacity: 0.2;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.08'/%3E%3C/svg%3E");
        }
        .pg-footer {
          position: absolute;
          bottom: 28px;
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: rgba(0,0,0,0.2);
          animation: pgFadeUp 1s 1s ease forwards;
          opacity: 0;
        }
      `}</style>

      {/* Grain */}
      <div className="pg-grain" />

      {/* Big Brand Typography */}
      <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div className="pg-brand-mahadev">MAHADEV</div>
        <div className="pg-brand-prints">Prints</div>
        <div className="pg-subtitle">Document Generator</div>
      </div>

      {/* Password Form */}
      <div className="pg-form-wrap">
        <form onSubmit={handleSubmit} style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <p className="pg-label">Enter Password</p>

          <input
            ref={inputRef}
            type="password"
            value={password}
            onChange={e => {
              setPassword(e.target.value);
              if (status === 'error') { setStatus('idle'); setMessage(''); }
            }}
            placeholder="••••••••"
            autoComplete="off"
            disabled={status === 'loading' || status === 'blocked'}
            className={`pg-input${status === 'error' ? ' error' : ''}`}
          />

          <div className="pg-msg">
            {status === 'loading' ? '' : message}
          </div>

          {/* I Agree Checkbox */}
          <label style={{
            display: 'flex', alignItems: 'flex-start', gap: '10px',
            cursor: 'pointer', marginBottom: '24px',
            maxWidth: '300px', textAlign: 'left'
          }}>
            <input
              type="checkbox"
              checked={agreed}
              onChange={e => setAgreed(e.target.checked)}
              style={{ marginTop: '2px', accentColor: '#fff', cursor: 'pointer', flexShrink: 0 }}
            />
            <span style={{ fontSize: '10px', color: 'rgba(0,0,0,0.45)', lineHeight: 1.7, letterSpacing: '0.04em' }}>
              I agree that this tool is a private utility only. I am fully responsible for how I use it. The developer who built this tool is not responsible for any misuse or outcome. All risk lies solely with me, the user — not with the developer.
            </span>
          </label>

          <button
            type="submit"
            disabled={status === 'loading' || status === 'blocked' || !password.trim() || !agreed}
            className="pg-btn"
          >
            {status === 'loading' ? (
              <span style={{
                display: 'inline-block', width: '16px', height: '16px',
                border: '1.5px solid rgba(255,255,255,0.2)',
                borderTopColor: 'rgba(255,255,255,0.7)',
                borderRadius: '50%',
                animation: 'pgSpin 0.7s linear infinite'
              }} />
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            )}
          </button>
        </form>
      </div>

      {/* Footer */}
      <div className="pg-footer">Mahadev Prints · 2026</div>

      <style>{`@keyframes pgSpin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
