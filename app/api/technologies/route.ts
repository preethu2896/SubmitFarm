import { NextResponse } from 'next/server';
import { resolveTechnologyIcons, searchTechnologies } from '@/lib/technologies';

export async function GET(request: Request): Promise<NextResponse> {
  const { searchParams } = new URL(request.url);
  const namesParam = searchParams.get('names');
  if (typeof namesParam === 'string' && namesParam.trim().length > 0) {
    const names = namesParam
      .split(',')
      .map(item => item.trim().slice(0, 40))
      .filter(Boolean)
      .slice(0, 24);
    return NextResponse.json(
      { icons: resolveTechnologyIcons(names) },
      { headers: { 'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400' } },
    );
  }

  const query = (searchParams.get('q') ?? '').slice(0, 60);
  const items = searchTechnologies(query, 24);
  return NextResponse.json(
    { items },
    { headers: { 'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400' } },
  );
}
