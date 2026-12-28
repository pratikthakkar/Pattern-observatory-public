"use strict";
/* Loop 121: ghrelin-albumin ratio, valved holding-chamber delivery, vertical-jump reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Leptin-albumin checker in Evidence */
var a121f=[["ghr121Val","Ghrelin pg/mL",320],["ghr121Alb","Albumin g/L",32]];
if(block("evidence","ghr121","<h3>Ghrelin-albumin ratio checker — hunger signal over supply stores</h3>"+
 '<p class="note">Teaching model: ghrelin is the stomach hunger signal asking for food; albumin is the supply store. A loud hunger signal against thin stores raises the ratio (ghrelin over albumin, teaching units only).</p>'+
 fields(a121f)+'<p><button class="btn gold" id="ghr121Run" type="button">Check ghrelin-albumin ratio</button> <button class="btn ghost" id="ghr121Export" type="button">Export ratio check</button></p><div id="ghr121Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#ghr121Run").onclick=function(){
  var ua=num("#ghr121Val"),alb=num("#ghr121Alb"),out=$("#ghr121Out");
  if(![ua,alb].every(isFinite)||ua<0||alb<=0){out.textContent="Enter ghrelin at least 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua/alb;
  var verdict=ratio>=5?"GHRELIN-ALBUMIN WARNING: the hunger signal is loud against thin stores in this model, so fasting state, sleep, weight change, inflammation and albumin drivers need audit together.":"Ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"ghrelin-albumin-ratio-check",at:new Date().toISOString(),ghrelinPgMl:ua,albuminGL:alb,ratio:ratio,verdict:verdict,caveat:"Teaching ghrelin-albumin ratio model, not clinical classification. Real assessment needs current guideline rules, assay standardisation, fasting and sleep confounders, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="Ghrelin "+ua.toFixed(0)+" pg/mL over albumin "+alb.toFixed(0)+" gives ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#ghr121Export").onclick=function(){if(!lastA){$("#ghr121Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-ghrelin-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Soft-mist inhaler delivery checker in Simulator */
var b121f=[["vhc121Dose","Dose prepared mg",20],["vhc121Ret","Retained share percent",60],["vhc121Abs","Lung-deposited share percent",30],["vhc121Need","Delivered dose needed mg",10]];
if(block("simulator","vhc121","<h3>Valved holding-chamber delivery checker — chamber holding puff cargo for steady inhalation</h3>"+
 '<p class="note">Synthetic model: a valved chamber holds the puff so cargo can be inhaled steadily instead of hitting the throat, then must deposit in the lungs. Retained and deposited shares multiply, so both leaks matter. Research model only — never a dosing guide.</p>'+
 fields(b121f)+'<p><button class="btn gold" id="vhc121Run" type="button">Check valved holding-chamber delivery</button> <button class="btn ghost" id="vhc121Export" type="button">Export delivery check</button></p><div id="vhc121Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#vhc121Run").onclick=function(){
  var dose=num("#vhc121Dose"),ret=num("#vhc121Ret"),abs=num("#vhc121Abs"),need=num("#vhc121Need"),out=$("#vhc121Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — chamber seal, valve movement and airway narrowing can still change arrival.":"VALVED-HOLDING-CHAMBER WARNING: too little cargo arrives in this model, so chamber seal, valve movement, inhalation speed, breath-hold and deposition need audit before raising the dose.";
  lastB={kind:"valved-holding-chamber-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,lungDepositedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic valved holding-chamber delivery model. Real delivery depends on chamber seal, valve movement, inhalation speed, breath-hold, deposition, airway state and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#vhc121Export").onclick=function(){if(!lastB){$("#vhc121Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-valved-holding-chamber-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Single-leg hop reserve checker in Ageing */
var c121f=[["vj121Now","Current vertical jump height cm",40],["vj121Floor","Low threshold cm",15],["vj121Loss","Jump height lost per year cm",0.83]];
if(block("ageing","vj121","<h3>Vertical-jump reserve checker — springing upward against gravity</h3>"+
 '<p class="note">Teaching model, no dataset claimed: jump height above a low threshold is leg power, tendon spring and coordination reserve; pain or fear usually shortens the jump first.</p>'+
 fields(c121f)+'<p><button class="btn gold" id="vj121Run" type="button">Check vertical-jump reserve</button> <button class="btn ghost" id="vj121Export" type="button">Export vertical-jump check</button></p><div id="vj121Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#vj121Run").onclick=function(){
  var now=num("#vj121Now"),wall=num("#vj121Floor"),loss=num("#vj121Loss"),out=$("#vj121Out");
  if(![now,wall,loss].every(isFinite)||now<=0||wall>=now||loss<=0){out.textContent="Enter current vertical jump height above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-wall)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, vertical jumping reaches the chosen low threshold within a planning horizon, so leg power, tendon, joint and coordination drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend vertical-jump reserve separately.";
  lastC={kind:"vertical-jump-reserve-check",at:new Date().toISOString(),currentJumpCm:now,thresholdJumpCm:wall,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching vertical-jump reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Vertical jump "+now.toFixed(0)+" to "+wall.toFixed(0)+" cm at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#vj121Export").onclick=function(){if(!lastC){$("#vj121Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-vertical-jump-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
