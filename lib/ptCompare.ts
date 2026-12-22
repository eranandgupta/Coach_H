// Data for /online-vs-in-person-personal-trainer. Targets "online vs in person personal
// trainer", "is online personal training worth it", "online personal trainer vs gym trainer",
// "personal trainer or online plan".
//
// Compares three ways to train: an in-person trainer at a gym, Coach Himanshu's live 1:1
// online sessions, and his Personalised Coaching plans (no live sessions). Coach Himanshu's
// prices come only from lib/pricing.ts and follow the sale running on the India date
// (same rule as checkout). No in-person price figures: rates vary by city and gym, so the
// page gives questions to ask instead. Feature wording follows lib/plans.ts and PT_FAQS.

import { applyPercent, formatINR, getSaleIST, planPrice, salePercentFor, type PlanName } from '@/lib/pricing';
import { liveSale, offerRows } from '@/lib/ptOffer';

export const CMP_URL = 'https://coachhimanshu.com/online-vs-in-person-personal-trainer';
export const CMP_UPDATED = '2026-12-22';

/** Price of a plan today (India date), after any automatic sale discount. */
function priceToday(name: PlanName): number {
  return applyPercent(planPrice(name), salePercentFor(getSaleIST(), name));
}

export function comparePrices() {
  const rows = offerRows(liveSale());
  const live12 = rows.find((r) => !r.row.couple && r.row.sessions === 12)!;
  const live72 = rows.find((r) => !r.row.couple && r.row.sessions === 72)!;
  return {
    live12,
    live72,
    kickstart: priceToday('Kickstart Plan'),
    home: priceToday('Home Workout'),
  };
}

export interface CompareRow {
  topic: string;
  inPerson: string;
  live: string;
  plan: string;
}

export function compareRows(): CompareRow[] {
  const p = comparePrices();
  return [
    {
      topic: 'Who watches your reps',
      inPerson: 'The trainer, standing next to you.',
      live: 'Coach Himanshu, live on a video call, for the whole 60-minute session.',
      plan: 'Nobody during the workout. You follow the plan and the video tutorials on your own.',
    },
    {
      topic: 'Form correction',
      inPerson: 'Spoken cues, plus hands-on cues if you are comfortable with that.',
      live: 'Spoken cues in real time, from what the camera shows.',
      plan: 'Weekly 1-on-1 consultation (4 a month on gym plans, 2 a month on the home plan).',
    },
    {
      topic: 'Spotting heavy lifts',
      inPerson: 'Yes. The trainer can spot you.',
      live: 'No. Nobody can spot you through a screen.',
      plan: 'No.',
    },
    {
      topic: 'Where you train',
      inPerson: 'At that trainer’s gym.',
      live: 'Home, your gym, a hotel: anywhere with a camera and internet.',
      plan: 'Anywhere.',
    },
    {
      topic: 'When you train',
      inPerson: 'In the trainer’s free slots at that gym.',
      live: 'Sessions you book across your package, in your own time zone.',
      plan: 'Whenever you like.',
    },
    {
      topic: 'Diet plan',
      inPerson: 'Depends on the trainer. Ask.',
      live: 'Personalised diet plan included.',
      plan: 'Personalised diet plan included.',
    },
    {
      topic: 'If you move or travel',
      inPerson: 'You usually need a new trainer.',
      live: 'Same coach, same plan.',
      plan: 'Same coach, same plan.',
    },
    {
      topic: 'Price',
      inPerson: 'Varies a lot by city and gym. Ask for the price per session.',
      live: `${formatINR(p.live12.now)} for 12 sessions (${formatINR(p.live12.perSession)} a session), down to ${formatINR(p.live72.perSession)} a session on 72.`,
      plan: `From ${formatINR(p.kickstart)} for one month (Kickstart Plan).`,
    },
  ];
}

