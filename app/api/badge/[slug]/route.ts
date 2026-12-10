import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { createElement } from 'react';
import { ImageResponse } from 'next/og';
import { NextRequest, NextResponse } from 'next/server';
import {
  authorizeBadgeRequest,
  BADGE_HEIGHT,
  BADGE_WIDTH,
  type BadgeTheme,
  isValidBadgeSlug,
  parseBadgeTheme,
  parseBadgeType,
} from '@/lib/badges';

export const runtime = 'nodejs';

async function launchEmbedImage(theme: BadgeTheme): Promise<ImageResponse> {
  const dark = theme === 'dark';
  const logo = await readFile(path.join(process.cwd(), 'public', 'brand', 'logo.png'));
  return new ImageResponse(
    createElement('div', {
      style: {
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
        width: '100%', height: '100%', borderRadius: 9,
        background: dark ? '#161616' : '#ffffff', color: dark ? '#ffffff' : '#171717',
        border: `1px solid ${dark ? '#454545' : '#dedfe5'}`,
        fontSize: 22, fontWeight: 700,
      },
    },
      createElement('img', { src: `data:image/png;base64,${logo.toString('base64')}`, width: 30, height: 30 }),
      createElement('div', { style: { display: 'flex' } },
        createElement('span', null, 'Submit'),
        createElement('span', { style: { color: dark ? '#8b9aff' : '#0033ff' } }, 'Farm'),
      ),
    ),
    {
      width: BADGE_WIDTH,
      height: BADGE_HEIGHT,
      headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
    },
  );
}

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

  // Existing draft embeds use this flag. The brand image is independent of listing eligibility.
  if (type === 'featured' && request.nextUrl.searchParams.get('preview') === '1') {
    return launchEmbedImage(theme);
  }

  const decision = await authorizeBadgeRequest({ slug, theme, type });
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
        'Cache-Control': 'public, max-age=300, s-maxage=300, stale-while-revalidate=600',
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
