"use strict";
/* Loop 152: 24,25-dihydroxyvitamin D-albumin ratio, hand-crank nebuliser delivery, wrist radial deviation reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 24,25-dihydroxyvitamin D-albumin checker in Evidence */
var a152f=[["dhd152Val","24,25-dihydroxyvitamin D ng/mL",32],["dhd152Alb","Albumin g/L",32]];
if(block("evidence","dhd152","<h3>24,25-dihydroxyvitamin D-albumin ratio checker — breakdown vitamin D signal over supply stores</h3>"+
 '<p class="note">Teaching model: 24,25-dihydroxyvitamin D is the breakdown form of vitamin D; albumin is the supply store. 24,25-dihydroxyvitamin D x10 over albumin is an arbitrary teaching scaling only, so a strong breakdown vitamin D signal against thin stores raises the scaled ratio.</p>'+
 fields(a152f)+'<p><button class="btn gold" id="dhd152Run" type="button">Check 24,25-dihydroxyvitamin D-albumin ratio</button> <button class="btn ghost" id="dhd152Export" type="button">Export ratio check</button></p><div id="dhd152Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#dhd152Run").onclick=function(){
  var ua=num("#dhd152Val"),alb=num("#dhd152Alb"),out=$("#dhd152Out");
  if(![ua,alb].every(isFinite)||ua<=0||alb<=0){out.textContent="Enter 24,25-dihydroxyvitamin D above 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua*10/alb;
  var verdict=ratio>=5?"24-25-DIHYDROXYVITAMIN-D-ALBUMIN WARNING: the breakdown vitamin D signal is strong against thin stores in this model, so calcium, phosphate, PTH, 25-hydroxyvitamin D, calcitriol, kidney function, season, assay method and albumin drivers need audit together.":"Scaled ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"24-25-dihydroxyvitamin-d-albumin-ratio-check",at:new Date().toISOString(),dihydroxyVitaminDNgMl:ua,albuminGL:alb,scaledRatio:ratio,verdict:verdict,caveat:"Teaching 24,25-dihydroxyvitamin D-albumin scaled-ratio model with arbitrary x10 scaling, not clinical classification. Real assessment needs current guideline rules, assay standardisation, calcium, phosphate, PTH, 25-hydroxyvitamin D, calcitriol, kidney, season and supplement context, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="24,25-dihydroxyvitamin D "+ua.toFixed(0)+" x10 over albumin "+alb.toFixed(0)+" gives scaled ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#dhd152Export").onclick=function(){if(!lastA){$("#dhd152Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-24-25-dihydroxyvitamin-d-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Hand-crank nebuliser delivery checker in Simulator */
var b152f=[["crk152Dose","Dose prepared mg",20],["crk152Ret","Retained share percent",60],["crk152Abs","Lung-deposited share percent",30],["crk152Need","Delivered dose needed mg",10]];
if(block("simulator","crk152","<h3>Hand-crank nebuliser delivery checker — hand cranking drives the mist</h3>"+
 '<p class="note">Synthetic model: hand cranking drives the mist, so crank speed, pauses and breathing pattern can waste mist before only the retained share deposits in the lungs. Retained and deposited shares multiply, so crank speed, timing and deposition all matter. Research model only — never a dosing guide.</p>'+
 fields(b152f)+'<p><button class="btn gold" id="crk152Run" type="button">Check hand-crank nebuliser delivery</button> <button class="btn ghost" id="crk152Export" type="button">Export delivery check</button></p><div id="crk152Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#crk152Run").onclick=function(){
  var dose=num("#crk152Dose"),ret=num("#crk152Ret"),abs=num("#crk152Abs"),need=num("#crk152Need"),out=$("#crk152Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — circuit leak and airway narrowing can still change arrival.":"HAND-CRANK-NEBULISER WARNING: too little cargo arrives in this model, so crank speed, timing, particle size and deposition need audit before raising the dose.";
  lastB={kind:"hand-crank-nebuliser-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,lungDepositedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic hand-crank nebuliser delivery model. Real delivery depends on crank speed, timing, particle size, breathing pattern, deposition, airway state and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#crk152Export").onclick=function(){if(!lastB){$("#crk152Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-hand-crank-nebuliser-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Wrist radial deviation reserve checker in Ageing */
var c152f=[["wrd152Now","Current wrist radial deviation cm",40],["wrd152Floor","Low threshold cm",15],["wrd152Loss","Centimetres lost per year",0.83]];
if(block("ageing","wrd152","<h3>Wrist radial deviation reserve checker — thumb-side bending measured at the wrist</h3>"+
 '<p class="note">Teaching model, no dataset claimed: wrist radial deviation centimetres above a low threshold are thumb-side wrist reserve; radial wrist muscle weakness or wrist stiffness usually shortens the movement first.</p>'+
 fields(c152f)+'<p><button class="btn gold" id="wrd152Run" type="button">Check wrist radial deviation reserve</button> <button class="btn ghost" id="wrd152Export" type="button">Export wrist radial deviation check</button></p><div id="wrd152Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#wrd152Run").onclick=function(){
  var now=num("#wrd152Now"),wall=num("#wrd152Floor"),loss=num("#wrd152Loss"),out=$("#wrd152Out");
  if(![now,wall,loss].every(isFinite)||now<=0||wall>=now||loss<=0){out.textContent="Enter current wrist radial deviation cm above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-wall)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, wrist radial deviation reaches the chosen low threshold within a planning horizon, so radial wrist muscles, wrist capsule and tendon drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend wrist reserve separately.";
  lastC={kind:"wrist-radial-deviation-reserve-check",at:new Date().toISOString(),currentCm:now,thresholdCm:wall,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching wrist radial deviation reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Wrist radial deviation "+now.toFixed(0)+" to "+wall.toFixed(0)+" at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#wrd152Export").onclick=function(){if(!lastC){$("#wrd152Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-wrist-radial-deviation-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
