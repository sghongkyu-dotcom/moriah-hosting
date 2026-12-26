// v436: 거리 가게들의 실제 입체 내부.
// 건물은 속이 찬 상자라서, 실제로 보이는 유리창 자리를 스텐실로 표시하고 그 자리의 깊이를 비운 뒤 그 안에 방을 그려요.
// 방의 각 점은 창을 통해 보일 때만 그려지므로 건물을 뚫거나 방끼리 겹치는 것을 걱정하지 않아도 돼요.
import * as THREE from 'three';
import { roomKinds436 } from './interior436-rooms.js?v=464';

const SHOPS = [];
/** 가게 등록 — x,y,z: 유리 가운데 · rot: 바깥을 보는 방향 · w,h: 유리 크기 · kind: 업종 */
export function shop436(o) { SHOPS.push(o); }

/* ---------- 재질 그림 (한 장에 모은 배열 텍스처) ---------- */
export const LAYER = { plain: 0, oak: 1, wood: 2, subway: 3, floorTile: 4, terrazzo: 5, brick: 6, plaster: 7, steel: 8, ceil: 9, fabric: 10, concrete: 11, mosaic: 12, veneer: 13, leaf: 14, slat: 15 };
const METRES = [1, 1.8, 1.2, .9, 1.2, 1.6, 1.05, 2.4, 1, 1.2, .35, 2.6, .5, 1.3, .3, .8];
const ATLAS = 100, SIGN = 101;
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const FONT = '"Noto Sans KR","Malgun Gothic","Apple SD Gothic Neo",sans-serif';

