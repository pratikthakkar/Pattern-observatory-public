"use strict";
/* Loop 32: copy-number log2, ITT dilution, neoantigen funnel. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Copy-number log2 in Evidence */
var c32f=[["cn32Log2","Observed log2 copy ratio",0.58],["cn32Purity","Tumour purity %",50]];
if(block("evidence","cn32","<h3>Copy-number checker — log2 ratio is not copies per rogue cell</h3>"+
 '<p class="note">A panel log2 ratio mixes rogue and good cells. Undo the purity dilution before calling a gain, amplification, or homozygous deletion.</p>'+
 fields(c32f)+'<p><button class="btn gold" id="cn32Run" type="button">Check copy number</button> <button class="btn ghost" id="cn32Export" type="button">Export copy-number check</button></p><div id="cn32Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#cn32Run").onclick=function(){
  var log2=num("#cn32Log2"),pur=num("#cn32Purity"),out=$("#cn32Out");
  if(![log2,pur].every(isFinite)||pur<=0||pur>100){out.textContent="Enter a finite log2 ratio and purity above 0 and at most 100%.";lastC=null;return;}
  var p=pur/100,ratio=Math.pow(2,log2),cn=(2*ratio-(1-p)*2)/p;
  var nearest=Math.max(0,Math.round(cn)),dist=Math.abs(cn-nearest);
  var verdict=cn<0?"IMPOSSIBLE COPY NUMBER WARNING: purity-corrected copies are negative ("+cn.toFixed(2)+"). Purity is overestimated, the baseline ploidy is not diploid, or the segment call is wrong; a homozygous-deletion claim cannot rest on arithmetic that breaks.":
   dist>0.35?"NON-INTEGER WARNING: corrected copies "+cn.toFixed(2)+" sit far from any whole number, suggesting subclonality, wrong purity, or wrong baseline ploidy. Report the fraction, not a clean integer story.":
   "Corrected copies are near "+nearest+" per rogue cell. Subclonal mixtures can still average to an integer, so pair this with VAF/CCF before claiming every rogue cell carries it.";
  lastC={kind:"copy-number-log2-check",at:new Date().toISOString(),log2Ratio:log2,purityPercent:pur,linearRatio:ratio,correctedCopiesPerTumourCell:cn,nearestInteger:nearest,verdict:verdict,caveat:"Assumes diploid baseline in good cells and tumour, one segment, uniform purity. Whole-genome doubling, subclonal segments, and normal contamination gradients change the correction; absolute copy number needs allele-specific modelling."};
  out.textContent="Log2 "+log2.toFixed(2)+" at "+pur+"% purity corrects to "+cn.toFixed(2)+" copies per rogue cell (nearest whole number "+nearest+"). "+verdict;
 };
 $("#cn32Export").onclick=function(){if(!lastC){$("#cn32Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-copy-number-check.json",JSON.stringify(lastC,null,2));};
}
/* 2 ITT dilution in Experiment */
var i32f=[["itt32Effect","Per-protocol effect if fully taken (points)",-10],["itt32Treated","Actually took treatment in treated arm %",80],["itt32Control","Got treatment anyway in control arm %",10]];
if(block("experiment","itt32","<h3>ITT dilution checker — non-adherence shrinks the randomised effect</h3>"+
 '<p class="note">Intention-to-treat keeps randomisation honest but dilutes the effect by the adherence gap. Power on the diluted number, not the per-protocol hope.</p>'+
 fields(i32f)+'<p><button class="btn gold" id="itt32Run" type="button">Check ITT dilution</button> <button class="btn ghost" id="itt32Export" type="button">Export dilution check</button></p><div id="itt32Out" aria-live="polite"></div>')){
 var lastI=null;
 $("#itt32Run").onclick=function(){
  var eff=num("#itt32Effect"),t=num("#itt32Treated"),c=num("#itt32Control"),out=$("#itt32Out");
  if(![eff,t,c].every(isFinite)||t<0||t>100||c<0||c>100){out.textContent="Enter a finite effect and adherence percentages between 0 and 100%.";lastI=null;return;}
  var gap=(t-c)/100,itt=eff*gap,inflation=gap!==0?1/(gap*gap):Infinity;
  var verdict=Math.abs(gap)<0.5?"DILUTION WARNING: adherence gap is only "+(100*gap).toFixed(0)+" points, so the ITT effect is under half the per-protocol effect and sample size inflates about "+inflation.toFixed(2)+"x. Fix delivery/adherence or power honestly; do not rescue with per-protocol analysis, which breaks randomisation.":
   "Dilution is manageable but real: sample size still inflates about "+inflation.toFixed(2)+"x versus full adherence. Report ITT as primary and adherence transparently.";
  lastI={kind:"itt-dilution-check",at:new Date().toISOString(),perProtocolEffect:eff,treatedAdherencePercent:t,controlCrossoverPercent:c,adherenceGap:gap,ittEffect:itt,sampleInflationFactor:inflation,verdict:verdict,caveat:"Linear dilution assumes effect only in takers and no partial-dose benefit. Complier-average (CACE/instrumental-variable) estimation needs exclusion and monotonicity assumptions; per-protocol subsets are confounded by who adheres."};
  out.textContent="Per-protocol effect "+eff.toFixed(1)+" with adherence gap "+(100*gap).toFixed(0)+" points dilutes to ITT effect "+itt.toFixed(1)+". Sample inflation about "+inflation.toFixed(2)+"x. "+verdict;
 };
 $("#itt32Export").onclick=function(){if(!lastI){$("#itt32Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-itt-dilution-check.json",JSON.stringify(lastI,null,2));};
}
/* 3 Neoantigen funnel in Simulator */
var n32f=[["neo32Mut","Candidate mutations",100],["neo32Bind","Bind HLA tray %",10],["neo32Expr","Expressed %",50],["neo32Hla","HLA retained %",80]];
if(block("simulator","neo32","<h3>Neoantigen funnel checker — most strange badges never reach the tray</h3>"+
 '<p class="note">Synthetic teaching model. A predicted badge must bind, be expressed, and keep its HLA tray. Multiply the funnel before promising immune visibility.</p>'+
 fields(n32f)+'<p><button class="btn gold" id="neo32Run" type="button">Check neoantigen funnel</button> <button class="btn ghost" id="neo32Export" type="button">Export funnel check</button></p><div id="neo32Out" aria-live="polite"></div>')){
 var lastN=null;
 $("#neo32Run").onclick=function(){
  var mut=num("#neo32Mut"),bind=num("#neo32Bind"),expr=num("#neo32Expr"),hla=num("#neo32Hla"),out=$("#neo32Out");
  if(![mut,bind,expr,hla].every(isFinite)||mut<1||[bind,expr,hla].some(function(x){return x<0||x>100;})){out.textContent="Enter at least 1 candidate mutation and funnel percentages between 0 and 100%.";lastN=null;return;}
  var per=(bind/100)*(expr/100)*(hla/100),expected=mut*per,pAny=100*(1-Math.pow(1-per,mut));
  var verdict=expected<1?"FUNNEL WARNING: expected presented badges are under 1 ("+expected.toFixed(2)+"), so most such tumours show the immune police nothing from this funnel. More mutations, better binding, or restoring expression/HLA must change the maths before a vaccine story survives.":
   "Expected presented badges "+expected.toFixed(1)+", but presentation is not recognition: T-cell repertoire, tolerance, and neighbourhood suppression still decide whether police act. Validate display directly where possible.";
  lastN={kind:"neoantigen-funnel-check",at:new Date().toISOString(),candidateMutations:mut,bindingPercent:bind,expressionPercent:expr,hlaRetainedPercent:hla,perMutationPresentationProbability:per,expectedPresented:expected,probabilityAtLeastOnePercent:pAny,verdict:verdict,caveat:"Independent multiplicative funnel with guessed stage rates. Binding prediction error, clonality, antigen processing, HLA loss of heterozygosity, and immunopeptidomics validation dominate real presentation; synthetic rates prove nothing about a patient."};
  out.textContent=mut+" candidates through the funnel give expected presented badges "+expected.toFixed(1)+", chance of at least one "+pAny.toFixed(1)+"%. "+verdict;
 };
 $("#neo32Export").onclick=function(){if(!lastN){$("#neo32Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-neoantigen-funnel-check.json",JSON.stringify(lastN,null,2));};
}
})();
