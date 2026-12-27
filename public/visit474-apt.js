// v474: 모리아 아파트 — 인헌길 빈터에 새로 지은 9층 아파트. 1층 현관으로 들어가 엘리베이터를 타고 층마다 두 집(01호 · 02호)에 갈 수 있어요.
// 안쪽은 1층 로비와 한 층짜리 복도만 만들어 두고, 엘리베이터 문이 닫힌 동안 층을 바꿔 끼웁니다. 안에 있는 동안 바깥 동네는 그리지 않아요.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Kit } from './market438.js?v=466';
import { plant } from './job450-art.js?v=466';

const PI = Math.PI, FONT = '"Noto Sans KR","Malgun Gothic",sans-serif';
export const TOP = 9;   // 9층까지
export const APT = { n: '모리아 아파트', ad: '인헌길 40', wx: 97.7, wz: -20, nx: -1, nz: 0, v: TOP, i: -1, k: 'a', em: '🏢', x: 96.2, z: -20, y: 0 };
/* 안쪽 좌표: 현관문 가운데가 원점, +z가 바깥, 바닥 0. 복도 z -4.6~0, 엘리베이터 칸 z -6.6~-4.75 */
const DEEP = 60, W = 2.9, ZB = -4.6, ZC = -4.75, ZE = -6.6, CX = 1.0, DX = .56, H = 2.7, DZ = -2.0;

