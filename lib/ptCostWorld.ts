// Data for /online-personal-trainer-cost — "how much does an online personal trainer
// cost" for people outside India (USA, UK, Canada, Australia, Gulf, Singapore...).
//
// Every number is computed: package prices from lib/pricing.ts via lib/newYearPT.ts
// (PACKAGES, offer-aware), local currency from lib/countries.ts (localPrice, FX_AS_OF).
// The page deliberately quotes NO third-party local trainer rates: we could not verify
// them first-hand, so readers compare against the quote they get locally instead.

import { COUNTRIES, localPrice, type CountryData } from '@/lib/countries';
import { formatINR, LOWEST_ELITE_PRICE } from '@/lib/pricing';
import { COUPLE, SOLO, type PackageRow } from '@/lib/newYearPT';

export const PTCOST_URL = 'https://coachhimanshu.com/online-personal-trainer-cost';
export const PTCOST_UPDATED = '2026-12-13';

/** Price actually charged today for a package (offer price when the offer is on). */
export function pkgPrice(r: PackageRow, active: boolean): number {
  return active && r.offerPrice ? r.offerPrice : r.price;
}
export function pkgPerSession(r: PackageRow, active: boolean): number {
  return active && r.offerPerSession ? r.offerPerSession : r.perSession;
}

const SMALLEST = SOLO.reduce((a, b) => (a.sessions < b.sessions ? a : b));
const LARGEST = SOLO.reduce((a, b) => (a.sessions > b.sessions ? a : b));
const COUPLE_LARGEST = COUPLE.reduce((a, b) => (a.sessions > b.sessions ? a : b));
export { SMALLEST, LARGEST, COUPLE_LARGEST };

if (SMALLEST.price !== LOWEST_ELITE_PRICE) {
  throw new Error('ptCostWorld: smallest solo package does not match LOWEST_ELITE_PRICE');
}

/** Countries shown first (largest search demand for English-language PT); the rest follow in COUNTRIES order. */
const FEATURED = ['usa', 'uk', 'canada', 'australia', 'uae', 'singapore'];
export const COST_COUNTRIES: CountryData[] = [
  ...FEATURED.map((s) => COUNTRIES.find((c) => c.slug === s)!),
  ...COUNTRIES.filter((c) => !FEATURED.includes(c.slug)),
];

export interface CountryCostRow {
  country: CountryData;
  start: string; // smallest package total
  perSessionHigh: string; // per session on the smallest package
  perSessionLow: string; // per session on the largest package
  couplePerPerson: string; // per person per session, largest couple package
}

export function countryCostRows(active: boolean): CountryCostRow[] {
  return COST_COUNTRIES.map((c) => ({
    country: c,
    start: localPrice(pkgPrice(SMALLEST, active), c),
    perSessionHigh: localPrice(pkgPerSession(SMALLEST, active), c),
    perSessionLow: localPrice(pkgPerSession(LARGEST, active), c),
    couplePerPerson: localPrice(Math.round(pkgPerSession(COUPLE_LARGEST, active) / 2), c),
  }));
}

export const INCLUDED: string[] = [
  'A 60-minute live video session, one-on-one, with the coach watching and correcting every set',
  'A personalised Indian diet plan, adjusted to what your local shops sell',
  'WhatsApp support between sessions',
  'Your programme adjusted as you progress',
  'Sessions booked in your own time zone; train at home, in a gym or in a hotel room',
];

/** What to ask any trainer (local or online) so two quotes can be compared fairly. */
export const COMPARE_CHECKLIST: { q: string; why: string }[] = [
  { q: 'How long is a session?', why: 'A 30- or 45-minute session at the same price is a higher hourly rate. Compare per 60 minutes.' },
  { q: 'Is a diet plan included, or extra?', why: 'Some trainers charge separately for nutrition. Every live 1:1 package here includes one.' },
  { q: 'What happens between sessions?', why: 'Ask whether you can message the trainer during the week, and how quickly they reply.' },
  { q: 'What does travel cost you?', why: 'Count the commute and parking for each in-person session, three times a week.' },
  { q: 'What if you travel or move?', why: 'An online coach comes with you; a local trainer usually does not.' },
];

export function costFaqs(active: boolean) {
  const usa = COUNTRIES.find((c) => c.slug === 'usa')!;
  const uk = COUNTRIES.find((c) => c.slug === 'uk')!;
  const can = COUNTRIES.find((c) => c.slug === 'canada')!;
  const aus = COUNTRIES.find((c) => c.slug === 'australia')!;
  const uae = COUNTRIES.find((c) => c.slug === 'uae')!;
  const per = (r: PackageRow, c: CountryData) => localPrice(pkgPerSession(r, active), c);
  const tot = (r: PackageRow, c: CountryData) => localPrice(pkgPrice(r, active), c);
  return [
    {
      question: 'How much does an online personal trainer cost in the USA?',
      answer: `Live 1-on-1 online personal training with Coach Himanshu costs about ${per(LARGEST, usa)} to ${per(SMALLEST, usa)} per 60-minute session in the USA, depending on the package. The smallest package is ${SMALLEST.sessions} sessions for about ${tot(SMALLEST, usa)}; the largest is ${LARGEST.sessions} sessions for about ${tot(LARGEST, usa)}. A personalised diet plan and WhatsApp support are included.`,
    },
    {
      question: 'How much does an online personal trainer cost in the UK?',
      answer: `About ${per(LARGEST, uk)} to ${per(SMALLEST, uk)} per 60-minute live session, or ${tot(SMALLEST, uk)} for ${SMALLEST.sessions} sessions. Sessions are usually your evening or early morning, and the diet plan works with UK supermarket food.`,
    },
    {
      question: 'How much does online personal training cost in Canada and Australia?',
      answer: `In Canada about ${per(LARGEST, can)} to ${per(SMALLEST, can)} a session (${tot(SMALLEST, can)} for ${SMALLEST.sessions} sessions). In Australia about ${per(LARGEST, aus)} to ${per(SMALLEST, aus)} a session (${tot(SMALLEST, aus)} for ${SMALLEST.sessions} sessions).`,
    },
    {
      question: 'How much does a personal trainer cost in Dubai and the Gulf online?',
      answer: `In the UAE about ${per(LARGEST, uae)} to ${per(SMALLEST, uae)} a session, or ${tot(SMALLEST, uae)} for ${SMALLEST.sessions} sessions. The Gulf is only 1.5 to 2.5 hours behind India, so evening sessions line up easily.`,
    },
    {
      question: 'Is there a different price for people living outside India?',
      answer: `No. Everyone pays the same rupee price: live 1:1 packages start at ${formatINR(pkgPrice(SMALLEST, active))}. International Visa and Mastercard cards are accepted through Cashfree Payments; your bank converts the amount at its own rate, so local prices on this page are approximate.`,
    },
    {
      question: 'What is the cheapest way to get a live personal trainer online?',
      answer: `Buy more sessions at once or train as a couple. The ${LARGEST.sessions}-session package brings the price down to ${formatINR(pkgPerSession(LARGEST, active))} a session, and the ${COUPLE_LARGEST.sessions}-session couple package works out to about ${formatINR(Math.round(pkgPerSession(COUPLE_LARGEST, active) / 2))} per person per session.`,
    },
  ];
}
