"use strict";
/* Loop 33: LOH B-allele, grey-zone diagnostics, delivery rounds. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 LOH BAF in Evidence */
var l33f=[["loh33Purity","Tumour purity %",60],["loh33Baf","Observed B-allele frequency % (minor allele)",29]];
if(block("evidence","loh33","<h3>Loss-of-heterozygosity checker — B-allele drift is not proof the page is gone</h3>"+
 '<p class="note">A heterozygous marker starts at 50% B-allele frequency. Purity dilutes the drift: deletion, copy-neutral LOH, and retained heterozygosity predict different BAFs at the same purity.</p>'+
 fields(l33f)+'<p><button class="btn gold" id="loh33Run" type="button">Check LOH models</button> <button class="btn ghost" id="loh33Export" type="button">Export LOH check</button></p><div id="loh33Out" aria-live="polite"></div>')){
 var lastL=null;
 $("#loh33Run").onclick=function(){
  var pur=num("#loh33Purity"),baf=num("#loh33Baf"),out=$("#loh33Out");
  if(![pur,baf].every(isFinite)||pur<=0||pur>100||baf<0||baf>50){out.textContent="Enter purity above 0 and at most 100%, and minor-allele BAF between 0 and 50%.";lastL=null;return;}
  var p=pur/100,del=100*(1-p)/(2-p),cnloh=100*(1-p)/2,ret=50;
  var models=[["deletion LOH (one copy left)",del],["copy-neutral LOH (two copies of one parent)",cnloh],["retained heterozygosity",ret]];
  models.sort(function(a,b){return Math.abs(a[1]-baf)-Math.abs(b[1]-baf);});
  var spread=ret-cnloh;
  var verdict=spread<10?"LOW-PURITY WARNING: at "+pur+"% purity the three models span only "+spread.toFixed(1)+" BAF points, inside typical assay noise. LOH cannot be called or excluded here; enrich tumour cells or use deeper allele-specific data.":
   "Closest model is "+models[0][0]+" (predicted "+models[0][1].toFixed(1)+"%), but BAF alone cannot separate subclonal LOH from lower purity. Pair with total copy number before claiming the second copy is gone in every rogue cell.";
  lastL={kind:"loh-baf-check",at:new Date().toISOString(),purityPercent:pur,observedMinorBafPercent:baf,predictedDeletionBafPercent:del,predictedCopyNeutralLohBafPercent:cnloh,predictedRetainedBafPercent:ret,closestModel:models[0][0],verdict:verdict,caveat:"Assumes one heterozygous marker, diploid good cells, uniform purity, no amplification of the retained allele. Germline copy variants, mapping bias, and subclonality shift BAF; biallelic inactivation needs allele-specific copy number plus the variant itself."};
  out.textContent="At "+pur+"% purity: deletion predicts BAF "+del.toFixed(1)+"%, copy-neutral LOH "+cnloh.toFixed(1)+"%, retained "+ret.toFixed(1)+"%. Observed "+baf+"%. "+verdict;
 };
 $("#loh33Export").onclick=function(){if(!lastL){$("#loh33Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-loh-check.json",JSON.stringify(lastL,null,2));};
}
/* 2 Grey-zone diagnostics */
var g33f=[["grey33DPos","Diseased: positive",80],["grey33DGrey","Diseased: grey/indeterminate",15],["grey33DNeg","Diseased: negative",5],["grey33NPos","Not diseased: positive",50],["grey33NGrey","Not diseased: grey/indeterminate",100],["grey33NNeg","Not diseased: negative",850]];
if(block("diagnostics","grey33","<h3>Grey-zone checker — excluding indeterminates flatters the test</h3>"+
 '<p class="note">Research only. Sensitivity/specificity after deleting grey results describe a test nobody receives. Count grey as not-positive and not-negative, and report the conclusive yield.</p>'+
 fields(g33f)+'<p><button class="btn gold" id="grey33Run" type="button">Check grey zone</button> <button class="btn ghost" id="grey33Export" type="button">Export grey-zone check</button></p><div id="grey33Out" aria-live="polite"></div>')){
 var lastG=null;
 $("#grey33Run").onclick=function(){
  var v=["#grey33DPos","#grey33DGrey","#grey33DNeg","#grey33NPos","#grey33NGrey","#grey33NNeg"].map(num),out=$("#grey33Out");
  var dTot=v[0]+v[1]+v[2],nTot=v[3]+v[4]+v[5];
  if(!v.every(function(x){return isFinite(x)&&x>=0;})||dTot<1||nTot<1||v[0]+v[2]<1||v[3]+v[5]<1){out.textContent="Enter non-negative counts with at least one conclusive result in each group.";lastG=null;return;}
  var sensEx=100*v[0]/(v[0]+v[2]),specEx=100*v[5]/(v[3]+v[5]),sensAll=100*v[0]/dTot,specAll=100*v[5]/nTot;
  var greyPct=100*(v[1]+v[4])/(dTot+nTot),yieldPct=100*(dTot-v[1]+nTot-v[4])/(dTot+nTot);
  var verdict=greyPct>=10?"GREY-ZONE WARNING: "+greyPct.toFixed(1)+"% of all results are indeterminate, so headline sensitivity "+sensEx.toFixed(1)+"% / specificity "+specEx.toFixed(1)+"% (grey excluded) overstate the delivered "+sensAll.toFixed(1)+"% / "+specAll.toFixed(1)+"%. Pre-specify the grey pathway (repeat, reflex test, watch) and cost it.":
   "Grey fraction is modest, but still report intention-to-diagnose figures and what happens to grey patients; excluded-grey accuracy alone is not a screening claim.";
  lastG={kind:"grey-zone-check",at:new Date().toISOString(),counts:{diseasedPositive:v[0],diseasedGrey:v[1],diseasedNegative:v[2],notDiseasedPositive:v[3],notDiseasedGrey:v[4],notDiseasedNegative:v[5]},sensitivityGreyExcludedPercent:sensEx,specificityGreyExcludedPercent:specEx,sensitivityIntentionToDiagnosePercent:sensAll,specificityIntentionToDiagnosePercent:specAll,greyPercent:greyPct,conclusiveYieldPercent:yieldPct,verdict:verdict,caveat:"Intention-to-diagnose counts grey as failure to rule in and failure to rule out. Real pathways repeat or reflex grey results, which changes accuracy, cost, delay, and anxiety; prevalence in the target population still sets PPV."};
  out.textContent="Grey excluded: sensitivity "+sensEx.toFixed(1)+"%, specificity "+specEx.toFixed(1)+"%. Intention-to-diagnose: "+sensAll.toFixed(1)+"% / "+specAll.toFixed(1)+"%. Grey "+greyPct.toFixed(1)+"%, conclusive yield "+yieldPct.toFixed(1)+"%. "+verdict;
 };
 $("#grey33Export").onclick=function(){if(!lastG){$("#grey33Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-grey-zone-check.json",JSON.stringify(lastG,null,2));};
}
/* 3 Delivery rounds in Simulator */
var d33f=[["del33Cells","Rogue cells at start",1000000000],["del33Cover","Reached per round %",90],["del33Rounds","Rounds",3],["del33Sanc","Sanctuary never reached %",1]];
if(block("simulator","del33","<h3>Delivery-rounds checker — repeat doses cannot fix a sanctuary</h3>"+
 '<p class="note">Synthetic teaching model. Independent rounds multiply the reachable remainder down, but cells in a never-reached sanctuary set a floor no number of rounds crosses.</p>'+
 fields(d33f)+'<p><button class="btn gold" id="del33Run" type="button">Check delivery rounds</button> <button class="btn ghost" id="del33Export" type="button">Export delivery check</button></p><div id="del33Out" aria-live="polite"></div>')){
 var lastD=null;
 $("#del33Run").onclick=function(){
  var cells=num("#del33Cells"),cover=num("#del33Cover"),rounds=num("#del33Rounds"),sanc=num("#del33Sanc"),out=$("#del33Out");
  if(![cells,cover,rounds,sanc].every(isFinite)||cells<1||cover<0||cover>100||rounds<0||rounds>100||sanc<0||sanc>100){out.textContent="Enter at least 1 rogue cell, coverage and sanctuary between 0 and 100%, and 0-100 rounds.";lastD=null;return;}
  var floor=cells*sanc/100,reachable=cells-floor,residReachable=reachable*Math.pow(1-cover/100,rounds),resid=floor+residReachable;
  var verdict=floor>0&&floor>=residReachable?"SANCTUARY WARNING: the never-reached floor ("+Math.round(floor).toLocaleString("en-US")+" cells) already exceeds the reachable remainder, so more rounds of the same packet barely move the total. Change the route, packet, or neighbourhood first; then repeat.":
   "Reachable remainder still dominates, so extra rounds help on paper — if misses are truly independent. Correlated misses (same vessels, same stroma) break the multiplication.";
  lastD={kind:"delivery-rounds-check",at:new Date().toISOString(),rogueCells:cells,coveragePerRoundPercent:cover,rounds:rounds,sanctuaryPercent:sanc,sanctuaryFloorCells:floor,residualReachableCells:residReachable,residualTotalCells:resid,verdict:verdict,caveat:"Synthetic independent-miss model with no regrowth, resistance selection, or packet decay between rounds. Real delivery misses are spatially correlated and surviving cells divide; residual counts are arithmetic, not a cure forecast."};
  out.textContent="After "+rounds+" rounds at "+cover+"% coverage: residual about "+Math.round(resid).toLocaleString("en-US")+" rogue cells (sanctuary floor "+Math.round(floor).toLocaleString("en-US")+"). "+verdict;
 };
 $("#del33Export").onclick=function(){if(!lastD){$("#del33Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-delivery-rounds-check.json",JSON.stringify(lastD,null,2));};
}
})();
