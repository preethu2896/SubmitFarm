import Image from 'next/image';
import Link from 'next/link';
import { Check, ChevronDown } from 'lucide-react';
import { DirectoryIcon } from '@/components/directory/public-facts';
import { SubmissionPlanner } from '@/components/reference/submission-planner';
import { verifiedSession } from '@/lib/auth/account';
import { signInPath } from '@/lib/auth/navigation';
import {
  assistantTargets, campaignComparison, campaignDescription, campaignFees, campaignQuestions,
  campaignSteps, campaignTerms, campaignTitle, compatibilityDescription, localBriefDescription, ownerActions,
} from '@/lib/directories/campaign-content';
import { getPublicDirectory, publicDirectories } from '@/lib/directories/public-catalog';
import { directoryOffers } from '@/lib/offers';
import { pageMetadata } from '@/lib/site';

export const metadata = pageMetadata(
  'AI-assisted directory submissions',
  'Explore SubmitFarm’s planned directory submission packages, product matching, maintained guides and managed MCP access for your AI assistant.',
  '/submit-to-directories',
);

const featuredDirectories = ['product-hunt', 'g2', 'sourceforge', 'fazier', 'saashub'];

export default async function DirectoryService() {
  const session = await verifiedSession();

  return (
    <div className="wrap directory-campaign">
      <header className="campaign-hero">
        <h1 aria-label={campaignTitle}>Get your product <span>discovered everywhere.</span></h1>
        <p>{campaignDescription}</p>
        <div className="campaign-actions">
          <a className="button" href="#plans">See the plans</a>
          <a className="button button-secondary" href="#how-it-works">How it works</a>
        </div>
        <p className="campaign-terms">One-time payment · No SubmitFarm launch required</p>
        <div className="campaign-catalogue">
          <ul aria-label="Examples from the researched catalogue">
            {featuredDirectories.map(slug => {
              const directory = getPublicDirectory(slug);
              if (!directory?.logo) return null;
              return <li key={slug}>
                <Link href={`/directories/${slug}`} aria-label={directory.name} title={directory.name}>
                  <DirectoryIcon directory={directory} />
                </Link>
              </li>;
            })}
          </ul>
          <Link className="quiet-link" href="/directories">Explore all {publicDirectories.length} researched directories</Link>
        </div>
      </header>

      <section className="campaign-section campaign-compatibility" aria-labelledby="compatibility">
        <div>
          <h2 id="compatibility">Bring your own AI.</h2>
          <p>{compatibilityDescription}</p>
        </div>
        <div>
          <p className="campaign-target-label">Planned compatibility targets</p>
          <ul className="campaign-targets">
            {assistantTargets.map(({ name, icon }) => <li key={name}>
              <Image src={icon} alt="" width={24} height={24} unoptimized />
              {name}
            </li>)}
          </ul>
        </div>
      </section>

      <section id="plans" className="campaign-section" aria-labelledby="plans-heading">
        <h2 id="plans-heading">Pick your plan.</h2>
        <p>{campaignTerms}</p>
        <div className="campaign-product">
          <div>
            <h3>Choose a product</h3>
            <p>
              {session
                ? 'When campaigns open, you can select a product you own or privately prepare a new website.'
                : 'An account is required before purchasing. When campaigns open, you can select a product you own or privately prepare a new website.'}
            </p>
          </div>
          {!session && <Link className="button button-secondary" href={signInPath('/submit-to-directories')}>Sign in</Link>}
        </div>
        <div className="campaign-offers">
          {directoryOffers.map(({ name, count, price, features }) => (
            <article key={name} className={name === 'Complete' ? 'campaign-card campaign-card-complete' : 'campaign-card'}>
              <h3>{name}</h3>
              <p className="campaign-price"><strong>${price}</strong> <span>one time</span></p>
              <p className="campaign-quota">Up to {count} relevant directory submissions</p>
              <ul>
                {features.map(feature => <li key={feature}><Check size={16} aria-hidden="true" />{feature}</li>)}
              </ul>
              <p className="campaign-card-status">Coming soon</p>
            </article>
          ))}
        </div>
        <p className="campaign-note">{campaignFees} Starter will open first once coverage is verified.</p>
      </section>

      <section id="how-it-works" className="campaign-section" aria-labelledby="steps-heading">
        <h2 id="steps-heading">One prompt. More visibility.</h2>
        <p>The planned campaign workflow</p>
        <ol className="campaign-steps">
          {campaignSteps.map(([title, description], index) => <li key={title}>
            <span aria-hidden="true">{index + 1}</span>
            <h3>{title}</h3>
            <p>{description}</p>
          </li>)}
        </ol>
        <p className="campaign-note">{ownerActions}</p>
      </section>

      <section className="campaign-section" aria-labelledby="comparison-heading">
        <h2 id="comparison-heading">On your own vs. SubmitFarm.</h2>
        <table className="campaign-comparison" role="table" aria-labelledby="comparison-heading">
          <thead role="rowgroup">
            <tr role="row">
              <th scope="col" role="columnheader">Task</th>
              <th scope="col" role="columnheader">On your own</th>
              <th scope="col" role="columnheader">With SubmitFarm</th>
            </tr>
          </thead>
          <tbody role="rowgroup">
            {campaignComparison.map(([task, manual, assisted, planned]) => <tr key={task} role="row">
              <th scope="row" role="rowheader">{task}</th>
              <td role="cell"><span className="campaign-comparison-label" aria-hidden="true">On your own</span>{manual}</td>
              <td role="cell"><span className="campaign-comparison-label" aria-hidden="true">With SubmitFarm</span>{assisted}{planned && <small>Planned</small>}</td>
            </tr>)}
          </tbody>
        </table>
      </section>

      <section className="campaign-section" aria-labelledby="questions-heading">
        <h2 id="questions-heading">Frequently asked questions</h2>
        <div className="campaign-faq">
          {campaignQuestions.map(([question, answer]) => (
            <details key={question}>
              <summary>{question}<ChevronDown size={17} aria-hidden="true" /></summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="campaign-final" aria-labelledby="campaign-final-heading">
        <h2 id="campaign-final-heading">Ready to get your product discovered?</h2>
        <div className="campaign-actions">
          <a className="button" href="#plans">Explore the plans</a>
          <Link className="button button-secondary" href="/directories">Browse directories</Link>
        </div>
      </section>

      <details id="prepare-brief" className="campaign-prototype">
        <summary>Prepare a local brief for the MCP prototype<ChevronDown size={17} aria-hidden="true" /></summary>
        <p className="campaign-prototype-note">{localBriefDescription}</p>
        <SubmissionPlanner />
        <Link className="quiet-link" href="/mcp">Explore the local MCP prototype</Link>
      </details>
    </div>
  );
}
