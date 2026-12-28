"use strict";
/* Loop 6: traps to 100, co-deletion bounds explorer (marginals only),
   calibration session comparison. Local only, no network, no fake joint data. */
(function(){
var esc=(window.PO&&PO.esc)||function(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});};
var store=(window.PO&&PO.store)||{get:function(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}},set:function(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
function $(s){return document.querySelector(s);} function $$(s){return Array.prototype.slice.call(document.querySelectorAll(s));}
function block(anchor,id,title,sub){var a=document.getElementById(anchor);if(!a||document.getElementById(id))return null;
 var d=document.createElement("div");d.id=id;d.className="expand-block";
 d.innerHTML="<h3>"+esc(title)+"</h3>"+(sub?'<p class="note">'+esc(sub)+"</p>":"");a.appendChild(d);return d;}
function download(name,text){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type:"application/json"}));
 a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}

/* 1. Arena Round 5: 25 quality traps -> 100 total */
var R5=[
["R5-01 · Marginals are not co-deletion","contrast","MTAP deleted in 9% and CDKN2A in 13% of pooled samples. Claim: they are co-deleted in 9%.","Marginal frequencies do not give the joint count: overlap can range from max(0,a+b-N) to min(a,b). Claim co-deletion only from sample-level joint data, with denominators shown."],
["R5-02 · Ecological correlation","stats","Cancers with more MTAP deletion also have more CDKN2A deletion. Claim: same cells carry both.","Ecological fallacy: cancer-level correlation is not cell-level co-occurrence. Neighbouring genes, purity and cancer mix can drive both. Measure joint status per sample, then per cell."],
["R5-03 · Simpson reversal","stats","Treatment wins overall, but loses inside every cancer subtype. Claim: overall win is the truth.","Simpson paradox: unequal subtype mix can reverse the pooled result. Pre-specify the unit of decision, stratify by subtype, and report both pooled and within-group effects."],
["R5-04 · Immortal time","stats","Patients who received cycle 2 lived longer than those who did not. Claim: cycle 2 prolongs life.","Immortal-time bias: receiving cycle 2 requires surviving to cycle 2. Align time zero, use landmark or time-dependent analysis, or the comparison is rigged by survival itself."],
["R5-05 · Collider conditioning","stats","Among hospitalised patients, two independent risks look negatively linked. Claim: one protects against the other.","Collider bias: conditioning on a common consequence (hospitalisation) invents associations. Draw the causal graph before adjusting; not every available variable belongs in the model."],
["R5-06 · Regression to the mean","stats","Worst biomarker group improves most after a supplement. Claim: supplement works best there.","Extreme first measurements drift toward average on repeat, treatment or not. Use a control arm and repeat baselines before crediting any intervention with the rebound."],
["R5-07 · Survivorship filter","model","Surviving cell clones all share a marker. Claim: marker causes resistance.","Survivorship bias: dead clones are unmeasured, so the marker may mark survival, cause it, or follow it. Track clones before selection and test the marker by perturbation."],
["R5-08 · Clinic base rate","blood","A blood test is 99% specific in healthy donors. Claim: a positive in clinic means cancer.","Base-rate trap: predictive value depends on prevalence in the tested population, not donor specificity alone. Report PPV at clinic prevalence with the full denominator of positives."],
["R5-09 · Verification bias","blood","Only test-positive patients got biopsy confirmation; accuracy looks superb. Claim: validated.","Verification bias: negatives were never checked, so false negatives are invisible. Confirm a representative sample of negatives or correct statistically before quoting sensitivity."],
["R5-10 · Spectrum bias","blood","Test separates advanced cancer from young healthy controls. Claim: early-detection ready.","Spectrum bias: easy extremes flatter accuracy. Validate on the intended-use spectrum: early stage, benign disease, older and comorbid controls, consecutive enrolment."],
["R5-11 · Signature overfit","model","A 500-gene signature predicts response perfectly in 60 patients. Claim: ready to stratify.","Overfitting: features dwarf samples, so the model memorises noise. Lock the signature, validate externally, and report calibration, not only separation in training data."],
["R5-12 · Patient leakage","model","Scans from the same patient sit in train and test sets. Claim: 95% accuracy.","Data leakage: the model recognises patients, not disease. Split by patient (and site/time), audit duplicates, and re-report performance on truly unseen people."],
["R5-13 · Site effect","model","Model trained at hospital A fails at hospital B. Claim: biology differs.","Site/batch effect: scanners, protocols and case mix differ. Harmonise, validate per site, and show performance by site before blaming biology or deploying wider."],
["R5-14 · Label noise ceiling","model","Reference labels are wrong 15% of the time; model agrees 90%. Claim: model beats experts.","Noisy-label trap: agreement with a flawed key is not truth. Adjudicate labels blind, estimate label error, and judge against outcomes, not only the noisy key."],
["R5-15 · AUC without calibration","stats","Risk model AUC 0.90, but predicted 10% groups actually have 30% events. Claim: clinically ready.","Discrimination is not calibration. Decisions need honest absolute risk: show calibration curves, recalibrate per population, and test net benefit at the action threshold."],
["R5-16 · Threshold harm","safety","Lowering the alert threshold catches 2 more cancers and 400 more false alarms. Claim: strictly better.","Threshold trade-off: sensitivity bought with false alarms causes biopsies, anxiety and cost. Choose thresholds by net benefit and harm accounting, not sensitivity alone."],
["R5-17 · Competing risks","stats","Cancer deaths fall while heart deaths rise in an ageing cohort. Claim: treatment harms the heart.","Competing-risks trap: people spared one cause remain at risk of others. Report cause-specific and overall mortality together with cumulative incidence, not one slice alone."],
["R5-18 · Informative censoring","stats","Sickest patients drop out of the trial early. Claim: completers prove benefit.","Informative censoring: dropout linked to outcome biases completer analysis. Track reasons, use intention-to-treat, and sensitivity-test worst-case missing outcomes."],
["R5-19 · Missing not at random","stats","Missing biomarker values are imputed as average. Claim: dataset complete.","Missingness can carry the signal: sicker patients miss tests. Report missingness by group, model its mechanism, and show results with and without imputation."],
["R5-20 · Interim peeking","stats","Trial checked monthly until p crossed 0.05, then stopped. Claim: significant.","Multiple-looks inflation: repeated peeking manufactures significance. Pre-specify interim analyses with alpha spending, or treat the result as exploratory only."],
["R5-21 · Subgroup fishing","stats","Overall null, but left-handed patients under 50 benefit. Claim: targeted breakthrough.","Subgroup multiplicity: enough slices guarantee a winner. Require pre-specification, interaction tests and replication before any subgroup claim guides treatment."],
["R5-22 · Surrogate paradox","ageing","Drug improves the ageing biomarker but worsens function. Claim: rejuvenation with side effects.","Surrogate paradox: the marker is not the outcome and can move opposite to health. Function, events and harm decide; biomarkers only support, never substitute."],
["R5-23 · Transportability gap","contrast","Signal validated in one ancestry, age band and assay. Claim: universal audit.","Transportability trap: performance travels poorly across populations and assays. Re-validate contrast, thresholds and calibration in each intended setting before generalising."],
["R5-24 · Fairness slice","safety","Overall accuracy 92%, but 71% in one ancestry group. Claim: fair because overall is high.","Aggregate accuracy hides subgroup harm. Report performance, calibration and false-alarm burden per relevant group, and gate deployment on worst-group performance."],
["R5-25 · Ledger gaming","moat","Team registers 100 vague predictions, publicises the 3 that hit. Claim: proven foresight.","Prediction-registry gaming: vague, uncounted misses fake a track record. Pre-register precise falsifiable predictions, timestamp them, and score every one, hits and misses."]];
(function(){
 var host=$("#arenaExtra");if(!host)return;
 var marks=store.get("po_arena5",{});if(!marks||typeof marks!=="object"||Array.isArray(marks))marks={};
 var wrap=document.createElement("div");wrap.id="arenaRound5";
 wrap.innerHTML="<h3>Arena round 5 — 25 quality traps (100 total)</h3>"+
  '<p class="note">Marginals vs joint data, ecological correlation, leakage, calibration, competing risks, registry gaming. Synthetic teaching cases; verdicts are audit prompts, not clinical claims.</p>'+
  '<div class="row wrap"><label>Filter round 5 <input id="r5q" type="search" placeholder="leakage, calibration, safety…" autocomplete="off"></label>'+
  '<span class="note" id="r5Score" role="status" aria-live="polite"></span><span class="note" id="r5Count" role="status" aria-live="polite"></span></div>'+
  '<div class="grid" id="r5Grid">'+R5.map(function(c,i){
   return '<article class="card" data-r5card="'+i+'"><span class="tag syn">SYNTHETIC · '+esc(c[1].toUpperCase())+"</span><h3>"+esc(c[0])+"</h3><p>"+esc(c[2])+"</p>"+
   '<button class="btn ghost" data-r5="'+i+'" aria-expanded="false" aria-controls="v5_'+i+'">Reveal verdict</button>'+
   '<div class="verdict" id="v5_'+i+'" hidden><p>'+esc(c[3])+'</p><p class="note"><b>Falsify it:</b> name the measurement, control, denominator or normal contrast that would flip this verdict — before marking yourself.</p>'+
   '<div class="row"><button class="btn gold" data-m5="'+i+':1" aria-pressed="'+(marks[i]===1)+'">I got it</button><button class="btn ghost" data-m5="'+i+':0" aria-pressed="'+(marks[i]===0)+'">I missed</button></div></div></article>';
  }).join("")+'</div><p class="note" id="r5Empty" hidden>No round-5 traps match that filter. Clear it to see all 25.</p>';
 host.appendChild(wrap);
 function score(){var v=Object.keys(marks).map(function(k){return marks[k];}).filter(function(x){return x===0||x===1;});
  $("#r5Score").textContent=v.length?("Round 5: "+v.reduce(function(a,b){return a+b;},0)+"/"+v.length+" marked (saved locally). Total arena: 100 traps."):"Progress saved locally. Total arena: 100 traps.";}
 $$("[data-r5]").forEach(function(b){b.onclick=function(){var el=$("#v5_"+b.dataset.r5);el.hidden=false;b.setAttribute("aria-expanded","true");b.hidden=true;};});
 $$("[data-m5]").forEach(function(b){b.onclick=function(){var p=b.dataset.m5.split(":");marks[p[0]]=+p[1];store.set("po_arena5",marks);
  $$("[data-m5]").forEach(function(x){if(x.dataset.m5.split(":")[0]===p[0])x.setAttribute("aria-pressed",String(x===b));});score();};});
 $("#r5q").addEventListener("input",function(){var q=this.value.trim().toLowerCase(),shown=0;
  $$("[data-r5card]").forEach(function(card){var c=R5[+card.dataset.r5card];
   var hit=!q||(c[0]+" "+c[1]+" "+c[2]+" "+c[3]).toLowerCase().indexOf(q)>-1;card.style.display=hit?"":"none";if(hit)shown++;});
  $("#r5Empty").hidden=shown>0;$("#r5Count").textContent=shown+" of 25 round-5 traps shown.";});
 $("#r5Count").textContent="25 of 25 round-5 traps shown.";score();
})();

