"use strict";
/* Loop 12: replication shrinkage planner, negative-control designer,
   missingness tipping-point. Local only, transparent maths/rules. */
(function(){
var store=(window.PO&&PO.store)||{get:function(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}},set:function(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
function $(s){return document.querySelector(s);}
function dl(name,text){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type:"application/json"}));a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
/* 1 replication planner in Experiment */
var eh=document.getElementById("experiment");
if(eh&&!document.getElementById("replicationPlanner")){
 var d=document.createElement("div");d.id="replicationPlanner";d.className="expand-block";eh.appendChild(d);
 d.innerHTML="<h3>Replication planner — shrink the winner before you repeat it</h3>"+
 '<p class="note">First reports are usually inflated (winner\u2019s curse): the study that crossed significance likely overestimates the true effect. Plan replication for a shrunken effect, not the headline. Two-group normal approximation, two-sided alpha 0.05: n/group = 2\u00d7((z<sub>alpha</sub>+z<sub>power</sub>)/d<sub>adjusted</sub>)\u00b2.</p>'+
 '<label for="rep12D">Observed effect d (Cohen)</label><input id="rep12D" type="number" min="0.01" max="5" step="0.05" value="0.5">'+
 '<label for="rep12Shrink">Shrinkage % to assume</label><input id="rep12Shrink" type="number" min="0" max="90" step="5" value="50">'+
 '<p><button class="btn gold" id="rep12Run" type="button">Plan replication</button> <button class="btn ghost" id="rep12Export" type="button">Export replication plan</button></p><div id="rep12Out" aria-live="polite"></div>';
 var lastR=null;
 $("#rep12Run").onclick=function(){
  var obs=Number($("#rep12D").value),sh=Number($("#rep12Shrink").value),out=$("#rep12Out");
  if(!(obs>0&&obs<=5)||!(sh>=0&&sh<=90)){out.textContent="Enter observed d between 0 and 5 and shrinkage 0\u201390%.";lastR=null;return;}
  var adj=obs*(1-sh/100);
  function n(zb){return Math.ceil(2*Math.pow((1.959964+zb)/adj,2));}
  var n80=n(0.841621),n90=n(1.281552),nNaive=Math.ceil(2*Math.pow((1.959964+0.841621)/obs,2));
  lastR={kind:"replication-plan",at:new Date().toISOString(),observedD:obs,shrinkagePct:sh,adjustedD:adj,alphaTwoSided:0.05,nPerGroupPower80:n80,nPerGroupPower90:n90,naiveNPerGroupPower80:nNaive,caveat:"Normal approximation; shrinkage is an assumption to defend, not a measured correction. Pre-register endpoint and analysis before replication data arrive."};
  out.textContent="Adjusted d "+adj.toFixed(3)+" after "+sh+"% shrinkage: replication needs "+n80+" per group for 80% power and "+n90+" per group for 90% power (alpha 0.05 two-sided). Planning on the unshrunk headline would use only "+nNaive+" per group \u2014 that is how replications are set up to miss.";
 };
 $("#rep12Export").onclick=function(){if(!lastR){$("#rep12Out").textContent="Plan first, then export.";return;}dl("pattern-observatory-replication-plan.json",JSON.stringify(lastR,null,2));};
}
/* 2 negative-control designer in Audit */
var ah=document.getElementById("audit");
if(ah&&!document.getElementById("negativeControls")){
 var c=document.createElement("div");c.id="negativeControls";c.className="expand-block";ah.appendChild(c);
 var ctrls=[["nosignal","No-signal control \u2014 audit question withheld"],
  ["wrongsignal","Wrong-signal control \u2014 question for a page/badge the cells do not have"],
  ["restored","Page-restored control \u2014 missing page put back in rogue-like cells"],
  ["goodalone","Good-cells-alone control \u2014 no rogue cells present"],
  ["vehicle","Vehicle/delivery-only control \u2014 packet without the question"],
  ["blinded","Blinded-label control \u2014 analyst does not know which wells are rogue"]];
 c.innerHTML="<h3>Negative-control designer — what must stay silent?</h3>"+
 '<p class="note">A signal that also fires when it should not is not an audit signal. Pick controls whose expected result is null; if a control lights up, the claim \u2014 not the control \u2014 is in trouble. Local only; nothing is sent.</p>'+
 '<label for="nc12Q">Claim being tested</label><textarea id="nc12Q" rows="2" placeholder="e.g. Missing-page signal kills only rogue-like cells"></textarea>'+
 ctrls.map(function(r){return '<label class="check"><input type="checkbox" data-nc12="'+r[0]+'"> '+r[1]+"</label>";}).join("")+
 '<p><button class="btn gold" id="nc12Run" type="button">Build control plan</button> <button class="btn ghost" id="nc12Export" type="button">Export negative-control plan</button></p><div id="nc12Out" aria-live="polite"></div>';
 var expect={nosignal:"NO-SIGNAL must stay null: if cells die/light without the question, the effect is background, handling or contamination.",
  wrongsignal:"WRONG-SIGNAL must stay null: if a non-matching question works, recognition is not specific to the claimed page/badge.",
  restored:"PAGE-RESTORED must be rescued: if restoring the page does not protect cells, the missing page is not the cause.",
  goodalone:"GOOD-CELLS-ALONE must stay unharmed: any kill here is the safety failure the whole design exists to avoid.",
  vehicle:"VEHICLE-ONLY must stay null: if the empty packet acts, delivery itself is toxic or immunogenic.",
  blinded:"BLINDED labels must not change scoring: if unblinded scoring differs, expectation is measuring itself."};
 var lastN=null;
 $("#nc12Run").onclick=function(){
  var q=$("#nc12Q").value.trim(),out=$("#nc12Out"),picked=[];
  c.querySelectorAll("[data-nc12]").forEach(function(x){if(x.checked)picked.push(x.getAttribute("data-nc12"));});
  if(!q){out.textContent="Write the claim first \u2014 controls are defined against it.";lastN=null;return;}
  if(picked.length<2){out.textContent="Pick at least two negative controls. One null control can pass by luck; specificity needs independent ways to fail.";lastN=null;return;}
  lastN={kind:"negative-control-plan",at:new Date().toISOString(),claim:q,controls:picked,expectedNull:picked.map(function(k){return expect[k];}),rule:"Pre-register each expected-null result and the kill criterion before running; a failed control weakens/kills the claim, it is not an outlier to delete."};
  var hist=store.get("po_negcontrols",[]);if(!Array.isArray(hist))hist=[];hist.push(lastN);store.set("po_negcontrols",hist);
  out.textContent="Control plan ("+picked.length+", all must stay null/rescued): "+picked.map(function(k){return expect[k];}).join(" ")+" Saved locally ("+hist.length+" plans).";
 };
 $("#nc12Export").onclick=function(){if(!lastN){$("#nc12Out").textContent="Build the plan first, then export.";return;}dl("pattern-observatory-negative-control-plan.json",JSON.stringify(lastN,null,2));};
}
/* 3 missingness tipping-point in Evidence */
var vh=document.getElementById("evidence");
if(vh&&!document.getElementById("tippingPoint")){
 var t=document.createElement("div");t.id="tippingPoint";t.className="expand-block";vh.appendChild(t);
 t.innerHTML="<h3>Missingness tipping-point — how bad must the missing data be?</h3>"+
 '<p class="note">Observed x events in n, with m missing/excluded. True rate lies between x/(n+m) (none of the missing had the event) and (x+m)/(n+m) (all did). The tipping count is how many missing cases must be events to cross your threshold \u2014 judge whether that is plausible, do not assume missing = random.</p>'+
 '<label for="tip12X">Events observed x</label><input id="tip12X" type="number" min="0" step="1" value="9">'+
 '<label for="tip12N">Observed n</label><input id="tip12N" type="number" min="1" step="1" value="100">'+
 '<label for="tip12M">Missing / excluded m</label><input id="tip12M" type="number" min="0" step="1" value="20">'+
 '<label for="tip12Thr">Threshold %</label><input id="tip12Thr" type="number" min="0.1" max="99.9" step="0.5" value="10">'+
 '<p><button class="btn gold" id="tip12Run" type="button">Compute bounds + tipping count</button> <button class="btn ghost" id="tip12Export" type="button">Export tipping-point check</button></p><div id="tip12Out" aria-live="polite"></div>';
 var lastT=null;
 $("#tip12Run").onclick=function(){
  var x=Number($("#tip12X").value),n=Number($("#tip12N").value),m=Number($("#tip12M").value),thr=Number($("#tip12Thr").value)/100,out=$("#tip12Out");
  if(![x,n,m].every(Number.isInteger)||x<0||n<1||x>n||m<0||!(thr>0&&thr<1)){out.textContent="Enter whole numbers with 0 \u2264 x \u2264 n, m \u2265 0 and threshold between 0 and 100%.";lastT=null;return;}
  var lo=x/(n+m),hi=(x+m)/(n+m),need=Math.ceil(thr*(n+m)-x-1e-9);
  var verdict=need<=0?"Already at/above threshold even if none of the missing had the event \u2014 missingness cannot rescue the claim below threshold.":
   need>m?"Cannot reach threshold even if every missing case had the event \u2014 missingness cannot push it over.":
   "Tipping count: "+need+" of "+m+" missing ("+(100*need/m).toFixed(1)+"%) would need to be events to reach "+(100*thr).toFixed(1)+"%. Is that plausible given why they are missing?";
  lastT={kind:"missingness-tipping-point",at:new Date().toISOString(),events:x,observed:n,missing:m,thresholdPct:100*thr,lowerBoundPct:100*lo,upperBoundPct:100*hi,tippingCount:need,caveat:"Bounds assume nothing about missingness mechanism; plausibility of the tipping count is a judgement to defend with reasons for missingness."};
  out.textContent="True rate between "+(100*lo).toFixed(1)+"% and "+(100*hi).toFixed(1)+"% (observed "+(100*x/n).toFixed(1)+"%). "+verdict;
 };
 $("#tip12Export").onclick=function(){if(!lastT){$("#tip12Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-tipping-point.json",JSON.stringify(lastT,null,2));};
}
})();
