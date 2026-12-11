import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowUpRight, Sprout } from 'lucide-react';
import { extraPages } from '@/lib/reference-pages';
import { ReferenceIndex } from '@/components/reference/index-page';
import { contentPages } from '@/lib/content';
import { pageMetadata } from '@/lib/site';

type Props = { params: Promise<{ page: string }> };
export function generateStaticParams(): { page: string }[] { return [...Object.keys(contentPages), ...Object.keys(extraPages)].filter(page => page !== 'weeks').map(page => ({ page })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const key = (await params).page; const page = contentPages[key];
  return page ? pageMetadata(page.title, page.description, `/${key}`) : extraPages[key] ? pageMetadata(extraPages[key].title, extraPages[key].lead, `/${key}`, true) : {};
}
export default async function ContentPage({ params }: Props): Promise<React.JSX.Element> {
  const key = (await params).page; if (extraPages[key]) return <ReferenceIndex slug={key} />; const page = contentPages[key]; if (!page) notFound();
  return <div className="wrap prose-page"><nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">SubmitFarm</Link><span>/</span><span>{key.replaceAll('-', ' ')}</span></nav><header className="page-heading"><span className="page-context"><Sprout size={15} /> A little clarity</span><h1>{page.title}</h1><p>{page.lead}</p></header><div className="prose-layout"><article className="prose-content">{page.sections.map((section, i) => <section id={`section-${i + 1}`} key={section.title}><h2>{section.title}</h2>{section.paragraphs.map(p => <p key={p}>{p}</p>)}</section>)}</article><aside className="prose-nav"><span>On this page</span>{page.sections.map((s, i) => <a key={s.title} href={`#section-${i + 1}`}>{s.title}</a>)}<a href={`/${key}.md`} className="markdown-link">Read as Markdown <ArrowUpRight size={13} /></a></aside></div><div className="prose-bottom"><p>Have something growing?</p><Link className="quiet-link" href="/submit">Prepare your product listing <ArrowUpRight size={14} /></Link></div></div>;
}
