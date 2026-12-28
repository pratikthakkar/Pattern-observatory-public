"use strict";
/* Loop 101: lipase-albumin ratio, intravenous infusion delivery, sit-to-stand reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Lipase-albumin checker in Evidence */
var a101f=[["lip101Val","Lipase units/L",480],["lip101Alb","Albumin g/L",32]];
if(block("evidence","lip101","<h3>Lipase-albumin ratio checker — fat-cutting signal over supply stores</h3>"+
 '<p class="note">Teaching model: lipase is a fat-cutting enzyme mainly from the pancreas; albumin is the supply store. A loud enzyme signal against thin stores raises the ratio.</p>'+
 fields(a101f)+'<p><button class="btn gold" id="lip101Run" type="button">Check lipase-albumin ratio</button> <button class="btn ghost" id="lip101Export" type="button">Export ratio check</button></p><div id="lip101Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#lip101Run").onclick=function(){
  var ua=num("#lip101Val"),alb=num("#lip101Alb"),out=$("#lip101Out");
  if(![ua,alb].every(isFinite)||ua<0||alb<=0){out.textContent="Enter lipase at least 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua/alb;
  var verdict=ratio>=5?"LIPASE-ALBUMIN WARNING: fat-cutting signal is loud against thin stores in this model, so pancreas, gut, kidney and nutrition drivers need audit together.":"Ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"lipase-albumin-ratio-check",at:new Date().toISOString(),lipaseUnitsL:ua,albuminGL:alb,ratio:ratio,verdict:verdict,caveat:"Teaching lipase-albumin ratio model, not clinical classification. Real assessment needs current guideline rules, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="Lipase "+ua.toFixed(0)+" over albumin "+alb.toFixed(0)+" gives ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#lip101Export").onclick=function(){if(!lastA){$("#lip101Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-lipase-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Intravenous infusion delivery checker in Simulator */
var b101f=[["iv101Dose","Dose prepared mg",20],["iv101Ret","Infused share percent",60],["iv101Abs","Surviving circulation share percent",30],["iv101Need","Delivered dose needed mg",10]];
if(block("simulator","iv101","<h3>Intravenous infusion delivery checker — straight into the bloodstream</h3>"+
 '<p class="note">Synthetic model: cargo sent straight into the bloodstream must complete the infusion and survive clearance, binding and breakdown. Infused and surviving shares multiply, so both leaks matter. Research model only — never a dosing guide.</p>'+
 fields(b101f)+'<p><button class="btn gold" id="iv101Run" type="button">Check intravenous delivery</button> <button class="btn ghost" id="iv101Export" type="button">Export delivery check</button></p><div id="iv101Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#iv101Run").onclick=function(){
  var dose=num("#iv101Dose"),ret=num("#iv101Ret"),abs=num("#iv101Abs"),need=num("#iv101Need"),out=$("#iv101Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — infusion rate, clearance and distribution can still change arrival.":"INTRAVENOUS WARNING: too little cargo arrives in this model, so infusion completion, clearance and distribution need audit before raising the dose.";
  lastB={kind:"intravenous-delivery-check",at:new Date().toISOString(),doseMg:dose,infusedPercent:ret,survivingPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic intravenous delivery model. Real delivery depends on infusion rate, clearance, binding, distribution and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent infused and "+abs.toFixed(0)+" percent surviving gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#iv101Export").onclick=function(){if(!lastB){$("#iv101Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-intravenous-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Sit-to-stand reserve checker in Ageing */
var c101f=[["sit101Now","Current sit-to-stands in 30 seconds",20],["sit101Floor","Low threshold sit-to-stands",10],["sit101Loss","Sit-to-stands lost per year",0.33]];
if(block("ageing","sit101","<h3>Sit-to-stand reserve checker — rising from a chair without hands</h3>"+
 '<p class="note">Teaching model, no dataset claimed: sit-to-stands above a low threshold are leg power, balance, independence and fall-recovery reserve.</p>'+
 fields(c101f)+'<p><button class="btn gold" id="sit101Run" type="button">Check sit-to-stand reserve</button> <button class="btn ghost" id="sit101Export" type="button">Export sit-to-stand check</button></p><div id="sit101Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#sit101Run").onclick=function(){
  var now=num("#sit101Now"),floor=num("#sit101Floor"),loss=num("#sit101Loss"),out=$("#sit101Out");
  if(![now,floor,loss].every(isFinite)||now<=0||floor>=now||loss<=0){out.textContent="Enter current sit-to-stands above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-floor)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, sit-to-stands reach the chosen low threshold within a planning horizon, so muscle, joint, nerve and balance drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend sit-to-stands separately.";
  lastC={kind:"sit-to-stand-reserve-check",at:new Date().toISOString(),currentSitToStands:now,thresholdSitToStands:floor,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching sit-to-stand reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Sit-to-stands "+now.toFixed(0)+" to "+floor.toFixed(0)+" at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#sit101Export").onclick=function(){if(!lastC){$("#sit101Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-sit-to-stand-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
