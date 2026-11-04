/*  SINGULARITY — a hidden easter egg.
    Triggers: type "blackhole" (or "singularity") anywhere · Konami code · tap the telescope or the Moon 5 times · open the page with #singularity
    What happens: every visible piece of the page is cloned into a physics simulation and fed to a black hole you can steer.
    Then it evaporates, and a Big Bang rebuilds the page.                                                         — Shreyansh */
(() => {
'use strict';
if (window.__singularity) return; window.__singularity = true;

const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
let running = false;

console.log('%c●%c  Something very heavy is hiding on this page.\n%c   Type "blackhole" anywhere. Or tap the telescope five times.',
  'color:#FF7A3D;font-size:30px;text-shadow:0 0 12px #FF7A3D', 'color:#F2F1EE;font:700 14px monospace', 'color:#9A9DA3;font:12px monospace');

const gateOpen = () => { const g = document.getElementById('gate'); return !g || g.hidden || g.classList.contains('open'); };

/* ───────── triggers ───────── */
const KON = ['arrowup','arrowup','arrowdown','arrowdown','arrowleft','arrowright','arrowleft','arrowright','b','a'];
let ki = 0, buf = '';
addEventListener('keydown', e => {
  if (running) return;
  const t = e.target;
  if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
  const k = (e.key || '').toLowerCase();
  ki = k === KON[ki] ? ki + 1 : (k === KON[0] ? 1 : 0);
  if (ki === KON.length) { ki = 0; launch(); return; }
  if (k.length === 1) { buf = (buf + k).slice(-11); if (buf.endsWith('blackhole') || buf.endsWith('singularity')) { buf = ''; launch(); } }
});
let taps = [], tapEl = null;
document.addEventListener('click', e => {
  if (running) return;
  const el = e.target.closest && e.target.closest('.scope img, #moon');
  if (!el) return;
  const now = performance.now();
  if (el !== tapEl) { taps = []; tapEl = el; }
  taps = taps.filter(x => now - x < 3000); taps.push(now);
  const n = taps.length;
  if (n >= 2 && n < 5 && el.animate) el.animate([{transform:'none'},{transform:`translate(${n}px,0) rotate(${n*.6}deg) scale(${1-n*.015})`},{transform:`translate(-${n}px,0) rotate(-${n*.6}deg)`},{transform:'none'}],{duration:260});
  if (n >= 5) { taps = []; launch(e.clientX, e.clientY); }
}, true);
if (/singularity/i.test(location.hash)) {
  const wait = () => gateOpen() ? setTimeout(() => launch(), 900) : setTimeout(wait, 400);
  addEventListener('load', wait);
}

/* ───────── helpers ───────── */
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const rand = (a, b) => a + Math.random() * (b - a);
const PROPS = ['font-family','font-size','font-weight','font-style','line-height','letter-spacing','text-transform','text-align','text-decoration','text-shadow','color','-webkit-text-fill-color','white-space','word-spacing','font-variant-numeric',
  'background-color','background-image','background-size','background-position','background-repeat','background-clip','-webkit-background-clip',
  'border-top','border-right','border-bottom','border-left','border-radius','box-shadow','padding-top','padding-right','padding-bottom','padding-left',
  'display','flex-direction','flex-wrap','align-items','justify-content','gap','grid-template-columns','object-fit','object-position','opacity',
  'backdrop-filter','-webkit-backdrop-filter','fill','stroke','vertical-align','list-style-type','overflow','width','height','box-sizing',
  'margin-top','margin-right','margin-bottom','margin-left','text-wrap','flex-shrink','flex-grow'];
const CH = ['font-family','font-size','font-weight','font-style','text-transform','color','-webkit-text-fill-color','text-shadow','font-variant-numeric'];
function styleStr(cs, list) { let s = ''; for (const p of list) { const v = cs.getPropertyValue(p); if (v) s += p + ':' + v + ';'; } return s; }
function deepClone(el) {
  const c = el.cloneNode(true);
  const so = [el, ...el.querySelectorAll('*')], co = [c, ...c.querySelectorAll('*')];
  for (let i = 0; i < so.length; i++) {
    const d = co[i]; if (!d) continue;
    d.style.cssText = styleStr(getComputedStyle(so[i]), PROPS);
    d.removeAttribute && d.removeAttribute('id');
    if (so[i].tagName === 'CANVAS') { try { const im = new Image(); im.src = so[i].toDataURL(); im.style.cssText = d.style.cssText; d.replaceWith(im); } catch (_) {} }
  }
  c.removeAttribute && c.removeAttribute('aria-live');
  return c;
}
const transparent = v => !v || v === 'transparent' || /rgba\([^)]*,\s*0\)$/.test(v);
function hasBox(cs) {
  return !transparent(cs.backgroundColor) || cs.backgroundImage !== 'none' || cs.boxShadow !== 'none' ||
    (cs.backdropFilter && cs.backdropFilter !== 'none') || (cs.webkitBackdropFilter && cs.webkitBackdropFilter !== 'none') ||
    (parseFloat(cs.borderTopWidth) > 0 && !transparent(cs.borderTopColor));
}

/* ───────── audio ───────── */
function Sound() {
  let ac, out, drone = [], lp, dg;
  try { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = .55; out.connect(ac.destination); } catch (_) { return { tick(){}, glitch(){}, bang(){}, evaporate(){}, fade(){}, feed(){}, stop(){} }; }
  const now = () => ac.currentTime;
  const noise = (dur) => { const b = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(); s.buffer = b; return s; };
  lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 110; lp.Q.value = 6;
  dg = ac.createGain(); dg.gain.value = 0; lp.connect(dg); dg.connect(out);
  [[36,'sawtooth'],[36.7,'sawtooth'],[54,'sine'],[18,'sine']].forEach(([f, t]) => { const o = ac.createOscillator(); o.type = t; o.frequency.value = f; o.connect(lp); o.start(); drone.push(o); });
  dg.gain.linearRampToValueAtTime(.42, now() + 3);
  return {
    feed(level) { lp.frequency.setTargetAtTime(110 + level * 1400, now(), .3); drone[0].frequency.setTargetAtTime(36 + level * 22, now(), .4); drone[1].frequency.setTargetAtTime(36.7 + level * 23, now(), .4); },
    tick() { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; const f = rand(380, 1500); o.frequency.setValueAtTime(f, now()); o.frequency.exponentialRampToValueAtTime(f * .12, now() + .18); g.gain.setValueAtTime(.06, now()); g.gain.exponentialRampToValueAtTime(.0001, now() + .2); o.connect(g); g.connect(out); o.start(); o.stop(now() + .22); },
    glitch() { const s = noise(.6), f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'bandpass'; f.frequency.setValueAtTime(3000, now()); f.frequency.exponentialRampToValueAtTime(200, now() + .6); g.gain.setValueAtTime(.35, now()); g.gain.exponentialRampToValueAtTime(.001, now() + .6); s.connect(f); f.connect(g); g.connect(out); s.start(); },
    evaporate() { drone.forEach((o, i) => o.frequency.exponentialRampToValueAtTime([600, 604, 900, 300][i], now() + 1.8)); lp.frequency.exponentialRampToValueAtTime(5000, now() + 1.8); dg.gain.setValueAtTime(dg.gain.value, now()); dg.gain.linearRampToValueAtTime(.18, now() + 1.6); dg.gain.linearRampToValueAtTime(0, now() + 1.9); },
    bang() { const s = noise(2.6), f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'lowpass'; f.frequency.setValueAtTime(9000, now()); f.frequency.exponentialRampToValueAtTime(80, now() + 2.4); g.gain.setValueAtTime(.9, now()); g.gain.exponentialRampToValueAtTime(.001, now() + 2.6); s.connect(f); f.connect(g); g.connect(out); s.start();
      const o = ac.createOscillator(), og = ac.createGain(); o.frequency.setValueAtTime(70, now()); o.frequency.exponentialRampToValueAtTime(24, now() + 1.6); og.gain.setValueAtTime(1, now()); og.gain.exponentialRampToValueAtTime(.001, now() + 1.8); o.connect(og); og.connect(out); o.start(); o.stop(now() + 1.9); },
    fade() { out.gain.setTargetAtTime(0, now(), .3); },
    stop() { try { drone.forEach(o => o.stop()); setTimeout(() => ac.close(), 400); } catch (_) {} }
  };
}

/* ───────── styles ───────── */
const CSS = `
#sg-root{position:fixed;inset:0;z-index:2147483000;overflow:hidden;touch-action:none;cursor:crosshair;contain:strict}
#sg-root canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
#sg-field{position:absolute;inset:0;pointer-events:none}
#sg-field > *{position:absolute!important;left:0;top:0;margin:0!important;transform-origin:50% 50%;will-change:transform,opacity;pointer-events:none}
.sg-hud{position:absolute;pointer-events:none;font-family:var(--mono,"JetBrains Mono",ui-monospace,monospace);color:#F2F1EE;text-shadow:0 0 18px rgba(0,0,0,.9)}
.sg-warn{top:calc(18px + env(safe-area-inset-top,0px));left:max(18px,env(safe-area-inset-left,0px));right:max(18px,env(safe-area-inset-right,0px));display:grid;gap:6px}
.sg-warn b{font-family:var(--display,"Syne",system-ui,sans-serif);font-weight:800;font-size:clamp(1.3rem,4.4vw,2.6rem);letter-spacing:.02em;color:#FF7A3D;line-height:1.05}
.sg-warn span{font-size:clamp(.72rem,1.9vw,.9rem);color:#C9CCD2;letter-spacing:.04em}
.sg-stats{bottom:calc(18px + env(safe-area-inset-bottom,0px));left:max(18px,env(safe-area-inset-left,0px));display:grid;grid-template-columns:auto auto;gap:2px 16px;font-size:clamp(.7rem,1.8vw,.86rem);font-variant-numeric:tabular-nums}
.sg-stats i{font-style:normal;color:#8E929A;text-transform:uppercase;letter-spacing:.14em;font-size:.82em}
.sg-stats b{color:#5CD6E8;font-weight:500}
.sg-tip{bottom:calc(18px + env(safe-area-inset-bottom,0px));right:max(18px,env(safe-area-inset-right,0px));font-size:clamp(.68rem,1.7vw,.8rem);color:#9A9DA3;text-align:right;max-width:30ch}
.sg-center{inset:0;display:grid;place-items:center;text-align:center;padding-inline:max(18px,env(safe-area-inset-left,0px))}
.sg-center div{display:grid;gap:10px}
.sg-center b{font-family:var(--display,"Syne",system-ui,sans-serif);font-weight:800;font-size:clamp(1.6rem,6vw,4.2rem);line-height:1;letter-spacing:-.01em}
.sg-center span{font-size:clamp(.8rem,2.2vw,1.05rem);color:#C9CCD2}
.sg-center .big{font-size:clamp(2.4rem,11vw,7rem);color:#5CD6E8;font-variant-numeric:tabular-nums;font-family:var(--mono,monospace);font-weight:500}
.sg-hud [data-in]{animation:sgIn .5s cubic-bezier(.2,.8,.2,1) both}
@keyframes sgIn{from{opacity:0;transform:translateY(8px);filter:blur(6px)}to{opacity:1;transform:none;filter:none}}
.sg-glitch{animation:sgGlitch .09s steps(2) infinite}
@keyframes sgGlitch{0%{transform:translate(3px,-2px) skewX(2deg);filter:drop-shadow(4px 0 rgba(255,30,80,.85)) drop-shadow(-4px 0 rgba(0,230,255,.85)) hue-rotate(40deg)}100%{transform:translate(-4px,2px) skewX(-3deg);filter:drop-shadow(-5px 0 rgba(255,30,80,.85)) drop-shadow(5px 0 rgba(0,230,255,.85))}}
.sg-hide body>:not(#sg-root):not(.ambient):not(.grain):not(#sg-card){visibility:hidden!important}
#sg-card{position:fixed;inset:0;z-index:2147483001;display:grid;place-items:center;padding-block:max(20px,env(safe-area-inset-top,0px)) max(20px,env(safe-area-inset-bottom,0px));padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px));background:rgba(3,3,6,.55);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);animation:sgFade .5s both}
@keyframes sgFade{from{opacity:0}}
#sg-card .c{width:min(560px,100%);border-radius:24px;padding:clamp(22px,5vw,36px);background:linear-gradient(160deg,rgba(255,122,61,.14),rgba(92,214,232,.08) 60%,rgba(255,255,255,.03));border:1px solid rgba(255,255,255,.14);box-shadow:0 30px 90px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.12);color:#F2F1EE;display:grid;gap:16px;animation:sgPop .7s cubic-bezier(.2,1.4,.3,1) both}
@keyframes sgPop{from{opacity:0;transform:scale(.6) rotate(-4deg)}}
#sg-card .eb{font-family:var(--mono,monospace);font-size:.72rem;letter-spacing:.2em;text-transform:uppercase;color:#FF7A3D}
#sg-card h2{margin:0;font-family:var(--display,"Syne",sans-serif);font-weight:800;font-size:clamp(1.5rem,5vw,2.3rem);line-height:1.05;text-wrap:balance}
#sg-card p{margin:0;color:#C2C5CC;line-height:1.6}
#sg-card .st{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1px;background:rgba(255,255,255,.1);border-radius:14px;overflow:hidden}
#sg-card .st div{background:rgba(8,9,12,.85);padding:12px;display:grid;gap:2px}
#sg-card .st b{font-family:var(--mono,monospace);font-weight:500;font-size:clamp(1rem,3.4vw,1.3rem);color:#5CD6E8;font-variant-numeric:tabular-nums}
#sg-card .st span{font-size:.68rem;letter-spacing:.12em;text-transform:uppercase;color:#8E929A}
#sg-card .ac{display:flex;flex-wrap:wrap;gap:10px}
#sg-card button{font:600 .9rem var(--body,system-ui,sans-serif);border-radius:999px;padding:11px 18px;cursor:pointer;border:1px solid rgba(255,255,255,.18);background:transparent;color:#F2F1EE}
#sg-card button.p{background:#FF7A3D;border-color:#FF7A3D;color:#120700}
#sg-card button:focus-visible{outline:2px solid #5CD6E8;outline-offset:3px}
#sg-card small{font-family:var(--mono,monospace);color:#6E7178;font-size:.72rem}
@media (max-width:520px){.sg-tip{display:none}}
`;

/* ───────── the main event ───────── */
function launch(px, py) {
  if (running || !gateOpen()) return;
  running = true;
  const lb = document.getElementById('lightbox'); if (lb) lb.hidden = true;
  const W = innerWidth, H = innerHeight, DPR = Math.min(devicePixelRatio || 1, 2);
  const U = Math.min(W, H) / 800;                       // scale everything to the screen
  const sound = Sound();
  sound.glitch();

  let style = document.getElementById('sg-style');
  if (!style) { style = document.createElement('style'); style.id = 'sg-style'; style.textContent = CSS; document.head.appendChild(style); }

  /* 1. Snapshot every visible piece of the page into particles */
  const parts = [], MAX = 460;
  const add = (node, r, kind) => {
    node.style.width = r.width + 'px'; node.style.height = r.height + 'px'; node.style.boxSizing = 'border-box';
    parts.push({ n: node, w: r.width, h: r.height, ox: r.left + r.width / 2, oy: r.top + r.height / 2, x: 0, y: 0, vx: 0, vy: 0,
      rot: 0, vr: rand(-.04, .04), alive: true, on: false, kind, d0: 0, area: r.width * r.height });
  };
  const SKIP = /^(SCRIPT|STYLE|LINK|META|NOSCRIPT|TEMPLATE|BR|HR)$/;
  const ATOM = /^(IMG|CANVAS|SVG|VIDEO|PICTURE|INPUT|TEXTAREA|SELECT|BUTTON|A|P|LI|SMALL|B|STRONG|EM|I|SPAN|LABEL|H3|H4|H5|H6|FIGCAPTION|CODE|DT|DD)$/;
  function letters(el) {
    const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), rg = document.createRange();
    let tn;
    while ((tn = tw.nextNode())) {
      const host = tn.parentElement, cs = getComputedStyle(host), base = styleStr(cs, CH);
      let grad = null;
      if (transparent(cs.webkitTextFillColor) || transparent(cs.color)) {
        for (let g = host; g && g !== el.parentElement; g = g.parentElement) { const gs = getComputedStyle(g); if (gs.backgroundImage !== 'none') { grad = { img: gs.backgroundImage, r: g.getBoundingClientRect() }; break; } }
      }
      const txt = tn.textContent;
      for (let i = 0; i < txt.length; i++) {
        if (!txt[i].trim() || parts.length >= MAX) continue;
        rg.setStart(tn, i); rg.setEnd(tn, i + 1);
        const r = rg.getBoundingClientRect();
        if (r.width < 1 || r.bottom < 0 || r.top > H) continue;
        const s = document.createElement('span');
        s.textContent = txt[i];
        s.style.cssText = base + `line-height:${r.height}px;white-space:pre;display:block;text-align:center;letter-spacing:0;`;
        if (grad) s.style.cssText += `background-image:${grad.img};background-size:${grad.r.width}px ${grad.r.height}px;background-position:${grad.r.left - r.left}px ${grad.r.top - r.top}px;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;color:transparent;`;
        add(s, r, 'char');
      }
    }
  }
  function walk(el) {
    if (parts.length >= MAX || SKIP.test(el.tagName.toUpperCase())) return;
    if (el.id === 'gate' || el.id === 'sg-root' || el.id === 'toast' || el.id === 'lightbox' || el.id === 'spot' || el.classList.contains('ambient') || el.classList.contains('grain')) return;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < .05) return;
    const r = el.getBoundingClientRect();
    if (cs.display !== 'contents' && !(r.width > 1 && r.height > 1 && r.bottom > -10 && r.top < H + 10 && r.right > -10 && r.left < W + 10)) return;
    const tag = el.tagName.toUpperCase();
    if (/^H[12]$/.test(tag) && el.textContent.trim().length < 90) { if (hasBox(cs)) add(el.cloneNode(false), r, 'shell'); letters(el); return; }
    const directText = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
    if (ATOM.test(tag) || !el.children.length || directText) { add(deepClone(el), r, 'atom'); return; }
    if (hasBox(cs)) { const sh = el.cloneNode(false); sh.style.cssText = styleStr(cs, PROPS); sh.removeAttribute('id'); add(sh, r, 'shell'); }
    for (const c of el.children) walk(c);
  }
  for (const c of document.body.children) walk(c);
  const total = parts.length;

  /* 2. Build the stage */
  const root = document.createElement('div'); root.id = 'sg-root'; root.setAttribute('aria-hidden', 'true');
  const mkC = () => { const c = document.createElement('canvas'); c.width = W * DPR; c.height = H * DPR; const x = c.getContext('2d'); x.setTransform(DPR, 0, 0, DPR, 0, 0); return [c, x]; };
  const [vC, vx] = mkC(), [hC, hx] = mkC();
  const field = document.createElement('div'); field.id = 'sg-field';
  const hud = document.createElement('div');
  root.append(vC, field, hC, hud);
  for (const p of parts) { p.x = p.ox; p.y = p.oy; place(p, 0, 0, 1, 1, 1); field.appendChild(p.n); }
  document.body.appendChild(root);
  document.documentElement.classList.add('sg-hide');

  /* input: steer the hole, block scrolling, Esc to bail */
  const block = e => e.preventDefault();
  let steer = null;
  const mv = e => { steer = { x: e.clientX, y: e.clientY }; };
  root.addEventListener('pointermove', mv); root.addEventListener('pointerdown', mv);
  addEventListener('wheel', block, { passive: false }); addEventListener('touchmove', block, { passive: false });
  const keys = e => { if (e.key === 'Escape') { finish(true); } else if (/^(ArrowUp|ArrowDown|PageUp|PageDown|Home|End| )$/.test(e.key)) e.preventDefault(); };
  addEventListener('keydown', keys);

  /* hole state */
  const cx = W / 2, cy = H / 2;
  const hole = { x: px ?? cx, y: py ?? cy, R: 0, m: 4.3e6 };
  const R0 = 22 * clamp(U, .7, 1.4);
  let eaten = 0, peakM = hole.m, phase = 'anomaly', phaseT = 0, start = performance.now(), last = start, raf = 0, ended = false, bangT = 0;
  const sparks = [], disk = [], stars = [], waves = [];
  for (let i = 0; i < 220; i++) stars.push({ x: Math.random() * W, y: Math.random() * H, s: Math.random() * 1.4 + .2, p: Math.random() * 6 });
  for (let i = 0; i < 160; i++) disk.push({ a: Math.random() * Math.PI * 2, r: rand(1.5, 3.6), s: rand(.4, 1.6), h: Math.random() });
  for (const p of parts) { const d = Math.hypot(p.ox - hole.x, p.oy - hole.y); p.d0 = d; p.delay = d * 2.6 / Math.max(U, .6) + rand(0, 700) + (p.kind === 'shell' ? 500 : 0); p.big = p.area > W * H * .3; }

  /* HUD helpers */
  const setHud = html => { hud.innerHTML = html; };
  const fmt = n => n.toLocaleString('en-IN');
  setHud(`<div class="sg-hud sg-warn"><b data-in>⚠ Gravitational anomaly</b><span data-in style="animation-delay:.25s">Unidentified mass collapsing at (${Math.round(hole.x)}, ${Math.round(hole.y)})</span></div>`);
  setTimeout(() => { if (phase === 'anomaly') hud.querySelector('.sg-warn')?.insertAdjacentHTML('beforeend', `<span data-in>M = 4.3 × 10⁶ M☉ · r<sub>s</sub> ≈ 12.7 million km · signature matches Sagittarius A*</span>`); }, 1100);
  field.classList.add('sg-glitch'); setTimeout(() => field.classList.remove('sg-glitch'), RM ? 120 : 650);

  function place(p, x, y, sx, sy, op, phi = 0) {
    p.n.style.transform = `translate3d(${x - p.w / 2}px,${y - p.h / 2}px,0) rotate(${phi}rad) scale(${sx},${sy}) rotate(${p.rot - phi}rad)`;
    p.n.style.opacity = op;
  }
  const go = (name) => { phase = name; phaseT = performance.now(); };

  function frame() {
    if (ended) return;
    const now = performance.now();            // one clock for everything (rAF timestamps can drift from it)
    const dt = Math.min((now - last) / 16.67, 3); last = now;
    const t = now - start, pt = now - phaseT;

    /* ---------- simulation ---------- */
    if (phase === 'anomaly') {
      hole.R = R0 * smooth(700, 2300, t);
      const amp = RM ? 0 : smooth(300, 2300, t) * 3.5;
      for (const p of parts) place(p, p.ox + rand(-amp, amp), p.oy + rand(-amp, amp), 1, 1, 1);
      if (t > 2400) {
        go('feast');
        setHud(`<div class="sg-hud sg-warn"><b data-in>It's eating the page.</b><span data-in>Spaghettification in progress. Nothing escapes past the event horizon.</span></div>
          <div class="sg-hud sg-stats"><i>Swallowed</i><b id="sg-n">0 / ${total}</b><i>Mass</i><b id="sg-m">4.30 million M☉</b><i>Horizon</i><b id="sg-r">12.7 million km</b></div>
          <div class="sg-hud sg-tip">Move your cursor or finger to steer it.<br>Esc to escape (ironic, we know).</div>`);
      }
    } else if (phase === 'feast') {
      const tgt = steer || { x: cx + Math.cos(pt / 1700) * 40 * U, y: cy + Math.sin(pt / 1300) * 30 * U };
      hole.x += (tgt.x - hole.x) * .06 * dt; hole.y += (tgt.y - hole.y) * .06 * dt;
      hole.R = R0 + Math.sqrt(eaten) * 1.5 * clamp(U, .7, 1.3);
      let GM = 11000 * U * (1 + eaten * .006) * (1 + pt / 2600);
      const sink = clamp((pt - 5500) / 5000, 0, 1);             // orbits decay: nothing gets away forever
      let alive = 0;
      for (const p of parts) {
        if (!p.alive) continue; alive++;
        if (p.big) {                                           // huge backgrounds dissolve into the dark instead of flying
          const k = smooth(p.delay, p.delay + 2600, pt);
          const fx = p.ox + (hole.x - p.ox) * k * .5, fy = p.oy + (hole.y - p.oy) * k * .5;
          place(p, fx, fy, 1 - k * .7, 1 - k * .7, 1 - k);
          if (k >= 1) { p.alive = false; p.n.style.display = 'none'; eaten++; }
          continue;
        }
        if (!p.on) {
          if (pt < p.delay) { const a = RM ? 0 : 1.5; place(p, p.ox + rand(-a, a), p.oy + rand(-a, a), 1, 1, 1); continue; }
          p.on = true;
          const dx = hole.x - p.x, dy = hole.y - p.y, d = Math.hypot(dx, dy) || 1, vt = Math.sqrt(GM / d) * rand(.35, .65);
          p.vx = -dy / d * vt; p.vy = dx / d * vt;
        }
        const dx = hole.x - p.x, dy = hole.y - p.y, d2 = dx * dx + dy * dy; let d = Math.sqrt(d2) || 1;
        const a = GM / (d2 + 900 * U);
        p.vx += dx / d * a * dt; p.vy += dy / d * a * dt;
        const drag = Math.pow(.988, dt); p.vx *= drag; p.vy *= drag;
        const sp = Math.hypot(p.vx, p.vy); if (sp > 38) { p.vx *= 38 / sp; p.vy *= 38 / sp; }
        if (sink) { p.x += dx * sink * .05 * dt; p.y += dy * sink * .05 * dt; }
        p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt * (1 + 60 / (d + 30));
        const sizeK = clamp(140 / Math.max(p.w, p.h, 1), .15, 1);           // big things stretch less
        const k = clamp(Math.pow(hole.R * 4 / d, 2), 0, 1);
        const s = 1 + 7 * k * sizeK, shrink = clamp(d / (hole.R * 5), .08, 1);
        const op = clamp((d - hole.R * .7) / (hole.R * 1.4), 0, 1);
        place(p, p.x, p.y, s * shrink, shrink / Math.sqrt(s), op, Math.atan2(dy, dx));
        if (d < hole.R * .8 || pt > 15000) {
          p.alive = false; p.n.style.display = 'none'; eaten++; hole.m += 4.3e6 * .0045 * Math.sqrt(p.area / 2000 + 1);
          peakM = Math.max(peakM, hole.m); sound.tick();
          for (let i = 0; i < 6; i++) sparks.push({ x: p.x, y: p.y, vx: rand(-3, 3) + p.vy * .2, vy: rand(-3, 3) - p.vx * .2, l: 1, c: Math.random() < .5 ? '255,180,90' : '140,230,255' });
          waves.push({ r: hole.R, l: 1 });
          disk.push({ a: Math.atan2(-dy, -dx), r: rand(1.4, 2.4), s: rand(1, 2), h: Math.random() });
        }
      }
      sound.feed(clamp(eaten / Math.max(total, 1), 0, 1));
      const n = hud.querySelector('#sg-n'); if (n) { n.textContent = `${eaten} / ${total}`; hud.querySelector('#sg-m').textContent = (hole.m / 1e6).toFixed(2) + ' million M☉'; hud.querySelector('#sg-r').textContent = (hole.m * 2.953 / 1e6).toFixed(1) + ' million km'; }
      if (!alive && pt > 600) {
        go('dilation');
        setHud(`<div class="sg-hud sg-center"><div><b data-in>Time dilation</b><span data-in>Near the horizon, 1 second here is centuries out there.</span><span class="big" data-in id="sg-y">2026</span><span data-in>Outside, the year is now ↑</span></div></div>`);
      }
    } else if (phase === 'dilation') {
      hole.x += (cx - hole.x) * .05 * dt; hole.y += (cy - hole.y) * .05 * dt;
      const y = hud.querySelector('#sg-y'); if (y) y.textContent = fmt(Math.floor(2026 + Math.pow(pt / 2600, 3) * 9.4e9));
      if (pt > 2700) {
        go('evaporate'); sound.evaporate();
        setHud(`<div class="sg-hud sg-center"><div><b data-in>Hawking radiation.</b><span data-in>Given enough time, every black hole evaporates. Even this one.</span></div></div>`);
      }
    } else if (phase === 'evaporate') {
      const k = smooth(0, 2000, pt), Rmax = R0 + Math.sqrt(eaten) * 1.5 * clamp(U, .7, 1.3);
      hole.R = Rmax * (1 - k);
      for (let i = 0; i < 5 * dt; i++) { const a = Math.random() * 7; sparks.push({ x: hole.x + Math.cos(a) * hole.R, y: hole.y + Math.sin(a) * hole.R, vx: Math.cos(a) * rand(2, 9), vy: Math.sin(a) * rand(2, 9), l: 1, c: '255,255,255' }); }
      if (pt > 2100) { go('silence'); setHud(''); hole.R = 0; }
    } else if (phase === 'silence') {
      if (pt > 900) {
        go('bang'); sound.bang(); bangT = now;
        setHud(`<div class="sg-hud sg-center"><div><b data-in style="font-size:clamp(2.6rem,12vw,8rem);color:#fff;text-shadow:0 0 40px #FF7A3D">BIG BANG</b></div></div>`);
        setTimeout(() => setHud(''), 1200);
        for (const p of parts) { p.n.style.display = ''; p.bd = rand(0, 650); p.sw = rand(-160, 160) * U; p.sp = rand(-3, 3) * Math.PI; }
        for (let i = 0; i < 700; i++) { const a = Math.random() * 7, v = rand(2, 26); sparks.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1, c: ['255,255,255', '255,170,90', '140,230,255', '255,120,200'][i % 4] }); }
        waves.push({ r: 0, l: 1, big: true });
      }
    } else if (phase === 'bang') {
      let done = true;
      for (const p of parts) {
        const u = clamp((pt - 160 - p.bd) / 1300, 0, 1);
        if (u < 1) done = false;
        const e = u >= 1 ? 1 : 1 - Math.pow(2, -9 * u) * Math.cos(u * Math.PI * 2.5);
        const lx = cx + (p.ox - cx) * e, ly = cy + (p.oy - cy) * e;
        const ang = Math.atan2(p.oy - cy, p.ox - cx), bow = Math.sin(Math.PI * clamp(u, 0, 1)) * p.sw;
        p.rot = p.sp * (1 - clamp(e, 0, 1.2));
        const sc = .05 + .95 * e;
        place(p, lx - Math.sin(ang) * bow, ly + Math.cos(ang) * bow, sc, sc, clamp(u * 5, 0, 1));
      }
      if (done && pt > 2300) { for (const p of parts) { p.rot = 0; place(p, p.ox, p.oy, 1, 1, 1); } finish(false); return; }
    }

    /* ---------- render: the void, the fabric of spacetime, lensed stars ---------- */
    const dark = phase === 'anomaly' ? smooth(800, 2400, t) * .45 : phase === 'feast' ? .45 + .5 * smooth(0, 3500, now - phaseT) : phase === 'bang' ? .95 * (1 - smooth(300, 2100, now - phaseT)) : .95;
    vx.clearRect(0, 0, W, H);
    vx.fillStyle = `rgba(2,2,5,${dark})`; vx.fillRect(0, 0, W, H);
    const mK = hole.R * hole.R * 2.2;
    for (const s of stars) {
      let dx = s.x - hole.x, dy = s.y - hole.y, d = Math.hypot(dx, dy) + .01;
      const push = mK / d; const x = s.x + dx / d * push, y = s.y + dy / d * push;  // gravitational lensing pushes images outward
      vx.fillStyle = `rgba(230,236,255,${dark * (.35 + .4 * Math.sin(now / 500 + s.p) ** 2)})`; vx.fillRect(x, y, s.s, s.s);
    }
    if (hole.R > 1 && phase !== 'bang') {                         // warped spacetime grid
      const g = 44 * clamp(U, .7, 1.3), wk = hole.R * 26 * U;
      vx.strokeStyle = `rgba(92,214,232,${.16 * dark})`; vx.lineWidth = 1;
      const warp = (x, y) => { const dx = hole.x - x, dy = hole.y - y, d = Math.hypot(dx, dy) + 1, f = Math.min(wk / d, d * .92); return [x + dx / d * f, y + dy / d * f]; };
      vx.beginPath();
      for (let y = 0; y <= H + g; y += g) { for (let x = 0; x <= W + g; x += g / 2) { const [a, b] = warp(x, y); x ? vx.lineTo(a, b) : vx.moveTo(a, b); } }
      for (let x = 0; x <= W + g; x += g) { for (let y = 0; y <= H + g; y += g / 2) { const [a, b] = warp(x, y); y ? vx.lineTo(a, b) : vx.moveTo(a, b); } }
      vx.stroke();
    }

    /* ---------- render: the black hole (Gargantua-style disk) ---------- */
    hx.clearRect(0, 0, W, H);
    const R = hole.R, X = hole.x, Y = hole.y;
    if (R > .5) {
      hx.globalCompositeOperation = 'lighter';
      const glow = hx.createRadialGradient(X, Y, R * .9, X, Y, R * 6);
      glow.addColorStop(0, 'rgba(255,150,70,.55)'); glow.addColorStop(.3, 'rgba(255,90,40,.16)'); glow.addColorStop(1, 'rgba(0,0,0,0)');
      hx.fillStyle = glow; hx.beginPath(); hx.arc(X, Y, R * 6, 0, 7); hx.fill();
      const tilt = .26;
      const ring = (from, to) => {                                 // disk band between angles
        for (let i = 0; i < 3; i++) {
          hx.strokeStyle = ['rgba(255,120,50,.45)', 'rgba(255,190,110,.55)', 'rgba(255,245,220,.6)'][i];
          hx.lineWidth = R * [.9, .5, .18][i];
          hx.beginPath(); hx.ellipse(X, Y, R * 2.7, R * 2.7 * tilt, 0, from, to); hx.stroke();
        }
      };
      ring(Math.PI, Math.PI * 2);                                  // far side of the disk
      for (let i = 0; i < 2; i++) {                                // light from behind, bent over the top and under the bottom
        hx.strokeStyle = i ? 'rgba(255,230,190,.6)' : 'rgba(255,140,60,.35)'; hx.lineWidth = R * (i ? .14 : .5);
        hx.beginPath(); hx.arc(X, Y, R * (1.35 + i * .02), 0, 7); hx.stroke();
      }
      const spin = now / 1000 * (1 + eaten * .01);
      const drawDisk = front => {
        for (const d of disk) {
          const a = d.a + spin * (3 / d.r) * d.s; const sa = Math.sin(a);
          if ((sa > 0) !== front) continue;
          const x = X + Math.cos(a) * R * d.r, y = Y + sa * R * d.r * tilt;
          const dop = .55 + .45 * -Math.cos(a);                     // Doppler beaming: the approaching side is brighter
          hx.fillStyle = `rgba(255,${170 + d.h * 80 | 0},${90 + d.h * 120 | 0},${dop})`;
          hx.fillRect(x, y, 1.6 + d.h * 1.4, 1.6 + d.h * 1.4);
        }
      };
      drawDisk(false);
      hx.globalCompositeOperation = 'source-over';
      hx.fillStyle = '#000'; hx.beginPath(); hx.arc(X, Y, R, 0, 7); hx.fill();     // the shadow
      hx.globalCompositeOperation = 'lighter';
      hx.strokeStyle = 'rgba(255,240,215,.9)'; hx.lineWidth = 1.2 + Math.sin(now / 90) * .4;
      hx.beginPath(); hx.arc(X, Y, R * 1.04, 0, 7); hx.stroke();                     // photon ring
      ring(0, Math.PI);                                                              // near side crosses in front
      drawDisk(true);
      if (phase === 'feast' && Math.random() < .02 * dt) for (let s = -1; s <= 1; s += 2) for (let i = 0; i < 26; i++) sparks.push({ x: X, y: Y, vx: rand(-.8, .8), vy: s * rand(8, 20), l: 1, c: '150,220,255' });  // relativistic jets
    }
    hx.globalCompositeOperation = 'lighter';
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i]; s.x += s.vx * dt; s.y += s.vy * dt; s.vx *= .985; s.vy *= .985; s.l -= .016 * dt;
      if (s.l <= 0) { sparks.splice(i, 1); continue; }
      hx.strokeStyle = `rgba(${s.c},${s.l})`; hx.lineWidth = 1.6;
      hx.beginPath(); hx.moveTo(s.x - s.vx * 1.8, s.y - s.vy * 1.8); hx.lineTo(s.x, s.y); hx.stroke();
    }
    for (let i = waves.length - 1; i >= 0; i--) {
      const w = waves[i];
      if (w.big) {                                                   // chromatic shockwave
        w.r += 34 * dt * U + 6; w.l -= .011 * dt;
        [['255,60,90', -4], ['255,255,255', 0], ['60,220,255', 4]].forEach(([c, o]) => { hx.strokeStyle = `rgba(${c},${w.l})`; hx.lineWidth = 10 * w.l + 1; hx.beginPath(); hx.arc(cx, cy, Math.max(w.r + o, 0), 0, 7); hx.stroke(); });
      } else { w.r += 2.4 * dt; w.l -= .05 * dt; hx.strokeStyle = `rgba(255,200,140,${w.l * .6})`; hx.lineWidth = 1.5; hx.beginPath(); hx.arc(hole.x, hole.y, w.r, 0, 7); hx.stroke(); }
      if (w.l <= 0) waves.splice(i, 1);
    }
    hx.globalCompositeOperation = 'source-over';
    if (phase === 'bang') { const f = 1 - smooth(0, 650, now - bangT); if (f > 0) { hx.fillStyle = `rgba(255,252,245,${f})`; hx.fillRect(0, 0, W, H); } }
    if (!RM && phase === 'feast') { const sh = clamp(eaten / Math.max(total, 1), 0, 1) * 2.5; root.style.transform = `translate(${rand(-sh, sh)}px,${rand(-sh, sh)}px)`; } else root.style.transform = '';

    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);

  /* 3. Clean up and hand the page back */
  function finish(aborted) {
    if (ended) return; ended = true; cancelAnimationFrame(raf);
    removeEventListener('wheel', block); removeEventListener('touchmove', block); removeEventListener('keydown', keys);
    document.documentElement.classList.remove('sg-hide');
    root.style.transition = 'opacity .45s'; root.style.opacity = '0';
    setTimeout(() => root.remove(), 480);
    if (aborted) { sound.fade(); setTimeout(() => sound.stop(), 600); running = false; return; }
    setTimeout(() => { sound.fade(); setTimeout(() => sound.stop(), 900); }, 1400);
    let survived = 1; try { survived = (+localStorage.getItem('sg-survived') || 0) + 1; localStorage.setItem('sg-survived', survived); } catch (_) {}
    const secs = ((performance.now() - start) / 1000).toFixed(1);
    const card = document.createElement('div'); card.id = 'sg-card'; card.setAttribute('role', 'dialog'); card.setAttribute('aria-label', 'You survived the singularity');
    card.innerHTML = `<div class="c">
      <span class="eb">Singularity survived · #${survived}</span>
      <h2>You fed my portfolio to a black hole.</h2>
      <p>It swallowed ${total} pieces of this page, grew to ${(peakM / 1e6).toFixed(2)} million solar masses, evaporated, and a Big Bang put everything back exactly where it was. Physics is still arguing about whether that's allowed.</p>
      <div class="st"><div><b>${total}</b><span>Pieces eaten</span></div><div><b>${(peakM * 2.953 / 1e6).toFixed(1)}M km</b><span>Peak horizon</span></div><div><b>${secs}s</b><span>Inside</span></div></div>
      <p style="font-size:.92rem">If you'll build something this unnecessary for fun, imagine what I'll build for your product.</p>
      <div class="ac"><button class="p" type="button" id="sg-hire">Let's build something</button><button type="button" id="sg-again">Do it again</button><button type="button" id="sg-close">Back to the site</button></div>
      <small>Tip: type "blackhole" anywhere, or tap the telescope five times.</small></div>`;
    document.body.appendChild(card);
    const close = () => { card.remove(); removeEventListener('keydown', esc); running = false; };
    const esc = e => { if (e.key === 'Escape') close(); };
    addEventListener('keydown', esc);
    card.addEventListener('click', e => { if (e.target === card) close(); });
    card.querySelector('#sg-close').onclick = close;
    card.querySelector('#sg-again').onclick = () => { close(); setTimeout(() => launch(), 250); };
    card.querySelector('#sg-hire').onclick = () => { close(); const c = document.getElementById('contact'); c && c.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); };
    card.querySelector('#sg-again').focus();
  }
}

