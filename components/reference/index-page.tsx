import Link from 'next/link';
import { notFound } from 'next/navigation';
import { categories, parseFilters } from '@/lib/catalog';
import { getGenuineHomepageCatalog } from '@/lib/products/public-catalog';
import { extraPages, articles, alternativeNames } from '@/lib/reference-pages';
import { LaunchRow, ReferenceBenefits } from './launch-row';
import { Catalog } from '@/components/directory/catalog';
import { EmptyState } from '@/components/ui/empty-state';
import { DiscoveryNav } from '@/components/discovery-nav';

const unavailable: Record<string, [string, string]> = {
  makers: ['Meet the makers, soon.', 'Public maker profiles will appear when that workflow is available.'],
  platforms: ['No technology records yet.', 'Technology discovery will use verified product information.'],
  weeks: ['No launch archives yet.', 'Completed weekly launches will appear here when the launch system is available.'],
  research: ['Research is on its way.', 'Published research will include its sources and methodology.'],
  compare: ['Nothing to compare yet.', 'Product comparisons are not available yet. Browse published products in the meantime.'],
  empty: ['No public records yet.', 'Private drafts remain private. We’ll show confirmed public information when available.'],
};
export async function ReferenceIndex({ slug }: { slug: string }): Promise<React.JSX.Element> {
  const page = extraPages[slug];
  if (!page) notFound();
  const isFeed = page.kind === 'products' || page.kind === 'top';
  const feed = isFeed ? (await getGenuineHomepageCatalog(parseFilters({ sort: page.kind === 'top' ? 'most-tested' : 'newest' }))).products : [];
  const empty = unavailable[page.kind];
  const discovery = isFeed || slug === 'upcoming';
  return <div className={`wrap page-section reference-index${discovery ? ' discovery-page' : ''}`}>
    <header className="page-heading"><h1>{page.title}</h1><p>{page.lead}</p></header>
    {discovery && <DiscoveryNav current={`/${slug}`} />}
    {isFeed ? <div className="launch-feed">{feed.length ? feed.map(p => <LaunchRow key={p.id} product={p}/>) : <EmptyState title="No published products yet." description="Products will appear here after publication. You can prepare a private draft now."/>}</div>
    : empty ? <EmptyState title={empty[0]} description={empty[1]} href="/products" action="Browse products"/>
    : page.kind === 'tags' ? <div className="reference-grid">{categories.map(c => <Link className="reference-card" key={c.slug} href={`/categories/${c.slug}`}><h2>{c.name}</h2><p>{c.description}</p></Link>)}</div>
    : page.kind === 'blog' ? <div className="reference-grid">{articles.map(a => <Link href={`/blog/${a.slug}`} className="reference-card" key={a.slug}><span className="page-context">Launch guide</span><h2>{a.title}</h2><p>{a.body[0]}</p><span className="text-action">Read the guide →</span></Link>)}</div>
    : page.kind === 'alternatives' ? <div className="reference-grid">{Object.entries(alternativeNames).map(([id,name]) => <Link href={`/alternatives/${id}`} className="reference-card" key={id}><h2>{name}</h2><p>Compare audience fit, workflows and requirements.</p><span className="text-action">Read the comparison →</span></Link>)}</div>
    : page.kind === 'guide' ? <><ReferenceBenefits/>{articles[1].body.map(p => <p className="guide-paragraph" key={p}>{p}</p>)}<Link className="button" href="/directories">Find directories</Link></> : null}
  </div>;
}
export async function ReferenceDetail({ family, slug }: { family: string; slug: string }): Promise<React.JSX.Element> {
  if (family === 'tags') {
    const category = categories.find(c => c.slug === slug);
    if (!category) notFound();
    return <div className="wrap page-section"><header className="page-heading"><h1>{category.name}</h1><p>{category.description}</p></header><Catalog filters={parseFilters({category:slug})} lockedCategory={slug}/></div>;
  }
  if (family === 'tech-stack' && slug === 'web') return <ReferenceIndex slug="tech-stack"/>;
  if (family === 'research' && ['product-directories','indie-launches'].includes(slug)) return <ReferenceIndex slug="research"/>;
  if (family === 'weeks' && slug === '2026-48') return <ReferenceIndex slug="weeks"/>;
  const article = family === 'blog' ? articles.find(a => a.slug === slug) : undefined;
  const alternative = family === 'alternatives' ? alternativeNames[slug] : undefined;
  if (!article && !alternative) notFound();
  return <div className="wrap page-section reference-detail"><nav className="breadcrumbs" aria-label="Breadcrumb"><Link href={`/${family}`}>{family.replaceAll('-',' ')}</Link><span>/</span><span>{article?.title ?? alternative}</span></nav>
    <header className="page-heading"><h1>{article?.title ?? `Considering ${alternative}?`}</h1><p>{article ? 'Practical guidance for preparing your product and launch.' : 'Compare the job you need done, the workflow and current terms before choosing a platform.'}</p></header>
    <article className="prose-content">{article ? article.body.map((p,i) => <section key={p}><h2>{['Start with clarity','Prepare the details','Measure what happens'][i]}</h2><p>{p}</p></section>) : <><section><h2>What do you need?</h2><p>Product discovery, feedback, directory submissions and search analytics solve different problems. Compare {alternative} against your actual requirements.</p></section><section><h2>Check the current terms</h2><p>Review pricing, permissions, data use and export options with the provider. We do not claim competitor traffic, rankings or current commercial terms.</p></section><section><h2>Explore SubmitFarm</h2><p>Prepare your product for review and future discovery. Paid offers remain unreleased.</p><Link className="text-action" href="/pricing">View proposed offers →</Link></section></>}</article>
  </div>;
}
