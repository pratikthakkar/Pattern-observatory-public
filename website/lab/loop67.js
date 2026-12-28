"use strict";
/* Loop 67: macrophage polarisation, adjuvant depot release, tear-flow reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Macrophage polarisation checker in Evidence */
var a67f=[["mac67M2","M2-like macrophages counted",140],["mac67M1","M1-like macrophages counted",60],["mac67Cut","High M2 share threshold percent",50]];
if(block("evidence","mac67","<h3>Macrophage-polarisation checker — repair crews guarding the rogue district</h3>"+
 '<p class="note">Teaching model: macrophages can act like attack crews (M1-like) or repair crews (M2-like). A rogue district often recruits repair crews that calm the police and rebuild its streets, so the M2 share is the comparable signal.</p>'+
 fields(a67f)+'<p><button class="btn gold" id="mac67Run" type="button">Check repair-crew share</button> <button class="btn ghost" id="mac67Export" type="button">Export macrophage check</button></p><div id="mac67Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#mac67Run").onclick=function(){
  var m2=num("#mac67M2"),m1=num("#mac67M1"),cut=num("#mac67Cut"),out=$("#mac67Out");
  if(![m2,m1,cut].every(isFinite)||m2<0||m1<0||Math.floor(m2)!==m2||Math.floor(m1)!==m1||m2+m1<=0||cut<=0||cut>100){out.textContent="Enter whole macrophage counts at least 0 with a positive total, and a threshold percent above 0 and at most 100.";lastA=null;return;}
  var share=100*m2/(m2+m1);
  var verdict=share>=cut?"MACROPHAGE WARNING: repair crews dominate the counted macrophages in this model, so police calming and district rebuilding need audit together.":"M2 share sits below the chosen high threshold in this model — a quiet sample still cannot rule out repair-crew districts elsewhere.";
  lastA={kind:"macrophage-polarisation-check",at:new Date().toISOString(),m2LikeCounted:m2,m1LikeCounted:m1,m2SharePercent:share,thresholdPercent:cut,verdict:verdict,caveat:"Teaching macrophage-polarisation model, not clinical classification. Real assessment needs current guideline rules, validated markers, spatial context and pathologist review. Research model only, no medical advice."};
  out.textContent="Counted "+m2.toFixed(0)+" M2-like and "+m1.toFixed(0)+" M1-like macrophages: M2 share "+share.toFixed(1)+"%, threshold "+cut.toFixed(1)+"%. "+verdict;
 };
 $("#mac67Export").onclick=function(){if(!lastA){$("#mac67Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-macrophage-polarisation-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Adjuvant depot release checker in Simulator */
var b67f=[["dep67Dose","Depot dose mg",100],["dep67Rate","Release percent of remaining per day",5],["dep67Days","Days in window",7],["dep67Needed","Released mg needed in window",50]];
if(block("simulator","dep67","<h3>Adjuvant-depot checker — a slow-release training camp</h3>"+
 '<p class="note">Synthetic model: a vaccine depot leaks its training signal slowly. Each day releases a share of what remains, so cumulative release inside the window — not the loaded dose — trains the police.</p>'+
 fields(b67f)+'<p><button class="btn gold" id="dep67Run" type="button">Check depot release</button> <button class="btn ghost" id="dep67Export" type="button">Export depot check</button></p><div id="dep67Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#dep67Run").onclick=function(){
  var dose=num("#dep67Dose"),rate=num("#dep67Rate"),days=num("#dep67Days"),needed=num("#dep67Needed"),out=$("#dep67Out");
  if(![dose,rate,days,needed].every(isFinite)||dose<=0||rate<0||rate>100||days<=0||needed<=0){out.textContent="Enter depot dose above 0, release percent from 0 to 100, and days and needed above 0.";lastB=null;return;}
  var released=dose*(1-Math.pow(1-rate/100,days));
  var share=100*released/needed;
  var verdict=released>=needed?"Depot release reaches the needed signal inside the window in this synthetic model — whether trained police find hidden rogue cells still needs separate audit.":"DEPOT WARNING: slow release delivers only part of the needed training signal inside the window in this model; loaded dose is not delivered dose.";
  lastB={kind:"adjuvant-depot-release-check",at:new Date().toISOString(),depotDoseMg:dose,releasePercentPerDay:rate,days:days,releasedMg:released,releasedNeededMg:needed,shareOfNeededPercent:share,verdict:verdict,caveat:"Synthetic adjuvant-depot release model. Real depots need measured release kinetics, local tolerability and immune-response data. Research model only, no medical advice."};
  out.textContent="Released "+released.toFixed(1)+" mg in "+days.toFixed(0)+" days, "+share.toFixed(1)+"% of "+needed.toFixed(1)+" mg needed. "+verdict;
 };
 $("#dep67Export").onclick=function(){if(!lastB){$("#dep67Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-adjuvant-depot-release-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Tear-flow reserve checker in Ageing */
var c67f=[["tear67Now","Current tear wetting mm in 5 minutes",12],["tear67Floor","Low tear-wetting threshold mm",5],["tear67Loss","Tear-wetting loss per year mm",0.25]];
if(block("ageing","tear67","<h3>Tear-flow reserve checker — the eye river runs thinner</h3>"+
 '<p class="note">Teaching model, no dataset claimed: tears are a small river washing the eye surface. Treat the gap above a low-flow threshold as river reserve.</p>'+
 fields(c67f)+'<p><button class="btn gold" id="tear67Run" type="button">Check river reserve</button> <button class="btn ghost" id="tear67Export" type="button">Export tear check</button></p><div id="tear67Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#tear67Run").onclick=function(){
  var now=num("#tear67Now"),floor=num("#tear67Floor"),loss=num("#tear67Loss"),out=$("#tear67Out");
  if(![now,floor,loss].every(isFinite)||now<=0||floor<0||floor>=now||loss<=0){out.textContent="Enter a current tear wetting above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-floor)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, the eye river reaches the chosen low-flow threshold within a planning horizon, so tear checks could flag platform change early.":"Reserve lasts many decades at this teaching loss rate — screens, wind and medicines can still dry the surface suddenly.";
  lastC={kind:"tear-flow-reserve-check",at:new Date().toISOString(),currentTearWettingMm:now,thresholdMm:floor,lossPerYearMm:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching tear-flow reserve model, no dataset claimed. Real assessment needs measured tear production, eye-surface examination and medicine context. Research model only, no medical advice."};
  out.textContent="Tear wetting "+now.toFixed(1)+" to "+floor.toFixed(1)+" mm at "+loss.toFixed(2)+" mm per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#tear67Export").onclick=function(){if(!lastC){$("#tear67Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-tear-flow-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
