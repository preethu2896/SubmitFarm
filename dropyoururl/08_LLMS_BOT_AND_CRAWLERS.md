# dropyoururl — AI Crawlers, Bots & Machine-Readable Data

> Historical competitor research - workflow alignment reviewed 4 December 2026. This file records earlier observations/claims about another service; prices, counts, technical details and results are not verified current facts. Recommendations here do not define SubmitFarm requirements. Use [our end-to-end plan](../END_TO_END_PLAN.md) and [PRD](../PRD.md) instead. SubmitFarm plans first-free/$15 additional-product launches, assistant-executed automated directory campaigns at proposed $39/30, $69/60 and $99/100, and a later marketplace pilot. No manual directory service, paid organic ranking, gate bypass or automatic renewal. Preserve the research below as historical reference, not our implementation plan.

**Target Endpoints:**
- https://dropyoururl.app/llms.txt
- https://dropyoururl.app/robots.txt
- https://dropyoururl.app/sitemap.xml
- https://dropyoururl.app/bot

---

## 1. Machine-Readable LLM Specification (`llms.txt`)

dropyoururl provides an explicit `llms.txt` file configured for consumption by AI assistants (Claude, ChatGPT, Perplexity):

```markdown
# dropyoururl

> dropyoururl is a free product launch site where your launch never expires. Paste your URL and your product lands as a box in one shared drop zone that never resets, so it stays easy to find for as long as it is listed.

Makers drop their product's URL. dropyoururl reads the homepage for the name, logo and description, and the product lands as a box on top of one shared pile. Visitors browse, open boxes, visit the sites and vote (once a day per product, signed in). There is no daily or weekly reset: older boxes stay in the pile, and a re-drop puts a box back on top.

## Key facts
- Free to launch. A small "dropped on dropyoururl" badge on the product's site earns a free box a verified label; without it the box stays, marked not verified. The badge link may carry rel="nofollow".
- Boosts make a box bigger and unlock every style and drop animation: Day $10, Week $50, Month $149, Year $999 (10 spots). Prices in USD. Boosts never renew by themselves.
- Re-drop to the top: $10, or free with every 100 votes.
- Views, clicks, site visits and votes are public for every box.
- One box per product. Scams, adult content and anything against the Acceptable Use Policy are removed.
- Contact: support@dropyoururl.app
```

---

## 2. Crawler & Verification Bot: `dropyoururlBot`

- **Purpose:** 
  1. Inspects submitted URLs upon initial drop to pull Title, Description, and Favicon.
  2. Runs daily checks on maker websites to confirm presence of the verification badge or ownership verification tag.
- **Verification Rule:** Checks only public HTML markup and linked CSS/scripts; does not download full site mirrors.
- **Robot Policy (`robots.txt`):**
  - Public indexing is allowed for search engines across all standard paths (`/`, `/pricing`, `/how-it-works`, `/halloffame`, `/u/*`).
  - Contains complete XML sitemap linking at `https://dropyoururl.app/sitemap.xml`.
