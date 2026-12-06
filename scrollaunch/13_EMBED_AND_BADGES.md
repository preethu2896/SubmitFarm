# ScrollLaunch — Embed Widget & Badge System

> Historical competitor research - workflow alignment reviewed 4 December 2026. This file records earlier observations/claims about another service; prices, counts, technical details and results are not verified current facts. Recommendations here do not define SubmitFarm requirements. Use [our end-to-end plan](../END_TO_END_PLAN.md) and [PRD](../PRD.md) instead. SubmitFarm plans first-free/$15 additional-product launches, assistant-executed automated directory campaigns at proposed $39/30, $69/60 and $99/100, and a later marketplace pilot. No manual directory service, paid organic ranking, gate bypass or automatic renewal. Preserve the research below as historical reference, not our implementation plan.

---

## Product Badge

Each live product gets a unique embeddable badge.

**Badge URL:** `https://www.scrolllaunch.com/api/badge/<slug>`  
**Format:** SVG  
**Includes:** Dofollow backlink to `/products/<slug>?ref=badge`

### Why It Matters
- Badge must stay on maker's site for **Free tier dofollow** to remain active
- ScrollLaunch checks badge presence **weekly**
- If badge is removed: Free tier dofollow pauses, homepage ads pause, newsletter/X shoutouts pause
- **Premium:** Badge condition does NOT apply — always dofollow

### Badge Rules
- Do not strip the ScrollLaunch link or brand mark when rendering
- The link in the badge must remain dofollow
- Badge links must not have nofollow or UTM parameters added

---

## Weekly Launches Widget

**URL:** https://www.scrolllaunch.com/embed  
**Type:** Copy-paste HTML snippet  
**Shows:** Top 5 of the current ISO week + "Launch on ScrollLaunch" footer

### Live Widget (auto-updates every week)
```html
<a href="https://www.scrolllaunch.com/?ref=widget" target="_blank" rel="noopener">
  <img src="https://www.scrolllaunch.com/api/embed/week?theme=light"
  alt="This week's launches on ScrollLaunch"
  width="400" height="352" />
</a>
```

### Pinned Week Widget (stays frozen)
```html
<a href="https://www.scrolllaunch.com/week/2026/48?ref=widget" target="_blank" rel="noopener">
  <img src="https://www.scrolllaunch.com/api/embed/week?week=2026-W48&theme=light"
  alt="ScrollLaunch launches 2026-W48"
  width="400" height="352" />
</a>
```

### Widget Rules
- Use `rel="noopener"` only (as provided) — do NOT add `nofollow`
- Do NOT add UTM parameters to the href
- The widget sends a dofollow link back to ScrollLaunch
- Use live snippet for blog sidebars/READMEs
- Use pinned snippet for recap posts that should stay frozen

---

## API Endpoint for Widget

| Endpoint | Description |
|----------|-------------|
| `GET /api/embed/week` | Current ISO week SVG image |
| `GET /api/embed/week?week=YYYY-Www` | Pinned specific week |
| `GET /api/embed/week?theme=light` | Light theme |
| `GET /api/embed/week?theme=dark` | Dark theme |

---

## Feeds & Syndication

| Feed | URL | Contents |
|------|-----|---------|
| All feeds | /feeds | Hub page |
| Launches RSS | /launches/rss.xml | This week's launches ranked like homepage |
| Products RSS | /products/rss.xml | Newest-first live listings |
| Blog RSS | /blog/rss.xml | Blog posts |
