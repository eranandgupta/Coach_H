'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { ArrowRight, Calculator } from 'lucide-react';
import { CALCULATORS, type CalcSlug } from '@/components/CalculatorsHub';

// Every calculator on the homepage, in one panel. The maths (and the 1,300-food list) only
// downloads once the section scrolls near the viewport, so the hero stays fast.
const FitnessToolWidget = dynamic(() => import('@/components/FitnessToolWidget'), {
  ssr: false,
  loading: () => <Placeholder />,
});
const CalorieCalculator = dynamic(() => import('@/components/CalorieCalculator'), {
  ssr: false,
  loading: () => <Placeholder />,
});

function Placeholder() {
  return <div className="h-72 rounded-2xl bg-white/[0.03] border border-white/[0.06] animate-pulse" />;
}

const pageFor = (slug: CalcSlug) => (slug === 'calories' ? '/calorie-calculator' : `/tools/${slug}`);

/** Full page name for links ("Macro Calculator"); the tab labels are short. */
const pageName = (t: (typeof CALCULATORS)[number]) =>
  t.slug === 'calories'
    ? 'Indian Food Calorie Calculator'
    : `${({ Macros: 'Macro', Water: 'Water Intake' } as Record<string, string>)[t.label] ?? t.label} Calculator`;

export default function HomeCalculators() {
  const [slug, setSlug] = useState<CalcSlug>('calories');
  const [near, setNear] = useState(false);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setNear(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: '600px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const current = CALCULATORS.find((t) => t.slug === slug)!;

  return (
    <section
      ref={ref}
      id="calculators"
      className="py-12 md:py-20 px-4 md:px-6 relative overflow-hidden border-t border-white/[0.04] scroll-mt-20"
      aria-label="Free fitness calculators"
    >
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-6 md:mb-8">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand-blue">
            <Calculator className="w-4 h-4" /> Free, no sign-up
          </span>
          <h2 className="mt-2 text-2xl sm:text-3xl md:text-5xl font-bold text-white">All Fitness Calculators in One Place</h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm md:text-lg text-gray-400">
            Count the calories in Indian food, then work out your BMI, BMR, maintenance calories, protein, macros, body fat,
            one rep max and water. Pick one below.
          </p>
        </div>

        <div role="tablist" aria-label="Choose a calculator" className="flex flex-wrap justify-center gap-2">
          {CALCULATORS.map((t) => (
            <button
              key={t.slug}
              role="tab"
              aria-selected={slug === t.slug}
              aria-controls="home-calculator-panel"
              onClick={() => {
                setSlug(t.slug);
                setNear(true);
              }}
              className={`rounded-full px-4 min-h-[40px] text-[13px] md:min-h-0 md:px-3.5 md:py-1.5 md:text-sm font-semibold border transition-colors ${
                slug === t.slug ? 'bg-brand-blue text-white border-brand-blue' : 'border-white/10 text-gray-300 hover:bg-white/5'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div id="home-calculator-panel" role="tabpanel" aria-label={current.label} className={`mt-6 mx-auto ${slug === 'calories' ? 'max-w-5xl' : 'max-w-3xl'}`}>
          <p className="mb-3 text-sm text-gray-400 text-center">{current.hint}</p>
          {!near ? <Placeholder /> : slug === 'calories' ? <CalorieCalculator /> : <FitnessToolWidget key={slug} slug={slug} />}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm">
            <a href={pageFor(slug)} className="inline-flex items-center gap-1 font-medium text-brand-blue hover:underline">
              How the {pageName(current)} works <ArrowRight className="w-4 h-4" />
            </a>
            <a href="/tools" className="text-gray-400 hover:text-white">All calculators with formulas and sources</a>
          </div>
        </div>

        {/* Plain links so every calculator page is reachable (and crawlable) from the homepage. */}
        <nav aria-label="Calculator pages" className="mt-8 flex flex-wrap justify-center gap-x-4 gap-y-1.5 text-xs text-gray-500">
          {CALCULATORS.map((t) => (
            <a key={t.slug} href={pageFor(t.slug)} className="hover:text-gray-300">
              {pageName(t)}
            </a>
          ))}
        </nav>
      </div>
    </section>
  );
}