export function createApt474(D, J) {
  const { app, ui, clamp = J.clamp } = D, $ = D.$, C2 = new THREE.Color(), glow = (m, d, n) => { D.nightGlow(m, d, n).emissiveIntensity = d + (n - d) * app.atmo.night; return m; };   // 지은 때의 밝기에 바로 맞춤
  const A = {
    on: false, f: 1, Y: 0, to: APT, units: [], el: { d: 0, k: 0, go: 0, t: 0, f0: 1 }, dist: 1.2, n: 1,

    /* ================= 바깥 모습 ================= */
    outside() {
      const G = this.ext = new THREE.Group(); G.name = 'apt474'; const y0 = APT.y = J.gy(APT.x, APT.z); G.position.set(APT.wx, y0, APT.wz); G.rotation.y = Math.atan2(APT.nx, APT.nz); app.ext.group.add(G);
      const K = new Kit(), IV = '#f3eee2', IV2 = '#e2dbcb', GR = '#86a893', GD = '#5f8570', BR = '#a9775c', BD = '#8d5f47', IRON = '#3b444b', ST = '#c9c5bb', X = 5.7, B = -12.6, F = 2.85, top = .25 + F * TOP, S = { k: 's' };
      const wins = [], WU = [];   // 창문은 그림 한 장으로 모아 그림: [가로, 세로, x, y, z, 돌림, 칸]
      const win = (w, h, x, y, z, ry, c) => wins.push([w, h, x, y, z, ry, c]);
      // 몸통 · 1층 벽돌 · 가운데 계단탑
      K.box(X * 2, 2.6, -B - .7, '#8f8b82', 0, -1.2, (B - .7) / 2); K.box(X * 2, F, -B - .9, BR, 0, .1 + F / 2, (B - .9) / 2); for (let i = 1; i < 9; i++) K.box(X * 2 + .02, .02, -B - .88, BD, 0, .1 + i * F / 9, (B - .9) / 2);
      K.box(X * 2, top - F, -B - .9, IV, 0, F + (top - F) / 2, (B - .9) / 2); K.box(X * 2 + .16, .16, -B - .74, IV2, 0, F + .12, (B - .9) / 2);
      K.box(3.1, top + 1.5, 1.9, IV, 0, (top + 1.5) / 2, -.97); for (const s of [-1, 1]) K.box(.34, top + 1.9, 2.02, GR, s * 1.55, (top + 1.9) / 2, -.97); K.box(3.5, .22, 2.2, GD, 0, top + 1.6, -.97);
      // 옆벽의 초록 띠
      for (const s of [-1, 1]) for (const [z, w, c] of [[-2.2, .9, GR], [-3.0, .3, GD]]) K.box(.05, top - F - .3, w, c, s * (X + .012), F + (top - F) / 2 + .1, z);
      // 층마다: 앞 베란다 두 칸 · 계단탑 창 · 옆 창 · 뒤 창
      for (let f = 1; f < TOP; f++) { const y = .1 + F * f; if (f > 1) K.box(X * 2 + .06, .07, -B - .86, IV2, 0, y, (B - .9) / 2);
        win(1.7, 1.35, 0, y + 1.45, .004, 0, 8 + (f * 5) % 4); K.box(1.9, .09, .14, IV2, 0, y + .7, .05).box(1.86, .06, .1, IV2, 0, y + 2.17, .04).box(.06, 1.36, .06, '#eef0ee', 0, y + 1.45, .02);
        for (const s of [-1, 1]) { const x = s * 3.72; win(3.5, 2.05, x, y + 1.36, -.888, 0, (f * 3 + (s > 0 ? 1 : 0)) % 8); K.box(3.9, .14, .92, IV2, x, y + .05, -.44).box(3.9, .14, .92, IV2, x, y + F - .12, -.44); for (const q of [-1.93, 1.93]) K.box(.1, F - .14, .9, IV, x + q, y + F / 2, -.45);
          K.box(3.76, .05, .06, '#dfe4e2', x, y + 1.12, -.03, S).box(3.76, .8, .02, '#bcd3d2', x, y + .68, -.03, { k: 'g' }); for (let i = 0; i < 5; i++) K.box(.035, 1.0, .05, '#dfe4e2', x - 1.86 + i * .93, y + .6, -.03, S);
          if ((f + (s > 0 ? 1 : 0)) % 2) K.rb(.78, .56, .3, '#e9ecec', x + s * 1.35, y + .42, -.62, { q: .03 }).cyl(.2, .2, .02, '#4a5359', x + s * 1.35 - .1, y + .42, -.46, { r: [PI / 2, 0, 0] }, 20); else plant(K, x + s * 1.4, -.55, .62, ['#c9714a', '#e4ddcf', '#4a5560'][f % 3], f % 2);   // 실외기 · 화분
          if ((f * 2 + (s > 0 ? 1 : 0)) % 5 === 0) for (let i = 0; i < 4; i++) K.box(.34, .5, .02, ['#f7f4ee', '#d9584a', '#5f86b8', '#f0c75a'][i], x - 1.2 + i * .42, y + 1.62, -.3).cyl(.008, .008, 1.9, '#d6dadc', x - .55, y + 1.9, -.3, { r: [0, 0, PI / 2], ...S });   // 널어 둔 빨래
          for (const z of [-5.6, -9.4]) { win(1.3, 1.25, s * (X + .03), y + 1.45, z, s * PI / 2, (f * 7 + (z < -8 ? 3 : 0) + (s > 0 ? 2 : 0)) % 8); K.box(.12, .08, 1.5, IV2, s * (X + .04), y + .78, z); }
          for (const x2 of [1.6, 4.1]) win(1.5, 1.3, s * x2, y + 1.45, B - .012, PI, (f * 5 + x2 * 2 | 0) % 8); } }
      // 뼈대 아래 1층: 필로티 기둥 느낌의 벽과 창
      for (const s of [-1, 1]) { win(2.4, 1.2, s * 3.75, 1.55, -.888, 0, 8 + (s > 0 ? 1 : 0)); K.box(2.6, .1, .2, IV2, s * 3.75, .88, -.84); for (const q of [1.98, 5.58]) K.box(.26, F, .26, IV, s * q, .1 + F / 2, -.13); }
      // 옥상: 난간 · 물탱크 · 기계실 · 안테나 · 붉은 등
      for (const [w, d, x, z] of [[X * 2 + .1, .2, 0, B + .08], [X * 2 + .1, .2, 0, -.98], [.2, -B - .9, -X + .05, (B - .9) / 2], [.2, -B - .9, X - .05, (B - .9) / 2]]) K.box(w, .85, d, IV, x, top + .36, z).box(w + .06, .08, d + .06, GD, x, top + .82, z);
      K.box(4.2, 2.2, 3.4, IV2, 0, top + 1.1, -4).box(4.4, .16, 3.6, GD, 0, top + 2.26, -4).box(.9, 1.7, .06, '#5f6b70', 1, top + .85, -2.28).cyl(1.15, 1.15, 1.7, '#d8dedd', -3.4, top + 1.05, -9, S, 28).cyl(1.2, 1.2, .1, '#aeb8b8', -3.4, top + 1.95, -9, S, 28).cyl(.03, .04, 3, '#c5cccd', 3.6, top + 1.6, -9.6, S).cyl(.02, .02, 1.1, '#c5cccd', 3.6, top + 2.7, -9.6, { r: [0, 0, PI / 2], ...S });
      // 현관: 돌바닥 · 계단 · 큰 차양 · 유리문
      K.rb(3.9, .5, 1.9, ST, 0, -.17, .75, { q: .03 }).rb(4.1, .3, .5, '#b7b2a7', 0, -.2, 1.85, { q: .03 }); for (const s of [-1, 1]) K.rb(.3, 2.5, .3, GD, s * 1.75, 1.3, 1.35, { q: .04 }).rb(.36, .1, .36, ST, s * 1.75, .12, 1.35, { q: .02 });
      K.rb(4.1, .3, 2.0, GD, 0, 2.72, .72, { q: .04 }).rb(3.9, .04, 1.8, '#fff3d6', 0, 2.56, .72, { k: 'g', q: .01 }); K.box(2.3, 2.42, .06, IRON, 0, 1.31, .005); for (const x of [-1.08, 0, 1.08]) K.rb(.1, 2.42, .12, IRON, x, 1.31, .06, { q: .012 }); K.rb(2.26, .1, .12, IRON, 0, 2.5, .06, { q: .012 }); for (const x of [-.12, .12]) K.cyl(.016, .016, .8, '#e6eaed', x, 1.2, .15, S);
      K.rb(.26, .4, .06, '#2b3138', 1.36, 1.35, .02, { q: .02 }).rb(.2, .13, .02, '#8fd3ea', 1.36, 1.44, .055, { q: .006, k: 'g' }); for (let i = 0; i < 9; i++) K.cyl(.017, .017, .012, '#dfe4e8', 1.3 + i % 3 * .06, 1.33 - (i / 3 | 0) * .055, .055, { r: [PI / 2, 0, 0], ...S }, 10);
      // 앞마당: 화단 · 벤치 · 자전거 거치대 · 나무 · 이름돌
      for (const s of [-1, 1]) { K.rb(2.9, .5, .95, '#b7b2a7', s * 4.05, -.04, .75, { q: .04 }).rb(2.74, .1, .8, '#5b4634', s * 4.05, .2, .75, { q: .02 }); for (let i = 0; i < 6; i++) K.add(new THREE.IcosahedronGeometry(.27, 1), i % 2 ? '#3f7d45' : '#4f9352', s * 4.05 - 1.1 + i * .44, .38, .74 + (i % 2 ? .1 : -.08), { s: [1, .85, 1] }); for (let i = 0; i < 9; i++) K.add(new THREE.SphereGeometry(.045, 8, 6), ['#e8575b', '#f6c945', '#f3f0ea'][i % 3], s * 4.05 - 1.2 + i * .3, .62 + i % 2 * .04, .9 + i % 3 * .05); }
      K.rb(1.5, 1.05, .3, '#efeae0', -4.05, .52, 1.62, { q: .06 }).rb(1.7, .22, .5, '#a9a49a', -4.05, 0, 1.62, { q: .04 });
      for (const [x, z, h] of [[5.4, 1.75, 3.6], [-6.4, .5, 3.9]]) { K.cyl(.09, .13, h * .55, '#6d4f38', x, h * .27 - .1, z); for (const [a, b, c, r] of [[0, .72, 0, .95], [.45, .6, .2, .62], [-.42, .62, -.2, .66], [.05, .92, -.1, .66]]) K.add(new THREE.IcosahedronGeometry(r, 2), ['#4c8a4e', '#5b9a58', '#437c48'][(a * 9 + 9 | 0) % 3], x + a, h * b, z + c, { s: [1, .88, 1] }); }
      K.bake(G);
      // 창문 그림: 0~7 집 창(앞 셋은 밤에 불 켜짐) · 8~11 계단 창
      const cell = (c, i, night) => { const x = i % 4 * 256, y = (i / 4 | 0) * 170, on = [0, 2, 3, 5, 6, 8, 9, 11].includes(i), q = c.createLinearGradient(0, y, 0, y + 170); if (night) { q.addColorStop(0, on ? '#ffdf9c' : '#0c1218'); q.addColorStop(1, on ? '#e6a860' : '#0a0f14'); } else { q.addColorStop(0, ['#8fb4cc', '#7fa6c0', '#9cbccd', '#88aec4'][i % 4]); q.addColorStop(.6, '#5f8199'); q.addColorStop(1, '#4a6679'); } c.fillStyle = q; c.fillRect(x, y, 256, 170);
        const cu = ['#f3ead8', '#d9e4dc', '#f0d9cc', '#dfe3ee'][i % 4]; if (i < 8 && !(night && !on)) { c.fillStyle = cu; c.globalAlpha = night ? .8 : .85; const w = [46, 90, 30, 60][i % 4]; c.fillRect(x, y, w, 170); c.fillRect(x + 256 - w * .7, y, w * .7, 170); c.globalAlpha = .18; c.fillStyle = '#5a4a38'; for (let k = 0; k < w; k += 9) c.fillRect(x + k, y, 3, 170); c.globalAlpha = 1; if (on && night) { c.fillStyle = 'rgba(90,50,20,.45)'; c.fillRect(x + 118, y + 96, 60, 74); c.beginPath(); c.arc(x + 100, y + 92, 14, 0, 7); c.fill(); c.fillRect(x + 84, y + 106, 32, 64); } }
        if (!night) { c.fillStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.moveTo(x + 110, y); c.lineTo(x + 165, y); c.lineTo(x + 85, y + 170); c.lineTo(x + 30, y + 170); c.fill(); } c.fillStyle = night ? '#2c2f30' : '#f2f3f0'; c.fillRect(x, y, 256, 8); c.fillRect(x, y + 162, 256, 8); c.fillRect(x, y, 7, 170); c.fillRect(x + 249, y, 7, 170); c.fillRect(x + 124, y, 8, 170); };
      const tx = n => D.canvasTex(1024, 512, c => { for (let i = 0; i < 12; i++) cell(c, i, n); }), P = [], N = [], U = [], v = new THREE.Vector3(), n = new THREE.Vector3(), m4 = new THREE.Matrix4();
      for (const [w, h, x, y, z, ry, i] of wins) { m4.makeRotationY(ry).setPosition(x, y, z); n.set(0, 0, 1).transformDirection(m4); for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { v.set((a - .5) * w, (b - .5) * h, 0).applyMatrix4(m4); P.push(v.x, v.y, v.z); N.push(n.x, n.y, n.z); U.push((i % 4 + a) / 4, 1 - ((i / 4 | 0) * 170 + (1 - b) * 170) / 512); } }
      const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); wg.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); wg.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); const wt = tx(0), wn = tx(1); wt.anisotropy = 4; G.add(new THREE.Mesh(wg, glow(new THREE.MeshStandardMaterial({ map: wt, emissiveMap: wn, emissive: 0xffffff, roughness: .25, metalness: .1 }), .03, .95)));
      // 유리문 안의 로비 · 간판 · 옆벽 큰 이름
      const lob = D.canvasTex(256, 256, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#fff4da'); q.addColorStop(.62, '#ead9b6'); q.addColorStop(.63, '#b9a88c'); q.addColorStop(1, '#8d8170'); c.fillStyle = q; c.fillRect(0, 0, w, h); c.fillStyle = '#c3cbcd'; c.fillRect(88, 62, 80, 112); c.fillStyle = '#8d979b'; c.fillRect(126, 62, 4, 112); c.fillStyle = '#23303b'; c.fillRect(104, 42, 48, 14); c.fillStyle = '#ff7a3c'; c.fillRect(122, 45, 12, 8); c.fillStyle = '#5f8570'; c.beginPath(); c.arc(40, 128, 24, 0, 7); c.fill(); c.fillRect(32, 150, 16, 30); c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.moveTo(20, 0); c.lineTo(90, 0); c.lineTo(20, h); c.lineTo(-50, h); c.fill(); });
      const pl = (t, w, h, x, y, z, ry, d, e, o = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glow(new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, roughness: .5, ...o }), d, e)); m.position.set(x, y, z); m.rotation.y = ry; G.add(m); return m; };
      pl(lob, 2.06, 2.3, 0, 1.27, .045, 0, .25, .95);
      const name = (w, h, f) => D.canvasTex(w, h, f), T = (c, t, x, y, s, col, mw) => { c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.font = `900 ${s}px ${FONT}`; c.fillText(t, x, y, mw); };
      pl(name(1024, 96, c => { c.fillStyle = '#4d7360'; c.fillRect(0, 0, 1024, 96); T(c, '모리아 아파트', 512, 51, 68, '#fff6dc'); }), 3.4, .3, 0, 2.72, 1.725, 0, .15, .8);
      pl(name(512, 320, c => { c.fillStyle = '#efeae0'; c.fillRect(0, 0, 512, 320); T(c, '모리아', 256, 100, 96, '#3f6350'); T(c, '아파트', 256, 208, 96, '#3f6350'); T(c, '101동', 256, 286, 34, '#8a6a4a'); }), 1.36, .85, -4.05, .58, 1.775, 0, .05, .45);
      const big = name(256, 1024, c => { c.clearRect(0, 0, 256, 1024); [...'모리아'].forEach((q, i) => T(c, q, 128, 130 + i * 190, 178, '#4d7360')); [...'101'].forEach((q, i) => T(c, q, 66 + i * 62, 760, 110, '#a9775c')); c.strokeStyle = '#4d7360'; c.lineWidth = 14; c.beginPath(); c.moveTo(128, 850); c.lineTo(128, 990); c.moveTo(84, 896); c.lineTo(172, 896); c.stroke(); });
      for (const s of [-1, 1]) pl(big, 2.3, 9.2, s * (X + .05), top - 7.2, -7.5, s * PI / 2, .03, .3, { transparent: true });
      // 붉은 항공등
      const red = new THREE.Mesh(new THREE.SphereGeometry(.09, 12, 8), new THREE.MeshBasicMaterial({ color: '#ff4030' })); red.position.set(0, top + 1.85, -.97); G.add(red);
      // 걸을 때 막는 벽 · 카메라가 비켜 갈 상자
      const bx = (x1, x2, z1, z2, y = top) => { const a = this.wAt(x1, z1), b = this.wAt(x2, z2), c = { x1: Math.min(a[0], b[0]), x2: Math.max(a[0], b[0]), z1: Math.min(a[1], b[1]), z2: Math.max(a[1], b[1]) }; app.ext.colliders.push(c); if (y > 3) app.ext.camBoxes.push(new THREE.Box3(new THREE.Vector3(c.x1, y0 - 2, c.z1), new THREE.Vector3(c.x2, y0 + y, c.z2))); };
      bx(-X, X, B, -.85); bx(-1.72, 1.72, -.9, 0); for (const s of [-1, 1]) { bx(s * 5.5, s * 2.6, .28, 1.22, 1); bx(s * 1.93, s * 1.57, 1.17, 1.53, 1); } bx(-4.9, -3.2, 1.4, 1.87, 1); bx(5.25, 5.55, 1.6, 1.9, 1); bx(-6.55, -6.25, .35, .65, 1);
    },
    wAt(x, z) { const t = APT; return [t.wx + x * t.nz + z * t.nx, t.wz - x * t.nx + z * t.nz]; },

    /* ================= 안쪽 ================= */
    build(G) {
      this.outside(); const root = this.root = new THREE.Group(); root.name = 'aptIn474'; root.visible = false; G.add(root);
      const { bake, box, face, paint, base, pane, lampAt, frame, leaf, hall } = J.home.st.tool, IV = '#ece6d8', STONE = '#d2cbbd', IRON = '#30363c', STEEL = '#c3cacd', STD = '#9aa4a8';
      const L1 = [[0, H - .3, -1.2, 1.15], [0, H - .3, -3.4, 1.0]], LC = [[0, 2.2, (ZC + ZE) / 2, 1.0]];
      const shell = this.shell = new THREE.Group(), lobby = this.lobby = new THREE.Group(), floor = this.floorG = new THREE.Group(), cab = this.cab = new THREE.Group(); root.add(shell, lobby, floor, cab);
      // 어느 층에나 있는 바닥 · 벽 · 천장 · 엘리베이터 문틀
      { const K = new Kit(); box(K, W * 2, .16, -ZB, STONE, 0, -.08, ZB / 2, 't'); box(K, .5, .01, -ZB - .5, '#b9a78c', -W + .3, .004, ZB / 2, 't'); box(K, .5, .01, -ZB - .5, '#b9a78c', W - .3, .004, ZB / 2, 't'); box(K, W * 2 + .2, .12, -ZB + .2, '#f1ede2', 0, H + .06, ZB / 2, 'w');
        paint(K, [-W, 0], [-W, ZB], 0, 0, H); paint(K, [W, ZB], [W, 0], 0, 0, H); paint(K, [W, 0], [-W, 0], 0, 0, H); for (const [a, b] of [[-W, -.78], [.78, W]]) { paint(K, [a, ZB], [b, ZB], 0, 0, H); base(K, [a, ZB + .012], [b, ZB + .012]); } face(K, [-.78, ZB], [.78, ZB], 0, 0, 2.34, H, IV); for (const s of [-1, 1]) base(K, [s * (W - .012), 0], [s * (W - .012), ZB]);
        for (const s of [-1, 1]) K.rb(.22, 2.3, .16, STD, s * .67, 1.15, ZB + .02, { q: .012 }); K.rb(1.56, .2, .16, STD, 0, 2.32, ZB + .02, { q: .012 }).rb(1.14, .02, .3, '#8d8a83', 0, .006, ZB - .02, { q: .004 }); K.rb(.13, .26, .03, '#e6eaeb', 1.02, 1.2, ZB + .02, { q: .012 }); for (const y of [1.25, 1.15]) K.cyl(.026, .026, .02, '#ffb63a', 1.02, y, ZB + .042, { r: [PI / 2, 0, 0] });
        for (const z of [-1.2, -3.4]) lampAt(K, shell, 0, H - .02, z, 1); bake(K, shell, L1); }
      // 엘리베이터 칸 · 문 두 짝
      { const K = new Kit(), cz = (ZC + ZE) / 2, d = ZC - ZE; box(K, CX * 2, .1, d + .16, '#6f6a62', 0, -.05, cz + .08, 't'); box(K, CX * 2, .06, d, '#eef0ee', 0, 2.42, cz); face(K, [-CX, ZC], [-CX, ZE], 0, 0, 0, 2.4, STEEL, 'm'); face(K, [CX, ZE], [CX, ZC], 0, 0, 0, 2.4, STEEL, 'm'); face(K, [-CX, ZE], [CX, ZE], 0, 0, 0, 2.4, STEEL, 'm');
        for (const s of [-1, 1]) { K.rb(.44, 2.4, .05, STD, s * .79, 1.2, ZC - .03, { q: .008 }); K.box(.01, 2.3, .012, STD, s * (CX - .006), 1.2, cz + .3).box(.01, 2.3, .012, STD, s * (CX - .006), 1.2, cz - .3).cyl(.02, .02, d - .3, '#e8edef', s * (CX - .07), .95, cz, { r: [PI / 2, 0, 0] }); } K.cyl(.02, .02, CX * 1.7, '#e8edef', 0, .95, ZE + .07, { r: [0, 0, PI / 2] }).rb(CX * 2, .3, .03, '#8b9599', 0, .15, ZE + .015, { q: .005 });
        K.rb(.03, .8, .26, '#dfe4e6', CX - .02, 1.28, ZC - .42, { q: .006 }); for (let i = 0; i < 10; i++) K.cyl(.027, .027, .014, i < 9 ? '#fff6dc' : '#ff9d57', CX - .04, 1.55 - (i >> 1) * .12, ZC - .42 + (i % 2 ? .055 : -.055), { r: [0, 0, PI / 2] }, 14); for (const x of [-.45, .45]) K.rb(.5, .03, 1.1, '#fffaf0', x, 2.385, cz, { q: .01 }); bake(K, cab, LC);
        const mir = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.05), new THREE.MeshBasicMaterial({ map: D.canvasTex(128, 96, (c, w, h) => { const q = c.createLinearGradient(0, 0, w, h); q.addColorStop(0, '#e9f1f3'); q.addColorStop(.45, '#c2d0d4'); q.addColorStop(.55, '#eff5f6'); q.addColorStop(1, '#b4c3c8'); c.fillStyle = q; c.fillRect(0, 0, w, h); }) })); mir.position.set(0, 1.62, ZE + .012); cab.add(mir);
        const ps = new THREE.Mesh(new THREE.PlaneGeometry(.5, .7), new THREE.MeshBasicMaterial({ map: D.canvasTex(256, 358, (c, w) => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, w, 358); c.fillStyle = '#4d7360'; c.fillRect(0, 0, w, 74); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.font = `900 34px ${FONT}`; c.fillText('이웃 사랑', w / 2, 40); c.font = '92px sans-serif'; c.fillStyle = '#000'; c.fillText('🕊️', w / 2, 142); c.fillStyle = '#3b2f26'; c.font = `800 25px ${FONT}`; c.fillText('네 이웃을', w / 2, 228); c.fillText('네 자신 같이 사랑하라', w / 2, 264, w - 20); c.fillStyle = '#8a6a4a'; c.font = `700 21px ${FONT}`; c.fillText('마태복음 22:39', w / 2, 314); }) })); ps.position.set(-CX + .012, 1.5, cz + .02); ps.rotation.y = PI / 2; cab.add(ps);
        this.dr = [-1, 1].map(s => { const g = new THREE.Group(), Q = new Kit(); Q.rb(.58, 2.24, .04, STEEL, 0, 1.12, 0, { q: .004 }).box(.012, 2.2, .045, '#e4e9ea', -s * .28, 1.12, 0).box(.4, 2.0, .044, '#b3bcc0', 0, 1.12, 0); bake(Q, g, [[0, H - .3, 1.5, 1.4]]); g.position.set(s * .29, 0, ZB - .07); root.add(g); return g; }); }
      // 엘리베이터 위 층 표시
      { const c = this.indC = document.createElement('canvas'); c.width = 128; c.height = 48; const t = this.indT = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.MeshBasicMaterial({ map: t }); for (const [z, r] of [[ZB + .104, 0], [ZC - .058, PI]]) { const q = new THREE.Mesh(new THREE.PlaneGeometry(.36, .135), m); q.position.set(0, r ? 2.3 : 2.32, z); q.rotation.y = r; root.add(q); } }
      // 1층 로비: 유리문 · 우편함 · 의자 · 게시판 · 이름
      { const K = new Kit(); for (const x of [-1.05, 0, 1.05]) K.rb(.09, 2.42, .1, '#39424a', x, 1.21, -.05, { q: .012 }); K.rb(2.2, .1, .1, '#39424a', 0, 2.44, -.05, { q: .012 }).rb(2.1, .07, .08, '#39424a', 0, .05, -.05, { q: .01 }); for (const x of [-.525, .525]) pane(lobby, .97, 2.3, x, 1.24, -.03, PI); for (const x of [-.13, .13]) K.cyl(.015, .015, .75, '#e6eaed', x, 1.12, -.12); K.rb(1.9, .02, .85, '#4c5a50', 0, .011, -.62, { q: .006 });
        for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const z = -3.55 + c * .42, y = 1.78 - r * .25; K.rb(.1, .23, .4, '#c9b48e', -W + .05, y, z, { q: .01 }).rb(.012, .035, .34, '#3b2f26', -W + .105, y + .06, z, { q: .004 }).cyl(.012, .012, .01, '#e8d29a', -W + .107, y - .05, z, { r: [0, 0, PI / 2] }); if ((r * 3 + c) % 4 === 0) K.rb(.02, .06, .2, '#fffaf0', -W + .11, y + .1, z, { q: .002, r: [0, 0, -.5] }); }
        K.rb(.46, .1, 1.7, '#b98a5a', W - .3, .44, -2.9, { q: .03 }).rb(.09, .5, 1.7, '#b98a5a', W - .08, .72, -2.9, { q: .03 }); for (const z of [-3.6, -2.2]) K.rb(.4, .4, .07, '#5d4634', W - .3, .2, z, { q: .01 }); K.rb(.14, .3, .36, '#d9584a', W - .24, .64, -3.45, { q: .05, r: [0, 0, .25] }).rb(.14, .3, .36, '#f0c75a', W - .24, .64, -2.4, { q: .05, r: [0, 0, .25] });
        plant(K, -2.45, -.45, 1.5, '#e4ddcf', 0); plant(K, 2.45, -.45, 1.35, '#4a5560', 1); K.rb(.04, .86, 1.3, '#6b4f38', W - .02, 1.72, -1.35, { q: .01 }).rb(.03, .76, 1.2, '#c7a271', W - .045, 1.72, -1.35, { q: .006 }); for (const [z, y, w, h, c] of [[-1.72, 1.8, .26, .36, '#fff'], [-1.36, 1.76, .3, .4, '#fff1c4'], [-1.0, 1.82, .24, .3, '#dbeef7'], [-1.0, 1.5, .26, .2, '#fff']]) K.box(.004, h, w, c, W - .064, y, z); bake(K, lobby, L1);
        const t = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .46), new THREE.MeshBasicMaterial({ transparent: true, map: D.canvasTex(512, 157, (c, w, h) => { c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#4d7360'; c.font = `900 64px ${FONT}`; c.fillText('모리아 아파트', w / 2, 52); c.fillStyle = '#8a6a4a'; c.font = `700 30px ${FONT}`; c.fillText('서로 사랑하는 우리 집', w / 2, 118); }) })); t.position.set(-1.85, 2.0, ZB + .02); lobby.add(t); }
      // 집 층: 문 두 짝 · 바깥이 보이는 창 · 세발자전거 · 화분
      { const K = new Kit(); K.rb(2.5, 1.35, .07, '#e6e4dc', 0, 1.62, -.02, { q: .01 }).rb(.04, 1.25, .08, '#e6e4dc', 0, 1.62, -.035, { q: .008 }).rb(2.6, .06, .2, '#d9d4c6', 0, .93, -.1, { q: .01 }); K.rb(.16, .3, .12, '#d8c49a', 2.5, .15, -.35, { q: .015 }); plant(K, -2.45, -.4, 1.2, '#c9714a', 1);
        K.cyl(.07, .07, .4, '#c9302c', 2.62, .24, ZB + .25).cyl(.03, .05, .06, '#22282d', 2.62, .47, ZB + .25).add(new THREE.TorusGeometry(.13, .03, 8, 20), '#2b3036', -2.45, .16, -3.75).add(new THREE.TorusGeometry(.08, .025, 8, 16), '#2b3036', -2.3, .105, -4.2).add(new THREE.TorusGeometry(.08, .025, 8, 16), '#2b3036', -2.6, .105, -4.2).rb(.05, .05, .5, '#e0483a', -2.45, .25, -3.98, { q: .015 }).rb(.18, .06, .16, '#3d5a78', -2.45, .36, -4.12, { q: .02 }).cyl(.015, .015, .3, '#d9dee2', -2.45, .32, -3.76).cyl(.015, .015, .3, '#2b3036', -2.45, .47, -3.76, { r: [0, 0, PI / 2] }); bake(K, floor, L1);
        // 창밖: 관악산과 낙성대 동네 (층이 높을수록 멀리)
        this.viewT = D.canvasTex(1024, 1024, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h * .62); q.addColorStop(0, '#7fb4de'); q.addColorStop(1, '#e6f1f5'); c.fillStyle = q; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,.85)'; for (const [x, y, r] of [[160, 150, 46], [220, 160, 60], [290, 160, 40], [700, 250, 44], [760, 240, 58], [830, 256, 38]]) { c.beginPath(); c.ellipse(x, y, r * 1.5, r * .5, 0, 0, 7); c.fill(); }
          for (const [y, a, col] of [[520, 120, '#8fb0a8'], [580, 70, '#6f977e'], [630, 34, '#557f60']]) { c.fillStyle = col; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 8) c.lineTo(x, y - a * (Math.sin(x / 150 + y) * .5 + Math.sin(x / 61 + y) * .22 + .5)); c.lineTo(w, h); c.fill(); }
          for (let r = 0; r < 3; r++) for (let i = 0, x = -20 - r * 17; x < w; i++) { const bw = 50 + (i * 37 + r * 23) % 48, bh = 60 + (i * 53 + r * 31) % 90, y = 700 + r * 90; c.fillStyle = ['#e2d5c0', '#c98f72', '#d9dcd8', '#b9a48c', '#cdb7a4'][(i + r) % 5]; c.fillRect(x, y - bh, bw, h); c.fillStyle = ['#7f9c8a', '#8c5a48', '#6d7a80'][(i + r) % 3]; c.fillRect(x - 2, y - bh, bw + 4, 8); c.fillStyle = 'rgba(70,92,110,.75)'; for (let a = 0; a < 3; a++) for (let b = 0; b < 5; b++) c.fillRect(x + 8 + a * bw / 3.2, y - bh + 18 + b * 24, 10, 13); x += bw + 5; } });
        this.viewM = new THREE.MeshBasicMaterial({ map: this.viewT }); this.views = [-1, 1].map(s => { const g = new THREE.PlaneGeometry(1.15, 1.2), m = new THREE.Mesh(g, this.viewM); m.position.set(s * .61, 1.62, -.06); m.rotation.y = PI; m.userData.s = s; floor.add(m); return m; });
        for (const s of [0, 1]) { const d = new THREE.Group(), lf = leaf[s ? 2 : 0].clone(), ho = new THREE.Mesh(new THREE.PlaneGeometry(.98, 2.08), hall); d.position.set(s ? W : -W, 0, DZ); d.rotation.y = s ? -PI / 2 : PI / 2; ho.position.set(0, 1.06, .006); lf.position.set(-.485, 1.06, .045); d.add(frame.clone(), ho, lf); floor.add(d); this.units.push({ g: d, leaf: lf, a: 0, k: 0, s, inn: 1 }); }
        // 호수판 · 층 글자 (층마다 다시 씀)
        const c = this.sgC = document.createElement('canvas'); c.width = 512; c.height = 384; const t = this.sgT = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.MeshBasicMaterial({ map: t, transparent: true }), card = (to, w, h, x, y, z, ry, u0, v0, u1, v1) => { const g = new THREE.PlaneGeometry(w, h), a = g.attributes.uv; for (let i = 0; i < 4; i++) a.setXY(i, a.getX(i) ? u1 : u0, a.getY(i) ? v1 : v0); const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.rotation.y = ry; to.add(q); };
        for (const u of this.units) card(u.leaf, .28, .14, .485, .72, .046, 0, u.s / 2, 2 / 3, (u.s + 1) / 2, 1); card(floor, .8, .8, -1.85, 1.85, ZB + .02, 0, 0, 0, .5, 2 / 3); card(floor, .8, .8, 1.98, 1.85, ZB + .02, 0, .5, 0, 1, 2 / 3); }
      const st = J.home.st; this.sh = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), st.shM); m.userData.noAO = true; root.add(m); return m; });
      this.Y = APT.y - DEEP; root.position.set(APT.wx, this.Y, APT.wz); root.rotation.y = Math.atan2(APT.nx, APT.nz); st.init.call(this); this.setF(1);
    },
    toW(x, z) { return this.wAt(x, z); },
    toL(x, z) { return J.home.st.toL.call(this, x, z); },
    ind(f, a = '') { const c = this.indC.getContext('2d'); c.fillStyle = '#141a20'; c.fillRect(0, 0, 128, 48); c.fillStyle = '#ff8a3c'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 34px ${FONT}`; c.fillText(`${a}${f}`, 64, 26); this.indT.needsUpdate = true; },
    /* 층 바꿔 끼우기 */
    setF(f) { this.f = f; this.lobby.visible = f === 1; this.floorG.visible = f > 1; this.ind(f); for (const u of this.units) { u.a = u.k = 0; u.leaf.rotation.y = 0; } if (f < 2) return; const c = this.sgC.getContext('2d'); c.clearRect(0, 0, 512, 384); c.textAlign = 'center'; c.textBaseline = 'middle';
      for (const s of [0, 1]) { const x = s * 256; c.fillStyle = '#23303b'; c.fillRect(x, 0, 256, 128); c.strokeStyle = '#d9bf83'; c.lineWidth = 8; c.strokeRect(x + 9, 9, 238, 110); c.fillStyle = '#f6ecd2'; c.font = `900 78px ${FONT}`; c.fillText(`${f}0${s + 1}`, x + 128, 68); } c.fillStyle = '#4d7360'; c.beginPath(); c.arc(128, 256, 108, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = `900 118px ${FONT}`; c.fillText(`${f}F`, 128, 264); c.fillStyle = '#4d7360'; c.font = `900 40px ${FONT}`; c.fillText(`← ${f}01호`, 384, 220, 230); c.fillText(`${f}02호 →`, 384, 290, 230); this.sgT.needsUpdate = true;
      const v0 = (f - 2) / (TOP - 2) * .32; for (const m of this.views) { const a = m.geometry.attributes.uv; for (let i = 0; i < 4; i++) { const u = m.geometry.attributes.position.getX(i) > 0 ? 1 : 0, y = m.geometry.attributes.position.getY(i) > 0 ? 1 : 0; a.setXY(i, (m.userData.s > 0 ? 0 : .5) + u * .5, v0 + y * .55); } a.needsUpdate = true; } },

    /* 문 앞의 자리 (심방 갈 집) */
    unit(fl, sd) { const s = sd ? 1 : -1, [wx, wz] = this.toW(s * W, DZ), nx = -s * APT.nz, nz = s * APT.nx; return { wx, wz, nx, nz, x: wx + nx * 1.3, z: wz + nz * 1.3, y: this.Y, inn: 1 }; },

    /* ---------- 걷기 ---------- */
    gy() { return this.Y; },
    inCab() { const p = app.player.pos, [, z] = this.toL(p.x, p.z); return z < ZC - .22; },
    push(p, r) { let [x, z] = this.toL(p.x, p.z); const shut = this.el.d < .75, L = [[-9, 9, 0, 3], [-9, 9, -12, ZE], [-9, -W, -12, 3], [W, 9, -12, 3], [-9, -DX, ZC, ZB], [DX, 9, ZC, ZB], [-9, -CX, -12, ZB], [CX, 9, -12, ZB]]; if (shut) L.push([-DX, DX, ZC, ZB]); if (this.f === 1) L.push([W - .52, W, -3.75, -2.05], [-W, -W + .12, -3.8, -2.1]); else L.push([-2.65, -2.25, -4.3, -3.6]);
      for (let k = 0; k < 3; k++) for (const [x1, x2, z1, z2] of L) { const cx = clamp(x, x1, x2), cz = clamp(z, z1, z2), dx = x - cx, dz = z - cz, d = Math.hypot(dx, dz); if (d > r) continue; if (d > 1e-5) { x += dx / d * (r - d); z += dz / d * (r - d); } else { const a = x - x1, b = x2 - x, c = z - z1, e = z2 - z, m = Math.min(a, b, c, e); if (m === a) x = x1 - r; else if (m === b) x = x2 + r; else if (m === c) z = z1 - r; else z = z2 + r; } }
      [p.x, p.z] = this.toW(x, z); },
    solid(x, y, z) { const m = .16; if (y < m) return true; if (z > ZB + m) return z > -m || Math.abs(x) > W - m || y > H - m; if (z < ZC - m) return z < ZE + m || Math.abs(x) > CX - m || y > 2.36 - m; return this.el.d < .8 || Math.abs(x) > DX - .1 || y > 2.05; },

    /* ---------- 들어가기 · 나가기 ---------- */
    enter(f) { const st = J.home.st; if (this.on || st.on || st.busy) return; J.home.parkRide(APT); J.phone.off(); J.snd('put'); st.fade(() => { const [x, z] = this.toW(0, -1.2), p = app.player; this.setF(1); Object.assign(this.el, { d: 0, k: 0, go: 0 }); this.set(true); p.pos.set(x, this.Y + .02, z); p.vel.set(0, 0, 0); p.root.rotation.y = Math.atan2(-APT.nx, -APT.nz); const c = app.camCtl; c.yaw = Math.atan2(APT.nx, APT.nz) - .3; c.pitch = .14; this.dist = 1.2; this.back = 0; f?.(); }); },
    leave() { if (!this.on) return; const p = app.player; this.set(false); p.pos.set(APT.x, J.gy(APT.x, APT.z), APT.z); p.vel.set(0, 0, 0); p.root.rotation.y = Math.atan2(APT.nx, APT.nz); app.camCtl.yaw = Math.atan2(-APT.nx, -APT.nz) + 1.2; app.camCtl.pitch = .2; app.camCtl.dist = 2.4; J.snd('put'); },
    set(on) { this.on = on; this.root.visible = on; app.jbIn = on; document.body.classList.toggle('jbIn', on); app.ext.group.visible = !on; },
    title() { return [`${this.f}F`, APT.n, this.el.go ? `${this.el.go}층으로 가는 중` : this.inCab() ? '엘리베이터 안' : this.f === 1 ? '1층 로비' : `${this.f}01호 · ${this.f}02호`]; },
    /* 엘리베이터 버튼 누르기 */
    press(f) { const e = this.el; if (!this.on || e.go || !this.inCab()) return false; if (f === this.f) { e.k = 1; return false; } e.go = f; e.k = 0; e.f0 = this.f; e.t = -1; J.snd('beep'); return true; },
    tick(dt) { if (!this.on) return; const p = app.player.pos, [x, z] = this.toL(p.x, p.z), e = this.el; if (app.bld.current !== 1 || Math.abs(x) > 6 || z > 3 || z < -10 || Math.abs(p.y - this.Y) > 12) return this.set(false); if (D.RIDE.k) D.RIDE.off(true);
      if (z < -2.2) this.back = 1; const cab = z < ZC - .22, n = app.atmo.night;
      if (e.go) { if (e.t < 0) { e.k = 0; if (e.d < .02) e.t = 0; } else { const N = Math.abs(e.go - e.f0), T = .7 + N * .55, a = e.t; e.t += dt; const u = clamp((e.t - .35) / (T - .5), 0, 1), f = Math.round(e.f0 + (e.go - e.f0) * u); if (f !== this.shown) { this.shown = f; this.ind(f, e.go > e.f0 ? '▲' : '▼'); } if (a < T / 2 && e.t >= T / 2) { const k = this.shown; this.setF(e.go); this.ind(k, e.go > e.f0 ? '▲' : '▼'); } if (e.t >= T) { e.go = 0; e.k = 1; this.shown = 0; this.ind(this.f); J.snd('call'); this.arrive?.(this.f); } } }
      else { const near = Math.hypot(x, z - ZB) < 1.75; if (cab) e.k = 1; else if (near && !e.k) { e.k = 1; J.snd('call'); } else if (!near) e.k = 0; }
      const d0 = e.d; e.d = clamp(e.d + Math.sign(e.k - e.d) * dt * 1.7, 0, 1); if (Math.abs(e.k - e.d) < dt * 1.7) e.d = e.k; if (!e.k && d0 > .5 && Math.abs(z - (ZB + ZC) / 2) < .42 && Math.abs(x) < .75) { e.d = d0; if (!e.go) e.k = 1; else { const [wx, wz] = this.toW(0, ZC - .5); p.x = wx; p.z = wz; } } this.dr.forEach((g, i) => { g.position.x = (i ? 1 : -1) * (.29 + e.d * .55); });
      this.cab.position.y = e.go && e.t > 0 ? Math.sin(e.t * 34) * .003 : 0; J.home.st.sky.color.set('#eef6fa').lerp(C2.set('#26364d'), n); this.viewM.color.set('#ffffff').lerp(C2.set('#2c3f5e'), n); app.atmo.sun.intensity *= .3; app.atmo.hemi.intensity = Math.max(app.atmo.hemi.intensity, .75); app.atmo.fill.intensity = .55 + .35 * n;
      for (const [i, q] of [p, J.vis?.cust?.m.visible && J.vis.cust.m.position].entries()) { const s = this.sh[i]; s.visible = !!q; if (q) { const [a, b] = this.toL(q.x, q.z); s.position.set(a, .012, b); s.scale.setScalar(.85); } }
      for (const u of this.units) if (Math.abs(u.k - u.a) > .002) { u.a += (u.k - u.a) * Math.min(1, dt * 5); u.leaf.rotation.y = -u.a * 1.5; }
      if (!J.vis?.cam) J.home.st.cam.call(this, dt); }
  };
  return A;
}
