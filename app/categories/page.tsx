import { getGenuineHomepageCatalog } from '@/lib/products/public-catalog';
import { parseFilters } from '@/lib/catalog';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, Code2, Shapes, Sparkles, TrendingUp, MousePointer2, ChartNoAxesCombined } from 'lucide-react';
import { categories } from '@/lib/catalog';
import { pageMetadata } from '@/lib/site';
import { PreviewNote } from '@/components/site-shell';

export const metadata: Metadata = pageMetadata('Browse product categories', 'Explore independent products across productivity, developer tools, design, marketing, AI, and analytics.', '/categories');
const icons = [MousePointer2, Code2, Shapes, TrendingUp, Sparkles, ChartNoAxesCombined];
export default async function CategoriesPage(): Promise<React.JSX.Element> {
  const { products } = await getGenuineHomepageCatalog(parseFilters({})); return <div className="wrap page-section"><div className="page-heading"><span className="page-context">Find your patch</span><h1>What are you<br />curious about?</h1><p>A few useful corners of the internet, made by independent builders.</p></div><PreviewNote /><div className="category-grid">{categories.map((c, i) => { const Icon = icons[i % icons.length]; return <Link href={`/categories/${c.slug}`} key={c.slug} className="category-card"><Icon size={25} /><span className="category-count">{products.filter(p => p.categories.includes(c.slug)).length} published products</span><h2>{c.name}<ArrowUpRight size={19} /></h2><p>{c.description}</p></Link>; })}</div></div>;
}
