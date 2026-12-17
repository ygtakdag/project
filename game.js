// Şile Kurye: oynanış. Dünya world.js içinde kurulur.
(() => {
const $ = id => document.getElementById(id);
if (!window.THREE || !window.World) { $('lt').textContent = 'Oyun dosyaları yüklenemedi. İnternet bağlantını kontrol edip sayfayı yenile.'; return; }
const T = THREE, W = World, { clamp, lerp, col, mat4, Buf, terr, ground, nearRoad, proj, ADJ, nx, nz, N, SEG, B } = W;
const TAU = Math.PI * 2, wrap = a => ((a + Math.PI) % TAU + TAU) % TAU - Math.PI, R = Math.random, pick = a => a[R() * a.length | 0];
const tl = n => '₺' + Math.round(n).toLocaleString('tr-TR'), km = m => m < 950 ? Math.round(m / 10) * 10 + ' m' : (m / 1000).toFixed(1).replace('.', ',') + ' km';

// ---------- içerik
const PICKS = [
  { n: 'Çarşı Pide', x: -129, z: -144, ch: 0, i: ['Kıymalı pide', 'Kuşbaşılı pide', 'Lahmacun'] },
  { n: 'Liman Balık', x: -350, z: -210, ch: 0, i: ['Balık ekmek', 'Hamsi tava', 'Mezgit tava'] },
  { n: 'Meydan Börek', x: -172, z: -40, ch: 0, i: ['Su böreği', 'Kol böreği', 'Simit ve çay'] },
  { n: 'Ayazma Kahve', x: -459, z: 211, ch: 0, i: ['İki latte', 'Türk kahvesi', 'Soğuk kahve'] },
  { n: 'Vadi Ocakbaşı', x: 83, z: -469, ch: 0, i: ['Adana dürüm', 'Urfa dürüm', 'Tavuk şiş'] },
  { n: 'Çamlık Köfte', x: 213, z: 481, ch: 0, i: ['Köfte ekmek', 'Porsiyon köfte', 'Piyaz ve köfte'] },
  { n: 'Kumbaba Fırın', x: -2459, z: 1262, ch: 1, i: ['Sıcak poğaça', 'Açma', 'Ekmek arası tost'] },
  { n: 'Dere Pizza', x: -2697, z: 1118, ch: 1, i: ['Karışık pizza', 'Sucuklu pizza', 'Margarita'] },
  { n: 'Sahil Çiğ Köfte', x: -2883, z: 951, ch: 1, i: ['Çiğ köfte dürüm', 'Porsiyon çiğ köfte', 'Acılı dürüm'] },
  { n: 'Balibey Mantı', x: 1149, z: 700, ch: 1, i: ['Kayseri mantısı', 'Gözleme', 'Yaprak sarma'] },
  { n: 'Kampüs Kahve', x: -3921, z: 763, ch: 2, i: ['Dört filtre kahve', 'Çay ve kurabiye', 'Sıcak çikolata'] },
  { n: 'Final Tost', x: -3824, z: 793, ch: 2, i: ['Kaşarlı tost', 'Ayvalık tostu', 'Çift kaşarlı tost'] },
  { n: 'Gece Döner', x: -4150, z: 790, ch: 2, i: ['Tavuk döner', 'Et döner', 'İskender'] }
];
const DROPS = [
  ['Şile Feneri', 372, -250, 0], ['Demokrasi Meydanı', 71, -233, 0], ['Şile Stadyumu', -565, 156, 0], ['Lunapark', -582, -1, 0], ['Kültür Merkezi', 304, 340, 0], ['Devlet Hastanesi', 399, 87, 0], ['Şile Pazarı', -296, 330, 0], ['Ayazma Plajı', -900, 400, 0], ['Şile Otogarı', -88, 933, 0], ['İtfaiye', 670, -93, 0], ['Şile Belediyesi', 204, 668, 0], ['Balibey İlkokulu', 155, -128, 0], ['Tarihi Hamam', -9, -75, 0],
  ['Ağlayan Kaya', 1000, 0, 1], ['Kumbaba Plajı', -2967, 520, 1], ['Kocakoru Parkı', -2165, 1170, 1], ['Kumbaba Parkı', -2610, 986, 1], ['Dere kıyısı', -2408, 774, 1],
  ['Turuncu Yurt', -4035, 870, 2], ['Mavi Yurt', -4010, 546, 2], ['Bordo Yurt', -4290, 727, 2], ['DMF Binası', -4140, 770, 2], ['AMF Binası', -3975, 780, 2], ['Oditoryum', -4009, 705, 2], ['Saha kenarı', -3812, 680, 2]
].map(([n, x, z, ch]) => ({ n, x, z, ch }));
const VIEWS = [
  ['Şile Feneri', 379, -265, 55, '19. yüzyıldan beri gemilere yol gösteriyor.'], ['Şile Kalesi', -238, -600, 130, 'Ocaklı Ada’nın tepesinde duran eski kule.'], ['Ağlayan Kaya', 1006, -50, 80, 'Adını kayadan sızan sudan alıyor.'], ['Şile Limanı', -450, -260, 90, 'Balıkçı tekneleri burada bağlı.'],
  ['Ayazma Plajı', -950, 390, 110, 'Merkeze en yakın kumsal.'], ['Kumbaba Plajı', -2950, 510, 130, 'Derenin denize kavuştuğu uzun kumsal.'], ['Tarihi Hamam', -9, -75, 35, 'Çarşının hemen arkasındaki kalıntı.'], ['Işık Üniversitesi', -4030, 745, 130, 'Yurtlar haritada da turuncu, mavi ve bordo.']
];
const PLACES = [['Merkez', -100, -20], ['Hacıkasım', -204, -333], ['Çavuş', -373, 900], ['Balibey', 700, 100], ['Balibey', 1537, 506], ['Kumbaba', -2588, 1050], ['Işık Üniversitesi', -4050, 727], ['Ayazma', -900, 450], ['Uzunkum', -1700, 900]];
const CHAP = [
  { n: 'Çarşı', need: 4, tod: .12, img: ['carsi', 'Kiremit çatılı çarşı sokağı, taş fırının önünde kırmızı kurye motoru'], t: 'Çarşıda ilk gün', p: 'Ekrana gelen siparişlerden birini seç. Yoldaki oklar önce dükkâna, sonra müşteriye götürür. Işıklı halkanın içinde yavaşlaman yeter. Yemek soğudukça yıldızın düşer.' },
  { n: 'Sahil', need: 4, tod: 1, img: ['sahil', 'Gün batımında derenin denize kavuştuğu kumsal ve sahil yolunda kurye'], t: 'Sahil mesaisi', p: 'Gün batıyor, Kumbaba ve Balibey de sipariş vermeye başladı. Yollar uzadı. Garajda motoruna bakmak için iyi bir zaman.' },
  { n: 'Kampüs', need: 4, tod: 2, img: ['kampus', 'Gece turuncu, mavi ve bordo yurt binaları, kapıya gelen kurye'], t: 'Kampüs gecesi', p: 'Hava karardı, Işık Üniversitesi’nde final haftası. Yurtlar acıktı. Kampüs batıda, uzun yolu göze al.' }
];
const SAY = { 5: ['Dumanı üstünde geldi, eline sağlık.', 'Bu ne hız, ışınlandın mı?'], 4: ['Hızlısın, teşekkürler.', 'Hâlâ sıcak, süper.'], 3: ['İdare eder, biraz ılımış.', 'Geldi ya, ona da şükür.'], 2: ['Bunu biraz ısıtmam gerekecek.', 'Yolda mola mı verdin?'], 1: ['Buz gibi olmuş.', 'Paketin hâli ne böyle?'] };
const UPS = [['m', 'Motor', 'Daha yüksek hız, daha seri kalkış'], ['l', 'Lastik', 'Virajda tutuş, toprakta hız'], ['c', 'Termos çanta', 'Yemek daha geç soğur, darbeden korunur']], COST = [200, 450, 900];

// ---------- durum
const fresh = () => ({ v: 1, money: 0, done: 0, ch: 0, inCh: 0, stars: 0, up: { m: 0, l: 0, c: 0 }, found: [], fin: 0 });
let st = fresh(), phase = 'off', offers = [], job = null, paused = true, started = false, tod = 1.12, todT = 1.12, sound = true, clock = 0;
const SAVE = 'sile-kurye-1';
const save = () => { try { localStorage.setItem(SAVE, JSON.stringify(st)); } catch (e) {} };
const load = () => { try { const s = JSON.parse(localStorage.getItem(SAVE)); return s && s.v === 1 && (s.done || s.money || s.found.length) ? { ...fresh(), ...s } : null; } catch (e) { return null; } };

// ---------- görüntü
const cv = $('c'), touch = matchMedia('(pointer:coarse)').matches; if (touch) document.body.classList.add('t-on');
let ren; try { ren = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); } catch (e) { $('lt').textContent = 'Bu tarayıcıda 3 boyutlu grafik (WebGL) kapalı. Başka bir tarayıcı dene.'; return; }
ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = 1.02; ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap;
let pr = Math.min(devicePixelRatio || 1, touch ? 1.4 : 1.75);
const scene = new T.Scene(), cam = new T.PerspectiveCamera(62, 1, .4, 2500);
const size = () => { const w = cv.clientWidth || innerWidth, h = cv.clientHeight || innerHeight; ren.setPixelRatio(pr); ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
addEventListener('resize', size); const ro = new ResizeObserver(size); ro.observe(cv);

// ---------- modeller
const bodyM = new T.MeshLambertMaterial({ vertexColors: true });
const cap = (r, l) => new T.CapsuleGeometry(r, l, 3, 8), bx = new T.BoxGeometry(1, 1, 1), sp = new T.SphereGeometry(1, 12, 9), cy = new T.CylinderGeometry(1, 1, 1, 14);
const mesh = b => { const m = new T.Mesh(b.build(), bodyM); m.castShadow = true; return m; };
function person(c) {
  const g = new T.Group(), J = col(c.j), K = col(c.p), S = col(c.s || '#d9a37c'), body = new Buf();
  body.geo(cap(.19, .32), mat4(0, 1.15, 0, 0, 1.05, 1, .78), J).geo(cap(.17, .08), mat4(0, .9, 0, 0, 1, 1, .8), K).geo(cap(.07, .06), mat4(0, 1.47, 0), S);
  if (c.helmet) body.geo(sp, mat4(0, 1.64, 0, 0, .175, .18, .19), col(c.helmet)).geo(sp, mat4(0, 1.63, .055, 0, .15, .085, .145), col('#26343b')).geo(bx, mat4(0, 1.8, 0, 0, .05, .03, .3), col('#fff'));
  else body.geo(sp, mat4(0, 1.62, 0, 0, .125, .155, .14), S).geo(sp, mat4(0, 1.67, -.025, 0, .14, .13, .145), col(c.h || '#3b2a20'));
  const limb = (x, y, r, l, k, k2, end) => { const a = new T.Group(), b = new T.Group(); a.position.set(x, y, 0); b.position.y = -l; a.add(mesh(new Buf().geo(cap(r, l - r), mat4(0, -l / 2, 0), k)), b); const q = new Buf().geo(cap(r * .86, l - r), mat4(0, -l / 2, 0), k2); end(q, l); b.add(mesh(q)); g.add(a); return [a, b]; };
  const shoe = (q, l) => q.geo(bx, mat4(0, -l + .02, .05, 0, .11, .09, .27), col(c.b || '#2a2d30')), hand = (q, l) => q.geo(sp, mat4(0, -l - .01, 0, 0, .055), S);
  g.add(mesh(body)); const legs = [limb(.1, .86, .085, .41, K, K, shoe), limb(-.1, .86, .085, .41, K, K, shoe)], arms = [limb(.25, 1.36, .06, .28, J, J, hand), limb(-.25, 1.36, .06, .28, J, J, hand)];
  return { g, legs, arms, walk(ph, amp) { for (const i of [0, 1]) { const s = Math.sin(ph + i * Math.PI); legs[i][0].rotation.x = -s * .75 * amp; legs[i][1].rotation.x = Math.max(0, Math.cos(ph + i * Math.PI)) * 1.1 * amp; arms[i][0].rotation.x = s * .7 * amp; arms[i][1].rotation.x = -.5 * amp - .12; } },
    sit() { for (const i of [0, 1]) { const s = i ? -1 : 1; legs[i][0].rotation.set(-1.3, 0, s * .16); legs[i][1].rotation.x = 1.15; arms[i][0].rotation.set(-.95, 0, s * .1); arms[i][1].rotation.x = -.35; } g.rotation.x = .06; } };
}
const RED = '#e23b22', COUR = { j: RED, p: '#2c3b44', helmet: '#f6f4ee' };
const bike = new T.Group(), lean = new T.Group(), fork = new T.Group(), rider = person(COUR), walker = person(COUR), wheels = [];
{
  const b = new Buf(), w = col('#f6f4ee'), d = col('#2a2f33'), s = col('#9aa4a8'), rd = col(RED);
  b.geo(bx, mat4(0, .34, .08, 0, .34, .1, .62), w).geo(cap(.2, .42), mat4(0, .56, -.42, 0, .9, 1, 1, Math.PI / 2 - .12), w).geo(bx, mat4(0, .8, -.34, 0, .3, .1, .74), d).geo(bx, mat4(0, .45, -.4, 0, .38, .2, .3), s).geo(bx, mat4(0, .62, -.92, 0, .24, .09, .06), col('#d1261a'));
  b.geo(bx, mat4(0, .86, -.78, 0, .36, .04, .5), d).geo(bx, mat4(0, 1.14, -.8, 0, .54, .5, .52), rd).geo(bx, mat4(0, 1.4, -.8, 0, .57, .05, .55), w).geo(cy, mat4(.2, .3, -.5, 0, .05, .55, .05, Math.PI / 2 - .15), s);
  lean.add(mesh(b));
  const f = new Buf(); f.geo(bx, mat4(0, .62, 0, 0, .4, .62, .07, -.3), w).geo(bx, mat4(0, .72, .05, 0, .16, .4, .05, -.3), rd).geo(cy, mat4(0, .98, -.13, 0, .035, .3, .035, -.3), d).geo(cy, mat4(0, 1.08, -.16, 0, .025, .68, .025, 0, Math.PI / 2), d).geo(sp, mat4(0, 1.0, -.02, 0, .1, .1, .08), col('#fff6d8')).geo(bx, mat4(.1, .34, .16, 0, .035, .34, .05, -.3), s).geo(bx, mat4(-.1, .34, .16, 0, .035, .34, .05, -.3), s).geo(bx, mat4(0, .57, .2, 0, .17, .04, .44, .1), w);
  for (const x of [.33, -.33]) f.geo(cy, mat4(x, 1.22, -.14, 0, .012, .24, .012), d).geo(sp, mat4(x * 1.08, 1.35, -.14, 0, .075, .055, .02), d); fork.add(mesh(f)); fork.position.z = .5; lean.add(fork);
  const wh = () => mesh(new Buf().geo(new T.TorusGeometry(.215, .07, 8, 18), mat4(0, 0, 0, Math.PI / 2), d).geo(cy, mat4(0, 0, 0, 0, .13, .06, .13, 0, Math.PI / 2), s).geo(bx, mat4(0, 0, 0, 0, .04, .36, .04), s).geo(bx, mat4(0, 0, 0, 0, .04, .04, .36), s));
  const a = wh(), c = wh(); a.position.set(0, .285, .2); c.position.set(0, .285, -.6); fork.add(a); lean.add(c); wheels.push(a, c);
  const t = W.canvas(256, 240), x = t.getContext('2d'); x.fillStyle = RED; x.fillRect(0, 0, 256, 240); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '900 74px Overpass,Arial Black,sans-serif'; x.fillText('ŞİLE', 128, 108); x.font = '700 50px Overpass,Arial,sans-serif'; x.fillText('KURYE', 128, 172);
  const lb = new T.Mesh(new T.PlaneGeometry(.5, .46), new T.MeshLambertMaterial({ map: W.tex(t) })); lb.position.set(0, 1.14, -1.064); lb.rotation.y = Math.PI; lean.add(lb);
  rider.sit(); rider.g.position.set(0, -.04, -.3); lean.add(rider.g); bike.add(lean); bike.rotation.order = 'YXZ'; scene.add(bike, walker.g);
}
const head = new T.SpotLight('#ffe9c0', 0, 75, .5, .6, 1.3); scene.add(head, head.target);

function carGeo(kind) {
  const b = new Buf(), g = col('#2c4451'), d = col('#23272a'), k = col({ taxi: '#f5b91e', dol: '#f3f0e6', a: '#d7dadb', b: '#39424a', c: '#b02f2a', d: '#2f5f9a', e: '#f4f2ec', f: '#6c7f73' }[kind]), dol = kind === 'dol';
  if (dol) { b.geo(bx, mat4(0, 1.2, -.1, 0, 1.95, 1.6, 4.9), k).geo(bx, mat4(0, .75, 2.4, 0, 1.9, .7, .5), k).geo(bx, mat4(0, 1.55, -.1, 0, 1.99, .62, 4.3), g).geo(bx, mat4(0, 1.5, 2.34, 0, 1.7, .7, .1), g).geo(bx, mat4(0, .95, -.1, 0, 1.98, .16, 4.92), col('#1f6fb0')).geo(bx, mat4(0, 2.12, 1.7, 0, 1, .24, .1), col('#1f6fb0')); }
  else { b.geo(bx, mat4(0, .62, 0, 0, 1.78, .52, 4.2), k).geo(bx, mat4(0, .8, 1.5, 0, 1.66, .28, 1.1, .08), k); const c = new T.CylinderGeometry(.98, 1.24, .58, 4, 1).rotateY(Math.PI / 4); b.geo(c, mat4(0, 1.14, -.25, 0, 1, 1, 1.42), g).geo(bx, mat4(0, 1.44, -.25, 0, 1.36, .05, 1.94), k); if (kind === 'taxi') b.geo(bx, mat4(0, 1.56, -.2, 0, .6, .2, .22), col('#fff')); }
  const z = dol ? 2.46 : 2.08; for (const x of [-.62, .62]) b.geo(bx, mat4(x, .72, dol ? 2.66 : z + .02, 0, .34, .16, .06), col('#fffbe6')).geo(bx, mat4(x, .74, dol ? -2.56 : -z - .02, 0, .34, .15, .06), col('#c01f18'));
  for (const x of [-.86, .86]) for (const q of [-1.32, 1.34]) b.geo(cy, mat4(x, .34, q, 0, .34, .2, .34, 0, Math.PI / 2), d).geo(cy, mat4(x * 1.03, .34, q, 0, .18, .2, .18, 0, Math.PI / 2), col('#a8afb2'));
  return b.build();
}
const CG = ['a', 'b', 'c', 'd', 'e', 'f', 'taxi', 'taxi', 'dol', 'dol'].map(k => [carGeo(k), k]);
const cars = [], beamG = new T.PlaneGeometry(6, 13).rotateX(-Math.PI / 2).translate(0, .12, 8);
function makeCar(i) { const [g, k] = CG[i % CG.length], m = new T.Mesh(g, bodyM), l = new T.Mesh(beamG, W.poolM); m.castShadow = true; m.rotation.order = 'YXZ'; l.renderOrder = 2; m.add(l); m.visible = false; scene.add(m); cars.push({ m, k, on: false, x: 0, y: 0, z: 0, a: 0, v: 0, stuck: 0, honk: 0 }); }

// ---------- yol bulma
class Heap { constructor() { this.a = []; } push(k, v) { const a = this.a; let i = a.push([k, v]) - 1; while (i) { const p = (i - 1) >> 1; if (a[p][0] <= a[i][0]) break; [a[p], a[i]] = [a[i], a[p]]; i = p; } } pop() { const a = this.a, r = a[0], l = a.pop(); if (a.length) { a[0] = l; let i = 0; for (;;) { let c = i * 2 + 1; if (c >= a.length) break; if (c + 1 < a.length && a[c + 1][0] < a[c][0]) c++; if (a[i][0] <= a[c][0]) break; [a[c], a[i]] = [a[i], a[c]]; i = c; } } return r; } }
const WT = [.85, .9, .95, 1, 1.1, 1.35, 1.9];
function tree(p) {
  const D = new Float64Array(N).fill(1e9), nx2 = new Int32Array(N).fill(-1), h = new Heap(), s = p.s, w = WT[s.cl];
  D[s.a] = p.t * s.len * w; D[s.b] = (1 - p.t) * s.len * w; h.push(D[s.a], s.a); h.push(D[s.b], s.b);
  while (h.a.length) { const [d, n] = h.pop(); if (d > D[n]) continue; for (const e of ADJ[n]) { const q = d + e.s.len * WT[e.s.cl]; if (q < D[e.to]) { D[e.to] = q; nx2[e.to] = n; h.push(q, e.to); } } }
  return { D, nx: nx2, p };
}
function path(tr, x, z) {
  const q = nearRoad(x, z, 400); if (!q) return { pts: [[x, z], [tr.p.x, tr.p.z]], len: Math.hypot(x - tr.p.x, z - tr.p.z) };
  const pts = [[q.x, q.z]], s = q.s; let len = 0;
  if (s !== tr.p.s) { const w = WT[s.cl]; let n = tr.D[s.a] + q.t * s.len * w < tr.D[s.b] + (1 - q.t) * s.len * w ? s.a : s.b, c = 0; while (n >= 0 && c++ < 3000) { pts.push([nx[n], nz[n]]); n = tr.nx[n]; } }
  pts.push([tr.p.x, tr.p.z]); for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return { pts, len };
}
// Verilen noktaya en yakın yolun kenarı
function curb(x, z, cl = 5) { const p = nearRoad(x, z, 600, cl), d = p.d || 1, o = Math.min(p.d, Math.max(0, p.s.hw - .8)); return { x: p.x + (x - p.x) / d * o, z: p.z + (z - p.z) / d * o, ux: (x - p.x) / d, uz: (z - p.z) / d, p }; }

// ---------- işaretler
const mark = new T.Group(), ringM = new T.MeshBasicMaterial({ color: RED, transparent: true, opacity: .9, side: T.DoubleSide, depthWrite: false }), colM = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { c: { value: col(RED) } }, vertexShader: 'varying float l;void main(){l=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 c;varying float l;void main(){gl_FragColor=vec4(c*1.2,pow(1.-l,2.)*.55);\n#include <colorspace_fragment>\n}' });
const ring = new T.Mesh(new T.RingGeometry(4.5, 5.2, 40).rotateX(-Math.PI / 2), ringM), pillar = new T.Mesh(new T.CylinderGeometry(4.6, 4.6, 34, 30, 1, true).translate(0, 17, 0), colM); mark.add(ring, pillar); mark.visible = false; ring.renderOrder = pillar.renderOrder = 3; scene.add(mark);
const CH = 16, chv = new T.InstancedMesh((() => { const s = new T.Shape(); s.moveTo(0, .9); s.lineTo(1, -.3); s.lineTo(1, -.95); s.lineTo(0, .2); s.lineTo(-1, -.95); s.lineTo(-1, -.3); return new T.ShapeGeometry(s).rotateX(Math.PI / 2).rotateY(0); })(), new T.MeshBasicMaterial({ color: '#ff5a36', side: T.DoubleSide, transparent: true, opacity: .92 }), CH); chv.frustumCulled = false; chv.renderOrder = 2; scene.add(chv);
const cust = person({ j: '#2f7fa8', p: '#4a3f38', h: '#2a1c14' }); cust.g.visible = false; scene.add(cust.g);
function board(text, x, y, z, a, w = 4.4, bg = '#fff', fg = '#10262e', h = 1.05) { const c = W.canvas(512, Math.round(512 * h / w)), g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, 512, c.height); g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(10, 10, 492, c.height - 20); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; let f = 70; do g.font = `900 ${f -= 2}px Overpass,Arial Black,sans-serif`; while (g.measureText(text).width > 460); g.fillText(text, 256, c.height / 2 + 4); const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshLambertMaterial({ map: W.tex(c), emissive: '#fff', emissiveMap: W.tex(c), emissiveIntensity: .3, side: T.DoubleSide })); m.position.set(x, y, z); m.rotation.y = a; scene.add(m); return m; }

