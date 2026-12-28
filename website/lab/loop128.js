"use strict";
/* Loop 128: FGF21-albumin ratio, constant-output nebuliser delivery, overhead-reach reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 FGF21-albumin checker in Evidence */
var a128f=[["fgf128Val","FGF21 pg/mL",32],["fgf128Alb","Albumin g/L",32]];
if(block("evidence","fgf128","<h3>FGF21-albumin ratio checker — metabolic stress signal over supply stores</h3>"+
 '<p class="note">Teaching model: FGF21 is a stress signal released by liver and other tissues; albumin is the supply store. FGF21 x10 over albumin is an arbitrary teaching scaling only, so a loud metabolic stress signal against thin stores raises the scaled ratio.</p>'+
 fields(a128f)+'<p><button class="btn gold" id="fgf128Run" type="button">Check fgf21-albumin ratio</button> <button class="btn ghost" id="fgf128Export" type="button">Export ratio check</button></p><div id="fgf128Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#fgf128Run").onclick=function(){
  var ua=num("#fgf128Val"),alb=num("#fgf128Alb"),out=$("#fgf128Out");
  if(![ua,alb].every(isFinite)||ua<=0||alb<=0){out.textContent="Enter FGF21 above 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua*10/alb;
  var verdict=ratio>=5?"FGF21-ALBUMIN WARNING: the metabolic stress signal is loud against thin stores in this model, so fasting, liver and kidney state, inflammation, assay method and albumin drivers need audit together.":"Scaled ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"fgf21-albumin-ratio-check",at:new Date().toISOString(),fgf21PgMl:ua,albuminGL:alb,scaledRatio:ratio,verdict:verdict,caveat:"Teaching fgf21-albumin scaled-ratio model with arbitrary x10 scaling, not clinical classification. Real assessment needs current guideline rules, assay standardisation, fasting state, liver/kidney and inflammatory confounders, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="FGF21 "+ua.toFixed(0)+" x10 over albumin "+alb.toFixed(0)+" gives scaled ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#fgf128Export").onclick=function(){if(!lastA){$("#fgf128Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-fgf21-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Constant-output nebuliser delivery checker in Simulator */
var b128f=[["con128Dose","Dose prepared mg",20],["con128Ret","Retained share percent",60],["con128Abs","Lung-deposited share percent",30],["con128Need","Delivered dose needed mg",10]];
if(block("simulator","con128","<h3>Constant-output nebuliser delivery checker — steady mist whether breathing in or out</h3>"+
 '<p class="note">Synthetic model: mist flows constantly through inhale and exhale, then cargo must deposit in the lungs. Retained and deposited shares multiply, so exhalation waste, flow rate, particle size and deposition all matter. Research model only — never a dosing guide.</p>'+
 fields(b128f)+'<p><button class="btn gold" id="con128Run" type="button">Check constant-output nebuliser delivery</button> <button class="btn ghost" id="con128Export" type="button">Export delivery check</button></p><div id="con128Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#con128Run").onclick=function(){
  var dose=num("#con128Dose"),ret=num("#con128Ret"),abs=num("#con128Abs"),need=num("#con128Need"),out=$("#con128Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — exhalation waste, flow rate and airway narrowing can still change arrival.":"CONSTANT-OUTPUT-NEBULISER WARNING: too little cargo arrives in this model, so exhalation waste, flow rate, particle size, residual volume and deposition need audit before raising the dose.";
  lastB={kind:"constant-output-nebuliser-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,lungDepositedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic constant-output nebuliser delivery model. Real delivery depends on exhalation waste, flow rate, particle size, residual volume, deposition, airway state and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#con128Export").onclick=function(){if(!lastB){$("#con128Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-constant-output-nebuliser-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Overhead reach reserve checker in Ageing */
var c128f=[["or128Now","Current overhead reach cm",40],["or128Floor","Low threshold cm",15],["or128Loss","Centimetres lost per year",0.83]];
if(block("ageing","or128","<h3>Overhead-reach reserve checker — reaching overhead without standing on tiptoe</h3>"+
 '<p class="note">Teaching model, no dataset claimed: overhead reach centimetres above a low threshold are shoulder, trunk and confidence reserve; pain or fear usually shortens the reach first.</p>'+
 fields(c128f)+'<p><button class="btn gold" id="or128Run" type="button">Check overhead-reach reserve</button> <button class="btn ghost" id="or128Export" type="button">Export overhead-reach check</button></p><div id="or128Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#or128Run").onclick=function(){
  var now=num("#or128Now"),wall=num("#or128Floor"),loss=num("#or128Loss"),out=$("#or128Out");
  if(![now,wall,loss].every(isFinite)||now<=0||wall>=now||loss<=0){out.textContent="Enter current overhead reach cm above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-wall)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, overhead reach reaches the chosen low threshold within a planning horizon, so shoulder, trunk and confidence drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend reach reserve separately.";
  lastC={kind:"overhead-reach-reserve-check",at:new Date().toISOString(),currentSeconds:now,thresholdSeconds:wall,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching overhead-reach reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Overhead reach "+now.toFixed(0)+" to "+wall.toFixed(0)+" at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#or128Export").onclick=function(){if(!lastC){$("#or128Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-overhead-reach-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
