"use strict";
/* Loop 19: instrumental variable, excess significance, screening benefit-harm. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
/* 1 instrumental variable in Audit */
var ifields=[["iv19Y","Instrument effect on outcome (ITT, e.g. -0.02 = -2 pp)",-0.02],["iv19D","Instrument effect on treatment uptake (first stage, -1 to 1)",0.5],["iv19Se","Standard error of first stage",0.1]];
if(block("audit","instrument19","<h3>Instrumental-variable checker — a weak lever magnifies every bias</h3>"+
 '<p class="note">Wald estimate = ITT outcome effect / first-stage uptake effect. It estimates the effect only for compliers, and only if the instrument affects the outcome solely through treatment (exclusion) and never pushes anyone the opposite way (monotonicity). A weak first stage (F below about 10) amplifies any exclusion violation.</p>'+
 ifields.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="0.01" value="'+f[2]+'">';}).join("")+
 '<p><button class="btn gold" id="iv19Run" type="button">Check instrument</button> <button class="btn ghost" id="iv19Export" type="button">Export instrument check</button></p><div id="iv19Out" aria-live="polite"></div>')){
 var lastI=null;
 $("#iv19Run").onclick=function(){
  var v=ifields.map(function(f){return num("#"+f[0]);}),out=$("#iv19Out");
  if(!v.every(isFinite)||v[1]===0||Math.abs(v[1])>1||v[2]<=0){out.textContent="Enter a finite ITT effect, a non-zero first stage between -1 and 1, and a standard error above 0. A zero first stage identifies nothing.";lastI=null;return;}
  var wald=v[0]/v[1],F=Math.pow(v[1]/v[2],2),amp=1/Math.abs(v[1]);
  var verdict=F<10?"WEAK INSTRUMENT (F below 10): estimates are biased toward the confounded comparison and exclusion violations are magnified — do not headline this number.":
   "First stage clears the rough F above 10 screen; relevance is the only assumption the data can check — exclusion and monotonicity still need argument, and the estimate is for compliers only.";
  lastI={kind:"instrumental-variable-check",at:new Date().toISOString(),ittOutcome:v[0],firstStage:v[1],firstStageSE:v[2],waldEstimate:wald,firstStageF:F,biasAmplification:amp,verdict:verdict,caveat:"Wald/LATE assumptions: relevance, exclusion (instrument acts only through treatment), monotonicity (no defiers), and independence. F above 10 is a rough screen, not proof; weak-instrument-robust intervals (e.g. Anderson-Rubin) are safer when F is small."};
  out.textContent="Wald estimate "+wald.toFixed(3)+" ("+(wald*100).toFixed(1)+" pp if the outcome is binary). First-stage F "+F.toFixed(1)+"; any exclusion bias is amplified about "+amp.toFixed(1)+"x. "+verdict;
 };
 $("#iv19Export").onclick=function(){if(!lastI){$("#iv19Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-instrumental-variable-check.json",JSON.stringify(lastI,null,2));};
}
/* 2 excess significance in Paper */
if(block("paper","excess19","<h3>Excess-significance checker — more wins than power allows?</h3>"+
 '<p class="note">List each study power (%) for the claimed effect, and how many came out significant. If significant results far exceed what power predicts, selective reporting or publication bias is one explanation — alongside genuinely larger effects or optimistic power inputs.</p>'+
 '<label for="ex19Powers">Study powers, percent (comma separated)</label><textarea id="ex19Powers" rows="2">30, 40, 50</textarea>'+
 '<label for="ex19Obs">Significant results observed</label><input id="ex19Obs" type="number" min="0" step="1" value="3">'+
 '<p><button class="btn gold" id="ex19Run" type="button">Check excess significance</button> <button class="btn ghost" id="ex19Export" type="button">Export excess check</button></p><div id="ex19Out" aria-live="polite"></div>')){
 var lastE=null;
 $("#ex19Run").onclick=function(){
  var out=$("#ex19Out"),powers=$("#ex19Powers").value.split(/[,\n]+/).map(function(s){return Number(s.trim());}).filter(function(x){return !isNaN(x);});
  var obs=num("#ex19Obs");
  if(powers.length<2||!powers.every(function(p){return p>0&&p<100;})||!Number.isInteger(obs)||obs<0||obs>powers.length){out.textContent="Enter at least two powers, each above 0 and below 100 percent, and a whole significant count no larger than the number of studies.";lastE=null;return;}
  var ps=powers.map(function(p){return p/100;}),expected=ps.reduce(function(a,b){return a+b;},0);
  var dp=[1];ps.forEach(function(p){var nd=new Array(dp.length+1).fill(0);dp.forEach(function(q,k){nd[k]+=q*(1-p);nd[k+1]+=q*p;});dp=nd;});
  var pGe=dp.slice(obs).reduce(function(a,b){return a+b;},0),ratio=expected>0?obs/expected:0;
  var verdict=pGe<0.05?"Excess significance: this many wins is unlikely under the stated powers — audit selective reporting, unpublished nulls, and whether powers were computed for the true effect.":
   ratio>1.5?"More wins than power predicts, but not beyond chance at 5% here — a prompt to look for unpublished studies, not a verdict.":
   "Significant count is in line with stated power; this check cannot rule out bias in effect sizes or outcome choice.";
  lastE={kind:"excess-significance-check",at:new Date().toISOString(),powersPercent:powers,studies:powers.length,observedSignificant:obs,expectedSignificant:expected,observedOverExpected:ratio,probabilityAtLeastObserved:pGe,verdict:verdict,caveat:"Assumes independent studies, honest pre-specified powers for the true effect, and one primary test each. Post-hoc power from observed effects invalidates the check; heterogeneity and correlated studies change the tail probability."};
  out.textContent=obs+" significant of "+powers.length+" studies; power predicts "+expected.toFixed(1)+" (observed/expected "+ratio.toFixed(2)+"). Probability of at least "+obs+" significant under stated powers: "+(pGe*100).toFixed(1)+"%. "+verdict;
 };
 $("#ex19Export").onclick=function(){if(!lastE){$("#ex19Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-excess-significance-check.json",JSON.stringify(lastE,null,2));};
}
/* 3 screening benefit-harm ledger in Diagnostics */
var sfields=[["sh19Deaths","Deaths prevented per 1000 invited",0.5],["sh19Over","Overdiagnosed per 1000 invited",5],["sh19Fp","False positives per 1000 invited",100],["sh19Inv","Invasive follow-ups per 1000 invited",10]];
if(block("diagnostics","screenharm19","<h3>Screening benefit–harm ledger — count harms per life saved</h3>"+
 '<p class="note">Relative mortality reductions hide the trade. Put benefit and harms on the same denominator — per 1000 invited — then ask how many overdiagnosed, false alarms and invasive follow-ups accompany each death prevented. Research only — not screening advice.</p>'+
 sfields.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" min="0" step="0.1" value="'+f[2]+'">';}).join("")+
 '<p><button class="btn gold" id="sh19Run" type="button">Build benefit-harm ledger</button> <button class="btn ghost" id="sh19Export" type="button">Export ledger</button></p><div id="sh19Out" aria-live="polite"></div>')){
 var lastS=null;
 $("#sh19Run").onclick=function(){
  var v=sfields.map(function(f){return num("#"+f[0]);}),out=$("#sh19Out");
  if(!v.every(function(x){return isFinite(x)&&x>=0;})){out.textContent="Enter values at least 0, all per 1000 invited (not per 1000 screened or diagnosed).";lastS=null;return;}
  if(v[0]===0){lastS={kind:"screening-benefit-harm-ledger",at:new Date().toISOString(),per1000Invited:{deathsPrevented:0,overdiagnosed:v[1],falsePositives:v[2],invasiveFollowUps:v[3]},numberNeededToInvite:null,verdict:"No deaths prevented in these inputs: harms stand alone and ratios per death prevented are undefined.",caveat:"Use intention-to-screen denominators (invited, not attenders), all-cause as well as disease-specific mortality, and count treatment harms in overdiagnosed cases. Values must come from randomised evidence, not survival-from-diagnosis."};
   out.textContent="No deaths prevented per 1000 invited in these inputs, against "+v[1].toFixed(1)+" overdiagnosed and "+v[2].toFixed(1)+" false positives — harms with no counted benefit. Check the mortality source before any claim.";return;}
  var nns=1000/v[0],over=v[1]/v[0],fp=v[2]/v[0],inv=v[3]/v[0];
  var verdict="Judge acceptability with the people invited: the same ledger reads differently at different baseline risks, so stratify by risk instead of averaging everyone.";
  lastS={kind:"screening-benefit-harm-ledger",at:new Date().toISOString(),per1000Invited:{deathsPrevented:v[0],overdiagnosed:v[1],falsePositives:v[2],invasiveFollowUps:v[3]},numberNeededToInvite:nns,perDeathPrevented:{overdiagnosed:over,falsePositives:fp,invasiveFollowUps:inv},verdict:verdict,caveat:"Use intention-to-screen denominators (invited, not attenders), all-cause as well as disease-specific mortality, and count treatment harms in overdiagnosed cases. Values must come from randomised evidence, not survival-from-diagnosis."};
  out.textContent="Number needed to invite to prevent one death: "+Math.round(nns)+". Per death prevented: "+over.toFixed(1)+" overdiagnosed, "+fp.toFixed(1)+" false positives, "+inv.toFixed(1)+" invasive follow-ups. "+verdict;
 };
 $("#sh19Export").onclick=function(){if(!lastS){$("#sh19Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-screening-benefit-harm-ledger.json",JSON.stringify(lastS,null,2));};
}
})();
