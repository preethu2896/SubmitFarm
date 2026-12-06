'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, FileText, MessageSquare, Sprout, Trash2 } from 'lucide-react';
import { DRAFT_KEY, parseDraft, type ProductDraft } from '@/lib/drafts';

export function DraftDashboard(): React.JSX.Element {
  const [draft, setDraft] = useState<ProductDraft | null>(null);
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState('');
  useEffect(() => { try { const raw = localStorage.getItem(DRAFT_KEY); setDraft(raw ? parseDraft(JSON.parse(raw)) : null); } catch { setMessage('Your browser could not read local drafts.'); } finally { setReady(true); } }, []);
  function remove(): void { try { localStorage.removeItem(DRAFT_KEY); setDraft(null); setMessage('Local draft deleted.'); } catch { setMessage('Unable to clear storage. Try your browser’s site-storage settings.'); } }
  return <><div className="dashboard-grid"><section className="dashboard-panel"><FileText size={23} className="text-sprout" /><h2>Your product draft</h2>{!ready ? <p>Loading your local draft…</p> : draft ? <><span className="availability">Private local draft</span><p className="draft-title">{draft.name}</p><p>{draft.tagline}</p><div className="form-actions"><Link href="/submit" className="button">Keep editing <ArrowUpRight size={14} /></Link><button className="button button-secondary" type="button" onClick={remove}><Trash2 size={14} />Delete</button></div></> : <><p>Your next product starts with a clear description. Create a local draft and return to it here.</p><Link href="/submit" className="button"><Sprout size={16} />Start a draft</Link></>}</section><section className="dashboard-panel"><MessageSquare size={23} className="text-sprout" /><h2>Real progress, when connected.</h2><p>Live test-drives and feedback will appear here once the feedback exchange and server verification are connected.</p><p>There are no account statistics or launch credits to display in this local preview.</p><Link href="/products" className="button button-secondary">Explore the sample catalog <ArrowUpRight size={14} /></Link></section></div><p className="form-status" role="status">{message}</p></>;
}
