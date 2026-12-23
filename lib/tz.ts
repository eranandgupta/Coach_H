// Small time-zone helpers with no other imports, so client components can use them cheaply.

export const INDIA_ZONE = 'Asia/Kolkata';
const DAY = 1440;

/** UTC offset of an IANA zone in minutes at an instant (daylight saving included). */
export function zoneOffset(timeZone: string, at: Date): number {
  const p: Record<string, number> = {};
  new Intl.DateTimeFormat('en-US', {
    timeZone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric',
  }).formatToParts(at).forEach((x) => { p[x.type] = Number(x.value); });
  const local = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute);
  return Math.round((local - Math.floor(at.getTime() / 60000) * 60000) / 60000);
}

/** Minutes India is ahead of the zone (negative = the zone is ahead of India). */
export const indiaGap = (timeZone: string, at: Date) => zoneOffset(INDIA_ZONE, at) - zoneOffset(timeZone, at);

/** 450 → "7:30 am". Wraps past midnight. */
export function clock(minutes: number): string {
  const t = ((minutes % DAY) + DAY) % DAY;
  const h = Math.floor(t / 60);
  return `${h % 12 || 12}:${String(t % 60).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
}

/** Same, with "next day" / "previous day" when the date differs. */
export function clockWithDay(minutes: number): string {
  return clock(minutes) + (minutes >= DAY ? ' next day' : minutes < 0 ? ' previous day' : '');
}

/** 330 → "5 h 30 min". */
export function hoursText(minutes: number): string {
  const a = Math.abs(minutes);
  return `${Math.floor(a / 60)} h${a % 60 ? ` ${a % 60} min` : ''}`;
}
