// v450: 🧭 정탐꾼과 파수꾼 — 규칙만 모은 파일 (화면 · 가상 캐릭터 · 여럿이 하기는 spy450.js)
// 여호수아 2장: 정탐꾼은 동네에 숨은 보석을 진영으로 나르고, 파수꾼은 정탐꾼을 잡아 성에 가둬요.
// 숫자를 바꾸고 싶으면 여기만 고치면 돼요.
export const CFG = {
  TIME: 300,        // 한 판 (초)
  HEAD: 10,         // 파수꾼이 기다리는 시간
  SEATS: 8,         // 사람 + 가상 캐릭터
  PER_GUARD: 4,     // 몇 명마다 파수꾼 1명
  GEMS: 12, WIN: 8, // 숨긴 보석 · 정탐꾼이 이기는 개수
  OPEN: 3,          // 한 번에 펼쳐지는 단서 쪽지
  STUCK: 60,        // 이만큼 아무도 못 찾으면 지도에 구역 표시
  PING: 3,          // 보석을 집으면 파수꾼 지도에 뜨는 시간
  RESCUE: 3,        // 붉은 줄 내리기
  SAFE: 4,          // 풀려난 뒤 잡히지 않는 시간
  CARRY: 0.88, GUARD: 1.04,   // 걸음 빠르기 (평소 1)
  ASK_CD: 15,       // 이웃에게 다시 물을 수 있을 때까지
  CAP: 240, PAY: { join: 20, win: 20, each: 5 }   // 하루 달란트 한도 · 보상
};
// 게임 구역 · 진영 · 여리고 성 · 구출하는 자리
export const ZONE = { x1: -52, x2: 114, z1: -40, z2: 24.6 };
export const CAMP = { x: -4, z: 20.6, r: 4.4, keep: 5.2, safe: 8 };
export const FORT = { x1: 55, x2: 62, z1: 18.3, z2: 23.5, rx: 58.5, rz: 16.7, rr: 2.4 };
export const START = { s: [CAMP.x, CAMP.z], g: [58.5, 15.2] };

// 출애굽기 28장 17~20절에 나오는 흉패의 열두 보석
export const GEMS = [['홍보석', '#e0263c'], ['황옥', '#ffc21f'], ['녹주옥', '#25b67a'], ['석류석', '#b0153f'], ['남보석', '#2458d8'], ['홍마노', '#e8703a'], ['호박', '#f09a1a'], ['백마노', '#e9eef5'], ['자수정', '#8e44d6'], ['녹보석', '#59c9c0'], ['호마노', '#7a4a2c'], ['벽옥', '#3f9be8']];

