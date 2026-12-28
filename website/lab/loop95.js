"use strict";
/* Loop 95: creatinine-albumin ratio, pericardial delivery, forearm rotation reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Creatinine-albumin checker in Evidence */
var a95f=[["cre95Val","Creatinine micromol/L",180],["cre95Alb","Albumin g/L",32]];
if(block("evidence","cre95","<h3>Creatinine-albumin ratio checker — filter waste over supply stores</h3>"+
 '<p class="note">Teaching model: creatinine is muscle waste the kidney filter should clear; albumin is the supply store. Waste piling up against thin stores raises the ratio.</p>'+
 fields(a95f)+'<p><button class="btn gold" id="cre95Run" type="button">Check creatinine-albumin ratio</button> <button class="btn ghost" id="cre95Export" type="button">Export ratio check</button></p><div id="cre95Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#cre95Run").onclick=function(){
  var ua=num("#cre95Val"),alb=num("#cre95Alb"),out=$("#cre95Out");
  if(![ua,alb].every(isFinite)||ua<0||alb<=0){out.textContent="Enter creatinine at least 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua/alb;
  var verdict=ratio>=4?"CREATININE-ALBUMIN WARNING: filter waste is loud against thin stores in this model, so kidney, muscle, hydration and nutrition drivers need audit together.":"Ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"creatinine-albumin-ratio-check",at:new Date().toISOString(),creatinineMicromolL:ua,albuminGL:alb,ratio:ratio,verdict:verdict,caveat:"Teaching creatinine-albumin ratio model, not clinical classification. Real assessment needs current guideline rules, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="Creatinine "+ua.toFixed(0)+" over albumin "+alb.toFixed(0)+" gives ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#cre95Export").onclick=function(){if(!lastA){$("#cre95Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-creatinine-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Pericardial delivery checker in Simulator */
var b95f=[["per95Dose","Dose into pericardial sac mg",30],["per95Ret","Retained share percent",50],["per95Abs","Absorbed share percent",30],["per95Need","Delivered dose needed mg",10]];
if(block("simulator","per95","<h3>Pericardial delivery checker — bathing the heart sac</h3>"+
 '<p class="note">Synthetic model: cargo placed in the sac around the heart must stay there and then cross into target tissue. Retention and absorption multiply, so both leaks matter. Research model only — never a dosing guide.</p>'+
 fields(b95f)+'<p><button class="btn gold" id="per95Run" type="button">Check pericardial delivery</button> <button class="btn ghost" id="per95Export" type="button">Export delivery check</button></p><div id="per95Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#per95Run").onclick=function(){
  var dose=num("#per95Dose"),ret=num("#per95Ret"),abs=num("#per95Abs"),need=num("#per95Need"),out=$("#per95Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — drainage and uneven spread can still leave dry corners.":"PERICARDIAL WARNING: too little cargo arrives in this model, so retention, absorption and drainage need audit before raising the dose.";
  lastB={kind:"pericardial-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,absorbedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic pericardial delivery model. Real delivery depends on sac fluid, clearance, spread and tissue state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#per95Export").onclick=function(){if(!lastB){$("#per95Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-pericardial-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Forearm rotation reserve checker in Ageing */
var c95f=[["for95Now","Current forearm turn degrees",90],["for95Floor","Low threshold degrees",60],["for95Loss","Degrees lost per year",1]];
if(block("ageing","for95","<h3>Forearm rotation reserve checker — turning a key and a doorknob</h3>"+
 '<p class="note">Teaching model, no dataset claimed: degrees of forearm turn above a low threshold are key-turning, doorknob and jar-opening reserve.</p>'+
 fields(c95f)+'<p><button class="btn gold" id="for95Run" type="button">Check forearm reserve</button> <button class="btn ghost" id="for95Export" type="button">Export forearm check</button></p><div id="for95Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#for95Run").onclick=function(){
  var now=num("#for95Now"),floor=num("#for95Floor"),loss=num("#for95Loss"),out=$("#for95Out");
  if(![now,floor,loss].every(isFinite)||now<=0||floor>=now||loss<=0){out.textContent="Enter current degrees above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-floor)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, forearm turn reaches the chosen low threshold within a planning horizon, so stiffness, strength and pain drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend forearm turn separately.";
  lastC={kind:"forearm-rotation-reserve-check",at:new Date().toISOString(),currentDegrees:now,thresholdDegrees:floor,lossPerYearDegrees:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching forearm rotation reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Forearm turn "+now.toFixed(0)+" to "+floor.toFixed(0)+" degrees at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#for95Export").onclick=function(){if(!lastC){$("#for95Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-forearm-rotation-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
