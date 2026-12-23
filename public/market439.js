// v439: 인헌시장 그래픽 고도화 — 좌판 12곳의 물건 36가지를 품목마다 제 모양으로, 나무 좌판 · 손글씨 가격표 · 갓등 · 만국기.
// 좌판 하나는 [물건 한 덩어리 + 나무 + 글씨]로 합쳐서 그리기 횟수를 늘리지 않아요.
import * as THREE from 'three';

const CX = 175.5, STEP = 2.65, TILT = -0.064;   // TILT: 골목 바닥이 동쪽으로 낮아지는 기울기
const FONT = '"Gaegu","Nanum Pen Script","Noto Sans KR","Malgun Gothic",sans-serif', BOLD = '"Noto Sans KR","Malgun Gothic",sans-serif';
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const mix = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));

/* 점마다 색을 칠한 기본 모양 (여러 번 찍어 씀) */
function paint(geo, fn) {
  const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, a = new Float32Array(p.count * 3), c = new THREE.Color(), d = new THREE.Color();
  const at = (u, col) => c.lerp(d.set(col), Math.max(0, Math.min(1, u)));
  for (let i = 0; i < p.count; i++) { fn(p.getX(i), p.getY(i), p.getZ(i), c, at); c.toArray(a, i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g;
}
const lathe = (pts, seg) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg);
function warp(geo, fn) { const p = geo.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); fn(v); p.setXYZ(i, v.x, v.y, v.z); } geo.computeVertexNormals(); return geo; }

