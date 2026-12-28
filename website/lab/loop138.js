"use strict";
/* Loop 138: TRAP5b-albumin ratio, nasal-cannula nebuliser delivery, hip-abduction reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 TRAP5b-albumin checker in Evidence */
var a138f=[["trp138Val","TRAP5b U/L",32],["trp138Alb","Albumin g/L",32]];
if(block("evidence","trp138","<h3>TRAP5b-albumin ratio checker — bone-eating enzyme signal over supply stores</h3>"+
 '<p class="note">Teaching model: TRAP5b is released by osteoclasts, the cells that eat old bone; albumin is the supply store. TRAP5b x10 over albumin is an arbitrary teaching scaling only, so a strong bone-eating signal against thin stores raises the scaled ratio.</p>'+
 fields(a138f)+'<p><button class="btn gold" id="trp138Run" type="button">Check TRAP5b-albumin ratio</button> <button class="btn ghost" id="trp138Export" type="button">Export ratio check</button></p><div id="trp138Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#trp138Run").onclick=function(){
  var ua=num("#trp138Val"),alb=num("#trp138Alb"),out=$("#trp138Out");
  if(![ua,alb].every(isFinite)||ua<=0||alb<=0){out.textContent="Enter TRAP5b above 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua*10/alb;
  var verdict=ratio>=5?"TRAP5B-ALBUMIN WARNING: the bone-eating signal is strong against thin stores in this model, so bone turnover, kidney clearance, assay method and albumin drivers need audit together.":"Scaled ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"trap5b-albumin-ratio-check",at:new Date().toISOString(),trap5bUL:ua,albuminGL:alb,scaledRatio:ratio,verdict:verdict,caveat:"Teaching TRAP5b-albumin scaled-ratio model with arbitrary x10 scaling, not clinical classification. Real assessment needs current guideline rules, assay standardisation, bone and kidney context, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="TRAP5b "+ua.toFixed(0)+" x10 over albumin "+alb.toFixed(0)+" gives scaled ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#trp138Export").onclick=function(){if(!lastA){$("#trp138Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-trap5b-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Nasal-cannula nebuliser delivery checker in Simulator */
var b138f=[["ncn138Dose","Dose prepared mg",20],["ncn138Ret","Retained share percent",60],["ncn138Abs","Lung-deposited share percent",30],["ncn138Need","Delivered dose needed mg",10]];
if(block("simulator","ncn138","<h3>Nasal-cannula nebuliser delivery checker — mist is breathed through nasal prongs</h3>"+
 '<p class="note">Synthetic model: nasal prongs sit at the nostrils and mist mixes with inhaled air, then cargo must deposit in the lungs. Retained and deposited shares multiply, so prong position, nasal airflow, mouth breathing and deposition all matter. Research model only — never a dosing guide.</p>'+
 fields(b138f)+'<p><button class="btn gold" id="ncn138Run" type="button">Check nasal cannula nebuliser delivery</button> <button class="btn ghost" id="ncn138Export" type="button">Export delivery check</button></p><div id="ncn138Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#ncn138Run").onclick=function(){
  var dose=num("#ncn138Dose"),ret=num("#ncn138Ret"),abs=num("#ncn138Abs"),need=num("#ncn138Need"),out=$("#ncn138Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — mouth breathing and airway narrowing can still change arrival.":"NASAL-CANNULA-NEBULISER WARNING: too little cargo arrives in this model, so prong position, nasal airflow, mouth breathing, particle size and deposition need audit before raising the dose.";
  lastB={kind:"nasal-cannula-nebuliser-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,lungDepositedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic nasal-cannula nebuliser delivery model. Real delivery depends on prong position, nasal airflow, mouth breathing, particle size, gas flow, deposition, airway state and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#ncn138Export").onclick=function(){if(!lastB){$("#ncn138Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-nasal-cannula-nebuliser-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Hip-abduction reserve checker in Ageing */
var c138f=[["ha138Now","Current hip-abduction cm",40],["ha138Floor","Low threshold cm",15],["ha138Loss","Centimetres lost per year",0.83]];
if(block("ageing","ha138","<h3>Hip-abduction reserve checker — leg moving sideways measured at the hip</h3>"+
 '<p class="note">Teaching model, no dataset claimed: hip-abduction centimetres above a low threshold are sideways leg-lift reserve; hip pain or fear usually shortens the lift first.</p>'+
 fields(c138f)+'<p><button class="btn gold" id="ha138Run" type="button">Check hip-abduction reserve</button> <button class="btn ghost" id="ha138Export" type="button">Export hip-abduction check</button></p><div id="ha138Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#ha138Run").onclick=function(){
  var now=num("#ha138Now"),wall=num("#ha138Floor"),loss=num("#ha138Loss"),out=$("#ha138Out");
  if(![now,wall,loss].every(isFinite)||now<=0||wall>=now||loss<=0){out.textContent="Enter current hip-abduction cm above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-wall)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, hip abduction reaches the chosen low threshold within a planning horizon, so hip, glute and balance drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend hip reserve separately.";
  lastC={kind:"hip-abduction-reserve-check",at:new Date().toISOString(),currentCm:now,thresholdCm:wall,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching hip-abduction reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Hip abduction "+now.toFixed(0)+" to "+wall.toFixed(0)+" at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#ha138Export").onclick=function(){if(!lastC){$("#ha138Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-hip-abduction-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
