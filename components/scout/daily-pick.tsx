'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Shuffle, Check } from 'lucide-react';
import type { Product } from '@/types/product';
import { getCategory } from '@/lib/catalog';
import { INTERESTS_KEY, NOTES_KEY, parseInterests, parsePracticeNotes, makerQuestions } from '@/lib/scout';
import { ProductLogo } from '@/components/product-card';
import { ProductArtwork } from './product-artwork';
import { Scout } from './scout';
export function DailyPick({ products }: { products: readonly Product[] }): React.JSX.Element {
  const [interests, setInterests] = useState<string[]>([]);
  const [skipped, setSkipped] = useState<string[]>([]);
  const [practiced, setPracticed] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => { try { setInterests(parseInterests(JSON.parse(localStorage.getItem(INTERESTS_KEY) || '[]'))); setPracticed(parsePracticeNotes(JSON.parse(localStorage.getItem(NOTES_KEY) || '[]')).map(n => n.slug)); } catch { /* Recommendations work without storage. */ } finally { setReady(true); } }, []);
  const matching = products.filter(p => !interests.length || p.categories.some(c => interests.includes(c)));
  const pool = matching.length ? matching : products;
  const product = pool.filter(p => !skipped.includes(p.slug) && !practiced.includes(p.slug)).sort((a, b) => a.completed_test_count - b.completed_test_count)[0];
  if (!ready) return <div className="daily-loading" role="status">Scout is finding your sample pick…</div>;
  if (!product) return <div className="caught-up"><Scout mood="resting" /><div><span className="tiny-label">A good place to pause</span><h2>You’re caught up.</h2><p>You’ve explored the matching samples on this device. There’s no streak to protect. Come back when there’s something new.</p><Link href="/products" className="button">Browse all products <ArrowRight size={17} /></Link><button type="button" className="plain-action" onClick={() => { setSkipped([]); setPracticed([]); }}>Browse the samples again</button></div></div>;
  return <div className="today-feature"><article className="daily-product"><div className="daily-card-heading"><span className="daily-label">Your test-drive pick</span><span className="sample-pill">Fictional sample</span></div><ProductArtwork product={product} /><div className="daily-product-copy"><div className="daily-product-identity"><ProductLogo product={product} /><div><h2>{product.name}</h2><span>by {product.maker}</span></div><span className="daily-category">{getCategory(product.categories[0])?.name}</span></div><p className="daily-tagline">{product.tagline}</p><div className="maker-question"><span>The sample maker’s question</span><p>“{makerQuestions[product.slug]}”</p></div><div className="daily-actions"><Link href={`/test-drive/${product.slug}`} className="button primary-tactile">Try the practice flow <ArrowRight size={18} /></Link><button className="skip-pick" type="button" onClick={() => setSkipped(current => [...current, product.slug])}><Shuffle size={15} />Another pick</button></div></div></article><aside className="scout-companion"><div className="scout-speech"><p>Big ideas need<br />a fresh pair of eyes.</p><span>That’s where you come in.</span></div><Scout /><div className="meet-scout"><strong>Scout</strong><span>Your curious product companion</span></div><div className="why-this-pick"><Check size={16} /><div><strong>Why this one?</strong><p>{interests.length ? 'It matches your saved interests and is among the samples with the fewest completed tests.' : 'We start with samples that have fewer completed tests. Every maker deserves a first look.'}</p></div></div><Link className="quiet-link" href="/dashboard/profile">Tune your interests <ArrowUpRight size={14} /></Link></aside></div>;
}
