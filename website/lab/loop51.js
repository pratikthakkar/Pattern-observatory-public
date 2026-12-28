"use strict";
/* Loop 51: Gleason grade group, stromal penetration, kidney reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Gleason checker in Evidence */
var g51f=[["gle51Primary","Primary Gleason pattern 3-5",4],["gle51Secondary","Secondary Gleason pattern 3-5",3],["gle51High","Pattern 4/5 share %",65]];
if(block("evidence","gle51","<h3>Gleason checker — order matters, not only the sum</h3>"+
 '<p class="note">Teaching simplification: Gleason score adds the commonest pattern and the next pattern. 4+3 and 3+4 both sum to 7, but they sit in different grade groups because the dominant pattern differs.</p>'+
 fields(g51f)+'<p><button class="btn gold" id="gle51Run" type="button">Check Gleason score</button> <button class="btn ghost" id="gle51Export" type="button">Export Gleason check</button></p><div id="gle51Out" aria-live="polite"></div>')){
 var lastG=null;
 $("#gle51Run").onclick=function(){
  var p=num("#gle51Primary"),s=num("#gle51Secondary"),high=num("#gle51High"),out=$("#gle51Out");
  if(![p,s,high].every(isFinite)||p<3||p>5||s<3||s>5||p%1!==0||s%1!==0||high<0||high>100){out.textContent="Enter whole-number primary and secondary patterns between 3 and 5 and pattern 4/5 share between 0 and 100.";lastG=null;return;}
  var sum=p+s,group=sum<=6?1:(p===3&&s===4?2:(p===4&&s===3?3:(sum===8?4:5)));
  var verdict=(p===4&&s===3)?"ORDER MATTERS WARNING: 4+3 is grade group 3, higher than 3+4 grade group 2, even though both sum to 7 — never report the sum without its order and pattern 4/5 share.":(p===3&&s===4?"Same sum 7, lower grade group 2 in this simplified model — order and pattern 4/5 share still belong in every report.":"Grade group "+group+" in this simplified model — sampling can miss a higher-pattern region, so one core is not the whole neighbourhood.");
  lastG={kind:"gleason-grade-group-check",at:new Date().toISOString(),primaryPattern:p,secondaryPattern:s,gleasonScore:sum,gradeGroup:group,pattern45SharePercent:high,verdict:verdict,caveat:"Teaching simplification, not clinical classification. Real grading needs current guideline rules, tertiary patterns, cribriform/intraductal features, cores sampled and pathologist review. Research model only, no medical advice."};
  out.textContent="Gleason "+p+"+"+s+" = "+sum+", grade group "+group+", pattern 4/5 share "+high.toFixed(1)+"%. "+verdict;
 };
 $("#gle51Export").onclick=function(){if(!lastG){$("#gle51Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-gleason-grade-group-check.json",JSON.stringify(lastG,null,2));};
}
/* 2 Stromal penetration checker in Simulator */
var p51f=[["pen51D","Diffusion coefficient um2/s",0.1],["pen51Hours","Exposure time hours",24],["pen51Radius","Tumour nest radius um",500]];
if(block("simulator","pen51","<h3>Stromal penetration checker — reaching the edge is not reaching the centre</h3>"+
 '<p class="note">Synthetic model: diffusion distance grows with square root of time, so doubling penetration needs four times longer. Dense stroma shrinks the diffusion coefficient and shelters the centre.</p>'+
 fields(p51f)+'<p><button class="btn gold" id="pen51Run" type="button">Check penetration</button> <button class="btn ghost" id="pen51Export" type="button">Export penetration check</button></p><div id="pen51Out" aria-live="polite"></div>')){
 var lastP=null;
 $("#pen51Run").onclick=function(){
  var d=num("#pen51D"),hours=num("#pen51Hours"),radius=num("#pen51Radius"),out=$("#pen51Out");
  if(![d,hours,radius].every(isFinite)||d<=0||hours<=0||radius<=0){out.textContent="Enter diffusion coefficient, exposure time and nest radius above 0.";lastP=null;return;}
  var dist=Math.sqrt(2*d*hours*3600),frac=Math.min(1,dist/radius),share=(1-Math.pow(1-frac,3))*100;
  var verdict=share<90?"PENETRATION WARNING: the centre stays sheltered in this model, so an audit signal can look strong at the rim while hidden rogue cells survive untouched.":"Penetration covers nearly the whole nest in this model — binding, consumption and clearance can still starve the centre, so measure inside, not only at the edge.";
  lastP={kind:"stromal-penetration-check",at:new Date().toISOString(),diffusionUm2PerSec:d,exposureHours:hours,nestRadiusUm:radius,diffusionDistanceUm:dist,penetratedVolumePercent:share,verdict:verdict,caveat:"Synthetic spherical diffusion model. Real penetration needs binding-site barrier, interstitial pressure, consumption, clearance and spatial measurement. Research model only, no treatment advice."};
  out.textContent="Diffusion distance "+dist.toFixed(1)+" um into a "+radius.toFixed(0)+" um nest, penetrated volume "+share.toFixed(1)+"%. "+verdict;
 };
 $("#pen51Export").onclick=function(){if(!lastP){$("#pen51Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-stromal-penetration-check.json",JSON.stringify(lastP,null,2));};
}
/* 3 Kidney reserve checker in Ageing */
var k51f=[["kid51Now","Current eGFR ml/min/1.73m2",75],["kid51Floor","Kidney-failure threshold eGFR",30],["kid51Loss","Yearly eGFR decline",1.5]];
if(block("ageing","kid51","<h3>Kidney reserve checker — silent filters, finite reserve</h3>"+
 '<p class="note">Teaching model, no dataset claimed: distance from current eGFR to a low threshold, divided by yearly decline, gives years of kidney reserve. Kidneys rarely complain while reserve is being spent.</p>'+
 fields(k51f)+'<p><button class="btn gold" id="kid51Run" type="button">Check kidney reserve</button> <button class="btn ghost" id="kid51Export" type="button">Export kidney check</button></p><div id="kid51Out" aria-live="polite"></div>')){
 var lastK=null;
 $("#kid51Run").onclick=function(){
  var now=num("#kid51Now"),floor=num("#kid51Floor"),loss=num("#kid51Loss"),out=$("#kid51Out");
  if(![now,floor,loss].every(isFinite)||floor>=now||loss<=0){out.textContent="Enter current eGFR above the threshold and yearly decline above 0.";lastK=null;return;}
  var years=(now-floor)/loss;
  var verdict=years<=30.000001?"RESERVE WARNING: at this decline rate the threshold arrives within about three decades in this model, so blood pressure, sugar, salt and nephrotoxic drugs decide how fast reserve is spent.":"Reserve lasts many decades at this decline rate in this model — acute illness or a new drug can still cut filtration sharply, so remeasure rather than assume.";
  lastK={kind:"kidney-reserve-check",at:new Date().toISOString(),currentEgfr:now,thresholdEgfr:floor,yearlyDecline:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching linear-decline model, no ageing dataset claimed. Real kidney risk needs albuminuria, cause, trajectory, muscle mass and acute events. Research model only, no medical advice."};
  out.textContent="Reserve "+(now-floor).toFixed(1)+" eGFR units, about "+years.toFixed(1)+" years to threshold at this decline rate. "+verdict;
 };
 $("#kid51Export").onclick=function(){if(!lastK){$("#kid51Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-kidney-reserve-check.json",JSON.stringify(lastK,null,2));};
}
})();
