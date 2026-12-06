> Owner clarification (6 December 2026): Unfair.so is the DESIGN reference (visual style, typography hierarchy, colours, spacing and components). ProductsFarm is the WORKFLOW reference (page jobs, launch steps, weekly discovery and dashboard journeys). Do not replace the Unfair design with ProductsFarm styling. Keep the blue Farm wordmark/actions; pixel-font work remains deferred. See DESIGN_SYSTEM.md and ANTIGRAVITY_HANDOFF.md.

# SubmitFarm — Code Style & Engineering Standards

> Workflow alignment: 5 December 2026. Follow the [end-to-end plan](END_TO_END_PLAN.md) and [PRD](PRD.md) for current product requirements and proposed offers. Current implementation snapshots and historical verification in this document do not make planned features live.

**Language:** TypeScript (Strict Mode)  
**Framework:** Next.js 15 (React 19 Server Components)  
**Styling:** Tailwind CSS with utility class sorting (`prettier-plugin-tailwindcss`)

---

## 1. General TypeScript Guidelines

- **No `any`:** The use of `any` is strictly prohibited. Use `unknown` with runtime type narrowing, or declare a strongly-typed interface.
- **Explicit Return Types:** All exported functions, Server Actions, and API route handlers must specify explicit return types.
- **Immutable State:** Treat component state as immutable; prefer functional updates and read-only type declarations where applicable.

```typescript
// BAD
export async function getProducts(query: any) {
  const data = await db.query(query);
  return data;
}

// GOOD
export interface ProductQueryOptions {
  category?: string;
  limit?: number;
  offset?: number;
}

export async function getProducts(options: ProductQueryOptions): Promise<ProductRecord[]> {
  // Implementation
}
```

---

## 2. Next.js 15 App Router Conventions

### 2.1 Server Components by Default
- Write components as Server Components (`RSC`) unless client-side React hooks (`useState`, `useEffect`, `useRef`) or browser event handlers (`onClick`, `onKeyDown`) are required.
- Isolate client interactivity to the smallest possible leaf component rather than marking entire pages with `'use client'`.

### 2.2 Server Actions
- Server Actions must reside in dedicated files (e.g. `actions/products.ts`) or inside server components labeled with `'use server'`.
- Always validate input schemas using **Zod** before processing database writes:

```typescript
'use server';

import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';

const SubmitProductSchema = z.object({
  url: z.string().url(),
  name: z.string().min(2).max(60),
  tagline: z.string().min(5).max(120),
  description: z.string().min(20).max(1000),
  categories: z.array(z.string()).min(1).max(3),
});

export async function submitProductAction(formData: unknown): Promise<ActionResult> {
  const parsed = SubmitProductSchema.safeParse(formData);
  if (!parsed.success) {
    return { success: false, error: parsed.error.flatten() };
  }
  // Proceed with authorized Supabase transaction
}
```

---

## 3. Tailwind CSS & Styling Practices

- **Utility Sorting:** Classes must follow the standard Tailwind grouping order (Layout → Box Model → Typography → Backgrounds/Borders → Effects → Transitions).
- **Class Merging:** Always use `cn()` utility (`clsx` + `tailwind-merge`) when concatenating dynamic classes:

```typescript
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
```

- **Color Tokens:** Never use raw hex values inline (e.g. `bg-[#080c09]`). Use defined Tailwind color variables (`bg-soil-base`, `text-sprout`, `border-soil-subtle`) to ensure system-wide consistency.

---

## 4. File Naming & Organization

- **Components:** PascalCase (e.g., `CropPlotCard.tsx`, `DwellTestDrawer.tsx`).
- **Hooks:** camelCase with `use` prefix (e.g., `useDwellTimer.ts`).
- **Utilities & Libraries:** kebab-case (e.g., `url-sanitizer.ts`, `dodo-client.ts`).
- **Directories:** kebab-case (e.g., `components/test-drive/`).

---

## 5. Error Handling & Logging

- Never silence errors with empty `catch {}` blocks.
- Distinguish between user-facing validation errors and internal system exceptions.
- Route errors on API handlers must return structured RFC 9457 Problem Details or standardized JSON responses:

```typescript
return NextResponse.json(
  {
    error: {
      code: 'INVALID_CHALLENGE_TOKEN',
      message: 'The test-session challenge has expired or is invalid.',
      retryable: false,
    },
  },
  { status: 400 }
);
```

## 6. Shared Product Contracts

Phase 1 now contains the public Next.js interface and browser-local drafts. Apply these rules to the current code and the upcoming backend integration.

- Follow [NAMING_SYSTEM.md](NAMING_SYSTEM.md) for stages, verdicts, metrics, and SKUs; use `/products/[slug]`, `/api/test-drive/start`, and `/api/test-drive/complete` consistently.
- Share validated product queries between product cards, directory table, HTML, and Markdown; the farm-scene direction is retired.
- Separate organic ranking and under-reviewed recommendations from sponsored inventory.
- Validate identity and authorization inside trusted mutations; schema validation alone is insufficient.
- Complete tests, create/consume credits, and update aggregates transactionally. Never optimistically increment completion counts.
- Display completed test-drives and recorded website clicks without inferring human attention or unique visitors.
- Keep payment SKUs independent of growth and launch eligibility. Enforce server prices and released-offer checks.
- Examples above are illustrative fragments. Define missing types and complete return branches in real implementations.


## Workflow contract conventions - 4 December 2026

PRD.md and END_TO_END_PLAN.md specify the target model; existing preview code is not evidence of implemented live services. Distinguish product, test, entitlement, order, campaign, task and sale states rather than using a single optimistic success flag. Preserve current canonical API contracts and validate new inputs explicitly.

Snapshot commercial offer/version, currency, price, quota, owner and approval scope; never derive trusted entitlements from local storage or an assistant claim. Use idempotency/transactions for fulfillment, credit allocation and task claims. Log only redacted structured evidence; keep authenticated browser secrets local and out of prompts/exports. Maintain public HTML/Markdown parity when implementing new routes or offer copy. Changing docs alone must not enable a SKU or change runtime enums without implementation checks.


## Weekly launch alignment - 5 December 2026

See [WEEKLY_LAUNCHES.md](WEEKLY_LAUNCHES.md) for the target contract: first product Free or optional $15 once lifetime Premium; later products Premium required. Free receives earliest available Free week; Premium chooses an available Premium week. Initial configurable defaults are 35 Free/10 Premium seats, full future Monday-Sunday UTC weeks, next 21 weeks, 24-hour cutoff and 15-minute checkout holds. Record the first successful publication of either tier, with no banked second-product Free allowance.

Weekly votes, all-time votes and accepted feedback tests are different records/counters. Voting grants no launch credits and paid status never changes organic ordering. Reserve seat/credits transactionally, verify payment, activate at the week boundary and close results idempotently. Lifetime status survives weekly exposure; no renewed charge or automatic relaunch. Old $9/$29 advertising proposals are held. Current preview code does not implement these controls. Clerk supplies planned account/session identity; Supabase supplies planned database/storage with appropriate ownership/RLS.

Required implementation/verification covers capacity races, first-product and credit reservation races, bounded checkout holds, late/duplicate/cancelled payments, atomic upgrade/reschedule retaining old seats on failure, cutoff/UTC boundaries, missed-start recovery, opt-in Upcoming teaser privacy and Markdown parity, self/duplicate/retracted votes, closed weekly results, later all-time-only votes and audited abuse corrections. Never treat a cached availability count, local tier flag, client clock, vote, or browser checkout return as trusted fulfillment.
