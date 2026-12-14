import Link from 'next/link';
import { ArrowDown, ArrowRight, ArrowUpRight, Search } from 'lucide-react';
import { DirectoryIcon, DirectoryRatingAttribution, DirectoryRatings, DirectoryStatus } from '@/components/directory/public-facts';
import {
  backlinkFilters, backlinkLabel, defaultDirectorySort, directoryCatalogueQuestions, directoryCategories,
  directoryWorkflows, isTestedDirectory, pricingFilters, publicDirectories, searchPublicDirectories,
  sortOptions, workflowLabel,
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
  const hasFilters = results.query || results.category || results.price || results.backlink || results.method || results.sort !== defaultDirectorySort;
  return <div className="page-section directory-catalog-page directory-index">
    <header className="directory-catalog-hero">
      <h1>Find where to list <span>your product.</span></h1>
      <p>Compare pricing, link attributes and submission requirements across {publicDirectories.length} product directories.</p>
      <div className="directory-actions">
        <Link href="/submit-to-directories" className="button">Prepare submissions <ArrowRight size={16} aria-hidden="true" /></Link>
        <Link href="/directories#browse-directories" className="button button-secondary">Browse all {publicDirectories.length} <ArrowDown size={16} aria-hidden="true" /></Link>
      </div>
    </header>
    <section id="browse-directories" aria-label="Directory catalogue">
      <nav className="directory-shortcuts" aria-label="Directory shortcuts">
        <Link href="/directories?pricing=Free+option#browse-directories">Free listings</Link>
        <Link href="/directories?category=AI+tools#browse-directories">AI tools</Link>
        <Link href="/directories?category=Startup+launches#browse-directories">Startup launches</Link>
        <Link href="/directories?link=unqualified#browse-directories">Unqualified links</Link>
        <a href="#directory-questions">How to choose</a>
      </nav>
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
        <label><span>Link attributes</span><select name="link" defaultValue={results.backlink}>
          <option value="">Any link type</option>
          {Object.entries(backlinkFilters).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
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
      <div className="directory-results-group">
        <div className="directory-results-line">
          <div className="directory-result-summary">
            <p>{results.count} {results.count === 1 ? 'directory' : 'directories'}</p>
            {hasFilters && results.count > 0 && <Link href="/directories#browse-directories">Clear filters</Link>}
          </div>
          {results.count > 0 && <span id="directory-ratings-source"><DirectoryRatingAttribution /></span>}
        </div>
        {results.count > 0 ? (
          <ul className="directory-results" aria-describedby="directory-ratings-source">
            {results.entries.map(directory => <li key={directory.id} className="directory-result">
              <div className="directory-result-identity">
                <DirectoryIcon directory={directory} />
                <div className="directory-result-copy">
                  <div className="directory-result-heading">
                    <h2><Link href={`/directories/${directory.id}`}>{directory.name}</Link></h2>
                    <span>{directory.domain}</span>
                  </div>
                  {directory.accepts && <p>{directory.accepts}</p>}
                  <div className="directory-result-meta">
                    <span className="directory-category-label">{directory.categories[0] ?? 'Category unknown'}</span>
                    <span>{directory.packs === 'Unknown' ? 'Pricing unknown' : directory.packs}</span>
                    <span>{backlinkLabel(directory)}</span>
                    {isTestedDirectory(directory) ? <DirectoryStatus directory={directory} /> : <span>{workflowLabel(directory)}</span>}
                    {getPublicGuide(directory.id) && <Link href={`/directories/${directory.id}#submission-guide`}>Guide</Link>}
                  </div>
                </div>
              </div>
              <DirectoryRatings directory={directory} sharedAttribution />
              <a href={directory.website} className="directory-result-link" aria-label={`Visit ${directory.name} website`}><ArrowUpRight aria-hidden="true" size={18} /></a>
            </li>)}
          </ul>
        ) : <div className="reference-empty"><h2>No matching directories.</h2><Link href="/directories">Clear filters</Link></div>}
      </div>
    </section>
    <section className="directory-catalog-callout">
      <div>
        <h2>Get your submission brief ready.</h2>
        <p>Prepare your product details once, then review the requirements for each directory you choose.</p>
      </div>
      <div className="directory-actions">
        <Link href="/submit-to-directories" className="button">Prepare a brief <ArrowRight size={16} aria-hidden="true" /></Link>
        <Link href="/mcp" className="button button-secondary">Directory MCP</Link>
      </div>
    </section>
    <section id="directory-questions" className="directory-catalog-questions" aria-labelledby="directory-questions-title">
      <h2 id="directory-questions-title">Directory questions</h2>
      {directoryCatalogueQuestions.map(({ question, answer }) => <details key={question}>
        <summary>{question}</summary><p>{answer}</p>
      </details>)}
    </section>
  </div>;
}
