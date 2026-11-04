/*  Messages → Shreyansh's inbox.
    Any <form data-send> on the site is delivered by email through FormSubmit (no backend needed).
    Also adds a floating "Message me" button that opens a quick message panel on every page.
    First-time setup: the very first message triggers a one-time "Activate form" email from FormSubmit. Click it once. */
(() => {
'use strict';
const INBOX = 'shreyanshnandanshukla18@gmail.com';
const ENDPOINT = 'https://formsubmit.co/ajax/' + INBOX;

const CSS = `
.msg-fab{position:fixed;right:max(18px,env(safe-area-inset-right,0px));bottom:calc(18px + env(safe-area-inset-bottom,0px));z-index:90;display:inline-flex;align-items:center;gap:10px;padding:12px 18px 12px 14px;border-radius:999px;border:1px solid var(--glass-edge,rgba(255,255,255,.14));background:linear-gradient(100deg,var(--ember,#FF7A3D),#FF9F5A);color:#160A04;font:700 .92rem var(--body,system-ui,sans-serif);cursor:pointer;box-shadow:0 12px 40px rgba(255,122,61,.35);transition:transform .25s}
.msg-fab:hover{transform:translateY(-3px)}
.msg-fab svg{width:20px;height:20px}
.msg-fab .ping{position:absolute;top:-3px;right:-3px;width:12px;height:12px;border-radius:50%;background:var(--ok,#5FD39A);border:2px solid var(--bg,#050506)}
.msg-panel{position:fixed;right:max(16px,env(safe-area-inset-right,0px));bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:91;width:min(380px,calc(100vw - 32px));max-height:calc(100dvh - 120px);overflow:auto;border-radius:22px;padding:22px;background:var(--bg-2,#0B0C0E);border:1px solid var(--glass-edge,rgba(255,255,255,.14));box-shadow:0 30px 80px rgba(0,0,0,.55);color:var(--fg,#F2F1EE);transform-origin:100% 100%;animation:msgIn .35s cubic-bezier(.2,1.2,.3,1)}
@keyframes msgIn{from{opacity:0;transform:scale(.85) translateY(10px)}}
.msg-panel h3{margin:0;font-family:var(--display,system-ui,sans-serif);font-size:1.35rem;font-weight:800}
.msg-panel .sub{margin:4px 0 14px;color:var(--muted,#9A9DA3);font-size:.9rem}
.msg-panel .x{position:absolute;top:14px;right:14px;width:34px;height:34px;border-radius:50%;border:1px solid var(--line,rgba(255,255,255,.09));background:transparent;color:var(--fg,#F2F1EE);cursor:pointer;font-size:1.1rem}
.sendform{display:grid;gap:12px}
.sendform > label,.sendform :not(.chips) > label{display:grid;gap:6px;font-size:.78rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--muted,#9A9DA3)}
.sendform input,.sendform textarea,.sendform select{font:500 1rem var(--body,system-ui,sans-serif);color:var(--fg,#F2F1EE);background:var(--glass,rgba(255,255,255,.045));border:1px solid var(--line,rgba(255,255,255,.12));border-radius:12px;padding:12px 14px;width:100%;text-transform:none;letter-spacing:0;transition:border-color .2s,box-shadow .2s}
.sendform textarea{min-height:110px;resize:vertical}
.sendform input:focus,.sendform textarea:focus,.sendform select:focus{outline:none;border-color:var(--ember,#FF7A3D);box-shadow:0 0 0 3px var(--ember-soft,rgba(255,122,61,.16))}
.sendform .hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}
.sendform .status{font-size:.88rem;min-height:1.3em;margin:0}
.sendform .status.err{color:#FF6B6B}.sendform .status.ok{color:var(--ok,#5FD39A)}
.sendform button[type=submit]{justify-self:start}
.sendform button[disabled]{opacity:.6;cursor:progress}
.sent{display:grid;gap:10px;justify-items:start;padding:8px 0}
.sent .tick{width:54px;height:54px;border-radius:50%;display:grid;place-items:center;background:rgba(95,211,154,.14);color:var(--ok,#5FD39A);font-size:1.6rem;animation:msgIn .5s cubic-bezier(.2,1.6,.3,1)}
.sent b{font-family:var(--display,system-ui,sans-serif);font-size:1.3rem}
.sent p{margin:0;color:var(--muted,#9A9DA3)}
@media (max-width:520px){.msg-fab .lbl{display:none}.msg-fab{padding:14px}}
`;
const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);

function wire(form) {
  if (form.__wired) return; form.__wired = true;
  form.classList.add('sendform');
  form.setAttribute('novalidate', '');
  if (!form.querySelector('.hp')) form.insertAdjacentHTML('afterbegin', '<input class="hp" type="text" name="_honey" tabindex="-1" autocomplete="off" aria-hidden="true">');
  let status = form.querySelector('.status');
  if (!status) { status = document.createElement('p'); status.className = 'status'; status.setAttribute('role', 'status'); form.appendChild(status); }
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const fd = new FormData(form);
    if (fd.get('_honey')) return;                                   // bots fill hidden fields
    const name = (fd.get('name') || '').toString().trim(), email = (fd.get('email') || '').toString().trim();
    const msg = (fd.get('message') || '').toString().trim();
    status.className = 'status err';
    if (!name) { status.textContent = 'Add your name so I know who to reply to.'; form.querySelector('[name=name]')?.focus(); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { status.textContent = 'That email looks incomplete. Check it so my reply reaches you.'; form.querySelector('[name=email]')?.focus(); return; }
    if (msg.length < 5) { status.textContent = 'Write a line or two about what you need.'; form.querySelector('[name=message]')?.focus(); return; }
    const data = {};
    for (const [k, v] of fd.entries()) { if (k === '_honey') continue; data[k] = data[k] ? data[k] + ', ' + v : v; }
    data._subject = form.dataset.subject || `New message from ${name} · portfolio`;
    data._template = 'table'; data._captcha = 'false'; data._replyto = email;
    data.page = location.pathname.split('/').pop() || 'index.html';
    const btn = form.querySelector('button[type=submit]'), label = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = 'Sending…'; }
    status.className = 'status'; status.textContent = '';
    try {
      const r = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || j.success === 'false' || j.success === false) throw new Error(j.message || 'send failed');
      const done = form.dataset.done || "Sent. I'll reply to your email within a day.";
      form.innerHTML = `<div class="sent"><span class="tick">✓</span><b>Message sent</b><p>${done}</p></div>`;
    } catch (err) {
      if (btn) { btn.disabled = false; btn.textContent = label; }
      status.className = 'status err';
      status.innerHTML = `Couldn't send right now. Email me directly at <b>${INBOX}</b> and I'll pick it up.`;
    }
  });
}

