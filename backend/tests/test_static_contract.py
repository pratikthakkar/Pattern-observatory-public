"""Static API contract checks — stdlib only, so they run even without
FastAPI/pytest installed:  python3 -c "import tests..." or via pytest."""
import ast
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
API = ROOT / "website/lab/api"


def load(name):
    return json.loads((API / name).read_text(encoding="utf-8"))


def resource_slugs():
    tree = ast.parse((ROOT / "backend/app/models.py").read_text(encoding="utf-8"))
    for node in tree.body:
        if isinstance(node, ast.Assign) and node.targets[0].id == "RESOURCES":
            return [k.value for k in node.value.keys]
    raise AssertionError("RESOURCES not found in models.py")


def test_resources_include_monetisation():
    slugs = resource_slugs()
    assert "monetisation-requests" in slugs and len(slugs) == 7


def test_openapi_covers_every_resource_and_error_envelope():
    spec = load("openapi.json")
    for slug in resource_slugs():
        assert f"/api/{slug}" in spec["paths"], slug
        assert f"/api/{slug}/{{id}}" in spec["paths"], slug
    for name in ("evidence", "benchmark", "modules"):
        assert f"/api/{name}" in spec["paths"] and f"/{name}.json" in spec["paths"]
    assert "Error" in spec["components"]["schemas"]
    assert "RecordPatch" in spec["components"]["schemas"]


def test_benchmark_100_cases_rounds_and_provenance():
    b = load("benchmark.json")
    assert b["counts"] == {"total": 100, "round1": 10, "round2": 15, "round3": 25, "round4": 25, "round5": 25,
                            "synthetic": 95, "realAggregate": 5}
    assert [c["id"] for c in b["cases"][:25]] == [chr(c) for c in range(ord("A"), ord("Y") + 1)]
    assert [c["id"] for c in b["cases"][25:50]] == [f"R3-{i:02d}" for i in range(1, 26)]
    assert [c["id"] for c in b["cases"][50:75]] == [f"R4-{i:02d}" for i in range(1, 26)]
    assert [c["id"] for c in b["cases"][75:]] == [f"R5-{i:02d}" for i in range(1, 26)]
    assert all(c["round"] == 1 for c in b["cases"][:10])
    assert all(c["round"] == 2 and c["kind"] == "synthetic" for c in b["cases"][10:25])
    assert all(c["round"] == 3 and c["kind"] == "synthetic" and c["category"] for c in b["cases"][25:50])
    assert all(c["round"] == 4 and c["kind"] == "synthetic" and c["category"] for c in b["cases"][50:75])
    assert all(c["round"] == 5 and c["kind"] == "synthetic" and c["category"] for c in b["cases"][75:])
    assert len({c["id"] for c in b["cases"]}) == 100
    assert all(len(c["verdict"]) >= 60 for c in b["cases"][25:])
    assert b["provenance"]["round2Source"].endswith("core.js")
    assert b["provenance"]["round3Source"].endswith("expand.js")
    assert b["provenance"]["round4Source"].endswith("loop5.js")
    assert b["provenance"]["round5Source"].endswith("loop6.js")
    assert b["caveats"]


def test_expand_iteration4_wired():
    html = (ROOT / "website/lab/index.html").read_text(encoding="utf-8")
    js = (ROOT / "website/lab/expand.js").read_text(encoding="utf-8")
    assert '"expand.js"' in (ROOT/'website/lab/loader.js').read_text() and 'src="expand.js"' not in html
    for marker in ("arenaRound3", "auditExamples", "paperSamples",
                   "ageingExplainers", "courseDepth", "moatVsData", "totalTraps:75"):
        assert marker in js, marker
    assert "example.org/synthetic-sample-" in js  # samples labelled synthetic
    assert "ACTUAL AGGREGATE DATA" in js


def test_modules_v1_truth():
    m = load("modules.json")
    assert m["counts"] == {"total": 10, "live": 7, "gated": 3}
    gated = {x["name"] for x in m["modules"] if x["status"] == "gated"}
    assert gated == {"API", "Expert Review Marketplace", "Diagnostics Research Copilot"}
    assert all("V0" not in x["label"] for x in m["modules"])
    assert m["provenance"]["deployment"] == "local-only; not deployed"


def test_evidence_provenance_fields():
    e = load("evidence.json")
    p = e["provenance"]
    assert p["aggregateOnly"] is True and p["retrievedAt"] == e["retrievedAt"]
    assert "cBioPortal" in p["sourceName"] and p["licenceNote"]
    assert e["schemaVersion"] and e["dataVersion"] and len(e["genes"]) == 10


def test_docs_cover_monetisation_and_errors():
    for rel in ("website/lab/api/README.md", "backend/README.md"):
        text = (ROOT / rel).read_text(encoding="utf-8")
        assert "monetisation-requests" in text, rel
        assert "rate_limited" in text and "validation_error" in text, rel


def test_no_secrets_or_private_links():
    bad = re.compile(r"(t\.me/\+|sk-[A-Za-z0-9]{20,}|ghp_[A-Za-z0-9]{20,}|"
                     r"(api[_-]?key|password|secret)\s*[:=]\s*['\"][^'\"<]{12,}['\"])")
    for base in (ROOT / "backend", API):
        for f in base.rglob("*"):
            if f.is_file() and ".venv" not in f.parts and "__pycache__" not in f.parts and f.suffix in (".py", ".md", ".json", ".yml", ".example", ".txt"):
                hits = [h for h in bad.findall(f.read_text(encoding="utf-8", errors="ignore"))
                        if "test-key" not in str(h) and "CHANGE_ME" not in str(h)]
                assert not hits, f"{f}: possible secret/private link {hits}"


def test_guards_pure_logic():
    import sys
    sys.path.insert(0, str(ROOT / "backend"))
    from app.guards import error_body, escape_like, validate_payload
    assert escape_like("100%_x\\") == "100\\%\\_x\\\\"
    assert error_body(404, "Not found")["error"]["code"] == "not_found"
    assert error_body(422, "Validation error", [{"loc": ["title"]}])["detail"][0]["loc"] == ["title"]
    validate_payload({"a": [1, {"b": 2}]})
    for bad_payload in ({"blob": "y" * 70000}, {f"k{i}": i for i in range(501)}, [1]):
        try:
            validate_payload(bad_payload)
        except ValueError:
            pass
        else:
            raise AssertionError(f"payload guard accepted {type(bad_payload)}")


def test_migration_covers_all_tables():
    text = (ROOT / "backend/migrations/versions/0001_initial.py").read_text(encoding="utf-8")
    for table in ("audits", "ledger_entries", "paper_audits", "experiments",
                  "course_progress", "expert_requests", "monetisation_requests"):
        assert table in text, table


if __name__ == "__main__":
    tests=[v for k,v in sorted(globals().items()) if k.startswith("test_") and callable(v)]
    for fn in tests:
        fn(); print("PASS",fn.__name__)
    print(f"RESULT pass={len(tests)} fail=0")


def test_loop5_wired():
    html = (ROOT / "website/lab/index.html").read_text(encoding="utf-8")
    js = (ROOT / "website/lab/loop5.js").read_text(encoding="utf-8")
    assert '"loop5.js"' in (ROOT/'website/lab/loader.js').read_text()
    for marker in ("perCancerExamples", "arenaRound4", "reviewerCalibration",
                   "ageingProvenance", "EMPTY · NO DATA", "DRAFT-NOT-LOADED", "totalTraps:75"):
        assert marker in js, marker


def test_loop144_osteopontin_biasflow_shoulderflexion():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop144.js").read_text(encoding="utf-8")
    assert "loop144.js" in loader and "loop144.css" in loader
    for marker in ("ost144","bfn144","sfl144","osteopontin-albumin-ratio-check","bias-flow-nebuliser-delivery-check","shoulder-flexion-reserve-check","bone-inflammation signal over supply stores","mist rides a continuous bias flow","arm lifting forward measured at the shoulder"):
        assert marker in js, marker


def test_loop145_mgp_oxygendriven_shoulderextension():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop145.js").read_text(encoding="utf-8")
    assert "loop145.js" in loader and "loop145.css" in loader
    for marker in ("mgp145","odn145","she145","matrix-gla-protein-albumin-ratio-check","oxygen-driven-nebuliser-delivery-check","shoulder-extension-reserve-check","calcification-brake signal over supply stores","oxygen flow drives the mist","arm reaching backward measured at the shoulder"):
        assert marker in js, marker


def test_loop146_fetuina_airdriven_shoulderabduction():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop146.js").read_text(encoding="utf-8")
    assert "loop146.js" in loader and "loop146.css" in loader
    for marker in ("fet146","adn146","sab146","fetuin-a-albumin-ratio-check","air-driven-nebuliser-delivery-check","shoulder-abduction-reserve-check","calcification-guard signal over supply stores","compressed air drives the mist","arm lifting sideways measured at the shoulder"):
        assert marker in js, marker


def test_loop147_pth_portable_shoulderadduction():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop147.js").read_text(encoding="utf-8")
    assert "loop147.js" in loader and "loop147.css" in loader
    for marker in ("pth147","ptn147","sad147","pth-albumin-ratio-check","portable-nebuliser-delivery-check","shoulder-adduction-reserve-check","parathyroid signal over supply stores","portable unit makes mist on the move","arm lowering across the body measured at the shoulder"):
        assert marker in js, marker


def test_loop148_calcitonin_usbpowered_shoulderhorizontaladduction():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop148.js").read_text(encoding="utf-8")
    assert "loop148.js" in loader and "loop148.css" in loader
    for marker in ("cal148","usb148","sha148","calcitonin-albumin-ratio-check","usb-powered-nebuliser-delivery-check","shoulder-horizontal-adduction-reserve-check","thyroid calcium signal over supply stores","USB power drives the mist","arm sweeping across the chest measured at the shoulder"):
        assert marker in js, marker


