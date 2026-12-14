# SubmitFarm design system

Updated 10 December 2026. Latest explicit owner clarification: **Unfair.so for DESIGN; ProductsFarm for WORKFLOW.** The preceding instruction claiming ProductsFarm replaced Unfair styling was an assistant misunderstanding and is superseded. This document is the visual authority for every AI tool.

## Visual reference

Homepage layout: a compact open hero, ranked rows alongside directory and results links on desktop, and a single feed followed by the directory card on mobile. Use the SubmitFarm blue palette and the same Instrument Serif regular face for the hero, display headings, and wordmark. Instrument Sans serves the homepage body, controls, and supporting labels. The homepage has no ad slots, sponsored treatment, or floating ad.

The 11 December site redesign uses connected discovery navigation across board, catalog and archives. Pale blue surfaces mark high-priority areas such as the homepage URL entry, listing heading, and campaign entry. The dashboard uses a separate workspace navigation column that wraps into a row on smaller screens. Keep the launch step content and primary actions inside the existing wizard flow.

Use https://unfair.so/ for appearance: white canvas, dark ink, electric blue actions, generous spacing, display-led headings, quiet surfaces and restrained rounded controls. Apply this language to our homepage, product discovery, detail, forms, dashboard and authentication. ProductsFarm informs what pages do and how users progress; do not import its pink branding or typography as the visual target.

## Typography and palette

The permanent SubmitFarm type system uses Instrument Serif Regular and Instrument Sans Variable. The root layout self-hosts both through `next/font/local`. Use `--font-display` for editorial type, `--font-body` for interface type, and `--font-mono` for code, configuration and embed snippets. Tailwind’s font utilities resolve to the same tokens.

| Role | Family | Weight |
| --- | --- | --- |
| Wordmark, hero, major page headings, marketing section headings and display prices | Instrument Serif | 400 |
| Product names and card headings | Instrument Sans | 600 |
| Navigation and form labels | Instrument Sans | 500 |
| Buttons | Instrument Sans | 500–600 |
| Body, form inputs, captions and metadata | Instrument Sans | 400 |
| Tables and directory listings | Instrument Sans | 400–500 |
| Dashboard and admin interface | Instrument Sans | 400–600 |