function protos(lo) {
  const n = lo ? 8 : 11, m = lo ? 5 : 7, ball = (r = 1) => new THREE.SphereGeometry(r, n, m), P = {};
  // 과일 (반지름 1)
  const dim = v => { const r = Math.hypot(v.x, v.z); if (v.y > 0) v.y -= .34 * Math.exp(-r * r * 7); else v.y += .2 * Math.exp(-r * r * 9); };
  P.apple = paint(warp(ball(), v => { dim(v); const k = 1 + .07 * v.y; v.x *= k; v.z *= k; }), (x, y, z, c, at) => { const a = Math.atan2(z, x); c.set('#c3201f'); at(.35 + .35 * Math.sin(a * 2 + 1), '#dd4a2c'); at((y - .62) * 2.6, '#e8c25a'); at((-y - .7) * 2.4, '#dfb24c'); });
  P.peach = paint(warp(ball(), v => { dim(v); const a = Math.atan2(v.z, v.x), q = 1 - .13 * Math.exp(-a * a * 14); v.x *= q; v.z *= q; }), (x, y, z, c, at) => { c.set('#f6cfa4'); at(.5 + .5 * Math.sin(Math.atan2(z, x) + .6) + y * .15, '#ee8478'); });
  P.plum = paint(warp(ball(), dim), (x, y, z, c, at) => { c.set('#7d1730'); at(.5 + .5 * x, '#b72b3a'); at((y - .5) * .9, '#a88aa4'); });
  P.pear = paint(warp(ball(), v => { dim(v); v.y *= .93; }), (x, y, z, c, at) => { c.set('#cf9c4c'); at(.5 + .5 * Math.sin(x * 9 + z * 7) * Math.cos(y * 11), '#dcb064'); at((y - .7) * 2, '#a87a3a'); });
  P.mand = paint(warp(ball(), v => { dim(v); v.y *= .76; }), (x, y, z, c, at) => { c.set('#f08a17'); at(.3 + .3 * Math.sin(x * 13 + y * 9 + z * 11), '#fba42a'); at((y - .56) * 4, '#d9831a'); });
  P.halla = paint(lathe([[0, -.72], [.4, -.76], [.8, -.5], [.98, -.05], [.86, .4], [.5, .66], [.32, .82], [.3, .98], [.16, 1.05], [0, 1.0]], n), (x, y, z, c, at) => { c.set('#ee7d12'); at(.4 + .4 * Math.sin(x * 11 + z * 13 + y * 7), '#f99a25'); });
  P.melon = paint(new THREE.SphereGeometry(1, lo ? 26 : 36, lo ? 8 : 12), (x, y, z, c, at) => { const a = Math.atan2(z, x), w = Math.sin(a * 9 + Math.sin(y * 9) * .5 + Math.sin(y * 21 + a * 3) * .25); c.set('#6f9f3f'); at((w + .1) * 2.4, '#173d22'); at((Math.abs(y) - .93) * 8, '#a7b56a'); });
  P.half = paint(new THREE.SphereGeometry(1, n * 2, m, 0, 6.2832, 0, Math.PI / 2), (x, y, z, c) => c.set('#2c5a2e'));
  P.chamoe = paint(warp(new THREE.SphereGeometry(1, 20, lo ? 5 : 6), v => { const a = Math.atan2(v.z, v.x), k = .74 * (1 - .035 * Math.max(0, Math.cos(a * 10))); v.x *= k; v.z *= k; }), (x, y, z, c, at) => { c.set('#f7c91d'); at((Math.cos(Math.atan2(z, x) * 10) - .55) * 3, '#fff3c0'); at((Math.abs(y) - .9) * 6, '#c7b03c'); });
  P.tomato = paint(new THREE.SphereGeometry(1, lo ? 6 : 7, lo ? 4 : 5), (x, y, z, c, at) => { c.set('#d92a1c'); at((y - .72) * 5, '#4c8a34'); });
  // 채소 (세로 길이 약 1, y축)
  const rod = (pts, bend) => warp(lathe(pts, lo ? 5 : 7), v => { v.x += bend * Math.cos(v.y * Math.PI) ; });
  P.cuke = paint(rod([[0, -.5], [.05, -.48], [.082, -.38], [.09, 0], [.086, .36], [.05, .47], [0, .5]], .06), (x, y, z, c, at) => { c.set('#2f6b2b'); at(.5 + .5 * Math.sin(Math.atan2(z, x) * 7), '#477f36'); at((-y - .28) * 2.4, '#9dbd62'); at((y - .45) * 12, '#d9c34a'); });
  P.carrot = paint(rod([[0, -.5], [.024, -.42], [.06, -.12], [.094, .3], [.09, .42], [.03, .47], [0, .46]], .015), (x, y, z, c, at) => { c.set('#ee7420'); at(.4 + .5 * Math.sin(y * 46), '#d75f14'); at((y - .42) * 16, '#5d8a35'); });
  P.zuke = paint(rod([[0, -.5], [.07, -.48], [.118, -.36], [.112, 0], [.092, .34], [.05, .43], [.034, .5], [0, .5]], .02), (x, y, z, c, at) => { c.set('#79aa45'); at(.5 + .5 * Math.sin(Math.atan2(z, x) * 9 + y * 5), '#94bd5c'); at((y - .4) * 14, '#5e7a34'); });
  P.leaf = paint(new THREE.ConeGeometry(.045, .3, 4), (x, y, z, c, at) => { c.set('#3f7f2f'); at(y * 4, '#6da544'); });
  // 떡 · 만두
  P.cube = paint(new THREE.BoxGeometry(1, .7, 1), (x, y, z, c, at) => { c.set('#e2c088'); at(y > 0 ? .5 : 0, '#efd6a4'); });
  P.song = warp(new THREE.SphereGeometry(1, lo ? 7 : 10, lo ? 4 : 6), v => { v.y = v.y * (.62 - .2 * v.x * v.x) - .16 * v.x * v.x; v.z = v.z * .6 + .22 * v.x * v.x; v.y += .1 * Math.exp(-v.z * v.z * 9); });
  { const s = new THREE.Shape(); for (let i = 0; i <= 24; i++) { const a = i / 24 * 6.2832, r = 1 - .13 * Math.abs(Math.sin(a * 4)); s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } const g = new THREE.ExtrudeGeometry(s, { depth: .3, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 1, curveSegments: 4 }); g.rotateX(-Math.PI / 2); P.yak = paint(g, (x, y, z, c, at) => { const r = Math.hypot(x, z); c.set('#8a4a19'); at((r - .55) * 2, '#b87230'); if (y > .2 && Math.abs(r - .45) < .16) at(.6, '#6e3510'); }); }
  P.mandu = paint(warp(new THREE.SphereGeometry(1, lo ? 10 : 16, lo ? 5 : 7), v => { const e = Math.max(0, v.z); v.y *= .62; v.z = v.z * .7 - .3 * v.x * v.x; if (v.y > .1) v.y += .16 * Math.exp(-v.z * v.z * 26) * (1 + .5 * Math.sin(v.x * 17)); }), (x, y, z, c, at) => { c.set('#f3e7cf'); at((y - .4) * 1.6, '#fffaf0'); at((-y) * 1.4, '#d9c39d'); });
  P.wang = paint(warp(new THREE.SphereGeometry(1, lo ? 14 : 22, lo ? 7 : 10), v => { const r = Math.hypot(v.x, v.z), a = Math.atan2(v.z, v.x); if (v.y > 0) { const k = 1 + .09 * Math.sin(a * 11 + r * 3) * (v.y); v.x *= k; v.z *= k; v.y += .2 * Math.exp(-r * r * 20) - .16 * Math.exp(-Math.pow(r - .3, 2) * 40); } v.y *= .74; }), (x, y, z, c, at) => { c.set('#f7f0e0'); at(-y, '#dccaa8'); });
  // 바다 · 달걀 · 그릇
  const flat = (pts, d) => { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1]))), g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g; };
  P.squid = paint(flat([[0, .5], [.2, .3], [.17, .24], [.13, -.12], [.15, -.45], [.1, -.4], [.08, -.5], [.03, -.42], [0, -.52], [-.04, -.42], [-.09, -.5], [-.1, -.38], [-.15, -.44], [-.13, -.12], [-.17, .24], [-.2, .3]], .02), (x, y, z, c, at) => { c.set('#c98b56'); at(.5 + .5 * Math.sin(y * 23 + x * 9), '#dba873'); at((-y - .15) * 2.5, '#a4603c'); });
  P.po = paint(flat([[-.02, .5], [.07, .42], [.1, .3], [.09, .05], [.05, -.25], [.1, -.5], [0, -.44], [-.09, -.5], [-.05, -.25], [-.12, .05], [-.12, .3], [-.08, .42]], .035), (x, y, z, c, at) => { c.set('#d8b46c'); at(.5 + .5 * Math.sin(y * 31 + x * 17), '#c2934c'); at((y - .3) * 6, '#8d6a3c'); });
  P.anch = paint(new THREE.OctahedronGeometry(1, 0), (x, y, z, c, at) => { c.set('#c9ccc9'); at(y * 1.6 + .3, '#7f8d96'); at(-y, '#e6d9b8'); });
  P.egg = paint(warp(new THREE.SphereGeometry(1, lo ? 6 : 8, lo ? 5 : 6), v => { const k = v.y > 0 ? .8 - .1 * v.y : .8; v.x *= k; v.z *= k; }), (x, y, z, c, at) => { c.set('#ffffff'); at(-y * .5, '#d6c6b8'); });
  P.bask = paint(lathe([[.62, 0], [.7, .02], [.93, .42], [1.02, .44], [1.02, .5], [.92, .5], [.86, .45], [.66, .08], [0, .06]], lo ? 10 : 16), (x, y, z, c, at) => { c.set('#ffffff'); at(Math.hypot(x, z) < .9 && y < .43 ? .3 + .3 * Math.sin(Math.atan2(z, x) * 20) : 0, '#777777'); });
  P.sack = paint(warp(lathe([[0, 0], [.86, 0], [.97, .16], [1, .5], [.95, .82], [1.05, .9], [1.1, .98], [1.02, 1.06], [.9, 1.0], [.86, .92]], lo ? 14 : 22), v => { const a = Math.atan2(v.z, v.x), k = 1 + .035 * Math.sin(a * 7 + v.y * 4); v.x *= k; v.z *= k; }), (x, y, z, c, at) => { c.set('#c7a673'); at(.5 + .5 * Math.sin(Math.atan2(z, x) * 26) * Math.sin(y * 40), '#ad8a57'); });
  P.mound = warp(new THREE.SphereGeometry(1, lo ? 14 : 26, lo ? 5 : 9, 0, 6.2832, 0, Math.PI / 2), v => { v.y *= .36; });
  P.steamer = paint(lathe([[0, .1], [.9, .1], [.92, .42], [1, .42], [1, 0], [0, 0]], lo ? 18 : 28), (x, y, z, c, at) => { c.set('#d9b26e'); at(y > .3 ? .5 : 0, '#c0904a'); });
  P.shade = paint(lathe([[.02, .12], [.035, .1], [.05, .06], [.17, -.05], [.175, -.065], [.16, -.055], [.045, .045], [0, .05]], lo ? 12 : 18), (x, y, z, c) => c.set('#ffffff'));
  P.grain = new THREE.OctahedronGeometry(1, 0); P.ball = ball();
  return P;
}

