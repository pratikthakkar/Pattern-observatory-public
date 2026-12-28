"use strict";
/* Loop 156: 25-hydroxyvitamin D3-albumin ratio, electrostatic nebuliser delivery, finger adduction reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 25-hydroxyvitamin D3-albumin checker in Evidence */
var a156f=[["d3a156Val","25-hydroxyvitamin D3 ng/mL",32],["d3a156Alb","Albumin g/L",32]];
if(block("evidence","d3a156","<h3>25-hydroxyvitamin D3-albumin ratio checker — cholecalciferol-derived storage signal over supply stores</h3>"+
 '<p class="note">Teaching model: 25-hydroxyvitamin D3 is the cholecalciferol-derived storage form measured in blood; albumin is the supply store. 25-hydroxyvitamin D3 x10 over albumin is an arbitrary teaching scaling only, so a strong cholecalciferol-derived storage signal against thin stores raises the scaled ratio.</p>'+
 fields(a156f)+'<p><button class="btn gold" id="d3a156Run" type="button">Check 25-hydroxyvitamin D3-albumin ratio</button> <button class="btn ghost" id="d3a156Export" type="button">Export ratio check</button></p><div id="d3a156Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#d3a156Run").onclick=function(){
  var ua=num("#d3a156Val"),alb=num("#d3a156Alb"),out=$("#d3a156Out");
  if(![ua,alb].every(isFinite)||ua<=0||alb<=0){out.textContent="Enter 25-hydroxyvitamin D3 above 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua*10/alb;
  var verdict=ratio>=5?"25-HYDROXYVITAMIN-D3-ALBUMIN WARNING: the cholecalciferol-derived storage signal is strong against thin stores in this model, so total 25-hydroxyvitamin D, D2 share, binding protein, calcium, PTH, liver and kidney function, assay method and albumin drivers need audit together.":"Scaled ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"25-hydroxyvitamin-d3-albumin-ratio-check",at:new Date().toISOString(),vitaminD3NgMl:ua,albuminGL:alb,scaledRatio:ratio,verdict:verdict,caveat:"Teaching 25-hydroxyvitamin D3-albumin scaled-ratio model with arbitrary x10 scaling, not clinical classification. Real assessment needs current guideline rules, assay standardisation, total 25-hydroxyvitamin D, D2 share, binding protein, calcium, PTH, liver and kidney function, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="25-hydroxyvitamin D3 "+ua.toFixed(0)+" x10 over albumin "+alb.toFixed(0)+" gives scaled ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#d3a156Export").onclick=function(){if(!lastA){$("#d3a156Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-25-hydroxyvitamin-d3-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Electrostatic nebuliser delivery checker in Simulator */
var b156f=[["esn156Dose","Dose prepared mg",20],["esn156Ret","Retained share percent",60],["esn156Abs","Lung-deposited share percent",30],["esn156Need","Delivered dose needed mg",10]];
if(block("simulator","esn156","<h3>Electrostatic nebuliser delivery checker — charged droplets steered by an electric field</h3>"+
 '<p class="note">Synthetic model: droplets carry electric charge and an electric field steers them toward the airway, so charge level, field strength and breathing pattern can waste mist before only the retained share deposits in the lungs. Retained and deposited shares multiply, so charge, timing and deposition all matter. Research model only — never a dosing guide.</p>'+
 fields(b156f)+'<p><button class="btn gold" id="esn156Run" type="button">Check electrostatic nebuliser delivery</button> <button class="btn ghost" id="esn156Export" type="button">Export delivery check</button></p><div id="esn156Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#esn156Run").onclick=function(){
  var dose=num("#esn156Dose"),ret=num("#esn156Ret"),abs=num("#esn156Abs"),need=num("#esn156Need"),out=$("#esn156Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — circuit leak and airway narrowing can still change arrival.":"ELECTROSTATIC-NEBULISER WARNING: too little cargo arrives in this model, so droplet charge, field strength, timing, particle size and deposition need audit before raising the dose.";
  lastB={kind:"electrostatic-nebuliser-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,lungDepositedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic electrostatic nebuliser delivery model. Real delivery depends on droplet charge, field strength, timing, particle size, breathing pattern, deposition, airway state and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#esn156Export").onclick=function(){if(!lastB){$("#esn156Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-electrostatic-nebuliser-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Finger adduction reserve checker in Ageing */
var c156f=[["fad156Now","Current finger adduction cm",40],["fad156Floor","Low threshold cm",15],["fad156Loss","Centimetres lost per year",0.83]];
if(block("ageing","fad156","<h3>Finger adduction reserve checker — fingers closing together measured at the knuckles</h3>"+
 '<p class="note">Teaching model, no dataset claimed: finger adduction centimetres above a low threshold are finger-closing reserve; palmar interosseous weakness or knuckle stiffness usually shortens the movement first.</p>'+
 fields(c156f)+'<p><button class="btn gold" id="fad156Run" type="button">Check finger adduction reserve</button> <button class="btn ghost" id="fad156Export" type="button">Export finger adduction check</button></p><div id="fad156Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#fad156Run").onclick=function(){
  var now=num("#fad156Now"),wall=num("#fad156Floor"),loss=num("#fad156Loss"),out=$("#fad156Out");
  if(![now,wall,loss].every(isFinite)||now<=0||wall>=now||loss<=0){out.textContent="Enter current finger adduction cm above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-wall)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, finger adduction reaches the chosen low threshold within a planning horizon, so palmar interosseous muscles, knuckle capsule and tendon drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend finger-closing reserve separately.";
  lastC={kind:"finger-adduction-reserve-check",at:new Date().toISOString(),currentCm:now,thresholdCm:wall,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching finger adduction reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Finger adduction "+now.toFixed(0)+" to "+wall.toFixed(0)+" at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#fad156Export").onclick=function(){if(!lastC){$("#fad156Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-finger-adduction-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
