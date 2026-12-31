// Data for /new-year-fitness-resolutions: "fitness resolutions", "New Year's resolution ideas",
// "how to keep a New Year's resolution", "Quitter's Day". Worldwide English, so no India-only food
// or price wording here. The 12-week programme itself lives on /new-year-fitness-plan.
//
// Research read from the abstracts on Europe PMC, 2026-12-30:
//  - Oscarsson 2020 (OSCARSSON): approach 58.9% vs avoidance 47.1% at one year. "The group that
//    received some support was exclusively and significantly more successful compared to the other two."
//  - Silva 2018, PLOS ONE, 13 RCTs of if-then planning for physical activity: effect 0.25
//    (95% CI 0.05 to 0.45), only in the subgroup whose plans were reinforced.
//  - Strava x Runna, reported 18 Dec 2026: Quitter's Day is Tuesday 12 January 2027.
// Not used: "66 days to form a habit" (not confirmed at source) and "80% fail by February".

import { YEAR, OSCARSSON } from '@/lib/newYearFitness';
import type { ResolutionGoal } from '@/lib/resolutionText';

export const RES_URL = 'https://coachhimanshu.com/new-year-fitness-resolutions';
export const RES_PUBLISHED = '2026-12-30';

export const SILVA = {
  cite: 'Silva and colleagues, PLOS ONE, 2018',
  url: 'https://doi.org/10.1371/journal.pone.0206294',
  trials: 13,
};

/** Strava names a new date each year. Add the year here when it is announced. */
export const QUITTERS_DAY: Record<number, { date: string; url: string }> = {
  2027: {
    date: 'Tuesday 12 January 2027',
    url: 'https://endurance.biz/2026/industry-news/strava-x-runna-data-pinpoints-second-tuesday-of-january-as-quitters-day/',
  },
};
export const quitters = QUITTERS_DAY[YEAR];

export const GOALS: ResolutionGoal[] = [
  { key: 'strong', label: 'Get stronger', action: 'do a 30-minute strength workout', backup: 'do 10 minutes of squats, push-ups and planks at home', days: [0, 2, 4], time: 420 },
  { key: 'weight', label: 'Lose weight', action: 'walk for 30 minutes and write down what I eat', backup: 'walk for 10 minutes after dinner', days: [0, 1, 3, 5], time: 1110 },
  { key: 'run', label: 'Run a 5K', action: 'run and walk for 25 minutes', backup: 'walk fast for 10 minutes', days: [1, 3, 6], time: 420 },
  { key: 'eat', label: 'Eat better', action: 'cook a dinner with a protein food and two vegetables', backup: 'add a protein food and a vegetable to lunch', days: [0, 1, 2, 3], time: 1140 },
  { key: 'restart', label: 'Start again after a break', action: 'exercise for 15 minutes', backup: 'do 5 minutes before breakfast', days: [0, 2, 5], time: 420 },
];

