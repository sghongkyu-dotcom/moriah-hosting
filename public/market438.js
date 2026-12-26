// v438: 인헌시장 장보기 심부름 · 시장 먹방.
// 골목 좌판 12곳에 상인이 서고, 입구의 집사님이 장보기를 부탁해요. 골목 끝 분식 노점에서는 들고 다니며 먹어요.
import * as THREE from 'three';
import { createStalls439 } from './market439.js?v=439';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/* ---------- 좌판 ---------- */
const CX = 175.5, STEP = 2.65, SNACK_Z = -49.05;
export const MK_CAP = 200;
const G = (id, em, n, u, won) => ({ id, em, n, u, won });
// 순서는 골목 좌판 순서 그대로 (입구 → 안쪽) · 이름은 좌판 앞 이름표와 같음
const STALLS = [
  { side: -1, k: 0, n: '수박 · 참외', em: '🍉', call: '꿀수박이요~ 두드려 보고 가세요!', g: [G('wm', '🍉', '수박', '통', 18000), G('cm', '🍈', '참외', '개', 2000), G('ct', '🍅', '방울토마토', '팩', 4000)] },
  { side: -1, k: 1, n: '오이 · 당근', em: '🥕', call: '아침에 들어온 싱싱한 채소예요~', g: [G('cu', '🥒', '오이', '개', 1000), G('ca', '🥕', '당근', '개', 1000), G('zu', '🥬', '애호박', '개', 1800)] },
  { side: -1, k: 2, n: '떡 · 한과', em: '🍡', call: '방금 쪄서 말랑말랑해요~', g: [G('in', '🍡', '인절미', '팩', 4000), G('sp', '🥟', '송편', '팩', 5000), G('yg', '🍪', '약과', '봉', 5000)] },
  { side: -1, k: 3, n: '건어물', em: '🐟', call: '국물엔 역시 멸치죠! 맛보고 가요~', g: [G('an', '🐟', '멸치', '봉', 8000), G('sq', '🦑', '오징어', '마리', 6000), G('po', '🐠', '황태', '마리', 5000)] },
  { side: -1, k: 4, n: '윤가네반찬', em: '🥗', call: '집밥 반찬 있어요~ 오늘 무쳤어요!', g: [G('ki', '🥬', '김치', '통', 9000), G('na', '🌿', '나물', '팩', 4000), G('jj', '🥩', '장조림', '팩', 6000)] },
  { side: -1, k: 5, n: '잡곡 · 콩', em: '🌾', call: '밥맛이 달라지는 잡곡이에요~', g: [G('ba', '🌾', '찰보리', '봉', 5000), G('be', '🫘', '서리태', '봉', 8000), G('br', '🍚', '현미', '봉', 6000)] },
  { side: 1, k: 0, n: '사과 · 복숭아', em: '🍎', call: '사과가 아주 달아요~ 한 알 드셔 봐요!', g: [G('ap', '🍎', '사과', '개', 1500), G('pe', '🍑', '복숭아', '개', 2500), G('pl', '🟣', '자두', '개', 1000)] },
  { side: 1, k: 1, n: '배 · 감귤', em: '🍊', call: '겨울엔 귤이죠! 한 봉지 담아 드려요~', g: [G('pr', '🍐', '배', '개', 3000), G('ma', '🍊', '감귤', '봉', 5000), G('ha', '🟠', '한라봉', '개', 3500)] },
  { side: 1, k: 2, n: '손만두', em: '🥟', call: '김 모락모락 손만두 나왔어요~', g: [G('mm', '🥟', '고기만두', '팩', 5000), G('mk', '🌶️', '김치만두', '팩', 5000), G('mw', '🥮', '왕만두', '팩', 6000)] },
  { side: 1, k: 3, n: '정육', em: '🥩', call: '오늘 고기 좋습니다! 말씀만 하세요~', g: [G('sb', '🥓', '삼겹살', '근', 15000), G('mo', '🍖', '목살', '근', 14000), G('hw', '🥩', '한우', '근', 38000)] },
  { side: 1, k: 4, n: '두부 · 묵', em: '🧈', call: '따끈한 손두부 나왔습니다~', g: [G('td', '🧈', '손두부', '모', 3000), G('mu', '🟫', '도토리묵', '모', 4000), G('sd', '🍮', '순두부', '봉', 2000)] },
  { side: 1, k: 5, n: '달걀', em: '🥚', call: '알이 굵어요~ 조심히 담아 드릴게요!', g: [G('eg', '🥚', '특란', '판', 7000), G('el', '🥚', '대란', '판', 6500), G('ey', '🐣', '유정란', '판', 9000)] }
];
const GOOD = {}; STALLS.forEach((s, i) => s.g.forEach(g => { g.st = i; GOOD[g.id] = g; }));
const stX = s => CX + s.side * 1.72, stZ = s => -32.4 - STEP * s.k;

/* ---------- 심부름 ---------- */
const ERR = {
  e: { nm: '쉬운 심부름', em: '🌱', t: 90, pay: 15, L: [
    ['된장찌개 재료', '저녁에 된장찌개를 끓이려고요.', { td: 1, zu: 1, an: 1 }], ['떡만둣국 재료', '추운데 만둣국 한 그릇 해야지요.', { mm: 1, eg: 1, ki: 1 }],
    ['아이들 간식', '주일학교 아이들 간식이에요.', { ma: 2, yg: 1, ct: 1 }], ['김밥 재료', '소풍 가는 손주 김밥을 싸려고요.', { cu: 2, ca: 1, el: 1 }], ['잡곡밥 한 상', '건강하게 잡곡밥을 지어 보려고요.', { br: 1, be: 1, na: 1 }] ] },
  b: { nm: '잔칫날 장보기', em: '🎉', t: 150, pay: 30, L: [
    ['구역 식구 비빔밥', '구역 식구들이랑 비빔밥을 먹기로 했어요.', { na: 2, ca: 1, cu: 1, ey: 1, hw: 1 }], ['심방 과일바구니', '아픈 성도님께 가져갈 과일바구니예요.', { ap: 3, pr: 2, ha: 2, cm: 1, in: 1 }],
    ['청년부 제육볶음', '청년부 점심은 제육볶음이에요!', { mo: 2, zu: 1, ki: 1, td: 2, ba: 1 }], ['성탄 잔칫상', '성탄절에 다 같이 나눠 먹을 거예요.', { sp: 2, mw: 2, sb: 2, ma: 3, yg: 1 }] ] },
  m: { nm: '기억력 장보기', em: '🧠', t: 120, pay: 38, L: [
    ['황태해장국', '제가 불러 드리는 걸 잘 기억해 주세요!', { po: 1, sd: 2, el: 1, ba: 1 }], ['도토리묵 무침', '적을 종이가 없네요. 외워 주실 수 있죠?', { mu: 2, cu: 1, jj: 1, an: 1 }],
    ['다과상 차리기', '손님이 오신대요. 얼른 부탁해요!', { yg: 2, pr: 1, in: 1, pl: 3 }], ['김치만두전골', '전골은 재료가 생명이에요. 꼭 기억하세요!', { mk: 2, sd: 1, be: 1, sq: 1 }] ] }
};
const unit = (g, n) => `${n}${g.u}`;

/* ---------- 길거리 음식 ---------- */
export const FOODS = {
  t: { em: '🌶️', n: '떡볶이', p: 4, hot: 90, d: '매콤달콤 쫄깃한 밀떡', say: ['맵지만 맛있다!', '떡이 쫄깃쫄깃해~', '이 양념 뭐지? 최고야!'] },
  o: { em: '🍢', n: '어묵꼬치', p: 2, hot: 84, d: '뜨끈한 국물에서 바로 건져요', say: ['국물이 쏙 배었어!', '아~ 뜨끈하다', '겨울엔 역시 어묵이지'] },
  h: { em: '🥞', n: '씨앗호떡', p: 3, hot: 96, d: '꿀이 주르륵, 뜨거우니 조심!', say: ['꿀이 주르륵~', '겉은 바삭, 속은 달콤!', '씨앗이 오독오독해'] },
  b: { em: '🐟', n: '붕어빵', p: 3, hot: 88, d: '머리부터? 꼬리부터?', say: ['팥이 꽉 찼어!', '머리부터 냠!', '꼬리까지 바삭바삭해'] }
};

