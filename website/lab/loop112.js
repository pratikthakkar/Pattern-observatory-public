"use strict";
/* Loop 112: apolipoprotein B-albumin ratio, gingival-gel delivery, sit-and-reach reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 LDL-albumin checker in Evidence */
var a112f=[["apob112Val","Apolipoprotein B mg/dL",320],["apob112Alb","Albumin g/L",32]];
if(block("evidence","apob112","<h3>Apolipoprotein B-albumin ratio checker — artery-particle count over supply stores</h3>"+
 '<p class="note">Teaching model: apolipoprotein B counts artery-entering particles, one tag per particle; albumin is the supply store. Many particles against thin stores raises the ratio (apolipoprotein B over albumin).</p>'+
 fields(a112f)+'<p><button class="btn gold" id="apob112Run" type="button">Check apolipoprotein B-albumin ratio</button> <button class="btn ghost" id="apob112Export" type="button">Export ratio check</button></p><div id="apob112Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#apob112Run").onclick=function(){
  var ua=num("#apob112Val"),alb=num("#apob112Alb"),out=$("#apob112Out");
  if(![ua,alb].every(isFinite)||ua<0||alb<=0){out.textContent="Enter apolipoprotein B at least 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua/alb;
  var verdict=ratio>=5?"APOLIPOPROTEIN-B-ALBUMIN WARNING: artery-particle count is heavy against thin stores in this model, so diet, thyroid, kidney and nutrition drivers need audit together.":"Ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"apolipoprotein-b-albumin-ratio-check",at:new Date().toISOString(),apolipoproteinBMgDl:ua,albuminGL:alb,ratio:ratio,verdict:verdict,caveat:"Teaching apolipoprotein B-albumin ratio model, not clinical classification. Real assessment needs current guideline rules, assay, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="Apolipoprotein B "+ua.toFixed(0)+" over albumin "+alb.toFixed(0)+" gives ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#apob112Export").onclick=function(){if(!lastA){$("#apob112Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-apolipoprotein-b-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Oral-rinse delivery checker in Simulator */
var b112f=[["ging112Dose","Dose prepared mg",20],["ging112Ret","Retained share percent",60],["ging112Abs","Lining-absorbed share percent",30],["ging112Need","Delivered dose needed mg",10]];
if(block("simulator","ging112","<h3>Gingival-gel delivery checker — coating the gum margin</h3>"+
 '<p class="note">Synthetic model: a gel must coat the gum margin, stay in the crevice and cross the gum lining before saliva washes it away. Retained and absorbed shares multiply, so both leaks matter. Research model only — never a dosing guide.</p>'+
 fields(b112f)+'<p><button class="btn gold" id="ging112Run" type="button">Check gingival-gel delivery</button> <button class="btn ghost" id="ging112Export" type="button">Export delivery check</button></p><div id="ging112Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#ging112Run").onclick=function(){
  var dose=num("#ging112Dose"),ret=num("#ging112Ret"),abs=num("#ging112Abs"),need=num("#ging112Need"),out=$("#ging112Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — placement, washout and capture can still change arrival.":"GINGIVAL-GEL WARNING: too little cargo arrives in this model, so coating, retention and gum absorption need audit before raising the dose.";
  lastB={kind:"gingival-gel-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,liningAbsorbedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic gingival-gel delivery model. Real delivery depends on coating, retention, gum absorption, saliva washout, crevice depth and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#ging112Export").onclick=function(){if(!lastB){$("#ging112Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-gingival-gel-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Back-scratch reserve checker in Ageing */
var c112f=[["reach112Now","Current sit-and-reach cm",25],["reach112Floor","Low threshold sit-and-reach cm",10],["reach112Loss","Sit-and-reach cm lost per year",0.5]];
if(block("ageing","reach112","<h3>Sit-and-reach reserve checker — keeping hip and back bend for daily life</h3>"+
 '<p class="note">Teaching model, no dataset claimed: reach centimetres above a low threshold are hip, hamstring, back and independence reserve.</p>'+
 fields(c112f)+'<p><button class="btn gold" id="reach112Run" type="button">Check sit-and-reach reserve</button> <button class="btn ghost" id="reach112Export" type="button">Export reach check</button></p><div id="reach112Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#reach112Run").onclick=function(){
  var now=num("#reach112Now"),floor=num("#reach112Floor"),loss=num("#reach112Loss"),out=$("#reach112Out");
  if(![now,floor,loss].every(isFinite)||now<=0||floor>=now||loss<=0){out.textContent="Enter current reach cm above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-floor)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, reach reaches the chosen low threshold within a planning horizon, so hip, hamstring and back drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend reach reserve separately.";
  lastC={kind:"sit-and-reach-reserve-check",at:new Date().toISOString(),currentReachCm:now,thresholdReachCm:floor,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching sit-and-reach reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Sit-and-reach "+now.toFixed(0)+" to "+floor.toFixed(0)+" cm at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#reach112Export").onclick=function(){if(!lastC){$("#reach112Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-sit-and-reach-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
