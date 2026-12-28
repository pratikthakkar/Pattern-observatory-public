"use strict";
/* Loop 92: D-dimer-albumin ratio, intravesical delivery, wrist flexion reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 D-dimer-albumin checker in Evidence */
var a92f=[["ddi92Val","D-dimer mg/L",2.4],["ddi92Alb","Albumin g/L",32]];
if(block("evidence","ddi92","<h3>D-dimer-albumin ratio checker — clot debris over supply stores</h3>"+
 '<p class="note">Teaching model: D-dimer is debris from broken clots; albumin is the supply store. Scaled x100, loud debris against thin stores raises the ratio.</p>'+
 fields(a92f)+'<p><button class="btn gold" id="ddi92Run" type="button">Check D-dimer-albumin ratio</button> <button class="btn ghost" id="ddi92Export" type="button">Export ratio check</button></p><div id="ddi92Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#ddi92Run").onclick=function(){
  var dd=num("#ddi92Val"),alb=num("#ddi92Alb"),out=$("#ddi92Out");
  if(![dd,alb].every(isFinite)||dd<0||alb<=0){out.textContent="Enter D-dimer at least 0 and albumin above 0.";lastA=null;return;}
  var ratio=dd/alb*100;
  var verdict=ratio>=3?"D-DIMER-ALBUMIN WARNING: clot debris is loud against thin stores in this model, so clotting, inflammation and nutrition drivers need audit together.":"Ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"d-dimer-albumin-ratio-check",at:new Date().toISOString(),dDimerMgL:dd,albuminGL:alb,scaledRatio:ratio,verdict:verdict,caveat:"Teaching D-dimer-albumin ratio model, not clinical classification. Real assessment needs current guideline rules, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="D-dimer "+dd.toFixed(1)+" over albumin "+alb.toFixed(0)+" gives scaled ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#ddi92Export").onclick=function(){if(!lastA){$("#ddi92Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-d-dimer-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Intravesical delivery checker in Simulator */
var b92f=[["bla92Dose","Dose into bladder mg",40],["bla92Ret","Retained share percent",60],["bla92Abs","Absorbed share percent",25],["bla92Need","Delivered dose needed mg",12]];
if(block("simulator","bla92","<h3>Intravesical delivery checker — bathing the bladder lining</h3>"+
 '<p class="note">Synthetic model: cargo held in the bladder must stay through the dwell and then cross the lining. Retention and absorption multiply, so both leaks matter.</p>'+
 fields(b92f)+'<p><button class="btn gold" id="bla92Run" type="button">Check intravesical delivery</button> <button class="btn ghost" id="bla92Export" type="button">Export delivery check</button></p><div id="bla92Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#bla92Run").onclick=function(){
  var dose=num("#bla92Dose"),ret=num("#bla92Ret"),abs=num("#bla92Abs"),need=num("#bla92Need"),out=$("#bla92Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — dilution and early voiding can still leave dry corners.":"INTRAVESICAL WARNING: too little cargo arrives in this model, so dwell, absorption and dilution need audit before raising the dose.";
  lastB={kind:"intravesical-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,absorbedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic intravesical delivery model. Real delivery depends on volume, dwell time, dilution and lining state. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#bla92Export").onclick=function(){if(!lastB){$("#bla92Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-intravesical-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Wrist flexion reserve checker in Ageing */
var c92f=[["wri92Now","Current wrist bend degrees",80],["wri92Floor","Low threshold degrees",50],["wri92Loss","Degrees lost per year",1]];
if(block("ageing","wri92","<h3>Wrist flexion reserve checker — bending the hand to push up</h3>"+
 '<p class="note">Teaching model, no dataset claimed: degrees of wrist bend above a low threshold are pushing, gripping and dressing reserve.</p>'+
 fields(c92f)+'<p><button class="btn gold" id="wri92Run" type="button">Check wrist reserve</button> <button class="btn ghost" id="wri92Export" type="button">Export wrist check</button></p><div id="wri92Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#wri92Run").onclick=function(){
  var now=num("#wri92Now"),floor=num("#wri92Floor"),loss=num("#wri92Loss"),out=$("#wri92Out");
  if(![now,floor,loss].every(isFinite)||now<=0||floor>=now||loss<=0){out.textContent="Enter current degrees above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-floor)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, wrist bend reaches the chosen low threshold within a planning horizon, so stiffness, strength and pain drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend wrist bend separately.";
  lastC={kind:"wrist-flexion-reserve-check",at:new Date().toISOString(),currentDegrees:now,thresholdDegrees:floor,lossPerYearDegrees:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching wrist flexion reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Wrist bend "+now.toFixed(0)+" to "+floor.toFixed(0)+" degrees at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#wri92Export").onclick=function(){if(!lastC){$("#wri92Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-wrist-flexion-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