/* ---------- 여러 조각을 한 덩어리로 (그리기 부담 줄이기) ---------- */
const mats = {};
const vmat = k => mats[k] ||= new THREE.MeshStandardMaterial(k === 'g' ? { vertexColors: true, roughness: .24 } : k === 's' ? { vertexColors: true, roughness: .32, metalness: .75 } : { vertexColors: true, roughness: .72 });
/* 노점 불빛: 밤에는 전구 아래 음식이 제 색으로 따뜻하게 보이게 */
const lamp = { value: 0 };
const lit = k => mats['L' + k] ||= (() => { const m = vmat(k).clone(); m.onBeforeCompile = s => { s.uniforms.uLamp = lamp; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLamp;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vColor.rgb * vec3(1.0, .8, .56) * uLamp;'); }; return m; })();
function tint(geo, m4, color) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone(); for (const n of Object.keys(g.attributes)) if (n !== 'position' && n !== 'normal' && n !== 'color') g.deleteAttribute(n);
  g.morphAttributes = {}; g.applyMatrix4(m4); const n = g.attributes.position.count, a = new Float32Array(n * 3), v = g.attributes.color?.array; for (let i = 0; i < n * 3; i += 3) { a[i] = color.r * (v ? v[i] : 1); a[i + 1] = color.g * (v ? v[i + 1] : 1); a[i + 2] = color.b * (v ? v[i + 2] : 1); } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g;
}
export class Kit {
  constructor() { this.b = {}; this.o = new THREE.Object3D(); this.M = null; }
  add(geo, col, x = 0, y = 0, z = 0, { r = [0, 0, 0], s = 1, k = 'm' } = {}) { const o = this.o; o.position.set(x, y, z); o.rotation.set(...r); Array.isArray(s) ? o.scale.set(...s) : o.scale.setScalar(s); o.updateMatrix(); if (this.M) o.matrix.premultiply(this.M); (this.b[k] ||= []).push(tint(geo, o.matrix, new THREE.Color(col))); return this; }
  box(w, h, d, col, x, y, z, o) { return this.add(new THREE.BoxGeometry(w, h, d), col, x, y, z, o); }
  cyl(a, b, h, col, x, y, z, o, n = 16) { return this.add(new THREE.CylinderGeometry(a, b, h, n), col, x, y, z, o); }
  bake(to, shadow = true, glow = false) { for (const k in this.b) { const m = new THREE.Mesh(mergeGeometries(this.b[k]), glow ? lit(k) : vmat(k)); m.castShadow = shadow; m.receiveShadow = true; m.userData.cln = 1; to.add(m); } return to; }
}
/* 캐릭터 한 명(약 30조각)을 몸 · 머리 · 팔 · 다리 6조각으로 */
function fuse(root, stop = []) {
  root.updateMatrixWorld(true); const inv = root.matrixWorld.clone().invert(), list = [], m4 = new THREE.Matrix4();
  (function go(o) { for (const c of o.children) { if (stop.includes(c)) continue; if (c.isMesh && !Array.isArray(c.material) && !c.material.map && c.visible) list.push(c); go(c); } })(root);
  if (!list.length) return; const skin = new THREE.Color('#f6d3b8');
  const gs = list.map(o => { const c = o.material.color.clone(); if (o.material.transparent) c.lerp(skin, .35); return tint(o.geometry, m4.multiplyMatrices(inv, o.matrixWorld), c); });
  for (const o of list) o.parent.remove(o); const m = new THREE.Mesh(mergeGeometries(gs), vmat('m')); m.castShadow = true; m.receiveShadow = true; m.userData.cln = 1; root.add(m); for (const g of gs) g.dispose();
}
export function fuseChibi(m) { const c = m.userData.chibi, L = [c.head, ...c.arms, ...c.legs]; for (const p of L) fuse(p); fuse(c.bodyG, L); c.eyes = []; return m; }

/* ---------- 음식 모양 ---------- */
/* 위에서부터 베어 먹은 모양: top보다 위를 잘라 내고 잘린 자리를 이빨 자국처럼 물결로 */
function bitten(P, top) {
  const out = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], A = a[1] <= top, B = b[1] <= top; if (A) out.push(a); if (A !== B) { const f = (top - a[1]) / (b[1] - a[1]); out.push([a[0] + (b[0] - a[0]) * f, top, A ? 1 : 2]); } }
  const i = out.findIndex(p => p[2] === 1); if (i >= 0) { const p = out[i], q = out[(i + 1) % out.length], w = []; for (let j = 1; j < 12; j++) { const u = j / 12; w.push([p[0] + (q[0] - p[0]) * u, top - Math.abs(Math.sin(u * Math.PI * 3)) * .011]); } out.splice(i + 1, 0, ...w); }
  return out;
}
const slab = (P, d, bev = .007) => { const s = new THREE.Shape(P.map(p => new THREE.Vector2(p[0], p[1]))); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: bev > 0, bevelSize: bev * .8, bevelThickness: bev, bevelSegments: 2 }); g.translate(0, 0, -d / 2); return g; };
const DISC = Array.from({ length: 36 }, (_, i) => { const a = i / 36 * 6.2832, r = .064 + Math.sin(a * 3 + 1) * .002; return [Math.sin(a) * r, .075 + Math.cos(a) * r]; }).reverse();
const FISH = [[-.012, .005], [-.042, -.012], [-.05, .012], [-.028, .038], [-.044, .07], [-.05, .1], [-.044, .13], [-.026, .156], [0, .168], [.026, .156], [.042, .13], [.046, .1], [.062, .088], [.056, .072], [.04, .066], [.026, .036], [.046, .008], [.036, -.014]].reverse();
function odengGeo(h, w = .03, d = .034) { const n = 40, L = [], R = []; for (let i = 0; i <= n; i++) { const u = i / n, x = Math.sin(u * h / .034 * Math.PI) * w, y = u * h, dx = Math.cos(u * h / .034 * Math.PI) * w * Math.PI / .034, l = Math.hypot(dx, 1), nx = 1 / l * .0065, ny = -dx / l * .0065; L.push([x + nx, y + ny]); R.push([x - nx, y - ny]); } return slab(L.concat(R.reverse()), d, .002); }
/* k: t 떡볶이 · o 어묵 · h 호떡 · b 붕어빵 · left 4~1 */
function foodKit(k, left) {
  const K = new Kit(), f = left / 4;
  if (k === 't') {
    K.cyl(.058, .044, .085, '#fbf6ea', 0, .03, 0, {}, 20).cyl(.0585, .054, .022, '#d8342a', 0, .058, 0, {}, 20).cyl(.053, .053, .004, '#b3220f', 0, .073, 0, { k: 'g' }, 18);
    const T = [[-.02, .085, .012, .3, .5], [.022, .087, .008, -.4, 1.9], [0, .092, -.02, .2, 2.7], [.004, .1, .016, -.2, 1.1], [-.026, .098, -.014, .5, .1], [.028, .1, -.016, .3, 2.2], [0, .112, 0, .15, .8]];
    for (const [x, y, z, a, b] of T.slice(0, Math.ceil(T.length * f))) K.add(new THREE.CapsuleGeometry(.0115, .05, 4, 8), '#d9432a', x, y, z, { r: [Math.PI / 2 + a * .4, b, 0], k: 'g' });
    if (left > 1) K.box(.045, .004, .035, '#d99a4c', .018, .108, .022, { r: [.4, .6, .2], k: 'g' }); if (left > 2) K.add(new THREE.SphereGeometry(.02, 12, 8), '#fff4e2', -.028, .102, .018, { s: [1, .8, 1.15], k: 'g' });
    K.cyl(.0016, .0016, .11, '#e3c58e', .012, .135, .01, { r: [.2, 0, -.35] }, 5);
  } else if (k === 'o') {
    const h = .035 + .135 * f; K.cyl(.0035, .0035, .3, '#e0bf86', 0, .1, 0, {}, 7).add(odengGeo(h), '#dba65c', 0, .06, 0, { k: 'g' });
  } else {
    const fish = k === 'b', P = fish ? FISH : DISC, y0 = fish ? -.014 : .011, H = fish ? .182 : .128, top = left === 4 ? 9 : y0 + H * (.3 + .7 * (left - .35) / 4), S = left === 4 ? P : bitten(P, top);
    K.add(slab(S, fish ? .03 : .014, .008), fish ? '#c8812f' : '#cf8a37', 0, 0, 0);
    if (left < 4) for (const x of [-.02, 0, .02]) K.add(new THREE.SphereGeometry(.0095, 8, 6), fish ? '#4a1c1a' : '#5b2b0c', x * (fish ? .8 : 1.2), top - .014, 0, { s: [1.3, .8, 1], k: 'g' });
    if (fish) { if (left === 4) for (const s of [-1, 1]) K.add(new THREE.SphereGeometry(.006, 8, 6), '#5d3312', -.012, .138, s * .023);
      for (const s of [-1, 1]) for (let j = 0; j < 3; j++) for (let i = -1; i < 2; i++) if (.06 + j * .023 < Math.min(top, .12)) K.add(new THREE.TorusGeometry(.0095, .0017, 4, 8, Math.PI), '#9a5a1c', i * .021 + (j % 2) * .008, .062 + j * .021, s * .023); }
    else for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .012 + (i % 4) * .011, y = .075 + Math.cos(a) * r; if (y < top - .012) K.add(new THREE.SphereGeometry(.012, 8, 6), i % 2 ? '#a7611d' : '#b9701f', Math.sin(a) * r, y, s * .013, { s: [1, 1, .25] }); }
    K.box(.108, .072, .06, '#fbf5e6', 0, .012, 0, { r: [0, 0, .04] }).box(.109, .014, .061, fish ? '#c8852f' : '#cf3b2c', 0, .026, 0, { r: [0, 0, .04] });
  }
  return K;
}
function basketKit(lv) {
  const K = new Kit(), w = '#c79a5b', d = '#a87a40'; K.cyl(.115, .088, .1, w, 0, -.19, 0, { s: [1.18, 1, .85] }, 20);
  for (let i = 0; i < 4; i++) K.add(new THREE.TorusGeometry(.092 + i * .0085, .006, 5, 24), i % 2 ? w : d, 0, -.23 + i * .028, 0, { r: [Math.PI / 2, 0, 0], s: [1.18, .85, 1] });
  K.cyl(.103, .103, .006, '#7d5a30', 0, -.142, 0, { s: [1.18, 1, .85] }, 20).add(new THREE.TorusGeometry(.115, .0085, 6, 24, Math.PI), d, 0, -.14, 0, { s: [1.06, 1.22, 1] });
  const B = [['#d23a2a', -.05, 0], ['#f29a2a', .035, .035], ['#f3eedd', .04, -.035], ['#6aa045', -.015, .04], ['#e9c14a', -.02, -.04], ['#b8402e', .075, 0], ['#8fbf5a', -.085, .015]];
  B.slice(0, [0, 3, 5, 7][lv]).forEach(([c, x, z], i) => i === 2 ? K.box(.05, .045, .05, c, x, -.122, z, { r: [0, .4, 0] }) : K.add(new THREE.SphereGeometry(.031, 12, 9), c, x, -.122 + (i > 4 ? .012 : 0), z));
  if (lv > 1) K.cyl(.011, .011, .17, '#5f9a3c', .0, -.075, .02, { r: [.1, 0, .55] }, 8).cyl(.006, .012, .05, '#f4f4e6', .045, -.142, .02, { r: [.1, 0, .55] }, 8);
  return K;
}

