"use strict";
/* Loop 87: CRP-albumin ratio, osmotic-pump delivery, shoulder-range reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 CRP-albumin ratio checker in Evidence */
var a87f=[["car87Crp","CRP mg/L",25],["car87Alb","Albumin g/L",32]];
if(block("evidence","car87","<h3>CRP-albumin ratio checker — fire alarm over supply stores</h3>"+
 '<p class="note">Teaching model: CRP is the fire alarm, albumin is supply stores. A loud alarm over thin stores gives a high ratio; either side alone can mislead.</p>'+
 fields(a87f)+'<p><button class="btn gold" id="car87Run" type="button">Check ratio</button> <button class="btn ghost" id="car87Export" type="button">Export ratio check</button></p><div id="car87Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#car87Run").onclick=function(){
  var crp=num("#car87Crp"),alb=num("#car87Alb"),out=$("#car87Out");
  if(![crp,alb].every(isFinite)||crp<0||alb<=0){out.textContent="Enter CRP at least 0 and albumin above 0.";lastA=null;return;}
  var ratio=crp/alb;
  var verdict=ratio>=0.3?"CRP-ALBUMIN WARNING: alarm is loud against thin stores in this model, so inflammation source and nutrition drivers need audit together.":"Ratio sits below the chosen threshold in this model — a single snapshot can still miss a rising trend.";
  lastA={kind:"crp-albumin-ratio-check",at:new Date().toISOString(),crpMgL:crp,albuminGL:alb,ratio:ratio,verdict:verdict,caveat:"Teaching CRP-albumin ratio model, not clinical classification. Real assessment needs current guideline rules, trend and clinician review. Research model only, no medical advice."};
  out.textContent="CRP "+crp.toFixed(0)+" over albumin "+alb.toFixed(0)+" gives ratio "+ratio.toFixed(2)+". "+verdict;
 };
 $("#car87Export").onclick=function(){if(!lastA){$("#car87Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-crp-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Osmotic-pump delivery checker in Simulator */
var b87f=[["osm87Flow","Pump flow microlitres/hour",0.5],["osm87Conc","Cargo concentration mg/mL",10],["osm87Hours","Hours running",24],["osm87Need","Delivered dose needed mg",0.5]];
if(block("simulator","osm87","<h3>Osmotic-pump delivery checker — a slow drip, steady pressure</h3>"+
 '<p class="note">Synthetic model: water drawn across a membrane pushes cargo out at a steady drip. Flow, concentration and hours together decide arrival.</p>'+
 fields(b87f)+'<p><button class="btn gold" id="osm87Run" type="button">Check pump delivery</button> <button class="btn ghost" id="osm87Export" type="button">Export pump check</button></p><div id="osm87Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#osm87Run").onclick=function(){
  var flow=num("#osm87Flow"),conc=num("#osm87Conc"),hours=num("#osm87Hours"),need=num("#osm87Need"),out=$("#osm87Out");
  if(![flow,conc,hours,need].every(isFinite)||flow<=0||conc<=0||hours<=0||need<=0){out.textContent="Enter flow, concentration, hours and needed dose above 0.";lastB=null;return;}
  var kept=flow*hours/1000*conc,flowNeeded=need*1000/(hours*conc);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — membrane fouling and reservoir limits can still change arrival.":"OSMOTIC WARNING: the steady drip delivers too little in this model, so flow, concentration and run time need audit before enlarging the reservoir.";
  lastB={kind:"osmotic-pump-delivery-check",at:new Date().toISOString(),flowMicrolitresPerHour:flow,concentrationMgMl:conc,hours:hours,deliveredMg:kept,neededMg:need,flowNeededMicrolitresPerHour:flowNeeded,verdict:verdict,caveat:"Synthetic osmotic-pump delivery model. Real delivery depends on device, formulation, site and duration. Research model only, no medical advice."};
  out.textContent="Flow "+flow.toFixed(2)+" microlitres/hour at "+conc.toFixed(0)+" mg/mL for "+hours.toFixed(0)+" hours gives "+kept.toFixed(2)+" mg of "+need.toFixed(2)+" mg needed, flow needed "+flowNeeded.toFixed(2)+" microlitres/hour. "+verdict;
 };
 $("#osm87Export").onclick=function(){if(!lastB){$("#osm87Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-osmotic-pump-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Shoulder-range reserve checker in Ageing */
var c87f=[["sho87Now","Current shoulder reach degrees",160],["sho87Floor","Low threshold degrees",120],["sho87Loss","Degrees lost per year",1.33]];
if(block("ageing","sho87","<h3>Shoulder-range reserve checker — reaching the top shelf</h3>"+
 '<p class="note">Teaching model, no dataset claimed: degrees of overhead reach above a low threshold are shelf reserve for dressing, lifting and catching balance.</p>'+
 fields(c87f)+'<p><button class="btn gold" id="sho87Run" type="button">Check reach reserve</button> <button class="btn ghost" id="sho87Export" type="button">Export reach check</button></p><div id="sho87Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#sho87Run").onclick=function(){
  var now=num("#sho87Now"),floor=num("#sho87Floor"),loss=num("#sho87Loss"),out=$("#sho87Out");
  if(![now,floor,loss].every(isFinite)||now<=0||floor>=now||loss<=0){out.textContent="Enter current degrees above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-floor)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, reach reaches the chosen low threshold within a planning horizon, so strength, stiffness and pain drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend reach separately.";
  lastC={kind:"shoulder-range-reserve-check",at:new Date().toISOString(),currentDegrees:now,thresholdDegrees:floor,lossPerYearDegrees:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching shoulder-range reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Reach "+now.toFixed(0)+" to "+floor.toFixed(0)+" degrees at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#sho87Export").onclick=function(){if(!lastC){$("#sho87Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-shoulder-range-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