def test_loop149_calcitriol_batterypowered_shoulderhorizontalabduction():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop149.js").read_text(encoding="utf-8")
    assert "loop149.js" in loader and "loop149.css" in loader
    for marker in ("ctr149","bat149","shb149","calcitriol-albumin-ratio-check","battery-powered-nebuliser-delivery-check","shoulder-horizontal-abduction-reserve-check","active vitamin D signal over supply stores","battery charge drives the mist","arm opening away from the chest measured at the shoulder"):
        assert marker in js, marker


def test_loop150_pthrp_mainspowered_elbowextension():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop150.js").read_text(encoding="utf-8")
    assert "loop150.js" in loader and "loop150.css" in loader
    for marker in ("prp150","man150","elx150","pthrp-albumin-ratio-check","mains-powered-nebuliser-delivery-check","elbow-extension-reserve-check","calcium-mimic signal over supply stores","mains power drives the mist","forearm straightening measured at the elbow"):
        assert marker in js, marker


def test_loop151_vitamind_solarpowered_wristextension():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop151.js").read_text(encoding="utf-8")
    assert "loop151.js" in loader and "loop151.css" in loader
    for marker in ("vtd151","sol151","wex151","25-hydroxyvitamin-d-albumin-ratio-check","solar-powered-nebuliser-delivery-check","wrist-extension-reserve-check","storage vitamin D signal over supply stores","solar power drives the mist","hand bending backward measured at the wrist"):
        assert marker in js, marker


def test_loop152_dihydroxyvitamind_handcrank_wristradialdeviation():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop152.js").read_text(encoding="utf-8")
    assert "loop152.js" in loader and "loop152.css" in loader
    for marker in ("dhd152","crk152","wrd152","24-25-dihydroxyvitamin-d-albumin-ratio-check","hand-crank-nebuliser-delivery-check","wrist-radial-deviation-reserve-check","breakdown vitamin D signal over supply stores","hand cranking drives the mist","thumb-side bending measured at the wrist"):
        assert marker in js, marker


def test_loop153_vitamindbindingprotein_footpedal_wristulnardeviation():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop153.js").read_text(encoding="utf-8")
    assert "loop153.js" in loader and "loop153.css" in loader
    for marker in ("vbp153","ped153","wud153","vitamin-d-binding-protein-albumin-ratio-check","foot-pedal-nebuliser-delivery-check","wrist-ulnar-deviation-reserve-check","vitamin D carrier signal over supply stores","foot pedal pumping drives the mist","little-finger-side bending measured at the wrist"):
        assert marker in js, marker


def test_loop154_freevitamind_gravityfed_fingerextension():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop154.js").read_text(encoding="utf-8")
    assert "loop154.js" in loader and "loop154.css" in loader
    for marker in ("fvd154","grv154","fex154","free-25-hydroxyvitamin-d-albumin-ratio-check","gravity-fed-nebuliser-delivery-check","finger-extension-reserve-check","free vitamin D signal over supply stores","gravity head drives the mist","fingers straightening measured at the knuckles"):
        assert marker in js, marker


def test_loop155_bioavailablevitamind_venturi_fingerabduction():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop155.js").read_text(encoding="utf-8")
    assert "loop155.js" in loader and "loop155.css" in loader
    for marker in ("bvd155","ven155","fab155","bioavailable-25-hydroxyvitamin-d-albumin-ratio-check","venturi-nebuliser-delivery-check","finger-abduction-reserve-check","bioavailable vitamin D signal over supply stores","venturi entrainment drives the mist","fingers spreading measured at the knuckles"):
        assert marker in js, marker



def test_loop156_vitamind3_electrostatic_fingeradduction():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop156.js").read_text(encoding="utf-8")
    assert "loop156.js" in loader and "loop156.css" in loader
    for marker in ("d3a156","esn156","fad156","25-hydroxyvitamin-d3-albumin-ratio-check","electrostatic-nebuliser-delivery-check","finger-adduction-reserve-check","cholecalciferol-derived storage signal over supply stores","charged droplets steered by an electric field","fingers closing together measured at the knuckles"):
        assert marker in js, marker



def test_loop157_vitamind2_acoustic_thumbflexion():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop157.js").read_text(encoding="utf-8")
    assert "loop157.js" in loader and "loop157.css" in loader
    for marker in ("d2a157","acn157","tfl157","25-hydroxyvitamin-d2-albumin-ratio-check","acoustic-nebuliser-delivery-check","thumb-flexion-reserve-check","ergocalciferol-derived storage signal over supply stores","sound waves shake liquid into mist","thumb bending across the palm measured at the thumb joints"):
        assert marker in js, marker


def test_loop158_epivitamind3_capillary_thumbextension():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop158.js").read_text(encoding="utf-8")
    assert "loop158.js" in loader and "loop158.css" in loader
    for marker in ("epi158","cap158","tex158","3-epi-25-hydroxyvitamin-d3-albumin-ratio-check","capillary-action-nebuliser-delivery-check","thumb-extension-reserve-check","epimer storage signal over supply stores","capillary wicking feeds the mist","thumb straightening away from the palm measured at the thumb joints"):
        assert marker in js, marker


def test_loop159_vitamind3sulfate_spinningdisk_thumbabduction():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop159.js").read_text(encoding="utf-8")
    assert "loop159.js" in loader and "loop159.css" in loader
    for marker in ("sul159","spd159","tab159","25-hydroxyvitamin-d3-sulfate-albumin-ratio-check","spinning-disk-nebuliser-delivery-check","thumb-abduction-reserve-check","sulfated storage signal over supply stores","a spinning disk flings droplets into mist","thumb lifting away from the palm measured at the thumb joints"):
        assert marker in js, marker


def test_loop160_cholecalciferol_thermalinkjet_thumbadduction():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop160.js").read_text(encoding="utf-8")
    assert "loop160.js" in loader and "loop160.css" in loader
    for marker in ("cho160","tij160","tad160","cholecalciferol-albumin-ratio-check","thermal-inkjet-nebuliser-delivery-check","thumb-adduction-reserve-check","parent vitamin D3 signal over supply stores","heated nozzles eject droplets into mist","thumb closing toward the palm measured at the thumb joints"):
        assert marker in js, marker


def test_loop161_ergocalciferol_piezoelectricinkjet_thumbcircumduction():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop161.js").read_text(encoding="utf-8")
    assert "loop161.js" in loader and "loop161.css" in loader
    for marker in ("erg161","pij161","tci161","ergocalciferol-albumin-ratio-check","piezoelectric-inkjet-nebuliser-delivery-check","thumb-circumduction-reserve-check","parent vitamin D2 signal over supply stores","vibrating nozzles eject droplets into mist","thumb circling through its full arc measured at the thumb joints"):
        assert marker in js, marker

def test_loop162_previtamind3_surfaceacousticwave_wristcircumduction():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop162.js").read_text(encoding="utf-8")
    assert "loop162.js" in loader and "loop162.css" in loader
    for marker in ("pvd162","saw162","wci162","previtamin-d3-albumin-ratio-check","surface-acoustic-wave-nebuliser-delivery-check","wrist-circumduction-reserve-check","skin precursor signal over supply stores","surface waves shake liquid into mist","hand circling through its full arc measured at the wrist"):
        assert marker in js, marker

def test_loop163_lumisterol_standingwave_fingercircumduction():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop163.js").read_text(encoding="utf-8")
    assert "loop163.js" in loader and "loop163.css" in loader
    for marker in ("lum163","swn163","fci163","lumisterol-albumin-ratio-check","standing-wave-nebuliser-delivery-check","finger-circumduction-reserve-check","sunlight photoproduct signal over supply stores","standing waves trap droplets into mist","finger circling through its full arc measured at the finger"):
        assert marker in js, marker

def test_loop164_tachysterol_levitateddroplet_shouldercircumduction():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop164.js").read_text(encoding="utf-8")
    assert "loop164.js" in loader and "loop164.css" in loader
    for marker in ("tac164","ldn164","sci164","tachysterol-albumin-ratio-check","levitated-droplet-nebuliser-delivery-check","shoulder-circumduction-reserve-check","inactive photoproduct signal over supply stores","a levitated droplet sheds mist","arm circling through its full arc measured at the shoulder"):
        assert marker in js, marker


def test_loop165_dehydrocholesterol_microfluidic_hipcircumduction():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop165.js").read_text(encoding="utf-8")
    assert "loop165.js" in loader and "loop165.css" in loader
    for marker in ("dhc165","mfn165","hci165","7-dehydrocholesterol-albumin-ratio-check","microfluidic-nebuliser-delivery-check","hip-circumduction-reserve-check","skin precursor cholesterol signal over supply stores","microchannels shear liquid into mist","leg circling through its full arc measured at the hip"):
        assert marker in js, marker


def test_loop166_lanosterol_electrospray_anklecircumduction():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop166.js").read_text(encoding="utf-8")
    assert "loop166.js" in loader and "loop166.css" in loader
    for marker in ("lan166","esn166","aci166","lanosterol-albumin-ratio-check","electrospray-nebuliser-delivery-check","ankle-circumduction-reserve-check","cholesterol-synthesis precursor signal over supply stores","a charged cone sprays droplets into mist","foot circling through its full arc measured at the ankle"):
        assert marker in js, marker


