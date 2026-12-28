"use strict";
/* Iteration 4 expansion: traps to 50, real-data examples, paper samples,
   ageing explainers, course depth, moat-vs-data. Local only, no network. */
(function(){
var esc=(window.PO&&PO.esc)||function(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});};
var store=(window.PO&&PO.store)||{get:function(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}},set:function(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
function $(s){return document.querySelector(s);} function $$(s){return Array.prototype.slice.call(document.querySelectorAll(s));}
function sectionAfter(anchorId,id,title,sub){
  var a=document.getElementById(anchorId); if(!a||document.getElementById(id))return null;
  var d=document.createElement("div"); d.id=id; d.className="expand-block";
  d.innerHTML='<h3>'+esc(title)+'</h3>'+(sub?'<p class="note">'+esc(sub)+'</p>':"");
  a.appendChild(d); return d;
}

/* ---------- 1. Arena Round 3: 25 more traps -> 50 total ---------- */
var R3=[
["R3-01 · Denominator switch","stats","Signal in 80% of responders; responders are 5% of patients. Claim: works in 80%.","Denominator trap: 80% of 5% = 4% overall. Always restate as x/N of everyone enrolled."],
["R3-02 · Surrogate swap","stats","Tumour shrinks on scan; survival unchanged. Claim: patients live longer.","Surrogate endpoint trap: shrinkage is not survival. Demand the outcome that matters."],
["R3-03 · Immortal time","stats","Patients who got drug at month 6 live longer than those who never got it.","Immortal-time bias: they had to survive 6 months to get it. Align time zero."],
["R3-04 · Regression to mean","stats","Worst biomarker group improves most after any intervention.","Regression to the mean: extremes drift back alone. Need a control arm with same selection."],
["R3-05 · Cherry-picked subgroup","stats","Overall null; one of 40 subgroups p=0.03. Claim: works in that group.","Subgroup multiplicity: pre-specify, test interaction, replicate before believing."],
["R3-06 · Missing normal, again","contrast","Tumour RNA high; no matched normal measured. Claim: rogue-only signal.","No normal contrast = no selectivity claim. Paired probe or it is a guess."],
["R3-07 · Protein without display","badge","Mutated protein made inside cell; HLA display never measured. Claim: immune-visible.","Badge chain breaks: made ≠ chopped ≠ displayed ≠ recognised. Measure display directly."],
["R3-08 · HLA loss escape","badge","Badge present, but rogue cells lost one HLA copy. Claim: vaccine covers all.","HLA loss is an escape route. Audit allele-specific display + hidden fraction."],
["R3-09 · Blood volume","blood","ctDNA absent in 2 mL blood. Claim: MRD negative.","Sampling trap: molecules are Poisson; volume sets the floor. Report molecules interrogated."],
["R3-10 · Shedding desert","blood","Brain tumour, blood ctDNA zero. Claim: no tumour.","Low-shedding site trap: blood is a biased river. Site + shedding rate belong in the model."],
["R3-11 · Clonal haematopoiesis","blood","Blood mutation found; also present in white blood cells. Claim: tumour signal.","CHIP trap: blood cells themselves carry mutations with ageing. Paired white-cell control needed."],
["R3-12 · Germline echo","contrast","Variant in tumour at 50% fraction, also in saliva. Claim: somatic target.","Germline echo: ~50% in every tissue = inherited, not rogue-only. Matched normal kills it."],
["R3-13 · Copy-number mirage","contrast","Gene amplified in bulk sample that is 30% tumour purity. Claim: every rogue cell amplified.","Purity trap: bulk averages hide per-cell truth. Correct for purity/ploidy or measure single cells."],
["R3-14 · Neighbourhood shield","delivery","Drug kills rogue cells in dish; stroma blocks it in tissue. Claim: ready for patients.","Delivery trap: neighbourhood is part of the target. Measure reach in tissue, not dish."],
["R3-15 · Sanctuary site","delivery","Blood and body clear; rogue cells persist behind blood-brain barrier.","Sanctuary trap: observability and delivery must cover every compartment, or residual returns."],
["R3-16 · Sleeping cell","hidden","Treatment kills dividing cells; dormant cells survive and wake years later.","Hidden-cell trap: division-targeting misses sleepers. Dormancy state needs its own audit."],
["R3-17 · State switch","hidden","Rogue cells switch lineage under pressure; original badge disappears.","Plasticity trap: identity is a state, not a stamp. Track state transitions, not one marker."],
["R3-18 · Resistance pre-exists","hidden","Resistant clone at 0.01% before treatment dominates after.","Pre-existing resistance: deep baseline sequencing + combination design, not surprise."],
["R3-19 · Ageing confound","ageing","Old tissue shows signal; young rogue tissue does not. Claim: cancer signal.","Ageing confound: platform decline mimics rogue signal. Age-matched normal contrast required."],
["R3-20 · Senescence double-edge","ageing","Removing zombie cells helps tissue; also removes a brake on rogue growth in one model.","Double-edge trap: senescence is both alarm and brake. Context + timing decide."],
["R3-21 · Clock reversal claim","ageing","Epigenetic clock moves younger after supplement; function unmeasured. Claim: ageing reversed.","Surrogate clock trap: clock ≠ healthspan. Demand function, frailty, disease endpoints."],
["R3-22 · Cell-line celebrity","model","Works in one famous cell line, fails in 9 others. Claim: universal mechanism.","Model trap: one line is one patient-like context. Panel + primary models before generalising."],
["R3-23 · Mouse-to-human gap","model","Cures mice with human tumours and no immune system. Claim: immune therapy works.","Model mismatch: no police in the model, police claim in the headline. Match model to claim."],
["R3-24 · Dose fantasy","safety","Selective at 100x human-achievable dose. Claim: therapeutic window exists.","Exposure trap: selectivity at impossible dose is no window. Anchor to achievable exposure."],
["R3-25 · Ledger amnesia","moat","Team reports 3 successful predictions; 17 failed ones were never recorded.","Ledger trap: unrecorded failures inflate skill. Pre-register + keep corrections — that is the moat."]];
(function(){
  var host=$("#arenaExtra"); if(!host)return;
  var marks=store.get("po_arena3",{}); if(!marks||typeof marks!=="object"||Array.isArray(marks))marks={};
  var wrap=document.createElement("div"); wrap.id="arenaRound3";
  wrap.innerHTML='<h3>Arena round 3 — 25 more traps (75 total)</h3>'+
   '<p class="note">Categories: stats · contrast · badge · blood · delivery · hidden · ageing · model · safety · moat. Synthetic teaching cases; verdicts state the audit that would flip them.</p>'+
   '<div class="row wrap"><label>Filter traps <input id="r3q" type="search" placeholder="blood, badge, ageing…" autocomplete="off"></label>'+
   '<span class="note" id="r3Score" role="status" aria-live="polite"></span><span class="note" id="r3Count" role="status" aria-live="polite"></span></div>'+
   '<div class="grid" id="r3Grid">'+R3.map(function(c,i){
     return '<article class="card" data-r3card="'+i+'" data-cat="'+esc(c[1])+'"><span class="tag syn">SYNTHETIC · '+esc(c[1].toUpperCase())+'</span><h3>'+esc(c[0])+'</h3><p>'+esc(c[2])+'</p>'+
     '<button class="btn ghost" data-r3="'+i+'" aria-expanded="false" aria-controls="v3_'+i+'">Reveal verdict</button>'+
     '<div class="verdict" id="v3_'+i+'" hidden><p>'+esc(c[3])+'</p><p class="note"><b>Falsify it:</b> name the measurement, control, denominator or normal contrast that would flip this verdict — before marking yourself.</p>'+
     '<div class="row"><button class="btn gold" data-m3="'+i+':1" aria-pressed="'+(marks[i]===1)+'">I got it</button><button class="btn ghost" data-m3="'+i+':0" aria-pressed="'+(marks[i]===0)+'">I missed</button></div></div></article>';
   }).join("")+'</div><p class="note" id="r3Empty" hidden>No traps match that filter. Clear it to see all 25.</p>';
  host.appendChild(wrap);
  function score(){var v=Object.keys(marks).map(function(k){return marks[k];}).filter(function(x){return x===0||x===1;});
    $("#r3Score").textContent=v.length?("Round 3: "+v.reduce(function(a,b){return a+b;},0)+"/"+v.length+" marked (saved locally). Total arena: 75 traps."):"Progress saved locally. Total arena: 75 traps.";}
  $$("[data-r3]").forEach(function(b){b.onclick=function(){var el=$("#v3_"+b.dataset.r3);el.hidden=false;b.setAttribute("aria-expanded","true");b.hidden=true;};});
  $$("[data-m3]").forEach(function(b){b.onclick=function(){var p=b.dataset.m3.split(":");marks[p[0]]=+p[1];store.set("po_arena3",marks);
    $$("[data-m3]").forEach(function(x){if(x.dataset.m3.split(":")[0]===p[0])x.setAttribute("aria-pressed",String(x===b));});score();};});
  $("#r3q").addEventListener("input",function(){
    var q=this.value.trim().toLowerCase(),shown=0;
    $$("[data-r3card]").forEach(function(card){var c=R3[+card.dataset.r3card];
      var hit=!q||(c[0]+" "+c[1]+" "+c[2]).toLowerCase().indexOf(q)>-1;
      card.style.display=hit?"":"none"; if(hit)shown++;});
    $("#r3Empty").hidden=shown>0;
    $("#r3Count").textContent=shown+" of 25 round-3 traps shown.";
  });
  $("#r3Count").textContent="25 of 25 round-3 traps shown."; score();
})();

/* ---------- 2. Hypothesis examples from real aggregate data ---------- */
(function(){
  var host=sectionAfter("audit","auditExamples","Worked examples — real aggregate data, honest gaps",
    "Each loads the audit form. Numbers are pooled TCGA PanCancer Atlas aggregate counts via cBioPortal (orientation only, not per-cancer or per-patient). Score readiness, then read the flags: the missing evidence is the lesson.");
  if(!host)return;
  var S=window.EVIDENCE_SNAPSHOT, genes={};
  if(S&&S.genes)S.genes.forEach(function(g){genes[g.symbol]=g;});
  function n(sym,field){var g=genes[sym];return g?g[field]:"?";}
  var EX=[
   ["MTAP missing page","Missing page","MTAP",
    "Rogue cells that deeply delete MTAP ("+n("MTAP","deepDeletionSamples")+"/"+n("MTAP","cnaProfiledSamples")+" = "+n("MTAP","deepDeletionPct")+"% pooled deep deletion; mutation only "+n("MTAP","mutationFrequencyPct")+"%) depend on a salvage bridge good cells do not need, so closing that bridge selectively exposes them.",
    "Deep deletion (0 copies) vs good cells retaining copies; RNA/protein absence must be confirmed per cancer, clonality unknown from pooled data.",
    "Unknown: neighbourhood reach + sanctuary sites unmeasured.","Subclone without deletion escapes; CDKN2A/B co-deletion confounds which page matters.",
    "Isogenic MTAP-deleted vs restored pairs: if restored cells die equally, hypothesis is dead."],
   ["CDKN2A neighbourhood","Missing page","CDKN2A, CDKN2B, MTAP",
    "CDKN2A deep deletion ("+n("CDKN2A","deepDeletionPct")+"% pooled) and CDKN2B ("+n("CDKN2B","deepDeletionPct")+"%) often fall with MTAP ("+n("MTAP","deepDeletionPct")+"%); the dependency may belong to a neighbour, not the named gene.",
    "Co-deletion pattern in aggregate; per-cell co-occurrence and which loss creates dependency are unproven.",
    "Not yet a delivery claim — first separate the neighbours.","Attributing effect to wrong page; partial deletions.",
    "Restore each gene separately in deleted cells; only the true dependency rescues."],
   ["TP53 frequency trap","Cell state","TP53",
    "TP53 is mutated in "+n("TP53","mutatedSamplesNonSilent")+"/"+n("TP53","sequencedSamples")+" = "+n("TP53","mutationFrequencyPct")+"% pooled — the most frequent here — therefore it is the best audit target.",
    "Frequency is real; rogue-vs-normal safety contrast is not: good cells need TP53, and mutations are many different spellings.",
    "No selective delivery shown.","Badge diversity: each spelling may display differently or not at all.",
    "Show a mutant-only signal with normal cells spared at achievable exposure, or drop it."],
   ["EGFR extra copies","Cell state","EGFR",
    "EGFR amplification ("+n("EGFR","amplificationPct")+"% pooled, deep deletion "+n("EGFR","deepDeletionPct")+"%) marks rogue cells for selective audit.",
    "Extra copies vs normal copy number; good tissues also use EGFR, so dose window is the whole question.",
    "Tissue reach vs skin/gut exposure unmeasured in this data.","Low-amplification subclones below threshold escape.",
    "Per-cell copy number vs normal tissue expression at same exposure; no window = no claim."],
   ["BAP1 badge leap","Strange badge","BAP1",
    "BAP1 mutated in "+n("BAP1","mutationFrequencyPct")+"% pooled, therefore a strange badge is displayed for immune police.",
    "Mutation frequency only. Protein made, chopped, HLA-displayed, T-cell recognised: each step unmeasured here.",
    "Police must reach neighbourhood; exhaustion/calming unmeasured.","HLA loss, badge loss, low display copy number.",
    "Direct HLA-display measurement (immunopeptidomics) + T-cell killing with normal control."],
   ["KRAS spelling audit","Strange badge","KRAS",
    "KRAS mutated in "+n("KRAS","mutationFrequencyPct")+"% pooled (amplification "+n("KRAS","amplificationPct")+"%); specific spellings may create rogue-only badges or dependencies.",
    "Pooled mutation % mixes many spellings and cancers; allele-specific contrast required.",
    "Intracellular target: delivery/display route must be proven, not assumed.","Allele heterogeneity; normal KRAS in good cells.",
    "Allele-by-allele display/dependency audit with matched normal; pooled % alone falsifies nothing."]];
  var grid=document.createElement("div"); grid.className="grid";
  grid.innerHTML=EX.map(function(e,i){
    return '<article class="card"><span class="tag real">ACTUAL AGGREGATE DATA</span><h3>'+esc(e[0])+'</h3><p>'+esc(e[3])+'</p>'+
    '<button class="btn ghost" data-ex="'+i+'">Load into audit form</button></article>';}).join("");
  host.appendChild(grid);
  var msg=document.createElement("p"); msg.className="note"; msg.id="auditExMsg"; msg.setAttribute("role","status"); msg.setAttribute("aria-live","polite");
  host.appendChild(msg);
  $$("[data-ex]").forEach(function(b){b.onclick=function(){
    var e=EX[+b.dataset.ex];
    var set=function(id,v){var el=document.getElementById(id);if(el){el.value=v;el.dispatchEvent(new Event("input",{bubbles:true}));}};
    set("fHypothesis",e[3]); set("fSignal",e[1]); set("fGenes",e[2]); set("fContrast",e[4]);
    set("fDelivery",e[5]); set("fHidden",e[6]); set("fFalsify",e[7]);
    msg.textContent="Loaded: "+e[0]+". Now score audit readiness — expect flags where evidence is pooled or missing.";
    var f=document.getElementById("auditForm"); if(f)f.scrollIntoView({block:"start"});
    var h=document.getElementById("fHypothesis"); if(h)h.focus({preventScroll:true});
  };});
})();

/* ---------- 3. Paper audit sample library (synthetic, labelled) ---------- */
(function(){
  var host=sectionAfter("paper","paperSamples","Sample library — synthetic papers to practise on",
    "All four are invented teaching samples (example.org sources). Load one, run the audit, compare scores: strong vs hype vs prevalence vs batch-effect.");
  if(!host)return;
  var SAMPLES=[
   ["Strong: paired, controlled, replicated","Synthetic sample A — paired tumour-normal audit signal with controls",
    "We studied 412 paired tumour and matched normal samples across 3 cohorts. Pre-registered analysis, blinded processing, randomised batches. Signal present in 61% of tumours (251/412) and 2% of matched normals (8/412), 95% CI reported. Negative controls and restored-page controls behaved as predicted. Independent replication cohort n=203 confirmed direction. Limitations: late-stage enrichment, delivery untested. Data and code available."],
   ["Hype: miracle claim, no controls","Synthetic sample B — breakthrough cure announcement",
    "Breakthrough! Our revolutionary compound cured cancer in all mice with no side effects, a miracle result. 100% success, guaranteed. No control group details, no sample size, no statistics, no normal tissue comparison. Patients should demand access now. Secret formula, data not shared."],
   ["Prevalence: accurate test, wrong population","Synthetic sample C — blood test accuracy claim",
    "Our blood test is 99% sensitive and 99% specific in 200 late-stage patients and 200 healthy young controls. We claim population screening will work. Prevalence in screening population is 0.1%. No early-stage samples, no age-matched controls, no PPV calculation, no follow-up of false positives."],
   ["Batch effect: perfect separation, broken design","Synthetic sample D — perfect classifier",
    "Classifier separates rogue from good samples with 100% accuracy in n=80. Rogue samples were collected at Hospital A in 2019, good samples at Hospital B in 2023, processed with different kits. No held-out validation, no blinding, no batch correction. Claim: clinical-ready diagnostic."]];
  var grid=document.createElement("div"); grid.className="grid";
  grid.innerHTML=SAMPLES.map(function(s,i){
    return '<article class="card"><span class="tag syn">SYNTHETIC SAMPLE</span><h3>'+esc(s[0])+'</h3><p>'+esc(s[2].slice(0,140))+'…</p>'+
    '<button class="btn ghost" data-sample="'+i+'">Load sample '+"ABCD"[i]+'</button></article>';}).join("");
  host.appendChild(grid);
  var msg=document.createElement("p"); msg.className="note"; msg.id="paperSampleMsg"; msg.setAttribute("role","status"); msg.setAttribute("aria-live","polite");
  host.appendChild(msg);
  $$("[data-sample]").forEach(function(b){b.onclick=function(){
    var s=SAMPLES[+b.dataset.sample];
    var set=function(id,v){var el=document.getElementById(id);if(el){el.value=v;el.dispatchEvent(new Event("input",{bubbles:true}));}};
    set("pa-title",s[1]); set("pa-source","https://example.org/synthetic-sample-"+"abcd"[+b.dataset.sample]); set("pa-text",s[2]);
    msg.textContent="Loaded synthetic sample "+"ABCD"[+b.dataset.sample]+" ("+s[0]+"). Run the paper audit and read every flag.";
    var t=document.getElementById("pa-title"); if(t){t.scrollIntoView({block:"center"});t.focus({preventScroll:true});}
  };});
})();

/* ---------- 4. Ageing explainers ---------- */
(function(){
  var host=sectionAfter("ageing","ageingExplainers","Ageing explainers — platform decline, six lenses",
    "Teaching explainers only; no real ageing dataset is loaded yet, so no numbers are claimed. Each ends with the audit question that would make it data.");
  if(!host)return;
  var CARDS=[
   ["Senescence · zombie cells","Cells that stop dividing but refuse death, shouting inflammatory signals (SASP) at neighbours.","Lesson 8 stamps + Wave 6 proposal","Which zombie signal is cause, which is alarm — and does removing it wake rogue families?"],
   ["Epigenetic bookmarks","Chemical bookmarks on DNA pages drift with age; clocks read the drift pattern.","Wave 6 proposal","Does moving the clock move function, or only the bookmark pattern?"],
   ["Inflammageing","Police force ages: slower, noisier, chronic low-grade inflammation.","Lesson 6 immune police","Can we calm noise without blinding police to rogue badges?"],
   ["Stem-cell niche","The stamp's neighbourhood ages too: signals that tell stamps when to print weaken.","Lesson 8 smart stamps","Is the stamp worn, or is its neighbourhood giving bad orders? Paired measurement decides."],
   ["Proteostasis · worker quality","Protein workers misfold and clog; clean-up crews fall behind.","Lesson 2 protein worker","Which clog is toxic, which is protective storage?"],
   ["Mitochondria · energy wall","Power stations leak and decline; energy pattern shifts in old and rogue cells.","Lesson 7 mitochondria/ATP","Can energy pattern audit rogue cells without starving good tissue?"]];
  var grid=document.createElement("div"); grid.className="grid";
  grid.innerHTML=CARDS.map(function(c){
    return '<article class="card"><span class="tag syn">TEACHING · NO DATASET YET</span><h3>'+esc(c[0])+'</h3><p>'+esc(c[1])+'</p>'+
    '<p class="note">Builds on: '+esc(c[2])+'</p><p><b>Research question:</b> '+esc(c[3])+'</p></article>';}).join("");
  host.appendChild(grid);
})();

/* ---------- 5. Course depth: wave deep-dives ---------- */
(function(){
  var host=sectionAfter("course","courseDepth","Go deeper — wave deep-dive checklists",
    "For each wave: the audit skill to practise in this lab, and the trap round that tests it. Progress is your lesson checkboxes + arena marks above.");
  if(!host)return;
  var WAVES=[
   ["Wave 1 · Foundations (L1–5)","Instruction vs platform; protein workers; signals; division/death; repair.","Load the MTAP example and score it. Which rubric dimensions are 0?","Round 1 traps A–D"],
   ["Wave 2 · Police/power/stamps (L6–10)","Immune badges, mitochondria, stem stamps, hallmarks, neighbourhood.","Load the BAP1 badge-leap example; list every unmeasured chain step.","Round 3 badge + delivery traps"],
   ["Wave 3 · Observability (L11–15)","Blood pages, paired probes, packets, third bridge, central OS.","Use the simulator: halve shedding, watch detection collapse. Then read R3-09/10/11.","Round 3 blood traps"],
   ["Wave 4 · Genes under audit (L16–20)","MTAP/CDKN2A/B, BAP1, RASA1/LATS, neoantigen audit, Caris vs Yash framing.","Compare MTAP vs CDKN2A in the Atlas; write the co-deletion falsification test.","Round 1 E–I + R3-06/13"],
   ["Wave 5 · Hypothesis lab (L21–25)","Simulation case, audit signal, delivery, hidden cells, hypothesis audit.","Pre-register one prediction in the moat ledger with a falsification date.","All 75 traps; aim: name the flip test before revealing"]];
  var grid=document.createElement("div"); grid.className="grid";
  grid.innerHTML=WAVES.map(function(w){
    return '<article class="card"><h3>'+esc(w[0])+'</h3><p>'+esc(w[1])+'</p><p><b>Practise:</b> '+esc(w[2])+'</p><p class="note">Test: '+esc(w[3])+'</p></article>';}).join("");
  host.appendChild(grid);
})();

/* ---------- 6. Moat ideas tested vs data ---------- */
(function(){
  var host=sectionAfter("moat","moatVsData","Moat ideas — tested against what exists today",
    "Honest status: a moat is only real when the record exists. This table separates built, seeded, and still-claimed.");
  if(!host)return;
  var ROWS=[
   ["Benchmark traps","75 traps (rounds 1–4), local marking","Seeded — needs 50–100 labelled, externally reviewed traps","Count + reviewer calibration"],
   ["Audit ledger + corrections","Local ledger, correction history, export/import","Built locally — public timestamped record not live","Entries + corrections kept, never deleted"],
   ["Prediction registry","Local predictions + fingerprint + verdicts","Seeded — no track record yet","Pre-registered predictions resolved on time"],
   ["Real-data examples","6 worked examples from pooled TCGA aggregate","Built — pooled only, per-cancer depth next","Examples whose flags later resolve with data"],
   ["Community quality","Telegram lobby + interest form; nobody invited yet","Not yet a moat","Reviewers calibrated on traps, not followers"],
   ["Video distribution","Lessons 1–10 public on at least one platform","Distribution, copyable — feeds the ledger","Viewers who become audited contributors"],
   ["Paired observability data","Synthetic paired-probe cases only","Claimed — governance-gated, no dataset","Consented paired data with normal contrast"],
   ["IP / assay","Parked until learning + data audit","Not claimed","Validated signal + delivery + safety"]];
  var wrap=document.createElement("div"); wrap.className="panel tablewrap";
  wrap.innerHTML='<table><caption class="note">Moat claim vs evidence today — updated as the record grows.</caption><thead><tr><th scope="col">Moat idea</th><th scope="col">Exists today</th><th scope="col">Honest status</th><th scope="col">Metric that would prove it</th></tr></thead><tbody>'+
   ROWS.map(function(r){return "<tr>"+r.map(function(c){return "<td>"+esc(c)+"</td>";}).join("")+"</tr>";}).join("")+"</tbody></table>";
  host.appendChild(wrap);
})();

window.__PO_EXPAND={trapsRound3:R3.length,totalTraps:75};
})();
