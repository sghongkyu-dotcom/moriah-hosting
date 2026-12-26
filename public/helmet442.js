// v442: 🪖 예쁜 안전 헬멧 — 킥보드 · 자전거 · 전동 스쿠터를 타면 누구나 자동으로 써요 (내리면 벗어요)
//   킥보드 = 챙 달린 데이지 헬멧 · 자전거 = 통풍구와 리본 헬멧 · 스쿠터 = 고글 얹은 하트 헬멧
//   색은 사람마다 정해져 있어서 내 화면과 친구 화면에서 똑같이 보여요 · 헬멧 하나 = 그리기 1번 (꼭짓점 색으로 합침)
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const COL = [   // 몸통 · 테두리 · 포인트 · 짙은 색
  ['#ff9eb5', '#fff6ee', '#ffffff', '#c9506f'],   // 딸기우유
  ['#8fdcc4', '#fffaf0', '#ffd65c', '#2f8f76'],   // 민트
  ['#b9a5f0', '#fff8f4', '#ffb3cf', '#6a54b8'],   // 라벤더
  ['#8cc8f5', '#ffffff', '#fff0a0', '#2f74b0'],   // 하늘
  ['#ffb48a', '#fff6e8', '#ff6f7d', '#c2603a'],   // 복숭아
  ['#fff1dc', '#f58fa6', '#f0627f', '#b8475f'],   // 크림
  ['#ffd45e', '#fffaf0', '#ff8a5c', '#a8741a'],   // 병아리 (배달 기사님)
];
const PEOPLE = 6;   // 사람들이 쓰는 색 수 (병아리색은 배달 기사님 전용)
// 머리 기준 좌표: 눈 y 0.25 · 머리카락 바깥 약 0.32 · rim = [앞에서 돌아간 각도, 테두리 높이]
const SHAPE = {
  kick: { c: [0, 0.255, -0.012], r: [0.348, 0.345, 0.35], rim: [[0, 0.365], [0.9, 0.335], [1.57, 0.25], [2.4, 0.15], [Math.PI, 0.13]] },
  bike: { c: [0, 0.255, -0.022], r: [0.342, 0.34, 0.375], rim: [[0, 0.385], [0.9, 0.35], [1.57, 0.275], [2.3, 0.19], [Math.PI, 0.17]] },
  scoot: { c: [0, 0.255, -0.015], r: [0.362, 0.352, 0.36], rim: [[0, 0.37], [0.7, 0.35], [1.08, 0.23], [1.4, 0.1], [Math.PI, 0.05]] },
};
const rimY = (S, phi) => { const a = Math.abs(Math.atan2(Math.sin(phi), Math.cos(phi))), R = S.rim; for (let i = 1; i < R.length; i++) if (a <= R[i][0] + 1e-6) { const k = (a - R[i - 1][0]) / (R[i][0] - R[i - 1][0]); return R[i - 1][1] + (R[i][1] - R[i - 1][1]) * k * k * (3 - 2 * k); } return R[R.length - 1][1]; };

