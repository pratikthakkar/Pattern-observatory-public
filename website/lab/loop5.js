"use strict";
/* Loop 5: per-cancer examples (computed from snapshot), traps to 75,
   reviewer calibration, ageing provenance slots. Local only, no network. */
(function(){
var esc=(window.PO&&PO.esc)||function(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});};
var store=(window.PO&&PO.store)||{get:function(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}},set:function(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
function $(s){return document.querySelector(s);} function $$(s){return Array.prototype.slice.call(document.querySelectorAll(s));}
function block(anchor,id,title,sub){var a=document.getElementById(anchor);if(!a||document.getElementById(id))return null;
 var d=document.createElement("div");d.id=id;d.className="expand-block";
 d.innerHTML="<h3>"+esc(title)+"</h3>"+(sub?'<p class="note">'+esc(sub)+"</p>":"");a.appendChild(d);return d;}
function download(name,text){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type:"application/json"}));
 a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}

/* 1. Per-cancer examples computed from existing aggregate snapshot */
(function(){
 var S=window.EVIDENCE_SNAPSHOT; if(!S||!Array.isArray(S.perStudy))return;
 var host=block("audit","perCancerExamples","Per-cancer examples — same snapshot, cancer by cancer",
  "Computed live from the stored per-study aggregate counts (cBioPortal / TCGA PanCancer Atlas, retrieved "+String(S.retrievedAt||"").slice(0,10)+"). Pooled % hides cancer-to-cancer spread; small-N cancers swing wildly. Still aggregate: no clonality, no normal contrast, no patient claim.");
 if(!host)return;
 function rows(gene,field,denom){return S.perStudy.map(function(s){var g=s.genes&&s.genes[gene];if(!g)return null;
   var n=denom==="seq"?s.sequencedSamples:g.cnaProfiled; if(!n)return null;
   return {name:s.name.replace(" (TCGA, PanCancer Atlas)",""),x:g[field],n:n,pct:100*g[field]/n};}).filter(Boolean)
   .sort(function(a,b){return b.pct-a.pct;});}
 function pooled(gene,field){var g=(S.genes||[]).filter(function(x){return x.symbol===gene;})[0];return g?g[field]:"?";}
 var SPECS=[
  ["MTAP deep deletion","MTAP","deepDeletion","cna","deepDeletionPct","Missing page","Where the missing page is common vs rare decides where a salvage-bridge audit is even worth running first."],
  ["CDKN2A deep deletion","CDKN2A","deepDeletion","cna","deepDeletionPct","Missing page","Neighbourhood check: compare its per-cancer pattern with MTAP before naming the dependency."],
  ["TP53 mutation","TP53","mutatedSamples","seq","mutationFrequencyPct","Cell state","Frequency leader pooled, but per-cancer spread plus many spellings weaken any single-badge claim."],
  ["EGFR amplification","EGFR","amplification","cna","amplificationPct","Cell state","Extra copies concentrate in some cancers; dose window vs good tissue remains the audit."],
  ["KRAS mutation","KRAS","mutatedSamples","seq","mutationFrequencyPct","Strange badge","Pooled % mixes alleles and cancers; allele-by-cancer is the smallest honest unit."],
  ["BAP1 mutation","BAP1","mutatedSamples","seq","mutationFrequencyPct","Strange badge","Mutation frequency is step zero of the badge chain: made, chopped, displayed, recognised."]];
 var cards=SPECS.map(function(sp,i){var r=rows(sp[1],sp[2],sp[3]);if(!r.length)return "";
   var top=r[0],bot=r[r.length-1],med=r[Math.floor(r.length/2)];
   function fmt(o){return esc(o.name)+" "+o.x+"/"+o.n+" = "+o.pct.toFixed(1)+"%";}
   return '<article class="card" data-pc="'+i+'"><span class="tag real">ACTUAL PER-CANCER AGGREGATE</span><h3>'+esc(sp[0])+"</h3>"+
   "<p><b>Highest:</b> "+fmt(top)+"<br><b>Median cancer:</b> "+fmt(med)+"<br><b>Lowest:</b> "+fmt(bot)+
   "<br><b>Pooled:</b> "+pooled(sp[1],sp[4])+"% across "+r.length+" cancers</p><p>"+esc(sp[6])+"</p>"+
   '<button class="btn ghost" data-pcload="'+i+'">Load per-cancer audit</button></article>';}).join("");
 var grid=document.createElement("div");grid.className="grid";grid.innerHTML=cards;host.appendChild(grid);
 var msg=document.createElement("p");msg.className="note";msg.id="pcMsg";msg.setAttribute("role","status");msg.setAttribute("aria-live","polite");host.appendChild(msg);
 $$("[data-pcload]").forEach(function(b){b.onclick=function(){var sp=SPECS[+b.dataset.pcload],r=rows(sp[1],sp[2],sp[3]),top=r[0];
   var set=function(id,v){var e=document.getElementById(id);if(e){e.value=v;e.dispatchEvent(new Event("input",{bubbles:true}));}};
   set("fSignal",sp[5]);set("fGenes",sp[1]);
   set("fHypothesis",sp[0]+" reaches "+top.x+"/"+top.n+" = "+top.pct.toFixed(1)+"% in "+top.name+" vs "+pooled(sp[1],sp[4])+"% pooled across "+r.length+" cancers (aggregate TCGA snapshot). A selective audit should start where the signal concentrates — if normal contrast, clonality and delivery also hold there.");
   set("fContrast","Per-cancer aggregate frequency only. Matched normal, per-cell clonality and RNA/protein confirmation not in this snapshot.");
   set("fDelivery","Unknown for the high-frequency cancer neighbourhood; reach must be measured, not assumed from frequency.");
   set("fHidden","Low-frequency cancers and subclones without the signal escape a one-cancer audit.");
   set("fFalsify","In the high-frequency cancer, show the signal is subclonal, present in matched normal, or not selectively lethal when the bridge is closed — any one kills the selective claim.");
   msg.textContent="Loaded per-cancer example: "+sp[0]+". Score readiness, then read the flags.";
   var f=document.getElementById("fHypothesis");if(f){f.scrollIntoView({block:"center"});f.focus({preventScroll:true});}};});
})();

