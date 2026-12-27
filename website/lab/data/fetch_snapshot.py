#!/usr/bin/env python3
"""Fetch AGGREGATE alteration frequencies from cBioPortal public API.
TCGA PanCancer Atlas 2018 per-cancer studies. Only counts are stored;
sample-level records are counted in memory and discarded, never written."""
import json, subprocess, sys, datetime, collections, pathlib
BASE="https://www.cbioportal.org/api"
GENES=["MTAP","CDKN2A","CDKN2B","BAP1","RASA1","LATS1","LATS2","TP53","KRAS","EGFR"]
def curl(url, data=None):
    cmd=["curl","-sS","--http1.1","--retry","3","--retry-delay","2","-H","Accept: application/json","-H","User-Agent: PatternObservatoryAuditLab/0.1"]
    if data is not None:
        cmd+=["-H","Content-Type: application/json","-X","POST","-d",json.dumps(data)]
    cmd.append(url)
    out=subprocess.run(cmd,capture_output=True,text=True,timeout=180)
    if out.returncode!=0: raise RuntimeError(f"{url}: {out.stderr[:300]}")
    return json.loads(out.stdout)
studies=[s for s in curl(f"{BASE}/studies?pageSize=1000") if s["studyId"].endswith("_tcga_pan_can_atlas_2018")]
print(f"{len(studies)} PanCancer Atlas studies",flush=True)
entrez={}
for g in GENES:
    entrez[g]=curl(f"{BASE}/genes/{g}")["entrezGeneId"]
ids=list(entrez.values()); by_id={v:k for k,v in entrez.items()}
agg={g:{"mut_samples":0,"mut_nonsilent_samples":0,"cna_profiled":0,"deep_del":-0,"del":0,"gain":0,"amp":0,"neutral":0} for g in GENES}
for g in GENES: agg[g]["deep_del"]=0
per_study=[]; seq_total=0; cna_total=0; all_total=0; failures=[]
for s in sorted(studies,key=lambda x:x["studyId"]):
    sid=s["studyId"]; s=curl(f"{BASE}/studies/{sid}"); seq_total+=s.get("sequencedSampleCount") or 0; cna_total+=s.get("cnaSampleCount") or 0; all_total+=s.get("allSampleCount") or 0
    row={"studyId":sid,"name":s["name"],"allSamples":s.get("allSampleCount"),"sequencedSamples":s.get("sequencedSampleCount"),"cnaSamples":s.get("cnaSampleCount"),"genes":{}}
    try:
        muts=curl(f"{BASE}/molecular-profiles/{sid}_mutations/mutations/fetch?projection=SUMMARY",{"entrezGeneIds":ids,"sampleListId":f"{sid}_sequenced"})
        seen=collections.defaultdict(set); seen_ns=collections.defaultdict(set)
        for m in muts:
            g=by_id.get(m["entrezGeneId"])
            if not g: continue
            seen[g].add(m["sampleId"])
            if m.get("mutationType")!="Silent": seen_ns[g].add(m["sampleId"])
        for g in GENES:
            agg[g]["mut_samples"]+=len(seen[g]); agg[g]["mut_nonsilent_samples"]+=len(seen_ns[g])
            row["genes"].setdefault(g,{})["mutatedSamples"]=len(seen_ns[g])
    except Exception as e:
        failures.append(f"{sid} mutations: {e}"); print("FAIL",sid,"mutations",e,flush=True)
    try:
        cna=curl(f"{BASE}/molecular-profiles/{sid}_gistic/molecular-data/fetch?projection=SUMMARY",{"entrezGeneIds":ids,"sampleListId":f"{sid}_cna"})
        cnt=collections.defaultdict(collections.Counter)
        for x in cna:
            g=by_id.get(x["entrezGeneId"])
            if g: cnt[g][x["value"]]+=1
        for g in GENES:
            c=cnt[g]; prof=sum(c.values())
            agg[g]["cna_profiled"]+=prof; agg[g]["deep_del"]+=c[-2]; agg[g]["del"]+=c[-1]; agg[g]["neutral"]+=c[0]; agg[g]["gain"]+=c[1]; agg[g]["amp"]+=c[2]
            row["genes"].setdefault(g,{}).update({"cnaProfiled":prof,"deepDeletion":c[-2],"deletion":c[-1],"gain":c[1],"amplification":c[2]})
    except Exception as e:
        failures.append(f"{sid} cna: {e}"); print("FAIL",sid,"cna",e,flush=True)
    per_study.append(row); print(sid,"done",flush=True)
