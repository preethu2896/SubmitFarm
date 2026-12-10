export type MedalRank = 1 | 2 | 3;
export type MedalVariant = 'gold' | 'silver' | 'bronze';

const MEDAL_ASSETS: Record<MedalVariant, { src: string; width: number; height: number; defaultLabel: string }> = {
  gold: { src: '/medals/gold.png', width: 207, height: 256, defaultLabel: '#1 Gold medal' },
  silver: { src: '/medals/silver.png', width: 209, height: 256, defaultLabel: '#2 Silver medal' },
  bronze: { src: '/medals/bronze.png', width: 210, height: 256, defaultLabel: '#3 Bronze medal' },
};

export function rankToMedalVariant(rank: MedalRank): MedalVariant {
  if (rank === 1) return 'gold';
  if (rank === 2) return 'silver';
  return 'bronze';
}

export function MedalBadge({
  variant,
  rank,
  size = 24,
  label,
  decorative = false,
  className = '',
}: {
  variant?: MedalVariant;
  rank?: MedalRank;
  size?: number;
  label?: string;
  decorative?: boolean;
  className?: string;
}): React.JSX.Element {
  const resolvedVariant: MedalVariant = variant ?? (rank ? rankToMedalVariant(rank) : 'gold');
  const asset = MEDAL_ASSETS[resolvedVariant];
  const renderedWidth = Math.max(12, Math.round((asset.width / asset.height) * size));
  const altText = decorative ? '' : label ?? asset.defaultLabel;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={asset.src}
      alt={altText}
      aria-hidden={decorative || undefined}
      width={renderedWidth}
      height={size}
      className={className ? `medal-badge ${className}` : 'medal-badge'}
    />
  );
}
