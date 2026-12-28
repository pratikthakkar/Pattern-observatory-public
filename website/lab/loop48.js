"use strict";
/* Loop 48: PET partial-volume, blood-brain barrier, VO2max reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 PET partial-volume checker in Evidence */
var s48f=[["suv48Obs","Observed SUVmax",4],["suv48Size","Lesion diameter mm",8],["suv48Fwhm","Scanner resolution FWHM mm",6]];
if(block("evidence","suv48","<h3>PET partial-volume checker — small lesions look cooler than they are</h3>"+
 '<p class="note">Teaching approximation: recovery equals diameter squared divided by diameter squared plus resolution squared. A rogue colony smaller than scanner resolution spills its signal into neighbouring voxels, so observed SUV understates uptake — size is part of the measurement.</p>'+
 fields(s48f)+'<p><button class="btn gold" id="suv48Run" type="button">Check partial volume</button> <button class="btn ghost" id="suv48Export" type="button">Export PET check</button></p><div id="suv48Out" aria-live="polite"></div>')){
 var lastS=null;
 $("#suv48Run").onclick=function(){
  var obs=num("#suv48Obs"),size=num("#suv48Size"),fwhm=num("#suv48Fwhm"),out=$("#suv48Out");
  if(![obs,size,fwhm].every(isFinite)||obs<0||size<=0||fwhm<=0){out.textContent="Enter non-negative observed SUV, lesion diameter above 0 mm and scanner resolution above 0 mm.";lastS=null;return;}
  var rec=size*size/(size*size+fwhm*fwhm),corr=obs/rec;
  var verdict=rec<0.8?"PARTIAL-VOLUME WARNING: recovery is well below 1 in this model, so the small lesion looks cooler than its uptake — compare SUV only at matched lesion size and reconstruction, or apply a validated recovery correction.":"Recovery is close to 1 in this model, so lesion size barely dilutes observed SUV — motion, uptake time, glucose and reconstruction can still shift the number.";
  lastS={kind:"pet-partial-volume-check",at:new Date().toISOString(),observedSuv:obs,lesionDiameterMm:size,scannerFwhmMm:fwhm,recoveryCoefficient:rec,correctedSuv:corr,verdict:verdict,caveat:"Teaching spherical-lesion approximation, not a clinical correction. Real recovery depends on lesion shape, contrast, motion, reconstruction, point-spread modelling and SUV definition. Research audit only, no treatment advice."};
  out.textContent="Recovery coefficient "+rec.toFixed(2)+", corrected SUV "+corr.toFixed(2)+" from observed "+obs.toFixed(2)+". "+verdict;
 };
 $("#suv48Export").onclick=function(){if(!lastS){$("#suv48Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-pet-partial-volume-check.json",JSON.stringify(lastS,null,2));};
}
/* 2 Blood-brain barrier checker in Simulator */
var b48f=[["bbb48Plasma","Total plasma concentration nM",1000],["bbb48Unbound","Unbound fraction in plasma %",5],["bbb48Kp","Brain partition Kp,uu",0.1],["bbb48Target","Target brain unbound nM",50]];
if(block("simulator","bbb48","<h3>Blood-brain barrier checker — the brain gate taxes every packet</h3>"+
 '<p class="note">Synthetic model: brain unbound concentration equals total plasma times unbound fraction times Kp,uu. A packet plentiful in blood can still arrive scarce behind the brain gate — sanctuary sites need their own delivery audit.</p>'+
 fields(b48f)+'<p><button class="btn gold" id="bbb48Run" type="button">Check brain delivery</button> <button class="btn ghost" id="bbb48Export" type="button">Export barrier check</button></p><div id="bbb48Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#bbb48Run").onclick=function(){
  var plasma=num("#bbb48Plasma"),unb=num("#bbb48Unbound"),kp=num("#bbb48Kp"),target=num("#bbb48Target"),out=$("#bbb48Out");
  if(![plasma,unb,kp,target].every(isFinite)||plasma<0||unb<0||unb>100||kp<0||target<=0){out.textContent="Enter non-negative plasma concentration and Kp,uu, unbound fraction between 0 and 100%, and target brain concentration above 0.";lastB=null;return;}
  var brain=plasma*(unb/100)*kp,needed=unb>0&&kp>0?target/((unb/100)*kp):Infinity;
  var verdict=brain<target?"BARRIER WARNING: brain unbound concentration falls below target in this model, so blood levels overstate delivery to rogue cells behind the gate — measure or model unbound brain exposure, not total plasma alone.":"Brain unbound concentration holds at or above target in this model — efflux transporters, barrier disruption heterogeneity and binding can still make real exposure patchy.";
  lastB={kind:"blood-brain-barrier-check",at:new Date().toISOString(),totalPlasmaNm:plasma,unboundPercent:unb,kpUu:kp,brainUnboundNm:brain,targetBrainNm:target,plasmaNeededNm:needed,verdict:verdict,caveat:"Synthetic steady-state model. Real brain exposure depends on efflux/influx transporters, protein binding, metabolism, barrier disruption in lesions vs normal brain and time course. Research model only."};
  out.textContent="Brain unbound concentration "+brain.toFixed(1)+" nM, plasma needed for target "+(isFinite(needed)?needed.toFixed(0):"unreachable")+" nM. "+verdict;
 };
 $("#bbb48Export").onclick=function(){if(!lastB){$("#bbb48Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-blood-brain-barrier-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 VO2max reserve checker in Ageing */
var v48f=[["vo48Now","Current VO2max ml/kg/min",28],["vo48Floor","Independence threshold ml/kg/min",18],["vo48Decline","Yearly decline %/year",1.5]];
if(block("ageing","vo48","<h3>VO2max reserve checker — fitness is a fuse too</h3>"+
 '<p class="note">Teaching model, no dataset claimed: with percentage yearly decline, years to an independence threshold follow compound decay. Starting fitness buys time, but the decline rate decides how fast the fuse burns.</p>'+
 fields(v48f)+'<p><button class="btn gold" id="vo48Run" type="button">Check fitness reserve</button> <button class="btn ghost" id="vo48Export" type="button">Export reserve check</button></p><div id="vo48Out" aria-live="polite"></div>')){
 var lastV=null;
 $("#vo48Run").onclick=function(){
  var now=num("#vo48Now"),floor=num("#vo48Floor"),dec=num("#vo48Decline"),out=$("#vo48Out");
  if(![now,floor,dec].every(isFinite)||now<=0||floor<=0||floor>=now||dec<=0||dec>=100){out.textContent="Enter current VO2max above the independence threshold, threshold above 0, and yearly decline between 0 and 100%.";lastV=null;return;}
  var years=Math.log(floor/now)/Math.log(1-dec/100);
  var verdict=years<=30?"RESERVE WARNING: at this decline rate the threshold arrives within about three decades in this model, so raising starting fitness or slowing decline buys disproportionate independent years — trajectory matters more than one test.":"Reserve lasts many decades at this decline rate in this model — illness, inactivity or faster decline can still shorten it sharply, so remeasure rather than assume.";
  lastV={kind:"vo2max-reserve-check",at:new Date().toISOString(),currentVo2max:now,independenceThreshold:floor,yearlyDeclinePercent:dec,yearsToThreshold:years,verdict:verdict,caveat:"Teaching compound-decline model, no ageing dataset claimed. Real VO2max depends on test protocol, body mass, training, illness and nonlinear decline; thresholds vary by task and person. Research model only, no medical advice."};
  out.textContent="About "+years.toFixed(1)+" years to threshold at this decline rate. "+verdict;
 };
 $("#vo48Export").onclick=function(){if(!lastV){$("#vo48Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-vo2max-reserve-check.json",JSON.stringify(lastV,null,2));};
}
})();
