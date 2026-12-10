import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
export default function NotFound(): React.JSX.Element { return <div className="error-page"><ArrowUpRight size={38} /><h1>Page not found.</h1><p>We couldn’t find that page. Browse products or return to your workspace.</p><Link href="/products" className="button">Explore products</Link></div>; }
