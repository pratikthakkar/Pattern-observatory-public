"use strict";
/* Loop 54: mitotic density, nanoparticle liver sink, thymic output. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Mitotic-density checker in Evidence */
var a54f=[["mit54Count","Mitoses counted",12],["mit54Fields","Microscope fields counted",10],["mit54Diam","Field diameter mm",0.5],["mit54Cut","Density threshold per mm2",5]];
if(block("evidence","mit54","<h3>Mitotic-density checker — count without area is not a rate</h3>"+
 '<p class="note">Teaching model: mitoses divided by total field area (fields x pi x radius squared) gives density per mm2. The same count on a wider microscope field is a lower density, so area is part of the claim.</p>'+
 fields(a54f)+'<p><button class="btn gold" id="mit54Run" type="button">Check mitotic density</button> <button class="btn ghost" id="mit54Export" type="button">Export mitotic check</button></p><div id="mit54Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#mit54Run").onclick=function(){
  var count=num("#mit54Count"),fieldsN=num("#mit54Fields"),diam=num("#mit54Diam"),cut=num("#mit54Cut"),out=$("#mit54Out");
  if(![count,fieldsN,diam,cut].every(isFinite)||count<0||fieldsN<=0||diam<=0||cut<=0){out.textContent="Enter mitoses at 0 or more, with fields, field diameter and threshold all above 0.";lastA=null;return;}
  var area=fieldsN*Math.PI*Math.pow(diam/2,2),density=count/area;
  var verdict=density>=cut?"DENSITY WARNING: this field set crosses the chosen density threshold in this model, so hot-spot selection, field calibration and tumour area sampled decide whether the rate is real.":"Density sits below the chosen threshold in this model — a small or unrepresentative field set can still miss a proliferative hot spot, so report fields and area with the count.";
  lastA={kind:"mitotic-density-check",at:new Date().toISOString(),mitoses:count,fields:fieldsN,fieldDiameterMm:diam,totalAreaMm2:area,densityPerMm2:density,thresholdPerMm2:cut,verdict:verdict,caveat:"Teaching area-normalisation model, not clinical classification. Real mitotic grading needs current guideline rules, calibrated field area, hot-spot method and pathologist review. Research model only, no medical advice."};
  out.textContent="Mitotic density "+density.toFixed(2)+" per mm2 across "+area.toFixed(2)+" mm2, threshold "+cut.toFixed(2)+" per mm2. "+verdict;
 };
 $("#mit54Export").onclick=function(){if(!lastA){$("#mit54Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-mitotic-density-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Nanoparticle liver-sink checker in Simulator */
var b54f=[["nano54Dose","Particles injected",1000000000000],["nano54Liver","Liver uptake percent",80],["nano54Tumour","Tumour uptake percent",0.5],["nano54Need","Particles needed in tumour",20000000000]];
if(block("simulator","nano54","<h3>Nanoparticle liver-sink checker — the liver eats first</h3>"+
 '<p class="note">Synthetic model: injected particles split between liver sink, tumour and elsewhere. A beautiful targeting badge cannot help packets already eaten by liver macrophages.</p>'+
 fields(b54f)+'<p><button class="btn gold" id="nano54Run" type="button">Check liver sink</button> <button class="btn ghost" id="nano54Export" type="button">Export nanoparticle check</button></p><div id="nano54Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#nano54Run").onclick=function(){
  var dose=num("#nano54Dose"),liver=num("#nano54Liver"),tumour=num("#nano54Tumour"),need=num("#nano54Need"),out=$("#nano54Out");
  if(![dose,liver,tumour,need].every(isFinite)||dose<=0||need<=0||liver<0||liver>100||tumour<=0||tumour>100||liver+tumour>100){out.textContent="Enter dose and particles needed above 0, uptake percents within 0 to 100, tumour uptake above 0, and liver plus tumour not above 100.";lastB=null;return;}
  var liverN=dose*liver/100,tumourN=dose*tumour/100,doseNeeded=need/(tumour/100);
  var verdict=tumourN<need?"LIVER-SINK WARNING: most packets are eaten before reaching rogue cells in this model, so raising dose also raises liver load; reduce sink uptake or improve tumour share first.":"Tumour delivery clears the needed bar in this model — liver load, release inside rogue cells and off-target toxicity still decide whether the packet is useful.";
  lastB={kind:"nanoparticle-liver-sink-check",at:new Date().toISOString(),particlesInjected:dose,liverUptakePercent:liver,tumourUptakePercent:tumour,liverParticles:liverN,tumourParticles:tumourN,particlesNeeded:need,doseNeeded:doseNeeded,verdict:verdict,caveat:"Synthetic fixed-share biodistribution model. Real delivery needs particle size/surface, protein corona, blood flow, macrophage uptake, tumour penetration and release kinetics. Research model only, no treatment advice."};
  out.textContent="Tumour receives "+tumourN.toExponential(2)+" of "+need.toExponential(2)+" particles needed; liver takes "+liverN.toExponential(2)+"; about "+doseNeeded.toExponential(2)+" injected would be required at this tumour share. "+verdict;
 };
 $("#nano54Export").onclick=function(){if(!lastB){$("#nano54Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-nanoparticle-liver-sink-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Thymic-output checker in Ageing */
var c54f=[["thy54Now","Naive T-cell share percent now",40],["thy54Floor","Low-output threshold percent",10],["thy54Loss","Yearly relative decline percent",4]];
if(block("ageing","thy54","<h3>Thymic-output checker — new police recruits thin out</h3>"+
 '<p class="note">Teaching model, no dataset claimed: naive T-cell share falls by a relative percent each year as thymic output shrinks. Memory police remain, but fresh recruits for new badges become scarce.</p>'+
 fields(c54f)+'<p><button class="btn gold" id="thy54Run" type="button">Check thymic output</button> <button class="btn ghost" id="thy54Export" type="button">Export thymic check</button></p><div id="thy54Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#thy54Run").onclick=function(){
  var now=num("#thy54Now"),floor=num("#thy54Floor"),loss=num("#thy54Loss"),out=$("#thy54Out");
  if(![now,floor,loss].every(isFinite)||floor<=0||floor>=now||now>100||loss<=0||loss>=100){out.textContent="Enter threshold below the current naive share, share at most 100, and yearly decline between 0 and 100.";lastC=null;return;}
  var years=Math.log(floor/now)/Math.log(1-loss/100);
  var verdict=years<=35?"OUTPUT WARNING: fresh naive recruits fall to the low-output line within about three decades in this model, so new-badge coverage and vaccine response need measuring, not assuming.":"Output lasts many decades at this decline rate in this model — infections, inflammation and memory-cell crowding can still narrow the repertoire faster than the average line.";
  lastC={kind:"thymic-output-check",at:new Date().toISOString(),naiveSharePercentNow:now,thresholdPercent:floor,yearlyRelativeDeclinePercent:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching exponential-decline model, no ageing dataset claimed. Real immune ageing needs naive/memory subsets, TREC or repertoire diversity, infection history and vaccine response. Research model only, no medical advice."};
  out.textContent="Naive share "+now.toFixed(1)+"% to "+floor.toFixed(1)+"% in about "+years.toFixed(1)+" years at this decline rate. "+verdict;
 };
 $("#thy54Export").onclick=function(){if(!lastC){$("#thy54Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-thymic-output-check.json",JSON.stringify(lastC,null,2));};
}
})();
