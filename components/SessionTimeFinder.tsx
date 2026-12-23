'use client';

import { useEffect, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { clock, clockWithDay, indiaGap } from '@/lib/tz';

interface Place { name: string; timeZone: string }

const TIMES = Array.from({ length: 36 }, (_, i) => 5 * 60 + i * 30); // 5:00 am to 10:30 pm

/** 7 am, else 7 pm, else noon: the first that is between 6 am and 10 pm in India. */
function startTime(timeZone: string): number {
  const gap = indiaGap(timeZone, new Date());
  return [7, 19, 12].map((h) => h * 60).find((t) => {
    const india = (((t + gap) % 1440) + 1440) % 1440;
    return india >= 360 && india <= 1320;
  }) ?? 7 * 60;
}

const selectCls =
  'h-12 w-full rounded-xl border border-white/10 bg-brand-navy px-3 text-base text-white outline-none focus:border-brand-blue';

/** Pick a city and a local time, see it in India, send that slot on WhatsApp. */
export default function SessionTimeFinder({ places }: { places: Place[] }) {
  const [options, setOptions] = useState(places);
  const [name, setName] = useState(places[0].name);
  const [time, setTime] = useState(7 * 60);
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    // Start on the visitor's own zone. A zone we don't list gets its own entry, so it works anywhere.
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (!zone) return;
    setTime(startTime(zone));
    const listed = places.find((p) => p.timeZone === zone);
    if (listed) {
      setName(listed.name);
      return;
    }
    const own = { name: /Calcutta|Kolkata/.test(zone) ? 'India' : zone.split('/').pop()!.replace(/_/g, ' '), timeZone: zone };
    setOptions([own, ...places.filter((p) => p.name !== own.name)]);
    setName(own.name);
  }, [places]);

  const place = options.find((p) => p.name === name) ?? options[0];
  const india = now ? clockWithDay(time + indiaGap(place.timeZone, now)) : null;
  const text = `Hi Coach Himanshu! I'm in ${place.name}. I'd like live 1-on-1 training at ${clock(time)} my time${india ? ` (${india} in India)` : ''}. Is this slot possible?`;

  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-white/[0.08] bg-brand-navy-light/60 p-5 text-left sm:p-8">
      <h2 className="text-xl font-bold text-white sm:text-2xl">Find your session time</h2>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-[15px] font-medium text-gray-300">Your city or time zone</span>
          <select value={name} onChange={(e) => setName(e.target.value)} className={selectCls}>
            {options.map((p) => <option key={p.name}>{p.name}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[15px] font-medium text-gray-300">Time you want to train</span>
          <select value={time} onChange={(e) => setTime(Number(e.target.value))} className={selectCls}>
            {TIMES.map((t) => <option key={t} value={t}>{clock(t)}</option>)}
          </select>
        </label>
      </div>
      <p aria-live="polite" className="mt-5 text-base leading-relaxed text-gray-300">
        {clock(time)} in {place.name} is <strong className="text-white">{india ?? '...'}</strong> in India today.
      </p>
      <a
        href={`https://wa.me/917303484648?text=${encodeURIComponent(text)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-5 inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-brand-blue px-6 font-semibold text-white transition-colors hover:bg-brand-blue-dark active:scale-[0.98]"
      >
        <MessageCircle size={20} aria-hidden /> Ask for this time on WhatsApp
      </a>
      <p className="mt-3 text-[13px] text-gray-400">Free to ask. The coach confirms whether the slot is open before you pay.</p>
    </div>
  );
}
