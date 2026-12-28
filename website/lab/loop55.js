"use strict";
/* Loop 55: lymph node ratio, pH partition, muscle reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Lymph-node-ratio checker in Evidence */
var a55f=[["lnr55Pos","Positive nodes",6],["lnr55Total","Nodes examined",12],["lnr55Cut","Ratio threshold percent",20]];
if(block("evidence","lnr55","<h3>Lymph-node-ratio checker — positive count needs its denominator</h3>"+
 '<p class="note">Teaching model: positive nodes divided by nodes examined gives the ratio. Six positive nodes mean different things out of twelve examined versus out of forty, and a tiny denominator makes the ratio jumpy.</p>'+
 fields(a55f)+'<p><button class="btn gold" id="lnr55Run" type="button">Check node ratio</button> <button class="btn ghost" id="lnr55Export" type="button">Export node check</button></p><div id="lnr55Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#lnr55Run").onclick=function(){
  var pos=num("#lnr55Pos"),total=num("#lnr55Total"),cut=num("#lnr55Cut"),out=$("#lnr55Out");
  if(![pos,total,cut].every(isFinite)||pos<0||total<=0||pos>total||cut<=0||cut>100){out.textContent="Enter positive nodes not above nodes examined, examined above 0, and threshold within 0 to 100.";lastA=null;return;}
  var ratio=pos/total*100,small=total<10;
  var verdict=ratio>=cut?"RATIO WARNING: the positive share crosses the chosen threshold in this model"+(small?", and fewer than ten nodes examined makes that share unstable":"")+", so stage migration from how thoroughly nodes were sampled must be ruled out.":"Ratio sits below the chosen threshold in this model — under-sampling can hide positive nodes, so report examined count beside the ratio.";
  lastA={kind:"lymph-node-ratio-check",at:new Date().toISOString(),positiveNodes:pos,nodesExamined:total,ratioPercent:ratio,thresholdPercent:cut,smallDenominator:small,verdict:verdict,caveat:"Teaching ratio model, not clinical classification. Real nodal staging needs current guideline rules, node size, extracapsular extension and pathologist review. Research model only, no medical advice."};
  out.textContent="Node ratio "+ratio.toFixed(1)+"% ("+pos+" of "+total+"), threshold "+cut.toFixed(1)+"%. "+verdict;
 };
 $("#lnr55Export").onclick=function(){if(!lastA){$("#lnr55Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-lymph-node-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 pH-partition checker in Simulator */
var b55f=[["ph55Pka","Drug pKa (weak base)",8],["ph55Blood","Blood pH",7.4],["ph55Tumour","Tumour pH",6.5]];
if(block("simulator","ph55","<h3>pH-partition checker — acid locks the packet outside</h3>"+
 '<p class="note">Synthetic model: only the un-ionised share of a weak-base packet crosses cell membranes easily. Acidic tumour fluid ionises more of it, so the crossing share can collapse even when blood levels look fine.</p>'+
 fields(b55f)+'<p><button class="btn gold" id="ph55Run" type="button">Check pH partition</button> <button class="btn ghost" id="ph55Export" type="button">Export pH check</button></p><div id="ph55Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#ph55Run").onclick=function(){
  var pka=num("#ph55Pka"),blood=num("#ph55Blood"),tumour=num("#ph55Tumour"),out=$("#ph55Out");
  if(![pka,blood,tumour].every(isFinite)||pka<0||pka>14||blood<=0||blood>14||tumour<=0||tumour>14){out.textContent="Enter pKa and both pH values within 0 to 14.";lastB=null;return;}
  var uBlood=1/(1+Math.pow(10,pka-blood)),uTumour=1/(1+Math.pow(10,pka-tumour)),ratio=uTumour/uBlood;
  var verdict=ratio<0.5?"ACID-TRAP WARNING: the membrane-crossing share in acidic tumour fluid is under half its blood value in this model, so dose at the rogue cell is far below dose in blood.":"Crossing share is largely preserved in this model — transporters, binding and blood flow still decide how much packet actually enters rogue cells.";
  lastB={kind:"ph-partition-check",at:new Date().toISOString(),pKa:pka,bloodPh:blood,tumourPh:tumour,unionisedBloodPercent:uBlood*100,unionisedTumourPercent:uTumour*100,crossingRatio:ratio,verdict:verdict,caveat:"Synthetic Henderson-Hasselbalch partition model. Real uptake needs transporters, protein binding, perfusion, endocytosis and intracellular pH. Research model only, no treatment advice."};
  out.textContent="Un-ionised share "+(uBlood*100).toFixed(1)+"% in blood vs "+(uTumour*100).toFixed(1)+"% in tumour fluid, crossing ratio "+ratio.toFixed(2)+". "+verdict;
 };
 $("#ph55Export").onclick=function(){if(!lastB){$("#ph55Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-ph-partition-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Muscle-reserve checker in Ageing */
var c55f=[["mus55Now","Muscle mass kg now",28],["mus55Floor","Low-mass threshold kg",20],["mus55Loss","Yearly relative loss percent",1]];
if(block("ageing","mus55","<h3>Muscle-reserve checker — muscle savings spent quietly</h3>"+
 '<p class="note">Teaching model, no dataset claimed: muscle mass falls by a relative percent each year. Strength, balance and recovery draw on this reserve long before the threshold is crossed.</p>'+
 fields(c55f)+'<p><button class="btn gold" id="mus55Run" type="button">Check muscle reserve</button> <button class="btn ghost" id="mus55Export" type="button">Export muscle check</button></p><div id="mus55Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#mus55Run").onclick=function(){
  var now=num("#mus55Now"),floor=num("#mus55Floor"),loss=num("#mus55Loss"),out=$("#mus55Out");
  if(![now,floor,loss].every(isFinite)||floor<=0||floor>=now||loss<=0||loss>=100){out.textContent="Enter threshold below the current muscle mass, and yearly loss between 0 and 100.";lastC=null;return;}
  var years=Math.log(floor/now)/Math.log(1-loss/100);
  var verdict=years<=35?"RESERVE WARNING: muscle savings reach the low-mass line within about three decades in this model, so resistance training, protein and illness recovery decide how much reserve survives.":"Reserve lasts many decades at this loss rate in this model — a single illness or inactive year can spend several years of savings at once.";
  lastC={kind:"muscle-reserve-check",at:new Date().toISOString(),muscleKgNow:now,thresholdKg:floor,yearlyRelativeLossPercent:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching exponential-decline model, no ageing dataset claimed. Real sarcopenia assessment needs strength, gait, DXA/BIA mass, nutrition and comorbidity. Research model only, no medical advice."};
  out.textContent="Muscle "+now.toFixed(1)+" kg to "+floor.toFixed(1)+" kg in about "+years.toFixed(1)+" years at this loss rate. "+verdict;
 };
 $("#mus55Export").onclick=function(){if(!lastC){$("#mus55Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-muscle-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
