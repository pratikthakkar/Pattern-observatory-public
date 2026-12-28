"use strict";
/* Loop 83: albumin-globulin ratio, transdermal patch delivery, baroreflex reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Albumin-globulin checker in Evidence */
var a83f=[["agr83Alb","Albumin g/L",32],["agr83Glob","Globulin g/L",40]];
if(block("evidence","agr83","<h3>Albumin-globulin checker — supply stores versus alarm proteins</h3>"+
 '<p class="note">Teaching model: albumin is a supply store and globulins include alarm proteins. A low ratio can mean stores falling, alarms rising, or both.</p>'+
 fields(a83f)+'<p><button class="btn gold" id="agr83Run" type="button">Check ratio</button> <button class="btn ghost" id="agr83Export" type="button">Export ratio check</button></p><div id="agr83Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#agr83Run").onclick=function(){
  var alb=num("#agr83Alb"),glob=num("#agr83Glob"),out=$("#agr83Out");
  if(![alb,glob].every(isFinite)||alb<=0||glob<=0){out.textContent="Enter albumin and globulin above 0.";lastA=null;return;}
  var ratio=alb/glob;
  var verdict=ratio<1.2?"ALBUMIN-GLOBULIN WARNING: supply stores look low against alarm proteins in this model, so inflammation, nutrition and liver synthesis need audit together.":"Ratio sits at or above the chosen threshold in this model — one ratio still cannot locate the cause.";
  lastA={kind:"albumin-globulin-ratio-check",at:new Date().toISOString(),albuminGL:alb,globulinGL:glob,ratio:ratio,verdict:verdict,caveat:"Teaching albumin-globulin ratio model, not clinical classification. Real assessment needs current guideline rules, trend and clinician review. Research model only, no medical advice."};
  out.textContent="Albumin "+alb.toFixed(1)+" g/L over globulin "+glob.toFixed(1)+" g/L gives ratio "+ratio.toFixed(2)+". "+verdict;
 };
 $("#agr83Export").onclick=function(){if(!lastA){$("#agr83Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-albumin-globulin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Transdermal patch checker in Simulator */
var b83f=[["pat83Flux","Patch flux ug/cm2/hour",2],["pat83Area","Patch area cm2",20],["pat83Hours","Wear hours",12],["pat83Abs","Absorbed share %",50],["pat83Need","Absorbed dose needed mg",0.5]];
if(block("simulator","pat83","<h3>Transdermal patch checker — slow leak through the wall</h3>"+
 '<p class="note">Synthetic model: a patch leaks cargo through skin slowly. Area, wear time and absorbed share decide how much truly arrives.</p>'+
 fields(b83f)+'<p><button class="btn gold" id="pat83Run" type="button">Check patch delivery</button> <button class="btn ghost" id="pat83Export" type="button">Export patch check</button></p><div id="pat83Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#pat83Run").onclick=function(){
  var flux=num("#pat83Flux"),area=num("#pat83Area"),hours=num("#pat83Hours"),abs=num("#pat83Abs"),need=num("#pat83Need"),out=$("#pat83Out");
  if(![flux,area,hours,abs,need].every(isFinite)||flux<=0||area<=0||hours<=0||abs<=0||abs>100||need<=0){out.textContent="Enter flux, area, hours and needed dose above 0, and absorbed share above 0 and at most 100.";lastB=null;return;}
  var kept=flux*area*hours*abs/100/1000, areaNeeded=need*1000/(flux*hours*abs/100);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — skin site, heat and adhesion can still change the leak.":"PATCH WARNING: the slow leak delivers too little in this model, so flux, area, wear time and skin barrier need audit before enlarging the patch.";
  lastB={kind:"transdermal-patch-delivery-check",at:new Date().toISOString(),fluxUgCm2Hour:flux,areaCm2:area,hours:hours,absorbedPct:abs,absorbedMg:kept,neededMg:need,areaNeededCm2:areaNeeded,verdict:verdict,caveat:"Synthetic transdermal patch model. Real delivery depends on formulation, skin, site, heat and adhesion. Research model only, no medical advice."};
  out.textContent="Flux "+flux.toFixed(1)+" ug/cm2/hour over "+area.toFixed(0)+" cm2 for "+hours.toFixed(0)+" hours at "+abs.toFixed(0)+"% absorbed gives "+kept.toFixed(2)+" mg of "+need.toFixed(2)+" mg needed, patch area needed "+areaNeeded.toFixed(1)+" cm2. "+verdict;
 };
 $("#pat83Export").onclick=function(){if(!lastB){$("#pat83Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-transdermal-patch-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Baroreflex reserve checker in Ageing */
var c83f=[["bar83Now","Current baroreflex sensitivity ms/mmHg",12],["bar83Floor","Low reserve threshold ms/mmHg",6],["bar83Loss","Sensitivity loss per year ms/mmHg",0.2]];
if(block("ageing","bar83","<h3>Baroreflex reserve checker — pressure sensors slow</h3>"+
 '<p class="note">Teaching model, no dataset claimed: pressure sensors steady each heartbeat like a thermostat. Treat sensitivity above a low threshold as control reserve.</p>'+
 fields(c83f)+'<p><button class="btn gold" id="bar83Run" type="button">Check control reserve</button> <button class="btn ghost" id="bar83Export" type="button">Export control check</button></p><div id="bar83Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#bar83Run").onclick=function(){
  var now=num("#bar83Now"),floor=num("#bar83Floor"),loss=num("#bar83Loss"),out=$("#bar83Out");
  if(![now,floor,loss].every(isFinite)||now<=0||floor<0||floor>=now||loss<=0){out.textContent="Enter current sensitivity above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-floor)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, pressure control reaches the chosen low threshold within a planning horizon, so fitness, vessel stiffness and autonomic drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — acute illness can still spend control separately.";
  lastC={kind:"baroreflex-reserve-check",at:new Date().toISOString(),currentMsMmHg:now,thresholdMsMmHg:floor,lossPerYearMsMmHg:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching baroreflex reserve model, no dataset claimed. Real assessment needs examination and autonomic testing. Research model only, no medical advice."};
  out.textContent="Sensitivity "+now.toFixed(1)+" to "+floor.toFixed(1)+" ms/mmHg at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#bar83Export").onclick=function(){if(!lastC){$("#bar83Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-baroreflex-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
