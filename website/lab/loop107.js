"use strict";
/* Loop 107: ketone-albumin ratio, rectal delivery, step-length reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Ketone-albumin checker in Evidence */
var a107f=[["ket107Val","Ketone mmol/L",3.2],["ket107Alb","Albumin g/L",32]];
if(block("evidence","ket107","<h3>Ketone-albumin ratio checker — fuel-switch smoke over supply stores</h3>"+
 '<p class="note">Teaching model: ketones are smoke from a body switching to fat fuel; albumin is the supply store. Thick smoke against thin stores raises the scaled ratio (ketone x100 over albumin).</p>'+
 fields(a107f)+'<p><button class="btn gold" id="ket107Run" type="button">Check ketone-albumin ratio</button> <button class="btn ghost" id="ket107Export" type="button">Export ratio check</button></p><div id="ket107Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#ket107Run").onclick=function(){
  var ua=num("#ket107Val"),alb=num("#ket107Alb"),out=$("#ket107Out");
  if(![ua,alb].every(isFinite)||ua<0||alb<=0){out.textContent="Enter ketone at least 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua*100/alb;
  var verdict=ratio>=5?"KETONE-ALBUMIN WARNING: fuel-switch smoke is thick against thin stores in this model, so fuel, acid and nutrition drivers need audit together.":"Ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"ketone-albumin-ratio-check",at:new Date().toISOString(),ketonesMmolL:ua,albuminGL:alb,scaledRatio:ratio,verdict:verdict,caveat:"Teaching ketone-albumin ratio model, not clinical classification. Real assessment needs current guideline rules, assay, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="Ketone "+ua.toFixed(1)+" over albumin "+alb.toFixed(0)+" gives scaled ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#ket107Export").onclick=function(){if(!lastA){$("#ket107Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-ketone-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Rectal delivery checker in Simulator */
var b107f=[["rec107Dose","Dose prepared mg",20],["rec107Ret","Retained share percent",60],["rec107Abs","Wall-absorbed share percent",30],["rec107Need","Delivered dose needed mg",10]];
if(block("simulator","rec107","<h3>Rectal delivery checker — melt, stay, cross the wall</h3>"+
 '<p class="note">Synthetic model: a suppository must melt, stay in place and cross the rectal wall before being expelled. Retained and captured shares multiply, so both leaks matter. Research model only — never a dosing guide.</p>'+
 fields(b107f)+'<p><button class="btn gold" id="rec107Run" type="button">Check rectal delivery</button> <button class="btn ghost" id="rec107Export" type="button">Export delivery check</button></p><div id="rec107Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#rec107Run").onclick=function(){
  var dose=num("#rec107Dose"),ret=num("#rec107Ret"),abs=num("#rec107Abs"),need=num("#rec107Need"),out=$("#rec107Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — placement, washout and capture can still change arrival.":"RECTAL WARNING: too little cargo arrives in this model, so melting, retention and wall absorption need audit before raising the dose.";
  lastB={kind:"rectal-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,wallAbsorbedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic rectal delivery model. Real delivery depends on melting, retention, wall absorption and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#rec107Export").onclick=function(){if(!lastB){$("#rec107Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-rectal-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Step-length reserve checker in Ageing */
var c107f=[["step107Now","Current step length m",0.7],["step107Floor","Low threshold step length m",0.45],["step107Loss","Step length lost per year m",0.0083]];
if(block("ageing","step107","<h3>Step-length reserve checker — stride shortening with age</h3>"+
 '<p class="note">Teaching model, no dataset claimed: step length above a low threshold is leg power, balance, joint range and independence reserve.</p>'+
 fields(c107f)+'<p><button class="btn gold" id="step107Run" type="button">Check step-length reserve</button> <button class="btn ghost" id="step107Export" type="button">Export step-length check</button></p><div id="step107Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#step107Run").onclick=function(){
  var now=num("#step107Now"),floor=num("#step107Floor"),loss=num("#step107Loss"),out=$("#step107Out");
  if(![now,floor,loss].every(isFinite)||now<=0||floor>=now||loss<=0){out.textContent="Enter current step length above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-floor)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, step length reaches the chosen low threshold within a planning horizon, so leg power, balance, joint and nerve drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend step-length reserve separately.";
  lastC={kind:"step-length-reserve-check",at:new Date().toISOString(),currentStepLengthMs:now,thresholdStepLengthMs:floor,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching step-length reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Step length "+now.toFixed(2)+" to "+floor.toFixed(2)+" m at "+loss.toFixed(4)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#step107Export").onclick=function(){if(!lastC){$("#step107Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-step-length-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
