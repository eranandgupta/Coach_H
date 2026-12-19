import { useEffect, useState } from 'react';
import { getActiveSale } from '@/lib/pricing';

/** The signed-in client's loyalty prices by plan name ({} when there are none). */
export function useLoyaltyPrices(enabled = true): Record<string, number> {
  const [prices, setPrices] = useState<Record<string, number>>({});
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!enabled || !token || !getActiveSale()?.loyalty) {
      setPrices({});
      return;
    }
    let cancelled = false;
    fetch('/api/loyalty', { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => (r.ok ? r.json() : { prices: {} }))
      .then((d) => !cancelled && setPrices(d.prices ?? {}))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [enabled]);
  return prices;
}
