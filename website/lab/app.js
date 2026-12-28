"use strict";
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt=n=>Number(n).toLocaleString("en-IN");
const S=window.EVIDENCE_SNAPSHOT;
const GENE_NOTES={MTAP:"Missing-page candidate: deep deletion common, mutation rare. Selectivity still unproven.",CDKN2A:"Brake page often deeply deleted with MTAP neighbourhood. Normal contrast must be proven.",CDKN2B:"Neighbour brake page; co-deletion pattern, not proof of a safe signal.",BAP1:"Mutation-led candidate. Mutation ≠ displayed strange badge.",RASA1:"Mutation-led candidate; badge display and normal contrast unproven.",LATS1:"Hippo-pathway candidate; low deep-deletion share in pooled data.",LATS2:"Hippo-pathway candidate; low deep-deletion share in pooled data.",TP53:"Very frequent mutation — but good cells need TP53. Frequency ≠ safe target.",KRAS:"Driver mutation + some amplification. Allele specificity is the audit question.",EGFR:"Amplification-led. Good tissues also use EGFR — safety window is the question."};
function renderEvidence(){
  if(!S){$("#evidenceMeta").textContent="Snapshot missing — run data/fetch_snapshot.py";return;}
  const d=new Date(S.retrievedAt);
  $("#evidenceMeta").innerHTML=`<span class="tag real">ACTUAL AGGREGATE DATA</span> ${esc(S.source.name)}. Retrieved ${d.toLocaleString("en-IN",{timeZone:"Asia/Kolkata"})} IST. <a href="${S.source.portalUrl}" target="_blank" rel="noopener">cBioPortal</a> · aggregate counts only, no sample-level records stored.`;
  $("#footMeta").textContent=`Evidence snapshot retrieved ${d.toLocaleDateString("en-IN")} · ${S.studyCount} studies · aggregate counts only.`;
  $("#evidenceStats").innerHTML=[[S.studyCount,"cancer studies"],[fmt(S.totalSamples),"total samples"],[fmt(S.sequencedSamples),"sequenced samples"],[fmt(S.cnaSamples),"CNA-profiled samples"],[S.genes.length,"genes audited"]].map(([v,l])=>`<div class="stat"><b>${v}</b><span>${l}</span></div>`).join("");
  renderChart(); renderTable(); renderExplorer();
}
function renderChart(){
  const m=$("#metric").value; $("#chart").setAttribute("aria-label","Bar chart: "+$("#metric").selectedOptions[0].textContent+" by gene; exact values in the table below"); const rows=[...S.genes].sort((a,b)=>b[m]-a[m]), max=Math.max(...rows.map(r=>r[m]),0.01);
  $("#chart").innerHTML=rows.map(r=>`<div class="bar-row"><span>${r.symbol}</span><div class="bar-track"><div class="bar-fill" style="width:${Math.max(1,100*r[m]/max)}%"></div></div><b>${r[m].toFixed(2)}%</b></div>`).join("");
}
function renderTable(){
  $("#geneTable tbody").innerHTML=S.genes.map(g=>`<tr><td><b>${g.symbol}</b></td><td>${fmt(g.mutatedSamplesNonSilent)} / ${fmt(g.sequencedSamples)}</td><td>${g.mutationFrequencyPct.toFixed(2)}%</td><td>${fmt(g.deepDeletionSamples)} / ${fmt(g.cnaProfiledSamples)}</td><td>${g.deepDeletionPct.toFixed(2)}%</td><td>${g.amplificationPct.toFixed(2)}%</td><td>${esc(GENE_NOTES[g.symbol]||"")}</td></tr>`).join("");
}
function renderExplorer(){
  const sel=$("#explorerGene"); if(!sel.options.length) sel.innerHTML=S.genes.map(g=>`<option ${g.symbol==="MTAP"?"selected":""}>${g.symbol}</option>`).join("");
  const g=sel.value;
  const rows=S.perStudy.map(r=>({name:r.name.replace(" (TCGA, PanCancer Atlas)",""),...r.genes[g]})).filter(r=>r.cnaProfiled>0)
    .map(r=>({...r,pct:100*r.deepDeletion/r.cnaProfiled})).sort((a,b)=>b.pct-a.pct).slice(0,8);
  $("#explorer").innerHTML=rows.map(r=>`<div class="bar-row"><span style="grid-column:1">${esc(r.name)}</span><div class="bar-track"><div class="bar-fill" style="width:${Math.max(1,r.pct)}%"></div></div><b>${r.pct.toFixed(1)}%<br><small>${r.deepDeletion}/${r.cnaProfiled}</small></b></div>`).join("");
}
$("#metric").addEventListener("change",renderChart);
$("#explorerGene").addEventListener("change",renderExplorer);
/*Aud*/
const RUBRIC=[["specificity","Specificity","Exact signal, gene, cell population. 2 = named gene + measured state; 0 = vague “cancer marker”"],["contrast","Normal contrast","Rogue vs good difference measured. 2 = paired normal data; 1 = pooled tumour frequency only"],["reachability","Reachability","Delivery to every rogue cell. 2 = biodistribution incl. hidden sites; 0 = dish only"],["stability","Stability","Signal survives subclones / state change. 2 = clonal + longitudinal; 0 = one snapshot"],["safety","Safety window","Good-cell harm bounded. 2 = dose window vs normal tissue; 0 = assumed safe"],["falsifiability","Falsifiability","Kill test + controls defined. 2 = pre-stated result that kills it; 0 = no way to be wrong"]];
$("#rubric").innerHTML=RUBRIC.map(([id,label,hint])=>`<label>${label}<select id="r_${id}"><option value="0">0 · none</option><option value="1">1 · indirect</option><option value="2">2 · direct data</option></select><small class="note">${hint}</small></label>`).join("");
let lastCard="";
function auditScore(){
  if($("#fHypothesis").value.trim().length<8){const box=$("#auditResult");box.hidden=false;box.innerHTML='<p class="flag" role="alert"><b>Add a hypothesis first</b> — one sentence that could be wrong (at least a few words), then score it. Load the MTAP example if you want a worked starting point.</p>';$("#fHypothesis").setAttribute("aria-invalid","true");$("#fHypothesis").focus();return 0;}
  $("#fHypothesis").setAttribute("aria-invalid","false");
  const fields={hypothesis:$("#fHypothesis").value.trim(),signal:$("#fSignal").value,genes:$("#fGenes").value.trim(),contrast:$("#fContrast").value.trim(),delivery:$("#fDelivery").value.trim(),hidden:$("#fHidden").value.trim(),falsify:$("#fFalsify").value.trim()};
  const flags=[]; let completeness=0;
  const need=[["hypothesis","Hypothesis statement"],["genes","Target gene(s)"],["contrast","Rogue vs normal difference"],["delivery","Delivery route"],["hidden","Hidden-cell risk"],["falsify","Falsification test"]];
  need.forEach(([k,l])=>{ if(fields[k].length>=8) completeness+=5; else flags.push(`Missing or too thin: ${l}`); });
  let rubric=0; const detail=RUBRIC.map(([id,label])=>{const v=+$(`#r_${id}`).value; rubric+=v; if(v===0)flags.push(`No evidence yet: ${label}`); return `${label}: ${v}/2`;});
  const score=Math.round(completeness + rubric*(70/12));
  const verdict=score>=75?"READY FOR DATA AUDIT":score>=50?"PROMISING — EVIDENCE GAPS":score>=30?"EARLY — REVISE":"NOT READY — KILL OR REFRAME";
  const geneEvidence=fields.genes.split(/[,\s]+/).filter(Boolean).map(g=>{const e=S?.genes.find(x=>x.symbol===g.toUpperCase());return e?`${e.symbol}: mutation ${e.mutationFrequencyPct}% (${fmt(e.mutatedSamplesNonSilent)}/${fmt(e.sequencedSamples)}), deep deletion ${e.deepDeletionPct}% (${fmt(e.deepDeletionSamples)}/${fmt(e.cnaProfiledSamples)}) — TCGA PanCancer aggregate`:`${g}: not in v0 evidence registry`;});
  lastCard=`# Audit card — Pattern Observatory\nDate: ${new Date().toISOString()}\nScore: ${score}/100 (${verdict}) — readiness, not truth\nSignal: ${fields.signal}\nGenes: ${fields.genes||"—"}\nHypothesis: ${fields.hypothesis||"—"}\nRogue vs normal: ${fields.contrast||"—"}\nDelivery: ${fields.delivery||"—"}\nHidden-cell risk: ${fields.hidden||"—"}\nFalsification: ${fields.falsify||"—"}\nRubric: ${detail.join("; ")}\nEvidence registry: ${geneEvidence.join(" | ")||"—"}\nFlags: ${flags.join("; ")||"none"}\nSafety: research only, no diagnosis/treatment.`;
  const box=$("#auditResult"); box.hidden=false;
  box.innerHTML=`<div class="row wrap"><div class="score">${score}<small>/100</small></div><div><h3>${verdict}</h3><p class="note">Completeness ${completeness}/30 · evidence rubric ${rubric}/12 scaled to 70. Readiness ≠ truth.</p></div></div>
  ${geneEvidence.length?`<p><b>Evidence registry check:</b><br>${geneEvidence.map(esc).join("<br>")}</p>`:""}
  ${flags.length?`<p class="flag"><b>Flags:</b> ${flags.map(esc).join("; ")}</p>`:`<p class="ok"><b>No completeness flags.</b> Next: independent data audit.</p>`}
  <div class="row wrap"><button class="btn gold" id="copyCard">Copy audit card</button><button class="btn ghost" id="dlCard">Download .md</button><button class="btn ghost" id="saveLedger">Save to ledger</button></div><p id="cardMsg" class="note"></p>`;
  $("#copyCard").onclick=async()=>{try{await navigator.clipboard.writeText(lastCard);$("#cardMsg").textContent="Copied.";}catch{$("#cardMsg").textContent="Clipboard blocked — use Download.";}};
  $("#dlCard").onclick=()=>download("audit-card.md",lastCard,"text/markdown");
  $("#saveLedger").onclick=()=>{addLedger({title:fields.hypothesis.slice(0,90)||"Untitled hypothesis",type:"User audit",status:verdict,score,body:lastCard,createdAt:new Date().toISOString()});$("#cardMsg").textContent="Saved to ledger below.";};
  box.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"nearest"});box.focus({preventScroll:true});
  return score;
}
$("#auditForm").addEventListener("submit",e=>{e.preventDefault();auditScore();});
$("#loadExample").onclick=()=>{ $("#fHypothesis").value="Rogue cells with deep MTAP deletion depend on a salvage bridge that good MTAP-intact cells do not need; closing it selectively exposes rogue cells."; $("#fSignal").value="Missing page"; $("#fGenes").value="MTAP, CDKN2A"; $("#fContrast").value="Tumour 0 copies / RNA absent vs good cells 2 copies / RNA present — must be measured per cancer type, not assumed from pooled frequency."; $("#fDelivery").value="Unproven: route must reach every rogue cell including poorly perfused neighbourhoods."; $("#fHidden").value="Subclones retaining MTAP, state change, third-bridge resistance."; $("#fFalsify").value="Isogenic MTAP-deleted vs restored pairs: if restored cells die equally, or deleted cells survive via another bridge, hypothesis fails."; ["specificity","contrast","falsifiability"].forEach(id=>$(`#r_${id}`).value="1"); };
function download(name,text,type){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);}

