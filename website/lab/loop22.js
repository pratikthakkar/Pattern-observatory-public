"use strict";
/* Loop 22: sequential alpha-spending, prediction optimism, healthy-user confounding. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
function phi(z){var t=1/(1+0.2316419*Math.abs(z)),d=0.3989422804014327*Math.exp(-z*z/2);
 var p=d*t*(0.319381530+t*(-0.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));
 return z>=0?1-p:p;}
function zFor(alpha){ /* two-sided critical value, Acklam inverse-normal approx */
 var p=1-alpha/2,a=[-3.969683028665376e1,2.209460984245205e2,-2.759285984469534e2,1.383577518672690e2,-3.066479806614716e1,2.506628277459239e0],
 b=[-5.447609879822406e1,1.615858368580409e2,-1.556989798598866e2,6.680131188771972e1,-1.328068155288572e1],
 c=[-7.784894002430293e-3,-3.223964580411365e-1,-2.400758277161838e0,-2.549732539343734e0,4.374664141464968e0,2.938163982698783e0],
 d=[7.784695709041462e-3,3.224671290700398e-1,2.445134137142996e0,3.754408661907416e0],pl=0.02425,q,r;
 if(p<pl){q=Math.sqrt(-2*Math.log(p));return (((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5])/((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1);}
 if(p<=1-pl){q=p-0.5;r=q*q;return (((((a[0]*r+a[1])*r+a[2])*r+a[3])*r+a[4])*r+a[5])*q/(((((b[0]*r+b[1])*r+b[2])*r+b[3])*r+b[4])*r+1);}
 q=Math.sqrt(-2*Math.log(1-p));return -(((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5])/((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1);}
/* 1 sequential alpha-spending in Experiment */
var af=[["sq22Looks","Planned looks (incl. final)",4],["sq22Info","Information fraction at this look %",50],["sq22Alpha","Overall two-sided alpha %",5]];
if(block("experiment","sequential22","<h3>Sequential-monitoring checker — peeking spends your alpha</h3>"+
 '<p class="note">Checking results repeatedly and stopping at the first p&lt;0.05 manufactures false alarms. An O&rsquo;Brien&ndash;Fleming-type Lan&ndash;DeMets spending function spends almost no alpha early, so an early claim needs far stronger evidence than the final one. Pre-specify looks and spending before unblinding.</p>'+
 fields(af)+'<p><button class="btn gold" id="sq22Run" type="button">Check alpha spending</button> <button class="btn ghost" id="sq22Export" type="button">Export sequential check</button></p><div id="sq22Out" aria-live="polite"></div>')){
 var lastS=null;
 $("#sq22Run").onclick=function(){
  var v=af.map(function(f){return num("#"+f[0]);}),out=$("#sq22Out");
  if(!v.every(isFinite)||v[0]<1||v[0]%1!==0||v[1]<=0||v[1]>100||v[2]<=0||v[2]>=100){out.textContent="Enter a whole number of looks (at least 1), an information fraction percent above 0 and at most 100, and alpha percent between 0 and 100.";lastS=null;return;}
  var t=v[1]/100,alpha=v[2]/100,z=zFor(alpha);
  var spent=t>=1?alpha:2*(1-phi(z/Math.sqrt(t)));
  var naive=1-Math.pow(1-alpha,v[0]);
  var verdict=v[0]===1?"One look only: no repeated-testing inflation, provided the single analysis was pre-specified.":
   t>=1?"Final look: the full alpha budget is spent by design; earlier peeks must already have been charged against it.":
   "At "+v[1]+"% information only "+spent.toFixed(4)+" of alpha may be spent: an interim p just under "+alpha.toFixed(2)+" is not a win, it is overspending. Keep collecting or stop only past the pre-set boundary.";
  lastS={kind:"sequential-alpha-spending-check",at:new Date().toISOString(),looks:v[0],informationFraction:t,alpha:alpha,alphaSpentByNow:spent,alphaRemaining:alpha-spent,naiveRepeatedFalseAlarmIndependent:naive,verdict:verdict,caveat:"Lan-DeMets O'Brien-Fleming-type spending shown; exact boundaries also depend on look timing/correlation and must come from validated group-sequential software. The naive figure assumes independent looks as an illustration; correlated looks inflate less but still inflate. Unplanned peeks cannot be repaired after the fact."};
  out.textContent="Alpha spent by now "+spent.toFixed(4)+" of "+alpha.toFixed(4)+" ("+(100*spent/alpha).toFixed(1)+"% of budget), remaining "+(alpha-spent).toFixed(4)+". Naive repeated testing at "+alpha.toFixed(2)+" over "+v[0]+" looks would false-alarm about "+(100*naive).toFixed(1)+"% if looks were independent. "+verdict;
 };
 $("#sq22Export").onclick=function(){if(!lastS){$("#sq22Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-sequential-alpha-spending-check.json",JSON.stringify(lastS,null,2));};
}
/* 2 prediction optimism in Diagnostics */
var pf=[["po22Events","Outcome events in development data",80],["po22Params","Candidate parameters considered",20],["po22Chi2","Model likelihood-ratio chi-square",40],["po22Auc","Apparent AUC in development data (0.5-1)",0.85]];
if(block("diagnostics","optimism22","<h3>Prediction-optimism checker — apparent AUC flatters the model</h3>"+
 '<p class="note">Research only, no patient advice. A model graded on the data that built it looks better than it is, especially with few events per candidate parameter. Van Houwelingen shrinkage (chi-square minus parameters, over chi-square) prices that optimism; external validation still decides.</p>'+
 fields(pf)+'<p><button class="btn gold" id="po22Run" type="button">Check prediction optimism</button> <button class="btn ghost" id="po22Export" type="button">Export optimism check</button></p><div id="po22Out" aria-live="polite"></div>')){
 var lastP=null;
 $("#po22Run").onclick=function(){
  var v=pf.map(function(f){return num("#"+f[0]);}),out=$("#po22Out");
  if(!v.every(isFinite)||v[0]<=0||v[1]<1||v[2]<=0||v[3]<0.5||v[3]>1){out.textContent="Enter events above 0, at least 1 candidate parameter, chi-square above 0, and apparent AUC between 0.5 and 1.";lastP=null;return;}
  var epv=v[0]/v[1],shrink=(v[2]-v[1])/v[2],adj=0.5+(v[3]-0.5)*Math.max(0,shrink);
  var verdict=shrink<=0?"Chi-square does not exceed the parameter count: shrinkage is zero or negative, so the apparent discrimination is compatible with pure overfitting. Do not report this model as predictive.":
   epv<10?"Events per parameter below the classic 10 floor: expect unstable coefficients and optimistic AUC. Penalise, pre-select fewer parameters, or get more events, then validate externally.":
   "Shrinkage is the honest discount to apply before believing the apparent AUC; calibration and external validation in the target population still decide usefulness.";
  lastP={kind:"prediction-optimism-check",at:new Date().toISOString(),events:v[0],candidateParameters:v[1],eventsPerParameter:epv,modelChiSquare:v[2],shrinkage:shrink,apparentAuc:v[3],optimismAdjustedAucHeuristic:adj,verdict:verdict,caveat:"Adjusted AUC applies shrinkage to the excess over 0.5 as a heuristic illustration, not a validated estimator. Candidate parameters must count every variable, cut-point and interaction tried, including selection steps. Bootstrap optimism correction and external validation remain required; discrimination alone says nothing about calibration or net benefit."};
  out.textContent="Events per parameter "+epv.toFixed(1)+". Shrinkage factor "+shrink.toFixed(2)+", so apparent AUC "+v[3].toFixed(2)+" discounts to about "+adj.toFixed(3)+" before external validation. "+verdict;
 };
 $("#po22Export").onclick=function(){if(!lastP){$("#po22Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-prediction-optimism-check.json",JSON.stringify(lastP,null,2));};
}
/* 3 healthy-user confounding array in Audit */
var hf=[["hu22Obs","Observed risk ratio (treated vs control)",0.7],["hu22Pt","Confounder prevalence in treated %",60],["hu22Pc","Confounder prevalence in control %",30],["hu22Rr","Confounder-to-outcome risk ratio",0.5]];
if(block("audit","healthyuser22","<h3>Healthy-user checker — who chooses treatment can invent the benefit</h3>"+
 '<p class="note">People who take a supplement, screening test or therapy are often healthier before it starts. This array prices one unmeasured confounder: how common it is in each arm and how strongly it moves the outcome. If a plausible confounder erases the effect, the claim is not settled.</p>'+
 fields(hf)+'<p><button class="btn gold" id="hu22Run" type="button">Check healthy-user bias</button> <button class="btn ghost" id="hu22Export" type="button">Export healthy-user check</button></p><div id="hu22Out" aria-live="polite"></div>')){
 var lastH=null;
 $("#hu22Run").onclick=function(){
  var v=hf.map(function(f){return num("#"+f[0]);}),out=$("#hu22Out");
  if(!v.every(isFinite)||v[0]<=0||v[1]<0||v[1]>100||v[2]<0||v[2]>100||v[3]<=0){out.textContent="Enter risk ratios above 0 and confounder prevalences as percents 0-100.";lastH=null;return;}
  var bias=(1+(v[3]-1)*v[1]/100)/(1+(v[3]-1)*v[2]/100),adj=v[0]/bias;
  var crossed=(v[0]-1)*(adj-1)<0||adj===1;
  var verdict=bias===1?"No bias from this confounder as entered: equal prevalence or no confounder-outcome effect. Other unmeasured differences may still exist.":
   crossed?"This single plausible confounder moves the estimate across 1.00: the observed association could be entirely who chose treatment. Randomise, use a negative control, or measure the confounder.":
   "The effect shrinks but survives this confounder as entered. Report the adjusted estimate and test stronger confounder settings before claiming benefit.";
  lastH={kind:"healthy-user-confounding-check",at:new Date().toISOString(),observedRiskRatio:v[0],confounderPrevalenceTreated:v[1]/100,confounderPrevalenceControl:v[2]/100,confounderOutcomeRiskRatio:v[3],biasFactor:bias,adjustedRiskRatio:adj,verdict:verdict,caveat:"Single binary unmeasured confounder, no effect modification, prevalences conditional on measured covariates. Real healthy-user bias is usually several correlated behaviours; combine with E-value, negative controls and, where possible, randomisation or an instrument."};
  out.textContent="Bias factor "+bias.toFixed(3)+": observed risk ratio "+v[0].toFixed(2)+" adjusts to "+adj.toFixed(2)+" under this confounder. "+verdict;
 };
 $("#hu22Export").onclick=function(){if(!lastH){$("#hu22Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-healthy-user-confounding-check.json",JSON.stringify(lastH,null,2));};
}
})();