function drawLayer(c, S, id) {
  const R = rng(id * 77 + 5), g = v => { v = Math.max(0, Math.min(255, v)) | 0; return `rgb(${v},${v},${v})`; };
  const fill = v => { c.fillStyle = g(v); c.fillRect(0, 0, S, S); };
  const specks = (n, a, lo = 1, hi = 2) => { for (let i = 0; i < n; i++) { c.fillStyle = R() < .5 ? `rgba(0,0,0,${a * R()})` : `rgba(255,255,255,${a * R()})`; const s = lo + R() * (hi - lo); c.fillRect(R() * S, R() * S, s, s); } };
  const grain = (x, y, w, h, base, n) => {
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = g(base); c.fillRect(x, y, w, h);
    for (let i = 0; i < n; i++) { const yy = y + R() * h, a = .04 + R() * .13, amp = R() * 3; c.strokeStyle = R() < .72 ? `rgba(40,16,0,${a})` : `rgba(255,240,215,${a})`; c.lineWidth = .6 + R() * 1.6; c.beginPath(); for (let k = 0; k <= 8; k++) c.lineTo(x + k * w / 8, yy + Math.sin(k * .9 + i) * amp); c.stroke(); }
    c.restore();
  };
  const tiles = (nx, ny, gap, base, vary, grout, shift = 0) => { fill(grout); const w = S / nx, h = S / ny; for (let j = 0; j < ny; j++) for (let i = -1; i < nx; i++) { const x = i * w + (j % 2 ? shift * w : 0), v = base + (R() - .5) * vary; for (const o of i < 0 ? [0] : i === nx - 1 && shift ? [0] : [0]) { const G = c.createLinearGradient(x, j * h, x + w, j * h + h); G.addColorStop(0, g(v + 7)); G.addColorStop(1, g(v - 6)); c.fillStyle = G; c.fillRect(x + gap / 2 + o, j * h + gap / 2, w - gap, h - gap); c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(x + gap / 2, j * h + gap / 2, w - gap, 1.4); } } };
  switch (id) {
    case 0: fill(250); specks(5000, .03); break;
    case 1: { const n = 8, h = S / n; for (let j = 0; j < n; j++) { const off = R() * S; for (let k = -1; k < 2; k++) grain(k * S * .75 + off - S * .4, j * h, S * .75, h, 200 + R() * 42, 26); c.fillStyle = 'rgba(20,8,0,.55)'; c.fillRect(0, j * h, S, 1.6); for (let k = -1; k < 2; k++) c.fillRect(k * S * .75 + off - S * .4, j * h, 1.6, h); } break; }
    case 2: grain(0, 0, S, S, 212, 230); break;
    case 3: tiles(4, 8, 5, 244, 9, 176, .5); break;
    case 4: tiles(2, 2, 3, 232, 14, 168); specks(26000, .07); break;
    case 5: { fill(236); for (let i = 0; i < 2300; i++) { const v = [120, 165, 205, 90, 255, 188][R() * 6 | 0], a = R() * 6.3, s = 1.5 + R() * R() * 9; c.fillStyle = `rgba(${v},${v - 6},${v - 14},.85)`; c.beginPath(); for (let k = 0; k < 5; k++) c.lineTo(R() * 3 + (i * 97.3 % S) + Math.cos(a + k * 1.25) * s, (i * 57.7 % S) + Math.sin(a + k * 1.25) * s); c.fill(); } break; }
    case 6: { tiles(4, 12, 6, 205, 62, 150, .5); specks(30000, .16, 1, 3); break; }
    case 7: fill(243); for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${R() < .5 ? '0,0,0' : '255,255,255'},.005)`; c.beginPath(); c.ellipse(R() * S, R() * S, 20 + R() * 70, 8 + R() * 26, R() * 3, 0, 7); c.fill(); } specks(9000, .022); break;
    case 8: fill(222); for (let i = 0; i < 1500; i++) { c.fillStyle = `rgba(${R() < .5 ? '0,0,0' : '255,255,255'},${R() * .09})`; c.fillRect(R() * S - 80, R() * S, 60 + R() * 260, 1); } break;
    case 9: fill(243); specks(15000, .11, 1, 2.4); for (const k of [0, S / 2]) { c.fillStyle = '#c4c6c8'; c.fillRect(0, k, S, 5); c.fillRect(k, 0, 5, S); c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(0, k + 5, S, 2); c.fillRect(k + 5, 0, 2, S); } break;
    case 10: fill(214); for (let y = 0; y < S; y += 8) for (let x = 0; x < S; x += 8) { c.fillStyle = (x + y) / 8 % 2 ? 'rgba(255,255,255,.17)' : 'rgba(0,0,0,.14)'; c.fillRect(x, y, 7, 7); } specks(9000, .1); break;
    case 11: fill(214); for (let i = 0; i < 420; i++) { c.fillStyle = `rgba(${R() < .55 ? '30,30,30' : '255,255,255'},.028)`; c.beginPath(); c.ellipse(R() * S, R() * S, 12 + R() * 80, 10 + R() * 50, R() * 3, 0, 7); c.fill(); } specks(16000, .12); break;
    case 12: tiles(10, 10, 4, 236, 26, 158); break;
    case 13: grain(0, 0, S, S, 232, 150); break;
    case 14: { fill(110); for (let i = 0; i < 260; i++) { const v = 130 + R() * 120; c.fillStyle = g(v); c.beginPath(); c.ellipse(R() * S, R() * S, 10 + R() * 14, 26 + R() * 30, R() * 6.3, 0, 7); c.fill(); } break; }
    case 15: { fill(60); const n = 16, w = S / n; for (let i = 0; i < n; i++) { c.save(); c.translate((i + .5) * w, 0); c.rotate(0); const v = 205 + R() * 34; const G = c.createLinearGradient(-w * .36, 0, w * .36, 0); G.addColorStop(0, g(v - 34)); G.addColorStop(.25, g(v)); G.addColorStop(.8, g(v - 8)); G.addColorStop(1, g(v - 70)); c.fillStyle = G; c.fillRect(-w * .36, 0, w * .72, S); c.fillStyle = 'rgba(50,20,0,.12)'; for (let k = 0; k < 7; k++) c.fillRect(-w * .36 + R() * w * .7, 0, 1, S); c.restore(); } break; }
  }
}
function makeArray(lite) {
  const S = lite ? 256 : 512, n = METRES.length, data = new Uint8Array(S * S * 4 * n), cv = canvas(S, S), c = cv.getContext('2d', { willReadFrequently: true });
  for (let i = 0; i < n; i++) { c.setTransform(S / 512, 0, 0, S / 512, 0, 0); drawLayer(c, 512, i); data.set(c.getImageData(0, 0, S, S).data, i * S * S * 4); }
  const t = new THREE.DataArrayTexture(data, S, S, n);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = lite ? 2 : 8; t.needsUpdate = true;
  t.onUpdate = () => { t.image.data = null; };   // 그래픽카드에 올린 뒤 메모리 비우기
  return t;
}

/* ---------- 상품 · 음식 그림 (8 × 8칸) ----------
   0~15 음료 · 16~19 과자 · 20~27 약 · 28~35 화장품 · 36~43 생활용품 · 44~47 곡물/문구 · 48~63 음식(위에서 본 모습) */
function drawAtlas(c, C) {
  const R = rng(436), cell = (i, f) => { c.save(); c.translate(i % 8 * C, (i / 8 | 0) * C); c.beginPath(); c.rect(0, 0, C, C); c.clip(); c.scale(C / 256, C / 256); f(); c.restore(); };
  const rect = (x, y, w, h, f) => { c.fillStyle = f; c.fillRect(x, y, w, h); }, oval = (x, y, a, b, f, r = 0) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, a, b, r, 0, 7); c.fill(); };
  const text = (s, x, y, z, f, w = 236, wt = 900) => { c.fillStyle = f; c.font = `${wt} ${z}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y, w); };
  const drinks = [['콜라', '#b51a20'], ['사이다', '#3b9a45'], ['이온음료', '#1f55b5'], ['우유', '#e8eef5'], ['커피', '#2f6fae'], ['포도', '#6b2f86'], ['사과', '#6cae3b'], ['식혜', '#eac12c'], ['제로', '#d01c24'], ['콜라', '#232326'], ['에너지', '#1e4f9c'], ['라떼', '#6d3a20'], ['생수', '#8ccbe8'], ['생수', '#5bb2e0'], ['배', '#e9d9a0'], ['맥콜', '#a62520']];
  drinks.forEach(([s, f], i) => cell(i, () => { rect(0, 0, 256, 256, f); rect(0, 88, 256, 84, '#ffffffd0'); text(s, 128, 130, 58, '#243040'); }));
  for (let i = 16; i < 20; i++) cell(i, () => { rect(0, 0, 256, 256, ['#c81e24', '#e8761c', '#2277c4', '#96201f'][i - 16]); text(['라면', '새우칩', '감자칩', '파이'][i - 16], 128, 120, 70, '#fff'); });
  const meds = [['감기엔', '코올정', '#d9422e'], ['속편한', '소화제', '#2f8f5c'], ['종합', '비타민C', '#f0a21c'], ['시원한', '파스플러스', '#2a62b8'], ['눈건강', '루테인', '#7b3fa0'], ['진통', '이지펜', '#e0497d'], ['홍삼', '활력정', '#7a1f1b'], ['유산균', '프로바이오', '#1f9ba8']];
  meds.forEach(([a, b, f], i) => cell(20 + i, () => { rect(0, 0, 256, 256, '#fbfbf8'); c.fillStyle = f; c.beginPath(); c.moveTo(0, 170); c.bezierCurveTo(90, 120, 160, 215, 256, 150); c.lineTo(256, 256); c.lineTo(0, 256); c.fill(); rect(0, 0, 256, 16, f); text(a, 82, 52, 30, '#4b545a', 150, 700); text(b, 128, 104, 52, f, 224); text(['30정', '60캡슐', '100정', '10매'][i % 4], 206, 226, 26, '#fff', 90, 700); oval(46, 212, 24, 13, '#ffffffd8', -.5); }));
  const cos = [['CICA', '#dfeee2', '#2f6f4a'], ['ROSE', '#f6dbe0', '#a8445e'], ['AQUA', '#d6e9f5', '#275d8c'], ['HONEY', '#f8e6bd', '#8c5a16'], ['BLACK', '#25262a', '#e6d7b4'], ['VITA', '#ffd98a', '#c0521c'], ['MILK', '#f7f4ec', '#6c6257'], ['LILAC', '#e4dbf3', '#64459a']];
  cos.forEach(([s, bg, f], i) => cell(28 + i, () => { const G = c.createLinearGradient(0, 0, 256, 0); G.addColorStop(0, '#00000030'); G.addColorStop(.25, '#ffffff50'); G.addColorStop(.7, '#ffffff00'); G.addColorStop(1, '#00000040'); rect(0, 0, 256, 256, bg); rect(0, 0, 256, 46, f); text(s, 128, 128, 50, f); text('SKIN LAB', 128, 170, 20, f, 200, 600); rect(98, 194, 60, 3, f); text('150 ml', 128, 216, 18, f, 200, 500); rect(0, 0, 256, 256, G); }));
  const home = [['주방세제', '#f2c21c', '#fff'], ['물티슈', '#7fc4d9', '#fff'], ['수납함', '#e9e4da', '#5b5348'], ['행주', '#e78b7d', '#fff'], ['건전지', '#2b2c30', '#f3b63a'], ['컵세트', '#c6d7bd', '#3d5a3c'], ['테이프', '#d64a3a', '#fff'], ['방향제', '#b4a0d6', '#fff']];
  home.forEach(([s, bg, f], i) => cell(36 + i, () => { rect(0, 0, 256, 256, bg); rect(14, 14, 228, 62, '#ffffff30'); text(s, 128, 118, 54, f); oval(128, 198, 54, 36, '#ffffff55'); oval(128, 198, 34, 22, '#ffffff55'); rect(176, 218, 70, 28, '#d3202a'); text('2,000', 211, 233, 20, '#fff', 66); }));
  [['현미', '#b88b52'], ['노트', '#3a5d86'], ['색연필', '#e4663b'], ['잡곡', '#8a5b45']].forEach(([s, bg], i) => cell(44 + i, () => { rect(0, 0, 256, 256, bg); rect(34, 60, 188, 110, '#fff8e6'); text(s, 128, 116, 62, bg, 170); for (let k = 0; k < 9; k++) rect(20 + k * 26, 200, 14, 40, '#ffffff38'); }));
  // 음식 (투명한 곳 없이 그릇 전체를 채움)
  const soup = (base, hi) => { const G = c.createRadialGradient(108, 100, 10, 128, 128, 150); G.addColorStop(0, hi); G.addColorStop(1, base); rect(0, 0, 256, 256, G); };
  const onion = n => { for (let i = 0; i < n; i++) { const a = R() * 6.3, d = Math.sqrt(R()) * 92; c.strokeStyle = ['#5f9a37', '#8fc257', '#3f7a2b'][R() * 3 | 0]; c.lineWidth = 3.4; c.beginPath(); c.ellipse(128 + Math.cos(a) * d, 128 + Math.sin(a) * d, 7, 5, a, 0, 7); c.stroke(); } };
  const noodle = (n, f) => { for (let i = 0; i < n; i++) { c.strokeStyle = f[i % f.length]; c.lineWidth = 4.4; const a = R() * 6.3, x = 128 + (R() - .5) * 90, y = 128 + (R() - .5) * 90; c.beginPath(); c.arc(x, y, 18 + R() * 46, a, a + 1.4 + R() * 2.4); c.stroke(); } };
  const foods = [
    () => { soup('#8f2413', '#d25a26'); for (let i = 0; i < 12; i++) oval(60 + R() * 136, 60 + R() * 136, 20, 15, ['#e59a86', '#f3e6c8', '#c96b52', '#f7f0dd'][i % 4], R() * 3); noodle(16, ['#f0cf7e', '#e6bd62']); onion(24); for (let i = 0; i < 26; i++) oval(128 + (R() - .5) * 190, 128 + (R() - .5) * 190, 5, 4, '#f5a65a80'); },   // 48 부대찌개
    () => { soup('#cfc3a2', '#f2ebd4'); for (let i = 0; i < 5; i++) oval(74 + R() * 108, 78 + R() * 100, 30, 19, i % 2 ? '#d8b088' : '#ecdcbb', R() * 3); onion(38); for (let i = 0; i < 3; i++) oval(90 + i * 34, 150 + R() * 20, 9, 13, '#8c2a1c'); },   // 49 국밥 · 삼계탕
    () => { soup('#caa466', '#eedcae'); noodle(46, ['#f8edc9', '#efdcaa', '#fff7df']); for (let i = 0; i < 30; i++) rect(96 + R() * 70, 90 + R() * 70, 15, 3, ['#e8b52f', '#5b8a3b', '#1f2a24', '#c5482f'][i % 4]); },   // 50 잔치국수
    () => { rect(0, 0, 256, 256, '#efe9dc'); for (let k = 0; k < 7; k++) { const x = 42 + (k % 4) * 57 + (k > 3 ? 28 : 0), y = k > 3 ? 168 : 92; oval(x, y, 28, 28, '#16211c'); oval(x, y, 24, 24, '#faf5e6'); for (const [a, b, f] of [[-6, -5, '#e9b430'], [6, -4, '#d8602c'], [0, 6, '#4d8436'], [-7, 5, '#b2654c']]) oval(x + a, y + b, 6.5, 6, f); } },   // 51 김밥
    () => { soup('#99200f', '#d43a18'); for (let i = 0; i < 17; i++) { c.save(); c.translate(56 + R() * 144, 56 + R() * 144); c.rotate(R() * 3); const G = c.createLinearGradient(0, -10, 0, 10); G.addColorStop(0, '#f0693a'); G.addColorStop(1, '#a62410'); rect(-31, -10, 62, 20, G); oval(31, 0, 5, 10, '#f7d6b8'); rect(-24, -7, 40, 3, '#ffc9a0aa'); c.restore(); } for (let i = 0; i < 6; i++) { c.fillStyle = '#d9a35d'; const x = 60 + R() * 130, y = 60 + R() * 130; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 34, y + 9); c.lineTo(x + 10, y + 30); c.fill(); } onion(16); },   // 52 떡볶이
    () => { rect(0, 0, 256, 256, '#c79a5c'); for (let k = 0; k < 9; k++) { const x = 46 + k % 3 * 82, y = 46 + (k / 3 | 0) * 82, G = c.createRadialGradient(x - 9, y - 10, 3, x, y, 38); G.addColorStop(0, '#fffdf4'); G.addColorStop(1, '#d9cdb1'); oval(x, y, 36, 34, G); c.strokeStyle = '#b8a988'; c.lineWidth = 2; for (let a = 0; a < 6.2; a += .7) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * 14 + 4, y + Math.sin(a) * 14, x + Math.cos(a + .3) * 28, y + Math.sin(a + .3) * 26); c.stroke(); } } },   // 53 만두
    () => { rect(0, 0, 256, 256, '#e9dcc2'); for (let k = 0; k < 9; k++) { const x = 46 + k % 3 * 82, y = 46 + (k / 3 | 0) * 82, G = c.createRadialGradient(x - 10, y - 12, 2, x, y, 40); G.addColorStop(0, '#f4c170'); G.addColorStop(.6, '#c67a2c'); G.addColorStop(1, '#7d3f12'); oval(x, y, 37, 32, G); for (let i = 0; i < 16; i++) oval(x + (R() - .5) * 40, y + (R() - .5) * 34, 2, 1.4, '#fff3d0'); } },   // 54 빵 · 도넛
    () => { rect(0, 0, 256, 256, '#1c1d20'); for (let k = 0; k < 6; k++) { const x = 52 + k % 3 * 76, y = 76 + (k / 3 | 0) * 104; oval(x, y + 6, 31, 42, '#f8f5ea'); const G = c.createLinearGradient(x - 30, 0, x + 30, 0), f = [['#f58a52', '#ffc09a'], ['#c62f3a', '#e9666a'], ['#f6efe0', '#fff'], ['#f0a93a', '#ffd587'], ['#f58a52', '#ffc09a'], ['#c62f3a', '#e9666a']][k]; G.addColorStop(0, f[0]); G.addColorStop(.5, f[1]); G.addColorStop(1, f[0]); oval(x, y, 29, 39, G); c.strokeStyle = '#ffffff70'; c.lineWidth = 2.4; for (let i = -2; i < 3; i++) { c.beginPath(); c.moveTo(x - 22, y + i * 13 + 6); c.lineTo(x + 22, y + i * 13 - 6); c.stroke(); } } },   // 55 초밥
    () => { soup('#7c1c12', '#b63a22'); for (let i = 0; i < 15; i++) { const x = 54 + R() * 148, y = 54 + R() * 148; for (let k = 0; k < 4; k++) { c.strokeStyle = k ? '#b5321b' : '#d9612f'; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(k * .5 + i) * 26, y + Math.sin(k * .5 + i) * 26); c.stroke(); } } for (let i = 0; i < 46; i++) oval(R() * 256, R() * 256, 3, 2, '#fff1cb'); onion(9); },   // 56 닭발
    () => { soup('#c9a874', '#efdcb0'); noodle(40, ['#fffaf0', '#f3ead6']); for (let i = 0; i < 6; i++) oval(80 + R() * 96, 80 + R() * 96, 30, 17, '#9b6148', R() * 3); onion(26); oval(178, 84, 24, 20, '#7fb24a'); },   // 57 쌀국수
    () => { rect(0, 0, 256, 256, '#f3f0e8'); for (let i = 0; i < 90; i++) { c.save(); c.translate(R() * 256, R() * 256); c.rotate(R() * 3); rect(-5, -40, 10, 80, ['#f0c052', '#e3a733', '#f7d47c'][i % 3]); c.restore(); } },   // 58 감자튀김
    () => { rect(0, 0, 256, 256, '#b7371f'); for (let i = 0; i < 60; i++) oval(R() * 256, R() * 256, 24, 9, ['#e8c7a0', '#c8452a', '#8c2413', '#e06a3a'][i % 4], R() * 3); onion(12); },   // 59 김치
    () => { rect(0, 0, 256, 256, '#eee7d3'); for (let i = 0; i < 700; i++) oval(R() * 256, R() * 256, 5, 2.6, ['#fffdf5', '#f1ead8', '#ddd3bb'][i % 3], R() * 3); },   // 60 밥
    () => { soup('#4b2612', '#7a4522'); c.strokeStyle = '#f5e6cf'; c.lineWidth = 9; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(128, 66 + k * 30); c.quadraticCurveTo(66 + k * 12, 70 + k * 30, 94, 116 + k * 20); c.moveTo(128, 66 + k * 30); c.quadraticCurveTo(190 - k * 12, 70 + k * 30, 162, 116 + k * 20); c.stroke(); } },   // 61 라떼
    () => { rect(0, 0, 256, 256, '#f3ece0'); for (let k = 0; k < 6; k++) { const x = 44 + k % 3 * 84, y = 66 + (k / 3 | 0) * 122, f = ['#f7c6cf', '#8a5637', '#bfe0c1', '#fff1cd', '#c5a5dc', '#f59f6b'][k], G = c.createRadialGradient(x - 9, y - 12, 2, x, y, 42); G.addColorStop(0, '#fff'); G.addColorStop(.35, f); G.addColorStop(1, f); oval(x, y, 38, 42, G); } },   // 62 아이스크림
    () => { rect(0, 0, 256, 256, '#e8dcc4'); for (let i = 0; i < 1500; i++) oval(R() * 256, R() * 256, 4, 3, ['#7d4a2a', '#d8b36a', '#3a2a22', '#f2e6c6', '#a7b06a'][i % 5]); },   // 63 곡물
  ];
  foods.forEach((f, i) => cell(48 + i, f));
}
function makeAtlas(lite) {
  const C = lite ? 128 : 256, cv = canvas(C * 8, C * 8), c = cv.getContext('2d'); drawAtlas(c, C);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = lite ? 2 : 8;
  const load = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
  Promise.all([load('assets/drinks330.jpg'), load('assets/snacks328.png')]).then(([d, s]) => {
    if (d) for (let i = 0; i < 16; i++) { const w = d.width / 4, h = d.height / 4; c.drawImage(d, i % 4 * w, (i / 4 | 0) * h, w, h, i % 8 * C, (i / 8 | 0) * C, C, C); }
    if (s) for (let i = 0; i < 4; i++) { const w = s.width / 2, h = s.height / 2; c.drawImage(s, i % 2 * w, (i >> 1) * h, w, h, i * C, 2 * C, C, C); }
    t.needsUpdate = true;
  });
  return t;
}

