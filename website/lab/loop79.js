"use strict";
/* Loop 79: platelet-to-lymphocyte ratio, electroporation delivery, sweat-gland reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Platelet-to-lymphocyte checker in Evidence */
var a79f=[["plr79Plate","Platelets x10^9/L",450],["plr79Lymph","Lymphocytes x10^9/L",1.5],["plr79Cut","High ratio threshold",150]];
if(block("evidence","plr79","<h3>Platelet-to-lymphocyte checker — patch crews versus trained police</h3>"+
 '<p class="note">Teaching model: platelets are patch-and-signal crews, lymphocytes include trained police. A high ratio can mark inflammation or clotting signals, but ratio alone does not prove cause.</p>'+
 fields(a79f)+'<p><button class="btn gold" id="plr79Run" type="button">Check ratio</button> <button class="btn ghost" id="plr79Export" type="button">Export ratio check</button></p><div id="plr79Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#plr79Run").onclick=function(){
  var plate=num("#plr79Plate"),lymph=num("#plr79Lymph"),cut=num("#plr79Cut"),out=$("#plr79Out");
  if(![plate,lymph,cut].every(isFinite)||plate<0||lymph<=0||cut<=0){out.textContent="Enter platelets at least 0, lymphocytes above 0, and a ratio threshold above 0.";lastA=null;return;}
  var ratio=plate/lymph;
  var verdict=ratio>=cut?"PLATELET RATIO WARNING: patch crews dominate trained police in this model, so inflammation, clotting and marrow signals need audit before calling the district calm.":"Ratio sits below the chosen high threshold in this model — activation state can still matter more than ratio.";
  lastA={kind:"platelet-lymphocyte-ratio-check",at:new Date().toISOString(),platelets:plate,lymphocytes:lymph,ratio:ratio,threshold:cut,verdict:verdict,caveat:"Teaching platelet-to-lymphocyte ratio model, not clinical classification. Real assessment needs current guideline rules, tissue context and clinician review. Research model only, no medical advice."};
  out.textContent="Platelets "+plate.toFixed(0)+" divided by lymphocytes "+lymph.toFixed(2)+" gives ratio "+ratio.toFixed(1)+", threshold "+cut.toFixed(0)+". "+verdict;
 };
 $("#plr79Export").onclick=function(){if(!lastA){$("#plr79Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-platelet-lymphocyte-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Electroporation checker in Simulator */
var b79f=[["ele79Cells","Cells treated",100000000],["ele79Porated","Porated %",50],["ele79Survive","Surviving %",60],["ele79Need","Viable loaded cells needed",50000000]];
if(block("simulator","ele79","<h3>Electroporation checker — brief doors, some crews fall</h3>"+
 '<p class="note">Synthetic model: electric pulses briefly open doors in cell walls so cargo can enter. Opening more doors helps only if enough cells survive the pulse.</p>'+
 fields(b79f)+'<p><button class="btn gold" id="ele79Run" type="button">Check electroporation</button> <button class="btn ghost" id="ele79Export" type="button">Export electroporation check</button></p><div id="ele79Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#ele79Run").onclick=function(){
  var cells=num("#ele79Cells"),porated=num("#ele79Porated"),survive=num("#ele79Survive"),need=num("#ele79Need"),out=$("#ele79Out");
  if(![cells,porated,survive,need].every(isFinite)||cells<=0||porated<=0||porated>100||survive<=0||survive>100||need<=0){out.textContent="Enter cells and viable loaded cells needed above 0, and porated and surviving shares above 0 and at most 100.";lastB=null;return;}
  var arrived=cells*porated/100*survive/100;
  var cellsNeeded=need/(porated/100*survive/100);
  var verdict=arrived>=need?"Viable loaded cells reach the needed level in this synthetic model — pulse injury, cargo dose and off-target loading still need separate audit.":"ELECTROPORATION WARNING: too few cells are both loaded and alive in this model, so delivery falls short before any benefit claim.";
  lastB={kind:"electroporation-delivery-check",at:new Date().toISOString(),cellsTreated:cells,poratedPercent:porated,survivingPercent:survive,viableLoadedCells:arrived,neededCells:need,cellsNeeded:cellsNeeded,verdict:verdict,caveat:"Synthetic electroporation delivery model. Real delivery needs validated pulse, cargo and safety studies. Research model only, no medical advice."};
  out.textContent="Cells "+cells.toExponential(2)+" at "+porated.toFixed(1)+"% porated and "+survive.toFixed(1)+"% surviving gives "+arrived.toExponential(2)+" of "+need.toExponential(2)+" viable loaded cells needed, cells needed "+cellsNeeded.toExponential(2)+". "+verdict;
 };
 $("#ele79Export").onclick=function(){if(!lastB){$("#ele79Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-electroporation-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Sweat-gland reserve checker in Ageing */
var c79f=[["swe79Now","Current active glands per cm2",180],["swe79Floor","Low reserve threshold per cm2",110],["swe79Loss","Gland loss per year",2.33]];
if(block("ageing","swe79","<h3>Sweat-gland-reserve checker — cooling crew thins</h3>"+
 '<p class="note">Teaching model, no dataset claimed: sweat glands are tiny cooling factories. Treat the gap above a low threshold as cooling reserve.</p>'+
 fields(c79f)+'<p><button class="btn gold" id="swe79Run" type="button">Check gland reserve</button> <button class="btn ghost" id="swe79Export" type="button">Export gland check</button></p><div id="swe79Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#swe79Run").onclick=function(){
  var now=num("#swe79Now"),floor=num("#swe79Floor"),loss=num("#swe79Loss"),out=$("#swe79Out");
  if(![now,floor,loss].every(isFinite)||now<=0||floor<0||floor>=now||loss<=0){out.textContent="Enter a current gland density above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-floor)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, sweat glands reach the chosen low threshold within a planning horizon, so heat, nerve and skin drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — disease and injury can still spend glands separately.";
  lastC={kind:"sweat-gland-reserve-check",at:new Date().toISOString(),currentPerCm2:now,thresholdPerCm2:floor,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching sweat-gland reserve model, no dataset claimed. Real assessment needs validated sweat testing. Research model only, no medical advice."};
  out.textContent="Glands "+now.toFixed(0)+" to "+floor.toFixed(0)+" per cm2 at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#swe79Export").onclick=function(){if(!lastC){$("#swe79Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-sweat-gland-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
