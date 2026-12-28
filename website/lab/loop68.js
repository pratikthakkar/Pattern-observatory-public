"use strict";
/* Loop 68: tumour-stroma ratio, exosome cargo delivery, lens accommodation reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Tumour-stroma ratio checker in Evidence */
var a68f=[["stroma68Stroma","Stromal area units",65],["stroma68Total","Total tumour area units",100],["stroma68Cut","High stroma share threshold percent",50]];
if(block("evidence","stroma68","<h3>Tumour-stroma checker — scaffolding streets around the rogue houses</h3>"+
 '<p class="note">Teaching model: stroma is the scaffolding and streets between rogue houses. When scaffolding takes most of the district, packets and police must cross more streets to reach each house, so the stroma share is the comparable signal.</p>'+
 fields(a68f)+'<p><button class="btn gold" id="stroma68Run" type="button">Check scaffolding share</button> <button class="btn ghost" id="stroma68Export" type="button">Export stroma check</button></p><div id="stroma68Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#stroma68Run").onclick=function(){
  var st=num("#stroma68Stroma"),tot=num("#stroma68Total"),cut=num("#stroma68Cut"),out=$("#stroma68Out");
  if(![st,tot,cut].every(isFinite)||st<0||tot<=0||st>tot||cut<=0||cut>100){out.textContent="Enter stromal area at least 0 and no more than total area, total above 0, and a threshold percent above 0 and at most 100.";lastA=null;return;}
  var share=100*st/tot;
  var verdict=share>=cut?"STROMA WARNING: scaffolding dominates this district in the model, so delivery reach and police access need audit before any signal claim.":"Stroma share sits below the chosen high threshold in this model — one sampled field still cannot rule out stroma-rich districts elsewhere.";
  lastA={kind:"tumour-stroma-ratio-check",at:new Date().toISOString(),stromalArea:st,totalArea:tot,stromaSharePercent:share,thresholdPercent:cut,verdict:verdict,caveat:"Teaching tumour-stroma model, not clinical classification. Real assessment needs current guideline rules, validated scoring fields and pathologist review. Research model only, no medical advice."};
  out.textContent="Stroma "+st.toFixed(1)+" of "+tot.toFixed(1)+" area units: stroma share "+share.toFixed(1)+"%, threshold "+cut.toFixed(1)+"%. "+verdict;
 };
 $("#stroma68Export").onclick=function(){if(!lastA){$("#stroma68Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-tumour-stroma-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Exosome cargo checker in Simulator */
var b68f=[["exo68Ves","Exosomes sent",100000000000],["exo68Cargo","Cargo copies per exosome",10],["exo68Del","Delivery percent reaching rogue cells",0.1],["exo68Needed","Cargo copies needed",5000000000]];
if(block("simulator","exo68","<h3>Exosome-cargo checker — tiny courier bubbles, mostly lost</h3>"+
 '<p class="note">Synthetic model: exosomes are tiny bubbles cells post to each other. Loading many bubbles is not delivery — only cargo copies that actually arrive at rogue cells count.</p>'+
 fields(b68f)+'<p><button class="btn gold" id="exo68Run" type="button">Check bubble delivery</button> <button class="btn ghost" id="exo68Export" type="button">Export exosome check</button></p><div id="exo68Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#exo68Run").onclick=function(){
  var ves=num("#exo68Ves"),cargo=num("#exo68Cargo"),del=num("#exo68Del"),needed=num("#exo68Needed"),out=$("#exo68Out");
  if(![ves,cargo,del,needed].every(isFinite)||ves<=0||cargo<=0||del<0||del>100||needed<=0){out.textContent="Enter exosomes, cargo per exosome and needed copies above 0, and delivery percent from 0 to 100.";lastB=null;return;}
  var delivered=ves*cargo*del/100,share=100*delivered/needed;
  var vesNeeded=del>0?needed/(cargo*del/100):Infinity;
  var verdict=delivered>=needed?"Bubble delivery reaches the needed cargo copies in this synthetic model — whether the cargo works once inside still needs separate audit.":"EXOSOME WARNING: most courier bubbles never arrive in this model, so loaded cargo greatly overstates delivered cargo.";
  lastB={kind:"exosome-cargo-delivery-check",at:new Date().toISOString(),exosomesSent:ves,cargoCopiesPerExosome:cargo,deliveryPercent:del,deliveredCopies:delivered,neededCopies:needed,shareOfNeededPercent:share,exosomesNeeded:vesNeeded,verdict:verdict,caveat:"Synthetic exosome cargo model. Real vesicles need measured loading, biodistribution, potency and safety data. Research model only, no medical advice."};
  out.textContent="Delivered "+delivered.toExponential(2)+" cargo copies, "+share.toFixed(1)+"% of "+needed.toExponential(2)+" needed; exosomes needed "+vesNeeded.toExponential(2)+". "+verdict;
 };
 $("#exo68Export").onclick=function(){if(!lastB){$("#exo68Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-exosome-cargo-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Lens accommodation reserve checker in Ageing */
var c68f=[["acc68Now","Current accommodation amplitude dioptres",8],["acc68Floor","Low accommodation threshold dioptres",3],["acc68Loss","Accommodation loss per year dioptres",0.17]];
if(block("ageing","acc68","<h3>Lens-accommodation reserve checker — the eye lens stiffens</h3>"+
 '<p class="note">Teaching model, no dataset claimed: a young lens bends to focus near pages. Treat the gap above a low-bending threshold as lens reserve.</p>'+
 fields(c68f)+'<p><button class="btn gold" id="acc68Run" type="button">Check lens reserve</button> <button class="btn ghost" id="acc68Export" type="button">Export lens check</button></p><div id="acc68Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#acc68Run").onclick=function(){
  var now=num("#acc68Now"),floor=num("#acc68Floor"),loss=num("#acc68Loss"),out=$("#acc68Out");
  if(![now,floor,loss].every(isFinite)||now<=0||floor<0||floor>=now||loss<=0){out.textContent="Enter a current accommodation above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-floor)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, the lens reaches the chosen low-bending threshold within a planning horizon, so near-focus checks could flag platform change early.":"Reserve lasts many decades at this teaching loss rate — cataract and other eye changes can still arrive separately.";
  lastC={kind:"lens-accommodation-reserve-check",at:new Date().toISOString(),currentAccommodationDioptres:now,thresholdDioptres:floor,lossPerYearDioptres:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching lens-accommodation reserve model, no dataset claimed. Real assessment needs measured accommodation, refraction and eye examination. Research model only, no medical advice."};
  out.textContent="Accommodation "+now.toFixed(1)+" to "+floor.toFixed(1)+" dioptres at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#acc68Export").onclick=function(){if(!lastC){$("#acc68Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-lens-accommodation-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
