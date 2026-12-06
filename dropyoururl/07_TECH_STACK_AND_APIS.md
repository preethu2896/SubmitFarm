# dropyoururl — Tech Stack, Architecture & Internal APIs

> Historical competitor research - workflow alignment reviewed 4 December 2026. This file records earlier observations/claims about another service; prices, counts, technical details and results are not verified current facts. Recommendations here do not define SubmitFarm requirements. Use [our end-to-end plan](../END_TO_END_PLAN.md) and [PRD](../PRD.md) instead. SubmitFarm plans first-free/$15 additional-product launches, assistant-executed automated directory campaigns at proposed $39/30, $69/60 and $99/100, and a later marketplace pilot. No manual directory service, paid organic ranking, gate bypass or automatic renewal. Preserve the research below as historical reference, not our implementation plan.

**Source:** Extraction of bundle `index-DfIZeK0z.js` and public network endpoints.

---

## 1. Frontend Architecture
- **Framework:** React / Modern SPA bundled with **Vite**
- **Styling:** Custom responsive CSS + Google Fonts:
  - *Manrope* (`manrope-latin-wght-normal-DHIcAJRg.woff2`)
  - *Unbounded* (`unbounded-latin-wght-normal-D5afBTBx.woff2`)
- **Animation Engine:** CSS keyframes + physics/canvas rendering for 3D box drops, collisions, and pile dynamics.

---

## 2. Backend & Third-Party Integrations

### Database & Auth: Supabase
- Powers user authentication (`supabase.co`), session management, and database relations.
- Supports OAuth and email logins.
- Client stores JWT session tokens securely in the browser.

### Payment Processing: Dodo Payments
- Integrated via client-side checkout scripts (`dodopayments`).
- Handles Webhooks on the server to apply boost upgrades, scale box dimensions, and schedule auto-drops.

---

## 3. Discovered Internal API Endpoints

The single page application communicates with the backend via `/api/*`:

| Endpoint | Method | Functionality |
| :--- | :--- | :--- |
| `/api/access` | GET/POST | Check permissions and feature entitlements |
| `/api/floor` | GET | Fetch current state of the drop zone (active boxes, positions) |
| `/api/stats` | GET | Global platform metrics (total drops, votes, visits) |
| `/api/top-today` | GET | Retrieve today's trending / fire 🔥 boxes |
| `/api/visit` | POST | Track an outbound click to a product website |
| `/api/discount` | POST | Validate and apply promo discount codes at checkout |
| `/api/me` | GET | Authenticated user profile and account details |
| `/api/me/pending` | GET | Pending verification or boost statuses |
| `/api/me/checklist` | GET | User onboarding tasks (add badge, share card) |
| `/api/me/notifications` | GET | In-app user notifications (upvotes, reviews, reports) |
| `/api/me/notifications/read` | POST | Mark notifications as read |
| `/api/events` | POST | Telemetry and platform event logging |
| `/api/auth/logout` | POST | Session termination |
| `/api/client-error` | POST | Client-side error telemetry |
