// New Year fitness plan — /new-year-fitness-plan hub + /new-year-fitness-plan/[who]
//
// Targets resolution-season searches (December planning, January starts, mid-January
// restarts) from India and the diaspora. Every kg figure uses the same 0.5–1 kg/week
// rate as the wedding pages (LOSS_RATE), every price comes from lib/plans.ts via
// individualPlanPicks(), and every internal link is checked by newYearIssues() at build.
//
// Research quoted (both read from the official abstracts via Europe PMC, 2026-11-25):
//  - Norcross, Mrykalo & Blagys (2002), J Clin Psychol 58(4):397–405, doi:10.1002/jclp.1151.
//    159 resolvers vs 123 comparable non-resolvers, followed 6 months: "at six months, 46% of
//    the resolvers were continuously successful compared to 4% of the nonresolvers".
//    "Self-efficacy, skills to change, and readiness to change assessed before January 1 all
//    predicted positive outcome for resolvers." Weight loss and exercise were among the most
//    prevalent goals.
//  - Oscarsson, Carlbring, Andersson & Rozental (2020), PLOS ONE, doi:10.1371/journal.pone.0234097.
//    N = 1066. "At a one-year follow-up, 55% of responders considered themselves successful";
//    approach-oriented goals 58.9% vs avoidance-oriented 47.1%; the most popular resolutions
//    "regarded physical health, weight loss, and eating habits".
// Deliberately NOT used (no primary source): "92% fail", "80% quit by February", "only 8%
// succeed", and the 7,700 kcal-per-kg rule.

import { LOSS_RATE, individualPlanPicks, inr, type PlanPick } from '@/lib/weddingFitness';
import { WORKOUT_PLANS } from '@/lib/workoutPlans';
import { DIET_PLANS } from '@/lib/dietPlans';
import { getGoalBySlug } from '@/lib/ptGoals';
import { getAudienceBySlug } from '@/lib/audiences';

export const NY_BASE = 'https://coachhimanshu.com/new-year-fitness-plan';
export const NY_UPDATED = '2026-11-25';

/** The year being planned for: from July on, people are planning next year's resolution. */
export function targetYear(now = new Date()): number {
  return now.getMonth() >= 6 ? now.getFullYear() + 1 : now.getFullYear();
}
export const YEAR = targetYear();

export const NORCROSS = {
  cite: 'Norcross, Mrykalo & Blagys, Journal of Clinical Psychology, 2002',
  url: 'https://doi.org/10.1002/jclp.1151',
  resolvers: 159,
  nonResolvers: 123,
  resolverSuccess: 46,
  nonResolverSuccess: 4,
};
export const OSCARSSON = {
  cite: 'Oscarsson, Carlbring, Andersson & Rozental, PLOS ONE, 2020',
  url: 'https://doi.org/10.1371/journal.pone.0234097',
  n: 1066,
  oneYearSuccess: 55,
  approach: 58.9,
  avoidance: 47.1,
};

export const kgRange = (weeks: number) =>
  `${Math.round(weeks * LOSS_RATE.low * 10) / 10}–${Math.round(weeks * LOSS_RATE.high * 10) / 10} kg`;

// ---------- The 12-week plan ----------

export interface Phase { weeks: string; name: string; text: string }

export const PHASES: Phase[] = [
  {
    weeks: 'Weeks 1–2',
    name: 'Start small',
    text: 'Two or three strength sessions a week at an easy weight, a daily walk, and protein at every meal. Write down what you eat for a week before cutting anything. The goal is to turn up, not to be sore.',
  },
  {
    weeks: 'Weeks 3–6',
    name: 'Build the habit',
    text: 'Move to the full workout plan and set a calorie target from the calculator. Add a rep or a little weight each week. This is where mid-January motivation dips; the routine you built in weeks 1–2 carries you through.',
  },
  {
    weeks: 'Weeks 7–10',
    name: 'Push',
    text: 'Keep adding load. Weigh in on the same morning each week and take waist measurements. If the weekly average has not moved for two weeks, trim about 150–200 kcal or add daily steps, not both.',
  },
  {
    weeks: 'Weeks 11–12',
    name: 'Lock it in',
    text: 'Review the numbers: weight, waist, lifts, steps. Keep what worked, drop what did not, and set the next 12 weeks. A resolution becomes a lifestyle when it survives a second block.',
  },
];

