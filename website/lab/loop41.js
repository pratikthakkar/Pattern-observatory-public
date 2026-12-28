"use strict";
/* Loop 41: spatial immune exclusion, BED fractionation, telomere attrition. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Spatial immune exclusion in Evidence */
var s41f=[["spat41Pairs","Neighbour pairs counted",1000],["spat41Rogue","Rogue-cell share %",10],["spat41Immune","Immune-cell share %",20],["spat41Obs","Observed rogue-immune pairs",10]];
if(block("evidence","spat41","<h3>Spatial immune-exclusion checker — police outside the wall</h3>"+
 '<p class="note">Counting immune cells in a tumour is not enough: are they next to rogue cells, or kept outside the wall? Compare observed rogue-immune neighbour pairs with the count expected if cell types mixed at random.</p>'+
 fields(s41f)+'<p><button class="btn gold" id="spat41Run" type="button">Check immune exclusion</button> <button class="btn ghost" id="spat41Export" type="button">Export exclusion check</button></p><div id="spat41Out" aria-live="polite"></div>')){
 var lastS=null;
 $("#spat41Run").onclick=function(){
  var pairs=num("#spat41Pairs"),rog=num("#spat41Rogue"),imm=num("#spat41Immune"),obs=num("#spat41Obs"),out=$("#spat41Out");
  if(![pairs,rog,imm,obs].every(isFinite)||pairs<1||Math.floor(pairs)!==pairs||rog<=0||imm<=0||rog+imm>100||obs<0||obs>pairs){out.textContent="Enter whole neighbour pairs at least 1, rogue and immune shares above 0 summing to at most 100%, and observed pairs between 0 and total pairs.";lastS=null;return;}
  var exp=pairs*2*(rog/100)*(imm/100),ratio=exp>0?obs/exp:0;
  var verdict=ratio<0.5?"IMMUNE EXCLUSION WARNING: rogue-immune neighbours are far rarer than random mixing predicts. The police may be present but kept outside the wall, so an audit signal or T-cell therapy must cross the neighbourhood barrier, not just exist.":(ratio>1.5?"Rogue-immune neighbours are enriched above random mixing in this model, consistent with immune infiltration or attraction — check whether those police are exhausted or calmed before celebrating.":"Rogue-immune neighbours are close to random mixing in this model, so exclusion alone does not explain immune failure here.");
  lastS={kind:"spatial-immune-exclusion-check",at:new Date().toISOString(),neighbourPairs:pairs,rogueSharePercent:rog,immuneSharePercent:imm,observedRogueImmunePairs:obs,expectedRandomPairs:exp,observedToExpectedRatio:ratio,verdict:verdict,caveat:"Random-mixing expectation assumes well-mixed tissue and accurate cell typing. Real tissue has vessels, stroma, necrosis and sectioning artefacts; pair definition and distance cutoff can manufacture or erase apparent exclusion."};
  out.textContent="Observed "+obs.toFixed(0)+" rogue-immune pairs vs "+exp.toFixed(1)+" expected under random mixing; ratio "+ratio.toFixed(2)+". "+verdict;
 };
 $("#spat41Export").onclick=function(){if(!lastS){$("#spat41Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-spatial-immune-exclusion-check.json",JSON.stringify(lastS,null,2));};
}
/* 2 BED fractionation in Experiment */
var b41f=[["bed41Fx","Fractions",30],["bed41Dose","Dose per fraction (Gy)",2],["bed41Ab","Alpha/beta ratio (Gy)",10],["bed41Ref","Reference EQD2 (Gy)",60]];
if(block("experiment","bed41","<h3>BED fractionation checker — same total dose, different punch</h3>"+
 '<p class="note">Research-only arithmetic, no treatment advice: splitting radiation into fractions changes biological effect. Biologically effective dose (BED) and EQD2 let schedules with different fraction sizes be compared on one scale.</p>'+
 fields(b41f)+'<p><button class="btn gold" id="bed41Run" type="button">Check fractionation</button> <button class="btn ghost" id="bed41Export" type="button">Export fractionation check</button></p><div id="bed41Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#bed41Run").onclick=function(){
  var fx=num("#bed41Fx"),dose=num("#bed41Dose"),ab=num("#bed41Ab"),ref=num("#bed41Ref"),out=$("#bed41Out");
  if(![fx,dose,ab,ref].every(isFinite)||fx<1||Math.floor(fx)!==fx||dose<=0||ab<=0||ref<=0){out.textContent="Enter whole fractions at least 1, dose per fraction above 0 Gy, alpha/beta ratio above 0, and reference EQD2 above 0 Gy.";lastB=null;return;}
  var total=fx*dose,bed=total*(1+dose/ab),eqd2=bed/(1+2/ab),gap=(eqd2-ref)/ref*100;
  var verdict=Math.abs(gap)<=5?"EQD2 matches the reference schedule in this model, so the two schedules carry similar modelled punch despite different fraction sizes.":(gap<0?"FRACTIONATION GAP WARNING: EQD2 falls well below the reference in this model. Comparing total dose alone would overstate this schedule; fraction size changed the punch.":"EQD2 exceeds the reference in this model; check late-responding good tissue with a low alpha/beta before calling the extra punch free.");
  lastB={kind:"bed-fractionation-check",at:new Date().toISOString(),fractions:fx,dosePerFractionGy:dose,alphaBetaGy:ab,referenceEqd2Gy:ref,totalDoseGy:total,bedGy:bed,eqd2Gy:eqd2,gapPercentVsReference:gap,verdict:verdict,caveat:"Research-only linear-quadratic arithmetic, no treatment advice. BED ignores overall treatment time, repopulation, incomplete repair, dose heterogeneity and patient-specific factors; alpha/beta values are uncertain and tissue-specific."};
  out.textContent="Total dose "+total.toFixed(1)+" Gy; BED "+bed.toFixed(1)+" Gy, EQD2 "+eqd2.toFixed(1)+" Gy vs reference "+ref.toFixed(1)+" Gy ("+(gap>=0?"+":"")+gap.toFixed(1)+"% gap). "+verdict;
 };
 $("#bed41Export").onclick=function(){if(!lastB){$("#bed41Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-bed-fractionation-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Telomere attrition in Ageing */
var t41f=[["telo41Start","Current telomere length (bp)",6500],["telo41Loss","Loss per year (bp)",100],["telo41Crit","Critical length (bp)",4000]];
if(block("ageing","telo41","<h3>Telomere-attrition checker — the fuse on the stamp</h3>"+
 '<p class="note">Teaching model, no dataset claimed: telomeres are protective caps that shorten as stem-cell stamps divide. Years of fuse left is the gap to a critical length divided by yearly loss.</p>'+
 fields(t41f)+'<p><button class="btn gold" id="telo41Run" type="button">Check telomere fuse</button> <button class="btn ghost" id="telo41Export" type="button">Export telomere check</button></p><div id="telo41Out" aria-live="polite"></div>')){
 var lastT=null;
 $("#telo41Run").onclick=function(){
  var start=num("#telo41Start"),loss=num("#telo41Loss"),crit=num("#telo41Crit"),out=$("#telo41Out");
  if(![start,loss,crit].every(isFinite)||start<=0||loss<=0||crit<0||crit>=start){out.textContent="Enter current telomere length above 0 bp, yearly loss above 0 bp, and critical length at least 0 and below current length.";lastT=null;return;}
  var years=(start-crit)/loss;
  var verdict=years<30?"TELOMERE FUSE WARNING: under three decades of fuse remain in this teaching model. The stamp may slow or senesce before the tissue stops needing new cells — but lengthening the fuse can also help rogue families copy forever.":(years>=60?"A long fuse remains in this teaching model, so telomere attrition alone is unlikely to be the first ageing bottleneck for this stamp.":"Fuse length is intermediate in this teaching model; division rate and the shortest telomeres, not the average, decide when the stamp fails.");
  lastT={kind:"telomere-attrition-check",at:new Date().toISOString(),currentLengthBp:start,lossPerYearBp:loss,criticalLengthBp:crit,yearsToCritical:years,verdict:verdict,caveat:"Teaching model only, no dataset claimed. Average telomere length hides the shortest telomeres that trigger senescence, loss rates vary by tissue and inflammation, and telomerase can extend the fuse in stem and rogue cells alike."};
  out.textContent="Fuse left "+(start-crit).toFixed(0)+" bp; at "+loss.toFixed(0)+" bp/year that is "+years.toFixed(1)+" years to critical length. "+verdict;
 };
 $("#telo41Export").onclick=function(){if(!lastT){$("#telo41Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-telomere-attrition-check.json",JSON.stringify(lastT,null,2));};
}
})();
