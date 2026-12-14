// Data for /vegetarian-personal-trainer — live 1:1 training for vegetarians in India and
// abroad. Targets "vegetarian personal trainer online", "vegetarian fitness coach",
// "vegetarian protein for muscle gain", "indian vegetarian high protein diet".
//
// Every protein/calorie figure is COMPUTED from lib/foods.ts (INDB / IFCT / USDA values),
// never typed in. The one external claim (protein target) is the ISSN position stand.
// The build fails if a slug is missing or the sample day drifts outside its stated range.

import { FOODS, type FoodItem } from '@/lib/foods';

export const VEG_URL = 'https://coachhimanshu.com/vegetarian-personal-trainer';
export const VEG_UPDATED = '2026-12-14';

/** International Society of Sports Nutrition position stand: protein and exercise (2017). */
export const ISSN = {
  low: 1.4,
  high: 2.0,
  cite: 'Jäger et al., J Int Soc Sports Nutr 2017',
  url: 'https://doi.org/10.1186/s12970-017-0177-8',
};

function food(slug: string): FoodItem {
  const f = FOODS.find((x) => x.slug === slug);
  if (!f) throw new Error(`vegTrainer: food "${slug}" not in lib/foods.ts`);
  return f;
}

export interface ProteinRow {
  slug: string;
  name: string;
  portion: string;
  grams: number;
  protein: number; // g in the portion, 1 decimal
  kcal: number; // in the portion
  per100kcal: number; // g protein per 100 kcal, 1 decimal
}

function row(slug: string, grams: number, portion: string): ProteinRow {
  const f = food(slug);
  const k = grams / 100;
  return {
    slug,
    name: f.name,
    portion,
    grams,
    protein: Math.round(f.per100g.protein * k * 10) / 10,
    kcal: Math.round(f.per100g.kcal * k),
    per100kcal: Math.round((f.per100g.protein / f.per100g.kcal) * 1000) / 10,
  };
}

export const PROTEIN_GROUPS: { title: string; note: string; rows: ProteinRow[] }[] = [
  {
    title: 'From an Indian kitchen',
    note: 'Available in India and in any Indian grocery store abroad.',
    rows: [
      row('paneer-low-fat', 100, '100 g'),
      row('paneer-raw', 100, '100 g'),
      row('soya-chunks-dry', 30, '30 g dry (1 katori cooked)'),
      row('hung-curd-low-fat', 100, '100 g'),
      row('rajma-boiled', 150, '1 katori (150 g)'),
      row('chana-boiled', 150, '1 katori (150 g)'),
      row('moong-dal-cooked', 150, '1 katori (150 g)'),
      row('curd-dahi', 150, '1 katori (150 g)'),
      row('milk-toned', 200, '1 glass (200 ml)'),
    ],
  },
  {
    title: 'From a supermarket abroad',
    note: 'Easy to find in the USA, UK, Canada, Australia, the Gulf and Singapore.',
    rows: [
      row('greek-yogurt-0-fat', 150, '150 g pot'),
      row('cottage-cheese-western-low-fat', 113, '½ cup (113 g)'),
      row('tofu', 100, '100 g (firm)'),
      row('tempeh', 85, '85 g'),
      row('edamame-boiled', 155, '1 cup (155 g)'),
      row('soy-milk', 200, '1 glass (200 ml)'),
    ],
  },
  {
    title: 'Eggetarian and protein powder',
    note: 'Optional: neither is needed to hit your target.',
    rows: [
      row('egg-boiled', 50, '1 egg'),
      row('egg-white', 33, '1 egg white'),
      row('protein-shake-whey', 30, '1 scoop (30 g)'),
    ],
  },
];

// ── A vegetarian (no egg, no powder) high-protein day ───────────────────────────
interface DayItem { slug: string; grams: number; label: string }
const DAY_SPEC: { meal: string; items: DayItem[] }[] = [
  {
    meal: 'Breakfast',
    items: [
      { slug: 'moong-dal-chilla-with-paneer', grams: 160, label: '2 moong dal chillas with paneer' },
      { slug: 'greek-yogurt-0-fat', grams: 150, label: '150 g Greek yogurt (or hung curd)' },
    ],
  },
  {
    meal: 'Lunch',
    items: [
      { slug: 'multigrain-roti', grams: 80, label: '2 multigrain rotis' },
      { slug: 'rajma-boiled', grams: 150, label: '1 katori rajma' },
      { slug: 'paneer-low-fat', grams: 100, label: '100 g low-fat paneer (bhurji or tikka)' },
    ],
  },
  {
    meal: 'Snack',
    items: [
      { slug: 'chana-boiled', grams: 100, label: 'Chana chaat (100 g boiled chana)' },
      { slug: 'almonds', grams: 12, label: '10 almonds' },
    ],
  },
  {
    meal: 'Dinner',
    items: [
      { slug: 'multigrain-roti', grams: 80, label: '2 multigrain rotis' },
      { slug: 'soya-chunks-dry', grams: 30, label: 'Soya chunk curry (30 g dry chunks)' },
      { slug: 'moong-dal-cooked', grams: 150, label: '1 katori moong dal' },
      { slug: 'curd-dahi', grams: 150, label: '1 katori curd' },
    ],
  },
];

