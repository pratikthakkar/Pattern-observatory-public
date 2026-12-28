"use strict";
/* Loop 130: myostatin-albumin ratio, flow-triggered nebuliser delivery, diagonal-reach reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Myostatin-albumin checker in Evidence */
var a130f=[["myo130Val","Myostatin pg/mL",32],["myo130Alb","Albumin g/L",32]];
if(block("evidence","myo130","<h3>Myostatin-albumin ratio checker — muscle-brake signal over supply stores</h3>"+
 '<p class="note">Teaching model: myostatin is a muscle-brake signal that limits muscle growth; albumin is the supply store. Myostatin x10 over albumin is an arbitrary teaching scaling only, so a strong muscle brake against thin stores raises the scaled ratio.</p>'+
 fields(a130f)+'<p><button class="btn gold" id="myo130Run" type="button">Check myostatin-albumin ratio</button> <button class="btn ghost" id="myo130Export" type="button">Export ratio check</button></p><div id="myo130Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#myo130Run").onclick=function(){
  var ua=num("#myo130Val"),alb=num("#myo130Alb"),out=$("#myo130Out");
  if(![ua,alb].every(isFinite)||ua<=0||alb<=0){out.textContent="Enter myostatin above 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua*10/alb;
  var verdict=ratio>=5?"MYOSTATIN-ALBUMIN WARNING: the muscle brake is strong against thin stores in this model, so muscle mass, activity, illness, assay method and albumin drivers need audit together.":"Scaled ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"myostatin-albumin-ratio-check",at:new Date().toISOString(),myostatinPgMl:ua,albuminGL:alb,scaledRatio:ratio,verdict:verdict,caveat:"Teaching myostatin-albumin scaled-ratio model with arbitrary x10 scaling, not clinical classification. Real assessment needs current guideline rules, assay standardisation, muscle mass, activity, illness and inflammatory confounders, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="Myostatin "+ua.toFixed(0)+" x10 over albumin "+alb.toFixed(0)+" gives scaled ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#myo130Export").onclick=function(){if(!lastA){$("#myo130Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-myostatin-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Flow-triggered nebuliser delivery checker in Simulator */
var b130f=[["flo130Dose","Dose prepared mg",20],["flo130Ret","Retained share percent",60],["flo130Abs","Lung-deposited share percent",30],["flo130Need","Delivered dose needed mg",10]];
if(block("simulator","flo130","<h3>Flow-triggered nebuliser delivery checker — mist starts when inspiratory flow crosses a threshold</h3>"+
 '<p class="note">Synthetic model: mist starts only when inspiratory flow crosses a trigger threshold, then cargo must deposit in the lungs. Retained and deposited shares multiply, so trigger threshold, flow rise time, particle size and deposition all matter. Research model only — never a dosing guide.</p>'+
 fields(b130f)+'<p><button class="btn gold" id="flo130Run" type="button">Check flow-triggered nebuliser delivery</button> <button class="btn ghost" id="flo130Export" type="button">Export delivery check</button></p><div id="flo130Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#flo130Run").onclick=function(){
  var dose=num("#flo130Dose"),ret=num("#flo130Ret"),abs=num("#flo130Abs"),need=num("#flo130Need"),out=$("#flo130Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — trigger threshold, flow rise time and airway narrowing can still change arrival.":"FLOW-TRIGGERED-NEBULISER WARNING: too little cargo arrives in this model, so trigger threshold, flow rise time, particle size, sensor delay and deposition need audit before raising the dose.";
  lastB={kind:"flow-triggered-nebuliser-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,lungDepositedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic flow-triggered nebuliser delivery model. Real delivery depends on trigger threshold, flow rise time, particle size, sensor delay, deposition, airway state and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#flo130Export").onclick=function(){if(!lastB){$("#flo130Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-flow-triggered-nebuliser-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Diagonal reach reserve checker in Ageing */
var c130f=[["dr130Now","Current diagonal reach cm",40],["dr130Floor","Low threshold cm",15],["dr130Loss","Centimetres lost per year",0.83]];
if(block("ageing","dr130","<h3>Diagonal-reach reserve checker — reaching diagonally across the body without turning or stepping</h3>"+
 '<p class="note">Teaching model, no dataset claimed: diagonal reach centimetres above a low threshold are shoulder, trunk rotation and balance reserve; stiffness or fear usually shortens the reach first.</p>'+
 fields(c130f)+'<p><button class="btn gold" id="dr130Run" type="button">Check diagonal-reach reserve</button> <button class="btn ghost" id="dr130Export" type="button">Export diagonal-reach check</button></p><div id="dr130Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#dr130Run").onclick=function(){
  var now=num("#dr130Now"),wall=num("#dr130Floor"),loss=num("#dr130Loss"),out=$("#dr130Out");
  if(![now,wall,loss].every(isFinite)||now<=0||wall>=now||loss<=0){out.textContent="Enter current diagonal reach cm above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-wall)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, diagonal reach reaches the chosen low threshold within a planning horizon, so shoulder, trunk rotation and balance drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend reach reserve separately.";
  lastC={kind:"diagonal-reach-reserve-check",at:new Date().toISOString(),currentSeconds:now,thresholdSeconds:wall,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching diagonal-reach reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Diagonal reach "+now.toFixed(0)+" to "+wall.toFixed(0)+" at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#dr130Export").onclick=function(){if(!lastC){$("#dr130Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-diagonal-reach-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
