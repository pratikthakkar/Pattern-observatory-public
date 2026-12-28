"use strict";
(function(){
window.PO=window.PO||{};
PO.esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
PO.download=(name,text,type="text/plain")=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);};
PO.store={get(k,d){try{const v=JSON.parse(localStorage.getItem(k));if(v==null)return d;if(Array.isArray(d))return Array.isArray(v)?v:d;if(d&&typeof d==="object")return(v&&typeof v==="object"&&!Array.isArray(v))?v:d;return v;}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}};
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], esc=PO.esc, S=window.EVIDENCE_SNAPSHOT;
(function(){
 const host=$("#atlasTools"); if(!host||!S)return;
 host.innerHTML=`<div class="row wrap"><label>Search gene/cancer <input id="atlasQ" placeholder="MTAP or glioblastoma"></label>
 <label>Compare gene A <select id="cmpA">${S.genes.map(g=>`<option>${g.symbol}</option>`).join("")}</select></label>
 <label>Compare gene B <select id="cmpB">${S.genes.map((g,i)=>`<option ${i==9?"selected":""}>${g.symbol}</option>`).join("")}</select></label>
 <button class="btn ghost" id="dlCsv">Download CSV</button><button class="btn ghost" id="dlJson">Download JSON</button></div>
 <div id="atlasOut" aria-live="polite"></div><p class="note">Provenance: ${esc(S.source.name)} · retrieved ${esc(S.retrievedAt)} · aggregate counts only. ${esc(S.source.caveat||S.source.definitions?.caveat||"Pan-cancer pooling: orientation only.")}</p>`;
 function render(){
  const q=$("#atlasQ").value.trim().toLowerCase();
  const genes=S.genes.filter(g=>!q||g.symbol.toLowerCase().includes(q));
  const cancers=(S.perStudy||[]).filter(r=>q&&r.name.toLowerCase().includes(q)).slice(0,8);
  const A=S.genes.find(g=>g.symbol===$("#cmpA").value),B=S.genes.find(g=>g.symbol===$("#cmpB").value);
  const row=(l,a,b)=>`<tr><td>${l}</td><td>${a}</td><td>${b}</td></tr>`;
  $("#atlasOut").innerHTML=`<p class="note">${genes.length} gene(s) match. ${cancers.length?("Cancers: "+cancers.map(c=>esc(c.name.replace(" (TCGA, PanCancer Atlas)",""))).join(", ")):""}</p>
  <div class="tablewrap"><table style="min-width:520px"><thead><tr><th>Metric</th><th>${A.symbol}</th><th>${B.symbol}</th></tr></thead><tbody>
  ${row("Mutation %",A.mutationFrequencyPct+"%",B.mutationFrequencyPct+"%")}${row("Deep deletion %",A.deepDeletionPct+"%",B.deepDeletionPct+"%")}${row("Amplification %",A.amplificationPct+"%",B.amplificationPct+"%")}
  ${row("Mutated / sequenced",A.mutatedSamplesNonSilent+"/"+A.sequencedSamples,B.mutatedSamplesNonSilent+"/"+B.sequencedSamples)}
  ${row("Deep-del / CNA",A.deepDeletionSamples+"/"+A.cnaProfiledSamples,B.deepDeletionSamples+"/"+B.cnaProfiledSamples)}</tbody></table></div>`;
  $$("#geneTable tbody tr").forEach(tr=>{tr.style.display=!q||tr.cells[0].textContent.toLowerCase().includes(q)?"":"none";});
 }
 ["atlasQ","cmpA","cmpB"].forEach(id=>$("#"+id).addEventListener("input",render)); render();
 $("#dlCsv").onclick=()=>{const head="symbol,mutationPct,deepDeletionPct,amplificationPct,mutated,sequenced,deepDel,cnaProfiled\n";PO.download("evidence-snapshot.csv",head+S.genes.map(g=>[g.symbol,g.mutationFrequencyPct,g.deepDeletionPct,g.amplificationPct,g.mutatedSamplesNonSilent,g.sequencedSamples,g.deepDeletionSamples,g.cnaProfiledSamples].join(",")).join("\n"),"text/csv");};
 $("#dlJson").onclick=()=>PO.download("evidence-snapshot.json",JSON.stringify(S,null,1),"application/json");
})();
/*Ar*/
(function(){
 const host=$("#arenaExtra"); if(!host)return;
 const CASES=[
 ["K · RNA absent, DNA present","syn","DNA page present in rogue and good cells, but rogue RNA absent, good RNA present.","Configuration/bookmark signal, not missing page. Audit must measure RNA/protein, and reversibility is escape risk."],
 ["L · Badge without police","syn","Strange badge displayed, but T cells exhausted and neighbourhood calms them.","Display ≠ killing. Neighbourhood + police state are separate audit layers."],
 ["M · Third bridge","syn","Closing bridge 1 kills 90% rogue cells; survivors upregulate bridge 3.","Resistance selection. Residual + evolution must be in the design, not surprise."],
 ["N · Ageing stamp","syn","Old stem stamp prints fewer, error-prone daughters; no rogue family found.","Platform decline, not automatically cancer. Repair vs waking rogue risk."],
 ["O · Prevalence trap","syn","Assay 99% sensitive, 99% specific, condition prevalence 0.1%. Most positives are false.","PPV collapses at low prevalence. Use Diagnostics calculator."],
 ["P · Delivery mirage","syn","Signal perfect in dish; in body only 30% of rogue neighbourhood reached.","Reachability fails. Dish selectivity ≠ body selectivity."],["Q · Stage mix","syn","Signal strong in late-stage samples, absent early. Claim: early detection works.","Stage-mix trap. Stratify by stage; early sensitivity separate."],
 ["R · Gene length","syn","Long gene mutated often in every cohort. Claim: driver.","Length/background mutation trap. Compare expected rate."],
 ["S · Batch effect","syn","Rogue samples processed Monday, good Friday; signal separates perfectly.","Batch confound. Randomise/blind processing."],
 ["T · Multiplicity","syn","10,000 signals tested, one p=0.04. Claim: discovery.","Multiple-testing trap. Correct + replicate."],
 ["U · Leakage","syn","Model trained and tested on same patients, 99% accurate.","Leakage trap. Held-out validation required."],
 ["V · Lead time","syn","Earlier detection, same death date. Claim: lives saved.","Lead-time bias. Mortality endpoint needed."],
 ["W · Ancestry panel","syn","Badge panel built in one ancestry, applied globally.","Representation trap. HLA diversity audit."],
 ["X · Era drift","syn","Old cohort treated differently; signal predicts outcome.","Era/treatment confound. Adjust + contemporary cohort."],
 ["Y · Paired probe drift","syn","Tumour probe rises, normal probe also rises, difference flat.","Paired observability: difference cancels body noise; drift calibration is hard part."]];
 let marks=Object.fromEntries(Object.entries(PO.store.get("po_arena2",{})).filter(([,v])=>v===0||v===1));
 host.innerHTML=`<h3>Arena round 2 — 15 more traps (25 total with round 1)</h3><p class="note" id="arena2Score"></p><div class="grid">${CASES.map(([t,k,b,v],i)=>`<article class="card"><span class="tag syn">SYNTHETIC</span><h3>${esc(t)}</h3><p>${esc(b)}</p><button class="btn ghost" data-r2="${i}" aria-expanded="false" aria-controls="v2_${i}">Reveal verdict</button><div class="verdict" id="v2_${i}" hidden><p>${esc(v)}</p><p class="note"><b>Falsify it:</b> what measurement, control, denominator or normal contrast would flip this verdict? Name it before you mark yourself.</p><div class="row"><button class="btn gold" data-m2="${i}:1" aria-pressed="${marks[i]===1}">I got it</button><button class="btn ghost" data-m2="${i}:0" aria-pressed="${marks[i]===0}">I missed</button></div></div></article>`).join("")}</div>`;
 const score=()=>{const v=Object.values(marks);$("#arena2Score").textContent=v.length?`Round 2: ${v.reduce((a,b)=>a+b,0)}/${v.length} marked (saved locally).`:"Progress saved locally.";};
 $$("[data-r2]").forEach(b=>b.onclick=()=>{$("#v2_"+b.dataset.r2).hidden=false;b.setAttribute("aria-expanded","true");b.hidden=true;});
 $$("[data-m2]").forEach(b=>b.onclick=()=>{const[i,v]=b.dataset.m2.split(":");marks[i]=+v;PO.store.set("po_arena2",marks);$$("[data-m2]").forEach(x=>{if(x.dataset.m2.startsWith(i+":"))x.setAttribute("aria-pressed",String(x===b));});score();}); score();
})();

