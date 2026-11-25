// New Year fitness plan by country: /new-year-fitness-plan/in/[country]
//
// One page per country in lib/countries.ts, for Indians abroad planning a January start.
// What differs between pages is real, not just the name: what January is like there
// (a northern winter, the cool Gulf season, the tropical monsoon or a southern summer),
// the workouts that suit it, live-session times from that country's main city (computed
// from its IANA time zone), and plan prices in the local currency from lib/countries.ts.
// newYearAbroadIssues() fails the build if a country has no climate or a link is broken.

import { COUNTRIES, getCountryBySlug, localPrice, type CountryData } from '@/lib/countries';
import { citiesInCountry, globalCityUrl, plainName, slotTable, timeGap, type GlobalCity } from '@/lib/globalCities';
import { nyPlanPicks, workoutLink, YEAR, NY_BASE, type NyFaq } from '@/lib/newYearFitness';

export type Climate = 'winter' | 'cool' | 'tropical' | 'summer';

const CLIMATE_OF: Record<string, Climate> = {
  usa: 'winter', canada: 'winter', uk: 'winter', ireland: 'winter', germany: 'winter', netherlands: 'winter', japan: 'winter',
  uae: 'cool', 'saudi-arabia': 'cool', qatar: 'cool', kuwait: 'cool', oman: 'cool', bahrain: 'cool', 'hong-kong': 'cool',
  singapore: 'tropical', malaysia: 'tropical',
  australia: 'summer', 'new-zealand': 'summer', 'south-africa': 'summer', mauritius: 'summer',
};

const GULF = new Set(['uae', 'saudi-arabia', 'qatar', 'kuwait', 'oman', 'bahrain']);
// Approximate first day of Ramadan (it depends on the moon sighting). Only years listed here
// get the Ramadan note, so the page never states a wrong date in a later year.
const RAMADAN_START: Record<number, string> = { 2027: 'around 8 February', 2028: 'around 28 January' };

interface ClimateCopy {
  january: string; // one sentence: what January is like
  points: { title: string; text: string }[];
  workoutPlans: string[];
}

const CLIMATES: Record<Climate, ClimateCopy> = {
  winter: {
    january: 'January is the darkest, coldest stretch of the year, which makes it the hardest month to keep a new routine',
    points: [
      { title: 'Train indoors first', text: 'A home dumbbell plan means a snowy or rainy morning never cancels a session. Add the gym when you can get there.' },
      { title: 'Count steps, not runs', text: 'Short days make long outdoor runs unrealistic. Aim for a daily step target that you can hit indoors, at the mall or on a treadmill.' },
      { title: 'Warm Indian food that fits', text: 'Dal, khichdi, rajma, soups and egg bhurji keep you full in the cold without the extra ghee and fried snacks of the holidays.' },
      { title: 'Plan for low daylight', text: 'Schedule workouts at a fixed time, before or after work, so a dark 5 pm does not decide for you.' },
    ],
    workoutPlans: ['dumbbell-workout-plan-at-home', 'beginner-gym-workout-plan'],
  },
  cool: {
    january: 'January is the coolest, most pleasant month of the year, the best time to walk and train outdoors before the heat returns',
    points: [
      { title: 'Use the cool months', text: 'Walk outside in the mornings and evenings while it is comfortable, and build the habit before summer moves you indoors.' },
      { title: 'A simple gym plan', text: 'Most apartment blocks and offices have a gym. A simple gym plan three or four days a week is enough.' },
      { title: 'Office and canteen food', text: 'Biryani, shawarma and buffet lunches are built into the plan with portions, not banned.' },
      { title: 'Ready for summer', text: 'By the time it gets hot, training is a habit and simply moves indoors.' },
    ],
    workoutPlans: ['fat-loss-workout-plan', 'beginner-gym-workout-plan'],
  },
  tropical: {
    january: 'January is hot, humid and wet in the north-east monsoon, so most training happens indoors or early in the morning',
    points: [
      { title: 'Indoors or early', text: 'Condo gyms and home workouts beat the heat and the afternoon rain. Walk early in the morning or in air-conditioned malls.' },
      { title: 'Hydration first', text: 'Humidity means you sweat more than you think. Drink water through the day, not just at the gym.' },
      { title: 'Hawker and office food', text: 'Rice-heavy hawker and canteen meals fit when you choose the protein first and keep rice to one portion.' },
      { title: 'Festivals planned in', text: 'Chinese New Year and other festivals in the first months of the year are planned for in advance, not treated as failures.' },
    ],
    workoutPlans: ['home-workout-plan-without-equipment', 'beginner-gym-workout-plan'],
  },
  summer: {
    january: 'January is mid-summer and holiday season, so the real fresh start usually comes when work and school resume',
    points: [
      { title: 'Beat the heat', text: 'Train early in the morning or in the evening, and keep a home workout ready for very hot days.' },
      { title: 'Use the long days', text: 'Long evenings make outdoor walks, swimming and weekend hikes easy ways to add movement.' },
      { title: 'Holiday food planned in', text: 'Barbecues, holiday meals and travel are part of the plan, with simple rules for portions and drinks.' },
      { title: 'Two starts', text: 'Start light over the holidays, then step it up when your normal routine returns in late January or February.' },
    ],
    workoutPlans: ['fat-loss-workout-plan', 'home-workout-plan-without-equipment'],
  },
};

