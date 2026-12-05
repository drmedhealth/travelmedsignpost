<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# TravelMedSignpost: rules for contributors and coding agents

TravelMedSignpost is a **static, client-side** pre-travel consultation planner for clinicians. A
deterministic rules engine turns an itinerary and patient factors into vaccines, malaria
prevention, interaction checks and advice, every line cited to an official source.

The app is a static export (`output: "export"`): no route handlers that need a server, no server
actions, no `headers()` or `cookies()`, no middleware/proxy.

## Non-negotiable product rules

1. **Rules data must be cited.** Every rule has an id, a `source`, an exact `section`, a URL (via
   `src/data/sources.ts`) and a `verifiedOn` date, and is summarised in our own words. Never
   invent a rule. If something cannot be verified against an official page, leave it out and
   list it under "Coverage gaps" (`/coverage` and the README).
2. **The engine decides, not the model.** Tiers, contraindications, doses and dates come only
   from `src/lib/engine/`. The optional AI explains or rewords; it never adds a vaccine or drug,
   and `findUnplannedTerms` checks every reply.
3. **No patient identifiers.** The form never asks for names, dates of birth or record numbers.
   The case lives in memory; "Keep this session" uses sessionStorage only. No analytics.
4. **AI sends only the structured, de-identified case** (`aiPayload`), never free-text notes.
5. **Safety copy stays visible:** clinician review, "Check current CDC Travel Health Notices"
   with link and data date, "not affiliated with CDC", and the yellow fever "entry requirements
   can change" note.
6. **Wording.** The banned terms in the CI "Banned wording" step must never appear in UI, docs or
   comments (`src/lib/bannedWords.test.ts` enforces it).
7. **New network destinations** require updating the CSP in `render.yaml`, `SECURITY.md` and the
   privacy page. No data API is called at runtime.
8. **Accessible (WCAG 2.2 AA)** in light and dark, usable at 320 px and by keyboard; motion is
   transform/opacity only and off under `prefers-reduced-motion`. The 3D globe is decorative
   with a 2D fallback.
9. **Design:** "travel poster / passport" identity from `src/app/globals.css` tokens: Bricolage
   Grotesque, Nunito Sans, DM Mono; tropical palette; soft tinted shadows; stamps and tickets.
   Solid colours only (CI greps for colour blends).

## Layout

| Path                             | What                                                                                                |
| -------------------------------- | --------------------------------------------------------------------------------------------------- |
| `src/lib/config/site.ts`         | Brand name, `SITE_URL`, repo URL, clinician notice.                                                 |
| `src/data/`                      | Cited rules: sources, destinations (generated JSON), vaccines, malaria drugs, interactions, advice. |
| `scripts/data/`                  | Python scripts that parse CDC destination pages into `destinations.json`.                           |
| `src/lib/engine/`                | Deterministic engine, note and handout builders, synthetic samples.                                 |
| `src/lib/ai/`                    | Provider adapters, prompts, the unplanned-terms check.                                              |
| `src/lib/crypto/`, `src/lib/db/` | Encrypted key vault.                                                                                |
| `src/features/`                  | UI by feature (planner, ai, hero, home, settings).                                                  |
| `src/stores/`                    | zustand stores (settings persisted; plan in memory or sessionStorage).                              |
| `e2e/`                           | Playwright tests. AI is always mocked via route interception.                                       |

## Code standards

TypeScript strict with `noUncheckedIndexedAccess`; no `any`, no non-null `!` outside tests;
inline type imports. `npm run lint`, `npm run typecheck`, `npm run format:check`, `npm test`,
`npm run build` and `npm run test:e2e` must pass with zero warnings. Prettier at 100 columns.
Comments explain why. Tests live next to code as `*.test.ts(x)`. Never put real patient data or
real keys in code, fixtures or screenshots.
