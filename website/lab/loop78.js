"use strict";
/* Loop 78: basophil density, magnetic targeting delivery, hair-follicle reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Basophil density checker in Evidence */
var a78f=[["bas78Cells","Basophils counted",40],["bas78Area","Area examined mm2",0.5],["bas78Cut","High density threshold per mm2",50]];
if(block("evidence","bas78","<h3>Basophil checker — rare alarm crews in the district</h3>"+
 '<p class="note">Teaching model: basophils are rare alarm crews carrying histamine-like signals. A dense patch can mark allergy-style recruitment, but count alone does not prove they drive the neighbourhood.</p>'+
 fields(a78f)+'<p><button class="btn gold" id="bas78Run" type="button">Check density</button> <button class="btn ghost" id="bas78Export" type="button">Export density check</button></p><div id="bas78Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#bas78Run").onclick=function(){
  var cells=num("#bas78Cells"),area=num("#bas78Area"),cut=num("#bas78Cut"),out=$("#bas78Out");
  if(![cells,area,cut].every(isFinite)||cells<0||area<=0||cut<=0){out.textContent="Enter basophils at least 0, area above 0, and a density threshold above 0.";lastA=null;return;}
  var density=cells/area;
  var verdict=density>=cut?"BASOPHIL WARNING: rare alarm crews are dense in this model, so recruitment signals and granule release need audit before calling the neighbourhood quiet.":"Density sits below the chosen high threshold in this model — activation state can still matter more than count.";
  lastA={kind:"basophil-density-check",at:new Date().toISOString(),basophils:cells,areaMm2:area,densityPerMm2:density,thresholdPerMm2:cut,verdict:verdict,caveat:"Teaching basophil density model, not clinical classification. Real assessment needs current guideline rules, tissue context and clinician review. Research model only, no medical advice."};
  out.textContent="Basophils "+cells.toFixed(0)+" in "+area.toFixed(2)+" mm2 gives density "+density.toFixed(1)+" per mm2, threshold "+cut.toFixed(0)+". "+verdict;
 };
 $("#bas78Export").onclick=function(){if(!lastA){$("#bas78Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-basophil-density-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Magnetic targeting checker in Simulator */
var b78f=[["mag78Dose","Injected dose mg",100],["mag78Capture","Captured at target %",3],["mag78Retain","Retained after capture %",50],["mag78Need","Amount needed at target mg",5]];
if(block("simulator","mag78","<h3>Magnetic-targeting checker — magnet must hold the courier</h3>"+
 '<p class="note">Synthetic model: magnetic couriers pass the district and an external magnet tries to hold them there. Capture is not delivery: couriers must also stay long enough to unload.</p>'+
 fields(b78f)+'<p><button class="btn gold" id="mag78Run" type="button">Check magnetic delivery</button> <button class="btn ghost" id="mag78Export" type="button">Export magnetic check</button></p><div id="mag78Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#mag78Run").onclick=function(){
  var dose=num("#mag78Dose"),capture=num("#mag78Capture"),retain=num("#mag78Retain"),need=num("#mag78Need"),out=$("#mag78Out");
  if(![dose,capture,retain,need].every(isFinite)||dose<=0||capture<=0||capture>100||retain<=0||retain>100||need<=0){out.textContent="Enter dose and amount needed above 0, and capture and retention shares above 0 and at most 100.";lastB=null;return;}
  var arrived=dose*capture/100*retain/100;
  var doseNeeded=need/(capture/100*retain/100);
  var verdict=arrived>=need?"Delivered amount reaches the needed level in this synthetic model — field depth, heating and off-target capture still need separate audit.":"MAGNETIC WARNING: the magnet captures or holds too little in this model, so delivery falls short before any benefit claim.";
  lastB={kind:"magnetic-targeting-delivery-check",at:new Date().toISOString(),injectedDoseMg:dose,capturePercent:capture,retentionPercent:retain,arrivedMg:arrived,neededMg:need,injectedDoseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic magnetic targeting delivery model. Real delivery needs validated field, particle and safety studies. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(1)+" mg at "+capture.toFixed(1)+"% captured and "+retain.toFixed(1)+"% retained gives "+arrived.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, injected dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#mag78Export").onclick=function(){if(!lastB){$("#mag78Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-magnetic-targeting-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Hair-follicle reserve checker in Ageing */
var c78f=[["hai78Now","Current follicles per cm2",160],["hai78Floor","Low reserve threshold per cm2",100],["hai78Loss","Follicle loss per year",2]];
if(block("ageing","hai78","<h3>Hair-follicle-reserve checker — follicle crew thins</h3>"+
 '<p class="note">Teaching model, no dataset claimed: follicles are tiny hair factories whose stem-cell crew can shrink or miniaturise. Treat the gap above a low threshold as factory reserve.</p>'+
 fields(c78f)+'<p><button class="btn gold" id="hai78Run" type="button">Check follicle reserve</button> <button class="btn ghost" id="hai78Export" type="button">Export follicle check</button></p><div id="hai78Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#hai78Run").onclick=function(){
  var now=num("#hai78Now"),floor=num("#hai78Floor"),loss=num("#hai78Loss"),out=$("#hai78Out");
  if(![now,floor,loss].every(isFinite)||now<=0||floor<0||floor>=now||loss<=0){out.textContent="Enter a current follicle density above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-floor)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, follicles reach the chosen low threshold within a planning horizon, so hormone, inflammation and nutrition drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — disease and injury can still spend follicles separately.";
  lastC={kind:"hair-follicle-reserve-check",at:new Date().toISOString(),currentPerCm2:now,thresholdPerCm2:floor,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching hair-follicle reserve model, no dataset claimed. Real assessment needs validated scalp examination. Research model only, no medical advice."};
  out.textContent="Follicles "+now.toFixed(0)+" to "+floor.toFixed(0)+" per cm2 at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#hai78Export").onclick=function(){if(!lastC){$("#hai78Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-hair-follicle-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
