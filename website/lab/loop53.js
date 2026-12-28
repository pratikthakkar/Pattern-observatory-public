"use strict";
/* Loop 53: Nottingham grade, mRNA expression, lung reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Nottingham checker in Evidence */
var n53f=[["not53Tub","Tubule formation score 1-3",3],["not53Nuc","Nuclear pleomorphism score 1-3",3],["not53Mit","Mitotic count score 1-3",2]];
if(block("evidence","not53","<h3>Nottingham checker — three scores, one grade</h3>"+
 '<p class="note">Teaching simplification: tubule formation, nuclear pleomorphism and mitotic count each score 1-3. Their sum bands grade: 3-5 grade 1, 6-7 grade 2, 8-9 grade 3. One component miscounted can move the whole label.</p>'+
 fields(n53f)+'<p><button class="btn gold" id="not53Run" type="button">Check Nottingham grade</button> <button class="btn ghost" id="not53Export" type="button">Export Nottingham check</button></p><div id="not53Out" aria-live="polite"></div>')){
 var lastN=null;
 $("#not53Run").onclick=function(){
  var tub=num("#not53Tub"),nuc=num("#not53Nuc"),mit=num("#not53Mit"),out=$("#not53Out");
  if(![tub,nuc,mit].every(function(v){return Number.isInteger(v)&&v>=1&&v<=3;})){out.textContent="Enter each component score as a whole number from 1 to 3.";lastN=null;return;}
  var total=tub+nuc+mit,grade=total<=5?1:(total<=7?2:3);
  var verdict=grade===3?"GRADE WARNING: sum 8-9 in this simplified model means the rogue family looks poorly differentiated and fast-dividing — report all three components, not only the grade.":(grade===2?"Intermediate sum in this simplified model — the components decide whether this is closer to slow or aggressive behaviour, so never hide them behind the grade.":"Low sum in this simplified model — well-differentiated appearance still needs stage, margins and receptor status before any conclusion.");
  lastN={kind:"nottingham-grade-check",at:new Date().toISOString(),tubuleScore:tub,nuclearScore:nuc,mitoticScore:mit,totalScore:total,grade:grade,verdict:verdict,caveat:"Teaching simplification, not clinical classification. Real grading needs current guideline rules, field-area mitotic counting, tumour type and pathologist review. Research model only, no medical advice."};
  out.textContent="Nottingham total "+total+" of 9, simplified grade "+grade+". "+verdict;
 };
 $("#not53Export").onclick=function(){if(!lastN){$("#not53Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-nottingham-grade-check.json",JSON.stringify(lastN,null,2));};
}
/* 2 mRNA expression checker in Simulator */
var m53f=[["mrna53Copies","mRNA copies reaching cytosol per cell",1000],["mrna53Rate","Proteins made per copy per hour",10],["mrna53Half","mRNA half-life hours",6],["mrna53Need","Total proteins needed per cell",200000]];
if(block("simulator","mrna53","<h3>mRNA expression checker — a fading instruction prints briefly</h3>"+
 '<p class="note">Synthetic model: total protein from an mRNA packet is copies x translation rate x mean lifetime (half-life / ln 2). A strong first hour can still print too little before the instruction fades.</p>'+
 fields(m53f)+'<p><button class="btn gold" id="mrna53Run" type="button">Check mRNA expression</button> <button class="btn ghost" id="mrna53Export" type="button">Export mRNA check</button></p><div id="mrna53Out" aria-live="polite"></div>')){
 var lastM=null;
 $("#mrna53Run").onclick=function(){
  var copies=num("#mrna53Copies"),rate=num("#mrna53Rate"),half=num("#mrna53Half"),need=num("#mrna53Need"),out=$("#mrna53Out");
  if(![copies,rate,half,need].every(isFinite)||copies<=0||rate<=0||half<=0||need<=0){out.textContent="Enter copies, translation rate, half-life and proteins needed all above 0.";lastM=null;return;}
  var proteins=copies*rate*half/Math.LN2,needCopies=need/(rate*half/Math.LN2);
  var verdict=proteins<need?"EXPRESSION WARNING: the instruction fades before printing enough protein in this model, so stability and translation rate matter as much as copies delivered.":"Printed protein clears the needed bar in this model — protein folding, location and cell-to-cell spread still decide whether it works.";
  lastM={kind:"mrna-expression-check",at:new Date().toISOString(),copiesPerCell:copies,proteinsPerCopyPerHour:rate,halfLifeHours:half,totalProteins:proteins,proteinsNeeded:need,copiesNeeded:needCopies,verdict:verdict,caveat:"Synthetic exponential-decay model. Real expression needs delivery distribution, innate sensing, codon/UTR design, protein half-life and cell state. Research model only, no treatment advice."};
  out.textContent="Total proteins "+Math.round(proteins).toLocaleString("en-US")+" of "+need.toLocaleString("en-US")+" needed; about "+Math.ceil(needCopies).toLocaleString("en-US")+" copies would be required at this rate and half-life. "+verdict;
 };
 $("#mrna53Export").onclick=function(){if(!lastM){$("#mrna53Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-mrna-expression-check.json",JSON.stringify(lastM,null,2));};
}
/* 3 Lung reserve checker in Ageing */
var l53f=[["lung53Now","Current FEV1 litres",2.8],["lung53Floor","Disability threshold litres",1.0],["lung53Loss","Yearly FEV1 decline litres",0.06]];
if(block("ageing","lung53","<h3>Lung reserve checker — breath spent a sip at a time</h3>"+
 '<p class="note">Teaching model, no dataset claimed: distance from current FEV1 to a disability threshold, divided by yearly decline, gives years of lung reserve. Stairs complain long before rest does.</p>'+
 fields(l53f)+'<p><button class="btn gold" id="lung53Run" type="button">Check lung reserve</button> <button class="btn ghost" id="lung53Export" type="button">Export lung check</button></p><div id="lung53Out" aria-live="polite"></div>')){
 var lastL=null;
 $("#lung53Run").onclick=function(){
  var now=num("#lung53Now"),floor=num("#lung53Floor"),loss=num("#lung53Loss"),out=$("#lung53Out");
  if(![now,floor,loss].every(isFinite)||floor<=0||floor>=now||loss<=0){out.textContent="Enter threshold below the current FEV1 and yearly decline above 0.";lastL=null;return;}
  var years=(now-floor)/loss;
  var verdict=years<=30.000001?"RESERVE WARNING: at this decline rate the disability threshold arrives within about three decades in this model, so smoke, dust and untreated airway disease decide how fast reserve is spent.":"Reserve lasts many decades at this decline rate in this model — one severe infection or exposure can still cut lung function sharply, so protect and remeasure rather than assume.";
  lastL={kind:"lung-reserve-check",at:new Date().toISOString(),currentFev1Litres:now,thresholdLitres:floor,yearlyDeclineLitres:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching linear-decline model, no ageing dataset claimed. Real lung risk needs height/age predicted values, FEV1/FVC, exposures and exacerbation history. Research model only, no medical advice."};
  out.textContent="Reserve "+(now-floor).toFixed(2)+" litres, about "+years.toFixed(1)+" years to threshold at this decline rate. "+verdict;
 };
 $("#lung53Export").onclick=function(){if(!lastL){$("#lung53Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-lung-reserve-check.json",JSON.stringify(lastL,null,2));};
}
})();
