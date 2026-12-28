"use strict";
/* Loop 35: compositional RNA, PK coverage, biopsy miss probability. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Compositional RNA in Evidence */
var c35f=[["comp35CountA","Gene counts, sample A",100],["comp35TotalA","Total library counts, sample A",1000000],["comp35CountB","Gene counts, sample B",100],["comp35TotalB","Total library counts, sample B",2000000]];
if(block("evidence","comp35","<h3>Compositional RNA checker — counts are not expression</h3>"+
 '<p class="note">Sequencing reads are shares of a fixed library. If total library size doubles, the same gene count is half the share; comparing raw counts invents or erases fold changes.</p>'+
 fields(c35f)+'<p><button class="btn gold" id="comp35Run" type="button">Check composition</button> <button class="btn ghost" id="comp35Export" type="button">Export composition check</button></p><div id="comp35Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#comp35Run").onclick=function(){
  var ca=num("#comp35CountA"),ta=num("#comp35TotalA"),cb=num("#comp35CountB"),tb=num("#comp35TotalB"),out=$("#comp35Out");
  if(![ca,ta,cb,tb].every(isFinite)||ca<0||cb<0||ta<1||tb<1||ca>ta||cb>tb||ca===0){out.textContent="Enter non-negative gene counts no greater than their library totals, totals at least 1, and sample A count above 0.";lastC=null;return;}
  var cpmA=1e6*ca/ta,cpmB=1e6*cb/tb,naive=cb/ca,norm=cpmB/cpmA,libRatio=tb/ta;
  var verdict=Math.abs(Math.log2(libRatio))>=0.585?"COMPOSITION WARNING: library sizes differ "+libRatio.toFixed(2)+"x, so raw-count fold change "+naive.toFixed(2)+"x and share-normalised fold change "+norm.toFixed(2)+"x tell different stories. A few highly expressed genes can also steal share from everything else; use size-factor or spike-in normalisation and report it.":"Library sizes are similar, so raw and share-normalised fold changes roughly agree here; composition bias from dominant genes can still distort shares.";
  lastC={kind:"compositional-rna-check",at:new Date().toISOString(),countA:ca,totalA:ta,countB:cb,totalB:tb,cpmA:cpmA,cpmB:cpmB,naiveFoldChange:naive,normalisedFoldChange:norm,libraryRatio:libRatio,verdict:verdict,caveat:"CPM share arithmetic only. Real differential expression needs size factors robust to composition (median-of-ratios, TMM), dispersion modelling, batch handling, and ideally spike-ins; a share change is not proof a gene was regulated."};
  out.textContent="Sample A "+cpmA.toFixed(1)+" CPM, sample B "+cpmB.toFixed(1)+" CPM. Raw-count fold change "+naive.toFixed(2)+"x, share-normalised fold change "+norm.toFixed(2)+"x. "+verdict;
 };
 $("#comp35Export").onclick=function(){if(!lastC){$("#comp35Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-compositional-rna-check.json",JSON.stringify(lastC,null,2));};
}
/* 2 PK coverage in Simulator */
var p35f=[["pk35Half","Drug half-life hours",8],["pk35Interval","Dosing interval hours",24],["pk35Min","Minimum effective level % of peak",25]];
if(block("simulator","pk35","<h3>PK coverage checker — peak is not coverage (synthetic)</h3>"+
 '<p class="note">Synthetic one-compartment arithmetic. A packet that peaks high but decays before the next dose leaves rogue cells unguarded for most of the interval; trough, not peak, decides coverage.</p>'+
 fields(p35f)+'<p><button class="btn gold" id="pk35Run" type="button">Check coverage</button> <button class="btn ghost" id="pk35Export" type="button">Export coverage check</button></p><div id="pk35Out" aria-live="polite"></div>')){
 var lastP=null;
 $("#pk35Run").onclick=function(){
  var hl=num("#pk35Half"),iv=num("#pk35Interval"),min=num("#pk35Min"),out=$("#pk35Out");
  if(![hl,iv,min].every(isFinite)||hl<=0||iv<=0||min<=0||min>=100){out.textContent="Enter half-life and interval above 0 hours and a minimum effective level between 0 and 100% of peak.";lastP=null;return;}
  var troughFrac=Math.pow(2,-iv/hl),acc=1/(1-troughFrac),trough=100*troughFrac;
  var hoursAbove=hl*Math.log2(100/min),cover=Math.min(100,100*hoursAbove/iv);
  var verdict=trough<min?"COVERAGE GAP WARNING: trough is "+trough.toFixed(1)+"% of peak, below the "+min+"% effective floor, so levels stay effective only about "+cover.toFixed(1)+"% of each interval. Shorten the interval, extend half-life, or deliver locally before claiming continuous pressure on rogue cells.":"Trough stays at or above the stated effective floor across the interval in this synthetic model; tissue penetration and sanctuary sites can still leave hidden cells unexposed.";
  lastP={kind:"pk-coverage-check",at:new Date().toISOString(),halfLifeHours:hl,intervalHours:iv,minimumEffectivePercentOfPeak:min,troughPercentOfPeak:trough,accumulationFactor:acc,percentIntervalAboveFloor:cover,verdict:verdict,caveat:"Single-compartment exponential decay with instant absorption. Real exposure depends on absorption, distribution, protein binding, clearance changes, tumour penetration, and active metabolites; plasma level is not rogue-cell level."};
  out.textContent="Trough "+trough.toFixed(1)+"% of peak, accumulation factor "+acc.toFixed(2)+"x, effective coverage about "+cover.toFixed(1)+"% of the interval. "+verdict;
 };
 $("#pk35Export").onclick=function(){if(!lastP){$("#pk35Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-pk-coverage-check.json",JSON.stringify(lastP,null,2));};
}
/* 3 Biopsy miss in Evidence */
var b35f=[["biopsy35Frac","Rogue subclone share of tumour %",10],["biopsy35Cores","Biopsy cores sampled",3]];
if(block("evidence","biopsy35","<h3>Biopsy-miss checker — one core is not the tumour</h3>"+
 '<p class="note">If a resistant subclone occupies only a share of the tumour, each core can miss it entirely. A negative biopsy bounds the subclone share; it does not prove absence.</p>'+
 fields(b35f)+'<p><button class="btn gold" id="biopsy35Run" type="button">Check biopsy miss</button> <button class="btn ghost" id="biopsy35Export" type="button">Export biopsy check</button></p><div id="biopsy35Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#biopsy35Run").onclick=function(){
  var frac=num("#biopsy35Frac"),cores=num("#biopsy35Cores"),out=$("#biopsy35Out");
  if(![frac,cores].every(isFinite)||frac<=0||frac>100||cores<1||Math.floor(cores)!==cores){out.textContent="Enter a subclone share above 0 and at most 100%, and a whole number of cores at least 1.";lastB=null;return;}
  var f=frac/100,miss=100*Math.pow(1-f,cores),detect=100-miss;
  var needed=f>=1?1:Math.ceil(Math.log(0.05)/Math.log(1-f));
  var verdict=miss>20?"BIOPSY MISS WARNING: "+cores+" core(s) miss a "+frac+"% subclone "+miss.toFixed(1)+"% of the time; about "+needed+" independent cores would be needed for 95% detection. Treat a negative result as a bound, and pair tissue with blood observability.":"Miss probability is modest in this independent-core model; spatially clustered subclones still make nearby cores far from independent.";
  lastB={kind:"biopsy-miss-check",at:new Date().toISOString(),subcloneSharePercent:frac,cores:cores,missPercent:miss,detectionPercent:detect,coresFor95PercentDetection:needed,verdict:verdict,caveat:"Assumes cores sample the tumour independently and uniformly and detection is certain when a core hits the subclone. Real subclones are spatially clustered, cores target visible lesions, and assay sensitivity within a core is below 100%, so true miss rates are higher."};
  out.textContent="Detection chance "+detect.toFixed(1)+"%, miss chance "+miss.toFixed(1)+"% with "+cores+" core(s); cores needed for 95% detection: "+needed+". "+verdict;
 };
 $("#biopsy35Export").onclick=function(){if(!lastB){$("#biopsy35Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-biopsy-miss-check.json",JSON.stringify(lastB,null,2));};
}
})();
