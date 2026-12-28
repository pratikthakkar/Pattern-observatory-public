"use strict";
/* Loop 144: osteopontin-albumin ratio, bias-flow nebuliser delivery, shoulder flexion reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Osteopontin-albumin checker in Evidence */
var a144f=[["ost144Val","Osteopontin ng/mL",32],["ost144Alb","Albumin g/L",32]];
if(block("evidence","ost144","<h3>Osteopontin-albumin ratio checker — bone-inflammation signal over supply stores</h3>"+
 '<p class="note">Teaching model: osteopontin is a bone and inflammation signal; albumin is the supply store. Osteopontin x10 over albumin is an arbitrary teaching scaling only, so a strong bone-inflammation signal against thin stores raises the scaled ratio.</p>'+
 fields(a144f)+'<p><button class="btn gold" id="ost144Run" type="button">Check osteopontin-albumin ratio</button> <button class="btn ghost" id="ost144Export" type="button">Export ratio check</button></p><div id="ost144Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#ost144Run").onclick=function(){
  var ua=num("#ost144Val"),alb=num("#ost144Alb"),out=$("#ost144Out");
  if(![ua,alb].every(isFinite)||ua<=0||alb<=0){out.textContent="Enter osteopontin above 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua*10/alb;
  var verdict=ratio>=5?"OSTEOPONTIN-ALBUMIN WARNING: the bone-inflammation signal is strong against thin stores in this model, so inflammation, bone turnover, assay method and albumin drivers need audit together.":"Scaled ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"osteopontin-albumin-ratio-check",at:new Date().toISOString(),osteopontinNgMl:ua,albuminGL:alb,scaledRatio:ratio,verdict:verdict,caveat:"Teaching osteopontin-albumin scaled-ratio model with arbitrary x10 scaling, not clinical classification. Real assessment needs current guideline rules, assay standardisation, inflammation and bone context, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="Osteopontin "+ua.toFixed(0)+" x10 over albumin "+alb.toFixed(0)+" gives scaled ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#ost144Export").onclick=function(){if(!lastA){$("#ost144Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-osteopontin-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Bias-flow nebuliser delivery checker in Simulator */
var b144f=[["bfn144Dose","Dose prepared mg",20],["bfn144Ret","Retained share percent",60],["bfn144Abs","Lung-deposited share percent",30],["bfn144Need","Delivered dose needed mg",10]];
if(block("simulator","bfn144","<h3>Bias-flow nebuliser delivery checker — mist rides a continuous bias flow</h3>"+
 '<p class="note">Synthetic model: mist rides a continuous bias flow through the circuit, so flow can carry it past the airway opening and only the retained share can deposit in the lungs. Retained and deposited shares multiply, so bias-flow rate, timing, humidification and deposition all matter. Research model only — never a dosing guide.</p>'+
 fields(b144f)+'<p><button class="btn gold" id="bfn144Run" type="button">Check bias-flow nebuliser delivery</button> <button class="btn ghost" id="bfn144Export" type="button">Export delivery check</button></p><div id="bfn144Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#bfn144Run").onclick=function(){
  var dose=num("#bfn144Dose"),ret=num("#bfn144Ret"),abs=num("#bfn144Abs"),need=num("#bfn144Need"),out=$("#bfn144Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — circuit leak and airway narrowing can still change arrival.":"BIAS-FLOW-NEBULISER WARNING: too little cargo arrives in this model, so bias-flow rate, timing, humidification, particle size and deposition need audit before raising the dose.";
  lastB={kind:"bias-flow-nebuliser-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,lungDepositedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic bias-flow nebuliser delivery model. Real delivery depends on bias-flow rate, timing, humidification, particle size, gas flow, deposition, airway state and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#bfn144Export").onclick=function(){if(!lastB){$("#bfn144Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-bias-flow-nebuliser-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Shoulder flexion reserve checker in Ageing */
var c144f=[["sfl144Now","Current shoulder flexion cm",40],["sfl144Floor","Low threshold cm",15],["sfl144Loss","Centimetres lost per year",0.83]];
if(block("ageing","sfl144","<h3>Shoulder flexion reserve checker — arm lifting forward measured at the shoulder</h3>"+
 '<p class="note">Teaching model, no dataset claimed: shoulder flexion centimetres above a low threshold are forward arm-lift reserve; shoulder stiffness or fear usually shortens the lift first.</p>'+
 fields(c144f)+'<p><button class="btn gold" id="sfl144Run" type="button">Check shoulder flexion reserve</button> <button class="btn ghost" id="sfl144Export" type="button">Export shoulder flexion check</button></p><div id="sfl144Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#sfl144Run").onclick=function(){
  var now=num("#sfl144Now"),wall=num("#sfl144Floor"),loss=num("#sfl144Loss"),out=$("#sfl144Out");
  if(![now,wall,loss].every(isFinite)||now<=0||wall>=now||loss<=0){out.textContent="Enter current shoulder flexion cm above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-wall)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, shoulder flexion reaches the chosen low threshold within a planning horizon, so shoulder, capsule and balance drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend shoulder reserve separately.";
  lastC={kind:"shoulder-flexion-reserve-check",at:new Date().toISOString(),currentCm:now,thresholdCm:wall,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching shoulder flexion reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Shoulder flexion "+now.toFixed(0)+" to "+wall.toFixed(0)+" at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#sfl144Export").onclick=function(){if(!lastC){$("#sfl144Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-shoulder-flexion-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
