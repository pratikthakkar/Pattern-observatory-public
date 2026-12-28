"use strict";
/* Loop 10: Wilson uncertainty explorer, red-team review builder, prediction due queue.
   Local only, transparent maths/rules, no contact/publish/payment. */
(function(){
var store=(window.PO&&PO.store)||{get:function(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}},set:function(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
function $(s){return document.querySelector(s);}
function dl(name,text){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type:"application/json"}));a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function pct(x){return (100*x).toFixed(2)+"%";}
/* 1 Wilson interval in Evidence */
var eh=document.getElementById("evidence");
if(eh&&!document.getElementById("wilsonExplorer")){
 var d=document.createElement("div");d.id="wilsonExplorer";d.className="expand-block";eh.appendChild(d);
 d.innerHTML="<h3>Uncertainty explorer — a percentage is not a point</h3>"+
 '<p class="note">Wilson 95% interval for any x/N count. Default is the real pooled MTAP deep-deletion count from the snapshot (978/10,712). Pooled pan-cancer orientation only — interval width is sampling uncertainty, not proof of selectivity, safety or benefit.</p>'+
 '<label for="wilsonX">Events x</label><input id="wilsonX" type="number" min="0" step="1" value="978">'+
 '<label for="wilsonN">Denominator N</label><input id="wilsonN" type="number" min="1" step="1" value="10712">'+
 '<p><button class="btn gold" id="wilsonRun" type="button">Compute interval</button> <button class="btn ghost" id="wilsonExport" type="button">Export interval</button></p><div id="wilsonOut" aria-live="polite"></div>';
 var lastW=null;
 function wilson(x,n){var z=1.959963984540054,p=x/n,den=1+z*z/n,centre=(p+z*z/(2*n))/den,half=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/den;return{p:p,lo:Math.max(0,centre-half),hi:Math.min(1,centre+half)};}
 $("#wilsonRun").onclick=function(){
  var x=Number($("#wilsonX").value),n=Number($("#wilsonN").value),out=$("#wilsonOut");
  if(!Number.isInteger(x)||!Number.isInteger(n)||n<1||x<0||x>n){out.textContent="Enter whole numbers with 0 ≤ x ≤ N and N ≥ 1.";lastW=null;return;}
  var w=wilson(x,n);
  lastW={kind:"wilson-interval",at:new Date().toISOString(),x:x,n:n,estimate:w.p,lo95:w.lo,hi95:w.hi,method:"Wilson score interval, z=1.959964",caveat:"Sampling uncertainty only; pooled counts do not prove selectivity, safety, delivery or benefit."};
  out.textContent=x+"/"+n+" = "+pct(w.p)+" · Wilson 95% interval "+pct(w.lo)+"–"+pct(w.hi)+
   (x===0?" · Zero events does not prove zero risk: upper bound above is the honest statement (rule-of-three ≈ "+pct(Math.min(1,3/n))+").":"")+
   " Ask: is the denominator the right population, and does the interval cross your decision threshold?";
 };
 $("#wilsonExport").onclick=function(){if(!lastW){$("#wilsonOut").textContent="Compute the interval first, then export.";return;}dl("pattern-observatory-wilson-interval.json",JSON.stringify(lastW,null,2));};
}
/* 2 red-team builder in Audit */
var ah=document.getElementById("audit");
if(ah&&!document.getElementById("redTeam")){
 var r=document.createElement("div");r.id="redTeam";r.className="expand-block";ah.appendChild(r);
 var attacks=[["contrast","Normal-cell contrast missing"],["denominator","Denominator / population cherry-picked"],["delivery","Delivery reaches rim, not hidden core"],["escape","Signal-negative subclone escapes"],["assay","Assay measures a proxy, not displayed biology"],["stats","Multiplicity / underpowered / surrogate"],["safety","Good tissue harmed at effective dose"],["ledger","Failures unrecorded, successes publicised"]];
 r.innerHTML="<h3>Red-team review — attack your own audit first</h3>"+
 '<p class="note">Tick every attack a sceptical reviewer could make. Each becomes a question plus the evidence that would answer it. Local only; nothing is sent.</p>'+
 '<label for="rtHyp">Hypothesis under attack</label><textarea id="rtHyp" rows="2" placeholder="e.g. Closing the salvage bridge kills MTAP-deleted rogue cells only."></textarea>'+
 attacks.map(function(a){return '<label class="check"><input type="checkbox" data-rt="'+a[0]+'"> '+a[1]+"</label>";}).join("")+
 '<p><button class="btn gold" id="rtRun" type="button">Build red-team questions</button> <button class="btn ghost" id="rtExport" type="button">Export red-team review</button></p><div id="rtOut" aria-live="polite"></div>';
 var qs={contrast:"Show paired tumour/normal (ideally isogenic restore): does the signal vanish in good cells?",
  denominator:"State x, N, population and Wilson interval: does the claim survive the honest denominator?",
  delivery:"Measure coverage in core/hidden sites, not rim: what fraction of rogue cells actually receive the question?",
  escape:"Mix signal-positive and signal-negative cells: does the negative fraction regrow after treatment?",
  assay:"Measure the displayed molecule directly: is the badge on the tray, or only predicted?",
  stats:"Pre-register n, endpoint and multiplicity correction: does the effect survive correction?",
  safety:"Dose good tissue at effective exposure: is there a therapeutic window, with numbers?",
  ledger:"Publish the full registry including failures and corrections: what is the hit rate over all predictions?"};
 var lastR=null;
 $("#rtRun").onclick=function(){
  var hyp=$("#rtHyp").value.trim(),out=$("#rtOut"),picked=[];
  r.querySelectorAll("[data-rt]").forEach(function(c){if(c.checked)picked.push(c.getAttribute("data-rt"));});
  if(!hyp){out.textContent="Write the hypothesis first — red team needs a claim to attack.";lastR=null;return;}
  if(!picked.length){out.textContent="Tick at least one attack. A hypothesis with no plausible attack has not been audited.";lastR=null;return;}
  lastR={kind:"red-team-review",at:new Date().toISOString(),hypothesis:hyp,attacks:picked,questions:picked.map(function(k){return qs[k];}),note:"Local review builder; no reviewer contacted."};
  var hist=store.get("po_redteam",[]);if(!Array.isArray(hist))hist=[];hist.push(lastR);store.set("po_redteam",hist);
  out.textContent="Red-team questions ("+picked.length+"): "+picked.map(function(k){return qs[k];}).join(" ")+" Saved locally ("+hist.length+" reviews). Answer cheapest attack first.";
 };
 $("#rtExport").onclick=function(){if(!lastR){$("#rtOut").textContent="Build the questions first, then export.";return;}dl("pattern-observatory-red-team.json",JSON.stringify(lastR,null,2));};
}
/* 3 prediction due queue in Moat */
var mh=document.getElementById("moat");
if(mh&&!document.getElementById("dueQueue")){
 var q=document.createElement("div");q.id="dueQueue";q.className="expand-block";mh.appendChild(q);
 function due(){
  var preds=store.get("po_predictions",[]);if(!Array.isArray(preds))preds=[];
  var today=new Date();today.setHours(0,0,0,0);
  var open=preds.filter(function(p){return p&&typeof p==="object"&&String(p.verdict||"OPEN")==="OPEN";});
  function days(p){var t=Date.parse(String(p.resolveBy||""));return isNaN(t)?null:Math.round((t-today.getTime())/86400000);}
  var overdue=open.filter(function(p){var d=days(p);return d!==null&&d<0;});
  var soon=open.filter(function(p){var d=days(p);return d!==null&&d>=0&&d<=30;});
  var nodate=open.filter(function(p){return days(p)===null;});
  return{total:preds.length,open:open.length,overdue:overdue,soon:soon,nodate:nodate.length,days:days};
 }
 function renderQ(){
  var s=due();
  q.innerHTML="<h3>Prediction due queue — resolve on time, misses included</h3>"+
  '<p class="note">Local registry check: <b id="dueSummary">'+s.open+" open · "+s.overdue.length+" overdue · "+s.soon.length+" due within 30 days · "+s.nodate+" without a resolve-by date</b>. A track record only counts if every prediction is resolved, hits and misses.</p>"+
  '<div id="dueList"></div><p><button class="btn gold" id="dueRefresh" type="button">Refresh due queue</button> <button class="btn ghost" id="dueExport" type="button">Export resolution checklist</button></p><p class="note" id="dueMsg" aria-live="polite"></p>';
  var list=$("#dueList");
  var items=s.overdue.concat(s.soon);
  if(!items.length){list.textContent=s.open?"Nothing overdue or due within 30 days. Keep resolving on schedule.":"No open predictions. Register one before looking at data.";}
  else{var ul=document.createElement("ul");items.forEach(function(p){var li=document.createElement("li");var d=s.days(p);li.textContent=(d<0?("OVERDUE by "+(-d)+"d: "):("Due in "+d+"d: "))+String(p.hypothesis||"(no hypothesis text)")+" — falsification: "+String(p.falsification||"(none recorded — add one)");ul.appendChild(li);});list.appendChild(ul);}
  $("#dueRefresh").onclick=renderQ;
  $("#dueExport").onclick=function(){var s2=due();dl("pattern-observatory-resolution-checklist.json",JSON.stringify({kind:"prediction-resolution-checklist",exportedAt:new Date().toISOString(),open:s2.open,overdue:s2.overdue.length,dueWithin30Days:s2.soon.length,withoutDate:s2.nodate,checklist:["For each due prediction: supported, weakened or killed?","Record verdict + date in registry history.","Write the correction in the ledger, misses included.","Never delete a failed prediction."],note:"Local export; nothing posted or sent."},null,2));$("#dueMsg").textContent="Resolution checklist exported. Nothing was posted or sent.";};
 }
 renderQ();
}
window.__PO_LOOP10={wilsonExplorer:true,redTeam:true,dueQueue:true,totalTraps:100};
})();
