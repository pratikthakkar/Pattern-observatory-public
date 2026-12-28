"use strict";
/* Loop 123: resistin-albumin ratio, vibrating-mesh nebuliser delivery, side-hop reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Resistin-albumin checker in Evidence */
var a123f=[["res123Val","Resistin ng/mL",32],["res123Alb","Albumin g/L",32]];
if(block("evidence","res123","<h3>Resistin-albumin ratio checker — inflammatory fat signal over supply stores</h3>"+
 '<p class="note">Teaching model: resistin is an inflammatory signal linked to fat tissue and immune cells; albumin is the supply store. Resistin x10 over albumin is an arbitrary teaching scaling only, so a loud inflammatory signal against thin stores raises the scaled ratio.</p>'+
 fields(a123f)+'<p><button class="btn gold" id="res123Run" type="button">Check resistin-albumin ratio</button> <button class="btn ghost" id="res123Export" type="button">Export ratio check</button></p><div id="res123Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#res123Run").onclick=function(){
  var ua=num("#res123Val"),alb=num("#res123Alb"),out=$("#res123Out");
  if(![ua,alb].every(isFinite)||ua<=0||alb<=0){out.textContent="Enter resistin above 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua*10/alb;
  var verdict=ratio>=5?"RESISTIN-ALBUMIN WARNING: the inflammatory fat signal is loud against thin stores in this model, so adiposity pattern, insulin sensitivity, infection, inflammation and albumin drivers need audit together.":"Scaled ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"resistin-albumin-ratio-check",at:new Date().toISOString(),resistinNgMl:ua,albuminGL:alb,scaledRatio:ratio,verdict:verdict,caveat:"Teaching resistin-albumin scaled-ratio model with arbitrary x10 scaling, not clinical classification. Real assessment needs current guideline rules, assay standardisation, adiposity and inflammatory confounders, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="Resistin "+ua.toFixed(0)+" x10 over albumin "+alb.toFixed(0)+" gives scaled ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#res123Export").onclick=function(){if(!lastA){$("#res123Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-resistin-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Vibrating-mesh nebuliser delivery checker in Simulator */
var b123f=[["vmn123Dose","Dose prepared mg",20],["vmn123Ret","Retained share percent",60],["vmn123Abs","Lung-deposited share percent",30],["vmn123Need","Delivered dose needed mg",10]];
if(block("simulator","vmn123","<h3>Vibrating-mesh nebuliser delivery checker — mesh vibrating liquid into fine mist</h3>"+
 '<p class="note">Synthetic model: a vibrating mesh pushes liquid through tiny holes as a fine mist, then cargo must deposit in the lungs. Retained and deposited shares multiply, so mesh clogging, breathing pattern and deposition all matter. Research model only — never a dosing guide.</p>'+
 fields(b123f)+'<p><button class="btn gold" id="vmn123Run" type="button">Check vibrating-mesh nebuliser delivery</button> <button class="btn ghost" id="vmn123Export" type="button">Export delivery check</button></p><div id="vmn123Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#vmn123Run").onclick=function(){
  var dose=num("#vmn123Dose"),ret=num("#vmn123Ret"),abs=num("#vmn123Abs"),need=num("#vmn123Need"),out=$("#vmn123Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — mesh state, breathing pattern and airway narrowing can still change arrival.":"VIBRATING-MESH-NEBULISER WARNING: too little cargo arrives in this model, so mesh clogging, residual volume, breathing pattern and deposition need audit before raising the dose.";
  lastB={kind:"vibrating-mesh-nebuliser-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,lungDepositedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic vibrating-mesh nebuliser delivery model. Real delivery depends on mesh state, residual volume, breathing pattern, deposition, airway state and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#vmn123Export").onclick=function(){if(!lastB){$("#vmn123Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-vibrating-mesh-nebuliser-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Side-hop reserve checker in Ageing */
var c123f=[["sh123Now","Current side hops in 30 seconds",40],["sh123Floor","Low threshold hops",15],["sh123Loss","Hops lost per year",0.83]];
if(block("ageing","sh123","<h3>Side-hop reserve checker — hopping sideways and landing steady</h3>"+
 '<p class="note">Teaching model, no dataset claimed: side hops above a low threshold are leg power, ankle spring, balance and landing reserve; pain or fear usually slows the hops first.</p>'+
 fields(c123f)+'<p><button class="btn gold" id="sh123Run" type="button">Check side-hop reserve</button> <button class="btn ghost" id="sh123Export" type="button">Export side-hop check</button></p><div id="sh123Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#sh123Run").onclick=function(){
  var now=num("#sh123Now"),wall=num("#sh123Floor"),loss=num("#sh123Loss"),out=$("#sh123Out");
  if(![now,wall,loss].every(isFinite)||now<=0||wall>=now||loss<=0){out.textContent="Enter current side hops above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-wall)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, side hopping reaches the chosen low threshold within a planning horizon, so leg power, ankle, balance and coordination drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend side-hop reserve separately.";
  lastC={kind:"side-hop-reserve-check",at:new Date().toISOString(),currentHops:now,thresholdHops:wall,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching side-hop reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Side hops "+now.toFixed(0)+" to "+wall.toFixed(0)+" at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#sh123Export").onclick=function(){if(!lastC){$("#sh123Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-side-hop-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
