"use strict";
/* Loop 52: Breslow thickness, endosomal escape, hearing reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Breslow checker in Evidence */
var b52f=[["bre52Mm","Breslow thickness mm",2.2],["bre52Ulc","Ulceration 0 no / 1 yes",1],["bre52Margin","Excision margin taken mm",10]];
if(block("evidence","bre52","<h3>Breslow checker — depth is the ruler, ulceration is the alarm</h3>"+
 '<p class="note">Teaching simplification: melanoma thickness bands (up to 1, over 1-2, over 2-4, over 4 mm) set the T band, and ulceration adds the b suffix. A tenth of a millimetre across a band edge changes the label, so measurement precision matters.</p>'+
 fields(b52f)+'<p><button class="btn gold" id="bre52Run" type="button">Check Breslow band</button> <button class="btn ghost" id="bre52Export" type="button">Export Breslow check</button></p><div id="bre52Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#bre52Run").onclick=function(){
  var mm=num("#bre52Mm"),ulc=num("#bre52Ulc"),margin=num("#bre52Margin"),out=$("#bre52Out");
  if(![mm,ulc,margin].every(isFinite)||mm<=0||(ulc!==0&&ulc!==1)||margin<0){out.textContent="Enter thickness above 0 mm, ulceration 0 or 1, and margin 0 or more.";lastB=null;return;}
  var band=mm<=1?1:(mm<=2?2:(mm<=4?3:4)),cat="T"+band+(ulc===1?"b":"a");
  var verdict=band>=3?"DEPTH WARNING: over 2 mm in this simplified model, so the rogue family has had room to reach deeper vessels — thickness, ulceration and margin must travel together in every report.":(ulc===1?"Ulceration raises the suffix even at this depth in this simplified model — never report thickness without ulceration.":"Thin and non-ulcerated in this simplified model — a tangential cut can under-measure depth, so sectioning quality still decides trust.");
  lastB={kind:"breslow-thickness-check",at:new Date().toISOString(),thicknessMm:mm,ulceration:ulc===1,marginMm:margin,tCategory:cat,verdict:verdict,caveat:"Teaching simplification, not clinical classification. Real staging needs current guideline rules, mitotic rate context, sentinel-node status, margins and pathologist review. Research model only, no medical advice."};
  out.textContent="Breslow "+mm.toFixed(2)+" mm, ulceration "+(ulc===1?"present":"absent")+", simplified category "+cat+", margin "+margin.toFixed(1)+" mm. "+verdict;
 };
 $("#bre52Export").onclick=function(){if(!lastB){$("#bre52Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-breslow-thickness-check.json",JSON.stringify(lastB,null,2));};
}
/* 2 Endosomal escape checker in Simulator */
var e52f=[["esc52In","Particles internalised per cell",10000],["esc52Pct","Endosomal escape %",1],["esc52Need","Cytosolic copies needed per cell",500]];
if(block("simulator","esc52","<h3>Endosomal escape checker — swallowed is not delivered</h3>"+
 '<p class="note">Synthetic model: a packet taken into an endosome is on its way to digestion unless it escapes into the cytosol. Uptake numbers flatter; escaped copies decide whether the instruction is read.</p>'+
 fields(e52f)+'<p><button class="btn gold" id="esc52Run" type="button">Check escape</button> <button class="btn ghost" id="esc52Export" type="button">Export escape check</button></p><div id="esc52Out" aria-live="polite"></div>')){
 var lastE=null;
 $("#esc52Run").onclick=function(){
  var inside=num("#esc52In"),pct=num("#esc52Pct"),need=num("#esc52Need"),out=$("#esc52Out");
  if(![inside,pct,need].every(isFinite)||inside<=0||pct<0||pct>100||need<=0){out.textContent="Enter internalised particles and copies needed above 0, escape between 0 and 100%.";lastE=null;return;}
  var cytosolic=inside*pct/100,needPct=need/inside*100;
  var verdict=cytosolic<need?"ESCAPE BOTTLENECK WARNING: most swallowed packets never reach the cytosol in this model, so raising dose mostly feeds the digester — escape efficiency is the lever.":"Escaped copies clear the needed bar in this model — cell-to-cell variation still leaves some cells with nothing, so report the distribution, not only the mean.";
  lastE={kind:"endosomal-escape-check",at:new Date().toISOString(),internalisedPerCell:inside,escapePercent:pct,cytosolicCopies:cytosolic,copiesNeeded:need,escapePercentNeeded:needPct,verdict:verdict,caveat:"Synthetic per-cell model. Real delivery needs endosomal trafficking, degradation, cell-type uptake and single-cell distribution measurement. Research model only, no treatment advice."};
  out.textContent="Cytosolic copies "+cytosolic.toFixed(0)+" of "+need.toFixed(0)+" needed; escape of "+needPct.toFixed(1)+"% would be required at this uptake. "+verdict;
 };
 $("#esc52Export").onclick=function(){if(!lastE){$("#esc52Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-endosomal-escape-check.json",JSON.stringify(lastE,null,2));};
}
/* 3 Hearing reserve checker in Ageing */
var h52f=[["hea52Now","Current hearing threshold dB",20],["hea52Floor","Disabling threshold dB",40],["hea52Loss","Yearly worsening dB",0.7]];
if(block("ageing","hea52","<h3>Hearing reserve checker — the quiet sense spends silently</h3>"+
 '<p class="note">Teaching model, no dataset claimed: distance from current hearing threshold to a disabling level, divided by yearly worsening, gives years of hearing reserve. Conversations get tiring long before silence arrives.</p>'+
 fields(h52f)+'<p><button class="btn gold" id="hea52Run" type="button">Check hearing reserve</button> <button class="btn ghost" id="hea52Export" type="button">Export hearing check</button></p><div id="hea52Out" aria-live="polite"></div>')){
 var lastH=null;
 $("#hea52Run").onclick=function(){
  var now=num("#hea52Now"),floor=num("#hea52Floor"),loss=num("#hea52Loss"),out=$("#hea52Out");
  if(![now,floor,loss].every(isFinite)||floor<=now||loss<=0){out.textContent="Enter disabling threshold above the current threshold and yearly worsening above 0.";lastH=null;return;}
  var years=(floor-now)/loss;
  var verdict=years<=30.000001?"RESERVE WARNING: at this worsening rate the disabling threshold arrives within about three decades in this model, so noise exposure and untreated hearing loss decide how fast reserve is spent.":"Reserve lasts many decades at this worsening rate in this model — one loud injury can still cut hearing sharply, so protect and remeasure rather than assume.";
  lastH={kind:"hearing-reserve-check",at:new Date().toISOString(),currentDb:now,thresholdDb:floor,yearlyWorseningDb:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching linear-worsening model, no ageing dataset claimed. Real hearing risk needs audiogram shape, speech-in-noise, noise history and ear disease. Research model only, no medical advice."};
  out.textContent="Reserve "+(floor-now).toFixed(1)+" dB, about "+years.toFixed(1)+" years to threshold at this worsening rate. "+verdict;
 };
 $("#hea52Export").onclick=function(){if(!lastH){$("#hea52Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-hearing-reserve-check.json",JSON.stringify(lastH,null,2));};
}
})();