// ---------- sürücü
const P = { x: 0, y: 0, z: 0, a: 0, vx: 0, vz: 0, vy: 0, f: 0, steer: 0, ln: 0, pit: 0, mode: 'bike', crash: 0, ph: 0, road: null, air: 0, vis: 0 };
const BK = { x: 0, y: 0, z: 0, a: 0 };
const cs = { yaw: 0, oy: 0, op: 0, idle: 9, d: 7, x: 0, y: 0, z: 0, shake: 0 };
function place(x, z, a) { const g = ground(x, z); Object.assign(P, { x, z, y: g.y, a, vx: 0, vz: 0, vy: 0, f: 0, crash: 0 }); P.vis = g.y; cs.yaw = a; cs.snap = 1; }
function toRoad(x = P.x, z = P.z) { const p = nearRoad(x, z, 900, 5), s = p.s; let a = Math.atan2(s.bx - s.ax, s.bz - s.az); if (Math.abs(wrap(a - P.a)) > Math.PI / 2) a += Math.PI; place(p.x, p.z, wrap(a)); }
const key = {}, inp = { l: 0, r: 0, g: 0, b: 0 };
const held = (...c) => c.some(k => key[k]);

const VMAX = [19, 23, 27, 31], ACC = [8, 10, 12, 14], GRIP = [6.5, 8.5, 10.5, 13], OFF = [.5, .6, .72, .85];
function hurt(i) { if (job && job.got) job.hp = Math.max(0, job.hp - i * 2 * [1, .8, .6, .45][st.up.c]); }
function bang(i) { if (i < 4) return; cs.shake = Math.min(1, i / 14); thud(Math.min(1, i / 14)); hurt(i); if (i > 11 && P.mode === 'bike' && !P.crash) { P.crash = 1.15; P.side = R() < .5 ? -1 : 1; P.vx *= .3; P.vz *= .3; toast('', pick(['Yavaş kurye, yavaş!', 'Paket sallandı!', 'Motor sağlam, sen nasılsın?'])); } }
function move(dt) {
  const up = held('KeyW', 'ArrowUp') || inp.g ? 1 : 0, dn = held('KeyS', 'ArrowDown') || inp.b ? 1 : 0, sd = (held('KeyA', 'ArrowLeft') || inp.l ? 1 : 0) - (held('KeyD', 'ArrowRight') || inp.r ? 1 : 0);
  const g = ground(P.x, P.z, P.y); P.road = g.road; const px = P.x, pz = P.z;
  if (P.mode === 'bike') {
    if (P.crash > 0) P.crash = Math.max(0, P.crash - dt);
    const on = P.crash ? 0 : 1, hb = (held('Space') ? 1 : 0) * on, sn = Math.sin(P.a), cn = Math.cos(P.a); let f = P.vx * sn + P.vz * cn, s = P.vx * cn - P.vz * sn; const air = P.y > g.y + .3;
    const vm = VMAX[st.up.m], top = vm * (g.road ? g.road.cl === 6 ? Math.min(1, OFF[st.up.l] + .22) : g.road.cl > 6 ? .75 : 1 : OFF[st.up.l]);
    if (!air) {
      if (up * on && f < top) f += ACC[st.up.m] * Math.max(.06, 1 - Math.max(0, f) / top) * 1.25 * dt; else if (f > 0) f -= Math.min(f, (1.2 + f * .12) * dt);
      if (f > top) f += (top - f) * 1.7 * dt; if (dn * on) f = f > .4 ? f - 19 * dt : Math.max(-4.5, f - 7 * dt); else if (f < 0) f = Math.min(0, f + 6 * dt); if (hb) f -= Math.sign(f) * Math.min(Math.abs(f), 8 * dt);
      const sl = (terr(P.x + sn * 2, P.z + cn * 2) - terr(P.x - sn * 2, P.z - cn * 2)) / 4; if (Math.abs(f) > 1 || up) f -= clamp(sl, -.4, .4) * 5.5 * dt;
      s *= Math.exp(-(hb ? 1.5 : GRIP[st.up.l] * (g.road ? 1 : .6)) * dt); if (hb && Math.abs(s) > 3 && Math.random() < .3) skid();
    }
    P.steer += (sd * on - P.steer) * Math.min(1, 8.5 * dt); const q = Math.abs(f) / vm;
    const da = P.steer * Math.min(1, Math.abs(f) / 4.5) * (2.55 - 1.45 * Math.min(1, q)) * (hb ? 1.5 : 1) * Math.sign(f || 1) * dt; 
    P.vx = f * sn + s * cn; P.vz = f * cn - s * sn; P.a = wrap(P.a + da); P.f = f;
    P.ln += ((P.crash ? P.side * 1.35 * Math.min(1, P.crash * 3) : P.steer * Math.min(1, Math.abs(f) / 13) * .52) - P.ln) * Math.min(1, (P.crash ? 14 : 8) * dt);
  } else {
    const run = held('ShiftLeft', 'ShiftRight') || touch, v = up ? (run ? 6.4 : 3.4) : dn ? -1.8 : 0; P.a = wrap(P.a + sd * 3 * dt); P.f += (v - P.f) * Math.min(1, 10 * dt); P.vx = Math.sin(P.a) * P.f; P.vz = Math.cos(P.a) * P.f; P.ph += P.f * dt * (run ? 2.1 : 2.6);
  }
  P.x += P.vx * dt; P.z += P.vz * dt;
  const lim = 45; if (P.x < W.X0 + lim || P.x > W.X1 - lim || P.z < W.Z0 + lim || P.z > W.Z1 - lim) { P.x = clamp(P.x, W.X0 + lim, W.X1 - lim); P.z = clamp(P.z, W.Z0 + lim, W.Z1 - lim); P.vx *= .5; P.vz *= .5; toast('', 'Haritanın sonu burası'); }
  const h = W.collide(P.x, P.z, P.mode === 'bike' ? .6 : .35, P.y); if (h) { P.x = h.x; P.z = h.z; const vn = P.vx * h.nx + P.vz * h.nz; if (vn < 0) { P.vx -= h.nx * vn * 1.2; P.vz -= h.nz * vn * 1.2; if (P.mode === 'bike') bang(-vn); } }
  for (const c of cars) if (c.on) { const dx = P.x - c.x, dz = P.z - c.z; if (dx * dx + dz * dz > 30 || Math.abs(P.y - c.y) > 2) continue; const s = Math.sin(c.a), k = Math.cos(c.a), lz = dx * s + dz * k, lx = dx * k - dz * s, ex = 1.36, ez = c.k === 'dol' ? 3 : 2.6; if (Math.abs(lx) >= ex || Math.abs(lz) >= ez) continue;
    let nX, nZ; if (c.ig || ex - Math.abs(lx) < ez - Math.abs(lz)) { const g = Math.sign(lx || 1), o = ex - Math.abs(lx); nX = k * g; nZ = -s * g; P.x += nX * o; P.z += nZ * o; } else { const g = Math.sign(lz || 1), o = ez - Math.abs(lz); nX = s * g; nZ = k * g; P.x += nX * o; P.z += nZ * o; }
    if (c.ig) continue; const vn = (P.vx - s * c.v) * nX + (P.vz - k * c.v) * nZ; if (vn < 0) { P.vx -= nX * vn * 1.15; P.vz -= nZ * vn * 1.15; bang(-vn); c.v *= .3; } }
  const g2 = ground(P.x, P.z, P.y); P.vy -= 21 * dt; let ny = P.y + P.vy * dt; if (ny <= g2.y) { if (P.vy < -9) bang(-P.vy * .6); P.vy = clamp((g2.y - P.y) / dt, -14, 7); ny = g2.y; } P.y = ny;
  if (ny < -.35) { splash(); return; }
  if (P.mode === 'bike') { const d = Math.hypot(P.x - px, P.z - pz) * Math.sign(P.f); for (const w of wheels) w.rotation.x += d / .285; }
}
let wet = 0;
function splash() { if (wet) return; wet = 1; $('fade').classList.add('on'); noise(.5, 600, .5); toast('', 'Denize düştün! Çanta da ıslandı.'); hurt(14); setTimeout(() => { if (P.mode === 'foot') { P.mode = 'bike'; } toRoad(); wet = 0; $('fade').classList.remove('on'); }, 550); }
function hop() {
  if (P.crash || phase === 'off') return;
  if (P.mode === 'bike') { if (Math.abs(P.f) > 4) return toast('', 'Önce yavaşla'); Object.assign(BK, { x: P.x, y: P.y, z: P.z, a: P.a }); P.mode = 'foot'; const h = W.collide(P.x + Math.cos(P.a) * 1.1, P.z - Math.sin(P.a) * 1.1, .4, P.y); P.x = h ? h.x : P.x + Math.cos(P.a) * 1.1; P.z = h ? h.z : P.z - Math.sin(P.a) * 1.1; P.f = P.vx = P.vz = 0; P.ln = 0; }
  else if (Math.hypot(P.x - BK.x, P.z - BK.z) < 4.5) { P.mode = 'bike'; P.x = BK.x; P.z = BK.z; P.y = BK.y; P.a = BK.a; P.f = P.vx = P.vz = 0; } else toast('', 'Motorun uzakta. R ile yanına çağır.');
}

