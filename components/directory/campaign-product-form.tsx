'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { signInPath } from '@/lib/auth/navigation';
import { categories } from '@/lib/catalog';
import { PRICING_OPTIONS } from '@/lib/drafts';
import {
  campaignDataFromImport, campaignMatchPath, campaignProductData, campaignProductPath, campaignWebsite,
  type CampaignPackage, type CampaignProduct, type CampaignProductData, type OwnedCampaignSource,
} from '@/lib/directories/campaign-products';

const endpoint = '/api/account/campaign-products';
type Workspace = { ownedProducts: OwnedCampaignSource[] | null; savedProducts: CampaignProduct[] | null };
type Editor = { id: string; sourceId: string | null; revision?: number; data: CampaignProductData };
const unavailableWorkspace: Workspace = { ownedProducts: null, savedProducts: null };
const saveErrors: Record<string, string> = {
  SIGN_IN_REQUIRED: 'Your session ended. Sign in to continue.',
  SOURCE_UNAVAILABLE: 'This source product is no longer available to your account.',
  CHANGED_OR_UNAVAILABLE: 'This saved product has changed or is unavailable. Reload the workspace before editing it again.',
  SAVE_UNAVAILABLE: 'Private storage is temporarily unavailable. Your edits are still on this page.',
};

