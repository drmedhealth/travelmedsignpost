# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses
[Semantic Versioning](https://semver.org/).

## [1.0.0] - 2026-12-05

### Added

- Pre-travel planner: multi-stop itinerary, dates, activities and patient factors (age, weight in
  lb or kg, pregnancy, breastfeeding, immune status, thymus disorder, allergies, prior vaccines,
  G6PD, renal, psychiatric, seizure and cardiac history, current medicines). No identifiers.
- Deterministic rules engine: vaccines in required / recommended / consider / routine tiers with
  start-by dates and contraindications or precautions; malaria prevention per destination with
  CDC-listed options filtered by patient factors, doses and start/stop dates; a curated,
  label-cited interaction table; advice on food and water, insects, altitude and notices.
- Rules data for 242 destinations from CDC Travelers' Health pages, vaccine and malaria drug rules
  from the CDC Yellow Book and FDA labels on DailyMed, all cited with section and verified date
  (2026-12-05).
- Copy as clinic note with numbered references, print views, and a plain-language traveler
  handout. "Check current CDC Travel Health Notices" on every plan.
- Boarding-pass itinerary, start-by countdown timeline and passport-stamp tier badges.
- `/coverage` page with counts, data dates, sources and known gaps.
- Optional BYOK AI (Anthropic, OpenAI, Gemini, OpenRouter, Ollama) to explain the plan or reword
  the handout, with a deterministic check for vaccines or medicines not in the plan.
- Home page with a 3D low-poly globe and route arcs (2D fallback), privacy, terms, support and
  404 pages; light, dark and system themes; first-visit notice.
- Unit, component and Playwright tests; CI with banned-wording and colour-blend greps; Render
  blueprint.