def test_loop6_wired():
    html = (ROOT / "website/lab/index.html").read_text(encoding="utf-8")
    js = (ROOT / "website/lab/loop6.js").read_text(encoding="utf-8")
    assert '"loop6.js"' in (ROOT/'website/lab/loader.js').read_text()
    for marker in ("arenaRound5", "coDeletionExplorer", "calibrationCompare",
                   "joint co-deletion count is NOT", "totalTraps:100"):
        assert marker in js, marker

def test_loop7_lazy_and_fresh_calibration():
    html=(ROOT/"website/lab/index.html").read_text(encoding="utf-8")
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop7.js").read_text(encoding="utf-8")
    assert 'src="loader.js"' in html
    for src in ("expand.js","loop5.js","loop6.js","loop7.js"):
        assert f'src="{src}"' not in html and src in loader
    for marker in ("freshCalibration","claimIds","Bank exhausted","freshBank"):
        assert marker in js, marker
    initial=sum((ROOT/"website/lab"/f).stat().st_size for f in
      ("app.js","core.js","features-a.js","features-b.js","ux.js","moat.js","parity.js","loader.js","config.js",
       "style.css","core.css","features-a.css","features-b.css","ux.css","moat.css","data/evidence-data.js"))
    assert initial < 214000, initial


def test_loop8_readiness_review_verifier():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop8.js").read_text(encoding="utf-8")
    assert "loop8.js" in loader and "loop8.css" in loader
    for marker in ("readinessPacket","reviewQueue","packVerifier","contributor-readiness-packet","Completeness is not truth"):
        assert marker in js, marker


def test_loop9_drift_premortem_weekly():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop9.js").read_text(encoding="utf-8")
    assert "loop9.js" in loader and "loop9.css" in loader
    for marker in ("claimDrift","preMortem","weeklyPack","claim-drift-report","hypothesis-pre-mortem","weekly-question-pack","Nothing was posted"):
        assert marker in js, marker


def test_loop10_wilson_redteam_duequeue():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop10.js").read_text(encoding="utf-8")
    assert "loop10.js" in loader and "loop10.css" in loader
    for marker in ("wilsonExplorer","redTeam","dueQueue","wilson-interval","red-team-review","prediction-resolution-checklist","Zero events does not prove zero risk"):
        assert marker in js, marker

def test_loop11_multiplicity_causal_freshness():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop11.js").read_text(encoding="utf-8")
    assert "loop11.js" in loader and "loop11.css" in loader
    for marker in ("multiplicityExplorer","causalRoles","freshnessQueue","multiplicity-check","causal-role-check","evidence-freshness-queue","DO NOT condition on a collider"):
        assert marker in js, marker


def test_loop12_replication_negcontrols_tipping():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop12.js").read_text(encoding="utf-8")
    assert "loop12.js" in loader and "loop12.css" in loader
    for marker in ("replicationPlanner","negativeControls","tippingPoint","replication-plan","negative-control-plan","missingness-tipping-point","winner"):
        assert marker in js, marker


def test_loop13_evalue_fragility_netbenefit():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop13.js").read_text(encoding="utf-8")
    assert "loop13.js" in loader and "loop13.css" in loader
    for marker in ("evalue13","fragility13","netBenefit13","evalue-check","fragility-check","net-benefit-check","prices the excuse"):
        assert marker in js, marker


def test_loop14_bayes_cluster_heterogeneity():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop14.js").read_text(encoding="utf-8")
    assert "loop14.js" in loader and "loop14.css" in loader
    for marker in ("bayes14","cluster14","hetero14","bayes-odds-check","cluster-design-plan","heterogeneity-check","quote the prior"):
        assert marker in js, marker


def test_loop15_absolute_ni_regression():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop15.js").read_text(encoding="utf-8")
    assert "loop15.js" in loader and "loop15.css" in loader
    for marker in ("absoluteRisk15","noninferiority15","regressionMean15","absolute-risk-check","noninferiority-check","regression-to-mean-check","the baseline is the story"):
        assert marker in js, marker


def test_loop16_simpson_immortal_calibration():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop16.js").read_text(encoding="utf-8")
    assert "loop16.js" in loader and "loop16.css" in loader
    for marker in ("simpson16","immortal16","calibration16","simpson-check","immortal-time-check","calibration-check","case-mix, not treatment"):
        assert marker in js, marker


def test_loop17_interaction_verification_leakage():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop17.js").read_text(encoding="utf-8")
    assert "loop17.js" in loader and "loop17.css" in loader
    for marker in ("interaction17","verification17","leakage17","additive-interaction-check","verification-bias-check","data-leakage-gate","only checking positives invents sensitivity"):
        assert marker in js, marker


def test_loop18_capture_positivity_leadtime():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop18.js").read_text(encoding="utf-8")
    assert "loop18.js" in loader and "loop18.css" in loader
    for marker in ("capture18","positivity18","leadtime18","capture-recapture-check","positivity-overlap-check","lead-time-bias-check","earlier labels are not longer lives"):
        assert marker in js, marker


def test_loop19_instrument_excess_screenharm():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop19.js").read_text(encoding="utf-8")
    assert "loop19.js" in loader and "loop19.css" in loader
    for marker in ("instrument19","excess19","screenharm19","instrumental-variable-check","excess-significance-check","screening-benefit-harm-ledger","a weak lever magnifies every bias"):
        assert marker in js, marker


def test_loop20_competing_measure_spectrum_perf():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    html=(ROOT/"website/lab/index.html").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop20.js").read_text(encoding="utf-8")
    assert "loop20.js" in loader and "loop20.css" in loader
    assert "monetisation.js" in loader and 'src="monetisation.js"' not in html
    for marker in ("competing20","measure20","spectrum20","competing-risk-check","measurement-error-check","spectrum-bias-check","the dead cannot die again","blurry ruler","sickest patients flatter the test"):
        assert marker in js, marker
    assert (ROOT/"website/lab/images/hero-cell-city.jpg").stat().st_size < 85000


def test_loop21_attrition_surrogate_batch():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop21.js").read_text(encoding="utf-8")
    assert "loop21.js" in loader and "loop21.css" in loader
    for marker in ("attrition21","surrogate21","batch21","attrition-bounds-check","surrogate-endpoint-check","batch-effect-check","the missing can flip the claim","moving the marker is not saving the patient","run order can invent the signal"):
        assert marker in js, marker


def test_loop22_sequential_optimism_healthyuser():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop22.js").read_text(encoding="utf-8")
    assert "loop22.js" in loader and "loop22.css" in loader
    for marker in ("sequential22","optimism22","healthyuser22","sequential-alpha-spending-check","prediction-optimism-check","healthy-user-confounding-check","peeking spends your alpha","apparent AUC flatters the model","who chooses treatment can invent the benefit"):
        assert marker in js, marker


def test_loop23_diffdiff_balance_egger():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop23.js").read_text(encoding="utf-8")
    assert "loop23.js" in loader and "loop23.css" in loader
    for marker in ("diffdiff23","balance23","egger23","difference-in-differences-check","covariate-balance-check","egger-funnel-asymmetry-check","parallel trends carry the whole claim","p-values cannot prove groups match","small studies shouting louder is a warning"):
        assert marker in js, marker


def test_loop24_its_transport_dose():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop24.js").read_text(encoding="utf-8")
    assert "loop24.js" in loader and "loop24.css" in loader
    for marker in ("its24","transport24","dose24","interrupted-time-series-check","transportability-check","dose-response-check","the trend was already moving","trial patients are not your patients","more exposure should move the needle in order"):
        assert marker in js, marker


def test_loop25_rd_mediation_roc():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop25.js").read_text(encoding="utf-8")
    assert "loop25.js" in loader and "loop25.css" in loader
    for marker in ("rd25","mediation25","roc25","regression-discontinuity-check","mediation-decomposition-check","roc-threshold-cost-check","the jump at the cutoff is the claim","through the pathway, or around it","best cutoff depends on what a miss costs"):
        assert marker in js, marker


def test_loop26_purity_rmst_rcv():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop26.js").read_text(encoding="utf-8")
    assert "loop26.js" in loader and "loop26.css" in loader
    for marker in ("purity26","rmst26","rcv26","tumour-purity-ccf-check","restricted-mean-survival-check","reference-change-value-check","dilution hides the rogue share","months lived, not just ratios","a wobble is not a signal"):
        assert marker in js, marker

def test_loop27_kappa_bland_lod():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop27.js").read_text(encoding="utf-8")
    assert "loop27.js" in loader and "loop27.css" in loader
    for marker in ("kappa27","bland27","lod27","reviewer-kappa-check","bland-altman-agreement-check","limit-of-detection-check","agreement beyond luck","correlation is not agreement","empty tube, empty answer"):
        assert marker in js, marker


def test_loop28_kinetics_depth_carryover():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop28.js").read_text(encoding="utf-8")
    assert "loop28.js" in loader and "loop28.css" in loader
    for marker in ("kinetics28","depth28","crossover28","ctdna-kinetics-check","sequencing-depth-error-check","crossover-carryover-check","speed, not just level","depth fights error","yesterday's dose in today's arm"):
        assert marker in js, marker


def test_loop29_fdr_interaction_chip():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop29.js").read_text(encoding="utf-8")
    assert "loop29.js" in loader and "loop29.css" in loader
    for marker in ("fdr29","interaction29","chip29","bh-false-discovery-check","interaction-power-check","chip-contamination-check","many tests, honest q-values","subgroups cost four times","blood cells impersonating tumour"):
        assert marker in js, marker


def test_loop30_tmb_nesting_zero_event():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop30.js").read_text(encoding="utf-8")
    assert "loop30.js" in loader and "loop30.css" in loader
    for marker in ("tmb30","nesting30","zero30","tmb-uncertainty-check","subclone-nesting-check","zero-event-rule-of-three-check","a threshold is not a cliff","children cannot outgrow the parent","zero seen is not zero risk"):
        assert marker in js, marker


