import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import G from './glyph.js';
import { makeChibi, animChibi, CHIBI_BY_ID } from './chibi.js';
const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.NoToneMapping; document.body.append(R.domElement);
const col = c => new THREE.Color(c);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
function softEnv(top, side, bot) {   // 부드러운 스튜디오 조명
  const s = new THREE.Scene(), b = (c, k, w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: col(c).multiplyScalar(k), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.background = col(side).multiplyScalar(0.55); b(top, 5, 6, 4, -3, 6, 4); b('#ffffff', 2.4, 3, 6, 7, 2, 3); b(bot, 1.2, 12, 12, 0, -5, 0);
  const p = new THREE.PMREMGenerator(R); return p.fromScene(s, 0.03).texture;
}
const bgTex = f => { const c = document.createElement('canvas'); c.width = c.height = 1024; f(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const grad = (g, a, cx = 512, cy = 512, r = 760) => { const k = g.createRadialGradient(cx, cy, 0, cx, cy, r); a.forEach((c, i) => k.addColorStop(i / (a.length - 1), c)); g.fillStyle = k; g.fillRect(0, 0, 1024, 1024); };
const lin = (g, a) => { const k = g.createLinearGradient(0, 0, 0, 1024); a.forEach((c, i) => k.addColorStop(i / (a.length - 1), c)); g.fillStyle = k; g.fillRect(0, 0, 1024, 1024); };
function rays(g, c, cx, cy, n = 12, off = 0) { g.fillStyle = c; for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832 + off, w = 3.1416 / n / 1; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * 1600, cy + Math.sin(a) * 1600); g.lineTo(cx + Math.cos(a + w) * 1600, cy + Math.sin(a + w) * 1600); g.fill(); } }
const std = (c, r = 0.5, x = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: r, clearcoat: 0.25, clearcoatRoughness: 0.4, ...x });
const rb = (w, h, d, r, m, x = 0, y = 0, z = 0) => { const k = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 6, r), m); k.position.set(x, y, z); k.castShadow = k.receiveShadow = true; return k; };
// 모리아홀 (유리 벽 + 주황 테라코타 계단무늬 + 민트 옥상)
function tower({ night = false, rows = 9, W = 1.5, D = 1.15, H = 3, front = 5, side = 4 } = {}) {
  const g = new THREE.Group(), frame = std(night ? '#1f4a63' : '#e9fbff', 0.45), glass = [night ? '#1f6fc4' : '#4fc6dc', night ? '#1a5bb0' : '#38b2d0', night ? '#2c8ad6' : '#74d9e6'].map(c => std(c, 0.15, { clearcoat: night ? 0.3 : 1, clearcoatRoughness: 0.08, envMapIntensity: night ? 0.45 : 1 }));
  const lit = new THREE.MeshStandardMaterial({ color: '#ffd76a', emissive: '#ffb92e', emissiveIntensity: night ? 0.85 : 0.35, roughness: 0.5 }), or = std('#f0642f', 0.6);
  g.add(rb(W, H, D, 0.07, frame, 0, H / 2, 0));
  const ph = H / rows;
  const L = new Set(front === 3 ? (night ? ['0,3', '2,2', '1,1', '1,4', '2,0'] : []) : night ? ['1,1', '3,2', '2,4', '0,5', '4,5', '1,7', '3,7', '2,2', '4,0', '0,3', '3,5'] : ['3,2', '1,5', '4,6']), LS = new Set(front === 3 ? [] : night ? ['1,2', '2,5', '0,7', '3,3', '3,6'] : ['2,4']);
  for (let r = 0; r < rows; r++) { const y = ph * (r + 0.5);
    for (let c = 0; c < front; c++) { const w = (W - 0.12) / front; g.add(rb(w * 0.86, ph * 0.8, 0.06, 0.02, L.has(c + ',' + r) ? lit : glass[(c * 7 + r * 5) % 3], -W / 2 + 0.06 + w * (c + 0.5), y, D / 2 + 0.005)); }
    for (let c = 0; c < side; c++) { const w = (D - 0.12) / side, o = side === 2 ? +(c === 1 && r > 0) : c >= 3 - Math.floor(r / 2.4) && r < 8 ? 1 : 0; for (const s of [-1, 1]) g.add(rb(0.06, ph * (o ? 0.98 : 0.8), w * (o ? 1 : 0.86), 0.02, o ? or : LS.has(c + ',' + r) ? lit : glass[(c * 5 + r * 3) % 3], s * (W / 2 + 0.005), y, D / 2 - 0.06 - w * (c + 0.5))); } }
  const mint = new THREE.MeshStandardMaterial({ color: '#7ff5de', emissive: '#2fe0c0', emissiveIntensity: night ? 0.75 : 0.3, roughness: 0.25 });
  g.add(rb(W + 0.1, 0.2, D + 0.1, 0.06, mint, 0, H + 0.08, 0));
  g.add(rb(W + 0.16, 0.34, D + 0.2, 0.06, or, 0, 0.17, 0.02));
  return g;
}
function kid(id, { over = {}, smile = false, eye = 1.25, wave = false, pose } = {}) {
  const m = makeChibi({ ...CHIBI_BY_ID[id], ...over }), c = m.userData.chibi; c.t = 0.5; c.bl = 5; animChibi(c, 0, pose || 'idle');
  if (wave) { c.arms[1].rotation.z = 2.2; c.arms[1].rotation.x = -0.35; c.arms[1].position.x += .04; c.arms[1].scale.setScalar(1.15); }
  for (const e of c.eyes || []) { if (e.geometry.parameters.radius > 0.02) { e.scale.multiplyScalar(eye); } else { e.scale.multiplyScalar(eye * 1.25); e.position.x += 0.003; e.position.y += 0.004; e.position.z += 0.006; } }
  if (smile) { const f = c.faceP; const sh = new THREE.Shape(); sh.moveTo(-0.055, 0); sh.quadraticCurveTo(0, 0.012, 0.055, 0); sh.bezierCurveTo(0.055, -0.075, -0.055, -0.075, -0.055, 0);
    const wrap = (s, col, dz) => { const pts = s.getPoints(40), N = pts.length, K = 14, pos = [], idx = []; let cx = 0, cy = 0; for (const p of pts) { cx += p.x / N; cy += p.y / N; }
      for (let r = 0; r <= K; r++) for (const p of pts) { const x = cx + (p.x - cx) * r / K, y = cy + (p.y - cy) * r / K + f.my + 0.012, yy = (y - 0.23) / 0.96; pos.push(x, y, Math.sqrt(Math.max(0, 0.27 * 0.27 - (x / 1.04) ** 2 - yy * yy)) + dz); }
      for (let r = 0; r < K; r++) for (let q = 0; q < N; q++) { const a = r * N + q, b = r * N + (q + 1) % N; idx.push(a, a + N, b, b, a + N, b + N); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const k = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: col, side: 2 })); c.head.add(k); return k; };
    for (const k of c.faceM) if (k.geometry.type === 'TorusGeometry' && Math.abs(k.position.x) < 0.02 && k.position.y < f.ey - 0.05) k.visible = false;
    wrap(sh, '#8e2434', 0.003); const tg = new THREE.Shape(); tg.absellipse(0, -0.046, 0.028, 0.0125, 0, Math.PI * 2); wrap(tg, '#ff7f86', 0.006); }
  const face = new Set(c.faceM);
  m.traverse(o => { if (o.isMesh) { o.receiveShadow = !o.material.transparent && !face.has(o); if (face.has(o)) o.castShadow = false; if (o.material.color && o.material.color.getHexString() === 'f6d3b8') { o.material = new THREE.MeshPhysicalMaterial({ color: '#ffd2b0', roughness: .6, sheen: .4, sheenColor: '#ff9f7a', emissive: '#ff8a5c', emissiveIntensity: .13 }); } } });
  return m;
}
const S = {};
function base(env, key = '#fff4e2', ki = 2.4, kp = [-2.4, 4, 4.2], rim = '#ffffff', ri = 1.6, rp = [3, 2.4, -3], ei = 0.75, hm = 0.9) {
  const s = new THREE.Scene(); s.environment = softEnv(...env); s.environmentIntensity = ei;
  const k = new THREE.DirectionalLight(key, ki); k.position.set(...kp); k.castShadow = true; k.shadow.mapSize.set(4096, 4096); k.shadow.radius = 9; k.shadow.bias = -0.0004; k.shadow.normalBias = 0.012; s.add(new THREE.HemisphereLight('#ffffff', '#ffc9a8', hm)); Object.assign(k.shadow.camera, { left: -3, right: 3, top: 4, bottom: -2, near: 0.1, far: 16 }); s.add(k);
  const r = new THREE.DirectionalLight(rim, ri); r.position.set(...rp); s.add(r); return s;
}
const cam = (f, p, t) => { const c = new THREE.PerspectiveCamera(f, 1, 0.1, 60); c.position.set(...p); c.lookAt(...t); return c; };
// A. 주인공 얼굴 + 모리아홀
S.a = () => { const s = base(['#fff3dc', '#bfeaff', '#ffd9a8'], '#fff2dc', 2.2, [-2.2, 3.4, 4.4], '#fff', 2.2);
  s.background = bgTex(g => { grad(g, ['#7df0dc', '#22c3bd', '#0a8fa3'], 560, 380, 820); rays(g, 'rgba(255,255,255,.13)', 560, 420, 11, .1); });
  const m = kid('c-do', { smile: true, eye: 1.35, wave: true }); m.position.set(-0.08, 0, 0); m.rotation.set(0, 0.16, 0.07); s.add(m);
  const t = tower({ rows: 9 }); t.scale.setScalar(0.6); t.position.set(0.8, -0.2, -1.7); t.rotation.y = -0.55; t.traverse(o => { o.receiveShadow = false; }); s.add(t);
  return [s, cam(25, [0.05, 1.03, 3.3], [0.04, 1.0, 0])]; };
