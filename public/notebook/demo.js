/* 모리아 교사 수첩 체험판: 등록하기 전에 눌러 보고 적어 보는 예시 수첩 (demo.html)
   로그인과 데이터베이스를 아예 불러오지 않아요. 아이들과 선생님은 모두 가상이고, 적은 내용은 이 창에만 있다가 사라져요.
   최고관리자가 수첩의 ‘전체’에서 열면(?in=1&test=1) ‘테스트 모드’예요. 간사와 담당교역자 화면까지 여섯 역할을 모두 바꿔 가며 볼 수 있어요.
   수첩 안에서 열면(?in=1) ‘나가기’가 원래 화면으로 돌아가고, 주소로 바로 열면 로그인 화면으로 가요. */
import { pics, PIC, show, practice, shift, WK, $, say, draw } from './notebook.js';
import { cover, picker, applyDesign } from './design.js';
import { applyLook, looks } from './themes.js';
import { start, end, paint as today, hugs, onPhoto } from './today.js';
import { source, refresh as diary } from './diary.js';
import { url, pick } from './photo.js';
import { calendar } from './cal.js';
import { leaders } from './care.js';
import { team } from './team.js';
import { MIN, isMin } from './setup.js';
import { tidy } from './serve.js';

/* 학생으로 가입한 기기에서는 체험판도 열지 않아요 */
try { if (JSON.parse(localStorage.getItem('moriahMe') || '{}').role === '학생') location.replace('/notebook/'); } catch (_) {}
const Q = new URLSearchParams(location.search), inside = Q.has('in') && window.parent !== window, TEST = inside && Q.has('test'), MODE = TEST ? '테스트 모드' : '체험판';
/* 초등부 선생님들. 부장 화면의 ‘선생님 관리’에서 승인하면 반이 하나씩 늘어요 */
const ROOMS = { d4: Object.fromEntries(['소망반', '믿음반', '사랑반', '은혜반'].map((n, i) => ['c' + i, { n, o: i }])) };
const crew0 = () => ({ mem: { u0: { n: '한결', r: 't', d: 'd4', c: '소망반', k: 'c0', f: 13 }, u1: { n: '온유', r: 't', d: 'd4', c: '믿음반', k: 'c1', f: 16 }, u2: { n: '다온', r: 't', d: 'd4', c: '사랑반', k: 'c2', f: 15 }, u9: { n: '나린', r: 't', d: 'd4', c: MIN, f: 14 } }, apply: { u3: { n: '새봄', r: 't', d: 'd4', c: '은혜반', f: 16, t: 1 } }, pre: { p1: { n: '새봄', c: '은혜반', k: 'c3' }, p2: { n: '이레', c: MIN } } });
let crew = crew0(), T = [];
const seats = () => { const was = T; T = Object.entries(crew.mem).sort((x, y) => isMin(x[1]) - isMin(y[1])).map(([u, a]) => ({ u, n: a.n + ' 선생님', c: a.c, f: a.f, m: isMin(a) ? 1 : 0 })); if (was.length) S.tv.forEach(v => { v.k = T.findIndex(t => t.u === was[v.k]?.u); }); T.forEach((t, i) => { if (t.m) return; if (S.subs[i] == null) { S.subs[i] = false; S.les[i] = JSON.parse(JSON.stringify(S.les[0])); } }); };
const tm = team({ d: () => 'd4', rooms: () => ROOMS, mem: () => crew.mem, ask: () => crew.apply, pre: () => crew.pre, rename: () => true, face: (u, f) => f, link: () => say(MODE + '에서는 초대 링크를 복사하지 않아요'), save: async up => { Object.entries(up).forEach(([p, v]) => { const [a, b, c] = p.split('/'); const f = p.split('/')[3]; if (a === 'room') { ROOMS.d4[c].n = v; return; } if (a === 'dept') return; const id = a === 'pre' ? c : b; if (a === 'mem' && c) { crew.mem[b].c = v; return; } if (f) { crew.pre[c].c = v; return; } if (v) crew[a][id] = v; else delete crew[a][id]; }); seats(); setTimeout(() => show({ T, S })); } });

