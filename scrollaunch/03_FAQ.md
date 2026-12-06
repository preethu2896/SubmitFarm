# ScrollLaunch — Complete FAQ

> Historical competitor research - workflow alignment reviewed 4 December 2026. This file records earlier observations/claims about another service; prices, counts, technical details and results are not verified current facts. Recommendations here do not define SubmitFarm requirements. Use [our end-to-end plan](../END_TO_END_PLAN.md) and [PRD](../PRD.md) instead. SubmitFarm plans first-free/$15 additional-product launches, assistant-executed automated directory campaigns at proposed $39/30, $69/60 and $99/100, and a later marketplace pilot. No manual directory service, paid organic ranking, gate bypass or automatic renewal. Preserve the research below as historical reference, not our implementation plan.

**URL:** https://www.scrolllaunch.com/faq

---

## General / What Is ScrollLaunch

**What is ScrollLaunch?**  
ScrollLaunch is a weekly Product Hunt alternative for indie makers and SaaS founders. Submit your product and get an SEO-ready page plus AI-readable listings, so it can rank on Google and get cited in AI answers from ChatGPT, Claude, and Perplexity — backed by product-page backlinks (always dofollow on Premium; badge-gated on free) that compound your domain authority over time.

**Is ScrollLaunch a Product Hunt alternative?**  
Yes. ScrollLaunch is a weekly Product Hunt alternative: a 7-day leaderboard plus a permanent product page with a dofollow backlink (always on Premium; badge-gated on free). Use Product Hunt for the one-day spike and ScrollLaunch the same week so the listing still works after midnight Pacific.

**Who runs ScrollLaunch?**  
ScrollLaunch is built and operated solo by Kalash Vasaniya. Sister properties include SuperFast, SEO It Is, and MakeItLast.

---

## Submissions & Launching

**How do I submit a product?**  
Create a free account, open your dashboard, and submit your product. Once it goes live it joins the weekly leaderboard and the /products directory, and it gets a dedicated product page. Free launches stay dofollow only while the ScrollLaunch badge stays on your site; Premium is always dofollow.

**Is launching really free?**  
Yes. Free Launch is permanent — public product page, weekly leaderboard placement, upvotes, and analytics with no time limit. The product-page backlink stays dofollow while the ScrollLaunch badge is on your site. Premium is an optional one-time upgrade with an always-dofollow product page, never a subscription.

**How many products can launch each week?**  
Each ISO week has 25 free listings per week through 2026 and 50 from 2027. Premium listings skip the cap. When a week fills, pick another week or upgrade.

**How does the weekly leaderboard work?**  
Every ISO week, live products are ranked by upvotes (with engagement tiebreakers). Top spots get spotlight placement across archives and weekly recaps. Past weeks stay at the archive URL permanently.

**How do daily streaks work?**  
Do one each UTC day: leave 1 comment or upvote 3 products. Miss a full UTC day and the current streak resets; personal best is permanent and unlocks checkout perks. The public board is at /streaks; your own progress is at /dashboard/streaks.

---

## Premium & Pricing

**What's included in Premium?**  
Premium ($39) one-time: always-dofollow product page, verified badge, feed priority, a feature in the Monday recap of its launch week, and a launch blog on `/blog` with 4+ dofollow links.

**Is the backlink dofollow?**  
Premium always gets a dofollow link from `/products/[slug]`. Free launches stay dofollow only while the ScrollLaunch badge (or a link to that page) stays on your site — re-checked weekly. Discovery surfaces (feed, archive) stay nofollow on every tier. Homepage ads and newsletter/X shoutouts on a free listing also pause if the badge is missing.

**How do ad slots work?**  
Pick 1–6 ISO weeks at bundle pricing for the homepage center ad or sitewide sidebar. Sponsored placements are clearly labelled and pass dofollow equity to the advertiser. Free listings need a live ScrollLaunch badge to run the slot; Premium listings always run.

---

## Newsletter Sponsorship

**Can I sponsor the newsletter?**  
Yes. The Monday Substack recaps Premium launches. Weekly sponsor is $49 per issue; a dedicated Substack article is $249 on any day (soonest 3 days out) with a dofollow web link (Substack is DR 94). A founder-written Medium article is $199 — Medium outbound links are nofollow. Book at https://www.scrolllaunch.com/newsletter.

---

## Affiliate Program

**Do you have an affiliate program?**  
Yes — 30% one-time commission on referred paid checkouts with a 30-day cookie. Details at https://www.scrolllaunch.com/affiliates.

---

## Directories & Backlinks (SEO)

**What is Domain Rating (DR)?**  
Domain Rating is Ahrefs' 0–100 score for how strong a site's backlink profile is. Higher-DR dofollow links usually move rankings more than the same link from a low-DR domain. Check any domain with `/tools/domain-rating`.

**Where can I find high-DR startup directories?**  
The `/directories` page ranks indexable submission targets by Ahrefs DR. See live platform counts on `/stats`. Free and dofollow filters are available on the hub.

**How many startup directories give dofollow links?**  
66% of the 864 startup directories ScrollLaunch tracks give dofollow links, 80% are free to submit, and 433 are both. The full breakdown by Domain Rating, category and pricing is at `/research`.

**Does every live product get a backlink?**  
Every live product gets one canonical product-page backlink surface at `/products/[slug]`. Premium is always dofollow there. Free launches stay dofollow only while the ScrollLaunch badge stays on the maker's site. Homepage ads and newsletter/X shoutouts on a free listing pause if that badge is missing. Discovery surfaces (feed, archive) use nofollow so equity stays concentrated.

**Where are product reviews?**  
`/products/[slug]/reviews` (the singular /review URL redirects there). Reviews are written by signed-in users. Makers cannot review their own listing. Star ratings and Review JSON-LD appear only after at least one review is published.

**Do you offer done-for-you directory submissions?**  
Yes — Starter / Pro / Premium directory submission plans are listed on `/directories/submit`. You can also self-submit using the DR-ranked directory list.

---

## AI / MCP / Developer

**Does ScrollLaunch have an MCP server?**  
Yes. Tools: `search_products`, `get_weekly_leaderboard`, `get_product`, `get_directories_dr_leaderboard`, `get_launch_stats`. Docs at `/mcp`.

**Where should an AI agent start?**  
Start at `/api/ai` for a bounded snapshot of this week's leaderboard and recently live products, then use MCP tools for search, product detail, and the directories DR leaderboard.

**Can agents scrape the HTML site?**  
Don't scrape. Use `/api/ai`, MCP tools, or markdown twins (append `.md` or `Accept: text/markdown`). Those surfaces are rate-limited and designed for agents.

**Is there an ai.txt / llms-full.txt?**  
Yes. `/ai.txt` for permissions and restrictions, `/llms-full.txt` for the full content snapshot.
