"use strict";
/* Loop 77: eosinophil density, ultrasound cavitation delivery, photoreceptor reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Eosinophil density checker in Evidence */
var a77f=[["eos77Cells","Eosinophils counted",75],["eos77Area","Area examined mm2",0.5],["eos77Cut","High density threshold per mm2",100]];
if(block("evidence","eos77","<h3>Eosinophil checker — pink alarm crews in the district</h3>"+
 '<p class="note">Teaching model: eosinophils are pink-staining alarm crews whose granules can injure tissue or fight parasites. Density alone does not prove help or harm; location, activation and cause still need audit.</p>'+
 fields(a77f)+'<p><button class="btn gold" id="eos77Run" type="button">Check density</button> <button class="btn ghost" id="eos77Export" type="button">Export density check</button></p><div id="eos77Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#eos77Run").onclick=function(){
  var cells=num("#eos77Cells"),area=num("#eos77Area"),cut=num("#eos77Cut"),out=$("#eos77Out");
  if(![cells,area,cut].every(isFinite)||cells<0||area<=0||cut<=0){out.textContent="Enter eosinophils at least 0, area above 0, and a density threshold above 0.";lastA=null;return;}
  var density=cells/area;
  var verdict=density>=cut?"EOSINOPHIL WARNING: pink alarm crews are dense in this model, so granule injury and recruitment signals need audit before calling the neighbourhood neutral.":"Density sits below the chosen high threshold in this model — activation state can still matter more than count.";
  lastA={kind:"eosinophil-density-check",at:new Date().toISOString(),eosinophils:cells,areaMm2:area,densityPerMm2:density,thresholdPerMm2:cut,verdict:verdict,caveat:"Teaching eosinophil density model, not clinical classification. Real assessment needs current guideline rules, tissue context and clinician review. Research model only, no medical advice."};
  out.textContent="Eosinophils "+cells.toFixed(0)+" in "+area.toFixed(2)+" mm2 gives density "+density.toFixed(1)+" per mm2, threshold "+cut.toFixed(0)+". "+verdict;
 };
 $("#eos77Export").onclick=function(){if(!lastA){$("#eos77Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-eosinophil-density-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Ultrasound cavitation checker in Simulator */
var b77f=[["cav77Bubbles","Microbubbles injected",1000000000],["cav77Payload","Packets per bubble",100],["cav77Share","Bubbles that cavitate at target %",2],["cav77Need","Packets needed at target",10000000000]];
if(block("simulator","cav77","<h3>Ultrasound-cavitation checker — tiny bubbles pop open the gate</h3>"+
 '<p class="note">Synthetic model: sound makes microbubbles shake and pop near the target, briefly opening vessel gates. Only bubbles that cavitate at the target deliver their packets; the rest are noise or risk.</p>'+
 fields(b77f)+'<p><button class="btn gold" id="cav77Run" type="button">Check cavitation</button> <button class="btn ghost" id="cav77Export" type="button">Export cavitation check</button></p><div id="cav77Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#cav77Run").onclick=function(){
  var bubbles=num("#cav77Bubbles"),payload=num("#cav77Payload"),share=num("#cav77Share"),need=num("#cav77Need"),out=$("#cav77Out");
  if(![bubbles,payload,share,need].every(isFinite)||bubbles<=0||payload<=0||share<=0||share>100||need<=0){out.textContent="Enter bubbles, packets per bubble and packets needed above 0, and a cavitating share above 0 and at most 100.";lastB=null;return;}
  var delivered=bubbles*payload*share/100;
  var bubblesNeeded=need/(payload*share/100);
  var verdict=delivered>=need?"Delivered packets reach the needed level in this synthetic model — vessel injury and off-target popping still need separate audit.":"CAVITATION WARNING: too few bubbles pop at the target in this model, so packet delivery falls short before any benefit claim.";
  lastB={kind:"ultrasound-cavitation-delivery-check",at:new Date().toISOString(),microbubbles:bubbles,packetsPerBubble:payload,cavitatingSharePercent:share,deliveredPackets:delivered,packetsNeeded:need,microbubblesNeeded:bubblesNeeded,verdict:verdict,caveat:"Synthetic ultrasound cavitation delivery model. Real delivery needs validated acoustic, bubble and safety studies. Research model only, no medical advice."};
  out.textContent="Microbubbles "+bubbles.toExponential(2)+" x "+payload.toFixed(0)+" packets at "+share.toFixed(1)+"% cavitating gives "+delivered.toExponential(2)+" packets of "+need.toExponential(2)+" needed, bubbles needed "+bubblesNeeded.toExponential(2)+". "+verdict;
 };
 $("#cav77Export").onclick=function(){if(!lastB){$("#cav77Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-ultrasound-cavitation-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Photoreceptor reserve checker in Ageing */
var c77f=[["pho77Now","Current photoreceptors per mm2",100000],["pho77Floor","Low reserve threshold per mm2",60000],["pho77Loss","Cell loss per year",1300]];
if(block("ageing","pho77","<h3>Photoreceptor-reserve checker — light sensors do not regrow</h3>"+
 '<p class="note">Teaching model, no dataset claimed: rods and cones are light sensors that barely replace themselves. Treat the gap above a low threshold as sensor reserve.</p>'+
 fields(c77f)+'<p><button class="btn gold" id="pho77Run" type="button">Check sensor reserve</button> <button class="btn ghost" id="pho77Export" type="button">Export sensor check</button></p><div id="pho77Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#pho77Run").onclick=function(){
  var now=num("#pho77Now"),floor=num("#pho77Floor"),loss=num("#pho77Loss"),out=$("#pho77Out");
  if(![now,floor,loss].every(isFinite)||now<=0||floor<0||floor>=now||loss<=0){out.textContent="Enter a current sensor density above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-floor)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, light sensors reach the chosen low threshold within a planning horizon, so eye-disease and injury risks need audit early.":"Reserve lasts many decades at this teaching loss rate — disease and injury can still spend sensors separately.";
  lastC={kind:"photoreceptor-reserve-check",at:new Date().toISOString(),currentCellsPerMm2:now,thresholdCellsPerMm2:floor,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching photoreceptor reserve model, no dataset claimed. Real assessment needs validated eye examination. Research model only, no medical advice."};
  out.textContent="Photoreceptors "+now.toFixed(0)+" to "+floor.toFixed(0)+" per mm2 at "+loss.toFixed(0)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#pho77Export").onclick=function(){if(!lastC){$("#pho77Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-photoreceptor-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
