"use strict";
(function(){
 const host=document.querySelector("#mod-moat"); if(!host)return;
 const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
 const store={get(k,d){try{const v=JSON.parse(localStorage.getItem(k));if(v==null)return d;if(Array.isArray(d))return Array.isArray(v)?v:d;if(d&&typeof d==="object")return(v&&typeof v==="object"&&!Array.isArray(v))?v:d;return v}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
 async function fingerprint(text){
  try{const buf=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(text));
   return [...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,"0")).join("").slice(0,32);}
  catch{let h=5381;for(const c of text)h=((h<<5)+h+c.charCodeAt(0))>>>0;return "fnv-"+h.toString(16);}
 }
 let preds=store.get("po_predictions",[]).filter(p=>p&&typeof p==="object").map(p=>({hypothesis:String(p.hypothesis||""),outcome:String(p.outcome||""),falsification:String(p.falsification||""),resolveBy:String(p.resolveBy||""),createdAt:String(p.createdAt||""),verdict:String(p.verdict||"OPEN"),fingerprint:String(p.fingerprint||""),history:Array.isArray(p.history)?p.history.filter(h=>h&&typeof h==="object").map(h=>({at:String(h.at||""),note:String(h.note||"")})):[]}));
 const bench=store.get("po_bench",{}), arena2=store.get("po_arena2",{});
 const numSum=o=>Object.values(o&&typeof o==="object"?o:{}).reduce((a,b)=>a+(b===1?1:0),0); const bScore=numSum(bench), aScore=numSum(arena2);
 const ledger=store.get("po_ledger",[]), course=store.get("po_course_progress",store.get("po-course",{}));
 const courseDone=Array.isArray(course)?course.length:(course&&typeof course==="object"?Object.values(course).filter(Boolean).length:0);
 const calcPoints=()=>bScore*10+aScore*10+preds.length*25+ledger.length*15+courseDone*5; let points=calcPoints();
 const S=window.EVIDENCE_SNAPSHOT;
 host.innerHTML=`
 <div class="stats">
  <div class="stat"><b id="moatPoints">${points}</b><span>reputation points (local)</span></div>
  <div class="stat"><b>${bScore+aScore}</b><span>benchmark cases correct</span></div>
  <div class="stat"><b id="moatPredCount">${preds.length}</b><span>predictions registered</span></div>
  <div class="stat"><b>${ledger.length}</b><span>ledger entries</span></div>
  <div class="stat"><b>v1</b><span>dataset snapshot ${S?esc(String(S.retrievedAt).slice(0,10)):""}</span></div>
 </div>
 <p class="note"><span class="tag real">PROVENANCE</span> Evidence: cBioPortal / TCGA PanCancer Atlas aggregate · retrieved ${S?esc(S.retrievedAt):"—"} · versioned snapshot <code>data/evidence-snapshot.json</code> · synthetic cases labelled. Fingerprints below are local SHA-256 hashes — tamper-evident on this device, not a public blockchain/timestamp authority.</p>
 <div class="panel"><h3>Prediction registry — say it before you know it</h3>
 <form id="predForm" class="grid2">
  <label>Hypothesis<input id="predHyp" required placeholder="MTAP-deleted cells depend on salvage bridge"></label>
  <label>Predicted outcome<input id="predOut" required placeholder="Deleted cells die, restored survive"></label>
  <label>Falsification<input id="predFals" required placeholder="Restored cells die equally"></label>
  <label>Resolve by<input id="predDate" type="date"></label>
  <div class="wide row wrap"><button class="btn gold">Register prediction</button><span class="note" id="predMsg" aria-live="polite"></span></div>
 </form><div id="predList" class="grid"></div></div>
 <div class="panel"><h3>Benchmark leaderboard (local)</h3>
 <p>Round 1: <b>${bScore}</b> correct · Round 2: <b>${aScore}</b> correct · Reputation: <b id="moatPoints2">${points} pts</b> <span class="note">(10/case, 25/prediction, 15/ledger entry, 5/lesson — local only, no public ranking yet)</span></p>
 <div class="progress" role="progressbar" aria-valuenow="${Math.min(100,points/5)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.min(100,points/5)}%"></i></div>
 <p class="note">Moat seed: public audit record + predictions + corrections accumulate. Competitors can copy features; they cannot copy a years-long honest record.</p>
 <div class="row wrap"><button class="btn ghost" id="shareCard">Download shareable audit card</button><button class="btn ghost" id="exportMoat">Export moat record JSON</button></div></div>`;
 function render(){ points=calcPoints(); const mp=document.querySelector("#moatPoints"),mp2=document.querySelector("#moatPoints2"),mc=document.querySelector("#moatPredCount"); if(mp)mp.textContent=points; if(mp2)mp2.textContent=points+" pts"; if(mc)mc.textContent=preds.length;
  document.querySelector("#predList").innerHTML=preds.map((p,i)=>`<article class="card"><span class="tag ${p.verdict==="SUPPORTED"?"real":p.verdict==="REFUTED"?"syn":"next"}">${esc(p.verdict||"OPEN")}</span>
   <h3>${esc(p.hypothesis)}</h3><p><b>Predicted:</b> ${esc(p.outcome)}<br><b>Falsified if:</b> ${esc(p.falsification)}</p>
   <p class="note">${esc(p.createdAt)}${p.resolveBy?" · resolve by "+esc(p.resolveBy):""}<br>⛓ fingerprint <code>${esc(p.fingerprint)}</code></p>
   ${p.history?.length?`<p class="note">History: ${p.history.map(h=>esc(h.at+" "+h.note)).join("; ")}</p>`:""}
   <div class="row wrap"><button class="btn ghost" data-verdict="${i}:SUPPORTED">Supported</button><button class="btn ghost" data-verdict="${i}:REFUTED">Refuted</button></div></article>`).join("")||`<div class="empty">No predictions yet. Register one before the experiment — that is the moat.</div>`;
  document.querySelectorAll("[data-verdict]").forEach(b=>b.onclick=()=>{const[i,v]=b.dataset.verdict.split(":");preds[i].verdict=v;preds[i].history=[...(preds[i].history||[]),{at:new Date().toISOString().slice(0,10),note:"verdict "+v}];store.set("po_predictions",preds);render();});
 }
 document.querySelector("#predForm").addEventListener("submit",async e=>{
  e.preventDefault();
  if(!predHyp.value.trim()||!predOut.value.trim()||!predFals.value.trim()){document.querySelector("#predMsg").textContent="Fill hypothesis, predicted outcome and falsification — spaces alone do not count.";return;}
  const p={hypothesis:predHyp.value.trim(),outcome:predOut.value.trim(),falsification:predFals.value.trim(),resolveBy:predDate.value,createdAt:new Date().toISOString(),verdict:"OPEN",history:[]};
  p.fingerprint=await fingerprint(JSON.stringify(p));
  preds.unshift(p);store.set("po_predictions",preds);render();
  document.querySelector("#predMsg").textContent="Registered · fingerprint "+p.fingerprint;e.target.reset();
 });
 const dl=(n,t,ty)=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:ty}));a.download=n;a.click();};
 document.querySelector("#shareCard").onclick=()=>dl("pattern-observatory-audit-card.md",`# Pattern Observatory — Audit Card\nReputation (local): ${points} pts\nBenchmark correct: ${bScore+aScore}\nPredictions: ${preds.length} (${preds.filter(p=>p.verdict==="SUPPORTED").length} supported, ${preds.filter(p=>p.verdict==="REFUTED").length} refuted)\nLedger entries: ${ledger.length}\nDataset: TCGA PanCancer aggregate snapshot ${S?S.retrievedAt:""}\nRule: hypothesis must survive research-data audit. Research only, no medical advice.\n`,"text/markdown");
 document.querySelector("#exportMoat").onclick=()=>dl("moat-record.json",JSON.stringify({exportedAt:new Date().toISOString(),points,predictions:preds,ledgerCount:ledger.length,datasetVersion:"v1",provenance:S?.source},null,1),"application/json");
 render();
 window.__PO_MOAT={points,predictions:preds.length};
})();
