"use strict";
/* Loop 159: 25-hydroxyvitamin D3 sulfate-albumin ratio, spinning-disk nebuliser delivery, thumb abduction reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 25-hydroxyvitamin D3 sulfate-albumin checker in Evidence */
var a159f=[["sul159Val","25-hydroxyvitamin D3 sulfate ng/mL",32],["sul159Alb","Albumin g/L",32]];
if(block("evidence","sul159","<h3>25-hydroxyvitamin D3 sulfate-albumin ratio checker — sulfated storage signal over supply stores</h3>"+
 '<p class="note">Teaching model: 25-hydroxyvitamin D3 sulfate is a sulfated storage-form metabolite that standard assays may not count the same way; albumin is the supply store. 25-hydroxyvitamin D3 sulfate x10 over albumin is an arbitrary teaching scaling only, so a strong sulfated signal against thin stores raises the scaled ratio.</p>'+
 fields(a159f)+'<p><button class="btn gold" id="sul159Run" type="button">Check 25-hydroxyvitamin D3 sulfate-albumin ratio</button> <button class="btn ghost" id="sul159Export" type="button">Export ratio check</button></p><div id="sul159Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#sul159Run").onclick=function(){
  var ua=num("#sul159Val"),alb=num("#sul159Alb"),out=$("#sul159Out");
  if(![ua,alb].every(isFinite)||ua<=0||alb<=0){out.textContent="Enter 25-hydroxyvitamin D3 sulfate above 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua*10/alb;
  var verdict=ratio>=5?"25-HYDROXYVITAMIN-D3-SULFATE-ALBUMIN WARNING: the sulfated signal is strong against thin stores in this model, so total 25-hydroxyvitamin D, sulfate fraction, binding protein, calcium, PTH, liver and kidney function, assay method and albumin drivers need audit together.":"Scaled ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"25-hydroxyvitamin-d3-sulfate-albumin-ratio-check",at:new Date().toISOString(),vitaminD3SulfateNgMl:ua,albuminGL:alb,scaledRatio:ratio,verdict:verdict,caveat:"Teaching 25-hydroxyvitamin D3 sulfate-albumin scaled-ratio model with arbitrary x10 scaling, not clinical classification. Real assessment needs current guideline rules, assay standardisation and sulfate-fraction handling, total 25-hydroxyvitamin D, binding protein, calcium, PTH, liver and kidney function, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="25-hydroxyvitamin D3 sulfate "+ua.toFixed(0)+" x10 over albumin "+alb.toFixed(0)+" gives scaled ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#sul159Export").onclick=function(){if(!lastA){$("#sul159Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-25-hydroxyvitamin-d3-sulfate-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Spinning-disk nebuliser delivery checker in Simulator */
var b159f=[["spd159Dose","Dose prepared mg",20],["spd159Ret","Retained share percent",60],["spd159Abs","Lung-deposited share percent",30],["spd159Need","Delivered dose needed mg",10]];
if(block("simulator","spd159","<h3>Spinning-disk nebuliser delivery checker — a spinning disk flings droplets into mist</h3>"+
 '<p class="note">Synthetic model: a spinning disk flings liquid into droplets, so disk speed, viscosity and breathing pattern can waste mist before only the retained share deposits in the lungs. Retained and deposited shares multiply, so droplet size, timing and deposition all matter. Research model only — never a dosing guide.</p>'+
 fields(b159f)+'<p><button class="btn gold" id="spd159Run" type="button">Check spinning-disk nebuliser delivery</button> <button class="btn ghost" id="spd159Export" type="button">Export delivery check</button></p><div id="spd159Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#spd159Run").onclick=function(){
  var dose=num("#spd159Dose"),ret=num("#spd159Ret"),abs=num("#spd159Abs"),need=num("#spd159Need"),out=$("#spd159Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — disk fouling and airway narrowing can still change arrival.":"SPINNING-DISK-NEBULISER WARNING: too little cargo arrives in this model, so disk speed, viscosity, droplet size and deposition need audit before raising the dose.";
  lastB={kind:"spinning-disk-nebuliser-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,lungDepositedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic spinning-disk nebuliser delivery model. Real delivery depends on disk speed, viscosity, droplet size, breathing pattern, deposition, airway state and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#spd159Export").onclick=function(){if(!lastB){$("#spd159Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-spinning-disk-nebuliser-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Thumb abduction reserve checker in Ageing */
var c159f=[["tab159Now","Current thumb abduction cm",40],["tab159Floor","Low threshold cm",15],["tab159Loss","Centimetres lost per year",0.83]];
if(block("ageing","tab159","<h3>Thumb abduction reserve checker — thumb lifting away from the palm measured at the thumb joints</h3>"+
 '<p class="note">Teaching model, no dataset claimed: thumb abduction centimetres above a low threshold are thumb-lifting reserve; abductor pollicis weakness or thumb-joint stiffness usually shortens the movement first.</p>'+
 fields(c159f)+'<p><button class="btn gold" id="tab159Run" type="button">Check thumb abduction reserve</button> <button class="btn ghost" id="tab159Export" type="button">Export thumb abduction check</button></p><div id="tab159Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#tab159Run").onclick=function(){
  var now=num("#tab159Now"),wall=num("#tab159Floor"),loss=num("#tab159Loss"),out=$("#tab159Out");
  if(![now,wall,loss].every(isFinite)||now<=0||wall>=now||loss<=0){out.textContent="Enter current thumb abduction cm above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-wall)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, thumb abduction reaches the chosen low threshold within a planning horizon, so abductor pollicis muscles, thumb joint capsule and tendon drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend thumb-lifting reserve separately.";
  lastC={kind:"thumb-abduction-reserve-check",at:new Date().toISOString(),currentCm:now,thresholdCm:wall,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching thumb abduction reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Thumb abduction "+now.toFixed(0)+" to "+wall.toFixed(0)+" at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#tab159Export").onclick=function(){if(!lastC){$("#tab159Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-thumb-abduction-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
