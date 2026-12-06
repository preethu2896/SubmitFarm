# dropyoururl — Comprehensive Website Research & Documentation

> Historical competitor research - workflow alignment reviewed 4 December 2026. This file records earlier observations/claims about another service; prices, counts, technical details and results are not verified current facts. Recommendations here do not define SubmitFarm requirements. Use [our end-to-end plan](../END_TO_END_PLAN.md) and [PRD](../PRD.md) instead. SubmitFarm plans first-free/$15 additional-product launches, assistant-executed automated directory campaigns at proposed $39/30, $69/60 and $99/100, and a later marketplace pilot. No manual directory service, paid organic ranking, gate bypass or automatic renewal. Preserve the research below as historical reference, not our implementation plan.

**Target Site:** https://dropyoururl.app/  
**Extracted To:** `submitfarm/dropyoururl`  
**Captured Date:** November 2026  
**Operator / Company:** DropYourURL LLC (Governed by laws of Serbia)  
**Support Contact:** support@dropyoururl.app  

---

## Folder Structure & Index

| File | Content Summary |
| :--- | :--- |
| [00_INDEX.md](00_INDEX.md) | Table of contents, core identity, and quick reference guide |
| [01_OVERVIEW_AND_CONCEPT.md](01_OVERVIEW_AND_CONCEPT.md) | The "never expiring" launch concept, 3D interactive physics drop zone, and core metrics |
| [02_HOW_IT_WORKS.md](02_HOW_IT_WORKS.md) | Step-by-step submission flow, verification badge rules, re-drops, and voting mechanics |
| [03_PRICING_AND_BOOSTS.md](03_PRICING_AND_BOOSTS.md) | Free launch vs Day ($10), Week ($50), Month ($149), and Year ($999) boost tiers |
| [04_PAYMENTS_AND_CHECKOUT.md](04_PAYMENTS_AND_CHECKOUT.md) | Dodo Payments integration, billing terms, tax handling, non-recurring models |
| [05_HALL_OF_FAME_AND_FEATURES.md](05_HALL_OF_FAME_AND_FEATURES.md) | Leaderboard rankings, fire icon badges, animations, and social share cards |
| [06_LEGAL_TERMS_PRIVACY.md](06_LEGAL_TERMS_PRIVACY.md) | Terms of Service, Acceptable Use Policy, GDPR/Privacy, and refund rules |
| [07_TECH_STACK_AND_APIS.md](07_TECH_STACK_AND_APIS.md) | Vite/React SPA stack, Supabase Auth, Dodo Payments, internal REST API endpoints |
| [08_LLMS_BOT_AND_CRAWLERS.md](08_LLMS_BOT_AND_CRAWLERS.md) | `dropyoururlBot` crawler specs, `llms.txt` definitions, verification bot rules |

---

## Core Value Proposition

> *"dropyoururl is a free product launch site where your launch never expires. Paste your URL and your product lands as a box in one shared drop zone that never resets, so it stays easy to find for as long as it is listed."*

Unlike Product Hunt (24-hour spike) or weekly boards (7-day reset), **dropyoururl uses a perpetual physical drop zone**:
- New submissions fall on top of the pile.
- Boxes remain in the zone forever.
- Re-drops allow makers to bounce back to the top (either for $10 or earned free with every 100 votes).
