# Redesign coverage — 10 December 2026

Visual authority: Unfair-inspired approved SubmitFarm design, implemented in `app/theme.css`. ProductsFarm remains the workflow reference. This is visual and truthful-data alignment, not completion of the planned launch/payment systems.

## Verified locally

- `pnpm typecheck`: passed.
- `pnpm lint`: 0 errors; 1 pre-existing warning in the untracked `audit-output/submitfarm-comparison/audit-css-and-design.mjs`. That folder was not modified or staged.
- `pnpm test:run --maxWorkers=1 --testTimeout=15000`: 112/112 tests, 17 files. An earlier parallel run timed out in moderation under build contention; the complete single-worker rerun passed.
- `SUBMITFARM_BUILD_DIR=.next-redesign pnpm build`: passed, including compilation, lint/type validation and 137 prerendered pages. Temporary Next-generated TypeScript include was restored and is not a source change.
- Production server: `SUBMITFARM_BUILD_DIR=.next-redesign pnpm start` on localhost:3000.
- `pnpm test:e2e --workers=1` with installed Playwright Chromium: 12/12 passed in 1.4 minutes.
- Production route sweep: 68 route visits × 1440, 768, 390, 375 and 320px = 340 layout checks; no document overflow. This covers each existing page family and all 12 tool pages, not every possible database record or parameter.
- Reviewed screenshots: desktop homepage, products, sign-in, URL-first submission, pricing, directories, comparison empty state, search preview, editorial detail and 404; mobile homepage and representative public-family screenshots saved locally under ignored `.submitfarm/`.
- E2E exercised search/view switching, wizard navigation/recovery, extended categories/platform/technology/social inputs and live preview, modal/bottom sheet, unsafe URL handling, directory local brief, browser tools, navigation/focus/scroll lock, Markdown/private-route exclusion and unauthenticated API guards. No hosted submissions, payments, user deletion or migrations were performed.

## Honest limits

