"use strict";
/* Loop 94: bilirubin-albumin ratio, intrathecal delivery, trunk rotation reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Bilirubin-albumin checker in Evidence */
var a94f=[["bil94Val","Bilirubin micromol/L",68],["bil94Alb","Albumin g/L",32]];
if(block("evidence","bil94","<h3>Bilirubin-albumin ratio checker — yellow pigment over supply stores</h3>"+
 '<p class="note">Teaching model: bilirubin is yellow pigment from recycled red cells; albumin is the supply store and carrier. Loud pigment against thin stores raises the ratio.</p>'+
 fields(a94f)+'<p><button class="btn gold" id="bil94Run" type="button">Check bilirubin-albumin ratio</button> <button class="btn ghost" id="bil94Export" type="button">Export ratio check</button></p><div id="bil94Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#bil94Run").onclick=function(){
  var ua=num("#bil94Val"),alb=num("#bil94Alb"),out=$("#bil94Out");
  if(![ua,alb].every(isFinite)||ua<0||alb<=0){out.textContent="Enter bilirubin at least 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua/alb;
  var verdict=ratio>=1.5?"BILIRUBIN-ALBUMIN WARNING: yellow pigment is loud against thin stores in this model, so liver, bile-flow, red-cell breakdown and nutrition drivers need audit together.":"Ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"bilirubin-albumin-ratio-check",at:new Date().toISOString(),bilirubinMicromolL:ua,albuminGL:alb,ratio:ratio,verdict:verdict,caveat:"Teaching bilirubin-albumin ratio model, not clinical classification. Real assessment needs current guideline rules, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="Bilirubin "+ua.toFixed(0)+" over albumin "+alb.toFixed(0)+" gives ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#bil94Export").onclick=function(){if(!lastA){$("#bil94Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-bilirubin-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Intrathecal delivery checker in Simulator */
var b94f=[["ith94Dose","Dose into spinal fluid mg",10],["ith94Ret","Retained share percent",60],["ith94Abs","Absorbed share percent",40],["ith94Need","Delivered dose needed mg",5]];
if(block("simulator","ith94","<h3>Intrathecal delivery checker — bathing the spinal fluid</h3>"+
 '<p class="note">Synthetic model: cargo placed in spinal fluid must stay in the flow and then cross into target tissue. Retention and absorption multiply, so both leaks matter. Research model only — never a dosing guide.</p>'+
 fields(b94f)+'<p><button class="btn gold" id="ith94Run" type="button">Check intrathecal delivery</button> <button class="btn ghost" id="ith94Export" type="button">Export delivery check</button></p><div id="ith94Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#ith94Run").onclick=function(){
  var dose=num("#ith94Dose"),ret=num("#ith94Ret"),abs=num("#ith94Abs"),need=num("#ith94Need"),out=$("#ith94Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — washout and uneven spread can still leave dry corners.":"INTRATHECAL WARNING: too little cargo arrives in this model, so retention, absorption and washout need audit before raising the dose.";
  lastB={kind:"intrathecal-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,absorbedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic intrathecal delivery model. Real delivery depends on fluid flow, clearance, spread and tissue state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#ith94Export").onclick=function(){if(!lastB){$("#ith94Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-intrathecal-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Trunk rotation reserve checker in Ageing */
var c94f=[["tru94Now","Current trunk turn degrees",45],["tru94Floor","Low threshold degrees",25],["tru94Loss","Degrees lost per year",0.67]];
if(block("ageing","tru94","<h3>Trunk rotation reserve checker — turning to reach behind</h3>"+
 '<p class="note">Teaching model, no dataset claimed: degrees of trunk turn above a low threshold are reaching, dressing and seat-belt reserve.</p>'+
 fields(c94f)+'<p><button class="btn gold" id="tru94Run" type="button">Check trunk reserve</button> <button class="btn ghost" id="tru94Export" type="button">Export trunk check</button></p><div id="tru94Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#tru94Run").onclick=function(){
  var now=num("#tru94Now"),floor=num("#tru94Floor"),loss=num("#tru94Loss"),out=$("#tru94Out");
  if(![now,floor,loss].every(isFinite)||now<=0||floor>=now||loss<=0){out.textContent="Enter current degrees above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-floor)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, trunk turn reaches the chosen low threshold within a planning horizon, so stiffness, strength and pain drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend trunk turn separately.";
  lastC={kind:"trunk-rotation-reserve-check",at:new Date().toISOString(),currentDegrees:now,thresholdDegrees:floor,lossPerYearDegrees:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching trunk rotation reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Trunk turn "+now.toFixed(0)+" to "+floor.toFixed(0)+" degrees at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#tru94Export").onclick=function(){if(!lastC){$("#tru94Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-trunk-rotation-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
