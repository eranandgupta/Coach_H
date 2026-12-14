'use client';

// Shown instead of Next's bare "Application error: a client-side exception has occurred".
// Most of these on the installed app come from a deploy: the phone still holds a page or
// route payload from the previous build that points at JavaScript files the new build no
// longer has. One automatic reload (with the service worker's page cache cleared) fixes
// that. If the same error comes back straight away it is a real bug: we stop reloading,
// show a Reload button and the error text, and report it to /api/client-error.

import { useEffect } from 'react';

const KEY = 'ch-error-reload-at';
const PAGE_CACHES = ['others', 'next-data', 'static-js-assets', 'start-url', 'pages'];

export default function AppErrorScreen({ error, reset }: { error: Error & { digest?: string }; reset?: () => void }) {
  useEffect(() => {
    const payload = JSON.stringify({
      message: String(error?.message ?? '').slice(0, 500),
      name: error?.name,
      digest: error?.digest,
      stack: String(error?.stack ?? '').slice(0, 1500),
      url: window.location.href,
      ua: navigator.userAgent,
    });
    try {
      navigator.sendBeacon?.('/api/client-error', new Blob([payload], { type: 'application/json' }));
    } catch {}

    let last = 0;
    try { last = Number(sessionStorage.getItem(KEY) || 0); } catch {}
    if (Date.now() - last < 60_000) return; // already reloaded once in the last minute: show the screen
    try { sessionStorage.setItem(KEY, String(Date.now())); } catch {}

    const clear = 'caches' in window ? Promise.all(PAGE_CACHES.map((k) => caches.delete(k))).catch(() => {}) : Promise.resolve();
    clear.then(() => window.location.reload());
  }, [error]);

  const hardReload = () => {
    try { sessionStorage.removeItem(KEY); } catch {}
    const done = () => window.location.reload();
    if ('caches' in window) caches.keys().then((ks) => Promise.all(ks.map((k) => caches.delete(k)))).then(done, done);
    else done();
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, background: '#0a0f1e', color: '#e5e7eb', fontFamily: 'system-ui, sans-serif', textAlign: 'center' }}>
      <div style={{ maxWidth: 420 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: '#fff', marginBottom: 12 }}>Updating the app</h1>
        <p style={{ fontSize: 15, lineHeight: 1.5, marginBottom: 24 }}>
          A new version was released. Tap Reload to get it. Your data is safe.
        </p>
        <button onClick={hardReload} style={{ padding: '12px 28px', borderRadius: 12, background: '#175fff', color: '#fff', fontWeight: 600, fontSize: 16, border: 0 }}>
          Reload
        </button>
        {reset && (
          <button onClick={reset} style={{ display: 'block', margin: '16px auto 0', background: 'none', border: 0, color: '#9ca3af', fontSize: 14, textDecoration: 'underline' }}>
            Try again without reloading
          </button>
        )}
        <p style={{ marginTop: 28, fontSize: 11, color: '#6b7280', wordBreak: 'break-word' }}>
          {error?.name}: {String(error?.message ?? '').slice(0, 160)}
          {error?.digest ? ` (${error.digest})` : ''}
        </p>
      </div>
    </div>
  );
}
