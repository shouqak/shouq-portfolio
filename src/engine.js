// The chaos → order animation engine.
// React renders all the markup and text; this module only moves things around
// (positions, rotation, opacity, classes) and tells React when state changes.
import { D } from './i18n';

export const A = ['a1', 'a2', 'a3', 'a4'];
export const G = ['g1', 'g2', 'g3', 'g4', 'g5'];
export const SN = ['s1', 's2', 's3', 's4'];
export const CH = ['c1', 'c2', 'c3', 'c4', 'c5'];
export const GCOL = { g1: '#2a5bea', g2: '#7a5af8', g3: '#0f7a44', g4: '#f08a24', g5: '#c9356a' };
export const BASE_ISSUES = 23;

// Every floating item on the chaos stage. The 8 "extra" alerts are rendered up front
// and switched on one by one as the chaos escalates.
export const SPEC = [
  ...SN.map(id => ({ id, c: 'st' })),
  ...A.map(id => ({ id, c: 'al' })),
  { id: 'e1', c: 'em' },
  { id: 'n1', c: 'nt' },
  ...G.map(id => ({ id, c: 'br' })),
  ...CH.map(id => ({ id, c: 'ch' })),
  { id: 'nm1', c: 'nm d' },
  { id: 'nm2', c: 'nm d' },
  ...D.en.x.map((_, xi) => ({ id: 'x' + xi, c: 'al', extra: true, xi })),
];

export const fmtN = (lang, n) =>
  lang === 'ar' ? String(n).replace(/[0-9]/g, c => '٠١٢٣٤٥٦٧٨٩'[c]).replace('.', '٫') : String(n);

const SLOW = 1.25;

