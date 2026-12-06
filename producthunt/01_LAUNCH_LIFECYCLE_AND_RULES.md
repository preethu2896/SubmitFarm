# Product Hunt — Launch Lifecycle, Mechanics & Rules

> Historical competitor research - workflow alignment reviewed 4 December 2026. This file records earlier observations/claims about another service; prices, counts, technical details and results are not verified current facts. Recommendations here do not define SubmitFarm requirements. Use [our end-to-end plan](../END_TO_END_PLAN.md) and [PRD](../PRD.md) instead. SubmitFarm plans first-free/$15 additional-product launches, assistant-executed automated directory campaigns at proposed $39/30, $69/60 and $99/100, and a later marketplace pilot. No manual directory service, paid organic ranking, gate bypass or automatic renewal. Preserve the research below as historical reference, not our implementation plan.

**Source:** https://www.producthunt.com/, https://www.producthunt.com/llms.txt

---

## 1. The 24-Hour Launch Cycle (Pacific Time)

Product Hunt’s entire engine revolves around a single synchronized clock:
- **Reset Time:** **12:01 AM PT (Pacific Time)** every single day.
- **Cycle Duration:** Exactly 24 hours (ending at 11:59 PM PT).
- **First 4 Hours (Hidden Rank Period):** During the initial hours of the launch day, Product Hunt often hides exact rank numbers or displays products in semi-randomized order to mitigate immediate coordinated voting swarms.

---

## 2. Core Entities: Makers vs Hunters

- **Maker:** The actual creator, builder, or team member who built the software. Makers can add co-makers to the listing so all team members receive the badge on their profile.
- **Hunter:** The community member who submits or "hunts" the product. Historically, having a "Top Hunter" (like Chris Messina or Kevin William David) hunt your product was required for visibility; today, **makers can self-hunt directly** without penalty.

---

## 3. The Two-Tier Visibility System: "Featured" vs "All"

When a product is submitted, it enters one of two tiers:
1. **Featured (Homepage Leaderboard):** Hand-picked by Product Hunt’s editorial and automated curation team. These products appear on the main front page and compete directly for **#1 Product of the Day**.
2. **Unfeatured (Community / All Products):** Products that did not meet the editorial threshold (often duplicate tools, unfinished landing pages, or low-quality clones). They remain live and searchable at `/products/{slug}`, but do not appear on the default homepage feed.

---

## 4. Strict Community Guidelines & Prohibitions

Product Hunt strictly enforces anti-manipulation rules:
- **No Direct "Ask for Upvotes":** Makers are prohibited from sharing direct links with messages like *"Please upvote me on Product Hunt!"*. They are instructed to ask for *"Feedback and support on our launch page"*.
- **No Incentive Schemes:** Offering discounts, free API tokens, or giveaways in exchange for an upvote is an immediate violation resulting in ranking penalties.
- **No Upvote Exchange Rings:** Participating in WhatsApp, Telegram, or Discord voting syndicates results in algorithmic shadow-demotion or removal.
- **Relaunch Interval:** A product cannot be relaunched continuously. A minimum of **6 months** (with significant new features / v2 release) is required before a product can launch again.
