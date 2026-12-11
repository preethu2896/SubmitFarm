import Link from 'next/link';
import { ArrowUpRight, Scale } from 'lucide-react';
import { EmptyState } from '@/components/ui/empty-state';
import { ProductLogo } from '@/components/product-card';
import { parseFilters } from '@/lib/catalog';
import { comparisonRows, findComparison } from '@/lib/product-comparison';
import { getGenuineHomepageCatalog } from '@/lib/products/public-catalog';
import { pageMetadata } from '@/lib/site';
import type { Product } from '@/types/product';

export const metadata = pageMetadata('Compare products', 'Compare two published SubmitFarm listings side by side.', '/compare', true);
export const dynamic = 'force-dynamic';

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<{ a?: string | string[]; b?: string | string[] }>;
}): Promise<React.JSX.Element> {
  const [params, { products }] = await Promise.all([searchParams, getGenuineHomepageCatalog(parseFilters({}))]);
  const first = typeof params.a === 'string' ? params.a : undefined;
  const second = typeof params.b === 'string' ? params.b : undefined;
  const comparison = findComparison(products, first, second);
  const choices = [...products].sort((a, b) => a.name.localeCompare(b.name));
  const invalid = first !== undefined && second !== undefined && !comparison;
  const leftChoice = choices.find(product => product.slug === first)?.slug ?? '';
  const rightChoice = choices.find(product => product.slug === second)?.slug ?? '';

  return (
    <div className="wrap page-section discovery-page comparison-page">
      <header className="page-heading">
        <h1>Compare products</h1>
        <p>Choose two published listings to see their details side by side.</p>
      </header>
      {choices.length < 2 ? (
        <EmptyState title="Two published products are needed." description="More choices will appear as products launch." href="/products" action="Browse products" />
      ) : (
        <form className="comparison-picker" action="/compare" method="get">
          <label className="form-field">First product
            <select name="a" defaultValue={leftChoice} required>
              <option value="">Choose a product</option>
              {choices.map(product => <option key={product.id} value={product.slug}>{product.name}</option>)}
            </select>
          </label>
          <label className="form-field">Second product
            <select name="b" defaultValue={rightChoice} required>
              <option value="">Choose a product</option>
              {choices.map(product => <option key={product.id} value={product.slug}>{product.name}</option>)}
            </select>
          </label>
          <button type="submit" className="button"><Scale size={16} aria-hidden="true" /> Compare</button>
          {invalid && <p role="alert">Choose two different published products.</p>}
        </form>
      )}
      {comparison && (
        <section className="comparison-result" aria-labelledby="comparison-title">
          <h2 id="comparison-title">{comparison.left.name} vs {comparison.right.name}</h2>
          <div className="comparison-identities">
            <ComparedProduct product={comparison.left} />
            <ComparedProduct product={comparison.right} />
          </div>
          <table className="comparison-table">
            <thead><tr><th scope="col">Detail</th><th scope="col">{comparison.left.name}</th><th scope="col">{comparison.right.name}</th></tr></thead>
            <tbody>
              {comparisonRows(comparison.left, comparison.right).map(row => (
                <tr key={row.label}><th scope="row">{row.label}</th><td>{row.left}</td><td>{row.right}</td></tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}

function ComparedProduct({ product }: { product: Product }): React.JSX.Element {
  return (
    <article className="reference-card comparison-identity">
      <ProductLogo product={product} small />
      <div>
        <h3><Link href={`/products/${product.slug}`}>{product.name} <ArrowUpRight size={14} aria-hidden="true" /></Link></h3>
        <p>{product.tagline}</p>
      </div>
    </article>
  );
}
