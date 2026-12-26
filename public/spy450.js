// v450: 🧭 정탐꾼과 파수꾼 — 여호수아 2장 이야기로 만든 술래잡기 (규칙은 spy450-core.js · 생김새는 spy450-look.js)
// 함께 하기: race/r/spy450/<연 사람> 에 모집 글, race/r/<판>/<uid> 에 참가자. 한 사람(심판)이 판정해서 s 에 올리고, 나머지는 부탁(q)만 보내요.
//   심판이 나가면 남은 사람 가운데 한 명이 이어받고, 나간 사람 자리는 가상 캐릭터가 대신해요.
import * as THREE from 'three';
import * as K from './spy450-core.js?v=453';
import { createLook } from './spy450-look.js?v=453';

const { CFG, ZONE, CAMP, FORT, START, GEMS, PLACES } = K, KEEP = 'moriahSpy450', PI = Math.PI;
const NAMES = ['도윤', '하린', '은호', '지안', '준서', '소윤', '시우', '예린', '민재', '하율', '서준', '나은', '유찬', '채원', '로운', '다은'];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), pick = a => a[Math.random() * a.length | 0];
const mmss = t => `${Math.floor(Math.max(0, Math.ceil(t)) / 60)}:${String(Math.max(0, Math.ceil(t)) % 60).padStart(2, '0')}`;
const josa = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 ? a : b); };
// 이웃: 단서를 더 자세히 알려 주는 사람들
const FOLKS = [
  { n: '라합 아주머니', x: 66.5, z: 15.6, ry: PI, c: { cloth: '#a8434a', pants: '#7a2f38', dress: true, scarf: '#d8b06a', hair: '#3a231a', hairStyle: 'long', mouth: 'smile', shoes: '#5a3a26' }, hi: '제가 숨겨 드릴게요. 창문에 붉은 줄을 꼭 기억하세요.' },
  { n: '약사님', x: 101.5, z: 13.4, ry: 0, c: { cloth: '#f4f6f6', pants: '#59656e', hair: '#2c221d', hairStyle: 'part28', glasses: true, mouth: 'smile', shoes: '#33363a' }, hi: '아까 반짝이는 걸 본 것 같아요.' },
  { n: '운전학원 선생님', x: 53, z: 13.2, ry: 0, c: { cloth: '#e0a21c', pants: '#3d4650', hair: '#3b2a22', hairStyle: 'short', cap: '#2f5a8c', mouth: 'grin', shoes: '#2b2b2e' }, hi: '운전 중에 이상한 빛을 봤어요.' },
  { n: '고물상 아저씨', x: 16, z: 12.6, ry: 0, c: { cloth: '#6d7f55', pants: '#54473a', hair: '#8d8780', hairStyle: 'elder', mouth: 'smile', shoes: '#3b2f26' }, hi: '고물 줍다 보면 별걸 다 봐요.' },
  { n: '교회 집사님', x: -28.5, z: 11.5, ry: PI / 2, c: { cloth: '#5c7fb0', pants: '#39424f', hair: '#4b3227', hairStyle: 'bob', mouth: 'smile', apron: '#f1ead8', shoes: '#3b3b3e' }, hi: '기도하고 나오다가 봤어요.' }
];
const FLAX = [[34, 13], [71, 14.2], [-16, 15.6], [-43, 12.8], [52, 16], [87, 4]];

// 가상 캐릭터의 솜씨 (난이도는 여기서 조절)
const BOT = { spyRun: 6.5, spyCarry: 5.9, spyWalk: 5.2, know: 0.15, look: [3.5, 4], guardRun: 6.2, guardWalk: 3.8, sight: 14, low: 6, tired: 6, rest: 3.2, resc: [6000, 9000], brave: 12000, orbit: [13, 13], ease: { know: 0.21, sight: 12, tired: 5, rest: 4, resc: [4000, 7000] }, hard: { know: 0.18 } };   // ease: 사람이 정탐꾼 쪽에만 있을 때 · hard: 사람이 파수꾼 쪽에 있을 때

/* 단축키 문지기: 이 파일은 app.js 본문보다 먼저 실행되므로, 경기 중 누른 글쇠를 다른 기능보다 늘 먼저 받아요 */
const GATE = { key: null }; addEventListener('keydown', e => GATE.key?.(e), true);