// 숨기는 곳: [x, z, 구역, 첫 단서(수수께끼), 이웃이 알려 주는 단서]
export const PLACES = [
  [6.2, 7.4, '모리아홀 안', '문을 열고 들어가면 세상에서 가장 오래된 책들이 유리 안에서 쉬고 있어요.', '모리아홀 1층 로비, 성경 진열장 앞이에요.'],
  [-21, 13.4, '모리아홀 서쪽', '바퀴 둘 달린 친구들이 나란히 서서 손님을 기다려요.', '라이딩 대여소 앞을 살펴보세요.'],
  [-33.4, -5.4, '교회 마당', '마당에서 겨울에도 초록 옷을 벗지 않는 둥근 친구 곁이에요.', '교회 마당 안쪽 초록 덤불 옆이에요.'],
  [-37, 12.2, '교회 앞', '돌과 나무가 기둥이 되어 말없이 교회를 지켜요.', '교회 앞 돌과 나무 기둥 조형물 곁이에요.'],
  [-46, 6, '교회 서쪽', '건물이 다리로 서 있고, 그 다리 사이에서 차들이 비를 피해요.', '교회 필로티 주차장 기둥 사이예요.'],
  [-31, -28, '교회 뒤편', '파란 바닥에 하얀 그림이 있어요. 꼭 필요한 사람을 위해 비워 둔 자리예요.', '교회 뒤 장애인 주차 자리예요.'],
  [-6.6, 14.6, '모리아홀 앞마당', '흙은 있는데 밭은 아니고, 꽃은 있는데 꽃집은 아니에요.', '모리아홀 앞마당 화분 근처예요.'],
  [19.4, 11.4, '모리아홀 동쪽', '쓸모를 다한 물건들이 두 번째 삶을 기다리는 곳이에요.', '고물상 앞을 찾아보세요.'],
  [23.4, 13.2, '모리아홀 동쪽', '초록 지붕 아래에서 플라스틱과 캔과 종이가 서로 다른 집으로 들어가요.', '분리수거장 앞이에요.'],
  [30, 13, '동쪽 상가', '더운 날 더 뜨겁게 먹는 음식이 뚝배기에서 보글보글 끓어요.', '곰탕집 앞이에요.'],
  [39, 13.6, '동쪽 상가', '유리창에 검은 옷을 입히고 자동차를 반짝반짝 씻겨요.', '카케어 가게 앞이에요.'],
  [47.5, 13.4, '운전학원', '빨강에 멈추고 초록에 가는 법을 가르치는 학교예요.', '모리아 운전학원 앞이에요.'],
  [65.5, 13.4, '여리고 성 근처', '하얀 벽에 둥근 이마를 가진 창문이 나란히 있어요. 파수꾼이 가까우니 조심하세요.', '아치 창문이 있는 하얀 건물 앞이에요.'],
  [79, 14, '횡단보도 서쪽', '건물 끝에서 한 칸씩 올라가는 길이 시작돼요.', '횡단보도 가기 전 건물 끝 계단 옆이에요.'],
  [90, 9, '인헌길', '초록불을 기다리는 곳에서 북쪽으로 조금만 걸어 보세요.', '횡단보도에서 북쪽으로 난 인헌길 위예요.'],
  [98.4, 12.6, '약국 근처', '머리가 아프거나 배가 아플 때 하얀 옷 입은 분을 찾아가요.', '모리아 약국 문 앞이에요.'],
  [109, 16.4, '동쪽 끝', '밤에도 잠들지 않고 삼각김밥을 지키는 파란 간판이에요.', '동쪽 끝 GS25 앞이에요.'],
  [86.8, -18.6, '인헌길 북쪽', '편지가 떠나기 전에 잠시 쉬는 빨간 집, 그 옆에서 음악이 흘러나와요.', '인헌길 북쪽, 레코드 가게 앞 빨간 우체통이에요.'],
  [86, -3, '인헌길', '벽에 붙은 구두들은 걷지 못하고, 옆에는 초록 울타리가 서 있어요.', '인헌길 구두 포스터 벽 앞이에요.'],
  [93.6, -27, '인헌길 북쪽', '붉은 벽돌집이 끝나고 높은 새 아파트가 시작되는 곳이에요.', '인헌길 북쪽, 붉은 벽돌집과 모리아 아파트 사이예요.'],
  [-39, -17, '교회 마당', '주일이면 가장 많은 발걸음이 모이는 큰 문 앞이에요.', '교회 본당으로 들어가는 문 앞이에요.'],
  [2.4, 13.4, '모리아홀 앞마당', '보물은 가까운 곳에 있어요. 모든 이야기가 시작되는 문, 그 바로 앞이에요.', '모리아홀 정문 앞 서쪽이에요.'],
  [40, 21, '찻길 가운데', '길바닥에 자전거가 누워 있는데 바퀴는 굴러가지 않아요.', '운전학원 서쪽 찻길, 자전거 그림 위예요.'],
  [73, 20.8, '찻길 가운데', '성벽의 동쪽, 평소에는 차가 달리지만 오늘은 비어 있는 길이에요.', '여리고 성 동쪽 찻길 위예요.']
].map(([x, z, zone, r, h], i) => ({ i, x, z, zone, r, h }));

export const rand = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const shuffle = (a, R) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const near = (a, x, z, r) => (a.x - x) ** 2 + (a.z - z) ** 2 < r * r;

