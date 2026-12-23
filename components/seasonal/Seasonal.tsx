'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useInView } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import Fireworks from '@/components/diwali/Fireworks';
import type { Season } from '@/lib/season';
import DumbbellTree from './DumbbellTree';
import Snow from './Snow';
import YearPlates from './YearPlates';
import './seasonal.css';

const COPY: Record<Season, { title: string; body: string; link: string; href: string }> = {
  christmas: {
    title: 'Merry Christmas from Coach Himanshu',
    body: 'Enjoy the food and the time with your family. One day off will not undo your training.',
    link: 'Gift live training',
    href: '/new-year-personal-trainer#gift',
  },
  'new-year-eve': {
    title: '2027 is almost here',
    body: 'Pick one habit you can keep in January, and start it this week.',
    link: 'Plan your January start',
    href: '/new-year-personal-trainer#enquiry',
  },
  'new-year': {
    title: 'Happy New Year 2027',
    body: 'Start small. Three workouts a week is enough to build the habit.',
    link: 'Plan your January start',
    href: '/new-year-personal-trainer#enquiry',
  },
};

const STRING_COLORS = ['#F2C14E', '#E5484D', '#2E9E68', '#F2C14E', '#5B8DFF'];

/** Desktop only: on phones the hero has no room between the navbar and the badge. */
function LightString() {
  return (
    <div className="absolute inset-x-0 top-[122px] hidden overflow-hidden lg:block">
      <div className="flex">
        {Array.from({ length: 16 }, (_, s) => (
          <svg key={s} viewBox="0 0 160 30" className="w-40 shrink-0 text-gray-500">
            <path d="M0 0Q80 26 160 0" fill="none" stroke="currentColor" strokeWidth="1.5" />
            {[0.18, 0.5, 0.82].map((t, i) => {
              const k = s * 3 + i;
              const y = 52 * t * (1 - t);
              return (
                <g key={i} className="sn-string-bulb" style={{ animationDelay: `${(k % 4) * 0.8}s` }}>
                  <rect x={160 * t - 2} y={y - 1} width="4" height="4" fill="currentColor" />
                  <ellipse cx={160 * t} cy={y + 8} rx="4" ry="5.5" fill={STRING_COLORS[k % 5]} />
                </g>
              );
            })}
          </svg>
        ))}
      </div>
    </div>
  );
}

/** Behind the hero text: snow and lights at Christmas, one volley of fireworks at New Year. */
export function SeasonalHero({ season }: { season: Season }) {
  if (season !== 'christmas') return <Fireworks mode="burst" sessionKey="ch-new-year-burst" />;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-[5]">
      <LightString />
      <Snow />
    </div>
  );
}

export function SeasonalGreeting({ season }: { season: Season }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const [animate, setAnimate] = useState(false);
  useEffect(() => setAnimate(!window.matchMedia('(prefers-reduced-motion: reduce)').matches), []);
  const copy = COPY[season];

  return (
    <section aria-labelledby="season-title" className="relative overflow-hidden border-b border-white/[0.06] bg-brand-navy px-4 py-14 md:px-6 md:py-20">
      {season !== 'christmas' && <Fireworks mode="ambient" />}
      <div className="relative mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div ref={ref} data-season={!animate ? 'still' : inView ? 'play' : 'wait'}>
          {season === 'christmas' ? <DumbbellTree /> : <YearPlates />}
        </div>
        <div className="text-center lg:text-left">
          <h2 id="season-title" className="text-balance text-4xl font-extrabold leading-[1.08] tracking-tight text-white md:text-5xl">
            {copy.title}
          </h2>
          <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-gray-300 md:text-lg lg:mx-0">{copy.body}</p>
          <Link
            href={copy.href}
            className="mt-7 inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-white/15 px-6 font-semibold text-white transition hover:border-white/30 active:scale-[0.98]"
          >
            {copy.link} <ArrowRight size={18} aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}