/* 글씨 한 장: 가격표 36개 + 좌판 이름 12개 */
function letters(STALLS) {
  const cv = document.createElement('canvas'); cv.width = 2048; cv.height = 1536; const c = cv.getContext('2d'), uv = {}, W = 2048, H = 1536, R = rng(77);
  const cell = (id, x, y, w, h) => (uv[id] = [x / W, 1 - (y + h) / H, (x + w) / W, 1 - y / H]);
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  STALLS.forEach((s, i) => s.g.forEach((g, j) => { const n = i * 3 + j, x = n % 8 * 256, y = (n / 8 | 0) * 192, bg = ['#fff3bd', '#ffd9d2', '#e3f1c8', '#fdfaf0'][(i + j) % 4]; cell(g.id, x, y, 256, 192);
    c.fillStyle = bg; c.fillRect(x, y, 256, 192); for (let k = 0; k < 60; k++) { c.fillStyle = 'rgba(120,90,40,.05)'; c.fillRect(x + R() * 256, y + R() * 192, 26 * R(), 2); } c.strokeStyle = '#c23b2a'; c.lineWidth = 6; c.strokeRect(x + 9, y + 9, 238, 174);
    c.fillStyle = '#2b2119'; c.font = `900 60px ${FONT}`; c.fillText(g.n, x + 128, y + 62, 222); c.fillStyle = '#d0291b'; c.font = `900 56px ${FONT}`; c.fillText(g.won.toLocaleString(), x + 108, y + 134, 164); c.font = `900 38px ${FONT}`; c.fillText('원', x + 218, y + 138); }));
  STALLS.forEach((s, i) => { const x = i % 4 * 512, y = 960 + (i / 4 | 0) * 192; cell('h' + i, x, y, 512, 128); const bg = ['#7d2f22', '#1f4f43', '#2f3f58', '#86501f', '#5b3350', '#3b4f2a'][i % 6]; c.fillStyle = bg; c.fillRect(x, y, 512, 128); c.strokeStyle = '#f2cf86'; c.lineWidth = 5; c.strokeRect(x + 10, y + 10, 492, 108); c.fillStyle = '#ffeec4'; c.font = `900 66px ${BOLD}`; c.fillText(s.n, x + 256, y + 68, 450); });
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { t, uv };
}
function woodTex() {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const c = cv.getContext('2d'), R = rng(439);
  for (let r = 0; r < 5; r++) { const y = r * 102.4, l = 58 + R() * 10; c.fillStyle = `hsl(${28 + R() * 6},${34 + R() * 10}%,${l}%)`; c.fillRect(0, y, 1024, 103);
    for (let i = 0; i < 46; i++) { const yy = y + R() * 100, a = R() * 6, b = 2 + R() * 7; c.strokeStyle = `rgba(${R() > .3 ? '70,40,15' : '255,235,200'},${.05 + R() * .16})`; c.lineWidth = .7 + R() * 2; c.beginPath(); for (let x = 0; x <= 1024; x += 32) c.lineTo(x, Math.max(y + 2, Math.min(y + 100, yy + Math.sin(x / 150 + a) * b))); c.stroke(); }
    for (let i = 0; i < 2; i++) { const x = 80 + R() * 860, yy = y + 26 + R() * 50; for (let k = 5; k; k--) { c.strokeStyle = 'rgba(66,36,14,.3)'; c.lineWidth = 2; c.beginPath(); c.ellipse(x, yy, k * 5, k * 2.6, 0, 0, 7); c.stroke(); } c.fillStyle = 'rgba(56,30,12,.6)'; c.beginPath(); c.ellipse(x, yy, 6, 4, 0, 0, 7); c.fill(); }
    c.fillStyle = 'rgba(25,12,4,.8)'; c.fillRect(0, y, 1024, 5); c.fillStyle = 'rgba(255,240,210,.25)'; c.fillRect(0, y + 5, 1024, 3);
    for (const x of [30, 994]) { c.fillStyle = '#4b443e'; c.beginPath(); c.arc(x, y + 52, 6, 0, 7); c.fill(); c.fillStyle = '#a49c92'; c.beginPath(); c.arc(x - 2, y + 50, 2, 0, 7); c.fill(); } }
  const g = c.createLinearGradient(0, 330, 0, 512); g.addColorStop(0, 'rgba(40,26,16,0)'); g.addColorStop(1, 'rgba(40,26,16,.5)'); c.fillStyle = g; c.fillRect(0, 330, 1024, 182);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

/* 품목마다 한 칸(가로 .64 × 앞뒤 .84)을 채우는 법 */
function dishes(K, P, R, lo) {
  const T = 6.2832, sh = (c, k) => new THREE.Color(c).multiplyScalar(k), j = a => (R() - .5) * a, D = {};
  const TUB = ['#d8352b', '#2f6fc0', '#3a9a56', '#f0b429'], grid = (nx, nz, dx, dz, f) => { for (let b = 0; b < nz; b++) for (let a = 0; a < nx; a++) f((a - (nx - 1) / 2) * dx, (b - (nz - 1) / 2) * dz, a, b); };
  // 소쿠리에 봉긋하게
  const basket = (p, r, sq = 1, tub = 0, o = {}) => grid(2, 2, .305, .37, (x, z, a, b) => { K.add(P.bask, TUB[(tub + (a + b) % 2) % 4], x, 0, z, { s: [.148, .15, .148], r: [0, R() * T, 0] }); const y = .03 + r * sq;
    for (let i = 0; i < 5; i++) { const q = i / 5 * T + a + b; K.add(p, sh('#fff', .8 + R() * .12), x + Math.cos(q) * r * 1.62, y + .012, z + Math.sin(q) * r * 1.62, { s: r * (.95 + R() * .1), r: [j(.7), R() * T, j(.7)], k: o.k || 'g' }); }
    for (let i = 0; i < 3; i++) { const q = i / 3 * T + .4; K.add(p, sh('#fff', .97 + R() * .08), x + Math.cos(q) * r * .8, y + r * sq * 1.45, z + Math.sin(q) * r * .8, { s: r, r: [j(.5), R() * T, j(.5)], k: o.k || 'g' }); if (o.stem) K.cyl(.0022, .003, .022, '#5b3d1f', x + Math.cos(q) * r * .8, y + r * sq * 2.25, z + Math.sin(q) * r * .8, { r: [j(.6), 0, j(.6)] }, 4); if (o.leaf) K.add(P.leaf, '#fff', x + Math.cos(q) * r * .8 + .012, y + r * sq * 2.4, z + Math.sin(q) * r * .8, { s: [.32, .13, .12], r: [0, R() * T, 1.2] }); } });
  D.ap = () => basket(P.apple, .056, .95, 0, { stem: 1 }); D.pe = () => basket(P.peach, .058, .95, 2, { k: 'm', leaf: 1 }); D.pl = () => basket(P.plum, .046, .95, 3);
  D.pr = () => grid(3, 3, .2, .235, (x, z) => { K.add(P.bask, '#fbfbf6', x, .0, z, { s: [.088, .075, .088] }).add(P.pear, sh('#fff', .95 + R() * .1), x, .083, z, { s: .079, r: [j(.3), R() * T, j(.3)] }).cyl(.003, .004, .035, '#5b3d1f', x, .163, z, { r: [j(.6), 0, j(.6)] }, 5); });
  D.ma = () => { basket(P.mand, .053, .76, 1); }; D.ha = () => grid(4, 4, .15, .185, (x, z) => { K.add(P.halla, sh('#fff', .92 + R() * .12), x, .055, z, { s: .066, r: [j(.3), R() * T, j(.3)], k: 'g' }).add(P.leaf, '#fff', x, .128, z, { s: [.4, .12, .14], r: [0, R() * T, 1.35] }); });
  D.wm = () => { for (const [x, z] of [[-.16, -.24], [.16, -.24], [-.16, .1]]) K.add(P.melon, '#fff', x, .13, z, { s: [.15, .142, .15], r: [j(.5), R() * T, j(.5)], k: 'g' }); K.add(P.melon, '#fff', 0, .345, -.1, { s: [.145, .138, .145], r: [.2, 1, .3], k: 'g' });
    const h = { r: [1.05, 0, 0] }; K.add(P.half, '#fff', .16, .115, .1, { s: .148, r: [1.05 + Math.PI, 0, 0], k: 'g' }); const dy = Math.cos(1.05), dz = Math.sin(1.05), e = (q, c, rr) => K.cyl(rr, rr, .003, c, .16, .115 + dy * q, .1 + dz * q, { ...h, k: 'g' }, 28); e(.001, '#e9f0cf', .146); e(.003, '#e8443f', .134); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = .03 + (i % 5) * .02; K.add(P.grain, '#1d120d', .16 + Math.cos(a) * r, .115 + dy * .006 - Math.sin(a) * r * dz, .1 + dz * .006 + Math.sin(a) * r * dy, { s: [.0045, .008, .003], r: [1.05, 0, a] }); } };
  D.cm = () => { grid(4, 3, .15, .25, (x, z) => K.add(P.chamoe, sh('#fff', .9 + R() * .1), x, .06, z, { s: [.082, .1, .082], r: [Math.PI / 2 + j(.15), j(.3), 0], k: 'g' })); grid(3, 2, .15, .25, (x, z) => K.add(P.chamoe, '#fff', x, .155, z, { s: [.082, .1, .082], r: [Math.PI / 2 + j(.15), j(.3), 0], k: 'g' })); };
  D.ct = () => grid(2, 3, .3, .27, (x, z) => { K.box(.27, .06, .24, '#f7f5ec', x, .03, z); for (let i = 0; i < 26; i++) K.add(P.tomato, sh('#fff', .82 + R() * .22), x + (i % 6 - 2.5) * .042 + j(.01), .066 + (i > 17 ? .03 : 0), z + ((i / 6 | 0) % 4 - 1.5) * .05 + j(.01), { s: .0245, r: [j(1.4), R() * T, j(1.4)], k: 'g' }); });
  const lay = (p, L, w, col, n, rows) => { for (let b = 0; b < rows; b++) for (let a = 0; a < n; a++) for (let t = 0; t < 2; t++) if (a + t < n) K.add(p, sh('#fff', (t ? .98 : .78) + R() * .12), (a + t * .5 - (n - 1) / 2) * w, .035 + t * w * .72, (b - (rows - 1) / 2) * L * 1.04 + j(.02), { s: [L * .9, L, L * .9], r: [Math.PI / 2, 0, j(.09)], k: col }); };
  D.cu = () => lay(P.cuke, .38, .068, 'g', 9, 2); D.zu = () => lay(P.zuke, .37, .088, 'g', 7, 2);
  D.ca = () => { lay(P.carrot, .34, .068, 'm', 9, 2); for (let b = 0; b < 2; b++) for (let a = 0; a < 9; a++) K.add(P.leaf, sh('#fff', .8 + R() * .4), (a - 4) * .068, .05 + R() * .02, (b - .5) * .354 - .19, { s: [.6, .4, .6], r: [-1.3 + j(.4), 0, j(.6)] }); };
  const packs = f => grid(2, 3, .305, .275, (x, z, a, b) => { K.box(.285, .022, .255, '#fbfaf5', x, .012, z).box(.29, .012, .01, '#fff', x, .026, z + .125).box(.29, .012, .01, '#fff', x, .026, z - .125); f(x, z, a, b); });
  D.in = () => packs((x, z) => grid(4, 3, .062, .075, (u, v) => { K.add(P.cube, sh('#fff', .9 + R() * .14), x + u, .05, z + v, { s: [.055, .06, .066], r: [0, j(.2), 0] }); }));
  D.sp = () => packs((x, z) => { for (let i = 0; i < 14; i++) K.add(P.song, ['#f8f3e6', '#8fae62', '#eebdb4', '#e9cf74'][(i + (i / 4 | 0)) % 4], x + (i % 4 - 1.5) * .062, .046 + (i > 11 ? .03 : 0), z + ((i / 4 | 0) % 3 - 1) * .072, { s: [.036, .034, .036], r: [0, j(.7), 0], k: 'g' }); });
  D.yg = () => packs((x, z) => grid(3, 3, .086, .078, (u, v) => { K.add(P.yak, sh('#fff', .92 + R() * .16), x + u, .03 + j(.004), z + v, { s: .04, r: [0, R() * T, 0], k: 'g' }); }));
  const crate = c => K.box(.62, .015, .82, c, 0, .008, 0).box(.62, .06, .018, c, 0, .035, .405).box(.62, .06, .018, c, 0, .035, -.405).box(.018, .06, .82, c, .305, .035, 0).box(.018, .06, .82, c, -.305, .035, 0);
  D.an = () => { crate('#c9a067'); K.add(P.mound, '#9aa09c', 0, .015, 0, { s: [.27, .2, .37] }); for (let i = 0; i < (lo ? 130 : 280); i++) { const a = R() * T, r = Math.sqrt(R()), y = .02 + .072 * Math.sqrt(Math.max(0, 1 - r * r)); K.add(P.anch, sh('#fff', .75 + R() * .4), Math.cos(a) * r * .28, y + .006, Math.sin(a) * r * .38, { s: [.028, .005, .006], r: [j(.5), R() * T, j(.5)], k: 'g' }); } };
  D.sq = () => { crate('#c9a067'); for (let i = 0; i < 12; i++) K.add(P.squid, sh('#fff', i < 6 ? .62 : .95 + R() * .15), (i % 3 - 1) * .19 + (i < 6 ? .03 : 0), .025 + (i < 6 ? 0 : .02), ((i / 3 | 0) % 2 - .5) * .385 + j(.02), { s: [.5, .38, .7], r: [-Math.PI / 2 + j(.05), 0, j(.2)] }); };
  D.po = () => { crate('#c9a067'); for (let i = 0; i < 16; i++) K.add(P.po, sh('#fff', i < 8 ? .6 : .92 + R() * .2), (i % 4 - 1.5) * .145 + (i < 8 ? .04 : 0), .03 + (i < 8 ? 0 : .034), ((i / 4 | 0) % 2 - .5) * .39 + j(.02), { s: [.56, .39, .9], r: [-Math.PI / 2 + j(.05), 0, j(.16)] }); };
  // 반찬통
  const pans = f => grid(2, 2, .305, .405, (x, z, a, b) => { K.box(.29, .075, .385, '#c3c9cc', x, .038, z, { k: 's' }).box(.262, .006, .357, '#59605f', x, .076, z); f(x, z, a, b); });
  const strands = (x, z, cs, n, s) => { K.add(P.mound, cs[0], x, .07, z, { s: [.128, .11, .172] }); for (let i = 0; i < n; i++) { const a = R() * T, r = Math.sqrt(R()); K.add(P.anch, sh(cs[i % cs.length], .8 + R() * .5), x + Math.cos(a) * r * .115, .082 + .036 * (1 - r * r) + R() * .006, z + Math.sin(a) * r * .155, { s, r: [j(.7), R() * T, j(.7)], k: 'g' }); } }, N = lo ? .5 : 1;
  D.ki = () => pans((x, z) => { K.box(.262, .012, .357, '#a8260f', x, .08, z, { k: 'g' }); for (let i = 0; i < 9; i++) { const u = (i % 3 - 1) * .08, v = ((i / 3 | 0) - 1) * .115; K.add(P.song, i % 2 ? '#cf3a1c' : '#d9542c', x + u + j(.01), .096, z + v, { s: [.05, .04, .066], r: [j(.3), j(.6), 0], k: 'g' }).add(P.song, '#f0d9a4', x + u + .01, .108, z + v + .014, { s: [.026, .03, .034], r: [0, j(1), 0], k: 'g' }); for (let k = 0; k < 3; k++) K.add(P.grain, k ? '#8f1a0a' : '#5f9a3c', x + u + j(.07), .124, z + v + j(.08), { s: .006 }); } });
  D.na = () => pans((x, z, a, b) => { const k = a + b * 2; strands(x, z, [['#3f6f2c', '#57893a', '#2f5a24'], ['#e9d9a0', '#f4ecc9', '#d8c06a'], ['#6b4a2c', '#8a6238', '#523619'], ['#e0702a', '#5b8f3a', '#ead9a8']][k], 110 * N | 0, [.045, .0045, .0055]); });
  D.jj = () => pans((x, z) => { K.box(.262, .012, .357, '#4a2410', x, .08, z, { k: 'g' }); for (let i = 0; i < 20; i++) K.box(.045 + R() * .02, .026, .026, ['#7a4022', '#8f5230', '#643019'][i % 3], x + (i % 4 - 1.5) * .06, .096 + R() * .01, z + ((i / 4 | 0) - 2) * .068, { r: [j(.3), R() * 3, j(.3)] }); for (let i = 0; i < 5; i++) K.add(P.egg, '#c08a52', x + j(.18), .106, z + (i - 2) * .07, { s: .027, r: [1.4, 0, R() * 3], k: 'g' }); });
  // 잡곡 자루
  const sack = cs => { K.add(P.sack, '#fff', 0, -.05, -.17, { s: [.29, .25, .235] }).add(P.sack, '#fff', 0, -.05, .235, { s: [.27, .16, .18] }); for (const [z, y, a, b] of [[-.17, .175, .262, .208], [.235, .09, .243, .158]]) { K.add(P.mound, sh(cs[0], .85), 0, y, z, { s: [a, .19, b] }); for (let i = 0; i < 170 * N; i++) { const q = R() * T, r = Math.sqrt(R()) * .95; K.add(P.grain, sh(cs[i % cs.length], .85 + R() * .35), Math.cos(q) * r * a, y + .0685 * Math.sqrt(1 - r * r) + .001, z + Math.sin(q) * r * b, { s: cs.s || [.0085, .0065, .0065], r: [0, R() * T, 0], k: 'g' }); } }
    K.cyl(.045, .03, .07, '#b98a4c', .1, .29, -.13, { r: [.3, 0, -1.1] }, 12).cyl(.008, .008, .13, '#9a6b34', .02, .315, -.16, { r: [.3, 0, -1.2] }, 7); };
  D.ba = () => sack(['#d9bd86', '#e6cf9d', '#c6a468']); D.be = () => sack(Object.assign(['#2a2426', '#3a3034', '#1d1a1c'], { s: [.0125, .011, .011] })); D.br = () => sack(['#cfae78', '#dcc08c', '#b59358', '#8f9a58']);
  // 만두 찜기
  const steam = (f, lid) => { for (const [x, z, h] of [[-.0, -.2, 1], [0, .215, 0]]) { for (let k = 0; k <= h; k++) K.add(P.steamer, '#fff', x, k * .095, z, { s: [.292, .22, .2] }); const y = h * .095; K.cyl(.258, .258, .004, '#f5efe0', x, y + .026, z, { s: [1, 1, .68] }, 24); f(x, y + .03, z); } };
  D.mm = () => steam((x, y, z) => { for (let i = 0; i < 11; i++) { const r = i < 8 ? .185 : .068, a = i < 8 ? i / 8 * T : (i - 8) / 3 * T; K.add(P.mandu, '#fff', x + Math.cos(a) * r, y + .024, z + Math.sin(a) * r * .68, { s: [.052, .044, .036], r: [0, -a + 1.57, 0], k: 'g' }); } });
  D.mk = () => steam((x, y, z) => { for (let i = 0; i < 11; i++) { const r = i < 8 ? .185 : .068, a = i < 8 ? i / 8 * T : (i - 8) / 3 * T; K.add(P.mandu, '#f6a57c', x + Math.cos(a) * r, y + .024, z + Math.sin(a) * r * .68, { s: [.052, .044, .036], r: [0, -a + 1.57, 0], k: 'g' }); } });
  D.mw = () => steam((x, y, z) => { for (let i = 0; i < 6; i++) { const a = i / 5 * T, r = i < 5 ? .16 : 0; K.add(P.wang, '#fff', x + Math.cos(a) * r, y + .036, z + Math.sin(a) * r * .72, { s: [.07, .068, .056], r: [0, R() * T, 0], k: 'g' }); } });
  // 정육
  const ice = f => { K.box(.63, .03, .83, '#d5dadd', 0, .015, 0, { k: 's' }).box(.6, .01, .8, '#eef3f3', 0, .033, 0); for (let z = -.27; z < .3; z += .27) f(z); for (const z of [-.135, .135]) for (let i = 0; i < 13; i++) K.add(P.leaf, sh('#fff', .8 + R() * .5), (i - 6) * .047, .06, z, { s: [.5, .22, .3], r: [j(.5), R() * T, j(.5)] }); };
  D.sb = () => ice(z => { for (let i = 0; i < 8; i++) { const x = (i - 3.5) * .07, a = -.38; ['#f7e2d6', '#c8504a', '#f8e8dd', '#bb4440', '#f6ddd0'].forEach((c, k) => { const u = (k - 2) * .0185; K.box(.019, .012, .2, sh(c, .94 + R() * .1), x + u * Math.cos(a), .062 + u * Math.sin(a), z, { r: [0, 0, a], k: 'g' }); }); } });
  const steak = (red, fat, n) => ice(z => { for (let i = 0; i < 4; i++) { const x = (i - 1.5) * .142; K.add(P.song, fat, x, .052, z, { s: [.082, .036, .15], k: 'g', r: [0, .3, 0] }).add(P.song, red, x, .056, z, { s: [.073, .037, .137], k: 'g', r: [0, .3, 0] }); for (let q = 0; q < n; q++) K.add(P.anch, fat, x + j(.08), .0775, z + j(.12), { s: [.02 + R() * .012, .0025, .0025], r: [0, R() * T, 0], k: 'g' }); } });
  D.mo = () => steak('#c65350', '#f5dccd', 7); D.hw = () => steak('#a3211f', '#f6e4d6', 18);
  // 두부 · 묵
  const blocks = (c, c2, g) => { K.box(.62, .035, .82, '#a9793f', 0, .018, 0); grid(3, 3, .195, .255, (x, z) => { K.box(.172, .088, .225, sh(c, .97 + R() * .05), x, .08, z, { k: g }).box(.166, .003, .219, c2, x, .126, z, { k: g }); if (g === 'm') for (const u of [-1, 1]) K.box(.002, .004, .2, '#d9cda6', x + u * .03, .1275, z); }); };
  D.td = () => blocks('#f0e6c8', '#fbf4de', 'm'); D.mu = () => blocks('#6f4a30', '#8a6144', 'g');
  D.sd = () => grid(3, 3, .195, .26, (x, z) => { K.cyl(.082, .066, .085, '#fbfbf7', x, .043, z, {}, 18).add(P.ball, '#fffaf0', x, .082, z, { s: [.076, .03, .076], k: 'g' }).add(P.song, '#fff6e2', x + .015, .102, z, { s: [.036, .02, .03], k: 'g', r: [0, R() * T, 0] }); });
  // 달걀 30구 판
  const eggs = (c, tray, hay) => { for (let k = 0; k < 3; k++) K.box(.58, .022, .66, sh(tray, .8 + k * .1), 0, .013 + k * .03, -.03); grid(5, 6, .112, .106, (x, z) => { K.add(P.egg, sh(c, .9 + R() * .14), x, .122, z - .03, { s: .05, r: [j(.2), R() * T, j(.2)] }); }); grid(6, 7, .112, .106, (x, z) => K.add(P.grain, tray, x, .1, z - .03, { s: [.02, .03, .02] })); if (hay) for (let i = 0; i < 60 * N; i++) K.add(P.anch, i % 2 ? '#e3c876' : '#cda94e', j(.6), .1 + R() * .02, .33 + j(.12), { s: [.06, .003, .003], r: [j(.5), R() * T, j(.4)] }); };
  D.eg = () => eggs('#d39a68', '#8d8b86'); D.el = () => eggs('#e6bd93', '#7f8ea0'); D.ey = () => eggs('#f7ecdc', '#c9a067', 1);
  return D;
}