(function(){
 const host=$("#ledgerCrud"); if(!host)return;
 host.innerHTML=`<form id="ledForm" class="panel grid2"><label>Title<input id="ledTitle" required></label>
 <label>Status<select id="ledStatus"><option>OPEN</option><option>TESTING</option><option>SUPPORTED</option><option>REFUTED</option><option>CORRECTED</option></select></label>
 <label>Tags (comma)<input id="ledTags" placeholder="mtap, blood"></label><label>Filter tag/status<input id="ledFilter" placeholder="filter…"></label>
 <label class="wide">Body<textarea id="ledBody" rows="3"></textarea></label>
 <div class="wide row wrap"><button class="btn gold">Add entry</button><span class="note">Edit/delete/correct your entries below. Corrections keep history.</span></div></form><p id="ledLive" class="note" role="status" aria-live="polite"></p><div id="ledMine" class="grid"></div>`;
 const clean=e=>({id:e.id,title:String(e.title||"Untitled"),type:String(e.type||"Notebook"),status:String(e.status||"OPEN"),score:Number.isFinite(+e.score)&&e.score!=null?+e.score:null,tags:Array.isArray(e.tags)?e.tags.map(String):[],body:String(e.body||""),createdAt:String(e.createdAt||e.created||""),history:Array.isArray(e.history)?e.history.filter(h=>h&&typeof h==="object").map(h=>({at:String(h.at||""),note:String(h.note||"")})):[]});
 let mine=PO.store.get("po_ledger",[]).filter(e=>e&&typeof e==="object"&&String(e.title||"").trim()).map(clean);
 // merge module saves (paper/experiment/diagnostics use po-ledger-v1)
 const extra=PO.store.get("po-ledger-v1",[]);
 if(Array.isArray(extra)&&extra.length){const ids=new Set(mine.map(e=>e.id));extra.forEach(e=>{if(!ids.has(e.id))mine.unshift({id:e.id,title:e.title,type:e.type,status:e.status||"OPEN",tags:e.tags||[],body:e.body,createdAt:e.created||e.createdAt,history:[]});});PO.store.set("po_ledger",mine);}
 const save=()=>{PO.store.set("po_ledger",mine);render();document.dispatchEvent(new CustomEvent("po-ledger-changed"));};
 document.addEventListener("po-module-saved",()=>{const extra=PO.store.get("po-ledger-v1",[]);const ids=new Set(mine.map(e=>e.id));let added=false;if(Array.isArray(extra))extra.forEach(e=>{if(e&&typeof e==="object"&&!ids.has(e.id)){mine.unshift(clean({id:e.id,title:e.title,type:e.type,status:e.status||"OPEN",tags:e.tags||[],body:e.body,createdAt:e.created||e.createdAt,history:[]}));added=true;}});if(added)save();}); document.addEventListener("po-ledger-changed",()=>{const fresh=PO.store.get("po_ledger",[]).filter(e=>e&&typeof e==="object"&&String(e.title||"").trim()).map(clean);if(JSON.stringify(fresh)!==JSON.stringify(mine)){mine=fresh;render();}});
 let editing=null; // {entry,mode:"edit"|"correct",title,body,note,error} — entry by identity, so filter/delete/import index shifts cannot retarget the form
 const announce=m=>{const el=$("#ledLive");if(el)el.textContent=m;};
 const focusBtn=(kind,e)=>{const i=mine.indexOf(e);const b=i>=0&&$(`[data-led-${kind}="${i}"]`);if(b)b.focus();};
 function openForm(i,mode){const e=mine[i];if(!e)return;editing={entry:e,mode,title:e.title,body:e.body||"",note:"",error:""};render();
  announce(mode==="edit"?`Editing “${e.title}”.`:`Adding a correction to “${e.title}”.`);
  const f=$(mode==="edit"?"#ledEditTitle":"#ledCorrectNote");if(f){f.focus();if(f.setSelectionRange)f.setSelectionRange(f.value.length,f.value.length);}}
 function cancelForm(){if(!editing)return;const{entry,mode}=editing;editing=null;render();
  announce(mode==="edit"?"Edit cancelled. No changes saved.":"Correction cancelled. No changes saved.");focusBtn(mode==="edit"?"edit":"correct",entry);}
 function submitForm(){if(!editing)return;const e=editing.entry;
  if(!mine.includes(e)){editing=null;render();announce("That entry is no longer in the ledger.");return;}
  const today=new Date().toISOString().slice(0,10);
  if(editing.mode==="edit"){const title=editing.title.trim();
   if(!title){editing.error="Add a title — an entry needs a title to save.";render();const f=$("#ledEditTitle");if(f)f.focus();return;}
   e.history=[...(e.history||[]),{at:today,note:"edited"}];e.title=title;e.body=editing.body;
   editing=null;save();announce(`Saved changes to “${title}”.`);focusBtn("edit",e);
  }else{const note=editing.note.trim();
   if(!note){editing.error="Add a correction note — corrections are kept in history, so the note cannot be blank.";render();const f=$("#ledCorrectNote");if(f)f.focus();return;}
   e.history=[...(e.history||[]),{at:today,note}];e.status="CORRECTED";
   editing=null;save();announce(`Correction saved for “${e.title}”. Status is now CORRECTED.`);focusBtn("correct",e);}}
 function formHtml(e,i){
  if(!editing||editing.entry!==e)return `<div class="row wrap"><button class="btn ghost" data-led-edit="${i}">Edit</button><button class="btn ghost" data-led-correct="${i}">Add correction</button><button class="btn ghost" data-led-del="${i}">Delete</button></div>`;
  const err=editing.error?`<p class="error" id="ledFormError" role="alert">${esc(editing.error)}</p>`:"";
  const invalid=editing.error?' aria-invalid="true" aria-describedby="ledFormError"':"";
  if(editing.mode==="edit")return `<form class="led-inline" data-led-form novalidate aria-label="Edit ledger entry"><label for="ledEditTitle">Title</label><input id="ledEditTitle" data-autosave="off" required value="${esc(editing.title)}"${invalid}><label for="ledEditBody">Body</label><textarea id="ledEditBody" data-autosave="off" rows="3">${esc(editing.body)}</textarea>${err}<div class="row wrap"><button class="btn gold" type="submit">Save changes</button><button class="btn ghost" type="button" data-led-cancel>Cancel</button></div></form>`;
  return `<form class="led-inline" data-led-form novalidate aria-label="Add correction to ledger entry"><label for="ledCorrectNote">Correction note (kept in history)</label><textarea id="ledCorrectNote" data-autosave="off" rows="3" required${invalid}>${esc(editing.note)}</textarea>${err}<div class="row wrap"><button class="btn gold" type="submit">Save correction</button><button class="btn ghost" type="button" data-led-cancel>Cancel</button></div></form>`;
 }
 function render(){
  if(editing&&!mine.includes(editing.entry))editing=null;
  const f=($("#ledFilter")?.value||"").toLowerCase();
  $("#ledMine").innerHTML=mine.map((e,i)=>[e,i]).filter(([e])=>!f||JSON.stringify(e).toLowerCase().includes(f)).map(([e,i])=>`<article class="card"><span class="tag live">${esc(e.status||"OPEN")}</span> <span class="tag later">${esc((e.tags||[]).join(", "))}</span><h3>${esc(e.title)}</h3><p>${esc(String(e.body||"").slice(0,300))}</p>${e.history?.length?`<p class="note">Corrections: ${e.history.map(h=>esc(h.at+" — "+h.note)).join("; ")}</p>`:""}${formHtml(e,i)}</article>`).join("")||`<p class="note">No entries yet — add one above or save an audit.</p>`;
  $$("[data-led-del]").forEach(b=>b.onclick=()=>{mine.splice(+b.dataset.ledDel,1);save();if(PO.toast)PO.toast("Entry deleted");});
  $$("[data-led-edit]").forEach(b=>b.onclick=()=>openForm(+b.dataset.ledEdit,"edit"));
  $$("[data-led-correct]").forEach(b=>b.onclick=()=>openForm(+b.dataset.ledCorrect,"correct"));
  const form=$("[data-led-form]");
  if(form&&editing){
   const sync=()=>{if(!editing)return;if(editing.mode==="edit"){editing.title=$("#ledEditTitle").value;editing.body=$("#ledEditBody").value;}else editing.note=$("#ledCorrectNote").value;};
   form.addEventListener("input",()=>{sync();if(editing&&editing.error){editing.error="";$("#ledFormError")?.remove();const bad=form.querySelector("[aria-invalid]");if(bad){bad.removeAttribute("aria-invalid");bad.removeAttribute("aria-describedby");}}});
   form.addEventListener("keydown",ev=>{if(ev.key==="Escape"){ev.preventDefault();cancelForm();}});
   $("[data-led-cancel]").onclick=()=>cancelForm();
   form.addEventListener("submit",ev=>{ev.preventDefault();sync();submitForm();});
  }
 }
 $("#ledForm").addEventListener("submit",e=>{e.preventDefault();if(!$("#ledTitle").value.trim()){$("#ledTitle").focus();return;} mine.unshift({id:Date.now(),title:$("#ledTitle").value.trim(),type:"Notebook",status:$("#ledStatus").value,tags:$("#ledTags").value.split(",").map(s=>s.trim()).filter(Boolean),body:$("#ledBody").value,createdAt:new Date().toISOString(),history:[]});save();e.target.reset();});
 $("#ledFilter").addEventListener("input",render); render();
})();

(function(){
 const q=$("#moduleSearch"); if(!q)return;
 const msg=$("#moduleSearchMsg");const upd=()=>{const v=q.value.trim().toLowerCase();let n=0;$$("#modules .card").forEach(c=>{const show=!v||c.textContent.toLowerCase().includes(v);c.style.display=show?"":"none";if(show)n++;});if(msg)msg.textContent=v?(n?`${n} of 10 modules match “${q.value.trim()}”.`:`No modules match “${q.value.trim()}” — try paper, ageing, api, course or ledger.`):"10 modules — search to filter.";};q.addEventListener("input",upd);upd();
})();
window.__PO_CORE={atlas:!!$("#atlasTools"),arena2:15,ledgerCrud:!!$("#ledgerCrud")};

})();