function gene(sym){return S.genes.find(g=>g.symbol===sym);}
const CASES=()=>{const mt=gene("MTAP"),tp=gene("TP53"),eg=gene("EGFR"),ba=gene("BAP1"),cd=gene("CDKN2A");return [
["A · Missing page","syn","Tumour 0 copies, good cells 2 copies, RNA absent.","Cleanest rogue-only missing-page pattern — if measured in the actual cells, clonal, and delivery + safety are separately proven."],
["B · Half page","syn","Tumour 1 copy, good cells 1 copy, RNA half.","Trap: no rogue-vs-normal contrast. Inherited/partial signal cannot selectively identify rogue cells."],
["C · Subclone page","syn","Tumour 0 copies in 40% of sampled cells, good cells 2 copies, RNA low but present.","Partial signal: 60% of rogue family may escape. Hidden-cell risk dominates."],
["D · Shared spelling","syn","Spelling change in tumour AND good cells, RNA present.","Trap: shared/inherited difference, not rogue-only."],
["E · MTAP frequency","real",`MTAP deep deletion ${mt.deepDeletionPct}% pooled (${fmt(mt.deepDeletionSamples)}/${fmt(mt.cnaProfiledSamples)} CNA-profiled), mutation only ${mt.mutationFrequencyPct}%.`,"Real aggregate signal worth auditing — but pooled frequency proves neither per-cancer selectivity nor safety."],
["F · CDKN2A neighbourhood","real",`CDKN2A deep deletion ${cd.deepDeletionPct}% pooled; MTAP ${mt.deepDeletionPct}%. Neighbouring pages often fall together.`,"Co-deletion is a clue and a confounder: which missing page creates the dependency?"],
["G · TP53 frequency trap","real",`TP53 mutated in ${tp.mutationFrequencyPct}% of sequenced samples — the most frequent here.`,"Frequency ≠ safe target. Good cells need TP53; normal contrast and safety window fail until proven otherwise."],
["H · EGFR amplification","real",`EGFR amplification ${eg.amplificationPct}% pooled, deep deletion ${eg.deepDeletionPct}%.`,"Extra copies can be a signal, but good tissues use EGFR. Dose/safety window is the audit."],
["I · BAP1 badge claim","real",`BAP1 mutated in ${ba.mutationFrequencyPct}% of sequenced samples. Claim: therefore a strange badge is displayed.`,"Unproven leap: mutation → protein → HLA display → T-cell recognition each need evidence."],
["J · Zero in blood","syn","Blood test finds zero rogue pages after treatment. Claim: no rogue cells remain.","False proof: below detection limit, low shedding, or hidden sites can all read zero. MRD needs sensitivity + follow-up."]];};
let bench={}; try{const b=JSON.parse(localStorage.getItem("po_bench")||"{}"); if(b&&typeof b==="object"&&!Array.isArray(b))bench=Object.fromEntries(Object.entries(b).filter(([,v])=>v===0||v===1));}catch{}
function renderCases(){
  $("#cases").innerHTML=CASES().map(([t,kind,body,verdict],i)=>`<article class="card"><span class="tag ${kind==="real"?"real":"syn"}">${kind==="real"?"ACTUAL AGGREGATE DATA":"SYNTHETIC"}</span><h3>${esc(t)}</h3><p>${esc(body)}</p>
  <button class="btn ghost" data-reveal="${i}" aria-expanded="false" aria-controls="verdict${i}">Reveal audit verdict</button>
  <div class="verdict" id="verdict${i}" hidden><p>${esc(verdict)}</p><p class="note"><b>Falsify it:</b> what measurement, control, denominator or normal contrast would flip this verdict? Name it before you mark yourself.</p><div class="row"><button class="btn gold" data-mark="${i}:1" aria-pressed="${bench[i]===1}">I got it</button><button class="btn ghost" data-mark="${i}:0" aria-pressed="${bench[i]===0}">I missed</button></div></div></article>`).join("");
  $$("[data-reveal]").forEach(b=>b.onclick=()=>{$(`#verdict${b.dataset.reveal}`).hidden=false;b.setAttribute("aria-expanded","true");b.hidden=true;});
  $$("[data-mark]").forEach(b=>b.onclick=()=>{const[i,v]=b.dataset.mark.split(":");bench[i]=+v;try{localStorage.setItem("po_bench",JSON.stringify(bench));}catch{} $$("[data-mark]").forEach(x=>{if(x.dataset.mark.startsWith(i+":"))x.setAttribute("aria-pressed",String(x===b));});benchScore();});
  benchScore();
}
function benchScore(){const v=Object.values(bench);$("#benchScore").textContent=v.length?`Your benchmark: ${v.reduce((a,b)=>a+b,0)}/${v.length} marked.`:"";}
renderCases();
/*Sim*/
const SLIDERS=[["rogueFraction","Rogue fraction in blood signal",0.00001,0.05,0.001,0.00001,v=>(v*100).toFixed(3)+"%"],
["shedding","Shedding efficiency",0.01,1,0.3,0.01,v=>Math.round(v*100)+"%"],
["limit","Detection limit (molecules)",1,50,5,1,v=>v],
["fpr","False-positive rate per molecule",0,0.00005,0.000002,0.000001,v=>(v*1000000).toFixed(0)+" / million"],
["coverage","Delivery coverage",0,1,0.8,0.01,v=>Math.round(v*100)+"%"],
["hidden","Hidden / sleeping fraction",0,0.9,0.2,0.01,v=>Math.round(v*100)+"%"],
["initial","Initial rogue cells",1000000,10000000000,1000000000,1000000,v=>fmt(v)]];
$("#sliders").innerHTML=SLIDERS.map(([id,l,min,max,val,step])=>`<div class="slider"><label>${l} <output id="o_${id}" for="s_${id}"></output><input type="range" id="s_${id}" min="${min}" max="${max}" value="${val}" step="${step}"></label></div>`).join("");
function poissonAtLeast(lambda,k){ if(lambda<=0)return 0; let term=Math.exp(-lambda),sum=term; for(let i=1;i<k;i++){term*=lambda/i;sum+=term;} return Math.max(0,Math.min(1,1-sum)); }
function simulate(){
  const v={}; SLIDERS.forEach(([id,,,,,,f])=>{v[id]=+$(`#s_${id}`).value;$(`#o_${id}`).textContent=f(v[id]);});
  const N=1000000, lambda=N*v.rogueFraction*v.shedding, lambdaF=N*v.fpr;
  const pDet=poissonAtLeast(lambda,v.limit), pFalse=poissonAtLeast(lambdaF,v.limit);
  const residual=v.initial*(1-v.coverage*(1-v.hidden));
  $("#simOut").innerHTML=`<div>Expected rogue molecules in sample<br><b>${lambda.toFixed(1)}</b></div>
  <div>Detection probability<br><b>${(pDet*100).toFixed(1)}%</b></div>
  <div>False-alarm probability<br><b>${(pFalse*100).toFixed(2)}%</b> <span class="note">(expected false molecules ${lambdaF.toFixed(1)})</span></div>
  <div>Residual rogue cells — optimistic bound<br><b>${fmt(Math.round(residual))}</b></div>
  <p class="note">${pDet<0.5?"⚠ More likely to miss than detect at these settings. Zero in blood would prove little.":"Detection likely at these settings — still not proof of zero remaining cells."}</p>`;
  return {lambda,pDet,pFalse,residual};
}
SLIDERS.forEach(([id])=>$(`#s_${id}`).addEventListener("input",simulate)); simulate();
/*Led*/
const SEED=[
{title:"Missing-page audit signal: can rogue-only deletion be queried safely?",type:"Research question",status:"OPEN",body:"Simulation Case 1 A–D. Falsification: good cells answer unsafely, or rogue subclones escape.",createdAt:"2026-12-27"},
{title:"Strange badge + HLA tray: what if rogue cell hides both?",type:"Research question",status:"OPEN",body:"Lesson 6 question. Mutation, display and recognition are separate evidence steps.",createdAt:"2026-12-27"},
{title:"Blood observability: zero rogue pages ≠ zero rogue cells",type:"Research question",status:"OPEN",body:"cfDNA/ctDNA/MRD sensitivity, shedding and hidden sites must be quantified.",createdAt:"2026-12-27"},
{title:"Ageing stamps: restore worn stem-cell stamps without waking rogue families?",type:"Research question",status:"OPEN",body:"Lesson 8 question. Regeneration vs cancer-risk trade-off.",createdAt:"2026-12-27"}];
function cleanLedger(a){return (Array.isArray(a)?a:[]).filter(e=>e&&typeof e==="object"&&String(e.title||"").trim()).map(e=>({id:e.id,title:String(e.title),type:String(e.type||"Notebook"),status:String(e.status||"OPEN"),score:Number.isFinite(+e.score)&&e.score!=null?+e.score:null,body:String(e.body||""),createdAt:String(e.createdAt||e.created||""),tags:Array.isArray(e.tags)?e.tags.map(String):[],history:Array.isArray(e.history)?e.history.filter(h=>h&&typeof h==="object").map(h=>({at:String(h.at||""),note:String(h.note||"")})):[]}));}
function readLedger(){try{return cleanLedger(JSON.parse(localStorage.getItem("po_ledger")||"[]"));}catch{return[];}}
let userLedger=readLedger();
function renderLedger(){
  userLedger=readLedger(); const all=[...userLedger,...SEED];
  $("#ledgerList").innerHTML=all.map(e=>`<article class="card"><span class="tag ${e.type==="User audit"?"live":"next"}">${esc(e.type)}</span> <span class="tag later">${esc(e.status)}${e.score!=null?" · "+esc(e.score)+"/100":""}</span><h3>${esc(e.title)}</h3><p>${esc(String(e.body).slice(0,320))}</p><p class="note">${esc(e.createdAt||"")}</p></article>`).join("");
}
function addLedger(e){userLedger=readLedger();userLedger.unshift(e);try{localStorage.setItem("po_ledger",JSON.stringify(userLedger));}catch{} renderLedger();document.dispatchEvent(new CustomEvent("po-ledger-changed"));}
$("#exportLedger").onclick=()=>download("pattern-observatory-ledger.json",JSON.stringify({exportedAt:new Date().toISOString(),entries:[...readLedger(),...SEED]},null,1),"application/json");
$("#importLedger").addEventListener("change",async e=>{const file=e.target.files&&e.target.files[0];e.target.value="";if(!file)return;try{const j=JSON.parse(await file.text());const entries=Array.isArray(j)?j:j.entries;if(!Array.isArray(entries))throw new Error("No entries array in that file");const seedTitles=new Set(SEED.map(x=>x.title));const seen=new Set();userLedger=cleanLedger(entries).filter(x=>!seedTitles.has(x.title)).filter(x=>{const k=x.title+"|"+x.createdAt;if(seen.has(k))return false;seen.add(k);return true;});localStorage.setItem("po_ledger",JSON.stringify(userLedger));renderLedger();document.dispatchEvent(new CustomEvent("po-ledger-changed"));$("#ledgerMsg").textContent=`Imported ${userLedger.length} entries (seed entries and duplicates skipped).`;}catch(err){$("#ledgerMsg").textContent="Import failed: "+err.message+" — your existing ledger was not changed.";}});
renderLedger();document.addEventListener("po-ledger-changed",renderLedger);

