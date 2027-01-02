/**
 * SINGLE SOURCE OF TRUTH for every plan price and every sale/offer.
 *
 * Change a price or a sale here and it flows to: the homepage plan cards + sale banner,
 * the client dashboard renew modal, /api/plans, checkout (create-order price check and
 * floor), sale bonus days at payment, the /plans catalogue, llms.txt and the SEO pages.
 *
 * The DB `SubscriptionPlan.price` column is kept in line with PLAN_PRICES automatically by
 * the daily reconcile cron (or right away with `npx tsx scripts/sync-plan-prices.ts --apply`).
 * Checkout does NOT wait for that sync: it prices from this file.
 *
 * Pure data + pure functions only — imported by both client and server code.
 */

// ─────────────────────────────────────────────────────────────────────────────
// PLAN PRICES (INR) — keyed by the exact DB plan name.
// ─────────────────────────────────────────────────────────────────────────────

export const PLAN_PRICES = {
  // Personalised coaching (gym)
  'Kickstart Plan': { price: 1499, durationDays: 30 },
  'Consistency Plan': { price: 3499, durationDays: 90 },
  'Strength Plan': { price: 5999, durationDays: 180 },
  'Mastery Plan': { price: 11999, durationDays: 365 },
  // Home & rehab
  'Home Workout': { price: 2999, durationDays: 90 },
  'Rehabilitation Plan': { price: 4499, durationDays: 90 },
  // Couple
  'Couple Strength': { price: 9999, durationDays: 180 },
  'Couple Mastery': { price: 19999, durationDays: 365 },
  'Couple Home Workout Plan': { price: 4999, durationDays: 90 },
  'Couple Rehabilitation Plan': { price: 6999, durationDays: 90 },
  // Elite live 1:1
  'Elite 1:1 - 1 Month (12 Sessions)': { price: 11999, durationDays: 30 },
  'Elite 1:1 - 1 Month (24 Sessions)': { price: 19999, durationDays: 30 },
  'Elite 1:1 - 3 Months (36 Sessions)': { price: 28999, durationDays: 90 },
  'Elite 1:1 - 3 Months (72 Sessions)': { price: 44999, durationDays: 90 },
  // Elite live 1:1 couple
  'Elite 1:1 Couple - 1 Month (12 Sessions)': { price: 19999, durationDays: 30 },
  'Elite 1:1 Couple - 1 Month (24 Sessions)': { price: 29999, durationDays: 30 },
  'Elite 1:1 Couple - 3 Months (36 Sessions)': { price: 41999, durationDays: 90 },
  'Elite 1:1 Couple - 3 Months (72 Sessions)': { price: 64999, durationDays: 90 },
} as const satisfies Record<string, { price: number; durationDays: number }>;

export type PlanName = keyof typeof PLAN_PRICES;

/**
 * Published per-session price (INR) of each live 1:1 package, at the regular price.
 * These are the owner's published figures; keep them in step with PLAN_PRICES above.
 */
export const PER_SESSION_PRICES: Partial<Record<PlanName, number>> = {
  'Elite 1:1 - 1 Month (12 Sessions)': 1000,
  'Elite 1:1 - 1 Month (24 Sessions)': 833,
  'Elite 1:1 - 3 Months (36 Sessions)': 805,
  'Elite 1:1 - 3 Months (72 Sessions)': 625,
  'Elite 1:1 Couple - 1 Month (12 Sessions)': 1667,
  'Elite 1:1 Couple - 1 Month (24 Sessions)': 1250,
  'Elite 1:1 Couple - 3 Months (36 Sessions)': 1167,
  'Elite 1:1 Couple - 3 Months (72 Sessions)': 903,
};

// ─────────────────────────────────────────────────────────────────────────────
// SALES / OFFERS
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Master on/off switch for ALL plan offers (sale banner, strikethrough "% OFF" pricing,
 * "+N days free" badges, checkout bonus days). `false` turns every offer off site-wide.
 */
export const SALES_ENABLED = true;

