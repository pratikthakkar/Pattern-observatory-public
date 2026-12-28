"use strict";
/* Loop 137: NTX-albumin ratio, face mask nebuliser delivery, hip-extension reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 NTX-albumin checker in Evidence */
var a137f=[["ntx137Val","NTX ng/mL",32],["ntx137Alb","Albumin g/L",32]];
if(block("evidence","ntx137","<h3>NTX-albumin ratio checker — bone-collagen signal over supply stores</h3>"+
 '<p class="note">Teaching model: NTX is released when bone collagen is broken down and cleared; albumin is the supply store. NTX x10 over albumin is an arbitrary teaching scaling only, so a strong bone-collagen signal against thin stores raises the scaled ratio.</p>'+
 fields(a137f)+'<p><button class="btn gold" id="ntx137Run" type="button">Check NTX-albumin ratio</button> <button class="btn ghost" id="ntx137Export" type="button">Export ratio check</button></p><div id="ntx137Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#ntx137Run").onclick=function(){
  var ua=num("#ntx137Val"),alb=num("#ntx137Alb"),out=$("#ntx137Out");
  if(![ua,alb].every(isFinite)||ua<=0||alb<=0){out.textContent="Enter NTX above 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua*10/alb;
  var verdict=ratio>=5?"NTX-ALBUMIN WARNING: the bone-collagen signal is strong against thin stores in this model, so fracture healing, kidney clearance, assay method and albumin drivers need audit together.":"Scaled ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"ntx-albumin-ratio-check",at:new Date().toISOString(),ctxNgMl:ua,albuminGL:alb,scaledRatio:ratio,verdict:verdict,caveat:"Teaching NTX-albumin scaled-ratio model with arbitrary x10 scaling, not clinical classification. Real assessment needs current guideline rules, assay standardisation, fracture and kidney context, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="NTX "+ua.toFixed(0)+" x10 over albumin "+alb.toFixed(0)+" gives scaled ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#ntx137Export").onclick=function(){if(!lastA){$("#ntx137Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-ntx-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Face-mask nebuliser delivery checker in Simulator */
var b137f=[["fmn137Dose","Dose prepared mg",20],["fmn137Ret","Retained share percent",60],["fmn137Abs","Lung-deposited share percent",30],["fmn137Need","Delivered dose needed mg",10]];
if(block("simulator","fmn137","<h3>Face-mask nebuliser delivery checker — mist is breathed through a sealed face mask</h3>"+
 '<p class="note">Synthetic model: a face mask seals over nose and mouth, then cargo must deposit in the lungs. Retained and deposited shares multiply, so mask seal, breathing pattern, particle size and deposition all matter. Research model only — never a dosing guide.</p>'+
 fields(b137f)+'<p><button class="btn gold" id="fmn137Run" type="button">Check face mask nebuliser delivery</button> <button class="btn ghost" id="fmn137Export" type="button">Export delivery check</button></p><div id="fmn137Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#fmn137Run").onclick=function(){
  var dose=num("#fmn137Dose"),ret=num("#fmn137Ret"),abs=num("#fmn137Abs"),need=num("#fmn137Need"),out=$("#fmn137Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — mask leak and airway narrowing can still change arrival.":"FACE-MASK-NEBULISER WARNING: too little cargo arrives in this model, so mask seal, breathing pattern, particle size, gas flow and deposition need audit before raising the dose.";
  lastB={kind:"face-mask-nebuliser-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,lungDepositedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic face mask nebuliser delivery model. Real delivery depends on mask seal, breathing pattern, particle size, gas flow, deposition, airway state and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#fmn137Export").onclick=function(){if(!lastB){$("#fmn137Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-face-mask-nebuliser-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Hip-extension reserve checker in Ageing */
var c137f=[["he137Now","Current hip-extension cm",40],["he137Floor","Low threshold cm",15],["he137Loss","Centimetres lost per year",0.83]];
if(block("ageing","he137","<h3>Hip-extension reserve checker — leg moving backward measured at the hip</h3>"+
 '<p class="note">Teaching model, no dataset claimed: hip-extension centimetres above a low threshold are backward leg-swing reserve; stiffness or fear usually shortens the swing first.</p>'+
 fields(c137f)+'<p><button class="btn gold" id="he137Run" type="button">Check hip-extension reserve</button> <button class="btn ghost" id="he137Export" type="button">Export hip-extension check</button></p><div id="he137Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#he137Run").onclick=function(){
  var now=num("#he137Now"),wall=num("#he137Floor"),loss=num("#he137Loss"),out=$("#he137Out");
  if(![now,wall,loss].every(isFinite)||now<=0||wall>=now||loss<=0){out.textContent="Enter current hip-extension cm above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-wall)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, hip extension reaches the chosen low threshold within a planning horizon, so hip, glute and back drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend hip reserve separately.";
  lastC={kind:"hip-extension-reserve-check",at:new Date().toISOString(),currentCm:now,thresholdCm:wall,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching hip-extension reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Hip extension "+now.toFixed(0)+" to "+wall.toFixed(0)+" at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#he137Export").onclick=function(){if(!lastC){$("#he137Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-hip-extension-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
