# Product Hunt — Complete Platform Reverse Engineering & Teardown

> Historical competitor research - workflow alignment reviewed 4 December 2026. This file records earlier observations/claims about another service; prices, counts, technical details and results are not verified current facts. Recommendations here do not define SubmitFarm requirements. Use [our end-to-end plan](../END_TO_END_PLAN.md) and [PRD](../PRD.md) instead. SubmitFarm plans first-free/$15 additional-product launches, assistant-executed automated directory campaigns at proposed $39/30, $69/60 and $99/100, and a later marketplace pilot. No manual directory service, paid organic ranking, gate bypass or automatic renewal. Preserve the research below as historical reference, not our implementation plan.

**Platform URL:** https://www.producthunt.com/  
**Parent Company:** AngelList / Product Hunt Inc. (Acquired 2016 by AngelList, founded by Ryan Hoover in 2013)  
**Captured Date:** November 2026  
**Destination Folder:** `c:\Users\preet\OneDrive\Desktop\submitfarm\producthunt`

---

## Folder Structure & Index

| File | Content Summary |
| :--- | :--- |
| [00_INDEX.md](00_INDEX.md) | Table of contents, core mission, historical timeline, and platform overview |
| [01_LAUNCH_LIFECYCLE_AND_RULES.md](01_LAUNCH_LIFECYCLE_AND_RULES.md) | The 24-hour Pacific Time (12:01 AM PT) launch clock, scheduling, hunters vs makers, featuring guidelines |
| [02_ALGORITHM_AND_RANKING_DEEPDIVE.md](02_ALGORITHM_AND_RANKING_DEEPDIVE.md) | Points vs Votes, user trust weighting, velocity decay, anti-cheat & bot purging mechanisms |
| [03_MONETIZATION_AND_AD_PRICING.md](03_MONETIZATION_AND_AD_PRICING.md) | Display CPM ($55), Billboard CPM ($80), Newsletter CPM ($35), $250 minimum spend, Promoted listings |
| [04_COMMUNITY_ROLES_AND_AWARDS.md](04_COMMUNITY_ROLES_AND_AWARDS.md) | Golden Kitty Awards, Product of the Day/Week/Month, Maker streaks, Badges & embeds |
| [05_TECHNICAL_ARCHITECTURE_AND_API.md](05_TECHNICAL_ARCHITECTURE_AND_API.md) | GraphQL API v2 (`/v2/api/graphql`), OAuth scopes, Cloudflare security, `llms.txt` integration |
| [06_COMPETITIVE_VULNERABILITIES.md](06_COMPETITIVE_VULNERABILITIES.md) | Critical flaws in Product Hunt that SubmitFarm, ScrollLaunch, and dropyoururl exploit |

---

## Executive Summary: How Product Hunt Operates

1. **The 24-Hour Arena:** Product Hunt runs on **Pacific Time (PT)**. Every day at 12:01 AM PT, a fresh cohort of products launches. The competition runs until 11:59 PM PT.
2. **Editorial Gating ("Featured" vs "All"):** Not every submitted product is featured on the homepage. Editors screen launches to prevent low-effort spam. Unfeatured products can still launch but only appear under the hidden "All" tab.
3. **The Weighted Points System:** Upvotes are **not 1-to-1**. A vote from a trusted account with years of activity counts for far more points than an upvote from a brand-new account created 10 minutes ago.
4. **Monetization via Enterprise B2B Ads:** Product Hunt sells high-CPM advertising ($35–$80 CPM) rather than low-cost listing fees. Minimum checkout is $250.