/* 뒤 선반에 올리는 것 */
function shelf(K, P, R, kind, y, row) {
  const j = a => (R() - .5) * a, n = 6, X = i => (i - (n - 1) / 2) * .385 + j(.02), T = 6.2832;
  for (let i = 0; i < n; i++) { const x = X(i), v = (i + row) % 3;
    if ([0, 1, 6, 7].includes(kind)) { const f = { 0: [[P.chamoe, .058, 'g'], [P.tomato, .032, 'g'], [P.chamoe, .058, 'g']], 1: [[P.zuke, .2, 'g'], [P.carrot, .22, 'm'], [P.cuke, .22, 'g']], 6: [[P.apple, .054, 'g'], [P.peach, .054, 'm'], [P.plum, .045, 'g']], 7: [[P.pear, .058, 'm'], [P.mand, .052, 'g'], [P.halla, .055, 'g']] }[kind][v];
      K.box(.35, .08, .012, '#c79a5e', x, y + .045, .085).box(.35, .012, .17, '#a87a44', x, y + .008, 0).box(.012, .11, .17, '#b98a4c', x - .17, y + .055, 0).box(.012, .11, .17, '#b98a4c', x + .17, y + .055, 0);
      if (kind === 1) for (let q = 0; q < 6; q++) K.add(f[0], '#fff', x + (q - 2.5) * .052, y + .13, -.02 + j(.02), { s: f[1], r: [-.25, R() * T, 0], k: f[2] }); else for (let q = 0; q < 8; q++) K.add(f[0], '#fff', x + (q % 4 - 1.5) * .078, y + .09 + (q > 3 ? .05 : 0), (q > 3 ? -.035 : .035), { s: f[1], r: [j(1), R() * T, j(1)], k: f[2] });
    } else if (kind === 2) { const c = ['#b8465a', '#d9b25a', '#6f8fae'][v]; for (let q = 0; q < 2; q++) K.box(.31 - q * .05, .085, .16, ['#f2e3c4', c][(q + v) % 2], x, y + .045 + q * .088, 0).box(.034, .088, .164, ['#c0392b', '#f4e6c6'][(q + v) % 2], x, y + .045 + q * .088, .001); K.add(P.song, '#c0392b', x - .025, y + .195, .03, { s: [.032, .02, .02], r: [0, 0, .4] }).add(P.song, '#c0392b', x + .025, y + .195, .03, { s: [.032, .02, .02], r: [0, 0, -.4] }); }
    else if (kind === 3 || kind === 5) { const c = kind === 3 ? ['#c9b28a', '#b98a58', '#d8c08a'][v] : ['#d9bd86', '#3a3034', '#cfae78'][v]; for (const u of [-.085, .085]) { K.add(P.ball, c, x + u, y + .1, 0, { s: [.075, .1, .055], k: 'g' }).box(.09, .06, .004, '#fff6df', x + u, y + .105, .055).box(.07, .012, .005, '#a93422', x + u, y + .118, .056).cyl(.012, .034, .05, c, x + u, y + .21, 0, { k: 'g' }, 8).cyl(.015, .015, .012, '#c0392b', x + u, y + .197, 0, {}, 8); } }
    else if (kind === 4) for (const u of [-.09, .09]) { const c = ['#b8321a', '#4f7a34', '#6b3a1c', '#d98a2c'][(i + row + (u > 0 ? 2 : 0)) % 4]; K.cyl(.07, .07, .15, c, x + u, y + .078, 0, { k: 'g' }, 14).cyl(.072, .072, .032, '#f3ead6', x + u, y + .17, 0, {}, 14).box(.075, .055, .004, '#fff6df', x + u, y + .08, .07).cyl(.073, .073, .01, '#b0432c', x + u, y + .158, 0, {}, 14); }
    else if (kind === 8) for (let q = 0; q < 2 + v % 2; q++) { K.add(P.steamer, '#fff', x, y + .005 + q * .085, 0, { s: [.165, .19, .09] }); if (q === 1 + v % 2) K.add(P.mound, '#d2a861', x, y + .08 + q * .085, 0, { s: [.165, .11, .09] }); }
    else if (kind === 9) { K.box(.32, .12, .17, ['#7a1f1c', '#2a2422', '#b8903e'][v], x, y + .062, 0).box(.322, .02, .172, '#e6c878', x, y + .1, 0).box(.14, .05, .004, '#f7ebcf', x, y + .055, .087).box(.3, .05, .16, ['#8c2a26', '#3a322e', '#c9a250'][v], x, y + .15, 0); }
    else if (kind === 10) for (let q = 0; q < 3; q++) K.box(.29, .062, .16, ['#f3ecd6', '#7a5438', '#fbf7ea'][v], x, y + .035 + q * .068, 0, { k: 'g' }).box(.292, .024, .162, ['#3a8a5a', '#8a4a24', '#4a7fc0'][v], x, y + .035 + q * .068, .001);
    else { for (let q = 0; q < 2; q++) { K.box(.33, .035, .16, ['#8d8b86', '#7f8ea0', '#c9a067'][v], x, y + .02 + q * .095, 0); for (let e = 0; e < 5; e++) K.add(P.egg, ['#d39a68', '#e6bd93', '#f7ecdc'][v], x + (e - 2) * .064, y + .06 + q * .095, .035, { s: .034 }); } } }
}

