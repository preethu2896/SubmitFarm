import type { ReactNode } from 'react';

export function SubmitStepHeading({ step, label, id, title, description, compact = false }: {
  step: number; label: string; id: string; title: ReactNode; description?: string; compact?: boolean;
}): React.JSX.Element {
  return <header className="wizard-panel-head">
    {!compact && <p className="wizard-step-context"><span>{String(step).padStart(2, '0')}</span>{label}</p>}
    <h1 id={id}>{title}</h1>
    {!compact && description && <p className="field-help">{description}</p>}
  </header>;
}
