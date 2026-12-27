// v470: 모리아 곰탕 — 실내 그림 (바닥 · 벽 · 식탁 · 좌식 마루 · 열린 주방 · 계산대). 움직이는 것과 음식은 gomtang470.js에 있어요.
// 좌표: x 왼쪽 -W/2 ~ 오른쪽 W/2 · y 바닥 0 ~ 천장 · z 유리 0 ~ 안쪽 -D (모두 미터)
export const ROOM = { W: 7.28, D: 8.8, H: 2.95, X: 29.7, Z: 10, DOOR: .8, DECK: { x2: -1, z1: -5.95, h: .22 } };
/* 식탁: [x, z, 좌식인지]. 의자는 식탁 앞뒤로 둘씩, 좌식은 방석 하나씩 */
export const TABLES = [[-2.5, -1.75, 0], [-2.5, -3.4, 0], [-2.5, -5.05, 0], [2.35, -3.75, 0], [2.35, -5.2, 0], [-2.93, -7.32, 1], [-1.72, -7.32, 1]];
export const MENU = {
  g: { em: '🍲', n: '곰탕', p: 8, salt: 2, d: '놋그릇에 담은 맑은 고깃국', say: ['국물이 맑고 진해!', '고기가 부들부들해~', '아, 속이 확 풀린다'] },
  s: { em: '🥣', n: '설렁탕', p: 8, salt: 3, d: '사골을 푹 고아 뽀얀 국물과 소면', say: ['뽀얀 국물이 고소해!', '소면까지 후루룩~', '사골을 오래 끓였나 봐'] },
  b: { em: '🍖', n: '갈비탕', p: 10, salt: 1, d: '큼직한 갈비 두 대와 당면', say: ['갈비가 쏙 발라져!', '당면이 탱글탱글해~', '갈비가 이렇게 커?'] },
  c: { em: '🐔', n: '삼계탕', p: 11, salt: 2, d: '영계 한 마리에 인삼과 대추', say: ['닭살이 결대로 찢어져!', '인삼 향이 솔솔~', '보약 먹는 기분이야'] },
  d: { em: '🍵', n: '도가니탕', p: 10, salt: 2, d: '쫀득한 도가니를 듬뿍', say: ['쫀득쫀득해!', '입술이 착 붙는다~', '무릎이 튼튼해지겠어'] }
};
export const EXTRA = {
  r: { em: '🍚', n: '공기밥 추가', p: 1 }, n: { em: '🍜', n: '소면 사리', p: 1 }, m: { em: '🥟', n: '손만두 네 알', p: 4 }, u: { em: '🥩', n: '맛보기 수육', p: 6 }, k: { em: '🥤', n: '살얼음 식혜', p: 2 }
};