// ---------- trafik ve yayalar
const VC = [17, 13, 11, 9.5, 7];
function spawnCar(c) {
  for (let k = 0; k < 8; k++) {
    const t = R() * TAU, d = 130 + R() * 170, p = nearRoad(P.x + Math.sin(t) * d, P.z + Math.cos(t) * d, 24, 4); if (!p || p.s.hw < 2.9) continue;
    if (Math.hypot(p.x - P.x, p.z - P.z) < 95 || cars.some(o => o.on && Math.hypot(o.x - p.x, o.z - p.z) < 14)) continue;
    const s = p.s, fw = s.ow || R() < .5; c.s = s; c.from = fw ? s.a : s.b; c.to = fw ? s.b : s.a; const dx = (nx[c.to] - nx[c.from]) / s.len, dz = (nz[c.to] - nz[c.from]) / s.len, o = s.ow ? 0 : s.hw * .5;
    Object.assign(c, { on: true, x: p.x - dz * o, z: p.z + dx * o, a: Math.atan2(dx, dz), v: 5, stuck: 0 }); c.y = ground(c.x, c.z).y; c.m.visible = true; return;
  }
}
function traffic(dt) {
  for (const c of cars) {
    if (!c.on) { if (R() < dt * 3) spawnCar(c); continue; }
    if (Math.hypot(c.x - P.x, c.z - P.z) > 340 || c.stuck > 9) { c.on = false; c.m.visible = false; continue; }
    c.ig = Math.max(0, (c.ig || 0) - dt); const s = c.s, dx = (nx[c.to] - nx[c.from]) / s.len, dz = (nz[c.to] - nz[c.from]) / s.len, o = (s.ow ? 0 : s.hw * .55) + (c.ig ? 1.5 : 0), tr = Math.min(4, s.len * .3), wx = nx[c.to] - dx * tr - dz * o, wz = nz[c.to] - dz * tr + dx * o, rx = wx - c.x, rz = wz - c.z;
    if (rx * dx + rz * dz < Math.max(1.5, c.v * .22)) {
      const op = ADJ[c.to].filter(e => e.s.cl <= 4 && e.fwd && e.to !== c.from); if (!op.length) { const b = ADJ[c.to].find(e => e.to === c.from && e.fwd); if (!b || Math.hypot(c.x - P.x, c.z - P.z) > 80) { c.on = false; c.m.visible = false; continue; } op.push(b); }
      const n = op.length > 1 && R() < .65 ? op.reduce((a, b) => b.s.cl < a.s.cl ? b : a) : pick(op); c.from = c.to; c.to = n.to; c.s = n.s; continue;
    }
    const da = wrap(Math.atan2(rx, rz) - c.a), f = [Math.sin(c.a), Math.cos(c.a)]; let want = VC[Math.min(4, s.cl)] * Math.max(.22, 1 - Math.abs(da) * .85), blk = 0;
    const see = (x, z, me) => { const ex = x - c.x, ez = z - c.z, fw = ex * f[0] + ez * f[1], lt = Math.abs(ex * f[1] - ez * f[0]); if (fw > 0 && fw < 7 + c.v * 1.1 && lt < 1.9) { want = Math.min(want, Math.max(0, (fw - 5.6) * 1.1)); if (me && fw < 8) blk = 1; } };
    for (const o2 of cars) if (o2 !== c && o2.on) see(o2.x, o2.z); if (c.ig) want = Math.min(want, 3); else see(P.x, P.z, 1);
    if (blk && c.v < 1) { c.honk += dt; if (c.honk > 1.8) { c.honk = 0; c.ig = 4; horn(.04, 330); } }
    c.stuck = c.v < .3 && !blk ? c.stuck + dt : 0; c.v += clamp(want - c.v, -14 * dt, 4 * dt); c.a = wrap(c.a + clamp(da, -1, 1) * Math.min(1, dt * (1.4 + c.v * .34))); c.x += Math.sin(c.a) * c.v * dt; c.z += Math.cos(c.a) * c.v * dt;
    const y = ground(c.x, c.z, c.y).y, yf = ground(c.x + f[0] * 1.6, c.z + f[1] * 1.6, c.y + .6).y; c.y += (y - c.y) * Math.min(1, 14 * dt); c.m.position.set(c.x, c.y + .18, c.z); c.m.rotation.y = c.a; c.m.rotation.x += (-Math.atan((yf - y) / 1.6) - c.m.rotation.x) * Math.min(1, 8 * dt);
  }
}
const peds = [];
function makePed(i) { const p = person({ j: ['#f2b632', '#3b7f6a', '#c8553d', '#35567d', '#efe8da', '#8a4f7d'][i % 6], p: ['#33424d', '#8a7a62', '#2b2b30'][i % 3], h: ['#2a1c14', '#6b4327', '#151515', '#b98b4d'][i % 4], s: ['#d9a37c', '#c68b62', '#e8bd9b'][i % 3] }); p.g.visible = false; scene.add(p.g); peds.push({ p, on: false, ph: R() * 6, dodge: 0 }); }
function people(dt) {
  for (const e of peds) {
    if (!e.on) { if (R() > dt * 2) continue; const t = R() * TAU, d = 45 + R() * 75, p = nearRoad(P.x + Math.sin(t) * d, P.z + Math.cos(t) * d, 18, 5); if (!p || p.s.len < 12 || p.s.cl < 1) continue; const s = p.s; e.s = s; e.t = p.t; e.dir = R() < .5 ? 1 : -1; e.side = R() < .5 ? 1 : -1; e.o = s.hw + .8; e.on = true; e.p.g.visible = true; }
    const s = e.s, dx = (s.bx - s.ax) / s.len, dz = (s.bz - s.az) / s.len; e.t += e.dir * 1.25 * dt / s.len; if (e.t < 0 || e.t > 1) { const n = e.t > 1 ? s.b : s.a, op = ADJ[n].filter(q => q.s !== s && q.s.cl <= 5 && q.s.len > 4); if (op.length) { const q = pick(op); e.s = q.s; e.dir = q.s.a === n ? 1 : -1; e.t = e.dir > 0 ? 0 : 1; e.o = q.s.hw + .8; } else { e.dir *= -1; e.t = clamp(e.t, 0, 1); } continue; }
    const o = (e.o + e.dodge) * e.side, x = lerp(s.ax, s.bx, e.t) - dz * o, z = lerp(s.az, s.bz, e.t) + dx * o, D = Math.hypot(x - P.x, z - P.z); if (D > 150 || W.inside(x, z)) { e.on = false; e.p.g.visible = false; continue; }
    const fear = P.mode === 'bike' && Math.abs(P.f) > 5 && D < 4.5; e.dodge += ((fear ? 1.8 : 0) - e.dodge) * Math.min(1, dt * (fear ? 9 : 1.5)); if (fear && D < 2.6 && !e.yell) { e.yell = 6; toast('', pick(['“Kaldırım burası kurye!”', '“Yavaş evladım!”', '“Önüne baksana!”'])); } e.yell = Math.max(0, (e.yell || 0) - dt);
    e.ph += dt * (fear ? 12 : 5.2); e.p.walk(e.ph, fear ? 1 : .6); e.p.g.position.set(x, ground(x, z, P.y + 3).y + .14 + (fear ? .12 : 0), z); e.p.g.rotation.y = Math.atan2(dx * e.dir, dz * e.dir);
  }
}

