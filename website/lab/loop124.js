"use strict";
/* Loop 124: visfatin-albumin ratio, jet nebuliser delivery, flamingo-balance reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Visfatin-albumin checker in Evidence */
var a124f=[["vis124Val","Visfatin ng/mL",32],["vis124Alb","Albumin g/L",32]];
if(block("evidence","vis124","<h3>Visfatin-albumin ratio checker — fat-enzyme signal over supply stores</h3>"+
 '<p class="note">Teaching model: visfatin (NAMPT) is an enzyme-signal linked to fat tissue and inflammation; albumin is the supply store. Visfatin x10 over albumin is an arbitrary teaching scaling only, so a loud fat-enzyme signal against thin stores raises the scaled ratio.</p>'+
 fields(a124f)+'<p><button class="btn gold" id="vis124Run" type="button">Check visfatin-albumin ratio</button> <button class="btn ghost" id="vis124Export" type="button">Export ratio check</button></p><div id="vis124Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#vis124Run").onclick=function(){
  var ua=num("#vis124Val"),alb=num("#vis124Alb"),out=$("#vis124Out");
  if(![ua,alb].every(isFinite)||ua<=0||alb<=0){out.textContent="Enter visfatin above 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua*10/alb;
  var verdict=ratio>=5?"VISFATIN-ALBUMIN WARNING: the fat-enzyme signal is loud against thin stores in this model, so adiposity pattern, insulin sensitivity, infection, inflammation and albumin drivers need audit together.":"Scaled ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"visfatin-albumin-ratio-check",at:new Date().toISOString(),visfatinNgMl:ua,albuminGL:alb,scaledRatio:ratio,verdict:verdict,caveat:"Teaching visfatin-albumin scaled-ratio model with arbitrary x10 scaling, not clinical classification. Real assessment needs current guideline rules, assay standardisation, adiposity and inflammatory confounders, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="Visfatin "+ua.toFixed(0)+" x10 over albumin "+alb.toFixed(0)+" gives scaled ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#vis124Export").onclick=function(){if(!lastA){$("#vis124Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-visfatin-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Jet nebuliser delivery checker in Simulator */
var b124f=[["jn124Dose","Dose prepared mg",20],["jn124Ret","Retained share percent",60],["jn124Abs","Lung-deposited share percent",30],["jn124Need","Delivered dose needed mg",10]];
if(block("simulator","jn124","<h3>Jet nebuliser delivery checker — compressed gas shearing liquid into mist</h3>"+
 '<p class="note">Synthetic model: compressed gas shears liquid into a mist at a jet baffle, then cargo must deposit in the lungs. Retained and deposited shares multiply, so gas flow, baffle losses, breathing pattern and deposition all matter. Research model only — never a dosing guide.</p>'+
 fields(b124f)+'<p><button class="btn gold" id="jn124Run" type="button">Check jet nebuliser delivery</button> <button class="btn ghost" id="jn124Export" type="button">Export delivery check</button></p><div id="jn124Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#jn124Run").onclick=function(){
  var dose=num("#jn124Dose"),ret=num("#jn124Ret"),abs=num("#jn124Abs"),need=num("#jn124Need"),out=$("#jn124Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — gas flow, breathing pattern and airway narrowing can still change arrival.":"JET-NEBULISER WARNING: too little cargo arrives in this model, so gas flow, baffle losses, residual volume, breathing pattern and deposition need audit before raising the dose.";
  lastB={kind:"jet-nebuliser-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,lungDepositedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic jet nebuliser delivery model. Real delivery depends on gas flow, baffle losses, residual volume, breathing pattern, deposition, airway state and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#jn124Export").onclick=function(){if(!lastB){$("#jn124Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-jet-nebuliser-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Flamingo-balance reserve checker in Ageing */
var c124f=[["fb124Now","Current one-leg stand seconds",40],["fb124Floor","Low threshold seconds",15],["fb124Loss","Seconds lost per year",0.83]];
if(block("ageing","fb124","<h3>Flamingo-balance reserve checker — standing on one leg, eyes steady</h3>"+
 '<p class="note">Teaching model, no dataset claimed: one-leg stand seconds above a low threshold are ankle, hip, vestibular and attention reserve; pain or fear usually shortens the stand first.</p>'+
 fields(c124f)+'<p><button class="btn gold" id="fb124Run" type="button">Check flamingo-balance reserve</button> <button class="btn ghost" id="fb124Export" type="button">Export flamingo-balance check</button></p><div id="fb124Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#fb124Run").onclick=function(){
  var now=num("#fb124Now"),wall=num("#fb124Floor"),loss=num("#fb124Loss"),out=$("#fb124Out");
  if(![now,wall,loss].every(isFinite)||now<=0||wall>=now||loss<=0){out.textContent="Enter current one-leg stand seconds above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-wall)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, one-leg standing reaches the chosen low threshold within a planning horizon, so ankle, hip, vestibular and attention drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend balance reserve separately.";
  lastC={kind:"flamingo-balance-reserve-check",at:new Date().toISOString(),currentSeconds:now,thresholdSeconds:wall,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching flamingo-balance reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="One-leg stand "+now.toFixed(0)+" to "+wall.toFixed(0)+" at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#fb124Export").onclick=function(){if(!lastC){$("#fb124Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-flamingo-balance-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