/** "Do this" resolutions beat "stop that" ones (Oscarsson 2020). Coaching rewrites. */
export const APPROACH_REWRITES: { avoid: string; approach: string }[] = [
  { avoid: 'Stop eating junk food', approach: 'Fill half the plate with sabzi or salad and add dal, paneer, curd, eggs or chicken at lunch and dinner' },
  { avoid: 'Stop being lazy', approach: 'Walk for 30 minutes after dinner, five days a week' },
  { avoid: 'Lose 15 kg', approach: 'Train three times a week and log your food every day for 12 weeks' },
  { avoid: 'No more sweets', approach: 'Have one planned sweet on Sunday and enjoy it' },
  { avoid: 'Stop skipping the gym', approach: 'Book Monday, Wednesday and Friday at 7 am like a meeting' },
];

/** Checkpoints counted from 1 January of the target year. */
export function checkpoints(year = YEAR) {
  const start = Date.UTC(year, 0, 1);
  const leap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
  return [
    { label: `31 January ${year}`, end: Date.UTC(year, 0, 31) },
    { label: `${leap ? 29 : 28} February ${year}`, end: Date.UTC(year, 1, leap ? 29 : 28) },
    { label: `31 March ${year}`, end: Date.UTC(year, 2, 31) },
    { label: `30 June ${year}`, end: Date.UTC(year, 5, 30) },
  ].map((c) => {
    const weeks = Math.floor((c.end - start) / (7 * 864e5));
    return { label: c.label, weeks, range: kgRange(weeks) };
  });
}

// New Year pages send the live 1:1 pick to the dedicated New Year 1:1 page.
export const nyPlanPicks = (): PlanPick[] =>
  individualPlanPicks(12).map((p) => (p.href === '/online-personal-trainer' ? { ...p, href: '/new-year-personal-trainer' } : p));

// ---------- Audience pages ----------

export interface NyFaq { question: string; answer: string }
export interface NyAudience {
  slug: string;
  name: string;          // "Weight loss"
  navLabel: string;      // "New Year weight loss plan"
  metaTitle: string;
  metaDescription: string;
  h1: string;
  h1Accent: string;
  intro: string;
  focus: { title: string; text: string }[];
  workoutPlans: string[]; // /workout-plans slugs
  dietKcal: number[];     // /diet-plans levels (veg + non-veg both linked)
  coachingGoal: string;   // /online-personal-trainer/for/<goal>
  related: { href: string; label: string }[];
  keywords: string[];
  faqs: NyFaq[];
}

const twelve = kgRange(12);

