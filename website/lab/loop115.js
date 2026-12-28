"use strict";
/* Loop 115: insulin-albumin ratio, ballistic powder delivery, push-up reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Insulin-albumin checker in Evidence */
var a115f=[["ins115Val","Insulin uU/mL",32],["ins115Alb","Albumin g/L",32]];
if(block("evidence","ins115","<h3>Insulin-albumin ratio checker — insulin signal over supply stores</h3>"+
 '<p class="note">Teaching model: insulin is the sugar-storage signal; albumin is the supply store. A heavy insulin signal against thin stores raises the scaled ratio (insulin times 10 over albumin).</p>'+
 fields(a115f)+'<p><button class="btn gold" id="ins115Run" type="button">Check insulin-albumin ratio</button> <button class="btn ghost" id="ins115Export" type="button">Export ratio check</button></p><div id="ins115Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#ins115Run").onclick=function(){
  var ua=num("#ins115Val"),alb=num("#ins115Alb"),out=$("#ins115Out");
  if(![ua,alb].every(isFinite)||ua<0||alb<=0){out.textContent="Enter insulin at least 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua*10/alb;
  var verdict=ratio>=5?"INSULIN-ALBUMIN WARNING: insulin signal is heavy against thin stores in this model, so fasting state, glucose, medicines and insulin-resistance drivers need audit together.":"Ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"insulin-albumin-ratio-check",at:new Date().toISOString(),insulinUUml:ua,albuminGL:alb,ratio:ratio,verdict:verdict,caveat:"Teaching insulin-albumin ratio model, not clinical classification. Real assessment needs current guideline rules, assay, units, fasting state, trend and clinician review. Research model only, no medical advice."};
  out.textContent="Insulin "+ua.toFixed(0)+" over albumin "+alb.toFixed(0)+" gives ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#ins115Export").onclick=function(){if(!lastA){$("#ins115Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-insulin-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Ballistic powder delivery checker in Simulator */
var b115f=[["ball115Dose","Dose prepared mg",20],["ball115Ret","Retained share percent",60],["ball115Abs","Skin-penetrated share percent",30],["ball115Need","Delivered dose needed mg",10]];
if(block("simulator","ball115","<h3>Ballistic powder delivery checker — firing powder cargo into skin</h3>"+
 '<p class="note">Synthetic model: powder particles must stay at the skin and penetrate before they bounce off or are cleared. Retained and penetrated shares multiply, so both leaks matter. Research model only — never a dosing guide.</p>'+
 fields(b115f)+'<p><button class="btn gold" id="ball115Run" type="button">Check ballistic powder delivery</button> <button class="btn ghost" id="ball115Export" type="button">Export delivery check</button></p><div id="ball115Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#ball115Run").onclick=function(){
  var dose=num("#ball115Dose"),ret=num("#ball115Ret"),abs=num("#ball115Abs"),need=num("#ball115Need"),out=$("#ball115Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — placement, bounce-off and clearance can still change arrival.":"BALLISTIC-POWDER WARNING: too little cargo arrives in this model, so particle size, velocity, retention and skin penetration need audit before raising the dose.";
  lastB={kind:"ballistic-powder-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,skinPenetratedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic ballistic powder delivery model. Real delivery depends on particle size, velocity, retention, penetration, skin state and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#ball115Export").onclick=function(){if(!lastB){$("#ball115Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-ballistic-powder-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Push-up reserve checker in Ageing */
var c115f=[["push115Now","Current push-ups",30],["push115Floor","Low threshold push-ups",10],["push115Loss","Push-ups lost per year",0.67]];
if(block("ageing","push115","<h3>Push-up reserve checker — pressing body weight from the floor</h3>"+
 '<p class="note">Teaching model, no dataset claimed: push-ups above a low threshold are chest, shoulder, arm, trunk and independence reserve.</p>'+
 fields(c115f)+'<p><button class="btn gold" id="push115Run" type="button">Check push-up reserve</button> <button class="btn ghost" id="push115Export" type="button">Export push-up check</button></p><div id="push115Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#push115Run").onclick=function(){
  var now=num("#push115Now"),wall=num("#push115Floor"),loss=num("#push115Loss"),out=$("#push115Out");
  if(![now,wall,loss].every(isFinite)||now<=0||wall>=now||loss<=0){out.textContent="Enter current push-ups above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-wall)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, push-up ability reaches the chosen low threshold within a planning horizon, so chest, shoulder, arm and trunk drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend push-up reserve separately.";
  lastC={kind:"push-up-reserve-check",at:new Date().toISOString(),currentPushUps:now,thresholdPushUps:wall,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching push-up reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Push-ups "+now.toFixed(0)+" to "+wall.toFixed(0)+" at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#push115Export").onclick=function(){if(!lastC){$("#push115Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-push-up-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
