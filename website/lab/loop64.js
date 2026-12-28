"use strict";
/* Loop 64: serosal invasion, NK serial killing, taste reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Serosal-invasion checker in Evidence */
var a64f=[["ser64Invaded","Serosal segments invaded",7],["ser64Examined","Serosal segments examined",20],["ser64Cut","High invaded-share threshold percent",25]];
if(block("evidence","ser64","<h3>Serosal-invasion checker — rogue cells reach the outer wall</h3>"+
 '<p class="note">Teaching model: the serosa is the shiny outer wall of an organ district. When rogue cells breach it, they gain a route into the surrounding cavity, so the invaded share of examined wall matters.</p>'+
 fields(a64f)+'<p><button class="btn gold" id="ser64Run" type="button">Check outer wall</button> <button class="btn ghost" id="ser64Export" type="button">Export serosal check</button></p><div id="ser64Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#ser64Run").onclick=function(){
  var invaded=num("#ser64Invaded"),examined=num("#ser64Examined"),cut=num("#ser64Cut"),out=$("#ser64Out");
  if(![invaded,examined,cut].every(isFinite)||invaded<0||examined<=0||invaded>examined||Math.floor(invaded)!==invaded||Math.floor(examined)!==examined||cut<=0||cut>100){out.textContent="Enter whole invaded and examined segment counts with invaded no more than examined, examined above 0, and threshold percent above 0 and at most 100.";lastA=null;return;}
  var pct=100*invaded/examined;
  var verdict=pct>=cut?"SEROSAL WARNING: a large share of the examined outer wall is breached in this model, so cavity-facing spread routes need explicit audit, not just tumour size.":"Invaded share sits below the chosen high threshold in this model — even one breach can matter, and unexamined wall stays unobserved.";
  lastA={kind:"serosal-invasion-check",at:new Date().toISOString(),invadedSegments:invaded,examinedSegments:examined,invadedSharePercent:pct,thresholdPercent:cut,verdict:verdict,caveat:"Teaching serosal-invasion model, not clinical classification. Real assessment needs current guideline rules, organ site, sampling and pathologist review. Research model only, no medical advice."};
  out.textContent="Serosal segments invaded "+invaded.toFixed(0)+" of "+examined.toFixed(0)+" examined ("+pct.toFixed(1)+"%), threshold "+cut.toFixed(1)+"%. "+verdict;
 };
 $("#ser64Export").onclick=function(){if(!lastA){$("#ser64Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-serosal-invasion-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 NK serial-killing checker in Simulator */
var b64f=[["nk64Cells","NK cells",200000000],["nk64Active","NK cells that engage percent",60],["nk64Kills","Rogue cells killed per active NK cell",4],["nk64Rogue","Rogue cells",1000000000],["nk64Need","Rogue cells that must be killed percent",90]];
if(block("simulator","nk64","<h3>NK serial-killing checker — patrol officers, one rogue at a time</h3>"+
 '<p class="note">Synthetic model: natural killer (NK) cells patrol without needing a specific badge lesson, but each officer can only handle a few rogue cells before tiring. Headcount times kills each sets the ceiling.</p>'+
 fields(b64f)+'<p><button class="btn gold" id="nk64Run" type="button">Check patrol ceiling</button> <button class="btn ghost" id="nk64Export" type="button">Export NK check</button></p><div id="nk64Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#nk64Run").onclick=function(){
  var nk=num("#nk64Cells"),active=num("#nk64Active"),kills=num("#nk64Kills"),rogue=num("#nk64Rogue"),need=num("#nk64Need"),out=$("#nk64Out");
  if(![nk,active,kills,rogue,need].every(isFinite)||nk<=0||active<0||active>100||kills<=0||rogue<=0||need<=0||need>100){out.textContent="Enter NK and rogue cells above 0, kills per NK cell above 0, and engaged and needed percentages from 0 to 100, with needed above 0.";lastB=null;return;}
  var killed=Math.min(rogue,nk*active/100*kills);
  var killedPct=100*killed/rogue;
  var neededNk=active>0?rogue*need/100/(active/100*kills):Infinity;
  var verdict=killedPct>=need?"Patrol clears the needed bar in this synthetic NK model — exhaustion, inhibitory signals and sanctuary districts still need separate audits.":"NK WARNING: patrol headcount times serial kills leaves a large rogue remainder in this model; engagement share and per-officer stamina cap the result.";
  lastB={kind:"nk-serial-killing-check",at:new Date().toISOString(),nkCells:nk,engagedPercent:active,killsPerActiveNk:kills,rogueCells:rogue,killedCells:killed,killedPercent:killedPct,neededPercent:need,neededNkCells:neededNk,verdict:verdict,caveat:"Synthetic NK serial-killing model. Real activity needs receptor balance, cytokine support, exhaustion, trafficking and measured killing. Research model only, no medical advice."};
  out.textContent="Killed "+killedPct.toFixed(1)+"% of rogue cells ("+Math.round(killed).toLocaleString("en-US")+" cells), needed "+need.toFixed(1)+"%; NK cells needed "+(isFinite(neededNk)?neededNk.toExponential(2):"impossible at zero engagement")+". "+verdict;
 };
 $("#nk64Export").onclick=function(){if(!lastB){$("#nk64Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-nk-serial-killing-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Taste reserve checker in Ageing */
var c64f=[["tas64Now","Current taste score",30],["tas64Floor","Low-score threshold",20],["tas64Loss","Score loss per year",0.33]];
if(block("ageing","tas64","<h3>Taste reserve checker — the tongue sensor panel</h3>"+
 '<p class="note">Teaching model, no dataset claimed: taste buds are a sensor panel that quietly renews itself. Treat the gap above a low-score threshold as reserve for appetite and nutrition.</p>'+
 fields(c64f)+'<p><button class="btn gold" id="tas64Run" type="button">Check taste reserve</button> <button class="btn ghost" id="tas64Export" type="button">Export taste check</button></p><div id="tas64Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#tas64Run").onclick=function(){
  var now=num("#tas64Now"),floor=num("#tas64Floor"),loss=num("#tas64Loss"),out=$("#tas64Out");
  if(![now,floor,loss].every(isFinite)||now<0||floor<0||floor>=now||loss<=0){out.textContent="Enter a current score above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-floor)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, the tongue sensor panel reaches the chosen low-score threshold within a planning horizon, so appetite and nutrition checks could flag platform change early.":"Reserve lasts many decades at this teaching loss rate — medicines, dry mouth and illness can still move the reading suddenly.";
  lastC={kind:"taste-reserve-check",at:new Date().toISOString(),currentScore:now,thresholdScore:floor,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching taste-reserve model, no dataset claimed. Real assessment needs validated taste testing, saliva, medicine and nutrition context. Research model only, no medical advice."};
  out.textContent="Taste score "+now.toFixed(1)+" to "+floor.toFixed(1)+" at "+loss.toFixed(2)+" points/year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#tas64Export").onclick=function(){if(!lastC){$("#tas64Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-taste-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
