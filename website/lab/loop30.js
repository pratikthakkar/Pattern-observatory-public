"use strict";
/* Loop 30: TMB uncertainty, subclone nesting, zero-event bounds. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
function phi(z){var t=1/(1+0.2316419*Math.abs(z)),d=0.3989423*Math.exp(-z*z/2),p=d*t*(0.3193815+t*(-0.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));return z>=0?1-p:p;}
/* 1 TMB uncertainty in Evidence */
var t30f=[["tmb30Mut","Counted somatic mutations",30],["tmb30Panel","Panel size sequenced (Mb)",3],["tmb30Thr","TMB-high threshold (mutations/Mb)",10]];
if(block("evidence","tmb30","<h3>TMB uncertainty checker — a threshold is not a cliff</h3>"+
 '<p class="note">Tumour mutational burden is a count divided by panel size, so small panels make noisy TMB. Near a treatment threshold, counting noise alone can flip the label.</p>'+
 fields(t30f)+'<p><button class="btn gold" id="tmb30Run" type="button">Check TMB uncertainty</button> <button class="btn ghost" id="tmb30Export" type="button">Export TMB check</button></p><div id="tmb30Out" aria-live="polite"></div>')){
 var lastT=null;
 $("#tmb30Run").onclick=function(){
  var mut=num("#tmb30Mut"),panel=num("#tmb30Panel"),thr=num("#tmb30Thr"),out=$("#tmb30Out");
  if(![mut,panel,thr].every(isFinite)||mut<0||panel<=0||thr<=0){out.textContent="Enter mutations at least 0, panel size above 0 Mb, and threshold above 0.";lastT=null;return;}
  var tmb=mut/panel,se=Math.sqrt(Math.max(mut,1))/panel,lo=Math.max(0,tmb-1.96*se),hi=tmb+1.96*se;
  var pAbove=mut===0?0:100*(1-phi((thr-tmb)/se));
  var verdict=(lo<thr&&hi>=thr)?"THRESHOLD COIN-FLIP WARNING: the 95% interval crosses the threshold, so this sample could honestly sit on either side. A bigger panel, whole-exome anchor, or repeat sample decides — not rounding.":
   tmb>=thr?"Interval sits above the threshold in this counting model. Biology, assay calibration and germline filtering still need their own audit before any claim.":
   "Interval sits below the threshold in this counting model. A low count on a small panel is weak evidence of truly low TMB; report the interval, not just the label.";
  lastT={kind:"tmb-uncertainty-check",at:new Date().toISOString(),mutations:mut,panelMb:panel,thresholdMutPerMb:thr,tmbMutPerMb:tmb,ci95Low:lo,ci95High:hi,probTrueTmbAtOrAboveThresholdPercent:pAbove,verdict:verdict,caveat:"Poisson counting noise only, normal approximation. Real TMB also shifts with panel gene selection, germline and CHIP filtering, variant-allele cutoffs, purity, and synonymous-variant rules; thresholds validated on one assay do not transport automatically to another."};
  out.textContent="TMB "+tmb.toFixed(1)+" mutations/Mb, 95% interval "+lo.toFixed(1)+" to "+hi.toFixed(1)+", chance true TMB is at or above "+thr+" about "+pAbove.toFixed(0)+"%. "+verdict;
 };
 $("#tmb30Export").onclick=function(){if(!lastT){$("#tmb30Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-tmb-uncertainty-check.json",JSON.stringify(lastT,null,2));};
}
/* 2 Subclone nesting in Simulator */
var s30f=[["nest30Parent","Parent clone cancer-cell fraction %",80],["nest30A","Child subclone A CCF %",50],["nest30B","Child subclone B CCF %",40]];
if(block("simulator","nesting30","<h3>Subclone nesting checker — children cannot outgrow the parent</h3>"+
 '<p class="note">Synthetic teaching model. If two child subclones branch inside a parent clone, their cancer-cell fractions together cannot exceed the parent. When they do, the tree, purity, copy number, or CCF estimates are wrong somewhere.</p>'+
 fields(s30f)+'<p><button class="btn gold" id="nest30Run" type="button">Check subclone nesting</button> <button class="btn ghost" id="nest30Export" type="button">Export nesting check</button></p><div id="nest30Out" aria-live="polite"></div>')){
 var lastN=null;
 $("#nest30Run").onclick=function(){
  var parent=num("#nest30Parent"),a=num("#nest30A"),b=num("#nest30B"),out=$("#nest30Out");
  if(![parent,a,b].every(isFinite)||parent<=0||parent>100||a<0||a>100||b<0||b>100){out.textContent="Enter parent CCF above 0 and each CCF between 0 and 100%.";lastN=null;return;}
  var sum=a+b,excess=sum-parent,parentOnly=parent-sum;
  var verdict=excess>0?"IMPOSSIBLE NESTING WARNING: children exceed the parent by "+excess.toFixed(1)+" points. Re-audit purity, copy number, variant clustering, or whether these are truly sibling branches rather than one linear chain.":
   "Nesting fits: "+parentOnly.toFixed(1)+"% of cancer cells carry the parent alteration without either child. That parent-only remainder is exactly where hidden resistance can restart the family.";
  lastN={kind:"subclone-nesting-check",at:new Date().toISOString(),parentCcfPercent:parent,childACcfPercent:a,childBCcfPercent:b,childrenSumPercent:sum,excessPercent:Math.max(0,excess),parentOnlyPercent:Math.max(0,parentOnly),verdict:verdict,caveat:"Assumes sibling branches inside one parent and comparable CCF estimation error. Linear evolution, convergent mutations, multi-region sampling, and copy-number miscalls can mimic or mask nesting violations; single-cell or multi-region data is the stronger audit."};
  out.textContent="Children sum "+sum.toFixed(1)+"% inside parent "+parent.toFixed(1)+"%. "+verdict;
 };
 $("#nest30Export").onclick=function(){if(!lastN){$("#nest30Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-subclone-nesting-check.json",JSON.stringify(lastN,null,2));};
}
/* 3 Zero-event bounds in Experiment */
var z30f=[["zero30N","Participants / samples observed with zero events",300],["zero30Target","Risk level to exclude %",0.1]];
if(block("experiment","zero30","<h3>Zero-event checker — zero seen is not zero risk</h3>"+
 '<p class="note">No adverse events, no resistant colonies, no rogue pages: zero observations still allow a real rate. The rule of three prices that silence honestly.</p>'+
 fields(z30f)+'<p><button class="btn gold" id="zero30Run" type="button">Check zero-event bound</button> <button class="btn ghost" id="zero30Export" type="button">Export zero-event check</button></p><div id="zero30Out" aria-live="polite"></div>')){
 var lastZ=null;
 $("#zero30Run").onclick=function(){
  var n=num("#zero30N"),target=num("#zero30Target"),out=$("#zero30Out");
  if(![n,target].every(isFinite)||n<1||target<=0||target>=100){out.textContent="Enter at least 1 observation and a target risk between 0 and 100%.";lastZ=null;return;}
  var exact=100*(1-Math.pow(0.05,1/n)),approx=300/n;
  var nNeeded=Math.ceil(Math.log(0.05)/Math.log(1-target/100));
  var verdict=exact>target?"ZERO-EVENT WARNING: zero in "+n+" cannot exclude a "+target+"% rate; you would need about "+nNeeded+" zero-event observations for that claim. Absence of evidence here is not evidence of absence.":
   "Zero in "+n+" does exclude rates above "+target+"% at 95% confidence in this model. Rarer events, delayed events, and unobserved subgroups remain unpriced.";
  lastZ={kind:"zero-event-rule-of-three-check",at:new Date().toISOString(),observationsWithZeroEvents:n,targetRiskPercent:target,exactUpper95Percent:exact,ruleOfThreeUpperPercent:approx,zeroEventObservationsNeeded:nNeeded,verdict:verdict,caveat:"Exact one-sided binomial bound for independent, identical-risk observations with complete follow-up. Clustering, variable exposure time, loss to follow-up, and events outside the observation window all weaken the bound."};
  out.textContent="Zero events in "+n+": exact 95% upper bound "+exact.toFixed(2)+"%, rule-of-three approximation "+approx.toFixed(2)+"%. To exclude "+target+"% needs "+nNeeded+" zero-event observations. "+verdict;
 };
 $("#zero30Export").onclick=function(){if(!lastZ){$("#zero30Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-zero-event-check.json",JSON.stringify(lastZ,null,2));};
}
})();
