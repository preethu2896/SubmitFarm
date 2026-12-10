# SubmitFarm design system

Updated 10 December 2026. Latest explicit owner clarification: **Unfair.so for DESIGN; ProductsFarm for WORKFLOW.** The preceding instruction claiming ProductsFarm replaced Unfair styling was an assistant misunderstanding and is superseded. This document is the visual authority for every AI tool.

## Visual reference

Use https://unfair.so/ for appearance: white canvas, dark ink, electric blue actions, generous spacing, display-led headings, quiet surfaces and restrained rounded controls. Apply this language to our homepage, product discovery, detail, forms, dashboard and authentication. ProductsFarm informs what pages do and how users progress; do not import its pink branding or typography as the visual target.

## Typography and palette

Body: self-hosted Inter Variable. Display: current self-hosted Instrument Serif 400 fallback for editorial hero, page and section headings, with light weight/tight tracking and responsive scale. The owner has explicitly deferred proprietary pixel typography. Do not buy/download/implement it or treat licensing as a blocker. The current fallback is not an exact match. Brand wordmark & favicon (10 December 2026): the shared `SubmitFarm` brand mark in the navbar, mobile drawer, footer and auth uses the rounded-square `#0033ff` icon (`public/brand/logo.png`, favicon `app/icon.png` + `app/apple-icon.png`) paired with self-hosted `Instrument Serif` `400` (`24px` desktop, `22px` `<=640px`, `19px` `<=359px`, `letter-spacing: -0.025em`, `Submit` `#1a1a1a` and `Farm` `#0033ff`). Sponsored placement cards (`is-sponsored`) pair the `#EBEFFF` tint and subtle `#0033FF` border with the white crown inside a `#0033FF` circle SVG when authorized.

Background #ffffff; surface #f5f5f5; ink #1a1a1a; muted #6e6e6e; border #e5e5e5. Action #0033ff; hover #0029cc; tint #ebefff (`::selection` uses `#ebefff` fill with `#0033ff` ink). Submit stays ink; Farm stays blue in navbar, footer and auth. Typography scale: hero `clamp(48px, 6.2vw, 88px)`, page H1 `clamp(40px, 4.5vw, 64px)`, section H2 `clamp(28px, 3vw, 40px)`. Standardized radii: `8px` controls/inputs, `12px` cards/panels, `999px` badges/pills. Controls have visible focus (`:focus-visible`) and `>=44px` comfortable touch targets on mobile/interactive forms; the full-width desktop navigation (`60px` desktop, `36px` horizontal padding, `1px solid #e5e5e5` bottom border) places wordmark, `Launch board`, `All products`, `Upcoming`, `More` and the dark `Submit to directories` button (`#1a1a1a`) on the left, and blue `Launch` + `Sign in`/account controls on the right, with a `58px` mobile header and accessible `<=850px` grouped drawer. Keep small operational text readable. Product and dashboard headings may use Inter when scanning requires it.

## Implementation

Canonical stylesheet: app/theme.css is the only application CSS import in app/layout.tsx. It is organized into 16 logical sections containing Tailwind directives, design tokens, base styles, navigation/drawer rules, shared discovery/product/wizard components (including Page 02 two-column wizard preview, persistent bottom action bar, wizard-only footer suppression, and accessible modal/bottom-sheet patterns), active `.scout-*` / preview dashboard & test-drive classes, and 5 responsive `@media` blocks (unimported legacy `app/discovery.css` and `app/home-farm.css` removed in Phase A). Keep card/table record parity. No decorative farm scene, watering, wiggle, copied testimonials or fake activity.

## Workflow reference

Read PRODUCTSFARM_WORKFLOW_REVIEW.md and WORKFLOW_ALIGNMENT.md for URL-first preparation, editable facts, account/eligibility, tier/week booking, weekly discovery and actionable dashboards. Implement these jobs using the Unfair-inspired design. Preserve our founding-phase credit exemption (mandatory three-credit feedback gate deferred until explicit post-founding owner approval), assigned Free/chosen Premium weeks, automated directory campaigns and one-time offers. No mandatory badge or copied SEO guarantees.

## Acceptance

Inspect desktop and 320/375px mobile pages, keyboard focus, overflow, long content and reduced motion. Compare appearance against Unfair and interaction sequencing against the ProductsFarm workflow review. Public Markdown twins remain safe and private data excluded. Do not claim full visual or workflow parity from shared CSS alone. B04 live acceptance and B03 webhook delivery status stay in BUILD_PLAN.md.


