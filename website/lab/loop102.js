"use strict";
/* Loop 102: creatine-kinase-albumin ratio, intra-arterial delivery, stair-climb reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Creatine-kinase-albumin checker in Evidence */
var a102f=[["ck102Val","Creatine kinase units/L",640],["ck102Alb","Albumin g/L",32]];
if(block("evidence","ck102","<h3>Creatine-kinase-albumin ratio checker — muscle-strain signal over supply stores</h3>"+
 '<p class="note">Teaching model: creatine kinase leaks from strained muscle; albumin is the supply store. A loud muscle signal against thin stores raises the ratio.</p>'+
 fields(a102f)+'<p><button class="btn gold" id="ck102Run" type="button">Check creatine-kinase-albumin ratio</button> <button class="btn ghost" id="ck102Export" type="button">Export ratio check</button></p><div id="ck102Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#ck102Run").onclick=function(){
  var ua=num("#ck102Val"),alb=num("#ck102Alb"),out=$("#ck102Out");
  if(![ua,alb].every(isFinite)||ua<0||alb<=0){out.textContent="Enter creatine kinase at least 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua/alb;
  var verdict=ratio>=10?"CREATINE-KINASE-ALBUMIN WARNING: muscle-strain signal is loud against thin stores in this model, so muscle injury, exertion, medicines and nutrition drivers need audit together.":"Ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"creatine-kinase-albumin-ratio-check",at:new Date().toISOString(),creatineKinaseUnitsL:ua,albuminGL:alb,ratio:ratio,verdict:verdict,caveat:"Teaching creatine-kinase-albumin ratio model, not clinical classification. Real assessment needs current guideline rules, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="Creatine kinase "+ua.toFixed(0)+" over albumin "+alb.toFixed(0)+" gives ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#ck102Export").onclick=function(){if(!lastA){$("#ck102Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-creatine-kinase-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Intra-arterial delivery checker in Simulator */
var b102f=[["ia102Dose","Dose prepared mg",20],["ia102Ret","Artery-reaching share percent",60],["ia102Abs","Tissue-captured share percent",30],["ia102Need","Delivered dose needed mg",10]];
if(block("simulator","ia102","<h3>Intra-arterial delivery checker — straight into the feeding artery</h3>"+
 '<p class="note">Synthetic model: cargo sent into a feeding artery must reach the target branch and be captured by tissue before washout. Reaching and captured shares multiply, so both leaks matter. Research model only — never a dosing guide.</p>'+
 fields(b102f)+'<p><button class="btn gold" id="ia102Run" type="button">Check intra-arterial delivery</button> <button class="btn ghost" id="ia102Export" type="button">Export delivery check</button></p><div id="ia102Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#ia102Run").onclick=function(){
  var dose=num("#ia102Dose"),ret=num("#ia102Ret"),abs=num("#ia102Abs"),need=num("#ia102Need"),out=$("#ia102Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — flow, branch choice and washout can still change arrival.":"INTRA-ARTERIAL WARNING: too little cargo arrives in this model, so branch reach, capture and washout need audit before raising the dose.";
  lastB={kind:"intra-arterial-delivery-check",at:new Date().toISOString(),doseMg:dose,arteryReachingPercent:ret,tissueCapturedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic intra-arterial delivery model. Real delivery depends on flow, branch anatomy, capture, washout and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent reaching the artery and "+abs.toFixed(0)+" percent captured gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#ia102Export").onclick=function(){if(!lastB){$("#ia102Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-intra-arterial-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Stair-climb reserve checker in Ageing */
var c102f=[["stair102Now","Current stair steps per minute",24],["stair102Floor","Low threshold stair steps per minute",12],["stair102Loss","Stair steps per minute lost per year",0.4]];
if(block("ageing","stair102","<h3>Stair-climb reserve checker — climbing without the rail</h3>"+
 '<p class="note">Teaching model, no dataset claimed: stair steps above a low threshold are leg power, heart-lung reserve, balance and independence reserve.</p>'+
 fields(c102f)+'<p><button class="btn gold" id="stair102Run" type="button">Check stair-climb reserve</button> <button class="btn ghost" id="stair102Export" type="button">Export stair-climb check</button></p><div id="stair102Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#stair102Run").onclick=function(){
  var now=num("#stair102Now"),floor=num("#stair102Floor"),loss=num("#stair102Loss"),out=$("#stair102Out");
  if(![now,floor,loss].every(isFinite)||now<=0||floor>=now||loss<=0){out.textContent="Enter current stair steps above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-floor)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, stair steps reach the chosen low threshold within a planning horizon, so muscle, joint, heart-lung and balance drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend stair-climb reserve separately.";
  lastC={kind:"stair-climb-reserve-check",at:new Date().toISOString(),currentStairStepsPerMinute:now,thresholdStairStepsPerMinute:floor,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching stair-climb reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Stair steps "+now.toFixed(0)+" to "+floor.toFixed(0)+" at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#stair102Export").onclick=function(){if(!lastC){$("#stair102Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-stair-climb-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
