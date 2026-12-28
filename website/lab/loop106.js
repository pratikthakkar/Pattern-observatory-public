"use strict";
/* Loop 106: lactate-albumin ratio, perineural delivery, dual-task walk reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Lactate-albumin checker in Evidence */
var a106f=[["lac106Val","Lactate mmol/L",3.2],["lac106Alb","Albumin g/L",32]];
if(block("evidence","lac106","<h3>Lactate-albumin ratio checker — oxygen-debt smoke over supply stores</h3>"+
 '<p class="note">Teaching model: lactate is smoke from cells short of oxygen or clearing waste slowly; albumin is the supply store. Thick smoke against thin stores raises the scaled ratio (lactate x100 over albumin).</p>'+
 fields(a106f)+'<p><button class="btn gold" id="lac106Run" type="button">Check lactate-albumin ratio</button> <button class="btn ghost" id="lac106Export" type="button">Export ratio check</button></p><div id="lac106Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#lac106Run").onclick=function(){
  var ua=num("#lac106Val"),alb=num("#lac106Alb"),out=$("#lac106Out");
  if(![ua,alb].every(isFinite)||ua<0||alb<=0){out.textContent="Enter lactate at least 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua*100/alb;
  var verdict=ratio>=5?"LACTATE-ALBUMIN WARNING: oxygen-debt smoke is thick against thin stores in this model, so perfusion, clearance and nutrition drivers need audit together.":"Ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"lactate-albumin-ratio-check",at:new Date().toISOString(),lactateMmolL:ua,albuminGL:alb,scaledRatio:ratio,verdict:verdict,caveat:"Teaching lactate-albumin ratio model, not clinical classification. Real assessment needs current guideline rules, assay, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="Lactate "+ua.toFixed(1)+" over albumin "+alb.toFixed(0)+" gives scaled ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#lac106Export").onclick=function(){if(!lastA){$("#lac106Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-lactate-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Perineural delivery checker in Simulator */
var b106f=[["pn106Dose","Dose prepared mg",20],["pn106Ret","Near-nerve-retained share percent",60],["pn106Abs","Nerve-captured share percent",30],["pn106Need","Delivered dose needed mg",10]];
if(block("simulator","pn106","<h3>Perineural delivery checker — beside the nerve cable</h3>"+
 '<p class="note">Synthetic model: cargo placed beside a nerve must stay near that cable and be captured by nerve tissue before washing away. Retained and captured shares multiply, so both leaks matter. Research model only — never a dosing guide.</p>'+
 fields(b106f)+'<p><button class="btn gold" id="pn106Run" type="button">Check perineural delivery</button> <button class="btn ghost" id="pn106Export" type="button">Export delivery check</button></p><div id="pn106Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#pn106Run").onclick=function(){
  var dose=num("#pn106Dose"),ret=num("#pn106Ret"),abs=num("#pn106Abs"),need=num("#pn106Need"),out=$("#pn106Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — placement, washout and capture can still change arrival.":"PERINEURAL WARNING: too little cargo arrives in this model, so near-nerve retention, nerve capture and washout need audit before raising the dose.";
  lastB={kind:"perineural-delivery-check",at:new Date().toISOString(),doseMg:dose,nearNerveRetainedPercent:ret,nerveCapturedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic perineural delivery model. Real delivery depends on placement, washout, capture and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained near the nerve and "+abs.toFixed(0)+" percent captured gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#pn106Export").onclick=function(){if(!lastB){$("#pn106Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-perineural-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Dual-task walk reserve checker in Ageing */
var c106f=[["dual106Now","Current dual-task walk speed m/s",1.2],["dual106Floor","Low threshold dual-task walk speed m/s",0.7],["dual106Loss","Dual-task walk speed lost per year m/s",0.017]];
if(block("ageing","dual106","<h3>Dual-task walk reserve checker — walking while thinking</h3>"+
 '<p class="note">Teaching model, no dataset claimed: dual-task walk speed above a low threshold is brain-body sharing, balance, attention and independence reserve.</p>'+
 fields(c106f)+'<p><button class="btn gold" id="dual106Run" type="button">Check dual-task walk reserve</button> <button class="btn ghost" id="dual106Export" type="button">Export dual-task walk check</button></p><div id="dual106Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#dual106Run").onclick=function(){
  var now=num("#dual106Now"),floor=num("#dual106Floor"),loss=num("#dual106Loss"),out=$("#dual106Out");
  if(![now,floor,loss].every(isFinite)||now<=0||floor>=now||loss<=0){out.textContent="Enter current dual-task walk speed above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-floor)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, dual-task walk speed reaches the chosen low threshold within a planning horizon, so attention, balance, leg and nerve drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend dual-task walk reserve separately.";
  lastC={kind:"dual-task-walk-reserve-check",at:new Date().toISOString(),currentDualTaskWalkSpeedMs:now,thresholdDualTaskWalkSpeedMs:floor,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching dual-task walk reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Dual-task walk speed "+now.toFixed(2)+" to "+floor.toFixed(2)+" m/s at "+loss.toFixed(3)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#dual106Export").onclick=function(){if(!lastC){$("#dual106Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-dual-task-walk-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
