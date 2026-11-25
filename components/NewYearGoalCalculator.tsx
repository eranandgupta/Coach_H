'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { LOSS_RATE } from '@/lib/weddingFitness';

// "Can I lose X by date Y?" for New Year resolutions. Uses the same 0.5–1 kg/week rate as
// every other page on the site; no calorie maths, so nothing to drift from the calculators.

const LB_PER_KG = 2.20462;
const DAY = 864e5;

function fmtDate(d: Date) {
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
}

export default function NewYearGoalCalculator({ year }: { year: number }) {
  const [unit, setUnit] = useState<'kg' | 'lb'>('kg');
  const [current, setCurrent] = useState('');
  const [goal, setGoal] = useState('');
  const [date, setDate] = useState(`${year}-03-31`);
  const tracked = useRef(false);

  const r = useMemo(() => {
    const toKg = (v: string) => (unit === 'kg' ? parseFloat(v) : parseFloat(v) / LB_PER_KG);
    const cur = toKg(current);
    const tgt = toKg(goal);
    const end = new Date(`${date}T00:00:00`);
    if (!(cur > 30 && cur < 300 && tgt > 30 && tgt < cur) || Number.isNaN(end.getTime())) return null;
    // Plans start on 1 January, or today if the year has already begun.
    const jan1 = new Date(year, 0, 1);
    const start = Date.now() > jan1.getTime() ? new Date() : jan1;
    const weeks = Math.floor((end.getTime() - start.getTime()) / (7 * DAY));
    if (weeks < 1) return null;
    const toLose = cur - tgt;
    const perWeek = toLose / weeks;
    const steadyWeeks = Math.ceil(toLose / ((LOSS_RATE.low + LOSS_RATE.high) / 2));
    const steadyDate = new Date(start.getTime() + steadyWeeks * 7 * DAY);
    const show = (kg: number) => (unit === 'kg' ? `${Math.round(kg * 10) / 10} kg` : `${Math.round(kg * LB_PER_KG)} lb`);
    return {
      weeks,
      start,
      toLose: show(toLose),
      perWeek: show(perWeek),
      low: show(weeks * LOSS_RATE.low),
      high: show(weeks * LOSS_RATE.high),
      verdict: perWeek <= LOSS_RATE.low ? 'comfortable' : perWeek <= LOSS_RATE.high ? 'realistic' : 'too-fast',
      steadyDate,
      goalText: `lose ${show(toLose)} by ${fmtDate(end)}`,
    };
  }, [current, goal, date, unit, year]);

  const verdict = r?.verdict;
  useEffect(() => {
    if (!verdict || tracked.current || typeof (window as any).gtag !== 'function') return;
    tracked.current = true;
    (window as any).gtag('event', 'ny_goal_calculated', { event_category: 'engagement', event_label: verdict });
  }, [verdict]);

  const wa = `https://wa.me/917303484648?text=${encodeURIComponent(
    `Hi Coach Himanshu! My New Year goal: ${r ? r.goalText : 'lose weight'}. Can you build my plan?`
  )}`;
  const input = 'w-full rounded-lg border border-white/10 bg-brand-navy px-3 py-2 text-sm text-white outline-none focus:border-brand-blue/60';
  const label = 'mb-2 block text-xs font-semibold uppercase tracking-wide text-gray-500';

  return (
    <div className="rounded-2xl border border-white/[0.08] bg-brand-navy-light/60 p-5 md:p-7">
      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
        <div>
          <span className={label}>Units</span>
          <div className="flex gap-2">
            {(['kg', 'lb'] as const).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => setUnit(u)}
                aria-pressed={unit === u}
                className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${unit === u ? 'border-brand-blue bg-brand-blue/10 text-white' : 'border-white/[0.08] text-gray-400 hover:text-white'}`}
              >
                {u}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label htmlFor="ny-current" className={label}>Weight now ({unit})</label>
          <input id="ny-current" inputMode="decimal" value={current} onChange={(e) => setCurrent(e.target.value)} placeholder={unit === 'kg' ? '78' : '172'} className={input} />
        </div>
        <div>
          <label htmlFor="ny-goal" className={label}>Goal weight ({unit})</label>
          <input id="ny-goal" inputMode="decimal" value={goal} onChange={(e) => setGoal(e.target.value)} placeholder={unit === 'kg' ? '70' : '154'} className={input} />
        </div>
        <div>
          <label htmlFor="ny-date" className={label}>By when</label>
          <input id="ny-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className={input} />
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-white/[0.06] bg-white/[0.02] p-5" aria-live="polite">
        {!r ? (
          <p className="text-sm text-gray-400">Enter your weight now, your goal weight and a date to see if the goal is realistic.</p>
        ) : (
          <>
            <p className="text-sm text-gray-400">
              From {fmtDate(r.start)} you have <strong className="text-white">{r.weeks} weeks</strong>. At a steady 0.5–1 kg a week that is{' '}
              <strong className="text-white">{r.low}–{r.high}</strong>.
            </p>
            <p className="mt-3 text-lg font-semibold text-white">
              Your goal: {r.toLose}, about {r.perWeek} a week.{' '}
              <span className={r.verdict === 'too-fast' ? 'text-brand-gold' : 'text-green-400'}>
                {r.verdict === 'comfortable' ? 'Comfortably realistic.' : r.verdict === 'realistic' ? 'Realistic with a steady plan.' : 'Faster than a safe rate.'}
              </span>
            </p>
            {r.verdict === 'too-fast' && (
              <p className="mt-2 text-sm text-gray-300">
                At a steady pace you would reach it around <strong className="text-white">{fmtDate(r.steadyDate)}</strong>. Pick that date, or a smaller first goal,
                rather than a crash diet that ends in February.
              </p>
            )}
            <div className="mt-5 flex flex-wrap gap-3">
              <a href="#consultation" className="rounded-xl bg-brand-blue px-5 py-3 text-sm font-semibold text-white hover:bg-brand-blue-dark">
                Get this plan built for me
              </a>
              <a href={wa} target="_blank" rel="noopener noreferrer" className="rounded-xl border border-white/15 px-5 py-3 text-sm font-semibold text-white hover:bg-white/5">
                Send my goal on WhatsApp
              </a>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
