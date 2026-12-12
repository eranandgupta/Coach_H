// Data for /new-year-personal-trainer — the Christmas → New Year page for LIVE 1:1
// training. Targets "personal trainer new year resolution", "new year personal
// training", "online personal trainer january", "gift personal training sessions".
//
// Every price comes from lib/pricing.ts (PLAN_PRICES + the 'elite' sale's salePrices,
// which switches itself on from its startsOn date). Sessions-per-week is computed
// from the package's sessions and durationDays. Research figures are reused from
// lib/newYearFitness.ts so the two pages can never disagree.

import { COUNTRIES, localPrice } from '@/lib/countries';
import { PER_SESSION_PRICES, PLAN_PRICES, SALES, formatINR, type PlanName } from '@/lib/pricing';
import { YEAR } from '@/lib/newYearFitness';

export const NYPT_URL = 'https://coachhimanshu.com/new-year-personal-trainer';
export const NYPT_UPDATED = '2026-12-12';

const OFFER = SALES.find((s) => s.theme === 'elite');
export const OFFER_STARTS = OFFER?.startsOn ?? null; // e.g. '2026-12-22'
export const OFFER_STARTS_LABEL = OFFER_STARTS
  ? new Date(`${OFFER_STARTS}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' })
  : null;

/** Is the live 1:1 offer on today, by the India date? (Page revalidates hourly.) */
export function offerActiveIST(now = new Date()): boolean {
  if (!OFFER?.alwaysOn || !OFFER.salePrices) return false;
  if (!OFFER_STARTS) return true;
  const ist = new Date(now.getTime() + 5.5 * 3600e3).toISOString().slice(0, 10);
  return ist >= OFFER_STARTS;
}

export interface PackageRow {
  key: PlanName;
  sessions: number;
  couple: boolean;
  durationLabel: string;
  perWeek: number;
  price: number;
  offerPrice: number | null;
  perSession: number;
  offerPerSession: number | null;
}

export const PACKAGES: PackageRow[] = (Object.keys(PLAN_PRICES) as PlanName[])
  .filter((k) => k.startsWith('Elite 1:1'))
  .map((key) => {
    const sessions = Number(key.match(/(\d+) Sessions/)![1]);
    const { price, durationDays } = PLAN_PRICES[key];
    const offerPrice = (OFFER?.salePrices?.[key] as number | undefined) ?? null;
    return {
      key,
      sessions,
      couple: key.includes('Couple'),
      durationLabel: durationDays <= 31 ? '1 month' : '3 months',
      perWeek: Math.round(sessions / (durationDays / 7)),
      price,
      offerPrice,
      perSession: PER_SESSION_PRICES[key] ?? Math.round(price / sessions),
      offerPerSession: offerPrice ? Math.round(offerPrice / sessions) : null,
    };
  });

export const SOLO = PACKAGES.filter((p) => !p.couple);
export const COUPLE = PACKAGES.filter((p) => p.couple);

/** The package that maps exactly onto a January–March block: 36 sessions over 3 months. */
export const QUARTER = SOLO.find((p) => p.sessions === 36)!;

/** Approximate local price of the 12-week package in the biggest diaspora countries. */
export function quarterAbroad(active: boolean) {
  const inr = active && QUARTER.offerPrice ? QUARTER.offerPrice : QUARTER.price;
  return ['usa', 'uk', 'canada', 'uae', 'australia', 'singapore'].map((slug) => {
    const c = COUNTRIES.find((x) => x.slug === slug)!;
    return { country: c, total: localPrice(inr, c), perSession: localPrice(Math.round(inr / QUARTER.sessions), c) };
  });
}

/** A 12-week January–March block with 3 live sessions a week (the 36-session package). */
export const QUARTER_PLAN: { weeks: string; sessions: string; focus: string }[] = [
  {
    weeks: 'Weeks 1–2 (first half of January)',
    sessions: '6 live sessions',
    focus: 'Assessment on the first call: goals, injuries, equipment, schedule. Learn the main lifts with the coach watching every rep, at an easy weight. Diet plan built around your usual Indian meals.',
  },
  {
    weeks: 'Weeks 3–6 (late January to mid-February)',
    sessions: '12 live sessions',
    focus: 'Full programme. Weight or reps go up a little each week. This is when motivation usually dips; three fixed calls a week with a coach expecting you are the habit.',
  },
  {
    weeks: 'Weeks 7–10 (late February to mid-March)',
    sessions: '12 live sessions',
    focus: 'Push phase. Weekly weigh-ins and waist measurements; the coach adjusts calories or steps if progress stalls for two weeks.',
  },
  {
    weeks: 'Weeks 11–12 (late March)',
    sessions: '6 live sessions',
    focus: 'Re-test lifts and measurements, compare with week 1, and set the next 12 weeks so the resolution becomes a routine.',
  },
];

export const GIFT_POINTS: string[] = [
  'Live 60-minute 1:1 video sessions with Coach Himanshu',
  'A personalised Indian diet plan for the person you are gifting',
  'Works at home with no equipment, or in any gym',
  'In Hindi or English, anywhere in the world',
];

export function nyptFaqs(active: boolean) {
  const q = QUARTER;
  const qPrice = active && q.offerPrice ? q.offerPrice : q.price;
  const qPer = active && q.offerPerSession ? q.offerPerSession : q.perSession;
  const twelve = SOLO.find((p) => p.sessions === 12)!;
  const offerNote =
    !active && q.offerPrice && OFFER_STARTS_LABEL
      ? ` From ${OFFER_STARTS_LABEL} the live 1:1 offer brings it down to ${formatINR(q.offerPrice)}.`
      : '';
  return [
    {
      question: `How much does a personal trainer cost for a New Year ${YEAR} resolution?`,
      answer: `With Coach Himanshu, a full January–March block of live 1:1 training is the 36-session package: ${formatINR(qPrice)} for 36 sixty-minute video sessions over 3 months, about ${formatINR(qPer)} a session.${offerNote} A one-month start is ${formatINR(active && twelve.offerPrice ? twelve.offerPrice : twelve.price)} for 12 sessions. Every package includes a personalised Indian diet plan and WhatsApp support.`,
    },
    {
      question: 'How many personal training sessions a week do I need?',
      answer: 'Three a week suits most people starting in January: enough to learn the lifts and build a habit, with rest days between. The 36-session package is exactly three a week for 12 weeks. Busy beginners can start with 12 sessions in a month; people chasing faster progress can take 24 a month or 72 over three months.',
    },
    {
      question: 'Does a personal trainer help you keep a New Year resolution?',
      answer: 'It helps with two common reasons resolutions fade: not knowing what to do, and nobody noticing when you skip. Live sessions are fixed appointments with someone expecting you, the plan changes when progress stalls, and form is corrected in real time so you can train harder without getting hurt.',
    },
    {
      question: 'Can I gift personal training sessions for Christmas?',
      answer: 'Yes. Message Coach Himanshu on WhatsApp with who the sessions are for. The package is set up in their name, and they agree their own schedule with the coach. It works for a partner, a parent in India or a friend abroad.',
    },
    {
      question: 'Can I start online personal training in January if I live outside India?',
      answer: 'Yes. Sessions are booked in your local time over video call, and payment is in Indian rupees by international card. See the local prices below or the world price list for every currency.',
    },
    {
      question: 'Do I need a gym?',
      answer: 'No. Sessions are planned around what you have: a gym, a building gym, a pair of dumbbells or just bodyweight at home. The coach watches every rep on camera.',
    },
  ];
}
