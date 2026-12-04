// Christmas & New Year party calorie guide (/christmas-new-year-party-calories).
// Every number on the page is computed here from lib/foods.ts, the same way lib/diwaliGuide.ts
// works. Swaps are validated at import time, so a data edit that makes a swap no longer lighter
// fails the build instead of shipping bad advice.

import { getFoodBySlug, type FoodItem } from './foods';
import { WALK_KG, WALK_KCAL_PER_MIN } from './diwaliGuide';

export { WALK_KG };
export const PARTY_URL = 'https://coachhimanshu.com/christmas-new-year-party-calories';
export const PARTY_UPDATED = '2026-12-04';
export const PARTY_UPDATED_LABEL = '4 December 2026';

/** Pure alcohol carries about 7 kcal per gram (protein and carbs 4, fat 9). */
export const ALCOHOL_KCAL_PER_G = 7;

export interface PartyRow {
  slug: string;
  name: string;
  serving: string;
  grams: number;
  kcal: number;
  sugar: number;
  protein: number;
  per100: number;
  walkMin: number;
}

function food(slug: string): FoodItem {
  const f = getFoodBySlug(slug);
  if (!f) throw new Error(`partyGuide: unknown food slug "${slug}"`);
  return f;
}

const r1 = (n: number) => Math.round(n * 10) / 10;
const walkMin = (kcal: number) => Math.round(kcal / WALK_KCAL_PER_MIN);

/** A row for `slug` at its first serving, or at `grams` with a custom `serving` label. */
function row(slug: string, custom?: { serving: string; grams: number; name?: string }): PartyRow {
  const f = food(slug);
  const sv = custom ?? f.servings[0];
  const k = (n: number) => (n * sv.grams) / 100;
  const kcal = Math.round(k(f.per100g.kcal));
  return {
    slug,
    name: custom?.name ?? f.name,
    serving: 'label' in sv ? sv.label : sv.serving,
    grams: sv.grams,
    kcal,
    sugar: r1(k(f.per100g.sugar)),
    protein: r1(k(f.per100g.protein)),
    per100: f.per100g.kcal,
    walkMin: walkMin(kcal),
  };
}

const byKcal = (a: { kcal: number }, b: { kcal: number }) => a.kcal - b.kcal;

// ── Drinks ─────────────────────────────────────────────────────────────────────

/** One 30 ml "small peg" of a 40% spirit is the database's 1-shot serving. */
const PEG_G = food('whiskey').servings[0].grams;
const SPIRITS = ['whiskey', 'rum', 'vodka', 'gin', 'tequila'] as const;
for (const s of SPIRITS) {
  if (food(s).servings[0].grams !== PEG_G) throw new Error(`partyGuide: ${s} shot is not ${PEG_G} g like whiskey`);
}

export const SMALL_PEG = row('whiskey', { serving: '1 small peg (30 ml)', grams: PEG_G, name: 'Whisky, rum, vodka, gin or tequila' });
export const LARGE_PEG = row('whiskey', { serving: '1 large peg (60 ml)', grams: PEG_G * 2, name: 'Whisky, rum, vodka, gin or tequila' });

export const DRINKS: PartyRow[] = [
  SMALL_PEG,
  LARGE_PEG,
  row('beer', { serving: '1 can (330 ml)', grams: 330 }),
  row('beer', { serving: '1 bottle (650 ml)', grams: 650 }),
  row('red-wine'),
  row('white-wine'),
  row('vodka-soda'),
  row('cola'),
  row('virgin-mojito'),
  row('orange-juice'),
  row('hot-chocolate'),
].sort(byKcal);

/** Mixed drinks as Indians actually pour them: a large peg plus a mixer. */
interface Mix { name: string; parts: PartyRow[]; kcal: number; sugar: number; walkMin: number }
function mix(name: string, parts: PartyRow[]): Mix {
  const kcal = parts.reduce((s, p) => s + p.kcal, 0);
  return { name, parts, kcal, sugar: r1(parts.reduce((s, p) => s + p.sugar, 0)), walkMin: walkMin(kcal) };
}
const MIXER_ML = 200;
export const MIXES: Mix[] = [
  mix('Whisky and soda', [LARGE_PEG]),
  mix('Rum and diet cola', [LARGE_PEG, row('sugar-free-diet-soda', { serving: `${MIXER_ML} ml`, grams: MIXER_ML })]),
  mix('Rum and cola', [LARGE_PEG, row('cola', { serving: `${MIXER_ML} ml`, grams: MIXER_ML })]),
  mix('Vodka and orange juice', [LARGE_PEG, row('orange-juice', { serving: `${MIXER_ML} ml`, grams: MIXER_ML })]),
].sort(byKcal);
export { MIXER_ML };

// ── Cakes and desserts ─────────────────────────────────────────────────────────

