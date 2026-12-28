"use strict";
/* Loop 150: PTHrP-albumin ratio, mains-powered nebuliser delivery, elbow extension reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 PTHrP-albumin checker in Evidence */
var a150f=[["prp150Val","PTHrP pg/mL",32],["prp150Alb","Albumin g/L",32]];
if(block("evidence","prp150","<h3>PTHrP-albumin ratio checker — calcium-mimic signal over supply stores</h3>"+
 '<p class="note">Teaching model: PTHrP is a calcium-raising mimic signal; albumin is the supply store. PTHrP x10 over albumin is an arbitrary teaching scaling only, so a strong PTHrP signal against thin stores raises the scaled ratio.</p>'+
 fields(a150f)+'<p><button class="btn gold" id="prp150Run" type="button">Check PTHrP-albumin ratio</button> <button class="btn ghost" id="prp150Export" type="button">Export ratio check</button></p><div id="prp150Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#prp150Run").onclick=function(){
  var ua=num("#prp150Val"),alb=num("#prp150Alb"),out=$("#prp150Out");
  if(![ua,alb].every(isFinite)||ua<=0||alb<=0){out.textContent="Enter PTHrP above 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua*10/alb;
  var verdict=ratio>=5?"PTHRP-ALBUMIN WARNING: the calcium-mimic signal is strong against thin stores in this model, so calcium, phosphate, PTH, vitamin D, kidney function, assay method and albumin drivers need audit together.":"Scaled ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"pthrp-albumin-ratio-check",at:new Date().toISOString(),pthrpPgMl:ua,albuminGL:alb,scaledRatio:ratio,verdict:verdict,caveat:"Teaching PTHrP-albumin scaled-ratio model with arbitrary x10 scaling, not clinical classification. Real assessment needs current guideline rules, assay standardisation, calcium, phosphate, PTH, vitamin D, kidney and tumour context, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="PTHrP "+ua.toFixed(0)+" x10 over albumin "+alb.toFixed(0)+" gives scaled ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#prp150Export").onclick=function(){if(!lastA){$("#prp150Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-pthrp-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Mains-powered nebuliser delivery checker in Simulator */
var b150f=[["man150Dose","Dose prepared mg",20],["man150Ret","Retained share percent",60],["man150Abs","Lung-deposited share percent",30],["man150Need","Delivered dose needed mg",10]];
if(block("simulator","man150","<h3>Mains-powered nebuliser delivery checker — mains power drives the mist</h3>"+
 '<p class="note">Synthetic model: mains power drives the mist, so supply stability, compressor output and breathing pattern can waste mist before only the retained share deposits in the lungs. Retained and deposited shares multiply, so mains supply, compressor output, timing and deposition all matter. Research model only — never a dosing guide.</p>'+
 fields(b150f)+'<p><button class="btn gold" id="man150Run" type="button">Check mains-powered nebuliser delivery</button> <button class="btn ghost" id="man150Export" type="button">Export delivery check</button></p><div id="man150Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#man150Run").onclick=function(){
  var dose=num("#man150Dose"),ret=num("#man150Ret"),abs=num("#man150Abs"),need=num("#man150Need"),out=$("#man150Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — circuit leak and airway narrowing can still change arrival.":"MAINS-POWERED-NEBULISER WARNING: too little cargo arrives in this model, so mains supply, compressor output, timing, particle size and deposition need audit before raising the dose.";
  lastB={kind:"mains-powered-nebuliser-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,lungDepositedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic mains-powered nebuliser delivery model. Real delivery depends on mains supply, compressor output, timing, particle size, breathing pattern, deposition, airway state and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#man150Export").onclick=function(){if(!lastB){$("#man150Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-mains-powered-nebuliser-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Elbow extension reserve checker in Ageing */
var c150f=[["elx150Now","Current elbow extension cm",40],["elx150Floor","Low threshold cm",15],["elx150Loss","Centimetres lost per year",0.83]];
if(block("ageing","elx150","<h3>Elbow extension reserve checker — forearm straightening measured at the elbow</h3>"+
 '<p class="note">Teaching model, no dataset claimed: elbow extension centimetres above a low threshold are arm-straightening reserve; triceps weakness or elbow stiffness usually shortens the movement first.</p>'+
 fields(c150f)+'<p><button class="btn gold" id="elx150Run" type="button">Check elbow extension reserve</button> <button class="btn ghost" id="elx150Export" type="button">Export elbow extension check</button></p><div id="elx150Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#elx150Run").onclick=function(){
  var now=num("#elx150Now"),wall=num("#elx150Floor"),loss=num("#elx150Loss"),out=$("#elx150Out");
  if(![now,wall,loss].every(isFinite)||now<=0||wall>=now||loss<=0){out.textContent="Enter current elbow extension cm above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-wall)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, elbow extension reaches the chosen low threshold within a planning horizon, so triceps, elbow capsule and shoulder drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend elbow reserve separately.";
  lastC={kind:"elbow-extension-reserve-check",at:new Date().toISOString(),currentCm:now,thresholdCm:wall,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching elbow extension reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Elbow extension "+now.toFixed(0)+" to "+wall.toFixed(0)+" at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#elx150Export").onclick=function(){if(!lastC){$("#elx150Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-elbow-extension-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
