"use strict";
/* Loop 158: 3-epi-25-hydroxyvitamin D3-albumin ratio, capillary-action nebuliser delivery, thumb extension reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 3-epi-25-hydroxyvitamin D3-albumin checker in Evidence */
var a158f=[["epi158Val","3-epi-25-hydroxyvitamin D3 ng/mL",32],["epi158Alb","Albumin g/L",32]];
if(block("evidence","epi158","<h3>3-epi-25-hydroxyvitamin D3-albumin ratio checker — epimer storage signal over supply stores</h3>"+
 '<p class="note">Teaching model: 3-epi-25-hydroxyvitamin D3 is an epimer of the storage form that some assays partly count; albumin is the supply store. 3-epi-25-hydroxyvitamin D3 x10 over albumin is an arbitrary teaching scaling only, so a strong epimer signal against thin stores raises the scaled ratio.</p>'+
 fields(a158f)+'<p><button class="btn gold" id="epi158Run" type="button">Check 3-epi-25-hydroxyvitamin D3-albumin ratio</button> <button class="btn ghost" id="epi158Export" type="button">Export ratio check</button></p><div id="epi158Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#epi158Run").onclick=function(){
  var ua=num("#epi158Val"),alb=num("#epi158Alb"),out=$("#epi158Out");
  if(![ua,alb].every(isFinite)||ua<=0||alb<=0){out.textContent="Enter 3-epi-25-hydroxyvitamin D3 above 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua*10/alb;
  var verdict=ratio>=5?"3-EPI-25-HYDROXYVITAMIN-D3-ALBUMIN WARNING: the epimer signal is strong against thin stores in this model, so total 25-hydroxyvitamin D, epimer separation, binding protein, calcium, PTH, liver and kidney function, assay method and albumin drivers need audit together.":"Scaled ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"3-epi-25-hydroxyvitamin-d3-albumin-ratio-check",at:new Date().toISOString(),epiVitaminD3NgMl:ua,albuminGL:alb,scaledRatio:ratio,verdict:verdict,caveat:"Teaching 3-epi-25-hydroxyvitamin D3-albumin scaled-ratio model with arbitrary x10 scaling, not clinical classification. Real assessment needs current guideline rules, assay standardisation and epimer separation, total 25-hydroxyvitamin D, binding protein, calcium, PTH, liver and kidney function, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="3-epi-25-hydroxyvitamin D3 "+ua.toFixed(0)+" x10 over albumin "+alb.toFixed(0)+" gives scaled ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#epi158Export").onclick=function(){if(!lastA){$("#epi158Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-3-epi-25-hydroxyvitamin-d3-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Capillary-action nebuliser delivery checker in Simulator */
var b158f=[["cap158Dose","Dose prepared mg",20],["cap158Ret","Retained share percent",60],["cap158Abs","Lung-deposited share percent",30],["cap158Need","Delivered dose needed mg",10]];
if(block("simulator","cap158","<h3>Capillary-action nebuliser delivery checker — capillary wicking feeds the mist</h3>"+
 '<p class="note">Synthetic model: capillary wicking feeds liquid to the mist maker, so wick saturation, viscosity and breathing pattern can waste mist before only the retained share deposits in the lungs. Retained and deposited shares multiply, so feed rate, timing and deposition all matter. Research model only — never a dosing guide.</p>'+
 fields(b158f)+'<p><button class="btn gold" id="cap158Run" type="button">Check capillary-action nebuliser delivery</button> <button class="btn ghost" id="cap158Export" type="button">Export delivery check</button></p><div id="cap158Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#cap158Run").onclick=function(){
  var dose=num("#cap158Dose"),ret=num("#cap158Ret"),abs=num("#cap158Abs"),need=num("#cap158Need"),out=$("#cap158Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — wick starvation and airway narrowing can still change arrival.":"CAPILLARY-ACTION-NEBULISER WARNING: too little cargo arrives in this model, so wick saturation, viscosity, feed rate, particle size and deposition need audit before raising the dose.";
  lastB={kind:"capillary-action-nebuliser-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,lungDepositedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic capillary-action nebuliser delivery model. Real delivery depends on wick saturation, viscosity, feed rate, particle size, breathing pattern, deposition, airway state and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#cap158Export").onclick=function(){if(!lastB){$("#cap158Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-capillary-action-nebuliser-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Thumb extension reserve checker in Ageing */
var c158f=[["tex158Now","Current thumb extension cm",40],["tex158Floor","Low threshold cm",15],["tex158Loss","Centimetres lost per year",0.83]];
if(block("ageing","tex158","<h3>Thumb extension reserve checker — thumb straightening away from the palm measured at the thumb joints</h3>"+
 '<p class="note">Teaching model, no dataset claimed: thumb extension centimetres above a low threshold are thumb-straightening reserve; extensor pollicis weakness or thumb-joint stiffness usually shortens the movement first.</p>'+
 fields(c158f)+'<p><button class="btn gold" id="tex158Run" type="button">Check thumb extension reserve</button> <button class="btn ghost" id="tex158Export" type="button">Export thumb extension check</button></p><div id="tex158Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#tex158Run").onclick=function(){
  var now=num("#tex158Now"),wall=num("#tex158Floor"),loss=num("#tex158Loss"),out=$("#tex158Out");
  if(![now,wall,loss].every(isFinite)||now<=0||wall>=now||loss<=0){out.textContent="Enter current thumb extension cm above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-wall)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, thumb extension reaches the chosen low threshold within a planning horizon, so extensor pollicis muscles, thumb joint capsule and tendon drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend thumb-straightening reserve separately.";
  lastC={kind:"thumb-extension-reserve-check",at:new Date().toISOString(),currentCm:now,thresholdCm:wall,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching thumb extension reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Thumb extension "+now.toFixed(0)+" to "+wall.toFixed(0)+" at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#tex158Export").onclick=function(){if(!lastC){$("#tex158Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-thumb-extension-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
