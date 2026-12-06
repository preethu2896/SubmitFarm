# B03 - Clerk and Supabase development setup

Status: local integration implemented, development credentials detected, Clerk integration verified enabled and Supabase-side connection reported by owner. Hosted migration 003 and rollback tests passed on 5 December 2026. Real owner login, profile read and session reload are verified; sign-out is also verified; second-account isolation and signed deletion delivery remain pending. B02 is already applied to SubmitFarm-dev (`lwhwmuykcrdgncjxjhvd`). Never replay its core migration blindly.

## Owner setup

1. In Clerk, create an application named **SubmitFarm**, keep **Development** mode, and enable **Google** sign-in. Leave the dashboard open. A paid Clerk plan is not required for initial development testing.
2. Copy `.env.example` to `.env.local` locally. Fill the Clerk publishable/secret key pair from that development application, and the Supabase publishable/secret key pair from the identified development project. Never paste secret keys in chat, screenshots or documentation. Never prefix a secret with `NEXT_PUBLIC_`.
3. Enable the native Supabase integration in Clerk, and add that Clerk application's issuer/domain as a third-party authentication provider in Supabase. Use the native integration, not a legacy JWT template. Verify the issuer is the intended application before saving security settings. An assistant changing these settings must follow the applicable action-time confirmation flow.
4. Review and apply only `supabase/migrations/202612050003_clerk_account_lifecycle.sql` after local tests pass and hosted permission-change approval is obtained. Run `supabase/tests/b03_identity_lifecycle.sql` in the same dev project; it rolls back fixtures. SQL Editor does not automatically reconcile CLI migration history.
5. Set a reachable Clerk webhook endpoint `/api/webhooks/clerk` subscribed to `user.deleted`; store its signing secret privately as `CLERK_WEBHOOK_SIGNING_SECRET`. Localhost alone is not reachable by Clerk. A configured development tunnel or deployed development instance is needed for real delivery testing.
6. Restart Next.js after environment changes. On this machine use `pnpm exec next dev --hostname localhost` to match the configured callback origin; binding only to 127.0.0.1 caused Clerk/Next localhost proxy failures during verification. Use the same app origin as `NEXT_PUBLIC_APP_URL` (default `http://localhost:3000`). Register the appropriate return origins in provider configuration if requested. Production uses its own keys, origin, webhook and project configuration.

## What the implementation does

- Both Clerk keys absent: honest local preview; no keyless app creation. Partial/mismatched configuration: account paths fail closed.
- Clerk sign-in/sign-up return through `/auth/complete`. New users explicitly choose a public display name and unique handle; sign-in email and provider subject are not copied into public profile rows.
- Server reads use a per-request Clerk session token with the ordinary Supabase publishable key and RLS. A failed token/database read never falls back to elevated access.
- Only verified same-origin account provisioning and signature-verified deletion events use the server-only Supabase secret. Clients cannot supply their own identity or staff role.
- Signed deletion events disable the identity and store a private tombstone, including deletion before provisioning. Retries cannot resurrect the account. This is access revocation, not a promise to erase public products or fulfill a complete data-erasure request.
- Private account APIs are not cached. Dashboard/auth completion have no public Markdown twin. Sign-in and sign-up have concise, session-free Markdown pages.
- Product drafts remain browser-local until B04. No real publication, payment, test credit or campaign is created by B03.

## Verification still required before B03 is Done

Use two real development accounts to test Google sign-in, callback/return paths, explicit profile setup, reload/session restoration, sign-out, unauthorized API responses and cross-owner isolation through PostgREST. Confirm actual signed deletion webhook delivery, duplicate handling and denied access after deletion. SQL tests simulate claims and cannot substitute for Clerk issuer/signature validation.

Official setup references: [Clerk Next.js](https://clerk.com/docs/nextjs/getting-started/quickstart), [native Clerk/Supabase integration](https://supabase.com/docs/guides/auth/third-party/clerk).


## Custom access screen - 5 December 2026

The main /signin and /signup routes now use our own single-card Google-only interface. Clerk Core 3 signIn.sso starts OAuth, /auth/callback uses HandleSSOCallback, and the verified session continues through /auth/complete to the original safe resource path. Existing public profile setup remains unchanged. The /signin/verify and /signup/verify branches retain Clerk's secure UI for extra verification or missing provider requirements; the regular screen has no nested prebuilt card. Clerk dashboard provider settings were not changed and existing email sign-in capability was not disabled remotely.

Research: ProductsFarm's public /login has one Sign in heading, Google action and account/legal note (also an email-link option). SubmitFarm's chosen implementation is Google-only, as agreed in this chat; this is an adapted layout rather than a complete copy of its email flow. Uses Clerk's current Core 3 OAuth custom flow, not legacy authenticateWithRedirect. Google sign-in must be reverified after this flow change before claiming end-to-end success. Additional session-task/MFA configurations require dedicated integration testing before enabling them.


## Email links and branded email - 5 December 2026

The access card now matches the supplied reference structure: centered brand/title, Google button, email divider, labelled email input, pink link-request button, and legal copy below the card. EmailAccess uses Clerk Core 3 emailLink.sendLink for existing users; only form_identifier_not_found starts a new verified sign-up attempt. Configuration, rate-limit and other failures do not silently create accounts or claim delivery. Email values remain component-local, not URLs/local storage. A 30-second UI resend delay complements Clerk's provider rate limits. Successful SDK verification/finalization still goes through /auth/complete and server-owned profile setup. /auth/email-verify is private, handles expired/invalid/client-mismatch states, and never treats a query flag as verification evidence.

Clerk public configuration was read on 5 December: email enabled, required and verified at sign-up, but first_factors and verifications each contained email_code only. Owner must enable **Email verification link** for both sign-in and sign-up verification in Clerk; keep same-device/browser protection enabled. No security settings changed through UI. Delivery remains unverified until the owner enables these options and initiates a real email request. No email or authentication secret was sent to an arbitrary recipient by the assistant.

Personalized templates magic_link_sign_in and magic_link_sign_up were previewed (200), applied to SubmitFarm Development through the official Backend API and read back successfully. Subjects are Your SubmitFarm sign-in link and Verify your email to join SubmitFarm. Body greets user.email_address, uses SubmitFarm colours, preserves the provider magic_link and ttl_minutes, request context and ignore-this-request notice. Names are not guessed before profile creation. Email delivery remains with Clerk; from-domain and security settings unchanged. Development delivery may retain Clerk's development sender/labels.

Reviewable source is emails/clerk/magic-link.html and magic-link.revolvapp.html. scripts/clerk-email-templates.mjs previews by default and applies only with --apply, checks the exact development instance, validates required variables and backs up existing templates under ignored .submitfarm/clerk-template-backups. Never commit local environment or backup data. No template updates were applied to production.

## B04 origin verification — 6 December

Use pnpm dev at http://localhost:3000 (scripts now bind localhost). Alternate-port preview returned unauthenticated draft POST despite cached client sign-in state; configured-origin session succeeded with POST 200 and persisted draft reload. Never loosen authorizedParties or CSRF checks to make a preview pass.
