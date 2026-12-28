"use strict";
/* Loop 7: fresh calibration claims per session (unseen bank, no memorisation),
   lazy-loaded with rounds 3-5. Local only, synthetic claims, no network. */
(function(){
var esc=(window.PO&&PO.esc)||function(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});};
var store=(window.PO&&PO.store)||{get:function(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}},set:function(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
function $(s){return document.querySelector(s);}
function download(name,text){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type:"application/json"}));a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
/* [id, claim, key verdict, why] — synthetic teaching claims */
var BANK=[
["F01","Paired tumour 0 copies / normal 2 copies, RNA absent in tumour only, replicated in 3 cohorts with denominators. Claim: clean missing-page contrast.","survives","Paired contrast + replication + denominators: contrast survives audit; delivery/safety still separate."],
["F02","Blood test sensitivity 99% in late-stage cases. Claim: ready for early screening.","killed","Spectrum bias: late-stage shedding ≠ early detection; PPV at screening prevalence unshown."],
["F03","Badge peptide predicted by binding model, never measured on HLA. Claim: immune-visible.","killed","Prediction ≠ display. Measure presented peptide directly."],
["F04","Signal present in 40% of rogue cells; rest lack it. Claim: single-signal removal clears family.","weakened","Partial coverage: 60% escape route dominates; needs second signal or combination."],
["F05","Randomised, blinded, pre-registered assay: deleted cells die, intact survive, rescue restores survival. Claim: selective in this model.","survives","Controls + rescue + blinding: survives within the model; human delivery unproven."],
["F06","Ageing clock moves 5 years after supplement, function unchanged, no control arm. Claim: rejuvenation.","killed","Surrogate + no control: clock movement is not healthspan."],
["F07","MTAP deletion 42% in one cancer, 2% pooled. Claim: pooled rate guides that cancer's trial.","weakened","Pooled rate misleads per-cancer decisions; stratify by cancer type."],
["F08","Two genes each deleted in 10% marginally. Claim: co-deleted in 10%.","killed","Marginals do not give joint overlap; bounds are 0–10%."],
["F09","ctDNA negative after treatment, assay limit stated, serial samples negative 12 months. Claim: no evidence of residual disease at this limit.","survives","Carefully bounded claim: absence of evidence at stated limit, not proof of zero cells."],
["F10","Reviewers agree after seeing lead reviewer's scores. Claim: calibrated panel.","killed","Anchoring: agreement after exposure is not independent calibration."],
["F11","Drug reaches tumour rim, core concentration unmeasured. Claim: reaches every rogue cell.","weakened","Delivery identity/coverage unproven where hidden cells live."],
["F12","Subgroup p=0.03 among 40 tested, overall null, no interaction test. Claim: works in subgroup.","killed","Multiplicity without interaction/replication."],
["F13","Pre-registered prediction, timestamped before data, outcome matched within stated interval. Claim: prediction held.","survives","Timestamp + interval + outcome: exactly what a registry is for."],
["F14","Model AUC 0.92, predicted 10% group has 30% events. Claim: ready to act on absolute risk.","weakened","Discrimination without calibration misleads decisions."],
["F15","Senescence marker falls, SASP and tissue function unmeasured. Claim: zombie cells cleared.","weakened","One marker ≠ clearance; need cell counts + function."]
];
function seenIds(){var h=store.get("po_calibration",[]);var s={};
 if(Array.isArray(h))h.forEach(function(x){(x&&x.claimIds||[]).forEach(function(id){s[id]=1;});});return s;}
function pick(){var seen=seenIds();var fresh=BANK.filter(function(c){return !seen[c[0]];});
 return {claims:fresh.slice(0,5),remaining:fresh.length};}
