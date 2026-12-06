# dropyoururl — Platform Overview & Core Concept

> Historical competitor research - workflow alignment reviewed 4 December 2026. This file records earlier observations/claims about another service; prices, counts, technical details and results are not verified current facts. Recommendations here do not define SubmitFarm requirements. Use [our end-to-end plan](../END_TO_END_PLAN.md) and [PRD](../PRD.md) instead. SubmitFarm plans first-free/$15 additional-product launches, assistant-executed automated directory campaigns at proposed $39/30, $69/60 and $99/100, and a later marketplace pilot. No manual directory service, paid organic ranking, gate bypass or automatic renewal. Preserve the research below as historical reference, not our implementation plan.

**Website:** https://dropyoururl.app/  
**Company:** DropYourURL LLC  
**Contact:** support@dropyoururl.app  
**Jurisdiction:** Laws of Serbia  

---

## 1. The Core Philosophy

Traditional product directories and launch platforms suffer from the "24-hour cliff" problem:
- Product Hunt spikes for 24 hours, then traffic drops to near zero.
- Weekly boards archive or hide older listings after 7 days.

**dropyoururl** redesigns this into a **single, shared, infinite drop zone**:
1. **Never Resets:** Products do not disappear from the board at midnight. Older boxes simply rest in the collective pile.
2. **Physical / 3D Metaphor:** Each product is rendered as a physical "box" that literally drops into the canvas with animations and physics.
3. **Public Stats on Every Box:** Anyone clicking a box can see exact views, clicks, external site visits, and votes.
4. **Perpetual Discoverability:** Users can scroll, search, and discover products days, weeks, or months after launch.

---

## 2. Platform Architecture & Experience

### The Drop Zone
- When a user enters the site, they are presented with an interactive canvas featuring dropped product boxes.
- Each box displays the product's favicon/logo, name, and background styling.
- Tapping a box opens a modal/card with:
  - Product tagline and description
  - Direct outbound link to the website
  - Total view count, click count, and vote count
  - Maker's handle (`/u/[handle]`)
  - Verification badge (if active)

### The "Fire" Status 🔥
- The **top 6 boxes** with the highest clicks and community votes within a 7-day rolling window receive the visual **fire icon** indicator, giving them elevated prestige in the zone.

### Hall of Fame
- A dedicated hall of fame page (`/halloffame`) highlighting all-time top performing products sorted by votes and outbound site visits.
