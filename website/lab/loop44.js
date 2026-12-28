"use strict";
/* Loop 44: cfDNA fragmentomics, Loewe combination index, hypoxia diffusion. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 cfDNA fragmentomics checker in Evidence */
var f44f=[["frag44Observed","Observed short-fragment share %",28],["frag44Normal","Good-cell short-fragment share %",20],["frag44Tumour","Rogue-cell short-fragment share %",60],["frag44Total","Total cfDNA fragments counted",10000]];
if(block("evidence","frag44","<h3>cfDNA fragmentomics checker — short pages travel differently</h3>"+
 '<p class="note">Blood carries torn DNA pages from good and rogue cells. If rogue pages tend to be shorter, the observed short-fragment share is a mixture: solve it backwards to estimate what share of cfDNA came from rogue cells, even before reading the exact spelling.</p>'+
 fields(f44f)+'<p><button class="btn gold" id="frag44Run" type="button">Check fragmentomics share</button> <button class="btn ghost" id="frag44Export" type="button">Export fragmentomics check</button></p><div id="frag44Out" aria-live="polite"></div>')){
 var lastF=null;
 $("#frag44Run").onclick=function(){
  var obs=num("#frag44Observed"),nor=num("#frag44Normal"),tum=num("#frag44Tumour"),tot=num("#frag44Total"),out=$("#frag44Out");
  if(![obs,nor,tum,tot].every(isFinite)||obs<0||obs>100||nor<0||nor>100||tum<=nor||tum>100||tot<=0){out.textContent="Enter observed and good-cell short shares between 0 and 100%, rogue short share above the good-cell share and at most 100%, and total fragments above 0.";lastF=null;return;}
  var share=(obs-nor)/(tum-nor)*100,frags=Math.max(0,share)/100*tot;
  var verdict=share<0?"FRAGMENTOMICS WARNING: the observed short share sits below the good-cell baseline, so this mixture model supports no rogue share at all — assay drift, inflammation or a wrong baseline can fake or erase the signal.":(share<1?"The estimated rogue share is under 1% in this model, where small baseline errors can swallow the whole signal — fragment length alone cannot clear hidden rogue cells.":"The short-fragment excess supports a measurable rogue cfDNA share in this model — a useful audit clue, but length is a pattern, not an identity: sequence-level confirmation still decides.");
  lastF={kind:"cfdna-fragmentomics-check",at:new Date().toISOString(),observedShortPercent:obs,normalShortPercent:nor,tumourShortPercent:tum,totalFragments:tot,estimatedRogueSharePercent:share,estimatedRogueFragments:frags,verdict:verdict,caveat:"Two-component mixture with fixed good/rogue short-fragment shares. Real fragmentomics depends on assay, fragment-length definition, tissue mix, inflammation and treatment; a length pattern does not identify which rogue family shed the DNA. Research audit only."};
  out.textContent="Estimated rogue cfDNA share "+share.toFixed(1)+"%, about "+frags.toFixed(0)+" of "+tot.toFixed(0)+" fragments. "+verdict;
 };
 $("#frag44Export").onclick=function(){if(!lastF){$("#frag44Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-fragmentomics-check.json",JSON.stringify(lastF,null,2));};
}
/* 2 Loewe combination checker in Experiment */
var l44f=[["loewe44DoseA","Drug A dose in combination",30],["loewe44AloneA","Drug A dose alone for same effect",100],["loewe44DoseB","Drug B dose in combination",40],["loewe44AloneB","Drug B dose alone for same effect",100]];
if(block("experiment","loewe44","<h3>Loewe combination checker — two packets, one effect line</h3>"+
 '<p class="note">Synergy claims need a null model. Loewe additivity asks: what fraction of each drug\'s alone-dose, for the same effect, was needed in combination? Fractions summing below 1 suggest synergy; above 1, antagonism.</p>'+
 fields(l44f)+'<p><button class="btn gold" id="loewe44Run" type="button">Check Loewe index</button> <button class="btn ghost" id="loewe44Export" type="button">Export Loewe check</button></p><div id="loewe44Out" aria-live="polite"></div>')){
 var lastL=null;
 $("#loewe44Run").onclick=function(){
  var da=num("#loewe44DoseA"),aa=num("#loewe44AloneA"),db=num("#loewe44DoseB"),ab=num("#loewe44AloneB"),out=$("#loewe44Out");
  if(![da,aa,db,ab].every(isFinite)||da<0||db<0||aa<=0||ab<=0){out.textContent="Enter combination doses at least 0 and alone doses above 0, all for the same measured effect.";lastL=null;return;}
  var ci=da/aa+db/ab;
  var verdict=ci<0.9?"SYNERGY SIGNAL: the combination needed less than one full alone-dose equivalent in this model — promising, but one dose pair is not a synergy surface; the full dose matrix and good-cell toxicity decide.":(ci<=1.1?"Additive zone in this model: the combination behaves like diluting one drug with the other, so no synergy claim is supported at this dose pair.":"ANTAGONISM WARNING: the combination needed more than one full alone-dose equivalent in this model — the packets may be blocking each other, or the effect level was chosen where curves flatten.");
  lastL={kind:"loewe-combination-check",at:new Date().toISOString(),doseAInCombination:da,doseAAlone:aa,doseBInCombination:db,doseBAlone:ab,combinationIndex:ci,verdict:verdict,caveat:"Single effect level, Loewe null model only. Bliss, HSA and ZIP can disagree; synergy varies across the dose matrix and must be checked against good-cell harm, not rogue killing alone. Research audit only."};
  out.textContent="Combination index "+ci.toFixed(2)+" ("+(da/aa).toFixed(2)+" + "+(db/ab).toFixed(2)+"). "+verdict;
 };
 $("#loewe44Export").onclick=function(){if(!lastL){$("#loewe44Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-loewe-check.json",JSON.stringify(lastL,null,2));};
}
/* 3 Hypoxia diffusion checker in Simulator */
var h44f=[["hyp44Spacing","Distance between blood vessels µm",400],["hyp44Reach","Oxygen reach from a vessel µm",100],["hyp44Cells","Rogue cells in the neighbourhood",1000000000]];
if(block("simulator","hyp44","<h3>Hypoxia diffusion checker — oxygen has a walking distance</h3>"+
 '<p class="note">Synthetic model: oxygen walks only so far from a blood vessel before cells consume it. In a tumour neighbourhood with wide vessel spacing, the middle ground turns hypoxic — rogue cells there change behaviour and audit packets may never arrive.</p>'+
 fields(h44f)+'<p><button class="btn gold" id="hyp44Run" type="button">Check hypoxic share</button> <button class="btn ghost" id="hyp44Export" type="button">Export hypoxia check</button></p><div id="hyp44Out" aria-live="polite"></div>')){
 var lastH=null;
 $("#hyp44Run").onclick=function(){
  var sp=num("#hyp44Spacing"),re=num("#hyp44Reach"),cells=num("#hyp44Cells"),out=$("#hyp44Out");
  if(![sp,re,cells].every(isFinite)||sp<=0||re<=0||cells<=0){out.textContent="Enter vessel spacing, oxygen reach and rogue cells all above 0.";lastH=null;return;}
  var half=sp/2,frac=Math.max(0,half-re)/half*100,hyp=frac/100*cells;
  var verdict=frac>=25?"HYPOXIA WARNING: at least a quarter of the neighbourhood sits beyond oxygen reach in this model — expect stressed, slow-cycling rogue cells and weak packet delivery exactly where observability is hardest.":(frac<=5?"Oxygen reaches nearly the whole neighbourhood in this model, so hypoxia is unlikely to be the main hiding place — look at stroma, pressure or badge loss instead.":"A moderate hypoxic band exists in this model: a minority neighbourhood where rogue behaviour and delivery can differ from the well-fed rim.");
  lastH={kind:"hypoxia-diffusion-check",at:new Date().toISOString(),vesselSpacingMicrometres:sp,oxygenReachMicrometres:re,rogueCells:cells,hypoxicSharePercent:frac,hypoxicCells:hyp,verdict:verdict,caveat:"Synthetic one-dimensional spacing model with a fixed oxygen reach. Real hypoxia depends on vessel flow, consumption, geometry and time; hypoxic share does not by itself prove resistance or delivery failure. Research model only."};
  out.textContent="Hypoxic share "+frac.toFixed(1)+"%, about "+hyp.toFixed(0)+" rogue cells beyond oxygen reach. "+verdict;
 };
 $("#hyp44Export").onclick=function(){if(!lastH){$("#hyp44Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-hypoxia-check.json",JSON.stringify(lastH,null,2));};
}
})();
