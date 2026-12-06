# ScrollLaunch — Sign Up, Login & Authentication Flow

> Historical competitor research - workflow alignment reviewed 4 December 2026. This file records earlier observations/claims about another service; prices, counts, technical details and results are not verified current facts. Recommendations here do not define SubmitFarm requirements. Use [our end-to-end plan](../END_TO_END_PLAN.md) and [PRD](../PRD.md) instead. SubmitFarm plans first-free/$15 additional-product launches, assistant-executed automated directory campaigns at proposed $39/30, $69/60 and $99/100, and a later marketplace pilot. No manual directory service, paid organic ranking, gate bypass or automatic renewal. Preserve the research below as historical reference, not our implementation plan.

---

## Sign Up / Login

**Method:** Google OAuth ONLY  
**Provider:** Google (via NextAuth)  
**Sign-in URL:** https://www.scrolllaunch.com/auth/signin  
**Sign-out URL:** https://www.scrolllaunch.com/auth/signout

---

## Flow (Human User)

1. Click **"Launch free"** or **"New Launch"** or **"Sign in"** anywhere on the site
2. Redirected to: `https://www.scrolllaunch.com/auth/signin?callbackUrl=<return-path>`
3. Click **"Continue with Google"** button
4. Google OAuth flow — sign in with Google account (must have verified email)
5. Redirected back to ScrollLaunch with session cookie set
6. For product submission, deep-link to: `https://www.scrolllaunch.com/auth/signin?callbackUrl=/dashboard/products/new`

---

## Flow (AI Agent on behalf of User)

Per `/auth.md`:
1. Surface the sign-in URL to the user, ask them to complete it
2. User authenticates with Google (interactive — no headless path)
3. Session established — NextAuth session cookie scoped to user account
4. Session inspectable at: `GET https://www.scrolllaunch.com/api/auth/session`
5. Authenticated requests to `/api/*` and `/dashboard/*` use the session cookie

---

## Session Details

| Detail | Value |
|--------|-------|
| **Credential type** | NextAuth session cookie (`oauth_session_cookie`) |
| **Session cookie name** | `next-auth.session-token` / `__Secure-next-auth.session-token` |
| **Cookie scope** | Same-origin only (not portable bearer token) |
| **Session lifespan** | 30 days from last activity |
| **On 401** | Restart sign-in flow (don't retry) |
| **CSRF protection** | `next-auth.csrf-token` / `__Host-next-auth.csrf-token` |

---

## OAuth Metadata

| Resource | URL |
|----------|-----|
| Protected Resource Metadata (RFC 9728) | `/.well-known/oauth-protected-resource` |
| Authorization Server Metadata (RFC 8414) | `/.well-known/oauth-authorization-server` |

---

## NOT Supported

- Bearer token issuance
- ID-JAG identity assertions
- Anonymous registration
- Device-code (RFC 8628) flow
- Programmatic/headless account creation
- `POST /agent/identity` (not served)

---

## Dashboard (Post Login)

After sign-in, makers access:

| Page | URL | Function |
|------|-----|---------|
| Main Dashboard | /dashboard | Overview |
| Analytics | /dashboard/analytics | View upvotes, page views, click stats |
| Products | /dashboard/products | Manage all submitted products |
| New Product | /dashboard/products/new | Submit a new product (AI prefill from URL) |
| Profile | /dashboard/profile | Edit display name, bio, links |
| Settings | /dashboard/settings | Account preferences |
| Streaks | /dashboard/streaks | Daily streak progress |
| Notifications | /dashboard/notifications | Activity notifications |

---

## Registration Requirements

- Must be 13+ years old
- Must have a Google account with verified email
- One account per person or legal entity
- No paid plan required to sign up (Free tier available)