/* 좌판 옆에 거는 것 */
function hang(K, P, R, kind) {
  const j = a => (R() - .5) * a, rope = (x, y0, y1) => K.cyl(.004, .004, y1 - y0, '#8a6a3c', x, (y0 + y1) / 2, -.17, {}, 5);
  if (kind === 1) for (const x of [-1.12, 1.06]) { rope(x, 1.4, 2.34); for (let i = 0; i < 18; i++) K.add(P.wang, i % 4 ? '#f3ead8' : '#dcc3c4', x + (i % 2 ? .034 : -.034) + j(.01), 1.42 + i * .036, -.16 + j(.03), { s: [.034, .045, .034], r: [j(.8), R() * 6, j(.8)] }); }
  if (kind === 3) for (let i = 0; i < 6; i++) { const x = -1.1 + i * .075 + (i > 2 ? 1.95 : 0); K.add(i % 2 ? P.po : P.squid, '#fff', x, 1.98, -.13 + (i % 3) * .02, { s: [.6, .56, .8], r: [0, .5 + j(.4), j(.1)] }); rope(x, 2.22, 2.36); }
  if (kind === 5) for (const x of [-1.12, 1.06]) { rope(x, 1.6, 2.34); for (let i = 0; i < 9; i++) K.add(P.cuke, '#f4c23a', x + (i % 3 - 1) * .045, 1.62 + (i / 3 | 0) * .2, -.15, { s: [.42, .2, .42], r: [Math.PI, i, j(.25)] }).add(P.leaf, '#d9cf9a', x + (i % 3 - 1) * .045, 1.74 + (i / 3 | 0) * .2, -.15, { s: [.8, .4, .5], r: [0, i, j(.3)] }); }
  if (kind === 9) for (const x of [-.8, -.4]) K.cyl(.006, .006, .16, '#cfd5d8', x, 2.28, -.12, { k: 's' }, 6);
  if ([0, 2, 4, 6, 7, 8, 10, 11].includes(kind)) { const x = kind % 2 ? 1.08 : -1.1; rope(x, 2.1, 2.36); for (let i = 0; i < 5; i++) K.box(.16 - i * .008, .34, .008, ['#24262a', '#3a6fb0', '#e9e9e4'][kind % 3], x + j(.012), 1.94 + i * .004, -.17 + i * .012, { r: [j(.06), 0, j(.05)] }); }
}

