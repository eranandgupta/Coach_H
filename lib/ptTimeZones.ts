// Data for /online-personal-trainer-time-zones. Targets "online personal trainer time zone",
// "online personal trainer for USA / UK / Canada / Australia from India", "7 am New York in India time".
//
// Every time is computed from IANA zones, daylight saving included. The coach's working hours are
// NOT published anywhere on the site, so the page only says what a local time is in India and that
// the slot is agreed in the consultation. Never promise a slot here.

import { COUNTRIES } from '@/lib/countries';
import { clock, clockWithDay, hoursText, indiaGap, zoneOffset } from '@/lib/tz';

export const TZ_URL = 'https://coachhimanshu.com/online-personal-trainer-time-zones';
export const TZ_UPDATED = '2026-12-24';

const PLACES: { name: string; country: string; timeZone: string; city?: string }[] = [
  { name: 'New York', country: 'usa', timeZone: 'America/New_York', city: 'new-york' },
  { name: 'Chicago', country: 'usa', timeZone: 'America/Chicago', city: 'chicago' },
  { name: 'San Francisco', country: 'usa', timeZone: 'America/Los_Angeles', city: 'bay-area' },
  { name: 'Toronto', country: 'canada', timeZone: 'America/Toronto', city: 'toronto' },
  { name: 'Calgary', country: 'canada', timeZone: 'America/Edmonton', city: 'calgary' },
  { name: 'Vancouver', country: 'canada', timeZone: 'America/Vancouver', city: 'vancouver' },
  { name: 'London', country: 'uk', timeZone: 'Europe/London', city: 'london' },
  { name: 'Dublin', country: 'ireland', timeZone: 'Europe/Dublin', city: 'dublin' },
  { name: 'Berlin', country: 'germany', timeZone: 'Europe/Berlin', city: 'berlin' },
  { name: 'Amsterdam', country: 'netherlands', timeZone: 'Europe/Amsterdam', city: 'amsterdam' },
  { name: 'Johannesburg', country: 'south-africa', timeZone: 'Africa/Johannesburg', city: 'johannesburg' },
  { name: 'Dubai', country: 'uae', timeZone: 'Asia/Dubai', city: 'dubai' },
  { name: 'Riyadh', country: 'saudi-arabia', timeZone: 'Asia/Riyadh', city: 'riyadh' },
  { name: 'Doha', country: 'qatar', timeZone: 'Asia/Qatar', city: 'doha' },
  { name: 'Kuwait City', country: 'kuwait', timeZone: 'Asia/Kuwait', city: 'kuwait-city' },
  { name: 'Muscat', country: 'oman', timeZone: 'Asia/Muscat', city: 'muscat' },
  { name: 'Manama', country: 'bahrain', timeZone: 'Asia/Bahrain', city: 'manama' },
  { name: 'Port Louis', country: 'mauritius', timeZone: 'Indian/Mauritius' },
  { name: 'Singapore', country: 'singapore', timeZone: 'Asia/Singapore' },
  { name: 'Kuala Lumpur', country: 'malaysia', timeZone: 'Asia/Kuala_Lumpur', city: 'kuala-lumpur' },
  { name: 'Hong Kong', country: 'hong-kong', timeZone: 'Asia/Hong_Kong' },
  { name: 'Tokyo', country: 'japan', timeZone: 'Asia/Tokyo', city: 'tokyo' },
  { name: 'Sydney', country: 'australia', timeZone: 'Australia/Sydney', city: 'sydney' },
  { name: 'Auckland', country: 'new-zealand', timeZone: 'Pacific/Auckland', city: 'auckland' },
];

/** The year the table describes: from 1 December, next year. */
export const tzYear = (now = new Date()) => now.getUTCFullYear() + (now.getUTCMonth() === 11 ? 1 : 0);

const MORNING = 7 * 60;
const EVENING = 19 * 60;
// "Daytime in India" for the overlap column.
const INDIA_FROM = 6 * 60;
const INDIA_TO = 22 * 60;
const inIndiaDay = (m: number) => {
  const t = ((m % 1440) + 1440) % 1440;
  return t >= INDIA_FROM && t <= INDIA_TO;
};

export interface TzRow {
  name: string;
  country: string;
  timeZone: string;
  href: string;
  gap: string;
  morning: string;
  evening: string;
  overlap: string;
  /** Both 7 am and 7 pm local fall between 6 am and 10 pm in India, all year. */
  easy: boolean;
}

