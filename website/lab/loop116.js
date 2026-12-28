"use strict";
/* Loop 116: C-peptide-albumin ratio, laser microporation delivery, plank hold reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 C-peptide-albumin checker in Evidence */
var a116f=[["cpep116Val","C-peptide ng/mL",3.2],["cpep116Alb","Albumin g/L",32]];
if(block("evidence","cpep116","<h3>C-peptide-albumin ratio checker — own-insulin receipt over supply stores</h3>"+
 '<p class="note">Teaching model: C-peptide is the receipt left when the body makes its own insulin; albumin is the supply store. A heavy receipt against thin stores raises the scaled ratio (C-peptide times 100 over albumin).</p>'+
 fields(a116f)+'<p><button class="btn gold" id="cpep116Run" type="button">Check C-peptide-albumin ratio</button> <button class="btn ghost" id="cpep116Export" type="button">Export ratio check</button></p><div id="cpep116Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#cpep116Run").onclick=function(){
  var ua=num("#cpep116Val"),alb=num("#cpep116Alb"),out=$("#cpep116Out");
  if(![ua,alb].every(isFinite)||ua<0||alb<=0){out.textContent="Enter C-peptide at least 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua*100/alb;
  var verdict=ratio>=5?"C-PEPTIDE-ALBUMIN WARNING: own-insulin receipt is heavy against thin stores in this model, so fasting state, glucose, kidney clearance and insulin-resistance drivers need audit together.":"Ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"c-peptide-albumin-ratio-check",at:new Date().toISOString(),cPeptideNgMl:ua,albuminGL:alb,ratio:ratio,verdict:verdict,caveat:"Teaching C-peptide-albumin ratio model, not clinical classification. Real assessment needs current guideline rules, assay, units, fasting state, trend and clinician review. Research model only, no medical advice."};
  out.textContent="C-peptide "+ua.toFixed(1)+" over albumin "+alb.toFixed(0)+" gives ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#cpep116Export").onclick=function(){if(!lastA){$("#cpep116Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-c-peptide-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Laser microporation delivery checker in Simulator */
var b116f=[["laser116Dose","Dose prepared mg",20],["laser116Ret","Retained share percent",60],["laser116Abs","Channel-crossed share percent",30],["laser116Need","Delivered dose needed mg",10]];
if(block("simulator","laser116","<h3>Laser microporation delivery checker — opening tiny skin channels for cargo</h3>"+
 '<p class="note">Synthetic model: laser-made microchannels must stay open long enough for cargo to be retained and cross before they close or clear. Retained and crossed shares multiply, so both leaks matter. Research model only — never a dosing guide.</p>'+
 fields(b116f)+'<p><button class="btn gold" id="laser116Run" type="button">Check laser microporation delivery</button> <button class="btn ghost" id="laser116Export" type="button">Export delivery check</button></p><div id="laser116Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#laser116Run").onclick=function(){
  var dose=num("#laser116Dose"),ret=num("#laser116Ret"),abs=num("#laser116Abs"),need=num("#laser116Need"),out=$("#laser116Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — channel depth, closure speed and clearance can still change arrival.":"LASER-MICROPORATION WARNING: too little cargo arrives in this model, so channel depth, open time, retention and crossing need audit before raising the dose.";
  lastB={kind:"laser-microporation-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,channelCrossedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic laser microporation delivery model. Real delivery depends on channel depth, open time, retention, crossing, skin state and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#laser116Export").onclick=function(){if(!lastB){$("#laser116Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-laser-microporation-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Plank hold reserve checker in Ageing */
var c116f=[["plank116Now","Current plank seconds",120],["plank116Floor","Low threshold seconds",40],["plank116Loss","Plank seconds lost per year",2.67]];
if(block("ageing","plank116","<h3>Plank hold reserve checker — holding trunk stiffness against gravity</h3>"+
 '<p class="note">Teaching model, no dataset claimed: plank seconds above a low threshold are trunk, shoulder and independence reserve.</p>'+
 fields(c116f)+'<p><button class="btn gold" id="plank116Run" type="button">Check plank hold reserve</button> <button class="btn ghost" id="plank116Export" type="button">Export plank check</button></p><div id="plank116Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#plank116Run").onclick=function(){
  var now=num("#plank116Now"),wall=num("#plank116Floor"),loss=num("#plank116Loss"),out=$("#plank116Out");
  if(![now,wall,loss].every(isFinite)||now<=0||wall>=now||loss<=0){out.textContent="Enter current plank seconds above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-wall)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, plank hold reaches the chosen low threshold within a planning horizon, so trunk, shoulder and hip drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend plank reserve separately.";
  lastC={kind:"plank-hold-reserve-check",at:new Date().toISOString(),currentPlankSeconds:now,thresholdPlankSeconds:wall,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching plank hold reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Plank "+now.toFixed(0)+" to "+wall.toFixed(0)+" seconds at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#plank116Export").onclick=function(){if(!lastC){$("#plank116Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-plank-hold-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
