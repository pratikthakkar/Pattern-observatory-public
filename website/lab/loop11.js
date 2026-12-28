"use strict";
/* Loop 11: multiplicity explorer, causal-role checker, evidence-freshness queue.
   Local only, transparent maths/rules, no contact/publish/payment. */
(function(){
var store=(window.PO&&PO.store)||{get:function(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}},set:function(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
function $(s){return document.querySelector(s);}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function dl(name,text){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type:"application/json"}));a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
/* 1 multiplicity explorer in Experiment */
var eh=document.getElementById("experiment");
if(eh&&!document.getElementById("multiplicityExplorer")){
 var d=document.createElement("div");d.id="multiplicityExplorer";d.className="expand-block";eh.appendChild(d);
 d.innerHTML="<h3>Multiplicity explorer — many questions, some false alarms</h3>"+
 '<p class="note">If every test is truly null and independent, testing m questions at alpha each gives family-wise false-alarm risk 1−(1−alpha)^m. Bonferroni uses alpha/m per test; Benjamini–Hochberg controls false-discovery rate instead (rank-dependent, not a single threshold). Pre-register the primary endpoint — correction after peeking is weaker.</p>'+
 '<label for="multM">Number of tests m</label><input id="multM" type="number" min="1" max="100000" step="1" value="20">'+
 '<label for="multAlpha">Alpha per test</label><input id="multAlpha" type="number" min="0.0001" max="0.5" step="0.01" value="0.05">'+
 '<p><button class="btn gold" id="multRun" type="button">Compute false-alarm risk</button> <button class="btn ghost" id="multExport" type="button">Export multiplicity check</button></p><div id="multOut" aria-live="polite"></div>';
 var lastM=null;
 $("#multRun").onclick=function(){
  var m=Number($("#multM").value),a=Number($("#multAlpha").value),out=$("#multOut");
  if(!Number.isInteger(m)||m<1||m>100000||!(a>0&&a<1)){out.textContent="Enter whole m ≥ 1 and alpha between 0 and 1 (e.g. 0.05).";lastM=null;return;}
  var fwer=1-Math.pow(1-a,m),exp=m*a,bonf=a/m;
  lastM={kind:"multiplicity-check",at:new Date().toISOString(),tests:m,alpha:a,familyWiseFalseAlarm:fwer,expectedFalsePositivesUnderGlobalNull:exp,bonferroniAlpha:bonf,caveat:"Assumes independent tests and global null; correlated tests differ. Correction does not rescue peeking or endpoint switching."};
  out.textContent=m+" tests at alpha "+a+": family-wise false-alarm risk "+(100*fwer).toFixed(1)+"% · expected false positives under global null "+exp.toFixed(2)+
   " · Bonferroni per-test alpha "+bonf.toPrecision(3)+". Ask: which endpoint was primary before data arrived, and does the headline survive correction?";
 };
 $("#multExport").onclick=function(){if(!lastM){$("#multOut").textContent="Compute first, then export.";return;}dl("pattern-observatory-multiplicity-check.json",JSON.stringify(lastM,null,2));};
}
/* 2 causal-role checker in Audit */
var ah=document.getElementById("audit");
if(ah&&!document.getElementById("causalRoles")){
 var c=document.createElement("div");c.id="causalRoles";c.className="expand-block";ah.appendChild(c);
 var roles=[["confounder","Confounder — causes both exposure and outcome (e.g. age, batch, site)"],
  ["mediator","Mediator — lies on the causal path exposure → mediator → outcome"],
  ["collider","Collider — common effect of exposure and outcome (e.g. selected/hospitalised/sampled)"],
  ["proxy","Proxy — measures a stand-in, not the displayed biology"],
  ["competing","Competing event — death/other event prevents the outcome"]];
 c.innerHTML="<h3>Causal-role checker — adjust, do not adjust, or measure directly?</h3>"+
 '<p class="note">Tick each role present in your design. The same variable name can change role by question — draw the arrows before choosing covariates. Local only; nothing is sent.</p>'+
 '<label for="crQuestion">Causal question</label><textarea id="crQuestion" rows="2" placeholder="e.g. Does closing the salvage bridge cause rogue-cell death, or only mark sicker tumours?"></textarea>'+
 roles.map(function(r){return '<label class="check"><input type="checkbox" data-cr="'+r[0]+'"> '+r[1]+"</label>";}).join("")+
 '<p><button class="btn gold" id="crRun" type="button">Build adjustment guidance</button> <button class="btn ghost" id="crExport" type="button">Export causal-role check</button></p><div id="crOut" aria-live="polite"></div>';
 var guide={confounder:"ADJUST / stratify / randomise: pre-exposure confounders must be balanced or modelled, with overlap shown.",
  mediator:"DO NOT adjust for the total effect: adjusting a mediator blocks part of the effect you claim (report direct effect separately only if that is the question).",
  collider:"DO NOT condition on a collider: selection on a common effect invents associations (check sampling/hospitalisation/sequencing selection).",
  proxy:"MEASURE DIRECTLY: validate proxy against displayed molecule/function in the same cells; prediction is not display.",
  competing:"MODEL competing risks: censoring death as non-informative overstates benefit; report cumulative incidence."};
 var lastC=null;
 $("#crRun").onclick=function(){
  var q=$("#crQuestion").value.trim(),out=$("#crOut"),picked=[];
  c.querySelectorAll("[data-cr]").forEach(function(x){if(x.checked)picked.push(x.getAttribute("data-cr"));});
  if(!q){out.textContent="Write the causal question first — roles depend on the arrows.";lastC=null;return;}
  if(!picked.length){out.textContent="Tick at least one role. No confounder, mediator, collider, proxy or competing event is itself a claim to defend.";lastC=null;return;}
  lastC={kind:"causal-role-check",at:new Date().toISOString(),question:q,roles:picked,guidance:picked.map(function(k){return guide[k];}),note:"Rule-based teaching guidance, not a causal identification proof."};
  var hist=store.get("po_causal",[]);if(!Array.isArray(hist))hist=[];hist.push(lastC);store.set("po_causal",hist);
  out.textContent="Adjustment guidance ("+picked.length+"): "+picked.map(function(k){return guide[k];}).join(" ")+" Saved locally ("+hist.length+" checks).";
 };
 $("#crExport").onclick=function(){if(!lastC){$("#crOut").textContent="Build guidance first, then export.";return;}dl("pattern-observatory-causal-role-check.json",JSON.stringify(lastC,null,2));};
}
/* 3 evidence-freshness queue in Ledger */
var lh=document.getElementById("ledger");
if(lh&&!document.getElementById("freshnessQueue")){
 var f=document.createElement("div");f.id="freshnessQueue";f.className="expand-block";lh.appendChild(f);
 function scan(){
  var entries=store.get("po_ledger",[]);if(!Array.isArray(entries))entries=[];
  var now=Date.now(),rows=entries.filter(function(e){return e&&typeof e==="object"&&String(e.title||"").trim();}).map(function(e){
   var t=Date.parse(String(e.createdAt||e.created||"")),age=isNaN(t)?null:Math.floor((now-t)/86400000);
   var hist=Array.isArray(e.history)?e.history:[],last=hist.length?Date.parse(String(hist[hist.length-1].at||"")):NaN;
   var since=isNaN(last)?age:Math.floor((now-last)/86400000);
   return{title:String(e.title),status:String(e.status||"OPEN"),ageDays:age,daysSinceUpdate:since};
  });
  var stale=rows.filter(function(r){return r.daysSinceUpdate!==null&&r.daysSinceUpdate>180&&!/CORRECTED|KILLED|CLOSED/i.test(r.status);});
  var ageing=rows.filter(function(r){return r.daysSinceUpdate!==null&&r.daysSinceUpdate>90&&r.daysSinceUpdate<=180&&!/CORRECTED|KILLED|CLOSED/i.test(r.status);});
  var nodate=rows.filter(function(r){return r.ageDays===null;});
  return{rows:rows,stale:stale,ageing:ageing,nodate:nodate};
 }
 function renderF(){
  var s=scan();
  f.innerHTML="<h3>Evidence-freshness queue — old audits need re-audit, not reverence</h3>"+
  '<p class="note">Local ledger check: <b id="freshQSummary">'+s.rows.length+" entries · "+s.stale.length+" stale (&gt;180d, still open) · "+s.ageing.length+" ageing (91–180d) · "+s.nodate.length+" without a date</b>. New data can kill an old verdict; schedule re-audit, keep corrections visible.</p>"+
  '<ul id="freshQList">'+s.stale.concat(s.ageing).slice(0,10).map(function(r){return "<li>"+esc(r.title)+" — "+esc(r.status)+", "+r.daysSinceUpdate+"d since update: re-audit against newest data.</li>";}).join("")+"</ul>"+
  '<p><button class="btn gold" id="freshQRefresh" type="button">Refresh freshness queue</button> <button class="btn ghost" id="freshQExport" type="button">Export re-audit queue</button></p><p class="note" id="freshQMsg" aria-live="polite"></p>';
  $("#freshQRefresh").onclick=function(){renderF();$("#freshQMsg").textContent="Freshness queue refreshed from local ledger.";};
  $("#freshQExport").onclick=function(){
   var s2=scan();
   dl("pattern-observatory-reaudit-queue.json",JSON.stringify({kind:"evidence-freshness-queue",at:new Date().toISOString(),thresholds:{ageingDays:90,staleDays:180},stale:s2.stale,ageing:s2.ageing,undated:s2.nodate.length,note:"Local queue only; no re-audit was sent or scheduled externally."},null,2));
   $("#freshQMsg").textContent="Re-audit queue exported.";
  };
 }
 renderF();
 document.addEventListener("po-ledger-changed",renderF);
}
})();