/* 2. Arena Round 4: 25 traps -> 75 total */
var R4=[
["R4-01 · Lead-time illusion","stats","Screening finds cancer 2 years earlier; death date unchanged. Claim: survival improved 2 years.","Lead-time bias: earlier clock start is not longer life. Compare mortality, not survival-from-diagnosis."],
["R4-02 · Length bias","stats","Screen-detected cases are mostly slow-growing; claim screening cures aggressive cancer.","Length bias: screening preferentially catches slow cases. Interval cancers tell the harder truth."],
["R4-03 · Healthy-user effect","stats","Supplement users live longer; they also exercise, earn more, see doctors.","Confounding by lifestyle/access. Randomise or adjust honestly; association is not the pill."],
["R4-04 · Dose-response mirage","stats","More drug, more response — but sicker patients got lower doses.","Confounding by indication can fake dose-response. Stratify by severity before celebrating."],
["R4-05 · p-hacking garden","stats","20 outcomes tested, one p=0.04 reported as the primary.","Multiplicity: pre-register one primary outcome; the other 19 are exploration, not proof."],
["R4-06 · Reference genome bias","contrast","Variant caller tuned on one ancestry misses variants in another. Claim: signal absent.","Reference bias: absence can be a tool artefact. Validate callers per ancestry and assay."],
["R4-07 · Tumour purity dilution","contrast","Signal halves when purity halves. Claim: biology changed.","Dilution arithmetic, not biology. Report purity-corrected values with denominators."],
["R4-08 · Adjacent-normal field","contrast","Normal tissue beside tumour already carries early changes. Claim: clean contrast.","Field effect: adjacent normal is not healthy normal. Use distant/healthy controls too."],
["R4-09 · Badge copy number","badge","Badge displayed at 3 copies per cell. Claim: T cells will see it.","Display threshold trap: few copies may be invisible. Quantify copies and killing together."],
["R4-10 · T-cell exhaustion","badge","Badge and police both present; police are exhausted. Claim: recognition equals killing.","Recognition is not function. Measure killing, exhaustion state and neighbourhood calming."],
["R4-11 · Cross-reactive badge","badge","Vaccine badge resembles a heart protein fragment. Claim: rogue-only.","Cross-reactivity can kill good tissue. Screen normal-tissue display before any claim."],
["R4-12 · ctDNA flare","blood","ctDNA spikes right after treatment starts. Claim: treatment failing.","Flare trap: dying cells shed pages. Timing curves, not single points, decide."],
["R4-13 · Assay limit wording","blood","Test detects 0.01% in spiked samples. Claim: detects 1 rogue cell in body.","Spiked-sample limit is not body limit. Molecules interrogated and shedding set the floor."],
["R4-14 · Urine/stool compartment","blood","Blood negative, stool positive for gut lesion. Claim: blood rules it out.","Compartment trap: each fluid audits a different neighbourhood. Match fluid to site."],
["R4-15 · Protein corona","delivery","Nanoparticle targets rogue cells in buffer; blood proteins coat it in body.","Corona trap: identity changes in blood. Test delivery in realistic fluid, then tissue."],
["R4-16 · Efflux pump","delivery","Drug enters rogue cells, pumps throw it out. Claim: dose was adequate.","Intracellular exposure is the dose. Measure inside-cell levels and pump escape."],
["R4-17 · Metabolic escape","hidden","Block one fuel bridge; rogue cells switch fuel within weeks.","Third-bridge trap: map escape routes before treatment, design combinations with controls."],
["R4-18 · Immune-privileged niche","hidden","Residual cells hide where police rarely patrol. Claim: blood clearance equals cure.","Niche trap: observability must cover privileged compartments or residual returns."],
["R4-19 · Clock trained on disease","ageing","Age clock trained partly on sick people; claim it measures pure ageing.","Label leakage: clock may read disease, not ageing. Audit training labels and function."],
["R4-20 · Young-blood headline","ageing","Old mouse improves with young blood; claim human rejuvenation.","Model + surrogate trap: mouse function is not human healthspan. Demand human endpoints."],
["R4-21 · Organoid without police","model","Organoid responds; no immune, vessels or stroma present. Claim: patient response.","Missing-neighbourhood model. Add components or shrink the claim to the model."],
["R4-22 · Batch-passage drift","model","Cell line at passage 40 behaves unlike passage 5. Claim: same model.","Drift trap: passage, mycoplasma and identity checks belong in every protocol."],
["R4-23 · Off-target editing","safety","Editor fixes target page, also cuts similar pages elsewhere. Claim: precise.","Off-target audit genome-wide, in relevant cells, at therapeutic dose — or no precision claim."],
["R4-24 · Consent laundering","safety","Public dataset reused for commercial product; original consent was research-only.","Consent/licence trap: public does not mean any use. Provenance and terms travel with data."],
["R4-25 · Calibration theatre","moat","Reviewers agree because they saw each other scores first. Claim: calibrated.","Anchoring trap: blind independent verdicts first, then reveal and measure agreement."]];
(function(){
 var host=$("#arenaExtra");if(!host)return;
 var marks=store.get("po_arena4",{});if(!marks||typeof marks!=="object"||Array.isArray(marks))marks={};
 var wrap=document.createElement("div");wrap.id="arenaRound4";
 wrap.innerHTML="<h3>Arena round 4 — 25 more traps (75 total)</h3>"+
  '<p class="note">Screening biases, badge thresholds, compartments, delivery identity, ageing clocks, consent. Synthetic teaching cases.</p>'+
  '<div class="row wrap"><label>Filter round 4 <input id="r4q" type="search" placeholder="blood, ageing, safety…" autocomplete="off"></label>'+
  '<span class="note" id="r4Score" role="status" aria-live="polite"></span><span class="note" id="r4Count" role="status" aria-live="polite"></span></div>'+
  '<div class="grid" id="r4Grid">'+R4.map(function(c,i){
   return '<article class="card" data-r4card="'+i+'"><span class="tag syn">SYNTHETIC · '+esc(c[1].toUpperCase())+"</span><h3>"+esc(c[0])+"</h3><p>"+esc(c[2])+"</p>"+
   '<button class="btn ghost" data-r4="'+i+'" aria-expanded="false" aria-controls="v4_'+i+'">Reveal verdict</button>'+
   '<div class="verdict" id="v4_'+i+'" hidden><p>'+esc(c[3])+'</p><p class="note"><b>Falsify it:</b> name the measurement, control, denominator or normal contrast that would flip this verdict — before marking yourself.</p>'+
   '<div class="row"><button class="btn gold" data-m4="'+i+':1" aria-pressed="'+(marks[i]===1)+'">I got it</button><button class="btn ghost" data-m4="'+i+':0" aria-pressed="'+(marks[i]===0)+'">I missed</button></div></div></article>';
  }).join("")+'</div><p class="note" id="r4Empty" hidden>No round-4 traps match that filter. Clear it to see all 25.</p>';
 host.appendChild(wrap);
 function score(){var v=Object.keys(marks).map(function(k){return marks[k];}).filter(function(x){return x===0||x===1;});
  $("#r4Score").textContent=v.length?("Round 4: "+v.reduce(function(a,b){return a+b;},0)+"/"+v.length+" marked (saved locally). Total arena: 75 traps."):"Progress saved locally. Total arena: 75 traps.";}
 $$("[data-r4]").forEach(function(b){b.onclick=function(){var el=$("#v4_"+b.dataset.r4);el.hidden=false;b.setAttribute("aria-expanded","true");b.hidden=true;};});
 $$("[data-m4]").forEach(function(b){b.onclick=function(){var p=b.dataset.m4.split(":");marks[p[0]]=+p[1];store.set("po_arena4",marks);
  $$("[data-m4]").forEach(function(x){if(x.dataset.m4.split(":")[0]===p[0])x.setAttribute("aria-pressed",String(x===b));});score();};});
 $("#r4q").addEventListener("input",function(){var q=this.value.trim().toLowerCase(),shown=0;
  $$("[data-r4card]").forEach(function(card){var c=R4[+card.dataset.r4card];
   var hit=!q||(c[0]+" "+c[1]+" "+c[2]).toLowerCase().indexOf(q)>-1;card.style.display=hit?"":"none";if(hit)shown++;});
  $("#r4Empty").hidden=shown>0;$("#r4Count").textContent=shown+" of 25 round-4 traps shown.";});
 $("#r4Count").textContent="25 of 25 round-4 traps shown.";score();
})();