/* 역할 나누기: 파수꾼을 덜 해 본 사람부터 · want 는 혼자 하기에서 고른 역할 */
export function makeRoster(people, bots, seed, want) {
  const R = rand(seed + 9), all = [...people, ...bots.slice(0, Math.max(0, CFG.SEATS - people.length))], n = Math.max(1, Math.round(all.length / CFG.PER_GUARD)), P = {};
  const rank = p => p.bot ? 50 : want === 'g' ? -1 : want === 's' ? 99 : Math.min(p.g || 0, 40), g = new Set(shuffle(all, R).sort((a, b) => rank(a) - rank(b)).slice(0, n).map(p => p.id));
  for (const p of all) P[p.id] = { r: g.has(p.id) ? 'g' : 's', n: p.n, c: p.c, bot: p.bot ? 1 : 0, st: 'free', gem: -1, im: 0, d: 0, o: 0, k: 0 };
  return P;
}
/* 보석 12개를 서로 떨어진 곳에. 모든 구역에 고르게 (가까운 두 곳은 함께 고르지 않음) */
export function pickPlaces(seed, ok = () => true) {
  const R = rand(seed), L = shuffle(PLACES.filter(ok), R), out = [];
  for (const gap of [9, 5, 0]) for (const p of L) if (out.length < CFG.GEMS && !out.includes(p) && !out.some(q => near(q, p.x, p.z, gap))) out.push(p);
  const first = out.findIndex(p => p.zone === '여리고 성 근처'); if (first >= 0 && first < CFG.OPEN) out.push(out.splice(first, 1)[0]);   // 성 옆 보석이 첫 단서로 나오지 않게
  return out.map(p => p.i);
}
export function makeGame(id, seed, t0, roster, places) {
  return { id, v: 1, seed, t0, ph: 'run', win: '', why: '', P: roster, G: places.map(p => ({ p, st: 0, x: PLACES[p].x, z: PLACES[p].z, by: '' })), h: [], lf: t0 + CFG.HEAD * 1000, rc: null, ev: [], en: 0, rq: {} };
}
export const time = (S, now) => CFG.TIME - (now - S.t0) / 1000;               // 남은 시간
export const started = (S, now) => now - S.t0 >= CFG.HEAD * 1000;            // 파수꾼 출발
export const clues = S => S.G.map((g, i) => i).filter(i => S.G[i].st === 0).slice(0, CFG.OPEN);
export const done = S => S.G.filter(g => g.st === 3).length;
export const side = (S, r) => Object.keys(S.P).filter(k => S.P[k].r === r);
export const free = S => side(S, 's').filter(k => S.P[k].st === 'free');
export const jailed = S => side(S, 's').filter(k => S.P[k].st === 'jail');
export const stuck = (S, now) => S.ph === 'run' && now - S.lf > CFG.STUCK * 1000;
export const inSafe = p => near(p, CAMP.x, CAMP.z, CAMP.safe);

const say = (S, now, k, a = '', b = '', g = -1, x = 0, z = 0) => { S.ev.push({ i: ++S.en, k, a, b, g, x: Math.round(x * 10) / 10, z: Math.round(z * 10) / 10, t: now }); if (S.ev.length > 14) S.ev.shift(); };
function drop(S, p, at) { const g = S.G[p.gem]; if (!g) return; g.st = 2; g.x = Math.round(at.x * 10) / 10; g.z = Math.round(at.z * 10) / 10; g.by = ''; p.gem = -1; }
const unrope = (S, id) => { if (S.rc && S.rc.id === id) S.rc = null; };
function finish(S, now, win, why) { S.ph = 'end'; S.win = win; S.why = why; S.te = now; say(S, now, 'end', win); }

