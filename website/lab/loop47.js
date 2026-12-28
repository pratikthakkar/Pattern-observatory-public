"use strict";
/* Loop 47: Ki-67 hotspot, efflux pump, grip-strength reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Ki-67 hotspot checker in Evidence */
var k47f=[["ki47Pos","Ki-67-positive rogue cells counted",300],["ki47Total","Total rogue cells counted",1000],["ki47Hot","Hottest-field Ki-67 %",45]];
if(block("evidence","ki47","<h3>Ki-67 hotspot checker — the busiest street is not the whole city</h3>"+
 '<p class="note">A proliferation claim can quote the average field or the hottest field. Audit both: a hotspot far above the average means growth is concentrated, and a single-field percentage can misstate the whole rogue family.</p>'+
 fields(k47f)+'<p><button class="btn gold" id="ki47Run" type="button">Check Ki-67 fields</button> <button class="btn ghost" id="ki47Export" type="button">Export Ki-67 check</button></p><div id="ki47Out" aria-live="polite"></div>')){
 var lastK=null;
 $("#ki47Run").onclick=function(){
  var pos=num("#ki47Pos"),total=num("#ki47Total"),hot=num("#ki47Hot"),out=$("#ki47Out");
  if(![pos,total,hot].every(isFinite)||pos<0||total<=0||pos>total||hot<0||hot>100){out.textContent="Enter positive cells no more than total cells counted, total above 0, and hottest-field Ki-67 between 0 and 100%.";lastK=null;return;}
  var avg=pos/total*100,ratio=avg>0?hot/avg:0,gap=hot-avg;
  var verdict=(ratio>=1.4&&gap>=10)?"HOTSPOT WARNING: the hottest field runs well above the average in this count, so quoting either number alone hides where growth is concentrated — report the counting rule, fields sampled and both values.":"Hotspot and average roughly agree in this count, so proliferation looks fairly even across sampled fields — sampling a different region could still change the picture.";
  lastK={kind:"ki67-hotspot-check",at:new Date().toISOString(),positiveCells:pos,totalCells:total,averagePercent:avg,hotspotPercent:hot,hotspotRatio:ratio,gapPoints:gap,verdict:verdict,caveat:"Counting-rule audit only. Real Ki-67 depends on antibody, fixation, tumour region, field selection, digital vs manual counting and indication-specific cutoffs. Research audit only, no treatment advice."};
  out.textContent="Average Ki-67 "+avg.toFixed(1)+"%, hotspot "+hot.toFixed(1)+"%, ratio "+ratio.toFixed(2)+"x, gap "+gap.toFixed(1)+" points. "+verdict;
 };
 $("#ki47Export").onclick=function(){if(!lastK){$("#ki47Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-ki67-hotspot-check.json",JSON.stringify(lastK,null,2));};
}
/* 2 Efflux-pump checker in Simulator */
var e47f=[["eff47Outside","Outside packet concentration nM",100],["eff47Fold","Efflux pump strength (fold)",9],["eff47Block","Pump blocked by inhibitor %",0],["eff47Target","Target inside concentration nM",50]];
if(block("simulator","eff47","<h3>Efflux-pump checker — the bouncer throws packets back out</h3>"+
 '<p class="note">Synthetic model: inside concentration equals outside divided by one plus pump strength. A packet can look plentiful in blood yet stay scarce inside rogue cells that pump it out — delivery is what remains inside, not what arrives outside.</p>'+
 fields(e47f)+'<p><button class="btn gold" id="eff47Run" type="button">Check efflux</button> <button class="btn ghost" id="eff47Export" type="button">Export efflux check</button></p><div id="eff47Out" aria-live="polite"></div>')){
 var lastE=null;
 $("#eff47Run").onclick=function(){
  var outside=num("#eff47Outside"),fold=num("#eff47Fold"),blockPct=num("#eff47Block"),target=num("#eff47Target"),out=$("#eff47Out");
  if(![outside,fold,blockPct,target].every(isFinite)||outside<0||fold<0||blockPct<0||blockPct>100||target<=0){out.textContent="Enter non-negative outside concentration and pump strength, pump blocked between 0 and 100%, and target inside concentration above 0.";lastE=null;return;}
  var effFold=fold*(1-blockPct/100),inside=outside/(1+effFold),needed=target*(1+effFold);
  var verdict=inside<target?"EFFLUX WARNING: inside concentration falls below target in this model, so the pump turns an apparently adequate outside dose into a weak inside signal — measure intracellular exposure, not blood level alone.":"Inside concentration holds at or above target in this model, so efflux does not starve the rogue cell of packet — pump expression can still differ between subclones and change under selection.";
  lastE={kind:"efflux-pump-check",at:new Date().toISOString(),outsideConcentrationNm:outside,pumpStrengthFold:fold,pumpBlockedPercent:blockPct,effectivePumpFold:effFold,insideConcentrationNm:inside,targetInsideNm:target,outsideNeededNm:needed,verdict:verdict,caveat:"Synthetic steady-state model. Real intracellular exposure depends on influx transporters, metabolism, binding, lysosomal trapping, pump expression heterogeneity and inhibitor effects on good cells. Research model only."};
  out.textContent="Inside concentration "+inside.toFixed(1)+" nM, effective pump "+effFold.toFixed(2)+"x, outside needed for target "+needed.toFixed(1)+" nM. "+verdict;
 };
 $("#eff47Export").onclick=function(){if(!lastE){$("#eff47Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-efflux-pump-check.json",JSON.stringify(lastE,null,2));};
}
/* 3 Grip-strength reserve checker in Ageing */
var g47f=[["grip47Now","Current grip strength kg",28],["grip47Floor","Weakness threshold kg",20],["grip47Loss","Yearly grip loss kg/year",0.5]];
if(block("ageing","grip47","<h3>Grip-strength reserve checker — strength is a savings account</h3>"+
 '<p class="note">Teaching model, no dataset claimed: years of reserve equal distance above a weakness threshold divided by yearly loss. A small yearly leak matters most when the starting balance is already low.</p>'+
 fields(g47f)+'<p><button class="btn gold" id="grip47Run" type="button">Check strength reserve</button> <button class="btn ghost" id="grip47Export" type="button">Export reserve check</button></p><div id="grip47Out" aria-live="polite"></div>')){
 var lastG=null;
 $("#grip47Run").onclick=function(){
  var now=num("#grip47Now"),floor=num("#grip47Floor"),loss=num("#grip47Loss"),out=$("#grip47Out");
  if(![now,floor,loss].every(isFinite)||now<=0||floor<0||floor>=now||loss<=0){out.textContent="Enter current grip above the weakness threshold, threshold at least 0, and yearly loss above 0.";lastG=null;return;}
  var reserve=now-floor,years=reserve/loss;
  var verdict=years<=20?"RESERVE WARNING: at this loss rate the threshold arrives within about two decades in this model, so preserving muscle now buys disproportionate future independence — trajectory matters more than one reading.":"Reserve lasts many decades at this loss rate in this model — illness, inactivity or faster loss can still shorten it sharply, so remeasure rather than assume.";
  lastG={kind:"grip-strength-reserve-check",at:new Date().toISOString(),currentGripKg:now,weaknessThresholdKg:floor,yearlyLossKg:loss,reserveKg:reserve,yearsToThreshold:years,verdict:verdict,caveat:"Teaching linear model, no ageing dataset claimed. Real grip depends on device, hand, effort, arthritis, body size, sex-specific thresholds and nonlinear decline; resistance training and illness change trajectory. Research model only, no medical advice."};
  out.textContent="Reserve "+reserve.toFixed(1)+" kg, about "+years.toFixed(1)+" years to threshold at this loss rate. "+verdict;
 };
 $("#grip47Export").onclick=function(){if(!lastG){$("#grip47Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-grip-strength-reserve-check.json",JSON.stringify(lastG,null,2));};
}
})();
