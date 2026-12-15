[game.js](https://github.com/user-attachments/files/36395882/game.js)

# sile-kurye[index.html](https://github.com/user-attachments/files/36395885/index.html)[sile.js](https://github.com/user-attachments/files/36395892/sile.js)[world.js](https://github.com/user-attachments/files/36395895/world.js)// Şile Kurye: gerçek harita verisinden (sile.js) 3 boyutlu dünyayı kurar.
// Koordinatlar metre: x doğu, z güney, y yukarı.
window.World = (() => {
const T = THREE, M = window.SILE, G = M.g, NX = M.nx, NZ = M.nz, X0 = M.x0, Z0 = M.z0;
const X1 = X0 + (NX - 1) * G, Z1 = Z0 + (NZ - 1) * G;
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const col = h => new T.Color(h);

// ---------- arazi
const raw = atob(M.H), bytes = new Uint8Array(raw.length);
for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
const H = new Int16Array(bytes.buffer);
const hAt = (i, j) => H[clamp(j, 0, NZ - 1) * NX + clamp(i, 0, NX - 1)] / 100;
function terr(x, z) {
  let u = clamp((x - X0) / G, 0, NX - 1.001), v = clamp((z - Z0) / G, 0, NZ - 1.001);
  const i = u | 0, j = v | 0; u -= i; v -= j;
  const b = hAt(i, j + 1), d = hAt(i + 1, j);
  if (u + v <= 1) { const a = hAt(i, j); return a + u * (d - a) + v * (b - a); }
  const c = hAt(i + 1, j + 1); return c + (1 - u) * (b - c) + (1 - v) * (d - c);
}

// ---------- yollar
const HW = [4.6, 4.2, 4, 3.6, 3, 2.3, 1.8, 3, 1.1];
const fixName = s => s.replace('Sokagi', 'Sokağı').replace('Cadessi', 'Caddesi').replace('Araligi', 'Aralığı').replace(/ Sk\.?$/, ' Sokak')
  .replace('Işık Univ.', 'Işık Üniversitesi').replace('ağlayan kaya otopark giriş çıkış', 'Ağlayan Kaya Otoparkı').replace('Ağlayan kaya', 'Ağlayan Kaya').replace('Incir', 'İncir').replace('Ismet', 'İsmet');
const names = M.names.map(fixName);
const N = M.nodes.length / 2, nx = new Float32Array(N), nz = new Float32Array(N);
for (let i = 0; i < N; i++) { nx[i] = M.nodes[i * 2] / 10; nz[i] = M.nodes[i * 2 + 1] / 10; }
const SEG = [], CELL = 24, cells = new Map(), ADJ = Array.from({ length: N }, () => []);
const key = (i, j) => i * 4096 + j;
const put = (map, size, x0, z0, x1, z1, v) => {
  for (let i = Math.floor((x0 - X0) / size); i <= Math.floor((x1 - X0) / size); i++)
    for (let j = Math.floor((z0 - Z0) / size); j <= Math.floor((z1 - Z0) / size); j++) {
      const k = key(i, j); let a = map.get(k); if (!a) map.set(k, a = []); a.push(v);
    }
};
const floorY = (x, z) => Math.max(terr(x, z), .9);
for (const r of M.roads) {
  const [cl, nm, fl] = r, ids = r.slice(3), br = fl & 2, ys = [];
  let L = 0; const cum = [0];
  for (let k = 1; k < ids.length; k++) cum.push(L += Math.hypot(nx[ids[k]] - nx[ids[k - 1]], nz[ids[k]] - nz[ids[k - 1]]));
  const y0 = floorY(nx[ids[0]], nz[ids[0]]), y1 = floorY(nx[ids[ids.length - 1]], nz[ids[ids.length - 1]]);
  ids.forEach((n, k) => ys.push(br ? Math.max(lerp(y0, y1, cum[k] / (L || 1)), floorY(nx[n], nz[n])) : floorY(nx[n], nz[n])));
  for (let k = 1; k < ids.length; k++) {
    const a = ids[k - 1], b = ids[k], s = { ax: nx[a], az: nz[a], bx: nx[b], bz: nz[b], hw: HW[cl], cl, nm, br, ya: ys[k - 1], yb: ys[k], a, b, ow: fl & 1, len: cum[k] - cum[k - 1] };
    if (s.len < .05) continue;
    SEG.push(s);
    put(cells, CELL, Math.min(s.ax, s.bx) - 8, Math.min(s.az, s.bz) - 8, Math.max(s.ax, s.bx) + 8, Math.max(s.az, s.bz) + 8, s);
    if (cl <= 6) { ADJ[a].push({ to: b, s, fwd: true }); ADJ[b].push({ to: a, s, fwd: !(fl & 1) }); }
  }
  r.ys = ys;
}
function proj(s, x, z) {
  const dx = s.bx - s.ax, dz = s.bz - s.az, t = clamp(((x - s.ax) * dx + (z - s.az) * dz) / (dx * dx + dz * dz), 0, 1);
  const px = s.ax + dx * t, pz = s.az + dz * t; return { s, t, x: px, z: pz, d: Math.hypot(x - px, z - pz) };
}
function nearRoad(x, z, max = 30, clMax = 6) {
  const ci = Math.floor((x - X0) / CELL), cj = Math.floor((z - Z0) / CELL), R = Math.ceil(max / CELL); let best = null;
  for (let r = 0; r <= R; r++) {
    for (let i = ci - r; i <= ci + r; i++) for (let j = cj - r; j <= cj + r; j++) {
      if (Math.max(Math.abs(i - ci), Math.abs(j - cj)) !== r) continue;
      const a = cells.get(key(i, j)); if (!a) continue;
      for (const s of a) { if (s.cl > clMax) continue; const p = proj(s, x, z); if (p.d <= max && (!best || p.d < best.d)) best = p; }
    }
    if (best && best.d < r * CELL) break;
  }
  return best;
}
// Zemin yüksekliği: köprüdeysek köprü, değilsek arazi.
function ground(x, z, y = 1e9) {
  let g = terr(x, z), road = null;
  const a = cells.get(key(Math.floor((x - X0) / CELL), Math.floor((z - Z0) / CELL)));
  if (a) for (const s of a) {
    const p = proj(s, x, z); if (p.d > s.hw + .7) continue;
    const ry = s.br ? lerp(s.ya, s.yb, p.t) : Math.max(terr(x, z), .9);
    if (ry > y + 1.8) continue;
    if (!road || s.cl < road.cl) road = s;
    if (ry > g) g = ry;
  }
  return { y: g, road };
}

// ---------- binalar (çarpışma)
const B = M.bld.map(b => {
  const P = []; for (let i = 2; i < b.length; i += 2) P.push([b[i] / 10, b[i + 1] / 10]);
  let A = 0, cx = 0, cz = 0, x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
  P.forEach(([x, z], i) => { const q = P[(i + 1) % P.length]; A += x * q[1] - q[0] * z; cx += x; cz += z; x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); });
  return { k: b[0], lv: b[1], P, area: A / 2, cx: cx / P.length, cz: cz / P.length, x0, x1, z0, z1 };
});
const bcell = new Map(), BC = 20;
B.forEach(b => put(bcell, BC, b.x0 - 2, b.z0 - 2, b.x1 + 2, b.z1 + 2, b));
const solids = new Map(); // ağaç, direk: küçük daireler
const addSolid = (x, z, r) => put(solids, BC, x - r - 1, z - r - 1, x + r + 1, z + r + 1, { x, z, r });
const pip = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
const cellAt = (m, x, z) => m.get(key(Math.floor((x - X0) / BC), Math.floor((z - Z0) / BC))) || [];
function inside(x, z, all) { for (const b of cellAt(bcell, x, z)) if ((all || !b.thru) && x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1 && pip(b.P, x, z)) return b; return null; }
// Yolun içinden geçtiği binalar: altından geçilen geçit olur.
for (const s of SEG) if (s.cl <= 6) for (let i = 0, m = Math.ceil(s.len / 2); i <= m; i++) { const b = inside(lerp(s.ax, s.bx, i / m), lerp(s.az, s.bz, i / m), 1); if (b) b.thru = 1; }
function collide(x, z, r, y) {
  let hit = null;
  const open = nearRoad(x, z, .9, 6); // yol ortası her zaman açık
  if (!open) for (const b of cellAt(bcell, x, z)) {
    if (b.thru || x < b.x0 - r || x > b.x1 + r || z < b.z0 - r || z > b.z1 + r || y > b.top) continue;
    const P = b.P, inn = pip(P, x, z); let bd = 1e9, bx = 0, bz = 0;
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length], dx = q[0] - p[0], dz = q[1] - p[1], t = clamp(((x - p[0]) * dx + (z - p[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1);
      const ex = p[0] + dx * t, ez = p[1] + dz * t, d = Math.hypot(x - ex, z - ez); if (d < bd) { bd = d; bx = ex; bz = ez; }
    }
    if (!inn && bd >= r) continue;
    let ux = x - bx, uz = z - bz; const l = Math.hypot(ux, uz) || 1; ux /= l; uz /= l; if (inn) { ux = -ux; uz = -uz; }
    x = bx + ux * r; z = bz + uz * r; hit = { x, z, nx: ux, nz: uz };
  }
  for (const s of cellAt(solids, x, z)) {
    const dx = x - s.x, dz = z - s.z, d = Math.hypot(dx, dz), m = s.r + r; if (d >= m || d < 1e-4) continue;
    x = s.x + dx / d * m; z = s.z + dz / d * m; hit = { x, z, nx: dx / d, nz: dz / d };
  }
  return hit;
}

// ---------- geometri toplama
class Buf {
  constructor() { this.p = []; this.n = []; this.c = []; this.u = []; }
  tri(a, b, c, k, ua, ub, uc) {
    const x1 = b[0] - a[0], y1 = b[1] - a[1], z1 = b[2] - a[2], x2 = c[0] - a[0], y2 = c[1] - a[1], z2 = c[2] - a[2];
    let X = y1 * z2 - z1 * y2, Y = z1 * x2 - x1 * z2, Z = x1 * y2 - y1 * x2; const l = Math.hypot(X, Y, Z) || 1; X /= l; Y /= l; Z /= l;
    this.p.push(...a, ...b, ...c);
    for (let i = 0; i < 3; i++) { this.n.push(X, Y, Z); this.c.push(k.r, k.g, k.b); }
    ua ? this.u.push(...ua, ...ub, ...uc) : this.u.push(0, 0, 0, 0, 0, 0);
  }
  up(a, b, c, k, ...u) { (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) < 0 ? this.tri(a, c, b, k, ...(u.length ? [u[0], u[2], u[1]] : [])) : this.tri(a, b, c, k, ...u); }
  geo(g, m, k) {
    g = g.index ? g.toNonIndexed() : g.clone(); if (m) g.applyMatrix4(m); const P = g.attributes.position, Q = g.attributes.normal;
    for (let i = 0; i < P.count; i++) { this.p.push(P.getX(i), P.getY(i), P.getZ(i)); this.n.push(Q.getX(i), Q.getY(i), Q.getZ(i)); this.c.push(k.r, k.g, k.b); this.u.push(0, 0); }
    return this;
  }
  build() {
    const g = new T.BufferGeometry(), f = (a, n) => new T.Float32BufferAttribute(a, n);
    g.setAttribute('position', f(this.p, 3)); g.setAttribute('normal', f(this.n, 3)); g.setAttribute('color', f(this.c, 3)); g.setAttribute('uv', f(this.u, 2)); return g;
  }
}
const mat4 = (x, y, z, ry = 0, sx = 1, sy = sx, sz = sx, rx = 0, rz = 0) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), new T.Vector3(sx, sy, sz));
const chunk = (map, size, x, z, make) => { const k = Math.floor((x - X0) / size) + '_' + Math.floor((z - Z0) / size); if (!map.has(k)) map.set(k, make()); return map.get(k); };
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tex = (c, aniso = 4) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = aniso; return t; };
const areas = M.areas.map(a => { const P = []; for (let i = 1; i < a.length; i += 2) P.push([a[i], a[i + 1]]); return { k: a[0], P }; });

