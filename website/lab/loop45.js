"use strict";
/* Loop 45: whole-genome doubling, epitope escape, polygenic-risk transport. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Whole-genome doubling checker in Evidence */
var w45f=[["wgd45Ploidy","Average rogue-cell ploidy (copies)",3.6],["wgd45Major","Genome share with major-allele copies at least 2 %",55],["wgd45Purity","Tumour purity %",60]];
if(block("evidence","wgd45","<h3>Whole-genome doubling checker — the whole book copied twice</h3>"+
 '<p class="note">Sometimes a rogue cell copies its entire instruction book, then loses pages from the doubled set. A common audit signal: most of the genome carries at least two copies of the major allele, at ploidy well above two.</p>'+
 fields(w45f)+'<p><button class="btn gold" id="wgd45Run" type="button">Check genome doubling</button> <button class="btn ghost" id="wgd45Export" type="button">Export doubling check</button></p><div id="wgd45Out" aria-live="polite"></div>')){
 var lastW=null;
 $("#wgd45Run").onclick=function(){
  var pl=num("#wgd45Ploidy"),maj=num("#wgd45Major"),pur=num("#wgd45Purity"),out=$("#wgd45Out");
  if(![pl,maj,pur].every(isFinite)||pl<=0||maj<0||maj>100||pur<=0||pur>100){out.textContent="Enter ploidy above 0, major-allele genome share between 0 and 100%, and tumour purity between 0 and 100%.";lastW=null;return;}
  var signal=maj>50&&pl>2.5;
  var verdict=pur<20?"LOW-PURITY WARNING: good cells dilute the copy signal at this purity, so ploidy and major-allele share can both be dragged toward diploid — doubling can hide in a diluted sample.":(signal?"WGD SIGNAL: most of the genome carries at least two major-allele copies at high ploidy in this model — copy-number calls must be read against a doubled baseline, or gains and losses will be mislabelled.":(maj>50?"Major-allele share is high but ploidy is not, in this model — allele-specific gains can mimic doubling; the two signals must agree before claiming the whole book was copied.":"No doubling signal in this model: the genome still reads against a near-diploid baseline, so single-copy losses mean what they appear to mean."));
  lastW={kind:"whole-genome-doubling-check",at:new Date().toISOString(),ploidy:pl,majorAlleleAtLeast2SharePercent:maj,purityPercent:pur,wgdSignal:signal,verdict:verdict,caveat:"Simplified two-signal rule. Real whole-genome doubling inference needs allele-specific copy-number modelling, purity/ploidy degeneracy checks and subclonal structure; a doubled genome that later lost many copies can fall below both bars. Research audit only."};
  out.textContent="Ploidy "+pl.toFixed(1)+", major-allele copies at least 2 across "+maj.toFixed(1)+"% of the genome, purity "+pur.toFixed(1)+"%. "+verdict;
 };
 $("#wgd45Export").onclick=function(){if(!lastW){$("#wgd45Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-genome-doubling-check.json",JSON.stringify(lastW,null,2));};
}
/* 2 Epitope escape checker in Simulator */
var e45f=[["epi45Cells","Rogue cells before treatment",1000000000],["epi45Prob","Escape probability per badge per cell (e.g. 0.000001)",0.000001],["epi45Badges","Independent badges targeted",1]];
if(block("simulator","epi45","<h3>Epitope escape checker — one badge is one lock to pick</h3>"+
 '<p class="note">Synthetic model: if a therapy reads one strange badge, any rogue cell that already lost that badge walks free. Targeting several independent badges forces a cell to pick every lock at once — the escape chances multiply down.</p>'+
 fields(e45f)+'<p><button class="btn gold" id="epi45Run" type="button">Check escape cells</button> <button class="btn ghost" id="epi45Export" type="button">Export escape check</button></p><div id="epi45Out" aria-live="polite"></div>')){
 var lastE=null;
 $("#epi45Run").onclick=function(){
  var cells=num("#epi45Cells"),p=num("#epi45Prob"),k=num("#epi45Badges"),out=$("#epi45Out");
  if(![cells,p,k].every(isFinite)||cells<=0||p<=0||p>=1||k<1||Math.floor(k)!==k){out.textContent="Enter rogue cells above 0, escape probability between 0 and 1, and a whole number of badges at least 1.";lastE=null;return;}
  var perCell=Math.pow(p,k),expected=cells*perCell,probAny=1-Math.exp(-expected);
  var verdict=expected>=1?"ESCAPE WARNING: at least one badge-free rogue cell is expected to already exist in this model — a single-badge audit can clear the visible family and still leave the seed of relapse.":(expected>=0.01?"Escape is unlikely but not negligible in this model: across many patients, some families will already carry a badge-free cell — observability must keep watching after clearance.":"Pre-existing escape is rare in this model because every independent badge multiplies the difficulty — but badges are rarely truly independent, and new mutations during treatment are not counted here.");
  lastE={kind:"epitope-escape-check",at:new Date().toISOString(),rogueCells:cells,escapeProbabilityPerBadge:p,badgesTargeted:k,escapeProbabilityPerCell:perCell,expectedEscapeCells:expected,probabilityAtLeastOneEscape:probAny,verdict:verdict,caveat:"Synthetic independence model with pre-existing escape only. Real badge loss is correlated through HLA loss, antigen-processing defects and lineage switching, and escape can also arise during treatment. Research model only."};
  out.textContent="Expected badge-free escape cells "+expected.toExponential(2)+", chance at least one exists "+(probAny*100).toFixed(1)+"%. "+verdict;
 };
 $("#epi45Export").onclick=function(){if(!lastE){$("#epi45Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-epitope-escape-check.json",JSON.stringify(lastE,null,2));};
}
/* 3 Polygenic-risk transport checker in Paper */
var p45f=[["prs45Discovery","Variance explained in discovery population %",10],["prs45Target","Variance explained in target population %",4],["prs45Slope","Calibration slope in target population",0.6]];
if(block("paper","prs45","<h3>Polygenic-risk transport checker — a score can lose its accent</h3>"+
 '<p class="note">A risk score trained in one population reads spelling patterns whose frequencies and linkage differ elsewhere. Audit transport honestly: how much variance survives the move, and does the calibration slope still mean what it claims?</p>'+
 fields(p45f)+'<p><button class="btn gold" id="prs45Run" type="button">Check score transport</button> <button class="btn ghost" id="prs45Export" type="button">Export transport check</button></p><div id="prs45Out" aria-live="polite"></div>')){
 var lastP=null;
 $("#prs45Run").onclick=function(){
  var d=num("#prs45Discovery"),t=num("#prs45Target"),s=num("#prs45Slope"),out=$("#prs45Out");
  if(![d,t,s].every(isFinite)||d<=0||d>100||t<0||t>100||s<=0){out.textContent="Enter discovery variance explained between 0 and 100%, target variance between 0 and 100%, and calibration slope above 0.";lastP=null;return;}
  var ratio=t/d;
  var verdict=(ratio<0.7||s<0.8||s>1.25)?"TRANSPORT WARNING: the score loses substantial signal or calibration in the target population in this model — quoting discovery performance there overstates what the audit question can actually see.":"Transport looks preserved in this model: most variance survives and calibration stays near one — still report target-population performance, not the discovery headline.";
  lastP={kind:"polygenic-risk-transport-check",at:new Date().toISOString(),discoveryVariancePercent:d,targetVariancePercent:t,calibrationSlope:s,transportRatio:ratio,verdict:verdict,caveat:"Summary-statistic audit only. Real transport depends on ancestry-specific allele frequencies, linkage disequilibrium, phenotype definition, environment and sample size; variance explained is not clinical utility. Research audit only."};
  out.textContent="Transport ratio "+ratio.toFixed(2)+" ("+t.toFixed(1)+"% vs "+d.toFixed(1)+"% variance explained), calibration slope "+s.toFixed(2)+". "+verdict;
 };
 $("#prs45Export").onclick=function(){if(!lastP){$("#prs45Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-prs-transport-check.json",JSON.stringify(lastP,null,2));};
}
})();
