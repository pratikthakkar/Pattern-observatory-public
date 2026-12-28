// Audit Lab v1 overnight E2E/a11y/perf harness. Local only, no deps:
// drives the installed Chromium headless shell over CDP (Node >=22 global WebSocket).
// Usage: node qa/overnight-test.mjs   (screenshots -> qa/v1-overnight/)
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const LAB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SHOT = path.join(LAB, 'qa', 'v1-overnight');
await mkdir(SHOT, { recursive: true });
const MIME = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.jpg':'image/jpeg', '.json':'application/json', '.md':'text/markdown', '.csv':'text/csv' };
const server = createServer(async (req, res) => {
  try {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p.endsWith('/')) p += 'index.html';
    const file = path.join(LAB, p);
    if (!file.startsWith(LAB)) throw new Error('traversal');
    const body = await readFile(file);
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
    res.end(body);
  } catch { res.writeHead(404); res.end('nf'); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}/index.html`;

const chromeBin = process.env.CHROME || `${process.env.HOME}/.cache/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-linux64/chrome-headless-shell`;
const chrome = spawn(chromeBin, ['--headless', '--disable-gpu', '--no-sandbox', '--remote-debugging-port=0',
  `--user-data-dir=/tmp/po-overnight-${Date.now()}`, 'about:blank'], { stdio: ['ignore', 'pipe', 'pipe'] });
const wsUrl = await new Promise((resolve, reject) => {
  let buf = '';
  chrome.stderr.on('data', d => { buf += d; const m = buf.match(/DevTools listening on (ws:\S+)/); if (m) resolve(m[1]); });
  chrome.on('exit', c => reject(new Error('chrome exited ' + c + ' ' + buf)));
  setTimeout(() => reject(new Error('no DevTools ws: ' + buf)), 15000);
});
const ws = new WebSocket(wsUrl);
await new Promise(r => ws.addEventListener('open', r, { once: true }));
let nextId = 1; const pending = new Map(); const listeners = [];
ws.addEventListener('message', e => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) { const { resolve, reject } = pending.get(m.id); pending.delete(m.id);
    m.error ? reject(new Error(JSON.stringify(m.error))) : resolve(m.result); }
  else listeners.forEach(f => f(m));
});
const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
  const id = nextId++; pending.set(id, { resolve, reject });
  ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
});
const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
const S = (m, p) => send(m, p, sessionId);

const consoleErrors = [], externalReqs = []; let dialogCount = 0;
listeners.push(m => {
  if (m.sessionId !== sessionId) return;
  if (m.method === 'Runtime.exceptionThrown') consoleErrors.push('exception: ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
  if (m.method === 'Runtime.consoleAPICalled' && ['error', 'assert'].includes(m.params.type))
    consoleErrors.push('console.' + m.params.type + ': ' + m.params.args.map(a => a.value ?? a.description ?? '').join(' '));
  if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') consoleErrors.push('log: ' + m.params.entry.text);
  if (m.method === 'Network.requestWillBeSent') { const u = m.params.request.url;
    if (!u.startsWith('http://127.0.0.1') && !u.startsWith('blob:') && !u.startsWith('data:')) externalReqs.push(u); }
  if (m.method === 'Page.javascriptDialogOpening') { dialogCount++;
    S('Page.handleJavaScriptDialog', { accept: false }).catch(() => {}); }
});
await S('Page.enable'); await S('Runtime.enable'); await S('Log.enable'); await S('Network.enable');
try { await send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: '/tmp/po-overnight-downloads' }); } catch {}
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function ev(fn, arg) {
  const expr = `(${fn.toString()})(${arg === undefined ? '' : JSON.stringify(arg)})`;
  const r = await S('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error('eval: ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text) + ' :: ' + expr.slice(0, 160));
  return r.result.value;
}
async function load(width = 1280, height = 900, mobile = false) {
  await S('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
  await S('Page.navigate', { url: base });
  for (let i = 0; i < 60; i++) { await sleep(150);
    if (await ev(() => document.readyState === 'complete' && !!document.querySelector('#dashboard') && document.querySelectorAll('#modules .card').length === 10)) break; }
  await sleep(400);
}

let pass = 0, fail = 0; const failures = [];
function t(name, cond, detail = '') {
  if (cond) { pass++; console.log('PASS', name, detail ? '— ' + detail : ''); }
  else { fail++; failures.push(name + (detail ? ' — ' + detail : '')); console.log('FAIL', name, detail ? '— ' + detail : ''); }
}
const XSS = '<img src=x onerror="window.__xss=1">';

await load();
await ev(() => { localStorage.clear(); });
await load();
const lazyBefore = await ev(() => ({traps:document.querySelectorAll('#cases .card').length+document.querySelectorAll('#arenaExtra .card').length,btn:!!document.querySelector('#lazyLoad')}));
await ev(async () => { await window.PO_loadLazy(); });
await sleep(300);
await ev(() => { window.__blobs = []; const orig = URL.createObjectURL.bind(URL);
  URL.createObjectURL = b => { b.text().then(tx => window.__blobs.push(tx)); return orig(b); }; });

// ---- static / structure / a11y ----
const st = await ev(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const heads = $$('h1,h2,h3,h4,h5,h6').filter(h => h.offsetParent !== null || h.closest('details')).map(h => +h.tagName[1]);
  let headSkip = 0; for (let i = 1; i < heads.length; i++) if (heads[i] > heads[i-1] + 1) headSkip++;
  const ids = $$('[id]').map(e => e.id); const dupIds = ids.filter((v, i) => ids.indexOf(v) !== i);
  const unlabeled = $$('input,select,textarea').filter(e => e.type !== 'hidden' &&
    !e.closest('label') && !e.getAttribute('aria-label') && !e.getAttribute('aria-labelledby') &&
    !(e.id && document.querySelector(`label[for="${e.id}"]`))).map(e => e.id || e.type);
  const imgs = $$('img');
  return {
    dashboard: !!$('#dashboard'), journeys: $$('#dashboard .journey').length, bottomnav: !!$('.bottomnav'),
    crumbs: $$('.crumb').length, modules: $$('#modules .card').length,
    traps: $$('#cases .card').length + $$('#arenaExtra .card').length,
    quiz: $$('.fb-quiz fieldset').length, quizRadios: $$('.fb-quiz input[type=radio]').length,
    lessons: $$('[data-lesson]').length, genes: $$('#geneTable tbody tr').length, geneCards: $$('#parity .card').length,
    heads: heads.slice(0, 8), headSkip, dupIds: [...new Set(dupIds)], unlabeled,
    imgs: imgs.length, imgsAlt: imgs.filter(i => i.hasAttribute('alt')).length,
    lazy: imgs.filter(i => i.loading === 'lazy').length, dims: imgs.filter(i => i.width && i.height).length,
    defer: $$('script[src]').filter(s => s.defer).length, scripts: $$('script[src]').length,
    live: $$('[aria-live]').length, skip: $('.skip')?.getAttribute('href'),
    skipTarget: !!$('#top') && $('#top').getAttribute('tabindex') === '-1',
    provenance: /cBioPortal/.test(document.body.innerText) && /aggregate counts only/i.test(document.body.innerText),
    synthetic: /SYNTHETIC/.test(document.body.innerText), gated: /PAYMENTS NOT LIVE/.test(document.body.innerText),
    researchOnly: /No diagnosis/.test(document.body.innerText),
    pricing: /\$0/.test($('#pricing').innerText) && /\$10/.test($('#pricing').innerText) && /\$39/.test($('#pricing').innerText),
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    navH: Math.min(...$$('.nav nav a').map(a => a.getBoundingClientRect().height)),
    btnH: Math.min(...$$('.btn').filter(b => b.offsetParent).map(b => b.getBoundingClientRect().height)),
    summaryH: Math.min(...$$('summary').filter(b => b.offsetParent).map(b => b.getBoundingClientRect().height)),
    checkH: Math.min(...$$('.fa-check,.fb-opt').filter(b => b.offsetParent).map(b => b.getBoundingClientRect().height)),
    importFocusable: (() => { const i = $('#importLedger'); i.focus(); return document.activeElement === i; })(),
    focusOutline: (() => { const a = $('.skip'); a.focus(); const cs = getComputedStyle(a); return cs.outlineWidth + '/' + cs.outlineStyle; })(),
  };
});
t('initial load no console errors', consoleErrors.length === 0, consoleErrors.join(' | ').slice(0,300));
t('dashboard+journeys+crumbs', st.dashboard && st.journeys === 9 && st.crumbs >= 13, JSON.stringify(st.journeys) + '/' + st.crumbs);
t('counts modules10 traps100 quiz15 lessons25 genes10', st.modules === 10 && st.traps === 100 && st.quiz === 15 && st.quizRadios === 45 && st.lessons === 25 && st.genes === 10, JSON.stringify(st));
t('heading order no skips', st.headSkip === 0, st.heads.join(','));
t('no duplicate ids', st.dupIds.length === 0, st.dupIds.join(','));
t('all form controls labelled', st.unlabeled.length === 0, st.unlabeled.join(','));
t('images alt+lazy+dims', st.imgsAlt === st.imgs && st.lazy >= 5 && st.dims === st.imgs, `${st.imgs} imgs lazy=${st.lazy} dims=${st.dims}`);
t('initial scripts defer (lazy excluded)', st.defer===10 && st.scripts===174, st.defer+'/'+st.scripts);
t('aria-live regions + skip link target', st.live >= 15 && st.skip === '#top' && st.skipTarget, 'live=' + st.live);
t('provenance/synthetic/gated/research/pricing visible', st.provenance && st.synthetic && st.gated && st.researchOnly && st.pricing);
t('desktop overflow 0', st.overflow <= 0, String(st.overflow));
t('touch targets nav/btn/summary/check >=44', st.navH >= 44 && st.btnH >= 44 && st.summaryH >= 44 && st.checkH >= 44,
  `nav=${st.navH} btn=${st.btnH} summary=${st.summaryH} check=${st.checkH}`);
t('ledger import keyboard-focusable + focus outline', st.importFocusable && !/^0px/.test(st.focusOutline), st.focusOutline);

// contrast spot-checks (WCAG relative luminance)
function lum(hex) { const c = hex.replace('#','').match(/../g).map(h => parseInt(h,16)/255)
  .map(v => v <= 0.03928 ? v/12.92 : Math.pow((v+0.055)/1.055, 2.4)); return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2]; }
const ratio = (a,b) => { const [x,y] = [lum(a),lum(b)].sort((p,q)=>q-p); return (x+0.05)/(y+0.05); };
const pairs = [['text/navy','#eaf4f4','#06182e'],['muted/navy','#a9c4cf','#06182e'],['muted/card','#a9c4cf','#0d2c4d'],
  ['teal/navy','#37c8b4','#06182e'],['gold/navy','#f2c14e','#06182e'],['dark/gold','#231600','#f2c14e'],['bad/card','#ff8a7a','#0d2c4d'],['good/card','#5ee6a8','#0d2c4d']];
for (const [n,a,b] of pairs) t('contrast ' + n + ' >=4.5', ratio(a,b) >= 4.5, ratio(a,b).toFixed(2));

// dashboard nav
t('dashboard journey nav', await ev(() => { document.querySelector('#dashboard a[href="#audit"]').click(); return location.hash === '#audit'; }));
// atlas
const atlas = await ev(() => {
  const m = document.querySelector('#metric'); m.value = 'amplificationPct'; m.dispatchEvent(new Event('change', { bubbles: true }));
  const chartLabel = document.querySelector('#chart').getAttribute('aria-label');
  const g = document.querySelector('#explorerGene'); g.value = 'TP53'; g.dispatchEvent(new Event('change', { bubbles: true }));
  const rows = document.querySelectorAll('#explorer .bar-row').length;
  const q = document.querySelector('#atlasQ'); q.value = 'glioblastoma'; q.dispatchEvent(new Event('input', { bubbles: true }));
  const out = document.querySelector('#atlasOut').innerText;
  q.value = 'MTAP'; q.dispatchEvent(new Event('input', { bubbles: true }));
  const visible = [...document.querySelectorAll('#geneTable tbody tr')].filter(tr => tr.style.display !== 'none').length;
  const a = document.querySelector('#cmpA'), b = document.querySelector('#cmpB');
  a.value = 'MTAP'; b.value = 'TP53'; a.dispatchEvent(new Event('input', { bubbles: true }));
  return { chartLabel, rows, out, visible, cmp: document.querySelector('#atlasOut').innerText.includes('TP53') };
});
t('atlas metric/explorer/search/compare', /Amplification/.test(atlas.chartLabel) && atlas.rows > 0 && /Cancers:/.test(atlas.out) && atlas.visible === 1 && atlas.cmp, JSON.stringify(atlas).slice(0,200));
// hypothesis empty + example
const hyp = await ev(() => {
  document.querySelector('#fHypothesis').value = '';
  document.querySelector('#auditForm').requestSubmit();
  const err = document.querySelector('#auditResult').innerText, focused = document.activeElement.id;
  document.querySelector('#loadExample').click();
  document.querySelector('#auditForm').requestSubmit();
  const res = document.querySelector('#auditResult').innerText;
  document.querySelector('#saveLedger')?.click();
  return { err, focused, res: res.slice(0, 300), saved: document.querySelector('#cardMsg')?.innerText };
});
t('hypothesis empty error+focus', /Add a hypothesis/.test(hyp.err) && hyp.focused === 'fHypothesis', hyp.err.slice(0,80));
t('hypothesis example score+evidence+save', /\/100/.test(hyp.res) && /MTAP: mutation/.test(hyp.res) && /Saved to ledger/.test(hyp.saved || ''), hyp.res.slice(0,160));
// paper invalid + valid + XSS
const paper = await ev((xss) => {
  const set = (id,v) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event('input',{bubbles:true})); };
  set('pa-title','Some paper title'); set('pa-source','not-a-doi'); set('pa-text','word '.repeat(30));
  document.getElementById('pa-run').click();
  const invalid = document.getElementById('pa-msg').innerText, focused = document.activeElement.id;
  document.getElementById('pa-example').click(); document.getElementById('pa-run').click();
  const valid = document.getElementById('pa-out').innerText;
  set('pa-title', xss); set('pa-source','10.1000/xyz123');
  set('pa-text', 'We show ' + xss + ' reduced growth in 120 patients with controls and placebo. Hazard ratio 0.6, 95% CI 0.4 to 0.9, p = 0.01. However limitations remain and replication is needed in an independent cohort for validation.');
  document.getElementById('pa-run').click();
  return { invalid, focused, valid: valid.slice(0,200), xss: window.__xss || 0,
    injected: document.querySelectorAll('#pa-out img').length };
}, XSS);
t('paper invalid DOI error+focus', /DOI/.test(paper.invalid) && paper.focused === 'pa-source', paper.invalid.slice(0,100));
t('paper valid example scored', /\/100/.test(paper.valid) && /AUDIT READINESS/.test(paper.valid), paper.valid.slice(0,120));
t('paper XSS escaped', !paper.xss && paper.injected === 0);
// benchmark all traps
const bench = await ev(() => {
  document.querySelectorAll('[data-reveal],[data-r2],[data-r3],[data-r4],[data-r5]').forEach(b => b.click());
  const verdicts = [...document.querySelectorAll('.verdict')];
  const quality = verdicts.map(v => v.innerText);
  document.querySelector('[data-mark="0:1"]').click();
  document.querySelector('[data-m2="0:0"]').click(); document.querySelector('[data-m3="0:1"]').click(); document.querySelector('[data-m4="0:1"]').click(); document.querySelector('[data-m5="0:1"]').click();
  return { n: verdicts.length, shown: verdicts.filter(v => !v.hidden).length,
    minLen: Math.min(...quality.map(q => q.length)), falsify: quality.filter(q => /Falsify it/.test(q)).length,
    score: document.querySelector('#benchScore').innerText, score2: document.querySelector('#arena2Score').innerText, score3: document.querySelector('#r3Score').innerText, score4: document.querySelector('#r4Score').innerText, score5: document.querySelector('#r5Score').innerText,
    expanded: document.querySelector('[data-reveal="0"]').getAttribute('aria-expanded') };
});
t('benchmark 100 traps reveal+verdict+falsify+score', bench.n === 100 && bench.shown === 100 && bench.minLen > 80 && bench.falsify === 100 && /Round 5: 1\/1/.test(bench.score5) && /Round 4: 1\/1/.test(bench.score4) && /Round 3: 1\/1/.test(bench.score3) && /1\/1/.test(bench.score) && bench.expanded === 'true', JSON.stringify(bench));
// iteration 4 expansion
const exp4 = await ev(() => {
  const q = document.querySelector('#r3q'); q.value='blood'; q.dispatchEvent(new Event('input',{bubbles:true}));
  const shownBlood = [...document.querySelectorAll('[data-r3card]')].filter(c=>c.style.display!=='none').length;
  const count = document.querySelector('#r3Count').innerText;
  q.value='zzzz'; q.dispatchEvent(new Event('input',{bubbles:true}));
  const empty = !document.querySelector('#r3Empty').hidden;
  q.value=''; q.dispatchEvent(new Event('input',{bubbles:true}));
  document.querySelector('[data-ex="0"]').click();
  const loaded = { hyp: document.querySelector('#fHypothesis').value, genes: document.querySelector('#fGenes').value,
    msg: document.querySelector('#auditExMsg').innerText, examples: document.querySelectorAll('[data-ex]').length };
  document.querySelector('[data-sample="1"]').click();
  const sample = { title: document.querySelector('#pa-title').value, src: document.querySelector('#pa-source').value,
    text: document.querySelector('#pa-text').value.slice(0,60), samples: document.querySelectorAll('[data-sample]').length };
  document.getElementById('pa-run').click();
  const hypeScore = document.querySelector('#pa-out').innerText.slice(0,300);
  document.querySelector('[data-sample="0"]').click(); document.getElementById('pa-run').click();
  const strongScore = document.querySelector('#pa-out').innerText.slice(0,300);
  const num = s => { const m = s.match(/(\d+)\s*\/\s*100/); return m ? +m[1] : -1; };
  return { shownBlood, count, empty, loaded, sample, hype: num(hypeScore), strong: num(strongScore),
    ageing: document.querySelectorAll('#ageingExplainers .card').length,
    courseDepth: document.querySelectorAll('#courseDepth .card').length,
    moatRows: document.querySelectorAll('#moatVsData tbody tr').length,
    totalTraps: window.__PO_EXPAND && window.__PO_EXPAND.totalTraps };
});
t('r3 filter blood+empty+count', exp4.shownBlood >= 3 && /of 25/.test(exp4.count) && exp4.empty, JSON.stringify(exp4).slice(0,200));
t('audit examples 6 real-data load MTAP', exp4.loaded.examples === 6 && /978\/10712|9\.13/.test(exp4.loaded.hyp) && exp4.loaded.genes === 'MTAP' && /Loaded/.test(exp4.loaded.msg), exp4.loaded.hyp.slice(0,140));
t('paper samples 4 synthetic, strong>hype', exp4.sample.samples === 4 && /synthetic/.test(exp4.sample.src) && exp4.strong > exp4.hype && exp4.hype >= 0, `strong=${exp4.strong} hype=${exp4.hype}`);
t('ageing6 courseDepth5 moatRows8 expandTraps75', exp4.ageing === 6 && exp4.courseDepth === 5 && exp4.moatRows === 8 && exp4.totalTraps === 75, JSON.stringify(exp4).slice(0,160));

// loop 5: per-cancer, calibration, ageing provenance
const loop5 = await ev(() => {
  const pc = [...document.querySelectorAll('[data-pc]')];
  const pcText = document.querySelector('#perCancerExamples').innerText;
  document.querySelector('[data-pcload="0"]').click();
  const loaded = { hyp: document.querySelector('#fHypothesis').value, msg: document.querySelector('#pcMsg').innerText };
  const q = document.querySelector('#r4q'); q.value='blood'; q.dispatchEvent(new Event('input',{bubbles:true}));
  const r4blood = [...document.querySelectorAll('[data-r4card]')].filter(c=>c.style.display!=='none').length;
  q.value=''; q.dispatchEvent(new Event('input',{bubbles:true}));
  document.getElementById('calRun').click();
  const calEmpty = document.getElementById('calMsg').innerText;
  ['killed','weakened','survives','killed','weakened'].forEach((v,i)=>{ document.getElementById('calV'+i).value=v; document.getElementById('calC'+i).value=80; });
  document.getElementById('calRun').click();
  const calOut = document.getElementById('calOut').innerText;
  const provSlots = document.querySelectorAll('#ageingProvenance tbody tr').length;
  const provEmpty = (document.querySelector('#ageingProvenance').innerText.match(/EMPTY/g)||[]).length;
  document.getElementById('ageProvForm').requestSubmit();
  const provErr = document.getElementById('apMsg').innerText;
  const set=(id,v)=>{document.getElementById(id).value=v;};
  set('apName','Test ageing cohort'); set('apUrl','https://example.org/cohort'); set('apLicence','CC BY 4.0');
  set('apConsent','Research use consented'); set('apAssay','Methylation array'); set('apFalsify','Clock moves but function does not.');
  document.getElementById('ageProvForm').requestSubmit();
  const provMsg = document.getElementById('apMsg').innerText;
  return { pc: pc.length, pcText: pcText.slice(0,1200), loaded, r4blood, calEmpty, calOut: calOut.slice(0,200),
    provSlots, provEmpty, provErr, provMsg, loop5: window.__PO_LOOP5 };
});
t('loop5 per-cancer 6 cards real x/N + load', loop5.pc === 6 && /Highest:/.test(loop5.pcText) && /\d+\/\d+ = [\d.]+%/.test(loop5.pcText) && /Pooled:/.test(loop5.pcText) && /aggregate TCGA/.test(loop5.loaded.hyp) && /Loaded per-cancer/.test(loop5.loaded.msg), loop5.pcText.replace(/\n/g,' ').slice(0,180));
t('loop5 r4 filter + calibration blind gate + 5/5 Brier', loop5.r4blood >= 3 && /Complete calibration 1/.test(loop5.calEmpty) && /Agreement 5\/5/.test(loop5.calOut) && /Brier score 0\.040/.test(loop5.calOut), loop5.calOut.replace(/\n/g,' ').slice(0,160));
t('loop5 ageing provenance 4 EMPTY slots + validation + draft-not-loaded', loop5.provSlots === 4 && loop5.provEmpty >= 4 && /incomplete/.test(loop5.provErr) && /NOT loaded/.test(loop5.provMsg) && loop5.loop5.totalTraps === 75, loop5.provMsg.slice(0,140));

// loop 6: 100 traps, co-deletion bounds, calibration comparison
const loop6 = await ev(() => {
  const q = document.querySelector('#r5q'); q.value='leakage'; q.dispatchEvent(new Event('input',{bubbles:true}));
  const r5leak = [...document.querySelectorAll('[data-r5card]')].filter(c=>c.style.display!=='none').length;
  q.value='zzzz'; q.dispatchEvent(new Event('input',{bubbles:true}));
  const r5empty = !document.querySelector('#r5Empty').hidden;
  q.value=''; q.dispatchEvent(new Event('input',{bubbles:true}));
  const cd = document.querySelector('#coDeletionExplorer');
  const cdText = cd.innerText;
  const cdRows = cd.querySelectorAll('tbody tr').length;
  const cdFirst = cd.querySelector('tbody tr').innerText;
  document.querySelector('#cdB').value='MTAP';
  document.querySelector('#cdB').dispatchEvent(new Event('change',{bubbles:true}));
  const cdSame = document.querySelector('#cdMsg').innerText;
  document.querySelector('#cdB').value='CDKN2B';
  document.querySelector('#cdB').dispatchEvent(new Event('change',{bubbles:true}));
  const cdSwitched = document.querySelector('#cdMsg').innerText;
  // second calibration session (worse) -> comparison delta + gate logic
  ['survives','survives','killed','survives','survives'].forEach((v,i)=>{ document.getElementById('calV'+i).value=v; document.getElementById('calC'+i).value=90; });
  document.getElementById('calRun').click();
  document.querySelector('#ccRefresh').click();
  const ccText = document.querySelector('#calibrationCompare').innerText;
  const ccRows = document.querySelectorAll('#calibrationCompare tbody tr').length;
  return { r5leak, r5empty, cdRows, cdText: cdText.slice(0,4000), cdFirst, cdSame, cdSwitched,
    ccRows, ccText: ccText.slice(0,3000), loop6: window.__PO_LOOP6 };
});
t('loop6 r5 filter leakage+empty', loop6.r5leak >= 1 && loop6.r5empty, JSON.stringify(loop6.r5leak));
t('loop6 co-deletion bounds 32 cancers, joint not claimed', loop6.cdRows === 32 &&
  /Possible overlap from marginals alone: 0–978/.test(loop6.cdText) &&
  /joint co-deletion count is NOT/.test(loop6.cdText) && /ecological/.test(loop6.cdText) &&
  /two different genes/.test(loop6.cdSame) && /CDKN2B/.test(loop6.cdSwitched),
  JSON.stringify({rows:loop6.cdRows,pool:/Possible overlap/.test(loop6.cdText),joint:/joint co-deletion/.test(loop6.cdText),eco:/ecological/.test(loop6.cdText),same:loop6.cdSame,sw:loop6.cdSwitched,txt:loop6.cdText.slice(600,1100)}));
t('loop6 calibration comparison 2 sessions delta+gate', loop6.ccRows === 2 &&
  /Latest vs first/.test(loop6.ccText) && /not yet met/.test(loop6.ccText) &&
  /memorisation/.test(loop6.ccText) && loop6.loop6.totalTraps === 100,
  loop6.ccText.replace(/\n/g,' ').slice(0,200));
// loop 7: lazy split + fresh calibration unseen claims
const loop7 = await ev(async () => {
  const before = document.querySelectorAll('#freshCalibration fieldset').length;
  const ids1 = [...document.querySelectorAll('#freshCalibration legend')].map(e=>e.innerText);
  document.getElementById('freshRun').click();
  const gate = document.getElementById('freshMsg').innerText;
  for(let i=0;i<5;i++){document.getElementById('freshV'+i).value='killed';document.getElementById('freshC'+i).value=80;}
  document.getElementById('freshRun').click();
  const out1 = document.getElementById('freshOut').innerText;
  document.getElementById('freshNext').click();
  const ids2 = [...document.querySelectorAll('#freshCalibration legend')].map(e=>e.innerText);
  const hist = JSON.parse(localStorage.getItem('po_calibration')||'[]');
  return {before,ids1,ids2,gate,out1:out1.slice(0,300),hist:hist.length,lastIds:hist[hist.length-1]?.claimIds,loop7:window.__PO_LOOP7,lazy:window.__PO_LAZY.done};
});
t('loop7 lazy loaded + fresh calibration unseen/no-repeat', lazyBefore.btn && lazyBefore.traps===25 && loop7.before===5 && /Complete fresh claim 1/.test(loop7.gate) && /Agreement \d\/5/.test(loop7.out1) && /Brier score/.test(loop7.out1) && loop7.ids1.join()!==loop7.ids2.join() && loop7.lastIds?.length===5 && loop7.loop7.freshBank===15 && loop7.lazy, JSON.stringify(loop7).slice(0,260));
// simulator
const sim = await ev(() => {
  const before = document.querySelector('#simOut').innerText;
  const s = document.querySelector('#s_rogueFraction'); s.value = s.max; s.dispatchEvent(new Event('input', { bubbles: true }));
  const after = document.querySelector('#simOut').innerText;
  const h = document.querySelector('#s_hidden'); h.value = 0.9; h.dispatchEvent(new Event('input', { bubbles: true }));
  return { changed: before !== after, after: after.slice(0,200), residual: document.querySelector('#simOut').innerText };
});
t('simulator sliders recompute', sim.changed && /Detection probability/.test(sim.after) && /Residual/.test(sim.residual), sim.after.replace(/\n/g,' ').slice(0,140));
// experiment
const exp = await ev(() => {
  const set = (id,v) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event('input',{bubbles:true})); };
  set('ex-hypothesis',''); document.getElementById('ex-run').click();
  const empty = document.getElementById('ex-msg').innerText;
  set('ex-hypothesis','Closing the bridge kills deleted cells but spares intact cells.');
  set('ex-effect','10'); set('ex-sd','20'); set('ex-alpha','0.05'); set('ex-power','0.8');
  const calc = document.getElementById('ex-calc').innerText;
  document.getElementById('ex-run').click();
  const out = document.getElementById('ex-out').innerText;
  document.getElementById('ex-save')?.click();
  return { empty, calc: calc.slice(0,200), out: out.slice(0,200) };
});
await sleep(300);
t('experiment empty error + power n=63 (d=0.5) + protocol', /hypothesis/i.test(exp.empty) && /\b63\b/.test(exp.calc) && /PROTOCOL/.test(exp.out), exp.calc.replace(/\n/g,' ').slice(0,140));
// ledger CRUD + filtered-index regression
await ev((xss) => {
  const add = (title, body) => { document.querySelector('#ledTitle').value = title; document.querySelector('#ledBody').value = body;
    document.querySelector('#ledForm').requestSubmit(); };
  add('Alpha entry', 'first'); add('Beta ' + xss, 'second');
}, XSS);
let led = await ev(() => ({ mine: document.querySelector('#ledMine').innerText, xss: window.__xss || 0,
  injected: document.querySelectorAll('#ledMine img,#ledgerList img').length }));
t('ledger add + XSS escaped', /Alpha entry/.test(led.mine) && /Beta/.test(led.mine) && !led.xss && led.injected === 0);
// inline edit form (iteration 3): open/label/focus/live, validation, cancel, save
const editOpen = await ev(() => { const f = document.querySelector('#ledFilter'); f.value = 'Beta'; f.dispatchEvent(new Event('input',{bubbles:true}));
  document.querySelector('[data-led-edit]').click();
  const form = document.querySelector('[data-led-form]');
  return { form: !!form, title: document.querySelector('#ledEditTitle')?.value,
    label: document.querySelector('label[for="ledEditTitle"]')?.textContent,
    bodyLabel: document.querySelector('label[for="ledEditBody"]')?.textContent,
    focused: document.activeElement.id, live: document.querySelector('#ledLive')?.textContent,
    liveAttr: document.querySelector('#ledLive')?.getAttribute('aria-live'),
    buttons: form ? [...form.querySelectorAll('button')].map(b => b.textContent) : [] }; });
t('ledger inline edit opens labelled form + focus + aria-live',
  editOpen.form && /Beta/.test(editOpen.title) && editOpen.label === 'Title' && editOpen.bodyLabel === 'Body' &&
  editOpen.focused === 'ledEditTitle' && /Editing/.test(editOpen.live) && editOpen.liveAttr === 'polite' &&
  editOpen.buttons.join() === 'Save changes,Cancel', JSON.stringify(editOpen).slice(0,220));
const editInvalid = await ev(() => { document.querySelector('#ledEditTitle').value = '   ';
  document.querySelector('[data-led-form] button[type=submit]').click();
  return { err: document.querySelector('#ledFormError')?.textContent, role: document.querySelector('#ledFormError')?.getAttribute('role'),
    invalid: document.querySelector('#ledEditTitle').getAttribute('aria-invalid'),
    describedby: document.querySelector('#ledEditTitle').getAttribute('aria-describedby'),
    focused: document.activeElement.id, formStill: !!document.querySelector('[data-led-form]') }; });
t('ledger inline edit blank-title validation + error focus',
  /title/i.test(editInvalid.err) && editInvalid.role === 'alert' && editInvalid.invalid === 'true' &&
  editInvalid.describedby === 'ledFormError' && editInvalid.focused === 'ledEditTitle' && editInvalid.formStill,
  JSON.stringify(editInvalid));
const editCancel = await ev(() => { document.querySelector('#ledEditTitle').value = 'Should not save';
  document.querySelector('[data-led-cancel]').click();
  return { form: !!document.querySelector('[data-led-form]'), mine: document.querySelector('#ledMine').innerText,
    live: document.querySelector('#ledLive').textContent,
    focusBack: document.activeElement.hasAttribute('data-led-edit') }; });
t('ledger inline edit cancel discards + focus returns + aria-live',
  !editCancel.form && !/Should not save/.test(editCancel.mine) && /Beta/.test(editCancel.mine) &&
  /cancelled/i.test(editCancel.live) && editCancel.focusBack, editCancel.live);
await ev(() => { document.querySelector('[data-led-edit]').click();
  document.querySelector('#ledEditTitle').value = 'Beta edited';
  document.querySelector('#ledEditBody').value = 'edited body';
  document.querySelector('[data-led-form] button[type=submit]').click(); });
await sleep(300);
led = await ev(() => { const focusBack = document.activeElement.hasAttribute('data-led-edit');
  const live = document.querySelector('#ledLive').textContent;
  const f = document.querySelector('#ledFilter'); f.value=''; f.dispatchEvent(new Event('input',{bubbles:true}));
  return { mine: document.querySelector('#ledMine').innerText, list: document.querySelector('#ledgerList').innerText, focusBack, live }; });
t('ledger filtered inline edit hits right entry + list syncs (no reload) + focus returns',
  /Beta edited/.test(led.mine) && /Alpha entry/.test(led.mine) && /Beta edited/.test(led.list) && led.focusBack && /Saved changes/.test(led.live), led.mine.slice(0,160));
const corrCancel = await ev(() => { document.querySelectorAll('[data-led-correct]')[0].click();
  const opened = { label: document.querySelector('label[for="ledCorrectNote"]')?.textContent,
    focused: document.activeElement.id, live: document.querySelector('#ledLive').textContent,
    buttons: [...document.querySelectorAll('[data-led-form] button')].map(b => b.textContent) };
  document.querySelector('#ledCorrectNote').value = 'discarded correction';
  document.querySelector('#ledCorrectNote').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  return { ...opened, form: !!document.querySelector('[data-led-form]'),
    mine: document.querySelector('#ledMine').innerText, liveAfter: document.querySelector('#ledLive').textContent,
    focusBack: document.activeElement.hasAttribute('data-led-correct') }; });
t('ledger inline correction opens labelled + Escape-cancel discards + focus returns',
  /Correction note/.test(corrCancel.label) && corrCancel.focused === 'ledCorrectNote' && /correction/i.test(corrCancel.live) &&
  corrCancel.buttons.join() === 'Save correction,Cancel' && !corrCancel.form &&
  !/discarded correction/.test(corrCancel.mine) && /cancelled/i.test(corrCancel.liveAfter) && corrCancel.focusBack,
  JSON.stringify({ label: corrCancel.label, focused: corrCancel.focused, buttons: corrCancel.buttons, liveAfter: corrCancel.liveAfter }));
const corrInvalid = await ev(() => { document.querySelectorAll('[data-led-correct]')[0].click();
  document.querySelector('#ledCorrectNote').value = '   ';
  document.querySelector('[data-led-form] button[type=submit]').click();
  return { err: document.querySelector('#ledFormError')?.textContent,
    invalid: document.querySelector('#ledCorrectNote').getAttribute('aria-invalid'),
    focused: document.activeElement.id, formStill: !!document.querySelector('[data-led-form]') }; });
t('ledger inline correction blank-note validation + error focus',
  /correction note/i.test(corrInvalid.err) && corrInvalid.invalid === 'true' &&
  corrInvalid.focused === 'ledCorrectNote' && corrInvalid.formStill, JSON.stringify(corrInvalid));
await ev(() => { document.querySelector('#ledCorrectNote').value = 'correction note xyz';
  document.querySelector('[data-led-form] button[type=submit]').click(); });
await sleep(300);
led = await ev(() => ({ mine: document.querySelector('#ledMine').innerText,
  live: document.querySelector('#ledLive').textContent,
  focusBack: document.activeElement.hasAttribute('data-led-correct'),
  stored: JSON.parse(localStorage.getItem('po_ledger')).find(e => e.title === 'Beta edited') }));
t('ledger correction history + status + focus returns + data format kept',
  /correction note xyz/.test(led.mine) && /CORRECTED/.test(led.mine) && led.focusBack && /Correction saved/.test(led.live) &&
  led.stored?.status === 'CORRECTED' && led.stored.history.some(h => h.note === 'correction note xyz') &&
  led.stored.history.some(h => h.note === 'edited') && led.stored.body === 'edited body',
  JSON.stringify(led.stored).slice(0,200));
t('ledger edit/correction used no native prompt dialog', dialogCount === 0, 'dialogs=' + dialogCount);
let armed = ""; // two-step inline confirm
armed = await ev(() => { const f = document.querySelector('#ledFilter'); f.value='Alpha'; f.dispatchEvent(new Event('input',{bubbles:true}));
  const d=document.querySelector('[data-led-del]'); d.click(); const armed=d.textContent; d.click(); return armed; });
await sleep(900);
led = await ev(() => { const f = document.querySelector('#ledFilter'); f.value=''; f.dispatchEvent(new Event('input',{bubbles:true}));
  return { mine: document.querySelector('#ledMine').innerText }; });
t('ledger filtered delete (two-step confirm) removes only Alpha', /Confirm delete/.test(armed) && !/Alpha entry/.test(led.mine) && /Beta edited/.test(led.mine), armed + ' | ' + led.mine.slice(0,500));
// ledger import invalid / valid+XSS+seed dup / export
const imp = await ev(async (xss) => {
  const input = document.querySelector('#importLedger');
  const feed = async (text, name) => { const dt = new DataTransfer();
    dt.items.add(new File([text], name, { type: 'application/json' })); input.files = dt.files;
    input.dispatchEvent(new Event('change', { bubbles: true })); await new Promise(r => setTimeout(r, 250)); };
  const before = document.querySelector('#ledMine').innerText;
  await feed('{not json', 'bad.json');
  const badMsg = document.querySelector('#ledgerMsg').innerText;
  const afterBad = document.querySelector('#ledMine').innerText;
  await feed(JSON.stringify({ entries: [
    { title: 'Imported ' + xss, type: 'User audit', status: 'OPEN', score: xss, body: 'b ' + xss, createdAt: '2026-12-28' },
    { title: 'Imported ' + xss, type: 'User audit', status: 'OPEN', body: 'dup', createdAt: '2026-12-28' },
    { title: 'Missing-page audit signal: can rogue-only deletion be queried safely?', type: 'Research question', status: 'OPEN', body: 'seed', createdAt: '2026-12-27' },
  ]}), 'ok.json');
  const okMsg = document.querySelector('#ledgerMsg').innerText;
  window.__blobs.length = 0; document.querySelector('#exportLedger').click();
  await new Promise(r => setTimeout(r, 250));
  return { badMsg, unchanged: before === afterBad, okMsg, xss: window.__xss || 0,
    injected: document.querySelectorAll('#ledgerList img,#ledMine img').length,
    exported: window.__blobs[window.__blobs.length - 1] || '' };
}, XSS);
let exportedEntries = -1; try { exportedEntries = JSON.parse(imp.exported).entries.length; } catch {}
t('ledger import invalid keeps data + error', /Import failed/.test(imp.badMsg) && imp.unchanged, imp.badMsg);
t('ledger import valid dedupes seed/dup, XSS score sanitised, export parses',
  /Imported 1 entries/.test(imp.okMsg) && !imp.xss && imp.injected === 0 && exportedEntries === 5, imp.okMsg + ' exported=' + exportedEntries);
// ageing
const age = await ev(() => {
  const s = document.querySelector('#fb-age-senescence'); s.value = 100; s.dispatchEvent(new Event('input',{bubbles:true}));
  document.querySelector('#fb-age-calc').click();
  return { score: document.querySelector('#fb-age-score').innerText, status: document.querySelector('#fb-age-status').innerText };
});
t('ageing slider+index+status', age.score === '62.5' && /synthetic/.test(age.status), JSON.stringify(age));
// expert empty + builder + save/restore template
const expert = await ev(() => {
  const set = (id,v) => { document.getElementById(id).value = v; };
  set('fb-ex-topic',''); set('fb-ex-question',''); set('fb-ex-expertise','');
  document.getElementById('fb-ex-form').requestSubmit();
  const empty = document.getElementById('fb-ex-status').innerText + '|' + document.getElementById('fb-ex-topic-err').innerText;
  set('fb-ex-topic','Missing-page audit'); set('fb-ex-question','Can MTAP deletion be queried safely against matched normal cells?');
  set('fb-ex-expertise','ctDNA, assay'); set('fb-ex-rexp','ctDNA, assay validation'); set('fb-ex-rtopic','Missing-page');
  set('fb-ex-rname','Template A');
  document.getElementById('fb-ex-form').requestSubmit();
  const preview = document.getElementById('fb-ex-result').innerText;
  document.getElementById('fb-ex-save').click();
  return { empty, preview: preview.slice(0,220) };
});
await sleep(300);
t('expert empty errors + matching preview', /fix/.test(expert.empty) && /Matching preview/.test(expert.preview) && /not a real expert/.test(expert.preview), expert.preview.replace(/\n/g,' ').slice(0,140));
await load(); // reload: draft (incl template) must restore; blobs hook re-install
await ev(async () => { await window.PO_loadLazy(); }); await sleep(200);
await ev(() => { window.__blobs = []; const orig = URL.createObjectURL.bind(URL);
  URL.createObjectURL = b => { b.text().then(tx => window.__blobs.push(tx)); return orig(b); }; });
const restored = await ev(() => ({ topic: document.getElementById('fb-ex-topic').value, rexp: document.getElementById('fb-ex-rexp').value,
  rname: document.getElementById('fb-ex-rname').value }));
t('expert draft+template restored after reload', /Missing-page/.test(restored.topic) && /ctDNA/.test(restored.rexp) && restored.rname === 'Template A', JSON.stringify(restored));
// course quiz/progress/certificate
const course = await ev(async (xss) => {
  const box = document.querySelector('[data-lesson="1"]'); if (!box.checked) box.click();
  const names = [...new Set([...document.querySelectorAll('.fb-quiz input[type=radio]')].map(r => r.name))];
  names.forEach(n => document.querySelector(`input[name="${n}"]`).click());
  const feedback = [...document.querySelectorAll('.fb-feedback')].map(f => f.textContent);
  const pct = document.querySelector('#fb-co-pct').innerText;
  const status = document.querySelector('#fb-co-status').innerText;
  document.getElementById('fb-co-name').value = '';
  document.getElementById('fb-co-cert-html').click();
  const certErr = document.getElementById('fb-co-name-err').innerText;
  document.getElementById('fb-co-name').value = xss;
  window.__blobs.length = 0; document.getElementById('fb-co-cert-html').click();
  await new Promise(r => setTimeout(r, 250));
  return { names: names.length, feedbackMin: Math.min(...feedback.map(f => f.length)), feedbackLens: feedback.map(f => f.length),
    feedbackAll: feedback.every(f => /Correct|Not quite/.test(f)), pct, status, certErr,
    cert: window.__blobs[window.__blobs.length - 1] || '', xss: window.__xss || 0 };
}, XSS);
t('course progress+15 quiz explanations+score status', course.names === 15 && course.feedbackAll && course.feedbackMin > 40 && /1\/25/.test(course.pct) && /Quiz so far/.test(course.status), course.pct + ' ' + course.status + ' lens=' + course.feedbackLens.join(','));
t('certificate empty-name error + XSS name escaped in HTML', /name/i.test(course.certErr) && course.cert.includes('&lt;img') && !course.cert.includes('<img src=x'), course.certErr);
// diagnostics PPV
const dg = await ev(() => {
  const set = (id,v) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event('input',{bubbles:true})); };
  set('dg-prev','1'); set('dg-sens','90'); set('dg-spec','95');
  const ppv1 = document.getElementById('dg-calc').innerText;
  set('dg-prev','0.1'); set('dg-sens','99'); set('dg-spec','99');
  const ppv2 = document.getElementById('dg-calc').innerText;
  set('dg-question',''); document.getElementById('dg-run').click();
  const empty = document.getElementById('dg-msg').innerText;
  set('dg-question','Could signal X distinguish deleted from intact research cells?');
  document.getElementById('dg-run').click();
  return { ppv1: ppv1.slice(0,160), ppv2: ppv2.slice(0,160), empty, out: document.getElementById('dg-out').innerText.slice(0,160) };
});
t('diagnostics PPV 15.4% @1% and 9.0% @0.1%, empty error, brief',
  /15\.4%/.test(dg.ppv1) && /9\.0%/.test(dg.ppv2) && /research question/i.test(dg.empty) && /RESEARCH BRIEF/.test(dg.out),
  (dg.ppv1 + ' || ' + dg.ppv2).replace(/\n/g,' ').slice(0,180));
// parity builders
const par = await ev(async (xss) => {
  const submit = id => document.getElementById(id).requestSubmit();
  document.getElementById('litQ').value = ''; submit('litForm');
  const emptyLit = document.getElementById('parityMsg').innerText;
  document.getElementById('litQ').value = 'MTAP "><script>alert(1)</script>'; submit('litForm');
  const links = [...document.querySelectorAll('#litLinks a')].map(a => a.href);
  document.getElementById('bibIn').value = ''; submit('bibForm');
  const emptyBib = document.getElementById('parityMsg').innerText;
  document.getElementById('bibIn').value = '@article{k, title={' + xss + '}, year={2024}}'; submit('bibForm');
  document.getElementById('bibIn').value = '=cmd|calc'; submit('bibForm');
  document.getElementById('watchIn').value = 'MTAP'; submit('watchForm');
  document.getElementById('invIn').value = 'Cell line A'; submit('invForm');
  window.__blobs.length = 0; document.getElementById('exportTable').click();
  await new Promise(r => setTimeout(r, 250));
  const csv = window.__blobs[window.__blobs.length - 1] || '';
  document.querySelector('[data-wdel]').click();
  return { emptyLit, emptyBib, links, lib: document.getElementById('libraryList').innerText.slice(0,200),
    csv, xss: window.__xss || 0, injected: document.querySelectorAll('#parity img,#parity script').length,
    watchAfter: document.getElementById('watchList').innerText };
}, XSS);
await sleep(200);
t('parity empty msgs + encoded search links + bib/watch/inv + delete',
  /search query/.test(par.emptyLit) && /DOI or BibTeX/.test(par.emptyBib) && par.links.length === 4 &&
  par.links.every(u => u.startsWith('https://') && !u.includes('<script>')) && /Nothing watched/.test(par.watchAfter), par.links[0]);
t('parity XSS escaped + CSV formula-injection guard', !par.xss && par.injected === 0 && par.csv.includes("'=cmd"), par.csv.slice(0,160));
// moat
const moat = await ev(async (xss) => {
  const set = (id,v) => { document.getElementById(id).value = v; };
  set('predHyp','   '); set('predOut','x'); set('predFals','y');
  document.getElementById('predForm').requestSubmit();
  await new Promise(r => setTimeout(r, 150));
  const empty = document.getElementById('predMsg').innerText;
  const before = +document.getElementById('moatPoints').innerText;
  set('predHyp','MTAP bridge ' + xss); set('predOut','Deleted die, restored survive'); set('predFals','Restored die equally');
  document.getElementById('predForm').requestSubmit();
  await new Promise(r => setTimeout(r, 400));
  const after = +document.getElementById('moatPoints').innerText;
  const list = document.getElementById('predList').innerText;
  document.querySelector('[data-verdict$=":SUPPORTED"]')?.click();
  window.__blobs.length = 0; document.getElementById('exportMoat').click();
  await new Promise(r => setTimeout(r, 250));
  return { empty, before, after, list: list.slice(0,220), verdict: document.getElementById('predList').innerText.slice(0,120),
    exported: window.__blobs[window.__blobs.length - 1] || '', xss: window.__xss || 0,
    injected: document.querySelectorAll('#mod-moat img').length };
}, XSS);
t('moat spaces-only error + register+fingerprint+points update live + verdict + export',
  /spaces alone/.test(moat.empty) && moat.after === moat.before + 25 && /fingerprint/.test(moat.list) &&
  /SUPPORTED/.test(moat.verdict) && moat.exported.includes('predictions'), `${moat.before}->${moat.after} ${moat.list.replace(/\n/g,' ').slice(0,120)}`);
t('moat XSS escaped', !moat.xss && moat.injected === 0);
// monetisation
const mon = await ev(async (xss) => {
  const form = document.querySelector('[data-builder]');
  form.querySelector('textarea').value = '   '; form.requestSubmit();
  await new Promise(r => setTimeout(r, 150));
  const empty = document.getElementById('reqMsg').innerText;
  form.querySelector('textarea').value = 'Audit please ' + xss; form.requestSubmit();
  await new Promise(r => setTimeout(r, 250));
  const saved = document.getElementById('reqMsg').innerText, list = document.getElementById('reqList').innerText;
  const set = (id,v) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event('input',{bubbles:true})); };
  set('mrPrice','-5'); const badCalc = document.getElementById('mrOut').innerText;
  set('mrPrice','120'); set('mrTake','20'); set('mrVol','20');
  const calc = document.getElementById('mrOut').innerText;
  window.__blobs.length = 0; document.getElementById('exportReqs').click();
  await new Promise(r => setTimeout(r, 250));
  return { empty, saved, list: list.slice(0,160), badCalc, calc,
    exported: window.__blobs[window.__blobs.length - 1] || '', xss: window.__xss || 0,
    injected: document.querySelectorAll('#mod-monetisation img').length };
}, XSS);
t('monetisation spaces error + save-not-sent + calc valid/invalid + export',
  /spaces alone/.test(mon.empty) && /not sent/.test(mon.saved) && /Enter price/.test(mon.badCalc) &&
  /\$96/.test(mon.calc) && /\$480/.test(mon.calc) && mon.exported.includes('private-audit'), mon.calc);
t('monetisation XSS escaped', !mon.xss && mon.injected === 0);
// module search
const ms = await ev(() => {
  const q = document.querySelector('#moduleSearch');
  const run = v => { q.value = v; q.dispatchEvent(new Event('input',{bubbles:true}));
    return { msg: document.querySelector('#moduleSearchMsg').innerText,
      visible: [...document.querySelectorAll('#modules .card')].filter(c => c.style.display !== 'none').length }; };
  return { paper: run('paper'), none: run('zzzzqq'), clear: run('') };
});
t('module search filter/empty-state/clear', ms.paper.visible >= 1 && /match/.test(ms.paper.msg) &&
  ms.none.visible === 0 && /No modules match/.test(ms.none.msg) && ms.clear.visible === 10, JSON.stringify(ms));

// loop8 readiness + review queue + pack verifier
const l8 = await ev(async () => {
  localStorage.setItem('po_bench', JSON.stringify({0:0,1:1}));
  await window.PO_loadLazy(); await new Promise(r=>setTimeout(r,200));
  document.getElementById('readyRefresh')?.click();
  const score = document.getElementById('readyScore')?.innerText;
  const queue = document.getElementById('reviewQueue')?.innerText.slice(0,160);
  document.querySelector('[data-review]')?.click();
  await new Promise(r=>setTimeout(r,100));
  const afterReview = document.getElementById('queueMsg')?.innerText;
  document.getElementById('packInput').value = JSON.stringify({entries:[{title:'A',createdAt:'2026-12-28',falsification:'x',history:[{note:'c'}]},{title:'A',createdAt:'2026-12-28'}]});
  document.getElementById('packRun').click();
  const pack = document.getElementById('packOut').innerText;
  document.getElementById('packInput').value = '{bad'; document.getElementById('packRun').click();
  const bad = document.getElementById('packOut').innerText;
  window.__blobs.length=0; document.getElementById('readyExport').click();
  await new Promise(r=>setTimeout(r,250));
  return {score, queue, afterReview, pack, bad, exported: window.__blobs[window.__blobs.length-1]||''};
});
t('loop8 readiness packet + spaced review + pack verifier',
  /\/100/.test(l8.score||'') && /missed traps/.test(l8.queue||'') && /next due/.test(l8.afterReview||'') &&
  /completeness/.test(l8.pack) && /duplicate titles: 1/.test(l8.pack) && /Invalid JSON/.test(l8.bad) &&
  l8.exported.includes('contributor-readiness'), JSON.stringify(l8).slice(0,260));


// loop9 claim drift + pre-mortem + weekly pack
const l9 = await ev(async () => {
  await window.PO_loadLazy(); await new Promise(r=>setTimeout(r,200));
  document.getElementById('driftOld').value='In 40 mice, treatment may reduce tumour growth by 20%.';
  document.getElementById('driftNew').value='Treatment cures cancer in patients, reducing tumours by 80% and improving survival.';
  document.getElementById('driftRun').click();
  const drift=document.getElementById('driftOut').innerText;
  document.getElementById('pmHyp').value='MTAP-deleted rogue cells die when salvage bridge closes.';
  document.querySelector('[data-pm="escape"]').checked=true;
  document.querySelector('[data-pm="delivery"]').checked=true;
  document.getElementById('pmRun').click();
  const pm=document.getElementById('pmOut').innerText;
  const weekly=document.getElementById('weeklyPack')?.innerText.slice(0,300);
  window.__blobs.length=0; document.getElementById('weeklyExport').click();
  await new Promise(r=>setTimeout(r,250));
  return {drift,pm,weekly,exported:window.__blobs[window.__blobs.length-1]||''};
});
t('loop9 claim-drift + pre-mortem + weekly question pack',
  /Strengthened language/.test(l9.drift) && /Numbers changed/.test(l9.drift) && /Population words/.test(l9.drift) &&
  /Killing-test plan \(2\)/.test(l9.pm) && /Weekly question pack/.test(l9.weekly||'') &&
  l9.exported.includes('weekly-question-pack'), JSON.stringify(l9).slice(0,300));

// loop10 wilson + red-team + due queue
const l10 = await ev(async () => {
  await window.PO_loadLazy(); await new Promise(r=>setTimeout(r,200));
  document.getElementById('wilsonX').value='978'; document.getElementById('wilsonN').value='10712';
  document.getElementById('wilsonRun').click();
  const wilson=document.getElementById('wilsonOut').innerText;
  document.getElementById('wilsonX').value='0'; document.getElementById('wilsonN').value='100';
  document.getElementById('wilsonRun').click();
  const zero=document.getElementById('wilsonOut').innerText;
  document.getElementById('wilsonX').value='5'; document.getElementById('wilsonN').value='4';
  document.getElementById('wilsonRun').click();
  const bad=document.getElementById('wilsonOut').innerText;
  document.getElementById('rtHyp').value='Closing salvage bridge kills MTAP-deleted rogue cells only.';
  document.querySelector('[data-rt="contrast"]').checked=true;
  document.querySelector('[data-rt="ledger"]').checked=true;
  document.getElementById('rtRun').click();
  const rt=document.getElementById('rtOut').innerText;
  const past=new Date(Date.now()-86400000*3).toISOString().slice(0,10);
  const soon=new Date(Date.now()+86400000*5).toISOString().slice(0,10);
  localStorage.setItem('po_predictions', JSON.stringify([
    {hypothesis:'Overdue claim',falsification:'x',resolveBy:past,verdict:'OPEN'},
    {hypothesis:'Soon claim',falsification:'y',resolveBy:soon,verdict:'OPEN'},
    {hypothesis:'Done claim',falsification:'z',resolveBy:past,verdict:'SUPPORTED'}]));
  document.getElementById('dueRefresh').click();
  const due=document.getElementById('dueQueue').innerText;
  window.__blobs.length=0; document.getElementById('dueExport').click();
  await new Promise(r=>setTimeout(r,250));
  return {wilson,zero,bad,rt,due:due.slice(0,320),exported:window.__blobs[window.__blobs.length-1]||''};
});
t('loop10 wilson interval + red-team + prediction due queue',
  /9\.13%/.test(l10.wilson) && /8\.60%/.test(l10.wilson) && /9\.69%/.test(l10.wilson) &&
  /Zero events does not prove zero risk/.test(l10.zero) && /whole numbers/.test(l10.bad) &&
  /Red-team questions \(2\)/.test(l10.rt) && /paired tumour\/normal/.test(l10.rt) &&
  /2 open/.test(l10.due) && /1 overdue/.test(l10.due) && /OVERDUE by 3d/.test(l10.due) &&
  l10.exported.includes('prediction-resolution-checklist'), JSON.stringify(l10).slice(0,340));

// loop11 multiplicity + causal roles + freshness queue
const l11 = await ev(async () => {
  await window.PO_loadLazy(); await new Promise(r=>setTimeout(r,200));
  document.getElementById('multM').value='20'; document.getElementById('multAlpha').value='0.05';
  document.getElementById('multRun').click();
  const mult=document.getElementById('multOut').innerText;
  document.getElementById('multM').value='0'; document.getElementById('multRun').click();
  const multBad=document.getElementById('multOut').innerText;
  document.getElementById('crQuestion').value='Does closing the bridge cause rogue death?';
  document.querySelector('[data-cr="confounder"]').checked=true;
  document.querySelector('[data-cr="collider"]').checked=true;
  document.getElementById('crRun').click();
  const causal=document.getElementById('crOut').innerText;
  const old=new Date(Date.now()-86400000*200).toISOString();
  const mid=new Date(Date.now()-86400000*100).toISOString();
  localStorage.setItem('po_ledger', JSON.stringify([
    {id:'f1',title:'<img src=x onerror="window.__xss=1">Stale claim',status:'OPEN',createdAt:old,history:[]},
    {id:'f2',title:'Ageing claim',status:'OPEN',createdAt:mid,history:[]},
    {id:'f3',title:'Undated claim',status:'OPEN',history:[]}]));
  document.getElementById('freshQRefresh').click();
  const fresh=document.getElementById('freshnessQueue').innerText;
  window.__blobs.length=0; document.getElementById('freshQExport').click();
  await new Promise(r=>setTimeout(r,250));
  return {mult,multBad,causal,fresh:fresh.slice(0,360),xss:window.__xss||0,exported:window.__blobs[window.__blobs.length-1]||''};
});
t('loop11 multiplicity + causal roles + freshness queue',
  /64\.2%/.test(l11.mult) && /expected false positives/.test(l11.mult) && /Bonferroni per-test alpha 0\.00250/.test(l11.mult) &&
  /whole m/.test(l11.multBad) && /ADJUST/.test(l11.causal) && /DO NOT condition on a collider/.test(l11.causal) &&
  /1 stale/.test(l11.fresh) && /1 ageing/.test(l11.fresh) && /1 without a date/.test(l11.fresh) && l11.xss===0 &&
  l11.exported.includes('evidence-freshness-queue'), JSON.stringify(l11).slice(0,340));


// loop12 replication + negative controls + tipping-point
const l12 = await ev(async () => {
  await window.PO_loadLazy(); await new Promise(r=>setTimeout(r,200));
  document.getElementById('rep12D').value='0.5'; document.getElementById('rep12Shrink').value='50';
  document.getElementById('rep12Run').click();
  const rep=document.getElementById('rep12Out').innerText;
  document.getElementById('rep12D').value='0'; document.getElementById('rep12Run').click();
  const repBad=document.getElementById('rep12Out').innerText;
  document.getElementById('nc12Q').value='<img src=x onerror="window.__xss=1">Signal kills only rogue cells';
  document.querySelector('[data-nc12="wrongsignal"]').checked=true;
  document.querySelector('[data-nc12="restored"]').checked=true;
  document.querySelector('[data-nc12="goodalone"]').checked=true;
  document.getElementById('nc12Run').click();
  const nc=document.getElementById('nc12Out').innerText;
  document.getElementById('tip12X').value='9'; document.getElementById('tip12N').value='100';
  document.getElementById('tip12M').value='20'; document.getElementById('tip12Thr').value='10';
  document.getElementById('tip12Run').click();
  const tip=document.getElementById('tip12Out').innerText;
  document.getElementById('tip12X').value='101'; document.getElementById('tip12Run').click();
  const tipBad=document.getElementById('tip12Out').innerText;
  window.__blobs.length=0; document.getElementById('tip12X').value='9'; document.getElementById('tip12Run').click();
  document.getElementById('tip12Export').click(); await new Promise(r=>setTimeout(r,250));
  return {rep,repBad,nc,tip,tipBad,xss:window.__xss||0,exported:window.__blobs[window.__blobs.length-1]||''};
});
t('loop12 replication + negative controls + tipping-point',
  /252 per group for 80% power/.test(l12.rep) && /337 per group for 90% power/.test(l12.rep) && /only 63 per group/.test(l12.rep) &&
  /observed d between/.test(l12.repBad) && /WRONG-SIGNAL must stay null/.test(l12.nc) && /PAGE-RESTORED must be rescued/.test(l12.nc) &&
  /GOOD-CELLS-ALONE must stay unharmed/.test(l12.nc) && /between 7\.5% and 24\.2%/.test(l12.tip) &&
  /Tipping count: 3 of 20/.test(l12.tip) && /whole numbers/.test(l12.tipBad) && l12.xss===0 &&
  l12.exported.includes('missingness-tipping-point'), JSON.stringify(l12).slice(0,380));

// loop13 E-value + fragility + net benefit
const l13 = await ev(async () => {
  await window.PO_loadLazy(); await new Promise(r=>setTimeout(r,200));
  document.getElementById('ev13RR').value='2'; document.getElementById('ev13CI').value='1.5';
  document.getElementById('ev13Run').click();
  const evv=document.getElementById('ev13Out').innerText;
  document.getElementById('ev13RR').value='0'; document.getElementById('ev13Run').click();
  const evBad=document.getElementById('ev13Out').innerText;
  document.getElementById('fr13Run').click();
  const fr=document.getElementById('fr13Out').innerText;
  document.getElementById('fr13A').value='101'; document.getElementById('fr13Run').click();
  const frBad=document.getElementById('fr13Out').innerText;
  document.getElementById('nb13Run').click();
  const nb=document.getElementById('nb13Out').innerText;
  document.getElementById('nb13TP').value='2000'; document.getElementById('nb13Run').click();
  const nbBad=document.getElementById('nb13Out').innerText;
  window.__blobs.length=0; document.getElementById('nb13TP').value='80'; document.getElementById('nb13Run').click();
  document.getElementById('nb13Export').click(); await new Promise(r=>setTimeout(r,250));
  return {evv,evBad,fr,frBad,nb,nbBad,xss:window.__xss||0,exported:window.__blobs[window.__blobs.length-1]||''};
});
t('loop13 E-value + fragility + net benefit',
  /E-value 3\.41/.test(l13.evv) && /CI limit is 2\.37/.test(l13.evv) && /risk ratio above 0/.test(l13.evBad) &&
  /Fragility index 5/.test(l13.fr) && /Fragility quotient 0\.025/.test(l13.fr) && /whole numbers/.test(l13.frBad) &&
  /Net benefit 0\.070/.test(l13.nb) && /treat-all 0\.000/.test(l13.nb) && /beats both/.test(l13.nb) &&
  /TP\+FP/.test(l13.nbBad) && l13.xss===0 && l13.exported.includes('net-benefit-check'),
  JSON.stringify(l13).slice(0,380));

// loop14 Bayes + cluster + heterogeneity
const l14 = await ev(async () => {
  await window.PO_loadLazy(); await new Promise(r=>setTimeout(r,200));
  document.getElementById('by14Run').click();
  const by=document.getElementById('by14Out').innerText;
  document.getElementById('by14Prior').value='0'; document.getElementById('by14Run').click();
  const byBad=document.getElementById('by14Out').innerText;
  document.getElementById('cl14Run').click();
  const cl=document.getElementById('cl14Out').innerText;
  document.getElementById('cl14ICC').value='1'; document.getElementById('cl14Run').click();
  const clBad=document.getElementById('cl14Out').innerText;
  document.getElementById('he14Run').click();
  const he=document.getElementById('he14Out').innerText;
  document.getElementById('he14Data').value='0.2,0'; document.getElementById('he14Run').click();
  const heBad=document.getElementById('he14Out').innerText;
  window.__blobs.length=0; document.getElementById('he14Data').value='0.2,0.1\n0.8,0.1';
  document.getElementById('he14Run').click(); document.getElementById('he14Export').click();
  await new Promise(r=>setTimeout(r,250));
  return {by,byBad,cl,clBad,he,heBad,xss:window.__xss||0,exported:window.__blobs[window.__blobs.length-1]||''};
});
t('loop14 Bayes + cluster + heterogeneity',
  /posterior 50\.0%/.test(l14.by) && /needs LR 81\.0/.test(l14.by) && /prior between/.test(l14.byBad) &&
  /Design effect 1\.95/.test(l14.cl) && /63 -> 123/.test(l14.cl) && /7 clusters per group/.test(l14.cl) &&
  /ICC from 0/.test(l14.clBad) && /pooled 0\.500/.test(l14.he) && /Q=18\.00/.test(l14.he) &&
  /I-squared 94\.4%/.test(l14.he) && /High heterogeneity/.test(l14.he) && /SE above 0/.test(l14.heBad) &&
  l14.xss===0 && l14.exported.includes('heterogeneity-check'),
  JSON.stringify(l14).slice(0,380));

// loop15 absolute risk + non-inferiority + regression to mean
const l15 = await ev(async () => {
  await window.PO_loadLazy(); await new Promise(r=>setTimeout(r,200));
  document.getElementById('ar15Run').click();
  const ar=document.getElementById('ar15Out').innerText;
  document.getElementById('ar15Base').value='90'; document.getElementById('ar15RR').value='2'; document.getElementById('ar15Run').click();
  const arBad=document.getElementById('ar15Out').innerText;
  document.getElementById('ni15Run').click();
  const ni=document.getElementById('ni15Out').innerText;
  document.getElementById('ni15Low').value='-6'; document.getElementById('ni15Run').click();
  const niInc=document.getElementById('ni15Out').innerText;
  document.getElementById('ni15Margin').value='0'; document.getElementById('ni15Run').click();
  const niBad=document.getElementById('ni15Out').innerText;
  document.getElementById('rt15Run').click();
  const rt=document.getElementById('rt15Out').innerText;
  document.getElementById('rt15Rel').value='1.5'; document.getElementById('rt15Run').click();
  const rtBad=document.getElementById('rt15Out').innerText;
  window.__blobs.length=0; document.getElementById('rt15Rel').value='0.6';
  document.getElementById('rt15Run').click(); document.getElementById('rt15Export').click();
  await new Promise(r=>setTimeout(r,250));
  return {ar,arBad,ni,niInc,niBad,rt,rtBad,xss:window.__xss||0,exported:window.__blobs[window.__blobs.length-1]||''};
});
t('loop15 absolute risk + non-inferiority + regression to mean',
  /treated 5\.00%/.test(l15.ar) && /5\.00 percentage points/.test(l15.ar) && /NNT 20/.test(l15.ar) &&
  /not above 100%/.test(l15.arBad) && /Non-inferiority met/.test(l15.ni) &&
  /Inconclusive/.test(l15.niInc) && /positive pre-specified margin/.test(l15.niBad) &&
  /Expected repeat[^:]*: 118\.0/.test(l15.rt) && /12\.0 units of free drift/.test(l15.rt) &&
  /reliability from 0 to 1/.test(l15.rtBad) && l15.xss===0 && l15.exported.includes('regression-to-mean-check'),
  JSON.stringify(l15).slice(0,380));

// loop16 Simpson + immortal time + calibration
const l16 = await ev(async () => {
  const exported=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(b)=>{exported.push(b);return orig(b);};
  document.getElementById('sp16Run').click();
  const sp=document.getElementById('sp16Out').innerText;
  document.getElementById('sp16A1s').value='999'; document.getElementById('sp16Run').click();
  const spBad=document.getElementById('sp16Out').innerText;
  document.getElementById('im16Run').click();
  const im=document.getElementById('im16Out').innerText;
  document.getElementById('ca16Run').click();
  const ca=document.getElementById('ca16Out').innerText;
  document.getElementById('sp16A1s').value='81'; document.getElementById('sp16Run').click(); document.getElementById('sp16Export').click(); document.getElementById('im16Export').click(); document.getElementById('ca16Export').click();
  await new Promise(r=>setTimeout(r,50));
  const texts=[]; for(const b of exported) texts.push(await b.text());
  URL.createObjectURL=orig;
  return {sp,spBad,im,ca,exported:texts.join(' ')};
});
t('loop16 Simpson + immortal time + calibration',
  /Stratum 1: A 93\.1% vs B 86\.7%/.test(l16.sp) && /Pooled: A 78\.0% vs B 82\.6%/.test(l16.sp) && /SIMPSON REVERSAL/.test(l16.sp) &&
  /successes at most totals/.test(l16.spBad) &&
  /Naive rate 5\.00 per 1000/.test(l16.im) && /corrected 6\.25/.test(l16.im) && /understates .* by 20\.0%/.test(l16.im) &&
  /mean predicted 36\.7% vs observed 34\.3%/.test(l16.ca) && /ECE 5\.7 pp/.test(l16.ca) && /grouped Brier 0\.185/.test(l16.ca) &&
  l16.exported.includes('simpson-check') && l16.exported.includes('immortal-time-check') && l16.exported.includes('calibration-check'),
  JSON.stringify(l16).slice(0,420));

// loop17 additive interaction + verification bias + leakage gate
const l17 = await ev(async () => {
  const exported=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(b)=>{exported.push(b);return orig(b);};
  document.getElementById('ri17Run').click();
  const ri=document.getElementById('ri17Out').innerText;
  document.getElementById('ri17R00').value='0'; document.getElementById('ri17Run').click();
  const riBad=document.getElementById('ri17Out').innerText;
  document.getElementById('vb17Run').click();
  const vb=document.getElementById('vb17Out').innerText;
  document.getElementById('vb17VN').value='0'; document.getElementById('vb17Run').click();
  const vbBad=document.getElementById('vb17Out').innerText;
  document.getElementById('lk17Patient').checked=true; document.getElementById('lk17Run').click();
  const lk=document.getElementById('lk17Out').innerText;
  document.getElementById('lk17Patient').checked=false; document.getElementById('lk17Run').click();
  const lkPass=document.getElementById('lk17Out').innerText;
  document.getElementById('ri17R00').value='1'; document.getElementById('ri17Run').click();
  document.getElementById('vb17VN').value='10'; document.getElementById('vb17Run').click();
  document.getElementById('ri17Export').click(); document.getElementById('vb17Export').click(); document.getElementById('lk17Export').click();
  await new Promise(r=>setTimeout(r,50));
  const texts=[]; for(const b of exported) texts.push(await b.text());
  URL.createObjectURL=orig;
  return {ri,riBad,vb,vbBad,lk,lkPass,exported:texts.join(' ')};
});
t('loop17 additive interaction + verification bias + leakage gate',
  /RERI 4\.00/.test(l17.ri) && /AP 40\.0%/.test(l17.ri) && /synergy index 1\.80/.test(l17.ri) && /multiplicative ratio 0\.83/.test(l17.ri) && /Super-additive/.test(l17.ri) &&
  /reference and cannot be 0/.test(l17.riBad) &&
  /Naive sensitivity 88\.9%/.test(l17.vb) && /corrected sensitivity 44\.4%/.test(l17.vb) && /specificity 97\.8%/.test(l17.vb) &&
  /verification percents above 0/.test(l17.vbBad) &&
  /FAIL — critical leakage/.test(l17.lk) && /PASS on reported items only/.test(l17.lkPass) &&
  l17.exported.includes('additive-interaction-check') && l17.exported.includes('verification-bias-check') && l17.exported.includes('data-leakage-gate'),
  JSON.stringify(l17).slice(0,420));

// loop18 capture-recapture + positivity + lead-time
const l18 = await ev(async () => {
  const exported=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(b)=>{exported.push(b);return orig(b);};
  document.getElementById('cr18Run').click();
  const cr=document.getElementById('cr18Out').innerText;
  document.getElementById('cr18M').value='0'; document.getElementById('cr18Run').click();
  const crBad=document.getElementById('cr18Out').innerText;
  document.getElementById('po18Run').click();
  const po=document.getElementById('po18Out').innerText;
  document.getElementById('po18Lines').value='50,0\n10,90'; document.getElementById('po18Run').click();
  const poBad=document.getElementById('po18Out').innerText;
  document.getElementById('lt18Run').click();
  const lt=document.getElementById('lt18Out').innerText;
  document.getElementById('lt18Scr').value='0'; document.getElementById('lt18Run').click();
  const ltBad=document.getElementById('lt18Out').innerText;
  document.getElementById('cr18M').value='30'; document.getElementById('cr18Run').click();
  document.getElementById('po18Lines').value='90,10\n70,30\n30,70\n10,90'; document.getElementById('po18Run').click();
  document.getElementById('lt18Scr').value='60'; document.getElementById('lt18Run').click();
  document.getElementById('cr18Export').click(); document.getElementById('po18Export').click(); document.getElementById('lt18Export').click();
  await new Promise(r=>setTimeout(r,50));
  const texts=[]; for(const b of exported) texts.push(await b.text());
  URL.createObjectURL=orig;
  return {cr,crBad,po,poBad,lt,ltBad,exported:texts.join(' ')};
});
t('loop18 capture-recapture + positivity + lead-time',
  /Seen by at least one audit: 190/.test(l18.cr) && /Lincoln–Petersen N 400\.0/.test(l18.cr) && /Chapman estimate 393\.2/.test(l18.cr) && /203\.2 unseen/.test(l18.cr) &&
  /Zero overlap gives no finite estimate/.test(l18.crBad) &&
  /400 people in 4 strata/.test(l18.po) && /max weight 10\.0/.test(l18.po) && /effective sample size 201\.6 of 400/.test(l18.po) &&
  /POSITIVITY VIOLATION in 1/.test(l18.poBad) &&
  /Apparent survival gain 12\.0 months/.test(l18.lt) && /adjusted gain 0\.0 months/.test(l18.lt) && /Mortality difference 0\.0 per 1000/.test(l18.lt) &&
  /both survival times above 0/.test(l18.ltBad) &&
  l18.exported.includes('capture-recapture-check') && l18.exported.includes('positivity-overlap-check') && l18.exported.includes('lead-time-bias-check'),
  JSON.stringify(l18).slice(0,460));

// loop19 instrumental variable + excess significance + screening ledger
const l19 = await ev(async () => {
  const exported=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(b)=>{exported.push(b);return orig(b);};
  document.getElementById('iv19Run').click();
  const iv=document.getElementById('iv19Out').innerText;
  document.getElementById('iv19D').value='0'; document.getElementById('iv19Run').click();
  const ivBad=document.getElementById('iv19Out').innerText;
  document.getElementById('ex19Run').click();
  const ex=document.getElementById('ex19Out').innerText;
  document.getElementById('ex19Obs').value='9'; document.getElementById('ex19Run').click();
  const exBad=document.getElementById('ex19Out').innerText;
  document.getElementById('sh19Run').click();
  const sh=document.getElementById('sh19Out').innerText;
  document.getElementById('sh19Deaths').value='0'; document.getElementById('sh19Run').click();
  const shZero=document.getElementById('sh19Out').innerText;
  document.getElementById('iv19D').value='0.5'; document.getElementById('iv19Run').click();
  document.getElementById('ex19Obs').value='3'; document.getElementById('ex19Run').click();
  document.getElementById('sh19Deaths').value='0.5'; document.getElementById('sh19Run').click();
  document.getElementById('iv19Export').click(); document.getElementById('ex19Export').click(); document.getElementById('sh19Export').click();
  await new Promise(r=>setTimeout(r,50));
  const texts=[]; for(const b of exported) texts.push(await b.text());
  URL.createObjectURL=orig;
  return {iv,ivBad,ex,exBad,sh,shZero,exported:texts.join(' ')};
});
t('loop19 instrumental variable + excess significance + screening ledger',
  /Wald estimate -0\.040 \(-4\.0 pp/.test(l19.iv) && /First-stage F 25\.0/.test(l19.iv) && /amplified about 2\.0x/.test(l19.iv) &&
  /zero first stage identifies nothing/.test(l19.ivBad) &&
  /3 significant of 3 studies; power predicts 1\.2 \(observed\/expected 2\.50\)/.test(l19.ex) && /at least 3 significant under stated powers: 6\.0%/.test(l19.ex) &&
  /no larger than the number of studies/.test(l19.exBad) &&
  /Number needed to invite to prevent one death: 2000/.test(l19.sh) && /10\.0 overdiagnosed, 200\.0 false positives, 20\.0 invasive/.test(l19.sh) &&
  /No deaths prevented per 1000 invited/.test(l19.shZero) &&
  l19.exported.includes('instrumental-variable-check') && l19.exported.includes('excess-significance-check') && l19.exported.includes('screening-benefit-harm-ledger'),
  JSON.stringify(l19).slice(0,460));


// loop20 competing risks + measurement error + spectrum bias
const l20 = await ev(async () => {
  const exported=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(b)=>{exported.push(b);return orig(b);};
  document.getElementById('cr20Run').click();
  const cr=document.getElementById('cr20Out').innerText;
  document.getElementById('cr20Event').value='900'; document.getElementById('cr20Run').click();
  const crBad=document.getElementById('cr20Out').innerText;
  document.getElementById('me20Run').click();
  const me=document.getElementById('me20Out').innerText;
  document.getElementById('me20Rel').value='0'; document.getElementById('me20Run').click();
  const meBad=document.getElementById('me20Out').innerText;
  document.getElementById('sp20Run').click();
  const sp=document.getElementById('sp20Out').innerText;
  document.getElementById('sp20Prev').value='0'; document.getElementById('sp20Run').click();
  const spBad=document.getElementById('sp20Out').innerText;
  document.getElementById('cr20Event').value='80'; document.getElementById('cr20Run').click();
  document.getElementById('me20Rel').value='0.6'; document.getElementById('me20Run').click();
  document.getElementById('sp20Prev').value='1'; document.getElementById('sp20Run').click();
  document.getElementById('cr20Export').click(); document.getElementById('me20Export').click(); document.getElementById('sp20Export').click();
  await new Promise(r=>setTimeout(r,50));
  const texts=[]; for(const b of exported) texts.push(await b.text());
  URL.createObjectURL=orig;
  return {cr,crBad,me,meBad,sp,spBad,exported:texts.join(' ')};
});
t('loop20 competing risks + measurement error + spectrum bias',
  /Crude cumulative incidence 8\.0%/.test(l20.cr) && /Naive 1-KM-style estimate about 11\.0%/.test(l20.cr) &&
  /do not exceed/.test(l20.crBad) &&
  /Corrected effect about 0\.500 vs observed 0\.300 \(40% attenuation\)/.test(l20.me) &&
  /reliability above 0/.test(l20.meBad) &&
  /PPV at study spectrum 32\.4% vs target spectrum 26\.1%/.test(l20.sp) && /2\.5 extra missed/.test(l20.sp) &&
  /prevalence strictly between/.test(l20.spBad) &&
  l20.exported.includes('competing-risk-check') && l20.exported.includes('measurement-error-check') && l20.exported.includes('spectrum-bias-check'),
  JSON.stringify(l20).slice(0,460));

// loop21 attrition bounds + surrogate trap + batch confounding
const l21 = await ev(async () => {
  const exported=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(b)=>{exported.push(b);return orig(b);};
  document.getElementById('at21Run').click();
  const at=document.getElementById('at21Out').innerText;
  document.getElementById('at21Succ').value='999'; document.getElementById('at21Run').click();
  const atBad=document.getElementById('at21Out').innerText;
  document.getElementById('su21Run').click();
  const su=document.getElementById('su21Out').innerText;
  document.getElementById('su21Clin').value='-5'; document.getElementById('su21Run').click();
  const suFlip=document.getElementById('su21Out').innerText;
  document.getElementById('su21Surr').value='0'; document.getElementById('su21Run').click();
  const suBad=document.getElementById('su21Out').innerText;
  document.getElementById('ba21Run').click();
  const ba=document.getElementById('ba21Out').innerText;
  document.getElementById('ba21Case').value='100'; document.getElementById('ba21Ctrl').value='0'; document.getElementById('ba21Run').click();
  const baFull=document.getElementById('ba21Out').innerText;
  document.getElementById('ba21Case').value='120'; document.getElementById('ba21Run').click();
  const baBad=document.getElementById('ba21Out').innerText;
  document.getElementById('at21Succ').value='96'; document.getElementById('at21Run').click();
  document.getElementById('su21Surr').value='30'; document.getElementById('su21Clin').value='3'; document.getElementById('su21Run').click();
  document.getElementById('ba21Case').value='80'; document.getElementById('ba21Ctrl').value='20'; document.getElementById('ba21Run').click();
  document.getElementById('at21Export').click(); document.getElementById('su21Export').click(); document.getElementById('ba21Export').click();
  await new Promise(r=>setTimeout(r,50));
  const texts=[]; for(const b of exported) texts.push(await b.text());
  URL.createObjectURL=orig;
  return {at,atBad,su,suFlip,suBad,ba,baFull,baBad,exported:texts.join(' ')};
});
t('loop21 attrition bounds + surrogate trap + batch confounding',
  /Completers 60\.0%/.test(l21.at) && /bounds 48\.0% to 68\.0%/.test(l21.at) && /at least 35\.0% of dropouts/.test(l21.at) &&
  /successes at most completers/.test(l21.atBad) &&
  /Clinical\/surrogate ratio 0\.10/.test(l21.su) && /Weak trial-level link/.test(l21.su) &&
  /SURROGATE PARADOX/.test(l21.suFlip) && /non-zero surrogate/.test(l21.suBad) &&
  /Batch bias about 0\.30 SD \(75% of observed\)/.test(l21.ba) && /adjusted effect about 0\.10 SD/.test(l21.ba) &&
  /COMPLETE CONFOUNDING/.test(l21.baFull) && /percents 0-100/.test(l21.baBad) &&
  l21.exported.includes('attrition-bounds-check') && l21.exported.includes('surrogate-endpoint-check') && l21.exported.includes('batch-effect-check'),
  JSON.stringify(l21).slice(0,520));


// loop22 sequential alpha-spending + prediction optimism + healthy-user confounding
const l22 = await ev(async () => {
  const exported=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(b)=>{exported.push(b);return orig(b);};
  document.getElementById('sq22Run').click();
  const sq=document.getElementById('sq22Out').innerText;
  document.getElementById('sq22Info').value='150'; document.getElementById('sq22Run').click();
  const sqBad=document.getElementById('sq22Out').innerText;
  document.getElementById('po22Run').click();
  const po=document.getElementById('po22Out').innerText;
  document.getElementById('po22Chi2').value='15'; document.getElementById('po22Run').click();
  const poOver=document.getElementById('po22Out').innerText;
  document.getElementById('po22Auc').value='1.4'; document.getElementById('po22Run').click();
  const poBad=document.getElementById('po22Out').innerText;
  document.getElementById('hu22Run').click();
  const hu=document.getElementById('hu22Out').innerText;
  document.getElementById('hu22Pt').value='90'; document.getElementById('hu22Pc').value='10'; document.getElementById('hu22Run').click();
  const huCross=document.getElementById('hu22Out').innerText;
  document.getElementById('hu22Pt').value='120'; document.getElementById('hu22Run').click();
  const huBad=document.getElementById('hu22Out').innerText;
  document.getElementById('sq22Info').value='50'; document.getElementById('sq22Run').click();
  document.getElementById('po22Chi2').value='40'; document.getElementById('po22Auc').value='0.85'; document.getElementById('po22Run').click();
  document.getElementById('hu22Pt').value='60'; document.getElementById('hu22Pc').value='30'; document.getElementById('hu22Run').click();
  document.getElementById('sq22Export').click(); document.getElementById('po22Export').click(); document.getElementById('hu22Export').click();
  await new Promise(r=>setTimeout(r,50));
  const texts=[]; for(const b of exported) texts.push(await b.text());
  URL.createObjectURL=orig;
  return {sq,sqBad,po,poOver,poBad,hu,huCross,huBad,exported:texts.join(' ')};
});
t('loop22 sequential alpha-spending + prediction optimism + healthy-user confounding',
  /Alpha spent by now 0\.0056 of 0\.0500/.test(l22.sq) && /remaining 0\.0444/.test(l22.sq) && /false-alarm about 18\.5%/.test(l22.sq) &&
  /information fraction percent/.test(l22.sqBad) &&
  /Events per parameter 4\.0/.test(l22.po) && /Shrinkage factor 0\.50/.test(l22.po) && /discounts to about 0\.675/.test(l22.po) &&
  /pure overfitting/.test(l22.poOver) && /apparent AUC between 0\.5 and 1/.test(l22.poBad) &&
  /Bias factor 0\.824/.test(l22.hu) && /adjusts to 0\.85/.test(l22.hu) &&
  /across 1\.00/.test(l22.huCross) && /prevalences as percents 0-100/.test(l22.huBad) &&
  l22.exported.includes('sequential-alpha-spending-check') && l22.exported.includes('prediction-optimism-check') && l22.exported.includes('healthy-user-confounding-check'),
  JSON.stringify(l22).slice(0,520));


// loop23 difference-in-differences + covariate balance + Egger funnel asymmetry
const l23 = await ev(async () => {
  const exported=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(b)=>{exported.push(b);return orig(b);};
  document.getElementById('dd23Run').click();
  const dd=document.getElementById('dd23Out').innerText;
  document.getElementById('dd23T0').value='26'; document.getElementById('dd23Run').click();
  const ddWarn=document.getElementById('dd23Out').innerText;
  document.getElementById('dd23T2').value='120'; document.getElementById('dd23Run').click();
  const ddBad=document.getElementById('dd23Out').innerText;
  document.getElementById('cb23Run').click();
  const cb=document.getElementById('cb23Out').innerText;
  document.getElementById('cb23Lines').value='age,60,0,55,10'; document.getElementById('cb23Run').click();
  const cbBad=document.getElementById('cb23Out').innerText;
  document.getElementById('eg23Run').click();
  const eg=document.getElementById('eg23Out').innerText;
  document.getElementById('eg23Lines').value='0.2,0.1\n0.2,0.1'; document.getElementById('eg23Run').click();
  const egBad=document.getElementById('eg23Out').innerText;
  document.getElementById('dd23T0').value='22'; document.getElementById('dd23T2').value='14'; document.getElementById('dd23Run').click();
  document.getElementById('cb23Lines').value='age,60,10,55,10\nbmi,27,4,26.8,4\nsmoking,0.30,0.46,0.28,0.45'; document.getElementById('cb23Run').click();
  document.getElementById('eg23Lines').value='0.8,0.4\n0.6,0.3\n0.3,0.15\n0.2,0.1\n0.1,0.05'; document.getElementById('eg23Run').click();
  document.getElementById('dd23Export').click(); document.getElementById('cb23Export').click(); document.getElementById('eg23Export').click();
  await new Promise(r=>setTimeout(r,50));
  const texts=[]; for(const b of exported) texts.push(await b.text());
  URL.createObjectURL=orig;
  return {dd,ddWarn,ddBad,cb,cbBad,eg,egBad,exported:texts.join(' ')};
});
t('loop23 difference-in-differences + covariate balance + Egger asymmetry',
  /DiD estimate -4\.0 percentage points/.test(l23.dd) && /Naive post-only difference -2\.0/.test(l23.dd) && /Pre-trend divergence -1\.0/.test(l23.dd) &&
  /PRE-TREND WARNING/.test(l23.ddWarn) && /percents 0-100/.test(l23.ddBad) &&
  /Worst imbalance age SMD 0\.50/.test(l23.cb) && /1 of 3 covariates above 0\.1/.test(l23.cb) &&
  /SDs above 0/.test(l23.cbBad) &&
  /Egger intercept 2\.00/.test(l23.eg) && /slope 0\.000/.test(l23.eg) && /Strong asymmetry/.test(l23.eg) &&
  /at least 3 studies/.test(l23.egBad) &&
  l23.exported.includes('difference-in-differences-check') && l23.exported.includes('covariate-balance-check') && l23.exported.includes('egger-funnel-asymmetry-check'),
  JSON.stringify(l23).slice(0,520));

// loop24 interrupted time series + transportability + dose-response
const l24 = await ev(async () => {
  const exported=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(b)=>{exported.push(b);return orig(b);};
  document.getElementById('its24Run').click();
  const its=document.getElementById('its24Out').innerText;
  document.getElementById('its24Post').value='120'; document.getElementById('its24Run').click();
  const itsBad=document.getElementById('its24Out').innerText;
  document.getElementById('tr24Run').click();
  const tr=document.getElementById('tr24Out').innerText;
  document.getElementById('tr24Lines').value='young,-2,70,40\nfrail,-6,0,60'; document.getElementById('tr24Run').click();
  const trMiss=document.getElementById('tr24Out').innerText;
  document.getElementById('dr24Run').click();
  const dr=document.getElementById('dr24Out').innerText;
  document.getElementById('dr24Lines').value='0,10,100\n1,12,100\n2,6,100'; document.getElementById('dr24Run').click();
  const drNon=document.getElementById('dr24Out').innerText;
  document.getElementById('dr24Lines').value='0,10,100\n1,8,100'; document.getElementById('dr24Run').click();
  const drBad=document.getElementById('dr24Out').innerText;
  document.getElementById('its24Post').value='10'; document.getElementById('its24Run').click();
  document.getElementById('tr24Lines').value='young,-2,70,40\nold,-6,30,60'; document.getElementById('tr24Run').click();
  document.getElementById('dr24Lines').value='0,10,100\n1,8,100\n2,6,100\n3,4,100'; document.getElementById('dr24Run').click();
  document.getElementById('its24Export').click(); document.getElementById('tr24Export').click(); document.getElementById('dr24Export').click();
  await new Promise(r=>setTimeout(r,50));
  const texts=[]; for(const b of exported) texts.push(await b.text());
  URL.createObjectURL=orig;
  return {its,itsBad,tr,trMiss,dr,drNon,drBad,exported:texts.join(' ')};
});
t('loop24 interrupted time series + transportability + dose-response',
  /counterfactual 14\.0%/.test(l24.its) && /trend-adjusted effect -4\.0 points/.test(l24.its) && /percents 0-100/.test(l24.itsBad) &&
  /Trial-weighted effect -3\.20/.test(l24.tr) && /target-weighted effect -4\.40/.test(l24.tr) && /TRANSPORT WARNING/.test(l24.trMiss) &&
  /slope -2\.00 points per dose unit/.test(l24.dr) && /Monotone/.test(l24.dr) && /NON-MONOTONE/.test(l24.drNon) && /at least 3 dose levels/.test(l24.drBad) &&
  l24.exported.includes('interrupted-time-series-check') && l24.exported.includes('transportability-check') && l24.exported.includes('dose-response-check'),
  JSON.stringify(l24).slice(0,520));


// loop25 regression discontinuity + mediation + ROC threshold cost
const l25 = await ev(async () => {
  const exported=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(b)=>{exported.push(b);return orig(b);};
  document.getElementById('rd25Run').click();
  const rd=document.getElementById('rd25Out').innerText;
  document.getElementById('rd25NBelow').value='200'; document.getElementById('rd25Run').click();
  const rdManip=document.getElementById('rd25Out').innerText;
  document.getElementById('rd25Left').value='120'; document.getElementById('rd25Run').click();
  const rdBad=document.getElementById('rd25Out').innerText;
  document.getElementById('med25Run').click();
  const med=document.getElementById('med25Out').innerText;
  document.getElementById('med25Direct').value='1'; document.getElementById('med25Run').click();
  const medInc=document.getElementById('med25Out').innerText;
  document.getElementById('med25Total').value='0'; document.getElementById('med25Run').click();
  const medBad=document.getElementById('med25Out').innerText;
  document.getElementById('roc25Run').click();
  const roc=document.getElementById('roc25Out').innerText;
  document.getElementById('roc25Lines').value='only,90,90'; document.getElementById('roc25Run').click();
  const rocBad=document.getElementById('roc25Out').innerText;
  document.getElementById('rd25Left').value='20'; document.getElementById('rd25NBelow').value='480'; document.getElementById('rd25Run').click();
  document.getElementById('med25Total').value='-4'; document.getElementById('med25Direct').value='-1'; document.getElementById('med25Run').click();
  document.getElementById('roc25Lines').value='low,95,60\nmedium,85,85\nhigh,60,97'; document.getElementById('roc25Run').click();
  document.getElementById('rd25Export').click(); document.getElementById('med25Export').click(); document.getElementById('roc25Export').click();
  await new Promise(r=>setTimeout(r,50));
  const texts=[]; for(const b of exported) texts.push(await b.text());
  URL.createObjectURL=orig;
  return {rd,rdManip,rdBad,med,medInc,medBad,roc,rocBad,exported:texts.join(' ')};
});
t('loop25 regression discontinuity + mediation + ROC threshold cost',
  /Jump at cutoff -6\.0 points/.test(l25.rd) && /density ratio below\/above 0\.92/.test(l25.rd) &&
  /MANIPULATION WARNING/.test(l25.rdManip) && /percents 0-100/.test(l25.rdBad) &&
  /Indirect effect -3\.00 points/.test(l25.med) && /proportion mediated 75\.0%/.test(l25.med) &&
  /INCONSISTENT MEDIATION/.test(l25.medInc) && /non-zero total/.test(l25.medBad) &&
  /Best Youden: medium \(J 0\.70\)/.test(l25.roc) && /lowest cost: low \(610 cost units/.test(l25.roc) &&
  /percents 0-100/.test(l25.rocBad) &&
  l25.exported.includes('regression-discontinuity-check') && l25.exported.includes('mediation-decomposition-check') && l25.exported.includes('roc-threshold-cost-check'),
  JSON.stringify(l25).slice(0,520));


// loop26 tumour purity CCF + RMST + reference change value
const l26 = await ev(async () => {
  const exported=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(b)=>{exported.push(b);return orig(b);};
  document.getElementById('pur26Run').click();
  const pur=document.getElementById('pur26Out').innerText;
  document.getElementById('pur26Vaf').value='25'; document.getElementById('pur26Run').click();
  const purImp=document.getElementById('pur26Out').innerText;
  document.getElementById('pur26Purity').value='0'; document.getElementById('pur26Run').click();
  const purBad=document.getElementById('pur26Out').innerText;
  document.getElementById('rmst26Run').click();
  const rmst=document.getElementById('rmst26Out').innerText;
  document.getElementById('rmst26Lines').value='0,100,100\n6,90,80'; document.getElementById('rmst26Run').click();
  const rmstBad=document.getElementById('rmst26Out').innerText;
  document.getElementById('rcv26Run').click();
  const rcv=document.getElementById('rcv26Out').innerText;
  document.getElementById('rcv26Change').value='50'; document.getElementById('rcv26Run').click();
  const rcvBig=document.getElementById('rcv26Out').innerText;
  document.getElementById('rcv26Cva').value='0'; document.getElementById('rcv26Cvi').value='0'; document.getElementById('rcv26Run').click();
  const rcvBad=document.getElementById('rcv26Out').innerText;
  document.getElementById('pur26Vaf').value='10'; document.getElementById('pur26Purity').value='40'; document.getElementById('pur26Run').click();
  document.getElementById('rmst26Lines').value='0,100,100\n6,90,80\n12,75,55\n18,60,35'; document.getElementById('rmst26Run').click();
  document.getElementById('rcv26Cva').value='5'; document.getElementById('rcv26Cvi').value='10'; document.getElementById('rcv26Change').value='20'; document.getElementById('rcv26Run').click();
  document.getElementById('pur26Export').click(); document.getElementById('rmst26Export').click(); document.getElementById('rcv26Export').click();
  await new Promise(r=>setTimeout(r,50));
  const texts=[]; for(const b of exported) texts.push(await b.text());
  URL.createObjectURL=orig;
  return {pur,purImp,purBad,rmst,rmstBad,rcv,rcvBig,rcvBad,exported:texts.join(' ')};
});
t('loop26 tumour purity CCF + RMST + reference change value',
  /Cancer cell fraction 50\.0%/.test(l26.pur) && /clonal \(100% CCF\) would show VAF 20\.0%/.test(l26.pur) &&
  /IMPOSSIBLE CCF/.test(l26.purImp) && /purity above 0/.test(l26.purBad) &&
  /RMST A 14\.70 months vs B 12\.15 months/.test(l26.rmst) && /difference \+2\.55 months/.test(l26.rmst) &&
  /at least 3 lines/.test(l26.rmstBad) &&
  /reference change value 31\.0%/.test(l26.rcv) && /inside the 95% RCV/.test(l26.rcv) &&
  /exceeds the 95% RCV/.test(l26.rcvBig) && /not both zero/.test(l26.rcvBad) &&
  l26.exported.includes('tumour-purity-ccf-check') && l26.exported.includes('restricted-mean-survival-check') && l26.exported.includes('reference-change-value-check'),
  JSON.stringify(l26).slice(0,520));

// loop27 reviewer kappa + Bland-Altman + limit of detection
const l27 = await ev(async () => {
  const exported=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(b)=>{exported.push(b);return orig(b);};
  document.getElementById('kap27Run').click();
  const kap=document.getElementById('kap27Out').innerText;
  document.getElementById('kap27A').value='-1'; document.getElementById('kap27Run').click();
  const kapBad=document.getElementById('kap27Out').innerText;
  document.getElementById('ba27Run').click();
  const ba=document.getElementById('ba27Out').innerText;
  document.getElementById('ba27Tol').value='3'; document.getElementById('ba27Run').click();
  const baWarn=document.getElementById('ba27Out').innerText;
  document.getElementById('ba27Lines').value='10,12'; document.getElementById('ba27Run').click();
  const baBad=document.getElementById('ba27Out').innerText;
  document.getElementById('lod27Run').click();
  const lod=document.getElementById('lod27Out').innerText;
  document.getElementById('lod27Conc').value='1'; document.getElementById('lod27Run').click();
  const lodLow=document.getElementById('lod27Out').innerText;
  document.getElementById('lod27Vol').value='0'; document.getElementById('lod27Run').click();
  const lodBad=document.getElementById('lod27Out').innerText;
  document.getElementById('kap27A').value='40'; document.getElementById('kap27Run').click();
  document.getElementById('ba27Lines').value='10,12\n20,21\n30,33\n40,42'; document.getElementById('ba27Tol').value='5'; document.getElementById('ba27Run').click();
  document.getElementById('lod27Conc').value='10'; document.getElementById('lod27Vol').value='0.5'; document.getElementById('lod27Run').click();
  document.getElementById('kap27Export').click(); document.getElementById('ba27Export').click(); document.getElementById('lod27Export').click();
  await new Promise(r=>setTimeout(r,50));
  const texts=[]; for(const b of exported) texts.push(await b.text());
  URL.createObjectURL=orig;
  return {kap,kapBad,ba,baWarn,baBad,lod,lodLow,lodBad,exported:texts.join(' ')};
});
t('loop27 reviewer kappa + Bland-Altman + limit of detection',
  /Observed agreement 85\.0%/.test(l27.kap) && /Cohen kappa 0\.70/.test(l27.kap) &&
  /non-negative counts/.test(l27.kapBad) &&
  /Mean bias 2\.00/.test(l27.ba) && /limits of agreement 0\.40 to 3\.60/.test(l27.ba) &&
  /AGREEMENT WARNING/.test(l27.baWarn) && /at least 3 lines/.test(l27.baBad) &&
  /Mean recovered rogue copies 3\.00/.test(l27.lod) && /detection probability 95\.0%/.test(l27.lod) &&
  /LoD95 9\.99 copies\/mL/.test(l27.lod) && /Sampling-starved/.test(l27.lodLow) &&
  /volume above 0/.test(l27.lodBad) &&
  l27.exported.includes('reviewer-kappa-check') && l27.exported.includes('bland-altman-agreement-check') && l27.exported.includes('limit-of-detection-check'),
  JSON.stringify(l27).slice(0,520));

// loop28 ctDNA kinetics + sequencing depth + crossover carryover
const l28 = await ev(async () => {
  const exported=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(b)=>{exported.push(b);return orig(b);};
  document.getElementById('kin28Run').click();
  const kin=document.getElementById('kin28Out').innerText;
  document.getElementById('kin28C2').value='2.5'; document.getElementById('kin28Run').click();
  const kinHalf=document.getElementById('kin28Out').innerText;
  document.getElementById('kin28C1').value='0'; document.getElementById('kin28Run').click();
  const kinBad=document.getElementById('kin28Out').innerText;
  document.getElementById('dep28Run').click();
  const dep=document.getElementById('dep28Out').innerText;
  document.getElementById('dep28Err').value='0.5'; document.getElementById('dep28Run').click();
  const depWarn=document.getElementById('dep28Out').innerText;
  document.getElementById('dep28Depth').value='0'; document.getElementById('dep28Run').click();
  const depBad=document.getElementById('dep28Out').innerText;
  document.getElementById('xo28Run').click();
  const xo=document.getElementById('xo28Out').innerText;
  document.getElementById('xo28Wash').value='6'; document.getElementById('xo28Run').click();
  const xoOk=document.getElementById('xo28Out').innerText;
  document.getElementById('xo28Wash').value='-1'; document.getElementById('xo28Run').click();
  const xoBad=document.getElementById('xo28Out').innerText;
  document.getElementById('kin28C1').value='10'; document.getElementById('kin28C2').value='40'; document.getElementById('kin28Run').click();
  document.getElementById('dep28Depth').value='1000'; document.getElementById('dep28Err').value='0.1'; document.getElementById('dep28Run').click();
  document.getElementById('xo28Wash').value='3'; document.getElementById('xo28Run').click();
  document.getElementById('kin28Export').click(); document.getElementById('dep28Export').click(); document.getElementById('xo28Export').click();
  await new Promise(r=>setTimeout(r,50));
  const texts=[]; for(const b of exported) texts.push(await b.text());
  URL.createObjectURL=orig;
  return {kin,kinHalf,kinBad,dep,depWarn,depBad,xo,xoOk,xoBad,exported:texts.join(' ')};
});
t('loop28 ctDNA kinetics + sequencing depth + crossover carryover',
  /Change 4\.00x over 60 days/.test(l28.kin) && /doubling time 30\.0 days/.test(l28.kin) && /projected 80\.0 copies\/mL/.test(l28.kin) &&
  /halving time 30\.0 days/.test(l28.kinHalf) && /below detection/.test(l28.kinBad) &&
  /Expected alt reads 11\.0/.test(l28.dep) && /call probability 99\.9%/.test(l28.dep) && /error-only call probability 8\.0%/.test(l28.dep) &&
  /ERROR WARNING/.test(l28.depWarn) && /depth above 0/.test(l28.depBad) &&
  /Residual carryover 12\.5%/.test(l28.xo) && /CARRYOVER WARNING/.test(l28.xo) && /Residual carryover 1\.6%/.test(l28.xoOk) &&
  /at least 0 half-lives/.test(l28.xoBad) &&
  l28.exported.includes('ctdna-kinetics-check') && l28.exported.includes('sequencing-depth-error-check') && l28.exported.includes('crossover-carryover-check'),
  JSON.stringify(l28).slice(0,520));

// loop29 BH FDR + interaction power + CHIP contamination
const l29 = await ev(async () => {
  const exported=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(b)=>{exported.push(b);return orig(b);};
  document.getElementById('fdr29Run').click();
  const fdr=document.getElementById('fdr29Out').innerText;
  document.getElementById('fdr29P').value='0.5\n0.6'; document.getElementById('fdr29Run').click();
  const fdrNone=document.getElementById('fdr29Out').innerText;
  document.getElementById('fdr29P').value='1.5'; document.getElementById('fdr29Run').click();
  const fdrBad=document.getElementById('fdr29Out').innerText;
  document.getElementById('int29Run').click();
  const inter=document.getElementById('int29Out').innerText;
  document.getElementById('int29P').value='20'; document.getElementById('int29Run').click();
  const inter20=document.getElementById('int29Out').innerText;
  document.getElementById('int29D').value='0'; document.getElementById('int29Run').click();
  const interBad=document.getElementById('int29Out').innerText;
  document.getElementById('chip29Run').click();
  const chip=document.getElementById('chip29Out').innerText;
  document.getElementById('chip29Plasma').value='5'; document.getElementById('chip29Run').click();
  const chipWarn=document.getElementById('chip29Out').innerText;
  document.getElementById('chip29Frac').value='101'; document.getElementById('chip29Run').click();
  const chipBad=document.getElementById('chip29Out').innerText;
  document.getElementById('fdr29P').value='0.001\n0.01\n0.02\n0.04\n0.5'; document.getElementById('fdr29Run').click();
  document.getElementById('int29D').value='0.5'; document.getElementById('int29P').value='50'; document.getElementById('int29Run').click();
  document.getElementById('chip29Plasma').value='9'; document.getElementById('chip29Frac').value='80'; document.getElementById('chip29Run').click();
  document.getElementById('fdr29Export').click(); document.getElementById('int29Export').click(); document.getElementById('chip29Export').click();
  await new Promise(r=>setTimeout(r,50));
  const texts=[]; for(const b of exported) texts.push(await b.text());
  URL.createObjectURL=orig;
  return {fdr,fdrNone,fdrBad,inter,inter20,interBad,chip,chipWarn,chipBad,exported:texts.join(' ')};
});
t('loop29 BH FDR + interaction power + CHIP contamination',
  /q=0\.005/.test(l29.fdr) && /Discoveries at q<=0\.05: 4 of 5/.test(l29.fdr) &&
  /No discoveries survive/.test(l29.fdrNone) && /between 0 and 1/.test(l29.fdrBad) &&
  /interaction total N 502/.test(l29.inter) && /4\.0x/.test(l29.inter) &&
  /interaction total N 784/.test(l29.inter20) && /effect size above 0/.test(l29.interBad) &&
  /Expected plasma VAF from white cells alone 8\.0%/.test(l29.chip) && /tumour share about 11%/.test(l29.chip) &&
  /CHIP WARNING/.test(l29.chipWarn) && /between 0 and 100%/.test(l29.chipBad) &&
  l29.exported.includes('bh-false-discovery-check') && l29.exported.includes('interaction-power-check') && l29.exported.includes('chip-contamination-check'),
  JSON.stringify(l29).slice(0,520));

// loop30 TMB uncertainty + subclone nesting + zero-event bounds
const l30 = await ev(async () => {
  const exported=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(b)=>{exported.push(b);return orig(b);};
  document.getElementById('tmb30Run').click();
  const tmb=document.getElementById('tmb30Out').innerText;
  document.getElementById('tmb30Mut').value='90'; document.getElementById('tmb30Run').click();
  const tmbHigh=document.getElementById('tmb30Out').innerText;
  document.getElementById('tmb30Panel').value='0'; document.getElementById('tmb30Run').click();
  const tmbBad=document.getElementById('tmb30Out').innerText;
  document.getElementById('nest30Run').click();
  const nest=document.getElementById('nest30Out').innerText;
  document.getElementById('nest30A').value='30'; document.getElementById('nest30B').value='20'; document.getElementById('nest30Run').click();
  const nestOk=document.getElementById('nest30Out').innerText;
  document.getElementById('nest30Parent').value='0'; document.getElementById('nest30Run').click();
  const nestBad=document.getElementById('nest30Out').innerText;
  document.getElementById('zero30Run').click();
  const zero=document.getElementById('zero30Out').innerText;
  document.getElementById('zero30N').value='5000'; document.getElementById('zero30Run').click();
  const zeroOk=document.getElementById('zero30Out').innerText;
  document.getElementById('zero30N').value='0'; document.getElementById('zero30Run').click();
  const zeroBad=document.getElementById('zero30Out').innerText;
  document.getElementById('tmb30Mut').value='30'; document.getElementById('tmb30Panel').value='3'; document.getElementById('tmb30Run').click();
  document.getElementById('nest30Parent').value='80'; document.getElementById('nest30A').value='50'; document.getElementById('nest30B').value='40'; document.getElementById('nest30Run').click();
  document.getElementById('zero30N').value='300'; document.getElementById('zero30Run').click();
  document.getElementById('tmb30Export').click(); document.getElementById('nest30Export').click(); document.getElementById('zero30Export').click();
  await new Promise(r=>setTimeout(r,50));
  const texts=[]; for(const b of exported) texts.push(await b.text());
  URL.createObjectURL=orig;
  return {tmb,tmbHigh,tmbBad,nest,nestOk,nestBad,zero,zeroOk,zeroBad,exported:texts.join(' ')};
});
t('loop30 TMB uncertainty + subclone nesting + zero-event bounds',
  /TMB 10\.0 mutations\/Mb/.test(l30.tmb) && /6\.4 to 13\.6/.test(l30.tmb) && /THRESHOLD COIN-FLIP WARNING/.test(l30.tmb) &&
  /TMB 30\.0/.test(l30.tmbHigh) && /panel size above 0/.test(l30.tmbBad) &&
  /Children sum 90\.0% inside parent 80\.0%/.test(l30.nest) && /IMPOSSIBLE NESTING WARNING/.test(l30.nest) &&
  /parent-only|30\.0% of cancer cells/.test(l30.nestOk) && /between 0 and 100%/.test(l30.nestBad) &&
  /exact 95% upper bound 0\.99%/.test(l30.zero) && /needs 2995/.test(l30.zero) && /ZERO-EVENT WARNING/.test(l30.zero) &&
  /does exclude/.test(l30.zeroOk) && /at least 1 observation/.test(l30.zeroBad) &&
  l30.exported.includes('tmb-uncertainty-check') && l30.exported.includes('subclone-nesting-check') && l30.exported.includes('zero-event-rule-of-three-check'),
  JSON.stringify(l30).slice(0,620));

// loop31 mutual exclusivity + allele dropout + winner's curse
const l31 = await ev(async () => {
  const exported=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(b)=>{exported.push(b);return orig(b);};
  document.getElementById('mutex31Run').click();
  const mutex=document.getElementById('mutex31Out').innerText;
  document.getElementById('mutex31Both').value='0'; document.getElementById('mutex31A').value='50'; document.getElementById('mutex31B').value='50'; document.getElementById('mutex31Neither').value='900'; document.getElementById('mutex31Run').click();
  const mutexEx=document.getElementById('mutex31Out').innerText;
  document.getElementById('mutex31Both').value='-1'; document.getElementById('mutex31Run').click();
  const mutexBad=document.getElementById('mutex31Out').innerText;
  document.getElementById('drop31Run').click();
  const drop=document.getElementById('drop31Out').innerText;
  document.getElementById('drop31N').value='1000'; document.getElementById('drop31Run').click();
  const dropOk=document.getElementById('drop31Out').innerText;
  document.getElementById('drop31Frac').value='0'; document.getElementById('drop31Run').click();
  const dropBad=document.getElementById('drop31Out').innerText;
  document.getElementById('curse31Run').click();
  const curse=document.getElementById('curse31Out').innerText;
  document.getElementById('curse31Se').value='0.1'; document.getElementById('curse31Run').click();
  const curseOk=document.getElementById('curse31Out').innerText;
  document.getElementById('curse31Se').value='0'; document.getElementById('curse31Run').click();
  const curseBad=document.getElementById('curse31Out').innerText;
  document.getElementById('mutex31Both').value='5'; document.getElementById('mutex31A').value='45'; document.getElementById('mutex31B').value='45'; document.getElementById('mutex31Neither').value='905'; document.getElementById('mutex31Run').click();
  document.getElementById('drop31Frac').value='1'; document.getElementById('drop31N').value='100'; document.getElementById('drop31Run').click();
  document.getElementById('curse31Se').value='0.4'; document.getElementById('curse31Run').click();
  document.getElementById('mutex31Export').click(); document.getElementById('drop31Export').click(); document.getElementById('curse31Export').click();
  await new Promise(r=>setTimeout(r,50));
  const texts=[]; for(const b of exported) texts.push(await b.text());
  URL.createObjectURL=orig;
  return {mutex,mutexEx,mutexBad,drop,dropOk,dropBad,curse,curseOk,curseBad,exported:texts.join(' ')};
});
t('loop31 mutual exclusivity + allele dropout + winners curse',
  /independence expects 2\.5/.test(l31.mutex) && /Odds ratio 2\.23/.test(l31.mutex) &&
  /EXCLUSIVITY SIGNAL/.test(l31.mutexEx) && /at least 10 tumours/.test(l31.mutexBad) &&
  /detection 63\.4%/.test(l31.drop) && /DROPOUT WARNING/.test(l31.drop) && /needed for 95% sampling detection: 299/.test(l31.drop) &&
  /detection 100\.0%/.test(l31.dropOk) && /mutant fraction above 0/.test(l31.dropBad) &&
  /shrinks by factor 0\.20 to 0\.16/.test(l31.curse) && /WINNER'S CURSE WARNING/.test(l31.curse) && /25\.0x/.test(l31.curse) &&
  /Shrinkage is modest/.test(l31.curseOk) && /standard error above 0/.test(l31.curseBad) &&
  l31.exported.includes('mutual-exclusivity-check') && l31.exported.includes('allele-dropout-check') && l31.exported.includes('winners-curse-shrinkage-check'),
  JSON.stringify(l31).slice(0,620));

// loop32 copy-number + ITT dilution + neoantigen funnel
const l32 = await ev(async () => {
  const exported=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(b)=>{exported.push(b);return orig(b);};
  document.getElementById('cn32Run').click();
  const cn=document.getElementById('cn32Out').innerText;
  document.getElementById('cn32Log2').value='-2'; document.getElementById('cn32Run').click();
  const cnBad2=document.getElementById('cn32Out').innerText;
  document.getElementById('cn32Purity').value='0'; document.getElementById('cn32Run').click();
  const cnBad=document.getElementById('cn32Out').innerText;
  document.getElementById('itt32Run').click();
  const itt=document.getElementById('itt32Out').innerText;
  document.getElementById('itt32Treated').value='50'; document.getElementById('itt32Run').click();
  const ittWarn=document.getElementById('itt32Out').innerText;
  document.getElementById('itt32Treated').value='150'; document.getElementById('itt32Run').click();
  const ittBad=document.getElementById('itt32Out').innerText;
  document.getElementById('neo32Run').click();
  const neo=document.getElementById('neo32Out').innerText;
  document.getElementById('neo32Mut').value='10'; document.getElementById('neo32Run').click();
  const neoWarn=document.getElementById('neo32Out').innerText;
  document.getElementById('neo32Mut').value='0'; document.getElementById('neo32Run').click();
  const neoBad=document.getElementById('neo32Out').innerText;
  document.getElementById('cn32Log2').value='0.58'; document.getElementById('cn32Purity').value='50'; document.getElementById('cn32Run').click();
  document.getElementById('itt32Treated').value='80'; document.getElementById('itt32Run').click();
  document.getElementById('neo32Mut').value='100'; document.getElementById('neo32Run').click();
  document.getElementById('cn32Export').click(); document.getElementById('itt32Export').click(); document.getElementById('neo32Export').click();
  await new Promise(r=>setTimeout(r,50));
  const texts=[]; for(const b of exported) texts.push(await b.text());
  URL.createObjectURL=orig;
  return {cn,cnBad2,cnBad,itt,ittWarn,ittBad,neo,neoWarn,neoBad,exported:texts.join(' ')};
});
t('loop32 copy-number + ITT dilution + neoantigen funnel',
  /corrects to 3\.98 copies/.test(l32.cn) && /IMPOSSIBLE COPY NUMBER WARNING/.test(l32.cnBad2) && /purity above 0/.test(l32.cnBad) &&
  /dilutes to ITT effect -7\.0/.test(l32.itt) && /Sample inflation about 2\.04x/.test(l32.itt) && /DILUTION WARNING/.test(l32.ittWarn) && /between 0 and 100%/.test(l32.ittBad) &&
  /expected presented badges 4\.0/.test(l32.neo) && /at least one 98\.3%/.test(l32.neo) && /FUNNEL WARNING/.test(l32.neoWarn) && /at least 1 candidate/.test(l32.neoBad) &&
  l32.exported.includes('copy-number-log2-check') && l32.exported.includes('itt-dilution-check') && l32.exported.includes('neoantigen-funnel-check'),
  JSON.stringify(l32).slice(0,620));


// loop33 LOH + grey-zone + delivery rounds
const l33 = await ev(async () => {
  const exported=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(b)=>{exported.push(b);return orig(b);};
  document.getElementById('loh33Run').click();
  const loh=document.getElementById('loh33Out').innerText;
  document.getElementById('loh33Purity').value='10'; document.getElementById('loh33Run').click();
  const lohWarn=document.getElementById('loh33Out').innerText;
  document.getElementById('loh33Purity').value='0'; document.getElementById('loh33Run').click();
  const lohBad=document.getElementById('loh33Out').innerText;
  document.getElementById('grey33Run').click();
  const grey=document.getElementById('grey33Out').innerText;
  document.getElementById('grey33DGrey').value='0'; document.getElementById('grey33NGrey').value='0'; document.getElementById('grey33Run').click();
  const greyOk=document.getElementById('grey33Out').innerText;
  document.getElementById('grey33DPos').value='-1'; document.getElementById('grey33Run').click();
  const greyBad=document.getElementById('grey33Out').innerText;
  document.getElementById('del33Run').click();
  const del=document.getElementById('del33Out').innerText;
  document.getElementById('del33Sanc').value='0'; document.getElementById('del33Run').click();
  const delOk=document.getElementById('del33Out').innerText;
  document.getElementById('del33Cover').value='150'; document.getElementById('del33Run').click();
  const delBad=document.getElementById('del33Out').innerText;
  document.getElementById('loh33Purity').value='60'; document.getElementById('loh33Run').click();
  document.getElementById('grey33DPos').value='80'; document.getElementById('grey33DGrey').value='15'; document.getElementById('grey33NGrey').value='100'; document.getElementById('grey33Run').click();
  document.getElementById('del33Cover').value='90'; document.getElementById('del33Sanc').value='1'; document.getElementById('del33Run').click();
  document.getElementById('loh33Export').click(); document.getElementById('grey33Export').click(); document.getElementById('del33Export').click();
  await new Promise(r=>setTimeout(r,50));
  const texts=[]; for(const b of exported) texts.push(await b.text());
  URL.createObjectURL=orig;
  return {loh,lohWarn,lohBad,grey,greyOk,greyBad,del,delOk,delBad,exported:texts.join(' ')};
});
t('loop33 LOH + grey-zone + delivery rounds',
  /deletion predicts BAF 28\.6%/.test(l33.loh) && /copy-neutral LOH 20\.0%/.test(l33.loh) && /LOW-PURITY WARNING/.test(l33.lohWarn) && /purity above 0/.test(l33.lohBad) &&
  /sensitivity 94\.1%/.test(l33.grey) && /Intention-to-diagnose: 80\.0% \/ 85\.0%/.test(l33.grey) && /GREY-ZONE WARNING/.test(l33.grey) && /Grey fraction is modest/.test(l33.greyOk) && /non-negative counts/.test(l33.greyBad) &&
  /residual about 10,990,000 rogue cells/.test(l33.del) && /SANCTUARY WARNING/.test(l33.del) && /residual about 1,000,000/.test(l33.delOk) && /between 0 and 100%/.test(l33.delBad) &&
  l33.exported.includes('loh-baf-check') && l33.exported.includes('grey-zone-check') && l33.exported.includes('delivery-rounds-check'),
  JSON.stringify(l33).slice(0,700));


// loop34 matched-normal + methylation mixture + RECIST nadir
const l34 = await ev(async () => {
  const exported=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(b)=>{exported.push(b);return orig(b);};
  document.getElementById('norm34Run').click();
  const norm=document.getElementById('norm34Out').innerText;
  document.getElementById('norm34NAlt').value='28'; document.getElementById('norm34Run').click();
  const normWarn=document.getElementById('norm34Out').innerText;
  document.getElementById('norm34NAlt').value='70'; document.getElementById('norm34Run').click();
  const normBad=document.getElementById('norm34Out').innerText;
  document.getElementById('meth34Run').click();
  const meth=document.getElementById('meth34Out').innerText;
  document.getElementById('meth34Frac').value='20'; document.getElementById('meth34Run').click();
  const methWarn=document.getElementById('meth34Out').innerText;
  document.getElementById('meth34Obs').value='1.5'; document.getElementById('meth34Run').click();
  const methBad=document.getElementById('meth34Out').innerText;
  document.getElementById('rec34Run').click();
  const rec=document.getElementById('rec34Out').innerText;
  document.getElementById('rec34Now').value='65'; document.getElementById('rec34Run').click();
  const recOk=document.getElementById('rec34Out').innerText;
  document.getElementById('rec34Nadir').value='120'; document.getElementById('rec34Run').click();
  const recBad=document.getElementById('rec34Out').innerText;
  document.getElementById('norm34NAlt').value='1'; document.getElementById('norm34Run').click();
  document.getElementById('meth34Obs').value='0.65'; document.getElementById('meth34Frac').value='60'; document.getElementById('meth34Run').click();
  document.getElementById('rec34Nadir').value='60'; document.getElementById('rec34Now').value='75'; document.getElementById('rec34Run').click();
  document.getElementById('norm34Export').click(); document.getElementById('meth34Export').click(); document.getElementById('rec34Export').click();
  await new Promise(r=>setTimeout(r,50));
  const texts=[]; for(const b of exported) texts.push(await b.text());
  URL.createObjectURL=orig;
  return {norm,normWarn,normBad,meth,methWarn,methBad,rec,recOk,recBad,exported:texts.join(' ')};
});
t('loop34 matched-normal + methylation mixture + RECIST nadir',
  /matched-normal VAF 1\.7%/.test(l34.norm) && /Somatic-consistent/.test(l34.norm) && /GERMLINE WARNING/.test(l34.normWarn) && /alt reads no greater than depth/.test(l34.normBad) &&
  /target beta 0\.95 \(95\.0%\)/.test(l34.meth) && /IMPOSSIBLE MIXTURE WARNING/.test(l34.methWarn) && /beta values between 0 and 1/.test(l34.methBad) &&
  /25\.0% vs nadir/.test(l34.rec) && /PROGRESSION SIGNAL/.test(l34.rec) && /No progression by the simplified nadir rule/.test(l34.recOk) && /nadir no greater than baseline/.test(l34.recBad) &&
  l34.exported.includes('matched-normal-germline-check') && l34.exported.includes('methylation-mixture-check') && l34.exported.includes('recist-nadir-check'),
  JSON.stringify(l34).slice(0,700));

// loop35 compositional RNA + PK coverage + biopsy miss
const l35 = await ev(async () => {
  const exported=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(b)=>{exported.push(b);return orig(b);};
  document.getElementById('comp35Run').click();
  const comp=document.getElementById('comp35Out').innerText;
  document.getElementById('comp35TotalB').value='1000000'; document.getElementById('comp35Run').click();
  const compOk=document.getElementById('comp35Out').innerText;
  document.getElementById('comp35CountB').value='2000000'; document.getElementById('comp35Run').click();
  const compBad=document.getElementById('comp35Out').innerText;
  document.getElementById('pk35Run').click();
  const pk=document.getElementById('pk35Out').innerText;
  document.getElementById('pk35Interval').value='8'; document.getElementById('pk35Run').click();
  const pkOk=document.getElementById('pk35Out').innerText;
  document.getElementById('pk35Half').value='0'; document.getElementById('pk35Run').click();
  const pkBad=document.getElementById('pk35Out').innerText;
  document.getElementById('biopsy35Run').click();
  const bio=document.getElementById('biopsy35Out').innerText;
  document.getElementById('biopsy35Frac').value='50'; document.getElementById('biopsy35Run').click();
  const bioOk=document.getElementById('biopsy35Out').innerText;
  document.getElementById('biopsy35Frac').value='0'; document.getElementById('biopsy35Run').click();
  const bioBad=document.getElementById('biopsy35Out').innerText;
  document.getElementById('comp35CountB').value='100'; document.getElementById('comp35TotalB').value='2000000'; document.getElementById('comp35Run').click();
  document.getElementById('pk35Half').value='8'; document.getElementById('pk35Interval').value='24'; document.getElementById('pk35Run').click();
  document.getElementById('biopsy35Frac').value='10'; document.getElementById('biopsy35Run').click();
  document.getElementById('comp35Export').click(); document.getElementById('pk35Export').click(); document.getElementById('biopsy35Export').click();
  await new Promise(r=>setTimeout(r,50));
  const texts=[]; for(const b of exported) texts.push(await b.text());
  URL.createObjectURL=orig;
  return {comp,compOk,compBad,pk,pkOk,pkBad,bio,bioOk,bioBad,exported:texts.join(' ')};
});
t('loop35 compositional RNA + PK coverage + biopsy miss',
  /share-normalised fold change 0\.50x/.test(l35.comp) && /COMPOSITION WARNING/.test(l35.comp) && /roughly agree/.test(l35.compOk) && /no greater than their library totals/.test(l35.compBad) &&
  /Trough 12\.5% of peak/.test(l35.pk) && /COVERAGE GAP WARNING/.test(l35.pk) && /Trough 50\.0%/.test(l35.pkOk) && /half-life and interval above 0/.test(l35.pkBad) &&
  /miss chance 72\.9%/.test(l35.bio) && /BIOPSY MISS WARNING/.test(l35.bio) && /miss chance 12\.5%/.test(l35.bioOk) && /subclone share above 0/.test(l35.bioBad) &&
  l35.exported.includes('compositional-rna-check') && l35.exported.includes('pk-coverage-check') && l35.exported.includes('biopsy-miss-check'),
  JSON.stringify(l35).slice(0,700));


// loop36 Bliss synthetic lethality + doublet + FFPE artefact
const l36 = await ev(async () => {
  const exported=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(b)=>{exported.push(b);return orig(b);};
  document.getElementById('bliss36Run').click();
  const bliss=document.getElementById('bliss36Out').innerText;
  document.getElementById('bliss36AB').value='60'; document.getElementById('bliss36Run').click();
  const blissOk=document.getElementById('bliss36Out').innerText;
  document.getElementById('bliss36A').value='120'; document.getElementById('bliss36Run').click();
  const blissBad=document.getElementById('bliss36Out').innerText;
  document.getElementById('dbl36Run').click();
  const dbl=document.getElementById('dbl36Out').innerText;
  document.getElementById('dbl36Rate').value='1'; document.getElementById('dbl36Run').click();
  const dblOk=document.getElementById('dbl36Out').innerText;
  document.getElementById('dbl36Rogue').value='0'; document.getElementById('dbl36Run').click();
  const dblBad=document.getElementById('dbl36Out').innerText;
  document.getElementById('ffpe36Run').click();
  const ffpe=document.getElementById('ffpe36Out').innerText;
  document.getElementById('ffpe36Ct').value='40'; document.getElementById('ffpe36Low').value='10';
  document.getElementById('ffpe36Fwd').value='20'; document.getElementById('ffpe36Rev').value='20';
  document.getElementById('ffpe36Run').click();
  const ffpeOk=document.getElementById('ffpe36Out').innerText;
  document.getElementById('ffpe36Low').value='50'; document.getElementById('ffpe36Run').click();
  const ffpeBad=document.getElementById('ffpe36Out').innerText;
  document.getElementById('bliss36A').value='80'; document.getElementById('bliss36AB').value='20'; document.getElementById('bliss36Run').click();
  document.getElementById('dbl36Rate').value='8'; document.getElementById('dbl36Rogue').value='10'; document.getElementById('dbl36Run').click();
  document.getElementById('ffpe36Ct').value='120'; document.getElementById('ffpe36Low').value='90';
  document.getElementById('ffpe36Fwd').value='85'; document.getElementById('ffpe36Rev').value='5';
  document.getElementById('ffpe36Run').click();
  document.getElementById('bliss36Export').click(); document.getElementById('dbl36Export').click(); document.getElementById('ffpe36Export').click();
  await new Promise(r=>setTimeout(r,50));
  const texts=[]; for(const b of exported) texts.push(await b.text());
  URL.createObjectURL=orig;
  return {bliss,blissOk,blissBad,dbl,dblOk,dblBad,ffpe,ffpeOk,ffpeBad,exported:texts.join(' ')};
});
t('loop36 Bliss synthetic lethality + doublet + FFPE artefact',
  /Expected double-loss viability under independence 56\.0%/.test(l36.bliss) && /SYNERGY SIGNAL/.test(l36.bliss) && /No clear synergy/.test(l36.blissOk) && /at most 100%/.test(l36.blissBad) &&
  /rogue\+good mixtures about 144/.test(l36.dbl) && /DOUBLET WARNING/.test(l36.dbl) && /modest in this model/.test(l36.dblOk) && /rogue share above 0/.test(l36.dblBad) &&
  /orientation imbalance 94\.4%/.test(l36.ffpe) && /FFPE ARTEFACT WARNING/.test(l36.ffpe) && /No strong artefact pattern/.test(l36.ffpeOk) && /low-VAF C>T no greater/.test(l36.ffpeBad) &&
  l36.exported.includes('bliss-synthetic-lethality-check') && l36.exported.includes('single-cell-doublet-check') && l36.exported.includes('ffpe-deamination-artefact-check'),
  JSON.stringify(l36).slice(0,700));



// loop37 CRISPR depletion + dormant persister + epigenetic clock
const l37 = await ev(async () => {
  const exported=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(b)=>{exported.push(b);return orig(b);};
  document.getElementById('crispr37Run').click();
  const crispr=document.getElementById('crispr37Out').innerText;
  document.getElementById('crispr37Pass').value='1'; document.getElementById('crispr37Run').click();
  const crisprOk=document.getElementById('crispr37Out').innerText;
  document.getElementById('crispr37Pass').value='9'; document.getElementById('crispr37Run').click();
  const crisprBad=document.getElementById('crispr37Out').innerText;
  document.getElementById('persist37Run').click();
  const persist=document.getElementById('persist37Out').innerText;
  document.getElementById('persist37Frac').value='0.001'; document.getElementById('persist37Run').click();
  const persistOk=document.getElementById('persist37Out').innerText;
  document.getElementById('persist37Frac').value='0'; document.getElementById('persist37Run').click();
  const persistBad=document.getElementById('persist37Out').innerText;
  document.getElementById('clock37Run').click();
  const clock=document.getElementById('clock37Out').innerText;
  document.getElementById('clock37Pred').value='51'; document.getElementById('clock37Run').click();
  const clockOk=document.getElementById('clock37Out').innerText;
  document.getElementById('clock37Sd').value='0'; document.getElementById('clock37Run').click();
  const clockBad=document.getElementById('clock37Out').innerText;
  document.getElementById('crispr37Pass').value='3'; document.getElementById('crispr37Run').click();
  document.getElementById('persist37Frac').value='0.1'; document.getElementById('persist37Run').click();
  document.getElementById('clock37Pred').value='58'; document.getElementById('clock37Sd').value='4'; document.getElementById('clock37Run').click();
  document.getElementById('crispr37Export').click(); document.getElementById('persist37Export').click(); document.getElementById('clock37Export').click();
  await new Promise(r=>setTimeout(r,50));
  const texts=[]; for(const b of exported) texts.push(await b.text());
  URL.createObjectURL=orig;
  return {crispr,crisprOk,crisprBad,persist,persistOk,persistBad,clock,clockOk,clockBad,exported:texts.join(' ')};
});
t('loop37 CRISPR depletion + dormant persister + epigenetic clock',
  /Corrected depletion -1\.90 log2/.test(l37.crispr) && /ESSENTIALITY SIGNAL/.test(l37.crispr) && /GUIDE DISCORDANCE WARNING/.test(l37.crisprOk) && /passing guides no greater/.test(l37.crisprBad) &&
  /Dormant seed about 1,000 cells/.test(l37.persist) && /PERSISTER WARNING/.test(l37.persist) && /Dormant seed is small/.test(l37.persistOk) && /dormant fraction above 0/.test(l37.persistBad) &&
  /Acceleration 8\.0 years/.test(l37.clock) && /CLOCK ACCELERATION WARNING/.test(l37.clock) && /Within reference noise/.test(l37.clockOk) && /standard deviation above 0/.test(l37.clockBad) &&
  l37.exported.includes('crispr-guide-depletion-check') && l37.exported.includes('dormant-persister-regrowth-check') && l37.exported.includes('epigenetic-clock-acceleration-check'),
  JSON.stringify(l37).slice(0,700));


// loop38 index hopping + selection sweep + antigen-loss escape
const l38 = await ev(async () => {
  const exported=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(b)=>{exported.push(b);return orig(b);};
  document.getElementById('hop38Run').click();
  const hop=document.getElementById('hop38Out').innerText;
  document.getElementById('hop38Rate').value='0.0001'; document.getElementById('hop38Run').click();
  const hopOk=document.getElementById('hop38Out').innerText;
  document.getElementById('hop38Rate').value='101'; document.getElementById('hop38Run').click();
  const hopBad=document.getElementById('hop38Out').innerText;
  document.getElementById('sweep38Run').click();
  const sweep=document.getElementById('sweep38Out').innerText;
  document.getElementById('sweep38Gen').value='10'; document.getElementById('sweep38Run').click();
  const sweepOk=document.getElementById('sweep38Out').innerText;
  document.getElementById('sweep38Init').value='0'; document.getElementById('sweep38Run').click();
  const sweepBad=document.getElementById('sweep38Out').innerText;
  document.getElementById('escape38Run').click();
  const escape=document.getElementById('escape38Out').innerText;
  document.getElementById('escape38Badge').value='99.9'; document.getElementById('escape38Run').click();
  const escapeOk=document.getElementById('escape38Out').innerText;
  document.getElementById('escape38Kill').value='101'; document.getElementById('escape38Run').click();
  const escapeBad=document.getElementById('escape38Out').innerText;
  document.getElementById('hop38Rate').value='0.1'; document.getElementById('hop38Run').click();
  document.getElementById('sweep38Init').value='1'; document.getElementById('sweep38Gen').value='50'; document.getElementById('sweep38Run').click();
  document.getElementById('escape38Badge').value='90'; document.getElementById('escape38Kill').value='99'; document.getElementById('escape38Run').click();
  document.getElementById('hop38Export').click(); document.getElementById('sweep38Export').click(); document.getElementById('escape38Export').click();
  await new Promise(r=>setTimeout(r,50));
  const texts=[]; for(const b of exported) texts.push(await b.text());
  URL.createObjectURL=orig;
  return {hop,hopOk,hopBad,sweep,sweepOk,sweepBad,escape,escapeOk,escapeBad,exported:texts.join(' ')};
});
t('loop38 index hopping + selection sweep + antigen-loss escape',
  /Expected hopped reads 5,000/.test(l38.hop) && /96\.2%/.test(l38.hop) && /INDEX-HOPPING WARNING/.test(l38.hop) && /modest in this model/.test(l38.hopOk) && /index-hopping rate between/.test(l38.hopBad) &&
  /Final clone share 54\.2%/.test(l38.sweep) && /SELECTION SWEEP WARNING/.test(l38.sweep) && /small minority/.test(l38.sweepOk) && /initial share above 0/.test(l38.sweepBad) &&
  /badge-negative share is 91\.7%/.test(l38.escape) && /ANTIGEN-LOSS ESCAPE WARNING/.test(l38.escape) && /remain a minority/.test(l38.escapeOk) && /kill efficacy between/.test(l38.escapeBad) &&
  l38.exported.includes('index-hopping-check') && l38.exported.includes('selection-sweep-check') && l38.exported.includes('antigen-loss-escape-check'),
  JSON.stringify(l38).slice(0,700));


// loop39 panel breadth + allele-specific expression + repertoire clonality
const l39 = await ev(async () => {
  const exported=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(b)=>{exported.push(b);return orig(b);};
  document.getElementById('panel39Run').click();
  const panel=document.getElementById('panel39Out').innerText;
  document.getElementById('panel39Breadth').value='99'; document.getElementById('panel39Run').click();
  const panelOk=document.getElementById('panel39Out').innerText;
  document.getElementById('panel39Breadth').value='101'; document.getElementById('panel39Run').click();
  const panelBad=document.getElementById('panel39Out').innerText;
  document.getElementById('ase39Run').click();
  const ase=document.getElementById('ase39Out').innerText;
  document.getElementById('ase39Alt').value='38'; document.getElementById('ase39Run').click();
  const aseOk=document.getElementById('ase39Out').innerText;
  document.getElementById('ase39Alt').value='101'; document.getElementById('ase39Run').click();
  const aseBad=document.getElementById('ase39Out').innerText;
  document.getElementById('rep39Run').click();
  const rep=document.getElementById('rep39Out').innerText;
  document.getElementById('rep39Shares').value='20,20,20,20,20'; document.getElementById('rep39Run').click();
  const repOk=document.getElementById('rep39Out').innerText;
  document.getElementById('rep39Shares').value='60,10'; document.getElementById('rep39Run').click();
  const repBad=document.getElementById('rep39Out').innerText;
  document.getElementById('panel39Breadth').value='80'; document.getElementById('panel39Run').click();
  document.getElementById('ase39Alt').value='20'; document.getElementById('ase39Run').click();
  document.getElementById('rep39Shares').value='60,10,10,10,10'; document.getElementById('rep39Run').click();
  document.getElementById('panel39Export').click(); document.getElementById('ase39Export').click(); document.getElementById('rep39Export').click();
  await new Promise(r=>setTimeout(r,50));
  const texts=[]; for(const b of exported) texts.push(await b.text());
  URL.createObjectURL=orig;
  return {panel,panelOk,panelBad,ase,aseOk,aseBad,rep,repOk,repBad,exported:texts.join(' ')};
});
t('loop39 panel breadth + allele-specific expression + repertoire clonality',
  /Effective panel 2\.40 Mb/.test(l39.panel) && /corrected 10\.0/.test(l39.panel) && /PANEL-BREADTH WARNING/.test(l39.panel) && /near complete/.test(l39.panelOk) && /breadth above 0/.test(l39.panelBad) &&
  /RNA VAF 20\.0%/.test(l39.ase) && /expression ratio 0\.50/.test(l39.ase) && /ALLELE-SILENCING WARNING/.test(l39.ase) && /roughly matches/.test(l39.aseOk) && /no less than alt reads/.test(l39.aseBad) &&
  /Top clone 60\.0%/.test(l39.rep) && /clonality 0\.24/.test(l39.rep) && /CLONAL DOMINANCE WARNING/.test(l39.rep) && /fairly diverse/.test(l39.repOk) && /sum to about 100/.test(l39.repBad) &&
  l39.exported.includes('panel-breadth-check') && l39.exported.includes('allele-specific-expression-check') && l39.exported.includes('repertoire-clonality-check'),
  JSON.stringify(l39).slice(0,700));



// loop40 mutational signature + senescence burden + adaptive therapy
const l40 = await ev(async () => {
  const exported=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(b)=>{exported.push(b);return orig(b);};
  document.getElementById('sig40Run').click();
  const sig=document.getElementById('sig40Out').innerText;
  document.getElementById('sig40Share').value='12'; document.getElementById('sig40Run').click();
  const sigOk=document.getElementById('sig40Out').innerText;
  document.getElementById('sig40Bg').value='0'; document.getElementById('sig40Run').click();
  const sigBad=document.getElementById('sig40Out').innerText;
  document.getElementById('sen40Run').click();
  const sen=document.getElementById('sen40Out').innerText;
  document.getElementById('sen40Clear').value='90'; document.getElementById('sen40Run').click();
  const senOk=document.getElementById('sen40Out').innerText;
  document.getElementById('sen40Share').value='0'; document.getElementById('sen40Run').click();
  const senBad=document.getElementById('sen40Out').innerText;
  document.getElementById('adapt40Run').click();
  const adapt=document.getElementById('adapt40Out').innerText;
  document.getElementById('adapt40Sens').value='99'; document.getElementById('adapt40Kill').value='90'; document.getElementById('adapt40Run').click();
  const adaptOk=document.getElementById('adapt40Out').innerText;
  document.getElementById('adapt40Kill').value='101'; document.getElementById('adapt40Run').click();
  const adaptBad=document.getElementById('adapt40Out').innerText;
  document.getElementById('sig40Share').value='40'; document.getElementById('sig40Bg').value='10'; document.getElementById('sig40Run').click();
  document.getElementById('sen40Share').value='15'; document.getElementById('sen40Clear').value='50'; document.getElementById('sen40Run').click();
  document.getElementById('adapt40Sens').value='90'; document.getElementById('adapt40Kill').value='99'; document.getElementById('adapt40Run').click();
  document.getElementById('sig40Export').click(); document.getElementById('sen40Export').click(); document.getElementById('adapt40Export').click();
  await new Promise(r=>setTimeout(r,50));
  const texts=[]; for(const b of exported) texts.push(await b.text());
  URL.createObjectURL=orig;
  return {sig,sigOk,sigBad,sen,senOk,senBad,adapt,adaptOk,adaptBad,exported:texts.join(' ')};
});
t('loop40 mutational signature + senescence burden + adaptive therapy',
  /excess 60\.0/.test(l40.sig) && /enrichment 4\.00x/.test(l40.sig) && /SIGNATURE EXCESS SIGNAL/.test(l40.sig) && /close to background/.test(l40.sigOk) && /background share above 0/.test(l40.sigBad) &&
  /Residual senescent share 7\.5%/.test(l40.sen) && /SASP load index 37\.5/.test(l40.sen) && /SENESCENCE BURDEN WARNING/.test(l40.sen) && /Residual senescent share is small/.test(l40.senOk) && /senescent share above 0/.test(l40.senBad) &&
  /resistant share is 93\.0%/.test(l40.adapt) && /COMPETITIVE-RELEASE WARNING/.test(l40.adapt) && /remain a minority/.test(l40.adaptOk) && /kill between 0 and 100%/.test(l40.adaptBad) &&
  l40.exported.includes('mutational-signature-check') && l40.exported.includes('senescence-burden-check') && l40.exported.includes('adaptive-therapy-check'),
  JSON.stringify(l40).slice(0,700));


// loop41 spatial immune exclusion + BED fractionation + telomere attrition
const l41 = await ev(async () => {
  const exported=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(b)=>{exported.push(b);return orig(b);};
  document.getElementById('spat41Run').click();
  const spat=document.getElementById('spat41Out').innerText;
  document.getElementById('spat41Obs').value='38'; document.getElementById('spat41Run').click();
  const spatOk=document.getElementById('spat41Out').innerText;
  document.getElementById('spat41Obs').value='1001'; document.getElementById('spat41Run').click();
  const spatBad=document.getElementById('spat41Out').innerText;
  document.getElementById('bed41Run').click();
  const bed=document.getElementById('bed41Out').innerText;
  document.getElementById('bed41Fx').value='10'; document.getElementById('bed41Dose').value='3'; document.getElementById('bed41Run').click();
  const bedGap=document.getElementById('bed41Out').innerText;
  document.getElementById('bed41Ab').value='0'; document.getElementById('bed41Run').click();
  const bedBad=document.getElementById('bed41Out').innerText;
  document.getElementById('telo41Run').click();
  const telo=document.getElementById('telo41Out').innerText;
  document.getElementById('telo41Loss').value='40'; document.getElementById('telo41Run').click();
  const teloOk=document.getElementById('telo41Out').innerText;
  document.getElementById('telo41Crit').value='6500'; document.getElementById('telo41Run').click();
  const teloBad=document.getElementById('telo41Out').innerText;
  document.getElementById('spat41Obs').value='10'; document.getElementById('spat41Run').click();
  document.getElementById('bed41Fx').value='30'; document.getElementById('bed41Dose').value='2'; document.getElementById('bed41Ab').value='10'; document.getElementById('bed41Run').click();
  document.getElementById('telo41Loss').value='100'; document.getElementById('telo41Crit').value='4000'; document.getElementById('telo41Run').click();
  document.getElementById('spat41Export').click(); document.getElementById('bed41Export').click(); document.getElementById('telo41Export').click();
  await new Promise(r=>setTimeout(r,50));
  const texts=[]; for(const b of exported) texts.push(await b.text());
  URL.createObjectURL=orig;
  return {spat,spatOk,spatBad,bed,bedGap,bedBad,telo,teloOk,teloBad,exported:texts.join(' ')};
});
t('loop41 spatial exclusion + BED fractionation + telomere attrition',
  /vs 40\.0 expected/.test(l41.spat) && /ratio 0\.25/.test(l41.spat) && /IMMUNE EXCLUSION WARNING/.test(l41.spat) && /close to random mixing/.test(l41.spatOk) && /observed pairs between 0/.test(l41.spatBad) &&
  /BED 72\.0 Gy, EQD2 60\.0 Gy/.test(l41.bed) && /matches the reference/.test(l41.bed) && /EQD2 32\.5 Gy/.test(l41.bedGap) && /FRACTIONATION GAP WARNING/.test(l41.bedGap) && /alpha\/beta ratio above 0/.test(l41.bedBad) &&
  /25\.0 years to critical/.test(l41.telo) && /TELOMERE FUSE WARNING/.test(l41.telo) && /long fuse remains/.test(l41.teloOk) && /critical length at least 0/.test(l41.teloBad) &&
  l41.exported.includes('spatial-immune-exclusion-check') && l41.exported.includes('bed-fractionation-check') && l41.exported.includes('telomere-attrition-check'),
  JSON.stringify(l41).slice(0,700));


// loop42 HRD scar + ADC bystander + heteroplasmy threshold
const l42 = await ev(async () => {
  const exported=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(b)=>{exported.push(b);return orig(b);};
  document.getElementById('hrd42Run').click();
  const hrd=document.getElementById('hrd42Out').innerText;
  document.getElementById('hrd42Loh').value='10'; document.getElementById('hrd42Tai').value='10'; document.getElementById('hrd42Lst').value='10'; document.getElementById('hrd42Run').click();
  const hrdOk=document.getElementById('hrd42Out').innerText;
  document.getElementById('hrd42Cut').value='0'; document.getElementById('hrd42Run').click();
  const hrdBad=document.getElementById('hrd42Out').innerText;
  document.getElementById('adc42Run').click();
  const adc=document.getElementById('adc42Out').innerText;
  document.getElementById('adc42Antigen').value='90'; document.getElementById('adc42Intern').value='90'; document.getElementById('adc42Run').click();
  const adcOk=document.getElementById('adc42Out').innerText;
  document.getElementById('adc42Antigen').value='101'; document.getElementById('adc42Run').click();
  const adcBad=document.getElementById('adc42Out').innerText;
  document.getElementById('mito42Run').click();
  const mito=document.getElementById('mito42Out').innerText;
  document.getElementById('mito42Drift').value='0.2'; document.getElementById('mito42Run').click();
  const mitoOk=document.getElementById('mito42Out').innerText;
  document.getElementById('mito42Share').value='101'; document.getElementById('mito42Run').click();
  const mitoBad=document.getElementById('mito42Out').innerText;
  document.getElementById('hrd42Loh').value='15'; document.getElementById('hrd42Tai').value='14'; document.getElementById('hrd42Lst').value='16'; document.getElementById('hrd42Cut').value='42'; document.getElementById('hrd42Run').click();
  document.getElementById('adc42Antigen').value='40'; document.getElementById('adc42Intern').value='50'; document.getElementById('adc42Run').click();
  document.getElementById('mito42Share').value='70'; document.getElementById('mito42Drift').value='1'; document.getElementById('mito42Run').click();
  document.getElementById('hrd42Export').click(); document.getElementById('adc42Export').click(); document.getElementById('mito42Export').click();
  await new Promise(r=>setTimeout(r,50));
  const texts=[]; for(const b of exported) texts.push(await b.text());
  URL.createObjectURL=orig;
  return {hrd,hrdOk,hrdBad,adc,adcOk,adcBad,mito,mitoOk,mitoBad,exported:texts.join(' ')};
});
t('loop42 HRD scar + ADC bystander + heteroplasmy threshold',
  /Combined scar score 45\.0/.test(l42.hrd) && /HRD SCAR SIGNAL/.test(l42.hrd) && /below the cutoff/.test(l42.hrdOk) && /HRD cutoff above 0/.test(l42.hrdBad) &&
  /Direct hits 20\.0%/.test(l42.adc) && /covered 48\.8%/.test(l42.adc) && /ADC COVERAGE WARNING/.test(l42.adc) && /at least 90%/.test(l42.adcOk) && /at most 100%/.test(l42.adcBad) &&
  /about 10\.0 years/.test(l42.mito) && /HETEROPLASMY WARNING/.test(l42.mito) && /decades away/.test(l42.mitoOk) && /between 0 and 100%/.test(l42.mitoBad) &&
  l42.exported.includes('hrd-scar-check') && l42.exported.includes('adc-bystander-check') && l42.exported.includes('heteroplasmy-threshold-check'),
  JSON.stringify(l42).slice(0,700));

// loop43 MSI + CAR-T persistence + proteostasis balance
const l43 = await ev(async () => {
  const exported=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(b)=>{exported.push(b);return orig(b);};
  document.getElementById('msi43Run').click();
  const msi=document.getElementById('msi43Out').innerText;
  document.getElementById('msi43Unstable').value='0'; document.getElementById('msi43Run').click();
  const msiOk=document.getElementById('msi43Out').innerText;
  document.getElementById('msi43Unstable').value='6'; document.getElementById('msi43Run').click();
  const msiBad=document.getElementById('msi43Out').innerText;
  document.getElementById('car43Run').click();
  const car=document.getElementById('car43Out').innerText;
  document.getElementById('car43Expansion').value='5'; document.getElementById('car43Run').click();
  const carBad2=document.getElementById('car43Out').innerText;
  document.getElementById('car43HalfLife').value='0'; document.getElementById('car43Run').click();
  const carBad=document.getElementById('car43Out').innerText;
  document.getElementById('pro43Run').click();
  const pro=document.getElementById('pro43Out').innerText;
  document.getElementById('pro43Clearance').value='5'; document.getElementById('pro43Run').click();
  const proOk=document.getElementById('pro43Out').innerText;
  document.getElementById('pro43Clearance').value='0'; document.getElementById('pro43Run').click();
  const proBad=document.getElementById('pro43Out').innerText;
  document.getElementById('msi43Unstable').value='3'; document.getElementById('msi43Run').click();
  document.getElementById('car43Expansion').value='100'; document.getElementById('car43HalfLife').value='14'; document.getElementById('car43Run').click();
  document.getElementById('pro43Clearance').value='2'; document.getElementById('pro43Run').click();
  document.getElementById('msi43Export').click(); document.getElementById('car43Export').click(); document.getElementById('pro43Export').click();
  await new Promise(r=>setTimeout(r,50));
  const texts=[]; for(const b of exported) texts.push(await b.text());
  URL.createObjectURL=orig;
  return {msi,msiOk,msiBad,car,carBad2,carBad,pro,proOk,proBad,exported:texts.join(' ')};
});
t('loop43 MSI + CAR-T persistence + proteostasis balance',
  /Unstable share 60\.0%/.test(l43.msi) && /MSI-H SIGNAL/.test(l43.msi) && /Microsatellite-stable/.test(l43.msiOk) && /unstable markers between 0/.test(l43.msiBad) &&
  /above threshold for 46\.5 days/.test(l43.car) && /over a month/.test(l43.car) && /never reaches the effective threshold/.test(l43.carBad2) && /half-life days and threshold/.test(l43.carBad) &&
  /Steady-state load 5000/.test(l43.pro) && /crossed in 69\.3 days/.test(l43.pro) && /PROTEOSTASIS WARNING/.test(l43.pro) && /Clearance wins/.test(l43.proOk) && /clearance between 0 and 100%/.test(l43.proBad) &&
  l43.exported.includes('msi-dmmr-check') && l43.exported.includes('car-t-persistence-check') && l43.exported.includes('proteostasis-balance-check'),
  JSON.stringify(l43).slice(0,700));

// loop44 fragmentomics + Loewe combination + hypoxia diffusion
const l44 = await ev(async () => {
  const exported=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(b)=>{exported.push(b);return orig(b);};
  document.getElementById('frag44Run').click();
  const frag=document.getElementById('frag44Out').innerText;
  document.getElementById('frag44Observed').value='18'; document.getElementById('frag44Run').click();
  const fragBad2=document.getElementById('frag44Out').innerText;
  document.getElementById('frag44Tumour').value='20'; document.getElementById('frag44Run').click();
  const fragBad=document.getElementById('frag44Out').innerText;
  document.getElementById('loewe44Run').click();
  const loewe=document.getElementById('loewe44Out').innerText;
  document.getElementById('loewe44DoseA').value='60'; document.getElementById('loewe44DoseB').value='60'; document.getElementById('loewe44Run').click();
  const loeweBad2=document.getElementById('loewe44Out').innerText;
  document.getElementById('loewe44AloneA').value='0'; document.getElementById('loewe44Run').click();
  const loeweBad=document.getElementById('loewe44Out').innerText;
  document.getElementById('hyp44Run').click();
  const hyp=document.getElementById('hyp44Out').innerText;
  document.getElementById('hyp44Spacing').value='180'; document.getElementById('hyp44Run').click();
  const hypOk=document.getElementById('hyp44Out').innerText;
  document.getElementById('hyp44Spacing').value='0'; document.getElementById('hyp44Run').click();
  const hypBad=document.getElementById('hyp44Out').innerText;
  document.getElementById('frag44Observed').value='28'; document.getElementById('frag44Tumour').value='60'; document.getElementById('frag44Run').click();
  document.getElementById('loewe44DoseA').value='30'; document.getElementById('loewe44DoseB').value='40'; document.getElementById('loewe44AloneA').value='100'; document.getElementById('loewe44Run').click();
  document.getElementById('hyp44Spacing').value='400'; document.getElementById('hyp44Run').click();
  document.getElementById('frag44Export').click(); document.getElementById('loewe44Export').click(); document.getElementById('hyp44Export').click();
  await new Promise(r=>setTimeout(r,50));
  const texts=[]; for(const b of exported) texts.push(await b.text());
  URL.createObjectURL=orig;
  return {frag,fragBad2,fragBad,loewe,loeweBad2,loeweBad,hyp,hypOk,hypBad,exported:texts.join(' ')};
});
t('loop44 fragmentomics + Loewe combination + hypoxia diffusion',
  /Estimated rogue cfDNA share 20\.0%/.test(l44.frag) && /about 2000 of 10000 fragments/.test(l44.frag) && /FRAGMENTOMICS WARNING/.test(l44.fragBad2) && /rogue short share above the good-cell share/.test(l44.fragBad) &&
  /Combination index 0\.70/.test(l44.loewe) && /SYNERGY SIGNAL/.test(l44.loewe) && /Combination index 1\.20/.test(l44.loeweBad2) && /ANTAGONISM WARNING/.test(l44.loeweBad2) && /alone doses above 0/.test(l44.loeweBad) &&
  /Hypoxic share 50\.0%/.test(l44.hyp) && /HYPOXIA WARNING/.test(l44.hyp) && /Hypoxic share 0\.0%/.test(l44.hypOk) && /Oxygen reaches nearly/.test(l44.hypOk) && /vessel spacing, oxygen reach/.test(l44.hypBad) &&
  l44.exported.includes('cfdna-fragmentomics-check') && l44.exported.includes('loewe-combination-check') && l44.exported.includes('hypoxia-diffusion-check'),
  JSON.stringify(l44).slice(0,700));


// loop45 genome doubling + epitope escape + polygenic transport
const l45 = await ev(async () => {
  const exported=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(b)=>{exported.push(b);return orig(b);};
  document.getElementById('wgd45Run').click();
  const wgd=document.getElementById('wgd45Out').innerText;
  document.getElementById('wgd45Ploidy').value='2.1'; document.getElementById('wgd45Major').value='10'; document.getElementById('wgd45Run').click();
  const wgdOk=document.getElementById('wgd45Out').innerText;
  document.getElementById('wgd45Purity').value='0'; document.getElementById('wgd45Run').click();
  const wgdBad=document.getElementById('wgd45Out').innerText;
  document.getElementById('epi45Run').click();
  const epi=document.getElementById('epi45Out').innerText;
  document.getElementById('epi45Badges').value='3'; document.getElementById('epi45Run').click();
  const epiOk=document.getElementById('epi45Out').innerText;
  document.getElementById('epi45Prob').value='1'; document.getElementById('epi45Run').click();
  const epiBad=document.getElementById('epi45Out').innerText;
  document.getElementById('prs45Run').click();
  const prs=document.getElementById('prs45Out').innerText;
  document.getElementById('prs45Target').value='9'; document.getElementById('prs45Slope').value='0.95'; document.getElementById('prs45Run').click();
  const prsOk=document.getElementById('prs45Out').innerText;
  document.getElementById('prs45Discovery').value='0'; document.getElementById('prs45Run').click();
  const prsBad=document.getElementById('prs45Out').innerText;
  document.getElementById('wgd45Ploidy').value='3.6'; document.getElementById('wgd45Major').value='55'; document.getElementById('wgd45Purity').value='60'; document.getElementById('wgd45Run').click();
  document.getElementById('epi45Prob').value='0.000001'; document.getElementById('epi45Badges').value='1'; document.getElementById('epi45Run').click();
  document.getElementById('prs45Discovery').value='10'; document.getElementById('prs45Target').value='4'; document.getElementById('prs45Slope').value='0.6'; document.getElementById('prs45Run').click();
  document.getElementById('wgd45Export').click(); document.getElementById('epi45Export').click(); document.getElementById('prs45Export').click();
  await new Promise(r=>setTimeout(r,50));
  const texts=[]; for(const b of exported) texts.push(await b.text());
  URL.createObjectURL=orig;
  return {wgd,wgdOk,wgdBad,epi,epiOk,epiBad,prs,prsOk,prsBad,exported:texts.join(' ')};
});
t('loop45 genome doubling + epitope escape + polygenic transport',
  /Ploidy 3\.6/.test(l45.wgd) && /55\.0% of the genome/.test(l45.wgd) && /WGD SIGNAL/.test(l45.wgd) && /No doubling signal/.test(l45.wgdOk) && /tumour purity between 0 and 100%/.test(l45.wgdBad) &&
  /Expected badge-free escape cells 1\.00e\+3/.test(l45.epi) && /ESCAPE WARNING/.test(l45.epi) && /1\.00e-9/.test(l45.epiOk) && /escape probability between 0 and 1/.test(l45.epiBad) &&
  /Transport ratio 0\.40/.test(l45.prs) && /TRANSPORT WARNING/.test(l45.prs) && /Transport looks preserved/.test(l45.prsOk) && /discovery variance explained between 0 and 100%/.test(l45.prsBad) &&
  l45.exported.includes('whole-genome-doubling-check') && l45.exported.includes('epitope-escape-check') && l45.exported.includes('polygenic-risk-transport-check'),
  JSON.stringify(l45).slice(0,700));


// loop46 PD-L1 scores + receptor occupancy + stem-cell drift
const l46 = await ev(async () => {
  const exported=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(b)=>{exported.push(b);return orig(b);};
  document.getElementById('pdl46Run').click();
  const pdl=document.getElementById('pdl46Out').innerText;
  document.getElementById('pdl46Immune').value='2'; document.getElementById('pdl46Run').click();
  const pdlOk=document.getElementById('pdl46Out').innerText;
  document.getElementById('pdl46Tumour').value='101'; document.getElementById('pdl46Run').click();
  const pdlBad=document.getElementById('pdl46Out').innerText;
  document.getElementById('occ46Run').click();
  const occ=document.getElementById('occ46Out').innerText;
  document.getElementById('occ46Trough').value='50'; document.getElementById('occ46Run').click();
  const occOk=document.getElementById('occ46Out').innerText;
  document.getElementById('occ46Kd').value='0'; document.getElementById('occ46Run').click();
  const occBad=document.getElementById('occ46Out').innerText;
  document.getElementById('drift46Run').click();
  const drift=document.getElementById('drift46Out').innerText;
  document.getElementById('drift46Pool').value='10000'; document.getElementById('drift46Run').click();
  const driftOk=document.getElementById('drift46Out').innerText;
  document.getElementById('drift46Share').value='0'; document.getElementById('drift46Run').click();
  const driftBad=document.getElementById('drift46Out').innerText;
  document.getElementById('pdl46Tumour').value='30'; document.getElementById('pdl46Immune').value='20'; document.getElementById('pdl46Run').click();
  document.getElementById('occ46Trough').value='2'; document.getElementById('occ46Kd').value='10'; document.getElementById('occ46Run').click();
  document.getElementById('drift46Pool').value='100'; document.getElementById('drift46Share').value='10'; document.getElementById('drift46Run').click();
  document.getElementById('pdl46Export').click(); document.getElementById('occ46Export').click(); document.getElementById('drift46Export').click();
  await new Promise(r=>setTimeout(r,50));
  const texts=[]; for(const b of exported) texts.push(await b.text());
  URL.createObjectURL=orig;
  return {pdl,pdlOk,pdlBad,occ,occOk,occBad,drift,driftOk,driftBad,exported:texts.join(' ')};
});
t('loop46 PD-L1 scores + receptor occupancy + stem-cell drift',
  /TPS 30\.0%, CPS 50\.0, gap 20\.0 points/.test(l46.pdl) && /CPS-TPS GAP WARNING/.test(l46.pdl) && /roughly agree/.test(l46.pdlOk) && /no more than viable tumour cells/.test(l46.pdlBad) &&
  /Peak occupancy 90\.0%, trough occupancy 16\.7%/.test(l46.occ) && /needed for target 40\.0 nM/.test(l46.occ) && /OCCUPANCY GAP WARNING/.test(l46.occ) && /holds at or above target/.test(l46.occOk) && /Kd above 0/.test(l46.occBad) &&
  /Neutral fixation probability 10\.0%/.test(l46.drift) && /3\.0 points per generation/.test(l46.drift) && /23\.9 points after 100 generations/.test(l46.drift) && /DRIFT WARNING/.test(l46.drift) && /Drift stays modest/.test(l46.driftOk) && /mutant share between 0 and 100%/.test(l46.driftBad) &&
  l46.exported.includes('pdl1-cps-tps-check') && l46.exported.includes('receptor-occupancy-check') && l46.exported.includes('stem-cell-drift-check'),
  JSON.stringify(l46).slice(0,700));


// loop47 Ki-67 hotspot + efflux pump + grip reserve
const l47 = await ev(async () => {
  const exported=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(b)=>{exported.push(b);return orig(b);};
  document.getElementById('ki47Run').click();
  const ki=document.getElementById('ki47Out').innerText;
  document.getElementById('ki47Hot').value='32'; document.getElementById('ki47Run').click();
  const kiOk=document.getElementById('ki47Out').innerText;
  document.getElementById('ki47Pos').value='1001'; document.getElementById('ki47Run').click();
  const kiBad=document.getElementById('ki47Out').innerText;
  document.getElementById('eff47Run').click();
  const eff=document.getElementById('eff47Out').innerText;
  document.getElementById('eff47Block').value='90'; document.getElementById('eff47Run').click();
  const effOk=document.getElementById('eff47Out').innerText;
  document.getElementById('eff47Fold').value='-1'; document.getElementById('eff47Run').click();
  const effBad=document.getElementById('eff47Out').innerText;
  document.getElementById('grip47Run').click();
  const grip=document.getElementById('grip47Out').innerText;
  document.getElementById('grip47Loss').value='0.1'; document.getElementById('grip47Run').click();
  const gripOk=document.getElementById('grip47Out').innerText;
  document.getElementById('grip47Floor').value='28'; document.getElementById('grip47Run').click();
  const gripBad=document.getElementById('grip47Out').innerText;
  document.getElementById('ki47Pos').value='300'; document.getElementById('ki47Hot').value='45'; document.getElementById('ki47Run').click();
  document.getElementById('eff47Fold').value='9'; document.getElementById('eff47Block').value='0'; document.getElementById('eff47Run').click();
  document.getElementById('grip47Floor').value='20'; document.getElementById('grip47Loss').value='0.5'; document.getElementById('grip47Run').click();
  document.getElementById('ki47Export').click(); document.getElementById('eff47Export').click(); document.getElementById('grip47Export').click();
  await new Promise(r=>setTimeout(r,50));
  const texts=[]; for(const b of exported) texts.push(await b.text());
  URL.createObjectURL=orig;
  return {ki,kiOk,kiBad,eff,effOk,effBad,grip,gripOk,gripBad,exported:texts.join(' ')};
});
t('loop47 Ki-67 hotspot + efflux pump + grip reserve',
  /Average Ki-67 30\.0%, hotspot 45\.0%, ratio 1\.50x/.test(l47.ki) && /HOTSPOT WARNING/.test(l47.ki) && /roughly agree/.test(l47.kiOk) && /no more than total cells/.test(l47.kiBad) &&
  /Inside concentration 10\.0 nM/.test(l47.eff) && /outside needed for target 500\.0 nM/.test(l47.eff) && /EFFLUX WARNING/.test(l47.eff) && /holds at or above target/.test(l47.effOk) && /non-negative outside/.test(l47.effBad) &&
  /Reserve 8\.0 kg, about 16\.0 years/.test(l47.grip) && /RESERVE WARNING/.test(l47.grip) && /many decades/.test(l47.gripOk) && /above the weakness threshold/.test(l47.gripBad) &&
  l47.exported.includes('ki67-hotspot-check') && l47.exported.includes('efflux-pump-check') && l47.exported.includes('grip-strength-reserve-check'),
  JSON.stringify(l47).slice(0,700));


// loop48 PET partial-volume + blood-brain barrier + VO2max reserve
const l48 = await ev(async () => {
  const exported=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(b)=>{exported.push(b);return orig(b);};
  document.getElementById('suv48Run').click();
  const suv=document.getElementById('suv48Out').innerText;
  document.getElementById('suv48Size').value='20'; document.getElementById('suv48Run').click();
  const suvOk=document.getElementById('suv48Out').innerText;
  document.getElementById('suv48Size').value='0'; document.getElementById('suv48Run').click();
  const suvBad=document.getElementById('suv48Out').innerText;
  document.getElementById('bbb48Run').click();
  const bbb=document.getElementById('bbb48Out').innerText;
  document.getElementById('bbb48Kp').value='1'; document.getElementById('bbb48Run').click();
  const bbbOk=document.getElementById('bbb48Out').innerText;
  document.getElementById('bbb48Unbound').value='101'; document.getElementById('bbb48Run').click();
  const bbbBad=document.getElementById('bbb48Out').innerText;
  document.getElementById('vo48Run').click();
  const vo=document.getElementById('vo48Out').innerText;
  document.getElementById('vo48Decline').value='0.5'; document.getElementById('vo48Run').click();
  const voOk=document.getElementById('vo48Out').innerText;
  document.getElementById('vo48Floor').value='28'; document.getElementById('vo48Run').click();
  const voBad=document.getElementById('vo48Out').innerText;
  document.getElementById('suv48Size').value='8'; document.getElementById('suv48Run').click();
  document.getElementById('bbb48Kp').value='0.1'; document.getElementById('bbb48Unbound').value='5'; document.getElementById('bbb48Run').click();
  document.getElementById('vo48Floor').value='18'; document.getElementById('vo48Decline').value='1.5'; document.getElementById('vo48Run').click();
  document.getElementById('suv48Export').click(); document.getElementById('bbb48Export').click(); document.getElementById('vo48Export').click();
  await new Promise(r=>setTimeout(r,50));
  const texts=[]; for(const b of exported) texts.push(await b.text());
  URL.createObjectURL=orig;
  return {suv,suvOk,suvBad,bbb,bbbOk,bbbBad,vo,voOk,voBad,exported:texts.join(' ')};
});
t('loop48 PET partial-volume + blood-brain barrier + VO2max reserve',
  /Recovery coefficient 0\.64, corrected SUV 6\.25/.test(l48.suv) && /PARTIAL-VOLUME WARNING/.test(l48.suv) && /close to 1/.test(l48.suvOk) && /diameter above 0/.test(l48.suvBad) &&
  /Brain unbound concentration 5\.0 nM/.test(l48.bbb) && /plasma needed for target 10000 nM/.test(l48.bbb) && /BARRIER WARNING/.test(l48.bbb) && /holds at or above target/.test(l48.bbbOk) && /unbound fraction between 0 and 100%/.test(l48.bbbBad) &&
  /About 29\.2 years/.test(l48.vo) && /RESERVE WARNING/.test(l48.vo) && /many decades/.test(l48.voOk) && /above the independence threshold/.test(l48.voBad) &&
  l48.exported.includes('pet-partial-volume-check') && l48.exported.includes('blood-brain-barrier-check') && l48.exported.includes('vo2max-reserve-check'),
  JSON.stringify(l48).slice(0,700));


// loop49 HER2 ISH + radioligand dosimetry + gait-speed reserve
const l49 = await ev(async () => {
  const exported=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(b)=>{exported.push(b);return orig(b);};
  document.getElementById('her49Run').click();
  const her=document.getElementById('her49Out').innerText;
  document.getElementById('her49Her2').value='6'; document.getElementById('her49Cep').value='4'; document.getElementById('her49Run').click();
  const herEq=document.getElementById('her49Out').innerText;
  document.getElementById('her49Cep').value='0'; document.getElementById('her49Run').click();
  const herBad=document.getElementById('her49Out').innerText;
  document.getElementById('rad49Run').click();
  const rad=document.getElementById('rad49Out').innerText;
  document.getElementById('rad49Uptake').value='10'; document.getElementById('rad49Run').click();
  const radOk=document.getElementById('rad49Out').innerText;
  document.getElementById('rad49Uptake').value='101'; document.getElementById('rad49Run').click();
  const radBad=document.getElementById('rad49Out').innerText;
  document.getElementById('gait49Run').click();
  const gait=document.getElementById('gait49Out').innerText;
  document.getElementById('gait49Decline').value='0.003'; document.getElementById('gait49Run').click();
  const gaitOk=document.getElementById('gait49Out').innerText;
  document.getElementById('gait49Floor').value='1.1'; document.getElementById('gait49Run').click();
  const gaitBad=document.getElementById('gait49Out').innerText;
  document.getElementById('her49Her2').value='4.5'; document.getElementById('her49Cep').value='2'; document.getElementById('her49Run').click();
  document.getElementById('rad49Uptake').value='1'; document.getElementById('rad49Run').click();
  document.getElementById('gait49Floor').value='0.8'; document.getElementById('gait49Decline').value='0.01'; document.getElementById('gait49Run').click();
  document.getElementById('her49Export').click(); document.getElementById('rad49Export').click(); document.getElementById('gait49Export').click();
  await new Promise(r=>setTimeout(r,50));
  const texts=[]; for(const b of exported) texts.push(await b.text());
  URL.createObjectURL=orig;
  return {her,herEq,herBad,rad,radOk,radBad,gait,gaitOk,gaitBad,exported:texts.join(' ')};
});
t('loop49 HER2 ISH + radioligand dosimetry + gait-speed reserve',
  /HER2\/CEP17 ratio 2\.25/.test(l49.her) && /AMPLIFICATION SIGNAL/.test(l49.her) && /EQUIVOCAL ZONE WARNING/.test(l49.herEq) && /CEP17 signals above 0/.test(l49.herBad) &&
  /Absorbed dose 12\.3 Gy/.test(l49.rad) && /activity needed for target 30\.0 GBq/.test(l49.rad) && /DOSIMETRY WARNING/.test(l49.rad) && /holds at or above target/.test(l49.radOk) && /uptake between 0 and 100%/.test(l49.radBad) &&
  /about 30\.0 years/.test(l49.gait) && /RESERVE WARNING/.test(l49.gait) && /many decades/.test(l49.gaitOk) && /above the independence threshold/.test(l49.gaitBad) &&
  l49.exported.includes('her2-ish-check') && l49.exported.includes('radioligand-dosimetry-check') && l49.exported.includes('gait-speed-reserve-check'),
  JSON.stringify(l49).slice(0,700));


// loop50 ER Allred + relative dose intensity + bone-density reserve
const l50 = await ev(async () => {
  const exported=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(b)=>{exported.push(b);return orig(b);};
  document.getElementById('all50Run').click();
  const all=document.getElementById('all50Out').innerText;
  document.getElementById('all50Prop').value='0'; document.getElementById('all50Int').value='2'; document.getElementById('all50Run').click();
  const allBad2=document.getElementById('all50Out').innerText;
  document.getElementById('all50Prop').value='6'; document.getElementById('all50Run').click();
  const allBad=document.getElementById('all50Out').innerText;
  document.getElementById('rdi50Run').click();
  const rdi=document.getElementById('rdi50Out').innerText;
  document.getElementById('rdi50Delivered').value='570'; document.getElementById('rdi50Actual').value='12'; document.getElementById('rdi50Run').click();
  const rdiOk=document.getElementById('rdi50Out').innerText;
  document.getElementById('rdi50Planned').value='0'; document.getElementById('rdi50Run').click();
  const rdiBad=document.getElementById('rdi50Out').innerText;
  document.getElementById('bone50Run').click();
  const bone=document.getElementById('bone50Out').innerText;
  document.getElementById('bone50Loss').value='0.02'; document.getElementById('bone50Run').click();
  const boneOk=document.getElementById('bone50Out').innerText;
  document.getElementById('bone50Floor').value='-1'; document.getElementById('bone50Run').click();
  const boneBad=document.getElementById('bone50Out').innerText;
  document.getElementById('all50Prop').value='4'; document.getElementById('all50Int').value='2'; document.getElementById('all50Run').click();
  document.getElementById('rdi50Planned').value='600'; document.getElementById('rdi50Delivered').value='450'; document.getElementById('rdi50Actual').value='15'; document.getElementById('rdi50Run').click();
  document.getElementById('bone50Floor').value='-2.5'; document.getElementById('bone50Loss').value='0.05'; document.getElementById('bone50Run').click();
  document.getElementById('all50Export').click(); document.getElementById('rdi50Export').click(); document.getElementById('bone50Export').click();
  await new Promise(r=>setTimeout(r,50));
  const texts=[]; for(const b of exported) texts.push(await b.text());
  URL.createObjectURL=orig;
  return {all,allBad2,allBad,rdi,rdiOk,rdiBad,bone,boneOk,boneBad,exported:texts.join(' ')};
});
t('loop50 ER Allred + relative dose intensity + bone-density reserve',
  /Allred total 6 of 8/.test(l50.all) && /POSITIVE SIGNAL/.test(l50.all) && /INCONSISTENT SCORE WARNING/.test(l50.allBad2) && /proportion score between 0 and 5/.test(l50.allBad) &&
  /Relative dose intensity 60\.0%/.test(l50.rdi) && /DOSE-INTENSITY WARNING/.test(l50.rdi) && /holds at or above 85%/.test(l50.rdiOk) && /planned dose and planned\/actual weeks above 0/.test(l50.rdiBad) &&
  /about 30\.0 years/.test(l50.bone) && /RESERVE WARNING/.test(l50.bone) && /many decades/.test(l50.boneOk) && /above the threshold/.test(l50.boneBad) &&
  l50.exported.includes('er-allred-check') && l50.exported.includes('relative-dose-intensity-check') && l50.exported.includes('bone-density-reserve-check'),
  JSON.stringify(l50).slice(0,700));



// loop51 Gleason + stromal penetration + kidney reserve
const l51 = await ev(async () => {
  const exported=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(b)=>{exported.push(b);return orig(b);};
  document.getElementById('gle51Run').click();
  const gle=document.getElementById('gle51Out').innerText;
  document.getElementById('gle51Primary').value='3'; document.getElementById('gle51Secondary').value='4'; document.getElementById('gle51Run').click();
  const gleOk=document.getElementById('gle51Out').innerText;
  document.getElementById('gle51Primary').value='2'; document.getElementById('gle51Run').click();
  const gleBad=document.getElementById('gle51Out').innerText;
  document.getElementById('pen51Run').click();
  const pen=document.getElementById('pen51Out').innerText;
  document.getElementById('pen51D').value='1'; document.getElementById('pen51Run').click();
  const penOk=document.getElementById('pen51Out').innerText;
  document.getElementById('pen51D').value='0'; document.getElementById('pen51Run').click();
  const penBad=document.getElementById('pen51Out').innerText;
  document.getElementById('kid51Run').click();
  const kid=document.getElementById('kid51Out').innerText;
  document.getElementById('kid51Loss').value='0.5'; document.getElementById('kid51Run').click();
  const kidOk=document.getElementById('kid51Out').innerText;
  document.getElementById('kid51Floor').value='75'; document.getElementById('kid51Run').click();
  const kidBad=document.getElementById('kid51Out').innerText;
  document.getElementById('gle51Primary').value='4'; document.getElementById('gle51Secondary').value='3'; document.getElementById('gle51Run').click();
  document.getElementById('pen51D').value='0.1'; document.getElementById('pen51Run').click();
  document.getElementById('kid51Floor').value='30'; document.getElementById('kid51Loss').value='1.5'; document.getElementById('kid51Run').click();
  document.getElementById('gle51Export').click(); document.getElementById('pen51Export').click(); document.getElementById('kid51Export').click();
  await new Promise(r=>setTimeout(r,50));
  const texts=[]; for(const b of exported) texts.push(await b.text());
  URL.createObjectURL=orig;
  return {gle,gleOk,gleBad,pen,penOk,penBad,kid,kidOk,kidBad,exported:texts.join(' ')};
});
t('loop51 Gleason + stromal penetration + kidney reserve',
  /Gleason 4\+3 = 7, grade group 3/.test(l51.gle) && /ORDER MATTERS WARNING/.test(l51.gle) && /grade group 2/.test(l51.gleOk) && /patterns between 3 and 5/.test(l51.gleBad) &&
  /Diffusion distance 131\.5 um/.test(l51.pen) && /penetrated volume 60\.0%/.test(l51.pen) && /PENETRATION WARNING/.test(l51.pen) && /nearly the whole nest/.test(l51.penOk) && /above 0/.test(l51.penBad) &&
  /about 30\.0 years/.test(l51.kid) && /RESERVE WARNING/.test(l51.kid) && /many decades/.test(l51.kidOk) && /above the threshold/.test(l51.kidBad) &&
  l51.exported.includes('gleason-grade-group-check') && l51.exported.includes('stromal-penetration-check') && l51.exported.includes('kidney-reserve-check'),
  JSON.stringify(l51).slice(0,700));


// loop52 Breslow + endosomal escape + hearing reserve
const l52 = await ev(async () => {
  const exported=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(b)=>{exported.push(b);return orig(b);};
  document.getElementById('bre52Run').click();
  const bre=document.getElementById('bre52Out').innerText;
  document.getElementById('bre52Mm').value='0.8'; document.getElementById('bre52Ulc').value='0'; document.getElementById('bre52Run').click();
  const breOk=document.getElementById('bre52Out').innerText;
  document.getElementById('bre52Mm').value='0'; document.getElementById('bre52Run').click();
  const breBad=document.getElementById('bre52Out').innerText;
  document.getElementById('esc52Run').click();
  const esc=document.getElementById('esc52Out').innerText;
  document.getElementById('esc52Pct').value='10'; document.getElementById('esc52Run').click();
  const escOk=document.getElementById('esc52Out').innerText;
  document.getElementById('esc52Pct').value='101'; document.getElementById('esc52Run').click();
  const escBad=document.getElementById('esc52Out').innerText;
  document.getElementById('hea52Run').click();
  const hea=document.getElementById('hea52Out').innerText;
  document.getElementById('hea52Loss').value='0.2'; document.getElementById('hea52Run').click();
  const heaOk=document.getElementById('hea52Out').innerText;
  document.getElementById('hea52Floor').value='20'; document.getElementById('hea52Run').click();
  const heaBad=document.getElementById('hea52Out').innerText;
  document.getElementById('bre52Mm').value='2.2'; document.getElementById('bre52Ulc').value='1'; document.getElementById('bre52Run').click();
  document.getElementById('esc52Pct').value='1'; document.getElementById('esc52Run').click();
  document.getElementById('hea52Floor').value='40'; document.getElementById('hea52Loss').value='0.7'; document.getElementById('hea52Run').click();
  document.getElementById('bre52Export').click(); document.getElementById('esc52Export').click(); document.getElementById('hea52Export').click();
  await new Promise(r=>setTimeout(r,50));
  const texts=[]; for(const b of exported) texts.push(await b.text());
  URL.createObjectURL=orig;
  return {bre,breOk,breBad,esc,escOk,escBad,hea,heaOk,heaBad,exported:texts.join(' ')};
});
t('loop52 Breslow + endosomal escape + hearing reserve',
  /category T3b/.test(l52.bre) && /DEPTH WARNING/.test(l52.bre) && /category T1a/.test(l52.breOk) && /thickness above 0/.test(l52.breBad) &&
  /Cytosolic copies 100 of 500/.test(l52.esc) && /ESCAPE BOTTLENECK WARNING/.test(l52.esc) && /clear the needed bar/.test(l52.escOk) && /between 0 and 100/.test(l52.escBad) &&
  /about 28\.6 years/.test(l52.hea) && /RESERVE WARNING/.test(l52.hea) && /many decades/.test(l52.heaOk) && /above the current threshold/.test(l52.heaBad) &&
  l52.exported.includes('breslow-thickness-check') && l52.exported.includes('endosomal-escape-check') && l52.exported.includes('hearing-reserve-check'),
  JSON.stringify(l52).slice(0,700));


// loop53 Nottingham + mRNA expression + lung reserve
const l53 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('not53Run').click();
  const not=document.getElementById('not53Out').innerText;
  document.getElementById('not53Tub').value='1'; document.getElementById('not53Nuc').value='1'; document.getElementById('not53Mit').value='1'; document.getElementById('not53Run').click();
  const notOk=document.getElementById('not53Out').innerText;
  document.getElementById('not53Tub').value='4'; document.getElementById('not53Run').click();
  const notBad=document.getElementById('not53Out').innerText;
  document.getElementById('mrna53Run').click();
  const mrna=document.getElementById('mrna53Out').innerText;
  document.getElementById('mrna53Half').value='24'; document.getElementById('mrna53Run').click();
  const mrnaOk=document.getElementById('mrna53Out').innerText;
  document.getElementById('mrna53Half').value='0'; document.getElementById('mrna53Run').click();
  const mrnaBad=document.getElementById('mrna53Out').innerText;
  document.getElementById('lung53Run').click();
  const lung=document.getElementById('lung53Out').innerText;
  document.getElementById('lung53Loss').value='0.02'; document.getElementById('lung53Run').click();
  const lungOk=document.getElementById('lung53Out').innerText;
  document.getElementById('lung53Floor').value='2.8'; document.getElementById('lung53Run').click();
  const lungBad=document.getElementById('lung53Out').innerText;
  document.getElementById('not53Tub').value='3'; document.getElementById('not53Nuc').value='3'; document.getElementById('not53Mit').value='2'; document.getElementById('not53Run').click();
  document.getElementById('mrna53Half').value='6'; document.getElementById('mrna53Run').click();
  document.getElementById('lung53Floor').value='1.0'; document.getElementById('lung53Loss').value='0.06'; document.getElementById('lung53Run').click();
  document.getElementById('not53Export').click(); document.getElementById('mrna53Export').click(); document.getElementById('lung53Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {not,notOk,notBad,mrna,mrnaOk,mrnaBad,lung,lungOk,lungBad,exported:downloads.join(' ')};
});
t('loop53 Nottingham + mRNA expression + lung reserve',
  /total 8 of 9, simplified grade 3/.test(l53.not) && /GRADE WARNING/.test(l53.not) && /simplified grade 1/.test(l53.notOk) && /whole number from 1 to 3/.test(l53.notBad) &&
  /Total proteins 86,562 of 200,000/.test(l53.mrna) && /EXPRESSION WARNING/.test(l53.mrna) && /clears the needed bar/.test(l53.mrnaOk) && /all above 0/.test(l53.mrnaBad) &&
  /about 30\.0 years/.test(l53.lung) && /RESERVE WARNING/.test(l53.lung) && /many decades/.test(l53.lungOk) && /below the current FEV1/.test(l53.lungBad) &&
  l53.exported.includes('nottingham-grade-check') && l53.exported.includes('mrna-expression-check') && l53.exported.includes('lung-reserve-check'),
  JSON.stringify(l53).slice(0,700));


// loop54 mitotic density + nanoparticle liver sink + thymic output
const l54 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('mit54Run').click();
  const mit=document.getElementById('mit54Out').innerText;
  document.getElementById('mit54Count').value='5'; document.getElementById('mit54Run').click();
  const mitOk=document.getElementById('mit54Out').innerText;
  document.getElementById('mit54Diam').value='0'; document.getElementById('mit54Run').click();
  const mitBad=document.getElementById('mit54Out').innerText;
  document.getElementById('nano54Run').click();
  const nano=document.getElementById('nano54Out').innerText;
  document.getElementById('nano54Tumour').value='5'; document.getElementById('nano54Run').click();
  const nanoOk=document.getElementById('nano54Out').innerText;
  document.getElementById('nano54Liver').value='101'; document.getElementById('nano54Run').click();
  const nanoBad=document.getElementById('nano54Out').innerText;
  document.getElementById('thy54Run').click();
  const thy=document.getElementById('thy54Out').innerText;
  document.getElementById('thy54Loss').value='1'; document.getElementById('thy54Run').click();
  const thyOk=document.getElementById('thy54Out').innerText;
  document.getElementById('thy54Floor').value='40'; document.getElementById('thy54Run').click();
  const thyBad=document.getElementById('thy54Out').innerText;
  document.getElementById('mit54Count').value='12'; document.getElementById('mit54Diam').value='0.5'; document.getElementById('mit54Run').click();
  document.getElementById('nano54Liver').value='80'; document.getElementById('nano54Tumour').value='0.5'; document.getElementById('nano54Run').click();
  document.getElementById('thy54Floor').value='10'; document.getElementById('thy54Loss').value='4'; document.getElementById('thy54Run').click();
  document.getElementById('mit54Export').click(); document.getElementById('nano54Export').click(); document.getElementById('thy54Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {mit,mitOk,mitBad,nano,nanoOk,nanoBad,thy,thyOk,thyBad,exported:downloads.join(' ')};
});
t('loop54 mitotic density + nanoparticle liver sink + thymic output',
  /Mitotic density 6\.11 per mm2/.test(l54.mit) && /DENSITY WARNING/.test(l54.mit) && /density 2\.55 per mm2/.test(l54.mitOk) && /field diameter/.test(l54.mitBad) &&
  /Tumour receives 5\.00e\+9 of 2\.00e\+10/.test(l54.nano) && /LIVER-SINK WARNING/.test(l54.nano) && /clears the needed bar/.test(l54.nanoOk) && /within 0 to 100/.test(l54.nanoBad) &&
  /about 34\.0 years/.test(l54.thy) && /OUTPUT WARNING/.test(l54.thy) && /many decades/.test(l54.thyOk) && /below the current naive share/.test(l54.thyBad) &&
  l54.exported.includes('mitotic-density-check') && l54.exported.includes('nanoparticle-liver-sink-check') && l54.exported.includes('thymic-output-check'),
  JSON.stringify(l54).slice(0,700));

// loop55 lymph node ratio + pH partition + muscle reserve
const l55 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('lnr55Run').click();
  const lnr=document.getElementById('lnr55Out').innerText;
  document.getElementById('lnr55Pos').value='2'; document.getElementById('lnr55Total').value='20'; document.getElementById('lnr55Run').click();
  const lnrOk=document.getElementById('lnr55Out').innerText;
  document.getElementById('lnr55Pos').value='25'; document.getElementById('lnr55Run').click();
  const lnrBad=document.getElementById('lnr55Out').innerText;
  document.getElementById('ph55Run').click();
  const ph=document.getElementById('ph55Out').innerText;
  document.getElementById('ph55Pka').value='6'; document.getElementById('ph55Run').click();
  const phOk=document.getElementById('ph55Out').innerText;
  document.getElementById('ph55Tumour').value='15'; document.getElementById('ph55Run').click();
  const phBad=document.getElementById('ph55Out').innerText;
  document.getElementById('mus55Run').click();
  const mus=document.getElementById('mus55Out').innerText;
  document.getElementById('mus55Loss').value='0.3'; document.getElementById('mus55Run').click();
  const musOk=document.getElementById('mus55Out').innerText;
  document.getElementById('mus55Floor').value='28'; document.getElementById('mus55Run').click();
  const musBad=document.getElementById('mus55Out').innerText;
  document.getElementById('lnr55Pos').value='6'; document.getElementById('lnr55Total').value='12'; document.getElementById('lnr55Run').click();
  document.getElementById('ph55Pka').value='8'; document.getElementById('ph55Tumour').value='6.5'; document.getElementById('ph55Run').click();
  document.getElementById('mus55Floor').value='20'; document.getElementById('mus55Loss').value='1'; document.getElementById('mus55Run').click();
  document.getElementById('lnr55Export').click(); document.getElementById('ph55Export').click(); document.getElementById('mus55Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {lnr,lnrOk,lnrBad,ph,phOk,phBad,mus,musOk,musBad,exported:downloads.join(' ')};
});
t('loop55 lymph node ratio + pH partition + muscle reserve',
  /Node ratio 50\.0% \(6 of 12\)/.test(l55.lnr) && /RATIO WARNING/.test(l55.lnr) && /Node ratio 10\.0%/.test(l55.lnrOk) && /not above nodes examined/.test(l55.lnrBad) &&
  /20\.1% in blood vs 3\.1%/.test(l55.ph) && /ACID-TRAP WARNING/.test(l55.ph) && /largely preserved/.test(l55.phOk) && /within 0 to 14/.test(l55.phBad) &&
  /about 33\.5 years/.test(l55.mus) && /RESERVE WARNING/.test(l55.mus) && /many decades/.test(l55.musOk) && /below the current muscle mass/.test(l55.musBad) &&
  l55.exported.includes('lymph-node-ratio-check') && l55.exported.includes('ph-partition-check') && l55.exported.includes('muscle-reserve-check'),
  JSON.stringify(l55).slice(0,700));


// loop56 surgical margin + protein binding + cognitive reserve
const l56 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('mar56Run').click();
  const mar=document.getElementById('mar56Out').innerText;
  document.getElementById('mar56Margin').value='5'; document.getElementById('mar56Size').value='20'; document.getElementById('mar56Run').click();
  const marOk=document.getElementById('mar56Out').innerText;
  document.getElementById('mar56Margin').value='-1'; document.getElementById('mar56Run').click();
  const marBad=document.getElementById('mar56Out').innerText;
  document.getElementById('bind56Run').click();
  const bind=document.getElementById('bind56Out').innerText;
  document.getElementById('bind56Bound').value='90'; document.getElementById('bind56Run').click();
  const bindOk=document.getElementById('bind56Out').innerText;
  document.getElementById('bind56Bound').value='100'; document.getElementById('bind56Run').click();
  const bindBad=document.getElementById('bind56Out').innerText;
  document.getElementById('cog56Run').click();
  const cog=document.getElementById('cog56Out').innerText;
  document.getElementById('cog56Loss').value='0.05'; document.getElementById('cog56Run').click();
  const cogOk=document.getElementById('cog56Out').innerText;
  document.getElementById('cog56Floor').value='28'; document.getElementById('cog56Run').click();
  const cogBad=document.getElementById('cog56Out').innerText;
  document.getElementById('mar56Margin').value='1'; document.getElementById('mar56Size').value='30'; document.getElementById('mar56Run').click();
  document.getElementById('bind56Bound').value='99'; document.getElementById('bind56Run').click();
  document.getElementById('cog56Floor').value='24'; document.getElementById('cog56Loss').value='0.15'; document.getElementById('cog56Run').click();
  document.getElementById('mar56Export').click(); document.getElementById('bind56Export').click(); document.getElementById('cog56Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {mar,marOk,marBad,bind,bindOk,bindBad,cog,cogOk,cogBad,exported:downloads.join(' ')};
});
t('loop56 surgical margin + protein binding + cognitive reserve',
  /margin-to-size ratio 0\.03/.test(l56.mar) && /CLOSE MARGIN WARNING/.test(l56.mar) && /sits at or above/.test(l56.marOk) && /margin at or above 0/.test(l56.marBad) &&
  /Free concentration 10\.0 nM/.test(l56.bind) && /total needed 5000 nM/.test(l56.bind) && /BINDING WARNING/.test(l56.bind) && /clears the needed bar/.test(l56.bindOk) && /below 100/.test(l56.bindBad) &&
  /about 26\.7 years/.test(l56.cog) && /RESERVE WARNING/.test(l56.cog) && /many decades/.test(l56.cogOk) && /below the current score/.test(l56.cogBad) &&
  l56.exported.includes('surgical-margin-check') && l56.exported.includes('protein-binding-check') && l56.exported.includes('cognitive-reserve-check'),
  JSON.stringify(l56).slice(0,700));


// loop57 tumour budding + renal clearance + vision reserve
const l57 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('bud57Run').click();
  const bud=document.getElementById('bud57Out').innerText;
  document.getElementById('bud57Count').value='2'; document.getElementById('bud57Run').click();
  const budOk=document.getElementById('bud57Out').innerText;
  document.getElementById('bud57Area').value='0'; document.getElementById('bud57Run').click();
  const budBad=document.getElementById('bud57Out').innerText;
  document.getElementById('ren57Run').click();
  const ren=document.getElementById('ren57Out').innerText;
  document.getElementById('ren57Clear').value='2'; document.getElementById('ren57Run').click();
  const renOk=document.getElementById('ren57Out').innerText;
  document.getElementById('ren57Clear').value='0'; document.getElementById('ren57Run').click();
  const renBad=document.getElementById('ren57Out').innerText;
  document.getElementById('vis57Run').click();
  const vis=document.getElementById('vis57Out').innerText;
  document.getElementById('vis57Loss').value='0.005'; document.getElementById('vis57Run').click();
  const visOk=document.getElementById('vis57Out').innerText;
  document.getElementById('vis57Floor').value='0.1'; document.getElementById('vis57Run').click();
  const visBad=document.getElementById('vis57Out').innerText;
  document.getElementById('bud57Count').value='12'; document.getElementById('bud57Area').value='0.785'; document.getElementById('bud57Run').click();
  document.getElementById('ren57Clear').value='10'; document.getElementById('ren57Run').click();
  document.getElementById('vis57Floor').value='0.5'; document.getElementById('vis57Loss').value='0.015'; document.getElementById('vis57Run').click();
  document.getElementById('bud57Export').click(); document.getElementById('ren57Export').click(); document.getElementById('vis57Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {bud,budOk,budBad,ren,renOk,renBad,vis,visOk,visBad,exported:downloads.join(' ')};
});
t('loop57 tumour budding + renal clearance + vision reserve',
  /15\.3 buds per mm2/.test(l57.bud) && /BUDDING WARNING/.test(l57.bud) && /below the chosen high threshold/.test(l57.budOk) && /hotspot area above 0/.test(l57.budBad) &&
  /Average concentration 0\.83 mg per litre/.test(l57.ren) && /dose needed 240 mg/.test(l57.ren) && /CLEARANCE WARNING/.test(l57.ren) && /clears the needed bar/.test(l57.renOk) && /all above 0/.test(l57.renBad) &&
  /about 26\.7 years/.test(l57.vis) && /RESERVE WARNING/.test(l57.vis) && /many decades/.test(l57.visOk) && /above the current logMAR/.test(l57.visBad) &&
  l57.exported.includes('tumour-budding-check') && l57.exported.includes('renal-clearance-check') && l57.exported.includes('vision-reserve-check'),
  JSON.stringify(l57).slice(0,700));

// loop58 stromal TIL + hepatic first-pass + arterial stiffness reserve
const l58 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('til58Run').click();
  const til=document.getElementById('til58Out').innerText;
  document.getElementById('til58Area').value='40'; document.getElementById('til58Run').click();
  const tilOk=document.getElementById('til58Out').innerText;
  document.getElementById('til58Area').value='120'; document.getElementById('til58Run').click();
  const tilBad=document.getElementById('til58Out').innerText;
  document.getElementById('fp58Run').click();
  const fp=document.getElementById('fp58Out').innerText;
  document.getElementById('fp58Liver').value='90'; document.getElementById('fp58Run').click();
  const fpOk=document.getElementById('fp58Out').innerText;
  document.getElementById('fp58Liver').value='101'; document.getElementById('fp58Run').click();
  const fpBad=document.getElementById('fp58Out').innerText;
  document.getElementById('art58Run').click();
  const art=document.getElementById('art58Out').innerText;
  document.getElementById('art58Loss').value='0.03'; document.getElementById('art58Run').click();
  const artOk=document.getElementById('art58Out').innerText;
  document.getElementById('art58Floor').value='7'; document.getElementById('art58Run').click();
  const artBad=document.getElementById('art58Out').innerText;
  document.getElementById('til58Area').value='15'; document.getElementById('til58Run').click();
  document.getElementById('fp58Liver').value='25'; document.getElementById('fp58Run').click();
  document.getElementById('art58Floor').value='10'; document.getElementById('art58Loss').value='0.1'; document.getElementById('art58Run').click();
  document.getElementById('til58Export').click(); document.getElementById('fp58Export').click(); document.getElementById('art58Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {til,tilOk,tilBad,fp,fpOk,fpBad,art,artOk,artBad,exported:downloads.join(' ')};
});
t('loop58 stromal TIL + hepatic first-pass + arterial stiffness reserve',
  /Stromal TIL 15\.0%/.test(l58.til) && /LOW-TIL WARNING/.test(l58.til) && /at or above the chosen high threshold/.test(l58.tilOk) && /no more than stromal area/.test(l58.tilBad) &&
  /Bioavailability 18\.0%/.test(l58.fp) && /systemic amount 18\.0 mg/.test(l58.fp) && /dose needed 278 mg/.test(l58.fp) && /FIRST-PASS WARNING/.test(l58.fp) && /clears the needed bar/.test(l58.fpOk) && /at most 100/.test(l58.fpBad) &&
  /about 30\.0 years/.test(l58.art) && /RESERVE WARNING/.test(l58.art) && /many decades/.test(l58.artOk) && /threshold above the current value/.test(l58.artBad) &&
  l58.exported.includes('stromal-til-check') && l58.exported.includes('hepatic-first-pass-check') && l58.exported.includes('arterial-stiffness-reserve-check'),
  JSON.stringify(l58).slice(0,700));

// loop59 perineural invasion + prodrug activation + balance reserve
const l59 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('pni59Run').click();
  const pni=document.getElementById('pni59Out').innerText;
  document.getElementById('pni59Invaded').value='1'; document.getElementById('pni59Run').click();
  const pniOk=document.getElementById('pni59Out').innerText;
  document.getElementById('pni59Invaded').value='21'; document.getElementById('pni59Run').click();
  const pniBad=document.getElementById('pni59Out').innerText;
  document.getElementById('pro59Run').click();
  const pro=document.getElementById('pro59Out').innerText;
  document.getElementById('pro59Tumour').value='60'; document.getElementById('pro59Run').click();
  const proOk=document.getElementById('pro59Out').innerText;
  document.getElementById('pro59Tumour').value='101'; document.getElementById('pro59Run').click();
  const proBad=document.getElementById('pro59Out').innerText;
  document.getElementById('bal59Run').click();
  const bal=document.getElementById('bal59Out').innerText;
  document.getElementById('bal59Loss').value='0.2'; document.getElementById('bal59Run').click();
  const balOk=document.getElementById('bal59Out').innerText;
  document.getElementById('bal59Floor').value='20'; document.getElementById('bal59Run').click();
  const balBad=document.getElementById('bal59Out').innerText;
  document.getElementById('pni59Invaded').value='6'; document.getElementById('pni59Run').click();
  document.getElementById('pro59Tumour').value='30'; document.getElementById('pro59Run').click();
  document.getElementById('bal59Floor').value='5'; document.getElementById('bal59Loss').value='0.5'; document.getElementById('bal59Run').click();
  document.getElementById('pni59Export').click(); document.getElementById('pro59Export').click(); document.getElementById('bal59Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {pni,pniOk,pniBad,pro,proOk,proBad,bal,balOk,balBad,exported:downloads.join(' ')};
});
t('loop59 perineural invasion + prodrug activation + balance reserve',
  /Invaded nerves 6 of 20 \(30\.0%\)/.test(l59.pni) && /PERINEURAL WARNING/.test(l59.pni) && /below the chosen high threshold/.test(l59.pniOk) && /no more than examined/.test(l59.pniBad) &&
  /Active packet 30\.0 mg in tumour/.test(l59.pro) && /selectivity 6\.0x/.test(l59.pro) && /dose needed 133 mg/.test(l59.pro) && /ACTIVATION WARNING/.test(l59.pro) && /clears the needed bar/.test(l59.proOk) && /at most 100/.test(l59.proBad) &&
  /about 30\.0 years/.test(l59.bal) && /RESERVE WARNING/.test(l59.bal) && /many decades/.test(l59.balOk) && /threshold below the current value/.test(l59.balBad) &&
  l59.exported.includes('perineural-invasion-check') && l59.exported.includes('prodrug-activation-check') && l59.exported.includes('balance-reserve-check'),
  JSON.stringify(l59).slice(0,700));

// loop60 necrosis share + bispecific engager + reaction-time reserve
const l60 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('nec60Run').click();
  const nec=document.getElementById('nec60Out').innerText;
  document.getElementById('nec60Area').value='10'; document.getElementById('nec60Run').click();
  const necOk=document.getElementById('nec60Out').innerText;
  document.getElementById('nec60Area').value='101'; document.getElementById('nec60Run').click();
  const necBad=document.getElementById('nec60Out').innerText;
  document.getElementById('eng60Run').click();
  const eng=document.getElementById('eng60Out').innerText;
  document.getElementById('eng60T').value='400000000'; document.getElementById('eng60Run').click();
  const engOk=document.getElementById('eng60Out').innerText;
  document.getElementById('eng60Engage').value='101'; document.getElementById('eng60Run').click();
  const engBad=document.getElementById('eng60Out').innerText;
  document.getElementById('rea60Run').click();
  const rea=document.getElementById('rea60Out').innerText;
  document.getElementById('rea60Loss').value='1'; document.getElementById('rea60Run').click();
  const reaOk=document.getElementById('rea60Out').innerText;
  document.getElementById('rea60Ceil').value='250'; document.getElementById('rea60Run').click();
  const reaBad=document.getElementById('rea60Out').innerText;
  document.getElementById('nec60Area').value='35'; document.getElementById('nec60Run').click();
  document.getElementById('eng60T').value='100000000'; document.getElementById('eng60Engage').value='50'; document.getElementById('eng60Run').click();
  document.getElementById('rea60Ceil').value='350'; document.getElementById('rea60Loss').value='3'; document.getElementById('rea60Run').click();
  document.getElementById('nec60Export').click(); document.getElementById('eng60Export').click(); document.getElementById('rea60Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {nec,necOk,necBad,eng,engOk,engBad,rea,reaOk,reaBad,exported:downloads.join(' ')};
});
t('loop60 necrosis share + bispecific engager + reaction-time reserve',
  /Necrotic area 35 of 100 area units \(35\.0%\)/.test(l60.nec) && /NECROSIS WARNING/.test(l60.nec) && /below the chosen high threshold/.test(l60.necOk) && /no more than total area/.test(l60.necBad) &&
  /\(25\.0%\)/.test(l60.eng) && /T cells needed 3\.60e\+8/.test(l60.eng) && /ENGAGER WARNING/.test(l60.eng) && /clears the needed bar/.test(l60.engOk) && /at most 100/.test(l60.engBad) &&
  /about 33\.3 years/.test(l60.rea) && /RESERVE WARNING/.test(l60.rea) && /many decades/.test(l60.reaOk) && /threshold above the current value/.test(l60.reaBad) &&
  l60.exported.includes('necrosis-share-check') && l60.exported.includes('bispecific-engager-check') && l60.exported.includes('reaction-time-reserve-check'),
  JSON.stringify(l60).slice(0,700));

// loop61 lymphovascular invasion + transporter uptake + sleep-efficiency reserve
const l61 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('lvi61Run').click();
  const lvi=document.getElementById('lvi61Out').innerText;
  document.getElementById('lvi61Invaded').value='1'; document.getElementById('lvi61Run').click();
  const lviOk=document.getElementById('lvi61Out').innerText;
  document.getElementById('lvi61Invaded').value='21'; document.getElementById('lvi61Run').click();
  const lviBad=document.getElementById('lvi61Out').innerText;
  document.getElementById('upt61Run').click();
  const upt=document.getElementById('upt61Out').innerText;
  document.getElementById('upt61In').value='8'; document.getElementById('upt61Run').click();
  const uptOk=document.getElementById('upt61Out').innerText;
  document.getElementById('upt61OutRate').value='-1'; document.getElementById('upt61Run').click();
  const uptBad=document.getElementById('upt61Out').innerText;
  document.getElementById('sle61Run').click();
  const sle=document.getElementById('sle61Out').innerText;
  document.getElementById('sle61Loss').value='0.1'; document.getElementById('sle61Run').click();
  const sleOk=document.getElementById('sle61Out').innerText;
  document.getElementById('sle61Floor').value='88'; document.getElementById('sle61Run').click();
  const sleBad=document.getElementById('sle61Out').innerText;
  document.getElementById('lvi61Invaded').value='8'; document.getElementById('lvi61Run').click();
  document.getElementById('upt61In').value='2'; document.getElementById('upt61OutRate').value='6'; document.getElementById('upt61Run').click();
  document.getElementById('sle61Floor').value='80'; document.getElementById('sle61Loss').value='0.25'; document.getElementById('sle61Run').click();
  document.getElementById('lvi61Export').click(); document.getElementById('upt61Export').click(); document.getElementById('sle61Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {lvi,lviOk,lviBad,upt,uptOk,uptBad,sle,sleOk,sleBad,exported:downloads.join(' ')};
});
t('loop61 lymphovascular invasion + transporter uptake + sleep-efficiency reserve',
  /Invaded vessels 8 of 20 \(40\.0%\)/.test(l61.lvi) && /VESSEL-INVASION WARNING/.test(l61.lvi) && /below the chosen high threshold/.test(l61.lviOk) && /no more than examined/.test(l61.lviBad) &&
  /Inside concentration 20\.0 nM/.test(l61.upt) && /outside needed 250 nM/.test(l61.upt) && /TRANSPORTER WARNING/.test(l61.upt) && /clears the needed bar/.test(l61.uptOk) && /efflux and breakdown rates at least 0/.test(l61.uptBad) &&
  /about 32\.0 years/.test(l61.sle) && /RESERVE WARNING/.test(l61.sle) && /many decades/.test(l61.sleOk) && /threshold below the current value/.test(l61.sleBad) &&
  l61.exported.includes('lymphovascular-invasion-check') && l61.exported.includes('transporter-uptake-check') && l61.exported.includes('sleep-efficiency-reserve-check'),
  JSON.stringify(l61).slice(0,700));

// loop62 extranodal extension + receptor recycling + olfactory reserve
const l62 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('ene62Run').click();
  const ene=document.getElementById('ene62Out').innerText;
  document.getElementById('ene62Ene').value='2'; document.getElementById('ene62Run').click();
  const eneOk=document.getElementById('ene62Out').innerText;
  document.getElementById('ene62Ene').value='11'; document.getElementById('ene62Run').click();
  const eneBad=document.getElementById('ene62Out').innerText;
  document.getElementById('rec62Run').click();
  const rec=document.getElementById('rec62Out').innerText;
  document.getElementById('rec62Recycle').value='90'; document.getElementById('rec62Run').click();
  const recOk=document.getElementById('rec62Out').innerText;
  document.getElementById('rec62Recycle').value='101'; document.getElementById('rec62Run').click();
  const recBad=document.getElementById('rec62Out').innerText;
  document.getElementById('olf62Run').click();
  const olf=document.getElementById('olf62Out').innerText;
  document.getElementById('olf62Loss').value='0.1'; document.getElementById('olf62Run').click();
  const olfOk=document.getElementById('olf62Out').innerText;
  document.getElementById('olf62Floor').value='34'; document.getElementById('olf62Run').click();
  const olfBad=document.getElementById('olf62Out').innerText;
  document.getElementById('ene62Ene').value='7'; document.getElementById('ene62Run').click();
  document.getElementById('rec62Recycle').value='50'; document.getElementById('rec62Run').click();
  document.getElementById('olf62Floor').value='25'; document.getElementById('olf62Loss').value='0.3'; document.getElementById('olf62Run').click();
  document.getElementById('ene62Export').click(); document.getElementById('rec62Export').click(); document.getElementById('olf62Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {ene,eneOk,eneBad,rec,recOk,recBad,olf,olfOk,olfBad,exported:downloads.join(' ')};
});
t('loop62 extranodal extension + receptor recycling + olfactory reserve',
  /Extension nodes 7 of 10 positive nodes \(70\.0%\)/.test(l62.ene) && /EXTRANODAL WARNING/.test(l62.ene) && /below the chosen high threshold/.test(l62.eneOk) && /no more than positive nodes/.test(l62.eneBad) &&
  /Packets delivered 140,000 of 200,000/.test(l62.rec) && /delivery factor 1\.75x/.test(l62.rec) && /RECYCLING WARNING/.test(l62.rec) && /clear the needed bar/.test(l62.recOk) && /from 0 to 100/.test(l62.recBad) &&
  /about 30\.0 years/.test(l62.olf) && /RESERVE WARNING/.test(l62.olf) && /many decades/.test(l62.olfOk) && /threshold below the current value/.test(l62.olfBad) &&
  l62.exported.includes('extranodal-extension-check') && l62.exported.includes('receptor-recycling-check') && l62.exported.includes('olfactory-reserve-check'),
  JSON.stringify(l62).slice(0,700));


// loop63 tumour deposits + complement lysis + proprioception reserve
const l63 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('dep63Run').click();
  const dep=document.getElementById('dep63Out').innerText;
  document.getElementById('dep63Deposits').value='1'; document.getElementById('dep63Run').click();
  const depOk=document.getElementById('dep63Out').innerText;
  document.getElementById('dep63Cut').value='101'; document.getElementById('dep63Run').click();
  const depBad=document.getElementById('dep63Out').innerText;
  document.getElementById('cmp63Run').click();
  const cmp=document.getElementById('cmp63Out').innerText;
  document.getElementById('cmp63Coverage').value='98'; document.getElementById('cmp63Activation').value='95'; document.getElementById('cmp63Lysis').value='98'; document.getElementById('cmp63Run').click();
  const cmpOk=document.getElementById('cmp63Out').innerText;
  document.getElementById('cmp63Coverage').value='101'; document.getElementById('cmp63Run').click();
  const cmpBad=document.getElementById('cmp63Out').innerText;
  document.getElementById('pro63Run').click();
  const pro=document.getElementById('pro63Out').innerText;
  document.getElementById('pro63Rise').value='0.03'; document.getElementById('pro63Run').click();
  const proOk=document.getElementById('pro63Out').innerText;
  document.getElementById('pro63Ceiling').value='2'; document.getElementById('pro63Run').click();
  const proBad=document.getElementById('pro63Out').innerText;
  document.getElementById('dep63Deposits').value='6'; document.getElementById('dep63Cut').value='50'; document.getElementById('dep63Run').click();
  document.getElementById('cmp63Coverage').value='70'; document.getElementById('cmp63Activation').value='50'; document.getElementById('cmp63Lysis').value='80'; document.getElementById('cmp63Run').click();
  document.getElementById('pro63Ceiling').value='5'; document.getElementById('pro63Rise').value='0.1'; document.getElementById('pro63Run').click();
  document.getElementById('dep63Export').click(); document.getElementById('cmp63Export').click(); document.getElementById('pro63Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {dep,depOk,depBad,cmp,cmpOk,cmpBad,pro,proOk,proBad,exported:downloads.join(' ')};
});
t('loop63 tumour deposits + complement lysis + proprioception reserve',
  /deposit share 60\.0%/.test(l63.dep) && /DEPOSIT WARNING/.test(l63.dep) && /below the chosen high threshold/.test(l63.depOk) && /threshold percent above 0 and at most 100/.test(l63.depBad) &&
  /Lysed 28\.0%/.test(l63.cmp) && /coverage required 225%/.test(l63.cmp) && /COMPLEMENT WARNING/.test(l63.cmp) && /clears the needed bar/.test(l63.cmpOk) && /from 0 to 100/.test(l63.cmpBad) &&
  /about 30\.0 years/.test(l63.pro) && /RESERVE WARNING/.test(l63.pro) && /many decades/.test(l63.proOk) && /threshold above the current value/.test(l63.proBad) &&
  l63.exported.includes('tumour-deposit-check') && l63.exported.includes('complement-lysis-check') && l63.exported.includes('proprioception-reserve-check'),
  JSON.stringify(l63).slice(0,700));

// loop64 serosal invasion + NK serial killing + taste reserve
const l64 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('ser64Run').click();
  const ser=document.getElementById('ser64Out').innerText;
  document.getElementById('ser64Invaded').value='2'; document.getElementById('ser64Run').click();
  const serOk=document.getElementById('ser64Out').innerText;
  document.getElementById('ser64Invaded').value='21'; document.getElementById('ser64Run').click();
  const serBad=document.getElementById('ser64Out').innerText;
  document.getElementById('nk64Run').click();
  const nk=document.getElementById('nk64Out').innerText;
  document.getElementById('nk64Cells').value='400000000'; document.getElementById('nk64Run').click();
  const nkOk=document.getElementById('nk64Out').innerText;
  document.getElementById('nk64Active').value='101'; document.getElementById('nk64Run').click();
  const nkBad=document.getElementById('nk64Out').innerText;
  document.getElementById('tas64Run').click();
  const tas=document.getElementById('tas64Out').innerText;
  document.getElementById('tas64Loss').value='0.1'; document.getElementById('tas64Run').click();
  const tasOk=document.getElementById('tas64Out').innerText;
  document.getElementById('tas64Floor').value='30'; document.getElementById('tas64Run').click();
  const tasBad=document.getElementById('tas64Out').innerText;
  document.getElementById('ser64Invaded').value='7'; document.getElementById('ser64Run').click();
  document.getElementById('nk64Cells').value='200000000'; document.getElementById('nk64Active').value='60'; document.getElementById('nk64Run').click();
  document.getElementById('tas64Floor').value='20'; document.getElementById('tas64Loss').value='0.33'; document.getElementById('tas64Run').click();
  document.getElementById('ser64Export').click(); document.getElementById('nk64Export').click(); document.getElementById('tas64Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {ser,serOk,serBad,nk,nkOk,nkBad,tas,tasOk,tasBad,exported:downloads.join(' ')};
});
t('loop64 serosal invasion + NK serial killing + taste reserve',
  /invaded 7 of 20 examined \(35\.0%\)/.test(l64.ser) && /SEROSAL WARNING/.test(l64.ser) && /below the chosen high threshold/.test(l64.serOk) && /invaded no more than examined/.test(l64.serBad) &&
  /Killed 48\.0%/.test(l64.nk) && /NK cells needed 3\.75e\+8/.test(l64.nk) && /NK WARNING/.test(l64.nk) && /clears the needed bar/.test(l64.nkOk) && /from 0 to 100/.test(l64.nkBad) &&
  /about 30\.3 years/.test(l64.tas) && /RESERVE WARNING/.test(l64.tas) && /many decades/.test(l64.tasOk) && /threshold below the current value/.test(l64.tasBad) &&
  l64.exported.includes('serosal-invasion-check') && l64.exported.includes('nk-serial-killing-check') && l64.exported.includes('taste-reserve-check'),
  JSON.stringify(l64).slice(0,700));

// loop65 proliferation-apoptosis balance + oncolytic virus burst + saliva-flow reserve
const l65 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('bal65Run').click();
  const bal=document.getElementById('bal65Out').innerText;
  document.getElementById('bal65Dividing').value='50'; document.getElementById('bal65Dying').value='45'; document.getElementById('bal65Run').click();
  const balOk=document.getElementById('bal65Out').innerText;
  document.getElementById('bal65Dividing').value='1001'; document.getElementById('bal65Run').click();
  const balBad=document.getElementById('bal65Out').innerText;
  document.getElementById('vir65Run').click();
  const vir=document.getElementById('vir65Out').innerText;
  document.getElementById('vir65Success').value='5'; document.getElementById('vir65Run').click();
  const virOk=document.getElementById('vir65Out').innerText;
  document.getElementById('vir65Success').value='101'; document.getElementById('vir65Run').click();
  const virBad=document.getElementById('vir65Out').innerText;
  document.getElementById('sal65Run').click();
  const sal=document.getElementById('sal65Out').innerText;
  document.getElementById('sal65Loss').value='0.003'; document.getElementById('sal65Run').click();
  const salOk=document.getElementById('sal65Out').innerText;
  document.getElementById('sal65Floor').value='0.45'; document.getElementById('sal65Run').click();
  const salBad=document.getElementById('sal65Out').innerText;
  document.getElementById('bal65Dividing').value='180'; document.getElementById('bal65Dying').value='30'; document.getElementById('bal65Run').click();
  document.getElementById('vir65Success').value='1'; document.getElementById('vir65Run').click();
  document.getElementById('sal65Floor').value='0.2'; document.getElementById('sal65Loss').value='0.008'; document.getElementById('sal65Run').click();
  document.getElementById('bal65Export').click(); document.getElementById('vir65Export').click(); document.getElementById('sal65Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {bal,balOk,balBad,vir,virOk,virBad,sal,salOk,salBad,exported:downloads.join(' ')};
});
t('loop65 proliferation-apoptosis balance + oncolytic virus burst + saliva-flow reserve',
  /ratio 6\.0x/.test(l65.bal) && /net 15\.0 percentage points/.test(l65.bal) && /NET GROWTH WARNING/.test(l65.bal) && /closer to balance/.test(l65.balOk) && /no more than the total counted/.test(l65.balBad) &&
  /Amplification 5\.0x/.test(l65.vir) && /reaches 12\.5%/.test(l65.vir) && /VIRUS WARNING/.test(l65.vir) && /cover the rogue district/.test(l65.virOk) && /from 0 to 100/.test(l65.virBad) &&
  /about 31\.3 years/.test(l65.sal) && /RESERVE WARNING/.test(l65.sal) && /many decades/.test(l65.salOk) && /threshold below the current value/.test(l65.salBad) &&
  l65.exported.includes('proliferation-apoptosis-balance-check') && l65.exported.includes('oncolytic-virus-burst-check') && l65.exported.includes('saliva-flow-reserve-check'),
  JSON.stringify(l65).slice(0,700));

// loop66 microvessel density + dendritic-cell priming + skin-barrier reserve
const l66 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('mvd66Run').click();
  const mvd=document.getElementById('mvd66Out').innerText;
  document.getElementById('mvd66Vessels').value='10'; document.getElementById('mvd66Run').click();
  const mvdOk=document.getElementById('mvd66Out').innerText;
  document.getElementById('mvd66Area').value='0'; document.getElementById('mvd66Run').click();
  const mvdBad=document.getElementById('mvd66Out').innerText;
  document.getElementById('dc66Run').click();
  const dc=document.getElementById('dc66Out').innerText;
  document.getElementById('dc66Cells').value='10000000'; document.getElementById('dc66Run').click();
  const dcOk=document.getElementById('dc66Out').innerText;
  document.getElementById('dc66Loaded').value='101'; document.getElementById('dc66Run').click();
  const dcBad=document.getElementById('dc66Out').innerText;
  document.getElementById('skin66Run').click();
  const skin=document.getElementById('skin66Out').innerText;
  document.getElementById('skin66Rise').value='0.1'; document.getElementById('skin66Run').click();
  const skinOk=document.getElementById('skin66Out').innerText;
  document.getElementById('skin66Ceil').value='12'; document.getElementById('skin66Run').click();
  const skinBad=document.getElementById('skin66Out').innerText;
  document.getElementById('mvd66Vessels').value='45'; document.getElementById('mvd66Area').value='0.5'; document.getElementById('mvd66Run').click();
  document.getElementById('dc66Cells').value='1000000'; document.getElementById('dc66Loaded').value='20'; document.getElementById('dc66Run').click();
  document.getElementById('skin66Ceil').value='20'; document.getElementById('skin66Rise').value='0.25'; document.getElementById('skin66Run').click();
  document.getElementById('mvd66Export').click(); document.getElementById('dc66Export').click(); document.getElementById('skin66Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {mvd,mvdOk,mvdBad,dc,dcOk,dcBad,skin,skinOk,skinBad,exported:downloads.join(' ')};
});
t('loop66 microvessel density + dendritic-cell priming + skin-barrier reserve',
  /density 90\.0 per mm2/.test(l66.mvd) && /VESSEL WARNING/.test(l66.mvd) && /below the chosen high threshold/.test(l66.mvdOk) && /hotspot area above 0/.test(l66.mvdBad) &&
  /20\.0% of/.test(l66.dc) && /dendritic cells needed 5\.00e\+6/.test(l66.dc) && /PRIMING WARNING/.test(l66.dc) && /reach the needed force/.test(l66.dcOk) && /from 0 to 100/.test(l66.dcBad) &&
  /about 32\.0 years/.test(l66.skin) && /RESERVE WARNING/.test(l66.skin) && /many decades/.test(l66.skinOk) && /threshold above the current value/.test(l66.skinBad) &&
  l66.exported.includes('microvessel-density-check') && l66.exported.includes('dendritic-cell-priming-check') && l66.exported.includes('skin-barrier-reserve-check'),
  JSON.stringify(l66).slice(0,700));

// loop67 macrophage polarisation + adjuvant depot + tear-flow reserve
const l67 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('mac67Run').click();
  const mac=document.getElementById('mac67Out').innerText;
  document.getElementById('mac67M2').value='30'; document.getElementById('mac67M1').value='70'; document.getElementById('mac67Run').click();
  const macOk=document.getElementById('mac67Out').innerText;
  document.getElementById('mac67M2').value='-1'; document.getElementById('mac67Run').click();
  const macBad=document.getElementById('mac67Out').innerText;
  document.getElementById('dep67Run').click();
  const dep=document.getElementById('dep67Out').innerText;
  document.getElementById('dep67Rate').value='20'; document.getElementById('dep67Run').click();
  const depOk=document.getElementById('dep67Out').innerText;
  document.getElementById('dep67Rate').value='101'; document.getElementById('dep67Run').click();
  const depBad=document.getElementById('dep67Out').innerText;
  document.getElementById('tear67Run').click();
  const tear=document.getElementById('tear67Out').innerText;
  document.getElementById('tear67Loss').value='0.1'; document.getElementById('tear67Run').click();
  const tearOk=document.getElementById('tear67Out').innerText;
  document.getElementById('tear67Floor').value='12'; document.getElementById('tear67Run').click();
  const tearBad=document.getElementById('tear67Out').innerText;
  document.getElementById('mac67M2').value='140'; document.getElementById('mac67M1').value='60'; document.getElementById('mac67Run').click();
  document.getElementById('dep67Rate').value='5'; document.getElementById('dep67Run').click();
  document.getElementById('tear67Floor').value='5'; document.getElementById('tear67Loss').value='0.25'; document.getElementById('tear67Run').click();
  document.getElementById('mac67Export').click(); document.getElementById('dep67Export').click(); document.getElementById('tear67Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {mac,macOk,macBad,dep,depOk,depBad,tear,tearOk,tearBad,exported:downloads.join(' ')};
});
t('loop67 macrophage polarisation + adjuvant depot + tear-flow reserve',
  /M2 share 70\.0%/.test(l67.mac) && /MACROPHAGE WARNING/.test(l67.mac) && /below the chosen high threshold/.test(l67.macOk) && /whole macrophage counts/.test(l67.macBad) &&
  /Released 30\.2 mg/.test(l67.dep) && /DEPOT WARNING/.test(l67.dep) && /reaches the needed signal/.test(l67.depOk) && /from 0 to 100/.test(l67.depBad) &&
  /about 28\.0 years/.test(l67.tear) && /RESERVE WARNING/.test(l67.tear) && /many decades/.test(l67.tearOk) && /threshold below the current value/.test(l67.tearBad) &&
  l67.exported.includes('macrophage-polarisation-check') && l67.exported.includes('adjuvant-depot-release-check') && l67.exported.includes('tear-flow-reserve-check'),
  JSON.stringify(l67).slice(0,700));

// loop68 tumour-stroma + exosome cargo + lens accommodation reserve
const l68 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('stroma68Run').click();
  const st=document.getElementById('stroma68Out').innerText;
  document.getElementById('stroma68Stroma').value='30'; document.getElementById('stroma68Run').click();
  const stOk=document.getElementById('stroma68Out').innerText;
  document.getElementById('stroma68Stroma').value='110'; document.getElementById('stroma68Run').click();
  const stBad=document.getElementById('stroma68Out').innerText;
  document.getElementById('exo68Run').click();
  const exo=document.getElementById('exo68Out').innerText;
  document.getElementById('exo68Del').value='1'; document.getElementById('exo68Run').click();
  const exoOk=document.getElementById('exo68Out').innerText;
  document.getElementById('exo68Del').value='101'; document.getElementById('exo68Run').click();
  const exoBad=document.getElementById('exo68Out').innerText;
  document.getElementById('acc68Run').click();
  const acc=document.getElementById('acc68Out').innerText;
  document.getElementById('acc68Loss').value='0.05'; document.getElementById('acc68Run').click();
  const accOk=document.getElementById('acc68Out').innerText;
  document.getElementById('acc68Floor').value='8'; document.getElementById('acc68Run').click();
  const accBad=document.getElementById('acc68Out').innerText;
  document.getElementById('stroma68Stroma').value='65'; document.getElementById('stroma68Run').click();
  document.getElementById('exo68Del').value='0.1'; document.getElementById('exo68Run').click();
  document.getElementById('acc68Floor').value='3'; document.getElementById('acc68Loss').value='0.17'; document.getElementById('acc68Run').click();
  document.getElementById('stroma68Export').click(); document.getElementById('exo68Export').click(); document.getElementById('acc68Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {st,stOk,stBad,exo,exoOk,exoBad,acc,accOk,accBad,exported:downloads.join(' ')};
});
t('loop68 tumour-stroma + exosome cargo + lens accommodation reserve',
  /stroma share 65\.0%/.test(l68.st) && /STROMA WARNING/.test(l68.st) && /below the chosen high threshold/.test(l68.stOk) && /no more than total area/.test(l68.stBad) &&
  /Delivered 1\.00e\+9/.test(l68.exo) && /20\.0% of/.test(l68.exo) && /exosomes needed 5\.00e\+11/.test(l68.exo) && /EXOSOME WARNING/.test(l68.exo) && /reaches the needed cargo/.test(l68.exoOk) && /from 0 to 100/.test(l68.exoBad) &&
  /about 29\.4 years/.test(l68.acc) && /RESERVE WARNING/.test(l68.acc) && /many decades/.test(l68.accOk) && /threshold below the current value/.test(l68.accBad) &&
  l68.exported.includes('tumour-stroma-ratio-check') && l68.exported.includes('exosome-cargo-delivery-check') && l68.exported.includes('lens-accommodation-reserve-check'),
  JSON.stringify(l68).slice(0,700));

// loop69 CAF share + photodynamic light depth + cartilage reserve
const l69 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('caf69Run').click();
  const caf=document.getElementById('caf69Out').innerText;
  document.getElementById('caf69Caf').value='60'; document.getElementById('caf69Run').click();
  const cafOk=document.getElementById('caf69Out').innerText;
  document.getElementById('caf69Caf').value='210'; document.getElementById('caf69Run').click();
  const cafBad=document.getElementById('caf69Out').innerText;
  document.getElementById('pdt69Run').click();
  const pdt=document.getElementById('pdt69Out').innerText;
  document.getElementById('pdt69Depth').value='1'; document.getElementById('pdt69Run').click();
  const pdtOk=document.getElementById('pdt69Out').innerText;
  document.getElementById('pdt69Mu').value='-1'; document.getElementById('pdt69Run').click();
  const pdtBad=document.getElementById('pdt69Out').innerText;
  document.getElementById('cart69Run').click();
  const cart=document.getElementById('cart69Out').innerText;
  document.getElementById('cart69Loss').value='0.02'; document.getElementById('cart69Run').click();
  const cartOk=document.getElementById('cart69Out').innerText;
  document.getElementById('cart69Floor').value='3'; document.getElementById('cart69Run').click();
  const cartBad=document.getElementById('cart69Out').innerText;
  document.getElementById('caf69Caf').value='140'; document.getElementById('caf69Run').click();
  document.getElementById('pdt69Mu').value='0.5'; document.getElementById('pdt69Depth').value='5'; document.getElementById('pdt69Run').click();
  document.getElementById('cart69Floor').value='1.5'; document.getElementById('cart69Loss').value='0.05'; document.getElementById('cart69Run').click();
  document.getElementById('caf69Export').click(); document.getElementById('pdt69Export').click(); document.getElementById('cart69Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {caf,cafOk,cafBad,pdt,pdtOk,pdtBad,cart,cartOk,cartBad,exported:downloads.join(' ')};
});
t('loop69 CAF share + photodynamic light depth + cartilage reserve',
  /CAF share 70\.0%/.test(l69.caf) && /CAF WARNING/.test(l69.caf) && /below the chosen high threshold/.test(l69.cafOk) && /no more than total stromal cells/.test(l69.cafBad) &&
  /Dose at 5\.0 mm is 8\.2 units/.test(l69.pdt) && /8\.2% of surface/.test(l69.pdt) && /surface dose needed 243\.6/.test(l69.pdt) && /LIGHT-DEPTH WARNING/.test(l69.pdt) && /reaches the needed dose/.test(l69.pdtOk) && /attenuation and depth at least 0/.test(l69.pdtBad) &&
  /about 30\.0 years/.test(l69.cart) && /RESERVE WARNING/.test(l69.cart) && /many decades/.test(l69.cartOk) && /threshold below the current value/.test(l69.cartBad) &&
  l69.exported.includes('caf-share-check') && l69.exported.includes('photodynamic-light-depth-check') && l69.exported.includes('cartilage-reserve-check'),
  JSON.stringify(l69).slice(0,700));

// loop70 MDSC share + hyperthermia thermal dose + mitochondrial reserve
const l70 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('mdsc70Run').click();
  const mdsc=document.getElementById('mdsc70Out').innerText;
  document.getElementById('mdsc70Mdsc').value='40'; document.getElementById('mdsc70Run').click();
  const mdscOk=document.getElementById('mdsc70Out').innerText;
  document.getElementById('mdsc70Mdsc').value='210'; document.getElementById('mdsc70Run').click();
  const mdscBad=document.getElementById('mdsc70Out').innerText;
  document.getElementById('heat70Run').click();
  const heat=document.getElementById('heat70Out').innerText;
  document.getElementById('heat70Temp').value='43'; document.getElementById('heat70Run').click();
  const heatOk=document.getElementById('heat70Out').innerText;
  document.getElementById('heat70Temp').value='50'; document.getElementById('heat70Run').click();
  const heatBad=document.getElementById('heat70Out').innerText;
  document.getElementById('mito70Run').click();
  const mito=document.getElementById('mito70Out').innerText;
  document.getElementById('mito70Loss').value='0.5'; document.getElementById('mito70Run').click();
  const mitoOk=document.getElementById('mito70Out').innerText;
  document.getElementById('mito70Floor').value='100'; document.getElementById('mito70Run').click();
  const mitoBad=document.getElementById('mito70Out').innerText;
  document.getElementById('mdsc70Mdsc').value='120'; document.getElementById('mdsc70Run').click();
  document.getElementById('heat70Temp').value='41.5'; document.getElementById('heat70Run').click();
  document.getElementById('mito70Floor').value='60'; document.getElementById('mito70Loss').value='1.33'; document.getElementById('mito70Run').click();
  document.getElementById('mdsc70Export').click(); document.getElementById('heat70Export').click(); document.getElementById('mito70Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {mdsc,mdscOk,mdscBad,heat,heatOk,heatBad,mito,mitoOk,mitoBad,exported:downloads.join(' ')};
});
t('loop70 MDSC share + hyperthermia thermal dose + mitochondrial reserve',
  /MDSC share 60\.0%/.test(l70.mdsc) && /MDSC WARNING/.test(l70.mdsc) && /below the chosen high threshold/.test(l70.mdscOk) && /no more than total myeloid cells/.test(l70.mdscBad) &&
  /CEM43 7\.5 minutes/.test(l70.heat) && /240 minutes needed/.test(l70.heat) && /HYPERTHERMIA WARNING/.test(l70.heat) && /reaches the needed CEM43/.test(l70.heatOk) && /from 35 to 48/.test(l70.heatBad) &&
  /about 30\.1 years/.test(l70.mito) && /RESERVE WARNING/.test(l70.mito) && /many decades/.test(l70.mitoOk) && /threshold below the current value/.test(l70.mitoBad) &&
  l70.exported.includes('mdsc-share-check') && l70.exported.includes('hyperthermia-thermal-dose-check') && l70.exported.includes('mitochondrial-reserve-check'),
  JSON.stringify(l70).slice(0,700));

// loop71 Treg share + freeze-thaw viability + wound-healing reserve
const l71 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('treg71Run').click();
  const treg=document.getElementById('treg71Out').innerText;
  document.getElementById('treg71Treg').value='30'; document.getElementById('treg71Run').click();
  const tregOk=document.getElementById('treg71Out').innerText;
  document.getElementById('treg71Treg').value='310'; document.getElementById('treg71Run').click();
  const tregBad=document.getElementById('treg71Out').innerText;
  document.getElementById('cryo71Run').click();
  const cryo=document.getElementById('cryo71Out').innerText;
  document.getElementById('cryo71Survive').value='95'; document.getElementById('cryo71Run').click();
  const cryoOk=document.getElementById('cryo71Out').innerText;
  document.getElementById('cryo71Survive').value='101'; document.getElementById('cryo71Run').click();
  const cryoBad=document.getElementById('cryo71Out').innerText;
  document.getElementById('wound71Run').click();
  const wound=document.getElementById('wound71Out').innerText;
  document.getElementById('wound71Loss').value='0.01'; document.getElementById('wound71Run').click();
  const woundOk=document.getElementById('wound71Out').innerText;
  document.getElementById('wound71Floor').value='1.2'; document.getElementById('wound71Run').click();
  const woundBad=document.getElementById('wound71Out').innerText;
  document.getElementById('treg71Treg').value='90'; document.getElementById('treg71Run').click();
  document.getElementById('cryo71Survive').value='85'; document.getElementById('cryo71Run').click();
  document.getElementById('wound71Floor').value='0.6'; document.getElementById('wound71Loss').value='0.02'; document.getElementById('wound71Run').click();
  document.getElementById('treg71Export').click(); document.getElementById('cryo71Export').click(); document.getElementById('wound71Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {treg,tregOk,tregBad,cryo,cryoOk,cryoBad,wound,woundOk,woundBad,exported:downloads.join(' ')};
});
t('loop71 Treg share + freeze-thaw viability + wound-healing reserve',
  /Treg share 30\.0%/.test(l71.treg) && /TREG WARNING/.test(l71.treg) && /below the chosen high threshold/.test(l71.tregOk) && /no more than total CD4 T cells/.test(l71.tregBad) &&
  /arrives as 6\.14e\+8 of 8\.00e\+8 needed/.test(l71.cryo) && /starting cells needed 1\.30e\+9/.test(l71.cryo) && /FREEZE-THAW WARNING/.test(l71.cryo) && /reach the needed force/.test(l71.cryoOk) && /at most 100/.test(l71.cryoBad) &&
  /about 30\.0 years/.test(l71.wound) && /RESERVE WARNING/.test(l71.wound) && /many decades/.test(l71.woundOk) && /threshold below the current value/.test(l71.woundBad) &&
  l71.exported.includes('treg-share-check') && l71.exported.includes('freeze-thaw-viability-check') && l71.exported.includes('wound-healing-reserve-check'),
  JSON.stringify(l71).slice(0,700));


// loop72 exhausted T-cell share + cold-chain potency + nerve-conduction reserve
const l72 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('exh72Run').click();
  const exh=document.getElementById('exh72Out').innerText;
  document.getElementById('exh72Exh').value='60'; document.getElementById('exh72Run').click();
  const exhOk=document.getElementById('exh72Out').innerText;
  document.getElementById('exh72Exh').value='310'; document.getElementById('exh72Run').click();
  const exhBad=document.getElementById('exh72Out').innerText;
  document.getElementById('cold72Run').click();
  const cold=document.getElementById('cold72Out').innerText;
  document.getElementById('cold72Keep').value='99.5'; document.getElementById('cold72Run').click();
  const coldOk=document.getElementById('cold72Out').innerText;
  document.getElementById('cold72Keep').value='101'; document.getElementById('cold72Run').click();
  const coldBad=document.getElementById('cold72Out').innerText;
  document.getElementById('nerve72Run').click();
  const nerve=document.getElementById('nerve72Out').innerText;
  document.getElementById('nerve72Loss').value='0.1'; document.getElementById('nerve72Run').click();
  const nerveOk=document.getElementById('nerve72Out').innerText;
  document.getElementById('nerve72Floor').value='50'; document.getElementById('nerve72Run').click();
  const nerveBad=document.getElementById('nerve72Out').innerText;
  document.getElementById('exh72Exh').value='120'; document.getElementById('exh72Run').click();
  document.getElementById('cold72Keep').value='98'; document.getElementById('cold72Run').click();
  document.getElementById('nerve72Floor').value='40'; document.getElementById('nerve72Loss').value='0.33'; document.getElementById('nerve72Run').click();
  document.getElementById('exh72Export').click(); document.getElementById('cold72Export').click(); document.getElementById('nerve72Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {exh,exhOk,exhBad,cold,coldOk,coldBad,nerve,nerveOk,nerveBad,exported:downloads.join(' ')};
});
t('loop72 exhausted T-cell share + cold-chain potency + nerve-conduction reserve',
  /exhausted share 40\.0%/.test(l72.exh) && /EXHAUSTION WARNING/.test(l72.exh) && /below the chosen high threshold/.test(l72.exhOk) && /no more than total CD8 T cells/.test(l72.exhBad) &&
  /arrives at 61\.6% of 80% needed/.test(l72.cold) && /max warm hours 11\.0/.test(l72.cold) && /COLD-CHAIN WARNING/.test(l72.cold) && /reaches the needed level/.test(l72.coldOk) && /at most 100/.test(l72.coldBad) &&
  /about 30\.3 years/.test(l72.nerve) && /RESERVE WARNING/.test(l72.nerve) && /many decades/.test(l72.nerveOk) && /threshold below the current value/.test(l72.nerveBad) &&
  l72.exported.includes('exhausted-tcell-share-check') && l72.exported.includes('cold-chain-potency-check') && l72.exported.includes('nerve-conduction-reserve-check'),
  JSON.stringify(l72).slice(0,700));


// loop73 TLS density + lymphatic drainage + vestibular reserve
const l73 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('tls73Run').click();
  const tls=document.getElementById('tls73Out').innerText;
  document.getElementById('tls73Count').value='1'; document.getElementById('tls73Run').click();
  const tlsOk=document.getElementById('tls73Out').innerText;
  document.getElementById('tls73Area').value='0'; document.getElementById('tls73Run').click();
  const tlsBad=document.getElementById('tls73Out').innerText;
  document.getElementById('lym73Run').click();
  const lym=document.getElementById('lym73Out').innerText;
  document.getElementById('lym73Drain').value='20'; document.getElementById('lym73Run').click();
  const lymOk=document.getElementById('lym73Out').innerText;
  document.getElementById('lym73Drain').value='101'; document.getElementById('lym73Run').click();
  const lymBad=document.getElementById('lym73Out').innerText;
  document.getElementById('ves73Run').click();
  const ves=document.getElementById('ves73Out').innerText;
  document.getElementById('ves73Loss').value='0.003'; document.getElementById('ves73Run').click();
  const vesOk=document.getElementById('ves73Out').innerText;
  document.getElementById('ves73Floor').value='0.95'; document.getElementById('ves73Run').click();
  const vesBad=document.getElementById('ves73Out').innerText;
  document.getElementById('tls73Count').value='6'; document.getElementById('tls73Area').value='2'; document.getElementById('tls73Run').click();
  document.getElementById('lym73Drain').value='2'; document.getElementById('lym73Run').click();
  document.getElementById('ves73Floor').value='0.7'; document.getElementById('ves73Loss').value='0.008'; document.getElementById('ves73Run').click();
  document.getElementById('tls73Export').click(); document.getElementById('lym73Export').click(); document.getElementById('ves73Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {tls,tlsOk,tlsBad,lym,lymOk,lymBad,ves,vesOk,vesBad,exported:downloads.join(' ')};
});
t('loop73 TLS density + lymphatic drainage + vestibular reserve',
  /TLS density 3\.0 per mm2/.test(l73.tls) && /TLS SIGNAL/.test(l73.tls) && /below the chosen high threshold/.test(l73.tlsOk) && /examined area above 0/.test(l73.tlsBad) &&
  /arrives at 1\.0 mg of 5 mg needed/.test(l73.lym) && /injected dose needed 500 mg/.test(l73.lym) && /DRAINAGE WARNING/.test(l73.lym) && /reaches the needed amount/.test(l73.lymOk) && /at most 100/.test(l73.lymBad) &&
  /about 31\.3 years/.test(l73.ves) && /RESERVE WARNING/.test(l73.ves) && /many decades/.test(l73.vesOk) && /threshold below the current value/.test(l73.vesBad) &&
  l73.exported.includes('tertiary-lymphoid-structure-density-check') && l73.exported.includes('lymphatic-drainage-check') && l73.exported.includes('vestibular-reserve-check'),
  JSON.stringify(l73).slice(0,700));


// loop74 NLR + intratumoural retention + haemoglobin reserve
const l74 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('nlr74Run').click();
  const nlr=document.getElementById('nlr74Out').innerText;
  document.getElementById('nlr74Lym').value='3'; document.getElementById('nlr74Run').click();
  const nlrOk=document.getElementById('nlr74Out').innerText;
  document.getElementById('nlr74Lym').value='0'; document.getElementById('nlr74Run').click();
  const nlrBad=document.getElementById('nlr74Out').innerText;
  document.getElementById('ret74Run').click();
  const ret=document.getElementById('ret74Out').innerText;
  document.getElementById('ret74Wash').value='98'; document.getElementById('ret74Run').click();
  const retOk=document.getElementById('ret74Out').innerText;
  document.getElementById('ret74Wash').value='101'; document.getElementById('ret74Run').click();
  const retBad=document.getElementById('ret74Out').innerText;
  document.getElementById('hb74Run').click();
  const hb=document.getElementById('hb74Out').innerText;
  document.getElementById('hb74Loss').value='0.03'; document.getElementById('hb74Run').click();
  const hbOk=document.getElementById('hb74Out').innerText;
  document.getElementById('hb74Floor').value='14.5'; document.getElementById('hb74Run').click();
  const hbBad=document.getElementById('hb74Out').innerText;
  document.getElementById('nlr74Lym').value='1.5'; document.getElementById('nlr74Run').click();
  document.getElementById('ret74Wash').value='90'; document.getElementById('ret74Run').click();
  document.getElementById('hb74Floor').value='12.2'; document.getElementById('hb74Loss').value='0.075'; document.getElementById('hb74Run').click();
  document.getElementById('nlr74Export').click(); document.getElementById('ret74Export').click(); document.getElementById('hb74Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {nlr,nlrOk,nlrBad,ret,retOk,retBad,hb,hbOk,hbBad,exported:downloads.join(' ')};
});
t('loop74 NLR + intratumoural retention + haemoglobin reserve',
  /ratio 4\.0/.test(l74.nlr) && /NLR WARNING/.test(l74.nlr) && /below the chosen high threshold/.test(l74.nlrOk) && /lymphocytes above 0/.test(l74.nlrBad) &&
  /leaves 1\.1 mg of 2 mg needed/.test(l74.ret) && /injected dose needed 17\.7 mg/.test(l74.ret) && /RETENTION WARNING/.test(l74.ret) && /reaches the needed level/.test(l74.retOk) && /at most 100/.test(l74.retBad) &&
  /about 30\.7 years/.test(l74.hb) && /RESERVE WARNING/.test(l74.hb) && /many decades/.test(l74.hbOk) && /threshold below the current value/.test(l74.hbBad) &&
  l74.exported.includes('neutrophil-lymphocyte-ratio-check') && l74.exported.includes('intratumoural-retention-check') && l74.exported.includes('haemoglobin-reserve-check'),
  JSON.stringify(l74).slice(0,700));


// loop75 CD8/Treg + microneedle + albumin reserve
const l75 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('ctr75Run').click();
  const ctr=document.getElementById('ctr75Out').innerText;
  document.getElementById('ctr75Cd8').value='60'; document.getElementById('ctr75Run').click();
  const ctrOk=document.getElementById('ctr75Out').innerText;
  document.getElementById('ctr75Treg').value='0'; document.getElementById('ctr75Run').click();
  const ctrBad=document.getElementById('ctr75Out').innerText;
  document.getElementById('mn75Run').click();
  const mn=document.getElementById('mn75Out').innerText;
  document.getElementById('mn75Patches').value='6'; document.getElementById('mn75Run').click();
  const mnOk=document.getElementById('mn75Out').innerText;
  document.getElementById('mn75Share').value='101'; document.getElementById('mn75Run').click();
  const mnBad=document.getElementById('mn75Out').innerText;
  document.getElementById('alb75Run').click();
  const alb=document.getElementById('alb75Out').innerText;
  document.getElementById('alb75Loss').value='0.01'; document.getElementById('alb75Run').click();
  const albOk=document.getElementById('alb75Out').innerText;
  document.getElementById('alb75Floor').value='4.4'; document.getElementById('alb75Run').click();
  const albBad=document.getElementById('alb75Out').innerText;
  document.getElementById('ctr75Cd8').value='240'; document.getElementById('ctr75Treg').value='60'; document.getElementById('ctr75Run').click();
  document.getElementById('mn75Patches').value='2'; document.getElementById('mn75Share').value='40'; document.getElementById('mn75Run').click();
  document.getElementById('alb75Floor').value='3.5'; document.getElementById('alb75Loss').value='0.03'; document.getElementById('alb75Run').click();
  document.getElementById('ctr75Export').click(); document.getElementById('mn75Export').click(); document.getElementById('alb75Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {ctr,ctrOk,ctrBad,mn,mnOk,mnBad,alb,albOk,albBad,exported:downloads.join(' ')};
});
t('loop75 CD8/Treg + microneedle + albumin reserve',
  /ratio 4\.0/.test(l75.ctr) && /BALANCE SIGNAL/.test(l75.ctr) && /BALANCE WARNING/.test(l75.ctrOk) && /regulatory T cells above 0/.test(l75.ctrBad) &&
  /gives 400 micrograms of 1000 needed/.test(l75.mn) && /patches needed 5\.0/.test(l75.mn) && /MICRONEEDLE WARNING/.test(l75.mn) && /reaches the needed level/.test(l75.mnOk) && /at most 100/.test(l75.mnBad) &&
  /about 30\.0 years/.test(l75.alb) && /RESERVE WARNING/.test(l75.alb) && /many decades/.test(l75.albOk) && /threshold below the current value/.test(l75.albBad) &&
  l75.exported.includes('cd8-treg-ratio-check') && l75.exported.includes('microneedle-delivery-check') && l75.exported.includes('albumin-reserve-check'),
  JSON.stringify(l75).slice(0,700));


// loop76 mast-cell + ionizable lipid + corneal reserve
const l76 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('mast76Run').click();
  const mast=document.getElementById('mast76Out').innerText;
  document.getElementById('mast76Cells').value='20'; document.getElementById('mast76Run').click();
  const mastOk=document.getElementById('mast76Out').innerText;
  document.getElementById('mast76Area').value='0'; document.getElementById('mast76Run').click();
  const mastBad=document.getElementById('mast76Out').innerText;
  document.getElementById('lip76Run').click();
  const lip=document.getElementById('lip76Out').innerText;
  document.getElementById('lip76Pka').value='6.2'; document.getElementById('lip76Run').click();
  const lipOk=document.getElementById('lip76Out').innerText;
  document.getElementById('lip76Blood').value='15'; document.getElementById('lip76Run').click();
  const lipBad=document.getElementById('lip76Out').innerText;
  document.getElementById('cor76Run').click();
  const cor=document.getElementById('cor76Out').innerText;
  document.getElementById('cor76Loss').value='15'; document.getElementById('cor76Run').click();
  const corOk=document.getElementById('cor76Out').innerText;
  document.getElementById('cor76Floor').value='2600'; document.getElementById('cor76Run').click();
  const corBad=document.getElementById('cor76Out').innerText;
  document.getElementById('mast76Cells').value='90'; document.getElementById('mast76Area').value='0.5'; document.getElementById('mast76Run').click();
  document.getElementById('lip76Pka').value='7.0'; document.getElementById('lip76Blood').value='7.4'; document.getElementById('lip76Run').click();
  document.getElementById('cor76Floor').value='1500'; document.getElementById('cor76Loss').value='35'; document.getElementById('cor76Run').click();
  document.getElementById('mast76Export').click(); document.getElementById('lip76Export').click(); document.getElementById('cor76Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {mast,mastOk,mastBad,lip,lipOk,lipBad,cor,corOk,corBad,exported:downloads.join(' ')};
});
t('loop76 mast-cell + ionizable lipid + corneal reserve',
  /density 180\.0 per mm2/.test(l76.mast) && /MAST-CELL WARNING/.test(l76.mast) && /below the chosen high threshold/.test(l76.mastOk) && /area above 0/.test(l76.mastBad) &&
  /protonated 28\.5% in blood/.test(l76.lip) && /96\.9% in endosome/.test(l76.lip) && /PROTONATION WARNING/.test(l76.lip) && /switch behaves/.test(l76.lipOk) && /between 0 and 14/.test(l76.lipBad) &&
  /about 31\.4 years/.test(l76.cor) && /RESERVE WARNING/.test(l76.cor) && /many decades/.test(l76.corOk) && /threshold below the current value/.test(l76.corBad) &&
  l76.exported.includes('mast-cell-density-check') && l76.exported.includes('ionizable-lipid-protonation-check') && l76.exported.includes('corneal-endothelial-reserve-check'),
  JSON.stringify(l76).slice(0,700));



// loop77 eosinophil + ultrasound cavitation + photoreceptor reserve
const l77 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('eos77Run').click();
  const eos=document.getElementById('eos77Out').innerText;
  document.getElementById('eos77Cells').value='20'; document.getElementById('eos77Run').click();
  const eosOk=document.getElementById('eos77Out').innerText;
  document.getElementById('eos77Area').value='0'; document.getElementById('eos77Run').click();
  const eosBad=document.getElementById('eos77Out').innerText;
  document.getElementById('cav77Run').click();
  const cav=document.getElementById('cav77Out').innerText;
  document.getElementById('cav77Share').value='20'; document.getElementById('cav77Run').click();
  const cavOk=document.getElementById('cav77Out').innerText;
  document.getElementById('cav77Share').value='101'; document.getElementById('cav77Run').click();
  const cavBad=document.getElementById('cav77Out').innerText;
  document.getElementById('pho77Run').click();
  const pho=document.getElementById('pho77Out').innerText;
  document.getElementById('pho77Loss').value='500'; document.getElementById('pho77Run').click();
  const phoOk=document.getElementById('pho77Out').innerText;
  document.getElementById('pho77Floor').value='100000'; document.getElementById('pho77Run').click();
  const phoBad=document.getElementById('pho77Out').innerText;
  document.getElementById('eos77Cells').value='75'; document.getElementById('eos77Area').value='0.5'; document.getElementById('eos77Run').click();
  document.getElementById('cav77Share').value='2'; document.getElementById('cav77Run').click();
  document.getElementById('pho77Floor').value='60000'; document.getElementById('pho77Loss').value='1300'; document.getElementById('pho77Run').click();
  document.getElementById('eos77Export').click(); document.getElementById('cav77Export').click(); document.getElementById('pho77Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {eos,eosOk,eosBad,cav,cavOk,cavBad,pho,phoOk,phoBad,exported:downloads.join(' ')};
});
t('loop77 eosinophil + ultrasound cavitation + photoreceptor reserve',
  /density 150\.0 per mm2/.test(l77.eos) && /EOSINOPHIL WARNING/.test(l77.eos) && /below the chosen high threshold/.test(l77.eosOk) && /area above 0/.test(l77.eosBad) &&
  /gives 2\.00e\+9 packets of 1\.00e\+10 needed/.test(l77.cav) && /bubbles needed 5\.00e\+9/.test(l77.cav) && /CAVITATION WARNING/.test(l77.cav) && /reach the needed level/.test(l77.cavOk) && /at most 100/.test(l77.cavBad) &&
  /about 30\.8 years/.test(l77.pho) && /RESERVE WARNING/.test(l77.pho) && /many decades/.test(l77.phoOk) && /threshold below the current value/.test(l77.phoBad) &&
  l77.exported.includes('eosinophil-density-check') && l77.exported.includes('ultrasound-cavitation-delivery-check') && l77.exported.includes('photoreceptor-reserve-check'),
  JSON.stringify(l77).slice(0,700));


// loop78 basophil + magnetic targeting + hair-follicle reserve
const l78 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('bas78Run').click();
  const bas=document.getElementById('bas78Out').innerText;
  document.getElementById('bas78Cells').value='10'; document.getElementById('bas78Run').click();
  const basOk=document.getElementById('bas78Out').innerText;
  document.getElementById('bas78Area').value='0'; document.getElementById('bas78Run').click();
  const basBad=document.getElementById('bas78Out').innerText;
  document.getElementById('mag78Run').click();
  const mag=document.getElementById('mag78Out').innerText;
  document.getElementById('mag78Capture').value='20'; document.getElementById('mag78Run').click();
  const magOk=document.getElementById('mag78Out').innerText;
  document.getElementById('mag78Capture').value='101'; document.getElementById('mag78Run').click();
  const magBad=document.getElementById('mag78Out').innerText;
  document.getElementById('hai78Run').click();
  const hai=document.getElementById('hai78Out').innerText;
  document.getElementById('hai78Loss').value='0.7'; document.getElementById('hai78Run').click();
  const haiOk=document.getElementById('hai78Out').innerText;
  document.getElementById('hai78Floor').value='160'; document.getElementById('hai78Run').click();
  const haiBad=document.getElementById('hai78Out').innerText;
  document.getElementById('bas78Cells').value='40'; document.getElementById('bas78Area').value='0.5'; document.getElementById('bas78Run').click();
  document.getElementById('mag78Capture').value='3'; document.getElementById('mag78Run').click();
  document.getElementById('hai78Floor').value='100'; document.getElementById('hai78Loss').value='2'; document.getElementById('hai78Run').click();
  document.getElementById('bas78Export').click(); document.getElementById('mag78Export').click(); document.getElementById('hai78Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {bas,basOk,basBad,mag,magOk,magBad,hai,haiOk,haiBad,exported:downloads.join(' ')};
});
t('loop78 basophil + magnetic targeting + hair-follicle reserve',
  /density 80\.0 per mm2/.test(l78.bas) && /BASOPHIL WARNING/.test(l78.bas) && /below the chosen high threshold/.test(l78.basOk) && /area above 0/.test(l78.basBad) &&
  /gives 1\.5 mg of 5\.0 mg needed/.test(l78.mag) && /injected dose needed 333\.3 mg/.test(l78.mag) && /MAGNETIC WARNING/.test(l78.mag) && /reaches the needed level/.test(l78.magOk) && /at most 100/.test(l78.magBad) &&
  /about 30\.0 years/.test(l78.hai) && /RESERVE WARNING/.test(l78.hai) && /many decades/.test(l78.haiOk) && /threshold below the current value/.test(l78.haiBad) &&
  l78.exported.includes('basophil-density-check') && l78.exported.includes('magnetic-targeting-delivery-check') && l78.exported.includes('hair-follicle-reserve-check'),
  JSON.stringify(l78).slice(0,700));


// loop79 platelet ratio + electroporation + sweat-gland reserve
const l79 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('plr79Run').click();
  const plr=document.getElementById('plr79Out').innerText;
  document.getElementById('plr79Lymph').value='4'; document.getElementById('plr79Run').click();
  const plrOk=document.getElementById('plr79Out').innerText;
  document.getElementById('plr79Lymph').value='0'; document.getElementById('plr79Run').click();
  const plrBad=document.getElementById('plr79Out').innerText;
  document.getElementById('ele79Run').click();
  const ele=document.getElementById('ele79Out').innerText;
  document.getElementById('ele79Porated').value='90'; document.getElementById('ele79Survive').value='80'; document.getElementById('ele79Run').click();
  const eleOk=document.getElementById('ele79Out').innerText;
  document.getElementById('ele79Porated').value='101'; document.getElementById('ele79Run').click();
  const eleBad=document.getElementById('ele79Out').innerText;
  document.getElementById('swe79Run').click();
  const swe=document.getElementById('swe79Out').innerText;
  document.getElementById('swe79Loss').value='0.8'; document.getElementById('swe79Run').click();
  const sweOk=document.getElementById('swe79Out').innerText;
  document.getElementById('swe79Floor').value='180'; document.getElementById('swe79Run').click();
  const sweBad=document.getElementById('swe79Out').innerText;
  document.getElementById('plr79Lymph').value='1.5'; document.getElementById('plr79Run').click();
  document.getElementById('ele79Porated').value='50'; document.getElementById('ele79Survive').value='60'; document.getElementById('ele79Run').click();
  document.getElementById('swe79Floor').value='110'; document.getElementById('swe79Loss').value='2.33'; document.getElementById('swe79Run').click();
  document.getElementById('plr79Export').click(); document.getElementById('ele79Export').click(); document.getElementById('swe79Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {plr,plrOk,plrBad,ele,eleOk,eleBad,swe,sweOk,sweBad,exported:downloads.join(' ')};
});
t('loop79 platelet ratio + electroporation + sweat-gland reserve',
  /gives ratio 300\.0/.test(l79.plr) && /PLATELET RATIO WARNING/.test(l79.plr) && /below the chosen high threshold/.test(l79.plrOk) && /lymphocytes above 0/.test(l79.plrBad) &&
  /gives 3\.00e\+7 of 5\.00e\+7 viable loaded cells needed/.test(l79.ele) && /cells needed 1\.67e\+8/.test(l79.ele) && /ELECTROPORATION WARNING/.test(l79.ele) && /reach the needed level/.test(l79.eleOk) && /at most 100/.test(l79.eleBad) &&
  /about 30\.0 years/.test(l79.swe) && /RESERVE WARNING/.test(l79.swe) && /many decades/.test(l79.sweOk) && /threshold below the current value/.test(l79.sweBad) &&
  l79.exported.includes('platelet-lymphocyte-ratio-check') && l79.exported.includes('electroporation-delivery-check') && l79.exported.includes('sweat-gland-reserve-check'),
  JSON.stringify(l79).slice(0,700));


// loop80 inflammation index + inhaled aerosol + periodontal reserve
const l80 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('sii80Run').click();
  const sii=document.getElementById('sii80Out').innerText;
  document.getElementById('sii80Lymph').value='4'; document.getElementById('sii80Run').click();
  const siiOk=document.getElementById('sii80Out').innerText;
  document.getElementById('sii80Lymph').value='0'; document.getElementById('sii80Run').click();
  const siiBad=document.getElementById('sii80Out').innerText;
  document.getElementById('aer80Run').click();
  const aer=document.getElementById('aer80Out').innerText;
  document.getElementById('aer80Resp').value='80'; document.getElementById('aer80Dep').value='50'; document.getElementById('aer80Run').click();
  const aerOk=document.getElementById('aer80Out').innerText;
  document.getElementById('aer80Resp').value='101'; document.getElementById('aer80Run').click();
  const aerBad=document.getElementById('aer80Out').innerText;
  document.getElementById('per80Run').click();
  const per=document.getElementById('per80Out').innerText;
  document.getElementById('per80Loss').value='0.05'; document.getElementById('per80Run').click();
  const perOk=document.getElementById('per80Out').innerText;
  document.getElementById('per80Floor').value='12'; document.getElementById('per80Run').click();
  const perBad=document.getElementById('per80Out').innerText;
  document.getElementById('sii80Lymph').value='1.5'; document.getElementById('sii80Run').click();
  document.getElementById('aer80Resp').value='40'; document.getElementById('aer80Dep').value='25'; document.getElementById('aer80Run').click();
  document.getElementById('per80Floor').value='7'; document.getElementById('per80Loss').value='0.17'; document.getElementById('per80Run').click();
  document.getElementById('sii80Export').click(); document.getElementById('aer80Export').click(); document.getElementById('per80Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {sii,siiOk,siiBad,aer,aerOk,aerBad,per,perOk,perBad,exported:downloads.join(' ')};
});
t('loop80 inflammation index + inhaled aerosol + periodontal reserve',
  /gives index 1800\.0/.test(l80.sii) && /INFLAMMATION INDEX WARNING/.test(l80.sii) && /below the chosen high threshold/.test(l80.siiOk) && /lymphocytes above 0/.test(l80.siiBad) &&
  /gives 1\.0 mg of 2\.0 mg needed/.test(l80.aer) && /inhaled dose needed 20\.0 mg/.test(l80.aer) && /AEROSOL WARNING/.test(l80.aer) && /reach the needed level/.test(l80.aerOk) && /at most 100/.test(l80.aerBad) &&
  /about 29\.4 years/.test(l80.per) && /RESERVE WARNING/.test(l80.per) && /many decades/.test(l80.perOk) && /threshold below the current value/.test(l80.perBad) &&
  l80.exported.includes('systemic-immune-inflammation-check') && l80.exported.includes('inhaled-aerosol-deposition-check') && l80.exported.includes('periodontal-reserve-check'),
  JSON.stringify(l80).slice(0,700));


// loop81 monocyte ratio + nasal delivery + disc-height reserve
const l81 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('mlr81Run').click();
  const mlr=document.getElementById('mlr81Out').innerText;
  document.getElementById('mlr81Lymph').value='4'; document.getElementById('mlr81Run').click();
  const mlrOk=document.getElementById('mlr81Out').innerText;
  document.getElementById('mlr81Lymph').value='0'; document.getElementById('mlr81Run').click();
  const mlrBad=document.getElementById('mlr81Out').innerText;
  document.getElementById('nas81Run').click();
  const nas=document.getElementById('nas81Out').innerText;
  document.getElementById('nas81Dep').value='80'; document.getElementById('nas81Ret').value='50'; document.getElementById('nas81Run').click();
  const nasOk=document.getElementById('nas81Out').innerText;
  document.getElementById('nas81Dep').value='101'; document.getElementById('nas81Run').click();
  const nasBad=document.getElementById('nas81Out').innerText;
  document.getElementById('dis81Run').click();
  const dis=document.getElementById('dis81Out').innerText;
  document.getElementById('dis81Loss').value='0.03'; document.getElementById('dis81Run').click();
  const disOk=document.getElementById('dis81Out').innerText;
  document.getElementById('dis81Floor').value='10'; document.getElementById('dis81Run').click();
  const disBad=document.getElementById('dis81Out').innerText;
  document.getElementById('mlr81Lymph').value='1.5'; document.getElementById('mlr81Run').click();
  document.getElementById('nas81Dep').value='30'; document.getElementById('nas81Ret').value='20'; document.getElementById('nas81Run').click();
  document.getElementById('dis81Floor').value='7'; document.getElementById('dis81Loss').value='0.1'; document.getElementById('dis81Run').click();
  document.getElementById('mlr81Export').click(); document.getElementById('nas81Export').click(); document.getElementById('dis81Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {mlr,mlrOk,mlrBad,nas,nasOk,nasBad,dis,disOk,disBad,exported:downloads.join(' ')};
});
t('loop81 monocyte ratio + nasal delivery + disc-height reserve',
  /gives ratio 0\.60/.test(l81.mlr) && /MONOCYTE RATIO WARNING/.test(l81.mlr) && /below the chosen high threshold/.test(l81.mlrOk) && /lymphocytes above 0/.test(l81.mlrBad) &&
  /gives 0\.12 mg of 0\.50 mg needed/.test(l81.nas) && /nasal dose needed 8\.3 mg/.test(l81.nas) && /NASAL WARNING/.test(l81.nas) && /reach the needed level/.test(l81.nasOk) && /at most 100/.test(l81.nasBad) &&
  /about 30\.0 years/.test(l81.dis) && /RESERVE WARNING/.test(l81.dis) && /many decades/.test(l81.disOk) && /threshold below the current value/.test(l81.disBad) &&
  l81.exported.includes('monocyte-lymphocyte-ratio-check') && l81.exported.includes('nasal-delivery-check') && l81.exported.includes('disc-height-reserve-check'),
  JSON.stringify(l81).slice(0,700));


// loop82 Glasgow score + sublingual delivery + tendon elasticity reserve
const l82 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('gps82Run').click();
  const gps=document.getElementById('gps82Out').innerText;
  document.getElementById('gps82Crp').value='5'; document.getElementById('gps82Alb').value='40'; document.getElementById('gps82Run').click();
  const gpsOk=document.getElementById('gps82Out').innerText;
  document.getElementById('gps82Crp').value='-1'; document.getElementById('gps82Run').click();
  const gpsBad=document.getElementById('gps82Out').innerText;
  document.getElementById('sub82Run').click();
  const sub=document.getElementById('sub82Out').innerText;
  document.getElementById('sub82Dis').value='90'; document.getElementById('sub82Abs').value='60'; document.getElementById('sub82Run').click();
  const subOk=document.getElementById('sub82Out').innerText;
  document.getElementById('sub82Dis').value='101'; document.getElementById('sub82Run').click();
  const subBad=document.getElementById('sub82Out').innerText;
  document.getElementById('ten82Run').click();
  const ten=document.getElementById('ten82Out').innerText;
  document.getElementById('ten82Loss').value='0.05'; document.getElementById('ten82Run').click();
  const tenOk=document.getElementById('ten82Out').innerText;
  document.getElementById('ten82Floor').value='12'; document.getElementById('ten82Run').click();
  const tenBad=document.getElementById('ten82Out').innerText;
  document.getElementById('gps82Crp').value='25'; document.getElementById('gps82Alb').value='32'; document.getElementById('gps82Run').click();
  document.getElementById('sub82Dis').value='40'; document.getElementById('sub82Abs').value='30'; document.getElementById('sub82Run').click();
  document.getElementById('ten82Floor').value='7'; document.getElementById('ten82Loss').value='0.17'; document.getElementById('ten82Run').click();
  document.getElementById('gps82Export').click(); document.getElementById('sub82Export').click(); document.getElementById('ten82Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {gps,gpsOk,gpsBad,sub,subOk,subBad,ten,tenOk,tenBad,exported:downloads.join(' ')};
});
t('loop82 Glasgow score + sublingual delivery + tendon elasticity reserve',
  /gives score 2 of 2/.test(l82.gps) && /GLASGOW SCORE WARNING/.test(l82.gps) && /Score sits at zero/.test(l82.gpsOk) && /CRP at least 0/.test(l82.gpsBad) &&
  /gives 0\.60 mg of 1\.50 mg needed/.test(l82.sub) && /sublingual dose needed 12\.5 mg/.test(l82.sub) && /SUBLINGUAL WARNING/.test(l82.sub) && /reach the needed level/.test(l82.subOk) && /at most 100/.test(l82.subBad) &&
  /about 29\.4 years/.test(l82.ten) && /RESERVE WARNING/.test(l82.ten) && /many decades/.test(l82.tenOk) && /threshold below the current value/.test(l82.tenBad) &&
  l82.exported.includes('glasgow-prognostic-score-check') && l82.exported.includes('sublingual-delivery-check') && l82.exported.includes('tendon-elasticity-reserve-check'),
  JSON.stringify(l82).slice(0,700));



// loop83 albumin-globulin ratio + transdermal patch + baroreflex reserve
const l83 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('agr83Run').click();
  const agr=document.getElementById('agr83Out').innerText;
  document.getElementById('agr83Alb').value='45'; document.getElementById('agr83Glob').value='30'; document.getElementById('agr83Run').click();
  const agrOk=document.getElementById('agr83Out').innerText;
  document.getElementById('agr83Glob').value='0'; document.getElementById('agr83Run').click();
  const agrBad=document.getElementById('agr83Out').innerText;
  document.getElementById('pat83Run').click();
  const pat=document.getElementById('pat83Out').innerText;
  document.getElementById('pat83Area').value='50'; document.getElementById('pat83Run').click();
  const patOk=document.getElementById('pat83Out').innerText;
  document.getElementById('pat83Abs').value='101'; document.getElementById('pat83Run').click();
  const patBad=document.getElementById('pat83Out').innerText;
  document.getElementById('bar83Run').click();
  const bar=document.getElementById('bar83Out').innerText;
  document.getElementById('bar83Loss').value='0.07'; document.getElementById('bar83Run').click();
  const barOk=document.getElementById('bar83Out').innerText;
  document.getElementById('bar83Floor').value='12'; document.getElementById('bar83Run').click();
  const barBad=document.getElementById('bar83Out').innerText;
  document.getElementById('agr83Alb').value='32'; document.getElementById('agr83Glob').value='40'; document.getElementById('agr83Run').click();
  document.getElementById('pat83Area').value='20'; document.getElementById('pat83Abs').value='50'; document.getElementById('pat83Run').click();
  document.getElementById('bar83Floor').value='6'; document.getElementById('bar83Loss').value='0.2'; document.getElementById('bar83Run').click();
  document.getElementById('agr83Export').click(); document.getElementById('pat83Export').click(); document.getElementById('bar83Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {agr,agrOk,agrBad,pat,patOk,patBad,bar,barOk,barBad,exported:downloads.join(' ')};
});
t('loop83 albumin-globulin ratio + transdermal patch + baroreflex reserve',
  /gives ratio 0\.80/.test(l83.agr) && /ALBUMIN-GLOBULIN WARNING/.test(l83.agr) && /at or above the chosen threshold/.test(l83.agrOk) && /globulin above 0/.test(l83.agrBad) &&
  /gives 0\.24 mg of 0\.50 mg needed/.test(l83.pat) && /patch area needed 41\.7 cm2/.test(l83.pat) && /PATCH WARNING/.test(l83.pat) && /reach the needed level/.test(l83.patOk) && /at most 100/.test(l83.patBad) &&
  /about 30\.0 years/.test(l83.bar) && /RESERVE WARNING/.test(l83.bar) && /many decades/.test(l83.barOk) && /threshold below the current value/.test(l83.barBad) &&
  l83.exported.includes('albumin-globulin-ratio-check') && l83.exported.includes('transdermal-patch-delivery-check') && l83.exported.includes('baroreflex-reserve-check'),
  JSON.stringify(l83).slice(0,700));


// loop84 prognostic nutritional index + eye-drop delivery + inspiratory-muscle reserve
const l84 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('pni84Run').click();
  const pni=document.getElementById('pni84Out').innerText;
  document.getElementById('pni84Alb').value='45'; document.getElementById('pni84Lym').value='2'; document.getElementById('pni84Run').click();
  const pniOk=document.getElementById('pni84Out').innerText;
  document.getElementById('pni84Lym').value='0'; document.getElementById('pni84Run').click();
  const pniBad=document.getElementById('pni84Out').innerText;
  document.getElementById('eye84Run').click();
  const eye=document.getElementById('eye84Out').innerText;
  document.getElementById('eye84Ret').value='50'; document.getElementById('eye84Pen').value='20'; document.getElementById('eye84Run').click();
  const eyeOk=document.getElementById('eye84Out').innerText;
  document.getElementById('eye84Pen').value='101'; document.getElementById('eye84Run').click();
  const eyeBad=document.getElementById('eye84Out').innerText;
  document.getElementById('mip84Run').click();
  const mip=document.getElementById('mip84Out').innerText;
  document.getElementById('mip84Loss').value='0.5'; document.getElementById('mip84Run').click();
  const mipOk=document.getElementById('mip84Out').innerText;
  document.getElementById('mip84Floor').value='90'; document.getElementById('mip84Run').click();
  const mipBad=document.getElementById('mip84Out').innerText;
  document.getElementById('pni84Alb').value='32'; document.getElementById('pni84Lym').value='1.2'; document.getElementById('pni84Run').click();
  document.getElementById('eye84Ret').value='20'; document.getElementById('eye84Pen').value='5'; document.getElementById('eye84Run').click();
  document.getElementById('mip84Floor').value='50'; document.getElementById('mip84Loss').value='1.33'; document.getElementById('mip84Run').click();
  document.getElementById('pni84Export').click(); document.getElementById('eye84Export').click(); document.getElementById('mip84Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {pni,pniOk,pniBad,eye,eyeOk,eyeBad,mip,mipOk,mipBad,exported:downloads.join(' ')};
});
t('loop84 prognostic nutritional index + eye-drop delivery + inspiratory-muscle reserve',
  /gives index 38\.0/.test(l84.pni) && /NUTRITIONAL INDEX WARNING/.test(l84.pni) && /at or above the chosen threshold/.test(l84.pniOk) && /lymphocytes above 0/.test(l84.pniBad) &&
  /gives 0\.010 mg of 0\.05 mg needed/.test(l84.eye) && /drop dose needed 5\.0 mg/.test(l84.eye) && /EYE-DROP WARNING/.test(l84.eye) && /reach the needed level/.test(l84.eyeOk) && /at most 100/.test(l84.eyeBad) &&
  /about 30\.1 years/.test(l84.mip) && /RESERVE WARNING/.test(l84.mip) && /many decades/.test(l84.mipOk) && /threshold below the current value/.test(l84.mipBad) &&
  l84.exported.includes('prognostic-nutritional-index-check') && l84.exported.includes('eye-drop-delivery-check') && l84.exported.includes('inspiratory-muscle-reserve-check'),
  JSON.stringify(l84).slice(0,700));

// loop85 CONUT + buccal film + chair-stand reserve
const l85 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('con85Run').click();
  const con=document.getElementById('con85Out').innerText;
  document.getElementById('con85Alb').value='40'; document.getElementById('con85Chol').value='200'; document.getElementById('con85Lym').value='2'; document.getElementById('con85Run').click();
  const conOk=document.getElementById('con85Out').innerText;
  document.getElementById('con85Chol').value='0'; document.getElementById('con85Run').click();
  const conBad=document.getElementById('con85Out').innerText;
  document.getElementById('buc85Run').click();
  const buc=document.getElementById('buc85Out').innerText;
  document.getElementById('buc85Dis').value='90'; document.getElementById('buc85Abs').value='60'; document.getElementById('buc85Run').click();
  const bucOk=document.getElementById('buc85Out').innerText;
  document.getElementById('buc85Abs').value='101'; document.getElementById('buc85Run').click();
  const bucBad=document.getElementById('buc85Out').innerText;
  document.getElementById('chr85Run').click();
  const chr=document.getElementById('chr85Out').innerText;
  document.getElementById('chr85Loss').value='0.12'; document.getElementById('chr85Run').click();
  const chrOk=document.getElementById('chr85Out').innerText;
  document.getElementById('chr85Floor').value='18'; document.getElementById('chr85Run').click();
  const chrBad=document.getElementById('chr85Out').innerText;
  document.getElementById('con85Alb').value='32'; document.getElementById('con85Chol').value='130'; document.getElementById('con85Lym').value='1'; document.getElementById('con85Run').click();
  document.getElementById('buc85Dis').value='60'; document.getElementById('buc85Abs').value='40'; document.getElementById('buc85Run').click();
  document.getElementById('chr85Floor').value='8'; document.getElementById('chr85Loss').value='0.33'; document.getElementById('chr85Run').click();
  document.getElementById('con85Export').click(); document.getElementById('buc85Export').click(); document.getElementById('chr85Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {con,conOk,conBad,buc,bucOk,bucBad,chr,chrOk,chrBad,exported:downloads.join(' ')};
});
t('loop85 CONUT + buccal film + chair-stand reserve',
  /gives score 6 of 12/.test(l85.con) && /CONUT WARNING/.test(l85.con) && /below the chosen warning threshold/.test(l85.conOk) && /cholesterol and lymphocytes above 0/.test(l85.conBad) &&
  /gives 1\.20 mg of 2\.00 mg needed/.test(l85.buc) && /film dose needed 8\.3 mg/.test(l85.buc) && /BUCCAL WARNING/.test(l85.buc) && /reach the needed level/.test(l85.bucOk) && /at most 100/.test(l85.bucBad) &&
  /about 30\.3 years/.test(l85.chr) && /RESERVE WARNING/.test(l85.chr) && /many decades/.test(l85.chrOk) && /threshold below the current value/.test(l85.chrBad) &&
  l85.exported.includes('conut-score-check') && l85.exported.includes('buccal-film-delivery-check') && l85.exported.includes('chair-stand-reserve-check'),
  JSON.stringify(l85).slice(0,700));


// loop86 GNRI + jet injector + timed up-and-go reserve
const l86 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('gnr86Run').click();
  const gnr=document.getElementById('gnr86Out').innerText;
  document.getElementById('gnr86Alb').value='45'; document.getElementById('gnr86Wt').value='65'; document.getElementById('gnr86Run').click();
  const gnrOk=document.getElementById('gnr86Out').innerText;
  document.getElementById('gnr86Wt').value='0'; document.getElementById('gnr86Run').click();
  const gnrBad=document.getElementById('gnr86Out').innerText;
  document.getElementById('jet86Run').click();
  const jet=document.getElementById('jet86Out').innerText;
  document.getElementById('jet86Pen').value='80'; document.getElementById('jet86Ret').value='70'; document.getElementById('jet86Run').click();
  const jetOk=document.getElementById('jet86Out').innerText;
  document.getElementById('jet86Ret').value='101'; document.getElementById('jet86Run').click();
  const jetBad=document.getElementById('jet86Out').innerText;
  document.getElementById('tug86Run').click();
  const tug=document.getElementById('tug86Out').innerText;
  document.getElementById('tug86Loss').value='0.05'; document.getElementById('tug86Run').click();
  const tugOk=document.getElementById('tug86Out').innerText;
  document.getElementById('tug86Floor').value='9'; document.getElementById('tug86Run').click();
  const tugBad=document.getElementById('tug86Out').innerText;
  document.getElementById('gnr86Alb').value='32'; document.getElementById('gnr86Wt').value='55'; document.getElementById('gnr86Run').click();
  document.getElementById('jet86Pen').value='40'; document.getElementById('jet86Ret').value='50'; document.getElementById('jet86Run').click();
  document.getElementById('tug86Floor').value='14'; document.getElementById('tug86Loss').value='0.17'; document.getElementById('tug86Run').click();
  document.getElementById('gnr86Export').click(); document.getElementById('jet86Export').click(); document.getElementById('tug86Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {gnr,gnrOk,gnrBad,jet,jetOk,jetBad,tug,tugOk,tugBad,exported:downloads.join(' ')};
});
t('loop86 GNRI + jet injector + timed up-and-go reserve',
  /gives index 82\.9/.test(l86.gnr) && /GNRI WARNING/.test(l86.gnr) && /at or above the chosen threshold/.test(l86.gnrOk) && /ideal weight above 0/.test(l86.gnrBad) &&
  /gives 1\.00 mg of 2\.00 mg needed/.test(l86.jet) && /jet dose needed 10\.0 mg/.test(l86.jet) && /JET WARNING/.test(l86.jet) && /reach the needed level/.test(l86.jetOk) && /at most 100/.test(l86.jetBad) &&
  /about 29\.4 years/.test(l86.tug) && /RESERVE WARNING/.test(l86.tug) && /many decades/.test(l86.tugOk) && /threshold above the current value/.test(l86.tugBad) &&
  l86.exported.includes('gnri-check') && l86.exported.includes('jet-injector-delivery-check') && l86.exported.includes('timed-up-and-go-reserve-check'),
  JSON.stringify(l86).slice(0,700));


// loop87 CRP-albumin ratio + osmotic pump + shoulder-range reserve
const l87 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('car87Run').click();
  const car=document.getElementById('car87Out').innerText;
  document.getElementById('car87Crp').value='5'; document.getElementById('car87Alb').value='45'; document.getElementById('car87Run').click();
  const carOk=document.getElementById('car87Out').innerText;
  document.getElementById('car87Alb').value='0'; document.getElementById('car87Run').click();
  const carBad=document.getElementById('car87Out').innerText;
  document.getElementById('osm87Run').click();
  const osm=document.getElementById('osm87Out').innerText;
  document.getElementById('osm87Flow').value='2.5'; document.getElementById('osm87Run').click();
  const osmOk=document.getElementById('osm87Out').innerText;
  document.getElementById('osm87Flow').value='0'; document.getElementById('osm87Run').click();
  const osmBad=document.getElementById('osm87Out').innerText;
  document.getElementById('sho87Run').click();
  const sho=document.getElementById('sho87Out').innerText;
  document.getElementById('sho87Loss').value='0.5'; document.getElementById('sho87Run').click();
  const shoOk=document.getElementById('sho87Out').innerText;
  document.getElementById('sho87Floor').value='160'; document.getElementById('sho87Run').click();
  const shoBad=document.getElementById('sho87Out').innerText;
  document.getElementById('car87Crp').value='25'; document.getElementById('car87Alb').value='32'; document.getElementById('car87Run').click();
  document.getElementById('osm87Flow').value='0.5'; document.getElementById('osm87Run').click();
  document.getElementById('sho87Floor').value='120'; document.getElementById('sho87Loss').value='1.33'; document.getElementById('sho87Run').click();
  document.getElementById('car87Export').click(); document.getElementById('osm87Export').click(); document.getElementById('sho87Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {car,carOk,carBad,osm,osmOk,osmBad,sho,shoOk,shoBad,exported:downloads.join(' ')};
});
t('loop87 CRP-albumin ratio + osmotic pump + shoulder-range reserve',
  /gives ratio 0\.78/.test(l87.car) && /CRP-ALBUMIN WARNING/.test(l87.car) && /below the chosen threshold/.test(l87.carOk) && /albumin above 0/.test(l87.carBad) &&
  /gives 0\.12 mg of 0\.50 mg needed/.test(l87.osm) && /flow needed 2\.08/.test(l87.osm) && /OSMOTIC WARNING/.test(l87.osm) && /reach the needed level/.test(l87.osmOk) && /above 0/.test(l87.osmBad) &&
  /about 30\.1 years/.test(l87.sho) && /RESERVE WARNING/.test(l87.sho) && /many decades/.test(l87.shoOk) && /threshold below the current value/.test(l87.shoBad) &&
  l87.exported.includes('crp-albumin-ratio-check') && l87.exported.includes('osmotic-pump-delivery-check') && l87.exported.includes('shoulder-range-reserve-check'),
  JSON.stringify(l87).slice(0,700));

// loop88 fibrinogen-albumin ratio + vaginal ring + ankle dorsiflexion reserve
const l88 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('far88Run').click();
  const far=document.getElementById('far88Out').innerText;
  document.getElementById('far88Fib').value='2.5'; document.getElementById('far88Alb').value='45'; document.getElementById('far88Run').click();
  const farOk=document.getElementById('far88Out').innerText;
  document.getElementById('far88Alb').value='0'; document.getElementById('far88Run').click();
  const farBad=document.getElementById('far88Out').innerText;
  document.getElementById('ring88Run').click();
  const ring=document.getElementById('ring88Out').innerText;
  document.getElementById('ring88Rate').value='200'; document.getElementById('ring88Run').click();
  const ringOk=document.getElementById('ring88Out').innerText;
  document.getElementById('ring88Abs').value='101'; document.getElementById('ring88Run').click();
  const ringBad=document.getElementById('ring88Out').innerText;
  document.getElementById('ank88Run').click();
  const ank=document.getElementById('ank88Out').innerText;
  document.getElementById('ank88Loss').value='0.1'; document.getElementById('ank88Run').click();
  const ankOk=document.getElementById('ank88Out').innerText;
  document.getElementById('ank88Floor').value='15'; document.getElementById('ank88Run').click();
  const ankBad=document.getElementById('ank88Out').innerText;
  document.getElementById('far88Fib').value='4.5'; document.getElementById('far88Alb').value='32'; document.getElementById('far88Run').click();
  document.getElementById('ring88Rate').value='100'; document.getElementById('ring88Abs').value='60'; document.getElementById('ring88Run').click();
  document.getElementById('ank88Floor').value='5'; document.getElementById('ank88Loss').value='0.33'; document.getElementById('ank88Run').click();
  document.getElementById('far88Export').click(); document.getElementById('ring88Export').click(); document.getElementById('ank88Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {far,farOk,farBad,ring,ringOk,ringBad,ank,ankOk,ankBad,exported:downloads.join(' ')};
});
t('loop88 fibrinogen-albumin ratio + vaginal ring + ankle dorsiflexion reserve',
  /gives scaled ratio 14\.1/.test(l88.far) && /FIBRINOGEN-ALBUMIN WARNING/.test(l88.far) && /below the chosen threshold/.test(l88.farOk) && /albumin above 0/.test(l88.farBad) &&
  /gives 1\.26 mg of 2\.00 mg needed/.test(l88.ring) && /release needed 158\.7/.test(l88.ring) && /RING WARNING/.test(l88.ring) && /reach the needed level/.test(l88.ringOk) && /at most 100/.test(l88.ringBad) &&
  /about 30\.3 years/.test(l88.ank) && /RESERVE WARNING/.test(l88.ank) && /many decades/.test(l88.ankOk) && /threshold below the current value/.test(l88.ankBad) &&
  l88.exported.includes('fibrinogen-albumin-ratio-check') && l88.exported.includes('vaginal-ring-delivery-check') && l88.exported.includes('ankle-dorsiflexion-reserve-check'),
  JSON.stringify(l88).slice(0,700));


// loop89 CALLY index + subdermal implant + hip flexion reserve
const l89 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('cal89Run').click();
  const cal=document.getElementById('cal89Out').innerText;
  document.getElementById('cal89Alb').value='45'; document.getElementById('cal89Lym').value='2'; document.getElementById('cal89Crp').value='5'; document.getElementById('cal89Run').click();
  const calOk=document.getElementById('cal89Out').innerText;
  document.getElementById('cal89Crp').value='0'; document.getElementById('cal89Run').click();
  const calBad=document.getElementById('cal89Out').innerText;
  document.getElementById('imp89Run').click();
  const imp=document.getElementById('imp89Out').innerText;
  document.getElementById('imp89Rate').value='100'; document.getElementById('imp89Run').click();
  const impOk=document.getElementById('imp89Out').innerText;
  document.getElementById('imp89Abs').value='101'; document.getElementById('imp89Run').click();
  const impBad=document.getElementById('imp89Out').innerText;
  document.getElementById('hip89Run').click();
  const hip=document.getElementById('hip89Out').innerText;
  document.getElementById('hip89Loss').value='0.3'; document.getElementById('hip89Run').click();
  const hipOk=document.getElementById('hip89Out').innerText;
  document.getElementById('hip89Floor').value='120'; document.getElementById('hip89Run').click();
  const hipBad=document.getElementById('hip89Out').innerText;
  document.getElementById('cal89Alb').value='32'; document.getElementById('cal89Lym').value='1.2'; document.getElementById('cal89Crp').value='25'; document.getElementById('cal89Run').click();
  document.getElementById('imp89Rate').value='50'; document.getElementById('imp89Abs').value='80'; document.getElementById('imp89Run').click();
  document.getElementById('hip89Floor').value='90'; document.getElementById('hip89Loss').value='1'; document.getElementById('hip89Run').click();
  document.getElementById('cal89Export').click(); document.getElementById('imp89Export').click(); document.getElementById('hip89Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {cal,calOk,calBad,imp,impOk,impBad,hip,hipOk,hipBad,exported:downloads.join(' ')};
});
t('loop89 CALLY index + subdermal implant + hip flexion reserve',
  /gives CALLY index 1\.54/.test(l89.cal) && /CALLY WARNING/.test(l89.cal) && /at or above the chosen threshold/.test(l89.calOk) && /CRP above 0/.test(l89.calBad) &&
  /gives 7\.20 mg of 10\.00 mg needed/.test(l89.imp) && /release needed 69\.4/.test(l89.imp) && /IMPLANT WARNING/.test(l89.imp) && /reach the needed level/.test(l89.impOk) && /at most 100/.test(l89.impBad) &&
  /about 30\.0 years/.test(l89.hip) && /RESERVE WARNING/.test(l89.hip) && /many decades/.test(l89.hipOk) && /threshold below the current value/.test(l89.hipBad) &&
  l89.exported.includes('cally-index-check') && l89.exported.includes('subdermal-implant-delivery-check') && l89.exported.includes('hip-flexion-reserve-check'),
  JSON.stringify(l89).slice(0,700));

// loop90 LDH-albumin ratio + intraperitoneal delivery + knee flexion reserve
const l90 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('ldh90Run').click();
  const ldh=document.getElementById('ldh90Out').innerText;
  document.getElementById('ldh90Val').value='180'; document.getElementById('ldh90Alb').value='45'; document.getElementById('ldh90Run').click();
  const ldhOk=document.getElementById('ldh90Out').innerText;
  document.getElementById('ldh90Alb').value='0'; document.getElementById('ldh90Run').click();
  const ldhBad=document.getElementById('ldh90Out').innerText;
  document.getElementById('ip90Run').click();
  const ip=document.getElementById('ip90Out').innerText;
  document.getElementById('ip90Ret').value='90'; document.getElementById('ip90Abs').value='60'; document.getElementById('ip90Run').click();
  const ipOk=document.getElementById('ip90Out').innerText;
  document.getElementById('ip90Abs').value='101'; document.getElementById('ip90Run').click();
  const ipBad=document.getElementById('ip90Out').innerText;
  document.getElementById('kne90Run').click();
  const kne=document.getElementById('kne90Out').innerText;
  document.getElementById('kne90Loss').value='0.35'; document.getElementById('kne90Run').click();
  const kneOk=document.getElementById('kne90Out').innerText;
  document.getElementById('kne90Floor').value='135'; document.getElementById('kne90Run').click();
  const kneBad=document.getElementById('kne90Out').innerText;
  document.getElementById('ldh90Val').value='480'; document.getElementById('ldh90Alb').value='32'; document.getElementById('ldh90Run').click();
  document.getElementById('ip90Ret').value='60'; document.getElementById('ip90Abs').value='30'; document.getElementById('ip90Run').click();
  document.getElementById('kne90Floor').value='100'; document.getElementById('kne90Loss').value='1.17'; document.getElementById('kne90Run').click();
  document.getElementById('ldh90Export').click(); document.getElementById('ip90Export').click(); document.getElementById('kne90Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {ldh,ldhOk,ldhBad,ip,ipOk,ipBad,kne,kneOk,kneBad,exported:downloads.join(' ')};
});
t('loop90 LDH-albumin ratio + intraperitoneal delivery + knee flexion reserve',
  /gives ratio 15\.0/.test(l90.ldh) && /LDH-ALBUMIN WARNING/.test(l90.ldh) && /below the chosen threshold/.test(l90.ldhOk) && /albumin above 0/.test(l90.ldhBad) &&
  /gives 9\.0 mg of 20\.0 mg needed/.test(l90.ip) && /dose needed 111\.1/.test(l90.ip) && /INTRAPERITONEAL WARNING/.test(l90.ip) && /reach the needed level/.test(l90.ipOk) && /at most 100/.test(l90.ipBad) &&
  /about 29\.9 years/.test(l90.kne) && /RESERVE WARNING/.test(l90.kne) && /many decades/.test(l90.kneOk) && /threshold below the current value/.test(l90.kneBad) &&
  l90.exported.includes('ldh-albumin-ratio-check') && l90.exported.includes('intraperitoneal-delivery-check') && l90.exported.includes('knee-flexion-reserve-check'),
  JSON.stringify(l90).slice(0,700));


// loop91 ferritin-albumin ratio + pleural delivery + elbow flexion reserve
const l91 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('fer91Run').click();
  const fer=document.getElementById('fer91Out').innerText;
  document.getElementById('fer91Val').value='200'; document.getElementById('fer91Alb').value='45'; document.getElementById('fer91Run').click();
  const ferOk=document.getElementById('fer91Out').innerText;
  document.getElementById('fer91Alb').value='0'; document.getElementById('fer91Run').click();
  const ferBad=document.getElementById('fer91Out').innerText;
  document.getElementById('ple91Run').click();
  const ple=document.getElementById('ple91Out').innerText;
  document.getElementById('ple91Ret').value='90'; document.getElementById('ple91Abs').value='70'; document.getElementById('ple91Run').click();
  const pleOk=document.getElementById('ple91Out').innerText;
  document.getElementById('ple91Abs').value='101'; document.getElementById('ple91Run').click();
  const pleBad=document.getElementById('ple91Out').innerText;
  document.getElementById('elb91Run').click();
  const elb=document.getElementById('elb91Out').innerText;
  document.getElementById('elb91Loss').value='0.35'; document.getElementById('elb91Run').click();
  const elbOk=document.getElementById('elb91Out').innerText;
  document.getElementById('elb91Floor').value='145'; document.getElementById('elb91Run').click();
  const elbBad=document.getElementById('elb91Out').innerText;
  document.getElementById('fer91Val').value='800'; document.getElementById('fer91Alb').value='32'; document.getElementById('fer91Run').click();
  document.getElementById('ple91Ret').value='50'; document.getElementById('ple91Abs').value='40'; document.getElementById('ple91Run').click();
  document.getElementById('elb91Floor').value='110'; document.getElementById('elb91Loss').value='1.17'; document.getElementById('elb91Run').click();
  document.getElementById('fer91Export').click(); document.getElementById('ple91Export').click(); document.getElementById('elb91Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {fer,ferOk,ferBad,ple,pleOk,pleBad,elb,elbOk,elbBad,exported:downloads.join(' ')};
});
t('loop91 ferritin-albumin ratio + pleural delivery + elbow flexion reserve',
  /gives ratio 25\.0/.test(l91.fer) && /FERRITIN-ALBUMIN WARNING/.test(l91.fer) && /below the chosen threshold/.test(l91.ferOk) && /albumin above 0/.test(l91.ferBad) &&
  /gives 4\.0 mg of 10\.0 mg needed/.test(l91.ple) && /dose needed 50\.0/.test(l91.ple) && /PLEURAL WARNING/.test(l91.ple) && /reach the needed level/.test(l91.pleOk) && /at most 100/.test(l91.pleBad) &&
  /about 29\.9 years/.test(l91.elb) && /RESERVE WARNING/.test(l91.elb) && /many decades/.test(l91.elbOk) && /threshold below the current value/.test(l91.elbBad) &&
  l91.exported.includes('ferritin-albumin-ratio-check') && l91.exported.includes('pleural-delivery-check') && l91.exported.includes('elbow-flexion-reserve-check'),
  JSON.stringify(l91).slice(0,700));


// loop92 D-dimer-albumin ratio + intravesical delivery + wrist flexion reserve
const l92 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('ddi92Run').click();
  const ddi=document.getElementById('ddi92Out').innerText;
  document.getElementById('ddi92Val').value='0.4'; document.getElementById('ddi92Alb').value='45'; document.getElementById('ddi92Run').click();
  const ddiOk=document.getElementById('ddi92Out').innerText;
  document.getElementById('ddi92Alb').value='0'; document.getElementById('ddi92Run').click();
  const ddiBad=document.getElementById('ddi92Out').innerText;
  document.getElementById('bla92Run').click();
  const bla=document.getElementById('bla92Out').innerText;
  document.getElementById('bla92Ret').value='90'; document.getElementById('bla92Abs').value='50'; document.getElementById('bla92Run').click();
  const blaOk=document.getElementById('bla92Out').innerText;
  document.getElementById('bla92Abs').value='101'; document.getElementById('bla92Run').click();
  const blaBad=document.getElementById('bla92Out').innerText;
  document.getElementById('wri92Run').click();
  const wri=document.getElementById('wri92Out').innerText;
  document.getElementById('wri92Loss').value='0.3'; document.getElementById('wri92Run').click();
  const wriOk=document.getElementById('wri92Out').innerText;
  document.getElementById('wri92Floor').value='80'; document.getElementById('wri92Run').click();
  const wriBad=document.getElementById('wri92Out').innerText;
  document.getElementById('ddi92Val').value='2.4'; document.getElementById('ddi92Alb').value='32'; document.getElementById('ddi92Run').click();
  document.getElementById('bla92Ret').value='60'; document.getElementById('bla92Abs').value='25'; document.getElementById('bla92Run').click();
  document.getElementById('wri92Floor').value='50'; document.getElementById('wri92Loss').value='1'; document.getElementById('wri92Run').click();
  document.getElementById('ddi92Export').click(); document.getElementById('bla92Export').click(); document.getElementById('wri92Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {ddi,ddiOk,ddiBad,bla,blaOk,blaBad,wri,wriOk,wriBad,exported:downloads.join(' ')};
});
t('loop92 D-dimer-albumin ratio + intravesical delivery + wrist flexion reserve',
  /gives scaled ratio 7\.5/.test(l92.ddi) && /D-DIMER-ALBUMIN WARNING/.test(l92.ddi) && /below the chosen threshold/.test(l92.ddiOk) && /albumin above 0/.test(l92.ddiBad) &&
  /gives 6\.0 mg of 12\.0 mg needed/.test(l92.bla) && /dose needed 80\.0/.test(l92.bla) && /INTRAVESICAL WARNING/.test(l92.bla) && /reach the needed level/.test(l92.blaOk) && /at most 100/.test(l92.blaBad) &&
  /about 30\.0 years/.test(l92.wri) && /RESERVE WARNING/.test(l92.wri) && /many decades/.test(l92.wriOk) && /threshold below the current value/.test(l92.wriBad) &&
  l92.exported.includes('d-dimer-albumin-ratio-check') && l92.exported.includes('intravesical-delivery-check') && l92.exported.includes('wrist-flexion-reserve-check'),
  JSON.stringify(l92).slice(0,700));

// loop93 uric-acid-albumin ratio + intra-articular delivery + neck rotation reserve
const l93 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('ura93Run').click();
  const ura=document.getElementById('ura93Out').innerText;
  document.getElementById('ura93Val').value='300'; document.getElementById('ura93Alb').value='45'; document.getElementById('ura93Run').click();
  const uraOk=document.getElementById('ura93Out').innerText;
  document.getElementById('ura93Alb').value='0'; document.getElementById('ura93Run').click();
  const uraBad=document.getElementById('ura93Out').innerText;
  document.getElementById('joi93Run').click();
  const joi=document.getElementById('joi93Out').innerText;
  document.getElementById('joi93Ret').value='90'; document.getElementById('joi93Abs').value='70'; document.getElementById('joi93Run').click();
  const joiOk=document.getElementById('joi93Out').innerText;
  document.getElementById('joi93Abs').value='101'; document.getElementById('joi93Run').click();
  const joiBad=document.getElementById('joi93Out').innerText;
  document.getElementById('nec93Run').click();
  const nec=document.getElementById('nec93Out').innerText;
  document.getElementById('nec93Loss').value='0.3'; document.getElementById('nec93Run').click();
  const necOk=document.getElementById('nec93Out').innerText;
  document.getElementById('nec93Floor').value='80'; document.getElementById('nec93Run').click();
  const necBad=document.getElementById('nec93Out').innerText;
  document.getElementById('ura93Val').value='480'; document.getElementById('ura93Alb').value='32'; document.getElementById('ura93Run').click();
  document.getElementById('joi93Ret').value='70'; document.getElementById('joi93Abs').value='30'; document.getElementById('joi93Run').click();
  document.getElementById('nec93Floor').value='50'; document.getElementById('nec93Loss').value='1'; document.getElementById('nec93Run').click();
  document.getElementById('ura93Export').click(); document.getElementById('joi93Export').click(); document.getElementById('nec93Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {ura,uraOk,uraBad,joi,joiOk,joiBad,nec,necOk,necBad,exported:downloads.join(' ')};
});
t('loop93 uric-acid-albumin ratio + intra-articular delivery + neck rotation reserve',
  /gives ratio 15\.0/.test(l93.ura) && /URIC-ACID-ALBUMIN WARNING/.test(l93.ura) && /below the chosen threshold/.test(l93.uraOk) && /albumin above 0/.test(l93.uraBad) &&
  /gives 4\.2 mg of 10\.0 mg needed/.test(l93.joi) && /dose needed 47\.6/.test(l93.joi) && /INTRA-ARTICULAR WARNING/.test(l93.joi) && /reach the needed level/.test(l93.joiOk) && /at most 100/.test(l93.joiBad) &&
  /about 30\.0 years/.test(l93.nec) && /RESERVE WARNING/.test(l93.nec) && /many decades/.test(l93.necOk) && /threshold below the current value/.test(l93.necBad) &&
  l93.exported.includes('uric-acid-albumin-ratio-check') && l93.exported.includes('intra-articular-delivery-check') && l93.exported.includes('neck-rotation-reserve-check'),
  JSON.stringify(l93).slice(0,700));

// loop94 bilirubin-albumin ratio + intrathecal delivery + trunk rotation reserve
const l94 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('bil94Run').click();
  const bil=document.getElementById('bil94Out').innerText;
  document.getElementById('bil94Val').value='17'; document.getElementById('bil94Alb').value='45'; document.getElementById('bil94Run').click();
  const bilOk=document.getElementById('bil94Out').innerText;
  document.getElementById('bil94Alb').value='0'; document.getElementById('bil94Run').click();
  const bilBad=document.getElementById('bil94Out').innerText;
  document.getElementById('ith94Run').click();
  const ith=document.getElementById('ith94Out').innerText;
  document.getElementById('ith94Ret').value='90'; document.getElementById('ith94Abs').value='70'; document.getElementById('ith94Run').click();
  const ithOk=document.getElementById('ith94Out').innerText;
  document.getElementById('ith94Abs').value='101'; document.getElementById('ith94Run').click();
  const ithBad=document.getElementById('ith94Out').innerText;
  document.getElementById('tru94Run').click();
  const tru=document.getElementById('tru94Out').innerText;
  document.getElementById('tru94Loss').value='0.2'; document.getElementById('tru94Run').click();
  const truOk=document.getElementById('tru94Out').innerText;
  document.getElementById('tru94Floor').value='45'; document.getElementById('tru94Run').click();
  const truBad=document.getElementById('tru94Out').innerText;
  document.getElementById('bil94Val').value='68'; document.getElementById('bil94Alb').value='32'; document.getElementById('bil94Run').click();
  document.getElementById('ith94Ret').value='60'; document.getElementById('ith94Abs').value='40'; document.getElementById('ith94Run').click();
  document.getElementById('tru94Floor').value='25'; document.getElementById('tru94Loss').value='0.67'; document.getElementById('tru94Run').click();
  document.getElementById('bil94Export').click(); document.getElementById('ith94Export').click(); document.getElementById('tru94Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {bil,bilOk,bilBad,ith,ithOk,ithBad,tru,truOk,truBad,exported:downloads.join(' ')};
});
t('loop94 bilirubin-albumin ratio + intrathecal delivery + trunk rotation reserve',
  /gives ratio 2\.1/.test(l94.bil) && /BILIRUBIN-ALBUMIN WARNING/.test(l94.bil) && /below the chosen threshold/.test(l94.bilOk) && /albumin above 0/.test(l94.bilBad) &&
  /gives 2\.4 mg of 5\.0 mg needed/.test(l94.ith) && /dose needed 20\.8/.test(l94.ith) && /INTRATHECAL WARNING/.test(l94.ith) && /reach the needed level/.test(l94.ithOk) && /at most 100/.test(l94.ithBad) &&
  /about 29\.9 years/.test(l94.tru) && /RESERVE WARNING/.test(l94.tru) && /many decades/.test(l94.truOk) && /threshold below the current value/.test(l94.truBad) &&
  l94.exported.includes('bilirubin-albumin-ratio-check') && l94.exported.includes('intrathecal-delivery-check') && l94.exported.includes('trunk-rotation-reserve-check'),
  JSON.stringify(l94).slice(0,700));

// loop95 creatinine-albumin ratio + pericardial delivery + forearm rotation reserve
const l95 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('cre95Run').click();
  const cre=document.getElementById('cre95Out').innerText;
  document.getElementById('cre95Val').value='80'; document.getElementById('cre95Alb').value='45'; document.getElementById('cre95Run').click();
  const creOk=document.getElementById('cre95Out').innerText;
  document.getElementById('cre95Alb').value='0'; document.getElementById('cre95Run').click();
  const creBad=document.getElementById('cre95Out').innerText;
  document.getElementById('per95Run').click();
  const per=document.getElementById('per95Out').innerText;
  document.getElementById('per95Ret').value='90'; document.getElementById('per95Abs').value='70'; document.getElementById('per95Run').click();
  const perOk=document.getElementById('per95Out').innerText;
  document.getElementById('per95Abs').value='101'; document.getElementById('per95Run').click();
  const perBad=document.getElementById('per95Out').innerText;
  document.getElementById('for95Run').click();
  const fore=document.getElementById('for95Out').innerText;
  document.getElementById('for95Loss').value='0.3'; document.getElementById('for95Run').click();
  const foreOk=document.getElementById('for95Out').innerText;
  document.getElementById('for95Floor').value='90'; document.getElementById('for95Run').click();
  const foreBad=document.getElementById('for95Out').innerText;
  document.getElementById('cre95Val').value='180'; document.getElementById('cre95Alb').value='32'; document.getElementById('cre95Run').click();
  document.getElementById('per95Ret').value='50'; document.getElementById('per95Abs').value='30'; document.getElementById('per95Run').click();
  document.getElementById('for95Floor').value='60'; document.getElementById('for95Loss').value='1'; document.getElementById('for95Run').click();
  document.getElementById('cre95Export').click(); document.getElementById('per95Export').click(); document.getElementById('for95Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {cre,creOk,creBad,per,perOk,perBad,fore,foreOk,foreBad,exported:downloads.join(' ')};
});
t('loop95 creatinine-albumin ratio + pericardial delivery + forearm rotation reserve',
  /gives ratio 5\.6/.test(l95.cre) && /CREATININE-ALBUMIN WARNING/.test(l95.cre) && /below the chosen threshold/.test(l95.creOk) && /albumin above 0/.test(l95.creBad) &&
  /gives 4\.5 mg of 10\.0 mg needed/.test(l95.per) && /dose needed 66\.7/.test(l95.per) && /PERICARDIAL WARNING/.test(l95.per) && /reach the needed level/.test(l95.perOk) && /at most 100/.test(l95.perBad) &&
  /about 30\.0 years/.test(l95.fore) && /RESERVE WARNING/.test(l95.fore) && /many decades/.test(l95.foreOk) && /threshold below the current value/.test(l95.foreBad) &&
  l95.exported.includes('creatinine-albumin-ratio-check') && l95.exported.includes('pericardial-delivery-check') && l95.exported.includes('forearm-rotation-reserve-check'),
  JSON.stringify(l95).slice(0,700));

// loop96 ALP-albumin ratio + intraosseous delivery + thumb opposition reserve
const l96 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('alp96Run').click();
  const alp=document.getElementById('alp96Out').innerText;
  document.getElementById('alp96Val').value='120'; document.getElementById('alp96Alb').value='45'; document.getElementById('alp96Run').click();
  const alpOk=document.getElementById('alp96Out').innerText;
  document.getElementById('alp96Alb').value='0'; document.getElementById('alp96Run').click();
  const alpBad=document.getElementById('alp96Out').innerText;
  document.getElementById('ios96Run').click();
  const ios=document.getElementById('ios96Out').innerText;
  document.getElementById('ios96Ret').value='90'; document.getElementById('ios96Abs').value='70'; document.getElementById('ios96Run').click();
  const iosOk=document.getElementById('ios96Out').innerText;
  document.getElementById('ios96Abs').value='101'; document.getElementById('ios96Run').click();
  const iosBad=document.getElementById('ios96Out').innerText;
  document.getElementById('thu96Run').click();
  const thu=document.getElementById('thu96Out').innerText;
  document.getElementById('thu96Loss').value='0.05'; document.getElementById('thu96Run').click();
  const thuOk=document.getElementById('thu96Out').innerText;
  document.getElementById('thu96Floor').value='9'; document.getElementById('thu96Run').click();
  const thuBad=document.getElementById('thu96Out').innerText;
  document.getElementById('alp96Val').value='320'; document.getElementById('alp96Alb').value='32'; document.getElementById('alp96Run').click();
  document.getElementById('ios96Ret').value='60'; document.getElementById('ios96Abs').value='40'; document.getElementById('ios96Run').click();
  document.getElementById('thu96Floor').value='5'; document.getElementById('thu96Loss').value='0.13'; document.getElementById('thu96Run').click();
  document.getElementById('alp96Export').click(); document.getElementById('ios96Export').click(); document.getElementById('thu96Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {alp,alpOk,alpBad,ios,iosOk,iosBad,thu,thuOk,thuBad,exported:downloads.join(' ')};
});
t('loop96 ALP-albumin ratio + intraosseous delivery + thumb opposition reserve',
  /gives ratio 10\.0/.test(l96.alp) && /ALP-ALBUMIN WARNING/.test(l96.alp) && /below the chosen threshold/.test(l96.alpOk) && /albumin above 0/.test(l96.alpBad) &&
  /gives 4\.8 mg of 10\.0 mg needed/.test(l96.ios) && /dose needed 41\.7/.test(l96.ios) && /INTRAOSSEOUS WARNING/.test(l96.ios) && /reach the needed level/.test(l96.iosOk) && /at most 100/.test(l96.iosBad) &&
  /about 30\.8 years/.test(l96.thu) && /RESERVE WARNING/.test(l96.thu) && /many decades/.test(l96.thuOk) && /threshold below the current value/.test(l96.thuBad) &&
  l96.exported.includes('alp-albumin-ratio-check') && l96.exported.includes('intraosseous-delivery-check') && l96.exported.includes('thumb-opposition-reserve-check'),
  JSON.stringify(l96).slice(0,700));


// loop97 GGT-albumin ratio + intravitreal delivery + jaw opening reserve
const l97 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('ggt97Run').click();
  const ggt=document.getElementById('ggt97Out').innerText;
  document.getElementById('ggt97Val').value='60'; document.getElementById('ggt97Alb').value='45'; document.getElementById('ggt97Run').click();
  const ggtOk=document.getElementById('ggt97Out').innerText;
  document.getElementById('ggt97Alb').value='0'; document.getElementById('ggt97Run').click();
  const ggtBad=document.getElementById('ggt97Out').innerText;
  document.getElementById('vit97Run').click();
  const vit=document.getElementById('vit97Out').innerText;
  document.getElementById('vit97Ret').value='90'; document.getElementById('vit97Abs').value='80'; document.getElementById('vit97Run').click();
  const vitOk=document.getElementById('vit97Out').innerText;
  document.getElementById('vit97Abs').value='101'; document.getElementById('vit97Run').click();
  const vitBad=document.getElementById('vit97Out').innerText;
  document.getElementById('jaw97Run').click();
  const jaw=document.getElementById('jaw97Out').innerText;
  document.getElementById('jaw97Loss').value='0.15'; document.getElementById('jaw97Run').click();
  const jawOk=document.getElementById('jaw97Out').innerText;
  document.getElementById('jaw97Floor').value='50'; document.getElementById('jaw97Run').click();
  const jawBad=document.getElementById('jaw97Out').innerText;
  document.getElementById('ggt97Val').value='240'; document.getElementById('ggt97Alb').value='32'; document.getElementById('ggt97Run').click();
  document.getElementById('vit97Ret').value='70'; document.getElementById('vit97Abs').value='40'; document.getElementById('vit97Run').click();
  document.getElementById('jaw97Floor').value='35'; document.getElementById('jaw97Loss').value='0.5'; document.getElementById('jaw97Run').click();
  document.getElementById('ggt97Export').click(); document.getElementById('vit97Export').click(); document.getElementById('jaw97Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {ggt,ggtOk,ggtBad,vit,vitOk,vitBad,jaw,jawOk,jawBad,exported:downloads.join(' ')};
});
t('loop97 GGT-albumin ratio + intravitreal delivery + jaw opening reserve',
  /gives ratio 7\.5/.test(l97.ggt) && /GGT-ALBUMIN WARNING/.test(l97.ggt) && /below the chosen threshold/.test(l97.ggtOk) && /albumin above 0/.test(l97.ggtBad) &&
  /gives 1\.4 mg of 3\.0 mg needed/.test(l97.vit) && /dose needed 10\.7/.test(l97.vit) && /INTRAVITREAL WARNING/.test(l97.vit) && /reach the needed level/.test(l97.vitOk) && /at most 100/.test(l97.vitBad) &&
  /about 30\.0 years/.test(l97.jaw) && /RESERVE WARNING/.test(l97.jaw) && /many decades/.test(l97.jawOk) && /threshold below the current value/.test(l97.jawBad) &&
  l97.exported.includes('ggt-albumin-ratio-check') && l97.exported.includes('intravitreal-delivery-check') && l97.exported.includes('jaw-opening-reserve-check'),
  JSON.stringify(l97).slice(0,700));


// loop98 AST-albumin ratio + epidural delivery + pinch strength reserve
const l98 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('ast98Run').click();
  const ast=document.getElementById('ast98Out').innerText;
  document.getElementById('ast98Val').value='40'; document.getElementById('ast98Alb').value='45'; document.getElementById('ast98Run').click();
  const astOk=document.getElementById('ast98Out').innerText;
  document.getElementById('ast98Alb').value='0'; document.getElementById('ast98Run').click();
  const astBad=document.getElementById('ast98Out').innerText;
  document.getElementById('epi98Run').click();
  const epi=document.getElementById('epi98Out').innerText;
  document.getElementById('epi98Ret').value='90'; document.getElementById('epi98Abs').value='70'; document.getElementById('epi98Run').click();
  const epiOk=document.getElementById('epi98Out').innerText;
  document.getElementById('epi98Abs').value='101'; document.getElementById('epi98Run').click();
  const epiBad=document.getElementById('epi98Out').innerText;
  document.getElementById('pin98Run').click();
  const pin=document.getElementById('pin98Out').innerText;
  document.getElementById('pin98Loss').value='0.05'; document.getElementById('pin98Run').click();
  const pinOk=document.getElementById('pin98Out').innerText;
  document.getElementById('pin98Floor').value='8'; document.getElementById('pin98Run').click();
  const pinBad=document.getElementById('pin98Out').innerText;
  document.getElementById('ast98Val').value='320'; document.getElementById('ast98Alb').value='32'; document.getElementById('ast98Run').click();
  document.getElementById('epi98Ret').value='60'; document.getElementById('epi98Abs').value='30'; document.getElementById('epi98Run').click();
  document.getElementById('pin98Floor').value='4'; document.getElementById('pin98Loss').value='0.13'; document.getElementById('pin98Run').click();
  document.getElementById('ast98Export').click(); document.getElementById('epi98Export').click(); document.getElementById('pin98Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {ast,astOk,astBad,epi,epiOk,epiBad,pin,pinOk,pinBad,exported:downloads.join(' ')};
});
t('loop98 AST-albumin ratio + epidural delivery + pinch strength reserve',
  /gives ratio 10\.0/.test(l98.ast) && /AST-ALBUMIN WARNING/.test(l98.ast) && /below the chosen threshold/.test(l98.astOk) && /albumin above 0/.test(l98.astBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l98.epi) && /dose needed 55\.6/.test(l98.epi) && /EPIDURAL WARNING/.test(l98.epi) && /reach the needed level/.test(l98.epiOk) && /at most 100/.test(l98.epiBad) &&
  /about 30\.8 years/.test(l98.pin) && /RESERVE WARNING/.test(l98.pin) && /many decades/.test(l98.pinOk) && /threshold below the current value/.test(l98.pinBad) &&
  l98.exported.includes('ast-albumin-ratio-check') && l98.exported.includes('epidural-delivery-check') && l98.exported.includes('pinch-strength-reserve-check'),
  JSON.stringify(l98).slice(0,700));


// loop99 ALT-albumin ratio + subcutaneous depot delivery + toe flexion reserve
const l99 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('alt99Run').click();
  const alt=document.getElementById('alt99Out').innerText;
  document.getElementById('alt99Val').value='40'; document.getElementById('alt99Alb').value='45'; document.getElementById('alt99Run').click();
  const altOk=document.getElementById('alt99Out').innerText;
  document.getElementById('alt99Alb').value='0'; document.getElementById('alt99Run').click();
  const altBad=document.getElementById('alt99Out').innerText;
  document.getElementById('sub99Run').click();
  const sub=document.getElementById('sub99Out').innerText;
  document.getElementById('sub99Ret').value='90'; document.getElementById('sub99Abs').value='70'; document.getElementById('sub99Run').click();
  const subOk=document.getElementById('sub99Out').innerText;
  document.getElementById('sub99Abs').value='101'; document.getElementById('sub99Run').click();
  const subBad=document.getElementById('sub99Out').innerText;
  document.getElementById('toe99Run').click();
  const toe=document.getElementById('toe99Out').innerText;
  document.getElementById('toe99Loss').value='0.3'; document.getElementById('toe99Run').click();
  const toeOk=document.getElementById('toe99Out').innerText;
  document.getElementById('toe99Floor').value='70'; document.getElementById('toe99Run').click();
  const toeBad=document.getElementById('toe99Out').innerText;
  document.getElementById('alt99Val').value='320'; document.getElementById('alt99Alb').value='32'; document.getElementById('alt99Run').click();
  document.getElementById('sub99Ret').value='60'; document.getElementById('sub99Abs').value='30'; document.getElementById('sub99Run').click();
  document.getElementById('toe99Floor').value='40'; document.getElementById('toe99Loss').value='1'; document.getElementById('toe99Run').click();
  document.getElementById('alt99Export').click(); document.getElementById('sub99Export').click(); document.getElementById('toe99Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {alt,altOk,altBad,sub,subOk,subBad,toe,toeOk,toeBad,exported:downloads.join(' ')};
});
t('loop99 ALT-albumin ratio + subcutaneous depot delivery + toe flexion reserve',
  /gives ratio 10\.0/.test(l99.alt) && /ALT-ALBUMIN WARNING/.test(l99.alt) && /below the chosen threshold/.test(l99.altOk) && /albumin above 0/.test(l99.altBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l99.sub) && /dose needed 55\.6/.test(l99.sub) && /SUBCUTANEOUS WARNING/.test(l99.sub) && /reach the needed level/.test(l99.subOk) && /at most 100/.test(l99.subBad) &&
  /about 30\.0 years/.test(l99.toe) && /RESERVE WARNING/.test(l99.toe) && /many decades/.test(l99.toeOk) && /threshold below the current value/.test(l99.toeBad) &&
  l99.exported.includes('alt-albumin-ratio-check') && l99.exported.includes('subcutaneous-delivery-check') && l99.exported.includes('toe-flexion-reserve-check'),
  JSON.stringify(l99).slice(0,700));


// loop100 amylase-albumin ratio + intramuscular depot delivery + heel-rise reserve
const l100 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('amy100Run').click();
  const amy=document.getElementById('amy100Out').innerText;
  document.getElementById('amy100Val').value='80'; document.getElementById('amy100Alb').value='45'; document.getElementById('amy100Run').click();
  const amyOk=document.getElementById('amy100Out').innerText;
  document.getElementById('amy100Alb').value='0'; document.getElementById('amy100Run').click();
  const amyBad=document.getElementById('amy100Out').innerText;
  document.getElementById('im100Run').click();
  const im=document.getElementById('im100Out').innerText;
  document.getElementById('im100Ret').value='90'; document.getElementById('im100Abs').value='70'; document.getElementById('im100Run').click();
  const imOk=document.getElementById('im100Out').innerText;
  document.getElementById('im100Abs').value='101'; document.getElementById('im100Run').click();
  const imBad=document.getElementById('im100Out').innerText;
  document.getElementById('heel100Run').click();
  const heel=document.getElementById('heel100Out').innerText;
  document.getElementById('heel100Loss').value='0.15'; document.getElementById('heel100Run').click();
  const heelOk=document.getElementById('heel100Out').innerText;
  document.getElementById('heel100Floor').value='25'; document.getElementById('heel100Run').click();
  const heelBad=document.getElementById('heel100Out').innerText;
  document.getElementById('amy100Val').value='320'; document.getElementById('amy100Alb').value='32'; document.getElementById('amy100Run').click();
  document.getElementById('im100Ret').value='60'; document.getElementById('im100Abs').value='30'; document.getElementById('im100Run').click();
  document.getElementById('heel100Floor').value='10'; document.getElementById('heel100Loss').value='0.5'; document.getElementById('heel100Run').click();
  document.getElementById('amy100Export').click(); document.getElementById('im100Export').click(); document.getElementById('heel100Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {amy,amyOk,amyBad,im,imOk,imBad,heel,heelOk,heelBad,exported:downloads.join(' ')};
});
t('loop100 amylase-albumin ratio + intramuscular depot delivery + heel-rise reserve',
  /gives ratio 10\.0/.test(l100.amy) && /AMYLASE-ALBUMIN WARNING/.test(l100.amy) && /below the chosen threshold/.test(l100.amyOk) && /albumin above 0/.test(l100.amyBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l100.im) && /dose needed 55\.6/.test(l100.im) && /INTRAMUSCULAR WARNING/.test(l100.im) && /reach the needed level/.test(l100.imOk) && /at most 100/.test(l100.imBad) &&
  /about 30\.0 years/.test(l100.heel) && /RESERVE WARNING/.test(l100.heel) && /many decades/.test(l100.heelOk) && /threshold below the current value/.test(l100.heelBad) &&
  l100.exported.includes('amylase-albumin-ratio-check') && l100.exported.includes('intramuscular-delivery-check') && l100.exported.includes('heel-rise-reserve-check'),
  JSON.stringify(l100).slice(0,700));


// loop101 lipase-albumin ratio + intravenous infusion delivery + sit-to-stand reserve
const l101 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('lip101Run').click();
  const lip=document.getElementById('lip101Out').innerText;
  document.getElementById('lip101Val').value='120'; document.getElementById('lip101Alb').value='45'; document.getElementById('lip101Run').click();
  const lipOk=document.getElementById('lip101Out').innerText;
  document.getElementById('lip101Alb').value='0'; document.getElementById('lip101Run').click();
  const lipBad=document.getElementById('lip101Out').innerText;
  document.getElementById('iv101Run').click();
  const iv=document.getElementById('iv101Out').innerText;
  document.getElementById('iv101Ret').value='90'; document.getElementById('iv101Abs').value='70'; document.getElementById('iv101Run').click();
  const ivOk=document.getElementById('iv101Out').innerText;
  document.getElementById('iv101Abs').value='101'; document.getElementById('iv101Run').click();
  const ivBad=document.getElementById('iv101Out').innerText;
  document.getElementById('sit101Run').click();
  const sit=document.getElementById('sit101Out').innerText;
  document.getElementById('sit101Loss').value='0.12'; document.getElementById('sit101Run').click();
  const sitOk=document.getElementById('sit101Out').innerText;
  document.getElementById('sit101Floor').value='20'; document.getElementById('sit101Run').click();
  const sitBad=document.getElementById('sit101Out').innerText;
  document.getElementById('lip101Val').value='480'; document.getElementById('lip101Alb').value='32'; document.getElementById('lip101Run').click();
  document.getElementById('iv101Ret').value='60'; document.getElementById('iv101Abs').value='30'; document.getElementById('iv101Run').click();
  document.getElementById('sit101Floor').value='10'; document.getElementById('sit101Loss').value='0.33'; document.getElementById('sit101Run').click();
  document.getElementById('lip101Export').click(); document.getElementById('iv101Export').click(); document.getElementById('sit101Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {lip,lipOk,lipBad,iv,ivOk,ivBad,sit,sitOk,sitBad,exported:downloads.join(' ')};
});
t('loop101 lipase-albumin ratio + intravenous infusion delivery + sit-to-stand reserve',
  /gives ratio 15\.0/.test(l101.lip) && /LIPASE-ALBUMIN WARNING/.test(l101.lip) && /below the chosen threshold/.test(l101.lipOk) && /albumin above 0/.test(l101.lipBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l101.iv) && /dose needed 55\.6/.test(l101.iv) && /INTRAVENOUS WARNING/.test(l101.iv) && /reach the needed level/.test(l101.ivOk) && /at most 100/.test(l101.ivBad) &&
  /about 30\.3 years/.test(l101.sit) && /RESERVE WARNING/.test(l101.sit) && /many decades/.test(l101.sitOk) && /threshold below the current value/.test(l101.sitBad) &&
  l101.exported.includes('lipase-albumin-ratio-check') && l101.exported.includes('intravenous-delivery-check') && l101.exported.includes('sit-to-stand-reserve-check'),
  JSON.stringify(l101).slice(0,700));

// loop102 creatine-kinase-albumin ratio + intra-arterial delivery + stair-climb reserve
const l102 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('ck102Run').click();
  const ck=document.getElementById('ck102Out').innerText;
  document.getElementById('ck102Val').value='160'; document.getElementById('ck102Alb').value='45'; document.getElementById('ck102Run').click();
  const ckOk=document.getElementById('ck102Out').innerText;
  document.getElementById('ck102Alb').value='0'; document.getElementById('ck102Run').click();
  const ckBad=document.getElementById('ck102Out').innerText;
  document.getElementById('ia102Run').click();
  const ia=document.getElementById('ia102Out').innerText;
  document.getElementById('ia102Ret').value='90'; document.getElementById('ia102Abs').value='70'; document.getElementById('ia102Run').click();
  const iaOk=document.getElementById('ia102Out').innerText;
  document.getElementById('ia102Abs').value='101'; document.getElementById('ia102Run').click();
  const iaBad=document.getElementById('ia102Out').innerText;
  document.getElementById('stair102Run').click();
  const stair=document.getElementById('stair102Out').innerText;
  document.getElementById('stair102Loss').value='0.15'; document.getElementById('stair102Run').click();
  const stairOk=document.getElementById('stair102Out').innerText;
  document.getElementById('stair102Floor').value='24'; document.getElementById('stair102Run').click();
  const stairBad=document.getElementById('stair102Out').innerText;
  document.getElementById('ck102Val').value='640'; document.getElementById('ck102Alb').value='32'; document.getElementById('ck102Run').click();
  document.getElementById('ia102Ret').value='60'; document.getElementById('ia102Abs').value='30'; document.getElementById('ia102Run').click();
  document.getElementById('stair102Floor').value='12'; document.getElementById('stair102Loss').value='0.4'; document.getElementById('stair102Run').click();
  document.getElementById('ck102Export').click(); document.getElementById('ia102Export').click(); document.getElementById('stair102Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {ck,ckOk,ckBad,ia,iaOk,iaBad,stair,stairOk,stairBad,exported:downloads.join(' ')};
});
t('loop102 creatine-kinase-albumin ratio + intra-arterial delivery + stair-climb reserve',
  /gives ratio 20\.0/.test(l102.ck) && /CREATINE-KINASE-ALBUMIN WARNING/.test(l102.ck) && /below the chosen threshold/.test(l102.ckOk) && /albumin above 0/.test(l102.ckBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l102.ia) && /dose needed 55\.6/.test(l102.ia) && /INTRA-ARTERIAL WARNING/.test(l102.ia) && /reach the needed level/.test(l102.iaOk) && /at most 100/.test(l102.iaBad) &&
  /about 30\.0 years/.test(l102.stair) && /RESERVE WARNING/.test(l102.stair) && /many decades/.test(l102.stairOk) && /threshold below the current value/.test(l102.stairBad) &&
  l102.exported.includes('creatine-kinase-albumin-ratio-check') && l102.exported.includes('intra-arterial-delivery-check') && l102.exported.includes('stair-climb-reserve-check'),
  JSON.stringify(l102).slice(0,700));


// loop103 troponin-albumin ratio + intraportal delivery + tandem-stand reserve
const l103 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('trop103Run').click();
  const trop=document.getElementById('trop103Out').innerText;
  document.getElementById('trop103Val').value='90'; document.getElementById('trop103Alb').value='45'; document.getElementById('trop103Run').click();
  const tropOk=document.getElementById('trop103Out').innerText;
  document.getElementById('trop103Alb').value='0'; document.getElementById('trop103Run').click();
  const tropBad=document.getElementById('trop103Out').innerText;
  document.getElementById('ip103Run').click();
  const ip=document.getElementById('ip103Out').innerText;
  document.getElementById('ip103Ret').value='90'; document.getElementById('ip103Abs').value='70'; document.getElementById('ip103Run').click();
  const ipOk=document.getElementById('ip103Out').innerText;
  document.getElementById('ip103Abs').value='101'; document.getElementById('ip103Run').click();
  const ipBad=document.getElementById('ip103Out').innerText;
  document.getElementById('tandem103Run').click();
  const tandem=document.getElementById('tandem103Out').innerText;
  document.getElementById('tandem103Loss').value='0.15'; document.getElementById('tandem103Run').click();
  const tandemOk=document.getElementById('tandem103Out').innerText;
  document.getElementById('tandem103Floor').value='30'; document.getElementById('tandem103Run').click();
  const tandemBad=document.getElementById('tandem103Out').innerText;
  document.getElementById('trop103Val').value='320'; document.getElementById('trop103Alb').value='32'; document.getElementById('trop103Run').click();
  document.getElementById('ip103Ret').value='60'; document.getElementById('ip103Abs').value='30'; document.getElementById('ip103Run').click();
  document.getElementById('tandem103Floor').value='15'; document.getElementById('tandem103Loss').value='0.5'; document.getElementById('tandem103Run').click();
  document.getElementById('trop103Export').click(); document.getElementById('ip103Export').click(); document.getElementById('tandem103Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {trop,tropOk,tropBad,ip,ipOk,ipBad,tandem,tandemOk,tandemBad,exported:downloads.join(' ')};
});
t('loop103 troponin-albumin ratio + intraportal delivery + tandem-stand reserve',
  /gives ratio 10\.0/.test(l103.trop) && /TROPONIN-ALBUMIN WARNING/.test(l103.trop) && /below the chosen threshold/.test(l103.tropOk) && /albumin above 0/.test(l103.tropBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l103.ip) && /dose needed 55\.6/.test(l103.ip) && /INTRAPORTAL WARNING/.test(l103.ip) && /reach the needed level/.test(l103.ipOk) && /at most 100/.test(l103.ipBad) &&
  /about 30\.0 years/.test(l103.tandem) && /RESERVE WARNING/.test(l103.tandem) && /many decades/.test(l103.tandemOk) && /threshold below the current value/.test(l103.tandemBad) &&
  l103.exported.includes('troponin-albumin-ratio-check') && l103.exported.includes('intraportal-delivery-check') && l103.exported.includes('tandem-stand-reserve-check'),
  JSON.stringify(l103).slice(0,700));


// loop104 BNP-albumin ratio + intracoronary delivery + eyes-closed stand reserve
const l104 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('bnp104Run').click();
  const bnp=document.getElementById('bnp104Out').innerText;
  document.getElementById('bnp104Val').value='90'; document.getElementById('bnp104Alb').value='45'; document.getElementById('bnp104Run').click();
  const bnpOk=document.getElementById('bnp104Out').innerText;
  document.getElementById('bnp104Alb').value='0'; document.getElementById('bnp104Run').click();
  const bnpBad=document.getElementById('bnp104Out').innerText;
  document.getElementById('ic104Run').click();
  const ip=document.getElementById('ic104Out').innerText;
  document.getElementById('ic104Ret').value='90'; document.getElementById('ic104Abs').value='70'; document.getElementById('ic104Run').click();
  const ipOk=document.getElementById('ic104Out').innerText;
  document.getElementById('ic104Abs').value='101'; document.getElementById('ic104Run').click();
  const ipBad=document.getElementById('ic104Out').innerText;
  document.getElementById('eyes104Run').click();
  const eyes=document.getElementById('eyes104Out').innerText;
  document.getElementById('eyes104Loss').value='0.12'; document.getElementById('eyes104Run').click();
  const eyesOk=document.getElementById('eyes104Out').innerText;
  document.getElementById('eyes104Floor').value='20'; document.getElementById('eyes104Run').click();
  const eyesBad=document.getElementById('eyes104Out').innerText;
  document.getElementById('bnp104Val').value='320'; document.getElementById('bnp104Alb').value='32'; document.getElementById('bnp104Run').click();
  document.getElementById('ic104Ret').value='60'; document.getElementById('ic104Abs').value='30'; document.getElementById('ic104Run').click();
  document.getElementById('eyes104Floor').value='10'; document.getElementById('eyes104Loss').value='0.33'; document.getElementById('eyes104Run').click();
  document.getElementById('bnp104Export').click(); document.getElementById('ic104Export').click(); document.getElementById('eyes104Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {bnp,bnpOk,bnpBad,ip,ipOk,ipBad,eyes,eyesOk,eyesBad,exported:downloads.join(' ')};
});
t('loop104 BNP-albumin ratio + intracoronary delivery + eyes-closed stand reserve',
  /gives ratio 10\.0/.test(l104.bnp) && /BNP-ALBUMIN WARNING/.test(l104.bnp) && /below the chosen threshold/.test(l104.bnpOk) && /albumin above 0/.test(l104.bnpBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l104.ip) && /dose needed 55\.6/.test(l104.ip) && /INTRACORONARY WARNING/.test(l104.ip) && /reach the needed level/.test(l104.ipOk) && /at most 100/.test(l104.ipBad) &&
  /about 30\.3 years/.test(l104.eyes) && /RESERVE WARNING/.test(l104.eyes) && /many decades/.test(l104.eyesOk) && /threshold below the current value/.test(l104.eyesBad) &&
  l104.exported.includes('bnp-albumin-ratio-check') && l104.exported.includes('intracoronary-delivery-check') && l104.exported.includes('eyes-closed-stand-reserve-check'),
  JSON.stringify(l104).slice(0,700));


// loop105 procalcitonin-albumin ratio + intradermal delivery + backward-walk reserve
const l105 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('pct105Run').click();
  const pct=document.getElementById('pct105Out').innerText;
  document.getElementById('pct105Val').value='0.9'; document.getElementById('pct105Alb').value='45'; document.getElementById('pct105Run').click();
  const pctOk=document.getElementById('pct105Out').innerText;
  document.getElementById('pct105Alb').value='0'; document.getElementById('pct105Run').click();
  const pctBad=document.getElementById('pct105Out').innerText;
  document.getElementById('id105Run').click();
  const idd=document.getElementById('id105Out').innerText;
  document.getElementById('id105Ret').value='90'; document.getElementById('id105Abs').value='70'; document.getElementById('id105Run').click();
  const idOk=document.getElementById('id105Out').innerText;
  document.getElementById('id105Abs').value='101'; document.getElementById('id105Run').click();
  const idBad=document.getElementById('id105Out').innerText;
  document.getElementById('back105Run').click();
  const back=document.getElementById('back105Out').innerText;
  document.getElementById('back105Loss').value='0.006'; document.getElementById('back105Run').click();
  const backOk=document.getElementById('back105Out').innerText;
  document.getElementById('back105Floor').value='1'; document.getElementById('back105Run').click();
  const backBad=document.getElementById('back105Out').innerText;
  document.getElementById('pct105Val').value='3.2'; document.getElementById('pct105Alb').value='32'; document.getElementById('pct105Run').click();
  document.getElementById('id105Ret').value='60'; document.getElementById('id105Abs').value='30'; document.getElementById('id105Run').click();
  document.getElementById('back105Floor').value='0.5'; document.getElementById('back105Loss').value='0.017'; document.getElementById('back105Run').click();
  document.getElementById('pct105Export').click(); document.getElementById('id105Export').click(); document.getElementById('back105Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {pct,pctOk,pctBad,idd,idOk,idBad,back,backOk,backBad,exported:downloads.join(' ')};
});
t('loop105 procalcitonin-albumin ratio + intradermal delivery + backward-walk reserve',
  /gives scaled ratio 10\.0/.test(l105.pct) && /PROCALCITONIN-ALBUMIN WARNING/.test(l105.pct) && /below the chosen threshold/.test(l105.pctOk) && /albumin above 0/.test(l105.pctBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l105.idd) && /dose needed 55\.6/.test(l105.idd) && /INTRADERMAL WARNING/.test(l105.idd) && /reach the needed level/.test(l105.idOk) && /at most 100/.test(l105.idBad) &&
  /about 29\.4 years/.test(l105.back) && /RESERVE WARNING/.test(l105.back) && /many decades/.test(l105.backOk) && /threshold below the current value/.test(l105.backBad) &&
  l105.exported.includes('procalcitonin-albumin-ratio-check') && l105.exported.includes('intradermal-delivery-check') && l105.exported.includes('backward-walk-reserve-check'),
  JSON.stringify(l105).slice(0,700));

// loop106 lactate-albumin ratio + perineural delivery + dual-task walk reserve
const l106 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('lac106Run').click();
  const lac=document.getElementById('lac106Out').innerText;
  document.getElementById('lac106Val').value='0.9'; document.getElementById('lac106Alb').value='45'; document.getElementById('lac106Run').click();
  const lacOk=document.getElementById('lac106Out').innerText;
  document.getElementById('lac106Alb').value='0'; document.getElementById('lac106Run').click();
  const lacBad=document.getElementById('lac106Out').innerText;
  document.getElementById('pn106Run').click();
  const pn=document.getElementById('pn106Out').innerText;
  document.getElementById('pn106Ret').value='90'; document.getElementById('pn106Abs').value='70'; document.getElementById('pn106Run').click();
  const pnOk=document.getElementById('pn106Out').innerText;
  document.getElementById('pn106Abs').value='101'; document.getElementById('pn106Run').click();
  const pnBad=document.getElementById('pn106Out').innerText;
  document.getElementById('dual106Run').click();
  const dual=document.getElementById('dual106Out').innerText;
  document.getElementById('dual106Loss').value='0.006'; document.getElementById('dual106Run').click();
  const dualOk=document.getElementById('dual106Out').innerText;
  document.getElementById('dual106Floor').value='1.2'; document.getElementById('dual106Run').click();
  const dualBad=document.getElementById('dual106Out').innerText;
  document.getElementById('lac106Val').value='3.2'; document.getElementById('lac106Alb').value='32'; document.getElementById('lac106Run').click();
  document.getElementById('pn106Ret').value='60'; document.getElementById('pn106Abs').value='30'; document.getElementById('pn106Run').click();
  document.getElementById('dual106Floor').value='0.7'; document.getElementById('dual106Loss').value='0.017'; document.getElementById('dual106Run').click();
  document.getElementById('lac106Export').click(); document.getElementById('pn106Export').click(); document.getElementById('dual106Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {lac,lacOk,lacBad,pn,pnOk,pnBad,dual,dualOk,dualBad,exported:downloads.join(' ')};
});
t('loop106 lactate-albumin ratio + perineural delivery + dual-task walk reserve',
  /gives scaled ratio 10\.0/.test(l106.lac) && /LACTATE-ALBUMIN WARNING/.test(l106.lac) && /below the chosen threshold/.test(l106.lacOk) && /albumin above 0/.test(l106.lacBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l106.pn) && /dose needed 55\.6/.test(l106.pn) && /PERINEURAL WARNING/.test(l106.pn) && /reach the needed level/.test(l106.pnOk) && /at most 100/.test(l106.pnBad) &&
  /about 29\.4 years/.test(l106.dual) && /RESERVE WARNING/.test(l106.dual) && /many decades/.test(l106.dualOk) && /threshold below the current value/.test(l106.dualBad) &&
  l106.exported.includes('lactate-albumin-ratio-check') && l106.exported.includes('perineural-delivery-check') && l106.exported.includes('dual-task-walk-reserve-check'),
  JSON.stringify(l106).slice(0,700));


// loop107 ketone-albumin ratio + rectal delivery + step-length reserve
const l107 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('ket107Run').click();
  const ket=document.getElementById('ket107Out').innerText;
  document.getElementById('ket107Val').value='0.9'; document.getElementById('ket107Alb').value='45'; document.getElementById('ket107Run').click();
  const ketOk=document.getElementById('ket107Out').innerText;
  document.getElementById('ket107Alb').value='0'; document.getElementById('ket107Run').click();
  const ketBad=document.getElementById('ket107Out').innerText;
  document.getElementById('rec107Run').click();
  const rec=document.getElementById('rec107Out').innerText;
  document.getElementById('rec107Ret').value='90'; document.getElementById('rec107Abs').value='70'; document.getElementById('rec107Run').click();
  const recOk=document.getElementById('rec107Out').innerText;
  document.getElementById('rec107Abs').value='101'; document.getElementById('rec107Run').click();
  const recBad=document.getElementById('rec107Out').innerText;
  document.getElementById('step107Run').click();
  const step=document.getElementById('step107Out').innerText;
  document.getElementById('step107Loss').value='0.003'; document.getElementById('step107Run').click();
  const stepOk=document.getElementById('step107Out').innerText;
  document.getElementById('step107Floor').value='0.7'; document.getElementById('step107Run').click();
  const stepBad=document.getElementById('step107Out').innerText;
  document.getElementById('ket107Val').value='3.2'; document.getElementById('ket107Alb').value='32'; document.getElementById('ket107Run').click();
  document.getElementById('rec107Ret').value='60'; document.getElementById('rec107Abs').value='30'; document.getElementById('rec107Run').click();
  document.getElementById('step107Floor').value='0.45'; document.getElementById('step107Loss').value='0.0083'; document.getElementById('step107Run').click();
  document.getElementById('ket107Export').click(); document.getElementById('rec107Export').click(); document.getElementById('step107Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {ket,ketOk,ketBad,rec,recOk,recBad,step,stepOk,stepBad,exported:downloads.join(' ')};
});
t('loop107 ketone-albumin ratio + rectal delivery + step-length reserve',
  /gives scaled ratio 10\.0/.test(l107.ket) && /KETONE-ALBUMIN WARNING/.test(l107.ket) && /below the chosen threshold/.test(l107.ketOk) && /albumin above 0/.test(l107.ketBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l107.rec) && /dose needed 55\.6/.test(l107.rec) && /RECTAL WARNING/.test(l107.rec) && /reach the needed level/.test(l107.recOk) && /at most 100/.test(l107.recBad) &&
  /about 30\.1 years/.test(l107.step) && /RESERVE WARNING/.test(l107.step) && /many decades/.test(l107.stepOk) && /threshold below the current value/.test(l107.stepBad) &&
  l107.exported.includes('ketone-albumin-ratio-check') && l107.exported.includes('rectal-delivery-check') && l107.exported.includes('step-length-reserve-check'),
  JSON.stringify(l107).slice(0,700));


// loop108 glucose-albumin ratio + vaginal-gel delivery + cadence reserve
const l108 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('glu108Run').click();
  const glu=document.getElementById('glu108Out').innerText;
  document.getElementById('glu108Val').value='90'; document.getElementById('glu108Alb').value='45'; document.getElementById('glu108Run').click();
  const gluOk=document.getElementById('glu108Out').innerText;
  document.getElementById('glu108Alb').value='0'; document.getElementById('glu108Run').click();
  const gluBad=document.getElementById('glu108Out').innerText;
  document.getElementById('vag108Run').click();
  const vag=document.getElementById('vag108Out').innerText;
  document.getElementById('vag108Ret').value='90'; document.getElementById('vag108Abs').value='70'; document.getElementById('vag108Run').click();
  const vagOk=document.getElementById('vag108Out').innerText;
  document.getElementById('vag108Abs').value='101'; document.getElementById('vag108Run').click();
  const vagBad=document.getElementById('vag108Out').innerText;
  document.getElementById('cad108Run').click();
  const cad=document.getElementById('cad108Out').innerText;
  document.getElementById('cad108Loss').value='0.3'; document.getElementById('cad108Run').click();
  const cadOk=document.getElementById('cad108Out').innerText;
  document.getElementById('cad108Floor').value='120'; document.getElementById('cad108Run').click();
  const cadBad=document.getElementById('cad108Out').innerText;
  document.getElementById('glu108Val').value='320'; document.getElementById('glu108Alb').value='32'; document.getElementById('glu108Run').click();
  document.getElementById('vag108Ret').value='60'; document.getElementById('vag108Abs').value='30'; document.getElementById('vag108Run').click();
  document.getElementById('cad108Floor').value='90'; document.getElementById('cad108Loss').value='1'; document.getElementById('cad108Run').click();
  document.getElementById('glu108Export').click(); document.getElementById('vag108Export').click(); document.getElementById('cad108Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {glu,gluOk,gluBad,vag,vagOk,vagBad,cad,cadOk,cadBad,exported:downloads.join(' ')};
});
t('loop108 glucose-albumin ratio + vaginal-gel delivery + cadence reserve',
  /gives ratio 10\.0/.test(l108.glu) && /GLUCOSE-ALBUMIN WARNING/.test(l108.glu) && /below the chosen threshold/.test(l108.gluOk) && /albumin above 0/.test(l108.gluBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l108.vag) && /dose needed 55\.6/.test(l108.vag) && /VAGINAL-GEL WARNING/.test(l108.vag) && /reach the needed level/.test(l108.vagOk) && /at most 100/.test(l108.vagBad) &&
  /about 30\.0 years/.test(l108.cad) && /RESERVE WARNING/.test(l108.cad) && /many decades/.test(l108.cadOk) && /threshold below the current value/.test(l108.cadBad) &&
  l108.exported.includes('glucose-albumin-ratio-check') && l108.exported.includes('vaginal-gel-delivery-check') && l108.exported.includes('cadence-reserve-check'),
  JSON.stringify(l108).slice(0,700));



// loop109 triglyceride-albumin ratio + transurethral-gel delivery + arm-curl reserve
const l109 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('tg109Run').click();
  const tg=document.getElementById('tg109Out').innerText;
  document.getElementById('tg109Val').value='90'; document.getElementById('tg109Alb').value='45'; document.getElementById('tg109Run').click();
  const tgOk=document.getElementById('tg109Out').innerText;
  document.getElementById('tg109Alb').value='0'; document.getElementById('tg109Run').click();
  const tgBad=document.getElementById('tg109Out').innerText;
  document.getElementById('ure109Run').click();
  const ure=document.getElementById('ure109Out').innerText;
  document.getElementById('ure109Ret').value='90'; document.getElementById('ure109Abs').value='70'; document.getElementById('ure109Run').click();
  const ureOk=document.getElementById('ure109Out').innerText;
  document.getElementById('ure109Abs').value='101'; document.getElementById('ure109Run').click();
  const ureBad=document.getElementById('ure109Out').innerText;
  document.getElementById('arm109Run').click();
  const arm=document.getElementById('arm109Out').innerText;
  document.getElementById('arm109Loss').value='0.15'; document.getElementById('arm109Run').click();
  const armOk=document.getElementById('arm109Out').innerText;
  document.getElementById('arm109Floor').value='25'; document.getElementById('arm109Run').click();
  const armBad=document.getElementById('arm109Out').innerText;
  document.getElementById('tg109Val').value='320'; document.getElementById('tg109Alb').value='32'; document.getElementById('tg109Run').click();
  document.getElementById('ure109Ret').value='60'; document.getElementById('ure109Abs').value='30'; document.getElementById('ure109Run').click();
  document.getElementById('arm109Floor').value='10'; document.getElementById('arm109Loss').value='0.5'; document.getElementById('arm109Run').click();
  document.getElementById('tg109Export').click(); document.getElementById('ure109Export').click(); document.getElementById('arm109Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {tg,tgOk,tgBad,ure,ureOk,ureBad,arm,armOk,armBad,exported:downloads.join(' ')};
});
t('loop109 triglyceride-albumin ratio + transurethral-gel delivery + arm-curl reserve',
  /gives ratio 10\.0/.test(l109.tg) && /TRIGLYCERIDE-ALBUMIN WARNING/.test(l109.tg) && /below the chosen threshold/.test(l109.tgOk) && /albumin above 0/.test(l109.tgBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l109.ure) && /dose needed 55\.6/.test(l109.ure) && /TRANSURETHRAL-GEL WARNING/.test(l109.ure) && /reach the needed level/.test(l109.ureOk) && /at most 100/.test(l109.ureBad) &&
  /about 30\.0 years/.test(l109.arm) && /RESERVE WARNING/.test(l109.arm) && /many decades/.test(l109.armOk) && /threshold below the current value/.test(l109.armBad) &&
  l109.exported.includes('triglyceride-albumin-ratio-check') && l109.exported.includes('transurethral-gel-delivery-check') && l109.exported.includes('arm-curl-reserve-check'),
  JSON.stringify(l109).slice(0,700));


// loop110 cholesterol-albumin ratio + ear-drop delivery + six-minute walk reserve
const l110 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('chol110Run').click();
  const chol=document.getElementById('chol110Out').innerText;
  document.getElementById('chol110Val').value='90'; document.getElementById('chol110Alb').value='45'; document.getElementById('chol110Run').click();
  const cholOk=document.getElementById('chol110Out').innerText;
  document.getElementById('chol110Alb').value='0'; document.getElementById('chol110Run').click();
  const cholBad=document.getElementById('chol110Out').innerText;
  document.getElementById('ear110Run').click();
  const ear=document.getElementById('ear110Out').innerText;
  document.getElementById('ear110Ret').value='90'; document.getElementById('ear110Abs').value='70'; document.getElementById('ear110Run').click();
  const earOk=document.getElementById('ear110Out').innerText;
  document.getElementById('ear110Abs').value='101'; document.getElementById('ear110Run').click();
  const earBad=document.getElementById('ear110Out').innerText;
  document.getElementById('walk110Run').click();
  const walk=document.getElementById('walk110Out').innerText;
  document.getElementById('walk110Loss').value='2'; document.getElementById('walk110Run').click();
  const walkOk=document.getElementById('walk110Out').innerText;
  document.getElementById('walk110Floor').value='600'; document.getElementById('walk110Run').click();
  const walkBad=document.getElementById('walk110Out').innerText;
  document.getElementById('chol110Val').value='320'; document.getElementById('chol110Alb').value='32'; document.getElementById('chol110Run').click();
  document.getElementById('ear110Ret').value='60'; document.getElementById('ear110Abs').value='30'; document.getElementById('ear110Run').click();
  document.getElementById('walk110Floor').value='400'; document.getElementById('walk110Loss').value='6.67'; document.getElementById('walk110Run').click();
  document.getElementById('chol110Export').click(); document.getElementById('ear110Export').click(); document.getElementById('walk110Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {chol,cholOk,cholBad,ear,earOk,earBad,walk,walkOk,walkBad,exported:downloads.join(' ')};
});
t('loop110 cholesterol-albumin ratio + ear-drop delivery + six-minute walk reserve',
  /gives ratio 10\.0/.test(l110.chol) && /CHOLESTEROL-ALBUMIN WARNING/.test(l110.chol) && /below the chosen threshold/.test(l110.cholOk) && /albumin above 0/.test(l110.cholBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l110.ear) && /dose needed 55\.6/.test(l110.ear) && /EAR-DROP WARNING/.test(l110.ear) && /reach the needed level/.test(l110.earOk) && /at most 100/.test(l110.earBad) &&
  /about 30\.0 years/.test(l110.walk) && /RESERVE WARNING/.test(l110.walk) && /many decades/.test(l110.walkOk) && /threshold below the current value/.test(l110.walkBad) &&
  l110.exported.includes('cholesterol-albumin-ratio-check') && l110.exported.includes('ear-drop-delivery-check') && l110.exported.includes('six-minute-walk-reserve-check'),
  JSON.stringify(l110).slice(0,700));

// loop111 LDL-albumin ratio + oral-rinse delivery + back-scratch reserve
const l111 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('ldl111Run').click();
  const ldl=document.getElementById('ldl111Out').innerText;
  document.getElementById('ldl111Val').value='90'; document.getElementById('ldl111Alb').value='45'; document.getElementById('ldl111Run').click();
  const ldlOk=document.getElementById('ldl111Out').innerText;
  document.getElementById('ldl111Alb').value='0'; document.getElementById('ldl111Run').click();
  const ldlBad=document.getElementById('ldl111Out').innerText;
  document.getElementById('rinse111Run').click();
  const rinse=document.getElementById('rinse111Out').innerText;
  document.getElementById('rinse111Ret').value='90'; document.getElementById('rinse111Abs').value='70'; document.getElementById('rinse111Run').click();
  const rinseOk=document.getElementById('rinse111Out').innerText;
  document.getElementById('rinse111Abs').value='101'; document.getElementById('rinse111Run').click();
  const rinseBad=document.getElementById('rinse111Out').innerText;
  document.getElementById('scratch111Run').click();
  const scratch=document.getElementById('scratch111Out').innerText;
  document.getElementById('scratch111Loss').value='0.15'; document.getElementById('scratch111Run').click();
  const scratchOk=document.getElementById('scratch111Out').innerText;
  document.getElementById('scratch111Floor').value='25'; document.getElementById('scratch111Run').click();
  const scratchBad=document.getElementById('scratch111Out').innerText;
  document.getElementById('ldl111Val').value='320'; document.getElementById('ldl111Alb').value='32'; document.getElementById('ldl111Run').click();
  document.getElementById('rinse111Ret').value='60'; document.getElementById('rinse111Abs').value='30'; document.getElementById('rinse111Run').click();
  document.getElementById('scratch111Floor').value='10'; document.getElementById('scratch111Loss').value='0.5'; document.getElementById('scratch111Run').click();
  document.getElementById('ldl111Export').click(); document.getElementById('rinse111Export').click(); document.getElementById('scratch111Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {ldl,ldlOk,ldlBad,rinse,rinseOk,rinseBad,scratch,scratchOk,scratchBad,exported:downloads.join(' ')};
});
t('loop111 LDL-albumin ratio + oral-rinse delivery + back-scratch reserve',
  /gives ratio 10\.0/.test(l111.ldl) && /LDL-ALBUMIN WARNING/.test(l111.ldl) && /below the chosen threshold/.test(l111.ldlOk) && /albumin above 0/.test(l111.ldlBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l111.rinse) && /dose needed 55\.6/.test(l111.rinse) && /ORAL-RINSE WARNING/.test(l111.rinse) && /reach the needed level/.test(l111.rinseOk) && /at most 100/.test(l111.rinseBad) &&
  /about 30\.0 years/.test(l111.scratch) && /RESERVE WARNING/.test(l111.scratch) && /many decades/.test(l111.scratchOk) && /threshold below the current value/.test(l111.scratchBad) &&
  l111.exported.includes('ldl-albumin-ratio-check') && l111.exported.includes('oral-rinse-delivery-check') && l111.exported.includes('back-scratch-reserve-check'),
  JSON.stringify(l111).slice(0,700));

// loop112 apolipoprotein B-albumin ratio + gingival-gel delivery + sit-and-reach reserve
const l112 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('apob112Run').click();
  const apob=document.getElementById('apob112Out').innerText;
  document.getElementById('apob112Val').value='90'; document.getElementById('apob112Alb').value='45'; document.getElementById('apob112Run').click();
  const apobOk=document.getElementById('apob112Out').innerText;
  document.getElementById('apob112Alb').value='0'; document.getElementById('apob112Run').click();
  const apobBad=document.getElementById('apob112Out').innerText;
  document.getElementById('ging112Run').click();
  const ging=document.getElementById('ging112Out').innerText;
  document.getElementById('ging112Ret').value='90'; document.getElementById('ging112Abs').value='70'; document.getElementById('ging112Run').click();
  const gingOk=document.getElementById('ging112Out').innerText;
  document.getElementById('ging112Abs').value='101'; document.getElementById('ging112Run').click();
  const gingBad=document.getElementById('ging112Out').innerText;
  document.getElementById('reach112Run').click();
  const reach=document.getElementById('reach112Out').innerText;
  document.getElementById('reach112Loss').value='0.15'; document.getElementById('reach112Run').click();
  const reachOk=document.getElementById('reach112Out').innerText;
  document.getElementById('reach112Floor').value='25'; document.getElementById('reach112Run').click();
  const reachBad=document.getElementById('reach112Out').innerText;
  document.getElementById('apob112Val').value='320'; document.getElementById('apob112Alb').value='32'; document.getElementById('apob112Run').click();
  document.getElementById('ging112Ret').value='60'; document.getElementById('ging112Abs').value='30'; document.getElementById('ging112Run').click();
  document.getElementById('reach112Floor').value='10'; document.getElementById('reach112Loss').value='0.5'; document.getElementById('reach112Run').click();
  document.getElementById('apob112Export').click(); document.getElementById('ging112Export').click(); document.getElementById('reach112Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {apob,apobOk,apobBad,ging,gingOk,gingBad,reach,reachOk,reachBad,exported:downloads.join(' ')};
});
t('loop112 apolipoprotein B-albumin ratio + gingival-gel delivery + sit-and-reach reserve',
  /gives ratio 10\.0/.test(l112.apob) && /APOLIPOPROTEIN-B-ALBUMIN WARNING/.test(l112.apob) && /below the chosen threshold/.test(l112.apobOk) && /albumin above 0/.test(l112.apobBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l112.ging) && /dose needed 55\.6/.test(l112.ging) && /GINGIVAL-GEL WARNING/.test(l112.ging) && /reach the needed level/.test(l112.gingOk) && /at most 100/.test(l112.gingBad) &&
  /about 30\.0 years/.test(l112.reach) && /RESERVE WARNING/.test(l112.reach) && /many decades/.test(l112.reachOk) && /threshold below the current value/.test(l112.reachBad) &&
  l112.exported.includes('apolipoprotein-b-albumin-ratio-check') && l112.exported.includes('gingival-gel-delivery-check') && l112.exported.includes('sit-and-reach-reserve-check'),
  JSON.stringify(l112).slice(0,700));


// loop113 lipoprotein(a)-albumin ratio + wound-dressing delivery + floor-transfer reserve
const l113 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('lpa113Run').click();
  const lpa=document.getElementById('lpa113Out').innerText;
  document.getElementById('lpa113Val').value='90'; document.getElementById('lpa113Alb').value='45'; document.getElementById('lpa113Run').click();
  const lpaOk=document.getElementById('lpa113Out').innerText;
  document.getElementById('lpa113Alb').value='0'; document.getElementById('lpa113Run').click();
  const lpaBad=document.getElementById('lpa113Out').innerText;
  document.getElementById('wound113Run').click();
  const wound=document.getElementById('wound113Out').innerText;
  document.getElementById('wound113Ret').value='90'; document.getElementById('wound113Abs').value='70'; document.getElementById('wound113Run').click();
  const woundOk=document.getElementById('wound113Out').innerText;
  document.getElementById('wound113Abs').value='101'; document.getElementById('wound113Run').click();
  const woundBad=document.getElementById('wound113Out').innerText;
  document.getElementById('floor113Run').click();
  const floor=document.getElementById('floor113Out').innerText;
  document.getElementById('floor113Loss').value='0.15'; document.getElementById('floor113Run').click();
  const floorOk=document.getElementById('floor113Out').innerText;
  document.getElementById('floor113Floor').value='25'; document.getElementById('floor113Run').click();
  const floorBad=document.getElementById('floor113Out').innerText;
  document.getElementById('lpa113Val').value='320'; document.getElementById('lpa113Alb').value='32'; document.getElementById('lpa113Run').click();
  document.getElementById('wound113Ret').value='60'; document.getElementById('wound113Abs').value='30'; document.getElementById('wound113Run').click();
  document.getElementById('floor113Floor').value='10'; document.getElementById('floor113Loss').value='0.5'; document.getElementById('floor113Run').click();
  document.getElementById('lpa113Export').click(); document.getElementById('wound113Export').click(); document.getElementById('floor113Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {lpa,lpaOk,lpaBad,wound,woundOk,woundBad,floor,floorOk,floorBad,exported:downloads.join(' ')};
});
t('loop113 lipoprotein(a)-albumin ratio + wound-dressing delivery + floor-transfer reserve',
  /gives ratio 10\.0/.test(l113.lpa) && /LIPOPROTEIN-A-ALBUMIN WARNING/.test(l113.lpa) && /below the chosen threshold/.test(l113.lpaOk) && /albumin above 0/.test(l113.lpaBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l113.wound) && /dose needed 55\.6/.test(l113.wound) && /WOUND-DRESSING WARNING/.test(l113.wound) && /reach the needed level/.test(l113.woundOk) && /at most 100/.test(l113.woundBad) &&
  /about 30\.0 years/.test(l113.floor) && /RESERVE WARNING/.test(l113.floor) && /many decades/.test(l113.floorOk) && /threshold below the current value/.test(l113.floorBad) &&
  l113.exported.includes('lipoprotein-a-albumin-ratio-check') && l113.exported.includes('wound-dressing-delivery-check') && l113.exported.includes('floor-transfer-reserve-check'),
  JSON.stringify(l113).slice(0,700));


// loop114 homocysteine-albumin ratio + iontophoresis delivery + wall-sit reserve
const l114 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('hcy114Run').click();
  const hcy=document.getElementById('hcy114Out').innerText;
  document.getElementById('hcy114Val').value='9'; document.getElementById('hcy114Alb').value='45'; document.getElementById('hcy114Run').click();
  const hcyOk=document.getElementById('hcy114Out').innerText;
  document.getElementById('hcy114Alb').value='0'; document.getElementById('hcy114Run').click();
  const hcyBad=document.getElementById('hcy114Out').innerText;
  document.getElementById('ionto114Run').click();
  const ionto=document.getElementById('ionto114Out').innerText;
  document.getElementById('ionto114Ret').value='90'; document.getElementById('ionto114Abs').value='70'; document.getElementById('ionto114Run').click();
  const iontoOk=document.getElementById('ionto114Out').innerText;
  document.getElementById('ionto114Abs').value='101'; document.getElementById('ionto114Run').click();
  const iontoBad=document.getElementById('ionto114Out').innerText;
  document.getElementById('wall114Run').click();
  const wall=document.getElementById('wall114Out').innerText;
  document.getElementById('wall114Loss').value='0.5'; document.getElementById('wall114Run').click();
  const wallOk=document.getElementById('wall114Out').innerText;
  document.getElementById('wall114Floor').value='90'; document.getElementById('wall114Run').click();
  const wallBad=document.getElementById('wall114Out').innerText;
  document.getElementById('hcy114Val').value='32'; document.getElementById('hcy114Alb').value='32'; document.getElementById('hcy114Run').click();
  document.getElementById('ionto114Ret').value='60'; document.getElementById('ionto114Abs').value='30'; document.getElementById('ionto114Run').click();
  document.getElementById('wall114Floor').value='40'; document.getElementById('wall114Loss').value='1.67'; document.getElementById('wall114Run').click();
  document.getElementById('hcy114Export').click(); document.getElementById('ionto114Export').click(); document.getElementById('wall114Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {hcy,hcyOk,hcyBad,ionto,iontoOk,iontoBad,wall,wallOk,wallBad,exported:downloads.join(' ')};
});
t('loop114 homocysteine-albumin ratio + iontophoresis delivery + wall-sit reserve',
  /gives ratio 10\.0/.test(l114.hcy) && /HOMOCYSTEINE-ALBUMIN WARNING/.test(l114.hcy) && /below the chosen threshold/.test(l114.hcyOk) && /albumin above 0/.test(l114.hcyBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l114.ionto) && /dose needed 55\.6/.test(l114.ionto) && /IONTOPHORESIS WARNING/.test(l114.ionto) && /reach the needed level/.test(l114.iontoOk) && /at most 100/.test(l114.iontoBad) &&
  /about 29\.9 years/.test(l114.wall) && /RESERVE WARNING/.test(l114.wall) && /many decades/.test(l114.wallOk) && /threshold below the current value/.test(l114.wallBad) &&
  l114.exported.includes('homocysteine-albumin-ratio-check') && l114.exported.includes('iontophoresis-delivery-check') && l114.exported.includes('wall-sit-reserve-check'),
  JSON.stringify(l114).slice(0,700));



// loop115 insulin-albumin ratio + ballistic powder delivery + push-up reserve
const l115 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('ins115Run').click();
  const ins=document.getElementById('ins115Out').innerText;
  document.getElementById('ins115Val').value='9'; document.getElementById('ins115Alb').value='45'; document.getElementById('ins115Run').click();
  const insOk=document.getElementById('ins115Out').innerText;
  document.getElementById('ins115Alb').value='0'; document.getElementById('ins115Run').click();
  const insBad=document.getElementById('ins115Out').innerText;
  document.getElementById('ball115Run').click();
  const ball=document.getElementById('ball115Out').innerText;
  document.getElementById('ball115Ret').value='90'; document.getElementById('ball115Abs').value='70'; document.getElementById('ball115Run').click();
  const ballOk=document.getElementById('ball115Out').innerText;
  document.getElementById('ball115Abs').value='101'; document.getElementById('ball115Run').click();
  const ballBad=document.getElementById('ball115Out').innerText;
  document.getElementById('push115Run').click();
  const push=document.getElementById('push115Out').innerText;
  document.getElementById('push115Loss').value='0.2'; document.getElementById('push115Run').click();
  const pushOk=document.getElementById('push115Out').innerText;
  document.getElementById('push115Floor').value='30'; document.getElementById('push115Run').click();
  const pushBad=document.getElementById('push115Out').innerText;
  document.getElementById('ins115Val').value='32'; document.getElementById('ins115Alb').value='32'; document.getElementById('ins115Run').click();
  document.getElementById('ball115Ret').value='60'; document.getElementById('ball115Abs').value='30'; document.getElementById('ball115Run').click();
  document.getElementById('push115Floor').value='10'; document.getElementById('push115Loss').value='0.67'; document.getElementById('push115Run').click();
  document.getElementById('ins115Export').click(); document.getElementById('ball115Export').click(); document.getElementById('push115Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {ins,insOk,insBad,ball,ballOk,ballBad,push,pushOk,pushBad,exported:downloads.join(' ')};
});
t('loop115 insulin-albumin ratio + ballistic powder delivery + push-up reserve',
  /gives ratio 10\.0/.test(l115.ins) && /INSULIN-ALBUMIN WARNING/.test(l115.ins) && /below the chosen threshold/.test(l115.insOk) && /albumin above 0/.test(l115.insBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l115.ball) && /dose needed 55\.6/.test(l115.ball) && /BALLISTIC-POWDER WARNING/.test(l115.ball) && /reach the needed level/.test(l115.ballOk) && /at most 100/.test(l115.ballBad) &&
  /about 29\.9 years/.test(l115.push) && /RESERVE WARNING/.test(l115.push) && /many decades/.test(l115.pushOk) && /threshold below the current value/.test(l115.pushBad) &&
  l115.exported.includes('insulin-albumin-ratio-check') && l115.exported.includes('ballistic-powder-delivery-check') && l115.exported.includes('push-up-reserve-check'),
  JSON.stringify(l115).slice(0,700));


// loop116 C-peptide-albumin ratio + laser microporation delivery + plank hold reserve
const l116 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('cpep116Run').click();
  const cpep=document.getElementById('cpep116Out').innerText;
  document.getElementById('cpep116Val').value='0.9'; document.getElementById('cpep116Alb').value='45'; document.getElementById('cpep116Run').click();
  const cpepOk=document.getElementById('cpep116Out').innerText;
  document.getElementById('cpep116Alb').value='0'; document.getElementById('cpep116Run').click();
  const cpepBad=document.getElementById('cpep116Out').innerText;
  document.getElementById('laser116Run').click();
  const laser=document.getElementById('laser116Out').innerText;
  document.getElementById('laser116Ret').value='90'; document.getElementById('laser116Abs').value='70'; document.getElementById('laser116Run').click();
  const laserOk=document.getElementById('laser116Out').innerText;
  document.getElementById('laser116Abs').value='101'; document.getElementById('laser116Run').click();
  const laserBad=document.getElementById('laser116Out').innerText;
  document.getElementById('plank116Run').click();
  const plank=document.getElementById('plank116Out').innerText;
  document.getElementById('plank116Loss').value='0.8'; document.getElementById('plank116Run').click();
  const plankOk=document.getElementById('plank116Out').innerText;
  document.getElementById('plank116Floor').value='120'; document.getElementById('plank116Run').click();
  const plankBad=document.getElementById('plank116Out').innerText;
  document.getElementById('cpep116Val').value='3.2'; document.getElementById('cpep116Alb').value='32'; document.getElementById('cpep116Run').click();
  document.getElementById('laser116Ret').value='60'; document.getElementById('laser116Abs').value='30'; document.getElementById('laser116Run').click();
  document.getElementById('plank116Floor').value='40'; document.getElementById('plank116Loss').value='2.67'; document.getElementById('plank116Run').click();
  document.getElementById('cpep116Export').click(); document.getElementById('laser116Export').click(); document.getElementById('plank116Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {cpep,cpepOk,cpepBad,laser,laserOk,laserBad,plank,plankOk,plankBad,exported:downloads.join(' ')};
});
t('loop116 C-peptide-albumin ratio + laser microporation delivery + plank hold reserve',
  /gives ratio 10\.0/.test(l116.cpep) && /C-PEPTIDE-ALBUMIN WARNING/.test(l116.cpep) && /below the chosen threshold/.test(l116.cpepOk) && /albumin above 0/.test(l116.cpepBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l116.laser) && /dose needed 55\.6/.test(l116.laser) && /LASER-MICROPORATION WARNING/.test(l116.laser) && /reach the needed level/.test(l116.laserOk) && /at most 100/.test(l116.laserBad) &&
  /about 30\.0 years/.test(l116.plank) && /RESERVE WARNING/.test(l116.plank) && /many decades/.test(l116.plankOk) && /threshold below the current value/.test(l116.plankBad) &&
  l116.exported.includes('c-peptide-albumin-ratio-check') && l116.exported.includes('laser-microporation-delivery-check') && l116.exported.includes('plank-hold-reserve-check'),
  JSON.stringify(l116).slice(0,700));


// loop117 fructosamine-albumin ratio + dry-powder inhaler delivery + side-plank reserve
const l117 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('fruct117Run').click();
  const fruct=document.getElementById('fruct117Out').innerText;
  document.getElementById('fruct117Val').value='90'; document.getElementById('fruct117Alb').value='45'; document.getElementById('fruct117Run').click();
  const fructOk=document.getElementById('fruct117Out').innerText;
  document.getElementById('fruct117Alb').value='0'; document.getElementById('fruct117Run').click();
  const fructBad=document.getElementById('fruct117Out').innerText;
  document.getElementById('dpi117Run').click();
  const dpi=document.getElementById('dpi117Out').innerText;
  document.getElementById('dpi117Ret').value='90'; document.getElementById('dpi117Abs').value='70'; document.getElementById('dpi117Run').click();
  const dpiOk=document.getElementById('dpi117Out').innerText;
  document.getElementById('dpi117Abs').value='101'; document.getElementById('dpi117Run').click();
  const dpiBad=document.getElementById('dpi117Out').innerText;
  document.getElementById('side117Run').click();
  const side=document.getElementById('side117Out').innerText;
  document.getElementById('side117Loss').value='0.4'; document.getElementById('side117Run').click();
  const sideOk=document.getElementById('side117Out').innerText;
  document.getElementById('side117Floor').value='60'; document.getElementById('side117Run').click();
  const sideBad=document.getElementById('side117Out').innerText;
  document.getElementById('fruct117Val').value='320'; document.getElementById('fruct117Alb').value='32'; document.getElementById('fruct117Run').click();
  document.getElementById('dpi117Ret').value='60'; document.getElementById('dpi117Abs').value='30'; document.getElementById('dpi117Run').click();
  document.getElementById('side117Floor').value='20'; document.getElementById('side117Loss').value='1.34'; document.getElementById('side117Run').click();
  document.getElementById('fruct117Export').click(); document.getElementById('dpi117Export').click(); document.getElementById('side117Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {fruct,fructOk,fructBad,dpi,dpiOk,dpiBad,side,sideOk,sideBad,exported:downloads.join(' ')};
});
t('loop117 fructosamine-albumin ratio + dry-powder inhaler delivery + side-plank reserve',
  /gives ratio 10\.0/.test(l117.fruct) && /FRUCTOSAMINE-ALBUMIN WARNING/.test(l117.fruct) && /below the chosen threshold/.test(l117.fructOk) && /albumin above 0/.test(l117.fructBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l117.dpi) && /dose needed 55\.6/.test(l117.dpi) && /DRY-POWDER-INHALER WARNING/.test(l117.dpi) && /reach the needed level/.test(l117.dpiOk) && /at most 100/.test(l117.dpiBad) &&
  /about 29\.9 years/.test(l117.side) && /RESERVE WARNING/.test(l117.side) && /many decades/.test(l117.sideOk) && /threshold below the current value/.test(l117.sideBad) &&
  l117.exported.includes('fructosamine-albumin-ratio-check') && l117.exported.includes('dry-powder-inhaler-delivery-check') && l117.exported.includes('side-plank-reserve-check'),
  JSON.stringify(l117).slice(0,700));


// loop118 glycated albumin ratio + nebuliser delivery + dead-hang reserve
const l118 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('glyc118Run').click();
  const glyc=document.getElementById('glyc118Out').innerText;
  document.getElementById('glyc118Val').value='9'; document.getElementById('glyc118Alb').value='45'; document.getElementById('glyc118Run').click();
  const glycOk=document.getElementById('glyc118Out').innerText;
  document.getElementById('glyc118Alb').value='0'; document.getElementById('glyc118Run').click();
  const glycBad=document.getElementById('glyc118Out').innerText;
  document.getElementById('neb118Run').click();
  const neb=document.getElementById('neb118Out').innerText;
  document.getElementById('neb118Ret').value='90'; document.getElementById('neb118Abs').value='70'; document.getElementById('neb118Run').click();
  const nebOk=document.getElementById('neb118Out').innerText;
  document.getElementById('neb118Abs').value='101'; document.getElementById('neb118Run').click();
  const nebBad=document.getElementById('neb118Out').innerText;
  document.getElementById('hang118Run').click();
  const hang=document.getElementById('hang118Out').innerText;
  document.getElementById('hang118Loss').value='0.4'; document.getElementById('hang118Run').click();
  const hangOk=document.getElementById('hang118Out').innerText;
  document.getElementById('hang118Floor').value='60'; document.getElementById('hang118Run').click();
  const hangBad=document.getElementById('hang118Out').innerText;
  document.getElementById('glyc118Val').value='32'; document.getElementById('glyc118Alb').value='32'; document.getElementById('glyc118Run').click();
  document.getElementById('neb118Ret').value='60'; document.getElementById('neb118Abs').value='30'; document.getElementById('neb118Run').click();
  document.getElementById('hang118Floor').value='20'; document.getElementById('hang118Loss').value='1.34'; document.getElementById('hang118Run').click();
  document.getElementById('glyc118Export').click(); document.getElementById('neb118Export').click(); document.getElementById('hang118Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {glyc,glycOk,glycBad,neb,nebOk,nebBad,hang,hangOk,hangBad,exported:downloads.join(' ')};
});
t('loop118 glycated albumin ratio + nebuliser delivery + dead-hang reserve',
  /gives scaled ratio 10\.0/.test(l118.glyc) && /GLYCATED-ALBUMIN WARNING/.test(l118.glyc) && /below the chosen threshold/.test(l118.glycOk) && /albumin above 0/.test(l118.glycBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l118.neb) && /dose needed 55\.6/.test(l118.neb) && /NEBULISER WARNING/.test(l118.neb) && /reach the needed level/.test(l118.nebOk) && /at most 100/.test(l118.nebBad) &&
  /about 29\.9 years/.test(l118.hang) && /RESERVE WARNING/.test(l118.hang) && /many decades/.test(l118.hangOk) && /threshold below the current value/.test(l118.hangBad) &&
  l118.exported.includes('glycated-albumin-ratio-check') && l118.exported.includes('nebuliser-delivery-check') && l118.exported.includes('dead-hang-reserve-check'),
  JSON.stringify(l118).slice(0,700));


// loop119 HbA1c-albumin ratio + metered-dose inhaler delivery + heel-to-toe walk reserve
const l119 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('hba119Run').click();
  const hba=document.getElementById('hba119Out').innerText;
  document.getElementById('hba119Val').value='2.25'; document.getElementById('hba119Alb').value='45'; document.getElementById('hba119Run').click();
  const hbaOk=document.getElementById('hba119Out').innerText;
  document.getElementById('hba119Alb').value='0'; document.getElementById('hba119Run').click();
  const hbaBad=document.getElementById('hba119Out').innerText;
  document.getElementById('mdi119Run').click();
  const mdi=document.getElementById('mdi119Out').innerText;
  document.getElementById('mdi119Ret').value='90'; document.getElementById('mdi119Abs').value='70'; document.getElementById('mdi119Run').click();
  const mdiOk=document.getElementById('mdi119Out').innerText;
  document.getElementById('mdi119Abs').value='101'; document.getElementById('mdi119Run').click();
  const mdiBad=document.getElementById('mdi119Out').innerText;
  document.getElementById('tand119Run').click();
  const tand=document.getElementById('tand119Out').innerText;
  document.getElementById('tand119Loss').value='0.3'; document.getElementById('tand119Run').click();
  const tandOk=document.getElementById('tand119Out').innerText;
  document.getElementById('tand119Floor').value='40'; document.getElementById('tand119Run').click();
  const tandBad=document.getElementById('tand119Out').innerText;
  document.getElementById('hba119Val').value='8'; document.getElementById('hba119Alb').value='32'; document.getElementById('hba119Run').click();
  document.getElementById('mdi119Ret').value='60'; document.getElementById('mdi119Abs').value='30'; document.getElementById('mdi119Run').click();
  document.getElementById('tand119Floor').value='10'; document.getElementById('tand119Loss').value='1.0'; document.getElementById('tand119Run').click();
  document.getElementById('hba119Export').click(); document.getElementById('mdi119Export').click(); document.getElementById('tand119Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {hba,hbaOk,hbaBad,mdi,mdiOk,mdiBad,tand,tandOk,tandBad,exported:downloads.join(' ')};
});
t('loop119 HbA1c-albumin ratio + metered-dose inhaler delivery + heel-to-toe walk reserve',
  /gives scaled ratio 10\.0/.test(l119.hba) && /HBA1C-ALBUMIN WARNING/.test(l119.hba) && /below the chosen threshold/.test(l119.hbaOk) && /albumin above 0/.test(l119.hbaBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l119.mdi) && /dose needed 55\.6/.test(l119.mdi) && /METERED-DOSE-INHALER WARNING/.test(l119.mdi) && /reach the needed level/.test(l119.mdiOk) && /at most 100/.test(l119.mdiBad) &&
  /about 30\.0 years/.test(l119.tand) && /RESERVE WARNING/.test(l119.tand) && /many decades/.test(l119.tandOk) && /threshold below the current value/.test(l119.tandBad) &&
  l119.exported.includes('hba1c-albumin-ratio-check') && l119.exported.includes('metered-dose-inhaler-delivery-check') && l119.exported.includes('heel-to-toe-walk-reserve-check'),
  JSON.stringify(l119).slice(0,700));


// loop120 leptin-albumin ratio + soft-mist inhaler delivery + single-leg hop reserve
const l120 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('lep120Run').click();
  const lep=document.getElementById('lep120Out').innerText;
  document.getElementById('lep120Val').value='9'; document.getElementById('lep120Alb').value='45'; document.getElementById('lep120Run').click();
  const lepOk=document.getElementById('lep120Out').innerText;
  document.getElementById('lep120Alb').value='0'; document.getElementById('lep120Run').click();
  const lepBad=document.getElementById('lep120Out').innerText;
  document.getElementById('smi120Run').click();
  const smi=document.getElementById('smi120Out').innerText;
  document.getElementById('smi120Ret').value='90'; document.getElementById('smi120Abs').value='70'; document.getElementById('smi120Run').click();
  const smiOk=document.getElementById('smi120Out').innerText;
  document.getElementById('smi120Abs').value='101'; document.getElementById('smi120Run').click();
  const smiBad=document.getElementById('smi120Out').innerText;
  document.getElementById('hop120Run').click();
  const hop=document.getElementById('hop120Out').innerText;
  document.getElementById('hop120Loss').value='1'; document.getElementById('hop120Run').click();
  const hopOk=document.getElementById('hop120Out').innerText;
  document.getElementById('hop120Floor').value='150'; document.getElementById('hop120Run').click();
  const hopBad=document.getElementById('hop120Out').innerText;
  document.getElementById('lep120Val').value='32'; document.getElementById('lep120Alb').value='32'; document.getElementById('lep120Run').click();
  document.getElementById('smi120Ret').value='60'; document.getElementById('smi120Abs').value='30'; document.getElementById('smi120Run').click();
  document.getElementById('hop120Floor').value='60'; document.getElementById('hop120Loss').value='3'; document.getElementById('hop120Run').click();
  document.getElementById('lep120Export').click(); document.getElementById('smi120Export').click(); document.getElementById('hop120Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {lep,lepOk,lepBad,smi,smiOk,smiBad,hop,hopOk,hopBad,exported:downloads.join(' ')};
});
t('loop120 leptin-albumin ratio + soft-mist inhaler delivery + single-leg hop reserve',
  /gives scaled ratio 10\.0/.test(l120.lep) && /LEPTIN-ALBUMIN WARNING/.test(l120.lep) && /below the chosen threshold/.test(l120.lepOk) && /albumin above 0/.test(l120.lepBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l120.smi) && /dose needed 55\.6/.test(l120.smi) && /SOFT-MIST-INHALER WARNING/.test(l120.smi) && /reach the needed level/.test(l120.smiOk) && /at most 100/.test(l120.smiBad) &&
  /about 30\.0 years/.test(l120.hop) && /RESERVE WARNING/.test(l120.hop) && /many decades/.test(l120.hopOk) && /threshold below the current value/.test(l120.hopBad) &&
  l120.exported.includes('leptin-albumin-ratio-check') && l120.exported.includes('soft-mist-inhaler-delivery-check') && l120.exported.includes('single-leg-hop-reserve-check'),
  JSON.stringify(l120).slice(0,700));


// loop121 ghrelin-albumin ratio + valved holding-chamber delivery + vertical-jump reserve
const l121 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(t=>downloads.push(t));return orig(blob);};
  document.getElementById('ghr121Run').click();
  const ghr=document.getElementById('ghr121Out').innerText;
  document.getElementById('ghr121Val').value='90'; document.getElementById('ghr121Alb').value='45'; document.getElementById('ghr121Run').click();
  const ghrOk=document.getElementById('ghr121Out').innerText;
  document.getElementById('ghr121Alb').value='0'; document.getElementById('ghr121Run').click();
  const ghrBad=document.getElementById('ghr121Out').innerText;
  document.getElementById('vhc121Run').click();
  const vhc=document.getElementById('vhc121Out').innerText;
  document.getElementById('vhc121Ret').value='90'; document.getElementById('vhc121Abs').value='70'; document.getElementById('vhc121Run').click();
  const vhcOk=document.getElementById('vhc121Out').innerText;
  document.getElementById('vhc121Abs').value='101'; document.getElementById('vhc121Run').click();
  const vhcBad=document.getElementById('vhc121Out').innerText;
  document.getElementById('vj121Run').click();
  const vj=document.getElementById('vj121Out').innerText;
  document.getElementById('vj121Loss').value='0.25'; document.getElementById('vj121Run').click();
  const vjOk=document.getElementById('vj121Out').innerText;
  document.getElementById('vj121Floor').value='40'; document.getElementById('vj121Run').click();
  const vjBad=document.getElementById('vj121Out').innerText;
  document.getElementById('ghr121Val').value='320'; document.getElementById('ghr121Alb').value='32'; document.getElementById('ghr121Run').click();
  document.getElementById('vhc121Ret').value='60'; document.getElementById('vhc121Abs').value='30'; document.getElementById('vhc121Run').click();
  document.getElementById('vj121Floor').value='15'; document.getElementById('vj121Loss').value='0.83'; document.getElementById('vj121Run').click();
  document.getElementById('ghr121Export').click(); document.getElementById('vhc121Export').click(); document.getElementById('vj121Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {ghr,ghrOk,ghrBad,vhc,vhcOk,vhcBad,vj,vjOk,vjBad,exported:downloads.join(' ')};
});
t('loop121 ghrelin-albumin ratio + valved holding-chamber delivery + vertical-jump reserve',
  /gives ratio 10\.0/.test(l121.ghr) && /GHRELIN-ALBUMIN WARNING/.test(l121.ghr) && /below the chosen threshold/.test(l121.ghrOk) && /albumin above 0/.test(l121.ghrBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l121.vhc) && /dose needed 55\.6/.test(l121.vhc) && /VALVED-HOLDING-CHAMBER WARNING/.test(l121.vhc) && /reach the needed level/.test(l121.vhcOk) && /at most 100/.test(l121.vhcBad) &&
  /about 30\.1 years/.test(l121.vj) && /RESERVE WARNING/.test(l121.vj) && /many decades/.test(l121.vjOk) && /threshold below the current value/.test(l121.vjBad) &&
  l121.exported.includes('ghrelin-albumin-ratio-check') && l121.exported.includes('valved-holding-chamber-delivery-check') && l121.exported.includes('vertical-jump-reserve-check'),
  JSON.stringify(l121).slice(0,700));


// loop122 albumin-adiponectin ratio + breath-actuated inhaler delivery + broad-jump reserve
const l122 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(x=>downloads.push(x));return orig(blob);};
  document.getElementById('adi122Run').click();
  const adi=document.getElementById('adi122Out').innerText;
  document.getElementById('adi122Val').value='22.5'; document.getElementById('adi122Alb').value='45'; document.getElementById('adi122Run').click();
  const adiOk=document.getElementById('adi122Out').innerText;
  document.getElementById('adi122Alb').value='0'; document.getElementById('adi122Run').click();
  const adiBad=document.getElementById('adi122Out').innerText;
  document.getElementById('bai122Run').click();
  const bai=document.getElementById('bai122Out').innerText;
  document.getElementById('bai122Ret').value='90'; document.getElementById('bai122Abs').value='70'; document.getElementById('bai122Run').click();
  const baiOk=document.getElementById('bai122Out').innerText;
  document.getElementById('bai122Abs').value='101'; document.getElementById('bai122Run').click();
  const baiBad=document.getElementById('bai122Out').innerText;
  document.getElementById('bj122Run').click();
  const bj=document.getElementById('bj122Out').innerText;
  document.getElementById('bj122Loss').value='1'; document.getElementById('bj122Run').click();
  const bjOk=document.getElementById('bj122Out').innerText;
  document.getElementById('bj122Floor').value='180'; document.getElementById('bj122Run').click();
  const bjBad=document.getElementById('bj122Out').innerText;
  document.getElementById('adi122Val').value='3.2'; document.getElementById('adi122Alb').value='32'; document.getElementById('adi122Run').click();
  document.getElementById('bai122Ret').value='60'; document.getElementById('bai122Abs').value='30'; document.getElementById('bai122Run').click();
  document.getElementById('bj122Floor').value='90'; document.getElementById('bj122Loss').value='3'; document.getElementById('bj122Run').click();
  document.getElementById('adi122Export').click(); document.getElementById('bai122Export').click(); document.getElementById('bj122Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {adi,adiOk,adiBad,bai,baiOk,baiBad,bj,bjOk,bjBad,exported:downloads.join(' ')};
});
t('loop122 albumin-adiponectin ratio + breath-actuated inhaler delivery + broad-jump reserve',
  /gives ratio 10\.0/.test(l122.adi) && /ALBUMIN-ADIPONECTIN WARNING/.test(l122.adi) && /below the chosen threshold/.test(l122.adiOk) && /albumin above 0/.test(l122.adiBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l122.bai) && /dose needed 55\.6/.test(l122.bai) && /BREATH-ACTUATED-INHALER WARNING/.test(l122.bai) && /reach the needed level/.test(l122.baiOk) && /at most 100/.test(l122.baiBad) &&
  /about 30\.0 years/.test(l122.bj) && /RESERVE WARNING/.test(l122.bj) && /many decades/.test(l122.bjOk) && /threshold below the current value/.test(l122.bjBad) &&
  l122.exported.includes('albumin-adiponectin-ratio-check') && l122.exported.includes('breath-actuated-inhaler-delivery-check') && l122.exported.includes('broad-jump-reserve-check'),
  JSON.stringify(l122).slice(0,700));


// loop123 resistin-albumin ratio + vibrating-mesh nebuliser delivery + side-hop reserve
const l123 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(x=>downloads.push(x));return orig(blob);};
  document.getElementById('res123Run').click();
  const res=document.getElementById('res123Out').innerText;
  document.getElementById('res123Val').value='9'; document.getElementById('res123Alb').value='45'; document.getElementById('res123Run').click();
  const resOk=document.getElementById('res123Out').innerText;
  document.getElementById('res123Alb').value='0'; document.getElementById('res123Run').click();
  const resBad=document.getElementById('res123Out').innerText;
  document.getElementById('vmn123Run').click();
  const vmn=document.getElementById('vmn123Out').innerText;
  document.getElementById('vmn123Ret').value='90'; document.getElementById('vmn123Abs').value='70'; document.getElementById('vmn123Run').click();
  const vmnOk=document.getElementById('vmn123Out').innerText;
  document.getElementById('vmn123Abs').value='101'; document.getElementById('vmn123Run').click();
  const vmnBad=document.getElementById('vmn123Out').innerText;
  document.getElementById('sh123Run').click();
  const sh=document.getElementById('sh123Out').innerText;
  document.getElementById('sh123Loss').value='0.25'; document.getElementById('sh123Run').click();
  const shOk=document.getElementById('sh123Out').innerText;
  document.getElementById('sh123Floor').value='40'; document.getElementById('sh123Run').click();
  const shBad=document.getElementById('sh123Out').innerText;
  document.getElementById('res123Val').value='32'; document.getElementById('res123Alb').value='32'; document.getElementById('res123Run').click();
  document.getElementById('vmn123Ret').value='60'; document.getElementById('vmn123Abs').value='30'; document.getElementById('vmn123Run').click();
  document.getElementById('sh123Floor').value='15'; document.getElementById('sh123Loss').value='0.83'; document.getElementById('sh123Run').click();
  document.getElementById('res123Export').click(); document.getElementById('vmn123Export').click(); document.getElementById('sh123Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {res,resOk,resBad,vmn,vmnOk,vmnBad,sh,shOk,shBad,exported:downloads.join(' ')};
});
t('loop123 resistin-albumin ratio + vibrating-mesh nebuliser delivery + side-hop reserve',
  /gives scaled ratio 10\.0/.test(l123.res) && /RESISTIN-ALBUMIN WARNING/.test(l123.res) && /below the chosen threshold/.test(l123.resOk) && /albumin above 0/.test(l123.resBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l123.vmn) && /dose needed 55\.6/.test(l123.vmn) && /VIBRATING-MESH-NEBULISER WARNING/.test(l123.vmn) && /reach the needed level/.test(l123.vmnOk) && /at most 100/.test(l123.vmnBad) &&
  /about 30\.1 years/.test(l123.sh) && /RESERVE WARNING/.test(l123.sh) && /many decades/.test(l123.shOk) && /threshold below the current value/.test(l123.shBad) &&
  l123.exported.includes('resistin-albumin-ratio-check') && l123.exported.includes('vibrating-mesh-nebuliser-delivery-check') && l123.exported.includes('side-hop-reserve-check'),
  JSON.stringify(l123).slice(0,700));


// loop124 visfatin-albumin ratio + jet nebuliser delivery + flamingo-balance reserve
const l124 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(x=>downloads.push(x));return orig(blob);};
  document.getElementById('vis124Run').click();
  const vis=document.getElementById('vis124Out').innerText;
  document.getElementById('vis124Val').value='9'; document.getElementById('vis124Alb').value='45'; document.getElementById('vis124Run').click();
  const visOk=document.getElementById('vis124Out').innerText;
  document.getElementById('vis124Alb').value='0'; document.getElementById('vis124Run').click();
  const visBad=document.getElementById('vis124Out').innerText;
  document.getElementById('jn124Run').click();
  const jn=document.getElementById('jn124Out').innerText;
  document.getElementById('jn124Ret').value='90'; document.getElementById('jn124Abs').value='70'; document.getElementById('jn124Run').click();
  const jnOk=document.getElementById('jn124Out').innerText;
  document.getElementById('jn124Abs').value='101'; document.getElementById('jn124Run').click();
  const jnBad=document.getElementById('jn124Out').innerText;
  document.getElementById('fb124Run').click();
  const fb=document.getElementById('fb124Out').innerText;
  document.getElementById('fb124Loss').value='0.25'; document.getElementById('fb124Run').click();
  const fbOk=document.getElementById('fb124Out').innerText;
  document.getElementById('fb124Floor').value='40'; document.getElementById('fb124Run').click();
  const fbBad=document.getElementById('fb124Out').innerText;
  document.getElementById('vis124Val').value='32'; document.getElementById('vis124Alb').value='32'; document.getElementById('vis124Run').click();
  document.getElementById('jn124Ret').value='60'; document.getElementById('jn124Abs').value='30'; document.getElementById('jn124Run').click();
  document.getElementById('fb124Floor').value='15'; document.getElementById('fb124Loss').value='0.83'; document.getElementById('fb124Run').click();
  document.getElementById('vis124Export').click(); document.getElementById('jn124Export').click(); document.getElementById('fb124Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {vis,visOk,visBad,jn,jnOk,jnBad,fb,fbOk,fbBad,exported:downloads.join(' ')};
});
t('loop124 visfatin-albumin ratio + jet nebuliser delivery + flamingo-balance reserve',
  /gives scaled ratio 10\.0/.test(l124.vis) && /VISFATIN-ALBUMIN WARNING/.test(l124.vis) && /below the chosen threshold/.test(l124.visOk) && /albumin above 0/.test(l124.visBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l124.jn) && /dose needed 55\.6/.test(l124.jn) && /JET-NEBULISER WARNING/.test(l124.jn) && /reach the needed level/.test(l124.jnOk) && /at most 100/.test(l124.jnBad) &&
  /about 30\.1 years/.test(l124.fb) && /RESERVE WARNING/.test(l124.fb) && /many decades/.test(l124.fbOk) && /threshold below the current value/.test(l124.fbBad) &&
  l124.exported.includes('visfatin-albumin-ratio-check') && l124.exported.includes('jet-nebuliser-delivery-check') && l124.exported.includes('flamingo-balance-reserve-check'),
  JSON.stringify(l124).slice(0,700));


// loop125 chemerin-albumin ratio + ultrasonic nebuliser delivery + y-balance-reach reserve
const l125 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(x=>downloads.push(x));return orig(blob);};
  document.getElementById('che125Run').click();
  const vis=document.getElementById('che125Out').innerText;
  document.getElementById('che125Val').value='9'; document.getElementById('che125Alb').value='45'; document.getElementById('che125Run').click();
  const visOk=document.getElementById('che125Out').innerText;
  document.getElementById('che125Alb').value='0'; document.getElementById('che125Run').click();
  const visBad=document.getElementById('che125Out').innerText;
  document.getElementById('un125Run').click();
  const jn=document.getElementById('un125Out').innerText;
  document.getElementById('un125Ret').value='90'; document.getElementById('un125Abs').value='70'; document.getElementById('un125Run').click();
  const jnOk=document.getElementById('un125Out').innerText;
  document.getElementById('un125Abs').value='101'; document.getElementById('un125Run').click();
  const jnBad=document.getElementById('un125Out').innerText;
  document.getElementById('yb125Run').click();
  const fb=document.getElementById('yb125Out').innerText;
  document.getElementById('yb125Loss').value='0.3'; document.getElementById('yb125Run').click();
  const fbOk=document.getElementById('yb125Out').innerText;
  document.getElementById('yb125Floor').value='75'; document.getElementById('yb125Run').click();
  const fbBad=document.getElementById('yb125Out').innerText;
  document.getElementById('che125Val').value='32'; document.getElementById('che125Alb').value='32'; document.getElementById('che125Run').click();
  document.getElementById('un125Ret').value='60'; document.getElementById('un125Abs').value='30'; document.getElementById('un125Run').click();
  document.getElementById('yb125Floor').value='45'; document.getElementById('yb125Loss').value='1'; document.getElementById('yb125Run').click();
  document.getElementById('che125Export').click(); document.getElementById('un125Export').click(); document.getElementById('yb125Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {vis,visOk,visBad,jn,jnOk,jnBad,fb,fbOk,fbBad,exported:downloads.join(' ')};
});
t('loop125 chemerin-albumin ratio + ultrasonic nebuliser delivery + y-balance-reach reserve',
  /gives scaled ratio 10\.0/.test(l125.vis) && /CHEMERIN-ALBUMIN WARNING/.test(l125.vis) && /below the chosen threshold/.test(l125.visOk) && /albumin above 0/.test(l125.visBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l125.jn) && /dose needed 55\.6/.test(l125.jn) && /ULTRASONIC-NEBULISER WARNING/.test(l125.jn) && /reach the needed level/.test(l125.jnOk) && /at most 100/.test(l125.jnBad) &&
  /about 30\.0 years/.test(l125.fb) && /RESERVE WARNING/.test(l125.fb) && /many decades/.test(l125.fbOk) && /threshold below the current value/.test(l125.fbBad) &&
  l125.exported.includes('chemerin-albumin-ratio-check') && l125.exported.includes('ultrasonic-nebuliser-delivery-check') && l125.exported.includes('y-balance-reach-reserve-check'),
  JSON.stringify(l125).slice(0,700));


// loop126 apelin-albumin ratio + adaptive aerosol delivery + functional-reach reserve
const l126 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(x=>downloads.push(x));return orig(blob);};
  document.getElementById('ape126Run').click();
  const vis=document.getElementById('ape126Out').innerText;
  document.getElementById('ape126Val').value='9'; document.getElementById('ape126Alb').value='45'; document.getElementById('ape126Run').click();
  const visOk=document.getElementById('ape126Out').innerText;
  document.getElementById('ape126Alb').value='0'; document.getElementById('ape126Run').click();
  const visBad=document.getElementById('ape126Out').innerText;
  document.getElementById('aa126Run').click();
  const jn=document.getElementById('aa126Out').innerText;
  document.getElementById('aa126Ret').value='90'; document.getElementById('aa126Abs').value='70'; document.getElementById('aa126Run').click();
  const jnOk=document.getElementById('aa126Out').innerText;
  document.getElementById('aa126Abs').value='101'; document.getElementById('aa126Run').click();
  const jnBad=document.getElementById('aa126Out').innerText;
  document.getElementById('fr126Run').click();
  const fb=document.getElementById('fr126Out').innerText;
  document.getElementById('fr126Loss').value='0.25'; document.getElementById('fr126Run').click();
  const fbOk=document.getElementById('fr126Out').innerText;
  document.getElementById('fr126Floor').value='40'; document.getElementById('fr126Run').click();
  const fbBad=document.getElementById('fr126Out').innerText;
  document.getElementById('ape126Val').value='32'; document.getElementById('ape126Alb').value='32'; document.getElementById('ape126Run').click();
  document.getElementById('aa126Ret').value='60'; document.getElementById('aa126Abs').value='30'; document.getElementById('aa126Run').click();
  document.getElementById('fr126Floor').value='15'; document.getElementById('fr126Loss').value='0.83'; document.getElementById('fr126Run').click();
  document.getElementById('ape126Export').click(); document.getElementById('aa126Export').click(); document.getElementById('fr126Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {vis,visOk,visBad,jn,jnOk,jnBad,fb,fbOk,fbBad,exported:downloads.join(' ')};
});
t('loop126 apelin-albumin ratio + adaptive aerosol delivery + functional-reach reserve',
  /gives scaled ratio 10\.0/.test(l126.vis) && /APELIN-ALBUMIN WARNING/.test(l126.vis) && /below the chosen threshold/.test(l126.visOk) && /albumin above 0/.test(l126.visBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l126.jn) && /dose needed 55\.6/.test(l126.jn) && /ADAPTIVE-AEROSOL WARNING/.test(l126.jn) && /reach the needed level/.test(l126.jnOk) && /at most 100/.test(l126.jnBad) &&
  /about 30\.1 years/.test(l126.fb) && /RESERVE WARNING/.test(l126.fb) && /many decades/.test(l126.fbOk) && /threshold below the current value/.test(l126.fbBad) &&
  l126.exported.includes('apelin-albumin-ratio-check') && l126.exported.includes('adaptive-aerosol-delivery-check') && l126.exported.includes('functional-reach-reserve-check'),
  JSON.stringify(l126).slice(0,700));

// loop127 irisin-albumin ratio + breath-enhanced nebuliser delivery + lateral-reach reserve
const l127 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(x=>downloads.push(x));return orig(blob);};
  document.getElementById('iri127Run').click();
  const vis=document.getElementById('iri127Out').innerText;
  document.getElementById('iri127Val').value='9'; document.getElementById('iri127Alb').value='45'; document.getElementById('iri127Run').click();
  const visOk=document.getElementById('iri127Out').innerText;
  document.getElementById('iri127Alb').value='0'; document.getElementById('iri127Run').click();
  const visBad=document.getElementById('iri127Out').innerText;
  document.getElementById('ben127Run').click();
  const jn=document.getElementById('ben127Out').innerText;
  document.getElementById('ben127Ret').value='90'; document.getElementById('ben127Abs').value='70'; document.getElementById('ben127Run').click();
  const jnOk=document.getElementById('ben127Out').innerText;
  document.getElementById('ben127Abs').value='101'; document.getElementById('ben127Run').click();
  const jnBad=document.getElementById('ben127Out').innerText;
  document.getElementById('lr127Run').click();
  const fb=document.getElementById('lr127Out').innerText;
  document.getElementById('lr127Loss').value='0.25'; document.getElementById('lr127Run').click();
  const fbOk=document.getElementById('lr127Out').innerText;
  document.getElementById('lr127Floor').value='40'; document.getElementById('lr127Run').click();
  const fbBad=document.getElementById('lr127Out').innerText;
  document.getElementById('iri127Val').value='32'; document.getElementById('iri127Alb').value='32'; document.getElementById('iri127Run').click();
  document.getElementById('ben127Ret').value='60'; document.getElementById('ben127Abs').value='30'; document.getElementById('ben127Run').click();
  document.getElementById('lr127Floor').value='15'; document.getElementById('lr127Loss').value='0.83'; document.getElementById('lr127Run').click();
  document.getElementById('iri127Export').click(); document.getElementById('ben127Export').click(); document.getElementById('lr127Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {vis,visOk,visBad,jn,jnOk,jnBad,fb,fbOk,fbBad,exported:downloads.join(' ')};
});
t('loop127 irisin-albumin ratio + breath-enhanced nebuliser delivery + lateral-reach reserve',
  /gives scaled ratio 10\.0/.test(l127.vis) && /IRISIN-ALBUMIN WARNING/.test(l127.vis) && /below the chosen threshold/.test(l127.visOk) && /albumin above 0/.test(l127.visBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l127.jn) && /dose needed 55\.6/.test(l127.jn) && /BREATH-ENHANCED-NEBULISER WARNING/.test(l127.jn) && /reach the needed level/.test(l127.jnOk) && /at most 100/.test(l127.jnBad) &&
  /about 30\.1 years/.test(l127.fb) && /RESERVE WARNING/.test(l127.fb) && /many decades/.test(l127.fbOk) && /threshold below the current value/.test(l127.fbBad) &&
  l127.exported.includes('irisin-albumin-ratio-check') && l127.exported.includes('breath-enhanced-nebuliser-delivery-check') && l127.exported.includes('lateral-reach-reserve-check'),
  JSON.stringify(l127).slice(0,700));



// loop128 fgf21-albumin ratio + breath-enhanced nebuliser delivery + overhead-reach reserve
const l128 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(x=>downloads.push(x));return orig(blob);};
  document.getElementById('fgf128Run').click();
  const vis=document.getElementById('fgf128Out').innerText;
  document.getElementById('fgf128Val').value='9'; document.getElementById('fgf128Alb').value='45'; document.getElementById('fgf128Run').click();
  const visOk=document.getElementById('fgf128Out').innerText;
  document.getElementById('fgf128Alb').value='0'; document.getElementById('fgf128Run').click();
  const visBad=document.getElementById('fgf128Out').innerText;
  document.getElementById('con128Run').click();
  const jn=document.getElementById('con128Out').innerText;
  document.getElementById('con128Ret').value='90'; document.getElementById('con128Abs').value='70'; document.getElementById('con128Run').click();
  const jnOk=document.getElementById('con128Out').innerText;
  document.getElementById('con128Abs').value='101'; document.getElementById('con128Run').click();
  const jnBad=document.getElementById('con128Out').innerText;
  document.getElementById('or128Run').click();
  const fb=document.getElementById('or128Out').innerText;
  document.getElementById('or128Loss').value='0.25'; document.getElementById('or128Run').click();
  const fbOk=document.getElementById('or128Out').innerText;
  document.getElementById('or128Floor').value='40'; document.getElementById('or128Run').click();
  const fbBad=document.getElementById('or128Out').innerText;
  document.getElementById('fgf128Val').value='32'; document.getElementById('fgf128Alb').value='32'; document.getElementById('fgf128Run').click();
  document.getElementById('con128Ret').value='60'; document.getElementById('con128Abs').value='30'; document.getElementById('con128Run').click();
  document.getElementById('or128Floor').value='15'; document.getElementById('or128Loss').value='0.83'; document.getElementById('or128Run').click();
  document.getElementById('fgf128Export').click(); document.getElementById('con128Export').click(); document.getElementById('or128Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {vis,visOk,visBad,jn,jnOk,jnBad,fb,fbOk,fbBad,exported:downloads.join(' ')};
});
t('loop128 fgf21-albumin ratio + breath-enhanced nebuliser delivery + overhead-reach reserve',
  /gives scaled ratio 10\.0/.test(l128.vis) && /FGF21-ALBUMIN WARNING/.test(l128.vis) && /below the chosen threshold/.test(l128.visOk) && /albumin above 0/.test(l128.visBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l128.jn) && /dose needed 55\.6/.test(l128.jn) && /CONSTANT-OUTPUT-NEBULISER WARNING/.test(l128.jn) && /reach the needed level/.test(l128.jnOk) && /at most 100/.test(l128.jnBad) &&
  /about 30\.1 years/.test(l128.fb) && /RESERVE WARNING/.test(l128.fb) && /many decades/.test(l128.fbOk) && /threshold below the current value/.test(l128.fbBad) &&
  l128.exported.includes('fgf21-albumin-ratio-check') && l128.exported.includes('constant-output-nebuliser-delivery-check') && l128.exported.includes('overhead-reach-reserve-check'),
  JSON.stringify(l128).slice(0,700));


// loop129 gdf15-albumin ratio + dosimetric nebuliser delivery + backward-reach reserve
const l129 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(x=>downloads.push(x));return orig(blob);};
  document.getElementById('gdf129Run').click();
  const vis=document.getElementById('gdf129Out').innerText;
  document.getElementById('gdf129Val').value='9'; document.getElementById('gdf129Alb').value='45'; document.getElementById('gdf129Run').click();
  const visOk=document.getElementById('gdf129Out').innerText;
  document.getElementById('gdf129Alb').value='0'; document.getElementById('gdf129Run').click();
  const visBad=document.getElementById('gdf129Out').innerText;
  document.getElementById('dos129Run').click();
  const jn=document.getElementById('dos129Out').innerText;
  document.getElementById('dos129Ret').value='90'; document.getElementById('dos129Abs').value='70'; document.getElementById('dos129Run').click();
  const jnOk=document.getElementById('dos129Out').innerText;
  document.getElementById('dos129Abs').value='101'; document.getElementById('dos129Run').click();
  const jnBad=document.getElementById('dos129Out').innerText;
  document.getElementById('br129Run').click();
  const fb=document.getElementById('br129Out').innerText;
  document.getElementById('br129Loss').value='0.25'; document.getElementById('br129Run').click();
  const fbOk=document.getElementById('br129Out').innerText;
  document.getElementById('br129Floor').value='40'; document.getElementById('br129Run').click();
  const fbBad=document.getElementById('br129Out').innerText;
  document.getElementById('gdf129Val').value='32'; document.getElementById('gdf129Alb').value='32'; document.getElementById('gdf129Run').click();
  document.getElementById('dos129Ret').value='60'; document.getElementById('dos129Abs').value='30'; document.getElementById('dos129Run').click();
  document.getElementById('br129Floor').value='15'; document.getElementById('br129Loss').value='0.83'; document.getElementById('br129Run').click();
  document.getElementById('gdf129Export').click(); document.getElementById('dos129Export').click(); document.getElementById('br129Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {vis,visOk,visBad,jn,jnOk,jnBad,fb,fbOk,fbBad,exported:downloads.join(' ')};
});
t('loop129 gdf15-albumin ratio + dosimetric nebuliser delivery + backward-reach reserve',
  /gives scaled ratio 10\.0/.test(l129.vis) && /GDF15-ALBUMIN WARNING/.test(l129.vis) && /below the chosen threshold/.test(l129.visOk) && /albumin above 0/.test(l129.visBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l129.jn) && /dose needed 55\.6/.test(l129.jn) && /DOSIMETRIC-NEBULISER WARNING/.test(l129.jn) && /reach the needed level/.test(l129.jnOk) && /at most 100/.test(l129.jnBad) &&
  /about 30\.1 years/.test(l129.fb) && /RESERVE WARNING/.test(l129.fb) && /many decades/.test(l129.fbOk) && /threshold below the current value/.test(l129.fbBad) &&
  l129.exported.includes('gdf15-albumin-ratio-check') && l129.exported.includes('dosimetric-nebuliser-delivery-check') && l129.exported.includes('backward-reach-reserve-check'),
  JSON.stringify(l129).slice(0,700));

// loop130 myostatin-albumin ratio + flow-triggered nebuliser delivery + diagonal-reach reserve
const l130 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(x=>downloads.push(x));return orig(blob);};
  document.getElementById('myo130Run').click();
  const vis=document.getElementById('myo130Out').innerText;
  document.getElementById('myo130Val').value='9'; document.getElementById('myo130Alb').value='45'; document.getElementById('myo130Run').click();
  const visOk=document.getElementById('myo130Out').innerText;
  document.getElementById('myo130Alb').value='0'; document.getElementById('myo130Run').click();
  const visBad=document.getElementById('myo130Out').innerText;
  document.getElementById('flo130Run').click();
  const jn=document.getElementById('flo130Out').innerText;
  document.getElementById('flo130Ret').value='90'; document.getElementById('flo130Abs').value='70'; document.getElementById('flo130Run').click();
  const jnOk=document.getElementById('flo130Out').innerText;
  document.getElementById('flo130Abs').value='101'; document.getElementById('flo130Run').click();
  const jnBad=document.getElementById('flo130Out').innerText;
  document.getElementById('dr130Run').click();
  const fb=document.getElementById('dr130Out').innerText;
  document.getElementById('dr130Loss').value='0.25'; document.getElementById('dr130Run').click();
  const fbOk=document.getElementById('dr130Out').innerText;
  document.getElementById('dr130Floor').value='40'; document.getElementById('dr130Run').click();
  const fbBad=document.getElementById('dr130Out').innerText;
  document.getElementById('myo130Val').value='32'; document.getElementById('myo130Alb').value='32'; document.getElementById('myo130Run').click();
  document.getElementById('flo130Ret').value='60'; document.getElementById('flo130Abs').value='30'; document.getElementById('flo130Run').click();
  document.getElementById('dr130Floor').value='15'; document.getElementById('dr130Loss').value='0.83'; document.getElementById('dr130Run').click();
  document.getElementById('myo130Export').click(); document.getElementById('flo130Export').click(); document.getElementById('dr130Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {vis,visOk,visBad,jn,jnOk,jnBad,fb,fbOk,fbBad,exported:downloads.join(' ')};
});
t('loop130 myostatin-albumin ratio + flow-triggered nebuliser delivery + diagonal-reach reserve',
  /gives scaled ratio 10\.0/.test(l130.vis) && /MYOSTATIN-ALBUMIN WARNING/.test(l130.vis) && /below the chosen threshold/.test(l130.visOk) && /albumin above 0/.test(l130.visBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l130.jn) && /dose needed 55\.6/.test(l130.jn) && /FLOW-TRIGGERED-NEBULISER WARNING/.test(l130.jn) && /reach the needed level/.test(l130.jnOk) && /at most 100/.test(l130.jnBad) &&
  /about 30\.1 years/.test(l130.fb) && /RESERVE WARNING/.test(l130.fb) && /many decades/.test(l130.fbOk) && /threshold below the current value/.test(l130.fbBad) &&
  l130.exported.includes('myostatin-albumin-ratio-check') && l130.exported.includes('flow-triggered-nebuliser-delivery-check') && l130.exported.includes('diagonal-reach-reserve-check'),
  JSON.stringify(l130).slice(0,700));


// loop131 osteocalcin-albumin ratio + pressure-triggered nebuliser delivery + cross-body reach reserve
const l131 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(x=>downloads.push(x));return orig(blob);};
  document.getElementById('ost131Run').click();
  const vis=document.getElementById('ost131Out').innerText;
  document.getElementById('ost131Val').value='9'; document.getElementById('ost131Alb').value='45'; document.getElementById('ost131Run').click();
  const visOk=document.getElementById('ost131Out').innerText;
  document.getElementById('ost131Alb').value='0'; document.getElementById('ost131Run').click();
  const visBad=document.getElementById('ost131Out').innerText;
  document.getElementById('pre131Run').click();
  const jn=document.getElementById('pre131Out').innerText;
  document.getElementById('pre131Ret').value='90'; document.getElementById('pre131Abs').value='70'; document.getElementById('pre131Run').click();
  const jnOk=document.getElementById('pre131Out').innerText;
  document.getElementById('pre131Abs').value='101'; document.getElementById('pre131Run').click();
  const jnBad=document.getElementById('pre131Out').innerText;
  document.getElementById('cb131Run').click();
  const fb=document.getElementById('cb131Out').innerText;
  document.getElementById('cb131Loss').value='0.25'; document.getElementById('cb131Run').click();
  const fbOk=document.getElementById('cb131Out').innerText;
  document.getElementById('cb131Floor').value='40'; document.getElementById('cb131Run').click();
  const fbBad=document.getElementById('cb131Out').innerText;
  document.getElementById('ost131Val').value='32'; document.getElementById('ost131Alb').value='32'; document.getElementById('ost131Run').click();
  document.getElementById('pre131Ret').value='60'; document.getElementById('pre131Abs').value='30'; document.getElementById('pre131Run').click();
  document.getElementById('cb131Floor').value='15'; document.getElementById('cb131Loss').value='0.83'; document.getElementById('cb131Run').click();
  document.getElementById('ost131Export').click(); document.getElementById('pre131Export').click(); document.getElementById('cb131Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {vis,visOk,visBad,jn,jnOk,jnBad,fb,fbOk,fbBad,exported:downloads.join(' ')};
});
t('loop131 osteocalcin-albumin ratio + pressure-triggered nebuliser delivery + cross-body reach reserve',
  /gives scaled ratio 10\.0/.test(l131.vis) && /OSTEOCALCIN-ALBUMIN WARNING/.test(l131.vis) && /below the chosen threshold/.test(l131.visOk) && /albumin above 0/.test(l131.visBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l131.jn) && /dose needed 55\.6/.test(l131.jn) && /PRESSURE-TRIGGERED-NEBULISER WARNING/.test(l131.jn) && /reach the needed level/.test(l131.jnOk) && /at most 100/.test(l131.jnBad) &&
  /about 30\.1 years/.test(l131.fb) && /RESERVE WARNING/.test(l131.fb) && /many decades/.test(l131.fbOk) && /threshold below the current value/.test(l131.fbBad) &&
  l131.exported.includes('osteocalcin-albumin-ratio-check') && l131.exported.includes('pressure-triggered-nebuliser-delivery-check') && l131.exported.includes('cross-body-reach-reserve-check'),
  JSON.stringify(l131).slice(0,700));


// loop132 sclerostin-albumin ratio + closed-system nebuliser delivery + seated reach reserve
const l132 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(x=>downloads.push(x));return orig(blob);};
  document.getElementById('scl132Run').click();
  const vis=document.getElementById('scl132Out').innerText;
  document.getElementById('scl132Val').value='9'; document.getElementById('scl132Alb').value='45'; document.getElementById('scl132Run').click();
  const visOk=document.getElementById('scl132Out').innerText;
  document.getElementById('scl132Alb').value='0'; document.getElementById('scl132Run').click();
  const visBad=document.getElementById('scl132Out').innerText;
  document.getElementById('clo132Run').click();
  const jn=document.getElementById('clo132Out').innerText;
  document.getElementById('clo132Ret').value='90'; document.getElementById('clo132Abs').value='70'; document.getElementById('clo132Run').click();
  const jnOk=document.getElementById('clo132Out').innerText;
  document.getElementById('clo132Abs').value='101'; document.getElementById('clo132Run').click();
  const jnBad=document.getElementById('clo132Out').innerText;
  document.getElementById('sr132Run').click();
  const fb=document.getElementById('sr132Out').innerText;
  document.getElementById('sr132Loss').value='0.25'; document.getElementById('sr132Run').click();
  const fbOk=document.getElementById('sr132Out').innerText;
  document.getElementById('sr132Floor').value='40'; document.getElementById('sr132Run').click();
  const fbBad=document.getElementById('sr132Out').innerText;
  document.getElementById('scl132Val').value='32'; document.getElementById('scl132Alb').value='32'; document.getElementById('scl132Run').click();
  document.getElementById('clo132Ret').value='60'; document.getElementById('clo132Abs').value='30'; document.getElementById('clo132Run').click();
  document.getElementById('sr132Floor').value='15'; document.getElementById('sr132Loss').value='0.83'; document.getElementById('sr132Run').click();
  document.getElementById('scl132Export').click(); document.getElementById('clo132Export').click(); document.getElementById('sr132Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {vis,visOk,visBad,jn,jnOk,jnBad,fb,fbOk,fbBad,exported:downloads.join(' ')};
});
t('loop132 sclerostin-albumin ratio + closed-system nebuliser delivery + seated reach reserve',
  /gives scaled ratio 10\.0/.test(l132.vis) && /SCLEROSTIN-ALBUMIN WARNING/.test(l132.vis) && /below the chosen threshold/.test(l132.visOk) && /albumin above 0/.test(l132.visBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l132.jn) && /dose needed 55\.6/.test(l132.jn) && /CLOSED-SYSTEM-NEBULISER WARNING/.test(l132.jn) && /reach the needed level/.test(l132.jnOk) && /at most 100/.test(l132.jnBad) &&
  /about 30\.1 years/.test(l132.fb) && /RESERVE WARNING/.test(l132.fb) && /many decades/.test(l132.fbOk) && /threshold below the current value/.test(l132.fbBad) &&
  l132.exported.includes('sclerostin-albumin-ratio-check') && l132.exported.includes('closed-system-nebuliser-delivery-check') && l132.exported.includes('seated-reach-reserve-check'),
  JSON.stringify(l132).slice(0,700));



// loop133 rankl-albumin ratio + in-line nebuliser delivery + toe-touch reserve
const l133 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(x=>downloads.push(x));return orig(blob);};
  document.getElementById('rnk133Run').click();
  const vis=document.getElementById('rnk133Out').innerText;
  document.getElementById('rnk133Val').value='9'; document.getElementById('rnk133Alb').value='45'; document.getElementById('rnk133Run').click();
  const visOk=document.getElementById('rnk133Out').innerText;
  document.getElementById('rnk133Alb').value='0'; document.getElementById('rnk133Run').click();
  const visBad=document.getElementById('rnk133Out').innerText;
  document.getElementById('inl133Run').click();
  const jn=document.getElementById('inl133Out').innerText;
  document.getElementById('inl133Ret').value='90'; document.getElementById('inl133Abs').value='70'; document.getElementById('inl133Run').click();
  const jnOk=document.getElementById('inl133Out').innerText;
  document.getElementById('inl133Abs').value='101'; document.getElementById('inl133Run').click();
  const jnBad=document.getElementById('inl133Out').innerText;
  document.getElementById('tt133Run').click();
  const fb=document.getElementById('tt133Out').innerText;
  document.getElementById('tt133Loss').value='0.25'; document.getElementById('tt133Run').click();
  const fbOk=document.getElementById('tt133Out').innerText;
  document.getElementById('tt133Floor').value='40'; document.getElementById('tt133Run').click();
  const fbBad=document.getElementById('tt133Out').innerText;
  document.getElementById('rnk133Val').value='32'; document.getElementById('rnk133Alb').value='32'; document.getElementById('rnk133Run').click();
  document.getElementById('inl133Ret').value='60'; document.getElementById('inl133Abs').value='30'; document.getElementById('inl133Run').click();
  document.getElementById('tt133Floor').value='15'; document.getElementById('tt133Loss').value='0.83'; document.getElementById('tt133Run').click();
  document.getElementById('rnk133Export').click(); document.getElementById('inl133Export').click(); document.getElementById('tt133Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {vis,visOk,visBad,jn,jnOk,jnBad,fb,fbOk,fbBad,exported:downloads.join(' ')};
});
t('loop133 rankl-albumin ratio + in-line nebuliser delivery + toe-touch reserve',
  /gives scaled ratio 10\.0/.test(l133.vis) && /RANKL-ALBUMIN WARNING/.test(l133.vis) && /below the chosen threshold/.test(l133.visOk) && /albumin above 0/.test(l133.visBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l133.jn) && /dose needed 55\.6/.test(l133.jn) && /IN-LINE-NEBULISER WARNING/.test(l133.jn) && /reach the needed level/.test(l133.jnOk) && /at most 100/.test(l133.jnBad) &&
  /about 30\.1 years/.test(l133.fb) && /RESERVE WARNING/.test(l133.fb) && /many decades/.test(l133.fbOk) && /threshold below the current value/.test(l133.fbBad) &&
  l133.exported.includes('rankl-albumin-ratio-check') && l133.exported.includes('in-line-nebuliser-delivery-check') && l133.exported.includes('toe-touch-reserve-check'),
  JSON.stringify(l133).slice(0,700));



// loop134 osteoprotegerin-albumin ratio + heated-humidifier nebuliser delivery + fingertip-to-floor reserve
const l134 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(x=>downloads.push(x));return orig(blob);};
  document.getElementById('opg134Run').click();
  const vis=document.getElementById('opg134Out').innerText;
  document.getElementById('opg134Val').value='9'; document.getElementById('opg134Alb').value='45'; document.getElementById('opg134Run').click();
  const visOk=document.getElementById('opg134Out').innerText;
  document.getElementById('opg134Alb').value='0'; document.getElementById('opg134Run').click();
  const visBad=document.getElementById('opg134Out').innerText;
  document.getElementById('hhn134Run').click();
  const jn=document.getElementById('hhn134Out').innerText;
  document.getElementById('hhn134Ret').value='90'; document.getElementById('hhn134Abs').value='70'; document.getElementById('hhn134Run').click();
  const jnOk=document.getElementById('hhn134Out').innerText;
  document.getElementById('hhn134Abs').value='101'; document.getElementById('hhn134Run').click();
  const jnBad=document.getElementById('hhn134Out').innerText;
  document.getElementById('ff134Run').click();
  const fb=document.getElementById('ff134Out').innerText;
  document.getElementById('ff134Loss').value='0.25'; document.getElementById('ff134Run').click();
  const fbOk=document.getElementById('ff134Out').innerText;
  document.getElementById('ff134Floor').value='40'; document.getElementById('ff134Run').click();
  const fbBad=document.getElementById('ff134Out').innerText;
  document.getElementById('opg134Val').value='32'; document.getElementById('opg134Alb').value='32'; document.getElementById('opg134Run').click();
  document.getElementById('hhn134Ret').value='60'; document.getElementById('hhn134Abs').value='30'; document.getElementById('hhn134Run').click();
  document.getElementById('ff134Floor').value='15'; document.getElementById('ff134Loss').value='0.83'; document.getElementById('ff134Run').click();
  document.getElementById('opg134Export').click(); document.getElementById('hhn134Export').click(); document.getElementById('ff134Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {vis,visOk,visBad,jn,jnOk,jnBad,fb,fbOk,fbBad,exported:downloads.join(' ')};
});
t('loop134 osteoprotegerin-albumin ratio + heated-humidifier nebuliser delivery + fingertip-to-floor reserve',
  /gives scaled ratio 10\.0/.test(l134.vis) && /OSTEOPROTEGERIN-ALBUMIN WARNING/.test(l134.vis) && /below the chosen threshold/.test(l134.visOk) && /albumin above 0/.test(l134.visBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l134.jn) && /dose needed 55\.6/.test(l134.jn) && /HEATED-HUMIDIFIER-NEBULISER WARNING/.test(l134.jn) && /reach the needed level/.test(l134.jnOk) && /at most 100/.test(l134.jnBad) &&
  /about 30\.1 years/.test(l134.fb) && /RESERVE WARNING/.test(l134.fb) && /many decades/.test(l134.fbOk) && /threshold below the current value/.test(l134.fbBad) &&
  l134.exported.includes('osteoprotegerin-albumin-ratio-check') && l134.exported.includes('heated-humidifier-nebuliser-delivery-check') && l134.exported.includes('fingertip-to-floor-reserve-check'),
  JSON.stringify(l134).slice(0,700));




// loop135 p1np-albumin ratio + expiratory-filter nebuliser delivery + lumbar-flexion reserve
const l135 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(x=>downloads.push(x));return orig(blob);};
  document.getElementById('pnp135Run').click();
  const vis=document.getElementById('pnp135Out').innerText;
  document.getElementById('pnp135Val').value='9'; document.getElementById('pnp135Alb').value='45'; document.getElementById('pnp135Run').click();
  const visOk=document.getElementById('pnp135Out').innerText;
  document.getElementById('pnp135Alb').value='0'; document.getElementById('pnp135Run').click();
  const visBad=document.getElementById('pnp135Out').innerText;
  document.getElementById('efn135Run').click();
  const jn=document.getElementById('efn135Out').innerText;
  document.getElementById('efn135Ret').value='90'; document.getElementById('efn135Abs').value='70'; document.getElementById('efn135Run').click();
  const jnOk=document.getElementById('efn135Out').innerText;
  document.getElementById('efn135Abs').value='101'; document.getElementById('efn135Run').click();
  const jnBad=document.getElementById('efn135Out').innerText;
  document.getElementById('lf135Run').click();
  const fb=document.getElementById('lf135Out').innerText;
  document.getElementById('lf135Loss').value='0.25'; document.getElementById('lf135Run').click();
  const fbOk=document.getElementById('lf135Out').innerText;
  document.getElementById('lf135Floor').value='40'; document.getElementById('lf135Run').click();
  const fbBad=document.getElementById('lf135Out').innerText;
  document.getElementById('pnp135Val').value='32'; document.getElementById('pnp135Alb').value='32'; document.getElementById('pnp135Run').click();
  document.getElementById('efn135Ret').value='60'; document.getElementById('efn135Abs').value='30'; document.getElementById('efn135Run').click();
  document.getElementById('lf135Floor').value='15'; document.getElementById('lf135Loss').value='0.83'; document.getElementById('lf135Run').click();
  document.getElementById('pnp135Export').click(); document.getElementById('efn135Export').click(); document.getElementById('lf135Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {vis,visOk,visBad,jn,jnOk,jnBad,fb,fbOk,fbBad,exported:downloads.join(' ')};
});
t('loop135 p1np-albumin ratio + expiratory-filter nebuliser delivery + lumbar-flexion reserve',
  /gives scaled ratio 10\.0/.test(l135.vis) && /P1NP-ALBUMIN WARNING/.test(l135.vis) && /below the chosen threshold/.test(l135.visOk) && /albumin above 0/.test(l135.visBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l135.jn) && /dose needed 55\.6/.test(l135.jn) && /EXPIRATORY-FILTER-NEBULISER WARNING/.test(l135.jn) && /reach the needed level/.test(l135.jnOk) && /at most 100/.test(l135.jnBad) &&
  /about 30\.1 years/.test(l135.fb) && /RESERVE WARNING/.test(l135.fb) && /many decades/.test(l135.fbOk) && /threshold below the current value/.test(l135.fbBad) &&
  l135.exported.includes('p1np-albumin-ratio-check') && l135.exported.includes('expiratory-filter-nebuliser-delivery-check') && l135.exported.includes('lumbar-flexion-reserve-check'),
  JSON.stringify(l135).slice(0,700));


// loop136 ctx-albumin ratio + expiratory-filter nebuliser delivery + thoracic-extension reserve
const l136 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(x=>downloads.push(x));return orig(blob);};
  document.getElementById('ctx136Run').click();
  const vis=document.getElementById('ctx136Out').innerText;
  document.getElementById('ctx136Val').value='9'; document.getElementById('ctx136Alb').value='45'; document.getElementById('ctx136Run').click();
  const visOk=document.getElementById('ctx136Out').innerText;
  document.getElementById('ctx136Alb').value='0'; document.getElementById('ctx136Run').click();
  const visBad=document.getElementById('ctx136Out').innerText;
  document.getElementById('mpn136Run').click();
  const jn=document.getElementById('mpn136Out').innerText;
  document.getElementById('mpn136Ret').value='90'; document.getElementById('mpn136Abs').value='70'; document.getElementById('mpn136Run').click();
  const jnOk=document.getElementById('mpn136Out').innerText;
  document.getElementById('mpn136Abs').value='101'; document.getElementById('mpn136Run').click();
  const jnBad=document.getElementById('mpn136Out').innerText;
  document.getElementById('te136Run').click();
  const fb=document.getElementById('te136Out').innerText;
  document.getElementById('te136Loss').value='0.25'; document.getElementById('te136Run').click();
  const fbOk=document.getElementById('te136Out').innerText;
  document.getElementById('te136Floor').value='40'; document.getElementById('te136Run').click();
  const fbBad=document.getElementById('te136Out').innerText;
  document.getElementById('ctx136Val').value='32'; document.getElementById('ctx136Alb').value='32'; document.getElementById('ctx136Run').click();
  document.getElementById('mpn136Ret').value='60'; document.getElementById('mpn136Abs').value='30'; document.getElementById('mpn136Run').click();
  document.getElementById('te136Floor').value='15'; document.getElementById('te136Loss').value='0.83'; document.getElementById('te136Run').click();
  document.getElementById('ctx136Export').click(); document.getElementById('mpn136Export').click(); document.getElementById('te136Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {vis,visOk,visBad,jn,jnOk,jnBad,fb,fbOk,fbBad,exported:downloads.join(' ')};
});
t('loop136 ctx-albumin ratio + expiratory-filter nebuliser delivery + thoracic-extension reserve',
  /gives scaled ratio 10\.0/.test(l136.vis) && /CTX-ALBUMIN WARNING/.test(l136.vis) && /below the chosen threshold/.test(l136.visOk) && /albumin above 0/.test(l136.visBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l136.jn) && /dose needed 55\.6/.test(l136.jn) && /MOUTHPIECE-NEBULISER WARNING/.test(l136.jn) && /reach the needed level/.test(l136.jnOk) && /at most 100/.test(l136.jnBad) &&
  /about 30\.1 years/.test(l136.fb) && /RESERVE WARNING/.test(l136.fb) && /many decades/.test(l136.fbOk) && /threshold below the current value/.test(l136.fbBad) &&
  l136.exported.includes('ctx-albumin-ratio-check') && l136.exported.includes('mouthpiece-nebuliser-delivery-check') && l136.exported.includes('thoracic-extension-reserve-check'),
  JSON.stringify(l136).slice(0,700));



// loop137 ntx-albumin ratio + face-mask nebuliser delivery + hip-extension reserve
const l137 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(x=>downloads.push(x));return orig(blob);};
  document.getElementById('ntx137Run').click();
  const vis=document.getElementById('ntx137Out').innerText;
  document.getElementById('ntx137Val').value='9'; document.getElementById('ntx137Alb').value='45'; document.getElementById('ntx137Run').click();
  const visOk=document.getElementById('ntx137Out').innerText;
  document.getElementById('ntx137Alb').value='0'; document.getElementById('ntx137Run').click();
  const visBad=document.getElementById('ntx137Out').innerText;
  document.getElementById('fmn137Run').click();
  const jn=document.getElementById('fmn137Out').innerText;
  document.getElementById('fmn137Ret').value='90'; document.getElementById('fmn137Abs').value='70'; document.getElementById('fmn137Run').click();
  const jnOk=document.getElementById('fmn137Out').innerText;
  document.getElementById('fmn137Abs').value='101'; document.getElementById('fmn137Run').click();
  const jnBad=document.getElementById('fmn137Out').innerText;
  document.getElementById('he137Run').click();
  const fb=document.getElementById('he137Out').innerText;
  document.getElementById('he137Loss').value='0.25'; document.getElementById('he137Run').click();
  const fbOk=document.getElementById('he137Out').innerText;
  document.getElementById('he137Floor').value='40'; document.getElementById('he137Run').click();
  const fbBad=document.getElementById('he137Out').innerText;
  document.getElementById('ntx137Val').value='32'; document.getElementById('ntx137Alb').value='32'; document.getElementById('ntx137Run').click();
  document.getElementById('fmn137Ret').value='60'; document.getElementById('fmn137Abs').value='30'; document.getElementById('fmn137Run').click();
  document.getElementById('he137Floor').value='15'; document.getElementById('he137Loss').value='0.83'; document.getElementById('he137Run').click();
  document.getElementById('ntx137Export').click(); document.getElementById('fmn137Export').click(); document.getElementById('he137Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {vis,visOk,visBad,jn,jnOk,jnBad,fb,fbOk,fbBad,exported:downloads.join(' ')};
});
t('loop137 ntx-albumin ratio + face-mask nebuliser delivery + hip-extension reserve',
  /gives scaled ratio 10\.0/.test(l137.vis) && /NTX-ALBUMIN WARNING/.test(l137.vis) && /below the chosen threshold/.test(l137.visOk) && /albumin above 0/.test(l137.visBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l137.jn) && /dose needed 55\.6/.test(l137.jn) && /FACE-MASK-NEBULISER WARNING/.test(l137.jn) && /reach the needed level/.test(l137.jnOk) && /at most 100/.test(l137.jnBad) &&
  /about 30\.1 years/.test(l137.fb) && /RESERVE WARNING/.test(l137.fb) && /many decades/.test(l137.fbOk) && /threshold below the current value/.test(l137.fbBad) &&
  l137.exported.includes('ntx-albumin-ratio-check') && l137.exported.includes('face-mask-nebuliser-delivery-check') && l137.exported.includes('hip-extension-reserve-check'),
  JSON.stringify(l137).slice(0,700));




// loop138 trap5b-albumin ratio + nasal-cannula nebuliser delivery + hip-abduction reserve
const l138 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(x=>downloads.push(x));return orig(blob);};
  document.getElementById('trp138Run').click();
  const vis=document.getElementById('trp138Out').innerText;
  document.getElementById('trp138Val').value='9'; document.getElementById('trp138Alb').value='45'; document.getElementById('trp138Run').click();
  const visOk=document.getElementById('trp138Out').innerText;
  document.getElementById('trp138Alb').value='0'; document.getElementById('trp138Run').click();
  const visBad=document.getElementById('trp138Out').innerText;
  document.getElementById('ncn138Run').click();
  const jn=document.getElementById('ncn138Out').innerText;
  document.getElementById('ncn138Ret').value='90'; document.getElementById('ncn138Abs').value='70'; document.getElementById('ncn138Run').click();
  const jnOk=document.getElementById('ncn138Out').innerText;
  document.getElementById('ncn138Abs').value='101'; document.getElementById('ncn138Run').click();
  const jnBad=document.getElementById('ncn138Out').innerText;
  document.getElementById('ha138Run').click();
  const fb=document.getElementById('ha138Out').innerText;
  document.getElementById('ha138Loss').value='0.25'; document.getElementById('ha138Run').click();
  const fbOk=document.getElementById('ha138Out').innerText;
  document.getElementById('ha138Floor').value='40'; document.getElementById('ha138Run').click();
  const fbBad=document.getElementById('ha138Out').innerText;
  document.getElementById('trp138Val').value='32'; document.getElementById('trp138Alb').value='32'; document.getElementById('trp138Run').click();
  document.getElementById('ncn138Ret').value='60'; document.getElementById('ncn138Abs').value='30'; document.getElementById('ncn138Run').click();
  document.getElementById('ha138Floor').value='15'; document.getElementById('ha138Loss').value='0.83'; document.getElementById('ha138Run').click();
  document.getElementById('trp138Export').click(); document.getElementById('ncn138Export').click(); document.getElementById('ha138Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {vis,visOk,visBad,jn,jnOk,jnBad,fb,fbOk,fbBad,exported:downloads.join(' ')};
});
t('loop138 trap5b-albumin ratio + nasal-cannula nebuliser delivery + hip-abduction reserve',
  /gives scaled ratio 10\.0/.test(l138.vis) && /TRAP5B-ALBUMIN WARNING/.test(l138.vis) && /below the chosen threshold/.test(l138.visOk) && /albumin above 0/.test(l138.visBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l138.jn) && /dose needed 55\.6/.test(l138.jn) && /NASAL-CANNULA-NEBULISER WARNING/.test(l138.jn) && /reach the needed level/.test(l138.jnOk) && /at most 100/.test(l138.jnBad) &&
  /about 30\.1 years/.test(l138.fb) && /RESERVE WARNING/.test(l138.fb) && /many decades/.test(l138.fbOk) && /threshold below the current value/.test(l138.fbBad) &&
  l138.exported.includes('trap5b-albumin-ratio-check') && l138.exported.includes('nasal-cannula-nebuliser-delivery-check') && l138.exported.includes('hip-abduction-reserve-check'),
  JSON.stringify(l138).slice(0,700));

// loop139 balp-albumin ratio + tracheostomy nebuliser delivery + hip-adduction reserve
const l139 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(x=>downloads.push(x));return orig(blob);};
  document.getElementById('bal139Run').click();
  const vis=document.getElementById('bal139Out').innerText;
  document.getElementById('bal139Val').value='9'; document.getElementById('bal139Alb').value='45'; document.getElementById('bal139Run').click();
  const visOk=document.getElementById('bal139Out').innerText;
  document.getElementById('bal139Alb').value='0'; document.getElementById('bal139Run').click();
  const visBad=document.getElementById('bal139Out').innerText;
  document.getElementById('trn139Run').click();
  const jn=document.getElementById('trn139Out').innerText;
  document.getElementById('trn139Ret').value='90'; document.getElementById('trn139Abs').value='70'; document.getElementById('trn139Run').click();
  const jnOk=document.getElementById('trn139Out').innerText;
  document.getElementById('trn139Abs').value='101'; document.getElementById('trn139Run').click();
  const jnBad=document.getElementById('trn139Out').innerText;
  document.getElementById('had139Run').click();
  const fb=document.getElementById('had139Out').innerText;
  document.getElementById('had139Loss').value='0.25'; document.getElementById('had139Run').click();
  const fbOk=document.getElementById('had139Out').innerText;
  document.getElementById('had139Floor').value='40'; document.getElementById('had139Run').click();
  const fbBad=document.getElementById('had139Out').innerText;
  document.getElementById('bal139Val').value='32'; document.getElementById('bal139Alb').value='32'; document.getElementById('bal139Run').click();
  document.getElementById('trn139Ret').value='60'; document.getElementById('trn139Abs').value='30'; document.getElementById('trn139Run').click();
  document.getElementById('had139Floor').value='15'; document.getElementById('had139Loss').value='0.83'; document.getElementById('had139Run').click();
  document.getElementById('bal139Export').click(); document.getElementById('trn139Export').click(); document.getElementById('had139Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {vis,visOk,visBad,jn,jnOk,jnBad,fb,fbOk,fbBad,exported:downloads.join(' ')};
});
t('loop139 balp-albumin ratio + tracheostomy nebuliser delivery + hip-adduction reserve',
  /gives scaled ratio 10\.0/.test(l139.vis) && /BALP-ALBUMIN WARNING/.test(l139.vis) && /below the chosen threshold/.test(l139.visOk) && /albumin above 0/.test(l139.visBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l139.jn) && /dose needed 55\.6/.test(l139.jn) && /TRACHEOSTOMY-NEBULISER WARNING/.test(l139.jn) && /reach the needed level/.test(l139.jnOk) && /at most 100/.test(l139.jnBad) &&
  /about 30\.1 years/.test(l139.fb) && /RESERVE WARNING/.test(l139.fb) && /many decades/.test(l139.fbOk) && /threshold below the current value/.test(l139.fbBad) &&
  l139.exported.includes('balp-albumin-ratio-check') && l139.exported.includes('tracheostomy-nebuliser-delivery-check') && l139.exported.includes('hip-adduction-reserve-check'),
  JSON.stringify(l139).slice(0,700));

// loop140 cathepsin-k-albumin ratio + endotracheal nebuliser delivery + hip internal-rotation reserve
const l140 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(x=>downloads.push(x));return orig(blob);};
  document.getElementById('ctk140Run').click();
  const vis=document.getElementById('ctk140Out').innerText;
  document.getElementById('ctk140Val').value='9'; document.getElementById('ctk140Alb').value='45'; document.getElementById('ctk140Run').click();
  const visOk=document.getElementById('ctk140Out').innerText;
  document.getElementById('ctk140Alb').value='0'; document.getElementById('ctk140Run').click();
  const visBad=document.getElementById('ctk140Out').innerText;
  document.getElementById('etn140Run').click();
  const jn=document.getElementById('etn140Out').innerText;
  document.getElementById('etn140Ret').value='90'; document.getElementById('etn140Abs').value='70'; document.getElementById('etn140Run').click();
  const jnOk=document.getElementById('etn140Out').innerText;
  document.getElementById('etn140Abs').value='101'; document.getElementById('etn140Run').click();
  const jnBad=document.getElementById('etn140Out').innerText;
  document.getElementById('hir140Run').click();
  const fb=document.getElementById('hir140Out').innerText;
  document.getElementById('hir140Loss').value='0.25'; document.getElementById('hir140Run').click();
  const fbOk=document.getElementById('hir140Out').innerText;
  document.getElementById('hir140Floor').value='40'; document.getElementById('hir140Run').click();
  const fbBad=document.getElementById('hir140Out').innerText;
  document.getElementById('ctk140Val').value='32'; document.getElementById('ctk140Alb').value='32'; document.getElementById('ctk140Run').click();
  document.getElementById('etn140Ret').value='60'; document.getElementById('etn140Abs').value='30'; document.getElementById('etn140Run').click();
  document.getElementById('hir140Floor').value='15'; document.getElementById('hir140Loss').value='0.83'; document.getElementById('hir140Run').click();
  document.getElementById('ctk140Export').click(); document.getElementById('etn140Export').click(); document.getElementById('hir140Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {vis,visOk,visBad,jn,jnOk,jnBad,fb,fbOk,fbBad,exported:downloads.join(' ')};
});
t('loop140 cathepsin-k-albumin ratio + endotracheal nebuliser delivery + hip internal-rotation reserve',
  /gives scaled ratio 10\.0/.test(l140.vis) && /CATHEPSIN-K-ALBUMIN WARNING/.test(l140.vis) && /below the chosen threshold/.test(l140.visOk) && /albumin above 0/.test(l140.visBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l140.jn) && /dose needed 55\.6/.test(l140.jn) && /ENDOTRACHEAL-NEBULISER WARNING/.test(l140.jn) && /reach the needed level/.test(l140.jnOk) && /at most 100/.test(l140.jnBad) &&
  /about 30\.1 years/.test(l140.fb) && /RESERVE WARNING/.test(l140.fb) && /many decades/.test(l140.fbOk) && /threshold below the current value/.test(l140.fbBad) &&
  l140.exported.includes('cathepsin-k-albumin-ratio-check') && l140.exported.includes('endotracheal-nebuliser-delivery-check') && l140.exported.includes('hip-internal-rotation-reserve-check'),
  JSON.stringify(l140).slice(0,700));

// loop141 periostin-albumin ratio + ventilator Y-piece nebuliser delivery + hip external-rotation reserve
const l141 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(x=>downloads.push(x));return orig(blob);};
  document.getElementById('per141Run').click();
  const vis=document.getElementById('per141Out').innerText;
  document.getElementById('per141Val').value='9'; document.getElementById('per141Alb').value='45'; document.getElementById('per141Run').click();
  const visOk=document.getElementById('per141Out').innerText;
  document.getElementById('per141Alb').value='0'; document.getElementById('per141Run').click();
  const visBad=document.getElementById('per141Out').innerText;
  document.getElementById('ypn141Run').click();
  const jn=document.getElementById('ypn141Out').innerText;
  document.getElementById('ypn141Ret').value='90'; document.getElementById('ypn141Abs').value='70'; document.getElementById('ypn141Run').click();
  const jnOk=document.getElementById('ypn141Out').innerText;
  document.getElementById('ypn141Abs').value='101'; document.getElementById('ypn141Run').click();
  const jnBad=document.getElementById('ypn141Out').innerText;
  document.getElementById('her141Run').click();
  const fb=document.getElementById('her141Out').innerText;
  document.getElementById('her141Loss').value='0.25'; document.getElementById('her141Run').click();
  const fbOk=document.getElementById('her141Out').innerText;
  document.getElementById('her141Floor').value='40'; document.getElementById('her141Run').click();
  const fbBad=document.getElementById('her141Out').innerText;
  document.getElementById('per141Val').value='32'; document.getElementById('per141Alb').value='32'; document.getElementById('per141Run').click();
  document.getElementById('ypn141Ret').value='60'; document.getElementById('ypn141Abs').value='30'; document.getElementById('ypn141Run').click();
  document.getElementById('her141Floor').value='15'; document.getElementById('her141Loss').value='0.83'; document.getElementById('her141Run').click();
  document.getElementById('per141Export').click(); document.getElementById('ypn141Export').click(); document.getElementById('her141Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {vis,visOk,visBad,jn,jnOk,jnBad,fb,fbOk,fbBad,exported:downloads.join(' ')};
});
t('loop141 periostin-albumin ratio + ventilator Y-piece nebuliser delivery + hip external-rotation reserve',
  /gives scaled ratio 10\.0/.test(l141.vis) && /PERIOSTIN-ALBUMIN WARNING/.test(l141.vis) && /below the chosen threshold/.test(l141.visOk) && /albumin above 0/.test(l141.visBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l141.jn) && /dose needed 55\.6/.test(l141.jn) && /VENTILATOR-Y-PIECE-NEBULISER WARNING/.test(l141.jn) && /reach the needed level/.test(l141.jnOk) && /at most 100/.test(l141.jnBad) &&
  /about 30\.1 years/.test(l141.fb) && /RESERVE WARNING/.test(l141.fb) && /many decades/.test(l141.fbOk) && /threshold below the current value/.test(l141.fbBad) &&
  l141.exported.includes('periostin-albumin-ratio-check') && l141.exported.includes('ventilator-y-piece-nebuliser-delivery-check') && l141.exported.includes('hip-external-rotation-reserve-check'),
  JSON.stringify(l141).slice(0,700));


// loop142 dkk1-albumin ratio + inspiratory-limb nebuliser delivery + shoulder external-rotation reserve
const l142 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(x=>downloads.push(x));return orig(blob);};
  document.getElementById('dkk142Run').click();
  const vis=document.getElementById('dkk142Out').innerText;
  document.getElementById('dkk142Val').value='9'; document.getElementById('dkk142Alb').value='45'; document.getElementById('dkk142Run').click();
  const visOk=document.getElementById('dkk142Out').innerText;
  document.getElementById('dkk142Alb').value='0'; document.getElementById('dkk142Run').click();
  const visBad=document.getElementById('dkk142Out').innerText;
  document.getElementById('iln142Run').click();
  const jn=document.getElementById('iln142Out').innerText;
  document.getElementById('iln142Ret').value='90'; document.getElementById('iln142Abs').value='70'; document.getElementById('iln142Run').click();
  const jnOk=document.getElementById('iln142Out').innerText;
  document.getElementById('iln142Abs').value='101'; document.getElementById('iln142Run').click();
  const jnBad=document.getElementById('iln142Out').innerText;
  document.getElementById('ser142Run').click();
  const fb=document.getElementById('ser142Out').innerText;
  document.getElementById('ser142Loss').value='0.25'; document.getElementById('ser142Run').click();
  const fbOk=document.getElementById('ser142Out').innerText;
  document.getElementById('ser142Floor').value='40'; document.getElementById('ser142Run').click();
  const fbBad=document.getElementById('ser142Out').innerText;
  document.getElementById('dkk142Val').value='32'; document.getElementById('dkk142Alb').value='32'; document.getElementById('dkk142Run').click();
  document.getElementById('iln142Ret').value='60'; document.getElementById('iln142Abs').value='30'; document.getElementById('iln142Run').click();
  document.getElementById('ser142Floor').value='15'; document.getElementById('ser142Loss').value='0.83'; document.getElementById('ser142Run').click();
  document.getElementById('dkk142Export').click(); document.getElementById('iln142Export').click(); document.getElementById('ser142Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {vis,visOk,visBad,jn,jnOk,jnBad,fb,fbOk,fbBad,exported:downloads.join(' ')};
});
t('loop142 dkk1-albumin ratio + inspiratory-limb nebuliser delivery + shoulder external-rotation reserve',
  /gives scaled ratio 10\.0/.test(l142.vis) && /DKK1-ALBUMIN WARNING/.test(l142.vis) && /below the chosen threshold/.test(l142.visOk) && /albumin above 0/.test(l142.visBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l142.jn) && /dose needed 55\.6/.test(l142.jn) && /INSPIRATORY-LIMB-NEBULISER WARNING/.test(l142.jn) && /reach the needed level/.test(l142.jnOk) && /at most 100/.test(l142.jnBad) &&
  /about 30\.1 years/.test(l142.fb) && /RESERVE WARNING/.test(l142.fb) && /many decades/.test(l142.fbOk) && /threshold below the current value/.test(l142.fbBad) &&
  l142.exported.includes('dkk1-albumin-ratio-check') && l142.exported.includes('inspiratory-limb-nebuliser-delivery-check') && l142.exported.includes('shoulder-external-rotation-reserve-check'),
  JSON.stringify(l142).slice(0,700));

// loop143 fgf23-albumin ratio + expiratory-limb nebuliser delivery + shoulder internal-rotation reserve
const l143 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(x=>downloads.push(x));return orig(blob);};
  document.getElementById('fgf143Run').click();
  const vis=document.getElementById('fgf143Out').innerText;
  document.getElementById('fgf143Val').value='9'; document.getElementById('fgf143Alb').value='45'; document.getElementById('fgf143Run').click();
  const visOk=document.getElementById('fgf143Out').innerText;
  document.getElementById('fgf143Alb').value='0'; document.getElementById('fgf143Run').click();
  const visBad=document.getElementById('fgf143Out').innerText;
  document.getElementById('eln143Run').click();
  const jn=document.getElementById('eln143Out').innerText;
  document.getElementById('eln143Ret').value='90'; document.getElementById('eln143Abs').value='70'; document.getElementById('eln143Run').click();
  const jnOk=document.getElementById('eln143Out').innerText;
  document.getElementById('eln143Abs').value='101'; document.getElementById('eln143Run').click();
  const jnBad=document.getElementById('eln143Out').innerText;
  document.getElementById('sir143Run').click();
  const fb=document.getElementById('sir143Out').innerText;
  document.getElementById('sir143Loss').value='0.25'; document.getElementById('sir143Run').click();
  const fbOk=document.getElementById('sir143Out').innerText;
  document.getElementById('sir143Floor').value='40'; document.getElementById('sir143Run').click();
  const fbBad=document.getElementById('sir143Out').innerText;
  document.getElementById('fgf143Val').value='32'; document.getElementById('fgf143Alb').value='32'; document.getElementById('fgf143Run').click();
  document.getElementById('eln143Ret').value='60'; document.getElementById('eln143Abs').value='30'; document.getElementById('eln143Run').click();
  document.getElementById('sir143Floor').value='15'; document.getElementById('sir143Loss').value='0.83'; document.getElementById('sir143Run').click();
  document.getElementById('fgf143Export').click(); document.getElementById('eln143Export').click(); document.getElementById('sir143Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {vis,visOk,visBad,jn,jnOk,jnBad,fb,fbOk,fbBad,exported:downloads.join(' ')};
});
t('loop143 fgf23-albumin ratio + expiratory-limb nebuliser delivery + shoulder internal-rotation reserve',
  /gives scaled ratio 10\.0/.test(l143.vis) && /FGF23-ALBUMIN WARNING/.test(l143.vis) && /below the chosen threshold/.test(l143.visOk) && /albumin above 0/.test(l143.visBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l143.jn) && /dose needed 55\.6/.test(l143.jn) && /EXPIRATORY-LIMB-NEBULISER WARNING/.test(l143.jn) && /reach the needed level/.test(l143.jnOk) && /at most 100/.test(l143.jnBad) &&
  /about 30\.1 years/.test(l143.fb) && /RESERVE WARNING/.test(l143.fb) && /many decades/.test(l143.fbOk) && /threshold below the current value/.test(l143.fbBad) &&
  l143.exported.includes('fgf23-albumin-ratio-check') && l143.exported.includes('expiratory-limb-nebuliser-delivery-check') && l143.exported.includes('shoulder-internal-rotation-reserve-check'),
  JSON.stringify(l143).slice(0,700));

// loop144 osteopontin-albumin ratio + bias-flow nebuliser delivery + shoulder flexion reserve
const l144 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(x=>downloads.push(x));return orig(blob);};
  document.getElementById('ost144Run').click();
  const vis=document.getElementById('ost144Out').innerText;
  document.getElementById('ost144Val').value='9'; document.getElementById('ost144Alb').value='45'; document.getElementById('ost144Run').click();
  const visOk=document.getElementById('ost144Out').innerText;
  document.getElementById('ost144Alb').value='0'; document.getElementById('ost144Run').click();
  const visBad=document.getElementById('ost144Out').innerText;
  document.getElementById('bfn144Run').click();
  const jn=document.getElementById('bfn144Out').innerText;
  document.getElementById('bfn144Ret').value='90'; document.getElementById('bfn144Abs').value='70'; document.getElementById('bfn144Run').click();
  const jnOk=document.getElementById('bfn144Out').innerText;
  document.getElementById('bfn144Abs').value='101'; document.getElementById('bfn144Run').click();
  const jnBad=document.getElementById('bfn144Out').innerText;
  document.getElementById('sfl144Run').click();
  const fb=document.getElementById('sfl144Out').innerText;
  document.getElementById('sfl144Loss').value='0.25'; document.getElementById('sfl144Run').click();
  const fbOk=document.getElementById('sfl144Out').innerText;
  document.getElementById('sfl144Floor').value='40'; document.getElementById('sfl144Run').click();
  const fbBad=document.getElementById('sfl144Out').innerText;
  document.getElementById('ost144Val').value='32'; document.getElementById('ost144Alb').value='32'; document.getElementById('ost144Run').click();
  document.getElementById('bfn144Ret').value='60'; document.getElementById('bfn144Abs').value='30'; document.getElementById('bfn144Run').click();
  document.getElementById('sfl144Floor').value='15'; document.getElementById('sfl144Loss').value='0.83'; document.getElementById('sfl144Run').click();
  document.getElementById('ost144Export').click(); document.getElementById('bfn144Export').click(); document.getElementById('sfl144Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {vis,visOk,visBad,jn,jnOk,jnBad,fb,fbOk,fbBad,exported:downloads.join(' ')};
});
t('loop144 osteopontin-albumin ratio + bias-flow nebuliser delivery + shoulder flexion reserve',
  /gives scaled ratio 10\.0/.test(l144.vis) && /OSTEOPONTIN-ALBUMIN WARNING/.test(l144.vis) && /below the chosen threshold/.test(l144.visOk) && /albumin above 0/.test(l144.visBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l144.jn) && /dose needed 55\.6/.test(l144.jn) && /BIAS-FLOW-NEBULISER WARNING/.test(l144.jn) && /reach the needed level/.test(l144.jnOk) && /at most 100/.test(l144.jnBad) &&
  /about 30\.1 years/.test(l144.fb) && /RESERVE WARNING/.test(l144.fb) && /many decades/.test(l144.fbOk) && /threshold below the current value/.test(l144.fbBad) &&
  l144.exported.includes('osteopontin-albumin-ratio-check') && l144.exported.includes('bias-flow-nebuliser-delivery-check') && l144.exported.includes('shoulder-flexion-reserve-check'),
  JSON.stringify(l144).slice(0,700));

// loop145 matrix-gla-protein-albumin ratio + oxygen-driven nebuliser delivery + shoulder extension reserve
const l145 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(x=>downloads.push(x));return orig(blob);};
  document.getElementById('mgp145Run').click();
  const vis=document.getElementById('mgp145Out').innerText;
  document.getElementById('mgp145Val').value='9'; document.getElementById('mgp145Alb').value='45'; document.getElementById('mgp145Run').click();
  const visOk=document.getElementById('mgp145Out').innerText;
  document.getElementById('mgp145Alb').value='0'; document.getElementById('mgp145Run').click();
  const visBad=document.getElementById('mgp145Out').innerText;
  document.getElementById('odn145Run').click();
  const jn=document.getElementById('odn145Out').innerText;
  document.getElementById('odn145Ret').value='90'; document.getElementById('odn145Abs').value='70'; document.getElementById('odn145Run').click();
  const jnOk=document.getElementById('odn145Out').innerText;
  document.getElementById('odn145Abs').value='101'; document.getElementById('odn145Run').click();
  const jnBad=document.getElementById('odn145Out').innerText;
  document.getElementById('she145Run').click();
  const fb=document.getElementById('she145Out').innerText;
  document.getElementById('she145Loss').value='0.25'; document.getElementById('she145Run').click();
  const fbOk=document.getElementById('she145Out').innerText;
  document.getElementById('she145Floor').value='40'; document.getElementById('she145Run').click();
  const fbBad=document.getElementById('she145Out').innerText;
  document.getElementById('mgp145Val').value='32'; document.getElementById('mgp145Alb').value='32'; document.getElementById('mgp145Run').click();
  document.getElementById('odn145Ret').value='60'; document.getElementById('odn145Abs').value='30'; document.getElementById('odn145Run').click();
  document.getElementById('she145Floor').value='15'; document.getElementById('she145Loss').value='0.83'; document.getElementById('she145Run').click();
  document.getElementById('mgp145Export').click(); document.getElementById('odn145Export').click(); document.getElementById('she145Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {vis,visOk,visBad,jn,jnOk,jnBad,fb,fbOk,fbBad,exported:downloads.join(' ')};
});
t('loop145 matrix-gla-protein-albumin ratio + oxygen-driven nebuliser delivery + shoulder extension reserve',
  /gives scaled ratio 10\.0/.test(l145.vis) && /MATRIX-GLA-PROTEIN-ALBUMIN WARNING/.test(l145.vis) && /below the chosen threshold/.test(l145.visOk) && /albumin above 0/.test(l145.visBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l145.jn) && /dose needed 55\.6/.test(l145.jn) && /OXYGEN-DRIVEN-NEBULISER WARNING/.test(l145.jn) && /reach the needed level/.test(l145.jnOk) && /at most 100/.test(l145.jnBad) &&
  /about 30\.1 years/.test(l145.fb) && /RESERVE WARNING/.test(l145.fb) && /many decades/.test(l145.fbOk) && /threshold below the current value/.test(l145.fbBad) &&
  l145.exported.includes('matrix-gla-protein-albumin-ratio-check') && l145.exported.includes('oxygen-driven-nebuliser-delivery-check') && l145.exported.includes('shoulder-extension-reserve-check'),
  JSON.stringify(l145).slice(0,700));

// loop146 fetuin-a-albumin ratio + air-driven nebuliser delivery + shoulder abduction reserve
const l146 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(x=>downloads.push(x));return orig(blob);};
  document.getElementById('fet146Run').click();
  const vis=document.getElementById('fet146Out').innerText;
  document.getElementById('fet146Val').value='9'; document.getElementById('fet146Alb').value='45'; document.getElementById('fet146Run').click();
  const visOk=document.getElementById('fet146Out').innerText;
  document.getElementById('fet146Alb').value='0'; document.getElementById('fet146Run').click();
  const visBad=document.getElementById('fet146Out').innerText;
  document.getElementById('adn146Run').click();
  const jn=document.getElementById('adn146Out').innerText;
  document.getElementById('adn146Ret').value='90'; document.getElementById('adn146Abs').value='70'; document.getElementById('adn146Run').click();
  const jnOk=document.getElementById('adn146Out').innerText;
  document.getElementById('adn146Abs').value='101'; document.getElementById('adn146Run').click();
  const jnBad=document.getElementById('adn146Out').innerText;
  document.getElementById('sab146Run').click();
  const fb=document.getElementById('sab146Out').innerText;
  document.getElementById('sab146Loss').value='0.25'; document.getElementById('sab146Run').click();
  const fbOk=document.getElementById('sab146Out').innerText;
  document.getElementById('sab146Floor').value='40'; document.getElementById('sab146Run').click();
  const fbBad=document.getElementById('sab146Out').innerText;
  document.getElementById('fet146Val').value='32'; document.getElementById('fet146Alb').value='32'; document.getElementById('fet146Run').click();
  document.getElementById('adn146Ret').value='60'; document.getElementById('adn146Abs').value='30'; document.getElementById('adn146Run').click();
  document.getElementById('sab146Floor').value='15'; document.getElementById('sab146Loss').value='0.83'; document.getElementById('sab146Run').click();
  document.getElementById('fet146Export').click(); document.getElementById('adn146Export').click(); document.getElementById('sab146Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {vis,visOk,visBad,jn,jnOk,jnBad,fb,fbOk,fbBad,exported:downloads.join(' ')};
});
t('loop146 fetuin-a-albumin ratio + air-driven nebuliser delivery + shoulder abduction reserve',
  /gives scaled ratio 10\.0/.test(l146.vis) && /FETUIN-A-ALBUMIN WARNING/.test(l146.vis) && /below the chosen threshold/.test(l146.visOk) && /albumin above 0/.test(l146.visBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l146.jn) && /dose needed 55\.6/.test(l146.jn) && /AIR-DRIVEN-NEBULISER WARNING/.test(l146.jn) && /reach the needed level/.test(l146.jnOk) && /at most 100/.test(l146.jnBad) &&
  /about 30\.1 years/.test(l146.fb) && /RESERVE WARNING/.test(l146.fb) && /many decades/.test(l146.fbOk) && /threshold below the current value/.test(l146.fbBad) &&
  l146.exported.includes('fetuin-a-albumin-ratio-check') && l146.exported.includes('air-driven-nebuliser-delivery-check') && l146.exported.includes('shoulder-abduction-reserve-check'),
  JSON.stringify(l146).slice(0,700));


// loop147 pth-albumin ratio + portable nebuliser delivery + shoulder adduction reserve
const l147 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(x=>downloads.push(x));return orig(blob);};
  document.getElementById('pth147Run').click();
  const vis=document.getElementById('pth147Out').innerText;
  document.getElementById('pth147Val').value='9'; document.getElementById('pth147Alb').value='45'; document.getElementById('pth147Run').click();
  const visOk=document.getElementById('pth147Out').innerText;
  document.getElementById('pth147Alb').value='0'; document.getElementById('pth147Run').click();
  const visBad=document.getElementById('pth147Out').innerText;
  document.getElementById('ptn147Run').click();
  const jn=document.getElementById('ptn147Out').innerText;
  document.getElementById('ptn147Ret').value='90'; document.getElementById('ptn147Abs').value='70'; document.getElementById('ptn147Run').click();
  const jnOk=document.getElementById('ptn147Out').innerText;
  document.getElementById('ptn147Abs').value='101'; document.getElementById('ptn147Run').click();
  const jnBad=document.getElementById('ptn147Out').innerText;
  document.getElementById('sad147Run').click();
  const fb=document.getElementById('sad147Out').innerText;
  document.getElementById('sad147Loss').value='0.25'; document.getElementById('sad147Run').click();
  const fbOk=document.getElementById('sad147Out').innerText;
  document.getElementById('sad147Floor').value='40'; document.getElementById('sad147Run').click();
  const fbBad=document.getElementById('sad147Out').innerText;
  document.getElementById('pth147Val').value='32'; document.getElementById('pth147Alb').value='32'; document.getElementById('pth147Run').click();
  document.getElementById('ptn147Ret').value='60'; document.getElementById('ptn147Abs').value='30'; document.getElementById('ptn147Run').click();
  document.getElementById('sad147Floor').value='15'; document.getElementById('sad147Loss').value='0.83'; document.getElementById('sad147Run').click();
  document.getElementById('pth147Export').click(); document.getElementById('ptn147Export').click(); document.getElementById('sad147Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {vis,visOk,visBad,jn,jnOk,jnBad,fb,fbOk,fbBad,exported:downloads.join(' ')};
});
t('loop147 pth-albumin ratio + portable nebuliser delivery + shoulder adduction reserve',
  /gives scaled ratio 10\.0/.test(l147.vis) && /PTH-ALBUMIN WARNING/.test(l147.vis) && /below the chosen threshold/.test(l147.visOk) && /albumin above 0/.test(l147.visBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l147.jn) && /dose needed 55\.6/.test(l147.jn) && /PORTABLE-NEBULISER WARNING/.test(l147.jn) && /reach the needed level/.test(l147.jnOk) && /at most 100/.test(l147.jnBad) &&
  /about 30\.1 years/.test(l147.fb) && /RESERVE WARNING/.test(l147.fb) && /many decades/.test(l147.fbOk) && /threshold below the current value/.test(l147.fbBad) &&
  l147.exported.includes('pth-albumin-ratio-check') && l147.exported.includes('portable-nebuliser-delivery-check') && l147.exported.includes('shoulder-adduction-reserve-check'),
  JSON.stringify(l147).slice(0,700));

// loop148 calcitonin-albumin ratio + usb-powered nebuliser delivery + shoulder horizontal adduction reserve
const l148 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(x=>downloads.push(x));return orig(blob);};
  document.getElementById('cal148Run').click();
  const vis=document.getElementById('cal148Out').innerText;
  document.getElementById('cal148Val').value='9'; document.getElementById('cal148Alb').value='45'; document.getElementById('cal148Run').click();
  const visOk=document.getElementById('cal148Out').innerText;
  document.getElementById('cal148Alb').value='0'; document.getElementById('cal148Run').click();
  const visBad=document.getElementById('cal148Out').innerText;
  document.getElementById('usb148Run').click();
  const jn=document.getElementById('usb148Out').innerText;
  document.getElementById('usb148Ret').value='90'; document.getElementById('usb148Abs').value='70'; document.getElementById('usb148Run').click();
  const jnOk=document.getElementById('usb148Out').innerText;
  document.getElementById('usb148Abs').value='101'; document.getElementById('usb148Run').click();
  const jnBad=document.getElementById('usb148Out').innerText;
  document.getElementById('sha148Run').click();
  const fb=document.getElementById('sha148Out').innerText;
  document.getElementById('sha148Loss').value='0.25'; document.getElementById('sha148Run').click();
  const fbOk=document.getElementById('sha148Out').innerText;
  document.getElementById('sha148Floor').value='40'; document.getElementById('sha148Run').click();
  const fbBad=document.getElementById('sha148Out').innerText;
  document.getElementById('cal148Val').value='32'; document.getElementById('cal148Alb').value='32'; document.getElementById('cal148Run').click();
  document.getElementById('usb148Ret').value='60'; document.getElementById('usb148Abs').value='30'; document.getElementById('usb148Run').click();
  document.getElementById('sha148Floor').value='15'; document.getElementById('sha148Loss').value='0.83'; document.getElementById('sha148Run').click();
  document.getElementById('cal148Export').click(); document.getElementById('usb148Export').click(); document.getElementById('sha148Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {vis,visOk,visBad,jn,jnOk,jnBad,fb,fbOk,fbBad,exported:downloads.join(' ')};
});
t('loop148 calcitonin-albumin ratio + usb-powered nebuliser delivery + shoulder horizontal adduction reserve',
  /gives scaled ratio 10\.0/.test(l148.vis) && /CALCITONIN-ALBUMIN WARNING/.test(l148.vis) && /below the chosen threshold/.test(l148.visOk) && /albumin above 0/.test(l148.visBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l148.jn) && /dose needed 55\.6/.test(l148.jn) && /USB-POWERED-NEBULISER WARNING/.test(l148.jn) && /reach the needed level/.test(l148.jnOk) && /at most 100/.test(l148.jnBad) &&
  /about 30\.1 years/.test(l148.fb) && /RESERVE WARNING/.test(l148.fb) && /many decades/.test(l148.fbOk) && /threshold below the current value/.test(l148.fbBad) &&
  l148.exported.includes('calcitonin-albumin-ratio-check') && l148.exported.includes('usb-powered-nebuliser-delivery-check') && l148.exported.includes('shoulder-horizontal-adduction-reserve-check'),
  JSON.stringify(l148).slice(0,700));

// loop149 calcitriol-albumin ratio + battery-powered nebuliser delivery + shoulder horizontal abduction reserve
const l149 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(x=>downloads.push(x));return orig(blob);};
  document.getElementById('ctr149Run').click();
  const vis=document.getElementById('ctr149Out').innerText;
  document.getElementById('ctr149Val').value='9'; document.getElementById('ctr149Alb').value='45'; document.getElementById('ctr149Run').click();
  const visOk=document.getElementById('ctr149Out').innerText;
  document.getElementById('ctr149Alb').value='0'; document.getElementById('ctr149Run').click();
  const visBad=document.getElementById('ctr149Out').innerText;
  document.getElementById('bat149Run').click();
  const jn=document.getElementById('bat149Out').innerText;
  document.getElementById('bat149Ret').value='90'; document.getElementById('bat149Abs').value='70'; document.getElementById('bat149Run').click();
  const jnOk=document.getElementById('bat149Out').innerText;
  document.getElementById('bat149Abs').value='101'; document.getElementById('bat149Run').click();
  const jnBad=document.getElementById('bat149Out').innerText;
  document.getElementById('shb149Run').click();
  const fb=document.getElementById('shb149Out').innerText;
  document.getElementById('shb149Loss').value='0.25'; document.getElementById('shb149Run').click();
  const fbOk=document.getElementById('shb149Out').innerText;
  document.getElementById('shb149Floor').value='40'; document.getElementById('shb149Run').click();
  const fbBad=document.getElementById('shb149Out').innerText;
  document.getElementById('ctr149Val').value='32'; document.getElementById('ctr149Alb').value='32'; document.getElementById('ctr149Run').click();
  document.getElementById('bat149Ret').value='60'; document.getElementById('bat149Abs').value='30'; document.getElementById('bat149Run').click();
  document.getElementById('shb149Floor').value='15'; document.getElementById('shb149Loss').value='0.83'; document.getElementById('shb149Run').click();
  document.getElementById('ctr149Export').click(); document.getElementById('bat149Export').click(); document.getElementById('shb149Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {vis,visOk,visBad,jn,jnOk,jnBad,fb,fbOk,fbBad,exported:downloads.join(' ')};
});
t('loop149 calcitriol-albumin ratio + battery-powered nebuliser delivery + shoulder horizontal abduction reserve',
  /gives scaled ratio 10\.0/.test(l149.vis) && /CALCITRIOL-ALBUMIN WARNING/.test(l149.vis) && /below the chosen threshold/.test(l149.visOk) && /albumin above 0/.test(l149.visBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l149.jn) && /dose needed 55\.6/.test(l149.jn) && /BATTERY-POWERED-NEBULISER WARNING/.test(l149.jn) && /reach the needed level/.test(l149.jnOk) && /at most 100/.test(l149.jnBad) &&
  /about 30\.1 years/.test(l149.fb) && /RESERVE WARNING/.test(l149.fb) && /many decades/.test(l149.fbOk) && /threshold below the current value/.test(l149.fbBad) &&
  l149.exported.includes('calcitriol-albumin-ratio-check') && l149.exported.includes('battery-powered-nebuliser-delivery-check') && l149.exported.includes('shoulder-horizontal-abduction-reserve-check'),
  JSON.stringify(l149).slice(0,700));

// loop150 PTHrP-albumin ratio + mains-powered nebuliser delivery + elbow extension reserve
const l150 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(x=>downloads.push(x));return orig(blob);};
  document.getElementById('prp150Run').click();
  const vis=document.getElementById('prp150Out').innerText;
  document.getElementById('prp150Val').value='9'; document.getElementById('prp150Alb').value='45'; document.getElementById('prp150Run').click();
  const visOk=document.getElementById('prp150Out').innerText;
  document.getElementById('prp150Alb').value='0'; document.getElementById('prp150Run').click();
  const visBad=document.getElementById('prp150Out').innerText;
  document.getElementById('man150Run').click();
  const jn=document.getElementById('man150Out').innerText;
  document.getElementById('man150Ret').value='90'; document.getElementById('man150Abs').value='70'; document.getElementById('man150Run').click();
  const jnOk=document.getElementById('man150Out').innerText;
  document.getElementById('man150Abs').value='101'; document.getElementById('man150Run').click();
  const jnBad=document.getElementById('man150Out').innerText;
  document.getElementById('elx150Run').click();
  const fb=document.getElementById('elx150Out').innerText;
  document.getElementById('elx150Loss').value='0.25'; document.getElementById('elx150Run').click();
  const fbOk=document.getElementById('elx150Out').innerText;
  document.getElementById('elx150Floor').value='40'; document.getElementById('elx150Run').click();
  const fbBad=document.getElementById('elx150Out').innerText;
  document.getElementById('prp150Val').value='32'; document.getElementById('prp150Alb').value='32'; document.getElementById('prp150Run').click();
  document.getElementById('man150Ret').value='60'; document.getElementById('man150Abs').value='30'; document.getElementById('man150Run').click();
  document.getElementById('elx150Floor').value='15'; document.getElementById('elx150Loss').value='0.83'; document.getElementById('elx150Run').click();
  document.getElementById('prp150Export').click(); document.getElementById('man150Export').click(); document.getElementById('elx150Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {vis,visOk,visBad,jn,jnOk,jnBad,fb,fbOk,fbBad,exported:downloads.join(' ')};
});
t('loop150 PTHrP-albumin ratio + mains-powered nebuliser delivery + elbow extension reserve',
  /gives scaled ratio 10\.0/.test(l150.vis) && /PTHRP-ALBUMIN WARNING/.test(l150.vis) && /below the chosen threshold/.test(l150.visOk) && /albumin above 0/.test(l150.visBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l150.jn) && /dose needed 55\.6/.test(l150.jn) && /MAINS-POWERED-NEBULISER WARNING/.test(l150.jn) && /reach the needed level/.test(l150.jnOk) && /at most 100/.test(l150.jnBad) &&
  /about 30\.1 years/.test(l150.fb) && /RESERVE WARNING/.test(l150.fb) && /many decades/.test(l150.fbOk) && /threshold below the current value/.test(l150.fbBad) &&
  l150.exported.includes('pthrp-albumin-ratio-check') && l150.exported.includes('mains-powered-nebuliser-delivery-check') && l150.exported.includes('elbow-extension-reserve-check'),
  JSON.stringify(l150).slice(0,700));

// loop151 25-hydroxyvitamin D-albumin ratio + solar-powered nebuliser delivery + wrist extension reserve
const l151 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(x=>downloads.push(x));return orig(blob);};
  document.getElementById('vtd151Run').click();
  const vis=document.getElementById('vtd151Out').innerText;
  document.getElementById('vtd151Val').value='9'; document.getElementById('vtd151Alb').value='45'; document.getElementById('vtd151Run').click();
  const visOk=document.getElementById('vtd151Out').innerText;
  document.getElementById('vtd151Alb').value='0'; document.getElementById('vtd151Run').click();
  const visBad=document.getElementById('vtd151Out').innerText;
  document.getElementById('sol151Run').click();
  const jn=document.getElementById('sol151Out').innerText;
  document.getElementById('sol151Ret').value='90'; document.getElementById('sol151Abs').value='70'; document.getElementById('sol151Run').click();
  const jnOk=document.getElementById('sol151Out').innerText;
  document.getElementById('sol151Abs').value='101'; document.getElementById('sol151Run').click();
  const jnBad=document.getElementById('sol151Out').innerText;
  document.getElementById('wex151Run').click();
  const fb=document.getElementById('wex151Out').innerText;
  document.getElementById('wex151Loss').value='0.25'; document.getElementById('wex151Run').click();
  const fbOk=document.getElementById('wex151Out').innerText;
  document.getElementById('wex151Floor').value='40'; document.getElementById('wex151Run').click();
  const fbBad=document.getElementById('wex151Out').innerText;
  document.getElementById('vtd151Val').value='32'; document.getElementById('vtd151Alb').value='32'; document.getElementById('vtd151Run').click();
  document.getElementById('sol151Ret').value='60'; document.getElementById('sol151Abs').value='30'; document.getElementById('sol151Run').click();
  document.getElementById('wex151Floor').value='15'; document.getElementById('wex151Loss').value='0.83'; document.getElementById('wex151Run').click();
  document.getElementById('vtd151Export').click(); document.getElementById('sol151Export').click(); document.getElementById('wex151Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {vis,visOk,visBad,jn,jnOk,jnBad,fb,fbOk,fbBad,exported:downloads.join(' ')};
});
t('loop151 25-hydroxyvitamin D-albumin ratio + solar-powered nebuliser delivery + wrist extension reserve',
  /gives scaled ratio 10\.0/.test(l151.vis) && /25-HYDROXYVITAMIN-D-ALBUMIN WARNING/.test(l151.vis) && /below the chosen threshold/.test(l151.visOk) && /albumin above 0/.test(l151.visBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l151.jn) && /dose needed 55\.6/.test(l151.jn) && /SOLAR-POWERED-NEBULISER WARNING/.test(l151.jn) && /reach the needed level/.test(l151.jnOk) && /at most 100/.test(l151.jnBad) &&
  /about 30\.1 years/.test(l151.fb) && /RESERVE WARNING/.test(l151.fb) && /many decades/.test(l151.fbOk) && /threshold below the current value/.test(l151.fbBad) &&
  l151.exported.includes('25-hydroxyvitamin-d-albumin-ratio-check') && l151.exported.includes('solar-powered-nebuliser-delivery-check') && l151.exported.includes('wrist-extension-reserve-check'),
  JSON.stringify(l151).slice(0,700));

// loop152 24,25-dihydroxyvitamin D-albumin ratio + hand-crank nebuliser delivery + wrist radial deviation reserve
const l152 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(x=>downloads.push(x));return orig(blob);};
  document.getElementById('dhd152Run').click();
  const vis=document.getElementById('dhd152Out').innerText;
  document.getElementById('dhd152Val').value='9'; document.getElementById('dhd152Alb').value='45'; document.getElementById('dhd152Run').click();
  const visOk=document.getElementById('dhd152Out').innerText;
  document.getElementById('dhd152Alb').value='0'; document.getElementById('dhd152Run').click();
  const visBad=document.getElementById('dhd152Out').innerText;
  document.getElementById('crk152Run').click();
  const jn=document.getElementById('crk152Out').innerText;
  document.getElementById('crk152Ret').value='90'; document.getElementById('crk152Abs').value='70'; document.getElementById('crk152Run').click();
  const jnOk=document.getElementById('crk152Out').innerText;
  document.getElementById('crk152Abs').value='101'; document.getElementById('crk152Run').click();
  const jnBad=document.getElementById('crk152Out').innerText;
  document.getElementById('wrd152Run').click();
  const fb=document.getElementById('wrd152Out').innerText;
  document.getElementById('wrd152Loss').value='0.25'; document.getElementById('wrd152Run').click();
  const fbOk=document.getElementById('wrd152Out').innerText;
  document.getElementById('wrd152Floor').value='40'; document.getElementById('wrd152Run').click();
  const fbBad=document.getElementById('wrd152Out').innerText;
  document.getElementById('dhd152Val').value='32'; document.getElementById('dhd152Alb').value='32'; document.getElementById('dhd152Run').click();
  document.getElementById('crk152Ret').value='60'; document.getElementById('crk152Abs').value='30'; document.getElementById('crk152Run').click();
  document.getElementById('wrd152Floor').value='15'; document.getElementById('wrd152Loss').value='0.83'; document.getElementById('wrd152Run').click();
  document.getElementById('dhd152Export').click(); document.getElementById('crk152Export').click(); document.getElementById('wrd152Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {vis,visOk,visBad,jn,jnOk,jnBad,fb,fbOk,fbBad,exported:downloads.join(' ')};
});
t('loop152 24,25-dihydroxyvitamin D-albumin ratio + hand-crank nebuliser delivery + wrist radial deviation reserve',
  /gives scaled ratio 10\.0/.test(l152.vis) && /24-25-DIHYDROXYVITAMIN-D-ALBUMIN WARNING/.test(l152.vis) && /below the chosen threshold/.test(l152.visOk) && /albumin above 0/.test(l152.visBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l152.jn) && /dose needed 55\.6/.test(l152.jn) && /HAND-CRANK-NEBULISER WARNING/.test(l152.jn) && /reach the needed level/.test(l152.jnOk) && /at most 100/.test(l152.jnBad) &&
  /about 30\.1 years/.test(l152.fb) && /RESERVE WARNING/.test(l152.fb) && /many decades/.test(l152.fbOk) && /threshold below the current value/.test(l152.fbBad) &&
  l152.exported.includes('24-25-dihydroxyvitamin-d-albumin-ratio-check') && l152.exported.includes('hand-crank-nebuliser-delivery-check') && l152.exported.includes('wrist-radial-deviation-reserve-check'),
  JSON.stringify(l152).slice(0,700));

// loop153 vitamin D binding protein-albumin ratio + foot-pedal nebuliser delivery + wrist ulnar deviation reserve
const l153 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(x=>downloads.push(x));return orig(blob);};
  document.getElementById('vbp153Run').click();
  const vis=document.getElementById('vbp153Out').innerText;
  document.getElementById('vbp153Val').value='9'; document.getElementById('vbp153Alb').value='45'; document.getElementById('vbp153Run').click();
  const visOk=document.getElementById('vbp153Out').innerText;
  document.getElementById('vbp153Alb').value='0'; document.getElementById('vbp153Run').click();
  const visBad=document.getElementById('vbp153Out').innerText;
  document.getElementById('ped153Run').click();
  const jn=document.getElementById('ped153Out').innerText;
  document.getElementById('ped153Ret').value='90'; document.getElementById('ped153Abs').value='70'; document.getElementById('ped153Run').click();
  const jnOk=document.getElementById('ped153Out').innerText;
  document.getElementById('ped153Abs').value='101'; document.getElementById('ped153Run').click();
  const jnBad=document.getElementById('ped153Out').innerText;
  document.getElementById('wud153Run').click();
  const fb=document.getElementById('wud153Out').innerText;
  document.getElementById('wud153Loss').value='0.25'; document.getElementById('wud153Run').click();
  const fbOk=document.getElementById('wud153Out').innerText;
  document.getElementById('wud153Floor').value='40'; document.getElementById('wud153Run').click();
  const fbBad=document.getElementById('wud153Out').innerText;
  document.getElementById('vbp153Val').value='32'; document.getElementById('vbp153Alb').value='32'; document.getElementById('vbp153Run').click();
  document.getElementById('ped153Ret').value='60'; document.getElementById('ped153Abs').value='30'; document.getElementById('ped153Run').click();
  document.getElementById('wud153Floor').value='15'; document.getElementById('wud153Loss').value='0.83'; document.getElementById('wud153Run').click();
  document.getElementById('vbp153Export').click(); document.getElementById('ped153Export').click(); document.getElementById('wud153Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {vis,visOk,visBad,jn,jnOk,jnBad,fb,fbOk,fbBad,exported:downloads.join(' ')};
});
t('loop153 vitamin D binding protein-albumin ratio + foot-pedal nebuliser delivery + wrist ulnar deviation reserve',
  /gives scaled ratio 10\.0/.test(l153.vis) && /VITAMIN-D-BINDING-PROTEIN-ALBUMIN WARNING/.test(l153.vis) && /below the chosen threshold/.test(l153.visOk) && /albumin above 0/.test(l153.visBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l153.jn) && /dose needed 55\.6/.test(l153.jn) && /FOOT-PEDAL-NEBULISER WARNING/.test(l153.jn) && /reach the needed level/.test(l153.jnOk) && /at most 100/.test(l153.jnBad) &&
  /about 30\.1 years/.test(l153.fb) && /RESERVE WARNING/.test(l153.fb) && /many decades/.test(l153.fbOk) && /threshold below the current value/.test(l153.fbBad) &&
  l153.exported.includes('vitamin-d-binding-protein-albumin-ratio-check') && l153.exported.includes('foot-pedal-nebuliser-delivery-check') && l153.exported.includes('wrist-ulnar-deviation-reserve-check'),
  JSON.stringify(l153).slice(0,700));

// loop154 free 25-hydroxyvitamin D-albumin ratio + gravity-fed nebuliser delivery + finger extension reserve
const l154 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(x=>downloads.push(x));return orig(blob);};
  document.getElementById('fvd154Run').click();
  const vis=document.getElementById('fvd154Out').innerText;
  document.getElementById('fvd154Val').value='9'; document.getElementById('fvd154Alb').value='45'; document.getElementById('fvd154Run').click();
  const visOk=document.getElementById('fvd154Out').innerText;
  document.getElementById('fvd154Alb').value='0'; document.getElementById('fvd154Run').click();
  const visBad=document.getElementById('fvd154Out').innerText;
  document.getElementById('grv154Run').click();
  const jn=document.getElementById('grv154Out').innerText;
  document.getElementById('grv154Ret').value='90'; document.getElementById('grv154Abs').value='70'; document.getElementById('grv154Run').click();
  const jnOk=document.getElementById('grv154Out').innerText;
  document.getElementById('grv154Abs').value='101'; document.getElementById('grv154Run').click();
  const jnBad=document.getElementById('grv154Out').innerText;
  document.getElementById('fex154Run').click();
  const fb=document.getElementById('fex154Out').innerText;
  document.getElementById('fex154Loss').value='0.25'; document.getElementById('fex154Run').click();
  const fbOk=document.getElementById('fex154Out').innerText;
  document.getElementById('fex154Floor').value='40'; document.getElementById('fex154Run').click();
  const fbBad=document.getElementById('fex154Out').innerText;
  document.getElementById('fvd154Val').value='32'; document.getElementById('fvd154Alb').value='32'; document.getElementById('fvd154Run').click();
  document.getElementById('grv154Ret').value='60'; document.getElementById('grv154Abs').value='30'; document.getElementById('grv154Run').click();
  document.getElementById('fex154Floor').value='15'; document.getElementById('fex154Loss').value='0.83'; document.getElementById('fex154Run').click();
  document.getElementById('fvd154Export').click(); document.getElementById('grv154Export').click(); document.getElementById('fex154Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {vis,visOk,visBad,jn,jnOk,jnBad,fb,fbOk,fbBad,exported:downloads.join(' ')};
});
t('loop154 free 25-hydroxyvitamin D-albumin ratio + gravity-fed nebuliser delivery + finger extension reserve',
  /gives scaled ratio 10\.0/.test(l154.vis) && /FREE-25-HYDROXYVITAMIN-D-ALBUMIN WARNING/.test(l154.vis) && /below the chosen threshold/.test(l154.visOk) && /albumin above 0/.test(l154.visBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l154.jn) && /dose needed 55\.6/.test(l154.jn) && /GRAVITY-FED-NEBULISER WARNING/.test(l154.jn) && /reach the needed level/.test(l154.jnOk) && /at most 100/.test(l154.jnBad) &&
  /about 30\.1 years/.test(l154.fb) && /RESERVE WARNING/.test(l154.fb) && /many decades/.test(l154.fbOk) && /threshold below the current value/.test(l154.fbBad) &&
  l154.exported.includes('free-25-hydroxyvitamin-d-albumin-ratio-check') && l154.exported.includes('gravity-fed-nebuliser-delivery-check') && l154.exported.includes('finger-extension-reserve-check'),
  JSON.stringify(l154).slice(0,700));

// loop155 bioavailable 25-hydroxyvitamin D-albumin ratio + venturi nebuliser delivery + finger abduction reserve
const l155 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(x=>downloads.push(x));return orig(blob);};
  document.getElementById('bvd155Run').click();
  const vis=document.getElementById('bvd155Out').innerText;
  document.getElementById('bvd155Val').value='9'; document.getElementById('bvd155Alb').value='45'; document.getElementById('bvd155Run').click();
  const visOk=document.getElementById('bvd155Out').innerText;
  document.getElementById('bvd155Alb').value='0'; document.getElementById('bvd155Run').click();
  const visBad=document.getElementById('bvd155Out').innerText;
  document.getElementById('ven155Run').click();
  const jn=document.getElementById('ven155Out').innerText;
  document.getElementById('ven155Ret').value='90'; document.getElementById('ven155Abs').value='70'; document.getElementById('ven155Run').click();
  const jnOk=document.getElementById('ven155Out').innerText;
  document.getElementById('ven155Abs').value='101'; document.getElementById('ven155Run').click();
  const jnBad=document.getElementById('ven155Out').innerText;
  document.getElementById('fab155Run').click();
  const fb=document.getElementById('fab155Out').innerText;
  document.getElementById('fab155Loss').value='0.25'; document.getElementById('fab155Run').click();
  const fbOk=document.getElementById('fab155Out').innerText;
  document.getElementById('fab155Floor').value='40'; document.getElementById('fab155Run').click();
  const fbBad=document.getElementById('fab155Out').innerText;
  document.getElementById('bvd155Val').value='32'; document.getElementById('bvd155Alb').value='32'; document.getElementById('bvd155Run').click();
  document.getElementById('ven155Ret').value='60'; document.getElementById('ven155Abs').value='30'; document.getElementById('ven155Run').click();
  document.getElementById('fab155Floor').value='15'; document.getElementById('fab155Loss').value='0.83'; document.getElementById('fab155Run').click();
  document.getElementById('bvd155Export').click(); document.getElementById('ven155Export').click(); document.getElementById('fab155Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {vis,visOk,visBad,jn,jnOk,jnBad,fb,fbOk,fbBad,exported:downloads.join(' ')};
});
t('loop155 bioavailable 25-hydroxyvitamin D-albumin ratio + venturi nebuliser delivery + finger abduction reserve',
  /gives scaled ratio 10\.0/.test(l155.vis) && /BIOAVAILABLE-25-HYDROXYVITAMIN-D-ALBUMIN WARNING/.test(l155.vis) && /below the chosen threshold/.test(l155.visOk) && /albumin above 0/.test(l155.visBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l155.jn) && /dose needed 55\.6/.test(l155.jn) && /VENTURI-NEBULISER WARNING/.test(l155.jn) && /reach the needed level/.test(l155.jnOk) && /at most 100/.test(l155.jnBad) &&
  /about 30\.1 years/.test(l155.fb) && /RESERVE WARNING/.test(l155.fb) && /many decades/.test(l155.fbOk) && /threshold below the current value/.test(l155.fbBad) &&
  l155.exported.includes('bioavailable-25-hydroxyvitamin-d-albumin-ratio-check') && l155.exported.includes('venturi-nebuliser-delivery-check') && l155.exported.includes('finger-abduction-reserve-check'),
  JSON.stringify(l155).slice(0,700));

// loop156 25-hydroxyvitamin D3-albumin ratio + electrostatic nebuliser delivery + finger adduction reserve
const l156 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(x=>downloads.push(x));return orig(blob);};
  document.getElementById('d3a156Run').click();
  const vis=document.getElementById('d3a156Out').innerText;
  document.getElementById('d3a156Val').value='9'; document.getElementById('d3a156Alb').value='45'; document.getElementById('d3a156Run').click();
  const visOk=document.getElementById('d3a156Out').innerText;
  document.getElementById('d3a156Alb').value='0'; document.getElementById('d3a156Run').click();
  const visBad=document.getElementById('d3a156Out').innerText;
  document.getElementById('esn156Run').click();
  const jn=document.getElementById('esn156Out').innerText;
  document.getElementById('esn156Ret').value='90'; document.getElementById('esn156Abs').value='70'; document.getElementById('esn156Run').click();
  const jnOk=document.getElementById('esn156Out').innerText;
  document.getElementById('esn156Abs').value='101'; document.getElementById('esn156Run').click();
  const jnBad=document.getElementById('esn156Out').innerText;
  document.getElementById('fad156Run').click();
  const fb=document.getElementById('fad156Out').innerText;
  document.getElementById('fad156Loss').value='0.25'; document.getElementById('fad156Run').click();
  const fbOk=document.getElementById('fad156Out').innerText;
  document.getElementById('fad156Floor').value='40'; document.getElementById('fad156Run').click();
  const fbBad=document.getElementById('fad156Out').innerText;
  document.getElementById('d3a156Val').value='32'; document.getElementById('d3a156Alb').value='32'; document.getElementById('d3a156Run').click();
  document.getElementById('esn156Ret').value='60'; document.getElementById('esn156Abs').value='30'; document.getElementById('esn156Run').click();
  document.getElementById('fad156Floor').value='15'; document.getElementById('fad156Loss').value='0.83'; document.getElementById('fad156Run').click();
  document.getElementById('d3a156Export').click(); document.getElementById('esn156Export').click(); document.getElementById('fad156Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {vis,visOk,visBad,jn,jnOk,jnBad,fb,fbOk,fbBad,exported:downloads.join(' ')};
});
t('loop156 25-hydroxyvitamin D3-albumin ratio + electrostatic nebuliser delivery + finger adduction reserve',
  /gives scaled ratio 10\.0/.test(l156.vis) && /25-HYDROXYVITAMIN-D3-ALBUMIN WARNING/.test(l156.vis) && /below the chosen threshold/.test(l156.visOk) && /albumin above 0/.test(l156.visBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l156.jn) && /dose needed 55\.6/.test(l156.jn) && /ELECTROSTATIC-NEBULISER WARNING/.test(l156.jn) && /reach the needed level/.test(l156.jnOk) && /at most 100/.test(l156.jnBad) &&
  /about 30\.1 years/.test(l156.fb) && /RESERVE WARNING/.test(l156.fb) && /many decades/.test(l156.fbOk) && /threshold below the current value/.test(l156.fbBad) &&
  l156.exported.includes('25-hydroxyvitamin-d3-albumin-ratio-check') && l156.exported.includes('electrostatic-nebuliser-delivery-check') && l156.exported.includes('finger-adduction-reserve-check'),
  JSON.stringify(l156).slice(0,700));


// loop157 25-hydroxyvitamin D2-albumin ratio + acoustic nebuliser delivery + thumb flexion reserve
const l157 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(x=>downloads.push(x));return orig(blob);};
  document.getElementById('d2a157Run').click();
  const vis=document.getElementById('d2a157Out').innerText;
  document.getElementById('d2a157Val').value='9'; document.getElementById('d2a157Alb').value='45'; document.getElementById('d2a157Run').click();
  const visOk=document.getElementById('d2a157Out').innerText;
  document.getElementById('d2a157Alb').value='0'; document.getElementById('d2a157Run').click();
  const visBad=document.getElementById('d2a157Out').innerText;
  document.getElementById('acn157Run').click();
  const jn=document.getElementById('acn157Out').innerText;
  document.getElementById('acn157Ret').value='90'; document.getElementById('acn157Abs').value='70'; document.getElementById('acn157Run').click();
  const jnOk=document.getElementById('acn157Out').innerText;
  document.getElementById('acn157Abs').value='101'; document.getElementById('acn157Run').click();
  const jnBad=document.getElementById('acn157Out').innerText;
  document.getElementById('tfl157Run').click();
  const fb=document.getElementById('tfl157Out').innerText;
  document.getElementById('tfl157Loss').value='0.25'; document.getElementById('tfl157Run').click();
  const fbOk=document.getElementById('tfl157Out').innerText;
  document.getElementById('tfl157Floor').value='40'; document.getElementById('tfl157Run').click();
  const fbBad=document.getElementById('tfl157Out').innerText;
  document.getElementById('d2a157Val').value='32'; document.getElementById('d2a157Alb').value='32'; document.getElementById('d2a157Run').click();
  document.getElementById('acn157Ret').value='60'; document.getElementById('acn157Abs').value='30'; document.getElementById('acn157Run').click();
  document.getElementById('tfl157Floor').value='15'; document.getElementById('tfl157Loss').value='0.83'; document.getElementById('tfl157Run').click();
  document.getElementById('d2a157Export').click(); document.getElementById('acn157Export').click(); document.getElementById('tfl157Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {vis,visOk,visBad,jn,jnOk,jnBad,fb,fbOk,fbBad,exported:downloads.join(' ')};
});
t('loop157 25-hydroxyvitamin D2-albumin ratio + acoustic nebuliser delivery + thumb flexion reserve',
  /gives scaled ratio 10\.0/.test(l157.vis) && /25-HYDROXYVITAMIN-D2-ALBUMIN WARNING/.test(l157.vis) && /below the chosen threshold/.test(l157.visOk) && /albumin above 0/.test(l157.visBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l157.jn) && /dose needed 55\.6/.test(l157.jn) && /ACOUSTIC-NEBULISER WARNING/.test(l157.jn) && /reach the needed level/.test(l157.jnOk) && /at most 100/.test(l157.jnBad) &&
  /about 30\.1 years/.test(l157.fb) && /RESERVE WARNING/.test(l157.fb) && /many decades/.test(l157.fbOk) && /threshold below the current value/.test(l157.fbBad) &&
  l157.exported.includes('25-hydroxyvitamin-d2-albumin-ratio-check') && l157.exported.includes('acoustic-nebuliser-delivery-check') && l157.exported.includes('thumb-flexion-reserve-check'),
  JSON.stringify(l157).slice(0,700));


// loop158 3-epi-25-hydroxyvitamin D3-albumin ratio + capillary-action nebuliser delivery + thumb extension reserve
const l158 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(x=>downloads.push(x));return orig(blob);};
  document.getElementById('epi158Run').click();
  const vis=document.getElementById('epi158Out').innerText;
  document.getElementById('epi158Val').value='9'; document.getElementById('epi158Alb').value='45'; document.getElementById('epi158Run').click();
  const visOk=document.getElementById('epi158Out').innerText;
  document.getElementById('epi158Alb').value='0'; document.getElementById('epi158Run').click();
  const visBad=document.getElementById('epi158Out').innerText;
  document.getElementById('cap158Run').click();
  const jn=document.getElementById('cap158Out').innerText;
  document.getElementById('cap158Ret').value='90'; document.getElementById('cap158Abs').value='70'; document.getElementById('cap158Run').click();
  const jnOk=document.getElementById('cap158Out').innerText;
  document.getElementById('cap158Abs').value='101'; document.getElementById('cap158Run').click();
  const jnBad=document.getElementById('cap158Out').innerText;
  document.getElementById('tex158Run').click();
  const fb=document.getElementById('tex158Out').innerText;
  document.getElementById('tex158Loss').value='0.25'; document.getElementById('tex158Run').click();
  const fbOk=document.getElementById('tex158Out').innerText;
  document.getElementById('tex158Floor').value='40'; document.getElementById('tex158Run').click();
  const fbBad=document.getElementById('tex158Out').innerText;
  document.getElementById('epi158Val').value='32'; document.getElementById('epi158Alb').value='32'; document.getElementById('epi158Run').click();
  document.getElementById('cap158Ret').value='60'; document.getElementById('cap158Abs').value='30'; document.getElementById('cap158Run').click();
  document.getElementById('tex158Floor').value='15'; document.getElementById('tex158Loss').value='0.83'; document.getElementById('tex158Run').click();
  document.getElementById('epi158Export').click(); document.getElementById('cap158Export').click(); document.getElementById('tex158Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {vis,visOk,visBad,jn,jnOk,jnBad,fb,fbOk,fbBad,exported:downloads.join(' ')};
});
t('loop158 3-epi-25-hydroxyvitamin D3-albumin ratio + capillary-action nebuliser delivery + thumb extension reserve',
  /gives scaled ratio 10\.0/.test(l158.vis) && /3-EPI-25-HYDROXYVITAMIN-D3-ALBUMIN WARNING/.test(l158.vis) && /below the chosen threshold/.test(l158.visOk) && /albumin above 0/.test(l158.visBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l158.jn) && /dose needed 55\.6/.test(l158.jn) && /CAPILLARY-ACTION-NEBULISER WARNING/.test(l158.jn) && /reach the needed level/.test(l158.jnOk) && /at most 100/.test(l158.jnBad) &&
  /about 30\.1 years/.test(l158.fb) && /RESERVE WARNING/.test(l158.fb) && /many decades/.test(l158.fbOk) && /threshold below the current value/.test(l158.fbBad) &&
  l158.exported.includes('3-epi-25-hydroxyvitamin-d3-albumin-ratio-check') && l158.exported.includes('capillary-action-nebuliser-delivery-check') && l158.exported.includes('thumb-extension-reserve-check'),
  JSON.stringify(l158).slice(0,700));


// loop159 25-hydroxyvitamin D3 sulfate-albumin ratio + spinning-disk nebuliser delivery + thumb abduction reserve
const l159 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(x=>downloads.push(x));return orig(blob);};
  document.getElementById('sul159Run').click();
  const vis=document.getElementById('sul159Out').innerText;
  document.getElementById('sul159Val').value='9'; document.getElementById('sul159Alb').value='45'; document.getElementById('sul159Run').click();
  const visOk=document.getElementById('sul159Out').innerText;
  document.getElementById('sul159Alb').value='0'; document.getElementById('sul159Run').click();
  const visBad=document.getElementById('sul159Out').innerText;
  document.getElementById('spd159Run').click();
  const jn=document.getElementById('spd159Out').innerText;
  document.getElementById('spd159Ret').value='90'; document.getElementById('spd159Abs').value='70'; document.getElementById('spd159Run').click();
  const jnOk=document.getElementById('spd159Out').innerText;
  document.getElementById('spd159Abs').value='101'; document.getElementById('spd159Run').click();
  const jnBad=document.getElementById('spd159Out').innerText;
  document.getElementById('tab159Run').click();
  const fb=document.getElementById('tab159Out').innerText;
  document.getElementById('tab159Loss').value='0.25'; document.getElementById('tab159Run').click();
  const fbOk=document.getElementById('tab159Out').innerText;
  document.getElementById('tab159Floor').value='40'; document.getElementById('tab159Run').click();
  const fbBad=document.getElementById('tab159Out').innerText;
  document.getElementById('sul159Val').value='32'; document.getElementById('sul159Alb').value='32'; document.getElementById('sul159Run').click();
  document.getElementById('spd159Ret').value='60'; document.getElementById('spd159Abs').value='30'; document.getElementById('spd159Run').click();
  document.getElementById('tab159Floor').value='15'; document.getElementById('tab159Loss').value='0.83'; document.getElementById('tab159Run').click();
  document.getElementById('sul159Export').click(); document.getElementById('spd159Export').click(); document.getElementById('tab159Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {vis,visOk,visBad,jn,jnOk,jnBad,fb,fbOk,fbBad,exported:downloads.join(' ')};
});
t('loop159 25-hydroxyvitamin D3 sulfate-albumin ratio + spinning-disk nebuliser delivery + thumb abduction reserve',
  /gives scaled ratio 10\.0/.test(l159.vis) && /25-HYDROXYVITAMIN-D3-SULFATE-ALBUMIN WARNING/.test(l159.vis) && /below the chosen threshold/.test(l159.visOk) && /albumin above 0/.test(l159.visBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l159.jn) && /dose needed 55\.6/.test(l159.jn) && /SPINNING-DISK-NEBULISER WARNING/.test(l159.jn) && /reach the needed level/.test(l159.jnOk) && /at most 100/.test(l159.jnBad) &&
  /about 30\.1 years/.test(l159.fb) && /RESERVE WARNING/.test(l159.fb) && /many decades/.test(l159.fbOk) && /threshold below the current value/.test(l159.fbBad) &&
  l159.exported.includes('25-hydroxyvitamin-d3-sulfate-albumin-ratio-check') && l159.exported.includes('spinning-disk-nebuliser-delivery-check') && l159.exported.includes('thumb-abduction-reserve-check'),
  JSON.stringify(l159).slice(0,700));


// loop160 cholecalciferol-albumin ratio + thermal inkjet nebuliser delivery + thumb adduction reserve
const l160 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(x=>downloads.push(x));return orig(blob);};
  document.getElementById('cho160Run').click();
  const vis=document.getElementById('cho160Out').innerText;
  document.getElementById('cho160Val').value='9'; document.getElementById('cho160Alb').value='45'; document.getElementById('cho160Run').click();
  const visOk=document.getElementById('cho160Out').innerText;
  document.getElementById('cho160Alb').value='0'; document.getElementById('cho160Run').click();
  const visBad=document.getElementById('cho160Out').innerText;
  document.getElementById('tij160Run').click();
  const jn=document.getElementById('tij160Out').innerText;
  document.getElementById('tij160Ret').value='90'; document.getElementById('tij160Abs').value='70'; document.getElementById('tij160Run').click();
  const jnOk=document.getElementById('tij160Out').innerText;
  document.getElementById('tij160Abs').value='101'; document.getElementById('tij160Run').click();
  const jnBad=document.getElementById('tij160Out').innerText;
  document.getElementById('tad160Run').click();
  const fb=document.getElementById('tad160Out').innerText;
  document.getElementById('tad160Loss').value='0.25'; document.getElementById('tad160Run').click();
  const fbOk=document.getElementById('tad160Out').innerText;
  document.getElementById('tad160Floor').value='40'; document.getElementById('tad160Run').click();
  const fbBad=document.getElementById('tad160Out').innerText;
  document.getElementById('cho160Val').value='32'; document.getElementById('cho160Alb').value='32'; document.getElementById('cho160Run').click();
  document.getElementById('tij160Ret').value='60'; document.getElementById('tij160Abs').value='30'; document.getElementById('tij160Run').click();
  document.getElementById('tad160Floor').value='15'; document.getElementById('tad160Loss').value='0.83'; document.getElementById('tad160Run').click();
  document.getElementById('cho160Export').click(); document.getElementById('tij160Export').click(); document.getElementById('tad160Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {vis,visOk,visBad,jn,jnOk,jnBad,fb,fbOk,fbBad,exported:downloads.join(' ')};
});
t('loop160 cholecalciferol-albumin ratio + thermal inkjet nebuliser delivery + thumb adduction reserve',
  /gives scaled ratio 10\.0/.test(l160.vis) && /CHOLECALCIFEROL-ALBUMIN WARNING/.test(l160.vis) && /below the chosen threshold/.test(l160.visOk) && /albumin above 0/.test(l160.visBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l160.jn) && /dose needed 55\.6/.test(l160.jn) && /THERMAL-INKJET-NEBULISER WARNING/.test(l160.jn) && /reach the needed level/.test(l160.jnOk) && /at most 100/.test(l160.jnBad) &&
  /about 30\.1 years/.test(l160.fb) && /RESERVE WARNING/.test(l160.fb) && /many decades/.test(l160.fbOk) && /threshold below the current value/.test(l160.fbBad) &&
  l160.exported.includes('cholecalciferol-albumin-ratio-check') && l160.exported.includes('thermal-inkjet-nebuliser-delivery-check') && l160.exported.includes('thumb-adduction-reserve-check'),
  JSON.stringify(l160).slice(0,700));



// loop161 ergocalciferol-albumin ratio + piezoelectric inkjet nebuliser delivery + thumb circumduction reserve
const l161 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(x=>downloads.push(x));return orig(blob);};
  document.getElementById('erg161Run').click();
  const vis=document.getElementById('erg161Out').innerText;
  document.getElementById('erg161Val').value='9'; document.getElementById('erg161Alb').value='45'; document.getElementById('erg161Run').click();
  const visOk=document.getElementById('erg161Out').innerText;
  document.getElementById('erg161Alb').value='0'; document.getElementById('erg161Run').click();
  const visBad=document.getElementById('erg161Out').innerText;
  document.getElementById('pij161Run').click();
  const jn=document.getElementById('pij161Out').innerText;
  document.getElementById('pij161Ret').value='90'; document.getElementById('pij161Abs').value='70'; document.getElementById('pij161Run').click();
  const jnOk=document.getElementById('pij161Out').innerText;
  document.getElementById('pij161Abs').value='101'; document.getElementById('pij161Run').click();
  const jnBad=document.getElementById('pij161Out').innerText;
  document.getElementById('tci161Run').click();
  const fb=document.getElementById('tci161Out').innerText;
  document.getElementById('tci161Loss').value='0.25'; document.getElementById('tci161Run').click();
  const fbOk=document.getElementById('tci161Out').innerText;
  document.getElementById('tci161Floor').value='40'; document.getElementById('tci161Run').click();
  const fbBad=document.getElementById('tci161Out').innerText;
  document.getElementById('erg161Val').value='32'; document.getElementById('erg161Alb').value='32'; document.getElementById('erg161Run').click();
  document.getElementById('pij161Ret').value='60'; document.getElementById('pij161Abs').value='30'; document.getElementById('pij161Run').click();
  document.getElementById('tci161Floor').value='15'; document.getElementById('tci161Loss').value='0.83'; document.getElementById('tci161Run').click();
  document.getElementById('erg161Export').click(); document.getElementById('pij161Export').click(); document.getElementById('tci161Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {vis,visOk,visBad,jn,jnOk,jnBad,fb,fbOk,fbBad,exported:downloads.join(' ')};
});
t('loop161 ergocalciferol-albumin ratio + piezoelectric inkjet nebuliser delivery + thumb circumduction reserve',
  /gives scaled ratio 10\.0/.test(l161.vis) && /ERGOCALCIFEROL-ALBUMIN WARNING/.test(l161.vis) && /below the chosen threshold/.test(l161.visOk) && /albumin above 0/.test(l161.visBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l161.jn) && /dose needed 55\.6/.test(l161.jn) && /PIEZOELECTRIC-INKJET-NEBULISER WARNING/.test(l161.jn) && /reach the needed level/.test(l161.jnOk) && /at most 100/.test(l161.jnBad) &&
  /about 30\.1 years/.test(l161.fb) && /RESERVE WARNING/.test(l161.fb) && /many decades/.test(l161.fbOk) && /threshold below the current value/.test(l161.fbBad) &&
  l161.exported.includes('ergocalciferol-albumin-ratio-check') && l161.exported.includes('piezoelectric-inkjet-nebuliser-delivery-check') && l161.exported.includes('thumb-circumduction-reserve-check'),
  JSON.stringify(l161).slice(0,700));


// loop162 previtamin D3-albumin ratio + surface-acoustic-wave nebuliser delivery + wrist circumduction reserve
const l162 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(x=>downloads.push(x));return orig(blob);};
  document.getElementById('pvd162Run').click();
  const vis=document.getElementById('pvd162Out').innerText;
  document.getElementById('pvd162Val').value='9'; document.getElementById('pvd162Alb').value='45'; document.getElementById('pvd162Run').click();
  const visOk=document.getElementById('pvd162Out').innerText;
  document.getElementById('pvd162Alb').value='0'; document.getElementById('pvd162Run').click();
  const visBad=document.getElementById('pvd162Out').innerText;
  document.getElementById('saw162Run').click();
  const jn=document.getElementById('saw162Out').innerText;
  document.getElementById('saw162Ret').value='90'; document.getElementById('saw162Abs').value='70'; document.getElementById('saw162Run').click();
  const jnOk=document.getElementById('saw162Out').innerText;
  document.getElementById('saw162Abs').value='101'; document.getElementById('saw162Run').click();
  const jnBad=document.getElementById('saw162Out').innerText;
  document.getElementById('wci162Run').click();
  const fb=document.getElementById('wci162Out').innerText;
  document.getElementById('wci162Loss').value='0.25'; document.getElementById('wci162Run').click();
  const fbOk=document.getElementById('wci162Out').innerText;
  document.getElementById('wci162Floor').value='40'; document.getElementById('wci162Run').click();
  const fbBad=document.getElementById('wci162Out').innerText;
  document.getElementById('pvd162Val').value='32'; document.getElementById('pvd162Alb').value='32'; document.getElementById('pvd162Run').click();
  document.getElementById('saw162Ret').value='60'; document.getElementById('saw162Abs').value='30'; document.getElementById('saw162Run').click();
  document.getElementById('wci162Floor').value='15'; document.getElementById('wci162Loss').value='0.83'; document.getElementById('wci162Run').click();
  document.getElementById('pvd162Export').click(); document.getElementById('saw162Export').click(); document.getElementById('wci162Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {vis,visOk,visBad,jn,jnOk,jnBad,fb,fbOk,fbBad,exported:downloads.join(' ')};
});
t('loop162 previtamin D3-albumin ratio + surface-acoustic-wave nebuliser delivery + wrist circumduction reserve',
  /gives scaled ratio 10\.0/.test(l162.vis) && /PREVITAMIN-D3-ALBUMIN WARNING/.test(l162.vis) && /below the chosen threshold/.test(l162.visOk) && /albumin above 0/.test(l162.visBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l162.jn) && /dose needed 55\.6/.test(l162.jn) && /SURFACE-ACOUSTIC-WAVE-NEBULISER WARNING/.test(l162.jn) && /reach the needed level/.test(l162.jnOk) && /at most 100/.test(l162.jnBad) &&
  /about 30\.1 years/.test(l162.fb) && /RESERVE WARNING/.test(l162.fb) && /many decades/.test(l162.fbOk) && /threshold below the current value/.test(l162.fbBad) &&
  l162.exported.includes('previtamin-d3-albumin-ratio-check') && l162.exported.includes('surface-acoustic-wave-nebuliser-delivery-check') && l162.exported.includes('wrist-circumduction-reserve-check'),
  JSON.stringify(l162).slice(0,700));


// loop163 lumisterol-albumin ratio + standing-wave nebuliser delivery + finger circumduction reserve
const l163 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(x=>downloads.push(x));return orig(blob);};
  document.getElementById('lum163Run').click();
  const vis=document.getElementById('lum163Out').innerText;
  document.getElementById('lum163Val').value='9'; document.getElementById('lum163Alb').value='45'; document.getElementById('lum163Run').click();
  const visOk=document.getElementById('lum163Out').innerText;
  document.getElementById('lum163Alb').value='0'; document.getElementById('lum163Run').click();
  const visBad=document.getElementById('lum163Out').innerText;
  document.getElementById('swn163Run').click();
  const jn=document.getElementById('swn163Out').innerText;
  document.getElementById('swn163Ret').value='90'; document.getElementById('swn163Abs').value='70'; document.getElementById('swn163Run').click();
  const jnOk=document.getElementById('swn163Out').innerText;
  document.getElementById('swn163Abs').value='101'; document.getElementById('swn163Run').click();
  const jnBad=document.getElementById('swn163Out').innerText;
  document.getElementById('fci163Run').click();
  const fb=document.getElementById('fci163Out').innerText;
  document.getElementById('fci163Loss').value='0.25'; document.getElementById('fci163Run').click();
  const fbOk=document.getElementById('fci163Out').innerText;
  document.getElementById('fci163Floor').value='40'; document.getElementById('fci163Run').click();
  const fbBad=document.getElementById('fci163Out').innerText;
  document.getElementById('lum163Val').value='32'; document.getElementById('lum163Alb').value='32'; document.getElementById('lum163Run').click();
  document.getElementById('swn163Ret').value='60'; document.getElementById('swn163Abs').value='30'; document.getElementById('swn163Run').click();
  document.getElementById('fci163Floor').value='15'; document.getElementById('fci163Loss').value='0.83'; document.getElementById('fci163Run').click();
  document.getElementById('lum163Export').click(); document.getElementById('swn163Export').click(); document.getElementById('fci163Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {vis,visOk,visBad,jn,jnOk,jnBad,fb,fbOk,fbBad,exported:downloads.join(' ')};
});
t('loop163 lumisterol-albumin ratio + standing-wave nebuliser delivery + finger circumduction reserve',
  /gives scaled ratio 10\.0/.test(l163.vis) && /LUMISTEROL-ALBUMIN WARNING/.test(l163.vis) && /below the chosen threshold/.test(l163.visOk) && /albumin above 0/.test(l163.visBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l163.jn) && /dose needed 55\.6/.test(l163.jn) && /STANDING-WAVE-NEBULISER WARNING/.test(l163.jn) && /reach the needed level/.test(l163.jnOk) && /at most 100/.test(l163.jnBad) &&
  /about 30\.1 years/.test(l163.fb) && /RESERVE WARNING/.test(l163.fb) && /many decades/.test(l163.fbOk) && /threshold below the current value/.test(l163.fbBad) &&
  l163.exported.includes('lumisterol-albumin-ratio-check') && l163.exported.includes('standing-wave-nebuliser-delivery-check') && l163.exported.includes('finger-circumduction-reserve-check'),
  JSON.stringify(l163).slice(0,700));



// loop164 tachysterol-albumin ratio + levitated-droplet nebuliser delivery + shoulder circumduction reserve
const l164 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(x=>downloads.push(x));return orig(blob);};
  document.getElementById('tac164Run').click();
  const vis=document.getElementById('tac164Out').innerText;
  document.getElementById('tac164Val').value='9'; document.getElementById('tac164Alb').value='45'; document.getElementById('tac164Run').click();
  const visOk=document.getElementById('tac164Out').innerText;
  document.getElementById('tac164Alb').value='0'; document.getElementById('tac164Run').click();
  const visBad=document.getElementById('tac164Out').innerText;
  document.getElementById('ldn164Run').click();
  const jn=document.getElementById('ldn164Out').innerText;
  document.getElementById('ldn164Ret').value='90'; document.getElementById('ldn164Abs').value='70'; document.getElementById('ldn164Run').click();
  const jnOk=document.getElementById('ldn164Out').innerText;
  document.getElementById('ldn164Abs').value='101'; document.getElementById('ldn164Run').click();
  const jnBad=document.getElementById('ldn164Out').innerText;
  document.getElementById('sci164Run').click();
  const fb=document.getElementById('sci164Out').innerText;
  document.getElementById('sci164Loss').value='0.25'; document.getElementById('sci164Run').click();
  const fbOk=document.getElementById('sci164Out').innerText;
  document.getElementById('sci164Floor').value='40'; document.getElementById('sci164Run').click();
  const fbBad=document.getElementById('sci164Out').innerText;
  document.getElementById('tac164Val').value='32'; document.getElementById('tac164Alb').value='32'; document.getElementById('tac164Run').click();
  document.getElementById('ldn164Ret').value='60'; document.getElementById('ldn164Abs').value='30'; document.getElementById('ldn164Run').click();
  document.getElementById('sci164Floor').value='15'; document.getElementById('sci164Loss').value='0.83'; document.getElementById('sci164Run').click();
  document.getElementById('tac164Export').click(); document.getElementById('ldn164Export').click(); document.getElementById('sci164Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {vis,visOk,visBad,jn,jnOk,jnBad,fb,fbOk,fbBad,exported:downloads.join(' ')};
});
t('loop164 tachysterol-albumin ratio + levitated-droplet nebuliser delivery + shoulder circumduction reserve',
  /gives scaled ratio 10\.0/.test(l164.vis) && /TACHYSTEROL-ALBUMIN WARNING/.test(l164.vis) && /below the chosen threshold/.test(l164.visOk) && /albumin above 0/.test(l164.visBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l164.jn) && /dose needed 55\.6/.test(l164.jn) && /LEVITATED-DROPLET-NEBULISER WARNING/.test(l164.jn) && /reach the needed level/.test(l164.jnOk) && /at most 100/.test(l164.jnBad) &&
  /about 30\.1 years/.test(l164.fb) && /RESERVE WARNING/.test(l164.fb) && /many decades/.test(l164.fbOk) && /threshold below the current value/.test(l164.fbBad) &&
  l164.exported.includes('tachysterol-albumin-ratio-check') && l164.exported.includes('levitated-droplet-nebuliser-delivery-check') && l164.exported.includes('shoulder-circumduction-reserve-check'),
  JSON.stringify(l164).slice(0,700));


// loop165 7-dehydrocholesterol-albumin ratio + microfluidic nebuliser delivery + hip circumduction reserve
const l165 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(x=>downloads.push(x));return orig(blob);};
  document.getElementById('dhc165Run').click();
  const vis=document.getElementById('dhc165Out').innerText;
  document.getElementById('dhc165Val').value='9'; document.getElementById('dhc165Alb').value='45'; document.getElementById('dhc165Run').click();
  const visOk=document.getElementById('dhc165Out').innerText;
  document.getElementById('dhc165Alb').value='0'; document.getElementById('dhc165Run').click();
  const visBad=document.getElementById('dhc165Out').innerText;
  document.getElementById('mfn165Run').click();
  const jn=document.getElementById('mfn165Out').innerText;
  document.getElementById('mfn165Ret').value='90'; document.getElementById('mfn165Abs').value='70'; document.getElementById('mfn165Run').click();
  const jnOk=document.getElementById('mfn165Out').innerText;
  document.getElementById('mfn165Abs').value='101'; document.getElementById('mfn165Run').click();
  const jnBad=document.getElementById('mfn165Out').innerText;
  document.getElementById('hci165Run').click();
  const fb=document.getElementById('hci165Out').innerText;
  document.getElementById('hci165Loss').value='0.25'; document.getElementById('hci165Run').click();
  const fbOk=document.getElementById('hci165Out').innerText;
  document.getElementById('hci165Floor').value='40'; document.getElementById('hci165Run').click();
  const fbBad=document.getElementById('hci165Out').innerText;
  document.getElementById('dhc165Val').value='32'; document.getElementById('dhc165Alb').value='32'; document.getElementById('dhc165Run').click();
  document.getElementById('mfn165Ret').value='60'; document.getElementById('mfn165Abs').value='30'; document.getElementById('mfn165Run').click();
  document.getElementById('hci165Floor').value='15'; document.getElementById('hci165Loss').value='0.83'; document.getElementById('hci165Run').click();
  document.getElementById('dhc165Export').click(); document.getElementById('mfn165Export').click(); document.getElementById('hci165Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {vis,visOk,visBad,jn,jnOk,jnBad,fb,fbOk,fbBad,exported:downloads.join(' ')};
});
t('loop165 7-dehydrocholesterol-albumin ratio + microfluidic nebuliser delivery + hip circumduction reserve',
  /gives scaled ratio 10\.0/.test(l165.vis) && /7-DEHYDROCHOLESTEROL-ALBUMIN WARNING/.test(l165.vis) && /below the chosen threshold/.test(l165.visOk) && /albumin above 0/.test(l165.visBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l165.jn) && /dose needed 55\.6/.test(l165.jn) && /MICROFLUIDIC-NEBULISER WARNING/.test(l165.jn) && /reach the needed level/.test(l165.jnOk) && /at most 100/.test(l165.jnBad) &&
  /about 30\.1 years/.test(l165.fb) && /RESERVE WARNING/.test(l165.fb) && /many decades/.test(l165.fbOk) && /threshold below the current value/.test(l165.fbBad) &&
  l165.exported.includes('7-dehydrocholesterol-albumin-ratio-check') && l165.exported.includes('microfluidic-nebuliser-delivery-check') && l165.exported.includes('hip-circumduction-reserve-check'),
  JSON.stringify(l165).slice(0,700));


// loop166 lanosterol-albumin ratio + electrospray nebuliser delivery + ankle circumduction reserve
const l166 = await ev(async () => {
  const downloads=[]; const orig=URL.createObjectURL;
  URL.createObjectURL=(blob)=>{blob.text().then(x=>downloads.push(x));return orig(blob);};
  document.getElementById('lan166Run').click();
  const vis=document.getElementById('lan166Out').innerText;
  document.getElementById('lan166Val').value='9'; document.getElementById('lan166Alb').value='45'; document.getElementById('lan166Run').click();
  const visOk=document.getElementById('lan166Out').innerText;
  document.getElementById('lan166Alb').value='0'; document.getElementById('lan166Run').click();
  const visBad=document.getElementById('lan166Out').innerText;
  document.getElementById('esn166Run').click();
  const jn=document.getElementById('esn166Out').innerText;
  document.getElementById('esn166Ret').value='90'; document.getElementById('esn166Abs').value='70'; document.getElementById('esn166Run').click();
  const jnOk=document.getElementById('esn166Out').innerText;
  document.getElementById('esn166Abs').value='101'; document.getElementById('esn166Run').click();
  const jnBad=document.getElementById('esn166Out').innerText;
  document.getElementById('aci166Run').click();
  const fb=document.getElementById('aci166Out').innerText;
  document.getElementById('aci166Loss').value='0.25'; document.getElementById('aci166Run').click();
  const fbOk=document.getElementById('aci166Out').innerText;
  document.getElementById('aci166Floor').value='40'; document.getElementById('aci166Run').click();
  const fbBad=document.getElementById('aci166Out').innerText;
  document.getElementById('lan166Val').value='32'; document.getElementById('lan166Alb').value='32'; document.getElementById('lan166Run').click();
  document.getElementById('esn166Ret').value='60'; document.getElementById('esn166Abs').value='30'; document.getElementById('esn166Run').click();
  document.getElementById('aci166Floor').value='15'; document.getElementById('aci166Loss').value='0.83'; document.getElementById('aci166Run').click();
  document.getElementById('lan166Export').click(); document.getElementById('esn166Export').click(); document.getElementById('aci166Export').click();
  await new Promise(r=>setTimeout(r,500));
  URL.createObjectURL=orig;
  return {vis,visOk,visBad,jn,jnOk,jnBad,fb,fbOk,fbBad,exported:downloads.join(' ')};
});
t('loop166 lanosterol-albumin ratio + electrospray nebuliser delivery + ankle circumduction reserve',
  /gives scaled ratio 10\.0/.test(l166.vis) && /LANOSTEROL-ALBUMIN WARNING/.test(l166.vis) && /below the chosen threshold/.test(l166.visOk) && /albumin above 0/.test(l166.visBad) &&
  /gives 3\.6 mg of 10\.0 mg needed/.test(l166.jn) && /dose needed 55\.6/.test(l166.jn) && /ELECTROSPRAY-NEBULISER WARNING/.test(l166.jn) && /reach the needed level/.test(l166.jnOk) && /at most 100/.test(l166.jnBad) &&
  /about 30\.1 years/.test(l166.fb) && /RESERVE WARNING/.test(l166.fb) && /many decades/.test(l166.fbOk) && /threshold below the current value/.test(l166.fbBad) &&
  l166.exported.includes('lanosterol-albumin-ratio-check') && l166.exported.includes('electrospray-nebuliser-delivery-check') && l166.exported.includes('ankle-circumduction-reserve-check'),
  JSON.stringify(l166).slice(0,700));



// corrupt + wrong-type localStorage fallback
consoleErrors.length = 0;
await ev(() => {
  const keys = ['po_ledger','po-ledger-v1','po_bench','po_arena2','po_library','po_watchlist','po_inventory',
    'po_predictions','po_monetisation_requests','po_drafts','po-expert-request','po-course-progress','po-course-quiz','po_course_progress'];
  keys.forEach((k,i) => localStorage.setItem(k, i % 2 ? '{"wrong":"type"}' : '{corrupt!!'));
  localStorage.setItem('po_ledger', JSON.stringify([{ title: 'Kept', tags: 'not-array', history: 'no', score: 'x' }, null, 42]));
});
await load();
await ev(async () => { await window.PO_loadLazy(); });
await sleep(200);
const corrupt = await ev(() => ({ dashboard: !!document.querySelector('#dashboard'),
  modules: document.querySelectorAll('#modules .card').length,
  traps: document.querySelectorAll('#cases .card').length + document.querySelectorAll('#arenaExtra .card').length,
  ledger: document.querySelector('#ledMine').innerText.slice(0,120),
  course: document.querySelector('#fb-co-pct')?.innerText, xss: window.__xss || 0 }));
t('corrupt/wrong-type localStorage fallback (page fully renders)',
  corrupt.dashboard && corrupt.modules === 10 && corrupt.traps === 100 && /Kept/.test(corrupt.ledger) && !!corrupt.course,
  JSON.stringify(corrupt).slice(0,200));
t('no console errors after corrupt reload', consoleErrors.length === 0, consoleErrors.join(' | ').slice(0,300));
t('no external network requests', externalReqs.length === 0, externalReqs.join(','));

// perf asset sizes
const sizes = {};
for (const f of ['index.html','app.js','core.js','features-a.js','features-b.js','ux.js','moat.js','parity.js','monetisation.js','loader.js','config.js',
  'style.css','core.css','features-a.css','features-b.css','ux.css','moat.css','data/evidence-data.js'])
  sizes[f] = (await stat(path.join(LAB, f))).size;
const jsCss = Object.entries(sizes).filter(([f]) => f !== 'index.html').reduce((a,[,v]) => a+v, 0);
let imgBytes = 0; for (const f of ['hero-cell-city.jpg','audit-book.jpg','cell-signals.jpg','blood-river.jpg','lesson-city.jpg','energy-wall.jpg'])
  imgBytes += (await stat(path.join(LAB,'images',f))).size;
const timing = await ev(() => { const n = performance.getEntriesByType('navigation')[0];
  return n ? { dcl: Math.round(n.domContentLoadedEventEnd), load: Math.round(n.loadEventEnd),
    resources: performance.getEntriesByType('resource').length } : {}; });
console.log('PERF sizes', JSON.stringify(sizes), 'js+css+data=', jsCss, 'referencedImages=', imgBytes, 'timing=', JSON.stringify(timing));
let lazyBytes=0; for(const f of ['expand.js','loop5.js','loop6.js','loop7.js','loop8.js','loop9.js','loop10.js','loop11.js','loop12.js','loop13.js','loop14.js','loop15.js','loop16.js','loop17.js','loop18.js','loop19.js','loop20.js','loop21.js','loop22.js','loop23.js','loop24.js','loop25.js','loop26.js','loop27.js','loop28.js','loop29.js','loop30.js','loop31.js','loop32.js','loop33.js','loop34.js','loop35.js','loop36.js','loop37.js','loop38.js','loop39.js','loop40.js','loop41.js','loop42.js','loop43.js','loop44.js','loop45.js','loop46.js','loop47.js','loop48.js','loop49.js','loop50.js','loop51.js','loop52.js','loop53.js','loop54.js','loop55.js','loop56.js','loop57.js','loop58.js','loop59.js','loop60.js','loop61.js','loop62.js','loop63.js','loop64.js','loop65.js','loop66.js','loop67.js','loop68.js','loop69.js','loop70.js','loop71.js','loop72.js','loop73.js','loop74.js','loop75.js','loop76.js','loop77.js','loop78.js','loop79.js','loop80.js','loop81.js','loop82.js','loop83.js','loop84.js','loop85.js','loop86.js','loop87.js','loop88.js','loop89.js','loop90.js','loop91.js','loop92.js','loop93.js','loop94.js','loop95.js','loop96.js','loop97.js','loop98.js','loop99.js','loop100.js','loop101.js','loop102.js','loop103.js','loop104.js','loop105.js','loop106.js','loop107.js','loop108.js','loop109.js','loop110.js','loop111.js','loop112.js','loop113.js','loop114.js','loop115.js','loop116.js','loop117.js','loop118.js','loop119.js','loop120.js','loop121.js','loop122.js','loop123.js','loop124.js','loop125.js','loop126.js','loop127.js','loop128.js','loop129.js','loop130.js','loop131.js','loop132.js','loop133.js','loop134.js','loop135.js','loop136.js','loop137.js','loop138.js','loop139.js','loop140.js','loop141.js','loop142.js','loop143.js','loop144.js','loop145.js','loop146.js','loop147.js','loop148.js','loop149.js','loop150.js','loop151.js','loop152.js','loop153.js','loop154.js','loop155.js','loop156.js','loop157.js','loop158.js','loop159.js','loop160.js','loop161.js','loop162.js','loop163.js','loop164.js','loop165.js','loop166.js','monetisation.js','expand.css','loop5.css','loop6.css','loop7.css','loop8.css','loop9.css','loop10.css','loop11.css','loop12.css','loop13.css','loop14.css','loop15.css','loop16.css','loop17.css','loop18.css','loop19.css','loop20.css','loop21.css','loop22.css','loop23.css','loop24.css','loop25.css','loop26.css','loop27.css','loop28.css','loop29.css','loop30.css','loop31.css','loop32.css','loop33.css','loop34.css','loop35.css','loop36.css','loop37.css','loop38.css','loop39.css','loop40.css','loop41.css','loop42.css','loop43.css','loop44.css','loop45.css','loop46.css','loop47.css','loop48.css','loop49.css','loop50.css','loop51.css','loop52.css','loop53.css','loop54.css','loop55.css','loop56.css','loop57.css','loop58.css','loop59.css','loop60.css','loop61.css','loop62.css','loop63.css','loop64.css','loop65.css','loop66.css','loop67.css','loop68.css','loop69.css','loop70.css','loop71.css','loop72.css','loop73.css','loop74.css','loop75.css','loop76.css','loop77.css','loop78.css','loop79.css','loop80.css','loop81.css','loop82.css','loop83.css','loop84.css','loop85.css','loop86.css','loop87.css','loop88.css','loop89.css','loop90.css','loop91.css','loop92.css','loop93.css','loop94.css','loop95.css','loop96.css','loop97.css','loop98.css','loop99.css','loop100.css','loop101.css','loop102.css','loop103.css','loop104.css','loop105.css','loop106.css','loop107.css','loop108.css','loop109.css','loop110.css','loop111.css','loop112.css','loop113.css','loop114.css','loop115.css','loop116.css','loop117.css','loop118.css','loop119.css','loop120.css','loop121.css','loop122.css','loop123.css','loop124.css','loop125.css','loop126.css','loop127.css','loop128.css','loop129.css','loop130.css','loop131.css','loop132.css','loop133.css','loop134.css','loop135.css','loop136.css','loop137.css','loop138.css','loop139.css','loop140.css','loop141.css','loop142.css','loop143.css','loop144.css','loop145.css','loop146.css','loop147.css','loop148.css','loop149.css','loop150.css','loop151.css','loop152.css','loop153.css','loop154.css','loop155.css','loop156.css','loop157.css','loop158.css','loop159.css','loop160.css','loop161.css','loop162.css','loop163.css','loop164.css','loop165.css','loop166.css']) lazyBytes+=(await stat(path.join(LAB,f))).size;
console.log('PERF initial=',jsCss,'lazy=',lazyBytes,'total=',jsCss+lazyBytes);
t('perf budget initial js+css+data <225KB (lazy split), total <1605KB, images <340KB', jsCss < 225000 && jsCss+lazyBytes < 1605000 && imgBytes < 340000, `${jsCss} + lazy ${lazyBytes} / ${imgBytes}`);

// ---- screenshots desktop + mobile, clean state ----
await ev(() => localStorage.clear());
const sections = ['dashboard','evidence','paper','audit','benchmark','simulator','experiment','ledger','ageing','expert',
  'course','api','diagnostics','parity','moat','pricing','monetisation','platform'];
for (const [name, w, h, mobile] of [['desktop',1280,900,false],['mobile',390,844,true]]) {
  consoleErrors.length = 0;
  await load(w, h, mobile);
  await ev(async () => { await window.PO_loadLazy(); }); await sleep(200);
  const over = await ev(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  const nav = await ev(() => { const b = document.querySelector('.bottomnav');
    return { display: getComputedStyle(b).display, h: b.getBoundingClientRect().height,
      linkH: Math.min(...[...b.querySelectorAll('a')].map(a => a.getBoundingClientRect().height)) }; });
  t(`${name} overflow 0`, over <= 0, String(over));
  t(`${name} bottomnav ${mobile ? 'visible 44px' : 'hidden'}`, mobile ? (nav.display !== 'none' && nav.linkH >= 44) : nav.display === 'none', JSON.stringify(nav));
  if (mobile) t('mobile bottomnav nav works', await ev(() => {
    document.querySelector('.bottomnav a[href="#evidence"]').click(); return location.hash === '#evidence'; }));
  for (const id of sections) {
    await ev((id) => { document.documentElement.style.scrollBehavior='auto'; const el=document.getElementById(id); if(el){const y=el.getBoundingClientRect().top+window.scrollY-76; window.scrollTo(0,y);} }, id);
    await sleep(350);
    if (id === 'ledger') { // ledger shots show the inline edit form (iteration 3, no native prompt)
      await ev(() => { if (!document.querySelector('[data-led-edit]')) {
          document.querySelector('#ledTitle').value = 'Screenshot entry';
          document.querySelector('#ledBody').value = 'Inline edit form demo - no native prompt.';
          document.querySelector('#ledForm').requestSubmit(); }
        document.querySelector('[data-led-edit]').click();
        document.querySelector('[data-led-form]')?.scrollIntoView({ block: 'center' }); });
      await sleep(250);
    }
    const shot = await S('Page.captureScreenshot', { format: 'png' });
    await writeFile(path.join(SHOT, `${name}-${id}.png`), Buffer.from(shot.data, 'base64'));
  }
  await ev(() => { document.getElementById('lan166')?.scrollIntoView({block:'center'}); });
  await sleep(300);
  const shot21 = await S('Page.captureScreenshot', { format: 'png' });
  await mkdir(path.join(SHOT, '..', 'loop166'), { recursive: true });
  await writeFile(path.join(SHOT, '..', 'loop166', `${name}-loop166.png`), Buffer.from(shot21.data, 'base64'));
  t(`${name} 18 screenshots + no console errors`, existsSync(path.join(SHOT, `${name}-platform.png`)) && consoleErrors.length === 0,
    consoleErrors.join(' | ').slice(0, 200));
}
console.log(`\nRESULT pass=${pass} fail=${fail}`);
if (failures.length) console.log('FAILURES:\n- ' + failures.join('\n- '));
ws.close(); chrome.kill(); server.close();
process.exit(fail ? 1 : 0);
