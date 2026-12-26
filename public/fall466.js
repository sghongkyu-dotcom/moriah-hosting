// v466: 💥 탈것에서 넘어지는 장면 · 아픈 표정
//   탈것 · 상황(미끄러짐 / 부딪힘)마다 다른 장면이 돌아가며 나와요. 나와 다른 사람 화면이 같은 장면을 써요.
//   몸과 탈것을 따로 움직이고, 가장 낮은 곳이 바닥에 닿게 높이를 맞춰요 (바닥 속으로 묻히지 않게).
//   좌표 = 캐릭터 기준(앞이 +z) · 옆으로 가는 값은 넘어지는 쪽(side)에 따라 뒤집혀요.
const PI = Math.PI, TAU = PI * 2, cl = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, ease = k => k * k * (3 - 2 * k);

/* 팔다리: 왼팔 x z · 오른팔 x z · 왼다리 x z · 오른다리 x z · 고개 x y z */
const POSE = {
  ride: [-1.2, -.2, -1.2, .2, -.7, -.1, -.7, .1, 0, 0, 0],
  flail: [-2.2, -1, -1.3, 1.5, -.9, -.4, -.2, .5, -.2, 0, .15],
  super: [-2.75, -.35, -2.75, .35, .12, -.22, .12, .22, -.55, 0, 0],
  flat: [-1.9, -.9, -1.9, .9, .1, -.4, .1, .4, .12, .35, 0],
  star: [-.15, -1.75, -.15, 1.75, -.1, -.55, -.1, .55, .1, 0, .12],
  ball: [-1.3, .25, -1.3, -.25, -2, -.1, -2, .1, .5, 0, 0],
  legsup: [.7, -.7, .7, .7, -2.1, -.4, -1.75, .4, .3, 0, 0],
  rub: [.75, -.35, -.35, .5, -1.4, -.35, -1.25, .3, -.12, 0, .16],
  hug: [-1.15, .3, -1.15, -.3, -1.75, -.18, -1.45, .22, -.1, 0, -.12],
  cry: [-2.35, .42, -2.35, -.42, -1.4, -.45, -1.4, .45, -.2, 0, 0],
  dizzy: [.45, -.75, .45, .75, -1.35, -.4, -1.35, .4, -.18, 0, 0],
  hands: [-2.6, .1, -2.6, -.1, -1.4, -.35, -1.4, .35, -.28, 0, 0],
  wall: [-1.7, -1.55, -1.7, 1.55, 0, -.5, 0, .5, -.05, .5, 0],
  run: [-1.2, -.7, -1.2, .7, 0, 0, 0, 0, -.15, 0, 0],
};
const b = (t, x, z, pitch, yaw, roll, twist, pose, o = {}) => ({ t, v: [x, z, pitch, yaw, roll, twist, o.hop || 0], arc: o.arc || 0, cam: o.cam, P: POSE[pose] });
const v = (t, x, z, pitch, yaw, roll, o = {}) => ({ t, v: [x, z, pitch, yaw, roll, 0, o.hop || 0], arc: o.arc || 0 });
const LIE = 1.22;   // 머리가 커서 누워도 몸이 조금 기울어요

