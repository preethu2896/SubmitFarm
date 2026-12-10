import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getGenuineHomepageCatalog } from '@/lib/products/public-catalog';
import { getCategory, parseFilters } from '@/lib/catalog';
import { absoluteUrl, pageMetadata } from '@/lib/site';
import { StructuredData } from '@/components/structured-data';
import { ProductCard, ProductLogo } from '@/components/product-card';
type Props = { params: Promise<{ slug: string }> };
async function catalog(slug?: string) { return (await getGenuineHomepageCatalog(parseFilters({}), slug)).products; }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
 const { slug } = await params;
 const product = (await catalog(slug)).find(item => item.slug === slug);
 return product ? pageMetadata(product.name, product.tagline, `/products/${slug}`) : {};
}
export default async function ProductPage({ params }: Props): Promise<React.JSX.Element> {
 const { slug } = await params; const p = (await catalog(slug)).find(item => item.slug === slug);
 if (!p) notFound();
 const related = (await catalog()).filter(item => item.id !== p.id && item.categories.some(c => p.categories.includes(c))).slice(0,3);
 return <div className="wrap page-section"><nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/products">All products</Link><span>/</span><span>{p.name}</span></nav>
 <div className="product-detail-layout"><article><div className="detail-identity"><ProductLogo product={p}/><header className="page-heading"><h1>{p.name}</h1><p>{p.tagline}</p></header></div>
 <p className="detail-byline">By {p.maker} · {p.platform}</p><section className="detail-section"><h2>About {p.name}</h2><p>{p.description}</p></section>
 {p.features.length > 0 && <section className="detail-section"><h2>Features</h2><ul className="feature-list">{p.features.map(f => <li key={f}>{f}</li>)}</ul></section>}
 {p.audience && <section className="detail-section"><h2>Who it’s for</h2><p>{p.audience}</p></section>}
 </article><aside className="reference-card"><h2>Product details</h2><p>{p.pricing}</p><p>{p.categories.map(c => getCategory(c)?.name).filter(Boolean).join(' · ')}</p>
 {p.website_url && <a className="button" href={p.website_url} target="_blank" rel="noopener noreferrer">Visit website ↗</a>}
 <dl className="product-metrics"><div><dt>Completed tests</dt><dd>{p.completed_test_count}</dd></div><div><dt>Recorded website clicks</dt><dd>{p.outbound_click_count}</dd></div></dl>
 <p className="small-muted">Activity counts are not a guarantee of quality, visitors or sales.</p></aside></div>
 {related.length > 0 && <section className="detail-section"><h2>More to explore</h2><div className="related-grid">{related.map(p => <ProductCard key={p.id} product={p}/>)}</div></section>}<StructuredData data={{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Products', item: absoluteUrl('/products') }, { '@type': 'ListItem', position: 2, name: p.name, item: absoluteUrl(`/products/${p.slug}`) }] }}/></div>;
}
