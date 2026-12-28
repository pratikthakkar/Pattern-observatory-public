"use strict";
/* Loop 165: 7-dehydrocholesterol-albumin ratio, microfluidic nebuliser delivery, hip circumduction reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 7-dehydrocholesterol-albumin checker in Evidence */
var a165f=[["dhc165Val","7-dehydrocholesterol ng/mL",32],["dhc165Alb","Albumin g/L",32]];
if(block("evidence","dhc165","<h3>7-dehydrocholesterol-albumin ratio checker — skin precursor cholesterol signal over supply stores</h3>"+
 '<p class="note">Teaching model: 7-dehydrocholesterol is the skin precursor cholesterol that sunlight converts toward previtamin D3, so a strong precursor signal can sit beside thin storage when conversion or intake lags; albumin is the supply store. 7-dehydrocholesterol x10 over albumin is an arbitrary teaching scaling only, so a strong precursor signal against thin stores raises the scaled ratio.</p>'+
 fields(a165f)+'<p><button class="btn gold" id="dhc165Run" type="button">Check 7-dehydrocholesterol-albumin ratio</button> <button class="btn ghost" id="dhc165Export" type="button">Export ratio check</button></p><div id="dhc165Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#dhc165Run").onclick=function(){
  var ua=num("#dhc165Val"),alb=num("#dhc165Alb"),out=$("#dhc165Out");
  if(![ua,alb].every(isFinite)||ua<=0||alb<=0){out.textContent="Enter 7-dehydrocholesterol above 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua*10/alb;
  var verdict=ratio>=5?"7-DEHYDROCHOLESTEROL-ALBUMIN WARNING: the skin precursor signal is strong against thin stores in this model, so sun exposure, skin pigmentation, cholesterol synthesis, total 25-hydroxyvitamin D, binding protein, calcium, PTH, liver and kidney function and albumin drivers need audit together.":"Scaled ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"7-dehydrocholesterol-albumin-ratio-check",at:new Date().toISOString(),dehydrocholesterolNgMl:ua,albuminGL:alb,scaledRatio:ratio,verdict:verdict,caveat:"Teaching 7-dehydrocholesterol-albumin scaled-ratio model with arbitrary x10 scaling, not clinical classification. Real assessment needs current guideline rules, sun exposure and skin pigmentation, cholesterol synthesis, total 25-hydroxyvitamin D, binding protein, calcium, PTH, liver and kidney function, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="7-dehydrocholesterol "+ua.toFixed(0)+" x10 over albumin "+alb.toFixed(0)+" gives scaled ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#dhc165Export").onclick=function(){if(!lastA){$("#dhc165Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-7-dehydrocholesterol-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Microfluidic nebuliser delivery checker in Simulator */
var b165f=[["mfn165Dose","Dose prepared mg",20],["mfn165Ret","Retained share percent",60],["mfn165Abs","Lung-deposited share percent",30],["mfn165Need","Delivered dose needed mg",10]];
if(block("simulator","mfn165","<h3>Microfluidic nebuliser delivery checker — microchannels shear liquid into mist</h3>"+
 '<p class="note">Synthetic model: liquid forced through microchannels is sheared into fine mist, so channel clogging, flow rate and breathing pattern can waste mist before only the retained share deposits in the lungs. Retained and deposited shares multiply, so droplet size, timing and deposition all matter. Research model only — never a dosing guide.</p>'+
 fields(b165f)+'<p><button class="btn gold" id="mfn165Run" type="button">Check microfluidic nebuliser delivery</button> <button class="btn ghost" id="mfn165Export" type="button">Export delivery check</button></p><div id="mfn165Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#mfn165Run").onclick=function(){
  var dose=num("#mfn165Dose"),ret=num("#mfn165Ret"),abs=num("#mfn165Abs"),need=num("#mfn165Need"),out=$("#mfn165Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — channel clogging and airway narrowing can still change arrival.":"MICROFLUIDIC-NEBULISER WARNING: too little cargo arrives in this model, so channel clogging, flow rate, droplet size and deposition need audit before raising the dose.";
  lastB={kind:"microfluidic-nebuliser-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,lungDepositedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic microfluidic nebuliser delivery model. Real delivery depends on channel clogging, flow rate, droplet size, breathing pattern, deposition, airway state and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#mfn165Export").onclick=function(){if(!lastB){$("#mfn165Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-microfluidic-nebuliser-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Hip circumduction reserve checker in Ageing */
var c165f=[["hci165Now","Current hip circumduction cm",40],["hci165Floor","Low threshold cm",15],["hci165Loss","Centimetres lost per year",0.83]];
if(block("ageing","hci165","<h3>Hip circumduction reserve checker — leg circling through its full arc measured at the hip</h3>"+
 '<p class="note">Teaching model, no dataset claimed: hip circumduction centimetres above a low threshold are leg-circling reserve; hip-joint stiffness or gluteal weakness usually shortens the movement first.</p>'+
 fields(c165f)+'<p><button class="btn gold" id="hci165Run" type="button">Check hip circumduction reserve</button> <button class="btn ghost" id="hci165Export" type="button">Export hip circumduction check</button></p><div id="hci165Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#hci165Run").onclick=function(){
  var now=num("#hci165Now"),wall=num("#hci165Floor"),loss=num("#hci165Loss"),out=$("#hci165Out");
  if(![now,wall,loss].every(isFinite)||now<=0||wall>=now||loss<=0){out.textContent="Enter current hip circumduction cm above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-wall)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, hip circumduction reaches the chosen low threshold within a planning horizon, so hip joint capsule, gluteal strength and balance drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend leg-circling reserve separately.";
  lastC={kind:"hip-circumduction-reserve-check",at:new Date().toISOString(),currentCm:now,thresholdCm:wall,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching hip circumduction reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Hip circumduction "+now.toFixed(0)+" to "+wall.toFixed(0)+" at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#hci165Export").onclick=function(){if(!lastC){$("#hci165Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-hip-circumduction-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
