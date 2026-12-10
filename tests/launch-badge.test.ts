import { expect, test } from 'vitest';
import { launchBadgeUrls } from '@/lib/launch-badge';
import { hasLaunchBadge } from '@/lib/scraper/launch-badge';
import { formatLaunchWeek } from '@/lib/launch-week-preview';

test('badge verification requires an official image nested in the matching product link', () => {
  const { target, image } = launchBadgeUrls('correct-product');
  const badge = `<a href="${target}"><span><img src="${image}?theme=dark"></span></a>`;
  expect(hasLaunchBadge(badge, 'correct-product')).toBe(true);
  expect(hasLaunchBadge(badge.replace('?theme=dark', ''), 'correct-product')).toBe(true);
  expect(hasLaunchBadge(badge.replace('?theme=dark', '?type=first'), 'correct-product')).toBe(false);
  expect(hasLaunchBadge(`<!-- ${badge} -->`, 'correct-product')).toBe(false);
  expect(hasLaunchBadge(`<template>${badge}</template>`, 'correct-product')).toBe(false);
  expect(hasLaunchBadge(`<img src="${image}"><a href="${target}">Product</a>`, 'correct-product')).toBe(false);
  expect(hasLaunchBadge(badge, 'other-product')).toBe(false);
});

test('UTC launch dates use the ISO week number across year boundaries', () => {
  expect(formatLaunchWeek('2026-12-28')).toMatch(/^Week 53 · /);
  expect(formatLaunchWeek('2027-01-04')).toMatch(/^Week 1 · /);
});
