"use strict";
/* Loop 129: GDF15-albumin ratio, dosimetric nebuliser delivery, backward-reach reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 GDF15-albumin checker in Evidence */
var a129f=[["gdf129Val","GDF15 pg/mL",32],["gdf129Alb","Albumin g/L",32]];
if(block("evidence","gdf129","<h3>GDF15-albumin ratio checker — cellular stress signal over supply stores</h3>"+
 '<p class="note">Teaching model: GDF15 is a cellular stress signal released by many tissues; albumin is the supply store. GDF15 x10 over albumin is an arbitrary teaching scaling only, so a loud cellular stress signal against thin stores raises the scaled ratio.</p>'+
 fields(a129f)+'<p><button class="btn gold" id="gdf129Run" type="button">Check gdf15-albumin ratio</button> <button class="btn ghost" id="gdf129Export" type="button">Export ratio check</button></p><div id="gdf129Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#gdf129Run").onclick=function(){
  var ua=num("#gdf129Val"),alb=num("#gdf129Alb"),out=$("#gdf129Out");
  if(![ua,alb].every(isFinite)||ua<=0||alb<=0){out.textContent="Enter GDF15 above 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua*10/alb;
  var verdict=ratio>=5?"GDF15-ALBUMIN WARNING: the cellular stress signal is loud against thin stores in this model, so fasting, liver and kidney state, inflammation, assay method and albumin drivers need audit together.":"Scaled ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"gdf15-albumin-ratio-check",at:new Date().toISOString(),gdf15PgMl:ua,albuminGL:alb,scaledRatio:ratio,verdict:verdict,caveat:"Teaching gdf15-albumin scaled-ratio model with arbitrary x10 scaling, not clinical classification. Real assessment needs current guideline rules, assay standardisation, fasting state, liver/kidney and inflammatory confounders, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="GDF15 "+ua.toFixed(0)+" x10 over albumin "+alb.toFixed(0)+" gives scaled ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#gdf129Export").onclick=function(){if(!lastA){$("#gdf129Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-gdf15-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Dosimetric nebuliser delivery checker in Simulator */
var b129f=[["dos129Dose","Dose prepared mg",20],["dos129Ret","Retained share percent",60],["dos129Abs","Lung-deposited share percent",30],["dos129Need","Delivered dose needed mg",10]];
if(block("simulator","dos129","<h3>Dosimetric nebuliser delivery checker — mist released only during inhalation windows</h3>"+
 '<p class="note">Synthetic model: mist is released in timed pulses during inhalation, then cargo must deposit in the lungs. Retained and deposited shares multiply, so breath-timing drift, pulse width, particle size and deposition all matter. Research model only — never a dosing guide.</p>'+
 fields(b129f)+'<p><button class="btn gold" id="dos129Run" type="button">Check dosimetric nebuliser delivery</button> <button class="btn ghost" id="dos129Export" type="button">Export delivery check</button></p><div id="dos129Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#dos129Run").onclick=function(){
  var dose=num("#dos129Dose"),ret=num("#dos129Ret"),abs=num("#dos129Abs"),need=num("#dos129Need"),out=$("#dos129Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — breath-timing drift, pulse width and airway narrowing can still change arrival.":"DOSIMETRIC-NEBULISER WARNING: too little cargo arrives in this model, so breath-timing drift, pulse width, particle size, sensor delay and deposition need audit before raising the dose.";
  lastB={kind:"dosimetric-nebuliser-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,lungDepositedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic dosimetric nebuliser delivery model. Real delivery depends on breath-timing drift, pulse width, particle size, sensor delay, deposition, airway state and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#dos129Export").onclick=function(){if(!lastB){$("#dos129Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-dosimetric-nebuliser-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Backward reach reserve checker in Ageing */
var c129f=[["br129Now","Current backward reach cm",40],["br129Floor","Low threshold cm",15],["br129Loss","Centimetres lost per year",0.83]];
if(block("ageing","br129","<h3>Backward-reach reserve checker — reaching behind without turning or stepping</h3>"+
 '<p class="note">Teaching model, no dataset claimed: backward reach centimetres above a low threshold are shoulder, trunk and balance reserve; stiffness or fear usually shortens the reach first.</p>'+
 fields(c129f)+'<p><button class="btn gold" id="br129Run" type="button">Check backward-reach reserve</button> <button class="btn ghost" id="br129Export" type="button">Export backward-reach check</button></p><div id="br129Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#br129Run").onclick=function(){
  var now=num("#br129Now"),wall=num("#br129Floor"),loss=num("#br129Loss"),out=$("#br129Out");
  if(![now,wall,loss].every(isFinite)||now<=0||wall>=now||loss<=0){out.textContent="Enter current backward reach cm above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-wall)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, backward reach reaches the chosen low threshold within a planning horizon, so shoulder, trunk and balance drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend reach reserve separately.";
  lastC={kind:"backward-reach-reserve-check",at:new Date().toISOString(),currentSeconds:now,thresholdSeconds:wall,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching backward-reach reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Backward reach "+now.toFixed(0)+" to "+wall.toFixed(0)+" at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#br129Export").onclick=function(){if(!lastC){$("#br129Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-backward-reach-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
