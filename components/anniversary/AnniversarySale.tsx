'use client';

import { useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';
import { ArrowRight, RefreshCw, TrendingUp, Video } from 'lucide-react';
import { formatINR, type PlanName, type SaleDefinition } from '@/lib/pricing';
import PlateCake from './PlateCake';
import './anniversary.css';

type PlanTab = 'gym' | 'home' | 'rehab' | 'live';

interface Props {
  sale: SaleDefinition;
  /** Opens the plans section on a tab. */
  onSeePlans: (tab: PlanTab) => void;
  onLogin: () => void;
}

/** Time left until the visitor's midnight after the last sale day; null until mounted. */
function useCountdown(endsOn?: string) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    if (!endsOn) return;
    const [y, m, d] = endsOn.split('-').map(Number);
    const end = new Date(y, m - 1, d + 1).getTime();
    const tick = () => setLeft(Math.max(0, end - Date.now()));
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [endsOn]);
  return left;
}

const pad = (n: number) => String(n).padStart(2, '0');

export default function AnniversarySale({ sale, onSeePlans, onLogin }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
  // The finished picture is the default (no JS, reduced motion); motion is added after mount.
  const [animate, setAnimate] = useState(false);
  useEffect(() => setAnimate(!window.matchMedia('(prefers-reduced-motion: reduce)').matches), []);
  const stage = !animate ? 'still' : inView ? 'play' : 'wait';

  const left = useCountdown(sale.endsOn);
  const s = Math.floor((left ?? 0) / 1000);
  const clock = [
    { v: Math.floor(s / 86400), l: 'days' },
    { v: Math.floor(s / 3600) % 24, l: 'hours' },
    { v: Math.floor(s / 60) % 60, l: 'min' },
    { v: s % 60, l: 'sec' },
  ];

  const price = (to: PlanName, from: PlanName) =>
    formatINR(sale.loyalty?.rules.find((r) => r.to === to && r.from.includes(from))?.price ?? 0);
  const gym: PlanName[] = ['Kickstart Plan', 'Consistency Plan', 'Strength Plan', 'Mastery Plan'];
  const live36: PlanName = 'Elite 1:1 - 3 Months (36 Sessions)';
  const live72: PlanName = 'Elite 1:1 - 3 Months (72 Sessions)';
  const rewards = [
    {
      icon: TrendingUp,
      title: 'Upgrade your gym plan',
      rows: [
        { label: '1 month to 3 months', extra: 'Extra 5%', price: price(gym[1], gym[0]) },
        { label: '3 months to 6 months', extra: 'Extra 10%', price: price(gym[2], gym[1]) },
        { label: '6 months to 12 months', extra: 'Extra 15%', price: price(gym[3], gym[2]) },
      ],
    },
    {
      icon: RefreshCw,
      title: 'Renew the same plan',
      rows: [
        { label: 'Gym, 6 months', extra: 'Extra 5%', price: price(gym[2], gym[2]) },
        { label: 'Home, 3 months', extra: 'Extra 5%', price: price('Home Workout', 'Home Workout') },
        { label: 'Rehab, 3 months', extra: 'Extra 5%', price: price('Rehabilitation Plan', 'Rehabilitation Plan') },
      ],
    },
    {
      icon: Video,
      title: 'Go longer, live 1-on-1',
      rows: [
        { label: '36 sessions', extra: 'Extra 10%', price: price(live36, live36) },
        { label: '72 sessions', extra: 'Extra 10%', price: price(live72, live72) },
      ],
    },
  ];

  const openRewards = () => {
    if (localStorage.getItem('token')) window.location.href = '/dashboard';
    else onLogin();
  };

  return (
    <section
      id="sale"
      aria-labelledby="fest-title"
      className="relative scroll-mt-20 overflow-hidden bg-brand-navy px-4 py-14 md:px-6 md:py-24"
    >
      <div className="mx-auto max-w-6xl">
        <div ref={ref} data-fest={stage} className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="text-center lg:text-left">
            <h2 id="fest-title" className="text-4xl font-extrabold leading-[1.05] tracking-tight text-white md:text-6xl">
              The Anniversary Fitness Fest
            </h2>
            <p className="mt-4 text-xl font-semibold text-brand-gold md:text-2xl">Our birthday. Your gift.</p>
            <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-gray-300 lg:mx-0">
              The longer you train, the heavier the discount: up to 25% off every plan, from 20 December to 5 January.
            </p>

            <div className="mt-7 flex justify-center gap-2 lg:justify-start" role="img" aria-label="Sale ends on 5 January 2027">
              {clock.map((c) => (
                <div key={c.l} className="w-[68px] rounded-xl border border-white/[0.08] bg-brand-navy-light/60 py-2.5 text-center">
                  <div className="text-2xl font-bold tabular-nums text-white">{left === null ? '--' : pad(c.v)}</div>
                  <div className="text-xs text-gray-400">{c.l}</div>
                </div>
              ))}
            </div>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center lg:justify-start">
              <button
                type="button"
                onClick={() => onSeePlans('gym')}
                className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-brand-blue px-7 font-semibold text-white transition-transform active:scale-[0.98] hover:bg-brand-blue-dark"
              >
                See sale prices <ArrowRight size={18} aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => onSeePlans('live')}
                className="inline-flex min-h-[52px] items-center justify-center rounded-xl border border-white/15 px-6 font-semibold text-white transition-colors hover:border-white/30"
              >
                Live 1-on-1, up to 25% off
              </button>
            </div>
          </div>

          <PlateCake />
        </div>

        {sale.loyalty && (
          <div className="mt-14 rounded-2xl border border-brand-gold/30 bg-brand-navy-light/60 p-5 sm:p-8 md:mt-20">
            <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
              <div>
                <h3 className="text-2xl font-bold tracking-tight text-white md:text-3xl">Trained with us before? Pay even less.</h3>
                <p className="mt-2 max-w-xl text-base leading-relaxed text-gray-300">
                  If you bought a plan before 20 December 2026, active or expired, you get an extra reward on top of the sale price
                  when you upgrade or renew.
                </p>
              </div>
              <button
                type="button"
                onClick={openRewards}
                className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-xl border border-brand-gold/50 px-6 font-semibold text-white transition-colors hover:bg-brand-gold/10"
              >
                Get my loyalty price <ArrowRight size={18} aria-hidden />
              </button>
            </div>

            <div className="mt-7 grid gap-x-10 gap-y-8 md:grid-cols-3">
              {rewards.map((g) => (
                <div key={g.title}>
                  <h4 className="flex items-center gap-2 text-[15px] font-semibold text-white">
                    <g.icon size={17} className="text-brand-gold" aria-hidden /> {g.title}
                  </h4>
                  <ul className="mt-2 divide-y divide-white/[0.08]">
                    {g.rows.map((r) => (
                      <li key={r.label} className="flex items-center justify-between gap-3 py-3">
                        <span className="text-sm text-gray-300">
                          {r.label}
                          <span className="block text-xs text-gray-400">{r.extra}</span>
                        </span>
                        <span className="text-lg font-bold tabular-nums text-white">{r.price}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <p className="mt-6 text-[13px] leading-relaxed text-gray-400">
              Individual prices shown; couple rewards appear in your dashboard. Only promo codes your coach has allowed during sales can be added.
              Days left on your current plan are never lost.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
