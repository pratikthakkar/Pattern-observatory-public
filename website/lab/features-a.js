/*Audit Lab features-a
   Modules: 1 Paper Audit Engine (#mod-paper), 4 Experiment Designer (#mod-experiment),
   10 Diagnostics Research Copilot (#mod-diagnostics).
   Client-side only. Transparent keyword rules — no AI verdict, no experts, no payments,
   no diagnosis/treatment/patient advice. localStorage only, except: if the host page sets
   window.PO_API_BASE, records are also POSTed there with graceful static fallback.
   Every inp*/
(function () {
  "use strict";

  /* ---------- shared helpers: use window.PO if present, else fallbacks (never overwrite) ---------- */
  var PO = (typeof window !== "undefined" && window.PO) || {};
  var esc = PO.esc || function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var download = PO.download || function (name, text, type) {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: type || "text/plain" }));
    a.download = name; a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  };
  var store = PO.store || {
    get: function (k, d) { try { var v = localStorage.getItem(k); if (!v) return d; var p = JSON.parse(v); if (Array.isArray(d)) return Array.isArray(p) ? p : d; if (d && typeof d === "object") return (p && typeof p === "object" && !Array.isArray(p)) ? p : d; return p; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  };
  if (typeof window !== "undefined" && !window.PO) window.PO = { esc: esc, download: download, store: store };

  /* ---------- pure math (exported for tests) ---------- */
  // Inverse standard-normal CDF (Acklam's rational approximation, |error| < 1.15e-9).
  function zFor(p) {
    if (!(p > 0 && p < 1)) return NaN;
    var a = [-3.969683028665376e+01, 2.209460984245205e+02, -2.759285104469687e+02, 1.383577518672690e+02, -3.066479806614716e+01, 2.506628277459239e+00];
    var b = [-5.447609879822406e+01, 1.615858368580409e+02, -1.556989798598866e+02, 6.680131188771972e+01, -1.328068155288572e+01];
    var c = [-7.784894002430293e-03, -3.223964580411365e-01, -2.400758277161838e+00, -2.549732539343734e+00, 4.374664141464968e+00, 2.938163982698783e+00];
    var d = [7.784695709041462e-03, 3.224671290700398e-01, 2.445134137142996e+00, 3.754408661907416e+00];
    var plow = 0.02425, phigh = 1 - plow, q, r;
    if (p < plow) { q = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    if (p > phigh) { q = Math.sqrt(-2 * Math.log(1 - p)); return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    q = p - 0.5; r = q * q;
    return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  }
  // Two-sample, equal-variance, normal approximation. effect & sd in same units.
  function sampleSize(effect, sd, alpha, power) {
    effect = Math.abs(+effect); sd = +sd; alpha = +alpha; power = +power;
    if (!(effect > 0) || !(sd > 0) || !(alpha > 0 && alpha < 1) || !(power > 0 && power < 1)) return null;
    var za = zFor(1 - alpha / 2), zb = zFor(power);
    var n = 2 * Math.pow(za + zb, 2) * sd * sd / (effect * effect);
    return { nPerGroup: Math.ceil(n), nRaw: n, zAlpha: za, zPower: zb, total: 2 * Math.ceil(n) };
  }
  // Bayes: PPV/NPV from prevalence, sensitivity, specificity (all 0..1).
  function ppvNpv(prev, sens, spec) {
    prev = +prev; sens = +sens; spec = +spec;
    if ([prev, sens, spec].some(function (v) { return !(v >= 0 && v <= 1); })) return null;
    var tp = sens * prev, fn = (1 - sens) * prev, tn = spec * (1 - prev), fp = (1 - spec) * (1 - prev);
    return {
      ppv: (tp + fp) > 0 ? tp / (tp + fp) : NaN,
      npv: (tn + fn) > 0 ? tn / (tn + fn) : NaN,
      per1000: { tp: tp * 1000, fp: fp * 1000, fn: fn * 1000, tn: tn * 1000 }
    };
  }

  /* ---------- Paper audit: transparent keyword rules ---------- */
  var EVIDENCE = [
    { id: "meta", label: "Systematic review / meta-analysis", pts: 20, re: /meta-?analysis|systematic review/i },
    { id: "rct", label: "Randomised controlled trial (human)", pts: 18, re: /randomi[sz]ed|double[- ]blind|placebo[- ]controlled|\bRCT\b/i },
    { id: "cohort", label: "Observational cohort / case-control (human)", pts: 13, re: /cohort|case[- ]control|prospective|retrospective|registry/i },
    { id: "animal", label: "Animal model", pts: 8, re: /\bmouse\b|\bmice\b|\brat(s)?\b|xenograft|in vivo/i },
    { id: "vitro", label: "Cell / in-vitro only", pts: 5, re: /in vitro|cell line|cultured cells|organoid/i },
    { id: "case", label: "Case report / small series", pts: 4, re: /case report|case series/i },
    { id: "preprint", label: "Preprint (not yet peer-reviewed)", pts: 3, re: /preprint|medrxiv|biorxiv/i },
    { id: "unknown", label: "Not stated / unclear", pts: 0, re: null }
  ];
  function sentences(text) {
    return String(text || "").replace(/\s+/g, " ").match(/[^.!?]+[.!?]+/g) || (text ? [String(text)] : []);
  }
  function analysePaper(title, text, source, evidenceId) {
    var t = String(text || ""), low = t.toLowerCase();
    var claims = sentences(t).map(function (s) { return s.trim(); }).filter(function (s) {
      return /\b(show|demonstrat|conclud|found|reduc|increas|improv|effective|associated|caus|prevent|cure|survival|response)\w*/i.test(s);
    }).slice(0, 6);
    var hints = EVIDENCE.filter(function (e) { return e.re && e.re.test(t); }).map(function (e) { return e.id; });
    var ev = EVIDENCE.filter(function (e) { return e.id === evidenceId; })[0] || EVIDENCE[EVIDENCE.length - 1];
    var nMatch = t.match(/\bn\s*=\s*([\d,]+)/i) || t.match(/([\d,]+)\s+(patients|participants|subjects|mice|samples|donors)/i);
    var n = nMatch ? parseInt(nMatch[1].replace(/,/g, ""), 10) : null;
    var pVals = t.match(/\bp\s*[<=>]\s*0?\.\d+/gi) || [];
    var hasCI = /confidence interval|95%\s*CI|\bCI\b/i.test(t);
    var effect = t.match(/\b(odds ratio|hazard ratio|risk ratio|OR|HR|RR|Cohen'?s d|effect size)\b[^.]{0,40}/i);
    var hasControls = /control|placebo|vehicle|untreated|wild[- ]type|isogenic|sham|blinded|randomi[sz]ed/i.test(t);
    var hasModel = /patients|participants|cohort|mouse|mice|cell line|in vitro|in vivo|organoid|donors|samples/i.test(t);
    var hasFalsify = /limitation|however|did not|failed|no significant|negative result|future work|remains unclear|caution/i.test(t);
    var hasReplication = /replicat|independent cohort|validation cohort|externally validated|reproduced/i.test(t);
    var flags = [];
    if (/\b(cure[sd]?|miracle|breakthrough|guaranteed|revolutionary)\b/i.test(title + " " + t)) flags.push("Hype language (cure / miracle / breakthrough) — demand extraordinary evidence.");
    if (!hasControls) flags.push("No controls mentioned in the supplied text.");
    if (n !== null && n < 30) flags.push("Small sample (n = " + n + ") — wide uncertainty, fragile result.");
    if (n === null) flags.push("No sample size (n) found in the supplied text.");
    if (!hasReplication) flags.push("No replication / independent validation mentioned.");
    if (!hasCI && pVals.length) flags.push("p-value(s) without a confidence interval — size of effect is unclear.");
    if (/preprint|medrxiv|biorxiv/i.test(t)) flags.push("Preprint — not yet peer-reviewed.");
    if (!source) flags.push("No source (DOI/URL) supplied — claim cannot be traced.");
    var breakdown = [
      { label: "Traceable source (DOI/URL)", pts: source ? 15 : 0, max: 15 },
      { label: "Claim sentences identifiable", pts: claims.length ? 10 : 0, max: 10 },
      { label: "Evidence level: " + ev.label, pts: ev.pts, max: 20 },
      { label: "Sample / model described", pts: hasModel ? 10 : 0, max: 10 },
      { label: "Controls mentioned", pts: hasControls ? 15 : 0, max: 15 },
      { label: "Statistics (n / p / CI / effect)", pts: (n !== null ? 5 : 0) + (pVals.length ? 4 : 0) + (hasCI ? 3 : 0) + (effect ? 3 : 0), max: 15 },
      { label: "Limitations / falsification signals", pts: hasFalsify ? 10 : 0, max: 10 },
      { label: "Replication mentioned", pts: hasReplication ? 5 : 0, max: 5 }
    ];
    var score = breakdown.reduce(function (s, b) { return s + b.pts; }, 0);
    return { claims: claims, hints: hints, evidence: ev, n: n, pVals: pVals, hasCI: hasCI,
      effect: effect ? effect[0].trim() : null, hasControls: hasControls, hasModel: hasModel,
      hasFalsify: hasFalsify, hasReplication: hasReplication, flags: flags,
      breakdown: breakdown, score: score, wordCount: t.trim() ? t.trim().split(/\s+/).length : 0, low: low };
  }

  var api = { zFor: zFor, sampleSize: sampleSize, ppvNpv: ppvNpv, analysePaper: analysePaper, EVIDENCE: EVIDENCE };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  if (typeof window !== "undefined") window.PO_A = api;

  /* ---------- optional backend sync (only if host sets window.PO_API_BASE) ---------- */
  function syncRecord(path, payload) {
    var base = (typeof window !== "undefined" && window.PO_API_BASE) || "";
    if (!base) return Promise.resolve("Saved locally in this browser (static mode — no backend configured).");
    return fetch(String(base).replace(/\/$/, "") + path, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload)
    }).then(function (r) {
      return r.ok ? "Saved locally and synced to the backend."
                  : "Saved locally. Backend sync returned HTTP " + r.status + " — your local copy is safe.";
    }).catch(function () {
      return "Saved locally. Backend unreachable (offline?) — your local copy is safe.";
    });
  }
  function saveLedger(entry) {
    var list = store.get("po-ledger-v1", []);
    if (!Array.isArray(list)) list = [];
    list.unshift(entry);
    store.set("po-ledger-v1", list); try { document.dispatchEvent(new CustomEvent("po-module-saved")); } catch (e) {}
    // Some store implementations return undefined: verify by reading back.
    var back = store.get("po-ledger-v1", []);
    return Array.isArray(back) && back.some(function (e) { return e && e.id === entry.id; });
  }
  function uid(p) { return p + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8); }
  function slug(s) { return String(s || "untitled").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "untitled"; }
  function $(id) { return document.getElementById(id); }
  function val(id) { var e = $(id); return e ? e.value.trim() : ""; }
  function checked(id) { var e = $(id); return !!(e && e.checked); }
  function msg(id, text, kind) {
    var e = $(id); if (!e) return;
    e.className = "fa-msg fa-show " + (kind === "err" ? "fa-err" : kind === "ok" ? "fa-okmsg" : "fa-info");
    e.innerHTML = text;
  }
  function clearMsg(id) { var e = $(id); if (e) { e.className = "fa-msg"; e.innerHTML = ""; } }
  // Inline validation: mark field, show message, focus first invalid field.
  function validate(fields, msgId) {
    var firstBad = null, problems = [];
    fields.forEach(function (f) {
      var e = $(f.id), bad = !f.test(e ? e.value.trim() : "");
      if (e) { e.setAttribute("aria-invalid", bad ? "true" : "false"); }
      if (bad) { problems.push(f.message); if (!firstBad) firstBad = e; }
    });
    if (problems.length) {
      msg(msgId, "<strong>Please fix:</strong> " + problems.map(esc).join(" "), "err");
      if (firstBad) firstBad.focus();
      return false;
    }
    clearMsg(msgId); return true;
  }
  function liveValidate(fields, msgId) {
    fields.forEach(function (f) {
      var e = $(f.id); if (!e) return;
      e.addEventListener("blur", function () {
        var bad = !f.test(e.value.trim());
        e.setAttribute("aria-invalid", bad ? "true" : "false");
        if (bad) msg(msgId, esc(f.message), "err");
      });
      e.addEventListener("input", function () {
        if (f.test(e.value.trim())) { e.setAttribute("aria-invalid", "false"); }
      });
    });
  }
  function bars(rows) {
    return rows.map(function (r) {
      var pct = r.max ? Math.round(100 * r.pts / r.max) : 0;
      return '<div class="fa-bar-row"><span>' + esc(r.label) + '</span><div class="fa-bar-track" role="img" aria-label="' +
        esc(r.label) + ": " + r.pts + " of " + r.max + '"><div class="fa-bar-fill' + (pct < 40 ? " fa-low" : "") +
        '" style="width:' + pct + '%"></div></div><b>' + r.pts + "/" + r.max + "</b></div>";
    }).join("");
  }
  function checkList(prefix, items) {
    return items.map(function (it, i) {
      return '<label class="fa-check" for="' + prefix + "-" + i + '"><input type="checkbox" id="' + prefix + "-" + i + '"> <span>' + esc(it) + "</span></label>";
    }).join("");
  }
  function checklistState(prefix, items) {
    return items.map(function (it, i) { return { label: it, done: checked(prefix + "-" + i) }; });
  }
  function checklistMd(state) {
    return state.map(function (s) { return "- [" + (s.done ? "x" : " ") + "] " + s.label; }).join("\n");
  }
  function nextStep(href, label) {
    return '<p class="fa-note" style="margin-top:14px">Next step: <a href="' + href + '">' + esc(label) + "</a></p>";
  }

  /* ================= 1 · Paper Audit Engine ================= */
  function initPaper(root) {
    root.classList.add("fa");
    root.innerHTML =
      '<p class="eyebrow">1 · Paper Audit Engine</p><h3>Audit a paper claim</h3>' +
      '<p class="fa-sub">Paste a title and abstract. Transparent keyword rules extract claims, controls and statistics — ' +
      'this is an <strong>audit-readiness score, not a verdict on truth</strong>, and not AI judgement. Nothing leaves your browser unless a backend is configured by the host.</p>' +
      '<div class="fa-panel"><div class="fa-grid">' +
      '<label class="fa-wide" for="pa-title">Paper title <span class="fa-hint">Required.</span>' +
      '<input type="text" id="pa-title" autocomplete="off" placeholder="e.g. Salvage-bridge inhibition in MTAP-deleted tumours"></label>' +
      '<label class="fa-wide" for="pa-source">Source — DOI or URL <span class="fa-hint">Required: every claim must be traceable.</span>' +
      '<input type="text" id="pa-source" autocomplete="off" placeholder="10.xxxx/xxxxx or https://…"></label>' +
      '<label class="fa-wide" for="pa-text">Abstract / text to audit <span class="fa-hint">Required, at least ~40 words for a meaningful audit. Do not paste patient-identifiable data.</span>' +
      '<textarea id="pa-text" rows="7" placeholder="Paste the abstract here…"></textarea></label>' +
      '<label for="pa-evidence">Evidence level (your judgement)' +
      '<select id="pa-evidence">' + EVIDENCE.map(function (e) { return '<option value="' + e.id + '">' + esc(e.label) + "</option>"; }).join("") + "</select></label>" +
      '<label for="pa-tags">Tags <span class="fa-hint">Comma-separated, optional.</span>' +
      '<input type="text" id="pa-tags" autocomplete="off" placeholder="mtap, salvage"></label>' +
      "</div>" +
      '<details><summary>Advanced: what the rules look for</summary><p class="fa-note">Claim sentences (show / reduce / effective / cure…), ' +
      'evidence hints (randomised, cohort, mouse, in vitro, preprint…), sample size (n = …), p-values, 95% CI, effect measures (OR/HR/RR/d), ' +
      'controls (placebo, vehicle, isogenic, blinded…), limitations/falsification language, and replication mentions. ' +
      'Red flags: hype words, no controls, n &lt; 30, no n, no replication, p without CI, preprint, missing source. ' +
      'Keyword absence in a short abstract is a prompt to check the full text — not proof the paper lacks it.</p></details>' +
      '<div class="fa-row"><button type="button" class="fa-btn fa-gold" id="pa-run">Audit this paper</button>' +
      '<button type="button" class="fa-btn fa-ghost" id="pa-example">Load synthetic example</button>' +
      '<button type="button" class="fa-btn fa-quiet" id="pa-clear">Clear</button></div>' +
      '<div class="fa-msg" id="pa-msg" role="alert" aria-live="polite"></div>' +
      '<div class="fa-out" id="pa-out" aria-live="polite"><div class="fa-empty">No audit yet. Fill in title, source and abstract, then run the audit.</div></div>' +
      "</div>";
    var fields = [
      { id: "pa-title", test: function (v) { return v.length >= 4; }, message: "Add the paper title." },
      { id: "pa-source", test: function (v) { return /^(10\.\d{4,9}\/\S+|https?:\/\/\S+)$/i.test(v); }, message: "Source is required — enter a DOI (10.xxxx/…) or a full URL." },
      { id: "pa-text", test: function (v) { return v.split(/\s+/).filter(Boolean).length >= 20; }, message: "Paste at least ~20 words of abstract/text to audit." }
    ];
    liveValidate(fields, "pa-msg");
    var last = null, lastMd = "";
    $("pa-example").addEventListener("click", function () {
      $("pa-title").value = "Synthetic example: bridge inhibition in deleted tumours (not a real paper)";
      $("pa-source").value = "https://example.org/synthetic-paper";
      $("pa-text").value = "We randomised 120 patients with MTAP-deleted tumours to bridge inhibitor or placebo in a double-blind trial. " +
        "The treatment reduced progression (hazard ratio 0.62, 95% CI 0.45 to 0.85, p = 0.003). Controls were matched and blinded. " +
        "However, limitations include a single centre and short follow-up, and an independent validation cohort is still needed. " +
        "We conclude the approach is effective in this selected group, but replication is required before any clinical claim.";
      $("pa-evidence").value = "rct";
      msg("pa-msg", "Synthetic example loaded (labelled, not a real paper). Now run the audit.", "info");
    });
    $("pa-clear").addEventListener("click", function () {
      ["pa-title", "pa-source", "pa-text", "pa-tags"].forEach(function (id) { $(id).value = ""; $(id).setAttribute("aria-invalid", "false"); });
      last = null; clearMsg("pa-msg");
      $("pa-out").innerHTML = '<div class="fa-empty">Cleared. Fill in title, source and abstract, then run the audit.</div>';
    });
    $("pa-run").addEventListener("click", function () {
      if (!validate(fields, "pa-msg")) return;
      var title = val("pa-title"), source = val("pa-source"), text = val("pa-text");
      var a = analysePaper(title, text, source, val("pa-evidence"));
      last = a;
      var verdict = a.score >= 75 ? "Well-documented claim — still verify against the full text and independent replication."
        : a.score >= 50 ? "Partly documented — check the gaps below in the full text before trusting the claim."
        : "Weakly documented in the supplied text — treat the claim as unproven until the gaps are closed.";
      lastMd = "# Paper audit card\n\n- **Title:** " + title + "\n- **Source:** " + source +
        "\n- **Evidence level (auditor-selected):** " + a.evidence.label +
        "\n- **Keyword hints in text:** " + (a.hints.join(", ") || "none") +
        "\n- **Audit-readiness score:** " + a.score + "/100 (readiness, not truth)\n- **Reading:** " + verdict +
        "\n\n## Score breakdown\n" + a.breakdown.map(function (b) { return "- " + b.label + ": " + b.pts + "/" + b.max; }).join("\n") +
        "\n\n## Claim sentences found\n" + (a.claims.length ? a.claims.map(function (c) { return "- " + c; }).join("\n") : "- None matched the claim keywords.") +
        "\n\n## Extracted\n- Sample size: " + (a.n !== null ? "n = " + a.n : "not found") +
        "\n- p-values: " + (a.pVals.join(", ") || "none found") + "\n- Confidence interval: " + (a.hasCI ? "mentioned" : "not found") +
        "\n- Effect measure: " + (a.effect || "not found") + "\n- Controls: " + (a.hasControls ? "mentioned" : "not found") +
        "\n- Limitations/falsification language: " + (a.hasFalsify ? "present" : "not found") +
        "\n- Replication: " + (a.hasReplication ? "mentioned" : "not found") +
        "\n\n## Red flags\n" + (a.flags.length ? a.flags.map(function (f) { return "- " + f; }).join("\n") : "- None triggered by the keyword rules.") +
        "\n\n---\nPattern Observatory Audit Lab · transparent keyword audit · research only, no medical advice.\n";
      $("pa-out").innerHTML =
        '<div class="fa-score"><div class="fa-bignum">' + a.score + "<small>/100</small></div><div>" +
        '<span class="fa-tag fa-tag-gold">AUDIT READINESS — NOT TRUTH</span>' +
        '<p class="fa-note" style="margin:.4em 0 0">' + esc(verdict) + "</p></div></div>" +
        "<h4>Score breakdown</h4>" + bars(a.breakdown) +
        '<div class="fa-grid"><div><h4>Claim sentences</h4>' +
        (a.claims.length ? '<ul class="fa-list">' + a.claims.map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") + "</ul>"
                         : '<p class="fa-note">None matched claim keywords — is the claim actually stated?</p>') +
        "</div><div><h4>Extracted checklist</h4><ul class=\"fa-list\">" +
        "<li>Evidence hints in text: " + esc(a.hints.join(", ") || "none") + " (you selected: " + esc(a.evidence.label) + ")</li>" +
        "<li>Sample: " + (a.n !== null ? "n = " + a.n : '<span class="fa-flag">not found</span>') + " · model/sample described: " + (a.hasModel ? "yes" : "no") + "</li>" +
        "<li>Controls: " + (a.hasControls ? '<span class="fa-good">mentioned</span>' : '<span class="fa-flag">not found</span>') + "</li>" +
        "<li>Statistics: p " + esc(a.pVals.join(", ") || "—") + " · CI " + (a.hasCI ? "yes" : "no") + " · effect " + esc(a.effect || "—") + "</li>" +
        "<li>Falsification/limitations: " + (a.hasFalsify ? "present" : "not found") + " · replication: " + (a.hasReplication ? "mentioned" : "not found") + "</li></ul></div></div>" +
        "<h4>Red flags</h4>" + (a.flags.length
          ? '<ul class="fa-list">' + a.flags.map(function (f) { return '<li class="fa-flag">' + esc(f) + "</li>"; }).join("") + "</ul>"
          : '<p class="fa-good">None triggered by the keyword rules. That is not proof of correctness.</p>') +
        '<div class="fa-row"><button type="button" class="fa-btn fa-ghost" id="pa-download">Download audit card (.md)</button>' +
        '<button type="button" class="fa-btn fa-ghost" id="pa-save">Save to ledger</button></div>' +
        '<div class="fa-msg" id="pa-save-msg" role="status" aria-live="polite"></div>' +
        nextStep("#experiment", "Design an experiment to test this claim →");
      msg("pa-msg", "Audit complete: " + a.score + "/100 readiness, " + a.flags.length + " red flag(s). Save or download the card below.", "ok");
      $("pa-download").addEventListener("click", function () { download("paper-audit-" + slug(title) + ".md", lastMd, "text/markdown"); });
      $("pa-save").addEventListener("click", function () {
        var btn = $("pa-save"); btn.disabled = true;
        msg("pa-save-msg", '<span class="fa-spin" aria-hidden="true"></span>Saving…', "info");
        var entry = { id: uid("paper"), title: title, type: "paper-audit",
          status: a.score >= 50 ? "AUDITED" : "NEEDS-EVIDENCE",
          tags: val("pa-tags") ? val("pa-tags").split(",").map(function (s) { return s.trim(); }).filter(Boolean) : [],
          created: new Date().toISOString(), body: lastMd };
        var okLocal = saveLedger(entry);
        syncRecord("/api/paper-audits", entry).then(function (note) {
          btn.disabled = false;
          msg("pa-save-msg", (okLocal ? "✓ " : "Local save failed (storage full/blocked). ") + esc(note), okLocal ? "ok" : "err");
        });
      });
    });
  }

  /* ================= 4 · Experiment Designer ================= */
  var EX_CONTROLS = ["Negative / vehicle control", "Positive control (known effect)", "Randomisation",
    "Blinding of measurement", "Isogenic / matched normal contrast", "Pre-registered analysis plan"];
  var EX_RISKS = ["Cost estimated and funded", "Ethics / approvals checked", "Biosafety / containment checked",
    "Reagents / model availability confirmed", "Timeline and owner assigned", "Failure mode has a stop rule"];
  function initExperiment(root) {
    root.classList.add("fa");
    root.innerHTML =
      '<p class="eyebrow">4 · Experiment Designer</p><h3>Design a falsifiable experiment</h3>' +
      '<p class="fa-sub">Turn a hypothesis into a protocol with controls, a rough sample size, and a go/no-go rule decided <em>before</em> you see results. ' +
      'Planning aid only — confirm power with a statistician and your ethics/safety process.</p>' +
      '<div class="fa-panel"><div class="fa-grid">' +
      '<label class="fa-wide" for="ex-hypothesis">Hypothesis <span class="fa-hint">Required. One sentence that could be wrong.</span>' +
      '<textarea id="ex-hypothesis" rows="3" placeholder="e.g. Closing the salvage bridge kills MTAP-deleted cells but spares MTAP-intact cells."></textarea></label>' +
      '<label for="ex-signal">Signal / readout<input type="text" id="ex-signal" placeholder="e.g. viability at 72h"></label>' +
      '<label for="ex-model">Model system<input type="text" id="ex-model" placeholder="e.g. isogenic cell-line pair"></label>' +
      '<label for="ex-endpoint">Primary endpoint<input type="text" id="ex-endpoint" placeholder="e.g. % viable cells, treated vs vehicle"></label>' +
      '<label for="ex-gonogo">Go / no-go rule <span class="fa-hint">Decide now, not after results.</span>' +
      '<input type="text" id="ex-gonogo" placeholder="e.g. Go if deleted-cell kill ≥50% and intact-cell kill ≤10%"></label>' +
      "</div>" +
      '<details open><summary>Sample size (rough, two-sample normal approximation)</summary>' +
      '<div class="fa-grid" style="margin-top:12px">' +
      '<label for="ex-effect">Expected effect size (difference)<input type="number" id="ex-effect" step="any" min="0" value="20"></label>' +
      '<label for="ex-sd">Standard deviation (same units)<input type="number" id="ex-sd" step="any" min="0" value="25"></label>' +
      '<label for="ex-alpha">Alpha (two-sided)<input type="number" id="ex-alpha" step="0.01" min="0.001" max="0.2" value="0.05"></label>' +
      '<label for="ex-power">Power (1 − β)<input type="number" id="ex-power" step="0.05" min="0.5" max="0.99" value="0.8"></label>' +
      '<label for="ex-replicates">Independent replicates (biological)<input type="number" id="ex-replicates" step="1" min="1" value="3"></label>' +
      '<label for="ex-groups">Groups / arms<input type="number" id="ex-groups" step="1" min="2" value="2"></label>' +
      '</div><p class="fa-formula">n per group = 2 · (z<sub>1−α/2</sub> + z<sub>power</sub>)² · SD² / effect²</p>' +
      '<div id="ex-calc" aria-live="polite"></div></details>' +
      '<div class="fa-grid" style="margin-top:16px">' +
      "<fieldset><legend>Controls checklist</legend>" + checkList("ex-ctl", EX_CONTROLS) + "</fieldset>" +
      "<fieldset><legend>Cost / risk checklist</legend>" + checkList("ex-risk", EX_RISKS) + "</fieldset></div>" +
      '<details><summary>Advanced: assumptions &amp; limits</summary><p class="fa-note">Equal group sizes and variances, continuous outcome, ' +
      'normal approximation (no t-correction, no dropout/clustering adjustment). Small n from this formula is optimistic — ' +
      'inflate for attrition and confirm with exact methods. Technical replicates do not replace biological replicates.</p></details>' +
      '<div class="fa-row"><button type="button" class="fa-btn fa-gold" id="ex-run">Build protocol</button>' +
      '<button type="button" class="fa-btn fa-quiet" id="ex-clear">Clear</button></div>' +
      '<div class="fa-msg" id="ex-msg" role="alert" aria-live="polite"></div>' +
      '<div class="fa-out" id="ex-out" aria-live="polite"><div class="fa-empty">No protocol yet. State a falsifiable hypothesis, then build the protocol.</div></div>' +
      "</div>";
    var fields = [
      { id: "ex-hypothesis", test: function (v) { return v.length >= 15; }, message: "State a hypothesis that could be wrong (at least a short sentence)." },
      { id: "ex-effect", test: function (v) { return +v > 0; }, message: "Effect size must be greater than 0." },
      { id: "ex-sd", test: function (v) { return +v > 0; }, message: "Standard deviation must be greater than 0." },
      { id: "ex-alpha", test: function (v) { return +v > 0 && +v < 1; }, message: "Alpha must be between 0 and 1 (e.g. 0.05)." },
      { id: "ex-power", test: function (v) { return +v > 0 && +v < 1; }, message: "Power must be between 0 and 1 (e.g. 0.8)." }
    ];
    liveValidate(fields, "ex-msg");
    function calc() {
      var r = sampleSize(val("ex-effect"), val("ex-sd"), val("ex-alpha"), val("ex-power"));
      var box = $("ex-calc");
      if (!r) { box.innerHTML = '<p class="fa-flag">Enter effect &gt; 0, SD &gt; 0, alpha and power between 0 and 1 to see n.</p>'; return null; }
      var reps = Math.max(1, parseInt(val("ex-replicates"), 10) || 1);
      var groups = Math.max(2, parseInt(val("ex-groups"), 10) || 2);
      box.innerHTML = '<div class="fa-cards">' +
        '<div class="fa-card"><b>' + r.nPerGroup + "</b><span>n per group</span></div>" +
        '<div class="fa-card"><b>' + r.nPerGroup * groups + "</b><span>total across " + groups + " groups</span></div>" +
        '<div class="fa-card"><b>' + r.nPerGroup * groups * reps + "</b><span>× " + reps + " independent replicate(s)</span></div>" +
        '<div class="fa-card"><b>' + (Math.abs(+val("ex-effect")) / +val("ex-sd")).toFixed(2) + "</b><span>standardised effect (d)</span></div></div>" +
        '<p class="fa-note">z<sub>1−α/2</sub> = ' + r.zAlpha.toFixed(3) + ", z<sub>power</sub> = " + r.zPower.toFixed(3) +
        ". Rough planning number — inflate for dropout, confirm before committing resources.</p>";
      return r;
    }
    ["ex-effect", "ex-sd", "ex-alpha", "ex-power", "ex-replicates", "ex-groups"].forEach(function (id) {
      $(id).addEventListener("input", calc);
    });
    calc();
    $("ex-clear").addEventListener("click", function () {
      ["ex-hypothesis", "ex-signal", "ex-model", "ex-endpoint", "ex-gonogo"].forEach(function (id) { $(id).value = ""; });
      clearMsg("ex-msg");
      $("ex-out").innerHTML = '<div class="fa-empty">Cleared. State a falsifiable hypothesis, then build the protocol.</div>';
    });
    $("ex-run").addEventListener("click", function () {
      if (!validate(fields, "ex-msg")) return;
      var r = calc(); if (!r) return;
      var ctl = checklistState("ex-ctl", EX_CONTROLS), risk = checklistState("ex-risk", EX_RISKS);
      var ctlDone = ctl.filter(function (s) { return s.done; }).length;
      var riskDone = risk.filter(function (s) { return s.done; }).length;
      var reps = Math.max(1, parseInt(val("ex-replicates"), 10) || 1);
      var groups = Math.max(2, parseInt(val("ex-groups"), 10) || 2);
      var md = "# Experiment protocol\n\n- **Hypothesis:** " + val("ex-hypothesis") +
        "\n- **Signal / readout:** " + (val("ex-signal") || "—") + "\n- **Model:** " + (val("ex-model") || "—") +
        "\n- **Primary endpoint:** " + (val("ex-endpoint") || "—") + "\n- **Go / no-go (pre-decided):** " + (val("ex-gonogo") || "— NOT SET") +
        "\n\n## Sample size (rough)\n\nn per group = 2 · (z(1−α/2) + z(power))² · SD² / effect²\n\n" +
        "- Effect = " + val("ex-effect") + ", SD = " + val("ex-sd") + ", alpha = " + val("ex-alpha") + ", power = " + val("ex-power") +
        "\n- **n per group = " + r.nPerGroup + "** · total (" + groups + " groups) = " + r.nPerGroup * groups +
        " · × " + reps + " replicate(s) = " + r.nPerGroup * groups * reps +
        "\n- Assumptions: equal variance/groups, continuous outcome, normal approximation. Inflate for dropout; confirm with a statistician." +
        "\n\n## Controls (" + ctlDone + "/" + ctl.length + ")\n" + checklistMd(ctl) +
        "\n\n## Cost / risk (" + riskDone + "/" + risk.length + ")\n" + checklistMd(risk) +
        "\n\n---\nPattern Observatory Audit Lab · planning aid · research only.\n";
      $("ex-out").innerHTML =
        '<span class="fa-tag fa-tag-gold">PROTOCOL READY TO EXPORT</span>' +
        "<h4>Readiness</h4>" + bars([
          { label: "Controls", pts: ctlDone, max: ctl.length },
          { label: "Cost / risk", pts: riskDone, max: risk.length },
          { label: "Go/no-go pre-decided", pts: val("ex-gonogo") ? 1 : 0, max: 1 },
          { label: "Endpoint named", pts: val("ex-endpoint") ? 1 : 0, max: 1 }
        ]) +
        (val("ex-gonogo") ? "" : '<p class="fa-flag">No go/no-go rule set — decide it before seeing results, or the experiment cannot falsify anything.</p>') +
        '<p class="fa-note"><strong>n = ' + r.nPerGroup + " per group</strong> · " + r.nPerGroup * groups + " total · " +
        r.nPerGroup * groups * reps + " with replicates.</p>" +
        '<div class="fa-row"><button type="button" class="fa-btn fa-ghost" id="ex-download">Download protocol (.md)</button>' +
        '<button type="button" class="fa-btn fa-ghost" id="ex-save">Save to ledger</button></div>' +
        '<div class="fa-msg" id="ex-save-msg" role="status" aria-live="polite"></div>' +
        nextStep("#diagnostics", "Check what a diagnostic signal would need to prove →");
      msg("ex-msg", "Protocol built: n = " + r.nPerGroup + "/group, controls " + ctlDone + "/" + ctl.length + ", cost/risk " + riskDone + "/" + risk.length + ".", "ok");
      $("ex-download").addEventListener("click", function () { download("experiment-protocol.md", md, "text/markdown"); });
      $("ex-save").addEventListener("click", function () {
        var btn = $("ex-save"); btn.disabled = true;
        msg("ex-save-msg", '<span class="fa-spin" aria-hidden="true"></span>Saving…', "info");
        var entry = { id: uid("experiment"), title: val("ex-hypothesis").slice(0, 120), type: "experiment",
          status: "DESIGNED", tags: [], created: new Date().toISOString(), body: md };
        var okLocal = saveLedger(entry);
        syncRecord("/api/experiments", entry).then(function (note) {
          btn.disabled = false;
          msg("ex-save-msg", (okLocal ? "✓ " : "Local save failed (storage full/blocked). ") + esc(note), okLocal ? "ok" : "err");
        });
      });
    });
  }

  /* ================= 10 · Diagnostics Research Copilot (research only) ================= */
  var DG_VALIDATION = ["Analytical validity (accuracy, precision, LoD) measured", "Reference standard / gold-standard comparison",
    "Pre-specified cut-off, locked before validation", "Independent validation cohort", "Reproducibility across sites / operators",
    "Interference & sample-handling effects tested"];
  var DG_GOVERNANCE = ["Research-use-only labelling", "No patient-identifiable data in this tool", "Ethics / IRB approval for human samples",
    "Regulatory pathway identified before any clinical claim", "Consent & data-governance plan", "Independent review before external claims"];
  function initDiagnostics(root) {
    root.classList.add("fa");
    root.innerHTML =
      '<p class="eyebrow">10 · Diagnostics Research Copilot</p><h3>What would this assay have to prove?</h3>' +
      '<div class="fa-warn" role="note"><strong>Research only.</strong> This module does arithmetic on hypothetical assay performance. ' +
      'It must <strong>never</strong> be used for diagnosis, treatment, screening decisions, or with real patient data. ' +
      'No patient data belongs in this tool.</div>' +
      '<div class="fa-panel"><div class="fa-grid">' +
      '<label class="fa-wide" for="dg-question">Assay research question <span class="fa-hint">Required. Hypothetical/research framing only.</span>' +
      '<input type="text" id="dg-question" placeholder="e.g. Could signal X distinguish deleted from intact cells in a research cohort?"></label>' +
      '<label for="dg-sample">Sample type (research)' +
      '<select id="dg-sample"><option>Cell culture</option><option>Animal model</option><option>Archived research samples</option>' +
      "<option>Synthetic / spiked samples</option><option>Other research material</option></select></label>" +
      '<label for="dg-population">Hypothetical population prevalence context<input type="text" id="dg-population" placeholder="e.g. enriched research cohort (not screening)"></label>' +
      "</div>" +
      ["prev", "sens", "spec"].map(function (k) {
        var meta = { prev: ["Prevalence in tested population (%)", 1], sens: ["Sensitivity (%)", 90], spec: ["Specificity (%)", 95] }[k];
        return '<label for="dg-' + k + '" style="margin-top:14px">' + meta[0] +
          '<span class="fa-slider"><input type="range" id="dg-' + k + '-range" min="0.01" max="100" step="0.01" value="' + meta[1] +
          '" aria-label="' + meta[0] + ' slider"><input type="number" aria-label="' + meta[0] + '" id="dg-' + k + '" min="0.01" max="100" step="0.01" value="' + meta[1] + '"></span></label>';
      }).join("") +
      '<p class="fa-formula" style="margin-top:16px">PPV = Se·P / (Se·P + (1−Sp)·(1−P)) &nbsp;·&nbsp; NPV = Sp·(1−P) / (Sp·(1−P) + (1−Se)·P)</p>' +
      '<div id="dg-calc" aria-live="polite"></div>' +
      '<div class="fa-grid" style="margin-top:16px">' +
      "<fieldset><legend>Validation checklist</legend>" + checkList("dg-val", DG_VALIDATION) + "</fieldset>" +
      "<fieldset><legend>Governance gates</legend>" + checkList("dg-gov", DG_GOVERNANCE) + "</fieldset></div>" +
      '<details><summary>Advanced: why prevalence dominates</summary><p class="fa-note">At low prevalence, even 99% specificity produces many ' +
      'false positives per true positive, so PPV collapses. Sensitivity/specificity from an enriched research cohort do not transfer to ' +
      'screening. Spectrum bias, verification bias and cut-off fishing all inflate early assay claims — hence the locked cut-off and ' +
      'independent validation gates above.</p></details>' +
      '<div class="fa-row"><button type="button" class="fa-btn fa-gold" id="dg-run">Build research brief</button>' +
      '<button type="button" class="fa-btn fa-quiet" id="dg-clear">Clear</button></div>' +
      '<div class="fa-msg" id="dg-msg" role="alert" aria-live="polite"></div>' +
      '<div class="fa-out" id="dg-out" aria-live="polite"><div class="fa-empty">No brief yet. Move the sliders to see PPV/NPV, then build the research brief.</div></div>' +
      "</div>";
    var fields = [
      { id: "dg-question", test: function (v) { return v.length >= 10; }, message: "State the assay research question." },
      { id: "dg-prev", test: function (v) { return +v > 0 && +v < 100; }, message: "Prevalence must be between 0 and 100%." },
      { id: "dg-sens", test: function (v) { return +v > 0 && +v <= 100; }, message: "Sensitivity must be between 0 and 100%." },
      { id: "dg-spec", test: function (v) { return +v > 0 && +v <= 100; }, message: "Specificity must be between 0 and 100%." }
    ];
    liveValidate(fields, "dg-msg");
    function calc() {
      var r = ppvNpv(+val("dg-prev") / 100, +val("dg-sens") / 100, +val("dg-spec") / 100);
      var box = $("dg-calc");
      if (!r || isNaN(r.ppv)) { box.innerHTML = '<p class="fa-flag">Enter prevalence, sensitivity and specificity between 0 and 100%.</p>'; return null; }
      var p = r.per1000;
      box.innerHTML = '<div class="fa-cards">' +
        '<div class="fa-card"><b>' + (100 * r.ppv).toFixed(1) + "%</b><span>PPV — positive is truly positive</span></div>" +
        '<div class="fa-card"><b>' + (100 * r.npv).toFixed(2) + "%</b><span>NPV — negative is truly negative</span></div>" +
        '<div class="fa-card"><b>' + (p.fp / Math.max(p.tp, 1e-9)).toFixed(1) + " : 1</b><span>false : true positives</span></div></div>" +
        bars([{ label: "PPV", pts: Math.round(100 * r.ppv), max: 100 }, { label: "NPV", pts: Math.round(100 * r.npv), max: 100 }]) +
        '<div class="fa-tablewrap" style="margin-top:12px"><table><thead><tr><th>Per 1,000 tested (hypothetical)</th><th>Count</th></tr></thead><tbody>' +
        "<tr><td>True positives</td><td>" + p.tp.toFixed(1) + "</td></tr>" +
        "<tr><td>False positives</td><td>" + p.fp.toFixed(1) + "</td></tr>" +
        "<tr><td>False negatives</td><td>" + p.fn.toFixed(1) + "</td></tr>" +
        "<tr><td>True negatives</td><td>" + p.tn.toFixed(1) + "</td></tr></tbody></table></div>" +
        (r.ppv < 0.5 ? '<p class="fa-flag" style="margin-top:10px">PPV below 50%: most positives would be false at this prevalence — the classic low-prevalence trap.</p>' : "");
      return r;
    }
    ["prev", "sens", "spec"].forEach(function (k) {
      $("dg-" + k + "-range").addEventListener("input", function () { $("dg-" + k).value = this.value; calc(); });
      $("dg-" + k).addEventListener("input", function () { $("dg-" + k + "-range").value = this.value; calc(); });
    });
    calc();
    $("dg-clear").addEventListener("click", function () {
      ["dg-question", "dg-population"].forEach(function (id) { $(id).value = ""; });
      clearMsg("dg-msg");
      $("dg-out").innerHTML = '<div class="fa-empty">Cleared. Move the sliders to see PPV/NPV, then build the research brief.</div>';
    });
    $("dg-run").addEventListener("click", function () {
      if (!validate(fields, "dg-msg")) return;
      var r = calc(); if (!r) return;
      var valState = checklistState("dg-val", DG_VALIDATION), govState = checklistState("dg-gov", DG_GOVERNANCE);
      var valDone = valState.filter(function (s) { return s.done; }).length;
      var govDone = govState.filter(function (s) { return s.done; }).length;
      var p = r.per1000;
      var md = "# Diagnostics research brief (RESEARCH ONLY)\n\n> Not for diagnosis, treatment or screening. No patient data.\n\n" +
        "- **Assay question:** " + val("dg-question") + "\n- **Sample type:** " + val("dg-sample") +
        "\n- **Prevalence context:** " + (val("dg-population") || "—") +
        "\n\n## Hypothetical performance\n\nPPV = Se·P / (Se·P + (1−Sp)·(1−P)); NPV = Sp·(1−P) / (Sp·(1−P) + (1−Se)·P)\n\n" +
        "- Prevalence " + val("dg-prev") + "%, sensitivity " + val("dg-sens") + "%, specificity " + val("dg-spec") + "%" +
        "\n- **PPV = " + (100 * r.ppv).toFixed(1) + "% · NPV = " + (100 * r.npv).toFixed(2) + "%**" +
        "\n- Per 1,000 hypothetical tested: TP " + p.tp.toFixed(1) + ", FP " + p.fp.toFixed(1) + ", FN " + p.fn.toFixed(1) + ", TN " + p.tn.toFixed(1) +
        "\n\n## Validation (" + valDone + "/" + valState.length + ")\n" + checklistMd(valState) +
        "\n\n## Governance gates (" + govDone + "/" + govState.length + ")\n" + checklistMd(govState) +
        "\n\n---\nPattern Observatory Audit Lab · research only · no diagnosis/treatment/patient advice.\n";
      $("dg-out").innerHTML =
        '<span class="fa-tag fa-tag-gold">RESEARCH BRIEF — NOT A CLINICAL CLAIM</span>' +
        "<h4>Gate readiness</h4>" + bars([
          { label: "Validation", pts: valDone, max: valState.length },
          { label: "Governance", pts: govDone, max: govState.length }
        ]) +
        (govDone < govState.length ? '<p class="fa-flag">Governance gates incomplete (' + govDone + "/" + govState.length + ") — no external or clinical claim until every gate passes.</p>" : "") +
        '<div class="fa-row"><button type="button" class="fa-btn fa-ghost" id="dg-download">Download research brief (.md)</button>' +
        '<button type="button" class="fa-btn fa-ghost" id="dg-save">Save to ledger</button></div>' +
        '<div class="fa-msg" id="dg-save-msg" role="status" aria-live="polite"></div>' +
        nextStep("#ledger", "Review everything in the audit ledger →");
      msg("dg-msg", "Brief built: PPV " + (100 * r.ppv).toFixed(1) + "%, NPV " + (100 * r.npv).toFixed(2) + "% at the stated prevalence. Research only.", "ok");
      $("dg-download").addEventListener("click", function () { download("diagnostics-research-brief.md", md, "text/markdown"); });
      $("dg-save").addEventListener("click", function () {
        var btn = $("dg-save"); btn.disabled = true;
        msg("dg-save-msg", '<span class="fa-spin" aria-hidden="true"></span>Saving…', "info");
        var entry = { id: uid("diagnostics"), title: val("dg-question").slice(0, 120), type: "diagnostics-research",
          status: "RESEARCH-ONLY", tags: [], created: new Date().toISOString(), body: md };
        var okLocal = saveLedger(entry);
        // No diagnostics backend endpoint in contract: local-only, honest message.
        btn.disabled = false;
        msg("dg-save-msg", okLocal ? "✓ Saved locally in this browser (research-only record)." : "Local save failed (storage full/blocked).", okLocal ? "ok" : "err");
      });
    });
  }

  function init() {
    var p = $("mod-paper"); if (p) initPaper(p);
    var e = $("mod-experiment"); if (e) initExperiment(e);
    var d = $("mod-diagnostics"); if (d) initDiagnostics(d);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