// ---------- gündüz, gün batımı, gece
const ENV = [
  { top: '#2f86cf', hor: '#cfe7ee', fog: '#c3dfe6', sun: '#fff1d6', si: 3.3, hs: '#d3e9ff', hg: '#a39f7c', hi: 2.3, dir: [.45, .78, .42], n: 0 },
  { top: '#41609f', hor: '#ffb57d', fog: '#e9b797', sun: '#ffb06a', si: 3.4, hs: '#dcc0cf', hg: '#80664f', hi: 1.5, dir: [-.82, .3, -.2], n: .35 },
  { top: '#071129', hor: '#2b4877', fog: '#1a2d4d', sun: '#a9c6ff', si: 1.2, hs: '#7390cc', hg: '#333b4a', hi: 1.5, dir: [-.4, .7, -.45], n: 1 }
];
ENV.forEach(e => { for (const k of ['top', 'hor', 'fog', 'sun', 'hs', 'hg']) e[k] = col(e[k]); e.dir = new T.Vector3(...e.dir).normalize(); });

const U = { uTime: { value: 0 }, uNight: { value: 0 }, uSun: { value: new T.Vector3(0, 1, 0) }, uSunC: { value: col('#fff') }, uTop: { value: col('#fff') }, uHor: { value: col('#fff') }, uFog: { value: col('#fff') } };
const W = { B, SEG, ADJ, N, nx, nz, names, terr, ground, nearRoad, collide, inside, proj, Buf, mat4, canvas, tex, rnd, clamp, lerp, col, areas, X0, X1, Z0, Z1, U, addSolid, piers: M.piers, pip };

