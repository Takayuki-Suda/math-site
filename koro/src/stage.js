// 戦いの舞台（立体）：ころべこが とびかかる・ころぶ・起きる
import * as K from './kit.js'; import { bossModel } from './boss3.js';
const { M, PI, ball, mesh, beko, mochi, standee, clamp, mix } = K; const E = u => (u = clamp(u, 0, 1), u * u * (3 - 2 * u));
let R = null; // 描画の道具は1つだけ作って使い回す
export function stage(host, o) {
  if (!R) { const c = document.createElement('canvas'); c.className = 'k3'; R = { c, ren: K.renderer(c) }; } const { c, ren } = R; host.insertBefore(c, host.firstChild);
  const sc = new K.Scene(), cam = new K.PerspectiveCamera(30, 1, .5, 60), key = K.lights(sc, 4.6, 1024); key.position.set(-3, 8, 6);
  const fl = mesh(new K.CylinderGeometry(2.75, 2.9, .3, 64), M(o.boss ? 0xffdf3d : 0x9be07a, .8), 0, -.15, 0, false); fl.scale.z = .62; const f2 = mesh(new K.CylinderGeometry(2.8, 2.5, .35, 64), M(o.boss ? 0xc98a12 : 0xa9713f, .9), 0, -.47, 0, false); f2.scale.z = .62; sc.add(fl, f2);
  const X0 = o.boss ? -1.75 : -1.5, X1 = o.boss ? .95 : 1.35; let H3 = null; const hero = new K.Group(); if (o.hero === 'koro' || o.hero === 'siro') { H3 = beko(o.hero === 'siro'); H3.g.scale.setScalar(.72); H3.g.rotation.y = .62; hero.add(H3.g); } else { const s = standee(o.heroImage, 2); s.position.y = 1; hero.add(s); } sc.add(hero);
  const en = new K.Group(); let B = null, m = null, s = null; if (o.boss) { B = bossModel(o.boss); en.add(B.g); } else { m = mochi(o.color, 1.75); s = standee(o.emoji, 1.55, 9); en.add(m, s); } en.rotation.y = o.boss ? -.22 : -.15; sc.add(en);
  let act = null, t0 = performance.now(), last = t0, run = true, hurt = 0, dead = -1, mood = 'n', tint = 0;
  const size = () => { const w = host.clientWidth || 360, h = host.clientHeight || 240; ren.setPixelRatio(Math.min(2, devicePixelRatio || 1)); ren.setSize(w, h, false); cam.aspect = w / h; const wd = o.boss ? 5.7 : 5.3, hh = o.boss ? 3.95 : 3.25, f = Math.tan(cam.fov * PI / 360), d = Math.max(wd / (2 * f * cam.aspect), hh / (2 * f)); cam.position.set(0, 1.05 + d * .24, d * .97); cam.lookAt(0, o.boss ? 1.42 : 1.02, 0); cam.updateProjectionMatrix(); }; size();
  const ro = window.ResizeObserver ? new ResizeObserver(size) : null; ro && ro.observe(host);
  const fr = now => { if (!run) return; if (!host.isConnected) { api.free(); return; } requestAnimationFrame(fr); const t = (now - t0) / 1000, dt = Math.min(.05, (now - last) / 1000); last = now; let hx = X0, hy = 0, th = Math.sin(t * 2.1) * .03, sq = 1 + Math.sin(t * 2.6) * .02, ex = X1, ey = 0, es = 1 + Math.sin(t * 3) * .05, er = 0;
    if (act) { const u = (now - act.t) / act.d; if (u >= 1) { const n = act.n; act = null; n && n(); } else if (act.k === 'hit') { const a = E(u / .32), b = E((u - .42) / .4); hx = mix(mix(X0, X1 - .95, a), X0, b); hy = u < .32 ? Math.sin(PI * u / .32) * 1.0 : u < .82 ? Math.sin(PI * clamp((u - .42) / .4, 0, 1)) * .7 : 0; th = -Math.sin(PI * clamp(u / .5, 0, 1)) * .35; const q = clamp((u - .3) / .5, 0, 1); es = 1 - Math.exp(-q * 4) * Math.cos(q * 15) * .5 * (u > .3); ex = X1 + (u > .3 ? Math.sin(PI * q) * .35 : 0); sq = u > .82 ? 1 - Math.sin((u - .82) / .18 * PI) * .14 : 1; }
      else if (act.k === 'miss') { const a = E(u / .2), b = E((u - .24) / .2); ex = mix(mix(X1, X0 + 1.15, a), X1, b); ey = Math.sin(PI * clamp(u < .2 ? u / .2 : (u - .24) / .2, 0, 1)) * .7; if (u > .18) { const q = (u - .18) / .82; th = q < .2 ? E(q / .2) * 1.45 : q < .5 ? 1.45 - Math.abs(Math.sin((q - .2) * 22)) * .08 : 1.45 * Math.exp(-(q - .5) * 9) * Math.cos((q - .5) * 24); hx = X0 + .88 * Math.max(0, th); } }
      else if (act.k === 'die') { ex = X1 + u * u * 5; ey = Math.sin(u * 2.2) * 2.6; er = -u * 9; es = 1 - u * .3; } else if (act.k === 'joy') { hy = Math.abs(Math.sin(u * PI * 3)) * .55; sq = .95 + hy * .15; } }
    if (dead === 1 && !(act && act.k === 'die')) en.visible = false;
    hero.position.set(hx, hy, 0); if (H3) { H3.th = th; H3.sq = sq; H3.mood = mood; H3.tick(t); } else { hero.rotation.z = th; }
    en.position.set(ex, ey, 0); en.rotation.z = er; hurt = Math.max(0, hurt - dt * 1.6); if (B) { B.tick(t, hurt, es); } else { const y = 1.75 * es; m.scale.set(1.75 / Math.sqrt(es), y, 1.75 / Math.sqrt(es)); s.position.y = .3 * y + .66; s.rotation.y = Math.sin(t * 1.3) * .4; s.rotation.z = Math.sin(t * 3) * .05; }
    ren.render(sc, cam); };
  requestAnimationFrame(fr);
  const go = (k, d, n) => { act = { k, d: o.calm ? 1 : d, t: performance.now(), n }; };
  const api = { face(k) { mood = k; }, hit() { hurt = 1; go('hit', 820); }, miss() { go('miss', 1500); }, die(n) { dead = 1; hurt = 1; go('die', 1000, () => { en.visible = false; go('joy', 1100); n && n(); }); }, joy() { go('joy', 1100); }, form(f) { B && B.form && B.form(f); }, revive() { dead = -1; en.visible = true; act = null; }, free() { run = false; ro && ro.disconnect(); sc.traverse(q => { if (q.isInstancedMesh) q.dispose(); if (q.geometry) q.geometry.dispose(); if (q.material) [].concat(q.material).forEach(m => m.dispose()); }); ren.renderLists.dispose(); if (c.parentNode === host) c.remove(); } };
  return api;
}