export function tzRows(year = tzYear()): TzRow[] {
  return PLACES.map((p) => {
    const c = COUNTRIES.find((x) => x.slug === p.country);
    if (!c) throw new Error(`ptTimeZones: unknown country ${p.country}`);
    const jan = indiaGap(p.timeZone, new Date(Date.UTC(year, 0, 15)));
    const jul = indiaGap(p.timeZone, new Date(Date.UTC(year, 6, 15)));
    // India's lead is largest in the city's standard time (winter), smaller in daylight saving.
    const winter = Math.max(jan, jul);
    const summer = Math.min(jan, jul);
    const gaps = winter === summer ? [winter] : [winter, summer];
    const both = (f: (gap: number) => string) => gaps.map(f).join(' / ');
    return {
      name: p.name,
      country: c.country,
      timeZone: p.timeZone,
      href: `/online-fitness-coach/${p.country}${p.city ? `/${p.city}` : ''}`,
      gap: both((g) => `${hoursText(g)} ${g >= 0 ? 'ahead' : 'behind'}`),
      morning: both((g) => clockWithDay(MORNING + g)),
      evening: both((g) => clockWithDay(EVENING + g)),
      overlap: both((g) => `${clock(INDIA_FROM - g)} to ${clock(INDIA_TO - g)}`),
      easy: gaps.every((g) => inIndiaDay(MORNING + g) && inIndiaDay(EVENING + g)),
    };
  });
}

/** Days the clocks change in a zone during a year, found from the zone data itself. */
function changeDates(timeZone: string, year: number): string[] {
  const out: string[] = [];
  let prev = zoneOffset(timeZone, new Date(Date.UTC(year, 0, 1, 12)));
  for (let d = 2; d <= 365; d++) {
    const at = new Date(Date.UTC(year, 0, d, 12));
    const off = zoneOffset(timeZone, at);
    if (off !== prev) out.push(at.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' }));
    prev = off;
  }
  return out;
}

export function clockChanges(year = tzYear()) {
  return [
    { place: 'USA and Canada (most areas)', timeZone: 'America/New_York' },
    { place: 'UK and Ireland', timeZone: 'Europe/London' },
    { place: 'Germany and the Netherlands', timeZone: 'Europe/Berlin' },
    { place: 'Sydney and Melbourne', timeZone: 'Australia/Sydney' },
    { place: 'New Zealand', timeZone: 'Pacific/Auckland' },
  ].map((z) => {
    const dates = changeDates(z.timeZone, year);
    if (dates.length !== 2) throw new Error(`ptTimeZones: expected 2 clock changes for ${z.timeZone}, got ${dates.length}`);
    return { place: z.place, dates };
  });
}

export function tzFaqs(year = tzYear()) {
  const rows = tzRows(year);
  const get = (n: string) => rows.find((r) => r.name === n)!;
  const easy = rows.filter((r) => r.easy).map((r) => r.name);
  const [ny, ldn, syd] = [get('New York'), get('London'), get('Sydney')];
  return [
    {
      question: 'Can I train with an online personal trainer in India if I live in the USA, UK or Australia?',
      answer: 'Yes. Live 1:1 sessions with Coach Himanshu are 60-minute video calls, booked in your own local time. You agree the time in a free consultation before you pay. Sessions can be in English or Hindi.',
    },
    {
      question: 'What time is 7 am in New York, London or Sydney in India?',
      answer: `7 am in New York is ${ny.morning.replace(' / ', ' in India in winter and ')} in summer. 7 am in London is ${ldn.morning.replace(' / ', ' in winter and ')} in summer. 7 am in Sydney is ${syd.morning.replace(' / ', ' in winter and ')} in summer. Winter and summer mean the seasons in that city.`,
    },
    {
      question: 'Which places overlap best with India for live training?',
      answer: `In ${easy.slice(0, -1).join(', ')} and ${easy[easy.length - 1]}, both 7 am and 7 pm fall between 6 am and 10 pm in India all year. In North America, mornings and later evenings line up with daytime in India. In Europe, mornings and afternoons do.`,
    },
    {
      question: 'What happens to my session time when the clocks change?',
      answer: 'India does not change its clocks, so the gap with your city moves by one hour. Before the change, agree with your coach whether to keep your usual local time or move the session.',
    },
    {
      question: 'How do I pay for sessions from abroad?',
      answer: 'Prices are in Indian rupees and international Visa and Mastercard cards are accepted at checkout. Your bank converts the amount to your currency.',
    },
  ];
}
