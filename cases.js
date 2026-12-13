/* Case studies. Each one opens in a side panel while the 3D camera flies to that project's planet.
   Links like /#case/jevani open a case directly, so a single case study can be shared. */
(function () {
  "use strict";

  const CASES = {
    jevani: {
      name: "Jevani",
      tag: "Healthcare, made simple",
      facts: [["Role", "Founder, built it end to end"], ["Status", "Live, clinic platform rolling out"], ["Runs on", "Web and Android"]],
      problem: "In most Indian clinics, booking a doctor still means a phone call and a paper register, and your medical history lives in a folder at home. Clinics run several doctors and a front desk on tools that were never built for them, and in an emergency nobody can see what matters about you.",
      built: [
        "People book a doctor in a few taps, without needing a Jevani account first.",
        "Health records and documents live in one place. Upload a report and AI reads it and summarises it in plain language.",
        "An emergency card and emergency modes put the essentials in front of whoever is helping you.",
        "Clinics get a workspace for their doctors and front-desk staff, sold as a subscription.",
        "The same product runs on the web and as an Android app."
      ],
      diagram: {
        h: 340,
        nodes: [
          { id: "web", x: 20, y: 20, w: 220, t: "Web app", s: "React + Vite, on Netlify" },
          { id: "app", x: 280, y: 20, w: 220, t: "Android app", s: "React Native + Expo" },
          { id: "db", x: 20, y: 140, w: 280, t: "Supabase", s: "Postgres, auth, storage, access per role" },
          { id: "pay", x: 330, y: 140, w: 170, t: "Clinic's gateway", s: "The clinic's own account" },
          { id: "ai", x: 20, y: 262, w: 200, t: "Gemini", s: "Reads uploaded documents" },
          { id: "stg", x: 260, y: 262, w: 240, t: "Staging project", s: "Migrations are tested here first" }
        ],
        edges: [["web", "db"], ["app", "db"], ["app", "pay", "pays the clinic"], ["db", "ai", "documents"], ["stg", "db", "after testing"]]
      },
      decisions: [
        ["Jevani never touches the money.", "Payments go straight to each clinic's own gateway. There are no payouts to reconcile and no funds held on anyone's behalf, which keeps the platform simple and out of the money flow. The first version is pay at the clinic; online payments come next."],
        ["A doctor can belong to many clinics.", "A clinic is an organisation with its own doctors and front desk, and the doctor-to-clinic link is many-to-many from day one, because that is how doctors actually work."],
        ["One backend for web and Android.", "Both apps share one Supabase project and one repository, so a feature or a fix lands on both and the data model can't drift apart."],
        ["Staging before production, every time.", "Every database migration runs on a separate staging project first and reaches production only after it has been checked there."],
        ["The emergency card stays separate from government health IDs.", "It carries only what a responder needs, without tying the card to an ABHA ID."]
      ],
      next: "Clinics use it free during launch while pricing is finalised. Next come online payments, AI voice calls that confirm and remind people before appointments, and an assistant that helps doctors with diagnosis and prescriptions.",
      stack: "React, Vite, Supabase (Postgres, auth, storage), Gemini, React Native, Expo, EAS, Netlify.",
      links: [["Open the live app", "https://jevani-app.netlify.app"]]
    },

    avlokan: {
      name: "Avlokan",
      tag: "Divya Drishti for every city",
      facts: [["Role", "Built solo"], ["Status", "Being built, starting with Indore"], ["Kind", "Machine learning on satellite imagery"]],
      problem: "Illegal construction, especially in places inspectors rarely visit, and early signs of floods and landslides are usually noticed only after the damage is done. Satellite imagery already sees all of it, every few days.",
      built: [
        "Models that look at the same areas over time and flag new construction, flooding and landslide risk.",
        "Findings are stored per area: what changed, where it is and how serious it looks.",
        "An admin panel shows each area with prevention and caution guidance.",
        "Alerts go to the officials who can act on them, not only to a dashboard."
      ],
      diagram: {
        h: 330,
        nodes: [
          { id: "sat", x: 20, y: 20, w: 220, t: "Satellite imagery", s: "Same areas, over time" },
          { id: "ml", x: 280, y: 20, w: 220, t: "Detection models", s: "Construction, flood, landslide" },
          { id: "find", x: 280, y: 140, w: 220, t: "Findings by area", s: "What changed and how risky" },
          { id: "panel", x: 20, y: 140, w: 220, t: "Admin panel", s: "Guidance for each area" },
          { id: "alert", x: 20, y: 260, w: 220, t: "Alerts to officials", s: "The people who can act" }
        ],
        edges: [["sat", "ml"], ["ml", "find"], ["find", "panel"], ["panel", "alert"]]
      },
      decisions: [
        ["One city first.", "Starting with Indore keeps the data, the ground truth and the people to talk to within reach, so the models can be checked against what is actually on the ground."],
        ["Change over time, not single photos.", "A building is suspicious when it appears; a lake is worrying when it grows. Comparing the same place across dates is what turns imagery into a signal."],
        ["Alerts reach someone who can act.", "A finding nobody sees is wasted, so the output is an alert to an official, with the dashboard as the place to dig in."]
      ],
      next: "Getting detection reliable for Indore, then adding cities.",
      stack: "Python, computer vision models, satellite imagery, Azure.",
      links: [["Code on GitHub", "https://github.com/shreyanshnshukla/avlokan"]]
    },

    eatatezz: {
      name: "EatAtEzz",
      tag: "Easy to find out what to eat",
      facts: [["Role", "Building the platform"], ["Status", "Web app being built, Lucknow first"], ["Kind", "Food discovery"]],
      problem: "The best street food in an Indian city lives in word of mouth. Listing apps cover restaurants, not the stall with a queue outside it at 9 pm.",
      built: [
        "A map of street food vendors that anyone can browse and review.",
        "Vendors claim their own listing, so the details come from the person running the stall.",
        "Food bloggers publish Food Playlists: curated trails people can follow.",
        "Launching in Lucknow on a data model built for many cities."
      ],
      diagram: {
        h: 330,
        nodes: [
          { id: "u", x: 20, y: 20, w: 150, t: "Visitors", s: "Find and review" },
          { id: "v", x: 185, y: 20, w: 150, t: "Vendors", s: "Claim their stall" },
          { id: "b", x: 350, y: 20, w: 150, t: "Food bloggers", s: "Publish playlists" },
          { id: "web", x: 110, y: 140, w: 300, t: "Next.js web app", s: "TypeScript, Tailwind" },
          { id: "db", x: 20, y: 260, w: 230, t: "Supabase", s: "Cities, vendors, reviews, claims" },
          { id: "map", x: 270, y: 260, w: 230, t: "Leaflet + OpenStreetMap", s: "Open map data, no paid API" }
        ],
        edges: [["u", "web"], ["v", "web"], ["b", "web"], ["web", "db"], ["web", "map"]]
      },
      decisions: [
        ["Multi-city from day one.", "Launch is one city, but every vendor, review and playlist belongs to a city in the schema, so a new city is data, not a rewrite."],
        ["Open maps instead of a paid API.", "Leaflet with OpenStreetMap keeps the map free to run while traffic grows."],
        ["Vendors own their listing.", "A claim flow lets the person behind the stall keep the details right."],
        ["Web first, then the app.", "The web app proves the idea quickly; the mobile app follows on the same backend."]
      ],
      next: "Finishing the web app for the Lucknow launch, then a simple dark-theme mobile app.",
      stack: "Next.js, TypeScript, Tailwind, Supabase, Leaflet, OpenStreetMap.",
      links: [["Code on GitHub", "https://github.com/shreyanshnshukla/EatAtEzz"]]
    },

    sopi: {
      name: "SopiAi",
      tag: "A voice-controlled desktop agent",
      facts: [["Role", "Built solo"], ["Status", "Personal tool, code private"], ["Runs on", "My Windows laptop"]],
      problem: "I wanted to run my laptop by talking to it: open and control apps, and message people on WhatsApp, without touching the keyboard.",
      built: [
        "Sopi listens, turns speech into text and uses Gemini to work out what I asked.",
        "An action layer carries it out: opening and controlling apps, system actions, and WhatsApp messages to my contacts.",
        "The interface is a slow particle field that reacts while Sopi listens and answers."
      ],
      diagram: {
        h: 220,
        nodes: [
          { id: "mic", x: 20, y: 20, w: 140, t: "Microphone", s: "My voice" },
          { id: "stt", x: 190, y: 20, w: 140, t: "Speech to text", s: "" },
          { id: "llm", x: 360, y: 20, w: 140, t: "Gemini", s: "What did I ask?" },
          { id: "act", x: 300, y: 140, w: 200, t: "Action layer", s: "Apps, system, WhatsApp" },
          { id: "ui", x: 20, y: 140, w: 220, t: "Particle interface", s: "Listening and replying" }
        ],
        edges: [["mic", "stt"], ["stt", "llm"], ["llm", "act"], ["act", "ui", "result"]]
      },
      decisions: [
        ["Full access, so it stays private.", "Sopi acts without asking for permission each time, which is what makes it fast. That is only acceptable on my own machine, so the code and any demo stay private."],
        ["Speed over ceremony.", "Answers need to feel instant, so the model choice and the action layer are tuned for fast replies."]
      ],
      next: "Wider control over the laptop and faster replies.",
      stack: "Python, speech recognition, Gemini, desktop automation.",
      links: []
    }
  };
  const ORDER = ["jevani", "avlokan", "eatatezz", "sopi"];

  /* ---------- a small SVG diagram renderer ---------- */
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  function edgePoint(n, tx, ty) {
    const H = 56, cx = n.x + n.w / 2, cy = n.y + H / 2, dx = tx - cx, dy = ty - cy;
    const sx = dx ? (n.w / 2) / Math.abs(dx) : Infinity, sy = dy ? (H / 2) / Math.abs(dy) : Infinity, s = Math.min(sx, sy);
    return [cx + dx * s, cy + dy * s];
  }
  function diagram(d, label) {
    const H = 56, byId = {};
    d.nodes.forEach(n => byId[n.id] = n);
    let out = `<svg class="dia" viewBox="0 0 520 ${d.h}" role="img" aria-label="${esc(label)}"><defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#9A9AA4"/></marker></defs>`;
    d.edges.forEach(([a, b, l]) => {
      const A = byId[a], B = byId[b];
      const [x1, y1] = edgePoint(A, B.x + B.w / 2, B.y + H / 2), [x2, y2] = edgePoint(B, A.x + A.w / 2, A.y + H / 2);
      const ux = x2 - x1, uy = y2 - y1, len = Math.hypot(ux, uy) || 1, gap = 4;
      out += `<line x1="${(x1 + ux / len * gap).toFixed(1)}" y1="${(y1 + uy / len * gap).toFixed(1)}" x2="${(x2 - ux / len * gap).toFixed(1)}" y2="${(y2 - uy / len * gap).toFixed(1)}" marker-end="url(#ar)"/>`;
      if (l) out += `<text class="el" x="${((x1 + x2) / 2 + 6).toFixed(1)}" y="${((y1 + y2) / 2 - 4).toFixed(1)}">${esc(l)}</text>`;
    });
    d.nodes.forEach(n => {
      out += `<rect x="${n.x}" y="${n.y}" width="${n.w}" height="${H}" rx="4"/><text class="nt" x="${n.x + 12}" y="${n.y + (n.s ? 24 : 33)}">${esc(n.t)}</text>`;
      if (n.s) out += `<text class="ns" x="${n.x + 12}" y="${n.y + 42}">${esc(n.s)}</text>`;
    });
    return out + "</svg>";
  }

  /* ---------- the panel ---------- */
  const panel = document.getElementById("case"), body = document.getElementById("caseBody"), closeBtn = document.getElementById("caseClose");
  let current = null, opener = null;

  function render(id) {
    const c = CASES[id], i = ORDER.indexOf(id), nextId = ORDER[(i + 1) % ORDER.length];
    body.innerHTML =
      `<p class="note">Case study</p><h2 id="caseTitle">${esc(c.name)}</h2><p class="case-tag">${esc(c.tag)}</p>` +
      `<dl class="case-facts">${c.facts.map(f => `<div><dt>${esc(f[0])}</dt><dd>${esc(f[1])}</dd></div>`).join("")}</dl>` +
      `<h3>The problem</h3><p>${esc(c.problem)}</p>` +
      `<h3>What I built</h3><ul>${c.built.map(b => `<li>${esc(b)}</li>`).join("")}</ul>` +
      `<h3>How it fits together</h3>${diagram(c.diagram, "Architecture of " + c.name)}` +
      `<h3>Decisions and trade-offs</h3><ol class="decisions">${c.decisions.map(d => `<li><b>${esc(d[0])}</b> ${esc(d[1])}</li>`).join("")}</ol>` +
      `<h3>What's next</h3><p>${esc(c.next)}</p>` +
      `<h3>Stack</h3><p class="muted">${esc(c.stack)}</p>` +
      `<div class="case-links">${c.links.map(l => `<a class="btn ghost sm" href="${esc(l[1])}" target="_blank" rel="noopener">${esc(l[0])}</a>`).join("")}` +
      `<button class="btn primary sm" type="button" data-next="${nextId}">Next: ${esc(CASES[nextId].name)}</button></div>`;
    body.querySelector("[data-next]").onclick = () => open(nextId, true);
  }

  function open(id, swap) {
    if (!CASES[id]) return;
    if (!swap) opener = document.activeElement;
    current = id; render(id);
    panel.hidden = false; panel.scrollTop = 0;
    requestAnimationFrame(() => panel.classList.add("open"));
    document.body.classList.add("case-open");
    document.dispatchEvent(new CustomEvent("case:open", { detail: id }));
    if (location.hash !== "#case/" + id) history.replaceState(null, "", "#case/" + id);
    closeBtn.focus({ preventScroll: true });
  }
  function close() {
    if (!current) return;
    current = null; panel.classList.remove("open");
    document.body.classList.remove("case-open");
    document.dispatchEvent(new Event("case:close"));
    if (location.hash.startsWith("#case/")) history.replaceState(null, "", location.pathname + location.search);
    setTimeout(() => { if (!current) panel.hidden = true; }, 350);
    if (opener && opener.focus) opener.focus({ preventScroll: true });
  }

  closeBtn.onclick = close;
  addEventListener("keydown", e => { if (e.key === "Escape" && current) { e.stopPropagation(); close(); } }, true);
  document.querySelectorAll("[data-case]").forEach(b => b.addEventListener("click", () => open(b.dataset.case)));
  window.__case = open;

  /* open from a shared link once the visitor is through the fruit gate */
  function fromHash() { const m = location.hash.match(/^#case\/(\w+)/); if (m && CASES[m[1]]) open(m[1]); }
  const gate = document.getElementById("gate");
  if (gate && !gate.hidden) document.addEventListener("gate:closed", fromHash, { once: true }); else fromHash();
  addEventListener("hashchange", () => { const m = location.hash.match(/^#case\/(\w+)/); if (m && CASES[m[1]] && m[1] !== current) open(m[1]); });
})();
