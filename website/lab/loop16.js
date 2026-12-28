"use strict";
/* Loop 16: Simpson reversal, immortal time, calibration. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
/* 1 Simpson in Evidence */
var fields=[["sp16A1s","A stratum 1 successes",81],["sp16A1n","A stratum 1 total",87],["sp16B1s","B stratum 1 successes",234],["sp16B1n","B stratum 1 total",270],["sp16A2s","A stratum 2 successes",192],["sp16A2n","A stratum 2 total",263],["sp16B2s","B stratum 2 successes",55],["sp16B2n","B stratum 2 total",80]];
if(block("evidence","simpson16","<h3>Simpson checker — pooled winner can lose every stratum</h3>"+
 '<p class="note">If A beats B in each stratum but loses pooled (or the reverse), case-mix is doing the talking: the groups were allocated unequally across easy/hard strata. Stratify or adjust for the stratifier if it is a confounder — never if it is a mediator or collider. Defaults: classic kidney-stone pattern.</p>'+
 fields.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" min="0" step="1" value="'+f[2]+'">';}).join("")+
 '<p><button class="btn gold" id="sp16Run" type="button">Check for reversal</button> <button class="btn ghost" id="sp16Export" type="button">Export Simpson check</button></p><div id="sp16Out" aria-live="polite"></div>')){
 var lastS=null;
 $("#sp16Run").onclick=function(){
  var v=fields.map(function(f){return num("#"+f[0]);}),out=$("#sp16Out");
  var ok=v.every(function(x){return Number.isInteger(x)&&x>=0;})&&v[0]<=v[1]&&v[2]<=v[3]&&v[4]<=v[5]&&v[6]<=v[7]&&v[1]>0&&v[3]>0&&v[5]>0&&v[7]>0;
  if(!ok){out.textContent="Enter whole counts with successes at most totals and every total above 0.";lastS=null;return;}
  var a1=v[0]/v[1],b1=v[2]/v[3],a2=v[4]/v[5],b2=v[6]/v[7],a=(v[0]+v[4])/(v[1]+v[5]),b=(v[2]+v[6])/(v[3]+v[7]);
  var s1=Math.sign(a1-b1),s2=Math.sign(a2-b2),sp=Math.sign(a-b);
  var reversal=s1!==0&&s1===s2&&sp===-s1;
  var verdict=reversal?"SIMPSON REVERSAL: the pooled winner loses in BOTH strata — case-mix, not treatment, is speaking. Report stratum-specific (or properly adjusted) effects, and justify the stratifier causal role.":
   s1===s2&&sp===s1?"No reversal: pooled and both strata agree on direction (magnitude may still be confounded — check allocation balance).":
   "Mixed directions across strata: possible effect modification; report strata separately instead of one pooled headline.";
  lastS={kind:"simpson-check",at:new Date().toISOString(),counts:{A1:[v[0],v[1]],B1:[v[2],v[3]],A2:[v[4],v[5]],B2:[v[6],v[7]]},ratesPct:{A1:100*a1,B1:100*b1,A2:100*a2,B2:100*b2,pooledA:100*a,pooledB:100*b},reversal:reversal,caveat:"Adjustment is right only if the stratifier is a pre-treatment confounder; adjusting for a mediator hides effect, conditioning on a collider invents it."};
  out.textContent="Stratum 1: A "+(100*a1).toFixed(1)+"% vs B "+(100*b1).toFixed(1)+"%. Stratum 2: A "+(100*a2).toFixed(1)+"% vs B "+(100*b2).toFixed(1)+"%. Pooled: A "+(100*a).toFixed(1)+"% vs B "+(100*b).toFixed(1)+"%. "+verdict;
 };
 $("#sp16Export").onclick=function(){if(!lastS){$("#sp16Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-simpson-check.json",JSON.stringify(lastS,null,2));};
}
/* 2 immortal time in Audit */
if(block("audit","immortal16","<h3>Immortal-time checker — time you must survive to be counted as treated</h3>"+
 '<p class="note">If treatment starts weeks after cohort entry but that waiting time is credited to the treated group, treated patients are immortal during it by construction and their event rate is diluted. Correct: start follow-up at treatment (landmark / time-dependent exposure), or subtract immortal person-time here to size the distortion.</p>'+
 '<label for="im16Events">Events in treated group</label><input id="im16Events" type="number" min="0" step="1" value="50">'+
 '<label for="im16PY">Treated person-years as analysed (naive)</label><input id="im16PY" type="number" min="0.01" step="100" value="10000">'+
 '<label for="im16Imm">Immortal person-years inside that total</label><input id="im16Imm" type="number" min="0" step="100" value="2000">'+
 '<p><button class="btn gold" id="im16Run" type="button">Size the distortion</button> <button class="btn ghost" id="im16Export" type="button">Export immortal-time check</button></p><div id="im16Out" aria-live="polite"></div>')){
 var lastI=null;
 $("#im16Run").onclick=function(){
  var e=num("#im16Events"),py=num("#im16PY"),im=num("#im16Imm"),out=$("#im16Out");
  if(!Number.isInteger(e)||e<0||!(py>0)||!(im>=0)||im>=py){out.textContent="Enter whole events at least 0, person-years above 0, and immortal person-years from 0 to under the naive total.";lastI=null;return;}
  var naive=1000*e/py,corr=1000*e/(py-im),under=im/py*100;
  lastI={kind:"immortal-time-check",at:new Date().toISOString(),events:e,naivePersonYears:py,immortalPersonYears:im,naiveRatePer1000PY:naive,correctedRatePer1000PY:corr,naiveUnderstatementPct:under,caveat:"Subtraction sizes the bias only; the fix is design: landmark analysis, time-dependent exposure, or clone-censor-weight. Comparator group needs the same time-zero discipline."};
  out.textContent="Naive rate "+naive.toFixed(2)+" per 1000 person-years vs corrected "+corr.toFixed(2)+" after removing "+im+" immortal person-years. The naive analysis understates the treated event rate by "+under.toFixed(1)+"% — free survival credited to treatment. Any treated-vs-control benefit smaller than this distortion is uninterpretable until time zero is fixed.";
 };
 $("#im16Export").onclick=function(){if(!lastI){$("#im16Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-immortal-time-check.json",JSON.stringify(lastI,null,2));};
}
/* 3 calibration in Diagnostics */
if(block("diagnostics","calibration16","<h3>Calibration checker — predicted 20% should happen 20% of the time</h3>"+
 '<p class="note">Discrimination (AUC) ranks patients; calibration tells whether the NUMBER means anything. One bin per line: predicted%,observed%,n. Reports calibration-in-the-large, expected calibration error (ECE) and grouped Brier score. Research only — a calibrated score is still not a diagnosis.</p>'+
 '<label for="ca16Data">Bins: predicted%,observed%,n per line</label><textarea id="ca16Data" rows="4">10,8,100\n30,35,100\n70,60,100</textarea>'+
 '<p><button class="btn gold" id="ca16Run" type="button">Check calibration</button> <button class="btn ghost" id="ca16Export" type="button">Export calibration check</button></p><div id="ca16Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#ca16Run").onclick=function(){
  var lines=$("#ca16Data").value.trim().split(/\n+/).filter(function(x){return x.trim();}),out=$("#ca16Out"),rows=[];
  for(var i=0;i<lines.length;i++){var p=lines[i].split(",").map(function(x){return Number(x.trim());});
   if(p.length!==3||!(p[0]>=0&&p[0]<=100)||!(p[1]>=0&&p[1]<=100)||!Number.isInteger(p[2])||p[2]<1){out.textContent="Each line must be predicted%,observed%,n with percents 0-100 and whole n at least 1 (line "+(i+1)+" failed).";lastC=null;return;}
   rows.push(p);}
  if(!rows.length){out.textContent="Enter at least one bin.";lastC=null;return;}
  var N=0,sp=0,so=0,ece=0,brier=0;
  rows.forEach(function(r){var p=r[0]/100,o=r[1]/100,n=r[2];N+=n;sp+=n*p;so+=n*o;ece+=n*Math.abs(p-o);brier+=n*((p-o)*(p-o)+o*(1-o));});
  var mp=sp/N,mo=so/N;ece/=N;brier/=N;
  var verdict=ece>0.1?"Poor calibration (ECE above 10 points): do not quote these probabilities to anyone until recalibrated on representative data.":
   ece>0.05?"Moderate miscalibration: recalibration (intercept/slope) needed before the numbers travel to a new population.":
   "Reasonable calibration on these bins; still validate externally — calibration decays first when prevalence or case-mix shifts.";
  lastC={kind:"calibration-check",at:new Date().toISOString(),bins:rows.map(function(r){return{predictedPct:r[0],observedPct:r[1],n:r[2]};}),totalN:N,meanPredictedPct:100*mp,meanObservedPct:100*mo,calibrationInTheLargePp:100*(mp-mo),ecePp:100*ece,groupedBrier:brier,caveat:"Grouped Brier assumes everyone in a bin shares the bin prediction; individual-level Brier differs. Small bins make observed% noisy — show bin CIs in real reports."};
  out.textContent=N+" patients in "+rows.length+" bins: mean predicted "+(100*mp).toFixed(1)+"% vs observed "+(100*mo).toFixed(1)+"% (calibration-in-the-large "+(100*(mp-mo)).toFixed(1)+" pp), ECE "+(100*ece).toFixed(1)+" pp, grouped Brier "+brier.toFixed(3)+". "+verdict;
 };
 $("#ca16Export").onclick=function(){if(!lastC){$("#ca16Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-calibration-check.json",JSON.stringify(lastC,null,2));};
}
})();
