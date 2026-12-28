"use strict";
/* Loop 75: CD8-to-Treg ratio, microneedle delivery, albumin reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 CD8-to-Treg ratio checker in Evidence */
var a75f=[["ctr75Cd8","CD8 killer T cells counted",240],["ctr75Treg","Regulatory T cells counted",60],["ctr75Cut","Strong ratio threshold",2]];
if(block("evidence","ctr75","<h3>CD8-to-Treg checker — killers versus brake officers</h3>"+
 '<p class="note">Teaching model: CD8 cells are trained killers and regulatory T cells are brake officers. The balance can matter more than either count alone, but location, exhaustion and badge visibility still decide whether killers can act.</p>'+
 fields(a75f)+'<p><button class="btn gold" id="ctr75Run" type="button">Check balance</button> <button class="btn ghost" id="ctr75Export" type="button">Export balance check</button></p><div id="ctr75Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#ctr75Run").onclick=function(){
  var cd8=num("#ctr75Cd8"),treg=num("#ctr75Treg"),cut=num("#ctr75Cut"),out=$("#ctr75Out");
  if(![cd8,treg,cut].every(isFinite)||cd8<0||treg<=0||cut<=0){out.textContent="Enter CD8 cells at least 0, regulatory T cells above 0, and a ratio threshold above 0.";lastA=null;return;}
  var ratio=cd8/treg;
  var verdict=ratio>=cut?"BALANCE SIGNAL: killers outnumber brake officers past the chosen threshold in this model — audit exhaustion, location and badge visibility before calling the district defended.":"BALANCE WARNING: brake officers are heavy relative to killers in this model, so a present police force may still be held back.";
  lastA={kind:"cd8-treg-ratio-check",at:new Date().toISOString(),cd8Cells:cd8,tregCells:treg,ratio:ratio,threshold:cut,verdict:verdict,caveat:"Teaching CD8-to-Treg ratio model, not clinical classification. Real assessment needs current guideline rules, tissue context and clinician review. Research model only, no medical advice."};
  out.textContent="CD8 "+cd8.toFixed(0)+" / regulatory T cells "+treg.toFixed(0)+": ratio "+ratio.toFixed(1)+", threshold "+cut.toFixed(1)+". "+verdict;
 };
 $("#ctr75Export").onclick=function(){if(!lastA){$("#ctr75Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-cd8-treg-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Microneedle delivery checker in Simulator */
var b75f=[["mn75Patches","Patches applied",2],["mn75Needles","Needles per patch",100],["mn75Dose","Dose per needle micrograms",5],["mn75Share","Share delivered percent",40],["mn75Needed","Amount needed micrograms",1000]];
if(block("simulator","mn75","<h3>Microneedle checker — many tiny doors, each carrying a little</h3>"+
 '<p class="note">Synthetic model: each tiny needle is a small door through the skin wall. Total delivery is patches times needles times dose per needle times the share that truly gets in.</p>'+
 fields(b75f)+'<p><button class="btn gold" id="mn75Run" type="button">Check delivery</button> <button class="btn ghost" id="mn75Export" type="button">Export delivery check</button></p><div id="mn75Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#mn75Run").onclick=function(){
  var patches=num("#mn75Patches"),needles=num("#mn75Needles"),dose=num("#mn75Dose"),share=num("#mn75Share"),needed=num("#mn75Needed"),out=$("#mn75Out");
  if(![patches,needles,dose,share,needed].every(isFinite)||patches<=0||needles<=0||dose<=0||share<=0||share>100||needed<=0){out.textContent="Enter patches, needles, dose per needle and needed amount above 0, and delivered share above 0 and at most 100.";lastB=null;return;}
  var delivered=patches*needles*dose*share/100;
  var patchesNeeded=needed/(needles*dose*share/100);
  var verdict=delivered>=needed?"Delivered amount reaches the needed level in this synthetic model — skin site, depth and real absorption still need separate audit.":"MICRONEEDLE WARNING: many tiny doors still add up to too little in this model, so patch count or loading must rise.";
  lastB={kind:"microneedle-delivery-check",at:new Date().toISOString(),patches:patches,needlesPerPatch:needles,dosePerNeedleMicrograms:dose,deliveredSharePercent:share,deliveredMicrograms:delivered,neededMicrograms:needed,patchesNeeded:patchesNeeded,verdict:verdict,caveat:"Synthetic microneedle delivery model. Real delivery needs validated device and absorption studies. Research model only, no medical advice."};
  out.textContent=patches.toFixed(0)+" patches x "+needles.toFixed(0)+" needles x "+dose.toFixed(0)+" micrograms at "+share.toFixed(0)+"% delivered gives "+delivered.toFixed(0)+" micrograms of "+needed.toFixed(0)+" needed; patches needed "+patchesNeeded.toFixed(1)+". "+verdict;
 };
 $("#mn75Export").onclick=function(){if(!lastB){$("#mn75Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-microneedle-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Albumin reserve checker in Ageing */
var c75f=[["alb75Now","Current albumin g per dL",4.4],["alb75Floor","Low albumin threshold g per dL",3.5],["alb75Loss","Albumin loss per year",0.03]];
if(block("ageing","alb75","<h3>Albumin-reserve checker — the carrier fleet thins</h3>"+
 '<p class="note">Teaching model, no dataset claimed: albumin carriers move cargo and hold fluid balance in the blood river. Treat the gap above a low threshold as carrier reserve.</p>'+
 fields(c75f)+'<p><button class="btn gold" id="alb75Run" type="button">Check albumin reserve</button> <button class="btn ghost" id="alb75Export" type="button">Export albumin check</button></p><div id="alb75Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#alb75Run").onclick=function(){
  var now=num("#alb75Now"),floor=num("#alb75Floor"),loss=num("#alb75Loss"),out=$("#alb75Out");
  if(![now,floor,loss].every(isFinite)||now<=0||floor<0||floor>=now||loss<=0){out.textContent="Enter a current albumin above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-floor)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, the carrier fleet reaches the chosen low threshold within a planning horizon, so nutrition, liver and kidney causes need audit early.":"Reserve lasts many decades at this teaching loss rate — illness and inflammation can still thin the carriers separately.";
  lastC={kind:"albumin-reserve-check",at:new Date().toISOString(),currentGPerDl:now,thresholdGPerDl:floor,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching albumin reserve model, no dataset claimed. Real assessment needs validated laboratory testing and clinical examination. Research model only, no medical advice."};
  out.textContent="Albumin "+now.toFixed(1)+" to "+floor.toFixed(1)+" g/dL at "+loss.toFixed(3)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#alb75Export").onclick=function(){if(!lastC){$("#alb75Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-albumin-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