/* T 전체 시간 · face 아픈 얼굴 · land 바닥에 닿는 때 · hits [때, 세기, 소리] · b 몸 · v 탈것 · wob 팔다리 허우적(언제까지) */
export const SCENES = {
  slide: { T: 2.5, face: 'cry', land: .22, wob: 1, say: '아야야… 엉덩이야!', hits: [[.2, .5]],   // 엉덩이로 쭈욱
    b: [b(.22, -.05, -.2, -.45, .2, .35, 0, 'flail', { arc: .08 }), b(.95, .15, -.6, -.4, .5, .12, 0, 'legsup'), b(1.3, .25, -.62, -.12, .3, 0, 0, 'rub', { cam: 1 })],
    v: [v(.22, -.1, .05, 0, .1, 1.25), v(1, -.15, .4, 0, 1.4, 1.25)] },
  belly: { T: 2.6, face: 'teeth', land: .42, wob: .4, say: '으으… 배가 쓸렸어!', hits: [[.42, .8]],   // 배로 슝
    b: [b(.2, .05, .35, .7, 0, 0, 0, 'super', { arc: .2, hop: .2 }), b(.42, .12, .85, LIE, 0, 0, 0, 'super', { arc: .06 }), b(1.05, .3, 1.35, LIE, -.25, 0, 0, 'super'), b(1.45, .35, 1.25, -.1, .25, 0, 0, 'hug', { cam: 1, arc: .06 })],
    v: [v(.24, -.1, -.1, 0, -.1, 1.25), v(1, -.25, .2, 0, -.9, 1.25)] },
  roll: { T: 2.8, face: 'dizzy', land: .4, wob: .3, say: '세상이… 빙글빙글…', hits: [[.4, .7], [.8, .4], [1.2, .5]],   // 데굴데굴 → 대자로 뻗기
    b: [b(.38, .05, .4, 1.3, 1.45, 0, .4, 'ball', { arc: .3 }), b(1.2, .2, 1.65, LIE, 1.3, 0, PI * 3, 'ball'), b(1.45, .3, 1.7, LIE, .25, 0, PI * 3, 'star', { arc: .05 })],
    v: [v(.25, -.1, 0, 0, .2, 1.25), v(1.1, -.3, .25, 0, 1.9, 1.25)] },
  trip: { T: 2.6, face: 'cry', land: .92, wob: 0, run: .72, say: '어어어… 철푸덕!', hits: [[.92, .9]],   // 총총총 뛰다가 철푸덕
    b: [b(.14, 0, .25, .25, 0, 0, 0, 'run', { arc: .12 }), b(.7, .15, 1.15, .5, 0, .1, 0, 'run'), b(.92, .2, 1.55, LIE + .06, 0, 0, 0, 'super', { arc: .12 }), b(1.05, .2, 1.62, LIE, 0, 0, 0, 'flat', { arc: .05 }), b(1.3, .22, 1.62, LIE, 0, 0, 0, 'flat'), b(1.6, .28, 1.5, -.1, -.25, 0, 0, 'cry', { cam: 1, arc: .05 })],
    v: [v(.2, 0, -.1, .25, .1, .2), v(.5, -.15, -.25, 0, .5, 1.25)] },
  flip: { T: 2.8, face: 'dizzy', land: .68, wob: .2, say: '우와아앗… 쿵!', hits: [[.68, 1], [.9, .4]],   // 핸들 위로 한 바퀴
    b: [b(.12, 0, .15, .5, 0, 0, 0, 'ride', { hop: .3 }), b(.68, .12, 1.3, TAU - .25, .1, 0, 0, 'ball', { arc: .7 }), b(.9, .2, 1.5, TAU - .1, .2, 0, 0, 'legsup', { arc: .14 }), b(1.3, .3, 1.5, TAU - .1, -.25, 0, 0, 'dizzy', { cam: 1 })],
    v: [v(.28, 0, -.1, .95, 0, 0), v(.62, -.2, -.3, .1, .5, 1.25, { arc: .12 }), v(.8, -.22, -.32, 0, .6, 1.25, { arc: .05 })] },
  butt: { T: 2.5, face: 'cry', land: .42, wob: .4, say: '아이고, 엉덩이야…', hits: [[.42, .9], [.86, .3]],   // 뒤로 튕겨 엉덩방아
    b: [b(.42, .1, -.75, -.35, 0, 0, 0, 'flail', { arc: .42 }), b(.62, .12, -.95, -.95, 0, 0, 0, 'legsup'), b(.86, .15, -.95, -.05, 0, 0, 0, 'rub', { arc: .06 }), b(1.25, .2, -.95, -.12, -.3, 0, 0, 'rub', { cam: 1 })],
    v: [v(.15, 0, -.25, -.3, 0, -.1), v(.6, -.15, -.2, 0, .4, 1.25)] },
  splat: { T: 2.9, face: 'dizzy', land: .1, wob: 0, squash: 1, stick: 1, say: '찰싹… 벽이 왜 여기에…', hits: [[.08, .8], [1.22, .6]],   // 벽에 찰싹 → 스르륵 → 뒤로 벌러덩
    b: [b(.08, 0, -.08, 0, 0, 0, 0, 'wall', { hop: .45 }), b(.4, 0, -.08, 0, 0, .05, 0, 'wall', { hop: .43 }), b(.95, 0, -.07, 0, 0, -.12, 0, 'wall'), b(1.22, 0, -.6, -LIE, 0, 0, 0, 'star'), b(1.34, 0, -.62, -LIE, 0, 0, 0, 'star', { arc: .05 }), b(1.75, .1, -.7, -.12, .25, 0, 0, 'dizzy', { cam: 1, arc: .04 })],
    v: [v(.16, .1, -.55, -.35, .3, -.2, { arc: .1 }), v(.5, .5, -.75, 0, .9, -1.25)] },
  spin: { T: 2.7, face: 'dizzy', land: .2, wob: 1.2, say: '어질어질…', hits: [[.2, .5]],   // 탈것과 함께 빙글빙글
    b: [b(.2, .1, -.3, -.3, .5, .2, 0, 'flail', { arc: .08 }), b(1.25, .3, -.75, -.25, TAU * 1.5, 0, 0, 'legsup'), b(1.55, .3, -.75, -.1, .15, 0, 0, 'dizzy', { cam: 1 })],
    v: [v(.2, -.1, .1, 0, -.4, 1.25), v(1.3, -.15, .45, 0, -TAU * 1.6, 1.25)] },
  bonk: { T: 2.9, face: 'bump', land: .34, wob: .3, bonk: 1.08, say: '콩! …머리야…', hits: [[.34, .6], [1.08, 1, 'bonk']],   // 하늘로 날아간 킥보드가 머리에 콩
    b: [b(.34, .05, -.55, -.3, 0, 0, 0, 'flail', { arc: .22 }), b(.7, .1, -.7, -.12, .2, 0, 0, 'dizzy', { cam: 1 }), b(1.08, .1, -.7, -.1, .2, 0, 0, 'dizzy', { cam: 1 }), b(1.2, .1, -.7, -.12, .2, 0, 0, 'hands', { cam: 1 })],
    v: [v(1.08, .1, -.7, TAU * 2, .5, .2, { hop: .98, arc: 1.1 }), v(1.5, -.65, -.45, TAU * 2, 1.2, 1.25, { arc: .18 }), v(1.64, -.7, -.42, TAU * 2, 1.3, 1.25, { arc: .04 })] },
};
const ORDER = Object.keys(SCENES);
/* 탈것마다 나오는 장면: 미끄러졌을 때 · 부딪혔을 때 */
export const DECK = {
  kick: { slip: ['trip', 'roll', 'belly', 'bonk'], hit: ['bonk', 'butt', 'splat', 'flip'] },
  bike: { slip: ['roll', 'slide', 'belly', 'flip'], hit: ['flip', 'splat', 'butt', 'roll'] },
  scoot: { slip: ['spin', 'slide', 'roll', 'belly'], hit: ['splat', 'flip', 'butt', 'spin'] },
};
const CALM = { slip: ['slide'], hit: ['butt'] };   // 움직임 줄이기 설정
/* 탈것에서 바닥에 닿을 수 있는 점 */
const PTS = {
  kick: [[.17, .57, .25], [-.17, .57, .25], [.065, .045, -.25], [-.065, .045, -.25], [.02, 0, -.21], [-.02, 0, -.21], [.02, 0, .27], [-.02, 0, .27], [0, .1, -.27]],
  bike: [[.17, .48, .13], [-.17, .48, .13], [0, 0, -.27], [0, 0, .26], [0, .32, .3], [0, .32, -.3], [0, .16, .42], [0, .16, -.43], [.09, .19, .06], [-.09, .19, .06], [.035, .34, -.12], [-.035, .34, -.12]],
  scoot: [[.2, .62, .2], [-.2, .62, .2], [0, 0, -.27], [0, 0, .33], [.13, .12, 0], [-.13, .12, 0], [.12, .36, -.2], [-.12, .36, -.2], [0, .13, .46], [0, .13, -.42]],
};

