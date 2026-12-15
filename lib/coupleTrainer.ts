// Data for /couples-personal-trainer — live 1:1 training for two people on one call.
// Targets "couples personal trainer online", "couple workout trainer", "train with partner
// online", "personal training for couples price".
//
// Every price is computed from lib/pricing.ts via lib/newYearPT.ts PACKAGES (offer-aware).
// Feature claims reuse wording already on the site (lib/pricingGuide.ts FAQ): each partner
// gets their own diet plan, and both train together in one shared session slot.

import { COUNTRIES, localPrice } from '@/lib/countries';
import { COUPLE, SOLO, type PackageRow } from '@/lib/newYearPT';
import { pkgPerSession, pkgPrice } from '@/lib/ptCostWorld';
import { formatINR } from '@/lib/pricing';

export const COUPLE_URL = 'https://coachhimanshu.com/couples-personal-trainer';
export const COUPLE_UPDATED = '2026-12-15';

export interface CoupleRow {
  couple: PackageRow;
  solo: PackageRow;
  price: number; // for two
  perPerson: number; // per person per session
  twoSolo: number; // two separate solo packages
  save: number;
  savePct: number;
}

export function coupleRows(active: boolean): CoupleRow[] {
  return COUPLE.map((c) => {
    const solo = SOLO.find((s) => s.sessions === c.sessions && s.durationLabel === c.durationLabel);
    if (!solo) throw new Error(`coupleTrainer: no solo package for ${c.key}`);
    const price = pkgPrice(c, active);
    const twoSolo = 2 * pkgPrice(solo, active);
    if (price >= twoSolo) throw new Error(`coupleTrainer: ${c.key} is not cheaper than two solo packages`);
    return {
      couple: c,
      solo,
      price,
      perPerson: Math.round(pkgPerSession(c, active) / 2),
      twoSolo,
      save: twoSolo - price,
      savePct: Math.round(((twoSolo - price) / twoSolo) * 100),
    };
  });
}

export function coupleAbroad(active: boolean) {
  const rows = coupleRows(active);
  const small = rows.reduce((a, b) => (a.couple.sessions < b.couple.sessions ? a : b));
  const large = rows.reduce((a, b) => (a.couple.sessions > b.couple.sessions ? a : b));
  return ['usa', 'uk', 'canada', 'australia', 'uae', 'singapore'].map((slug) => {
    const c = COUNTRIES.find((x) => x.slug === slug)!;
    return {
      country: c,
      start: localPrice(small.price, c),
      perPersonLow: localPrice(large.perPerson, c),
      startSessions: small.couple.sessions,
    };
  });
}

export const HOW_IT_WORKS: { title: string; body: string }[] = [
  {
    title: 'One call, both of you',
    body: 'You share one 60-minute live video session slot. Set the phone or laptop so the coach can see you both, at home or in a gym.',
  },
  {
    title: 'Coached as two people',
    body: 'The coach watches and corrects each of you, and sets weights and reps for each of you, so a beginner and a regular lifter can train in the same session.',
  },
  {
    title: 'Your own diet plans',
    body: 'Each partner gets their own diet plan, with calories and portions set for their body and goal, from the same kitchen.',
  },
  {
    title: 'Different goals are fine',
    body: 'One of you losing fat and the other building muscle is common. Tell the coach both goals at the free consultation and the sessions are planned around them.',
  },
];

export const WHY_TOGETHER: string[] = [
  'A fixed session you both turn up for, so neither of you trains alone',
  'One booking for two people, in your time zone, wherever you live',
  'Shared meals planned once, with each portion set for each person',
  'Costs less than two separate live 1:1 packages',
];

export function coupleFaqs(active: boolean) {
  const rows = coupleRows(active);
  const small = rows.reduce((a, b) => (a.couple.sessions < b.couple.sessions ? a : b));
  const large = rows.reduce((a, b) => (a.couple.sessions > b.couple.sessions ? a : b));
  const lowPct = Math.min(...rows.map((r) => r.savePct));
  const highPct = Math.max(...rows.map((r) => r.savePct));
  const usa = COUNTRIES.find((c) => c.slug === 'usa')!;
  const uk = COUNTRIES.find((c) => c.slug === 'uk')!;
  return [
    {
      question: 'How much does a personal trainer for couples cost?',
      answer: `Live 1-on-1 couple training with Coach Himanshu starts at ${formatINR(small.price)} for ${small.couple.sessions} sessions for two people, and comes down to about ${formatINR(large.perPerson)} per person per session on the ${large.couple.sessions}-session package. That is ${lowPct}–${highPct}% less than two separate live packages.`,
    },
    {
      question: 'How does online couple personal training work?',
      answer: 'You both join one live 60-minute video session. The coach watches and corrects each of you, sets weights and reps for each person, and each partner gets their own diet plan. You can train at home or in a gym, anywhere in the world.',
    },
    {
      question: 'Can we train together if we have different fitness levels or goals?',
      answer: 'Yes. Exercises, weights and reps are set for each of you, so different levels work in one session. If one of you wants to lose fat and the other to build muscle, tell the coach at the free consultation and the plan covers both.',
    },
    {
      question: 'Do we each get a diet plan?',
      answer: 'Yes. Each partner gets their own diet plan, with calories and portions set for their own body and goal. Meals can be shared, with different portions.',
    },
    {
      question: 'How much does couple training cost in the USA or UK?',
      answer: `About ${localPrice(small.price, usa)} (${localPrice(small.price, uk)} in the UK) for ${small.couple.sessions} live sessions for two people, or about ${localPrice(large.perPerson, usa)} (${localPrice(large.perPerson, uk)}) per person per session on the largest package. You pay the same rupee price by international card.`,
    },
    {
      question: 'Is it cheaper to train as a couple than alone?',
      answer: `Per person, yes. The ${small.couple.sessions}-session couple package is ${formatINR(small.price)} for two, against ${formatINR(small.twoSolo)} for two separate solo packages: a saving of ${formatINR(small.save)}.`,
    },
  ];
}
