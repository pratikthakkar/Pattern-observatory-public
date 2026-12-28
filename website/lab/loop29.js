"use strict";
/* Loop 29: BH false discovery, interaction power, CHIP contamination. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 BH FDR in Paper */
if(block("paper","fdr29","<h3>False-discovery checker — many tests, honest q-values</h3>"+
 '<p class="note">Testing thousands of genes guarantees small p-values by luck. Benjamini-Hochberg q-values price that luck: a q of 0.05 means about 5% of discoveries at that bar are expected false.</p>'+
 '<label for="fdr29P">P-values, one per line or comma-separated</label><textarea id="fdr29P" rows="5">0.001\n0.01\n0.02\n0.04\n0.5</textarea>'+
 fields([["fdr29Q","Discovery threshold q",0.05]])+
 '<p><button class="btn gold" id="fdr29Run" type="button">Compute q-values</button> <button class="btn ghost" id="fdr29Export" type="button">Export FDR check</button></p><div id="fdr29Out" aria-live="polite"></div>')){
 var lastF=null;
 $("#fdr29Run").onclick=function(){
  var raw=$("#fdr29P").value.split(/[\s,]+/).filter(Boolean),ps=raw.map(Number),q=num("#fdr29Q"),out=$("#fdr29Out");
  if(!ps.length||!ps.every(function(p){return isFinite(p)&&p>=0&&p<=1;})||!(q>0&&q<1)){out.textContent="Enter p-values between 0 and 1 and a q threshold between 0 and 1.";lastF=null;return;}
  var m=ps.length,order=ps.map(function(p,i){return{p:p,i:i};}).sort(function(a,b){return a.p-b.p;});
  var adj=new Array(m),running=1;
  for(var r=m-1;r>=0;r--){running=Math.min(running,order[r].p*m/(r+1));adj[order[r].i]=Math.min(1,running);}
  var disc=adj.filter(function(a){return a<=q;}).length;
  var rows=ps.map(function(p,i){return "p="+p+" q="+adj[i].toFixed(3);}).join("; ");
  var verdict=disc===0?"No discoveries survive this q bar: raw small p-values here are consistent with luck across "+m+" tests. Report them as exploratory, not findings.":
   disc+" of "+m+" survive q<="+q+": expect roughly "+(100*q).toFixed(0)+"% of those discoveries to be false even when BH assumptions hold. Replication or a pre-registered shortlist still decides.";
  lastF={kind:"bh-false-discovery-check",at:new Date().toISOString(),pValues:ps,qValues:adj,threshold:q,discoveries:disc,verdict:verdict,caveat:"BH controls false discovery rate under independence or positive dependence; correlated tests, p-hacking, selective reporting of only small p-values, and winner's-curse effect sizes break the promise. Q-values need the full tested set, never only the hits."};
  out.textContent=rows+". Discoveries at q<="+q+": "+disc+" of "+m+". "+verdict;
 };
 $("#fdr29Export").onclick=function(){if(!lastF){$("#fdr29Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-bh-fdr-check.json",JSON.stringify(lastF,null,2));};
}
/* 2 Interaction power in Experiment */
var i29f=[["int29D","Interaction effect size d (difference of subgroup effects, SD units)",0.5],["int29P","Smaller subgroup share %",50],["int29Pow","Power % (80 or 90)",80]];
if(block("experiment","interaction29","<h3>Interaction-power checker — subgroups cost four times</h3>"+
 '<p class="note">Claiming treatment works in one subgroup but not another is a claim about the difference of effects. That interaction needs roughly four times the sample of a main effect, more when subgroups are unbalanced.</p>'+
 fields(i29f)+'<p><button class="btn gold" id="int29Run" type="button">Check interaction power</button> <button class="btn ghost" id="int29Export" type="button">Export interaction check</button></p><div id="int29Out" aria-live="polite"></div>')){
 var lastI=null;
 $("#int29Run").onclick=function(){
  var d=num("#int29D"),share=num("#int29P"),pow=num("#int29Pow"),out=$("#int29Out");
  if(![d,share,pow].every(isFinite)||d<=0||share<=0||share>=100||(pow!==80&&pow!==90)){out.textContent="Enter effect size above 0, subgroup share between 0 and 100%, and power 80 or 90.";lastI=null;return;}
  var p=share/100,z=1.96+(pow===90?1.28:0.84);
  var nMain=Math.ceil(4*z*z/(d*d)),nInt=Math.ceil(4*z*z/(d*d*p*(1-p))),ratio=nInt/nMain;
  var verdict="A trial sized only for the main effect ("+nMain+" total) is underpowered for this subgroup claim. Pre-specify the interaction, power it, or label subgroup differences exploratory.";
  lastI={kind:"interaction-power-check",at:new Date().toISOString(),interactionD:d,subgroupSharePercent:share,powerPercent:pow,totalNMainEffect:nMain,totalNInteraction:nInt,ratio:ratio,verdict:verdict,caveat:"Normal approximation, balanced treatment arms, equal variance, one pre-specified binary subgroup. Testing many subgroups, cut-point hunting and non-significant-in-one-group logic (significant vs not significant is not itself significant) inflate false subgroup claims further."};
  out.textContent="Main-effect total N "+nMain+", interaction total N "+nInt+" ("+ratio.toFixed(1)+"x) at "+pow+"% power. "+verdict;
 };
 $("#int29Export").onclick=function(){if(!lastI){$("#int29Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-interaction-power-check.json",JSON.stringify(lastI,null,2));};
}
/* 3 CHIP contamination in Simulator */
var c29f=[["chip29Plasma","Plasma variant VAF %",9],["chip29Wbc","Matched white-blood-cell VAF %",10],["chip29Frac","Share of cfDNA from white blood cells %",80]];
if(block("simulator","chip29","<h3>CHIP contamination checker — blood cells impersonating tumour</h3>"+
 '<p class="note">Synthetic teaching model. Ageing blood stem cells carry their own mutations (clonal haematopoiesis, CHIP) and shed DNA into plasma. A paired white-blood-cell sample is the audit that separates blood signal from rogue-tumour signal.</p>'+
 fields(c29f)+'<p><button class="btn gold" id="chip29Run" type="button">Check CHIP contamination</button> <button class="btn ghost" id="chip29Export" type="button">Export CHIP check</button></p><div id="chip29Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#chip29Run").onclick=function(){
  var plasma=num("#chip29Plasma"),wbc=num("#chip29Wbc"),frac=num("#chip29Frac"),out=$("#chip29Out");
  if(![plasma,wbc,frac].every(isFinite)||plasma<0||plasma>100||wbc<0||wbc>100||frac<0||frac>100){out.textContent="Enter plasma VAF, white-cell VAF and cfDNA share each between 0 and 100%.";lastC=null;return;}
  var expected=wbc*frac/100,excess=plasma-expected,share=plasma>0?100*Math.max(0,excess)/plasma:0;
  var verdict=excess<=0?"CHIP WARNING: white cells alone can explain all of this plasma signal. Calling it tumour without the paired sample would be a false rogue alarm.":
   share<50?"Most of this plasma signal is explainable by white cells; only the excess could be tumour. Report both numbers, sequence deeper, and track which component moves with treatment.":
   "Plasma signal clearly exceeds the white-cell explanation in this model, consistent with a tumour component. Still confirm with matched tissue or a second tumour-specific marker.";
  lastC={kind:"chip-contamination-check",at:new Date().toISOString(),plasmaVafPercent:plasma,wbcVafPercent:wbc,wbcCfDnaSharePercent:frac,expectedChipPlasmaVafPercent:expected,excessVafPercent:excess,tumourSharePercent:share,verdict:verdict,caveat:"Linear mixing approximation: real cfDNA origin fractions vary by tissue injury, inflammation, treatment and assay; CHIP clone size in WBC DNA need not equal its shedding share, and germline variants sit near 50% VAF in both. Paired WBC sequencing at matched depth is the real audit, this is the arithmetic that shows why."};
  out.textContent="Expected plasma VAF from white cells alone "+expected.toFixed(1)+"%, observed "+plasma.toFixed(1)+"%, excess "+excess.toFixed(1)+" points, tumour share about "+share.toFixed(0)+"%. "+verdict;
 };
 $("#chip29Export").onclick=function(){if(!lastC){$("#chip29Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-chip-contamination-check.json",JSON.stringify(lastC,null,2));};
}
})();
