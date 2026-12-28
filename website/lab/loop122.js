"use strict";
/* Loop 122: albumin-adiponectin ratio, breath-actuated inhaler delivery, broad-jump reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Albumin-adiponectin checker in Evidence */
var a122f=[["adi122Val","Adiponectin ug/mL",3.2],["adi122Alb","Albumin g/L",32]];
if(block("evidence","adi122","<h3>Albumin-adiponectin ratio checker — supply stores over protective fat signal</h3>"+
 '<p class="note">Teaching model: adiponectin is a protective fat-tissue signal; albumin is the supply store. Thin stores against a weak protective signal raise the ratio (albumin over adiponectin, teaching units only; direction matters — low adiponectin is the concern here).</p>'+
 fields(a122f)+'<p><button class="btn gold" id="adi122Run" type="button">Check albumin-adiponectin ratio</button> <button class="btn ghost" id="adi122Export" type="button">Export ratio check</button></p><div id="adi122Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#adi122Run").onclick=function(){
  var ua=num("#adi122Val"),alb=num("#adi122Alb"),out=$("#adi122Out");
  if(![ua,alb].every(isFinite)||ua<=0||alb<=0){out.textContent="Enter adiponectin above 0 and albumin above 0.";lastA=null;return;}
  var ratio=alb/ua;
  var verdict=ratio>=5?"ALBUMIN-ADIPONECTIN WARNING: stores are thin against a weak protective fat signal in this model, so adiposity pattern, insulin sensitivity, inflammation, kidney function and albumin drivers need audit together.":"Ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"albumin-adiponectin-ratio-check",at:new Date().toISOString(),adiponectinUgMl:ua,albuminGL:alb,ratio:ratio,verdict:verdict,caveat:"Teaching albumin-adiponectin ratio model, not clinical classification. Real assessment needs current guideline rules, assay standardisation, adiposity and metabolic confounders, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="Albumin "+alb.toFixed(0)+" over adiponectin "+ua.toFixed(1)+" gives ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#adi122Export").onclick=function(){if(!lastA){$("#adi122Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-albumin-adiponectin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Breath-actuated inhaler delivery checker in Simulator */
var b122f=[["bai122Dose","Dose prepared mg",20],["bai122Ret","Retained share percent",60],["bai122Abs","Lung-deposited share percent",30],["bai122Need","Delivered dose needed mg",10]];
if(block("simulator","bai122","<h3>Breath-actuated inhaler delivery checker — inhalation triggering puff cargo release</h3>"+
 '<p class="note">Synthetic model: the patient inhalation itself triggers the puff, removing press-and-breathe timing error, then cargo must deposit in the lungs. Retained and deposited shares multiply, so weak inspiratory flow and deposition both matter. Research model only — never a dosing guide.</p>'+
 fields(b122f)+'<p><button class="btn gold" id="bai122Run" type="button">Check breath-actuated inhaler delivery</button> <button class="btn ghost" id="bai122Export" type="button">Export delivery check</button></p><div id="bai122Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#bai122Run").onclick=function(){
  var dose=num("#bai122Dose"),ret=num("#bai122Ret"),abs=num("#bai122Abs"),need=num("#bai122Need"),out=$("#bai122Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — inspiratory flow, trigger threshold and airway narrowing can still change arrival.":"BREATH-ACTUATED-INHALER WARNING: too little cargo arrives in this model, so inspiratory flow, trigger threshold, breath-hold and deposition need audit before raising the dose.";
  lastB={kind:"breath-actuated-inhaler-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,lungDepositedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic breath-actuated inhaler delivery model. Real delivery depends on inspiratory flow, trigger threshold, breath-hold, deposition, airway state and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#bai122Export").onclick=function(){if(!lastB){$("#bai122Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-breath-actuated-inhaler-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Broad-jump reserve checker in Ageing */
var c122f=[["bj122Now","Current broad-jump distance cm",180],["bj122Floor","Low threshold cm",90],["bj122Loss","Jump distance lost per year cm",3]];
if(block("ageing","bj122","<h3>Broad-jump reserve checker — springing forward and landing safely</h3>"+
 '<p class="note">Teaching model, no dataset claimed: jump distance above a low threshold is leg power, tendon spring, coordination and landing reserve; pain or fear usually shortens the jump first.</p>'+
 fields(c122f)+'<p><button class="btn gold" id="bj122Run" type="button">Check broad-jump reserve</button> <button class="btn ghost" id="bj122Export" type="button">Export broad-jump check</button></p><div id="bj122Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#bj122Run").onclick=function(){
  var now=num("#bj122Now"),wall=num("#bj122Floor"),loss=num("#bj122Loss"),out=$("#bj122Out");
  if(![now,wall,loss].every(isFinite)||now<=0||wall>=now||loss<=0){out.textContent="Enter current broad-jump distance above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-wall)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, broad jumping reaches the chosen low threshold within a planning horizon, so leg power, tendon, joint and coordination drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend broad-jump reserve separately.";
  lastC={kind:"broad-jump-reserve-check",at:new Date().toISOString(),currentJumpCm:now,thresholdJumpCm:wall,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching broad-jump reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Broad jump "+now.toFixed(0)+" to "+wall.toFixed(0)+" cm at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#bj122Export").onclick=function(){if(!lastC){$("#bj122Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-broad-jump-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
