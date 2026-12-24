// v445: 모리아 카페(1~2층)와 12층 스카이라운지 — 커피 도구 · 빵 · 잔과 책 · 조명 · 의자와 커튼 모양. 배치는 실제 사진을 따른 층 코드(app.js) 그대로이고, 여기서는 그 위에 얹어요.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { M } from './interior444.js?v=445';
import { F, windows, walls, art, verse, txt } from './interior444-floors.js?v=445';

const PI = Math.PI, H2 = PI / 2, FH = 4.4;

/* ================= 층 코드가 쓰는 도형 (인스턴스용) ================= */
const rb = (w, h, d, r, x = 0, y = 0, z = 0, rx = 0, rz = 0) => { const g = new RoundedBoxGeometry(w, h, d, 1, r); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); return g.translate(x, y, z); };
const merge = l => mergeGeometries(l.map(g => g.index ? g.toNonIndexed() : g));
const V = a => new THREE.Vector3(...a);
/** 위아래로 가늘어지는 둥근 다리 */
const taper = (a, b, r0, r1, n = 8) => { const p = V(a), q = V(b), d = q.clone().sub(p), g = new THREE.CylinderGeometry(r1, r0, d.length(), n, 1); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); return g.translate((p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2); };
/** 굵기가 변하는 납작한 봉: size(t) → [가로 반폭, 세로 반폭] */
function sweep(pts, size, seg = 26, n = 8) {
  const c = new THREE.CatmullRomCurve3(pts.map(V), false, 'catmullrom', .5), P = [], N = [], U = [], I = [], up = new THREE.Vector3(0, 1, 0), s = new THREE.Vector3();
  for (let i = 0; i <= seg; i++) { const t = i / seg, p = c.getPoint(t), T = c.getTangent(t); s.crossVectors(T, up).normalize(); const [a, b] = size(t);
    for (let j = 0; j <= n; j++) { const q = j / n * PI * 2, C = Math.cos(q), S = Math.sin(q); P.push(p.x + s.x * C * a, p.y + S * b, p.z + s.z * C * a); const l = Math.hypot(C / a, S / b); N.push(s.x * C / a / l, S / b / l, s.z * C / a / l); U.push(t, j / n); } }
  for (let i = 0; i < seg; i++) for (let j = 0; j < n; j++) { const a = i * (n + 1) + j, b = a + n + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g;
}
/** 회전체 (둥근 모서리 상판 · 받침) */
const turn = (pts, n = 28) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), n);
export const GEO445 = {
  rb, merge,
  // 월넛 곡선 등받이 의자: 등에서 팔걸이까지 한 번에 휜 나무 · 아래로 가늘어지는 둥근 다리
  armWood: () => merge([
    sweep([[-.255, .665, .16], [-.268, .685, .02], [-.225, .715, -.16], [-.1, .745, -.245], [.1, .745, -.245], [.225, .715, -.16], [.268, .685, .02], [.255, .665, .16]], t => { const q = Math.sin(PI * t); return [.021 + .006 * (1 - q), .016 + .034 * q ** 4]; }, 30),
    ...[-1, 1].flatMap(s => [taper([s * .225, 0, .19], [s * .243, .67, .12], .013, .019), taper([s * .215, 0, -.21], [s * .19, .725, -.185], .013, .019), rb(.03, .05, .36, .01, s * .216, .425, 0), taper([s * .222, .2, .18], [s * .207, .2, -.2], .009, .009, 6)]),
    rb(.42, .05, .03, .01, 0, .425, .175), rb(.4, .05, .03, .01, 0, .425, -.185)]),
  armSeat: () => merge([rb(.425, .058, .4, .026, 0, .474, .0), rb(.4, .02, .37, .01, 0, .504, .0)]),
  // 회의실 의자: 넓은 나무 팔걸이 · 도톰한 가죽 방석과 등받이
  meetWood: () => merge([...[-1, 1].flatMap(s => [taper([s * .27, 0, .22], [s * .275, .69, .2], .017, .022), taper([s * .27, 0, -.25], [s * .275, .72, -.23], .017, .022), rb(.062, .028, .52, .012, s * .285, .7, -.01), rb(.026, .055, .43, .01, s * .27, .42, 0)]), rb(.53, .055, .026, .01, 0, .42, .2), rb(.53, .055, .026, .01, 0, .42, -.23),
    sweep([[-.28, .72, -.22], [-.15, .775, -.275], [.15, .775, -.275], [.28, .72, -.22]], () => [.016, .034], 14)]),
  meetSeat: () => merge([rb(.51, .1, .46, .04, 0, .49, .0), rb(.49, .24, .07, .032, 0, .655, -.215, -.14)]),
  // 바 의자 (크롬 받침 / 곡목 다리)
  barWood: () => merge([turn([[0, .632], [.15, .632], [.188, .65], [.192, .672], [.18, .688], [0, .68]], 24), sweep([[-.175, .86, -.02], [-.12, .875, -.135], [0, .88, -.175], [.12, .875, -.135], [.175, .86, -.02]], t => [.012, .03 + .03 * Math.sin(PI * t)], 18), ...[-1, 1].map(s => taper([s * .1, .67, -.12], [s * .115, .86, -.143], .01, .008, 6))]),
  barChrome: () => merge([turn([[0, 0], [.205, 0], [.21, .01], [.16, .02], [.04, .032], [.026, .06], [.026, .6], [.07, .632], [0, .632]], 26), new THREE.TorusGeometry(.15, .009, 8, 26).rotateX(H2).translate(0, .3, 0), taper([-.15, .3, 0], [.15, .3, 0], .007, .007, 6)]),
  benWood: () => merge([...[0, 1, 2, 3].map(i => { const a = i * H2 + PI / 4; return taper([Math.cos(a) * .235, 0, Math.sin(a) * .235], [Math.cos(a) * .12, .69, Math.sin(a) * .12], .013, .021); }), turn([[0, .66], [.16, .66], [.18, .672], [.165, .69], [0, .69]], 22),
    sweep([[-.205, .84, -.06], [-.17, .86, .1], [-.08, .87, .19], [.08, .87, .19], [.17, .86, .1], [.205, .84, -.06]], t => [.014, .02 + .012 * Math.sin(PI * t)], 22)]),
  benSeat: () => merge([turn([[0, .69], [.175, .69], [.2, .715], [.196, .74], [.165, .757], [0, .75]], 24), rb(.31, .13, .034, .015, 0, .865, .168)]),
  // 둥근 테이블: 둥글린 상판 모서리 · 가는 기둥 · 납작한 원뿔 받침
  round: (r, h) => merge([turn([[0, h - .032], [r - .03, h - .032], [r - .006, h - .022], [r, h - .01], [r - .006, h], [0, h]], 40), turn([[0, 0], [r * .62, 0], [r * .63, .008], [r * .5, .018], [.06, .034], [.027, .07], [.022, .3], [.022, h - .1], [.06, h - .05], [.12, h - .034]], 28)]),
  // 스툴: 살짝 파인 좌판 · 벌어진 다리 · 발걸이 고리
  stool: () => merge([turn([[0, .43], [.14, .43], [.172, .442], [.178, .458], [.168, .47], [.13, .466], [0, .46]], 26), ...[0, 1, 2].map(i => { const a = i * 2.094; return taper([Math.cos(a) * .19, 0, Math.sin(a) * .19], [Math.cos(a) * .1, .44, Math.sin(a) * .1], .012, .018); }), new THREE.TorusGeometry(.158, .008, 6, 26).rotateX(H2).translate(0, .16, 0)]),
  cushion: () => rb(.62, .13, .5, .055),
  // 12층 창가: 등 높은 의자 · 가죽 슬링 의자 · 스페니시 체어
  hiback: () => merge([rb(.7, .17, .68, .07, 0, .43, .02), rb(.72, 1.0, .15, .065, 0, .95, -.3, -.22), rb(.5, .24, .1, .045, 0, 1.22, -.27, -.22), ...[-1, 1].map(s => rb(.12, .24, .62, .05, s * .37, .58, 0)), turn([[0, 0], [.31, 0], [.32, .012], [.05, .045], [.035, .35], [0, .35]], 28)]),
  sling: () => merge([rb(.6, .055, .6, .024, 0, .4, 0, .12), rb(.6, .68, .055, .024, 0, .74, -.32, -.32), ...[-.16, 0, .16].map(x => rb(.012, .012, .56, .005, x, .43, 0, .12))]),
  slingF: () => merge([...[-.33, .33].flatMap(x => [taper([x, .1, .4], [x, .48, -.4], .014, .014), taper([x, .02, .4], [x, .02, -.4], .014, .014), taper([x, .02, .4], [x, .42, .3], .014, .014), taper([x, .02, -.18], [x, 1.02, -.44], .014, .014)]), taper([-.33, .4, .3], [.33, .4, .3], .011, .011), taper([-.33, 1.0, -.43], [.33, 1.0, -.43], .011, .011)]),
  spanish: () => merge([...[-1, 1].flatMap(s => [rb(.13, .036, .74, .015, s * .4, .62, 0), taper([s * .4, 0, -.3], [s * .4, .61, -.3], .02, .026), taper([s * .4, 0, .3], [s * .4, .61, .3], .02, .026), taper([s * .4, .14, -.3], [s * .4, .14, .3], .014, .014)]), taper([-.4, .12, 0], [.4, .12, 0], .015, .015), taper([-.4, .33, .28], [.4, .33, .28], .015, .015)]),
  spSeat: () => merge([rb(.7, .06, .62, .026, 0, .36, 0, .05), rb(.7, .56, .05, .022, 0, .72, -.3, -.25)]),
};
/** 커튼: 주름 골이 어둡고 아랫단이 있는 천. tie를 주면 그 높이에서 묶여 모이는 모양. n: 주름 수(양 끝이 이어짐) */
export function curtain445(w, h, n, { depth = .06, tie = 0, seed = 1 } = {}) {
  const X = n * 6, Y = tie ? 14 : 3, g = new THREE.PlaneGeometry(w, h, X, Y), p = g.attributes.position, C = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const u = p.getX(i) / w + .5, y = p.getY(i) + h / 2, a = u * PI * 2 * n, f = Math.sin(a + .5 * Math.sin(u * PI * 2 + seed)), low = 1 - y / h; let W = 1;
    if (tie) { const q = Math.abs(y - tie); W = .34 + .66 * Math.min(1, (q / (y > tie ? h - tie : tie * 1.6)) ** .8); }
    p.setX(i, (u - .5) * w * W); p.setZ(i, f * depth * (.75 + .35 * low) * (tie ? .6 + .4 * W : 1)); const c = (.72 + .28 * (f * .5 + .5) ** .8) * (y > h - .12 ? .9 : 1); C.set([c, c, c], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.computeVertexNormals(); return g;
}

/* ================= 덧붙이는 물건 ================= */
let k, ctx, R, glass;
const pick = a => a[R() * a.length | 0], rr = (a, b) => a + (b - a) * R();
const O = (c, o = {}) => ({ c, r: .5, nf: 1, ...o }), CER = O('#f7f4ec', { r: .22 }), KR = O('#c79a66', { l: 13, r: .6 });
const BOOK = ['#8c3b32', '#2f4c5f', '#d9cfba', '#53663f', '#c99a3d', '#e9e5da', '#3a3a40', '#a3604a', '#6c86a1'];
const TOR = {}, torus = (r, t, arc = PI * 2) => TOR[[r, t, arc]] ||= new THREE.TorusGeometry(r, t, 8, 18, arc);
function pane(w, h, x, y, z, ry = 0, rx = 0) { const [c, s, a, b, d] = k.m, g = new THREE.PlaneGeometry(w, h); if (rx) g.rotateX(rx); g.rotateY(ry); g.translate(x, y, z); g.applyMatrix4(new THREE.Matrix4().set(c, 0, s, a, 0, 1, 0, b, -s, 0, c, d, 0, 0, 0, 1)); glass.push(g); }
function dome(x, y, z, r, h) { const [c, s, a, b, d] = k.m, g = new THREE.SphereGeometry(r, 20, 8, 0, PI * 2, 0, H2); g.scale(1, h / r, 1); g.translate(x, y, z); g.applyMatrix4(new THREE.Matrix4().set(c, 0, s, a, 0, 1, 0, b, -s, 0, c, d, 0, 0, 0, 1)); glass.push(g); k.ball(x, y + h + .012, z, .014, .014, .014, M.brass, 8); }

const P = {   // 잔 · 접시 · 빵 · 책상 위 물건 (y = 놓이는 면)
  cup(x, y, z, o = {}) { const c = o.c || CER; if (o.saucer !== 0) k.lathe(x, y, z, [[.03, 0], [.062, .009], [.068, .013], [.03, .011]], c, 18); k.lathe(x, y + .01, z, [[.022, 0], [.034, .018], [.041, .055], [.037, .055], [.036, .046]], c, 16); k.disc(x, y + .056, z, .0365, 1, O('#8a5430', { r: .3 }), 14); k.lathe(x, y + .0565, z, [[.016, 0], [.008, .0004]], O('#f0dcc0'), 10); const a = o.a ?? R() * 6; k.at(x, y + .036, z, a, () => k.geo(torus(.015, .004), .046, 0, 0, c)); if (o.saucer !== 0 && R() < .7) k.at(x, y + .015, z, a + 2, () => k.rbox(.05, 0, 0, .006, .003, .09, .001, M.steel)); },
  togo(x, y, z, o = {}) { k.lathe(x, y, z, [[.028, 0], [.039, .105]], O(o.c || '#f4efe4'), 16); k.lathe(x, y + .032, z, [[.0325, 0], [.0365, .045]], O('#9a6a42', { l: 10, r: .9 }), 16); k.lathe(x, y + .104, z, [[.042, 0], [.042, .008], [.036, .012], [.034, .02], [0, .02]], O(o.lid || '#2b2422', { r: .35 }), 16); },
  ice(x, y, z, c = '#6b3a1e') { k.lathe(x, y, z, [[.028, 0], [.038, .095]], O(c, { r: .08 }), 14); k.lathe(x, y + .094, z, [[.038, 0], [.04, .022], [.037, .022], [.036, .004], [0, .004]], O('#e6eef0', { r: .06 }), 14); for (let i = 0; i < 3; i++) k.rbox(x + (i - 1) * .017, y + .1, z + (i % 2) * .016 - .008, .018, .016, .018, .004, O('#eef6f8', { r: .05 }), .4, i); k.tube([[x, y + .02, z], [x + .012, y + .17, z + .012]], .0035, O('#2d2a28'), 2, 5); },
  plate(x, y, z, r = .09) { k.lathe(x, y, z, [[r * .55, 0], [r, .013], [r * .97, .015], [r * .6, .007], [0, .007]], CER, 24); },
  croissant(x, y, z, ry = 0, s = 1) { k.at(x, y, z, ry, () => { for (let i = -3; i <= 3; i++) { const a = i * .36, q = (1 - Math.abs(i) * .22) * s; k.at(Math.sin(a) * .052 * s, .02 * q, (1 - Math.cos(a)) * .06 * s, -a, () => k.ball(0, 0, 0, .0135 * s, .021 * q, .026 * q, O(i % 2 ? '#b9742f' : '#d39a50', { r: .4 }), 8)); } }); },
  donut(x, y, z, c = '#5b3220') { k.geo(torus(.027, .0155), x, y + .0155, z, O('#cf9650', { r: .5 }), H2); k.geo(torus(.027, .0145), x, y + .02, z, O(c, { r: .25 }), H2); for (let i = 0; i < 9; i++) { const a = i * .7; k.rbox(x + Math.sin(a) * rr(.02, .034), y + .0345, z + Math.cos(a) * rr(.02, .034), .007, .0025, .0025, .001, O(pick(['#f3b6c6', '#fff2d8', '#8fd0c0', '#f4c84a'])), 0, 0); } },
  muffin(x, y, z, c = '#b5713a') { k.lathe(x, y, z, [[.022, 0], [.031, .035]], O('#e8d8bd', { r: .9 }), 14); k.ball(x, y + .038, z, .037, .024, .037, O(c, { r: .6 }), 12); for (let i = 0; i < 5; i++) k.ball(x + Math.sin(i * 1.3) * .02, y + .056 - i % 2 * .004, z + Math.cos(i * 1.3) * .02, .005, .004, .005, O('#3a2016'), 6); },
  cake(x, y, z, ry = 0, c = '#f6efe2', d = '#7a2f2a') { k.at(x, y, z, ry, () => { const n = 3; for (let i = 0; i < n; i++) { k.rbox(0, .011 + i * .021, 0, .055, .013, .095, .003, O(d, { l: 10, r: .9 })); k.box(0, .0205 + i * .021, 0, .055, .008, .095, O(c)); } k.rbox(0, .068, 0, .058, .008, .098, .003, O(c)); k.ball(0, .079, .028, .01, .01, .01, O('#c8242c', { r: .2 }), 8); k.lathe(0, .072, .028, [[.012, 0], [.006, .008]], O('#fffaf0'), 10); }); },
  whole(x, y, z, r = .1, c = '#f7efe3') { k.lathe(x, y, z, [[r, 0], [r, .085], [r * .97, .09], [0, .09]], O(c), 28); for (let i = 0; i < 10; i++) { const a = i * PI / 5; k.ball(x + Math.sin(a) * r * .8, y + .095, z + Math.cos(a) * r * .8, .012, .01, .012, O(i % 2 ? '#c8242c' : '#fffaf2', { r: .25 }), 7); } },
  loaf(x, y, z, ry = 0, l = .2, c = '#b77735') { k.at(x, y, z, ry, () => { k.ball(0, .032, 0, l / 2, .036, .045, O(c, { r: .55 }), 12); for (let i = -1; i <= 1; i++) k.rbox(i * l * .22, .067, 0, .012, .004, .05, .002, O('#ecd2a0', { r: .8 }), 0, 0); }); },
  stand(x, y, z, h = .16, r = .13) { k.lathe(x, y, z, [[.06, 0], [.055, .008], [.014, .02], [.012, h - .02], [.04, h - .006], [r, h - .004], [r, h + .004], [0, h + .004]], CER, 28); },
  laptop(x, y, z, ry = 0, c = '#c6cacd') { k.at(x, y, z, ry, () => { k.rbox(0, .008, 0, .32, .014, .22, .005, O(c, { r: .3, m: .7 })); k.box(0, .0157, -.03, .27, .001, .1, O('#2a2c2f')); for (let i = 0; i < 4; i++) k.box(0, .0165, -.066 + i * .024, .262, .0014, .017, O('#3b3e42')); k.box(0, .0157, .066, .09, .001, .06, O('#aeb3b7')); k.at(0, .013, -.11, 0, () => { k.rbox(0, .1, -.026, .32, .205, .008, .003, O(c, { r: .3, m: .7 }), -.25); const s = Math.sin(.25), C = Math.cos(.25); for (const [w, h, d, col, e] of [[.302, .186, .0046, '#e9eef2', .85], [.1, .16, .0052, '#5d7f9a', .8]]) { const g = new THREE.PlaneGeometry(w, h); g.rotateX(-.25); k.geo(g, w < .2 ? -.095 : 0, .1 + d * s, -.026 + d * C, O(col, { e })); } }); }); },
  open(x, y, z, ry = 0) { k.at(x, y, z, ry, () => { k.box(0, .003, 0, .3, .005, .21, O(pick(BOOK))); for (const s of [-1, 1]) { k.rbox(s * .072, .012, 0, .142, .014, .2, .005, O('#f8f3e6', { r: .9 }), 0, s * .05); for (let i = 0; i < 7; i++) k.box(s * .072, .0205 + .001, -.07 + i * .022, .105 - (i === 6 ? .04 : 0), .0006, .0035, O('#8d877b')); } k.box(.02, .0225, .03, .008, .001, .15, O('#a8322c')); }); },
  books(x, y, z, n = 3) { for (let i = 0; i < n; i++) k.at(x, y + i * .025, z, rr(-.35, .35), () => { const c = pick(BOOK); k.box(0, .0115, 0, .2, .023, .145, O('#f3ecdb')); k.box(0, .022, 0, .206, .003, .15, O(c)); k.box(0, .0015, 0, .206, .003, .15, O(c)); k.box(-.102, .0115, 0, .003, .023, .15, O(c)); }); },
  phone(x, y, z, ry) { k.at(x, y, z, ry, () => { k.rbox(0, .005, 0, .073, .009, .15, .004, O('#1b1d20', { r: .2 })); k.box(0, .0099, 0, .066, .0006, .14, O('#2f5a78', { e: .5, r: .1 })); }); },
  // 작은 화분 꽃: 꽃잎 다섯 장 · 둥근 잎
  posy(x, y, z, c = '#d94a72', s = 1) { k.lathe(x, y, z, [[.034 * s, 0], [.047 * s, .075 * s], [.05 * s, .082 * s], [.043 * s, .082 * s], [0, .074 * s]], O('#f2efe7', { r: .4 }), 18); k.lathe(x, y + .042 * s, z, [[.0425 * s, 0], [.0445 * s, .012 * s]], O('#d9b36a', { r: .5 }), 18);
    for (let i = 0; i < 16; i++) { const a = i * 2.4, q = (.025 + .035 * (i % 4) / 3) * s, up = i % 3 * .015 * s; leaf(x + Math.sin(a) * q * .5, y + .08 * s + up, z + Math.cos(a) * q * .5, a, .06 * s, .02 * s, .35 + (i % 4) * .15, pick(['#3f6f3a', '#4f8445', '#6b9a54'])); }
    for (let i = 0; i < 9; i++) { const a = i * 2.4, q = Math.sqrt(i / 9) * .062 * s, X = x + Math.sin(a) * q, Z = z + Math.cos(a) * q, Yy = y + (.155 - q * .5) * s; for (let j = 0; j < 5; j++) { const b = j * 1.2566 + i; leaf(X, Yy, Z, b, .02 * s, .0085 * s, .55, c); } k.ball(X, Yy + .005 * s, Z, .005 * s, .004 * s, .005 * s, O('#f3cf5a'), 6); } },
  card(x, y, z, ry, t, s) { k.at(x, y, z, ry, () => { k.rbox(0, .008, 0, .1, .016, .035, .005, { ...KR }); }); k.board(x + Math.sin(ry) * .001, y + .078, z + Math.cos(ry) * .001, .1, .13, menuCard(t, s), {}, ry, 420); k.at(x, y + .078, z, ry, () => k.box(0, 0, -.003, .1, .13, .004, O('#f2ecdf'))); },
  sugar(x, y, z) { k.rbox(x, y + .028, z, .12, .056, .075, .01, { ...M.walnut, nf: 1 }); for (let i = 0; i < 9; i++) k.rbox(x - .044 + i * .011, y + .065, z + (i % 2) * .006, .008, .05, .05, .002, O(['#f5efe2', '#c98a52', '#8fae8a'][i / 3 | 0])); },
  napkin(x, y, z, ry = 0) { k.at(x, y, z, ry, () => { k.rbox(0, .05, 0, .13, .1, .1, .01, { ...M.black, nf: 1 }); k.rbox(0, .098, 0, .1, .02, .03, .006, O('#fbfaf6', { r: 1 }), .3); }); },
  lampT(x, y, z, h = .34) { k.lathe(x, y, z, [[.055, 0], [.052, .012], [.009, .02], [.008, h - .07]], M.brass, 16); k.lathe(x, y + h - .1, z, [[.075, 0], [.05, .09], [0, .096]], O('#efe2c8', { l: 10, e: .75 }), 18); k.ball(x, y + h - .085, z, .028, .028, .028, O('#fff1cf', { e: 2.6 }), 10); },
  bag(x, y, z, ry, c, t) { k.at(x, y, z, ry, () => { k.rbox(0, .11, 0, .13, .22, .075, .012, O(c, { r: .75 })); k.rbox(0, .226, 0, .13, .014, .02, .004, O('#2a2522')); k.box(0, .1, .0382, .085, .09, .001, O('#f3ead8')); k.box(0, .118, .039, .05, .008, .001, O(c)); k.box(0, .095, .039, .06, .004, .001, O('#6a5a4c')); k.box(0, .083, .039, .045, .004, .001, O('#6a5a4c')); }); },
  jar(x, y, z, c, h = .16) { k.lathe(x, y, z, [[.05, 0], [.052, .01], [.052, h * .74]], O(c, { l: 10, r: .5 }), 18); k.lathe(x, y + h * .74, z, [[.052, 0], [.052, h * .2]], O('#dfe9e8', { r: .08 }), 18); k.lathe(x, y + h * .94, z, [[.055, 0], [.055, .022], [.02, .026], [.014, .04], [0, .043]], { ...M.oak, nf: 1 }, 18); },
  syrup(x, y, z, c) { k.lathe(x, y, z, [[.032, 0], [.034, .012], [.034, .15], [.014, .19], [.013, .22]], O(c, { r: .12 }), 14); k.lathe(x, y + .055, z, [[.0345, 0], [.0345, .06]], O('#f2e8d4'), 14); k.cyl(x, y + .22, z, .015, .02, M.black, 10); k.tube([[x, y + .24, z], [x, y + .285, z], [x + .045, y + .275, z]], .005, M.chrome, 6, 5); },
  pitcher(x, y, z, ry = 0, s = 1) { k.lathe(x, y, z, [[.045 * s, 0], [.047 * s, .05 * s], [.036 * s, .095 * s], [.039 * s, .115 * s], [.034 * s, .112 * s]], M.chrome, 18); k.at(x, y, z, ry, () => k.tube([[.036 * s, .1 * s, 0], [.075 * s, .09 * s, 0], [.07 * s, .035 * s, 0], [.046 * s, .03 * s, 0]], .004, M.chrome, 10, 5)); },
  // 탁자 자리 하나: 손님이 두고 간 듯한 물건
  place(x, y, z, a, i) { const S = Math.sin(a), C = Math.cos(a), q = (u, v) => [x + C * u + S * v, y, z - S * u + C * v]; switch (i % 6) { case 0: P.cup(...q(.1, 0)); P.plate(...q(-.09, .02)); { const [X, , Z] = q(-.09, .02); P.croissant(X, y + .008, Z, a + .4, 1.15); } break; case 1: P.laptop(...q(-.02, .02), a); P.togo(...q(.23, .06)); break; case 2: P.open(...q(0, 0), a + .08); P.cup(...q(.22, .06)); break; case 3: P.ice(...q(.05, .02), pick(['#6b3a1e', '#d9923a', '#b8455a', '#8fae5a'])); P.phone(...q(-.1, .03), a + .3); break; case 4: P.plate(...q(-.03, .02)); { const [X, , Z] = q(-.03, .02); P.cake(X, y + .008, Z, a + .5, ...pick([['#f6efe2', '#7a2f2a'], ['#f3e6c4', '#d9a95a'], ['#4a2a1c', '#6b4028']])); } P.cup(...q(.15, .03)); break; case 5: P.books(...q(-.06, .02), 3); P.togo(...q(.14, .02)); } },
};
function leaf(x, y, z, a, l, w, up, c) { const S = Math.sin(a), C = Math.cos(a), q = k.P.length / 3; for (let j = 0; j <= 3; j++) { const t = j / 3, d = l * Math.cos(up) * t, h = l * Math.sin(up) * t - l * t * t * .3, ww = w * Math.sin(PI * Math.min(.96, t * .8 + .14)); for (const e of [-1, 1]) k.v(x + S * d + C * e * ww, y + h, z + C * d - S * e * ww, -S * .3 + C * e * .25, .9, -C * .3 - S * e * .25, 0, 0); } k.tint(8, O(c, { r: .55 })); for (let j = 0; j < 3; j++) { const b = q + j * 2; k.I.push(b, b + 1, b + 3, b, b + 3, b + 2, b, b + 3, b + 1, b, b + 2, b + 3); } }
const menuCard = (t, s) => (c, w, h) => { c.fillStyle = '#fbf7ec'; c.fillRect(0, 0, w, h); c.strokeStyle = '#a88a5c'; c.lineWidth = w * .02; c.strokeRect(w * .06, h * .05, w * .88, h * .9); txt(c, t, w / 2, h * .3, h * .15, '#4a3526', w * .8); txt(c, s, w / 2, h * .52, h * .075, '#7a6750', w * .8, 'center', 500); c.fillStyle = '#b5754a'; c.beginPath(); c.arc(w / 2, h * .74, h * .09, 0, 7); c.fill(); };
/* 메뉴 이름만 적은 판 (값은 실제 매장 정보가 아니라서 넣지 않음) */
const menuBoard = (title, items) => (c, w, h) => { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#2a2320'); g.addColorStop(1, '#1b1715'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.strokeStyle = '#a9854f'; c.lineWidth = 1.4; c.strokeRect(w * .03, h * .045, w * .94, h * .91); txt(c, title, w / 2, h * .15, h * .1, '#e9c98c', w * .8, 'center', 700); c.fillStyle = '#a9854f'; c.fillRect(w * .38, h * .23, w * .24, 1.2); const n = Math.ceil(items.length / 2); items.forEach(([a, b], i) => { const x = w * (i < n ? .09 : .54), y = h * (.33 + (i % n) * .6 / n); txt(c, a, x, y, h * .068, '#f6ead6', w * .38, 'left', 600); txt(c, b, x, y + h * .055, h * .034, '#a9977f', w * .38, 'left', 500); }); };
const COFFEE = [['에스프레소', 'Espresso'], ['아메리카노', 'Americano'], ['카페 라떼', 'Cafe Latte'], ['카푸치노', 'Cappuccino'], ['바닐라 라떼', 'Vanilla Latte'], ['핸드드립', 'Pour Over'], ['콜드브루', 'Cold Brew'], ['카페 모카', 'Cafe Mocha']], TEA = [['얼그레이', 'Earl Grey'], ['캐모마일', 'Chamomile'], ['유자차', 'Yuja Tea'], ['자몽에이드', 'Grapefruit Ade'], ['레몬에이드', 'Lemon Ade'], ['크루아상', 'Croissant'], ['스콘', 'Scone'], ['오늘의 케이크', 'Cake']];

/* 큰 커피 도구 (앞 = +z) */
const B = {
  espresso(x, y, z, ry, w = .86, c = '#f2efe8') { k.at(x, y, z, ry, () => { const st = { ...M.steel, nf: 1 }, ch = { ...M.chrome, nf: 1 };
    for (const i of [-1, 1]) for (const j of [-1, 1]) k.cyl(i * (w / 2 - .08), 0, j * .17, .022, .055, ch, 10); k.rbox(0, .085, 0, w, .06, .5, .015, st); k.box(0, .118, .13, w - .1, .006, .2, O('#3a3d40', { m: .8, r: .3 })); for (let i = 0; i < 26; i++) k.box(-w / 2 + .07 + i * (w - .14) / 25, .1225, .13, .006, .004, .19, st);
    k.rbox(0, .27, -.12, w - .04, .32, .25, .03, O(c, { r: .25 })); k.rbox(0, .4, .0, w, .12, .46, .035, O(c, { r: .25 })); for (const s of [-1, 1]) { k.rbox(s * (w / 2 + .004), .27, -.02, .028, .38, .48, .013, { ...M.walnut, nf: 1 }); } k.rbox(0, .398, .232, w - .08, .06, .01, .004, O('#1d1e20', { r: .15 }));
    for (let i = 0; i < 2; i++) { const X = (i - .5) * w * .42; k.cyl(X, .29, .11, .042, .06, ch, 18); k.cyl(X, .262, .11, .034, .03, { ...M.steel, nf: 1 }, 18); k.tube([[X, .275, .14], [X, .27, .25]], .009, ch, 2); k.tube([[X, .27, .24], [X, .262, .35]], .0135, { ...M.walnut, nf: 1 }, 2, 8); for (const s of [-1, 1]) k.tube([[X + s * .01, .262, .11], [X + s * .016, .235, .11]], .005, ch, 2, 5); for (let j = 0; j < 4; j++) k.ball(X - .05 + j * .033, .398, .24, .009, .009, .005, O('#e8d3a4', { e: j === 1 ? 1.8 : .3 }), 8); P.cup(X, .123, .11, { saucer: 0 }); }
    for (const s of [-1, 1]) { k.tube([[s * (w / 2 - .06), .37, .22], [s * (w / 2 - .05), .33, .28], [s * (w / 2 - .06), .16, .26]], .006, ch, 10); k.ball(s * (w / 2 - .06), .4, .252, .022, .022, .014, { ...M.black, nf: 1 }, 10); } k.geo(torus(.03, .005), 0, .4, .24, ch); k.box(0, .4, .2385, .042, .042, .002, O('#fbf8ee', { e: .3 })); k.box(0, .405, .2405, .003, .018, .001, O('#c2322a'));
    k.box(0, .462, 0, w - .06, .004, .42, st); for (const Z of [-.21, .21]) k.tube([[-w / 2 + .03, .5, Z], [w / 2 - .03, .5, Z]], .005, ch, 2, 5); for (const X of [-1, 1]) k.tube([[X * (w / 2 - .03), .5, -.21], [X * (w / 2 - .03), .5, .21]], .005, ch, 2, 5);
    for (let i = 0; i < 7; i++) for (let j = 0; j < 3; j++) if ((i * 5 + j) % 7) k.lathe(-w / 2 + .1 + i * (w - .2) / 6, .465, -.13 + j * .125, [[.036, 0], [.033, .035], [.022, .052], [0, .052]], CER, 14); }); },
  grinder(x, y, z, ry, c = '#2a2c2f') { k.at(x, y, z, ry, () => { k.rbox(0, .16, 0, .17, .32, .22, .03, O(c, { r: .3 })); k.rbox(0, .012, .05, .18, .024, .32, .01, O(c, { r: .3 })); k.lathe(0, .32, 0, [[.05, 0], [.085, .13], [.088, .16], [0, .165]], O('#4a2f20', { l: 10, r: .35 }), 18); k.lathe(0, .482, 0, [[.09, 0], [.09, .012], [.03, .02], [0, .02]], M.black, 18); k.cyl(0, .2, .12, .03, .05, { ...M.chrome, nf: 1 }, 14); k.box(0, .27, .1115, .07, .035, .002, O('#7ad0e8', { e: 1 })); }); },
  kettle(x, y, z, ry) { k.at(x, y, z, ry, () => { k.lathe(0, 0, 0, [[.085, 0], [.085, .012], [.078, .016]], M.black, 20); k.lathe(0, .016, 0, [[.078, 0], [.062, .1], [.045, .13], [.045, .136], [.012, .142], [.014, .158], [0, .16]], { ...M.steel, nf: 1 }, 22); k.tube([[.066, .035, 0], [.12, .05, 0], [.115, .11, 0], [.165, .15, 0], [.18, .148, 0]], .0065, M.steel, 16, 6); k.tube([[-.05, .13, 0], [-.12, .135, 0], [-.125, .05, 0]], .009, M.walnut, 10, 6); }); },
  knock(x, y, z) { k.lathe(x, y, z, [[.06, 0], [.066, .1], [.06, .1], [.058, .02], [0, .02]], M.black, 18); k.tube([[x - .062, y + .085, z], [x + .062, y + .085, z]], .008, M.walnut, 2); },
  pend(x, z, y, top, c = '#efe6d4', r = .15) { k.tube([[x, y + .2, z], [x, top, z]], .004, M.black, 1, 5); k.lathe(x, top - .03, z, [[.045, 0], [.045, .03]], M.brass, 14); k.lathe(x, y, z, [[r, 0], [r * 1.0, .02], [r * .78, .11], [r * .3, .17], [.02, .19], [.02, .22]], O(c, { r: .35 }), 24); k.lathe(x, y - .003, z, [[r * 1.02, 0], [r * 1.02, .012]], M.brass, 24); k.ball(x, y + .035, z, .045, .045, .045, O('#ffedc6', { e: 3 }), 12); k.lathe(x, y + .02, z, [[r * .95, 0], [r * .72, .085]], O('#ffe7bd', { e: .9 }), 24); },
};

/* ================= 층별 ================= */
const FL = {
  1() {   // 모리아 카페 (1~2층)
    const D = ctx.set445, TOPZ = 8.32; ctx.shade443 = .066; ctx.shade445 = { ok: (x, z) => z > .4 || x > -4.5, box: c => c.y1 === undefined || c.y1 < .2 && c.y2 > .5, up: { y: FH + .052, ok: (x, z) => z > .55, box: c => c.y1 > 3 && c.y1 < FH && c.x2 - c.x1 < 6 } };
    walls({ arch: 1, base: '#a3927a' });
    /* 앞 주문 카운터 (위 y 1.01, x −2.28 ~ −1.28) */
    const y = 1.012, cx = -1.8; B.espresso(cx - .06, y, -15.42, H2, .92); P.pitcher(cx + .3, y, -14.86, 1); P.pitcher(cx + .33, y, -14.98, 2, .8);
    P.stand(cx + .02, y, -9.72, .1, .15); P.whole(cx + .02, y + .105, -9.72, .115); dome(cx + .02, y + .106, -9.72, .145, .17); P.stand(cx - .02, y, -10.02, .15, .125); for (let i = 0; i < 6; i++) P.donut(cx - .02 + Math.sin(i * 1.05) * .075, y + .155, -10.02 + Math.cos(i * 1.05) * .075, ['#5b3220', '#e9a3b4', '#f3ead8'][i % 3]); dome(cx - .02, y + .156, -10.02, .13, .12);
    P.jar(cx - .3, y, -10.32, '#c98a4a', .2); P.jar(cx - .3, y, -10.46, '#7a4a2a', .17); P.jar(cx - .3, y, -10.6, '#e6cf9f', .2); P.napkin(cx + .32, y, -10.92, H2); P.sugar(cx + .34, y, -11.1); for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) k.lathe(cx - .28, y + j * .024, -11.02 - i * .1, [[.03, 0], [.041, .1], [.037, .1]], O(i % 2 ? '#f4efe4' : '#e9dcc4'), 14);
    P.posy(cx + .33, y, -14.05, '#e9e3d2', 1.1); B.kettle(cx + .3, y, -13.62, H2); P.card(cx + .4, y, -11.36, H2, '오늘의 원두', '바리스타에게 물어보세요');
    k.at(0, 0, 0, 0, () => { for (const Z of [-15.9, -8.98]) k.box(-1.327, .5, Z + (Z < -12 ? .06 : -.06), .012, .9, .02, { ...M.brass, nf: 1 }); k.box(-1.318, .945, -12.425, .014, .022, 6.9, { ...M.brass, nf: 1 }); k.box(-1.318, .075, -12.425, .018, .05, 6.9, { ...M.brass, nf: 1 }); });
    k.tube([[-1.13, .2, -15.6], [-1.13, .2, -9.3]], .02, M.brass, 2, 8); for (let i = 0; i < 6; i++) k.tube([[-1.13, .2, -15.4 + i * 1.2], [-1.32, .2, -15.4 + i * 1.2]], .012, M.brass, 1, 6);   // 발걸이 봉
    for (let i = 0; i < 6; i++) B.pend(-1.55, -15.2 + i * 1.14, 2.55, TOPZ, i % 2 ? '#e9dfca' : '#3b4540', .15);
    /* 뒤 작업대 (위 y .94, x −4.28 ~ −3.58): 잔 선반 · 병 · 메뉴판 */
    const by = .945, bx = -3.98, sh = (z1, z2, hs) => { const zc = (z1 + z2) / 2, w = z2 - z1, top = hs.at(-1); for (const z of [z1, z2]) for (const X of [-.13, .13]) k.box(bx - .06 + X, by + top / 2, z, .022, top, .022, { ...M.brass, nf: 1 }); for (const q of hs) { k.rbox(bx - .06, by + q, zc, .3, .028, w + .04, .008, { ...M.walnut, nf: 1 }); k.box(bx + .075, by + q - .018, zc, .012, .008, w - .06, O('#ffe0a8', { e: 1.7 })); } };
    sh(-14.75, -12.55, [.42, .8, 1.18]); for (let i = 0; i < 14; i++) { const z = -14.62 + i * .15; k.lathe(bx - .1, by + .435, z, [[.034, 0], [.04, .01], [.04, .085], [.036, .085], [.035, .02]], O(['#f4f0e6', '#c9d3c4', '#d9b79a', '#54606a'][i % 4], { r: .25 }), 14); if (i % 3) P.cup(bx + .02, by + .435, z + .06, { saucer: 0 }); }
    for (let i = 0; i < 6; i++) P.bag(bx - .06, by + .815, -14.55 + i * .19, H2 + rr(-.1, .1), ['#3c4a44', '#b5764a', '#e5d9c0', '#2e2a28'][i % 4]); for (let i = 0; i < 6; i++) P.jar(bx - .06, by + .815, -13.35 + i * .13, ['#4a2a18', '#7a4a2a', '#c99a5a'][i % 3], .2);
    F.plant(bx - .06, -14.55, .4, by + 1.195, { kind: 2, pot: '#e6e1d6' }); P.posy(bx - .06, by + 1.195, -13.9, '#f2ece0', 1.3); P.books(bx - .06, by + 1.195, -13.5, 4); F.plant(bx - .06, -12.75, .36, by + 1.195, { kind: 0, pot: '#b9785a' });
    B.grinder(bx + .02, by, -14.72, H2); B.grinder(bx + .02, by, -14.42, H2, '#e8e6e0'); B.knock(bx + .12, by, -14.15); P.pitcher(bx + .15, by, -13.95, 1); P.pitcher(bx, by, -13.9, 2, 1.15); for (let i = 0; i < 6; i++) P.syrup(bx - .1 + (i % 2) * .1, by, -13.6 + i * .085, ['#8a4a22', '#c99a3a', '#b8455a', '#5a7a3a'][i % 4]); k.rbox(bx + .02, by + .05, -12.85, .3, .1, .42, .012, { ...KR }); for (let i = 0; i < 8; i++) P.loaf(bx + .02 + (i % 2 ? .07 : -.07), by + .1, -13.02 + (i >> 1) * .11, H2, .12, pick(['#b77735', '#c98a45', '#9a5f2a']));
    for (const [z, t, it] of [[-14.2, 'COFFEE', COFFEE], [-12.95, 'TEA · BAKERY', TEA]]) { k.at(bx - .16, 0, z, H2, () => { for (const s of [-1, 1]) { k.box(s * .595, 2.86, .008, .03, .83, .034, { ...M.walnut, nf: 1 }); k.box(0, 2.86 + s * .4, .008, 1.22, .03, .034, { ...M.walnut, nf: 1 }); } k.box(0, 3.3, .1, 1.05, .02, .03, { ...M.brass, nf: 1 }); k.box(0, 3.286, .1, 1.0, .008, .024, O('#ffe9c4', { e: 2.4 })); for (const s of [-.4, .4]) k.tube([[s, 3.27, .012], [s, 3.31, .05], [s, 3.3, .1]], .006, M.brass, 6, 5); }); k.board(bx - .145, 2.86, z, 1.16, .77, menuBoard(t, it), { r: .6 }, H2, 330); }
    /* 베이커리 장 안의 빵 (계단 첫 단 위) */
    const oy = .44, X1 = -1.23; const tray = (x, h, f) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) f(x - .19 + i * .125, oy + h + .047, -8.645 + j * .105, i, j); };
    tray(X1 + .75, .07, (x, yy, z) => P.croissant(x, yy, z, rr(-.3, .3), 1.05)); tray(X1 + 1.45, .07, (x, yy, z, i) => P.muffin(x, yy, z, i % 2 ? '#b5713a' : '#5a3422')); tray(X1 + 1.0, .33, (x, yy, z, i, j) => P.donut(x, yy, z, ['#5b3220', '#e9a3b4', '#f3ead8'][(i + j) % 3])); tray(X1 + 1.8, .33, (x, yy, z, i, j) => j || P.cake(x, yy, z, 0, i % 2 ? '#f6efe2' : '#f3e6c4', i % 2 ? '#7a2f2a' : '#d9a95a'));
    k.box(X1 + 1.34, oy + .565, -8.7, 1.7, .012, .02, O('#ffe7bf', { e: 2.2 }));
    ['크루아상', '머핀', '도넛', '케이크'].forEach((t, i) => k.board(X1 + [.75, 1.45, 1.0, 1.8][i], oy + [.1, .1, .36, .36][i], -8.765, .13, .05, (c, w, h) => { c.fillStyle = '#2a2420'; c.fillRect(0, 0, w, h); txt(c, t, w / 2, h * .54, h * .55, '#f3e3c4', w * .9); }, {}, PI, 420));
    /* 계단 좌석: 방석 옆 잔과 책 · 단 끝 놋쇠 줄 */
    D.cush.forEach((c, i) => { const X = c.x + .47, Y = c.y - .06, Z = c.z - .02; if (X > 4.1 || [...D.stools, ...D.tier].some(t => Math.abs(t.y - Y) < .3 && Math.hypot(t.x - X, t.z - Z) < .5)) return; if (i % 4 === 0) { P.togo(X, Y, Z); } else if (i % 4 === 1) { P.books(X + .04, Y, Z, 2); P.cup(X + .02, Y + .05, Z); } else if (i % 9 === 2) F.plant(X + .1, Z + .2, .42, Y, { pot: '#d8cdb9' }); });
    D.tier.forEach((t, i) => { P.place(t.x + (t.sq ? .28 : .05), t.y + t.h, t.z + (t.sq ? -.12 : -.1), PI, i); if (t.sq) { P.place(t.x - .28, t.y + t.h, t.z - .12, PI, i + 2); P.posy(t.x, t.y + t.h, t.z + .16, pick(['#e8b04a', '#d94a72', '#f1e9da']), .8); } else P.card(t.x - .16, t.y + t.h, t.z + .1, PI + .4, 'cafe MORIAH', '커피는 카운터에서'); });
    D.floor.forEach(([x, z], i) => { P.posy(x - .08, .72 + .034, z + .1, ['#e8b04a', '#d94a72', '#f1e9da', '#c9647a'][i], .85); P.place(x + .06, .754, z - .1, [0, H2, PI, -H2][i], i + 3); });
    /* 로비: 벽 앞 긴 의자와 화분 */
    k.at(6.0, .06, 2.6, H2, () => { k.rbox(0, .42, 0, 2.3, .09, .46, .035, O('#8f7a5e', { l: 10, r: .9 })); k.rbox(0, .355, 0, 2.34, .045, .48, .012, { ...M.walnut, nf: 1 }); for (const s of [-1, 1]) { k.box(s * .95, .17, 0, .03, .34, .4, { ...M.black, nf: 1 }); k.rbox(s * .8, .6, -.06, .38, .34, .12, .05, O(s > 0 ? '#c98f5f' : '#6f8271', { l: 10, r: .95 }), -.3); } }); k.solid(6.0, 2.6, .5, 2.35); k.foot(6, 2.6, .5, 2.3, .8); F.plant(6.05, 4.3, 1.25, .06, { kind: 1, pot: '#8d8f8c' });
    /* 바 창가 · 2층 자리 */
    k.at(0, FH, 0, 0, () => { const ty = .771;
      D.t2.forEach(([x, z, rd], i) => { P.posy(x + (rd ? .1 : -.5), ty, z - .05, i % 2 ? '#d94a72' : '#f0ead9', .95); P.card(x + (rd ? -.2 : .02), ty, z + .06, .5 + i, '오늘도 평안하세요', 'cafe MORIAH'); if (rd) { for (let j = 0; j < 4; j += 2) { const a = j * H2 + .4; P.place(x + Math.cos(a) * .33, ty, z + Math.sin(a) * .33, PI / 2 - a, i + j); } } else [-.7, 0, .7].forEach((dx, j) => { for (const s of [-1, 1]) if ((i * 2 + j * 3 + (s > 0 ? 1 : 0)) % 3) P.place(x + dx, ty, z + s * .26, s > 0 ? 0 : PI, i + j * 2 + (s > 0 ? 1 : 0)); }); });
      D.ez.forEach(([x, z, sx], i) => { P.posy(x + (sx > 1 ? -.05 : .1), ty, z - .15, '#e8b04a', .9); if (sx > 1) { P.place(x - .45, ty, z + .2, 0, i); P.place(x + .45, ty, z - .2, PI, i + 2); } else P.place(x - .1, ty, z + .14, -H2, i + 1); });
      D.mt.forEach(([x, z], i) => { P.place(x, .762, z + .02, i ? H2 : -H2, i * 4); P.posy(x + .02, .762, z - .22, '#f0ead9', .75); });
      for (let i = 0; i < 9; i++) { const x = -11.7 + i * 1.2; if (i % 2) P.place(x, 1.082, 9.36, 0, i); else if (i % 4 === 0) P.lampT(x + .5, 1.082, 9.44); } for (let i = 0; i < 9; i++) { const z = 1.8 + i * .8; if (i % 3 === 0) P.lampT(-13.36, 1.082, z + .4); else P.place(-13.27, 1.082, z, -H2, i + 1); }
      F.plant(-1.1, 9.35, 1.15, .042, { kind: 1, pot: '#8d8f8c' }); F.plant(5.2, 9.3, 1.2, .042, { kind: 2 }); for (const x of [-1.1, 5.2]) ctx.colliders.push({ x1: x - .25, z1: 9.05, x2: x + .25, z2: 9.6, y1: FH - .5, y2: FH * 2 });
      k.box(-4, .1, 9.93, 19, .12, .2, O('#e9e6de')); k.box(-4, .17, 9.9, 19, .025, .28, O('#ddd6c8', { r: .35 }));   // 남쪽 창턱
      // 드라이플라워 화분대에 억새
      for (let i = 0; i < 16; i++) { const a = i * 2.4, q = .1 + (i % 4) * .07, X = -4.95 + Math.sin(a) * q * .6, Z = 1.4 + Math.cos(a) * q * 1.5, h = rr(1.1, 2.0), dx = Math.sin(a) * .3, dz = Math.cos(a) * .3; k.tube([[X, .56, Z], [X + dx * .4, .56 + h * .6, Z + dz * .4], [X + dx, .56 + h, Z + dz]], .004, O('#b99c6a'), 6, 4); for (let j = 0; j < 10; j++) { const t = .72 + j * .03; leaf(X + dx * t * t, .56 + h * t, Z + dz * t * t, a + j * 2.1, .16, .012, .9, pick(['#e8d6b2', '#d9c296', '#f0e4c8'])); } }
    });
    /* 천장: 스프링클러 · 감지기 (2층) */
    for (let i = 0; i < 6; i++) for (const z of [1.2, 9.2]) k.lathe(-12 + i * 3.4, 8.08, z, [[.001, 0], [.028, .006], [.012, .03], [.034, .05]], M.chrome, 10);
  },
  12() {   // 스카이라운지
    const D = ctx.set445, top = 3.955; ctx.shade443 = .058;
    walls({ arch: 1, base: '#8f8574' }); windows({ noBlind: 1 }); k.box(-13.86, .1, -5, .2, .12, 29.6, O('#e9e6de')); k.box(-13.83, .17, -5, .28, .025, 29.6, O('#ddd6c8', { r: .35 }));
    /* 카운터 (층 코드가 z로 −0.4 옮겨 둔 자리) */
    k.at(0, 0, -.4, 0, () => { const y = 1.084, X = 2.5;
      for (const [z, f] of [[-.9, (x, q, i) => P.croissant(x, 1.11, q, rr(1, 2), 1.1)], [-.25, (x, q, i) => i % 2 ? P.muffin(x, 1.11, q) : P.muffin(x, 1.11, q, '#5a3422')], [.4, (x, q, i) => P.loaf(x, 1.11, q, rr(-.2, .2), .13)]]) for (let i = 0; i < 6; i++) f(2.42 + (i % 2) * .15, z - .18 + (i >> 1) * .18, i); ['크루아상', '머핀', '스콘'].forEach((t, i) => { const z = -.9 + i * .65; k.board(2.312, 1.125, z, .15, .06, (c, w, h) => { c.fillStyle = '#2a2420'; c.fillRect(0, 0, w, h); txt(c, t, w / 2, h * .54, h * .55, '#f3e3c4', w * .9); }, {}, -H2, 420); });
      // 유리 진열장: 케이크와 샌드위치
      k.at(2.66, y, 3.5, -H2, () => { const w = 1.05, d = .5, h = .52; k.rbox(0, .03, 0, w, .06, d, .012, { ...M.walnut, nf: 1 }); k.rbox(0, h, -.03, w, .022, d - .06, .006, { ...M.walnut, nf: 1 }); for (const s of [-1, 1]) for (const q of [-1, 1]) k.box(s * (w / 2 - .012), h / 2, q * (d / 2 - .012), .014, h, .014, { ...M.brass, nf: 1 }); k.box(0, .28, -.02, w - .04, .01, d - .12, O('#dfe9e8', { r: .06 })); k.box(0, h - .016, .17, w - .06, .008, .02, O('#ffe7bf', { e: 2.4 })); pane(w - .03, h - .06, 0, h / 2 + .02, d / 2 - .01); for (const s of [-1, 1]) pane(d - .03, h - .06, s * (w / 2 - .01), h / 2 + .02, 0, H2);
        for (let i = 0; i < 7; i++) P.cake(-.42 + i * .14, .286, .02, 0, ...[['#f6efe2', '#7a2f2a'], ['#f3e6c4', '#d9a95a'], ['#4a2a1c', '#6b4028'], ['#dfe6c8', '#7f9a55']][i % 4]); P.plate(-.32, .062, 0, .14); P.whole(-.32, .07, 0, .105, '#4a2a1c'); P.plate(0, .062, 0, .14); P.whole(0, .07, 0, .105); P.plate(.32, .062, 0, .14); for (let i = 0; i < 6; i++) P.donut(.32 + Math.sin(i * 1.05) * .075, .07, Math.cos(i * 1.05) * .075, ['#5b3220', '#e9a3b4', '#f3ead8'][i % 3]);
        P.posy(-.4, h + .012, 0, '#e8b04a', 1); for (let i = 0; i < 3; i++) P.togo(.1 + i * .1, h + .012, -.05, { c: '#e9dcc4' }); P.napkin(.42, h + .012, 0); });
      P.card(2.36, y, 1.02, -H2, '스카이라운지', '창밖 풍경과 함께'); P.sugar(2.42, y, 1.75);
      // 뒤 작업대 · 붉은 선반 · 메뉴판
      B.espresso(4.0, .922, 3.35, -H2, .95, '#2b2d30'); B.grinder(4.02, .922, 2.72, -H2); B.knock(3.86, .922, 4.0); P.pitcher(3.84, .922, 2.98, 2); for (let i = 0; i < 5; i++) P.syrup(4.12, .922, 1.98 + i * .09 - .02, ['#8a4a22', '#c99a3a', '#b8455a', '#5a7a3a', '#7a4a8a'][i]);
      for (let i = 0; i < 18; i++) { const z = -.6 + i * .148; if (i % 6 === 5) P.posy(4.17, 2.016, z, '#f0ead9', .9); else if (i > 11) P.bag(4.17, 2.016, z, -H2, ['#3c4a44', '#b5764a', '#e5d9c0'][i % 3]); else k.lathe(4.17, 2.016, z, [[.034, 0], [.04, .01], [.04, .085], [.036, .085], [.035, .02]], O(['#f4f0e6', '#c9d3c4', '#d9b79a'][i % 3], { r: .25 }), 14); } k.box(4.08, 1.94, .7, .014, .01, 2.74, O('#ffe0a8', { e: 1.8 }));
      [[-.05, 'COFFEE', COFFEE], [1.45, 'TEA · BAKERY', TEA]].forEach(([z, t, it]) => { k.at(4.285, 0, z, -H2, () => { for (const s of [-1, 1]) { k.box(s * .655, 2.78, .008, .03, .9, .034, { ...M.brass, nf: 1 }); k.box(0, 2.78 + s * .435, .008, 1.34, .03, .034, { ...M.brass, nf: 1 }); } }); k.board(4.27, 2.78, z, 1.28, .84, menuBoard(t, it), { r: .6 }, -H2, 330); });
      k.box(2.268, 1.02, 1.4, .012, .018, 5.56, { ...M.brass, nf: 1 }); });
    /* 벽 · 기둥 · 입구 */
    for (const [x, z, a] of [[-13.22, -3.2, H2], [-13.22, 3.2, H2], [-6.8, 9.22, PI], [0, 9.22, PI], [-13.22, -12.4, H2]]) { k.box(x, .1, z, .84, .12, .84, O('#5a4436', { l: 13 })); k.box(x, top - .06, z, .85, .05, .85, O('#d8d2c5')); F.print(x + Math.sin(a) * .402, 1.75, z + Math.cos(a) * .402, a, .46, .6, art(Math.abs(x + z) * 3 | 0), '#6b4a34'); }
    [[7.0, verse('주는 나의|반석이시요', '시편 18:2')], [7.72, art(1)], [8.44, verse('쉴 만한|물가로', '시편 23:2', '#dfe6dc', '#3f5247')]].forEach(([z, d]) => F.print(4.295, 1.85, z, -H2, .52, .68, d, '#4a3428'));
    k.at(2.4, .04, -6.98, 0, () => { k.rbox(0, .76, 0, 1.5, .035, .34, .012, { ...M.walnut, nf: 1 }); for (const s of [-1, 1]) { k.box(s * .68, .37, 0, .03, .74, .28, { ...M.black, nf: 1 }); } k.rbox(0, .2, 0, 1.34, .025, .28, .008, { ...M.walnut, nf: 1 }); P.books(-.3, .2125, 0, 5); P.books(.1, .2125, 0, 4); k.lathe(.45, .2125, 0, [[.08, 0], [.12, .08], [.1, .17], [.08, .18]], O('#b9785a', { l: 11 }), 20); P.lampT(-.55, .778, 0, .5); P.posy(.5, .778, 0, '#d94a72', 1.6); P.books(0, .778, .02, 3); k.foot(0, 0, 1.5, .34, .8); }); k.solid(2.4, -6.98, 1.5, .36);
    F.plant(11.0, -7.1, 1.4, .06, { kind: 2, pot: '#8d8f8c' }); k.solid(11, -7.1, .5, .5); k.rbox(5.35, .067, -5, 1.3, .014, 2.2, .005, O('#4b4a47', { l: 10, r: 1 })); k.rbox(3.3, .056, -5, 1.4, .014, 2.2, .005, O('#4b4a47', { l: 10, r: 1 }));
    /* 테이블 위 */
    D.t.forEach(({ x, z }, i) => { [-.48, .48].forEach((dx, j) => { for (const s of [-1, 1]) if ((i + j + (s > 0 ? 1 : 0)) % 2 || i % 3 === 0) P.place(x + dx, .792, z + s * .2, s > 0 ? 0 : PI, i * 2 + j * 3 + (s > 0 ? 1 : 0)); }); P.card(x + .02, .792, z, i, '스카이라운지', 'cafe MORIAH'); });
    D.r.forEach(({ x, z }, i) => { P.sugar(x - .08, .77, z - .12); for (let j = i % 2; j < 4; j += 2) { const a = j * H2 + .4; P.place(x + Math.sin(a) * .34, .77, z + Math.cos(a) * .34, a, i + j); } }); D.f.forEach(([x, y, z, c]) => P.posy(x, y, z, c, 1.05));
    P.place(-12.3, .762, 5.2, 0, 2); [-.45, .45].forEach((d, i) => { P.place(-10.6 + d, .762, 8.35 + .2, 0, i); P.place(-10.6 + d, .762, 8.35 - .2, PI, i + 3); }); P.posy(-10.6, .762, 8.35, '#e8b04a', 1.1);
    /* 창가 라운지 */
    F.lamp(-10.7, -18.7, 1.7); P.books(-8.75, .442, -17.55, 4); P.cup(-8.4, .442, -17.6); P.posy(-8.5, .442, -17.85, '#f0ead9', 1);
    /* 회의실: 물 · 메모지 · 마이크 */
    for (const z of [-18.4, -17.32, -16.24, -15.16, -14.08, -13.0]) for (const s of [-1, 1]) meet(1.25 + s * .36, .797, z, s > 0 ? H2 : -H2); for (const z of [-17.0, -14.6]) { mic(1.25, .797, z); P.posy(1.25, .797, z + .6, '#f0ead9', 1); }
    for (const z of [-10.35, -9.55, -8.75]) for (const s of [-1, 1]) meet(1.25 + s * .3, .803, z, s > 0 ? H2 : -H2);
    /* 천장 */
    for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) { const x = -12.2 + i * 2.7, z = -17 + j * 5.6; if (x > -2.2 && z < -7 || x > 1) continue; k.lathe(x, top - .055, z, [[.001, 0], [.028, .006], [.012, .03], [.034, .05], [.034, .055]], M.chrome, 10); }
    for (const [x, z, a] of [[-8.6, -9.2, 0], [-6.6, 3.3, 0], [-11, -3.2, H2], [-6, -15.6, 0]]) k.at(x, top, z, a, () => { k.box(0, -.008, 0, 2.4, .016, .13, O('#e9e8e3')); for (const s of [-.03, .03]) k.box(0, -.017, s, 2.32, .004, .024, O('#25272a')); });   // 선형 디퓨저
  },
};
function meet(x, y, z, a) { k.at(x, y, z, a, () => { k.box(0, .004, .0, .15, .007, .21, O('#f6f2e8', { r: .9 })); k.box(0, .0085, -.088, .15, .002, .026, O('#3f5247')); k.tube([[.1, .006, .08], [.105, .006, -.05]], .004, M.brass, 1, 6); k.lathe(-.13, 0, -.06, [[.027, 0], [.03, .01], [.03, .14], [.012, .165], [.012, .18]], O('#cfe3ea', { r: .1 }), 12); k.cyl(-.13, .18, -.06, .0145, .016, O('#3a6f9a'), 10); k.lathe(-.13, .055, -.06, [[.0305, 0], [.0305, .05]], O('#4f7d68'), 12); }); }
function mic(x, y, z) { k.rbox(x, y + .012, z, .11, .024, .13, .01, { ...M.black, nf: 1 }); k.tube([[x, y + .02, z], [x + .02, y + .2, z], [x + .07, y + .3, z]], .004, M.black, 8, 5); k.ball(x + .078, y + .308, z, .013, .013, .013, O('#2b2d30'), 8); k.box(x, y + .0245, z + .04, .03, .001, .012, O('#4fe07a', { e: 1.5 })); }

const GLASS = { m: null };
export function CAFE445(kit, c, lv, MATS) {
  const f = FL[lv]; if (!f || !c.set445) return; k = kit; ctx = c; R = kit.R; glass = []; f();
  const st = c.in443.floor('steel'); c.g.traverse(o => { if (o.isMesh && (o.material === MATS.metal || o.material === MATS.stainless)) o.material = st; });   // 하늘빛을 그대로 비춰 파랗던 금속을 실내의 스테인리스로
  if (glass.length) { const m = new THREE.Mesh(merge(glass), GLASS.m ||= Object.assign(new THREE.MeshStandardMaterial({ color: '#eaf4f2', roughness: .04, metalness: .1, transparent: true, opacity: .16, depthWrite: false, side: THREE.DoubleSide }), { userData: { shared: true } })); m.userData.noAO = m.userData.noCam = true; m.renderOrder = 3; c.g.add(m); }
}
