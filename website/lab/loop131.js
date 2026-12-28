"use strict";
/* Loop 131: osteocalcin-albumin ratio, pressure-triggered nebuliser delivery, cross-body reach reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Osteocalcin-albumin checker in Evidence */
var a131f=[["ost131Val","Osteocalcin ng/mL",32],["ost131Alb","Albumin g/L",32]];
if(block("evidence","ost131","<h3>Osteocalcin-albumin ratio checker — bone-builder signal over supply stores</h3>"+
 '<p class="note">Teaching model: osteocalcin is a bone-builder signal released by bone-forming cells; albumin is the supply store. Osteocalcin x10 over albumin is an arbitrary teaching scaling only, so a strong bone-turnover signal against thin stores raises the scaled ratio.</p>'+
 fields(a131f)+'<p><button class="btn gold" id="ost131Run" type="button">Check osteocalcin-albumin ratio</button> <button class="btn ghost" id="ost131Export" type="button">Export ratio check</button></p><div id="ost131Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#ost131Run").onclick=function(){
  var ua=num("#ost131Val"),alb=num("#ost131Alb"),out=$("#ost131Out");
  if(![ua,alb].every(isFinite)||ua<=0||alb<=0){out.textContent="Enter osteocalcin above 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua*10/alb;
  var verdict=ratio>=5?"OSTEOCALCIN-ALBUMIN WARNING: the bone-builder signal is strong against thin stores in this model, so bone turnover, vitamin D and K status, kidney function, assay method and albumin drivers need audit together.":"Scaled ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"osteocalcin-albumin-ratio-check",at:new Date().toISOString(),osteocalcinNgMl:ua,albuminGL:alb,scaledRatio:ratio,verdict:verdict,caveat:"Teaching osteocalcin-albumin scaled-ratio model with arbitrary x10 scaling, not clinical classification. Real assessment needs current guideline rules, assay standardisation, bone turnover context, vitamin status, kidney function, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="Osteocalcin "+ua.toFixed(0)+" x10 over albumin "+alb.toFixed(0)+" gives scaled ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#ost131Export").onclick=function(){if(!lastA){$("#ost131Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-osteocalcin-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Pressure-triggered nebuliser delivery checker in Simulator */
var b131f=[["pre131Dose","Dose prepared mg",20],["pre131Ret","Retained share percent",60],["pre131Abs","Lung-deposited share percent",30],["pre131Need","Delivered dose needed mg",10]];
if(block("simulator","pre131","<h3>Pressure-triggered nebuliser delivery checker — mist starts when airway pressure dips on inhalation</h3>"+
 '<p class="note">Synthetic model: mist starts only when airway pressure dips as inhalation begins, then cargo must deposit in the lungs. Retained and deposited shares multiply, so pressure threshold, sensor delay, particle size and deposition all matter. Research model only — never a dosing guide.</p>'+
 fields(b131f)+'<p><button class="btn gold" id="pre131Run" type="button">Check pressure-triggered nebuliser delivery</button> <button class="btn ghost" id="pre131Export" type="button">Export delivery check</button></p><div id="pre131Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#pre131Run").onclick=function(){
  var dose=num("#pre131Dose"),ret=num("#pre131Ret"),abs=num("#pre131Abs"),need=num("#pre131Need"),out=$("#pre131Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — pressure threshold, sensor delay and airway narrowing can still change arrival.":"PRESSURE-TRIGGERED-NEBULISER WARNING: too little cargo arrives in this model, so pressure threshold, sensor delay, particle size, mask seal and deposition need audit before raising the dose.";
  lastB={kind:"pressure-triggered-nebuliser-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,lungDepositedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic pressure-triggered nebuliser delivery model. Real delivery depends on pressure threshold, sensor delay, particle size, mask seal, deposition, airway state and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#pre131Export").onclick=function(){if(!lastB){$("#pre131Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-pressure-triggered-nebuliser-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Cross-body reach reserve checker in Ageing */
var c131f=[["cb131Now","Current cross-body reach cm",40],["cb131Floor","Low threshold cm",15],["cb131Loss","Centimetres lost per year",0.83]];
if(block("ageing","cb131","<h3>Cross-body reach reserve checker — reaching across the body to the opposite side without turning</h3>"+
 '<p class="note">Teaching model, no dataset claimed: cross-body reach centimetres above a low threshold are shoulder, trunk rotation and balance reserve; stiffness or fear usually shortens the reach first.</p>'+
 fields(c131f)+'<p><button class="btn gold" id="cb131Run" type="button">Check cross-body reach reserve</button> <button class="btn ghost" id="cb131Export" type="button">Export cross-body reach check</button></p><div id="cb131Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#cb131Run").onclick=function(){
  var now=num("#cb131Now"),wall=num("#cb131Floor"),loss=num("#cb131Loss"),out=$("#cb131Out");
  if(![now,wall,loss].every(isFinite)||now<=0||wall>=now||loss<=0){out.textContent="Enter current cross-body reach cm above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-wall)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, cross-body reach reaches the chosen low threshold within a planning horizon, so shoulder, trunk rotation and balance drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend reach reserve separately.";
  lastC={kind:"cross-body-reach-reserve-check",at:new Date().toISOString(),currentCm:now,thresholdCm:wall,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching cross-body reach reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Cross-body reach "+now.toFixed(0)+" to "+wall.toFixed(0)+" at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#cb131Export").onclick=function(){if(!lastC){$("#cb131Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-cross-body-reach-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
