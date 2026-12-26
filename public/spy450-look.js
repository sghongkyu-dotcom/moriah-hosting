// v450: 정탐꾼과 파수꾼의 생김새 — 진영 · 여리고 성 · 보석 · 삼대 더미 · 경찰 복장 · 두건과 망토
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { CAMP, FORT, GEMS, rand } from './spy450-core.js?v=450';

const PI = Math.PI, FONT = '"Noto Sans KR","Malgun Gothic",sans-serif', C3 = new THREE.Color();

export function createLook({ canvasTex, nightGlow, gy }) {
  const M = {}, G = {};
  const std = (k, o) => M[k] ??= new THREE.MeshStandardMaterial({ roughness: 0.8, ...o });
  const glow = (k, o, d, n) => M[k] ??= nightGlow(new THREE.MeshStandardMaterial({ roughness: 0.8, ...o }), d, n);
  const geo = (k, f) => G[k] ??= f();
  const mesh = (g, m, par, x = 0, y = 0, z = 0, sh = true) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = sh; o.receiveShadow = true; par.add(o); return o; };
  const text = (c, t, x, y, px, fill, max) => { c.font = `900 ${px}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = fill; c.fillText(t, x, y, max); };

  /* 돌벽 무늬: 줄마다 어긋나게 쌓은 큰 돌 */
  const stone = () => glow('stone', { map: canvasTex(512, 512, (c, W, H) => {
    const R = rand(6); c.fillStyle = '#5a4a34'; c.fillRect(0, 0, W, H);
    for (let j = 0; j < 8; j++) { let x = -((j % 2) * 40) - R() * 20; while (x < W) { const w = 62 + R() * 52, y = j * 64 + 3, h = 58, l = 47 + R() * 12; c.fillStyle = `hsl(${36 + R() * 8} ${30 + R() * 12}% ${l}%)`; c.beginPath(); c.roundRect(x + 3, y, w - 6, h, 9); c.fill(); c.fillStyle = 'rgba(255,248,228,.3)'; c.fillRect(x + 9, y + 3, w - 18, 4); c.fillStyle = 'rgba(70,52,30,.22)'; c.fillRect(x + 9, y + h - 7, w - 18, 5); for (let i = 0; i < 16; i++) { c.fillStyle = R() < 0.5 ? 'rgba(80,60,36,.13)' : 'rgba(255,250,235,.15)'; c.beginPath(); c.ellipse(x + 8 + R() * (w - 16), y + 6 + R() * (h - 12), 1 + R() * 6, 1 + R() * 3, R() * 3, 0, 7); c.fill(); } x += w; } }
  }, { repeat: true }), emissive: 0xffe0b0 }, 0, 0.05);
  /* 상자 모양에 돌 크기가 늘 같게 보이도록 무늬 좌표를 실제 길이로 맞춤 */
  const block = (w, h, d, x, y, z) => { const g = new THREE.BoxGeometry(w, h, d).translate(x, y, z), p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const a = Math.abs(n.getX(i)) > 0.5, b = Math.abs(n.getY(i)) > 0.5; u.setXY(i, (a ? p.getZ(i) : p.getX(i)) / 2.6, (b ? p.getZ(i) : p.getY(i)) / 2.6); } return g; };

  /* ── 여리고 성: 정문은 북쪽(인도 쪽), 창문에서 붉은 줄이 내려옴 ── */
  function fort() {
    const g = new THREE.Group(), F = FORT, cx = (F.x1 + F.x2) / 2, y0 = gy(cx, 21), lo = gy(F.x2 + 1, 21) - 0.6 - y0, top = 2.55, L = [], t = 0.5, zc = (F.z1 + F.z2) / 2, D = F.z2 - F.z1, W = F.x2 - F.x1; g.position.set(cx, y0, zc);
    const wall = (x1, x2, z1, z2, a = lo, b = top) => L.push(block(x2 - x1, b - a, z2 - z1, (x1 + x2) / 2, (a + b) / 2, (z1 + z2) / 2));
    wall(-W / 2, W / 2, D / 2 - t, D / 2); wall(-W / 2, -W / 2 + t, -D / 2, D / 2); wall(W / 2 - t, W / 2, -D / 2, D / 2);
    wall(-W / 2, -1.15, -D / 2, -D / 2 + t); wall(1.15, W / 2, -D / 2, -D / 2 + t); wall(-1.15, 1.15, -D / 2, -D / 2 + t, 1.85, top + 0.75);   // 문 위 망루
    for (const [ax, z] of [[0, D / 2 - t / 2], [0, -D / 2 + t / 2]]) for (let x = -W / 2 + 0.95; x < W / 2 - 0.6; x += 0.95) if (z > 0 || Math.abs(x) > 1.3) L.push(block(0.5, 0.42, t, ax + x, top + 0.21, z));
    for (const x of [-W / 2 + t / 2, W / 2 - t / 2]) for (let z = -D / 2 + 1; z < D / 2 - 0.7; z += 0.95) L.push(block(t, 0.42, 0.5, x, top + 0.21, z));
    for (let x = -0.92; x < 1; x += 0.61) L.push(block(0.36, 0.3, t, x, top + 0.9, -D / 2 + t / 2));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const c = new THREE.CylinderGeometry(0.72, 0.84, 3.5 - lo, 14).translate(sx * W / 2, (3.5 + lo) / 2, sz * D / 2), u = c.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 1.9, u.getY(i) * 1.5); L.push(c); for (let k = 0; k < 6; k++) { const a = k / 6 * PI * 2; L.push(block(0.34, 0.36, 0.34, sx * W / 2 + Math.cos(a) * 0.56, 3.66, sz * D / 2 + Math.sin(a) * 0.56)); } }
    mesh(mergeGeometries(L), stone(), g);
    // 쇠창살 문
    const B = []; for (let i = 0; i < 8; i++) B.push(new THREE.CylinderGeometry(0.035, 0.035, 2.3, 8).translate(-0.98 + i * 0.28, 0.72, -D / 2 + 0.25)); for (const y of [0.35, 1.45]) B.push(new THREE.BoxGeometry(2.24, 0.09, 0.09).translate(0, y, -D / 2 + 0.25)); mesh(mergeGeometries(B), std('iron', { color: 0x3b4046, metalness: 0.7, roughness: 0.42 }), g);
    // 망루 창문과 이름판
    mesh(new THREE.BoxGeometry(0.62, 0.62, 0.06), std('hole', { color: 0x241a12 }), g, 0.78, top + 0.12, -D / 2 - 0.01, false); const fr = []; for (const [w, h, x, y] of [[0.78, 0.09, 0, 0.34], [0.86, 0.11, 0, -0.35], [0.09, 0.62, -0.35, 0], [0.09, 0.62, 0.35, 0]]) fr.push(new THREE.BoxGeometry(w, h, 0.14).translate(x, y, 0)); mesh(mergeGeometries(fr), std('wood', { color: 0x6b452a }), g, 0.78, top + 0.12, -D / 2 - 0.04);
    const sg = mesh(new THREE.PlaneGeometry(1.36, 0.5).rotateY(PI), glow('fsign', { map: canvasTex(384, 140, (c, w, h) => { c.fillStyle = '#4a2f1c'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d8b06a'; c.lineWidth = 8; c.strokeRect(8, 8, w - 16, h - 16); text(c, '여리고 성', w / 2, h / 2 + 4, 78, '#ffe7b4'); }), emissive: 0xffd9a0 }, 0.05, 0.18), g, -0.42, top + 0.14, -D / 2 - 0.04, false); sg.scale.setScalar(0.92);
    // 파란 깃발
    const fl = []; for (const sx of [-1, 1]) { mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.5, 6), std('wood', {}), g, sx * W / 2, 4.3, -D / 2); const f = flag('flagB', 0.86, 0.5, 0, (c, w, h) => { c.fillStyle = '#1d3f7d'; c.fillRect(0, 0, w, h); c.fillStyle = '#f4cf5a'; c.fillRect(0, 0, w, 9); c.fillRect(0, h - 9, w, 9); text(c, '파수꾼', w / 2, h / 2, 44, '#fff'); }); f.position.set(sx * W / 2, 4.75, -D / 2); g.add(f); fl.push(f); }
    // 붉은 줄 (구출하는 동안 아래로 내려옴)
    const rope = mesh(new THREE.CylinderGeometry(0.045, 0.045, 1, 8).translate(0, -0.5, 0), glow('rope', { color: 0xd01c24, emissive: 0xff2020 }, 0.18, 0.5), g, 0.78, top - 0.12, -D / 2 - 0.16); mesh(new THREE.TorusGeometry(0.09, 0.04, 8, 14), M.rope, g, 0.78, top - 0.16, -D / 2 - 0.16);
    // 구출하는 자리
    const ring = mesh(new THREE.RingGeometry(1.35, 1.6, 40).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0xff3b3b, transparent: true, opacity: 0.6, depthWrite: false }), g, F.rx - cx, gy(F.rx, F.rz) - y0 + 0.05, F.rz - zc, false); ring.receiveShadow = false; ring.rotation.z = -0.06;
    const col = [[F.x1, F.x2, F.z2 - t, F.z2], [F.x1, F.x1 + t, F.z1, F.z2], [F.x2 - t, F.x2, F.z1, F.z2], [F.x1, F.x2, F.z1, F.z1 + t]].map(([x1, x2, z1, z2]) => ({ x1, x2, z1, z2, sp450: 1 })); for (const x of [F.x1, F.x2]) for (const z of [F.z1, F.z2]) col.push({ x1: x - 0.6, x2: x + 0.6, z1: z - 0.6, z2: z + 0.6, sp450: 1 });
    return { g, col, tick(t, k, jail) { rope.scale.y = 0.35 + k * 2; ring.visible = jail; ring.material.opacity = 0.42 + Math.sin(t * 4) * 0.2; for (const f of fl) wave(f, t); } };
  }
  /* 깃발: 뒤에서 봐도 글자가 바로 보이게 앞뒤 두 장 */
  const flag = (k, w, h, day, draw) => { const g = new THREE.PlaneGeometry(w, h, 8, 1).translate(w / 2, 0, 0), b = g.clone(), u = b.attributes.uv, map = M[k + 'T'] ??= canvasTex(w * 200 | 0, h * 200 | 0, draw); for (let i = 0; i < u.count; i++) u.setX(i, 1 - u.getX(i)); b.setAttribute('position', g.attributes.position); const m = s => glow(k + s, { map, side: s, emissive: 0xffffff, emissiveIntensity: day }, day, 0.12), f = new THREE.Mesh(g, m(THREE.FrontSide)); f.castShadow = true; f.add(new THREE.Mesh(b, m(THREE.BackSide))); return f; };
  const wave = (f, t) => { const p = f.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, Math.sin(x * 5 - t * 5) * 0.09 * x); } p.needsUpdate = true; };

  /* ── 정탐꾼 진영: 천막 · 모닥불 · 흉패 거치대 ── */
  function camp() {
    const g = new THREE.Group(), y0 = gy(CAMP.x, CAMP.z); g.position.set(CAMP.x, y0, CAMP.z); const lift = (o, x, z) => { o.position.y += gy(CAMP.x + x, CAMP.z + z) - y0; return o; };
    // 바닥 원
    const rg = new THREE.RingGeometry(CAMP.r - 0.2, CAMP.r, 64, 1).rotateX(-PI / 2), p = rg.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, gy(CAMP.x + p.getX(i), CAMP.z + p.getZ(i)) - y0 + 0.05); const ring = mesh(rg, new THREE.MeshBasicMaterial({ color: 0x5ee08a, transparent: true, opacity: 0.7, depthWrite: false }), g, 0, 0, 0, false);
    // 천막 두 채
    const cloth = glow('tent', { map: canvasTex(512, 128, (c, w, h) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#e9dcc0' : '#9a5a34'; c.fillRect(i * 32, 0, 32, h); } const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(255,240,200,.25)'); q.addColorStop(1, 'rgba(60,30,10,.35)'); c.fillStyle = q; c.fillRect(0, 0, w, h); }), side: THREE.DoubleSide, emissive: 0xffb866 }, 0, 0.12);
    for (const [x, z, s, r] of [[-2.7, 1.9, 1, 0.5], [2.6, 2.2, 0.86, -0.5]]) { const t = lift(new THREE.Group(), x, z); t.position.x = x; t.position.z = z; t.rotation.y = r + PI; t.scale.setScalar(s); g.add(t); mesh(new THREE.ConeGeometry(1.35, 1.9, 24, 1, true, 0.34, PI * 2 - 0.68), cloth, t, 0, 0.95); mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.25, 8), std('wood', { color: 0x6b452a }), t, 0, 1.12); mesh(new THREE.SphereGeometry(0.09, 10, 8), std('gold', { color: 0xe2b13c, metalness: 0.7, roughness: 0.3 }), t, 0, 2.28); }
    // 모닥불
    const f = lift(new THREE.Group(), 0, 1.6); f.position.z = 1.6; g.add(f); const S = []; for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; S.push(new THREE.DodecahedronGeometry(0.15).toNonIndexed().translate(Math.cos(a) * 0.52, 0.07, Math.sin(a) * 0.52)); } mesh(mergeGeometries(S), std('rock', { color: 0x8d8579 }), f); const W = []; for (let i = 0; i < 4; i++) W.push(new THREE.CylinderGeometry(0.06, 0.07, 0.8, 7).rotateZ(PI / 2 - 0.42).rotateY(i * PI / 2 + 0.4).translate(0, 0.17, 0)); mesh(mergeGeometries(W), std('log', { color: 0x4d3120 }), f);
    const fire = [0, 1, 2].map(i => mesh(geo('flame', () => new THREE.ConeGeometry(0.22, 0.8, 9, 3).translate(0, 0.4, 0)), M['fl' + i] ??= new THREE.MeshBasicMaterial({ color: [0xff6a1a, 0xffa62b, 0xffe27a][i], transparent: true, opacity: 0.88, depthWrite: false, toneMapped: false }), f, 0, 0.12, 0, false)); fire.forEach((m, i) => m.scale.setScalar([1, 0.72, 0.42][i]));
    // 흉패: 열두 칸
    const b = lift(new THREE.Group(), 0, -1.8); b.position.z = -1.8; g.add(b); for (const x of [-0.72, 0.72]) mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.75, 8), std('wood', {}), b, x, 0.87, 0); mesh(new THREE.BoxGeometry(1.7, 0.08, 0.12), std('wood', {}), b, 0, 1.76, 0);
    mesh(new THREE.BoxGeometry(1.16, 1.42, 0.09), std('plate', { map: canvasTex(256, 312, (c, w, h) => { c.fillStyle = '#d9a72f'; c.fillRect(0, 0, w, h); c.fillStyle = '#7a2f55'; c.fillRect(12, 12, w - 24, h - 24); for (let i = 0; i < 700; i++) { c.fillStyle = ['rgba(210,160,60,.35)', 'rgba(40,70,160,.35)', 'rgba(230,220,200,.16)'][i % 3]; c.fillRect(12 + (i * 37) % (w - 26), 12 + (i * 53) % (h - 26), 7, 2); } for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) { const x = w / 2 + (i - 1) * 73, y = h / 2 + (j - 1.5) * 68; c.fillStyle = '#e8bd4a'; c.beginPath(); c.roundRect(x - 29, y - 26, 58, 52, 9); c.fill(); c.fillStyle = '#3d1a30'; c.beginPath(); c.roundRect(x - 22, y - 19, 44, 38, 7); c.fill(); } }), metalness: 0.15, roughness: 0.55 }), b, 0, 0.98, 0);
    const slot = GEMS.map((q, i) => { const L = [0, 1].map(s => { const m = mesh(gemGeo(), gemMat(i), b, ((i % 3) - 1) * 0.33 * (s ? -1 : 1), 0.98 + (1.5 - Math.floor(i / 3)) * 0.31, s ? -0.07 : 0.07, false); m.scale.set(0.34, 0.3, 0.2); m.visible = false; return m; }); return L; });
    // 깃발
    const po = lift(new THREE.Group(), -3.4, -1.6); po.position.x = -3.4; po.position.z = -1.6; g.add(po); mesh(new THREE.CylinderGeometry(0.04, 0.05, 3.2, 8), std('wood', {}), po, 0, 1.6, 0); const fl = flag('flagS', 1.35, 0.8, 0, (c, w, h) => { c.fillStyle = '#2f7a4c'; c.fillRect(0, 0, w, h); c.fillStyle = '#f2d98a'; c.fillRect(0, 0, w, 12); c.fillRect(0, h - 12, w, 12); text(c, '정탐꾼', w / 2, 60, 62, '#fff'); text(c, '진영', w / 2, 118, 40, '#f8e6b0'); }); fl.position.set(0, 2.75, 0); po.add(fl);
    return { g, tick(t, have) { fire.forEach((m, i) => { m.scale.y = [1, 0.72, 0.42][i] * (1 + Math.sin(t * (11 + i * 4) + i) * 0.17); m.rotation.y = t * (1 + i); }); wave(fl, t); ring.material.opacity = 0.5 + Math.sin(t * 2.4) * 0.16; slot.forEach((L, i) => L.forEach(m => m.visible = have(i))); } };
  }

  /* ── 보석 ── */
  const gemGeo = () => geo('gem', () => { const g = mergeGeometries([new THREE.CylinderGeometry(0.17, 0.3, 0.14, 8).translate(0, 0.13, 0), new THREE.ConeGeometry(0.3, 0.34, 8).rotateX(PI).translate(0, -0.11, 0)]).toNonIndexed(); g.computeVertexNormals(); return g; });
  const gemMat = i => M['gem' + i] ??= nightGlow(new THREE.MeshStandardMaterial({ color: GEMS[i][1], emissive: GEMS[i][1], roughness: 0.08, metalness: 0.25, flatShading: true }), 0.42, 0.75);
  const ray = () => M.ray ??= canvasTex(32, 128, (c, w, h) => { const q = c.createLinearGradient(0, h, 0, 0); q.addColorStop(0, 'rgba(255,255,255,.85)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, w, h); });
  const star = () => M.star ??= canvasTex(64, 64, (c, w) => { const q = c.createRadialGradient(32, 32, 1, 32, 32, 30); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.18, 'rgba(255,255,240,.6)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, w, w); c.fillStyle = 'rgba(255,255,255,.95)'; for (const [a, b] of [[30, 2], [2, 30]]) { c.beginPath(); c.ellipse(32, 32, a, b, 0, 0, 7); c.fill(); } });
  function gem(i) {
    const g = new THREE.Group(), m = mesh(gemGeo(), gemMat(i), g, 0, 0, 0), b = mesh(geo('beam', () => new THREE.CylinderGeometry(0.2, 0.32, 3.4, 14, 1, true).translate(0, 1.7, 0)), new THREE.MeshBasicMaterial({ map: ray(), color: GEMS[i][1], transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false }), g, 0, -0.3, 0, false), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: star(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); s.scale.setScalar(0.5); g.add(s); b.receiveShadow = false;
    return { g, m, b, s };
  }

  /* ── 라합이 정탐꾼을 숨겨 준 삼대 더미 (수 2:6) ── */
  function flax(x, z) {
    const g = new THREE.Group(), R = rand(x * 7 | 0), L = [], y = gy(x, z); g.position.set(x, y, z);
    for (let i = 0; i < 95; i++) { const a = R() * PI * 2, r = 0.2 + Math.sqrt(R()) * 0.42, h = 1.15 + R() * 0.4, s = new THREE.CylinderGeometry(0.028, 0.045, h, 5).translate(0, h / 2, 0).rotateZ(0.12 + r * 0.42 + R() * 0.08).rotateY(a).translate(Math.cos(a) * r, 0, -Math.sin(a) * r); C3.setHSL(0.115 + R() * 0.03, 0.45 + R() * 0.15, 0.24 + R() * 0.17); const n = s.attributes.position.count, q = new Float32Array(n * 3); for (let k = 0; k < n; k++) C3.toArray(q, k * 3); s.setAttribute('color', new THREE.BufferAttribute(q, 3)); L.push(s); }
    mesh(mergeGeometries(L), M.flax ??= nightGlow(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, emissive: 0x8a6a30 }), 0, 0.08), g); mesh(new THREE.TorusGeometry(0.34, 0.045, 6, 24).rotateX(PI / 2), std('twine', { color: 0x5c3a1c }), g, 0, 0.72, 0); return { g, y };
  }

  /* ── 옷 갈아입기: 원래 모습은 그대로 두고 위에 덧입혔다가 끝나면 벗김 ── */
  const badge = () => std('badge', { map: canvasTex(64, 64, (c, w) => { c.fillStyle = '#f2c94c'; c.fillRect(0, 0, w, w); c.fillStyle = '#fff3c0'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2 - PI / 2, r = i % 2 ? 11 : 26; c.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); } c.fill(); }), metalness: 0.4, roughness: 0.3 });
  const half = (r, a) => geo('h' + r + a, () => new THREE.SphereGeometry(r, 26, 12, 0, PI * 2, 0, PI * a));
  function police(C) {
    const b = new THREE.Group(), h = new THREE.Group(), A = [], navy = glow('navy', { color: 0x121d38, roughness: 0.6, emissive: 0x3a5fae }, 0.015, 0.16), dark = std('belt', { color: 0x14161a, roughness: 0.4 }), white = std('wh', { color: 0xf3f4f6, roughness: 0.6 }), gold = std('gold', { color: 0xe2b13c, metalness: 0.7, roughness: 0.3 }), shirt = glow('shirt', { color: 0x7fa6d4, roughness: 0.7, emissive: 0x9cc4ee }, 0, 0.14), fat = C.animal ? 1.2 : 1.05;
    const o = mesh(geo('ball', () => new THREE.SphereGeometry(0.205, 24, 18)), shirt, b, 0, 0.365, 0); o.scale.set(fat, 1.1, 0.93 * fat);
    const v = mesh(geo('vest', () => new THREE.CylinderGeometry(0.19, 0.222, 0.2, 24, 1, true)), navy, b, 0, 0.375, 0); v.scale.set(fat * 1.02, 1.12, 0.98 * fat); M.navy.side = THREE.DoubleSide;
    mesh(geo('belt', () => new THREE.CylinderGeometry(0.226, 0.222, 0.045, 24)), dark, b, 0, 0.255, 0).scale.set(fat, 1, 0.95 * fat); mesh(geo('buck', () => new THREE.BoxGeometry(0.06, 0.045, 0.02)), gold, b, 0, 0.255, 0.215 * fat);
    mesh(geo('tie', () => new THREE.ConeGeometry(0.03, 0.15, 4)), dark, b, 0, 0.43, 0.197 * fat, false).rotation.x = PI - 0.1; const bd = mesh(geo('bdg', () => new THREE.CircleGeometry(0.034, 6)), badge(), b, 0.105, 0.43, 0.196 * fat, false); bd.rotation.y = 0.45;
    const back = mesh(geo('bk', () => new THREE.PlaneGeometry(0.27, 0.1)), glow('bkM', { map: canvasTex(270, 100, (c, w, q) => { c.fillStyle = '#16264a'; c.fillRect(0, 0, w, q); c.strokeStyle = '#dfe9ff'; c.lineWidth = 5; c.strokeRect(5, 5, w - 10, q - 10); text(c, '파수꾼', w / 2, q / 2 + 3, 62, '#fff'); }), emissive: 0xffffff, emissiveIntensity: 0.1 }, 0.1, 0.5), b, 0, 0.4, -0.226 * fat, false); back.rotation.y = PI;
    for (const s of [0, 1]) { const a = new THREE.Group(); mesh(geo('slv', () => new THREE.CapsuleGeometry(0.063, 0.1, 5, 12)), shirt, a, 0, -0.085, 0); const e = mesh(geo('ep', () => new THREE.BoxGeometry(0.1, 0.022, 0.1)), navy, a, 0, 0.032, 0); e.rotation.z = (s ? -1 : 1) * 0.45; mesh(geo('cuff', () => new THREE.CylinderGeometry(0.066, 0.066, 0.026, 14)), white, a, 0, -0.155, 0); A.push(a); }
    const y = (C.faceP?.top ?? 0.5) - 0.27; h.position.y = y; h.rotation.x = -0.1;   // 경찰 모자
    const cr = mesh(geo('crown', () => new THREE.CylinderGeometry(0.325, 0.27, 0.12, 30)), navy, h, 0, 0.22, -0.01); cr.scale.z = 1.02; mesh(half(0.325, 0.5), navy, h, 0, 0.279, -0.01).scale.set(1, 0.16, 1.02); mesh(geo('band', () => new THREE.CylinderGeometry(0.285, 0.288, 0.075, 30)), dark, h, 0, 0.15, -0.005); mesh(geo('gb', () => new THREE.TorusGeometry(0.289, 0.009, 6, 32).rotateX(PI / 2)), gold, h, 0, 0.18, -0.005);
    const vi = mesh(geo('visor', () => new THREE.CylinderGeometry(0.22, 0.22, 0.02, 28, 1, false, -PI / 2, PI)), std('visor', { color: 0x0d0e12, roughness: 0.15, metalness: 0.3 }), h, 0, 0.115, 0.185); vi.rotation.x = 0.35; vi.scale.set(1.12, 1, 0.9); mesh(geo('cb', () => new THREE.CircleGeometry(0.058, 6)), badge(), h, 0, 0.225, 0.312, false).rotation.x = -0.12;
    return { b, h, A };
  }
  function scout(C) {
    const b = new THREE.Group(), h = new THREE.Group(), A = [], wool = glow('wool', { side: THREE.DoubleSide, roughness: 0.95, emissive: 0x8a6a40, map: canvasTex(128, 128, (c, w) => { c.fillStyle = '#8b6a3e'; c.fillRect(0, 0, w, w); for (let i = 0; i < w; i += 4) { c.fillStyle = i % 8 ? 'rgba(255,235,190,.1)' : 'rgba(50,30,10,.16)'; c.fillRect(0, i, w, 2); c.fillRect(i, 0, 2, w); } c.fillStyle = '#c23a34'; c.fillRect(0, w - 20, w, 7); c.fillStyle = '#efe0bd'; c.fillRect(0, w - 10, w, 4); }) }, 0, 0.12), linen = glow('linen', { color: 0xe9dcbd, roughness: 0.95, side: THREE.DoubleSide, emissive: 0xe0c890 }, 0, 0.1), red = glow('red', { color: 0xc4282e, emissive: 0xff2a2a }, 0.05, 0.25), fat = C.animal ? 1.22 : 1.06;
    // 망토: 앞이 트인 긴 천
    const k = mesh(geo('cape', () => new THREE.CylinderGeometry(0.165, 0.3, 0.44, 26, 3, true, 0.72, PI * 2 - 1.44)), wool, b, 0, 0.335, -0.008); k.scale.set(fat, 1, fat * 0.94); mesh(geo('coll', () => new THREE.TorusGeometry(0.165, 0.042, 8, 24).rotateX(PI / 2)), wool, b, 0, 0.545, 0).scale.set(fat, 1, fat * 0.95); mesh(geo('pin', () => new THREE.SphereGeometry(0.034, 12, 10)), std('gold', { color: 0xe2b13c, metalness: 0.7, roughness: 0.3 }), b, 0, 0.525, 0.19 * fat);
    mesh(geo('sash', () => new THREE.TorusGeometry(0.212, 0.022, 6, 26).rotateX(PI / 2)), red, b, 0, 0.29, 0).scale.set(fat * 0.97, 1.2, 0.86 * fat);
    for (const s of [0, 1]) { const a = new THREE.Group(); mesh(geo('slv2', () => new THREE.CapsuleGeometry(0.062, 0.08, 5, 12)), wool, a, 0, -0.075, 0); A.push(a); }
    // 두건: 머리를 덮는 천 + 붉은 끈 + 뒤로 늘어진 자락
    h.position.y = (C.faceP?.top ?? 0.5) - 0.5; const t = mesh(half(0.305, 0.5), linen, h, 0, 0.245, -0.02); t.scale.set(1.06, 1.02, 1.05); t.rotation.x = -0.26; const bd = mesh(geo('hb', () => new THREE.TorusGeometry(0.302, 0.026, 8, 32).rotateX(PI / 2)), red, h, 0, 0.3, -0.02); bd.scale.set(1.05, 1, 1.04); bd.rotation.x = -0.24;
    const d = mesh(geo('veil', () => new THREE.CylinderGeometry(0.3, 0.33, 0.36, 22, 2, true, PI * 0.62, PI * 0.76)), linen, h, 0, 0.09, -0.02); d.scale.set(1.05, 1, 1.05);
    return { b, h, A };
  }
  function dress(C, role) {
    if (!C?.bodyG || C._sp450?.role === role) return; undress(C); const o = role === 'g' ? police(C) : scout(C); o.role = role; o.hid = [];
    for (const p of [o.b, o.h, ...o.A]) p.traverse(k => { k.userData.noCam = true; });
    C.bodyG.add(o.b); C.head.add(o.h); o.A.forEach((a, i) => C.arms?.[i]?.add(a)); const eq = C._eq || {}, hide = k => { if (k.visible) { k.visible = false; o.hid.push(k); } };
    for (const k of C.head.children) if (k.userData.hat || k !== o.h && !C.animal && k.position.y > 0.48) hide(k); for (const k of C.bodyG.children) if (k.userData.under) hide(k); for (const id of ['santa', 'santaG', 'santaW', 'bean', 'cap', 'jkt']) if (eq[id]) { hide(eq[id]); (eq[id].userData.arms || []).forEach(hide); } C._sp450 = o;
  }
  function undress(C) { const o = C?._sp450; if (!o) return; for (const p of [o.b, o.h, ...o.A]) p.removeFromParent(); for (const k of o.hid) k.visible = true; C._sp450 = null; }
  /* 가상 파수꾼의 손전등: 진짜 불빛 없이 빛줄기만 (밤에만 보임) */
  function torch(C, on, night) { if (!C?.arms?.[1]) return; if (!on) { if (C._sp450t) { C._sp450t.removeFromParent(); C._sp450t = null; } return; } if (!C._sp450t) { const g = new THREE.Group(); g.position.set(0, -0.23, 0.02); mesh(geo('tb', () => new THREE.CylinderGeometry(0.026, 0.038, 0.16, 10)), std('belt', {}), g, 0, -0.04, 0); g.beam = mesh(geo('tc', () => new THREE.ConeGeometry(1.1, 6.4, 20, 1, true).translate(0, -3.3, 0)), M.beam ??= new THREE.MeshBasicMaterial({ color: 0xffe594, transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false }), g, 0, 0, 0, false); C.arms[1].add(g); C._sp450t = g; } M.beam.opacity = 0.03 + night * 0.16; C.arms[1].rotation.x = -1.36; C.arms[1].rotation.z = 0.06; }
  return { fort, camp, gem, flax, dress, undress, torch, free(g) { const keep = new Set(Object.values(G)); g.traverse(o => { if (o.geometry && !keep.has(o.geometry)) o.geometry.dispose(); }); g.removeFromParent(); }};
}
