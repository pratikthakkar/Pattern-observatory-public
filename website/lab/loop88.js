"use strict";
/* Loop 88: fibrinogen-albumin ratio, vaginal-ring delivery, ankle dorsiflexion reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Fibrinogen-albumin ratio checker in Evidence */
var a88f=[["far88Fib","Fibrinogen g/L",4.5],["far88Alb","Albumin g/L",32]];
if(block("evidence","far88","<h3>Fibrinogen-albumin ratio checker — clot thread over supply stores</h3>"+
 '<p class="note">Teaching model: fibrinogen is clot thread, albumin is supply stores. Thick thread over thin stores gives a high scaled ratio; either side alone can mislead.</p>'+
 fields(a88f)+'<p><button class="btn gold" id="far88Run" type="button">Check ratio</button> <button class="btn ghost" id="far88Export" type="button">Export ratio check</button></p><div id="far88Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#far88Run").onclick=function(){
  var fib=num("#far88Fib"),alb=num("#far88Alb"),out=$("#far88Out");
  if(![fib,alb].every(isFinite)||fib<0||alb<=0){out.textContent="Enter fibrinogen at least 0 and albumin above 0.";lastA=null;return;}
  var ratio=fib/alb*100;
  var verdict=ratio>=10?"FIBRINOGEN-ALBUMIN WARNING: clot thread is thick against thin stores in this model, so inflammation, clotting and nutrition drivers need audit together.":"Ratio sits below the chosen threshold in this model — a single snapshot can still miss a rising trend.";
  lastA={kind:"fibrinogen-albumin-ratio-check",at:new Date().toISOString(),fibrinogenGL:fib,albuminGL:alb,scaledRatio:ratio,verdict:verdict,caveat:"Teaching fibrinogen-albumin ratio model, not clinical classification. Real assessment needs current guideline rules, trend and clinician review. Research model only, no medical advice."};
  out.textContent="Fibrinogen "+fib.toFixed(1)+" over albumin "+alb.toFixed(0)+" gives scaled ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#far88Export").onclick=function(){if(!lastA){$("#far88Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-fibrinogen-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Vaginal-ring delivery checker in Simulator */
var b88f=[["ring88Rate","Release rate micrograms/day",100],["ring88Days","Days worn",21],["ring88Abs","Absorbed share percent",60],["ring88Need","Delivered dose needed mg",2]];
if(block("simulator","ring88","<h3>Vaginal-ring delivery checker — a slow ring, steady release</h3>"+
 '<p class="note">Synthetic model: a ring leaks cargo slowly for days. Release rate, days worn and absorbed share together decide arrival.</p>'+
 fields(b88f)+'<p><button class="btn gold" id="ring88Run" type="button">Check ring delivery</button> <button class="btn ghost" id="ring88Export" type="button">Export ring check</button></p><div id="ring88Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#ring88Run").onclick=function(){
  var rate=num("#ring88Rate"),days=num("#ring88Days"),abs=num("#ring88Abs"),need=num("#ring88Need"),out=$("#ring88Out");
  if(![rate,days,abs,need].every(isFinite)||rate<=0||days<=0||abs<0||abs>100||need<=0){out.textContent="Enter release rate, days and needed dose above 0, and absorbed share from 0 to at most 100 percent.";lastB=null;return;}
  var kept=rate*days*abs/100/1000,rateNeeded=need*1000*100/(days*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — expulsion, adherence and local clearance can still change arrival.":"RING WARNING: the slow ring delivers too little in this model, so release rate, days worn and absorption need audit before enlarging the reservoir.";
  lastB={kind:"vaginal-ring-delivery-check",at:new Date().toISOString(),releaseMicrogramsPerDay:rate,days:days,absorbedPercent:abs,deliveredMg:kept,neededMg:need,releaseNeededMicrogramsPerDay:rateNeeded,verdict:verdict,caveat:"Synthetic vaginal-ring delivery model. Real delivery depends on device, formulation, placement and duration. Research model only, no medical advice."};
  out.textContent="Release "+rate.toFixed(0)+" micrograms/day for "+days.toFixed(0)+" days at "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(2)+" mg of "+need.toFixed(2)+" mg needed, release needed "+rateNeeded.toFixed(1)+" micrograms/day. "+verdict;
 };
 $("#ring88Export").onclick=function(){if(!lastB){$("#ring88Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-vaginal-ring-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Ankle dorsiflexion reserve checker in Ageing */
var c88f=[["ank88Now","Current ankle bend degrees",15],["ank88Floor","Low threshold degrees",5],["ank88Loss","Degrees lost per year",0.33]];
if(block("ageing","ank88","<h3>Ankle dorsiflexion reserve checker — knee over toes</h3>"+
 '<p class="note">Teaching model, no dataset claimed: degrees of ankle bend above a low threshold are stair-and-squat reserve for walking, stairs and catching balance.</p>'+
 fields(c88f)+'<p><button class="btn gold" id="ank88Run" type="button">Check ankle reserve</button> <button class="btn ghost" id="ank88Export" type="button">Export ankle check</button></p><div id="ank88Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#ank88Run").onclick=function(){
  var now=num("#ank88Now"),floor=num("#ank88Floor"),loss=num("#ank88Loss"),out=$("#ank88Out");
  if(![now,floor,loss].every(isFinite)||now<=0||floor>=now||loss<=0){out.textContent="Enter current degrees above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-floor)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, ankle bend reaches the chosen low threshold within a planning horizon, so calf stiffness, strength and pain drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend ankle bend separately.";
  lastC={kind:"ankle-dorsiflexion-reserve-check",at:new Date().toISOString(),currentDegrees:now,thresholdDegrees:floor,lossPerYearDegrees:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching ankle dorsiflexion reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Ankle bend "+now.toFixed(0)+" to "+floor.toFixed(0)+" degrees at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#ank88Export").onclick=function(){if(!lastC){$("#ank88Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-ankle-dorsiflexion-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
