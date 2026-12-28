"use strict";
/* Loop 153: vitamin D binding protein-albumin ratio, foot-pedal nebuliser delivery, wrist ulnar deviation reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Vitamin D binding protein-albumin checker in Evidence */
var a153f=[["vbp153Val","Vitamin D binding protein mg/L",32],["vbp153Alb","Albumin g/L",32]];
if(block("evidence","vbp153","<h3>Vitamin D binding protein-albumin ratio checker — vitamin D carrier signal over supply stores</h3>"+
 '<p class="note">Teaching model: vitamin D binding protein carries vitamin D in blood; albumin is the supply store. Vitamin D binding protein x10 over albumin is an arbitrary teaching scaling only, so a strong vitamin D carrier signal against thin stores raises the scaled ratio.</p>'+
 fields(a153f)+'<p><button class="btn gold" id="vbp153Run" type="button">Check vitamin D binding protein-albumin ratio</button> <button class="btn ghost" id="vbp153Export" type="button">Export ratio check</button></p><div id="vbp153Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#vbp153Run").onclick=function(){
  var ua=num("#vbp153Val"),alb=num("#vbp153Alb"),out=$("#vbp153Out");
  if(![ua,alb].every(isFinite)||ua<=0||alb<=0){out.textContent="Enter vitamin D binding protein above 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua*10/alb;
  var verdict=ratio>=5?"VITAMIN-D-BINDING-PROTEIN-ALBUMIN WARNING: the vitamin D carrier signal is strong against thin stores in this model, so total and free 25-hydroxyvitamin D, calcium, PTH, liver and kidney function, assay method and albumin drivers need audit together.":"Scaled ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"vitamin-d-binding-protein-albumin-ratio-check",at:new Date().toISOString(),vitaminDBindingProteinMgL:ua,albuminGL:alb,scaledRatio:ratio,verdict:verdict,caveat:"Teaching vitamin D binding protein-albumin scaled-ratio model with arbitrary x10 scaling, not clinical classification. Real assessment needs current guideline rules, assay standardisation, total and free 25-hydroxyvitamin D, calcium, PTH, liver and kidney function, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="Vitamin D binding protein "+ua.toFixed(0)+" x10 over albumin "+alb.toFixed(0)+" gives scaled ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#vbp153Export").onclick=function(){if(!lastA){$("#vbp153Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-vitamin-d-binding-protein-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Foot-pedal nebuliser delivery checker in Simulator */
var b153f=[["ped153Dose","Dose prepared mg",20],["ped153Ret","Retained share percent",60],["ped153Abs","Lung-deposited share percent",30],["ped153Need","Delivered dose needed mg",10]];
if(block("simulator","ped153","<h3>Foot-pedal nebuliser delivery checker — foot pedal pumping drives the mist</h3>"+
 '<p class="note">Synthetic model: foot pedal pumping drives the mist, so pedal rhythm, pauses and breathing pattern can waste mist before only the retained share deposits in the lungs. Retained and deposited shares multiply, so pedal rhythm, timing and deposition all matter. Research model only — never a dosing guide.</p>'+
 fields(b153f)+'<p><button class="btn gold" id="ped153Run" type="button">Check foot-pedal nebuliser delivery</button> <button class="btn ghost" id="ped153Export" type="button">Export delivery check</button></p><div id="ped153Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#ped153Run").onclick=function(){
  var dose=num("#ped153Dose"),ret=num("#ped153Ret"),abs=num("#ped153Abs"),need=num("#ped153Need"),out=$("#ped153Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — circuit leak and airway narrowing can still change arrival.":"FOOT-PEDAL-NEBULISER WARNING: too little cargo arrives in this model, so pedal rhythm, timing, particle size and deposition need audit before raising the dose.";
  lastB={kind:"foot-pedal-nebuliser-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,lungDepositedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic foot-pedal nebuliser delivery model. Real delivery depends on pedal rhythm, timing, particle size, breathing pattern, deposition, airway state and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#ped153Export").onclick=function(){if(!lastB){$("#ped153Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-foot-pedal-nebuliser-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Wrist ulnar deviation reserve checker in Ageing */
var c153f=[["wud153Now","Current wrist ulnar deviation cm",40],["wud153Floor","Low threshold cm",15],["wud153Loss","Centimetres lost per year",0.83]];
if(block("ageing","wud153","<h3>Wrist ulnar deviation reserve checker — little-finger-side bending measured at the wrist</h3>"+
 '<p class="note">Teaching model, no dataset claimed: wrist ulnar deviation centimetres above a low threshold are little-finger-side wrist reserve; ulnar wrist muscle weakness or wrist stiffness usually shortens the movement first.</p>'+
 fields(c153f)+'<p><button class="btn gold" id="wud153Run" type="button">Check wrist ulnar deviation reserve</button> <button class="btn ghost" id="wud153Export" type="button">Export wrist ulnar deviation check</button></p><div id="wud153Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#wud153Run").onclick=function(){
  var now=num("#wud153Now"),wall=num("#wud153Floor"),loss=num("#wud153Loss"),out=$("#wud153Out");
  if(![now,wall,loss].every(isFinite)||now<=0||wall>=now||loss<=0){out.textContent="Enter current wrist ulnar deviation cm above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-wall)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, wrist ulnar deviation reaches the chosen low threshold within a planning horizon, so ulnar wrist muscles, wrist capsule and tendon drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend wrist reserve separately.";
  lastC={kind:"wrist-ulnar-deviation-reserve-check",at:new Date().toISOString(),currentCm:now,thresholdCm:wall,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching wrist ulnar deviation reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Wrist ulnar deviation "+now.toFixed(0)+" to "+wall.toFixed(0)+" at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#wud153Export").onclick=function(){if(!lastC){$("#wud153Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-wrist-ulnar-deviation-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
