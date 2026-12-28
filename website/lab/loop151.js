"use strict";
/* Loop 151: 25-hydroxyvitamin D-albumin ratio, solar-powered nebuliser delivery, wrist extension reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 25-hydroxyvitamin D-albumin checker in Evidence */
var a151f=[["vtd151Val","25-hydroxyvitamin D ng/mL",32],["vtd151Alb","Albumin g/L",32]];
if(block("evidence","vtd151","<h3>25-hydroxyvitamin D-albumin ratio checker — storage vitamin D signal over supply stores</h3>"+
 '<p class="note">Teaching model: 25-hydroxyvitamin D is the storage form of vitamin D; albumin is the supply store. 25-hydroxyvitamin D x10 over albumin is an arbitrary teaching scaling only, so a strong storage vitamin D signal against thin stores raises the scaled ratio.</p>'+
 fields(a151f)+'<p><button class="btn gold" id="vtd151Run" type="button">Check 25-hydroxyvitamin D-albumin ratio</button> <button class="btn ghost" id="vtd151Export" type="button">Export ratio check</button></p><div id="vtd151Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#vtd151Run").onclick=function(){
  var ua=num("#vtd151Val"),alb=num("#vtd151Alb"),out=$("#vtd151Out");
  if(![ua,alb].every(isFinite)||ua<=0||alb<=0){out.textContent="Enter 25-hydroxyvitamin D above 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua*10/alb;
  var verdict=ratio>=5?"25-HYDROXYVITAMIN-D-ALBUMIN WARNING: the storage vitamin D signal is strong against thin stores in this model, so calcium, phosphate, PTH, calcitriol, kidney function, season, assay method and albumin drivers need audit together.":"Scaled ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"25-hydroxyvitamin-d-albumin-ratio-check",at:new Date().toISOString(),vitaminDNgMl:ua,albuminGL:alb,scaledRatio:ratio,verdict:verdict,caveat:"Teaching 25-hydroxyvitamin D-albumin scaled-ratio model with arbitrary x10 scaling, not clinical classification. Real assessment needs current guideline rules, assay standardisation, calcium, phosphate, PTH, calcitriol, kidney, season and supplement context, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="25-hydroxyvitamin D "+ua.toFixed(0)+" x10 over albumin "+alb.toFixed(0)+" gives scaled ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#vtd151Export").onclick=function(){if(!lastA){$("#vtd151Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-25-hydroxyvitamin-d-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Solar-powered nebuliser delivery checker in Simulator */
var b151f=[["sol151Dose","Dose prepared mg",20],["sol151Ret","Retained share percent",60],["sol151Abs","Lung-deposited share percent",30],["sol151Need","Delivered dose needed mg",10]];
if(block("simulator","sol151","<h3>Solar-powered nebuliser delivery checker — solar power drives the mist</h3>"+
 '<p class="note">Synthetic model: solar power drives the mist, so sunlight, panel output and breathing pattern can waste mist before only the retained share deposits in the lungs. Retained and deposited shares multiply, so sunlight, panel output, timing and deposition all matter. Research model only — never a dosing guide.</p>'+
 fields(b151f)+'<p><button class="btn gold" id="sol151Run" type="button">Check solar-powered nebuliser delivery</button> <button class="btn ghost" id="sol151Export" type="button">Export delivery check</button></p><div id="sol151Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#sol151Run").onclick=function(){
  var dose=num("#sol151Dose"),ret=num("#sol151Ret"),abs=num("#sol151Abs"),need=num("#sol151Need"),out=$("#sol151Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — circuit leak and airway narrowing can still change arrival.":"SOLAR-POWERED-NEBULISER WARNING: too little cargo arrives in this model, so sunlight, panel output, timing, particle size and deposition need audit before raising the dose.";
  lastB={kind:"solar-powered-nebuliser-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,lungDepositedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic solar-powered nebuliser delivery model. Real delivery depends on sunlight, panel output, timing, particle size, breathing pattern, deposition, airway state and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#sol151Export").onclick=function(){if(!lastB){$("#sol151Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-solar-powered-nebuliser-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Wrist extension reserve checker in Ageing */
var c151f=[["wex151Now","Current wrist extension cm",40],["wex151Floor","Low threshold cm",15],["wex151Loss","Centimetres lost per year",0.83]];
if(block("ageing","wex151","<h3>Wrist extension reserve checker — hand bending backward measured at the wrist</h3>"+
 '<p class="note">Teaching model, no dataset claimed: wrist extension centimetres above a low threshold are wrist-bending reserve; forearm extensor weakness or wrist stiffness usually shortens the movement first.</p>'+
 fields(c151f)+'<p><button class="btn gold" id="wex151Run" type="button">Check wrist extension reserve</button> <button class="btn ghost" id="wex151Export" type="button">Export wrist extension check</button></p><div id="wex151Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#wex151Run").onclick=function(){
  var now=num("#wex151Now"),wall=num("#wex151Floor"),loss=num("#wex151Loss"),out=$("#wex151Out");
  if(![now,wall,loss].every(isFinite)||now<=0||wall>=now||loss<=0){out.textContent="Enter current wrist extension cm above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-wall)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, wrist extension reaches the chosen low threshold within a planning horizon, so forearm extensors, wrist capsule and tendon drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend wrist reserve separately.";
  lastC={kind:"wrist-extension-reserve-check",at:new Date().toISOString(),currentCm:now,thresholdCm:wall,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching wrist extension reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Wrist extension "+now.toFixed(0)+" to "+wall.toFixed(0)+" at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#wex151Export").onclick=function(){if(!lastC){$("#wex151Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-wrist-extension-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
