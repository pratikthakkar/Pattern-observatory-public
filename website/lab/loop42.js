"use strict";
/* Loop 42: HRD scar score, ADC bystander coverage, mtDNA heteroplasmy threshold. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 HRD scar score in Evidence */
var h42f=[["hrd42Loh","LOH score",15],["hrd42Tai","TAI score",14],["hrd42Lst","LST score",16],["hrd42Cut","HRD cutoff",42]];
if(block("evidence","hrd42","<h3>HRD scar checker — footprints of a broken repair bridge</h3>"+
 '<p class="note">Homologous-recombination deficiency (HRD) leaves genomic scars: loss of heterozygosity (LOH), telomeric allelic imbalance (TAI) and large-scale transitions (LST). Their sum is compared with a cutoff — but a scar is history, not proof the bridge is still broken today.</p>'+
 fields(h42f)+'<p><button class="btn gold" id="hrd42Run" type="button">Check HRD scar</button> <button class="btn ghost" id="hrd42Export" type="button">Export HRD check</button></p><div id="hrd42Out" aria-live="polite"></div>')){
 var lastH=null;
 $("#hrd42Run").onclick=function(){
  var loh=num("#hrd42Loh"),tai=num("#hrd42Tai"),lst=num("#hrd42Lst"),cut=num("#hrd42Cut"),out=$("#hrd42Out");
  if(![loh,tai,lst,cut].every(isFinite)||loh<0||tai<0||lst<0||cut<=0){out.textContent="Enter LOH, TAI and LST scores at least 0, and an HRD cutoff above 0.";lastH=null;return;}
  var sum=loh+tai+lst,margin=sum-cut;
  var verdict=sum>=cut?"HRD SCAR SIGNAL: the combined scar score reaches the cutoff in this model, consistent with a past broken repair bridge. A reversion can rebuild the bridge while the scar remains, so current repair function still needs its own audit.":"Combined scar score stays below the cutoff in this model, so scar evidence alone does not support HRD here — a single-gene cause or low purity can still hide a real repair defect.";
  lastH={kind:"hrd-scar-check",at:new Date().toISOString(),lohScore:loh,taiScore:tai,lstScore:lst,cutoff:cut,combinedScore:sum,marginVsCutoff:margin,verdict:verdict,caveat:"Scar scores are assay- and purity-dependent and record historical damage. Reversions can restore repair despite a high scar; cutoffs are not interchangeable between assays and this is not treatment advice."};
  out.textContent="Combined scar score "+sum.toFixed(1)+" (LOH "+loh.toFixed(0)+" + TAI "+tai.toFixed(0)+" + LST "+lst.toFixed(0)+") vs cutoff "+cut.toFixed(0)+", margin "+(margin>=0?"+":"")+margin.toFixed(1)+". "+verdict;
 };
 $("#hrd42Export").onclick=function(){if(!lastH){$("#hrd42Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-hrd-scar-check.json",JSON.stringify(lastH,null,2));};
}
/* 2 ADC bystander coverage in Simulator */
var a42f=[["adc42Cells","Rogue cells",1000000000],["adc42Antigen","Antigen-positive share %",40],["adc42Intern","Internalisation %",50],["adc42Bystander","Bystander neighbours reached per hit cell",2]];
if(block("simulator","adc42","<h3>ADC bystander checker — the packet that splashes</h3>"+
 '<p class="note">Synthetic model: an antibody-drug conjugate (ADC) packet must find its badge and be swallowed (internalised) before its payload fires. A membrane-crossing payload can also splash neighbours — the bystander effect — partly covering badge-negative rogue cells.</p>'+
 fields(a42f)+'<p><button class="btn gold" id="adc42Run" type="button">Check ADC coverage</button> <button class="btn ghost" id="adc42Export" type="button">Export ADC check</button></p><div id="adc42Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#adc42Run").onclick=function(){
  var cells=num("#adc42Cells"),ant=num("#adc42Antigen"),intern=num("#adc42Intern"),by=num("#adc42Bystander"),out=$("#adc42Out");
  if(![cells,ant,intern,by].every(isFinite)||cells<1||ant<=0||ant>100||intern<=0||intern>100||by<0){out.textContent="Enter rogue cells at least 1, antigen-positive and internalisation shares above 0 and at most 100%, and bystander neighbours at least 0.";lastA=null;return;}
  var direct=(ant/100)*(intern/100),covered=1-Math.pow(1-direct,by+1),resid=cells*(1-covered);
  var verdict=covered<0.9?"ADC COVERAGE WARNING: even with bystander splash, over a tenth of rogue cells escape coverage in this synthetic model. Badge share or internalisation, not payload strength, is the bottleneck to audit.":"Coverage reaches at least 90% of rogue cells in this synthetic model; the residual, sanctuary sites and payload resistance still decide whether coverage becomes removal.";
  lastA={kind:"adc-bystander-check",at:new Date().toISOString(),rogueCells:cells,antigenPositivePercent:ant,internalisationPercent:intern,bystanderNeighboursPerHit:by,directHitFraction:direct,coveredFraction:covered,residualCells:resid,verdict:verdict,caveat:"Synthetic teaching model: covered fraction assumes random mixing and independent splash. Real tumours cluster badge-negative cells, payload diffusion is short-range, and efflux pumps or lysosome defects can resist the payload after delivery."};
  out.textContent="Direct hits "+(direct*100).toFixed(1)+"% of rogue cells; with bystander splash, covered "+(covered*100).toFixed(1)+"%, residual "+Math.round(resid).toLocaleString("en-US")+" cells. "+verdict;
 };
 $("#adc42Export").onclick=function(){if(!lastA){$("#adc42Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-adc-bystander-check.json",JSON.stringify(lastA,null,2));};
}
/* 3 mtDNA heteroplasmy threshold in Ageing */
var m42f=[["mito42Share","Mutant mtDNA share %",70],["mito42Thresh","Dysfunction threshold %",80],["mito42Drift","Drift per year (percentage points)",1]];
if(block("ageing","mito42","<h3>Heteroplasmy checker — how many broken power stations</h3>"+
 '<p class="note">Teaching model, no dataset claimed: each cell carries many mitochondrial DNA copies. Function often holds until the mutant share (heteroplasmy) crosses a threshold, then fails fast. Drift per year decides how soon the threshold arrives.</p>'+
 fields(m42f)+'<p><button class="btn gold" id="mito42Run" type="button">Check heteroplasmy</button> <button class="btn ghost" id="mito42Export" type="button">Export heteroplasmy check</button></p><div id="mito42Out" aria-live="polite"></div>')){
 var lastM=null;
 $("#mito42Run").onclick=function(){
  var share=num("#mito42Share"),thresh=num("#mito42Thresh"),drift=num("#mito42Drift"),out=$("#mito42Out");
  if(![share,thresh,drift].every(isFinite)||share<0||share>100||thresh<=0||thresh>100||drift<=0){out.textContent="Enter mutant share between 0 and 100%, dysfunction threshold above 0 and at most 100%, and yearly drift above 0.";lastM=null;return;}
  var gap=thresh-share,years=gap>0?gap/drift:0;
  var verdict=gap<=0?"THRESHOLD CROSSED WARNING: mutant share already reaches the dysfunction threshold in this teaching model, so power output may fail even though good copies remain.":(years<20?"HETEROPLASMY WARNING: the threshold arrives within two decades at this drift in this teaching model. Average share hides cell-to-cell spread, so some cells cross far earlier.":"Threshold is decades away at this drift in this teaching model, so heteroplasmy alone is unlikely to be the first power bottleneck.");
  lastM={kind:"heteroplasmy-threshold-check",at:new Date().toISOString(),mutantSharePercent:share,thresholdPercent:thresh,driftPointsPerYear:drift,gapPoints:gap,yearsToThreshold:years,verdict:verdict,caveat:"Teaching model only, no dataset claimed. Thresholds vary by mutation and tissue energy demand, drift is random segregation not a steady clock, and blood share may not mirror muscle or brain."};
  out.textContent="Mutant share "+share.toFixed(1)+"% vs threshold "+thresh.toFixed(1)+"%; gap "+gap.toFixed(1)+" points, about "+years.toFixed(1)+" years at "+drift.toFixed(2)+" points/year drift. "+verdict;
 };
 $("#mito42Export").onclick=function(){if(!lastM){$("#mito42Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-heteroplasmy-threshold-check.json",JSON.stringify(lastM,null,2));};
}
})();