/* ---------- 방 짓기 도구: 가게 하나 = 메시 하나 ---------- */
const _c = new THREE.Color();
export class Builder436 {
  constructor(w, H, D, seed) {
    Object.assign(this, { w, H, D, R: rng(seed * 7919 + 13), P: [], N: [], C: [], M: [], U: [], I: [], m: [1, 0, 0, 0, 0], feet: [], lights: [], sx: 0, sy: 0, sh: 0, sign: canvas(1024, 1024) });
    this.sc = this.sign.getContext('2d'); this.sc.fillStyle = '#222'; this.sc.fillRect(0, 0, 1024, 1024);
  }
  // 이동 · 회전 (y축)
  at(x, y, z, ry, f) { const o = this.m, [c, s, a, b, d] = o, C = Math.cos(ry), S = Math.sin(ry); this.m = [c * C - s * S, c * S + s * C, a + x * c + z * s, b + y, d - x * s + z * c]; f(); this.m = o; }
  v(x, y, z, nx, ny, nz, u, v) { const [c, s, a, b, d] = this.m; this.P.push(a + x * c + z * s, b + y, d - x * s + z * c); this.N.push(nx * c + nz * s, ny, -nx * s + nz * c); this.U.push(u, v); }
  // o: {c 색, l 재질, r 거칠기, m 금속, e 발광}
  tint(n, o) { _c.set(o.c ?? 0xffffff); const e = Math.min(255, (o.e || 0) * 50), l = o.l ?? 0, r = (o.r ?? .6) * 255, k = (o.m || 0) * 255; for (let i = 0; i < n; i++) { this.C.push(_c.r * 255, _c.g * 255, _c.b * 255, e); this.M.push(l, r, k, 0); } }
  quad(a) { this.I.push(a, a + 1, a + 2, a, a + 2, a + 3); }
  foot(x, z, w, d, k) { const [c, s, a, , e] = this.m, W = Math.abs(w * c) + Math.abs(d * s), Q = Math.abs(w * s) + Math.abs(d * c); this.feet.push([a + x * c + z * s, e - x * s + z * c, W, Q, k]); }
  // 상자. skip: 안 보이는 면 생략 ('b' 바닥 · 'k' 뒤), uv: 앞면(+z)에 붙일 상품 칸
  box(x, y, z, w, h, d, o = {}) {
    const X = w / 2, Y = h / 2, Z = d / 2, f = o.uv, skip = o.skip || 'b', n0 = this.P.length / 3;
    const face = (nx, ny, nz, p, uv) => { const a = this.P.length / 3; p.forEach((q, i) => this.v(x + q[0], y + q[1], z + q[2], nx, ny, nz, uv ? uv[i % 3 ? 2 : 0] : 0, uv ? uv[i > 1 ? 3 : 1] : 0)); this.tint(4, uv ? { ...o, c: o.fc ?? 0xffffff, l: o.fl ?? ATLAS } : o); this.quad(a); };
    face(0, 0, 1, [[-X, -Y, Z], [X, -Y, Z], [X, Y, Z], [-X, Y, Z]], f);
    if (!skip.includes('k')) face(0, 0, -1, [[X, -Y, -Z], [-X, -Y, -Z], [-X, Y, -Z], [X, Y, -Z]], o.uv2);
    if (!skip.includes('s')) { face(1, 0, 0, [[X, -Y, Z], [X, -Y, -Z], [X, Y, -Z], [X, Y, Z]]); face(-1, 0, 0, [[-X, -Y, -Z], [-X, -Y, Z], [-X, Y, Z], [-X, Y, -Z]]); }
    if (!skip.includes('t')) face(0, 1, 0, [[-X, Y, Z], [X, Y, Z], [X, Y, -Z], [-X, Y, -Z]], o.top);
    if (!skip.includes('b')) face(0, -1, 0, [[-X, -Y, -Z], [X, -Y, -Z], [X, -Y, Z], [-X, -Y, Z]]);
    if (this.m[3] + y - Y < .5 && w * d > .03 && !o.nf) this.foot(x, z, w, d, Math.max(.3, 1 - (this.m[3] + y - Y) * 1.3));
    return n0;
  }
  // 회전체: pts [[r,y],…] 아래에서 위로. uv: 옆면 상품 칸 · top: 윗면 칸
  lathe(x, y, z, pts, o = {}, seg = 12, half = false) {
    const A = half ? Math.PI : Math.PI * 2, n = pts.length;
    for (let j = 0; j < n - 1; j++) {
      const [r0, y0] = pts[j], [r1, y1] = pts[j + 1], L = Math.hypot(r1 - r0, y1 - y0) || 1, nr = (y1 - y0) / L, ny = -(r1 - r0) / L, a = this.P.length / 3, uv = o.uv && Math.abs(nr) > .9 && (y1 - y0) > (o.uvMin || 0) ? o.uv : null;
      for (let i = 0; i <= seg; i++) { const t = i / seg, q = half ? -Math.PI / 2 + A * t : A * t, S = Math.sin(q), C = Math.cos(q), u = half ? t : t * 2 % 1.0001; for (const [r, yy, V] of [[r0, y0, 0], [r1, y1, 1]]) this.v(x + S * r, y + yy, z + C * r, S * nr, ny, C * nr, uv ? uv[0] + (uv[2] - uv[0]) * u : 0, uv ? uv[1] + (uv[3] - uv[1]) * V : 0); }
      this.tint((seg + 1) * 2, uv ? { ...o, c: 0xffffff, l: o.fl ?? ATLAS } : o);
      for (let i = 0; i < seg; i++) { const b = a + i * 2; this.I.push(b, b + 2, b + 3, b, b + 3, b + 1); }
    }
    if (o.top) { const [r, yy] = pts[n - 1]; this.disc(x, y + yy + .0005, z, r, o.top, o, seg); }
    if (this.m[3] + y + pts[0][1] < .3 && pts[0][0] > .05) this.foot(x, z, pts[0][0] * 1.8, pts[0][0] * 1.8, .8);
  }
  disc(x, y, z, r, uv, o = {}, seg = 14) { const a = this.P.length / 3, cu = uv === 1 ? null : uv; this.v(x, y, z, 0, 1, 0, cu ? (cu[0] + cu[2]) / 2 : 0, cu ? (cu[1] + cu[3]) / 2 : 0); for (let i = 0; i <= seg; i++) { const q = i / seg * Math.PI * 2, S = Math.sin(q), C = Math.cos(q); this.v(x + S * r, y, z + C * r, 0, 1, 0, cu ? (cu[0] + cu[2]) / 2 + S * (cu[2] - cu[0]) * .48 : 0, cu ? (cu[1] + cu[3]) / 2 + C * (cu[3] - cu[1]) * .48 : 0); } this.tint(seg + 2, cu ? { ...o, c: 0xffffff, l: ATLAS, r: o.tr ?? .35, m: 0 } : o); for (let i = 0; i < seg; i++) this.I.push(a, a + 1 + i, a + 2 + i); }
  cyl(x, y, z, r, h, o = {}, seg = 12, r1 = r) { this.lathe(x, y, z, r1 ? [[r, 0], [r1, h], [0, h]] : [[r, 0], [0, h]], o, seg); }
  ball(x, y, z, a, b = a, d = a, o = {}, s = 10) {
    const q = this.P.length / 3, n = Math.max(5, s * .6 | 0);
    for (let j = 0; j <= n; j++) for (let i = 0; i <= s; i++) { const t = j / n * Math.PI, p = i / s * Math.PI * 2, X = Math.sin(t) * Math.sin(p), Y = -Math.cos(t), Z = Math.sin(t) * Math.cos(p), L = Math.hypot(X / a, Y / b, Z / d); this.v(x + X * a, y + Y * b, z + Z * d, X / a / L, Y / b / L, Z / d / L, 0, 0); }
    this.tint((n + 1) * (s + 1), o); for (let j = 0; j < n; j++) for (let i = 0; i < s; i++) { const k = q + j * (s + 1) + i; this.I.push(k, k + 1, k + s + 2, k, k + s + 2, k + s + 1); }
  }
  // 세워진 그림판 (메뉴판 · 포스터 · 화면): draw(c, W, H)
  board(x, y, z, w, h, draw, o = {}, ry = 0, dpi = 230) {
    let W = Math.min(1020, Math.round(w * dpi)), H = Math.round(W * h / w); if (this.sx + W > 1024) { this.sx = 0; this.sy += this.sh + 3; this.sh = 0; }
    if (this.sy + H > 1024) { const k = Math.max(0, (1024 - this.sy) / H); if (k < .25) { this.at(x, y, z, ry, () => this.box(0, 0, 0, w, h, .02, { c: '#3a3f44', skip: 'kbts' })); return; } W = W * k | 0; H = H * k | 0; }
    const c = this.sc; c.save(); c.translate(this.sx, this.sy); c.beginPath(); c.rect(0, 0, W, H); c.clip(); const k = H / Math.round(h * 200); c.scale(k, k); draw(c, W / k, H / k); c.restore();
    const e = 1.2 / 1024, uv = [this.sx / 1024 + e, 1 - (this.sy + H) / 1024 + e, (this.sx + W) / 1024 - e, 1 - this.sy / 1024 - e]; this.sx += W + 3; this.sh = Math.max(this.sh, H);
    this.at(x, y, z, ry, () => { if (o.frame !== undefined) this.box(0, 0, -.018, w + .05, h + .05, .03, { c: o.frame, r: .5, skip: 'k' }); this.box(0, 0, 0, w, h, .008, { ...o, uv, fl: SIGN, skip: 'kbts', r: o.r ?? .5 }); });
  }
  light(x, y, z, i = 1) { this.lights.push(new THREE.Vector4(x, y, z, i)); }
  geometry() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.P, 3)); g.setAttribute('normal', new THREE.Int8BufferAttribute(this.N.map(v => v * 127), 3, true)); g.setAttribute('uv', new THREE.Uint16BufferAttribute(this.U.map(v => Math.max(0, Math.min(1, v)) * 65535), 2, true));
    g.setAttribute('tint', new THREE.Uint8BufferAttribute(this.C, 4, true)); g.setAttribute('surf', new THREE.Uint8BufferAttribute(this.M, 4, false)); g.setIndex(this.P.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(this.I, 1) : new THREE.Uint16BufferAttribute(this.I, 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, this.H / 2, -this.D / 2), Math.hypot(this.w, this.H, this.D) / 2 + .3); return g;
  }
  // 가구 발밑 그늘 (위에서 본 발자국을 흐리게)
  shade() {
    const n = 64, a = new Float32Array(n * n), sx = this.w / n, sz = this.D / n;
    for (const [x, z, w, d, k] of this.feet) for (let j = 0; j < n; j++) { const dz = Math.max(0, Math.abs((j + .5) * -sz - z) - d / 2); if (dz > .45) continue; for (let i = 0; i < n; i++) { const dx = Math.max(0, Math.abs((i + .5) * sx - this.w / 2 - x) - w / 2), q = Math.hypot(dx, dz); if (q < .45) { const v = k * .72 * (1 - q / .45) ** 2, p = j * n + i; a[p] = 1 - (1 - a[p]) * (1 - v); } } }
    const t = new THREE.DataTexture(Uint8Array.from(a, v => 255 * (1 - Math.min(.86, v))), n, n, THREE.RedFormat); t.unpackAlignment = 1; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
  }
}
export const cell436 = i => [(i % 8 + .012) / 8, 1 - ((i / 8 | 0) + .988) / 8, (i % 8 + .988) / 8, 1 - ((i / 8 | 0) + .012) / 8];

