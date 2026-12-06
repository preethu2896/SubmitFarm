import Link from 'next/link';
import { ArrowUpRight, MessageSquare } from 'lucide-react';
import type { Product } from '@/types/product';
import { getCategory } from '@/lib/catalog';
import { ProductArtwork } from '@/components/scout/product-artwork';
export function ProductLogo({ product, small = false }: { product: Product; small?: boolean }): React.JSX.Element {
  return <span className={`product-logo color-${product.color} ${small ? 'small' : ''}`} aria-hidden="true">{product.name === 'Patchwork' ? 'p' : product.name === 'Little Signal' ? 'ls' : product.name.charAt(0).toLowerCase()}</span>;
}
export function ProductCard({ product }: { product: Product }): React.JSX.Element {
  return <article className="product-card discovery-card"><Link href={`/products/${product.slug}`} className="discovery-card-art" aria-label={`Explore ${product.name}`}><ProductArtwork product={product} /></Link><div className="discovery-card-body"><div className="card-identity"><ProductLogo product={product} /><div><h3><Link href={`/products/${product.slug}`}>{product.name}<ArrowUpRight size={15} /></Link></h3><span className="card-maker">by {product.maker}</span></div></div><p className="product-tagline">{product.tagline}</p><div className="product-category"><Link href={`/categories/${product.categories[0]}`}>{getCategory(product.categories[0])?.name}</Link><span className="pricing-label">{product.pricing}</span><span>{product.platform}</span></div><div className="product-card-bottom"><span><MessageSquare size={14} />{product.completed_test_count} sample tests</span><Link href={`/test-drive/${product.slug}`} className="text-action">Practice <ArrowUpRight size={15} /></Link></div></div></article>;
}
