/* v457: 알바 복장 — 편의점 조끼 · 배달 가방 어깨끈을 몸 모양(보통 · 원피스 · 튜닉 · 곰 · 펭귄 · 잠바)에 맞춰 입히기 */
import * as THREE from 'three';
import { INK } from './job450-art.js?v=461';

const memo = {}, once = (k, f) => memo[k] ||= f(), PI = Math.PI;

/* 몸통 치수: cy 가운데 높이 · R 가로 반지름 · sy/sz 세로와 앞뒤 비율 · bot 밑단 · low(y) 아래쪽 반지름 */
export function fit450(c) {
  const o = c.opt || {}, jk = !!c._eq?.jkt, t = o.animal === 'bear' ? 'b' : o.animal === 'penguin' ? 'p' : o.dress ? 'd' : o.tunic ? 't' : 'n', k = t + (jk ? 1 : 0);
  return once('fit' + k, () => {
    const [cy, r, sy, sz, bot, kj] = { b: [.36, .24, 1.1, .95, .17, 1.07], p: [.37, .25, 1.15, .95, .17, 1.06], d: jk ? [.37, .2, 1.1, 1, .2, 1.17] : [.32, .205, .88, 1, .2, 1], t: [.36, .2, 1.12, .85, .25, 1.12], n: [.36, .2, 1.12, .85, .17, 1.08] }[t];
    const R = r * (jk ? kj : t === 't' ? 1.1 : 1), cone = t === 'd' ? y => .27 - (y - .15) / .34 * .14 : t === 't' ? y => y < .27 ? .235 - (y - .07) * .3 : 0 : () => 0;
    const rad = y => Math.max(R * Math.sqrt(Math.max(.02, 1 - ((y - cy) / (R * sy)) ** 2)), cone(y));
    return { k, cy, R, sy, sz, bot, rad }; });
}

/* 조끼 그림: 앞 지퍼 · 이름표 · 주머니 · 등 글씨 (가로 한 바퀴, 앞 가운데가 1/4 자리) */
const cloth = D => once('cloth', () => {
  const t = D.canvasTex(1024, 512, (c, W, H) => {
    const F = W * .25, B = W * .75, f = p => `900 ${p}px "Noto Sans KR","Malgun Gothic",sans-serif`, txt = (s, x, y, p, col) => { c.save(); c.translate(x, y); c.scale(.62, 1); c.font = f(p); c.fillStyle = col; c.fillText(s, 0, 0); c.restore(); };
    c.fillStyle = '#1268ad'; c.fillRect(0, 0, W, H); c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let i = 0; i < 5000; i++) { c.fillStyle = `rgba(${i % 2 ? '255,255,255' : '0,20,50'},.035)`; c.fillRect(Math.random() * W, Math.random() * H, 2, 3); }
    c.fillStyle = '#0d4f88'; c.fillRect(0, 0, W, 78); c.fillRect(0, H - 40, W, 40);
    c.fillStyle = '#34c9e2'; c.fillRect(0, 78, W, 13); c.fillStyle = '#f4f8fb'; c.fillRect(0, 91, W, 6); c.fillRect(0, H - 46, W, 6);
    c.fillStyle = '#0a3d6b'; c.fillRect(F - 8, 0, 16, H); c.fillStyle = '#c9d6df'; for (let y = 6; y < H; y += 13) c.fillRect(F - 3, y, 6, 7); c.fillRect(F - 6, 122, 12, 30);
    for (const s of [-1, 1]) { const x = F + s * 82; c.fillStyle = '#0f5c9b'; c.fillRect(x - 46, 312, 92, 122); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 2; c.setLineDash([7, 5]); c.strokeRect(x - 42, 316, 84, 114); c.setLineDash([]); c.fillStyle = '#34c9e2'; c.fillRect(x - 46, 312, 92, 12); }
    c.fillStyle = 'rgba(0,20,50,.35)'; c.fillRect(F - 131, 172, 96, 64); c.fillStyle = '#fbfdfe'; c.fillRect(F - 134, 168, 96, 64); c.fillStyle = '#34c9e2'; c.fillRect(F - 134, 168, 96, 15); txt('점원', F - 86, 209, 38, '#17405f');
    txt('STAFF', B, 214, 104, '#f4f8fb'); txt('편의점', B, 298, 50, '#7fe3f3'); });
  t.anisotropy = 4; return new THREE.MeshStandardMaterial({ map: t, roughness: .82, side: THREE.DoubleSide }); });

export function vest450(D, c) {
  const f = fit450(c);
  const geo = once('vest' + f.k, () => {
    const N = 48, M = 14, P = [], U = [], I = [], y0 = f.bot, y1 = .515, off = .013;
    for (let j = 0; j <= M; j++) { const v = j / M, y = y0 + (y1 - y0) * v, r = (y < f.cy ? Math.max(f.rad(y), f.R * (.9 + .1 * v)) : f.rad(y)) + off;
      for (let i = 0; i <= N; i++) { const u = i / N, a = (u - .25) * PI * 2; P.push(Math.sin(a) * r, y, Math.cos(a) * (r * f.sz + off * (1 - f.sz))); U.push(u, v); } }
    for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
    const n = g.attributes.normal; for (let j = 0; j <= M; j++) { const a = j * (N + 1), b = a + N, x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = Math.hypot(x, y, z); n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l); }
    return g; });
  const m = new THREE.Mesh(geo, cloth(D)); m.castShadow = true; m.userData.k = f.k; return m;
}

/* 어깨끈: 등에서 어깨를 넘어 가슴을 지나 겨드랑이 아래로 돌아감 */
export function straps450(c) {
  const f = fit450(c);
  const geo = once('strap' + f.k, () => [-1, 1].map(s => {
    const x = f.R * .52, q = Math.sqrt(1 - .52 * .52), e = .008, b = f.R * f.sy * q + e, d = f.R * f.sz * q + e, L = [];
    for (let a = 165; a >= -5; a -= 17) { const t = a * PI / 180; L.push(new THREE.Vector3(s * x, f.cy + b * Math.sin(t), d * Math.cos(t))); }
    for (const [a, y] of [[52, -.05], [75, -.075], [100, -.09], [130, -.1], [150, -.1]]) { const t = a * PI / 180, r = f.rad(f.cy + y) + e; L.push(new THREE.Vector3(s * Math.sin(t) * r, f.cy + y, Math.cos(t) * r * f.sz)); }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L), 40, .015, 6); }));
  const g = new THREE.Group(), mt = once('ink', () => new THREE.MeshStandardMaterial({ color: INK, roughness: .8 })); for (const k of geo) { const m = new THREE.Mesh(k, mt); m.castShadow = true; g.add(m); } g.userData.k = f.k; return g;
}

/* 입고 있는 동안만 겹치는 것을 숨기고, 벗으면 되돌리기 */
export function cover450(obj, c, kind) {
  const L = kind === 'vest' ? c.bodyG.children.filter(k => k.userData.under) : [], e = c._eq?.bpk; if (kind === 'bag' && e) L.push(e);
  for (const k of L) k.visible = false;
  if (!obj.userData.cov) { obj.userData.cov = 1; obj.addEventListener('removed', () => { const jk = !!c._eq?.jkt; for (const k of c.bodyG.children) if (k.userData.under) k.visible = !jk; if (c._eq?.bpk) c._eq.bpk.visible = true; }); }
}
