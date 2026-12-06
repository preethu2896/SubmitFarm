import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Catalog } from '@/components/directory/catalog';
import { categories, getCategory, parseFilters } from '@/lib/catalog';
import { absoluteUrl, pageMetadata } from '@/lib/site';
import { StructuredData } from '@/components/structured-data';

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };
export function generateStaticParams(): { slug: string }[] { return categories.map(c => ({ slug: c.slug })); }
export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { slug } = await params; const c = getCategory(slug); const query = await searchParams;
  if (!c) return {};
  return pageMetadata(`${c.name} products`, c.description, `/categories/${slug}`, Boolean(query.q || query.pricing || query.sort));
}
export default async function CategoryPage({ params, searchParams }: Props): Promise<React.JSX.Element> {
  const { slug } = await params; const c = getCategory(slug); if (!c) notFound();
  const filters = parseFilters(await searchParams);
  return <div className="wrap page-section"><nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/categories">Categories</Link><span>/</span><span>{c.name}</span></nav><div className="page-heading"><h1>{c.name},<br />independently made.</h1><p>{c.description}</p></div><Catalog filters={filters} action={`/categories/${slug}`} lockedCategory={slug} /><section className="category-guidance"><h2>Choosing a {c.name.toLowerCase()} product</h2><p>{c.guidance}</p><Link href="/categories">Explore other categories</Link></section><StructuredData data={{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Categories', item: absoluteUrl('/categories') }, { '@type': 'ListItem', position: 2, name: c.name, item: absoluteUrl(`/categories/${slug}`) }] }} /></div>;
}
