// Data for /personal-training-offer — the live 1:1 offer page. Targets "online personal
// training offer", "personal trainer discount", "personal training sale", "new year
// personal training deal".
//
// Shows whichever sale covers live 1:1 packages TODAY by the India date (getSaleIST, the
// same rule checkout uses): the Anniversary Fitness Fest until 5 Jan 2027, then the
// standing live 1:1 offer. Prices come only from lib/pricing.ts through PACKAGES' getters.
// When no sale covers live 1:1, the page says so and shows regular prices.

import { COUNTRIES, localPrice } from '@/lib/countries';
import { getSaleIST, type SaleDefinition } from '@/lib/pricing';
import { PACKAGES, type PackageRow } from '@/lib/newYearPT';

export const OFFER_URL = 'https://coachhimanshu.com/personal-training-offer';
export const OFFER_UPDATED = '2026-12-21';

/** The sale covering live 1:1 packages on today's India date, or null. */
export function liveSale(now = new Date()): SaleDefinition | null {
  const s = getSaleIST(now);
  return s?.salePrices?.['Elite 1:1 - 3 Months (36 Sessions)'] ? s : null;
}

/** "THE ANNIVERSARY FITNESS FEST" → "The Anniversary Fitness Fest". */
export function saleName(s: SaleDefinition): string {
  return s.title.toLowerCase().replace(/\b([a-z])/g, (m) => m.toUpperCase()).replace(/\b1:1\b/i, '1:1');
}

export interface OfferRow {
  row: PackageRow;
  regular: number;
  now: number;
  save: number;
  pct: number;
  perSession: number;
}

export function offerRows(sale: SaleDefinition | null): OfferRow[] {
  return PACKAGES.map((r) => {
    const salePrice = (sale?.salePrices as Record<string, number> | undefined)?.[r.key];
    const now = salePrice && salePrice < r.price ? salePrice : r.price;
    return {
      row: r,
      regular: r.price,
      now,
      save: r.price - now,
      pct: Math.round(((r.price - now) / r.price) * 100),
      perSession: Math.round(now / r.sessions),
    };
  });
}

export function abroadRows(rows: OfferRow[]) {
  const solo36 = rows.find((x) => !x.row.couple && x.row.sessions === 36)!;
  return ['usa', 'uk', 'canada', 'australia', 'uae', 'singapore'].map((slug) => {
    const c = COUNTRIES.find((x) => x.slug === slug)!;
    return { country: c, regular: localPrice(solo36.regular, c), now: localPrice(solo36.now, c), perSession: localPrice(solo36.perSession, c) };
  });
}
