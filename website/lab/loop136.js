"use strict";
/* Loop 136: CTX-albumin ratio, mouthpiece nebuliser delivery, thoracic-extension reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 CTX-albumin checker in Evidence */
var a136f=[["ctx136Val","CTX ng/mL",32],["ctx136Alb","Albumin g/L",32]];
if(block("evidence","ctx136","<h3>CTX-albumin ratio checker — bone-removal signal over supply stores</h3>"+
 '<p class="note">Teaching model: CTX is released when bone collagen is broken down; albumin is the supply store. CTX x10 over albumin is an arbitrary teaching scaling only, so a strong bone-removal signal against thin stores raises the scaled ratio.</p>'+
 fields(a136f)+'<p><button class="btn gold" id="ctx136Run" type="button">Check CTX-albumin ratio</button> <button class="btn ghost" id="ctx136Export" type="button">Export ratio check</button></p><div id="ctx136Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#ctx136Run").onclick=function(){
  var ua=num("#ctx136Val"),alb=num("#ctx136Alb"),out=$("#ctx136Out");
  if(![ua,alb].every(isFinite)||ua<=0||alb<=0){out.textContent="Enter CTX above 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua*10/alb;
  var verdict=ratio>=5?"CTX-ALBUMIN WARNING: the bone-removal signal is strong against thin stores in this model, so fracture healing, fasting state, assay method and albumin drivers need audit together.":"Scaled ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"ctx-albumin-ratio-check",at:new Date().toISOString(),ctxNgMl:ua,albuminGL:alb,scaledRatio:ratio,verdict:verdict,caveat:"Teaching CTX-albumin scaled-ratio model with arbitrary x10 scaling, not clinical classification. Real assessment needs current guideline rules, assay standardisation, fracture and fasting context, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="CTX "+ua.toFixed(0)+" x10 over albumin "+alb.toFixed(0)+" gives scaled ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#ctx136Export").onclick=function(){if(!lastA){$("#ctx136Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-ctx-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Mouthpiece nebuliser delivery checker in Simulator */
var b136f=[["mpn136Dose","Dose prepared mg",20],["mpn136Ret","Retained share percent",60],["mpn136Abs","Lung-deposited share percent",30],["mpn136Need","Delivered dose needed mg",10]];
if(block("simulator","mpn136","<h3>Mouthpiece nebuliser delivery checker — mist is breathed through a mouthpiece instead of a mask</h3>"+
 '<p class="note">Synthetic model: a mouthpiece seals on the lips instead of a mask, then cargo must deposit in the lungs. Retained and deposited shares multiply, so mouthpiece seal, breathing pattern, particle size and deposition all matter. Research model only — never a dosing guide.</p>'+
 fields(b136f)+'<p><button class="btn gold" id="mpn136Run" type="button">Check mouthpiece nebuliser delivery</button> <button class="btn ghost" id="mpn136Export" type="button">Export delivery check</button></p><div id="mpn136Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#mpn136Run").onclick=function(){
  var dose=num("#mpn136Dose"),ret=num("#mpn136Ret"),abs=num("#mpn136Abs"),need=num("#mpn136Need"),out=$("#mpn136Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — mouthpiece seal loss and airway narrowing can still change arrival.":"MOUTHPIECE-NEBULISER WARNING: too little cargo arrives in this model, so mouthpiece seal, breathing pattern, particle size, gas flow and deposition need audit before raising the dose.";
  lastB={kind:"mouthpiece-nebuliser-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,lungDepositedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic mouthpiece nebuliser delivery model. Real delivery depends on mouthpiece seal, breathing pattern, particle size, gas flow, deposition, airway state and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#mpn136Export").onclick=function(){if(!lastB){$("#mpn136Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-mouthpiece-nebuliser-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Thoracic-extension reserve checker in Ageing */
var c136f=[["te136Now","Current thoracic-extension cm",40],["te136Floor","Low threshold cm",15],["te136Loss","Centimetres lost per year",0.83]];
if(block("ageing","te136","<h3>Thoracic-extension reserve checker — upper-back straightening measured over the spine</h3>"+
 '<p class="note">Teaching model, no dataset claimed: thoracic-extension centimetres above a low threshold are upper-back straightening reserve; stiffness or fear usually shortens the straightening first.</p>'+
 fields(c136f)+'<p><button class="btn gold" id="te136Run" type="button">Check thoracic-extension reserve</button> <button class="btn ghost" id="te136Export" type="button">Export thoracic-extension check</button></p><div id="te136Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#te136Run").onclick=function(){
  var now=num("#te136Now"),wall=num("#te136Floor"),loss=num("#te136Loss"),out=$("#te136Out");
  if(![now,wall,loss].every(isFinite)||now<=0||wall>=now||loss<=0){out.textContent="Enter current thoracic-extension cm above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-wall)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, thoracic extension reaches the chosen low threshold within a planning horizon, so rib, shoulder and back drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend extension reserve separately.";
  lastC={kind:"thoracic-extension-reserve-check",at:new Date().toISOString(),currentCm:now,thresholdCm:wall,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching thoracic-extension reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Thoracic extension "+now.toFixed(0)+" to "+wall.toFixed(0)+" at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#te136Export").onclick=function(){if(!lastC){$("#te136Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-thoracic-extension-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
