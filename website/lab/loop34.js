"use strict";
/* Loop 34: matched-normal germline filter, methylation mixture, RECIST nadir. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Matched-normal germline filter in Evidence */
var n34f=[["norm34TAlt","Tumour alt reads",40],["norm34TDepth","Tumour depth",100],["norm34NAlt","Matched-normal alt reads",1],["norm34NDepth","Matched-normal depth",60],["norm34Err","Sequencing error %",1]];
if(block("evidence","norm34","<h3>Matched-normal checker — a badge in good cells is not rogue-only</h3>"+
 '<p class="note">A heterozygous germline variant should sit near 50% alt reads in matched normal tissue; a somatic variant should sit near the error rate. The normal sample, not the tumour, carries the verdict.</p>'+
 fields(n34f)+'<p><button class="btn gold" id="norm34Run" type="button">Check matched normal</button> <button class="btn ghost" id="norm34Export" type="button">Export matched-normal check</button></p><div id="norm34Out" aria-live="polite"></div>')){
 var lastN=null;
 $("#norm34Run").onclick=function(){
  var ta=num("#norm34TAlt"),td=num("#norm34TDepth"),na=num("#norm34NAlt"),nd=num("#norm34NDepth"),err=num("#norm34Err"),out=$("#norm34Out");
  if(![ta,td,na,nd,err].every(isFinite)||td<1||nd<1||ta<0||na<0||ta>td||na>nd||err<=0||err>=50){out.textContent="Enter alt reads no greater than depth, depths at least 1, and error between 0 and 50%.";lastN=null;return;}
  function ll(k,n,p){return k*Math.log(p)+(n-k)*Math.log(1-p);}
  var lr=(ll(na,nd,err/100)-ll(na,nd,0.5))/Math.LN10,tVaf=100*ta/td,nVaf=100*na/nd;
  var verdict=nd<20?"UNDERPOWERED NORMAL WARNING: only "+nd+" normal reads cannot separate germline from somatic; sequence the matched normal deeper before calling this rogue-only.":
   lr<-3?"GERMLINE WARNING: matched normal carries this variant at "+nVaf.toFixed(1)+"% alt reads, far closer to a heterozygous germline badge than to error. It is present in good cells, so it cannot be the rogue-only audit signal.":
   lr>3?"Somatic-consistent: normal alt reads match the error rate, not a germline badge. Still check CHIP, contamination, and copy-number distortion before claiming rogue-only.":
   "Inconclusive: normal reads sit between error and germline expectations; deeper matched-normal sequencing decides.";
  lastN={kind:"matched-normal-germline-check",at:new Date().toISOString(),tumourAlt:ta,tumourDepth:td,tumourVafPercent:tVaf,normalAlt:na,normalDepth:nd,normalVafPercent:nVaf,errorPercent:err,log10LikelihoodRatioSomaticVsGermlineHet:lr,verdict:verdict,caveat:"Compares only somatic-at-error-rate vs heterozygous germline in the normal sample. Homozygous germline, mosaicism, CHIP in blood-derived normal, tumour-in-normal contamination, mapping bias, and allele-specific capture all break the two-model comparison."};
  out.textContent="Tumour VAF "+tVaf.toFixed(1)+"%, matched-normal VAF "+nVaf.toFixed(1)+"% ("+na+"/"+nd+"). Log10 likelihood ratio somatic vs germline-het "+lr.toFixed(1)+". "+verdict;
 };
 $("#norm34Export").onclick=function(){if(!lastN){$("#norm34Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-matched-normal-check.json",JSON.stringify(lastN,null,2));};
}
/* 2 Methylation mixture in Ageing */
var m34f=[["meth34Obs","Observed methylation beta (0-1)",0.65],["meth34Normal","Good-cell beta (0-1)",0.2],["meth34Frac","Rogue / target-cell fraction %",60]];
if(block("ageing","meth34","<h3>Methylation-mixture checker — a blended bookmark hides the cell that wrote it</h3>"+
 '<p class="note">Teaching model, no dataset claimed. Observed beta is a mixture of target and good cells; dividing out the mixture can push the corrected value outside 0-1 when fraction or reference is wrong.</p>'+
 fields(m34f)+'<p><button class="btn gold" id="meth34Run" type="button">Check methylation mixture</button> <button class="btn ghost" id="meth34Export" type="button">Export methylation check</button></p><div id="meth34Out" aria-live="polite"></div>')){
 var lastM=null;
 $("#meth34Run").onclick=function(){
  var obs=num("#meth34Obs"),nor=num("#meth34Normal"),frac=num("#meth34Frac"),out=$("#meth34Out");
  if(![obs,nor,frac].every(isFinite)||obs<0||obs>1||nor<0||nor>1||frac<=0||frac>100){out.textContent="Enter beta values between 0 and 1 and a target-cell fraction above 0 and at most 100%.";lastM=null;return;}
  var f=frac/100,corr=(obs-(1-f)*nor)/f;
  var verdict=corr>1||corr<0?"IMPOSSIBLE MIXTURE WARNING: corrected beta "+corr.toFixed(2)+" lies outside 0-1, so the stated fraction, good-cell reference, or observed beta cannot all be right. Do not report a cell-type methylation claim from this mixture.":
   corr>0.9||corr<0.1?"Near-saturated corrected beta: small errors in fraction or reference swing the answer; report the mixture inputs and uncertainty, not a single bookmark value.":
   "Corrected beta is arithmetically possible, but it inherits every error in the fraction estimate and reference panel; validate in sorted or single cells.";
  lastM={kind:"methylation-mixture-check",at:new Date().toISOString(),observedBeta:obs,goodCellBeta:nor,targetFractionPercent:frac,correctedTargetBeta:corr,verdict:verdict,caveat:"Two-component linear mixture with one reference beta. Real samples contain many cell types whose proportions and methylation both shift with age, disease, and treatment; deconvolution needs a validated reference panel and uncertainty intervals."};
  out.textContent="Observed beta "+obs.toFixed(2)+" at "+frac+"% target cells corrects to target beta "+corr.toFixed(2)+" ("+(100*corr).toFixed(1)+"%). "+verdict;
 };
 $("#meth34Export").onclick=function(){if(!lastM){$("#meth34Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-methylation-mixture-check.json",JSON.stringify(lastM,null,2));};
}
/* 3 RECIST nadir in Experiment */
var r34f=[["rec34Base","Baseline sum of diameters mm",100],["rec34Nadir","Smallest sum so far (nadir) mm",60],["rec34Now","Current sum mm",75],["rec34New","New lesions (count)",0]];
if(block("experiment","rec34","<h3>RECIST nadir checker — shrinking from baseline can still be progression</h3>"+
 '<p class="note">Research-only simplified arithmetic. Progression is judged from the smallest sum (nadir), not from baseline: at least 20% and at least 5 mm growth, or a new lesion.</p>'+
 fields(r34f)+'<p><button class="btn gold" id="rec34Run" type="button">Check nadir rule</button> <button class="btn ghost" id="rec34Export" type="button">Export nadir check</button></p><div id="rec34Out" aria-live="polite"></div>')){
 var lastR=null;
 $("#rec34Run").onclick=function(){
  var base=num("#rec34Base"),nadir=num("#rec34Nadir"),now=num("#rec34Now"),fresh=num("#rec34New"),out=$("#rec34Out");
  if(![base,nadir,now,fresh].every(isFinite)||base<=0||nadir<=0||now<0||nadir>base||fresh<0){out.textContent="Enter positive baseline and nadir sums with nadir no greater than baseline, current at least 0, and new lesions at least 0.";lastR=null;return;}
  var fromBase=100*(now-base)/base,fromNadir=100*(now-nadir)/nadir,abs=now-nadir;
  var pd=fresh>0||(fromNadir>=20&&abs>=5);
  var verdict=pd?"PROGRESSION SIGNAL: current sum is "+fromNadir.toFixed(1)+"% above nadir (+"+abs.toFixed(1)+" mm)"+(fresh>0?" with new lesions":"")+", meeting the simplified progression rule even though it is "+Math.abs(fromBase).toFixed(1)+"% "+(fromBase<0?"below":"above")+" baseline. Confirm on repeat imaging; immunotherapy pseudoprogression can mimic this.":
   "No progression by the simplified nadir rule yet; keep the nadir anchored and remeasure on schedule rather than re-baselining after every scan.";
  lastR={kind:"recist-nadir-check",at:new Date().toISOString(),baselineMm:base,nadirMm:nadir,currentMm:now,newLesions:fresh,changeFromBaselinePercent:fromBase,changeFromNadirPercent:fromNadir,absoluteChangeFromNadirMm:abs,progressionBySimplifiedRule:pd,verdict:verdict,caveat:"Simplified single-sum arithmetic only: real RECIST 1.1 also governs target/non-target lesions, nodes, measurement rules, and confirmation. Pseudoprogression, mixed response, and reader variability need clinical review; this is not patient advice."};
  out.textContent="Current "+now+" mm is "+fromBase.toFixed(1)+"% vs baseline but "+fromNadir.toFixed(1)+"% vs nadir (+"+abs.toFixed(1)+" mm). "+verdict;
 };
 $("#rec34Export").onclick=function(){if(!lastR){$("#rec34Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-recist-nadir-check.json",JSON.stringify(lastR,null,2));};
}
})();
