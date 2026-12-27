# Pattern Observatory Audit Lab — v1 (local, not pushed/deployed)

All 10 modules functional locally, static-first with optional backend. Navy/teal/gold, mobile bottom nav, dashboard journeys.

## UX flow map
Dashboard (choose journey) → Learn / Audit hypothesis / Audit paper / Data / Simulate / Design / Notebook / Ageing / Expert-API
Every module: entry → task → result → save/export → next step. Breadcrumbs, next-step links, autosave drafts (local), delete confirm, toast, search, empty/error/success states, aria-live, focus-visible, 44px targets, reduced motion.

## Modules
1 Paper Audit Engine — DOI/URL required, transparent rules, red flags, score≠truth, card export, ledger save.
2 Cancer Data Atlas — real cBioPortal/TCGA aggregate (32 studies, 10,967 samples), search/filter/compare, CSV/JSON download, provenance.
3 Simulation Arena — 25 traps (10 round1 + 15 round2), local scoring; blood observability simulator (synthetic, formulas).
4 Experiment Designer — controls, power/n calc, go/no-go, protocol export.
5 Lab Notebook OS / Ledger — CRUD, tags/status/filter, corrections history, import/export, module saves merged.
6 Ageing Platform Monitor — synthetic teaching index labelled, honest empty real-data slots, explainers.
7 Expert Review Marketplace — gated: builder/template/matching preview/workflow local; invites/payments need approval. No fake experts.
8 Course+Certification — 25 lessons Wave1-5, quizzes 15, progress local, non-accredited certificate.
9 API — static api/*.json + OpenAPI + docs; backend/ FastAPI/SQLAlchemy/Postgres-ready, CRUD incl monetisation-requests, auth-ready API key, CORS/security headers/rate limit, Docker Compose, tests.
10 Diagnostics Research Copilot — research only PPV/NPV, validation/governance gates. No diagnosis/treatment/patient data.
Plus: hypothesis audit, literature parity (OpenAlex CC0/Crossref/PubMed/EuropePMC links, DOI/BibTeX import, stance tags, collections, watchlist, inventory-lite, gene cards, protocol templates), moat layer (prediction registry, SHA-256 fingerprint local, reputation, leaderboard, provenance badges, dataset versioning, shareable cards), pricing hypothesis Free/$10-15 Pro/$39-49 Team display only, monetisation request builders (payments NOT live), sponsor firewall.

## Config
`config.js`: window.PO_API_BASE="" = static. Set to backend URL only after deployment approval; frontend falls back locally.

## Licences
See ../../THIRD-PARTY-LICENCES.md — permissive MIT/Apache/BSD/Postgres, CC0/CC-BY data, COSMIC/OncoKB/DepMap link-only, eLabFTW AGPL not embedded.

## Gates needing Pratik approval
Push to GitHub · deploy Cloudflare · backend on VPS (isolated Docker/Postgres/subdomain/backups) · payments · expert invites/contact · domain · real ageing dataset connection · public leaderboard/accounts.
