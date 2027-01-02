// Data for /glp-1-personal-trainer: live 1:1 training for people taking weight-loss
// medicines (semaglutide: Ozempic, Wegovy; tirzepatide: Mounjaro, Zepbound). Targets
// "glp-1 personal trainer", "strength training on ozempic", "mounjaro muscle loss exercise".
//
// This is a health page, so the lib/ptConditions.ts rules apply:
//  - Every claim was read in the linked source on 2 Jan 2027. Re-read it before changing one.
//    TREX figures are from the paper itself (news write-ups print a different lean-mass number).
//  - The trial was supervised group training in a gym, not video coaching: keep saying so.
//  - Never promise a result, never advise on doses, never suggest starting or stopping a medicine.
// Protein figures are computed from lib/foods.ts; prices follow the running sale via ptOffer.

import { FOODS } from '@/lib/foods';
import { formatINR } from '@/lib/pricing';
import { liveSale, offerRows } from '@/lib/ptOffer';

export const GLP1_URL = 'https://coachhimanshu.com/glp-1-personal-trainer';
export const GLP1_PUBLISHED = '2027-01-02';

/** Nature Medicine 2026 RCT: tirzepatide alone vs with 3 supervised strength sessions a week. */
export const TREX = { url: 'https://doi.org/10.1038/s41591-026-04752-5', cite: 'Nature Medicine, 2026' };
/** Joint advisory: ACLM, American Society for Nutrition, Obesity Medicine Association, Obesity Society. */
export const ADVISORY = { url: 'https://doi.org/10.1177/15598276251344827', cite: 'Joint advisory of four US medical and nutrition societies, 2025' };
export const NHS_SEMAGLUTIDE = 'https://www.nhs.uk/medicines/semaglutide/';
export const NHS_TIRZEPATIDE = 'https://www.nhs.uk/medicines/tirzepatide/';

export const TRIAL_ROWS = [
  { measure: 'Body weight', alone: '−22.6 kg', withTraining: '−22.3 kg' },
  { measure: 'Fat', alone: '−17.2 kg', withTraining: '−18.0 kg' },
  { measure: 'Lean tissue', alone: '−4.7 kg', withTraining: '−3.6 kg' },
  { measure: 'Bench press strength', alone: '−8.4%', withTraining: '+10.7%' },
  { measure: 'Lat pulldown strength', alone: '−6.5%', withTraining: '+15.7%' },
  { measure: 'Knee extension strength', alone: '−9.0%', withTraining: '+17.5%' },
];

export const WEEK = [
  { day: 'Mon', focus: 'Full-body strength, live' },
  { day: 'Tue', focus: '40-minute walk' },
  { day: 'Wed', focus: 'Full-body strength, live' },
  { day: 'Thu', focus: '40-minute walk' },
  { day: 'Fri', focus: 'Full-body strength, live' },
  { day: 'Sat', focus: '70-minute walk, in two parts if you like' },
  { day: 'Sun', focus: 'Rest' },
];

const PORTIONS: [slug: string, grams: number, portion: string, name?: string][] = [
  ['chicken-breast-cooked', 85, '85 g cooked', 'Chicken breast'],
  ['prawns-cooked', 85, '85 g cooked', 'Prawns'],
  ['salmon-cooked', 85, '85 g cooked', 'Salmon'],
  ['protein-shake-whey', 30, '1 scoop (30 g)', 'Whey protein'],
  ['greek-yogurt-0-fat', 150, '150 g pot', 'Greek yogurt, 0% fat'],
  ['paneer-low-fat', 75, '75 g', 'Low-fat paneer'],
  ['tofu', 100, '100 g firm', 'Tofu'],
  ['egg-boiled', 100, '2 eggs', 'Boiled eggs'],
  ['moong-dal-cooked', 150, '1 bowl (150 g)', 'Cooked moong dal'],
];

export function proteinRows() {
  return PORTIONS.map(([slug, grams, portion, name]) => {
    const f = FOODS.find((x) => x.slug === slug);
    if (!f) throw new Error(`glp1Trainer: food "${slug}" not in lib/foods.ts`);
    return {
      slug,
      name: name ?? f.name,
      portion,
      protein: Math.round((f.per100g.protein * grams) / 100),
      kcal: Math.round((f.per100g.kcal * grams) / 100),
    };
  }).sort((a, b) => b.protein - a.protein);
}

export const ADJUSTMENTS = [
  { title: 'You feel sick or have barely eaten', text: 'Say so at the start, and your coach can make the session lighter.' },
  { title: 'Your dose has just gone up', text: 'Side effects are more likely at higher doses, so tell your coach the week it changes. That is a week to hold your weights steady, not chase a record.' },
  { title: 'You are full after a few bites', text: 'Your diet plan can use small meals through the day, with the protein part eaten first.' },
  { title: 'The scale is moving fast', text: 'Your reps and weights are logged as well. If they hold or climb while you get lighter, the training is doing its job.' },
];

export function solo36() {
  return offerRows(liveSale()).find((r) => !r.row.couple && r.row.sessions === 36)!;
}

export function glp1Faqs() {
  const p = solo36();
  return [
    {
      question: 'Should I do strength training while taking Ozempic, Wegovy or Mounjaro?',
      answer: 'For most people, yes, once their doctor agrees. A 2025 joint advisory from four US medical and nutrition societies says these medicines should be prescribed together with a structured exercise programme: strength training at least 3 times a week, plus at least 150 minutes of moderate aerobic exercise.',
    },
    {
      question: 'Will exercise stop me losing muscle on a GLP-1 medicine?',
      answer: 'It can reduce the loss, not rule it out. In a 40-week trial of 120 adults on tirzepatide, the group that also did strength training lost 3.6 kg of lean tissue, against 4.7 kg without it. Lean tissue is more than muscle alone. The training group also got stronger, while the other group got weaker.',
    },
    {
      question: 'Will strength training make me lose more weight on the medicine?',
      answer: 'Do not count on it. In the same trial both groups lost about 22 kg. What changed was strength and how much lean tissue was kept.',
    },
    {
      question: 'How much protein do I need on a GLP-1 medicine?',
      answer: 'The 2025 joint advisory gives 80 to 120 g a day as a simple target, and says protein alone is probably not enough to keep muscle without strength training. Ask your doctor or dietitian for your own number, especially if you have kidney disease.',
    },
    {
      question: 'Can I train if I also take insulin or other diabetes medicines?',
      answer: 'Ask your doctor first. Low blood sugar is more likely when semaglutide or tirzepatide is used with other diabetes medicines, and exercise can lower blood sugar too. Your doctor can tell you when to check it and what to keep nearby.',
    },
    {
      question: 'Does Coach Himanshu prescribe or advise on weight-loss medicines?',
      answer: 'No. He coaches training and food. Whether to take a medicine, the dose, side effects and when to stop are for your doctor or pharmacist.',
    },
    {
      question: 'How much does a live online trainer cost?',
      answer: `Three live sessions a week for 3 months (36 sessions) is ${formatINR(p.now)} today, about ${formatINR(p.perSession)} for each 60-minute session, with a diet plan included. Clients can join from any country.`,
    },
  ];
}
