"use strict";
(function(){
 const host=document.querySelector("#mod-parity"); if(!host)return;
 const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
 const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){localStorage.setItem(k,JSON.stringify(v))}};
 let library=store.get("po_library",[]), watch=store.get("po_watchlist",[]), inventory=store.get("po_inventory",[]);
 const S=window.EVIDENCE_SNAPSHOT;
 host.innerHTML=`
 <p class="note"><span class="tag real">OPEN DATA</span> Literature via public APIs/links: OpenAlex (CC0), Crossref, PubMed, Europe PMC — verify terms before bulk use. cBioPortal/TCGA aggregate with attribution, per-study licence check. COSMIC / OncoKB / DepMap: <b>link only</b> (commercial restrictions). Semantic Scholar: attribution + non-commercial caution. No proprietary content copied.</p>
 <div class="panel"><h3>Literature search & import</h3>
 <form id="litForm" class="grid2"><label class="wide">Search query<input id="litQ" placeholder="MTAP deletion synthetic lethality"></label>
 <div class="wide row wrap"><button class="btn gold">Build search links</button><span class="note">Opens external public sources — no API key, no scraping.</span></div></form>
 <div id="litLinks" class="row wrap" aria-live="polite"></div>
 <form id="bibForm" class="grid2"><label class="wide">Import DOI or BibTeX<textarea id="bibIn" rows="4" placeholder="10.1038/... or @article{key, title={...}, author={...}, year={2024}}"></textarea></label>
 <label>Citation stance<select id="bibStance"><option>Supporting</option><option>Contrasting</option><option>Mentioning</option></select></label>
 <label>Collection<input id="bibColl" placeholder="MTAP evidence"></label>
 <div class="wide"><button class="btn ghost">Add to library</button></div></form>
 <div id="libraryList" class="grid"></div>
 <div class="row wrap"><button class="btn ghost" id="exportBib">Export library BibTeX</button><button class="btn ghost" id="exportTable">Export evidence table CSV</button></div></div>
 <div class="panel grid2"><div><h3>Watchlist / alerts (local)</h3>
 <form id="watchForm" class="row wrap"><label>Gene/topic<input id="watchIn" placeholder="MTAP"></label><button class="btn gold">Watch</button></form>
 <div id="watchList"></div><p class="note">Local only. Email/push alerts gated until backend + consent.</p></div>
 <div><h3>Inventory-lite</h3>
 <form id="invForm" class="row wrap"><label>Item<input id="invIn" placeholder="Cell line / reagent (no patient data)"></label><button class="btn ghost">Add</button></form>
 <div id="invList"></div></div></div>
 <div class="panel"><h3>Gene cards</h3><div class="grid">${(S?.genes||[]).map(g=>`<article class="card"><span class="tag real">TCGA AGGREGATE</span><h3>${g.symbol}</h3><p>Mutation ${g.mutationFrequencyPct}% · Deep-del ${g.deepDeletionPct}% · Amp ${g.amplificationPct}%</p><p class="note"><a target="_blank" rel="noopener" href="https://www.cbioportal.org/results/mutations?gene_list=${g.symbol}">cBioPortal ↗</a> · <a target="_blank" rel="noopener" href="https://pubmed.ncbi.nlm.nih.gov/?term=${g.symbol}+cancer">PubMed ↗</a> · <a target="_blank" rel="noopener" href="https://openalex.org/works?search=${g.symbol}%20cancer">OpenAlex ↗</a></p></article>`).join("")}</div></div>
 <div class="panel"><h3>Protocol templates & collaboration</h3>
 <div class="row wrap">${["Isogenic pair test","Blood sensitivity test","Badge display audit","Ageing stamp audit"].map(t=>`<button class="btn ghost" data-proto="${t}">${t}</button>`).join("")}</div>
 <p class="note">Notebook version history + comments live in Ledger corrections. Share = export JSON/Markdown cards (no public link until backend + approval). eLabFTW (AGPL): export/link only, never embedded.</p>
 <div class="row wrap"><button class="btn ghost" id="apiKeyDemo">Generate local API key (demo)</button><span id="apiKeyOut" class="note"></span></div>
 <p class="note" id="usageDash"></p></div>`;
 const dl=(n,t,ty="text/plain")=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:ty}));a.download=n;a.click();};
 document.querySelector("#litForm").onsubmit=e=>{e.preventDefault();const q=encodeURIComponent(litQ.value.trim());if(!q)return;
  litLinks.innerHTML=[["OpenAlex CC0",`https://openalex.org/works?search=${q}`],["Europe PMC",`https://europepmc.org/search?query=${q}`],["PubMed",`https://pubmed.ncbi.nlm.nih.gov/?term=${q}`],["Crossref",`https://search.crossref.org/?q=${q}`]].map(([t,u])=>`<a class="btn ghost" target="_blank" rel="noopener" href="${u}">${t} ↗</a>`).join("");};
 function renderLib(){libraryList.innerHTML=library.map((x,i)=>`<article class="card"><span class="tag ${x.stance==="Supporting"?"real":x.stance==="Contrasting"?"syn":"next"}">${esc(x.stance)}</span><h3>${esc(x.title)}</h3><p class="note">${esc(x.collection||"")} · ${esc(x.added)}</p><button class="btn ghost" data-libdel="${i}">Delete</button></article>`).join("")||`<div class="empty">Library empty — import a DOI/BibTeX above.</div>`;
  document.querySelectorAll("[data-libdel]").forEach(b=>b.onclick=()=>{library.splice(+b.dataset.libdel,1);store.set("po_library",library);renderLib();});}
 document.querySelector("#bibForm").onsubmit=e=>{e.preventDefault();const raw=bibIn.value.trim();if(!raw)return;
  const title=(raw.match(/title\s*=\s*[{]([^}]+)[}]/i)||[])[1]||raw.slice(0,120);
  library.unshift({title,raw,stance:bibStance.value,collection:bibColl.value,added:new Date().toISOString().slice(0,10)});
  store.set("po_library",library);renderLib();e.target.reset();};
 exportBib.onclick=()=>dl("library.bib",library.map((x,i)=>x.raw.startsWith("@")?x.raw:`@misc{po${i}, title={${x.title}}, note={${x.stance}; ${x.collection}}}`).join("\n\n"));
 exportTable.onclick=()=>dl("evidence-table.csv","title,stance,collection,added\n"+library.map(x=>[JSON.stringify(x.title),x.stance,JSON.stringify(x.collection||""),x.added].join(",")).join("\n"),"text/csv");
 function renderWatch(){watchList.innerHTML=watch.map((w,i)=>`<p><span class="tag live">${esc(w)}</span> <a target="_blank" rel="noopener" href="https://europepmc.org/search?query=${encodeURIComponent(w)}">new papers ↗</a> <button class="btn ghost" data-wdel="${i}">✕</button></p>`).join("")||`<p class="note">Nothing watched yet.</p>`;
  document.querySelectorAll("[data-wdel]").forEach(b=>b.onclick=()=>{watch.splice(+b.dataset.wdel,1);store.set("po_watchlist",watch);renderWatch();});}
 watchForm.onsubmit=e=>{e.preventDefault();if(watchIn.value.trim())watch.unshift(watchIn.value.trim());store.set("po_watchlist",watch);renderWatch();e.target.reset();};
 function renderInv(){invList.innerHTML=inventory.map((w,i)=>`<p>${esc(w)} <button class="btn ghost" data-idel="${i}">✕</button></p>`).join("")||`<p class="note">No inventory items.</p>`;
  document.querySelectorAll("[data-idel]").forEach(b=>b.onclick=()=>{inventory.splice(+b.dataset.idel,1);store.set("po_inventory",inventory);renderInv();});}
 invForm.onsubmit=e=>{e.preventDefault();if(invIn.value.trim())inventory.unshift(invIn.value.trim());store.set("po_inventory",inventory);renderInv();e.target.reset();};
 document.querySelectorAll("[data-proto]").forEach(b=>b.onclick=()=>dl(b.dataset.proto.replace(/\s+/g,"-")+".md",`# Protocol template — ${b.dataset.proto}\nHypothesis:\nControls (positive/negative/restored):\nReplicates/power:\nEndpoint:\nGo/no-go:\nFalsification:\nSafety/ethics:\nRule: hypothesis must survive research-data audit.\n`,"text/markdown"));
 apiKeyDemo.onclick=()=>{const k="po_local_"+[...crypto.getRandomValues(new Uint8Array(12))].map(x=>x.toString(16).padStart(2,"0")).join("");apiKeyOut.textContent="Demo key (local only, not a real credential): "+k;};
 usageDash.textContent=`Usage (local): library ${library.length} · watchlist ${watch.length} · inventory ${inventory.length} · ledger ${store.get("po_ledger",[]).length} · predictions ${store.get("po_predictions",[]).length}`;
 renderLib();renderWatch();renderInv();
 window.__PO_PARITY={library:library.length,genes:S?.genes.length||0};
})();
