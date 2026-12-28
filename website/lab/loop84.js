"use strict";
/* Loop 84: prognostic nutritional index, eye-drop delivery, inspiratory-muscle reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Prognostic nutritional index checker in Evidence */
var a84f=[["pni84Alb","Albumin g/L",32],["pni84Lym","Lymphocytes x10^9/L",1.2]];
if(block("evidence","pni84","<h3>Prognostic nutritional index checker — stores plus police headcount</h3>"+
 '<p class="note">Teaching model: albumin stores plus five times the lymphocyte police headcount. Low stores, few police, or both pull the index down.</p>'+
 fields(a84f)+'<p><button class="btn gold" id="pni84Run" type="button">Check index</button> <button class="btn ghost" id="pni84Export" type="button">Export index check</button></p><div id="pni84Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#pni84Run").onclick=function(){
  var alb=num("#pni84Alb"),lym=num("#pni84Lym"),out=$("#pni84Out");
  if(![alb,lym].every(isFinite)||alb<=0||lym<=0){out.textContent="Enter albumin and lymphocytes above 0.";lastA=null;return;}
  var index=alb+5*lym;
  var verdict=index<45?"NUTRITIONAL INDEX WARNING: stores and police headcount look thin together in this model, so nutrition, inflammation and immune reserve need audit together.":"Index sits at or above the chosen threshold in this model — one index still cannot locate the cause.";
  lastA={kind:"prognostic-nutritional-index-check",at:new Date().toISOString(),albuminGL:alb,lymphocytes:lym,index:index,verdict:verdict,caveat:"Teaching prognostic nutritional index model, not clinical classification. Real assessment needs current guideline rules, trend and clinician review. Research model only, no medical advice."};
  out.textContent="Albumin "+alb.toFixed(1)+" g/L plus five times lymphocytes "+lym.toFixed(1)+" gives index "+index.toFixed(1)+". "+verdict;
 };
 $("#pni84Export").onclick=function(){if(!lastA){$("#pni84Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-prognostic-nutritional-index-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Eye-drop delivery checker in Simulator */
var b84f=[["eye84Dose","Drop dose mg",1],["eye84Ret","Retained share %",20],["eye84Pen","Corneal penetration %",5],["eye84Need","Delivered dose needed mg",0.05]];
if(block("simulator","eye84","<h3>Eye-drop delivery checker — most of the drop washes away</h3>"+
 '<p class="note">Synthetic model: blinking and tears wash most of a drop away, then only a share crosses the cornea wall. Retained share and penetration decide arrival.</p>'+
 fields(b84f)+'<p><button class="btn gold" id="eye84Run" type="button">Check drop delivery</button> <button class="btn ghost" id="eye84Export" type="button">Export drop check</button></p><div id="eye84Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#eye84Run").onclick=function(){
  var dose=num("#eye84Dose"),ret=num("#eye84Ret"),pen=num("#eye84Pen"),need=num("#eye84Need"),out=$("#eye84Out");
  if(![dose,ret,pen,need].every(isFinite)||dose<=0||ret<=0||ret>100||pen<=0||pen>100||need<=0){out.textContent="Enter dose and needed dose above 0, and retained and penetration shares above 0 and at most 100.";lastB=null;return;}
  var kept=dose*ret/100*pen/100, doseNeeded=need/(ret/100*pen/100);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — tear washout and blink timing can still change arrival.":"EYE-DROP WARNING: washout plus the cornea wall deliver too little in this model, so retention, penetration and drop volume need audit before raising concentration.";
  lastB={kind:"eye-drop-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPct:ret,penetrationPct:pen,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic eye-drop delivery model. Real delivery depends on formulation, tear turnover, cornea and dosing technique. Research model only, no medical advice."};
  out.textContent="Drop "+dose.toFixed(2)+" mg at "+ret.toFixed(0)+"% retained and "+pen.toFixed(0)+"% penetration gives "+kept.toFixed(3)+" mg of "+need.toFixed(2)+" mg needed, drop dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#eye84Export").onclick=function(){if(!lastB){$("#eye84Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-eye-drop-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Inspiratory-muscle reserve checker in Ageing */
var c84f=[["mip84Now","Current inspiratory pressure cmH2O",90],["mip84Floor","Low reserve threshold cmH2O",50],["mip84Loss","Pressure loss per year cmH2O",1.33]];
if(block("ageing","mip84","<h3>Inspiratory-muscle reserve checker — the bellows weaken</h3>"+
 '<p class="note">Teaching model, no dataset claimed: breathing muscles work like bellows. Treat maximal inspiratory pressure above a low threshold as bellows reserve.</p>'+
 fields(c84f)+'<p><button class="btn gold" id="mip84Run" type="button">Check bellows reserve</button> <button class="btn ghost" id="mip84Export" type="button">Export bellows check</button></p><div id="mip84Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#mip84Run").onclick=function(){
  var now=num("#mip84Now"),floor=num("#mip84Floor"),loss=num("#mip84Loss"),out=$("#mip84Out");
  if(![now,floor,loss].every(isFinite)||now<=0||floor<0||floor>=now||loss<=0){out.textContent="Enter current pressure above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-floor)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, bellows strength reaches the chosen low threshold within a planning horizon, so fitness, nutrition and lung drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — acute illness can still spend bellows strength separately.";
  lastC={kind:"inspiratory-muscle-reserve-check",at:new Date().toISOString(),currentCmH2O:now,thresholdCmH2O:floor,lossPerYearCmH2O:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching inspiratory-muscle reserve model, no dataset claimed. Real assessment needs examination and respiratory testing. Research model only, no medical advice."};
  out.textContent="Pressure "+now.toFixed(0)+" to "+floor.toFixed(0)+" cmH2O at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#mip84Export").onclick=function(){if(!lastC){$("#mip84Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-inspiratory-muscle-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
