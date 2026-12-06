import { redirect } from 'next/navigation';
export default async function CategoryAlias({params}:{params:Promise<{slug:string}>}){const {slug}=await params;redirect(`/categories/${slug==='ai'?'artificial-intelligence':slug}`);}
