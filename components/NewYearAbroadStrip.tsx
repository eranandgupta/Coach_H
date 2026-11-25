import Link from 'next/link';
import type { CountryData } from '@/lib/countries';
import { YEAR } from '@/lib/newYearFitness';

/** Resolution-season strip on country and city coaching pages (Nov–Feb at build time). */
export function inNewYearSeason(now = new Date()) {
  const m = now.getMonth();
  return m >= 10 || m <= 1;
}

export default function NewYearAbroadStrip({ country, place }: { country: CountryData; place?: string }) {
  if (!inNewYearSeason()) return null;
  return (
    <section className="py-6 border-b border-white/[0.06]">
      <div className="mx-auto flex max-w-5xl flex-col items-start gap-3 px-4 md:flex-row md:items-center md:justify-between">
        <p className="text-sm text-gray-300">
          <span className="font-semibold text-white">Planning a {YEAR} resolution in {place ?? country.name}?</span> Free 12-week plan, goal calculator and
          prices in {country.currencyCode}.
        </p>
        <Link
          href={`/new-year-fitness-plan/in/${country.slug}`}
          className="shrink-0 rounded-xl border border-brand-blue/50 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-blue/10"
        >
          New Year plan in {country.name}
        </Link>
      </div>
    </section>
  );
}
