// v456: 배달 알바 그림 — 배달 스쿠터 · 배달통 · 음식 포장 · 픽업대에 쓰는 모형. 같은 모양은 한 번만 만들어 나눠 써요.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { Kit } from './market438.js?v=456';

const PI = Math.PI, TEAL = '#1fa3b5', DEEP = '#0f6f80', INK = '#1d232b', CREAM = '#fbf6ea';
const rb = (w, h, d, r = .02, n = r > .024 ? 2 : 1) => new RoundedBoxGeometry(w, h, d, n, Math.min(r, w / 2 - .001, h / 2 - .001, d / 2 - .001));
/* 옆모습(앞뒤 z, 높이 y)을 부드럽게 이어 w 폭으로 뽑아낸 덩어리 */
function side(P, w, b = .02) {
  const c = new THREE.CatmullRomCurve3(P.map(([z, y]) => new THREE.Vector3(z, y, 0)), true, 'catmullrom', .5), s = new THREE.Shape(c.getPoints(44).map(p => new THREE.Vector2(p.x, p.y)));
  const g = new THREE.ExtrudeGeometry(s, { depth: w - b * 2, bevelEnabled: true, bevelSize: b * .8, bevelThickness: b, bevelSegments: 3, curveSegments: 1 }); g.translate(0, 0, -(w - b * 2) / 2); g.rotateY(-PI / 2); return toCreasedNormals(g, .75);
}
const tube = (P, r, n = 10) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(p => new THREE.Vector3(...p))), n, r, 6);
Kit.prototype.rb = function (w, h, d, c, x, y, z, o = {}) { return this.add(rb(w, h, d, o.q), c, x, y, z, o); };
const memo = {}, once = (k, f) => (memo[k] ||= f()).clone();

