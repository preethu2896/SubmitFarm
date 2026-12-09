import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { products, filterProducts, getPopulatedCategories, parseFilters } from '@/lib/catalog';
import {
  CompactCategoriesCard,
  DirectoryPromoCard,
  DiscoveryFeed,
  LaunchUrlForm,
  ReferenceBenefits,
  WhyLaunchSection,
} from '@/components/reference/launch-row';
import { PreviewNote } from '@/components/site-shell';
import { pageMetadata } from '@/lib/site';

export const metadata = pageMetadata(
  'Launch your product. Get discovered.',
  'Prepare your product page for launch and future discovery. Launch your first product for free during our founding phase. Product approval is required, but feedback credits are not.',
  '/',
  true,
);

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<React.JSX.Element> {
  const filters = parseFilters(await searchParams);
  const found = filterProducts(filters);
  const populatedCategories = getPopulatedCategories(products, 6);

  return (
    <div className="wrap reference-home">
      <section className="reference-hero">
        <h1>
          Launch your product.
          <br />
          <span>Get discovered.</span>
        </h1>
        <p>Prepare your product page for launch and future discovery.</p>
        <LaunchUrlForm />
        <small>
          Launch your first product for free during our founding phase. Product approval is required, but feedback
          credits are not.
        </small>
      </section>

      <div className="reference-board-layout">
        <section className="home-board-column" aria-labelledby="discover-products-heading">
          <div className="board-title">
            <h2 id="discover-products-heading">Discover independent products</h2>
            <div>
              <Link className={filters.sort === 'needs-feedback' ? 'active' : ''} href="/">
                Needs feedback
              </Link>
              <Link className={filters.sort === 'most-tested' ? 'active' : ''} href="/?sort=most-tested">
                Most tested
              </Link>
            </div>
          </div>
          <PreviewNote />
          <DiscoveryFeed found={found} />
          <Link className="board-all-link" href="/products">
            <span>Browse all products</span>
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </section>

        <aside className="reference-rail" aria-label="Directory promotion and categories">
          <div className="rail-directory-promo">
            <DirectoryPromoCard />
          </div>
          <CompactCategoriesCard populated={populatedCategories} />
        </aside>
      </div>

      <section className="reference-how" aria-labelledby="how-it-works-heading">
        <h2 id="how-it-works-heading">How it works</h2>
        <ReferenceBenefits />
      </section>

      <WhyLaunchSection />

      <section className="reference-closing" aria-labelledby="closing-cta-heading">
        <div className="reference-closing-copy">
          <h2 id="closing-cta-heading">Your launch starts with a product URL.</h2>
          <p>Prepare a draft now. Nothing is published until the live requirements are met.</p>
        </div>
        <div className="reference-closing-form">
          <LaunchUrlForm />
        </div>
      </section>
    </div>
  );
}