/** % off (or bonus days) per plan type. Missing entries mean 0. */
export interface PlanTable {
  /** Elite 1:1 plans (incl. couple), keyed by session count. */
  eliteSessions?: Partial<Record<12 | 24 | 36 | 72, number>>;
  /** Time-based plans (gym, home, rehab, couple), keyed by length in months. */
  months?: Partial<Record<1 | 3 | 6 | 12, number>>;
  /** Overrides `months` for couple time-based plans. */
  coupleMonths?: Partial<Record<1 | 3 | 6 | 12, number>>;
}

export type SaleTheme = 'environment' | 'yoga' | 'health' | 'independence' | 'festive' | 'elite' | 'anniversary';

export interface LoyaltyRule {
  /** Plan being bought. */
  to: PlanName;
  /** Client's latest earlier plan in the same family must be one of these. */
  from: PlanName[];
  /** Exact price (INR); replaces the sale price. */
  price: number;
}

export interface LoyaltyOffer {
  /** Only plans bought before this IST date (YYYY-MM-DD) count. */
  boughtBefore: string;
  rules: LoyaltyRule[];
}

export interface SaleDefinition {
  theme: SaleTheme;
  /** Inclusive date ranges. month is 1–12 (human). A range may not cross a month end; use two ranges. */
  windows: { month: number; from: number; to: number }[];
  /**
   * Runs every day until switched off (windows ignored). Dated sales listed before it in
   * SALES still win on their own dates.
   */
  alwaysOn?: boolean;
  /** First day (YYYY-MM-DD, local date) the sale may run; nothing before it. */
  startsOn?: string;
  /** Last day (YYYY-MM-DD, local date) the sale may run, so dated windows don't repeat next year. */
  endsOn?: string;
  title: string;
  subtitle: string;
  /** Shown as "Sale ends …". Omit for an always-on offer. */
  endDate?: string;
  description: string;
  /** Chips shown on the sale banner. */
  offers: { label: string; off: string }[];
  /** Heading above the offer chips (default "DISCOUNTS ON ALL PLANS"). */
  offersHeading?: string;
  /** Tags under the banner description (default: every plan type). */
  highlights?: string[];
  /** Automatic strikethrough discount. Omit for coupon-only sales. */
  discounts?: PlanTable;
  /**
   * Exact sale price (INR) per plan. Overrides `discounts` for the plans listed; shown as a
   * strikethrough of the PLAN_PRICES price, and accepted by checkout.
   */
  salePrices?: Partial<Record<PlanName, number>>;
  /** Free days added to the plan at payment (evaluated in IST on the server). */
  bonusDays?: PlanTable;
  /** Coupon-only (spin wheel) sale: no automatic discount. */
  couponOnly?: boolean;
  /** Promo codes are refused while this sale runs, except codes the coach marked "Works during sales". */
  noCoupons?: boolean;
  /** Extra reward for existing clients (checked server-side in lib/loyalty.ts). */
  loyalty?: LoyaltyOffer;
  /** Awareness days shown on the banner (July). */
  healthDays?: { date: number; name: string }[];
}

const JUNE_JULY_DISCOUNTS: PlanTable = {
  eliteSessions: { 12: 10, 24: 10, 36: 20, 72: 20 },
  months: { 1: 5, 3: 10, 6: 10, 12: 12 },
};

const JUNE_JULY_OFFERS = [
  { label: '3M Gym Plan', off: '10% OFF' },
  { label: '3M Home Plan', off: '10% OFF' },
  { label: '3M Rehab Plan', off: '10% OFF' },
  { label: '6M Gym Plan', off: '10% OFF' },
  { label: '12M Gym Plan', off: '12% OFF' },
  { label: '12 Sessions', off: '10% OFF' },
  { label: '24 Sessions', off: '10% OFF' },
  { label: '36 Sessions', off: '20% OFF' },
  { label: '72 Sessions', off: '20% OFF' },
];

