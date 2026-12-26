/* v464: 편의점 실제 상품 — 공개 이용이 허락된 상품 사진(assets/goods464-sources.txt)을 봉지 · 상자 · 컵 · 캔 · 병 모양에 입혀 진열 */
import * as THREE from 'three';
/* [이름, 값, 놓이는 곳, 모양, 가로 ÷ 세로, 옆면 색] · 곳: s 과자 r 라면 c 간식 d 음료 f 냉장 i 아이스크림 · 모양: b 봉지 x 상자 c 컵 n 캔 t 병 m 우유갑 */
export const GOODS464 = [["양파링", 1700, "s", "b", 0.66, "#847724"],
  ["감자깡", 1700, "s", "b", 0.74, "#912900"],
  ["바나나킥", 1700, "s", "b", 0.72, "#a75100"],
  ["먹태깡", 1700, "s", "b", 0.77, "#49321d"],
  ["닭다리", 1700, "s", "x", 0.65, "#b03b0f"],
  ["잔치마요", 1700, "s", "b", 0.88, "#5a6d68"],
  ["새우깡", 1700, "s", "b", 0.63, "#a25d34"],
  ["꼬깔콘 단짠", 1700, "s", "b", 0.67, "#4e2f10"],
  ["꼬깔콘 고소한맛", 1700, "s", "b", 0.7, "#803f0f"],
  ["도리토스", 1700, "s", "b", 0.62, "#68480f"],
  ["스윙칩", 1700, "s", "b", 0.83, "#af1716"],
  ["무뚝뚝 감자칩", 1700, "s", "b", 0.75, "#16345a"],
  ["썬", 1700, "s", "b", 0.77, "#54240f"],
  ["오감자", 1700, "s", "b", 0.75, "#a66a11"],
  ["꼬북칩 초코", 1700, "s", "b", 0.66, "#81685d"],
  ["꼬북칩 카라멜", 1700, "s", "b", 0.68, "#6e5332"],
  ["고구마칩", 1700, "s", "b", 0.64, "#2b5c2a"],
  ["허니버터칩", 1700, "s", "b", 0.8, "#7c6d48"],
  ["오사쯔", 1700, "s", "b", 0.59, "#462a24"],
  ["신당동떡볶이", 1500, "s", "b", 0.84, "#822d12"],
  ["맛동산", 2000, "s", "b", 0.63, "#905c37"],
  ["콘칩", 1700, "s", "b", 0.76, "#4d4033"],
  ["콘초", 1500, "s", "b", 0.74, "#737064"],
  ["못말리는 신짱", 1500, "s", "b", 0.75, "#714a15"],
  ["메이플콘", 1700, "s", "b", 0.84, "#b23102"],
  ["꽃게랑 와사비", 1700, "s", "b", 0.75, "#445807"],
  ["츄러스", 1700, "s", "b", 0.7, "#573e25"],
  ["사또밥", 1500, "s", "b", 0.56, "#8a4f1c"],
  ["짜파게티", 1300, "r", "b", 1.09, "#7c290a"],
  ["너구리", 1100, "r", "b", 0.83, "#781f08"],
  ["신라면", 1000, "r", "b", 0.79, "#7b2218"],
  ["안성탕면", 1000, "r", "b", 0.88, "#9f8948"],
  ["육개장 사발면", 1200, "r", "c", 1.01, "#363342"],
  ["김치 큰사발", 1400, "r", "c", 0.63, "#493327"],
  ["신라면 볶음면", 1200, "r", "b", 0.81, "#752411"],
  ["신라면 툼바", 1500, "r", "b", 0.79, "#ac5b34"],
  ["콕콕콕 치즈볶이", 1600, "r", "c", 1.12, "#b88f29"],
  ["보들보들 치즈라면", 1500, "r", "b", 0.86, "#a07e01"],
  ["진라면 매운맛 컵", 1200, "r", "c", 1.07, "#844119"],
  ["스낵면 컵", 1200, "r", "c", 0.59, "#a8764f"],
  ["컵누들", 1500, "r", "c", 0.61, "#9e986a"],
  ["참깨라면", 1500, "r", "c", 1.03, "#ad9511"],
  ["까르보 불닭볶음면", 1500, "r", "b", 1.14, "#ab7e8d"],
  ["불닭볶음면", 1300, "r", "b", 1.28, "#811e0f"],
  ["삼양라면 컵", 1200, "r", "c", 0.87, "#b8a4a5"],
  ["까르보 불닭 큰컵", 1800, "r", "c", 0.9, "#765573"],
  ["불닭짬뽕", 1500, "r", "b", 0.83, "#4a3923"],
  ["꼬꼬면", 1300, "r", "b", 0.64, "#8b6c4f"],
  ["팔도 비빔면", 1200, "r", "b", 1.2, "#6f3f53"],
  ["짜짜로니", 1300, "r", "b", 1.29, "#2d261f"],
  ["죠스바 젤리", 1500, "c", "b", 0.75, "#3a2157"],
  ["아몬드 빼빼로", 1700, "c", "x", 0.57, "#1681aa"],
  ["크런키 빼빼로", 1700, "c", "x", 0.48, "#913f1c"],
  ["쿠키 빼빼로", 1700, "c", "x", 0.59, "#9a9576"],
  ["마가렛트", 3000, "c", "x", 1.14, "#8d7f79"],
  ["코알라마치", 1500, "c", "x", 0.41, "#68794f"],
  ["초코파이 오렌지", 3500, "c", "x", 1.46, "#b95a09"],
  ["애니타임", 2000, "c", "b", 0.77, "#516970"],
  ["초코송이", 1500, "c", "x", 0.76, "#787d0f"],
  ["고래밥", 1500, "c", "x", 1.06, "#577d18"],
  ["카스타드", 3500, "c", "x", 1.15, "#a6751a"],
  ["마이구미", 1500, "c", "b", 0.65, "#8d8e5a"],
  ["오젤리", 1500, "c", "b", 0.68, "#9d3f34"],
  ["고소미", 1700, "c", "x", 0.93, "#966701"],
  ["아이비", 1700, "c", "x", 0.62, "#8b8875"],
  ["블루베리 포키", 1700, "c", "x", 0.54, "#321e54"],
  ["딸기 포키", 1700, "c", "x", 0.54, "#a06f59"],
  ["초코픽", 1500, "c", "x", 0.38, "#8e110f"],
  ["크라운산도", 2500, "c", "x", 1.16, "#667968"],
  ["치즈샌드", 1500, "c", "x", 1.52, "#7e5200"],
  ["쿠크다스", 3000, "c", "x", 1.13, "#9d8255"],
  ["초코하임", 3000, "c", "x", 1.33, "#7b6059"],
  ["자일리톨 껌", 5000, "c", "t", 0.59, "#082511"],
  ["단백질바", 2500, "c", "b", 3.05, "#7c85a0"],
  ["요구르트 아몬드", 2500, "c", "b", 0.62, "#c88f5f"],
  ["꼬마약과", 2500, "c", "b", 0.75, "#6c6352"],
  ["펩시", 1700, "d", "n", 0.38, "#001c5e"],
  ["밀키스 체리", 1500, "d", "n", 0.38, "#5b3f38"],
  ["밀키스 메론", 1500, "d", "n", 0.36, "#695547"],
  ["밀키스", 1500, "d", "n", 0.35, "#908a82"],
  ["잔치집 식혜", 1200, "d", "n", 0.49, "#9d7b19"],
  ["알로에", 1500, "d", "n", 0.34, "#354838"],
  ["쌕쌕", 1300, "d", "n", 0.36, "#7f390d"],
  ["환타 파인애플", 1500, "d", "n", 0.52, "#a5851f"],
  ["환타 포도", 1500, "d", "n", 0.48, "#5d4e4e"],
  ["환타 복숭아", 1500, "d", "n", 0.53, "#886756"],
  ["닥터페퍼 제로", 1700, "d", "n", 0.51, "#393431"],
  ["미닛메이드 오렌지", 1500, "d", "n", 0.44, "#724715"],
  ["밀크소다", 1500, "d", "n", 0.44, "#7b6858"],
  ["티오피 블랙", 1700, "d", "n", 0.4, "#353433"],
  ["티오피 스위트", 1700, "d", "n", 0.41, "#203128"],
  ["스타벅스 더블샷", 3300, "d", "t", 0.44, "#7f7d71"],
  ["오란씨", 1300, "d", "n", 0.37, "#767e56"],
  ["포카리스웨트", 1600, "d", "n", 0.37, "#001f66"],
  ["데미소다", 1500, "d", "n", 0.51, "#8c939c"],
  ["핫식스", 1500, "d", "n", 0.39, "#555c70"],
  ["츄파춥스 사워", 1500, "d", "n", 0.53, "#40635c"],
  ["칠성사이다", 1700, "d", "n", 0.35, "#396f51"],
  ["솔의눈", 1300, "d", "n", 0.35, "#788b79"],
  ["비타500", 1200, "d", "t", 0.29, "#4e3d1c"],
  ["옥수수수염차", 1800, "d", "t", 0.28, "#6e6224"],
  ["헛개차", 1800, "d", "t", 0.38, "#6f5849"],
  ["알로에 병", 2000, "d", "t", 0.32, "#84887c"],
  ["식후비법", 1800, "d", "t", 0.3, "#654838"],
  ["밀키스 병", 2000, "d", "t", 0.36, "#6c878c"],
  ["칠성사이다 병", 2200, "d", "t", 0.37, "#787d78"],
  ["칸타타 파우치", 1800, "d", "b", 0.54, "#996c46"],
  ["칸타타 아메리카노", 1500, "d", "b", 0.46, "#442c25"],
  ["딸기맛우유", 1500, "f", "m", 0.36, "#b87e80"],
  ["서울우유 딸기", 1300, "f", "m", 0.5, "#92807c"],
  ["서울우유 커피", 1300, "f", "m", 0.5, "#a49d8a"],
  ["서울우유 바나나", 1300, "f", "m", 0.54, "#9d8774"],
  ["매일우유 저지방", 1300, "f", "m", 0.4, "#9d9492"],
  ["매일우유 초콜릿", 1300, "f", "m", 0.52, "#b0a293"],
  ["비요뜨 링크", 1900, "f", "b", 0.95, "#9d7766"],
  ["딸기 요거트", 1500, "f", "c", 0.62, "#758d95"],
  ["셀렉스 프로핏", 3300, "f", "m", 0.45, "#889292"],
  ["닥터유 단백질", 3300, "f", "m", 0.36, "#9c7937"],
  ["아침에주스", 2500, "f", "t", 0.45, "#8c6b34"],
  ["사과 드링크", 1200, "f", "m", 0.36, "#9fa298"],
  ["옥동자", 1200, "i", "b", 0.35, "#aca160"],
  ["메로나", 1000, "i", "b", 3.01, "#55a72d"],
  ["메로나 망고", 1000, "i", "b", 4.74, "#b87204"],
  ["메로나 타로", 1000, "i", "b", 2.0, "#6a798d"],
  ["싸만코 녹차", 1800, "i", "b", 1.13, "#757460"],
  ["붕어싸만코", 1800, "i", "b", 1.71, "#5b2e20"],
  ["아이스 요구르트", 1500, "i", "b", 1.91, "#a17a62"],
  ["아이스 모찌", 2500, "i", "c", 0.56, "#8d9058"],
  ["빵또아", 1800, "i", "b", 2.15, "#a79788"]];
