"use strict";
/* Loop 162: previtamin D3-albumin ratio, surface-acoustic-wave nebuliser delivery, wrist circumduction reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Previtamin D3-albumin checker in Evidence */
var a162f=[["pvd162Val","Previtamin D3 ng/mL",32],["pvd162Alb","Albumin g/L",32]];
if(block("evidence","pvd162","<h3>Previtamin D3-albumin ratio checker — skin precursor signal over supply stores</h3>"+
 '<p class="note">Teaching model: previtamin D3 is the skin precursor formed from sunlight that slowly converts to vitamin D3, so recent sun exposure can spike it while storage stays thin; albumin is the supply store. Previtamin D3 x10 over albumin is an arbitrary teaching scaling only, so a strong precursor signal against thin stores raises the scaled ratio.</p>'+
 fields(a162f)+'<p><button class="btn gold" id="pvd162Run" type="button">Check previtamin D3-albumin ratio</button> <button class="btn ghost" id="pvd162Export" type="button">Export ratio check</button></p><div id="pvd162Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#pvd162Run").onclick=function(){
  var ua=num("#pvd162Val"),alb=num("#pvd162Alb"),out=$("#pvd162Out");
  if(![ua,alb].every(isFinite)||ua<=0||alb<=0){out.textContent="Enter previtamin D3 above 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua*10/alb;
  var verdict=ratio>=5?"PREVITAMIN-D3-ALBUMIN WARNING: the precursor signal is strong against thin stores in this model, so sun-exposure timing, skin pigmentation, total 25-hydroxyvitamin D, binding protein, calcium, PTH, liver and kidney function and albumin drivers need audit together.":"Scaled ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"previtamin-d3-albumin-ratio-check",at:new Date().toISOString(),previtaminD3NgMl:ua,albuminGL:alb,scaledRatio:ratio,verdict:verdict,caveat:"Teaching previtamin-d3-albumin scaled-ratio model with arbitrary x10 scaling, not clinical classification. Real assessment needs current guideline rules, sun-exposure timing and skin pigmentation, total 25-hydroxyvitamin D, binding protein, calcium, PTH, liver and kidney function, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="Previtamin D3 "+ua.toFixed(0)+" x10 over albumin "+alb.toFixed(0)+" gives scaled ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#pvd162Export").onclick=function(){if(!lastA){$("#pvd162Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-previtamin-d3-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Surface-acoustic-wave nebuliser delivery checker in Simulator */
var b162f=[["saw162Dose","Dose prepared mg",20],["saw162Ret","Retained share percent",60],["saw162Abs","Lung-deposited share percent",30],["saw162Need","Delivered dose needed mg",10]];
if(block("simulator","saw162","<h3>Surface-acoustic-wave nebuliser delivery checker — surface waves shake liquid into mist</h3>"+
 '<p class="note">Synthetic model: surface-acoustic waves ripple across a chip to shake liquid into mist, so chip fouling, drive-frequency drift and breathing pattern can waste mist before only the retained share deposits in the lungs. Retained and deposited shares multiply, so droplet size, timing and deposition all matter. Research model only — never a dosing guide.</p>'+
 fields(b162f)+'<p><button class="btn gold" id="saw162Run" type="button">Check surface-acoustic-wave nebuliser delivery</button> <button class="btn ghost" id="saw162Export" type="button">Export delivery check</button></p><div id="saw162Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#saw162Run").onclick=function(){
  var dose=num("#saw162Dose"),ret=num("#saw162Ret"),abs=num("#saw162Abs"),need=num("#saw162Need"),out=$("#saw162Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — chip fouling and airway narrowing can still change arrival.":"SURFACE-ACOUSTIC-WAVE-NEBULISER WARNING: too little cargo arrives in this model, so chip state, drive-frequency drift, droplet size and deposition need audit before raising the dose.";
  lastB={kind:"surface-acoustic-wave-nebuliser-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,lungDepositedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic surface-acoustic-wave nebuliser delivery model. Real delivery depends on chip state, drive-frequency drift, droplet size, breathing pattern, deposition, airway state and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#saw162Export").onclick=function(){if(!lastB){$("#saw162Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-surface-acoustic-wave-nebuliser-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Wrist circumduction reserve checker in Ageing */
var c162f=[["wci162Now","Current wrist circumduction cm",40],["wci162Floor","Low threshold cm",15],["wci162Loss","Centimetres lost per year",0.83]];
if(block("ageing","wci162","<h3>Wrist circumduction reserve checker — hand circling through its full arc measured at the wrist</h3>"+
 '<p class="note">Teaching model, no dataset claimed: wrist circumduction centimetres above a low threshold are hand-circling reserve; forearm-muscle weakness or wrist-joint stiffness usually shortens the movement first.</p>'+
 fields(c162f)+'<p><button class="btn gold" id="wci162Run" type="button">Check wrist circumduction reserve</button> <button class="btn ghost" id="wci162Export" type="button">Export wrist circumduction check</button></p><div id="wci162Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#wci162Run").onclick=function(){
  var now=num("#wci162Now"),wall=num("#wci162Floor"),loss=num("#wci162Loss"),out=$("#wci162Out");
  if(![now,wall,loss].every(isFinite)||now<=0||wall>=now||loss<=0){out.textContent="Enter current wrist circumduction cm above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-wall)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, wrist circumduction reaches the chosen low threshold within a planning horizon, so forearm muscles, wrist joint capsule and tendon drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend hand-circling reserve separately.";
  lastC={kind:"wrist-circumduction-reserve-check",at:new Date().toISOString(),currentCm:now,thresholdCm:wall,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching wrist circumduction reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Wrist circumduction "+now.toFixed(0)+" to "+wall.toFixed(0)+" at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#wci162Export").onclick=function(){if(!lastC){$("#wci162Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-wrist-circumduction-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
