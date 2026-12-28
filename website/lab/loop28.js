"use strict";
/* Loop 28: ctDNA kinetics, sequencing-depth error, crossover carryover. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 ctDNA kinetics in Simulator */
var k28f=[["kin28C1","First ctDNA level (copies/mL)",10],["kin28C2","Second ctDNA level (copies/mL)",40],["kin28Days","Days between samples",60],["kin28Proj","Project ahead (days)",30]];
if(block("simulator","kinetics28","<h3>ctDNA kinetics checker — speed, not just level</h3>"+
 '<p class="note">Synthetic teaching model. One ctDNA level is a photograph; two levels give speed. Exponential doubling or halving time turns a rise into a clock you can audit against sampling intervals and treatment timing.</p>'+
 fields(k28f)+'<p><button class="btn gold" id="kin28Run" type="button">Check kinetics</button> <button class="btn ghost" id="kin28Export" type="button">Export kinetics check</button></p><div id="kin28Out" aria-live="polite"></div>')){
 var lastK=null;
 $("#kin28Run").onclick=function(){
  var c1=num("#kin28C1"),c2=num("#kin28C2"),days=num("#kin28Days"),proj=num("#kin28Proj"),out=$("#kin28Out");
  if(![c1,c2,days,proj].every(isFinite)||c1<=0||c2<=0||days<=0||proj<0){out.textContent="Enter both levels above 0, days between samples above 0, and projection at least 0 days. Zero means below detection, not a true zero for kinetics.";lastK=null;return;}
  var ratio=c2/c1,rate=Math.log(ratio)/days,projected=c2*Math.exp(rate*proj);
  var kind,clock;
  if(Math.abs(ratio-1)<1e-9){kind="flat";clock="no doubling or halving clock (flat)";}
  else if(ratio>1){kind="doubling";clock="doubling time "+(Math.log(2)/rate).toFixed(1)+" days";}
  else{kind="halving";clock="halving time "+(Math.log(2)/-rate).toFixed(1)+" days";}
  var verdict=kind==="flat"?"Flat in this window: stability can mean control, dormant shedding, or an assay floor. Repeat sampling separates them; one pair cannot.":
   kind==="doubling"?"Rising exponentially in this window. Audit sampling interval against this clock: sampling slower than the doubling time can miss the window to act, and a single noisy low first value inflates speed.":
   "Falling exponentially in this window. Check the fall is not just regression from a noisy high first value, and whether the projected floor crosses your detection limit.";
  lastK={kind:"ctdna-kinetics-check",at:new Date().toISOString(),firstCopiesPerMl:c1,secondCopiesPerMl:c2,daysBetween:days,ratio:ratio,pattern:kind,doublingOrHalvingDays:kind==="flat"?null:Math.log(2)/Math.abs(rate),projectAheadDays:proj,projectedCopiesPerMl:projected,verdict:verdict,caveat:"Two-point exponential assumption: real ctDNA kinetics bend with treatment, shedding changes, tumour fraction, assay noise near LoD and clonal mix. Use at least 3 points, same assay, report detection limits, and never treat a projected level as a patient prediction."};
  out.textContent="Change "+ratio.toFixed(2)+"x over "+days.toFixed(0)+" days, "+clock+", projected "+projected.toFixed(1)+" copies/mL in "+proj.toFixed(0)+" more days. "+verdict;
 };
 $("#kin28Export").onclick=function(){if(!lastK){$("#kin28Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-ctdna-kinetics-check.json",JSON.stringify(lastK,null,2));};
}
/* 2 Sequencing depth vs error in Evidence */
var d28f=[["dep28Depth","Sequencing depth at this position (reads)",1000],["dep28Vaf","True variant allele fraction %",1],["dep28Err","Per-read error rate to this exact base %",0.1],["dep28K","Minimum alt reads to call",3]];
if(block("evidence","depth28","<h3>Sequencing-depth checker — depth fights error, not just luck</h3>"+
 '<p class="note">A rare variant must out-shout sequencing error. Expected alt reads come from true signal plus error; the audit question is how often error alone would cross your calling threshold.</p>'+
 fields(d28f)+'<p><button class="btn gold" id="dep28Run" type="button">Check depth vs error</button> <button class="btn ghost" id="dep28Export" type="button">Export depth check</button></p><div id="dep28Out" aria-live="polite"></div>')){
 var lastD=null;
 function pAtLeast(lam,k){var s=0,term=Math.exp(-lam);for(var i=0;i<k;i++){if(i>0)term*=lam/i;s+=term;}return 1-s;}
 $("#dep28Run").onclick=function(){
  var depth=num("#dep28Depth"),vaf=num("#dep28Vaf"),err=num("#dep28Err"),k=num("#dep28K"),out=$("#dep28Out");
  if(![depth,vaf,err,k].every(isFinite)||depth<=0||vaf<0||vaf>100||err<0||err>100||k<1||Math.floor(k)!==k){out.textContent="Enter depth above 0, VAF and error between 0 and 100%, and a whole-number minimum alt-read count at least 1.";lastD=null;return;}
  var lamTrue=depth*vaf/100,lamErr=depth*err/100,lam=lamTrue+lamErr;
  var pCall=pAtLeast(lam,k),pFalse=pAtLeast(lamErr,k);
  var verdict=pFalse>=0.05?"ERROR WARNING: error alone crosses this threshold at least 5% of the time at this depth. Raise the alt-read bar, use error-suppressed chemistry (UMI/duplex), or lower the claim. More depth with the same error rate makes false calls more certain, not less.":
   pCall>=0.95?"Signal clears the bar reliably and error alone rarely does, within this model. Still confirm with strand balance, base quality and an orthogonal method near decision thresholds.":
   "Under-powered for this VAF: true signal often fails to reach the calling bar. More depth, more input molecules, or a lower (but error-audited) threshold is needed before a negative means absence.";
  lastD={kind:"sequencing-depth-error-check",at:new Date().toISOString(),depth:depth,vafPercent:vaf,errorPercent:err,minAltReads:k,expectedTrueAltReads:lamTrue,expectedErrorAltReads:lamErr,callProbabilityPercent:100*pCall,errorOnlyCallProbabilityPercent:100*pFalse,verdict:verdict,caveat:"Poisson approximation with one error rate: real errors are context-specific (homopolymers, oxidation, index hopping, contamination), reads are not all independent molecules, and input molecule count caps usable depth. Report unique molecules, UMI family size and site-specific error, not raw depth alone."};
  out.textContent="Expected alt reads "+lam.toFixed(1)+" (true "+lamTrue.toFixed(1)+" + error "+lamErr.toFixed(1)+"), call probability "+(100*pCall).toFixed(1)+"%, error-only call probability "+(100*pFalse).toFixed(1)+"%. "+verdict;
 };
 $("#dep28Export").onclick=function(){if(!lastD){$("#dep28Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-sequencing-depth-check.json",JSON.stringify(lastD,null,2));};
}
/* 3 Crossover carryover in Experiment */
var x28f=[["xo28P1","Period 1 effect (treatment minus control)",10],["xo28P2","Period 2 effect (treatment minus control)",6],["xo28Wash","Washout length (half-lives)",3]];
if(block("experiment","crossover28","<h3>Crossover carryover checker — yesterday's dose in today's arm</h3>"+
 '<p class="note">Crossover designs let each person be their own control, but only if the first treatment has truly left. Residual carryover after n half-lives is (1/2)^n, and shrinking period effects are its fingerprint.</p>'+
 fields(x28f)+'<p><button class="btn gold" id="xo28Run" type="button">Check carryover</button> <button class="btn ghost" id="xo28Export" type="button">Export carryover check</button></p><div id="xo28Out" aria-live="polite"></div>')){
 var lastX=null;
 $("#xo28Run").onclick=function(){
  var p1=num("#xo28P1"),p2=num("#xo28P2"),wash=num("#xo28Wash"),out=$("#xo28Out");
  if(![p1,p2,wash].every(isFinite)||wash<0){out.textContent="Enter both period effects and a washout of at least 0 half-lives.";lastX=null;return;}
  var residual=Math.pow(0.5,wash),avg=(p1+p2)/2,shrink=p1!==0?100*(p1-p2)/Math.abs(p1):0;
  var verdict=residual>0.05?"CARRYOVER WARNING: over 5% of the first treatment remains at crossover. Lengthen washout (about 5 half-lives leaves ~3%), measure residual levels, or use a parallel design; period-2 contrasts are contaminated.":
   Math.abs(shrink)>=30?"Washout looks adequate on half-lives, but the period effect shrank by 30% or more: audit period effects, disease progression, learning and dropout before pooling periods.":
   "Washout and period stability both look acceptable in this simple check. Still pre-specify carryover tests and report period-specific effects, not only the pooled average.";
  lastX={kind:"crossover-carryover-check",at:new Date().toISOString(),period1Effect:p1,period2Effect:p2,washoutHalfLives:wash,residualPercent:100*residual,averageEffect:avg,shrinkagePercent:shrink,verdict:verdict,caveat:"Half-life washout assumes first-order elimination and no lasting biological effect: receptor changes, immune memory, microbiome shifts and disease modification can carry over long after drug levels vanish. Crossover suits stable conditions and reversible effects only."};
  out.textContent="Residual carryover "+(100*residual).toFixed(1)+"% after "+wash.toFixed(1)+" half-lives, average effect "+avg.toFixed(2)+", period-2 shrinkage "+shrink.toFixed(1)+"%. "+verdict;
 };
 $("#xo28Export").onclick=function(){if(!lastX){$("#xo28Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-crossover-carryover-check.json",JSON.stringify(lastX,null,2));};
}
})();
