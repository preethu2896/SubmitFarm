import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowUpRight } from 'lucide-react';
import { DirectoryIcon, DirectoryRatings, DirectoryStatus } from '@/components/directory/public-facts';
import { directoryEvidence, getPublicDirectory, isTestedDirectory, publicDirectories, workflowLabel } from '@/lib/directories/public-catalog';
import { getPublicGuide } from '@/lib/directories/public-guides';
import { pageMetadata } from '@/lib/site';

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return publicDirectories.map(directory => ({ slug: directory.id }));
}

export async function generateMetadata({ params }: Props) {
  const directory = getPublicDirectory((await params).slug);
  return directory
    ? pageMetadata(directory.name, `Submission requirements, pricing and sources for ${directory.name}.`, `/directories/${directory.id}`, directory.evidence === 'limited')
    : {};
}

function OfficialLink({ href, label, className }: { href: string; label: string; className?: string }) {
  return <a href={href} className={className} target="_blank" rel="noopener noreferrer">{label}<ArrowUpRight aria-hidden="true" size={15} /></a>;
}

function FactList({ facts }: { facts: [string, string | undefined][] }) {
  return <dl className="directory-detail-facts">
    {facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value ?? 'Unknown'}</dd></div>)}
  </dl>;
}

export default async function DirectoryDetail({ params }: Props) {
  const directory = getPublicDirectory((await params).slug);
  if (!directory) notFound();
  const guide = getPublicGuide(directory.id);
  const tested = isTestedDirectory(directory);
  return <div className="wrap page-section directory-catalog-page directory-profile">
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      <Link href="/directories">Directories</Link><span aria-hidden="true">/</span><span aria-current="page">{directory.name}</span>
    </nav>
    <header className="directory-profile-header">
      <div className="directory-profile-title">
        <DirectoryIcon directory={directory} />
        <div><h1>{directory.name}</h1><OfficialLink href={directory.website} label={directory.domain} className="directory-site-link" /></div>
      </div>
      <div className="directory-tags"><DirectoryStatus directory={directory} /><span>{directoryEvidence[directory.evidence]}</span></div>
      <div className="directory-actions">
        {directory.submission && <OfficialLink href={directory.submission} label={tested ? 'Official API endpoint' : 'Official submission entry'} className="button" />}
        {guide && <a href="#submission-guide" className="button button-secondary">Submission guide</a>}
      </div>
      {!directory.submission && <p className="directory-muted">Official submission entry unknown.</p>}
    </header>
    <div className="directory-profile-grid">
      <section className="reference-card">
        <h2>Eligibility and pricing</h2>
        <FactList facts={[
          ['Accepted products', directory.accepts],
          ['Free submission', directory.free],
          ['Paid options', directory.paid],
        ]} />
      </section>
      <section className="reference-card">
        <h2>Authority and links</h2>
        <DirectoryRatings directory={directory} showDate />
        <FactList facts={[[ 'Backlink attributes', directory.backlink ]]} />
      </section>
      <section className="reference-card">
        <h2>Submission requirements</h2>
        <FactList facts={[
          ['Submission path', directory.method ?? (directory.workflow === 'unknown' ? undefined : workflowLabel(directory))],
          ['Sign-in', directory.auth],
          ['Website badge', directory.badge],
          ['Verification', directory.verification],
          ['Approval', directory.approval],
          ['Automation permission', directory.permission],
        ]} />
      </section>
      <section className="reference-card">
        <h2>SubmitFarm support</h2>
        {tested ? <>
          <p>The approved Free API workflow was used for one verified public listing.</p>
          <Link href="/mcp">Directory MCP setup</Link>
        </> : <p>Research entry. SubmitFarm has no tested submission adapter for this directory.</p>}
        <p className="directory-muted">Sources checked <time dateTime={directory.checked}>{directory.checked}</time>.</p>
        <details className="directory-sources"><summary>Supporting sources</summary>
          <ul>{directory.sources.map((source, index) => <li key={source}>
            <OfficialLink href={source} label={`Source ${index + 1} · ${new URL(source).hostname}`} />
          </li>)}</ul>
        </details>
      </section>
    </div>
    {guide && <section id="submission-guide" className="reference-card directory-profile-guide">
      <h2>Submission guide</h2><p className="directory-muted">Version {guide.version}</p>
      <ol>{guide.steps.map(step => <li key={step}>{step}</li>)}</ol>
    </section>}
  </div>;
}
