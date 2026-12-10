'use client';

import { usePathname } from 'next/navigation';

export function PreviewBar(): React.JSX.Element | null {
  const pathname = usePathname() ?? '';
  if (pathname === '/' || pathname === '/submit') {
    return null;
  }
  return (
    <div className="preview-bar">
      <strong>Build preview</strong>
      <span>Product preparation is available · Weekly booking and checkout are coming later</span>
    </div>
  );
}
