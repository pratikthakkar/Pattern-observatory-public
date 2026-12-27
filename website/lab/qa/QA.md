# Audit Lab v0 QA — 2026-12-27

Method: local static server (website/ on :8765), chrome-headless-shell screenshots + DOM self-test (`qa/selftest.html`), viewed screenshots directly.

## Data fetch (actual)
- cBioPortal public API, 32 TCGA PanCancer Atlas 2018 per-cancer studies, 0 failures.
- Totals: 10,967 samples; 10,443 sequenced; 10,712 CNA-profiled.
- MTAP deep-del 978/10,712 = 9.13%, mutation 44/10,443 = 0.42%. CDKN2A deep-del 13.03%. TP53 mutation 36.76%. EGFR amp 4.89%. (Full table in snapshot CSV.)
- Snapshot contains aggregate counts only; grep for sampleId/patientId = 0 hits.

## Self-test results (all pass)
genes=10, studies=32, cases=10, modules=10, chartBars=10, tableRows=10, explorerRows=8,
MTAP example auditScore=48 (PROMISING—EVIDENCE GAPS band edge; honest: delivery/reachability/safety evidence = 0),
audit result visible, card contains registry MTAP line, benchmark reveal works,
simulator default λ=300.0, pDet=1.000, residual=360,000,000, poisson(0)=0,
ledgerCards=4 seed, moduleCards=10, horizontal overflow = false.
JS syntax: node --check OK.

## Screenshots viewed
- qa/desktop.png (1280×1000 hero), qa/mobile.png (390×844 hero), qa/mobile-evidence.png,
  qa/tall-1.png (chart+table), qa/tall-3.png (audit form+benchmark banner),
  qa/desktop-simulator.png, qa/desktop-ledger-platform.png, qa/desktop-full.png.
- Findings: hierarchy clear, one primary action per section, charts/tables readable, mobile stacks cleanly, no overflow/clutter fixes needed. Anchor screenshots in headless shell don't scroll — full-page capture used instead (blank tail is capture artifact, not page).

## Not tested / limits
- Clipboard copy (browser permission dependent; download fallback present).
- Ledger persistence is browser-local only; no accounts/sync in v0.
- Live deployment not done (awaiting approval); Cloudflare zip route must include lab/ + images.
