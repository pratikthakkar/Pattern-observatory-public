"use strict";
/* Loop 76: mast-cell density, ionizable-lipid protonation, corneal endothelial reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Mast-cell density checker in Evidence */
var a76f=[["mast76Cells","Mast cells counted",90],["mast76Area","Area examined mm2",0.5],["mast76Cut","High density threshold per mm2",100]];
if(block("evidence","mast76","<h3>Mast-cell checker — alarm granule crews in the district</h3>"+
 '<p class="note">Teaching model: mast cells are alarm crews carrying granules that can remodel roads and call in other cells. Density alone does not prove they help or harm the rogue district; location and activation state still need audit.</p>'+
 fields(a76f)+'<p><button class="btn gold" id="mast76Run" type="button">Check density</button> <button class="btn ghost" id="mast76Export" type="button">Export density check</button></p><div id="mast76Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#mast76Run").onclick=function(){
  var cells=num("#mast76Cells"),area=num("#mast76Area"),cut=num("#mast76Cut"),out=$("#mast76Out");
  if(![cells,area,cut].every(isFinite)||cells<0||area<=0||cut<=0){out.textContent="Enter mast cells at least 0, area above 0, and a density threshold above 0.";lastA=null;return;}
  var density=cells/area;
  var verdict=density>=cut?"MAST-CELL WARNING: alarm crews are dense in this model, so their road-remodelling and cell-calling signals need audit before calling the neighbourhood neutral.":"Density sits below the chosen high threshold in this model — activation state can still matter more than count.";
  lastA={kind:"mast-cell-density-check",at:new Date().toISOString(),mastCells:cells,areaMm2:area,densityPerMm2:density,thresholdPerMm2:cut,verdict:verdict,caveat:"Teaching mast-cell density model, not clinical classification. Real assessment needs current guideline rules, tissue context and clinician review. Research model only, no medical advice."};
  out.textContent="Mast cells "+cells.toFixed(0)+" in "+area.toFixed(2)+" mm2 gives density "+density.toFixed(1)+" per mm2, threshold "+cut.toFixed(0)+". "+verdict;
 };
 $("#mast76Export").onclick=function(){if(!lastA){$("#mast76Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-mast-cell-density-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Ionizable-lipid protonation checker in Simulator */
var b76f=[["lip76Pka","Lipid pKa",7.0],["lip76Blood","Blood pH",7.4],["lip76Endo","Endosome pH",5.5]];
if(block("simulator","lip76","<h3>Ionizable-lipid checker — a switch that should wake only indoors</h3>"+
 '<p class="note">Synthetic model: the lipid coat should stay mostly uncharged in the blood river, then switch on inside the acidic endosome room to help the packet escape. Protonated share follows the Henderson-Hasselbalch relation.</p>'+
 fields(b76f)+'<p><button class="btn gold" id="lip76Run" type="button">Check switch</button> <button class="btn ghost" id="lip76Export" type="button">Export switch check</button></p><div id="lip76Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#lip76Run").onclick=function(){
  var pka=num("#lip76Pka"),blood=num("#lip76Blood"),endo=num("#lip76Endo"),out=$("#lip76Out");
  if(![pka,blood,endo].every(isFinite)||pka<0||pka>14||blood<0||blood>14||endo<0||endo>14){out.textContent="Enter pKa and both pH values between 0 and 14.";lastB=null;return;}
  var bloodShare=100/(1+Math.pow(10,blood-pka));
  var endoShare=100/(1+Math.pow(10,endo-pka));
  var verdict=(bloodShare<=20&&endoShare>=70)?"The switch behaves in this synthetic model: quiet in blood, awake in the endosome — real particle behaviour still needs separate audit.":"PROTONATION WARNING: the switch is too awake in blood or too sleepy in the endosome in this model, so pKa tuning matters before delivery claims.";
  lastB={kind:"ionizable-lipid-protonation-check",at:new Date().toISOString(),pKa:pka,bloodPh:blood,endosomePh:endo,bloodProtonatedPercent:bloodShare,endosomeProtonatedPercent:endoShare,verdict:verdict,caveat:"Synthetic ionizable-lipid protonation model. Real delivery needs validated particle and escape studies. Research model only, no medical advice."};
  out.textContent="pKa "+pka.toFixed(1)+": protonated "+bloodShare.toFixed(1)+"% in blood at pH "+blood.toFixed(1)+" and "+endoShare.toFixed(1)+"% in endosome at pH "+endo.toFixed(1)+". "+verdict;
 };
 $("#lip76Export").onclick=function(){if(!lastB){$("#lip76Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-ionizable-lipid-protonation-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Corneal endothelial reserve checker in Ageing */
var c76f=[["cor76Now","Current endothelial cells per mm2",2600],["cor76Floor","Low reserve threshold per mm2",1500],["cor76Loss","Cell loss per year",35]];
if(block("ageing","cor76","<h3>Corneal-reserve checker — the window crew does not regrow</h3>"+
 '<p class="note">Teaching model, no dataset claimed: corneal endothelial cells pump the eye window clear and barely replace themselves. Treat the gap above a low threshold as window-crew reserve.</p>'+
 fields(c76f)+'<p><button class="btn gold" id="cor76Run" type="button">Check corneal reserve</button> <button class="btn ghost" id="cor76Export" type="button">Export corneal check</button></p><div id="cor76Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#cor76Run").onclick=function(){
  var now=num("#cor76Now"),floor=num("#cor76Floor"),loss=num("#cor76Loss"),out=$("#cor76Out");
  if(![now,floor,loss].every(isFinite)||now<=0||floor<0||floor>=now||loss<=0){out.textContent="Enter a current cell density above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-floor)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, the window crew reaches the chosen low threshold within a planning horizon, so eye surgery and injury risks need audit early.":"Reserve lasts many decades at this teaching loss rate — injury and surgery can still spend the crew separately.";
  lastC={kind:"corneal-endothelial-reserve-check",at:new Date().toISOString(),currentCellsPerMm2:now,thresholdCellsPerMm2:floor,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching corneal endothelial reserve model, no dataset claimed. Real assessment needs validated eye examination. Research model only, no medical advice."};
  out.textContent="Endothelial cells "+now.toFixed(0)+" to "+floor.toFixed(0)+" per mm2 at "+loss.toFixed(0)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#cor76Export").onclick=function(){if(!lastC){$("#cor76Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-corneal-endothelial-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