// 입체 글자
function word3(txt, mats, { depth = .16, bevel = .028, gap = .035, grad = null } = {}) {
  const g = new THREE.Group(); let x = 0;
  for (const ch of txt) { const P = new THREE.ShapePath();
    for (const [op, a] of G[ch].d) { if (op === 'moveTo') P.moveTo(...a[0]); else if (op === 'lineTo') P.lineTo(...a[0]); else if (op === 'curveTo') P.bezierCurveTo(...a[0], ...a[1], ...a[2]);
      else if (op === 'qCurveTo') for (let i = 0; i < a.length - 1; i++) { const e = i === a.length - 2 ? a[i + 1] : [(a[i][0] + a[i + 1][0]) / 2, (a[i][1] + a[i + 1][1]) / 2]; P.quadraticCurveTo(...a[i], ...e); }
      else if (op === 'closePath') P.currentPath.closePath(); }
    const area = P.subPaths.map(q => THREE.ShapeUtils.area(q.getPoints())), big = area.reduce((m, v) => Math.abs(v) > Math.abs(m) ? v : m, 0);
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(P.toShapes(big < 0 ? false : true), { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 8, curveSegments: 24 }), mats); m.position.x = x; if (grad) { const p = m.geometry.attributes.position, a = [], A = col(grad[0]), B = col(grad[1]); for (let i = 0; i < p.count; i++) { const c = B.clone().lerp(A, Math.min(1, Math.max(0, p.getY(i) / .7))); a.push(c.r, c.g, c.b); } m.geometry.setAttribute('color', new THREE.Float32BufferAttribute(a, 3)); } m.castShadow = m.receiveShadow = true; g.add(m); x += G[ch].w + gap; }
  const bb = new THREE.Box3().setFromObject(g), c = bb.getCenter(new THREE.Vector3()); for (const m of g.children) { m.position.x -= c.x; m.position.y -= bb.min.y; } g.userData.w = bb.max.x - bb.min.x; return g;
}
// B. 밤의 모리아홀 (캐릭터 없음)
S.b = (day = false, small = false, text = false) => { const s = day ? base(['#fff6e0', '#cfefff', '#ffe0b0'], '#fff3dc', 2.1, [-3, 4, 4], '#ffe9b0', 1.8, [3.4, 1.5, -1.2], 0.75, 0.8) : base(['#b9a6ff', '#5a4bd0', '#ff7aa8'], '#ffd9c2', 1.7, [-3, 4, 4], '#ff6fae', 3.2, [3.4, 1.5, -1.2], 0.8, 0.5);
  if (day) s.background = bgTex(g => { lin(g, ['#1e9bf0', '#4cc0fa', '#a6e6ff', '#e8faff']); g.fillStyle = 'rgba(255,240,150,.45)'; g.beginPath(); g.arc(800, 300, 172, 0, 7); g.fill(); g.fillStyle = '#ffd52e'; g.beginPath(); g.arc(800, 300, 130, 0, 7); g.fill();
    g.fillStyle = '#fff'; const cl = (x, y, k) => { for (const [a, c, q] of [[-70, 10, 42], [-15, -18, 62], [55, 2, 48]]) { g.beginPath(); g.arc(x + a * k, y + c * k, q * k, 0, 7); g.fill(); } g.beginPath(); g.roundRect(x - 112 * k, y + 2 * k, 215 * k, 50 * k, 25 * k); g.fill(); };
    cl(165, 235, 1); cl(120, 520, .62); cl(905, 520, .7); });
  else s.background = bgTex(g => { lin(g, ['#1c1259', '#4a24a0', '#c33f9c', '#ff8a5c']); g.fillStyle = '#ffe9a8'; g.beginPath(); g.arc(800, 300, 130, 0, 7); g.fill(); g.fillStyle = '#ffd76e'; for (const [x, y, r] of [[850, 270, 22], [870, 350, 28], [840, 215, 13]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    g.fillStyle = '#fff'; for (const [x, y, r] of [[150, 170, 9], [280, 330, 6], [90, 420, 7], [930, 480, 7], [560, 80, 7], [215, 70, 5], [900, 90, 6]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } });
  const t = tower({ night: !day, rows: small ? 5 : 9, front: small ? 3 : 5, side: small ? 2 : 4, H: 3.05, W: 1.45, D: 1.2 }); t.rotation.y = 0.62; s.add(t);
  const dc = { '#7a2fa8': '#ffb545', '#d9423c': '#e8483a', '#5a2ba0': '#ff8f6b', '#3d2590': '#ffd98a', '#8a2f96': '#8fd66b' };
  if (!small) for (const [x, z, h, w, c, q] of [[-1.55, -0.7, 1.05, .8, '#7a2fa8', .4], [-1.0, .75, .62, .62, '#d9423c', .6], [1.55, -.5, 1.25, .8, '#5a2ba0', .7], [1.3, .75, .5, .7, '#3d2590', .5], [-2.2, .2, .7, .8, '#3d2590', .5], [2.2, .2, .75, .8, '#8a2f96', .7]]) { const b = new THREE.Group(); b.add(rb(w, h, w, .05, std(day ? dc[c] : c, .6), 0, h / 2, 0)); const wm = day ? std('#e9fbff', .3) : new THREE.MeshStandardMaterial({ color: '#ffd76a', emissive: '#ffb92e', emissiveIntensity: .8 }); for (let i = 0; i < Math.floor(h / .27); i++) for (const k of [-1, 1]) if ((i * 3 + k + h * 10 | 0) % 3) { b.add(rb(w * .26, .13, .04, .015, wm, k * w * .22, .2 + i * .25, w / 2)); b.add(rb(.04, .13, w * .26, .015, wm, -w / 2, .2 + i * .25, k * w * .22)); } b.position.set(x, 0, z); b.rotation.y = q; s.add(b); }
  const f = new THREE.Mesh(new THREE.CircleGeometry(9, 60), std(day ? '#6fcf5a' : '#3a1c86', .8)); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; s.add(f);
  if (text) { const face = new THREE.MeshBasicMaterial({ vertexColors: true }), edge = std(day ? '#ff6a2b' : '#f0562f', .35), ink = std(day ? '#173a7a' : '#1b0d52', .5);
    const G2 = new THREE.Group(), a = word3('MORIAH', [face, edge], { depth: .15, bevel: .022, grad: day ? ['#ffffff', '#fff0c2'] : ['#fffbd6', '#ffb728'] }), b = word3('MORIAH', [ink, ink], { depth: .12, bevel: .062 });
    b.position.z = -.12; b.position.y = -.04; b.position.x = 0; G2.add(b, a);
    // 가운데가 낮고 양 끝이 큰 로고 모양
    for (const w of [a, b]) for (const m of w.children) { const box = new THREE.Box3().setFromObject(m), cx = (box.min.x + box.max.x) / 2, t = Math.abs(cx) / (a.userData.w / 2); m.scale.y = 1 + .24 * t * t; }
    const k = 2.72 / a.userData.w; G2.scale.set(k, k * 1.18, 1); G2.position.set(0, .13, 1.75); G2.rotation.x = -.05; s.add(G2); }
  return [s, cam(31, [0, 1.0, 7.9], [0, 1.6, 0])]; };
// C. 친구들
S.c = () => { const s = base(['#fff6e0', '#ffe6b0', '#ffb36b'], '#fff6e6', 2.1, [-2, 4, 4.4], '#fff', 2);
  s.background = bgTex(g => { grad(g, ['#ff9a5a', '#ff6a4d', '#e93f58'], 512, 400, 800); rays(g, 'rgba(255,255,255,.12)', 512, 560, 12, .13); });
  const add = (id, x, y, z, ry, rz, o, rx = 0) => { const m = kid(id, o); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); s.add(m); return m; };
  add('k-058', -0.41, 0.2, -0.3, 0.2, 0.13, { smile: true, eye: 1.35 }, -0.12); add('k-mile', 0.42, 0.2, -0.3, -0.2, -0.13, { smile: true, eye: 1.35 }); add('c-bear', 0, -0.14, 0.35, 0, 0, { eye: 1.4 });
  return [s, cam(25, [0, 1.0, 4.45], [0, 0.9, 0])]; };
// D. M 건물
S.d = () => { const s = base(['#ffffff', '#cfe6ff', '#9fc0ff'], '#fff6e8', 2.3, [-2.6, 4, 4.6], '#9fd0ff', 2);
  s.background = bgTex(g => { grad(g, ['#4f8dff', '#2f5cf0', '#2433b8'], 480, 360, 820); });
  const sh = new THREE.Shape(); [[-1.2, 0], [-1.2, 2.1], [-.72, 2.1], [0, 1.1], [.72, 2.1], [1.2, 2.1], [1.2, 0], [.62, 0], [.62, 1.2], [0, .4], [-.62, 1.2], [-.62, 0]].forEach(([x, y], i) => i ? sh.lineTo(x, y) : sh.moveTo(x, y));
  const M = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .62, bevelEnabled: true, bevelSize: .07, bevelThickness: .07, bevelSegments: 10 }), [std('#fff7ea', .45), std('#ffc22e', .45)]); M.castShadow = M.receiveShadow = true; const g = new THREE.Group(); M.position.z = -.31; g.add(M);
  const lit = std('#2fb6e8', .15, { clearcoat: 1 }), y2 = std('#ffc22e', .4); for (const sx of [-1, 1]) for (let i = 0; i < 5; i++) for (const k of [-1, 1]) g.add(rb(.19, .22, .06, .035, (i * 2 + k + sx) % 5 === 0 ? y2 : lit, sx * .91 + k * .125, .42 + i * .34, .385));
  g.rotation.set(0, -.36, 0); s.add(g);
  const m = kid('c-do', { smile: true, eye: 1.35, pose: 'jump' }); m.scale.setScalar(1.75); { const A = m.userData.chibi.arms; A[0].rotation.set(-.3, 0, -2.45); A[1].rotation.set(-.3, 0, 2.45); } m.position.set(0.02, .9, -.02); m.rotation.y = -.1; s.add(m);
  return [s, cam(27, [0, 1.7, 7.4], [0.0, 1.45, 0])]; };
S.e = () => S.b(true); S.f = () => S.b(false, true); S.g = () => S.b(true, true);
S.h = () => S.b(false, false, true); S.i = () => S.b(true, false, true);
window.shot = (k, px, zoom = 1) => { R.setPixelRatio(1); R.setSize(px, px); const [s, c] = S[k](); c.zoom = zoom; c.updateProjectionMatrix(); R.render(s, c); return R.domElement.toDataURL('image/png'); };
window.ready = true;