genes_out=[]
for g in GENES:
    a=agg[g]
    genes_out.append({"symbol":g,"entrezGeneId":entrez[g],
      "mutatedSamplesNonSilent":a["mut_nonsilent_samples"],"mutatedSamplesAll":a["mut_samples"],
      "sequencedSamples":seq_total,"mutationFrequencyPct":round(100*a["mut_nonsilent_samples"]/seq_total,2) if seq_total else None,
      "cnaProfiledSamples":a["cna_profiled"],"deepDeletionSamples":a["deep_del"],"deletionSamples":a["del"],
      "neutralSamples":a["neutral"],"gainSamples":a["gain"],"amplificationSamples":a["amp"],
      "deepDeletionPct":round(100*a["deep_del"]/a["cna_profiled"],2) if a["cna_profiled"] else None,
      "amplificationPct":round(100*a["amp"]/a["cna_profiled"],2) if a["cna_profiled"] else None})
snap={"snapshot":"Pattern Observatory Audit Lab — aggregate public data snapshot v0",
 "retrievedAt":datetime.datetime.now(datetime.timezone.utc).isoformat(),
 "source":{"name":"cBioPortal public API — TCGA PanCancer Atlas 2018 per-cancer studies",
  "apiBase":BASE,"studiesUrl":f"{BASE}/studies?keyword=PanCancer",
  "portalUrl":"https://www.cbioportal.org/",
  "licenceNote":"TCGA data via cBioPortal are public research data; check cBioPortal/TCGA data-use terms before redistribution. This snapshot stores aggregate counts only, no sample-level records.",
  "definitions":{"mutationFrequencyPct":"samples with >=1 non-silent mutation in gene / sequenced samples summed across studies",
   "deepDeletionPct":"samples with GISTIC discrete CNA value -2 (deep/homozygous deletion) / CNA-profiled samples",
   "amplificationPct":"samples with GISTIC discrete CNA value +2 (amplification) / CNA-profiled samples",
   "caveat":"Pan-cancer pooling mixes cancer types with very different biology; frequencies are orientation, not a clinical or per-cancer claim. Denominators differ by assay."}},
 "studyCount":len(per_study),"totalSamples":all_total,"sequencedSamples":seq_total,"cnaSamples":cna_total,
 "failures":failures,"genes":genes_out,"perStudy":per_study}
out=pathlib.Path(__file__).parent/"evidence-snapshot.json"
out.write_text(json.dumps(snap,indent=1))
# CSV summary
import csv,io
buf=io.StringIO(); w=csv.writer(buf)
w.writerow(["gene","entrez","mutated_nonsilent_samples","sequenced_samples","mutation_pct","cna_profiled","deep_del_samples","deep_del_pct","amp_samples","amp_pct"])
for g in genes_out: w.writerow([g["symbol"],g["entrezGeneId"],g["mutatedSamplesNonSilent"],g["sequencedSamples"],g["mutationFrequencyPct"],g["cnaProfiledSamples"],g["deepDeletionSamples"],g["deepDeletionPct"],g["amplificationSamples"],g["amplificationPct"]])
(pathlib.Path(__file__).parent/"evidence-snapshot.csv").write_text(buf.getvalue())
print(json.dumps({"studies":len(per_study),"total":all_total,"seq":seq_total,"cna":cna_total,"failures":failures},indent=1))
for g in genes_out: print(g["symbol"],"mut%",g["mutationFrequencyPct"],"deepDel%",g["deepDeletionPct"],"amp%",g["amplificationPct"])
