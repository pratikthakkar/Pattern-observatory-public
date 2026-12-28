"use strict";
/* Loop 82: Glasgow prognostic score, sublingual delivery, tendon elasticity reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Glasgow prognostic checker in Evidence */
var a82f=[["gps82Crp","CRP mg/L",25],["gps82Alb","Albumin g/L",32]];
if(block("evidence","gps82","<h3>Glasgow prognostic checker — fire alarm plus supply store</h3>"+
 '<p class="note">Teaching model: CRP is a fire alarm for inflammation and albumin reflects supply stores. One point each when alarm is high or stores are low.</p>'+
 fields(a82f)+'<p><button class="btn gold" id="gps82Run" type="button">Check score</button> <button class="btn ghost" id="gps82Export" type="button">Export score check</button></p><div id="gps82Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#gps82Run").onclick=function(){
  var crp=num("#gps82Crp"),alb=num("#gps82Alb"),out=$("#gps82Out");
  if(![crp,alb].every(isFinite)||crp<0||alb<=0){out.textContent="Enter CRP at least 0 and albumin above 0.";lastA=null;return;}
  var score=(crp>10?1:0)+(alb<35?1:0);
  var verdict=score===2?"GLASGOW SCORE WARNING: fire alarm high and supply stores low in this model, so inflammation, nutrition and disease burden need audit together.":score===1?"One signal is abnormal in this model — trend and cause matter more than one snapshot.":"Score sits at zero in this model — local tissue signals can still matter.";
  lastA={kind:"glasgow-prognostic-score-check",at:new Date().toISOString(),crpMgL:crp,albuminGL:alb,score:score,verdict:verdict,caveat:"Teaching Glasgow prognostic score model, not clinical classification. Real assessment needs current guideline rules, trend and clinician review. Research model only, no medical advice."};
  out.textContent="CRP "+crp.toFixed(1)+" mg/L and albumin "+alb.toFixed(1)+" g/L gives score "+score+" of 2. "+verdict;
 };
 $("#gps82Export").onclick=function(){if(!lastA){$("#gps82Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-glasgow-prognostic-score-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Sublingual delivery checker in Simulator */
var b82f=[["sub82Dose","Sublingual dose mg",5],["sub82Dis","Dissolved under tongue %",40],["sub82Abs","Absorbed before swallowing %",30],["sub82Need","Absorbed dose needed mg",1.5]];
if(block("simulator","sub82","<h3>Sublingual delivery checker — melt before the swallow</h3>"+
 '<p class="note">Synthetic model: cargo under the tongue must dissolve and cross the lining before saliva carries it to the stomach.</p>'+
 fields(b82f)+'<p><button class="btn gold" id="sub82Run" type="button">Check sublingual delivery</button> <button class="btn ghost" id="sub82Export" type="button">Export sublingual check</button></p><div id="sub82Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#sub82Run").onclick=function(){
  var dose=num("#sub82Dose"),dis=num("#sub82Dis"),abs=num("#sub82Abs"),need=num("#sub82Need"),out=$("#sub82Out");
  if(![dose,dis,abs,need].every(isFinite)||dose<=0||dis<=0||dis>100||abs<=0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and dissolved and absorbed shares above 0 and at most 100.";lastB=null;return;}
  var kept=dose*dis/100*abs/100, doseNeeded=need/(dis/100*abs/100);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — saliva flow and holding time can still change absorption.":"SUBLINGUAL WARNING: most cargo is swallowed in this model, so melt speed, lining contact and holding time need audit before raising dose.";
  lastB={kind:"sublingual-delivery-check",at:new Date().toISOString(),doseMg:dose,dissolvedPct:dis,absorbedPct:abs,absorbedMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic sublingual delivery model. Real delivery depends on formulation, saliva, anatomy and holding time. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(1)+" mg at "+dis.toFixed(0)+"% dissolved and "+abs.toFixed(0)+"% absorbed gives "+kept.toFixed(2)+" mg of "+need.toFixed(2)+" mg needed, sublingual dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#sub82Export").onclick=function(){if(!lastB){$("#sub82Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-sublingual-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Tendon elasticity reserve checker in Ageing */
var c82f=[["ten82Now","Current tendon stretch mm",12],["ten82Floor","Low reserve threshold mm",7],["ten82Loss","Stretch loss per year mm",0.17]];
if(block("ageing","ten82","<h3>Tendon elasticity reserve checker — springs stiffen</h3>"+
 '<p class="note">Teaching model, no dataset claimed: tendons are springs between muscle and bone. Treat stretch above a low threshold as spring reserve.</p>'+
 fields(c82f)+'<p><button class="btn gold" id="ten82Run" type="button">Check spring reserve</button> <button class="btn ghost" id="ten82Export" type="button">Export spring check</button></p><div id="ten82Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#ten82Run").onclick=function(){
  var now=num("#ten82Now"),floor=num("#ten82Floor"),loss=num("#ten82Loss"),out=$("#ten82Out");
  if(![now,floor,loss].every(isFinite)||now<=0||floor<0||floor>=now||loss<=0){out.textContent="Enter current stretch above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-floor)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, tendon springs reach the chosen low threshold within a planning horizon, so load progression and muscle support drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — sudden overload can still spend springs separately.";
  lastC={kind:"tendon-elasticity-reserve-check",at:new Date().toISOString(),currentMm:now,thresholdMm:floor,lossPerYearMm:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching tendon elasticity reserve model, no dataset claimed. Real assessment needs examination and imaging. Research model only, no medical advice."};
  out.textContent="Stretch "+now.toFixed(1)+" to "+floor.toFixed(1)+" mm at "+loss.toFixed(2)+" mm per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#ten82Export").onclick=function(){if(!lastC){$("#ten82Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-tendon-elasticity-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