// ---------- ses
let AC, eng, engF, engG, mas, sea;
function audio() {
  if (AC) return AC.resume(); try { AC = new (window.AudioContext || webkitAudioContext)(); } catch (e) { return; }
  mas = AC.createGain(); mas.gain.value = sound ? .8 : 0; mas.connect(AC.destination); engG = AC.createGain(); engG.gain.value = 0; engF = AC.createBiquadFilter(); engF.type = 'lowpass'; engF.frequency.value = 500; engF.connect(engG); engG.connect(mas);
  eng = [['sawtooth', 1], ['square', .5], ['triangle', 2.01]].map(([t, m]) => { const o = AC.createOscillator(); o.type = t; o.frequency.value = 50 * m; o.connect(engF); o.start(); return [o, m]; });
  const b = AC.createBuffer(1, AC.sampleRate * 3, AC.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) d[i] = (l = l * .985 + (R() * 2 - 1) * .015) * 9; const s = AC.createBufferSource(); s.buffer = b; s.loop = true; sea = AC.createGain(); sea.gain.value = 0; s.connect(sea); sea.connect(mas); s.start();
}
function tone(f, t, d, v = .12, ty = 'triangle') { if (!AC) return; const o = AC.createOscillator(), g = AC.createGain(), n = AC.currentTime + t; o.type = ty; o.frequency.value = f; g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + .012); g.gain.exponentialRampToValueAtTime(.0008, n + d); o.connect(g); g.connect(mas); o.start(n); o.stop(n + d + .05); }
function noise(d, f, v) { if (!AC) return; const b = AC.createBuffer(1, AC.sampleRate * d, AC.sampleRate), q = b.getChannelData(0); for (let i = 0; i < q.length; i++) q[i] = (R() * 2 - 1) * (1 - i / q.length) ** 2; const s = AC.createBufferSource(), l = AC.createBiquadFilter(), g = AC.createGain(); l.type = 'lowpass'; l.frequency.value = f; g.gain.value = v; s.buffer = b; s.connect(l); l.connect(g); g.connect(mas); s.start(); }
const thud = v => noise(.3, 420, v * .9), skid = () => noise(.09, 2600, .05), horn = (v = .09, f = 415) => { tone(f, 0, .28, v, 'square'); tone(f * 1.25, 0, .28, v, 'square'); };
const ding = n => [523, 659, 784, 1047, 1319].slice(0, n).forEach((f, i) => tone(f, i * .085, .4));
function hum() { if (!AC) return; const on = P.mode === 'bike' && !paused, v = Math.abs(P.f), gear = v < 7 ? v / 7 : v < 15 ? .35 + (v - 7) / 12 : .45 + (v - 15) / 24, f = 42 + gear * 78, t = AC.currentTime; for (const [o, m] of eng) o.frequency.setTargetAtTime(f * m, t, .05); engF.frequency.setTargetAtTime(320 + v * 45, t, .08); engG.gain.setTargetAtTime(on ? .045 + (held('KeyW', 'ArrowUp') || inp.g ? .05 : 0) : 0, t, .08); const h = terr(P.x, P.z); sea.gain.setTargetAtTime(paused ? .02 : clamp(.3 - h * .016, .02, .3), t, .5); }

