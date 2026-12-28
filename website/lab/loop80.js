"use strict";
/* Loop 80: systemic immune-inflammation index, inhaled aerosol deposition, periodontal reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Systemic immune-inflammation checker in Evidence */
var a80f=[["sii80Plate","Platelets x10^9/L",450],["sii80Neut","Neutrophils x10^9/L",6],["sii80Lymph","Lymphocytes x10^9/L",1.5],["sii80Cut","High index threshold",800]];
if(block("evidence","sii80","<h3>Systemic immune-inflammation checker — patch crews and alarm bells together</h3>"+
 '<p class="note">Teaching model: platelets times neutrophils divided by lymphocytes. Patch crews and alarm bells rising while trained police fall can mark body-wide inflammation, but index alone does not prove cause.</p>'+
 fields(a80f)+'<p><button class="btn gold" id="sii80Run" type="button">Check index</button> <button class="btn ghost" id="sii80Export" type="button">Export index check</button></p><div id="sii80Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#sii80Run").onclick=function(){
  var plate=num("#sii80Plate"),neut=num("#sii80Neut"),lymph=num("#sii80Lymph"),cut=num("#sii80Cut"),out=$("#sii80Out");
  if(![plate,neut,lymph,cut].every(isFinite)||plate<0||neut<0||lymph<=0||cut<=0){out.textContent="Enter platelets and neutrophils at least 0, lymphocytes above 0, and an index threshold above 0.";lastA=null;return;}
  var sii=plate*neut/lymph;
  var verdict=sii>=cut?"INFLAMMATION INDEX WARNING: patch crews and alarm bells dominate trained police in this model, so infection, clotting and tumour-driven inflammation need audit before calling the district calm.":"Index sits below the chosen high threshold in this model — tissue context can still matter more than index.";
  lastA={kind:"systemic-immune-inflammation-check",at:new Date().toISOString(),platelets:plate,neutrophils:neut,lymphocytes:lymph,index:sii,threshold:cut,verdict:verdict,caveat:"Teaching systemic immune-inflammation index model, not clinical classification. Real assessment needs current guideline rules, tissue context and clinician review. Research model only, no medical advice."};
  out.textContent="Platelets "+plate.toFixed(0)+" times neutrophils "+neut.toFixed(2)+" divided by lymphocytes "+lymph.toFixed(2)+" gives index "+sii.toFixed(1)+", threshold "+cut.toFixed(0)+". "+verdict;
 };
 $("#sii80Export").onclick=function(){if(!lastA){$("#sii80Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-systemic-immune-inflammation-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Inhaled aerosol checker in Simulator */
var b80f=[["aer80Dose","Inhaled dose mg",10],["aer80Resp","Respirable %",40],["aer80Dep","Deposited %",25],["aer80Need","Deposited dose needed mg",2]];
if(block("simulator","aer80","<h3>Inhaled aerosol checker — mist must land, not just fly</h3>"+
 '<p class="note">Synthetic model: only fine mist reaches deep airways, and only part of that lands. Big droplets and exhaled mist never deliver their cargo.</p>'+
 fields(b80f)+'<p><button class="btn gold" id="aer80Run" type="button">Check aerosol</button> <button class="btn ghost" id="aer80Export" type="button">Export aerosol check</button></p><div id="aer80Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#aer80Run").onclick=function(){
  var dose=num("#aer80Dose"),resp=num("#aer80Resp"),dep=num("#aer80Dep"),need=num("#aer80Need"),out=$("#aer80Out");
  if(![dose,resp,dep,need].every(isFinite)||dose<=0||resp<=0||resp>100||dep<=0||dep>100||need<=0){out.textContent="Enter dose and needed dose above 0, and respirable and deposited shares above 0 and at most 100.";lastB=null;return;}
  var landed=dose*resp/100*dep/100, doseNeeded=need/(resp/100*dep/100);
  var verdict=landed>=need?"Mist can reach the needed level in this model — airway narrowing and breathing pattern can still change where it lands.":"AEROSOL WARNING: most mist never lands in this model, so droplet size, device and breathing pattern need audit before raising dose.";
  lastB={kind:"inhaled-aerosol-deposition-check",at:new Date().toISOString(),doseMg:dose,respirablePct:resp,depositedPct:dep,depositedMg:landed,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic inhaled aerosol model. Real delivery depends on device, particle size, airway state and technique. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(1)+" mg at "+resp.toFixed(0)+"% respirable and "+dep.toFixed(0)+"% deposited gives "+landed.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, inhaled dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#aer80Export").onclick=function(){if(!lastB){$("#aer80Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-inhaled-aerosol-deposition-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Periodontal reserve checker in Ageing */
var c80f=[["per80Now","Current attachment support mm",12],["per80Floor","Low reserve threshold mm",7],["per80Loss","Support loss per year mm",0.17]];
if(block("ageing","per80","<h3>Periodontal-reserve checker — tooth foundations thin</h3>"+
 '<p class="note">Teaching model, no dataset claimed: gum and bone foundations hold each tooth. Treat the gap above a low threshold as foundation reserve.</p>'+
 fields(c80f)+'<p><button class="btn gold" id="per80Run" type="button">Check foundation reserve</button> <button class="btn ghost" id="per80Export" type="button">Export foundation check</button></p><div id="per80Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#per80Run").onclick=function(){
  var now=num("#per80Now"),floor=num("#per80Floor"),loss=num("#per80Loss"),out=$("#per80Out");
  if(![now,floor,loss].every(isFinite)||now<=0||floor<0||floor>=now||loss<=0){out.textContent="Enter current support above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-floor)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, tooth foundations reach the chosen low threshold within a planning horizon, so gum inflammation, bite load and smoking drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — gum disease and injury can still spend foundations separately.";
  lastC={kind:"periodontal-reserve-check",at:new Date().toISOString(),currentMm:now,thresholdMm:floor,lossPerYearMm:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching periodontal reserve model, no dataset claimed. Real assessment needs dental examination and imaging. Research model only, no medical advice."};
  out.textContent="Support "+now.toFixed(1)+" to "+floor.toFixed(1)+" mm at "+loss.toFixed(2)+" mm per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#per80Export").onclick=function(){if(!lastC){$("#per80Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-periodontal-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
