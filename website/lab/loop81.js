"use strict";
/* Loop 81: monocyte-lymphocyte ratio, nasal delivery, disc-height reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Monocyte-to-lymphocyte checker in Evidence */
var a81f=[["mlr81Mono","Monocytes x10^9/L",0.9],["mlr81Lymph","Lymphocytes x10^9/L",1.5],["mlr81Cut","High ratio threshold",0.35]];
if(block("evidence","mlr81","<h3>Monocyte-to-lymphocyte checker — cleanup crews versus trained police</h3>"+
 '<p class="note">Teaching model: monocytes are cleanup crews that can become macrophages. When cleanup crews rise while trained police fall, chronic inflammation may be feeding the district.</p>'+
 fields(a81f)+'<p><button class="btn gold" id="mlr81Run" type="button">Check ratio</button> <button class="btn ghost" id="mlr81Export" type="button">Export ratio check</button></p><div id="mlr81Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#mlr81Run").onclick=function(){
  var mono=num("#mlr81Mono"),lymph=num("#mlr81Lymph"),cut=num("#mlr81Cut"),out=$("#mlr81Out");
  if(![mono,lymph,cut].every(isFinite)||mono<0||lymph<=0||cut<=0){out.textContent="Enter monocytes at least 0, lymphocytes above 0, and a ratio threshold above 0.";lastA=null;return;}
  var ratio=mono/lymph;
  var verdict=ratio>=cut?"MONOCYTE RATIO WARNING: cleanup crews dominate trained police in this model, so infection, tissue damage and tumour-driven inflammation need audit before calling the district calm.":"Ratio sits below the chosen high threshold in this model — tissue context can still matter more than ratio.";
  lastA={kind:"monocyte-lymphocyte-ratio-check",at:new Date().toISOString(),monocytes:mono,lymphocytes:lymph,ratio:ratio,threshold:cut,verdict:verdict,caveat:"Teaching monocyte-to-lymphocyte ratio model, not clinical classification. Real assessment needs current guideline rules, tissue context and clinician review. Research model only, no medical advice."};
  out.textContent="Monocytes "+mono.toFixed(2)+" divided by lymphocytes "+lymph.toFixed(2)+" gives ratio "+ratio.toFixed(2)+", threshold "+cut.toFixed(2)+". "+verdict;
 };
 $("#mlr81Export").onclick=function(){if(!lastA){$("#mlr81Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-monocyte-lymphocyte-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Nasal delivery checker in Simulator */
var b81f=[["nas81Dose","Nasal dose mg",2],["nas81Dep","Deposited on mucosa %",30],["nas81Ret","Retained before clearance %",20],["nas81Need","Retained dose needed mg",0.5]];
if(block("simulator","nas81","<h3>Nasal delivery checker — the nose sweeps its own doorstep</h3>"+
 '<p class="note">Synthetic model: spray must land on the lining and stay there. Mucus flow sweeps cargo away within minutes, so landing is not the same as staying.</p>'+
 fields(b81f)+'<p><button class="btn gold" id="nas81Run" type="button">Check nasal delivery</button> <button class="btn ghost" id="nas81Export" type="button">Export nasal check</button></p><div id="nas81Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#nas81Run").onclick=function(){
  var dose=num("#nas81Dose"),dep=num("#nas81Dep"),ret=num("#nas81Ret"),need=num("#nas81Need"),out=$("#nas81Out");
  if(![dose,dep,ret,need].every(isFinite)||dose<=0||dep<=0||dep>100||ret<=0||ret>100||need<=0){out.textContent="Enter dose and needed dose above 0, and deposited and retained shares above 0 and at most 100.";lastB=null;return;}
  var kept=dose*dep/100*ret/100, doseNeeded=need/(dep/100*ret/100);
  var verdict=kept>=need?"Spray can reach the needed level in this model — congestion and spray angle can still change where it lands.":"NASAL WARNING: the sweep removes most cargo in this model, so droplet size, spray angle and mucoadhesive staying power need audit before raising dose.";
  lastB={kind:"nasal-delivery-check",at:new Date().toISOString(),doseMg:dose,depositedPct:dep,retainedPct:ret,retainedMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic nasal delivery model. Real delivery depends on device, anatomy, congestion and formulation. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(1)+" mg at "+dep.toFixed(0)+"% deposited and "+ret.toFixed(0)+"% retained gives "+kept.toFixed(2)+" mg of "+need.toFixed(2)+" mg needed, nasal dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#nas81Export").onclick=function(){if(!lastB){$("#nas81Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-nasal-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Disc-height reserve checker in Ageing */
var c81f=[["dis81Now","Current disc height mm",10],["dis81Floor","Low reserve threshold mm",7],["dis81Loss","Height loss per year mm",0.1]];
if(block("ageing","dis81","<h3>Disc-height reserve checker — spine cushions thin</h3>"+
 '<p class="note">Teaching model, no dataset claimed: gel cushions between spine bones keep height and absorb load. Treat the gap above a low threshold as cushion reserve.</p>'+
 fields(c81f)+'<p><button class="btn gold" id="dis81Run" type="button">Check cushion reserve</button> <button class="btn ghost" id="dis81Export" type="button">Export cushion check</button></p><div id="dis81Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#dis81Run").onclick=function(){
  var now=num("#dis81Now"),floor=num("#dis81Floor"),loss=num("#dis81Loss"),out=$("#dis81Out");
  if(![now,floor,loss].every(isFinite)||now<=0||floor<0||floor>=now||loss<=0){out.textContent="Enter current height above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-floor)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, spine cushions reach the chosen low threshold within a planning horizon, so load, posture and muscle support drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury and heavy load can still spend cushions separately.";
  lastC={kind:"disc-height-reserve-check",at:new Date().toISOString(),currentMm:now,thresholdMm:floor,lossPerYearMm:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching disc-height reserve model, no dataset claimed. Real assessment needs examination and imaging. Research model only, no medical advice."};
  out.textContent="Height "+now.toFixed(1)+" to "+floor.toFixed(1)+" mm at "+loss.toFixed(2)+" mm per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#dis81Export").onclick=function(){if(!lastC){$("#dis81Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-disc-height-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
