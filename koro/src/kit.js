import { Group, Mesh, SphereGeometry, ConeGeometry, CylinderGeometry, BoxGeometry, TorusGeometry, TorusKnotGeometry, OctahedronGeometry, PlaneGeometry, CircleGeometry, MeshStandardMaterial, MeshBasicMaterial, MeshLambertMaterial, InstancedMesh, Object3D, Color, CanvasTexture, SRGBColorSpace, DoubleSide, Sprite, SpriteMaterial, HemisphereLight, DirectionalLight, PCFSoftShadowMap, WebGLRenderer, Scene, PerspectiveCamera, Vector3, LatheGeometry, Vector2, IcosahedronGeometry } from 'three';
export * from 'three';
export const PI = Math.PI, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), mix = (a, b, u) => a + (b - a) * u;
export const M = (c, r = .6, o = {}) => new MeshStandardMaterial({ color: c, roughness: r, ...o });
const SG = new SphereGeometry(1, 28, 20);
export const ball = (m, x, y, z, sx, sy = sx, sz = sx) => { const o = new Mesh(SG, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = true; return o; };
export const mesh = (g, m, x = 0, y = 0, z = 0, s = true) => { const o = new Mesh(g, m); o.position.set(x, y, z); o.castShadow = s; o.receiveShadow = true; return o; };
export const cv = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
export const tex = c => { const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t; };
export const RF = '"M PLUS Rounded 1c","Hiragino Maru Gothic ProN","Noto Sans JP",sans-serif';

// ころべこ（赤）・しろべこ（白）：動画と同じ形
export function beko(white) {
  const g = new Group(), tilt = new Group(), body = new Group(), head = new Group(); g.add(tilt); tilt.add(body);
  const skin = M(white ? 0xfff8ee : 0xe5211d, .38), cream = M(0xffeccb), blk = M(0x241a1c, .3), wht = new MeshBasicMaterial({ color: 0xffffff }), pink = M(0xf98b96), inn = M(0x8b2226);
  body.add(ball(skin, 0, .45, 0, .72, .62, .6), head); head.position.y = 1.45;
  head.add(ball(skin, 0, 0, 0, 1, .95, .9), ball(cream, 0, -.36, .55, .55, .4, .45), ball(blk, 0, .9, .1, .34, .2, .3), ball(blk, 0, 1.06, .08, .13));
  const eyes = [], brow = [];
  for (const s of [-1, 1]) {
    const e = new Group(); e.position.set(.37 * s, .1, .8); e.add(ball(blk, 0, 0, 0, .165, .2, .1), ball(wht, -.05, .08, .085, .055), ball(wht, .06, -.07, .09, .028)); head.add(e); eyes.push(e);
    head.add(ball(pink, .66 * s, -.2, .62, .17, .12, .08), ball(M(0x6b4a3a), .16 * s, -.2, .97, .045, .035, .03));
    const ear = ball(skin, 1.05 * s, .12, 0, .38, .24, .14), ei = ball(pink, 1.06 * s, .12, .09, .25, .14, .08); ear.rotation.z = ei.rotation.z = -.25 * s; head.add(ear, ei);
    const horn = mesh(new ConeGeometry(.17, .6, 18), cream, .55 * s, .98, 0); horn.rotation.z = -.35 * s; head.add(horn);
    const b = ball(blk, .37 * s, .42, .82, .14, .028, .03); head.add(b); brow.push(b);
  }
  const mouth = ball(inn, 0, -.42, .985, .15, .05, .06), bell = ball(M(0xf6b91d, .25, { metalness: .4 }), 0, .34, .74, .16); head.add(mouth); body.add(bell);
  const o = { g, tilt, body, head, mood: 'n', th: 0, sq: 1,
    tick(t) { const k = o.mood, ey = k === 's' || k === 'x' ? .16 : 1, m = k === 'o' ? .17 : k === 's' ? .13 : k === 'x' ? .10 : .05;
      eyes.forEach((e, i) => { e.scale.y += (ey - e.scale.y) * .3; e.rotation.z = k === 'x' ? (i ? -.5 : .5) : 0; }); mouth.scale.y += (m - mouth.scale.y) * .3; mouth.position.y = -.38 - mouth.scale.y * .22; mouth.position.z = .985 - mouth.scale.y * .1;
      brow.forEach((b, i) => { b.rotation.z = k === 'x' ? (i ? -.5 : .5) : 0; }); head.rotation.z = Math.sin(t * 1.7) * .05;
      tilt.rotation.z = o.th; tilt.position.x = -o.th * .62; tilt.position.y = .60 * (1 - Math.cos(o.th)) * .9; body.scale.set(1 / Math.sqrt(o.sq), o.sq, 1 / Math.sqrt(o.sq)); } };
  return o;
}

// 厚みのある立て札：絵文字やキャラの絵を、何枚も重ねて厚くする
const memo = {};
export function standee(src, size = 1, lay = 7, done) {
  const g = new Group(), key = typeof src === 'string' ? src : src.src, N = 160;
  const make = (front, back) => { const pg = new PlaneGeometry(size, size), th = size * .15;
    const inn = new InstancedMesh(pg, new MeshLambertMaterial({ map: back, alphaTest: .5, side: DoubleSide }), lay), d = new Object3D();
    for (let i = 0; i < lay; i++) { d.position.z = (i / (lay - 1) - .5) * th; d.updateMatrix(); inn.setMatrixAt(i, d.matrix); } inn.castShadow = true; g.add(inn);
    for (const s of [1, -1]) { const f = new Mesh(pg, new MeshBasicMaterial({ map: front, alphaTest: .3, transparent: true })); f.position.z = (th / 2 + .006) * s; if (s < 0) f.rotation.y = PI; g.add(f); } done && done(); };
  const build = draw => { const [a, x] = cv(N), [b, y] = cv(N); draw(x); // 白いふち
    for (let i = 0; i < 20; i++) y.drawImage(a, Math.cos(i * .314) * 6, Math.sin(i * .314) * 6); y.globalCompositeOperation = 'source-in'; y.fillStyle = '#fff'; y.fillRect(0, 0, N, N);
    const [c, z] = cv(N); z.drawImage(b, 0, 0); z.drawImage(a, 0, 0); memo[key] = [tex(c), tex(b)]; make(...memo[key]); };
  if (memo[key]) make(...memo[key]);
  else if (typeof src === 'string') build(x => { x.font = '118px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#16205a'; x.fillText(src, N / 2, N / 2 + 8); });
  else { const go = () => build(x => { const h = N - 16, w = h * src.naturalWidth / src.naturalHeight; x.drawImage(src, (N - w) / 2, 8, w, h); }); src.complete && src.naturalWidth ? go() : src.addEventListener('load', go); }
  return g;
}

// おもち（顔つき）
const MG = (() => { const p = []; for (let i = 0; i <= 26; i++) { const a = -PI / 2 + PI * i / 26, c = Math.cos(a), s = Math.sin(a); p.push(new Vector2(Math.max(0, .5 * Math.pow(Math.abs(c), .62)), .15 + .15 * Math.sign(s) * Math.pow(Math.abs(s), .85))); } return new LatheGeometry(p, 40); })();
export function mochi(col, r = 1, face = true) {
  const g = new Group(), c = new Color(col).lerp(new Color(0xffffff), .34), m = mesh(MG, M(c, .55)); g.add(m);
  if (face) { const k = M(0x2a1a1a, .3), w = new MeshBasicMaterial({ color: 0xffffff }), p = M(0xff8f9c, .8); const on = (mt, a, y, s, sy = s, d = .016) => { const R = .5 * Math.pow(Math.max(0, 1 - ((y - .15) / .15) ** 2), .31) , q = ball(mt, Math.sin(a) * R, y, Math.cos(a) * R, s, sy, d); q.rotation.y = a; q.castShadow = false; g.add(q); return q; };
    for (const s of [-1, 1]) { on(k, .26 * s, .165, .034, .044); on(w, .26 * s - .02, .18, .011, .011, .024); on(p, .50 * s, .135, .042, .024, .010); }
    const mo = new Mesh(new TorusGeometry(.034, .009, 6, 14, PI), k); mo.rotation.z = PI; mo.position.set(0, .135, .505); g.add(mo); }
  g.scale.setScalar(r); return g;
}

// 文字の札（いつも正面）
export function label(txt, o = {}) { const { fg = '#16205a', bg = '#fff', h = .34 } = o; const [c, x] = cv(8); const f = `800 40px ${RF}`; x.font = f; const w = Math.ceil(x.measureText(txt).width) + 44; c.width = w; c.height = 64; x.font = f; x.fillStyle = bg; x.beginPath(); x.roundRect ? x.roundRect(0, 0, w, 64, 32) : x.rect(0, 0, w, 64); x.fill(); x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, w / 2, 34); const s = new Sprite(new SpriteMaterial({ map: tex(c), depthTest: false, transparent: true })); s.scale.set(h * w / 64, h, 1); s.renderOrder = 9; return s; }

