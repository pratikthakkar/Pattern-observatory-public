"use strict";
/* Loop 14: Bayes odds updater, cluster design effect, heterogeneity I2.
   Local only, transparent maths, research only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
/* 1 Bayes in Diagnostics */
var dh=document.getElementById("diagnostics");
if(dh&&!document.getElementById("bayes14")){
 var d=document.createElement("div");d.id="bayes14";d.className="expand-block";dh.appendChild(d);
 d.innerHTML="<h3>Bayes odds updater — what does this result do to the probability?</h3>"+
 '<p class="note">Posterior odds = prior odds x likelihood ratio (LR). Sensitivity/specificity alone do not answer the patient-level question; the prior (prevalence in THIS population) does half the work. Research only — no patient advice. LR+ = sens/(1-spec), LR- = (1-sens)/spec.</p>'+
 '<label for="by14Prior">Prior probability % (prevalence here)</label><input id="by14Prior" type="number" min="0.01" max="99.99" step="0.5" value="10">'+
 '<label for="by14LR">Likelihood ratio for this result</label><input id="by14LR" type="number" min="0.001" step="0.5" value="9">'+
 '<p><button class="btn gold" id="by14Run" type="button">Update probability</button> <button class="btn ghost" id="by14Export" type="button">Export Bayes check</button></p><div id="by14Out" aria-live="polite"></div>';
 var lastB=null;
 $("#by14Run").onclick=function(){
  var p=Number($("#by14Prior").value)/100,lr=Number($("#by14LR").value),out=$("#by14Out");
  if(!(p>0&&p<1)||!(lr>0)){out.textContent="Enter a prior between 0 and 100% (not 0 or 100) and a likelihood ratio above 0.";lastB=null;return;}
  var odds=p/(1-p)*lr,post=odds/(1+odds);
  function need(t){return (t/(1-t))/(p/(1-p));}
  lastB={kind:"bayes-odds-check",at:new Date().toISOString(),priorPct:100*p,likelihoodRatio:lr,posteriorPct:100*post,lrNeededFor50Pct:need(.5),lrNeededFor90Pct:need(.9),caveat:"LR must come from a population and assay version like yours; spectrum bias and prevalence shift break transport. A posterior is not a diagnosis."};
  out.textContent="Prior "+(100*p).toFixed(1)+"% with LR "+lr+" -> posterior "+(100*post).toFixed(1)+"% (about "+Math.round(1000*post)+" of 1000 such patients). To reach 50% from this prior needs LR "+need(.5).toFixed(1)+"; to reach 90% needs LR "+need(.9).toFixed(1)+". Same test, different prior, different answer — quote the prior with every claim.";
 };
 $("#by14Export").onclick=function(){if(!lastB){$("#by14Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-bayes-check.json",JSON.stringify(lastB,null,2));};
}
/* 2 cluster design effect in Experiment */
var eh=document.getElementById("experiment");
if(eh&&!document.getElementById("cluster14")){
 var c=document.createElement("div");c.id="cluster14";c.className="expand-block";eh.appendChild(c);
 c.innerHTML="<h3>Cluster design effect — patients in one clinic are not independent</h3>"+
 '<p class="note">Randomising clinics/wards/schools: design effect DE = 1 + (m-1) x ICC, where m = cluster size and ICC = intracluster correlation. Inflate the individually-randomised n by DE, then round UP to whole clusters. Ignoring ICC is how cluster trials end up underpowered.</p>'+
 '<label for="cl14M">Cluster size m</label><input id="cl14M" type="number" min="2" step="1" value="20">'+
 '<label for="cl14ICC">ICC (0 to under 1)</label><input id="cl14ICC" type="number" min="0" max="0.99" step="0.01" value="0.05">'+
 '<label for="cl14N">Individual-randomisation n per group</label><input id="cl14N" type="number" min="1" step="1" value="63">'+
 '<p><button class="btn gold" id="cl14Run" type="button">Compute design effect</button> <button class="btn ghost" id="cl14Export" type="button">Export cluster plan</button></p><div id="cl14Out" aria-live="polite"></div>';
 var lastC=null;
 $("#cl14Run").onclick=function(){
  var m=Number($("#cl14M").value),icc=Number($("#cl14ICC").value),n=Number($("#cl14N").value),out=$("#cl14Out");
  if(!Number.isInteger(m)||m<2||!(icc>=0&&icc<1)||!Number.isInteger(n)||n<1){out.textContent="Enter whole cluster size at least 2, ICC from 0 to under 1, and whole n per group at least 1.";lastC=null;return;}
  var de=1+(m-1)*icc,adj=Math.ceil(n*de),clusters=Math.ceil(adj/m),total=clusters*m;
  lastC={kind:"cluster-design-plan",at:new Date().toISOString(),clusterSize:m,icc:icc,nPerGroupIndividual:n,designEffect:de,adjustedNPerGroup:adj,clustersPerGroup:clusters,recruitedPerGroup:total,caveat:"Assumes equal cluster sizes and a defensible ICC from similar settings; variable cluster sizes inflate further. Few clusters need small-sample corrections regardless of patient count."};
  out.textContent="Design effect "+de.toFixed(2)+" (m="+m+", ICC="+icc+"): n per group rises "+n+" -> "+adj+", so recruit "+clusters+" clusters per group ("+total+" patients per group). Effective independent information is only about "+Math.round(total/de)+" per group — cluster count, not patient count, is the scarce resource.";
 };
 $("#cl14Export").onclick=function(){if(!lastC){$("#cl14Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-cluster-plan.json",JSON.stringify(lastC,null,2));};
}
/* 3 heterogeneity in Evidence */
var vh=document.getElementById("evidence");
if(vh&&!document.getElementById("hetero14")){
 var h=document.createElement("div");h.id="hetero14";h.className="expand-block";vh.appendChild(h);
 h.innerHTML="<h3>Heterogeneity check — do these studies agree enough to pool?</h3>"+
 '<p class="note">One study per line as effect,standard-error (same scale). Computes fixed-effect pooled estimate, Cochran Q and I-squared = max(0,(Q-df)/Q). High I-squared means studies disagree beyond sampling noise — a single pooled number then hides the real question: why do they differ?</p>'+
 '<label for="he14Data">Studies: effect,se per line</label><textarea id="he14Data" rows="4">0.2,0.1\n0.8,0.1</textarea>'+
 '<p><button class="btn gold" id="he14Run" type="button">Check heterogeneity</button> <button class="btn ghost" id="he14Export" type="button">Export heterogeneity check</button></p><div id="he14Out" aria-live="polite"></div>';
 var lastH=null;
 $("#he14Run").onclick=function(){
  var lines=$("#he14Data").value.trim().split(/\n+/).filter(function(x){return x.trim();}),out=$("#he14Out"),rows=[];
  for(var i=0;i<lines.length;i++){var p=lines[i].split(",").map(function(x){return Number(x.trim());});
   if(p.length!==2||!isFinite(p[0])||!(p[1]>0)){out.textContent="Each line must be effect,standard-error with SE above 0 (line "+(i+1)+" failed).";lastH=null;return;}
   rows.push(p);}
  if(rows.length<2){out.textContent="Enter at least 2 studies to assess heterogeneity.";lastH=null;return;}
  var sw=0,swe=0;rows.forEach(function(r){var w=1/(r[1]*r[1]);sw+=w;swe+=w*r[0];});
  var pooled=swe/sw,se=Math.sqrt(1/sw),q=0;
  rows.forEach(function(r){q+=(r[0]-pooled)*(r[0]-pooled)/(r[1]*r[1]);});
  var df=rows.length-1,i2=q>0?Math.max(0,(q-df)/q)*100:0;
  var verdict=i2>=75?"High heterogeneity: do not headline the pooled number; investigate population, assay, dose and bias differences first.":
   i2>=50?"Substantial heterogeneity: pooled estimate needs a random-effects interval and subgroup explanation, not false precision.":
   i2>=25?"Moderate heterogeneity: pooling may be defensible with caveats and a prediction interval.":
   "Low heterogeneity on this scale; still check clinical comparability — I-squared cannot see it.";
  lastH={kind:"heterogeneity-check",at:new Date().toISOString(),studies:rows.map(function(r){return{effect:r[0],se:r[1]};}),pooledFixedEffect:pooled,pooledSE:se,cochranQ:q,df:df,iSquaredPct:i2,caveat:"Fixed-effect pooling shown for the Q calculation; with heterogeneity use random effects + prediction interval. I-squared rises with study precision and is not an absolute measure of disagreement."};
  out.textContent=rows.length+" studies: fixed-effect pooled "+pooled.toFixed(3)+" (95% CI "+(pooled-1.96*se).toFixed(3)+" to "+(pooled+1.96*se).toFixed(3)+"), Q="+q.toFixed(2)+" on df="+df+", I-squared "+i2.toFixed(1)+"%. "+verdict;
 };
 $("#he14Export").onclick=function(){if(!lastH){$("#he14Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-heterogeneity-check.json",JSON.stringify(lastH,null,2));};
}
})();
