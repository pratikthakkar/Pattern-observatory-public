"use strict";
/* Loop 113: lipoprotein(a)-albumin ratio, wound-dressing delivery, floor-transfer reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Lipoprotein(a)-albumin checker in Evidence */
var a113f=[["lpa113Val","Lipoprotein(a) mg/dL",320],["lpa113Alb","Albumin g/L",32]];
if(block("evidence","lpa113","<h3>Lipoprotein(a)-albumin ratio checker — inherited sticky-particle count over supply stores</h3>"+
 '<p class="note">Teaching model: lipoprotein(a) is a largely inherited sticky artery particle; albumin is the supply store. Heavy inherited particle load against thin stores raises the ratio (lipoprotein(a) over albumin).</p>'+
 fields(a113f)+'<p><button class="btn gold" id="lpa113Run" type="button">Check lipoprotein(a)-albumin ratio</button> <button class="btn ghost" id="lpa113Export" type="button">Export ratio check</button></p><div id="lpa113Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#lpa113Run").onclick=function(){
  var ua=num("#lpa113Val"),alb=num("#lpa113Alb"),out=$("#lpa113Out");
  if(![ua,alb].every(isFinite)||ua<0||alb<=0){out.textContent="Enter lipoprotein(a) at least 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua/alb;
  var verdict=ratio>=5?"LIPOPROTEIN-A-ALBUMIN WARNING: artery-particle count is heavy against thin stores in this model, so inherited, kidney, thyroid and nutrition drivers need audit together.":"Ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"lipoprotein-a-albumin-ratio-check",at:new Date().toISOString(),lipoproteinAMgDl:ua,albuminGL:alb,ratio:ratio,verdict:verdict,caveat:"Teaching lipoprotein(a)-albumin ratio model, not clinical classification. Real assessment needs current guideline rules, assay, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="Lipoprotein(a) "+ua.toFixed(0)+" over albumin "+alb.toFixed(0)+" gives ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#lpa113Export").onclick=function(){if(!lastA){$("#lpa113Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-lipoprotein-a-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Wound-dressing delivery checker in Simulator */
var b113f=[["wound113Dose","Dose prepared mg",20],["wound113Ret","Retained share percent",60],["wound113Abs","Tissue-absorbed share percent",30],["wound113Need","Delivered dose needed mg",10]];
if(block("simulator","wound113","<h3>Wound-dressing delivery checker — covering the wound bed</h3>"+
 '<p class="note">Synthetic model: a dressing must cover the wound bed, stay moist in place and release cargo into the tissue before exudate washes it away. Retained and absorbed shares multiply, so both leaks matter. Research model only — never a dosing guide.</p>'+
 fields(b113f)+'<p><button class="btn gold" id="wound113Run" type="button">Check wound-dressing delivery</button> <button class="btn ghost" id="wound113Export" type="button">Export delivery check</button></p><div id="wound113Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#wound113Run").onclick=function(){
  var dose=num("#wound113Dose"),ret=num("#wound113Ret"),abs=num("#wound113Abs"),need=num("#wound113Need"),out=$("#wound113Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — placement, washout and capture can still change arrival.":"WOUND-DRESSING WARNING: too little cargo arrives in this model, so coverage, retention and tissue uptake need audit before raising the dose.";
  lastB={kind:"wound-dressing-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,tissueAbsorbedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic wound-dressing delivery model. Real delivery depends on coverage, retention, tissue uptake, exudate washout, wound depth and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#wound113Export").onclick=function(){if(!lastB){$("#wound113Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-wound-dressing-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Floor-transfer reserve checker in Ageing */
var c113f=[["floor113Now","Current floor rises in 30 seconds",25],["floor113Floor","Low threshold floor rises in 30 seconds",10],["floor113Loss","Floor rises lost per year",0.5]];
if(block("ageing","floor113","<h3>Floor-transfer reserve checker — getting up from the floor safely</h3>"+
 '<p class="note">Teaching model, no dataset claimed: floor rises above a low threshold are leg, hip, trunk and independence reserve.</p>'+
 fields(c113f)+'<p><button class="btn gold" id="floor113Run" type="button">Check floor-transfer reserve</button> <button class="btn ghost" id="floor113Export" type="button">Export floor-transfer check</button></p><div id="floor113Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#floor113Run").onclick=function(){
  var now=num("#floor113Now"),floor=num("#floor113Floor"),loss=num("#floor113Loss"),out=$("#floor113Out");
  if(![now,floor,loss].every(isFinite)||now<=0||floor>=now||loss<=0){out.textContent="Enter current floor rises above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-floor)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, floor-transfer ability reaches the chosen low threshold within a planning horizon, so leg, hip and trunk drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend floor-transfer reserve separately.";
  lastC={kind:"floor-transfer-reserve-check",at:new Date().toISOString(),currentFloorRises:now,thresholdFloorRises:floor,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching floor-transfer reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Floor-transfer "+now.toFixed(0)+" to "+floor.toFixed(0)+" rises at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#floor113Export").onclick=function(){if(!lastC){$("#floor113Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-floor-transfer-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
