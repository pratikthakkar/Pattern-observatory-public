"use strict";
/* Loop 91: ferritin-albumin ratio, pleural delivery, elbow flexion reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Ferritin-albumin checker in Evidence */
var a91f=[["fer91Val","Ferritin ng/mL",800],["fer91Alb","Albumin g/L",32]];
if(block("evidence","fer91","<h3>Ferritin-albumin ratio checker — iron-store alarm over supply stores</h3>"+
 '<p class="note">Teaching model: ferritin rises with iron stores and inflammation; albumin is the supply store. A loud alarm against thin stores raises the ratio.</p>'+
 fields(a91f)+'<p><button class="btn gold" id="fer91Run" type="button">Check ferritin-albumin ratio</button> <button class="btn ghost" id="fer91Export" type="button">Export ratio check</button></p><div id="fer91Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#fer91Run").onclick=function(){
  var fer=num("#fer91Val"),alb=num("#fer91Alb"),out=$("#fer91Out");
  if(![fer,alb].every(isFinite)||fer<0||alb<=0){out.textContent="Enter ferritin at least 0 and albumin above 0.";lastA=null;return;}
  var ratio=fer/alb;
  var verdict=ratio>=10?"FERRITIN-ALBUMIN WARNING: the iron-store alarm is loud against thin stores in this model, so inflammation, iron and nutrition drivers need audit together.":"Ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"ferritin-albumin-ratio-check",at:new Date().toISOString(),ferritinNgMl:fer,albuminGL:alb,ratio:ratio,verdict:verdict,caveat:"Teaching ferritin-albumin ratio model, not clinical classification. Real assessment needs current guideline rules, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="Ferritin "+fer.toFixed(0)+" over albumin "+alb.toFixed(0)+" gives ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#fer91Export").onclick=function(){if(!lastA){$("#fer91Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-ferritin-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Pleural delivery checker in Simulator */
var b91f=[["ple91Dose","Dose into chest cavity mg",20],["ple91Ret","Retained share percent",50],["ple91Abs","Absorbed share percent",40],["ple91Need","Delivered dose needed mg",10]];
if(block("simulator","ple91","<h3>Pleural delivery checker — bathing the chest lining</h3>"+
 '<p class="note">Synthetic model: cargo poured around the lung must stay in the pleural space and then be absorbed. Retention and absorption multiply, so both leaks matter.</p>'+
 fields(b91f)+'<p><button class="btn gold" id="ple91Run" type="button">Check pleural delivery</button> <button class="btn ghost" id="ple91Export" type="button">Export delivery check</button></p><div id="ple91Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#ple91Run").onclick=function(){
  var dose=num("#ple91Dose"),ret=num("#ple91Ret"),abs=num("#ple91Abs"),need=num("#ple91Need"),out=$("#ple91Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — pockets and drainage can still leave dry corners.":"PLEURAL WARNING: too little cargo arrives in this model, so retention, absorption and distribution need audit before raising the dose.";
  lastB={kind:"pleural-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,absorbedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic pleural delivery model. Real delivery depends on volume, distribution, dwell time and clearance. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#ple91Export").onclick=function(){if(!lastB){$("#ple91Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-pleural-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Elbow flexion reserve checker in Ageing */
var c91f=[["elb91Now","Current elbow bend degrees",145],["elb91Floor","Low threshold degrees",110],["elb91Loss","Degrees lost per year",1.17]];
if(block("ageing","elb91","<h3>Elbow flexion reserve checker — bringing hand to mouth</h3>"+
 '<p class="note">Teaching model, no dataset claimed: degrees of elbow bend above a low threshold are eating, dressing and face-washing reserve.</p>'+
 fields(c91f)+'<p><button class="btn gold" id="elb91Run" type="button">Check elbow reserve</button> <button class="btn ghost" id="elb91Export" type="button">Export elbow check</button></p><div id="elb91Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#elb91Run").onclick=function(){
  var now=num("#elb91Now"),floor=num("#elb91Floor"),loss=num("#elb91Loss"),out=$("#elb91Out");
  if(![now,floor,loss].every(isFinite)||now<=0||floor>=now||loss<=0){out.textContent="Enter current degrees above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-floor)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, elbow bend reaches the chosen low threshold within a planning horizon, so stiffness, strength and pain drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend elbow bend separately.";
  lastC={kind:"elbow-flexion-reserve-check",at:new Date().toISOString(),currentDegrees:now,thresholdDegrees:floor,lossPerYearDegrees:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching elbow flexion reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Elbow bend "+now.toFixed(0)+" to "+floor.toFixed(0)+" degrees at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#elb91Export").onclick=function(){if(!lastC){$("#elb91Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-elbow-flexion-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
