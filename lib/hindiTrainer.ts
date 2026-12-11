// Data for /hindi-speaking-personal-trainer — targets "hindi speaking personal
// trainer online", "indian personal trainer online", "desi fitness coach" and the
// Hindi query "हिंदी में ऑनलाइन पर्सनल ट्रेनर", from Indians abroad and from NRIs
// booking sessions for parents back in India.
//
// Nothing here is hand-priced or hand-timed: session times come from
// slotTable() (IANA zones, daylight saving handled) and prices from
// lib/pricing.ts via lowestPerSession()/approxStart(). Coaching language
// (English + Hindi) is already stated site-wide in schema and llms.txt.

import { approxStart, getCountryBySlug, type CountryData } from '@/lib/countries';
import { getGlobalCity, lowestPerSession, plainName, slotTable, timeGap, type GlobalCity } from '@/lib/globalCities';

export const HINDI_TRAINER_URL = 'https://coachhimanshu.com/hindi-speaking-personal-trainer';
export const HINDI_TRAINER_UPDATED = '2026-12-11';

// One big Indian-diaspora city per region, in the order people search from.
const CITY_KEYS: [string, string][] = [
  ['usa', 'new-york'],
  ['usa', 'bay-area'],
  ['canada', 'toronto'],
  ['uk', 'london'],
  ['uae', 'dubai'],
  ['saudi-arabia', 'riyadh'],
  ['qatar', 'doha'],
  ['australia', 'sydney'],
  ['new-zealand', 'auckland'],
  ['malaysia', 'kuala-lumpur'],
  ['germany', 'berlin'],
];

export interface WorldRow {
  city: GlobalCity;
  country: CountryData;
  place: string;
  url: string;
  morning: { local: string; ist: string; istSummer?: string };
  evening: { local: string; ist: string; istSummer?: string };
  gapSentence: string;
  perSession: string;
  monthly: string;
}

export const WORLD_ROWS: WorldRow[] = CITY_KEYS.map(([c, s]) => {
  const city = getGlobalCity(c, s);
  const country = getCountryBySlug(c);
  if (!city || !country) throw new Error(`hindiTrainer: unknown city ${c}/${s}`);
  const slots = slotTable(city);
  // slotTable order: 6 am, 7 am, 12:30 pm, 6 pm, 7 pm, 8:30 pm
  return {
    city,
    country,
    place: plainName(city),
    url: `/online-fitness-coach/${c}/${s}`,
    morning: slots[1],
    evening: slots[4],
    gapSentence: timeGap(city).sentence,
    perSession: lowestPerSession(country),
    monthly: approxStart(country),
  };
});

/** Real Hinglish cues used in live sessions, with what they mean. */
export const CUES: { hinglish: string; devanagari: string; english: string; when: string }[] = [
  { hinglish: 'Saans andar, neeche jao', devanagari: 'साँस अंदर, नीचे जाओ', english: 'Breathe in, go down', when: 'Lowering into a squat or push-up' },
  { hinglish: 'Saans chhodo, upar aao', devanagari: 'साँस छोड़ो, ऊपर आओ', english: 'Breathe out, come up', when: 'The hard part of any rep' },
  { hinglish: 'Kamar seedhi rakho', devanagari: 'कमर सीधी रखो', english: 'Keep your back straight', when: 'Deadlifts, rows, hinges' },
  { hinglish: 'Pet tight karo', devanagari: 'पेट टाइट करो', english: 'Brace your core', when: 'Before every heavy rep and in planks' },
  { hinglish: 'Ghutne panjon ki seedh mein', devanagari: 'घुटने पंजों की सीध में', english: 'Knees in line with your toes', when: 'Squats and lunges' },
  { hinglish: 'Edi zameen par', devanagari: 'एड़ी ज़मीन पर', english: 'Heels on the floor', when: 'Squats, when the heels lift' },
  { hinglish: 'Chhaati upar', devanagari: 'छाती ऊपर', english: 'Chest up', when: 'Squats and rows' },
  { hinglish: 'Kandhe neeche aur peeche', devanagari: 'कंधे नीचे और पीछे', english: 'Shoulders down and back', when: 'Presses, rows, pull-downs' },
  { hinglish: 'Dheere neeche, control mein', devanagari: 'धीरे नीचे, कंट्रोल में', english: 'Slow on the way down', when: 'Every lowering phase' },
  { hinglish: 'Bas do aur', devanagari: 'बस दो और', english: 'Just two more', when: 'The last reps of a set' },
];

export const WHY_LANGUAGE: { title: string; body: string }[] = [
  {
    title: 'Cues land faster',
    body: 'In a live session the coach corrects you mid-rep. "Kamar seedhi" reaches you quicker than translating "neutral spine" in your head, so the correction happens on this rep, not the next set.',
  },
  {
    title: 'Your food, your words',
    body: 'Talking about dal, sabzi, roti and what gets cooked at home on Sundays is easier in the language you eat it in. The meal plan is built around that food, with portions set for your goal.',
  },
  {
    title: 'Parents are comfortable too',
    body: 'Many clients book sessions for a parent in India or a parent visiting them abroad. Coaching in Hindi means mum or dad can follow every instruction without a translator on the call.',
  },
  {
    title: 'Mix as you like',
    body: 'Sessions run in Hindi, English or the Hinglish most of us actually speak. You choose; the coach follows.',
  },
];

export const HINDI_FAQS: { question: string; answer: string }[] = [
  {
    question: 'हिंदी बोलने वाला ऑनलाइन पर्सनल ट्रेनर कहाँ मिलेगा?',
    answer: 'कोच हिमांशु NASM-सर्टिफ़ाइड फ़िटनेस कोच हैं और लाइव 1-ऑन-1 वीडियो ट्रेनिंग हिंदी, अंग्रेज़ी या हिंग्लिश में करवाते हैं। आप भारत में हों या विदेश में, सेशन आपके लोकल टाइम पर बुक होते हैं।',
  },
  {
    question: 'क्या विदेश में रहते हुए हिंदी में ट्रेनिंग ले सकते हैं?',
    answer: 'हाँ। अमेरिका, कनाडा, यूके, खाड़ी देश, ऑस्ट्रेलिया और दूसरे देशों के क्लाइंट वीडियो कॉल पर हिंदी में ट्रेनिंग लेते हैं। पेमेंट इंटरनेशनल कार्ड से भारतीय रुपये में होता है।',
  },
  {
    question: 'क्या मैं अपने माता-पिता के लिए सेशन बुक कर सकता हूँ?',
    answer: 'हाँ। आप विदेश से पेमेंट करके भारत में रह रहे माता-पिता के लिए सेशन बुक कर सकते हैं। उनके लिए जोड़ों पर कम ज़ोर वाली, धीरे-धीरे बढ़ने वाली ट्रेनिंग बनती है, और BP, शुगर या घुटने के दर्द जैसी स्थिति हो तो पहले डॉक्टर की सलाह ज़रूरी है।',
  },
  {
    question: 'डाइट प्लान में घर का खाना मिलेगा?',
    answer: 'हाँ। प्लान दाल, रोटी, चावल, सब्ज़ी, पनीर, दही, अंडा, चिकन और मछली के आसपास बनता है, आपके लक्ष्य के हिसाब से मात्रा तय होती है। वेज, एगिटेरियन, नॉन-वेज और वीगन, चारों विकल्प हैं।',
  },
];
