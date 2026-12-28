"use strict";
/* Loop 36: Bliss synthetic lethality, single-cell doublets, FFPE artefact. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Bliss synthetic lethality in Experiment */
var s36f=[["bliss36A","Viability after losing page A only %",80],["bliss36B","Viability after closing bridge B only %",70],["bliss36AB","Viability after both %",20]];
if(block("experiment","bliss36","<h3>Synthetic-lethality checker — two survivable losses can kill together</h3>"+
 '<p class="note">Bliss independence: if each single loss is survivable, expected double-loss viability is the product. Observed far below that product is a synergy signal; observed near it is just two independent harms adding up.</p>'+
 fields(s36f)+'<p><button class="btn gold" id="bliss36Run" type="button">Check synthetic lethality</button> <button class="btn ghost" id="bliss36Export" type="button">Export lethality check</button></p><div id="bliss36Out" aria-live="polite"></div>')){
 var lastS=null;
 $("#bliss36Run").onclick=function(){
  var a=num("#bliss36A"),b=num("#bliss36B"),ab=num("#bliss36AB"),out=$("#bliss36Out");
  if(![a,b,ab].every(isFinite)||a<=0||b<=0||ab<0||a>100||b>100||ab>100){out.textContent="Enter viabilities above 0 and at most 100% for single losses, and double-loss viability between 0 and 100%.";lastS=null;return;}
  var expected=a*b/100,excess=expected-ab,ratio=ab/expected;
  var verdict=excess>=10?"SYNERGY SIGNAL: double loss kills "+excess.toFixed(1)+" points more than independence predicts. This is the missing-page pattern worth auditing — but only if good cells keep page A, so they never face the double loss.":(excess<=-10?"ANTAGONISM WARNING: double loss kills less than independence predicts; the two harms may share one pathway, so closing bridge B adds little once page A is gone.":"No clear synergy: double-loss viability is close to the independence product, so this pair does not yet show a rogue-only weak point.");
  lastS={kind:"bliss-synthetic-lethality-check",at:new Date().toISOString(),viabilityA:a,viabilityB:b,viabilityBoth:ab,expectedBothBliss:expected,excessKillingPoints:excess,observedOverExpected:ratio,verdict:verdict,caveat:"Bliss assumes the two harms act independently on viability at one dose and one time point. Real synthetic lethality needs dose matrices, rescue by restoring the lost page, multiple cell backgrounds, and proof good cells tolerate closing bridge B at the same exposure."};
  out.textContent="Expected double-loss viability under independence "+expected.toFixed(1)+"%, observed "+ab.toFixed(1)+"%, excess killing "+excess.toFixed(1)+" points (observed/expected "+ratio.toFixed(2)+"). "+verdict;
 };
 $("#bliss36Export").onclick=function(){if(!lastS){$("#bliss36Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-synthetic-lethality-check.json",JSON.stringify(lastS,null,2));};
}
/* 2 Single-cell doublet in Evidence */
var d36f=[["dbl36Cells","Barcodes captured",10000],["dbl36Rate","Doublet rate %",8],["dbl36Rogue","Rogue share of cells %",10]];
if(block("evidence","dbl36","<h3>Single-cell doublet checker — two cells in one barcode fake a hybrid</h3>"+
 '<p class="note">A barcode holding one rogue and one good cell looks like a single cell expressing both programmes. Mixed doublets can invent transition states and fake co-expression that no real cell has.</p>'+
 fields(d36f)+'<p><button class="btn gold" id="dbl36Run" type="button">Check doublets</button> <button class="btn ghost" id="dbl36Export" type="button">Export doublet check</button></p><div id="dbl36Out" aria-live="polite"></div>')){
 var lastD=null;
 $("#dbl36Run").onclick=function(){
  var n=num("#dbl36Cells"),rate=num("#dbl36Rate"),rogue=num("#dbl36Rogue"),out=$("#dbl36Out");
  if(![n,rate,rogue].every(isFinite)||n<1||Math.floor(n)!==n||rate<0||rate>100||rogue<=0||rogue>=100){out.textContent="Enter a whole number of barcodes at least 1, a doublet rate between 0 and 100%, and a rogue share above 0 and below 100%.";lastD=null;return;}
  var doublets=n*rate/100,r=rogue/100,mixedFrac=2*r*(1-r),mixed=doublets*mixedFrac;
  var verdict=(rate>=5||mixed>=100)?"DOUBLET WARNING: about "+Math.round(mixed).toLocaleString("en-IN")+" barcodes are rogue+good mixtures that can fake hybrid states. Remove predicted doublets, use cell hashing or genotype demultiplexing, and never build a new cell type on co-expression alone.":"Doublet contamination is modest in this model; rare claimed hybrid states still need doublet scores shown, because rare states and doublets live at the same frequency.";
  lastD={kind:"single-cell-doublet-check",at:new Date().toISOString(),barcodes:n,doubletRatePercent:rate,rogueSharePercent:rogue,expectedDoublets:doublets,mixedFractionOfDoublets:mixedFrac,expectedMixedBarcodes:mixed,verdict:verdict,caveat:"Assumes random pairing of cells into doublets at the stated rate. Real doublet rates rise with loading concentration and sticky or fragile cell types pair non-randomly, and computational doublet callers miss same-type and some mixed doublets."};
  out.textContent="Expected doublets "+Math.round(doublets).toLocaleString("en-IN")+", of which rogue+good mixtures about "+Math.round(mixed).toLocaleString("en-IN")+" ("+(100*mixedFrac).toFixed(1)+"% of doublets). "+verdict;
 };
 $("#dbl36Export").onclick=function(){if(!lastD){$("#dbl36Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-doublet-check.json",JSON.stringify(lastD,null,2));};
}
/* 3 FFPE artefact in Evidence */
var f36f=[["ffpe36Ct","C>T variants called",120],["ffpe36Total","Total variants called",200],["ffpe36Low","C>T variants at low VAF",90],["ffpe36Fwd","Low-VAF C>T reads, forward orientation",85],["ffpe36Rev","Low-VAF C>T reads, reverse orientation",5]];
if(block("evidence","ffpe36","<h3>FFPE artefact checker — damaged pages fake mutations</h3>"+
 '<p class="note">Formalin fixation deaminates cytosine, creating C>T changes that were never in the living cell. Artefacts cluster at low VAF and often in one read orientation; real rogue badges should not.</p>'+
 fields(f36f)+'<p><button class="btn gold" id="ffpe36Run" type="button">Check FFPE artefact</button> <button class="btn ghost" id="ffpe36Export" type="button">Export artefact check</button></p><div id="ffpe36Out" aria-live="polite"></div>')){
 var lastF=null;
 $("#ffpe36Run").onclick=function(){
  var ct=num("#ffpe36Ct"),tot=num("#ffpe36Total"),low=num("#ffpe36Low"),fwd=num("#ffpe36Fwd"),rev=num("#ffpe36Rev"),out=$("#ffpe36Out");
  if(![ct,tot,low,fwd,rev].every(isFinite)||ct<0||tot<1||low<0||fwd<0||rev<0||ct>tot||low>ct||fwd+rev<1){out.textContent="Enter non-negative counts with C>T no greater than total variants, low-VAF C>T no greater than all C>T, and at least one oriented read.";lastF=null;return;}
  var ctShare=100*ct/tot,lowShare=ct?100*low/ct:0,imbalance=100*Math.max(fwd,rev)/(fwd+rev);
  var verdict=(ctShare>40&&lowShare>50&&imbalance>80)?"FFPE ARTEFACT WARNING: C>T is "+ctShare.toFixed(1)+"% of calls, "+lowShare.toFixed(1)+"% of them sit at low VAF, and orientation imbalance is "+imbalance.toFixed(1)+"%. Treat low-VAF C>T badges as damage until UMI duplex consensus, fresh-frozen comparison, or orientation-aware filtering rescues them.":"No strong artefact pattern on these three signs; individual low-VAF C>T calls can still be deamination, so keep orientation and VAF filters on.";
  lastF={kind:"ffpe-deamination-artefact-check",at:new Date().toISOString(),ctVariants:ct,totalVariants:tot,lowVafCt:low,forwardReads:fwd,reverseReads:rev,ctSharePercent:ctShare,lowVafSharePercent:lowShare,orientationImbalancePercent:imbalance,verdict:verdict,caveat:"Three-sign heuristic only. Ageing and smoking signatures also produce real C>T mutations, and orientation bias tests need per-variant read counts; confirm candidate badges with duplex UMIs, enzymatic repair, or an independent sample type."};
  out.textContent="C>T share "+ctShare.toFixed(1)+"%, low-VAF share of C>T "+lowShare.toFixed(1)+"%, orientation imbalance "+imbalance.toFixed(1)+"%. "+verdict;
 };
 $("#ffpe36Export").onclick=function(){if(!lastF){$("#ffpe36Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-ffpe-artefact-check.json",JSON.stringify(lastF,null,2));};
}
})();
