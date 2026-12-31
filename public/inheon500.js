// v500: 인헌길 동쪽 (초원옥 맞은편, 현장 사진) — 한솔내과 · 인헌연세약국의 둥근 모퉁이 건물, 붕어싸롱, 똥머리 헤어가 있는 붉은 벽돌집, 약국 옆 횟집
// 골목(alley440.js)과 같은 덩어리로 합쳐 그려요. 자리는 모두 STREET500에 있으니, 가게를 옮기거나 키울 때는 여기부터 고치세요.
import * as THREE from 'three';

/* XW: 가게 앞면의 x · 나머지는 z (북 → 남). 붕어싸롱은 단층집 한 채라 안쪽(x 97 → 102)에 매장을 지을 자리가 비어 있어요 */
export const STREET500 = { XW: 96.95, R: 1.6, south: -27.8,
  pharm: { z0: -46.6, z1: -41 }, salon: { z0: -41, z1: -36.4, x2: 102, z: -38.7, H: 4.7 }, brick: { z0: -36.4, z1: -27.8, x2: 102 } };
const H2 = Math.PI / 2, PI = Math.PI, SANS = '"Noto Sans KR","Malgun Gothic",sans-serif';

/* 붕어빵 한 마리 (머리가 왼쪽) */
function fish(c, x, y, s, col = '#d98a2e', line = '#8a4a14') {
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = col; c.strokeStyle = line; c.lineWidth = .07; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(-1, .02); c.bezierCurveTo(-.8, -.62, .1, -.66, .52, -.14); c.lineTo(1, -.46); c.quadraticCurveTo(.84, 0, 1, .46); c.lineTo(.52, .14); c.bezierCurveTo(.1, .66, -.8, .62, -1, .02); c.fill(); c.stroke();
  c.beginPath(); c.arc(-.66, -.1, .07, 0, 7); c.fillStyle = line; c.fill(); c.beginPath(); c.arc(-.62, 0, .34, -.9, .9); c.stroke();
  for (const [a, b] of [[-.12, -.18], [-.12, .18], [.14, 0], [.14, -.3], [.14, .3], [.36, 0]]) { c.beginPath(); c.arc(a, b, .13, -1.2, 1.2); c.stroke(); } c.restore();
}

