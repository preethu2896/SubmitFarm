import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { NextRequest, NextResponse } from 'next/server';
import {
  authorizeBadgeRequest,
  BADGE_ASSET_FILES,
  isValidBadgeSlug,
  parseBadgeTheme,
  parseBadgeType,
} from '@/lib/badges';

export const runtime = 'nodejs';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> },
): Promise<Response> {
  const { slug: rawSlug } = await context.params;
  const slug = rawSlug.trim().toLowerCase();

  if (!isValidBadgeSlug(slug)) {
    return NextResponse.json(
      { message: 'Invalid product slug.' },
      { status: 400, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  const theme = parseBadgeTheme(request.nextUrl.searchParams.get('theme'));
  if (!theme) {
    return NextResponse.json(
      { message: 'Invalid badge theme. Use light or dark.' },
      { status: 400, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  const type = parseBadgeType(request.nextUrl.searchParams.get('type'));
  if (!type) {
    return NextResponse.json(
      { message: 'Invalid badge type. Use featured, first, second, or third.' },
      { status: 400, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  // Step 4 embeds may show the original artwork before the associated listing is published.
  const draftEmbed = type === 'featured' && request.nextUrl.searchParams.get('preview') === '1';
  const decision = draftEmbed
    ? { allowed: true as const, filename: BADGE_ASSET_FILES.featured[theme] }
    : await authorizeBadgeRequest({ slug, theme, type });
  if (!decision.allowed) {
    return NextResponse.json(
      { message: decision.message },
      { status: decision.httpStatus, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  try {
    const assetPath = path.join(process.cwd(), 'public', 'badges', decision.filename);
    const bytes = await readFile(assetPath);
    return new Response(bytes, {
      status: 200,
      headers: {
        'Content-Type': 'image/png',
        'Cache-Control': draftEmbed ? 'no-store' : 'public, max-age=300, s-maxage=300, stale-while-revalidate=600',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    return NextResponse.json(
      { message: 'Badge asset unavailable.' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
