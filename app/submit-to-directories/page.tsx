import Link from 'next/link';
import { SubmissionPlanner } from '@/components/reference/submission-planner';
import { directoryOffers } from '@/lib/offers';
import { pageMetadata } from '@/lib/site';
export const metadata = pageMetadata('Prepare directory submissions', 'Prepare a brief for your browser-capable assistant. Commercial campaigns are unreleased.', '/submit-to-directories');
export default function DirectoryService() {
  return (
    <div className="wrap page-section directory-campaign">
      <header className="page-heading directory-campaign-header">
        <div><h1>Submit to directories</h1><p>Prepare one product brief for your browser-capable assistant.</p></div>
        <Link className="button button-secondary" href="/directories">Browse directories</Link>
      </header>
      <section className="directory-campaign-plans" aria-labelledby="campaign-plans">
        <h2 id="campaign-plans">Planned campaign packages</h2>
        <p className="sample-notice">Campaign checkout is in development.</p>
        <div className="service-offers">
          {directoryOffers.map(({ count, price }) => (
            <section key={count}>
              <h3>{count} submissions</h3>
              <strong>${price} <small>one time</small></strong>
              <p>For one product, with MCP access and submission tracking.</p>
            </section>
          ))}
        </div>
      </section>
      <SubmissionPlanner />
      <p className="directory-campaign-note">Your approval is required for paid directory tiers and badge installation. Each directory decides whether to accept a submission.</p>
      <Link className="quiet-link" href="/mcp">Explore the MCP prototype</Link>
    </div>
  );
}
