# ScrollLaunch — Features & How It Works

> Historical competitor research - workflow alignment reviewed 4 December 2026. This file records earlier observations/claims about another service; prices, counts, technical details and results are not verified current facts. Recommendations here do not define SubmitFarm requirements. Use [our end-to-end plan](../END_TO_END_PLAN.md) and [PRD](../PRD.md) instead. SubmitFarm plans first-free/$15 additional-product launches, assistant-executed automated directory campaigns at proposed $39/30, $69/60 and $99/100, and a later marketplace pilot. No manual directory service, paid organic ranking, gate bypass or automatic renewal. Preserve the research below as historical reference, not our implementation plan.

---

## Core Product Features

### 1. Weekly Leaderboard
- Products compete in ISO-week windows (Monday–Sunday UTC)
- Ranked by upvotes with engagement tiebreakers
- Top spots get spotlight placement across the site and weekly recaps
- Past week archives stay permanently accessible
- **Free cap:** 25 listings/week (through 2026), 50/week from 2027
- **Premium:** Skips the cap entirely

### 2. SEO-Ready Product Pages
- Every submitted product gets a canonical page at `/products/[slug]`
- Structured data (JSON-LD) for rich search results
- Review JSON-LD appears after the first review is published
- Pages are indexed by Google

### 3. AI-Readable Markdown Twins
- Every product page has a markdown equivalent (append `.md` to URL or use `Accept: text/markdown`)
- Featured in `/llms.txt` and `/llms-full.txt` for AI training/citation
- Cited by ChatGPT, Claude, Perplexity in relevant answers
- `/api/ai` endpoint provides agent-readable snapshot

### 4. Dofollow Backlink System
| Tier | Backlink Status | Condition |
|------|-----------------|-----------|
| Free | Dofollow | Badge must stay on your site (checked weekly) |
| Premium | Always dofollow | No condition, permanent |
| Feed/Archive | Nofollow | All tiers |
| Homepage ads | Active | Badge-gated (Free) / Always (Premium) |
| Newsletter/X shoutouts | Active | Badge-gated (Free) / Always (Premium) |

### 5. AI-Powered Listing Prefill
- Sign in → paste your URL → AI automatically prefills:
  - Product name, description, tagline
  - Category, tech stack
  - Screenshots (from your site)
- Maker reviews and edits before submission

### 6. Embeddable Badge System
- Each product gets a unique badge at `/api/badge/[slug]`
- SVG format, embeds on maker's website
- Badge includes dofollow backlink to product page (`?ref=badge`)
- Badge must remain live for Free tier dofollow to stay active
- Weekly automated badge check

### 7. Weekly Embed Widget
- Copy-paste HTML snippet showing top 5 of current ISO week
- Auto-updates every week (or pin a specific week)
- Dofollow link back to ScrollLaunch homepage
- Code snippet: `<a href="https://www.scrolllaunch.com/?ref=widget"><img src="https://www.scrolllaunch.com/api/embed/week?theme=light" width="400" height="352" /></a>`

### 8. Launch Analytics Dashboard
- Available at `/dashboard/analytics`
- Upvotes tracking, page views
- Click analytics for ad slot purchasers
- Streak progress at `/dashboard/streaks`

### 9. Daily Streaks System
- Do one per UTC day: leave 1 comment OR upvote 3 products
- Miss a full UTC day → current streak resets
- Personal best is permanent
- Unlocks checkout perks
- Public leaderboard at `/streaks`

### 10. Product Reviews
- Written by signed-in users (makers cannot review own product)
- Located at `/products/[slug]/reviews`
- Star ratings + Review JSON-LD (after first review)

### 11. Directories Database
- 1,018+ startup directories tracked and ranked by Ahrefs DR
- Filters: free/paid, dofollow/nofollow, category
- DR leaderboard at `/directories/leaderboard`
- Research stats at `/research`

### 12. Free SEO Tools
- **Domain Rating Checker:** `/tools/domain-rating` — Live Ahrefs DR for any domain (no account needed)
- **Bulk Domain Rating:** `/tools/bulk-domain-rating` — Check multiple domains at once
- **On-Page Audit:** Available in tools section
- **GEO Checker:** Available in tools section
- **Keyword Ideas:** Available in tools section
- **SEO Compare:** Compare SEO metrics side-by-side

### 13. MCP Server (AI Agent Integration)
- Tools: `search_products`, `get_weekly_leaderboard`, `get_product`, `get_directories_dr_leaderboard`, `get_launch_stats`
- Full docs at `/mcp`
- Discovery at `/.well-known/mcp.json`

### 14. Public REST API
- OpenAPI 3.1 spec at `/openapi.json` and `/api/openapi.yaml`
- Endpoints: `/v1/products`, `/v1/products/{slug}`, `/v1/search`, `/v1/leaderboard`, `/v1/directories/leaderboard`
- No API key required (read-only, public)
- Error format: RFC 9457 Problem Details

### 15. CLI Tool
- npm package for command-line access
- Commands: `search`, `leaderboard`, `product`, `directories`
- Docs at `/cli`

### 16. Research Reports
- Original data on 864 startup directories and 777 indie product launches
- Methodology-cited, linkable per finding
- `/research/startup-directories` — directory stats
- `/research/indie-launches` — launch statistics

### 17. Categories System
- Products organized by category: Productivity, AI, Marketing, SaaS, Analytics, Branding, Chrome Extension, DevTool, Ecommerce, Email, Finance, Link-in-bio, Mobile App, SEO Tools, Social Media, Website Builder
- Full list at `/categories`

### 18. Prompts Library
- AI-ready prompts about ScrollLaunch at `/prompts`
- Pre-formatted for use with ChatGPT, Claude, Perplexity

---

## Dashboard Pages (Authenticated)
- `/dashboard` — Main dashboard
- `/dashboard/analytics` — Launch analytics
- `/dashboard/notifications` — Notifications
- `/dashboard/products` — Manage your products
- `/dashboard/products/new` — Submit new product
- `/dashboard/profile` — Edit profile
- `/dashboard/settings` — Account settings
- `/dashboard/streaks` — Streak progress
