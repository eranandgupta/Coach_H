// Ramadan fitness plan (/ramadan-fitness-plan).
//
// Every calorie figure is computed from lib/foods.ts, the same way lib/partyGuide.ts works.
// Iftar times are computed, not typed: sunset for each city on the first and last expected day
// of Ramadan, from the NOAA solar-position equations, converted with the city's IANA time zone.
// The page tells readers to follow their local mosque timetable, since iftar is called at
// maghrib and local practice differs by a few minutes.
//
// Build-time checks: every food slug must exist, every swap must be genuinely lighter, every
// sunset must fall in a plausible evening window, and the Ramadan dates must be in order.

import { getFoodBySlug, type FoodItem } from './foods';
import { WALK_KCAL_PER_MIN } from './diwaliGuide';
import { getCountryBySlug } from './countries';
import { getGlobalCity, globalCityUrl } from './globalCities';

export const RAMADAN_URL = 'https://coachhimanshu.com/ramadan-fitness-plan';
export const RAMADAN_UPDATED = '2026-12-09';
export const RAMADAN_UPDATED_LABEL = '9 December 2026';

// ── Dates ────────────────────────────────────────────────────────────────────
// Expected dates from astronomical calculation; the real start depends on the moon sighting
// and can differ by a day between countries. Sources checked 2026-12-09: Gulf News, The National
// and Khaleej Times (UAE Astronomy Centre) all give 8 February 2027; Eid al-Fitr 9 or 10 March.

interface RamadanDates { year: number; start: string; last: string; eid: string; startLabel: string; eidLabel: string }

const RAMADAN_DATES: RamadanDates[] = [
  { year: 2027, start: '2027-02-08', last: '2027-03-09', eid: '2027-03-09', startLabel: '8 February 2027', eidLabel: '9 or 10 March 2027' },
  { year: 2028, start: '2028-01-28', last: '2028-02-25', eid: '2028-02-26', startLabel: '28 January 2028', eidLabel: '26 or 27 February 2028' },
];
for (const d of RAMADAN_DATES) {
  if (!(d.start < d.last && d.last <= d.eid)) throw new Error(`ramadanFitness: dates out of order for ${d.year}`);
}

/** The next Ramadan that has not ended yet at build time (falls back to the last one listed). */
export const RAMADAN: RamadanDates =
  RAMADAN_DATES.find((d) => new Date(`${d.eid}T00:00:00Z`).getTime() >= Date.now()) ?? RAMADAN_DATES[RAMADAN_DATES.length - 1];

// ── Sunset (NOAA general solar position equations) ───────────────────────────

const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;

/** Sunrise and sunset in UTC minutes after midnight on `isoDate`, for latitude/longitude in degrees. */
function sunTimesUtc(isoDate: string, lat: number, lon: number): { rise: number; set: number } {
  const d = new Date(`${isoDate}T12:00:00Z`);
  const start = Date.UTC(d.getUTCFullYear(), 0, 1);
  const n = Math.floor((d.getTime() - start) / 86400000) + 1;
  const days = d.getUTCFullYear() % 4 === 0 ? 366 : 365;
  const g = ((2 * Math.PI) / days) * (n - 1);
  const eqtime =
    229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const decl =
    0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) +
    0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  const ha = deg(
    Math.acos(Math.cos(rad(90.833)) / (Math.cos(rad(lat)) * Math.cos(decl)) - Math.tan(rad(lat)) * Math.tan(decl)),
  );
  return { rise: 720 - 4 * (lon + ha) - eqtime, set: 720 - 4 * (lon - ha) - eqtime };
}

function offsetMinutes(timeZone: string, at: Date): number {
  const name =
    new Intl.DateTimeFormat('en', { timeZone, timeZoneName: 'longOffset' }).formatToParts(at).find((p) => p.type === 'timeZoneName')
      ?.value ?? 'GMT';
  const m = name.match(/GMT([+-])(\d{2}):(\d{2})/);
  if (!m) return 0;
  const mins = Number(m[2]) * 60 + Number(m[3]);
  return m[1] === '-' ? -mins : mins;
}

