"use strict";
/* Loop 60: necrosis share, bispecific engager, reaction-time reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Necrosis share checker in Evidence */
var a60f=[["nec60Area","Necrotic area units",35],["nec60Total","Total tumour area units",100],["nec60Cut","High-necrosis threshold percent",20]];
if(block("evidence","nec60","<h3>Necrosis share checker — dead districts tell a growth story</h3>"+
 '<p class="note">Teaching model: measure what share of the tumour area is dead tissue. Large dead districts often mean growth outran the blood supply, leaving hypoxic rims where rogue cells hide and packets arrive poorly.</p>'+
 fields(a60f)+'<p><button class="btn gold" id="nec60Run" type="button">Check necrosis share</button> <button class="btn ghost" id="nec60Export" type="button">Export necrosis check</button></p><div id="nec60Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#nec60Run").onclick=function(){
  var area=num("#nec60Area"),total=num("#nec60Total"),cut=num("#nec60Cut"),out=$("#nec60Out");
  if(![area,total,cut].every(isFinite)||total<=0||area<0||area>total||cut<=0||cut>100){out.textContent="Enter total tumour area above 0, necrotic area from 0 to no more than total area, and threshold percent above 0 and at most 100.";lastA=null;return;}
  var pct=100*area/total;
  var verdict=pct>=cut?"NECROSIS WARNING: a large share of the mass is dead district in this model, so living rogue cells likely cluster in stressed rims that blood-borne packets reach unevenly.":"Necrotic share sits below the chosen high threshold in this model — sampling site and treatment effect can still make one slice look cleaner than the whole neighbourhood.";
  lastA={kind:"necrosis-share-check",at:new Date().toISOString(),necroticArea:area,totalArea:total,necroticPercent:pct,thresholdPercent:cut,verdict:verdict,caveat:"Teaching necrotic-share model, not clinical classification. Real assessment needs current guideline rules, tumour type, treatment effect, sampling and pathologist review. Research model only, no medical advice."};
  out.textContent="Necrotic area "+area.toFixed(0)+" of "+total.toFixed(0)+" area units ("+pct.toFixed(1)+"%), threshold "+cut.toFixed(1)+"%. "+verdict;
 };
 $("#nec60Export").onclick=function(){if(!lastA){$("#nec60Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-necrosis-share-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Bispecific engager checker in Simulator */
var b60f=[["eng60T","Police T cells available",100000000],["eng60Tumour","Rogue cells to clear",1000000000],["eng60Kills","Kills per engaged T cell",5],["eng60Engage","T cells successfully engaged percent",50],["eng60Need","Rogue cells that must be killed percent",90]];
if(block("simulator","eng60","<h3>Bispecific engager checker — one hand on police, one hand on rogue</h3>"+
 '<p class="note">Synthetic model: a two-handed packet holds a police T cell against a rogue cell so the police can kill. The audit question is arithmetic: are there enough engaged police, each killing enough times, for the whole rogue population?</p>'+
 fields(b60f)+'<p><button class="btn gold" id="eng60Run" type="button">Check engager arithmetic</button> <button class="btn ghost" id="eng60Export" type="button">Export engager check</button></p><div id="eng60Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#eng60Run").onclick=function(){
  var t=num("#eng60T"),tumour=num("#eng60Tumour"),kills=num("#eng60Kills"),engage=num("#eng60Engage"),need=num("#eng60Need"),out=$("#eng60Out");
  if(![t,tumour,kills,engage,need].every(isFinite)||t<=0||tumour<=0||kills<=0||engage<=0||engage>100||need<=0||need>100){out.textContent="Enter T cells, rogue cells and kills per T cell above 0, with engaged and needed percents above 0 and at most 100.";lastB=null;return;}
  var killed=Math.min(tumour,t*engage/100*kills),pct=100*killed/tumour,tNeeded=tumour*need/100/(engage/100*kills);
  var verdict=pct<need?"ENGAGER WARNING: even perfect hand-holding cannot clear the needed share in this model — too few engaged police or too few kills each leaves a surviving rogue remainder.":"Killed share clears the needed bar in this model — exhaustion, badge loss, neighbourhood access and cytokine safety still decide whether arithmetic becomes outcome.";
  lastB={kind:"bispecific-engager-check",at:new Date().toISOString(),tCells:t,rogueCells:tumour,killsPerTCell:kills,engagedPercent:engage,killedCells:killed,killedPercent:pct,neededPercent:need,tCellsNeeded:tNeeded,verdict:verdict,caveat:"Synthetic effector-arithmetic model. Real engager behaviour needs trafficking, exhaustion, antigen density, cytokine release and resistance. Research model only, no treatment advice."};
  out.textContent="Killed "+killed.toExponential(2)+" of "+tumour.toExponential(2)+" rogue cells ("+pct.toFixed(1)+"%), needed "+need.toFixed(0)+"%, T cells needed "+tNeeded.toExponential(2)+" at this engagement and kill rate. "+verdict;
 };
 $("#eng60Export").onclick=function(){if(!lastB){$("#eng60Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-bispecific-engager-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Reaction-time reserve checker in Ageing */
var c60f=[["rea60Now","Reaction time now milliseconds",250],["rea60Ceil","Concern threshold milliseconds",350],["rea60Loss","Yearly slowing milliseconds",3]];
if(block("ageing","rea60","<h3>Reaction-time reserve checker — the brake pedal of the nervous system</h3>"+
 '<p class="note">Teaching model, no dataset claimed: reaction time lengthens by a fixed amount each year. Eyes, nerves, muscle and decision speed all report into this one stopwatch.</p>'+
 fields(c60f)+'<p><button class="btn gold" id="rea60Run" type="button">Check reaction reserve</button> <button class="btn ghost" id="rea60Export" type="button">Export reaction check</button></p><div id="rea60Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#rea60Run").onclick=function(){
  var now=num("#rea60Now"),ceil=num("#rea60Ceil"),loss=num("#rea60Loss"),out=$("#rea60Out");
  if(![now,ceil,loss].every(isFinite)||now<=0||ceil<=now||loss<=0){out.textContent="Enter current reaction milliseconds above 0, threshold above the current value, and yearly slowing above 0.";lastC=null;return;}
  var years=(ceil-now)/loss;
  var verdict=years<=35?"RESERVE WARNING: reaction time reaches the concern line within about three decades in this model, so sleep, practice, vision and strength are safety equipment, not extras.":"Reserve lasts many decades at this slowing rate in this model — illness, sedating medicines or inactivity can spend years of reserve at once.";
  lastC={kind:"reaction-time-reserve-check",at:new Date().toISOString(),reactionMsNow:now,thresholdMs:ceil,yearlySlowingMs:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching linear-slowing model, no ageing dataset claimed. Real assessment needs vision, sleep, medicines, neurology and task type. Research model only, no medical advice."};
  out.textContent="Reaction time "+now.toFixed(0)+" to "+ceil.toFixed(0)+" milliseconds in about "+years.toFixed(1)+" years at this slowing rate. "+verdict;
 };
 $("#rea60Export").onclick=function(){if(!lastC){$("#rea60Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-reaction-time-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
