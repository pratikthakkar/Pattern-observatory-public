"use strict";
/* Loop 109: triglyceride-albumin ratio, transurethral-gel delivery, arm-curl reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Triglyceride-albumin checker in Evidence */
var a109f=[["tg109Val","Triglycerides mg/dL",320],["tg109Alb","Albumin g/L",32]];
if(block("evidence","tg109","<h3>Triglyceride-albumin ratio checker — fat flood over supply stores</h3>"+
 '<p class="note">Teaching model: triglyceride is fat flooding the bloodstream; albumin is the supply store. A deep fat flood against thin stores raises the ratio (triglycerides over albumin).</p>'+
 fields(a109f)+'<p><button class="btn gold" id="tg109Run" type="button">Check triglyceride-albumin ratio</button> <button class="btn ghost" id="tg109Export" type="button">Export ratio check</button></p><div id="tg109Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#tg109Run").onclick=function(){
  var ua=num("#tg109Val"),alb=num("#tg109Alb"),out=$("#tg109Out");
  if(![ua,alb].every(isFinite)||ua<0||alb<=0){out.textContent="Enter triglycerides at least 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua/alb;
  var verdict=ratio>=5?"TRIGLYCERIDE-ALBUMIN WARNING: fat flood is deep against thin stores in this model, so fat, sugar, alcohol and nutrition drivers need audit together.":"Ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"triglyceride-albumin-ratio-check",at:new Date().toISOString(),triglyceridesMgDl:ua,albuminGL:alb,ratio:ratio,verdict:verdict,caveat:"Teaching triglyceride-albumin ratio model, not clinical classification. Real assessment needs current guideline rules, assay, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="Triglycerides "+ua.toFixed(0)+" over albumin "+alb.toFixed(0)+" gives ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#tg109Export").onclick=function(){if(!lastA){$("#tg109Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-triglyceride-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Transurethral-gel delivery checker in Simulator */
var b109f=[["ure109Dose","Dose prepared mg",20],["ure109Ret","Retained share percent",60],["ure109Abs","Wall-absorbed share percent",30],["ure109Need","Delivered dose needed mg",10]];
if(block("simulator","ure109","<h3>Transurethral-gel delivery checker — coating the urethral wall</h3>"+
 '<p class="note">Synthetic model: a gel must coat the urethral wall, stay in place and cross the wall before being flushed out. Retained and absorbed shares multiply, so both leaks matter. Research model only — never a dosing guide.</p>'+
 fields(b109f)+'<p><button class="btn gold" id="ure109Run" type="button">Check transurethral-gel delivery</button> <button class="btn ghost" id="ure109Export" type="button">Export delivery check</button></p><div id="ure109Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#ure109Run").onclick=function(){
  var dose=num("#ure109Dose"),ret=num("#ure109Ret"),abs=num("#ure109Abs"),need=num("#ure109Need"),out=$("#ure109Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — placement, washout and capture can still change arrival.":"TRANSURETHRAL-GEL WARNING: too little cargo arrives in this model, so coating, retention and wall absorption need audit before raising the dose.";
  lastB={kind:"transurethral-gel-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,wallAbsorbedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic transurethral-gel delivery model. Real delivery depends on coating, retention, wall absorption, urine flushing and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#ure109Export").onclick=function(){if(!lastB){$("#ure109Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-transurethral-gel-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Arm-curl reserve checker in Ageing */
var c109f=[["arm109Now","Current arm curls in 30 seconds",25],["arm109Floor","Low threshold arm curls in 30 seconds",10],["arm109Loss","Arm curls lost per year",0.5]];
if(block("ageing","arm109","<h3>Arm-curl reserve checker — keeping arm strength for daily tasks</h3>"+
 '<p class="note">Teaching model, no dataset claimed: arm curls above a low threshold are arm power, grip, carrying and independence reserve.</p>'+
 fields(c109f)+'<p><button class="btn gold" id="arm109Run" type="button">Check arm-curl reserve</button> <button class="btn ghost" id="arm109Export" type="button">Export arm-curl check</button></p><div id="arm109Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#arm109Run").onclick=function(){
  var now=num("#arm109Now"),floor=num("#arm109Floor"),loss=num("#arm109Loss"),out=$("#arm109Out");
  if(![now,floor,loss].every(isFinite)||now<=0||floor>=now||loss<=0){out.textContent="Enter current arm curls above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-floor)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, arm curls reach the chosen low threshold within a planning horizon, so arm power, grip, joint and nerve drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend arm-strength reserve separately.";
  lastC={kind:"arm-curl-reserve-check",at:new Date().toISOString(),currentArmCurls:now,thresholdArmCurls:floor,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching arm-curl reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent= "Arm curls "+now.toFixed(0)+" to "+floor.toFixed(0)+" in 30 seconds at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#arm109Export").onclick=function(){if(!lastC){$("#arm109Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-arm-curl-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
