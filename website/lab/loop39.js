"use strict";
/* Loop 39: panel breadth, allele-specific expression, repertoire clonality. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Panel breadth in Evidence */
var p39f=[["panel39Mb","Panel target size (Mb)",3],["panel39Breadth","Bases at required depth %",80],["panel39Mut","Observed mutations",24]];
if(block("evidence","panel39","<h3>Panel-breadth checker — unread pages cannot report mutations</h3>"+
 '<p class="note">A panel only audits the bases it actually reads deeply enough. Shallow or dropped target regions shrink the effective panel, so a naive mutations-per-megabase rate understates the burden in the readable territory.</p>'+
 fields(p39f)+'<p><button class="btn gold" id="panel39Run" type="button">Check panel breadth</button> <button class="btn ghost" id="panel39Export" type="button">Export breadth check</button></p><div id="panel39Out" aria-live="polite"></div>')){
 var lastP=null;
 $("#panel39Run").onclick=function(){
  var mb=num("#panel39Mb"),b=num("#panel39Breadth"),m=num("#panel39Mut"),out=$("#panel39Out");
  if(![mb,b,m].every(isFinite)||mb<=0||b<=0||b>100||m<0||Math.floor(m)!==m){out.textContent="Enter a panel size above 0 Mb, breadth above 0 and at most 100%, and whole observed mutations at least 0.";lastP=null;return;}
  var eff=mb*b/100,naive=m/mb,corr=m/eff,missed=100-b;
  var verdict=b<90?"PANEL-BREADTH WARNING: a large share of the target was not read at the required depth, so drivers hiding in unread pages are invisible and the naive rate is diluted. Report breadth beside any burden claim.":(b<98?"Breadth is good but not complete; the corrected rate still depends on whether missed bases resemble read bases.":"Breadth is near complete in this model, so naive and corrected rates nearly agree.");
  lastP={kind:"panel-breadth-check",at:new Date().toISOString(),panelMb:mb,breadthPercent:b,observedMutations:m,effectiveMb:eff,naiveTmb:naive,correctedTmb:corr,missedPercent:missed,verdict:verdict,caveat:"Correction assumes missed bases carry mutations at the same density as read bases. GC-rich, repetitive or poorly captured regions can differ systematically; inspect per-region coverage before correcting a clinical-style claim."};
  out.textContent="Effective panel "+eff.toFixed(2)+" Mb; naive rate "+naive.toFixed(1)+" vs breadth-corrected "+corr.toFixed(1)+" mutations/Mb; "+missed.toFixed(1)+"% of target unread at depth. "+verdict;
 };
 $("#panel39Export").onclick=function(){if(!lastP){$("#panel39Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-panel-breadth-check.json",JSON.stringify(lastP,null,2));};
}
/* 2 Allele-specific expression in Paper */
var a39f=[["ase39Dna","DNA variant allele fraction %",40],["ase39Alt","RNA alt reads",20],["ase39Tot","RNA total reads at site",100]];
if(block("paper","ase39","<h3>Allele-specific expression checker — a present page can stay quiet</h3>"+
 '<p class="note">DNA can carry a changed page that RNA barely reads: nonsense-mediated decay, imprinting or a silenced copy. Comparing RNA alt share with DNA VAF tests whether the rogue page is actually being spoken.</p>'+
 fields(a39f)+'<p><button class="btn gold" id="ase39Run" type="button">Check allele expression</button> <button class="btn ghost" id="ase39Export" type="button">Export expression check</button></p><div id="ase39Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#ase39Run").onclick=function(){
  var dna=num("#ase39Dna"),alt=num("#ase39Alt"),tot=num("#ase39Tot"),out=$("#ase39Out");
  if(![dna,alt,tot].every(isFinite)||dna<=0||dna>100||alt<0||tot<1||alt>tot||Math.floor(alt)!==alt||Math.floor(tot)!==tot){out.textContent="Enter DNA VAF above 0 and at most 100%, whole RNA alt reads at least 0, and RNA total reads at least 1 and no less than alt reads.";lastA=null;return;}
  var rna=100*alt/tot,ratio=rna/dna,expected=tot*dna/100;
  var verdict=ratio<0.6?"ALLELE-SILENCING WARNING: the changed page is read far less than DNA share predicts, so a DNA-only badge may never reach the protein or immune tray. Demand RNA/protein evidence before targeting it.":(ratio>1.5?"The changed page is over-read relative to DNA share; amplification, copy gain or mapping bias could inflate the badge.":"RNA share roughly matches DNA share in this model, consistent with the changed page being spoken at its copy share.");
  lastA={kind:"allele-specific-expression-check",at:new Date().toISOString(),dnaVafPercent:dna,rnaAltReads:alt,rnaTotalReads:tot,rnaVafPercent:rna,expressionRatio:ratio,expectedAltReads:expected,verdict:verdict,caveat:"Read counts are noisy at low depth and reference-mapping bias favours the normal page. Use phased heterozygous sites, replicate libraries and protein evidence before calling silencing."};
  out.textContent="RNA VAF "+rna.toFixed(1)+"% vs DNA VAF "+dna.toFixed(1)+"%; expression ratio "+ratio.toFixed(2)+" (expected alt reads "+expected.toFixed(1)+"). "+verdict;
 };
 $("#ase39Export").onclick=function(){if(!lastA){$("#ase39Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-allele-expression-check.json",JSON.stringify(lastA,null,2));};
}
/* 3 Immune repertoire clonality in Simulator */
if(block("simulator","rep39","<h3>Repertoire clonality checker — many police or one loud family?</h3>"+
 '<p class="note">Synthetic model: enter T-cell clone shares (%). Shannon entropy summarises diversity; clonality near 1 means one family dominates the police force, which can mean focused response or a narrowed repertoire with blind spots.</p>'+
 '<label for="rep39Shares">Clone shares % (comma separated)</label><input id="rep39Shares" type="text" value="60,10,10,10,10">'+
 '<p><button class="btn gold" id="rep39Run" type="button">Check repertoire clonality</button> <button class="btn ghost" id="rep39Export" type="button">Export clonality check</button></p><div id="rep39Out" aria-live="polite"></div>')){
 var lastR=null;
 $("#rep39Run").onclick=function(){
  var raw=$("#rep39Shares").value,out=$("#rep39Out");
  var shares=raw.split(",").map(function(s){return Number(s.trim());}).filter(function(x){return isFinite(x);});
  var sum=shares.reduce(function(a,b){return a+b;},0);
  if(shares.length<2||shares.some(function(x){return x<=0;})||sum<99||sum>101){out.textContent="Enter at least two positive clone shares (%) that sum to about 100.";lastR=null;return;}
  var p=shares.map(function(x){return x/sum;});
  var H=-p.reduce(function(a,x){return a+x*Math.log(x);},0);
  var clon=1-H/Math.log(p.length),eff=Math.exp(H),top=100*Math.max.apply(null,p);
  var verdict=top>=50?"CLONAL DOMINANCE WARNING: one clone holds most of the repertoire in this model. Ask whether it is tumour-focused expansion or a narrowed force that will miss new badges.":(clon>0.3?"The repertoire is noticeably skewed; track whether dominance grows or relaxes over time.":"The repertoire stays fairly diverse in this model, with no single family dominating.");
  lastR={kind:"repertoire-clonality-check",at:new Date().toISOString(),cloneSharesPercent:shares,shannonEntropy:H,clonality:clon,effectiveClones:eff,topClonePercent:top,verdict:verdict,caveat:"Synthetic share list with no sampling depth, tissue compartment or antigen specificity. Real repertoire claims need read counts, rarefaction, blood-vs-tumour location and functional validation."};
  out.textContent="Top clone "+top.toFixed(1)+"%; clonality "+clon.toFixed(2)+"; effective clones "+eff.toFixed(1)+" of "+p.length+". "+verdict;
 };
 $("#rep39Export").onclick=function(){if(!lastR){$("#rep39Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-repertoire-clonality-check.json",JSON.stringify(lastR,null,2));};
}
})();
