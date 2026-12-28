"use strict";
/* Loop 117: fructosamine-albumin ratio, dry-powder inhaler delivery, side-plank reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Fructosamine-albumin checker in Evidence */
var a117f=[["fruct117Val","Fructosamine umol/L",320],["fruct117Alb","Albumin g/L",32]];
if(block("evidence","fruct117","<h3>Fructosamine-albumin ratio checker — sugar-tagged stores over supply stores</h3>"+
 '<p class="note">Teaching model: fructosamine is sugar tags stuck on blood proteins over recent weeks; albumin is the supply store carrying many of those tags. Heavy tagging against thin stores raises the ratio (fructosamine over albumin).</p>'+
 fields(a117f)+'<p><button class="btn gold" id="fruct117Run" type="button">Check fructosamine-albumin ratio</button> <button class="btn ghost" id="fruct117Export" type="button">Export ratio check</button></p><div id="fruct117Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#fruct117Run").onclick=function(){
  var ua=num("#fruct117Val"),alb=num("#fruct117Alb"),out=$("#fruct117Out");
  if(![ua,alb].every(isFinite)||ua<0||alb<=0){out.textContent="Enter fructosamine at least 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua/alb;
  var verdict=ratio>=5?"FRUCTOSAMINE-ALBUMIN WARNING: sugar tagging is heavy against thin stores in this model, so recent glucose, protein turnover, thyroid and kidney drivers need audit together.":"Ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"fructosamine-albumin-ratio-check",at:new Date().toISOString(),fructosamineUmolL:ua,albuminGL:alb,ratio:ratio,verdict:verdict,caveat:"Teaching fructosamine-albumin ratio model, not clinical classification. Real assessment needs current guideline rules, assay, units, fasting state, trend and clinician review. Research model only, no medical advice."};
  out.textContent="Fructosamine "+ua.toFixed(0)+" over albumin "+alb.toFixed(0)+" gives ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#fruct117Export").onclick=function(){if(!lastA){$("#fruct117Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-fructosamine-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Dry-powder inhaler delivery checker in Simulator */
var b117f=[["dpi117Dose","Dose prepared mg",20],["dpi117Ret","Retained share percent",60],["dpi117Abs","Lung-deposited share percent",30],["dpi117Need","Delivered dose needed mg",10]];
if(block("simulator","dpi117","<h3>Dry-powder inhaler delivery checker — breathing powder cargo into the lungs</h3>"+
 '<p class="note">Synthetic model: inhaled powder must leave the device, stay airborne past the throat and deposit in the lungs. Retained and deposited shares multiply, so both leaks matter. Research model only — never a dosing guide.</p>'+
 fields(b117f)+'<p><button class="btn gold" id="dpi117Run" type="button">Check dry-powder inhaler delivery</button> <button class="btn ghost" id="dpi117Export" type="button">Export delivery check</button></p><div id="dpi117Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#dpi117Run").onclick=function(){
  var dose=num("#dpi117Dose"),ret=num("#dpi117Ret"),abs=num("#dpi117Abs"),need=num("#dpi117Need"),out=$("#dpi117Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — inspiratory flow, humidity and airway narrowing can still change arrival.":"DRY-POWDER-INHALER WARNING: too little cargo arrives in this model, so inspiratory flow, device emptying, throat loss and deposition need audit before raising the dose.";
  lastB={kind:"dry-powder-inhaler-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,lungDepositedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic dry-powder inhaler delivery model. Real delivery depends on inspiratory flow, device emptying, throat loss, deposition, airway state and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#dpi117Export").onclick=function(){if(!lastB){$("#dpi117Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-dry-powder-inhaler-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Side-plank reserve checker in Ageing */
var c117f=[["side117Now","Current side-plank seconds",60],["side117Floor","Low threshold seconds",20],["side117Loss","Side-plank seconds lost per year",1.34]];
if(block("ageing","side117","<h3>Side-plank reserve checker — holding one-sided trunk stiffness against gravity</h3>"+
 '<p class="note">Teaching model, no dataset claimed: side-plank seconds above a low threshold are one-sided trunk, hip and shoulder reserve; the weaker side usually sets the limit.</p>'+
 fields(c117f)+'<p><button class="btn gold" id="side117Run" type="button">Check side-plank reserve</button> <button class="btn ghost" id="side117Export" type="button">Export side-plank check</button></p><div id="side117Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#side117Run").onclick=function(){
  var now=num("#side117Now"),wall=num("#side117Floor"),loss=num("#side117Loss"),out=$("#side117Out");
  if(![now,wall,loss].every(isFinite)||now<=0||wall>=now||loss<=0){out.textContent="Enter current side-plank seconds above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-wall)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, side-plank hold reaches the chosen low threshold within a planning horizon, so oblique, hip and shoulder drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend side-plank reserve separately.";
  lastC={kind:"side-plank-reserve-check",at:new Date().toISOString(),currentSidePlankSeconds:now,thresholdSidePlankSeconds:wall,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching side-plank reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Side plank "+now.toFixed(0)+" to "+wall.toFixed(0)+" seconds at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#side117Export").onclick=function(){if(!lastC){$("#side117Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-side-plank-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
