'use client';

import Link from 'next/link';

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }): React.JSX.Element {
  return <div className="error-page"><h1>Something needs a little care.</h1><p>The page could not load. Try again, or return to the homepage.</p><button onClick={reset} className="button">Try again</button><Link href="/" className="subtle-link">Back to the farm</Link></div>;
}
