/* Pattern Observatory Audit Lab v1 — modules 6 Ageing, 7 Expert (gated), 8 Course.
   Injects only into #mod-ageing / #mod-expert / #mod-course if present. No network
   unless window.PO_API_BASE is set; localStorage + export always work (static fallback). */
(function () {
  "use strict";
  var PO = (window.PO = window.PO || {});
  if (typeof PO.esc !== "function") PO.esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  if (typeof PO.download !== "function") PO.download = function (name, text, type) { var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: type || "text/plain" })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000); };
  var esc = PO.esc, $ = function (s, r) { return (r || document).querySelector(s); };
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || "null"); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  function status(el, msg, ok) { if (!el) return; el.textContent = msg || ""; el.className = "fb-status " + (msg ? (ok ? "fb-ok" : "fb-err") : ""); }
  function sync(path, payload, el, okMsg) {
    if (!window.PO_API_BASE) { status(el, okMsg + " Saved locally (static mode — no backend connected).", true); return Promise.resolve(false); }
    return fetch(String(window.PO_API_BASE).replace(/\/$/, "") + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); status(el, okMsg + " Synced to backend.", true); return true; })
      .catch(function () { status(el, okMsg + " Backend sync failed — kept locally, export to share.", false); return false; });
  }
  function fieldErr(input, msg) {
    var e = document.getElementById(input.id + "-err");
    if (e) e.textContent = msg || "";
    input.setAttribute("aria-invalid", msg ? "true" : "false");
    return !msg;
  }
  function bar(pct, label) { return '<div class="fb-bar" role="progressbar" aria-label="' + esc(label) + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.round(pct) + '"><i style="width:' + Math.max(0, Math.min(100, pct)) + '%"></i></div>'; }

  /* ---------- 6 · Ageing Platform Monitor ---------- */
  var AGE = [
    ["senescence", "Senescence & SASP", 0.25, "Cells that stop dividing but stay metabolically active can secrete SASP signals (cytokines, proteases) that inflame neighbours. Audit question: can senescent burden be measured specifically, without confusing it with normal repair?"],
    ["epigenetic", "Epigenetic bookmarks & clocks", 0.20, "Chemical 'stamps' on DNA/histones record cell identity and drift with age. Clock models estimate age from methylation patterns — useful only with stated tissue, training cohort and error. Audit question: does the clock predict function, or just calendar age?"],
    ["inflammageing", "Inflammageing & immunosenescence", 0.20, "Chronic low-grade inflammation rises while immune surveillance weakens. Audit question: which signals are cause, which are smoke from elsewhere — and what paired normal control proves it?"],
    ["stem", "Stem niche & clonal haematopoiesis", 0.20, "Ageing stem-cell niches lose diversity; blood clones carrying mutations expand (clonal haematopoiesis). Audit question: when is a clone a harmless passenger, and when a rogue population to watch?"],
    ["biomarkers", "Healthspan biomarkers", 0.15, "Function-first measures (strength, gait, cognition, metabolic markers) matter more than lifespan alone. Audit question: is the biomarker validated against outcomes people feel, in people like them?"]
  ];
  function ageing(root) {
    root.classList.add("fb");
    root.innerHTML =
      '<p class="eyebrow">6 · Ageing Platform Monitor</p><h3>Ageing is a platform problem — measure it honestly</h3>' +
      '<p class="fb-lead">Cancer is an instruction problem; ageing is the platform wearing down. This monitor teaches the five signal families — it does <b>not</b> measure you, and no real dataset is connected yet.</p>' +
      '<p class="fb-warn"><span class="tag syn">SYNTHETIC / TEACHING ONLY</span> Every number below comes from sliders <b>you</b> move. Nothing here is a measurement, a diagnosis, or a longevity claim.</p>' +
      '<div class="fb-grid">' + AGE.map(function (a) {
        return '<article class="fb-card"><h3>' + esc(a[1]) + '</h3><p class="note">Weight in illustrative index: ' + Math.round(a[2] * 100) + '%</p>' +
          '<div class="fb-field"><label for="fb-age-' + a[0] + '">Teaching slider — imagined signal strength (0–100)</label>' +
          '<input type="range" id="fb-age-' + a[0] + '" min="0" max="100" step="1" value="50" aria-describedby="fb-age-' + a[0] + '-v">' +
          '<p class="fb-help" id="fb-age-' + a[0] + '-v">50 / 100 (synthetic)</p></div>' +
          '<details><summary>What is this, in plain words?</summary><p>' + esc(a[3]) + '</p></details>' +
          '<details><summary>Real-data slot (empty)</summary><div class="fb-empty">No dataset connected yet — deliberately empty rather than invented.</div>' +
          '<dl class="fb-prov"><div><dt>Source</dt><dd>Not connected yet</dd></div><div><dt>Date</dt><dd>—</dd></div><div><dt>n</dt><dd>—</dd></div><div><dt>Licence</dt><dd>—</dd></div></dl></details></article>';
      }).join("") + "</div>" +
      '<div class="panel" aria-labelledby="fb-age-result-h"><h3 id="fb-age-result-h">Illustrative Platform Index (synthetic)</h3>' +
      '<p class="fb-formula">Index = 0.25·senescence + 0.20·epigenetic + 0.20·inflammageing + 0.20·stem/clonal + 0.15·biomarkers &nbsp;(each slider 0–100; higher = more imagined platform wear)</p>' +
      '<div id="fb-age-bars"></div><p><span class="fb-score" id="fb-age-score">50</span> <span class="muted">/ 100 illustrative only</span></p>' +
      '<p class="fb-status" id="fb-age-status" role="status" aria-live="polite"></p>' +
      '<div class="fb-actions"><button type="button" class="btn gold" id="fb-age-calc">Calculate illustrative index</button>' +
      '<button type="button" class="btn ghost" id="fb-age-export">Export snapshot JSON</button>' +
      '<a class="btn ghost" href="#mod-course">Next: Course + Certification ↓</a><a href="../#lessons">Watch the lessons ↗</a></div>' +
      '<p class="note">Before any real number appears here it must carry source, date, n and licence — and survive the same audit as a cancer hypothesis. Research only, no medical advice.</p></div>';
    function values() { var o = {}; AGE.forEach(function (a) { o[a[0]] = Number($("#fb-age-" + a[0], root).value); }); return o; }
    function render(announce) {
      var v = values(), idx = AGE.reduce(function (s, a) { return s + a[2] * v[a[0]]; }, 0);
      $("#fb-age-bars", root).innerHTML = AGE.map(function (a) {
        $("#fb-age-" + a[0] + "-v", root).textContent = v[a[0]] + " / 100 (synthetic)";
        return '<div class="fb-meter-row"><span>' + esc(a[1]) + '</span><b>' + v[a[0]] + '</b></div>' + bar(v[a[0]], a[1] + " synthetic slider");
      }).join("");
      $("#fb-age-score", root).textContent = idx.toFixed(1);
      if (announce) status($("#fb-age-status", root), "Illustrative index " + idx.toFixed(1) + " / 100 — synthetic teaching value from your sliders, not a measurement.", true);
      return idx;
    }
    AGE.forEach(function (a) { $("#fb-age-" + a[0], root).addEventListener("input", function () { render(false); }); });
    $("#fb-age-calc", root).addEventListener("click", function () { render(true); });
    $("#fb-age-export", root).addEventListener("click", function () {
      PO.download("ageing-platform-snapshot.json", JSON.stringify({ kind: "synthetic-teaching-snapshot", exportedAt: new Date().toISOString(), sliders: values(), illustrativeIndex: Number(render(false).toFixed(1)), formula: "0.25*senescence+0.20*epigenetic+0.20*inflammageing+0.20*stem+0.15*biomarkers", realData: { source: null, date: null, n: null, licence: null, note: "Not connected yet" } }, null, 2), "application/json");
      status($("#fb-age-status", root), "Snapshot exported. Next step: the Course module below.", true);
    });
    render(false);
  }

  /* ---------- 7 · Expert Review Marketplace (gated) ---------- */
  function expert(root) {
    root.classList.add("fb");
    var saved = store("po-expert-request"); if (!saved || typeof saved !== "object" || Array.isArray(saved)) saved = {};
    root.innerHTML =
      '<p class="eyebrow">7 · Expert Review Marketplace — gated</p><h3>Ask for an expert audit — safely</h3>' +
      '<p class="fb-lead">Build a review request and preview how matching <i>would</i> be scored. There are <b>no listed experts here</b>, nobody is contacted, and no payment can happen from this page.</p>' +
      '<ol class="fb-steps" id="fb-ex-steps"><li aria-current="step">1 · Draft</li><li>2 · Ready</li><li>3 · Gated: invites &amp; payments need approval</li></ol>' +
      '<form id="fb-ex-form" novalidate><div class="fb-two"><div class="panel"><h3>Review request</h3>' +
      '<div class="fb-field"><label for="fb-ex-topic">Topic *</label><input id="fb-ex-topic" value="' + esc(saved.topic || "") + '" placeholder="e.g. Missing-page audit signal" aria-describedby="fb-ex-topic-err"><p class="fb-error" id="fb-ex-topic-err"></p></div>' +
      '<div class="fb-field"><label for="fb-ex-question">Question for the reviewer *</label><textarea id="fb-ex-question" rows="4" placeholder="One falsifiable question, with the evidence you already have" aria-describedby="fb-ex-question-err">' + esc(saved.question || "") + '</textarea><p class="fb-error" id="fb-ex-question-err"></p></div>' +
      '<div class="fb-field"><label for="fb-ex-expertise">Expertise needed *</label><input id="fb-ex-expertise" value="' + esc(saved.expertise || "") + '" placeholder="e.g. ctDNA assay, biostatistics" aria-describedby="fb-ex-expertise-help fb-ex-expertise-err"><p class="fb-help" id="fb-ex-expertise-help">Comma-separated keywords — used only for the local scoring preview.</p><p class="fb-error" id="fb-ex-expertise-err"></p></div>' +
      '<div class="fb-field"><label for="fb-ex-budget">Budget band (optional)</label><select id="fb-ex-budget"><option value="">Prefer not to say</option><option>Free / community review</option><option>Under ₹10,000</option><option>₹10,000–₹50,000</option><option>₹50,000+</option></select></div>' +
      '<div class="fb-field"><label for="fb-ex-timeline">Timeline</label><select id="fb-ex-timeline"><option value="">No rush</option><option>Within 1 week</option><option>Within 1 month</option><option>Flexible</option></select></div></div>' +
      '<div class="panel"><h3>Reviewer profile template</h3><p class="note">A blank template to test matching criteria — <b>not a real person</b>. Fill it as the kind of reviewer you hope for.</p>' +
      '<div class="fb-field"><label for="fb-ex-rname">Template label</label><input id="fb-ex-rname" placeholder="e.g. Template A — assay scientist"></div>' +
      '<div class="fb-field"><label for="fb-ex-rexp">Template expertise keywords</label><input id="fb-ex-rexp" placeholder="e.g. ctDNA, assay validation"></div>' +
      '<div class="fb-field"><label for="fb-ex-rtopic">Template topic areas</label><input id="fb-ex-rtopic" placeholder="e.g. audit signal, blood observability"></div>' +
      '<div class="fb-field"><label for="fb-ex-ravail">Template availability</label><select id="fb-ex-ravail"><option value="">Unknown</option><option>Within 1 week</option><option>Within 1 month</option><option>Flexible</option></select></div>' +
      '<div class="fb-field"><label for="fb-ex-rbudget">Template budget band</label><select id="fb-ex-rbudget"><option value="">Unknown</option><option>Free / community review</option><option>Under ₹10,000</option><option>₹10,000–₹50,000</option><option>₹50,000+</option></select></div></div></div>' +
      '<p class="fb-status" id="fb-ex-status" role="status" aria-live="polite"></p><div id="fb-ex-result" aria-live="polite"></div>' +
      '<div class="fb-actions"><button type="submit" class="btn gold">Preview matching criteria</button>' +
      '<button type="button" class="btn ghost" id="fb-ex-save">Save draft locally</button>' +
      '<button type="button" class="btn ghost" id="fb-ex-ready">Mark Ready</button>' +
      '<button type="button" class="btn ghost" id="fb-ex-export">Export request JSON</button>' +
      '<a class="btn ghost" href="#mod-course">Next: Course ↓</a></div>' +
      '<p class="fb-warn"><b>Gated:</b> moving past “Ready” — inviting any real expert or paying anyone — needs explicit approval outside this page. This module never contacts or charges anyone.</p></form>';
    if (saved.template && typeof saved.template === "object") { $("#fb-ex-rname", root).value = saved.template.label || ""; $("#fb-ex-rexp", root).value = saved.template.expertise || ""; $("#fb-ex-rtopic", root).value = saved.template.topics || ""; if (saved.template.availability) $("#fb-ex-ravail", root).value = saved.template.availability; if (saved.template.budget) $("#fb-ex-rbudget", root).value = saved.template.budget; }
    if (saved.budget) $("#fb-ex-budget", root).value = saved.budget;
    if (saved.timeline) $("#fb-ex-timeline", root).value = saved.timeline;
    var stage = saved.stage === "Ready" ? "Ready" : "Draft";
    function paintStage() { Array.prototype.forEach.call($("#fb-ex-steps", root).children, function (li, i) { if ((stage === "Draft" && i === 0) || (stage === "Ready" && i === 1)) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current"); }); }
    function data() { return { topic: $("#fb-ex-topic", root).value.trim(), question: $("#fb-ex-question", root).value.trim(), expertise: $("#fb-ex-expertise", root).value.trim(), budget: $("#fb-ex-budget", root).value, timeline: $("#fb-ex-timeline", root).value, stage: stage, template: { label: $("#fb-ex-rname", root).value.trim(), expertise: $("#fb-ex-rexp", root).value.trim(), topics: $("#fb-ex-rtopic", root).value.trim(), availability: $("#fb-ex-ravail", root).value, budget: $("#fb-ex-rbudget", root).value } }; }
    function validate() {
      var ok = true, first = null;
      [["fb-ex-topic", 4, "Give the topic at least 4 characters."], ["fb-ex-question", 20, "Write the question in at least 20 characters — specific beats vague."], ["fb-ex-expertise", 3, "Name at least one expertise keyword."]].forEach(function (r) {
        var el = $("#" + r[0], root), good = fieldErr(el, el.value.trim().length >= r[1] ? "" : r[2]);
        if (!good && !first) first = el; ok = ok && good;
      });
      if (first) { status($("#fb-ex-status", root), "Please fix the highlighted fields, then preview again.", false); first.focus(); }
      return ok;
    }
    function keywords(s) { return s.toLowerCase().split(/[,;]/).map(function (x) { return x.trim(); }).filter(Boolean); }
    function score(d) {
      var want = keywords(d.expertise), have = keywords(d.template.expertise);
      var hit = want.filter(function (w) { return have.some(function (h) { return h.indexOf(w) > -1 || w.indexOf(h) > -1; }); }).length;
      var exp = want.length ? Math.round(50 * hit / want.length) : 0;
      var topicWords = keywords(d.template.topics), topicHit = topicWords.some(function (t) { return (d.topic + " " + d.question).toLowerCase().indexOf(t) > -1; });
      var parts = [["Expertise keyword overlap (" + hit + "/" + want.length + ")", exp, 50], ["Topic-area match", topicHit ? 20 : 0, 20],
        ["Timeline fit", d.timeline && d.template.availability && (d.timeline === d.template.availability || d.template.availability === "Flexible") ? 15 : 0, 15],
        ["Budget-band fit", d.budget && d.template.budget && d.budget === d.template.budget ? 15 : 0, 15]];
      return { total: parts.reduce(function (s, p) { return s + p[1]; }, 0), parts: parts };
    }
    $("#fb-ex-form", root).addEventListener("submit", function (ev) {
      ev.preventDefault(); if (!validate()) return;
      var d = data(), s = score(d);
      $("#fb-ex-result", root).innerHTML = '<div class="panel"><h3>Matching preview — against your template only</h3><p><span class="fb-score">' + s.total + '</span> <span class="muted">/ 100 criteria fit (not a real expert, not a recommendation)</span></p>' +
        s.parts.map(function (p) { return '<div class="fb-meter-row"><span>' + esc(p[0]) + '</span><b>' + p[1] + " / " + p[2] + "</b></div>" + bar(100 * p[1] / p[2], p[0]); }).join("") +
        (s.total === 0 ? '<p class="fb-empty">No overlap yet — add template keywords above to see the criteria work. That emptiness is honest: no fake experts are listed.</p>' : "") +
        '<p class="note">Result → save or export below → next step is approval before any invite or payment (gated).</p></div>';
      status($("#fb-ex-status", root), "Preview ready: " + s.total + " / 100 against your template. Save or export it next.", true);
    });
    $("#fb-ex-save", root).addEventListener("click", function () { if (!validate()) return; var d = data(); store("po-expert-request", d); sync("/api/expert-requests", d, $("#fb-ex-status", root), "Draft saved."); });
    $("#fb-ex-ready", root).addEventListener("click", function () { if (!validate()) return; stage = "Ready"; paintStage(); var d = data(); store("po-expert-request", d); sync("/api/expert-requests", d, $("#fb-ex-status", root), "Marked Ready."); status($("#fb-ex-status", root), "Ready. Invites and payments stay gated pending explicit approval — export the JSON to share for that decision.", true); });
    $("#fb-ex-export", root).addEventListener("click", function () { if (!validate()) return; PO.download("expert-review-request.json", JSON.stringify({ kind: "expert-review-request", exportedAt: new Date().toISOString(), gated: "Invites/payments need explicit approval; no expert contacted.", request: data() }, null, 2), "application/json"); status($("#fb-ex-status", root), "Request exported as JSON. Next: approval decision, or continue to the Course.", true); });
    paintStage();
    if (saved.topic) status($("#fb-ex-status", root), "Restored your locally saved draft (" + stage + ").", true);
  }

  /* ---------- 8 · Course + Certification ---------- */
  var WAVES = [
    ["Wave 1 · Foundations", ["Cancer Is Instruction, Ageing Is Platform", "How a DNA Page Becomes a Protein Worker", "How Cells Talk to Each Other", "Cell Division and Death Control", "DNA Damage and Repair Proofreaders"]],
    ["Wave 2 · Defence & energy", ["Immune Police and Strange Badges", "Mitochondria and ATP", "Stem-Cell Smart Stamps", "Cancer Hallmarks", "Tumour Neighbourhood"]],
    ["Wave 3 · Observability & delivery", ["Blood Observability", "Paired Probes", "Treatment Packet Types", "Resistance and Third Bridge", "Central OS"]],
    ["Wave 4 · Gene case studies", ["MTAP/CDKN2A/CDKN2B", "BAP1", "RASA1 and LATS", "Neoantigen Badge Audit", "Caris vs Yash"]],
    ["Wave 5 · Design & audit", ["Simulation Case 1", "Audit Signal Design", "Delivery Design", "Hidden Cells", "Hypothesis Audit"]]
  ];
  var QUIZ = [
    [["A rogue cell is best framed as…", ["A cell with broken instructions that also evades audit", "Any fast-dividing cell", "A cell with more mitochondria"], 0, "Speed alone is normal in repair; broken instructions + audit evasion is the rogue pattern."],
     ["Ageing as 'platform' means…", ["Only DNA mutations matter", "The shared machinery (stamps, niches, immunity) wears down", "Ageing is one gene"], 1, "Platform = the common systems every cell depends on."],
     ["First research move before any cure claim?", ["Announce it", "Measure: can we observe rogue vs good cells?", "Skip controls"], 1, "Observability first — central monitoring before intervention."]],
    [["Why don't immune 'police' always catch rogue cells?", ["Badges can be lost, hidden or look normal", "Immune cells can't enter tissue", "Rogue cells have no proteins"], 0, "Badge display is evidence, and evidence can be gamed — hence badge audits."],
     ["Epigenetic 'stamps' mainly control…", ["Which pages are read, without changing the text", "The DNA sequence itself", "Blood pressure"], 0, "Stamps regulate reading; restoring them must not wake a rogue cell."],
     ["A hallmark is useful when it is…", ["A slogan", "Measurable, with a falsifiable test", "True for every patient"], 1, "Which hallmark would you measure first — and what result would prove you wrong?"]],
    [["A negative blood test (ctDNA) proves…", ["No rogue cells anywhere", "Only: signal below detection limit in that sample", "The treatment worked"], 1, "Hidden cells and detection limits dominate — absence of signal ≠ absence of cells."],
     ["Paired probes (tumour + matched normal) help because…", ["They separate rogue-only signal from inherited/ageing background", "They double the cost", "Normals are never needed"], 0, "Contrast against the person's own normal is the audit."],
     ["A delivery packet needs, before payload…", ["A catchy name", "Address, key, safety timer, biodistribution evidence", "Maximum dose"], 1, "Reach rogue cells only — safety is part of the design, not an afterthought."]],
    [["A deleted gene (missing page) is an audit signal only if…", ["Good cells keep the page and answer safely", "It sounds rare", "One dataset shows it"], 0, "Rogue-only contrast + safe query = signal; otherwise it's a trap."],
     ["A neoantigen 'badge' audit must check…", ["Badge shown, rogue-specific, and stable under pressure", "Badge colour", "Patient enthusiasm"], 0, "Shown + specific + stable, or escape routes open."],
     ["Big proprietary datasets without matched normal/consent/licence are…", ["Proof", "Hypothesis generation at best, with re-identification risk", "Free to republish"], 1, "Audit the data's provenance before trusting any pattern from it."]],
    [["Sensitivity without prevalence gives…", ["Certainty", "False-alarm floods in low-prevalence screening", "Free specificity"], 1, "Audit signal design = sensitivity × specificity × prevalence × false-alarm cost."],
     ["Hidden cells (dormancy, sanctuary sites) mean a good design states…", ["'Cured'", "Its detection limit and hidden remainder", "Nothing"], 1, "Honest remainder > miracle claim."],
     ["A hypothesis survives audit when it has…", ["Claim, evidence, opposition, falsification, smallest test", "A confident presenter", "No alternatives"], 0, "That five-part card is the whole Observatory method."]]
  ];
  function course(root) {
    root.classList.add("fb"); root.id = root.id || "mod-course";
    var done = store("po-course-progress"), answers = store("po-course-quiz"); if (!done || typeof done !== "object" || Array.isArray(done)) done = {}; if (!answers || typeof answers !== "object" || Array.isArray(answers)) answers = {};
    var flat = []; WAVES.forEach(function (w, wi) { w[1].forEach(function (t, li) { flat.push({ n: wi * 5 + li + 1, wave: wi, title: t }); }); });
    root.innerHTML =
      '<p class="eyebrow">8 · Course + Certification</p><h3>Cancer Biology for Engineers — 25 lessons, 5 waves</h3>' +
      '<p class="fb-lead">Watch on the <a href="../#lessons">lessons page ↗</a>, tick each lesson here, and answer one research-style quiz per wave. Progress is stored only in this browser unless a backend is connected.</p>' +
      '<div class="panel"><div class="fb-meter-row"><h3>Your progress</h3><b id="fb-co-pct">0%</b></div><div id="fb-co-bar"></div>' +
      '<div class="fb-next" id="fb-co-next" aria-live="polite"></div>' +
      '<p class="fb-status" id="fb-co-status" role="status" aria-live="polite"></p>' +
      '<div class="fb-actions"><a class="btn gold" href="../#lessons" id="fb-co-cta">Go to next lesson ↗</a>' +
      '<button type="button" class="btn ghost" id="fb-co-save">Save progress</button>' +
      '<button type="button" class="btn ghost" id="fb-co-reset">Reset progress</button></div></div>' +
      WAVES.map(function (w, wi) {
        return '<details class="fb-wave" ' + (wi === 0 ? "open" : "") + '><summary>' + esc(w[0]) + ' — <span id="fb-co-wave-' + wi + '"></span></summary>' +
          '<ol class="fb-lessons">' + w[1].map(function (t, li) { var n = wi * 5 + li + 1;
            return '<li><input type="checkbox" id="fb-co-l' + n + '" data-lesson="' + n + '"' + (done[n] ? " checked" : "") + '><label for="fb-co-l' + n + '">Lesson ' + n + " · " + esc(t) + "</label></li>"; }).join("") + "</ol>" +
          '<div class="fb-quiz"><h3>Wave ' + (wi + 1) + ' quiz — research-question style</h3>' + QUIZ[wi].map(function (q, qi) {
            var key = wi + "-" + qi;
            return '<fieldset><legend>' + (qi + 1) + ". " + esc(q[0]) + "</legend>" + q[1].map(function (opt, oi) {
              return '<label class="fb-opt"><input type="radio" name="fb-q-' + key + '" value="' + oi + '"' + (answers[key] === oi ? " checked" : "") + "><span>" + esc(opt) + "</span></label>"; }).join("") +
              '<p class="fb-feedback" id="fb-qf-' + key + '" role="status" aria-live="polite"></p></fieldset>'; }).join("") + "</div></details>";
      }).join("") +
      '<div class="panel"><h3>Completion certificate (non-accredited)</h3>' +
      '<p class="note">A personal record of finishing the lessons and quizzes. <b>Not</b> an accredited qualification, not a medical credential, and not issued by any institution.</p>' +
      '<div class="fb-field"><label for="fb-co-name">Name on certificate *</label><input id="fb-co-name" placeholder="Your name" aria-describedby="fb-co-name-err"><p class="fb-error" id="fb-co-name-err"></p></div>' +
      '<p class="fb-status" id="fb-co-cert-status" role="status" aria-live="polite"></p>' +
      '<div class="fb-actions"><button type="button" class="btn gold" id="fb-co-cert-html">Download certificate (.html)</button>' +
      '<button type="button" class="btn ghost" id="fb-co-cert-md">Download certificate (.md)</button>' +
      '<a class="btn ghost" href="#mod-ageing">Back to Ageing Monitor ↑</a></div></div>';
    function quizScore() { var s = 0; QUIZ.forEach(function (w, wi) { w.forEach(function (q, qi) { if (answers[wi + "-" + qi] === q[2]) s++; }); }); return s; }
    function render() {
      var count = flat.filter(function (l) { return done[l.n]; }).length, pct = Math.round(100 * count / 25);
      $("#fb-co-pct", root).textContent = pct + "% · " + count + "/25 lessons · quiz " + quizScore() + "/15";
      $("#fb-co-bar", root).innerHTML = bar(pct, "Course progress");
      WAVES.forEach(function (w, wi) { $("#fb-co-wave-" + wi, root).textContent = w[1].filter(function (_, li) { return done[wi * 5 + li + 1]; }).length + "/5 complete"; });
      var next = flat.filter(function (l) { return !done[l.n]; })[0];
      $("#fb-co-next", root).innerHTML = next
        ? "<b>Next lesson:</b> Lesson " + next.n + " · " + esc(next.title) + ' <span class="muted">(' + esc(WAVES[next.wave][0]) + ")</span>"
        : "<b>All 25 lessons complete.</b> Finish the quizzes, then download your non-accredited certificate below.";
      $("#fb-co-cta", root).textContent = next ? "Go to Lesson " + next.n + " on the lessons page ↗" : "Revisit the lessons ↗";
      return { count: count, pct: pct, next: next ? next.n : null };
    }
    function paintQuiz() { QUIZ.forEach(function (w, wi) { w.forEach(function (q, qi) { var key = wi + "-" + qi, f = $("#fb-qf-" + key, root);
      if (answers[key] === undefined) { f.textContent = ""; f.className = "fb-feedback"; }
      else if (answers[key] === q[2]) { f.textContent = "✓ Correct. " + q[3] + " Falsify it: what evidence would change this answer?"; f.className = "fb-feedback fb-ok"; }
      else { f.textContent = "✗ Not quite. " + q[3] + " Try again — which option survives that explanation?"; f.className = "fb-feedback fb-err"; } }); }); }
    root.addEventListener("change", function (ev) {
      var t = ev.target;
      if (t.matches("[data-lesson]")) { done[t.getAttribute("data-lesson")] = t.checked; store("po-course-progress", done); var r = render();
        status($("#fb-co-status", root), t.checked ? "Lesson marked complete — " + r.pct + "% done." + (r.next ? " Next: Lesson " + r.next + "." : " Course complete!") : "Lesson unmarked — " + r.pct + "% done.", true); }
      if (t.matches('input[type="radio"]')) { answers[t.name.replace("fb-q-", "")] = Number(t.value); store("po-course-quiz", answers); paintQuiz(); render(); status($("#fb-co-status", root), "Quiz so far: " + quizScore() + " / 15 correct. Explanations are under each question.", true); }
    });
    $("#fb-co-save", root).addEventListener("click", function () { store("po-course-progress", done); store("po-course-quiz", answers);
      sync("/api/course-progress", { completedLessons: Object.keys(done).filter(function (k) { return done[k]; }).map(Number), quizAnswers: answers, quizScore: quizScore(), progressPct: render().pct }, $("#fb-co-status", root), "Progress saved."); });
    $("#fb-co-reset", root).addEventListener("click", function () { done = {}; answers = {}; store("po-course-progress", done); store("po-course-quiz", answers);
      Array.prototype.forEach.call(root.querySelectorAll("[data-lesson],input[type=radio]"), function (i) { i.checked = false; }); paintQuiz(); render();
      status($("#fb-co-status", root), "Progress reset. Start again at Lesson 1.", true); });
    function cert(kind) {
      var nameEl = $("#fb-co-name", root), name = nameEl.value.trim();
      if (!fieldErr(nameEl, name.length >= 2 ? "" : "Enter the name to print (at least 2 characters).")) { status($("#fb-co-cert-status", root), "Add a name first, then download.", false); nameEl.focus(); return; }
      var r = render(), date = new Date().toISOString().slice(0, 10);
      var lines = ["Pattern Observatory — Course Completion (non-accredited)", "", name, "",
        "Lessons completed: " + r.count + "/25 (" + r.pct + "%) · Quiz score: " + quizScore() + "/15 · Date: " + date, "",
        "This is a personal, self-reported record of completing Pattern Observatory lessons.",
        "It is NOT an accredited qualification and NOT a medical credential."];
      if (kind === "md") PO.download("pattern-observatory-certificate.md", "# " + lines.join("\n"), "text/markdown");
      else PO.download("pattern-observatory-certificate.html", "<!DOCTYPE html><html lang=\"en\"><head><meta charset=\"utf-8\"><title>Pattern Observatory Certificate</title><style>body{font-family:Georgia,serif;background:#06182e;color:#eaf4f4;display:grid;place-items:center;min-height:100vh;margin:0}.c{border:3px double #f2c14e;border-radius:18px;padding:48px;max-width:720px;text-align:center;background:#0a2440}h1{color:#f2c14e}.n{font-size:2rem;color:#37c8b4}</style></head><body><div class=\"c\"><h1>Pattern Observatory</h1><p>Course Completion — non-accredited</p><p class=\"n\">" + esc(name) + "</p><p>Lessons completed: " + r.count + "/25 (" + r.pct + "%) · Quiz score: " + quizScore() + "/15</p><p>" + date + "</p><p><i>Personal self-reported record. Not an accredited qualification, not a medical credential.</i></p></div></body></html>", "text/html");
      status($("#fb-co-cert-status", root), r.count < 25 ? "Certificate downloaded at " + r.pct + "% — it states your real progress. Finish all 25 for a complete record." : "Certificate downloaded — all 25 lessons complete. Congratulations!", true);
    }
    $("#fb-co-cert-html", root).addEventListener("click", function () { cert("html"); });
    $("#fb-co-cert-md", root).addEventListener("click", function () { cert("md"); });
    paintQuiz(); render();
  }

  function init() {
    var a = document.getElementById("mod-ageing"); if (a) ageing(a);
    var e = document.getElementById("mod-expert"); if (e) expert(e);
    var c = document.getElementById("mod-course"); if (c) course(c);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
