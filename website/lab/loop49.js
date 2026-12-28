"use strict";
/* Loop 49: HER2 ISH ratio, radioligand dosimetry, gait-speed reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 HER2 ISH checker in Evidence */
var h49f=[["her49Her2","Average HER2 signals per cell",4.5],["her49Cep","Average CEP17 signals per cell",2],["her49Cells","Cells counted",20]];
if(block("evidence","her49","<h3>HER2 ISH checker — count the badges and the street they sit on</h3>"+
 '<p class="note">Teaching simplification: HER2/CEP17 ratio separates gene amplification from whole-chromosome gain. Extra HER2 badges mean little if the whole street (chromosome 17) was copied too — report ratio and average copy number together.</p>'+
 fields(h49f)+'<p><button class="btn gold" id="her49Run" type="button">Check HER2 ratio</button> <button class="btn ghost" id="her49Export" type="button">Export HER2 check</button></p><div id="her49Out" aria-live="polite"></div>')){
 var lastH=null;
 $("#her49Run").onclick=function(){
  var her=num("#her49Her2"),cep=num("#her49Cep"),cells=num("#her49Cells"),out=$("#her49Out");
  if(![her,cep,cells].every(isFinite)||her<0||cep<=0||cells<=0){out.textContent="Enter non-negative average HER2 signals, CEP17 signals above 0, and cells counted above 0.";lastH=null;return;}
  var ratio=her/cep;
  var verdict=ratio>=2?"AMPLIFICATION SIGNAL: ratio at or above 2 in this simplified model, so HER2 copies outrun the chromosome reference — still confirm with IHC, heterogeneity and current guideline groups before any label.":(her>=6?"EQUIVOCAL ZONE WARNING: ratio below 2 but average HER2 copy number is high in this simplified model, so chromosome gain and amplification blur together — recount more cells and apply full guideline rules.":"No amplification signal in this simplified model — sampling, heterogeneity and IHC discordance can still hide a HER2-positive clone, so a negative count is not proof of absence.");
  lastH={kind:"her2-ish-check",at:new Date().toISOString(),avgHer2Signals:her,avgCep17Signals:cep,cellsCounted:cells,ratio:ratio,verdict:verdict,caveat:"Teaching simplification only, not a clinical HER2 classification. Real reporting uses IHC, ISH groups, heterogeneity, recount rules and current ASCO/CAP-type guidelines. Research audit only, no treatment advice."};
  out.textContent="HER2/CEP17 ratio "+ratio.toFixed(2)+", average HER2 copy number "+her.toFixed(1)+" over "+cells.toFixed(0)+" cells. "+verdict;
 };
 $("#her49Export").onclick=function(){if(!lastH){$("#her49Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-her2-ish-check.json",JSON.stringify(lastH,null,2));};
}
/* 2 Radioligand dosimetry checker in Simulator */
var r49f=[["rad49Act","Administered activity GBq",7.4],["rad49Uptake","Lesion uptake % of activity",1],["rad49Half","Effective half-life hours",40],["rad49Mass","Lesion mass kg",0.1],["rad49Energy","Energy per decay MeV",0.5],["rad49Target","Target absorbed dose Gy",50]];
if(block("simulator","rad49","<h3>Radioligand dosimetry checker — address is not dose</h3>"+
 '<p class="note">Synthetic model: absorbed dose follows activity taken up, residence time, energy per decay and lesion mass. A packet that finds the rogue address still delivers little if it leaves quickly or spreads over a large mass.</p>'+
 fields(r49f)+'<p><button class="btn gold" id="rad49Run" type="button">Check absorbed dose</button> <button class="btn ghost" id="rad49Export" type="button">Export dosimetry check</button></p><div id="rad49Out" aria-live="polite"></div>')){
 var lastR=null;
 $("#rad49Run").onclick=function(){
  var act=num("#rad49Act"),up=num("#rad49Uptake"),half=num("#rad49Half"),mass=num("#rad49Mass"),en=num("#rad49Energy"),target=num("#rad49Target"),out=$("#rad49Out");
  if(![act,up,half,mass,en,target].every(isFinite)||act<0||up<0||up>100||half<=0||mass<=0||en<0||target<=0){out.textContent="Enter non-negative activity and energy, uptake between 0 and 100%, and half-life, mass and target dose above 0.";lastR=null;return;}
  var decays=act*1e9*(up/100)*(half*3600/Math.LN2),dose=decays*en*1.602e-13/mass;
  var needed=dose>0?act*target/dose:Infinity;
  var verdict=dose<target?"DOSIMETRY WARNING: absorbed dose falls below target in this model, so targeting alone overstates the hit — audit uptake, residence time and mass before claiming delivery succeeded.":"Absorbed dose holds at or above target in this model — heterogeneous uptake, daughter redistribution and normal-organ dose can still break the plan.";
  lastR={kind:"radioligand-dosimetry-check",at:new Date().toISOString(),activityGbq:act,uptakePercent:up,effectiveHalfLifeHours:half,lesionMassKg:mass,energyPerDecayMev:en,absorbedDoseGy:dose,targetDoseGy:target,activityNeededGbq:needed,verdict:verdict,caveat:"Synthetic uniform-lesion model. Real dosimetry needs serial imaging, time-activity curves, absorbed fractions, heterogeneity and organ-at-risk limits. Research model only, no treatment advice."};
  out.textContent="Absorbed dose "+dose.toFixed(1)+" Gy, activity needed for target "+(isFinite(needed)?needed.toFixed(1):"unreachable")+" GBq. "+verdict;
 };
 $("#rad49Export").onclick=function(){if(!lastR){$("#rad49Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-radioligand-dosimetry-check.json",JSON.stringify(lastR,null,2));};
}
/* 3 Gait-speed reserve checker in Ageing */
var g49f=[["gait49Now","Current gait speed m/s",1.1],["gait49Floor","Independence threshold m/s",0.8],["gait49Decline","Yearly decline m/s/year",0.01]];
if(block("ageing","gait49","<h3>Gait-speed reserve checker — walking speed is a vital sign</h3>"+
 '<p class="note">Teaching model, no dataset claimed: reserve divided by yearly decline gives years to a slow-walking threshold. Small yearly losses look harmless until the reserve is spent.</p>'+
 fields(g49f)+'<p><button class="btn gold" id="gait49Run" type="button">Check gait reserve</button> <button class="btn ghost" id="gait49Export" type="button">Export gait check</button></p><div id="gait49Out" aria-live="polite"></div>')){
 var lastG=null;
 $("#gait49Run").onclick=function(){
  var now=num("#gait49Now"),floor=num("#gait49Floor"),dec=num("#gait49Decline"),out=$("#gait49Out");
  if(![now,floor,dec].every(isFinite)||now<=0||floor<=0||floor>=now||dec<=0){out.textContent="Enter current gait speed above the independence threshold, threshold above 0, and yearly decline above 0.";lastG=null;return;}
  var years=(now-floor)/dec;
  var verdict=years<=30.000001?"RESERVE WARNING: at this decline rate the threshold arrives within about three decades in this model, so protecting muscle, joints, balance and vision buys independent years — trajectory matters more than one walk test.":"Reserve lasts many decades at this decline rate in this model — illness, pain or inactivity can still cut speed sharply, so remeasure rather than assume.";
  lastG={kind:"gait-speed-reserve-check",at:new Date().toISOString(),currentGaitSpeed:now,independenceThreshold:floor,yearlyDecline:dec,yearsToThreshold:years,verdict:verdict,caveat:"Teaching linear-decline model, no ageing dataset claimed. Real gait speed depends on protocol, pain, neurology, cardiorespiratory health and nonlinear change. Research model only, no medical advice."};
  out.textContent="Reserve "+(now-floor).toFixed(2)+" m/s, about "+years.toFixed(1)+" years to threshold at this decline rate. "+verdict;
 };
 $("#gait49Export").onclick=function(){if(!lastG){$("#gait49Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-gait-speed-reserve-check.json",JSON.stringify(lastG,null,2));};
}
})();
