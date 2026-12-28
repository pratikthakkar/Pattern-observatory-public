"use strict";
/* Loop 139: BALP-albumin ratio, tracheostomy nebuliser delivery, hip-adduction reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 BALP-albumin checker in Evidence */
var a139f=[["bal139Val","BALP U/L",32],["bal139Alb","Albumin g/L",32]];
if(block("evidence","bal139","<h3>BALP-albumin ratio checker — bone-builder enzyme signal over supply stores</h3>"+
 '<p class="note">Teaching model: BALP (bone alkaline phosphatase) is made by osteoblasts, the cells that build new bone; albumin is the supply store. BALP x10 over albumin is an arbitrary teaching scaling only, so a strong bone-building signal against thin stores raises the scaled ratio.</p>'+
 fields(a139f)+'<p><button class="btn gold" id="bal139Run" type="button">Check BALP-albumin ratio</button> <button class="btn ghost" id="bal139Export" type="button">Export ratio check</button></p><div id="bal139Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#bal139Run").onclick=function(){
  var ua=num("#bal139Val"),alb=num("#bal139Alb"),out=$("#bal139Out");
  if(![ua,alb].every(isFinite)||ua<=0||alb<=0){out.textContent="Enter BALP above 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua*10/alb;
  var verdict=ratio>=5?"BALP-ALBUMIN WARNING: the bone-eating signal is strong against thin stores in this model, so bone formation, liver cross-reactivity, assay method and albumin drivers need audit together.":"Scaled ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"balp-albumin-ratio-check",at:new Date().toISOString(),balpUL:ua,albuminGL:alb,scaledRatio:ratio,verdict:verdict,caveat:"Teaching BALP-albumin scaled-ratio model with arbitrary x10 scaling, not clinical classification. Real assessment needs current guideline rules, assay standardisation, bone and kidney context, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="BALP "+ua.toFixed(0)+" x10 over albumin "+alb.toFixed(0)+" gives scaled ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#bal139Export").onclick=function(){if(!lastA){$("#bal139Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-balp-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Tracheostomy nebuliser delivery checker in Simulator */
var b139f=[["trn139Dose","Dose prepared mg",20],["trn139Ret","Retained share percent",60],["trn139Abs","Lung-deposited share percent",30],["trn139Need","Delivered dose needed mg",10]];
if(block("simulator","trn139","<h3>Tracheostomy nebuliser delivery checker — mist enters through a tracheostomy tube</h3>"+
 '<p class="note">Synthetic model: a tracheostomy tube bypasses the nose and mouth, so mist enters the windpipe directly and then cargo must deposit in the lungs. Retained and deposited shares multiply, so tube position, cuff state, humidification and deposition all matter. Research model only — never a dosing guide.</p>'+
 fields(b139f)+'<p><button class="btn gold" id="trn139Run" type="button">Check tracheostomy nebuliser delivery</button> <button class="btn ghost" id="trn139Export" type="button">Export delivery check</button></p><div id="trn139Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#trn139Run").onclick=function(){
  var dose=num("#trn139Dose"),ret=num("#trn139Ret"),abs=num("#trn139Abs"),need=num("#trn139Need"),out=$("#trn139Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — tube blockage and airway narrowing can still change arrival.":"TRACHEOSTOMY-NEBULISER WARNING: too little cargo arrives in this model, so tube position, cuff state, humidification, particle size and deposition need audit before raising the dose.";
  lastB={kind:"tracheostomy-nebuliser-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,lungDepositedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic tracheostomy nebuliser delivery model. Real delivery depends on tube position, cuff state, humidification, particle size, gas flow, deposition, airway state and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#trn139Export").onclick=function(){if(!lastB){$("#trn139Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-tracheostomy-nebuliser-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Hip-adduction reserve checker in Ageing */
var c139f=[["had139Now","Current hip-adduction cm",40],["had139Floor","Low threshold cm",15],["had139Loss","Centimetres lost per year",0.83]];
if(block("ageing","had139","<h3>Hip-adduction reserve checker — leg moving inward measured at the hip</h3>"+
 '<p class="note">Teaching model, no dataset claimed: hip-adduction centimetres above a low threshold are inward leg-squeeze reserve; groin pain or fear usually shortens the squeeze first.</p>'+
 fields(c139f)+'<p><button class="btn gold" id="had139Run" type="button">Check hip-adduction reserve</button> <button class="btn ghost" id="had139Export" type="button">Export hip-adduction check</button></p><div id="had139Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#had139Run").onclick=function(){
  var now=num("#had139Now"),wall=num("#had139Floor"),loss=num("#had139Loss"),out=$("#had139Out");
  if(![now,wall,loss].every(isFinite)||now<=0||wall>=now||loss<=0){out.textContent="Enter current hip-adduction cm above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-wall)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, hip adduction reaches the chosen low threshold within a planning horizon, so hip, adductor and balance drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend hip reserve separately.";
  lastC={kind:"hip-adduction-reserve-check",at:new Date().toISOString(),currentCm:now,thresholdCm:wall,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching hip-adduction reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Hip adduction "+now.toFixed(0)+" to "+wall.toFixed(0)+" at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#had139Export").onclick=function(){if(!lastC){$("#had139Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-hip-adduction-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
