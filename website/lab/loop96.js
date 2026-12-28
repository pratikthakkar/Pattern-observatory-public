"use strict";
/* Loop 96: ALP-albumin ratio, intraosseous delivery, thumb opposition reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 ALP-albumin checker in Evidence */
var a96f=[["alp96Val","ALP units/L",320],["alp96Alb","Albumin g/L",32]];
if(block("evidence","alp96","<h3>ALP-albumin ratio checker — bone and bile signal over supply stores</h3>"+
 '<p class="note">Teaching model: alkaline phosphatase (ALP) rises with bone turnover and bile-flow strain; albumin is the supply store. A loud signal against thin stores raises the ratio.</p>'+
 fields(a96f)+'<p><button class="btn gold" id="alp96Run" type="button">Check ALP-albumin ratio</button> <button class="btn ghost" id="alp96Export" type="button">Export ratio check</button></p><div id="alp96Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#alp96Run").onclick=function(){
  var ua=num("#alp96Val"),alb=num("#alp96Alb"),out=$("#alp96Out");
  if(![ua,alb].every(isFinite)||ua<0||alb<=0){out.textContent="Enter ALP at least 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua/alb;
  var verdict=ratio>=6?"ALP-ALBUMIN WARNING: bone/bile signal is loud against thin stores in this model, so bone, liver, healing and nutrition drivers need audit together.":"Ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"alp-albumin-ratio-check",at:new Date().toISOString(),alpUnitsL:ua,albuminGL:alb,ratio:ratio,verdict:verdict,caveat:"Teaching ALP-albumin ratio model, not clinical classification. Real assessment needs current guideline rules, age, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="ALP "+ua.toFixed(0)+" over albumin "+alb.toFixed(0)+" gives ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#alp96Export").onclick=function(){if(!lastA){$("#alp96Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-alp-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Intraosseous delivery checker in Simulator */
var b96f=[["ios96Dose","Dose into bone marrow mg",20],["ios96Ret","Retained share percent",60],["ios96Abs","Absorbed share percent",40],["ios96Need","Delivered dose needed mg",10]];
if(block("simulator","ios96","<h3>Intraosseous delivery checker — through the bone doorway</h3>"+
 '<p class="note">Synthetic model: cargo placed into bone marrow must stay in the marrow space and then reach the circulation. Retention and absorption multiply, so both leaks matter. Research model only — never a dosing guide.</p>'+
 fields(b96f)+'<p><button class="btn gold" id="ios96Run" type="button">Check intraosseous delivery</button> <button class="btn ghost" id="ios96Export" type="button">Export delivery check</button></p><div id="ios96Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#ios96Run").onclick=function(){
  var dose=num("#ios96Dose"),ret=num("#ios96Ret"),abs=num("#ios96Abs"),need=num("#ios96Need"),out=$("#ios96Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — placement, pressure and marrow flow can still change arrival.":"INTRAOSSEOUS WARNING: too little cargo arrives in this model, so retention, absorption and placement need audit before raising the dose.";
  lastB={kind:"intraosseous-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,absorbedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic intraosseous delivery model. Real delivery depends on placement, marrow flow, pressure and tissue state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#ios96Export").onclick=function(){if(!lastB){$("#ios96Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-intraosseous-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Thumb opposition reserve checker in Ageing */
var c96f=[["thu96Now","Current thumb reach cm",9],["thu96Floor","Low threshold cm",5],["thu96Loss","Cm lost per year",0.13]];
if(block("ageing","thu96","<h3>Thumb opposition reserve checker — pinching buttons and coins</h3>"+
 '<p class="note">Teaching model, no dataset claimed: centimetres of thumb reach across the palm above a low threshold are buttoning, coin-pinching and grip reserve.</p>'+
 fields(c96f)+'<p><button class="btn gold" id="thu96Run" type="button">Check thumb reserve</button> <button class="btn ghost" id="thu96Export" type="button">Export thumb check</button></p><div id="thu96Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#thu96Run").onclick=function(){
  var now=num("#thu96Now"),floor=num("#thu96Floor"),loss=num("#thu96Loss"),out=$("#thu96Out");
  if(![now,floor,loss].every(isFinite)||now<=0||floor>=now||loss<=0){out.textContent="Enter current cm above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-floor)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, thumb reach reaches the chosen low threshold within a planning horizon, so stiffness, strength and pain drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend thumb reach separately.";
  lastC={kind:"thumb-opposition-reserve-check",at:new Date().toISOString(),currentCm:now,thresholdCm:floor,lossPerYearCm:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching thumb opposition reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Thumb reach "+now.toFixed(0)+" to "+floor.toFixed(0)+" cm at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#thu96Export").onclick=function(){if(!lastC){$("#thu96Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-thumb-opposition-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