export function createSpy450({ quiet = () => { }, app, scene, $, ui, net, WAL, INV, FEED, GAMES, RA, HS, HSS, PED, Remote, makeChibi, animChibi, makeBubble, CHIBI_BY_ID, CHIBI_SET, canvasTex, nightGlow, CSS2DObject, ask, esc, dayKey, IS_TOUCH, busy }) {
  const gy = (x, z, y) => { const b = app.world.groundAt(x, z, -1e4); return app.world.groundAt(x, z, y ?? b + 0.7); }, Lk = createLook({ canvasTex, nightGlow, gy });
  const myId = () => net.uid || 'me', tone = (f, d, v = 0.12, w = 'sine', at = 0) => { const a = RA.ac(); if (a) RA.tone(f, a.currentTime + at, d, w, v); };
  const G = {}, KEY = { hold: false };

  /* ══ 길찾기: 숨바꼭질의 길찾기를 쓰되, 동쪽 내리막까지 걸을 수 있게 구역 지도만 새로 그림 ══ */
  const NAV = Object.create(HSS);
  NAV.gy = (x, z, y) => NAV.inside(x, z) ? app.world.groundAt(x, z, 0.6) : gy(x, z);
  NAV.make = function () {
    const x0 = ZONE.x1, z0 = ZONE.z1, cs = 0.6, W = Math.ceil((ZONE.x2 - x0) / cs), H = Math.ceil((ZONE.z2 - z0) / cs), N = W * H, grid = new Uint8Array(N), h = new Float32Array(N), r = 0.38;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = x0 + (i + 0.5) * cs, z = z0 + (j + 0.5) * cs, k = j * W + i, y = this.inRamp(x, z) ? 99 : this.gy(x, z); h[k] = y; const base = this.inside(x, z) ? 0 : app.world.groundAt(x, z, -1e4); if (!isFinite(y) || y < -9 || y > 8 || Math.abs(y - base) > 1.2) grid[k] = 1; }
    for (const L of this.colLists()) for (const c of L) { if (c.walk) continue; const i0 = Math.max(0, Math.floor((c.x1 - r - x0) / cs)), i1 = Math.min(W - 1, Math.floor((c.x2 + r - x0) / cs)), j0 = Math.max(0, Math.floor((c.z1 - r - z0) / cs)), j1 = Math.min(H - 1, Math.floor((c.z2 + r - z0) / cs));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const k = j * W + i, x = x0 + (i + 0.5) * cs, z = z0 + (j + 0.5) * cs; if (grid[k] || c.y1 !== undefined && (h[k] + 1.35 < c.y1 || h[k] + 0.12 > c.y2)) continue; const dx = x - clamp(x, c.x1, c.x2), dz = z - clamp(z, c.z1, c.z2); if (dx * dx + dz * dz < r * r) grid[k] = 1; } }
    this._nav = { x0, z0, cs, W, H, grid, gy: h, thin: [], g: new Float32Array(N), par: new Int32Array(N), vis: new Uint32Array(N), st: 0 };
    // 진영에서 걸어서 갈 수 있는 칸만 남김 (담장 안에 갇힌 빈칸 제거)
    const s = this.nearFree(3, 15, false), c = this.cellOf(s.x, s.z), ok = new Uint8Array(N), q = [c[1] * W + c[0]]; ok[q[0]] = 1; while (q.length) { const k = q.pop(), i = k % W; for (const [d, t] of [[-1, i > 0], [1, i < W - 1], [-W, k >= W], [W, k < N - W]]) if (t && !ok[k + d] && !grid[k + d] && Math.abs(h[k + d] - h[k]) < 0.85) { ok[k + d] = 1; q.push(k + d); } } for (let k = 0; k < N; k++) if (!ok[k]) grid[k] = 1;
  };
  NAV.clearSeg = function (ax, az, bx, bz) { const N = this._nav, n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 0.22)); let py = null; for (let k = 0; k <= n; k++) { const c = this.cellOf(ax + (bx - ax) * k / n, az + (bz - az) * k / n), i = c[1] * N.W + c[0]; if (k && N.grid[i] || py !== null && Math.abs(N.gy[i] - py) > 0.6) return false; py = N.gy[i]; } return true; };
  const spotAt = (x, z) => NAV.nearFree(x, z, true) || NAV.nearFree(x, z, false) || { x, z };

  /* ══ 화면 ══ */
  function dom() {
    if ($('sp450')) return; const s = document.createElement('style'); s.textContent = `
body.spy450 #hud>*:not(#touch),body.spy450 #bUse,body.spy450 #recPl,body.spy450 #cr416I,body.spy450 #raceInv,body.spy450 #k446I,body.spy450 #hsBtn,body.spy450 #hsWatch,body.spy450 #hsLive,body.spy450 #hsHud,body.spy450 #hsAct,body.spy450 #rideBtn,body.spy450 #drvBtn,body.spy450 #csBtn,body.spy450 #evp356,body.spy450 #att,body.spy450 #nbNear,body.spy450 #clnBtn,body.spy450 #vitBar,body.spy450>button:not([id^=sp450]){display:none!important}body.spy450 .nbTag{pointer-events:none!important}
.sp450{font-family:"Noto Sans KR","Malgun Gothic",sans-serif;color:#fff;--card:rgba(24,20,14,.82);--gold:#ffd873}
#sp450{position:fixed;inset:0;z-index:27;pointer-events:none;display:none}#sp450.on{display:block}#sp450 button{pointer-events:auto;font-family:inherit;cursor:pointer}
#sp450 .top{position:absolute;left:50%;top:calc(12px + env(safe-area-inset-top));transform:translateX(-50%);display:flex;gap:10px;align-items:center;background:var(--card);border-radius:16px;padding:7px 14px;white-space:nowrap}
#sp450 .role{font-size:13px;font-weight:900;padding:5px 11px;border-radius:9px;background:#2f7a4c}#sp450.g .role{background:#24509c}#sp450 .tm{font-size:24px;font-weight:900;font-variant-numeric:tabular-nums;min-width:58px;text-align:center}#sp450 .tm.hot{color:#ff8a7a}
#sp450 .bp{display:grid;grid-template-columns:repeat(6,12px);gap:3px}#sp450 .bp i{width:12px;height:12px;border-radius:3px;background:rgba(255,255,255,.16);box-shadow:inset 0 0 0 1px rgba(255,216,115,.4)}#sp450 .bp i.y{background:var(--c);box-shadow:0 0 7px var(--c),inset 0 0 0 1px #fff}#sp450 .bp i.c{background:var(--c);opacity:.45}
#sp450 .ct{font-size:12px;font-weight:700;line-height:1.35;color:#e8decb}#sp450 .ct b{color:#fff;font-size:14px}
#sp450 .clue{position:absolute;left:max(12px,env(safe-area-inset-left));top:calc(74px + env(safe-area-inset-top));width:min(276px,34vw);pointer-events:auto}#sp450 .clue .h{display:flex;width:100%;border:0;background:var(--card);color:var(--gold);border-radius:12px;padding:9px 12px;font-size:13px;font-weight:900;justify-content:space-between;text-align:left}#sp450 .clue .h em{font-style:normal;color:#cfc3a8;font-weight:700}
#sp450 .clue .n{margin-top:6px;background:#f6e9c8;color:#3c2c17;border-radius:10px;padding:9px 11px;font-size:13px;line-height:1.5;font-weight:600;word-break:keep-all;box-shadow:0 3px 10px rgba(0,0,0,.28);border-left:5px solid var(--c)}#sp450 .clue .n b{display:block;font-size:11.5px;color:#8a6a35}#sp450 .clue .n u{display:block;text-decoration:none;margin-top:5px;padding-top:5px;border-top:1px dashed #c9ae78;color:#a02828;font-weight:800}#sp450 .clue.shut .n{display:none}#sp450.g .clue{display:none}
#sp450 .det{position:absolute;left:50%;bottom:calc(92px + env(safe-area-inset-bottom));transform:translateX(-50%);background:var(--card);border-radius:14px;padding:8px 14px;text-align:center;font-size:12px;font-weight:800;display:none}#sp450 .det.on{display:block}#sp450 .det span{display:flex;gap:4px;margin-top:5px;justify-content:center}#sp450 .det i{width:26px;height:9px;border-radius:5px;background:rgba(255,255,255,.17)}#sp450 .det i.y{background:hsl(calc(200 - var(--k)*38) 90% 60%);box-shadow:0 0 8px hsl(calc(200 - var(--k)*38) 90% 60%)}
#sp450 .act{position:absolute;left:50%;bottom:calc(24px + env(safe-area-inset-bottom));transform:translateX(-50%);display:flex;gap:8px;align-items:center}#sp450 .act button,#sp450 .out{border:0;border-radius:14px;background:var(--card);color:#fff;font-size:14px;font-weight:800;padding:0 15px;min-height:48px;white-space:nowrap}#sp450 .act button.on{background:#6b7f3a}#sp450.g .act button.on{background:#2c5fb8}#sp450 .act .m{background:linear-gradient(#ffd34d,#f0a51e);color:#3a2503;font-size:16px;font-weight:900;padding:0 22px;position:relative;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none}#sp450.g .act .m.c{background:linear-gradient(#ff7a5c,#d92f2f);color:#fff}#sp450 .act .m:before{content:"";position:absolute;inset:0;background:rgba(208,28,36,.75);transform-origin:left;transform:scaleX(var(--p,0))}#sp450 .act .m span{position:relative}
#sp450 kbd{font:700 11px inherit;font-family:inherit;background:rgba(255,255,255,.2);border-radius:5px;padding:2px 6px;margin-left:5px}#sp450 .m kbd{background:rgba(60,36,3,.16)}body.touch #sp450 kbd{display:none}
#sp450 .out{position:absolute;right:max(12px,env(safe-area-inset-right));top:calc(12px + env(safe-area-inset-top));font-size:13px;min-height:44px}
#sp450 .msg{position:absolute;left:50%;top:17%;transform:translateX(-50%);text-align:center;opacity:0;transition:opacity .25s;text-shadow:0 2px 12px rgba(0,0,0,.85);width:92vw}#sp450 .msg.on{opacity:1}#sp450 .msg b{display:block;font-size:30px;font-weight:900}#sp450 .msg span{font-size:16px;font-weight:700;word-break:keep-all}#sp450 .msg.bad b{color:#ff9d8a}#sp450 .msg.good b{color:#ffe07a}
#sp450 .cd{position:absolute;left:50%;top:calc(84px + env(safe-area-inset-top));transform:translateX(-50%);z-index:2;text-align:center;width:92vw;text-shadow:0 4px 20px rgba(0,0,0,.8)}#sp450 .cd b{display:block;font-size:66px;font-weight:900;line-height:1}#sp450 .cd span{display:inline-block;margin-top:10px;background:var(--card);padding:10px 18px;border-radius:14px;font-size:15px;font-weight:700;line-height:1.65;word-break:keep-all;text-shadow:none}
#sp450 .vig{position:absolute;inset:0;opacity:0;transition:opacity .3s;background:radial-gradient(ellipse at center,transparent 48%,rgba(20,14,8,.86))}#sp450 .vig.on{opacity:1}
#sp450 .eye{position:absolute;left:50%;top:calc(76px + env(safe-area-inset-top));transform:translateX(-50%);background:var(--card);border-radius:12px;padding:8px 14px;font-size:14px;font-weight:800;display:none}#sp450 .eye.on{display:block}
body.spy450 .tag.spG{background:#24509c;color:#fff}body.spy450 .tag.spG:before{content:"🛡️ "}body.spy450 .tag.spS{background:#2f7a4c;color:#fff}body.spy450 .tag.spS:before{content:"🧭 "}.tag.spF{background:#7a4a22!important;color:#fff!important}
body.touch #sp450 .act{bottom:calc(158px + env(safe-area-inset-bottom));flex-wrap:wrap;justify-content:center;width:min(340px,58vw)}body.touch #sp450 .det{bottom:calc(270px + env(safe-area-inset-bottom))}body.touch #sp450 .act button{font-size:13px;min-height:44px;padding:0 12px}body.touch #sp450 .act .m{font-size:15px;min-height:50px;flex:1 0 100%}
body.touch.spy450 #hsRadar{bottom:calc(196px + env(safe-area-inset-bottom))}body.spy450 #toast{bottom:calc(150px + env(safe-area-inset-bottom))!important}body.touch.spy450 #toast{bottom:calc(326px + env(safe-area-inset-bottom))!important}
@media(max-width:620px){#sp450 .top{left:8px;transform:none;gap:7px;padding:6px 9px}#sp450 .role{font-size:11px;padding:4px 7px}#sp450 .tm{font-size:19px;min-width:44px}#sp450 .ct{font-size:11px}#sp450 .ct b{font-size:12px}#sp450 .bp{grid-template-columns:repeat(6,9px);gap:2px}#sp450 .bp i{width:9px;height:9px}#sp450 .out{padding:0 10px;font-size:12px}#sp450 .clue{width:56vw;top:calc(66px + env(safe-area-inset-top))}#sp450 .clue .n{font-size:12px;padding:7px 9px}#sp450 .msg{top:33%}#sp450 .msg b{font-size:23px}#sp450 .msg span{font-size:14px}body.touch #sp450 .act{width:88vw}#sp450 .cd{top:36%}}
@media(max-height:480px){#sp450 .clue{width:242px;top:calc(12px + env(safe-area-inset-top))}#sp450 .clue .h{padding:6px 11px}#sp450 .clue .n{font-size:11px;line-height:1.35;padding:4px 9px;margin-top:4px}#sp450 .clue .n b{font-size:10px}body.touch.spy450 #toast{bottom:calc(172px + env(safe-area-inset-bottom))!important}body.touch #sp450 .act{bottom:calc(14px + env(safe-area-inset-bottom));width:44vw}body.touch #sp450 .det{bottom:calc(122px + env(safe-area-inset-bottom))}body.touch.spy450 #hsRadar{bottom:auto;top:176px;right:112px}#sp450 .cd b{font-size:56px}#sp450 .cd span{font-size:13px;line-height:1.5}}
#sp450P,#sp450R{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:62;display:none;background:#fbf5e6;color:#33271a;border-radius:20px;padding:20px;box-shadow:0 18px 60px rgba(0,0,0,.5);overflow:auto;box-sizing:border-box;width:min(520px,94vw);max-height:90vh;font-size:14px;line-height:1.6;word-break:keep-all}#sp450P.on,#sp450R.on{display:block}
#sp450P h3,#sp450R h3{margin:0 0 4px;font-size:21px}#sp450P h4,#sp450R h4{margin:14px 0 6px;font-size:14px;color:#8a5a1e}#sp450P p,#sp450R p{margin:0 0 8px}#sp450P .two{display:grid;grid-template-columns:1fr 1fr;gap:8px}@media(max-width:480px){#sp450P .two{grid-template-columns:1fr}}#sp450P .two div{border-radius:12px;padding:10px 12px;font-size:13px;line-height:1.55}#sp450P .two b{display:block;font-size:15px}#sp450P .s{background:#dcefdc}#sp450P .g{background:#dbe6f8}
#sp450P .row,#sp450R .row{display:flex;gap:8px;margin-top:8px;flex-wrap:wrap}#sp450P button,#sp450R button{flex:1 1 130px;border:0;border-radius:12px;padding:12px 8px;min-height:46px;font:800 14px inherit;font-family:inherit;background:#e9ddc2;color:#33271a;cursor:pointer}#sp450P .ps,#sp450R .pri{background:#2f7a4c;color:#fff}#sp450P .pg{background:#24509c;color:#fff}#sp450P button:disabled{opacity:.5}#sp450P .rec{margin-top:12px;background:#f0e4c8;border-radius:12px;padding:10px 12px;font-size:13px}
#sp450R .win{border-radius:14px;padding:14px;text-align:center;color:#fff;background:linear-gradient(135deg,#2f7a4c,#1f5a48);margin-bottom:10px}#sp450R .win.g{background:linear-gradient(135deg,#2c5fb8,#1c3566)}#sp450R .win b{display:block;font-size:24px;font-weight:900;line-height:1.3}#sp450R table{width:100%;border-collapse:collapse;font-size:13px}#sp450R th{font-size:11.5px;color:#8a6a35;font-weight:700;text-align:center;padding:4px}#sp450R td{padding:6px 4px;border-top:1px solid #e6d8b8;text-align:center;font-variant-numeric:tabular-nums}#sp450R td:first-child,#sp450R th:first-child{text-align:left}#sp450R tr.me td{font-weight:900;background:#f7e7b8}#sp450R .pay{display:flex;justify-content:space-between;align-items:center;background:#f0e4c8;border-radius:12px;padding:10px 12px;margin-top:10px}#sp450R .pay b{font-size:20px;color:#a8620c;white-space:nowrap}
#sp450I{position:fixed;left:50%;top:calc(76px + env(safe-area-inset-top));transform:translateX(-50%);z-index:44;display:none;gap:12px;align-items:center;background:#fbf5e6;color:#33271a;border-radius:16px;padding:10px 12px 10px 16px;box-shadow:0 10px 30px rgba(0,0,0,.35);font-size:14px;font-weight:700;max-width:94vw;box-sizing:border-box}#sp450I.on{display:flex}#sp450I span{flex:1 1 auto;word-break:keep-all}#sp450I button{border:0;border-radius:11px;padding:11px 16px;min-height:44px;font:800 14px inherit;font-family:inherit;background:#2f7a4c;color:#fff;cursor:pointer;white-space:nowrap}#sp450I button.x{background:#e9ddc2;color:#33271a}@media(max-width:560px){#sp450I{width:94vw;flex-wrap:wrap;gap:8px}#sp450I span{flex-basis:100%}#sp450I button{flex:1}}`;
    document.head.appendChild(s); const mk = (id, h) => { const e = document.createElement('div'); e.id = id; e.className = 'sp450'; e.innerHTML = h; document.body.appendChild(e); return e; };
    const H = mk('sp450', `<div class="vig"></div><div class="top"><div class="role"></div><div class="tm"></div><div class="bp">${GEMS.map(g => `<i style="--c:${g[1]}" title="${g[0]}"></i>`).join('')}</div><div class="ct"></div></div><div class="clue"><button class="h"><span>단서 쪽지</span><em></em></button><div class="l"></div></div><div class="eye"></div><div class="det">보석 탐지기<span>${[0, 1, 2, 3, 4].map(k => `<i style="--k:${k}"></i>`).join('')}</span></div><div class="act"><button class="m"><span></span></button><button class="cr">웅크리기<kbd>C</kbd></button><button class="fl">손전등<kbd>F</kbd></button><button class="sg">신호<kbd>Q</kbd></button></div><div class="msg"><b></b><span></span></div><div class="cd"></div><button class="out">그만하기</button>`), q = c => H.querySelector(c);
    G.H = { H, role: q('.role'), tm: q('.tm'), bp: [...H.querySelectorAll('.bp i')], ct: q('.ct'), clue: q('.clue'), cl: q('.clue .l'), clN: q('.clue em'), eye: q('.eye'), det: q('.det'), detI: [...H.querySelectorAll('.det i')], m: q('.act .m'), mT: q('.act .m span'), cr: q('.cr'), fl: q('.fl'), sg: q('.sg'), msg: q('.msg'), cd: q('.cd'), vig: q('.vig') };
    q('.clue .h').onclick = () => G.H.clue.classList.toggle('shut'); q('.out').onclick = () => SPY.quit(); G.H.cr.onclick = () => SPY.crouch(); G.H.fl.onclick = () => HS.toggleFlash(); G.H.sg.onclick = () => SPY.signal();
    G.H.m.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); KEY.hold = true; SPY.act(); }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) G.H.m.addEventListener(n, () => { KEY.hold = false; });
    mk('sp450P', '').onclick = e => { const a = e.target.closest('button')?.dataset.a; if (!a) return; SPY.closeP(); if (a === 's' || a === 'g') SPY.solo(a); else if (a === 'o') SPY.open(40); else if (a === 'join') SPY.join(); };
    mk('sp450R', '').onclick = e => { const a = e.target.closest('button')?.dataset.a; if (!a) return; const net0 = SPY.mode === 'net', r = SPY.mine?.r; SPY.end(); if (a === 'again') { if (net0) SPY.lobby() ? SPY.join() : SPY.open(30); else SPY.solo(r === 's' ? 'g' : 's'); } };
    const I = mk('sp450I', '<span></span><button>참가하기</button><button class="x">닫기</button>'), B = I.querySelectorAll('button'); B[0].onclick = () => SPY.join(); B[1].onclick = () => { SPY.hidInv = SPY.lob?.id; };
  }
  const msg = (a, b = '', c = '', d = 3) => { const M = G.H.msg; M.className = 'msg on ' + c; M.children[0].textContent = a; M.children[1].textContent = b; clearTimeout(G.mt); G.mt = setTimeout(() => M.classList.remove('on'), d * 1000); };
  const set = (e, t) => { if (e.textContent !== t) e.textContent = t; }, html = (e, t) => { if (e._h !== t) { e._h = t; e.innerHTML = t; } };

  /* ══ 글쇠: 게임 중에는 다른 기능의 단축키가 눌리지 않게 먼저 받음 (걷기 · 점프 · 달리기 · 채팅 · 지도는 그대로) ══ */
  const typing = e => /INPUT|TEXTAREA|SELECT/.test(e.target.tagName || ''), PASS = /^(Key[WASDM]|Arrow|Space|Shift|Enter|Tab|F\d|Minus|Equal)/;
  GATE.key = e => {
    if (!SPY.on) { if (e.code === 'Escape' && $('sp450P')?.classList.contains('on')) SPY.closeP(); return; } if (typing(e) || e.ctrlKey || e.metaKey || e.altKey || $('askD')?.classList.contains('show')) return;
    if (e.code === 'Escape') { if (app.menuOpen) return; e.stopImmediatePropagation(); if (!e.repeat) SPY.quit(); return; } if (PASS.test(e.code)) return; e.stopImmediatePropagation(); if (e.repeat || app.menuOpen) return;
    if (e.code === 'KeyE') { KEY.hold = true; SPY.act(); } else if (e.code === 'KeyC') SPY.crouch(); else if (e.code === 'KeyQ') SPY.signal(); else if (e.code === 'KeyF' && SPY.guard()) HS.toggleFlash(); else if (e.code === 'KeyR' && SPY.guard()) HS.radarScan();
  };
  addEventListener('keyup', e => { if (e.code === 'KeyE') KEY.hold = false; }, true); addEventListener('blur', () => { KEY.hold = false; });

  const SPY = {
    on: false, st: 'idle', mode: 'solo', S: null, J: new Map(), B: new Map(), lob: null, eye: null, rip: [], NAV, CFG, BOT, K,
    /* 지금 상태를 묻는 짧은 말들 */
    get mine() { return this.S?.P[myId()]; }, guard() { return this.on && this.mine?.r === 'g'; }, spy() { return this.on && this.mine?.r === 's'; }, live() { return this.on && this.S?.ph === 'run'; },
    clock() { return (this.base ?? (Date.now() + (net.skew || 0) - performance.now())) + performance.now(); },
    best() { try { return JSON.parse(localStorage.getItem(KEEP) || '{}'); } catch (_) { return {}; } },
    rm(id) { return this.B.get(id)?.rm || net.others.get(id); },
    chibi(id) { return id === myId() ? app.player.chibi : this.rm(id)?.chibi; },
    at(id) { if (id === myId()) return app.player.pos; const b = this.B.get(id); return b || net.others.get(id)?.d || null; },
    pose(id) { if (id === myId()) return HS.spot ? 'hide' : app.player.mode || 'idle'; const b = this.B.get(id); return b ? b.anim : (net.others.get(id)?.d?.anim || 'idle').split(/[~!@^]/)[0]; },

    /* ── 안내 창 ── */
    panel() { if (this.on) return; dom(); const L = this.lobby(), B = this.best(), on = net.joined; $('sp450P').innerHTML = `<h3>정탐꾼과 파수꾼</h3><p>여호수아 2장 이야기예요. 동네에 숨은 보석 ${CFG.GEMS}개 가운데 ${CFG.WIN}개를 ${CFG.TIME / 60}분 안에 진영으로 옮기면 정탐꾼이 이겨요.</p>
<div class="two"><div class="s"><b>정탐꾼</b>단서 쪽지를 읽고 보석을 찾아 진영으로 가져와요. 한 번에 하나만 들 수 있어요. 잡힌 친구는 여리고 성 앞에서 붉은 줄을 ${CFG.RESCUE}초 동안 내리면 풀려나요.</div><div class="g"><b>파수꾼</b>경찰 복장으로 동네를 지켜요. 정탐꾼을 잡으면 성에 갇히고 보석은 그 자리에 떨어져요. 모두 가두거나 시간이 끝나면 이겨요.</div></div>
<p style="margin-top:10px;font-size:13px;color:#6b5636">${IS_TOUCH ? '화면 단추로 보석 집기, 숨기, 잡기를 해요. 붉은 줄은 단추를 꾹 눌러요.' : 'E 집기 · 숨기 · 잡기 (붉은 줄은 꾹) · C 웅크리기 · Q 친구에게 신호 · Shift 달리기'}</p>
<h4>함께 하기</h4><div class="row">${L ? `<button class="ps" data-a="join">${esc(L.n)}님의 게임 참가하기</button>` : on ? '<button class="ps" data-a="o">게임 열고 모두 초대하기</button>' : '<button disabled>온라인에 연결되면 열 수 있어요</button>'}</div>
<h4>혼자 하기 (가상 캐릭터 ${CFG.SEATS - 1}명과)</h4><div class="row"><button class="ps" data-a="s">정탐꾼으로 시작</button><button class="pg" data-a="g">파수꾼으로 시작</button></div>
<div class="rec">내 기록 <b>${B.w || 0}승 / ${B.g || 0}판</b> · 보석 ${B.d || 0}개 · 구출 ${B.o || 0}명 · 잡음 ${B.k || 0}명<br><span id="sp450top">${on ? '전체 순위를 불러오는 중이에요' : '온라인에 연결되면 전체 순위가 보여요'}</span></div><div class="row"><button data-a="x">닫기</button></div>`;
      $('sp450P').classList.add('on'); app.menuOpen = true; app.input.keys.clear(); if (on) this.top().then(t => { const e = $('sp450top'); if (e) e.innerHTML = t; }); },
    closeP() { $('sp450P')?.classList.remove('on'); app.menuOpen = false; },
    async top() { try { const s = await net.D.get(net.D.ref(net.db, 'race/r/spybest450')), T = Object.entries(s.val() || {}).filter(([, o]) => o && o.w > 0).sort((a, b) => b[1].w - a[1].w || b[1].p - a[1].p).slice(0, 5); return T.length ? T.map(([id, o], i) => `${i + 1}위 ${esc(String(o.n || '').slice(0, 12))} ${o.w | 0}승${id === net.uid ? ' (나)' : ''}`).join('<br>') : '아직 전체 순위가 비어 있어요. 첫 승리를 남겨 보세요!'; } catch (_) { return '전체 순위를 불러오지 못했어요'; } },

    /* ── 시작 ── */
    async warp() { const why = busy(); if (why) { ui.toast(why); return false; } if (app.state !== 'play') return false; dom(); if (app.player.seat) app.player.standUp(); this.warping = true; try { const ok = await GAMES.warpOut(3.5, 15.6, PI); if (!ok) ui.toast('지금은 이동할 수 없어요. 잠시 뒤 다시 해 주세요'); return ok; } catch (_) { return false; } finally { this.warping = false; } },
    async solo(role) { if (this.on || this.warping || !await this.warp()) return; this.closeP(); this.enterGame('solo'); const now = this.clock(), seed = (Math.random() * 1e9) | 0; this.J.set(myId(), { n: this.name(), c: this.char(), g: 0 }); this.found('solo450', seed, now + 600, role); },
    name() { return String(net.name || $('meName')?.textContent || '나').slice(0, 14); },
    char() { return net.char || (() => { try { return JSON.parse(localStorage.getItem('moriahProfile') || '{}').char; } catch (_) { } })() || CHIBI_SET[0][0]; },
    /* 게임 화면으로 들어감: 구역을 꾸미고 숨바꼭질 도구를 잠시 빌려 옴 */
    enterGame(mode) {
      quiet();
      this.mode = mode; this.on = true; this.st = 'wait'; this.S = null; this.J.clear(); this.last = 0; this.rip = []; this.eye = null; this.sent = 0; this.mySeq = Math.floor(Math.random() * 1000) * 1000; this.myQ = []; this.paid = false; this.bBase = this.base; this.base = Date.now() + (net.skew || 0) - performance.now(); this.boss0 = null; this.seen = new Map(); this.askAt = -1e9; this.stat = { near: 99 }; this.dirty = 0; this.hidAt = 0;
      this.box0 = HS.BOX; HS.BOX = { x1: ZONE.x1, x2: ZONE.x2, z1: ZONE.z1, z2: ZONE.z2 }; HS.cr = false; HS.spot = null; HS.flOn = true; HS.radCd = 0; HS.build(); this.build(); document.body.classList.add('spy450'); G.H.H.classList.add('on'); $('sp450R').classList.remove('on'); G.H.msg.classList.remove('on'); clearInterval(this.iv); this.iv = setInterval(() => this.watchdog(), 500); this.hud(true);
    },
    build() {
      const g = G.g = new THREE.Group(); g.name = 'spy450'; scene.add(g); G.fort = Lk.fort(); G.camp = Lk.camp(); g.add(G.fort.g, G.camp.g); app.ext.colliders.push(...G.fort.col); G.gem = GEMS.map((_, i) => { const o = Lk.gem(i); o.g.visible = false; g.add(o.g); return o; });
      G.sp = []; for (const [x, z] of FLAX) { if (app.ext.colliders.some(c => !c.walk && x > c.x1 - 0.5 && x < c.x2 + 0.5 && z > c.z1 - 0.5 && z < c.z2 + 0.5)) continue; const f = Lk.flax(x, z); g.add(f.g); const c = { x1: x - 0.45, x2: x + 0.45, z1: z - 0.45, z2: z + 0.45, hs: 1, sp450: 1 }; app.ext.colliders.push(c); const s = { n: '삼대 더미', k: 'flax', x, z, y: f.y, o: f.g, sp450: 1 }; HS.S.push(s); G.sp.push(s); }
      this.traffic(true); NAV.make();
      G.folk = FOLKS.map(f => { const q = spotAt(f.x, f.z), m = makeChibi(f.c); m.position.set(q.x, NAV.gy(q.x, q.z), q.z); m.rotation.y = f.ry; g.add(m); const e = document.createElement('div'); e.className = 'tag spF'; e.textContent = f.n; const t = new CSS2DObject(e); t.position.y = 2.08; m.add(t); return { ...f, x: q.x, z: q.z, m, t, bub: makeBubble(m, 2.3) }; });
    },
    unbuild() { const g = G.g; if (!g) return; for (const f of G.folk) { f.t.element.remove(); f.bub.el.remove(); f.t.removeFromParent(); f.m.removeFromParent(); } Lk.free(g); app.ext.colliders.splice(0, app.ext.colliders.length, ...app.ext.colliders.filter(c => !c.sp450)); HS.S = (HS.S || []).filter(s => !s.sp450); this.traffic(false); G.g = null; },
    /* 차 없는 거리: 내 화면에서만 작은 길의 차를 치움 */
    traffic(on) { if (on) { this.hid = []; app.ext.group.traverse(o => { if (!o.userData?.veh || !o.visible) return; const p = o.getWorldPosition(new THREE.Vector3()); if (p.x > ZONE.x1 - 8 && p.x < ZONE.x2 + 8 && p.z > 16.9 && p.z < 24.8) { o.visible = false; this.hid.push(o); } }); } else { for (const o of this.hid || []) o.visible = true; this.hid = null; } },
    noCars() { for (const c of app.ext.cars || []) { const p = c.car?.position; if (p && !c.belt && c.car.visible && p.x > ZONE.x1 - 8 && p.x < ZONE.x2 + 8 && p.z > 16.9 && p.z < 24.8) { c.car.visible = false; this.hid.push(c.car); } } },

    /* 판을 여는 사람이 역할과 보석 자리를 정함 */
    found(id, seed, t0, want) {
      const ppl = [...this.J].sort((a, b) => a[0] < b[0] ? -1 : 1).slice(0, 24).map(([k, o]) => ({ id: k, n: o.n, c: o.c, g: o.g || 0 })), R = K.rand(seed + 3), nm = K.shuffle(NAMES, R), ch = K.shuffle(CHIBI_SET.map(c => c[0]), R), bots = nm.slice(0, CFG.SEATS).map((n, i) => ({ id: 'np' + i, n, c: ch[i % ch.length], bot: 1 }));
      const reach = p => { const q = NAV.nearFree(p.x, p.z, true); return q && dist(q, p) < 2.2; }, S = K.makeGame(id, seed, Math.round(t0), K.makeRoster(ppl, bots, seed, want), K.pickPlaces(seed, reach)); for (const g of S.G) { const q = NAV.nearFree(g.x, g.z, true); if (q) { g.x = Math.round(q.x * 10) / 10; g.z = Math.round(q.z * 10) / 10; } }
      this.take(S); this.dirty = 1;
    },
    /* 새 판 정보를 받아들임 */
    take(S) { const first = !this.S; this.S = S; if (first) this.begin(); this.sync(); for (const e of S.ev) if (e.i > this.last) { this.last = e.i; if (!first || this.clock() - e.t < 4000) try { this.event(e); } catch (x) { console.warn('[Moriah] spy450', x); } } if (S.ph === 'end' && this.st !== 'end') this.over(); },
    begin() {
      const S = this.S, me = this.mine; if (!me) { ui.toast('자리가 가득 찼어요. 다음 판에 함께해요'); this.end(); return; } this.st = 'run'; const L = K.side(S, me.r), i = L.indexOf(myId()), a = i * 2.4, pl = app.player, [x, z] = START[me.r], q = spotAt(x + Math.cos(a) * (me.r === 's' ? 2 : 1.4), z + (me.r === 's' ? Math.sin(a) * 1.2 : 0)); pl.pos.set(q.x, NAV.gy(q.x, q.z) + 0.02, q.z); pl.vel.set(0, 0, 0); pl.root.rotation.y = me.r === 's' ? PI : -PI / 2; app.camCtl.yaw = me.r === 's' ? 0.35 : PI / 2; app.camCtl.pitch = 0.3; app.camCtl.want = app.camCtl.dist = 6; app.input.keys.clear();
      const B = this.best(); if (me.r === 'g') { B.gd = (B.gd || 0) + 1; try { localStorage.setItem(KEEP, JSON.stringify(B)); } catch (_) { } } if (this.mode === 'net') this.lateJ = performance.now();
    },
    /* 가상 캐릭터 몸을 명단에 맞춤 */
    sync() {
      const S = this.S, ids = Object.keys(S.P); for (const id of ids) { const p = S.P[id]; if (!p.bot || this.B.has(id) || id === myId()) continue; const o = net.others.get(id), L = K.side(S, p.r), a = L.indexOf(id) * 2.4 + 1, [x, z] = START[p.r], q = o ? { x: o.d.x, z: o.d.z } : spotAt(x + Math.cos(a) * (p.r === 's' ? 2.6 : 1.8), z + Math.sin(a) * (p.r === 's' ? 2 : 0.6)), y = NAV.gy(q.x, q.z); this.B.set(id, { id, x: q.x, y, z: q.z, ry: 0, anim: 'idle', path: [], w: 0, sn: Math.random() * 0.3, been: [], rm: new Remote('bot450_' + id, { name: p.n, char: p.c, floor: 1, x: q.x, y, z: q.z, ry: 0, anim: 'idle' }) }); }
      for (const [id, b] of this.B) if (!S.P[id]?.bot) { b.rm.dispose(); this.B.delete(id); }
    },

    /* ══ 함께 하기 ══ */
    lobby() { const v = this.lob; return v && v.go > this.clock() + 1500 ? v : null; },
    watch() { if (this.watching || !net.joined || !net.D?.onValue) return; this.watching = true; net.D.onValue(net.D.ref(net.db, 'race/r/spy450'), s => { const now = Date.now() + (net.skew || 0); let b = null; for (const [id, o] of Object.entries(s.val() || {})) if (o && typeof o.id === 'string' && /^spy450_[\w-]+$/.test(o.id) && isFinite(o.go) && isFinite(o.seed) && o.go > now && o.go < now + 90000 && (!b || o.go < b.go)) b = { host: id, id: o.id, go: +o.go, seed: o.seed | 0, n: String(o.n || '누군가').slice(0, 12) }; this.lob = b; }, () => { this.watching = false; }); },
    async open(sec) { if (!net.joined || !net.conn) return ui.toast('온라인에 연결되면 게임을 열 수 있어요'); if (this.lobby()) return this.join(); const why = busy(); if (why) return ui.toast(why); const D = net.D, go = Math.round(Date.now() + (net.skew || 0) + sec * 1000), id = `spy450_${net.uid.replace(/[^\w-]/g, '').slice(0, 12)}_${go.toString(36)}`, v = { n: String(net.name || '').slice(0, 12), go, seed: (Math.random() * 1e9) | 0, id }, ref = D.ref(net.db, 'race/r/spy450/' + net.uid);
      try { await D.set(ref, v); D.onDisconnect(ref).remove().catch(() => { }); } catch (_) { return ui.toast('게임을 열지 못했어요. 잠시 뒤 다시 해 주세요'); } this.host = id; ui.toast('게임을 열었어요. 접속한 모두에게 초대가 보여요'); await this.enter({ ...v, host: net.uid }); },
    async join() { const v = this.lobby(); if (!v) return ui.toast('이미 시작했어요. 다음 판을 기다려 주세요'); await this.enter(v); },
    async enter(v) {
      if (this.on || this.warping || !await this.warp()) return; this.closeP(); this.enterGame('net'); this.id = v.id; this.go = v.go; this.seed = v.seed; this.hostId = v.host; const D = net.D, base = D.ref(net.db, 'race/r/' + v.id), mine = this.ref = D.ref(net.db, `race/r/${v.id}/${net.uid}`), my = { n: this.name(), c: this.char(), g: this.best().gd || 0 }; this.J.set(net.uid, my);
      const up = s => { if (this.id !== v.id || s.key === net.uid) return; const d = s.val() || {}, o = this.J.get(s.key) || {}; Object.assign(o, { n: String(d.n || '여행자').slice(0, 14), c: String(d.c || ''), g: +d.g || 0, q: d.q }); if (d.b && d.b !== o.b) { o.b = d.b; o.bt = performance.now(); if (s.key === this.boss()) this.hear(d.b); } this.J.set(s.key, o); if (d.s && d.s !== o.s) { o.s = d.s; o.bt = performance.now(); try { const S = JSON.parse(d.s); if (S.id === v.id && S.P && Array.isArray(S.G) && (!this.S || S.v > this.S.v)) this.take(S); } catch (e) { console.warn('[Moriah] spy450 s', e); } } };
      this.off = [D.onChildAdded(base, up), D.onChildChanged(base, up), D.onChildRemoved(base, s => { if (this.id === v.id) this.J.delete(s.key); })];
      try { await D.set(mine, my); D.onDisconnect(mine).remove().catch(() => { }); this.setClock(v.id); } catch (_) { this.end(); ui.toast('참가하지 못했어요. 잠시 뒤 다시 해 주세요'); }
    },
    /* 서버 시각에 맞추기: 시작 전에 몇 번 재서 가장 빨리 다녀온 값을 씀 */
    async setClock(id) { const D = net.D, r = D.ref(net.db, 'race/r/spyclk450/' + net.uid); let best = 1e9; D.onDisconnect(r).remove().catch(() => { }); try { for (let i = 0; i < 5 && this.id === id && !this.S; i++) { const a = performance.now(); await D.set(r, D.serverTimestamp()); const b = performance.now(), v = (await D.get(r)).val(); if (this.id !== id || this.S) break; if (typeof v === 'number' && b - a < best) { best = b - a; this.base = v - (a + b) / 2; } await new Promise(k => setTimeout(k, i < 2 ? 250 : 1200)); } } catch (_) { } D.remove(r).catch(() => { }); },
    /* 심판: 방을 연 사람 → 없거나 6초 넘게 조용하면 이름표가 가장 앞선 사람 */
    boss() { if (this.mode !== 'net') return myId(); const t = performance.now(), ok = k => this.J.has(k) && (k === net.uid || !this.S || t - (this.J.get(k).bt || this.lateJ || t) < 6000) && (!this.S || this.S.P[k] && !this.S.P[k].bot); if (ok(this.hostId)) return this.hostId; return [...this.J.keys()].filter(ok).sort()[0] || net.uid; },
    amBoss() { return this.boss() === myId(); },
    hear(b) { const L = String(b).split(';'); L.shift(); for (const s of L) { const [id, x, z, ry, a] = s.split(','), o = this.B.get(id); if (!o || !isFinite(+x) || !isFinite(+z)) continue; o.x = +x; o.z = +z; o.ry = +ry || 0; o.anim = { i: 'idle', w: 'walk', r: 'run', c: 'crouch', h: 'hide', v: 'wave' }[a] || 'idle'; o.y = NAV.gy(o.x, o.z); } },
    req(...q) { if (!this.live()) return false; if (this.amBoss()) { const ok = K.apply(this.S, myId(), q, k => this.at(k), this.clock()); if (ok) { this.dirty = 1; this.take(this.S); } return ok; } this.myQ.push([++this.mySeq, ...q]); if (this.myQ.length > 6) this.myQ.shift(); net.D.update(this.ref, { q: JSON.stringify(this.myQ) }).catch(() => { }); return true; },
    referee(dt) {
      const S = this.S, now = this.clock(), at = k => this.at(k); if (this.mode === 'net') {
        if (this.boss0 !== net.uid) { if (this.boss0) { S.v += 50; this.dirty = 1; } this.boss0 = net.uid; }
        for (const [id, p] of Object.entries(S.P)) { if (p.bot || id === net.uid) continue; const j = this.J.get(id); if (!j) { if (K.leave(S, id)) { this.sync(); this.dirty = 1; } continue; } if (j.q && j.q !== j.q0) { j.q0 = j.q; try { for (const [n, ...q] of JSON.parse(j.q)) if (n > (S.rq[id] || 0)) { S.rq[id] = n; if (K.apply(S, id, q, at, now)) this.dirty = 1; } } catch (_) { } } }
      }
      if (K.tick(S, at, now)) this.dirty = 1; if (S.ph === 'run') this.think(dt, now); this.take(S);
      if (this.mode === 'net' && net.conn) { const t = performance.now(); if (this.dirty && t - (this.sAt || 0) > 160) { this.sAt = t; this.dirty = 0; S.v++; net.D.update(this.ref, { s: JSON.stringify(S) }).catch(() => { this.dirty = 1; }); } if (t - (this.pAt || 0) > 220) { this.pAt = t; const b = [Math.floor(now / 1000)]; for (const o of this.B.values()) b.push([o.id, o.x.toFixed(1), o.z.toFixed(1), o.ry.toFixed(1), o.anim[0]].join()); net.D.update(this.ref, { b: b.join(';') }).catch(() => { }); } }
    },
    leaveNet() { if (this.off) { this.off.forEach(f => f()); this.off = null; } if (this.id && net.joined) { const D = net.D; D.remove(this.ref).catch(() => { }); if (this.host === this.id) { D.remove(D.ref(net.db, 'race/r/spy450/' + net.uid)).catch(() => { }); this.host = null; } } this.id = null; },

    /* ══ 가상 캐릭터의 생각 (심판의 화면에서만) ══ */
    think(dt, now) { this.pathN = 2; { const h = r => K.side(this.S, r).some(k => !this.S.P[k].bot); this.lv = { ...BOT, ...(h('g') ? BOT.hard : BOT.ease) }; } for (const b of this.B.values()) { const p = this.S.P[b.id]; if (!p || this.S.ph !== 'run') continue; b.w -= dt; b.sn -= dt; if (p.r === 's') this.botSpy(b, p, dt, now); else this.botGuard(b, p, dt, now); } },
    /* 먼 길은 나눠서 찾아 이어 붙임 */
    goTo(b, x, z, force) { if (!force && this.pathN <= 0) return false; this.pathN--; b.path = NAV.findPath(b.x, b.z, x, z); for (let i = 0; i < 3; i++) { const e = b.path[b.path.length - 1]; if (!e || Math.hypot(e.x - x, e.z - z) < 2.5) break; const m = NAV.findPath(e.x, e.z, x, z); if (!m.length) break; b.path.push(...m); } b.gl = { x, z }; b.bad = b.path.length ? 0 : (b.bad || 0) + 1; return b.path.length > 0; },
    move(b, sp, dt, keep = 0) { let left = sp * dt; const x0 = b.x, z0 = b.z; while (left > 0 && b.path.length) { const g = b.path[0], dx = g.x - b.x, dz = g.z - b.z, d = Math.hypot(dx, dz); if (keep && b.path.length === 1 && d < keep) break; if (d <= left) { b.x = g.x; b.z = g.z; left -= d; b.path.shift(); } else { b.x += dx / d * left; b.z += dz / d * left; left = 0; } } const dx = b.x - x0, dz = b.z - z0; if (dx * dx + dz * dz > 1e-7) { const a = Math.atan2(dx, dz) - b.ry; b.ry += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 11); b.anim = sp > 5 ? 'run' : sp > 2.4 ? 'walk' : 'cwalk'; } else b.anim = 'idle'; const y = NAV.gy(b.x, b.z); b.y = lerp(b.y, y, Math.min(1, dt * 12)); return !b.path.length; },
    ahead(b, th) { const g = b.path[0]; return !!g && ((g.x - b.x) * (th.x - b.x) + (g.z - b.z) * (th.z - b.z)) > 0.35 * (Math.hypot(g.x - b.x, g.z - b.z) || 1) * th.d; },
    say(b, t, k = 1) { if (Math.random() < k && !(b.st > performance.now())) { b.st = performance.now() + 4000; b.rm.bubble.say(t); } },
    jailAt(id) { const L = K.side(this.S, 's'), i = Math.max(0, L.indexOf(id)); return { x: FORT.x1 + 1.5 + (i % 4) * 1.35, z: FORT.z1 + 1.7 + Math.floor(i / 4) * 1.3 }; },
    botSpy(b, p, dt, now) {
      const S = this.S, at = k => this.at(k); if (p.st === 'jail') { const q = this.jailAt(b.id); if (now - (p.jt || 0) > 1300 && dist(b, q) > 0.2) { b.x = q.x; b.z = q.z; b.y = NAV.gy(q.x, q.z); b.ry = PI; b.path = []; } b.anim = Math.sin(now / 900 + b.x) > 0.75 ? 'wave' : 'idle'; b.task = null; b.hide = null; return; }
      if (b.sn < 0) { b.sn = 0.2; b.th = null; let bd = 14; if (K.started(S, now)) for (const g of K.side(S, 'g')) { const q = at(g); if (!q) continue; const d = dist(b, q); if (d < bd && (d < 5 || HS.los(b, q))) { bd = d; b.th = { x: q.x, z: q.z, d, id: g }; } } }
      const th = b.th, safe = K.inSafe(b), hot = th && th.d < (p.gem >= 0 ? 9 : 11) && !safe;
      if (b.hide) { b.anim = 'hide'; b.w > 0 || (b.hide = null, b.path = []); return; }
      if (hot || b.flee > 0) {
        b.flee = hot ? 1.6 : b.flee - dt; b.task = null; if (hot && (!b.path.length || !b.fl || (b.w < 0 && this.ahead(b, th)))) {
          // 도망갈 곳 후보를 고른 뒤, 실제로 걸을 길이 파수꾼 쪽을 지나지 않는 것으로
          b.w = 0.7; const c = [{ x: CAMP.x, z: CAMP.z, k: 10 }]; for (let i = 0; i < 16; i++) { const a = Math.random() * PI * 2, r = 12 + Math.random() * 24; c.push({ x: clamp(b.x + Math.cos(a) * r, ZONE.x1 + 2, ZONE.x2 - 2), z: clamp(b.z + Math.sin(a) * r, ZONE.z1 + 2, ZONE.z2 - 1), k: 0 }); } for (const s of HS.S) if (th.d > 7 && !HS.los(b, th)) c.push({ x: s.x, z: s.z, k: 8, s });
          for (const q of c) { const dg = dist(q, th), dm = dist(q, b), ang = ((q.x - b.x) * (th.x - b.x) + (q.z - b.z) * (th.z - b.z)) / ((dm || 1) * (th.d || 1)); q.v = Math.min(dg, 34) - Math.max(0, ang + 0.2) * 18 + (dm < dg ? q.k : 0) + Math.random() * 3; }
          c.sort((a, b) => b.v - a.v); let best = null, bs = -1e9; for (const q of c.slice(0, 4)) { const f = NAV.nearFree(q.x, q.z, false); if (!f || !this.goTo(b, f.x, f.z, true)) continue; let m = 99, L = 0, px = b.x, pz = b.z; for (const w of b.path) { const n = Math.max(1, Math.ceil(Math.hypot(w.x - px, w.z - pz) / 1.5)); for (let i = 1; i <= n && L < 26; i++) { L += Math.hypot(w.x - px, w.z - pz) / n; m = Math.min(m, Math.hypot(px + (w.x - px) * i / n - th.x, pz + (w.z - pz) * i / n - th.z) - (L < 3 ? 0 : 1)); } px = w.x; pz = w.z; } const sc = Math.min(m, th.d) * 3 + Math.min(L, 24) * 0.7 + q.v * 0.25; if (sc > bs) { bs = sc; best = { ...f, s: q.s, path: b.path }; } }
          if (best) { b.fl = best; b.path = best.path; } this.say(b, pick(['파수꾼이다! 달려!', '으앗, 도망가자!', '들켰다!']), 0.35);
        }
        if (this.move(b, p.gem >= 0 ? BOT.spyCarry : BOT.spyRun, dt)) { if (b.fl?.s && !(th && HS.los(b, th))) { b.hide = b.fl.s; b.x = b.hide.x; b.z = b.hide.z; b.w = 5 + Math.random() * 5; b.flee = 0; } if (!hot) b.flee = 0; } return;
      }
      if (S.rc?.id === b.id) { b.anim = 'wave'; b.ry = 0; return; }
      if (p.gem >= 0) { if (b.task !== 'home' || !b.path.length) { if (this.goTo(b, CAMP.x + (Math.random() - 0.5) * 3, CAMP.z - 1)) b.task = 'home'; } this.move(b, 5.4, dt); return; }
      // 갇힌 친구 구하러 가기: 한 명만, 조금 기다렸다가
      const jl = K.jailed(S); if (!jl.length) this.resc = null; else if (!this.resc || S.P[this.resc.id]?.st !== 'free') { const f = K.free(S).filter(k => S.P[k].bot && S.P[k].gem < 0), n = f.sort((a, c) => dist(at(a), { x: FORT.rx, z: FORT.rz }) - dist(at(c), { x: FORT.rx, z: FORT.rz }))[0]; if (n) this.resc = { id: n, t: now + this.lv.resc[0] + Math.random() * this.lv.resc[1] }; }
      if (this.resc?.id === b.id && now > this.resc.t) {
        const R = { x: FORT.rx, z: FORT.rz }, d = dist(b, R), gd = Math.min(99, ...K.side(S, 'g').map(k => at(k) ? dist(at(k), R) : 99)); if (d > 2) { const wait = gd < 13 && d < 24 && now < this.resc.t + BOT.brave; if (wait) { b.anim = 'crouch'; b.path = []; b.task = 'wait'; return; } if (b.task !== 'resc' || !b.path.length) { if (this.goTo(b, R.x, R.z)) b.task = 'resc'; } this.move(b, 5.6, dt); return; }
        if (!S.rc && K.apply(S, b.id, ['rope'], at, now)) { this.dirty = 1; this.say(b, '조금만 기다려! 붉은 줄을 내릴게!'); } return;
      }
      // 떨어진 보석 줍기 → 단서를 따라 숨은 자리 뒤지기
      if (b.task !== 'look') { let g = S.G.findIndex((q, i) => q.st === 2 && dist(q, b) < 45 && ![...this.B.values()].some(o => o !== b && o.task === 'loot' && o.gi === i)); if (g >= 0) { const q = S.G[g]; if (dist(q, b) < 1.4) { if (K.apply(S, b.id, ['pick', g], at, now)) this.dirty = 1; b.task = null; return; } if (b.task !== 'loot' || !b.path.length) { if (this.goTo(b, q.x, q.z)) { b.task = 'loot'; b.gi = g; } } this.move(b, 5.4, dt); return; } }
      if (b.task === 'look') { b.anim = 'crouch'; if (b.w > 0) return; b.task = null; const g = S.G.findIndex(q => q.st === 0 && dist(q, b) < 2.6); if (g >= 0 && K.apply(S, b.id, ['pick', g], at, now)) { this.dirty = 1; this.say(b, `${josa(GEMS[g][0], '을', '를')} 찾았다!`); } else this.say(b, pick(['여기는 없네.', '다른 곳을 찾아보자.', '단서가 어렵다…']), 0.3); return; }
      if (b.task !== 'seek' || !b.path.length) { if (b.task === 'seek' && b.gl && dist(b, b.gl) < 2) { b.task = 'look'; b.w = BOT.look[0] + Math.random() * BOT.look[1]; return; } const C = K.clues(S), taken = i => [...this.B.values()].some(o => o !== b && o.pl === i && o.task === 'seek'); let q = null; if (Math.random() < (b.know ?? this.lv.know)) { const i = pick(C); if (i !== undefined && !taken(S.G[i].p)) q = { x: S.G[i].x, z: S.G[i].z, i: S.G[i].p }; } if (!q) { const L = PLACES.filter(o => !b.been.includes(o.i) && !taken(o.i)).sort((a, c) => dist(a, b) - dist(c, b)).slice(0, 9); q = pick(L.length ? L : PLACES); } b.been.push(q.i); if (b.been.length > 9) b.been.shift(); if (this.goTo(b, q.x, q.z)) { b.task = 'seek'; b.pl = q.i; } else if (b.bad > 3) b.task = null; }
      this.move(b, BOT.spyWalk, dt);
    },
    botGuard(b, p, dt, now) {
      const S = this.S, at = k => this.at(k), L = K.side(S, 'g'), ix = L.indexOf(b.id); if (!K.started(S, now)) { b.anim = 'idle'; b.ry = PI; return; } if (b.rest > 0) { b.rest -= dt; b.anim = b.run ? 'wave' : 'idle'; return; }
      if (b.sn < 0) { b.sn = 0.2; let best = null, bs = 1e9; for (const k of K.free(S)) { const q = at(k), t = S.P[k], m = this.pose(k); if (!q || t.im > now || K.inSafe(q) || m === 'hide') continue; const d = dist(b, q), low = m === 'crouch' || m === 'cwalk', far = low ? BOT.low : this.lv.sight; if (d > far) continue; const dot = ((q.x - b.x) * Math.sin(b.ry) + (q.z - b.z) * Math.cos(b.ry)) / (d || 1); if (d > (low ? 2.6 : 5.5) && dot < 0.12) { if (m === 'run' && d < 11 && Math.random() < 0.12) b.al = { x: q.x, z: q.z, t: now + 6000 }; continue; } if (!HS.los(b, q)) { if (m === 'run' && d < 10 && Math.random() < 0.1) b.al = { x: q.x, z: q.z, t: now + 6000 }; continue; } const sc = d * (t.gem >= 0 ? 0.65 : 1) * (b.tg === k ? 0.7 : 1) + ([...this.B.values()].some(o => o !== b && o.tg === k) ? 6 : 0); if (sc < bs) { bs = sc; best = k; } }
        if (best) { if (b.tg !== best) this.say(b, pick(['거기 서!', '정탐꾼이다!', '멈춰라!']), 0.7); b.tg = best; b.lost = 0; b.last = { x: at(best).x, z: at(best).z }; } else if (b.tg) { b.lost = (b.lost || 0) + 0.2; if (b.lost < 0.9 && at(b.tg) && this.pose(b.tg) !== 'hide') b.last = { x: at(b.tg).x, z: at(b.tg).z }; const q = at(b.tg); if (b.lost > 3.2 || !q || K.inSafe(q) || S.P[b.tg]?.st !== 'free') { b.sus = b.last && !K.inSafe(b.last) ? { ...b.last } : null; b.tg = null; b.path = []; } } }
      if (b.tg && b.last) { const q = at(b.tg), d = q ? dist(b, q) : 99; if (q && d < 1.45 && !b.lost) { b.grab = (b.grab || 0) + dt; if (b.grab > 0.18) { b.grab = 0; if (K.apply(S, b.id, ['catch', b.tg], at, now)) { this.dirty = 1; this.say(b, pick(['잡았다!', '성으로 가자!', '여기까지다!'])); b.rest = 1.6; b.tg = null; b.path = []; } } } else b.grab = 0; if (!b.tg) return; if (b.w < 0 || !b.path.length) { b.w = 0.32; const g = b.last; if (NAV.clearSeg(b.x, b.z, g.x, g.z)) b.path = [{ ...g }]; else this.goTo(b, g.x, g.z); } this.move(b, b.fast ?? BOT.guardRun, dt, 0.7); b.run = (b.run || 0) + dt; if (b.run > this.lv.tired) { b.run = 0; b.rest = this.lv.rest; b.tg = null; b.path = []; b.anim = 'idle'; this.say(b, pick(['헉헉… 숨차다.', '정말 빠르네…', '잠깐만 쉬자.'])); } return; } b.run = Math.max(0, (b.run || 0) - dt);
      // 놓친 자리 근처의 숨을 곳 뒤져 보기
      if (b.sus) { const s = HS.S.filter(s => dist(s, b.sus) < 9 && (s._c450 || 0) < now).sort((a, c) => dist(a, b.sus) - dist(c, b.sus))[0]; if (!s) b.sus = null; else { const f = spotAt(s.x, s.z); if (dist(b, f) < 1.6) { s._c450 = now + 22000; s.shk = 0.5; b.path = []; this.say(b, `${s.n}… 여기 숨었나?`); const k = K.free(S).find(k => this.pose(k) === 'hide' && at(k) && dist(at(k), s) < 1.4); if (k && Math.random() < 0.8 && K.apply(S, b.id, ['catch', k], at, now)) { this.dirty = 1; const o = this.B.get(k); if (o) o.hide = null; } b.rest = 0.9; } else { if (!b.path.length || !b.gl || dist(b.gl, f) > 1) this.goTo(b, f.x, f.z); this.move(b, 5, dt); } return; } }
      if (b.al && b.al.t > now) { if (!b.gl || dist(b.gl, b.al) > 2 || (!b.path.length && dist(b, b.al) > 3)) this.goTo(b, b.al.x, b.al.z); if (this.move(b, 6, dt) || dist(b, b.al) < 2.5) { b.al = null; b.path = []; } return; } b.al = null;
      if (!b.path.length) { if (b.w > 0) { b.anim = 'idle'; b.ry += dt * 1.1; return; } let q; const jl = K.jailed(S).length; if (jl && ix === 0 && L.length > 1 || jl > 2) { const a = Math.random() * PI * 2; q = { x: FORT.rx + Math.cos(a) * (BOT.orbit[0] + Math.random() * BOT.orbit[1]), z: 14.8 + Math.random() * 1.6 }; } else { const C = PLACES.filter(o => !b.been.includes(o.i) && Math.hypot(o.x - CAMP.x, o.z - CAMP.z) > 9).sort((a, c) => dist(a, b) - dist(c, b)); q = C[Math.min(C.length - 1, Math.random() * 7 | 0)] || PLACES[3]; if (q.i !== undefined) { b.been.push(q.i); if (b.been.length > 8) b.been.shift(); } } if (this.goTo(b, q.x, q.z)) b.w = 0; else return; }
      if (this.move(b, BOT.guardWalk, dt)) b.w = 0.8 + Math.random() * 1.4;
    },
    alarm(x, z, now, ms = 9000) { const L = K.side(this.S, 'g').map(k => this.B.get(k)).filter(b => b && !b.tg).sort((a, b) => dist(a, { x, z }) - dist(b, { x, z })); if (L[0]) L[0].al = { x: x + (Math.random() - 0.5) * 5, z: clamp(z + (Math.random() - 0.5) * 4, ZONE.z1, 16.5), t: now + ms }; },

    /* ══ 사건 알림 ══ */
    event(e) {
      const S = this.S, me = this.mine; if (!me) return; const I = myId(), n = k => S.P[k]?.n || '누군가', g = GEMS[e.g]?.[0] || '', gd = me.r === 'g', boss = this.amBoss(), now = this.clock();
      if (boss && (e.k === 'find' || e.k === 'pick' || e.k === 'rope')) this.alarm(e.x, e.z, now, e.k === 'rope' ? 14000 : 9000);
      if (e.k === 'find' || e.k === 'pick') { if (e.a === I) { RA.ding(); msg(e.k === 'find' ? `${josa(g, '을', '를')} 찾았어요!` : `${josa(g, '을', '를')} 다시 주웠어요!`, '진영으로 가져가요. 파수꾼 지도에 3초 동안 이곳이 보여요', 'good'); if (this.eye) this.eye = null; } else if (gd) { this.rip.push({ x: e.x, z: e.z, t: 0, d: CFG.PING, k: '💎' }); tone(740, 0.12, 0.12); tone(990, 0.16, 0.1, 'sine', 0.1); msg('누군가 보석을 집었어요!', '지도에 3초 동안 자리가 보여요', '', 2.4); } else ui.toast(`${josa(n(e.a), '이', '가')} ${josa(g, '을', '를')} ${e.k === 'find' ? '찾았어요. 새 단서 쪽지가 열렸어요' : '주웠어요'}`); }
      else if (e.k === 'home') { const c = K.done(S); if (gd) { RA.boing(); ui.toast(`보석 하나가 정탐꾼 진영에 들어갔어요 (${c}/${CFG.WIN})`); } else { RA.coin(); if (e.a === I) { RA.perfect(); msg(`${josa(g, '을', '를')} 진영에 놓았어요!`, `이제 ${c}개 · ${Math.max(0, CFG.WIN - c)}개 더 모으면 승리해요`, 'good'); } else ui.toast(`${josa(n(e.a), '이', '가')} ${josa(g, '을', '를')} 가져왔어요 (${c}/${CFG.WIN})`); } }
      else if (e.k === 'lay') { if (e.a === I) ui.toast(`${josa(g, '을', '를')} 내려놓았어요`); }
      else if (e.k === 'hint') { if (!gd && e.a !== I) ui.toast(`${josa(n(e.a), '이', '가')} 이웃에게서 새 단서를 들었어요`); }
      else if (e.k === 'catch') { const C = this.chibi(e.b); if (C) HS.triggerCaught(C); const o = e.g >= 0 ? ` ${josa(g, '은', '는')} 그 자리에 떨어졌어요` : '', left = K.free(S).length; if (e.b === I) { if (HS.spot) HS.unhide(); HS.cr = false; HS.banner('잡혔어요!', `파수꾼 ${n(e.a)}에게 잡혀 여리고 성으로 가요`, '친구가 붉은 줄을 내리면 풀려나요', false); this.jailT = performance.now() + 1300; } else { if (e.a === I) { RA.siren?.(); HS.banner('잡았어요!', `정탐꾼 ${n(e.b)}`, `남은 정탐꾼 ${left}명`, true); } else msg(`${josa(n(e.b), '이', '가')} 잡혔어요`, (gd ? `남은 정탐꾼 ${left}명.` : '성 앞에서 붉은 줄을 내려 구해 주세요.') + o, gd ? 'good' : 'bad'); } }
      else if (e.k === 'rope') { if (gd) { RA.siren?.(); msg('누군가 붉은 줄을 내리고 있어요!', '여리고 성으로 달려가요', 'bad', 3); this.rip.push({ x: e.x, z: e.z, t: 0, d: 4, k: '🚨' }); } else if (e.a !== I) ui.toast(`${josa(n(e.a), '이', '가')} 붉은 줄을 내리고 있어요`); }
      else if (e.k === 'free') { if (me.r === 's') { RA.perfect(); msg(e.a === I ? `${e.b}명을 구했어요!` : `${n(e.a)} 덕분에 풀려났어요!`, `${CFG.SAFE}초 동안은 잡히지 않아요`, 'good'); this.eye = null; } else { RA.boing(); msg('정탐꾼들이 성에서 달아났어요!', `${CFG.SAFE}초 뒤부터 다시 잡을 수 있어요`, 'bad'); } }
      else if (e.k === 'sig' && e.b === me.r) { this.rip.push({ x: e.x, z: e.z, t: 0, d: 5, k: '📣' }); tone(880, 0.1, 0.12, 'triangle'); tone(1175, 0.14, 0.12, 'triangle', 0.11); if (e.a !== I) ui.toast(`${josa(n(e.a), '이', '가')} 신호를 보냈어요. 지도를 보세요`); (e.a === I ? app.player.bubble : this.rm(e.a)?.bubble)?.say('여기야!'); }
    },

    /* ══ 내가 하는 행동 ══ */
    crouch() { if (!this.live() || this.mine?.st === 'jail') return; HS.crouch(); G.H.cr.classList.toggle('on', HS.cr); },
    signal() { if (!this.live() || this.clock() - (this.sigAt || 0) < 4000) return; this.sigAt = this.clock(); this.req('sig'); },
    /* 지금 E로 할 수 있는 일 */
    find() {
      const me = this.mine, P = app.player.pos, S = this.S; if (!me || S.ph !== 'run') return null; const now = this.clock();
      if (me.st === 'jail') { const L = K.free(S); return L.length ? { k: 'eye', t: this.eye ? '다음 친구 보기' : '친구 시점으로 보기' } : null; }
      if (HS.spot) return { k: 'out', t: '나오기' };
      const sp = (HS.S || []).find(s => !s.in && Math.hypot(s.x - P.x, s.z - P.z) < 1.55);
      if (me.r === 's') { if (me.gem < 0) { let b = -1, bd = 2; S.G.forEach((g, i) => { if (g.st !== 0 && g.st !== 2) return; const d = dist(g, P); if (d < bd) { bd = d; b = i; } }); if (b >= 0) return { k: 'pick', i: b, t: `${GEMS[b][0]} 집기` }; }
        if (K.jailed(S).length && Math.hypot(P.x - FORT.rx, P.z - FORT.rz) < FORT.rr) return { k: 'rope', t: S.rc?.id === myId() ? '줄을 내리는 중' : S.rc ? '친구가 내리는 중' : '붉은 줄 내리기 (꾹)' };
        const f = G.folk.find(f => dist(f, P) < 2.5); if (f) return { k: 'ask', f, t: `${f.n}께 물어보기` }; if (sp && !(this.hidAt > performance.now())) return { k: 'hide', s: sp, t: `${sp.n}에 숨기` }; return null; }
      if (!K.started(S, now)) return null; let b = null, bd = 2.5; for (const k of K.free(S)) { const q = this.at(k); if (!q || S.P[k].im > now || K.inSafe(q) || this.pose(k) === 'hide') continue; const d = dist(q, P); if (d < bd && HS.los(P, q)) { bd = d; b = k; } } if (b) return { k: 'catch', i: b, t: `${S.P[b].n} 잡기!` };
      return sp ? { k: 'search', s: sp, t: `${sp.n} 뒤져 보기` } : null;
    },
    act() {
      if (!this.live()) return; const a = this.find(); if (!a) return;
      if (a.k === 'pick' || a.k === 'catch') { this.req(a.k, a.i); if (a.k === 'catch') tone(520, 0.08, 0.14, 'square'); }
      else if (a.k === 'rope') { if (!this.S.rc) { this.req('rope'); this.roping = performance.now(); } }
      else if (a.k === 'hide') HS.hideIn(a.s); else if (a.k === 'out') { this.hidAt = performance.now() + 500; HS.unhide(); G.H.cr.classList.remove('on'); }
      else if (a.k === 'search') { HS.shake(a.s); RA.thud(); const k = K.free(this.S).find(k => this.pose(k) === 'hide' && this.at(k) && dist(this.at(k), a.s) < 1.6); if (k) { const b = this.B.get(k); if (b && this.amBoss()) b.hide = null; this.req('catch', k); } else ui.toast(`${a.s.n}에는 아무도 없어요`); }
      else if (a.k === 'eye') { const L = K.free(this.S), i = L.indexOf(this.eye); this.eye = i + 1 >= L.length && this.eye ? null : L[i + 1] || L[0]; }
      else if (a.k === 'ask') this.askFolk(a.f);
    },
    askFolk(f) {
      const now = this.clock(), S = this.S, left = Math.ceil(CFG.ASK_CD - (now - this.askAt) / 1000); f.m.rotation.y = Math.atan2(app.player.pos.x - f.x, app.player.pos.z - f.z); if (left > 0) return f.bub.say(`생각할 시간을 주세요. ${left}초 뒤에 다시 와요.`); this.askAt = now;
      const c = K.clues(S).filter(i => !S.h.includes(i)), P = app.player.pos; if (c.length) { const i = c.sort((a, b) => dist(S.G[a], P) - dist(S.G[b], P))[0]; f.bub.say(`${f.hi} ${PLACES[S.G[i].p].h}`); this.req('hint', i); msg('새 단서를 들었어요', PLACES[S.G[i].p].h, 'good', 4); tone(660, 0.12, 0.12, 'triangle'); tone(880, 0.16, 0.12, 'triangle', 0.1); return; }
      const L = S.G.filter(g => g.st === 0 || g.st === 2).sort((a, b) => dist(a, P) - dist(b, P))[0]; if (!L) return f.bub.say('이제 숨은 보석이 없는 것 같아요.'); const dx = L.x - P.x, dz = L.z - P.z, w = Math.abs(dx) > Math.abs(dz) ? dx > 0 ? '동쪽' : '서쪽' : dz > 0 ? '남쪽' : '북쪽'; f.bub.say(`여기서 ${w}으로 ${Math.max(5, Math.round(Math.hypot(dx, dz) / 5) * 5)}m쯤에서 반짝였어요.`);
    },
    /* 내 몸: 갇힌 자리 · 줄 내리는 중 · 숨은 곳 */
    body(dt) {
      const me = this.mine, pl = app.player, P = pl.pos, S = this.S, now = this.clock(); if (!me) return;
      if (me.st === 'jail') { if (HS.spot) HS.unhide(); if (performance.now() > (this.jailT || 0)) { if (!this.jailed) { this.jailed = 1; const q = this.jailAt(myId()); P.set(q.x, NAV.gy(q.x, q.z) + 0.02, q.z); pl.vel.set(0, 0, 0); pl.root.rotation.y = PI; app.camCtl.yaw = 0; app.camCtl.pitch = 0.72; app.camCtl.want = 6.5; } } if (this.eye && S.P[this.eye]?.st !== 'free') this.eye = null; } else if (this.jailed) { this.jailed = 0; this.eye = null; P.set(FORT.rx + (Math.random() - 0.5) * 3, NAV.gy(FORT.rx, 16.4) + 0.02, 16.2); app.camCtl.pitch = 0.3; }
      if (HS.spot) { const m = app.input.getMove(); if (Math.hypot(m.x, m.y) > 0.5 && performance.now() > (this.hideT ||= performance.now() + 350)) { this.hidAt = performance.now() + 500; HS.unhide(); G.H.cr.classList.remove('on'); } else { P.x = HS.spot.x; P.z = HS.spot.z; } } else this.hideT = 0;
      if (S.rc?.id === myId()) { pl.root.rotation.y = 0; if (!KEY.hold && performance.now() - (this.roping || 0) > 250) { this.roping = performance.now(); this.req('unrope'); ui.toast('손을 놓아서 줄이 다시 올라갔어요'); } }
      // 두근두근 · 가까이 온 파수꾼
      if (me.r === 's' && me.st === 'free' && K.started(S, now)) { let d = 99; for (const k of K.side(S, 'g')) { const q = this.at(k); if (q) d = Math.min(d, dist(q, P)); } if (d < this.stat.near) this.stat.near = d; if (d < 15) { this.hb = (this.hb || 0) - dt; if (this.hb < 0) { const v = 1 - d / 15; this.hb = 0.35 + (1 - v) * 0.9; HS.beat(v); } } }
      // 발소리: 달리는 정탐꾼은 파수꾼 지도에 물결로
      if (me.r === 'g') { this.ft = (this.ft || 0) - dt; if (this.ft < 0) { this.ft = 1.1; for (const k of K.free(S)) { const q = this.at(k); if (q && this.pose(k) === 'run' && dist(q, P) < 34) this.rip.push({ x: q.x + (Math.random() - 0.5) * 7, z: q.z + (Math.random() - 0.5) * 7, t: 0, d: 2, k: '👣' }); } } }
    },
    /* 구역 안에서만: 파수꾼은 진영에 못 들어가고, 갇힌 사람은 성 안에만 */
    bounds(p, v) { const me = this.mine; if (!me || this.S.ph !== 'run') return; if (me.st === 'jail') { if (this.jailed) { p.x = clamp(p.x, FORT.x1 + 0.9, FORT.x2 - 0.9); p.z = clamp(p.z, FORT.z1 + 0.95, FORT.z2 - 0.9); } else { v.x = v.z = 0; } return; } if (me.r === 'g') { const dx = p.x - CAMP.x, dz = p.z - CAMP.z, d = Math.hypot(dx, dz); if (d < CAMP.keep) { p.x = CAMP.x + dx / (d || 1) * CAMP.keep; p.z = CAMP.z + dz / (d || 1) * CAMP.keep; HS.blockWarn('여기는 정탐꾼 진영이에요. 파수꾼은 들어갈 수 없어요'); } } },
    speed() { const me = this.mine; if (!me || !this.S) return 1; if (this.S.ph !== 'run') return 1; if (app.player.chibi?._caught && app.player.chibi._caught.t < 0.75 || me.st === 'jail' && !this.jailed) return 0; if (HS.spot || this.S.rc?.id === myId() || this.eye) return 0; if (me.r === 'g') return K.started(this.S, this.clock()) ? (HS.cr ? 0.45 : CFG.GUARD) : 0; return HS.cr ? 0.45 : me.gem >= 0 ? CFG.CARRY : 1; },

    /* ══ 끝 ══ */
    over() {
      this.st = 'end'; this.endT = performance.now() + 2600; this.eye = null; if (HS.spot) HS.unhide(); HS.cr = false; const S = this.S, me = this.mine, w = S.win === me.r, t = S.why === 'gems' ? `보석 ${CFG.WIN}개가 모두 진영에 모였어요` : S.why === 'all' ? '정탐꾼이 모두 여리고 성에 갇혔어요' : `시간이 끝났어요. 진영의 보석은 ${K.done(S)}개예요`; try { HS.banner(S.win === 's' ? '정탐꾼 승리!' : '파수꾼 승리!', t, w ? '우리 편이 이겼어요' : '다음 판에는 꼭 이겨요', w); if (w) HS.celebrate(true); } catch (_) { }
      if (this.paid) return; this.paid = true; const L = K.pay(S, myId()), sum = L.reduce((a, x) => a + x[1], 0), B = this.best(); B.g = (B.g || 0) + 1; if (w) B.w = (B.w || 0) + 1; for (const k of ['d', 'o', 'k']) B[k] = (B[k] || 0) + me[k]; try { localStorage.setItem(KEEP, JSON.stringify(B)); } catch (_) { }
      this.payL = L; this.got = 0; try { const a = WAL.d.bal; WAL.act('spy450', sum, CFG.CAP, '정탐꾼과 파수꾼'); this.got = WAL.d.bal - a; if (w) { INV.badge('spy450'); FEED.post('game', `정탐꾼과 파수꾼에서 ${me.r === 's' ? '정탐꾼' : '파수꾼'}으로 승리했어요!`); } } catch (e) { console.warn('[Moriah] spy450 pay', e); } this.want = sum;
      if (net.joined && w) net.D.set(net.D.ref(net.db, 'race/r/spybest450/' + net.uid), { n: String(net.name || '').slice(0, 12), w: B.w, p: (B.d || 0) + (B.o || 0) + (B.k || 0) }).catch(() => { });
    },
    results() {
      const S = this.S, R = $('sp450R'), me = this.mine; if (R.classList.contains('on')) return; const row = k => { const p = S.P[k]; return `<tr class="${k === myId() ? 'me' : ''}"><td>${p.r === 'g' ? '🛡️' : '🧭'} ${esc(p.n)}</td>${p.r === 's' ? `<td>${p.d}</td><td>${p.o}</td><td>-</td>` : `<td>-</td><td>-</td><td>${p.k}</td>`}</tr>`; }, L = [...K.side(S, 's').sort((a, b) => S.P[b].d + S.P[b].o - S.P[a].d - S.P[a].o), ...K.side(S, 'g').sort((a, b) => S.P[b].k - S.P[a].k)];
      const mvp = [...L].sort((a, b) => { const v = k => S.P[k].d * 3 + S.P[k].o * 2 + S.P[k].k * 2; return v(b) - v(a); })[0], hid = S.G.filter(g => g.st === 0);
      R.innerHTML = `<div class="win ${S.win}"><b>${S.win === 's' ? '정탐꾼이 이겼어요!' : '파수꾼이 이겼어요!'}</b>모은 보석 ${K.done(S)} / ${CFG.WIN} · 걸린 시간 ${mmss(Math.min(CFG.TIME, (S.te - S.t0) / 1000))}<br>가장 빛난 사람: ${esc(S.P[mvp].n)}</div><table><tr><th>이름</th><th>보석</th><th>구출</th><th>잡음</th></tr>${L.map(row).join('')}</table>
<div class="pay"><span>${this.payL.map(x => `${x[0]} ${x[1]}`).join(' · ')}${this.got < this.want ? `<br>오늘은 ${CFG.CAP} 달란트까지 받을 수 있어요` : ''}</span><b>+${this.got} 달란트</b></div>${me.r === 's' && this.stat.near < 90 ? `<p style="margin-top:8px">파수꾼이 가장 가까이 온 거리는 ${this.stat.near.toFixed(1)}m였어요.</p>` : ''}${hid.length ? `<h4>아무도 못 찾은 보석</h4><p style="font-size:13px">${hid.slice(0, 4).map(g => PLACES[g.p].h).join('<br>')}</p>` : ''}
<div class="row"><button class="pri" data-a="again">${this.mode === 'net' ? '다시 함께 하기' : me.r === 's' ? '이번에는 파수꾼으로' : '이번에는 정탐꾼으로'}</button><button data-a="x">나가기</button></div>`; R.classList.add('on'); app.menuOpen = true;
    },
    async quit() { if (!this.on) return; if (this.st === 'end' || await ask('게임을 그만할까요? 내 자리는 가상 캐릭터가 이어서 해요', { ok: '그만하기', no: '계속하기' })) if (this.on) this.end(); },
    end() {
      if (!this.on) return; if (HS.spot) HS.unhide(); this.leaveNet(); clearInterval(this.iv); for (const id of Object.keys(this.S?.P || {})) { const C = this.chibi(id); if (C) { Lk.undress(C); Lk.torch(C, false); } net.others.get(id)?.tagEl.classList.remove('spG', 'spS'); } Lk.undress(app.player.chibi); if (app.player.chibi) HS.clearCaught(app.player.chibi); for (const b of this.B.values()) b.rm.dispose(); this.B.clear(); this.unbuild();
      this.on = false; this.st = 'idle'; HS.BOX = this.box0; HS.cr = false; HS.spot = null; this.eye = null; this.jailed = 0; this.resc = null; this.base = this.bBase; document.body.classList.remove('spy450'); G.H.H.classList.remove('on'); if ($('sp450R').classList.contains('on')) app.menuOpen = false; $('sp450R').classList.remove('on'); $('hsRadar')?.classList.remove('show'); $('hsCr')?.classList.remove('on'); G.H.cr.classList.remove('on'); this.S = null; this.J.clear();
      const p = app.player.pos; if (p.z > 16.6 || p.x > 54 && p.x < 63 && p.z > 17) { p.z = 15.6; p.y = gy(p.x, p.z) + 0.02; } app.player.vel.set(0, 0, 0); app.input.keys.clear();   // 차가 다시 다니니 인도 위로
    },

    /* ══ 그리기 ══ */
    others(dt) {   // 가상 캐릭터 몸 움직이기 + 옷 입히기
      const P = app.player.pos, cam = app.camCtl.cam.position, S = this.S, night = app.atmo?.night || 0, L = [...this.B.values()].map(b => [b, b.rm.root.position.distanceToSquared(P)]).sort((a, b) => a[1] - b[1]), boss = this.amBoss();
      L.forEach(([b, d2], i) => { const R = b.rm; R.to.set(b.x, b.y, b.z); R.d.x = b.x; R.d.y = b.y; R.d.z = b.z; R.d.ry = b.ry; R.d.anim = b.anim; if (boss) R.root.position.copy(R.to); R.update(dt, Math.hypot(b.x - cam.x, b.z - cam.z) < 90, i, Math.sqrt(d2)); });
      if (!S) return; for (const [id, p] of Object.entries(S.P)) { const R = id === myId() ? null : this.rm(id), C = this.chibi(id); if (C && (!R || R.full)) { Lk.dress(C, p.r); if (p.r === 'g' && id !== myId()) Lk.torch(C, night > 0.3 && S.ph === 'run' && p.st === 'free' && this.pose(id) !== 'wave', night); } if (R) { R.tagEl.classList.toggle('spG', p.r === 'g'); R.tagEl.classList.toggle('spS', p.r === 's'); } }
    },
    world(dt) {
      const S = this.S, t = performance.now() / 1000, P = app.player.pos, now = this.clock(); this.noCars(); G.camp.tick(t, i => S?.G[i].st === 3); G.fort.tick(t, S?.rc ? clamp((now - S.rc.at) / (CFG.RESCUE * 1000), 0, 1) : 0, !!S && K.jailed(S).length > 0);
      for (const f of G.folk) { const d = dist(f, P); f.m.visible = d < 60; f.t.visible = d < 12; if (d < 40) animChibi(f.m.userData.chibi, dt, d < 6 && this.spy() ? 'wave' : 'idle'); }
      let bd = 99; G.gem.forEach((o, i) => { const g = S?.G[i]; if (!g || g.st === 3) { o.g.visible = false; return; } const sp = this.spy(), d = dist(g, P); if (g.st === 0 && sp) bd = Math.min(bd, d);
        if (g.st === 1) { const q = g.by === myId() ? P : this.rm(g.by)?.root.position; o.g.visible = !!q && this.pose(g.by) !== 'hide'; if (q) o.g.position.set(q.x, q.y + 2.35 + Math.sin(t * 3) * 0.06, q.z); o.b.visible = false; o.s.scale.setScalar(0.55); o.m.visible = true; o.g.scale.setScalar(0.8); }
        else { const y = NAV.gy(g.x, g.z), show = g.st === 2 ? 1 : sp ? clamp((6.5 - d) / 3.5, 0, 1) : 0; o.g.visible = show > 0; o.g.position.set(g.x, y + 0.55 + Math.sin(t * 2.2 + i) * 0.08, g.z); o.b.visible = g.st === 2 || d < 3.4; o.m.visible = g.st === 2 || d < 4.6; o.g.scale.setScalar(1); o.s.scale.setScalar(show * (0.5 + Math.abs(Math.sin(t * 5 + i)) * 0.6)); }
        o.m.rotation.y = t * 1.6 + i; });
      // 탐지기: 가까울수록 밝고 빠르게
      const on = this.spy() && this.live() && K.started(S, now) && this.mine.st === 'free' && this.mine.gem < 0 && bd < 24, k = on ? clamp(Math.ceil((24 - bd) / 4.6), 1, 5) : 0; G.H.det.classList.toggle('on', on); G.H.detI.forEach((e, i) => e.classList.toggle('y', i < k)); if (on) { this.bp = (this.bp || 0) - dt; if (this.bp < 0) { this.bp = [1.7, 1.2, 0.8, 0.48, 0.26][k - 1]; tone(620 + k * 130, 0.05, 0.05 + k * 0.012); } }
    },
    hud(force) {
      const t = performance.now(); if (!force && t - (this.hT || 0) < 120) return; this.hT = t; const H = G.H, S = this.S, me = this.mine, now = this.clock();
      if (!S || !me) { H.H.classList.remove('g'); set(H.role, '준비'); set(H.tm, this.go ? mmss((this.go - now) / 1000) : ''); html(H.ct, ''); H.m.style.display = H.cr.style.display = H.fl.style.display = H.sg.style.display = 'none'; H.clue.style.display = 'none'; html(H.cd, this.mode === 'net' ? `<span>친구들을 기다리고 있어요<br><b style="font-size:26px;line-height:1.5">${this.J.size}명 모였어요</b>빈자리는 가상 캐릭터가 채워요</span>` : ''); return; }
      const gd = me.r === 'g', wait = !K.started(S, now), left = Math.min(CFG.TIME, K.time(S, now)), jail = me.st === 'jail', live = S.ph === 'run'; H.H.classList.toggle('g', gd); set(H.role, gd ? '파수꾼' : jail ? '갇힘' : '정탐꾼'); set(H.tm, mmss(S.ph === 'end' ? (S.t0 + CFG.TIME * 1000 - S.te) / 1000 : left)); H.tm.classList.toggle('hot', left < 60); H.bp.forEach((e, i) => { const s = S.G[i].st; e.className = s === 3 ? 'y' : s === 1 && !gd ? 'c' : ''; }); html(H.ct, `보석 <b>${K.done(S)}/${CFG.WIN}</b><br>정탐꾼 <b>${K.free(S).length}/${K.side(S, 's').length}</b>`);
      H.clue.style.display = gd || !live ? 'none' : ''; if (!gd) { const C = K.clues(S); set(H.clN, `${C.length}장`); html(H.cl, C.map(i => { const p = PLACES[S.G[i].p]; return `<div class="n" style="--c:${GEMS[i][1]}"><b>${GEMS[i][0]}</b>${p.r}${S.h.includes(i) ? `<u>${p.h}</u>` : ''}</div>`; }).join('')); }
      const a = this.find(), rope = S.rc?.id === myId(); H.m.style.display = a ? '' : 'none'; if (a) { html(H.mT, `${esc(a.t)}<kbd>E</kbd>`); H.m.classList.toggle('c', a.k === 'catch'); H.m.style.setProperty('--p', rope ? clamp((now - S.rc.at) / (CFG.RESCUE * 1000), 0, 1).toFixed(2) : 0); } H.cr.style.display = !live || jail || gd ? 'none' : ''; H.cr.classList.toggle('on', HS.cr); H.fl.style.display = live && gd ? '' : 'none'; H.fl.classList.toggle('on', HS.flOn); H.sg.style.display = live ? '' : 'none';
      H.eye.classList.toggle('on', !!this.eye); if (this.eye) set(H.eye, `${S.P[this.eye]?.n}의 눈으로 보는 중`); H.vig.classList.toggle('on', gd && wait && live);
      const n = Math.ceil(CFG.HEAD - (now - S.t0) / 1000); html(H.cd, wait && live ? `<b>${Math.min(n, CFG.HEAD)}</b><span>${gd ? '정탐꾼들이 흩어지고 있어요. 곧 출발해요<br>정탐꾼을 잡아 여리고 성에 가둬요' : '파수꾼이 오기 전에 흩어져요<br>왼쪽 단서 쪽지를 읽고 보석을 찾아요'}</span>` : ''); if (wait && n !== this.cdN && n <= 3 && n > 0) tone(660, 0.12, 0.1, 'square'); if (!wait && this.cdN !== 0 && live) { this.cdN = 0; tone(1100, 0.4, 0.1, 'square'); msg(gd ? '출발!' : '파수꾼이 출발했어요!', gd ? `발소리와 레이더${IS_TOUCH ? '' : '(R)'}로 정탐꾼을 찾아요` : `웅크리면${IS_TOUCH ? '' : '(C)'} 잘 들리지 않아요`, '', 2.6); } else if (wait) this.cdN = n;
      if (K.stuck(S, now) && !gd && live && this.stk !== S.lf) { this.stk = S.lf; const c = K.clues(S)[0]; if (c !== undefined) { msg('지도에 보석 구역이 나타났어요', `${PLACES[S.G[c].p].zone}을 찾아봐요`, 'good', 4); } }
    },
    /* 미니맵: 구역 · 진영 · 성 · 우리 편 · 소리 물결 */
    draw(c, S, head) {
      if (!this.on) return; const a = S(ZONE.x1, ZONE.z1), b = S(ZONE.x2, ZONE.z2), G0 = this.S, now = this.clock(), me = this.mine; c.save(); c.setLineDash([12, 8]); c.strokeStyle = 'rgba(255,190,70,.9)'; c.lineWidth = 4; c.strokeRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); c.restore();
      const ic = (x, z, t, s = 20, edge = false) => { let [X, Y] = S(x, z); const d = Math.hypot(X, Y), lim = 118; if (d > lim + 14) { if (!edge) return; X *= lim / d; Y *= lim / d; } c.save(); c.translate(X, Y); c.rotate(-head); c.font = `${s}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, 0, 0); c.restore(); }, dot = (x, z, f, r = 7) => { const [X, Y] = S(x, z); if (Math.hypot(X, Y) > 134) return; c.beginPath(); c.arc(X, Y, r, 0, 7); c.fillStyle = f; c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#fff'; c.stroke(); };
      ic(CAMP.x, CAMP.z, '🏕️', 26, me?.gem >= 0); ic(58.5, 21, '🏰', 26, !!G0 && K.jailed(G0).length > 0); for (const s of HS.S || []) if (!s.in) ic(s.x, s.z, s.k === 'flax' ? '🌾' : s.k === 'bush' ? '🌳' : '📦', 14); if (!G0 || !me) return; if (me.r === 's') for (const f of G.folk) ic(f.x, f.z, '💬', 17);
      if (me.r === 's' && K.stuck(G0, now)) { const i = K.clues(G0)[0], g = G0.G[i]; if (g) { const o = K.rand(G0.seed + i), [X, Y] = S(g.x + (o() - 0.5) * 9, g.z + (o() - 0.5) * 9); c.beginPath(); c.arc(X, Y, 26 + Math.sin(performance.now() / 260) * 3, 0, 7); c.fillStyle = 'rgba(255,216,80,.34)'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#ffd34d'; c.stroke(); ic(g.x, g.z, '❔', 20, true); } }
      for (const g of G0.G) if (g.st === 2) ic(g.x, g.z, '💎', 20, me.r === 's'); for (const [id, p] of Object.entries(G0.P)) { if (id === myId() || p.r !== me.r) continue; const q = this.at(id); if (q) dot(q.x, q.z, p.st === 'jail' ? '#c9a24a' : p.r === 'g' ? '#3f7be0' : '#35b565'); }
      for (const r of this.rip) { const [X, Y] = S(r.x, r.z), k = r.t / r.d; c.beginPath(); c.arc(X, Y, 7 + (r.t * 22) % 34, 0, 7); c.strokeStyle = r.k === '👣' ? `rgba(255,210,60,${1 - k})` : `rgba(255,80,80,${1 - k * 0.6})`; c.lineWidth = 4; c.stroke(); ic(r.x, r.z, r.k, r.k === '👣' ? 17 : 24, r.k !== '👣'); }
    },
    watchdog() { if (this.on && performance.now() - (this.lastT || 0) > 900 && this.S && this.amBoss()) for (let i = 0; i < 5; i++) this.referee(0.1); },   // 화면이 가려져 있어도 심판은 계속
    tick(dt) {
      this.watch(); if (!app.world || !app.player) return; const I = $('sp450I');
      if (!this.on) { const L = this.lobby(), show = !!L && app.state === 'play' && L.id !== this.hidInv && !this.warping && !app.menuOpen && !busy(); if (show) dom(); if (I || show) { const e = $('sp450I'); e.classList.toggle('on', show); if (show) set(e.firstChild, `${L.n}님의 정탐꾼과 파수꾼 · ${Math.ceil((L.go - this.clock()) / 1000)}초 뒤 시작`); } return; }
      I?.classList.remove('on'); if (app.state === 'play' && app.bld.current !== 1) return this.end(); this.lastT = performance.now(); const now = this.clock(), pop = $('evp356'); if (pop?.classList.contains('show')) pop.click();   // 게임 중에 뜬 안내 창은 닫아 둠
      if (this.mode === 'net' && !this.S) { if (now > this.go && this.amBoss() || now > this.go + 5000 && [...this.J.keys()].sort()[0] === net.uid) this.found(this.id, this.seed, Math.max(now, this.go) + 600); else if (now > this.go + 12000) { ui.toast('게임을 시작하지 못했어요'); return this.end(); } }
      if (this.S && this.S.ph === 'run') { if (this.amBoss()) this.referee(dt); else this.boss0 = this.boss(); } if (!this.on) return; if (this.S && this.st === 'run') this.body(dt); for (const r of this.rip) r.t += dt; this.rip = this.rip.filter(r => r.t < r.d);
      this.others(dt); this.world(dt); this.hud(); if (this.st === 'end' && performance.now() > this.endT) this.results();
    },
    /* 카메라가 따라갈 곳: 갇힌 동안 친구 시점 */
    eyePos() { return this.on && this.eye ? this.rm(this.eye)?.root.position || (this.eye = null) : null; }
  };

  /* ══ 숨바꼭질 도구 빌려 쓰기: 게임 중에만 이쪽 규칙으로 답함 ══ */
  const wrap = (o, k, f) => { const b = o[k]; o[k] = function (...a) { return SPY.on ? f.call(this, b.bind(this), ...a) : b.apply(this, a); }; };
  wrap(HS, 'lockActive', () => true); wrap(HS, 'speedK', () => SPY.speed()); wrap(HS, 'mapHide', () => true); wrap(HS, 'draw', (b, ...a) => SPY.draw(...a)); wrap(HS, 'blockWarn', (b, m) => b((m || '게임 구역 밖으로는 나갈 수 없어요').replace(/숨바꼭질( 지정)? 구역/g, '게임 구역').replace(/숨바꼭질/g, '정탐꾼과 파수꾼')));
  wrap(HS, 'meSeeker', () => SPY.guard() && SPY.live()); wrap(HS, 'meSeeking', () => SPY.guard() && SPY.live() && K.started(SPY.S, SPY.clock())); wrap(HS, 'meCounting', () => SPY.guard() && SPY.live() && !K.started(SPY.S, SPY.clock())); wrap(HS, 'setSeekerVest', () => { });
  wrap(HS, 'radarTargets', () => K.free(SPY.S).map(id => ({ id, q: SPY.at(id), m: SPY.pose(id) })).filter(o => o.q && !/^(hide|crouch)/.test(o.m)).map(o => ({ id: o.id, x: o.q.x, z: o.q.z, mv: o.m === 'run' ? 2 : o.m === 'walk' ? 1 : 0 })));
  wrap(HS, 'tagOff', (b, r) => { const id = String(r.id).replace(/^bot450_/, ''), p = SPY.S?.P[id]; return SPY.guard() && p?.r === 's' && p.st === 'free'; }); wrap(HS, 'enforceBounds', (b, p, prev, vel, w) => { b(p, prev, vel, w); SPY.bounds(p, vel); }); wrap(PED, 'blocks', () => false);
  return SPY;
}
