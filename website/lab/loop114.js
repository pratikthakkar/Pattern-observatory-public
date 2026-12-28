"use strict";
/* Loop 114: homocysteine-albumin ratio, iontophoresis delivery, wall-sit reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Homocysteine-albumin checker in Evidence */
var a114f=[["hcy114Val","Homocysteine umol/L",32],["hcy114Alb","Albumin g/L",32]];
if(block("evidence","hcy114","<h3>Homocysteine-albumin ratio checker — vessel-irritant signal over supply stores</h3>"+
 '<p class="note">Teaching model: homocysteine is a vessel-irritant by-product; albumin is the supply store. Heavy irritant signal against thin stores raises the scaled ratio (homocysteine times 10 over albumin).</p>'+
 fields(a114f)+'<p><button class="btn gold" id="hcy114Run" type="button">Check homocysteine-albumin ratio</button> <button class="btn ghost" id="hcy114Export" type="button">Export ratio check</button></p><div id="hcy114Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#hcy114Run").onclick=function(){
  var ua=num("#hcy114Val"),alb=num("#hcy114Alb"),out=$("#hcy114Out");
  if(![ua,alb].every(isFinite)||ua<0||alb<=0){out.textContent="Enter homocysteine at least 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua*10/alb;
  var verdict=ratio>=5?"HOMOCYSTEINE-ALBUMIN WARNING: vessel-irritant signal is heavy against thin stores in this model, so B-vitamin, kidney, thyroid and nutrition drivers need audit together.":"Ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"homocysteine-albumin-ratio-check",at:new Date().toISOString(),homocysteineUmolL:ua,albuminGL:alb,ratio:ratio,verdict:verdict,caveat:"Teaching homocysteine-albumin ratio model, not clinical classification. Real assessment needs current guideline rules, assay, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="Homocysteine "+ua.toFixed(0)+" over albumin "+alb.toFixed(0)+" gives ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#hcy114Export").onclick=function(){if(!lastA){$("#hcy114Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-homocysteine-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Iontophoresis delivery checker in Simulator */
var b114f=[["ionto114Dose","Dose prepared mg",20],["ionto114Ret","Retained share percent",60],["ionto114Abs","Skin-crossed share percent",30],["ionto114Need","Delivered dose needed mg",10]];
if(block("simulator","ionto114","<h3>Iontophoresis delivery checker — pushing charged cargo through skin</h3>"+
 '<p class="note">Synthetic model: a gentle current must keep charged cargo at the skin and push it across before it spreads or is cleared. Retained and absorbed shares multiply, so both leaks matter. Research model only — never a dosing guide.</p>'+
 fields(b114f)+'<p><button class="btn gold" id="ionto114Run" type="button">Check iontophoresis delivery</button> <button class="btn ghost" id="ionto114Export" type="button">Export delivery check</button></p><div id="ionto114Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#ionto114Run").onclick=function(){
  var dose=num("#ionto114Dose"),ret=num("#ionto114Ret"),abs=num("#ionto114Abs"),need=num("#ionto114Need"),out=$("#ionto114Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — placement, washout and capture can still change arrival.":"IONTOPHORESIS WARNING: too little cargo arrives in this model, so contact, charge, retention and skin crossing need audit before raising the dose.";
  lastB={kind:"iontophoresis-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,skinCrossedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic iontophoresis delivery model. Real delivery depends on contact, current, charge, retention, skin crossing, skin state and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#ionto114Export").onclick=function(){if(!lastB){$("#ionto114Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-iontophoresis-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Wall-sit reserve checker in Ageing */
var c114f=[["wall114Now","Current wall-sit seconds",90],["wall114Floor","Low threshold wall-sit seconds",40],["wall114Loss","Wall-sit seconds lost per year",1.67]];
if(block("ageing","wall114","<h3>Wall-sit reserve checker — holding leg strength against the wall</h3>"+
 '<p class="note">Teaching model, no dataset claimed: wall-sit seconds above a low threshold are leg, hip, trunk and independence reserve.</p>'+
 fields(c114f)+'<p><button class="btn gold" id="wall114Run" type="button">Check wall-sit reserve</button> <button class="btn ghost" id="wall114Export" type="button">Export wall-sit check</button></p><div id="wall114Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#wall114Run").onclick=function(){
  var now=num("#wall114Now"),wall=num("#wall114Floor"),loss=num("#wall114Loss"),out=$("#wall114Out");
  if(![now,wall,loss].every(isFinite)||now<=0||wall>=now||loss<=0){out.textContent="Enter current wall-sit seconds above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-wall)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, wall-sit ability reaches the chosen low threshold within a planning horizon, so leg, hip and trunk drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend wall-sit reserve separately.";
  lastC={kind:"wall-sit-reserve-check",at:new Date().toISOString(),currentWallSitSeconds:now,thresholdWallSitSeconds:wall,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching wall-sit reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Wall-sit "+now.toFixed(0)+" to "+wall.toFixed(0)+" seconds at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#wall114Export").onclick=function(){if(!lastC){$("#wall114Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-wall-sit-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