export const CHOOSE: { title: string; points: string[] }[] = [
  {
    title: 'Choose an in-person trainer if',
    points: [
      'You want someone to spot you on near-maximum lifts.',
      'You want hands-on cues, not only spoken ones.',
      'You cannot set up a camera with room to show your whole body.',
      'You simply train better with a person in the room, and there is a trainer you trust near you.',
    ],
  },
  {
    title: 'Choose live 1:1 online if',
    points: [
      'You want a coach watching every rep and correcting your form, without the commute.',
      'You travel, move cities, or live outside India and want to keep the same coach.',
      'You want sessions at early-morning or late-evening hours in your own time zone.',
      'You want the diet plan and training from the same person, in English or Hindi.',
    ],
  },
  {
    title: 'Choose a Personalised Coaching plan if',
    points: [
      'You already know how to do the main lifts with good form.',
      'You will train on your own and need a plan, a diet and someone to check in with.',
      'You want the lowest price and do not need a coach on every session.',
    ],
  },
];

export const LIMITS: { title: string; body: string }[] = [
  {
    title: 'No spotting',
    body: 'If you train alone, pick loads you can finish safely without a spotter, use safety pins or a rack where you have one, and tell the coach what you have in the consultation.',
  },
  {
    title: 'The camera only sees what you show it',
    body: 'Place the phone or laptop at hip height, side-on for squats and deadlifts, with your whole body in frame. A poor angle hides the mistakes a coach needs to see.',
  },
  {
    title: 'You need a steady connection',
    body: 'A frozen video means missed cues. Train on Wi-Fi where you can, and keep the phone charging.',
  },
  {
    title: 'Injuries need a clinician first',
    body: 'If you are recovering from an injury or surgery, get clearance from your doctor or physiotherapist before you start, online or in person.',
  },
];

export const ASK_LOCAL: string[] = [
  'What does one session cost, and how long is it?',
  'Is a diet plan included, or extra?',
  'Do I also need a gym membership to train with you?',
  'What happens to unused sessions if I travel or fall ill?',
  'What certification do you hold?',
];

export function compareFaqs() {
  const p = comparePrices();
  return [
    {
      question: 'Is online personal training as good as in-person training?',
      answer:
        'Live online 1:1 training gives you the main things a personal trainer does: a coach watching your reps, correcting your form as you go and setting your programme. What it cannot give is physical spotting or hands-on cues. If you need those, train in person; for most people training for fat loss, muscle or general fitness, live online works well.',
    },
    {
      question: 'Is an online personal trainer cheaper than a gym trainer?',
      answer: `It depends on your city and gym, so compare the price per session. With Coach Himanshu, live 1:1 training is ${formatINR(p.live12.now)} for 12 sixty-minute sessions (${formatINR(p.live12.perSession)} a session), down to ${formatINR(p.live72.perSession)} a session on the 72-session package, with a diet plan included.`,
    },
    {
      question: 'Can an online trainer really correct my form?',
      answer:
        'Yes, on a live video call, as long as the camera shows your whole body. Coach Himanshu watches each rep and gives spoken cues in real time. Side-on camera angles work best for squats, deadlifts and presses.',
    },
    {
      question: 'What is the difference between live 1:1 training and a Personalised Coaching plan?',
      answer: `Live 1:1 means a 60-minute video session with Coach Himanshu on every training day, plus a diet plan and WhatsApp support. A Personalised Coaching plan gives you a customised workout and diet plan, video tutorials, weekly 1-on-1 consultations and WhatsApp support, but you train on your own. Plans start at ${formatINR(p.kickstart)} for one month.`,
    },
    {
      question: 'Can I do online personal training at my gym?',
      answer:
        'Yes. Set your phone on a stand or bench where it can see you, wear earphones, and the coach trains you through your session at the gym.',
    },
    {
      question: 'Do I need equipment for live online training?',
      answer:
        'No. Sessions are programmed around what you have: a full gym, a few dumbbells at home, or just bodyweight. Tell the coach your setup in the free consultation.',
    },
  ];
}
