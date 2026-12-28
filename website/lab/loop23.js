"use strict";
/* Loop 23: difference-in-differences, covariate balance, Egger funnel asymmetry. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
/* 1 difference-in-differences in Audit */
var df=[["dd23T0","Treated rate earlier pre-period %",22],["dd23C0","Control rate earlier pre-period %",19],["dd23T1","Treated rate just before %",20],["dd23C1","Control rate just before %",18],["dd23T2","Treated rate after %",14],["dd23C2","Control rate after %",16]];
if(block("audit","diffdiff23","<h3>Difference-in-differences checker — parallel trends carry the whole claim</h3>"+
 '<p class="note">Before/after in the treated group alone credits the intervention for every background trend. Difference-in-differences subtracts the control change, but only works if both groups were already moving in parallel. Two pre-periods let you look at that assumption instead of reciting it.</p>'+
 fields(df)+'<p><button class="btn gold" id="dd23Run" type="button">Check difference-in-differences</button> <button class="btn ghost" id="dd23Export" type="button">Export DiD check</button></p><div id="dd23Out" aria-live="polite"></div>')){
 var lastD=null;
 $("#dd23Run").onclick=function(){
  var v=df.map(function(f){return num("#"+f[0]);}),out=$("#dd23Out");
  if(!v.every(isFinite)||v.some(function(x){return x<0||x>100;})){out.textContent="Enter all six rates as percents 0-100.";lastD=null;return;}
  var preTrend=(v[2]-v[0])-(v[3]-v[1]),did=(v[4]-v[2])-(v[5]-v[3]),naivePost=v[4]-v[5],naiveBeforeAfter=v[4]-v[2];
  var verdict=Math.abs(preTrend)>=Math.abs(did)&&did!==0?"PRE-TREND WARNING: groups were already diverging by as much as the estimated effect before anything started. The parallel-trends assumption is in trouble; this DiD number should not be quoted as causal.":
   Math.abs(preTrend)>1?"Pre-trends differ noticeably. Report event-study coefficients for every pre-period, try alternative controls, and treat the estimate as fragile.":
   "Pre-trends look roughly parallel in these two periods, which supports but never proves the assumption. Composition changes, spillovers and anticipation can still break it.";
  lastD={kind:"difference-in-differences-check",at:new Date().toISOString(),ratesPercent:{treatedEarlierPre:v[0],controlEarlierPre:v[1],treatedBefore:v[2],controlBefore:v[3],treatedAfter:v[4],controlAfter:v[5]},preTrendDifferencePoints:preTrend,differenceInDifferencesPoints:did,naivePostDifferencePoints:naivePost,naiveBeforeAfterPoints:naiveBeforeAfter,verdict:verdict,caveat:"Two pre-periods are a minimal look, not proof. Use all pre-periods in an event study, cluster standard errors at the assignment level, check composition stability, no anticipation and no spillover to controls. Staggered adoption needs estimators robust to treatment-effect heterogeneity."};
  out.textContent="DiD estimate "+did.toFixed(1)+" percentage points (treated change "+naiveBeforeAfter.toFixed(1)+", control change "+(v[5]-v[3]).toFixed(1)+"). Naive post-only difference "+naivePost.toFixed(1)+" points. Pre-trend divergence "+preTrend.toFixed(1)+" points. "+verdict;
 };
 $("#dd23Export").onclick=function(){if(!lastD){$("#dd23Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-difference-in-differences-check.json",JSON.stringify(lastD,null,2));};
}
/* 2 covariate balance SMD in Experiment */
if(block("experiment","balance23","<h3>Covariate-balance checker — p-values cannot prove groups match</h3>"+
 '<p class="note">One line per covariate: name, treated mean, treated SD, control mean, control SD. Standardised mean difference (SMD) measures imbalance in SD units, independent of sample size. Above 0.1 is the usual imbalance flag; a non-significant p-value in a small study proves nothing.</p>'+
 '<label for="cb23Lines">Covariates (name,meanT,sdT,meanC,sdC per line)</label><textarea id="cb23Lines" rows="4">age,60,10,55,10\nbmi,27,4,26.8,4\nsmoking,0.30,0.46,0.28,0.45</textarea>'+
 '<p><button class="btn gold" id="cb23Run" type="button">Check covariate balance</button> <button class="btn ghost" id="cb23Export" type="button">Export balance check</button></p><div id="cb23Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#cb23Run").onclick=function(){
  var out=$("#cb23Out"),rows=[];
  var lines=$("#cb23Lines").value.split(/\n/).map(function(s){return s.trim();}).filter(Boolean);
  for(var i=0;i<lines.length;i++){var p=lines[i].split(",").map(function(s){return s.trim();});
   if(p.length!==5||!p[0]||p.slice(1).some(function(x){return !isFinite(Number(x));})||Number(p[2])<=0||Number(p[4])<=0){out.textContent="Each line needs name,meanT,sdT,meanC,sdC with SDs above 0.";lastB=null;return;}
   var pooled=Math.sqrt((Math.pow(Number(p[2]),2)+Math.pow(Number(p[4]),2))/2);
   rows.push({name:p[0],smd:(Number(p[1])-Number(p[3]))/pooled});}
  if(!rows.length){out.textContent="Enter at least one covariate line.";lastB=null;return;}
  var worst=rows.reduce(function(a,b){return Math.abs(b.smd)>Math.abs(a.smd)?b:a;});
  var flagged=rows.filter(function(r){return Math.abs(r.smd)>0.1;}).length;
  var verdict=Math.abs(worst.smd)>0.25?"Serious imbalance: adjustment or re-matching is mandatory, and unmeasured twins of this covariate may also differ. Do not present crude comparisons.":
   flagged?"Imbalance flagged: adjust for these covariates (pre-specified), show balance after matching/weighting, and check variance ratios too.":
   "All entered covariates sit within the usual 0.1 SMD band. Balance on measured variables still says nothing about unmeasured ones.";
  lastB={kind:"covariate-balance-check",at:new Date().toISOString(),covariates:rows,worstCovariate:worst.name,maxAbsSmd:Math.abs(worst.smd),flaggedOver0_1:flagged,verdict:verdict,caveat:"SMD uses pooled SD; for binary covariates use means as proportions with their SDs. Check variance ratios and full distributions, not means alone. Never select adjustment variables by balance p-values; pre-specify prognostic covariates. In randomised trials, large imbalance suggests checking the randomisation itself."};
  out.innerHTML="Worst imbalance "+esc(worst.name)+" SMD "+worst.smd.toFixed(2)+"; "+flagged+" of "+rows.length+" covariates above 0.1. "+esc(verdict)+"<br>"+rows.map(function(r){return esc(r.name)+": "+r.smd.toFixed(3);}).join(" · ");
 };
 $("#cb23Export").onclick=function(){if(!lastB){$("#cb23Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-covariate-balance-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Egger funnel asymmetry in Paper */
if(block("paper","egger23","<h3>Funnel-asymmetry checker — small studies shouting louder is a warning</h3>"+
 '<p class="note">One line per study: effect, standard error. Egger regression plots standardised effect against precision; an intercept far from zero means small imprecise studies systematically report bigger effects, the fingerprint of publication bias or small-study effects. Needs at least 3 studies and is weak under 10.</p>'+
 '<label for="eg23Lines">Studies (effect,se per line)</label><textarea id="eg23Lines" rows="5">0.8,0.4\n0.6,0.3\n0.3,0.15\n0.2,0.1\n0.1,0.05</textarea>'+
 '<p><button class="btn gold" id="eg23Run" type="button">Check funnel asymmetry</button> <button class="btn ghost" id="eg23Export" type="button">Export Egger check</button></p><div id="eg23Out" aria-live="polite"></div>')){
 var lastE=null;
 $("#eg23Run").onclick=function(){
  var out=$("#eg23Out"),pts=[];
  var lines=$("#eg23Lines").value.split(/\n/).map(function(s){return s.trim();}).filter(Boolean);
  for(var i=0;i<lines.length;i++){var p=lines[i].split(",").map(function(s){return Number(s.trim());});
   if(p.length!==2||!p.every(isFinite)||p[1]<=0){out.textContent="Each line needs effect,se with se above 0, and at least 3 studies.";lastE=null;return;}
   pts.push({x:1/p[1],y:p[0]/p[1]});}
  if(pts.length<3){out.textContent="Each line needs effect,se with se above 0, and at least 3 studies.";lastE=null;return;}
  var n=pts.length,mx=pts.reduce(function(a,p){return a+p.x;},0)/n,my=pts.reduce(function(a,p){return a+p.y;},0)/n;
  var sxx=pts.reduce(function(a,p){return a+(p.x-mx)*(p.x-mx);},0);
  if(sxx===0){out.textContent="All standard errors are identical, so precision does not vary and Egger regression is undefined.";lastE=null;return;}
  var slope=pts.reduce(function(a,p){return a+(p.x-mx)*(p.y-my);},0)/sxx,intercept=my-slope*mx;
  var verdict=Math.abs(intercept)>=1?"Strong asymmetry signal: small studies report systematically different effects. Hunt registries and unpublished studies, use selection models or trim-and-fill as sensitivity only, and downgrade certainty.":
   Math.abs(intercept)>=0.5?"Moderate asymmetry: treat the pooled estimate as optimistic until unpublished and registered-but-unreported studies are accounted for.":
   "Intercept near zero: no asymmetry detected by this test, which is not proof none exists, especially with few studies.";
  if(n<10)verdict+=" Only "+n+" studies: this test is underpowered and guidelines usually want at least 10.";
  lastE={kind:"egger-funnel-asymmetry-check",at:new Date().toISOString(),studies:n,eggerIntercept:intercept,eggerSlope:slope,verdict:verdict,caveat:"Egger asymmetry also arises from genuine heterogeneity, poorer methods in small studies, or effect measures correlated with their SE (odds ratios especially). It detects small-study effects, not publication bias alone. Pair with registry searches, contour-enhanced funnels and selection models; never correct by deleting small studies."};
  out.textContent="Egger intercept "+intercept.toFixed(2)+", slope "+slope.toFixed(3)+" over "+n+" studies. "+verdict;
 };
 $("#eg23Export").onclick=function(){if(!lastE){$("#eg23Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-egger-funnel-asymmetry-check.json",JSON.stringify(lastE,null,2));};
}
})();
