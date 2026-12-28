"use strict";
/* Loop 105: procalcitonin-albumin ratio, intradermal delivery, backward-walk reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Procalcitonin-albumin checker in Evidence */
var a105f=[["pct105Val","Procalcitonin ng/mL",3.2],["pct105Alb","Albumin g/L",32]];
if(block("evidence","pct105","<h3>Procalcitonin-albumin ratio checker — bacterial alarm over supply stores</h3>"+
 '<p class="note">Teaching model: procalcitonin rises as a bacterial-infection alarm; albumin is the supply store. A loud alarm against thin stores raises the scaled ratio (procalcitonin x100 over albumin).</p>'+
 fields(a105f)+'<p><button class="btn gold" id="pct105Run" type="button">Check procalcitonin-albumin ratio</button> <button class="btn ghost" id="pct105Export" type="button">Export ratio check</button></p><div id="pct105Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#pct105Run").onclick=function(){
  var ua=num("#pct105Val"),alb=num("#pct105Alb"),out=$("#pct105Out");
  if(![ua,alb].every(isFinite)||ua<0||alb<=0){out.textContent="Enter procalcitonin at least 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua*100/alb;
  var verdict=ratio>=5?"PROCALCITONIN-ALBUMIN WARNING: bacterial alarm is loud against thin stores in this model, so infection source, kidney clearance and nutrition drivers need audit together.":"Ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"procalcitonin-albumin-ratio-check",at:new Date().toISOString(),procalcitoninNgMl:ua,albuminGL:alb,scaledRatio:ratio,verdict:verdict,caveat:"Teaching procalcitonin-albumin ratio model, not clinical classification. Real assessment needs current guideline rules, assay, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="Procalcitonin "+ua.toFixed(1)+" over albumin "+alb.toFixed(0)+" gives scaled ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#pct105Export").onclick=function(){if(!lastA){$("#pct105Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-procalcitonin-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Intradermal delivery checker in Simulator */
var b105f=[["id105Dose","Dose prepared mg",20],["id105Ret","Skin-layer-retained share percent",60],["id105Abs","Immune-cell-captured share percent",30],["id105Need","Delivered dose needed mg",10]];
if(block("simulator","id105","<h3>Intradermal delivery checker — into the immune-rich skin layer</h3>"+
 '<p class="note">Synthetic model: cargo placed in the dermis must stay in that thin layer and be captured by skin immune cells before leaking away. Retained and captured shares multiply, so both leaks matter. Research model only — never a dosing guide.</p>'+
 fields(b105f)+'<p><button class="btn gold" id="id105Run" type="button">Check intradermal delivery</button> <button class="btn ghost" id="id105Export" type="button">Export delivery check</button></p><div id="id105Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#id105Run").onclick=function(){
  var dose=num("#id105Dose"),ret=num("#id105Ret"),abs=num("#id105Abs"),need=num("#id105Need"),out=$("#id105Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — layer depth, leakage and capture can still change arrival.":"INTRADERMAL WARNING: too little cargo arrives in this model, so skin-layer retention, immune-cell capture and leakage need audit before raising the dose.";
  lastB={kind:"intradermal-delivery-check",at:new Date().toISOString(),doseMg:dose,skinLayerRetainedPercent:ret,immuneCellCapturedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic intradermal delivery model. Real delivery depends on layer depth, leakage, capture and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained in the skin layer and "+abs.toFixed(0)+" percent captured gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#id105Export").onclick=function(){if(!lastB){$("#id105Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-intradermal-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Backward-walk reserve checker in Ageing */
var c105f=[["back105Now","Current backward-walk speed m/s",1],["back105Floor","Low threshold backward-walk speed m/s",0.5],["back105Loss","Backward-walk speed lost per year m/s",0.017]];
if(block("ageing","back105","<h3>Backward-walk reserve checker — walking in reverse without falling</h3>"+
 '<p class="note">Teaching model, no dataset claimed: backward-walk speed above a low threshold is balance, leg strength, spatial sense and independence reserve.</p>'+
 fields(c105f)+'<p><button class="btn gold" id="back105Run" type="button">Check backward-walk reserve</button> <button class="btn ghost" id="back105Export" type="button">Export backward-walk check</button></p><div id="back105Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#back105Run").onclick=function(){
  var now=num("#back105Now"),floor=num("#back105Floor"),loss=num("#back105Loss"),out=$("#back105Out");
  if(![now,floor,loss].every(isFinite)||now<=0||floor>=now||loss<=0){out.textContent="Enter current backward-walk speed above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-floor)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, backward-walk speed reaches the chosen low threshold within a planning horizon, so balance, leg, spatial-sense and nerve drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend backward-walk reserve separately.";
  lastC={kind:"backward-walk-reserve-check",at:new Date().toISOString(),currentBackwardWalkSpeedMs:now,thresholdBackwardWalkSpeedMs:floor,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching backward-walk reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Backward-walk speed "+now.toFixed(2)+" to "+floor.toFixed(2)+" m/s at "+loss.toFixed(3)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#back105Export").onclick=function(){if(!lastC){$("#back105Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-backward-walk-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