/* 한 가지 색 조각들을 모아 한 덩어리로 */
class Kit {
  constructor(S) { this.S = S; this.parts = []; }
  push(g, col) { const n = g.attributes.position.count, c = new THREE.Color(col), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    g.setAttribute('color', new THREE.BufferAttribute(a, 3)); if (!g.index) g.setIndex([...Array(n).keys()]); this.parts.push(g); return this; }
  mesh(geo, col, p, q, s = [1, 1, 1]) { return this.push(geo.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...p), q || new THREE.Quaternion(), new THREE.Vector3(...s))), col); }
  /* 격자 면: f(u, v) → { p, n } · 앞뒤 방향은 n에 맞춤 */
  grid(nu, nv, f, col) { const P = [], N = [], I = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const o = f(i / nu, j / nv); P.push(o.p.x, o.p.y, o.p.z); N.push(o.n.x, o.n.y, o.n.z); }
    const V = (A, i) => new THREE.Vector3(A[i * 3], A[i * 3 + 1], A[i * 3 + 2]), tri = (a, b, c) => { const A = V(P, a), m = V(P, b).sub(A).cross(V(P, c).sub(A)); m.dot(V(N, a).add(V(N, b)).add(V(N, c))) < 0 ? I.push(a, c, b) : I.push(a, b, c); };
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; tri(a, b, d); tri(a, d, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return this.push(g, col); }
  /* 방향 → 헬멧 겉면 (off = 겉면에서 띄우기) */
  on(d, off = 0) { const { c, r } = this.S, l = Math.hypot(d.x, d.y, d.z) || 1, x = d.x / l, y = d.y / l, z = d.z / l, n = new THREE.Vector3(x / r[0], y / r[1], z / r[2]).normalize();
    return { p: new THREE.Vector3(c[0] + x * r[0], c[1] + y * r[1], c[2] + z * r[2]).addScaledVector(n, off), n }; }
  at(phi, y, off = 0) { const { c, r } = this.S, k = Math.max(-1, Math.min(1, (y - c[1]) / r[1])), s = Math.sqrt(1 - k * k); return this.on({ x: Math.sin(phi) * s, y: k, z: Math.cos(phi) * s }, off); }
  shell(col, inner) { const { c, r } = this.S, f = (off, sg) => (u, v) => { const ph = u * Math.PI * 2, tm = Math.acos((rimY(this.S, ph) - c[1]) / r[1]), t = v * tm, o = this.on({ x: Math.sin(t) * Math.sin(ph), y: Math.cos(t), z: Math.sin(t) * Math.cos(ph) }, off); o.n.multiplyScalar(sg); return o; };
    return this.grid(48, 18, f(0, 1), col).grid(40, 10, f(-0.016, -1), inner); }
  rimTube(col, t = 0.015) { const P = []; for (let i = 0; i < 40; i++) { const ph = i / 40 * Math.PI * 2; P.push(this.at(ph, rimY(this.S, ph), -0.007).p); } return this.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P, true), 80, t, 7, true), col); }
  /* 앞뒤로 흐르는 띠 · 통풍구: x = 옆자리, a0..a1 = 앞(+)에서 뒤(−) 각도 */
  lane(x, a0, a1, w, off, col, round) { return this.grid(6, 20, (u, v) => { const k = v * 2 - 1, W = round ? w * Math.pow(Math.max(0, 1 - k * k), 0.4) : w, X = x + (u * 2 - 1) * W, a = a0 + (a1 - a0) * v, m = Math.sqrt(1 - X * X); return this.on({ x: X, y: Math.cos(a) * m, z: Math.sin(a) * m }, off); }, col); }
  /* 스티커 (하트 · 별 · 데이지): R(t) = 둘레 모양, 겉면에 착 붙게 */
  sticker(phi, y, size, R, col, off = 0.004, rot = 0) { const b = this.at(phi, y), up = new THREE.Vector3(0, 1, 0), T = up.clone().cross(b.n).normalize(), B = b.n.clone().cross(T), { c, r } = this.S;
    return this.grid(40, 4, (u, v) => { const t = u * Math.PI * 2, [a, h] = R(t), s = v * size, ca = Math.cos(rot), sa = Math.sin(rot), p = b.p.clone().addScaledVector(T, (a * ca - h * sa) * s).addScaledVector(B, (a * sa + h * ca) * s); return this.on({ x: (p.x - c[0]) / r[0], y: (p.y - c[1]) / r[1], z: (p.z - c[2]) / r[2] }, off); }, col); }
  daisy(phi, y, s, rot = 0) { this.sticker(phi, y, s, t => { const k = 0.62 + 0.38 * Math.abs(Math.cos(t * 3)); return [Math.cos(t) * k, Math.sin(t) * k]; }, '#ffffff', 0.004, rot); return this.sticker(phi, y, s * 0.36, t => [Math.cos(t), Math.sin(t)], '#ffc93c', 0.009); }
  heart(phi, y, s, col, rot = 0) { return this.sticker(phi, y, s, t => [Math.pow(Math.sin(t), 3), (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16 + 0.1], col, 0.007, rot); }
  star(phi, y, s, col, rot = 0) { return this.sticker(phi, y, s, t => { const q = ((t / (Math.PI * 2) * 5) % 1 + 1) % 1, k = 0.5 + 0.5 * Math.pow(Math.abs(q * 2 - 1), 1.2); return [Math.sin(t) * k, Math.cos(t) * k]; }, col, 0.007, rot); }
  /* 턱끈 + 버클 */
  strap(col, buckle) { const y0 = rimY(this.S, 1.35) + 0.01, e = this.at(1.35, y0, -0.02).p, P = [[-e.x, e.y, e.z], [-0.272, 0.1, 0.09], [-0.19, 0.005, 0.135], [0, -0.04, 0.16], [0.19, 0.005, 0.135], [0.272, 0.1, 0.09], [e.x, e.y, e.z]].map(p => new THREE.Vector3(...p));
    this.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 36, 0.0095, 6, false), col); return this.mesh(new THREE.SphereGeometry(0.018, 12, 8), buckle, [0.13, -0.022, 0.15], null, [1.3, 0.9, 0.8]); }
  bow(p, q, s, col, knot) { const M = new THREE.Matrix4().compose(new THREE.Vector3(...p), q, new THREE.Vector3(s, s, s)), put = (g, c, x, y, z, rz, sc) => { g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, rz)), new THREE.Vector3(...sc))).applyMatrix4(M); this.push(g, c); };
    for (const d of [-1, 1]) { put(new THREE.SphereGeometry(1, 16, 12), col, d * 0.95, 0.12, 0, d * 0.35, [0.85, 0.58, 0.36]); put(new THREE.SphereGeometry(1, 12, 8), col, d * 0.45, -0.75, 0, d * 0.45, [0.24, 0.62, 0.16]); }
    put(new THREE.SphereGeometry(1, 14, 10), knot, 0, 0, 0.12, 0, [0.36, 0.38, 0.38]); return this; }
  done() { const g = mergeGeometries(this.parts, false); this.parts.forEach(p => p.dispose()); g.userData.shared = true; return g; }
}

