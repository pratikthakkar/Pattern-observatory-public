"use strict";
/* Loop 103: troponin-albumin ratio, intraportal delivery, tandem-stand reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Troponin-albumin checker in Evidence */
var a103f=[["trop103Val","Troponin ng/L",320],["trop103Alb","Albumin g/L",32]];
if(block("evidence","trop103","<h3>Troponin-albumin ratio checker — heart-strain signal over supply stores</h3>"+
 '<p class="note">Teaching model: troponin leaks from strained heart muscle; albumin is the supply store. A loud heart signal against thin stores raises the ratio.</p>'+
 fields(a103f)+'<p><button class="btn gold" id="trop103Run" type="button">Check troponin-albumin ratio</button> <button class="btn ghost" id="trop103Export" type="button">Export ratio check</button></p><div id="trop103Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#trop103Run").onclick=function(){
  var ua=num("#trop103Val"),alb=num("#trop103Alb"),out=$("#trop103Out");
  if(![ua,alb].every(isFinite)||ua<0||alb<=0){out.textContent="Enter troponin at least 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua/alb;
  var verdict=ratio>=5?"TROPONIN-ALBUMIN WARNING: heart-strain signal is loud against thin stores in this model, so heart strain, kidney clearance and nutrition drivers need audit together.":"Ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"troponin-albumin-ratio-check",at:new Date().toISOString(),troponinNgL:ua,albuminGL:alb,ratio:ratio,verdict:verdict,caveat:"Teaching troponin-albumin ratio model, not clinical classification. Real assessment needs current guideline rules, assay, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="Troponin "+ua.toFixed(0)+" over albumin "+alb.toFixed(0)+" gives ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#trop103Export").onclick=function(){if(!lastA){$("#trop103Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-troponin-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Intraportal delivery checker in Simulator */
var b103f=[["ip103Dose","Dose prepared mg",20],["ip103Ret","Portal-reaching share percent",60],["ip103Abs","Liver-captured share percent",30],["ip103Need","Delivered dose needed mg",10]];
if(block("simulator","ip103","<h3>Intraportal delivery checker — through the liver gate vein</h3>"+
 '<p class="note">Synthetic model: cargo sent into the portal vein must reach the liver and be captured there before washout. Reaching and captured shares multiply, so both leaks matter. Research model only — never a dosing guide.</p>'+
 fields(b103f)+'<p><button class="btn gold" id="ip103Run" type="button">Check intraportal delivery</button> <button class="btn ghost" id="ip103Export" type="button">Export delivery check</button></p><div id="ip103Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#ip103Run").onclick=function(){
  var dose=num("#ip103Dose"),ret=num("#ip103Ret"),abs=num("#ip103Abs"),need=num("#ip103Need"),out=$("#ip103Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — flow, first-pass capture and washout can still change arrival.":"INTRAPORTAL WARNING: too little cargo arrives in this model, so portal reach, liver capture and washout need audit before raising the dose.";
  lastB={kind:"intraportal-delivery-check",at:new Date().toISOString(),doseMg:dose,portalReachingPercent:ret,liverCapturedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic intraportal delivery model. Real delivery depends on flow, first-pass capture, washout and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent reaching the portal vein and "+abs.toFixed(0)+" percent captured gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#ip103Export").onclick=function(){if(!lastB){$("#ip103Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-intraportal-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Tandem-stand reserve checker in Ageing */
var c103f=[["tandem103Now","Current tandem-stand seconds",30],["tandem103Floor","Low threshold tandem-stand seconds",15],["tandem103Loss","Tandem-stand seconds lost per year",0.5]];
if(block("ageing","tandem103","<h3>Tandem-stand reserve checker — heel-to-toe without wobbling</h3>"+
 '<p class="note">Teaching model, no dataset claimed: tandem-stand seconds above a low threshold are balance, ankle strength, vision and independence reserve.</p>'+
 fields(c103f)+'<p><button class="btn gold" id="tandem103Run" type="button">Check tandem-stand reserve</button> <button class="btn ghost" id="tandem103Export" type="button">Export tandem-stand check</button></p><div id="tandem103Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#tandem103Run").onclick=function(){
  var now=num("#tandem103Now"),floor=num("#tandem103Floor"),loss=num("#tandem103Loss"),out=$("#tandem103Out");
  if(![now,floor,loss].every(isFinite)||now<=0||floor>=now||loss<=0){out.textContent="Enter current tandem-stand seconds above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-floor)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, tandem-stand seconds reach the chosen low threshold within a planning horizon, so balance, ankle, vision and nerve drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend tandem-stand reserve separately.";
  lastC={kind:"tandem-stand-reserve-check",at:new Date().toISOString(),currentTandemStandSeconds:now,thresholdTandemStandSeconds:floor,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching tandem-stand reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Tandem-stand seconds "+now.toFixed(0)+" to "+floor.toFixed(0)+" at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#tandem103Export").onclick=function(){if(!lastC){$("#tandem103Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-tandem-stand-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
