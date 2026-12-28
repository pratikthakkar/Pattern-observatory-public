"use strict";
/* Loop 133: RANKL-albumin ratio, in-line nebuliser delivery, toe-touch reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 RANKL-albumin checker in Evidence */
var a133f=[["rnk133Val","RANKL pg/mL",32],["rnk133Alb","Albumin g/L",32]];
if(block("evidence","rnk133","<h3>RANKL-albumin ratio checker — bone-removal signal over supply stores</h3>"+
 '<p class="note">Teaching model: RANKL is a bone-removal signal that recruits osteoclasts to resorb bone; albumin is the supply store. RANKL x10 over albumin is an arbitrary teaching scaling only, so a strong bone-removal signal against thin stores raises the scaled ratio.</p>'+
 fields(a133f)+'<p><button class="btn gold" id="rnk133Run" type="button">Check RANKL-albumin ratio</button> <button class="btn ghost" id="rnk133Export" type="button">Export ratio check</button></p><div id="rnk133Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#rnk133Run").onclick=function(){
  var ua=num("#rnk133Val"),alb=num("#rnk133Alb"),out=$("#rnk133Out");
  if(![ua,alb].every(isFinite)||ua<=0||alb<=0){out.textContent="Enter RANKL above 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua*10/alb;
  var verdict=ratio>=5?"RANKL-ALBUMIN WARNING: the bone-brake signal is strong against thin stores in this model, so bone resorption, kidney function, assay method and albumin drivers need audit together.":"Scaled ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"rankl-albumin-ratio-check",at:new Date().toISOString(),ranklPgMl:ua,albuminGL:alb,scaledRatio:ratio,verdict:verdict,caveat:"Teaching rankl-albumin scaled-ratio model with arbitrary x10 scaling, not clinical classification. Real assessment needs current guideline rules, assay standardisation, bone resorption context, kidney function, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="RANKL "+ua.toFixed(0)+" x10 over albumin "+alb.toFixed(0)+" gives scaled ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#rnk133Export").onclick=function(){if(!lastA){$("#rnk133Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-rankl-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 In-line nebuliser delivery checker in Simulator */
var b133f=[["inl133Dose","Dose prepared mg",20],["inl133Ret","Retained share percent",60],["inl133Abs","Lung-deposited share percent",30],["inl133Need","Delivered dose needed mg",10]];
if(block("simulator","inl133","<h3>In-line nebuliser delivery checker — mist is released inside a breathing circuit during ventilation</h3>"+
 '<p class="note">Synthetic model: mist is released inside a breathing circuit during ventilation, then cargo must deposit in the lungs. Retained and deposited shares multiply, so circuit leak, valve timing, particle size and deposition all matter. Research model only — never a dosing guide.</p>'+
 fields(b133f)+'<p><button class="btn gold" id="inl133Run" type="button">Check in-line nebuliser delivery</button> <button class="btn ghost" id="inl133Export" type="button">Export delivery check</button></p><div id="inl133Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#inl133Run").onclick=function(){
  var dose=num("#inl133Dose"),ret=num("#inl133Ret"),abs=num("#inl133Abs"),need=num("#inl133Need"),out=$("#inl133Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — circuit position, humidity and airway narrowing can still change arrival.":"IN-LINE-NEBULISER WARNING: too little cargo arrives in this model, so circuit position, humidity, particle size, ventilator flow and deposition need audit before raising the dose.";
  lastB={kind:"in-line-nebuliser-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,lungDepositedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic in-line nebuliser delivery model. Real delivery depends on circuit position, humidity, particle size, ventilator flow, deposition, airway state and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#inl133Export").onclick=function(){if(!lastB){$("#inl133Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-in-line-nebuliser-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Toe-touch reserve checker in Ageing */
var c133f=[["tt133Now","Current toe-touch cm",40],["tt133Floor","Low threshold cm",15],["tt133Loss","Centimetres lost per year",0.83]];
if(block("ageing","tt133","<h3>Toe-touch reserve checker — reaching toward the toes with straight knees</h3>"+
 '<p class="note">Teaching model, no dataset claimed: toe-touch centimetres above a low threshold are hip, trunk and shoulder reserve; stiffness or fear usually shortens the reach first.</p>'+
 fields(c133f)+'<p><button class="btn gold" id="tt133Run" type="button">Check toe-touch reserve</button> <button class="btn ghost" id="tt133Export" type="button">Export toe-touch check</button></p><div id="tt133Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#tt133Run").onclick=function(){
  var now=num("#tt133Now"),wall=num("#tt133Floor"),loss=num("#tt133Loss"),out=$("#tt133Out");
  if(![now,wall,loss].every(isFinite)||now<=0||wall>=now||loss<=0){out.textContent="Enter current toe-touch cm above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-wall)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, toe-touch reaches the chosen low threshold within a planning horizon, so hamstring, hip and back drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend reach reserve separately.";
  lastC={kind:"toe-touch-reserve-check",at:new Date().toISOString(),currentCm:now,thresholdCm:wall,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching toe-touch reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Toe-touch "+now.toFixed(0)+" to "+wall.toFixed(0)+" at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#tt133Export").onclick=function(){if(!lastC){$("#tt133Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-toe-touch-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
