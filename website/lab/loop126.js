"use strict";
/* Loop 126: apelin-albumin ratio, adaptive aerosol delivery, functional-reach reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Apelin-albumin checker in Evidence */
var a126f=[["ape126Val","Apelin ng/mL",32],["ape126Alb","Albumin g/L",32]];
if(block("evidence","ape126","<h3>Apelin-albumin ratio checker — fat-heart messenger signal over supply stores</h3>"+
 '<p class="note">Teaching model: apelin is a messenger linked to fat tissue, blood vessels and heart strain; albumin is the supply store. Apelin x10 over albumin is an arbitrary teaching scaling only, so a loud fat-heart messenger signal against thin stores raises the scaled ratio.</p>'+
 fields(a126f)+'<p><button class="btn gold" id="ape126Run" type="button">Check apelin-albumin ratio</button> <button class="btn ghost" id="ape126Export" type="button">Export ratio check</button></p><div id="ape126Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#ape126Run").onclick=function(){
  var ua=num("#ape126Val"),alb=num("#ape126Alb"),out=$("#ape126Out");
  if(![ua,alb].every(isFinite)||ua<=0||alb<=0){out.textContent="Enter apelin above 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua*10/alb;
  var verdict=ratio>=5?"APELIN-ALBUMIN WARNING: the fat-heart messenger signal is loud against thin stores in this model, so adiposity pattern, blood-vessel and heart strain, fluid state, inflammation and albumin drivers need audit together.":"Scaled ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"apelin-albumin-ratio-check",at:new Date().toISOString(),apelinNgMl:ua,albuminGL:alb,scaledRatio:ratio,verdict:verdict,caveat:"Teaching apelin-albumin scaled-ratio model with arbitrary x10 scaling, not clinical classification. Real assessment needs current guideline rules, assay standardisation, adiposity, cardiovascular and inflammatory confounders, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="Apelin "+ua.toFixed(0)+" x10 over albumin "+alb.toFixed(0)+" gives scaled ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#ape126Export").onclick=function(){if(!lastA){$("#ape126Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-apelin-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Adaptive aerosol delivery checker in Simulator */
var b126f=[["aa126Dose","Dose prepared mg",20],["aa126Ret","Retained share percent",60],["aa126Abs","Lung-deposited share percent",30],["aa126Need","Delivered dose needed mg",10]];
if(block("simulator","aa126","<h3>Adaptive aerosol delivery checker — breath-synchronised mist timing</h3>"+
 '<p class="note">Synthetic model: a smart nebuliser releases mist in step with inhalation, then cargo must deposit in the lungs. Retained and deposited shares multiply, so breath sensing, timing drift, particle size and deposition all matter. Research model only — never a dosing guide.</p>'+
 fields(b126f)+'<p><button class="btn gold" id="aa126Run" type="button">Check adaptive aerosol delivery</button> <button class="btn ghost" id="aa126Export" type="button">Export delivery check</button></p><div id="aa126Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#aa126Run").onclick=function(){
  var dose=num("#aa126Dose"),ret=num("#aa126Ret"),abs=num("#aa126Abs"),need=num("#aa126Need"),out=$("#aa126Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — breath sensing, timing drift and airway narrowing can still change arrival.":"ADAPTIVE-AEROSOL WARNING: too little cargo arrives in this model, so breath sensing, timing drift, particle size, residual volume and deposition need audit before raising the dose.";
  lastB={kind:"adaptive-aerosol-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,lungDepositedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic adaptive aerosol delivery model. Real delivery depends on breath sensing, timing drift, particle size, residual volume, deposition, airway state and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#aa126Export").onclick=function(){if(!lastB){$("#aa126Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-adaptive-aerosol-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Functional reach reserve checker in Ageing */
var c126f=[["fr126Now","Current functional reach cm",40],["fr126Floor","Low threshold cm",15],["fr126Loss","Centimetres lost per year",0.83]];
if(block("ageing","fr126","<h3>Functional-reach reserve checker — reaching forward without stepping</h3>"+
 '<p class="note">Teaching model, no dataset claimed: reach centimetres above a low threshold are ankle, hip, trunk and confidence reserve; pain or fear usually shortens the reach first.</p>'+
 fields(c126f)+'<p><button class="btn gold" id="fr126Run" type="button">Check functional-reach reserve</button> <button class="btn ghost" id="fr126Export" type="button">Export functional-reach check</button></p><div id="fr126Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#fr126Run").onclick=function(){
  var now=num("#fr126Now"),wall=num("#fr126Floor"),loss=num("#fr126Loss"),out=$("#fr126Out");
  if(![now,wall,loss].every(isFinite)||now<=0||wall>=now||loss<=0){out.textContent="Enter current functional reach cm above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-wall)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, functional reach reaches the chosen low threshold within a planning horizon, so ankle, hip, trunk and confidence drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend reach reserve separately.";
  lastC={kind:"functional-reach-reserve-check",at:new Date().toISOString(),currentSeconds:now,thresholdSeconds:wall,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching functional-reach reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Functional reach "+now.toFixed(0)+" to "+wall.toFixed(0)+" at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#fr126Export").onclick=function(){if(!lastC){$("#fr126Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-functional-reach-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
