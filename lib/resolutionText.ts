// The one sentence the resolution builder writes. Pure, so the page can render the same example.

export const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export interface ResolutionGoal {
  key: string;
  label: string;
  /** Follows "I will". */
  action: string;
  /** Follows "If I miss a day, I will", before "the next day". */
  backup: string;
  days: number[];
  time: number;
}

export function joinAnd(list: string[]): string {
  return list.length < 2 ? list.join('') : `${list.slice(0, -1).join(', ')} and ${list[list.length - 1]}`;
}

export function resolutionText(year: number, g: Pick<ResolutionGoal, 'action' | 'backup'>, days: number[], time: string): string {
  const when = days.length === 7 ? 'every day' : `on ${joinAnd([...days].sort((a, b) => a - b).map((d) => WEEKDAYS[d]))}`;
  return `In ${year}, I will ${g.action} ${when} at ${time}. If I miss a day, I will ${g.backup} the next day.`;
}
