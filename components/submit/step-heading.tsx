import type { ReactNode } from 'react';

export function SubmitStepHeading({ step, label, id, title, description }: {
  step: number; label: string; id: string; title: ReactNode; description: string;
}): React.JSX.Element {
  return <header className="wizard-panel-head">
    <p className="wizard-step-context"><span>{String(step).padStart(2, '0')}</span>{label}</p>
    <h1 id={id}>{title}</h1>
    <p className="field-help">{description}</p>
  </header>;
}

export function SubmitSectionHeading({ title, description }: {
  title: string; description?: string;
}): React.JSX.Element {
  return <header className="wizard-section-heading"><h2>{title}</h2>{description && <p>{description}</p>}</header>;
}
