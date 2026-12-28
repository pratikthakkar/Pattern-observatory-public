"use strict";
/* Loop 46: PD-L1 CPS/TPS, receptor occupancy, stem-cell drift. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 PD-L1 CPS/TPS checker in Evidence */
var p46f=[["pdl46Tumour","PD-L1-positive tumour cells",30],["pdl46Immune","PD-L1-positive immune cells",20],["pdl46Viable","Viable tumour cells counted",100]];
if(block("evidence","pdl46","<h3>PD-L1 CPS/TPS checker — same stain, two denominators</h3>"+
 '<p class="note">TPS counts only positive tumour cells over viable tumour cells. CPS adds positive immune cells to the numerator but keeps the tumour-only denominator, so CPS can climb far above the rogue-cell share — audit which score a claim actually used.</p>'+
 fields(p46f)+'<p><button class="btn gold" id="pdl46Run" type="button">Check PD-L1 scores</button> <button class="btn ghost" id="pdl46Export" type="button">Export score check</button></p><div id="pdl46Out" aria-live="polite"></div>')){
 var lastP=null;
 $("#pdl46Run").onclick=function(){
  var t=num("#pdl46Tumour"),im=num("#pdl46Immune"),v=num("#pdl46Viable"),out=$("#pdl46Out");
  if(![t,im,v].every(isFinite)||t<0||im<0||v<=0||t>v){out.textContent="Enter non-negative positive counts, viable tumour cells above 0, and positive tumour cells no more than viable tumour cells.";lastP=null;return;}
  var tps=t/v*100,cps=Math.min(100,(t+im)/v*100),gap=cps-tps;
  var verdict=gap>=10?"CPS-TPS GAP WARNING: immune cells lift the combined score well above the rogue-cell share in this count — a CPS headline must not be read as the fraction of rogue cells wearing the badge.":"CPS and TPS roughly agree in this count, so the combined score is not being carried by immune cells — still name which score any threshold refers to.";
  lastP={kind:"pdl1-cps-tps-check",at:new Date().toISOString(),positiveTumourCells:t,positiveImmuneCells:im,viableTumourCells:v,tpsPercent:tps,cps:cps,gapPoints:gap,verdict:verdict,caveat:"Counting-rule audit only. Real PD-L1 scoring depends on assay, antibody clone, indication-specific cutoffs, staining pattern, heterogeneity and pathologist judgement; CPS is capped at 100. Research audit only, no treatment advice."};
  out.textContent="TPS "+tps.toFixed(1)+"%, CPS "+cps.toFixed(1)+", gap "+gap.toFixed(1)+" points. "+verdict;
 };
 $("#pdl46Export").onclick=function(){if(!lastP){$("#pdl46Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-pdl1-score-check.json",JSON.stringify(lastP,null,2));};
}
/* 2 Receptor-occupancy checker in Simulator */
var o46f=[["occ46Peak","Peak free concentration nM",90],["occ46Trough","Trough free concentration nM",2],["occ46Kd","Dissociation constant Kd nM",10],["occ46Target","Target occupancy %",80]];
if(block("simulator","occ46","<h3>Receptor-occupancy checker — the trough is when locks reopen</h3>"+
 '<p class="note">Synthetic model: occupancy follows concentration over concentration plus Kd. A packet can saturate its target at peak yet leave most locks open before the next dose — audit the trough, not the headline peak.</p>'+
 fields(o46f)+'<p><button class="btn gold" id="occ46Run" type="button">Check occupancy</button> <button class="btn ghost" id="occ46Export" type="button">Export occupancy check</button></p><div id="occ46Out" aria-live="polite"></div>')){
 var lastO=null;
 $("#occ46Run").onclick=function(){
  var peak=num("#occ46Peak"),trough=num("#occ46Trough"),kd=num("#occ46Kd"),target=num("#occ46Target"),out=$("#occ46Out");
  if(![peak,trough,kd,target].every(isFinite)||peak<0||trough<0||kd<=0||target<=0||target>=100){out.textContent="Enter non-negative concentrations, Kd above 0, and target occupancy between 0 and 100%.";lastO=null;return;}
  var peakOcc=peak/(peak+kd)*100,troughOcc=trough/(trough+kd)*100,needed=kd*(target/100)/(1-target/100);
  var verdict=troughOcc<target?"OCCUPANCY GAP WARNING: trough occupancy falls below target in this model, so rogue cells get a daily window with most locks open — peak saturation does not prove round-the-clock coverage.":"Trough occupancy holds at or above target in this model, so coverage does not collapse between doses — free concentration in tissue, not plasma, is still the number that matters.";
  lastO={kind:"receptor-occupancy-check",at:new Date().toISOString(),peakConcentrationNm:peak,troughConcentrationNm:trough,kdNm:kd,targetOccupancyPercent:target,peakOccupancyPercent:peakOcc,troughOccupancyPercent:troughOcc,concentrationNeededNm:needed,verdict:verdict,caveat:"Synthetic equilibrium model using free concentration. Real occupancy depends on tissue penetration, target turnover, internalisation, protein binding and whether occupancy even predicts effect. Research model only."};
  out.textContent="Peak occupancy "+peakOcc.toFixed(1)+"%, trough occupancy "+troughOcc.toFixed(1)+"%, concentration needed for target "+needed.toFixed(1)+" nM. "+verdict;
 };
 $("#occ46Export").onclick=function(){if(!lastO){$("#occ46Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-receptor-occupancy-check.json",JSON.stringify(lastO,null,2));};
}
/* 3 Stem-cell drift checker in Ageing */
var d46f=[["drift46Pool","Stem-cell pool size",100],["drift46Share","Mutant clone share %",10],["drift46Gens","Generations of drift",100]];
if(block("ageing","drift46","<h3>Stem-cell drift checker — neutral clones can win by lottery</h3>"+
 '<p class="note">Teaching model, no dataset claimed: in a small stem-cell pool, random replacement alone lets a neutral mutant clone wander, shrink or fix. Ageing tissue can therefore become dominated by a clone that never had a growth advantage.</p>'+
 fields(d46f)+'<p><button class="btn gold" id="drift46Run" type="button">Check clone drift</button> <button class="btn ghost" id="drift46Export" type="button">Export drift check</button></p><div id="drift46Out" aria-live="polite"></div>')){
 var lastD=null;
 $("#drift46Run").onclick=function(){
  var pool=num("#drift46Pool"),share=num("#drift46Share"),gens=num("#drift46Gens"),out=$("#drift46Out");
  if(![pool,share,gens].every(isFinite)||pool<2||share<=0||share>=100||gens<0){out.textContent="Enter a stem-cell pool of at least 2, mutant share between 0 and 100%, and generations at least 0.";lastD=null;return;}
  var p=share/100,perGen=Math.sqrt(p*(1-p)/pool)*100,after=Math.sqrt(p*(1-p)*(1-Math.pow(1-1/pool,gens)))*100;
  var verdict=after>=10?"DRIFT WARNING: neutral wandering alone moves this clone share by double-digit points over the stated generations in this model — dominance in old tissue does not by itself prove the clone was fitter.":"Drift stays modest in this model because the pool is large or time is short — a big share change here would need selection, a bottleneck, or many more generations.";
  lastD={kind:"stem-cell-drift-check",at:new Date().toISOString(),stemCellPool:pool,mutantSharePercent:share,generations:gens,neutralFixationProbabilityPercent:share,perGenerationSdPoints:perGen,driftSdAfterGenerationsPoints:after,verdict:verdict,caveat:"Teaching Moran-style neutral model, no ageing dataset claimed. Real stem-cell pools have niche structure, selection, asymmetric division and overlapping generations; fixation probability equals starting share only under neutrality. Research model only."};
  out.textContent="Neutral fixation probability "+share.toFixed(1)+"%, drift SD "+perGen.toFixed(1)+" points per generation, about "+after.toFixed(1)+" points after "+gens.toFixed(0)+" generations. "+verdict;
 };
 $("#drift46Export").onclick=function(){if(!lastD){$("#drift46Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-stem-cell-drift-check.json",JSON.stringify(lastD,null,2));};
}
})();
