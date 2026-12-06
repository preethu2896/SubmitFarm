'use client';
import { useState, useEffect } from 'react';
import { Check, Compass, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { categories } from '@/lib/catalog';
import { INTERESTS_KEY, parseInterests } from '@/lib/scout';
import { Scout } from './scout';
export function Interests(): React.JSX.Element {
  const [selected, setSelected] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState('');
  useEffect(() => { try { setSelected(parseInterests(JSON.parse(localStorage.getItem(INTERESTS_KEY) || '[]'))); } catch { setMessage('Saved interests could not be read. You can choose them again.'); } finally { setReady(true); } }, []);
  function toggle(slug: string): void { setSelected(current => current.includes(slug) ? current.filter(s => s !== slug) : [...current, slug]); setMessage(''); }
  function save(): void { try { localStorage.setItem(INTERESTS_KEY, JSON.stringify(selected)); setMessage('Interests saved on this device. Your Today picks will use these categories.'); } catch { setMessage('Your browser could not save interests. Allow site storage and try again.'); } }
  return <div className="interests-layout"><section className="interests-panel"><h2>What catches your curiosity?</h2><p>Choose a few categories. Leave them all unchecked to explore everything.</p><div className="interest-grid">{categories.map(category => <button type="button" key={category.slug} aria-pressed={selected.includes(category.slug)} disabled={!ready} className={selected.includes(category.slug) ? 'selected' : ''} onClick={() => toggle(category.slug)}><Compass size={20} /><strong>{category.name}</strong><span>{category.description}</span><i>{selected.includes(category.slug) && <Check size={15} />}</i></button>)}</div><div className="interests-actions"><button type="button" className="button primary-tactile" onClick={save} disabled={!ready}>Save interests <Check size={18} /></button><Link href="/today" className="quiet-link">Find my next pick <ArrowRight size={16} /></Link></div><p className="settings-status" role="status">{message}</p></section><aside className="interests-scout"><Scout /><h2>A curious mind takes its own route.</h2><p>Your choices stay in this browser. They shape sample suggestions and never change organic rankings or launch credits.</p></aside></div>;
}