def test_loop31_mutex_dropout_curse():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop31.js").read_text(encoding="utf-8")
    assert "loop31.js" in loader and "loop31.css" in loader
    for marker in ("mutex31","dropout31","curse31","mutual-exclusivity-check","allele-dropout-check","winners-curse-shrinkage-check","together less often than chance","never entered the tube","discovery estimate is inflated"):
        assert marker in js, marker


def test_loop32_copynumber_itt_neoantigen():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop32.js").read_text(encoding="utf-8")
    assert "loop32.js" in loader and "loop32.css" in loader
    for marker in ("cn32","itt32","neo32","copy-number-log2-check","itt-dilution-check","neoantigen-funnel-check","log2 ratio is not copies","non-adherence shrinks","never reach the tray"):
        assert marker in js, marker


def test_loop33_loh_greyzone_delivery():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop33.js").read_text(encoding="utf-8")
    assert "loop33.js" in loader and "loop33.css" in loader
    for marker in ("loh33","grey33","del33","loh-baf-check","grey-zone-check","delivery-rounds-check","B-allele drift is not proof","excluding indeterminates flatters","repeat doses cannot fix a sanctuary"):
        assert marker in js, marker


def test_loop34_matchednormal_methylation_recist():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop34.js").read_text(encoding="utf-8")
    assert "loop34.js" in loader and "loop34.css" in loader
    for marker in ("norm34","meth34","rec34","matched-normal-germline-check","methylation-mixture-check","recist-nadir-check","a badge in good cells is not rogue-only","a blended bookmark hides","shrinking from baseline can still be progression"):
        assert marker in js, marker



def test_loop35_composition_pk_biopsy():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop35.js").read_text(encoding="utf-8")
    assert "loop35.js" in loader and "loop35.css" in loader
    for marker in ("comp35","pk35","biopsy35","compositional-rna-check","pk-coverage-check","biopsy-miss-check","counts are not expression","peak is not coverage","one core is not the tumour"):
        assert marker in js, marker


def test_loop36_bliss_doublet_ffpe():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop36.js").read_text(encoding="utf-8")
    assert "loop36.js" in loader and "loop36.css" in loader
    for marker in ("bliss36","dbl36","ffpe36","bliss-synthetic-lethality-check","single-cell-doublet-check","ffpe-deamination-artefact-check","two survivable losses can kill together","two cells in one barcode fake a hybrid","damaged pages fake mutations"):
        assert marker in js, marker


def test_loop37_crispr_persister_clock():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop37.js").read_text(encoding="utf-8")
    assert "loop37.js" in loader and "loop37.css" in loader
    for marker in ("crispr37","persist37","clock37","crispr-guide-depletion-check","dormant-persister-regrowth-check","epigenetic-clock-acceleration-check","guides that vanish mark a needed page","sleeping cells set the relapse clock","bookmark age is not platform age"):
        assert marker in js, marker


def test_loop38_hopping_sweep_escape():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop38.js").read_text(encoding="utf-8")
    assert "loop38.js" in loader and "loop38.css" in loader
    for marker in ("hop38","sweep38","escape38","index-hopping-check","selection-sweep-check","antigen-loss-escape-check","borrowed barcodes fake a signal","a small edge compounds","killing the visible selects the invisible"):
        assert marker in js, marker


def test_loop39_panel_ase_repertoire():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop39.js").read_text(encoding="utf-8")
    assert "loop39.js" in loader and "loop39.css" in loader
    for marker in ("panel39","ase39","rep39","panel-breadth-check","allele-specific-expression-check","repertoire-clonality-check","unread pages cannot report mutations","a present page can stay quiet","many police or one loud family"):
        assert marker in js, marker


def test_loop40_signature_senescence_adaptive():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop40.js").read_text(encoding="utf-8")
    assert "loop40.js" in loader and "loop40.css" in loader
    for marker in ("sig40","sen40","adapt40","mutational-signature-check","senescence-burden-check","adaptive-therapy-check","a fingerprint needs a background","zombie cells shout through SASP","killing the sensitive frees the resistant"):
        assert marker in js, marker


def test_loop41_spatial_bed_telomere():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop41.js").read_text(encoding="utf-8")
    assert "loop41.js" in loader and "loop41.css" in loader
    for marker in ("spat41","bed41","telo41","spatial-immune-exclusion-check","bed-fractionation-check","telomere-attrition-check","police outside the wall","same total dose, different punch","the fuse on the stamp"):
        assert marker in js, marker


def test_loop42_hrd_adc_heteroplasmy():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop42.js").read_text(encoding="utf-8")
    assert "loop42.js" in loader and "loop42.css" in loader
    for marker in ("hrd42","adc42","mito42","hrd-scar-check","adc-bystander-check","heteroplasmy-threshold-check","footprints of a broken repair bridge","the packet that splashes","how many broken power stations"):
        assert marker in js, marker


def test_loop43_msi_cart_proteostasis():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop43.js").read_text(encoding="utf-8")
    assert "loop43.js" in loader and "loop43.css" in loader
    for marker in ("msi43","car43","pro43","msi-dmmr-check","car-t-persistence-check","proteostasis-balance-check","stuttering repeats","trained police that multiply then fade","the cleanup crew falls behind"):
        assert marker in js, marker


def test_loop44_fragmentomics_loewe_hypoxia():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop44.js").read_text(encoding="utf-8")
    assert "loop44.js" in loader and "loop44.css" in loader
    for marker in ("frag44","loewe44","hyp44","cfdna-fragmentomics-check","loewe-combination-check","hypoxia-diffusion-check","short pages travel differently","two packets, one effect line","oxygen has a walking distance"):
        assert marker in js, marker


def test_loop45_wgd_epitope_prs():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop45.js").read_text(encoding="utf-8")
    assert "loop45.js" in loader and "loop45.css" in loader
    for marker in ("wgd45","epi45","prs45","whole-genome-doubling-check","epitope-escape-check","polygenic-risk-transport-check","the whole book copied twice","one badge is one lock to pick","a score can lose its accent"):
        assert marker in js, marker


def test_loop46_pdl1_occupancy_drift():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop46.js").read_text(encoding="utf-8")
    assert "loop46.js" in loader and "loop46.css" in loader
    for marker in ("pdl46","occ46","drift46","pdl1-cps-tps-check","receptor-occupancy-check","stem-cell-drift-check","same stain, two denominators","the trough is when locks reopen","neutral clones can win by lottery"):
        assert marker in js, marker


def test_loop47_ki67_efflux_grip():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop47.js").read_text(encoding="utf-8")
    assert "loop47.js" in loader and "loop47.css" in loader
    for marker in ("ki47","eff47","grip47","ki67-hotspot-check","efflux-pump-check","grip-strength-reserve-check","the busiest street is not the whole city","the bouncer throws packets back out","strength is a savings account"):
        assert marker in js, marker


def test_loop48_suv_bbb_vo2():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop48.js").read_text(encoding="utf-8")
    assert "loop48.js" in loader and "loop48.css" in loader
    for marker in ("suv48","bbb48","vo48","pet-partial-volume-check","blood-brain-barrier-check","vo2max-reserve-check","small lesions look cooler than they are","the brain gate taxes every packet","fitness is a fuse too"):
        assert marker in js, marker


def test_loop49_her2_radioligand_gait():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop49.js").read_text(encoding="utf-8")
    assert "loop49.js" in loader and "loop49.css" in loader
    for marker in ("her49","rad49","gait49","her2-ish-check","radioligand-dosimetry-check","gait-speed-reserve-check","count the badges and the street they sit on","address is not dose","walking speed is a vital sign"):
        assert marker in js, marker


def test_loop50_allred_rdi_bone():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop50.js").read_text(encoding="utf-8")
    assert "loop50.js" in loader and "loop50.css" in loader
    for marker in ("all50","rdi50","bone50","er-allred-check","relative-dose-intensity-check","bone-density-reserve-check","how many cells wear the badge, and how brightly","dose promised is not dose delivered","the skeleton spends its savings slowly"):
        assert marker in js, marker


def test_loop51_gleason_penetration_kidney():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop51.js").read_text(encoding="utf-8")
    assert "loop51.js" in loader and "loop51.css" in loader
    for marker in ("gle51","pen51","kid51","gleason-grade-group-check","stromal-penetration-check","kidney-reserve-check","order matters, not only the sum","reaching the edge is not reaching the centre","silent filters, finite reserve"):
        assert marker in js, marker


def test_loop52_breslow_escape_hearing():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop52.js").read_text(encoding="utf-8")
    assert "loop52.js" in loader and "loop52.css" in loader
    for marker in ("bre52","esc52","hea52","breslow-thickness-check","endosomal-escape-check","hearing-reserve-check","depth is the ruler, ulceration is the alarm","swallowed is not delivered","the quiet sense spends silently"):
        assert marker in js, marker

def test_loop53_nottingham_mrna_lung():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop53.js").read_text(encoding="utf-8")
    assert "loop53.js" in loader and "loop53.css" in loader
    for marker in ("not53","mrna53","lung53","nottingham-grade-check","mrna-expression-check","lung-reserve-check","three scores, one grade","a fading instruction prints briefly","breath spent a sip at a time"):
        assert marker in js, marker


def test_loop54_mitotic_liver_thymic():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop54.js").read_text(encoding="utf-8")
    assert "loop54.js" in loader and "loop54.css" in loader
    for marker in ("mit54","nano54","thy54","mitotic-density-check","nanoparticle-liver-sink-check","thymic-output-check","count without area is not a rate","the liver eats first","new police recruits thin out"):
        assert marker in js, marker