const MODULES=[
["Cancer Data Atlas","LIVE IN V1","live","Aggregate TCGA evidence registry above; per-cancer explorer.","More public cohorts, DepMap/CCLE, ctDNA study registry — licence-checked.","Free core; paid team workspaces/reports later.","Aggregate only; provenance + uncertainty on every number."],
["Simulation Arena","LIVE IN V1","live","Benchmark cases + observability simulator above.","Community cases, scored leaderboards by reasoning quality.","Free; paid cohorts/workshops later.","Synthetic labelled; never clinical prediction."],
["Lab Notebook OS / Audit Ledger","LIVE IN V1","live","Browser ledger with export/import JSON above.","Accounts, versioned verdicts, corrections, team review.","Paid team workspace is the main later revenue.","No patient data; audit trail immutable by design later."],
["Experiment Designer","LIVE IN V1","live","Audit form already forces falsification + controls.","Assay templates, control checklists, cost/power calculators from real quotes.","Paid reports / team tier.","No lab work without safety, ethics and expert review."],
["Paper Audit Engine","LIVE IN V1","live","Checklist seed: claim, data, controls, uncertainty, falsification.","Paper claim extraction with source-linked verdicts.","Paid audits for teams; free public audits build trust.","No defamation: evidence-linked, right of reply."],
["Ageing Platform Monitor","LIVE IN V1","live","Lesson 8 stamp question seeded in ledger.","Public ageing datasets: stem-cell, senescence, epigenetic clocks — aggregate only.","Course/community bundle.","No longevity product claims without validation."],
["Course + Certification","LIVE IN V1","live","25-lesson map exists on main site; Audit Lab is the practical.","Cancer Biology for Engineers: lessons + benchmark + audited project.","Paid cohort/certificate; free lessons stay free.","Certificate = audit skill, never medical qualification."],
["API","GATED / STATIC","next","Snapshot JSON/CSV + scoring rubric are API-shaped already.","Benchmark/evidence/audit-scoring API with keys and rate limits.","Usage-based team pricing.","Versioned data, provenance in every response."],
["Expert Review Marketplace","GATED / STATIC","next","Not built. Governance first.","Verified biologists/doctors/engineers review audits.","Review fees, platform share.","Conflict disclosure, credentials, no patient advice."],
["Diagnostics Research Copilot","GATED / STATIC","next","Not built. Research copilot only, with partners.","Partner labs, validated assays, regulatory path.","Partner/enterprise licensing.","Hard gate: validation, governance, regulation before any diagnostic use."]];
$("#modules").innerHTML=MODULES.map(([t,st,cls,now,data,money,safety])=>`<article class="card"><span class="tag ${cls}">${st}</span><h3>${esc(t)}</h3><p><b>Now:</b> ${esc(now)}</p><p><b>Data needed:</b> ${esc(data)}</p><p><b>Monetisation:</b> ${esc(money)}</p><p><b>Safety gate:</b> ${esc(safety)}</p></article>`).join("");
renderEvidence();
window.__PO_TEST={auditScore,simulate,poissonAtLeast,snapshot:S,cases:CASES().length,modules:MODULES.length};
