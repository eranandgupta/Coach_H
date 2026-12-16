// Data for /online-personal-training-first-session — what happens from enquiry to the end of
// the first live 1:1 session, plus a home setup checklist. Targets "what to expect first
// online personal training session", "how to set up for online personal training",
// "online personal training camera setup", "equipment needed for online personal training".
//
// Every process step describes the real flow on this site: free WhatsApp consultation →
// checkout → login emailed → pre-assessment form (/assessment) → the coach posts the session
// join link (Zoom / Google Meet) in the client dashboard (components/LiveSessionWidget.tsx) →
// 60-minute session. Wording follows lib/personalTraining.ts PT_FAQS. Setup tips are
// practical advice, not health claims.

export const FS_URL = 'https://coachhimanshu.com/online-personal-training-first-session';
export const FS_UPDATED = '2026-12-16';

export const STEPS: { title: string; body: string }[] = [
  {
    title: 'Free consultation on WhatsApp',
    body: 'Tell the coach your goal, training experience, injuries, schedule, time zone and the equipment you have. You get a package recommendation. No payment needed.',
  },
  {
    title: 'Enrol and get your login',
    body: 'Pay online at checkout (international cards work). Your login for the Coach Himanshu app is emailed to you straight away; check Spam if you do not see it.',
  },
  {
    title: 'Fill in the assessment',
    body: 'A short form in the app: body measurements, health history, injuries, food habits and goals. The coach reads it before your first session, so the first call is not spent on paperwork.',
  },
  {
    title: 'Book the first session',
    body: 'Pick a time that suits you, early morning or late evening, in your own time zone. Usually within a day or two of enrolling.',
  },
  {
    title: 'Join from your dashboard',
    body: 'The video link (Zoom or Google Meet) appears in your app dashboard. Open it a few minutes early to check your camera and sound.',
  },
];

// Phases from PT_FAQS ("you warm up, train through your programmed workout with live coaching
// and form correction, and finish with feedback and next steps") and the first-call note in
// lib/newYearPT.ts QUARTER_PLAN. Deliberately no minute-by-minute split.
export const SESSION_FLOW: { title: string; body: string }[] = [
  { title: 'Check-in', body: 'The coach goes over your assessment with you: goal, injuries, equipment and schedule.' },
  { title: 'Warm-up', body: 'Mobility and light sets to get you ready to train.' },
  { title: 'Main workout', body: 'In the first session you learn the main movements at an easy weight, with the coach watching every rep on camera and correcting your form as you go.' },
  { title: 'Feedback and next steps', body: 'What went well, what to practise, and what to do before the next session.' },
];

export const SETUP: { title: string; body: string }[] = [
  { title: 'Phone or laptop on a stand', body: 'Place it at about hip height, 2–3 metres away, so your whole body is in frame standing and lying down. Landscape works best.' },
  { title: 'Light in front of you', body: 'Face the window or a lamp, not away from it, so the coach can see your joints clearly.' },
  { title: 'Clear a 2 × 2 metre space', body: 'Enough to lie down, step back and lift without hitting furniture. A mat helps on hard floors.' },
  { title: 'Stable internet', body: 'Wi-Fi close to the router, or mobile data with a good signal. Turn off downloads on other devices during the session.' },
  { title: 'Sound', body: 'Phone speaker on loud or earphones with a mic, so you can hear cues while you move.' },
  { title: 'Water, towel and shoes', body: 'Train in proper shoes for standing work. Keep water within reach.' },
];

export const EQUIPMENT: { level: string; items: string; note: string }[] = [
  { level: 'Nothing at all', items: 'Bodyweight only', note: 'Squats, lunges, push-ups, hinges and core work. Enough to start, especially for beginners.' },
  { level: 'A small home kit', items: 'A pair of adjustable dumbbells, a resistance band, a mat', note: 'Covers most strength work at home and lets the weight go up week by week.' },
  { level: 'A gym', items: 'Whatever your gym has', note: 'Prop your phone on a bench or rack. The coach programmes around the machines and weights available.' },
];

export const FIRST_SESSION_FAQS = [
  {
    question: 'What happens in the first online personal training session?',
    answer: 'With Coach Himanshu the first live session is 60 minutes on video: a check-in on your assessment (goal, injuries, equipment, schedule), a warm-up, then the main movements at an easy weight with the coach correcting your form on every rep, and feedback with next steps at the end.',
  },
  {
    question: 'How do I set up my camera for online personal training?',
    answer: 'Put your phone or laptop on a stand at about hip height, 2 to 3 metres away, in landscape, so your whole body is visible standing and lying down. Face the light, clear about 2 by 2 metres of floor, and keep the volume up so you hear cues while you move.',
  },
  {
    question: 'What equipment do I need for online personal training?',
    answer: 'None to start. Sessions are programmed around what you have: bodyweight only, a small home kit such as adjustable dumbbells and a resistance band, or a full gym. Tell the coach your setup at the free consultation.',
  },
  {
    question: 'Which app is used for the live sessions?',
    answer: 'The session runs on a video call, usually Zoom or Google Meet. The join link appears in your Coach Himanshu app dashboard, so you do not need to search through messages for it.',
  },
  {
    question: 'How soon can I start after paying?',
    answer: 'Your login is emailed straight after payment. Fill in the assessment form in the app and book your first session, usually within a day or two of enrolling.',
  },
  {
    question: 'Can I do the first session if I live outside India?',
    answer: 'Yes. Sessions are booked in your own time zone, the link works anywhere, and international cards are accepted at checkout. The diet plan is adjusted to food you can buy where you live.',
  },
];
