'use client';
import { useEffect, useState, useRef, type FormEvent } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowLeft, Check, LockKeyhole, MessageSquare } from 'lucide-react';
import type { Product } from '@/types/product';
import { NOTES_KEY, parsePracticeNotes, makerQuestions, verdicts, type Verdict } from '@/lib/scout';
import { ProductArtwork } from './product-artwork';
import { Scout } from './scout';

export function PracticeDrive({ product }: { product: Product }): React.JSX.Element {
  const [step, setStep] = useState<'look' | 'feedback' | 'saved'>('look');
  const [verdict, setVerdict] = useState<Verdict | ''>('');
  const [comment, setComment] = useState('');
  const [message, setMessage] = useState('');
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, [step]);
  function save(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (!verdict) { setMessage('Choose a feedback tag before saving your note.'); return; }
    try {
      const previous = parsePracticeNotes(JSON.parse(localStorage.getItem(NOTES_KEY) || '[]'));
      const note = { id: crypto.randomUUID(), slug: product.slug, verdict, comment: comment.trim(), createdAt: new Date().toISOString() };
      localStorage.setItem(NOTES_KEY, JSON.stringify([note, ...previous.filter(n => n.slug !== product.slug)].slice(0, 50)));
      setMessage(''); setStep('saved');
    } catch { setMessage('Your browser could not save this note. Allow site storage or copy your text before leaving.'); }
  }
  if (step === 'saved') return <section className="practice-confirmation"><Scout mood="happy" /><span className="confirmation-mark"><Check size={24} /></span><h1 tabIndex={-1} ref={heading}>A useful thought, kept safe.</h1><p>Your practice note is saved on this device.</p><div className="honest-confirmation"><LockKeyhole size={19} /><p>Nothing was sent to a maker. No test was completed, no credits were earned, and no product counts changed.</p></div><div className="confirmation-actions"><Link href="/dashboard/inbox" className="button primary-tactile">View my private note <ArrowRight size={18} /></Link><Link href="/today" className="button button-secondary">Back to Today</Link></div></section>;
  return <div className="practice-flow"><div className="practice-progress" aria-label="Practice steps"><span className={step === 'look' ? 'current' : 'done'}><b>{step === 'feedback' ? <Check size={14} /> : '1'}</b>Take a look</span><i /><span className={step === 'feedback' ? 'current' : ''}><b>2</b>Your perspective</span></div>{step === 'look' ? <><header className="practice-heading"><span className="tiny-label">Practice with {product.name}</span><h1 tabIndex={-1} ref={heading}>Fresh eyes. One small question.</h1><p>{makerQuestions[product.slug]}</p></header><div className="practice-look"><ProductArtwork product={product} /><aside><MessageSquare size={24} /><h2>What would you tell the maker?</h2><p>{product.tagline}</p><ul>{product.features.map(f => <li key={f}><Check size={15} />{f}</li>)}</ul><p className="practice-limit">This is an illustrative sample, not a live product. Explore the idea and practice writing feedback about the preview.</p><button type="button" className="button primary-tactile" onClick={() => setStep('feedback')}>Write a practice note <ArrowRight size={18} /></button></aside></div></> : <><header className="practice-heading"><span className="tiny-label">Your perspective on {product.name}</span><h1 tabIndex={-1} ref={heading}>What stood out to you?</h1><p>Be specific. Honest criticism is useful, too.</p></header><div className="feedback-layout"><form className="practice-feedback" onSubmit={save}><fieldset><legend>Choose a feedback tag</legend><div className="verdict-options">{verdicts.map(v => <label key={v.value} className={verdict === v.value ? 'chosen' : ''}><input type="radio" name="verdict" value={v.value} checked={verdict === v.value} onChange={() => setVerdict(v.value)} required /><span>{v.label}</span>{verdict === v.value && <Check size={17} />}</label>)}</div></fieldset><label className="comment-label" htmlFor="practice-comment">Anything else? <span>Optional</span></label><textarea id="practice-comment" value={comment} onChange={event => setComment(event.target.value)} maxLength={800} rows={5} placeholder="What was clear? Where did you get stuck?" /><span className="character-count">{comment.length}/800</span><p className="practice-storage">Saved privately in this browser. This practice flow does not submit feedback or award launch credits.</p><p role="alert" className="practice-error">{message}</p><div className="feedback-actions"><button type="button" className="plain-action" onClick={() => setStep('look')}><ArrowLeft size={15} />Back</button><button className="button primary-tactile" type="submit">Save private practice note <ArrowRight size={17} /></button></div></form><aside className="feedback-guide"><Scout /><h2>Specific beats perfect.</h2><p>“I expected a create button near the title” gives a maker something to work with.</p><p className="live-test-boundary">Live test-drives will require sign-in, a server-validated session of at least 15 seconds, and a feedback tag. This sample starts no live session.</p></aside></div></>}</div>;
}
