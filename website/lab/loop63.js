"use strict";
/* Loop 63: tumour deposits, complement lysis, proprioception reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Tumour-deposit checker in Evidence */
var a63f=[["dep63Deposits","Tumour deposits found",6],["dep63Nodes","Positive lymph nodes",4],["dep63Cut","High deposit-share threshold percent",50]];
if(block("evidence","dep63","<h3>Tumour-deposit checker — satellite camps outside stations</h3>"+
 '<p class="note">Teaching model: positive lymph nodes are occupied police stations, while tumour deposits are satellite rogue camps in nearby tissue without a recognisable station structure. Count both before deciding how wide the audit boundary is.</p>'+
 fields(a63f)+'<p><button class="btn gold" id="dep63Run" type="button">Check satellite camps</button> <button class="btn ghost" id="dep63Export" type="button">Export deposit check</button></p><div id="dep63Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#dep63Run").onclick=function(){
  var deposits=num("#dep63Deposits"),nodes=num("#dep63Nodes"),cut=num("#dep63Cut"),out=$("#dep63Out");
  if(![deposits,nodes,cut].every(isFinite)||deposits<0||nodes<0||deposits+nodes<=0||Math.floor(deposits)!==deposits||Math.floor(nodes)!==nodes||cut<=0||cut>100){out.textContent="Enter whole deposit and positive-node counts at least 0 with at least one total, and threshold percent above 0 and at most 100.";lastA=null;return;}
  var pct=100*deposits/(deposits+nodes);
  var verdict=pct>=cut?"DEPOSIT WARNING: satellite camps form a large share of nodal-like disease in this model, so counting occupied stations alone would understate the rogue footprint.":"Deposit share sits below the chosen high threshold in this model — even one satellite camp can change the map, and unsampled tissue stays unobserved.";
  lastA={kind:"tumour-deposit-check",at:new Date().toISOString(),tumourDeposits:deposits,positiveNodes:nodes,depositSharePercent:pct,thresholdPercent:cut,verdict:verdict,caveat:"Teaching tumour-deposit model, not clinical classification. Real assessment needs current guideline rules, tumour type, deposit definition, sampling and pathologist review. Research model only, no medical advice."};
  out.textContent="Tumour deposits "+deposits.toFixed(0)+" plus "+nodes.toFixed(0)+" positive nodes; deposit share "+pct.toFixed(1)+"%, threshold "+cut.toFixed(1)+"%. "+verdict;
 };
 $("#dep63Export").onclick=function(){if(!lastA){$("#dep63Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-tumour-deposit-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Complement-lysis checker in Simulator */
var b63f=[["cmp63Cells","Rogue cells",1000000000],["cmp63Coverage","Antibody-tagged rogue cells percent",70],["cmp63Activation","Complement activation on tagged cells percent",50],["cmp63Lysis","Lysis after activation percent",80],["cmp63Need","Rogue cells that must be lysed percent",90]];
if(block("simulator","cmp63","<h3>Complement-lysis checker — tagging rogue cells for demolition</h3>"+
 '<p class="note">Synthetic model: antibodies tag rogue doors, complement proteins assemble a demolition ring, and only some tagged cells actually burst. Three percentages multiply, so one weak step caps the whole chain.</p>'+
 fields(b63f)+'<p><button class="btn gold" id="cmp63Run" type="button">Check demolition chain</button> <button class="btn ghost" id="cmp63Export" type="button">Export complement check</button></p><div id="cmp63Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#cmp63Run").onclick=function(){
  var cells=num("#cmp63Cells"),coverage=num("#cmp63Coverage"),activation=num("#cmp63Activation"),lysis=num("#cmp63Lysis"),need=num("#cmp63Need"),out=$("#cmp63Out");
  if(![cells,coverage,activation,lysis,need].every(isFinite)||cells<=0||coverage<0||coverage>100||activation<0||activation>100||lysis<0||lysis>100||need<=0||need>100){out.textContent="Enter rogue cells above 0 and coverage, activation, lysis and needed percentages from 0 to 100, with needed above 0.";lastB=null;return;}
  var killedPct=coverage*activation*lysis/10000;
  var killed=cells*killedPct/100;
  var requiredCoverage=activation*lysis>0?need*10000/(activation*lysis):Infinity;
  var verdict=killedPct>=need?"Lysis clears the needed bar in this synthetic complement model — antigen loss, complement regulators and sanctuary districts still need separate audits.":"COMPLEMENT WARNING: tagging is not demolition in this model; activation and lysis losses leave a large rogue remainder even when many cells are tagged.";
  lastB={kind:"complement-lysis-check",at:new Date().toISOString(),rogueCells:cells,antibodyCoveragePercent:coverage,complementActivationPercent:activation,lysisPercent:lysis,lysedPercent:killedPct,lysedCells:killed,neededPercent:need,requiredCoveragePercent:requiredCoverage,verdict:verdict,caveat:"Synthetic complement-lysis model. Real activity needs antigen density, antibody format, complement regulators, effector availability and measured killing. Research model only, no medical advice."};
  out.textContent="Lysed "+killedPct.toFixed(1)+"% of rogue cells ("+Math.round(killed).toLocaleString("en-US")+" cells), needed "+need.toFixed(1)+"%; antibody coverage required "+(isFinite(requiredCoverage)?requiredCoverage.toFixed(0)+"%":"impossible at these activation/lysis rates")+". "+verdict;
 };
 $("#cmp63Export").onclick=function(){if(!lastB){$("#cmp63Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-complement-lysis-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Proprioception reserve checker in Ageing */
var c63f=[["pro63Now","Current joint-position error degrees",2],["pro63Ceiling","High-error threshold degrees",5],["pro63Rise","Error rise per year degrees",0.1]];
if(block("ageing","pro63","<h3>Proprioception reserve checker — the body position sensor</h3>"+
 '<p class="note">Teaching model, no dataset claimed: proprioception is the internal position sensor that tells the brain where a joint is without looking. Treat the gap below a high-error threshold as reserve.</p>'+
 fields(c63f)+'<p><button class="btn gold" id="pro63Run" type="button">Check position reserve</button> <button class="btn ghost" id="pro63Export" type="button">Export proprioception check</button></p><div id="pro63Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#pro63Run").onclick=function(){
  var now=num("#pro63Now"),ceiling=num("#pro63Ceiling"),rise=num("#pro63Rise"),out=$("#pro63Out");
  if(![now,ceiling,rise].every(isFinite)||now<0||ceiling<=now||rise<=0){out.textContent="Enter current error at least 0, a threshold above the current value, and yearly rise above 0.";lastC=null;return;}
  var years=(ceiling-now)/rise;
  var verdict=years<=35?"RESERVE WARNING: at this teaching rise rate, the position sensor reaches the chosen high-error threshold within a planning horizon, so balance and joint-position checks could flag platform change early.":"Reserve lasts many decades at this teaching rise rate — injury, neuropathy and medicines can still move the reading suddenly.";
  lastC={kind:"proprioception-reserve-check",at:new Date().toISOString(),currentErrorDegrees:now,thresholdDegrees:ceiling,risePerYearDegrees:rise,yearsToThreshold:years,verdict:verdict,caveat:"Teaching proprioception-reserve model, no dataset claimed. Real assessment needs validated joint-position testing, vision, vestibular, nerve and medicine context. Research model only, no medical advice."};
  out.textContent="Joint-position error "+now.toFixed(1)+" to "+ceiling.toFixed(1)+" degrees at "+rise.toFixed(2)+" degrees/year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#pro63Export").onclick=function(){if(!lastC){$("#pro63Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-proprioception-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
