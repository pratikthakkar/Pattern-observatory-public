"use strict";
/* Loop 164: tachysterol-albumin ratio, levitated-droplet nebuliser delivery, shoulder circumduction reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Tachysterol-albumin checker in Evidence */
var a164f=[["tac164Val","Tachysterol ng/mL",32],["tac164Alb","Albumin g/L",32]];
if(block("evidence","tac164","<h3>Tachysterol-albumin ratio checker — inactive photoproduct signal over supply stores</h3>"+
 '<p class="note">Teaching model: tachysterol is an inactive sunlight photoproduct of previtamin D3, so prolonged sun exposure can raise it while storage stays thin; albumin is the supply store. Tachysterol x10 over albumin is an arbitrary teaching scaling only, so a strong inactive-photoproduct signal against thin stores raises the scaled ratio.</p>'+
 fields(a164f)+'<p><button class="btn gold" id="tac164Run" type="button">Check tachysterol-albumin ratio</button> <button class="btn ghost" id="tac164Export" type="button">Export ratio check</button></p><div id="tac164Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#tac164Run").onclick=function(){
  var ua=num("#tac164Val"),alb=num("#tac164Alb"),out=$("#tac164Out");
  if(![ua,alb].every(isFinite)||ua<=0||alb<=0){out.textContent="Enter tachysterol above 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua*10/alb;
  var verdict=ratio>=5?"TACHYSTEROL-ALBUMIN WARNING: the inactive photoproduct signal is strong against thin stores in this model, so sun-exposure timing, skin pigmentation, total 25-hydroxyvitamin D, binding protein, calcium, PTH, liver and kidney function and albumin drivers need audit together.":"Scaled ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"tachysterol-albumin-ratio-check",at:new Date().toISOString(),tachysterolNgMl:ua,albuminGL:alb,scaledRatio:ratio,verdict:verdict,caveat:"Teaching tachysterol-albumin scaled-ratio model with arbitrary x10 scaling, not clinical classification. Real assessment needs current guideline rules, sun-exposure timing and skin pigmentation, total 25-hydroxyvitamin D, binding protein, calcium, PTH, liver and kidney function, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="Tachysterol "+ua.toFixed(0)+" x10 over albumin "+alb.toFixed(0)+" gives scaled ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#tac164Export").onclick=function(){if(!lastA){$("#tac164Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-tachysterol-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Levitated-droplet nebuliser delivery checker in Simulator */
var b164f=[["ldn164Dose","Dose prepared mg",20],["ldn164Ret","Retained share percent",60],["ldn164Abs","Lung-deposited share percent",30],["ldn164Need","Delivered dose needed mg",10]];
if(block("simulator","ldn164","<h3>Levitated-droplet nebuliser delivery checker — a levitated droplet sheds mist</h3>"+
 '<p class="note">Synthetic model: an acoustically levitated droplet sheds fine mist from its surface, so droplet wobble, evaporation and breathing pattern can waste mist before only the retained share deposits in the lungs. Retained and deposited shares multiply, so droplet size, timing and deposition all matter. Research model only — never a dosing guide.</p>'+
 fields(b164f)+'<p><button class="btn gold" id="ldn164Run" type="button">Check levitated-droplet nebuliser delivery</button> <button class="btn ghost" id="ldn164Export" type="button">Export delivery check</button></p><div id="ldn164Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#ldn164Run").onclick=function(){
  var dose=num("#ldn164Dose"),ret=num("#ldn164Ret"),abs=num("#ldn164Abs"),need=num("#ldn164Need"),out=$("#ldn164Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — droplet wobble and airway narrowing can still change arrival.":"LEVITATED-DROPLET-NEBULISER WARNING: too little cargo arrives in this model, so droplet stability, evaporation, droplet size and deposition need audit before raising the dose.";
  lastB={kind:"levitated-droplet-nebuliser-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,lungDepositedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic levitated-droplet nebuliser delivery model. Real delivery depends on droplet stability, evaporation, droplet size, breathing pattern, deposition, airway state and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#ldn164Export").onclick=function(){if(!lastB){$("#ldn164Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-levitated-droplet-nebuliser-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Shoulder circumduction reserve checker in Ageing */
var c164f=[["sci164Now","Current shoulder circumduction cm",40],["sci164Floor","Low threshold cm",15],["sci164Loss","Centimetres lost per year",0.83]];
if(block("ageing","sci164","<h3>Shoulder circumduction reserve checker — arm circling through its full arc measured at the shoulder</h3>"+
 '<p class="note">Teaching model, no dataset claimed: shoulder circumduction centimetres above a low threshold are arm-circling reserve; rotator-cuff weakness or shoulder-joint stiffness usually shortens the movement first.</p>'+
 fields(c164f)+'<p><button class="btn gold" id="sci164Run" type="button">Check shoulder circumduction reserve</button> <button class="btn ghost" id="sci164Export" type="button">Export shoulder circumduction check</button></p><div id="sci164Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#sci164Run").onclick=function(){
  var now=num("#sci164Now"),wall=num("#sci164Floor"),loss=num("#sci164Loss"),out=$("#sci164Out");
  if(![now,wall,loss].every(isFinite)||now<=0||wall>=now||loss<=0){out.textContent="Enter current shoulder circumduction cm above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-wall)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, shoulder circumduction reaches the chosen low threshold within a planning horizon, so rotator cuff, shoulder joint capsule and tendon drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend arm-circling reserve separately.";
  lastC={kind:"shoulder-circumduction-reserve-check",at:new Date().toISOString(),currentCm:now,thresholdCm:wall,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching shoulder circumduction reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Shoulder circumduction "+now.toFixed(0)+" to "+wall.toFixed(0)+" at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#sci164Export").onclick=function(){if(!lastC){$("#sci164Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-shoulder-circumduction-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
