import { notFound } from 'next/navigation';
import { toolPages } from '@/lib/reference-pages';
import { LaunchTool } from '@/components/reference/launch-tool';
import { pageMetadata } from '@/lib/site';
type Props={params:Promise<{slug:string}>};
export function generateStaticParams(){return toolPages.map(t=>({slug:t[0]}));}
export async function generateMetadata({params}:Props){const {slug}=await params;const t=toolPages.find(t=>t[0]===slug);return t?pageMetadata(t[1],t[2],`/tools/${t[0]}`):{};}
export default async function ToolPage({params}:Props){const {slug}=await params;const t=toolPages.find(t=>t[0]===slug);if(!t)notFound();return <div className="wrap page-section"><header className="page-heading"><h1>{t[1]}</h1><p>{t[2]}</p></header><LaunchTool kind={t[3]}/></div>;}
