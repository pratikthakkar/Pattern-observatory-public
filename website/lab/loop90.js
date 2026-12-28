"use strict";
/* Loop 90: LDH-albumin ratio, intraperitoneal delivery, knee flexion reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 LDH-albumin checker in Evidence */
var a90f=[["ldh90Val","LDH U/L",480],["ldh90Alb","Albumin g/L",32]];
if(block("evidence","ldh90","<h3>LDH-albumin ratio checker — spilled cell contents over supply stores</h3>"+
 '<p class="note">Teaching model: LDH spills when cells break open; albumin is the supply store. Heavy spillage against thin stores raises the ratio.</p>'+
 fields(a90f)+'<p><button class="btn gold" id="ldh90Run" type="button">Check LDH-albumin ratio</button> <button class="btn ghost" id="ldh90Export" type="button">Export ratio check</button></p><div id="ldh90Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#ldh90Run").onclick=function(){
  var ldh=num("#ldh90Val"),alb=num("#ldh90Alb"),out=$("#ldh90Out");
  if(![ldh,alb].every(isFinite)||ldh<0||alb<=0){out.textContent="Enter LDH at least 0 and albumin above 0.";lastA=null;return;}
  var ratio=ldh/alb;
  var verdict=ratio>=6?"LDH-ALBUMIN WARNING: spilled cell contents are heavy against thin stores in this model, so cell-breakdown and nutrition drivers need audit together.":"Ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"ldh-albumin-ratio-check",at:new Date().toISOString(),ldhUL:ldh,albuminGL:alb,ratio:ratio,verdict:verdict,caveat:"Teaching LDH-albumin ratio model, not clinical classification. Real assessment needs current guideline rules, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="LDH "+ldh.toFixed(0)+" over albumin "+alb.toFixed(0)+" gives ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#ldh90Export").onclick=function(){if(!lastA){$("#ldh90Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-ldh-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Intraperitoneal delivery checker in Simulator */
var b90f=[["ip90Dose","Dose into abdomen mg",50],["ip90Ret","Retained share percent",60],["ip90Abs","Absorbed share percent",30],["ip90Need","Delivered dose needed mg",20]];
if(block("simulator","ip90","<h3>Intraperitoneal delivery checker — bathing the abdominal district</h3>"+
 '<p class="note">Synthetic model: cargo poured into the abdominal cavity must stay there and then be absorbed. Retention and absorption multiply, so both leaks matter.</p>'+
 fields(b90f)+'<p><button class="btn gold" id="ip90Run" type="button">Check intraperitoneal delivery</button> <button class="btn ghost" id="ip90Export" type="button">Export delivery check</button></p><div id="ip90Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#ip90Run").onclick=function(){
  var dose=num("#ip90Dose"),ret=num("#ip90Ret"),abs=num("#ip90Abs"),need=num("#ip90Need"),out=$("#ip90Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — uneven bathing and adhesions can still leave dry corners.":"INTRAPERITONEAL WARNING: too little cargo arrives in this model, so retention, absorption and distribution need audit before raising the dose.";
  lastB={kind:"intraperitoneal-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,absorbedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic intraperitoneal delivery model. Real delivery depends on volume, distribution, dwell time and clearance. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#ip90Export").onclick=function(){if(!lastB){$("#ip90Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-intraperitoneal-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Knee flexion reserve checker in Ageing */
var c90f=[["kne90Now","Current knee bend degrees",135],["kne90Floor","Low threshold degrees",100],["kne90Loss","Degrees lost per year",1.17]];
if(block("ageing","kne90","<h3>Knee flexion reserve checker — bending deep enough to squat</h3>"+
 '<p class="note">Teaching model, no dataset claimed: degrees of knee bend above a low threshold are squat, stair and floor-sitting reserve.</p>'+
 fields(c90f)+'<p><button class="btn gold" id="kne90Run" type="button">Check knee reserve</button> <button class="btn ghost" id="kne90Export" type="button">Export knee check</button></p><div id="kne90Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#kne90Run").onclick=function(){
  var now=num("#kne90Now"),floor=num("#kne90Floor"),loss=num("#kne90Loss"),out=$("#kne90Out");
  if(![now,floor,loss].every(isFinite)||now<=0||floor>=now||loss<=0){out.textContent="Enter current degrees above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-floor)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, knee bend reaches the chosen low threshold within a planning horizon, so stiffness, strength and pain drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend knee bend separately.";
  lastC={kind:"knee-flexion-reserve-check",at:new Date().toISOString(),currentDegrees:now,thresholdDegrees:floor,lossPerYearDegrees:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching knee flexion reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Knee bend "+now.toFixed(0)+" to "+floor.toFixed(0)+" degrees at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#kne90Export").onclick=function(){if(!lastC){$("#kne90Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-knee-flexion-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