export const NY_AUDIENCES: NyAudience[] = [
  {
    slug: 'weight-loss',
    name: 'Weight loss',
    navLabel: 'New Year weight loss plan',
    metaTitle: `New Year Weight Loss Plan ${YEAR}: 12 Weeks, Indian Diet`,
    metaDescription: `A 12-week New Year weight loss plan with an Indian diet and a gym or home workout. Realistic loss: ${twelve} by the end of March. Free calculator, free consultation.`,
    h1: `New Year Weight Loss Plan ${YEAR},`,
    h1Accent: 'Built to Last Past January',
    intro: 'Most January diets are too strict to survive February. This plan starts small, uses the Indian food you already eat, and pairs a calorie target with strength training so the weight that comes off is fat, not muscle.',
    focus: [
      { title: 'A calorie target, not a banned list', text: 'Roti, rice, dal and sabzi all fit. Portions are set from your calorie target, so nothing is off the menu for 12 weeks.' },
      { title: 'Protein at every meal', text: 'Dal, paneer, curd, eggs, chicken or fish at each meal keeps you full on fewer calories and protects muscle while you lose fat.' },
      { title: 'Strength first, cardio second', text: 'Four strength days and two cardio days. Walking every day adds more than an hour of hard cardio once a week.' },
      { title: 'Weekly numbers', text: 'Same-day weigh-ins and waist measurements show the trend through the normal day-to-day ups and downs of water weight.' },
    ],
    workoutPlans: ['fat-loss-workout-plan', 'home-workout-plan-without-equipment'],
    dietKcal: [1500, 1800],
    coachingGoal: 'weight-loss',
    related: [{ href: '/tools/calorie-deficit-calculator', label: 'Calorie deficit calculator' }, { href: '/calories', label: 'Indian food calorie chart' }],
    keywords: ['new year weight loss plan', `weight loss plan ${YEAR}`, 'new year diet plan indian', 'january weight loss plan', '12 week weight loss plan'],
    faqs: [
      { question: 'How much weight can I lose by March?', answer: `At a steady 0.5–1 kg a week, about ${twelve} in the 12 weeks from 1 January to the end of March. People with more to lose often lose faster in the first two weeks, partly water.` },
      { question: 'What is the best New Year diet for Indians?', answer: 'One you can keep in February: your usual Indian meals in measured portions, protein at every meal, half the plate vegetables, and fewer fried snacks and sweetened drinks. Strict detox or juice plans rarely last past January.' },
      { question: 'Do I need to go to a gym?', answer: 'No. The home plan needs only bodyweight; a gym or a pair of dumbbells makes it easier to keep progressing after the first few months.' },
    ],
  },
  {
    slug: 'beginners',
    name: 'Beginners',
    navLabel: 'New Year gym plan for beginners',
    metaTitle: `New Year Gym Plan for Beginners ${YEAR}: Your First 12 Weeks`,
    metaDescription: 'Joining the gym this New Year? A 12-week beginner plan: what to do on day one, 3 full-body days a week, how to progress, and a simple Indian diet. Free.',
    h1: 'New Year Gym Plan for Beginners,',
    h1Accent: 'Your First 12 Weeks',
    intro: 'January is the busiest month in most gyms and the easiest month to quit. This plan gives a beginner exactly what to do in each session for 12 weeks, with machines and dumbbells first so you learn safely.',
    focus: [
      { title: 'Three full-body days', text: 'Every muscle trained three times a week, which is how a beginner learns the lifts fastest.' },
      { title: 'Learn before you load', text: 'The first two weeks are for form, at weights that feel easy. Every exercise links to a step-by-step guide.' },
      { title: 'No gym? Same plan at home', text: 'A bodyweight version covers the same muscle groups if the gym is too far or too crowded in January.' },
      { title: 'Track every set', text: 'Write down weight and reps. Seeing numbers go up is what keeps beginners training in February.' },
    ],
    workoutPlans: ['beginner-gym-workout-plan', 'home-workout-plan-without-equipment'],
    dietKcal: [1800, 2000],
    coachingGoal: 'beginners',
    related: [{ href: '/exercises', label: 'Exercise library (form guides)' }, { href: '/tools/protein-calculator', label: 'Protein calculator' }],
    keywords: ['new year gym plan for beginners', 'gym plan for beginners', 'first time gym workout plan', 'beginner workout plan january', 'how to start gym'],
    faqs: [
      { question: 'What should I do on my first day at the gym?', answer: 'A short warm-up, then the Day 1 session at weights that feel easy: two or three sets of each exercise. Ask staff to show you the machines. Leave feeling you could have done more.' },
      { question: 'How many days a week should a beginner go to the gym?', answer: 'Three. It is enough to train every muscle group often and leaves rest days to recover. Most beginners who start with five or six days burn out by February.' },
      { question: 'When will I see results?', answer: 'Strength usually goes up within the first few weeks as you learn the lifts. Visible changes in the mirror take longer, typically 8–12 weeks of steady training and eating.' },
    ],
  },
  {
    slug: 'women',
    name: 'Women',
    navLabel: 'New Year fitness plan for women',
    metaTitle: `New Year Fitness Plan for Women ${YEAR}: 12 Weeks`,
    metaDescription: 'A New Year fitness plan for women: 3 strength days, a vegetarian-friendly Indian diet, and guidance for PCOS and thyroid. Gym or home. Free consultation.',
    h1: 'New Year Fitness Plan for Women,',
    h1Accent: 'Stronger by Spring',
    intro: 'Strength training, enough protein and a realistic calorie target do more than any January detox. This plan is built for women balancing work, family and the gym, with vegetarian Indian meals and room for PCOS or thyroid.',
    focus: [
      { title: 'Lifting, not just cardio', text: 'Three strength days a week with extra glute and leg work. Lifting makes most women look leaner and firmer, not bulky.' },
      { title: 'Vegetarian protein that works', text: 'Paneer, curd, dal, soya and milk spread across the day, so the protein target is reachable without supplements.' },
      { title: 'PCOS and thyroid aware', text: 'Training and diet set around the condition, with realistic targets. Separate guides cover both.' },
      { title: 'Built around your week', text: 'Sessions under an hour, at home or in a gym, scheduled around work and family.' },
    ],
    workoutPlans: ['gym-workout-plan-for-women', 'home-workout-plan-without-equipment'],
    dietKcal: [1500, 1800],
    coachingGoal: 'toning',
    related: [{ href: '/fitness-coaching-for/women', label: 'Fitness coaching for women' }, { href: '/online-personal-trainer/for/pcos', label: 'PCOS training guide' }],
    keywords: ['new year fitness plan for women', 'workout plan for women', 'women weight loss plan indian', 'new year resolution for women fitness', 'female gym plan'],
    faqs: [
      { question: 'What is a good New Year fitness resolution for women?', answer: 'An action you can repeat, not a number: "lift three times a week and eat protein at every meal" is easier to keep than "lose 10 kg", and it gets you to the number.' },
      { question: 'Can I follow this plan with PCOS or thyroid?', answer: 'Usually yes, and strength training is often recommended for both. Follow your doctor\'s advice on medication and tests; the PCOS and thyroid guides on this site explain how the training is set up.' },
      { question: 'Will lifting weights make me bulky?', answer: 'No. Building large muscles takes years of training and eating in a surplus. On a normal or reduced diet, lifting makes most women look leaner and firmer.' },
    ],
  },
  {
    slug: 'over-40',
    name: 'Over 40',
    navLabel: 'New Year fitness plan after 40',
    metaTitle: `New Year Fitness Plan After 40 (${YEAR}): Strength, Joints, Energy`,
    metaDescription: 'Starting fitness after 40 this New Year? A joint-friendly 12-week plan: strength 3 days a week, daily walking, and an Indian diet. Safe progressions. Free consultation.',
    h1: 'New Year Fitness Plan After 40,',
    h1Accent: 'Strong, Not Sore',
    intro: 'After 40 the goal shifts from looking fit to staying strong, mobile and pain-free for decades. This plan starts gently, protects knees and back, and builds strength steadily, with the same Indian food the rest of the family eats.',
    focus: [
      { title: 'Strength is the priority', text: 'Muscle and strength matter more with every decade. Three short full-body sessions a week keep them.' },
      { title: 'Joint-friendly choices', text: 'Machines, goblet squats and supported rows before heavy barbell lifts. Separate guides cover knee pain and back pain.' },
      { title: 'Blood pressure and sugar', text: 'If you manage blood pressure or blood sugar, check with your doctor before starting and bring your readings to your coach.' },
      { title: 'Recovery counts', text: 'Sleep, rest days and a slower build-up are part of the plan, not a sign of going easy.' },
    ],
    workoutPlans: ['beginner-gym-workout-plan', 'dumbbell-workout-plan-at-home'],
    dietKcal: [1500, 1800],
    coachingGoal: 'beginners',
    related: [{ href: '/fitness-coaching-for/seniors', label: 'Coaching for 50+' }, { href: '/online-personal-trainer/for/knee-pain', label: 'Training with knee pain' }, { href: '/online-personal-trainer/for/back-pain', label: 'Training with back pain' }, { href: '/online-personal-trainer/for/high-blood-pressure', label: 'Training with high blood pressure' }, { href: '/online-personal-trainer/for/diabetes', label: 'Training with type 2 diabetes' }],
    keywords: ['fitness after 40', 'new year fitness plan after 40', 'workout plan for over 40', 'start gym after 40', 'weight loss after 40 indian'],
    faqs: [
      { question: 'Is it too late to start working out at 40 or 50?', answer: 'No. Strength and fitness improve at any age with steady training. Start with lighter weights and fewer sets, and build up over the first month.' },
      { question: 'Should I see a doctor before starting?', answer: 'Yes if you have a heart condition, high blood pressure, diabetes, joint problems or have not exercised for a long time. Tell your coach what the doctor says.' },
      { question: 'How often should I train after 40?', answer: 'Three strength sessions a week and a daily walk suit most people. Leave a rest day between strength sessions while you build up.' },
    ],
  },
  {
    slug: 'nri',
    name: 'NRIs abroad',
    navLabel: 'New Year fitness plan for NRIs',
    metaTitle: `New Year Fitness Plan for NRIs (${YEAR}): Indian Diet, Your Time Zone`,
    metaDescription: 'A New Year fitness plan for Indians abroad: an Indian diet from local supermarket food, home or gym workouts, and online coaching in your time zone. Prices in your currency.',
    h1: 'New Year Fitness Plan for NRIs,',
    h1Accent: 'Indian Food, Your Time Zone',
    intro: 'Living abroad makes January resolutions harder: long winters, office lunches and family food that local diet apps do not understand. This plan uses Indian meals you can cook from a local supermarket and coaching scheduled in your time zone.',
    focus: [
      { title: 'Indian diet, local groceries', text: 'Dal, paneer, curd, eggs, chicken, rice and roti, with swaps for what your supermarket stocks.' },
      { title: 'Winter-proof training', text: 'A home dumbbell plan for dark, cold months, and a gym plan for when you can get there.' },
      { title: 'Coaching in your time zone', text: 'Live sessions booked at your local time, WhatsApp support, and prices shown in your currency.' },
      { title: 'Trips home planned in', text: 'Weddings and visits to India are built into the plan, so a trip does not undo the work.' },
    ],
    workoutPlans: ['dumbbell-workout-plan-at-home', 'upper-lower-split-workout-plan'],
    dietKcal: [1800, 2000],
    coachingGoal: 'weight-loss',
    related: [{ href: '/online-fitness-coach', label: 'Online coaching by country' }, { href: '/online-fitness-coach/prices', label: 'Prices in your currency' }],
    keywords: ['nri fitness coach', 'indian fitness coach online usa', 'indian diet plan abroad', 'new year fitness plan nri', 'online fitness coach for indians abroad'],
    faqs: [
      { question: 'Can I get coaching in my time zone?', answer: 'Yes. Live sessions are booked at your local time, and plans and check-ins run on WhatsApp, wherever you live.' },
      { question: 'Can I follow an Indian diet abroad?', answer: 'Yes. The diet is built from foods most supermarkets stock: lentils, rice, flour, paneer or tofu, yoghurt, eggs, chicken and frozen vegetables.' },
      { question: 'How do I pay from outside India?', answer: 'International Visa and Mastercard cards are accepted at checkout, and the prices page shows every plan in your currency.' },
    ],
  },
  {
    slug: 'restart',
    name: 'Restart',
    navLabel: 'Restart your New Year fitness plan',
    metaTitle: 'Fell Off Your New Year Resolution? A 2-Week Restart Plan',
    metaDescription: 'Missed a week, or quit in mid-January? A 2-week plan to restart your workouts and diet without starting from zero, with simple rules for missed days. Free.',
    h1: 'Fell Off Your Resolution?',
    h1Accent: 'Restart in 2 Weeks',
    intro: 'Missing a week is normal. Quitting because you missed a week is the real problem. This restart plan picks up where you left off at a lower volume, rebuilds the routine in two weeks, and gives you rules for the next time life gets in the way.',
    focus: [
      { title: 'Week 1: half the work', text: 'Two sessions, one set fewer per exercise and weights about 20% lighter than before. Walk daily. Eat your normal meals, with protein at each one.' },
      { title: 'Week 2: back to the plan', text: 'Three sessions at your old sets, with weights just below where you stopped. Restart food logging.' },
      { title: 'Missed-day rules', text: 'Missed one session: do the next one as planned. Missed a week: repeat your last full week. Missed three weeks or more: run this restart again.' },
      { title: 'Fix the reason, not the willpower', text: 'Most people stop because of time, travel or soreness. Move sessions to a time you can keep, plan a travel workout, and start lighter.' },
    ],
    workoutPlans: ['beginner-gym-workout-plan', 'home-workout-plan-without-equipment'],
    dietKcal: [1500, 1800],
    coachingGoal: 'weight-loss',
    related: [{ href: '/workout-plans', label: 'All workout plans' }, { href: '/tools/tdee-calculator', label: 'TDEE calculator' }],
    keywords: ['restart fitness after break', 'fell off new year resolution', 'how to get back to the gym', 'quit gym restart', 'restart diet after binge'],
    faqs: [
      { question: 'How do I get back into working out after a break?', answer: 'Start at about half your old volume for a week, with lighter weights, then return to your full plan in week two. Coming back too hard leads to soreness and a second break.' },
      { question: 'I quit my resolution in January. Should I wait for next year?', answer: 'No. A resolution can start on any Monday. In one study, people who made a resolution were far more likely to be succeeding six months later than people who wanted to change but put it off, so make a new plan now rather than waiting.' },
      { question: 'I overate for a week. Do I need to cut calories hard?', answer: 'No. Go back to your normal calorie target the next day. Cutting very low to make up for it usually leads to another binge.' },
    ],
  },
];