def test_loop55_node_ph_muscle():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop55.js").read_text(encoding="utf-8")
    assert "loop55.js" in loader and "loop55.css" in loader
    for marker in ("lnr55","ph55","mus55","lymph-node-ratio-check","ph-partition-check","muscle-reserve-check","positive count needs its denominator","acid locks the packet outside","muscle savings spent quietly"):
        assert marker in js, marker


def test_loop56_margin_binding_cognitive():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop56.js").read_text(encoding="utf-8")
    assert "loop56.js" in loader and "loop56.css" in loader
    for marker in ("mar56","bind56","cog56","surgical-margin-check","protein-binding-check","cognitive-reserve-check","the edge is a measurement","most of the packet is handcuffed","spare thinking capacity"):
        assert marker in js, marker


def test_loop57_budding_renal_vision():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop57.js").read_text(encoding="utf-8")
    assert "loop57.js" in loader and "loop57.css" in loader
    for marker in ("bud57","ren57","vis57","tumour-budding-check","renal-clearance-check","vision-reserve-check","buds are rogue scouts","the kidney drains the packet","the window fogs slowly"):
        assert marker in js, marker


def test_loop58_til_firstpass_arterial():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop58.js").read_text(encoding="utf-8")
    assert "loop58.js" in loader and "loop58.css" in loader
    for marker in ("til58","fp58","art58","stromal-til-check","hepatic-first-pass-check","arterial-stiffness-reserve-check","police inside the neighbourhood","the liver takes first cut","the pipes stiffen"):
        assert marker in js, marker


def test_loop59_perineural_prodrug_balance():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop59.js").read_text(encoding="utf-8")
    assert "loop59.js" in loader and "loop59.css" in loader
    for marker in ("pni59","pro59","bal59","perineural-invasion-check","prodrug-activation-check","balance-reserve-check","rogue cells use the nerve road","the packet wakes only at the address","standing on one leg is a system test"):
        assert marker in js, marker

def test_loop60_necrosis_engager_reaction():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop60.js").read_text(encoding="utf-8")
    assert "loop60.js" in loader and "loop60.css" in loader
    for marker in ("nec60","eng60","rea60","necrosis-share-check","bispecific-engager-check","reaction-time-reserve-check","dead districts tell a growth story","one hand on police, one hand on rogue","the brake pedal of the nervous system"):
        assert marker in js, marker

def test_loop61_lvi_transporter_sleep():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop61.js").read_text(encoding="utf-8")
    assert "loop61.js" in loader and "loop61.css" in loader
    for marker in ("lvi61","upt61","sle61","lymphovascular-invasion-check","transporter-uptake-check","sleep-efficiency-reserve-check","rogue cells found the river gates","the gate crew decides who enters","the night repair shift"):
        assert marker in js, marker

def test_loop62_ene_recycling_olfactory():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop62.js").read_text(encoding="utf-8")
    assert "loop62.js" in loader and "loop62.css" in loader
    for marker in ("ene62","rec62","olf62","extranodal-extension-check","receptor-recycling-check","olfactory-reserve-check","rogue cells broke the node wall","the door that comes back","the nose as an early sensor"):
        assert marker in js, marker


def test_loop63_deposits_complement_proprioception():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop63.js").read_text(encoding="utf-8")
    assert "loop63.js" in loader and "loop63.css" in loader
    for marker in ("dep63","cmp63","pro63","tumour-deposit-check","complement-lysis-check","proprioception-reserve-check","satellite camps outside stations","tagging rogue cells for demolition","the body position sensor"):
        assert marker in js, marker


def test_loop64_serosal_nk_taste():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop64.js").read_text(encoding="utf-8")
    assert "loop64.js" in loader and "loop64.css" in loader
    for marker in ("ser64","nk64","tas64","serosal-invasion-check","nk-serial-killing-check","taste-reserve-check","rogue cells reach the outer wall","patrol officers, one rogue at a time","the tongue sensor panel"):
        assert marker in js, marker


def test_loop65_balance_virus_saliva():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop65.js").read_text(encoding="utf-8")
    assert "loop65.js" in loader and "loop65.css" in loader
    for marker in ("bal65","vir65","sal65","proliferation-apoptosis-balance-check","oncolytic-virus-burst-check","saliva-flow-reserve-check","births versus clean deaths","one infected house, many sparks","the mouth river runs thinner"):
        assert marker in js, marker


def test_loop66_microvessel_priming_skin():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop66.js").read_text(encoding="utf-8")
    assert "loop66.js" in loader and "loop66.css" in loader
    for marker in ("mvd66","dc66","skin66","microvessel-density-check","dendritic-cell-priming-check","skin-barrier-reserve-check","new supply roads into the district","badge couriers train the police","the city wall leaks slowly"):
        assert marker in js, marker


def test_loop67_macrophage_depot_tear():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop67.js").read_text(encoding="utf-8")
    assert "loop67.js" in loader and "loop67.css" in loader
    for marker in ("mac67","dep67","tear67","macrophage-polarisation-check","adjuvant-depot-release-check","tear-flow-reserve-check","repair crews guarding the rogue district","a slow-release training camp","the eye river runs thinner"):
        assert marker in js, marker


def test_loop68_stroma_exosome_lens():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop68.js").read_text(encoding="utf-8")
    assert "loop68.js" in loader and "loop68.css" in loader
    for marker in ("stroma68","exo68","acc68","tumour-stroma-ratio-check","exosome-cargo-delivery-check","lens-accommodation-reserve-check","scaffolding streets around the rogue houses","tiny courier bubbles, mostly lost","the eye lens stiffens"):
        assert marker in js, marker


def test_loop69_caf_photodynamic_cartilage():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop69.js").read_text(encoding="utf-8")
    assert "loop69.js" in loader and "loop69.css" in loader
    for marker in ("caf69","pdt69","cart69","caf-share-check","photodynamic-light-depth-check","cartilage-reserve-check","builders hired by the rogue district","torchlight fading into the district","the joint cushion thins"):
        assert marker in js, marker


def test_loop70_mdsc_hyperthermia_mitochondrial():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop70.js").read_text(encoding="utf-8")
    assert "loop70.js" in loader and "loop70.css" in loader
    for marker in ("mdsc70","heat70","mito70","mdsc-share-check","hyperthermia-thermal-dose-check","mitochondrial-reserve-check","peacekeepers who silence the police","heating the district, counting real dose","power stations lose output"):
        assert marker in js, marker


def test_loop71_treg_cryo_wound():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop71.js").read_text(encoding="utf-8")
    assert "loop71.js" in loader and "loop71.css" in loader
    for marker in ("treg71","cryo71","wound71","treg-share-check","freeze-thaw-viability-check","wound-healing-reserve-check","brake officers among the police","frozen couriers lose passengers","the repair crew slows"):
        assert marker in js, marker


def test_loop72_exhausted_coldchain_nerve():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop72.js").read_text(encoding="utf-8")
    assert "loop72.js" in loader and "loop72.css" in loader
    for marker in ("exh72","cold72","nerve72","exhausted-tcell-share-check","cold-chain-potency-check","nerve-conduction-reserve-check","tired police at the gate","the icebox leaks potency","signals slow on old wires"):
        assert marker in js, marker


def test_loop73_tls_lymphatic_vestibular():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop73.js").read_text(encoding="utf-8")
    assert "loop73.js" in loader and "loop73.css" in loader
    for marker in ("tls73","lym73","ves73","tertiary-lymphoid-structure-density-check","lymphatic-drainage-check","vestibular-reserve-check","police stations built inside the district","most packets never reach the station","the inner gyroscope drifts"):
        assert marker in js, marker


def test_loop74_nlr_retention_haemoglobin():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop74.js").read_text(encoding="utf-8")
    assert "loop74.js" in loader and "loop74.css" in loader
    for marker in ("nlr74","ret74","hb74","neutrophil-lymphocyte-ratio-check","intratumoural-retention-check","haemoglobin-reserve-check","alarm bells versus trained police","injected is not the same as staying","oxygen couriers thin out"):
        assert marker in js, marker


def test_loop75_cd8_treg_microneedle_albumin():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop75.js").read_text(encoding="utf-8")
    assert "loop75.js" in loader and "loop75.css" in loader
    for marker in ("ctr75","mn75","alb75","cd8-treg-ratio-check","microneedle-delivery-check","albumin-reserve-check","killers versus brake officers","many tiny doors","the carrier fleet thins"):
        assert marker in js, marker


def test_loop76_mast_lipid_corneal():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop76.js").read_text(encoding="utf-8")
    assert "loop76.js" in loader and "loop76.css" in loader
    for marker in ("mast76","lip76","cor76","mast-cell-density-check","ionizable-lipid-protonation-check","corneal-endothelial-reserve-check","alarm granule crews","wake only indoors","window crew does not regrow"):
        assert marker in js, marker


def test_loop77_eosinophil_cavitation_photoreceptor():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop77.js").read_text(encoding="utf-8")
    assert "loop77.js" in loader and "loop77.css" in loader
    for marker in ("eos77","cav77","pho77","eosinophil-density-check","ultrasound-cavitation-delivery-check","photoreceptor-reserve-check","pink alarm crews","tiny bubbles pop open the gate","light sensors do not regrow"):
        assert marker in js, marker


def test_loop78_basophil_magnetic_hair():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop78.js").read_text(encoding="utf-8")
    assert "loop78.js" in loader and "loop78.css" in loader
    for marker in ("bas78","mag78","hai78","basophil-density-check","magnetic-targeting-delivery-check","hair-follicle-reserve-check","rare alarm crews","magnet must hold the courier","follicle crew thins"):
        assert marker in js, marker

