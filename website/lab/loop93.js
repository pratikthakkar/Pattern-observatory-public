"use strict";
/* Loop 93: uric-acid-albumin ratio, intra-articular delivery, neck rotation reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Uric-acid-albumin checker in Evidence */
var a93f=[["ura93Val","Uric acid micromol/L",480],["ura93Alb","Albumin g/L",32]];
if(block("evidence","ura93","<h3>Uric-acid-albumin ratio checker — crystal fuel over supply stores</h3>"+
 '<p class="note">Teaching model: uric acid is leftover crystal fuel; albumin is the supply store. Loud fuel against thin stores raises the ratio.</p>'+
 fields(a93f)+'<p><button class="btn gold" id="ura93Run" type="button">Check uric-acid-albumin ratio</button> <button class="btn ghost" id="ura93Export" type="button">Export ratio check</button></p><div id="ura93Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#ura93Run").onclick=function(){
  var ua=num("#ura93Val"),alb=num("#ura93Alb"),out=$("#ura93Out");
  if(![ua,alb].every(isFinite)||ua<0||alb<=0){out.textContent="Enter uric acid at least 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua/alb;
  var verdict=ratio>=10?"URIC-ACID-ALBUMIN WARNING: crystal fuel is loud against thin stores in this model, so kidney, metabolic and nutrition drivers need audit together.":"Ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"uric-acid-albumin-ratio-check",at:new Date().toISOString(),uricAcidMicromolL:ua,albuminGL:alb,ratio:ratio,verdict:verdict,caveat:"Teaching uric-acid-albumin ratio model, not clinical classification. Real assessment needs current guideline rules, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="Uric acid "+ua.toFixed(0)+" over albumin "+alb.toFixed(0)+" gives ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#ura93Export").onclick=function(){if(!lastA){$("#ura93Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-uric-acid-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Intra-articular delivery checker in Simulator */
var b93f=[["joi93Dose","Dose into joint mg",20],["joi93Ret","Retained share percent",70],["joi93Abs","Absorbed share percent",30],["joi93Need","Delivered dose needed mg",10]];
if(block("simulator","joi93","<h3>Intra-articular delivery checker — bathing the joint space</h3>"+
 '<p class="note">Synthetic model: cargo placed in a joint must stay in the space and then cross into target tissue. Retention and absorption multiply, so both leaks matter.</p>'+
 fields(b93f)+'<p><button class="btn gold" id="joi93Run" type="button">Check intra-articular delivery</button> <button class="btn ghost" id="joi93Export" type="button">Export delivery check</button></p><div id="joi93Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#joi93Run").onclick=function(){
  var dose=num("#joi93Dose"),ret=num("#joi93Ret"),abs=num("#joi93Abs"),need=num("#joi93Need"),out=$("#joi93Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — washout and uneven spread can still leave dry corners.":"INTRA-ARTICULAR WARNING: too little cargo arrives in this model, so retention, absorption and washout need audit before raising the dose.";
  lastB={kind:"intra-articular-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,absorbedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic intra-articular delivery model. Real delivery depends on joint volume, clearance, spread and tissue state. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#joi93Export").onclick=function(){if(!lastB){$("#joi93Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-intra-articular-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Neck rotation reserve checker in Ageing */
var c93f=[["nec93Now","Current neck turn degrees",80],["nec93Floor","Low threshold degrees",50],["nec93Loss","Degrees lost per year",1]];
if(block("ageing","nec93","<h3>Neck rotation reserve checker — turning to check the blind spot</h3>"+
 '<p class="note">Teaching model, no dataset claimed: degrees of neck turn above a low threshold are driving, crossing and dressing reserve.</p>'+
 fields(c93f)+'<p><button class="btn gold" id="nec93Run" type="button">Check neck reserve</button> <button class="btn ghost" id="nec93Export" type="button">Export neck check</button></p><div id="nec93Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#nec93Run").onclick=function(){
  var now=num("#nec93Now"),floor=num("#nec93Floor"),loss=num("#nec93Loss"),out=$("#nec93Out");
  if(![now,floor,loss].every(isFinite)||now<=0||floor>=now||loss<=0){out.textContent="Enter current degrees above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-floor)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, neck turn reaches the chosen low threshold within a planning horizon, so stiffness, strength and pain drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend neck turn separately.";
  lastC={kind:"neck-rotation-reserve-check",at:new Date().toISOString(),currentDegrees:now,thresholdDegrees:floor,lossPerYearDegrees:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching neck rotation reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Neck turn "+now.toFixed(0)+" to "+floor.toFixed(0)+" degrees at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#nec93Export").onclick=function(){if(!lastC){$("#nec93Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-neck-rotation-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