const GEO = {};
let MAT = null;
function geometry(kind, ci, ears) {
  const key = kind + ci + (ears ? 'e' : ''); if (GEO[key]) return GEO[key];
  const [body, trim, pt, deep] = COL[ci], S = SHAPE[kind], K = new Kit(S), face = o => { const T = new THREE.Vector3(0, 1, 0).cross(o.n).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(T, o.n.clone().cross(T), o.n)); };   // 겉면을 보고 · 위쪽은 늘 위로
  K.shell(body, '#f4ece2').rimTube(trim).strap(deep, trim);
  if (kind === 'kick') {   // 짧은 챙 · 띠 · 데이지 꽃다발
    const brim = (dy, sg) => (u, v) => { const ph = (u * 2 - 1) * 0.86, o = K.at(ph, rimY(S, ph) + 0.006), L = 0.092 * Math.pow(Math.cos(ph / 0.86 * Math.PI / 2), 0.6); return { p: new THREE.Vector3(o.p.x + Math.sin(ph) * L * v * 0.7, o.p.y + dy - 0.012 * v * v, o.p.z + Math.cos(ph) * L * v), n: new THREE.Vector3(0, sg, 0.25 * sg).normalize() }; };
    K.grid(28, 5, brim(0.007, 1), trim).grid(28, 5, brim(-0.007, -1), trim);
    { const f = brim(0, 1), P = []; for (let i = 0; i <= 28; i++) P.push(f(i / 28, 1).p); K.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 48, 0.0085, 6, false), trim); }
    K.lane(0, 1.2, -1.85, 0.035, 0.003, trim);
    for (const s of [-1, 1]) { K.daisy(s * 0.95, 0.455, 0.062, 0.2 * s); K.daisy(s * 1.42, 0.385, 0.045, 0.5); K.daisy(s * 0.58, 0.5, 0.034, 0.1); K.daisy(s * 2.5, 0.36, 0.05, 0.3); }
    K.mesh(new THREE.SphereGeometry(0.034, 16, 10), pt, [0, S.c[1] + S.r[1] + 0.004, S.c[2]], null, [1, 0.6, 1]);
  } else if (kind === 'bike') {   // 유선형 통풍구 · 뒤 리본 · 별
    for (const [x, a0, a1, w] of [[0, 1.02, 0.2, 0.05], [0, 0.0, -0.85, 0.05], [-0.3, 0.98, 0.12, 0.055], [0.3, 0.98, 0.12, 0.055], [-0.3, -0.08, -0.95, 0.055], [0.3, -0.08, -0.95, 0.055], [-0.58, 0.8, 0.0, 0.05], [0.58, 0.8, 0.0, 0.05], [-0.58, -0.2, -0.95, 0.05], [0.58, -0.2, -0.95, 0.05]]) {
      const m = (a0 + a1) / 2, h = (a0 - a1) / 2; K.lane(x, m + h * 1.1, m - h * 1.1, w + 0.026, 0.004, trim, true).lane(x, a0, a1, w, 0.008, deep, true); }
    for (const s of [-1, 1]) { K.star(s * 1.5, 0.37, 0.04, pt, s * 0.2); K.star(s * 1.98, 0.32, 0.027, trim, -s * 0.3); }
    const b = K.at(Math.PI, 0.335, 0.018); K.bow(b.p.toArray(), face(b), 0.075, trim, pt);
    const l = K.at(Math.PI, 0.205, 0.006); K.mesh(new THREE.SphereGeometry(0.026, 14, 10), '#ff4d4d', l.p.toArray(), face(l), [1.5, 0.75, 0.6]);
  } else {   // 복고풍 · 가운데 줄 · 고글 · 하트
    K.lane(0, 1.2, -2.0, 0.13, 0.003, trim).lane(0, 1.2, -2.0, 0.045, 0.006, pt === '#ffffff' ? deep : pt);
    const band = ph => 0.475 - 0.075 * (1 - Math.cos(ph)) / 2 * 1.6; K.grid(64, 2, (u, v) => { const ph = u * Math.PI * 2; return K.at(ph, band(ph) + (v - 0.5) * 0.036, 0.009); }, deep);
    for (const s of [-1, 1]) { const o = K.at(s * 0.3, 0.475, 0.016), q = face(o); K.mesh(new THREE.TorusGeometry(0.068, 0.0155, 10, 28), trim, o.p.toArray(), q, [1.08, 0.92, 1.2]).mesh(new THREE.SphereGeometry(0.066, 20, 12), '#7fd0ee', o.p.toArray(), q, [1.05, 0.9, 0.24]);
      const h = o.p.clone().add(new THREE.Vector3(-0.022, 0.022, 0).applyQuaternion(q)).addScaledVector(o.n, 0.0125); K.mesh(new THREE.SphereGeometry(0.015, 10, 8), '#ffffff', h.toArray(), q, [1.3, 0.8, 0.25]);
      K.heart(s * 1.5, 0.275, 0.062, pt, -s * 0.12); K.heart(s * 2.05, 0.21, 0.034, trim, s * 0.2); }
    const m = K.at(0, 0.475, 0.02); K.mesh(new THREE.SphereGeometry(0.02, 10, 8), trim, m.p.toArray(), face(m), [1.5, 0.7, 0.8]);
  }
  if (ears) for (const s of [-1, 1]) { K.mesh(new THREE.SphereGeometry(0.085, 18, 12), body, [s * 0.225, 0.525, -0.03], null, [1, 1, 0.6]).mesh(new THREE.SphereGeometry(0.052, 14, 10), trim, [s * 0.225, 0.525, 0.014], null, [1, 1, 0.4]); }
  return GEO[key] = K.done();
}
function make(kind, ci = 0, ears = false) { MAT ||= Object.assign(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0 }), { userData: { shared: true } });
  const m = new THREE.Mesh(geometry(kind, ci, ears), MAT); m.castShadow = true; m.userData.helm = 1; return m; }