/* ---------- 예시 자료 ---------- */
const MORE = [[1, '하람', 'PPPPA', 'A', '4월 2일', 17], [1, '나래', 'APPAP', 'P', '8월 19일', 14], [1, '도담', 'PPPAP', 'P', '10월 5일', 9], [1, '마루', 'PPAPP', 'P', '2월 11일', 18], [1, '보람', 'PAPPP', 'O', '6월 24일', 10], [1, '시온', 'APPPP', 'P', '3월 30일', 11], [2, '라온', 'PPPAA', 'A', '9월 17일', 9], [2, '로아', 'PPAPP', 'P', '5월 1일', 10], [2, '슬기', 'PPAPP', 'P', '1월 22일', 14], [2, '해솔', 'PAPPP', 'P', '11월 13일', 18], [2, '이든', 'PPPPP', 'P', '8월 6일', 12]];
function sample() {
  const S = practice(); S.cd = {};
  MORE.forEach(([c, n, h, w, b, a], i) => { const id = 'x' + i; S.kids.push({ id, c, n, h, w, b, a }); S.tl[id] = { b: 6 + i }; });
  S.visits.push(...shift([{ id: 'w1', k: 'x0', t: '전화', d: '2026-12-22', m: '독감이 나아 가고 있어요. 목소리가 밝았어요.', n: '다음 주일에 반갑게 맞이하기', s: 0 }, { id: 'w2', k: 'x2', t: '방문', d: '2026-12-08', m: '집안일로 마음이 무거웠어요.', n: '함께 기도하기', s: 1 }, { id: 'w3', k: 'x8', t: '문자', d: '2026-12-15', m: '새 찬양을 열심히 연습하고 있어요.', n: '', s: 0 }]));
  S.pr.push(...shift([{ id: 'q1', k: 'x0', d: '2026-12-22', m: '독감이 빨리 낫도록', s: 1, ok: 0 }]));
  S.sf.x4 = { a: '달걀', p: '어머니, 이모', m: '' };
  S.tv = shift([{ id: 't1', k: 1, t: '만남', d: '2026-12-13', m: '새 학기 반 운영에 대한 고민을 들었어요.' }, { id: 't2', k: 2, t: '전화', d: '2026-12-20', m: '발표회 준비로 수고했다고 격려했어요.' }]);
  S.subs = [false, true, true]; S.les = [0, 1, 2].map(() => JSON.parse(JSON.stringify(S.les[0])));
  return S;
}
/* 사역교사가 적은 글 (serve.js) */
const serving = () => { const [a, b] = shift([{ d: '2026-12-06' }, { d: '2026-12-20' }]).map(x => x.d); return { ...practice(), kids: [], visits: [], pr: [], cd: {}, my: tidy({ v: '서로 사랑으로 섬기라', g: '먼저 웃으며 인사하기', d: ['찬양', '간식'], l: [{ i: 'l1', t: '새 찬양 악보 챙기기' }, { i: 'l2', t: '주일 간식 주문하기' }, { i: 'l3', t: '마이크 건전지 바꾸기', on: 1 }], p: [{ i: 'p1', d: b, m: '새 학기를 준비하는 선생님들에게 힘을 주세요' }, { i: 'p2', d: a, m: '발표회를 기쁘게 마치도록', ok: b }] }) }; };
const rep = (enr, h, on, sv, tv, care, un) => ({ d: WK, enr, h, on, sv, tv, care, un });
const REPS = [rep(12, [9, 10, 8, 10, 11, 10], 0, 4, 2, 1, 0), rep(15, [12, 11, 13, 12, 12, 13], 1, 5, 2, 1, 1), rep(18, [14, 15, 13, 16, 15, 16], 0, 6, 3, 2, 0), rep(21, [16, 17, 17, 15, 18, 17], 1, 7, 2, 2, 1), null, rep(24, [17, 18, 16, 18, 17, 19], 2, 8, 3, 4, 2), null];
function events() {   // 언제 열어도 이번 달과 다음 달에 일정이 보이도록 오늘을 기준으로 잡아요
  const now = new Date(), base = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()), sun = (7 - now.getDay()) % 7, d = n => new Date(base + n * 864e5).toISOString().slice(0, 10);
  return {
    c: { b1: { t: '교육위원회 정기 회의', a: d(sun), h: '15:00', p: '소회의실', r: 'n', m: '부서별 보고를 함께 살펴봐요.' }, b2: { t: '새해 예산안 정리', a: d(3), h: '19:00' }, b3: { t: '성경학교 답사', a: d(sun + 6), p: '수양관' } },
    all: { a1: { t: '교사 전체 모임', a: d(sun), h: '13:30', p: '교육관 2층', r: 'n' }, a2: { t: '연합 성경학교', a: d(sun + 12), b: d(sun + 14), p: '수양관' } },
    d2: { c1: { t: '유치부 발표회', a: d(sun + 7), h: '11:00' } },
    d4: { e1: { t: '초등부 찬양 연습', a: d(sun - 1), h: '14:00', p: '초등부실', r: 'w' }, e2: { t: '생일 축하 잔치', a: d(sun + 7), h: '10:30', m: '케이크는 부장님이 준비해요.' }, e3: { t: '초등부 교사 회의', a: d(2), h: '19:30' } },
    d5: { f1: { t: '중등부 겨울 여행', a: d(sun + 5), b: d(sun + 6) } },
  };
}

