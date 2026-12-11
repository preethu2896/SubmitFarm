import { formatLaunchWeek } from '@/lib/launch-week-preview';

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
export const VOTING_START_GRACE_MS = 2 * 60 * 1000;

export function boardVotingWindow(week: string, hasVoting: boolean, now: number) {
  const start = Date.parse(`${week}T00:00:00Z`);
  const end = start + WEEK_MS;
  if (hasVoting && now < end) {
    return { phase: 'live', week, target: end } as const;
  }
  if (hasVoting) return { phase: 'closed', week, target: end } as const;
  if (now >= end || (now >= start && now - start < VOTING_START_GRACE_MS)) {
    return { phase: 'opening', week, target: now >= end ? end : start } as const;
  }
  return { phase: 'upcoming', week: new Date(end).toISOString().slice(0, 10), target: end } as const;
}

export function votingWeekLabel(week: string): string {
  return formatLaunchWeek(week).split(' · ')[0];
}

export function formatVotingCountdown(milliseconds: number): string {
  const seconds = Math.ceil(Math.max(0, milliseconds) / 1000);
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor(seconds / 3600) % 24;
  const minutes = Math.floor(seconds / 60) % 60;
  if (days) return `${days}d ${hours}h`;
  if (hours) return `${hours}h ${minutes}m`;
  return `${minutes}m ${seconds % 60}s`;
}