const NX = 12, NY = 11, WHITE = NX * NY - 1, no = Object.fromEntries(GOODS464.map((g, i) => [g[0], i]));
export const id464 = n => no[n], of464 = a => GOODS464.map((g, i) => i).filter(i => GOODS464[i][2] === a);
export const bg464 = i => `background-image:url(assets/goods464.webp);background-size:${NX * 100}% ${NY * 100}%;background-position:${i % NX * 100 / (NX - 1)}% ${(i / NX | 0) * 100 / (NY - 1)}%`;
export const cell464 = i => [(i % NX + .015) / NX, 1 - ((i / NX | 0) + .985) / NY, (i % NX + .985) / NX, 1 - ((i / NX | 0) + .015) / NY];
let mat_, tag_;
export function mat464() { if (mat_) return mat_; const t = new THREE.TextureLoader().load('assets/goods464.webp', () => window.refreshGS328?.()); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return mat_ = new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: .42, roughness: .5, vertexColors: true }); }
/* 가로 · 세로 · 두께 (칸에 맞게) */
export function size464(i, W = .24, H = .25) { const [, , , k, a] = GOODS464[i]; let h = k === 'n' ? .235 : k === 't' ? .29 : k === 'm' ? .2 : k === 'c' ? .15 : k === 'x' ? .22 : .24, w = h * a; const c = k === 'n' || k === 't' || k === 'm' ? .108 : k === 'c' ? .17 : W; if (w > c) { h *= c / w; w = c; } if (h > H) { w *= H / h; h = H; } return [w, h, k === 'b' ? Math.min(.09, w * .42) : k === 'x' ? .055 : w]; }

