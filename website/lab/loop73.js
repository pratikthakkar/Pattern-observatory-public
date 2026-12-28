"use strict";
/* Loop 73: tertiary lymphoid structure density, lymphatic drainage, vestibular reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Tertiary lymphoid structure checker in Evidence */
var a73f=[["tls73Count","Tertiary lymphoid structures counted",6],["tls73Area","Tumour area examined mm2",2],["tls73Cut","High density threshold per mm2",1]];
if(block("evidence","tls73","<h3>Tertiary lymphoid structure checker — police stations built inside the district</h3>"+
 '<p class="note">Teaching model: organised immune clusters inside or near a tumour can act like local training stations. Density in one sampled field is a signal to audit, not proof the whole district is defended.</p>'+
 fields(a73f)+'<p><button class="btn gold" id="tls73Run" type="button">Check TLS density</button> <button class="btn ghost" id="tls73Export" type="button">Export TLS check</button></p><div id="tls73Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#tls73Run").onclick=function(){
  var count=num("#tls73Count"),area=num("#tls73Area"),cut=num("#tls73Cut"),out=$("#tls73Out");
  if(![count,area,cut].every(isFinite)||count<0||area<=0||cut<=0){out.textContent="Enter a structure count at least 0, examined area above 0, and a density threshold above 0.";lastA=null;return;}
  var density=count/area;
  var verdict=density>=cut?"TLS SIGNAL: local immune stations are dense in this sampled field in the model — maturity, location and function still need separate audit.":"TLS density sits below the chosen high threshold in this model — one sampled field still cannot rule out stations elsewhere.";
  lastA={kind:"tertiary-lymphoid-structure-density-check",at:new Date().toISOString(),structureCount:count,areaMm2:area,densityPerMm2:density,thresholdPerMm2:cut,verdict:verdict,caveat:"Teaching tertiary lymphoid structure model, not clinical classification. Real assessment needs current guideline rules, validated markers and pathologist review. Research model only, no medical advice."};
  out.textContent="Structures "+count.toFixed(0)+" in "+area.toFixed(1)+" mm2: TLS density "+density.toFixed(1)+" per mm2, threshold "+cut.toFixed(1)+". "+verdict;
 };
 $("#tls73Export").onclick=function(){if(!lastA){$("#tls73Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-tertiary-lymphoid-structure-density-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Lymphatic drainage checker in Simulator */
var b73f=[["lym73Dose","Injected dose mg",100],["lym73Drain","Share draining to target node percent",2],["lym73Retain","Share retained in node percent",50],["lym73Needed","Node amount needed mg",5]];
if(block("simulator","lym73","<h3>Lymphatic drainage checker — most packets never reach the station</h3>"+
 '<p class="note">Synthetic model: only a share of an injected packet drains to the target lymph node, and only a share of that stays there. Injected dose is not node dose.</p>'+
 fields(b73f)+'<p><button class="btn gold" id="lym73Run" type="button">Check node delivery</button> <button class="btn ghost" id="lym73Export" type="button">Export drainage check</button></p><div id="lym73Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#lym73Run").onclick=function(){
  var dose=num("#lym73Dose"),drain=num("#lym73Drain"),retain=num("#lym73Retain"),needed=num("#lym73Needed"),out=$("#lym73Out");
  if(![dose,drain,retain,needed].every(isFinite)||dose<=0||drain<=0||drain>100||retain<=0||retain>100||needed<=0){out.textContent="Enter dose and needed amount above 0, and drainage and retention shares above 0 and at most 100.";lastB=null;return;}
  var arrived=dose*(drain/100)*(retain/100);
  var doseNeeded=needed/((drain/100)*(retain/100));
  var verdict=arrived>=needed?"Node delivery reaches the needed amount in this synthetic model — identity, timing and real biodistribution still need separate audit.":"DRAINAGE WARNING: drainage and retention losses compound in this model, so the injected dose is a misleading success signal.";
  lastB={kind:"lymphatic-drainage-check",at:new Date().toISOString(),injectedDoseMg:dose,drainagePercent:drain,retentionPercent:retain,nodeAmountMg:arrived,neededMg:needed,injectedDoseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic lymphatic drainage model. Real delivery needs validated biodistribution studies. Research model only, no medical advice."};
  out.textContent="Injected "+dose.toFixed(0)+" mg with "+drain.toFixed(1)+"% drainage and "+retain.toFixed(0)+"% retention arrives at "+arrived.toFixed(1)+" mg of "+needed.toFixed(0)+" mg needed; injected dose needed "+doseNeeded.toFixed(0)+" mg. "+verdict;
 };
 $("#lym73Export").onclick=function(){if(!lastB){$("#lym73Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-lymphatic-drainage-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Vestibular reserve checker in Ageing */
var c73f=[["ves73Now","Current vestibular gain",0.95],["ves73Floor","Low gain threshold",0.7],["ves73Loss","Gain loss per year",0.008]];
if(block("ageing","ves73","<h3>Vestibular-reserve checker — the inner gyroscope drifts</h3>"+
 '<p class="note">Teaching model, no dataset claimed: the inner ear gyroscope keeps gaze steady while the head moves. Treat the gap above a low-gain threshold as vestibular reserve.</p>'+
 fields(c73f)+'<p><button class="btn gold" id="ves73Run" type="button">Check vestibular reserve</button> <button class="btn ghost" id="ves73Export" type="button">Export vestibular check</button></p><div id="ves73Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#ves73Run").onclick=function(){
  var now=num("#ves73Now"),floor=num("#ves73Floor"),loss=num("#ves73Loss"),out=$("#ves73Out");
  if(![now,floor,loss].every(isFinite)||now<=0||floor<0||floor>=now||loss<=0){out.textContent="Enter a current gain above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-floor)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, the inner gyroscope reaches the chosen low threshold within a planning horizon, so balance checks could flag platform change early.":"Reserve lasts many decades at this teaching loss rate — infection, medicines and inner-ear disease can still disturb the gyroscope separately.";
  lastC={kind:"vestibular-reserve-check",at:new Date().toISOString(),currentGain:now,thresholdGain:floor,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching vestibular reserve model, no dataset claimed. Real assessment needs validated vestibular testing and clinical examination. Research model only, no medical advice."};
  out.textContent="Gain "+now.toFixed(2)+" to "+floor.toFixed(2)+" at "+loss.toFixed(3)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#ves73Export").onclick=function(){if(!lastC){$("#ves73Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-vestibular-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
