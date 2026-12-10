/** Reusable white crown inside an action-blue (#0033FF) circular badge for Premium products. */
export function PremiumCrownIcon({
  size = 18,
  label = 'Premium product',
  decorative = false,
  className = '',
}: {
  size?: number;
  label?: string;
  decorative?: boolean;
  className?: string;
}): React.JSX.Element {
  return (
    <span
      className={className ? `premium-crown-badge ${className}` : 'premium-crown-badge'}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : label}
      aria-hidden={decorative || undefined}
      title={decorative ? undefined : label}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="12" fill="#0033FF" />
        <path
          d="M6.4 15.6H17.6L18.7 9.4L15.1 12.1L12 7.4L8.9 12.1L5.3 9.4L6.4 15.6ZM6.3 17H17.7V18.4H6.3V17Z"
          fill="#FFFFFF"
        />
      </svg>
    </span>
  );
}
