import { Code2 } from 'lucide-react';
import type { TechBrandIcon } from '@/lib/technologies';

function safeBrandFill(hex: string): string {
  const clean = hex.replace(/^#/, '');
  if (!/^[0-9a-f]{6}$/i.test(clean)) return '#1a1a1a';
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  // Avoid washed-out yellow/cyan/white paths on #ffffff chips
  return luminance > 0.76 ? '#1a1a1a' : `#${clean}`;
}

export function TechnologyBrandIcon({
  icon,
  size = 14,
}: {
  icon?: TechBrandIcon | null;
  size?: number;
}): React.JSX.Element {
  if (!icon) {
    return <Code2 size={size} className="tech-fallback-icon" aria-hidden="true" />;
  }
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={safeBrandFill(icon.hex)}
      aria-hidden="true"
      className="tech-brand-svg"
    >
      <path d={icon.path} />
    </svg>
  );
}
