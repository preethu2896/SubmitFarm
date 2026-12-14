'use client';

import { usePathname } from 'next/navigation';

export function PreviewBar(): React.JSX.Element | null {
  const pathname = usePathname() ?? '';
  if (pathname === '/' || pathname === '/submit' || pathname === '/submit-to-directories') {
    return null;
  }
  return (
    <div className="preview-bar">
      <strong>Build preview</strong>
      <span>Founding launches are open · Premium checkout is in development</span>
    </div>
  );
}
