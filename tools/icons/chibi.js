import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const jobGear=()=>{};
const CHIBI_MAT = {};
const chibiM = (c, r = 0.62, extra) => { const k = c + r + (extra ? JSON.stringify(extra) : ''); if (!CHIBI_MAT[k]) { CHIBI_MAT[k] = new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: r, metalness: 0 }, extra || {})); CHIBI_MAT[k].userData.shared = true; } return CHIBI_MAT[k]; };
const CHIBI_GEO = {};
const cGeo = (k, f) => CHIBI_GEO[k] || (CHIBI_GEO[k] = f(), CHIBI_GEO[k].userData.shared = true, CHIBI_GEO[k]);
/* ── v367: 👓 안경 — 눈높이에 맞춰 쓰고 · 😷 마스크를 쓰면 렌즈 아래쪽이 마스크 위에 살짝 얹혀요 (안경이 마스크 속으로 파묻히지 않게) ── */
// 머리 기준 좌표: 눈 y 0.25 · x ±0.09 · 얼굴 앞 z 0.262 (머리 구 반지름 0.27 · 가로 1.04배) · 귀 x ±0.275, y 0.22
const GL367 = { Y: 0.25, Z: 0.283, TILT: -0.3, DZ: 0.004,
  build(col = '#2a2a2e') { const g = new THREE.Group(), fm = chibiM(col, 0.3), fr = new THREE.Group(); g.userData.gls367 = 1; g.userData.hs355 = 1; fr.userData.gls367F = 1; g.add(fr);
    for (const s of [-1, 1]) { const r = new THREE.Mesh(cGeo('gl367r', () => new THREE.TorusGeometry(0.054, 0.0085, 8, 28)), fm); r.position.set(s * 0.092, 0, 0); r.rotation.y = s * 0.22; fr.add(r);
      const t = new THREE.Mesh(cGeo('gl367t' + s, () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(s * 0.143, 0.004, -0.012), new THREE.Vector3(s * 0.2, 0.006, -0.05), new THREE.Vector3(s * 0.268, 0.008, -0.12), new THREE.Vector3(s * 0.292, 0.006, -0.18), new THREE.Vector3(s * 0.282, -0.012, -0.215)]), 24, 0.006, 6, false)), fm); g.add(t); }
    const b = new THREE.Mesh(cGeo('gl367b', () => new THREE.TorusGeometry(0.022, 0.006, 6, 12, Math.PI)), fm); b.position.set(0, 0.008, 0.004); fr.add(b);
    g.position.set(0, this.Y, this.Z); g.traverse(m => { if (m.isMesh) { m.castShadow = true; m.userData.chibi = true; } }); return g; },
  // 마스크를 썼으면 렌즈를 경첩 축으로 기울여 아래쪽이 마스크 위로 오게
  fit(C) { if (!C?.head) return; const m = (C._wr || '').includes('m');
    for (const k of C.head.children) if (k.userData.gls367) { k.position.z = this.Z + (m ? this.DZ : 0); for (const f of k.children) if (f.userData.gls367F) f.rotation.x = m ? this.TILT : 0; } } };