/* ---------- 역할 바꾸기: 교사가 적은 것이 부장, 교육위원회 화면으로 이어져요 ---------- */
/* 부장님, 간사님을 돌본 기록 (교육위원회 화면) */
const PEOPLE = { u1: { n: '가온', d: 'd4', r: 'h', f: 15 }, u2: { n: '바름', d: 'd4', r: 's', f: 16 }, u3: { n: '새길', d: 'd2', r: 'h', f: 13 }, u4: { n: '은새', d: 'd5', r: 'h', f: 16 }, u5: { n: '참빛', d: 'd6', r: 's', f: 15 },
  w1: { n: '나루', r: 'c', f: 20 }, w2: { n: '누리', r: 'c', f: 13 }, w3: { n: '마루', r: 'c', f: 16 }, w4: { n: '한울', r: 'c', f: 15 } };
function memos() {
  const t = Date.now(), a = n => { const d = new Date(t - n * 864e5); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-'); }, o = (u, n, how, m, x, w, wn) => ({ n: PEOPLE[u].n, d: PEOPLE[u].d, r: PEOPLE[u].r, t: how, a: a(n), m, x, w, wn, at: t - n * 864e5 });
  return { l1: o('u1', 3, '만남', '발표회를 마치고 많이 지쳐 보였어요. 차를 마시며 수고에 감사를 전했어요.', '새해 첫 주에 식사하기', 'w2', '다솜'), l2: o('u3', 12, '전화', '새 선생님을 찾는 일이 고민이래요. 함께 기도하기로 했어요.', '교사 추천받아 전하기', 'me', '나루'), l3: o('u4', 41, '방문', '이사한 집을 찾아가 예배드리고 축복했어요.', '', 'w2', '다솜') };
}
/* 사진도 이 창에만 있어요 */
const mine = {}, NOTE = MODE + '에서는 사진이 어디에도 저장되지 않고, 창을 닫으면 사라져요.';
const photo = async (i, n) => { const v = await pick({ title: n + ' 사진', note: NOTE, has: !!PIC[i] }); if (v === undefined) return false; pics({ ...PIC, [i]: url(v) }); draw(); say(v ? n + ' 사진을 넣었어요' : '사진을 지웠어요'); return true; };
onPhoto(async () => { const v = await pick({ title: '내 프로필 사진', note: NOTE, has: !!mine[role] }); if (v === undefined) return; mine[role] = url(v); if (role === 't') crew.mem.u0.f = mine.t || 13; open(role); say(v ? '프로필 사진을 바꿨어요' : '사진을 지웠어요'); });
let S = sample(), Sm = serving(), days = events(), notes = memos(), role = '';
const NAME = TEST ? { t: '담임교사', m: MIN, s: '간사', h: '부장', p: '담당교역자', c: '교육위원' } : { t: '담임교사', m: MIN, h: '부장·간사', c: '교육위원회' };
/* 부장 화면을 함께 쓰는 세 직분. 보이는 것과 할 수 있는 일은 cloud.js 의 leader() 와 같아야 해요 */
const LEAD = { h: { n: '가온', f: 15, w: '부장' }, s: { n: '바름', f: 16, w: '간사' }, p: { n: '한빛', f: 18, w: '담당교역자' } };
const cal = calendar({ data: () => days, denied: () => false, me: () => ({ n: '체험', d: role === 'c' ? '' : 'd4', board: role === 'c' }), save: async up => { Object.entries(up).forEach(([p, v]) => { const [s, id] = p.split('/'); days[s] = days[s] || {}; if (v) days[s][id] = v; else delete days[s][id]; }); } });
const lead = leaders({ data: () => notes, people: () => PEOPLE, face: (u, f) => f, me: () => ({ id: 'me', n: '나루' }), now: () => Date.now(), save: async (id, o) => { if (o) notes[id] = o; else delete notes[id]; } });
let firstView = '';
/* 체험판 다이어리에 미리 붙여 둔 스티커. 모양은 diary/stickers.js 의 deco 와 같아요 */
let deco = JSON.stringify({ at: 1, k: 'bear', s: {
  tc: [['t-gingham', 640, 60, 330, -5], ['bunny', 860, 668, 150, 7], ['w-today', 800, 118, 260, 6], ['daisy', 128, 200, 150, -8], ['heart', 905, 560, 88, 14]],
  't-1:0': [['t-dot', 815, 40, 260, 7], ['bearhead', 890, 905, 170, 8]], 't0:0': [['bearhi', 880, 105, 150, 6]], 't0:1': [['cherry', 905, 70, 130, 10]], 't2:0': [['w-pray', 800, 78, 260, 5]], 't3:0': [['sun', 890, 90, 140, 8]],
  hc: [['w-bless', 780, 112, 270, 6], ['church', 860, 660, 190, 5], ['tulip', 122, 205, 130, -8]], 'h-1:0': [['dove', 870, 80, 190, 4]], 'h0:0': [['w-thanks', 810, 72, 240, 5]],
  mc: [['w-joy', 830, 160, 200, 9], ['sheep', 850, 660, 180, 6], ['clover', 125, 205, 130, -10]], 'm-1:0': [['cocoa', 880, 85, 145, 6]], cc: [['cross', 860, 655, 130, 8], ['crown', 830, 120, 170, 8], ['sunflower', 125, 205, 140, -8]], 'c-1:0': [['star', 895, 80, 120, 10]] } });
source({ cal: () => cal.pen, lead: () => lead.pen, first: () => firstView, setFirst: v => { firstView = v; }, deco: () => deco, setDeco: v => { deco = v; }, days: () => days, crew: () => ({ rooms: ROOMS, d: 'd4', mem: crew.mem, ask: crew.apply, face: (u, f) => f }), notes: () => notes, people: () => PEOPLE, face: (u, f) => f, roles: Object.entries(NAME), role: r => { open(r); diary(); }, at: () => role });
const hint = () => {
  const x = { t: S.subs[0] ? '제출했어요! 이제 ‘' + NAME.h + '’를 누르면 방금 적은 출결이 보여요.' : '출결을 눌러 보고 부장님께 제출해 보세요.', h: S.rep ? '보고했어요! ‘' + NAME.c + '’를 누르면 초등부 숫자가 보여요.' : '반마다 모인 출결을 보고 교육위원회에 보고해 보세요.', m: '반을 맡지 않는 선생님의 개인 수첩이에요. 할 일과 기도 제목을 적어 보세요.', c: '부서별 숫자를 보고, 위원회 일정과 부장님, 간사님을 돌본 기록도 적어 보세요.', s: '모든 반의 현황을 보고 선생님을 승인해요. 선생님 심방은 보이지 않고, 보고는 부장님이 해요.', p: '선생님만 보던 심방과 기도까지 모두 보여요. 고치거나 보고할 수는 없어요.' }[role];
  if ($('dmh').textContent !== x) $('dmh').textContent = x;
  document.querySelectorAll('[data-r]').forEach(b => { b.setAttribute('aria-pressed', b.dataset.r === role); b.classList.toggle('nxt', (role === 't' && S.subs[0] && b.dataset.r === 'h') || (role === 'h' && !!S.rep && b.dataset.r === 'c')); });
};
function open(r) {
  role = r; $('dlg').open && $('dlg').close(); $('who').textContent = r === 'c' ? '교육위원회' : LEAD[r] ? '초등부 ' + LEAD[r].w : r === 'm' ? '초등부 ' + MIN : '초등부 소망반';
  const reps = REPS.map((x, i) => i === 4 ? S.rep : x);
  end(); start(LEAD[r] ? 'h' : r); paint(); tab('now');
  seats(); if (r === 'm') { const a = crew.mem.u9; show({ S: Sm, fresh: true, DEPT: '초등부', T: [{ n: a.n + ' 선생님', c: MIN, f: mine.m || a.f }], REPS: reps, ME: { r: 't', n: a.n }, CTX: { demo: 1, save: v => { Sm = v; }, hy: today, tab } }); cal.stop(); cal.start(); hint(); return scrollTo(0, 0); }
  if (LEAD[r]) { tm.reset(); hugs(S.cd && r !== 's' ? Object.entries(S.cd).filter(([, c]) => c.s).slice(-1).map(([a, c]) => ({ i: 0, n: T[0].n, c: T[0].c, f: T[0].f, o: { ...c.s, a } })) : [], r === 'h'); }
  // save 는 화면의 안내 글만 바꿔요. 저장하는 곳은 없어요
  show({ S, fresh: true, DEPT: '초등부', T, REPS: reps, ME: { r: r === 'p' ? 's' : r, f: mine[r] || LEAD[r]?.f || 20, n: r === 't' ? crew.mem.u0.n : LEAD[r]?.n || '나루', ...(LEAD[r] ? { t: LEAD[r].w + '님', all: r === 'p' } : {}) }, CTX: { demo: 1, photo: TEST && r !== 't' ? null : photo, save: v => { S = v; hint(); }, team: r === 'h' || r === 's' ? tm : null, hy: today, tab } });
  if (r === 'c') lead.reset(); cal.stop(); cal.start(); hint(); scrollTo(0, 0);
}
function tab(k) {
  $('bt').innerHTML = [['now', '부서 현황'], ['plan', '위원회 일정'], ['ld', '부장·간사 심방']].map(([x, n]) => `<button data-b="${x}" aria-pressed="${x === k}">${n}</button>`).join('');
  document.body.dataset.b = k; document.body.classList.toggle('set', role === 'c' && k !== 'now');
}
$('bt').onclick = e => { const b = e.target.closest('[data-b]'); if (b) { tab(b.dataset.b); $('bt').querySelector('[aria-pressed=true]').focus(); } };

/* ---------- 체험판 띠 ---------- */
if (TEST) { document.title = '모리아 교사 수첩 테스트 모드'; $('demo').classList.add('six'); $('demo').setAttribute('aria-label', '테스트 모드 안내'); }
$('fnote').textContent = (TEST ? '테스트 모드예요' : '체험판이에요') + '. 아이들과 선생님은 모두 가상이고, 적은 내용은 어디에도 저장되지 않아요.';
$('out').hidden = true;
$('demo').innerHTML = `<div class="w"><p><b>${MODE}</b><span>${TEST ? '예시 자료예요. 실제 기록에 남지 않아요' : '적은 내용은 저장되지 않아요'}</span></p><div class="rl" role="group" aria-label="둘러볼 역할">${Object.entries(NAME).map(([k, n]) => `<button data-r="${k}">${n}</button>`).join('')}</div><div class="ex"><button data-r0>처음부터</button><button data-x>${inside ? '나가기' : '로그인하기'}</button></div><p id="dmh" role="status"></p></div>`;
$('demo').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.r) open(b.dataset.r);
  else if ('r0' in b.dataset) { T = []; S = sample(); Sm = serving(); days = events(); notes = memos(); crew = crew0(); pics({}); Object.keys(NAME).forEach(k => delete mine[k]); open(role); say('처음 모습으로 되돌렸어요'); }
  else if (inside) window.parent.postMessage('tn-demo-exit', location.origin);
  else location.href = './';
};

/* ---------- 수첩 디자인도 골라 볼 수 있어요 ---------- */
let design = Q.get('z') || 'sky', picked = design !== 'sky';
const hy = () => document.body.classList.contains('hy'), paint = () => { if (hy() && !picked) applyLook('lake'); else (hy() ? applyLook : applyDesign)(design); $('dzb').innerHTML = cover(design) + '<span>디자인</span>'; };
const dz = document.createElement('dialog'); dz.id = 'dz'; dz.setAttribute('aria-label', '수첩 디자인'); document.body.append(dz);
$('dzb').onclick = () => { dz.innerHTML = `<h2>수첩 디자인</h2><p class="s">누르면 바로 바뀌어요.</p>${hy() ? looks(picked ? design : 'lake') : picker(design)}<div class="dzf"><button class="go" data-dzx>다 골랐어요</button></div>`; dz.showModal(); };
dz.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (!b.dataset.z) return dz.close(); design = b.dataset.z; picked = true; paint(); dz.querySelectorAll('[data-z]').forEach(x => x.setAttribute('aria-pressed', x === b)); };

open(NAME[Q.get('r')] ? Q.get('r') : 't');
