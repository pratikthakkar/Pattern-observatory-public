"use strict";
/* Loop 161: ergocalciferol-albumin ratio, piezoelectric inkjet nebuliser delivery, thumb circumduction reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Ergocalciferol-albumin checker in Evidence */
var a161f=[["erg161Val","Ergocalciferol ng/mL",32],["erg161Alb","Albumin g/L",32]];
if(block("evidence","erg161","<h3>Ergocalciferol-albumin ratio checker — parent vitamin D2 signal over supply stores</h3>"+
 '<p class="note">Teaching model: ergocalciferol is the parent vitamin D2 form before liver conversion, so a recent dose or fortified food can spike it while storage stays thin; albumin is the supply store. Ergocalciferol x10 over albumin is an arbitrary teaching scaling only, so a strong parent signal against thin stores raises the scaled ratio.</p>'+
 fields(a161f)+'<p><button class="btn gold" id="erg161Run" type="button">Check ergocalciferol-albumin ratio</button> <button class="btn ghost" id="erg161Export" type="button">Export ratio check</button></p><div id="erg161Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#erg161Run").onclick=function(){
  var ua=num("#erg161Val"),alb=num("#erg161Alb"),out=$("#erg161Out");
  if(![ua,alb].every(isFinite)||ua<=0||alb<=0){out.textContent="Enter ergocalciferol above 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua*10/alb;
  var verdict=ratio>=5?"ERGOCALCIFEROL-ALBUMIN WARNING: the parent signal is strong against thin stores in this model, so dose timing, fortified-food intake, total 25-hydroxyvitamin D, binding protein, calcium, PTH, liver and kidney function and albumin drivers need audit together.":"Scaled ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"ergocalciferol-albumin-ratio-check",at:new Date().toISOString(),ergocalciferolNgMl:ua,albuminGL:alb,scaledRatio:ratio,verdict:verdict,caveat:"Teaching ergocalciferol-albumin scaled-ratio model with arbitrary x10 scaling, not clinical classification. Real assessment needs current guideline rules, dose and fortified-food timing, total 25-hydroxyvitamin D, binding protein, calcium, PTH, liver and kidney function, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="Ergocalciferol "+ua.toFixed(0)+" x10 over albumin "+alb.toFixed(0)+" gives scaled ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#erg161Export").onclick=function(){if(!lastA){$("#erg161Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-ergocalciferol-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Piezoelectric inkjet nebuliser delivery checker in Simulator */
var b161f=[["pij161Dose","Dose prepared mg",20],["pij161Ret","Retained share percent",60],["pij161Abs","Lung-deposited share percent",30],["pij161Need","Delivered dose needed mg",10]];
if(block("simulator","pij161","<h3>Piezoelectric inkjet nebuliser delivery checker — vibrating nozzles eject droplets into mist</h3>"+
 '<p class="note">Synthetic model: piezoelectric inkjet nozzles vibrate to eject liquid droplets, so nozzle clogging, drive-frequency drift and breathing pattern can waste mist before only the retained share deposits in the lungs. Retained and deposited shares multiply, so droplet size, timing and deposition all matter. Research model only — never a dosing guide.</p>'+
 fields(b161f)+'<p><button class="btn gold" id="pij161Run" type="button">Check piezoelectric inkjet nebuliser delivery</button> <button class="btn ghost" id="pij161Export" type="button">Export delivery check</button></p><div id="pij161Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#pij161Run").onclick=function(){
  var dose=num("#pij161Dose"),ret=num("#pij161Ret"),abs=num("#pij161Abs"),need=num("#pij161Need"),out=$("#pij161Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — nozzle clogging and airway narrowing can still change arrival.":"PIEZOELECTRIC-INKJET-NEBULISER WARNING: too little cargo arrives in this model, so nozzle state, drive-frequency drift, droplet size and deposition need audit before raising the dose.";
  lastB={kind:"piezoelectric-inkjet-nebuliser-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,lungDepositedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic piezoelectric inkjet nebuliser delivery model. Real delivery depends on nozzle state, drive-frequency drift, droplet size, breathing pattern, deposition, airway state and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#pij161Export").onclick=function(){if(!lastB){$("#pij161Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-piezoelectric-inkjet-nebuliser-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Thumb circumduction reserve checker in Ageing */
var c161f=[["tci161Now","Current thumb circumduction cm",40],["tci161Floor","Low threshold cm",15],["tci161Loss","Centimetres lost per year",0.83]];
if(block("ageing","tci161","<h3>Thumb circumduction reserve checker — thumb circling through its full arc measured at the thumb joints</h3>"+
 '<p class="note">Teaching model, no dataset claimed: thumb circumduction centimetres above a low threshold are thumb-circling reserve; thenar-muscle weakness or thumb-joint stiffness usually shortens the movement first.</p>'+
 fields(c161f)+'<p><button class="btn gold" id="tci161Run" type="button">Check thumb circumduction reserve</button> <button class="btn ghost" id="tci161Export" type="button">Export thumb circumduction check</button></p><div id="tci161Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#tci161Run").onclick=function(){
  var now=num("#tci161Now"),wall=num("#tci161Floor"),loss=num("#tci161Loss"),out=$("#tci161Out");
  if(![now,wall,loss].every(isFinite)||now<=0||wall>=now||loss<=0){out.textContent="Enter current thumb circumduction cm above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-wall)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, thumb circumduction reaches the chosen low threshold within a planning horizon, so thenar muscles, thumb joint capsule and tendon drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend thumb-circling reserve separately.";
  lastC={kind:"thumb-circumduction-reserve-check",at:new Date().toISOString(),currentCm:now,thresholdCm:wall,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching thumb circumduction reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Thumb circumduction "+now.toFixed(0)+" to "+wall.toFixed(0)+" at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#tci161Export").onclick=function(){if(!lastC){$("#tci161Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-thumb-circumduction-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