export function room470(o, k) {
  const { b, K, W, H, D, R, shell, txt, steel, dark, black, table, chair, poster, clock, plant, fridge, tv, bottle, dish, bowl, extinguisher, pick, cctv } = k, X0 = -W / 2, X1 = W / 2;
  const oak = '#9c6a3e', deep = '#4a2f1e', cream = '#efe5cf';
  shell({ floor: [4, '#b3a893', .32], wall: [7, cream], back: [3, '#eef0ea', .2], wain: [15, '#83583a', .55], ceil: [7, '#e9dfca'], base: '#3d291c', mat: 0 });
  /* 천장: 나무 보와 한지 등 */
  for (let i = 0; i < 6; i++) b.box(0, H - .07, -.75 - i * 1.5, W, .14, .13, { c: '#5d3f29', l: 2, r: .6, nf: 1 }); for (const x of [-2.5, 0, 2.5]) b.box(x, H - .035, -D / 2, .1, .07, D, { c: '#6b4a31', l: 2, r: .6, nf: 1 });
  const lamp = (x, z, y = 2.24, s = 1) => { b.cyl(x, y + .28 * s, z, .006, H - y - .28 * s, dark, 5); b.box(x, y + .26 * s, z, .36 * s, .025, .36 * s, { c: '#3a2618', l: 2 }); b.box(x, y + .13 * s, z, .29 * s, .23 * s, .29 * s, { c: '#ffe6b8', e: 2.1 }); for (const i of [-1, 1]) for (const j of [-1, 1]) b.box(x + i * .155 * s, y + .13 * s, z + j * .155 * s, .022, .26 * s, .022, { c: '#3a2618', l: 2 }); b.box(x, y, z, .34 * s, .02, .34 * s, { c: '#3a2618', l: 2 }); for (const q of [-1, 1]) { b.box(x + q * .05, y + .13 * s, z + .15 * s, .008, .23 * s, .008, { c: '#3a2618' }); b.box(x + q * .05, y + .13 * s, z - .15 * s, .008, .23 * s, .008, { c: '#3a2618' }); } };
  lamp(-2.5, -1.75); lamp(-2.5, -3.4); lamp(-2.5, -5.05); lamp(2.35, -3.75); lamp(2.35, -5.2); lamp(-2.93, -7.32, 2.14, .85); lamp(-1.72, -7.32, 2.14, .85);
  b.light(-2.3, 2.1, -2.5, 1.3); b.light(-2.3, 2.1, -5, 1.1); b.light(2.35, 2.1, -4.4, 1.35); b.light(-2.3, 2.1, -7.4, 1.05); b.light(1.5, 2.45, -7.6, 1.6); b.light(1.2, 2.4, -1.2, 1.15);
  for (const [x, z] of [[.2, -1.2], [.2, -3.2], [.2, -5.2]]) { b.lathe(x, H - .06, z, [[.075, 0], [.085, .05]], { c: '#d9d2c2' }, 14); b.lathe(x, H - .062, z, [[.001, 0], [.066, .003]], { c: '#fff0d0', e: 4 }, 14); }

  /* 식탁과 의자 (음식은 따로 놓임) */
  for (const [x, z, low] of TABLES) {
    if (!low) {
      table(x, z, 0, { w: 1.12, d: .72, c: oak, bare: 1 }); for (const j of [-1, 1]) for (const i of [-.28, .28]) chair(x + i, z + j * .6, j > 0 ? Math.PI : 0, '#7a4e2e', { seat: i * j > 0 ? '#6d2f26' : '#6d2f26' });
      caddy(x + (x < 0 ? -.49 : .49), .74, z, .8);
    } else {
      const h = ROOM.DECK.h; b.box(x, h + .32, z, .92, .035, .66, { c: '#8a5530', l: 13, r: .3 }); b.box(x, h + .285, z, .84, .04, .58, { c: deep, l: 2 }); for (const i of [-1, 1]) for (const j of [-1, 1]) b.box(x + i * .4, h + .15, z + j * .27, .055, .3, .055, { c: deep, l: 2 });
      for (const j of [-1, 1]) { b.box(x, h + .03, z + j * .56, .5, .06, .46, { c: j > 0 ? '#8f2f3a' : '#2f4a6b', l: 10, r: .85 }); b.box(x, h + .062, z + j * .56, .34, .006, .3, { c: j > 0 ? '#b8515a' : '#4c6c92', l: 10, r: .85 }); } caddy(x + .33, h + .337, z, .8);
    }
  }
  function caddy(x, y, z, s = 1) {   // 수저통 · 휴지 · 소금 · 후추 · 양념장 단지
    b.box(x, y + .05 * s, z - .1, .1 * s, .1 * s, .14 * s, { c: '#5c3a22', l: 2 }); for (let i = 0; i < 7; i++) b.box(x - .03 * s + (i % 3) * .03 * s, y + .115 * s, z - .14 + i * .012, .007, .06, .01, steel);
    b.lathe(x, y, z + .02, [[.026, 0], [.03, .03], [.027, .055]], { c: '#f3efe2', r: .3, top: 1 }, 12); b.lathe(x, y, z + .09, [[.018, 0], [.018, .06], [.014, .075], [0, .078]], { c: '#2c2622', r: .3 }, 10); b.lathe(x, y, z + .155, [[.03, 0], [.04, .025], [.034, .05]], { c: '#4a2a1c', r: .25 }, 12); b.disc(x, y + .047, z + .155, .032, 0, { c: '#a8281a', r: .4 }, 12);
    b.box(x + (x < 0 ? .1 : -.1) * s, y + .035, z - .1, .1 * s, .07, .11 * s, { c: '#e9ddc4', l: 2 }); b.box(x + (x < 0 ? .1 : -.1) * s, y + .085, z - .1, .05, .04, .012, { c: '#ffffff', r: .95 });
  }

  /* 좌식 마루: 디딤돌 · 벗어 둔 신발 · 병풍 */
  { const A = ROOM.DECK, w = A.x2 - X0, cx = (A.x2 + X0) / 2, d = D + A.z1, cz = -D + d / 2; b.box(cx, A.h / 2, cz, w, A.h, d, { c: '#a9743f', l: 1, r: .3, nf: 1 }); b.box(cx, A.h - .02, A.z1 + .015, w, .06, .05, { c: deep, l: 2 }); b.box(cx, .05, A.z1 + .14, 1.3, .1, .26, { c: '#8d8a84', l: 11, r: .8 });
    for (const [x, c, q] of [[-2.35, '#2c2622', .1], [-1.95, '#7a2f35', -.15]]) for (const i of [-1, 1]) b.at(x + i * .05, .1, A.z1 + .15, q, () => { b.ball(0, .03, 0, .037, .032, .09, { c, r: .4 }, 10); b.ball(0, .052, -.03, .026, .014, .04, { c: '#d8c6a4' }, 8); });
    const n = 6, sw = (w - .3) / n; for (let i = 0; i < n; i++) b.at(X0 + .15 + sw * (i + .5), A.h, -D + .13, i % 2 ? .2 : -.2, () => b.board(0, .72, 0, sw * .98, 1.36, (c, Wd, Hd) => { const G = c.createLinearGradient(0, 0, 0, Hd); G.addColorStop(0, '#f4ead2'); G.addColorStop(1, '#e2d1ac'); c.fillStyle = G; c.fillRect(0, 0, Wd, Hd); c.strokeStyle = '#5a3a24'; c.lineWidth = 5; c.strokeRect(2, 2, Wd - 4, Hd - 4);
      c.fillStyle = ['#6f8577', '#879a86', '#5f776c'][i % 3]; c.globalAlpha = .55; c.beginPath(); c.moveTo(0, Hd * .55); for (let x = 0; x <= Wd; x += 6) c.lineTo(x, Hd * (.42 + .1 * Math.sin((x + i * Wd) * .035) + .04 * Math.sin((x + i * Wd) * .11))); c.lineTo(Wd, Hd * .8); c.lineTo(0, Hd * .8); c.fill(); c.globalAlpha = 1;
      c.strokeStyle = '#4b3324'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(Wd * .2, Hd); c.quadraticCurveTo(Wd * .3, Hd * .7, Wd * .62, Hd * .52); c.stroke(); for (let j = 0; j < 12; j++) { c.fillStyle = i % 2 ? '#c4505c' : '#4f6f45'; c.beginPath(); c.arc(Wd * (.25 + R() * .5), Hd * (.48 + R() * .3), 3 + R() * 3, 0, 7); c.fill(); } }, { frame: '#3b2517', r: .8 })); }

  /* 열린 주방: 가마솥 두 개 · 화구의 뚝배기 · 후드 · 그릇 선반 · 싱크대 */
  { const x0 = -.92, w = X1 - x0, cx = (x0 + X1) / 2, bz = -D + .02;
    b.box(cx, .012, -7.55, w, .012, 2.5, { c: '#8f9291', l: 12, r: .35, nf: 1 });
    b.box(x0 - .04, .95, -7.55, .08, 1.9, 2.5, { c: '#6b4730', l: 15, r: .6 }); b.box(x0 - .04, 1.93, -7.55, .12, .05, 2.54, { c: deep, l: 2 });
    b.box(.32, .37, bz + .55, 2.05, .74, 1.02, { c: '#a45f43', l: 6, r: .85 }); b.box(.32, .76, bz + .55, 2.1, .05, 1.06, { c: '#6f6a64', l: 11, r: .6 });
    for (const x of [-.2, .84]) { b.lathe(x, .74, bz + .56, [[.3, 0], [.44, .1], [.47, .2], [.5, .21], [.5, .235], [.45, .235], [.44, .2]], { c: '#1d1c1c', r: .38, m: .35 }, 30); b.disc(x, .945, bz + .56, .445, 0, { c: x < 0 ? '#efe7d2' : '#d8bd84', r: .16 }, 30); for (let i = 0; i < 7; i++) b.ball(x + Math.sin(i * 2.4) * .28 * R(), .945, bz + .56 + Math.cos(i * 2.4) * .3 * R(), .07 + R() * .05, .018, .05, { c: i % 3 ? '#a9785a' : '#ead9bd', r: .5 }, 8);
      b.box(x, .3, bz + 1.065, .36, .3, .02, { c: '#1a1512' }); b.box(x, .25, bz + 1.078, .28, .16, .006, { c: '#ff8a32', e: 2.6 }); b.at(x + .36, .98, bz + .4, .5, () => { b.box(0, 0, 0, .012, .012, .5, { c: '#c8a26a', l: 2 }); }); }
    b.lathe(-.2, 1.02, bz + .3, [[.34, 0], [.3, .05], [.05, .1], [.05, .14], [0, .14]], { c: '#7a5534', l: 2, r: .6 }, 24);
    b.box(2.5, .43, bz + .42, 2.2, .86, .78, steel); b.box(2.5, .875, bz + .42, 2.24, .03, .82, steel); for (let i = 0; i < 4; i++) { const x = 1.72 + i * .4; b.lathe(x, .89, bz + .5, [[.13, 0], [.12, .03]], { ...black, m: .4 }, 14); for (let j = 0; j < 6; j++) b.box(x + Math.sin(j * 1.047) * .06, .905, bz + .5 + Math.cos(j * 1.047) * .06, .02, .022, .02, { c: '#4aa8ff', e: 2.2 }); if (i < 3) { b.lathe(x, .925, bz + .5, [[.075, 0], [.112, .035], [.118, .085], [.108, .085]], { c: '#2a211c', r: .35 }, 18); b.disc(x, .997, bz + .5, .108, 0, { c: ['#efe7d2', '#cfa75f', '#efe0b8'][i], r: .15 }, 18); } }
    b.box(3.32, .93, bz + .42, .5, .1, .5, { c: '#5b6265', m: .7, r: .3 }); b.at(3.32, .95, bz + .16, 0, () => { b.cyl(0, 0, 0, .014, .3, steel, 8); b.box(0, .3, .09, .02, .02, .2, steel); });
    b.box(.9, 2.32, bz + .55, 3.3, .32, 1.08, { ...steel, c: '#b7bdc0' }); b.box(.9, 2.15, bz + .55, 3.1, .012, .86, { c: '#fff0d4', e: 1.5 }); b.box(.9, 2.7, bz + .4, .5, .48, .5, steel);
    for (const y of [1.42, 1.78]) { b.box(2.9, y, bz + .14, 1.3, .025, .26, { c: '#a9774a', l: 2 }); for (let i = 0; i < 7; i++) { const x = 2.36 + i * .18; if (y > 1.6) for (let j = 0; j < 3; j++) b.lathe(x, y + .013 + j * .028, bz + .14, [[.035, 0], [.07, .035], [.075, .05]], { c: i % 2 ? '#c99a3a' : '#f2eee2', r: .25, m: i % 2 ? .75 : 0 }, 12); else for (let j = 0; j < 2; j++) b.lathe(x, y + .013 + j * .05, bz + .14, [[.05, 0], [.078, .03], [.08, .06]], { c: '#2a211c', r: .4 }, 12); } }
    for (let i = 0; i < 6; i++) { const x = -.6 + i * .2; b.box(x, 1.72, bz + .05, .012, .24, .012, steel); i % 2 ? b.ball(x, 1.57, bz + .06, .06, .06, .03, steel, 10) : b.lathe(x, 1.52, bz + .06, [[.03, 0], [.065, .05], [.065, .06]], steel, 12); } b.box(-.1, 1.85, bz + .05, 1.3, .02, .02, steel);
    b.box(1.2, 1.5, bz + .03, .34, .46, .01, { c: '#fbf8ef' }); b.board(1.2, 1.5, bz + .04, .32, .44, (c, Wd, Hd) => { c.fillStyle = '#fbf8ef'; c.fillRect(0, 0, Wd, Hd); txt(c, '오늘의 솥', Wd / 2, 13, 11, '#8a2a1e', Wd * .9); ['사골 18시간', '양지 6시간', '김치 새로 담금', '밥 짓기 11시'].forEach((s, i) => txt(c, s, 6, 31 + i * 14, 8.5, '#3a322c', Wd * .88, 'left', 600)); });
    /* 앞쪽 배식대 */
    const pz = -6.2, px = (X1 - .25) / 2, pw = X1 + .25; b.box(px, .5, pz, pw, 1, .12, { c: '#7a4f31', l: 15, r: .55 }); b.box(px, 1.02, pz + .02, pw, .055, .46, { c: '#c89a66', l: 13, r: .3 }); b.box(px, .05, pz + .065, pw, .1, .02, dark);
    for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) b.lathe(2.5 + i * .19, 1.048 + j * .025, pz + .03, [[.035, 0], [.068, .032], [.072, .046]], { c: '#c99a3a', r: .24, m: .75 }, 12);
    b.box(.25, 1.1, pz, .3, .1, .2, { c: '#5c3a22', l: 2 }); for (let i = 0; i < 12; i++) b.box(.14 + i * .02, 1.17, pz, .008, .08, .012, steel);
    /* 배식대 위: 간판 보와 발 */
    b.box(px, 2.62, pz + .02, pw, .64, .1, { c: '#4a2f1e', l: 2, r: .6 }); b.board(px, 2.66, pz + .08, 3.3, .44, (c, Wd, Hd) => { c.fillStyle = '#4a2f1e'; c.fillRect(0, 0, Wd, Hd); c.fillStyle = '#6a452b'; for (let i = 0; i < 40; i++) c.fillRect(0, R() * Hd, Wd, 1); txt(c, '모리아 곰탕', Wd * .32, Hd * .53, Hd * .62, '#f7e6bf', Wd * .55, 'center', 900); txt(c, '새벽마다 솥을 겁니다', Wd * .8, Hd * .53, Hd * .25, '#e0bb7a', Wd * .36, 'center', 700); }, { e: .7 });
    for (let i = 0; i < 6; i++) { const x = .12 + i * .62; b.board(x, 2.11, pz + .05, .56, .38, (c, Wd, Hd) => { c.fillStyle = '#27395a'; c.fillRect(0, 0, Wd, Hd); c.fillStyle = 'rgba(255,255,255,.05)'; for (let q = 0; q < Wd; q += 4) c.fillRect(q, 0, 1, Hd); txt(c, ['곰', '탕', '설', '렁', '탕', '♨'][i], Wd / 2, Hd / 2, Hd * .62, '#f2ead6', Wd, 'center', 900); }, { r: .9 }); }
    b.box(px, 2.305, pz + .05, pw, .02, .02, { c: '#2c1c12' });
  }
  /* 반찬 셀프대 */
  b.at(-.62, 0, -6.0, 0, () => { b.box(0, .44, 0, .62, .88, .5, { c: '#7a4f31', l: 15 }); b.box(0, .9, 0, .66, .05, .54, steel); [['#b8351f', 59], ['#c8452a', 59], ['#6aa045', 0]].forEach(([c, f], i) => { const x = -.2 + i * .2; b.box(x, .945, .02, .17, .05, .4, { ...steel, top: f ? K(f) : undefined }); if (!f) for (let j = 0; j < 26; j++) b.lathe(x + (R() - .5) * .13, .968, .02 + (R() - .5) * .34, [[.011, 0], [.011, .012]], { c: pick(['#5f9a37', '#a4d06a', '#dbeec0']) }, 6); }); b.box(0, 1.24, -.2, .62, .015, .24, { c: '#dfeaec', r: .06 }); for (const s of [-1, 1]) b.box(s * .3, 1.08, -.22, .015, .32, .015, steel); b.board(0, 1.36, -.2, .5, .16, (c, Wd, Hd) => { c.fillStyle = '#2d5a48'; c.fillRect(0, 0, Wd, Hd); txt(c, '반찬은 마음껏', Wd / 2, Hd / 2, 17, '#fff', Wd * .92); }, { frame: '#2a1c12' }); });

  /* 계산대 · 음료 냉장고 */
  b.at(2.42, 0, -1.2, -Math.PI / 2, () => { b.box(0, .48, 0, 1.36, .96, .44, { c: '#7a4f31', l: 15, r: .55 }); b.box(0, .985, 0, 1.44, .05, .52, { c: '#c89a66', l: 13, r: .28 }); b.box(.3, 1.02, -.02, .22, .03, .2, dark); b.box(.3, 1.16, -.05, .34, .24, .025, black); b.box(.3, 1.16, -.066, .3, .2, .006, { c: '#a8d8ee', e: 1 }); b.box(.3, 1.16, -.035, .13, .05, .004, { c: '#e9eef0' }); b.box(0, 1.035, .1, .1, .05, .16, { c: '#30343a', r: .4 }); b.box(0, 1.062, .06, .07, .005, .05, { c: '#8fe0b0', e: 1.2 });
    b.lathe(-.38, 1.01, .06, [[.07, 0], [.085, .05], [.082, .055]], { c: '#e9f0f0', r: .08 }, 16); for (let i = 0; i < 26; i++) b.ball(-.38 + (R() - .5) * .11, 1.045 + R() * .02, .06 + (R() - .5) * .11, .013, .011, .013, { c: pick(['#ffffff', '#f7b7c2', '#bfe6d3']), r: .25 }, 6); b.board(-.38, 1.13, -.04, .26, .1, (c, Wd, Hd) => { c.fillStyle = '#fff8e8'; c.fillRect(0, 0, Wd, Hd); txt(c, '박하사탕 하나씩', Wd / 2, Hd / 2, 7.4, '#8a3a2a', Wd * .94); });
    b.board(0, .55, .226, .8, .3, (c, Wd, Hd) => { c.fillStyle = '#4a2f1e'; c.fillRect(0, 0, Wd, Hd); txt(c, '계 산 대', Wd / 2, Hd / 2, 30, '#f3dfb4', Wd * .9); }, { frame: '#2c1c12' }); });
  fridge(X1 - .02, -2.52, -Math.PI / 2, .68, 1.86, { label: '음료 · 식혜', c: '#7a2a22', set: [7, 7, 0, 1, 14, 12] });
  /* 벽: 큰 차림표 · 말씀 액자 · 창살 · 사진 · 텔레비전 */
  b.board(X0 + .035, 1.86, -3.4, 2.5, 1.12, (c, Wd, Hd) => { const G = c.createLinearGradient(0, 0, 0, Hd); G.addColorStop(0, '#50331f'); G.addColorStop(1, '#3f2717'); c.fillStyle = G; c.fillRect(0, 0, Wd, Hd); for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(${R() < .5 ? '20,8,0' : '255,220,170'},.07)`; c.fillRect(0, R() * Hd, Wd, 1 + R() * 2); }
    txt(c, '차  림  표', Wd / 2, 24, 27, '#f0c777', Wd, 'center', 900); c.fillStyle = '#c99a52'; c.fillRect(20, 44, Wd - 40, 1.6); Object.values(MENU).forEach((m, i) => { const y = 66 + i * 29; txt(c, m.n, 34, y, 22, '#fff3da', 140, 'left', 900); txt(c, m.d, 142, y + 1, 11.5, '#cfae82', 150, 'left', 600); txt(c, `${m.p}`, 326, y, 23, '#ffd37e', 60, 'right', 900); }); c.fillStyle = '#c99a5280'; c.fillRect(345, 56, 1.2, Hd - 70); Object.values(EXTRA).forEach((m, i) => { const y = 66 + i * 29; txt(c, m.n, 362, y, 15, '#f5e6cc', 96, 'left', 700); txt(c, `${m.p}`, Wd - 22, y, 17, '#ffd37e', 40, 'right', 900); }); txt(c, '값은 달란트 · 국물과 반찬은 더 드려요', Wd / 2, Hd - 10, 10, '#cfae82', Wd, 'center', 600); }, { e: .55, frame: '#24160d' }, Math.PI / 2);
  b.board(X0 + .035, 1.95, -1.5, .66, .84, (c, Wd, Hd) => { c.fillStyle = '#f7efdc'; c.fillRect(0, 0, Wd, Hd); c.strokeStyle = '#b8935a'; c.lineWidth = 2; c.strokeRect(9, 9, Wd - 18, Hd - 18); ['범사에', '감사하라'].forEach((s, i) => txt(c, s, Wd / 2, 58 + i * 34, 27, '#2f241c', Wd * .8, 'center', 900)); txt(c, '데살로니가전서 5:18', Wd / 2, Hd - 28, 9.5, '#7a6248', Wd * .8, 'center', 600); }, { frame: '#4a2f1e' }, Math.PI / 2);
  const lattice = (x, y, z, ry, w, h) => b.at(x, y, z, ry, () => { b.box(0, 0, 0, w, h, .012, { c: '#fff3d8', e: .75 }); for (let i = 0; i <= 6; i++) b.box(-w / 2 + i * w / 6, 0, .014, .018, h, .02, { c: '#4a2f1e', l: 2 }); for (const q of [-.5, -.34, -.18, .18, .34, .5]) b.box(0, q * h, .014, w, .016, .02, { c: '#4a2f1e', l: 2 }); for (const s of [-1, 1]) { b.box(s * w / 2, 0, .01, .05, h + .06, .04, { c: '#3a2416', l: 2 }); b.box(0, s * h / 2, .01, w + .08, .05, .04, { c: '#3a2416', l: 2 }); } });
  lattice(X0 + .025, 1.8, -5.35, Math.PI / 2, .78, 1.1); lattice(X0 + .025, 1.75, -7.3, Math.PI / 2, 1.3, 1.05); lattice(X1 - .025, 1.85, -5.35, -Math.PI / 2, .72, 1.05);
  poster(X1 - .03, 1.85, -4.32, -Math.PI / 2, '겨울엔 곰탕', '#7a2a20', '뼛속까지 뜨끈하게', .54, .76); tv(X1 - .05, 2.15, -3.35, -Math.PI / 2, (c, w, h) => { const G = c.createLinearGradient(0, 0, 0, h); G.addColorStop(0, '#2c4d7a'); G.addColorStop(1, '#6b91b8'); c.fillStyle = G; c.fillRect(0, 0, w, h); c.fillStyle = '#e9eef4'; for (let i = 0; i < 30; i++) c.fillRect(R() * w, R() * h * .75, 2, 2); c.fillStyle = '#1b2a44'; c.fillRect(0, h * .78, w, h * .22); txt(c, '오늘 저녁도 따뜻하게 드세요', w / 2, h * .89, 13, '#fff', w * .92); });
  clock(X1 - .03, 2.35, -1.2, -Math.PI / 2); extinguisher(X1 - .16, -.32); plant(X0 + .34, -.42, 1.2); cctv(1.6, -.5);
  /* 입구: 발매트 · 우산꽂이 · 기다리는 의자 */
  b.box(0, .012, -.62, 1.5, .024, .85, { c: '#5b2c24', l: 10, r: .95, nf: 1 }); b.lathe(1.25, 0, -.32, [[.1, 0], [.12, .42], [.11, .42]], { c: '#4b5358', r: .4, m: .4 }, 14); for (let i = 0; i < 3; i++) b.at(1.22 + i * .04, .05, -.33 + i * .02, i, () => { b.box(0, .35, 0, .035, .6, .035, { c: ['#7a2f35', '#2f4a6b', '#3b3f44'][i], l: 10 }); b.box(0, .7, 0, .014, .14, .014, { c: '#caa06a' }); });
  b.box(-1.75, .4, -.32, 1.1, .06, .34, { c: oak, l: 13 }); for (const s of [-1, 1]) b.box(-1.75 + s * .46, .19, -.32, .06, .38, .3, { c: deep, l: 2 });
  return { lamp: '#ffe2b4', amb: '#a68a68', wall: '#cdae84', power: 1.02 };
}