/* 누군가의 부탁을 처리 (판정은 한 사람만 함). at(id) = 그 사람의 위치. 바뀌었으면 true */
export function apply(S, id, q, at, now) {
  const p = S.P[id], me = at(id), [k, a] = q; if (!p || !me || S.ph !== 'run') return false;
  if (p.r === 's' && p.st !== 'free') return false;
  if (k === 'pick') { const g = S.G[a]; if (p.r !== 's' || p.gem >= 0 || !g || (g.st !== 0 && g.st !== 2) || !near(me, g.x, g.z, 4)) return false; const first = g.st === 0; g.st = 1; g.by = id; p.gem = a; if (first) S.lf = now; unrope(S, id); say(S, now, first ? 'find' : 'pick', id, '', a, me.x, me.z); return true; }
  if (k === 'drop') { if (p.gem < 0) return false; const g = p.gem; drop(S, p, me); say(S, now, 'lay', id, '', g, me.x, me.z); return true; }
  if (k === 'hint') { if (p.r !== 's' || !S.G[a] || S.G[a].st !== 0 || S.h.includes(a)) return false; S.h.push(a); say(S, now, 'hint', id, '', a); return true; }
  if (k === 'rope') { if (p.r !== 's' || S.rc || !jailed(S).length || !near(me, FORT.rx, FORT.rz, FORT.rr + 1.5)) return false; S.rc = { id, at: now }; say(S, now, 'rope', id, '', -1, FORT.rx, FORT.rz); return true; }
  if (k === 'unrope') { if (!S.rc || S.rc.id !== id) return false; S.rc = null; return true; }
  if (k === 'sig') { say(S, now, 'sig', id, p.r, -1, me.x, me.z); return true; }
  if (k === 'catch') {
    const t = S.P[a], to = at(a); if (p.r !== 'g' || !started(S, now) || !t || t.r !== 's' || t.st !== 'free' || !to || t.im > now || inSafe(to) || !near(me, to.x, to.z, 5)) return false;
    const g = t.gem; if (g >= 0) drop(S, t, to); unrope(S, a); t.st = 'jail'; t.jt = now; p.k++; say(S, now, 'catch', id, a, g, to.x, to.z);
    if (!free(S).length) finish(S, now, 'g', 'all'); return true;
  }
  return false;
}
/* 저절로 일어나는 일: 진영에 보석 내려놓기 · 붉은 줄 구출 · 시간 */
export function tick(S, at, now) {
  if (S.ph !== 'run') return false; let ch = false;
  for (const id of free(S)) { const p = S.P[id], me = at(id); if (!me || p.gem < 0 || !near(me, CAMP.x, CAMP.z, CAMP.r)) continue; const g = p.gem; S.G[g].st = 3; S.G[g].by = id; p.gem = -1; p.d++; say(S, now, 'home', id, '', g); ch = true; if (done(S) >= CFG.WIN) { finish(S, now, 's', 'gems'); return true; } }
  if (S.rc) { const p = S.P[S.rc.id], me = at(S.rc.id); if (!p || p.st !== 'free' || !me || !near(me, FORT.rx, FORT.rz, FORT.rr + 1.5)) { S.rc = null; ch = true; } else if (now - S.rc.at >= CFG.RESCUE * 1000) { const L = jailed(S); for (const k of L) { S.P[k].st = 'free'; S.P[k].im = now + CFG.SAFE * 1000; } p.im = now + CFG.SAFE * 1000; p.o += L.length; say(S, now, 'free', S.rc.id, L.length, -1, FORT.rx, FORT.rz); S.rc = null; ch = true; } }
  if (time(S, now) <= 0) { finish(S, now, 'g', 'time'); ch = true; }
  return ch;
}
/* 나간 사람은 같은 역할의 가상 캐릭터가 이어서 함 */
export function leave(S, id) { const p = S.P[id]; if (!p || p.bot) return false; p.bot = 1; p.n = `${p.n} (대신)`; unrope(S, id); return true; }
export function pay(S, id) { const p = S.P[id]; if (!p) return []; const n = p.d + p.o + p.k, L = [['함께한 보상', CFG.PAY.join]]; if (S.win === p.r) L.push([p.r === 's' ? '정탐꾼 승리' : '파수꾼 승리', CFG.PAY.win]); if (p.d) L.push([`보석 ${p.d}개`, p.d * CFG.PAY.each]); if (p.o) L.push([`${p.o}명 구출`, p.o * CFG.PAY.each]); if (p.k) L.push([`${p.k}명 잡음`, p.k * CFG.PAY.each]); return n < 0 ? [] : L; }
