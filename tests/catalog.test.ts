import { describe, expect, it } from 'vitest';
import { filterProducts, growthStage, parseFilters, products } from '@/lib/catalog';
import { parseDraft, isPublicWebUrl } from '@/lib/drafts';
import { markdownFor } from '@/lib/markdown';
import { contentPages } from '@/lib/content';

describe('growth reflects completed participation', () => {
  it.each([[0, 'sprout'], [5, 'sprout'], [6, 'crop'], [24, 'crop'], [25, 'tree'], [74, 'tree'], [75, 'golden_harvest']])('count %s yields %s', (count, stage) => {
    expect(growthStage(Number(count))).toBe(stage);
  });
  it('keeps unpublished drafts as seed regardless of count', () => expect(growthStage(100, false)).toBe('seed'));
});
describe('server catalog filtering', () => {
  it('matches names without case sensitivity and respects pricing/category', () => {
    const found = filterProducts(parseFilters({ q: 'PATCH', category: 'developer-tools', pricing: 'Open source' }));
    expect(found.map(p => p.slug)).toEqual(['patchwork']);
    expect(filterProducts(parseFilters({ q: 'PATCH', pricing: 'Free' }))).toEqual([]);
  });
  it('keeps under-reviewed and most-tested order separate', () => {
    expect(filterProducts(parseFilters({}))[0].slug).toBe('margin');
    expect(filterProducts(parseFilters({ sort: 'most-tested' }))[0].slug).toBe('postleaf');
  });
  it('normalizes invalid query types, sort values, and page bounds', () => {
    expect(parseFilters({ q: ['bad'], page: '-4', sort: 'sponsored' })).toMatchObject({ query: '', page: 1, sort: 'needs-feedback' });
  });
});
describe('public Markdown boundaries', () => {
  it('supports every informational page', () => {
    for (const key of Object.keys(contentPages)) expect(markdownFor(`/${key}`)).toContain(contentPages[key].title);
  });
  it('returns the same filtered product records in Markdown', () => {
    const body = markdownFor('/products', { q: 'margin' }, { products: products.map(p => ({ ...p, is_sample: false })), populatedCategories: [] });
    expect(body).toContain('/products/margin');
    expect(body).not.toContain('/products/patchwork');
    expect(body).not.toContain('fictional');
    expect(markdownFor('/products')).not.toContain('/products/margin');
  });
  it('never exposes private paths or unknown records', () => {
    for (const path of ['/dashboard', '/admin', '/dashboard/orders/1', '/products/not-found', '/categories/not-found', '/portfolios', '/portfolios/margin']) expect(markdownFor(path)).toBeNull();
  });
  it('preserves founders HTML/Markdown discovery while omitting portfolios', () => {
    expect(markdownFor('/founders')).toContain('Independent founders');
    expect(markdownFor('/founders/margin')).toBeNull();
    expect(markdownFor('/founders')).toContain('No public records');
  });
});
describe('local draft validation', () => {
  it('rejects corrupted storage and excessive content', () => {
    expect(parseDraft({ name: 'incomplete' })).toBeNull();
    expect(parseDraft({ website: '', name: 'x'.repeat(61), tagline: '', description: '', category: '', pricing: '', savedAt: '' })).toBeNull();
  });
  it('accepts only HTTP(S) URLs without credentials', () => {
    expect(isPublicWebUrl('https://example.com')).toBe(true);
    expect(isPublicWebUrl('javascript:alert(1)')).toBe(false);
    expect(isPublicWebUrl('https://user:secret@example.com')).toBe(false);
  });
});


import { parseInterests, parsePracticeNotes } from '@/lib/scout';
describe('private preview storage boundaries', () => {
  it('keeps only valid, distinct interests', () => expect(parseInterests(['design', 'design', 'fake', 4])).toEqual(['design']));
  it('rejects malformed notes and unknown products', () => {
    const note = { id: 'practice-1', slug: 'margin', verdict: 'found_bug', comment: 'The label was unclear.', createdAt: '2026-12-02T12:00:00Z' };
    expect(parsePracticeNotes([note, { ...note, slug: 'unknown' }, { ...note, comment: 'x'.repeat(801) }, { ...note, verdict: 'fake' }])).toEqual([note]);
  });
  it('keeps public practice parity without exposing workspace data', () => {
    expect(markdownFor('/today')).toBe(markdownFor('/'));
    expect(markdownFor('/test-drive/margin')).toContain('Personal sessions remain private');
    expect(markdownFor('/dashboard/inbox')).toBeNull();
    expect(markdownFor('/dashboard/profile')).toBeNull();
  });
});
