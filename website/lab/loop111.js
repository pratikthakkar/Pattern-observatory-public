"use strict";
/* Loop 111: LDL-albumin ratio, oral-rinse delivery, back-scratch reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 LDL-albumin checker in Evidence */
var a111f=[["ldl111Val","LDL mg/dL",320],["ldl111Alb","Albumin g/L",32]];
if(block("evidence","ldl111","<h3>LDL-albumin ratio checker — sticky artery cargo over supply stores</h3>"+
 '<p class="note">Teaching model: LDL cholesterol is sticky cargo travelling to artery walls; albumin is the supply store. Heavy cargo against thin stores raises the ratio (LDL over albumin).</p>'+
 fields(a111f)+'<p><button class="btn gold" id="ldl111Run" type="button">Check LDL-albumin ratio</button> <button class="btn ghost" id="ldl111Export" type="button">Export ratio check</button></p><div id="ldl111Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#ldl111Run").onclick=function(){
  var ua=num("#ldl111Val"),alb=num("#ldl111Alb"),out=$("#ldl111Out");
  if(![ua,alb].every(isFinite)||ua<0||alb<=0){out.textContent="Enter LDL at least 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua/alb;
  var verdict=ratio>=5?"LDL-ALBUMIN WARNING: sticky artery cargo is heavy against thin stores in this model, so diet, thyroid, kidney and nutrition drivers need audit together.":"Ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"ldl-albumin-ratio-check",at:new Date().toISOString(),ldlMgDl:ua,albuminGL:alb,ratio:ratio,verdict:verdict,caveat:"Teaching LDL-albumin ratio model, not clinical classification. Real assessment needs current guideline rules, assay, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="LDL "+ua.toFixed(0)+" over albumin "+alb.toFixed(0)+" gives ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#ldl111Export").onclick=function(){if(!lastA){$("#ldl111Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-ldl-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Oral-rinse delivery checker in Simulator */
var b111f=[["rinse111Dose","Dose prepared mg",20],["rinse111Ret","Retained share percent",60],["rinse111Abs","Lining-absorbed share percent",30],["rinse111Need","Delivered dose needed mg",10]];
if(block("simulator","rinse111","<h3>Oral-rinse delivery checker — coating the mouth lining</h3>"+
 '<p class="note">Synthetic model: a rinse must coat the mouth lining, stay in place and cross the lining before being spat out. Retained and absorbed shares multiply, so both leaks matter. Research model only — never a dosing guide.</p>'+
 fields(b111f)+'<p><button class="btn gold" id="rinse111Run" type="button">Check oral-rinse delivery</button> <button class="btn ghost" id="rinse111Export" type="button">Export delivery check</button></p><div id="rinse111Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#rinse111Run").onclick=function(){
  var dose=num("#rinse111Dose"),ret=num("#rinse111Ret"),abs=num("#rinse111Abs"),need=num("#rinse111Need"),out=$("#rinse111Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — placement, washout and capture can still change arrival.":"ORAL-RINSE WARNING: too little cargo arrives in this model, so coating, retention and lining absorption need audit before raising the dose.";
  lastB={kind:"oral-rinse-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,liningAbsorbedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic oral-rinse delivery model. Real delivery depends on coating, retention, lining absorption, saliva washout, spitting and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#rinse111Export").onclick=function(){if(!lastB){$("#rinse111Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-oral-rinse-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Back-scratch reserve checker in Ageing */
var c111f=[["scratch111Now","Current back-scratch reach cm",25],["scratch111Floor","Low threshold back-scratch reach cm",10],["scratch111Loss","Reach cm lost per year",0.5]];
if(block("ageing","scratch111","<h3>Back-scratch reserve checker — keeping shoulder reach for daily life</h3>"+
 '<p class="note">Teaching model, no dataset claimed: reach centimetres above a low threshold are shoulder, elbow and independence reserve.</p>'+
 fields(c111f)+'<p><button class="btn gold" id="scratch111Run" type="button">Check back-scratch reserve</button> <button class="btn ghost" id="scratch111Export" type="button">Export reach check</button></p><div id="scratch111Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#scratch111Run").onclick=function(){
  var now=num("#scratch111Now"),floor=num("#scratch111Floor"),loss=num("#scratch111Loss"),out=$("#scratch111Out");
  if(![now,floor,loss].every(isFinite)||now<=0||floor>=now||loss<=0){out.textContent="Enter current reach cm above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-floor)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, reach reaches the chosen low threshold within a planning horizon, so shoulder, elbow and posture drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend reach reserve separately.";
  lastC={kind:"back-scratch-reserve-check",at:new Date().toISOString(),currentReachCm:now,thresholdReachCm:floor,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching back-scratch reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Back-scratch reach "+now.toFixed(0)+" to "+floor.toFixed(0)+" cm at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#scratch111Export").onclick=function(){if(!lastC){$("#scratch111Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-back-scratch-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
