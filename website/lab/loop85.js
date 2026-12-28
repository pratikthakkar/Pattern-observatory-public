"use strict";
/* Loop 85: CONUT score, buccal-film delivery, chair-stand reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 CONUT checker in Evidence */
var a85f=[["con85Alb","Albumin g/L",32],["con85Chol","Total cholesterol mg/dL",130],["con85Lym","Lymphocytes x10^9/L",1.0]];
if(block("evidence","con85","<h3>CONUT checker — three pantry shelves scored together</h3>"+
 '<p class="note">Teaching model: albumin stores, cholesterol fuel and lymphocyte police each add penalty points when their shelf looks thin. Higher total, thinner shelves.</p>'+
 fields(a85f)+'<p><button class="btn gold" id="con85Run" type="button">Check CONUT score</button> <button class="btn ghost" id="con85Export" type="button">Export CONUT check</button></p><div id="con85Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#con85Run").onclick=function(){
  var alb=num("#con85Alb"),chol=num("#con85Chol"),lym=num("#con85Lym"),out=$("#con85Out");
  if(![alb,chol,lym].every(isFinite)||alb<=0||chol<=0||lym<=0){out.textContent="Enter albumin, cholesterol and lymphocytes above 0.";lastA=null;return;}
  var pa=alb>=35?0:alb>=30?2:alb>=25?4:6;
  var pc=chol>=180?0:chol>=140?1:chol>=100?2:3;
  var pl=lym>=1.6?0:lym>=1.2?1:lym>=0.8?2:3;
  var score=pa+pc+pl;
  var verdict=score>=5?"CONUT WARNING: all three shelves look thin together in this model, so nutrition, inflammation and immune reserve need audit together.":"Score sits below the chosen warning threshold in this model — one score still cannot locate the cause.";
  lastA={kind:"conut-score-check",at:new Date().toISOString(),albuminGL:alb,cholesterolMgDl:chol,lymphocytes:lym,points:{albumin:pa,cholesterol:pc,lymphocytes:pl},score:score,verdict:verdict,caveat:"Teaching CONUT model, not clinical classification. Real assessment needs current guideline rules, trend and clinician review. Research model only, no medical advice."};
  out.textContent="Albumin "+pa+" points plus cholesterol "+pc+" plus lymphocytes "+pl+" gives score "+score+" of 12. "+verdict;
 };
 $("#con85Export").onclick=function(){if(!lastA){$("#con85Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-conut-score-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Buccal-film delivery checker in Simulator */
var b85f=[["buc85Dose","Film dose mg",5],["buc85Dis","Dissolved share %",60],["buc85Abs","Absorbed share %",40],["buc85Need","Delivered dose needed mg",2]];
if(block("simulator","buc85","<h3>Buccal-film delivery checker — the film must melt and cross</h3>"+
 '<p class="note">Synthetic model: a cheek film must first dissolve, then the cargo must cross the cheek wall before saliva sweeps it away. Dissolved share and absorbed share decide arrival.</p>'+
 fields(b85f)+'<p><button class="btn gold" id="buc85Run" type="button">Check film delivery</button> <button class="btn ghost" id="buc85Export" type="button">Export film check</button></p><div id="buc85Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#buc85Run").onclick=function(){
  var dose=num("#buc85Dose"),dis=num("#buc85Dis"),abs=num("#buc85Abs"),need=num("#buc85Need"),out=$("#buc85Out");
  if(![dose,dis,abs,need].every(isFinite)||dose<=0||dis<=0||dis>100||abs<=0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and dissolved and absorbed shares above 0 and at most 100.";lastB=null;return;}
  var kept=dose*dis/100*abs/100, doseNeeded=need/(dis/100*abs/100);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — saliva flow and film sticking can still change arrival.":"BUCCAL WARNING: incomplete melting plus the cheek wall deliver too little in this model, so film sticking, dissolution and absorption need audit before raising dose.";
  lastB={kind:"buccal-film-delivery-check",at:new Date().toISOString(),doseMg:dose,dissolvedPct:dis,absorbedPct:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic buccal-film delivery model. Real delivery depends on formulation, saliva flow, mucosa and placement. Research model only, no medical advice."};
  out.textContent="Film "+dose.toFixed(2)+" mg at "+dis.toFixed(0)+"% dissolved and "+abs.toFixed(0)+"% absorbed gives "+kept.toFixed(2)+" mg of "+need.toFixed(2)+" mg needed, film dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#buc85Export").onclick=function(){if(!lastB){$("#buc85Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-buccal-film-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Chair-stand reserve checker in Ageing */
var c85f=[["chr85Now","Current chair stands in 30 seconds",18],["chr85Floor","Low reserve threshold stands",8],["chr85Loss","Stands lost per year",0.33]];
if(block("ageing","chr85","<h3>Chair-stand reserve checker — rising without hands</h3>"+
 '<p class="note">Teaching model, no dataset claimed: repeated chair stands test leg power like rising from a low seat without hands. Treat stands above a low threshold as leg-power reserve.</p>'+
 fields(c85f)+'<p><button class="btn gold" id="chr85Run" type="button">Check leg-power reserve</button> <button class="btn ghost" id="chr85Export" type="button">Export leg-power check</button></p><div id="chr85Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#chr85Run").onclick=function(){
  var now=num("#chr85Now"),floor=num("#chr85Floor"),loss=num("#chr85Loss"),out=$("#chr85Out");
  if(![now,floor,loss].every(isFinite)||now<=0||floor<0||floor>=now||loss<=0){out.textContent="Enter current stands above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-floor)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, leg power reaches the chosen low threshold within a planning horizon, so strength, balance and joint drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — acute illness can still spend leg power separately.";
  lastC={kind:"chair-stand-reserve-check",at:new Date().toISOString(),currentStands:now,thresholdStands:floor,lossPerYearStands:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching chair-stand reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Stands "+now.toFixed(0)+" to "+floor.toFixed(0)+" at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#chr85Export").onclick=function(){if(!lastC){$("#chr85Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-chair-stand-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
