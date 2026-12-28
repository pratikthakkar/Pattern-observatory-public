"use strict";
/* Loop 97: GGT-albumin ratio, intravitreal delivery, jaw opening reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 ALP-albumin checker in Evidence */
var a96f=[["ggt97Val","GGT units/L",240],["ggt97Alb","Albumin g/L",32]];
if(block("evidence","ggt97","<h3>GGT-albumin ratio checker — liver and bile signal over supply stores</h3>"+
 '<p class="note">Teaching model: gamma-glutamyl transferase (GGT) rises with liver and bile-flow strain; albumin is the supply store. A loud signal against thin stores raises the ratio.</p>'+
 fields(a96f)+'<p><button class="btn gold" id="ggt97Run" type="button">Check GGT-albumin ratio</button> <button class="btn ghost" id="ggt97Export" type="button">Export ratio check</button></p><div id="ggt97Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#ggt97Run").onclick=function(){
  var ua=num("#ggt97Val"),alb=num("#ggt97Alb"),out=$("#ggt97Out");
  if(![ua,alb].every(isFinite)||ua<0||alb<=0){out.textContent="Enter GGT at least 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua/alb;
  var verdict=ratio>=5?"GGT-ALBUMIN WARNING: liver/bile signal is loud against thin stores in this model, so liver, bile, alcohol, medicine and nutrition drivers need audit together.":"Ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"ggt-albumin-ratio-check",at:new Date().toISOString(),ggtUnitsL:ua,albuminGL:alb,ratio:ratio,verdict:verdict,caveat:"Teaching GGT-albumin ratio model, not clinical classification. Real assessment needs current guideline rules, age, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="GGT "+ua.toFixed(0)+" over albumin "+alb.toFixed(0)+" gives ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#ggt97Export").onclick=function(){if(!lastA){$("#ggt97Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-ggt-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Intraosseous delivery checker in Simulator */
var b96f=[["vit97Dose","Dose into eye gel mg",5],["vit97Ret","Retained share percent",70],["vit97Abs","Absorbed share percent",40],["vit97Need","Delivered dose needed mg",3]];
if(block("simulator","vit97","<h3>Intravitreal delivery checker — bathing the eye gel</h3>"+
 '<p class="note">Synthetic model: cargo placed into the vitreous gel must stay in the eye and then reach the retina. Retention and absorption multiply, so both leaks matter. Research model only — never a dosing guide.</p>'+
 fields(b96f)+'<p><button class="btn gold" id="vit97Run" type="button">Check intravitreal delivery</button> <button class="btn ghost" id="vit97Export" type="button">Export delivery check</button></p><div id="vit97Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#vit97Run").onclick=function(){
  var dose=num("#vit97Dose"),ret=num("#vit97Ret"),abs=num("#vit97Abs"),need=num("#vit97Need"),out=$("#vit97Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — placement, gel state and clearance can still change arrival.":"INTRAVITREAL WARNING: too little cargo arrives in this model, so retention, absorption and placement need audit before raising the dose.";
  lastB={kind:"intravitreal-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,absorbedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic intravitreal delivery model. Real delivery depends on placement, gel state, clearance and tissue state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#vit97Export").onclick=function(){if(!lastB){$("#vit97Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-intravitreal-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Thumb opposition reserve checker in Ageing */
var c96f=[["jaw97Now","Current jaw opening mm",50],["jaw97Floor","Low threshold mm",35],["jaw97Loss","Mm lost per year",0.5]];
if(block("ageing","jaw97","<h3>Jaw opening reserve checker — biting apples and yawning</h3>"+
 '<p class="note">Teaching model, no dataset claimed: millimetres of mouth opening above a low threshold are eating, dental-care and yawning reserve.</p>'+
 fields(c96f)+'<p><button class="btn gold" id="jaw97Run" type="button">Check jaw reserve</button> <button class="btn ghost" id="jaw97Export" type="button">Export jaw check</button></p><div id="jaw97Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#jaw97Run").onclick=function(){
  var now=num("#jaw97Now"),floor=num("#jaw97Floor"),loss=num("#jaw97Loss"),out=$("#jaw97Out");
  if(![now,floor,loss].every(isFinite)||now<=0||floor>=now||loss<=0){out.textContent="Enter current mm above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-floor)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, jaw opening reaches the chosen low threshold within a planning horizon, so joint, muscle, dental and pain drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend jaw opening separately.";
  lastC={kind:"jaw-opening-reserve-check",at:new Date().toISOString(),currentMm:now,thresholdMm:floor,lossPerYearMm:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching jaw opening reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Jaw opening "+now.toFixed(0)+" to "+floor.toFixed(0)+" mm at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#jaw97Export").onclick=function(){if(!lastC){$("#jaw97Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-jaw-opening-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
