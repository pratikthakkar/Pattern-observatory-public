"use strict";
/* Loop 154: free 25-hydroxyvitamin D-albumin ratio, gravity-fed nebuliser delivery, finger extension reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Free 25-hydroxyvitamin D-albumin checker in Evidence */
var a154f=[["fvd154Val","Free 25-hydroxyvitamin D pg/mL",32],["fvd154Alb","Albumin g/L",32]];
if(block("evidence","fvd154","<h3>Free 25-hydroxyvitamin D-albumin ratio checker — free vitamin D signal over supply stores</h3>"+
 '<p class="note">Teaching model: free 25-hydroxyvitamin D is the unbound vitamin D fraction in blood; albumin is the supply store. Free 25-hydroxyvitamin D x10 over albumin is an arbitrary teaching scaling only, so a strong free vitamin D signal against thin stores raises the scaled ratio.</p>'+
 fields(a154f)+'<p><button class="btn gold" id="fvd154Run" type="button">Check free 25-hydroxyvitamin D-albumin ratio</button> <button class="btn ghost" id="fvd154Export" type="button">Export ratio check</button></p><div id="fvd154Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#fvd154Run").onclick=function(){
  var ua=num("#fvd154Val"),alb=num("#fvd154Alb"),out=$("#fvd154Out");
  if(![ua,alb].every(isFinite)||ua<=0||alb<=0){out.textContent="Enter free 25-hydroxyvitamin D above 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua*10/alb;
  var verdict=ratio>=5?"FREE-25-HYDROXYVITAMIN-D-ALBUMIN WARNING: the free vitamin D signal is strong against thin stores in this model, so total 25-hydroxyvitamin D, binding protein, calcium, PTH, liver and kidney function, assay method and albumin drivers need audit together.":"Scaled ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"free-25-hydroxyvitamin-d-albumin-ratio-check",at:new Date().toISOString(),free25HydroxyvitaminDPgMl:ua,albuminGL:alb,scaledRatio:ratio,verdict:verdict,caveat:"Teaching free 25-hydroxyvitamin D-albumin scaled-ratio model with arbitrary x10 scaling, not clinical classification. Real assessment needs current guideline rules, assay standardisation, total 25-hydroxyvitamin D, binding protein, calcium, PTH, liver and kidney function, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="Free 25-hydroxyvitamin D "+ua.toFixed(0)+" x10 over albumin "+alb.toFixed(0)+" gives scaled ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#fvd154Export").onclick=function(){if(!lastA){$("#fvd154Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-free-25-hydroxyvitamin-d-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Gravity-fed nebuliser delivery checker in Simulator */
var b154f=[["grv154Dose","Dose prepared mg",20],["grv154Ret","Retained share percent",60],["grv154Abs","Lung-deposited share percent",30],["grv154Need","Delivered dose needed mg",10]];
if(block("simulator","grv154","<h3>Gravity-fed nebuliser delivery checker — gravity head drives the mist</h3>"+
 '<p class="note">Synthetic model: a raised reservoir and gravity head drive the mist, so reservoir height, tubing resistance and breathing pattern can waste mist before only the retained share deposits in the lungs. Retained and deposited shares multiply, so gravity head, timing and deposition all matter. Research model only — never a dosing guide.</p>'+
 fields(b154f)+'<p><button class="btn gold" id="grv154Run" type="button">Check gravity-fed nebuliser delivery</button> <button class="btn ghost" id="grv154Export" type="button">Export delivery check</button></p><div id="grv154Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#grv154Run").onclick=function(){
  var dose=num("#grv154Dose"),ret=num("#grv154Ret"),abs=num("#grv154Abs"),need=num("#grv154Need"),out=$("#grv154Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — circuit leak and airway narrowing can still change arrival.":"GRAVITY-FED-NEBULISER WARNING: too little cargo arrives in this model, so reservoir height, timing, particle size and deposition need audit before raising the dose.";
  lastB={kind:"gravity-fed-nebuliser-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,lungDepositedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic gravity-fed nebuliser delivery model. Real delivery depends on reservoir height, tubing resistance, timing, particle size, breathing pattern, deposition, airway state and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#grv154Export").onclick=function(){if(!lastB){$("#grv154Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-gravity-fed-nebuliser-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Finger extension reserve checker in Ageing */
var c154f=[["fex154Now","Current finger extension cm",40],["fex154Floor","Low threshold cm",15],["fex154Loss","Centimetres lost per year",0.83]];
if(block("ageing","fex154","<h3>Finger extension reserve checker — fingers straightening measured at the knuckles</h3>"+
 '<p class="note">Teaching model, no dataset claimed: finger extension centimetres above a low threshold are finger-straightening reserve; finger extensor weakness or knuckle stiffness usually shortens the movement first.</p>'+
 fields(c154f)+'<p><button class="btn gold" id="fex154Run" type="button">Check finger extension reserve</button> <button class="btn ghost" id="fex154Export" type="button">Export finger extension check</button></p><div id="fex154Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#fex154Run").onclick=function(){
  var now=num("#fex154Now"),wall=num("#fex154Floor"),loss=num("#fex154Loss"),out=$("#fex154Out");
  if(![now,wall,loss].every(isFinite)||now<=0||wall>=now||loss<=0){out.textContent="Enter current finger extension cm above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-wall)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, finger extension reaches the chosen low threshold within a planning horizon, so finger extensor muscles, knuckle capsule and tendon drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend finger reserve separately.";
  lastC={kind:"finger-extension-reserve-check",at:new Date().toISOString(),currentCm:now,thresholdCm:wall,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching finger extension reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Finger extension "+now.toFixed(0)+" to "+wall.toFixed(0)+" at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#fex154Export").onclick=function(){if(!lastC){$("#fex154Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-finger-extension-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
