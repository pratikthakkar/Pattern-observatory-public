"use strict";
(function(){
 const $=s=>document.querySelector(s);
 // Nav
 const hero=document.querySelector(".hero");
 if(hero&&!$("#dashboard")){
  const d=document.createElement("section");d.id="dashboard";
  d.innerHTML=`<p class="eyebrow">Start here · choose your journey</p><h2>What do you want to do?</h2>
  <div class="grid">
   ${[["Learn","#course","25 lessons, quizzes, certificate","Start learning"],
      ["Audit a hypothesis","#audit","Score readiness, evidence check, save card","Audit now"],
      ["Audit a paper","#paper","Claim, controls, statistics, red flags","Check a paper"],
      ["Explore real data","#evidence","TCGA aggregate atlas, compare genes","See data"],
      ["Simulate","#benchmark","Benchmark traps + blood simulator","Play arena"],
      ["Design experiment","#experiment","Controls, power, go/no-go protocol","Design test"],
      ["Notebook","#ledger","Ledger, corrections, export record","Open notebook"],
      ["Ageing platform","#ageing","Senescence, clocks, stem niche","Monitor ageing"],
      ["Expert / API","#expert","Gated expert review · open API","Explore"]].map(([t,h,b,c])=>`<article class="card journey"><h3>${t}</h3><p>${b}</p><a class="btn gold" href="${h}">${c} →</a></article>`).join("")}
  </div><p class="note">Flow everywhere: <b>entry → task → result → save/export → next step</b>. Drafts autosave in your browser.</p>`;
  hero.after(d);
 }
 // Bottom nav
 if(!$(".bottomnav")){
  const n=document.createElement("nav");n.className="bottomnav";n.setAttribute("aria-label","Primary mobile");
  n.innerHTML=[["Home","#dashboard"],["Learn","#course"],["Audit","#audit"],["Data","#evidence"],["More","#platform"]].map(([t,h])=>`<a href="${h}">${t}</a>`).join("");
  document.body.appendChild(n);
 }
 // Breadcrumb/next step
 const flow=[["evidence","Data"],["paper","Paper Audit"],["audit","Hypothesis"],["benchmark","Arena"],["simulator","Simulator"],["experiment","Experiment"],["ledger","Notebook"],["ageing","Ageing"],["expert","Expert"],["course","Course"],["api","API"],["diagnostics","Diagnostics"],["platform","Platform"]];
 flow.forEach(([id,label],i)=>{
  const sec=document.getElementById(id); if(!sec||sec.querySelector(".crumb"))return;
  const c=document.createElement("p");c.className="crumb";
  c.innerHTML=`<a href="#dashboard">⌂ Dashboard</a> <span aria-hidden="true">›</span> ${label}${i<flow.length-1?` <span class="nextstep">Next: <a href="#${flow[i+1][0]}">${flow[i+1][1]} →</a></span>`:""}`;
  sec.prepend(c);
 });
 // Autosave drafts
 const KEY="po_drafts"; let drafts={}; try{const d=JSON.parse(localStorage.getItem(KEY)||"{}"); if(d&&typeof d==="object"&&!Array.isArray(d))drafts=d;}catch{}
 function bind(){
  document.querySelectorAll("input[id],textarea[id],select[id]").forEach(el=>{
   if(el.dataset.autosave||["file","password","range","checkbox","radio"].includes(el.type))return;
   el.dataset.autosave="1";
   if(drafts[el.id]!=null&&!el.value&&typeof drafts[el.id]==="string"&&!(el.tagName==="SELECT"&&![...el.options].some(o=>o.value===drafts[el.id])))el.value=drafts[el.id];
   el.addEventListener("input",()=>{drafts[el.id]=el.value;try{localStorage.setItem(KEY,JSON.stringify(drafts));}catch{} toast("Draft saved locally",true);});
  });
 }
 bind(); setTimeout(bind,800); setTimeout(bind,2500);
 // Toast + undo helper
 let toastEl;
 function toast(msg,quiet){
  if(quiet&&toastEl&&Date.now()-toastEl._t<4000)return;
  if(!toastEl){toastEl=document.createElement("div");toastEl.className="toast";toastEl.setAttribute("role","status");toastEl.setAttribute("aria-live","polite");document.body.appendChild(toastEl);}
  toastEl.textContent=msg;toastEl._t=Date.now();toastEl.classList.add("show");
  clearTimeout(toastEl._h);toastEl._h=setTimeout(()=>toastEl.classList.remove("show"),2600);
 }
 window.PO=window.PO||{};PO.toast=toast;
 // Confirm deletes
 document.addEventListener("click",e=>{
  const b=e.target.closest("button");if(!b)return;
  if(/delete/i.test(b.textContent)&&!b.dataset.confirmed){e.preventDefault();e.stopPropagation();
   b.dataset.confirmed="1";const orig=b.textContent;b.textContent="Confirm delete?";b.setAttribute("aria-label","Confirm delete — this cannot be undone");
   toast("Tap Confirm delete to remove it, or wait to cancel");
   setTimeout(()=>{if(b.isConnected&&b.dataset.confirmed){delete b.dataset.confirmed;b.textContent=orig;b.removeAttribute("aria-label");}},5000);}
 },true);
 // Active nav highlighting
 const links=[...document.querySelectorAll(".nav nav a,.bottomnav a")];
 const obs=new IntersectionObserver(es=>{es.forEach(en=>{if(en.isIntersecting)links.forEach(a=>{const on=a.getAttribute("href")==="#"+en.target.id;a.classList.toggle("active",on);if(on)a.setAttribute("aria-current","true");else a.removeAttribute("aria-current");});});},{rootMargin:"-40% 0px -55% 0px"});
 flow.forEach(([id])=>{const s=document.getElementById(id);if(s)obs.observe(s);});
 window.__PO_UX={dashboard:!!$("#dashboard"),bottomnav:!!$(".bottomnav"),crumbs:document.querySelectorAll(".crumb").length};
})();