// ---------- arayüz
let toT; function toast(b, s) { const e = $('toast'); e.replaceChildren(); if (b) { const q = document.createElement('b'); q.textContent = b; e.append(q); } e.append(s || ''); e.classList.add('on'); clearTimeout(toT); toT = setTimeout(() => e.classList.remove('on'), b ? 3200 : 1900); }
const open = id => { paused = true; $(id).hidden = false; for (const k in key) key[k] = false; inp.l = inp.r = inp.g = inp.b = 0; const b = $(id).querySelector('button.go'); b && b.focus({ preventScroll: true }); };
const modal = () => ['gar', 'mapm', 'menu', 'card'].find(i => !$(i).hidden);
const shut = id => { $(id).hidden = true; paused = !!modal(); if (!paused) cv.focus({ preventScroll: true }); };
function card(t, p, b, fn, sum, img) { const im = $('kimg'); im.hidden = !img; if (img) { im.src = 'images/' + img[0] + '.webp'; im.alt = img[1]; } $('kt').textContent = t; $('kp').textContent = p; $('kb').textContent = b; $('ks').hidden = !sum; if (sum) $('ks').replaceChildren(...sum.map(([v, l]) => { const d = document.createElement('div'), q = document.createElement('b'); q.textContent = v; d.append(q, l); return d; })); $('kb').onclick = () => { shut('card'); fn && fn(); }; open('card'); }
function hud() {
  $('cash').textContent = tl(st.money); $('star').textContent = st.done ? `${(st.stars / st.done).toFixed(1).replace('.', ',')} yıldız, ${st.done} teslimat` : 'İlk teslimatını yap';
  const c = CHAP[st.ch]; $('cname').textContent = st.fin ? 'Serbest mesai' : phase === 'final' || (job && job.fin) ? 'Final gecesi' : c.n; $('cprog').textContent = st.fin ? 'Tüm Şile açık' : job && job.fin ? '3 yurt, tek sefer' : `${st.inCh}/${c.need} teslimat`;
  $('pips').hidden = !!st.fin; $('pips').replaceChildren(...Array.from({ length: c.need }, (_, i) => { const e = document.createElement('i'); if (i < st.inCh) e.className = 'on'; return e; }));
}
function garage() {
  $('ups').replaceChildren(...UPS.map(([k, n, d]) => { const e = document.createElement('div'), l = st.up[k]; e.className = 'up'; e.innerHTML = `<b>${n}</b><p>${d}</p><div class="lv">${[0, 1, 2].map(i => `<i class="${i < l ? 'on' : ''}"></i>`).join('')}</div><button id="up-${k}" ${l > 2 || st.money < COST[l] ? 'disabled' : ''}>${l > 2 ? 'Tamam' : tl(COST[l])}</button>`; e.querySelector('button').onclick = () => { if (l > 2 || st.money < COST[l]) return; st.money -= COST[l]; st.up[k]++; ding(3); save(); hud(); garage(); }; return e; }));
  if ($('gar').hidden) open('gar');
}