const chibiText = (t, col = '#3a2f28') => { const k = 'txt:' + t + col; if (!CHIBI_MAT[k]) { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d');
  g.fillStyle = col; g.font = `900 ${t.length > 2 ? 74 : 104}px "Pretendard", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 128, 70);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; CHIBI_MAT[k] = new THREE.MeshStandardMaterial({ map: tx, transparent: true, roughness: 0.9, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }); CHIBI_MAT[k].userData.shared = true; } return CHIBI_MAT[k]; };
// 냠냠이: 입 양옆이 부푼 얼굴 (모프 타깃 — 볼이 얼굴과 한 덩어리로 부풀고 줄어듦)
const puffW = (x, y, z) => { let w = 0; for (const s of [-1, 1]) { const dx = x - s * 0.14, dy = y + 0.075, dz = Math.min(0, z - 0.17); w += Math.exp(-(dx * dx + dy * dy * 1.4 + dz * dz) / (2 * 0.05 * 0.05)); } return Math.min(1, w); };
function puffHeadGeo() {
  const g = new THREE.SphereGeometry(0.27, 44, 32), P = g.attributes.position, n = P.count, d = new Float32Array(n * 3), v = new THREE.Vector3();
  for (let i = 0; i < n; i++) { v.fromBufferAttribute(P, i); let w = 0;
    w = puffW(v.x, v.y, v.z);
    const k = 0.045 * w / v.length(); d[i * 3] = v.x * k; d[i * 3 + 1] = v.y * k; d[i * 3 + 2] = v.z * k; }
  const g2 = g.clone(), P2 = g2.attributes.position; for (let i = 0; i < n; i++) P2.setXYZ(i, P.getX(i) + d[i * 3], P.getY(i) + d[i * 3 + 1], P.getZ(i) + d[i * 3 + 2]); g2.computeVertexNormals();
  const N = g.attributes.normal, N2 = g2.attributes.normal, dn = new Float32Array(n * 3); for (let i = 0; i < n; i++) { dn[i * 3] = N2.getX(i) - N.getX(i); dn[i * 3 + 1] = N2.getY(i) - N.getY(i); dn[i * 3 + 2] = N2.getZ(i) - N.getZ(i); }
  g.morphAttributes.position = [new THREE.BufferAttribute(d, 3)]; g.morphAttributes.normal = [new THREE.BufferAttribute(dn, 3)]; g.morphTargetsRelative = true; g2.dispose(); return g;
}
function makeChibi(o) {
  const M = chibiM;
  const root = new THREE.Group(), bodyG = new THREE.Group(); root.add(bodyG);
  const add = (par, geo, m, x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) => { const k = new THREE.Mesh(geo, m); k.position.set(x, y, z); k.scale.set(sx, sy, sz); k.rotation.set(rx, ry, rz); k.castShadow = true; par.add(k); return k; };
  const S = (r, w = 22, h = 16) => cGeo('s' + r + w, () => new THREE.SphereGeometry(r, 72, 48)), C = (r, l) => cGeo('c' + r + l, () => new THREE.CapsuleGeometry(r, l, 16, 40));
  const hemi = (r, a) => cGeo('h' + r + a, () => new THREE.SphereGeometry(r, 96, 40, 0, Math.PI * 2, 0, Math.PI * a));
  const tor = (r, t, arc = Math.PI * 2) => cGeo('t' + r + t + arc, () => new THREE.TorusGeometry(r, t, 24, 80, arc));
  const skin = M(o.skin || '#f6d3b8', 0.7), cloth = M(o.cloth || '#888'), dark = M('#2a1f1a', 0.4);
  const legs = [], arms = []; let puffM = null;
  const animal = o.animal, fur = animal ? M(o.fur, 0.85) : null, belly = animal ? M(o.belly, 0.85) : null;
  // 다리 (엉덩이 축)
  for (const s of [-1, 1]) { const p = new THREE.Group(); p.position.set(s * 0.075, 0.2, 0); bodyG.add(p); legs.push(p);
    if (animal === 'penguin') add(p, S(0.07), M('#f29a2e', 0.6), 0, -0.17, 0.05, 1, 0.45, 1.5);
    else { add(p, C(animal ? 0.075 : 0.065, 0.1), animal ? fur : M(o.pants || o.cloth), 0, -0.09, 0); if (!animal) add(p, S(0.075), M(o.shoes || '#3b3b3e', 0.5), 0, -0.165, 0.03, 1, 0.55, 1.35); if (o.kneepad) add(p, S(0.072), M(o.kneepad, 0.5), 0, -0.085, 0.035, 1, 0.85, 0.7); if (o.sandal) for (const y of [-0.15, -0.12]) add(p, cGeo('sstrap', () => new THREE.BoxGeometry(0.11, 0.014, 0.05)), M('#4a2f1c', 0.7), 0, y, 0.045); } }
  // 몸통
  if (animal === 'bear') { add(bodyG, S(0.24), fur, 0, 0.36, 0, 1, 1.1, 0.95); add(bodyG, S(0.15), belly, 0, 0.34, 0.12, 1, 1.15, 0.6); }
  else if (animal === 'penguin') { add(bodyG, S(0.25), M('#26304a', 0.6), 0, 0.37, 0, 1, 1.15, 0.95); add(bodyG, S(0.18), M('#f6f6f4', 0.7), 0, 0.35, 0.09, 1, 1.15, 0.7); }
  else if (o.dress) add(bodyG, cGeo('dress', () => new THREE.CylinderGeometry(0.13, 0.27, 0.34, 24)), cloth, 0, 0.32, 0);
  else add(bodyG, S(0.2), cloth, 0, 0.36, 0, 1, 1.12, 0.85);
  const uA = bodyG.children.length;   // v165: 잠바를 입으면 숨길 옷 장식 (앞치마 · 넥타이 · 조끼 · 정장 · 가방끈 · 셔츠 글씨)
  if (o.apron) { const am = M(o.apron, 0.8); add(bodyG, cGeo('apr', () => new THREE.BoxGeometry(0.3, 0.32, 0.02)), am, 0, 0.33, 0.165); for (const s of [-1, 1]) add(bodyG, cGeo('aps', () => new THREE.BoxGeometry(0.03, 0.12, 0.02)), am, s * 0.1, 0.52, 0.15, 1, 1, 1, 0.2); }
  if (o.tie && !o.suit) { add(bodyG, cGeo('shirtV', () => new THREE.CylinderGeometry(0.06, 0.0, 0.2, 3)), M('#f4f4f2', 0.6), 0, 0.47, 0.165, 1, 1, 0.2, -0.15, 0, Math.PI); add(bodyG, cGeo('tie', () => new THREE.BoxGeometry(0.04, 0.18, 0.02)), M(o.tie, 0.5), 0, 0.43, 0.18, 1, 1, 1, -0.15); }
  if (o.vest) add(bodyG, S(0.205), M(o.vest, 0.85), 0, 0.37, 0.005, 1, 1.05, 0.86);
  const uB = bodyG.children.length;
  if (o.scarf) add(bodyG, tor(0.19, 0.045), M(o.scarf, 0.8), 0, 0.55, 0, 1, 1, 1, Math.PI / 2);
  // 팔 (어깨 축)
  for (const s of [-1, 1]) { const p = new THREE.Group(); p.position.set(s * 0.19, 0.5, 0); p.rotation.z = s * 0.45; bodyG.add(p); arms.push(p);
    if (animal === 'penguin') add(p, S(0.06), M('#26304a', 0.6), s * 0.02, -0.12, 0, 0.5, 1.6, 0.9);
    else { add(p, C(animal ? 0.06 : 0.052, 0.14), animal ? fur : cloth, 0, -0.1, 0); add(p, S(0.055), animal ? fur : skin, 0, -0.21, 0.01); } }
  if (o.cup) { const cupG = new THREE.Group(); cupG.position.set(0, -0.22, 0.06); arms[1].add(cupG); add(cupG, cGeo('cup', () => new THREE.CylinderGeometry(0.045, 0.038, 0.1, 14)), M('#ffffff', 0.4), 0, 0.02, 0); add(cupG, cGeo('cupt', () => new THREE.CylinderGeometry(0.047, 0.047, 0.015, 14)), M('#6b4a2e', 0.5), 0, 0.075, 0);
    // v113: 팔을 들어도 컵은 늘 똑바로 (팔 회전을 따라 기울지 않게 — 그릴 때 몸 방향 기준으로 다시 세우기)
    const up = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), off = new THREE.Vector3();
    for (const me of cupG.children) me.onBeforeRender = () => { cupG.getWorldPosition(up); root.getWorldQuaternion(q); root.getWorldScale(sc); off.copy(me.position).multiply(sc).applyQuaternion(q); me.matrixWorld.compose(off.add(up), q, sc); }; }
  // 머리 (목 축)
  const head = new THREE.Group(); head.position.set(0, 0.55, 0); bodyG.add(head); const hy = (y) => y - 0.55;
  if (animal === 'bear') { add(head, S(0.28, 28, 20), fur, 0, hy(0.78), 0, 1.05, 0.95, 1); for (const s of [-1, 1]) { add(head, S(0.085), fur, s * 0.19, hy(1.0), -0.02, 1, 1, 0.6); add(head, S(0.05), belly, s * 0.19, hy(1.0), 0.025, 1, 1, 0.4); } add(head, S(0.1), belly, 0, hy(0.73), 0.24, 1.2, 0.85, 0.7); add(head, S(0.035), dark, 0, hy(0.77), 0.32, 1.3, 1, 0.8); }
  else if (animal === 'penguin') { add(head, S(0.27, 28, 20), M('#26304a', 0.6), 0, hy(0.78), 0, 1.05, 0.96, 1); add(head, S(0.2), M('#f6f6f4', 0.7), 0, hy(0.74), 0.1, 1.05, 0.95, 0.8); add(head, cGeo('beak', () => new THREE.ConeGeometry(0.045, 0.09, 12)), M('#f29a2e', 0.5), 0, hy(0.74), 0.3, 1, 1, 1, Math.PI / 2); }
  else { const hm = add(head, o.puff ? cGeo('headPuff', puffHeadGeo) : S(0.27, 28, 20), skin, 0, hy(0.78), 0, 1.04, 0.96, 1); if (o.puff) puffM = hm; for (const s of [-1, 1]) add(head, S(0.06), skin, s * 0.275, hy(0.77), 0, 0.6, 1, 1); }
  const hair = M(o.hair || '#3b2a22', 0.55);
  // v61: 머리 덮개 — 앞쪽 끝선은 눈썹 위(눈 중심 +0.07), 뒤쪽은 목덜미까지 (a·π ± tilt)
  const hcap = (r, sx = 1.04, sy = 1, sz = 1.02, y = 0.8, z = -0.015) => add(head, hemi(r, 0.515), hair, 0, hy(y), z, sx, sy, sz, -0.29);
  const bangs = (r, n = 9, w = 0.7) => { for (let i = 0; i < n; i++) { const f = i / (n - 1) * 2 - 1, ph = f * w; add(head, C(0.03, 0.02), hair, Math.sin(ph) * r * 0.93, hy(0.8) + 0.094 - Math.abs(f) * 0.01, Math.cos(ph) * r * 0.93 - 0.03, 1, 1, 0.5, -0.4, ph, 0); } };
  if (o.hairStyle === 'short') hcap(0.285);
  if (o.hairStyle === 'bob' || o.hairStyle === 'long') { hcap(0.295, 1.08, 1.05, 1.04, 0.8, -0.02); bangs(0.3, 10, 0.8); add(head, S(0.23), hair, 0, hy(0.7), -0.11, 1.15, 0.9, 0.72); for (const s of [-1, 1]) add(head, C(0.09, o.hairStyle === 'long' ? 0.34 : 0.18), hair, s * 0.25, hy(o.hairStyle === 'long' ? 0.58 : 0.64), -0.06); if (o.hairStyle === 'long') add(head, S(0.24), hair, 0, hy(0.66), -0.12, 1.05, 1.2, 0.6); }
  if (o.hairStyle === 'bun') { hcap(0.29, 1.05, 1.02, 1.03, 0.8, -0.02); bangs(0.29, 8, 0.6); add(head, S(0.11), hair, 0, hy(1.1), -0.06); }
  if (o.hairStyle === 'pony') { hcap(0.29, 1.05, 1.02, 1.03, 0.8, -0.02); bangs(0.29, 8, 0.6); add(head, C(0.07, 0.2), hair, 0, hy(0.82), -0.3, 1, 1, 1, 0.6); add(head, S(0.035), M('#e2556a', 0.5), 0, hy(0.92), -0.27); }
  if (o.hairStyle === 'curly') { add(head, hemi(0.285, 0.5), hair, 0, hy(0.81), -0.01, 1.04, 1, 1.02, -0.2); const R = rng(o.seed || 3); for (let i = 0; i < 16; i++) { const a = R() * Math.PI * 2, b = R() * 0.9; add(head, S(0.07), hair, Math.cos(a) * Math.sin(b) * 0.27, hy(0.82) + Math.cos(b) * 0.25, Math.sin(a) * Math.sin(b) * 0.27 - 0.03); } }
  if (o.hairStyle === 'part28') { hcap(0.287); add(head, S(0.15), hair, -0.025, hy(0.8) + 0.165, 0.135, 1.45, 0.36, 1.0, 0.55, 0, 0.1);   // 2:8 가르마 — 넓은 쪽 볼륨 + 가르마 선
    add(head, C(0.006, 0.12), M('#0d0907', 0.7), 0.095, hy(0.8) + 0.262, 0.03, 1, 1, 1, Math.PI / 2, 0, 0); }
  if (o.hairStyle === 'elder') { for (const s of [-1, 1]) add(head, S(0.1), M('#efefef', 0.8), s * 0.24, hy(0.8), -0.08, 0.6, 0.8, 1.1); for (const s of [-1, 1]) add(head, S(0.05), M('#e4e4e4', 0.8), s * 0.035, hy(0.735), 0.255, 1, 0.45, 0.5); }
  const hat0 = head.children.length; if (o.beanie) { add(head, hemi(0.29, 0.5), M(o.beanie, 0.9), 0, hy(0.86), 0, 1.04, 1.05, 1.02, -0.22); add(head, tor(0.282, 0.042), M('#fff7ee', 0.9), 0, hy(0.87), 0, 1.04, 1.02, 1, Math.PI / 2 - 0.22); add(head, S(0.075), M('#fff7ee', 0.95), 0, hy(1.15), 0); }
  if (o.cap) { const cm = M(o.cap, 0.6), cy = hy(0.84);   // v61: 야구모자 — 챙 · 띠 · 꼭지 단추
    add(head, hemi(0.29, 0.5), cm, 0, cy, 0, 1.04, 1.04, 1.02, -0.2);
    add(head, tor(0.29, 0.016), M(o.capBand || '#ffffff', 0.6), 0, cy, 0, 1.04, 1.02, 1, Math.PI / 2 - 0.2);
    add(head, S(0.032, 12, 8), cm, 0, cy + 0.295, -0.06);
    const br = add(head, cGeo('brim2', () => new THREE.CylinderGeometry(0.2, 0.2, 0.03, 72, 1, false, -Math.PI / 2, Math.PI)), cm, 0, cy + 0.055, 0.2, 1, 1, 1, 0.26);
    add(br, cGeo('brimE', () => new THREE.TorusGeometry(0.2, 0.016, 16, 64, Math.PI)), cm, 0, 0, 0, 1, 1, 1, Math.PI / 2, 0, 0); }
  for (let i = hat0; i < head.children.length; i++) head.children[i].userData.hat = 1;   // v280: 원래 모자 (산타모자 쓰면 숨겨요)
  if (o.glasses) head.add(GL367.build('#3a3a3a'));   // v367: 눈높이 안경 (마스크 쓰면 마스크 위에 얹혀요)
  // v59: 모리아 친구들 소품
  const hand = (arm) => { const g = new THREE.Group(); g.position.set(0, -0.23, 0.03); arm.add(g); return g; };
  const accent = M(o.acc || '#cdbd9f', 0.5), deep = M(o.deep || '#bfae90');
  if (o.hairStyle === 'spiky') { hcap(0.285); const up = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < 11; i++) { const a = -Math.PI * 0.95 + i / 10 * Math.PI * 1.9, b = 0.35 + (i % 2) * 0.28, d = new THREE.Vector3(Math.sin(b) * Math.sin(a), Math.cos(b), Math.sin(b) * Math.cos(a));
      const k = new THREE.Mesh(cGeo('spk', () => new THREE.ConeGeometry(0.06, 0.15, 10)), hair); k.position.set(0, hy(0.8), -0.01).addScaledVector(d, 0.27); k.quaternion.setFromUnitVectors(up, d); k.castShadow = true; head.add(k); } }
  if (o.hairStyle === 'bowl') { add(head, hemi(0.3, 0.53), hair, 0, hy(0.8), -0.015, 1.07, 1.06, 1.06, -0.32); for (let i = -2; i <= 2; i++) add(head, C(0.022, 0.05), hair, i * 0.055, hy(0.9), 0.255 - Math.abs(i) * 0.012, 1, 1, 0.7, -0.5); }
  if (o.hairStyle === 'buzz') add(head, hemi(0.28, 0.45), hair, 0, hy(0.8), -0.01, 1.04, 1, 1.02, -0.25);
  if (o.tufts) { for (const s of [-1, 1]) add(head, C(0.075, 0.12), hair, s * 0.255, hy(0.68), -0.05, 1, 1, 0.9, 0, 0, s * 0.15); add(head, C(0.06, 0.12), hair, 0, hy(0.66), -0.27, 1, 1, 1, -0.5); }
  const hb0 = head.children.length;
  if (o.headband) {  const hb = M(o.headband, 0.8); add(head, tor(0.262, 0.034), hb, 0, hy(0.89), -0.015, 1.05, 1.02, 1.02, Math.PI / 2 - 0.2); add(head, S(0.04), hb, 0, hy(0.84), -0.275); for (const s of [-1, 1]) add(head, C(0.02, 0.1), hb, s * 0.035, hy(0.77), -0.29, 1, 1, 0.6, 0.35, 0, s * 0.25); }
  for (let i = hb0; i < head.children.length; i++) head.children[i].userData.hat = 1;
  if (o.duck) { hcap(0.29, 1.05, 1.02, 1.03, 0.8, -0.02);
    const bill = M('#f29a2e', 0.45); add(head, S(0.07), bill, 0, hy(0.715), 0.262, 1.25, 0.36, 0.95); add(head, S(0.055), bill, 0, hy(0.69), 0.25, 1.0, 0.3, 0.85);
    for (const s of [-1, 1]) add(head, S(0.1), hair, s * 0.285, hy(0.7), -0.02, 0.42, 1.15, 0.85, 0, 0, s * 0.35); add(head, S(0.06), hair, 0, hy(1.06), -0.02, 1, 0.8, 1); add(head, S(0.05), hair, 0.05, hy(1.08), -0.03, 0.8, 0.7, 0.8); }
  if (o.tunic) { const tm = M(o.cloth, 0.8), hem = M(o.deep, 0.8);   // v61: 목동 튜닉
    add(bodyG, cGeo('tunicS', () => new THREE.CylinderGeometry(0.175, 0.235, 0.2, 24, 1, true)), tm, 0, 0.17, 0);
    add(bodyG, tor(0.233, 0.016), hem, 0, 0.075, 0, 1, 1, 1, Math.PI / 2);
    const belt = M('#5a3a22', 0.7); add(bodyG, tor(0.18, 0.022), belt, 0, 0.27, 0, 1, 0.86, 1, Math.PI / 2); for (let i = 0; i < 6; i++) add(bodyG, S(0.02, 8, 6), belt, Math.sin(-0.5 + i * 0.2) * 0.18, 0.27 + (i % 2 ? 0.008 : -0.008), Math.cos(-0.5 + i * 0.2) * 0.155);
    add(bodyG, S(0.028), belt, 0.06, 0.265, 0.16); for (const d of [0, 1]) add(bodyG, C(0.012, 0.06), belt, 0.06 + d * 0.025, 0.21, 0.165, 1, 1, 1, 0.1, 0, d ? -0.2 : 0.15);
    const sg = new THREE.Group(); sg.userData.under = 1; sg.position.set(0, 0.4, 0); sg.rotation.z = 0.62; bodyG.add(sg); add(sg, tor(0.2, 0.038), M(o.sash || '#e8dcc0', 0.9), 0, 0, 0, 1, 0.86, 1, Math.PI / 2); }
  const uC = bodyG.children.length;
  if (o.band) { add(bodyG, tor(0.18, 0.024), accent, 0, 0.27, 0, 1, 0.86, 1, Math.PI / 2); add(bodyG, tor(0.152, 0.022), accent, 0, 0.21, 0, 1, 0.86, 1, Math.PI / 2); }
  if (o.suit) {   // v61: 정장 — 셔츠 · 칼라 · 피크드 라펠 · 넥타이 · 행커치프 · 주머니 · 단추
    const shirt = M('#fbfaf6', 0.55), lap = deep;
    add(bodyG, cGeo('shirtV2', () => new THREE.CylinderGeometry(0.08, 0.0, 0.24, 3)), shirt, 0, 0.455, 0.158, 1, 1, 0.22, -0.18, 0, Math.PI);
    for (const s of [-1, 1]) add(bodyG, cGeo('collar', () => new THREE.BoxGeometry(0.05, 0.03, 0.015)), shirt, s * 0.03, 0.535, 0.15, 1, 1, 1, -0.3, 0, s * 0.55);
    if (o.tie) { const tm = M(o.tie, 0.45); add(bodyG, S(0.024, 12, 8), tm, 0, 0.525, 0.172, 1.1, 0.9, 0.7); add(bodyG, cGeo('tie2', () => new THREE.CylinderGeometry(0.014, 0.034, 0.15, 4)), tm, 0, 0.44, 0.18, 1, 1, 0.35, -0.2, Math.PI / 4, 0); add(bodyG, cGeo('tieTip', () => new THREE.ConeGeometry(0.034, 0.03, 4)), tm, 0, 0.352, 0.198, 1, 1, 0.35, Math.PI - 0.2, Math.PI / 4, 0); }
    for (const s of [-1, 1]) { add(bodyG, cGeo('lapel2', () => new THREE.BoxGeometry(0.05, 0.22, 0.02)), lap, s * 0.062, 0.43, 0.158, 1, 1, 1, -0.2, s * 0.25, s * 0.32); add(bodyG, cGeo('peak', () => new THREE.BoxGeometry(0.045, 0.028, 0.02)), lap, s * 0.105, 0.52, 0.14, 1, 1, 1, -0.2, s * 0.4, -s * 0.5);
      add(bodyG, S(0.075), cloth, s * 0.165, 0.5, 0, 1.15, 0.6, 1); add(bodyG, cGeo('flap', () => new THREE.BoxGeometry(0.075, 0.016, 0.02)), lap, s * 0.105, 0.27, 0.142, 1, 1, 1, 0, s * 0.6, 0); }
    add(bodyG, cGeo('placket', () => new THREE.BoxGeometry(0.008, 0.12, 0.01)), lap, 0.006, 0.27, 0.168, 1, 1, 1, -0.25);
    for (const y of [0.33, 0.27]) add(bodyG, S(0.013, 10, 8), M('#151515', 0.3), 0.018, y, 0.17 - (0.33 - y) * 0.15);
    add(bodyG, cGeo('hank', () => new THREE.ConeGeometry(0.022, 0.035, 3)), shirt, 0.105, 0.43, 0.152, 1, 1, 0.5, 0, 0.6, 0); add(bodyG, cGeo('pock', () => new THREE.BoxGeometry(0.06, 0.012, 0.02)), lap, 0.105, 0.413, 0.15, 1, 1, 1, 0, 0.6, 0);
    for (const a of arms) add(a, tor(0.05, 0.013), shirt, 0, -0.18, 0, 1, 1, 1, Math.PI / 2); }
  const uD = bodyG.children.length;
  if (o.bible) { const bk = M('#1b1816', 0.45), gold = M('#d8b04a', 0.35, { metalness: 0.4 });   // v63: 왼팔로 가슴에 품은 성경책 (표지 십자가가 앞)
    const bg = new THREE.Group(); bg.position.set(0.075, 0.36, 0.205); bg.rotation.set(-0.12, -0.25, 0.12); bodyG.add(bg);
    add(bg, cGeo('bibleC', () => new RoundedBoxGeometry(0.17, 0.22, 0.055, 2, 0.012)), bk, 0, 0, 0); add(bg, cGeo('bibleP', () => new THREE.BoxGeometry(0.16, 0.205, 0.04)), gold, -0.008, 0, 0);
    add(bg, cGeo('crossV', () => new THREE.BoxGeometry(0.014, 0.08, 0.006)), gold, 0, 0.015, 0.029); add(bg, cGeo('crossH', () => new THREE.BoxGeometry(0.05, 0.014, 0.006)), gold, 0, 0.03, 0.029); }
  const uE = bodyG.children.length;
  if (o.bag) { add(bodyG, cGeo('strap', () => new THREE.BoxGeometry(0.026, 0.46, 0.014)), deep, 0.01, 0.37, 0.17, 1, 1, 1, -0.12, 0, 0.62); add(bodyG, cGeo('pouch', () => new RoundedBoxGeometry(0.11, 0.09, 0.05, 2, 0.02)), accent, 0.15, 0.24, 0.12, 1, 1, 1, 0, 0.5); }
  const deco = (t, par, y, r, h) => { const k = new THREE.Mesh(cGeo('dc' + r + h, () => new THREE.CylinderGeometry(r, r, h, 20, 1, true, -0.5, 1.0)), chibiText(t, o.textC)); k.position.y = y; par.add(k); return k; };
  if (o.shirtText) deco(o.shirtText, bodyG, 0.37, 0.178, 0.13);
  for (const [a, b] of [[uA, uB], [uC, uD], [uE, bodyG.children.length]]) for (const k of bodyG.children.slice(a, b)) k.userData.under = 1;
  if (o.capText) { const dc = deco(o.capText, head, hy(0.95), 0.281, 0.09); dc.rotation.x = -0.36; dc.userData.hat = 1; }
  if (o.ball) { const bl = add(root, S(0.11), M('#e07a2e', 0.7), 0.27, 0.11, 0.1); for (const [rx, rz] of [[0, 0], [Math.PI / 2, 0], [0, Math.PI / 2]]) add(bl, tor(0.11, 0.006), dark, 0, 0, 0, 1, 1, 1, rx, 0, rz); }
  if (o.stone) add(hand(arms[1]), S(0.055), M('#9a958c', 0.8), 0, -0.02, 0.02);
  if (o.mirror) { const g = hand(arms[0]); g.rotation.set(0.2, 0, 0.45); add(g, tor(0.08, 0.018), accent, 0, -0.14, 0.02, 1, 1, 1, 0, Math.PI / 2); add(g, cGeo('mglass', () => new THREE.CircleGeometry(0.072, 20)), chibiM('#dfe6ea', 0.15, { metalness: 0.7, side: THREE.DoubleSide }), 0, -0.14, 0.02, 1, 1, 1, 0, Math.PI / 2); add(g, C(0.016, 0.06), accent, 0, -0.03, 0.02); }
  if (o.ring) { const g = hand(arms[1]); const dg = new THREE.Group(); dg.position.set(0, -0.07, 0.02); dg.rotation.y = Math.PI / 2; g.add(dg); const arc = Math.PI * 2 - 0.9;   // 한 입 베어 문 도넛
    add(dg, tor(0.085, 0.032, arc), M('#d9a066', 0.7), 0, 0, 0, 1, 1, 1, 0, 0, Math.PI / 2 + 0.45); add(dg, tor(0.085, 0.026, arc - 0.1), M('#ff8fb1', 0.35), 0, 0, 0.01, 1, 1, 1, 0, 0, Math.PI / 2 + 0.5);
    for (const a of [Math.PI / 2 + 0.45, Math.PI / 2 - 0.45]) add(dg, S(0.03, 12, 8), M('#f3dcb0', 0.8), Math.cos(a) * 0.085, Math.sin(a) * 0.085, 0, 0.6, 0.6, 1); }
  const spark = [];
  if (o.sparkle) for (const [x, y, z, k] of [[0.36, 1.1, 0.04, 1], [-0.37, 0.62, 0.08, 0.6]]) { const st = add(head, cGeo('star', () => { const sh = new THREE.Shape(); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, r = i % 2 ? 0.022 : 0.075; i ? sh.lineTo(Math.sin(a) * r, Math.cos(a) * r) : sh.moveTo(0, r); } return new THREE.ShapeGeometry(sh); }), chibiM('#ffd34d', 0.4, { side: THREE.DoubleSide, emissive: '#ffb800', emissiveIntensity: 0.6 }), x, hy(y), z, k, k, k); st.userData.k = k; spark.push(st); }
  // 얼굴
  const f0 = head.children.length;   // v270: 얼굴 메시 범위 (아플 때 표정 바꾸기)
  const fz = animal ? 0.255 : 0.262, ey = hy(0.8), eyes = [];
  if (o.happy) for (const s of [-1, 1]) add(head, tor(0.03, 0.009, Math.PI), dark, s * 0.09, ey - 0.01, fz);
  else if (o.eyes === 'dot') for (const s of [-1, 1]) add(head, S(0.027, 14, 10), dark, s * 0.088, ey, fz - 0.006, 0.9, 1.15, 0.5);
  else for (const s of [-1, 1]) { eyes.push(add(head, S(0.032, 14, 10), dark, s * 0.09, ey, fz - 0.005, 0.85, 1.1, 0.5), add(head, S(0.01, 8, 6), M('#ffffff', 0.2), s * 0.09 + 0.01, ey + 0.015, fz + 0.012)); }
  if (o.brows === 'worry') for (const s of [-1, 1]) add(head, C(0.008, 0.045), dark, s * 0.09, ey + 0.065, fz - 0.012, 1, 1, 0.6, 0, 0, s * (Math.PI / 2 - 0.35));
  const mc = M('#b0524a', 0.6), my = hy(0.71);
  if (animal || o.mouth === 'none') {}
  else if (o.mouth === 'stuffed') { add(head, S(0.016, 12, 8), mc, 0, my - 0.004, fz + 0.004, 1.35, 0.7, 0.45); add(head, tor(0.009, 0.0045, Math.PI), mc, -0.009, my - 0.03, fz - 0.004, 1, 1, 1, 0, 0, Math.PI); add(head, tor(0.009, 0.0045, Math.PI), mc, 0.009, my - 0.03, fz - 0.004); }
  else if (o.mouth === 'w') for (const s of [-1, 1]) add(head, tor(0.016, 0.007, Math.PI), mc, s * 0.016, my, fz - 0.004, 1, 1, 1, 0, 0, Math.PI);
  else if (o.mouth === 'o') add(head, S(0.02, 12, 8), mc, 0, my - 0.005, fz - 0.007, 0.9, 1.15, 0.4);
  else if (o.mouth === 'grin') add(head, hemi(0.03, 0.5), mc, 0, my + 0.008, fz - 0.012, 1.1, 0.8, 0.45, Math.PI);
  else if (o.mouth === 'frown') add(head, tor(0.026, 0.008, Math.PI), mc, 0, my - 0.025, fz - 0.004);
  else if (o.mouth === 'teeth') { add(head, cGeo('mtb', () => new THREE.BoxGeometry(0.08, 0.032, 0.01)), mc, 0, my, fz - 0.002); add(head, cGeo('mtw', () => new THREE.BoxGeometry(0.068, 0.02, 0.01)), M('#fbf7ef'), 0, my, fz + 0.002); for (const s of [-1, 1]) add(head, cGeo('mtt', () => new THREE.BoxGeometry(0.005, 0.02, 0.01)), mc, s * 0.017, my, fz + 0.004); }
  else add(head, tor(0.03, 0.008, Math.PI), mc, 0, my, fz - 0.004, 1, 1, 1, 0, 0, Math.PI);
  if (!o.noBlush) for (const s of [-1, 1]) add(head, S(0.04, 12, 8), M('#ff8f9a', 0.9, { transparent: true, opacity: 0.7 }), s * (o.puff ? 0.14 : 0.16), o.puff ? hy(0.705) : hy(0.73), o.puff ? 0.262 : fz - 0.035, 1.2, 0.75, 0.3, 0, s * 0.5);
  const faceM = head.children.slice(f0), faceP = { ey, my, fz, nose: hy(0.755), top: hy(1.05) };
  root.scale.setScalar(o.scale || 1.35);                                       // 키 약 1.5m (카운터 · 의자와 맞춤)
  root.userData.chibi = { opt: o, bodyG, head, legs, arms, t: Math.random() * 10, ph: 0, cupArm: !!o.cup, spark, puffM, eyes, hug: !!o.bible, faceM, faceP, animal };
  if (o.job) jobGear(root.userData.chibi, o.job);   // v277: 직업 소품
  return root;
}
// 동작: idle · walk · run · sit · wave · jump · serve(주문 받기) · hold(컵 들기)
function animChibi(c, dt, mode, speed = 0) {
  if (c._gs) { c._gs = 0; c.bodyG.rotation.y = 0; for (const h of c._hm || []) h && h.scale.setScalar(1); for (const a of c.arms) a.scale.set(1, 1, 1); }   // v272: 쥐었던 손 크기 되돌리기
  c.t += dt; const t = c.t, [lL, lR] = c.legs, [aL, aR] = c.arms;
  let bob = Math.sin(t * 2.2) * 0.006, sway = 0, legA = 0, armA = 0, aLz = -0.45, aRz = 0.45, aLx = 0, aRx = 0, lx = 0, by = 0, lean = 0, hx = 0, hz = Math.sin(t * 0.9) * 0.04;
  if (mode === 'walk' || mode === 'run') { c.ph += dt * (mode === 'run' ? 14 : 4 + speed * 1.6); const s = Math.sin(c.ph); legA = s * (mode === 'run' ? 0.9 : 0.6); armA = s * (mode === 'run' ? 0.9 : 0.55); bob = Math.abs(Math.cos(c.ph)) * (mode === 'run' ? 0.05 : 0.03); sway = s * 0.06; lean = mode === 'run' ? 0.18 : 0.05; hz = -sway*.44;
    const run=mode==='run';
    legA*=.94+.06*Math.cos(c.ph*2);
    bob+=.004*Math.sin(c.ph*2+.4);
    hx=.018*Math.sin(c.ph*2);lean+=(run?.024:.012)*Math.sin(c.ph*2);
  }
  if (mode === 'sit') { lx = -1.45; by = -0.17; aLx = aRx = -0.5; aLz = -0.25; aRz = 0.25; }
  if (mode === 'jump') { lx = -0.5; aLz = -2.2; aRz = 2.2; }
  if (mode === 'wave') { aRz = 2.6 + Math.sin(t * 9) * 0.35; hz = 0.12; }
  if (mode === 'serve') { aRx = -0.9 + Math.sin(t * 1.5) * 0.15; aRz = 0.2; hx = 0.1 + Math.sin(t * 0.8) * 0.05; }
  if (mode === 'hold' || (c.cupArm && mode !== 'walk' && mode !== 'run')) { aRx = -1.1; aRz = 0.15; }
  if (c.eyes && c.eyes.length) { c.bl = (c.bl ?? 1 + Math.random() * 4) - dt; const k = c.bl < 0.13 || c.shut ? 0.12 : 1; if (c.bl < 0) c.bl = 2.2 + Math.random() * 4; for (const e of c.eyes) { e.userData.sy ??= e.scale.y; e.scale.y = e.userData.sy * k; } }   // 눈 깜빡임
  if (c.puffM) c.puffM.morphTargetInfluences[0] = mode === 'run' ? 0.85 : 0.8 + Math.max(0, Math.sin(t * 6.5)) * 0.25;   // 우물우물
  if (c.spark) c.spark.forEach((s, i) => { s.scale.setScalar(s.userData.k * (0.8 + 0.3 * Math.sin(t * 3 + i * 2))); s.rotation.z = Math.sin(t * 0.8 + i) * 0.4; });
  if (c.hug) { aRx = -1.25; aRz = -1.0; }
  if (c.carry) { armA = 0; aLx = aRx = -1.05; aLz = -0.15; aRz = 0.15; }   // v277: 상자 안고 걷기   // 성경책을 품은 왼팔은 흔들지 않음
  lL.rotation.x = legA + lx; lR.rotation.x = -legA + lx;
  aL.rotation.x = -armA + aLx; aR.rotation.x = (c.hug ? 0 : armA) + aRx; aL.rotation.z = aLz; aR.rotation.z = aRz;
  c.bodyG.position.y = bob + by; c.bodyG.rotation.z = sway; c.bodyG.rotation.x = lean; c.head.rotation.x = hx; c.head.rotation.z = hz;
}
const CHIBI_SET = [
  // v60: 모리아 친구들 (컬러) — 남자
  ['k-david', '다윗', { clay: true, grp: '모리아 친구들 · 남자', cloth: '#8a5a34', deep: '#5e3b20', pants: '#f2cdb0', hair: '#3b2a22', hairStyle: 'spiky', headband: '#7a5232', tunic: true, sash: '#eadfc6', mouth: 'w', stone: true, shoes: '#7a5232', sandal: true }],
  ['k-pastor', '목사님', { clay: true, cloth: '#2c3446', pants: '#2c3446', deep: '#20273a', hair: '#231b17', hairStyle: 'part28', suit: true, tie: '#1f8a5b', bible: true, mouth: 'grin', shoes: '#141416' }],
  ['k-mirror', '거울왕자', { clay: true, cloth: '#8e6bd6', pants: '#f3f1ec', hair: '#5a3a26', hairStyle: 'bowl', acc: '#e3b341', mouth: 'o', mirror: true, sparkle: true, scarf: '#f2c230', shoes: '#6b4fb0' }],
  ['k-058', 'K-058맨', { clay: true, cloth: '#f4f4f2', pants: '#3a5c8a', hair: '#2b2420', cap: '#e0473c', capText: 'K!', textC: '#ffffff', shoes: '#e0473c' }],
  ['k-sport', '운동대장', { clay: true, cloth: '#2a6fb0', pants: '#2a6fb0', hair: '#2b2420', hairStyle: 'buzz', mouth: 'frown', brows: 'worry', shirtText: '58', textC: '#ffffff', ball: true, shoes: '#f2f2f2' }],
  // 여자
  ['k-line', '라인이', { clay: true, grp: '모리아 친구들 · 여자', cloth: '#7fc8c2', pants: '#3a5c8a', hair: '#5a3a26', cap: '#ff8fb1', tufts: true, mouth: 'o', kneepad: '#ff8fb1', shoes: '#f2f2f2' }],
  ['k-duck', '오리', { clay: true, cloth: '#ffe27a', pants: '#ffe27a', hair: '#ffd23f', duck: true, shirtText: '오리', mouth: 'none', shoes: '#f29a2e' }],
  ['k-yum', '냠냠이', { clay: true, cloth: '#ff9e7a', pants: '#f2e3c6', hair: '#3b2420', hairStyle: 'bob', mouth: 'stuffed', puff: true, ring: true, shoes: '#c9726e' }],
  ['k-mile', '마일이', { clay: true, cloth: '#f2a7b5', pants: '#5a5470', hair: '#6b3e26', hairStyle: 'long', bag: true, acc: '#c27a5a', deep: '#8a5a3a', shoes: '#c9726e' }],
  // 기존 친구들
  ['c-min', '민준', { grp: '컬러 친구들', cloth: '#4a7bd0', pants: '#2f3a4a', hair: '#2b2420', hairStyle: 'short' }],
  ['c-seo', '서연', { cloth: '#f2a7b5', dress: true, hair: '#3b2420', hairStyle: 'bob', shoes: '#c9726e' }],
  ['c-do', '도윤', { cloth: '#e0473c', pants: '#3a5c8a', beanie: '#f2c230', shoes: '#f2f2f2' }],
  ['c-ji', '지우', { cloth: '#ffd75e', pants: '#6b8fd6', hair: '#5a3a26', hairStyle: 'pony', happy: true }],
  ['c-joon', '서준', { cloth: '#2b3550', pants: '#2b3550', tie: '#8a2430', hair: '#1d1a19', hairStyle: 'short', shoes: '#1d1d1f' }],
  ['c-ha', '하윤', { cloth: '#9ad1b5', dress: true, hair: '#6b3e26', hairStyle: 'long', shoes: '#f2f2f2', happy: true }],
  ['c-hj', '하준', { cloth: '#f3f1ec', pants: '#3a3e45', apron: '#2f5a46', hair: '#5a3a26', hairStyle: 'short', cup: true, happy: true }],
  ['c-ms', '민서', { cloth: '#c9b5e8', pants: '#5a5470', hair: '#2a2220', hairStyle: 'bun', glasses: true }],
  ['c-jh', '지호', { cloth: '#7fb84a', pants: '#3d3a36', cap: '#2a6fb0', hair: '#2b2420', hairStyle: 'short' }],
  ['c-jm', '지민', { cloth: '#f7f2e8', pants: '#c27a5a', hair: '#8a5a3a', hairStyle: 'curly', seed: 7 }],
  ['c-gp', '할아버지', { cloth: '#e9e2d2', vest: '#8a6b4a', pants: '#6b6457', hairStyle: 'elder', glasses: true, happy: true, skin: '#f1cdb0' }],
  ['c-bear', '곰돌이', { animal: 'bear', fur: '#a06b43', belly: '#e8cfae', scarf: '#2fa39a' }],
  ['c-peng', '펭이', { animal: 'penguin', scarf: '#e2556a', beanie: '#e2556a' }],
];
const CHIBI_BY_ID = Object.fromEntries(CHIBI_SET.map(([id, , o]) => [id, o]));
export { makeChibi, animChibi, CHIBI_BY_ID, chibiM };