export function createEngine(api) {
  const { els } = api;
  const L = api.lang;
  const d = () => D[L()];
  const f = n => fmtN(L(), n);
  const RM = matchMedia('(prefers-reduced-motion: reduce)');
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  const spec = SPEC.map(s => ({ ...s, el: els.items[s.id] }));
  const by = Object.fromEntries(spec.map(s => [s.id, s]));
  const extras = () => spec.filter(s => s.extra && s.active);
  const issues = () => BASE_ISSUES + extras().length;

  let dead = false, skipped = false, state = 'chaos', level = 0, attempts = 0, missed = 0;
  let chaosStart = Date.now(), clickT = 0, doneT = 0;
  let toastT, escT, callT, hangT, dripT, capT, twR, rz, lastW = innerWidth;
  let drag = null, callShow = false, callMode = 'ring', lineI = 0, ci = 0, missedBy = [0, 0, 0, 0, 0];
  let runId = 0, bigTotal = BASE_ISSUES, bigV = BASE_ISSUES, lastToast = -1;

  const pending = new Set();
  const later = (fn, ms) => { const id = setTimeout(() => { pending.delete(id); fn(); }, ms); pending.add(id); return id; };

  // ---------- incoming call ----------
  const pushCall = () => api.setCall({ show: callShow, mode: callMode, ci, line: lineI, missed: missedBy[ci] });
  function ring() {
    if (state !== 'chaos') return;
    callMode = 'ring';
    const nc = D.en.callers.length;
    ci = (ci + 1 + Math.floor(Math.random() * (nc - 1))) % nc;
    callShow = true; pushCall();
  }
  function decline() {
    missed++; missedBy[ci]++; callShow = false; pushCall();
    clearTimeout(callT); callT = later(ring, Math.max(1500, 3500 - missed * 300));
  }
  function answer() {
    callMode = 'talk'; lineI = Math.floor(Math.random() * 5); pushCall();
    clearTimeout(hangT);
    hangT = later(() => { callShow = false; pushCall(); clearTimeout(callT); callT = later(ring, 4500); }, 3800);
  }

  // ---------- placement ----------
  const compact = () => innerWidth < 641 || innerHeight < 500;
  const capN = () => compact() ? 3 + Math.min(level, 1) : Math.min(10, Math.round(5 + innerWidth * innerHeight / 550000)) + Math.min(level, 4);
  const shownList = () => spec.filter(q => q.shown && !q.c.startsWith('nm'));

  function freeSpot(w, h, pad) {
    const W = innerWidth, H = innerHeight, c = els.cta.getBoundingClientRect();
    const rs = [
      ...shownList().map(q => ({ l: q.x, t: q.y, r: q.x + q.w, b: q.y + q.h })),
      ...[...els.toasts.children].map(t => { const r = t.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; }),
      { l: c.left, t: c.top, r: c.right, b: c.bottom },
    ];
    let best = null, bestHit = 1e9;
    for (let k = 0; k < 80; k++) {
      const x = Math.random() * Math.max(1, W - w), y = 64 + Math.random() * Math.max(1, H - h - 74);
      let hit = 0;
      for (const r of rs) if (x < r.r + pad && x + w > r.l - pad && y < r.b + pad && y + h > r.t - pad) hit++;
      if (hit < bestHit) { best = { x, y, hit }; bestHit = hit; if (!hit) break; }
    }
    return best;
  }

  function toast() {
    const box = els.toasts;
    while (box.children.length >= (compact() ? 1 : 2)) box.firstElementChild.remove();
    const list = d().toasts;
    const t = document.createElement('div');
    t.className = 'toast-x';
    let r;
    do { r = Math.floor(Math.random() * list.length); } while (list.length > 1 && r === lastToast);
    lastToast = r;
    t.textContent = list[r];
    box.appendChild(t);
    const p = freeSpot(t.offsetWidth, t.offsetHeight, 10);
    if (p.hit && compact()) { t.remove(); return; }
    t.style.left = p.x + 'px'; t.style.top = p.y + 'px';
    later(() => t.remove(), 5200);
  }
  function toastEvery() { clearInterval(toastT); toastT = setInterval(toast, Math.max(1600, 3600 - level * 300)); }

  function showIt(s) {
    const el = s.el;
    el.style.transition = 'none'; el.style.opacity = 0; el.style.scale = '.85';
    const w = el.offsetWidth, h = el.offsetHeight, p = freeSpot(w, h, 14);
    if (p.hit && compact()) { el.style.transition = ''; return false; }
    Object.assign(s, { x: p.x, y: p.y, w, h });
    el.style.left = p.x + 'px'; el.style.top = p.y + 'px';
    el.style.rotate = ((Math.random() * 24 - 12) | 0) + 'deg';
    void el.offsetWidth;
    el.style.transition = ''; el.classList.remove('hid'); s.shown = true; s.t = Date.now();
    requestAnimationFrame(() => { el.style.opacity = 1; el.style.scale = ''; });
  }
  function hideIt(s) { s.shown = false; s.el.style.opacity = 0; s.el.style.scale = '.85'; s.el.classList.add('hid'); }

  function drip() {
    if (state !== 'chaos') return;
    const vis = shownList().filter(q => !q.el.classList.contains('held'));
    if (vis.length >= capN()) { const old = vis.reduce((a, b) => a.t < b.t ? a : b); hideIt(old); old.t = Date.now(); }
    const pool = spec.filter(q => (!q.extra || q.active) && !q.shown && !q.c.startsWith('nm') && getComputedStyle(q.el).display !== 'none');
    if (pool.length) {
      pool.sort((a, b) => (a.t || 0) - (b.t || 0));
      showIt(pool[Math.floor(Math.random() * Math.min(4, pool.length))]);
    }
  }
  function dripEvery() { clearInterval(dripT); dripT = setInterval(drip, Math.max(650, 1400 - level * 130)); }

  function placeRandom(s) {
    const W = innerWidth, H = innerHeight, c = els.cta.getBoundingClientRect(), pad = 24, el = s.el;
    const w = el.offsetWidth, h = el.offsetHeight;
    let x, y, k = 0;
    do { x = Math.random() * Math.max(1, W - w); y = 64 + Math.random() * Math.max(1, H - h - 74); k++; }
    while (k < 60 && x < c.right + pad && x + w > c.left - pad && y < c.bottom + pad && y + h > c.top - pad);
    Object.assign(s, { x, y, w, h });
    el.style.left = x + 'px'; el.style.top = y + 'px';
    el.style.rotate = ((Math.random() * 36 - 18) | 0) + 'deg';
  }

  function placeName(s) {
    const el = s.el, W = innerWidth, H = innerHeight, w = el.offsetWidth, h = el.offsetHeight;
    const x = s.id === 'nm1' ? W * .04 : W - w - W * .04, y = s.id === 'nm1' ? H * .1 : H * .66;
    Object.assign(s, { x, y, w, h });
    el.style.left = x + 'px'; el.style.top = y + 'px';
  }

  function scatter() {
    for (const s of spec) {
      const el = s.el;
      el.style.transition = 'none'; el.classList.remove('ok', 'landed');
      el.style.opacity = 1; el.style.scale = ''; el.style.translate = '0px 0px'; el.style.height = '';
      el.style.width = s.c === 'br' ? (100 + Math.random() * 150 | 0) + 'px' : '';
      if (s.id === 'nm1' || s.id === 'nm2') { placeName(s); el.style.rotate = (s.id === 'nm1' ? -6 : 8) + 'deg'; }
      else { placeRandom(s); s.shown = false; s.t = 0; el.style.opacity = 0; el.classList.add('hid'); }
    }
    requestAnimationFrame(() => requestAnimationFrame(() => spec.forEach(s => { s.el.style.transition = ''; })));
    if (state === 'chaos') {
      const first = spec.filter(q => (q.c === 'st' || q.c === 'al') && !q.extra).sort(() => Math.random() - .5).slice(0, 3);
      first.forEach((q, i) => later(() => { if (state === 'chaos' && !q.shown) showIt(q); }, 250 + i * 350));
    }
  }

  function escalate() {
    if (state !== 'chaos') return;
    level++;
    els.meter.style.width = Math.min(100, 60 + level * 6) + '%';
    const s = spec.find(q => q.extra && !q.active);
    if (s) {
      s.active = true; s.el.classList.add('hid'); s.el.style.opacity = 0; s.shown = false; s.t = 0;
      api.setExtraN(extras().length);
    }
    toastEvery(); dripEvery();
  }

  function timers() {
    clearInterval(toastT); clearInterval(escT); clearTimeout(callT); clearTimeout(hangT);
    toastEvery();
    escT = setInterval(escalate, 6000);
    dripEvery();
    later(toast, 2600);
    callT = later(ring, 5000);
  }

  // ---------- "try to fix it yourself": dragging ----------
  function pointerDown(e) {
    if (state !== 'chaos') return;
    const el = e.target.closest('.drag'); if (!el) return;
    const s = spec.find(q => q.el === el); if (!s) return;
    e.preventDefault();
    drag = { s, ox: e.clientX - s.x, oy: e.clientY - s.y, moved: false };
    el.setPointerCapture(e.pointerId);
    el.style.transition = 'none'; el.style.translate = '0px 0px'; el.style.zIndex = 10;
    el.classList.add('held');
  }
  function pointerMove(e) {
    if (state !== 'chaos') return;
    if (drag) {
      const s = drag.s;
      s.x = e.clientX - drag.ox; s.y = e.clientY - drag.oy; drag.moved = true;
      s.el.style.left = s.x + 'px'; s.el.style.top = s.y + 'px';
      return;
    }
    // non-draggable items shy away from the cursor
    for (const s of spec) {
      if (s.c.startsWith('nm') || s.el.classList.contains('drag')) continue;
      const dx = s.x + s.w / 2 - e.clientX, dy = s.y + s.h / 2 - e.clientY, dist = Math.hypot(dx, dy) || 1, R = 170;
      s.el.style.translate = dist < R ? `${dx / dist * (R - dist) / R * 80}px ${dy / dist * (R - dist) / R * 80}px` : '0px 0px';
    }
  }
  function pointerUp() {
    if (!drag) return;
    const { s, moved } = drag; drag = null;
    s.el.style.transition = ''; s.el.style.zIndex = ''; s.el.classList.remove('held');
    if (!moved || state !== 'chaos') return;
    s.el.style.rotate = '0deg'; attempts++;
    later(() => { if (state === 'chaos') drip(); }, 350);
    if (attempts >= 3) api.setHint(true);
  }

  // ---------- ordering sequence ----------
  function go(id) {
    const s = by[id], slot = document.getElementById('t-' + id), r = slot.getBoundingClientRect();
    if (!r.width) { fade(id); return; }
    const el = s.el;
    el.style.translate = '0px 0px'; el.style.rotate = '0deg';
    el.style.left = r.left + 'px'; el.style.top = r.top + 'px';
    if (s.c !== 'ch') { el.style.width = r.width + 'px'; el.style.height = r.height + 'px'; }
    if (s.c === 'br') el.classList.add('landed');
    later(() => { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }, 640);
  }
  function fade(id) { const el = by[id].el; el.style.opacity = 0; el.style.scale = '.6'; }
  function absorb(id, n) {
    const el = by[id].el, r = document.querySelector('#stn' + n + ' i').getBoundingClientRect();
    el.style.translate = '0px 0px'; el.style.rotate = '0deg';
    el.style.left = (r.left + r.width / 2 - el.offsetWidth / 2) + 'px';
    el.style.top = (r.top + r.height / 2 - el.offsetHeight / 2) + 'px';
    el.style.scale = '.15'; el.style.opacity = 0;
  }
  const step = i => api.setStep(i);
  function setBig(v) { bigV = v; api.setBig(v, bigTotal); }
  function tween(to, ms) {
    cancelAnimationFrame(twR);
    const from = bigV, t0 = performance.now();
    const fr = t => { const k = Math.min(1, (t - t0) / ms); setBig(from + (to - from) * k); if (k < 1) twR = requestAnimationFrame(fr); };
    twR = requestAnimationFrame(fr);
  }
  function cap(k) {
    clearInterval(capT);
    const text = d()['cap' + k], chars = Array.from(text);
    let i = 0;
    api.setCap('');
    api.setSr(f(k) + '/' + f(5) + ' · ' + text);
    capT = setInterval(() => { api.setCap(chars.slice(0, ++i).join('')); if (i >= chars.length) clearInterval(capT); }, 28);
  }

  function stopChaosTimers() {
    clearInterval(toastT); clearInterval(dripT); clearInterval(escT); clearTimeout(callT); clearTimeout(hangT);
  }

  async function order() {
    if (state !== 'chaos') return;
    const my = ++runId, live = () => my === runId && !dead;
    clickT = Date.now(); skipped = false; state = 'ordering'; drag = null;
    document.body.className = 'ordering';
    stopChaosTimers();
    callShow = false; pushCall(); api.setHint(false); els.toasts.replaceChildren();
    spec.forEach(s => { s.el.style.translate = '0px 0px'; s.el.classList.remove('held'); });
    els.cta.style.opacity = 0; els.cta.style.pointerEvents = 'none';
    later(() => { if (live()) api.setSkip(true); }, 900);
    await sleep(SLOW * 300); if (!live()) return;

    if (RM.matches) {
      bigTotal = issues(); setBig(0);
      for (let i = 0; i < 5; i++) { step(i); cap(i + 1); await sleep(SLOW * 260); if (!live()) return; }
      step(5); api.setStamp(true); await sleep(SLOW * 450); if (!live()) return;
      return finish();
    }

    // 1 · Initiate: sticky notes and chips get absorbed, noise fades
    bigTotal = issues(); setBig(bigTotal); step(0); cap(1);
    [...SN, ...CH].forEach((id, i) => later(() => live() && absorb(id, 1), i * 80));
    ['e1', 'n1', 'nm1', 'nm2', ...extras().map(s => s.id)].forEach(fade);
    [...G, ...A].forEach(id => { by[id].el.style.opacity = 0; by[id].el.classList.remove('hid'); });
    tween(Math.round(bigTotal * .75), 800);
    await sleep(SLOW * 950); if (!live()) return;

    // 2 · Plan: timeline bars snap into the gantt
    step(1); cap(2);
    G.forEach((id, i) => later(() => { if (!live()) return; by[id].el.style.opacity = 1; go(id); }, i * 110));
    tween(Math.round(bigTotal * .5), 900);
    await sleep(SLOW * 1150); if (!live()) return;

    // 3 · Execute: alerts line up, then get solved one by one
    step(2); cap(3);
    A.forEach((id, i) => later(() => { if (!live()) return; by[id].el.style.opacity = 1; go(id); }, i * 130));
    await sleep(SLOW * 1050); if (!live()) return;
    for (const [k, id] of A.entries()) {
      by[id].ok = true; by[id].el.classList.add('ok'); api.setOk(A.slice(0, k + 1));
      tween(Math.round(bigTotal * .5 * (1 - (k + 1) / 5)), 220);
      await sleep(SLOW * 240); if (!live()) return;
    }

    // 4 · Monitor, 5 · Close
    step(3); cap(4); els.meter.style.width = '4%'; tween(0, 450);
    await sleep(SLOW * 600); if (!live()) return;
    step(4); cap(5); await sleep(SLOW * 350); step(5); api.setStamp(true);
    await sleep(SLOW * 750); if (!live()) return;
    finish();
  }

  function finish() {
    runId++;
    api.setSkip(false);
    els.stage.style.opacity = 0; els.board.style.opacity = 0;
    stopChaosTimers();
    A.forEach(id => { by[id].ok = true; by[id].el.classList.add('ok'); });
    api.setOk(A);
    later(() => {
      doneT = Date.now(); state = 'done'; document.body.className = 'done';
      api.setResult({ a: Math.max(1, Math.round((clickT - chaosStart) / 1000)), n: attempts, b: ((doneT - clickT) / 1000).toFixed(1), t: issues(), sk: skipped });
      scrollTo(0, 0);
      requestAnimationFrame(() => requestAnimationFrame(() => {
        api.setCvShow(true); api.focusH1(); api.setSr(d().srDone);
      }));
      try { localStorage.setItem('sa-done', '1'); } catch (e) { /* storage blocked */ }
      try { history.replaceState(null, '', '#cv'); } catch (e) { /* ignore */ }
    }, skipped ? 150 : 400);
  }

  function skipNow() {
    if (state === 'done') return;
    if (state === 'chaos') clickT = Date.now();
    skipped = true; state = 'ordering';
    finish();
  }

  function chaos() {
    state = 'chaos';
    try { localStorage.removeItem('sa-done'); } catch (e) { /* ignore */ }
    try { if (location.hash) history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* ignore */ }
    document.body.className = 'chaos';
    els.stage.style.opacity = ''; els.board.style.opacity = '';
    els.cta.style.opacity = ''; els.cta.style.pointerEvents = '';
    for (const s of spec.filter(s => s.extra)) { s.active = false; s.shown = false; s.el.style.opacity = 0; s.el.classList.add('hid'); }
    spec.forEach(s => { s.ok = false; s.el.classList.remove('pop'); });
    level = 0; attempts = 0; missed = 0; missedBy = [0, 0, 0, 0, 0]; doneT = 0; chaosStart = Date.now();
    els.meter.style.width = '60%';
    clearInterval(capT);
    // render the reset texts now so scatter() measures the right sizes
    api.sync(() => {
      api.setCvShow(false); api.setExtraN(0); api.setOk([]); api.setResult(null);
      api.setHint(false); step(-1); api.setCap(''); api.setStamp(false);
    });
    scatter(); timers();
  }

  // ---------- window listeners ----------
  function refit() {
    const W = innerWidth, H = innerHeight, c = els.cta.getBoundingClientRect();
    for (const q of spec) {
      if (q.id === 'nm1' || q.id === 'nm2') { placeName(q); continue; }
      if (!q.shown) continue;
      const r = q.el.getBoundingClientRect();
      if (r.bottom > H || r.right > W || r.top < 56 || (r.left < c.right && r.right > c.left && r.top < c.bottom && r.bottom > c.top)) hideIt(q);
    }
  }
  function onResize() {
    clearTimeout(rz);
    rz = setTimeout(() => {
      if (state !== 'chaos') return;
      const dw = Math.abs(innerWidth - lastW); lastW = innerWidth;
      if (dw > 40) scatter(); else refit();
    }, 200);
  }
  function onKey(e) {
    if (e.key === 'Escape' && (state === 'chaos' || state === 'ordering') && !api.dialogOpen()) { e.preventDefault(); skipNow(); }
  }

  function start() {
    els.meter.style.width = '60%';
    addEventListener('pointermove', pointerMove);
    addEventListener('pointerup', pointerUp);
    addEventListener('resize', onResize);
    document.addEventListener('keydown', onKey);
    scatter(); timers();
    document.fonts && document.fonts.ready.then(() => { if (!dead && state === 'chaos') scatter(); });
    let sd = false;
    try { sd = localStorage.getItem('sa-done') === '1'; } catch (e) { /* ignore */ }
    if (sd || location.hash === '#cv') skipNow();
  }

  function destroy() {
    dead = true; runId++;
    stopChaosTimers(); clearInterval(capT); clearTimeout(rz); cancelAnimationFrame(twR);
    pending.forEach(clearTimeout); pending.clear();
    removeEventListener('pointermove', pointerMove);
    removeEventListener('pointerup', pointerUp);
    removeEventListener('resize', onResize);
    document.removeEventListener('keydown', onKey);
  }

  function onLang() { if (state === 'chaos') scatter(); }

  return { start, destroy, order, skipNow, chaos, decline, answer, pointerDown, onLang };
}