Use the regular Instrument Serif face without synthesized bold. Keep body tracking natural, and use compact tracking only where display text benefits from it. The self-hosted WOFF2 files ship with their OFL licenses. Instrument Sans uses the default width with the full weight range. [Instrument typefaces source](https://github.com/google/fonts/tree/97b86ff6f36da243cc5de16185f9e82eebec2970/ofl)

The shared wordmark uses Instrument Serif Regular with the existing rounded blue icon. It measures 24px on desktop, 22px at 640px and below, and 19px at 359px and below. Submit uses #1A1A1A and Farm uses #0033FF. Sponsored cards retain the blue tint and crown treatment.

Background #ffffff; surface #f5f5f5; ink #1a1a1a; muted #6e6e6e; border #e5e5e5. Action #0033ff; hover #0029cc; tint #ebefff (`::selection` uses `#ebefff` fill with `#0033ff` ink). Submit stays ink; Farm stays blue in navbar, footer and auth. Typography scale: hero `clamp(48px, 6.2vw, 88px)`, page H1 `clamp(40px, 4.5vw, 64px)`, section H2 `clamp(28px, 3vw, 40px)`. Standardized radii: `8px` controls/inputs, `12px` cards/panels, `999px` badges/pills. Controls have visible focus (`:focus-visible`) and `>=44px` comfortable touch targets on mobile/interactive forms; the full-width desktop navigation (`60px` desktop, `36px` horizontal padding, `1px solid #e5e5e5` bottom border) places wordmark, `Launch board`, `All products`, `Upcoming`, `More` and the dark `Submit to directories` button (`#1a1a1a`) on the left, and blue `Launch` + `Sign in`/account controls on the right, with a `58px` mobile header and accessible `<=850px` grouped drawer. Keep small operational text readable. Product and dashboard card headings use Instrument Sans.

## Layout spacing

Shared content gutters are 24px on wide screens, 20px at tablet widths, 16px on phones and 12px below 360px. Standard pages use fluid top, bottom and heading spacing. Keep tighter spacing within a group of controls and reserve larger gaps between separate sections. The full-width directory catalogue and submission wizard retain their dedicated layouts.

The footer uses four aligned link columns on desktop and tablet, and two on phones.

## Implementation

Canonical stylesheet: app/theme.css is the only application CSS import in app/layout.tsx. It is organized into 16 logical sections containing Tailwind directives, design tokens, base styles, navigation/drawer rules, shared discovery/product/wizard components (including Page 02 two-column wizard preview, persistent bottom action bar, wizard-only footer suppression, and accessible modal/bottom-sheet patterns), active `.scout-*` / preview dashboard & test-drive classes, and 5 responsive `@media` blocks (unimported legacy `app/discovery.css` and `app/home-farm.css` removed in Phase A). Keep card/table record parity. No decorative farm scene, watering, wiggle, copied testimonials or fake activity.

## Workflow reference

Read PRODUCTSFARM_WORKFLOW_REVIEW.md and WORKFLOW_ALIGNMENT.md for URL-first preparation, editable facts, account/eligibility, tier/week booking, weekly discovery and actionable dashboards. Implement these jobs using the Unfair-inspired design. Preserve our founding-phase credit exemption (mandatory three-credit feedback gate deferred until explicit post-founding owner approval), assigned Free/chosen Premium weeks, automated directory campaigns and one-time offers. No mandatory badge or copied SEO guarantees.

## Acceptance

Inspect desktop and 320/375px mobile pages, keyboard focus, overflow, long content and reduced motion. Compare appearance against Unfair and interaction sequencing against the ProductsFarm workflow review. Public Markdown twins remain safe and private data excluded. Do not claim full visual or workflow parity from shared CSS alone. B04 live acceptance and B03 webhook delivery status stay in BUILD_PLAN.md.


## Implemented alignment — 10 December 2026

`app/theme.css` remains the single application stylesheet. Shared rules were edited in place; duplicate selectors were consolidated and obsolete generated-product-artwork rules removed. The approved logo, favicon, medals, crown and badge assets remain intact.

- Typography scale: 16px body and form inputs, 14px primary actions, and 12px minimum ordinary captions. Apply the current family and weight roles above.
- Composition: 1200px content container, 64–80px desktop page spacing, centred editorial homepage with a bounded 680px URL field, quiet neutral sections, consistent bordered panels and restrained blue actions. Existing responsive breakpoints remain; homepage spacing adapts down to 320px.
- Surfaces: approved palette, 8px controls and 12px panels; status colours retain meaning. Shadows are limited to floating menus/dialogs. Initial-letter product avatars use the blue tint, never an invented product screenshot.
- Real data: discovery, categories, recent/top feeds and product detail routes use the anonymous-RLS published/non-sample reader. Unknown product and fabricated founder detail URLs return 404. Unsupported archives, comparisons, locations, technology and founder datasets show clear empty states. No new profile, booking, payment or marketplace functionality was added.
- Public Markdown uses the same genuine records, excludes private routes and contains no fixture products. Product detail lookup is by slug rather than limited to the latest catalog page. Catalog feeds retain the existing 100-record reader bound.
- Accessibility: visible focus, semantic forms and existing keyboard/drawer behaviour retained; reduced-motion rules preserved; badge-copy buttons now have 44px targets.

Verification and remaining authenticated acceptance are recorded in REDESIGN_COVERAGE.md and BUILD_LOG.md. Shared styling is not proof that unreleased workflows or signed-in states are live.


## Submit-step rollback — 10 December 2026

Owner reverted both dedicated submit redesigns and then requested the remaining step changes reverted. Keep the submit wizard, previews and modal styling at baseline `76f9dd5`, including its original sizes, spacing and responsive rules. Original shared-control values are scoped to the submit page so the rest of the site retains its current visual system. This overrides earlier claims that the redesigned public-site metrics should also alter the submit steps.