export function createFall466(D) {
  const { THREE, app, camera, RIDE, THR427, RA, CLN, chibiM, cGeo } = D;
  const q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), qB = new THREE.Quaternion(), qV = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), p2 = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);

  /* ── 얼굴 ── (머리 기준 좌표, 눈 · 입 자리는 캐릭터마다 다름) */
  function build(C, k) {
    const g = new THREE.Group(), P = C.faceP || { ey: .25, my: .16, fz: .262, top: .5 }, bear = C.animal === 'bear', fz = P.fz + (bear ? .014 : 0), mz = bear ? fz + .078 : fz, my = bear ? P.my - .012 : P.my, dk = C.animal === 'penguin' ? chibiM('#fff6e6', .6) : chibiM('#2a2420', .6), red = chibiM('#8f2f30', .6), wh = chibiM('#fffaf2', .5), U = g.userData; U.hurt = 1;   // 헬멧이 머리 장식으로 여겨 감추지 않게
    const add = (key, mk, m, x, y, z, s = [1, 1, 1], rz = 0, to = g) => { const o = new THREE.Mesh(cGeo('hf_' + key, mk), m); o.position.set(x, y, z); o.scale.set(...s); o.rotation.z = rz; to.add(o); return o; };
    const ball = (r, m, x, y, z, s, rz, to) => add('s' + r, () => new THREE.SphereGeometry(r, 16, 12), m, x, y, z, s, rz, to), bar = (l, m, x, y, z, rz, t = .009) => add('c' + l + '_' + t, () => new THREE.CapsuleGeometry(t, l, 3, 8), m, x, y, z, [1, 1, 1], rz), arc = (r, a, m, x, y, z, rz, t = .008) => add('t' + r + '_' + a + '_' + t, () => new THREE.TorusGeometry(r, t, 6, 20, a), m, x, y, z, [1, 1, 1], rz);
    const brow = (dy, tilt) => { for (const s of [-1, 1]) bar(.045, dk, s * .092, P.ey + dy, fz - .012, s * (PI / 2 - tilt), .008); };
    const wince = s => { bar(.042, dk, s * .09, P.ey + .013, fz, s * 1.05); bar(.042, dk, s * .09, P.ey - .013, fz, -s * 1.05); };   // > <
    const open = (w, h) => { const m = ball(.03, red, 0, my - .012, mz - .008, [w, h, .4]); ball(.02, chibiM('#f08a86', .6), 0, my - .012 - .013 * h, mz - .001, [w * .9, h * .5, .35]); return m; };
    const cheek = () => { for (const s of [-1, 1]) ball(.045, chibiM('#ff5a6a', .9, { transparent: true, opacity: .7 }), s * .155, P.my + .025, fz - .032, [1.2, .8, .3]); };
    const patch = () => { const a = new THREE.Group(); a.position.set(.15, P.my + .03, fz - .012); a.rotation.set(0, .5, .5); g.add(a); const m = chibiM('#f0c9a0', .8); add('pt', () => new THREE.BoxGeometry(.085, .028, .008), m, 0, 0, 0, [1, 1, 1], 0, a); add('pt', () => new THREE.BoxGeometry(.085, .028, .008), m, 0, 0, .002, [1, 1, 1], PI / 2, a); add('pd', () => new THREE.BoxGeometry(.028, .028, .008), chibiM('#fff2df', .8), 0, 0, .005, [1, 1, 1], 0, a); };   // 반창고
    if (k === 'oops') { for (const s of [-1, 1]) { ball(.044, wh, s * .092, P.ey, fz - .012, [1, 1.12, .45]); ball(.018, chibiM('#2a2420', .6), s * .092, P.ey, fz + .006, [1, 1, .5]); } brow(.088, .22); open(.85, 1.35); }   // 깜짝!
    else if (k === 'cry') { wince(-1); wince(1); brow(.072, .5); open(1.35, 1.1); cheek(); const m = chibiM('#7cc8ff', .15, { transparent: true, opacity: .9 }); U.tears = [];
      for (const s of [-1, 1]) { ball(.021, m, s * .135, P.ey - .02, fz - .008, [1, .8, .6]); for (let i = 0; i < 3; i++) { const o = ball(.021, m, s * .14, P.ey, fz, [.75, 1.2, .7]); o.userData = { s, i }; U.tears.push(o); } } }   // 엉엉
    else if (k === 'teeth') { wince(-1); wince(1); brow(.062, -.45); add('tb', () => new THREE.CapsuleGeometry(.021, .06, 4, 10), red, 0, my - .008, mz - .012, [1, 1, .5], PI / 2); add('tw', () => new THREE.CapsuleGeometry(.0155, .058, 4, 10), wh, 0, my - .008, mz - .006, [1, 1, .5], PI / 2); for (const x of [-.026, 0, .026]) bar(.018, chibiM('#9a8f88', .8), x, my - .008, mz + .001, 0, .0018); patch(); cheek(); }   // 이 악물기
    else if (k === 'dizzy') { U.sw = []; for (const s of [-1, 1]) { const w = add('sp', () => { const L = []; for (let i = 0; i <= 44; i++) { const a = i / 44 * TAU * 2.3, r = .004 + .04 * i / 44; L.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0)); } return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L), 70, .0055, 5); }, dk, s * .092, P.ey, fz + .002, [s, 1, 1]); w.userData.s = s; U.sw.push(w); }
      brow(.075, .35); for (const [x, r] of [[-.026, PI], [0, 0], [.026, PI]]) arc(.013, PI, red, x, my - .008, mz - .002, r, .006); cheek(); }   // 빙글빙글 눈 · 물결 입
    else { wince(k === 'bump' ? 1 : -1); const s = k === 'bump' ? -1 : 1; ball(.03, dk, s * .09, P.ey - .004, fz - .006, [.9, .62, .5]); ball(.009, wh, s * .09 + .009, P.ey + .008, fz + .009); brow(.07, .5);
      if (k === 'bump') { open(1, .8); const m = chibiM('#7cc8ff', .15, { transparent: true, opacity: .9 }); const o = ball(.024, m, s * .125, P.ey - .03, fz - .002, [.8, 1.2, .6]); o.userData = { s: s * .9, i: 0 }; U.tears = [o]; } else { arc(.028, PI * .8, red, 0, my - .03, mz - .004, PI * .1); } patch(); cheek(); }   // 한쪽 눈 찡긋 (bump) · 다시 탈 때 (sore)
    if (k === 'dizzy' || k === 'bump') { const H = U.halo = new THREE.Group(); H.position.y = Math.max(P.top, .5) + .2; g.add(H); const m = chibiM('#ffd84a', .4, { emissive: '#ffb800', emissiveIntensity: .6 });
      for (let i = 0; i < 4; i++) { const a = i / 4 * TAU, o = add('st', () => { const h = new THREE.Shape(); for (let j = 0; j < 10; j++) { const a = j / 10 * TAU, r = j % 2 ? .025 : .058; j ? h.lineTo(Math.sin(a) * r, Math.cos(a) * r) : h.moveTo(0, r); } return new THREE.ExtrudeGeometry(h, { depth: .014, bevelEnabled: false }); }, m, Math.cos(a) * .27, i % 2 ? .03 : 0, Math.sin(a) * .27, [1, 1, 1], 0, H); o.rotation.y = -a + PI / 2; } }
    g.traverse(o => { if (o.isMesh) { o.castShadow = false; o.userData.cln = 1; } }); return g;
  }
  /* 켜고 끄기: 원래 얼굴 · 감기 얼굴을 잠시 감춤 (끝나면 되돌림) */
  function face(C, k) { if (!C?.head) return; const L = C._hf ||= { k: '', set: {} };
    if (L.k !== k) { L.g?.removeFromParent(); L.g = null; if (k) C.head.add(L.g = L.set[k] ||= build(C, k)); else { for (const m of C.faceM || []) m.visible = !C._sk; if (C._skF) C._skF.visible = true; } L.k = k; }
    if (k) { for (const m of C.faceM || []) m.visible = false; if (C._skF) C._skF.visible = false; } }
  function faceTick(C, t) { const g = C._hf?.g, U = g?.userData; if (!g) return; const P = C.faceP || { ey: .25 };
    for (const o of U.tears || []) { const f = (t * 1.5 + o.userData.i / 3) % 1, k = Math.min(1, f * 4) * (1 - f * .35); o.position.set(o.userData.s * (.135 + f * .035), P.ey - .025 - f * .16, (C.faceP?.fz || .262) + (C.animal === 'bear' ? .012 : 0) - .004 - f * .012); o.scale.set(.75 * k, 1.2 * k, .7 * k); }
    for (const o of U.sw || []) o.rotation.z = -t * 7 * o.userData.s; if (U.halo) U.halo.rotation.y = t * 3.4; }

  /* ── 장면 계산 ── */
  const start = { t: 0, v: [0, 0, 0, 0, 0, 0, 0], arc: 0, P: POSE.ride };
  function sample(L, t, s, camYaw, out) { let i = 0; while (i < L.length && L[i].t <= t) i++; const B = L[Math.min(i, L.length - 1)], A = i ? L[i - 1] : start;
    /* 카메라를 보는 방향은 앞 동작에서 늘 같은 쪽으로 돌아가게 */
    const yaw = (K, j) => { if (!K.cam) return K.v[3] * s; let j0 = j - 1; while (j0 >= 0 && L[j0].cam) j0--; const base = j0 >= 0 ? L[j0].v[3] * s : 0, y = camYaw + K.v[3] * s; let d = (y - base) % TAU; if (d * s < 0) d += TAU * s; return base + d; };
    const k0 = i >= L.length ? 1 : (t - A.t) / (B.t - A.t), k = ease(k0), flip = [s, 1, 1, 0, s, s, 1], O = out.v ||= []; for (let j = 0; j < 7; j++) O[j] = mix(A.v[j], B.v[j], j < 2 && B.arc ? k0 : k) * flip[j];
    O[3] = i >= L.length ? yaw(B, L.length - 1) : mix(i ? yaw(A, i - 1) : 0, yaw(B, i), k); O[6] = i >= L.length ? O[6] : (B.arc ? mix(A.v[6], B.v[6], k0) : O[6]) + 4 * B.arc * k0 * (1 - k0);
    if (B.P) { const R = out.P ||= []; for (let j = 0; j < 11; j++) R[j] = mix(A.P[j], B.P[j], k); } return out; }
  const sb = {}, sv = {};
  /* 벽이 있으면 그 앞까지만 */
  function room(pos, yaw, max) { const W = app.world, dx = Math.sin(yaw), dz = Math.cos(yaw); if (!W?.resolve) return max; for (let d = .25; d <= max; d += .25) { p2.set(pos.x + dx * d, pos.y, pos.z + dz * d); const x = p2.x, z = p2.z; W.resolve(p2, .3); if (Math.hypot(p2.x - x, p2.z - z) > .03) return Math.max(0, d - .25); } return max; }
  const low = (o, r) => r - p.set(...o).applyQuaternion(qB).y;

  const F = {
    bag: {}, me: null, SCENES, DECK,
    /* 다음 장면: 같은 장면이 이어지지 않게 섞어서 하나씩 */
    pick(k, type) { const L = (THR427.calm ? CALM : DECK[k] || DECK.bike)[type], id = k + type; let B = this.bag[id]; if (!B?.length) { B = this.bag[id] = L.slice().sort(() => Math.random() - .5); if (B.length > 1 && B[B.length - 1] === this.last) B.unshift(B.pop()); } let n = B.pop(); if (n === this.last && B.length) { const m = B.pop(); B.push(n); n = m; } return this.last = n; },
    /* 넘어지기 시작 → 전체 시간 */
    begin(o) { const S = SCENES[o.scene] || SCENES.slide; return { S, scene: o.scene, i: ORDER.indexOf(o.scene) + 1, k: o.k, s: o.side < 0 ? -1 : 1, a: o.a || 0, t: 0, n: 0, own: o.own }; },
    start(side, type, a = 0) { const pl = app.player; this.stop(pl?.chibi, RIDE.mesh); this.me = this.begin({ scene: this.pick(RIDE.k, type), k: RIDE.k, side, a, own: 1 }); return this.me; },
    byId(i) { return ORDER[i - 1] || 'slide'; },
    /* 한 프레임: rig = 몸과 탈것을 담은 묶음 · V = 탈것 (타는 자세를 잡은 다음에 부름) */
    step(M, dt, { rig, C, V, pos, yaw, say }) { const S = M.S, B = C?.bodyG; if (!C || !V) return false; M.t += dt; const t = M.t, end = S.T; if (t >= end) { this.stop(C, V, 1); return false; }
      if (!M.fr) { M.fr = room(pos, yaw + M.a, 2.6); M.bk = room(pos, yaw + M.a + PI, 1.5); }
      B.position.x = 0; B.rotation.y = 0; C.head.rotation.y = 0; const unit = B.parent.getWorldScale(p2).y || 1.35, camYaw = Math.atan2(camera.position.x - pos.x, camera.position.z - pos.z) - yaw - M.a;
      const wIn = ease(cl(t / .1, 0, 1)), wB = wIn * (1 - ease(cl((t - end + .42) / .4, 0, 1))), wV = wIn * (1 - ease(cl((t - end + .75) / .32, 0, 1))), up = t > end - .42 ? Math.sin(cl((t - end + .42) / .4, 0, 1) * PI) * .16 : 0;
      sample(S.b, t, M.s, camYaw, sb); sample(S.v, t, M.s, 0, sv); const reach = z => z * Math.min(1, (z > 0 ? M.fr / unit / 1.75 : M.bk / unit / 1));
      const ca = Math.cos(M.a), sa = Math.sin(M.a), place = (x, z) => [x * ca + z * sa, z * ca - x * sa];
      const gnd = (x, z) => { const cy = Math.cos(yaw), sy = Math.sin(yaw), y = RIDE.gy(pos.x + (x * cy + z * sy) * unit, pos.z + (z * cy - x * sy) * unit, pos.y + .5); return cl((y - pos.y) / unit, -.22, .22) || 0; };
      rig.position.y *= 1 - wB; rig.rotation.x *= 1 - wB; rig.rotation.z *= 1 - wB; rig.rotation.y *= 1 - wB;

      /* 팔다리 · 고개 */
      const R = sb.P, wob = t < S.wob ? 1 : 0, a = t * 21, rest = t > S.land + .5 ? 1 : 0, sob = rest * Math.sin(t * 11) * .05, run = S.run && t < S.run ? Math.sin(t * 27) : 0, A = C.arms, G = C.legs, tw = (o, x, z) => { q.setFromEuler(e.set(x, 0, z)); o.quaternion.slerp(q, wB); o.scale.lerp(p2.set(1, 1, 1), wB); };
      tw(A[0], R[0] + wob * Math.sin(a) * .7 + run * 1.1 + sob * 2, R[1] - wob * Math.cos(a) * .3); tw(A[1], R[2] + wob * Math.sin(a + 2) * .7 - run * 1.1 - sob * 2, R[3] + wob * Math.cos(a + 1) * .3);
      tw(G[0], R[4] + wob * Math.sin(a * .8 + 1) * .4 + run * .95, R[5]); tw(G[1], R[6] + wob * Math.sin(a * .8 + 4) * .4 - run * .95, R[7]);
      const swim = S.face === 'dizzy' && rest ? .2 : 0; q.setFromEuler(e.set(R[8] + sob + Math.cos(t * 5) * swim * .5, R[9], R[10] + Math.sin(t * 5) * swim)); C.head.quaternion.slerp(q, wB);

      /* 몸: 엉덩이 위 .3을 축으로 돌리고, 가장 낮은 곳을 바닥에 맞춤 */
      const [x, z, pi, yw, ro, tt, hop] = sb.v; qB.setFromEuler(e.set(pi, yw + M.a, ro, 'YXZ')).multiply(q2.setFromAxisAngle(Y, tt)); e.order = 'XYZ';
      let y = Math.max(low([0, .06, 0], .13), low([0, .23, 0], .13)); const hc = p.set(0, .255, -.012).applyQuaternion(C.head.quaternion).add(C.head.position).toArray(); y = Math.max(y, low(hc, .345));
      for (const o of G) y = Math.max(y, low(p.set(0, -.165, .02).applyQuaternion(o.quaternion).add(o.position).toArray(), .06)); for (const o of A) y = Math.max(y, low(p.set(0, -.21, .01).applyQuaternion(o.quaternion).add(o.position).toArray(), .05));
      const [bx, bz] = place(x, reach(z)); p.set(0, -.3, 0).applyQuaternion(qB); p2.set(bx + p.x, y + hop + gnd(bx, bz), bz + p.z); B.position.lerp(p2, wB); B.position.y += up; B.quaternion.slerp(qB, wB);
      if (S.squash) B.scale.z = t < .1 ? mix(1, .55, t / .1) : mix(.55, 1, ease(cl((t - .3) / .6, 0, 1))); if (S.bonk) { const k = cl((t - S.bonk) / .22, 0, 1); B.scale.y = t > S.bonk ? 1 - .28 * Math.sin(k * PI) : 1; }

      /* 탈것 */
      const [vx, vz, vp, vy, vr, , vh] = sv.v, [qx, qz] = place(vx, reach(vz)); qB.setFromEuler(e.set(vp, vy, vr, 'YXZ')); e.order = 'XYZ'; let h = -9; for (const o of PTS[M.k] || PTS.bike) h = Math.max(h, low(o, 0)); const oz = V.userData.oz || 0;
      p.set(0, 0, oz).applyQuaternion(qB); p2.set(qx + p.x, h + vh + gnd(qx, qz), qz + p.z); V.position.set(0, 0, oz).lerp(p2, wV); V.position.y -= rig.position.y / unit; V.quaternion.identity().slerp(qB, wV); for (const w of V.userData.wheels || []) w.rotation.x += dt * 16 * Math.exp(-t * 1.3);   // 헛도는 바퀴

      /* 얼굴 · 소리 · 먼지 */
      face(C, t < S.land + (S.bonk ? S.bonk - S.land : .08) ? 'oops' : S.face); faceTick(C, t); C._hfT = 2.6;
      while (M.n < S.hits.length && t >= S.hits[M.n][0]) { const [, f, kind] = S.hits[M.n++]; B.getWorldPosition(p); const near = M.own || p.distanceTo(camera.position) < 18; if (!near) continue; if (kind === 'bonk') C.head.getWorldPosition(p).y += .7; else p.y = pos.y + .12;
        try { kind === 'bonk' ? CLN.puff(p, 7, '#ffe27a', .5, .16, .7, true) : CLN.puff(p, Math.round(4 + 6 * f), '#d8cbb4', .25, .26, .7); if (kind === 'bonk') { const c = RA.ac(); if (c) { RA.tone(880, c.currentTime, .09, 'triangle', .22); RA.tone(1320, c.currentTime + .05, .16, 'sine', .14); } } else if (M.n > 1 || S.land > .3) RA.thud(); } catch (_) {}
        if (M.own) THR427.shake = Math.max(THR427.shake, .35 * f); }
      if (!M.said && t > S.land + .35 + (S.bonk ? .6 : 0)) { M.said = 1; say?.(S.say); }
      if (M.own && t < end - .5) THR427.zoom = Math.max(THR427.zoom, .85 * ease(cl(t / .5, 0, 1)));   // 카메라가 다가가 얼굴을 보여 줌
      return true; },
    /* 끝: 몸 · 탈것을 제자리로 (sore = 다시 탄 뒤에도 잠시 찡그림) */
    stop(C, V, sore) { if (V) V.rotation.set(0, 0, 0); if (C?.bodyG) { const B = C.bodyG; B.position.x = 0; B.rotation.y = 0; B.scale.set(1, 1, 1); C.head.rotation.y = 0; if (C._hf?.k) face(C, sore ? 'sore' : ''); if (!sore) C._hfT = 0; } },
    after(C, dt) { if (!(C?._hfT > 0)) return; if ((C._hfT -= dt) <= 0) { C._hfT = 0; face(C, ''); } else face(C, C._hf.k); },
    /* 나 */
    tick(dt) { const pl = app.player, C = pl?.chibi; if (!C) return; const M = this.me; if (!M) return this.after(C, dt); const go = RIDE.foot() && RIDE.k === M.k && D.R().F;
      if (!go) { this.me = null; this.stop(C, RIDE.mesh, RIDE.foot()); return; }
      if (!this.step(M, dt, { rig: pl.rig, C, V: RIDE.mesh, pos: pl.pos, yaw: pl.root.rotation.y, say: s => { if (!/^dl/.test(pl.hand?.id || '')) pl.bubble?.say(s); } })) this.me = null; },
    /* 다른 사람: st.f = 쪽 · st.fs = 장면 번호 · st.fa = 벽 방향 */
    remote(R, st, dt) { const C = R.chibi, f = st?.f || 0; if (!C) return; if (!f) R._f466on = 0; else if (!R._f466on) { R._f466on = 1; this.stop(C, R.rideM); R._f466 = this.begin({ scene: this.byId(st.fs), k: R.rideK, side: f, a: st.fa || 0 }); }
      const M = R._f466; if (!M) return this.after(C, dt); if (!R.rideM || M.k !== R.rideK) { R._f466 = null; this.stop(C, R.rideM); return; }
      if (!this.step(M, dt, { rig: R.model, C, V: R.rideM, pos: R.root.position, yaw: R.root.rotation.y, say: s => R.bubble?.say(s) })) R._f466 = null; },
  };
  return F;
}
