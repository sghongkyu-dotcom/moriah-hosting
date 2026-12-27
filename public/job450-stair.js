// v457: 배달 알바 — 빌라 계단실. 현관으로 들어가 계단을 걸어 올라가고, 층마다 두 집(01호 · 02호)이 있어요.
// 계단실은 한 벌만 만들어 두고, 들어간 빌라 자리의 땅속 깊은 곳(DEEP)에 놓아 씁니다. 안에 있는 동안 바깥 동네는 그리지 않아요.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Kit } from './market438.js?v=466';
import { plant } from './job450-art.js?v=466';

/* 안쪽 좌표: 현관문 가운데가 원점, +z가 바깥, 바닥 0. 층계참 z -2.9~0, 계단 -5.3~-2.9, 중간참 -6.7~-5.3 */
const H = 2.9, RISE = H / 16, RUN = .3, DEEP = 60, W = 2.7, C = 1.65, Z1 = -2.9, Z2 = -5.3, Z3 = -6.7, DZ = -1.45, PI = Math.PI, TOPF = 4;
const FONT = '"Noto Sans KR","Malgun Gothic",sans-serif', CREAM = '#ece6d8', BAND = '#a9bfae', LINE = '#6f8a78', IRON = '#30363c', WOOD = '#8a5a34', STONE = '#cfc8ba';

