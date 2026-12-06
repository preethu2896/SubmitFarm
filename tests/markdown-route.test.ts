import { expect, test } from 'vitest';
import { NextRequest } from 'next/server';
import { GET } from '@/app/api/markdown/route';

test('forwarded Markdown target survives rewritten request URLs', async () => {
  const response = GET(new NextRequest('http://localhost:3000/products/margin.md', {
    headers: { 'x-submitfarm-markdown-path': '/products/margin' },
  }));
  expect(response.status).toBe(200);
  expect(await response.text()).toMatch(/^# Margin\n/);
});

test('rewritten private paths stay excluded without returning homepage fallback', async () => {
  for (const privatePath of ['/dashboard/profile', '/admin']) {
    const response = GET(new NextRequest(`http://localhost:3000${privatePath}.md`, {
      headers: { 'x-submitfarm-markdown-path': privatePath },
    }));
    expect(response.status).toBe(404);
    expect(await response.text()).not.toContain('Preetham');
  }
});
