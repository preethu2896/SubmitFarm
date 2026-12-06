import { jsonLd } from '@/lib/site';
export function StructuredData({ data }: { data: unknown }): React.JSX.Element { return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(data) }} />; }
