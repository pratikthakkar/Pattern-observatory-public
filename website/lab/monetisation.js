"use strict";
(function(){
 const host=document.querySelector("#mod-monetisation"); if(!host)return;
 const store={get(k,d){try{const v=JSON.parse(localStorage.getItem(k));if(v==null)return d;if(Array.isArray(d))return Array.isArray(v)?v:d;if(d&&typeof d==="object")return(v&&typeof v==="object"&&!Array.isArray(v))?v:d;return v}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
 let reqs=store.get("po_monetisation_requests",[]).filter(r=>r&&typeof r==="object").map(r=>({kind:String(r.kind||"request"),details:String(r.details||""),budget:String(r.budget||""),createdAt:String(r.createdAt||""),status:String(r.status||"draft-not-sent")}));
 const builders=[
 ["Private audit report","private-audit","Hypothesis/paper to audit privately, scope, deadline"],
 ["Benchmark licensing enquiry","benchmark-licence","Organisation, use case, trap set size"],
 ["Challenge sponsor","challenge-sponsor","Trap challenge theme, prize/sponsor band (no payment now)"],
 ["Course cohort interest","course-cohort","Cohort, team size, start window"],
 ["Institution / API","institution-api","API/MCP volume, private ledger, governance needs"],
 ["Grant / sponsor (firewall)","grant-sponsor","Funder type — sponsors never influence verdicts"]];
 host.innerHTML=`
 <p class="note"><span class="tag syn">PAYMENTS NOT LIVE</span> Display + request builders only. No checkout, no contact, no charge. Every request saves locally / exports; backend endpoint <code>/api/monetisation-requests</code> when deployed.</p>
 <div class="grid">${builders.map(([t,k,ph])=>`<article class="card"><h3>${t}</h3><form data-builder="${k}"><label>Details<textarea rows="3" placeholder="${ph}" required aria-label="Details for ${t}"></textarea></label><label>Budget band<select aria-label="Budget band for ${t}"><option>Free / exploring</option><option>$10–15/mo Pro</option><option>$39–49/user/mo Team</option><option>Custom institution</option></select></label><button class="btn gold">Save request</button></form></article>`).join("")}</div>
 <div class="panel grid2"><div><h3>Expert marketplace take-rate model</h3>
 <label>Review price $<input id="mrPrice" type="number" value="120" min="0"></label>
 <label>Platform take %<input id="mrTake" type="number" value="20" min="0" max="100"></label>
 <label>Reviews / month<input id="mrVol" type="number" value="20" min="0"></label>
 <p id="mrOut" aria-live="polite"></p><p class="note">Model only — expert payments gated by governance, credentials, conflicts.</p></div>
 <div><h3>API / MCP usage tiers</h3><ul class="safety"><li><b>Free:</b> static evidence/benchmark JSON, public audits</li><li><b>Pro $10–15:</b> private audits, alerts, exports</li><li><b>Team $39–49:</b> team ledger, re-audit scheduling, API/MCP “audit this claim”</li><li><b>Institution:</b> private ledger, governance, volume API</li></ul>
 <h3>Sponsor firewall</h3><p class="note">Sponsors/grants disclosed, never influence verdicts, no preview veto, failures published. Independence is the product.</p></div></div>
 <div class="row wrap"><button class="btn ghost" id="exportReqs">Export requests JSON</button><span class="note" id="reqMsg" role="status" aria-live="polite"></span></div>
 <div id="reqList" class="grid"></div>`;
 const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
 function render(){reqList.innerHTML=reqs.map(r=>`<article class="card"><span class="tag next">${esc(r.kind)}</span><p>${esc(r.details)}</p><p class="note">${esc(r.budget)} · ${esc(r.createdAt)} · NOT SENT</p></article>`).join("")||`<div class="empty">No requests saved yet.</div>`;}
 document.querySelectorAll("[data-builder]").forEach(f=>f.onsubmit=async e=>{e.preventDefault();
  if(!f.querySelector("textarea").value.trim()){reqMsg.textContent="Add details first — spaces alone do not count. Nothing is sent.";f.querySelector("textarea").focus();return;} const r={kind:f.dataset.builder,details:f.querySelector("textarea").value.trim(),budget:f.querySelector("select").value,createdAt:new Date().toISOString(),status:"draft-not-sent"};
  reqs.unshift(r);store.set("po_monetisation_requests",reqs);render();reqMsg.textContent="Saved locally — not sent, no payment.";
  if(window.PO_API_BASE){try{await fetch(window.PO_API_BASE+"/api/monetisation-requests",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({title:r.kind,body:r.details,status:r.status,payload:r})});reqMsg.textContent="Saved to backend.";}catch{reqMsg.textContent="Backend unreachable — saved locally.";}}
  f.reset();});
 function calc(){const p=+mrPrice.value,t=+mrTake.value,v=+mrVol.value;if(!(p>=0)||!(t>=0&&t<=100)||!(v>=0)){mrOut.textContent="Enter price ≥ 0, take 0–100%, reviews ≥ 0.";return;} mrOut.innerHTML=`Expert keeps <b>$${(p*(1-t/100)).toFixed(0)}</b>/review · Platform <b>$${(p*t/100*v).toLocaleString()}</b>/mo at ${v} reviews.`;}
 ["mrPrice","mrTake","mrVol"].forEach(id=>document.getElementById(id).addEventListener("input",calc));calc();
 exportReqs.onclick=()=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(reqs,null,1)],{type:"application/json"}));a.download="monetisation-requests.json";a.click();};
 render();window.__PO_MONETISATION={builders:builders.length};
})();
