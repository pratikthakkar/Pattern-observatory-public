"use strict";
/* Loop 13: E-value confounding sensitivity, fragility index,
   net-benefit decision check. Local only, transparent maths. */
(function(){
function $(s){return document.querySelector(s);}
function dl(name,text){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type:"application/json"}));a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
/* 1 E-value in Audit */
var ah=document.getElementById("audit");
if(ah&&!document.getElementById("evalue13")){
 var d=document.createElement("div");d.id="evalue13";d.className="expand-block";ah.appendChild(d);
 d.innerHTML="<h3>E-value — how strong must hidden confounding be?</h3>"+
 '<p class="note">For an observed risk ratio, the E-value is the minimum strength (risk-ratio scale) an unmeasured confounder would need with BOTH exposure and outcome to explain the association away. E = RR + sqrt(RR(RR-1)); protective RR&lt;1 is inverted first. It does not prove confounding exists or does not — it prices the excuse.</p>'+
 '<label for="ev13RR">Observed risk ratio</label><input id="ev13RR" type="number" min="0.01" step="0.1" value="2">'+
 '<label for="ev13CI">CI limit nearest 1 (optional)</label><input id="ev13CI" type="number" min="0.01" step="0.1" value="1.5">'+
 '<p><button class="btn gold" id="ev13Run" type="button">Compute E-value</button> <button class="btn ghost" id="ev13Export" type="button">Export E-value check</button></p><div id="ev13Out" aria-live="polite"></div>';
 var lastE=null;
 function ev(rr){var r=rr<1?1/rr:rr;return r+Math.sqrt(r*(r-1));}
 $("#ev13Run").onclick=function(){
  var rr=Number($("#ev13RR").value),ciRaw=$("#ev13CI").value.trim(),ci=ciRaw===""?null:Number(ciRaw),out=$("#ev13Out");
  if(!(rr>0)||(ci!==null&&!(ci>0))){out.textContent="Enter a risk ratio above 0, and a CI limit above 0 if given.";lastE=null;return;}
  var e=ev(rr),eci=null,ciNote="";
  if(ci!==null){var crosses=(rr>=1&&ci<=1)||(rr<1&&ci>=1);eci=crosses?1:ev(ci);
   ciNote=crosses?" CI already crosses 1, so E-value for the CI is 1.00 — no confounding needed, sampling noise alone can explain it.":
   " E-value for the CI limit is "+eci.toFixed(2)+": confounding that strong could move the interval to include 1.";}
  lastE={kind:"evalue-check",at:new Date().toISOString(),riskRatio:rr,ciLimitNearestNull:ci,evalue:e,evalueCI:eci,caveat:"E-value assumes no other biases (selection, measurement, missingness) and a single confounder summary; compare against measured confounder strengths, do not treat a large E as proof of causation."};
  out.textContent="E-value "+e.toFixed(2)+" for RR "+rr+": an unmeasured confounder associated with both exposure and outcome by risk ratios of at least "+e.toFixed(2)+" each, beyond measured covariates, could explain this away; weaker confounding could not."+ciNote;
 };
 $("#ev13Export").onclick=function(){if(!lastE){$("#ev13Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-evalue-check.json",JSON.stringify(lastE,null,2));};
}
/* 2 fragility index in Experiment */
var eh=document.getElementById("experiment");
if(eh&&!document.getElementById("fragility13")){
 var f=document.createElement("div");f.id="fragility13";f.className="expand-block";eh.appendChild(f);
 f.innerHTML="<h3>Fragility index — how many patients flip the verdict?</h3>"+
 '<p class="note">For a significant 2x2 result, convert non-events to events in the arm with fewer events, one at a time, until Fisher exact two-sided p reaches 0.05. Small fragility = the headline rests on a handful of outcomes. Fragility quotient = index / total N.</p>'+
 '<label for="fr13A">Arm A events</label><input id="fr13A" type="number" min="0" step="1" value="5">'+
 '<label for="fr13N1">Arm A total</label><input id="fr13N1" type="number" min="1" step="1" value="100">'+
 '<label for="fr13C">Arm B events</label><input id="fr13C" type="number" min="0" step="1" value="20">'+
 '<label for="fr13N2">Arm B total</label><input id="fr13N2" type="number" min="1" step="1" value="100">'+
 '<p><button class="btn gold" id="fr13Run" type="button">Compute fragility</button> <button class="btn ghost" id="fr13Export" type="button">Export fragility check</button></p><div id="fr13Out" aria-live="polite"></div>';
 var lastF=null;
 function lg(n){var s=0;for(var i=2;i<=n;i++)s+=Math.log(i);return s;}
 function lcomb(n,k){return k<0||k>n?-Infinity:lg(n)-lg(k)-lg(n-k);}
 function fisher(a,b,c,dd){var n=a+b+c+dd,r1=a+b,c1=a+c,lo=Math.max(0,c1-(n-r1)),hi=Math.min(r1,c1);
  function lp(x){return lcomb(r1,x)+lcomb(n-r1,c1-x)-lcomb(n,c1);}
  var po=lp(a),sum=0;for(var x=lo;x<=hi;x++){var v=lp(x);if(v<=po+1e-9)sum+=Math.exp(v);}return Math.min(1,sum);}
 $("#fr13Run").onclick=function(){
  var a=Number($("#fr13A").value),n1=Number($("#fr13N1").value),c=Number($("#fr13C").value),n2=Number($("#fr13N2").value),out=$("#fr13Out");
  if(![a,n1,c,n2].every(Number.isInteger)||a<0||c<0||n1<1||n2<1||a>n1||c>n2){out.textContent="Enter whole numbers with events not above each arm total.";lastF=null;return;}
  var p=fisher(a,n1-a,c,n2-c),fi=0,aa=a,cc=c;
  if(p<0.05){var fewerA=a<=c;
   while(fisher(aa,n1-aa,cc,n2-cc)<0.05&&fi<10000){if(fewerA){if(aa>=n1)break;aa++;}else{if(cc>=n2)break;cc++;}fi++;}}
  var pEnd=fisher(aa,n1-aa,cc,n2-cc),fq=fi/(n1+n2);
  lastF={kind:"fragility-check",at:new Date().toISOString(),armA:{events:a,total:n1},armB:{events:c,total:n2},fisherP:p,fragilityIndex:fi,fragilityQuotient:fq,pAfterFlips:pEnd,caveat:"Fragility describes p-value brittleness, not effect size or clinical importance; report absolute risk difference and CI alongside. Loss to follow-up larger than the index is a red flag."};
  out.textContent=p>=0.05?("Not significant to begin with: Fisher exact p = "+p.toFixed(3)+". Fragility index is 0 — there is no significant verdict to flip; do not rescue it by re-slicing."):
   ("Fisher exact p = "+p.toFixed(4)+". Fragility index "+fi+": converting "+fi+" non-events to events in the fewer-events arm moves p to "+pEnd.toFixed(3)+". Fragility quotient "+fq.toFixed(3)+" of N="+(n1+n2)+". If losses to follow-up exceed "+fi+", treat the headline as brittle.");
 };
 $("#fr13Export").onclick=function(){if(!lastF){$("#fr13Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-fragility-check.json",JSON.stringify(lastF,null,2));};
}
/* 3 net benefit in Diagnostics */
var dh=document.getElementById("diagnostics");
if(dh&&!document.getElementById("netBenefit13")){
 var t=document.createElement("div");t.id="netBenefit13";t.className="expand-block";dh.appendChild(t);
 t.innerHTML="<h3>Net benefit — is acting on this test worth the false alarms?</h3>"+
 '<p class="note">Decision-curve net benefit at threshold probability pt: NB = TP/n - (FP/n) x pt/(1-pt). Compare against treat-all and treat-none (0) at the threshold where a clinician/patient would actually act. Research only — no patient advice. A test with good AUC can still have negative net benefit at your threshold.</p>'+
 '<label for="nb13TP">True positives</label><input id="nb13TP" type="number" min="0" step="1" value="80">'+
 '<label for="nb13FP">False positives</label><input id="nb13FP" type="number" min="0" step="1" value="90">'+
 '<label for="nb13N">Total n</label><input id="nb13N" type="number" min="1" step="1" value="1000">'+
 '<label for="nb13Prev">Prevalence %</label><input id="nb13Prev" type="number" min="0" max="100" step="0.5" value="10">'+
 '<label for="nb13Pt">Threshold probability %</label><input id="nb13Pt" type="number" min="0.1" max="99.9" step="1" value="10">'+
 '<p><button class="btn gold" id="nb13Run" type="button">Compute net benefit</button> <button class="btn ghost" id="nb13Export" type="button">Export net-benefit check</button></p><div id="nb13Out" aria-live="polite"></div>';
 var lastB=null;
 $("#nb13Run").onclick=function(){
  var tp=Number($("#nb13TP").value),fp=Number($("#nb13FP").value),n=Number($("#nb13N").value),
      prev=Number($("#nb13Prev").value)/100,pt=Number($("#nb13Pt").value)/100,out=$("#nb13Out");
  if(![tp,fp,n].every(Number.isInteger)||tp<0||fp<0||n<1||tp+fp>n||!(prev>=0&&prev<=1)||!(pt>0&&pt<1)){
   out.textContent="Enter whole TP/FP/n with TP+FP not above n, prevalence 0-100% and threshold between 0 and 100%.";lastB=null;return;}
  var w=pt/(1-pt),nb=tp/n-(fp/n)*w,all=prev-(1-prev)*w;
  var verdict=nb>Math.max(all,0)?"Model beats both treat-all and treat-none at this threshold.":
   nb<=0?"Model is no better than treat-none at this threshold — false alarms cost more than true finds gain.":
   "Treat-all beats the model at this threshold — the test adds cost without adding decisions.";
  lastB={kind:"net-benefit-check",at:new Date().toISOString(),truePositives:tp,falsePositives:fp,n:n,prevalencePct:100*prev,thresholdPct:100*pt,netBenefit:nb,netBenefitTreatAll:all,netBenefitTreatNone:0,caveat:"Single-threshold check from summary counts; a full decision curve needs patient-level predictions across thresholds, calibration, and harms/benefits agreed with clinicians. Research only."};
  out.textContent="Net benefit "+nb.toFixed(3)+" ("+(1000*nb).toFixed(1)+" net true positives per 1000) vs treat-all "+all.toFixed(3)+" vs treat-none 0.000 at threshold "+(100*pt).toFixed(1)+"%. "+verdict;
 };
 $("#nb13Export").onclick=function(){if(!lastB){$("#nb13Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-net-benefit-check.json",JSON.stringify(lastB,null,2));};
}
})();