def test_loop79_platelet_electroporation_sweat():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop79.js").read_text(encoding="utf-8")
    assert "loop79.js" in loader and "loop79.css" in loader
    for marker in ("plr79","ele79","swe79","platelet-lymphocyte-ratio-check","electroporation-delivery-check","sweat-gland-reserve-check","patch crews versus trained police","brief doors, some crews fall","cooling crew thins"):
        assert marker in js, marker

def test_loop80_inflammation_aerosol_periodontal():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop80.js").read_text(encoding="utf-8")
    assert "loop80.js" in loader and "loop80.css" in loader
    for marker in ("sii80","aer80","per80","systemic-immune-inflammation-check","inhaled-aerosol-deposition-check","periodontal-reserve-check","patch crews and alarm bells together","mist must land, not just fly","tooth foundations thin"):
        assert marker in js, marker


def test_loop81_monocyte_nasal_disc():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop81.js").read_text(encoding="utf-8")
    assert "loop81.js" in loader and "loop81.css" in loader
    for marker in ("mlr81","nas81","dis81","monocyte-lymphocyte-ratio-check","nasal-delivery-check","disc-height-reserve-check","cleanup crews versus trained police","the nose sweeps its own doorstep","spine cushions thin"):
        assert marker in js, marker

def test_loop82_glasgow_sublingual_tendon():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop82.js").read_text(encoding="utf-8")
    assert "loop82.js" in loader and "loop82.css" in loader
    for marker in ("gps82","sub82","ten82","glasgow-prognostic-score-check","sublingual-delivery-check","tendon-elasticity-reserve-check","fire alarm plus supply store","melt before the swallow","springs stiffen"):
        assert marker in js, marker


def test_loop83_agr_patch_baroreflex():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop83.js").read_text(encoding="utf-8")
    assert "loop83.js" in loader and "loop83.css" in loader
    for marker in ("agr83","pat83","bar83","albumin-globulin-ratio-check","transdermal-patch-delivery-check","baroreflex-reserve-check","supply stores versus alarm proteins","slow leak through the wall","pressure sensors slow"):
        assert marker in js, marker


def test_loop84_pni_eyedrop_mip():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop84.js").read_text(encoding="utf-8")
    assert "loop84.js" in loader and "loop84.css" in loader
    for marker in ("pni84","eye84","mip84","prognostic-nutritional-index-check","eye-drop-delivery-check","inspiratory-muscle-reserve-check","stores plus police headcount","most of the drop washes away","the bellows weaken"):
        assert marker in js, marker


def test_loop85_conut_buccal_chairstand():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop85.js").read_text(encoding="utf-8")
    assert "loop85.js" in loader and "loop85.css" in loader
    for marker in ("con85","buc85","chr85","conut-score-check","buccal-film-delivery-check","chair-stand-reserve-check","three pantry shelves","the film must melt and cross","rising without hands"):
        assert marker in js, marker


def test_loop86_gnri_jet_tug():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop86.js").read_text(encoding="utf-8")
    assert "loop86.js" in loader and "loop86.css" in loader
    for marker in ("gnr86","jet86","tug86","gnri-check","jet-injector-delivery-check","timed-up-and-go-reserve-check","stores weighed against the frame","a fast stream, splash losses","stand, walk, turn, sit"):
        assert marker in js, marker


def test_loop87_car_osmotic_shoulder():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop87.js").read_text(encoding="utf-8")
    assert "loop87.js" in loader and "loop87.css" in loader
    for marker in ("car87","osm87","sho87","crp-albumin-ratio-check","osmotic-pump-delivery-check","shoulder-range-reserve-check","fire alarm over supply stores","a slow drip, steady pressure","reaching the top shelf"):
        assert marker in js, marker


def test_loop88_far_ring_ankle():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop88.js").read_text(encoding="utf-8")
    assert "loop88.js" in loader and "loop88.css" in loader
    for marker in ("far88","ring88","ank88","fibrinogen-albumin-ratio-check","vaginal-ring-delivery-check","ankle-dorsiflexion-reserve-check","clot thread over supply stores","a slow ring, steady release","knee over toes"):
        assert marker in js, marker


def test_loop89_cally_implant_hip():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop89.js").read_text(encoding="utf-8")
    assert "loop89.js" in loader and "loop89.css" in loader
    for marker in ("cal89","imp89","hip89","cally-index-check","subdermal-implant-delivery-check","hip-flexion-reserve-check","stores and police over the fire alarm","a tiny rod, months of drip","lifting the knee to the chest"):
        assert marker in js, marker


def test_loop90_ldh_ip_knee():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop90.js").read_text(encoding="utf-8")
    assert "loop90.js" in loader and "loop90.css" in loader
    for marker in ("ldh90","ip90","kne90","ldh-albumin-ratio-check","intraperitoneal-delivery-check","knee-flexion-reserve-check","spilled cell contents over supply stores","bathing the abdominal district","bending deep enough to squat"):
        assert marker in js, marker


def test_loop91_ferritin_pleural_elbow():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop91.js").read_text(encoding="utf-8")
    assert "loop91.js" in loader and "loop91.css" in loader
    for marker in ("fer91","ple91","elb91","ferritin-albumin-ratio-check","pleural-delivery-check","elbow-flexion-reserve-check","iron-store alarm over supply stores","bathing the chest lining","bringing hand to mouth"):
        assert marker in js, marker


def test_loop92_ddimer_intravesical_wrist():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop92.js").read_text(encoding="utf-8")
    assert "loop92.js" in loader and "loop92.css" in loader
    for marker in ("ddi92","bla92","wri92","d-dimer-albumin-ratio-check","intravesical-delivery-check","wrist-flexion-reserve-check","clot debris over supply stores","bathing the bladder lining","bending the hand to push up"):
        assert marker in js, marker


def test_loop93_uric_joint_neck():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop93.js").read_text(encoding="utf-8")
    assert "loop93.js" in loader and "loop93.css" in loader
    for marker in ("ura93","joi93","nec93","uric-acid-albumin-ratio-check","intra-articular-delivery-check","neck-rotation-reserve-check","crystal fuel over supply stores","bathing the joint space","turning to check the blind spot"):
        assert marker in js, marker



def test_loop94_bilirubin_intrathecal_trunk():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop94.js").read_text(encoding="utf-8")
    assert "loop94.js" in loader and "loop94.css" in loader
    for marker in ("bil94","ith94","tru94","bilirubin-albumin-ratio-check","intrathecal-delivery-check","trunk-rotation-reserve-check","yellow pigment over supply stores","bathing the spinal fluid","turning to reach behind"):
        assert marker in js, marker


def test_loop95_creatinine_pericardial_forearm():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop95.js").read_text(encoding="utf-8")
    assert "loop95.js" in loader and "loop95.css" in loader
    for marker in ("cre95","per95","for95","creatinine-albumin-ratio-check","pericardial-delivery-check","forearm-rotation-reserve-check","filter waste over supply stores","bathing the heart sac","turning a key and a doorknob"):
        assert marker in js, marker


def test_loop96_alp_intraosseous_thumb():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop96.js").read_text(encoding="utf-8")
    assert "loop96.js" in loader and "loop96.css" in loader
    for marker in ("alp96","ios96","thu96","alp-albumin-ratio-check","intraosseous-delivery-check","thumb-opposition-reserve-check","bone and bile signal over supply stores","through the bone doorway","pinching buttons and coins"):
        assert marker in js, marker


def test_loop97_ggt_intravitreal_jaw():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop97.js").read_text(encoding="utf-8")
    assert "loop97.js" in loader and "loop97.css" in loader
    for marker in ("ggt97","vit97","jaw97","ggt-albumin-ratio-check","intravitreal-delivery-check","jaw-opening-reserve-check","liver and bile signal over supply stores","bathing the eye gel","biting apples and yawning"):
        assert marker in js, marker


def test_loop98_ast_epidural_pinch():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop98.js").read_text(encoding="utf-8")
    assert "loop98.js" in loader and "loop98.css" in loader
    for marker in ("ast98","epi98","pin98","ast-albumin-ratio-check","epidural-delivery-check","pinch-strength-reserve-check","cell-strain signal over supply stores","bathing the spinal sleeve","opening jars and turning keys"):
        assert marker in js, marker


def test_loop99_alt_subcutaneous_toe():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop99.js").read_text(encoding="utf-8")
    assert "loop99.js" in loader and "loop99.css" in loader
    for marker in ("alt99","sub99","toe99","alt-albumin-ratio-check","subcutaneous-delivery-check","toe-flexion-reserve-check","liver-cell signal over supply stores","depot under the skin","pushing off with every step"):
        assert marker in js, marker


def test_loop100_amylase_intramuscular_heel():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop100.js").read_text(encoding="utf-8")
    assert "loop100.js" in loader and "loop100.css" in loader
    for marker in ("amy100","im100","heel100","amylase-albumin-ratio-check","intramuscular-delivery-check","heel-rise-reserve-check","pancreas signal over supply stores","depot inside muscle","rising onto tiptoes"):
        assert marker in js, marker


def test_loop101_lipase_intravenous_sit():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop101.js").read_text(encoding="utf-8")
    assert "loop101.js" in loader and "loop101.css" in loader
    for marker in ("lip101","iv101","sit101","lipase-albumin-ratio-check","intravenous-delivery-check","sit-to-stand-reserve-check","fat-cutting signal over supply stores","straight into the bloodstream","rising from a chair without hands"):
        assert marker in js, marker


