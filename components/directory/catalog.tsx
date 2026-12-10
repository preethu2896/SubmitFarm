import { ArrowRight, Search, SlidersHorizontal } from 'lucide-react';
import Link from 'next/link';
import { categories, PAGE_SIZE } from '@/lib/catalog';
import type { CatalogFilters } from '@/types/product';
import { CatalogView } from './catalog-view';
import { getGenuineHomepageCatalog } from '@/lib/products/public-catalog';

export async function Catalog({ filters, action = '/products', lockedCategory, presentation = 'cards' }: { filters: CatalogFilters; action?: string; lockedCategory?: string; presentation?: 'cards' | 'field' }): Promise<React.JSX.Element> {
  const { products: found } = await getGenuineHomepageCatalog({ ...filters, category: lockedCategory || filters.category });
  const page = Math.min(filters.page, Math.max(1, Math.ceil(found.length / PAGE_SIZE)));
  const shown = found.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  function pageLink(next: number): string {
    const q = new URLSearchParams();
    if (filters.query) q.set('q', filters.query);
    if (filters.category && !lockedCategory) q.set('category', filters.category);
    if (filters.pricing) q.set('pricing', filters.pricing);
    q.set('sort', filters.sort); q.set('page', String(next));
    return `${action}?${q}`;
  }
  return <section id="explore" className="catalog-section"><form action={action} method="get" className="catalog-toolbar"><label className="search-field"><Search size={17} /><span className="sr-only">Search products</span><input type="search" name="q" placeholder="Find your next favorite tool…" defaultValue={filters.query} maxLength={120} /><button type="submit" aria-label="Search"><ArrowRight size={17} /></button></label>{!lockedCategory && <label className="select-field"><span className="sr-only">Category</span><select name="category" defaultValue={filters.category}><option value="">All categories</option>{categories.map(c => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select></label>}<label className="select-field pricing-filter"><span className="sr-only">Pricing model</span><select name="pricing" defaultValue={filters.pricing}><option value="">Any price</option>{['Free', 'Freemium', 'Paid', 'Open source'].map(p => <option key={p}>{p}</option>)}</select></label><label className="select-field sort-field"><SlidersHorizontal size={14} /><span className="sr-only">Sort products</span><select name="sort" defaultValue={filters.sort}><option value="needs-feedback">Needs feedback</option><option value="newest">Newest first</option><option value="most-tested">Most tested</option></select></label><button type="submit" className="filter-submit">Apply</button></form><CatalogView key={`${presentation}:${shown.map(p => p.id).join(",")}`} products={shown} presentation={presentation} />{found.length > PAGE_SIZE && <nav className="pagination" aria-label="Product pages">{page > 1 && <Link href={pageLink(page - 1)}>Previous page</Link>}<span>Page {page} of {Math.ceil(found.length / PAGE_SIZE)}</span>{page * PAGE_SIZE < found.length && <Link href={pageLink(page + 1)}>Next page</Link>}</nav>}</section>;
}

