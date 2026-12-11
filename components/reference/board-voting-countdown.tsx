'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { boardVotingWindow, formatVotingCountdown, VOTING_START_GRACE_MS, votingWeekLabel } from '@/lib/board-voting-window';

export function BoardVotingCountdown({ week, hasVoting, serverNow }: {
  week: string;
  hasVoting: boolean;
  serverNow: number;
}): React.JSX.Element {
  const router = useRouter();
  const [clock, setClock] = useState({ base: serverNow, now: serverNow });
  const lastRefresh = useRef(0);

  useEffect(() => {
    const started = performance.now();
    const interval = window.setInterval(() => {
      const now = serverNow + performance.now() - started;
      setClock({ base: serverNow, now });
      const status = boardVotingWindow(week, hasVoting, now);
      if ((status.phase === 'opening' || status.phase === 'closed')
        && (lastRefresh.current < status.target || now - status.target < VOTING_START_GRACE_MS)
        && now - lastRefresh.current >= 15_000) {
        lastRefresh.current = now;
        router.refresh();
      }
    }, 1000);
    return () => window.clearInterval(interval);
  }, [week, hasVoting, serverNow, router]);

  const now = clock.base === serverNow ? clock.now : serverNow;
  const status = boardVotingWindow(week, hasVoting, now);
  const phase = status.phase;
  const deadline = new Date(status.target);
  return (
    <p className={`board-voting-status is-${phase}`}>
      <span className="board-voting-dot" aria-hidden="true" />
      <span>
        {phase === 'live' ? `${votingWeekLabel(status.week)} is live. Voting closes in `
          : phase === 'upcoming' ? `${votingWeekLabel(status.week)} voting window opens in `
            : phase === 'closed' ? 'This week’s voting has closed.'
              : 'The voting window is opening. Published launches will appear here.'}
        {(phase === 'live' || phase === 'upcoming') && (
          <time role="timer" dateTime={deadline.toISOString()} title={deadline.toUTCString()}>
            {formatVotingCountdown(status.target - now)}
          </time>
        )}
      </span>
    </p>
  );
}