/* 상품 여러 개를 메시 하나로: {i, x, y(바닥), z, ry, s 크기[w,h,t], lite 뒷줄, flat 눕힘} */
export function packs464(L) {
  const P = [], N = [], U = [], C = [], I = [], col = new THREE.Color(), n = new THREE.Vector3(), M = new THREE.Matrix4(), R = new THREE.Matrix4(), v = new THREE.Vector3(), E = new THREE.Euler(), w0 = cell464(WHITE), wu = (w0[0] + w0[2]) / 2, wv = (w0[1] + w0[3]) / 2;
  const put = (x, y, z, nx, ny, nz, u, q, c) => { v.set(x, y, z).applyMatrix4(M); n.set(nx, ny, nz).applyMatrix4(R).normalize(); P.push(v.x, v.y, v.z); N.push(n.x, n.y, n.z); U.push(u, q); c ? C.push(c.r, c.g, c.b) : C.push(1, 1, 1); return P.length / 3 - 1; }, quad = (a, b, c, d) => I.push(a, b, c, a, c, d);
  for (const o of L) { const g = GOODS464[o.i], k = g[3], [w, h, t] = o.s, u = cell464(o.i), X = w / 2, Z = t / 2, side = col.set(g[5]).clone(), lu = a => u[0] + (u[2] - u[0]) * a, lv = a => u[1] + (u[3] - u[1]) * a; E.set(o.flat ? -Math.PI / 2 : 0, o.ry || 0, 0, 'YXZ'); R.makeRotationFromEuler(E); M.copy(R).setPosition(o.x, o.y, o.z);
    if (k === 'n' || k === 't' || k === 'c') { const S = o.lite ? 4 : 8, pr = k === 'c' ? [[.8, 0], [1, 1]] : k === 'n' ? [[.88, 0], [1, .04], [1, .93], [.84, 1]] : [[.96, 0], [1, .05], [1, .66], [.46, .86], [.46, 1]]; let pre = null; for (const [r, q] of pr) { const row = []; for (let j = 0; j <= S; j++) { const a = (j / S - .5) * Math.PI, sx = Math.sin(a); row.push(put(sx * r * X, q * h, Math.cos(a) * r * X, sx, .05, Math.cos(a), lu(.5 + sx * .49 * (k === 't' ? Math.max(r, .5) : 1)), lv(q))); } if (pre) for (let j = 0; j < S; j++) quad(pre[j], pre[j + 1], row[j + 1], row[j]); pre = row; }
      if (!o.lite) { const r = pr.at(-1)[0] * X, tc = col.set(k === 'n' ? '#cfd5d9' : k === 'c' ? '#f4f1ea' : g[5]).clone(), c0 = put(0, h, 0, 0, 1, 0, wu, wv, tc), rg = []; for (let j = 0; j <= 10; j++) { const a = j / 10 * Math.PI * 2; rg.push(put(Math.sin(a) * r, h, Math.cos(a) * r, 0, 1, 0, wu, wv, tc)); } for (let j = 0; j < 10; j++) I.push(c0, rg[j], rg[j + 1]); } continue; }
    if (k === 'b') { const S = o.lite ? 1 : 4, a0 = P.length / 3, f = (a, b) => o.lite ? Z * .6 : Z * (Math.sin(a * Math.PI) * Math.sin(b * Math.PI)) ** .55; for (let j = 0; j <= S; j++) for (let i = 0; i <= S; i++) { const a = i / S, b = j / S, e = .02; put((a - .5) * w, b * h, f(a, b), (a - .5) * 1.3, (b - .5) * .9, 1, lu(a), lv(b)); } for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const q = a0 + j * (S + 1) + i; quad(q, q + 1, q + S + 2, q + S + 1); } if (!o.lite) quad(put(X, 0, 0, 0, 0, -1, wu, wv, side), put(-X, 0, 0, 0, 0, -1, wu, wv, side), put(-X, h, 0, 0, 0, -1, wu, wv, side), put(X, h, 0, 0, 0, -1, wu, wv, side)); continue; }
    quad(put(-X, 0, Z, 0, 0, 1, u[0], u[1]), put(X, 0, Z, 0, 0, 1, u[2], u[1]), put(X, h, Z, 0, 0, 1, u[2], u[3]), put(-X, h, Z, 0, 0, 1, u[0], u[3])); quad(put(-X, h, Z, 0, 1, 0, wu, wv, side), put(X, h, Z, 0, 1, 0, wu, wv, side), put(X, h, -Z, 0, 1, 0, wu, wv, side), put(-X, h, -Z, 0, 1, 0, wu, wv, side)); if (o.lite) continue; for (const s of [1, -1]) quad(put(s * X, 0, s * Z, s, 0, 0, wu, wv, side), put(s * X, 0, -s * Z, s, 0, 0, wu, wv, side), put(s * X, h, -s * Z, s, 0, 0, wu, wv, side), put(s * X, h, s * Z, s, 0, 0, wu, wv, side)); }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); G.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); G.setIndex(I); G.computeBoundingSphere(); return G;
}

