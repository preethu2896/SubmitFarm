import Link from 'next/link';
import { toolPages } from '@/lib/reference-pages';
import { pageMetadata } from '@/lib/site';
export const metadata=pageMetadata('Free tools for your next launch','Prepare listing content and inspect page metadata with focused browser tools.','/tools');
export default function Tools(){return <div className="wrap page-section"><header className="page-heading"><h1>Free tools for makers</h1><p>Small tools for preparing a launch, reviewing page metadata, and organizing directory submissions.</p></header><div className="reference-grid">{toolPages.map(([slug,title,description,kind])=><Link key={slug} href={`/tools/${slug}`} className="reference-card"><h2>{title}</h2><p>{description}</p><span>{kind==='provider'?'Provider required':'Open tool'} →</span></Link>)}</div></div>;}
