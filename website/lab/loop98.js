"use strict";
/* Loop 98: AST-albumin ratio, epidural delivery, pinch strength reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 AST-albumin checker in Evidence */
var a98f=[["ast98Val","AST units/L",320],["ast98Alb","Albumin g/L",32]];
if(block("evidence","ast98","<h3>AST-albumin ratio checker — cell-strain signal over supply stores</h3>"+
 '<p class="note">Teaching model: aspartate aminotransferase (AST) leaks from strained liver, heart and muscle cells; albumin is the supply store. A loud leak against thin stores raises the ratio.</p>'+
 fields(a98f)+'<p><button class="btn gold" id="ast98Run" type="button">Check AST-albumin ratio</button> <button class="btn ghost" id="ast98Export" type="button">Export ratio check</button></p><div id="ast98Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#ast98Run").onclick=function(){
  var ua=num("#ast98Val"),alb=num("#ast98Alb"),out=$("#ast98Out");
  if(![ua,alb].every(isFinite)||ua<0||alb<=0){out.textContent="Enter AST at least 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua/alb;
  var verdict=ratio>=5?"AST-ALBUMIN WARNING: cell-strain signal is loud against thin stores in this model, so liver, muscle, heart, medicine and nutrition drivers need audit together.":"Ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"ast-albumin-ratio-check",at:new Date().toISOString(),astUnitsL:ua,albuminGL:alb,ratio:ratio,verdict:verdict,caveat:"Teaching AST-albumin ratio model, not clinical classification. Real assessment needs current guideline rules, age, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="AST "+ua.toFixed(0)+" over albumin "+alb.toFixed(0)+" gives ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#ast98Export").onclick=function(){if(!lastA){$("#ast98Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-ast-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Epidural delivery checker in Simulator */
var b98f=[["epi98Dose","Dose into epidural space mg",20],["epi98Ret","Retained share percent",60],["epi98Abs","Absorbed share percent",30],["epi98Need","Delivered dose needed mg",10]];
if(block("simulator","epi98","<h3>Epidural delivery checker — bathing the spinal sleeve</h3>"+
 '<p class="note">Synthetic model: cargo placed outside the spinal sleeve must stay in that space and then cross toward nerve roots. Retention and absorption multiply, so both leaks matter. Research model only — never a dosing guide.</p>'+
 fields(b98f)+'<p><button class="btn gold" id="epi98Run" type="button">Check epidural delivery</button> <button class="btn ghost" id="epi98Export" type="button">Export delivery check</button></p><div id="epi98Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#epi98Run").onclick=function(){
  var dose=num("#epi98Dose"),ret=num("#epi98Ret"),abs=num("#epi98Abs"),need=num("#epi98Need"),out=$("#epi98Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — placement, spread and clearance can still change arrival.":"EPIDURAL WARNING: too little cargo arrives in this model, so retention, absorption and placement need audit before raising the dose.";
  lastB={kind:"epidural-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,absorbedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic epidural delivery model. Real delivery depends on placement, spread, clearance and tissue state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#epi98Export").onclick=function(){if(!lastB){$("#epi98Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-epidural-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Pinch strength reserve checker in Ageing */
var c98f=[["pin98Now","Current pinch strength kg",8],["pin98Floor","Low threshold kg",4],["pin98Loss","Kg lost per year",0.13]];
if(block("ageing","pin98","<h3>Pinch strength reserve checker — opening jars and turning keys</h3>"+
 '<p class="note">Teaching model, no dataset claimed: kilograms of pinch strength above a low threshold are jar, key, button and coin reserve.</p>'+
 fields(c98f)+'<p><button class="btn gold" id="pin98Run" type="button">Check pinch reserve</button> <button class="btn ghost" id="pin98Export" type="button">Export pinch check</button></p><div id="pin98Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#pin98Run").onclick=function(){
  var now=num("#pin98Now"),floor=num("#pin98Floor"),loss=num("#pin98Loss"),out=$("#pin98Out");
  if(![now,floor,loss].every(isFinite)||now<=0||floor>=now||loss<=0){out.textContent="Enter current kg above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-floor)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, pinch strength reaches the chosen low threshold within a planning horizon, so muscle, joint, nerve and pain drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend pinch strength separately.";
  lastC={kind:"pinch-strength-reserve-check",at:new Date().toISOString(),currentKg:now,thresholdKg:floor,lossPerYearKg:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching pinch strength reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Pinch strength "+now.toFixed(0)+" to "+floor.toFixed(0)+" kg at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#pin98Export").onclick=function(){if(!lastC){$("#pin98Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-pinch-strength-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
