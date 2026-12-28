"use strict";
/* Loop 56: surgical margin, plasma protein binding, cognitive reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Surgical-margin checker in Evidence */
var a56f=[["mar56Margin","Closest margin mm",1],["mar56Size","Tumour size mm",30],["mar56Cut","Close-margin threshold mm",2]];
if(block("evidence","mar56","<h3>Surgical-margin checker — the edge is a measurement, not a word</h3>"+
 '<p class="note">Teaching model: margin distance and tumour size together say how much clear ground surrounds the rogue family. A one-millimetre edge around a large tumour is a thinner safety ring than the word clear suggests.</p>'+
 fields(a56f)+'<p><button class="btn gold" id="mar56Run" type="button">Check margin</button> <button class="btn ghost" id="mar56Export" type="button">Export margin check</button></p><div id="mar56Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#mar56Run").onclick=function(){
  var margin=num("#mar56Margin"),size=num("#mar56Size"),cut=num("#mar56Cut"),out=$("#mar56Out");
  if(![margin,size,cut].every(isFinite)||margin<0||size<=0||cut<=0){out.textContent="Enter margin at or above 0, tumour size above 0, and threshold above 0.";lastA=null;return;}
  var ratio=margin/size;
  var verdict=margin===0?"INVOLVED MARGIN WARNING: rogue cells reach the cut edge in this model, so residual disease at the edge must be assumed until proven otherwise.":margin<cut?"CLOSE MARGIN WARNING: the clear ring is under the chosen threshold in this model, so microscopic rogue fingers beyond the visible edge remain a live possibility.":"Margin sits at or above the chosen threshold in this model — orientation, ink artefact and multifocal disease still decide whether that ring is truly clear.";
  lastA={kind:"surgical-margin-check",at:new Date().toISOString(),marginMm:margin,tumourSizeMm:size,marginToSizeRatio:ratio,thresholdMm:cut,verdict:verdict,caveat:"Teaching margin model, not clinical classification. Real margin assessment needs current guideline rules, specimen orientation, tumour type and pathologist review. Research model only, no medical advice."};
  out.textContent="Margin "+margin.toFixed(1)+" mm around "+size.toFixed(1)+" mm tumour, margin-to-size ratio "+ratio.toFixed(2)+", threshold "+cut.toFixed(1)+" mm. "+verdict;
 };
 $("#mar56Export").onclick=function(){if(!lastA){$("#mar56Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-surgical-margin-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Plasma protein-binding checker in Simulator */
var b56f=[["bind56Total","Total plasma concentration nM",1000],["bind56Bound","Bound percent",99],["bind56Need","Free concentration needed nM",50]];
if(block("simulator","bind56","<h3>Protein-binding checker — most of the packet is handcuffed</h3>"+
 '<p class="note">Synthetic model: only the unbound share of a packet in blood can leave vessels and enter rogue cells. A headline concentration can look huge while the free, working share is tiny.</p>'+
 fields(b56f)+'<p><button class="btn gold" id="bind56Run" type="button">Check binding</button> <button class="btn ghost" id="bind56Export" type="button">Export binding check</button></p><div id="bind56Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#bind56Run").onclick=function(){
  var total=num("#bind56Total"),bound=num("#bind56Bound"),need=num("#bind56Need"),out=$("#bind56Out");
  if(![total,bound,need].every(isFinite)||total<=0||bound<0||bound>=100||need<=0){out.textContent="Enter total and needed above 0, and bound percent at or above 0 and below 100.";lastB=null;return;}
  var freeShare=1-bound/100,free=total*freeShare,totalNeeded=need/freeShare;
  var verdict=free<need?"BINDING WARNING: the free working share is below the needed level in this model, so total blood concentration overstates what rogue cells can receive.":"Free share clears the needed bar in this model — tissue binding, transporters and clearance still decide the level inside rogue cells.";
  lastB={kind:"protein-binding-check",at:new Date().toISOString(),totalNm:total,boundPercent:bound,freeNm:free,neededFreeNm:need,totalNeededNm:totalNeeded,verdict:verdict,caveat:"Synthetic free-fraction model. Real exposure needs unbound clearance, tissue binding, transporters, metabolites and concentration over time. Research model only, no treatment advice."};
  out.textContent="Free concentration "+free.toFixed(1)+" nM of "+need.toFixed(1)+" nM needed, total needed "+totalNeeded.toFixed(0)+" nM at this binding. "+verdict;
 };
 $("#bind56Export").onclick=function(){if(!lastB){$("#bind56Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-protein-binding-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Cognitive-reserve checker in Ageing */
var c56f=[["cog56Now","Cognitive score now",28],["cog56Floor","Concern threshold score",24],["cog56Loss","Yearly score loss",0.15]];
if(block("ageing","cog56","<h3>Cognitive-reserve checker — spare thinking capacity spent slowly</h3>"+
 '<p class="note">Teaching model, no dataset claimed: a cognitive score drifts down by a fixed amount each year. Education, sleep, hearing, exercise and vascular health decide how much reserve is built before the drift matters.</p>'+
 fields(c56f)+'<p><button class="btn gold" id="cog56Run" type="button">Check cognitive reserve</button> <button class="btn ghost" id="cog56Export" type="button">Export cognitive check</button></p><div id="cog56Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#cog56Run").onclick=function(){
  var now=num("#cog56Now"),floor=num("#cog56Floor"),loss=num("#cog56Loss"),out=$("#cog56Out");
  if(![now,floor,loss].every(isFinite)||floor<0||floor>=now||loss<=0){out.textContent="Enter threshold below the current score, and yearly loss above 0.";lastC=null;return;}
  var years=(now-floor)/loss;
  var verdict=years<=35?"RESERVE WARNING: spare capacity reaches the concern line within about three decades in this model, so hearing, sleep, exercise and blood-pressure control are reserve protection, not extras.":"Reserve lasts many decades at this loss rate in this model — delirium, stroke or untreated hearing loss can spend years of reserve at once.";
  lastC={kind:"cognitive-reserve-check",at:new Date().toISOString(),scoreNow:now,thresholdScore:floor,yearlyLoss:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching linear-decline model, no ageing dataset claimed. Real cognitive assessment needs validated testing, function, mood, sleep, hearing, medication and vascular review. Research model only, no medical advice."};
  out.textContent="Score "+now.toFixed(1)+" to "+floor.toFixed(1)+" in about "+years.toFixed(1)+" years at this loss rate. "+verdict;
 };
 $("#cog56Export").onclick=function(){if(!lastC){$("#cog56Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-cognitive-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
