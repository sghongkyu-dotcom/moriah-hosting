// v456: 배달 알바 · 편의점 알바 — 등급과 급여, 배달 부분. 집 문과 사진은 job450-home.js, 휴대폰과 길 안내는 job450-phone.js, 경고등은 job450-warn.js, 편의점은 job450-store.js.
import * as THREE from 'three';
import { Kit, fuseChibi } from './market438.js?v=466';
import { HOMES, createHome450 } from './job450-home.js?v=474';
import { createPhone450 } from './job450-phone.js?v=466';
import { bag450, pack450, packOf, wood, awning, plant, TEAL, INK } from './job450-art.js?v=466';
import { createWarn450 } from './job450-warn.js?v=466';
import { fit450, vest450, straps450, cover450 } from './job450-wear.js?v=466';
import { createDrift450 } from './job450-drift.js?v=466';
import { BOX, boxMesh } from './job450-mart.js?v=469';
import { createPlace450, dst, EM, homey, fastOf, fastEm } from './job450-place.js?v=466';
import { createStore450 } from './job450-store.js?v=494';

/* ---------- 등급: 일을 할수록 급여 배율과 하루 한도가 올라감 ---------- */
export const RANKS = [
  { n: '새내기', at: 0, k: 1, em: '🌱' }, { n: '성실 일꾼', at: 5, k: 1.15, em: '🌿' },
  { n: '베테랑', at: 15, k: 1.3, em: '⭐' }, { n: '달인', at: 40, k: 1.5, em: '👑' }
];
const PI6 = Math.PI / 5;
const rankI = n => { let i = 0; while (i + 1 < RANKS.length && n >= RANKS[i + 1].at) i++; return i; };
export const capOf = n => 200 + 20 * rankI(n);

/* ---------- 음식 · 받는 곳 ---------- */
// sp: 흔들렸을 때 얼마나 잘 쏟아지는지
const FOOD = {
  cafe: [['☕', '아메리카노 두 잔', 1.25], ['🍰', '생크림 케이크', 1.4], ['🥐', '크루아상 세트', .7], ['🧋', '딸기라떼와 스콘', 1.15], ['🥪', '샌드위치 도시락', .75]],
  mk: [['🍲', '뜨끈한 순두부찌개', 1.45], ['🥟', '손만두 한 판', .8], ['🌶️', '떡볶이와 어묵', 1.2], ['🍱', '반찬 도시락', .85], ['🍗', '시장 통닭', .7]],
  sam: [['🐔', '삼계탕 한 그릇', 1.4], ['🍜', '설렁탕', 1.45], ['🥩', '수육 한 접시', .75]],
  cho: [['🍲', '순대국밥', 1.45], ['🥩', '모둠 수육', .75], ['🌭', '찹쌀순대', .7]],
  dak: [['🍗', '매운 닭발', 1.1], ['🍙', '주먹밥 세트', .7], ['🥚', '계란찜', 1.35]],
  sushi: [['🍣', '모둠초밥', 1.1], ['🐟', '모둠회', 1], ['🍜', '우동과 초밥', 1.4]],
  bun: [['🌶️', '국물떡볶이', 1.35], ['🍙', '김밥 세 줄', .65], ['🍢', '어묵탕', 1.4]],
  ice: [['🍦', '아이스크림 한 통', .9], ['🍨', '과일 빙수', 1.4], ['🎂', '아이스크림 케이크', 1.3]],
  but: [['🧈', '버터케이크', 1.35], ['🥐', '소금빵 한 봉지', .65], ['🧁', '컵케이크 세트', 1.25]],
  caf: [['☕', '카페라떼 네 잔', 1.35], ['🧋', '바닐라라떼 두 잔', 1.25]],
  tab: [['🍚', '제육덮밥', .9], ['🍲', '된장찌개 정식', 1.4], ['🍛', '카레 도시락', 1.1]],
  bur: [['🍔', '치즈버거 세트', .95], ['🍟', '감자튀김과 콜라', 1.15]],
  man: [['🥟', '왕만두 두 판', .75], ['🍲', '만두전골', 1.45]],
  bak: [['🍞', '갓 구운 식빵', .6], ['🎂', '생크림 케이크', 1.4], ['🥖', '빵 모둠', .65]]
};
const FROM = {
  cafe: { n: '카페 모리아 픽업대', s: '카페 모리아', em: '☕', x: 1.6, z: 13.2, ry: 0, c: '#2f5a46' },
  mk: { n: '인헌시장 픽업대', s: '인헌시장', em: '🧺', x: 171.6, z: -27.4, ry: 0, c: '#b4501f' }
};
/* 동네 가게 앞의 작은 픽업대는 가게 끝쪽에 (착한손만두는 모퉁이 길을 막지 않게 반대쪽) (wx,wz: 가게 앞면의 가운데 · nx,nz: 가게가 바라보는 쪽 · w: 가게 폭) */
for (const [k, s, em, wx, wz, nx, nz, w, c] of [
  ['sam', '모리아 곰탕', '🍲', 29.7, 10.1, 0, 1, 5, '#8a4b2a'], ['cho', '초원옥', '🍲', 84.1, -47.1, 1, 0, 3.3, '#7a5a34'], ['dak', '두리닭발', '🍗', 84.1, -35.9, 1, 0, 2.5, '#a3302a'], ['sushi', '김창일스시', '🍣', 84.1, -30, 1, 0, 3.3, '#2f4a6b'],
  ['bun', '분식집', '🍢', 96, -30.1, -1, 0, 4.3, '#c2452d'], ['ice', '아이스크림 가게', '🍦', 96, -39.3, -1, 0, 4.3, '#3a86a8'], ['but', '버터드베이크샵', '🧈', 109.4, -44.2, .36, -.933, 1.9, '#a8782a'], ['caf', '카페인중독', '☕', 119.2, -47.2, -.36, .933, 3.8, '#3a3230'],
  ['tab', '작은식탁', '🍚', 151.4, -28.1, .36, -.933, 3.2, '#4f6b3a'], ['bur', 'BURGERRY', '🍔', 173.1, 1, 1, 0, 5, '#b3541e'], ['man', '착한손만두', '🥟', 173.1, -19, 1, 0, 5, '#8c6a1e'], ['bak', '수제 빵집', '🍞', 177.9, -12.4, -1, 0, 5, '#7a4b2a']
]) { const t = (w / 2 - .45) * (k === 'man' ? -1 : 1); FROM[k] = { n: s, s, em, x: wx + nx * .5, z: wz + nz * .5, ry: Math.atan2(nx, nz), c, sm: 1, px: wx + nx * .42 + nz * t, pz: wz + nz * .42 - nx * t }; }
const wh = o => o.fl ? `${o.to.n} ${o.ho}호` : o.to.n;   // 어느 집인지
const spot = F => [F.x + Math.sin(F.ry) * 1.3, F.z + Math.cos(F.ry) * 1.3];   // 음식을 받으러 서는 자리
const NOTE = {
  bell: { t: '벨을 누르고 문 앞에 놓아 주세요. 사진도 부탁드려요!', s: '벨 누르고 문 앞에', ok: ['벨 소리 듣고 바로 나왔어요. 잘 먹겠습니다!', '사진 보고 나왔어요. 고맙습니다!'] },
  hand: { t: '벨을 누르면 나갈게요. 직접 받고 싶어요!', s: '벨 누르고 직접 드리기', ok: ['고맙습니다! 추운데 고생하셨어요~', '와, 정말 빨리 오셨네요!'] },
  quiet: { t: '아기가 자고 있어요. 벨은 누르지 말고 문 앞에 놓아 주세요.', s: '벨 누르지 말고 문 앞에', ok: ['(소곤소곤) 조용히 와 주셔서 고마워요. 아기가 안 깼어요!'] }
};

