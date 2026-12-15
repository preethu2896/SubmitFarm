'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { campaignProductPath, type CampaignPackage, type CampaignProduct } from '@/lib/directories/campaign-products';
import type { MatchRow, MatchState } from '@/lib/directories/campaign-matching';
import type { DirectoryBatch, DirectoryBatchReview } from '@/lib/directories/campaign-batches';
import { directoryOffers } from '@/lib/offers';

const endpoint = '/api/account/campaign-matches';
const stateLabels: Record<MatchState, string> = {
  ready: 'Ready for batch review',
  'owner-assisted': 'Owner-assisted',
  'needs-verification': 'Needs verification',
  ineligible: 'Ineligible',
  duplicate: 'Duplicate or shared intake',
  researched: 'Researched',
};
const reasonMessages: Record<string, string> = {
  SIGN_IN_REQUIRED: 'Sign in again to view your matches.',
  PRODUCT_UNAVAILABLE: 'This saved product is unavailable.',
  PRODUCT_DETAILS_INVALID: 'Open the saved product and update its website and details.',
  PRODUCT_CHANGED: 'The saved product changed. Refresh matches before reviewing another batch.',
  MATCHES_CHANGED: 'Eligibility or the selection has changed. Refresh matches and review again.',
  INTAKE_ALREADY_PLANNED: 'An intake in this selection already belongs to a batch. Refresh matches and review again.',
  APPROVAL_UNAVAILABLE: 'Private batch approval is currently unavailable.',
  BATCH_CONFLICT: 'This approval request conflicts with a saved batch. Refresh to see the current state.',
};

type MatchWorkspace = {
  product: CampaignProduct;
  destinations: MatchRow[];
  readyCount: number;
  limit: number;
  catalogueCount: number;
  batches: DirectoryBatch[];
  approvalAvailable: boolean;
};

type Review = DirectoryBatchReview & { id: string; approvalAvailable: boolean };

function DestinationDetails({ row }: { row: MatchRow }) {
  return <>
    <p>{row.reason}</p>
    <dl className="campaign-match-facts">
      <div><dt>Fee</dt><dd>{row.fee}</dd></div>
      <div><dt>Method</dt><dd>{row.method}</dd></div>
      <div><dt>Permission</dt><dd>{row.permission}</dd></div>
      <div><dt>Guide</dt><dd>{row.guideVersion ? <Link href={`/directories/${row.id}`}>Read guide · v{row.guideVersion}</Link> : 'No maintained guide'}</dd></div>
    </dl>
    {row.actions.length > 0 && <div><strong>Owner actions</strong><ul>{row.actions.map(action => <li key={action}>{action}</li>)}</ul></div>}
    <p className="field-help">Evidence checked {row.checked || 'Unknown'}. {row.sources[0] && <a href={row.sources[0]}>Operator source</a>}{row.listing && <> · <a href={row.listing}>Verified listing</a></>}</p>
  </>;
}