- Signed-out dashboard, profile, inbox, admin and live-test-drive visits redirect to the custom sign-in screen. Their shared CSS was aligned; authenticated/admin visual acceptance, live Google/email sign-in, real uploads, moderation writes and badge-copy use were not repeated with live accounts.
- No genuine published listing was available in the local public catalog. The populated detail renderer, source link, breadcrumb structured data and Markdown parity were tested with an isolated local test fixture, never seeded or served by the application. Live populated catalog/detail and entitlement/medal appearance still need genuine authorized records.
- One intermittent React hydration warning (#418) appeared during the rapid route/viewport sweep, attributed to `/categories/design`. A separate fresh-browser check of `/categories` and two repeated `/categories/design` loads did not reproduce it; custom sign-in also finished loading without page errors. Do not claim the intermittent warning is resolved.
- Booking, payments, voting, completed test credits, marketplace, verified winners and public maker-profile publication remain unimplemented. B03 deletion-webhook delivery and prior hosted acceptance remain separate outstanding work.
- Public discovery uses only published/non-sample anonymous-RLS data. The existing catalog reader bound is 100 records; detail lookup explicitly filters by slug. Empty or unavailable public data is never replaced with fixtures.

## Production route matrix

“Pass” means no document overflow at all five widths. A final sign-in path denotes a protected signed-out state, not authenticated acceptance. The deliberate unknown URL returns 404.

| Requested route | Final HTTP status | Final path | Layout |
| --- | --- | --- | --- |
| `/` | 200 | `/` | Pass |
| `/products` | 200 | `/products` | Pass |
| `/recent` | 200 | `/recent` | Pass |
| `/top` | 200 | `/top` | Pass |
| `/upcoming` | 200 | `/upcoming` | Pass |
| `/weeks` | 200 | `/weeks` | Pass |
| `/weeks/2026-48` | 200 | `/weeks/2026-48` | Pass |
| `/categories` | 200 | `/categories` | Pass |
| `/categories/design` | 200 | `/categories/design` | Pass |
| `/tags` | 200 | `/tags` | Pass |
| `/tags/design` | 200 | `/tags/design` | Pass |
| `/tech-stack` | 200 | `/tech-stack` | Pass |
| `/tech-stack/web` | 200 | `/tech-stack/web` | Pass |
| `/founders` | 200 | `/founders` | Pass |
| `/countries` | 200 | `/countries` | Pass |
| `/compare` | 200 | `/compare` | Pass |
| `/research` | 200 | `/research` | Pass |
| `/research/product-directories` | 200 | `/research/product-directories` | Pass |
| `/directories` | 200 | `/directories` | Pass |
| `/directories/curlship` | 200 | `/directories/curlship` | Pass |
| `/submit-to-directories` | 200 | `/submit-to-directories` | Pass |
| `/directory-submission` | 200 | `/directory-submission` | Pass |
| `/mcp` | 200 | `/mcp` | Pass |
| `/tools` | 200 | `/tools` | Pass |
| `/tools/dr-checker` | 200 | `/tools/dr-checker` | Pass |
| `/tools/serp-preview` | 200 | `/tools/serp-preview` | Pass |
| `/tools/on-page-audit` | 200 | `/tools/on-page-audit` | Pass |
| `/tools/bulk-dr` | 200 | `/tools/bulk-dr` | Pass |
| `/tools/dr4-checker` | 200 | `/tools/dr4-checker` | Pass |
| `/tools/geo-checker` | 200 | `/tools/geo-checker` | Pass |
| `/tools/keyword-ideas` | 200 | `/tools/keyword-ideas` | Pass |
| `/tools/seo-compare` | 200 | `/tools/seo-compare` | Pass |
| `/tools/ai-prompts` | 200 | `/tools/ai-prompts` | Pass |
| `/tools/og-checker` | 200 | `/tools/og-checker` | Pass |
| `/tools/dofollow-checker` | 200 | `/tools/dofollow-checker` | Pass |
| `/tools/llms-txt-generator` | 200 | `/tools/llms-txt-generator` | Pass |
| `/pricing` | 200 | `/pricing` | Pass |
| `/blog` | 200 | `/blog` | Pass |
| `/blog/prepare-your-product-launch` | 200 | `/blog/prepare-your-product-launch` | Pass |
| `/alternatives` | 200 | `/alternatives` | Pass |
| `/alternatives/product-hunt` | 200 | `/alternatives/product-hunt` | Pass |
| `/about` | 200 | `/about` | Pass |
| `/how-it-works` | 200 | `/how-it-works` | Pass |
| `/faq` | 200 | `/faq` | Pass |
| `/contact` | 200 | `/contact` | Pass |
| `/privacy` | 200 | `/privacy` | Pass |
| `/terms` | 200 | `/terms` | Pass |
| `/rules` | 200 | `/rules` | Pass |
| `/refund-policy` | 200 | `/refund-policy` | Pass |
| `/cookies` | 200 | `/cookies` | Pass |
| `/signin` | 200 | `/signin` | Pass |
| `/signup` | 200 | `/signup` | Pass |
| `/auth/email-verify` | 200 | `/auth/email-verify` | Pass |
| `/submit` | 200 | `/submit` | Pass |
| `/dashboard` | 200 | `/signin` | Pass |
| `/dashboard/profile` | 200 | `/signin` | Pass |
| `/dashboard/inbox` | 200 | `/signin` | Pass |
| `/admin` | 200 | `/signin` | Pass |
| `/test-drive` | 200 | `/signin` | Pass |
| `/auth/complete` | 200 | `/signin` | Pass |
| `/auth/callback` | 200 | `/auth/callback` | Pass |
| `/today` | 200 | `/` | Pass |
| `/login` | 200 | `/signin` | Pass |
| `/c/ai` | 200 | `/categories/artificial-intelligence` | Pass |
| `/directory-service` | 200 | `/submit-to-directories` | Pass |
| `/resources/submission-guide` | 200 | `/directory-submission` | Pass |
| `/refunds` | 200 | `/refund-policy` | Pass |
| `/no-such-page-redesign` | 404 | `/no-such-page-redesign` | Pass |


## Follow-up: each submit step and live preview

Direct step layouts were redesigned after the shared-style pass. Website, Product, Details and Launch each received their own composition; the sidebar, expanded preview and dialogs were aligned to the approved design. See DESIGN_SYSTEM.md for the implemented rules.

- All four steps checked at 1440/768/390/375/320px (20 layout states); all step labels remain visible, sticky actions remain inside the viewport with 44px targets, and no document overflow was observed.
- Reviewed desktop and mobile captures of all four steps, plus desktop expanded preview and mobile preview sheet.
- Extended the existing browser test to verify serif step headings, editing/selection and preview synchronization, recovery, modal focus trapping/restoration, and maximum-length unbroken user text in preview/review.
- 112 regression tests passed; full 12-test E2E suite passed; final targeted wizard/long-text test passed after the last scoped CSS change. Typecheck, lint and production build passed. The only lint warning is the pre-existing untracked audit script.
- Live authenticated uploads/account saves/moderation writes remain manual acceptance; existing backend regression tests passed. No new booking, payment, publication or entitlement functionality was introduced.


## Latest correction: compact first three steps

Steps 1–3 now use short headings and dense layouts. Categories/technologies/socials/optional audience fields remain accessible in focused dialogs. The compact sidebar is a product-page preview; both preview types remain in the expanded dialog. No business or persistence contracts changed.

Final verification: 112 regression tests, full 12-test browser suite, typecheck, lint and production build passed. No page scrolling in any of the first three steps at 1440×768, 1366×650, 768×812, 390×812, 375×812 or 320×812. Keyboard typing focus, panel close/restore, original validation and draft recovery were exercised. Step 4 remains a longer review screen. Arbitrary zoom, virtual-keyboard heights, every error combination and live authenticated uploads were not exhaustively tested; normal document flow remains available rather than hiding overflow.
