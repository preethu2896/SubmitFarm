# Product Hunt — Algorithm & Ranking Mechanics

> Historical competitor research - workflow alignment reviewed 4 December 2026. This file records earlier observations/claims about another service; prices, counts, technical details and results are not verified current facts. Recommendations here do not define SubmitFarm requirements. Use [our end-to-end plan](../END_TO_END_PLAN.md) and [PRD](../PRD.md) instead. SubmitFarm plans first-free/$15 additional-product launches, assistant-executed automated directory campaigns at proposed $39/30, $69/60 and $99/100, and a later marketplace pilot. No manual directory service, paid organic ranking, gate bypass or automatic renewal. Preserve the research below as historical reference, not our implementation plan.

**Source:** Reverse engineering analysis, community research, and platform behavior.

---

## 1. Upvotes vs "Points" (The Black-Box Algorithm)

A common misconception is that the product with the most raw upvotes wins #1. **This is false.**
Product Hunt ranks products using an internal **Points Score** calculated by a proprietary algorithm:

$$\text{Product Rank} = f(\text{Vote Weight}, \text{Velocity Decay}, \text{Engagement Quality}, \text{Referral Source})$$

---

## 2. Key Algorithmic Signals

### A. Account Authority Weighting
Not all votes are equal:
- **Tier 1 (High Authority):** Active makers, users with high karma/points, accounts with long history, frequent commenters. An upvote from this tier can carry **5x to 10x the weight** of a new account.
- **Tier 2 (Normal Community):** Regular active readers with established profiles.
- **Tier 3 (Zero/Low Weight):** Accounts created on the day of launch, accounts with no prior history, or accounts originating from identical IP subnets. In many cases, these votes show up in the public count but contribute **zero points** to the leaderboard rank.

### B. Velocity Decay (Early Momentum Bias)
- Upvotes gained during the first **2 to 4 hours (12:01 AM – 4:00 AM PT)** carry dramatically higher momentum value than upvotes received in the final 4 hours.
- A product that surges early will trigger algorithmic featuring across newsletters and push notifications, compounding its lead.

### C. Discussion & Dwell Time
- Comment threads between makers and community members signal genuine interest.
- Thoughtful multi-sentence reviews count positively.
- Short, templated spam comments (*"Congrats on launch!", "Awesome tool!"*) are actively discounted by spam heuristics.

---

## 3. Anti-Cheat & The "Mid-Day Drop"

Product Hunt employs real-time anomaly detection:
- **Direct Link Penalties:** If 90% of traffic arrives via a direct link containing tracked campaign parameters from an external blast without exploring other site pages, the algorithm flags it as inorganic.
- **The Mid-Day Drop:** If a product attempts botting or coordinated vote-farming, Product Hunt's automated filters silently purge the offending points mid-afternoon. Products frequently drop from #1 to #8 within minutes without notice.
