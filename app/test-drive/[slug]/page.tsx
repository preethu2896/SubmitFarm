import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { products, getProduct } from '@/lib/catalog';
import { pageMetadata } from '@/lib/site';
import { PracticeDrive } from '@/components/scout/practice-drive';
type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams(): { slug: string }[] { return products.map(p => ({ slug: p.slug })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> { const p = getProduct((await params).slug); return p ? pageMetadata(`Practice a test drive with ${p.name}`, 'A private practice-feedback flow for a fictional sample. No live test, submission, or launch credit.', `/test-drive/${p.slug}`, true) : {}; }
export default async function PracticePage({ params }: Props): Promise<React.JSX.Element> { const p = getProduct((await params).slug); if (!p) notFound(); return <div className="practice-page"><Link className="back-to-today" href="/today"><ArrowLeft size={16} />Back to Today</Link><div className="practice-notice">Practice only · Fictional product · No live test session</div><PracticeDrive product={p} /></div>; }