/* 3. Reviewer calibration workflow (local, blind-first) */
(function(){
 var host=block("expert","reviewerCalibration","Reviewer calibration — blind verdicts before reveal",
  "Quality gate for future reviewers: judge 5 synthetic claims blind, state confidence, then reveal the audit key. Agreement and overconfidence are measured locally; no real experts are contacted or claimed.");
 if(!host)return;
 var CASES=[
  ["Signal in 80% of responders; responders are 5% of patients. Claim works in 80%.","killed","Denominator: 4% overall."],
  ["MTAP deep deletion 9.13% pooled aggregate; no normal contrast or clonality yet. Claim: promising audit target worth testing.","weakened","Real frequency, missing contrast/clonality/delivery."],
  ["Isogenic deleted vs restored pairs, blinded, replicated: closing bridge kills deleted, spares restored at achievable dose. Claim: selective in this model.","survives","Direct contrast + controls + dose anchor; still model-scoped."],
  ["Epigenetic clock moves younger after supplement; function unmeasured. Claim ageing reversed.","killed","Surrogate without function."],
  ["ctDNA absent in 2 mL blood after treatment. Claim: no residual rogue cells.","weakened","Sampling floor: absence of molecules is not proof of absence."]];
 var wrap=document.createElement("div");wrap.className="panel";
 wrap.innerHTML=CASES.map(function(c,i){
  return '<fieldset class="cal-case"><legend>Calibration '+(i+1)+"</legend><p>"+esc(c[0])+"</p>"+
  '<label>Your verdict <select id="calV'+i+'"><option value="">Choose blind…</option><option value="survives">Survives</option><option value="weakened">Weakened</option><option value="killed">Killed</option></select></label> '+
  '<label>Confidence % <input id="calC'+i+'" type="number" min="50" max="100" step="5" value="70"></label></fieldset>';}).join("")+
  '<div class="row wrap"><button class="btn gold" id="calRun" type="button">Reveal key + score calibration</button>'+
  '<button class="btn ghost" id="calExport" type="button">Export calibration history</button></div>'+
  '<p class="note" id="calMsg" role="status" aria-live="polite"></p><div id="calOut" aria-live="polite"></div>';
 host.appendChild(wrap);
 $("#calRun").onclick=function(){
  var answers=[],missing=-1;
  for(var i=0;i<CASES.length;i++){var v=$("#calV"+i).value,c=+$("#calC"+i).value;
   if(!v||!(c>=50&&c<=100)){missing=i;break;}answers.push({v:v,c:c});}
  if(missing>-1){$("#calMsg").textContent="Complete calibration "+(missing+1)+": choose a verdict and confidence 50–100 before reveal.";
   $("#calV"+missing).focus();return;}
  var agree=0,brier=0,rows=CASES.map(function(c,i){var ok=answers[i].v===c[1];if(ok)agree++;
   var p=answers[i].c/100;brier+=Math.pow(p-(ok?1:0),2);
   return "<li><b>"+(i+1)+". "+(ok?"Agree":"Disagree")+"</b> — key: "+esc(c[1])+", you: "+esc(answers[i].v)+" at "+answers[i].c+"%. "+esc(c[2])+"</li>";}).join("");
  brier=brier/CASES.length;
  var hist=store.get("po_calibration",[]);if(!Array.isArray(hist))hist=[];
  hist.push({at:new Date().toISOString(),agree:agree,total:CASES.length,brier:+brier.toFixed(3),answers:answers});
  store.set("po_calibration",hist);
  $("#calMsg").textContent="Calibration saved locally ("+hist.length+" session"+(hist.length===1?"":"s")+"). Blind-first rule: never show reviewers each other scores before judging.";
  $("#calOut").innerHTML="<p><b>Agreement "+agree+"/"+CASES.length+"</b> · Brier score "+brier.toFixed(3)+" (lower is better; confident + wrong hurts most).</p><ul>"+rows+"</ul>"+
   "<p class=\"note\">Reviewer gate proposal: agree on at least 4/5 with Brier under 0.20 across two blind sessions before reviewing real audits. Proposal only — governance decides.</p>";};
 $("#calExport").onclick=function(){var hist=store.get("po_calibration",[]);
  download("pattern-observatory-calibration.json",JSON.stringify({kind:"reviewer-calibration-history",exportedAt:new Date().toISOString(),sessions:Array.isArray(hist)?hist:[]},null,2));
  $("#calMsg").textContent="Calibration history exported. Contains only your local blind verdicts.";};
})();

