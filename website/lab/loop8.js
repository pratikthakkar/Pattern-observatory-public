"use strict";
/* Loop 8: contributor readiness packet, spaced review queue, reproducibility
   pack verifier. Local only, no contact/invite/payment, synthetic gates. */
(function(){
var store=(window.PO&&PO.store)||{get:function(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}},set:function(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
function $(s){return document.querySelector(s);}
function obj(k){var v=store.get(k,{});return v&&typeof v==="object"&&!Array.isArray(v)?v:{};}
function arr(k){var v=store.get(k,[]);return Array.isArray(v)?v:[];}
function dl(name,text){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type:"application/json"}));a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function traps(){var t=0,c=0,missed=[];["po_bench","po_arena2","po_arena3","po_arena4","po_arena5"].forEach(function(k){var m=obj(k);Object.keys(m).forEach(function(id){if(m[id]===0||m[id]===1){t++;if(m[id]===1)c++;else missed.push(k+":"+id);}});});return{tried:t,correct:c,missed:missed};}
function readiness(){var done=obj("po-course-progress");var lessons=Object.keys(done).filter(function(k){return done[k];}).length;
 var tr=traps(),cal=arr("po_calibration").filter(function(x){return x&&typeof x==="object";});
 var best=cal.length?Math.min.apply(null,cal.map(function(x){return +x.brier||1;})):null;
 var led=arr("po_ledger").filter(function(x){return x&&x.title;});
 var pred=arr("po_predictions").filter(function(x){return x&&x.hypothesis;});
 var resolved=pred.filter(function(x){return x.verdict&&x.verdict!=="OPEN";}).length;
 var gates=[
  {id:"learn",label:"Lessons 20/25",ok:lessons>=20,now:lessons+"/25",pts:Math.min(20,lessons/25*20)},
  {id:"traps",label:"Traps 50 tried, 70% correct",ok:tr.tried>=50&&tr.correct>=tr.tried*0.7,now:tr.correct+"/"+tr.tried,pts:tr.tried?Math.min(30,tr.tried/50*15+(tr.correct/tr.tried)*15):0},
  {id:"calibration",label:"Calibration 2 sessions",ok:cal.length>=2,now:cal.length+" sessions"+(best==null?"":", best Brier "+best.toFixed(3)),pts:Math.min(20,cal.length*10)},
  {id:"ledger",label:"Ledger 3 entries",ok:led.length>=3,now:led.length+" entries",pts:Math.min(15,led.length*5)},
  {id:"prediction",label:"1 resolved prediction",ok:resolved>=1,now:resolved+"/"+pred.length+" resolved",pts:resolved?15:(pred.length?7:0)}];
 var score=Math.round(gates.reduce(function(a,g){return a+g.pts;},0));
 return{score:score,ready:gates.every(function(g){return g.ok;}),gates:gates,lessons:lessons,traps:tr,calibration:cal.length,bestBrier:best,ledger:led.length,predictions:pred.length,resolved:resolved};}
/* 1 readiness packet in Expert */
var host=document.getElementById("expert");
if(host&&!document.getElementById("readinessPacket")){
 var d=document.createElement("div");d.id="readinessPacket";d.className="expand-block";host.appendChild(d);
 var renderR=function(){var r=readiness();
  d.innerHTML="<h3>Contributor readiness packet — quality gate, not an invite</h3>"+
  '<p class="note">Local evidence only: lessons, trap accuracy, calibration, ledger, resolved predictions. Score <b id="readyScore">'+r.score+'/100</b> · '+(r.ready?"<b>Gate met</b> — packet can be shared by you for review.":"Gate not met yet — missing items below. Nobody is contacted or invited automatically.")+"</p>"+
  "<ul>"+r.gates.map(function(g){return "<li>"+(g.ok?"✓":"○")+" "+g.label+" — now "+g.now+"</li>";}).join("")+"</ul>"+
  '<p><button class="btn gold" id="readyExport" type="button">Export readiness packet</button> <button class="btn ghost" id="readyRefresh" type="button">Refresh</button></p><p class="note" id="readyMsg" aria-live="polite"></p>';
  $("#readyRefresh").onclick=renderR;
  $("#readyExport").onclick=function(){var r2=readiness();dl("pattern-observatory-readiness.json",JSON.stringify({kind:"contributor-readiness-packet",exportedAt:new Date().toISOString(),score:r2.score,gateMet:r2.ready,gates:r2.gates.map(function(g){return{id:g.id,ok:g.ok,now:g.now};}),note:"Local self-reported evidence; governance verifies. No invite/contact implied."},null,2));$("#readyMsg").textContent="Readiness packet exported. Share it yourself if you choose; nothing was sent.";};};
 renderR();
}
/* 2 spaced review queue in Course */
var chost=document.getElementById("course");
if(chost&&!document.getElementById("reviewQueue")){
 var c=document.createElement("div");c.id="reviewQueue";c.className="expand-block";chost.appendChild(c);
 var renderQ=function(){var tr=traps();var q=obj("po_review_queue");var today=new Date().toISOString().slice(0,10);
  var due=tr.missed.filter(function(id){return !q[id]||q[id].due<=today;});
  c.innerHTML="<h3>Spaced review queue — missed traps return</h3>"+
  '<p class="note" id="queueMsg" aria-live="polite">'+tr.missed.length+" missed traps tracked · "+due.length+" due today. Reviewing schedules +1, then +3, then +7 days. Local only.</p>"+
  (due.length?"<ul>"+due.slice(0,10).map(function(id){return '<li>'+id+' <button class="btn ghost" type="button" data-review="'+id+'">Mark reviewed</button></li>';}).join("")+"</ul>":'<p class="note">Nothing due. Miss a trap in the Arena and it will return here instead of being forgotten.</p>')+
  '<p><button class="btn ghost" id="queueExport" type="button">Export review queue</button></p>';
  c.querySelectorAll("[data-review]").forEach(function(b){b.onclick=function(){var id=b.getAttribute("data-review");var cur=q[id]||{step:0};var steps=[1,3,7,14];var days=steps[Math.min(cur.step,3)];var dt=new Date();dt.setDate(dt.getDate()+days);q[id]={step:cur.step+1,due:dt.toISOString().slice(0,10)};store.set("po_review_queue",q);renderQ();var m=$("#queueMsg");if(m)m.textContent=id+" reviewed — next due in "+days+" day(s).";};});
  $("#queueExport").onclick=function(){dl("pattern-observatory-review-queue.json",JSON.stringify({kind:"spaced-review-queue",exportedAt:new Date().toISOString(),missed:tr.missed,schedule:q},null,2));};};
 renderQ();
}
/* 3 reproducibility pack verifier in Ledger */
var lhost=document.getElementById("ledger");
if(lhost&&!document.getElementById("packVerifier")){
 var v=document.createElement("div");v.id="packVerifier";v.className="expand-block";lhost.appendChild(v);
 v.innerHTML="<h3>Reproducibility pack verifier</h3>"+
 '<p class="note">Paste an exported ledger/prediction JSON. Checks structure, corrections, fingerprints, duplicates and falsification fields locally — a completeness check, not proof a claim is true.</p>'+
 '<label for="packInput">Exported JSON</label><textarea id="packInput" rows="5" placeholder="Paste JSON here"></textarea>'+
 '<p><button class="btn gold" id="packRun" type="button">Verify pack</button></p><div id="packOut" aria-live="polite"></div>';
 $("#packRun").onclick=function(){var out=$("#packOut");var raw=$("#packInput").value.trim();
  if(!raw){out.textContent="Paste exported JSON first — empty pack cannot be verified.";return;}
  var j;try{j=JSON.parse(raw);}catch(e){out.textContent="Invalid JSON: "+e.message;return;}
  var entries=Array.isArray(j)?j:(j.entries||j.predictions||j.sessions||[]);
  if(!Array.isArray(entries)||!entries.length){out.textContent="No entries/predictions/sessions array found — pack is incomplete.";return;}
  var titles={},dup=0,corr=0,finger=0,fals=0,dated=0;
  entries.forEach(function(e){if(!e||typeof e!=="object")return;var t=String(e.title||e.hypothesis||"");if(t&&titles[t])dup++;titles[t]=1;
   if(Array.isArray(e.history)&&e.history.length)corr++;if(e.fingerprint)finger++;
   if(e.falsification||/falsif/i.test(String(e.body||"")))fals++;if(e.createdAt||e.at||e.created)dated++;});
  var checks=[["entries",entries.length],["dated",dated],["with history/corrections",corr],["with fingerprint",finger],["with falsification",fals],["duplicate titles",dup]];
  var pct=Math.round((dated+fals+corr)/(entries.length*3)*100);
  out.textContent="Pack completeness "+pct+"% · "+checks.map(function(x){return x[0]+": "+x[1];}).join(" · ")+". Completeness is not truth — source data still decides.";};
}
window.__PO_LOOP8={readiness:readiness,totalTraps:100};
})();
