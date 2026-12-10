import Link from 'next/link';

/** Shared SubmitFarm square logo mark sourced from `public/brand/logo.png`. */
export function BrandMark({ size = 24, className = '' }: { size?: number; className?: string }): React.JSX.Element {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/brand/logo.png"
      alt=""
      aria-hidden="true"
      width={size}
      height={size}
      className={className ? `logo-mark-image ${className}` : 'logo-mark-image'}
    />
  );
}

export function Logo(): React.JSX.Element {
  return (
    <Link className="logo" href="/" aria-label="SubmitFarm home">
      <BrandMark size={24} />
      <span>
        Submit<span className="brand-accent">Farm</span>
      </span>
    </Link>
  );
}
