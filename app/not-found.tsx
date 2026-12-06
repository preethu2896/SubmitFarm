import Link from 'next/link';
import { Sprout } from 'lucide-react';
export default function NotFound(): React.JSX.Element { return <div className="error-page"><Sprout size={38} /><h1>This patch is empty.</h1><p>We couldn’t find that page. There’s more to explore on the farm.</p><Link href="/products" className="button">Explore products</Link></div>; }
