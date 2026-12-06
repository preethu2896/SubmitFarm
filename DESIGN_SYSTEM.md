# SubmitFarm design system

Updated 6 December 2026. Latest explicit owner clarification: **Unfair.so for DESIGN; ProductsFarm for WORKFLOW.** The preceding instruction claiming ProductsFarm replaced Unfair styling was an assistant misunderstanding and is superseded. This document is the visual authority for every AI tool.

## Visual reference

Use https://unfair.so/ for appearance: white canvas, dark ink, electric blue actions, generous spacing, display-led headings, quiet surfaces and restrained rounded controls. Apply this language to our homepage, product discovery, detail, forms, dashboard and authentication. ProductsFarm informs what pages do and how users progress; do not import its pink branding or typography as the visual target.

## Typography and palette

Body: self-hosted Inter Variable. Display: current self-hosted Instrument Serif 400 fallback, with light weight/tight tracking and responsive scale. Unfair's actual display font is That That New Pixel, but the owner has explicitly deferred pixel typography. Do not buy/download/implement it or treat licensing as a blocker. The current fallback is not an exact match.

Background #ffffff; surface #f5f5f5; ink #1a1a1a; muted #6e6e6e; border #e5e5e5. Action #0033ff; hover #0029cc; tint #ebefff. Submit stays ink; Farm stays blue in navbar, footer and auth. Controls have visible focus and comfortable touch targets; keep small operational text readable. Product and dashboard headings may use Inter when scanning requires it.

## Implementation

Canonical stylesheet: app/theme.css is the only application CSS import in app/layout.tsx. It contains Tailwind directives, shared structures, authentication rules and the Unfair-inspired tokens. The former globals/redesign/scout/interface/auth imports were consolidated during the audit repair; 707 exact overridden declarations were removed. Further unused-selector cleanup requires browser acceptance. Keep card/table record parity. No decorative farm scene, watering, wiggle, copied testimonials or fake activity.

## Workflow reference

Read PRODUCTSFARM_WORKFLOW_REVIEW.md for URL-first preparation, editable facts, account/eligibility, tier/week booking, weekly discovery and actionable dashboards. Implement these jobs using the Unfair-inspired design. Preserve our own three-feedback-test gate, assigned Free/chosen Premium weeks, automated directory campaigns and one-time offers. No mandatory badge or copied SEO guarantees.

## Acceptance

Inspect desktop and 320/375px mobile pages, keyboard focus, overflow, long content and reduced motion. Compare appearance against Unfair and interaction sequencing against the ProductsFarm workflow review. Public Markdown twins remain safe and private data excluded. Do not claim full visual or workflow parity from shared CSS alone. B04 live acceptance and B03 webhook delivery status stay in BUILD_PLAN.md.
