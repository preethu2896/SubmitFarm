'use client';

import { useEffect, useState } from 'react';

import Link from 'next/link';
import { ArrowUpRight, LayoutGrid, List, MessageSquare } from 'lucide-react';

import { ProductCard, ProductLogo } from '@/components/product-card';
import { getCategory, growthStage, stageNames } from '@/lib/catalog';
import type { Product } from '@/types/product';

export function CatalogView({ products }: { products: readonly Product[]; presentation?: 'cards' | 'field' }): React.JSX.Element {
  const [view, setView] = useState<'cards' | 'directory'>('cards');
  useEffect(() => { try { if (localStorage.getItem('submitfarm:view') === 'directory') setView('directory'); } catch { /* Browser storage may be unavailable; the default view still works. */ } }, []);
  function changeView(next: 'cards' | 'directory'): void {
    setView(next);
    try { localStorage.setItem('submitfarm:view', next); } catch { /* Preference persistence is optional. */ }
  }
  return <><div className="catalog-view-line"><span>{products.length} {products.length === 1 ? 'product' : 'products'} to explore</span><div className="view-switch" aria-label="Product layout"><button type="button" onClick={() => changeView('cards')} aria-pressed={view === 'cards'}><LayoutGrid size={14} /> Cards</button><button type="button" onClick={() => changeView('directory')} aria-pressed={view === 'directory'}><List size={15} /> Directory</button></div></div>{products.length === 0 ? <div className="empty-state"><MessageSquare size={28} /><h3>No published products found.</h3><p>Try another search, or prepare your product for review.</p><Link href="/products" className="button button-secondary">Clear filters</Link></div> : view === 'cards' ? <div className="product-grid">{products.map(p => <ProductCard key={p.id} product={p} />)}</div> : <div className="table-scroll"><table className="directory-table"><thead><tr><th>Product</th><th>Category</th><th>Pricing</th><th>Activity stage</th><th>Tests</th><th><span className="sr-only">Action</span></th></tr></thead><tbody>{products.map(p => { const stage = growthStage(p.completed_test_count); return <tr key={p.id}><td><div className="table-identity"><ProductLogo product={p} small /><div><Link href={`/products/${p.slug}`}>{p.name}</Link><p>{p.tagline}</p><small>by {p.maker} · {p.platform}</small></div></div></td><td>{p.categories[0] ? <Link href={`/categories/${p.categories[0]}`}>{getCategory(p.categories[0])?.name ?? p.categories[0]}</Link> : 'Not specified'}</td><td>{p.pricing}</td><td><span className="table-stage">{stageNames[stage]}</span></td><td>{p.completed_test_count}</td><td><Link className="text-action" href={`/products/${p.slug}`}>View product <ArrowUpRight size={13} /></Link></td></tr>; })}</tbody></table></div>}</>;
}

