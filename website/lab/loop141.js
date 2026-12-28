"use strict";
/* Loop 141: periostin-albumin ratio, ventilator Y-piece nebuliser delivery, hip external-rotation reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Periostin-albumin checker in Evidence */
var a141f=[["per141Val","Periostin ng/mL",32],["per141Alb","Albumin g/L",32]];
if(block("evidence","per141","<h3>Periostin-albumin ratio checker — bone-surface signal over supply stores</h3>"+
 '<p class="note">Teaching model: periostin is a protein linked to bone surface and periosteum activity; albumin is the supply store. Periostin x10 over albumin is an arbitrary teaching scaling only, so a strong bone-surface signal against thin stores raises the scaled ratio.</p>'+
 fields(a141f)+'<p><button class="btn gold" id="per141Run" type="button">Check periostin-albumin ratio</button> <button class="btn ghost" id="per141Export" type="button">Export ratio check</button></p><div id="per141Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#per141Run").onclick=function(){
  var ua=num("#per141Val"),alb=num("#per141Alb"),out=$("#per141Out");
  if(![ua,alb].every(isFinite)||ua<=0||alb<=0){out.textContent="Enter periostin above 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua*10/alb;
  var verdict=ratio>=5?"PERIOSTIN-ALBUMIN WARNING: the bone-surface signal is strong against thin stores in this model, so bone formation, inflammation, assay method and albumin drivers need audit together.":"Scaled ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"periostin-albumin-ratio-check",at:new Date().toISOString(),periostinNgMl:ua,albuminGL:alb,scaledRatio:ratio,verdict:verdict,caveat:"Teaching periostin-albumin scaled-ratio model with arbitrary x10 scaling, not clinical classification. Real assessment needs current guideline rules, assay standardisation, bone and kidney context, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="Periostin "+ua.toFixed(0)+" x10 over albumin "+alb.toFixed(0)+" gives scaled ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#per141Export").onclick=function(){if(!lastA){$("#per141Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-periostin-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Ventilator Y-piece nebuliser delivery checker in Simulator */
var b141f=[["ypn141Dose","Dose prepared mg",20],["ypn141Ret","Retained share percent",60],["ypn141Abs","Lung-deposited share percent",30],["ypn141Need","Delivered dose needed mg",10]];
if(block("simulator","ypn141","<h3>Ventilator Y-piece nebuliser delivery checker — mist joins at the ventilator Y-piece</h3>"+
 '<p class="note">Synthetic model: the Y-piece is where ventilator limbs meet near the airway, so mist joins the gas stream there and then cargo must deposit in the lungs. Retained and deposited shares multiply, so Y-piece position, circuit flow, humidification and deposition all matter. Research model only — never a dosing guide.</p>'+
 fields(b141f)+'<p><button class="btn gold" id="ypn141Run" type="button">Check ventilator Y-piece nebuliser delivery</button> <button class="btn ghost" id="ypn141Export" type="button">Export delivery check</button></p><div id="ypn141Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#ypn141Run").onclick=function(){
  var dose=num("#ypn141Dose"),ret=num("#ypn141Ret"),abs=num("#ypn141Abs"),need=num("#ypn141Need"),out=$("#ypn141Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — circuit leak and airway narrowing can still change arrival.":"VENTILATOR-Y-PIECE-NEBULISER WARNING: too little cargo arrives in this model, so Y-piece position, circuit flow, humidification, particle size and deposition need audit before raising the dose.";
  lastB={kind:"ventilator-y-piece-nebuliser-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,lungDepositedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic ventilator Y-piece nebuliser delivery model. Real delivery depends on Y-piece position, circuit flow, humidification, particle size, gas flow, deposition, airway state and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#ypn141Export").onclick=function(){if(!lastB){$("#ypn141Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-ventilator-y-piece-nebuliser-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Hip external-rotation reserve checker in Ageing */
var c141f=[["her141Now","Current hip external-rotation cm",40],["her141Floor","Low threshold cm",15],["her141Loss","Centimetres lost per year",0.83]];
if(block("ageing","her141","<h3>Hip external-rotation reserve checker — shin turning outward measured at the hip</h3>"+
 '<p class="note">Teaching model, no dataset claimed: hip external-rotation centimetres above a low threshold are outward shin-turn reserve; hip stiffness or fear usually shortens the turn first.</p>'+
 fields(c141f)+'<p><button class="btn gold" id="her141Run" type="button">Check hip external-rotation reserve</button> <button class="btn ghost" id="her141Export" type="button">Export hip external-rotation check</button></p><div id="her141Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#her141Run").onclick=function(){
  var now=num("#her141Now"),wall=num("#her141Floor"),loss=num("#her141Loss"),out=$("#her141Out");
  if(![now,wall,loss].every(isFinite)||now<=0||wall>=now||loss<=0){out.textContent="Enter current hip external-rotation cm above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-wall)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, hip external rotation reaches the chosen low threshold within a planning horizon, so hip, capsule and balance drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend hip reserve separately.";
  lastC={kind:"hip-external-rotation-reserve-check",at:new Date().toISOString(),currentCm:now,thresholdCm:wall,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching hip external-rotation reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Hip external rotation "+now.toFixed(0)+" to "+wall.toFixed(0)+" at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#her141Export").onclick=function(){if(!lastC){$("#her141Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-hip-external-rotation-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