// ---------- siparişler
for (const p of PICKS) { const c = curb(p.x, p.z); p.c = c; }
const addr = (cx, cz, r) => { for (let k = 0; k < 60; k++) { const b = pick(B); if (b.k || Math.hypot(b.cx - cx, b.cz - cz) > r) continue; const c = curb(b.cx, b.cz, 4); if (c.p.d > 30 || !c.p.s.nm) continue; return { n: W.names[c.p.s.nm], c }; } return null; };
function offer(pk, dr) { const tr = tree(dr.c.p), w = path(tr, pk.c.x, pk.c.z), d = w.len; return { pk, dr, tr, d, item: pick(pk.i), pay: Math.round((35 + d * .075) / 5) * 5, par: d / (9.5 + st.ch * .5) + 22 }; }
function newOffers() {
  offers = []; phase = 'offers'; const ch = st.fin ? R() * 3 | 0 : st.ch, far = [[90, 1500], [250, 2600], [60, 1400]][ch], used = new Set(), near = PICKS.filter(p => p.ch === ch || (ch === 1 && p.ch === 0)).sort((a, b) => Math.hypot(a.c.x - P.x, a.c.z - P.z) - Math.hypot(b.c.x - P.x, b.c.z - P.z)).slice(0, 4); let k = 0;
  if (!st.fin && ch === 2 && st.inCh === 0) { const d = DROPS.find(d => d.n === 'Turuncu Yurt'); d.c = d.c || curb(d.x, d.z); offers.push(offer(PICKS[0], d)); offers.push(offer(PICKS[8], d)); }
  else while (offers.length < 3 && k++ < 80) {
    const pk = pick(near); let dr;
    if (R() < .4 && ch < 2) dr = addr(pk.x, pk.z, 1100); else { dr = pick(DROPS.filter(d => d.ch === ch || (ch === 1 && d.ch === 0))); dr.c = dr.c || curb(dr.x, dr.z); }
    if (!dr || used.has(pk.n) || used.has(dr.n)) continue; const l = Math.hypot(dr.c.x - pk.c.x, dr.c.z - pk.c.z); if (k < 60 && (l < far[0] || l > far[1])) continue; used.add(pk.n); used.add(dr.n); offers.push(offer(pk, dr));
  }
  offers.sort((a, b) => a.d - b.d);
  $('olist').replaceChildren(...offers.map((o, i) => { const b = document.createElement('button'); b.className = 'o'; b.id = 'of' + i; const q = (t, x, c) => { const e = document.createElement(t); e.textContent = x; if (c) e.className = c; return e; }; b.append(q('b', o.item), q('span', tl(o.pay), 'pay'), q('span', `${o.pk.n} → ${o.dr.n}`), q('span', km(o.d), 'km')); b.onclick = () => take(i); return b; }));
  $('offers').hidden = false; document.body.classList.add('offering'); hud(); tone(880, 0, .18, .07); tone(1175, .12, .25, .07);
}
let tgt = null, route = null, rT = 0;
function aim(c, tr) { tgt = { c, tr: tr || tree(c.p) }; mark.position.set(c.x, ground(c.x, c.z).y + .35, c.z); mark.visible = true; rT = 0; }
function take(i) { const o = offers[i]; if (!o || phase !== 'offers') return; job = { ...o, got: 0, t: 0, hp: 100 }; phase = 'pickup'; $('offers').hidden = true; document.body.classList.remove('offering'); aim(o.pk.c); ding(2); $('job').hidden = false; $('jt').textContent = o.pk.n; $('jn').textContent = 'Siparişi al: ' + o.item; $('heat').hidden = $('hp').hidden = true; cv.focus({ preventScroll: true }); }
function waiter(c) { cust.g.visible = true; let x = c.x + c.ux * 3.2, z = c.z + c.uz * 3.2; const h = W.collide(x, z, .5, 0); if (h) { x = h.x; z = h.z; } cust.g.position.set(x, ground(x, z, P.y + 4).y + .14, z); cust.g.rotation.y = Math.atan2(c.x - x, c.z - z); }
function showDrop() { $('jt').textContent = job.dr.n; $('jn').textContent = job.fin ? `${job.k + 1}. paket: ${job.item}` : 'Teslim et: ' + job.item; $('heat').hidden = $('hp').hidden = false; $('heat').firstChild.textContent = job.fin ? 'Süre' : 'Sıcaklık'; waiter(job.dr.c); }
const heat = () => job.fin ? clamp(1 - job.t / job.lim, 0, 1) : clamp(1 - job.t / (job.par * 2 * [1, 1.15, 1.32, 1.5][st.up.c]), 0, 1);
function arrive() {
  if (phase === 'pickup') { job.got = 1; job.t = 0; phase = 'deliver'; ding(2); if (job.fin) { aim(job.dr.c); toast('3 paket çantada', 'Süre başladı!'); } else { aim(job.dr.c, job.tr); toast('Paket çantada', 'Soğumadan yetiştir.'); } showDrop(); return; }
  if (job.fin) { job.k++; ding(3); if (job.k < 3) { toast(`${3 - job.k} paket kaldı`, 'Aynen devam!'); job.dr = job.L[job.k]; aim(job.dr.c); showDrop(); hud(); return; } return endFinal(true); }
  const h = heat() * 100; let s = h >= 55 ? 5 : h >= 42 ? 4 : h >= 28 ? 3 : h >= 12 ? 2 : 1; if (job.hp < 72) s--; if (job.hp < 40) s--; s = Math.max(1, s);
  const tip = s > 3 ? Math.round(job.pay * (s - 3) * .2) : s < 3 ? -Math.round(job.pay * .2) : 0; st.money += job.pay + tip; st.done++; st.stars += s; if (!st.fin) st.inCh++;
  toast('★'.repeat(s) + '☆'.repeat(5 - s), `${pick(SAY[s])} +${tl(job.pay)}${tip > 0 ? `, bahşiş ${tl(tip)}` : tip ? `, kesinti ${tl(-tip)}` : ''}`); ding(s); cust.joy = 2.2; clear(); save(); hud();
  if (!st.fin && st.inCh >= CHAP[st.ch].need) setTimeout(next, 2600); else setTimeout(() => { if (phase === 'idle') newOffers(); }, 2400);
}
function clear() { job = null; tgt = null; route = null; mark.visible = false; phase = 'idle'; $('job').hidden = true; setTimeout(() => { if (phase !== 'deliver') cust.g.visible = false; }, 2300); }
function next() {
  if (st.ch < 2) { st.ch++; st.inCh = 0; todT = CHAP[st.ch].tod; save(); hud(); const c = CHAP[st.ch]; return card(c.t, c.p, 'Başla', newOffers, null, c.img); }
  finalCard();
}
function finalCard() { phase = 'final'; hud(); card('Final gecesi', 'Üç yurt aynı anda sipariş verdi. Kampüs Kahve’den üç paketi al; Turuncu, Mavi ve Bordo Yurt’a süre bitmeden yetiştir. Bu, mesainin son işi.', 'Hazırım', startFinal, null, ['final', 'Kurye çantasında üç paket, kahveler ve tostlar']); }
function startFinal() {
  const L = ['Turuncu Yurt', 'Mavi Yurt', 'Bordo Yurt'].map(n => { const d = DROPS.find(q => q.n === n); d.c = d.c || curb(d.x, d.z); return d; }), pk = PICKS.find(p => p.n === 'Kampüs Kahve'); let len = 0, a = pk.c; for (const d of L) { len += path(tree(d.c.p), a.x, a.z).len; a = d.c; }
  job = { fin: 1, k: 0, L, pk, dr: L[0], item: 'kahve ve tost', got: 0, t: 0, hp: 100, lim: len / 13 + 30, par: 1 }; phase = 'pickup'; aim(pk.c); $('job').hidden = false; $('jt').textContent = pk.n; $('jn').textContent = 'Üç paketi al'; $('heat').hidden = $('hp').hidden = true; hud();
}
function endFinal(ok) {
  if (!ok) { clear(); phase = 'final'; return card('Süre doldu', 'Yurtlar aç kaldı ama gece uzun. Virajlarda el frenini kullanmayı dene.', 'Tekrar dene', startFinal); }
  st.fin = 1; st.money += 1000; st.done++; st.stars += 5; cust.joy = 3; ding(5); clear(); save(); hud();
  setTimeout(() => card('Şile’nin kuryesi', 'Finaller kurtuldu, kampüs doydu. Artık bütün Şile’de serbestçe çalışabilirsin.', 'Serbest devam et', newOffers, [[st.done, 'teslimat'], [(st.stars / st.done).toFixed(1).replace('.', ','), 'yıldız ortalaması'], [`${st.found.length}/${VIEWS.length}`, 'manzara noktası']], ['cover', 'Kırmızı motorlu kurye, arkada Şile Feneri']), 2400);
}
function drop() { if (!job) return; const f = job.fin; clear(); if (f) { phase = 'final'; finalCard(); } else newOffers(); }

let vT = 0, last = null;
function back() { const p = route.pts; let i = 1, l = 0; while (i < p.length - 1 && (l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])) < 14) i++; const x = p[i][0] - P.x, z = p[i][1] - P.z; return Math.hypot(x, z) > 9 && Math.abs(wrap(Math.atan2(x, z) - P.a)) > 2.1; }
function logic(dt) {
  if (job) {
    if (job.got) { job.t += dt; if (job.fin && job.t > job.lim) return endFinal(false); }
    const d = Math.hypot(P.x - tgt.c.x, P.z - tgt.c.z); if ((rT -= dt) <= 0) { rT = .2; route = path(tgt.tr, P.x, P.z); $('jd').textContent = d < 40 ? Math.round(d) + ' m' : km(route.len); }
    if (job.got) { const h = heat(), e = $('heat'), q = $('hp'); e.querySelector('i').style.transform = `scaleX(${h})`; e.lastChild.textContent = job.fin ? Math.ceil(job.lim - job.t) + ' sn' : Math.round(h * 100) + '%'; q.querySelector('i').style.transform = `scaleX(${job.hp / 100})`; q.lastChild.textContent = Math.round(job.hp) + '%'; }
    if (d < 5.4 && Math.hypot(P.vx, P.vz) < 5.5 && !P.crash) arrive();
  }
  if ((vT -= dt) > 0) return; vT = .25;
  for (const [n, x, z, r, t] of VIEWS) if (!st.found.includes(n) && Math.hypot(P.x - x, P.z - z) < r) { st.found.push(n); st.money += 40; toast(n, `${t} Manzara noktası ${st.found.length}/${VIEWS.length}, +${tl(40)}`); ding(4); save(); hud(); break; }
  const r = P.road && P.road.nm ? W.names[P.road.nm] : null; if (r) last = r; const pl = PLACES.reduce((a, b) => Math.hypot(b[1] - P.x, b[2] - P.z) < Math.hypot(a[1] - P.x, a[2] - P.z) ? b : a)[0], nm = r || (P.road ? last : null) || pl;
  if ($('sname').textContent !== nm) { $('sname').textContent = nm; $('street').className = /Cad|Yol|Meydan/.test(nm) ? 'cad' : ''; } $('sdist').textContent = nm === pl ? 'Şile' : pl + ', Şile';
  const hint = P.mode === 'foot' ? (Math.hypot(P.x - BK.x, P.z - BK.z) < 4.5 ? (touch ? '' : 'E: motora bin') : '') : job && Math.hypot(P.x - tgt.c.x, P.z - tgt.c.z) < 14 && Math.abs(P.f) > 5.5 ? 'Yavaşla' : job && route && back() ? 'Hedef arkanda, geri dön' : ''; $('hint').hidden = !hint; $('hint').textContent = hint; $('tE').textContent = P.mode === 'bike' ? 'İn' : 'Bin';
}

