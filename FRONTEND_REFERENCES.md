> Owner clarification (6 December 2026): Unfair.so is the DESIGN reference (visual style, typography hierarchy, colours, spacing and components). ProductsFarm is the WORKFLOW reference (page jobs, launch steps, weekly discovery and dashboard journeys). Do not replace the Unfair design with ProductsFarm styling. Keep the blue Farm wordmark/actions; pixel-font work remains deferred. See DESIGN_SYSTEM.md and ANTIGRAVITY_HANDOFF.md.

# Frontend reference review

> Workflow alignment: 4 December 2026. Follow the [end-to-end plan](END_TO_END_PLAN.md) and [PRD](PRD.md) for current product requirements and proposed offers. Current implementation snapshots and historical verification in this document do not make planned features live.

> Historical review of the 29 November field experiment. Its Applied to SubmitFarm column and resulting structure below are superseded by the 2 December reference rebuild and the 4 December plan. Use DESIGN_SYSTEM.md for the current product-focused visual system and END_TO_END_PLAN.md for the page/workflow map. Do not rebuild the field/Scout experiment from this snapshot.

Reviewed live in the browser on 29 November 2026. These are observations about frontend structure, not endorsements of the sites’ claims or requirements to copy their business rules. The Agent Reach Jina requests failed in this environment; live browser inspection supplied the visual evidence.

| Reference | Observed frontend | Applied to SubmitFarm |
| --- | --- | --- |
| [ProductsFarm](https://productsfarm.com/) | Compact full-width navigation; direct launch headline and URL entry; feed plus supporting rail. Bricolage Grotesque 60px headline, Instrument Sans interface, 28px feed heading observed in computed styles. | One clear launch entry, short introduction, product discovery immediately below. Existing Bricolage retained; SubmitFarm copy explains feedback rather than promising traffic. |
| [DropYourURL](https://dropyoururl.app/) | Cream, near-black, lime and pink; heavy outlines, Unbounded wordmark; a field of physical product boxes is the browsing experience, not an illustration above it. Search and a separate list route accompany the visual field. | Plants become selectable product objects in a community field. Selection shows details in a neighboring inspector. Directory remains a full semantic table using the same records. No physics or imitation of its visual branding. |
| [ScrollLaunch](https://www.scrolllaunch.com/) | Persistent left category/workspace navigation, dense central product rows, right supporting rail; period navigation above the list. Mobile viewport capture did not yield a distinct reflow in this browser, so no mobile behavior is inferred. | Browse categories and local workspace in a quiet left rail; central working catalog; right contextual product inspector. No weekly archive, badges, ratings or ad inventory added. |
| [Product Hunt](https://www.producthunt.com/) | Discovery is the homepage. System sans, observed 24px main heading, clear logo/name/tagline/category rows, consistent right-hand actions. On the observed phone layout secondary navigation collapses and one main action remains per row. | Product identity, description, category and actions stay legible and accessible; mobile simplifies the shell and exposes the inspector below the field. No imitation votes or popularity claims. |

## Resulting structure

1. Short public navigation and explicit sample-preview notice.
2. Category/workspace rail with working links.
3. Compact introduction and one draft-preparation action.
4. Three-step exchange explanation.
5. Server-backed GET filters; shared Farm / Directory preference.
6. Selectable plant plots with keyboard buttons, product links, completed-test counts and a contextual inspector. Selecting on small screens moves focus and scrolls to the inspector; reduced motion is respected.
7. Brief growth/ranking explanation and existing public footer.

The field is HTML and CSS with existing transparent plant assets. No canvas-only navigation, fake activity, live authentication, test completion or checkout. Fictional sample records remain excluded from production indexing. Paid offers, ranking, credit rules, server completion contracts and Markdown boundaries are unchanged.

## Current workflow review — 6 December 2026

See [PRODUCTSFARM_WORKFLOW_REVIEW.md](PRODUCTSFARM_WORKFLOW_REVIEW.md) for freshly inspected public page evidence, retrieval/private-flow limitations, conflicting directory prices and our explicit differences. Historical field/Scout visual observations above remain retired. Current visual authority is DESIGN_SYSTEM.md.