/* ---------- 길: 큰길 · 골목의 갈림점을 이은 그림 (안내 화살표와 거리 계산) ---------- */
const NODE = { w: [-117, 20.6], a: [-77.9, 20.6], b: [-36, 20.6], c: [0, 20.6], d: [50, 20.6], e: [88, 20.6], f: [126, 20.6], g: [174.6, 20.6], a4: [-77.9, 6], a2: [-79.3, -20], a3: [-79.3, -55], a5: [-99, -54.5], b2: [-36, 3], b3: [-34.8, -16], b6: [-35.4, -30], b5: [-39, -41], b4: [-39, -55], k1: [-20, -54.5], k0: [-6, -53.6], k5: [8, -52.2], k2: [30, -52.2], k3: [62, -52.2], k4: [87.5, -52.5], e2: [88, -20], m1: [130, -40], m2: [152, -31.5], m3: [174.6, -25], h: [174.6, -5], s: [186, -24.5] };
const EDGE = 'w-a a-b b-c c-d d-e e-f f-g g-h h-m3 a-a4 a4-a2 a2-a3 a3-a5 a3-b4 b-b2 b2-b3 b3-b6 b6-b5 b5-b4 b4-k1 k1-k0 k0-k5 k5-k2 k2-k3 k3-k4 k4-e2 e2-e k4-m1 m1-m2 m2-m3 m3-s'.split(' ').map(s => s.split('-'));
const hyp = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/* 점에서 가장 가까운 길 위의 점 */
function onRoad(p) { let best = null; for (const [i, j] of EDGE) { const a = NODE[i], b = NODE[j], dx = b[0] - a[0], dz = b[1] - a[1], u = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz))), q = [a[0] + dx * u, a[1] + dz * u], d = hyp(p, q); if (!best || d < best.d) best = { d, q, i, j }; } return best; }
export function route450(from, to) {
  const A = onRoad(from), B = onRoad(to); if (hyp(from, to) < 9 || (A.i === B.i && A.j === B.j)) return { pts: [from, ...(hyp(from, to) < 9 ? [] : [A.q, B.q]), to], len: hyp(from, A.q) + hyp(A.q, B.q) + hyp(B.q, to) };
  const D = {}, prev = {}, open = new Set(Object.keys(NODE)); for (const k of open) D[k] = 1e9; D[A.i] = hyp(A.q, NODE[A.i]); D[A.j] = hyp(A.q, NODE[A.j]);
  while (open.size) { let u = null; for (const k of open) if (u === null || D[k] < D[u]) u = k; open.delete(u); for (const [i, j] of EDGE) { const v = i === u ? j : j === u ? i : null; if (v && open.has(v)) { const d = D[u] + hyp(NODE[u], NODE[v]); if (d < D[v]) { D[v] = d; prev[v] = u; } } } }
  const end = D[B.i] + hyp(NODE[B.i], B.q) < D[B.j] + hyp(NODE[B.j], B.q) ? B.i : B.j, mid = []; for (let k = end; k; k = prev[k]) mid.unshift(NODE[k]);
  return { pts: [from, A.q, ...mid, B.q, to], len: A.d + D[end] + hyp(NODE[end], B.q) + B.d };
}

const CSS = `
body.jbOpen #toast,body.jbDoor #toast{top:max(6px,env(safe-area-inset-top));bottom:auto;padding:7px 14px}
#jbBtn{display:none;position:fixed;left:50%;bottom:222px;transform:translateX(-50%);z-index:28;border:0;border-radius:99px;padding:11px 18px;font:inherit;font-size:15px;font-weight:800;background:#1c5fa8;color:#fff;box-shadow:0 6px 18px rgba(0,0,0,.3),inset 0 0 0 2px #a9dcff;cursor:pointer;white-space:nowrap}#jbBtn.show{display:block}#jbBtn kbd{background:rgba(255,255,255,.24);border-radius:5px;padding:1px 6px;margin-left:6px;font-size:12px}body.touch #jbBtn kbd{display:none}
#jbP{display:none;position:fixed;left:50%;bottom:84px;transform:translateX(-50%);z-index:41;width:min(480px,94vw);max-height:min(76vh,640px);overflow:auto;background:#f7fbff;color:#1d2b3a;border-radius:20px;padding:16px;box-sizing:border-box;box-shadow:0 14px 40px rgba(0,0,0,.42);font-size:14px;line-height:1.5}#jbP.show{display:block}
#jbP h3{margin:0 40px 4px 0;font-size:18px;font-weight:900;color:#154a85}#jbP .x{position:absolute;right:12px;top:12px;width:34px;height:34px;border:0;border-radius:50%;background:#dfeaf5;color:#2f4a66;font-size:15px;font-weight:900;cursor:pointer}
#jbP .say{background:#fff;border-radius:4px 14px 14px 14px;padding:9px 12px;margin:8px 0 10px;box-shadow:0 2px 8px rgba(20,60,110,.1)}#jbP .sub{font-size:12.5px;color:#5d7186}
#jbP button{font:inherit}#jbP button:disabled{opacity:.4;cursor:default}#jbP .row{display:flex;gap:8px;margin-top:12px}#jbP .row button{flex:1;border:0;border-radius:99px;padding:11px;font-weight:800;background:#dfeaf5;color:#2f4a66;cursor:pointer}#jbP .row button.pri{background:#1c5fa8;color:#fff}
.jbR{display:flex;align-items:center;gap:11px;background:#fff;border-radius:14px;padding:9px 11px;margin-top:8px;box-shadow:0 1px 5px rgba(20,60,110,.12)}.jbR>.em{font-size:28px;width:36px;text-align:center;flex:none}.jbR>div{flex:1;min-width:0}.jbR b{font-size:15px}.jbR small{display:block;font-size:12.5px;color:#5d7186}.jbR button{border:0;border-radius:99px;padding:9px 15px;font-size:14px;font-weight:800;background:#1c5fa8;color:#fff;cursor:pointer;white-space:nowrap}
.jbV{display:grid;grid-template-columns:repeat(4,1fr);gap:7px;margin-top:8px}.jbV button{border:2px solid transparent;border-radius:14px;background:#fff;padding:8px 2px;font-weight:800;font-size:13px;color:#1d2b3a;cursor:pointer;box-shadow:0 1px 5px rgba(20,60,110,.12)}.jbV button.on{border-color:#1c5fa8;background:#e6f2ff}.jbV i{display:block;font-style:normal;font-size:24px}
.jbC{display:flex;flex-direction:column;gap:8px}.jbC button{border:0;border-radius:14px;padding:13px;font-size:15px;font-weight:800;background:#fff;color:#1d2b3a;box-shadow:0 1px 6px rgba(20,60,110,.16);cursor:pointer;text-align:left}
#jbP .star{text-align:center;font-size:36px;letter-spacing:4px;margin:4px 0}#jbP .star i{font-style:normal;opacity:.22;filter:grayscale(1)}#jbP .sum{text-align:center;font-size:18px;font-weight:900;color:#154a85;margin:6px 0}
.jbG{background:#fff;border-radius:12px;padding:8px 11px;margin-top:8px;font-size:12.5px}.jbG i{display:block;height:7px;border-radius:9px;background:#dfeaf5;overflow:hidden;margin-top:5px}.jbG i b{display:block;height:100%;background:#2f8fe0;border-radius:9px}
.rkB{display:block;width:100%;margin-top:8px;border:0;border-radius:99px;padding:9px;background:#d98b1e;color:#fff;font-weight:900;font-size:13.5px;cursor:pointer}.jbW{display:flex;gap:7px;margin:8px 0}.jbW button{flex:1;border:0;border-radius:99px;padding:8px;font-weight:800;background:#dfeaf5;color:#2f4a66;cursor:pointer}#jbP .jbW .on{background:#1c5fa8;color:#fff}
.jbL{display:flex;align-items:center;gap:9px;background:#fff;border-radius:11px;padding:8px 12px;margin-top:5px}.jbL span{width:26px;text-align:center;font-weight:900}.jbL b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.jbL small{color:#5d7186}.jbL em{font-style:normal;font-weight:900;color:#154a85}.jbL.me{background:#fff3c4}.jbFs{display:flex;justify-content:space-between;background:#fff0dc;color:#a34a10;font-weight:900;border-radius:11px;padding:8px 12px;margin-top:8px}#jbRk:empty{display:none}#jbP .hero .pt{text-align:center;font-weight:800;font-size:13.5px;margin-top:2px}#jbRk{margin-top:8px;font-size:13px;background:#e6f2ff;border-radius:11px;padding:7px 12px}
.jbT{width:100%;border-collapse:collapse;font-size:13.5px}.jbT td{padding:3px 2px}.jbT td:last-child{text-align:right;font-weight:800}
#jbH{display:none;position:fixed;left:14px;top:148px;z-index:26;width:214px;box-sizing:border-box;background:rgba(16,32,52,.9);color:#eaf4ff;border-radius:14px;padding:11px 13px;box-shadow:0 8px 22px rgba(0,0,0,.32);font-size:13px;line-height:1.45}#jbH.show{display:block}
#jbH b.t{display:block;font-size:14.5px;font-weight:900;margin-right:22px}#jbH .q{position:absolute;right:7px;top:7px;border:0;background:none;color:#8fb0cf;font-size:14px;font-weight:900;cursor:pointer;padding:5px}#jbH .l{display:flex;justify-content:space-between;gap:8px;margin-top:6px;font-weight:700}#jbH .l span:last-child{font-variant-numeric:tabular-nums;font-weight:900}
#jbH .bar{height:7px;border-radius:9px;background:rgba(255,255,255,.18);overflow:hidden;margin-top:3px}#jbH .bar i{display:block;height:100%;background:#54c878;border-radius:9px}#jbH .bar.mid i{background:#f2b52e}#jbH .bar.low i{background:#ef5a42}
#jbH .n{margin-top:7px;background:rgba(255,255,255,.1);border-radius:9px;padding:6px 8px;font-size:12.5px}#jbH .ph{margin-top:8px;width:100%;border:0;border-radius:99px;padding:8px;background:#2f8fe0;color:#fff;font:inherit;font-size:12.5px;font-weight:800;cursor:pointer}
#jbH.hit{animation:jbhit .4s}@keyframes jbhit{25%{transform:translateX(-7px)}50%{transform:translateX(6px)}75%{transform:translateX(-4px)}}
.jbTag{background:#1c5fa8!important;color:#fff!important;font-weight:800}
@media (max-width:1100px){body.jbOn #where{visibility:hidden}#jbH{left:max(12px,env(safe-area-inset-left));top:calc(12px + env(safe-area-inset-top));width:184px;font-size:12px;padding:8px 10px}#jbH b.t{font-size:12.5px}#jbH .n{font-size:11.5px;padding:4px 7px}#jbH .ph{padding:6px;margin-top:6px}}
@media (max-height:480px){#jbP{bottom:8px;max-height:95vh}#jbBtn{bottom:120px}}
@media (prefers-reduced-motion:reduce){#jbH.hit{animation:none}}`;