export function CampaignProductForm({ packageId }: { packageId: CampaignPackage }) {
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [website, setWebsite] = useState('');
  const [ownedId, setOwnedId] = useState('');
  const [editor, setEditor] = useState<Editor | null>(null);
  const [pending, setPending] = useState(false);
  const [needsSignIn, setNeedsSignIn] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const reviewHeading = useRef<HTMLHeadingElement>(null);
  const isEditing = editor !== null;
  const ownedProduct = workspace?.ownedProducts?.find(item => item.id === ownedId);
  const savedProducts = workspace?.savedProducts?.filter(product => product.package_id === packageId);
  const storageAvailable = Array.isArray(workspace?.savedProducts);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch(endpoint, { signal: controller.signal, cache: 'no-store' });
        const data = response.ok ? await response.json() as Workspace : unavailableWorkspace;
        if (controller.signal.aborted) return;
        setWorkspace(data);
        setNeedsSignIn(response.status === 401);
      } catch {
        if (!controller.signal.aborted) setWorkspace(unavailableWorkspace);
      }
    }
    void load();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (isEditing) reviewHeading.current?.focus();
  }, [isEditing]);

  function start(data: CampaignProductData, sourceId: string | null = null) {
    setEditor({ id: crypto.randomUUID(), sourceId, data });
    setError('');
    setNotice('');
  }

  function selectSaved(product: CampaignProduct) {
    setEditor({ id: product.id, sourceId: product.source_product_id, revision: product.revision, data: product.data });
    setError('');
    setNotice('');
  }

  async function importWebsite(manual = false) {
    const parsed = campaignWebsite.safeParse(website);
    if (!parsed.success) {
      setError('Enter a valid HTTP or HTTPS website.');
      return;
    }
    if (manual) {
      start(campaignDataFromImport(parsed.data));
      return;
    }
    setPending(true);
    setError('');
    setNotice('Reading website details…');
    try {
      const response = await fetch('/api/scrape', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: parsed.data }),
      });
      if (!response.ok) throw new Error('IMPORT_FAILED');
      start(campaignDataFromImport(parsed.data, await response.json()));
      setNotice('Review and edit the imported details before saving.');
    } catch {
      start(campaignDataFromImport(parsed.data));
      setNotice('We couldn’t import details from this website. You can enter them below.');
    } finally {
      setPending(false);
    }
  }

  function change<Field extends keyof CampaignProductData>(field: Field, value: CampaignProductData[Field]) {
    setEditor(current => current && { ...current, data: { ...current.data, [field]: value } });
    setNotice('');
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editor || !storageAvailable) return;
    const parsed = campaignProductData.safeParse(editor.data);
    if (!parsed.success) {
      const field = parsed.error.issues[0]?.path[0];
      setError(field === 'website' || field === 'logoUrl' || field === 'coverUrl'
        ? 'Use valid HTTP or HTTPS URLs in the website and image fields.'
        : 'Enter a name and description and check the field limits.');
      return;
    }
    const payload = {
      id: editor.id, packageId, data: parsed.data,
      ...(editor.revision
        ? { action: 'update', revision: editor.revision }
        : { action: 'create', sourceId: editor.sourceId }),
    };
    setPending(true);
    setError('');
    setNotice('');
    try {
      const response = await fetch(endpoint, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) {
        setNeedsSignIn(response.status === 401);
        setError(saveErrors[result.error] ?? 'We couldn’t save this product. Check the details and try again.');
        return;
      }
      const product: CampaignProduct = result.product;
      selectSaved(product);
      setWorkspace(current => current && ({
        ...current, savedProducts: [product, ...(current.savedProducts ?? []).filter(item => item.id !== product.id)],
      }));
      setNotice('Product details saved privately.');
    } catch {
      setError('We couldn’t confirm the save. Your edits are still on this page.');
    } finally {
      setPending(false);
    }
  }

  const data = editor?.data;
  return <div className="campaign-product-workspace">
    {workspace && !storageAvailable && <p className="campaign-storage-status">
      Private saving is currently unavailable. {needsSignIn ? <Link href={signInPath(campaignProductPath(packageId))}>Sign in</Link> : 'You can still review product details here.'}
    </p>}
    {!data ? <>
      <section className="campaign-product-panel" aria-labelledby="owned-campaign-heading">
        <h2 id="owned-campaign-heading">Use an existing product</h2>
        {workspace === null ? <p role="status">Loading your products…</p> :
          workspace.ownedProducts === null ? <p>Your products couldn’t be loaded.</p> :
          workspace.ownedProducts.length ? <>
            <div className="form-field">
              <label htmlFor="campaign-owned">Product you own</label>
              <select id="campaign-owned" value={ownedId} disabled={pending} onChange={event => setOwnedId(event.target.value)}>
                <option value="">Choose a product</option>
                {workspace.ownedProducts.map(product => <option key={product.id} value={product.id}>
                  {product.data.name} · {product.data.website}
                </option>)}
              </select>
            </div>
            <div className="form-actions">
              <button type="button" className="button button-secondary" disabled={pending || !ownedProduct}
                onClick={() => { if (ownedProduct) start(ownedProduct.data, ownedProduct.id); }}>Review selected product</button>
            </div>
          </> : <p>No existing products in your account. You can start with a website below.</p>}
      </section>
      <section className="campaign-product-panel" aria-labelledby="new-campaign-heading">
        <h2 id="new-campaign-heading">Start with a website</h2>
        <form onSubmit={event => { event.preventDefault(); void importWebsite(); }}>
          <div className="form-field">
            <label htmlFor="campaign-new-url">Website URL</label>
            <input id="campaign-new-url" inputMode="url" autoComplete="url" placeholder="yourproduct.com"
              required maxLength={2048} disabled={pending} value={website} onChange={event => setWebsite(event.target.value)} />
          </div>
          <div className="form-actions">
            <button type="submit" className="button" disabled={pending}>{pending ? 'Importing…' : 'Import details'}</button>
            <button type="button" className="button button-secondary" disabled={pending}
              onClick={() => void importWebsite(true)}>Enter manually</button>
          </div>
        </form>
      </section>
      {savedProducts && savedProducts.length > 0 && <section className="campaign-product-panel" aria-labelledby="saved-campaign-heading">
        <h2 id="saved-campaign-heading">Saved for this package</h2>
        <ul className="campaign-saved-products">{savedProducts.map(product => <li key={product.id}>
          <div><strong>{product.data.name}</strong><p>{product.data.website}</p></div>
          <div className="form-actions">
            <button type="button" className="button button-secondary" onClick={() => selectSaved(product)} disabled={pending}>
              Edit <span className="sr-only">{product.data.name}</span>
            </button>
            <Link className="button button-secondary" href={campaignMatchPath(product.id)} aria-label={`Find matching directories for ${product.data.name}`}>Find matching directories</Link>
          </div>
        </li>)}</ul>
      </section>}
    </> : <section className="campaign-product-panel" aria-labelledby="review-campaign-heading">
      <h2 id="review-campaign-heading" ref={reviewHeading} tabIndex={-1}>Review product details</h2>
      <p>Changes here are saved to your directory product only.</p>
      <form onSubmit={save}>
        <fieldset disabled={pending} className="campaign-product-fields">
          <div className="form-field">
            <label htmlFor="campaign-review-url">Website URL</label>
            <input id="campaign-review-url" inputMode="url" value={data.website} required maxLength={2048}
              onChange={event => change('website', event.target.value)} />
          </div>
          <div className="form-field">
            <label htmlFor="campaign-name">Product name</label>
            <input id="campaign-name" value={data.name} required maxLength={60} onChange={event => change('name', event.target.value)} />
          </div>
          <div className="form-field">
            <label htmlFor="campaign-tagline">Tagline (optional)</label>
            <input id="campaign-tagline" value={data.tagline} maxLength={120} onChange={event => change('tagline', event.target.value)} />
          </div>
          <div className="form-field">
            <label htmlFor="campaign-description">Description</label>
            <textarea id="campaign-description" value={data.description} required maxLength={2000}
              onChange={event => change('description', event.target.value)} />
          </div>
          <div className="campaign-product-pair">
            <div className="form-field">
              <label htmlFor="campaign-category">Category (optional)</label>
              <select id="campaign-category" value={data.category} onChange={event => change('category', event.target.value)}>
                <option value="">Choose a category</option>
                {categories.map(category => <option key={category.slug} value={category.slug}>{category.name}</option>)}
              </select>
            </div>
            <div className="form-field">
              <label htmlFor="campaign-pricing">Pricing (optional)</label>
              <select id="campaign-pricing" value={data.pricing}
                onChange={event => change('pricing', PRICING_OPTIONS.find(value => value === event.target.value) ?? '')}>
                <option value="">Choose a pricing model</option>
                {PRICING_OPTIONS.map(pricing => <option key={pricing}>{pricing}</option>)}
              </select>
            </div>
          </div>
          <div className="form-field">
            <label htmlFor="campaign-audience">Who it’s for (optional)</label>
            <input id="campaign-audience" value={data.audience} maxLength={500} onChange={event => change('audience', event.target.value)} />
          </div>
          <div className="campaign-product-pair">
            <div className="form-field">
              <label htmlFor="campaign-logo">Logo URL (optional)</label>
              <input id="campaign-logo" inputMode="url" value={data.logoUrl} maxLength={2048}
                onChange={event => change('logoUrl', event.target.value)} />
            </div>
            <div className="form-field">
              <label htmlFor="campaign-cover">Cover image URL (optional)</label>
              <input id="campaign-cover" inputMode="url" value={data.coverUrl} maxLength={2048}
                onChange={event => change('coverUrl', event.target.value)} />
            </div>
          </div>
          <div className="form-actions">
            <button type="submit" className="button" disabled={!storageAvailable || needsSignIn}>{pending ? 'Saving…' : 'Save privately'}</button>
            {editor?.revision && <Link className="button button-secondary" href={campaignMatchPath(editor.id)}>Match saved product</Link>}
            <button type="button" className="button button-secondary" onClick={() => {
              setEditor(null); setOwnedId(''); setError(''); setNotice('');
            }}>Back to products</button>
          </div>
        </fieldset>
      </form>
    </section>}
    {error && <p className="campaign-storage-status" role="alert">{error} {needsSignIn && <Link href={signInPath(campaignProductPath(packageId))}>Sign in</Link>}</p>}
    {notice && <p className="campaign-product-notice" role="status">{notice}</p>}
  </div>;
}