/* ---------- 스쿠터: 둥근 몸통 · 다리 가리개 · 가죽 안장 · 바퀴살 · 거울 · 등 (원점 = 땅, 앞 = +z) ---------- */
export function scooter450(col, { head, tail }) {
  const g = new THREE.Group(), R = .092, dark = new THREE.Color(col).multiplyScalar(.62);
  g.add(once('sB' + col, () => { const K = new Kit(), G = { k: 'g' };
    K.add(side([[-.47, .27], [-.44, .315], [-.3, .3], [-.12, .285], [-.03, .24], [-.02, .17], [-.1, .13], [-.2, .15], [-.3, .2], [-.4, .225]], .2, .035), col, 0, 0, 0, G);           // 뒤 몸통
    K.add(side([[-.05, .185], [.08, .18], [.2, .19], [.215, .15], [.14, .115], [0, .108], [-.09, .13]], .215, .022), col, 0, 0, 0, G);                                        // 발판 아래
    K.rb(.19, .014, .22, '#2b2f35', 0, .193, .06, { q: .006 }); for (let i = 0; i < 5; i++) K.box(.15, .005, .012, '#4b525b', 0, .2015, -.02 + i * .04);
    K.add(side([[-.44, .315], [-.38, .345], [-.24, .325], [-.12, .335], [-.04, .315], [-.05, .29], [-.2, .285], [-.4, .295]], .165, .024), '#3a2a22', 0, 0, 0, G);                 // 안장
    K.add(tube([[-.078, .318, -.4], [-.081, .31, -.22], [-.078, .31, -.07]], .0035), '#d9c7a4').add(tube([[.078, .318, -.4], [.081, .31, -.22], [.078, .31, -.07]], .0035), '#d9c7a4');
    K.add(side([[.17, .19], [.155, .3], [.135, .41], [.15, .43], [.185, .42], [.205, .3], [.225, .19], [.2, .15]], .245, .02), col, 0, 0, 0, G);                                   // 다리 가리개
    K.rb(.19, .17, .012, dark, 0, .29, .151, { q: .005, r: [-.13, 0, 0] }).rb(.1, .05, .03, INK, 0, .335, .138, { q: .01, r: [-.13, 0, 0] });
    for (const s of [-1, 1]) { K.add(tube([[s * .104, .25, -.42], [s * .106, .245, -.25], [s * .104, .215, -.1]], .006), CREAM, 0, 0, 0, G); K.add(new THREE.SphereGeometry(.018, 10, 8), '#ff9d2e', s * .1, .255, .215, { s: [1, .8, .6], k: 'g' }).add(new THREE.SphereGeometry(.016, 10, 8), '#ff9d2e', s * .085, .262, -.455, { s: [1, .8, .7], k: 'g' }); }
    // 짐받이 · 머플러 · 서스펜션 · 번호판
    K.add(tube([[-.07, .31, -.36], [-.075, .345, -.42], [-.075, .345, -.56]], .008), '#cfd4d9', 0, 0, 0, { k: 's' }).add(tube([[.07, .31, -.36], [.075, .345, -.42], [.075, .345, -.56]], .008), '#cfd4d9', 0, 0, 0, { k: 's' }); for (const z of [-.44, -.5, -.555]) K.box(.15, .01, .014, '#cfd4d9', 0, .345, z, { k: 's' });
    K.add(tube([[.06, .12, -.1], [.1, .1, -.2], [.112, .115, -.3]], .012), '#8d949b', 0, 0, 0, { k: 's' }).cyl(.024, .028, .17, '#b9c0c7', .115, .13, -.36, { r: [PI / 2 - .16, 0, 0], k: 's' }).cyl(.016, .016, .01, INK, .115, .144, -.446, { r: [PI / 2 - .16, 0, 0] });
    for (const s of [-1, 1]) { K.cyl(.009, .009, .13, '#cfd4d9', s * .07, .16, -.33, { r: [.25, 0, 0], k: 's' }); for (let i = 0; i < 5; i++) K.add(new THREE.TorusGeometry(.015, .0045, 6, 12), '#e0503a', s * .07, .125 + i * .017, -.338 + i * .0043, { r: [PI / 2 + .25, 0, 0] }); }
    K.rb(.1, .062, .008, '#f6f8f4', 0, .205, -.462, { q: .003, r: [.25, 0, 0] }).box(.07, .009, .004, '#1f5f3a', 0, .214, -.466, { r: [.25, 0, 0] }).box(.06, .014, .004, '#1f5f3a', 0, .197, -.469, { r: [.25, 0, 0] }).add(side([[-.41, .19], [-.33, .215], [-.25, .195], [-.24, .18], [-.33, .197], [-.4, .175]], .085, .008), INK);
    return K.bake(new THREE.Group()); }));
  const tl = new THREE.Mesh(memo.tlG ||= rb(.12, .03, .02, .009), tail); tl.position.set(0, .287, -.478); g.add(tl);
  const mkWheel = () => once('sW', () => { const K = new Kit(); K.add(new THREE.TorusGeometry(R - .026, .026, 10, 26), '#1b1e22', 0, 0, 0, { r: [0, PI / 2, 0], s: [1, 1, 1.12] }).add(new THREE.TorusGeometry(R - .043, .008, 8, 24), '#d6dbe0', 0, 0, 0, { r: [0, PI / 2, 0], s: [1, 1, 2.4], k: 's' }).cyl(.017, .017, .062, '#d6dbe0', 0, 0, 0, { r: [0, 0, PI / 2], k: 's' }); for (let i = 0; i < 5; i++) { const a = i * PI * .4; K.box(.02, .045, .012, '#c4cbd2', 0, Math.sin(a) * .03, Math.cos(a) * .03, { r: [PI / 2 - a, 0, 0], k: 's' }); } K.cyl(.032, .032, .006, '#aab2ba', .022, 0, 0, { r: [0, 0, PI / 2], k: 's' }); return K.bake(new THREE.Group()); });
  const w1 = mkWheel(), w2 = mkWheel(); w1.position.set(0, R, -.32); g.add(w1);
  const bar = new THREE.Group(); bar.position.set(0, .3, .14); g.add(bar); w2.position.set(0, R - .3, .17); bar.add(w2);
  bar.add(once('sH' + col, () => { const K = new Kit(), G = { k: 'g' }, S = { k: 's' };
    for (const s of [-1, 1]) K.add(tube([[s * .042, R - .3, .17], [s * .044, -.09, .12], [s * .03, .02, .05]], .011), '#cfd4d9', 0, 0, 0, S);
    K.add(new THREE.TorusGeometry(.113, .033, 8, 18, PI * .64), col, 0, R - .3, .17, { r: [0, -PI / 2, PI * .22], s: [1, 1, 1.05], k: 'g' });                                            // 앞바퀴 덮개 (바퀴와 함께 돎)
    K.cyl(.02, .024, .12, col, 0, .09, .0, { r: [-.12, 0, 0], k: 'g' }).add(new THREE.SphereGeometry(.075, 18, 12), col, 0, .16, .005, { s: [1.15, .72, .78], k: 'g' });
    K.add(new THREE.TorusGeometry(.038, .008, 8, 20), '#dfe4e8', 0, .155, .062, S).rb(.075, .012, .05, INK, 0, .213, -.012, { q: .004, r: [-.35, 0, 0] }).rb(.06, .004, .034, '#8fe3f0', 0, .2195, -.0135, { q: .002, r: [-.35, 0, 0] });
    K.add(tube([[-.16, .17, -.028], [-.08, .172, -.012], [0, .165, 0], [.08, .172, -.012], [.16, .17, -.028]], .0095), '#cfd4d9', 0, 0, 0, S);
    for (const s of [-1, 1]) { K.cyl(.0155, .0155, .07, '#2a2e34', s * .15, .17, -.025, { r: [0, 0, PI / 2] }).cyl(.018, .018, .008, '#cfd4d9', s * .189, .17, -.03, { r: [0, 0, PI / 2], k: 's' }).box(.075, .006, .012, '#cfd4d9', s * .14, .166, .012, { r: [0, s * .14, 0], k: 's' });
      K.add(tube([[s * .1, .175, -.01], [s * .125, .235, 0], [s * .155, .265, .005]], .0045), INK).add(new THREE.SphereGeometry(.03, 14, 10), INK, s * .165, .275, .008, { s: [1, .78, .35] }).add(new THREE.CircleGeometry(.025, 16), '#bcd8e6', s * .165, .275, -.004, { r: [0, PI, 0], s: [1, .78, 1], k: 'g' }); }
    return K.bake(new THREE.Group()); }));
  const hl = new THREE.Mesh(memo.hlG ||= new THREE.SphereGeometry(.035, 14, 10), head); hl.position.set(0, .155, .058); hl.scale.z = .5; bar.add(hl);
  g.userData = { lp: { par: bar, x: 0, y: .155, z: .07 }, oz: .15, wheels: [w1, w2], wr: R, bar, grips: [[-.15, .475, .115], [.15, .475, .115]], seat: .33, floor: [.205, 0], rack: [0, .352, -.47] }; return g;
}

