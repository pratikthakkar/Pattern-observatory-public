"use strict";
/* Loop 157: 25-hydroxyvitamin D2-albumin ratio, acoustic nebuliser delivery, thumb flexion reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 25-hydroxyvitamin D2-albumin checker in Evidence */
var a157f=[["d2a157Val","25-hydroxyvitamin D2 ng/mL",32],["d2a157Alb","Albumin g/L",32]];
if(block("evidence","d2a157","<h3>25-hydroxyvitamin D2-albumin ratio checker — ergocalciferol-derived storage signal over supply stores</h3>"+
 '<p class="note">Teaching model: 25-hydroxyvitamin D2 is the ergocalciferol-derived storage form measured in blood; albumin is the supply store. 25-hydroxyvitamin D2 x10 over albumin is an arbitrary teaching scaling only, so a strong ergocalciferol-derived storage signal against thin stores raises the scaled ratio.</p>'+
 fields(a157f)+'<p><button class="btn gold" id="d2a157Run" type="button">Check 25-hydroxyvitamin D2-albumin ratio</button> <button class="btn ghost" id="d2a157Export" type="button">Export ratio check</button></p><div id="d2a157Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#d2a157Run").onclick=function(){
  var ua=num("#d2a157Val"),alb=num("#d2a157Alb"),out=$("#d2a157Out");
  if(![ua,alb].every(isFinite)||ua<=0||alb<=0){out.textContent="Enter 25-hydroxyvitamin D2 above 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua*10/alb;
  var verdict=ratio>=5?"25-HYDROXYVITAMIN-D2-ALBUMIN WARNING: the ergocalciferol-derived storage signal is strong against thin stores in this model, so total 25-hydroxyvitamin D, D3 share, binding protein, calcium, PTH, liver and kidney function, assay method and albumin drivers need audit together.":"Scaled ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"25-hydroxyvitamin-d2-albumin-ratio-check",at:new Date().toISOString(),vitaminD2NgMl:ua,albuminGL:alb,scaledRatio:ratio,verdict:verdict,caveat:"Teaching 25-hydroxyvitamin D2-albumin scaled-ratio model with arbitrary x10 scaling, not clinical classification. Real assessment needs current guideline rules, assay standardisation, total 25-hydroxyvitamin D, D3 share, binding protein, calcium, PTH, liver and kidney function, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="25-hydroxyvitamin D2 "+ua.toFixed(0)+" x10 over albumin "+alb.toFixed(0)+" gives scaled ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#d2a157Export").onclick=function(){if(!lastA){$("#d2a157Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-25-hydroxyvitamin-d2-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Acoustic nebuliser delivery checker in Simulator */
var b157f=[["acn157Dose","Dose prepared mg",20],["acn157Ret","Retained share percent",60],["acn157Abs","Lung-deposited share percent",30],["acn157Need","Delivered dose needed mg",10]];
if(block("simulator","acn157","<h3>Acoustic nebuliser delivery checker — sound waves shake liquid into mist</h3>"+
 '<p class="note">Synthetic model: sound waves shake liquid into mist, so frequency, coupling and breathing pattern can waste mist before only the retained share deposits in the lungs. Retained and deposited shares multiply, so frequency, timing and deposition all matter. Research model only — never a dosing guide.</p>'+
 fields(b157f)+'<p><button class="btn gold" id="acn157Run" type="button">Check acoustic nebuliser delivery</button> <button class="btn ghost" id="acn157Export" type="button">Export delivery check</button></p><div id="acn157Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#acn157Run").onclick=function(){
  var dose=num("#acn157Dose"),ret=num("#acn157Ret"),abs=num("#acn157Abs"),need=num("#acn157Need"),out=$("#acn157Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — coupling loss and airway narrowing can still change arrival.":"ACOUSTIC-NEBULISER WARNING: too little cargo arrives in this model, so acoustic frequency, coupling, timing, particle size and deposition need audit before raising the dose.";
  lastB={kind:"acoustic-nebuliser-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,lungDepositedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic acoustic nebuliser delivery model. Real delivery depends on acoustic frequency, coupling, timing, particle size, breathing pattern, deposition, airway state and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#acn157Export").onclick=function(){if(!lastB){$("#acn157Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-acoustic-nebuliser-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Thumb flexion reserve checker in Ageing */
var c157f=[["tfl157Now","Current thumb flexion cm",40],["tfl157Floor","Low threshold cm",15],["tfl157Loss","Centimetres lost per year",0.83]];
if(block("ageing","tfl157","<h3>Thumb flexion reserve checker — thumb bending across the palm measured at the thumb joints</h3>"+
 '<p class="note">Teaching model, no dataset claimed: thumb flexion centimetres above a low threshold are thumb-bending reserve; flexor pollicis weakness or thumb-joint stiffness usually shortens the movement first.</p>'+
 fields(c157f)+'<p><button class="btn gold" id="tfl157Run" type="button">Check thumb flexion reserve</button> <button class="btn ghost" id="tfl157Export" type="button">Export thumb flexion check</button></p><div id="tfl157Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#tfl157Run").onclick=function(){
  var now=num("#tfl157Now"),wall=num("#tfl157Floor"),loss=num("#tfl157Loss"),out=$("#tfl157Out");
  if(![now,wall,loss].every(isFinite)||now<=0||wall>=now||loss<=0){out.textContent="Enter current thumb flexion cm above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-wall)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, thumb flexion reaches the chosen low threshold within a planning horizon, so flexor pollicis muscles, thumb joint capsule and tendon drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend thumb-bending reserve separately.";
  lastC={kind:"thumb-flexion-reserve-check",at:new Date().toISOString(),currentCm:now,thresholdCm:wall,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching thumb flexion reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Thumb flexion "+now.toFixed(0)+" to "+wall.toFixed(0)+" at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#tfl157Export").onclick=function(){if(!lastC){$("#tfl157Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-thumb-flexion-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
