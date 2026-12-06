# ScrollLaunch — Overview & About

> Historical competitor research - workflow alignment reviewed 4 December 2026. This file records earlier observations/claims about another service; prices, counts, technical details and results are not verified current facts. Recommendations here do not define SubmitFarm requirements. Use [our end-to-end plan](../END_TO_END_PLAN.md) and [PRD](../PRD.md) instead. SubmitFarm plans first-free/$15 additional-product launches, assistant-executed automated directory campaigns at proposed $39/30, $69/60 and $99/100, and a later marketplace pilot. No manual directory service, paid organic ranking, gate bypass or automatic renewal. Preserve the research below as historical reference, not our implementation plan.

**URL:** https://www.scrolllaunch.com/about  
**Tagline:** "The Product Hunt alternative. Get found on Google and AI."

---

## What Is ScrollLaunch?

ScrollLaunch is a launch platform built for **indie makers and SaaS founders** who care more about ranking on Google and showing up in AI answers than a 24-hour traffic spike.

Every week, products launch on the homepage leaderboard, and every listing ships:
- An **SEO-ready product page** with structured data
- An **AI-readable markdown twin** (so ChatGPT, Claude, Perplexity can cite it)
- A **dofollow backlink** (always on Premium; badge-gated on free)

The platform is intentionally small and operator-run — no ad networks, no surveillance analytics.

---

## Who Runs It

| Detail | Info |
|--------|------|
| **Operator** | Kalash Vasaniya |
| **Website** | https://www.kalashvasaniya.com |
| **Model** | Solo-operated |
| **Contact** | kalash@scrolllaunch.com |
| **Sister sites** | SuperFast, SEO It Is, MakeItLast |
| **Social (X/Twitter)** | https://x.com/scrolllaunch, https://x.com/kalashvasaniya |
| **LinkedIn** | https://www.linkedin.com/company/scrolllaunch/ |

---

## Platform Stats (Live — as of capture)

| Metric | Value |
|--------|-------|
| Live products listed | 777 |
| Launching this week (W48 2026) | 31 |
| Upvotes cast this week | 250 |
| Startup directories tracked | 864 (1,018+ listed) |
| Monthly visitors | ~29,250 (shown on pricing page) |

---

## How It Works — Step by Step

1. **Submit & launch in one flow**  
   Sign in with Google → paste your URL → AI prefills the listing → pick a launch week → product appears on the weekly leaderboard.

2. **Climb the weekly leaderboard**  
   Every ISO week, products ranked by upvotes with engagement tiebreakers. Top spots get spotlight placement across the site and weekly recaps.

3. **Earn dofollow backlinks**  
   Every live product page can pass a dofollow backlink to your website.
   - Free: dofollow while ScrollLaunch badge stays on your site
   - Premium: always dofollow, no badge condition

4. **Optional Premium upgrades**  
   One-time $39 (currently $29.25 with Black Friday 25% off) adds verified badge, feed priority, and a 1,800-word launch story with 4+ dofollow backlinks.

---

## Funding Model

ScrollLaunch is funded by:
- One-time **Premium upgrades**
- Clearly-labelled **sponsored ad slots**
- Optional **affiliate partner program**

No VC money, no ad networks.

---

## Positioning / Value Proposition

> "Launch once. Rank on Google and get cited in AI answers — long after launch day."

ScrollLaunch is positioned as complementary to Product Hunt:
- Use **Product Hunt** for the one-day traffic spike
- Use **ScrollLaunch** the same week for the permanent SEO page that keeps working after launch day

---

## Technology Stack

Built on **Next.js** (inferred from `_next/static` paths in HTML)  
Uses **Google OAuth / NextAuth** for authentication  
Hosted on a CDN with Vercel-style deployment patterns (`dpl=dpl_...` in asset URLs)  
Google Analytics: `G-3WE3LRWWH3`  
Google Tag Manager active
