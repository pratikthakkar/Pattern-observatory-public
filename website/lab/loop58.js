"use strict";
/* Loop 58: stromal TIL, hepatic first-pass, arterial stiffness reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Stromal TIL checker in Evidence */
var a58f=[["til58Area","TIL area units",15],["til58Stroma","Stromal area units",100],["til58Cut","High-TIL threshold percent",30]];
if(block("evidence","til58","<h3>Stromal TIL checker — police inside the neighbourhood</h3>"+
 '<p class="note">Teaching model: stromal tumour-infiltrating lymphocytes are scored as the share of stromal area they occupy, not as a raw cell count. Few police inside the neighbourhood is a different signal from many police stuck outside it.</p>'+
 fields(a58f)+'<p><button class="btn gold" id="til58Run" type="button">Check TIL</button> <button class="btn ghost" id="til58Export" type="button">Export TIL check</button></p><div id="til58Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#til58Run").onclick=function(){
  var area=num("#til58Area"),stroma=num("#til58Stroma"),cut=num("#til58Cut"),out=$("#til58Out");
  if(![area,stroma,cut].every(isFinite)||area<0||stroma<=0||area>stroma||cut<=0||cut>100){out.textContent="Enter TIL area at or above 0 and no more than stromal area above 0, with threshold percent above 0 and at most 100.";lastA=null;return;}
  var pct=100*area/stroma;
  var verdict=pct<cut?"LOW-TIL WARNING: immune police occupy only a small share of the stromal neighbourhood in this model, so an audit signal may find rogue cells with little immune help already inside.":"Stromal TIL share sits at or above the chosen high threshold in this model — whether those police recognise rogue badges is a separate question from how many are present.";
  lastA={kind:"stromal-til-check",at:new Date().toISOString(),tilArea:area,stromalArea:stroma,stromalTilPercent:pct,thresholdPercent:cut,verdict:verdict,caveat:"Teaching stromal-TIL share model, not clinical classification. Real assessment needs current guideline rules, tumour type, section choice, necrosis exclusion and pathologist review. Research model only, no medical advice."};
  out.textContent="Stromal TIL "+pct.toFixed(1)+"% ("+area.toFixed(1)+" of "+stroma.toFixed(1)+" area units), threshold "+cut.toFixed(1)+"%. "+verdict;
 };
 $("#til58Export").onclick=function(){if(!lastA){$("#til58Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-stromal-til-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Hepatic first-pass checker in Simulator */
var b58f=[["fp58Dose","Dose mg",100],["fp58Abs","Absorbed percent",90],["fp58Gut","Gut escape percent",80],["fp58Liver","Liver escape percent",25],["fp58Need","Systemic amount needed mg",50]];
if(block("simulator","fp58","<h3>Hepatic first-pass checker — the liver takes first cut</h3>"+
 '<p class="note">Synthetic model: an oral packet must be absorbed, escape the gut wall, then escape the liver before it reaches the rest of the body. Each gate multiplies, so three modest losses can leave little packet for rogue cells.</p>'+
 fields(b58f)+'<p><button class="btn gold" id="fp58Run" type="button">Check first pass</button> <button class="btn ghost" id="fp58Export" type="button">Export first-pass check</button></p><div id="fp58Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#fp58Run").onclick=function(){
  var dose=num("#fp58Dose"),abs=num("#fp58Abs"),gut=num("#fp58Gut"),liver=num("#fp58Liver"),need=num("#fp58Need"),out=$("#fp58Out");
  if(![dose,abs,gut,liver,need].every(isFinite)||dose<=0||need<=0||[abs,gut,liver].some(function(v){return v<=0||v>100;})){out.textContent="Enter dose and needed amount above 0, with absorbed, gut escape and liver escape percents above 0 and at most 100.";lastB=null;return;}
  var f=(abs/100)*(gut/100)*(liver/100),systemic=dose*f,doseNeeded=need/f;
  var verdict=systemic<need?"FIRST-PASS WARNING: only a small share of the packet survives gut and liver gates in this model, so the dose on the label is not the dose rogue cells ever see.":"Systemic amount clears the needed bar in this model — clearance, protein binding and tissue entry still decide exposure inside rogue cells.";
  lastB={kind:"hepatic-first-pass-check",at:new Date().toISOString(),doseMg:dose,absorbedPercent:abs,gutEscapePercent:gut,liverEscapePercent:liver,bioavailabilityPercent:100*f,systemicMg:systemic,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic multiplicative-gates model. Real bioavailability needs formulation, transporters, enzyme variation, food, blood flow and active metabolites. Research model only, no treatment advice."};
  out.textContent="Bioavailability "+(100*f).toFixed(1)+"%, systemic amount "+systemic.toFixed(1)+" mg of "+need.toFixed(0)+" mg needed, dose needed "+doseNeeded.toFixed(0)+" mg at these gate rates. "+verdict;
 };
 $("#fp58Export").onclick=function(){if(!lastB){$("#fp58Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-hepatic-first-pass-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Arterial-stiffness reserve checker in Ageing */
var c58f=[["art58Now","Pulse wave velocity now metres per second",7],["art58Floor","Concern threshold metres per second",10],["art58Loss","Yearly rise metres per second",0.1]];
if(block("ageing","art58","<h3>Arterial-stiffness reserve checker — the pipes stiffen</h3>"+
 '<p class="note">Teaching model, no dataset claimed: pulse wave velocity rises by a fixed amount each year as artery walls stiffen. Blood pressure, heart rate and measurement distance decide whether one reading matches the true pipe condition.</p>'+
 fields(c58f)+'<p><button class="btn gold" id="art58Run" type="button">Check stiffness reserve</button> <button class="btn ghost" id="art58Export" type="button">Export stiffness check</button></p><div id="art58Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#art58Run").onclick=function(){
  var now=num("#art58Now"),floor=num("#art58Floor"),loss=num("#art58Loss"),out=$("#art58Out");
  if(![now,floor,loss].every(isFinite)||now<=0||floor<=now||loss<=0){out.textContent="Enter current pulse wave velocity above 0, threshold above the current value, and yearly rise above 0.";lastC=null;return;}
  var years=(floor-now)/loss;
  var verdict=years<=35?"RESERVE WARNING: stiffness reaches the concern line within about three decades in this model, so blood-pressure control, movement and sleep are pipe protection, not extras.":"Reserve lasts many decades at this rise rate in this model — sudden pressure, kidney or metabolic change can spend years of reserve at once.";
  lastC={kind:"arterial-stiffness-reserve-check",at:new Date().toISOString(),pulseWaveVelocityNow:now,threshold:floor,yearlyRise:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching linear-rise model, no ageing dataset claimed. Real assessment needs blood pressure, heart rate, measurement method, kidney and metabolic state. Research model only, no medical advice."};
  out.textContent="Pulse wave velocity "+now.toFixed(1)+" to "+floor.toFixed(1)+" metres per second in about "+years.toFixed(1)+" years at this rise rate. "+verdict;
 };
 $("#art58Export").onclick=function(){if(!lastC){$("#art58Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-arterial-stiffness-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