export const DESSERTS: PartyRow[] = [
  'plum-cake-fruit-cake', 'bebinca', 'black-forest-cake', 'chocolate-cake', 'red-velvet-cake', 'carrot-cake',
  'cheesecake', 'chocolate-brownie', 'chocolate-chip-cookie', 'cupcake-vanilla', 'donut-glazed', 'apple-pie',
  'tiramisu', 'bread-pudding', 'ice-cream',
].map((s) => row(s)).sort(byKcal);

// ── Starters and snacks ────────────────────────────────────────────────────────

export const STARTERS: PartyRow[] = [
  'chicken-hariyali-tikka', 'chicken-seekh-kebab', 'paneer-tikka', 'mushroom-tikka', 'hara-bhara-kebab',
  'chicken-wings-cooked', 'chicken-popcorn', 'spring-roll', 'garlic-bread', 'pizza-margherita-slice',
  'french-fries', 'loaded-nachos', 'potato-chips-packaged', 'mixed-nuts-dry-roasted', 'roasted-cashews',
].map((s) => row(s)).sort(byKcal);

const PARTY_SLUGS = new Set([...DRINKS, ...DESSERTS, ...STARTERS].map((r) => r.slug));
/** Food pages for these link to this guide. */
export function isPartyFood(slug: string): boolean {
  return PARTY_SLUGS.has(slug) || (SPIRITS as readonly string[]).includes(slug);
}

// ── Headline facts ─────────────────────────────────────────────────────────────

const find = (rows: PartyRow[], slug: string, serving?: string) => {
  const r = rows.find((x) => x.slug === slug && (!serving || x.serving === serving));
  if (!r) throw new Error(`partyGuide: no row for ${slug} ${serving ?? ''}`);
  return r;
};

export const FACTS = {
  plumCake: find(DESSERTS, 'plum-cake-fruit-cake'),
  blackForest: find(DESSERTS, 'black-forest-cake'),
  bebinca: find(DESSERTS, 'bebinca'),
  beerCan: find(DRINKS, 'beer', '1 can (330 ml)'),
  beerBottle: find(DRINKS, 'beer', '1 bottle (650 ml)'),
  redWine: find(DRINKS, 'red-wine'),
  smallPeg: SMALL_PEG,
  largePeg: LARGE_PEG,
  rumCola: MIXES.find((m) => m.name === 'Rum and cola')!,
  rumDietCola: MIXES.find((m) => m.name === 'Rum and diet cola')!,
  nuts: find(STARTERS, 'mixed-nuts-dry-roasted'),
  nachos: find(STARTERS, 'loaded-nachos'),
  tikka: find(STARTERS, 'chicken-hariyali-tikka'),
  lightestDessert: DESSERTS[0],
  heaviestDessert: DESSERTS[DESSERTS.length - 1],
};

/** A typical party evening, built from the rows above. */
export const PARTY_NIGHT = (() => {
  const items = [
    { label: `3 rum and colas (large pegs)`, kcal: FACTS.rumCola.kcal * 3 },
    { label: `${FACTS.nuts.serving} of ${FACTS.nuts.name.toLowerCase()}`, kcal: FACTS.nuts.kcal },
    { label: `${FACTS.tikka.serving} of ${FACTS.tikka.name.toLowerCase()}`, kcal: FACTS.tikka.kcal },
    { label: `${FACTS.nachos.serving} of loaded nachos, shared between two`, kcal: Math.round(FACTS.nachos.kcal / 2) },
    { label: `${FACTS.plumCake.serving} of plum cake`, kcal: FACTS.plumCake.kcal },
  ];
  const total = items.reduce((s, i) => s + i.kcal, 0);
  const drinks = items[0].kcal;
  return { items, total, drinks, drinksPct: Math.round((100 * drinks) / total), walkMin: walkMin(total) };
})();

// ── Swaps ──────────────────────────────────────────────────────────────────────

export interface Swap { from: PartyRow; to: PartyRow; saves: number; savesPct: number; why: string }

const ALL_ROWS = [...DRINKS, ...DESSERTS, ...STARTERS];
const getRow = (slug: string) => ALL_ROWS.find((r) => r.slug === slug) ?? row(slug);

const SWAP_SPECS: { from: string; to: string; why: string }[] = [
  { from: 'cola', to: 'sugar-free-diet-soda', why: 'Keep the drink, lose the sugar. Ask for diet cola or soda with your peg.' },
  { from: 'red-wine', to: 'vodka-soda', why: 'A long drink with ice and soda lasts as long as a glass of wine for half the calories.' },
  { from: 'black-forest-cake', to: 'plum-cake-fruit-cake', why: 'A slice of plum cake is the Christmas classic anyway, and a slice is smaller and lighter.' },
  { from: 'chocolate-brownie', to: 'ice-cream', why: 'One scoop of ice cream is under half a brownie per serving.' },
  { from: 'paneer-tikka', to: 'mushroom-tikka', why: 'Same tandoor flavour, far less fat than a full plate of paneer.' },
  { from: 'chicken-popcorn', to: 'chicken-seekh-kebab', why: 'Grilled, not fried, with about 20 g of protein in a piece.' },
  { from: 'french-fries', to: 'air-fryer-french-fries', why: 'Still fries, with a fraction of the oil.' },
  { from: 'potato-chips-packaged', to: 'makhana', why: 'Roasted makhana fills a katori for less than half the calories of a packet of chips.' },
  { from: 'mixed-nuts-dry-roasted', to: 'chestnuts-roasted', why: 'Roasted chestnuts are a winter treat with a third of the calories of nuts per 100 g.' },
];