export function createStalls439({ Kit, lit, STALLS, group, gy, nightGlow, addSteam, low }) {
  const P = protos(low), L = letters(STALLS), wood = woodTex(), steams = [], q = [], up = new THREE.Object3D();
  const lamps = [], woodM = new THREE.MeshStandardMaterial({ map: wood, bumpMap: low ? null : wood, bumpScale: 1.2, roughness: .82 }); nightGlow(woodM, 0, .05); woodM.emissiveMap = wood; woodM.emissive.set('#ffb469');
  const cardM = nightGlow(new THREE.MeshStandardMaterial({ map: L.t, emissiveMap: L.t, emissive: 0xffe2b8, roughness: .8, side: THREE.DoubleSide }), .06, .55);
  const at = new THREE.Matrix4(), box = new THREE.BoxGeometry(1, 1, 1);
  /* 손님 쪽이 +z, 오른쪽이 +x인 좌판 좌표 → 골목 좌표 (바닥 기울기 포함) */
  const frame = (s, i) => { const x = CX + s.side * 1.72, z = -32.4 - STEP * s.k, m = new THREE.Matrix4().makeRotationY(-s.side * Math.PI / 2), t = new THREE.Matrix4().set(1, 0, 0, x, TILT, 1, 0, gy(x, z), 0, 0, 1, z, 0, 0, 0, 1); return t.multiply(m); };
  // 나무: 좌판 몸통 · 뒤판 · 선반 두 장
  const W = new THREE.InstancedMesh(box, woodM, 48), F = STALLS.map(frame), col = new THREE.Color(), PAINT = ['#ffffff', '#cfe0c8', '#f2d6b4', '#d5dce6', '#ffffff', '#e6c9b0'], o = up;
  const put = (n, i, w, h, d, x, y, z, c) => { o.position.set(x, y, z); o.rotation.set(0, 0, 0); o.scale.set(w, h, d); o.updateMatrix(); W.setMatrixAt(n, at.multiplyMatrices(F[i], o.matrix)); W.setColorAt(n, col.set(c)); };
  STALLS.forEach((s, i) => { const bx = -s.side * .25 * -1, c = PAINT[i % 6]; put(i * 4, i, 2.08, .8, .93, 0, .4, 0, c); put(i * 4 + 1, i, 2.46, 1.5, .03, bx, 1.62, -.4, '#4d4a48'); put(i * 4 + 2, i, 2.44, .035, .2, bx, 1.12, -.29, '#d8b48c'); put(i * 4 + 3, i, 2.44, .035, .2, bx, 1.56, -.29, '#d8b48c'); });
  W.frustumCulled = false; W.receiveShadow = true; group.add(W);
  // 갓등
  const shadeM = nightGlow(new THREE.MeshStandardMaterial({ vertexColors: false, color: 0xc7372a, roughness: .45, side: THREE.DoubleSide, emissive: 0xff5a30 }), .02, .25), bulbM = nightGlow(new THREE.MeshStandardMaterial({ color: 0xfff3da, emissive: 0xffc877 }), .7, 3.6);
  const sh = new THREE.InstancedMesh(P.shade, shadeM, 24), bu = new THREE.InstancedMesh(new THREE.SphereGeometry(.05, 10, 8), bulbM, 24), co = new THREE.InstancedMesh(new THREE.CylinderGeometry(.006, .006, 1, 5), new THREE.MeshStandardMaterial({ color: 0x23262a }), 24);
  STALLS.forEach((s, i) => { for (let k = 0; k < 2; k++) { const n = i * 2 + k, x = k ? .52 : -.52, p = (M, y, a, b) => { o.position.set(x, y, .12); o.rotation.set(0, 0, 0); o.scale.set(a, b, a); o.updateMatrix(); M.setMatrixAt(n, at.multiplyMatrices(F[i], o.matrix)); }; p(sh, 2.2, 1, 1); p(bu, 2.15, 1, 1); p(co, 2.36, 1, .16); } });
  for (const M of [sh, bu, co]) { M.frustumCulled = false; group.add(M); }
  // 골목 불빛 세 개 (밤에만 켬 · 조명 예산은 LB가 관리)
  for (const z of [-34.5, -39.6, -44.8]) { const l = new THREE.PointLight('#ffcf94', 0, 9, 1.3); l.position.set(CX, gy(CX, z) + 2.75, z); group.add(l); lamps.push(l); }
  // 바닥 그늘 (좌판 발치를 눌러 줌)
  { const c = document.createElement('canvas'); c.width = 64; c.height = 4; const g = c.getContext('2d'), k = g.createLinearGradient(0, 0, 64, 0); k.addColorStop(0, 'rgba(10,8,6,.62)'); k.addColorStop(.35, 'rgba(10,8,6,.24)'); k.addColorStop(1, 'rgba(10,8,6,0)'); g.fillStyle = k; g.fillRect(0, 0, 64, 4); const m = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    for (const s of [-1, 1]) { const x0 = CX + s * 1.27, x1 = CX + s * .72, a = gy(x0, -39) + .008, b = gy(x1, -39) + .008, G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute([x0, a, -31.2, x1, b, -31.2, x1, b, -46.9, x0, a, -46.9], 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); G.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); G.setIndex(s < 0 ? [0, 2, 1, 0, 3, 2].reverse() : [0, 1, 2, 0, 2, 3].reverse()); m.side = THREE.DoubleSide; const M = new THREE.Mesh(G, m); M.renderOrder = 1; M.userData.noAO = true; group.add(M); } }
  // 만국기와 꼬마전구
  { const K = new Kit(), R = rng(9), cs = ['#d8352b', '#f3c13a', '#2f79c0', '#3a9a56', '#f2f0e6', '#e8823a'], dots = [], tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-.075, 0, 0, 0, -.19, 0, .075, 0, 0, .075, 0, .002, 0, -.19, .002, -.075, 0, .002], 3)); tri.computeVertexNormals();
    for (let r = 0; r < 6; r++) { const z = -33.4 - r * 2.65, y0 = gy(CX, z) + 3.05, w = 3.1, y = u => y0 - .3 * (1 - Math.pow(u * 2 - 1, 2)); for (let i = 0; i < 15; i++) { const u = (i + .5) / 15; K.add(tri, cs[(i + r) % 6], CX + (u - .5) * w, y(u), z + Math.sin(i * 2) * .015, { r: [(R() - .5) * .5, (R() - .5) * .3, (u - .5) * -.7] }); } for (let i = 0; i < 12; i++) { const u = i / 12, v = (i + 1) / 12, a = (u - .5) * w, b = (v - .5) * w; K.cyl(.003, .003, Math.hypot(b - a, y(v) - y(u)), '#3a3a3a', CX + (a + b) / 2, (y(u) + y(v)) / 2, z, { r: [0, 0, Math.PI / 2 + Math.atan2(y(v) - y(u), b - a)] }, 4); }
      for (let i = 0; i < 13; i++) { const u = (i + .5) / 13; dots.push([CX + (u - .5) * w, y(u) + .16 - .06 * Math.sin(u * 3.14), z - 1.2]); } }
    const G = K.bake(new THREE.Group(), false, true); G.traverse(m => { if (m.isMesh) m.receiveShadow = false; }); group.add(G);
    const D = new THREE.InstancedMesh(new THREE.SphereGeometry(.026, 8, 6), nightGlow(new THREE.MeshStandardMaterial({ color: 0xffefc8, emissive: 0xffb04a }), .5, 4), dots.length); dots.forEach((p, i) => D.setMatrixAt(i, at.makeTranslation(...p))); D.frustumCulled = false; group.add(D); }
  // 좌판 하나씩: 한 프레임에 하나만 만들어 끊기지 않게
  STALLS.forEach((s, i) => q.push(() => {
    const kind = s.k + (s.side > 0 ? 6 : 0), R = rng(1000 + i * 37), K = new Kit(), D = dishes(K, P, R, low), g = new THREE.Group(), pos = [], uv = [], nor = [], idx = [], v = new THREE.Vector3(), nm = new THREE.Vector3(), m = new THREE.Matrix4();
    const card = (id, w, h, x, y, z, rx) => { const a = L.uv[id], n = pos.length / 3; m.makeRotationX(rx).setPosition(x, y, z); nm.set(0, 0, 1).transformDirection(m); for (const [u, t] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { v.set((u - .5) * w, (t - .5) * h, 0).applyMatrix4(m); pos.push(v.x, v.y, v.z); uv.push(a[0] + (a[2] - a[0]) * u, a[1] + (a[3] - a[1]) * t); nor.push(nm.x, nm.y, nm.z); } idx.push(n, n + 1, n + 2, n, n + 2, n + 3); };
    K.box(2.1, .045, .96, '#8f6236', 0, .815, 0).box(2.12, .05, .03, '#6f4a28', 0, .845, .475);
    const T = new THREE.Matrix4().makeRotationX(.13);
    s.g.forEach((w, j) => { const x = (j - 1) * .69; K.M = null; K.box(.66, .02, .86, '#3f7a3c', x, .885, 0, { r: [.13, 0, 0] }).box(.02, .1, .9, '#9a6c3c', x - .345, .89, 0, { r: [.13, 0, 0] }); K.M = T.clone().setPosition(x, .897, 0); D[w.id](); K.M = null; card(w.id, .3, .205, x, .815, .505, -.12); K.box(.31, .215, .006, '#7a5228', x, .815, .5, { r: [-.12, 0, 0] }); });
    K.box(.02, .1, .9, '#9a6c3c', 1.035, .89, 0, { r: [.13, 0, 0] });
    const bx = s.side * .25; K.M = new THREE.Matrix4().makeTranslation(bx, 0, -.28); shelf(K, P, R, kind, 1.137, 0); shelf(K, P, R, kind, 1.577, 1); K.M = null; hang(K, P, R, kind); card('h' + i, 1.5, .3, bx, 2.1, -.37, 0); K.box(1.54, .34, .02, '#3a2616', bx, 2.1, -.384);
    K.bake(g, false, true); const c = new THREE.BufferGeometry(); c.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); c.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); c.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); c.setIndex(idx); g.add(new THREE.Mesh(c, cardM));
    if (kind === 8 || kind === 10) for (const x of kind === 8 ? [-.69, 0, .69] : [-.69]) { const h = new THREE.Group(); h.position.set(x, 0, -.1); g.add(h); steams.push(addSteam(h, 1.08, low ? 3 : 5, .15)); }
    g.matrixAutoUpdate = false; g.matrix.copy(F[i]); group.add(g);
  }));
  return { steams, lamps, step() { const f = q.shift(); if (f) f(); return q.length; } };
}