/* ---------- 화면 꾸밈 ---------- */
const CSS = `
#mkBtn{display:none;position:fixed;left:50%;bottom:222px;transform:translateX(-50%);z-index:27;border:0;border-radius:99px;padding:11px 18px;font:inherit;font-size:15px;font-weight:800;background:#b4501f;color:#fff;box-shadow:0 6px 18px rgba(0,0,0,.3),inset 0 0 0 2px #ffd98a;cursor:pointer;white-space:nowrap}#mkBtn.show{display:block}
#mkBtn kbd,#mkEat kbd{background:rgba(255,255,255,.24);border-radius:5px;padding:1px 6px;margin-left:6px;font-size:12px}
#mkP{display:none;position:fixed;left:50%;bottom:84px;transform:translateX(-50%);z-index:41;width:min(470px,94vw);max-height:min(74vh,620px);overflow:auto;background:#fffaf0;color:#3b2a1c;border-radius:20px;padding:16px;box-sizing:border-box;box-shadow:0 14px 40px rgba(0,0,0,.42);font-size:14px;line-height:1.5}#mkP.show{display:block}
#mkP h3{margin:0 40px 4px 0;font-size:18px;font-weight:900;color:#8a3a12}#mkP .x{position:absolute;right:12px;top:12px;width:34px;height:34px;border:0;border-radius:50%;background:#f1e3cc;color:#6b4a2c;font-size:15px;font-weight:900;cursor:pointer}
#mkP .say{background:#fff;border-radius:4px 14px 14px 14px;padding:9px 12px;margin:8px 0 10px;box-shadow:0 2px 8px rgba(90,50,10,.1)}#mkP .sub{font-size:12.5px;color:#8b7055}
.mkR{display:flex;align-items:center;gap:11px;background:#fff;border-radius:14px;padding:9px 11px;margin-top:8px;box-shadow:0 1px 5px rgba(90,50,10,.1)}.mkR>.em{font-size:28px;width:36px;text-align:center;flex:none}.mkR>div{flex:1;min-width:0}.mkR b{font-size:15px}.mkR small{display:block;font-size:12.5px;color:#8b7055}.mkR.done{background:#eef7e6}
#mkP button.pri,.mkR button{border:0;border-radius:99px;padding:9px 15px;font:inherit;font-size:14px;font-weight:800;background:#b4501f;color:#fff;cursor:pointer;white-space:nowrap}#mkP button:disabled{opacity:.38;cursor:default}
.mkQ{display:flex;align-items:center;gap:7px;flex:none}.mkQ button{width:38px;height:38px;padding:0;font-size:19px;line-height:1}.mkQ button.m{background:#eadbc2;color:#6b4a2c}.mkQ i{font-style:normal;font-weight:900;font-size:17px;min-width:20px;text-align:center}
#mkP .row{display:flex;gap:8px;margin-top:12px}#mkP .row button{flex:1;border:0;border-radius:99px;padding:11px;font:inherit;font-weight:800;background:#efe1ca;color:#6b4a2c;cursor:pointer}#mkP .row button.pri{background:#b4501f;color:#fff}
#mkP .star{text-align:center;font-size:36px;letter-spacing:4px;margin:4px 0}#mkP .star i{font-style:normal;opacity:.22;filter:grayscale(1)}#mkP .sum{text-align:center;font-size:17px;font-weight:900;color:#8a3a12;margin:6px 0}
#mkMemo{display:none;position:fixed;left:14px;top:148px;z-index:26;width:204px;box-sizing:border-box;background:linear-gradient(#fff8dc,#fdf0c4);color:#4a3520;border-radius:4px 4px 14px 4px;padding:11px 13px 10px;box-shadow:0 8px 22px rgba(0,0,0,.32);transform:rotate(-1deg);font-size:13.5px;line-height:1.45;pointer-events:auto}#mkMemo.show{display:block}
#mkMemo b.t{display:block;font-size:14.5px;font-weight:900;color:#8a3a12;margin-right:22px}#mkMemo .bar{height:6px;border-radius:9px;background:#e6d3a0;margin:6px 0 7px;overflow:hidden}#mkMemo .bar i{display:block;height:100%;background:#4f9a4a;border-radius:9px}#mkMemo.low .bar i{background:#d8432c}
#mkMemo .tm{float:right;font-weight:900;font-variant-numeric:tabular-nums}#mkMemo.low .tm{color:#d8432c}#mkMemo li{list-style:none;display:flex;justify-content:space-between;gap:6px;border-bottom:1px dashed #dcc68e;padding:3px 0}#mkMemo ul{margin:0;padding:0}#mkMemo li.ok{color:#3f8a3a;font-weight:800}#mkMemo li.bad{color:#c03a22}
#mkMemo .q{position:absolute;right:7px;top:7px;border:0;background:none;color:#a5875a;font-size:14px;font-weight:900;cursor:pointer;padding:5px}#mkMemo .ph{margin-top:8px;width:100%;border:0;border-radius:99px;padding:8px;background:#8a3a12;color:#fff;font:inherit;font-size:12.5px;font-weight:800;cursor:pointer}#mkMemo .go{margin-top:7px;font-size:12.5px;font-weight:800;color:#3f8a3a}
#mkEat{display:none;position:fixed;left:50%;bottom:96px;transform:translateX(-50%);z-index:27;align-items:center;gap:8px;background:rgba(45,26,14,.88);color:#fff3dc;border-radius:99px;padding:7px 8px 7px 15px;box-shadow:0 8px 22px rgba(0,0,0,.35);pointer-events:auto;white-space:nowrap}#mkEat.show{display:flex}
#mkEat .fd{font-size:14px;font-weight:800}#mkEat .fd small{display:block;font-size:11.5px;font-weight:700;opacity:.85}#mkEat .tp{position:relative;width:112px;height:12px;border-radius:9px;background:linear-gradient(90deg,#6fb4e8 0 34%,#5cc26a 34% 72%,#ef5a35 72%)}#mkEat .tp i{position:absolute;top:-4px;width:6px;height:20px;border-radius:4px;background:#fff;box-shadow:0 0 0 2px rgba(0,0,0,.45);margin-left:-3px;transition:left .2s}
#mkEat button{border:0;border-radius:99px;padding:10px 14px;font:inherit;font-size:14px;font-weight:800;cursor:pointer;background:#5b8fb8;color:#fff}#mkEat button.b{background:#e0702a}#mkEat button:disabled{opacity:.5}
.mkTag{background:#b4501f!important;color:#fff!important;font-weight:800}
#mkEat.ne .b kbd{display:none}
body.touch #mkBtn kbd,body.touch #mkEat kbd{display:none}
@media (max-width:1100px){body.mkEr #where{visibility:hidden}#mkMemo{left:max(12px,env(safe-area-inset-left));top:calc(12px + env(safe-area-inset-top));width:172px;font-size:12px;padding:8px 10px}#mkMemo b.t{font-size:12.5px}#mkMemo li{padding:1px 0}#mkMemo .bar{margin:4px 0}}
@media (max-height:480px){#mkP{bottom:10px;max-height:94vh}#mkBtn{bottom:120px}#mkEat{bottom:16px}}`;