/* ---------- 배달통: 둥근 보온통 · 뚜껑 · 반사 띠 · 이름 ---------- */
const decal = D => memo.dec ||= (() => { const t = D.canvasTex(512, 256, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(20, 34, w - 40, h - 68, 58); c.fill(); c.fillStyle = TEAL; c.beginPath(); c.arc(112, h / 2, 62, 0, 7); c.fill(); c.font = '76px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText('🛵', 112, h / 2 + 6); c.textAlign = 'left'; c.fillStyle = '#0c5563'; c.font = '900 82px "Noto Sans KR","Malgun Gothic",sans-serif'; c.fillText('모리아', 192, 106, 280); c.fillStyle = '#ff7a3a'; c.font = '900 52px "Noto Sans KR","Malgun Gothic",sans-serif'; c.fillText('따끈 배달', 194, 176, 280); }); t.anisotropy = 4; return new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: .5, polygonOffset: true, polygonOffsetFactor: -1 }); })();
export function bag450(D, full) {
  const g = once('bag' + full, () => { const K = new Kit(), G = { k: 'g' }; K.rb(.37, .32, .32, TEAL, 0, -.01, 0, { q: .045 }).rb(.378, .07, .328, DEEP, 0, .135, 0, { q: .03 }).rb(.3, .022, .25, TEAL, 0, .172, 0, { q: .01 });
    for (const y of [-.12, .075]) K.rb(.375, .024, .325, '#eef3f5', 0, y, 0, { q: .004, k: 's' });
    for (const x of [-1, 1]) for (const z of [-1, 1]) K.rb(.03, .3, .03, INK, x * .166, -.012, z * .141, { q: .013 });
    for (const x of [-.1, .1]) K.rb(.034, .1, .012, INK, x, .1, -.166, { q: .005 }).rb(.044, .026, .018, '#ffc83a', x, .06, -.168, { q: .005 });   // 버클
    K.add(tube([[-.07, .18, 0], [-.055, .215, 0], [.055, .215, 0], [.07, .18, 0]], .009), INK);
    if (full) K.rb(.085, .13, .006, '#fffdf6', .118, -.02, -.165, { q: .002, r: [0, 0, -.05] }).box(.055, .008, .003, '#8d97a1', .118, .02, -.1695).box(.055, .008, .003, '#8d97a1', .118, 0, -.1695).box(.04, .008, .003, '#e0503a', .112, -.03, -.1695);   // 붙여 둔 주문서
    return K.bake(new THREE.Group()); });
  const straps = once('strap', () => { const K = new Kit(); for (const s of [-1, 1]) K.add(tube([[s * .1, .13, .16], [s * .115, .17, .26], [s * .115, .06, .33], [s * .105, -.08, .27], [s * .1, -.13, .165]], .014), INK); return K.bake(new THREE.Group()); });
  const p = memo.decG ||= new THREE.PlaneGeometry(.22, .11); for (const [x, y, z, r] of [[full ? -.05 : 0, -.028, -.1665, PI], [.1915, -.028, 0, PI / 2], [-.1915, -.028, 0, -PI / 2]]) { const m = new THREE.Mesh(p, decal(D)); m.position.set(x, y, z); m.rotation.y = r; g.add(m); }
  g.add(straps); g.userData.straps = straps; return g;
}

/* ---------- 음식 포장: 음식에 맞는 모양 (바닥이 0, 높이 .3 안쪽) ---------- */
export const packOf = n => /아메리카노|라떼|콜라/.test(n) ? 'cup' : /케이크/.test(n) ? 'cake' : /탕|찌개|국밥|전골|우동|떡볶이|빙수|아이스크림/.test(n) ? 'soup' : /빵|크루아상|만두|찜|순대/.test(n) ? 'bread' : 'box';
export function pack450(k) { return once('pk' + k, () => { const K = new Kit(), KR = '#c99a63', G = { k: 'g' };
  if (k === 'cup') { K.rb(.34, .05, .19, '#b98a56', 0, .03, 0, { q: .012 }).rb(.355, .02, .2, '#a5794a', 0, .062, 0, { q: .008 }); for (const [x, c] of [[-.085, '#6b3f22'], [.085, '#d9a05b']]) K.cyl(.057, .044, .17, '#fbfaf6', x, .135, 0, {}, 22).cyl(.0565, .051, .068, c, x, .135, 0, { s: 1.02 }, 22).cyl(.06, .06, .014, '#f4f6f7', x, .226, 0, {}, 22).cyl(.05, .057, .018, '#ffffff', x, .24, 0, {}, 22).cyl(.007, .007, .1, '#2f8a55', x + .02, .28, 0, { r: [0, 0, -.15] }, 8).cyl(.022, .022, .004, '#ffffff', x, .138, .055, { r: [PI / 2, 0, 0] }); K.add(tube([[0, .06, 0], [0, .2, 0], [0, .24, 0]], .008), '#a5794a').rb(.07, .035, .014, '#b98a56', 0, .25, 0, { q: .006 }); }
  else if (k === 'cake') { K.rb(.32, .21, .29, '#fff7f4', 0, .11, 0, { q: .014 }).rb(.33, .045, .3, '#f7c9d2', 0, .205, 0, { q: .012 }).rb(.034, .235, .304, '#e0566f', 0, .114, 0, { q: .003 }).rb(.334, .235, .034, '#e0566f', 0, .114, 0, { q: .003 }); for (const s of [-1, 1]) K.add(new THREE.TorusGeometry(.035, .011, 8, 16), '#e0566f', s * .036, .25, 0, { r: [.4, 0, s * .5], s: [1.25, .8, 1], k: 'g' }); K.add(new THREE.SphereGeometry(.017, 10, 8), '#c23e58', 0, .243, 0, G).rb(.11, .07, .005, '#fffdf6', .09, .1, .147, { q: .002 }).box(.07, .01, .002, '#e0566f', .09, .108, .1505); }
  else if (k === 'soup') { for (const [x, y, r] of [[-.075, 0, .092], [.095, 0, .072]]) K.cyl(r, r * .84, .125, KR, x, .066, 0, {}, 26).cyl(r * 1.05, r * 1.05, .012, '#f3efe6', x, .132, 0, {}, 26).cyl(r * .93, r * 1.03, .016, '#ffffff', x, .146, 0, { k: 'g' }, 26).cyl(r * .6, r * .6, .004, x < 0 ? '#e2603a' : '#f0c34a', x, .156, 0, {}, 22); K.cyl(.066, .056, .07, '#f7f4ec', -.075, .192, 0, {}, 22).cyl(.07, .07, .012, '#ffffff', -.075, .231, 0, { k: 'g' }, 22); K.rb(.2, .014, .025, '#f5f1e6', .03, .164, .055, { q: .003, r: [0, .25, 0] }).rb(.2, .014, .006, '#e0503a', .03, .165, .069, { q: .002, r: [0, .25, 0] }).rb(.36, .02, .22, '#d8d2c4', 0, .004, 0, { q: .008 }); }
  else if (k === 'bread') { K.add(new THREE.CylinderGeometry(.155, .135, .22, 4, 1), '#d7ab72', 0, .112, 0, { r: [0, PI / 4, 0], s: [1.25, 1, .85] }).rb(.265, .045, .024, '#c4935a', 0, .235, 0, { q: .008 }).rb(.26, .018, .03, '#b98650', 0, .222, 0, { q: .005 }).cyl(.052, .052, .005, CREAM, 0, .12, .1105, { r: [PI / 2 - .09, 0, 0] }, 24).cyl(.04, .04, .005, '#e0803a', 0, .12, .114, { r: [PI / 2 - .09, 0, 0] }, 24); for (const [x, a, c] of [[-.07, .2, '#d9984a'], [.01, -.05, '#c98238'], [.08, -.24, '#e0a65c']]) K.add(new THREE.CapsuleGeometry(.03, .1, 5, 12), c, x, .25, .0, { r: [.1, 0, a] }); }
  else { K.rb(.33, .085, .23, KR, 0, .045, 0, { q: .014 }).rb(.31, .08, .215, '#d9b07a', .005, .13, .004, { q: .014, r: [0, .06, 0] }).rb(.07, .172, .234, CREAM, -.055, .088, 0, { q: .003 }).cyl(.042, .042, .005, '#e0503a', -.055, .175, .01, {}, 24).cyl(.03, .03, .004, '#fff', -.055, .178, .01, {}, 24).rb(.19, .012, .03, '#f5f1e6', .07, .178, .05, { q: .003, r: [0, .2, 0] }).rb(.075, .07, .075, '#f7f4ec', .1, .208, -.045, { q: .018 }).rb(.078, .014, .078, '#e0503a', .1, .243, -.045, { q: .006 }); }
  return K.bake(new THREE.Group()); }); }
/* 나무 널 여러 장으로 된 판 */
export const wood = (K, w, h, d, c, x, y, z, n = 4) => { const s = h / n, a = new THREE.Color(c); for (let i = 0; i < n; i++) K.rb(w, s - .008, d, a.clone().multiplyScalar(1 + (i % 2 ? .1 : -.04)), x, y - h / 2 + s * (i + .5), z, { q: .008 }); return K; };
/* 줄무늬 차양: 두 번 꺾인 지붕 + 둥근 끝단 */
export function awning(K, w, d, y, z, c, n = 6, c2 = '#fff6e6') { const s = w / n; for (let i = 0; i < n; i++) { const x = -w / 2 + s * (i + .5), k = i % 2 ? c2 : c; K.rb(s + .002, .022, d * .58, k, x, y - .045, z + d * .26, { q: .006, r: [.2, 0, 0] }).rb(s + .002, .02, d * .5, k, x, y - .15, z + d * .73, { q: .006, r: [.55, 0, 0] }).add(new THREE.CylinderGeometry(s / 2, s / 2, .014, 16, 1, false, -PI / 2, PI), k, x, y - .215, z + d * .955, { r: [PI / 2, 0, 0] }).box(s + .001, .03, .014, k, x, y - .2, z + d * .955); } return K; }
/* 화분: 둥글게 다듬은 나무 */
export function plant(K, x, z, s = 1, c = '#c9714a', tall = 0) { K.cyl(.115 * s, .085 * s, .2 * s, c, x, .1 * s, z, {}, 20).cyl(.128 * s, .125 * s, .035 * s, c, x, .2 * s, z, {}, 20).cyl(.105 * s, .105 * s, .01, '#4a3526', x, .215 * s, z, {}, 16); const L = tall ? [[0, .34, 0, .12], [0, .47, 0, .1], [0, .58, 0, .075], [0, .67, 0, .045]] : [[0, .36, 0, .15], [-.08, .31, .05, .09], [.08, .32, -.04, .1], [.04, .42, .06, .085], [-.05, .43, -.03, .08]]; L.forEach(([a, b, e, r], i) => K.add(new THREE.IcosahedronGeometry(r * s, 2), ['#3f7a45', '#4d8c50', '#35693c'][i % 3], x + a * s, b * s, z + e * s, { s: [1, .94, 1] })); return K; }

/* ---------- 포장 음식 사진 (휴대폰 화면용): 모형을 작은 화면에 한 번 그려 그림으로 ---------- */
export function thumb450(R, k) { return memo['th' + k] ||= (() => { const N = 176, rt = new THREE.WebGLRenderTarget(N, N, { samples: 4 }), S = new THREE.Scene(), C = new THREE.PerspectiveCamera(26, 1, .1, 5), old = R.getRenderTarget(), cc = R.getClearColor(new THREE.Color()), ca = R.getClearAlpha(), au = R.shadowMap.autoUpdate, px = new Uint8Array(N * N * 4);
  const o = pack450(k); o.rotation.y = -.5; S.add(o, new THREE.HemisphereLight('#ffffff', '#cdb9a0', 2.3)); const l = new THREE.DirectionalLight('#fff3dd', 2.6); l.position.set(1, 1.8, 1.4); S.add(l); C.position.set(0, .5, .92); C.lookAt(0, .125, 0);
  try { R.shadowMap.autoUpdate = false; R.setRenderTarget(rt); R.setClearColor('#000000', 0); R.clear(); R.render(S, C); R.readRenderTargetPixels(rt, 0, 0, N, N, px); } finally { R.setRenderTarget(old); R.setClearColor(cc, ca); R.shadowMap.autoUpdate = au; rt.dispose(); }
  const cv = document.createElement('canvas'); cv.width = cv.height = N; const c = cv.getContext('2d'), im = c.createImageData(N, N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const a = ((N - 1 - y) * N + x) * 4, b = (y * N + x) * 4, al = px[a + 3] / 255 || 1; for (let i = 0; i < 3; i++) im.data[b + i] = 255 * Math.pow(Math.min(1, px[a + i] / 255 / al), 1 / 2.2); im.data[b + 3] = px[a + 3]; } c.putImageData(im, 0, 0); return cv.toDataURL(); })(); }
export { rb, tube, TEAL, DEEP, INK, CREAM };
