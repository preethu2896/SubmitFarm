import type { Metadata } from 'next';
import { Catalog } from '@/components/directory/catalog';
import { parseFilters } from '@/lib/catalog';
import { pageMetadata } from '@/lib/site';

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const params = await searchParams;
  return pageMetadata('Explore independent products', 'Browse independent tools by category and pricing. Find a new product to try and a maker to help.', '/products', Boolean(params.q || params.category || params.pricing || params.sort));
}
export default async function ProductsPage({ searchParams }: Props): Promise<React.JSX.Element> {
  const filters = parseFilters(await searchParams);
  return <div className="wrap page-section"><div className="page-heading"><span className="page-context">All products</span><h1>Find your next useful tool.</h1><p>Find a tool for your next project, or lend a fresh pair of eyes to someone else’s.</p></div><Catalog filters={filters} /></div>;
}
