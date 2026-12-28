"use strict";
/* Loop 66: microvessel density, dendritic-cell priming, skin-barrier reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Microvessel density checker in Evidence */
var a66f=[["mvd66Vessels","Microvessels counted",45],["mvd66Area","Hotspot area mm2",0.5],["mvd66Cut","High density threshold per mm2",50]];
if(block("evidence","mvd66","<h3>Microvessel-density checker — new supply roads into the district</h3>"+
 '<p class="note">Teaching model: a rogue district that recruits many tiny blood vessels builds supply roads for oxygen and escape routes for cells. Density per area, not a raw count, is the comparable signal.</p>'+
 fields(a66f)+'<p><button class="btn gold" id="mvd66Run" type="button">Check vessel density</button> <button class="btn ghost" id="mvd66Export" type="button">Export density check</button></p><div id="mvd66Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#mvd66Run").onclick=function(){
  var vessels=num("#mvd66Vessels"),area=num("#mvd66Area"),cut=num("#mvd66Cut"),out=$("#mvd66Out");
  if(![vessels,area,cut].every(isFinite)||vessels<0||Math.floor(vessels)!==vessels||area<=0||cut<=0){out.textContent="Enter a whole vessel count at least 0, hotspot area above 0, and density threshold above 0.";lastA=null;return;}
  var density=vessels/area;
  var verdict=density>=cut?"VESSEL WARNING: supply-road density sits at or above the chosen high threshold in this model, so delivery, oxygen and escape routes all need audit together.":"Vessel density sits below the chosen high threshold in this model — a quiet hotspot still cannot rule out denser districts elsewhere.";
  lastA={kind:"microvessel-density-check",at:new Date().toISOString(),microvesselsCounted:vessels,hotspotAreaMm2:area,densityPerMm2:density,densityThreshold:cut,verdict:verdict,caveat:"Teaching microvessel-density model, not clinical classification. Real assessment needs current guideline rules, validated vessel markers, hotspot selection and pathologist review. Research model only, no medical advice."};
  out.textContent="Counted "+vessels.toFixed(0)+" microvessels in "+area.toFixed(2)+" mm2: density "+density.toFixed(1)+" per mm2, threshold "+cut.toFixed(1)+". "+verdict;
 };
 $("#mvd66Export").onclick=function(){if(!lastA){$("#mvd66Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-microvessel-density-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Dendritic-cell priming checker in Simulator */
var b66f=[["dc66Cells","Dendritic cells",1000000],["dc66Loaded","Cells carrying rogue badge percent",20],["dc66Primed","T cells primed per loaded cell",50],["dc66Needed","Primed T cells needed",50000000]];
if(block("simulator","dc66","<h3>Dendritic-cell priming checker — badge couriers train the police</h3>"+
 '<p class="note">Synthetic model: dendritic cells carry strange-badge samples to T cells and train them. Couriers, badge loading and trainees per courier multiply into the primed police force.</p>'+
 fields(b66f)+'<p><button class="btn gold" id="dc66Run" type="button">Check police training</button> <button class="btn ghost" id="dc66Export" type="button">Export priming check</button></p><div id="dc66Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#dc66Run").onclick=function(){
  var cells=num("#dc66Cells"),loaded=num("#dc66Loaded"),primed=num("#dc66Primed"),needed=num("#dc66Needed"),out=$("#dc66Out");
  if(![cells,loaded,primed,needed].every(isFinite)||cells<=0||loaded<0||loaded>100||primed<=0||needed<=0){out.textContent="Enter dendritic cells above 0, loaded percent from 0 to 100, and primed per cell and needed above 0.";lastB=null;return;}
  var trained=cells*loaded/100*primed;
  var share=100*trained/needed;
  var cellsNeeded=loaded>0?needed/(loaded/100*primed):Infinity;
  var verdict=trained>=needed?"Trained police reach the needed force in this synthetic model — whether they find hidden rogue cells still needs separate audit.":"PRIMING WARNING: badge couriers train only part of the needed police force in this model; courier count, badge loading and trainees per courier multiply together.";
  lastB={kind:"dendritic-cell-priming-check",at:new Date().toISOString(),dendriticCells:cells,loadedPercent:loaded,tCellsPrimedPerLoadedCell:primed,primedTCells:trained,primedTCellsNeeded:needed,shareOfNeededPercent:share,dendriticCellsNeeded:isFinite(cellsNeeded)?cellsNeeded:null,verdict:verdict,caveat:"Synthetic dendritic-cell priming model. Real priming needs antigen presentation, co-stimulation, lymph-node trafficking and measured T-cell expansion. Research model only, no medical advice."};
  out.textContent="Primed "+Math.round(trained).toLocaleString("en-US")+" T cells, "+share.toFixed(1)+"% of "+Math.round(needed).toLocaleString("en-US")+" needed; dendritic cells needed "+(isFinite(cellsNeeded)?cellsNeeded.toExponential(2):"unbounded (no badge loading)")+". "+verdict;
 };
 $("#dc66Export").onclick=function(){if(!lastB){$("#dc66Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-dendritic-cell-priming-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Skin-barrier reserve checker in Ageing */
var c66f=[["skin66Now","Current water loss g per m2 per hour",12],["skin66Ceil","High water-loss threshold",20],["skin66Rise","Water-loss rise per year",0.25]];
if(block("ageing","skin66","<h3>Skin-barrier reserve checker — the city wall leaks slowly</h3>"+
 '<p class="note">Teaching model, no dataset claimed: skin is the city wall and transepidermal water loss measures how much leaks through. Treat the gap below a high-leak threshold as wall reserve.</p>'+
 fields(c66f)+'<p><button class="btn gold" id="skin66Run" type="button">Check wall reserve</button> <button class="btn ghost" id="skin66Export" type="button">Export skin check</button></p><div id="skin66Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#skin66Run").onclick=function(){
  var now=num("#skin66Now"),ceil=num("#skin66Ceil"),rise=num("#skin66Rise"),out=$("#skin66Out");
  if(![now,ceil,rise].every(isFinite)||now<=0||ceil<=now||rise<=0){out.textContent="Enter a current water loss above 0, a threshold above the current value, and yearly rise above 0.";lastC=null;return;}
  var years=(ceil-now)/rise;
  var verdict=years<=35?"RESERVE WARNING: at this teaching rise rate, the city wall reaches the chosen high-leak threshold within a planning horizon, so barrier checks could flag platform change early.":"Reserve lasts many decades at this teaching rise rate — eczema, weather and harsh washing can still move the reading suddenly.";
  lastC={kind:"skin-barrier-reserve-check",at:new Date().toISOString(),currentWaterLoss:now,thresholdWaterLoss:ceil,risePerYear:rise,yearsToThreshold:years,verdict:verdict,caveat:"Teaching skin-barrier reserve model, no dataset claimed. Real assessment needs measured water loss, site, humidity and skin-condition context. Research model only, no medical advice."};
  out.textContent="Water loss "+now.toFixed(1)+" to "+ceil.toFixed(1)+" g/m2/hour at "+rise.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#skin66Export").onclick=function(){if(!lastC){$("#skin66Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-skin-barrier-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