export const getNyAudience = (slug: string) => NY_AUDIENCES.find((a) => a.slug === slug);

export const dietLinks = (kcals: number[]) =>
  kcals.flatMap((k) => DIET_PLANS.filter((d) => d.kcal === k).map((d) => ({ href: `/diet-plans/${d.slug}`, label: `${k} kcal ${d.diet === 'veg' ? 'vegetarian' : 'non-veg'}` })));
export const workoutLink = (slug: string) => {
  const p = WORKOUT_PLANS.find((w) => w.slug === slug);
  return p ? { href: `/workout-plans/${p.slug}`, label: p.name } : undefined;
};

// ---------- Hub ----------

export function hubFaqs(): NyFaq[] {
  const cp = checkpoints();
  return [
    { question: `How much weight can I lose by March ${YEAR}?`, answer: `At a steady, safe rate of 0.5–1 kg a week, about ${cp[2].range} between 1 January and 31 March, and up to ${cp[3].range} by the end of June. The upper end applies mainly to people with a lot to lose; for most people the rate slows as they get lighter.` },
    { question: 'Do New Year resolutions actually work?', answer: `They can. In a study of ${NORCROSS.resolvers} people who made a resolution and ${NORCROSS.nonResolvers} who wanted to change but did not, ${NORCROSS.resolverSuccess}% of resolvers were still succeeding at six months, against ${NORCROSS.nonResolverSuccess}% of non-resolvers (Norcross et al., 2002). In a 2020 study of ${OSCARSSON.n.toLocaleString('en-IN')} people, ${OSCARSSON.oneYearSuccess}% considered themselves successful after a year.` },
    { question: 'How should I word my fitness resolution?', answer: `As something to do, not something to stop. In the 2020 study, approach goals ("walk 30 minutes a day") succeeded more often than avoidance goals ("stop eating junk"): ${OSCARSSON.approach}% vs ${OSCARSSON.avoidance}%.` },
    { question: 'When should I start my New Year fitness plan?', answer: 'Plan it in December and start in the first week of January. In the 2002 study, confidence, skills and readiness measured before 1 January predicted who succeeded, so the planning you do now matters.' },
    { question: 'What if I miss a week in January?', answer: 'Do not restart from zero or wait for next year. Repeat your last full week at a slightly lower weight and carry on. The restart plan on this site lays out the two weeks step by step.' },
  ];
}

