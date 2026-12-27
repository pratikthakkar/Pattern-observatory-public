# Third-party licences & data provenance — Pattern Observatory

Direction: permissive open source (MIT/Apache-2.0/BSD/PostgreSQL), CC0/CC-BY data with attribution. No proprietary data/content/design copied. Verify terms at use time; this file is not legal advice.

## Software used
| Component | Licence | Use |
|---|---|---|
| FastAPI | MIT | backend API |
| SQLAlchemy | MIT | DB models |
| Pydantic | MIT | validation |
| Uvicorn | BSD-3 | ASGI server |
| Alembic | MIT | migrations |
| PostgreSQL | PostgreSQL Licence | production DB (when approved) |
| Docker | Apache-2.0 (engine components vary) | packaging |
| Vanilla JS/CSS (ours) | project licence TBD | frontend; no chart lib embedded |

## Data sources
| Source | Terms direction | Our use |
|---|---|---|
| OpenAlex | CC0 | literature search links / future API with attribution courtesy |
| Crossref | metadata reusable, check per-record | DOI links |
| PubMed / NCBI E-utilities | public, follow NCBI policies/rate limits | links |
| Europe PMC | open, check article licences | links |
| cBioPortal / TCGA PanCancer | ODbL + per-study terms — attribution, check each study | aggregate counts only, provenance badge, snapshot versioned |
| COSMIC, OncoKB, DepMap/CCLE | commercial/non-commercial restrictions | **link only**, no ingestion without licence |
| Semantic Scholar | attribution, non-commercial caution | link only until terms confirmed |
| eLabFTW | AGPL-3.0 | **do not embed/copy**; optional separate self-host, link/export (.eln) only |

## Badges in UI
ACTUAL AGGREGATE DATA · SYNTHETIC · OPEN DATA · PROVENANCE · GATED — every number shows source, date, denominator, licence note.
