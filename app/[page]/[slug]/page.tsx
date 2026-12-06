import { ReferenceDetail } from '@/components/reference/index-page';
import { articles, alternativeNames } from '@/lib/reference-pages';
import { categories, products } from '@/lib/catalog';
import { pageMetadata } from '@/lib/site';
type Props={ params:Promise<{page:string;slug:string}> };
export function generateStaticParams(){ return [...articles.map(a=>({page:'blog',slug:a.slug})),...Object.keys(alternativeNames).map(slug=>({page:'alternatives',slug})),...['founders','portfolios'].flatMap(page=>products.map(p=>({page,slug:p.slug}))),{page:'weeks',slug:'2026-48'},...categories.map(c=>({page:'tags',slug:c.slug})),{page:'tech-stack',slug:'web'},{page:'research',slug:'product-directories'},{page:'research',slug:'indie-launches'}]; }
export async function generateMetadata({params}:Props){ const {page,slug}=await params; return pageMetadata(slug.replaceAll('-',' '),'Original SubmitFarm content and labelled sample records.',`/${page}/${slug}`,true); }
export default async function DetailPage({params}:Props){ const {page,slug}=await params; return <ReferenceDetail family={page} slug={slug}/>; }
