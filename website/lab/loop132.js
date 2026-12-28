"use strict";
/* Loop 132: sclerostin-albumin ratio, closed-system nebuliser delivery, seated reach reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Sclerostin-albumin checker in Evidence */
var a132f=[["scl132Val","Sclerostin ng/mL",32],["scl132Alb","Albumin g/L",32]];
if(block("evidence","scl132","<h3>Sclerostin-albumin ratio checker — bone-brake signal over supply stores</h3>"+
 '<p class="note">Teaching model: sclerostin is a bone-brake signal released by osteocytes that restrain bone formation; albumin is the supply store. Sclerostin x10 over albumin is an arbitrary teaching scaling only, so a strong bone-brake signal against thin stores raises the scaled ratio.</p>'+
 fields(a132f)+'<p><button class="btn gold" id="scl132Run" type="button">Check sclerostin-albumin ratio</button> <button class="btn ghost" id="scl132Export" type="button">Export ratio check</button></p><div id="scl132Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#scl132Run").onclick=function(){
  var ua=num("#scl132Val"),alb=num("#scl132Alb"),out=$("#scl132Out");
  if(![ua,alb].every(isFinite)||ua<=0||alb<=0){out.textContent="Enter sclerostin above 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua*10/alb;
  var verdict=ratio>=5?"SCLEROSTIN-ALBUMIN WARNING: the bone-brake signal is strong against thin stores in this model, so bone formation, kidney function, assay method and albumin drivers need audit together.":"Scaled ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"sclerostin-albumin-ratio-check",at:new Date().toISOString(),sclerostinNgMl:ua,albuminGL:alb,scaledRatio:ratio,verdict:verdict,caveat:"Teaching sclerostin-albumin scaled-ratio model with arbitrary x10 scaling, not clinical classification. Real assessment needs current guideline rules, assay standardisation, bone formation context, kidney function, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="Sclerostin "+ua.toFixed(0)+" x10 over albumin "+alb.toFixed(0)+" gives scaled ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#scl132Export").onclick=function(){if(!lastA){$("#scl132Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-sclerostin-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Closed-system nebuliser delivery checker in Simulator */
var b132f=[["clo132Dose","Dose prepared mg",20],["clo132Ret","Retained share percent",60],["clo132Abs","Lung-deposited share percent",30],["clo132Need","Delivered dose needed mg",10]];
if(block("simulator","clo132","<h3>Closed-system nebuliser delivery checker — mist stays inside a sealed circuit until inhalation</h3>"+
 '<p class="note">Synthetic model: mist stays inside a sealed circuit until inhalation, then cargo must deposit in the lungs. Retained and deposited shares multiply, so circuit leak, valve timing, particle size and deposition all matter. Research model only — never a dosing guide.</p>'+
 fields(b132f)+'<p><button class="btn gold" id="clo132Run" type="button">Check closed-system nebuliser delivery</button> <button class="btn ghost" id="clo132Export" type="button">Export delivery check</button></p><div id="clo132Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#clo132Run").onclick=function(){
  var dose=num("#clo132Dose"),ret=num("#clo132Ret"),abs=num("#clo132Abs"),need=num("#clo132Need"),out=$("#clo132Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — circuit leak, valve timing and airway narrowing can still change arrival.":"CLOSED-SYSTEM-NEBULISER WARNING: too little cargo arrives in this model, so circuit leak, valve timing, particle size, mask seal and deposition need audit before raising the dose.";
  lastB={kind:"closed-system-nebuliser-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,lungDepositedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic closed-system nebuliser delivery model. Real delivery depends on circuit leak, valve timing, particle size, mask seal, deposition, airway state and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#clo132Export").onclick=function(){if(!lastB){$("#clo132Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-closed-system-nebuliser-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Seated reach reserve checker in Ageing */
var c132f=[["sr132Now","Current seated reach cm",40],["sr132Floor","Low threshold cm",15],["sr132Loss","Centimetres lost per year",0.83]];
if(block("ageing","sr132","<h3>Seated reach reserve checker — reaching forward while seated without lifting the hips</h3>"+
 '<p class="note">Teaching model, no dataset claimed: seated reach centimetres above a low threshold are hip, trunk and shoulder reserve; stiffness or fear usually shortens the reach first.</p>'+
 fields(c132f)+'<p><button class="btn gold" id="sr132Run" type="button">Check seated reach reserve</button> <button class="btn ghost" id="sr132Export" type="button">Export seated reach check</button></p><div id="sr132Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#sr132Run").onclick=function(){
  var now=num("#sr132Now"),wall=num("#sr132Floor"),loss=num("#sr132Loss"),out=$("#sr132Out");
  if(![now,wall,loss].every(isFinite)||now<=0||wall>=now||loss<=0){out.textContent="Enter current seated reach cm above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-wall)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, seated reach reaches the chosen low threshold within a planning horizon, so hip, trunk and shoulder drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend reach reserve separately.";
  lastC={kind:"seated-reach-reserve-check",at:new Date().toISOString(),currentCm:now,thresholdCm:wall,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching seated reach reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Seated reach "+now.toFixed(0)+" to "+wall.toFixed(0)+" at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#sr132Export").onclick=function(){if(!lastC){$("#sr132Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-seated-reach-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