export const SAMPLE_DAY = DAY_SPEC.map((m) => {
  const items = m.items.map((it) => {
    const f = food(it.slug);
    const k = it.grams / 100;
    return { label: it.label, protein: f.per100g.protein * k, kcal: f.per100g.kcal * k };
  });
  return {
    meal: m.meal,
    items: items.map((x) => ({ label: x.label, protein: Math.round(x.protein), kcal: Math.round(x.kcal) })),
    protein: Math.round(items.reduce((s, x) => s + x.protein, 0)),
    kcal: Math.round(items.reduce((s, x) => s + x.kcal, 0)),
  };
});
export const DAY_PROTEIN = SAMPLE_DAY.reduce((s, m) => s + m.protein, 0);
export const DAY_KCAL = SAMPLE_DAY.reduce((s, m) => s + m.kcal, 0);

/** Body weight this day covers at the ISSN range (g/kg), rounded down to 5 kg. */
export const DAY_COVERS_KG = {
  atLow: Math.floor(DAY_PROTEIN / ISSN.low / 5) * 5,
  atHigh: Math.floor(DAY_PROTEIN / ISSN.high / 5) * 5,
};

if (DAY_PROTEIN < 100 || DAY_PROTEIN > 140) throw new Error(`vegTrainer: sample day protein ${DAY_PROTEIN} g outside 100–140`);
if (DAY_KCAL < 1500 || DAY_KCAL > 2100) throw new Error(`vegTrainer: sample day ${DAY_KCAL} kcal outside 1500–2100`);

/** Daily protein at the ISSN range for common body weights. */
export const TARGETS = [55, 65, 75, 85, 95].map((kg) => ({
  kg,
  low: Math.round(kg * ISSN.low),
  high: Math.round(kg * ISSN.high),
}));

export const WHY_1ON1: { title: string; body: string }[] = [
  {
    title: 'Protein planned around your kitchen',
    body: 'Your plan uses the dal, paneer, curd and sabzi you already cook, plus whatever your local supermarket sells, so you reach your protein target without living on shakes.',
  },
  {
    title: 'Form checked live',
    body: 'Every session is on video with the coach watching each set, so the weights go up safely week after week.',
  },
  {
    title: 'Vegetarian, Jain, eggetarian or vegan',
    body: 'Plans come in vegetarian, Jain, eggetarian, non-vegetarian and vegan versions. Tell the coach what you eat and what you do not.',
  },
  {
    title: 'Adjusted as you go',
    body: 'If your weight or strength stalls, the coach changes portions or training rather than leaving you to guess.',
  },
];

/** Jain version of the plan. Rules differ by family, so the page asks the client which ones they follow. */
export const JAIN_POINTS: string[] = [
  'No onion, garlic, potato, carrot, beetroot or other root vegetables: dals, legumes, paneer, curd and soya carry the protein instead',
  'Every meal in the sample day above can be cooked Jain-style; the protein stays the same because none of it comes from root vegetables',
  'Dinner before sunset if you follow chauvihar, with your training session and meal timings planned around it',
  'Paryushan and other fasting days planned in advance: lighter training on fast days, protein made up on the days around them',
  'Tell the coach which rules your family follows (for example honey, fermented foods or green vegetables on certain days) and the plan follows them',
];

export function vegFaqs(perSessionFrom: string, packageFrom: string) {
  return [
    {
      question: 'Can vegetarians build muscle?',
      answer: `Yes. Muscle needs enough total protein and progressive training, not meat. The sample day on this page reaches about ${DAY_PROTEIN} g of protein from paneer, dal, rajma, chana, soya and curd, with no eggs and no protein powder.`,
    },
    {
      question: 'How much protein do vegetarians need to build muscle?',
      answer: `The International Society of Sports Nutrition suggests ${ISSN.low}–${ISSN.high} g of protein per kg of body weight a day for most people who exercise. For a 75 kg person that is about ${Math.round(75 * ISSN.low)}–${Math.round(75 * ISSN.high)} g a day. The same target applies to vegetarians; it just comes from different foods.`,
    },
    {
      question: 'What are the best vegetarian protein sources abroad?',
      answer: 'Greek yogurt, cottage cheese, firm tofu, tempeh and edamame are in most supermarkets in the USA, UK, Canada, Australia and the Gulf. Paneer, soya chunks and dals are in any Indian grocery store. The table on this page lists the protein in each portion.',
    },
    {
      question: 'Can I get a Jain diet plan with personal training?',
      answer: `Yes. The coach builds Jain diet plans with no onion, garlic or root vegetables, and can plan dinner before sunset for chauvihar and lighter training around Paryushan fasts. The protein comes from dal, legumes, paneer, curd and soya, so a Jain day can reach the same ${DAY_PROTEIN} g as the sample day.`,
    },
    {
      question: 'Do I need protein powder as a vegetarian?',
      answer: `No. Powder is a convenience, not a requirement: the sample day here reaches about ${DAY_PROTEIN} g of protein without it. If you find it hard to eat enough, one scoop of whey adds about 24 g.`,
    },
    {
      question: 'Does a vegetarian personal trainer online cost more?',
      answer: `No. The diet type does not change the price. Live 1-on-1 packages start at ${packageFrom}, from about ${perSessionFrom} a session on the largest package, with the diet plan included.`,
    },
    {
      question: 'Can I train with Coach Himanshu if I live outside India?',
      answer: 'Yes. Sessions are on video and booked in your time zone, and the diet plan is adjusted to what your local shops sell. Clients pay the same rupee price by international card.',
    },
  ];
}
