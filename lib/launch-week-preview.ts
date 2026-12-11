export type LaunchPlan = 'free' | 'premium';

export type LaunchWeek = {
  week_start: string;
  is_live: boolean;
  closed: boolean;
  free_remaining: number;
  premium_remaining: number;
};

export function availableSeats(week: LaunchWeek, plan: LaunchPlan): number {
  return plan === 'free' ? week.free_remaining : week.premium_remaining;
}

export function canPreviewWeek(week: LaunchWeek, plan: LaunchPlan): boolean {
  return !week.is_live && !week.closed && availableSeats(week, plan) > 0;
}

export function currentLaunchWeekStart(now = new Date()): string {
  const monday = new Date(now);
  monday.setUTCDate(monday.getUTCDate() - ((monday.getUTCDay() + 6) % 7));
  return monday.toISOString().slice(0, 10);
}

const weekDates = new Intl.DateTimeFormat('en-US', {
  month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC',
});

export function formatLaunchWeek(start: string): string {
  const monday = new Date(start + 'T00:00:00Z');
  const sunday = new Date(monday);
  sunday.setUTCDate(monday.getUTCDate() + 6);
  const thursday = new Date(monday);
  thursday.setUTCDate(monday.getUTCDate() + 3);
  const yearStart = Date.UTC(thursday.getUTCFullYear(), 0, 1);
  const weekNumber = Math.floor((thursday.getTime() - yearStart) / 604800000) + 1;
  return `Week ${weekNumber} · ${weekDates.formatRange(monday, sunday)}`;
}
