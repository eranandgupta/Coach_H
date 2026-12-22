// Data for /personal-training-sessions-per-week. Targets "how many personal training
// sessions per week", "how often should I see a personal trainer", "personal trainer
// 3 times a week vs 6", "how many sessions with a personal trainer".
//
// Evidence used (and only this):
// - WHO 2020 guidelines (Bull et al., Br J Sports Med 2020, doi 10.1136/bjsports-2020-102955):
//   adults 150–300 min moderate or 75–150 min vigorous aerobic activity a week, plus
//   muscle-strengthening activity on 2 or more days a week.
// - Schoenfeld, Ogborn & Krieger 2016 (Sports Med, doi 10.1007/s40279-016-0543-8): training
//   a muscle group at least twice a week gave more hypertrophy than once a week.
// Package frequencies (3 or 6 a week) come from PACKAGES (sessions ÷ weeks); prices follow
// the sale on the India date through ptOffer.

import { formatINR } from '@/lib/pricing';
import { liveSale, offerRows, type OfferRow } from '@/lib/ptOffer';

export const FREQ_URL = 'https://coachhimanshu.com/personal-training-sessions-per-week';
export const FREQ_UPDATED = '2026-12-22';

export const WHO_URL = 'https://doi.org/10.1136/bjsports-2020-102955';
export const SCHOENFELD_URL = 'https://doi.org/10.1007/s40279-016-0543-8';

export function freqPackages() {
  const rows = offerRows(liveSale()).filter((r) => !r.row.couple);
  const at = (n: number) => rows.find((r) => r.row.sessions === n)!;
  return { three: [at(12), at(36)], six: [at(24), at(72)] };
}

export interface FreqOption {
  perWeek: string;
  suits: string[];
  week: { day: string; focus: string }[];
  pkgs: OfferRow[];
}

export function freqOptions(): FreqOption[] {
  const p = freqPackages();
  return [
    {
      perWeek: '3 sessions a week',
      suits: [
        'Beginners and people coming back after a break.',
        'Busy weeks: work, travel, family.',
        'Fat loss or general fitness, with walking on the other days.',
      ],
      week: [
        { day: 'Mon', focus: 'Full body, live session' },
        { day: 'Tue', focus: 'Walk or easy cardio' },
        { day: 'Wed', focus: 'Full body, live session' },
        { day: 'Thu', focus: 'Walk or rest' },
        { day: 'Fri', focus: 'Full body, live session' },
        { day: 'Sat', focus: 'Longer walk, sport or yoga' },
        { day: 'Sun', focus: 'Rest' },
      ],
      pkgs: p.three,
    },
    {
      perWeek: '6 sessions a week',
      suits: [
        'People who already train and want faster progress on muscle or strength.',
        'Anyone who wants a coach every training day for accountability.',
        'Short deadlines such as a wedding or an event, if recovery and sleep allow it.',
      ],
      week: [
        { day: 'Mon', focus: 'Upper body (push), live' },
        { day: 'Tue', focus: 'Lower body, live' },
        { day: 'Wed', focus: 'Upper body (pull), live' },
        { day: 'Thu', focus: 'Lower body, live' },
        { day: 'Fri', focus: 'Upper body, live' },
        { day: 'Sat', focus: 'Conditioning and core, live' },
        { day: 'Sun', focus: 'Rest' },
      ],
      pkgs: p.six,
    },
  ];
}

export const EVIDENCE: { claim: string; source: string; href: string }[] = [
  {
    claim: 'Adults should do muscle-strengthening activity on 2 or more days a week, plus 150–300 minutes of moderate (or 75–150 minutes of vigorous) aerobic activity.',
    source: 'WHO guidelines on physical activity, 2020',
    href: WHO_URL,
  },
  {
    claim: 'Training each muscle group at least twice a week built more muscle than once a week, in a meta-analysis of training studies.',
    source: 'Schoenfeld, Ogborn & Krieger, Sports Medicine, 2016',
    href: SCHOENFELD_URL,
  },
];

export function freqFaqs() {
  const p = freqPackages();
  const [m3, q3] = p.three;
  const [m6, q6] = p.six;
  return [
    {
      question: 'How many personal training sessions a week do I need?',
      answer: `For most people, 3 a week. Three full-body sessions train every muscle group three times a week, above the WHO minimum of 2 strength days. Choose 6 a week if you already train and want faster progress, or want a coach on every training day.`,
    },
    {
      question: 'Is once a week with a personal trainer enough?',
      answer:
        'Once a week is better than nothing, but research favours training each muscle group at least twice a week for muscle growth. If you can only book one session, ask your trainer for a plan to follow on your own on one or two other days.',
    },
    {
      question: 'How much do 3 and 6 sessions a week cost with Coach Himanshu?',
      answer: `3 a week: ${formatINR(m3.now)} for one month (12 sessions) or ${formatINR(q3.now)} for three months (36 sessions). 6 a week: ${formatINR(m6.now)} for one month (24 sessions) or ${formatINR(q6.now)} for three months (72 sessions). Each session is 60 minutes, live over video, with a diet plan included.`,
    },
    {
      question: 'Is training 6 days a week too much?',
      answer:
        'Not if the sessions are split so the same muscles are not trained hard on back-to-back days, and you sleep and eat enough to recover. Beginners usually do better starting with 3 a week.',
    },
    {
      question: 'What should I do on the days without a session?',
      answer:
        'Walk or do easy cardio to reach the WHO aerobic target of 150–300 minutes a week, and rest at least one day. Your diet plan applies every day, session or not.',
    },
    {
      question: 'Can I book sessions in my own time zone?',
      answer:
        'Yes. Live 1:1 sessions are booked across your package at times that suit you, including early mornings and late evenings, wherever you live.',
    },
  ];
}