var host=document.getElementById("expert");if(!host||document.getElementById("freshCalibration"))return;
var d=document.createElement("div");d.id="freshCalibration";d.className="expand-block fresh-cal";host.appendChild(d);
function render(){
 var p=pick();
 if(p.claims.length<5){d.innerHTML="<h3>Fresh calibration — unseen claims each session</h3>"+
  '<p class="note">Bank exhausted: '+p.remaining+' unseen of '+BANK.length+' synthetic claims left. Honest calibration now needs a new bank — repeating old claims would measure memorisation. Export history below; governance supplies fresh claims.</p>'+
  '<p><button class="btn ghost" id="freshExport" type="button">Export calibration history</button></p><p class="note" id="freshMsg" aria-live="polite"></p>';
  $("#freshExport").onclick=exportHist;return;}
 d.innerHTML="<h3>Fresh calibration — unseen claims each session</h3>"+
 '<p class="note">5 synthetic claims you have not scored before ('+p.remaining+' unseen of '+BANK.length+' in bank). Blind verdict + confidence first; key revealed after. Sessions append to the same local history the comparison above reads, with claim IDs so repeats are detectable.</p>'+
 p.claims.map(function(c,i){return '<fieldset><legend>Fresh '+(i+1)+' · '+c[0]+'</legend><p>'+esc(c[1])+'</p>'+
  '<label>Verdict <select id="freshV'+i+'"><option value="">Choose…</option><option>survives</option><option>weakened</option><option>killed</option></select></label> '+
  '<label>Confidence % <input id="freshC'+i+'" type="number" min="50" max="100" step="5" placeholder="50–100"></label></fieldset>';}).join("")+
 '<p><button class="btn gold" id="freshRun" type="button">Reveal key + score fresh session</button> '+
 '<button class="btn ghost" id="freshExport" type="button">Export calibration history</button></p>'+
 '<p class="note" id="freshMsg" aria-live="polite"></p><div id="freshOut" aria-live="polite"></div>';
 $("#freshExport").onclick=exportHist;
 $("#freshRun").onclick=function(){
  var ans=[];for(var i=0;i<5;i++){var v=$("#freshV"+i).value,c=+$("#freshC"+i).value;
   if(!v||!(c>=50&&c<=100)){$("#freshMsg").textContent="Complete fresh claim "+(i+1)+": verdict + confidence 50–100 before reveal.";return;}
   ans.push({v:v,c:c});}
  var agree=0,brier=0;
  var rows=p.claims.map(function(cl,i){var ok=ans[i].v===cl[2];if(ok)agree++;
   var pCorrect=ans[i].c/100;brier+=Math.pow(pCorrect-(ok?1:0),2);
   return "<li><b>"+cl[0]+"</b> key: "+cl[2]+" — you: "+ans[i].v+" ("+ans[i].c+"%) "+(ok?"✓":"✗")+". "+esc(cl[3])+"</li>";}).join("");
  brier=brier/5;
  var hist=store.get("po_calibration",[]);if(!Array.isArray(hist))hist=[];
  hist.push({at:new Date().toISOString(),kind:"fresh",claimIds:p.claims.map(function(c){return c[0];}),
   agreement:agree,total:5,brier:+brier.toFixed(3)});
  store.set("po_calibration",hist);
  $("#freshOut").innerHTML="<p><b>Agreement "+agree+"/5 · Brier score "+brier.toFixed(3)+"</b> (lower better). Saved locally as session "+hist.length+" with claim IDs "+p.claims.map(function(c){return c[0];}).join(", ")+". Next session draws unseen claims.</p><ul>"+rows+"</ul>"+
   '<p><button class="btn ghost" id="freshNext" type="button">Draw next unseen session</button></p>';
  $("#freshMsg").textContent="Fresh session saved. Refresh comparison above to see trend without memorisation.";
  var nx=$("#freshNext");if(nx)nx.onclick=render;
  var cc=$("#ccRefresh");if(cc)cc.click();
 };
}
function exportHist(){var h=store.get("po_calibration",[]);
 download("pattern-observatory-calibration.json",JSON.stringify({kind:"reviewer-calibration-history",exportedAt:new Date().toISOString(),sessions:Array.isArray(h)?h:[]},null,2));
 var m=$("#freshMsg");if(m)m.textContent="Calibration history exported (local blind verdicts + claim IDs only).";}
render();
window.__PO_LOOP7={freshBank:BANK.length,unseen:pick().remaining,totalTraps:100,lazy:true};
})();