export function inst(g, m, list, sc, shadow = true) { if (!list.length) return null; const o = new InstancedMesh(g, m, list.length), d = new Object3D(), c = new Color(); list.forEach((p, i) => { d.position.set(p.x || 0, p.y || 0, p.z || 0); d.rotation.set(p.rx || 0, p.ry || 0, p.rz || 0); const s = p.s ?? 1; d.scale.set(p.sx ?? s, p.sy ?? s, p.sz ?? s); d.updateMatrix(); o.setMatrixAt(i, d.matrix); if (p.c !== undefined) o.setColorAt(i, c.set(p.c)); }); o.castShadow = shadow; o.receiveShadow = true; sc.add(o); return o; }

export function renderer(canvas, shadow = 1024) { const r = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); r.setClearColor(0, 0); r.shadowMap.enabled = true; r.shadowMap.type = PCFSoftShadowMap; return r; }
export function lights(sc, box = 8, ms = 1024) { const h = new HemisphereLight(0xffffff, 0xb9ccff, 1.75), k = new DirectionalLight(0xfff1d6, 2.3); k.castShadow = true; k.shadow.mapSize.set(ms, ms); Object.assign(k.shadow.camera, { left: -box, right: box, top: box, bottom: -box, near: 1, far: 40 }); k.shadow.normalBias = .03; k.shadow.bias = -.0006; k.shadow.radius = 4; sc.add(h, k, k.target); return k; }
