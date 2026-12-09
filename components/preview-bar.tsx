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
      <span>Fictional product catalog · Local drafts · No live tests or checkout</span>
    </div>
  );
}
