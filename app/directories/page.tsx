import Link from 'next/link';
import { ArrowRight, Search } from 'lucide-react';
import { DirectoryIcon, DirectoryRatings, DirectoryStatus } from '@/components/directory/public-facts';
import {
  directoryCategories, directoryWorkflows, isTestedDirectory, pricingFilters,
  publicDirectories, searchPublicDirectories, sortOptions, workflowLabel,
} from '@/lib/directories/public-catalog';
import { getPublicGuide } from '@/lib/directories/public-guides';
import { pageMetadata } from '@/lib/site';

export const metadata = pageMetadata(
  'Product launch directories',
  'Compare product directories by category, pricing, submission requirements and attributed domain ratings.',
  '/directories',
);

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function Directories({ searchParams }: Props) {
  const results = searchPublicDirectories(await searchParams);
  return <div className="wrap page-section directory-catalog-page">
    <header className="directory-catalog-hero">
      <div>
        <h1>Find where to launch.</h1>
        <p>Explore {publicDirectories.length} directories. Compare submission requirements, pricing and link policies before choosing where to list your product.</p>
      </div>
      <div className="directory-actions">
        <Link href="/submit-to-directories" className="button">Prepare submissions <ArrowRight size={16} aria-hidden="true" /></Link>
        <Link href="/mcp" className="button button-secondary">Directory MCP</Link>
      </div>
    </header>
    <section aria-label="Directory catalogue">
      <form method="get" action="/directories" className="directory-catalog-filters">
        <label className="directory-query">
          <span>Search</span>
          <span className="directory-input-icon"><Search aria-hidden="true" size={17} /><input name="q" type="search" maxLength={120} defaultValue={results.query} placeholder="Name, domain or category" /></span>
        </label>
        <label><span>Category</span><select name="category" defaultValue={results.category}>
          <option value="">All categories</option>
          {directoryCategories.map(category => <option key={category}>{category}</option>)}
        </select></label>
        <label><span>Pricing</span><select name="pricing" defaultValue={results.price}>
          <option value="">Any price</option>
          {pricingFilters.map(price => <option key={price}>{price}</option>)}
        </select></label>
        <label><span>Submission</span><select name="method" defaultValue={results.method === 'api' ? 'tested' : results.method}>
          <option value="">Any method</option>
          <option value="browser">Browser workflows</option>
          {Object.entries(directoryWorkflows).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select></label>
        <label><span>Sort by</span><select name="sort" defaultValue={results.sort}>
          {Object.entries(sortOptions).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select></label>
        <button type="submit" className="button">Apply</button>
      </form>
      <div className="directory-results-line">
        <p>{results.count} {results.count === 1 ? 'directory' : 'directories'}</p>
        {(results.query || results.category || results.price || results.method || results.sort !== 'name') && <Link href="/directories">Clear filters</Link>}
      </div>
      {results.count ? <ul className="directory-results">
        {results.entries.map(directory => <li key={directory.id} className="directory-result">
          <div className="directory-result-identity">
            <DirectoryIcon directory={directory} />
            <div>
              <h2><Link href={`/directories/${directory.id}`}>{directory.name}</Link></h2>
              <p>{directory.domain}</p>
            </div>
          </div>
          <div className="directory-result-context">
            <p>{directory.categories.length ? directory.categories.join(' · ') : 'Category unknown'}</p>
            <div className="directory-tags">
              <span>{directory.packs === 'Unknown' ? 'Pricing unknown' : directory.packs}</span>
              {isTestedDirectory(directory) ? <DirectoryStatus directory={directory} /> : <span>{workflowLabel(directory)}</span>}
              {getPublicGuide(directory.id) && <Link href={`/directories/${directory.id}#submission-guide`}>Guide</Link>}
            </div>
          </div>
          <DirectoryRatings directory={directory} />
          <Link href={`/directories/${directory.id}`} className="directory-result-link" aria-label={`View ${directory.name} details`}><ArrowRight aria-hidden="true" size={18} /></Link>
        </li>)}
      </ul> : <div className="reference-empty"><h2>No matching directories.</h2><Link href="/directories">Clear filters</Link></div>}
      {results.pageCount > 1 && <nav className="pagination" aria-label="Directory catalogue pages">
        {results.page > 1 && <Link href={results.pageLink(results.page - 1)}>Previous page</Link>}
        <span>Page {results.page} of {results.pageCount}</span>
        {results.page < results.pageCount && <Link href={results.pageLink(results.page + 1)}>Next page</Link>}
      </nav>}
    </section>
  </div>;
}
