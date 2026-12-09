import Link from 'next/link';
import type { CountryData } from '@/lib/countries';
import { IFTAR_ROWS, RAMADAN } from '@/lib/ramadanFitness';

// Countries where most of the audience fasts or works Ramadan office hours.
const RAMADAN_COUNTRIES = new Set(['uae', 'saudi-arabia', 'qatar', 'kuwait', 'oman', 'bahrain', 'malaysia']);

/** From 1 December until Eid of the coming Ramadan, at build time. */
export function inRamadanSeason(now = new Date()) {
  const eid = new Date(`${RAMADAN.eid}T23:59:59Z`);
  const from = new Date(eid.getTime() - 100 * 86400000);
  return now >= from && now <= eid;
}

/** Ramadan strip on Gulf and Malaysia country and city coaching pages. */
export default function RamadanStrip({ country, place }: { country: CountryData; place?: string }) {
  if (!RAMADAN_COUNTRIES.has(country.slug) || !inRamadanSeason()) return null;
  const row = place ? IFTAR_ROWS.find((r) => r.city === place) : undefined;
  return (
    <section className="py-6 border-b border-white/[0.06]">
      <div className="mx-auto flex max-w-5xl flex-col items-start gap-3 px-4 md:flex-row md:items-center md:justify-between">
        <p className="text-sm text-gray-300">
          <span className="font-semibold text-white">Ramadan {RAMADAN.year} starts around {RAMADAN.startLabel.replace(` ${RAMADAN.year}`, '')}.</span>{' '}
          {row
            ? `Iftar in ${place} is around ${row.firstSunset} on day one: train light before it, lift about two hours after.`
            : 'When to train while fasting, iftar times by city, and iftar and suhoor calories.'}
        </p>
        <Link
          href="/ramadan-fitness-plan"
          className="shrink-0 rounded-xl border border-emerald-400/40 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500/10"
        >
          Ramadan fitness plan
        </Link>
      </div>
    </section>
  );
}
