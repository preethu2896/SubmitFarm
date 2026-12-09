'use client';

import { useId, useRef, useState, type FormEvent } from 'react';
import { Globe } from 'lucide-react';
import { isPublicWebUrl, normalizeInputUrl } from '@/lib/drafts';

export function LaunchUrlForm(): React.JSX.Element {
  const inputId = useId();
  const [urlValue, setUrlValue] = useState('');
  const [error, setError] = useState('');
  const submittingRef = useRef(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    const candidate = normalizeInputUrl(urlValue);
    if (!isPublicWebUrl(candidate)) {
      event.preventDefault();
      setError('Enter a valid public HTTP or HTTPS website URL (for example, yourproduct.com).');
      return;
    }
    if (submittingRef.current) {
      event.preventDefault();
      return;
    }
    submittingRef.current = true;
    setError('');
  }

  return (
    <div className="launch-url-wrap">
      <form action="/submit" method="get" className="launch-url-form" onSubmit={handleSubmit} noValidate>
        <label htmlFor={inputId}>
          <Globe size={19} aria-hidden="true" />
          <span className="sr-only">Your product website</span>
          <input
            id={inputId}
            type="text"
            inputMode="url"
            name="url"
            required
            placeholder="yourproduct.com"
            aria-label="Your product website"
            aria-invalid={error ? 'true' : undefined}
            value={urlValue}
            onChange={e => {
              setUrlValue(e.target.value);
              if (error) setError('');
            }}
          />
        </label>
        <button type="submit">Prepare a launch</button>
      </form>
      {error && (
        <p className="launch-url-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