/* ---------- 셰이더 ---------- */
const VERT = `
attribute vec4 tint, surf; varying vec3 vP, vN; varying vec4 vC; varying vec2 vU; flat varying vec3 vS; flat varying vec3 vE;
#include <fog_pars_vertex>
void main(){ vP=position; vN=normal; vC=tint; vU=uv; vS=vec3(surf.x,surf.y/255.,surf.z/255.); vE=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;
 vec4 mvPosition=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mvPosition;
 #include <fog_vertex>
}`;
const FRAG = `
precision highp sampler2DArray;
uniform sampler2DArray tArr; uniform sampler2D tAtlas,tSign,tShade; uniform vec3 uRoom; uniform vec4 uWin; uniform vec4 uL[6]; uniform vec3 uLamp,uAmb,uWall,uSky; uniform float uGain,uScale[16];
varying vec3 vP,vN; varying vec4 vC; varying vec2 vU; flat varying vec3 vS; flat varying vec3 vE;
#include <common>
#include <fog_pars_fragment>
vec3 lin(vec3 c){return c;}
// 매끈한 면에 비치는 방 (상자 반사)
vec3 room(vec3 p,vec3 r){
 vec3 lo=vec3(-uRoom.x*.5,0.,-uRoom.z),hi=vec3(uRoom.x*.5,uRoom.y,0.),t3=max((hi-p)/(r+1e-5*sign(r)+1e-7),(lo-p)/(r+1e-5*sign(r)+1e-7));float t=min(t3.x,min(t3.y,t3.z));vec3 h=p+r*t;
 vec3 c=uWall*(.35+.65*h.y/uRoom.y);
 if(t==t3.y&&r.y>0.){c=uWall*.8;for(int i=0;i<6;i++){vec2 d=abs(h.xz-uL[i].xz);c+=uLamp*uL[i].w*3.*(1.-smoothstep(.08,.34,max(d.x*.45,d.y)));}}
 else if(t==t3.y)c=uWall*.3;
 if(t==t3.z&&r.z>0.)c=mix(c*.4,uSky*1.6,step(h.y,uWin.w));
 return c; }
void main(){
 vec3 V=vP-vE;
 #ifndef OPEN
 if(vE.z<=0.) discard; vec2 q=vE.xy+V.xy*(vE.z/max(1e-4,vE.z-vP.z));
 if(abs(q.x)>uWin.x||q.y<uWin.z||q.y>uWin.w) discard;
 #endif
 vec3 n=normalize(vN); V=normalize(V); if(dot(n,V)>0.) n=-n;
 int L=int(vS.x+.5); float sc=L<16?uScale[L]:1.; vec3 a=abs(n); vec3 P=vP/sc;
 vec2 st=a.y>.7?vec2(P.x,P.z):a.x>.7?vec2(P.z,P.y):vec2(P.x,P.y);
 vec3 t0=texture(tArr,vec3(st,float(min(L,15)))).rgb,t1=texture2D(tAtlas,vU).rgb,t2=texture2D(tSign,vU).rgb;
 vec3 alb=vC.rgb*(L<16?t0:L==100?t1:t2); float ro=clamp(vS.y,.05,1.),me=vS.z,em=vC.a*5.1;
 if(L<16) ro=clamp(ro+(.8-t0.g)*.25,.05,1.);
 vec3 dif=vec3(0.),spe=vec3(0.); vec3 rf=reflect(V,n); float sh=mix(140.,6.,sqrt(ro));
 for(int i=0;i<6;i++){ if(uL[i].w<=0.)continue; vec3 l=uL[i].xyz-vP; float d2=dot(l,l),d=sqrt(d2); l/=d; float k=uL[i].w/(.55+d2*.62);
  dif+=uLamp*k*(max(dot(n,l),0.)*.86+.14*(.5+.5*dot(n,l))); spe+=uLamp*k*pow(max(dot(rf,l),0.),sh)*(sh+6.)*.035; }
 // 창으로 들어온 낮빛
 float win=exp(vP.z*.62); dif+=uSky*win*(.42+.58*max(n.z,0.)+.25*max(n.y,0.));
 // 되비친 빛과 구석 그늘
 float hy=vP.y/uRoom.y; dif+=uAmb*(.78+.3*n.y+.22*hy);
 float ao=1.; ao*=1.-.42*(1.-a.x)*exp(-(uRoom.x*.5-abs(vP.x))*4.5); ao*=1.-.42*(1.-a.z)*exp(-(uRoom.z+vP.z)*4.5); ao*=1.-.3*(1.-a.y)*exp(-(uRoom.y-vP.y)*5.);
 if(a.y>.7&&vP.y<.03) ao*=texture2D(tShade,vec2(vP.x/uRoom.x+.5,-vP.z/uRoom.z)).r; else ao*=1.-.38*(1.-max(n.y,0.))*exp(-max(vP.y,0.)*5.);
 if(n.y<-.5&&vP.y<uRoom.y-.12) ao*=.62;
 float fr=.04+.96*pow(1.-max(dot(-V,n),0.),5.); fr*=1.-ro*.82; vec3 F=mix(vec3(fr),alb*(.75+.25*fr),me);
 vec3 rc=room(vP,normalize(mix(rf,n,ro*ro*.55)));
 vec3 col=alb*(1.-me)*dif*ao+(spe*(1.-ro*.8)+rc*(1.-ro*.62))*F*mix(1.,ao,.6);
 col=mix(col,(L<16?vC.rgb*uLamp*1.05:alb*1.2)*em*.55+col*.25,step(.02,em));
 gl_FragColor=vec4(max(col,0.)*uGain,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 #include <fog_fragment>
}`;
const PORTAL_F = `uniform float uFade; void main(){ float h=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))); if(h>=uFade) discard; gl_FragColor=vec4(0.); }`;
const PUNCH_F = `void main(){ gl_FragDepth=1.; gl_FragColor=vec4(.02,.02,.02,1.); }`, PLANE_V = 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';

