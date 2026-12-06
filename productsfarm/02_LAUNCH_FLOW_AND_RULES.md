# ProductsFarm — Launch Flow, Voting & Ranking Rules

> Historical competitor research - workflow alignment reviewed 4 December 2026. This file records earlier observations/claims about another service; prices, counts, technical details and results are not verified current facts. Recommendations here do not define SubmitFarm requirements. Use [our end-to-end plan](../END_TO_END_PLAN.md) and [PRD](../PRD.md) instead. SubmitFarm plans first-free/$15 additional-product launches, assistant-executed automated directory campaigns at proposed $39/30, $69/60 and $99/100, and a later marketplace pilot. No manual directory service, paid organic ranking, gate bypass or automatic renewal. Preserve the research below as historical reference, not our implementation plan.

**Source:** https://productsfarm.com/rules, https://productsfarm.com/submit, `llms.txt`

---

## 1. Step-by-Step Submission Flow

1. **URL Input:** The maker visits `/submit` and pastes their website URL.
2. **Automated AI Drafting:** In ~60 seconds, ProductsFarm crawls the website and auto-drafts:
   - Product Name
   - Tagline
   - In-depth description
   - Primary categories (e.g. AI, Productivity, Developer Tools)
   - Favicon, logos, and screenshots
   - Tech stack tags
3. **Maker Editing:** The maker reviews and refines all drafted fields.
4. **Authentication:** Maker signs in with Google OAuth or an email magic link.
5. **Community Engagement Gate:** Before confirming the slot, the maker must **upvote 3 live launches** from the current week's board.
6. **Date Selection:** Maker selects a launch week (runs Monday 00:00 to Sunday 23:59 UTC), up to **21 weeks in advance**.
7. **Tier Selection:** Choose **Free ($0)** or **Premium ($6 one-time)**.
8. **Automated & Manual Review:** Products are screened for malicious content, illegal services, and low-effort spam. Most are approved instantly.

---

## 2. Weekly Slot Capacity

Each ISO launch week has a strict capacity limit:
- **35 Free Launch Spots** per week.
- **10 Premium Launch Spots** per week.

When a week reaches 45 total spots, it locks, and makers must select a future open week.

---

## 3. Strict Ranking & Voting Rules

ProductsFarm maintains one of the strictest anti-vote-farming policies in the indie directory space:
1. **One Account = One Vote:** Signed-in accounts only.
2. **Mandatory Outbound Click:** An upvote is **only counted if the voter opened the product's external website** first.
3. **Zero Weight for Payment:** Premium ($6) listings do not receive any algorithmic boost, artificial upvotes, or sticky top spots. Rank is 100% organic based on verified community upvotes.
4. **Awards:**
   - **Weekly Awards:** Top 3 products of every week receive digital award badges and spotlight features in archives.
   - **Monthly Awards:** Top 3 products across the calendar month receive "Product of the Month" honors.

---

## 4. Relaunch Policy

Products are not limited to a single launch lifetime:
- Any approved product may **relaunch every 4 weeks** after its previous launch week concludes.
- This accommodates major version releases (v2, v3), major feature additions, or pivot announcements.
