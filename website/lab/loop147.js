"use strict";
/* Loop 147: PTH-albumin ratio, portable nebuliser delivery, shoulder adduction reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 PTH-albumin checker in Evidence */
var a147f=[["pth147Val","PTH pg/mL",32],["pth147Alb","Albumin g/L",32]];
if(block("evidence","pth147","<h3>PTH-albumin ratio checker — parathyroid signal over supply stores</h3>"+
 '<p class="note">Teaching model: PTH (parathyroid hormone) is a calcium-and-bone signal; albumin is the supply store. PTH x10 over albumin is an arbitrary teaching scaling only, so a strong parathyroid signal against thin stores raises the scaled ratio.</p>'+
 fields(a147f)+'<p><button class="btn gold" id="pth147Run" type="button">Check PTH-albumin ratio</button> <button class="btn ghost" id="pth147Export" type="button">Export ratio check</button></p><div id="pth147Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#pth147Run").onclick=function(){
  var ua=num("#pth147Val"),alb=num("#pth147Alb"),out=$("#pth147Out");
  if(![ua,alb].every(isFinite)||ua<=0||alb<=0){out.textContent="Enter PTH above 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua*10/alb;
  var verdict=ratio>=5?"PTH-ALBUMIN WARNING: the parathyroid signal is strong against thin stores in this model, so calcium, vitamin D, kidney function, assay method and albumin drivers need audit together.":"Scaled ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"pth-albumin-ratio-check",at:new Date().toISOString(),pthPgMl:ua,albuminGL:alb,scaledRatio:ratio,verdict:verdict,caveat:"Teaching PTH-albumin scaled-ratio model with arbitrary x10 scaling, not clinical classification. Real assessment needs current guideline rules, assay standardisation, calcium, vitamin D, kidney and bone context, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="PTH "+ua.toFixed(0)+" x10 over albumin "+alb.toFixed(0)+" gives scaled ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#pth147Export").onclick=function(){if(!lastA){$("#pth147Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-pth-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Portable nebuliser delivery checker in Simulator */
var b147f=[["ptn147Dose","Dose prepared mg",20],["ptn147Ret","Retained share percent",60],["ptn147Abs","Lung-deposited share percent",30],["ptn147Need","Delivered dose needed mg",10]];
if(block("simulator","ptn147","<h3>Portable nebuliser delivery checker — portable unit makes mist on the move</h3>"+
 '<p class="note">Synthetic model: a portable unit makes mist on the move, so tilt, battery state and breathing pattern can waste mist before only the retained share deposits in the lungs. Retained and deposited shares multiply, so orientation, power, timing and deposition all matter. Research model only — never a dosing guide.</p>'+
 fields(b147f)+'<p><button class="btn gold" id="ptn147Run" type="button">Check portable nebuliser delivery</button> <button class="btn ghost" id="ptn147Export" type="button">Export delivery check</button></p><div id="ptn147Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#ptn147Run").onclick=function(){
  var dose=num("#ptn147Dose"),ret=num("#ptn147Ret"),abs=num("#ptn147Abs"),need=num("#ptn147Need"),out=$("#ptn147Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — circuit leak and airway narrowing can still change arrival.":"PORTABLE-NEBULISER WARNING: too little cargo arrives in this model, so orientation, battery state, timing, particle size and deposition need audit before raising the dose.";
  lastB={kind:"portable-nebuliser-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,lungDepositedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic portable nebuliser delivery model. Real delivery depends on orientation, battery state, timing, particle size, breathing pattern, deposition, airway state and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#ptn147Export").onclick=function(){if(!lastB){$("#ptn147Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-portable-nebuliser-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Shoulder adduction reserve checker in Ageing */
var c147f=[["sad147Now","Current shoulder adduction cm",40],["sad147Floor","Low threshold cm",15],["sad147Loss","Centimetres lost per year",0.83]];
if(block("ageing","sad147","<h3>Shoulder adduction reserve checker — arm lowering across the body measured at the shoulder</h3>"+
 '<p class="note">Teaching model, no dataset claimed: shoulder adduction centimetres above a low threshold are cross-body arm-lowering reserve; shoulder stiffness or pain usually shortens the movement first.</p>'+
 fields(c147f)+'<p><button class="btn gold" id="sad147Run" type="button">Check shoulder adduction reserve</button> <button class="btn ghost" id="sad147Export" type="button">Export shoulder adduction check</button></p><div id="sad147Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#sad147Run").onclick=function(){
  var now=num("#sad147Now"),wall=num("#sad147Floor"),loss=num("#sad147Loss"),out=$("#sad147Out");
  if(![now,wall,loss].every(isFinite)||now<=0||wall>=now||loss<=0){out.textContent="Enter current shoulder adduction cm above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-wall)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, shoulder adduction reaches the chosen low threshold within a planning horizon, so shoulder, capsule and balance drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend shoulder reserve separately.";
  lastC={kind:"shoulder-adduction-reserve-check",at:new Date().toISOString(),currentCm:now,thresholdCm:wall,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching shoulder adduction reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Shoulder adduction "+now.toFixed(0)+" to "+wall.toFixed(0)+" at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#sad147Export").onclick=function(){if(!lastC){$("#sad147Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-shoulder-adduction-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
