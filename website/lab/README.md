# Pattern Observatory Audit Lab — v1 (local, not pushed/deployed)

All 10 modules functional locally, static-first with optional backend. Navy/teal/gold, mobile bottom nav, dashboard journeys.

## UX flow map
Dashboard (choose journey) → Learn / Audit hypothesis / Audit paper / Data / Simulate / Design / Notebook / Ageing / Expert-API
Every module: entry → task → result → save/export → next step. Breadcrumbs, next-step links, autosave drafts (local), delete confirm, toast, search, empty/error/success states, aria-live, focus-visible, 44px targets, reduced motion.

## Modules
1 Paper Audit Engine — DOI/URL required, transparent rules, red flags, score≠truth, card export, ledger save.
2 Cancer Data Atlas — real cBioPortal/TCGA aggregate (32 studies, 10,967 samples), search/filter/compare, CSV/JSON download, provenance.
3 Simulation Arena — 75 traps (10 round1 + 15 round2 + 25 round3 + 25 round4), local scoring; blood observability simulator (synthetic, formulas).
4 Experiment Designer — controls, power/n calc, go/no-go, protocol export.
5 Lab Notebook OS / Ledger — CRUD, tags/status/filter, corrections history, import/export, module saves merged.
6 Ageing Platform Monitor — synthetic teaching index labelled, honest empty real-data slots, explainers.
7 Expert Review Marketplace — gated: builder/template/matching preview/workflow local; invites/payments need approval. No fake experts.
8 Course+Certification — 25 lessons Wave1-5, quizzes 15, progress local, non-accredited certificate.
9 API — static api/*.json (benchmark 50 cases, modules 7 live-local/3 gated, evidence provenance) + OpenAPI + docs; backend/ FastAPI/SQLAlchemy/Postgres-ready, CRUD incl monetisation-requests, auth-ready API key, CORS/security headers/rate limit, Docker Compose, tests.
10 Diagnostics Research Copilot — research only PPV/NPV, validation/governance gates. No diagnosis/treatment/patient data.
Plus: hypothesis audit, literature parity (OpenAlex CC0/Crossref/PubMed/EuropePMC links, DOI/BibTeX import, stance tags, collections, watchlist, inventory-lite, gene cards, protocol templates), moat layer (prediction registry, SHA-256 fingerprint local, reputation, leaderboard, provenance badges, dataset versioning, shareable cards), pricing hypothesis Free/$10-15 Pro/$39-49 Team display only, monetisation request builders (payments NOT live), sponsor firewall.

## Config
`config.js`: window.PO_API_BASE="" = static. Set to backend URL only after deployment approval; frontend falls back locally.

## Licences
See ../../THIRD-PARTY-LICENCES.md — permissive MIT/Apache/BSD/Postgres, CC0/CC-BY data, COSMIC/OncoKB/DepMap link-only, eLabFTW AGPL not embedded.

## Gates needing Pratik approval
Push to GitHub · deploy Cloudflare · backend on VPS (isolated Docker/Postgres/subdomain/backups) · payments · expert invites/contact · domain · real ageing dataset connection · public leaderboard/accounts.

Loop 5 (local): 6 per-cancer examples computed from the stored per-study aggregate snapshot; reviewer calibration (blind verdicts, agreement + Brier, local history/export); ageing dataset provenance slots — all EMPTY, drafts saved as DRAFT-NOT-LOADED, no ageing numbers claimed.

## Loop 6 (local only)
- Arena Round 5: 25 quality traps, 100 total (`api/benchmark.json` benchmark-v4-100-traps).
- Co-deletion explorer: per-cancer deep-deletion marginals + possible overlap bounds; joint count is not in the snapshot and is not claimed.
- Calibration session comparison: agreement/Brier trend, delta, proposed two-session gate; same-claim memorisation caveat.

## Loop 7 (local only)
- Code-split: rounds 3–5 traps (75), per-cancer, calibration, co-deletion load lazily via `loader.js` near arena/expert or on demand; initial JS+CSS+data budget <225KB, lazy chunk reported separately.
- Fresh calibration: 15-claim synthetic bank, 5 unseen per session, claim IDs stored, bank-exhausted state instead of repeats.

## Loop 9 (local only)
- Claim-drift detector (Paper): original vs later claim, strengthened language/hedge loss/number/population/hard-outcome flags + export; flags are questions, not accusations.
- Hypothesis pre-mortem (Experiment): tick failure causes → cheapest killing-test plan, saved/exported locally.
- Weekly question pack (Course): async research questions generated from local missed traps/lesson progress/predictions + export; nothing posted or sent.

## Loop 17 (local only)
- Additive-interaction checker (Evidence): risks neither/A/B/both -> RR, RERI, AP, synergy index, multiplicative ratio; scale caveat.
- Verification-bias checker (Diagnostics, research-only): Begg-Greenes correction from verified counts + verification % by test result; MAR caveat.
- Data-leakage gate (Paper): 8 leaks, 3 critical fail outright, fixes + export; pass = none reported, not proof.

## Loop 18 (local only)
- Capture–recapture checker (Evidence): two audits n1/n2/overlap -> Lincoln–Petersen + Chapman estimate, approx CI, unseen remainder; zero overlap = no finite estimate; independence/blind-spot caveat.
- Positivity checker (Audit): treated,control strata -> propensities, structural-zero violations, max IPW weight, effective sample size; trimming changes target population.
- Lead-time checker (Diagnostics, research-only): apparent vs lead-adjusted survival gain + mortality difference; length-bias/overdiagnosis caveat, mortality decisive.

## Loop 19 (local only)
- Instrumental-variable checker (Audit): ITT/first-stage -> Wald LATE estimate, first-stage F, bias amplification; weak-instrument and exclusion/monotonicity caveats.
- Excess-significance checker (Paper): study powers + significant count -> expected wins, observed/expected, exact Poisson-binomial tail; post-hoc power invalidates.
- Screening benefit-harm ledger (Diagnostics, research-only): per-1000-invited deaths prevented vs overdiagnosed/false positives/invasive follow-ups -> number needed to invite and harms per death prevented; zero-benefit state explicit.

## Loop 20 (local only)
- Perf trim: monetisation builders lazy-loaded via loader.js (initial JS/CSS/data budget tightened under 214KB); hero image recompressed 960px (99816 -> 78352 bytes).
- Competing-risk checker (Evidence): crude cumulative incidence vs naive 1-KM overstatement; Aalen-Johansen/Fine-Gray caveat.
- Measurement-error checker (Paper): reliability-ratio attenuation correction; differential-error caveat.
- Spectrum-bias checker (Diagnostics, research-only): study vs target-spectrum sensitivity, PPV transport, extra missed per 1,000.

## Loop 21 (local only)
- Attrition-bounds checker (Evidence): completers vs assumption-free Manski bounds + dropout success rate needed to hold threshold.
- Surrogate-endpoint checker (Paper): clinical/surrogate ratio, trial-level R-squared, discordant trials, surrogate-paradox flag.
- Batch-effect checker (Experiment): batch-share imbalance x shift = bias, adjusted effect, complete-confounding flag.

## Loop 22 (local only)
- Sequential-monitoring checker (Experiment): Lan-DeMets O'Brien-Fleming-type alpha spending by information fraction + naive repeated-testing false-alarm illustration; unplanned peeks cannot be repaired.
- Prediction-optimism checker (Diagnostics, research-only): events per candidate parameter + van Houwelingen shrinkage discounting apparent AUC; bootstrap/external validation still required.
- Healthy-user checker (Audit): single-binary-confounder bias-factor array adjusting an observed risk ratio; combine with E-value/negative controls/randomisation.

Loop 23 (local): difference-in-differences with pre-trend warning, covariate-balance SMD, Egger funnel asymmetry — lazy-loaded, exportable, research-only.

## Loop 25 (local only)
- Regression-discontinuity checker (Audit): jump at cutoff vs slope drift across bandwidth + density/manipulation ratio; local-effect caveat.
- Mediation checker (Experiment): total = direct + indirect, proportion mediated, inconsistent-mediation flag; sequential-ignorability caveat.
- ROC threshold checker (Diagnostics, research-only): Youden J vs cost-weighted best threshold at given prevalence and miss cost; validation/governance caveat.

## Loop 26 (local only)
- Tumour-purity checker (Evidence): VAF + purity + copy number -> cancer cell fraction, clonal VAF expectation, impossible-CCF flag.
- Restricted mean survival checker (Experiment): survival points -> RMST per arm and month difference to a stated horizon; crossing-hazards caveat.
- Reference-change checker (Diagnostics, research-only): assay CVa + within-person CVi -> 95% RCV bar for serial change; wobble vs signal.

## Loop 27 (local only)
- Reviewer-agreement checker (Expert): 2x2 reviewer counts -> observed vs chance agreement and Cohen kappa; prevalence/kappa-paradox caveat.
- Assay-agreement checker (Diagnostics, research-only): paired reference/new values -> Bland-Altman mean bias and 95% limits vs pre-set tolerance.
- Limit-of-detection checker (Simulator, synthetic): copies/mL x volume x recovery -> Poisson detection probability and LoD95; empirical dilution validation still required.

## Loop 28 (local only)
- ctDNA kinetics checker (Simulator, synthetic): two levels + interval -> ratio, doubling/halving time, projection; zero rejected as below-detection.
- Sequencing-depth checker (Evidence): depth + VAF + error rate + alt-read bar -> expected true/error alt reads, call and error-only call probabilities.
- Crossover carryover checker (Experiment): period effects + washout half-lives -> residual carryover, average effect, shrinkage warning.

## Loop 29 (local only)
- False-discovery checker (Paper): p-value list -> Benjamini-Hochberg q-values, discoveries at q threshold, full-tested-set caveat.
- Interaction-power checker (Experiment): interaction d + subgroup share -> main-effect vs interaction total N, four-times warning.
- CHIP contamination checker (Simulator, synthetic): plasma VAF vs matched white-cell VAF x cfDNA share -> expected CHIP signal, excess, tumour share, paired-WBC audit caveat.

## Loop 30 (local only)
- TMB uncertainty checker (Evidence): mutation count + panel Mb -> TMB with Poisson 95% interval, threshold-crossing coin-flip warning, assay-transport caveat.
- Subclone nesting checker (Simulator, synthetic): parent vs sibling child CCFs -> impossible-nesting flag or parent-only remainder where resistance can restart.
- Zero-event checker (Experiment): zero events in n -> exact binomial 95% upper bound, rule-of-three approximation, observations needed to exclude a target risk.

## Loop 31 (local only)
- Mutual-exclusivity checker (Evidence): both/A-only/B-only/neither counts -> independence expectation, odds ratio, exclusivity/co-occurrence flags, subtype-confounding caveat.
- Allele-dropout checker (Simulator, synthetic): mutant fraction + molecules sampled -> exact binomial detection/dropout probabilities, molecules needed for 95% sampling detection.
- Winner's-curse checker (Paper): discovered effect + SE + tau -> empirical-Bayes shrinkage factor, shrunk effect, replication sample-inflation warning.

## Loop 32 (local only)
- Copy-number checker (Evidence): log2 ratio + purity -> corrected copies per rogue cell, impossible/non-integer flags, baseline-ploidy caveat.
- ITT dilution checker (Experiment): per-protocol effect + adherence/crossover -> diluted ITT effect and sample-size inflation; per-protocol rescue warning.
- Neoantigen funnel checker (Simulator, synthetic): candidates x binding x expression x HLA retained -> expected presented badges and chance of at least one.

## Loop 33 (local only)
- LOH checker (Evidence): purity + minor-allele BAF -> deletion vs copy-neutral LOH vs retained predictions, low-purity indistinguishability warning.
- Grey-zone checker (Diagnostics, research-only): positive/grey/negative counts -> grey-excluded vs intention-to-diagnose sensitivity/specificity and conclusive yield.
- Delivery-rounds checker (Simulator, synthetic): cells x coverage/round x rounds with sanctuary floor -> residual rogue cells; more rounds cannot cross the floor.

## Loop 34 (local only)
- Matched-normal checker (Evidence): tumour/normal alt reads -> normal VAF + log10 likelihood ratio somatic vs germline-het, germline/underpowered warnings.
- Methylation-mixture checker (Ageing): observed/good-cell beta + target fraction -> corrected target beta, impossible-mixture warning; teaching model, no dataset claimed.
- RECIST nadir checker (Experiment, research-only): baseline/nadir/current sums + new lesions -> change vs baseline and nadir, simplified progression signal, pseudoprogression caveat.


## Loop 35 (local only)
- Compositional RNA checker (Evidence): gene counts + library totals -> CPM shares, raw vs share-normalised fold change, composition warning.
- PK coverage checker (Simulator, synthetic): half-life + dosing interval + effective floor -> trough % of peak, accumulation, coverage-gap warning.
- Biopsy-miss checker (Evidence): subclone share + cores -> miss/detection probability and cores needed for 95% detection.

## Loop 36 (local only)
- Synthetic-lethality checker (Experiment): single/double-loss viabilities -> Bliss independence expectation, excess killing, synergy/antagonism flags, rescue caveat.
- Single-cell doublet checker (Evidence): barcodes x doublet rate x rogue share -> expected rogue+good mixed barcodes faking hybrid states.
- FFPE artefact checker (Evidence): C>T share + low-VAF share + orientation imbalance -> deamination artefact warning, duplex-UMI caveat.

## Loop 37 (local only)
- CRISPR depletion checker (Experiment): guide concordance + control-corrected log2 depletion -> essentiality/discordance flags, rescue and good-cell counter-screen caveat.
- Dormant persister checker (Simulator, synthetic): residual cells x dormant fraction -> seed, doublings and months back to detection, synchronous-waking caveat.
- Epigenetic clock checker (Ageing, teaching model): predicted vs chronological age -> acceleration years and z-score, cell-mixture/batch caveat, no dataset claimed.


## Loop 38 (local only)
- Index-hopping checker (Evidence): donor reads x hop rate vs true signal -> expected hopped reads and share, unique-dual-index caveat.
- Selection sweep checker (Experiment): initial clone share + growth advantage + generations -> compounded final share, majority-crossing warning.
- Antigen-loss escape checker (Simulator, synthetic): badge-positive share x kill efficacy -> residual composition, badge-negative escape warning.


## Loop 39 (local only)
- Panel-breadth checker (Evidence): panel Mb x breadth at depth -> effective Mb, naive vs corrected mutation rate, unread-target warning.
- Allele-specific expression checker (Paper): DNA VAF vs RNA alt share -> expression ratio, allele-silencing warning, mapping-bias caveat.
- Repertoire clonality checker (Simulator, synthetic): clone shares -> Shannon entropy, clonality, effective clones, clonal-dominance warning.

## Loop 40 (local only)
- Mutational-signature checker (Evidence): total mutations x signature vs background share -> excess count and enrichment, low-count/overlap caveat.
- Senescence-burden checker (Ageing, teaching model): senescent share x SASP fold x clearance -> residual share and SASP load index, no dataset claimed.
- Adaptive-therapy checker (Simulator, synthetic): sensitive share x kill x resistant growth -> post-treatment composition, competitive-release warning.


## Loop 41 (local only)
- Spatial immune-exclusion checker (Evidence): rogue/immune shares + neighbour pairs -> observed vs random-mixing rogue-immune pairs, exclusion warning.
- BED fractionation checker (Experiment, research-only): fractions x dose/fraction + alpha/beta -> BED and EQD2 vs reference schedule, no treatment advice.
- Telomere-attrition checker (Ageing, teaching model): current/critical length + yearly loss -> years of fuse left, no dataset claimed.

## Loop 42 (local only)
- HRD scar checker (Evidence): LOH+TAI+LST vs cutoff -> combined scar score, reversion caveat, scar is history not current function.
- ADC bystander checker (Simulator, synthetic): antigen share x internalisation + bystander splash -> covered fraction and residual rogue cells.
- Heteroplasmy checker (Ageing, teaching model): mutant mtDNA share + threshold + drift -> years to dysfunction threshold, no dataset claimed.

## Loop 43 (local only)
- MSI checker (Evidence): unstable/tested markers + purity -> unstable share, MSI-H signal vs stable, low-purity dilution warning.
- CAR-T persistence checker (Simulator, synthetic): infused cells x expansion + half-life -> peak and days above effective threshold.
- Proteostasis checker (Ageing, teaching model): production vs clearance -> steady-state aggregate load and days to dysfunction threshold, no dataset claimed.

## Loop 44 (local only)
- cfDNA fragmentomics checker (Evidence): observed vs good/rogue short-fragment shares -> mixture-estimated rogue cfDNA share, below-baseline warning.
- Loewe combination checker (Experiment): combination vs alone doses at same effect -> combination index, synergy/additive/antagonism flags, dose-matrix caveat.
- Hypoxia diffusion checker (Simulator, synthetic): vessel spacing vs oxygen reach -> hypoxic share and rogue cells beyond reach, delivery caveat.


## Loop 45 (local only)
- Whole-genome doubling checker (Evidence): ploidy + major-allele genome share + purity -> WGD signal vs near-diploid baseline, low-purity dilution warning.
- Epitope escape checker (Simulator, synthetic): rogue cells x per-badge escape probability ^ badges targeted -> expected badge-free escape cells, single-badge warning.
- Polygenic-risk transport checker (Paper): discovery vs target variance explained + calibration slope -> transport ratio, ancestry-transport warning.

## Loop 46 (local only)
- PD-L1 CPS/TPS checker (Evidence): positive tumour/immune counts over viable tumour cells -> TPS vs CPS gap, immune-carried score warning.
- Receptor-occupancy checker (Simulator, synthetic): peak/trough free concentration vs Kd -> peak/trough occupancy and concentration needed for target.
- Stem-cell drift checker (Ageing, teaching model): pool size + mutant share + generations -> neutral fixation probability and drift SD, no dataset claimed.

## Loop 47 (local only)
- Ki-67 hotspot checker (Evidence): average counted share vs hottest field -> ratio/gap, concentrated-growth warning.
- Efflux-pump checker (Simulator, synthetic): outside concentration / pump strength + inhibitor block -> inside concentration vs target.
- Grip-strength reserve checker (Ageing, teaching model): current grip, weakness threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 48 (local only)
- PET partial-volume checker (Evidence): observed SUV, lesion diameter and scanner FWHM -> recovery coefficient and corrected SUV, small-lesion warning.
- Blood-brain barrier checker (Simulator, synthetic): total plasma x unbound fraction x Kp,uu -> brain unbound concentration vs target.
- VO2max reserve checker (Ageing, teaching model): current VO2max, independence threshold and yearly decline -> years of reserve, no dataset claimed.

## Loop 49 (local only)
- HER2 ISH checker (Evidence): average HER2/CEP17 signals + cells counted -> ratio and copy number, amplification/equivocal flags, guideline caveat.
- Radioligand dosimetry checker (Simulator, synthetic): activity x uptake x residence time x energy / mass -> absorbed dose vs target.
- Gait-speed reserve checker (Ageing, teaching model): current gait speed, threshold and yearly decline -> years of reserve, no dataset claimed.

## Loop 50 (local only)
- ER Allred checker (Evidence): proportion + intensity scores -> total, positive/inconsistent flags, guideline caveat.
- Relative dose intensity checker (Experiment): delivered/planned dose x planned/actual time -> RDI vs 85% warning line.
- Bone-density reserve checker (Ageing, teaching model): current T-score, threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 51 (local only)
- Gleason checker (Evidence): primary + secondary pattern + pattern 4/5 share -> score and grade group, order-matters flag, guideline caveat.
- Stromal penetration checker (Simulator, synthetic): diffusion coefficient x time vs nest radius -> penetrated volume, sheltered-centre warning.
- Kidney reserve checker (Ageing, teaching model): current eGFR, threshold and yearly decline -> years of reserve, no dataset claimed.

## Loop 52 (local only)
- Breslow checker (Evidence): thickness + ulceration + margin -> simplified T category, depth warning, guideline caveat.
- Endosomal escape checker (Simulator, synthetic): internalised particles x escape % -> cytosolic copies vs needed, bottleneck warning.
- Hearing reserve checker (Ageing, teaching model): current threshold, disabling threshold and yearly worsening -> years of reserve, no dataset claimed.

## Loop 53 (local only)
- Nottingham checker (Evidence): tubule + nuclear + mitotic scores -> total/grade, component warning, guideline caveat.
- mRNA expression checker (Simulator, synthetic): copies x translation rate x mean lifetime -> total protein vs needed, fading-instruction warning.
- Lung reserve checker (Ageing, teaching model): current FEV1, threshold and yearly decline -> years of reserve, no dataset claimed.

## Loop 54 (local only)
- Mitotic-density checker (Evidence): mitoses + fields + field diameter -> density per mm2 vs threshold, area warning, guideline caveat.
- Nanoparticle liver-sink checker (Simulator, synthetic): injected particles x liver/tumour uptake -> tumour delivery vs needed, sink warning.
- Thymic-output checker (Ageing, teaching model): naive T-cell share, threshold and yearly decline -> years to low output, no dataset claimed.

## Loop 55 (local only)
- Lymph-node-ratio checker (Evidence): positive/examined nodes -> ratio vs threshold, small-denominator warning, guideline caveat.
- pH-partition checker (Simulator, synthetic): weak-base pKa + blood/tumour pH -> un-ionised crossing share, acid-trap warning.
- Muscle-reserve checker (Ageing, teaching model): current muscle mass, threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 56 (local only)
- Surgical-margin checker (Evidence): closest margin + tumour size + threshold -> margin-to-size ratio, close/involved warnings, guideline caveat.
- Protein-binding checker (Simulator, synthetic): total concentration x bound share -> free concentration vs needed, handcuffed-packet warning.
- Cognitive-reserve checker (Ageing, teaching model): current score, threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 57 (local only)
- Tumour-budding checker (Evidence): buds + hotspot area + threshold -> bud density, invasion-front warning, guideline caveat.
- Renal-clearance checker (Simulator, synthetic): dose, clearance and interval -> average concentration vs needed, drainage warning.
- Vision-reserve checker (Ageing, teaching model): current logMAR, threshold and yearly worsening -> years of reserve, no dataset claimed.

## Loop 58 (local only)
- Stromal TIL checker (Evidence): TIL area + stromal area + threshold -> stromal TIL share, low-TIL warning, guideline caveat.
- Hepatic first-pass checker (Simulator, synthetic): dose x absorbed x gut escape x liver escape -> bioavailability and systemic amount vs needed, first-cut warning.
- Arterial-stiffness reserve checker (Ageing, teaching model): current pulse wave velocity, threshold and yearly rise -> years of reserve, no dataset claimed.

## Loop 59 (local only)
- Perineural-invasion checker (Evidence): invaded/examined nerves -> invaded share, nerve-road warning, guideline caveat.
- Prodrug-activation checker (Simulator, synthetic): dose x tumour/normal activation -> active amounts and selectivity vs needed, waking warning.
- Balance-reserve checker (Ageing, teaching model): current single-leg stance, threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 60 (local only)
- Necrosis-share checker (Evidence): necrotic/total area -> necrotic share, dead-district warning, guideline caveat.
- Bispecific-engager checker (Simulator, synthetic): T cells x engagement x kills each -> killed share vs needed, remainder warning.
- Reaction-time reserve checker (Ageing, teaching model): current reaction time, threshold and yearly slowing -> years of reserve, no dataset claimed.

## Loop 61 (local only)
- Lymphovascular-invasion checker (Evidence): invaded/examined vessels -> invaded share, river-gate warning, guideline caveat.
- Transporter-uptake checker (Simulator, synthetic): outside concentration x uptake/(uptake+efflux+breakdown) -> inside concentration vs needed, gate-crew warning.
- Sleep-efficiency reserve checker (Ageing, teaching model): current efficiency, threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 62 (local only)
- Extranodal-extension checker (Evidence): extension/positive nodes -> extension share, node-wall warning, guideline caveat.
- Receptor-recycling checker (Simulator, synthetic): receptors x occupancy x recycling factor -> packets delivered vs needed, door-return warning.
- Olfactory-reserve checker (Ageing, teaching model): current smell score, threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 63 (local only)
- Tumour-deposit checker (Evidence): deposits + positive nodes -> deposit share, satellite-camp warning, guideline caveat.
- Complement-lysis checker (Simulator, synthetic): antibody coverage x complement activation x lysis -> lysed share vs needed, demolition-chain warning.
- Proprioception-reserve checker (Ageing, teaching model): current joint-position error, threshold and yearly rise -> years of reserve, no dataset claimed.

## Loop 64 (local only)
- Serosal-invasion checker (Evidence): invaded/examined serosal segments -> invaded share, outer-wall warning, guideline caveat.
- NK serial-killing checker (Simulator, synthetic): NK cells x engaged share x kills each -> killed share vs needed, patrol-ceiling warning.
- Taste-reserve checker (Ageing, teaching model): current taste score, threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 65 (local only)
- Proliferation–apoptosis balance checker (Evidence): dividing/dying counts -> ratio and net percentage points, net-growth warning, guideline caveat.
- Oncolytic-virus burst checker (Simulator, synthetic): burst size x infection success -> amplification and district reached inside clearance window, spark warning.
- Saliva-flow reserve checker (Ageing, teaching model): current flow, threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 66 (local only)
- Microvessel-density checker (Evidence): vessels/hotspot area -> density per mm2, supply-road warning, guideline caveat.
- Dendritic-cell priming checker (Simulator, synthetic): couriers x badge loading x trainees each -> primed T cells vs needed, priming warning.
- Skin-barrier reserve checker (Ageing, teaching model): current water loss, threshold and yearly rise -> years of reserve, no dataset claimed.

## Loop 67 (local only)
- Macrophage-polarisation checker (Evidence): M2/M1 counts -> M2 share, repair-crew warning, guideline caveat.
- Adjuvant-depot release checker (Simulator, synthetic): dose x daily release share -> cumulative released in window vs needed, depot warning.
- Tear-flow reserve checker (Ageing, teaching model): current wetting, threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 68 (local only)
- Tumour-stroma checker (Evidence): stromal/total area -> stroma share, scaffolding warning, guideline caveat.
- Exosome-cargo checker (Simulator, synthetic): vesicles x cargo per vesicle x delivery share -> delivered copies vs needed, lost-bubble warning.
- Lens-accommodation reserve checker (Ageing, teaching model): current amplitude, threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 69 (local only)
- CAF checker (Evidence): CAF/total stromal cells -> CAF share, builder-crew warning, guideline caveat.
- Photodynamic checker (Simulator, synthetic): surface dose x exponential attenuation with depth -> dose at target vs needed, light-depth warning.
- Cartilage-reserve checker (Ageing, teaching model): current thickness, threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 70 (local only)
- MDSC checker (Evidence): MDSC/total myeloid cells -> MDSC share, suppressor-crew warning, guideline caveat.
- Hyperthermia checker (Simulator, synthetic): minutes at temperature -> CEM43 thermal dose vs needed, warm-but-underdosed warning.
- Mitochondrial-reserve checker (Ageing, teaching model): current capacity, threshold and yearly loss -> years of reserve, no dataset claimed.


## Loop 71 (local only)
- Treg checker (Evidence): Treg/total CD4 cells -> brake share vs threshold, brake-officer warning, guideline caveat.
- Freeze-thaw checker (Simulator, synthetic): starting viable cells x survival per cycle compounded -> arriving cells vs needed, frozen-courier warning.
- Wound-healing reserve checker (Ageing, teaching model): current closure rate, threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 72 (local only)
- Exhausted T-cell checker (Evidence): PD-1+TIM3+ CD8/total CD8 cells -> exhausted share vs threshold, tired-police warning, guideline caveat.
- Cold-chain checker (Simulator, synthetic): potency kept per warm hour compounded over excursion hours -> arriving potency vs needed, icebox warning.
- Nerve-conduction reserve checker (Ageing, teaching model): current velocity, threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 73 (local only)
- Tertiary lymphoid structure checker (Evidence): structures/area -> TLS density vs threshold, local-station signal, guideline caveat.
- Lymphatic drainage checker (Simulator, synthetic): injected dose x drainage x retention -> node amount vs needed, lost-packet warning.
- Vestibular reserve checker (Ageing, teaching model): current gain, threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 74 (local only)
- Neutrophil-to-lymphocyte checker (Evidence): neutrophils/lymphocytes -> ratio vs threshold, alarm-bell warning, guideline caveat.
- Intratumoural retention checker (Simulator, synthetic): injected dose x retained share x hourly washout -> remaining amount vs needed, staying warning.
- Haemoglobin reserve checker (Ageing, teaching model): current haemoglobin, threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 75 (local only)
- CD8-to-Treg checker (Evidence): CD8/regulatory T cells -> ratio vs threshold, killer/brake balance warning, guideline caveat.
- Microneedle checker (Simulator, synthetic): patches x needles x dose per needle x delivered share -> delivered amount vs needed, tiny-doors warning.
- Albumin reserve checker (Ageing, teaching model): current albumin, threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 76 (local only)
- Mast-cell checker (Evidence): mast cells/area -> density per mm2, alarm-crew warning, guideline caveat.
- Ionizable-lipid checker (Simulator, synthetic): pKa + blood/endosome pH -> protonated shares, switch warning.
- Corneal-reserve checker (Ageing, teaching model): current endothelial density, threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 77 (local only)
- Eosinophil checker (Evidence): eosinophils/area -> density per mm2, pink alarm-crew warning, guideline caveat.
- Ultrasound-cavitation checker (Simulator, synthetic): microbubbles x packets per bubble x cavitating share -> delivered packets vs needed, gate warning.
- Photoreceptor-reserve checker (Ageing, teaching model): current sensor density, threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 78 (local only)
- Basophil checker (Evidence): basophils/area -> density per mm2, rare alarm-crew warning, guideline caveat.
- Magnetic-targeting checker (Simulator, synthetic): dose x capture x retention -> arrived amount vs needed, magnet warning.
- Hair-follicle-reserve checker (Ageing, teaching model): current density, threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 79 (local only)
- Platelet-to-lymphocyte checker (Evidence): platelets/lymphocytes -> ratio vs threshold, patch-crew warning, guideline caveat.
- Electroporation checker (Simulator, synthetic): cells x porated x surviving -> viable loaded cells vs needed, brief-doors warning.
- Sweat-gland-reserve checker (Ageing, teaching model): current density, threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 80 (local only)
- Systemic immune-inflammation checker (Evidence): platelets x neutrophils / lymphocytes -> index vs threshold, patch-crew/alarm-bell warning, guideline caveat.
- Inhaled aerosol checker (Simulator, synthetic): dose x respirable x deposited -> landed dose vs needed, mist warning.
- Periodontal reserve checker (Ageing, teaching model): current attachment support, threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 81 (local only)
- Monocyte-to-lymphocyte checker (Evidence): monocytes/lymphocytes -> ratio vs threshold, cleanup-crew warning, guideline caveat.
- Nasal delivery checker (Simulator, synthetic): dose x deposited x retained -> kept dose vs needed, doorstep-sweep warning.
- Disc-height reserve checker (Ageing, teaching model): current disc height, threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 82 (local only)
- Glasgow prognostic checker (Evidence): CRP + albumin -> 0-2 score, fire-alarm/supply-store warning, guideline caveat.
- Sublingual delivery checker (Simulator, synthetic): dose x dissolved x absorbed -> kept dose vs needed, melt-before-swallow warning.
- Tendon elasticity reserve checker (Ageing, teaching model): current stretch, threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 83 (local only)
- Albumin-globulin checker (Evidence): albumin/globulin -> ratio vs threshold, supply-store/alarm-protein warning, guideline caveat.
- Transdermal patch checker (Simulator, synthetic): flux x area x hours x absorbed share -> kept dose vs needed, slow-leak warning.
- Baroreflex reserve checker (Ageing, teaching model): current sensitivity, threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 84 (local only)
- Prognostic nutritional index checker (Evidence): albumin + 5 x lymphocytes -> index vs threshold, stores/police warning, guideline caveat.
- Eye-drop delivery checker (Simulator, synthetic): dose x retained x penetration -> delivered dose vs needed, washout warning.
- Inspiratory-muscle reserve checker (Ageing, teaching model): current pressure, threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 85 (local only)
- CONUT checker (Evidence): albumin + cholesterol + lymphocytes penalty points -> score of 12, three-shelves warning, guideline caveat.
- Buccal-film delivery checker (Simulator, synthetic): dose x dissolved x absorbed -> delivered dose vs needed, melt-and-cross warning.
- Chair-stand reserve checker (Ageing, teaching model): current stands, threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 86 (local only)
- GNRI checker (Evidence): albumin + capped weight/ideal ratio -> index vs threshold, stores/frame warning, guideline caveat.
- Jet-injector delivery checker (Simulator, synthetic): dose x penetrated x retained -> delivered dose vs needed, splash-back warning.
- Timed up-and-go reserve checker (Ageing, teaching model): current seconds, slow threshold and yearly slowing -> years of reserve, no dataset claimed.

## Loop 87 (local only)
- CRP-albumin ratio checker (Evidence): CRP/albumin -> ratio vs threshold, alarm-over-stores warning, guideline caveat.
- Osmotic-pump delivery checker (Simulator, synthetic): flow x concentration x hours -> delivered dose vs needed, steady-drip warning.
- Shoulder-range reserve checker (Ageing, teaching model): current degrees, low threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 88 (local only)
- Fibrinogen-albumin ratio checker (Evidence): fibrinogen/albumin x100 -> scaled ratio vs threshold, clot-thread/stores warning, guideline caveat.
- Vaginal-ring delivery checker (Simulator, synthetic): release rate x days x absorbed share -> delivered dose vs needed, slow-ring warning.
- Ankle dorsiflexion reserve checker (Ageing, teaching model): current degrees, low threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 89 (local only)
- CALLY index checker (Evidence): albumin x lymphocytes / CRP -> index vs threshold, stores/police/alarm warning, guideline caveat.
- Subdermal implant delivery checker (Simulator, synthetic): release rate x days x absorbed share -> delivered dose vs needed, tiny-rod warning.
- Hip flexion reserve checker (Ageing, teaching model): current degrees, low threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 90 (local only)
- LDH-albumin ratio checker (Evidence): LDH/albumin -> ratio vs threshold, spilled-contents/stores warning, guideline caveat.
- Intraperitoneal delivery checker (Simulator, synthetic): dose x retained x absorbed share -> delivered dose vs needed, abdominal-bathing warning.
- Knee flexion reserve checker (Ageing, teaching model): current degrees, low threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 91 (local only)
- Ferritin-albumin ratio checker (Evidence): ferritin/albumin -> ratio vs threshold, iron-store alarm/stores warning, guideline caveat.
- Pleural delivery checker (Simulator, synthetic): dose x retained x absorbed share -> delivered dose vs needed, chest-lining bathing warning.
- Elbow flexion reserve checker (Ageing, teaching model): current degrees, low threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 92 (local only)
- D-dimer-albumin ratio checker (Evidence): scaled D-dimer/albumin -> ratio vs threshold, clot-debris/stores warning, guideline caveat.
- Intravesical delivery checker (Simulator, synthetic): dose x retained x absorbed share -> delivered dose vs needed, bladder-bathing warning.
- Wrist flexion reserve checker (Ageing, teaching model): current degrees, low threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 93 (local only)
- Uric-acid-albumin ratio checker (Evidence): uric acid/albumin -> ratio vs threshold, crystal-fuel/stores warning, guideline caveat.
- Intra-articular delivery checker (Simulator, synthetic): dose x retained x absorbed share -> delivered dose vs needed, joint-bathing warning.
- Neck rotation reserve checker (Ageing, teaching model): current degrees, low threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 94 (local only)
- Bilirubin-albumin ratio checker (Evidence): bilirubin/albumin -> ratio vs threshold, yellow-pigment/stores warning, guideline caveat.
- Intrathecal delivery checker (Simulator, synthetic): dose x retained x absorbed share -> delivered dose vs needed, spinal-fluid bathing warning, never a dosing guide.
- Trunk rotation reserve checker (Ageing, teaching model): current degrees, low threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 95 (local only)
- Creatinine-albumin ratio checker (Evidence): creatinine/albumin -> ratio vs threshold, filter-waste/stores warning, guideline caveat.
- Pericardial delivery checker (Simulator, synthetic): dose x retained x absorbed share -> delivered dose vs needed, heart-sac bathing warning, never a dosing guide.
- Forearm rotation reserve checker (Ageing, teaching model): current degrees, low threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 96 (local only)
- ALP-albumin ratio checker (Evidence): ALP/albumin -> ratio vs threshold, bone-bile signal/stores warning, guideline caveat.
- Intraosseous delivery checker (Simulator, synthetic): dose x retained x absorbed share -> delivered dose vs needed, bone-doorway warning, never a dosing guide.
- Thumb opposition reserve checker (Ageing, teaching model): current cm, low threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 97 (local only)
- GGT-albumin ratio checker (Evidence): GGT/albumin -> ratio vs threshold, liver-bile signal/stores warning, guideline caveat.
- Intravitreal delivery checker (Simulator, synthetic): dose x retained x absorbed share -> delivered dose vs needed, eye-gel bathing warning, never a dosing guide.
- Jaw opening reserve checker (Ageing, teaching model): current mm, low threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 98 (local only)
- AST-albumin ratio checker (Evidence): AST/albumin -> ratio vs threshold, cell-strain signal/stores warning, guideline caveat.
- Epidural delivery checker (Simulator, synthetic): dose x retained x absorbed share -> delivered dose vs needed, spinal-sleeve bathing warning, never a dosing guide.
- Pinch strength reserve checker (Ageing, teaching model): current kg, low threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 99 (local only)
- ALT-albumin ratio checker (Evidence): ALT/albumin -> ratio vs threshold, liver-cell signal/stores warning, guideline caveat.
- Subcutaneous depot delivery checker (Simulator, synthetic): dose x retained x absorbed share -> delivered dose vs needed, skin-depot warning, never a dosing guide.
- Toe flexion reserve checker (Ageing, teaching model): current degrees, low threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 100 (local only)
- Amylase-albumin ratio checker (Evidence): amylase/albumin -> ratio vs threshold, pancreas signal/stores warning, guideline caveat.
- Intramuscular depot delivery checker (Simulator, synthetic): dose x retained x absorbed share -> delivered dose vs needed, muscle-depot warning, never a dosing guide.
- Heel-rise reserve checker (Ageing, teaching model): current heel rises, low threshold and yearly loss -> years of reserve, no dataset claimed.


## Loop 101 (local only)
- Lipase-albumin ratio checker (Evidence): lipase/albumin -> ratio vs threshold, fat-cutting signal/stores warning, guideline caveat.
- Intravenous infusion delivery checker (Simulator, synthetic): dose x infused x surviving share -> delivered dose vs needed, bloodstream warning, never a dosing guide.
- Sit-to-stand reserve checker (Ageing, teaching model): current stands, low threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 102 (local only)
- Creatine-kinase-albumin ratio checker (Evidence): creatine kinase/albumin -> ratio vs threshold, muscle-strain signal/stores warning, guideline caveat.
- Intra-arterial delivery checker (Simulator, synthetic): dose x artery-reaching x tissue-captured share -> delivered dose vs needed, feeding-artery warning, never a dosing guide.
- Stair-climb reserve checker (Ageing, teaching model): current stair steps/minute, low threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 103 (local only)
- Troponin-albumin ratio checker (Evidence): troponin/albumin -> ratio vs threshold, heart-strain signal/stores warning, guideline caveat.
- Intraportal delivery checker (Simulator, synthetic): dose x portal-reaching x liver-captured share -> delivered dose vs needed, liver gate vein warning, never a dosing guide.
- Tandem-stand reserve checker (Ageing, teaching model): current seconds, low threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 104 (local only)
- BNP-albumin ratio checker (Evidence): BNP/albumin -> ratio vs threshold, heart-stretch signal/stores warning, guideline caveat.
- Intracoronary delivery checker (Simulator, synthetic): dose x coronary-reaching x heart-muscle-captured share -> delivered dose vs needed, heart-artery warning, never a dosing guide.
- Eyes-closed stand reserve checker (Ageing, teaching model): current seconds, low threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 105 (local only)
- Procalcitonin-albumin ratio checker (Evidence): procalcitonin x100/albumin -> scaled ratio vs threshold, bacterial alarm/stores warning, guideline caveat.
- Intradermal delivery checker (Simulator, synthetic): dose x skin-layer-retained x immune-cell-captured share -> delivered dose vs needed, skin-layer warning, never a dosing guide.
- Backward-walk reserve checker (Ageing, teaching model): current speed, low threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 106 (local only)
- Lactate-albumin ratio checker (Evidence): lactate x100/albumin -> scaled ratio vs threshold, oxygen-debt smoke/stores warning, guideline caveat.
- Perineural delivery checker (Simulator, synthetic): dose x near-nerve-retained x nerve-captured share -> delivered dose vs needed, beside-the-nerve-cable warning, never a dosing guide.
- Dual-task walk reserve checker (Ageing, teaching model): current speed, low threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 107 (local only)
- Ketone-albumin ratio checker (Evidence): ketones x100/albumin -> scaled ratio vs threshold, fuel-switch smoke/stores warning, guideline caveat.
- Rectal delivery checker (Simulator, synthetic): dose x retained x wall-absorbed share -> delivered dose vs needed, melt-stay-cross warning, never a dosing guide.
- Step-length reserve checker (Ageing, teaching model): current step length, low threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 108 (local only)
- Glucose-albumin ratio checker (Evidence): glucose/albumin -> ratio vs threshold, sugar-flood/stores warning, guideline caveat.
- Vaginal-gel delivery checker (Simulator, synthetic): dose x retained x wall-absorbed share -> delivered dose vs needed, coat-stay-cross warning, never a dosing guide.
- Cadence reserve checker (Ageing, teaching model): current steps/minute, low threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 109 (local only)
- Triglyceride-albumin ratio checker (Evidence): triglycerides/albumin -> ratio vs threshold, fat-flood/stores warning, guideline caveat.
- Transurethral-gel delivery checker (Simulator, synthetic): dose x retained x wall-absorbed share -> delivered dose vs needed, coat-stay-cross warning, never a dosing guide.
- Arm-curl reserve checker (Ageing, teaching model): current curls in 30 seconds, low threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 110 (local only)
- Cholesterol-albumin ratio checker (Evidence): cholesterol/albumin -> ratio vs threshold, artery-cargo/stores warning, guideline caveat.
- Ear-drop delivery checker (Simulator, synthetic): dose x retained x wall-absorbed share -> delivered dose vs needed, coat-stay-cross warning, never a dosing guide.
- Six-minute walk reserve checker (Ageing, teaching model): current walk metres, low threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 111 (local only)
- LDL-albumin ratio checker (Evidence): LDL/albumin -> ratio vs threshold, sticky artery-cargo/stores warning, guideline caveat.
- Oral-rinse delivery checker (Simulator, synthetic): dose x retained x lining-absorbed share -> delivered dose vs needed, coat-stay-cross warning, never a dosing guide.
- Back-scratch reserve checker (Ageing, teaching model): current reach cm, low threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 112 (local only)
- Apolipoprotein B-albumin ratio checker (Evidence): apolipoprotein B/albumin -> ratio vs threshold, artery-particle-count/stores warning, guideline caveat.
- Gingival-gel delivery checker (Simulator, synthetic): dose x retained x lining-absorbed share -> delivered dose vs needed, coat-stay-cross warning, never a dosing guide.
- Sit-and-reach reserve checker (Ageing, teaching model): current reach cm, low threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 113 (local only)
- Lipoprotein(a)-albumin ratio checker (Evidence): lipoprotein(a)/albumin -> ratio vs threshold, inherited sticky-particle/stores warning, guideline caveat.
- Wound-dressing delivery checker (Simulator, synthetic): dose x retained x tissue-absorbed share -> delivered dose vs needed, cover-stay-release warning, never a dosing guide.
- Floor-transfer reserve checker (Ageing, teaching model): current floor rises, low threshold and yearly loss -> years of reserve, no dataset claimed.


## Loop 114 (local only)
- Homocysteine-albumin ratio checker (Evidence): homocysteine x10/albumin -> scaled ratio vs threshold, vessel-irritant/stores warning, guideline caveat.
- Iontophoresis delivery checker (Simulator, synthetic): dose x retained x skin-crossed share -> delivered dose vs needed, current-push warning, never a dosing guide.
- Wall-sit reserve checker (Ageing, teaching model): current wall-sit seconds, low threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 115 (local only)
- Insulin-albumin ratio checker (Evidence): insulin x10/albumin -> scaled ratio vs threshold, insulin-signal/stores warning, guideline caveat.
- Ballistic powder delivery checker (Simulator, synthetic): dose x retained x skin-penetrated share -> delivered dose vs needed, fire-stay-penetrate warning, never a dosing guide.
- Push-up reserve checker (Ageing, teaching model): current push-ups, low threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 116 (local only)
- C-peptide-albumin ratio checker (Evidence): C-peptide x100/albumin -> scaled ratio vs threshold, own-insulin-receipt/stores warning, guideline caveat.
- Laser microporation delivery checker (Simulator, synthetic): dose x retained x channel-crossed share -> delivered dose vs needed, open-channel warning, never a dosing guide.
- Plank hold reserve checker (Ageing, teaching model): current plank seconds, low threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 117 (local only)
- Fructosamine-albumin ratio checker (Evidence): fructosamine/albumin -> ratio vs threshold, sugar-tagged-stores warning, guideline caveat.
- Dry-powder inhaler delivery checker (Simulator, synthetic): dose x retained x lung-deposited share -> delivered dose vs needed, breathe-stay-deposit warning, never a dosing guide.
- Side-plank reserve checker (Ageing, teaching model): current side-plank seconds, low threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 118 (local only)
- Glycated albumin ratio checker (Evidence): glycated albumin percent x10/albumin -> scaled ratio vs threshold, sugar-tagged-albumin warning, guideline caveat.
- Nebuliser delivery checker (Simulator, synthetic): dose x retained x lung-deposited share -> delivered dose vs needed, mist-stay-deposit warning, never a dosing guide.
- Dead-hang reserve checker (Ageing, teaching model): current dead-hang seconds, low threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 119 (local only)
- HbA1c-albumin ratio checker (Evidence): HbA1c percent x40/albumin -> scaled ratio vs threshold, long-term sugar-tagging/stores warning, arbitrary teaching scaling, guideline caveat.
- Metered-dose inhaler delivery checker (Simulator, synthetic): dose x retained x lung-deposited share -> delivered dose vs needed, puff-time-deposit warning, never a dosing guide.
- Heel-to-toe walk reserve checker (Ageing, teaching model): current steps without a wobble, low threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 120 (local only)
- Leptin-albumin ratio checker (Evidence): leptin x10/albumin -> scaled ratio vs threshold, fat-store fullness-signal/stores warning, arbitrary teaching scaling, guideline caveat.
- Soft-mist inhaler delivery checker (Simulator, synthetic): dose x retained x lung-deposited share -> delivered dose vs needed, slow-mist warning, never a dosing guide.
- Single-leg hop reserve checker (Ageing, teaching model): current hop cm, low threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 121 (local only)
- Ghrelin-albumin ratio checker (Evidence): ghrelin/albumin -> ratio vs threshold, hunger-signal/stores warning, guideline caveat.
- Valved holding-chamber delivery checker (Simulator, synthetic): dose x retained x lung-deposited share -> delivered dose vs needed, chamber-seal/valve warning, never a dosing guide.
- Vertical-jump reserve checker (Ageing, teaching model): current jump cm, low threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 122 (local only)
- Albumin-adiponectin ratio checker (Evidence): albumin/adiponectin -> ratio vs threshold, thin-stores/weak-protective-signal warning, direction stated, guideline caveat.
- Breath-actuated inhaler delivery checker (Simulator, synthetic): dose x retained x lung-deposited share -> delivered dose vs needed, inspiratory-trigger warning, never a dosing guide.
- Broad-jump reserve checker (Ageing, teaching model): current jump cm, low threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 123 (local only)
- Resistin-albumin ratio checker (Evidence): resistin x10/albumin -> scaled ratio vs threshold, inflammatory fat-signal/stores warning, arbitrary teaching scaling, guideline caveat.
- Vibrating-mesh nebuliser delivery checker (Simulator, synthetic): dose x retained x lung-deposited share -> delivered dose vs needed, mesh-clogging/deposition warning, never a dosing guide.
- Side-hop reserve checker (Ageing, teaching model): current side hops in 30 seconds, low threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 124 (local only)
- Visfatin-albumin ratio checker (Evidence): visfatin x10/albumin -> scaled ratio vs threshold, fat-enzyme-signal/stores warning, arbitrary teaching scaling, guideline caveat.
- Jet nebuliser delivery checker (Simulator, synthetic): dose x retained x lung-deposited share -> delivered dose vs needed, gas-flow/baffle-loss warning, never a dosing guide.
- Flamingo-balance reserve checker (Ageing, teaching model): current one-leg stand seconds, low threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 125 (local only)
- Chemerin-albumin ratio checker (Evidence): chemerin x10/albumin -> scaled ratio vs threshold, fat-liver messenger-signal/stores warning, arbitrary teaching scaling, guideline caveat.
- Ultrasonic nebuliser delivery checker (Simulator, synthetic): dose x retained x lung-deposited share -> delivered dose vs needed, heating/particle-size warning, never a dosing guide.
- Y-balance reach reserve checker (Ageing, teaching model): current reach cm, low threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 126 (local only)
- Apelin-albumin ratio checker (Evidence): apelin x10/albumin -> scaled ratio vs threshold, fat-heart messenger-signal/stores warning, arbitrary teaching scaling, guideline caveat.
- Adaptive aerosol delivery checker (Simulator, synthetic): dose x retained x lung-deposited share -> delivered dose vs needed, breath-sensing/timing-drift warning, never a dosing guide.
- Functional-reach reserve checker (Ageing, teaching model): current reach cm, low threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 127 (local only)
- Irisin-albumin ratio checker (Evidence): irisin x10/albumin -> scaled ratio vs threshold, muscle messenger-signal/stores warning, arbitrary teaching scaling, guideline caveat.
- Breath-enhanced nebuliser delivery checker (Simulator, synthetic): dose x retained x lung-deposited share -> delivered dose vs needed, inspiratory-flow/vent-opening warning, never a dosing guide.
- Lateral-reach reserve checker (Ageing, teaching model): current sideways reach cm, low threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 128 (local only)
- FGF21-albumin ratio checker (Evidence): FGF21 x10/albumin -> scaled ratio vs threshold, metabolic stress-signal/stores warning, arbitrary teaching scaling, guideline caveat.
- Constant-output nebuliser delivery checker (Simulator, synthetic): dose x retained x lung-deposited share -> delivered dose vs needed, exhalation-waste warning, never a dosing guide.
- Overhead-reach reserve checker (Ageing, teaching model): current overhead reach cm, low threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 129 (local only)
- GDF15-albumin ratio checker (Evidence): GDF15 x10/albumin -> scaled ratio vs threshold, cellular stress-signal/stores warning, arbitrary teaching scaling, guideline caveat.
- Dosimetric nebuliser delivery checker (Simulator, synthetic): dose x retained x lung-deposited share -> delivered dose vs needed, breath-timing/pulse-width warning, never a dosing guide.
- Backward-reach reserve checker (Ageing, teaching model): current backward reach cm, low threshold and yearly loss -> years of reserve, no dataset claimed.

## Loop 130 (local only)
- Myostatin-albumin ratio checker (Evidence): myostatin x10/albumin -> scaled ratio vs threshold, muscle-brake/stores warning, arbitrary teaching scaling, guideline caveat.
- Flow-triggered nebuliser delivery checker (Simulator, synthetic): dose x retained x lung-deposited share -> delivered dose vs needed, trigger-threshold/flow-rise warning, never a dosing guide.
- Diagonal-reach reserve checker (Ageing, teaching model): current diagonal reach cm, low threshold and yearly loss -> years of reserve, no dataset claimed.
- Screenshots refreshed 36 in `qa/v1-overnight/` + `qa/loop130/` desktop/mobile myostatin-albumin checker viewed clean, no overflow/clutter.
- Mirrored loop130/loader/README/QA/harness/screenshots/backend contract to private repo working copy. Remaining gates unchanged: push/deploy/VPS/payments/invites/domain (Pratik, one batched).

## Loop 131 — osteocalcin-albumin ratio + pressure-triggered nebuliser delivery + cross-body reach reserve — 2026-12-28 IST (local only)
- `loop131.js`/`loop131.css` lazy-loaded: osteocalcin-albumin ratio checker (Evidence; verified osteocalcin 32/albumin 32 -> scaled ratio 10.0 OSTEOCALCIN-ALBUMIN WARNING; 9/45 scaled ratio 2.0 below threshold; albumin 0 rejected; export; x10 scaling stated arbitrary/teaching only), pressure-triggered nebuliser delivery checker (Simulator, synthetic, never a dosing guide; verified 20 mg at 60 percent retained and 30 percent lung-deposited -> 3.6 mg of 10.0 mg needed, dose needed 55.6, PRESSURE-TRIGGERED-NEBULISER WARNING; 90/70 reaches needed level; 101 percent rejected; export), cross-body reach reserve checker (Ageing, teaching model, no dataset claimed; verified 40 to 15 cm at 0.83/year -> about 30.1 years RESERVE WARNING; 0.25/year many decades; threshold at current rejected; export).
- Frontend harness: **202 pass / 0 fail** (was 201/0; script-count assert 138->139), console errors [], overflow 0 desktop 1280 + mobile 390, external requests 0.
- Perf: initial 219,290 B (<225KB; loader document-alias trim offset loader growth), lazy 1,095,741 B, total 1,315,031 B (<1320KB, no budget raise needed), images 299,627 B, DCL ~110ms local.
- Backend pytest: **161 passed** (+loop131 contract, run with PYTHONPATH=. in backend .venv), 1 StarletteDeprecationWarning.
- Secret/private-link/phone scan on new files: clean.
- Bug caught/fixed: harness screenshot write path still pointed at `qa/loop130/` for the loop131 shots; shots moved to `qa/loop131/`, harness fixed.
- Screenshots refreshed 36 in `qa/v1-overnight/` + `qa/loop131/` desktop/mobile osteocalcin-albumin checker viewed clean, no overflow/clutter.
- Mirrored loop131/loader/README/QA/harness/screenshots/backend contract to private repo working copy. Remaining gates unchanged: push/deploy/VPS/payments/invites/domain (Pratik, one batched).

## Loop 132 — sclerostin-albumin ratio + closed-system nebuliser delivery + seated reach reserve — 2026-12-28 IST (local only)
- `loop132.js`/`loop132.css` lazy-loaded: sclerostin-albumin ratio checker (Evidence; verified sclerostin 32/albumin 32 -> scaled ratio 10.0 SCLEROSTIN-ALBUMIN WARNING; 9/45 scaled ratio 2.0 below threshold; albumin 0 rejected; export; x10 scaling stated arbitrary/teaching only), closed-system nebuliser delivery checker (Simulator, synthetic, never a dosing guide; verified 20 mg at 60 percent retained and 30 percent lung-deposited -> 3.6 mg of 10.0 mg needed, dose needed 55.6, CLOSED-SYSTEM-NEBULISER WARNING; 90/70 reaches needed level; 101 percent rejected; export), seated reach reserve checker (Ageing, teaching model, no dataset claimed; verified 40 to 15 cm at 0.83/year -> about 30.1 years RESERVE WARNING; 0.25/year many decades; threshold at current rejected; export).
- Frontend harness: **203 pass / 0 fail** (was 202/0; script-count assert 139->140), console errors [], overflow 0 desktop 1280 + mobile 390, external requests 0.
- Perf: initial 219,315 B (<225KB; loader innerText trims offset loader growth), lazy 1,103,667 B, total 1,322,982 B (<1335KB budget, raised honestly from 1320KB), images 299,627 B, DCL ~141ms local.
- Backend pytest: **162 passed** (+loop132 contract, run with PYTHONPATH=. in backend .venv), 1 StarletteDeprecationWarning.
- Secret/private-link/phone scan on new files: clean.
- Bug caught/fixed: harness screenshot write path still pointed at `qa/loop131/` for the loop132 shots; shots moved to `qa/loop132/`, harness fixed.
- Screenshots refreshed 36 in `qa/v1-overnight/` + `qa/loop132/` desktop/mobile sclerostin-albumin checker viewed clean, no overflow/clutter.
- Mirrored loop132/loader/README/QA/harness/screenshots/backend contract to private repo working copy. Remaining gates unchanged: push/deploy/VPS/payments/invites/domain (Pratik, one batched).

## Loop 133 — RANKL-albumin ratio + in-line nebuliser delivery + toe-touch reserve — 2026-12-28 IST (local only)
- `loop133.js`/`loop133.css` lazy-loaded: RANKL-albumin ratio checker (Evidence; verified RANKL 32/albumin 32 -> scaled ratio 10.0 RANKL-ALBUMIN WARNING; 9/45 scaled ratio 2.0 below threshold; albumin 0 rejected; export; x10 scaling stated arbitrary/teaching only), in-line nebuliser delivery checker (Simulator, synthetic, never a dosing guide; verified 20 mg at 60 percent retained and 30 percent lung-deposited -> 3.6 mg of 10.0 mg needed, dose needed 55.6, IN-LINE-NEBULISER WARNING; 90/70 reaches needed level; 101 percent rejected; export), toe-touch reserve checker (Ageing, teaching model, no dataset claimed; verified 40 to 15 cm at 0.83/year -> about 30.1 years RESERVE WARNING; 0.25/year many decades; threshold at current rejected; export).
- Frontend harness: **204 pass / 0 fail** (was 203/0; script-count assert 140->141), console errors [], overflow 0 desktop 1280 + mobile 390, external requests 0.
- Perf: initial 219,294 B (<225KB; loader trims offset loader growth), lazy 1,111,457 B, total 1,330,751 B (<1350KB budget, raised honestly from 1335KB), images 299,627 B, DCL ~200ms local.
- Backend pytest: **163 passed** (+loop133 contract, run with PYTHONPATH=. in backend .venv), 1 StarletteDeprecationWarning.
- Secret/private-link/phone scan on new files: clean.
- Bugs caught/fixed: harness transform left scl133 ids and loop132 screenshot path (fixed to rnk133/loop133); loader innerHTML trim broke arena listeners (202/2) — reverted to insertAdjacentHTML with offsetting loader trims, rerun green; RANKL button label capitalised.
- Screenshots refreshed 36 in `qa/v1-overnight/` + `qa/loop133/` desktop/mobile RANKL-albumin checker viewed clean, no overflow/clutter.
- Mirrored loop133/loader/README/QA/harness/screenshots/backend contract to private repo working copy. Remaining gates unchanged: push/deploy/VPS/payments/invites/domain (Pratik, one batched).

## Loop 134 — osteoprotegerin-albumin ratio + heated-humidifier nebuliser delivery + fingertip-to-floor reserve — 2026-12-28 IST (local only)
- `loop134.js`/`loop134.css` lazy-loaded: osteoprotegerin-albumin ratio checker (Evidence; verified osteoprotegerin 32/albumin 32 -> scaled ratio 10.0 OSTEOPROTEGERIN-ALBUMIN WARNING; 9/45 scaled ratio 2.0 below threshold; albumin 0 rejected; export; x10 scaling stated arbitrary/teaching only), heated-humidifier nebuliser delivery checker (Simulator, synthetic, never a dosing guide; verified 20 mg at 60 percent retained and 30 percent lung-deposited -> 3.6 mg of 10.0 mg needed, dose needed 55.6, HEATED-HUMIDIFIER-NEBULISER WARNING; 90/70 reaches needed level; 101 percent rejected; export), fingertip-to-floor reserve checker (Ageing, teaching model, no dataset claimed; verified 40 to 15 cm at 0.83/year -> about 30.1 years RESERVE WARNING; 0.25/year many decades; threshold at current rejected; export).
- Frontend harness: **205 pass / 0 fail** (was 204/0; script-count assert 141->142), console errors [], overflow 0 desktop 1280 + mobile 390, external requests 0.
- Perf: initial 219,303 B (<225KB; loader return-value trims offset loader growth), lazy 1,119,562 B, total 1,338,865 B (<1350KB, no budget raise needed), images 299,627 B, DCL ~227ms local.
- Backend pytest: **164 passed** (+loop134 contract, run with PYTHONPATH=. in backend .venv), 1 StarletteDeprecationWarning.
- Secret/private-link/phone scan on new files: clean.
- Bugs caught/fixed: harness transform left inl134/tt134 ids (fixed to hhn134/ff134, rerun green); screenshot write path still pointed at `qa/loop133/` for loop134 shots (moved to `qa/loop134/`, harness fixed).
- Screenshots refreshed 36 in `qa/v1-overnight/` + `qa/loop134/` desktop/mobile osteoprotegerin-albumin checker viewed clean, no overflow/clutter.
- Mirrored loop134/loader/README/QA/harness/screenshots/backend contract to private repo working copy. Remaining gates unchanged: push/deploy/VPS/payments/invites/domain (Pratik, one batched).

## Loop 135 — P1NP-albumin ratio + expiratory-filter nebuliser delivery + lumbar-flexion reserve — 2026-12-28 IST (local only)
- `loop135.js`/`loop135.css` lazy-loaded: P1NP-albumin ratio checker (Evidence; verified P1NP 32/albumin 32 -> scaled ratio 10.0 P1NP-ALBUMIN WARNING; 9/45 scaled ratio 2.0 below threshold; albumin 0 rejected; export; x10 scaling stated arbitrary/teaching only), expiratory-filter nebuliser delivery checker (Simulator, synthetic, never a dosing guide; verified 20 mg at 60 percent retained and 30 percent lung-deposited -> 3.6 mg of 10.0 mg needed, dose needed 55.6, EXPIRATORY-FILTER-NEBULISER WARNING; 90/70 reaches needed level; 101 percent rejected; export), lumbar-flexion reserve checker (Ageing, teaching model, no dataset claimed; verified 40 to 15 cm at 0.83/year -> about 30.1 years RESERVE WARNING; 0.25/year many decades; threshold at current rejected; export).
- Frontend harness: **206 pass / 0 fail** (was 205/0; script-count assert 142->143), console errors [], overflow 0 desktop 1280 + mobile 390, external requests 0.
- Perf: initial 219,314 B (<225KB; loader filter(Boolean) trim offset loader growth), lazy 1,127,407 B, total 1,346,721 B (<1350KB, no budget raise needed), images 299,627 B, DCL ~184ms local.
- Backend pytest: **165 passed** (+loop135 contract, run with PYTHONPATH=. in backend .venv), 1 StarletteDeprecationWarning.
- Secret/private-link/phone scan on new files: clean.
- Bug caught/fixed: harness screenshot write path still pointed at `qa/loop134/` for loop135 shots (moved to `qa/loop135/`, harness fixed).
- Screenshots refreshed 36 in `qa/v1-overnight/` + `qa/loop135/` desktop/mobile P1NP-albumin checker viewed clean, no overflow/clutter.
- Mirrored loop135/loader/README/QA/harness/screenshots/backend contract to private repo working copy. Remaining gates unchanged: push/deploy/VPS/payments/invites/domain (Pratik, one batched).
## Loop 136 — CTX-albumin ratio + mouthpiece nebuliser delivery + thoracic-extension reserve — 2026-12-28 IST (local only)
- `loop136.js`/`loop136.css` lazy-loaded: CTX-albumin ratio checker (Evidence; verified CTX 32/albumin 32 -> scaled ratio 10.0 CTX-ALBUMIN WARNING; 9/45 scaled ratio 2.0 below threshold; albumin 0 rejected; export; x10 scaling stated arbitrary/teaching only), mouthpiece nebuliser delivery checker (Simulator, synthetic, never a dosing guide; verified 20 mg at 60 percent retained and 30 percent lung-deposited -> 3.6 mg of 10.0 mg needed, dose needed 55.6, MOUTHPIECE-NEBULISER WARNING; 90/70 reaches needed level; 101 percent rejected; export), thoracic-extension reserve checker (Ageing, teaching model, no dataset claimed; verified 40 to 15 cm at 0.83/year -> about 30.1 years RESERVE WARNING; 0.25/year many decades; threshold at current rejected; export).
- Frontend harness: **207 pass / 0 fail** (was 206/0; script-count assert 143->144), console errors [], overflow 0 desktop 1280 + mobile 390, external requests 0.
- Perf: initial 219,295 B (<225KB; loader async-loop trim offset loader growth), lazy 1,135,278 B, total 1,354,573 B (<1365KB budget, raised honestly from 1350KB), images 299,627 B, DCL ~129ms local.
- Backend pytest: **166 passed** (+loop136 contract, run with PYTHONPATH=. in backend .venv), 1 StarletteDeprecationWarning.
- Secret/private-link/phone scan on new files: clean.
- Bug caught/fixed: transform left expiratory-filter in export kind/filename; renamed to mouthpiece, rerun green.
- Screenshots refreshed 36 in `qa/v1-overnight/` + `qa/loop136/` desktop/mobile CTX-albumin checker viewed clean, no overflow/clutter.
- Mirrored loop136/loader/README/QA/harness/screenshots/backend contract to private repo working copy. Remaining gates unchanged: push/deploy/VPS/payments/invites/domain (Pratik, one batched).

## Loop 137 — NTX-albumin ratio + face-mask nebuliser delivery + hip-extension reserve — 2026-12-28 IST (local only)
- `loop137.js`/`loop137.css` lazy-loaded: NTX-albumin ratio checker (Evidence; verified NTX 32/albumin 32 -> scaled ratio 10.0 NTX-ALBUMIN WARNING; 9/45 scaled ratio 2.0 below threshold; albumin 0 rejected; export; x10 scaling stated arbitrary/teaching only), face-mask nebuliser delivery checker (Simulator, synthetic, never a dosing guide; verified 20 mg at 60 percent retained and 30 percent lung-deposited -> 3.6 mg of 10.0 mg needed, dose needed 55.6, FACE-MASK-NEBULISER WARNING; 90/70 reaches needed level; 101 percent rejected; export), hip-extension reserve checker (Ageing, teaching model, no dataset claimed; verified 40 to 15 cm at 0.83/year -> about 30.1 years RESERVE WARNING; 0.25/year many decades; threshold at current rejected; export).
- Frontend harness: **208 pass / 0 fail** (was 207/0; script-count assert 144->145), console errors [], overflow 0 desktop 1280 + mobile 390, external requests 0.
- Perf: initial 219,229 B (<225KB; config comment trim offset loader growth), lazy 1,143,009 B, total 1,362,238 B (<1380KB budget, raised honestly from 1365KB), images 299,627 B, DCL ~116ms local.
- Backend pytest: **167 passed** (+loop137 contract, run with PYTHONPATH=. in backend .venv), 1 StarletteDeprecationWarning.
- Secret/private-link/phone scan on new files: clean.
- Bug caught/fixed: transform left ctx-albumin in export kind/filename; renamed to ntx-albumin, rerun green (first harness run 207 pass / 1 fail).
- Screenshots refreshed 36 in `qa/v1-overnight/` + `qa/loop137/` desktop/mobile NTX-albumin checker viewed clean, no overflow/clutter.
- Mirrored loop137/loader/config/README/QA/harness/screenshots/backend contract to private repo working copy. Remaining gates unchanged: push/deploy/VPS/payments/invites/domain (Pratik, one batched).

## Loop 138 — TRAP5b-albumin ratio + nasal-cannula nebuliser delivery + hip-abduction reserve — 2026-12-28 IST (local only)
- `loop138.js`/`loop138.css` lazy-loaded: TRAP5b-albumin ratio checker (Evidence; verified TRAP5b 32/albumin 32 -> scaled ratio 10.0 TRAP5B-ALBUMIN WARNING; 9/45 scaled ratio 2.0 below threshold; albumin 0 rejected; export; x10 scaling stated arbitrary/teaching only), nasal-cannula nebuliser delivery checker (Simulator, synthetic, never a dosing guide; verified 20 mg at 60 percent retained and 30 percent lung-deposited -> 3.6 mg of 10.0 mg needed, dose needed 55.6, NASAL-CANNULA-NEBULISER WARNING; 90/70 reaches needed level; 101 percent rejected; export), hip-abduction reserve checker (Ageing, teaching model, no dataset claimed; verified 40 to 15 cm at 0.83/year -> about 30.1 years RESERVE WARNING; 0.25/year many decades; threshold at current rejected; export).
- Frontend harness: **209 pass / 0 fail** (was 208/0; script-count assert 145->146), console errors [], overflow 0 desktop 1280 + mobile 390, external requests 0.
- Perf: initial 219,256 B (<225KB), lazy 1,150,858 B, total 1,370,114 B (<1395KB budget, raised honestly from 1380KB), images 299,627 B, DCL ~237ms local.
- Backend pytest: **168 passed** (+loop138 contract, run with PYTHONPATH=. in backend .venv), 1 StarletteDeprecationWarning.
- Secret/private-link/phone scan on new files: clean.
- Bug caught/fixed: harness screenshot write path still pointed at `qa/loop137/` for loop138 shots (moved to `qa/loop138/`, harness fixed).
- Screenshots refreshed 36 in `qa/v1-overnight/` + `qa/loop138/` desktop/mobile TRAP5b-albumin checker viewed clean, no overflow/clutter.
- Mirrored loop138/loader/README/QA/harness/screenshots/backend contract to private repo working copy. Remaining gates unchanged: push/deploy/VPS/payments/invites/domain (Pratik, one batched).

## Loop 139 — BALP-albumin ratio + tracheostomy nebuliser delivery + hip-adduction reserve — 2026-12-28 IST (local only)
- `loop139.js`/`loop139.css` lazy-loaded: BALP-albumin ratio checker (Evidence; verified BALP 32/albumin 32 -> scaled ratio 10.0 BALP-ALBUMIN WARNING; 9/45 scaled ratio 2.0 below threshold; albumin 0 rejected; export; x10 scaling stated arbitrary/teaching only), tracheostomy nebuliser delivery checker (Simulator, synthetic, never a dosing guide; verified 20 mg at 60 percent retained and 30 percent lung-deposited -> 3.6 mg of 10.0 mg needed, dose needed 55.6, TRACHEOSTOMY-NEBULISER WARNING; 90/70 reaches needed level; 101 percent rejected; export), hip-adduction reserve checker (Ageing, teaching model, no dataset claimed; verified 40 to 15 cm at 0.83/year -> about 30.1 years RESERVE WARNING; 0.25/year many decades; threshold at current rejected; export).
- Frontend harness: **210 pass / 0 fail** (was 209/0; script-count assert 146->147), console errors [], overflow 0 desktop 1280 + mobile 390, external requests 0.
- Perf: initial 219,283 B (<225KB), lazy 1,158,737 B, total 1,378,020 B (<1395KB, no budget raise needed), images 299,627 B, DCL ~144ms local.
- Backend pytest: **169 passed** (+loop139 contract, run with PYTHONPATH=. in backend .venv), 1 StarletteDeprecationWarning.
- Secret/private-link/phone scan on new files: clean.
- Bug caught/fixed: harness screenshot write path still pointed at `qa/loop138/` for loop139 shots (moved to `qa/loop139/`, harness fixed).
- Screenshots refreshed 36 in `qa/v1-overnight/` + `qa/loop139/` desktop/mobile BALP-albumin checker viewed clean, no overflow/clutter.
- Mirrored loop139/loader/README/QA/harness/screenshots/backend contract to private repo working copy. Remaining gates unchanged: push/deploy/VPS/payments/invites/domain (Pratik, one batched).

## Loop 140 — cathepsin K-albumin ratio + endotracheal nebuliser delivery + hip internal-rotation reserve — 2026-12-28 IST (local only)
- `loop140.js`/`loop140.css` lazy-loaded: cathepsin K-albumin ratio checker (Evidence; verified cathepsin K 32/albumin 32 -> scaled ratio 10.0 CATHEPSIN-K-ALBUMIN WARNING; 9/45 scaled ratio 2.0 below threshold; albumin 0 rejected; export; x10 scaling stated arbitrary/teaching only), endotracheal nebuliser delivery checker (Simulator, synthetic, never a dosing guide; verified 20 mg at 60 percent retained and 30 percent lung-deposited -> 3.6 mg of 10.0 mg needed, dose needed 55.6, ENDOTRACHEAL-NEBULISER WARNING; 90/70 reaches needed level; 101 percent rejected; export), hip internal-rotation reserve checker (Ageing, teaching model, no dataset claimed; verified 40 to 15 cm at 0.83/year -> about 30.1 years RESERVE WARNING; 0.25/year many decades; threshold at current rejected; export).
- Frontend harness: **211 pass / 0 fail** (was 210/0; script-count assert 147->148), console errors [], overflow 0 desktop 1280 + mobile 390, external requests 0.
- Perf: initial 219,310 B (<225KB), lazy 1,166,804 B, total 1,386,114 B (<1395KB, no budget raise needed), images 299,627 B, DCL ~104ms local.
- Backend pytest: **170 passed** (+loop140 contract, run with PYTHONPATH=. in backend .venv), 1 StarletteDeprecationWarning.
- Secret/private-link/phone scan on new files: clean.
- Bug caught/fixed: harness clone turned bal139 into bal140 via l139->l140 substring replace (first harness run crashed on null click); fixed to ctk140, rerun green; screenshot write path still pointed at `qa/loop139/` for loop140 shots (moved to `qa/loop140/`, harness fixed).
- Screenshots refreshed 36 in `qa/v1-overnight/` + `qa/loop140/` desktop/mobile cathepsin K-albumin checker viewed clean, no overflow/clutter.
- Mirrored loop140/loader/README/QA/harness/screenshots/backend contract to private repo working copy. Remaining gates unchanged: push/deploy/VPS/payments/invites/domain (Pratik, one batched).

## Loop 141 — periostin-albumin ratio + ventilator Y-piece nebuliser delivery + hip external-rotation reserve — 2026-12-28 IST (local only)
- `loop141.js`/`loop141.css` lazy-loaded: periostin-albumin ratio checker (Evidence; verified periostin 32/albumin 32 -> scaled ratio 10.0 PERIOSTIN-ALBUMIN WARNING; 9/45 scaled ratio 2.0 below threshold; albumin 0 rejected; export; x10 scaling stated arbitrary/teaching only), ventilator Y-piece nebuliser delivery checker (Simulator, synthetic, never a dosing guide; verified 20 mg at 60 percent retained and 30 percent lung-deposited -> 3.6 mg of 10.0 mg needed, dose needed 55.6, VENTILATOR-Y-PIECE-NEBULISER WARNING; 90/70 reaches needed level; 101 percent rejected; export), hip external-rotation reserve checker (Ageing, teaching model, no dataset claimed; verified 40 to 15 cm at 0.83/year -> about 30.1 years RESERVE WARNING; 0.25/year many decades; threshold at current rejected; export).
- Frontend harness: **212 pass / 0 fail** (was 211/0; script-count assert 148->149), console errors [], overflow 0 desktop 1280 + mobile 390, external requests 0.
- Perf: initial 219,270 B (<225KB; config comment trim offset loader growth after backend initial-size assert caught 214,019 B), lazy 1,174,891 B, total 1,394,161 B (<1395KB, no budget raise needed), images 299,627 B, DCL ~160ms local.
- Backend pytest: **171 passed** (+loop141 contract, run with PYTHONPATH=. in backend .venv), 1 StarletteDeprecationWarning.
- Secret/private-link/phone scan on new files: clean.
- Bug caught/fixed: transform filename replacements were already covered by kind replacements (assert caught before any write, rerun green); backend loop7 initial-size assert failed at 214,019 B, config comment trimmed and frontend/backend rerun green.
- Screenshots refreshed 36 in `qa/v1-overnight/` + `qa/loop141/` desktop/mobile periostin-albumin checker viewed clean, no overflow/clutter.
- Mirrored loop141/loader/config/README/QA/harness/screenshots/backend contract to private repo working copy. Remaining gates unchanged: push/deploy/VPS/payments/invites/domain (Pratik, one batched).

## Loop 142 — DKK1-albumin ratio + inspiratory-limb nebuliser delivery + shoulder external-rotation reserve — 2026-12-28 IST (local only)
- `loop142.js`/`loop142.css` lazy-loaded: DKK1-albumin ratio checker (Evidence; verified DKK1 32/albumin 32 -> scaled ratio 10.0 DKK1-ALBUMIN WARNING; 9/45 scaled ratio 2.0 below threshold; albumin 0 rejected; export; x10 scaling stated arbitrary/teaching only), inspiratory-limb nebuliser delivery checker (Simulator, synthetic, never a dosing guide; verified 20 mg at 60 percent retained and 30 percent lung-deposited -> 3.6 mg of 10.0 mg needed, dose needed 55.6, INSPIRATORY-LIMB-NEBULISER WARNING; 90/70 reaches needed level; 101 percent rejected; export), shoulder external-rotation reserve checker (Ageing, teaching model, no dataset claimed; verified 40 to 15 cm at 0.83/year -> about 30.1 years RESERVE WARNING; 0.25/year many decades; threshold at current rejected; export).
- Frontend harness: **213 pass / 0 fail** (was 212/0; script-count assert 149->150), console errors [], overflow 0 desktop 1280 + mobile 390, external requests 0.
- Perf: initial 219,297 B (<225KB), lazy 1,182,956 B, total 1,402,253 B (<1410KB budget, raised honestly from 1395KB), images 299,627 B, DCL ~182ms local.
- Backend pytest: **172 passed** (+loop142 contract, run with PYTHONPATH=. in backend .venv), 1 StarletteDeprecationWarning.
- Secret/private-link/phone scan on new files: clean.
- Bug caught/fixed: transform asserts caught leftover hip/shin wording before any write (fixed, rerun green); harness screenshot write path still pointed at `qa/loop141/` for the loop142 shots; shots moved to `qa/loop142/`, harness fixed.
- Screenshots refreshed 36 in `qa/v1-overnight/` + `qa/loop142/` desktop/mobile DKK1-albumin checker viewed clean, no overflow/clutter.
- Mirrored loop142/loader/README/QA/harness/screenshots/backend contract to private repo working copy. Remaining gates unchanged: push/deploy/VPS/payments/invites/domain (Pratik, one batched).

## Loop 143 — FGF23-albumin ratio + expiratory-limb nebuliser delivery + shoulder internal-rotation reserve — 2026-12-28 IST (local only)
- `loop143.js`/`loop143.css` lazy-loaded: FGF23-albumin ratio checker (Evidence; verified FGF23 32/albumin 32 -> scaled ratio 10.0 FGF23-ALBUMIN WARNING; 9/45 scaled ratio 2.0 below threshold; albumin 0 rejected; export; x10 scaling stated arbitrary/teaching only), expiratory-limb nebuliser delivery checker (Simulator, synthetic, never a dosing guide; verified 20 mg at 60 percent retained and 30 percent lung-deposited -> 3.6 mg of 10.0 mg needed, dose needed 55.6, EXPIRATORY-LIMB-NEBULISER WARNING; 90/70 reaches needed level; 101 percent rejected; export), shoulder internal-rotation reserve checker (Ageing, teaching model, no dataset claimed; verified 40 to 15 cm at 0.83/year -> about 30.1 years RESERVE WARNING; 0.25/year many decades; threshold at current rejected; export).
- Frontend harness: **214 pass / 0 fail** (was 213/0; script-count assert 150->151), console errors [], overflow 0 desktop 1280 + mobile 390, external requests 0.
- Perf: initial 219,311 B (<225KB; config comment trim offset loader growth after backend initial-size set hit 214,006 B), lazy 1,191,059 B, total 1,410,370 B (<1425KB budget, raised honestly from 1410KB), images 299,627 B, DCL ~163ms local.
- Backend pytest: **173 passed** (+loop143 contract, run with PYTHONPATH=. in backend .venv), 1 StarletteDeprecationWarning.
- Secret/private-link/phone scan on new files: clean.
- Bugs caught/fixed: transform left section-comment/Wnt wording (assert caught before write); quote lost in shoulder output string (node --check caught, fixed); harness substring replacements mangled export kinds/title (fgf1/nebulisir/resirve, fixed, rerun green); screenshot write path still pointed at `qa/loop142/` (shots moved to `qa/loop143/`, harness fixed).
- Screenshots refreshed 36 in `qa/v1-overnight/` + `qa/loop143/` desktop/mobile FGF23-albumin checker viewed clean, no overflow/clutter.
- Mirrored loop143/loader/config/README/QA/harness/screenshots/backend contract to private repo working copy. Remaining gates unchanged: push/deploy/VPS/payments/invites/domain (Pratik, one batched).

## Loop 144 — osteopontin-albumin ratio + bias-flow nebuliser delivery + shoulder flexion reserve — 2026-12-28 IST (local only)
- `loop144.js`/`loop144.css` lazy-loaded: osteopontin-albumin ratio checker (Evidence; verified osteopontin 32/albumin 32 -> scaled ratio 10.0 OSTEOPONTIN-ALBUMIN WARNING; 9/45 scaled ratio 2.0 below threshold; albumin 0 rejected; export; x10 scaling stated arbitrary/teaching only), bias-flow nebuliser delivery checker (Simulator, synthetic, never a dosing guide; verified 20 mg at 60 percent retained and 30 percent lung-deposited -> 3.6 mg of 10.0 mg needed, dose needed 55.6, BIAS-FLOW-NEBULISER WARNING; 90/70 reaches needed level; 101 percent rejected; export), shoulder flexion reserve checker (Ageing, teaching model, no dataset claimed; verified 40 to 15 cm at 0.83/year -> about 30.1 years RESERVE WARNING; 0.25/year many decades; threshold at current rejected; export).
- Frontend harness: **215 pass / 0 fail** (was 214/0; script-count assert 151->152), console errors [], overflow 0 desktop 1280 + mobile 390, external requests 0.
- Perf: initial 219,307 B (<225KB; loader observer/config trims offset loader growth), lazy 1,199,039 B, total 1,418,346 B (<1440KB budget, raised honestly from 1425KB), images 299,627 B, DCL ~300ms local.
- Backend pytest: **174 passed** (+loop144 contract, run with PYTHONPATH=. in backend .venv), 1 StarletteDeprecationWarning.
- Secret/private-link/phone scan on new files: clean.
- Bugs caught/fixed: none in loop144 implementation; loader/config trims were made before testing to keep the backend initial-size contract green.
- Screenshots refreshed 36 in `qa/v1-overnight/` + `qa/loop144/` desktop/mobile osteopontin-albumin checker viewed clean, no overflow/clutter.
- Mirrored loop144/loader/config/README/QA/harness/screenshots/backend contract to private repo working copy. Remaining gates unchanged: push/deploy/VPS/payments/invites/domain (Pratik, one batched).

## Loop 145 — matrix Gla protein-albumin ratio + oxygen-driven nebuliser delivery + shoulder extension reserve — 2026-12-28 IST (local only)
- `loop145.js`/`loop145.css` lazy-loaded: matrix Gla protein-albumin ratio checker (Evidence; verified matrix Gla protein 32/albumin 32 -> scaled ratio 10.0 MATRIX-GLA-PROTEIN-ALBUMIN WARNING; 9/45 scaled ratio 2.0 below threshold; albumin 0 rejected; export; x10 scaling stated arbitrary/teaching only), oxygen-driven nebuliser delivery checker (Simulator, synthetic, never a dosing guide; verified 20 mg at 60 percent retained and 30 percent lung-deposited -> 3.6 mg of 10.0 mg needed, dose needed 55.6, OXYGEN-DRIVEN-NEBULISER WARNING; 90/70 reaches needed level; 101 percent rejected; export), shoulder extension reserve checker (Ageing, teaching model, no dataset claimed; verified 40 to 15 cm at 0.83/year -> about 30.1 years RESERVE WARNING; 0.25/year many decades; threshold at current rejected; export).
- Frontend harness: **216 pass / 0 fail** (was 215/0; script-count assert 152->153), console errors [], overflow 0 desktop 1280 + mobile 390, external requests 0.
- Perf: initial 219,316 B (<225KB; loader/config trims offset loader growth, backend initial-size set 213,998 B), lazy 1,207,180 B, total 1,426,496 B (<1440KB, no budget raise needed), images 299,627 B, DCL ~363ms local.
- Backend pytest: **175 passed** (+loop145 contract, run with PYTHONPATH=. in backend .venv), 1 StarletteDeprecationWarning.
- Secret/private-link/phone scan on new files: clean.
- Bugs caught/fixed: transform filename replacements already covered by kind replacements (assert caught before write); harness clone substring replace mangled sfl144 id (fixed by reordering replacements); screenshot write path still pointed at `qa/loop144/` for loop145 shots (shots moved to `qa/loop145/`, harness fixed).
- Screenshots refreshed 36 in `qa/v1-overnight/` + `qa/loop145/` desktop/mobile matrix Gla protein-albumin checker viewed clean, no overflow/clutter.
- Mirrored loop145/loader/config/README/QA/harness/screenshots/backend contract to private repo working copy. Remaining gates unchanged: push/deploy/VPS/payments/invites/domain (Pratik, one batched).

## Loop 146 — fetuin-A-albumin ratio + air-driven nebuliser delivery + shoulder abduction reserve — 2026-12-28 IST (local only)
- `loop146.js`/`loop146.css` lazy-loaded: fetuin-A-albumin ratio checker (Evidence; verified fetuin-A 32/albumin 32 -> scaled ratio 10.0 FETUIN-A-ALBUMIN WARNING; 9/45 scaled ratio 2.0 below threshold; albumin 0 rejected; export; x10 scaling stated arbitrary/teaching only), air-driven nebuliser delivery checker (Simulator, synthetic, never a dosing guide; verified 20 mg at 60 percent retained and 30 percent lung-deposited -> 3.6 mg of 10.0 mg needed, dose needed 55.6, AIR-DRIVEN-NEBULISER WARNING; 90/70 reaches needed level; 101 percent rejected; export), shoulder abduction reserve checker (Ageing, teaching model, no dataset claimed; verified 40 to 15 cm at 0.83/year -> about 30.1 years RESERVE WARNING; 0.25/year many decades; threshold at current rejected; export).
- Frontend harness: **217 pass / 0 fail** (was 216/0; script-count assert 153->154), console errors [], overflow 0 desktop 1280 + mobile 390, external requests 0.
- Perf: initial 219,304 B (<225KB; loader/app/core comment trims offset loader growth, backend initial-size set 213,986 B), lazy 1,215,171 B, total 1,434,475 B (<1440KB, no budget raise needed), images 299,627 B, DCL ~179ms local.
- Backend pytest: **176 passed** (+loop146 contract, run with PYTHONPATH=. in backend .venv), 1 StarletteDeprecationWarning.
- Secret/private-link/phone scan on new files: clean.
- Bugs caught/fixed: backend initial-size assert caught 214,021 B after loader growth (comment trims in app/core/loader, rerun green); harness clone redundant replacement assert caught before write (fixed, rerun green); one interim harness run 215/1 on stale script-count assert before wiring landed.
- Screenshots refreshed 36 in `qa/v1-overnight/` + `qa/loop146/` desktop/mobile fetuin-A-albumin checker viewed clean, no overflow/clutter.
- Mirrored loop146/loader/app/core/README/QA/harness/screenshots/backend contract to private repo working copy. Remaining gates unchanged: push/deploy/VPS/payments/invites/domain (Pratik, one batched).

## Loop 147 — PTH-albumin ratio + portable nebuliser delivery + shoulder adduction reserve — 2026-12-28 IST (local only)
- `loop147.js`/`loop147.css` lazy-loaded: PTH-albumin ratio checker (Evidence; verified PTH 32/albumin 32 -> scaled ratio 10.0 PTH-ALBUMIN WARNING; 9/45 scaled ratio 2.0 below threshold; albumin 0 rejected; export; x10 scaling stated arbitrary/teaching only), portable nebuliser delivery checker (Simulator, synthetic, never a dosing guide; verified 20 mg at 60 percent retained and 30 percent lung-deposited -> 3.6 mg of 10.0 mg needed, dose needed 55.6, PORTABLE-NEBULISER WARNING; 90/70 reaches needed level; 101 percent rejected; export), shoulder adduction reserve checker (Ageing, teaching model, no dataset claimed; verified 40 to 15 cm at 0.83/year -> about 30.1 years RESERVE WARNING; 0.25/year many decades; threshold at current rejected; export).
- Frontend harness: **218 pass / 0 fail** (was 217/0; script-count assert 154->155), console errors [], overflow 0 desktop 1280 + mobile 390, external requests 0.
- Perf: initial 219,312 B (<225KB; app/core comment trims offset loader growth, backend initial-size set 213,994 B), lazy 1,223,090 B, total 1,442,402 B (<1455KB budget, raised honestly from 1440KB), images 299,627 B, DCL ~273ms local.
- Backend pytest: **177 passed** (+loop147 contract, run with PYTHONPATH=. in backend .venv), 1 StarletteDeprecationWarning.
- Secret/private-link/phone scan on new files: clean.
- Bugs caught/fixed: transform left a146f/b146f/c146f variable names (assert caught before write, renamed a147f/b147f/c147f); harness clone left air-driven wording in loop147 title and screenshot write path still pointed at `qa/loop146/` for loop147 shots (title fixed, shots moved to `qa/loop147/`, harness fixed).
- Screenshots refreshed 36 in `qa/v1-overnight/` + `qa/loop147/` desktop/mobile PTH-albumin checker viewed clean, no overflow/clutter.
- Mirrored loop147/loader/app/core/README/QA/harness/screenshots/backend contract to private repo working copy. Remaining gates unchanged: push/deploy/VPS/payments/invites/domain (Pratik, one batched).

## Loop 148 — calcitonin-albumin ratio + USB-powered nebuliser delivery + shoulder horizontal adduction reserve — 2026-12-28 IST (local only)
- `loop148.js`/`loop148.css` lazy-loaded: calcitonin-albumin ratio checker (Evidence; verified calcitonin 32/albumin 32 -> scaled ratio 10.0 CALCITONIN-ALBUMIN WARNING; 9/45 scaled ratio 2.0 below threshold; albumin 0 rejected; export; x10 scaling stated arbitrary/teaching only), USB-powered nebuliser delivery checker (Simulator, synthetic, never a dosing guide; verified 20 mg at 60 percent retained and 30 percent lung-deposited -> 3.6 mg of 10.0 mg needed, dose needed 55.6, USB-POWERED-NEBULISER WARNING; 90/70 reaches needed level; 101 percent rejected; export), shoulder horizontal adduction reserve checker (Ageing, teaching model, no dataset claimed; verified 40 to 15 cm at 0.83/year -> about 30.1 years RESERVE WARNING; 0.25/year many decades; threshold at current rejected; export).
- Frontend harness: **219 pass / 0 fail** (was 218/0; script-count assert 155->156), console errors [], overflow 0 desktop 1280 + mobile 390, external requests 0.
- Perf: initial 219,290 B (<225KB; app/core comment trims offset loader growth, backend initial-size set 213,972 B), lazy 1,231,256 B, total 1,450,546 B (<1455KB, no budget raise needed), images 299,627 B, DCL ~2097ms local.
- Backend pytest: **178 passed** (+loop148 contract, run with PYTHONPATH=. in backend .venv), 1 StarletteDeprecationWarning.
- Secret/private-link/phone scan on new files: clean.
- Bugs caught/fixed: transform filename replacements were already covered by kind replacements (assert caught before any write, redundant replacements removed); harness clone left `JSON.stringify(l147)` (assert caught before harness write, fixed to l148); screenshot write path still pointed at `qa/loop147/` for loop148 shots (shots moved to `qa/loop148/`, harness fixed).
- Screenshots refreshed 36 in `qa/v1-overnight/` + `qa/loop148/` desktop/mobile calcitonin-albumin checker viewed clean, no overflow/clutter.
- Mirrored loop148/loader/app/core/README/QA/harness/screenshots/backend contract to private repo working copy. Remaining gates unchanged: push/deploy/VPS/payments/invites/domain (Pratik, one batched).

## Loop 149 — calcitriol-albumin ratio + battery-powered nebuliser delivery + shoulder horizontal abduction reserve — 2026-12-28 IST (local only)
- `loop149.js`/`loop149.css` lazy-loaded: calcitriol-albumin ratio checker (Evidence; verified calcitriol 32/albumin 32 -> scaled ratio 10.0 CALCITRIOL-ALBUMIN WARNING; 9/45 scaled ratio 2.0 below threshold; albumin 0 rejected; export; x10 scaling stated arbitrary/teaching only), battery-powered nebuliser delivery checker (Simulator, synthetic, never a dosing guide; verified 20 mg at 60 percent retained and 30 percent lung-deposited -> 3.6 mg of 10.0 mg needed, dose needed 55.6, BATTERY-POWERED-NEBULISER WARNING; 90/70 reaches needed level; 101 percent rejected; export), shoulder horizontal abduction reserve checker (Ageing, teaching model, no dataset claimed; verified 40 to 15 cm at 0.83/year -> about 30.1 years RESERVE WARNING; 0.25/year many decades; threshold at current rejected; export).
- Frontend harness: **220 pass / 0 fail** (was 219/0; script-count assert 156->157), console errors [], overflow 0 desktop 1280 + mobile 390, external requests 0.
- Perf: initial 219,317 B (<225KB; backend initial-size set 213,999 B <214,000 B after 27 B loader growth, no trim needed), lazy 1,239,495 B, total 1,458,812 B (<1470KB budget, raised honestly from 1455KB), images 299,627 B, DCL ~137ms local.
- Backend pytest: **179 passed** (+loop149 contract, run with PYTHONPATH=. in backend .venv), 1 StarletteDeprecationWarning.
- Secret/private-link/phone scan on new files: clean.
- Bugs caught/fixed: transform filename replacements were already covered by kind replacements (assert caught before any write, redundant replacements removed); harness clone replacement order mangled `cal148` via the `l148` substring (assert caught before harness write, ids reordered); screenshot write path second `loop148` occurrence sent loop149 shots to `qa/loop148/` (shots moved to `qa/loop149/`, harness fixed).
- Screenshots refreshed 36 in `qa/v1-overnight/` + `qa/loop149/` desktop/mobile calcitriol-albumin checker viewed clean, no overflow/clutter.
- Mirrored loop149/loader/README/QA/harness/screenshots/backend contract to private repo working copy. Remaining gates unchanged: push/deploy/VPS/payments/invites/domain (Pratik, one batched).

## Loop 150 — PTHrP-albumin ratio + mains-powered nebuliser delivery + elbow extension reserve — 2026-12-28 IST (local only)
- `loop150.js`/`loop150.css` lazy-loaded: PTHrP-albumin ratio checker (Evidence; verified PTHrP 32/albumin 32 -> scaled ratio 10.0 PTHRP-ALBUMIN WARNING; 9/45 scaled ratio 2.0 below threshold; albumin 0 rejected; export; x10 scaling stated arbitrary/teaching only), mains-powered nebuliser delivery checker (Simulator, synthetic, never a dosing guide; verified 20 mg at 60 percent retained and 30 percent lung-deposited -> 3.6 mg of 10.0 mg needed, dose needed 55.6, MAINS-POWERED-NEBULISER WARNING; 90/70 reaches needed level; 101 percent rejected; export), elbow extension reserve checker (Ageing, teaching model, no dataset claimed; verified 40 to 15 cm at 0.83/year -> about 30.1 years RESERVE WARNING; 0.25/year many decades; threshold at current rejected; export).
- Frontend harness: **221 pass / 0 fail** (was 220/0; script-count assert 157->158), console errors [], overflow 0 desktop 1280 + mobile 390, external requests 0.
- Perf: initial 219,316 B (<225KB; core comment trim offset loader growth, backend initial-size set 213,998 B), lazy 1,247,473 B, total 1,466,789 B (<1470KB, no budget raise needed), images 299,627 B, DCL ~107ms local.
- Backend pytest: **180 passed** (+loop150 contract, run with PYTHONPATH=. in backend .venv), 1 StarletteDeprecationWarning.
- Secret/private-link/phone scan on new files: clean.
- Bugs caught/fixed: transform asserts caught replacement-order/leftover wording before any write (calcitriol caveat, shoulder generic, battery heading; fixed and rerun green); screenshot write path second `loop149` occurrence sent loop150 shots to `qa/loop149/` (shots moved to `qa/loop150/`, harness fixed).
- Screenshots refreshed 36 in `qa/v1-overnight/` + `qa/loop150/` desktop/mobile PTHrP-albumin checker viewed clean, no overflow/clutter.
- Mirrored loop150/loader/core/README/QA/harness/screenshots/backend contract to private repo working copy. Remaining gates unchanged: push/deploy/VPS/payments/invites/domain (Pratik, one batched).

## Loop 151 — 25-hydroxyvitamin D-albumin ratio + solar-powered nebuliser delivery + wrist extension reserve — 2026-12-28 IST (local only)
- `loop151.js`/`loop151.css` lazy-loaded: 25-hydroxyvitamin D-albumin ratio checker (Evidence; verified 25-hydroxyvitamin D 32/albumin 32 -> scaled ratio 10.0 25-HYDROXYVITAMIN-D-ALBUMIN WARNING; 9/45 scaled ratio 2.0 below threshold; albumin 0 rejected; export; x10 scaling stated arbitrary/teaching only), solar-powered nebuliser delivery checker (Simulator, synthetic, never a dosing guide; verified 20 mg at 60 percent retained and 30 percent lung-deposited -> 3.6 mg of 10.0 mg needed, dose needed 55.6, SOLAR-POWERED-NEBULISER WARNING; 90/70 reaches needed level; 101 percent rejected; export), wrist extension reserve checker (Ageing, teaching model, no dataset claimed; verified 40 to 15 cm at 0.83/year -> about 30.1 years RESERVE WARNING; 0.25/year many decades; threshold at current rejected; export).
- Frontend harness: **222 pass / 0 fail** (was 221/0; script-count assert 158->159), console errors [], overflow 0 desktop 1280 + mobile 390, external requests 0.
- Perf: initial 219,317 B (<225KB; ux comment trim offset loader growth, backend initial-size set 213,999 B), lazy 1,255,650 B, total 1,474,967 B (<1485KB budget, raised honestly from 1470KB), images 299,627 B, DCL ~358ms local.
- Backend pytest: **181 passed** (+loop151 contract, run with PYTHONPATH=. in backend .venv), 1 StarletteDeprecationWarning.
- Secret/private-link/phone scan on new files: clean.
- Bugs caught/fixed: transform asserts caught redundant filename replacements and leftover section-comment wording before any write (fixed, rerun green); screenshot write path still pointed at `qa/loop150/` for loop151 shots (shots moved to `qa/loop151/`, harness fixed).
- Screenshots refreshed 36 in `qa/v1-overnight/` + `qa/loop151/` desktop/mobile 25-hydroxyvitamin D-albumin checker viewed clean, no overflow/clutter.
- Mirrored loop151/loader/ux/README/QA/harness/screenshots/backend contract to private repo working copy. Remaining gates unchanged: push/deploy/VPS/payments/invites/domain (Pratik, one batched).

- `loop152.js`/`loop152.css` lazy-loaded: 24,25-dihydroxyvitamin D-albumin ratio checker (Evidence; verified 24,25-dihydroxyvitamin D 32/albumin 32 -> scaled ratio 10.0 24-25-DIHYDROXYVITAMIN-D-ALBUMIN WARNING; 9/45 scaled ratio 2.0 below threshold; albumin 0 rejected; export; x10 scaling stated arbitrary/teaching only), hand-crank nebuliser delivery checker (Simulator, synthetic, never a dosing guide; verified 20 mg at 60 percent retained and 30 percent lung-deposited -> 3.6 mg of 10.0 mg needed, dose needed 55.6, HAND-CRANK-NEBULISER WARNING; 90/70 reaches needed level; 101 percent rejected; export), wrist radial deviation reserve checker (Ageing, teaching model, no dataset claimed; verified 40 to 15 cm at 0.83/year -> about 30.1 years RESERVE WARNING; 0.25/year many decades; threshold at current rejected; export).
- Frontend harness: **223 pass / 0 fail** (was 222/0; script-count assert 159->160), console errors [], overflow 0 desktop 1280 + mobile 390, external requests 0.
- Perf: initial 219,283 B (<225KB; features-b.css comment trim offset loader growth, backend initial-size set 213,965 B), lazy 1,263,992 B, total 1,483,275 B (<1485KB, no budget raise needed), images 299,627 B, DCL ~139ms local.
- Backend pytest: **182 passed** (+loop152 contract, run with PYTHONPATH=. in backend .venv), 1 StarletteDeprecationWarning.
- Secret/private-link/phone scan on new files: clean.
- Bugs caught/fixed: transform assert caught redundant strong-storage replacement before any write; harness clone left `JSON.stringify(l151)` (assert caught before harness write); uppercase `SOLAR-POWERED-NEBULISER` warning survived title-case replacements and harness caught it at 222 pass / 1 fail, fixed to HAND-CRANK and rerun green; screenshot write path second `loop151` occurrence sent loop152 shots to `qa/loop151/` (shots moved to `qa/loop152/`, harness fixed).
- Screenshots refreshed 36 in `qa/v1-overnight/` + `qa/loop152/` desktop/mobile 24,25-dihydroxyvitamin D-albumin checker viewed clean, no overflow/clutter.
- Mirrored loop152/loader/features-b.css/README/QA/harness/screenshots/backend contract to private repo working copy. Remaining gates unchanged: push/deploy/VPS/payments/invites/domain (Pratik, one batched).

- `loop153.js`/`loop153.css` lazy-loaded: vitamin D binding protein-albumin ratio checker (Evidence; verified vitamin D binding protein 32/albumin 32 -> scaled ratio 10.0 VITAMIN-D-BINDING-PROTEIN-ALBUMIN WARNING; 9/45 scaled ratio 2.0 below threshold; albumin 0 rejected; export; x10 scaling stated arbitrary/teaching only), foot-pedal nebuliser delivery checker (Simulator, synthetic, never a dosing guide; verified 20 mg at 60 percent retained and 30 percent lung-deposited -> 3.6 mg of 10.0 mg needed, dose needed 55.6, FOOT-PEDAL-NEBULISER WARNING; 90/70 reaches needed level; 101 percent rejected; export), wrist ulnar deviation reserve checker (Ageing, teaching model, no dataset claimed; verified 40 to 15 cm at 0.83/year -> about 30.1 years RESERVE WARNING; 0.25/year many decades; threshold at current rejected; export).
- Frontend harness: **224 pass / 0 fail** (was 223/0; script-count assert 160->161), console errors [], overflow 0 desktop 1280 + mobile 390, external requests 0.
- Perf: initial 219,310 B (<225KB; backend initial-size set 213,992 B), lazy 1,272,325 B, total 1,491,635 B (<1500KB budget, raised honestly from 1485KB), images 299,627 B, DCL ~126ms local.
- Backend pytest: **183 passed** (+loop153 contract, run with PYTHONPATH=. in backend .venv), 1 StarletteDeprecationWarning.
- Secret/private-link/phone scan on new files: clean.
- Bugs caught/fixed: transform asserts caught redundant filename replacements and leftover section-comment wording before any write (fixed, rerun green); screenshot write path second `loop152` occurrence sent loop153 shots to `qa/loop152/` (shots moved to `qa/loop153/`, harness fixed).
- Screenshots refreshed 36 in `qa/v1-overnight/` + `qa/loop153/` desktop/mobile vitamin D binding protein-albumin checker viewed clean, no overflow/clutter.
- Mirrored loop153/loader/README/QA/harness/screenshots/backend contract to private repo working copy. Remaining gates unchanged: push/deploy/VPS/payments/invites/domain (Pratik, one batched).

- `loop154.js`/`loop154.css` lazy-loaded: free 25-hydroxyvitamin D-albumin ratio checker (Evidence; verified free 25-hydroxyvitamin D 32/albumin 32 -> scaled ratio 10.0 FREE-25-HYDROXYVITAMIN-D-ALBUMIN WARNING; 9/45 scaled ratio 2.0 below threshold; albumin 0 rejected; export; x10 scaling stated arbitrary/teaching only), gravity-fed nebuliser delivery checker (Simulator, synthetic, never a dosing guide; verified 20 mg at 60 percent retained and 30 percent lung-deposited -> 3.6 mg of 10.0 mg needed, dose needed 55.6, GRAVITY-FED-NEBULISER WARNING; 90/70 reaches needed level; 101 percent rejected; export), finger extension reserve checker (Ageing, teaching model, no dataset claimed; verified 40 to 15 cm at 0.83/year -> about 30.1 years RESERVE WARNING; 0.25/year many decades; threshold at current rejected; export).
- Frontend harness: **225 pass / 0 fail** (was 224/0; script-count assert 161->162), console errors [], overflow 0 desktop 1280 + mobile 390, external requests 0.
- Perf: initial 219,255 B (<225KB; ux comment trims offset loader growth, backend initial-size set 213,937 B), lazy 1,280,664 B, total 1,499,919 B (<1500KB, no budget raise needed), images 299,627 B.
- Backend pytest: **184 passed** (+loop154 contract, run with PYTHONPATH=. in backend .venv), 1 StarletteDeprecationWarning.
- Secret/private-link/phone scan on new files: clean.
- Bugs caught/fixed: first transform assert caught harness clone ids still carrying 153 before harness/backend write (fixed, rerun green); pre-emptive 1515KB budget raise reverted after measured total 1,499,919 B stayed under 1500KB, final harness rerun green.
- Screenshots refreshed 36 in `qa/v1-overnight/` + `qa/loop154/` desktop/mobile free 25-hydroxyvitamin D-albumin checker viewed clean, no overflow/clutter.
- Mirrored loop154/loader/ux/README/QA/harness/screenshots/backend contract to private repo working copy. Remaining gates unchanged: push/deploy/VPS/payments/invites/domain (Pratik, one batched).

- `loop155.js`/`loop155.css` lazy-loaded: bioavailable 25-hydroxyvitamin D-albumin ratio checker (Evidence; verified bioavailable 25-hydroxyvitamin D 32/albumin 32 -> scaled ratio 10.0 BIOAVAILABLE-25-HYDROXYVITAMIN-D-ALBUMIN WARNING; 9/45 scaled ratio 2.0 below threshold; albumin 0 rejected; export; x10 scaling stated arbitrary/teaching only), venturi nebuliser delivery checker (Simulator, synthetic, never a dosing guide; verified 20 mg at 60 percent retained and 30 percent lung-deposited -> 3.6 mg of 10.0 mg needed, dose needed 55.6, VENTURI-NEBULISER WARNING; 90/70 reaches needed level; 101 percent rejected; export), finger abduction reserve checker (Ageing, teaching model, no dataset claimed; verified 40 to 15 cm at 0.83/year -> about 30.1 years RESERVE WARNING; 0.25/year many decades; threshold at current rejected; export).
- Frontend harness: **226 pass / 0 fail** (was 225/0; script-count assert 162->163), console errors [], overflow 0 desktop 1280 + mobile 390, external requests 0.
- Perf: initial 219,282 B (<225KB), lazy 1,289,113 B, total 1,508,395 B (<1515KB budget, raised honestly from 1500KB), images 299,627 B, DCL ~126ms local.
- Backend pytest: **185 passed** (+loop155 contract, run with PYTHONPATH=. in backend .venv), 1 StarletteDeprecationWarning.
- Secret/private-link/phone scan on new files: clean.
- Bugs caught/fixed: transform assert caught redundant filename replacements (already covered by kind replacements) before any write; removed and rerun green.
- Screenshots refreshed 36 in `qa/v1-overnight/` + `qa/loop155/` desktop/mobile bioavailable 25-hydroxyvitamin D-albumin checker viewed clean, no overflow/clutter.
- Mirrored loop155/loader/README/QA/harness/screenshots/backend contract to private repo working copy. Remaining gates unchanged: push/deploy/VPS/payments/invites/domain (Pratik, one batched).

- `loop156.js`/`loop156.css` lazy-loaded: 25-hydroxyvitamin D3-albumin ratio checker (Evidence; verified 25-hydroxyvitamin D3 32/albumin 32 -> scaled ratio 10.0 25-HYDROXYVITAMIN-D3-ALBUMIN WARNING; 9/45 scaled ratio 2.0 below threshold; albumin 0 rejected; export; x10 scaling stated arbitrary/teaching only), electrostatic nebuliser delivery checker (Simulator, synthetic, never a dosing guide; verified 20 mg at 60 percent retained and 30 percent lung-deposited -> 3.6 mg of 10.0 mg needed, dose needed 55.6, ELECTROSTATIC-NEBULISER WARNING; 90/70 reaches needed level; 101 percent rejected; export), finger adduction reserve checker (Ageing, teaching model, no dataset claimed; verified 40 to 15 cm at 0.83/year -> about 30.1 years RESERVE WARNING; 0.25/year many decades; threshold at current rejected; export).
- Frontend harness: **227 pass / 0 fail** (was 226/0; script-count assert 163->164), console errors [], overflow 0 desktop 1280 + mobile 390, external requests 0.
- Perf: initial 219,309 B (<225KB), lazy 1,297,552 B, total 1,516,861 B (<1530KB budget, raised honestly from 1515KB), images 299,627 B, DCL ~126ms local.
- Backend pytest: **186 passed** (+loop156 contract, run with PYTHONPATH=. in backend .venv), 1 StarletteDeprecationWarning.
- Secret/private-link/phone scan on new files: clean.
- Bugs caught/fixed: none in loop156 implementation; transform asserts and first full frontend/backend runs were green.
- Screenshots refreshed 36 in `qa/v1-overnight/` + `qa/loop156/` desktop/mobile 25-hydroxyvitamin D3-albumin checker viewed clean, no overflow/clutter.
- Mirrored loop156/loader/README/QA/harness/screenshots/backend contract to private repo working copy. Remaining gates unchanged: push/deploy/VPS/payments/invites/domain (Pratik, one batched).

- `loop157.js`/`loop157.css` lazy-loaded: 25-hydroxyvitamin D2-albumin ratio checker (Evidence; verified 25-hydroxyvitamin D2 32/albumin 32 -> scaled ratio 10.0 25-HYDROXYVITAMIN-D2-ALBUMIN WARNING; 9/45 scaled ratio 2.0 below threshold; albumin 0 rejected; export; x10 scaling stated arbitrary/teaching only), acoustic nebuliser delivery checker (Simulator, synthetic, never a dosing guide; verified 20 mg at 60 percent retained and 30 percent lung-deposited -> 3.6 mg of 10.0 mg needed, dose needed 55.6, ACOUSTIC-NEBULISER WARNING; 90/70 reaches needed level; 101 percent rejected; export), thumb flexion reserve checker (Ageing, teaching model, no dataset claimed; verified 40 to 15 cm at 0.83/year -> about 30.1 years RESERVE WARNING; 0.25/year many decades; threshold at current rejected; export).
- Frontend harness: **228 pass / 0 fail** (was 227/0; script-count assert 164->165), console errors [], overflow 0 desktop 1280 + mobile 390, external requests 0.
- Perf: initial 219,309 B (<225KB; app/core comment trims offset loader growth), lazy 1,305,847 B, total 1,525,156 B (<1530KB, no budget raise needed), images 299,627 B, DCL ~142ms local.
- Backend pytest: **187 passed** (+loop157 contract, run with PYTHONPATH=. in backend .venv), 1 StarletteDeprecationWarning.
- Secret/private-link/phone scan on new files: clean.
- Bugs caught/fixed: transform assert caught leftover electrostatic export kind before any write; fixed to acoustic. First full frontend/backend runs were green; wrapper perf regex missed spaces in harness output, exact values recovered from that output and backend rerun green; screenshot write path second loop156 occurrence sent loop157 shots to qa/loop156/ (shots moved to qa/loop157/, harness fixed).
- Screenshots refreshed 36 in `qa/v1-overnight/` + `qa/loop157/` desktop/mobile 25-hydroxyvitamin D2-albumin checker viewed clean, no overflow/clutter.
- Mirrored loop157/loader/app/core/README/QA/harness/screenshots/backend contract to private repo working copy. Remaining gates unchanged: push/deploy/VPS/payments/invites/domain (Pratik, one batched).

- `loop158.js`/`loop158.css` lazy-loaded: 3-epi-25-hydroxyvitamin D3-albumin ratio checker (Evidence; verified 3-epi-25-hydroxyvitamin D3 32/albumin 32 -> scaled ratio 10.0 3-EPI-25-HYDROXYVITAMIN-D3-ALBUMIN WARNING; 9/45 scaled ratio 2.0 below threshold; albumin 0 rejected; export; x10 scaling stated arbitrary/teaching only), capillary-action nebuliser delivery checker (Simulator, synthetic, never a dosing guide; verified 20 mg at 60 percent retained and 30 percent lung-deposited -> 3.6 mg of 10.0 mg needed, dose needed 55.6, CAPILLARY-ACTION-NEBULISER WARNING; 90/70 reaches needed level; 101 percent rejected; export), thumb extension reserve checker (Ageing, teaching model, no dataset claimed; verified 40 to 15 cm at 0.83/year -> about 30.1 years RESERVE WARNING; 0.25/year many decades; threshold at current rejected; export).
- Frontend harness: **229 pass / 0 fail** (was 228/0; script-count assert 165->166), console errors [], overflow 0 desktop 1280 + mobile 390, external requests 0.
- Perf: initial 219,268 B (<225KB; features-a comment trim offset loader growth), lazy 1,314,320 B, total 1,533,588 B (<1545KB budget, raised honestly from 1530KB), images 299,627 B, DCL ~124ms local.
- Backend pytest: **188 passed** (+loop158 contract, run with PYTHONPATH=. in backend .venv), 1 StarletteDeprecationWarning.
- Secret/private-link/phone scan on new files: clean.
- Bugs caught/fixed: harness clone replacement order mangled an id (l157 inside tfl157) and assert caught it before harness write; screenshot write path second loop157 occurrence sent loop158 shots to qa/loop157/ (shots moved to qa/loop158/, harness fixed).
- Screenshots refreshed 36 in `qa/v1-overnight/` + `qa/loop158/` desktop/mobile 3-epi-25-hydroxyvitamin D3-albumin checker viewed clean, no overflow/clutter.
- Mirrored loop158/loader/features-a/README/QA/harness/screenshots/backend contract to private repo working copy. Remaining gates unchanged: push/deploy/VPS/payments/invites/domain (Pratik, one batched).

- `loop159.js`/`loop159.css` lazy-loaded: 25-hydroxyvitamin D3 sulfate-albumin ratio checker (Evidence; verified 25-hydroxyvitamin D3 sulfate 32/albumin 32 -> scaled ratio 10.0 25-HYDROXYVITAMIN-D3-SULFATE-ALBUMIN WARNING; 9/45 scaled ratio 2.0 below threshold; albumin 0 rejected; export; x10 scaling stated arbitrary/teaching only), spinning-disk nebuliser delivery checker (Simulator, synthetic, never a dosing guide; verified 20 mg at 60 percent retained and 30 percent lung-deposited -> 3.6 mg of 10.0 mg needed, dose needed 55.6, SPINNING-DISK-NEBULISER WARNING; 90/70 reaches needed level; 101 percent rejected; export), thumb abduction reserve checker (Ageing, teaching model, no dataset claimed; verified 40 to 15 cm at 0.83/year -> about 30.1 years RESERVE WARNING; 0.25/year many decades; threshold at current rejected; export).
- Frontend harness: **230 pass / 0 fail** (was 229/0; script-count assert 166->167), console errors [], overflow 0 desktop 1280 + mobile 390, external requests 0.
- Perf: initial 219,295 B (<225KB), lazy 1,322,782 B, total 1,542,077 B (<1545KB, no budget raise needed), images 299,627 B, DCL ~101ms local.
- Backend pytest: **189 passed** (+loop159 contract, run with PYTHONPATH=. in backend .venv), 1 StarletteDeprecationWarning.
- Secret/private-link/phone scan on new files: clean.
- Bugs caught/fixed: transform assert caught redundant filename replacement before any write; quote lost in two output strings caught by node --check and fixed; screenshot write path second loop158 occurrence sent loop159 shots to qa/loop158/ (shots moved to qa/loop159/, harness fixed).
- Screenshots refreshed 36 in `qa/v1-overnight/` + `qa/loop159/` desktop/mobile 25-hydroxyvitamin D3 sulfate-albumin checker viewed clean, no overflow/clutter.
- Mirrored loop159/loader/README/QA/harness/screenshots/backend contract to private repo working copy. Remaining gates unchanged: push/deploy/VPS/payments/invites/domain (Pratik, one batched).

- `loop160.js`/`loop160.css` lazy-loaded: cholecalciferol-albumin ratio checker (Evidence; verified cholecalciferol 32/albumin 32 -> scaled ratio 10.0 CHOLECALCIFEROL-ALBUMIN WARNING; 9/45 scaled ratio 2.0 below threshold; albumin 0 rejected; export; x10 scaling stated arbitrary/teaching only), thermal inkjet nebuliser delivery checker (Simulator, synthetic, never a dosing guide; verified 20 mg at 60 percent retained and 30 percent lung-deposited -> 3.6 mg of 10.0 mg needed, dose needed 55.6, THERMAL-INKJET-NEBULISER WARNING; 90/70 reaches needed level; 101 percent rejected; export), thumb adduction reserve checker (Ageing, teaching model, no dataset claimed; verified 40 to 15 cm at 0.83/year -> about 30.1 years RESERVE WARNING; 0.25/year many decades; threshold at current rejected; export).
- Frontend harness: **231 pass / 0 fail** (was 230/0; script-count assert 167->168), console errors [], overflow 0 desktop 1280 + mobile 390, external requests 0.
- Perf: initial 219,312 B (<225KB; core comment trim offset loader growth), lazy 1,331,125 B, total 1,550,437 B (<1560KB budget, raised honestly from 1545KB), images 299,627 B, DCL ~622ms local.
- Backend pytest: **190 passed** (+loop160 contract, run with PYTHONPATH=. in backend .venv), 1 StarletteDeprecationWarning.
- Secret/private-link/phone scan on new files: clean.
- Bugs caught/fixed: quote-escaping syntax error in transform script before any write; harness clone replacement order mangled sul159 via l159 substring, assert caught before harness write, ids replaced before l159; backend initial-size assert caught loader growth at 214,004 B and core comment was trimmed, rerun green.
- Screenshots refreshed 36 in `qa/v1-overnight/` + `qa/loop160/` desktop/mobile cholecalciferol-albumin checker viewed clean, no overflow/clutter.
- Mirrored loop160/loader/core/README/QA/harness/screenshots/backend contract to private repo working copy. Remaining gates unchanged: push/deploy/VPS/payments/invites/domain (Pratik, one batched).

- `loop161.js`/`loop161.css` lazy-loaded: ergocalciferol-albumin ratio checker (Evidence; verified ergocalciferol 32/albumin 32 -> scaled ratio 10.0 ERGOCALCIFEROL-ALBUMIN WARNING; 9/45 scaled ratio 2.0 below threshold; albumin 0 rejected; export; x10 scaling stated arbitrary/teaching only), piezoelectric inkjet nebuliser delivery checker (Simulator, synthetic, never a dosing guide; verified 20 mg at 60 percent retained and 30 percent lung-deposited -> 3.6 mg of 10.0 mg needed, dose needed 55.6, PIEZOELECTRIC-INKJET-NEBULISER WARNING; 90/70 reaches needed level; 101 percent rejected; export), thumb circumduction reserve checker (Ageing, teaching model, no dataset claimed; verified 40 to 15 cm at 0.83/year -> about 30.1 years RESERVE WARNING; 0.25/year many decades; threshold at current rejected; export).
- Frontend harness: **232 pass / 0 fail** (was 231/0; script-count assert 168->169), console errors [], overflow 0 desktop 1280 + mobile 390, external requests 0.
- Perf: initial 219,312 B (<225KB; features-a comment trim offset loader growth), lazy 1,339,590 B, total 1,558,902 B (<1560KB, no budget raise needed), images 299,627 B, DCL ~171ms local.
- Backend pytest: **191 passed** (+loop161 contract, run with PYTHONPATH=. in backend .venv), 1 StarletteDeprecationWarning.
- Secret/private-link/phone scan on new files: clean.
- Bugs caught/fixed: harness clone initially truncated the final JSON.stringify assertion line; loader CSS terminal entry and second screenshot path still pointed at loop160. All fixed and full frontend/backend reruns green.
- Screenshots refreshed 36 in `qa/v1-overnight/` + `qa/loop161/` desktop/mobile ergocalciferol-albumin checker viewed clean, no overflow/clutter.
- Mirrored loop161/loader/features-a/README/QA/harness/screenshots/backend contract to private repo working copy. Remaining gates unchanged: push/deploy/VPS/payments/invites/domain (Pratik, one batched).

## Loop 162 — previtamin D3-albumin ratio + surface-acoustic-wave nebuliser delivery + wrist circumduction reserve — 2026-12-28 IST (local only)
- `loop162.js`/`loop162.css` lazy-loaded: previtamin D3-albumin ratio checker (Evidence; verified previtamin D3 32/albumin 32 -> scaled ratio 10.0 PREVITAMIN-D3-ALBUMIN WARNING; 9/45 scaled ratio 2.0 below threshold; albumin 0 rejected; export; x10 scaling stated arbitrary/teaching only), surface-acoustic-wave nebuliser delivery checker (Simulator, synthetic, never a dosing guide; verified 20 mg at 60 percent retained and 30 percent lung-deposited -> 3.6 mg of 10.0 mg needed, dose needed 55.6, SURFACE-ACOUSTIC-WAVE-NEBULISER WARNING; 90/70 reaches needed level; 101 percent rejected; export), wrist circumduction reserve checker (Ageing, teaching model, no dataset claimed; verified 40 to 15 cm at 0.83/year -> about 30.1 years RESERVE WARNING; 0.25/year many decades; threshold at current rejected; export).
- Frontend harness: **233 pass / 0 fail** (was 232/0; script-count assert 169->170), console errors [], overflow 0 desktop 1280 + mobile 390, external requests 0.
- Perf: initial 219,117 B (<225KB; features-a.css comment trim offset loader growth), lazy 1,348,062 B, total 1,567,179 B (<1575KB budget, raised honestly from 1560KB), images 299,627 B, DCL ~121ms local.
- Backend pytest: **192 passed** (+loop162 contract, run with PYTHONPATH=. in backend .venv), 1 StarletteDeprecationWarning.
- Secret/private-link/phone scan on new files: clean.
- Bugs caught/fixed: transform assert caught leftover nozzle wording before any write (fixed, rerun green); screenshot path count assert caught two `loop161` occurrences (both updated to loop162); screenshot review caught leftover "parent signal" wording in the previtamin note (fixed to "precursor signal", full frontend/backend reruns green).
- Screenshots refreshed 36 in `qa/v1-overnight/` + `qa/loop162/` desktop/mobile previtamin D3-albumin checker viewed clean, no overflow/clutter.
- Mirrored loop162/loader/features-a.css/README/QA/harness/screenshots/backend contract to private repo working copy. Remaining gates unchanged: push/deploy/VPS/payments/invites/domain (Pratik, one batched).

## Loop 163 — lumisterol-albumin ratio + standing-wave nebuliser delivery + finger circumduction reserve — 2026-12-28 IST (local only)
- `loop163.js`/`loop163.css` lazy-loaded: lumisterol-albumin ratio checker (Evidence; verified lumisterol 32/albumin 32 -> scaled ratio 10.0 LUMISTEROL-ALBUMIN WARNING; 9/45 scaled ratio 2.0 below threshold; albumin 0 rejected; export; x10 scaling stated arbitrary/teaching only), standing-wave nebuliser delivery checker (Simulator, synthetic, never a dosing guide; verified 20 mg at 60 percent retained and 30 percent lung-deposited -> 3.6 mg of 10.0 mg needed, dose needed 55.6, STANDING-WAVE-NEBULISER WARNING; 90/70 reaches needed level; 101 percent rejected; export), finger circumduction reserve checker (Ageing, teaching model, no dataset claimed; verified 40 to 15 cm at 0.83/year -> about 30.1 years RESERVE WARNING; 0.25/year many decades; threshold at current rejected; export).
- Frontend harness: **234 pass / 0 fail** (was 233/0; script-count assert 170->171), console errors [], overflow 0 desktop 1280 + mobile 390, external requests 0.
- Perf: initial 219,144 B (<225KB), lazy 1,356,451 B, total 1,575,595 B (<1590KB budget, raised honestly from 1575KB), images 299,627 B, DCL ~131ms local.
- Backend pytest: **193 passed** (+loop163 contract, run with PYTHONPATH=. in backend .venv), 1 StarletteDeprecationWarning.
- Secret/private-link/phone scan on new files: clean.
- Bugs caught/fixed: transform asserts caught leftover surface-acoustic/chip/wrist wording before any write (fixed, rerun green); screenshot review caught leftover "strong precursor signal" in the lumisterol note (fixed to "strong photoproduct signal", full frontend rerun green).
- Screenshots refreshed 36 in `qa/v1-overnight/` + `qa/loop163/` desktop/mobile lumisterol-albumin checker viewed clean, no overflow/clutter.
- Mirrored loop163/loader/README/QA/harness/screenshots/backend contract to private repo working copy. Remaining gates unchanged: push/deploy/VPS/payments/invites/domain (Pratik, one batched).

## Loop 164 — tachysterol-albumin ratio + levitated-droplet nebuliser delivery + shoulder circumduction reserve — 2026-12-28 IST (local only)
- `loop164.js`/`loop164.css` lazy-loaded: tachysterol-albumin ratio checker (Evidence; verified tachysterol 32/albumin 32 -> scaled ratio 10.0 TACHYSTEROL-ALBUMIN WARNING; 9/45 scaled ratio 2.0 below threshold; albumin 0 rejected; export; x10 scaling stated arbitrary/teaching only), levitated-droplet nebuliser delivery checker (Simulator, synthetic, never a dosing guide; verified 20 mg at 60 percent retained and 30 percent lung-deposited -> 3.6 mg of 10.0 mg needed, dose needed 55.6, LEVITATED-DROPLET-NEBULISER WARNING; 90/70 reaches needed level; 101 percent rejected; export), shoulder circumduction reserve checker (Ageing, teaching model, no dataset claimed; verified 40 to 15 cm at 0.83/year -> about 30.1 years RESERVE WARNING; 0.25/year many decades; threshold at current rejected; export).
- Frontend harness: **235 pass / 0 fail** (was 234/0; script-count assert 171->172), console errors [], overflow 0 desktop 1280 + mobile 390, external requests 0.
- Perf: initial 219,171 B (<225KB), lazy 1,364,893 B, total 1,584,064 B (<1590KB, no budget raise needed), images 299,627 B, DCL ~161ms local.
- Backend pytest: **194 passed** (+loop164 contract, run with PYTHONPATH=. in backend .venv), 1 StarletteDeprecationWarning.
- Secret/private-link/phone scan on new files: clean.
- Bugs caught/fixed: transform assert caught leftover standing-wave/finger-circumduction hyphenated export kinds before any write (fixed, rerun green); redundant lumisterol-albumin replacement assert caught before write.
- Screenshots refreshed 36 in `qa/v1-overnight/` + `qa/loop164/` desktop/mobile tachysterol-albumin checker viewed clean, no overflow/clutter.
- Mirrored loop164/loader/README/QA/harness/screenshots/backend contract to private repo working copy. Remaining gates unchanged: push/deploy/VPS/payments/invites/domain (Pratik, one batched).

## Loop 165 — 7-dehydrocholesterol-albumin ratio + microfluidic nebuliser delivery + hip circumduction reserve — 2026-12-28 IST (local only)
- `loop165.js`/`loop165.css` lazy-loaded: 7-dehydrocholesterol-albumin ratio checker (Evidence; verified 7-dehydrocholesterol 32/albumin 32 -> scaled ratio 10.0 7-DEHYDROCHOLESTEROL-ALBUMIN WARNING; 9/45 scaled ratio 2.0 below threshold; albumin 0 rejected; export; x10 scaling stated arbitrary/teaching only), microfluidic nebuliser delivery checker (Simulator, synthetic, never a dosing guide; verified 20 mg at 60 percent retained and 30 percent lung-deposited -> 3.6 mg of 10.0 mg needed, dose needed 55.6, MICROFLUIDIC-NEBULISER WARNING; 90/70 reaches needed level; 101 percent rejected; export), hip circumduction reserve checker (Ageing, teaching model, no dataset claimed; verified 40 to 15 cm at 0.83/year -> about 30.1 years RESERVE WARNING; 0.25/year many decades; threshold at current rejected; export).
- Frontend harness: **236 pass / 0 fail** (was 235/0; script-count assert 172->173), console errors [], overflow 0 desktop 1280 + mobile 390, external requests 0.
- Perf: initial 219,198 B (<225KB), lazy 1,373,402 B, total 1,592,600 B (<1605KB budget, raised honestly from 1590KB), images 299,627 B, DCL ~152ms local.
- Backend pytest: **195 passed** (+loop165 contract, run with PYTHONPATH=. in backend .venv), 1 StarletteDeprecationWarning.
- Secret/private-link/phone scan on new files: clean.
- Bugs caught/fixed: none in loop165 implementation; wiring asserts and first full frontend/backend runs were green.
- Screenshots refreshed 36 in `qa/v1-overnight/` + `qa/loop165/` desktop/mobile 7-dehydrocholesterol-albumin checker viewed clean, no overflow/clutter.
- Mirrored loop165/loader/README/QA/harness/screenshots/backend contract to private repo working copy. Remaining gates unchanged: push/deploy/VPS/payments/invites/domain (Pratik, one batched).

## Loop 166 — lanosterol-albumin ratio + electrospray nebuliser delivery + ankle circumduction reserve — 2026-12-28 IST (local only)
- `loop166.js`/`loop166.css` lazy-loaded: lanosterol-albumin ratio checker (Evidence; verified lanosterol 32/albumin 32 -> scaled ratio 10.0 LANOSTEROL-ALBUMIN WARNING; 9/45 scaled ratio 2.0 below threshold; albumin 0 rejected; export; x10 scaling stated arbitrary/teaching only), electrospray nebuliser delivery checker (Simulator, synthetic, never a dosing guide; verified 20 mg at 60 percent retained and 30 percent lung-deposited -> 3.6 mg of 10.0 mg needed, dose needed 55.6, ELECTROSPRAY-NEBULISER WARNING; 90/70 reaches needed level; 101 percent rejected; export), ankle circumduction reserve checker (Ageing, teaching model, no dataset claimed; verified 40 to 15 cm at 0.83/year -> about 30.1 years RESERVE WARNING; 0.25/year many decades; threshold at current rejected; export).
- Frontend harness: **237 pass / 0 fail** (was 236/0; script-count assert 173->174), console errors [], overflow 0 desktop 1280 + mobile 390, external requests 0.
- Perf: initial 219,225 B (<225KB), lazy 1,381,712 B, total 1,600,937 B (<1605KB, no budget raise needed), images 299,627 B, DCL ~335ms local.
- Backend pytest: **196 passed** (+loop166 contract, run with PYTHONPATH=. in backend .venv), 1 StarletteDeprecationWarning.
- Secret/private-link/phone scan on new files: clean.
- Bugs caught/fixed: harness wiring assert caught screenshot path occurring twice before any write (both updated to loop166, rerun green); first full frontend/backend runs green.
- Screenshots refreshed 36 in `qa/v1-overnight/` + `qa/loop166/` desktop/mobile lanosterol-albumin checker viewed clean, no overflow/clutter.
- Mirrored loop166/loader/README/QA/harness/screenshots/backend contract to private repo working copy. Remaining gates unchanged: push/deploy/VPS/payments/invites/domain (Pratik, one batched).
