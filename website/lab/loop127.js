"use strict";
/* Loop 127: irisin-albumin ratio, breath-enhanced nebuliser delivery, lateral-reach reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Irisin-albumin checker in Evidence */
var a127f=[["iri127Val","Irisin ng/mL",32],["iri127Alb","Albumin g/L",32]];
if(block("evidence","iri127","<h3>Irisin-albumin ratio checker — muscle messenger signal over supply stores</h3>"+
 '<p class="note">Teaching model: irisin is a messenger released by exercising muscle; albumin is the supply store. Irisin x10 over albumin is an arbitrary teaching scaling only, so a loud muscle messenger signal against thin stores raises the scaled ratio.</p>'+
 fields(a127f)+'<p><button class="btn gold" id="iri127Run" type="button">Check irisin-albumin ratio</button> <button class="btn ghost" id="iri127Export" type="button">Export ratio check</button></p><div id="iri127Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#iri127Run").onclick=function(){
  var ua=num("#iri127Val"),alb=num("#iri127Alb"),out=$("#iri127Out");
  if(![ua,alb].every(isFinite)||ua<=0||alb<=0){out.textContent="Enter irisin above 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua*10/alb;
  var verdict=ratio>=5?"IRISIN-ALBUMIN WARNING: the muscle messenger signal is loud against thin stores in this model, so recent exercise, muscle mass, inflammation, assay method and albumin drivers need audit together.":"Scaled ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"irisin-albumin-ratio-check",at:new Date().toISOString(),irisinNgMl:ua,albuminGL:alb,scaledRatio:ratio,verdict:verdict,caveat:"Teaching irisin-albumin scaled-ratio model with arbitrary x10 scaling, not clinical classification. Real assessment needs current guideline rules, assay standardisation, exercise timing, muscle and inflammatory confounders, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="Irisin "+ua.toFixed(0)+" x10 over albumin "+alb.toFixed(0)+" gives scaled ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#iri127Export").onclick=function(){if(!lastA){$("#iri127Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-irisin-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Breath-enhanced nebuliser delivery checker in Simulator */
var b127f=[["ben127Dose","Dose prepared mg",20],["ben127Ret","Retained share percent",60],["ben127Abs","Lung-deposited share percent",30],["ben127Need","Delivered dose needed mg",10]];
if(block("simulator","ben127","<h3>Breath-enhanced nebuliser delivery checker — inhalation drawing extra mist in</h3>"+
 '<p class="note">Synthetic model: inhalation pulls extra mist from vents, then cargo must deposit in the lungs. Retained and deposited shares multiply, so inspiratory flow, vent opening, particle size and deposition all matter. Research model only — never a dosing guide.</p>'+
 fields(b127f)+'<p><button class="btn gold" id="ben127Run" type="button">Check breath-enhanced nebuliser delivery</button> <button class="btn ghost" id="ben127Export" type="button">Export delivery check</button></p><div id="ben127Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#ben127Run").onclick=function(){
  var dose=num("#ben127Dose"),ret=num("#ben127Ret"),abs=num("#ben127Abs"),need=num("#ben127Need"),out=$("#ben127Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — inspiratory flow, vent opening and airway narrowing can still change arrival.":"BREATH-ENHANCED-NEBULISER WARNING: too little cargo arrives in this model, so inspiratory flow, vent opening, particle size, residual volume and deposition need audit before raising the dose.";
  lastB={kind:"breath-enhanced-nebuliser-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,lungDepositedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic breath-enhanced nebuliser delivery model. Real delivery depends on inspiratory flow, vent opening, particle size, residual volume, deposition, airway state and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#ben127Export").onclick=function(){if(!lastB){$("#ben127Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-breath-enhanced-nebuliser-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Lateral reach reserve checker in Ageing */
var c127f=[["lr127Now","Current lateral reach cm",40],["lr127Floor","Low threshold cm",15],["lr127Loss","Centimetres lost per year",0.83]];
if(block("ageing","lr127","<h3>Lateral-reach reserve checker — reaching sideways without stepping</h3>"+
 '<p class="note">Teaching model, no dataset claimed: sideways reach centimetres above a low threshold are hip, trunk, ankle and confidence reserve; pain or fear usually shortens the reach first.</p>'+
 fields(c127f)+'<p><button class="btn gold" id="lr127Run" type="button">Check lateral-reach reserve</button> <button class="btn ghost" id="lr127Export" type="button">Export lateral-reach check</button></p><div id="lr127Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#lr127Run").onclick=function(){
  var now=num("#lr127Now"),wall=num("#lr127Floor"),loss=num("#lr127Loss"),out=$("#lr127Out");
  if(![now,wall,loss].every(isFinite)||now<=0||wall>=now||loss<=0){out.textContent="Enter current lateral reach cm above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-wall)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, lateral reach reaches the chosen low threshold within a planning horizon, so hip, trunk, ankle and confidence drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend reach reserve separately.";
  lastC={kind:"lateral-reach-reserve-check",at:new Date().toISOString(),currentSeconds:now,thresholdSeconds:wall,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching lateral-reach reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Lateral reach "+now.toFixed(0)+" to "+wall.toFixed(0)+" at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#lr127Export").onclick=function(){if(!lastC){$("#lr127Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-lateral-reach-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
