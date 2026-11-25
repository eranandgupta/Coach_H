'use client';

import { useEffect } from 'react';

/**
 * Reports every WhatsApp link click on the site to GA4 as `whatsapp_click`, labelled with the
 * page it came from. Most enquiries from the SEO pages go straight to WhatsApp and never reach
 * the database, so without this there is no way to see which pages produce them.
 * The floating WhatsAppButton tracks itself, so it is skipped here (no double count).
 */
export default function WhatsAppClickTracker() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a[href*="wa.me/"], a[href*="api.whatsapp.com"]');
      if (!a || a.getAttribute('aria-label') === 'Chat on WhatsApp') return;
      const gtag = (window as any).gtag;
      if (typeof gtag !== 'function') return;
      gtag('event', 'whatsapp_click', {
        event_category: 'engagement',
        event_label: window.location.pathname,
        link_text: (a.textContent || '').trim().slice(0, 60),
        value: 1,
      });
    };
    document.addEventListener('click', onClick, { capture: true });
    return () => document.removeEventListener('click', onClick, { capture: true });
  }, []);
  return null;
}
