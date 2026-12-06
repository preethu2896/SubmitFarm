'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Trash2, LockKeyhole } from 'lucide-react';
import { NOTES_KEY, parsePracticeNotes, verdicts, type PracticeNote } from '@/lib/scout';
import { getProduct } from '@/lib/catalog';
import { Scout } from './scout';
export function PracticeInbox(): React.JSX.Element {
  const [notes, setNotes] = useState<PracticeNote[]>([]);
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState('');
  useEffect(() => { try { setNotes(parsePracticeNotes(JSON.parse(localStorage.getItem(NOTES_KEY) || '[]'))); } catch { setMessage('This browser could not load your practice notes.'); } finally { setReady(true); } }, []);
  function remove(id: string): void { const next = notes.filter(n => n.id !== id); try { localStorage.setItem(NOTES_KEY, JSON.stringify(next)); setNotes(next); setMessage('Private practice note deleted.'); } catch { setMessage('The note could not be deleted from browser storage.'); } }
  return <><div className="inbox-empty"><Scout mood="resting" /><div><span className="tiny-label">Maker conversations</span><h2>Good conversations start here.</h2><p>When the live exchange is connected, feedback on your product and replies from other makers will arrive here.</p><span className="connection-label"><LockKeyhole size={14} />Live inbox not connected</span></div></div><section className="private-notes"><div className="section-heading"><div><h2>Your private practice notes</h2><p>Only saved in this browser. Never sent to makers.</p></div><Link href="/today" className="quiet-link">Try a sample <ArrowRight size={16} /></Link></div>{!ready ? <p role="status">Loading your notes…</p> : !notes.length ? <div className="notes-empty"><p>No private notes yet.</p><Link href="/today">Take a practice test drive</Link></div> : <div className="note-list">{notes.map(note => <article key={note.id} className="private-note"><div><span className="note-label">Private practice</span><h3><Link href={`/products/${note.slug}`}>{getProduct(note.slug)?.name}</Link></h3><span className="verdict-label">{verdicts.find(v => v.value === note.verdict)?.label}</span>{note.comment && <p>{note.comment}</p>}<time dateTime={note.createdAt}>{new Date(note.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}</time></div><button type="button" className="delete-note" onClick={() => remove(note.id)} aria-label={`Delete practice note for ${getProduct(note.slug)?.name}`}><Trash2 size={17} />Delete</button></article>)}</div>}<p className="settings-status" role="status">{message}</p></section></>;
}