/* 헬멧 밖으로 삐져나오는 모자 · 머리 장식 · 뾰족 머리는 잠시 감추고, 묶은 머리는 헬멧 아래로 내려요 */
const _b = new THREE.Vector3(), _m = new THREE.Matrix4();
function tuck(c, H) { const S = SHAPE[H.kind], eq = new Set(Object.entries(c._eq || {}).filter(([id]) => id !== 'gls').map(e => e[1])), skip = new Set([...(c.faceM || []), ...(c.spark || []), H.mesh]);
  c.head.updateWorldMatrix(true, true); const inv = c.head.matrixWorld.clone().invert();
  for (const k of c.head.children) { if (skip.has(k) || k.userData.hurt) continue; let out = 0, top = -9, low = 9, cz = 0, n = 0;
    k.traverse(o => { const P = o.geometry?.attributes?.position; if (!P) return; _m.multiplyMatrices(inv, o.matrixWorld);
      for (let i = 0; i < P.count; i++) { _b.fromBufferAttribute(P, i).applyMatrix4(_m); top = Math.max(top, _b.y); low = Math.min(low, _b.y); cz += _b.z; n++; if (_b.y > 0.3 && Math.hypot((_b.x - S.c[0]) / S.r[0], (_b.y - S.c[1]) / S.r[1], (_b.z - S.c[2]) / S.r[2]) > 0.985) out++; } });
    if (!n) continue;
    if (k.userData.hat || (eq.has(k) && top > 0.4)) hide(H, k);
    else if (cz / n < -0.24 && low < 0.2) { const d = top - rimY(S, Math.PI) - 0.03; if (d > 0) { H.moved.push([k, k.position.y]); k.position.y -= d; } }
    else if (out) hide(H, k); } }
