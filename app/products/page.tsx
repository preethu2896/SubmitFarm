import type { Metadata } from 'next';
import { Catalog } from '@/components/directory/catalog';
import { DiscoveryNav } from '@/components/discovery-nav';
import { parseFilters } from '@/lib/catalog';
import { pageMetadata } from '@/lib/site';

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const params = await searchParams;
  return pageMetadata('Explore independent products', 'Browse independent tools by category and pricing. Find a new product to try and a maker to help.', '/products', Boolean(params.q || params.category || params.pricing || params.sort));
}
export default async function ProductsPage({ searchParams }: Props): Promise<React.JSX.Element> {
  const filters = parseFilters(await searchParams);
  return <div className="wrap page-section discovery-page">
    <header className="page-heading"><h1>All products</h1><p>Find independent products by name, category, or pricing.</p></header>
    <DiscoveryNav current="/products" />
    <Catalog filters={filters} />
  </div>;
}
