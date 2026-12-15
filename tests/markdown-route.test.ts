import { expect, test } from 'vitest';
import { NextRequest } from 'next/server';
import { GET } from '@/app/api/markdown/route';

test('forwarded Markdown target survives rewritten request URLs', async () => {
  const response = await GET(new NextRequest('http://localhost:3000/products.md', {
    headers: { 'x-submitfarm-markdown-path': '/products' },
  }));
  expect(response.status).toBe(200);
  expect(await response.text()).toMatch(/^# Explore independent products\n/);
});

test('rewritten private paths stay excluded without returning homepage fallback', async () => {
  for (const privatePath of ['/dashboard/profile', '/admin', '/submit-to-directories/prepare', '/submit-to-directories/match']) {
    const response = await GET(new NextRequest(`http://localhost:3000${privatePath}.md`, {
      headers: { 'x-submitfarm-markdown-path': privatePath },
    }));
    expect(response.status).toBe(404);
    expect(await response.text()).not.toContain('Preetham');
  }
});


test('pricing and directory Markdown agree on current automated offers', async () => {
  for (const path of ['/pricing', '/submit-to-directories', '/directory-service']) {
    const response = await GET(new NextRequest(`http://localhost:3000${path}.md`, {
      headers: { 'x-submitfarm-markdown-path': path },
    }));
    const body = await response.text();
    expect(response.status).toBe(200);
    for (const price of ['$29', '$49', '$79']) expect(body).toContain(price);
    expect(body).not.toMatch(/manual service|35 manual|75 manual|Day spotlight/);
    if (path !== '/pricing') {
      expect(body).toContain('### Starter');
      expect(body).toContain('Planned compatibility targets: Claude Code, Codex, Google Antigravity.');
      expect(body).toContain('### Is directory approval guaranteed?');
      expect(body).toContain('/submit-to-directories/prepare?package=growth');
      expect(body.match(/Coming soon\./g)).toHaveLength(3);
    }
  }
});
