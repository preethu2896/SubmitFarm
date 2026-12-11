'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowUp } from 'lucide-react';
import type { WeeklyVoteMode } from '@/lib/products/weekly-votes';

function VoteCount({ count }: { count: number }): React.JSX.Element {
  return <><strong>{count}</strong><span>{count === 1 ? 'vote' : 'votes'}</span></>;
}

export function WeeklyVote({ productId, name, voteCount, mode }: {
  productId: string;
  name: string;
  voteCount: number;
  mode: WeeklyVoteMode;
}): React.JSX.Element {
  if (mode === 'guest') {
    return <Link href="/signin?returnTo=%2F" className="test-count weekly-vote" aria-label={`Sign in to upvote ${name}`}>
      <ArrowUp size={14} aria-hidden="true" /><VoteCount count={voteCount} />
    </Link>;
  }
  if (mode === 'own' || mode === 'unavailable') {
    return <div className="test-count" title={mode === 'own' ? 'You cannot vote for your own product.' : 'Voting unavailable'}>
      <VoteCount count={voteCount} />
    </div>;
  }
  return <WeeklyVoteButton productId={productId} name={name} voted={mode === 'voted'} voteCount={voteCount} />;
}

function WeeklyVoteButton({ productId, name, voteCount, voted }: {
  productId: string;
  name: string;
  voteCount: number;
  voted: boolean;
}): React.JSX.Element {
  const router = useRouter();
  const [accepted, setAccepted] = useState({ voted, voteCount });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => setAccepted({ voted, voteCount }), [voted, voteCount]);

  async function submitVote(): Promise<void> {
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/votes/weekly', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, voted: !accepted.voted }),
      });
      if (response.status === 401) {
        router.push('/signin?returnTo=%2F');
        return;
      }
      const result = await response.json();
      if (!response.ok) {
        setError(result.message ?? 'Could not update your vote. Try again.');
        if (result.error === 'VOTING_CLOSED') router.refresh();
        return;
      }
      setAccepted({ voted: result.voted, voteCount: result.voteCount });
      router.refresh();
    } catch {
      setError('Could not update your vote. Try again.');
    } finally {
      setBusy(false);
    }
  }

  const actionText = accepted.voted ? `Remove upvote for ${name}` : `Upvote ${name}`;
  return <div className="weekly-vote-control">
    <button type="button" className="test-count weekly-vote" aria-label={actionText} aria-pressed={accepted.voted}
      disabled={busy} onClick={() => void submitVote()}>
      <ArrowUp size={14} aria-hidden="true" /><VoteCount count={accepted.voteCount} />
    </button>
    {error && <p role="alert" className="weekly-vote-error">{error}</p>}
  </div>;
}
