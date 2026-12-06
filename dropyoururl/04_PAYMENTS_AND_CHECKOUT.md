# dropyoururl — Payments, Billing & Checkout Mechanics

> Historical competitor research - workflow alignment reviewed 4 December 2026. This file records earlier observations/claims about another service; prices, counts, technical details and results are not verified current facts. Recommendations here do not define SubmitFarm requirements. Use [our end-to-end plan](../END_TO_END_PLAN.md) and [PRD](../PRD.md) instead. SubmitFarm plans first-free/$15 additional-product launches, assistant-executed automated directory campaigns at proposed $39/30, $69/60 and $99/100, and a later marketplace pilot. No manual directory service, paid organic ranking, gate bypass or automatic renewal. Preserve the research below as historical reference, not our implementation plan.

**Source:** https://dropyoururl.app/pricing, https://dropyoururl.app/legal

---

## 1. Merchant of Record & Payment Infrastructure

- **Merchant of Record (MoR):** **Dodo Payments**
- **Legal Entity:** Purchases are made through Dodo Payments under its *Buyer Terms*.
- **Tax Compliance:** Dodo Payments automatically calculates and collects local sales tax, VAT, and issues official invoices.
- **Card Security:** Credit/debit card numbers and sensitive banking credentials are processed directly by Dodo Payments and **never touch dropyoururl servers**.

---

## 2. No Recurring Subscriptions (Zero Auto-Renewals)

A foundational selling point for dropyoururl is:
> *"Boosts never renew by themselves."*

- Every paid boost (Day, Week, Month, Year) is a **strict one-time payment**.
- When the 24h, 7d, 30d, or 365d duration ends, the boost gracefully expires and the box simply returns to a standard free box format.
- Makers never experience unexpected credit card charges or recurring subscription billing traps.

---

## 3. Checkout Workflow

1. User authenticates via Supabase Auth (Google, GitHub, or Email).
2. User submits their product URL or chooses an existing product from their `/dashboard`.
3. Selects desired tier: Day ($10), Week ($50), Month ($149), or Year ($999).
4. Optional add-ons (e.g., Week + Daily Auto-Drop for +$20).
5. Promotional discount codes (if available) are verified against the internal `/api/discount` endpoint.
6. The frontend directs the user to the secure Dodo Payments checkout overlay.
7. Upon successful webhook callback, the boost is immediately active and styling/animations are applied.

---

## 4. Refund Policy

Per Section 6 & Section 7 of the Legal Terms:
- Boost fees are non-refundable once the boost period begins.
- If a paid box is moderated/removed due to violations of the Acceptable Use Policy (scams, adult content, copyright infringement), **no refund is owed**.
- If a paid box is mistakenly removed or experiences a platform-side defect, a **full pro-rated or complete refund** is issued by DropYourURL LLC.
- Inquiries & refund requests: `support@dropyoururl.app`.
