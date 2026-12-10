import Link from 'next/link';
export function EmptyState({ title, description, href = '/submit', action = 'Prepare a product' }: { title: string; description: string; href?: string; action?: string }): React.JSX.Element {
  return <section className="empty-state" aria-label={title}><h2>{title}</h2><p>{description}</p><Link className="button button-secondary" href={href}>{action}</Link></section>;
}