def test_loop102_ck_intraarterial_stair():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop102.js").read_text(encoding="utf-8")
    assert "loop102.js" in loader and "loop102.css" in loader
    for marker in ("ck102","ia102","stair102","creatine-kinase-albumin-ratio-check","intra-arterial-delivery-check","stair-climb-reserve-check","muscle-strain signal over supply stores","straight into the feeding artery","climbing without the rail"):
        assert marker in js, marker


def test_loop103_troponin_intraportal_tandem():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop103.js").read_text(encoding="utf-8")
    assert "loop103.js" in loader and "loop103.css" in loader
    for marker in ("trop103","ip103","tandem103","troponin-albumin-ratio-check","intraportal-delivery-check","tandem-stand-reserve-check","heart-strain signal over supply stores","through the liver gate vein","heel-to-toe without wobbling"):
        assert marker in js, marker


def test_loop104_bnp_intracoronary_eyesclosed():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop104.js").read_text(encoding="utf-8")
    assert "loop104.js" in loader and "loop104.css" in loader
    for marker in ("bnp104","ic104","eyes104","bnp-albumin-ratio-check","intracoronary-delivery-check","eyes-closed-stand-reserve-check","heart-stretch signal over supply stores","straight into the heart artery","balance without the visual crutch"):
        assert marker in js, marker


def test_loop105_pct_intradermal_backward():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop105.js").read_text(encoding="utf-8")
    assert "loop105.js" in loader and "loop105.css" in loader
    for marker in ("pct105","id105","back105","procalcitonin-albumin-ratio-check","intradermal-delivery-check","backward-walk-reserve-check","bacterial alarm over supply stores","into the immune-rich skin layer","walking in reverse without falling"):
        assert marker in js, marker


def test_loop106_lactate_perineural_dualtask():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop106.js").read_text(encoding="utf-8")
    assert "loop106.js" in loader and "loop106.css" in loader
    for marker in ("lac106","pn106","dual106","lactate-albumin-ratio-check","perineural-delivery-check","dual-task-walk-reserve-check","oxygen-debt smoke over supply stores","beside the nerve cable","walking while thinking"):
        assert marker in js, marker


def test_loop107_ketone_rectal_steplength():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop107.js").read_text(encoding="utf-8")
    assert "loop107.js" in loader and "loop107.css" in loader
    for marker in ("ket107","rec107","step107","ketone-albumin-ratio-check","rectal-delivery-check","step-length-reserve-check","fuel-switch smoke over supply stores","melt, stay, cross the wall","stride shortening with age"):
        assert marker in js, marker

def test_loop108_glucose_vaginalgel_cadence():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop108.js").read_text(encoding="utf-8")
    assert "loop108.js" in loader and "loop108.css" in loader
    for marker in ("glu108","vag108","cad108","glucose-albumin-ratio-check","vaginal-gel-delivery-check","cadence-reserve-check","sugar flood over supply stores","coating the vaginal wall","keeping the walking rhythm"):
        assert marker in js, marker

def test_loop109_triglyceride_transurethral_armcurl():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop109.js").read_text(encoding="utf-8")
    assert "loop109.js" in loader and "loop109.css" in loader
    for marker in ("tg109","ure109","arm109","triglyceride-albumin-ratio-check","transurethral-gel-delivery-check","arm-curl-reserve-check","fat flood over supply stores","coating the urethral wall","keeping arm strength for daily tasks"):
        assert marker in js, marker


def test_loop110_cholesterol_eardrop_walk():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop110.js").read_text(encoding="utf-8")
    assert "loop110.js" in loader and "loop110.css" in loader
    for marker in ("chol110","ear110","walk110","cholesterol-albumin-ratio-check","ear-drop-delivery-check","six-minute-walk-reserve-check","artery cargo over supply stores","coating the ear canal","keeping walking endurance for daily life"):
        assert marker in js, marker


def test_loop111_ldl_oralrinse_backscratch():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop111.js").read_text(encoding="utf-8")
    assert "loop111.js" in loader and "loop111.css" in loader
    for marker in ("ldl111","rinse111","scratch111","ldl-albumin-ratio-check","oral-rinse-delivery-check","back-scratch-reserve-check","sticky artery cargo over supply stores","coating the mouth lining","keeping shoulder reach for daily life"):
        assert marker in js, marker


def test_loop112_apob_gingival_sitandreach():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop112.js").read_text(encoding="utf-8")
    assert "loop112.js" in loader and "loop112.css" in loader
    for marker in ("apob112","ging112","reach112","apolipoprotein-b-albumin-ratio-check","gingival-gel-delivery-check","sit-and-reach-reserve-check","artery-particle count over supply stores","coating the gum margin","keeping hip and back bend for daily life"):
        assert marker in js, marker


def test_loop113_lpa_wounddressing_floortransfer():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop113.js").read_text(encoding="utf-8")
    assert "loop113.js" in loader and "loop113.css" in loader
    for marker in ("lpa113","wound113","floor113","lipoprotein-a-albumin-ratio-check","wound-dressing-delivery-check","floor-transfer-reserve-check","inherited sticky-particle count over supply stores","covering the wound bed","getting up from the floor safely"):
        assert marker in js, marker


def test_loop114_hcy_iontophoresis_wallsit():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop114.js").read_text(encoding="utf-8")
    assert "loop114.js" in loader and "loop114.css" in loader
    for marker in ("hcy114","ionto114","wall114","homocysteine-albumin-ratio-check","iontophoresis-delivery-check","wall-sit-reserve-check","vessel-irritant signal over supply stores","pushing charged cargo through skin","holding leg strength against the wall"):
        assert marker in js, marker


def test_loop115_insulin_ballistic_pushup():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop115.js").read_text(encoding="utf-8")
    assert "loop115.js" in loader and "loop115.css" in loader
    for marker in ("ins115","ball115","push115","insulin-albumin-ratio-check","ballistic-powder-delivery-check","push-up-reserve-check","insulin signal over supply stores","firing powder cargo into skin","pressing body weight from the floor"):
        assert marker in js, marker


def test_loop116_cpeptide_lasermicroporation_plank():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop116.js").read_text(encoding="utf-8")
    assert "loop116.js" in loader and "loop116.css" in loader
    for marker in ("cpep116","laser116","plank116","c-peptide-albumin-ratio-check","laser-microporation-delivery-check","plank-hold-reserve-check","own-insulin receipt over supply stores","opening tiny skin channels for cargo","holding trunk stiffness against gravity"):
        assert marker in js, marker

def test_loop117_fructosamine_drypowder_sideplank():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop117.js").read_text(encoding="utf-8")
    assert "loop117.js" in loader and "loop117.css" in loader
    for marker in ("fruct117","dpi117","side117","fructosamine-albumin-ratio-check","dry-powder-inhaler-delivery-check","side-plank-reserve-check","sugar-tagged stores over supply stores","breathing powder cargo into the lungs","holding one-sided trunk stiffness against gravity"):
        assert marker in js, marker


def test_loop118_glycated_nebuliser_deadhang():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop118.js").read_text(encoding="utf-8")
    assert "loop118.js" in loader and "loop118.css" in loader
    for marker in ("glyc118","neb118","hang118","glycated-albumin-ratio-check","nebuliser-delivery-check","dead-hang-reserve-check","sugar-tagged albumin share over supply stores","misting liquid cargo into the airways","hanging grip endurance against gravity"):
        assert marker in js, marker


def test_loop119_hba1c_mdi_heeltotoe():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop119.js").read_text(encoding="utf-8")
    assert "loop119.js" in loader and "loop119.css" in loader
    for marker in ("hba119","mdi119","tand119","hba1c-albumin-ratio-check","metered-dose-inhaler-delivery-check","heel-to-toe-walk-reserve-check","long-term sugar-tagged red cells over supply stores","puffing measured cargo into the airways","walking a narrow line without wobbling"):
        assert marker in js, marker


def test_loop120_leptin_softmist_hop():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop120.js").read_text(encoding="utf-8")
    assert "loop120.js" in loader and "loop120.css" in loader
    for marker in ("lep120","smi120","hop120","leptin-albumin-ratio-check","soft-mist-inhaler-delivery-check","single-leg-hop-reserve-check","fat-store fullness signal over supply stores","slow mist carrying cargo into the airways","springing and landing on one leg"):
        assert marker in js, marker


def test_loop121_ghrelin_chamber_jump():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop121.js").read_text(encoding="utf-8")
    assert "loop121.js" in loader and "loop121.css" in loader
    for marker in ("ghr121","vhc121","vj121","ghrelin-albumin-ratio-check","valved-holding-chamber-delivery-check","vertical-jump-reserve-check","hunger signal over supply stores","chamber holding puff cargo for steady inhalation","springing upward against gravity"):
        assert marker in js, marker


def test_loop122_adiponectin_breathactuated_broadjump():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop122.js").read_text(encoding="utf-8")
    assert "loop122.js" in loader and "loop122.css" in loader
    for marker in ("adi122","bai122","bj122","albumin-adiponectin-ratio-check","breath-actuated-inhaler-delivery-check","broad-jump-reserve-check","supply stores over protective fat signal","inhalation triggering puff cargo release","springing forward and landing safely"):
        assert marker in js, marker


def test_loop123_resistin_mesh_sidehop():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop123.js").read_text(encoding="utf-8")
    assert "loop123.js" in loader and "loop123.css" in loader
    for marker in ("res123","vmn123","sh123","resistin-albumin-ratio-check","vibrating-mesh-nebuliser-delivery-check","side-hop-reserve-check","inflammatory fat signal over supply stores","mesh vibrating liquid into fine mist","hopping sideways and landing steady"):
        assert marker in js, marker


