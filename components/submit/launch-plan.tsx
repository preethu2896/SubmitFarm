'use client';

import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { availableSeats, canPreviewWeek, formatLaunchWeek, type LaunchPlan, type LaunchWeek } from '@/lib/launch-week-preview';

const benefits = {
  free: ['One free first-product launch per account', 'Earliest available Free week', 'A full week on the launch board', 'Community votes and feedback', 'Permanent product page'],
  premium: ['Reserved Premium launch seats', 'Choose an eligible launch week', 'Highlighted sponsored placement that week', 'Premium crown', 'No website badge required', 'Permanent product page', 'One-time payment per product'],
};

export function LaunchPlanPicker({ plan, onPlanChange, preferredWeek, onWeekChange }: {
  plan: LaunchPlan;
  onPlanChange: (plan: LaunchPlan) => void;
  preferredWeek: string;
  onWeekChange: (week: string) => void;
}) {
  const [weeks, setWeeks] = useState<LaunchWeek[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/launch-weeks', { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error('Availability unavailable');
        return response.json() as Promise<{ weeks: LaunchWeek[] }>;
      })
      .then(result => setWeeks(result.weeks))
      .catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [attempt]);

  const eligible = weeks?.filter(week => canPreviewWeek(week, plan)) ?? [];
  const chosen = eligible.find(week => plan === 'premium' && week.week_start === preferredWeek) ?? eligible[0];
  const earliestFree = weeks?.find(week => canPreviewWeek(week, 'free'));
  const weekLabel = (week: LaunchWeek, tier: LaunchPlan) => {
    const seats = availableSeats(week, tier);
    const status = week.is_live ? 'Live week' : week.closed ? 'Closed' : seats === 0 ? 'Full' : `${seats} seats left`;
    return `${formatLaunchWeek(week.week_start)} · ${status}`;
  };
  const unavailable = failed ? 'Availability is unavailable' : !weeks ? 'Checking availability…' : 'No available weeks';

  return (
    <>
      <div className="launch-week-field">
        <label htmlFor="launch-week">Launch week (UTC)</label>
        <select id="launch-week" value={chosen?.week_start ?? ''} disabled={plan === 'free' || !chosen}
          onChange={event => onWeekChange(event.target.value)}>
          {!chosen && <option value="">{unavailable}</option>}
          {weeks?.map(week => (
            <option key={week.week_start} value={week.week_start} disabled={!canPreviewWeek(week, plan)}>
              {weekLabel(week, plan)}
            </option>
          ))}
        </select>
        {failed && <button type="button" className="quiet-link" onClick={() => {
          setFailed(false);
          setAttempt(value => value + 1);
        }}>Retry availability</button>}
        {plan === 'free' && chosen && <p className="field-help">Free launches are assigned the earliest available week.</p>}
      </div>
      <fieldset className="launch-plan-grid">
        <legend className="sr-only">Launch plan preview</legend>
        {(['free', 'premium'] as const).map(tier => (
          <label key={tier} className={`launch-plan-card ${plan === tier ? 'is-selected' : ''} ${tier}`}>
            <span className="launch-plan-title">
              <input type="radio" name="launch-plan-preview" checked={plan === tier} onChange={() => onPlanChange(tier)} />
              <strong>{tier === 'free' ? 'Free' : 'Premium'}</strong>
              <span className="launch-plan-price">{tier === 'free' ? '$0' : '$15'}</span>
            </span>
            <span className="field-help">
              {tier === 'free' ? (earliestFree ? `Earliest Free week: ${formatLaunchWeek(earliestFree.week_start)}` : unavailable) : 'Recommended · One-time payment'}
            </span>
            <ul>{benefits[tier].map(benefit => <li key={benefit}><Check size={15} aria-hidden="true" />{benefit}</li>)}</ul>
          </label>
        ))}
      </fieldset>
    </>
  );
}
