# ScrollLaunch — Deep Dive: Payments & Checkout Mechanics

> Historical competitor research - workflow alignment reviewed 4 December 2026. This file records earlier observations/claims about another service; prices, counts, technical details and results are not verified current facts. Recommendations here do not define SubmitFarm requirements. Use [our end-to-end plan](../END_TO_END_PLAN.md) and [PRD](../PRD.md) instead. SubmitFarm plans first-free/$15 additional-product launches, assistant-executed automated directory campaigns at proposed $39/30, $69/60 and $99/100, and a later marketplace pilot. No manual directory service, paid organic ranking, gate bypass or automatic renewal. Preserve the research below as historical reference, not our implementation plan.

**Source:** https://www.scrolllaunch.com/pricing, https://www.scrolllaunch.com/terms, https://www.scrolllaunch.com/affiliates

---

## 1. Payment Infrastructure

- **Merchant of Record / Processor:** **Dodo Payments**
- **Billing Model:** **100% One-Time Purchases** (No recurring subscriptions, no automatic card renewals)
- **Currency:** USD ($)
- **Active Discounts:** Black Friday Sale (25% off across all items site-wide at the time of scrape)

---

## 2. Product-by-Product Payment Breakdown

### A. Launch Products
1. **Free Launch:** $0
   - Up to 25 free submissions/week (expanding to 50 in 2027)
   - Badge required on maker's website to retain dofollow backlink
2. **Premium Launch:** Regular $39 | Black Friday $29.25 (One-time per product)
   - Unlocks unconditional dofollow backlink
   - Unlocks Gold Verified badge
   - Guaranteed mention in Monday Substack recap
   - AI-generated long-form launch article (1,800+ words) published to `/blog` containing 4+ dofollow backlinks
   - Skips the 25 product/week cap

### B. On-Site Sponsored Placements (Weekly Bundles)
Paid in 1 to 6 ISO-week packages:
- **Center Homepage Feed Banner:**
  - 1 week: Regular $19 | BF $14.25
  - Multi-week package: Regular $99 | BF $74.25
  - Exclusive to 1 sponsor per week
- **Sitewide Right Sidebar Ad:**
  - 1 week: Regular $29 | BF $21.75
  - Multi-week package: Regular $149 | BF $111.75
  - Limited to max 2 sponsors per week

### C. Newsletter & Content Sponsorships
- **Weekly Monday Sponsor Slot:** Regular $49 | BF $36.75 per issue (Substack DR 94 dofollow link)
- **Dedicated Substack Article:** Regular $249 | BF ~$186.75 (Must be booked at least 3 days in advance)
- **Founder Medium Article:** Regular $199 | BF ~$149.25 (Founder writes post on Medium; external links are nofollow per Medium policy)

### D. Directory Submission Packages (Done-For-You)
- **Starter:** Regular $99 | BF $74.25 (Submitted to 30+ startup directories)
- **Pro:** Regular $149 | BF $111.75 (Submitted to 60+ startup directories)
- **Premium:** Regular $199 | BF $149.25 (Submitted to 100+ startup directories)

---

## 3. Checkout Workflow & User Experience

1. **Authentication Gate:** Users must be logged in via Google OAuth before purchasing products linked to their submissions.
2. **Metadata Passing:**
   - When an affiliate referral exists, the `affonso_referral` cookie value is attached to the checkout metadata passed to Dodo Payments.
   - For ad packages, the specific ISO week target (e.g., `2026-W48`) is locked upon checkout.
3. **Fulfillment:**
   - Instant automated badge & priority feed activation.
   - Blog posts are queued and generated for review before going live.

---

## 4. Refund & Cancellation Terms

- **Standard Policy:** Digital products and one-time activations are strictly non-refundable once work or placement has begun.
- **Premium Launch:** Refundable only if the launch blog has **not** been generated/published and the listing has not gone live.
- **Ad Slots:** Non-refundable once the target ISO week begins.
- **Newsletter Placements:** Must be cancelled at least 48 hours prior to scheduled Monday send for a full refund.
- **Directory Submissions:** Non-refundable once submissions to directories commence.