/* 4. Real ageing dataset provenance slots — empty on purpose */
(function(){
 var host=block("ageing","ageingProvenance","Real ageing dataset — provenance slots (empty on purpose)",
  "No real ageing dataset is loaded, so no ageing numbers are claimed anywhere in this lab. A dataset may enter only with source, licence, consent basis, assay, age range and a falsification test recorded first.");
 if(!host)return;
 var SLOTS=[["Senescence / SASP","Zombie-cell burden + inflammatory signals","Assay + tissue + age-matched control"],
  ["Epigenetic bookmarks","Methylation clock inputs","Clock version + training-label audit + function endpoint"],
  ["Inflammageing","Immune ageing / inflammation panel","Panel definition + infection/medication confounders"],
  ["Stem-cell niche","Stamp + neighbourhood signals","Paired stamp/niche measurement, not stamp alone"]];
 var wrap=document.createElement("div");wrap.className="panel tablewrap";
 wrap.innerHTML='<table><caption class="note">Ageing data slots — all EMPTY until provenance passes.</caption><thead><tr><th scope="col">Slot</th><th scope="col">Would measure</th><th scope="col">Gate before loading</th><th scope="col">Status</th></tr></thead><tbody>'+
  SLOTS.map(function(s){return "<tr><td>"+esc(s[0])+"</td><td>"+esc(s[1])+"</td><td>"+esc(s[2])+'</td><td><span class="tag syn">EMPTY · NO DATA</span></td></tr>';}).join("")+
  "</tbody></table>";host.appendChild(wrap);
 var form=document.createElement("form");form.className="panel grid2";form.id="ageProvForm";
 form.innerHTML='<label>Dataset name<input id="apName" autocomplete="off"></label>'+
  '<label>Source URL<input id="apUrl" inputmode="url" placeholder="https://…"></label>'+
  '<label>Licence / terms<input id="apLicence" placeholder="e.g. CC BY 4.0, research-only…"></label>'+
  '<label>Consent basis<input id="apConsent" placeholder="Who consented to what use?"></label>'+
  '<label>Assay / measurement<input id="apAssay"></label>'+
  '<label class="wide">Falsification test<textarea id="apFalsify" rows="2" placeholder="What result would prove this dataset does not measure ageing?"></textarea></label>'+
  '<div class="wide row wrap"><button class="btn gold" type="submit">Save provenance draft (not loaded)</button>'+
  '<button class="btn ghost" type="button" id="apExport">Export provenance drafts</button></div>'+
  '<p class="note wide" id="apMsg" role="status" aria-live="polite"></p><div class="wide" id="apList"></div>';
 host.appendChild(form);
 function render(){var drafts=store.get("po_ageing_provenance",[]);if(!Array.isArray(drafts))drafts=[];
  $("#apList").innerHTML=drafts.length?("<p><b>"+drafts.length+" provenance draft(s)</b> — status DRAFT, dataset NOT loaded:</p><ul>"+
   drafts.map(function(d){return "<li>"+esc(d.name)+" · "+esc(d.licence)+" · consent: "+esc(d.consent)+"</li>";}).join("")+"</ul>"):"";}
 render();
 form.addEventListener("submit",function(e){e.preventDefault();
  var d={name:$("#apName").value.trim(),url:$("#apUrl").value.trim(),licence:$("#apLicence").value.trim(),
   consent:$("#apConsent").value.trim(),assay:$("#apAssay").value.trim(),falsify:$("#apFalsify").value.trim(),
   status:"DRAFT-NOT-LOADED",at:new Date().toISOString()};
  var bad=!d.name?"apName":(!/^https:\/\//.test(d.url)?"apUrl":(!d.licence?"apLicence":(!d.consent?"apConsent":(!d.assay?"apAssay":(!d.falsify?"apFalsify":"")))));
  if(bad){$("#apMsg").textContent="Provenance incomplete: every field is required, source must be an https URL. Nothing saved, nothing loaded.";
   document.getElementById(bad).focus();return;}
  var drafts=store.get("po_ageing_provenance",[]);if(!Array.isArray(drafts))drafts=[];
  drafts.push(d);store.set("po_ageing_provenance",drafts);render();
  $("#apMsg").textContent="Provenance draft saved locally for "+d.name+". Dataset remains NOT loaded until licence/consent review passes.";});
 $("#apExport").onclick=function(){var drafts=store.get("po_ageing_provenance",[]);
  download("ageing-provenance-drafts.json",JSON.stringify({kind:"ageing-dataset-provenance-drafts",note:"Drafts only; no dataset loaded, no numbers claimed.",drafts:Array.isArray(drafts)?drafts:[]},null,2));};
})();

window.__PO_LOOP5={trapsRound4:R4.length,totalTraps:75,perCancerCards:$$("[data-pc]").length};
})();
