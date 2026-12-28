"use strict";
/* Loop 69: CAF share, photodynamic light depth, cartilage reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 CAF share checker in Evidence */
var a69f=[["caf69Caf","Cancer-associated fibroblasts counted",140],["caf69Total","Total stromal cells counted",200],["caf69Cut","High CAF share threshold percent",50]];
if(block("evidence","caf69","<h3>CAF checker — builders hired by the rogue district</h3>"+
 '<p class="note">Teaching model: cancer-associated fibroblasts (CAFs) are builder crews the rogue district hires to lay scaffolding, secrete signals and calm police. When builders dominate the stromal crew, the neighbourhood itself is part of the defence.</p>'+
 fields(a69f)+'<p><button class="btn gold" id="caf69Run" type="button">Check builder share</button> <button class="btn ghost" id="caf69Export" type="button">Export CAF check</button></p><div id="caf69Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#caf69Run").onclick=function(){
  var caf=num("#caf69Caf"),tot=num("#caf69Total"),cut=num("#caf69Cut"),out=$("#caf69Out");
  if(![caf,tot,cut].every(isFinite)||caf<0||tot<=0||caf>tot||cut<=0||cut>100){out.textContent="Enter CAF count at least 0 and no more than total stromal cells, total above 0, and a threshold percent above 0 and at most 100.";lastA=null;return;}
  var share=100*caf/tot;
  var verdict=share>=cut?"CAF WARNING: builder crews dominate this stromal sample in the model, so scaffold, signal and police-calming effects need audit before any delivery claim.":"CAF share sits below the chosen high threshold in this model — one sampled field still cannot rule out builder-rich districts elsewhere.";
  lastA={kind:"caf-share-check",at:new Date().toISOString(),cafCount:caf,totalStromalCells:tot,cafSharePercent:share,thresholdPercent:cut,verdict:verdict,caveat:"Teaching CAF-share model, not clinical classification. Real assessment needs current guideline rules, validated markers, scoring fields and pathologist review. Research model only, no medical advice."};
  out.textContent="CAFs "+caf.toFixed(0)+" of "+tot.toFixed(0)+" stromal cells: CAF share "+share.toFixed(1)+"%, threshold "+cut.toFixed(1)+"%. "+verdict;
 };
 $("#caf69Export").onclick=function(){if(!lastA){$("#caf69Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-caf-share-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Photodynamic light-depth checker in Simulator */
var b69f=[["pdt69Surface","Surface light dose units",100],["pdt69Mu","Tissue attenuation per mm",0.5],["pdt69Depth","Target depth mm",5],["pdt69Needed","Light dose needed at target units",20]];
if(block("simulator","pdt69","<h3>Photodynamic checker — torchlight fading into the district</h3>"+
 '<p class="note">Synthetic model: a light-activated packet only works where torchlight reaches it. Tissue dims light exponentially with depth, so surface dose greatly overstates dose at a deep rogue house.</p>'+
 fields(b69f)+'<p><button class="btn gold" id="pdt69Run" type="button">Check light at depth</button> <button class="btn ghost" id="pdt69Export" type="button">Export light check</button></p><div id="pdt69Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#pdt69Run").onclick=function(){
  var surf=num("#pdt69Surface"),mu=num("#pdt69Mu"),depth=num("#pdt69Depth"),needed=num("#pdt69Needed"),out=$("#pdt69Out");
  if(![surf,mu,depth,needed].every(isFinite)||surf<=0||mu<0||depth<0||needed<=0){out.textContent="Enter surface dose and needed dose above 0, and attenuation and depth at least 0.";lastB=null;return;}
  var atDepth=surf*Math.exp(-mu*depth),share=100*atDepth/surf,surfNeeded=needed*Math.exp(mu*depth);
  var verdict=atDepth>=needed?"Light at depth reaches the needed dose in this synthetic model — oxygen, packet uptake and normal-tissue dose still need separate audit.":"LIGHT-DEPTH WARNING: tissue dims the torch before it reaches the target in this model, so surface dose is a misleading success signal.";
  lastB={kind:"photodynamic-light-depth-check",at:new Date().toISOString(),surfaceDose: surf,attenuationPerMm:mu,depthMm:depth,doseAtDepth:atDepth,shareOfSurfacePercent:share,neededDose:needed,surfaceDoseNeeded:surfNeeded,verdict:verdict,caveat:"Synthetic photodynamic light-attenuation model. Real treatment needs measured optical properties, photosensitiser, oxygen and safety data. Research model only, no medical advice."};
  out.textContent="Dose at "+depth.toFixed(1)+" mm is "+atDepth.toFixed(1)+" units, "+share.toFixed(1)+"% of surface; surface dose needed "+surfNeeded.toFixed(1)+" units for "+needed.toFixed(1)+" at target. "+verdict;
 };
 $("#pdt69Export").onclick=function(){if(!lastB){$("#pdt69Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-photodynamic-light-depth-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Cartilage reserve checker in Ageing */
var c69f=[["cart69Now","Current cartilage thickness mm",3],["cart69Floor","Low cartilage threshold mm",1.5],["cart69Loss","Cartilage loss per year mm",0.05]];
if(block("ageing","cart69","<h3>Cartilage-reserve checker — the joint cushion thins</h3>"+
 '<p class="note">Teaching model, no dataset claimed: cartilage is the cushion between joint bones. Treat the gap above a thin-cushion threshold as cartilage reserve.</p>'+
 fields(c69f)+'<p><button class="btn gold" id="cart69Run" type="button">Check cartilage reserve</button> <button class="btn ghost" id="cart69Export" type="button">Export cartilage check</button></p><div id="cart69Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#cart69Run").onclick=function(){
  var now=num("#cart69Now"),floor=num("#cart69Floor"),loss=num("#cart69Loss"),out=$("#cart69Out");
  if(![now,floor,loss].every(isFinite)||now<=0||floor<0||floor>=now||loss<=0){out.textContent="Enter a current cartilage thickness above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-floor)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, the cushion reaches the chosen thin threshold within a planning horizon, so joint-load checks could flag platform change early.":"Reserve lasts many decades at this teaching loss rate — injury and inflammation can still thin the cushion separately.";
  lastC={kind:"cartilage-reserve-check",at:new Date().toISOString(),currentThicknessMm:now,thresholdMm:floor,lossPerYearMm:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching cartilage-reserve model, no dataset claimed. Real assessment needs imaging, symptoms, load history and clinical examination. Research model only, no medical advice."};
  out.textContent="Cartilage "+now.toFixed(1)+" to "+floor.toFixed(1)+" mm at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#cart69Export").onclick=function(){if(!lastC){$("#cart69Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-cartilage-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