/* 선반 한 면 채우기: 가운데 (x, z), 앞을 보는 방향 ry, 길이 len, 상품 번호 목록 ids, 상품마다 2~3개씩 · 뒤에 한 줄 더 */
export function row464(out, tags, { x, y, z, ry, len, ids, at = 0, H = .25, back = .15, rail = .1 }) {
  const c = Math.cos(ry), s = Math.sin(ry); let p = -len / 2, k = at; const o0 = out.length, t0 = tags?.length; for (let guard = 0; guard < 60; guard++) { const i = ids[k % ids.length], S = size464(i, .25, H), gap = S[0] + .012, n = Math.max(1, Math.min(S[0] > .2 ? 2 : 3, Math.floor((len / 2 - p) / gap))); if (p + gap > len / 2) break; k++;
    for (let j = 0; j < n; j++) { const a = p + gap * (j + .5), w = ((k * 7 + j * 5) % 5 - 2) * .012; out.push({ i, x: x + c * a, y, z: z - s * a, ry: ry + w, s: S }); if (back) out.push({ i, x: x + c * a - s * back, y, z: z - s * a - c * back, ry, s: S, lite: 1 }); }
    const m = p + gap * n / 2; tags?.push({ i, x: x + c * m + s * rail, y: y - .025, z: z - s * m + c * rail, ry }); p += gap * n; }
  const d = (len / 2 - p) / 2, mv = o => { o.x += c * d; o.z -= s * d; }; out.slice(o0).forEach(mv); tags?.slice(t0).forEach(mv);   // 남은 자리는 양쪽에 똑같이
}
/* 이름과 값이 적힌 가격표 (한 장) */
export function tags464(L) {
  const X = 8, Y = Math.ceil(GOODS464.length / X); if (!tag_) { const cv = document.createElement('canvas'); cv.width = 1024; cv.height = Y * 44; const c = cv.getContext('2d'), F = p => `900 ${p}px "Noto Sans KR","Malgun Gothic",sans-serif`; GOODS464.forEach(([n, w], i) => { const x = i % X * 128, y = (i / X | 0) * 44; c.fillStyle = i % 6 === 2 ? '#fff0a8' : '#fffef8'; c.fillRect(x, y, 128, 44); c.fillStyle = i % 6 === 2 ? '#e0632a' : '#0b66a8'; c.fillRect(x, y, 128, 4); c.fillStyle = '#17324d'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.font = F(13); c.fillText(n, x + 4, y + 14, 120); c.textAlign = 'right'; c.font = F(20); c.fillText(w.toLocaleString(), x + 124, y + 32); }); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; tag_ = new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: .45, roughness: .6 }); }
  const P = [], N = [], U = [], I = []; for (const o of L) { const c = Math.cos(o.ry), s = Math.sin(o.ry), a = P.length / 3, u = o.i % X, v = o.i / X | 0; for (const [q, r] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { P.push(o.x + c * q * .066, o.y - .022 + r * .045, o.z - s * q * .066); N.push(s, 0, c); U.push((u + (q + 1) / 2) / X, 1 - (v + 1 - r) / Y); } I.push(a, a + 1, a + 2, a, a + 2, a + 3); }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); G.setIndex(I); return new THREE.Mesh(G, tag_);
}
const mesh = L => { const m = new THREE.Mesh(packs464(L), mat464()); m.castShadow = false; m.receiveShadow = true; m.name = 'goods464'; return m; };