// ---------- haritalar
const mini = $('mini'), mx = mini.getContext('2d');
const line = (c, pts, w) => { c.lineJoin = c.lineCap = 'round'; for (const [s, l] of [['#8e1c0b', w * 1.5], [RED, w]]) { c.strokeStyle = s; c.lineWidth = l; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); } };
const dot = (c, x, z, r, f) => { c.beginPath(); c.arc(x, z, r, 0, TAU); c.fillStyle = f; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = r * .4; c.stroke(); };
function drawMini() {
  const S = 392, z = 1.15 - Math.min(.45, Math.abs(P.f) * .016), ms = W.ms; mx.setTransform(1, 0, 0, 1, 0, 0); mx.fillStyle = '#86c2cf'; mx.fillRect(0, 0, S, S); mx.translate(S / 2, S * .6); mx.rotate(-Math.PI / 2 - Math.atan2(Math.cos(cs.yaw), Math.sin(cs.yaw))); mx.scale(z, z); mx.translate(-P.x, -P.z);
  const r = 260 / z; const sx = (P.x - r - W.X0) * ms, sz = (P.z - r - W.Z0) * ms, q = 2 * r * ms; mx.drawImage(W.map, sx, sz, q, q, P.x - r, P.z - r, 2 * r, 2 * r); if (route) line(mx, route.pts, 8 / z);
  for (const p of PICKS) if (Math.hypot(p.c.x - P.x, p.c.z - P.z) < r && (!job || job.pk !== p)) dot(mx, p.c.x, p.c.z, 7 / z, '#12579b');
  if (P.mode === 'foot') dot(mx, BK.x, BK.z, 8 / z, '#10262e');
  if (tgt) { let dx = tgt.c.x - P.x, dz = tgt.c.z - P.z; const d = Math.hypot(dx, dz), m = 138 / z, k = d > m ? m / d : 1; dot(mx, P.x + dx * k, P.z + dz * k, 13 / z, RED); }
  mx.setTransform(1, 0, 0, 1, S / 2, S * .6); mx.rotate(cs.yaw - P.a); mx.beginPath(); mx.moveTo(0, -19); mx.lineTo(14, 15); mx.lineTo(0, 7); mx.lineTo(-14, 15); mx.closePath(); mx.fillStyle = '#10262e'; mx.strokeStyle = '#fff'; mx.lineWidth = 5; mx.stroke(); mx.fill();
}
function bigMap() {
  open('mapm'); const c = $('big'), sc = c.parentNode, vw = sc.clientWidth, vh = Math.max(260, innerHeight - 150), s = Math.max(vw / W.map.width, Math.min(1, 1500 / W.map.width)), dpr = Math.min(2, devicePixelRatio || 1), w = W.map.width * s, h = W.map.height * s; c.width = w * dpr; c.height = h * dpr; c.style.width = w + 'px'; c.style.height = h + 'px'; sc.style.maxHeight = vh + 'px';
  const g = c.getContext('2d'); g.scale(dpr, dpr); g.drawImage(W.map, 0, 0, w, h); const X = x => (x - W.X0) * W.ms * s, Z = z => (z - W.Z0) * W.ms * s; if (route) line(g, route.pts.map(p => [X(p[0]), Z(p[1])]), 4);
  g.font = '700 14px Overpass,sans-serif'; g.textAlign = 'center'; const lab = (n, x, z, k) => { g.lineWidth = 4; g.strokeStyle = '#fff'; g.strokeText(n, X(x), Z(z) - 9); g.fillStyle = k; g.fillText(n, X(x), Z(z) - 9); };
  for (const [n, x, z] of VIEWS) { dot(g, X(x), Z(z), 5, st.found.includes(n) ? '#1f8a4c' : '#7a868a'); lab(n, x, z, '#10262e'); } for (const p of PICKS) dot(g, X(p.c.x), Z(p.c.z), 4, '#12579b'); if (tgt) dot(g, X(tgt.c.x), Z(tgt.c.z), 8, RED); dot(g, X(P.x), Z(P.z), 7, '#10262e'); lab('Sen', P.x, P.z, RED);
  sc.scrollLeft = X(P.x) - vw / 2; sc.scrollTop = Z(P.z) - vh / 2;
}

// ---------- çizim
const tmp = new T.Matrix4();
function draw(dt) {
  const t = clock; W.U.uTime.value = t; for (const f of W.anim) f(t);
  if (Math.abs(todT - tod) > .001) tod += clamp(todT - tod, -dt * .12, dt * .12); W.setTod(tod);
  P.vis += (P.y - P.vis) * Math.min(1, 18 * dt); const lift = .18;
  const b = P.mode === 'bike', bp = b ? P : BK; bike.position.set(bp.x, (b ? P.vis : BK.y) + lift, bp.z); const s = Math.sin(bp.a), c = Math.cos(bp.a), ya = ground(bp.x + s * .7, bp.z + c * .7, bp.y + .5).y, yb = ground(bp.x - s * .7, bp.z - c * .7, bp.y + .5).y, sl = b && P.y > ground(P.x, P.z, P.y).y + .3 ? -.05 : Math.atan((ya - yb) / 1.4);
  P.pit += (sl - P.pit) * Math.min(1, 10 * dt); bike.rotation.set(-P.pit, bp.a, 0); lean.rotation.z = b ? -P.ln : -.16; fork.rotation.y = b ? P.steer * .42 : .4; rider.g.visible = b; rider.g.rotation.z = b ? P.ln * .25 : 0;
  walker.g.visible = !b; if (!b) { walker.g.position.set(P.x, P.vis + .16, P.z); walker.g.rotation.y = P.a; walker.walk(P.ph, Math.min(1, Math.abs(P.f) / 5)); }
  head.intensity = b ? W.night * 190 : 0; head.position.set(bp.x + s * .7, P.vis + 1.2, bp.z + c * .7); head.target.position.set(bp.x + s * 14, P.vis - .6, bp.z + c * 14);
  if (mark.visible) { ring.scale.setScalar(1 + Math.sin(t * 4) * .05); colM.uniforms.c.value.set(phase === 'pickup' ? '#1c86d1' : RED); ringM.color.set(phase === 'pickup' ? '#1c86d1' : RED); }
  if (cust.g.visible) { const j = cust.joy > 0; if (j) cust.joy -= dt; for (const i of [0, 1]) { cust.arms[i][0].rotation.set(j ? -2.7 : i ? 0 : -2.5, 0, (i ? -1 : 1) * (j ? .3 : 0) + (i ? 0 : Math.sin(t * 7) * .35)); } if (j) cust.g.position.y += Math.cos(t * 13) * dt * 3; }
  // yoldaki oklar
  let n = 0; if (route && phase !== 'idle') { let need = 9 + (t * 5 % 7), i = 1, acc = 0; const pts = route.pts; while (n < CH && i < pts.length) { const [ax, az] = pts[i - 1], [bx2, bz] = pts[i], l = Math.hypot(bx2 - ax, bz - az); if (acc + l < need) { acc += l; i++; continue; } const q = (need - acc) / l, x = lerp(ax, bx2, q), z = lerp(az, bz, q), y = ground(x, z, P.y + 14).y; chv.setMatrixAt(n++, tmp.copy(mat4(x, y + .55, z, Math.atan2(bx2 - ax, bz - az), 1.05, 1, 1.05))); need += 7; } } chv.count = n; chv.instanceMatrix.needsUpdate = true;
  // kamera
  if (!started) { const f = W.fener, q = Math.sin(t * .045) * .5 + .75; cam.position.set(f.x + Math.sin(q) * 43, f.y + 25 + Math.sin(t * .13) * 2, f.z + Math.cos(q) * 43); const sx = cam.aspect > 1 ? 17 : 0; cam.lookAt(f.x - Math.cos(q) * sx, f.y + 8, f.z + Math.sin(q) * sx); W.follow(f.x, f.y, f.z, cam); }
  else {
    cs.idle += dt; if (cs.idle > 1.3 && Math.abs(P.f) > 1.5) { cs.oy *= Math.exp(-2.6 * dt); cs.op *= Math.exp(-2.6 * dt); }
    cs.yaw = cs.snap ? P.a : wrap(cs.yaw + wrap(P.a - cs.yaw) * Math.min(1, (b ? 4.6 : 5.5) * dt)); const v = Math.abs(P.f), ya2 = cs.yaw + cs.oy + (P.f < -1 ? 0 : 0), want = b ? 6.1 + v * .085 : 4.1, hgt = (b ? 2.7 : 2.3) + cs.op * 5, fx = Math.sin(ya2), fz = Math.cos(ya2); let d = want;
    for (let k = 1; k <= 8; k++) { const q = want * k / 8, x = P.x - fx * q, z = P.z - fz * q, h = W.inside(x, z); if (h && P.vis + 1.2 + (hgt - 1.2) * k / 8 < h.top) { d = Math.max(1.6, q - want / 8 - .4); break; } }
    cs.d = cs.snap ? d : cs.d + (d - cs.d) * Math.min(1, (d < cs.d ? 14 : 3) * dt); const x = P.x - fx * cs.d, z = P.z - fz * cs.d, y = Math.max(P.vis + lerp(1.7, hgt, clamp(cs.d / want, 0, 1)), Math.max(0, terr(x, z)) + .9), k = cs.snap ? 1 : Math.min(1, 12 * dt); cs.y += (y - cs.y) * k; cs.snap = 0; cs.shake = Math.max(0, cs.shake - dt * 2.4); const sh = cs.shake * .28;
    cam.position.set(x + (R() - .5) * sh, cs.y + (R() - .5) * sh, z + (R() - .5) * sh); cam.lookAt(P.x + fx * 3, P.vis + (b ? 1.35 : 1.45) - cs.op * .8, P.z + fz * 3); const fov = (cam.aspect < 1 ? 74 : 60) + v * .45; if (Math.abs(fov - cam.fov) > .1) { cam.fov += (fov - cam.fov) * Math.min(1, 4 * dt); cam.updateProjectionMatrix(); } W.follow(P.x + fx * 35, P.y, P.z + fz * 35, cam);
  }
  W.clouds.position.set(cam.position.x * .9, 0, cam.position.z * .9); W.clouds.rotation.y = t * .002;
  ren.render(scene, cam);
}
let fr = 0, prev = 0, slow = 0, seen = 0;
function cull() { for (const o of W.far) { const s = o.s; o.m.visible = Math.hypot(s.center.x - cam.position.x, s.center.z - cam.position.z) - s.radius < o.d; } }
function tick(dt) {
  clock += dt; if (started && !paused && !wet) { const n = dt > .02 ? Math.ceil(dt / .0167) : 1; for (let i = 0; i < n; i++) move(dt / n); traffic(dt); people(dt); logic(dt); } else if (!started) traffic(0);
  if (fr % 12 === 0) cull(); draw(dt); if (started && fr % 2 === 0) { drawMini(); $('spd').textContent = Math.round(Math.abs(P.f) * 3.6); } if (fr % 3 === 0) hum(); fr++;
}
// Yavaş bilgisayarda çözünürlüğü düşürür. Düşürmek işe yaramıyorsa (ekran zaten 30 kareye sabitse) geri alır.
let was = 0, oldPr = 0, qLock = 0;
function quality(a) {
  if (qLock) return;
  if (was && a > was * .93) { pr = oldPr; size(); qLock = 1; return; }
  was = 0; if (a < .027) return;
  if (pr > .8) { oldPr = pr; was = a; pr = Math.max(.75, pr * .72); size(); } else { qLock = 1; ren.shadowMap.enabled = false; W.sun.castShadow = false; }
}
function loop(now) {
  requestAnimationFrame(loop); const raw = (now - prev) / 1000; prev = now; if (document.hidden) return; tick(clamp(raw, .001, .05));
  if (raw < .2 && started && !paused) { slow += raw; if (++seen === 90) { const a = slow / 90; seen = slow = 0; quality(a); } }
}