export function createStair450(D, J) {
  const { app, camera, clamp = J.clamp } = D, $ = D.$, V = new THREE.Vector3();
  const T = {
    on: false, busy: 0, n: 3, Y: 0, to: null, fl: [], units: [],

    /* ---------- 만들기 ---------- */
    build(G) {
      const root = this.root = new THREE.Group(); root.name = 'stair450'; root.visible = false; G.add(root);
      const tz = D.canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#f1efe9'; c.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { c.fillStyle = ['rgba(90,84,76,.55)', 'rgba(255,255,255,.8)', 'rgba(150,120,90,.5)', 'rgba(110,125,118,.45)'][i % 4]; c.beginPath(); c.ellipse(Math.random() * w, Math.random() * h, 1 + Math.random() * 2.4, 1 + Math.random() * 1.5, Math.random() * 3, 0, 7); c.fill(); } }, { repeat: true });
      const plain = this.plain = new THREE.MeshBasicMaterial({ vertexColors: true }), terra = new THREE.MeshBasicMaterial({ vertexColors: true, map: tz });
      const wall = new THREE.MeshBasicMaterial({ vertexColors: true, map: D.canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { c.fillStyle = i % 2 ? 'rgba(70,60,50,.05)' : 'rgba(255,255,255,.5)'; c.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 3, 1 + Math.random() * 2); } }, { repeat: true }) });
      const mats = { t: terra, w: wall };
      /* 등불 밝기를 꼭짓점 색에 구워 넣음 (낮이나 밤이나 불이 켜진 계단실) */
      const bake = (K, to, L) => { const B = {}; for (const k in K.b) (B[mats[k] ? k : 'm'] ||= []).push(...K.b[k]); for (const k in B) { const g = mergeGeometries(B[k]), p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color, uv = new Float32Array(p.count * 2);
        for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), nx = n.getX(i), ny = n.getY(i), nz = n.getZ(i); let e = .45 + .07 * ny; for (const [lx, ly, lz, s] of L) { const dx = lx - x, dy = ly - y, dz = lz - z, d = Math.hypot(dx, dy, dz) + .001; e += s * Math.max(0, (dx * nx + dy * ny + dz * nz) / d * .8 + .2) / (1 + d * d * .3); } e = Math.min(1.12, e); c.setXYZ(i, c.getX(i) * e, c.getY(i) * e * .985, c.getZ(i) * e * .94);
          const a = Math.abs(ny) > .6 ? [x, z] : Math.abs(nx) > .6 ? [z, y] : [x, y]; uv[i * 2] = a[0] / 1.1; uv[i * 2 + 1] = a[1] / 1.1; }
        g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); const m = new THREE.Mesh(g, mats[k] || plain); m.userData.cln = 1; to.add(m); } return to; };
      const seg = v => Math.max(1, Math.ceil(v / .45)), box = (K, w, h, d, c, x, y, z, k = 'm', o = {}) => K.add(new THREE.BoxGeometry(w, h, d, seg(w), seg(h), seg(d)), c, x, y, z, { ...o, k });
      /* 벽 한 장: a→b(가로) 바닥 ya,yb에서 높이 h까지. n 쪽을 봄 */
      const face = (K, a, b, ya, yb, y0, y1, c, k = 'w') => { const w = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = seg(w), ny = seg(y1 - y0), g = new THREE.PlaneGeometry(1, 1, nx, ny), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) + .5, v = p.getY(i) + .5; p.setXYZ(i, a[0] + (b[0] - a[0]) * u, ya + (yb - ya) * u + y0 + (y1 - y0) * v, a[1] + (b[1] - a[1]) * u); } g.computeVertexNormals(); K.add(g, c, 0, 0, 0, { k }); };
      const paint = (K, a, b, ya, yb, h) => { face(K, a, b, ya, yb, 0, 1.12, BAND); face(K, a, b, ya, yb, 1.12, 1.17, LINE); face(K, a, b, ya, yb, 1.17, h, CREAM); };
      const base = (K, a, b) => { const x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2, w = Math.hypot(b[0] - a[0], b[1] - a[1]); box(K, w, .09, .024, '#6d675c', x, .045, z, 'm', { r: [0, Math.atan2(-(b[1] - a[1]), b[0] - a[0]), 0] }); };
      const rail = (K, x, za, ya, zb, yb) => { const L = Math.hypot(zb - za, yb - ya), r = [Math.atan2(-(yb - ya), zb - za), 0, 0], n = Math.round(Math.abs(zb - za) / .15); K.rb(.055, .05, L, WOOD, x, (ya + yb) / 2 + .92, (za + zb) / 2, { r, q: .02 }).box(.02, .02, L, IRON, x, (ya + yb) / 2 + .2, (za + zb) / 2, { r }); for (let i = 0; i <= n; i++) { const u = i / n; K.box(.014, .72, .014, IRON, x, ya + (yb - ya) * u + .55, za + (zb - za) * u); } };
      // 창 · 현관 유리 (낮에는 환하고 밤에는 어두움)
      this.sky = new THREE.MeshBasicMaterial({ color: '#dfeaf0', map: D.canvasTex(64, 64, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#fff'); q.addColorStop(1, '#c9d6da'); c.fillStyle = q; c.fillRect(0, 0, w, h); }) });
      const pane = (to, w, h, x, y, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), this.sky); m.position.set(x, y, z); m.rotation.y = ry; to.add(m); };
      const lampM = new THREE.MeshBasicMaterial({ color: '#fffaf0' }); lampM.color.multiplyScalar(1.5);
      const lampAt = (K, to, x, y, z, up) => { K.cyl(.2, .2, .03, '#d8d4ca', x, y + .012, z, up ? {} : { r: [PI / 2, 0, 0] }, 28); const m = new THREE.Mesh(new THREE.SphereGeometry(.17, 20, 8, 0, 7, 0, 1.57), lampM); m.scale.y = .38; m.position.set(x, y, z); m.rotation.x = up ? PI : PI / 2; to.add(m); };
      // 호수 · 층 글자판 (가로 8칸: 101~402 / 1F~4F)
      const at = D.canvasTex(1024, 256, (c, w) => { c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 0; i < 8; i++) { const x = i * 128; c.fillStyle = '#23303b'; c.fillRect(x, 0, 128, 64); c.strokeStyle = '#d9bf83'; c.lineWidth = 4; c.strokeRect(x + 5, 5, 118, 54); c.fillStyle = '#f6ecd2'; c.font = `900 38px ${FONT}`; c.fillText(`${(i >> 1) + 1}0${i % 2 + 1}`, x + 64, 35); } for (let i = 0; i < 4; i++) { const x = i * 256; c.fillStyle = '#2f6a55'; c.beginPath(); c.arc(x + 128, 160, 88, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = `900 96px ${FONT}`; c.fillText(`${i + 1}F`, x + 128, 166); } }), am = new THREE.MeshBasicMaterial({ map: at, transparent: true });
      const card = (to, w, h, x, y, z, ry, u0, v0, u1, v1) => { const g = new THREE.PlaneGeometry(w, h), a = g.attributes.uv; for (let i = 0; i < 4; i++) a.setXY(i, a.getX(i) ? u1 : u0, a.getY(i) ? v1 : v0); const m = new THREE.Mesh(g, am); m.position.set(x, y, z); m.rotation.y = ry; to.add(m); };

      const LL = [[0, H - .32, DZ, 1.25], [0, H / 2 + 1.95, Z3 + .3, .55], [0, H / 2 - H + 1.95, Z3 + .3, .3]], LS = [[0, H / 2 + 1.95, Z3 + .35, 1.15], [0, H - .32, DZ, .75], [0, H * 2 - .32, DZ, .6], [0, H * 1.5 + 1.95, Z3 + .35, .3]];
      // 문 한 짝 (모두 같은 모양을 나눠 씀): 철문 · 디지털 자물쇠 · 초인종
      const DL = [[0, H - .35, 2.6, 1.5]], frame = new THREE.Group(), leaf = {}, hall = new THREE.MeshBasicMaterial({ map: D.canvasTex(64, 128, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#ffe9bd'); q.addColorStop(.72, '#e8b878'); q.addColorStop(.73, '#a87444'); q.addColorStop(1, '#7d5230'); c.fillStyle = q; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(120,76,40,.55)'; c.fillRect(4, 66, 20, 28); c.fillStyle = '#fff6df'; c.fillRect(34, 26, 20, 26); }) });
      { const K = new Kit(); for (const x of [-.53, .53]) K.rb(.09, 2.12, .1, '#5b636b', x, 1.06, .03, { q: .012 }); K.rb(1.15, .09, .1, '#5b636b', 0, 2.14, .03, { q: .012 }).rb(.98, .03, .16, '#8d8a83', 0, .015, .04, { q: .006 }); K.rb(.13, .2, .035, '#eceff1', .78, 1.35, .02, { q: .012 }).rb(.085, .06, .012, '#20272e', .78, 1.39, .04, { q: .004 }).cyl(.022, .022, .014, '#ffb63a', .78, 1.3, .042, { r: [PI / 2, 0, 0] }); K.rb(.62, .02, .4, '#5d4634', 0, .011, .32, { q: .006 }).rb(.54, .022, .32, '#8a6a4a', 0, .012, .32, { q: .006 }); bake(K, frame, DL); }
      for (const [i, c] of ['#3d5a78', '#6b4a38', '#44604f', '#7a3b3b'].entries()) { const g = leaf[i] = new THREE.Group(), K = new Kit(), lt = new THREE.Color(c).multiplyScalar(1.18), dk = new THREE.Color(c).multiplyScalar(.8); K.rb(.97, 2.06, .05, c, .485, 0, 0, { q: .008 }); for (const [y, h] of [[.55, .7], [-.45, .95]]) K.rb(.72, h, .014, dk, .485, y, .026, { q: .006 }).rb(.66, h - .06, .02, lt, .485, y, .028, { q: .008 }); K.cyl(.014, .014, .016, '#e8edf0', .485, .42, .044, { r: [PI / 2, 0, 0] }).rb(.075, .3, .035, '#1b2026', .87, 0, .044, { q: .012 }).box(.045, .09, .004, '#7fe3ff', .87, .08, .063).rb(.13, .022, .03, '#d8dde1', .82, -.08, .085, { q: .009 }).rb(.2, .14, .006, '#f2d34a', .3, .3, .042, { q: .002, r: [0, 0, .05] }); bake(K, g, DL); }

      this.tool = { bake, box, face, paint, base, pane, lampAt, frame, leaf, hall };   // v474: 모리아 아파트 안쪽도 같은 재료로 지음
      for (let f = 0; f < TOPF; f++) { const F = { g: new THREE.Group(), up: new THREE.Group(), top: new THREE.Group() }; F.g.position.y = f * H; F.g.add(F.up, F.top); root.add(F.g); this.fl.push(F);
        // 층계참
        const K = new Kit(); box(K, W * 2, .18, -Z1, STONE, 0, -.09, Z1 / 2, 't'); if (f) box(K, W * 2, .02, .05, '#c8a24a', 0, .002, Z1 + .03);
        for (const s of [-1, 1]) { const w = (a, b) => s < 0 ? [a, b] : [b, a], P = w([-W, 0], [-W, Z1]).map(q => [s < 0 ? q[0] : W, q[1]]); paint(K, s < 0 ? P[0] : P[0], s < 0 ? P[1] : P[1], 0, 0, H - .18); const R = s < 0 ? [[-W, Z1], [-C, Z1]] : [[C, Z1], [W, Z1]]; paint(K, ...R, 0, 0, H - .18); base(K, [s * (W - .012), 0], [s * (W - .012), Z1]); base(K, [s * C, Z1 + .012], [s * W, Z1 + .012]); }
        paint(K, [W, 0], [-W, 0], 0, 0, H - .18); lampAt(K, F.g, 0, H - .2, DZ, 1); plant(K, f % 2 ? 2.35 : -2.35, -.35, 1.25, ['#c9714a', '#4a5560', '#e4ddcf', '#8a9a7a'][f], f % 2);
        if (f) { K.rb(1.36, 1.0, .06, '#e6e4dc', 0, 1.65, -.02, { q: .01 }); K.rb(.03, .9, .07, '#e6e4dc', 0, 1.65, -.03, { q: .008 }); for (const x of [-.32, .32]) pane(F.g, .58, .88, x, 1.65, -.056, PI); K.rb(.42, .56, .12, '#c9ccc8', -1.5, 1.55, -.06, { q: .015 }).rb(.32, .2, .02, '#39434a', -1.5, 1.66, -.125, { q: .006 }); if (f === 1) K.rb(.3, .24, .3, '#d8c49a', 2.3, .14, -.4, { q: .02 }).rb(.26, .2, .26, '#c9ae7c', 2.3, .36, -.42, { q: .02 }); }
        else { box(K, C * 2, .1, Z1 - Z3, STONE, 0, -.051, (Z1 + Z3) / 2, 't'); for (const s of [-1, 1]) face(K, s > 0 ? [C + .006, Z3] : [-C - .006, Z1], s > 0 ? [C + .006, Z1] : [-C - .006, Z3], 0, 0, 0, H, BAND); face(K, [-C, Z3 - .006], [C, Z3 - .006], 0, 0, 0, H / 2, BAND); face(K, [0, Z1 - .02], [-C, Z1 - .02], 0, 0, 0, H - .18, CREAM); // 1층: 유리 현관문 · 우편함 · 소화기 · 게시판
          for (const x of [-.95, 0, .95]) K.rb(.08, 2.35, .1, '#39424a', x, 1.17, -.05, { q: .012 }); K.rb(2.0, .09, .1, '#39424a', 0, 2.36, -.05, { q: .012 }).rb(1.9, .07, .08, '#39424a', 0, .05, -.05, { q: .01 }); for (const x of [-.475, .475]) pane(F.g, .87, 2.24, x, 1.2, -.03, PI); for (const x of [-.12, .12]) K.cyl(.014, .014, .7, '#e6eaed', x, 1.1, -.12); K.rb(1.7, .02, .75, '#4c5a50', 0, .011, -.55, { q: .006 });
          paint(K, [-C, Z1], [0, Z1], 0, 0, H - .18); for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) { const x = -1.16 + c * .46, y = 1.72 - r * .25; K.rb(.44, .23, .1, '#c3c8c9', x, y, Z1 + .05, { q: .01 }).rb(.38, .035, .012, '#262d33', x, y + .06, Z1 + .104, { q: .004 }).cyl(.012, .012, .01, '#8d9498', x, y - .05, Z1 + .105, { r: [PI / 2, 0, 0] }); if ((r + c) % 3 === 0) K.rb(.2, .06, .02, '#fbf6ea', x, y + .1, Z1 + .11, { q: .002, r: [.5, 0, .05] }); }
          K.cyl(.07, .07, .4, '#c9302c', 2.45, .24, -2.6).cyl(.03, .05, .06, '#22282d', 2.45, .47, -2.6).rb(1.0, .7, .03, '#5d4634', 1.62, 1.62, -.02, { q: .01 }).rb(.92, .62, .034, '#c7a271', 1.62, 1.62, -.022, { q: .006 }); for (const [x, y, w, h, c] of [[1.35, 1.7, .22, .3, '#fff'], [1.64, 1.66, .24, .32, '#fff6c8'], [1.9, 1.72, .18, .24, '#dbeef7'], [1.9, 1.45, .2, .16, '#fff']]) K.box(w, h, .004, c, x, y, -.042); }
        for (const s of [0, 1]) { const x = s ? W : -W, d = new THREE.Group(), lf = leaf[(f * 2 + s) % 4].clone(), ho = new THREE.Mesh(new THREE.PlaneGeometry(.98, 2.08), hall); d.position.set(x, 0, DZ); d.rotation.y = s ? -PI / 2 : PI / 2; ho.position.set(0, 1.06, .006); lf.position.set(-.485, 1.06, .045); d.add(frame.clone(), ho, lf); const i = f * 2 + s; card(lf, .26, .13, .485, .72, .046, 0, i / 8, .75, (i + 1) / 8, 1); F.g.add(d); this.units.push({ g: d, leaf: lf, a: 0, k: 0, f, s, inn: 1 }); }
        bake(K, F.g, LL); card(F.g, .62, .62, 2.17, 1.8, Z1 + .02, 0, f / 4, 0, (f + 1) / 4, .75);
        // 위층으로 가는 계단
        const U = new Kit(), M = H / 2; for (let i = 0; i < 8; i++) for (const s of [0, 1]) { const y = (i + 1) * RISE + (s ? M : 0), z = s ? Z2 + (i + .5) * RUN : Z1 - (i + .5) * RUN, x = s ? -C / 2 - .02 : C / 2 + .02, n = s ? 1 : -1; if (s && i === 7) continue; box(U, C - .05, RISE + .02, RUN + .02, STONE, x, y - (RISE + .02) / 2, z, 't'); box(U, C - .05, .012, .035, '#b8954a', x, y + .001, z - n * (RUN / 2 - .02)); }
        const SL = Math.hypot(2.4, M), sa = Math.atan2(M, 2.4); for (const s of [0, 1]) box(U, C - .05, .1, SL, '#e4dfd2', s ? -C / 2 - .02 : C / 2 + .02, M / 2 - .26 + (s ? M : 0), (Z1 + Z2) / 2, 'w', { r: [s ? -sa : sa, 0, 0] });
        box(U, C * 2, .16, Z2 - Z3, STONE, 0, M - .08, (Z2 + Z3) / 2, 't');
        paint(U, [C, Z2], [C, Z1], M, 0, H); paint(U, [-C, Z1], [-C, Z2], H, M, H); { const h = M; for (const [a, b] of [[[C, Z3], [C, Z2]], [[-C, Z2], [-C, Z3]], [[-C, Z3], [C, Z3]]]) paint(U, a, b, h, h, H); }
        U.rb(1.5, 1.05, .05, '#e6e4dc', 0, M + 1.75, Z3 + .02, { q: .01 }); U.rb(.03, .95, .06, '#e6e4dc', 0, M + 1.75, Z3 + .03, { q: .008 }); for (const x of [-.36, .36]) pane(F.up, .66, .92, x, M + 1.75, Z3 + .048, 0); lampAt(U, F.up, 0, M + 2.5, Z3 + .05, 0);
        rail(U, .07, Z1, 0 + RISE * .5, Z2, M + RISE * .5); rail(U, -.07, Z2, M + RISE * .5, Z1, H + RISE * .5); U.rb(.07, 1.05, .07, WOOD, 0, .52 + (f ? 0 : 0), Z1 + .02, { q: .015 }).rb(.2, 1.1, .06, WOOD, 0, M + .55, Z2 - .02, { q: .015 }); bake(U, F.up, LS);
        // 맨 위층: 천장 · 난간
        const N = new Kit(); box(N, W * 2 + .2, .12, -Z3 + .2, '#efebe0', 0, H - .12, Z3 / 2, 'w'); for (const s of [-1, 1]) face(N, s > 0 ? [C + .008, Z3] : [-C - .008, Z1], s > 0 ? [C + .008, Z1] : [-C - .008, Z3], 0, 0, -.1, H - .16, CREAM); face(N, [-C, Z3 - .008], [C, Z3 - .008], 0, 0, -.1, H - .16, CREAM); N.rb(C, .05, .055, WOOD, C / 2, .97, Z1 + .02, { q: .02 }).box(C, .02, .02, IRON, C / 2, .16, Z1 + .02); for (let i = 1; i < 12; i++) N.box(.014, .8, .014, IRON, i * C / 12, .56, Z1 + .02); lampAt(N, F.top, 0, H - .2, -4.6, 1); bake(N, F.top, [[0, H / 2 - H + 1.95, Z3 + .35, 1.15], [0, H - .32 - H, DZ, .75], [0, H - .32, DZ, .6], [0, H / 2 + 1.95, Z3 + .35, .3]]); }
      // 안내선 · 그림자
      this.shM = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: D.canvasTex(64, 64, c => { const q = c.createRadialGradient(32, 32, 2, 32, 32, 31); q.addColorStop(0, 'rgba(20,16,12,.5)'); q.addColorStop(1, 'rgba(20,16,12,0)'); c.fillStyle = q; c.fillRect(0, 0, 64, 64); }) });
      this.sh = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), this.shM); m.userData.noAO = true; root.add(m); return m; });
      this.rib = new THREE.Mesh(new THREE.BufferGeometry()); this.rib.frustumCulled = false; this.rib.userData.noAO = true; this.rib.renderOrder = 3; root.add(this.rib);
    },

    /* ---------- 자리 ---------- */
    toW(x, z) { const t = this.to; return [t.wx + x * t.nz + z * t.nx, t.wz - x * t.nx + z * t.nz]; },
    toL(x, z) { const t = this.to, dx = x - t.wx, dz = z - t.wz; return [dx * t.nz - dz * t.nx, dx * t.nx + dz * t.nz]; },
    /* 주문한 집으로 계단실을 옮겨 놓음 */
    place(o) { const t = this.to = o.to, n = this.n = t.v; this.o = o; this.Y = t.y - DEEP; this.root.position.set(t.wx, this.Y, t.wz); this.root.rotation.y = Math.atan2(t.nx, t.nz); this.fl.forEach((F, i) => { F.g.visible = i < n; F.up.visible = i < n - 1; F.top.visible = i === n - 1; });
      const u = this.unit = this.units[(o.fl - 1) * 2 + o.sd], s = o.sd ? 1 : -1, [wx, wz] = this.toW(s * W, DZ), nx = -s * t.nz, nz = s * t.nx; for (const q of this.units) { q.a = q.k = 0; q.leaf.rotation.y = 0; }
      o.D = { n: t.n, ad: `${t.n} ${o.ho}호`, wx, wz, nx, nz, x: wx + nx * 1.3, z: wz + nz * 1.3, y: this.Y + (o.fl - 1) * H, inn: 1 }; u.g.updateWorldMatrix(true, false); this.line(o); return o.D; },
    line(o) { this.rib.material = J.phone.rib.material; const P = [[0, .04, -.7]], e = .85; for (let f = 0; f < o.fl - 1; f++) { const y = f * H; P.push([e, y + .04, -2.45], [e, y + .06, Z1 + .05], [e, y + RISE + .03, Z1 - .1], [e, y + H / 2 + .03, Z2 + .2], [e, y + H / 2 + .03, -6], [-e, y + H / 2 + .03, -6], [-e, y + H / 2 + .05, Z2 - .05], [-e, y + H / 2 + RISE + .03, Z2 + .1], [-e, y + H + .03, Z1 - .2], [-e, y + H + .04, -2.45]); } P.push([o.sd ? 1.5 : -1.5, (o.fl - 1) * H + .04, DZ]);
      const p = [], uv = [], c = [], ix = []; let d = 0; P.forEach((q, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], x = b[0] - a[0], z = b[2] - a[2], l = Math.hypot(x, z) || 1, w = .24; if (i) d += Math.hypot(q[0] - a[0], q[1] - a[1], q[2] - a[2]); p.push(q[0] + z / l * w, q[1], q[2] - x / l * w, q[0] - z / l * w, q[1], q[2] + x / l * w); uv.push(0, d / 1.3, 1, d / 1.3); const al = i && i < P.length - 1 ? 1 : .2; c.push(1, 1, 1, al, 1, 1, 1, al); if (i) { const k = i * 2; ix.push(k - 2, k - 1, k, k - 1, k + 1, k); } });
      const g = this.rib.geometry; g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 4)); g.setIndex(ix); },

    /* ---------- 걷기: 이 안에서만 쓰는 바닥과 벽 ---------- */
    floor(x, z, y) { const top = (this.n - 1) * H; let h = 0; const t = v => { if (v <= y + .5 && v > h) h = v; }; if (z > Z1) { for (let f = 1; f < this.n; f++) t(f * H); return h; }
      for (let f = 0; f < this.n - 1; f++) { const b = f * H; if (z < Z2) t(b + H / 2); else if (x > 0) t(b + RISE * Math.min(8, Math.floor((Z1 - z) / RUN) + 1)); else t(b + H / 2 + RISE * Math.min(8, Math.floor((z - Z2) / RUN) + 1)); } return Math.min(h, top); },
    gy(x, z, y) { const [a, b] = this.toL(x, z); return this.Y + this.floor(a, b, (y ?? app.player.pos.y + .3) - this.Y); },
    walls: [[-9, 9, 0, 3], [-9, 9, -12, Z3], [-9, -W, -12, 3], [W, 9, -12, 3], [-9, -C, -12, Z1], [C, 9, -12, Z1], [-.09, .09, Z2, Z1]],
    push(p, r) { let [x, z] = this.toL(p.x, p.z); const y = p.y - this.Y, L = this.walls.slice(); if (y < .7) L.push([-C, -.05, Z1 - .5, Z1]); if (y > (this.n - 1) * H - .5) L.push([.05, C, Z1 - .5, Z1]);
      for (let k = 0; k < 3; k++) for (const [x1, x2, z1, z2] of L) { const cx = clamp(x, x1, x2), cz = clamp(z, z1, z2), dx = x - cx, dz = z - cz, d = Math.hypot(dx, dz); if (d > r) continue; if (d > 1e-5) { x += dx / d * (r - d); z += dz / d * (r - d); } else { const a = x - x1, b = x2 - x, c = z - z1, e = z2 - z, m = Math.min(a, b, c, e); if (m === a) x = x1 - r; else if (m === b) x = x2 + r; else if (m === c) z = z1 - r; else z = z2 + r; } }
      [p.x, p.z] = this.toW(x, z); },
    init() { const S = this; this.w = { get bld() { return app.bld; }, get ext() { return app.ext; }, inside: () => false, groundAt: (x, z, y) => S.gy(x, z, y), tight418: () => false, resolve: (p, r) => S.push(p, Math.min(r, .32)),
      sweep418(p, x0, z0, r) { const dx = p.x - x0, dz = p.z - z0, n = Math.min(12, Math.ceil(Math.hypot(dx, dz) / .15)); if (n < 2) return; p.x = x0; p.z = z0; for (let i = 0; i < n; i++) { p.x += dx / n; p.z += dz / n; if (i < n - 1) S.push(p, .32); } } }; },

    /* ---------- 들어가기 · 나가기 ---------- */
    fade(f) { if (this.busy) return; this.busy = .28; this.job = f; $('fade').classList.add('on'); app.player.vel.set(0, 0, 0); },
    enter() { const o = J.order; if (!o?.got || this.on) return; this.go(o, () => J.order === o); },
    /* 그 집이 있는 건물 안으로 (배달 · 문고리 심방) */
    go(o, ok) { J.home.parkRide(o.to); J.phone.off(); J.snd('put'); this.fade(() => { if (!ok()) return; this.place(o); const [x, z] = this.toW(0, -1.9), t = this.to, p = app.player; this.set(true); p.pos.set(x, this.Y + .02, z); p.vel.set(0, 0, 0); p.root.rotation.y = Math.atan2(-t.nx, -t.nz); const c = app.camCtl; c.yaw = Math.atan2(t.nx, t.nz) - .35; c.pitch = .16; this.dist = 1.2; J.home.shown(); J.aim(); J.uiT = 0; D.ui.toast(`🏢 ${t.n}에 들어왔어요 · ${o.fl > 1 ? `계단으로 ${o.fl}층 ` : '1층 '}${o.ho}호까지 가 주세요`); }); },
    /* 현관 밖으로. f: 나간 뒤에 할 일 */
    exit(f) { if (!this.on) return f?.(); this.fade(() => { this.leave(); f?.(); }); },
    leave() { if (!this.on) return; const t = this.to, p = app.player; this.set(false); p.pos.set(t.x, J.gy(t.x, t.z), t.z); p.vel.set(0, 0, 0); p.root.rotation.y = Math.atan2(t.nx, t.nz); app.camCtl.yaw = Math.atan2(-t.nx, -t.nz) + 1.75; app.camCtl.pitch = .22; app.camCtl.dist = 2; J.snd('put'); J.aim(); J.uiT = 0; },
    set(on) { this.on = on; this.root.visible = on; app.jbIn = on; document.body.classList.toggle('jbIn', on); app.ext.group.visible = !on; },
    /* 지금 몇 층인지 */
    lv() { return clamp(Math.round((app.player.pos.y - this.Y) / H - .1) + 1, 1, this.n); },
    title() { const o = this.o; return [`${this.lv()}F`, this.to.n, J.vis?.on ? J.vis.sub() : J.order === o ? `${o.ho}호로 가는 중` : '배달을 마쳤어요']; },
    near(o) { const p = app.player.pos, [x, z] = this.toL(p.x, p.z); if (o?.got && !o.at && Math.hypot(p.x - o.D.x, p.z - o.D.z) < 1.35 && Math.abs(p.y - o.D.y) < .9) return { t: 'drop' }; return p.y - this.Y < .8 && Math.hypot(x, z + .3) < 1.05 && this.back ? { t: 'out' } : null; },

    /* ---------- 카메라: 벽과 계단을 뚫지 않게 ---------- */
    solid(x, y, z) { const m = .16; if (z > -m || z < Z3 + m || x > W - m || x < -W + m || y < m || y > this.n * H - .3) return true; if (z < Z1 + m && Math.abs(x) > C - m) return true;
      if (z > Z1) { const q = ((y % H) + H) % H; return q < m && y > .3 || q > H - .34; } if (z < Z1 && x < .05 && y < H - .5 && z > Z1 - .15) return true;
      for (let f = 0; f < this.n - 1; f++) { const b = f * H, u = clamp((Z1 - z) / 2.4, 0, 1), h = z < Z2 ? b + H / 2 : x > 0 ? b + u * H / 2 : b + H - u * H / 2; if (y > h - .38 && y < h + .3) return true; } return false; },
    cam(dt) { const c = app.camCtl, p = app.player.pos, now = performance.now(), v = app.player.vel, hs = Math.hypot(v.x, v.z); if (hs > .8 && now - (c.lastUser || 0) > 900) { const r = app.player.root.rotation.y + PI - c.yaw, d = Math.atan2(Math.sin(r), Math.cos(r)); if (Math.abs(d) < 2.6) c.yaw += d * (1 - Math.exp(-2.6 * dt)); }
      const [x, z] = this.toL(p.x, p.z), y = p.y - this.Y + 1.22, a = c.yaw - this.root.rotation.y, slope = z < Z1 && z > Z2 && hs > .5 ? (v.y >= 0 ? .1 : .1) : 0, t = clamp(c.pitch, -.25, .75) + slope, cp = Math.cos(t), dx = Math.sin(a) * cp, dy = Math.sin(t), dz = Math.cos(a) * cp, want = Math.min(c.want || 3, 3.1); let k = .3; while (k < want && !this.solid(x + dx * k, y + dy * k, z + dz * k)) k += .07; k -= .07; this.dist = k < this.dist ? Math.max(k, this.dist - dt * 14) : this.dist + (k - this.dist) * (1 - Math.exp(-5 * dt)); if (this.dist > k) this.dist = k; const [wx, wz] = this.toW(x + dx * this.dist, z + dz * this.dist), Y = this.Y + y;
      camera.position.set(wx, Y + dy * this.dist, wz); camera.lookAt(p.x, Y, p.z); if (camera.fov !== this.fv && !J.home.cam) this.fv = camera.fov; camera.updateMatrixWorld(); app.player.rig.visible = this.dist > 1.15; },

    /* ---------- 휴대폰: 건물 단면도 ---------- */
    draw(c, w, H0) { const h = H0 - 14, n = this.n, o = J.order, m = this.lv(), X = w / 2 - 36, fh = Math.min(34, (h - 22) / n), y0 = h / 2 + fh * n / 2 + 5; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#dcebf7'; c.fillRect(0, 0, w, H0); if (fh < 15) { const G = o?.got ? o.fl : 1; c.fillStyle = '#5d7186'; c.font = `800 11px ${FONT}`; c.fillText('지금', w * .27, h * .26); c.fillText(o?.got ? '배달할 곳' : '나가는 곳', w * .73, h * .26); c.font = `900 21px ${FONT}`; c.fillStyle = '#ff6a35'; c.fillText(`${m}층`, w * .27, h * .64); c.fillStyle = '#1f78ff'; c.fillText(`${G}층`, w * .73, h * .64); c.fillStyle = '#8aa2b8'; c.fillText('›', w / 2, h * .6); return; } c.fillStyle = '#c4d6c0'; c.fillRect(0, y0, w, H0); c.fillStyle = '#7a4a3c'; c.fillRect(X - 5, y0 - fh * n - 7, 98, 7); c.textAlign = 'center'; c.textBaseline = 'middle';
      for (let f = 0; f < n; f++) { const y = y0 - fh * (f + 1), me = f + 1 === m, tg = o?.got && f + 1 === o.fl; c.fillStyle = tg ? '#2f8bff' : '#fbf6ea'; c.fillRect(X, y, 88, fh); c.strokeStyle = '#b9a98f'; c.lineWidth = 1.5; c.strokeRect(X, y, 88, fh); c.fillStyle = tg ? '#fff' : '#6b5a48'; c.font = `900 ${fh * .44}px ${FONT}`; c.fillText(tg ? `${o.ho}호` : `${f + 1}층`, X + 44, y + fh / 2 + 1); if (me) { c.fillStyle = '#ff6a35'; c.beginPath(); c.arc(X - 17, y + fh / 2, fh * .27, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.stroke(); } } },

    tick(dt) { if (this.busy) { app.player.vel.set(0, 0, 0); if ((this.busy -= dt) <= 0) { this.busy = 0; const f = this.job; this.job = null; $('fade').classList.remove('on'); f?.(); } }
      if (!this.on) return; const p = app.player.pos, [x, z] = this.toL(p.x, p.z); // 다른 곳으로 순간 이동했으면 계단실을 닫음
      if (app.bld.current !== 1 || Math.abs(x) > 6 || z > 3 || z < -10 || p.y > this.Y + 30 || p.y < this.Y - 6) return this.set(false);
      if (D.RIDE.k) D.RIDE.off(true); if (Math.hypot(x, z + .3) > 1.6 || p.y - this.Y > 1) this.back = 1; const n = app.atmo.night; this.sky.color.set('#eef6fa').lerp(V2.set('#26364d'), n); app.atmo.sun.intensity *= .3; app.atmo.hemi.intensity = Math.max(app.atmo.hemi.intensity, .75); app.atmo.fill.intensity = .55 + .35 * n;
      this.rib.visible = !!(J.order?.got || J.vis?.rib()) && !J.home.on && !J.hid; J.phone.tex.offset.y = (J.phone.tex.offset.y - dt * .9) % 1;
      for (const [i, q] of [p, (J.vis?.cust || J.home.cust)?.m.visible && (J.vis?.cust || J.home.cust).m.position].entries()) { const s = this.sh[i]; s.visible = !!q; if (q) { const [a, b] = this.toL(q.x, q.z); s.position.set(a, this.floor(a, b, q.y - this.Y + .2) + .012, b); s.scale.setScalar(.85); } }
      for (const u of this.units) if (Math.abs(u.k - u.a) > .002) { u.a += (u.k - u.a) * Math.min(1, dt * 5); u.leaf.rotation.y = -u.a * 1.5; }
      if (!J.home.cam && !J.vis?.cam) this.cam(dt); }
  };
  const V2 = new THREE.Color(); T.init(); return T;
}
