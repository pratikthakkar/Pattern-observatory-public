"use strict";
/* Loop 100: amylase-albumin ratio, intramuscular depot delivery, heel-rise reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Amylase-albumin checker in Evidence */
var a100f=[["amy100Val","Amylase units/L",320],["amy100Alb","Albumin g/L",32]];
if(block("evidence","amy100","<h3>Amylase-albumin ratio checker — pancreas signal over supply stores</h3>"+
 '<p class="note">Teaching model: amylase is a starch-cutting enzyme mainly from pancreas and saliva glands; albumin is the supply store. A loud enzyme signal against thin stores raises the ratio.</p>'+
 fields(a100f)+'<p><button class="btn gold" id="amy100Run" type="button">Check amylase-albumin ratio</button> <button class="btn ghost" id="amy100Export" type="button">Export ratio check</button></p><div id="amy100Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#amy100Run").onclick=function(){
  var ua=num("#amy100Val"),alb=num("#amy100Alb"),out=$("#amy100Out");
  if(![ua,alb].every(isFinite)||ua<0||alb<=0){out.textContent="Enter amylase at least 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua/alb;
  var verdict=ratio>=5?"AMYLASE-ALBUMIN WARNING: pancreas signal is loud against thin stores in this model, so pancreas, saliva gland, gut, kidney and nutrition drivers need audit together.":"Ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"amylase-albumin-ratio-check",at:new Date().toISOString(),amylaseUnitsL:ua,albuminGL:alb,ratio:ratio,verdict:verdict,caveat:"Teaching amylase-albumin ratio model, not clinical classification. Real assessment needs current guideline rules, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="Amylase "+ua.toFixed(0)+" over albumin "+alb.toFixed(0)+" gives ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#amy100Export").onclick=function(){if(!lastA){$("#amy100Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-amylase-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Intramuscular depot delivery checker in Simulator */
var b100f=[["im100Dose","Dose into muscle depot mg",20],["im100Ret","Retained share percent",60],["im100Abs","Absorbed share percent",30],["im100Need","Delivered dose needed mg",10]];
if(block("simulator","im100","<h3>Intramuscular depot delivery checker — depot inside muscle</h3>"+
 '<p class="note">Synthetic model: cargo parked in a depot inside muscle must stay there and then be absorbed into blood or lymph. Retention and absorption multiply, so both leaks matter. Research model only — never a dosing guide.</p>'+
 fields(b100f)+'<p><button class="btn gold" id="im100Run" type="button">Check intramuscular delivery</button> <button class="btn ghost" id="im100Export" type="button">Export delivery check</button></p><div id="im100Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#im100Run").onclick=function(){
  var dose=num("#im100Dose"),ret=num("#im100Ret"),abs=num("#im100Abs"),need=num("#im100Need"),out=$("#im100Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — placement, spread and clearance can still change arrival.":"INTRAMUSCULAR WARNING: too little cargo arrives in this model, so depot retention, absorption and site need audit before raising the dose.";
  lastB={kind:"intramuscular-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,absorbedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic intramuscular delivery model. Real delivery depends on depot site, blood flow, formulation and tissue state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#im100Export").onclick=function(){if(!lastB){$("#im100Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-intramuscular-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Heel-rise reserve checker in Ageing */
var c100f=[["heel100Now","Current heel rises",25],["heel100Floor","Low threshold heel rises",10],["heel100Loss","Heel rises lost per year",0.5]];
if(block("ageing","heel100","<h3>Heel-rise reserve checker — rising onto tiptoes</h3>"+
 '<p class="note">Teaching model, no dataset claimed: heel rises above a low threshold are calf, balance, walking and stair reserve.</p>'+
 fields(c100f)+'<p><button class="btn gold" id="heel100Run" type="button">Check heel-rise reserve</button> <button class="btn ghost" id="heel100Export" type="button">Export heel-rise check</button></p><div id="heel100Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#heel100Run").onclick=function(){
  var now=num("#heel100Now"),floor=num("#heel100Floor"),loss=num("#heel100Loss"),out=$("#heel100Out");
  if(![now,floor,loss].every(isFinite)||now<=0||floor>=now||loss<=0){out.textContent="Enter current heel rises above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-floor)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, heel rises reach the chosen low threshold within a planning horizon, so calf, tendon, nerve and balance drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend heel rises separately.";
  lastC={kind:"heel-rise-reserve-check",at:new Date().toISOString(),currentHeelRises:now,thresholdHeelRises:floor,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching heel-rise reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Heel rises "+now.toFixed(0)+" to "+floor.toFixed(0)+" at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#heel100Export").onclick=function(){if(!lastC){$("#heel100Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-heel-rise-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
