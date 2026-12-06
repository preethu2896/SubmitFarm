'use client';

import { useState, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, ArrowRight, MousePointer2, MessageSquare, Sprout } from 'lucide-react';
import { ProductLogo } from '@/components/product-card';
import { getCategory, growthStage, stageAsset, stageNames } from '@/lib/catalog';
import type { Product } from '@/types/product';

export function FarmField({ products }: { products: readonly Product[] }): React.JSX.Element {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = products.find(p => p.id === selectedId) ?? products[0];
  const inspector = useRef<HTMLElement>(null);
  function inspect(product: Product): void {
    setSelectedId(product.id);
    if (window.matchMedia('(max-width: 800px)').matches) {
      requestAnimationFrame(() => {
        inspector.current?.focus({ preventScroll: true });
        inspector.current?.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
      });
    }
  }
  if (!selected) return <></>;
  const selectedStage = growthStage(selected.completed_test_count);
  return <div className="field-workspace"><div className="farm-land"><div className="field-coordinate"><span><Sprout size={14} />The community field</span><span>Sample plots</span></div><div className="planted-products">{products.map(product => {
    const stage = growthStage(product.completed_test_count);
    const active = product.id === selected.id;
    return <article className={`product-card farm-plot ${active ? 'is-selected' : ''}`} key={product.id}><button className="plot-select" type="button" aria-label={`Inspect ${product.name}`} aria-pressed={active} aria-controls="farm-product-inspector" onClick={() => inspect(product)}><span className="plot-growth">{stageNames[stage]}</span><Image className="field-plant" src={stageAsset(stage)} alt="" width={180} height={180} /><span className="plot-selection-mark" aria-hidden="true">{active ? 'Selected' : 'Take a look'}<ArrowUpRight size={12} /></span></button><div className="plot-product-identity"><ProductLogo product={product} small /><h3><Link href={`/products/${product.slug}`}>{product.name}</Link></h3><span className="plot-test-count" aria-label={`${product.completed_test_count} completed tests`}><MessageSquare size={12} />{product.completed_test_count}</span></div><p className="field-tagline">{product.tagline}</p><div className="field-product-meta"><Link href={`/categories/${product.categories[0]}`}>{getCategory(product.categories[0])?.name}</Link><span>{product.pricing}</span></div></article>;
  })}</div><div className="field-bottom-note"><MousePointer2 size={13} /><span>Select a plant to see its product</span><span>Growth = completed tests</span></div></div>
    <aside id="farm-product-inspector" className="farm-inspector" aria-label="Selected product" tabIndex={-1} ref={inspector}><span className="inspector-eyebrow">From this field</span><div className="inspector-identity"><ProductLogo product={selected} /><div><h3><Link href={`/products/${selected.slug}`}>{selected.name}<ArrowUpRight size={16} /></Link></h3><span>by {selected.maker}</span></div></div><p className="inspector-tagline">{selected.tagline}</p><div className="inspector-tags"><Link href={`/categories/${selected.categories[0]}`}>{getCategory(selected.categories[0])?.name}</Link><span>{selected.pricing}</span><span>{selected.platform}</span></div><p className="inspector-description">{selected.description}</p><dl className="inspector-metrics"><div><dt>Completed tests</dt><dd>{selected.completed_test_count}</dd></div><div><dt>Website clicks</dt><dd>{selected.outbound_click_count}</dd></div></dl><div className="inspector-stage"><Sprout size={17} /><span>{stageNames[selectedStage]}<small>Growth reflects activity</small></span></div><Link href={`/products/${selected.slug}#test-drive`} className="inspector-primary">Test drive <ArrowUpRight size={16} /></Link><Link href={`/products/${selected.slug}`} className="inspector-secondary">View product <ArrowRight size={15} /></Link><p className="inspector-sample">Fictional sample. Live test-drives aren’t available yet.</p><p className="sr-only" role="status">Selected product: {selected.name}</p></aside>
  </div>;
}
