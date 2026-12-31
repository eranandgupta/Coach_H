'use client';

import { useEffect, useState } from 'react';
import { Check, Copy, MessageCircle, Share2 } from 'lucide-react';
import { clock } from '@/lib/tz';
import { WEEKDAYS, resolutionText, type ResolutionGoal } from '@/lib/resolutionText';

const TIMES = Array.from({ length: 36 }, (_, i) => 5 * 60 + i * 30); // 5:00 am to 10:30 pm
const selectCls = 'h-12 w-full rounded-xl border border-white/10 bg-brand-navy px-3 text-base text-white outline-none focus:border-brand-blue';
const secondary =
  'inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl border border-white/15 px-4 font-semibold text-white transition hover:border-white/30 active:scale-[0.98]';

/** Writes a resolution as one sentence (action, days, time, plan for a missed day) to copy or send. */
export default function ResolutionBuilder({ goals, year, url }: { goals: ResolutionGoal[]; year: number; url: string }) {
  const [goal, setGoal] = useState(goals[0]);
  const [days, setDays] = useState(goals[0].days);
  const [time, setTime] = useState(goals[0].time);
  const [place, setPlace] = useState('');
  const [copied, setCopied] = useState<'yes' | 'failed' | null>(null);

  useEffect(() => {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (zone?.includes('/')) setPlace(/Calcutta|Kolkata/.test(zone) ? 'India' : zone.split('/').pop()!.replace(/_/g, ' '));
  }, []);

  const text = resolutionText(year, goal, days, clock(time));
  const toCoach = `Hi Coach Himanshu! My resolution: "${text}"${place ? ` My time zone is ${place}.` : ''} Can you help me keep it?`;
  const toFriend = `${text}\n\nAsk me about it in two weeks. Write yours: ${url}`;

  const pick = (key: string) => {
    const g = goals.find((x) => x.key === key)!;
    setGoal(g);
    setDays(g.days);
    setTime(g.time);
    setCopied(null);
  };
  const toggle = (d: number) => {
    setCopied(null);
    setDays((cur) => (!cur.includes(d) ? [...cur, d] : cur.length > 1 ? cur.filter((x) => x !== d) : cur));
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied('yes');
    } catch {
      setCopied('failed');
    }
  };

  return (
    <div id="write" className="mx-auto max-w-2xl scroll-mt-28 rounded-2xl border border-white/[0.08] bg-brand-navy-light/60 p-5 text-left sm:p-8">
      <h2 className="text-xl font-bold text-white sm:text-2xl">Write your resolution</h2>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-[15px] font-medium text-gray-300">What do you want?</span>
          <select value={goal.key} onChange={(e) => pick(e.target.value)} className={selectCls}>
            {goals.map((g) => <option key={g.key} value={g.key}>{g.label}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[15px] font-medium text-gray-300">What time?</span>
          <select value={time} onChange={(e) => { setTime(Number(e.target.value)); setCopied(null); }} className={selectCls}>
            {TIMES.map((t) => <option key={t} value={t}>{clock(t)}</option>)}
          </select>
        </label>
      </div>
      <fieldset className="mt-4">
        <legend className="mb-1.5 text-[15px] font-medium text-gray-300">Which days?</legend>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
          {WEEKDAYS.map((d, i) => {
            const on = days.includes(i);
            return (
              <button
                key={d}
                type="button"
                aria-pressed={on}
                aria-label={d}
                onClick={() => toggle(i)}
                className={`min-h-[44px] rounded-xl border text-[15px] font-semibold transition-colors ${on ? 'border-brand-blue bg-brand-blue text-snow' : 'border-white/10 text-gray-300 hover:border-white/30'}`}
              >
                {d.slice(0, 3)}
              </button>
            );
          })}
        </div>
      </fieldset>
      <p aria-live="polite" className="mt-6 text-balance text-xl font-semibold leading-relaxed text-white">{text}</p>
      <a
        href={`https://wa.me/917303484648?text=${encodeURIComponent(toCoach)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-6 inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-brand-blue px-6 text-center font-semibold text-white transition-colors hover:bg-brand-blue-dark active:scale-[0.98]"
      >
        <MessageCircle size={20} aria-hidden className="shrink-0" /> Ask the coach to help me keep it
      </a>
      <div className="mt-3 flex flex-col gap-3 sm:flex-row">
        <a href={`https://wa.me/?text=${encodeURIComponent(toFriend)}`} target="_blank" rel="noopener noreferrer" className={secondary}>
          <Share2 size={18} aria-hidden /> Send to a friend
        </a>
        <button type="button" onClick={copy} className={secondary}>
          {copied === 'yes' ? <Check size={18} aria-hidden /> : <Copy size={18} aria-hidden />}
          <span aria-live="polite">{copied === 'yes' ? 'Copied' : copied === 'failed' ? 'Select the text to copy' : 'Copy the text'}</span>
        </button>
      </div>
      <p className="mt-3 text-[13px] text-gray-400">Both messages open in WhatsApp. You can change the words before you send them.</p>
    </div>
  );
}
