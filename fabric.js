/* Spacetime fabric: a 3D grid behind the whole site that sinks under the cursor like stretched cloth.
   The dip follows the pointer, moving fast sends ripples out, and a click drops a wave.
   Scrolling slides the grid underneath, so the page feels like it flies over it.
   Plain lines only: no glow, no bloom. Pauses when nothing is moving. */
import * as THREE from "three";

const canvas = document.getElementById("fabric");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const coarse = matchMedia("(pointer: coarse)").matches;

let renderer = null;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "low-power" }); }
catch (e) { canvas.remove(); }

if (renderer) {
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, coarse ? 1.5 : 2));
  renderer.setClearColor("#060608", 1);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog("#060608", 9, 34);
  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);

  /* the grid */
  const NX = coarse ? 70 : 120, NZ = coarse ? 64 : 100, S = 0.5;
  const N = NX * NZ, X0 = -(NX - 1) * S / 2, Z0 = 15;
  const pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
  const h = new Float32Array(N), v = new Float32Array(N);
  const bx = new Float32Array(N), bz = new Float32Array(N);
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const k = j * NX + i; bx[k] = X0 + i * S; bz[k] = Z0 - j * S;
  }
  const idx = [];
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const k = j * NX + i;
    if (i < NX - 1) idx.push(k, k + 1);
    if (j < NZ - 1) idx.push(k, k + NX);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  geo.setIndex(idx);
  const grid = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ vertexColors: true, fog: true }));
  scene.add(grid);

  /* pointer → point on the fabric */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3();
  let px = 0.5, py = 0.5, inside = false, cx = 0, cz = 0, hasHit = false, scrollOff = 0, lastScroll = scrollY, camX = 0;
  let running = false, quiet = 0, gateUp = !!document.getElementById("gate") && !document.getElementById("gate").hidden;

  function project() {
    ndc.set(px * 2 - 1, -(py * 2 - 1));
    ray.setFromCamera(ndc, camera);
    hasHit = !!ray.ray.intersectPlane(plane, hit);
    if (hasHit) { cx = hit.x; cz = hit.z; }
  }
  function impulse(x, z, amount, radius) {
    const r2 = radius * radius;
    for (let k = 0; k < N; k++) {
      const dx = bx[k] - x, dz = bz[k] + scrollOff - z, d2 = dx * dx + dz * dz;
      if (d2 < r2 * 6) v[k] -= amount * Math.exp(-d2 / r2);
    }
  }

  addEventListener("pointermove", e => { px = e.clientX / innerWidth; py = e.clientY / innerHeight; inside = true; kick(); }, { passive: true });
  addEventListener("pointerdown", e => {
    px = e.clientX / innerWidth; py = e.clientY / innerHeight; inside = true; project();
    if (hasHit && !reduce) impulse(cx, cz, 0.55, 1.1);
    kick();
  }, { passive: true });
  document.addEventListener("pointerleave", () => { inside = false; kick(); });
  addEventListener("blur", () => { inside = false; });
  addEventListener("scroll", () => { kick(); }, { passive: true });
  document.addEventListener("gate:opened", () => { gateUp = true; });
  document.addEventListener("gate:closed", () => { gateUp = false; kick(); });
  document.addEventListener("visibilitychange", kick);

  function resize() {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.fov = innerWidth < 700 ? 68 : 55;
    camera.updateProjectionMatrix();
    kick(true);
  }
  addEventListener("resize", resize);

  const base = new THREE.Color("#23232B"), deep = new THREE.Color("#3F6BFF"), c = new THREE.Color();
  function step() {
    /* scroll slides the grid toward the viewer; wrap by one cell so it loops */
    const sy = scrollY, ds = sy - lastScroll; lastScroll = sy;
    scrollOff = (((sy * 0.006) % S) + S) % S;
    if (Math.abs(ds) > 0 && !reduce) quiet = 0;

    camX += ((px - 0.5) * 0.8 - camX) * 0.05;
    camera.position.set(camX, 4.8, 10);
    camera.lookAt(camX * 0.5, -2.4, -5);
    project();

    const wellOn = inside && hasHit && !reduce;
    const D = 2.1, R2 = 3.2;
    let energy = 0;
    for (let j = 1; j < NZ - 1; j++) {
      for (let i = 1; i < NX - 1; i++) {
        const k = j * NX + i;
        let target = 0;
        if (wellOn) {
          const dx = bx[k] - cx, dz = bz[k] + scrollOff - cz, d2 = dx * dx + dz * dz;
          if (d2 < R2 * 9) target = -D * Math.exp(-d2 / R2);
        }
        const lap = h[k - 1] + h[k + 1] + h[k - NX] + h[k + NX] - 4 * h[k];
        v[k] = (v[k] + lap * 0.16 + (target - h[k]) * 0.07) * 0.9;
      }
    }
    for (let k = 0; k < N; k++) {
      h[k] += v[k];
      energy += Math.abs(v[k]);
      const k3 = k * 3;
      pos[k3] = bx[k]; pos[k3 + 1] = h[k]; pos[k3 + 2] = bz[k] + scrollOff;
      const t = Math.min(1, Math.max(0, -h[k] / 1.3));
      c.copy(base).lerp(deep, t * 0.85);
      const lift = 1 + t * 0.9;
      col[k3] = c.r * lift; col[k3 + 1] = c.g * lift; col[k3 + 2] = c.b * lift;
    }
    geo.attributes.position.needsUpdate = true;
    geo.attributes.color.needsUpdate = true;
    renderer.render(scene, camera);
    return energy;
  }

  let lastPx = -1, lastPy = -1;
  function frame() {
    if (document.hidden || gateUp) { running = false; return; }
    const e = step();
    const moved = px !== lastPx || py !== lastPy; lastPx = px; lastPy = py;
    quiet = (moved || e > 0.5) ? 0 : quiet + 1;
    if (quiet > 90) { running = false; return; }   // settled: stop drawing until something moves
    requestAnimationFrame(frame);
  }
  function kick(force) {
    if (reduce) { if (force || !running) step(); return; }
    quiet = 0;
    if (!running && !document.hidden && !gateUp) { running = true; requestAnimationFrame(frame); }
  }
  resize();
  step();
}
