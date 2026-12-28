"use strict";
/* Loop 57: tumour budding, renal clearance, vision reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Tumour-budding checker in Evidence */
var a57f=[["bud57Count","Buds in hotspot",12],["bud57Area","Hotspot area mm2",0.785],["bud57Cut","High-density threshold buds per mm2",10]];
if(block("evidence","bud57","<h3>Tumour-budding checker — buds are rogue scouts at the edge</h3>"+
 '<p class="note">Teaching model: tiny rogue clusters at the invasion front are counted in a standard hotspot area. The same bud count means different density when the counted area changes, so count without area is not a grade.</p>'+
 fields(a57f)+'<p><button class="btn gold" id="bud57Run" type="button">Check budding</button> <button class="btn ghost" id="bud57Export" type="button">Export budding check</button></p><div id="bud57Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#bud57Run").onclick=function(){
  var count=num("#bud57Count"),area=num("#bud57Area"),cut=num("#bud57Cut"),out=$("#bud57Out");
  if(![count,area,cut].every(isFinite)||count<0||area<=0||cut<=0){out.textContent="Enter bud count at or above 0, hotspot area above 0, and threshold above 0.";lastA=null;return;}
  var density=count/area;
  var verdict=density>=cut?"BUDDING WARNING: bud density is at or above the chosen high threshold in this model, so the invasion front is shedding many rogue scouts rather than holding a clean border.":"Bud density sits below the chosen high threshold in this model — hotspot choice, stain and tumour type still decide whether the count is comparable.";
  lastA={kind:"tumour-budding-check",at:new Date().toISOString(),buds:count,hotspotAreaMm2:area,budsPerMm2:density,thresholdPerMm2:cut,verdict:verdict,caveat:"Teaching budding-density model, not clinical classification. Real assessment needs current guideline rules, standard hotspot area, stain, tumour type and pathologist review. Research model only, no medical advice."};
  out.textContent=count.toFixed(0)+" buds in "+area.toFixed(3)+" mm2 is "+density.toFixed(1)+" buds per mm2, threshold "+cut.toFixed(1)+". "+verdict;
 };
 $("#bud57Export").onclick=function(){if(!lastA){$("#bud57Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-tumour-budding-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Renal-clearance checker in Simulator */
var b57f=[["ren57Dose","Dose mg",100],["ren57Clear","Clearance litres per hour",10],["ren57Tau","Dosing interval hours",12],["ren57Need","Average concentration needed mg per litre",2]];
if(block("simulator","ren57","<h3>Renal-clearance checker — the kidney drains the packet</h3>"+
 '<p class="note">Synthetic model: average concentration is dose divided by clearance and interval. Fast drainage can empty the packet between doses even when each dose looks large.</p>'+
 fields(b57f)+'<p><button class="btn gold" id="ren57Run" type="button">Check clearance</button> <button class="btn ghost" id="ren57Export" type="button">Export clearance check</button></p><div id="ren57Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#ren57Run").onclick=function(){
  var dose=num("#ren57Dose"),clear=num("#ren57Clear"),tau=num("#ren57Tau"),need=num("#ren57Need"),out=$("#ren57Out");
  if(![dose,clear,tau,need].every(isFinite)||dose<=0||clear<=0||tau<=0||need<=0){out.textContent="Enter dose, clearance, interval and needed concentration all above 0.";lastB=null;return;}
  var avg=dose/(clear*tau),doseNeeded=need*clear*tau;
  var verdict=avg<need?"CLEARANCE WARNING: average concentration is below the needed level in this model, so drainage between doses leaves rogue cells under-exposed for much of the interval.":"Average concentration clears the needed bar in this model — peaks, troughs, protein binding and tissue entry still decide exposure inside rogue cells.";
  lastB={kind:"renal-clearance-check",at:new Date().toISOString(),doseMg:dose,clearanceLitresPerHour:clear,intervalHours:tau,averageMgPerLitre:avg,neededMgPerLitre:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic average-concentration model. Real exposure needs absorption, distribution volume, protein binding, active metabolites, kidney function over time and concentration peaks and troughs. Research model only, no treatment advice."};
  out.textContent="Average concentration "+avg.toFixed(2)+" mg per litre of "+need.toFixed(1)+" needed, dose needed "+doseNeeded.toFixed(0)+" mg at this clearance and interval. "+verdict;
 };
 $("#ren57Export").onclick=function(){if(!lastB){$("#ren57Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-renal-clearance-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Vision-reserve checker in Ageing */
var c57f=[["vis57Now","Visual acuity logMAR now",0.1],["vis57Floor","Concern threshold logMAR",0.5],["vis57Loss","Yearly logMAR worsening",0.015]];
if(block("ageing","vis57","<h3>Vision-reserve checker — the window fogs slowly</h3>"+
 '<p class="note">Teaching model, no dataset claimed: higher logMAR means worse acuity, and the score worsens by a fixed amount each year. Cataract, retina, lighting and contrast decide whether the measured reserve matches daily seeing.</p>'+
 fields(c57f)+'<p><button class="btn gold" id="vis57Run" type="button">Check vision reserve</button> <button class="btn ghost" id="vis57Export" type="button">Export vision check</button></p><div id="vis57Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#vis57Run").onclick=function(){
  var now=num("#vis57Now"),floor=num("#vis57Floor"),loss=num("#vis57Loss"),out=$("#vis57Out");
  if(![now,floor,loss].every(isFinite)||floor<=now||loss<=0){out.textContent="Enter threshold logMAR above the current logMAR, and yearly worsening above 0.";lastC=null;return;}
  var years=(floor-now)/loss;
  var verdict=years<=35?"RESERVE WARNING: acuity reaches the concern line within about three decades in this model, so eye checks, lighting, contrast and cataract or retina care are reserve protection, not extras.":"Reserve lasts many decades at this worsening rate in this model — sudden retina, lens or nerve change can spend years of reserve at once.";
  lastC={kind:"vision-reserve-check",at:new Date().toISOString(),logMarNow:now,thresholdLogMar:floor,yearlyWorsening:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching linear-worsening model, no ageing dataset claimed. Real vision assessment needs acuity, contrast, visual field, lens, retina, lighting and function. Research model only, no medical advice."};
  out.textContent="logMAR "+now.toFixed(2)+" to "+floor.toFixed(2)+" in about "+years.toFixed(1)+" years at this worsening rate. "+verdict;
 };
 $("#vis57Export").onclick=function(){if(!lastC){$("#vis57Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-vision-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