export interface Idea { text: string; busy: string }
export const IDEAS: { title: string; items: Idea[]; link: { href: string; label: string } }[] = [
  {
    title: 'Get stronger',
    link: { href: '/workout-plans', label: 'Free workout plans' },
    items: [
      { text: 'Do two full-body strength workouts a week', busy: 'One set of each exercise' },
      { text: 'Do my first full push-up by the end of March', busy: 'Five push-ups against a wall or table' },
      { text: 'Write down the weight and reps for every set', busy: 'Note only the last set' },
      { text: 'Learn to squat, hinge, push and pull with good form', busy: 'Practise one move with no weight' },
    ],
  },
  {
    title: 'Move more',
    link: { href: '/tools', label: 'Free fitness calculators' },
    items: [
      { text: 'Walk for 30 minutes on five days a week', busy: 'Three 10-minute walks' },
      { text: 'Run a 5K in spring, starting with run-walk sessions', busy: 'Walk the same route' },
      { text: 'Take every phone call on my feet', busy: 'Stand up for the first five minutes' },
      { text: 'Stretch for 10 minutes on Sunday evening', busy: 'Two stretches before bed' },
    ],
  },
  {
    title: 'Eat better',
    link: { href: '/calorie-calculator', label: 'Calorie calculator' },
    items: [
      { text: 'Eat a protein food at every meal', busy: 'Eggs, yoghurt or tinned beans count' },
      { text: 'Fill half my dinner plate with vegetables', busy: 'Use frozen vegetables' },
      { text: 'Cook at home on four nights a week', busy: 'Cook double and eat it twice' },
      { text: 'Plan one dessert at the weekend and enjoy it', busy: 'Share it' },
    ],
  },
  {
    title: 'Lose weight',
    link: { href: '/new-year-fitness-plan', label: '12-week plan and goal calculator' },
    items: [
      { text: 'Write down what I eat for the first two weeks', busy: 'Take a photo of each meal' },
      { text: 'Weigh myself on the same morning each week', busy: 'Measure my waist once a month' },
      { text: 'Walk for 10 minutes after dinner', busy: 'Walk around the block' },
      { text: 'Drink water with meals on weekdays', busy: 'Swap one sweet drink a day' },
    ],
  },
  {
    title: 'Sleep and recover',
    link: { href: '/fitness-coaching-for/working-professionals', label: 'Coaching for busy workers' },
    items: [
      { text: 'Be in bed by 11 pm from Sunday to Thursday', busy: 'Put the phone in another room' },
      { text: 'Take one full rest day every week', busy: 'An easy walk is fine' },
      { text: 'Get up at the same time every weekday', busy: 'Stay within an hour at weekends' },
      { text: 'Pack my gym bag the night before', busy: 'Put my shoes by the door' },
    ],
  },
];
export const IDEA_COUNT = IDEAS.reduce((n, g) => n + g.items.length, 0);

export const JANUARY: { when: string; what: string }[] = [
  { when: 'Before 1 January', what: 'Write one resolution with days and a time. Put the first two weeks in your calendar.' },
  { when: 'Week 1', what: 'Make every workout easier than you think it should be. Turning up is the goal.' },
  { when: 'Week 2', what: 'Keep the same days. Use your short version when work or travel gets in the way.' },
  { when: 'Weeks 3 and 4', what: 'Add a little: one more rep, five more minutes or slightly more weight.' },
  { when: 'End of January', what: 'Count the days you kept. If you missed more than half, cut the plan to a size you can keep.' },
];

export function resolutionFaqs() {
  return [
    {
      question: `What is a good fitness resolution for ${YEAR}?`,
      answer: 'One that names an action, the days and a time. For example: "I will do a 30-minute strength workout on Monday, Wednesday and Friday at 7 am." You can tell each week whether you kept it, which you cannot do with "get fit".',
    },
    {
      question: "How do I keep a New Year's fitness resolution?",
      answer: `Choose something to do, not something to stop. In a study of ${OSCARSSON.n.toLocaleString('en-US')} people, ${OSCARSSON.approach}% of people with "do this" goals said they were successful after a year, against ${OSCARSSON.avoidance}% with "avoid this" goals. Then fix the days, decide in advance what you will do after a missed day, and ask someone to check in with you.`,
    },
    ...(quitters
      ? [{
          question: `When is Quitter's Day in ${YEAR}?`,
          answer: `Strava and its running app Runna name ${quitters.date}. Many websites use the second Friday of January instead, which is 8 January in 2027. Neither date is a rule. If you have missed a few days by then, do your short version the next day and carry on.`,
        }]
      : []),
    {
      question: 'How many days a week should a beginner exercise?',
      answer: 'Two or three strength workouts a week, plus walking, is a good start. The World Health Organization advises adults to do muscle-strengthening activity on at least 2 days a week and 150 to 300 minutes of moderate activity. You can build up to that over several weeks.',
    },
    {
      question: 'I missed the first week of January. Is it too late?',
      answer: 'No. Pick your days and start on the next one. Do not add the missed workouts to the new week. Start at the easy level you planned for week 1.',
    },
    {
      question: 'Can an online personal trainer help me keep a resolution from another country?',
      answer: 'Yes. Coach Himanshu trains clients live, one-on-one, by video in English or Hindi, and sessions are booked in your local time. You have fixed days, someone expecting you and your form corrected as you train. The first consultation is free.',
    },
    {
      question: 'Who should see a doctor before starting?',
      answer: 'Ask a doctor first if you are pregnant, have a heart condition, diabetes or an injury, take regular medicine, or get chest pain, dizziness or unusual breathlessness when you move.',
    },
  ];
}
