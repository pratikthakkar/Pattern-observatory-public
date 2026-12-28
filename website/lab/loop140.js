"use strict";
/* Loop 140: cathepsin K-albumin ratio, endotracheal nebuliser delivery, hip internal-rotation reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Cathepsin K-albumin checker in Evidence */
var a140f=[["ctk140Val","Cathepsin K ng/mL",32],["ctk140Alb","Albumin g/L",32]];
if(block("evidence","ctk140","<h3>Cathepsin K-albumin ratio checker — bone-cutting enzyme signal over supply stores</h3>"+
 '<p class="note">Teaching model: cathepsin K is the enzyme osteoclasts use to cut bone collagen; albumin is the supply store. Cathepsin K x10 over albumin is an arbitrary teaching scaling only, so a strong bone-cutting signal against thin stores raises the scaled ratio.</p>'+
 fields(a140f)+'<p><button class="btn gold" id="ctk140Run" type="button">Check cathepsin K-albumin ratio</button> <button class="btn ghost" id="ctk140Export" type="button">Export ratio check</button></p><div id="ctk140Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#ctk140Run").onclick=function(){
  var ua=num("#ctk140Val"),alb=num("#ctk140Alb"),out=$("#ctk140Out");
  if(![ua,alb].every(isFinite)||ua<=0||alb<=0){out.textContent="Enter cathepsin K above 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua*10/alb;
  var verdict=ratio>=5?"CATHEPSIN-K-ALBUMIN WARNING: the bone-cutting signal is strong against thin stores in this model, so bone resorption, inflammation, assay method and albumin drivers need audit together.":"Scaled ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"cathepsin-k-albumin-ratio-check",at:new Date().toISOString(),cathepsinKNgMl:ua,albuminGL:alb,scaledRatio:ratio,verdict:verdict,caveat:"Teaching cathepsin K-albumin scaled-ratio model with arbitrary x10 scaling, not clinical classification. Real assessment needs current guideline rules, assay standardisation, bone and kidney context, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="Cathepsin K "+ua.toFixed(0)+" x10 over albumin "+alb.toFixed(0)+" gives scaled ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#ctk140Export").onclick=function(){if(!lastA){$("#ctk140Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-cathepsin-k-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Endotracheal nebuliser delivery checker in Simulator */
var b140f=[["etn140Dose","Dose prepared mg",20],["etn140Ret","Retained share percent",60],["etn140Abs","Lung-deposited share percent",30],["etn140Need","Delivered dose needed mg",10]];
if(block("simulator","etn140","<h3>Endotracheal nebuliser delivery checker — mist enters through an endotracheal tube</h3>"+
 '<p class="note">Synthetic model: an endotracheal tube sits in the windpipe inside a ventilator circuit, so mist travels through the tube and then cargo must deposit in the lungs. Retained and deposited shares multiply, so tube position, circuit flow, humidification and deposition all matter. Research model only — never a dosing guide.</p>'+
 fields(b140f)+'<p><button class="btn gold" id="etn140Run" type="button">Check endotracheal nebuliser delivery</button> <button class="btn ghost" id="etn140Export" type="button">Export delivery check</button></p><div id="etn140Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#etn140Run").onclick=function(){
  var dose=num("#etn140Dose"),ret=num("#etn140Ret"),abs=num("#etn140Abs"),need=num("#etn140Need"),out=$("#etn140Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — circuit leak and airway narrowing can still change arrival.":"ENDOTRACHEAL-NEBULISER WARNING: too little cargo arrives in this model, so tube position, circuit flow, humidification, particle size and deposition need audit before raising the dose.";
  lastB={kind:"endotracheal-nebuliser-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,lungDepositedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic endotracheal nebuliser delivery model. Real delivery depends on tube position, circuit flow, humidification, particle size, gas flow, deposition, airway state and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#etn140Export").onclick=function(){if(!lastB){$("#etn140Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-endotracheal-nebuliser-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Hip internal-rotation reserve checker in Ageing */
var c140f=[["hir140Now","Current hip internal-rotation cm",40],["hir140Floor","Low threshold cm",15],["hir140Loss","Centimetres lost per year",0.83]];
if(block("ageing","hir140","<h3>Hip internal-rotation reserve checker — shin turning inward measured at the hip</h3>"+
 '<p class="note">Teaching model, no dataset claimed: hip internal-rotation centimetres above a low threshold are inward shin-turn reserve; hip stiffness or fear usually shortens the turn first.</p>'+
 fields(c140f)+'<p><button class="btn gold" id="hir140Run" type="button">Check hip internal-rotation reserve</button> <button class="btn ghost" id="hir140Export" type="button">Export hip internal-rotation check</button></p><div id="hir140Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#hir140Run").onclick=function(){
  var now=num("#hir140Now"),wall=num("#hir140Floor"),loss=num("#hir140Loss"),out=$("#hir140Out");
  if(![now,wall,loss].every(isFinite)||now<=0||wall>=now||loss<=0){out.textContent="Enter current hip internal-rotation cm above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-wall)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, hip internal rotation reaches the chosen low threshold within a planning horizon, so hip, capsule and balance drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend hip reserve separately.";
  lastC={kind:"hip-internal-rotation-reserve-check",at:new Date().toISOString(),currentCm:now,thresholdCm:wall,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching hip internal-rotation reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Hip internal rotation "+now.toFixed(0)+" to "+wall.toFixed(0)+" at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#hir140Export").onclick=function(){if(!lastC){$("#hir140Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-hip-internal-rotation-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