// ---------- girdiler
const USE = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space']);
addEventListener('keydown', e => {
  if (!started || e.ctrlKey || e.metaKey || e.altKey) return; const m = modal();
  if (e.code === 'Escape' || (m === 'mapm' && e.code === 'KeyM') || (m === 'gar' && e.code === 'KeyG')) { if (m && m !== 'card') shut(m); else if (!m) open('menu'); e.preventDefault(); return; } if (m) return;
  if (USE.has(e.code)) e.preventDefault(); if (e.repeat) return; key[e.code] = true; const k = e.code;
  if (k === 'KeyE') hop(); else if (k === 'KeyM') bigMap(); else if (k === 'KeyG') garage(); else if (k === 'KeyH') horn(); else if (k === 'KeyR') { if (P.mode === 'foot') { const p = nearRoad(P.x, P.z, 300, 5); if (p) Object.assign(BK, { x: p.x, z: p.z, y: ground(p.x, p.z).y }); toast('', 'Motorun yola getirildi'); } else toRoad(); } else if (/^(Digit|Numpad)[123]$/.test(k)) take(+k.slice(-1) - 1);
});
addEventListener('keyup', e => key[e.code] = false); addEventListener('blur', () => { for (const k in key) key[k] = false; });
let drag = null; cv.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY]; try { cv.setPointerCapture(e.pointerId); } catch (x) {} cv.focus({ preventScroll: true }); }); cv.addEventListener('pointermove', e => { if (!drag) return; cs.oy = wrap(cs.oy - (e.clientX - drag[0]) * .006); cs.op = clamp(cs.op + (e.clientY - drag[1]) * .004, -.3, 1.4); drag = [e.clientX, e.clientY]; cs.idle = 0; }); for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => drag = null);
for (const [id, k] of [['tL', 'l'], ['tR', 'r'], ['tG', 'g'], ['tB', 'b']]) { const e = $(id); e.addEventListener('pointerdown', x => { x.preventDefault(); inp[k] = 1; }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) e.addEventListener(n, () => inp[k] = 0); }
$('tE').onclick = hop; $('tH').onclick = () => horn(); $('bGar').onclick = garage; $('bMap').onclick = bigMap; $('bMenu').onclick = () => { $('bDrop').hidden = !job; open('menu'); }; document.addEventListener('contextmenu', e => touch && e.preventDefault());
for (const b of document.querySelectorAll('[data-close]')) b.onclick = () => shut(b.closest('.modal').id);
$('bSnd').onclick = () => { sound = !sound; if (mas) mas.gain.value = sound ? .8 : 0; $('bSnd').textContent = sound ? 'Sesi kapat' : 'Sesi aç'; }; $('bDrop').onclick = () => { shut('menu'); drop(); };
let sure = 0; $('bNew').onclick = () => { if (!sure) { sure = 1; $('bNew').textContent = 'Emin misin? Kayıt silinir'; setTimeout(() => { sure = 0; $('bNew').textContent = 'Baştan başla'; }, 3000); return; } sure = 0; $('bNew').textContent = 'Baştan başla'; shut('menu'); clear(); st = fresh(); save(); play(); };

function play() {
  started = true; $('start').hidden = true; $('hud').hidden = false; P.mode = 'bike'; const at = st.ch === 2 || st.fin ? [-3900, 740] : st.ch === 1 ? [-2500, 1200] : [-172, 10]; toRoad(...(st.ch === 2 && !st.inCh ? [-2700, 1100] : at)); for (const c of cars) { c.on = false; c.m.visible = false; } const c = CHAP[st.ch]; tod = todT = st.fin ? 1 : c.tod; cam.fov = 60; hud(); cust.g.visible = false;
  if (st.fin) { paused = false; newOffers(); } else if (st.inCh >= c.need) next(); else card(c.t, c.p, 'Başla', newOffers, null, c.img);
}
async function boot() {
  const step = (f, t) => { $('load').firstChild.style.transform = `scaleX(${f})`; $('lt').textContent = t; return new Promise(r => setTimeout(r, 20)); };
  size(); await step(.05, 'Motor ısınıyor'); try { await document.fonts.load('900 40px Overpass'); } catch (e) {}
  await W.init(scene, step); for (const o of W.far) o.s = o.m.boundingSphere;
  scene.updateMatrixWorld(); const own = new Set(); for (const r of [bike, walker.g, mark, cust.g, chv, W.clouds, W.sky]) r.traverse(o => own.add(o)); scene.traverse(o => { if (o.isMesh && !o.isInstancedMesh && !own.has(o) && o.frustumCulled && !cars.some(c => c.m === o)) { o.geometry.computeBoundingSphere(); const s = o.geometry.boundingSphere; if (s.radius < 700) W.far.push({ m: o, d: 1560, s: s.clone().applyMatrix4(o.matrixWorld) }); } });
  for (let i = 0; i < (touch ? 14 : 26); i++) makeCar(i); for (let i = 0; i < (touch ? 7 : 14); i++) makePed(i);
  const pole = new Buf(); for (const p of PICKS) { const c = p.c, e = p.c.p.s.hw + 2 - Math.min(p.c.p.d, p.c.p.s.hw - .8); let x = c.x + c.ux * e, z = c.z + c.uz * e; const h = W.collide(x, z, .5, 0); if (h) { x = h.x; z = h.z; } const y = terr(x, z), a = Math.atan2(-c.ux, -c.uz); pole.geo(cy, mat4(x, y + 1.8, z, 0, .06, 3.6, .06), col('#3c464b')); board(p.n, x - c.ux * .09, y + 3.6, z - c.uz * .09, a); W.addSolid(x, z, .15); }
  { const p = nearRoad(-3780, 840, 400, 5), s = p.s, x = p.x - (s.bz - s.az) / s.len * (s.hw + 4), z = p.z + (s.bx - s.ax) / s.len * (s.hw + 4), y = terr(x, z); pole.geo(bx, mat4(x, y + 1.6, z, 0, 8.4, 3.4, .5), col('#f3f0e8')); for (const k of [-1, 1]) board('Işık Üniversitesi', x, y + 2.1, z + k * .27, k > 0 ? 0 : Math.PI, 7.6, '#f3f0e8', '#8d2740', 1.5); }
  scene.add(mesh(pole)); tod = todT = 1.12; W.setTod(tod); tick(.016); $('ld').hidden = true; $('sa').hidden = false; $('start').classList.add('ready'); const sv = load(); $('bCont').hidden = !sv; $('bStart').onclick = () => { audio(); if (sv) { st = fresh(); } play(); }; $('bCont').onclick = () => { audio(); st = sv; play(); }; if (sv) { $('bStart').textContent = 'Baştan oyna'; $('bStart').classList.remove('go'); $('bCont').classList.add('go'); }
  prev = performance.now(); requestAnimationFrame(loop);
}
boot().catch(e => { console.error(e); $('lt').textContent = 'Bir şey ters gitti: ' + e.message; });
})();