/* floating quick-message button */
function fab() {
  if (document.querySelector('.msg-fab')) return;
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'msg-fab'; b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-label', 'Message Shreyansh');
  b.innerHTML = '<span class="ping" aria-hidden="true"></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8.5 8.5 0 0 1-12.4 7.6L3 21l1.4-5.6A8.5 8.5 0 1 1 21 12z"/></svg><span class="lbl">Message me</span>';
  document.body.appendChild(b);
  let panel = null;
  const close = () => { panel?.remove(); panel = null; b.setAttribute('aria-expanded', 'false'); b.focus(); };
  b.onclick = () => {
    if (panel) return close();
    panel = document.createElement('div'); panel.className = 'msg-panel'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Send a message');
    panel.innerHTML = `<button class="x" type="button" aria-label="Close">×</button><h3>Say hi 👋</h3><p class="sub">Goes straight to my inbox. I reply within a day.</p>
      <form data-send data-subject="Quick message · portfolio">
        <label>Your name<input name="name" id="qm-name" autocomplete="name" required></label>
        <label>Your email<input name="email" id="qm-email" type="email" autocomplete="email" required></label>
        <label>Message<textarea name="message" id="qm-msg" required placeholder="Project idea, internship, or just hello"></textarea></label>
        <button class="btn primary" type="submit">Send message</button>
      </form>`;
    document.body.appendChild(panel); b.setAttribute('aria-expanded', 'true');
    panel.querySelector('.x').onclick = close;
    wire(panel.querySelector('form'));
    panel.querySelector('input[name=name]').focus();
  };
  addEventListener('keydown', e => { if (e.key === 'Escape' && panel) close(); });
}

const init = () => {
  document.querySelectorAll('form[data-send]').forEach(wire);
  const gate = document.getElementById('gate');
  const show = () => fab();
  if (!gate || gate.hidden || gate.classList.contains('open')) show();
  else new MutationObserver((_, o) => { if (gate.classList.contains('open') || gate.hidden) { o.disconnect(); show(); } }).observe(gate, { attributes: true });
};
document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
})();
