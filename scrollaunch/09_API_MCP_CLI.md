# ScrollLaunch — API, MCP Server & CLI

> Historical competitor research - workflow alignment reviewed 4 December 2026. This file records earlier observations/claims about another service; prices, counts, technical details and results are not verified current facts. Recommendations here do not define SubmitFarm requirements. Use [our end-to-end plan](../END_TO_END_PLAN.md) and [PRD](../PRD.md) instead. SubmitFarm plans first-free/$15 additional-product launches, assistant-executed automated directory campaigns at proposed $39/30, $69/60 and $99/100, and a later marketplace pilot. No manual directory service, paid organic ranking, gate bypass or automatic renewal. Preserve the research below as historical reference, not our implementation plan.

---

## MCP Server (AI Agent Integration)

**URL:** https://www.scrolllaunch.com/mcp  
**Protocol:** JSON-RPC 2.0 over HTTP (Streamable HTTP)  
**Auth required:** No (read-only public tools)

### Discovery Endpoints
| Endpoint | Purpose |
|----------|---------|
| `/.well-known/mcp.json` | SEP-1649 card — Streamable HTTP, tools, capabilities |
| `/.well-known/mcp/server-card.json` | Machine-readable discovery document |
| `/mcp` | Human-readable documentation |

### Available MCP Tools

| Tool | Description | Parameters |
|------|-------------|-----------|
| `search_products` | Keyword search across live product directory | `query` (required), `limit` 1-25 (default 10) |
| `get_weekly_leaderboard` | Ranked launches for an ISO week | `week?` (YYYY-Www), `limit` 1-50 (default 20) |
| `get_product` | Full public metadata for one product by slug | `slug` (required) |
| `get_directories_dr_leaderboard` | Highest-DR indexable startup directories | `limit` 1-100 (default 25) |
| `get_launch_stats` | Live launch counts by year/quarter/month + facet | `year?`, `month?` or `quarter?`, + facet (category, country, pricing, platform, audience, tech) |

### Example JSON-RPC Request
```json
{
  "jsonrpc": "2.0",
  "method": "tools/call",
  "params": {
    "name": "search_products",
    "arguments": { "query": "ai saas", "limit": 5 }
  }
}
```

### Initialize
```json
{
  "jsonrpc": "2.0",
  "method": "initialize",
  "params": {
    "protocolVersion": "2024-11-05",
    "capabilities": {},
    "clientInfo": { "name": "example-agent", "version": "1.0.0" }
  }
}
```

---

## Public REST API

**Base URL:** https://www.scrolllaunch.com  
**Auth:** None required for reads  
**Spec:** OpenAPI 3.1 at `/openapi.json` and `/api/openapi.yaml`  
**Error format:** RFC 9457 Problem Details (`application/json`)  
**Rate limiting:** RateLimit headers on all responses; 429 includes `Retry-After`

### Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/openapi.json` | OpenAPI 3.1 contract |
| GET | `/api/md/_catalog` | Markdown catalog (endpoint index) |
| GET | `/v1/products` | Paginated live products |
| GET | `/v1/products/{slug}` | Product detail by slug |
| GET | `/v1/search?q=` | Search products by keyword |
| GET | `/v1/leaderboard` | This week's ranked board |
| GET | `/v1/directories/leaderboard` | Directories ranked by Ahrefs DR |
| GET | `/api/ai` | Bounded agent-readable snapshot (this week + recent) |

### Error Response Format
```json
{
  "type": "...",
  "title": "...",
  "status": 429,
  "detail": "...",
  "code": "...",
  "hint": "...",
  "retryable": true
}
```

---

## CLI Tool

**URL:** https://www.scrolllaunch.com/cli  
**Package:** `scrolllaunch` (npm)  
**Requirements:** Node 18+

### Install & Run
```bash
# One-time use (no install)
npx scrolllaunch --help

# Global install
npm install -g scrolllaunch
scrolllaunch leaderboard --limit 10
```

### Commands

| Command | Description | Example |
|---------|-------------|---------|
| `search` | Search live products | `scrolllaunch search "ai writer" --json` |
| `leaderboard` | This week's ranked launches | `scrolllaunch leaderboard --week 2026-W34` |
| `product` | Product detail by slug | `scrolllaunch product <slug>` |
| `directories` | Highest-DR startup directories | `scrolllaunch directories --limit 25` |

> CLI is a thin client over `GET /v1`. Read-only. Mutations (submit, upvote) require signed-in user.

---

## AI-Readable Surfaces

| Surface | URL | Description |
|---------|-----|-------------|
| `llms.txt` | /llms.txt | Curated site map for AI assistants (27KB) |
| `llms-full.txt` | /llms-full.txt | Full content mirror of live products + blog (2.9MB) |
| `ai.txt` | /ai.txt | Permissions and restrictions for AI crawlers (22KB) |
| AI snapshot | /api/ai | Bounded JSON: this week's board + recently live |
| Markdown twins | Any page + `.md` | Every public page has a `.md` twin |
| Agent skills index | /.well-known/agent-skills/index.json | Discoverable skill manifests |
| API catalog | /.well-known/api-catalog | RFC 9727 linkset of public JSON endpoints |

### Authentication for Agents (auth.md)
- **Sign-in:** Google OAuth only (interactive, no headless account creation)
- **Flow:** Send user to `https://www.scrolllaunch.com/auth/signin?callbackUrl=/dashboard/products/new`
- **Credential:** NextAuth session cookie (not a bearer token)
- **Session check:** `GET /api/auth/session`
- **Sign out:** `https://www.scrolllaunch.com/auth/signout`
- **Contact:** kalash@scrolllaunch.com
