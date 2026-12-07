> Current workflow authority (7 December 2026): [WORKFLOW_ALIGNMENT.md](WORKFLOW_ALIGNMENT.md) aligns the supplied ProductsFarm report with our actual state. ProductsFarm = workflow; Unfair.so = design. No portfolios: future buy/sell Marketplace replaces that planned area and is omitted initially. Maker profiles/Founders remain. This supersedes older conflicting workflow/status notes; it does not make planned features live.

# Audit repair handoff — 6 December 2026

Owner authorization: “okay lets do it” after reviewing the Muse audit. Reference checkpoint: `740f481`. This is a local repair pass, not evidence of deployment or hosted migration application.

## Implemented locally

- F-03: confirmed committed migration 007 contained only `wha`. Replaced it with transactional test-challenge schema, owner-only non-secret reads, service-only issuance, per-tester advisory locking, one-active constraint, publication/self/sample/disabled-account guards, UTC consumed-challenge duplicate denial, and a fixed 15-second minimum / 30-minute lifetime. B08 completion remains absent. Added service-role execution and disabled-account SQL checks. Do not replay migrations 001–006.
- Signing now requires a dedicated random server-only `TEST_DRIVE_SIGNING_SECRET` of at least 32 characters. No Clerk or Supabase secret fallback. `.env.example` documents this; no real secret was written.
- F-02/F-12: directory offers are shared through `lib/offers.ts`: proposed $39/30, $69/60, $99/100 automated product-bound campaigns. Both HTML pages and Markdown use them, clearly unreleased. Pricing Markdown now includes the first-product Free/optional $15 Premium rule and later-product Premium requirement. Sign-in Markdown uses codes; draft Markdown distinguishes local/account drafts and incomplete acceptance.
- F-04: actual current footer already linked valid canonical routes, unlike the audit claim. Added permanent redirects for the three reported alternate URLs, with Markdown aliases.
- F-05: replaced personal Windows paths in public MCP configuration with explicit example placeholders.
- F-06/F-07/F-08/F-10: consolidated six imported application stylesheets into `app/theme.css`, removed 707 overridden exact-selector/property declarations while preserving conditional contexts, removed hidden hero proof markup and the unloaded pixel font name, restored the blue hero accent. Legacy unused-selector removal and comprehensive visual acceptance are not complete. This is consolidation, not a full redesign.
- F-13: corrected preview privacy/cookie copy for Clerk sessions and Supabase account drafts/assets; refund copy no longer describes a manual directory service. These remain preview notices, not finalized legal agreements. Operator/contact/retention details are still required before release.
- F-15: moved the interaction demo from `public/` to `design/interaction-demo.html`; it is no longer a served static asset.
- F-01: added safe Clerk error-code references and actionable mappings to custom email/Google UI, with a personal-data suppression test. This is diagnosis support, not a proven hosted login fix.

## Outstanding and limitations

- Hosted login root cause is unproven. Existing owner browser shows the email send failure. Automated hosted probes failed DNS/timeout; no diagnostic email was sent, no login/account was created, and no hosted setting changed. The Vercel app URL was corrected before this audit; do not blindly repeat that fix. Clerk documentation permits development keys on preview domains; development keys alone do not establish this failure's cause.
- Need actual provider error code after deploying the local diagnostics, plus owner Google/email verification. Do not weaken session/origin checks or create arbitrary user tokens.
- Migration 007 is not applied to Supabase. It must pass final local checks and be reviewed before any hosted access change.
- Browser probes against localhost also timed out; the dev server logged a successful homepage GET, but no screenshot/visual acceptance was obtained. Responsive, keyboard and visual regression checks remain pending. Do not call CSS consolidation visually verified.
- B03 webhook delivery remains deferred. B04 edit/delete/import/conflict/multi-account acceptance, B05 uploads, B06 moderation and B07 signed-in starts remain unverified live.
- F-09/F-11 need visual/auth-security review; keep the prebuilt additional-verification fallback until a custom flow supports the required security tasks.
- F-14 missing-space claims need rendered evidence: several cited source strings already contain spaces. Do not mechanically alter all inline JSX based on concatenated accessibility output.
- F-16–F-20 founder routes, tags taxonomy, unused view prop, navigation duplication and retired component cleanup remain a later repair pass. No new product units have started.

## Verification

Final results: 68/68 tests passed; lint passed; isolated production build including type validation and 161 static pages passed. Browser/E2E verification remains blocked by navigation timeouts. Exact command results are appended in BUILD_LOG.md. Initial restored migration passed all 66 existing tests. Subsequent default-timeout runs hit CPU/import timeouts; a short signing test fixture was corrected to match the new secret requirement. Do not treat those intermediate runs as final green acceptance.

## Exact next step

Review the locally validated patch and publish only with approval. Diagnose the actual hosted Clerk response before changing provider configuration. Apply migration 007 only through an approved hosted migration step after local acceptance. Keep indexing, checkout and live publication disabled.


Publishing authorization (6 December 2026): owner approved pushing this repair patch and future completed authorized changes automatically to origin/main, including the resulting Vercel deployments. Hosted migrations still require their own applicable approval.
