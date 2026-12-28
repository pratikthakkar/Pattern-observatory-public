"use strict";
/* Loop 86: GNRI, jet-injector delivery, timed up-and-go reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 GNRI checker in Evidence */
var a86f=[["gnr86Alb","Albumin g/L",32],["gnr86Wt","Current weight kg",55],["gnr86Ideal","Ideal weight kg",65]];
if(block("evidence","gnr86","<h3>GNRI checker — stores weighed against the frame</h3>"+
 '<p class="note">Teaching model: albumin supply stores plus current weight against ideal frame weight. Weight above ideal is capped, so extra weight cannot hide thin stores.</p>'+
 fields(a86f)+'<p><button class="btn gold" id="gnr86Run" type="button">Check GNRI</button> <button class="btn ghost" id="gnr86Export" type="button">Export GNRI check</button></p><div id="gnr86Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#gnr86Run").onclick=function(){
  var alb=num("#gnr86Alb"),wt=num("#gnr86Wt"),ideal=num("#gnr86Ideal"),out=$("#gnr86Out");
  if(![alb,wt,ideal].every(isFinite)||alb<=0||wt<=0||ideal<=0){out.textContent="Enter albumin, current weight and ideal weight above 0.";lastA=null;return;}
  var ratio=Math.min(wt/ideal,1),index=1.489*alb+41.7*ratio;
  var verdict=index<92?"GNRI WARNING: stores and frame weight look thin together in this model, so nutrition, inflammation and illness drivers need audit together.":"Index sits at or above the chosen threshold in this model — fluid shifts can still distort weight.";
  lastA={kind:"gnri-check",at:new Date().toISOString(),albuminGL:alb,weightKg:wt,idealWeightKg:ideal,cappedWeightRatio:ratio,index:index,verdict:verdict,caveat:"Teaching GNRI model, not clinical classification. Real assessment needs current guideline rules, trend and clinician review. Research model only, no medical advice."};
  out.textContent="Albumin "+alb.toFixed(0)+" with capped weight ratio "+ratio.toFixed(2)+" gives index "+index.toFixed(1)+". "+verdict;
 };
 $("#gnr86Export").onclick=function(){if(!lastA){$("#gnr86Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-gnri-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Jet-injector delivery checker in Simulator */
var b86f=[["jet86Dose","Jet dose mg",5],["jet86Pen","Penetrated share %",40],["jet86Ret","Retained share %",50],["jet86Need","Delivered dose needed mg",2]];
if(block("simulator","jet86","<h3>Jet-injector delivery checker — a fast stream, splash losses</h3>"+
 '<p class="note">Synthetic model: a needle-free jet must first penetrate the skin wall, then the cargo must stay in tissue instead of splashing back or leaking out.</p>'+
 fields(b86f)+'<p><button class="btn gold" id="jet86Run" type="button">Check jet delivery</button> <button class="btn ghost" id="jet86Export" type="button">Export jet check</button></p><div id="jet86Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#jet86Run").onclick=function(){
  var dose=num("#jet86Dose"),pen=num("#jet86Pen"),ret=num("#jet86Ret"),need=num("#jet86Need"),out=$("#jet86Out");
  if(![dose,pen,ret,need].every(isFinite)||dose<=0||pen<=0||pen>100||ret<=0||ret>100||need<=0){out.textContent="Enter dose and needed dose above 0, and penetrated and retained shares above 0 and at most 100.";lastB=null;return;}
  var kept=dose*pen/100*ret/100,doseNeeded=need/(pen/100*ret/100);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — jet pressure, angle and skin site can still change arrival.":"JET WARNING: splash-back plus leakage deliver too little in this model, so pressure, angle and retention need audit before raising dose.";
  lastB={kind:"jet-injector-delivery-check",at:new Date().toISOString(),doseMg:dose,penetratedPct:pen,retainedPct:ret,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic jet-injector delivery model. Real delivery depends on device, formulation, skin site and technique. Research model only, no medical advice."};
  out.textContent="Jet "+dose.toFixed(2)+" mg at "+pen.toFixed(0)+"% penetrated and "+ret.toFixed(0)+"% retained gives "+kept.toFixed(2)+" mg of "+need.toFixed(2)+" mg needed, jet dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#jet86Export").onclick=function(){if(!lastB){$("#jet86Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-jet-injector-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Timed up-and-go reserve checker in Ageing */
var c86f=[["tug86Now","Current timed up-and-go seconds",9],["tug86Floor","Slow threshold seconds",14],["tug86Loss","Seconds slower per year",0.17]];
if(block("ageing","tug86","<h3>Timed up-and-go reserve checker — stand, walk, turn, sit</h3>"+
 '<p class="note">Teaching model, no dataset claimed: stand from a chair, walk, turn and sit again. Seconds of headroom below a slow threshold are mobility reserve.</p>'+
 fields(c86f)+'<p><button class="btn gold" id="tug86Run" type="button">Check mobility reserve</button> <button class="btn ghost" id="tug86Export" type="button">Export mobility check</button></p><div id="tug86Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#tug86Run").onclick=function(){
  var now=num("#tug86Now"),floor=num("#tug86Floor"),loss=num("#tug86Loss"),out=$("#tug86Out");
  if(![now,floor,loss].every(isFinite)||now<=0||floor<=now||loss<=0){out.textContent="Enter current seconds above 0, a threshold above the current value, and yearly slowing above 0.";lastC=null;return;}
  var years=(floor-now)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching slowing rate, mobility reaches the chosen slow threshold within a planning horizon, so strength, balance, vision and joint drivers need audit early.":"Reserve lasts many decades at this teaching slowing rate — acute illness can still spend mobility separately.";
  lastC={kind:"timed-up-and-go-reserve-check",at:new Date().toISOString(),currentSeconds:now,thresholdSeconds:floor,slowingPerYearSeconds:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching timed up-and-go reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Time "+now.toFixed(0)+" to "+floor.toFixed(0)+" seconds at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#tug86Export").onclick=function(){if(!lastC){$("#tug86Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-timed-up-and-go-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
