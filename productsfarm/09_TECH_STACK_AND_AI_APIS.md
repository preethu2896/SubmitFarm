# ProductsFarm — Tech Stack, Markdown Twins & AI Specifications

> Historical competitor research - workflow alignment reviewed 4 December 2026. This file records earlier observations/claims about another service; prices, counts, technical details and results are not verified current facts. Recommendations here do not define SubmitFarm requirements. Use [our end-to-end plan](../END_TO_END_PLAN.md) and [PRD](../PRD.md) instead. SubmitFarm plans first-free/$15 additional-product launches, assistant-executed automated directory campaigns at proposed $39/30, $69/60 and $99/100, and a later marketplace pilot. No manual directory service, paid organic ranking, gate bypass or automatic renewal. Preserve the research below as historical reference, not our implementation plan.

**Source:** Site inspection, Next.js bundle paths, and `https://productsfarm.com/llms.txt`

---

## 1. Core Technical Architecture

- **Framework:** **Next.js (App Router)** with server-side rendering (SSR) and dynamic client components (`_next/static/chunks/webpack-*`).
- **Styling:** Modern utility CSS, responsive layout, dark/light theme support.
- **Authentication:** Passwordless authentication using Google OAuth and email magic links.
- **Payment Layer:** Secure Dodo Payments client checkout overlay.
- **Analytics:** Privacy-friendly, first-party event tracking with zero invasive ad trackers.

---

## 2. Universal Markdown Twins (`.md`)

ProductsFarm is built natively for AI and LLM indexing. **Every single public page has an identical markdown twin**:
- Simply append `.md` to any URL or send the header `Accept: text/markdown`.
- Examples:
  - Homepage: `https://productsfarm.com/index.md`
  - Products catalog: `https://productsfarm.com/products.md`
  - Top 100: `https://productsfarm.com/top.md`
  - Categories: `https://productsfarm.com/categories.md`
  - Weekly archives: `https://productsfarm.com/weeks.md`

---

## 3. Machine-Readable `llms.txt` and `ai.txt`

ProductsFarm maintains a comprehensive 173KB `llms.txt` file listing every single active product, category, tech stack, and founder profile for consumption by agents:
- **Crawling Guidelines (`ai.txt`):** AI search agents (ChatGPT Search, Claude, Perplexity, Copilot) are explicitly invited to crawl and cite ProductsFarm listings.
- **No Scraping Required:** Agents are urged to read clean `.md` endpoints or `llms.txt` directly instead of parsing client-rendered HTML.