/** A swap must save ≥25% per serving AND not be denser per 100 g. */
export const SWAPS: Swap[] = SWAP_SPECS.map(({ from, to, why }) => {
  const a = getRow(from);
  const b = getRow(to);
  const saves = a.kcal - b.kcal;
  const savesPct = Math.round((100 * saves) / a.kcal);
  if (savesPct < 25 || b.per100 > a.per100) {
    throw new Error(`partyGuide: swap ${from} → ${to} is not genuinely lighter (${savesPct}% per serving, ${a.per100} → ${b.per100} kcal/100 g)`);
  }
  return { from: a, to: b, saves, savesPct, why };
});

// ── FAQ (answers built from the same numbers the page shows) ───────────────────

const kcal = (n: number) => `${n.toLocaleString('en-IN')} kcal`;

export const PARTY_FAQS: { question: string; answer: string }[] = [
  {
    question: 'How many calories are in a slice of plum cake?',
    answer: `A ${FACTS.plumCake.grams} g slice of plum cake (Christmas fruit cake) has about ${kcal(FACTS.plumCake.kcal)} and ${FACTS.plumCake.sugar} g of sugar. Per 100 g it has ${kcal(FACTS.plumCake.per100)}, lighter than cream cakes like black forest (${kcal(FACTS.blackForest.per100)} per 100 g).`,
  },
  {
    question: 'How many calories are in a peg of whisky?',
    answer: `A small peg (30 ml) of whisky, rum, vodka, gin or tequila at 40% alcohol has about ${kcal(SMALL_PEG.kcal)}, and a large peg (60 ml) about ${kcal(LARGE_PEG.kcal)}. Almost all of it comes from the alcohol itself, at about ${ALCOHOL_KCAL_PER_G} kcal per gram. Soda and diet cola add nothing; regular cola adds about ${kcal(FACTS.rumCola.kcal - LARGE_PEG.kcal)} per ${MIXER_ML} ml.`,
  },
  {
    question: 'How many calories are in a beer?',
    answer: `A regular beer has about ${kcal(FACTS.beerCan.kcal)} in a 330 ml can and about ${kcal(FACTS.beerBottle.kcal)} in a 650 ml bottle. Strong beers have more alcohol, so more calories.`,
  },
  {
    question: 'How many calories are in a glass of wine?',
    answer: `A 150 ml glass of red wine has about ${kcal(FACTS.redWine.kcal)}; white wine is similar. Glasses at parties are often poured larger, and refilled before they are empty, which is how wine adds up.`,
  },
  {
    question: 'How many calories are in a typical Christmas or New Year party?',
    answer: `A typical evening of three rum and colas, a handful of nuts, some tikka, half a plate of loaded nachos and a slice of plum cake comes to about ${kcal(PARTY_NIGHT.total)}. The drinks alone are about ${kcal(PARTY_NIGHT.drinks)}, ${PARTY_NIGHT.drinksPct}% of the total. Burning it off would take about ${Math.round(PARTY_NIGHT.walkMin / 60)} hours of brisk walking for a ${WALK_KG} kg adult.`,
  },
  {
    question: 'Which Christmas dessert has the fewest calories?',
    answer: `Of the desserts here, ${FACTS.lightestDessert.name.toLowerCase()} is the lightest per serving at about ${kcal(FACTS.lightestDessert.kcal)} for ${FACTS.lightestDessert.serving}, and plum cake is the lightest cake at ${kcal(FACTS.plumCake.kcal)} a slice. The heaviest is ${FACTS.heaviestDessert.name.toLowerCase()} at about ${kcal(FACTS.heaviestDessert.kcal)} a serving.`,
  },
  {
    question: 'How do I avoid gaining weight over Christmas and New Year?',
    answer: `Eat a protein-rich meal before you go out, alternate every drink with water, choose soda or diet mixers, pick grilled starters over fried ones, and choose one dessert you really want. Keep training two or three times a week through the holidays. One party does not undo months of work; ten days of parties without a plan can.`,
  },
  {
    question: 'Does alcohol stop fat loss?',
    answer: `Alcohol does not stop fat loss on its own, but it makes it harder. A large peg is about ${kcal(LARGE_PEG.kcal)} that does not fill you up, drinking usually leads to eating more, and a late night means a worse workout and worse food choices the next day. If you drink, count it inside your daily calories.`,
  },
];