def test_loop124_visfatin_jet_flamingo():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop124.js").read_text(encoding="utf-8")
    assert "loop124.js" in loader and "loop124.css" in loader
    for marker in ("vis124","jn124","fb124","visfatin-albumin-ratio-check","jet-nebuliser-delivery-check","flamingo-balance-reserve-check","fat-enzyme signal over supply stores","compressed gas shearing liquid into mist","standing on one leg, eyes steady"):
        assert marker in js, marker


def test_loop125_chemerin_ultrasonic_ybalance():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop125.js").read_text(encoding="utf-8")
    assert "loop125.js" in loader and "loop125.css" in loader
    for marker in ("che125","un125","yb125","chemerin-albumin-ratio-check","ultrasonic-nebuliser-delivery-check","y-balance-reach-reserve-check","fat-liver messenger signal over supply stores","sound waves shaking liquid into mist","reaching one foot out while standing steady"):
        assert marker in js, marker


def test_loop126_apelin_adaptiveaerosol_functionalreach():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop126.js").read_text(encoding="utf-8")
    assert "loop126.js" in loader and "loop126.css" in loader
    for marker in ("ape126","aa126","fr126","apelin-albumin-ratio-check","adaptive-aerosol-delivery-check","functional-reach-reserve-check","fat-heart messenger signal over supply stores","breath-synchronised mist timing","reaching forward without stepping"):
        assert marker in js, marker


def test_loop127_irisin_breathenhanced_lateralreach():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop127.js").read_text(encoding="utf-8")
    assert "loop127.js" in loader and "loop127.css" in loader
    for marker in ("iri127","ben127","lr127","irisin-albumin-ratio-check","breath-enhanced-nebuliser-delivery-check","lateral-reach-reserve-check","muscle messenger signal over supply stores","inhalation drawing extra mist in","reaching sideways without stepping"):
        assert marker in js, marker


def test_loop128_fgf21_constantoutput_overheadreach():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop128.js").read_text(encoding="utf-8")
    assert "loop128.js" in loader and "loop128.css" in loader
    for marker in ("fgf128","con128","or128","fgf21-albumin-ratio-check","constant-output-nebuliser-delivery-check","overhead-reach-reserve-check","metabolic stress signal over supply stores","steady mist whether breathing in or out","reaching overhead without standing on tiptoe"):
        assert marker in js, marker


def test_loop129_gdf15_dosimetric_backwardreach():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop129.js").read_text(encoding="utf-8")
    assert "loop129.js" in loader and "loop129.css" in loader
    for marker in ("gdf129","dos129","br129","gdf15-albumin-ratio-check","dosimetric-nebuliser-delivery-check","backward-reach-reserve-check","cellular stress signal over supply stores","mist released only during inhalation windows","reaching behind without turning or stepping"):
        assert marker in js, marker


def test_loop130_myostatin_flowtriggered_diagonalreach():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop130.js").read_text(encoding="utf-8")
    assert "loop130.js" in loader and "loop130.css" in loader
    for marker in ("myo130","flo130","dr130","myostatin-albumin-ratio-check","flow-triggered-nebuliser-delivery-check","diagonal-reach-reserve-check","muscle-brake signal over supply stores","mist starts when inspiratory flow crosses a threshold","reaching diagonally across the body without turning or stepping"):
        assert marker in js, marker


def test_loop131_osteocalcin_pressuretriggered_crossbodyreach():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop131.js").read_text(encoding="utf-8")
    assert "loop131.js" in loader and "loop131.css" in loader
    for marker in ("ost131","pre131","cb131","osteocalcin-albumin-ratio-check","pressure-triggered-nebuliser-delivery-check","cross-body-reach-reserve-check","bone-builder signal over supply stores","mist starts when airway pressure dips on inhalation","reaching across the body to the opposite side without turning"):
        assert marker in js, marker


def test_loop132_sclerostin_closedsystem_seatedreach():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop132.js").read_text(encoding="utf-8")
    assert "loop132.js" in loader and "loop132.css" in loader
    for marker in ("scl132","clo132","sr132","sclerostin-albumin-ratio-check","closed-system-nebuliser-delivery-check","seated-reach-reserve-check","bone-brake signal over supply stores","mist stays inside a sealed circuit until inhalation","reaching forward while seated without lifting the hips"):
        assert marker in js, marker


def test_loop133_rankl_inline_toetouch():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop133.js").read_text(encoding="utf-8")
    assert "loop133.js" in loader and "loop133.css" in loader
    for marker in ("rnk133","inl133","tt133","rankl-albumin-ratio-check","in-line-nebuliser-delivery-check","toe-touch-reserve-check","bone-removal signal over supply stores","mist is released inside a breathing circuit during ventilation","reaching toward the toes with straight knees"):
        assert marker in js, marker


def test_loop134_osteoprotegerin_heatedhumidifier_fingertiptofloor():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop134.js").read_text(encoding="utf-8")
    assert "loop134.js" in loader and "loop134.css" in loader
    for marker in ("opg134","hhn134","ff134","osteoprotegerin-albumin-ratio-check","heated-humidifier-nebuliser-delivery-check","fingertip-to-floor-reserve-check","bone-decoy signal over supply stores","mist travels through warm humidified gas before reaching the lungs","reaching toward the floor with straight knees"):
        assert marker in js, marker


def test_loop135_p1np_expiratoryfilter_lumbarflexion():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop135.js").read_text(encoding="utf-8")
    assert "loop135.js" in loader and "loop135.css" in loader
    for marker in ("pnp135","efn135","lf135","p1np-albumin-ratio-check","expiratory-filter-nebuliser-delivery-check","lumbar-flexion-reserve-check","bone-builder signal over supply stores","exhaled mist is caught by a filter before it escapes","lower-back bending measured over the spine"):
        assert marker in js, marker

def test_loop136_ctx_mouthpiece_thoracicextension():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop136.js").read_text(encoding="utf-8")
    assert "loop136.js" in loader and "loop136.css" in loader
    for marker in ("ctx136","mpn136","te136","ctx-albumin-ratio-check","mouthpiece-nebuliser-delivery-check","thoracic-extension-reserve-check","bone-removal signal over supply stores","mist is breathed through a mouthpiece instead of a mask","upper-back straightening measured over the spine"):
        assert marker in js, marker

def test_loop137_ntx_facemask_hipextension():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop137.js").read_text(encoding="utf-8")
    assert "loop137.js" in loader and "loop137.css" in loader
    for marker in ("ntx137","fmn137","he137","ntx-albumin-ratio-check","face-mask-nebuliser-delivery-check","hip-extension-reserve-check","bone-collagen signal over supply stores","mist is breathed through a sealed face mask","leg moving backward measured at the hip"):
        assert marker in js, marker

def test_loop138_trap5b_nasalcannula_hipabduction():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop138.js").read_text(encoding="utf-8")
    assert "loop138.js" in loader and "loop138.css" in loader
    for marker in ("trp138","ncn138","ha138","trap5b-albumin-ratio-check","nasal-cannula-nebuliser-delivery-check","hip-abduction-reserve-check","bone-eating enzyme signal over supply stores","mist is breathed through nasal prongs","leg moving sideways measured at the hip"):
        assert marker in js, marker

def test_loop139_balp_tracheostomy_hipadduction():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop139.js").read_text(encoding="utf-8")
    assert "loop139.js" in loader and "loop139.css" in loader
    for marker in ("bal139","trn139","had139","balp-albumin-ratio-check","tracheostomy-nebuliser-delivery-check","hip-adduction-reserve-check","bone-builder enzyme signal over supply stores","mist enters through a tracheostomy tube","leg moving inward measured at the hip"):
        assert marker in js, marker

def test_loop140_cathepsink_endotracheal_hipinternalrotation():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop140.js").read_text(encoding="utf-8")
    assert "loop140.js" in loader and "loop140.css" in loader
    for marker in ("ctk140","etn140","hir140","cathepsin-k-albumin-ratio-check","endotracheal-nebuliser-delivery-check","hip-internal-rotation-reserve-check","bone-cutting enzyme signal over supply stores","mist enters through an endotracheal tube","shin turning inward measured at the hip"):
        assert marker in js, marker

def test_loop141_periostin_ventilatorypiece_hipexternalrotation():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop141.js").read_text(encoding="utf-8")
    assert "loop141.js" in loader and "loop141.css" in loader
    for marker in ("per141","ypn141","her141","periostin-albumin-ratio-check","ventilator-y-piece-nebuliser-delivery-check","hip-external-rotation-reserve-check","bone-surface signal over supply stores","mist joins at the ventilator Y-piece","shin turning outward measured at the hip"):
        assert marker in js, marker

def test_loop142_dkk1_inspiratorylimb_shoulderexternalrotation():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop142.js").read_text(encoding="utf-8")
    assert "loop142.js" in loader and "loop142.css" in loader
    for marker in ("dkk142","iln142","ser142","dkk1-albumin-ratio-check","inspiratory-limb-nebuliser-delivery-check","shoulder-external-rotation-reserve-check","Wnt-brake signal over supply stores","mist joins in the inspiratory limb","forearm turning outward measured at the shoulder"):
        assert marker in js, marker

def test_loop143_fgf23_expiratorylimb_shoulderinternalrotation():
    loader=(ROOT/"website/lab/loader.js").read_text(encoding="utf-8")
    js=(ROOT/"website/lab/loop143.js").read_text(encoding="utf-8")
    assert "loop143.js" in loader and "loop143.css" in loader
    for marker in ("fgf143","eln143","sir143","fgf23-albumin-ratio-check","expiratory-limb-nebuliser-delivery-check","shoulder-internal-rotation-reserve-check","phosphate-hormone signal over supply stores","mist joins in the expiratory limb","forearm turning inward measured at the shoulder"):
        assert marker in js, marker
