"use strict";
/* Loop 155: bioavailable 25-hydroxyvitamin D-albumin ratio, venturi nebuliser delivery, finger abduction reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Bioavailable 25-hydroxyvitamin D-albumin checker in Evidence */
var a155f=[["bvd155Val","Bioavailable 25-hydroxyvitamin D pg/mL",32],["bvd155Alb","Albumin g/L",32]];
if(block("evidence","bvd155","<h3>Bioavailable 25-hydroxyvitamin D-albumin ratio checker — bioavailable vitamin D signal over supply stores</h3>"+
 '<p class="note">Teaching model: bioavailable 25-hydroxyvitamin D is the free plus albumin-bound vitamin D fraction in blood; albumin is the supply store. Bioavailable 25-hydroxyvitamin D x10 over albumin is an arbitrary teaching scaling only, so a strong bioavailable vitamin D signal against thin stores raises the scaled ratio.</p>'+
 fields(a155f)+'<p><button class="btn gold" id="bvd155Run" type="button">Check bioavailable 25-hydroxyvitamin D-albumin ratio</button> <button class="btn ghost" id="bvd155Export" type="button">Export ratio check</button></p><div id="bvd155Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#bvd155Run").onclick=function(){
  var ua=num("#bvd155Val"),alb=num("#bvd155Alb"),out=$("#bvd155Out");
  if(![ua,alb].every(isFinite)||ua<=0||alb<=0){out.textContent="Enter bioavailable 25-hydroxyvitamin D above 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua*10/alb;
  var verdict=ratio>=5?"BIOAVAILABLE-25-HYDROXYVITAMIN-D-ALBUMIN WARNING: the bioavailable vitamin D signal is strong against thin stores in this model, so total 25-hydroxyvitamin D, binding protein, calcium, PTH, liver and kidney function, assay method and albumin drivers need audit together.":"Scaled ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"bioavailable-25-hydroxyvitamin-d-albumin-ratio-check",at:new Date().toISOString(),bioavailable25HydroxyvitaminDPgMl:ua,albuminGL:alb,scaledRatio:ratio,verdict:verdict,caveat:"Teaching bioavailable 25-hydroxyvitamin D-albumin scaled-ratio model with arbitrary x10 scaling, not clinical classification. Real assessment needs current guideline rules, assay standardisation, total 25-hydroxyvitamin D, binding protein, calcium, PTH, liver and kidney function, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="Bioavailable 25-hydroxyvitamin D "+ua.toFixed(0)+" x10 over albumin "+alb.toFixed(0)+" gives scaled ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#bvd155Export").onclick=function(){if(!lastA){$("#bvd155Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-bioavailable-25-hydroxyvitamin-d-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Venturi nebuliser delivery checker in Simulator */
var b155f=[["ven155Dose","Dose prepared mg",20],["ven155Ret","Retained share percent",60],["ven155Abs","Lung-deposited share percent",30],["ven155Need","Delivered dose needed mg",10]];
if(block("simulator","ven155","<h3>Venturi nebuliser delivery checker — venturi entrainment drives the mist</h3>"+
 '<p class="note">Synthetic model: a venturi jet entrains room air to drive the mist, so jet pressure, entrainment ratio and breathing pattern can waste mist before only the retained share deposits in the lungs. Retained and deposited shares multiply, so jet pressure, timing and deposition all matter. Research model only — never a dosing guide.</p>'+
 fields(b155f)+'<p><button class="btn gold" id="ven155Run" type="button">Check venturi nebuliser delivery</button> <button class="btn ghost" id="ven155Export" type="button">Export delivery check</button></p><div id="ven155Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#ven155Run").onclick=function(){
  var dose=num("#ven155Dose"),ret=num("#ven155Ret"),abs=num("#ven155Abs"),need=num("#ven155Need"),out=$("#ven155Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — circuit leak and airway narrowing can still change arrival.":"VENTURI-NEBULISER WARNING: too little cargo arrives in this model, so jet pressure, timing, particle size and deposition need audit before raising the dose.";
  lastB={kind:"venturi-nebuliser-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,lungDepositedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic venturi nebuliser delivery model. Real delivery depends on jet pressure, entrainment ratio, timing, particle size, breathing pattern, deposition, airway state and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#ven155Export").onclick=function(){if(!lastB){$("#ven155Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-venturi-nebuliser-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Finger abduction reserve checker in Ageing */
var c155f=[["fab155Now","Current finger abduction cm",40],["fab155Floor","Low threshold cm",15],["fab155Loss","Centimetres lost per year",0.83]];
if(block("ageing","fab155","<h3>Finger abduction reserve checker — fingers spreading measured at the knuckles</h3>"+
 '<p class="note">Teaching model, no dataset claimed: finger abduction centimetres above a low threshold are finger-spreading reserve; interosseous weakness or knuckle stiffness usually shortens the movement first.</p>'+
 fields(c155f)+'<p><button class="btn gold" id="fab155Run" type="button">Check finger abduction reserve</button> <button class="btn ghost" id="fab155Export" type="button">Export finger abduction check</button></p><div id="fab155Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#fab155Run").onclick=function(){
  var now=num("#fab155Now"),wall=num("#fab155Floor"),loss=num("#fab155Loss"),out=$("#fab155Out");
  if(![now,wall,loss].every(isFinite)||now<=0||wall>=now||loss<=0){out.textContent="Enter current finger abduction cm above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-wall)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, finger abduction reaches the chosen low threshold within a planning horizon, so interosseous muscles, knuckle capsule and tendon drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend finger-spreading reserve separately.";
  lastC={kind:"finger-abduction-reserve-check",at:new Date().toISOString(),currentCm:now,thresholdCm:wall,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching finger abduction reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Finger abduction "+now.toFixed(0)+" to "+wall.toFixed(0)+" at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#fab155Export").onclick=function(){if(!lastC){$("#fab155Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-finger-abduction-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
