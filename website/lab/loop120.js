"use strict";
/* Loop 120: leptin-albumin ratio, soft-mist inhaler delivery, single-leg hop reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Leptin-albumin checker in Evidence */
var a120f=[["lep120Val","Leptin ng/mL",32],["lep120Alb","Albumin g/L",32]];
if(block("evidence","lep120","<h3>Leptin-albumin ratio checker — fat-store fullness signal over supply stores</h3>"+
 '<p class="note">Teaching model: leptin is the fat tissue signal that stores are full; albumin is the supply store. A loud fullness signal against thin stores raises the scaled ratio (leptin times ten over albumin; scaling is arbitrary, for teaching only).</p>'+
 fields(a120f)+'<p><button class="btn gold" id="lep120Run" type="button">Check leptin-albumin ratio</button> <button class="btn ghost" id="lep120Export" type="button">Export ratio check</button></p><div id="lep120Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#lep120Run").onclick=function(){
  var ua=num("#lep120Val"),alb=num("#lep120Alb"),out=$("#lep120Out");
  if(![ua,alb].every(isFinite)||ua<0||alb<=0){out.textContent="Enter leptin at least 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua*10/alb;
  var verdict=ratio>=5?"LEPTIN-ALBUMIN WARNING: the fat-store fullness signal is loud against thin stores in this model, so adiposity, leptin resistance, inflammation and albumin drivers need audit together.":"Ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"leptin-albumin-ratio-check",at:new Date().toISOString(),leptinNgMl:ua,albuminGL:alb,scaledRatio:ratio,verdict:verdict,caveat:"Teaching leptin-albumin ratio model, not clinical classification. Real assessment needs current guideline rules, assay standardisation, body-composition confounders, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="Leptin "+ua.toFixed(1)+" ng/mL over albumin "+alb.toFixed(0)+" gives scaled ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#lep120Export").onclick=function(){if(!lastA){$("#lep120Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-leptin-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Soft-mist inhaler delivery checker in Simulator */
var b120f=[["smi120Dose","Dose prepared mg",20],["smi120Ret","Retained share percent",60],["smi120Abs","Lung-deposited share percent",30],["smi120Need","Delivered dose needed mg",10]];
if(block("simulator","smi120","<h3>Soft-mist inhaler delivery checker — slow mist carrying cargo into the airways</h3>"+
 '<p class="note">Synthetic model: a slow-moving mist must be inhaled steadily, stay airborne past the throat and deposit in the lungs. Retained and deposited shares multiply, so both leaks matter. Research model only — never a dosing guide.</p>'+
 fields(b120f)+'<p><button class="btn gold" id="smi120Run" type="button">Check soft-mist inhaler delivery</button> <button class="btn ghost" id="smi120Export" type="button">Export delivery check</button></p><div id="smi120Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#smi120Run").onclick=function(){
  var dose=num("#smi120Dose"),ret=num("#smi120Ret"),abs=num("#smi120Abs"),need=num("#smi120Need"),out=$("#smi120Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — inhalation speed, breath-hold and airway narrowing can still change arrival.":"SOFT-MIST-INHALER WARNING: too little cargo arrives in this model, so inhalation speed, breath-hold, mist timing and deposition need audit before raising the dose.";
  lastB={kind:"soft-mist-inhaler-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,lungDepositedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic soft-mist inhaler delivery model. Real delivery depends on inhalation speed, breath-hold, mist timing, deposition, airway state and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#smi120Export").onclick=function(){if(!lastB){$("#smi120Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-soft-mist-inhaler-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Single-leg hop reserve checker in Ageing */
var c120f=[["hop120Now","Current single-leg hop distance cm",150],["hop120Floor","Low threshold cm",60],["hop120Loss","Hop distance lost per year cm",3.0]];
if(block("ageing","hop120","<h3>Single-leg hop reserve checker — springing and landing on one leg</h3>"+
 '<p class="note">Teaching model, no dataset claimed: hop distance above a low threshold is leg power, tendon spring and landing-control reserve; pain or fear usually shortens the hop first.</p>'+
 fields(c120f)+'<p><button class="btn gold" id="hop120Run" type="button">Check single-leg hop reserve</button> <button class="btn ghost" id="hop120Export" type="button">Export single-leg hop check</button></p><div id="hop120Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#hop120Run").onclick=function(){
  var now=num("#hop120Now"),wall=num("#hop120Floor"),loss=num("#hop120Loss"),out=$("#hop120Out");
  if(![now,wall,loss].every(isFinite)||now<=0||wall>=now||loss<=0){out.textContent="Enter current single-leg hop distance above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-wall)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, single-leg hopping reaches the chosen low threshold within a planning horizon, so leg power, tendon, joint and balance drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend single-leg hop reserve separately.";
  lastC={kind:"single-leg-hop-reserve-check",at:new Date().toISOString(),currentHopCm:now,thresholdHopCm:wall,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching single-leg hop reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Single-leg hop "+now.toFixed(0)+" to "+wall.toFixed(0)+" cm at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#hop120Export").onclick=function(){if(!lastC){$("#hop120Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-single-leg-hop-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
