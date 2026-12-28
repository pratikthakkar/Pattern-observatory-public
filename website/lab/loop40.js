"use strict";
/* Loop 40: mutational signature, senescence burden, adaptive therapy. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Mutational signature in Evidence */
var s40f=[["sig40Total","Total mutations",200],["sig40Share","Signature share %",40],["sig40Bg","Background share %",10]];
if(block("evidence","sig40","<h3>Mutational-signature checker — a fingerprint needs a background</h3>"+
 '<p class="note">A signature share means little alone: compare it with the share expected from background processes. The excess count and enrichment show whether a mutational process plausibly left extra fingerprints.</p>'+
 fields(s40f)+'<p><button class="btn gold" id="sig40Run" type="button">Check signature excess</button> <button class="btn ghost" id="sig40Export" type="button">Export signature check</button></p><div id="sig40Out" aria-live="polite"></div>')){
 var lastS=null;
 $("#sig40Run").onclick=function(){
  var tot=num("#sig40Total"),sh=num("#sig40Share"),bg=num("#sig40Bg"),out=$("#sig40Out");
  if(![tot,sh,bg].every(isFinite)||tot<1||Math.floor(tot)!==tot||sh<0||sh>100||bg<=0||bg>100){out.textContent="Enter whole total mutations at least 1, signature share between 0 and 100%, and background share above 0 and at most 100%.";lastS=null;return;}
  var obs=tot*sh/100,exp=tot*bg/100,excess=obs-exp,enrich=sh/bg;
  var verdict=enrich>=2&&excess>=20?"SIGNATURE EXCESS SIGNAL: far more mutations carry this fingerprint than background predicts. Ask which process wrote them, in which cells, and whether it is still active.":(enrich<1.5?"Signature share is close to background in this model, so the fingerprint claim is weak without more mutations or a sharper context definition.":"There is some excess, but counts or enrichment are modest; widen the mutation set before naming a process.");
  lastS={kind:"mutational-signature-check",at:new Date().toISOString(),totalMutations:tot,signatureSharePercent:sh,backgroundSharePercent:bg,observedSignatureMutations:obs,expectedBackgroundMutations:exp,excessMutations:excess,enrichment:enrich,verdict:verdict,caveat:"Signature fitting is unstable at low mutation counts and signatures overlap. Background choice, trinucleotide context, panel territory and treatment history can manufacture or erase an apparent excess."};
  out.textContent="Observed "+obs.toFixed(1)+" signature mutations vs "+exp.toFixed(1)+" expected from background; excess "+excess.toFixed(1)+", enrichment "+enrich.toFixed(2)+"x. "+verdict;
 };
 $("#sig40Export").onclick=function(){if(!lastS){$("#sig40Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-mutational-signature-check.json",JSON.stringify(lastS,null,2));};
}
/* 2 Senescence burden in Ageing */
var e40f=[["sen40Share","Senescent-cell share %",15],["sen40Fold","SASP output per senescent cell (fold vs normal)",5],["sen40Clear","Clearance achieved %",50]];
if(block("ageing","sen40","<h3>Senescence-burden checker — zombie cells shout through SASP</h3>"+
 '<p class="note">Teaching model, no dataset claimed: senescent cells stop dividing but secrete inflammatory SASP signals. Residual share after clearance, weighted by SASP output, estimates the shouting load left in the tissue.</p>'+
 fields(e40f)+'<p><button class="btn gold" id="sen40Run" type="button">Check senescence burden</button> <button class="btn ghost" id="sen40Export" type="button">Export burden check</button></p><div id="sen40Out" aria-live="polite"></div>')){
 var lastE=null;
 $("#sen40Run").onclick=function(){
  var sh=num("#sen40Share"),fold=num("#sen40Fold"),cl=num("#sen40Clear"),out=$("#sen40Out");
  if(![sh,fold,cl].every(isFinite)||sh<=0||sh>100||fold<=0||cl<0||cl>100){out.textContent="Enter senescent share above 0 and at most 100%, SASP fold above 0, and clearance between 0 and 100%.";lastE=null;return;}
  var residual=sh*(1-cl/100),load=residual*fold,before=sh*fold;
  var verdict=residual>=5?"SENESCENCE BURDEN WARNING: a large shouting minority remains in this model. Clearing half the zombie cells may still leave most inflammatory load if SASP output per cell is high.":(residual<2?"Residual senescent share is small in this model, so SASP load falls sharply — if clearance really reached every tissue pocket.":"Residual burden is intermediate; measure SASP markers, not just cell counts, before claiming rejuvenation.");
  lastE={kind:"senescence-burden-check",at:new Date().toISOString(),senescentSharePercent:sh,saspFold:fold,clearancePercent:cl,residualSharePercent:residual,saspLoadIndex:load,saspLoadBefore:typeof before==="number"?before:null,verdict:verdict,caveat:"Teaching model only, no dataset claimed. Senescence markers are imperfect, SASP varies by tissue and trigger, and clearing senescent cells can impair wound healing; burden arithmetic is not a treatment claim."};
  out.textContent="Residual senescent share "+residual.toFixed(1)+"%; SASP load index "+load.toFixed(1)+" (was "+before.toFixed(1)+" before clearance). "+verdict;
 };
 $("#sen40Export").onclick=function(){if(!lastE){$("#sen40Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-senescence-burden-check.json",JSON.stringify(lastE,null,2));};
}
/* 3 Adaptive therapy in Simulator */
var d40f=[["adapt40Cells","Rogue cells at start",1000000000],["adapt40Sens","Drug-sensitive share %",90],["adapt40Kill","Sensitive cells killed %",99],["adapt40Grow","Resistant growth over interval %",20]];
if(block("simulator","adapt40","<h3>Adaptive-therapy checker — killing the sensitive frees the resistant</h3>"+
 '<p class="note">Synthetic model: maximal killing can remove the sensitive competitors that were holding resistant rogue cells in check. This checker shows the post-treatment composition, not just the shrinkage headline.</p>'+
 fields(d40f)+'<p><button class="btn gold" id="adapt40Run" type="button">Check competitive release</button> <button class="btn ghost" id="adapt40Export" type="button">Export adaptive check</button></p><div id="adapt40Out" aria-live="polite"></div>')){
 var lastD=null;
 $("#adapt40Run").onclick=function(){
  var cells=num("#adapt40Cells"),sens=num("#adapt40Sens"),kill=num("#adapt40Kill"),grow=num("#adapt40Grow"),out=$("#adapt40Out");
  if(![cells,sens,kill,grow].every(isFinite)||cells<1||sens<=0||sens>=100||kill<0||kill>100||grow<-100){out.textContent="Enter rogue cells at least 1, sensitive share above 0 and below 100%, kill between 0 and 100%, and resistant growth at least -100%.";lastD=null;return;}
  var sensLeft=cells*sens/100*(1-kill/100),resLeft=cells*(1-sens/100)*(1+grow/100),total=sensLeft+resLeft,resShare=100*resLeft/total;
  var verdict=resShare>=80?"COMPETITIVE-RELEASE WARNING: treatment shrank the tumour but handed the neighbourhood to resistant cells in this model. Shrinkage alone hides who survived; track composition, not only size.":(resShare<50?"Resistant cells remain a minority after treatment in this model, so sensitive competitors still constrain them.":"Resistant share is now substantial; the next round faces a different population than the first.");
  lastD={kind:"adaptive-therapy-check",at:new Date().toISOString(),rogueCells:cells,sensitiveSharePercent:sens,killPercent:kill,resistantGrowthPercent:grow,sensitiveRemaining:sensLeft,resistantRemaining:resLeft,totalRemaining:total,resistantSharePercent:resShare,verdict:verdict,caveat:"Synthetic two-population model with no spatial structure, fitness cost, drug pharmacokinetics or new resistance mutations. Adaptive dosing is a research hypothesis, never patient advice."};
  out.textContent="Remaining "+Math.round(total).toLocaleString("en-IN")+" cells; resistant share is "+resShare.toFixed(1)+"% after treatment. "+verdict;
 };
 $("#adapt40Export").onclick=function(){if(!lastD){$("#adapt40Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-adaptive-therapy-check.json",JSON.stringify(lastD,null,2));};
}
})();
