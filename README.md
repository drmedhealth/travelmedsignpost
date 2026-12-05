# TravelMedSignpost

**Pre-travel consultations, planned and cited.** An open-source planner for clinicians who run
travel-medicine consultations.

Enter the itinerary (one or more destinations, dates, activities) and patient factors (age,
weight, pregnancy, immune status, allergies, prior vaccines, current medicines). A deterministic
rules engine returns vaccines in **required / recommended / consider** tiers with **start-by
dates** and contraindications, **malaria prevention** per destination filtered by patient
factors with start and stop timing, a curated **interaction table**, and advice on travelers'
diarrhea, altitude and insects. Every line links to the CDC Yellow Book, CDC Travelers' Health
pages or the FDA drug label. Copy the plan as a clinic note, print it, or print a plain-language
traveler handout.

> **For clinicians. Decision support only.** Review every plan, explanation and handout before
> use. Always check current [CDC Travel Health Notices](https://wwwnc.cdc.gov/travel/notices).
> Yellow fever entry requirements can change. Not medical advice. TravelMedSignpost is not
> affiliated with or endorsed by CDC.

- **Live site:** https://travelmedsignpost.com
- **Licence:** MIT · Developed by Dr. Nilesh Panchal
- **Support the project:** [/support](https://travelmedsignpost.com/support)

---

## Features

| Area                      | What you get                                                                                                                                                                     |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Itinerary and patient** | Multi-stop trips with optional region notes, departure date and length, activities; age, weight (lb by default, kg option), pregnancy, immune status and more. No identifiers.   |
| **Vaccines**              | Required / recommended / consider / routine tiers per destination, schedules with start-by dates worked back from departure, contraindications and precautions from the patient. |
| **Malaria**               | CDC transmission areas, resistance and species per destination; CDC-listed drugs marked suitable, caution or excluded for this patient, with doses and start/stop dates.         |
| **Interactions**          | A curated, label-cited table of interactions between the plan's options and common medicines, plus within-plan timing rules (for example oral typhoid and antimalarials).        |
| **Advice**                | Food and water and travelers' diarrhea, insect bite prevention, altitude, and travel notices, with traveler and clinician lines.                                                 |
| **Outputs**               | Copy as note with numbered references, print plan, plain-language traveler handout and print view, boarding-pass itinerary and a start-by countdown timeline.                    |
| **Coverage page**         | `/coverage`: destination and rule counts, data dates, every source with its verified date, and known gaps.                                                                       |
| **Optional AI (BYOK)**    | Explain the plan to the clinician, or reword the handout more plainly. AI never adds vaccines or drugs; every reply is checked for items that are not in the plan.               |

## How it works

```
 form (no identifiers) ──► case (zod-validated)
                               │
             ┌─────────────────┼──────────────────────┐
             ▼                 ▼                      ▼
   vaccine rules       malaria rules           interaction rules + advice
 (destinations.json,  (per-destination CDC     (FDA labels, Yellow Book)
  Yellow Book)         rows + drug labels)
             └─────────────────┼──────────────────────┘
                               ▼
                   plan with citations + dates
                 ├─► clinic note (copy)   ├─► print views
                 └─► traveler handout     └─► optional AI explain / reword (BYOK)
```

- `src/data/`: cited rules. Every rule has an id, source, exact section, URL and `verifiedOn`.
- `src/lib/engine/`: the deterministic engine, the note and handout builders, synthetic samples.
- `src/lib/ai/`: provider adapters, prompts and the unplanned-terms check.
- `scripts/data/`: the Python scripts that turned CDC destination pages into `destinations.json`.

## Data sources and licences

All rules were checked on **2026-12-05** and are summarised in our own words with a citation.

| Source                                                                                    | Used for                                                                                        |
| ----------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| [CDC Travelers' Health destination pages](https://wwwnc.cdc.gov/travel/destinations/list) | Per-destination vaccine rows, malaria and yellow fever rows (242 destinations).                 |
| [CDC Yellow Book (online)](https://www.cdc.gov/yellow-book/hcp/)                          | Vaccine schedules and cautions, malaria drug dosing and timing, advice chapters.                |
| [CDC Travel Health Notices](https://wwwnc.cdc.gov/travel/notices)                         | Linked on every plan; not copied (notices change often).                                        |
| [FDA labels on DailyMed](https://dailymed.nlm.nih.gov/)                                   | Interactions, contraindications and doses for antimalarials, oral typhoid and cholera vaccines. |

CDC web content is in the public domain unless marked otherwise. The CDC Yellow Book print
edition is published by Oxford University Press; TravelMedSignpost uses only the free online CDC
content, summarised and cited, and does not reproduce the book. TravelMedSignpost is not
affiliated with or endorsed by CDC, FDA or NLM.

Rule counts in 1.0.0 (all verified 2026-12-05):

| Category           | Count                                 |
| ------------------ | ------------------------------------- |
| Destinations       | 242 (84 with malaria prevention data) |
| Vaccine rules      | 14                                    |
| Malaria drug rules | 7                                     |
| Interaction rules  | 41 (36 medicine–plan, 5 within-plan)  |
| Advice sections    | 4                                     |
| Cited sources      | 27                                    |

## Coverage and gaps

- Antarctica and the United States have no rows in the CDC by-country data and are not listed.
- Malaria transmission areas are shown as CDC text; the clinician matches the itinerary's
  regions to them.
- Iran has no "last updated" date on its CDC malaria row; Liechtenstein has one row the parser
  could not classify (shown as CDC text).
- Hepatitis B: dose counts per product are shown, but brand-specific intervals say "per package
  insert" because they were not verified for this release.
- Tick-borne encephalitis is flagged where CDC lists it; no start-by date is computed.
- The Yellow Book high-altitude chapter was only partly verifiable; altitude advice is limited.
- Travel Health Notices and outbreaks are linked, not copied.
- The interaction table is curated, not exhaustive.

See `/coverage` in the app for the live list. Report errors with the **Rules correction** issue
template.

## Privacy model

- A **static site**: no TravelMedSignpost server, database, account or analytics.
- The form never asks for names, dates of birth or record numbers. The case lives in tab memory;
  the optional "Keep this session" switch uses sessionStorage, cleared when the tab closes.
- The rules data ships with the site: no data API is called at runtime.
- Optional AI requests go straight from the browser to your provider and contain only the
  structured, de-identified case and the engine's results.
- A strict Content Security Policy (`render.yaml`) limits `connect-src` to the four provider APIs
  and `localhost:11434` for Ollama.

## Bring your own key

| Provider            | Default model               | Notes                                                                                                  |
| ------------------- | --------------------------- | ------------------------------------------------------------------------------------------------------ |
| Anthropic (default) | `claude-opus-5-5`           | Official SDK, browser-direct streaming.                                                                |
| OpenAI              | `gpt-5.5`                   | Chat Completions streaming.                                                                            |
| Google Gemini       | `gemini-3.8-flash`          | `streamGenerateContent` (SSE).                                                                         |
| OpenRouter          | `anthropic/claude-opus-5.5` | One key, many models.                                                                                  |
| Ollama (local)      | `llama3.3`                  | No key; nothing leaves your machine. Start Ollama with `OLLAMA_ORIGINS=https://travelmedsignpost.com`. |

The model picker is a real dropdown with a **Custom model…** option. Keys are encrypted with
AES-GCM using a random, **non-extractable** Web Crypto device key kept in IndexedDB; only
`{iv, ciphertext}` is stored in localStorage (`travelmedsignpost.apiKeys.v1`). See
[SECURITY.md](SECURITY.md).

## Development

Requires Node 22+.

```bash
npm install
npm run dev          # http://localhost:3604
npm run lint         # ESLint, zero warnings allowed
npm run typecheck    # TypeScript strict, noUncheckedIndexedAccess
npm run format:check # Prettier
npm test             # Vitest (rules schema, engine paths, prompts, banned wording, support)
npm run build        # static export to ./out
npm run test:e2e     # Playwright against ./out (AI is mocked); set E2E_PORT to change the port
```

Stack: Next.js 16 (static export), React 19, TypeScript, Tailwind CSS 4, framer-motion, React
Three Fiber, zod, zustand, Vitest, Playwright.

## Deploy to Render

The repo includes a [Render Blueprint](render.yaml) for a free static site:

1. Push the repository to GitHub.
2. In Render, choose **New → Blueprint** and select the repository.
3. Render runs `npm ci && npm run build` and publishes `./out` with the security headers and
   clean-URL rewrites from `render.yaml`.
4. Add `travelmedsignpost.com` and `www.travelmedsignpost.com` in the service's settings and point
   DNS at Render.

Set `NEXT_PUBLIC_SITE_URL` if you deploy somewhere else; it is used for canonical links, the
sitemap and robots.txt.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) (including how to propose a rules correction with a
citation) and [AGENTS.md](AGENTS.md).

## Licence

[MIT](LICENSE) © 2026 Dr. Nilesh Panchal.
