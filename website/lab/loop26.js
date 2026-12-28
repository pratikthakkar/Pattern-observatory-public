"use strict";
/* Loop 26: tumour-purity CCF, restricted mean survival, reference change value. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 tumour purity / cancer cell fraction in Evidence */
var p26f=[["pur26Vaf","Observed variant allele fraction (VAF) %",10],["pur26Purity","Tumour purity % of sampled cells",40],["pur26Cn","Total copy number at locus in rogue cells",2],["pur26M","Mutant copies per rogue cell carrying it",1]];
if(block("evidence","purity26","<h3>Tumour-purity checker — dilution hides the rogue share</h3>"+
 '<p class="note">A bulk sample mixes rogue and good cells, so a low VAF can still mean every rogue cell carries the change. Correcting for purity and copy number gives the cancer cell fraction (CCF): the share of rogue cells carrying it.</p>'+
 fields(p26f)+'<p><button class="btn gold" id="pur26Run" type="button">Check purity / CCF</button> <button class="btn ghost" id="pur26Export" type="button">Export purity check</button></p><div id="pur26Out" aria-live="polite"></div>')){
 var lastP=null;
 $("#pur26Run").onclick=function(){
  var vaf=num("#pur26Vaf"),pur=num("#pur26Purity"),cn=num("#pur26Cn"),m=num("#pur26M"),out=$("#pur26Out");
  if(![vaf,pur,cn,m].every(isFinite)||vaf<0||vaf>100||pur<=0||pur>100||cn<=0||m<=0||m>cn){out.textContent="Enter VAF 0-100%, purity above 0 up to 100%, copy number above 0, and mutant copies between 0 and total copy number.";lastP=null;return;}
  var p=pur/100,denom=p*cn+(1-p)*2,ccf=(vaf/100)*denom/(p*m),clonalVaf=100*p*m/denom;
  var verdict=ccf>1.05?"IMPOSSIBLE CCF: above 100% means an input is wrong — purity underestimated, copy gain missed, mutant copies higher, or the variant is also in good cells (germline/clonal haematopoiesis). Do not quote a subclone share until inputs reconcile.":
   ccf>=0.9?"Clonal or near-clonal: essentially every rogue cell carries it, so it is a trunk candidate — the kind of signal an audit question wants. Still confirm purity independently; CCF inherits every purity error.":
   ccf>=0.5?"Major subclone: most rogue cells carry it, but a rogue minority does not. A signal aimed only here leaves that minority unobserved.":
   "Minor subclone: only a small rogue share carries it. Bulk VAF alone would have hidden how small; targeting or monitoring this alone misses most rogue cells.";
  lastP={kind:"tumour-purity-ccf-check",at:new Date().toISOString(),vafPercent:vaf,purityPercent:pur,totalCopyNumber:cn,mutantCopies:m,cancerCellFractionPercent:100*ccf,clonalVafPercent:clonalVaf,verdict:verdict,caveat:"CCF assumes one purity, one copy-number state and diploid good cells. Real samples have purity-estimation error, subclonal copy number, normal contamination structure and sequencing bias; report CCF with uncertainty, cluster variants jointly, and never treat a point CCF as proof of trunk status."};
  out.textContent="Cancer cell fraction "+(100*ccf).toFixed(1)+"%; clonal (100% CCF) would show VAF "+clonalVaf.toFixed(1)+"% at this purity. "+verdict;
 };
 $("#pur26Export").onclick=function(){if(!lastP){$("#pur26Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-tumour-purity-ccf-check.json",JSON.stringify(lastP,null,2));};
}
/* 2 restricted mean survival time in Experiment */
if(block("experiment","rmst26","<h3>Restricted mean survival checker — months lived, not just ratios</h3>"+
 '<p class="note">One line per time point: months, survival A %, survival B %. RMST is the area under each survival curve to a fixed horizon — average months lived inside that window. It stays interpretable when hazards cross and a single hazard ratio does not.</p>'+
 '<label for="rmst26Lines">Survival points (months,survival A %,survival B % per line)</label><textarea id="rmst26Lines" rows="4">0,100,100\n6,90,80\n12,75,55\n18,60,35</textarea>'+
 '<p><button class="btn gold" id="rmst26Run" type="button">Check RMST</button> <button class="btn ghost" id="rmst26Export" type="button">Export RMST check</button></p><div id="rmst26Out" aria-live="polite"></div>')){
 var lastR=null;
 $("#rmst26Run").onclick=function(){
  var out=$("#rmst26Out"),rows=[];
  var lines=$("#rmst26Lines").value.split(/\n/).map(function(s){return s.trim();}).filter(Boolean);
  for(var i=0;i<lines.length;i++){var q=lines[i].split(",").map(function(s){return Number(s.trim());});
   if(q.length!==3||!q.every(isFinite)||q[0]<0||q[1]<0||q[1]>100||q[2]<0||q[2]>100){rows=null;break;}
   if(rows.length&&(q[0]<=rows[rows.length-1][0]||q[1]>rows[rows.length-1][1]||q[2]>rows[rows.length-1][2])){rows=null;break;}
   rows.push(q);}
  if(!rows||rows.length<3){out.textContent="Enter at least 3 lines of months,survival A %,survival B % with increasing months and survival percents 0-100 that never rise.";lastR=null;return;}
  function area(idx){var s=0;for(var j=0;j<rows.length-1;j++)s+=(rows[j+1][0]-rows[j][0])*(rows[j][idx]+rows[j+1][idx])/200;return s;}
  var a=area(1),b=area(2),diff=a-b,horizon=rows[rows.length-1][0];
  var verdict=Math.abs(diff)<0.5?"Under half a month average difference inside this horizon: check whether the horizon, not the treatment, is doing the work, and report the full curves.":
   diff>0?"Arm A lives longer on average inside the horizon. Quote the horizon with the number — RMST beyond the last follow-up is extrapolation, not data.":
   "Arm B lives longer on average inside the horizon. Quote the horizon with the number — RMST beyond the last follow-up is extrapolation, not data.";
  lastR={kind:"restricted-mean-survival-check",at:new Date().toISOString(),horizonMonths:horizon,rmstAMonths:a,rmstBMonths:b,differenceMonths:diff,points:rows,verdict:verdict,caveat:"Pre-specify the horizon where follow-up is adequate in both arms, estimate RMST from Kaplan-Meier curves with censoring handled and bootstrap/analytic intervals, and show curves plus numbers at risk. Trapezoids through sparse published points approximate the area; digitised curves add error."};
  out.textContent="RMST A "+a.toFixed(2)+" months vs B "+b.toFixed(2)+" months; difference "+(diff>=0?"+":"")+diff.toFixed(2)+" months over a "+horizon+"-month horizon. "+verdict;
 };
 $("#rmst26Export").onclick=function(){if(!lastR){$("#rmst26Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-restricted-mean-survival-check.json",JSON.stringify(lastR,null,2));};
}
/* 3 reference change value in Diagnostics */
var r26f=[["rcv26Cva","Analytical variation CVa % (assay noise)",5],["rcv26Cvi","Within-person biological variation CVi %",10],["rcv26Change","Observed serial change % (signed)",20]];
if(block("diagnostics","rcv26","<h3>Reference-change checker — a wobble is not a signal</h3>"+
 '<p class="note">Research only. A serial marker must move further than assay noise plus ordinary within-person wobble before the change itself is evidence. The 95% reference change value (RCV) is that bar.</p>'+
 fields(r26f)+'<p><button class="btn gold" id="rcv26Run" type="button">Check serial change</button> <button class="btn ghost" id="rcv26Export" type="button">Export RCV check</button></p><div id="rcv26Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#rcv26Run").onclick=function(){
  var cva=num("#rcv26Cva"),cvi=num("#rcv26Cvi"),chg=num("#rcv26Change"),out=$("#rcv26Out");
  if(![cva,cvi,chg].every(isFinite)||cva<0||cvi<0||(cva===0&&cvi===0)||chg<=-100){out.textContent="Enter CVa and CVi percents at or above 0 (not both zero) and a signed change above -100%.";lastC=null;return;}
  var rcv=Math.sqrt(2)*1.96*Math.sqrt(cva*cva+cvi*cvi);
  var verdict=Math.abs(chg)>rcv?"Change exceeds the 95% RCV: larger than assay plus within-person noise alone would usually produce. That makes it a signal to investigate in a governed study — not, by itself, a clinical conclusion.":
   "Change is inside the 95% RCV: indistinguishable from assay plus within-person wobble. Acting on wobbles manufactures false alarms; repeat sampling and pre-set rules beat reacting to one move.";
  lastC={kind:"reference-change-value-check",at:new Date().toISOString(),analyticalCvPercent:cva,withinPersonCvPercent:cvi,observedChangePercent:chg,rcv95Percent:rcv,exceedsRcv:Math.abs(chg)>rcv,verdict:verdict,caveat:"RCV assumes stable-state CVs measured in the same assay, matrix and population, roughly Gaussian variation (log-transform skewed markers, giving asymmetric limits), and no pre-analytical drift. Estimate CVi from serial samples in relevant people; a borrowed CVi makes the bar fictional. Research only, no patient advice."};
  out.textContent="95% reference change value "+rcv.toFixed(1)+"%; observed change "+chg.toFixed(1)+"%. "+verdict;
 };
 $("#rcv26Export").onclick=function(){if(!lastC){$("#rcv26Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-reference-change-value-check.json",JSON.stringify(lastC,null,2));};
}
})();
