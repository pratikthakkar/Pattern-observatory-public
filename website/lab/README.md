# Pattern Observatory Audit Lab — MVP v0

Free, static, no backend/login. Built locally 2026-12-27. **Not deployed or pushed yet.**

Open `index.html` via any static server (e.g. `python3 -m http.server` from `website/`, then `/lab/`). Plain HTML/CSS/JS, Cloudflare Pages-ready.

## What is real
- **Cancer Data Atlas (live):** aggregate alteration frequencies fetched from the cBioPortal public API, TCGA PanCancer Atlas 2018 per-cancer studies. Snapshot: `data/evidence-snapshot.json` (+ `.csv`, `evidence-data.js` embed), reproducible via `data/fetch_snapshot.py`. Aggregate counts only — sample-level records were counted in memory and discarded, never stored. No patient-level data, no Caris data.
- **Audit workflow (live):** transparent readiness rubric (completeness 30 + evidence rubric scaled to 70), evidence-registry gene check, downloadable/copyable audit card, save to ledger.
- **Benchmark (live):** 10 cases — 5 synthetic traps (A–D, J) + 5 actual-aggregate-data cases (E–I), reveal + self-mark.
- **Simulator (live, synthetic):** Poisson blood-detection model with formulas shown. Teaching model, not clinical.
- **Audit ledger (live, browser-local):** seed research questions + user audits in localStorage, export/import JSON. This is the moat record seed.
- **Platform map:** 10 modules with honest status (Live in v0 / Next / Later), data needed, monetisation path, safety gate. Paper Audit Engine, Experiment Designer, Ageing Platform Monitor, Course+Certification = Next. API, Expert Review Marketplace, Diagnostics Research Copilot = Later (governance/validation gates). No fake functionality, no payments implemented.

## Imagery
Navy/teal/gold cell-city artwork derived (cropped/optimised) from existing Pattern Observatory lesson frames in `website/images/`. Illustrative only, labelled "not data", alt text on all images, lazy-loaded banners.

## Data definitions & limits
- Mutation % = samples with ≥1 non-silent mutation / sequenced samples, pooled across 32 studies.
- Deep deletion % = GISTIC discrete CNA −2 / CNA-profiled samples. Amplification % = CNA +2.
- Pan-cancer pooling mixes cancer types: orientation only. Frequency proves neither selectivity, safety, delivery nor benefit.
- Licence: TCGA via cBioPortal is public research data; check cBioPortal/TCGA data-use terms before redistribution beyond aggregate counts.
- Research/education only. No diagnosis, treatment or patient-specific advice.

## Monetisation path (not implemented)
Free lab → trust/audit record → paid team workspace (Lab Notebook OS), audit reports, course cohorts → API → expert marketplace / diagnostics copilot only with partners, governance and validation.

## Next approval needed
One batched approval: push to public repo + deploy to Cloudflare Pages (add `lab/` to site zip, link from homepage) — or keep local.
