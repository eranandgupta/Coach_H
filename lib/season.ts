import { useEffect, useState } from 'react';

/** Holiday decoration on the homepage. Looks only: prices and offers live in lib/pricing.ts. */
export type Season = 'christmas' | 'new-year-eve' | 'new-year';

/** Inclusive dates (YYYY-MM-DD) in the visitor's own timezone, so everyone gets their own midnight. */
const SEASONS: { season: Season; from: string; to: string }[] = [
  { season: 'christmas', from: '2026-12-24', to: '2026-12-26' },
  { season: 'new-year-eve', from: '2026-12-27', to: '2026-12-31' },
  { season: 'new-year', from: '2027-01-01', to: '2027-01-02' },
];

export function getSeason(now = new Date()): Season | null {
  const p = (n: number) => String(n).padStart(2, '0');
  const day = `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`;
  return SEASONS.find((s) => day >= s.from && day <= s.to)?.season ?? null;
}

/**
 * Null on the server and first paint (the homepage HTML is cached across dates), then today's season.
 * `?season=christmas | new-year-eve | new-year` previews one on any date.
 */
export function useSeason(): Season | null {
  const [season, setSeason] = useState<Season | null>(null);
  useEffect(() => {
    const preview = new URLSearchParams(window.location.search).get('season');
    setSeason(SEASONS.find((s) => s.season === preview)?.season ?? getSeason());
  }, []);
  return season;
}
