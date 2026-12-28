"use strict";
/* Loop 118: glycated albumin ratio, nebuliser delivery, dead-hang reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Glycated albumin checker in Evidence */
var a118f=[["glyc118Val","Glycated albumin percent",32],["glyc118Alb","Albumin g/L",32]];
if(block("evidence","glyc118","<h3>Glycated albumin ratio checker — sugar-tagged albumin share over supply stores</h3>"+
 '<p class="note">Teaching model: glycated albumin is the share of albumin carrying sugar tags from recent weeks; albumin itself is the supply store. Heavy tagging against thin stores raises the scaled ratio (glycated albumin percent times ten over albumin).</p>'+
 fields(a118f)+'<p><button class="btn gold" id="glyc118Run" type="button">Check glycated albumin ratio</button> <button class="btn ghost" id="glyc118Export" type="button">Export ratio check</button></p><div id="glyc118Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#glyc118Run").onclick=function(){
  var ua=num("#glyc118Val"),alb=num("#glyc118Alb"),out=$("#glyc118Out");
  if(![ua,alb].every(isFinite)||ua<0||alb<=0){out.textContent="Enter glycated albumin at least 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua*10/alb;
  var verdict=ratio>=5?"GLYCATED-ALBUMIN WARNING: sugar tagging is heavy against thin stores in this model, so recent glucose, albumin turnover, thyroid and kidney drivers need audit together.":"Ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"glycated-albumin-ratio-check",at:new Date().toISOString(),glycatedAlbuminPercent:ua,albuminGL:alb,scaledRatio:ratio,verdict:verdict,caveat:"Teaching glycated albumin ratio model, not clinical classification. Real assessment needs current guideline rules, assay, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="Glycated albumin "+ua.toFixed(0)+" percent over albumin "+alb.toFixed(0)+" gives scaled ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#glyc118Export").onclick=function(){if(!lastA){$("#glyc118Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-glycated-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Nebuliser delivery checker in Simulator */
var b118f=[["neb118Dose","Dose prepared mg",20],["neb118Ret","Retained share percent",60],["neb118Abs","Lung-deposited share percent",30],["neb118Need","Delivered dose needed mg",10]];
if(block("simulator","neb118","<h3>Nebuliser delivery checker — misting liquid cargo into the airways</h3>"+
 '<p class="note">Synthetic model: nebulised mist must leave the cup, stay airborne past the mask and deposit in the lungs. Retained and deposited shares multiply, so both leaks matter. Research model only — never a dosing guide.</p>'+
 fields(b118f)+'<p><button class="btn gold" id="neb118Run" type="button">Check nebuliser delivery</button> <button class="btn ghost" id="neb118Export" type="button">Export delivery check</button></p><div id="neb118Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#neb118Run").onclick=function(){
  var dose=num("#neb118Dose"),ret=num("#neb118Ret"),abs=num("#neb118Abs"),need=num("#neb118Need"),out=$("#neb118Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — droplet size, breathing pattern and airway narrowing can still change arrival.":"NEBULISER WARNING: too little cargo arrives in this model, so residual cup volume, mask seal, droplet size and deposition need audit before raising the dose.";
  lastB={kind:"nebuliser-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,lungDepositedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic nebuliser delivery model. Real delivery depends on residual volume, mask seal, droplet size, deposition, airway state and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#neb118Export").onclick=function(){if(!lastB){$("#neb118Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-nebuliser-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Dead-hang reserve checker in Ageing */
var c118f=[["hang118Now","Current dead-hang seconds",60],["hang118Floor","Low threshold seconds",20],["hang118Loss","Dead-hang seconds lost per year",1.34]];
if(block("ageing","hang118","<h3>Dead-hang reserve checker — hanging grip endurance against gravity</h3>"+
 '<p class="note">Teaching model, no dataset claimed: dead-hang seconds above a low threshold are grip, shoulder and trunk reserve; the weaker hand usually sets the limit.</p>'+
 fields(c118f)+'<p><button class="btn gold" id="hang118Run" type="button">Check dead-hang reserve</button> <button class="btn ghost" id="hang118Export" type="button">Export dead-hang check</button></p><div id="hang118Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#hang118Run").onclick=function(){
  var now=num("#hang118Now"),wall=num("#hang118Floor"),loss=num("#hang118Loss"),out=$("#hang118Out");
  if(![now,wall,loss].every(isFinite)||now<=0||wall>=now||loss<=0){out.textContent="Enter current dead-hang seconds above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-wall)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, dead-hang hold reaches the chosen low threshold within a planning horizon, so grip, shoulder and trunk drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend dead-hang reserve separately.";
  lastC={kind:"dead-hang-reserve-check",at:new Date().toISOString(),currentDeadHangSeconds:now,thresholdDeadHangSeconds:wall,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching dead-hang reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Dead hang "+now.toFixed(0)+" to "+wall.toFixed(0)+" seconds at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#hang118Export").onclick=function(){if(!lastC){$("#hang118Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-dead-hang-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