/* 2. Per-cancer co-deletion explorer: bounds from marginals, joint NOT in snapshot */
(function(){
 var S=window.EVIDENCE_SNAPSHOT; if(!S||!Array.isArray(S.perStudy)||!Array.isArray(S.genes))return;
 var host=block("evidence","coDeletionExplorer","Co-deletion explorer — what marginals can and cannot prove",
  "Per-cancer deep-deletion marginals from the stored aggregate snapshot (cBioPortal / TCGA PanCancer Atlas, retrieved "+String(S.retrievedAt||"").slice(0,10)+"). The snapshot stores each gene separately: the joint co-deletion count is NOT in it. This explorer shows the mathematically possible overlap range per cancer — never a claimed co-deletion rate.");
 if(!host)return;
 var genes=S.genes.map(function(g){return g.symbol;});
 function opts(sel){return genes.map(function(g){return '<option value="'+esc(g)+'"'+(g===sel?" selected":"")+">"+esc(g)+"</option>";}).join("");}
 var panel=document.createElement("div");panel.className="panel";
 panel.innerHTML='<div class="row wrap"><label>Gene A <select id="cdA">'+opts("MTAP")+'</select></label>'+
  '<label>Gene B <select id="cdB">'+opts("CDKN2A")+'</select></label>'+
  '<button class="btn gold" type="button" id="cdRun">Compute overlap bounds</button>'+
  '<button class="btn ghost" type="button" id="cdExport">Export bounds JSON</button></div>'+
  '<p class="note" id="cdMsg" role="status" aria-live="polite"></p><div id="cdOut" aria-live="polite"></div>';
 host.appendChild(panel);
 var last=null;
 function pct(x,n){return n?(100*x/n).toFixed(1)+"%":"—";}
 function compute(){
  var A=$("#cdA").value,B=$("#cdB").value;
  if(A===B){$("#cdMsg").textContent="Choose two different genes: a gene co-deleted with itself proves nothing.";$("#cdA").focus();return;}
  var rows=S.perStudy.map(function(s){var ga=s.genes&&s.genes[A],gb=s.genes&&s.genes[B];if(!ga||!gb)return null;
   var n=Math.min(ga.cnaProfiled,gb.cnaProfiled);if(!n)return null;
   var a=ga.deepDeletion,b=gb.deepDeletion;
   return {cancer:s.name.replace(" (TCGA, PanCancer Atlas)",""),n:n,a:a,b:b,
    lo:Math.max(0,a+b-n),hi:Math.min(a,b),indep:a*b/n};}).filter(Boolean)
   .sort(function(x,y){return (y.hi/y.n)-(x.hi/x.n);});
  var pa=S.genes.filter(function(g){return g.symbol===A;})[0],pb=S.genes.filter(function(g){return g.symbol===B;})[0];
  var N=Math.min(pa.cnaProfiledSamples,pb.cnaProfiledSamples),plo=Math.max(0,pa.deepDeletionSamples+pb.deepDeletionSamples-N),
      phi=Math.min(pa.deepDeletionSamples,pb.deepDeletionSamples),pind=pa.deepDeletionSamples*pb.deepDeletionSamples/N;
  var xs=rows.map(function(r){return r.a/r.n;}),ys=rows.map(function(r){return r.b/r.n;});
  var mx=xs.reduce(function(s,v){return s+v;},0)/xs.length,my=ys.reduce(function(s,v){return s+v;},0)/ys.length;
  var cov=0,vx=0,vy=0;xs.forEach(function(x,i){cov+=(x-mx)*(ys[i]-my);vx+=(x-mx)*(x-mx);vy+=(ys[i]-my)*(ys[i]-my);});
  var r=(vx&&vy)?cov/Math.sqrt(vx*vy):0;
  last={kind:"co-deletion-overlap-bounds",geneA:A,geneB:B,event:"deepDeletion (GISTIC -2)",
   source:"Stored aggregate snapshot marginals only; joint co-deletion count NOT present and NOT claimed.",
   retrievedAt:S.retrievedAt,pooled:{n:N,a:pa.deepDeletionSamples,b:pb.deepDeletionSamples,overlapMin:plo,overlapMax:phi,
   independenceExpectation:+pind.toFixed(1)},ecologicalCorrelationAcrossCancers:+r.toFixed(3),perCancer:rows};
  $("#cdOut").innerHTML="<p><b>Pooled:</b> "+esc(A)+" deep-deleted "+pa.deepDeletionSamples+"/"+N+" = "+pct(pa.deepDeletionSamples,N)+
   "; "+esc(B)+" "+pb.deepDeletionSamples+"/"+N+" = "+pct(pb.deepDeletionSamples,N)+
   ". Possible overlap from marginals alone: <b>"+plo+"–"+phi+" samples ("+pct(plo,N)+"–"+pct(phi,N)+")</b>. "+
   "Independence would predict ~"+pind.toFixed(0)+" — an assumption, not a measurement. "+
   "Cancer-level correlation r="+r.toFixed(2)+" across "+rows.length+" cancers is ecological: it does not prove same-cell co-deletion.</p>"+
   '<div class="tablewrap"><table><caption class="note">Per-cancer deep-deletion marginals and possible overlap range for '+esc(A)+" + "+esc(B)+
   '. Joint count not in snapshot.</caption><thead><tr><th scope="col">Cancer</th><th scope="col">N (CNA)</th><th scope="col">'+esc(A)+'</th><th scope="col">'+esc(B)+
   '</th><th scope="col">Possible overlap</th><th scope="col">If independent*</th></tr></thead><tbody>'+
   rows.map(function(x){return "<tr><td>"+esc(x.cancer)+"</td><td>"+x.n+"</td><td>"+x.a+" ("+pct(x.a,x.n)+")</td><td>"+x.b+" ("+pct(x.b,x.n)+
    ")</td><td><b>"+x.lo+"–"+x.hi+"</b> ("+pct(x.lo,x.n)+"–"+pct(x.hi,x.n)+")</td><td>~"+x.indep.toFixed(1)+"</td></tr>";}).join("")+
   "</tbody></table></div>"+
   '<p class="note">*Independence expectation = a×b/N, shown only to expose the assumption. Neighbouring genes (e.g. 9p21 MTAP/CDKN2A/CDKN2B) often delete together, so independence is biologically unlikely — which is exactly why the joint count must be measured, not assumed. Next honest step: a governed sample-level joint query under the source licence/consent terms; no patient-level data is stored here.</p>';
  $("#cdMsg").textContent="Bounds computed for "+A+" + "+B+" across "+rows.length+" cancers. Overlap range only — co-deletion not claimed.";
 }
 $("#cdRun").onclick=compute;
 $("#cdA").addEventListener("change",compute);$("#cdB").addEventListener("change",compute);
 $("#cdExport").onclick=function(){if(!last)compute();if(last)download("co-deletion-bounds.json",JSON.stringify(last,null,2));};
 compute();
})();