// 보이기 값(visible)은 옷장 · 산타모자 규칙이 쓰고 있어서 건드리지 않고, 그리기 층(layers)만 꺼요
function hide(H, k) { if (H.fixed) { H.gone.push([k, k.visible]); k.visible = false; } else k.traverse(o => { H.off.push([o, o.layers.mask]); o.layers.mask = 0; }); }
function untuck(H) { for (const [o, m] of H.off) o.layers.mask = m; for (const [k, y] of H.moved) k.position.y = y; for (const [k, v] of H.gone) k.visible = v; H.off = []; H.moved = []; H.gone = []; }

export const HELMET442 = {
  make, colors: COL, DELIVERY: 6,
  color(id) { let h = 7; for (const ch of String(id || '')) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h % PEOPLE; },
  /* 씌우기 — 매 프레임 불러도 괜찮아요 (바뀐 게 없으면 그대로) · fixed: 멈춘 모형처럼 하나로 합칠 때 */
  put(c, kind, ci = 0, { fixed = false, pop = false } = {}) { if (!c?.head || !SHAPE[kind]) return null; const key = kind + ci, H0 = c._helm; if (H0) { if (H0.key === key) return H0; this.off(c); }
    const mesh = make(kind, ci, c.animal === 'bear'), H = c._helm = { key, kind, mesh, fixed, t: pop ? 0 : 1, off: [], moved: [], gone: [] }; c.head.add(mesh); tuck(c, H); return H; },
  /* 위에서 쏙 내려와 씌워지는 동작 */
  tick(c, dt) { const H = c?._helm; if (!H || H.t >= 1) return; H.t = Math.min(1, H.t + dt / 0.42); const k = H.t, e = 1 - Math.pow(1 - k, 3), b = Math.sin(Math.min(1, k * 1.15) * Math.PI) * 0.09; H.mesh.position.y = (1 - e) * 0.5; H.mesh.scale.set(1 + b, 1 - b * 0.6, 1 + b); if (k >= 1) { H.mesh.position.y = 0; H.mesh.scale.set(1, 1, 1); } },
  /* 타는 중에 옷장을 바꾸면 모자를 다시 정리 */
  refit(c) { const H = c?._helm; if (H) { untuck(H); tuck(c, H); } },
  off(c) { const H = c?._helm; if (!H) return; untuck(H); H.mesh.removeFromParent(); c._helm = null; },
};
