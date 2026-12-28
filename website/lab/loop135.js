"use strict";
/* Loop 135: P1NP-albumin ratio, expiratory-filter nebuliser delivery, lumbar-flexion reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 P1NP-albumin checker in Evidence */
var a135f=[["pnp135Val","P1NP ng/mL",32],["pnp135Alb","Albumin g/L",32]];
if(block("evidence","pnp135","<h3>P1NP-albumin ratio checker — bone-builder signal over supply stores</h3>"+
 '<p class="note">Teaching model: P1NP is released when new bone collagen is built; albumin is the supply store. P1NP x10 over albumin is an arbitrary teaching scaling only, so a strong bone-builder signal against thin stores raises the scaled ratio.</p>'+
 fields(a135f)+'<p><button class="btn gold" id="pnp135Run" type="button">Check P1NP-albumin ratio</button> <button class="btn ghost" id="pnp135Export" type="button">Export ratio check</button></p><div id="pnp135Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#pnp135Run").onclick=function(){
  var ua=num("#pnp135Val"),alb=num("#pnp135Alb"),out=$("#pnp135Out");
  if(![ua,alb].every(isFinite)||ua<=0||alb<=0){out.textContent="Enter P1NP above 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua*10/alb;
  var verdict=ratio>=5?"P1NP-ALBUMIN WARNING: the bone-builder signal is strong against thin stores in this model, so fracture healing, growth, assay method and albumin drivers need audit together.":"Scaled ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"p1np-albumin-ratio-check",at:new Date().toISOString(),p1npNgMl:ua,albuminGL:alb,scaledRatio:ratio,verdict:verdict,caveat:"Teaching P1NP-albumin scaled-ratio model with arbitrary x10 scaling, not clinical classification. Real assessment needs current guideline rules, assay standardisation, fracture and growth context, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="P1NP "+ua.toFixed(0)+" x10 over albumin "+alb.toFixed(0)+" gives scaled ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#pnp135Export").onclick=function(){if(!lastA){$("#pnp135Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-p1np-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Expiratory-filter nebuliser delivery checker in Simulator */
var b135f=[["efn135Dose","Dose prepared mg",20],["efn135Ret","Retained share percent",60],["efn135Abs","Lung-deposited share percent",30],["efn135Need","Delivered dose needed mg",10]];
if(block("simulator","efn135","<h3>Expiratory-filter nebuliser delivery checker — exhaled mist is caught by a filter before it escapes</h3>"+
 '<p class="note">Synthetic model: an expiratory filter catches exhaled mist before it escapes, then cargo must deposit in the lungs. Retained and deposited shares multiply, so filter loading, resistance, particle size and deposition all matter. Research model only — never a dosing guide.</p>'+
 fields(b135f)+'<p><button class="btn gold" id="efn135Run" type="button">Check expiratory-filter nebuliser delivery</button> <button class="btn ghost" id="efn135Export" type="button">Export delivery check</button></p><div id="efn135Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#efn135Run").onclick=function(){
  var dose=num("#efn135Dose"),ret=num("#efn135Ret"),abs=num("#efn135Abs"),need=num("#efn135Need"),out=$("#efn135Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — filter loading, resistance and airway narrowing can still change arrival.":"EXPIRATORY-FILTER-NEBULISER WARNING: too little cargo arrives in this model, so filter loading, resistance, particle size, gas flow and deposition need audit before raising the dose.";
  lastB={kind:"expiratory-filter-nebuliser-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,lungDepositedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic expiratory-filter nebuliser delivery model. Real delivery depends on filter loading, resistance, particle size, gas flow, deposition, airway state and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#efn135Export").onclick=function(){if(!lastB){$("#efn135Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-expiratory-filter-nebuliser-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Lumbar-flexion reserve checker in Ageing */
var c135f=[["lf135Now","Current lumbar-flexion cm",40],["lf135Floor","Low threshold cm",15],["lf135Loss","Centimetres lost per year",0.83]];
if(block("ageing","lf135","<h3>Lumbar-flexion reserve checker — lower-back bending measured over the spine</h3>"+
 '<p class="note">Teaching model, no dataset claimed: lumbar-flexion centimetres above a low threshold are lower-back bending reserve; stiffness or fear usually shortens the bend first.</p>'+
 fields(c135f)+'<p><button class="btn gold" id="lf135Run" type="button">Check lumbar-flexion reserve</button> <button class="btn ghost" id="lf135Export" type="button">Export lumbar-flexion check</button></p><div id="lf135Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#lf135Run").onclick=function(){
  var now=num("#lf135Now"),wall=num("#lf135Floor"),loss=num("#lf135Loss"),out=$("#lf135Out");
  if(![now,wall,loss].every(isFinite)||now<=0||wall>=now||loss<=0){out.textContent="Enter current lumbar-flexion cm above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-wall)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, lumbar flexion reaches the chosen low threshold within a planning horizon, so hip, hamstring and back drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend reach reserve separately.";
  lastC={kind:"lumbar-flexion-reserve-check",at:new Date().toISOString(),currentCm:now,thresholdCm:wall,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching lumbar-flexion reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Lumbar flexion "+now.toFixed(0)+" to "+wall.toFixed(0)+" at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#lf135Export").onclick=function(){if(!lastC){$("#lf135Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-lumbar-flexion-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