/* k: 골목을 짓는 도구 모음 (alley440.js) */
export function buildInheon500(k) {
  const { K, G, OX, OZ, ANG, SA, CA, HALF, T, V, win, ac, pipe, pot, wall, toL, shop436, ext, plats, floor, nightGlow, std, mats, low } = k, { XW, R, pharm, salon, brick, south } = STREET500;
  const Y = .17, Cx = XW + R, Cz = pharm.z0, zAt = (x, v) => OZ + (x - OX) * SA / CA + v / CA, PHI = PI - Math.atan2(CA, SA);   // PHI: 둥근 모퉁이가 도는 각도
  const W2L = new THREE.Matrix4().makeRotationY(ANG).multiply(new THREE.Matrix4().makeTranslation(-OX, 0, -OZ)), M4 = () => new THREE.Matrix4();
  const at = (z, fn, x = XW, y = Y) => { K.M = W2L.clone().multiply(M4().makeRotationY(-H2).setPosition(x, y, z)); fn(); K.M = M4(); };   // p = 오른쪽(남쪽), out = 길 쪽

  /* ---------- 간판 한 장 ---------- */
  const AW = 2048, AH = 1024, cv = document.createElement('canvas'); cv.width = AW; cv.height = AH; const cx = cv.getContext('2d'); let ax = 2, ay = 2, ah = 0;
  const cell = (w, h, ppm, draw, bg) => { w = Math.round(w * ppm); h = Math.round(h * ppm); if (ax + w + 2 > AW) { ax = 2; ay += ah + 4; ah = 0; } if (ay + h > AH) console.warn('[alley440] inheon500 atlas'); const x = ax, y = ay; cx.save(); cx.beginPath(); cx.rect(x, y, w, h); cx.clip(); cx.translate(x, y); cx.textAlign = 'center'; cx.textBaseline = 'middle'; if (bg) { cx.fillStyle = bg; cx.fillRect(0, 0, w, h); } draw(cx, w, h); cx.restore(); ax += w + 4; ah = Math.max(ah, h); return [x / AW, 1 - (y + h) / AH, (x + w) / AW, 1 - y / AH]; };
  const quad = (uv, w, h, x, y, z, r = 0, key = 'sg5') => { const p = new THREE.PlaneGeometry(w, h), a = p.attributes.uv; for (let i = 0; i < 4; i++) a.setXY(i, a.getX(i) ? uv[2] : uv[0], a.getY(i) ? uv[3] : uv[1]); K.add(key, p, '#fff', x, y, z, r); };
  const sign = (w, h, p, y, out, ppm, bg, draw, key) => quad(cell(w, h, ppm, draw, bg), w, h, p, y, out, 0, key);
  /* 둥근 모퉁이를 감싸는 띠. f: 0(길 쪽) → 1(골목 쪽). uv를 주면 그림, 없으면 색 */
  const bend = (key, r, y0, y1, f0, f1, col, uv, n = low ? 8 : 14) => { const pos = [], nor = [], tex = [], v = (f, y) => { const a = f * PHI, nx = -Math.cos(a), nz = -Math.sin(a); pos.push(Cx + nx * r, y, Cz + nz * r); nor.push(nx, 0, nz); const q = (f1 - f) / (f1 - f0); uv ? tex.push(uv[0] + (uv[2] - uv[0]) * q, y === y0 ? uv[1] : uv[3]) : tex.push(-f * PHI * r / 2, y / 2); };
    for (let i = 0; i < n; i++) { const a = f0 + (f1 - f0) * i / n, b = f0 + (f1 - f0) * (i + 1) / n; v(b, y0); v(a, y0); v(a, y1); v(b, y0); v(a, y1); v(b, y1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(tex, 2)); K.M = W2L.clone(); K.add(key, g, col || '#fff'); K.M = M4(); };
  /* 띠의 윗면 · 아랫면 */
  const lip = (r0, r1, y, f0, f1, col, up = 1, n = low ? 8 : 14) => { const pos = []; const P = (f, r) => [Cx - Math.cos(f * PHI) * r, y, Cz - Math.sin(f * PHI) * r]; for (let i = 0; i < n; i++) { const a = f0 + (f1 - f0) * i / n, b = f0 + (f1 - f0) * (i + 1) / n, q = [P(a, r0), P(a, r1), P(b, r1), P(a, r0), P(b, r1), P(b, r0)]; (up > 0 ? q : q.reverse()).forEach(p => pos.push(...p)); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.computeVertexNormals(); K.M = W2L.clone(); K.add('s', g, col); K.M = M4(); };
  /* 1층 유리 앞면: 골목의 front와 같은 틀 */
  const shop = (z, p0, p1, o, x = XW) => { const w = p1 - p0, p = (p0 + p1) / 2, s = o.sill, h = o.h, y = s + h / 2; K.box(w, h, .03, '#3b4a50', p, y, .012, 'gw'); if (s > .04) K.box(w + .08, s, .12, o.base || '#6d6a65', p, s / 2, .03);
    if (o.kind) { const [u, v] = toL(x - .045, z + p); shop436({ g: G, x: u, y: Y + y, z: v, rot: ANG - H2, w: w - .04, h: h - .03, sill: Math.max(.05, s), head: .3, d: o.d || 4.6, kind: o.kind, title: o.title, items: o.items, seed: o.seed, ...(o.more || {}) }); }
    for (const q of o.bars) K.box(.06, h + .06, .1, o.frame, p0 + w * q, y, .07); K.box(w + .08, .09, .11, o.frame, p, s + h, .07).box(w, .06, .1, o.frame, p, s + .03, .07); };

  // ═════════ 바닥: 보도블록 · 경계석 · 노란 점자블록 ═════════
  { const e = PHI, P = [[94.9, south], [XW + .12, south], [XW + .12, Cz], [Cx, Cz], [Cx - Math.cos(e) * R, Cz - Math.sin(e) * R], [94.9, zAt(94.9, HALF)]], g = new THREE.ShapeGeometry(new THREE.Shape(P.map(([x, z]) => new THREE.Vector2(x, -z)))).rotateX(-H2), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 1.1, uv.getY(i) / 1.1); K.M = W2L.clone(); K.add('walk', g, '#e9e6e0', 0, Y, 0);
    K.box(.16, .17, Math.abs(south - zAt(94.9, HALF)), '#b9b7b1', 94.9, .095, (south + zAt(94.9, HALF)) / 2); for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) K.box(.29, .02, .29, '#d9a92c', 95.25 + j * .3, Y + .008, -46.6 + i * .3, 'line'); K.M = M4();
    plats.push({ x1: 94.92, x2: 99, z1: -49.7, z2: south, f: (x, z) => z > zAt(x, HALF) - .1 ? floor(x) + Y : -1e9 }); }

  // ═════════ 1) 한솔내과 · 인헌연세약국 (화강석 4층, 둥근 모퉁이) ═════════
  const GR = '#aaa9a6', DK = '#74716d', H = 13;
  { const pts = [], n = low ? 8 : 12; pts.push([XW, pharm.z1]); for (let i = 0; i <= n; i++) { const a = PHI * i / n; pts.push([Cx - Math.cos(a) * R, Cz - Math.sin(a) * R]); } const x6 = OX + 5.6 * CA - HALF * SA, z6 = OZ + 5.6 * SA + HALF * CA; pts.push([x6, z6], [104, -46], [104, pharm.z1]); wall(pts.map(p => toL(...p)), -.3, H, 'wpanel', GR, 2, '#6c8f7a');
    for (const [r, a, b, c] of [[R + .1, H - .12, H + .14, '#5b5d60'], [R + .05, .1, .42, DK]]) { bend('s', r, a, b, 0, 1, c); lip(R - .1, r, b, 0, 1, c); lip(R - .1, r, a, 0, 1, c, -1); } }
  const zc = (pharm.z0 + pharm.z1) / 2, W = pharm.z1 - pharm.z0, L = -W / 2, r2 = W / 2;
  /* 골목 쪽으로 남은 벽(1m)까지 간판을 이어 감음 */
  const [ue] = toL(Cx - Math.cos(PHI) * R, Cz - Math.sin(PHI) * R), wrap = (y0, y1, t, col, lit) => { const y = (y0 + y1) / 2, h = y1 - y0; bend(lit || 's', R + t, y0, y1, 0, 1, col); lip(R - .1, R + t, y1, 0, 1, '#8d8f92'); lip(R - .1, R + t, y0, 0, 1, '#8d8f92', -1); K.M = M4().makeRotationY(PI).setPosition((ue + 5.6) / 2, 0, HALF); K.box(5.6 - ue, h, t + .1, col, 0, y, t / 2 - .05, lit || 's'); K.M = M4(); };
  wrap(Y + 2.95, Y + 4.4, .3, '#f3f3ee'); wrap(Y + 6.05, Y + 7.45, .24, '#3b3f8f'); wrap(H - .12, H + .14, .1, '#5b5d60');
  const pharmText = (c, w, h, s, a) => { c.fillStyle = '#f7f7f2'; c.fillRect(0, 0, w, h); const px = h * .5; c.font = `900 ${px}px ${SANS}`; const cw = [...s].map(ch => c.measureText(ch).width * a), tot = cw.reduce((x, y) => x + y, 0), cross = s.length > 4 ? px * 1.02 : 0; let x = (w - tot - cross) / 2; if (cross) { c.fillStyle = '#cf120c'; const q = px * .8, m = h * .53; c.fillRect(x, m - q * .16, q, q * .32); c.fillRect(x + q * .34, m - q / 2, q * .32, q); x += cross; } [...s].forEach((ch, i) => { const red = ch === '약'; T(c, ch, x + cw[i] / 2, h * .53, red ? px * 1.12 : px, red ? '#cf120c' : '#0a7ea8'); x += cw[i]; }); };
  bend('sl5', R + .305, Y + 2.99, Y + 4.36, .02, .98, 0, cell(3.4, 1.37, 100, (c, w, h) => pharmText(c, w, h, '연세약국', 1.02)));
  const hansol = (c, w, h, k2) => { c.fillStyle = '#3b3f94'; c.fillRect(0, 0, w, h); c.fillStyle = '#c9b64a'; c.fillRect(0, h * .94, w, h * .06); [...'한솔내과'].forEach((ch, i) => T(c, ch, w * (.5 + (i - 1.5) * k2), h * .47, h * .58, '#f1f0f7')); };
  bend('sg5', R + .245, Y + 6.08, Y + 7.42, .02, .98, 0, cell(3.3, 1.34, 100, (c, w, h) => hansol(c, w, h, .235)));
  // 둥근 창 (2 · 3 · 4층)
  for (const [y0, y1] of [[4.75, 5.85], [8, 9.3], [10.6, 11.9]]) { bend('g', R + .02, Y + y0, Y + y1, .2, .8, '#5d8a8c'); for (const [a, b] of [[y0 - .08, y0], [y1, y1 + .08]]) bend('s', R + .05, Y + a, Y + b, .19, .81, '#3d4245'); for (const f of [.2, .4, .6, .8]) { const a = f * PHI; K.M = W2L.clone().multiply(M4().makeRotationY(-H2 - a).setPosition(Cx - Math.cos(a) * (R + .03), Y, Cz - Math.sin(a) * (R + .03))); K.box(.06, y1 - y0, .06, '#3d4245', 0, (y0 + y1) / 2, 0); K.M = M4(); } }
  // 모퉁이 기둥: 파란 세로 글씨 · 어두운 문
  bend('g', R + .02, Y + .42, Y + 2.8, .3, .62, '#2d3639'); for (const [f0, s] of [[.1, '처방조제전문'], [.7, '건강상담환영']]) bend('sg5', R + .03, Y + .45, Y + 2.85, f0, f0 + .14, 0, cell(.46, 2.4, 80, (c, w, h) => V(c, s, w / 2, 24, h - 22, 23, '#f3f7fb'), '#2f6fb4'), 3);
  at(zc, () => {
    // 간판: 약국(불 켜진 흰 판) · 내과(남보라)
    K.box(W, 1.45, .4, '#f3f3ee', 0, 3.675, .1).box(W, 1.4, .34, '#3b3f8f', 0, 6.75, .07).box(W + .1, .26, .2, '#5b5d60', .05, H - Y + .01, 0); sign(W - .08, 1.37, 0, 3.675, .305, 125, 0, (c, w, h) => pharmText(c, w, h, '인헌연세약국', 1.03), 'sl5'); sign(W - .08, 1.34, 0, 6.75, .245, 110, 0, (c, w, h) => hansol(c, w, h, .19));
    // 2층 창을 채운 내과 안내판
    K.box(4.5, 1.3, .08, '#3a3f44', .15, 5.3, .03); for (const [p, w, d] of [[-1, 2.1, (c, w, h) => T(c, '한솔내과', w / 2, h * .52, h * .52, '#2b57a8')], [1.28, 2.1, (c, w, h) => { T(c, '환자를 가족처럼', w / 2, h * .24, h * .2, '#4b5560', 700); T(c, '내과 전문의', w / 2, h * .63, h * .34, '#23303c'); }]]) { sign(w, .86, p, 5.46, .085, 110, '#eef3f6', d); K.box(w, .3, .03, '#4a5e66', p, 4.86, .06, 'gw'); }
    win(-.55, 8.6, 2.2, 1.35, { f: '#3d4245', sill: '#8d8b87' }); win(-.4, 11.2, 1.8, 1.35, { f: '#3d4245', sill: '#8d8b87' });
    // 오른쪽 유리 계단실 (위가 둥근 유리)
    K.box(1.5, 5.4, .16, '#6f9ba0', 1.75, 10.5, .06, 'g'); for (const p of [1, 1.9, 2.5]) K.box(.07, 5.6, .1, '#d5d8d8', p, 10.6, .12); for (const y of [7.8, 9.4, 11, 12.6]) K.box(1.56, .07, .1, '#d5d8d8', 1.75, y, .12); K.add('g', new THREE.CylinderGeometry(1, 1, 1.5, 14, 1, false, H2, H2), '#8fb6ba', 1.75, 13.18, -.86, [0, 0, H2]); K.box(1.56, .07, .07, '#d5d8d8', 1.75, 13.24, .12);
    // 옆으로 나온 빈 흰 간판
    K.box(.2, 4, .85, '#eceae4', 2.66, 7.6, .55).box(.05, .05, .3, '#55585b', 2.66, 9, .1).box(.05, .05, .3, '#55585b', 2.66, 6.2, .1);
    // 1층: 화강석 기둥 · 매장 · 창 포스터 · 유리문
    for (const [p, w] of [[L + .42, .84], [r2 - .26, .52]]) K.box(w, 2.95, .2, DK, p, 1.47, .04, 'wpanel'); K.box(W, .16, .5, '#8f8b85', 0, .06, .1);
    shop(zc, L + .86, r2 - .54, { sill: .3, h: 2.5, kind: 'pharmacy', title: '인헌연세약국', items: ['처방조제', '일반의약품', '상담'], seed: 500, frame: '#c9ccca', bars: [0, .345, .69, .845, 1], d: 5 }); K.box(3.9, .05, .06, '#fff6de', .16, 2.72, .16, 'e');
    const pw = 2.82, pc = L + .9 + pw / 2;
    sign(pw, 1.0, pc, 1.92, .055, 125, '#dcebf3', (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#9fc7e2'); g.addColorStop(.62, '#e6eef0'); g.addColorStop(.63, '#7da35b'); g.addColorStop(1, '#5c8843'); c.fillStyle = g; c.fillRect(0, 0, w, h); T(c, '무릎엔 붙이는', w * .42, h * .24, h * .15, '#24507c', 800); T(c, '시원한 파스', w * .42, h * .48, h * .24, '#1d3f6b'); c.fillStyle = '#26435f'; c.beginPath(); c.arc(w * .13, h * .36, h * .1, 0, 7); c.fill(); c.fillRect(w * .085, h * .47, w * .09, h * .36); for (let i = 0; i < 6; i++) { const x = w * (.71 + (i % 3) * .095), y = h * (.12 + (i / 3 | 0) * .36); c.fillStyle = '#fbfcfd'; c.fillRect(x, y, w * .08, h * .3); c.fillStyle = '#1e5fae'; c.fillRect(x, y + h * .11, w * .08, h * .14); } c.fillStyle = '#2f7fc0'; c.fillRect(0, h * .85, w, h * .15); for (const q of [.18, .5, .82]) T(c, '인헌연세약국', w * q, h * .93, h * .1, '#fff', 800); });
    sign(pw / 2 - .02, .95, pc - pw / 4, .9, .055, 125, '#17181d', (c, w, h) => { const g = c.createRadialGradient(w * .75, h * .5, 4, w * .75, h * .5, h * .8); g.addColorStop(0, '#6a1f2c'); g.addColorStop(1, '#17181d'); c.fillStyle = g; c.fillRect(0, 0, w, h); T(c, '피로할 땐', w * .36, h * .2, h * .14, '#d9dbe2', 700); T(c, '마그네슘', w * .4, h * .46, h * .24, '#fff'); for (let i = 0; i < 5; i++) { c.fillStyle = ['#d7b13c', '#7fb35a', '#5aa0c9', '#d9713c', '#b55ab0'][i]; c.beginPath(); c.arc(w * (.12 + i * .13), h * .8, h * .06, 0, 7); c.fill(); } });
    sign(pw / 2 - .02, .95, pc + pw / 4, .9, .055, 125, '#a81f2d', (c, w, h) => { c.fillStyle = '#f4efe6'; c.fillRect(0, 0, w, h * .24); T(c, '눈 · 간 · 뼈 건강 상담', w / 2, h * .125, h * .12, '#8a1c26', 800); T(c, '종합 영양제', w / 2, h * .46, h * .22, '#fff'); for (let i = 0; i < 4; i++) { c.fillStyle = ['#f3c945', '#f5f1ea', '#f3c945', '#f5f1ea'][i]; c.fillRect(w * (.16 + i * .18), h * .64, w * .13, h * .26); c.fillStyle = '#7a1520'; c.fillRect(w * (.16 + i * .18), h * .72, w * .13, h * .08); } });
    sign(.3, .62, L + .62, 1.75, .15, 110, '#c5262c', (c, w, h) => T(c, '약', w / 2, h * .52, 26, '#fff')); sign(.24, .34, L + .25, 2.1, .15, 110, '#2458a6', (c, w, h) => T(c, '인헌길', w / 2, h / 2, 8, '#fff', 700));
    // 모퉁이의 빨간 「약」 불간판 (양면)
    { const uv = cell(.9, .95, 120, (c, w, h) => { c.strokeStyle = '#d9dcdc'; c.lineWidth = 5; c.strokeRect(2, 2, w - 4, h - 4); T(c, '약', w / 2, h * .53, h * .82, '#f0251c'); }, '#fbf7f1'); K.box(.9, .95, .2, '#dcdcd8', L - .55, 5.3, .5).box(.06, .06, .5, '#55585b', L - .45, 5.6, .2); quad(uv, .86, .91, L - .55, 5.3, .605, 0, 'sl5'); quad(uv, .86, .91, L - .55, 5.3, .395, PI, 'sl5'); }
  });

  // ═════════ 2) 붕어싸롱 (두 건물 사이의 단층집) ═════════
  { const Q = (x0, x1, z0, z1, h, key, col, roof) => wall([[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(p => toL(...p)), -.3, h, key, col, 2, roof); Q(XW, salon.x2, salon.z0 + .02, salon.z1 - .02, salon.H, 'wconc', '#cfccc4', '#7a7d7c'); }
  at(salon.z, () => { const w = salon.z1 - salon.z0;
    for (const p of [-w / 2 + .24, w / 2 - .5]) K.box(.46, 3.4, .26, '#6a6662', p, 1.7, .05, 'wconc'); K.box(.27, 3.4, .16, '#efede6', w / 2 - .135, 1.7, .03).box(w - .9, .14, .6, '#8d8a85', -.13, .05, .2).box(w - .9, .5, .2, '#2a2a2c', -.13, 3.1, .02);
    // 검은 틀 미닫이문 두 짝: 주름 커튼과 줄줄이 붙은 붕어빵 스티커, 안내문
    const dw = w - 1.2, dc = -.13, dh = 2.75; sign(dw, dh, dc, .12 + dh / 2, .03, 150, '#b9bdb8', (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#6f6a5c'); g.addColorStop(.1, '#a9a898'); g.addColorStop(.3, '#a3aba6'); g.addColorStop(1, '#6f7b7a'); c.fillStyle = g; c.fillRect(0, 0, W, H); for (let x = 0; x < W; x += 13) { const q = c.createLinearGradient(x, 0, x + 13, 0); q.addColorStop(0, 'rgba(40,50,52,.3)'); q.addColorStop(.45, 'rgba(255,255,255,.2)'); q.addColorStop(1, 'rgba(40,50,52,.06)'); c.fillStyle = q; c.fillRect(x, H * .09, 13, H); }
      c.fillStyle = 'rgba(255,214,140,.5)'; c.fillRect(0, 0, W, H * .085); for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) fish(c, W * (.075 + i * .082) + (j % 2) * 8, H * (.2 + j * .092), 15, j % 2 ? '#d98a2a' : '#bd6414'); T(c, '붕어싸롱', W * .245, H * .115, 24, '#a8501c'); for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) fish(c, W * (.6 + i * .085), H * (.2 + j * .092), 15, i ? '#d98a2a' : '#bd6414');
      c.fillStyle = '#fbfaf5'; c.fillRect(W * .74, H * .43, W * .13, H * .1); for (let i = 0; i < 4; i++) { c.fillStyle = '#8b8f92'; c.fillRect(W * .755, H * (.45 + i * .018), W * (.1 - (i % 2) * .03), 2); } });
    for (const p of [-dw / 2, -.05, .05, dw / 2]) K.box(p * p < .01 ? .07 : .12, dh, .14, '#1d1d1f', dc + p, .12 + dh / 2, .09); K.box(dw + .12, .13, .16, '#1d1d1f', dc, .12 + dh, .09).box(dw, .09, .16, '#1d1d1f', dc, .16, .09); for (const p of [-.2, .2]) K.box(.03, .5, .04, '#c9ccca', dc + p, 1.3, .15, 'm');
    // 자주색 차양
    K.box(w - .15, .05, .95, '#6d1f2c', 0, 3.42, .5, 's', [.24, 0, 0]).box(w - .15, .2, .03, '#7d2634', 0, 3.2, .95); for (const p of [-w / 2 + .1, w / 2 - .1]) K.box(.03, .3, .85, '#5a1a25', p, 3.36, .48, 's');
    // 불 켜진 크림색 간판
    K.box(w - .1, 1.42, .34, '#efe6cf', 0, 4.3, .14); sign(w - .16, 1.36, 0, 4.3, .315, 170, '#fff2d2', (c, W, H) => { const g = c.createRadialGradient(W / 2, H * .55, 20, W / 2, H * .55, W * .55); g.addColorStop(0, '#fffaf0'); g.addColorStop(1, '#fbe6b8'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.fillStyle = '#a34a0c'; c.fillRect(0, H * .115, W, H * .075); T(c, 'take out', W * .915, H * .155, H * .085, '#fff2d2', 800, 'Arial,sans-serif'); c.lineJoin = 'round'; [...'붕어싸롱'].forEach((ch, i) => { const x = W * (.5 + (i - 1.5) * .19), y = H * .6; c.font = `900 ${H * .52}px ${SANS}`; c.lineWidth = 5; c.strokeStyle = '#cc6a08'; c.strokeText(ch, x, y); c.fillStyle = '#cc6a08'; c.fillText(ch, x, y); }); }, 'sl5');
    // 오른쪽: 둥근 세로 등 · 붕어빵 사진
    K.box(.2, .62, .2, '#2b2b2d', w / 2 - .13, 2.72, .2); K.cyl(.13, .13, .56, '#ffe9bd', w / 2 - .13, 2.72, .36, 'e', 0, 14); sign(.42, .52, w / 2 - .5, 1.95, .19, 130, '#3a2417', (c, W, H) => { c.fillStyle = '#d9c39a'; c.beginPath(); c.ellipse(W / 2, H * .6, W * .42, H * .24, 0, 0, 7); c.fill(); fish(c, W * .46, H * .52, 17); fish(c, W * .56, H * .68, 17, '#c8741f'); T(c, '붕어빵', W / 2, H * .15, 12, '#ffe6b0', 800); }); });

  // ═════════ 3) 똥머리 헤어 (붉은 벽돌 2층집) ═════════
  wall([[XW, brick.z0], [brick.x2, brick.z0], [brick.x2, brick.z1], [XW, brick.z1]].map(p => toL(...p)), -.3, 8.7, 'wbrick', '#8f4436', 1.6, '#6f7d72');
  { const z = (brick.z0 + brick.z1) / 2, w = brick.z1 - brick.z0, l = -w / 2; at(z, () => {
    K.box(.95, 5.1, .06, '#e4e1da', l + .475, 6.15, .02).box(w + .08, .2, .3, '#d3d0c9', 0, 8.62, 0).box(w, .16, .24, '#c9c5bd', 0, 4.98, .05); pipe(l + .8, 8.3, 0, '#d9d7d1');
    for (const p of [-1.9, 2.1]) { K.box(2.62, 1.86, .1, '#4a4644', p, 6.2, .03).box(2.46, 1.7, .04, '#c4beb0', p, 6.2, .085, 'gm5').box(.08, 1.7, .08, '#4a4644', p, 6.2, .1).box(2.8, .09, .24, '#b8b3a9', p, 5.22, .1); }
    // 2층 지붕의 색 바랜 긴 간판 · 옆으로 나온 빈 간판 (글씨 없음)
    K.box(6.7, 1.2, .22, '#dcdbd4', .85, 8.0, .16).box(6.72, .1, .24, '#8fa596', .85, 7.42, .165); K.box(.22, 3.7, .85, '#efeeea', l + .3, 6.7, .55); for (const y of [5.4, 8]) K.box(.05, .05, .3, '#55585b', l + .3, y, .1);
    // 1층: 크림색 돌벽돌 기둥 · 매장
    const a = l + .06, b = .06; for (const [p, pw] of [[a + .23, .46], [b - .3, .6]]) K.box(pw, 3.3, .16, '#dccaa8', p, 1.65, .05, 'wbrick'); shop(z, a + .5, b - .64, { sill: .12, h: 2.75, kind: 'hair', title: '똥머리 헤어', items: ['커트', '펌', '염색'], seed: 501, frame: '#eceae4', bars: [0, .54, .6, 1], d: 4.7 }); const s0 = a + .5, sw = b - .64 - s0;
    K.box(b - a, .42, .2, '#1f1f21', (a + b) / 2, 3.09, .06); K.box(sw * .5, 1.2, .012, '#e9edec', s0 + sw * .27, .8, .06, 'film5'); sign(.36, 1.9, s0 + sw * .72, 1.5, .066, 100, 0, (c, W, H) => V(c, '똥머리헤어', W / 2, 20, H - 20, 28, '#23211f'), 'dc5');
    K.box(4.3, 1.4, .3, '#1b1b1d', a + 2.06, 4.15, .12); sign(4.24, 1.34, a + 2.06, 4.15, .275, 135, '#19191b', (c, W, H) => { T(c, '똥머리', W * .25, H * .52, H * .42, '#f2f1ec', 700); T(c, '헤어', W * .8, H * .52, H * .42, '#f2f1ec', 700); c.save(); c.translate(W * .555, H * .5); c.rotate(.55); c.strokeStyle = '#e9e8e2'; c.lineWidth = 5; for (const d of [-1, 1]) { c.beginPath(); c.arc(d * 13, H * .22, 11, 0, 7); c.stroke(); c.beginPath(); c.moveTo(d * 9, H * .13); c.lineTo(-d * 7, -H * .34); c.stroke(); } c.restore(); }); K.box(4.3, .05, .75, '#17171a', a + 2.06, 3.3, .42, 's', [.22, 0, 0]).box(4.3, .16, .03, '#202024', a + 2.06, 3.14, .78);
    ac(a + .95, .5, .42); K.box(.9, .08, .5, '#8c8a85', a + .95, .1, .42);
    // 오른쪽: 흰 벽 · 하얀 문 (작은 가게) · 셔터
    K.box(l + w - b - .02, 3.9, .1, '#eceae5', (b + l + w) / 2, 1.95, .03); const d = b + 1.35; K.box(1.5, 2.75, .12, '#f7f7f5', d, 1.42, .07).box(1.12, 1.95, .04, '#7fb5a8', d, 1.62, .14, 'gm5').box(.07, 1.95, .06, '#f7f7f5', d, 1.62, .16).box(1.12, .06, .06, '#f7f7f5', d, 1.6, .16).box(1.7, .16, .5, '#5d615f', d, .07, .22); K.ball(.045, .045, .045, '#b9a26a', d + .62, 1.2, .16, 'm'); K.box(1.7, .56, .16, '#f4f3ef', d, 3.3, .14); sign(1.64, .5, d, 3.3, .226, 110, '#fbfaf7', (c, W, H) => T(c, 'nail', W / 2, H * .5, H * .62, '#3a3634', 600, 'Georgia,serif'));
    K.box(1.55, 2.5, .06, '#9da1a2', b + 3.25, 1.3, .08); for (let i = 0; i < 16; i++) K.box(1.55, .03, .03, '#83888a', b + 3.25, .2 + i * .155, .12); K.box(1.7, .3, .24, '#8b8f90', b + 3.25, 2.7, .14); pot(b + 2.25, .4, 1.1); pot(b + .3, .35, .9, '#8f5a40'); }); }

  // ═════════ 4) 약국 옆 횟집 (골목 건너 회색 판 건물의 길 쪽 면) ═════════
  { const X = 96.25, z = -61.9, w = 11.6; at(z, () => {
    K.box(w, 3.7, .08, '#5f6266', 0, 1.85, -.03, 'wdk').box(w, .34, .34, '#2b2d30', 0, 3.78, .1);
    shop(z, -.2, 5.1, { sill: .75, h: 2.1, kind: 'sushi', title: '횟집', items: ['모둠회', '물회', '매운탕'], seed: 502, frame: '#2f3235', bars: [0, .25, .5, .75, 1], d: 3, base: '#4b4e52' }, X); K.box(5.1, .06, .06, '#ffe2a6', 2.45, 2.78, .15, 'e'); shop(z, -5.2, -.9, { sill: .75, h: 2.1, frame: '#2f3235', bars: [0, .33, .66, 1], base: '#4b4e52' }, X); K.box(4.1, 1.9, .02, '#ffd98f', -3.05, 1.8, .035, 'gy5');
    for (let i = 0; i < 4; i++) sign(.62, .78, .65 + i * 1.32, 1.35, .075, 100, '#f7f0dc', (c, W, H) => { const [s, k2] = [['모둠회', '#e9836b'], ['물회', '#d6402f'], ['매운탕', '#b8321d'], ['회덮밥', '#7fa64a']][i]; c.fillStyle = '#2566a8'; c.fillRect(0, 0, W, H * .3); T(c, s, W / 2, H * .16, 15, '#fff'); c.fillStyle = '#fff'; c.beginPath(); c.arc(W / 2, H * .65, W * .32, 0, 7); c.fill(); c.fillStyle = k2; c.beginPath(); c.arc(W / 2, H * .65, W * .23, 0, 7); c.fill(); });
    // 수조 두 칸과 물고기 · 쌓아 둔 상자
    for (const p of [1.05, 2.75]) { K.box(1.55, .5, .7, '#8f9496', p, .25, .5, 'm').box(1.5, .75, .62, '#4fa9c9', p, .88, .5, 'tk5').box(1.58, .07, .72, '#d5d9da', p, 1.28, .5, 'm'); for (const q of [-.74, .74]) K.box(.05, .8, .68, '#d5d9da', p + q, .88, .5, 'm'); for (let i = 0; i < 5; i++) { const fx = p - .5 + i * .25, fy = .72 + (i * 37 % 5) * .08; K.ball(.13, .05, .03, i % 2 ? '#e7ecec' : '#c9785c', fx, fy, .83, 's', 0, 8).add('s', new THREE.ConeGeometry(.05, .09, 4), i % 2 ? '#e7ecec' : '#c9785c', fx + .15, fy, .83, [0, 0, H2]); } }
    for (const [p, n] of [[-.55, 5], [-1.25, 4]]) for (let i = 0; i < n; i++) K.box(.62, .19, .46, i % 2 ? '#c9ccc9' : '#aeb3b3', p, .12 + i * .215, .42).box(.5, .04, .47, '#6f7577', p, .15 + i * .215, .42);
    // 위층: 가로로 긴 짙은 창
    for (const y of [5.5, 8.5, 11.3]) for (const p of [-3.7, 0, 3.7]) { K.box(2.8, 1.35, .08, '#3b4147', p, y, .02).box(2.66, 1.2, .03, '#4d6470', p, y, .06, 'g'); for (const q of [-.67, 0, .67]) K.box(.06, 1.2, .06, '#3b4147', p + q, y, .08); } pipe(-1.85, 9, 4, '#cfd2d4'); pipe(5.55, 13, 0, '#cfd2d4'); }, X, Y);
    // 옥상: 주황 난간 · 알전구 줄 (길 쪽과 골목 쪽)
    const roof = (len, put) => { put(); for (const y of [.35, .75, 1.15]) K.box(len, .1, .06, '#d8542a', 0, y, 0); for (let i = 0; i <= len / 1.6; i++) K.box(.07, 1.3, .07, '#c14a22', -len / 2 + i * 1.6, .62, 0); for (let i = 0; i <= len / 3.2; i++) K.box(.05, 2.5, .05, '#4a4d50', -len / 2 + i * 3.2, 1.25, 0); const n = Math.round(len / .53); for (let i = 0; i <= n; i++) { const t = i * .53 / 3.2 % 1; K.ball(.05, .06, .05, '#ffe2a6', -len / 2 + i * .53, 2.45 - .32 * 4 * t * (1 - t), 0, 'e', 0, 5); } K.M = M4(); };
    roof(11.2, () => { K.M = W2L.clone().multiply(M4().makeRotationY(-H2).setPosition(X + .25, 13.45, z)); }); roof(15.5, () => { K.M = M4().setPosition(5.2, 13.45, -HALF - .25); }); }

  // ═════════ 재질 ═════════
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = low ? 4 : 8;
  const lit = (d, n, o = {}) => nightGlow(new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: '#ffffff', roughness: .55, emissiveIntensity: d, ...o }), d, n);
  Object.assign(mats, { sg5: lit(.03, .5), sl5: lit(.1, .95), dc5: new THREE.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, roughness: .7 }), gm5: nightGlow(std({ roughness: .35, emissive: '#ffdca0', emissiveIntensity: 0 }), 0, .3), gy5: nightGlow(std({ roughness: .3, emissive: '#ffcf7a', emissiveIntensity: .18 }), .18, .7), tk5: nightGlow(std({ roughness: .12, metalness: .2, emissive: '#2f9fd0', emissiveIntensity: .12 }), .12, .8), film5: std({ transparent: true, opacity: .55, roughness: .4, depthWrite: false }) });

  // ═════════ 부딪힘 ═════════
  const C = ext.colliders; C.push({ x1: XW, x2: 99.5, z1: Cz, z2: pharm.z1 }, { x1: XW, x2: salon.x2, z1: salon.z0, z2: salon.z1 }, { x1: XW, x2: brick.x2, z1: brick.z0, z2: brick.z1 }, { x1: 96.2, x2: XW, z1: -35.8, z2: -34.9 }, { x1: 95.35, x2: 96.6, z1: -63.6, z2: -58.4 });
}
/* 골목 남쪽 벽의 부딪힘 띠: 둥근 모퉁이가 비운 자리만큼 뒤로 (없으면 null) */
export function cornerZ500(x, z) { const { XW, R, pharm } = STREET500, cx = XW + R; if (x < XW) return null; return x < cx + .55 ? Math.max(z, pharm.z0 - Math.sqrt(Math.max(0, R * R - (x - cx) ** 2))) : z; }
