"use strict";
/* Loop 142: dkk1-albumin ratio, inspiratory limb nebuliser delivery, shoulder external-rotation reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 DKK1-albumin checker in Evidence */
var a142f=[["dkk142Val","DKK1 ng/mL",32],["dkk142Alb","Albumin g/L",32]];
if(block("evidence","dkk142","<h3>DKK1-albumin ratio checker — Wnt-brake signal over supply stores</h3>"+
 '<p class="note">Teaching model: DKK1 is a protein linked to Wnt signalling brake on bone building; albumin is the supply store. DKK1 x10 over albumin is an arbitrary teaching scaling only, so a strong Wnt-brake signal against thin stores raises the scaled ratio.</p>'+
 fields(a142f)+'<p><button class="btn gold" id="dkk142Run" type="button">Check DKK1-albumin ratio</button> <button class="btn ghost" id="dkk142Export" type="button">Export ratio check</button></p><div id="dkk142Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#dkk142Run").onclick=function(){
  var ua=num("#dkk142Val"),alb=num("#dkk142Alb"),out=$("#dkk142Out");
  if(![ua,alb].every(isFinite)||ua<=0||alb<=0){out.textContent="Enter DKK1 above 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua*10/alb;
  var verdict=ratio>=5?"DKK1-ALBUMIN WARNING: the Wnt-brake signal is strong against thin stores in this model, so bone building, inflammation, assay method and albumin drivers need audit together.":"Scaled ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"dkk1-albumin-ratio-check",at:new Date().toISOString(),dkk1NgMl:ua,albuminGL:alb,scaledRatio:ratio,verdict:verdict,caveat:"Teaching dkk1-albumin scaled-ratio model with arbitrary x10 scaling, not clinical classification. Real assessment needs current guideline rules, assay standardisation, bone and kidney context, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="DKK1 "+ua.toFixed(0)+" x10 over albumin "+alb.toFixed(0)+" gives scaled ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#dkk142Export").onclick=function(){if(!lastA){$("#dkk142Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-dkk1-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Inspiratory-limb nebuliser delivery checker in Simulator */
var b142f=[["iln142Dose","Dose prepared mg",20],["iln142Ret","Retained share percent",60],["iln142Abs","Lung-deposited share percent",30],["iln142Need","Delivered dose needed mg",10]];
if(block("simulator","iln142","<h3>Inspiratory-limb nebuliser delivery checker — mist joins in the inspiratory limb</h3>"+
 '<p class="note">Synthetic model: mist joins in the inspiratory limb before the Y-piece, so it travels the circuit length and then cargo must deposit in the lungs. Retained and deposited shares multiply, so limb position, circuit flow, humidification and deposition all matter. Research model only — never a dosing guide.</p>'+
 fields(b142f)+'<p><button class="btn gold" id="iln142Run" type="button">Check inspiratory limb nebuliser delivery</button> <button class="btn ghost" id="iln142Export" type="button">Export delivery check</button></p><div id="iln142Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#iln142Run").onclick=function(){
  var dose=num("#iln142Dose"),ret=num("#iln142Ret"),abs=num("#iln142Abs"),need=num("#iln142Need"),out=$("#iln142Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — circuit leak and airway narrowing can still change arrival.":"INSPIRATORY-LIMB-NEBULISER WARNING: too little cargo arrives in this model, so limb position, circuit flow, humidification, particle size and deposition need audit before raising the dose.";
  lastB={kind:"inspiratory-limb-nebuliser-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,lungDepositedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic inspiratory limb nebuliser delivery model. Real delivery depends on limb position, circuit flow, humidification, particle size, gas flow, deposition, airway state and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#iln142Export").onclick=function(){if(!lastB){$("#iln142Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-inspiratory-limb-nebuliser-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Shoulder external-rotation reserve checker in Ageing */
var c142f=[["ser142Now","Current shoulder external-rotation cm",40],["ser142Floor","Low threshold cm",15],["ser142Loss","Centimetres lost per year",0.83]];
if(block("ageing","ser142","<h3>Shoulder external-rotation reserve checker — forearm turning outward measured at the shoulder</h3>"+
 '<p class="note">Teaching model, no dataset claimed: shoulder external-rotation centimetres above a low threshold are outward forearm-turn reserve; shoulder stiffness or fear usually shortens the turn first.</p>'+
 fields(c142f)+'<p><button class="btn gold" id="ser142Run" type="button">Check shoulder external-rotation reserve</button> <button class="btn ghost" id="ser142Export" type="button">Export shoulder external-rotation check</button></p><div id="ser142Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#ser142Run").onclick=function(){
  var now=num("#ser142Now"),wall=num("#ser142Floor"),loss=num("#ser142Loss"),out=$("#ser142Out");
  if(![now,wall,loss].every(isFinite)||now<=0||wall>=now||loss<=0){out.textContent="Enter current shoulder external-rotation cm above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-wall)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, shoulder external rotation reaches the chosen low threshold within a planning horizon, so shoulder, capsule and balance drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend shoulder reserve separately.";
  lastC={kind:"shoulder-external-rotation-reserve-check",at:new Date().toISOString(),currentCm:now,thresholdCm:wall,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching shoulder external-rotation reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Shoulder external rotation "+now.toFixed(0)+" to "+wall.toFixed(0)+" at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#ser142Export").onclick=function(){if(!lastC){$("#ser142Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-shoulder-external-rotation-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
