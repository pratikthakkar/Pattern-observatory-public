"use strict";
/* Loop 125: chemerin-albumin ratio, ultrasonic nebuliser delivery, y-balance-reach reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Chemerin-albumin checker in Evidence */
var a125f=[["che125Val","Chemerin ng/mL",32],["che125Alb","Albumin g/L",32]];
if(block("evidence","che125","<h3>Chemerin-albumin ratio checker — fat-liver messenger signal over supply stores</h3>"+
 '<p class="note">Teaching model: chemerin is a messenger linked to fat tissue, liver and inflammation; albumin is the supply store. Chemerin x10 over albumin is an arbitrary teaching scaling only, so a loud fat-liver messenger signal against thin stores raises the scaled ratio.</p>'+
 fields(a125f)+'<p><button class="btn gold" id="che125Run" type="button">Check chemerin-albumin ratio</button> <button class="btn ghost" id="che125Export" type="button">Export ratio check</button></p><div id="che125Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#che125Run").onclick=function(){
  var ua=num("#che125Val"),alb=num("#che125Alb"),out=$("#che125Out");
  if(![ua,alb].every(isFinite)||ua<=0||alb<=0){out.textContent="Enter chemerin above 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua*10/alb;
  var verdict=ratio>=5?"CHEMERIN-ALBUMIN WARNING: the fat-liver messenger signal is loud against thin stores in this model, so adiposity pattern, insulin sensitivity, infection, inflammation and albumin drivers need audit together.":"Scaled ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"chemerin-albumin-ratio-check",at:new Date().toISOString(),chemerinNgMl:ua,albuminGL:alb,scaledRatio:ratio,verdict:verdict,caveat:"Teaching chemerin-albumin scaled-ratio model with arbitrary x10 scaling, not clinical classification. Real assessment needs current guideline rules, assay standardisation, adiposity and inflammatory confounders, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="Chemerin "+ua.toFixed(0)+" x10 over albumin "+alb.toFixed(0)+" gives scaled ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#che125Export").onclick=function(){if(!lastA){$("#che125Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-chemerin-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Ultrasonic nebuliser delivery checker in Simulator */
var b125f=[["un125Dose","Dose prepared mg",20],["un125Ret","Retained share percent",60],["un125Abs","Lung-deposited share percent",30],["un125Need","Delivered dose needed mg",10]];
if(block("simulator","un125","<h3>Ultrasonic nebuliser delivery checker — sound waves shaking liquid into mist</h3>"+
 '<p class="note">Synthetic model: high-frequency sound waves shake liquid into a fine mist, then cargo must deposit in the lungs. Retained and deposited shares multiply, so heating, particle size, breathing pattern and deposition all matter. Research model only — never a dosing guide.</p>'+
 fields(b125f)+'<p><button class="btn gold" id="un125Run" type="button">Check ultrasonic nebuliser delivery</button> <button class="btn ghost" id="un125Export" type="button">Export delivery check</button></p><div id="un125Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#un125Run").onclick=function(){
  var dose=num("#un125Dose"),ret=num("#un125Ret"),abs=num("#un125Abs"),need=num("#un125Need"),out=$("#un125Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — heating, breathing pattern and airway narrowing can still change arrival.":"ULTRASONIC-NEBULISER WARNING: too little cargo arrives in this model, so heating, particle-size drift, residual volume, breathing pattern and deposition need audit before raising the dose.";
  lastB={kind:"ultrasonic-nebuliser-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,lungDepositedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic ultrasonic nebuliser delivery model. Real delivery depends on heating, particle-size drift, residual volume, breathing pattern, deposition, airway state and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#un125Export").onclick=function(){if(!lastB){$("#un125Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-ultrasonic-nebuliser-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Y-balance reach reserve checker in Ageing */
var c125f=[["yb125Now","Current Y-balance reach cm",75],["yb125Floor","Low threshold cm",45],["yb125Loss","Centimetres lost per year",1]];
if(block("ageing","yb125","<h3>Y-balance reach reserve checker — reaching one foot out while standing steady</h3>"+
 '<p class="note">Teaching model, no dataset claimed: reach centimetres above a low threshold are ankle, hip, trunk and attention reserve; pain or fear usually shortens the reach first.</p>'+
 fields(c125f)+'<p><button class="btn gold" id="yb125Run" type="button">Check y-balance-reach reserve</button> <button class="btn ghost" id="yb125Export" type="button">Export y-balance-reach check</button></p><div id="yb125Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#yb125Run").onclick=function(){
  var now=num("#yb125Now"),wall=num("#yb125Floor"),loss=num("#yb125Loss"),out=$("#yb125Out");
  if(![now,wall,loss].every(isFinite)||now<=0||wall>=now||loss<=0){out.textContent="Enter current Y-balance reach cm above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-wall)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, Y-balance reach reaches the chosen low threshold within a planning horizon, so ankle, hip, trunk and attention drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend reach reserve separately.";
  lastC={kind:"y-balance-reach-reserve-check",at:new Date().toISOString(),currentSeconds:now,thresholdSeconds:wall,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching y-balance-reach reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Y-balance reach "+now.toFixed(0)+" to "+wall.toFixed(0)+" at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#yb125Export").onclick=function(){if(!lastC){$("#yb125Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-y-balance-reach-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
