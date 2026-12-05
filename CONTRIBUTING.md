# Contributing to TravelMedSignpost

Thanks for helping clinicians plan safer trips. Please read [AGENTS.md](AGENTS.md) first: it
lists the product rules (cited rules only, no identifiers, AI never adds items, wording,
accessibility).

## Getting started

```bash
npm install
npm run dev        # http://localhost:3604
```

Before opening a pull request, all of these must pass with zero warnings:

```bash
npm run lint && npm run typecheck && npm run format:check && npm test && npm run build && npm run test:e2e
```

## Proposing a rules correction

Every rule in `src/data/` carries a source id, an exact section, and the date it was verified.
Rules change only when an official source supports the change.

1. Open a **Rules correction** issue (the template asks for the rule or destination, what the app
   says, what the source says, the source URL and section, and the date you checked it), or
2. Send a pull request that:
   - edits the rule in `src/data/` (vaccines, malaria drugs, interactions, advice) or regenerates
     `src/data/destinations.json` with `scripts/data/` (see the header of `build.py`);
   - keeps the summary **in our own words** (no copied paragraphs);
   - adds or updates the citation (`source` + `section`) and, if you re-checked the page, the
     `verifiedOn` date in `src/data/sources.ts`;
   - adds or updates an engine test in `src/lib/engine/engine.test.ts` with a synthetic case.

If a point cannot be verified against an official page, do not add it: list it under "Coverage
gaps" on the `/coverage` page and in the README instead.

## Guidelines

- TypeScript strict, no `any`, no `!` outside tests, comments that explain why.
- Tests next to code (`*.test.ts(x)`). Every engine decision path needs a synthetic-case test.
- Never call real AI providers in tests; mock fetch or use Playwright route interception.
- UI must work in light and dark themes, at 320 px wide, by keyboard, and with reduced motion.
- Solid colours from the theme tokens only (no colour blends).
- No real patient data, API keys or secrets anywhere, including screenshots and issues.
- Use [Conventional Commits](https://www.conventionalcommits.org/) for commit messages.

## Reporting bugs

Open an issue with steps to reproduce, using one of the built-in example cases. For security
issues, see [SECURITY.md](SECURITY.md).
