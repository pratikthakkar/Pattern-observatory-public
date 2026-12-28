"use strict";
/* Loop 143: fgf23-albumin ratio, expiratory limb nebuliser delivery, shoulder internal-rotation reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 FGF23-albumin checker in Evidence */
var a143f=[["fgf143Val","FGF23 pg/mL",32],["fgf143Alb","Albumin g/L",32]];
if(block("evidence","fgf143","<h3>FGF23-albumin ratio checker — phosphate-hormone signal over supply stores</h3>"+
 '<p class="note">Teaching model: FGF23 is a bone hormone that tells the kidney to shed phosphate; albumin is the supply store. FGF23 x10 over albumin is an arbitrary teaching scaling only, so a strong phosphate-hormone signal against thin stores raises the scaled ratio.</p>'+
 fields(a143f)+'<p><button class="btn gold" id="fgf143Run" type="button">Check FGF23-albumin ratio</button> <button class="btn ghost" id="fgf143Export" type="button">Export ratio check</button></p><div id="fgf143Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#fgf143Run").onclick=function(){
  var ua=num("#fgf143Val"),alb=num("#fgf143Alb"),out=$("#fgf143Out");
  if(![ua,alb].every(isFinite)||ua<=0||alb<=0){out.textContent="Enter FGF23 above 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua*10/alb;
  var verdict=ratio>=5?"FGF23-ALBUMIN WARNING: the phosphate-hormone signal is strong against thin stores in this model, so phosphate, kidney function, assay method and albumin drivers need audit together.":"Scaled ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"fgf23-albumin-ratio-check",at:new Date().toISOString(),fgf23PgMl:ua,albuminGL:alb,scaledRatio:ratio,verdict:verdict,caveat:"Teaching fgf23-albumin scaled-ratio model with arbitrary x10 scaling, not clinical classification. Real assessment needs current guideline rules, assay standardisation, phosphate and kidney context, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="FGF23 "+ua.toFixed(0)+" x10 over albumin "+alb.toFixed(0)+" gives scaled ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#fgf143Export").onclick=function(){if(!lastA){$("#fgf143Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-fgf23-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Expiratory-limb nebuliser delivery checker in Simulator */
var b143f=[["eln143Dose","Dose prepared mg",20],["eln143Ret","Retained share percent",60],["eln143Abs","Lung-deposited share percent",30],["eln143Need","Delivered dose needed mg",10]];
if(block("simulator","eln143","<h3>Expiratory-limb nebuliser delivery checker — mist joins in the expiratory limb</h3>"+
 '<p class="note">Synthetic model: mist joins in the expiratory limb, so much of it is swept away on exhalation and only the retained share can deposit in the lungs. Retained and deposited shares multiply, so limb position, exhalation flow, humidification and deposition all matter. Research model only — never a dosing guide.</p>'+
 fields(b143f)+'<p><button class="btn gold" id="eln143Run" type="button">Check expiratory limb nebuliser delivery</button> <button class="btn ghost" id="eln143Export" type="button">Export delivery check</button></p><div id="eln143Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#eln143Run").onclick=function(){
  var dose=num("#eln143Dose"),ret=num("#eln143Ret"),abs=num("#eln143Abs"),need=num("#eln143Need"),out=$("#eln143Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — circuit leak and airway narrowing can still change arrival.":"EXPIRATORY-LIMB-NEBULISER WARNING: too little cargo arrives in this model, so limb position, exhalation flow, humidification, particle size and deposition need audit before raising the dose.";
  lastB={kind:"expiratory-limb-nebuliser-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,lungDepositedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic expiratory limb nebuliser delivery model. Real delivery depends on limb position, exhalation flow, humidification, particle size, gas flow, deposition, airway state and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#eln143Export").onclick=function(){if(!lastB){$("#eln143Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-expiratory-limb-nebuliser-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Shoulder internal-rotation reserve checker in Ageing */
var c143f=[["sir143Now","Current shoulder internal-rotation cm",40],["sir143Floor","Low threshold cm",15],["sir143Loss","Centimetres lost per year",0.83]];
if(block("ageing","sir143","<h3>Shoulder internal-rotation reserve checker — forearm turning inward measured at the shoulder</h3>"+
 '<p class="note">Teaching model, no dataset claimed: shoulder internal-rotation centimetres above a low threshold are inward forearm-turn reserve; shoulder stiffness or fear usually shortens the turn first.</p>'+
 fields(c143f)+'<p><button class="btn gold" id="sir143Run" type="button">Check shoulder internal-rotation reserve</button> <button class="btn ghost" id="sir143Export" type="button">Export shoulder internal-rotation check</button></p><div id="sir143Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#sir143Run").onclick=function(){
  var now=num("#sir143Now"),wall=num("#sir143Floor"),loss=num("#sir143Loss"),out=$("#sir143Out");
  if(![now,wall,loss].every(isFinite)||now<=0||wall>=now||loss<=0){out.textContent="Enter current shoulder internal-rotation cm above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-wall)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, shoulder internal rotation reaches the chosen low threshold within a planning horizon, so shoulder, capsule and balance drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend shoulder reserve separately.";
  lastC={kind:"shoulder-internal-rotation-reserve-check",at:new Date().toISOString(),currentCm:now,thresholdCm:wall,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching shoulder internal-rotation reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Shoulder internal rotation "+now.toFixed(0)+" to "+wall.toFixed(0)+" at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#sir143Export").onclick=function(){if(!lastC){$("#sir143Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-shoulder-internal-rotation-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
