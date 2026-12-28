"use strict";
/* Loop 104: BNP-albumin ratio, intracoronary delivery, eyes-closed stand reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 BNP-albumin checker in Evidence */
var a104f=[["bnp104Val","BNP pg/mL",320],["bnp104Alb","Albumin g/L",32]];
if(block("evidence","bnp104","<h3>BNP-albumin ratio checker — heart-stretch signal over supply stores</h3>"+
 '<p class="note">Teaching model: BNP rises when the heart wall is stretched; albumin is the supply store. A loud stretch signal against thin stores raises the ratio.</p>'+
 fields(a104f)+'<p><button class="btn gold" id="bnp104Run" type="button">Check BNP-albumin ratio</button> <button class="btn ghost" id="bnp104Export" type="button">Export ratio check</button></p><div id="bnp104Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#bnp104Run").onclick=function(){
  var ua=num("#bnp104Val"),alb=num("#bnp104Alb"),out=$("#bnp104Out");
  if(![ua,alb].every(isFinite)||ua<0||alb<=0){out.textContent="Enter BNP at least 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua/alb;
  var verdict=ratio>=5?"BNP-ALBUMIN WARNING: heart-stretch signal is loud against thin stores in this model, so heart stretch, kidney clearance and nutrition drivers need audit together.":"Ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"bnp-albumin-ratio-check",at:new Date().toISOString(),bnpPgMl:ua,albuminGL:alb,ratio:ratio,verdict:verdict,caveat:"Teaching BNP-albumin ratio model, not clinical classification. Real assessment needs current guideline rules, assay, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="BNP "+ua.toFixed(0)+" over albumin "+alb.toFixed(0)+" gives ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#bnp104Export").onclick=function(){if(!lastA){$("#bnp104Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-bnp-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Intracoronary delivery checker in Simulator */
var b104f=[["ic104Dose","Dose prepared mg",20],["ic104Ret","Coronary-reaching share percent",60],["ic104Abs","Heart-muscle-captured share percent",30],["ic104Need","Delivered dose needed mg",10]];
if(block("simulator","ic104","<h3>Intracoronary delivery checker — straight into the heart artery</h3>"+
 '<p class="note">Synthetic model: cargo sent into a coronary artery must reach heart muscle and be captured there before washout. Reaching and captured shares multiply, so both leaks matter. Research model only — never a dosing guide.</p>'+
 fields(b104f)+'<p><button class="btn gold" id="ic104Run" type="button">Check intracoronary delivery</button> <button class="btn ghost" id="ic104Export" type="button">Export delivery check</button></p><div id="ic104Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#ic104Run").onclick=function(){
  var dose=num("#ic104Dose"),ret=num("#ic104Ret"),abs=num("#ic104Abs"),need=num("#ic104Need"),out=$("#ic104Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — flow, first-pass capture and washout can still change arrival.":"INTRACORONARY WARNING: too little cargo arrives in this model, so coronary reach, heart-muscle capture and washout need audit before raising the dose.";
  lastB={kind:"intracoronary-delivery-check",at:new Date().toISOString(),doseMg:dose,coronaryReachingPercent:ret,heartMuscleCapturedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic intracoronary delivery model. Real delivery depends on flow, capture, washout and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent reaching the coronary artery and "+abs.toFixed(0)+" percent captured gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#ic104Export").onclick=function(){if(!lastB){$("#ic104Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-intracoronary-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Eyes-closed stand reserve checker in Ageing */
var c104f=[["eyes104Now","Current eyes-closed stand seconds",20],["eyes104Floor","Low threshold eyes-closed stand seconds",10],["eyes104Loss","Eyes-closed stand seconds lost per year",0.33]];
if(block("ageing","eyes104","<h3>Eyes-closed stand reserve checker — balance without the visual crutch</h3>"+
 '<p class="note">Teaching model, no dataset claimed: eyes-closed stand seconds above a low threshold are balance, ankle strength, inner-ear sense and independence reserve.</p>'+
 fields(c104f)+'<p><button class="btn gold" id="eyes104Run" type="button">Check eyes-closed stand reserve</button> <button class="btn ghost" id="eyes104Export" type="button">Export eyes-closed stand check</button></p><div id="eyes104Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#eyes104Run").onclick=function(){
  var now=num("#eyes104Now"),floor=num("#eyes104Floor"),loss=num("#eyes104Loss"),out=$("#eyes104Out");
  if(![now,floor,loss].every(isFinite)||now<=0||floor>=now||loss<=0){out.textContent="Enter current eyes-closed stand seconds above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-floor)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, eyes-closed stand seconds reach the chosen low threshold within a planning horizon, so balance, ankle, inner-ear and nerve drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend eyes-closed stand reserve separately.";
  lastC={kind:"eyes-closed-stand-reserve-check",at:new Date().toISOString(),currentEyesClosedStandSeconds:now,thresholdEyesClosedStandSeconds:floor,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching eyes-closed stand reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Eyes-closed stand seconds "+now.toFixed(0)+" to "+floor.toFixed(0)+" at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#eyes104Export").onclick=function(){if(!lastC){$("#eyes104Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-eyes-closed-stand-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