W.init = async (scene, step) => {
  const anim = []; W.anim = anim;
  // ışık, sis, gökyüzü
  scene.fog = new T.Fog('#fff', 220, 1500);
  const sun = W.sun = new T.DirectionalLight('#fff', 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -95, right: 95, top: 95, bottom: -95, near: 10, far: 520 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .25;
  const hemi = new T.HemisphereLight('#fff', '#888', 1.5); scene.add(sun, sun.target, hemi);
  const skyM = new T.ShaderMaterial({ uniforms: U, side: T.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform vec3 uTop,uHor,uFog,uSun,uSunC;uniform float uNight;varying vec3 d;
      float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
      void main(){vec3 n=normalize(d);float y=max(n.y,0.);vec3 c=mix(uFog,uHor,smoothstep(0.,.07,y));c=mix(c,uTop,smoothstep(.04,.55,y));
      float s=max(dot(n,uSun),0.);c+=uSunC*(smoothstep(.9992,.9996,s)*2.5+pow(s,90.)*.35+pow(s,9.)*.16*(1.-uNight*.8));
      vec3 q=floor(n*430.);float st=step(.9988,h(q))*smoothstep(.06,.3,y)*smoothstep(.5,1.,uNight);c+=st*.8*h(q+3.);
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` });
  const sky = W.sky = new T.Mesh(new T.SphereGeometry(2300, 32, 20), skyM); sky.frustumCulled = false; sky.renderOrder = -2; scene.add(sky);
  const glow = []; // geceleri açılan malzemeler
  W.setTod = t => {
    t = clamp(t, 0, 2); const i = Math.min(1, Math.floor(t)), a = ENV[i], b = ENV[i + 1], f = t - i, mix = (k, o) => o.copy(a[k]).lerp(b[k], f);
    mix('top', U.uTop.value); mix('hor', U.uHor.value); mix('fog', U.uFog.value); mix('sun', U.uSunC.value); mix('fog', scene.fog.color); mix('sun', sun.color); mix('hs', hemi.color); mix('hg', hemi.groundColor);
    sun.intensity = lerp(a.si, b.si, f); hemi.intensity = lerp(a.hi, b.hi, f); U.uSun.value.copy(a.dir).lerp(b.dir, f).normalize(); U.uNight.value = lerp(a.n, b.n, f);
    const n = W.night = U.uNight.value; for (const g of glow) g(n);
  };
  W.follow = (x, y, z, cam) => {
    const s = 190 / 2048 * 4, px = Math.round(x / s) * s, pz = Math.round(z / s) * s; sun.target.position.set(px, y, pz);
    sun.position.copy(U.uSun.value).multiplyScalar(260).add(sun.target.position); sky.position.copy(cam.position);
  };

  // ---------- zemin dokusu
  await step(.1, 'Araziyi çiziyorum');
  const S = .66, gc = canvas(Math.round((X1 - X0) * S), Math.round((Z1 - Z0) * S)), g = gc.getContext('2d');
  g.fillStyle = '#93a35c'; g.fillRect(0, 0, gc.width, gc.height);
  for (let i = 0; i < 5200; i++) { g.fillStyle = ['#7f964c30', '#a9ab6830', '#6b874426', '#b5a97028'][i & 3]; g.beginPath(); g.arc(rnd() * gc.width, rnd() * gc.height, 6 + rnd() * 34, 0, 7); g.fill(); }
  g.setTransform(S, 0, 0, S, -X0 * S, -Z0 * S); g.lineJoin = g.lineCap = 'round';
  const poly = (c, P) => { c.beginPath(); P.forEach(([x, z], i) => i ? c.lineTo(x, z) : c.moveTo(x, z)); c.closePath(); };
  const AC = ['#5d7a3c', '#e3cf9c', '#7ea64c', '#4c9a55', '#8b8c8c', '#cf9a68', '#a59c8c', '#9fae7a'];
  for (const a of areas) { poly(g, a.P); g.fillStyle = AC[a.k]; g.fill(); }
  for (const b of B) { poly(g, b.P); g.fillStyle = g.strokeStyle = b.k > 1 ? '#bdb8aa' : '#b7ad8e'; g.globalAlpha = .75; g.lineWidth = b.k > 1 ? 14 : 8; g.stroke(); g.fill(); g.globalAlpha = 1; }
  for (const s of SEG) { g.strokeStyle = s.cl === 6 ? '#a78f64' : '#aaa591'; g.lineWidth = s.hw * 2 + (s.cl < 6 ? 3 : 1); g.beginPath(); g.moveTo(s.ax, s.az); g.lineTo(s.bx, s.bz); g.stroke(); }
  const gt = tex(gc, 8);
  const NOISE = `float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`;
  const groundM = new T.MeshLambertMaterial({ map: gt });
  groundM.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW,vWN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=position;vWN=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW,vWN;\n' + NOISE).replace('#include <map_fragment>', `#include <map_fragment>
      float nA=ns(vW.xz*.9),nB=ns(vW.xz*5.);vec3 nn=normalize(vWN);
      diffuseColor.rgb*=.84+.2*nA+.14*nB;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.66,.40)*(.86+.2*nB),smoothstep(2.1,1.3,vW.y+nA*.5));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.46,.40,.32)*(.7+.5*nA),smoothstep(.80,.66,nn.y)*smoothstep(.9,1.8,vW.y));
      diffuseColor.rgb*=mix(1.,.62,smoothstep(.35,-.1,vW.y));`);
  };
  const CW = 62, CH = 54;
  for (let cj = 0; cj < NZ - 1; cj += CH) for (let ci = 0; ci < NX - 1; ci += CW) {
    const p = [], n = [], u = [], ix = []; let mx = -99, w = CW + 1;
    for (let j = 0; j <= CH; j++) for (let i = 0; i <= CW; i++) {
      const a = ci + i, b = cj + j, y = hAt(a, b); mx = Math.max(mx, y); p.push(X0 + a * G, y, Z0 + b * G); u.push(a / (NX - 1), 1 - b / (NZ - 1));
      const v = new T.Vector3(hAt(a - 1, b) - hAt(a + 1, b), 2 * G, hAt(a, b - 1) - hAt(a, b + 1)).normalize(); n.push(v.x, v.y, v.z);
      if (i < CW && j < CH) { const q = j * w + i; ix.push(q, q + w, q + 1, q + w, q + w + 1, q + 1); }
    }
    if (mx < -5) continue;
    const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.Float32BufferAttribute(p, 3)); ge.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); ge.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); ge.setIndex(ix);
    const m = new T.Mesh(ge, groundM); m.receiveShadow = true; scene.add(m);
  }
  // deniz
  const hd = new Uint8Array(NX * NZ); for (let i = 0; i < hd.length; i++) hd[i] = clamp((H[i] / 100 + 8) / 16 * 255, 0, 255);
  const ht = new T.DataTexture(hd, NX, NZ, T.RedFormat); ht.magFilter = ht.minFilter = T.LinearFilter; ht.needsUpdate = true;
  const seaM = new T.ShaderMaterial({ transparent: true, uniforms: { ...U, tH: { value: ht }, uO: { value: new T.Vector4(X0, Z0, X1 - X0, Z1 - Z0) } },
    vertexShader: 'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
    fragmentShader: `uniform sampler2D tH;uniform vec4 uO;uniform float uTime,uNight;uniform vec3 uSun,uSunC,uTop,uHor,uFog;varying vec3 w;${NOISE}
      float wv(vec2 p){return ns(p*.16+uTime*.22)+.6*ns(p*.41-uTime*.3)+.3*ns(p*1.3+uTime*.6);}
      void main(){vec2 uv=(w.xz-uO.xy)/uO.zw;float h=texture2D(tH,clamp(uv,0.,1.)).r*16.-8.;
      if(uv.x<0.||uv.x>1.||uv.y<0.)h=-7.;if(uv.y>1.)discard;float dep=clamp(-h/5.,0.,1.);
      vec3 v=cameraPosition-w;float D=length(v);v/=D;float e=.35,k=.9/(1.+D*.012);float a=wv(w.xz),b=wv(w.xz+vec2(e,0)),c=wv(w.xz+vec2(0,e));
      vec3 n=normalize(vec3((a-b)*k,e*1.6,(a-c)*k));float lit=mix(1.,.16,smoothstep(.35,1.,uNight));
      vec3 C=mix(vec3(.10,.46,.47),vec3(.012,.135,.20),smoothstep(0.,.9,dep))*lit;
      float f=.03+.75*pow(1.-max(dot(n,v),0.),4.);C=mix(C,mix(uHor,uTop,.35),f);
      C+=uSunC*pow(max(dot(reflect(-v,n),uSun),0.),140.)*2.2;
      float fo=smoothstep(.55,.0,-h+ns(w.xz*.5+uTime*.2)*.5-.12-.22*sin(uTime*.7+ns(w.xz*.05)*6.));
      float cr=smoothstep(1.42,1.6,a)*.35*smoothstep(400.,40.,D);
      C=mix(C,vec3(.92,.96,.95)*mix(1.,.3,uNight),clamp(fo*.8+cr,0.,1.));
      C=mix(C,uFog,smoothstep(220.,1500.,D));gl_FragColor=vec4(C,max(mix(.62,.97,dep),fo*.9));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` });
  const sea = new T.Mesh(new T.PlaneGeometry(11000, 8000).rotateX(-Math.PI / 2), seaM); sea.position.set(-1600, 0, -1500); sea.renderOrder = 1; scene.add(sea);

  // ---------- yollar
  await step(.3, 'Sokakları döşüyorum');
  const RC = { asph: col('#74767a'), main: col('#696b70'), walk: col('#c2bcad'), dirt: col('#a58c60'), pave: col('#cbb999'), line: col('#f2efe4'), conc: col('#a9a69d') };
  const rch = new Map(), mk = () => ({ walk: new Buf(), road: new Buf(), line: new Buf(), side: new Buf() });
  const deg = new Uint8Array(N); ADJ.forEach((a, i) => deg[i] = Math.min(9, a.length));
  for (const r of M.roads) {
    const cl = r[0], ids = r.slice(3), hw = HW[cl], br = r[2] & 2, pts = [];
    for (let k = 0; k < ids.length; k++) {
      const x = nx[ids[k]], z = nz[ids[k]];
      if (k) { const q = pts[pts.length - 1], d = Math.hypot(x - q.x, z - q.z), m = Math.ceil(d / 5); for (let i = 1; i < m; i++) pts.push({ x: lerp(q.x, x, i / m), z: lerp(q.z, z, i / m), y: lerp(q.y, r.ys[k], i / m) }); }
      pts.push({ x, z, y: r.ys[k], n: ids[k] });
    }
    pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z) || 1; p.rx = -(b.z - a.z) / l; p.rz = (b.x - a.x) / l; });
    const Y = (p, x, z) => br ? Math.max(p.y, floorY(x, z)) : floorY(x, z);
    const c = cl <= 2 ? RC.main : cl <= 5 ? RC.asph : cl === 6 ? RC.dirt : RC.pave;
    const rib = (buf, w, dy, k) => {
      const at = (p, o) => { const x = p.x + p.rx * o, z = p.z + p.rz * o; return [x, Y(p, x, z) + dy, z]; };
      for (let i = 1; i < pts.length; i++) for (const [o1, o2] of [[-w, 0], [0, w]]) {
        const a = at(pts[i - 1], o1), b = at(pts[i - 1], o2), d = at(pts[i], o1), e = at(pts[i], o2); buf.up(a, b, d, k); buf.up(b, e, d, k);
      }
      for (const p of [pts[0], pts[pts.length - 1]]) for (let i = 0; i < 10; i++) {
        const f = j => { const t = j / 10 * Math.PI * 2, x = p.x + Math.cos(t) * w, z = p.z + Math.sin(t) * w; return [x, Y(p, x, z) + dy, z]; }; buf.up([p.x, Y(p, p.x, p.z) + dy, p.z], f(i), f(i + 1), k);
      }
    };
    const C = chunk(rch, 400, pts[0].x, pts[0].z, mk);
    if (cl >= 1 && cl <= 4) rib(C.walk, hw + 1.5, .13, RC.walk);
    rib(C.road, hw, cl > 6 ? .15 : .19, c);
    if (cl <= 3) { // orta çizgi
      let s = 0;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], l = Math.hypot(b.x - a.x, b.z - a.z), was = s; s += l;
        if ((was % 10) > 5 || (a.n !== undefined && deg[a.n] > 2) || (b.n !== undefined && deg[b.n] > 2)) continue;
        const q = (p, o) => [p.x + p.rx * o, Y(p, p.x, p.z) + .24, p.z + p.rz * o]; C.line.up(q(a, -.09), q(a, .09), q(b, -.09), RC.line); C.line.up(q(a, .09), q(b, .09), q(b, -.09), RC.line);
      }
    }
    if (br || pts.some(p => terr(p.x, p.z) < .2)) for (const sd of [-1, 1]) for (let i = 1; i < pts.length; i++) {
      const o = (hw + .15) * sd, q = (p, dy) => [p.x + p.rx * o, p.y + dy, p.z + p.rz * o], a = pts[i - 1], b = pts[i];
      C.side.tri(q(a, -1.1), q(b, -1.1), q(b, .75), RC.conc); C.side.tri(q(a, -1.1), q(b, .75), q(a, .75), RC.conc);
    }
  }
  const lay = (f, u, side) => new T.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: f, polygonOffsetUnits: u, side: side || T.FrontSide });
  const RM = { walk: lay(-1, -2), road: lay(-2, -6), line: lay(-3, -10), side: lay(0, 0, T.DoubleSide) };
  for (const C of rch.values()) for (const k in C) if (C[k].p.length) { const m = new T.Mesh(C[k].build(), RM[k]); m.receiveShadow = true; scene.add(m); }

  // ---------- binalar
  await step(.5, 'Binaları dikiyorum');
  const tw = canvas(1024, 1024), w = tw.getContext('2d'), te = canvas(1024, 1024), eg = te.getContext('2d');
  w.fillStyle = '#fff'; w.fillRect(0, 0, 1024, 1024); eg.fillStyle = '#000'; eg.fillRect(0, 0, 1024, 1024);
  const win = (x, y, a, b, shut) => {
    w.fillStyle = '#e9e6df'; w.fillRect(x - 6, y - 6, a + 12, b + 12); w.fillStyle = '#31505f'; w.fillRect(x, y, a, b);
    w.fillStyle = '#6f96a3'; w.beginPath(); w.moveTo(x, y); w.lineTo(x + a * .7, y); w.lineTo(x, y + b * .8); w.fill();
    w.fillStyle = '#f4f1ea'; w.fillRect(x + a / 2 - 2, y, 4, b); w.fillStyle = '#b9b3a6'; w.fillRect(x - 8, y + b + 6, a + 16, 5);
    if (shut) { w.fillStyle = shut; w.fillRect(x - 20, y - 2, 13, b + 4); w.fillRect(x + a + 7, y - 2, 13, b + 4); }
    if (rnd() < .42) { eg.fillStyle = ['#ffd58a', '#ffc566', '#ffe7b8', '#cfe3ff'][rnd() * 4 | 0]; eg.globalAlpha = .55 + rnd() * .45; eg.fillRect(x, y, a, b); eg.globalAlpha = 1; eg.fillStyle = '#000'; eg.fillRect(x + a / 2 - 2, y, 4, b); }
  };
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    const x = c * 128, y = (7 - r) * 128;
    if (r === 0) { w.fillStyle = '#d9d5cb'; w.fillRect(x, y + 112, 128, 16); if (c % 4 === 1) { w.fillStyle = '#6b4a34'; w.fillRect(x + 40, y + 30, 48, 98); w.fillStyle = '#8a6245'; w.fillRect(x + 46, y + 38, 16, 84); w.fillRect(x + 66, y + 38, 16, 84); } else win(x + 38, y + 34, 52, 54); }
    else if (r < 4) { win(x + 38, y + 30, 52, 62, r === 2 ? '#8d6b4c' : 0); if (r === 3 && c % 2) { w.fillStyle = '#dcdad4'; w.fillRect(x + 10, y + 104, 108, 8); w.strokeStyle = '#6d7377'; w.lineWidth = 3; for (let q = 14; q < 118; q += 12) { w.beginPath(); w.moveTo(x + q, y + 72); w.lineTo(x + q, y + 104); w.stroke(); } w.strokeRect(x + 12, y + 70, 104, 3); } }
    else if (r === 4) { // dükkân
      const t = ['#b3321f', '#1f6a4a', '#1c4f86', '#d29a2a', '#7a2f52', '#2f7f86', '#b3321f', '#40525c'][c]; w.fillStyle = '#2b4753'; w.fillRect(x + 8, y + 40, 112, 80); w.fillStyle = '#58808d'; w.fillRect(x + 14, y + 46, 46, 66); w.fillStyle = t; w.fillRect(x + 4, y + 10, 120, 26); w.fillStyle = '#fff'; w.fillRect(x + 22, y + 19, 60 + c * 4 % 22, 8);
      w.fillStyle = t; w.beginPath(); w.moveTo(x + 4, y + 36); w.lineTo(x + 124, y + 36); w.lineTo(x + 120, y + 52); w.lineTo(x + 8, y + 52); w.fill(); eg.fillStyle = '#ffdf9e'; eg.fillRect(x + 14, y + 54, 100, 60); eg.fillStyle = '#fff'; eg.fillRect(x + 22, y + 19, 60, 8);
    } else if (r === 5) { w.fillStyle = '#33566a'; w.fillRect(x, y + 26, 128, 70); w.fillStyle = '#5c8799'; w.fillRect(x, y + 26, 128, 22); w.fillStyle = '#e4e4e0'; for (const q of [0, 42, 85]) w.fillRect(x + q, y + 26, 5, 70); for (const q of [5, 47, 90]) if (rnd() < .6) { eg.fillStyle = '#e9f1ff'; eg.globalAlpha = .5 + rnd() * .5; eg.fillRect(x + q, y + 28, 36, 66); eg.globalAlpha = 1; } }
    else if (r === 6) { w.fillStyle = '#3c5a66'; w.beginPath(); w.moveTo(x + 44, y + 110); w.lineTo(x + 44, y + 44); w.arc(x + 64, y + 44, 20, Math.PI, 0); w.lineTo(x + 84, y + 110); w.fill(); eg.fillStyle = '#ffcf7a'; eg.fillRect(x + 48, y + 40, 32, 66); }
  }
  const wt = tex(tw, 8), et = tex(te); wt.wrapS = et.wrapS = T.RepeatWrapping;
  const wallM = new T.MeshLambertMaterial({ map: wt, vertexColors: true, emissiveMap: et, emissive: '#fff', emissiveIntensity: 0 }); glow.push(n => wallM.emissiveIntensity = n * n * 1.5);
  const roofM = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
  const HC = ['#f5f0e4', '#efe2c4', '#f2d9b8', '#e8c9a6', '#e9b9a0', '#cfdcdc', '#f7f4ee', '#f1e7a8', '#d8e0c4', '#f5f0e4', '#e3d5c5'].map(col), RF = ['#b4553a', '#a84a32', '#c06a48', '#97452f', '#b86a4e'].map(col);
  const KC = { 1: '#ece6d8', 2: '#cf9a76', 3: '#ee8230', 4: '#3d7fc6', 5: '#8d2740', 6: '#efe3c6', 7: '#f6f3ea' }, flat = col('#b5afa3'), white = col('#f4f1ea'), lead = col('#7f929b'), solar = col('#2b3d52');
  const bch = new Map(), dome = new T.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), cyl = new T.CylinderGeometry(1, 1, 1, 10), cone = new T.ConeGeometry(1, 1, 10), box = new T.BoxGeometry(1, 1, 1);
  for (const b of B) {
    const C = chunk(bch, 400, b.cx, b.cz, () => ({ w: new Buf(), r: new Buf() })), P = b.P, hs = P.map(p => terr(p[0], p[1])), lo = Math.min(...hs), y0 = Math.max(.8, lo * .45 + Math.max(...hs) * .55) + (b.thru ? 4.6 : 0), q = rnd();
    const town = Math.hypot(b.cx + 160, b.cz + 20) < 420;
    let fl = b.thru ? 1 : b.k === 1 ? 2 : b.k === 2 ? 4 : b.k < 6 && b.k ? 4 : b.k === 6 ? 3 : b.k === 7 ? 4 : b.lv || (b.area < 45 ? 1 : b.area > 900 ? 2 : town ? 3 + (q * 2.6 | 0) : b.area < 170 ? 2 : 2 + (q * 2.4 | 0));
    const nr = !b.k && nearRoad(b.cx, b.cz, 32, 4), shop = nr && town && nr.d < 24 && q < .62, fh = 3, k = b.k ? col(KC[b.k]) : HC[rnd() * HC.length | 0], top = y0 + fl * fh; b.top = top + 1; b.y0 = y0;
    const base = rnd() * 8 | 0;
    for (let i = 0; i < P.length; i++) {
      const a = P[i], c = P[(i + 1) % P.length], len = Math.hypot(c[0] - a[0], c[1] - a[1]); if (len < .1) continue;
      const bays = len < 2 ? 0 : Math.max(1, Math.round(len / 3.3));
      const wall = (ya, yb, row) => { const u0 = (base + i) / 8, u1 = u0 + (bays || .06) / 8, v0 = (row + .004) / 8, v1 = (row + .996) / 8, A = [c[0], ya, c[1]], D = [a[0], ya, a[1]], E = [a[0], yb, a[1]], F = [c[0], yb, c[1]]; C.w.tri(A, D, E, k, [u1, v0], [u0, v0], [u0, v1]); C.w.tri(A, E, F, k, [u1, v0], [u0, v1], [u1, v1]); };
      if (!b.thru) wall(lo - .6, y0, 7); else C.r.geo(box, mat4(lerp(a[0], b.cx, .06), (lo + y0) / 2, lerp(a[1], b.cz, .06), 0, .5, y0 - lo, .5), k);
      for (let f = 0; f < fl; f++) wall(y0 + f * fh, y0 + (f + 1) * fh, b.k === 1 ? 6 : b.k === 2 ? 5 : f === 0 ? (shop ? 4 : 0) : 1 + ((base + (b.k === 3 || b.k === 4 || b.k === 5 ? 2 : b.cx | 0)) % 3 + 3) % 3);
      if (b.k !== 1 && !(b.k === 0 && b.area < 420)) wall(top, top + .7, 7);
    }
    if (b.thru) { const c2 = P.map(p => new T.Vector2(p[0], p[1])); for (const t of T.ShapeUtils.triangulateShape(c2, [])) C.r.up(...t.map(i => [P[i][0], y0, P[i][1]]), white); }
    if (b.k === 0 && b.area < 420 && P.length <= 10) { // kiremit çatı
      let m = 0, dx = 1, dz = 0; P.forEach((a, i) => { const c = P[(i + 1) % P.length], l = Math.hypot(c[0] - a[0], c[1] - a[1]); if (l > m) { m = l; dx = (c[0] - a[0]) / l; dz = (c[1] - a[1]) / l; } });
      const s = P.map(p => [p[0] * dx + p[1] * dz, -p[0] * dz + p[1] * dx]), mm = j => [Math.min(...s.map(v => v[j])), Math.max(...s.map(v => v[j]))], [l0, l1] = mm(0), [w0, w1] = mm(1), lc = (l0 + l1) / 2, wc = (w0 + w1) / 2, rg = Math.max(0, (l1 - l0) / 2 - (w1 - w0) / 2), ry = top + Math.min(3, (w1 - w0) * .27), R = RF[rnd() * RF.length | 0];
      const back = (l, v, y) => [l * dx - v * dz, y, l * dz + v * dx], E = [back(lc - rg, wc, ry), back(lc + rg, wc, ry)], V = s.map(([l, v]) => ({ p: back(l + Math.sign(l - lc) * .5, v + Math.sign(v - wc) * .5, top - .12), e: l > lc ? 1 : 0 }));
      V.forEach((a, i) => { const c = V[(i + 1) % V.length]; C.r.up(a.p, c.p, E[a.e], R); if (a.e !== c.e) C.r.up(c.p, E[c.e], E[a.e], R); });
    } else {
      const c2 = P.map(p => new T.Vector2(p[0], p[1])), R = b.k === 1 ? lead : b.k === 2 ? col('#9c6b50') : flat; for (const t of T.ShapeUtils.triangulateShape(c2, [])) C.r.up(...t.map(i => [P[i][0], top, P[i][1]]), R);
      if (b.k !== 1 && inside(b.cx, b.cz) === b) { C.r.geo(box, mat4(b.cx, top + .9, b.cz, rnd() * 3, 2.2, 1.8, 2.6), white); C.r.geo(box, mat4(b.cx + 2.6, top + .8, b.cz, 0, 1.9, .12, 1.4, .6), solar); }
    }
    if (b.k === 1) {
      const r = Math.min(7, Math.sqrt(b.area) / 2.5), mx = P[0][0], mz = P[0][1], l = Math.hypot(mx - b.cx, mz - b.cz) || 1, X = mx + (mx - b.cx) / l, Z = mz + (mz - b.cz) / l;
      C.r.geo(cyl, mat4(b.cx, top + .5, b.cz, 0, r * 1.04, 1.4, r * 1.04), white).geo(dome, mat4(b.cx, top + 1.1, b.cz, 0, r, r * .86, r), lead).geo(cyl, mat4(b.cx, top + 1.6 + r * .86, b.cz, 0, .08, 1.6, .08), col('#d8b24a'));
      C.r.geo(cyl, mat4(X, y0 + 11, Z, 0, 1.05, 24, 1.05), white).geo(cyl, mat4(X, y0 + 18.5, Z, 0, 1.7, .9, 1.7), white).geo(cone, mat4(X, y0 + 25.8, Z, 0, 1.15, 5.6, 1.15), lead); addSolid(X, Z, 1.1);
    }
  }
  for (const C of bch.values()) { const a = new T.Mesh(C.w.build(), wallM), b = new T.Mesh(C.r.build(), roofM); for (const m of [a, b]) { m.castShadow = m.receiveShadow = true; scene.add(m); } }

  // ---------- tekrar eden nesneler
  await step(.72, 'Ağaçları dikiyorum');
  const far = W.far = [];
  function scatter(geo, mat, list, size, opt = {}) { // list: [x,y,z,ry,s,renk?]
    const by = new Map(); for (const o of list) chunk(by, size, o[0], o[2], () => []).push(o);
    for (const L of by.values()) {
      const m = new T.InstancedMesh(geo, mat, L.length); L.forEach((o, i) => { m.setMatrixAt(i, mat4(o[0], o[1], o[2], o[3], o[4])); if (o[5]) m.setColorAt(i, o[5]); });
      m.castShadow = !!opt.shadow; m.receiveShadow = !!opt.recv; m.renderOrder = opt.order || 0; m.computeBoundingSphere(); far.push({ m, d: opt.far || 900 }); scene.add(m);
    }
  }
  W.scatter = scatter;
  const leafM = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  const pine = new Buf().geo(new T.CylinderGeometry(.16, .24, 2.4, 5), mat4(0, 1, 0), col('#6b4c34')).geo(new T.ConeGeometry(1.9, 3.4, 7), mat4(0, 3.4, 0), col('#3f6b3a')).geo(new T.ConeGeometry(1.45, 2.9, 7), mat4(0, 5.1, 0, .4), col('#4a7a41')).geo(new T.ConeGeometry(.9, 2.3, 7), mat4(0, 6.7, 0, .8), col('#578a4a')).build();
  const ico = new T.IcosahedronGeometry(1, 1), leafy = new Buf().geo(new T.CylinderGeometry(.16, .26, 2.6, 5), mat4(0, 1.2, 0), col('#71543b')).geo(ico, mat4(0, 3.7, 0, 0, 1.9, 1.7, 1.9), col('#5f8f3e')).geo(ico, mat4(.9, 3.1, .5, 1, 1.25, 1.1, 1.25), col('#6d9c47')).geo(ico, mat4(-.7, 4.6, -.4, 2, 1.2, 1.1, 1.2), col('#7aa94f')).build();
  const wood = areas.filter(a => a.k === 0), park = areas.filter(a => a.k === 2), bad = areas.filter(a => a.k === 1 || a.k === 3 || a.k === 4 || a.k === 7);
  const box2 = a => { a.x0 = Math.min(...a.P.map(p => p[0])); a.x1 = Math.max(...a.P.map(p => p[0])); a.z0 = Math.min(...a.P.map(p => p[1])); a.z1 = Math.max(...a.P.map(p => p[1])); }; areas.forEach(box2);
  const inA = (L, x, z) => L.some(a => x > a.x0 && x < a.x1 && z > a.z0 && z < a.z1 && pip(a.P, x, z));
  const vn = (x, z) => { const s = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5; return v - Math.floor(v); }, i = Math.floor(x), j = Math.floor(z), f = x - i, h = z - j; return lerp(lerp(s(i, j), s(i + 1, j), f), lerp(s(i, j + 1), s(i + 1, j + 1), f), h); };
  const PT = [], LT = [], tint = ['#ffffff', '#e8f0d8', '#d4e3c4', '#f6ecc8', '#c9dcc0'].map(col);
  for (let z = Z0 + 8; z < Z1 - 8; z += 12) for (let x = X0 + 8; x < X1 - 8; x += 12) {
    const X = x + (rnd() - .5) * 11, Z = z + (rnd() - .5) * 11, y = terr(X, Z), q = rnd(); if (y < 2.6) continue;
    const near = nearRoad(X, Z, 22, 8), hb = cellAt(bcell, X, Z).length, wd = inA(wood, X, Z), f = vn(X / 130, Z / 130);
    const pr = wd ? .85 : hb ? .16 : near ? .24 : f > .42 ? .78 : .2; if (q > pr || (near && near.d < near.s.hw + 2.6) || inA(bad, X, Z)) continue;
    if (cellAt(bcell, X, Z).some(b => X > b.x0 - 2.4 && X < b.x1 + 2.4 && Z > b.z0 - 2.4 && Z < b.z1 + 2.4)) continue;
    (vn(X / 60 + 9, Z / 60) > .55 || y > 60 ? PT : LT).push([X, y - .1, Z, rnd() * 6, .7 + rnd() * .75, tint[rnd() * 5 | 0]]); addSolid(X, Z, .35);
  }
  W.trees = PT.length + LT.length; scatter(pine, leafM, PT, 300, { shadow: 1, far: 800 }); scatter(leafy, leafM, LT, 300, { shadow: 1, far: 800 });

  // sokak lambaları ve ışık havuzları
  const lampM = new T.MeshLambertMaterial({ vertexColors: true }), bulbM = new T.MeshBasicMaterial({ color: '#8d9190' }); glow.push(n => bulbM.color.copy(col('#b8bbb8')).lerp(col('#ffd892'), n).multiplyScalar(1 + n * 1.6));
  const gcv = canvas(128, 128), gx = gcv.getContext('2d'), gr = gx.createRadialGradient(64, 64, 2, 64, 64, 64); gr.addColorStop(0, 'rgba(255,214,140,1)'); gr.addColorStop(.4, 'rgba(255,196,110,.42)'); gr.addColorStop(1, 'rgba(255,180,90,0)'); gx.fillStyle = gr; gx.fillRect(0, 0, 128, 128); W.glowTex = tex(gcv);
  const poolM = W.poolM = new T.MeshBasicMaterial({ map: W.glowTex, transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: 0, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -20 }); glow.push(n => { poolM.opacity = Math.max(0, n - .25) * .62; poolM.visible = n > .26; });
  const LP = [], LB = [], PL = [];
  let acc = 0; for (const s of SEG) if (s.cl >= 1 && s.cl <= 4 && !s.br) for (acc += s.len; acc > 36; acc -= 36) {
    const t = clamp(1 - (acc - 36) / s.len, 0, 1), dx = (s.bx - s.ax) / s.len, dz = (s.bz - s.az) / s.len, o = s.hw + .9, x = lerp(s.ax, s.bx, t) - dz * o, z = lerp(s.az, s.bz, t) + dx * o; if (inside(x, z)) continue;
    const nr = nearRoad(x, z, 12, 6); if (nr && nr.d < nr.s.hw + .3) continue; const y = terr(x, z), ry = Math.atan2(dz, -dx); LP.push([x, y, z, ry, 1]); LB.push([x, y, z, ry, 1]); PL.push([x + dz * 1.6, terr(x + dz * 1.6, z - dx * 1.6) + .3, z - dx * 1.6, 0, 1]); addSolid(x, z, .12);
  }
  scatter(new Buf().geo(cyl, mat4(0, 3, 0, 0, .08, 6, .08), col('#59636a')).geo(box, mat4(0, 6, .8, 0, .08, .08, 1.7), col('#59636a')).build(), lampM, LP, 400, { far: 420 });
  scatter(new T.BoxGeometry(.26, .1, .6).translate(0, 5.94, 1.5), bulbM, LB, 400, { far: 620 }); scatter(new T.PlaneGeometry(17, 17).rotateX(-Math.PI / 2), poolM, PL, 400, { far: 560, order: 2 });

  // ---------- simge yapılar
  await step(.86, 'Feneri yakıyorum');
  const L = new Buf(), at = (g, x, y, z, k, ...r) => L.geo(g, mat4(x, y, z, ...r), typeof k === 'string' ? col(k) : k);
  const oct = (a, b, h) => new T.CylinderGeometry(a, b, h, 8);
  { // Şile Feneri: siyah beyaz kuşaklı sekizgen kule
    const x = 379, z = -265, y = terr(x, z); W.fener = { x, y, z };
    for (let i = 0; i < 8; i++) { const r = j => 4.1 - j * .17; at(oct(r(i + 1), r(i), 2), x, y + 1 + i * 2, z, i % 2 ? '#22262a' : '#f6f4ee'); }
    at(oct(3.7, 3.1, .7), x, y + 16.3, z, '#f6f4ee'); at(oct(3.7, 3.7, .12), x, y + 17.5, z, '#22262a'); for (let i = 0; i < 16; i++) { const t = i / 16 * Math.PI * 2; at(cyl, x + Math.cos(t) * 3.5, y + 17.1, z + Math.sin(t) * 3.5, '#22262a', 0, .05, .9, .05); }
    at(oct(1.9, 1.9, .8), x, y + 17, z, '#f6f4ee'); at(oct(.2, 2.3, 1.5), x, y + 20.6, z, '#3b4a50'); at(new T.SphereGeometry(.35, 8, 6), x, y + 21.5, z, '#3b4a50');
    for (let i = 0; i < 8; i++) { const t = (i + .5) / 8 * Math.PI * 2; at(cyl, x + Math.cos(t) * 1.8, y + 18.6, z + Math.sin(t) * 1.8, '#3b4a50', 0, .07, 2.5, .07); }
    at(box, x + 9, y + 2, z + 3, '#f4efe2', .2, 9, 5, 7); at(new T.ConeGeometry(6.6, 2.6, 4), x + 9, y + 5.8, z + 3, '#b4553a', .2 + Math.PI / 4, 1, 1, .8); at(box, x + 9, y + 1.1, z + 6.55, '#22262a', .2, 1.2, 2.2, .1);
    addSolid(x, z, 4.2); for (const o of [5, 9, 13]) addSolid(x + o, z + 3, 3.3);
    const lm = new T.Mesh(oct(1.5, 1.5, 2.2), new T.MeshBasicMaterial({ color: '#fff' })); lm.position.set(x, y + 18.6, z); scene.add(lm); glow.push(n => lm.material.color.set('#cfe3e6').lerp(col('#fff0c0'), n).multiplyScalar(1 + n * 2));
    const bm = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { o: { value: 0 } }, vertexShader: 'varying float l;void main(){l=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float o;varying float l;void main(){gl_FragColor=vec4(vec3(1.,.9,.66)*o*pow(l,1.8),1.);}' });
    const bg = new T.CylinderGeometry(.9, 26, 520, 18, 1, true).translate(0, -260, 0).rotateX(-Math.PI / 2), beam = new T.Group(); for (const r of [0, Math.PI]) { const m = new T.Mesh(bg, bm); m.rotation.y = r; m.renderOrder = 3; m.frustumCulled = false; beam.add(m); }
    beam.position.copy(lm.position); scene.add(beam); anim.push(t => { beam.rotation.y = t * .55; bm.uniforms.o.value = Math.max(0, W.night - .2) * .34; beam.visible = W.night > .21; });
  }
  { // Ocaklı Ada'daki kale
    const x = -238, z = -677, y = 0, rk = new T.IcosahedronGeometry(1, 1);
    for (let i = 0; i < 16; i++) { const t = i * 2.4, r = 3 + i * 1.5; at(rk, x + Math.cos(t) * r, y + 1.5 + (16 - i) * .22, z + Math.sin(t) * r, i % 2 ? '#8c8070' : '#776d60', i, 7, 5 + rnd() * 3, 7); }
    at(box, x, 13, z, '#cabd9f', .3, 9, 13, 9); at(box, x, 19.8, z, '#b9ab8c', .3, 10, .8, 10);
    for (let i = -2; i <= 2; i++) for (const [a, b] of [[i * 2.2, 4.6], [i * 2.2, -4.6], [4.6, i * 2.2], [-4.6, i * 2.2]]) { const c = Math.cos(.3), s = Math.sin(.3); at(box, x + a * c + b * s, 20.8, z - a * s + b * c, '#cabd9f', .3, 1.1, 1.4, 1.1); }
    for (const sy of [10, 15]) at(box, x, sy, z, '#3a332a', .3, .9, 1.9, 9.1);
  }
  { // Ağlayan Kaya
    const rk = new T.IcosahedronGeometry(1, 1); for (let i = 0; i < 13; i++) { const x = 1006 + (rnd() - .5) * 46, z = -62 + (rnd() - .5) * 40, s = 2.5 + rnd() * 4.5; if (nearRoad(x, z, s + 5, 8)) continue; at(rk, x, terr(x, z) + s * .2, z, ['#8e8270', '#7b705f', '#9d917d'][i % 3], i, s, s * (.8 + rnd() * .7), s); addSolid(x, z, s * .85); }
  }
  { const x = -997, z = -353, y = Math.max(1, terr(x, z)); at(cyl, x, y, z, '#a9a69d', 0, 3, 1.6, 3); at(cyl, x, y + 4, z, '#d8402c', 0, 1, 7, 1); at(cyl, x, y + 4.6, z, '#f6f4ee', 0, 1.04, 1.6, 1.04); at(cone, x, y + 8.6, z, '#d8402c', 0, 1.1, 1.4, 1.1); }
  for (const p of M.piers) for (let i = 2; i < p.length; i += 2) { const ax = p[i - 2] / 10, az = p[i - 1] / 10, bx = p[i] / 10, bz = p[i + 1] / 10, l = Math.hypot(bx - ax, bz - az); if (l > .5) at(box, (ax + bx) / 2, .75, (az + bz) / 2, '#a98a62', Math.atan2(bx - ax, bz - az), 2.2, .3, l); }
  { const m = new T.Mesh(L.build(), roofM); m.castShadow = m.receiveShadow = true; scene.add(m); }

  // tekneler
  const boat = k => { const h = new T.Shape(); h.moveTo(0, 3.4); h.quadraticCurveTo(1.3, 1.6, 1.15, -2.6); h.lineTo(-1.15, -2.6); h.quadraticCurveTo(-1.3, 1.6, 0, 3.4); const hg = new T.ExtrudeGeometry(h, { depth: 1, bevelEnabled: false, curveSegments: 5 }).rotateX(Math.PI / 2); return new Buf().geo(hg, mat4(0, 1, 0), col(k)).geo(hg, mat4(0, 1.12, 0, 0, 1.04, .14, 1.02), col('#fbfaf4')).geo(box, mat4(0, 1.7, .9, 0, 1.4, 1.3, 1.7), col('#fbfaf4')).geo(box, mat4(0, 2, .9, 0, 1.44, .45, 1.5), col('#33566a')).geo(cyl, mat4(0, 2.8, -.6, 0, .05, 3.6, .05), col('#7a5b3d')).build(); };
  const BG = ['#2a6fb0', '#c43a2a', '#2f8a63', '#e0a42e'].map(boat); let bi = 0;
  for (const p of M.piers) for (let i = 2; i < p.length; i += 2) for (const sd of [-1, 1]) {
    const ax = p[i - 2] / 10, az = p[i - 1] / 10, bx = p[i] / 10, bz = p[i + 1] / 10, l = Math.hypot(bx - ax, bz - az); if (l < 8) continue;
    for (let q = 5; q < l - 3; q += 8) { const x = ax + (bx - ax) * q / l - (bz - az) / l * 5 * sd, z = az + (bz - az) * q / l + (bx - ax) / l * 5 * sd; if (terr(x, z) > -.7 || bi > 46) continue; const m = new T.Mesh(BG[bi % 4], leafM), ph = bi++; m.position.set(x, 0, z); m.rotation.order = 'YXZ'; m.rotation.y = Math.atan2(-(bz - az) * sd, (bx - ax) * sd) + Math.PI * (ph % 3 === 0); m.castShadow = true; scene.add(m); anim.push(t => { m.position.y = -.1 + Math.sin(t * 1.1 + ph) * .12; m.rotation.z = Math.sin(t * .9 + ph * 2) * .05; }); }
  }
  // plaj şemsiyeleri
  const um = [], uc = ['#e23b22', '#f6f4ee', '#1d7fa0', '#f2b632'].map(col); for (const a of areas) if (a.k === 1) for (let i = 0; i < 190; i++) { const x = lerp(a.x0, a.x1, rnd()), z = lerp(a.z0, a.z1, rnd()), y = terr(x, z); if (y > .75 && y < 3.2 && pip(a.P, x, z) && !nearRoad(x, z, 6, 8)) um.push([x, y, z, rnd() * 6, 1, uc[rnd() * 4 | 0]]); }
  scatter(new Buf().geo(cyl, mat4(0, 1.1, 0, 0, .04, 2.3, .04), col('#eee')).geo(new T.ConeGeometry(1.5, .6, 8), mat4(0, 2.3, 0), col('#fff')).geo(box, mat4(1.3, .3, 0, 0, .7, .1, 1.9), col('#fff')).build(), leafM, um, 600, { shadow: 1, far: 500 });
  // havuzlar
  const po = new Buf(); for (const [x, z, l, w2, r] of M.pools) { const X = x / 10, Z = z / 10, y = Math.max(terr(X, Z), terr(X + 3, Z), terr(X - 3, Z), terr(X, Z + 3), terr(X, Z - 3)) + .12; po.geo(box, mat4(X, y - .4, Z, -r * Math.PI / 180, l / 10 + 1.2, 1, w2 / 10 + 1.2), col('#e6e0d2')); po.geo(box, mat4(X, y - .34, Z, -r * Math.PI / 180, l / 10, 1, w2 / 10), col('#3fb4cf')); } scene.add(new T.Mesh(po.build(), RM.side));
  // bulutlar
  const cm = new T.MeshLambertMaterial({ color: '#fff', emissive: '#fff', emissiveIntensity: .22, flatShading: true, fog: false }), cl = new T.Group(); glow.push(n => { cm.emissiveIntensity = .25 * (1 - n); cm.color.set('#fff').lerp(col('#3a4766'), Math.max(0, n - .35) * 1.5); });
  for (let i = 0; i < 16; i++) { const b = new Buf(), n = 4 + (rnd() * 3 | 0); for (let j = 0; j < n; j++) b.geo(ico, mat4((j - n / 2) * 26, rnd() * 10, rnd() * 26, j, 22 + rnd() * 18, 11 + rnd() * 9, 20 + rnd() * 12), col('#fff')); const m = new T.Mesh(b.build(), cm), t = i / 16 * Math.PI * 2, r = 650 + rnd() * 1100; m.position.set(Math.cos(t) * r, 250 + rnd() * 170, Math.sin(t) * r); m.rotation.y = rnd() * 3; cl.add(m); } scene.add(cl); W.clouds = cl;

  // ---------- küçük harita resmi
  await step(.95, 'Haritayı basıyorum');
  const ms = W.ms = .5, mc = W.map = canvas((X1 - X0) * ms, (Z1 - Z0) * ms), m = mc.getContext('2d'), im = m.createImageData(mc.width, mc.height), D = im.data;
  for (let j = 0, o = 0; j < mc.height; j++) for (let i = 0; i < mc.width; i++, o += 4) { const h = terr(X0 + i / ms, Z0 + j / ms), s = h < .25; const c = s ? [134, 194, 207] : h < 2 ? [240, 226, 188] : [222, 230, 205]; D[o] = c[0]; D[o + 1] = c[1]; D[o + 2] = c[2]; D[o + 3] = 255; }
  m.putImageData(im, 0, 0); m.setTransform(ms, 0, 0, ms, -X0 * ms, -Z0 * ms); m.lineCap = m.lineJoin = 'round';
  const MC = ['#b9d3a0', '#f2dfa6', '#c5dfae', '#a9d0a0', '#dcdcd8', '#e6d8c0', '#d6d0c4', '#86c2cf']; for (const a of areas) { poly(m, a.P); m.fillStyle = MC[a.k]; m.fill(); }
  m.fillStyle = '#c9c2b4'; for (const b of B) { poly(m, b.P); m.fillStyle = b.k === 2 ? '#d99a6c' : b.k === 3 ? '#ee8f45' : b.k === 4 ? '#6d9fd6' : b.k === 5 ? '#a64a60' : '#c3bbab'; m.fill(); }
  for (const pass of [0, 1]) for (const s of SEG) { if (s.cl > 7) continue; m.strokeStyle = pass ? (s.cl <= 1 ? '#f7c65b' : '#fff') : '#9aa39b'; m.lineWidth = s.hw * 2 + (pass ? 1.5 : 5); m.beginPath(); m.moveTo(s.ax, s.az); m.lineTo(s.bx, s.bz); m.stroke(); }
};
W.ENV = ENV; W.glowFns = null;
return W;
})();