window.singularity = () => launch();   // for the curious who read the console

/* ───────── the DOOM button ───────── */
const DOOM_CSS = `
.doom{position:fixed;left:max(18px,env(safe-area-inset-left,0px));bottom:calc(18px + env(safe-area-inset-bottom,0px));z-index:90;display:inline-flex;align-items:center;gap:10px;padding:8px 16px 8px 8px;border-radius:999px;border:1px solid rgba(255,70,70,.45);background:rgba(20,4,6,.82);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);color:#FFD9D9;font:700 .8rem var(--mono,ui-monospace,monospace);letter-spacing:.12em;text-transform:uppercase;cursor:pointer;box-shadow:0 0 0 0 rgba(255,50,50,.5),0 10px 30px rgba(0,0,0,.45);animation:doomPulse 2.2s infinite;transition:transform .2s}
.doom:hover{transform:scale(1.06)}
.doom:focus-visible{outline:2px solid #FF4D4D;outline-offset:3px}
.doom .core{width:30px;height:30px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#FF8A8A,#E01010 45%,#5A0000 100%);box-shadow:inset 0 -3px 6px rgba(0,0,0,.5),0 0 16px rgba(255,40,40,.8);display:grid;place-items:center;color:#fff;font-size:.95rem}
.doom.armed{animation:doomShake .08s infinite;background:#3A0000;border-color:#FF4D4D}
.doom small{display:block;font-size:.6rem;letter-spacing:.1em;color:#FF8C8C;font-weight:500}
@keyframes doomPulse{0%{box-shadow:0 0 0 0 rgba(255,50,50,.55),0 10px 30px rgba(0,0,0,.45)}70%{box-shadow:0 0 0 14px rgba(255,50,50,0),0 10px 30px rgba(0,0,0,.45)}100%{box-shadow:0 0 0 0 rgba(255,50,50,0),0 10px 30px rgba(0,0,0,.45)}}
@keyframes doomShake{0%{transform:translate(1px,-1px) rotate(-2deg)}100%{transform:translate(-2px,1px) rotate(2deg)}}
@media (prefers-reduced-motion:reduce){.doom,.doom.armed{animation:none}}
`;
function doomButton() {
  if (document.querySelector('.doom')) return;
  const s = document.createElement('style'); s.textContent = DOOM_CSS; document.head.appendChild(s);
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'doom'; b.setAttribute('aria-label', 'Doom button: unleashes a black hole on this page');
  b.innerHTML = '<span class="core" aria-hidden="true">☢</span><span><span class="t">Don\'t press</span><small>doom button</small></span>';
  document.body.appendChild(b);
  const t = b.querySelector('.t');
  const lines = ["Don't press", 'Seriously?', 'Last warning'];
  let i = 0, timer = 0, counting = false;
  const reset = () => { i = 0; counting = false; t.textContent = lines[0]; b.classList.remove('armed'); };
  b.onclick = () => {
    if (running || counting) return;
    clearTimeout(timer);
    if (i < 2) { t.textContent = lines[++i]; b.classList.add('armed'); timer = setTimeout(reset, 2600); return; }
    counting = true;
    let n = 3;
    const tick = () => {
      if (n === 0) { t.textContent = 'Goodbye'; const r = b.getBoundingClientRect(); setTimeout(() => { launch(r.left + r.width / 2, r.top + r.height / 2); reset(); }, 300); return; }
      t.textContent = 'Doom in ' + n--; timer = setTimeout(tick, 600);
    };
    tick();
  };
}
const startDoom = () => {
  const g = document.getElementById('gate');
  if (gateOpen()) return doomButton();
  new MutationObserver((_, o) => { if (gateOpen()) { o.disconnect(); doomButton(); } }).observe(g, { attributes: true });
};
document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', startDoom) : startDoom();
})();