function ReviewedProduct({ data }: { data: CampaignProduct['data'] }) {
  const facts = [
    ['Website', data.website], ['Tagline', data.tagline], ['Description', data.description], ['Category', data.category],
    ['Audience', data.audience], ['Pricing', data.pricing], ['Logo URL', data.logoUrl], ['Cover image URL', data.coverUrl],
  ];
  return <div className="campaign-reviewed-product">
    <h3>{data.name}</h3>
    <dl className="campaign-match-facts">{facts.filter(([, value]) => value).map(([label, value]) =>
      <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
  </div>;
}

function PackageLink({ id }: { id: CampaignPackage }) {
  return <Link className="quiet-link" href={campaignProductPath(id)}>Back to saved products</Link>;
}

export function CampaignMatchReview({ productId }: { productId: string }) {
  const [workspace, setWorkspace] = useState<MatchWorkspace | null>(null);
  const [selection, setSelection] = useState<string[]>([]);
  const [filter, setFilter] = useState<MatchState | 'recommended'>('recommended');
  const [review, setReview] = useState<Review | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [refresh, setRefresh] = useState(0);
  const reviewHeading = useRef<HTMLHeadingElement>(null);
  const reviewing = review !== null;

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch(`${endpoint}?product=${encodeURIComponent(productId)}`, {
          cache: 'no-store', signal: controller.signal,
        });
        const payload = await response.json();
        if (controller.signal.aborted) return;
        if (!response.ok) setError(reasonMessages[payload.error] ?? 'Could not load directory matches.');
        else setWorkspace(payload);
      } catch {
        if (!controller.signal.aborted) setError('Could not load directory matches.');
      }
    }
    void load();
    return () => controller.abort();
  }, [productId, refresh]);

  useEffect(() => {
    if (reviewing) reviewHeading.current?.focus();
  }, [reviewing]);

  function reload() {
    setWorkspace(null);
    setSelection([]);
    setReview(null);
    setError('');
    setRefresh(value => value + 1);
  }

  async function submit(action: 'review' | 'approve' | 'cancel', batchId?: string) {
    if (!workspace || pending) return;
    if (action === 'approve' && !review) return;
    if (action === 'cancel' && !batchId) return;
    const body = action === 'cancel' ? { action, id: batchId } : {
      action, productId, revision: workspace.product.revision, ids: selection,
      ...(action === 'approve' && review ? { id: review.id, digest: review.digest } : {}),
    };
    setPending(true);
    setError('');
    setNotice('');
    try {
      const response = await fetch(endpoint, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
      });
      const value = await response.json();
      if (!response.ok) {
        setError(reasonMessages[value.error] ?? 'Could not save this directory batch.');
        return;
      }
      if (action === 'review') setReview({ ...value.review, id: crypto.randomUUID(), approvalAvailable: value.approvalAvailable });
      else {
        setNotice(action === 'approve' ? 'Batch approved and saved privately.' : 'Batch cancelled.');
        reload();
      }
    } catch {
      setError('Could not confirm the request. Try again.');
    } finally {
      setPending(false);
    }
  }

  const offer = directoryOffers.find(item => item.id === workspace?.product.package_id);
  const visible = workspace?.destinations.filter(row => filter === 'recommended'
    ? ['ready', 'owner-assisted', 'needs-verification', 'duplicate'].includes(row.state)
    : row.state === filter) ?? [];

  return <div className="campaign-product-workspace">
    {notice && <p className="campaign-product-notice" role="status">{notice}</p>}
    {!workspace && !error && <p role="status">Loading directory matches…</p>}
    {workspace && <>
      <aside className="campaign-preparation-package">
        <div><strong>{workspace.product.data.name}</strong><p>{offer?.name} package · up to {workspace.limit} destinations</p></div>
        <PackageLink id={workspace.product.package_id} />
      </aside>
      {!workspace.approvalAvailable && <p className="campaign-storage-status">Matching and review are available. Saving an approval requires the private batch database update.</p>}
      {review ? <section className="campaign-product-panel" aria-labelledby="campaign-review-batch">
        <h2 id="campaign-review-batch" ref={reviewHeading} tabIndex={-1}>Review your batch</h2>
        <p>{review.snapshot.destinations.length} selected · Saved product revision {review.snapshot.revision}</p>
        <ReviewedProduct data={review.snapshot.product} />
        <ul className="campaign-match-list">{review.snapshot.destinations.map(row => <li key={row.id}>
          <h3>{row.name}</h3><DestinationDetails row={row} />
        </li>)}</ul>
        <p>Approval records this selection and its product details for simulation only. Purchasing and external submissions are disabled.</p>
        <div className="form-actions">
          <button type="button" className="button button-secondary" disabled={pending} onClick={() => { setReview(null); setError(''); }}>Change selection</button>
          <button type="button" className="button" disabled={pending || !review.approvalAvailable}
            onClick={() => void submit('approve')}>Approve private batch</button>
        </div>
      </section> : <section className="campaign-product-panel" aria-labelledby="campaign-match-heading">
        <h2 id="campaign-match-heading">Directory recommendations</h2>
        <p>{workspace.readyCount} ready for batch review from {workspace.catalogueCount} researched directories. Execution is currently limited to simulation.</p>
        {!workspace.product.data.category && <p>Add a product category in your saved product to check category eligibility.</p>}
        <div className="form-field">
          <label htmlFor="campaign-match-filter">Show destinations</label>
          <select id="campaign-match-filter" value={filter} onChange={event => {
            const value = event.target.value;
            if (value === 'recommended' || Object.hasOwn(stateLabels, value)) setFilter(value as typeof filter);
          }}>
            <option value="recommended">Recommendations and blockers</option>
            {Object.entries(stateLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
        {visible.length ? <ul className="campaign-match-list">{visible.map(row => {
          const checked = selection.includes(row.id);
          return <li key={row.id}>
            {row.state === 'ready' ? <label className="campaign-select-destination">
              <input type="checkbox" checked={checked} disabled={pending || (!checked && selection.length >= workspace.limit)}
                onChange={event => {
                  const selected = event.target.checked;
                  setSelection(current => selected ? [...current, row.id] : current.filter(id => id !== row.id));
                }} />
              <strong>{row.name}</strong>
            </label> : <h3>{row.name}</h3>}
            <p className="field-help">{stateLabels[row.state]}</p>
            <DestinationDetails row={row} />
          </li>;
        })}</ul> : <p>No destinations in this view.</p>}
        {selection.length > 0 && <div>
          <strong>{selection.length} selected</strong>
          <ul className="campaign-saved-products">{workspace.destinations.filter(row => selection.includes(row.id)).map(row =>
            <li key={row.id}>{row.name}<button type="button" className="button button-secondary" disabled={pending}
              onClick={() => setSelection(current => current.filter(id => id !== row.id))}>Remove <span className="sr-only">{row.name}</span></button></li>)}</ul>
        </div>}
        <div className="form-actions">
          <button type="button" className="button" disabled={pending || !selection.length} onClick={() => void submit('review')}>Review selected directories</button>
        </div>
      </section>}
      {workspace.batches.length > 0 && <section className="campaign-product-panel" aria-labelledby="approved-directory-batches">
        <h2 id="approved-directory-batches">Saved batches</h2>
        <ul className="campaign-match-list">{workspace.batches.map(batch => <li key={batch.id}>
          <h3>{batch.snapshot.destinations.map(row => row.name).join(', ')}</h3>
          <p>{batch.cancelled_at ? 'Cancelled' : 'Approved for simulation only'} · Product revision {batch.product_revision}
            {!batch.cancelled_at && batch.product_revision !== workspace.product.revision ? ' · Product changed. A new review is required.' : ''}</p>
          <details>
            <summary>View approved details and assistant prompt</summary>
            <ReviewedProduct data={batch.snapshot.product} />
            {batch.snapshot.destinations.map(row => <div key={row.id}><strong>{row.name}</strong><DestinationDetails row={row} /></div>)}
            {!batch.cancelled_at && <p>Review SubmitFarm’s private directory plan {batch.id}. Summarize its destinations and owner actions. Keep the work in review.</p>}
          </details>
          {!batch.cancelled_at && <button type="button" className="button button-secondary" disabled={pending}
            onClick={() => void submit('cancel', batch.id)}>Cancel batch</button>}
        </li>)}</ul>
      </section>}
    </>}
    {error && <div className="campaign-storage-status" role="alert">
      <p>{error}</p><button type="button" className="button button-secondary" onClick={reload} disabled={pending}>Refresh matches</button>
    </div>}
  </div>;
}