/* 3. Calibration session comparison: trend, delta, gate — local history only */
(function(){
 var host=block("expert","calibrationCompare","Calibration sessions compared — is judgement actually improving?",
  "Reads your local blind-calibration history only. One session proves little: compare agreement and Brier score across sessions, and check the proposed two-session gate before anyone reviews real audits.");
 if(!host)return;
 var panel=document.createElement("div");panel.className="panel";
 panel.innerHTML='<div class="row wrap"><button class="btn gold" type="button" id="ccRefresh">Refresh comparison</button>'+
  '<button class="btn ghost" type="button" id="ccExport">Export comparison JSON</button></div>'+
  '<p class="note" id="ccMsg" role="status" aria-live="polite"></p><div id="ccOut" aria-live="polite"></div>';
 host.appendChild(panel);
 function sessions(){var h=store.get("po_calibration",[]);if(!Array.isArray(h))return[];
  return h.filter(function(s){return s&&typeof s.agree==="number"&&typeof s.brier==="number";});}
 var last=null;
 function render(){
  var h=sessions();
  if(!h.length){last=null;$("#ccOut").innerHTML='<p class="note">No calibration sessions yet. Run the blind calibration above, then refresh: session 1 is a baseline, not a verdict.</p>';
   $("#ccMsg").textContent="No calibration sessions saved locally yet.";return;}
  var first=h[0],latest=h[h.length-1];
  var best=h.reduce(function(m,s){return s.brier<m.brier?s:m;},h[0]);
  var gateSessions=h.filter(function(s){return s.agree>=4&&s.brier<0.20;}).length;
  var gate=gateSessions>=2;
  var dAgree=latest.agree-first.agree,dBrier=latest.brier-first.brier;
  last={kind:"calibration-session-comparison",sessions:h.length,first:first,latest:latest,bestBrier:best.brier,
   deltaAgreement:dAgree,deltaBrier:+dBrier.toFixed(3),gateSessions:gateSessions,gateMet:gate,
   gateRule:"Proposal only: agree >=4/5 with Brier <0.20 across two blind sessions. Governance decides."};
  $("#ccOut").innerHTML='<div class="tablewrap"><table><caption class="note">Local blind-calibration sessions, oldest first. Lower Brier is better.</caption>'+
   '<thead><tr><th scope="col">Session</th><th scope="col">When</th><th scope="col">Agreement</th><th scope="col">Brier</th><th scope="col">Gate session?</th></tr></thead><tbody>'+
   h.map(function(s,i){return "<tr><td>"+(i+1)+"</td><td>"+esc(String(s.at||"").slice(0,16).replace("T"," "))+"</td><td>"+s.agree+"/"+(s.total||5)+
    "</td><td>"+s.brier.toFixed(3)+"</td><td>"+((s.agree>=4&&s.brier<0.20)?"Yes":"No")+"</td></tr>";}).join("")+"</tbody></table></div>"+
   "<p><b>"+h.length+" session(s).</b> Latest vs first: agreement "+(dAgree>=0?"+":"")+dAgree+
   ", Brier "+(dBrier<=0?"":"+")+dBrier.toFixed(3)+" ("+(dBrier<0?"improving":dBrier>0?"worsening":"unchanged")+
   "). Best Brier "+best.brier.toFixed(3)+". Proposed gate: <b>"+(gate?"MET":"not yet met")+"</b> ("+gateSessions+"/2 qualifying sessions).</p>"+
   '<p class="note">Same 5 synthetic claims each time, so improvement may be memorisation, not judgement. Honest calibration needs fresh blind claims per session; until then treat trend as practice score, not reviewer proof.</p>';
  $("#ccMsg").textContent="Comparison updated: "+h.length+" session(s), gate "+(gate?"met":"not yet met")+".";
 }
 $("#ccRefresh").onclick=render;
 $("#ccExport").onclick=function(){render();download("calibration-comparison.json",JSON.stringify(last||{kind:"calibration-session-comparison",sessions:0},null,2));};
 var calMsg=$("#calMsg");
 if(calMsg&&window.MutationObserver){new MutationObserver(function(){render();}).observe(calMsg,{childList:true,characterData:true,subtree:true});}
 render();
})();

window.__PO_LOOP6={trapsRound5:R5.length,totalTraps:100,
 coDeletion:!!document.getElementById("coDeletionExplorer"),
 calibrationCompare:!!document.getElementById("calibrationCompare")};
})();
