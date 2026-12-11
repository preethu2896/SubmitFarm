import { getCategory } from '@/lib/catalog';
import type { Product } from '@/types/product';

export function findComparison(products: readonly Product[], first?: string, second?: string) {
  const left = products.find(product => !product.is_sample && product.slug === first);
  const right = products.find(product => !product.is_sample && product.slug === second);
  return left && right && left.id !== right.id ? { left, right } : null;
}

export function comparisonRows(left: Product, right: Product) {
  const fields = {
    About: (product: Product) => product.description,
    Pricing: (product: Product) => product.pricing,
    Platform: (product: Product) => product.platform,
    Categories: (product: Product) => product.categories.map(slug => getCategory(slug)?.name ?? slug).join(', '),
    Audience: (product: Product) => product.audience,
    Maker: (product: Product) => product.maker,
  };
  return Object.entries(fields).map(([label, read]) => ({
    label,
    left: read(left) || '—',
    right: read(right) || '—',
  }));
}