/* ---------- GS25 인헌길점 ---------- */
const BAY = { 1: ['펩시', '닥터페퍼 제로', '환타 포도', '환타 복숭아', 'o8', 'o9', '펩시', '칠성사이다', '닥터페퍼 제로', '환타 포도'], 2: ['포카리스웨트', 'o2', '비타500', '핫식스', '포카리스웨트', 'o13', 'o2', '비타500', 'o12', '포카리스웨트'], 3: ['딸기맛우유', '서울우유 딸기', '서울우유 커피', '서울우유 바나나', '매일우유 저지방', '매일우유 초콜릿', '셀렉스 프로핏', '닥터유 단백질', '딸기 요거트', '아침에주스'], 4: ['환타 파인애플', '데미소다', '밀키스 메론', '밀키스 체리', '밀키스', 'o5', '오란씨', '밀크소다', '츄파춥스 사워', 'o6'], 5: ['핫식스', '비타500', 'o14', '핫식스', '데미소다', 'o15', '비타500', '오란씨', '핫식스', 'o14'], 6: ['옥수수수염차', '헛개차', 'o12', 'o13', '식후비법', '옥수수수염차', 'o13', '헛개차', 'o12', '식후비법'], 7: ['쌕쌕', '미닛메이드 오렌지', '알로에', '사과 드링크', '잔치집 식혜', '아침에주스', '솔의눈', '알로에 병', 'o7', '쌕쌕'], 8: ['티오피 블랙', '티오피 스위트', '스타벅스 더블샷', 'o11', '칸타타 파우치', '칸타타 아메리카노', '티오피 블랙', 'o11', '스타벅스 더블샷', '티오피 스위트'], 9: ['칠성사이다', '밀키스 병', '칠성사이다 병', 'o0', '펩시', '환타 파인애플', 'o1', '밀키스', 'o3', '잔치집 식혜'] };
/* 음료 칸(bay 1~9 · 줄 j · 왼쪽/오른쪽 q)에 놓일 것: 숫자면 예전 음료 그림 번호 */
export const drink464 = (bay, j, q) => { const n = BAY[bay][(j * 2 + q) % 10]; return /^o\d/.test(n) ? +n.slice(1) : n; };
export function store464(g) {
  const L = [], T = [], S = of464('s'), R = of464('r'), C = of464('c'), side = [[105.65, -1, S, 0], [105.65, 1, S, 9], [107.72, -1, S, 18], [107.72, 1, R, 0], [110.48, -1, R, 11], [110.48, 1, C, 0], [112.56, -1, C, 13], [112.56, 1, C, 21]];
  for (const [x, s, ids, at] of side) for (let j = 0; j < 4; j++) row464(L, T, { x: x + s * .3, y: .345 + j * .327, z: 10.3, ry: s * Math.PI / 2, len: 4.54, ids, at: at + j * 8, H: j === 3 ? .27 : .255, back: .14, rail: .103 });
  for (let bay = 1; bay < 10; bay++) for (let j = 0; j < 5; j++) for (let q = 0; q < 2; q++) { const n = drink464(bay, j, q); if (typeof n === 'number') continue; const i = id464(n), z = 5.25; for (let k = 0; k < 4; k++) L.push({ i, x: 103.74 + (bay - 1) * 1.19 + (q * 4 + k - 3.5) * .132, y: .378 + j * .394, z, ry: 0, s: size464(i, .115, .31) }); }
  // 아이스크림 냉동고 안
  const ice = of464('i'); for (let k = 0; k < 3; k++) for (let j = 0; j < 9; j++) { const i = ice[(k * 3 + (j / 2 | 0)) % ice.length], a = GOODS464[i][4], w = Math.min(.2, .16 * Math.max(a, .6)); L.push({ i, x: 104.52 + k * .21, y: 1.05 + j % 2 * .012, z: 13.13 + j * .17, ry: Math.PI / 2 + ((j * 7 + k) % 3 - 1) * .1, s: [w, w / a > .2 ? .2 : w / a, .03], flat: 1 }); }
  // 진열대 끝 행사 매대
  [['초코파이 오렌지', '카스타드', '마가렛트', '쿠크다스'], ['꼬북칩 초코', '허니버터칩', '새우깡', '포키'], ['육개장 사발면', '컵누들', '까르보 불닭 큰컵', '참깨라면'], ['아몬드 빼빼로', '크런키 빼빼로', '딸기 포키', '초코송이']].forEach((n, k) => { const ids = n.map(id464).filter(i => i >= 0), x = [105.65, 107.72, 110.48, 112.56][k]; row464(L, T, { x, y: .912, z: 12.86, ry: 0, len: .64, ids, H: .22, back: 0, rail: .076 }); row464(L, [], { x, y: 1.092, z: 12.71, ry: 0, len: .64, ids, at: 2, H: .22, back: 0 }); });
  g.add(mesh(L), tags464(T));
}
/* ---------- GS25 모리아홀점 ---------- */
const SMALL = [['서울우유 딸기', '서울우유 바나나', '매일우유 저지방', '매일우유 초콜릿', '딸기맛우유', '서울우유 커피', '셀렉스 프로핏', '닥터유 단백질'], ['티오피 블랙', '티오피 스위트', '스타벅스 더블샷', '칸타타 파우치', '칸타타 아메리카노', '서울우유 커피'], ['미닛메이드 오렌지', '아침에주스', '쌕쌕', '알로에', '사과 드링크', '알로에 병'], ['펩시', '칠성사이다', '환타 포도', '환타 복숭아', '닥터페퍼 제로', '데미소다', '환타 파인애플', '칠성사이다 병'], ['밀키스', '포카리스웨트', '핫식스', '비타500', '밀키스 메론', '밀키스 체리', '밀크소다', '오란씨'], ['식후비법', '헛개차', '포카리스웨트', '옥수수수염차', '밀키스 병'], ['옥수수수염차', '헛개차', '식후비법', '솔의눈', '잔치집 식혜'], ['딸기 요거트', '비요뜨 링크', '딸기맛우유', '아이스 모찌', '셀렉스 프로핏']];
export function small464(g) { const L = [], T = [], ids = [of464('s'), of464('r'), of464('c')]; for (const [x, a, b] of [[-2.02, 0, 2], [2.02, 1, 2]]) for (let j = 0; j < 4; j++) for (const s of [-1, 1]) row464(L, T, { x, y: .17 + j * .34, z: 1.85 + s * .22, ry: s < 0 ? Math.PI : 0, len: 1.94, ids: ids[s < 0 ? a : b], at: j * 5 + (x > 0 ? 3 : 0), H: .27, back: .13, rail: .152 });   // 음료 냉장고 8칸 (손님은 -z 쪽에서 봐요)
  SMALL.forEach((N, k) => { for (let j = 0; j < 5; j++) for (let q = 0; q < 2; q++) { const i = id464(N[(j * 2 + q) % N.length]); for (let n = 0; n < 4; n++) L.push({ i, x: (k - 3.5) * 1.1 - (q * 4 + n - 3.5) * .123, y: .25 + j * .385, z: 3.72, ry: Math.PI, s: size464(i, .115, .3) }); } });
  g.add(mesh(L), tags464(T)); }
export const goodsMesh464 = mesh;
