"use strict";
/* Loop 38: index hopping, selection sweep, antigen-loss escape. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Index hopping in Evidence */
var i38f=[["hop38Donor","Reads in high-signal donor sample",5000000],["hop38Rate","Index-hopping rate %",0.1],["hop38True","True signal reads in recipient sample",200]];
if(block("evidence","hop38","<h3>Index-hopping checker — borrowed barcodes fake a signal</h3>"+
 '<p class="note">Multiplexed sequencing can reassign a small share of reads to the wrong sample barcode. When a neighbour sample is flooded with signal, even a tiny hop rate can swamp a weak true signal in this sample.</p>'+
 fields(i38f)+'<p><button class="btn gold" id="hop38Run" type="button">Check index hopping</button> <button class="btn ghost" id="hop38Export" type="button">Export hopping check</button></p><div id="hop38Out" aria-live="polite"></div>')){
 var lastI=null;
 $("#hop38Run").onclick=function(){
  var d=num("#hop38Donor"),r=num("#hop38Rate"),t=num("#hop38True"),out=$("#hop38Out");
  if(![d,r,t].every(isFinite)||d<=0||r<0||r>100||t<0){out.textContent="Enter donor reads above 0, an index-hopping rate between 0 and 100%, and true signal reads at least 0.";lastI=null;return;}
  var falseReads=d*r/100,share=(falseReads+t)>0?100*falseReads/(falseReads+t):0;
  var verdict=share>50?"INDEX-HOPPING WARNING: most of this apparent signal could be borrowed reads from the donor sample. Unique dual indexes, blank wells and a repeat without the donor are needed before calling it real.":(share>10?"Hopping could still contaminate a noticeable share of this signal; report the donor neighbour and index scheme alongside any claim.":"Hopping contamination is modest in this model, so the signal is unlikely to be only borrowed barcodes.");
  lastI={kind:"index-hopping-check",at:new Date().toISOString(),donorReads:d,indexHoppingRatePercent:r,trueSignalReads:t,expectedHoppedReads:falseReads,hoppedSharePercent:share,verdict:verdict,caveat:"Hop rates vary by platform, index design, free adapter carryover and run layout. Measure with unique dual indexes, empty wells and spike-ins; a modelled rate never proves a specific read hopped."};
  out.textContent="Expected hopped reads "+Math.round(falseReads).toLocaleString("en-IN")+", which is "+share.toFixed(1)+"% of the apparent signal. "+verdict;
 };
 $("#hop38Export").onclick=function(){if(!lastI){$("#hop38Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-index-hopping-check.json",JSON.stringify(lastI,null,2));};
}
/* 2 Selection sweep in Experiment */
var s38f=[["sweep38Init","Initial rogue-clone share %",1],["sweep38Adv","Growth advantage per generation %",10],["sweep38Gen","Generations",50]];
if(block("experiment","sweep38","<h3>Selection sweep checker — a small edge compounds</h3>"+
 '<p class="note">A resistant clone does not need to start large. A modest growth edge, compounded over generations while treatment removes its competitors, can turn a 1% minority into the majority family.</p>'+
 fields(s38f)+'<p><button class="btn gold" id="sweep38Run" type="button">Check selection sweep</button> <button class="btn ghost" id="sweep38Export" type="button">Export sweep check</button></p><div id="sweep38Out" aria-live="polite"></div>')){
 var lastS=null;
 $("#sweep38Run").onclick=function(){
  var p=num("#sweep38Init"),a=num("#sweep38Adv"),g=num("#sweep38Gen"),out=$("#sweep38Out");
  if(![p,a,g].every(isFinite)||p<=0||p>=100||a<=-100||g<0||Math.floor(g)!==g){out.textContent="Enter an initial share above 0 and below 100%, a growth advantage above -100%, and whole generations at least 0.";lastS=null;return;}
  var odds=(p/(100-p))*Math.pow(1+a/100,g),finalShare=100*odds/(1+odds);
  var verdict=finalShare>=50?"SELECTION SWEEP WARNING: this clone crosses to majority in the model. Waiting for it to become obvious in bulk measurements means waiting until the third bridge already carries most traffic.":(finalShare>=10?"The clone becomes a substantial minority in this model; longitudinal tracking should catch the slope before dominance.":"The clone stays a small minority over these generations in this model, though a stronger edge or longer window changes the answer.");
  lastS={kind:"selection-sweep-check",at:new Date().toISOString(),initialSharePercent:p,growthAdvantagePercentPerGeneration:a,generations:g,finalSharePercent:finalShare,verdict:verdict,caveat:"Constant-advantage deterministic model. Real clones face drift, spatial refuges, immune pressure, treatment changes and fitness costs; measure share longitudinally instead of trusting one projected endpoint."};
  out.textContent="Final clone share "+finalShare.toFixed(1)+"% after "+g+" generations. "+verdict;
 };
 $("#sweep38Export").onclick=function(){if(!lastS){$("#sweep38Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-selection-sweep-check.json",JSON.stringify(lastS,null,2));};
}
/* 3 Antigen-loss escape in Simulator */
var a38f=[["escape38Cells","Initial rogue cells",1000000000],["escape38Badge","Badge-positive share %",90],["escape38Kill","Kill efficacy against badge-positive cells %",99]];
if(block("simulator","escape38","<h3>Antigen-loss escape checker — killing the visible selects the invisible</h3>"+
 '<p class="note">Synthetic model: an immune packet removes badge-positive rogue cells efficiently, but badge-negative cells are not seen. Even excellent killing can leave a residual family that is mostly invisible to the same packet.</p>'+
 fields(a38f)+'<p><button class="btn gold" id="escape38Run" type="button">Check antigen-loss escape</button> <button class="btn ghost" id="escape38Export" type="button">Export escape check</button></p><div id="escape38Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#escape38Run").onclick=function(){
  var n=num("#escape38Cells"),b=num("#escape38Badge"),k=num("#escape38Kill"),out=$("#escape38Out");
  if(![n,b,k].every(isFinite)||n<1||b<0||b>100||k<0||k>100){out.textContent="Enter initial rogue cells at least 1, a badge-positive share between 0 and 100%, and kill efficacy between 0 and 100%.";lastA=null;return;}
  var pos=n*b/100*(1-k/100),neg=n*(1-b/100),total=pos+neg,negShare=total>0?100*neg/total:0;
  var verdict=total===0?"No residual cells in this model.":(negShare>=50?"ANTIGEN-LOSS ESCAPE WARNING: the residual family is mostly badge-negative, so repeating the same packet audits a badge the survivors no longer carry. A second independent signal is needed.":"Badge-negative cells remain a minority of the residual in this model, but they are the seed most likely to survive a repeat of the same packet.");
  lastA={kind:"antigen-loss-escape-check",at:new Date().toISOString(),initialCells:n,badgePositiveSharePercent:b,killEfficacyPercent:k,residualBadgePositive:pos,residualBadgeNegative:neg,residualTotal:total,badgeNegativeSharePercent:negShare,verdict:verdict,caveat:"Synthetic one-round model with no regrowth, badge re-expression, bystander killing or immune broadening. Real escape needs longitudinal badge and burden measurements, not a single arithmetic residual."};
  out.textContent="Residual rogue cells "+Math.round(total).toLocaleString("en-IN")+", of which badge-negative share is "+negShare.toFixed(1)+"%. "+verdict;
 };
 $("#escape38Export").onclick=function(){if(!lastA){$("#escape38Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-antigen-loss-escape-check.json",JSON.stringify(lastA,null,2));};
}
})();
