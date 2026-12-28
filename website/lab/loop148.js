"use strict";
/* Loop 148: calcitonin-albumin ratio, USB-powered nebuliser delivery, shoulder horizontal adduction reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Calcitonin-albumin checker in Evidence */
var a148f=[["cal148Val","Calcitonin pg/mL",32],["cal148Alb","Albumin g/L",32]];
if(block("evidence","cal148","<h3>Calcitonin-albumin ratio checker — thyroid calcium signal over supply stores</h3>"+
 '<p class="note">Teaching model: Calcitonin is a thyroid calcium-lowering signal; albumin is the supply store. Calcitonin x10 over albumin is an arbitrary teaching scaling only, so a strong calcitonin signal against thin stores raises the scaled ratio.</p>'+
 fields(a148f)+'<p><button class="btn gold" id="cal148Run" type="button">Check calcitonin-albumin ratio</button> <button class="btn ghost" id="cal148Export" type="button">Export ratio check</button></p><div id="cal148Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#cal148Run").onclick=function(){
  var ua=num("#cal148Val"),alb=num("#cal148Alb"),out=$("#cal148Out");
  if(![ua,alb].every(isFinite)||ua<=0||alb<=0){out.textContent="Enter calcitonin above 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua*10/alb;
  var verdict=ratio>=5?"CALCITONIN-ALBUMIN WARNING: the thyroid calcium signal is strong against thin stores in this model, so calcium, vitamin D, kidney function, assay method and albumin drivers need audit together.":"Scaled ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"calcitonin-albumin-ratio-check",at:new Date().toISOString(),calcitoninPgMl:ua,albuminGL:alb,scaledRatio:ratio,verdict:verdict,caveat:"Teaching calcitonin-albumin scaled-ratio model with arbitrary x10 scaling, not clinical classification. Real assessment needs current guideline rules, assay standardisation, calcium, vitamin D, kidney and thyroid context, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="Calcitonin "+ua.toFixed(0)+" x10 over albumin "+alb.toFixed(0)+" gives scaled ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#cal148Export").onclick=function(){if(!lastA){$("#cal148Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-calcitonin-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 USB-powered nebuliser delivery checker in Simulator */
var b148f=[["usb148Dose","Dose prepared mg",20],["usb148Ret","Retained share percent",60],["usb148Abs","Lung-deposited share percent",30],["usb148Need","Delivered dose needed mg",10]];
if(block("simulator","usb148","<h3>USB-powered nebuliser delivery checker — USB power drives the mist</h3>"+
 '<p class="note">Synthetic model: USB power drives the mist, so cable voltage drop, port current and breathing pattern can waste mist before only the retained share deposits in the lungs. Retained and deposited shares multiply, so cable, power source, timing and deposition all matter. Research model only — never a dosing guide.</p>'+
 fields(b148f)+'<p><button class="btn gold" id="usb148Run" type="button">Check USB-powered nebuliser delivery</button> <button class="btn ghost" id="usb148Export" type="button">Export delivery check</button></p><div id="usb148Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#usb148Run").onclick=function(){
  var dose=num("#usb148Dose"),ret=num("#usb148Ret"),abs=num("#usb148Abs"),need=num("#usb148Need"),out=$("#usb148Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — circuit leak and airway narrowing can still change arrival.":"USB-POWERED-NEBULISER WARNING: too little cargo arrives in this model, so cable, power source, timing, particle size and deposition need audit before raising the dose.";
  lastB={kind:"usb-powered-nebuliser-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,lungDepositedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic USB-powered nebuliser delivery model. Real delivery depends on cable voltage, port current, timing, particle size, breathing pattern, deposition, airway state and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#usb148Export").onclick=function(){if(!lastB){$("#usb148Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-usb-powered-nebuliser-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Shoulder horizontal adduction reserve checker in Ageing */
var c148f=[["sha148Now","Current shoulder horizontal adduction cm",40],["sha148Floor","Low threshold cm",15],["sha148Loss","Centimetres lost per year",0.83]];
if(block("ageing","sha148","<h3>Shoulder horizontal adduction reserve checker — arm sweeping across the chest measured at the shoulder</h3>"+
 '<p class="note">Teaching model, no dataset claimed: shoulder horizontal adduction centimetres above a low threshold are cross-chest arm-sweep reserve; shoulder stiffness or pain usually shortens the movement first.</p>'+
 fields(c148f)+'<p><button class="btn gold" id="sha148Run" type="button">Check shoulder horizontal adduction reserve</button> <button class="btn ghost" id="sha148Export" type="button">Export shoulder horizontal adduction check</button></p><div id="sha148Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#sha148Run").onclick=function(){
  var now=num("#sha148Now"),wall=num("#sha148Floor"),loss=num("#sha148Loss"),out=$("#sha148Out");
  if(![now,wall,loss].every(isFinite)||now<=0||wall>=now||loss<=0){out.textContent="Enter current shoulder horizontal adduction cm above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-wall)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, shoulder horizontal adduction reaches the chosen low threshold within a planning horizon, so shoulder, capsule and chest-wall drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend shoulder reserve separately.";
  lastC={kind:"shoulder-horizontal-adduction-reserve-check",at:new Date().toISOString(),currentCm:now,thresholdCm:wall,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching shoulder horizontal adduction reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Shoulder horizontal adduction "+now.toFixed(0)+" to "+wall.toFixed(0)+" at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#sha148Export").onclick=function(){if(!lastC){$("#sha148Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-shoulder-horizontal-adduction-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