export function createJob450(D) {
  const { app, scene, $, ui, WAL, INV, CLN, RA, RIDE, RIDE416, THR427, MMAP, dayKey, makeChibi, animChibi, custLook, makeBubble, CSS2DObject, busy, groundY, IS_TOUCH } = D;
  const pick = a => a[Math.random() * a.length | 0], clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mmss = s => { s = Math.max(0, Math.ceil(s)); return `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`; };
  const josa = (s, a, b) => { const c = s.charCodeAt(s.length - 1) - 0xAC00; return s + (c >= 0 && c % 28 ? a : b); };
  const LOOK = { cup: false, beanie: null, cap: null, suit: false, bible: false };
  const J = {
    NOTE, LOOK, pick, clamp, mmss, josa, rankI, open: '', near: null, t: 0, uiT: 0, npc: [], order: null, offer: null, ct: 0, ready: false, on: false, veh: '', res: null, offers: null, built: false,

    /* ---------- 기록 · 등급 · 급여 ---------- */
    save() { return INV.d.jb ||= { dl: 0, cv: 0, perf: 0 }; },
    rank(k) { return RANKS[rankI(this.save()[k] || 0)]; },
    cap(k) { return k === 'dlf' ? 80 + 20 * rankI(this.save().dl || 0) : capOf(this.save()[k] || 0); },   // dlf: 빨리 도착한 보너스는 배달 급여와 따로 하루 한도를 셈
    used(k) { const a = WAL.d.act || {}; return a[k + 'D'] === dayKey() ? a[k] || 0 : 0; },
    pay(k, n, why) { const a = WAL.d.act, cap = this.cap(k); if (a[k + 'D'] !== dayKey()) { a[k + 'D'] = dayKey(); a[k] = 0; } const v = Math.min(Math.round(n), cap - a[k]); if (v > 0) WAL.act(k, v, cap, why); return Math.max(0, v); },
    /* 일한 횟수 올리기 — 등급이 오르면 알려 줌 */
    work(k, n = 1) { const S = this.save(), a = rankI(S[k] || 0); S[k] = (S[k] || 0) + n; const b = rankI(S[k]); INV.save(); if (S[k] >= 5) INV.badge(k === 'dl' ? 'rider' : 'cvs'); return b > a ? RANKS[b] : null; },
    rankBox(k) { const n = this.save()[k] || 0, i = rankI(n), R = RANKS[i], N = RANKS[i + 1], u = k === 'dl' ? '건' : '명'; return `<div class="jbG">${R.em} <b>${R.n}</b> · 급여 ×${R.k} · 하루 한도 ${capOf(n)}${N ? `<br>${N.em} ${N.n}까지 ${N.at - n}${u} 남았어요 (급여 ×${N.k})<i><b style="width:${(n - R.at) / (N.at - R.at) * 100}%"></b></i>` : '<br>가장 높은 등급이에요!'}${k === 'dl' ? `<button class="rkB" data-rk="1">🏆 배달 실적 랭킹 보기</button>` : ''}</div>`; },
    capNote(k) { return `오늘 받은 급여 ${this.used(k)} / ${this.cap(k)} 달란트${k === 'dl' ? ` · ⚡ 빠른 도착 ${this.used('dlf')} / ${this.cap('dlf')}` : ''}`; },

    /* ---------- 소리 ---------- */
    snd(k) { try { const ac = RA.ac(); if (!ac) return; const t = ac.currentTime, T = (f, o, d, y = 'triangle', v = .07) => RA.tone(f, t + o, d, y, v);
      if (k === 'beep') T(1480, 0, .09, 'square', .035); else if (k === 'no') { T(210, 0, .16, 'sawtooth', .05); T(165, .13, .2, 'sawtooth', .05); } else if (k === 'coin') { T(990, 0, .1); T(1480, .07, .25); } else if (k === 'call') { T(784, 0, .12); T(1046, .13, .2); } else if (k === 'bell') { T(659, 0, .25, 'sine', .14); T(523, .24, .4, 'sine', .14); } else if (k === 'knock') for (const o of [0, .17, .34]) T(190, o, .07, 'sine', .22); else if (k === 'warn1') { T(880, 0, .1, 'triangle', .08); T(880, .16, .1, 'triangle', .08); } else if (k === 'warn2') T(1175, 0, .14, 'square', .03); else if (k === 'back') T(1050, 0, .32, 'square', .02); else if (k === 'put') T(520, 0, .07); else if (k === 'snap') { T(2100, 0, .03, 'square', .05); T(1300, .06, .04, 'square', .05); } else if (k === 'win') [523, 659, 784, 1046].forEach((f, i) => T(f, i * .11, .35)); else if (k === 'spill') { T(300, 0, .1, 'sine', .1); T(190, .09, .22, 'sine', .1); } } catch (_) {} },

    /* ---------- 사람 · 물건 ---------- */
    gy(x, z, y) { return this.home?.st.on ? this.home.st.gy(x, z, y) : this.vis?.apt.on ? this.vis.apt.Y : groundY(x, z, y); },
    person(i, x, z, ry, o = {}, y) { const m = fuseChibi(makeChibi(Object.assign({}, custLook(i), LOOK, o))); m.position.set(x, y ?? this.gy(x, z), z); m.rotation.y = ry; scene.add(m); return { m, c: m.userData.chibi, x, z, ry, bub: makeBubble(m, 1.95) }; },
    gone(n) { if (!n) return; n.m.traverse(o => { if (o.isCSS2DObject) o.element.remove(); if (o.isMesh && o.userData.cln) o.geometry.dispose(); }); n.m.removeFromParent(); },
    tag(m, y, txt) { const el = document.createElement('div'); el.className = 'tag jbTag'; el.textContent = txt; const t = new CSS2DObject(el); t.position.y = y; m.add(t); return t; },
    turn(n, ry, dt) { const d = ry - n.m.rotation.y; n.m.rotation.y += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 6); },

    /* 픽업대: 선반 · 보온 가방 · 차양 · 안내원 */
    build() { if (this.built || !app.ext?.zonesDone || !app.world) return; this.built = true; const G = this.g = new THREE.Group(); G.name = 'job450'; scene.add(G); this.st = {};
      this.stands(G);
      for (const k of ['cafe', 'mk']) { const F = FROM[k], g = new THREE.Group(), y = this.gy(F.x, F.z); g.position.set(F.x, y, F.z); g.rotation.y = F.ry; G.add(g); const K = new Kit(), st = { k: 's' };
        K.rb(1.72, .07, .5, INK, 0, .035, -.01, { q: .01 }); wood(K, 1.64, .72, .44, F.c, 0, .43, 0, 5).rb(1.82, .05, .6, '#d2a873', 0, .845, .02, { q: .018 }).rb(1.8, .014, .58, '#e6c592', 0, .872, .02, { q: .006 }).rb(1.56, .3, .03, '#e9d8b8', 0, .36, .215, { q: .01 });
        for (const x of [-.84, .84]) K.cyl(.024, .024, 2.36, '#d9dee2', x, 1.18, -.2, st).cyl(.045, .05, .04, '#aab2ba', x, .02, -.2, st).add(new THREE.SphereGeometry(.036, 12, 10), '#ffd27a', x, 2.39, -.2, { k: 'g' }); K.rb(1.72, .04, .04, '#d9dee2', 0, 2.34, -.2, st); awning(K, 1.96, 1.0, 2.4, -.24, F.c, 8);
        K.rb(1.5, .03, .24, '#c79f70', 0, 1.62, -.17, { q: .008 }); for (let i = 0; i < 4; i++) K.rb(.17, .15 + i % 2 * .05, .13, i % 2 ? '#c99a63' : '#fbf6ea', -.52 + i * .3, 1.71 + i % 2 * .025, -.17, { q: .014 }).rb(.06, .035, .004, '#e0803a', -.52 + i * .3, 1.71, -.103, { q: .001 });
        for (const x of [-.63]) K.rb(.33, .28, .28, x < -.4 ? TEAL : '#e8623a', x, 1.02, -.02, { q: .035 }).rb(.336, .05, .286, x < -.4 ? '#0f6f80' : '#b8431f', x, 1.13, -.02, { q: .02 }).rb(.334, .02, .284, '#f4f6f8', x, .95, -.02, { q: .004 }).rb(.12, .022, .03, INK, x, 1.175, -.02, { q: .009 });
        K.cyl(.045, .052, .012, INK, .72, .885, .14).add(new THREE.SphereGeometry(.04, 14, 8, 0, 7, 0, 1.57), '#e8c25a', .72, .892, .14, st).cyl(.006, .006, .02, '#e8c25a', .72, .938, .14, st); plant(K, -1.12, .12, 1.15, F.c); plant(K, 1.12, .12, 1.15, F.c, 1);
        for (let i = 0; i < 6; i++) K.add(new THREE.SphereGeometry(.026, 10, 8), '#fff0c0', -.75 + i * .3, 2.06 - Math.sin(i * PI6) * .06, .32, { k: 'g' });
        K.bake(g);
        const t = D.canvasTex(768, 128, (c, w, h) => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, w, h); c.fillStyle = F.c; c.fillRect(0, 0, w, 9); c.fillRect(0, h - 9, w, 9); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 62px "Noto Sans KR","Malgun Gothic",sans-serif'; c.fillText(`배달 픽업 · ${F.s}`, w / 2, h / 2 + 3, w - 40); }), sg = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .25), D.nightGlow(new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, roughness: .7 }), .12, .75)); sg.position.set(0, .36, .234); g.add(sg);
        const n = this.st[k] = this.person(k === 'cafe' ? 8 : 5, F.x + Math.sin(F.ry) * -.62, F.z - Math.cos(F.ry) * .62, F.ry, { apron: F.c, headband: k === 'mk' ? '#fff3d6' : null, dress: false, tie: null }); G.add(n.m); this.tag(n.m, 1.62, k === 'cafe' ? '🛵 배달 알바 · 카페 모리아' : '🛵 배달 알바 · 인헌시장'); this.npc.push(n);
        const s = Math.abs(Math.sin(F.ry)) > .7; app.ext.colliders.push({ x1: F.x - (s ? .8 : .9), x2: F.x + (s ? .5 : .9), z1: F.z - .85, z2: F.z + .32 }); }
      // 도착 표시: 바닥 고리 + 빛기둥 · 길 안내 화살표
      const B = this.beacon = new THREE.Group(), flat = t => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -40 })); m.userData.noAO = true; (this.pad ||= new THREE.Group()).add(m); return m; };
      this.disc = flat(D.canvasTex(256, 256, (c, w) => { const q = c.createRadialGradient(128, 128, 10, 128, 128, 126); q.addColorStop(0, 'rgba(255,255,255,.62)'); q.addColorStop(.42, 'rgba(255,255,255,.16)'); q.addColorStop(.72, 'rgba(255,255,255,.3)'); q.addColorStop(.8, 'rgba(255,255,255,.95)'); q.addColorStop(.86, 'rgba(255,255,255,.95)'); q.addColorStop(.9, 'rgba(255,255,255,.2)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, w, w); })); this.disc.scale.set(2.3, 1, 2.3); this.disc.position.y = .055;
      this.ring = flat(D.canvasTex(256, 256, (c, w) => { const q = c.createRadialGradient(128, 128, 84, 128, 128, 127); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(.8, 'rgba(255,255,255,.75)'); q.addColorStop(.92, 'rgba(255,255,255,.75)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, w, w); })); this.ring.position.y = .06;
      const ct = D.canvasTex(4, 128, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(1, 'rgba(255,255,255,.3)'); c.fillStyle = q; c.fillRect(0, 0, w, h); }), col = this.col = new THREE.Mesh(new THREE.CylinderGeometry(.42, .5, 7, 28, 1, true), new THREE.MeshBasicMaterial({ map: ct, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); col.position.y = 3.5; col.userData.noAO = true; B.add(col);
      // 지도 핀: 둥근 머리 + 뾰족한 끝 + 앞뒤 그림
      const P = this.pin = new THREE.Group(), prof = []; for (let i = 0; i <= 22; i++) { const u = i / 22, a = u * 2.05; prof.push(u < 1 ? new THREE.Vector2(Math.sin(a) * .34, .62 + Math.cos(a) * .34) : new THREE.Vector2(.0, 0)); } prof.reverse(); this.pinM = D.nightGlow(new THREE.MeshStandardMaterial({ color: '#ff5a3c', emissive: '#ff5a3c', roughness: .22 }), .22, .6); const pm = new THREE.Mesh(new THREE.LatheGeometry(prof, 30), this.pinM); pm.scale.z = .62; pm.castShadow = true; P.add(pm);
      const face = e => new THREE.MeshBasicMaterial({ transparent: true, map: D.canvasTex(128, 128, c => { c.fillStyle = '#fff'; c.beginPath(); c.arc(64, 64, 62, 0, 7); c.fill(); c.font = '74px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(e, 64, 70); }) }); this.face = [face('🍱')]; this.mkFace = face; this.faces = {}; this.pinF = [1, -1].map(s => { const f = new THREE.Mesh(new THREE.CircleGeometry(.215, 28), this.face[0]); f.position.set(0, .63, s * .214); if (s < 0) f.rotation.y = Math.PI; P.add(f); return f; }); B.add(P, this.pad); B.visible = false; G.add(B);
      this.home.build(G); this.phone.build(G); this.dish = {};
      this.store.build(G); },

    /* 동네 가게 앞 작은 픽업대: 보온 가방을 올린 받침 + 가게 이름 (모두 합쳐 두 번에 그림) */
    stands(G) { const L = Object.values(FROM).filter(F => F.sm), K = new Kit(), n = L.length, P = [], U = [], I = [], M = new THREE.Matrix4(), v = new THREE.Vector3();
      L.forEach((F, i) => { const y = this.gy(F.px, F.pz); K.M = M.makeRotationY(F.ry).setPosition(F.px, y, F.pz).clone(); K.rb(.72, .3, .42, INK, 0, -.09, 0, { q: .01 }); wood(K, .7, .74, .4, F.c, 0, .43, 0, 5).rb(.8, .045, .48, '#d2a873', 0, .855, .01, { q: .016 }).rb(.78, .014, .46, '#e6c592', 0, .882, .01, { q: .006 }).rb(.66, .6, .03, '#e9d8b8', 0, .43, .2, { q: .012 });
        for (const x of [-.34, .34]) K.cyl(.016, .016, 1.14, '#d9dee2', x, 1.42, -.15, { k: 's' }); K.rb(.72, .03, .03, '#d9dee2', 0, 1.97, -.15, { k: 's' }); awning(K, .86, .62, 2.02, -.18, F.c, 5); K.cyl(.004, .004, .16, INK, 0, 1.86, .06).add(new THREE.SphereGeometry(.05, 14, 10), '#ffe2a0', 0, 1.75, .06, { k: 'g' }).cyl(.03, .052, .03, INK, 0, 1.8, .06);
        K.rb(.22, .19, .2, TEAL, -.22, .985, -.04, { q: .026 }).rb(.226, .035, .206, '#0f6f80', -.22, 1.06, -.04, { q: .014 }).rb(.224, .014, .204, '#f4f6f8', -.22, .94, -.04, { q: .003 }).rb(.08, .016, .02, INK, -.22, 1.09, -.04, { q: .006 });
        for (const [a, b] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { v.set(a * .305, .15 + b * .56, .2165).applyMatrix4(K.M); P.push(v.x, v.y, v.z); U.push((a + 1) / 2, 1 - (i + 1 - b) / n); } const o = i * 4; I.push(o, o + 1, o + 2, o, o + 2, o + 3);
        const c = Math.abs(Math.cos(F.ry)), s = Math.abs(Math.sin(F.ry)), hx = c * .33 + s * .2, hz = s * .33 + c * .2; app.ext.colliders.push({ x1: F.px - hx, x2: F.px + hx, z1: F.pz - hz, z2: F.pz + hz }); });
      K.M = null; K.bake(G); const t = D.canvasTex(320, 288 * n, (c, w) => L.forEach((F, i) => { const y = i * 288; c.fillStyle = '#fffaf0'; c.fillRect(0, y, w, 288); c.fillStyle = F.c; c.fillRect(0, y, w, 88); c.textAlign = 'center'; c.textBaseline = 'middle'; const f = p => `900 ${p}px "Noto Sans KR","Malgun Gothic",sans-serif`; c.fillStyle = '#fff'; c.font = f(50); c.fillText('배달 픽업', w / 2, y + 47); c.font = '96px sans-serif'; c.fillStyle = '#000'; c.fillText(F.em, w / 2, y + 152); c.fillStyle = F.c; c.font = f(44); c.fillText(F.s, w / 2, y + 246, w - 24); }));
      t.anisotropy = 4; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); G.add(new THREE.Mesh(g, D.nightGlow(new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, roughness: .7 }), .1, .7))); },
    /* 받을 음식이 픽업대 위에서 기다림 */
    serve(o) { if (this.dishOn) { this.dishOn.removeFromParent(); this.dishOn = null; } if (!o) return; const F = o.F, k = packOf(o.f[1]), m = this.dish[k] ||= pack450(k), x = F.sm ? F.px : F.x, z = F.sm ? F.pz : F.z, s = F.sm ? .13 : .52; m.position.set(x + Math.cos(F.ry) * s + Math.sin(F.ry) * .05, this.gy(x, z) + (F.sm ? .905 : .875), z - Math.sin(F.ry) * s + Math.cos(F.ry) * .05); m.rotation.y = F.ry; this.g.add(m); this.dishOn = m; },
    /* 콜을 받으면 그 가게 직원이 가게 앞에 나와서 기다림 (한 번에 한 사람) */
    clerk(k) { const a = this.ck; if (a) { this.npc.splice(this.npc.indexOf(a), 1); this.st[a.k] = null; this.gone(a); this.ck = null; } const F = FROM[k]; if (!F?.sm) return; const n = this.person(3 + Object.keys(FROM).indexOf(k), F.x, F.z, F.ry, { apron: F.c, dress: false, tie: null }); n.k = k; this.g.add(n.m); this.tag(n.m, 1.62, `${F.em} ${F.s}`); this.npc.push(n); this.st[k] = this.ck = n; },

    /* ---------- 손에 드는 것(다른 사람에게도 보임): dlb 음식 든 가방 · dle 빈 가방 · cvs 스캐너와 조끼 ---------- */
    code() { return this.on ? this.order?.got && !this.home.put && !this.home.given ? 'dlb' : 'dle' : this.store.on ? this.store.held.length ? 'cvb' + this.store.held.map(b => b.k).join('') : 'cvs' : ''; },
    prop(id) { const g = new THREE.Group(); this.geo ||= {}; const mk = (k, f) => { const c = this.geo[k] ||= f().bake(new THREE.Group()); return c.clone(); };
      if (id === 'cvs') { g.userData.gun = mk('gun', () => new Kit().box(.05, .045, .1, '#2b3138', 0, .05, .02).box(.034, .09, .035, '#3a424b', 0, 0, -.01, { r: [.25, 0, 0] }).box(.044, .03, .006, '#ff3b30', 0, .05, .072)); g.add(g.userData.gun); }
      else if (id.startsWith('cvb')) { const B = g.userData.box = new THREE.Group(); let y = 0; for (const k of id.slice(3, 5)) if (BOX[k]) { const b = boxMesh(D, k); b.position.y = y; y += b.userData.h; B.add(b); } g.add(B); }   // v463: 물류 상자를 안고 걷기
      else g.add(g.userData.bag = bag450(D, id === 'dlb'));
      if (id === 'dlb') g.userData.lamp = this.warn.lamp(g.userData.bag);
      return g; },
    pose(c, m, h, obj) { const U = obj.userData; if (U.lamp && h === app.player.hand) this.warn.glow(U.lamp); const V = U.bag && c.rideV?.parent && c.rideK !== 'kick' ? c.rideV : null, to = V || c.bodyG; if (obj.parent !== to) to.add(obj);
      if (U.bag) { if (V) { if (U.strap) U.strap.visible = false; } else { const f = this.wear(c, obj, 'strap'); cover450(obj, c, 'bag'); U.bag.position.set(0, .335, -f.R * f.sz - .152 - (c._eq?.scape ? .05 : 0)); } if (!V) ; else if (c.rideK === 'scoot') U.bag.position.set(0, .525, -.47); else { U.bag.scale.setScalar(.82); U.bag.position.set(0, .36, -.38); } if (!V) U.bag.scale.setScalar(.92); else if (c.rideK === 'scoot') U.bag.scale.setScalar(1); } if (U.gun) { const A = c.arms[0]; A.rotation.x = -.9; this.wear(c, obj, 'vest'); cover450(obj, c, 'vest'); A.updateMatrix(); U.gun.position.set(0, -.23, .035).applyMatrix4(A.matrix); U.gun.rotation.set(-.2, 0, 0); } if (U.box) { const f = this.wear(c, obj, 'vest'); cover450(obj, c, 'vest'); c.arms[0].rotation.x = c.arms[1].rotation.x = -1.15; U.box.scale.setScalar(.78); U.box.position.set(0, .2, f.R * f.sz + .19); } },
    /* 몸 모양이나 잠바가 바뀌면 조끼 · 어깨끈을 그 몸에 맞는 것으로 바꿔 입기 */
    wear(c, obj, k) { const U = obj.userData, f = fit450(c); if (U[k]?.userData.k !== f.k) { U[k]?.removeFromParent(); obj.add(U[k] = k === 'vest' ? vest450(D, c) : straps450(c)); } U[k].visible = true; return f; },
    hand() { const pl = app.player, h = pl.hand, mine = h && h.t === 'prop' && /^(dl|cv)/.test(h.id), id = this.code(); if (!id) { if (mine) pl.setHand(null); return; } if (mine ? h.id !== id : !h || h.auto) pl.setHand({ t: 'prop', id }); },
    free() { const h = app.player.hand; if (h && !h.auto && !(h.t === 'prop' && /^(dl|cv)/.test(h.id))) { ui.toast('손에 든 것을 먼저 정리해 주세요'); return false; } return true; },

    /* ---------- 배달 ---------- */
    /* 콜 하나: 동네 가게 가운데 한 곳 (가까울수록 자주, 방금 다녀온 가게는 빼고) */
    shop() { const p = app.player.pos, L = Object.keys(FROM).filter(k => k !== this.lastK && k !== this.lastNk).map(k => ({ k, w: 1 / (25 + route450([p.x, p.z], spot(FROM[k])).len) })); let r = Math.random() * L.reduce((a, o) => a + o.w, 0); return (L.find(o => (r -= o.w) <= 0) || L[0]).k; },
    roll(k) { k ||= this.shop(); const F = FROM[k], S = spot(F), p = app.player.pos, d0 = route450([p.x, p.z], S).len, T = this.place.next(t => route450(S, [t.x, t.z]).len, this.save().dl < 2), f = pick(FOOD[k]), w = T.w, sd = Math.random() < .5 ? 0 : 1, fl = T.fl, base = 12 + T.d / 14 + d0 / 30 + (fl ? fl * 2 - 1 : 0);
      return { k, F, to: T.t, d: T.d, fl, sd, ho: fl ? fl * 100 + sd + 1 : 0, f, w, note: T.note, T: Math.round((T.d / 5.4 + 28 + (fl ? 10 + (fl - 1) * 9 : 0)) / 5) * 5, base: Math.round(base) }; },
    start(k) { const b = busy(); if (b) return ui.toast(b); if (this.store.on) return ui.toast('편의점 근무를 먼저 마쳐 주세요'); if (!this.free()) return; this.on = true; this.streak = 0; this.earn = 0; this.offer = null; this.ready = false; this.atK = k; document.body.classList.add('jbOn'); this.snd('call'); this.show('list'); },
    ride(v) { if (v === (RIDE.k || '')) return; if (this.home.st.on) return ui.toast('건물 밖에서 탈 수 있어요'); if (RIDE.k) { if (RIDE.C) return ui.toast('차에서 내린 뒤에 골라 주세요'); RIDE.off(true); } if (v) { if (app.world.inside(app.player.pos.x, app.player.pos.z)) return ui.toast('건물 밖에서 탈 수 있어요'); RIDE.sk = TEAL; RIDE.rentFoot(v, true); RIDE.sk = undefined; } this.veh = v; this.show(this.open); },
    /* 콜 켜기 → 잠시 뒤 휴대폰이 울림 */
    wait(t) { this.ready = true; this.ct = t; this.close(); this.uiT = 0; },
    ringing(dt) { if (!this.ready || this.order || this.home.on) return; if (this.open === 'call') { const a = Math.floor(this.ct); this.ct -= dt; this.phone.ring(this.ct); if (this.ct > 9 && Math.floor(this.ct) !== a && a % 2) this.snd('call'); if (this.ct <= 0) this.skip('콜이 지나갔어요 · 다음 콜을 기다려요'); return; }
      if (this.open || app.menuOpen || (this.ct -= dt) > 0) return; this.offer = this.roll(); this.ct = 15; this.snd('call'); try { navigator.vibrate?.([200, 100, 200]); } catch (_) {} this.show('call'); },
    skip(t) { this.lastNk = this.offer?.k; this.offer = null; this.wait(2 + Math.random() * 2); ui.toast(t); },
    take() { const o = this.offer; if (!o || this.order) return; this.offer = null; this.order = Object.assign(o, { got: 0, cond: 100, t: 0, hits: 0, at: 0 }); this.lastNk = ''; this.clerk(o.k); this.serve(o); this.close(); this.snd('beep'); this.aim(); this.uiT = 0; ui.toast(`📱 콜을 받았어요 · ${o.F.n}에서 ${o.f[0]} ${josa(o.f[1], '을', '를')} 받아 주세요`); },
    /* 다음 목적지 (픽업대 또는 받는 곳) */
    goal() { const o = this.order; const S = this.home.st; return !o ? this.vis?.goal() || null : o.got && S.on ? { x: o.D.x, z: o.D.z, y: o.D.y, n: `${o.ho}호`, e: '🏠' } : o.got ? { x: o.to.x, z: o.to.z, n: dst(o), e: o.to.em || EM[o.to.k] } : { x: spot(o.F)[0], z: spot(o.F)[1], n: o.F.n, e: o.F.em }; },
    aim() { const G = this.goal(); if (MMAP.tgt?.jb) MMAP.tgt = null; this.phone.rt = 0; if (G) MMAP.tgt = { ...G, c: '#1c5fa8', jb: 1 }; this.beacon.visible = !!G; if (G) { this.beacon.position.set(G.x, G.y ?? this.gy(G.x, G.z), G.z); { const h = (x, z) => this.gy(G.x + x, G.z + z, this.beacon.position.y + 1), s = .9; this.pad.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3((h(-s, 0) - h(s, 0)) / s / 2, 1, (h(0, -s) - h(0, s)) / s / 2).normalize()); this.pad.position.y = Math.max(0, (h(-s, 0) + h(s, 0) + h(0, -s) + h(0, s)) / 4 - this.beacon.position.y); } const got = !this.order || !!this.order.got, c = got ? '#2f8bff' : '#ff6a35'; this.pinM.color.set(c); this.pinM.emissive.set(c); for (const m of [this.disc, this.ring, this.col]) m.material.color.set(got ? '#4fa6ff' : '#ff9a55'); for (const f of this.pinF) f.material = got ? this.faces[this.goal().e] ||= this.mkFace(this.goal().e) : this.face[0]; } if (!G) this.phone.off(); },
    get() { const o = this.order; if (!o || o.got) return; o.got = 1; o.t = o.T; this.cn = THR427.cn; this.snd('put'); this.lastK = o.k; this.warn.off(); const n = this.st[o.k]; this.serve(); n.giveT = 1; n.bub.say(pick(['조심히 다녀오세요~ 쏟아지지 않게!', '맛있게 만들었어요. 잘 부탁해요!']));
      this.home.ready(o); this.aim(); this.uiT = 0; this.show(''); ui.toast(`${o.f[0]} 받았어요 · 받는 분: "${this.place.note(o).t}"`); },
    /* 음식이 흔들림 */
    shake(n, why) { const o = this.order; if (!o?.got) return; n *= o.f[2]; const a = o.cond; o.cond = Math.max(0, o.cond - n); if (n < 5) return; o.hits++; this.warn.hit(why ? why.split('!')[0] : '크게 흔들렸어요'); this.snd('spill'); const H = $('jbH'); H.classList.remove('hit'); void H.offsetWidth; H.classList.add('hit'); const p = app.player.pos; try { CLN.puff(p.clone().setY(p.y + .9), 9, '#e8b04a', .5, .16, .9); } catch (_) {} app.player.bubble?.say(o.cond <= 0 ? '아이고, 다 쏟아졌네…' : o.cond < 50 ? '으악, 음식이 쏟아졌어!' : '앗, 음식이 흔들렸어!'); if (why) ui.toast(`${o.f[0]} ${why} · 음식 상태 ${Math.round(a)} → ${Math.round(o.cond)}`); },
    watch(dt) { const o = this.order; if (!o?.got || o.at || !RIDE.foot()) { this.wasF = 0; return; } const F = RIDE416.F, T = THR427;
      if (F && !this.wasF) this.shake(24, '꽈당! 음식이 쏟아졌어요'); else if (T.cn !== this.cn && F && this.wasF) this.shake(10, '또 부딪혔어요'); this.wasF = F ? 1 : 0; this.cn = T.cn;
      if (T.scr > .3) this.shake(7 * dt); if (T.dr && !this.drift.safe && this.drift.d) this.shake(12 * dt); if (T.bump > .45 && !this.bmp) { this.bmp = 1; this.shake(1.5); } else if (!(T.bump > .45)) this.bmp = 0; },
    line(o, right) { const late = o.t <= 0; return o.cond < 40 ? '어머, 많이 쏟아졌네요… 다음엔 천천히 와 주세요.' : !right ? this.place.miss(o) || { hand: '직접 받고 싶었는데… 그래도 고마워요.', quiet: '아기가 깼어요… 다음엔 부탁을 한 번만 봐 주세요.', bell: '벨이 안 울려서 이제 봤어요. 그래도 고마워요!' }[o.note] : late ? '조금 늦었지만 잘 왔네요. 고마워요!' : pick(this.place.note(o).ok); },
    give(right, line, shot) { const o = this.order, S = this.save(); if (!o?.got) return; const late = o.t <= 0, R = this.rank('dl'), cond = o.cond / 100, base = Math.round(o.base * Math.max(.3, cond)), tip = late || o.cond < 40 ? 0 : fastOf(o), good = right ? 4 : 0, neat = o.cond >= 95 ? 4 : 0, pic = shot?.q > 1 ? 3 : 1, cut = late ? Math.round(base * .2) : 0, dri = o.db || 0;
      const sum = Math.round((base - cut + good + neat + pic + dri) * R.k), star = 1 + (o.cond >= 70 ? 1 : 0) + (!late && right && o.cond >= 90 ? 1 : 0), got0 = this.pay('dl', sum, `🛵 ${dst(o)} 배달`), fast = tip ? this.pay('dlf', tip, `⚡ ${dst(o)} 빠른 배달`) : 0, got = got0 + fast, pt = this.place.add(star, tip), up = o.cond >= 30 ? this.work('dl') : null; if (star === 3) { S.perf = (S.perf || 0) + 1; INV.save(); this.streak++; } else this.streak = 0; this.earn += got;
      this.snd(star === 3 ? 'win' : 'coin');
      this.home.leave(); this.res = { o, line, base, cut, tip, good, neat, pic, dri, k: R.k, sum: sum + tip, got, got0, sum0: sum, fast, em: tip ? fastEm(o) : '', pt, star, up, late, right, shot }; this.order = null; this.aim(); this.show('res'); if (star === 3) try { CLN.puff(app.player.pos.clone().setY(app.player.pos.y + 1.6), 14, '#fff3a8', .5, .2, 1, true); } catch (_) {} },
    /* 결과 창을 닫으면 세워 둔 탈것에 다시 타고 다음 콜을 기다림 */
    next() { if (!this.on) return; if (this.home.st.on) return this.home.st.exit(() => this.next()); this.wait(2.2); if (this.veh && !RIDE.k) { const v = this.veh; this.veh = ''; this.ride(v); } },
    hideGuide(h) { this.hid = h; this.beacon.visible = !h && !!this.goal(); if (h) { this.phone.rib.visible = this.phone.sign.visible = false; } },
    clear() { this.home.st.leave(); this.home.reset(); this.warn.off(); this.drift.off(); this.clerk(); this.serve(); },
    stop(msg) { if (!this.on) return; const v = this.veh; this.on = this.ready = false; this.order = this.offer = null; this.clear(); this.aim(); this.close(); this.veh = ''; if (v && RIDE.k === v) RIDE.off(true); document.body.classList.remove('jbOn'); this.hand(); $('jbH').classList.remove('show'); ui.toast(msg || `🛵 배달을 마쳤어요 · 이번에 번 급여 ${this.earn} 달란트`); },

    /* 길 안내 화살표 */
    guide(dt) { const G = this.goal(), p = app.player.pos; if (!G) return; const at = this.home.on, d = Math.hypot(p.x - G.x, p.z - G.z); this.beacon.visible = !at && !this.hid; if (at) return this.phone.off(); { const u = this.t * .7 % 1, s = 1.6 + u * 2; this.ring.scale.set(s, 1, s); this.ring.material.opacity = (1 - u) * .9; } this.pin.rotation.y = app.camCtl.yaw + Math.sin(this.t * 1.7) * .3; this.pin.position.y = (d < 5 ? 2.15 : 1.75) + Math.sin(this.t * 2.6) * .1; this.pin.scale.setScalar(clamp(d / 16, 1, 2.6)); this.col.visible = d > 9 && G.y == null; if (G.y != null) return this.pin.scale.setScalar(.8); this.phone.guide(dt, G); },

    /* ---------- 창 ---------- */
    init() { const s = document.createElement('style'); s.textContent = CSS + this.warn.CSS + this.drift.CSS + this.store.CSS + this.home.CSS + this.phone.CSS; document.head.appendChild(s); const mk = (t, id) => { const e = document.createElement(t); e.id = id; document.body.appendChild(e); return e; }; mk('button', 'jbBtn').onclick = () => this.tap(); const P = mk('div', 'jbP'), H = mk('div', 'jbH');
      P.onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset; if (d.ok) return this.take(); if (d.no) return this.skip('콜을 넘겼어요 · 다음 콜을 기다려요'); if (d.on) return this.wait(2.5); if (d.next) { this.close(); return; } if (d.x) return this.open === 'list' && !this.ready ? this.stop() : this.close(); if (d.go) return this.start(d.go); if (d.v != null) return this.ride(d.v); if (d.rk) return this.place.open(); if (d.per) { this.place.per = d.per; return this.show('rk'); } if (d.end) return this.stop(); this.store.click(d, b); };
      H.onclick = e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.q) { if (this.q > performance.now()) { this.q = 0; this.store.on ? this.store.finish(true) : this.stop(); } else { this.q = performance.now() + 3500; ui.toast('알바를 그만두려면 ✕를 한 번 더 눌러 주세요'); } } };
      this.home.init(); this.warn.init(); this.drift.init(); addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || app.state !== 'play') return; const stop = () => { e.preventDefault(); e.stopImmediatePropagation(); }; if (this.home.key(e)) return stop(); if (this.open && this.store.key(e)) return stop(); if (e.repeat) return; if (this.open === 'call' && /^(KeyE|Enter|Escape)$/.test(e.code)) { stop(); return e.code === 'Escape' ? this.skip('콜을 넘겼어요 · 다음 콜을 기다려요') : this.take(); } if (e.code === 'Escape' && this.open) { stop(); return this.close(); } if (e.code !== 'KeyE' || app.menuOpen) return; if (this.open) { stop(); return this.close(); } if (this.near) { stop(); this.tap(); } }, true); },
    close() { const was = this.open; if (was) this.store.closed(was); document.body.classList.remove('jbOpen'); this.open = ''; this.res = null; $('jbP').classList.remove('show', 'wide', 'call', 'done'); if (was === 'res') this.next(); },
    tap() { const n = this.near; if (!n || this.open) return; if (n.t === 'pick') return this.order && !this.order.got && this.order.k === n.k ? this.get() : this.on ? this.show(this.order || this.ready ? 'wait' : 'list') : (this.atK = n.k, this.show('hi')); if (n.t === 'in') return this.home.st.enter(); if (n.t === 'out') return this.home.st.exit(() => { this.home.unpark(); const v = this.veh; if (v && !RIDE.k) { this.veh = ''; this.ride(v); } }); if (n.t === 'drop') { this.home.begin(this.order); this.phone.off(); this.uiT = 0; return; } this.store.tap(n); },
    show(m) { this.open = m; document.body.classList.add('jbOpen'); const P = $('jbP'), X = '<button class="x" data-x="1" aria-label="닫기">✕</button>', o = this.order; let h = ''; const VEH = [['', '🚶', '걸어서'], ['kick', '🛴', '킥보드'], ['bike', '🚲', '자전거'], ['scoot', '🛵', '스쿠터']], veh = () => `<div class="jbV">${VEH.map(([k, e, n]) => `<button data-v="${k}" class="${(RIDE.k || '') === k ? 'on' : ''}"><i>${e}</i>${n}</button>`).join('')}</div>`;
      if (m === 'hi') h = `<h3>🛵 배달 알바</h3><div class="say">“음식을 받아서 제시간에 가져다주시면 돼요. 동네 가게 열네 곳에서 콜이 오고, 집과 빌라, 가게, 사무실로 가져다드려요. 거칠게 몰면 <b>경고등</b>이 켜지니 천천히 가 주세요!”</div>${this.rankBox('dl')}<div class="sub" style="margin-top:9px">배달하는 동안 킥보드, 자전거, 스쿠터를 무료로 빌려 드려요.<br>${this.capNote('dl')}</div><div class="row"><button data-x="1">다음에요</button><button class="pri" data-go="${this.atK}">시작하기</button></div>`;
      else if (m === 'list') h = `<h3>📱 배달 준비</h3><div class="sub">무엇을 타고 갈까요? (무료)</div>${veh()}<div class="say" style="margin-top:10px">휴대폰이 울리면 <b>콜을 받고</b>, 내비게이션을 따라가요. 빌라와 사무실은 <b>계단으로</b> 그 호수까지 올라가고, 가게나 바깥에서 만나기도 해요. <b>빨리 도착할수록</b> 배달비가 늘어나요. 문 앞에서 <b>벨 누르기, 음식 두기, 사진 찍기</b>까지 하면 배달 끝!</div><div class="sub" style="margin-bottom:6px">🟡 노란 경고등: 음식이 흔들려요, 천천히 가세요<br>🔴 빨간 경고등: 음식이 쏟아지고 있어요<br>🔵 코너 드리프트: ${IS_TOUCH ? '브레이크 버튼' : '스페이스'}를 누른 채 꺾고, 다 돌면 놓기</div><div class="sub">${this.capNote('dl')}</div><div class="row"><button data-end="1">알바 끝내기</button><button class="pri" data-on="1">📱 콜 켜기</button></div>`;
      else if (m === 'rk') h = this.place.panel();
      else if (m === 'call' && this.offer) h = this.phone.call(this.offer);
      else if (m === 'wait') h = `<h3>🛵 배달하는 중</h3><div class="say">${!o ? '휴대폰이 울리면 콜을 받아 주세요.' : o.got ? `${josa(o.f[1], '을', '를')} ${homey(o.to) ? `${o.w[0]} 댁(${wh(o)})에` : `${wh(o)}의 ${o.w[0]}께`} 가져다주세요.` : `이번 음식은 ${o.F.n}에서 받아요.`}</div>${veh()}<div class="row"><button class="pri" data-x="1">다녀올게요</button></div>`;
      else if (m === 'res' && this.res) { const r = this.res, L = (a, b) => b ? `<tr><td>${a}</td><td>${b > 0 ? '+' : ''}${b}</td></tr>` : ''; h = `<div class="dn"><div class="hero">${r.shot?.url ? `<img class="jbPic" src="${r.shot.url}" alt="배달 완료 사진">` : ''}<div><h3>${dst(r.o)} <br>배달 완료</h3><div class="star">${[1, 2, 3].map(i => i <= r.star ? '⭐' : '<i>⭐</i>').join('')}</div><div class="sum">🪙 ${r.got} 달란트</div><div class="pt">🏆 배달 실적 +${r.pt}점</div></div></div><div class="bdy"><div class="say">“${r.line}”</div><table class="jbT">${L(`배달비 (음식 상태 ${Math.round(r.o.cond)})`, r.base)}${L('늦음', -r.cut)}${L('부탁을 잘 지킴', r.good)}${L('흔들림 없이', r.neat)}${L(`코너 드리프트 ${r.o.dn || 0}번`, r.dri)}${L(r.pic > 1 ? '잘 나온 완료 사진' : '완료 사진', r.pic)}${r.k > 1 ? `<tr><td>${this.rank('dl').em} 등급 급여</td><td>×${r.k}</td></tr>` : ''}</table>${r.tip ? `<div class="jbFs"><span>${r.em} · ${mmss(r.o.t)} 남기고 도착</span><span>+${r.fast}</span></div>${r.fast < r.tip ? '<div class="sub" style="margin-top:5px">빠른 도착 보너스는 오늘 받을 수 있는 만큼 다 받았어요.</div>' : ''}` : ''}<div id="jbRk">${this.place.mine()}</div>${r.up ? `<div class="say">🎉 <b>${r.up.em} ${r.up.n}</b> 등급이 됐어요! 급여가 ×${r.up.k}로 올랐어요.</div>` : ''}${this.rankBox('dl')}${r.got0 < r.sum0 ? '<div class="sub" style="margin-top:8px">오늘 받을 수 있는 배달 급여를 다 받았어요. 빠른 도착 보너스와 실적 점수는 따로 쌓여요.</div>' : ''}<div class="row"><button data-end="1">그만하기</button><button class="pri" data-next="1">다음 콜 받기</button></div></div></div>`; }
      else h = this.store.panel(m); if (!h) return this.close(); P.classList.toggle('wide', !!this.store.wide(m)); P.classList.toggle('call', m === 'call'); P.classList.toggle('done', m === 'res'); P.innerHTML = X + h; P.classList.add('show'); if (m === 'call') this.phone.drawCall(); },
    hud() { const H = $('jbH'); if (this.store.on) { this.phone.hide(H); H.innerHTML = '<button class="q" data-q="1" aria-label="그만두기">✕</button>' + this.store.hud(); return H.classList.add('show'); } if (!this.on) return H.classList.remove('show'); this.phone.hud(H); },

    /* ---------- 매 프레임 ---------- */
    tick(dt) { const pl = app.player; if (!pl) return; this.t += dt; const p = pl.pos, out = app.bld.current === 1, play = app.state === 'play'; if (out && !this.built) this.build(); if (!this.built) return; this.g.visible = out;
      this.near = null; const b = busy(); if (b && (this.on || this.store.on) && !this.why) { this.why = 1; if (this.store.on) this.store.finish(true); else this.stop('다른 활동을 시작해서 배달 알바를 마쳤어요'); } if (!b) this.why = 0;
      const o = this.order; if (o && play) { if (o.got && !o.at) { const a = o.t; o.t -= dt; if (a > 0 && o.t <= 0) ui.toast('⏰ 약속한 시간이 지났어요 · 그래도 끝까지 가져다주세요'); this.watch(dt); } this.guide(dt); } else if (this.vis?.on && play) this.guide(dt); if (this.on) this.drift.tick(play ? dt : 0); this.warn.tick(play ? dt : 0); if (this.on && play && out) { this.ringing(dt); this.phone.map(dt); }
      if (out && play && !b && !pl.seat && !RIDE.C) { for (const k in FROM) { const F = FROM[k]; if (Math.hypot(p.x - F.x, p.z - F.z) < 2.3 && !this.store.on && (!F.sm || !this.on || !o || (!o.got && o.k === k))) this.near = { t: 'pick', k }; } const S = this.home.st; if (S.on) this.near = S.busy || this.home.on ? null : S.near(o); else if (o?.got && !o.at && !S.busy && Math.hypot(p.x - o.to.x, p.z - o.to.z) < (o.to.v ? 2.2 : 2.8) && Math.abs(p.y - o.to.y) < 1.6) this.near = { t: o.fl ? 'in' : 'drop' }; }
      if (out) for (const n of this.npc) { const q = Math.hypot(p.x - n.x, p.z - n.z); n.m.visible = q < 45; if (!n.m.visible) continue; animChibi(n.c, dt, 'idle'); this.turn(n, q < 4 ? Math.atan2(p.x - n.x, p.z - n.z) : n.ry, dt); if (n.giveT > 0) { n.giveT -= dt; n.c.arms[0].rotation.x = n.c.arms[1].rotation.x = -1.3; } }
      this.home.tick(dt);
      this.store.tick(dt, p, out && play && !b);
      if (this.open && this.open !== 'rk' && (!play || !out || b || (this.open === 'hi' && this.near?.t !== 'pick') || this.store.away(this.open))) this.close();
      if (this.on || this.store.on || pl.hand) this.hand();
      const n = !this.open && !app.menuOpen && this.near, lab = !n ? '' : n.t === 'pick' ? o && !o.got && o.k === n.k ? `${o.f[0]} 음식 받기` : this.on ? o || this.ready ? '🛵 탈것 바꾸기' : '📱 배달 준비' : '🛵 배달 알바 하기' : n.t === 'in' ? `🏢 ${o.to.n} 들어가기` : n.t === 'out' ? '🚪 밖으로 나가기' : n.t === 'drop' ? o.to.k === 'p' ? `📍 ${o.w[0]}께 드리기` : `${o.to.em || EM[o.to.k]} ${o.to.k === 's' ? o.to.n : dst(o)} 문 앞에 서기` : this.store.label(n); if (lab !== this._lab) { this._lab = lab; const B = $('jbBtn'); B.classList.toggle('show', !!lab); if (lab) B.innerHTML = `${lab} <kbd>E</kbd>`; }
      if ((this.uiT -= dt) < 0) { this.uiT = .25; if (this.on || this.store.on) this.hud(); } }
  };
  J.place = createPlace450(D, J, HOMES); J.home = createHome450(D, J); J.warn = createWarn450(D, J); J.drift = createDrift450(D, J); J.phone = createPhone450(D, J, { NODE, EDGE, FROM, route450 }); J.store = createStore450(D, J); J.init(); return J;
}