const IST = 330;

/** 1093 → "6:13 pm". Wraps past midnight. */
export function clock(minutes: number): string {
  const t = ((Math.round(minutes) % 1440) + 1440) % 1440;
  const h24 = Math.floor(t / 60);
  const m = t % 60;
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${h24 < 12 ? 'am' : 'pm'}`;
}

/** True when a time of day (minutes) is between 11 pm and 6 am. */
const isNight = (minutes: number) => {
  const t = ((minutes % 1440) + 1440) % 1440;
  return t >= 23 * 60 || t < 6 * 60;
};

interface CityGeo { name: string; country: string; lat: number; lon: number; timeZone: string; href?: string }

// Global cities link to their /online-fitness-coach page; Indian cities to /fitness-coach/[city].
const CITY_GEO: CityGeo[] = [
  { name: 'Dubai', country: 'uae', lat: 25.2048, lon: 55.2708, timeZone: 'Asia/Dubai' },
  { name: 'Abu Dhabi', country: 'uae', lat: 24.4539, lon: 54.3773, timeZone: 'Asia/Dubai' },
  { name: 'Riyadh', country: 'saudi-arabia', lat: 24.7136, lon: 46.6753, timeZone: 'Asia/Riyadh' },
  { name: 'Jeddah', country: 'saudi-arabia', lat: 21.4858, lon: 39.1925, timeZone: 'Asia/Riyadh' },
  { name: 'Doha', country: 'qatar', lat: 25.2854, lon: 51.531, timeZone: 'Asia/Qatar' },
  { name: 'Kuwait City', country: 'kuwait', lat: 29.3759, lon: 47.9774, timeZone: 'Asia/Kuwait' },
  { name: 'Muscat', country: 'oman', lat: 23.588, lon: 58.3829, timeZone: 'Asia/Muscat' },
  { name: 'Manama', country: 'bahrain', lat: 26.2285, lon: 50.586, timeZone: 'Asia/Bahrain' },
  { name: 'Kuala Lumpur', country: 'malaysia', lat: 3.139, lon: 101.6869, timeZone: 'Asia/Kuala_Lumpur' },
  { name: 'London', country: 'uk', lat: 51.5074, lon: -0.1278, timeZone: 'Europe/London' },
  { name: 'Birmingham', country: 'uk', lat: 52.4862, lon: -1.8904, timeZone: 'Europe/London' },
  { name: 'Toronto', country: 'canada', lat: 43.6532, lon: -79.3832, timeZone: 'America/Toronto' },
  { name: 'New York', country: 'usa', lat: 40.7128, lon: -74.006, timeZone: 'America/New_York' },
  { name: 'Sydney', country: 'australia', lat: -33.8688, lon: 151.2093, timeZone: 'Australia/Sydney' },
  { name: 'Mumbai', country: 'india', lat: 19.076, lon: 72.8777, timeZone: 'Asia/Kolkata', href: '/fitness-coach/mumbai' },
  { name: 'Delhi', country: 'india', lat: 28.6139, lon: 77.209, timeZone: 'Asia/Kolkata', href: '/fitness-coach/delhi' },
  { name: 'Hyderabad', country: 'india', lat: 17.385, lon: 78.4867, timeZone: 'Asia/Kolkata', href: '/fitness-coach/hyderabad' },
  { name: 'Lucknow', country: 'india', lat: 26.8467, lon: 80.9462, timeZone: 'Asia/Kolkata', href: '/fitness-coach/lucknow' },
  { name: 'Kolkata', country: 'india', lat: 22.5726, lon: 88.3639, timeZone: 'Asia/Kolkata', href: '/fitness-coach/kolkata' },
];

const citySlug = (name: string) => name.toLowerCase().replace(/\s+/g, '-');

export interface IftarRow {
  city: string;
  href?: string;
  region: string;
  firstSunset: string;
  lastSunset: string;
  daylight: string;
  /** 45-minute session that ends about 30 minutes before iftar on day one. */
  preIftar: string;
  preIftarIst: string;
  preIftarNight: boolean;
  /** Session about two hours after iftar on day one. */
  postIftar: string;
  postIftarIst: string;
  postIftarNight: boolean;
}

const floor15 = (m: number) => Math.floor(m / 15) * 15;
const ceil15 = (m: number) => Math.ceil(m / 15) * 15;
const hm = (mins: number) => { const t = Math.round(mins); return `${Math.floor(t / 60)} h ${String(t % 60).padStart(2, '0')} min`; };

function iftarRow(c: CityGeo): IftarRow {
  const at = (iso: string) => {
    const off = offsetMinutes(c.timeZone, new Date(`${iso}T12:00:00Z`));
    const { rise, set } = sunTimesUtc(iso, c.lat, c.lon);
    return { rise: rise + off, set: set + off, off };
  };
  const first = at(RAMADAN.start);
  const last = at(RAMADAN.last);
  // A sunset outside 4 pm–8 pm local means a typo in the coordinates or time zone.
  for (const s of [first.set, last.set]) {
    if (s < 16 * 60 || s > 20 * 60) throw new Error(`ramadanFitness: implausible sunset ${clock(s)} for ${c.name}`);
  }
  const pre = floor15(first.set - 75);
  const post = ceil15(first.set + 120);
  const toIst = (local: number) => local - first.off + IST;
  const country = c.country === 'india' ? undefined : getCountryBySlug(c.country);
  if (c.country !== 'india' && !country) throw new Error(`ramadanFitness: unknown country ${c.country}`);
  const global = country ? getGlobalCity(c.country, citySlug(c.name)) : undefined;
  return {
    city: c.name,
    href: c.href ?? (global ? globalCityUrl(global).replace('https://coachhimanshu.com', '') : country ? `/online-fitness-coach/${c.country}` : undefined),
    region: country ? country.name.replace(/^the /, '') : 'India',
    firstSunset: clock(first.set),
    lastSunset: clock(last.set),
    daylight: hm(first.set - first.rise),
    preIftar: clock(pre),
    preIftarIst: clock(toIst(pre)),
    preIftarNight: isNight(toIst(pre)),
    postIftar: clock(post),
    postIftarIst: clock(toIst(post)),
    postIftarNight: isNight(toIst(post)),
  };
}

export const IFTAR_ROWS: IftarRow[] = CITY_GEO.map(iftarRow);

// ── Foods ────────────────────────────────────────────────────────────────────

export interface RamadanRow {
  slug: string;
  name: string;
  serving: string;
  grams: number;
  kcal: number;
  protein: number;
  sugar: number;
  per100: number;
  walkMin: number;
}

function food(slug: string): FoodItem {
  const f = getFoodBySlug(slug);
  if (!f) throw new Error(`ramadanFitness: unknown food slug "${slug}"`);
  return f;
}

const r1 = (n: number) => Math.round(n * 10) / 10;

function row(slug: string, custom?: { serving: string; grams: number; name?: string }): RamadanRow {
  const f = food(slug);
  const sv = custom ?? { serving: f.servings[0].label, grams: f.servings[0].grams };
  const k = (n: number) => (n * sv.grams) / 100;
  const kcal = Math.round(k(f.per100g.kcal));
  return {
    slug,
    name: custom?.name ?? f.name,
    serving: sv.serving,
    grams: sv.grams,
    kcal,
    protein: r1(k(f.per100g.protein)),
    sugar: r1(k(f.per100g.sugar)),
    per100: f.per100g.kcal,
    walkMin: Math.round(kcal / WALK_KCAL_PER_MIN),
  };
}

const byKcal = (a: { kcal: number }, b: { kcal: number }) => a.kcal - b.kcal;

/** Iftar foods across India, Pakistan, the Gulf and the Levant. */
export const IFTAR_FOODS: RamadanRow[] = [
  row('dates', { serving: '3 dates (24 g)', grams: 24 }),
  row('rooh-afza'),
  row('fruit-chaat'),
  row('lentil-soup'),
  row('fattoush'),
  row('samosa'),
  row('pakora', { serving: '4 pakoras (100 g)', grams: 100 }),
  row('dahi-bhalla'),
  row('chana-chaat'),
  row('falafel'),
  row('haleem'),
  row('chicken-shawarma'),
  row('mutton-nihari'),
  row('chicken-biryani', { serving: '1 plate (300 g)', grams: 300 }),
  row('chicken-seekh-kebab', { serving: '2 seekh kebabs (120 g)', grams: 120 }),
].sort(byKcal);

export const RAMADAN_SWEETS: RamadanRow[] = [
  row('phirni'),
  row('seviyan-kheer'),
  row('sheer-khurma'),
  row('jalebi', { serving: '2 pieces (50 g)', grams: 50 }),
  row('baklava', { serving: '2 pieces (80 g)', grams: 80 }),
  row('malpua'),
  row('kunafa-kunafe'),
].sort(byKcal);

/** Suhoor picks, sorted by protein: what keeps you full until iftar. */
export const SUHOOR_FOODS: RamadanRow[] = [
  row('egg-boiled', { serving: '2 eggs (100 g)', grams: 100 }),
  row('greek-yogurt'),
  row('curd-dahi'),
  row('oats-with-milk'),
  row('overnight-oats'),
  row('moong-dal-khichdi'),
  row('roti-chapati', { serving: '2 rotis (80 g)', grams: 80 }),
  row('hummus', { serving: '3 tbsp (45 g)', grams: 45 }),
  row('labneh'),
  row('banana'),
  row('milk-toned'),
  row('salted-lassi'),
  row('plain-paratha'),
].sort((a, b) => b.protein - a.protein || a.kcal - b.kcal);

const getAny = (slug: string, rows: RamadanRow[][]) => rows.flat().find((r) => r.slug === slug) ?? row(slug);
const find = (slug: string) => getAny(slug, [IFTAR_FOODS, RAMADAN_SWEETS, SUHOOR_FOODS]);

// ── Two iftars: a typical spread and a lighter one ───────────────────────────

interface Plate { label: string; kcal: number; protein: number }
const plate = (label: string, r: RamadanRow, times = 1): Plate => ({ label, kcal: Math.round(r.kcal * times), protein: r1(r.protein * times) });
const total = (items: Plate[]) => ({
  items,
  kcal: items.reduce((s, i) => s + i.kcal, 0),
  protein: r1(items.reduce((s, i) => s + i.protein, 0)),
});

const dates3 = find('dates');
export const TYPICAL_IFTAR = total([
  plate(`${dates3.serving}`, dates3),
  plate('1 glass of Rooh Afza sharbat', find('rooh-afza')),
  plate('2 samosas', find('samosa'), 2),
  plate('4 pakoras', find('pakora')),
  plate('1 katori of fruit chaat', find('fruit-chaat')),
  plate('2 pieces of jalebi', find('jalebi')),
  plate('1 plate of chicken biryani, later in the evening', find('chicken-biryani')),
]);

export const LIGHTER_IFTAR = total([
  plate(`${dates3.serving}`, dates3),
  plate('2 glasses of water', { ...dates3, kcal: 0, protein: 0 }),
  plate('1 bowl of lentil soup', find('lentil-soup')),
  plate('1 katori of fruit chaat', find('fruit-chaat')),
  plate('2 chicken seekh kebabs', find('chicken-seekh-kebab')),
  plate('2 rotis', row('roti-chapati', { serving: '2 rotis (80 g)', grams: 80 })),
  plate('1 bowl of fattoush salad', find('fattoush')),
]);

if (LIGHTER_IFTAR.kcal >= TYPICAL_IFTAR.kcal * 0.75 || LIGHTER_IFTAR.protein <= TYPICAL_IFTAR.protein) {
  throw new Error(
    `ramadanFitness: the lighter iftar (${LIGHTER_IFTAR.kcal} kcal, ${LIGHTER_IFTAR.protein} g protein) must be ≥25% lighter and higher in protein than the typical one (${TYPICAL_IFTAR.kcal} kcal, ${TYPICAL_IFTAR.protein} g)`,
  );
}

// ── Swaps ────────────────────────────────────────────────────────────────────

export interface Swap { from: RamadanRow; to: RamadanRow; saves: number; savesPct: number; why: string }

const SWAP_SPECS: { from: RamadanRow; to: RamadanRow; why: string }[] = [
  { from: row('samosa', { serving: '2 samosas (120 g)', grams: 120 }), to: find('chana-chaat'), why: 'Same chatpata taste, with chickpeas instead of a fried pastry, and more protein.' },
  { from: find('pakora'), to: find('fruit-chaat'), why: 'Keep one pakora for tradition and fill the rest of the plate with fruit chaat.' },
  { from: find('rooh-afza'), to: row('salted-lassi'), why: 'Rehydrates with salt and protein instead of 15 g of sugar per 100 ml.' },
  { from: find('kunafa-kunafe'), to: find('phirni'), why: 'A small katori of phirni is a sweet finish for about a third of the calories.' },
  { from: find('chicken-biryani'), to: row('chicken-curry'), why: 'A katori of chicken curry with one roti gives nearly the same protein as a full plate of biryani for far fewer calories.' },
  { from: find('plain-paratha'), to: row('roti-chapati', { serving: '1 roti (40 g)', grams: 40 }), why: 'A roti at suhoor keeps the carbs without the ghee, so you are less thirsty by afternoon.' },
];

/** A swap must save ≥25% per serving AND not be denser per 100 g. */
export const SWAPS: Swap[] = SWAP_SPECS.map(({ from, to, why }) => {
  const saves = from.kcal - to.kcal;
  const savesPct = Math.round((100 * saves) / from.kcal);
  if (savesPct < 25 || to.per100 > from.per100) {
    throw new Error(`ramadanFitness: swap ${from.slug} → ${to.slug} is not genuinely lighter (${savesPct}%, ${from.per100} → ${to.per100} kcal/100 g)`);
  }
  return { from, to, saves, savesPct, why };
});

// ── When to train ────────────────────────────────────────────────────────────

export const TRAINING_WINDOWS: { when: string; best: string; how: string }[] = [
  {
    when: 'About 60–90 minutes before iftar',
    best: 'Walking, light cardio, mobility, technique work',
    how: 'You are at the end of the fast, so keep it easy and short (30–45 minutes) and break your fast soon after. Stop if you feel dizzy or unwell.',
  },
  {
    when: '1.5–2 hours after iftar',
    best: 'Strength training, harder sessions',
    how: 'The best window for lifting: you have eaten and can drink water during and after the session. Keep iftar moderate so you are not training on a full stomach.',
  },
  {
    when: 'After taraweeh',
    best: 'Strength training, if evenings are busy',
    how: 'Works well when iftar and prayers fill the evening. Keep the session short so it does not cost you sleep before suhoor.',
  },
  {
    when: 'Before suhoor',
    best: 'Short home sessions for early risers',
    how: 'Possible for some people, but you then fast all day after training with no chance to refuel or drink. Most people do better in the evening.',
  },
];

export const WEEKS: { week: string; focus: string; plan: string }[] = [
  { week: 'Week 1', focus: 'Adjust', plan: 'Walk daily and do 2 light full-body sessions. Learn how your body feels at each time of day before adding intensity.' },
  { week: 'Week 2', focus: 'Settle into a routine', plan: '3 strength sessions after iftar or taraweeh at about 70–80% of your usual effort, plus daily walking.' },
  { week: 'Week 3', focus: 'Hold your strength', plan: 'Same 3 sessions. Keep the weights you lift; you do not need to add more. Protein at both meals.' },
  { week: 'Week 4 and Eid', focus: 'Finish steady', plan: 'Keep 2–3 sessions through the last ten nights and Eid. Plan Eid meals instead of skipping them, then return to your normal routine the week after.' },
];

// ── FAQ ──────────────────────────────────────────────────────────────────────

const kcal = (n: number) => `${n.toLocaleString('en-IN')} kcal`;
const DUBAI = IFTAR_ROWS.find((r) => r.city === 'Dubai')!;
const LONDON = IFTAR_ROWS.find((r) => r.city === 'London')!;

export const RAMADAN_FAQS: { question: string; answer: string }[] = [
  {
    question: `When does Ramadan ${RAMADAN.year} start?`,
    answer: `Ramadan ${RAMADAN.year} is expected to begin on ${RAMADAN.startLabel}, with Eid al-Fitr on ${RAMADAN.eidLabel}. These are astronomical estimates: the exact dates depend on the sighting of the crescent moon and can differ by a day between countries.`,
  },
  {
    question: 'Is it safe to work out while fasting in Ramadan?',
    answer:
      'For most healthy adults, yes, if you lower the intensity during fasting hours and save hard training for after iftar. Vigorous exercise on an empty stomach can bring on low blood sugar, so stop if you feel dizzy, faint or unwell. People with diabetes, heart conditions, pregnant women and anyone on regular medication should speak to their doctor before fasting and exercising.',
  },
  {
    question: 'What is the best time to work out during Ramadan?',
    answer:
      'For strength training, 1.5 to 2 hours after iftar, when you have eaten and can drink water. For walking or light cardio, the last 60 to 90 minutes before iftar, so you can break your fast soon after. If evenings are taken up by iftar and prayers, a short session after taraweeh also works.',
  },
  {
    question: 'Can I lose weight during Ramadan?',
    answer: `Yes, but many people gain weight instead, because iftar is often fried snacks, sweet drinks and sweets. A typical iftar of dates, Rooh Afza, samosas, pakoras, fruit chaat, jalebi and biryani comes to about ${kcal(TYPICAL_IFTAR.kcal)}. A lighter iftar of dates, lentil soup, fruit chaat, kebabs, roti and salad is about ${kcal(LIGHTER_IFTAR.kcal)} with more protein (${LIGHTER_IFTAR.protein} g vs ${TYPICAL_IFTAR.protein} g).`,
  },
  {
    question: 'How many calories are in dates?',
    answer: `Dates have about ${kcal(dates3.per100)} per 100 g. Three dates (about 24 g) are roughly ${kcal(dates3.kcal)}, with ${dates3.sugar} g of natural sugar, a sensible way to break a fast before the main meal.`,
  },
  {
    question: 'What should I eat for suhoor to stay full?',
    answer:
      'Protein and slow carbs with water: eggs, Greek yoghurt or dahi, oats, roti with dal or khichdi, and a banana. Avoid very salty, fried and sugary food at suhoor, which make you thirsty during the day, and drink water through the evening rather than all at once before dawn.',
  },
  {
    question: 'Will I lose muscle in Ramadan?',
    answer:
      'Not if you keep lifting two or three times a week and eat protein at both suhoor and iftar. Aim to hold your strength for the month rather than set records. After Eid, build back to your usual weights over a week or two.',
  },
  {
    question: 'What time is iftar in Dubai and London?',
    answer: `Iftar is at sunset (maghrib). On the first day of Ramadan ${RAMADAN.year} sunset is around ${DUBAI.firstSunset} in Dubai and ${LONDON.firstSunset} in London, getting later through the month (${DUBAI.lastSunset} and ${LONDON.lastSunset} by the end). Always follow your local mosque timetable.`,
  },
];

/** Food pages for these link to this guide. */
const RAMADAN_SLUGS = new Set([...IFTAR_FOODS, ...RAMADAN_SWEETS].map((r) => r.slug).concat(['medjool-dates', 'rooh-afza']));
export function isRamadanFood(slug: string): boolean {
  return RAMADAN_SLUGS.has(slug);
}