const JUNE_DESCRIPTION =
  'Start your fitness journey this June with exclusive discounts on all plans. Transform yourself physically and mentally — the best time to begin is now.';

/** Standing live 1:1 offer prices (see the 'elite' sale below). */
const ELITE_OFFER_PRICES = {
  'Elite 1:1 - 1 Month (12 Sessions)': 9999,
  'Elite 1:1 - 1 Month (24 Sessions)': 16999,
  'Elite 1:1 - 3 Months (36 Sessions)': 24999,
  'Elite 1:1 - 3 Months (72 Sessions)': 37999,
  'Elite 1:1 Couple - 1 Month (12 Sessions)': 16999,
  'Elite 1:1 Couple - 1 Month (24 Sessions)': 24999,
  'Elite 1:1 Couple - 3 Months (36 Sessions)': 34999,
  'Elite 1:1 Couple - 3 Months (72 Sessions)': 54999,
} satisfies Partial<Record<PlanName, number>>;

/** Anniversary Fitness Fest (20 Dec 2026 – 5 Jan 2027): the owner's published sale prices. */
const ANNIVERSARY_PRICES = {
  'Kickstart Plan': 1349,
  'Consistency Plan': 2974,
  'Strength Plan': 4799,
  'Mastery Plan': 8999,
  'Home Workout': 2549,
  'Rehabilitation Plan': 3824,
  'Couple Strength': 7999,
  'Couple Mastery': 14999,
  'Couple Home Workout Plan': 4249,
  'Couple Rehabilitation Plan': 5949,
  'Elite 1:1 - 1 Month (12 Sessions)': 10199,
  'Elite 1:1 - 1 Month (24 Sessions)': 16999,
  'Elite 1:1 - 3 Months (36 Sessions)': 21749,
  'Elite 1:1 - 3 Months (72 Sessions)': 33749,
  'Elite 1:1 Couple - 1 Month (12 Sessions)': 16999,
  'Elite 1:1 Couple - 1 Month (24 Sessions)': 25499,
  'Elite 1:1 Couple - 3 Months (36 Sessions)': 31499,
  'Elite 1:1 Couple - 3 Months (72 Sessions)': 48749,
} satisfies Record<PlanName, number>;

const LIVE_SOLO: PlanName[] = [
  'Elite 1:1 - 1 Month (12 Sessions)',
  'Elite 1:1 - 1 Month (24 Sessions)',
  'Elite 1:1 - 3 Months (36 Sessions)',
  'Elite 1:1 - 3 Months (72 Sessions)',
];
const LIVE_COUPLE: PlanName[] = [
  'Elite 1:1 Couple - 1 Month (12 Sessions)',
  'Elite 1:1 Couple - 1 Month (24 Sessions)',
  'Elite 1:1 Couple - 3 Months (36 Sessions)',
  'Elite 1:1 Couple - 3 Months (72 Sessions)',
];

/** Owner's published loyalty prices. Routes not listed here get the normal sale price. */
const ANNIVERSARY_LOYALTY: LoyaltyOffer = {
  boughtBefore: '2026-12-20',
  rules: [
    // Gym upgrades
    { to: 'Consistency Plan', from: ['Kickstart Plan'], price: 2825 },
    { to: 'Strength Plan', from: ['Consistency Plan'], price: 4319 },
    { to: 'Mastery Plan', from: ['Strength Plan'], price: 7649 },
    { to: 'Couple Mastery', from: ['Couple Strength'], price: 12749 },
    // Gym renewals (same length)
    { to: 'Consistency Plan', from: ['Consistency Plan'], price: 2825 },
    { to: 'Strength Plan', from: ['Strength Plan'], price: 4559 },
    { to: 'Couple Strength', from: ['Couple Strength'], price: 7599 },
    { to: 'Mastery Plan', from: ['Mastery Plan'], price: 8549 },
    { to: 'Couple Mastery', from: ['Couple Mastery'], price: 14249 },
    // Home & rehab renewals
    { to: 'Home Workout', from: ['Home Workout'], price: 2422 },
    { to: 'Couple Home Workout Plan', from: ['Couple Home Workout Plan'], price: 4037 },
    { to: 'Rehabilitation Plan', from: ['Rehabilitation Plan'], price: 3633 },
    { to: 'Couple Rehabilitation Plan', from: ['Couple Rehabilitation Plan'], price: 5652 },
    // Live 1:1: one month to 36/72, or renewing 36/72
    { to: 'Elite 1:1 - 3 Months (36 Sessions)', from: LIVE_SOLO, price: 19574 },
    { to: 'Elite 1:1 - 3 Months (72 Sessions)', from: LIVE_SOLO, price: 30374 },
    { to: 'Elite 1:1 Couple - 3 Months (36 Sessions)', from: LIVE_COUPLE, price: 28349 },
    { to: 'Elite 1:1 Couple - 3 Months (72 Sessions)', from: LIVE_COUPLE, price: 43874 },
  ],
};