// ---------- Build-time checks ----------

export function newYearIssues(): string[] {
  const issues: string[] = [];
  const slugs = new Set<string>();
  for (const a of NY_AUDIENCES) {
    if (slugs.has(a.slug)) issues.push(`${a.slug}: duplicate slug`);
    slugs.add(a.slug);
    for (const w of a.workoutPlans) if (!workoutLink(w)) issues.push(`${a.slug}: unknown workout plan ${w}`);
    for (const k of a.dietKcal) if (!DIET_PLANS.some((d) => d.kcal === k)) issues.push(`${a.slug}: no ${k} kcal diet plan`);
    if (!getGoalBySlug(a.coachingGoal)) issues.push(`${a.slug}: unknown coaching goal ${a.coachingGoal}`);
    for (const r of a.related) {
      const m = r.href.match(/^\/fitness-coaching-for\/(.+)$/);
      if (m && !getAudienceBySlug(m[1])) issues.push(`${a.slug}: unknown audience ${r.href}`);
      const g = r.href.match(/^\/online-personal-trainer\/for\/(.+)$/);
      if (g && !getGoalBySlug(g[1])) issues.push(`${a.slug}: unknown goal page ${r.href}`);
    }
    if (a.faqs.length < 3) issues.push(`${a.slug}: needs 3+ FAQs`);
  }
  return issues;
}

export { inr };