## Implemented alignment — 10 December 2026

`app/theme.css` remains the single application stylesheet. Shared rules were edited in place; duplicate selectors were consolidated and obsolete generated-product-artwork rules removed. The approved logo, favicon, medals, crown and badge assets remain intact.

- Typography: Inter Variable 16px/1.65 body; 16px form inputs; 14px primary actions; 12px minimum ordinary captions. Instrument Serif 400 for editorial display, page and section headings; Inter 500–600 for cards, forms, workspace and moderation headings. No new fonts or pixel typography.
- Composition: 1200px content container, 64–80px desktop page spacing, centred editorial homepage with a bounded 680px URL field, quiet neutral sections, consistent bordered panels and restrained blue actions. Existing responsive breakpoints remain; homepage spacing adapts down to 320px.
- Surfaces: approved palette, 8px controls and 12px panels; status colours retain meaning. Shadows are limited to floating menus/dialogs. Initial-letter product avatars use the blue tint, never an invented product screenshot.
- Real data: discovery, categories, recent/top feeds and product detail routes use the anonymous-RLS published/non-sample reader. Unknown product and fabricated founder detail URLs return 404. Unsupported archives, comparisons, locations, technology and founder datasets show clear empty states. No new profile, booking, payment or marketplace functionality was added.
- Public Markdown uses the same genuine records, excludes private routes and contains no fixture products. Product detail lookup is by slug rather than limited to the latest catalog page. Catalog feeds retain the existing 100-record reader bound.
- Accessibility: visible focus, semantic forms and existing keyboard/drawer behaviour retained; reduced-motion rules preserved; badge-copy buttons now have 44px targets.

Verification and remaining authenticated acceptance are recorded in REDESIGN_COVERAGE.md and BUILD_LOG.md. Shared styling is not proof that unreleased workflows or signed-in states are live.


## Submit flow — direct step redesign (10 December 2026)

The submission wizard has dedicated layouts, beyond the site-wide typography pass. Use `components/submit/step-heading.tsx` for step headings, `components/product-draft-form.tsx` for the existing controlled workflow and `components/submit/listing-preview.tsx` for both preview sizes. Keep all styling in the wizard section and existing responsive blocks of `app/theme.css`.

- A 1120px editing workspace, full-width four-step navigation, white editing surface and neutral preview rail. All four step labels stay visible on mobile.
- Website: source/import status, identity/name/logo and screenshot areas are distinct. Existing URL retry/change, upload guidance and image actions are retained.
- Product: tagline and description stay on the page; Technologies and Social links open focused dialogs using the original controlled fields.
- Details: a category-picker dialog, compact four-choice pricing row, platforms, optional audience/alternatives dialog and page address. Pricing choices describe the submitted product, not SubmitFarm billing.
- Launch: actual draft facts, readiness/edit links, launch-comment drafting and account/review actions form a review screen. It does not imply booking, payment or publication is enabled.
- Steps 1–3 use Instrument Serif 400 at 32px desktop / 28px mobile; the Launch review retains 44px / 36px. Inter is used for fields, labels and controls. Controls have consistent 8px radii and primary footer actions remain at least 44px high.
- Sidebar preview shows discovery-card and product-page views; the wider expanded preview leads with the product page. Only draft text and existing extracted/uploaded media are used. An absent image has an explicit neutral placeholder. No invented engagement, awards or Premium states.
- Preview is available from every step. Desktop dialog/mobile sheet retain Escape and trigger-focus restoration, and now trap keyboard focus. The fixed action bar uses short mobile labels and safe-area spacing.

Do not replace these direct layouts with generic form cards or undo the existing handlers, recovery keys, validation, upload and moderation contracts. Pixel typography, booking and payments remain deferred.


### Owner correction: compact first three steps

Steps 1–3 must stay concise and fit a normal desktop/mobile viewport without page scrolling. Remove duplicate headings, helper paragraphs and oversized vertical spacing. Use `is-compact` on the wizard for this layout; do not restore the prior large section-based form.

Keep required inputs visible. Secondary fields remain reachable in focused dialogs and preserve the same handlers, validation and draft data. The compact sidebar shows the product page only; expanded preview retains both views. No page-level `overflow: hidden` is used to conceal fields. Dialogs and text editors may scroll internally when their content requires it. Step 4 remains a full review screen.
