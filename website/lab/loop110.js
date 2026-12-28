"use strict";
/* Loop 110: cholesterol-albumin ratio, ear-drop delivery, six-minute walk reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Cholesterol-albumin checker in Evidence */
var a110f=[["chol110Val","Cholesterol mg/dL",320],["chol110Alb","Albumin g/L",32]];
if(block("evidence","chol110","<h3>Cholesterol-albumin ratio checker — artery cargo over supply stores</h3>"+
 '<p class="note">Teaching model: cholesterol is cargo travelling to artery walls; albumin is the supply store. Heavy cargo against thin stores raises the ratio (cholesterol over albumin).</p>'+
 fields(a110f)+'<p><button class="btn gold" id="chol110Run" type="button">Check cholesterol-albumin ratio</button> <button class="btn ghost" id="chol110Export" type="button">Export ratio check</button></p><div id="chol110Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#chol110Run").onclick=function(){
  var ua=num("#chol110Val"),alb=num("#chol110Alb"),out=$("#chol110Out");
  if(![ua,alb].every(isFinite)||ua<0||alb<=0){out.textContent="Enter cholesterol at least 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua/alb;
  var verdict=ratio>=5?"CHOLESTEROL-ALBUMIN WARNING: artery cargo is heavy against thin stores in this model, so diet, thyroid, kidney and nutrition drivers need audit together.":"Ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"cholesterol-albumin-ratio-check",at:new Date().toISOString(),cholesterolMgDl:ua,albuminGL:alb,ratio:ratio,verdict:verdict,caveat:"Teaching cholesterol-albumin ratio model, not clinical classification. Real assessment needs current guideline rules, assay, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="Cholesterol "+ua.toFixed(0)+" over albumin "+alb.toFixed(0)+" gives ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#chol110Export").onclick=function(){if(!lastA){$("#chol110Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-cholesterol-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Ear-drop delivery checker in Simulator */
var b110f=[["ear110Dose","Dose prepared mg",20],["ear110Ret","Retained share percent",60],["ear110Abs","Wall-absorbed share percent",30],["ear110Need","Delivered dose needed mg",10]];
if(block("simulator","ear110","<h3>Ear-drop delivery checker — coating the ear canal</h3>"+
 '<p class="note">Synthetic model: a drop must coat the ear canal, stay in place and cross the canal skin before draining out. Retained and absorbed shares multiply, so both leaks matter. Research model only — never a dosing guide.</p>'+
 fields(b110f)+'<p><button class="btn gold" id="ear110Run" type="button">Check ear-drop delivery</button> <button class="btn ghost" id="ear110Export" type="button">Export delivery check</button></p><div id="ear110Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#ear110Run").onclick=function(){
  var dose=num("#ear110Dose"),ret=num("#ear110Ret"),abs=num("#ear110Abs"),need=num("#ear110Need"),out=$("#ear110Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — placement, washout and capture can still change arrival.":"EAR-DROP WARNING: too little cargo arrives in this model, so coating, retention and canal absorption need audit before raising the dose.";
  lastB={kind:"ear-drop-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,wallAbsorbedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic ear-drop delivery model. Real delivery depends on coating, retention, canal absorption, wax, drainage and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#ear110Export").onclick=function(){if(!lastB){$("#ear110Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-ear-drop-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Six-minute walk reserve checker in Ageing */
var c110f=[["walk110Now","Current six-minute walk metres",600],["walk110Floor","Low threshold six-minute walk metres",400],["walk110Loss","Walk metres lost per year",6.67]];
if(block("ageing","walk110","<h3>Six-minute walk reserve checker — keeping walking endurance for daily life</h3>"+
 '<p class="note">Teaching model, no dataset claimed: walk metres above a low threshold are heart, lung, muscle and independence reserve.</p>'+
 fields(c110f)+'<p><button class="btn gold" id="walk110Run" type="button">Check six-minute walk reserve</button> <button class="btn ghost" id="walk110Export" type="button">Export walk check</button></p><div id="walk110Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#walk110Run").onclick=function(){
  var now=num("#walk110Now"),floor=num("#walk110Floor"),loss=num("#walk110Loss"),out=$("#walk110Out");
  if(![now,floor,loss].every(isFinite)||now<=0||floor>=now||loss<=0){out.textContent="Enter current walk metres above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-floor)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, walk distance reaches the chosen low threshold within a planning horizon, so heart, lung, muscle and joint drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend walking reserve separately.";
  lastC={kind:"six-minute-walk-reserve-check",at:new Date().toISOString(),currentWalkMetres:now,thresholdWalkMetres:floor,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching six-minute walk reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Six-minute walk "+now.toFixed(0)+" to "+floor.toFixed(0)+" metres at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#walk110Export").onclick=function(){if(!lastC){$("#walk110Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-six-minute-walk-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