/* ---------- 관리: 가까운 가게만 짓고, 가장 가까운 몇 곳만 그림 ---------- */
export class Interiors436 {
  constructor({ lite = false, night = () => 0 } = {}) {
    this.lite = lite; this.night = night; this.near = lite ? 26 : 44; this.max = lite ? 5 : 14; this.items = []; this.t = 0; this.v = new THREE.Vector3(); this.unit = new THREE.PlaneGeometry(1, 1);
  }
  prepare() { if (this.arr) return; this.arr = makeArray(this.lite); this.atlas = makeAtlas(this.lite); this.dark = this.night(); }
  place(it) {
    const { o } = it, G = it.G = new THREE.Group(); G.name = 'interior436'; G.position.set(o.x, o.open ? o.y : o.y - o.h / 2, o.z); G.rotation.y = o.rot || 0; o.g.add(G); G.updateMatrix(); G.updateWorldMatrix(true, false); it.inv = G.matrixWorld.clone().invert(); it.c = new THREE.Vector3(0, o.h / 2, 0).applyMatrix4(G.matrixWorld);
  }
  build(it) {
    this.prepare(); const { o } = it, sill = Math.min(o.sill ?? .16, .9), w = o.w, H = o.open ? o.h : Math.max(2.55, Math.min(3.1, o.h + sill + (o.head ?? .3))), D = o.d || 5.2;
    const b = new Builder436(w, H, D, o.seed ?? it.i), look = roomKinds436(b, { ...o, sill, LAYER, cell: cell436 });
    const u = THREE.UniformsUtils.clone(THREE.UniformsLib.fog); const L = b.lights.slice(0, 6); while (L.length < 6) L.push(new THREE.Vector4(0, -99, 0, 0));
    const sign = new THREE.CanvasTexture(b.sign); sign.colorSpace = THREE.SRGBColorSpace; sign.anisotropy = this.lite ? 2 : 8; const col = c => new THREE.Color(c);
    it.lamp = look.power ?? 1; it.tex = [sign, b.shade()];
    Object.assign(u, { tArr: { value: this.arr }, tAtlas: { value: this.atlas }, tSign: { value: sign }, tShade: { value: it.tex[1] }, uRoom: { value: new THREE.Vector3(w, H, D) }, uWin: { value: new THREE.Vector4(w / 2, 0, sill, sill + o.h) }, uL: { value: L }, uLamp: { value: col(look.lamp || '#fff1dc') }, uAmb: { value: col(look.amb || '#8d8378').multiplyScalar(.62) }, uWall: { value: col(look.wall || '#b9ad9c') }, uSky: { value: new THREE.Color() }, uGain: { value: 1 }, uScale: { value: METRES } });
    it.mat = new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: FRAG, fog: true, side: THREE.DoubleSide, defines: o.open ? { OPEN: 1 } : {} }); it.mesh = new THREE.Mesh(b.geometry(), it.mat); it.mesh.position.y = -sill; it.mesh.renderOrder = 9001;
    if (o.open) { it.mesh.position.y = 0; it.mesh.renderOrder = 0; it.G.add(it.mesh); it.mesh.updateMatrix(); it.mesh.matrixAutoUpdate = false; it.G.updateMatrixWorld(true); it.on = 1; return; }   // 들어갈 수 있는 가게: 창 구멍 없이 그대로 그림
    it.pm = new THREE.ShaderMaterial({ uniforms: { uFade: { value: 0 } }, vertexShader: PLANE_V, fragmentShader: PORTAL_F, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2, colorWrite: false, depthWrite: false, stencilWrite: true, stencilRef: 1, stencilZPass: THREE.ReplaceStencilOp });
    const hole = new THREE.Mesh(this.unit, it.pm), punch = it.punch = new THREE.Mesh(this.unit, this.punchM ||= new THREE.ShaderMaterial({ vertexShader: PLANE_V, fragmentShader: PUNCH_F, depthFunc: THREE.AlwaysDepth, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.EqualStencilFunc }));
    for (const m of [hole, punch]) { m.scale.set(w, o.h, 1); m.position.set(0, o.h / 2, .004); } hole.renderOrder = 9000; punch.renderOrder = 9001; it.mesh.renderOrder = 9002; it.G.add(hole, punch, it.mesh); it.hole = hole;
    // 스텐실이 없는 작은 화면(차 거울 · CCTV)에서는 원래 유리 그림을 그대로 보여 줌
    punch.onBeforeRender = it.mesh.onBeforeRender = r => { const t = r.getRenderTarget(), ok = !t || t.stencilBuffer; punch.material.depthFunc = ok ? THREE.AlwaysDepth : THREE.NeverDepth; };
    for (const m of [hole, punch, it.mesh]) { m.userData.interior436 = true; m.updateMatrix(); m.matrixAutoUpdate = false; } it.G.updateMatrixWorld(true); it.tris = b.I.length / 3;
  }
  drop(it) { it.mesh.geometry.dispose(); it.mat.dispose(); it.pm?.dispose(); it.tex.forEach(t => t.dispose()); it.G.remove(it.mesh); if (it.hole) it.G.remove(it.hole, it.punch); it.mesh = null; it.on = 0; }
  shown(o) { for (; o; o = o.parent) if (!o.visible) return false; return true; }
  light(it, N) { const u = it.mat.uniforms; u.uSky.value.setRGB(.5, .58, .66).multiplyScalar(1 - N).addScalar(.015); u.uGain.value = it.lamp * (1.45 - .4 * N); }
  sync() { while (this.items.length < SHOPS.length) this.items.push({ o: SHOPS[this.items.length], i: this.items.length, on: 0 }); }   // 거리는 나중에 이어서 지어짐
  // 불러오는 동안 창 너머 방과 들어가는 방을 하나씩 지어, 셰이더를 다른 재질과 함께 미리 준비 (걷다가 멈칫하지 않게)
  warm() { this.prepare(); this.sync(); for (const open of [false, true]) { const it = this.items.find(i => !!i.o.open === open); if (!it || it.mesh) continue; if (!it.G) this.place(it); this.build(it); it.keep = true; this.light(it, this.night()); } }
  tick(dt, camera) {
    if ((this.t -= dt) > 0 && !this.fading) return; if (this.t <= 0) this.t = .12;
    this.sync();
    const C = camera.position, N = this.night(); let built = false; const list = [];
    for (const it of this.items) { if (!it.G) this.place(it); it.d = it.c.distanceTo(C); it.front = this.v.copy(C).applyMatrix4(it.inv).z > .02; if (it.d < this.near + 14) list.push(it); else if (it.mesh) { it.G.visible = false; if (!it.keep && it.d > this.near + (this.lite ? 30 : 70)) this.drop(it); } }
    list.sort((a, b) => a.d - b.d); let n = 0; this.fading = false;
    for (const it of list) {
      if (it.o.open) { const v = it.d < this.near && this.shown(it.o.g); if (v && !it.mesh) { if (built) continue; built = true; this.build(it); } if (it.mesh) { it.G.visible = v; this.light(it, N); } continue; }
      if (!it.front || !this.shown(it.o.g)) { if (it.mesh) it.G.visible = false; continue; }
      if (!it.mesh) { if (built) continue; built = true; this.build(it); }
      const want = n++ < this.max && it.d < this.near ? 1 : 0; it.on = it.on < want ? Math.min(1, it.on + dt * 4) : it.on > want ? Math.max(0, it.on - dt * 4) : want; if (it.on !== want) this.fading = true;
      it.G.visible = it.on > 0; it.pm.uniforms.uFade.value = it.on; this.light(it, N);
    }
  }
}
