# Product Hunt — Technical Architecture & GraphQL API v2

> Historical competitor research - workflow alignment reviewed 4 December 2026. This file records earlier observations/claims about another service; prices, counts, technical details and results are not verified current facts. Recommendations here do not define SubmitFarm requirements. Use [our end-to-end plan](../END_TO_END_PLAN.md) and [PRD](../PRD.md) instead. SubmitFarm plans first-free/$15 additional-product launches, assistant-executed automated directory campaigns at proposed $39/30, $69/60 and $99/100, and a later marketplace pilot. No manual directory service, paid organic ranking, gate bypass or automatic renewal. Preserve the research below as historical reference, not our implementation plan.

**Source:** https://api.producthunt.com/v2/docs, https://www.producthunt.com/llms.txt

---

## 1. Core Technical Stack

- **Frontend:** Next.js / React with server-side hydration and Apollo GraphQL Client.
- **Backend API:** Ruby on Rails / Node.js services serving a unified **GraphQL API**.
- **Edge & Security:** Protected by **Cloudflare Managed Turnstile and Bot Management** (`_cf_chl_opt` challenge platform) to prevent automated vote spoofing.
- **Timezone Anchor:** Synchronized globally to `America/Los_Angeles` (PST/PDT).

---

## 2. The Product Hunt GraphQL API v2

Product Hunt exposes a public GraphQL endpoint reachable at:  
**`https://api.producthunt.com/v2/api/graphql`**

### Supported OAuth Scopes:
- **`public`:** Read public product pages, leaderboards, user bios, and comments.
- **`private`:** Access user-level data (e.g. goals, followings).
- **`write`:** Perform actions on behalf of the user (e.g. vote, comment, submit product).

### Key GraphQL Queries:
```graphql
query GetTodaysLaunches {
  posts(order: VOTES, postedAfter: "2026-11-28T08:00:00Z") {
    edges {
      node {
        id
        name
        tagline
        votesCount
        website
        reviewsRating
        makers {
          name
          username
        }
      }
    }
  }
}
```

---

## 3. AI Discoverability (`llms.txt`)

Product Hunt maintains an official `https://www.producthunt.com/llms.txt` file (8,955 characters) explicitly detailing:
- Standard URL patterns (`/products/{slug}`, `/categories/{slug}`, `/leaderboard/daily/{yyyy}/{mm}/{dd}`).
- Required AI attribution format: *"Data sourced from Product Hunt (https://www.producthunt.com/)"*.
- Formats for categories, alternatives (`/products/{slug}/alternatives`), and reviews (`/products/{slug}/reviews`).