export function createMarket438(D) {
  const { app, scene, $, ui, WAL, INV, VIT, CLN, FEED, net, dayKey, makeChibi, animChibi, custLook, makeBubble, holdAt, handLocal, addSteam, canvasTex, nightGlow, busy, winter, CSS2DObject } = D;
  const hv = new THREE.Vector3(), pick = a => a[Math.random() * a.length | 0], clamp = (v, a, b) => Math.max(a, Math.min(b, v)), josa = (s, a, b) => { const c = s.charCodeAt(s.length - 1) - 0xAC00; return s + (c >= 0 && c % 28 ? a : b); };
  const M = {
    built: false, g: null, npc: [], near: null, open: '', er: null, food: null, offers: null, biteT: 0, chew: 0, blowT: 0, callT: 4, t: 0, uiT: 0,
    save() { return INV.d.mk ||= { n: 0, f: {}, cp: 0, day: '', s: {} }; },
    used() { const a = WAL.d.act || {}; return a.mkD === dayKey() ? a.mk || 0 : 0; },
    /* 오늘 한도 안에서만 받기 */
    pay(n, why) { const a = WAL.d.act; if (a.mkD !== dayKey()) { a.mkD = dayKey(); a.mk = 0; } const v = Math.min(n, MK_CAP - a.mk); if (v > 0) WAL.act('mk', v, MK_CAP, why); return Math.max(0, v); },
    /* 골목 안에서는 카메라도 골목 안에 */
    inAisle(p) { return p.z < -30 && p.z > -48.9 && Math.abs(p.x - CX) < 1.7 && p.y < -9.6 && p.y > -11.2; },
    camWalls: [{ x1: CX - 4, x2: CX - 1.8, z1: -52, z2: -29.8 }, { x1: CX + 1.8, x2: CX + 4, z1: -52, z2: -29.8 }, { x1: CX - 4, x2: CX + 4, z1: -52, z2: -50.2 }],
    gy(x, z) { return app.world.groundAt(x, z, -9.6); },

    /* ---------- 소리 ---------- */
    snd(k) { try { const ac = this.ac ||= new (window.AudioContext || window.webkitAudioContext)(), t = ac.currentTime;
      const nz = (o, d, f, v, q = 1) => { const n = ac.sampleRate * d | 0, b = ac.createBuffer(1, n, ac.sampleRate), a = b.getChannelData(0); for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / n); const s = ac.createBufferSource(), F = ac.createBiquadFilter(), g = ac.createGain(); F.type = 'bandpass'; F.frequency.value = f; F.Q.value = q; g.gain.value = v; s.buffer = b; s.connect(F).connect(g).connect(ac.destination); s.start(t + o); };
      const tn = (f, o, d, v = .05) => { const s = ac.createOscillator(), g = ac.createGain(); s.type = 'triangle'; s.frequency.value = f; g.gain.setValueAtTime(v, t + o); g.gain.exponentialRampToValueAtTime(.001, t + o + d); s.connect(g).connect(ac.destination); s.start(t + o); s.stop(t + o + d); };
      if (k === 'bite') { nz(0, .07, 1900, .3); nz(.26, .06, 1300, .16); nz(.5, .06, 1100, .13); nz(.74, .06, 1000, .1); }
      else if (k === 'blow') nz(0, .42, 1500, .16, .6); else if (k === 'put') { nz(0, .06, 700, .28); tn(620, .02, .1); } else if (k === 'back') tn(360, 0, .12); else if (k === 'coin') { tn(990, 0, .1); tn(1480, .07, .25); }
      else if (k === 'win') [523, 659, 784, 1046].forEach((f, i) => tn(f, i * .11, .35, .06)); } catch (_) {} },

    /* ---------- 시장 짓기 ---------- */
    person(o, x, z, ry) { const m = fuseChibi(makeChibi(o)); m.position.set(x, this.gy(x, z), z); m.rotation.y = ry; this.g.add(m); const n = { m, c: m.userData.chibi, x, z, ry, bub: makeBubble(m, 1.95) }; this.npc.push(n); return n; },
    build() {
      if (this.built || !app.ext?.zonesDone || !app.world) return; this.built = true; const g = this.g = new THREE.Group(); g.name = 'market438'; scene.add(g);
      const LOOK = [[1, '#2f6b4f', '#e2574a'], [5, '#4a7a3a', '#f2c230'], [3, '#a5485e', null], [8, '#2f5f8a', '#2f5f8a'], [6, '#b0452e', '#f4efe2'], [0, '#7a5a34', null], [2, '#c0392b', null], [11, '#d9822b', '#d9822b'], [13, '#f1ece0', '#f1ece0'], [4, '#8a1f24', null], [16, '#e9e4d6', '#5a7a9a'], [9, '#c99a2a', null]];
      STALLS.forEach((s, i) => { const [l, ap, hb] = LOOK[i], o = Object.assign({}, custLook(l), { apron: ap, headband: hb, dress: false, tie: null, vest: null, cup: false, beanie: null, cap: null, suit: false, bible: false });
        s.npc = this.person(o, CX + s.side * 1.66, stZ(s) - 1.34, -s.side * Math.PI / 2); s.npc.st = s; s.npc.m.position.y += .2; s.npc.m.traverse(o => { o.castShadow = false; }); new Kit().box(.52, .24, .5, '#8a6238', 0, -.02, 0).box(.54, .03, .52, '#a87a48', 0, .1, 0).bake(s.npc.box = new THREE.Group()); s.npc.box.position.set(s.npc.x, s.npc.m.position.y - .115, s.npc.z); g.add(s.npc.box); });
      const R = this.req = this.person(Object.assign({}, custLook(1), { cloth: '#7a4a6a', scarf: '#e8b84a', hair: '#6b5a52', hairStyle: 'curly', glasses: true, dress: true, apron: null, tie: null }), 176.98, -30.42, -.55);
      { const el = document.createElement('div'); el.className = 'tag mkTag'; el.textContent = '🧺 정 권사님 · 장보기 심부름'; const t = new CSS2DObject(el); t.position.y = 1.62; R.m.add(t); this.reqTag = el; }
      this.snack(g); this.st = createStalls439({ Kit, lit, STALLS, group: g, gy: (x, z) => this.gy(x, z), nightGlow, addSteam, low: document.body.classList.contains('touch') });
      const E = app.ext.colliders; E.push({ x1: 176.74, x2: 177.25, z1: -30.66, z2: -30.18 }, { x1: 173.4, x2: 177.6, z1: -50.7, z2: SNACK_Z + .42 });
    },
    /* 골목 끝 분식 노점 — 골목 바닥이 옆으로 살짝 기울어 있어서 몸통과 기둥을 바닥 아래까지 내려 수평을 맞춤 */
    snack(g) {
      const S = this.sn = new THREE.Group(), y0 = this.gy(CX, SNACK_Z); S.position.set(CX, y0, SNACK_Z); g.add(S);
      const K = new Kit(), R = (() => { let s = 438; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(), st = { k: 's' }, gl = { k: 'g' };
      // 몸통 · 상판 · 기둥
      K.box(3.5, 1.05, .66, '#5e1c12', 0, .325, 0).box(3.66, .05, .8, '#c9ced2', 0, .875, .02, st);
      for (const x of [-1.72, 1.72]) for (const z of [-.72, .4]) K.box(.05, 2.7, .05, '#d5dade', x, 1.15, z, st);
      K.box(3.5, .04, .04, '#d5dade', 0, 2.42, .4, st).box(3.5, .04, .04, '#d5dade', 0, 2.62, -.72, st);
      // 떡볶이 판
      K.box(.86, .07, .52, '#aeb4b9', -1.2, .925, .02, st).box(.8, .012, .46, '#a81c0c', -1.2, .962, .02, gl);
      for (let i = 0; i < 74; i++) K.add(new THREE.CapsuleGeometry(.017, .09, 3, 7), i % 5 ? '#dc4a2c' : '#e8643c', -1.2 + (R() - .5) * .68, .975 + R() * .03, .02 + (R() - .5) * .35, { r: [Math.PI / 2 + (R() - .5) * .4, R() * 6, 0], k: 'g' });
      for (let i = 0; i < 12; i++) K.add(new THREE.CylinderGeometry(.05, .05, .007, 3), '#dc9b4e', -1.2 + (R() - .5) * .64, 1.01 + R() * .01, .02 + (R() - .5) * .34, { r: [(R() - .5) * .5, R() * 6, (R() - .5) * .5], k: 'g' });
      for (let i = 0; i < 4; i++) K.add(new THREE.SphereGeometry(.032, 12, 9), '#fff2dd', -1.44 + i * .16, 1.015, .1 - (i % 2) * .16, { s: [1.2, .9, 1], k: 'g' });
      for (let i = 0; i < 26; i++) K.cyl(.007, .007, .012, '#5fa53f', -1.2 + (R() - .5) * .66, 1.022, .02 + (R() - .5) * .36, { r: [R(), 0, R()] }, 6);
      K.box(.06, .012, .3, '#c08a4a', -.93, 1.03, .12, { r: [-.18, .5, 0] });
      // 어묵 통 · 꼬치
      K.box(.78, .17, .52, '#b9bfc4', -.31, .975, .02, st).box(.72, .01, .46, '#d6a04a', -.31, 1.052, .02, gl).box(.012, .06, .46, '#dfe3e6', -.31, 1.055, .02, st);
      const od = odengGeo(.15, .028, .03);
      for (let i = 0; i < 16; i++) { const x = -.6 + (i % 8) * .083, z = i < 8 ? -.1 : .13, a = (R() - .5) * .25; K.add(od, i % 3 ? '#e0ae66' : '#d39a50', x, 1.02, z, { r: [i < 8 ? -.12 : .2, 0, a], k: 'g' }).cyl(.0045, .0045, .36, '#e6c68e', x - Math.sin(a) * .12, 1.16, z + (i < 8 ? -.015 : .03), { r: [i < 8 ? -.12 : .2, 0, a] }, 5); }
      for (let i = 0; i < 4; i++) K.cyl(.05, .05, .03, '#f4efdd', -.55 + i * .16, 1.05, .02 + (i % 2 ? .02 : -.02), gl, 14);
      // 호떡 철판
      K.box(.72, .05, .5, '#25282b', .5, .925, .02, { k: 's' });
      for (let i = 0; i < 7; i++) { const x = .25 + (i % 4) * .165, z = i < 4 ? -.1 : .13; K.cyl(.069, .072, .024, i % 2 ? '#d1903c' : '#c27d2c', x, .965, z, {}, 22).cyl(.045, .05, .004, '#a9651f', x, .979, z, {}, 16); }
      K.cyl(.062, .062, .012, '#d5dade', .745, .984, .13, st, 20).cyl(.012, .012, .16, '#7a4a24', .745, 1.06, .13, {}, 8);
      // 붕어빵 틀 · 진열대
      K.box(.68, .1, .5, '#1f2224', 1.27, .95, .02, { k: 's' }).box(.62, .02, .22, '#c9ced2', 1.27, 1.075, .13, st).box(.62, .02, .22, '#c9ced2', 1.27, 1.16, -.1, st);
      for (const x of [.99, 1.55]) K.box(.015, .2, .4, '#c9ced2', x, 1.08, .02, st);
      const fish = slab(FISH, .034, .009); for (let i = 0; i < 6; i++) K.add(fish, i % 2 ? '#cc8632' : '#bd7424', 1.02 + i * .1, 1.09, .11, { r: [-.25, .35, 0] }).add(fish, i % 2 ? '#c27d2c' : '#d08d38', 1.02 + i * .1, 1.175, -.12, { r: [-.25, .35, 0] });
      // 종이컵 · 소스 · 뒤 선반
      for (let i = 0; i < 3; i++) K.cyl(.04, .03, .2 + i * .04, '#fbf7ee', -1.66, 1.0 + i * .02, -.2 + i * .1, {}, 14); K.cyl(.028, .03, .15, '#c22a1c', .06, .98, -.16, gl, 12).cyl(.006, .02, .05, '#c22a1c', .06, 1.08, -.16, gl, 10).cyl(.028, .03, .15, '#e8b52c', .06, .98, -.05, gl, 12).cyl(.006, .02, .05, '#e8b52c', .06, 1.08, -.05, gl, 10);
      K.box(3.3, .04, .3, '#8a6238', 0, 1.0, -1.38).box(3.3, 1.1, .04, '#74502c', 0, .42, -1.26); for (let i = 0; i < 6; i++) K.box(.36, .26, .24, ['#c79a5b', '#b98a4c', '#e6dcc4'][i % 3], -1.35 + i * .54, 1.15, -1.38, { r: [0, (R() - .5) * .3, 0] });
      K.bake(S, true, true);
      // 차양 · 간판 · 앞 그림
      const stripe = canvasTex(512, 64, (c, w, h) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#fff6e6' : '#cf3b2c'; c.fillRect(i * w / 16, 0, w / 16 + 1, h); } });
      const roof = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 1.5), new THREE.MeshStandardMaterial({ map: stripe, roughness: .85, side: THREE.DoubleSide })); roof.rotation.x = -Math.PI / 2 + .19; roof.position.set(0, 2.55, -.08); roof.castShadow = true; S.add(roof);
      const sg = canvasTex(1536, 144, (c, w, h) => { c.fillStyle = '#fff3d6'; c.fillRect(0, 0, w, h); c.fillStyle = '#cf3b2c'; c.fillRect(0, 0, w, 10); c.fillRect(0, h - 10, w, 10); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#a32616'; c.font = '900 84px "Noto Sans KR","Malgun Gothic",sans-serif'; c.fillText('시장 분식', w * .27, h / 2 + 4); c.fillStyle = '#5a3418'; c.font = '800 50px "Noto Sans KR","Malgun Gothic",sans-serif'; c.fillText('떡볶이 · 어묵 · 호떡 · 붕어빵', w * .7, h / 2 + 4); });
      const sm = nightGlow(new THREE.MeshStandardMaterial({ map: sg, emissiveMap: sg, emissive: 0xffffff, roughness: .7 }), .25, .8), sign = new THREE.Mesh(new THREE.PlaneGeometry(3.8, .33), sm); sign.position.set(0, 2.24, .67); S.add(sign);
      const fr = canvasTex(1024, 220, (c, w, h) => { c.fillStyle = '#b23a26'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffd98a'; c.lineWidth = 6; c.strokeRect(12, 12, w - 24, h - 24); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff3d6'; const L = Object.values(FOODS); L.forEach((f, i) => { const x = w * (i + .5) / 4; c.font = '900 46px "Noto Sans KR","Malgun Gothic",sans-serif'; c.fillText(f.n, x, 84); c.fillStyle = '#ffd98a'; c.font = '800 38px "Noto Sans KR","Malgun Gothic",sans-serif'; c.fillText(`${f.p} 달란트`, x, 146); c.fillStyle = '#fff3d6'; }); });
      const fp = new THREE.Mesh(new THREE.PlaneGeometry(3.4, .72), new THREE.MeshStandardMaterial({ map: fr, roughness: .7 })); fp.position.set(0, .45, .333); fp.receiveShadow = true; S.add(fp);
      // 뒤 천막
      const bk = canvasTex(1024, 512, (c, w, h) => { c.fillStyle = '#f6e3c0'; c.fillRect(0, 0, w, h); c.fillStyle = '#efd5a8'; for (let i = 0; i < 16; i += 2) c.fillRect(i * w / 16, 0, w / 16, h); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#a32616'; c.font = '900 92px "Noto Sans KR","Malgun Gothic",sans-serif'; c.fillText('인헌시장 간식 골목', w / 2, h * .635); c.fillStyle = '#7a4a24'; c.font = '700 42px "Noto Sans KR","Malgun Gothic",sans-serif'; c.fillText('뜨끈할 때 후후 불어 드세요', w / 2, h * .775); });
      const back = new THREE.Mesh(new THREE.PlaneGeometry(4.05, 2.03), nightGlow(new THREE.MeshStandardMaterial({ map: bk, emissiveMap: bk, emissive: 0xffd9a0, roughness: .95 }), .05, .32)); back.position.set(0, 2.12, -1.56); S.add(back);
      // 알전구
      const bm = nightGlow(new THREE.MeshStandardMaterial({ color: 0xfff0d0, emissive: 0xffb45a }), .9, 3.4), bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(.035, 10, 8), bm, 9), m4 = new THREE.Matrix4(); for (let i = 0; i < 9; i++) bulbs.setMatrixAt(i, m4.makeTranslation(-1.6 + i * .4, 2.05 - Math.sin(i / 8 * Math.PI) * .05, .5)); bulbs.frustumCulled = false; S.add(bulbs);
      // 김
      this.steam = [[-1.2, 1.0, 5, .17], [-.31, 1.08, 6, .2], [.5, 1.0, 4, .13], [1.27, 1.15, 4, .12]].map(([x, y, n, s]) => { const p = new THREE.Group(); p.position.set(x, 0, 0); p.scale.setScalar(1.25); S.add(p); return addSteam(p, y / 1.25, n, s * .8); });
      const o = Object.assign({}, custLook(6), { apron: '#cf3b2c', headband: '#fff3d6', dress: false, tie: null, cup: false, beanie: null, cap: null, suit: false, bible: false }); this.boss = this.person(o, 175.35, SNACK_Z - .62, 0);
      const e = this.eater = this.person(Object.assign({}, custLook(12), { cup: false, scarf: '#4a7bd0' }), 177.02, -47.95, 2.55); e.h = { t: 'prop', id: 'mko3-' }; e.obj = this.prop(e.h.id);
    },

    /* ---------- 손에 드는 것: 'mk' + 음식(-) + 남은 양 + 바구니 채움(-) ---------- */
    code() { const f = this.food, b = this.er ? clamp(Math.ceil(this.count() / Math.max(1, this.er.tot) * 3), 0, 3) : '-'; return f || this.er ? `mk${f ? f.k : '-'}${f ? f.left : 0}${b}` : ''; },
    prop(id) { const g = new THREE.Group(), k = id[2], l = +id[3], b = id[4], U = g.userData; this.geo ||= {};
      const mk = (key, kit) => { const c = this.geo[key]; if (c) return c.clone(); const o = kit().bake(new THREE.Group()); this.geo[key] = o; return o.clone(); };
      if (FOODS[k] && l > 0 && l < 5) { U.food = mk('f' + k + l, () => foodKit(k, l)); U.steam = addSteam(U.food, k === 'o' ? .15 : .1, 5, .034); g.add(U.food); }
      if (b >= '0' && b <= '3') { U.bask = mk('b' + b, () => basketKit(+b)); g.add(U.bask); } return g; },
    pose(c, m, h, obj, t, seated) { if (obj.parent !== m) m.add(obj); const U = obj.userData, me = app.player && c === app.player.chibi, u = t % 6.5;
      const eat = me ? (this.biteT > 0 ? Math.sin(Math.min(1, (1.1 - this.biteT) / 1.1) * Math.PI) : this.blowT > 0 ? .55 : 0) : u > 4.4 && u < 5.7 ? Math.sin((u - 4.4) / 1.3 * Math.PI) : 0;
      if (U.food) { const A = c.arms[0]; A.rotation.x = (seated ? -1.05 : -1.12) - eat * .82; A.rotation.z = .25 + eat * .25; if (eat > .3) c.head.rotation.x = -eat * .1; else if (me ? this.chew > 0 : u > 5.6 || u < 1) c.head.rotation.x = Math.sin(t * 15) * .035; holdAt(m, A, U.food, 1, h.id[2] === 'o' ? .012 : .045, h.id[2] === 'o' ? -.03 : -.02, .05); U.food.rotation.set(-eat * .35, 0, eat * .12); const w = !me || !this.food || this.food.tp > 38; U.steam.userData.tick(t, w); if (w) for (const s of U.steam.children) s.material.opacity *= .55; }
      if (U.bask) { const A = c.arms[1]; A.rotation.x = seated ? -.9 : -.72; A.rotation.z = .3; handLocal(m, A, hv); U.bask.position.set(hv.x + .03, hv.y + .0, hv.z + .02); U.bask.rotation.set(0, .5, Math.sin(t * 5) * .03); } },
    hand() { const pl = app.player, h = pl.hand, mine = h && h.t === 'prop' && /^mk/.test(h.id), id = busy() ? '' : this.code(); if (!id) { if (mine) pl.setHand(null); return; } if (mine ? h.id !== id : !h || h.auto) pl.setHand({ t: 'prop', id }); },
    free() { const h = app.player.hand; if (h && !h.auto && !(h.t === 'prop' && /^mk/.test(h.id))) { ui.toast('손에 든 것을 먼저 정리해 주세요'); return false; } return true; },

    /* ---------- 심부름 ---------- */
    count() { return Object.values(this.er?.got || {}).reduce((a, b) => a + b, 0); },
    roll() { return this.offers ||= Object.keys(ERR).map(k => { let i = Math.random() * ERR[k].L.length | 0; if (ERR[k].L[i][0] === this.lastE) i = (i + 1) % ERR[k].L.length; return [k, i]; }); },
    take(k, i) { if (!this.free()) return; const T = ERR[k], [n, say, need] = T.L[i]; this.er = { k, n, need, got: {}, T: T.t, t: T.t, tot: Object.values(need).reduce((a, b) => a + b, 0), see: k === 'm' ? 12 : 1e9, call: 1 }; this.lastE = n; this.offers = null; this.close(); this.snd('coin'); this.req.bub.say(k === 'm' ? '잘 외우셨죠? 부탁해요!' : '고마워요! 천천히, 조심히 다녀와요~');
      ui.toast(k === 'm' ? '🧠 12초 동안 메모를 외워 주세요 · 메모가 사라지면 기억으로 장을 봐요' : '🧺 장바구니를 받았어요 · 간판을 보고 가게를 찾아 메모대로 담아 주세요'); this.memo(); },
    drop() { this.er = null; this.close(); this.memo(); ui.toast('심부름을 그만뒀어요 · 언제든 다시 부탁받을 수 있어요'); },
    put(id, d) { const E = this.er, g = GOOD[id]; if (!E) return; const n = clamp((E.got[id] || 0) + d, 0, 9); if (n === (E.got[id] || 0)) return; if (n) E.got[id] = n; else delete E.got[id]; this.snd(d > 0 ? 'put' : 'back'); const s = STALLS[g.st]; if (d > 0) { s.npc.giveT = .9; s.npc.bub.say(pick([`${g.n} ${unit(g, d)}, 여기요~`, '덤으로 웃음도 담았어요 😊', '좋은 걸로 골라 드렸어요!', '감사합니다~ 또 오세요!'])); } this.show('st'); this.memo(); },
    ready() { const E = this.er; return !!E && Object.entries(E.need).every(([k, n]) => (E.got[k] || 0) === n) && Object.keys(E.got).every(k => E.need[k]); },
    give() { const E = this.er; if (!E) return; let ok = 0, bad = 0; for (const k of new Set([...Object.keys(E.need), ...Object.keys(E.got)])) { const a = E.need[k] || 0, b = E.got[k] || 0; ok += Math.min(a, b); bad += Math.max(0, b - a); }
      const acc = clamp((ok - bad * .5) / E.tot, 0, 1), full = this.ready(), late = E.t <= 0, star = full ? late ? 2 : 3 : acc >= .5 ? 1 : 0, T = ERR[E.k], base = Math.round(T.pay * acc), quick = full && !late ? Math.round(10 * E.t / E.T) : 0, S = this.save();
      const got = this.pay(base + quick, `🧺 ${E.n}`); if (full) { S.n++; S.cp = Math.min(3, (S.cp || 0) + 1); if (S.n >= 5) INV.badge('basket'); } S.s[E.k] = Math.max(S.s[E.k] || 0, star); INV.save();
      const miss = Object.entries(E.need).filter(([k, n]) => (E.got[k] || 0) < n).map(([k, n]) => `${GOOD[k].n} ${unit(GOOD[k], n - (E.got[k] || 0))}`), over = Object.entries(E.got).filter(([k, n]) => n > (E.need[k] || 0)).map(([k, n]) => `${GOOD[k].n} ${unit(GOOD[k], n - (E.need[k] || 0))}`);
      this.res = { E, star, got, base, quick, full, late, miss, over, cap: got < base + quick }; this.er = null; this.memo(); this.snd(star > 1 ? 'win' : 'coin'); this.req.bub.say(full ? late ? '조금 늦었지만 딱 맞게 사 오셨네요. 고마워요!' : '어머, 딱 맞게 사 오셨네! 정말 고마워요~' : acc > 0 ? '애써 줘서 고마워요. 나머지는 제가 사 올게요~' : '아이고, 괜찮아요. 마음만으로도 고마워요~');
      if (full) try { CLN.puff(app.player.pos.clone().setY(app.player.pos.y + 1.6), 16, '#fff3a8', .5, .2, 1, true); } catch (_) {} this.show('res'); },

    /* ---------- 먹방 ---------- */
    buy(k) { if (this.food) return ui.toast(`${FOODS[this.food.k].em} 들고 있는 ${josa(FOODS[this.food.k].n, '을', '를')} 먼저 다 먹어요`); if (!this.free()) return; const F = FOODS[k], S = this.save(), cp = S.cp > 0; if (cp) { S.cp--; INV.save(); } else if (!WAL.spend(F.p)) return ui.toast('🪙 달란트가 모자라요 · 장보기 심부름을 하면 간식 쿠폰을 받아요');
      this.food = { k, left: 4, tp: F.hot, good: 0 }; this.snd('coin'); this.boss.giveT = 1; this.boss.bub.say(pick(['뜨거우니까 후후 불어 드세요~', '맛있게 드세요! 국물도 있어요~', `${F.n} 나왔습니다~`])); this.close(); ui.toast(`${F.em} ${josa(F.n, '을', '를')} 받았어요${cp ? ' (간식 쿠폰 사용)' : ''} · 후후 불어 초록 칸에 맞춰 먹으면 더 맛있어요`); },
    blow() { const f = this.food; if (!f || this.biteT > 0 || this.blowT > 0) return; this.blowT = .5; f.tp = Math.max(18, f.tp - 7); this.snd('blow'); try { const pl = app.player, o = pl.handObj?.userData.food, p = o ? o.getWorldPosition(new THREE.Vector3()) : pl.pos.clone().setY(pl.pos.y + 1); p.y += .12; CLN.puff(p, 3, '#ffffff', .2, .1, .7); } catch (_) {} },
    bite() { const f = this.food, pl = app.player; if (!f || this.biteT > 0) return; const F = FOODS[f.k], z = f.tp > 72 ? 'hot' : f.tp >= 34 ? 'ok' : 'cold', first = f.left === 4; this.biteT = 1.1; this.chew = 2.4; this.snd('bite');
      if (z === 'hot') { VIT.add(3, 0); pl.bubble?.say(pick(['앗 뜨거! 후후~', '호호, 입천장 데겠다!', '뜨거 뜨거!'])); } else if (z === 'ok') { f.good++; VIT.add(5, 3); pl.bubble?.say(pick(F.say)); } else { VIT.add(3, 1); pl.bubble?.say(pick(['식어도 맛있네', '조금 식었다…', '따뜻할 때 먹을걸'])); }
      if (z !== 'cold') { VIT.d.chill = Math.max(0, (VIT.d.chill || 0) - 10); if (first) VIT.boost('warm'); } VIT.save(); VIT.ui();
      for (const r of net.others?.values?.() || []) if (r.d && r.d.floor === 1 && Math.hypot(r.d.x - pl.pos.x, r.d.z - pl.pos.z) < 2.6) { WAL.act('tg', 10, 20, '함께 먹는 기쁨'); break; }
      setTimeout(() => { if (this.food !== f) return; f.left--; if (f.left > 0) return; this.food = null; const S = this.save(), nw = !S.f[f.k]; S.f[f.k] = (S.f[f.k] || 0) + 1; VIT.boost('full'); if (f.good === 4) { VIT.add(0, 6); this.snd('win'); try { CLN.puff(pl.pos.clone().setY(pl.pos.y + 1.6), 14, '#ffd27a', .5, .2, 1, true); } catch (_) {} }
        const n = Object.keys(S.f).length; ui.toast(`${f.good === 4 ? '😋 완벽한 먹방! 네 입 모두 딱 좋은 온도였어요' : `${F.em} ${josa(F.n, '을', '를')} 맛있게 다 먹었어요`}${nw ? ` · 시장 간식 ${n}/4` : ''}`); INV.save(); if (n === 4) INV.badge('gourmet'); }, 620); },

    /* ---------- 창 ---------- */
    init() { const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); const mk = (t, id) => { const e = document.createElement(t); e.id = id; document.body.appendChild(e); return e; };
      mk('button', 'mkBtn').onclick = () => this.tap(); const P = mk('div', 'mkP'), Q = mk('div', 'mkMemo'), E = mk('div', 'mkEat');
      P.onclick = e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.x) return this.close(); if (d.e) return this.take(d.e, +d.i); if (d.p) return this.put(d.p, 1); if (d.m) return this.put(d.m, -1); if (d.f) return this.buy(d.f); if (d.give) return this.give(); if (d.drop) return this.drop(); if (d.t) return this.taste(); if (d.more) return this.show('req'); };
      Q.onclick = e => { const b = e.target.closest('button'), E = this.er; if (!b || !E) return; if (b.dataset.ph) { E.call = 0; E.see = 7; this.snd('coin'); ui.toast('📞 "네네, 다시 불러 드릴게요. 이번엔 꼭 외우세요!"'); this.memo(); } else if (b.dataset.q) { if (E.q > performance.now()) this.drop(); else { E.q = performance.now() + 3500; ui.toast('심부름을 그만두려면 ✕를 한 번 더 눌러 주세요'); } } };
      E.innerHTML = '<span class="fd"></span><span class="tp"><i></i></span><button data-a="w">후후 불기<kbd>G</kbd></button><button class="b" data-a="b">한 입<kbd>E</kbd></button>'; E.onclick = e => { const a = e.target.closest('button')?.dataset.a; if (a === 'w') this.blow(); if (a === 'b') this.bite(); };
      addEventListener('keydown', e => { if (e.repeat || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || app.state !== 'play') return; const stop = () => { e.preventDefault(); e.stopImmediatePropagation(); };
        if (e.code === 'Escape' && this.open) { stop(); return this.close(); } if (e.code === 'KeyG' && this.food && !app.menuOpen && !busy()) { stop(); return this.blow(); } if (e.code !== 'KeyE' || app.menuOpen) return;
        if (this.open) { stop(); return this.close(); } if (this.near) { stop(); return this.tap(); }
        if (this.food && !busy() && !document.querySelector('#prompt.show,#phBtn.show,#helpBtn.show,#clnBtn.show,#rideBtn.show,#hlBtn.show,#nbNear.show,#csBtn.show,#drvBtn.show')) { stop(); this.bite(); } }, true); },
    tap() { const n = this.near; if (!n || this.open) return; this.snd('put'); this.show(n.t); },
    close() { this.open = ''; $('mkP').classList.remove('show'); this.res = null; },
    taste() { const s = this.near?.s, S = this.save(); if (!s) return; if (S.day !== dayKey()) { S.day = dayKey(); S.ts = {}; } S.ts ||= {}; if (S.ts[s.n]) return; S.ts[s.n] = 1; INV.save(); s.npc.giveT = .9; const g = pick(s.g); VIT.add(2, 2); this.snd('bite'); app.player.bubble?.say(pick(['음~ 맛있다!', '오, 이거 좋은데?', '감사합니다! 냠냠'])); s.npc.bub.say(pick(['맛있지요? 또 들르세요~', '입에 맞으시죠?'])); ui.toast(`${g.em} ${g.n} 시식 · 가게마다 하루 한 번 맛볼 수 있어요`); this.show('st'); },
    show(m) { this.open = m; const P = $('mkP'), S = this.save(), E = this.er, X = '<button class="x" data-x="1" aria-label="닫기">✕</button>'; let h = '';
      if (m === 'res' && this.res) { const r = this.res; h = `<h3>🧺 ${r.E.n}</h3><div class="star">${[1, 2, 3].map(i => i <= r.star ? '⭐' : '<i>⭐</i>').join('')}</div><div class="sum">🪙 ${r.got} 달란트${r.full ? ' · 🎟 간식 쿠폰 1장' : ''}</div>
        <div class="say">${r.full ? `부탁한 걸 하나도 빠짐없이 사 왔어요!${r.late ? ' 시간은 조금 넘겼어요.' : ` 빨리 다녀와서 ${r.quick} 달란트를 더 받았어요.`}` : `${r.miss.length ? `빠진 것: <b>${r.miss.join(', ')}</b>` : ''}${r.miss.length && r.over.length ? '<br>' : ''}${r.over.length ? `더 산 것: <b>${r.over.join(', ')}</b>` : ''}`}</div>
        ${r.cap ? `<div class="sub">하루에 받을 수 있는 심부름 달란트(${MK_CAP})를 다 받았어요. 내일 또 도와주세요.</div>` : ''}${r.full ? '<div class="sub">🎟 쿠폰은 골목 끝 시장 분식에서 간식과 바꿀 수 있어요.</div>' : ''}<div class="row"><button data-x="1">닫기</button><button class="pri" data-more="1">다른 심부름</button></div>`; }
      else if (m === 'req') { if (E) { const f = this.ready(), n = this.count(); h = `<h3>🧺 ${E.n}</h3><div class="say">${f ? '다 사 오셨어요? 어디 볼까요~' : n ? '벌써 오셨어요? 빠진 게 없는지 한 번 더 봐 주세요.' : '아직 장바구니가 비어 있네요. 골목 안쪽 가게에서 사 오시면 돼요~'}</div><div class="row"><button data-x="1">더 사 올게요</button><button class="pri" data-give="1" ${n ? '' : 'disabled'}>장바구니 드리기</button></div>`; }
        else h = `<h3>🧺 장보기 심부름</h3><div class="say">“장을 봐야 하는데 다리가 아파서요. 혹시 도와주실 수 있어요?”</div>${this.roll().map(([k, i]) => { const T = ERR[k], L = T.L[i], n = Object.keys(L[2]).length; return `<div class="mkR"><span class="em">${T.em}</span><div><b>${L[0]}</b><small>${T.nm} · 물건 ${n}가지 · ${T.t}초 · 🪙 ${T.pay}~${T.pay + 10}${S.s?.[k] ? ` · ${'⭐'.repeat(S.s[k])}` : ''}</small><small>${L[1]}</small></div><button data-e="${k}" data-i="${i}">맡기</button></div>`; }).join('')}
          <div class="sub" style="margin-top:10px">오늘 받은 심부름 달란트 ${this.used()} / ${MK_CAP} · 완벽하게 마친 심부름 ${S.n}번</div>`; }
      else if (m === 'st') { const s = this.near?.s || this.lastS; if (!s) return this.close(); this.lastS = s; if (S.day !== dayKey()) { S.day = dayKey(); S.ts = {}; } h = `<h3>${s.em} ${s.n}</h3><div class="say">“${s.call}”</div>${s.g.map(g => { const n = E?.got[g.id] || 0; return `<div class="mkR${n ? ' done' : ''}"><span class="em">${g.em}</span><div><b>${g.n}</b><small>1${g.u} ${g.won.toLocaleString()}원</small></div>${E ? `<div class="mkQ"><button class="m" data-m="${g.id}" aria-label="${g.n} 빼기" ${n ? '' : 'disabled'}>−</button><i>${n}</i><button data-p="${g.id}" aria-label="${g.n} 담기">＋</button></div>` : ''}</div>`; }).join('')}
          ${E ? '<div class="sub" style="margin-top:9px">물건값은 권사님이 주신 장보기 카드로 내요.</div>' : `<div class="sub" style="margin-top:9px">시장 입구의 정 권사님께 심부름을 받으면 여기서 장을 볼 수 있어요.</div><div class="row"><button class="pri" data-t="1" ${S.ts?.[s.n] ? 'disabled' : ''}>${S.ts?.[s.n] ? '오늘 시식했어요' : '하나 맛보기'}</button></div>`}`; }
      else if (m === 'sn') h = `<h3>🍢 시장 분식</h3><div class="say">“추운데 뜨끈한 것 좀 드시고 가세요~”</div>${Object.entries(FOODS).map(([k, F]) => `<div class="mkR"><span class="em">${F.em}</span><div><b>${F.n}</b>${S.f?.[k] ? ' <small style="display:inline">✓ 먹어 봤어요</small>' : ''}<small>${F.d}</small></div><button data-f="${k}" ${this.food ? 'disabled' : ''}>${S.cp > 0 ? '🎟 쿠폰' : `🪙 ${F.p}`}</button></div>`).join('')}<div class="sub" style="margin-top:9px">🎟 간식 쿠폰 ${S.cp || 0}장 · 시장 간식 ${Object.keys(S.f || {}).length}/4 · 따뜻할 때 먹으면 몸이 녹아요</div>`;
      else return this.close(); P.innerHTML = X + h; P.classList.add('show'); },
    memo() { const Q = $('mkMemo'), E = this.er; if (!E || busy()) { document.body.classList.remove('mkEr'); return Q.classList.remove('show'); } document.body.classList.add('mkEr'); const see = E.see > 0, late = E.t <= 0, s = Math.max(0, Math.ceil(E.t)), rdy = see && this.ready();
      Q.classList.toggle('low', E.t < 20); Q.innerHTML = `<button class="q" data-q="1" aria-label="심부름 그만두기">✕</button><b class="t">${E.n}</b><span class="tm">${late ? '시간 지남' : `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`}</span><div style="clear:both"></div><div class="bar"><i style="width:${Math.max(0, E.t / E.T * 100)}%"></i></div>
        ${see ? `<ul>${Object.entries(E.need).map(([k, n]) => { const b = E.got[k] || 0; return `<li class="${E.k === 'm' ? '' : b === n ? 'ok' : b > n ? 'bad' : ''}"><span>${GOOD[k].n} ${unit(GOOD[k], n)}</span><span>${E.k === 'm' ? '' : b === n ? '✓' : `${b}/${n}`}</span></li>`; }).join('')}</ul>${E.k === 'm' ? `<div class="go">🧠 ${Math.ceil(E.see)}초 뒤에 사라져요</div>` : rdy ? '<div class="go">✓ 다 담았어요! 권사님께 돌아가요</div>' : ''}` : `<div>🧺 바구니에 ${this.count()}개 담았어요</div>${E.call ? '<button class="ph" data-ph="1">📞 다시 물어보기 (한 번)</button>' : ''}`}`; Q.classList.add('show'); },

    /* ---------- 매 프레임 ---------- */
    turn(n, ry, dt) { n.m.rotation.y += Math.atan2(Math.sin(ry - n.m.rotation.y), Math.cos(ry - n.m.rotation.y)) * Math.min(1, dt * 5); },
    tick(dt) { const pl = app.player; if (!pl) return; this.t += dt; this.biteT = Math.max(0, this.biteT - dt); this.blowT = Math.max(0, this.blowT - dt); this.chew = Math.max(0, this.chew - dt);
      const p = pl.pos, d = Math.hypot(p.x - CX, p.z + 40), out = app.bld.current === 1, on = out && !busy() && app.state === 'play'; if (out && !this.built && d < 110) this.build();
      if (this.g) { this.g.visible = out && d < 90; if (this.st?.step) { if (!this.st.step()) this.st.step = null; } }
      const E = this.er; if (E && app.state === 'play') { const a = E.t > 0, c = E.see > 0; E.t -= dt; if (E.see < 1e6) E.see -= dt; if (a && E.t <= 0) ui.toast('⏰ 시간이 지났어요 · 그래도 가져다드리면 기뻐하실 거예요'); if (c && E.see <= 0) this.memo(); }
      if (this.food) this.food.tp = Math.max(18, this.food.tp - dt * (winter() ? 1.5 : .8));
      this.near = null;
      if (this.g?.visible) { const ry = pl.root.rotation.y, fx = Math.sin(ry);
        if (on && !pl.seat && Math.abs(p.x - CX) < 2.3) { if (Math.hypot(p.x - this.req.x, p.z - this.req.z) < 1.7) this.near = { t: 'req' }; else if (p.z < -47.5) this.near = { t: 'sn' };
          else if (p.z < -31.1 && p.z > -47) { const sd = Math.abs(fx) > .35 ? Math.sign(fx) : Math.sign(p.x - CX) || 1, s = STALLS.find(s => s.side === sd && Math.abs(p.z - stZ(s) - 0) < STEP / 2); if (s) this.near = { t: 'st', s }; } }
        if (d < 45) { const far = document.body.classList.contains('touch') ? 13 : 24; for (const n of this.npc) { const q = Math.hypot(p.x - n.x, p.z - n.z); n.m.visible = n === this.req || q < far; if (!n.m.visible) continue; animChibi(n.c, dt, 'idle'); if (n !== this.eater) this.turn(n, q < 3.2 ? Math.atan2(p.x - n.x, p.z - n.z) : n.ry, dt); if (n.giveT > 0) { n.giveT -= dt; n.c.arms[1].rotation.x = -1.3; } else if (n === this.boss) { n.c.arms[1].rotation.x = -.95 + Math.sin(this.t * 3) * .18; n.c.arms[1].rotation.z = .1; } else if (n.wv > 0) { n.wv -= dt; n.c.arms[1].rotation.z = 2.5 + Math.sin(this.t * 9) * .3; } }
          this.pose(this.eater.c, this.eater.m, this.eater.h, this.eater.obj, this.t, false); for (const s of this.steam) s.userData.tick(this.t, true); for (const s of this.st.steams) s.userData.tick(this.t, true); const nt = app.atmo?.night || 0; lamp.value = .03 + .12 * nt; for (const l of this.st.lamps) l.intensity = 9 * nt;
          this.callT -= dt; if (this.callT < 0 && !this.open && on) { this.callT = 6 + Math.random() * 6; const L = this.npc.filter(n => (n.st || n === this.boss) && Math.hypot(p.x - n.x, p.z - n.z) < 6.5); if (L.length) { const n = pick(L); n.wv = 1.6; n.bub.say(n.st ? n.st.call : '떡볶이 어묵 있어요~ 뜨끈해요!'); } } } }
      if (this.open && (!on || (this.open === 'st' ? this.near?.t !== 'st' : this.open === 'sn' ? this.near?.t !== 'sn' : this.near?.t !== 'req'))) this.close(); else if (this.open === 'st' && this.near.s !== this.lastS) this.show('st');
      if (out || this.er || this.food) this.hand();
      if (this.food && !this.er && this.near?.t !== 'req') this.near = null;   // 먹는 중에는 E가 '한 입'
      const b = $('mkBtn'), n = !this.open && !app.menuOpen && this.near, lab = !n ? '' : n.t === 'req' ? this.er ? '🧺 장바구니 전해 드리기' : '🧺 장보기 심부름 듣기' : n.t === 'sn' ? '🍢 시장 분식에서 먹기' : `${n.s.em} ${n.s.n}${this.er ? '에서 담기' : ' 둘러보기'}`; if (lab !== this._lab) { this._lab = lab; b.classList.toggle('show', !!lab); if (lab) b.innerHTML = `${lab} <kbd>E</kbd>`; }
      const F = $('mkEat'), fo = this.food && on && !this.open; F.classList.toggle('show', !!fo); F.classList.toggle('ne', !!this.near); if (fo) { const f = this.food, k = f.k + f.left; F.querySelector('.tp i').style.left = clamp((f.tp - 10) / 90 * 100, 2, 98) + '%'; const w = f.tp > 72 ? '뜨거워요!' : f.tp >= 34 ? '딱 좋아요' : '식었어요'; if (this._fk !== k + w) { this._fk = k + w; F.querySelector('.fd').innerHTML = `${FOODS[f.k].em} ${FOODS[f.k].n}<small>${w} · ${f.left}입</small>`; } F.querySelector('.b').disabled = this.biteT > 0; }
      this.uiT -= dt; if (this.uiT < 0) { this.uiT = .5; if (this.er) this.memo(); else this.memo(); } }
  };
  M.init(); return M;
}
