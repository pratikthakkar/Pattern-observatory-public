"use strict";
/* Loop 145: matrix Gla protein-albumin ratio, oxygen-driven nebuliser delivery, shoulder extension reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Matrix Gla protein-albumin checker in Evidence */
var a145f=[["mgp145Val","Matrix Gla protein ng/mL",32],["mgp145Alb","Albumin g/L",32]];
if(block("evidence","mgp145","<h3>Matrix Gla protein-albumin ratio checker — calcification-brake signal over supply stores</h3>"+
 '<p class="note">Teaching model: matrix Gla protein (MGP) is a calcification-brake signal; albumin is the supply store. MGP x10 over albumin is an arbitrary teaching scaling only, so a strong calcification-brake signal against thin stores raises the scaled ratio.</p>'+
 fields(a145f)+'<p><button class="btn gold" id="mgp145Run" type="button">Check matrix Gla protein-albumin ratio</button> <button class="btn ghost" id="mgp145Export" type="button">Export ratio check</button></p><div id="mgp145Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#mgp145Run").onclick=function(){
  var ua=num("#mgp145Val"),alb=num("#mgp145Alb"),out=$("#mgp145Out");
  if(![ua,alb].every(isFinite)||ua<=0||alb<=0){out.textContent="Enter matrix Gla protein above 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua*10/alb;
  var verdict=ratio>=5?"MATRIX-GLA-PROTEIN-ALBUMIN WARNING: the calcification-brake signal is strong against thin stores in this model, so vitamin K status, calcification, assay method and albumin drivers need audit together.":"Scaled ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"matrix-gla-protein-albumin-ratio-check",at:new Date().toISOString(),matrixGlaProteinNgMl:ua,albuminGL:alb,scaledRatio:ratio,verdict:verdict,caveat:"Teaching matrix Gla protein-albumin scaled-ratio model with arbitrary x10 scaling, not clinical classification. Real assessment needs current guideline rules, assay standardisation, vitamin K and calcification context, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="Matrix Gla protein "+ua.toFixed(0)+" x10 over albumin "+alb.toFixed(0)+" gives scaled ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#mgp145Export").onclick=function(){if(!lastA){$("#mgp145Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-matrix-gla-protein-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Oxygen-driven nebuliser delivery checker in Simulator */
var b145f=[["odn145Dose","Dose prepared mg",20],["odn145Ret","Retained share percent",60],["odn145Abs","Lung-deposited share percent",30],["odn145Need","Delivered dose needed mg",10]];
if(block("simulator","odn145","<h3>Oxygen-driven nebuliser delivery checker — oxygen flow drives the mist</h3>"+
 '<p class="note">Synthetic model: oxygen flow drives mist through the circuit, so excess flow can carry it past the airway opening and only the retained share can deposit in the lungs. Retained and deposited shares multiply, so oxygen flow rate, timing, humidification and deposition all matter. Research model only — never a dosing guide.</p>'+
 fields(b145f)+'<p><button class="btn gold" id="odn145Run" type="button">Check oxygen-driven nebuliser delivery</button> <button class="btn ghost" id="odn145Export" type="button">Export delivery check</button></p><div id="odn145Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#odn145Run").onclick=function(){
  var dose=num("#odn145Dose"),ret=num("#odn145Ret"),abs=num("#odn145Abs"),need=num("#odn145Need"),out=$("#odn145Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — circuit leak and airway narrowing can still change arrival.":"OXYGEN-DRIVEN-NEBULISER WARNING: too little cargo arrives in this model, so oxygen flow rate, timing, humidification, particle size and deposition need audit before raising the dose.";
  lastB={kind:"oxygen-driven-nebuliser-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,lungDepositedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic oxygen-driven nebuliser delivery model. Real delivery depends on oxygen flow rate, timing, humidification, particle size, gas flow, deposition, airway state and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#odn145Export").onclick=function(){if(!lastB){$("#odn145Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-oxygen-driven-nebuliser-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Shoulder extension reserve checker in Ageing */
var c145f=[["she145Now","Current shoulder extension cm",40],["she145Floor","Low threshold cm",15],["she145Loss","Centimetres lost per year",0.83]];
if(block("ageing","she145","<h3>Shoulder extension reserve checker — arm reaching backward measured at the shoulder</h3>"+
 '<p class="note">Teaching model, no dataset claimed: shoulder extension centimetres above a low threshold are backward arm-reach reserve; shoulder stiffness or fear usually shortens the reach first.</p>'+
 fields(c145f)+'<p><button class="btn gold" id="she145Run" type="button">Check shoulder extension reserve</button> <button class="btn ghost" id="she145Export" type="button">Export shoulder extension check</button></p><div id="she145Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#she145Run").onclick=function(){
  var now=num("#she145Now"),wall=num("#she145Floor"),loss=num("#she145Loss"),out=$("#she145Out");
  if(![now,wall,loss].every(isFinite)||now<=0||wall>=now||loss<=0){out.textContent="Enter current shoulder extension cm above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-wall)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, shoulder extension reaches the chosen low threshold within a planning horizon, so shoulder, capsule and balance drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend shoulder reserve separately.";
  lastC={kind:"shoulder-extension-reserve-check",at:new Date().toISOString(),currentCm:now,thresholdCm:wall,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching shoulder extension reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Shoulder extension "+now.toFixed(0)+" to "+wall.toFixed(0)+" at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#she145Export").onclick=function(){if(!lastC){$("#she145Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-shoulder-extension-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
