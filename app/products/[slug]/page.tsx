import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowUpRight, Globe } from 'lucide-react';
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
 return <div className="wrap page-section public-product"><nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/products">All products</Link><span>/</span><span>{p.name}</span></nav>
 <header className="product-masthead">
   <div className="detail-identity"><ProductLogo product={p}/><div><h1>{p.name}</h1><p>{p.tagline}</p></div></div>
   {p.website_url && <a className="button" href={p.website_url} target="_blank" rel="noopener noreferrer"><Globe size={16} aria-hidden="true" /> Visit website <ArrowUpRight size={15} aria-hidden="true" /></a>}
 </header>
 <div className="product-detail-layout"><article>
 <section className="detail-section"><h2>About {p.name}</h2><p>{p.description}</p></section>
 {p.features.length > 0 && <section className="detail-section"><h2>Features</h2><ul className="feature-list">{p.features.map(f => <li key={f}>{f}</li>)}</ul></section>}
 {p.audience && <section className="detail-section"><h2>Who it’s for</h2><p>{p.audience}</p></section>}
 </article><aside className="reference-card product-facts"><h2>Product details</h2>
 <dl><div><dt>Maker</dt><dd>{p.maker}</dd></div><div><dt>Pricing</dt><dd>{p.pricing}</dd></div><div><dt>Platform</dt><dd>{p.platform}</dd></div>
 {p.categories.length > 0 && <div><dt>Categories</dt><dd className="product-fact-categories">{p.categories.map(category => <Link key={category} href={`/categories/${category}`}>{getCategory(category)?.name ?? category}</Link>)}</dd></div>}
 </dl>
 <Link className="quiet-link" href={`/compare?a=${encodeURIComponent(p.slug)}`}>Compare this product <ArrowUpRight size={14} aria-hidden="true" /></Link>
 <dl className="product-metrics"><div><dt>Completed tests</dt><dd>{p.completed_test_count}</dd></div><div><dt>Recorded website clicks</dt><dd>{p.outbound_click_count}</dd></div></dl>
 </aside></div>
 {related.length > 0 && <section className="detail-section"><h2>More to explore</h2><div className="related-grid">{related.map(p => <ProductCard key={p.id} product={p}/>)}</div></section>}<StructuredData data={{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Products', item: absoluteUrl('/products') }, { '@type': 'ListItem', position: 2, name: p.name, item: absoluteUrl(`/products/${p.slug}`) }] }}/></div>;
}