/** "the USA" → "USA", "the UK" → "UK"; "Canada" stays. Used where "the" reads badly. */
export const bare = (c: CountryData) => c.name.replace(/^the /, '');

export function climateOf(c: CountryData): Climate {
  return CLIMATE_OF[c.slug];
}

export function abroadUrl(c: CountryData) {
  return `${NY_BASE}/in/${c.slug}`;
}

export interface AbroadPage {
  c: CountryData;
  climate: Climate;
  copy: ClimateCopy;
  city?: GlobalCity;
  cities: GlobalCity[];
  slots: ReturnType<typeof slotTable>;
  gapSentence?: string;
  ramadan?: string;
  workout: { href: string; label: string }[];
  prices: { label: string; name: string; inr: string; local: string; detail: string }[];
  faqs: NyFaq[];
}

export function abroadPage(slug: string): AbroadPage | undefined {
  const c = getCountryBySlug(slug);
  if (!c || !CLIMATE_OF[c.slug]) return undefined;
  const climate = climateOf(c);
  const copy = CLIMATES[climate];
  const cities = citiesInCountry(c.slug);
  const city = cities[0];
  const slots = city ? slotTable(city).filter((s) => ['6:00 am', '7:00 am', '6:00 pm', '8:30 pm'].includes(s.local)) : [];
  const ramadan = GULF.has(c.slug) ? RAMADAN_START[YEAR] : undefined;
  const workout = copy.workoutPlans.map(workoutLink).filter(Boolean) as { href: string; label: string }[];
  const prices = nyPlanPicks().map((p) => ({
    label: p.label,
    name: p.plan.name,
    inr: p.plan.priceLabel,
    local: localPrice(p.plan.price, c),
    detail: p.plan.durationLabel,
  }));
  const [coach, live] = prices;
  const n = c.name;
  const faqs: NyFaq[] = [
    {
      question: `What is the best New Year fitness plan for Indians in ${n}?`,
      answer: `A 12-week plan that starts in the first week of January: three or four strength sessions a week, a daily step target, and an Indian diet built from what your local supermarket stocks. In ${n}, ${copy.january}, so the plan is built around that.`,
    },
    {
      question: `How much does online fitness coaching cost from ${n}?`,
      answer: `A 12-week personalised plan (${coach.name}) is ${coach.inr}, about ${coach.local}. Live 1-on-1 training (${live.name}) is ${live.inr}, about ${live.local}. Prices are charged in rupees on an international card, and your bank converts at its own rate.`,
    },
    {
      question: `Can I do live sessions on my local time in ${n}?`,
      answer: city
        ? `Yes. ${timeGap(city).sentence} Sessions are booked at your local time, before or after work.`
        : `Yes. ${c.timezoneNote.charAt(0).toUpperCase()}${c.timezoneNote.slice(1)}.`,
    },
    {
      question: `Can I follow an Indian diet in ${n}?`,
      answer: `Yes. Lentils, rice, atta, yoghurt, eggs, chicken, paneer or tofu and frozen vegetables are stocked in most supermarkets in ${n}, and Indian grocery stores fill the gaps. The diet uses the meals you already cook, with portions set for your goal.`,
    },
  ];
  return { c, climate, copy, city, cities, slots, gapSentence: city ? timeGap(city).sentence : undefined, ramadan, workout, prices, faqs };
}

export const ABROAD_COUNTRIES = COUNTRIES.filter((c) => CLIMATE_OF[c.slug]);

export { globalCityUrl, plainName };

export function newYearAbroadIssues(): string[] {
  const issues: string[] = [];
  for (const c of COUNTRIES) if (!CLIMATE_OF[c.slug]) issues.push(`${c.slug}: no climate set in lib/newYearAbroad.ts`);
  for (const slug of Object.keys(CLIMATE_OF)) if (!getCountryBySlug(slug)) issues.push(`${slug}: climate set for an unknown country`);
  for (const [k, v] of Object.entries(CLIMATES)) for (const w of v.workoutPlans) if (!workoutLink(w)) issues.push(`${k}: unknown workout plan ${w}`);
  for (const c of ABROAD_COUNTRIES) {
    const p = abroadPage(c.slug);
    if (!p) issues.push(`${c.slug}: page failed to build`);
    else if (p.prices.length !== 2) issues.push(`${c.slug}: expected 2 plan prices`);
  }
  return issues;
}