export const SALES: SaleDefinition[] = [
  {
    theme: 'anniversary',
    windows: [
      { month: 12, from: 20, to: 31 },
      { month: 1, from: 1, to: 5 },
    ],
    startsOn: '2026-12-20',
    endsOn: '2027-01-05',
    title: 'THE ANNIVERSARY FITNESS FEST',
    subtitle: 'Valid 20 Dec - 5 Jan',
    endDate: 'January 5, 2027',
    description: 'Our birthday. Your gift. Every plan is on sale, and clients who have trained with us before get an extra reward.',
    offers: [
      { label: '1 month', off: '10% OFF' },
      { label: '3 months', off: '15% OFF' },
      { label: '6 months', off: '20% OFF' },
      { label: '12 months', off: '25% OFF' },
      { label: '12 & 24 sessions', off: '15% OFF' },
      { label: '36 & 72 sessions', off: '25% OFF' },
    ],
    salePrices: ANNIVERSARY_PRICES,
    noCoupons: true,
    loyalty: ANNIVERSARY_LOYALTY,
  },
  {
    theme: 'environment',
    windows: [{ month: 6, from: 1, to: 7 }],
    title: 'WORLD ENVIRONMENT DAY SALE',
    subtitle: 'Valid June 1 - 7 Only',
    endDate: 'June 7, 2026',
    description: JUNE_DESCRIPTION,
    offers: JUNE_JULY_OFFERS,
    discounts: JUNE_JULY_DISCOUNTS,
  },
  {
    theme: 'yoga',
    windows: [{ month: 6, from: 21, to: 30 }],
    title: "WORLD YOGA DAY & FATHER'S DAY SALE",
    subtitle: 'Valid June 21 - 30 Only',
    endDate: 'June 30, 2026',
    description: JUNE_DESCRIPTION,
    offers: JUNE_JULY_OFFERS,
    discounts: JUNE_JULY_DISCOUNTS,
  },
  {
    theme: 'health',
    windows: [{ month: 7, from: 10, to: 31 }],
    title: 'HEALTH REVOLUTION SALE',
    subtitle: 'Valid July 10 - 31 Only',
    endDate: 'July 31, 2026',
    description:
      '22 Days. 5 Global Health Awareness Days. One Mission: Help more people become healthier. Transform your body and mind with exclusive discounts on every plan.',
    offers: JUNE_JULY_OFFERS,
    discounts: JUNE_JULY_DISCOUNTS,
    bonusDays: { eliteSessions: { 24: 3, 72: 7 }, months: { 6: 5, 12: 10 } },
    healthDays: [
      { date: 11, name: 'World Population Day' },
      { date: 21, name: 'National Junk Food Day' },
      { date: 22, name: 'World Brain Day' },
      { date: 24, name: 'International Self-Care Day' },
      { date: 28, name: 'World Hepatitis Day' },
    ],
  },
  {
    theme: 'independence',
    windows: [{ month: 8, from: 9, to: 20 }], // sale is Aug 10–20; live from Aug 9
    title: 'AZAADI FITNESS SALE',
    subtitle: 'Independence Day Special · Aug 10 - 20',
    endDate: 'August 20, 2026',
    description:
      'Celebrate your freedom to get fit. Spin the tricolour wheel and unlock a one-time coupon — win up to 50% OFF any Gym, Home, Rehab or 1:1 plan.',
    offers: [],
    couponOnly: true,
  },
  {
    theme: 'festive',
    windows: [
      { month: 10, from: 20, to: 31 },
      { month: 11, from: 1, to: 10 },
    ],
    title: 'VICTORY TO LIGHT SALE',
    subtitle: 'Valid Oct 20 - Nov 10 Only',
    endDate: 'November 10, 2026',
    description: 'This Dussehra, defeat the excuses. This Diwali, light up your health.',
    offers: [
      { label: '1M & 3M Gym', off: '10% OFF' },
      { label: '6M Gym Plan', off: '20% OFF' },
      { label: '12M Gym & Couple', off: '25% OFF' },
      { label: '3M Home & Rehab', off: '10% OFF' },
      { label: 'Couple Home & Rehab', off: '20% OFF' },
      { label: '12 Sessions', off: '5% OFF' },
      { label: '24 Sessions', off: '10% OFF' },
      { label: '36 Sessions', off: '15% OFF' },
      { label: '72 Sessions', off: '20% OFF' },
    ],
    discounts: {
      eliteSessions: { 12: 5, 24: 10, 36: 15, 72: 20 },
      months: { 1: 10, 3: 10, 6: 20, 12: 25 },
      coupleMonths: { 3: 20 },
    },
  },
  // Standing live 1:1 offer. Keep it LAST so a dated sale above takes over on its own dates.
  // Paused by the owner on 7 Dec 2026; switches itself on from 22 Dec 2026 (startsOn) and then
  // runs until removed. Set alwaysOn: false to switch it off.
  {
    theme: 'elite',
    windows: [],
    alwaysOn: true,
    startsOn: '2026-12-22',
    title: 'LIVE 1:1 TRAINING OFFER',
    subtitle: 'Special prices on every live 1-on-1 package',
    description:
      'Train live, one-on-one with Coach Himanshu: real-time form correction, a personalised diet plan and 60-minute sessions, for individuals and couples.',
    offersHeading: 'LIVE 1:1 OFFER PRICES',
    highlights: ['Live 1:1 Video Sessions', 'Couple Training', 'Real-time Form Correction', 'Personalised Diet Plan', '60 Min Sessions', 'Beginner Friendly'],
    salePrices: ELITE_OFFER_PRICES,
    offers: Object.entries(ELITE_OFFER_PRICES).map(([name, price]) => ({
      label: `${name.includes('Couple') ? 'Couple · ' : ''}${name.match(/(\d+) Sessions/)![1]} Sessions`,
      off: formatINR(price),
    })),
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Helpers (no data below this line)
// ─────────────────────────────────────────────────────────────────────────────

/** Canonical price for a DB plan name, or undefined for plans not listed above (legacy). */
export function getPlanPrice(name: string): number | undefined {
  return (PLAN_PRICES as Record<string, { price: number }>)[name]?.price;
}

/** Price for a known plan name (compile-time checked). */
export function planPrice(name: PlanName): number {
  return PLAN_PRICES[name].price;
}

/** Published per-session price of a live 1:1 package (regular price), or undefined. */
export function perSessionPrice(name: string): number | undefined {
  const published = (PER_SESSION_PRICES as Record<string, number>)[name];
  if (published != null) return published;
  const sessions = Number(name.match(/(\d+)\s*Sessions?/i)?.[1]);
  const price = getPlanPrice(name);
  return sessions && price ? Math.round(price / sessions) : undefined;
}

/**
 * Per-session price for a live 1:1 package given its price and session count (for catalogue
 * rows that carry a display name rather than the DB name): the published figure when the
 * package is in PER_SESSION_PRICES, else price ÷ sessions.
 */
export function perSessionAt(price: number, sessions: number): number {
  const hit = Object.entries(PER_SESSION_PRICES).find(
    ([n]) => getPlanPrice(n) === price && n.includes(`(${sessions} Sessions)`)
  );
  return hit?.[1] ?? price / sessions;
}

/** ₹1,499 style label. */
export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

/** ₹ label for a known plan name. */
export function planPriceLabel(name: PlanName): string {
  return formatINR(planPrice(name));
}

/** Price after a % discount, rounded to the rupee (the same rounding checkout uses). */
export function applyPercent(price: number, percent: number): number {
  return percent ? Math.round(price * (1 - percent / 100)) : price;
}

/** Cheapest plan of all — the "from ₹X" figure. */
export const LOWEST_PLAN_PRICE = Math.min(...Object.values(PLAN_PRICES).map((p) => p.price));

/** Cheapest Elite live 1:1 plan — the "1:1 from ₹X" figure. */
export const LOWEST_ELITE_PRICE = Math.min(
  ...Object.entries(PLAN_PRICES)
    .filter(([n]) => n.startsWith('Elite'))
    .map(([, p]) => p.price)
);

function inWindow(sale: SaleDefinition, year: number, month0: number, day: number): boolean {
  if (sale.startsOn) {
    const ymd = `${year}-${String(month0 + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    if (ymd < sale.startsOn) return false;
    if (sale.endsOn && ymd > sale.endsOn) return false;
  }
  if (sale.alwaysOn) return true;
  return sale.windows.some((w) => w.month - 1 === month0 && day >= w.from && day <= w.to);
}

/**
 * The sale running on `now`'s LOCAL calendar date (browser = visitor's date), or null.
 * On the server (UTC) it uses the India date, so prerendered HTML matches what visitors see.
 */
export function getActiveSale(now: Date = new Date()): SaleDefinition | null {
  if (!SALES_ENABLED) return null;
  if (typeof window === 'undefined') return getSaleIST(now);
  return SALES.find((s) => inWindow(s, now.getFullYear(), now.getMonth(), now.getDate())) ?? null;
}

/** Sale for a fixed UTC offset (server side), or null. */
function saleAtOffset(now: Date, offsetHours: number): SaleDefinition | null {
  if (!SALES_ENABLED) return null;
  const local = new Date(now.getTime() + offsetHours * 60 * 60 * 1000);
  return SALES.find((s) => inWindow(s, local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate())) ?? null;
}

/** The sale running on the India (IST) date, or null. */
export function getSaleIST(now: Date = new Date()): SaleDefinition | null {
  return saleAtOffset(now, 5.5);
}

/** Server: sales a browser anywhere (UTC-12 … UTC+14) could be showing right now. */
export function salesAnywhere(now: Date = new Date()): SaleDefinition[] {
  return [-12, 0, 14].map((h) => saleAtOffset(now, h)).filter((s): s is SaleDefinition => !!s);
}

/** Plans of one kind (gym / home / rehab / live, solo or couple): loyalty never crosses families. */
function planFamily(name: string): string {
  const n = name.toLowerCase();
  const kind = n.includes('elite') ? 'live' : n.includes('home') ? 'home' : n.includes('rehab') ? 'rehab' : 'gym';
  return `${kind}:${n.includes('couple') ? 'couple' : 'solo'}`;
}

/**
 * Loyalty prices for a client, keyed by plan name. `boughtPlans` = names of the plans they bought
 * before the cut-off, NEWEST FIRST: the latest plan in each family decides upgrade vs renewal.
 */
export function loyaltyPricesFor(loyalty: LoyaltyOffer, boughtPlans: string[]): Record<string, number> {
  const latest = new Map<string, string>();
  for (const name of boughtPlans) {
    if (!latest.has(planFamily(name))) latest.set(planFamily(name), name);
  }
  const prices: Record<string, number> = {};
  for (const rule of loyalty.rules) {
    const held = latest.get(planFamily(rule.to));
    if (held && (rule.from as string[]).includes(held)) prices[rule.to] = rule.price;
  }
  return prices;
}

function lookup(table: PlanTable | undefined, planName: string, durationDays?: number): number {
  if (!table) return 0;
  const name = planName.toLowerCase();
  if (name.includes('elite') || name.includes('1:1')) {
    const m = name.match(/(\d+)\s*sessions?/);
    const sessions = m ? Number(m[1]) : 0;
    return (table.eliteSessions as Record<number, number> | undefined)?.[sessions] ?? 0;
  }
  const days =
    durationDays ?? (PLAN_PRICES as Record<string, { durationDays: number }>)[planName]?.durationDays ?? 0;
  if (!days) return 0;
  const months = days <= 45 ? 1 : days <= 120 ? 3 : days <= 240 ? 6 : 12;
  const couple = name.includes('couple');
  const override = couple ? (table.coupleMonths as Record<number, number> | undefined)?.[months] : undefined;
  return override ?? (table.months as Record<number, number> | undefined)?.[months] ?? 0;
}

/** Automatic % off a plan gets in a given sale. */
export function salePercentFor(sale: SaleDefinition | null, planName: string, durationDays?: number): number {
  if (!sale || sale.couponOnly) return 0;
  const fixed = fixedSalePercent(sale, planName);
  if (fixed != null) return fixed;
  return lookup(sale.discounts, planName, durationDays);
}

/**
 * A fixed sale price expressed as the exact (unrounded) % off the plan price, so that
 * applyPercent(price, %) gives back the sale price to the rupee everywhere (cards, renew
 * modal, checkout floor). Round it only for display ("17% OFF").
 */
function fixedSalePercent(sale: SaleDefinition, planName: string): number | undefined {
  const fixed = (sale.salePrices as Record<string, number> | undefined)?.[planName];
  const price = getPlanPrice(planName);
  if (fixed == null || !price || fixed >= price) return undefined;
  return (1 - fixed / price) * 100;
}

/** Biggest automatic % in a sale — the "up to X% off" figure. */
export function maxSalePercent(sale: SaleDefinition | null): number {
  if (!sale || sale.couponOnly) return 0;
  const { eliteSessions = {}, months = {}, coupleMonths = {} } = sale.discounts ?? {};
  const fixed = Object.keys(sale.salePrices ?? {}).map((n) => fixedSalePercent(sale, n) ?? 0);
  return Math.round(
    Math.max(0, ...Object.values(eliteSessions), ...Object.values(months), ...Object.values(coupleMonths), ...fixed)
  );
}

/** Free bonus days a plan gets in a given sale. */
export function saleBonusDaysFor(sale: SaleDefinition | null, planName: string, durationDays?: number): number {
  if (!sale) return 0;
  return lookup(sale.bonusDays, planName, durationDays);
}

/** % off a plan right now, by the visitor's local date (client-side display). */
export function getSalePercent(planName: string, durationDays?: number, now: Date = new Date()): number {
  return salePercentFor(getActiveSale(now), planName, durationDays);
}

/** Current sale price of a plan by the visitor's local date. */
export function getSalePrice(planName: string, now: Date = new Date()): number | undefined {
  const price = getPlanPrice(planName);
  return price == null ? undefined : applyPercent(price, getSalePercent(planName, undefined, now));
}

/**
 * Server: the largest % a browser anywhere (UTC-12 … UTC+14) could legitimately be showing
 * for this plan right now. create-order uses it as the price floor.
 */
export function maxSalePercentAnywhere(planName: string, durationDays?: number, now: Date = new Date()): number {
  return Math.max(...[-12, 0, 14].map((h) => salePercentFor(saleAtOffset(now, h), planName, durationDays)));
}

/** Server: bonus days granted at payment, by the India (IST) date. */
export function getSaleBonusDaysIST(planName: string, durationDays?: number, now: Date = new Date()): number {
  return saleBonusDaysFor(saleAtOffset(now, 5.5), planName, durationDays);
}
