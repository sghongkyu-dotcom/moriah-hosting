/* 대시보드와 3D 다이어리(diary/) 사이를 잇는 파일.
   다이어리는 데이터베이스를 직접 읽지 않아요. 지금 로그인한 분의 화면에 이미 와 있는 자료에서
   그 역할이 볼 수 있는 것만 골라 보내 주고, 다이어리에서 적은 것은 diary-write.js 가 대시보드의 단추와 적는 칸으로 저장해요.
   today.js 의 paint() 가 자료를 줄 때마다 feed() 를 부르고, 화면을 떠날 때(로그아웃, 역할 바뀜) end() 가 closeDiary() 를 불러요. */
import { DS, $, SUN, TODAY, im, pic, PIC, say } from './notebook.js';
import { spread, special } from './cal.js';
import { roomsOf } from './setup.js';
import { DUTY } from './serve.js';
import { writer, words, ways } from './diary-write.js';

/* cloud.js 와 demo.js 가 알려 주는 것. id 는 이 기기에 꾸미기를 보관할 때만 써요 */
const SRC = { id: () => '', days: () => null, crew: () => null, notes: () => null, people: () => null, roles: null, role: null, at: null, cal: () => null, lead: () => null, first: () => '', setFirst: () => {}, deco: () => '', setDeco: () => {} };
export const source = o => Object.assign(SRC, o);

const DAY = 864e5, num = s => Math.round(Date.parse(s) / DAY), iso = n => new Date(n * DAY).toISOString().slice(0, 10), vals = o => Object.entries(o || {});
const abs = u => new URL(u, location.href).href, src = n => abs(/src="([^"]*)"/.exec(im(n))?.[1] || 'img/f20.webp'), body = n => abs(pic('b', typeof n === 'number' && n > 8 && n < 21 ? n : 13));
const last = L => L.sort().pop() || '', gap = d => d ? num(TODAY) - num(d) : null, hash = s => { let h = 5381; for (const c of s) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return h.toString(36); };
const sort = L => [...L].sort((a, b) => b.d < a.d ? -1 : b.d > a.d ? 1 : 0);

let role = '', A = null, hugs = [], act = null, frame = null, live = false, sent = '', slow = 0, typing = false, hold = false;

/* 일정: 지난 1년과 앞으로 1년 */
function plans(board) {
  const m = n => { const d = new Date(TODAY.slice(0, 7) + '-01'); d.setUTCMonth(d.getUTCMonth() + n); return d.toISOString().slice(0, 7); }, from = m(-12), to = m(12), a = num(from + '-01'), b = num(to + '-28') + 3, X = SRC.days() || {}, hol = {};
  const name = s => s === 'all' ? '교회학교 전체' : s === 'c' ? '교육위원회' : DS[+s[1]] || '예전 부서';
  const ev = Object.keys(X).filter(s => s !== 'c' || board).flatMap(s => vals(X[s]).flatMap(([id, e]) => spread(e, a, b).map(o => ({ s, sn: name(s), id, t: e.t, h: e.h || '', p: e.p || '', m: e.m || '', a: iso(o.a), b: iso(o.b), ...(SRC.cal()?.can(s) ? { own: { a: e.a, b: e.b || '', r: e.r || '', e: e.e || '' } } : {}) })))).sort((p, q) => (p.a + p.h).localeCompare(q.a + q.h));
  for (let y = +from.slice(0, 4); y <= +to.slice(0, 4); y++) { const { H, C } = special(y); [H, C].forEach(o => vals(o).forEach(([n, t]) => { if (n >= a && n <= b) (hol[iso(+n)] ||= []).push(...t); })); }
  return { ev, hol, from, to };
}
/* 표지의 큰 글씨는 누구나 '교사수첩'이고, 아래 작은 글씨(owner)에 소속과 이름을 넣어요 */
const base = (k, owner, group, dept) => ({ k, title: '교사수첩', owner, group, dept, key: SRC.id() ? hash(SRC.id()) : '', year: String(new Date(Date.parse(TODAY) + 14 * DAY).getUTCFullYear()), today: TODAY, sun: SUN, roles: SRC.roles, at: SRC.at?.() || k, first: SRC.first() === 'd' ? 1 : 0, deco: String(SRC.deco() || ''), pens: SRC.cal()?.scopes() || [], ...plans(k === 'c' && $('bt').querySelector('[data-g="tab:plan"],[data-b="plan"]')) });

/* 오늘 마음. s: 기도를 부탁했는지, new: 부탁한 뒤에 바뀌었는지 */
const feeling = S => { const c = S.cd?.[TODAY]; return c ? { f: c.f, m: c.m || '', s: c.s ? 1 : 0, new: c.s && (c.s.f !== c.f || c.s.m !== (c.m || '')) ? 1 : 0 } : null; };

/* ---------- 역할마다 보여 줄 것 ---------- */
const VIEW = {
  t({ S, U, K, T, DEPT, un, W, fk, photo }) {
    const me = T[U.me], id = new Set(K.map(k => k.id)), N = i => K.find(k => k.id === i), log = S.cd && vals(S.cd).sort((a, b) => a[0] < b[0] ? 1 : -1);
    return {
      ...base('t', `${DEPT} ${me.c} · ${me.n}`, me.c, `${DEPT} ${me.c}`), cls: me.c, name: me.n, img: src(me.f), body: body(me.f), sent: !!S.subs[U.me], faces: photo ? 1 : 0,   // faces: 친구들 얼굴 사진을 넣을 수 있는지
      kids: K.map(k => ({ id: k.id, n: k.n, pic: PIC[k.id] ? 1 : 0, img: src(fk(k)), body: body(k.a || [12, 10, 17, 14, 9, 11][(k.f || 0) % 6]), h: k.h || '', w: k.w || '' })),
      un: un.map(x => ({ n: x.k.n, w: x.n })), week: W.map(x => ({ id: x.k.id, n: x.k.n, img: src(fk(x.k)), why: x.R.join(', '), on: !!x.on, done: !!S.done[x.k.id] })),
      visits: sort(S.visits.filter(v => id.has(v.k))).slice(0, 80).map(v => ({ i: v.id, n: N(v.k).n, d: v.d, t: v.t, m: v.m || '', x: v.n || '', s: v.s ? 1 : 0 })),
      feel: log ? log.slice(0, 60).map(([d, c]) => ({ d, f: c.f, m: c.m || '', s: c.s ? 1 : 0 })) : null, mood: feeling(S),
      pr: sort(S.pr.filter(p => p.k === 'c' + U.me || id.has(p.k))).map(p => ({ i: p.id, n: p.k[0] === 'c' ? '우리 반 모두' : N(p.k).n, d: p.d, m: p.m, s: p.s ? 1 : 0, ok: p.ok || '' })), how: ways('vt'), say: { m: words('pm'), n: words('pn'), p: words('pp') },
    };
  },
  // 사역교사: 반 자료는 없고, 본인이 적은 글과 부서 일정만 보내요
  m({ S, U, T, DEPT }) {
    const me = T[U.me], my = S.my, log = S.cd && vals(S.cd).sort((a, b) => a[0] < b[0] ? 1 : -1);
    return {
      ...base('m', `${DEPT} · ${me.n}`, DEPT, DEPT), name: me.n, img: src(me.f), body: body(me.f), mine: 'd' + DS.indexOf(DEPT), write: true, my: my ? { v: my.v, g: my.g, d: my.d, all: [...DUTY, ...my.d.filter(x => !DUTY.includes(x))], l: my.l.map(x => ({ i: x.i, t: x.t, on: x.on })), p: my.p.map(x => ({ i: x.i, d: x.d, m: x.m, ok: x.ok })) } : null,
      feel: log ? log.slice(0, 60).map(([d, c]) => ({ d, f: c.f, m: c.m || '', s: c.s ? 1 : 0 })) : null, mood: feeling(S),
    };
  },
  h({ S, T, DEPT, ME, C, L, HT, fk, isNew, nwk, same, sec, due, far }) {
    const has = k => HT.some(x => x[0] === k), care = has('care'), write = !sec || !!ME.all, own = v => ME.all ? v.o === 'p' : !sec && !v.o, me = ME.t || '부장님', X = has('team') ? SRC.crew() : null, K = i => S.kids.find(k => k.id === i), P = X && roomsOf(X.rooms, X.d), at = c => T[c] ? T[c].c : '';
    const boss = c => X && vals(X.mem).filter(([, a]) => a.r === 't' && (a.k ? a.k === c[0] : a.c === c[1].n)).map(([, a]) => a.n + ' 선생님').join(', '), NAME = { t: '교사', s: '간사', h: '부장', p: '담당교역자' };
    return {
      ...base('h', `${DEPT} · ${ME.n} ${me}`, DEPT, DEPT), name: `${ME.n} ${me}`, body: body(ME.f), care, team: !!X, write, report: !sec, how: ways('ht'), say: { m: words('ph') }, same: !!same, sent: !!S.rep, count: S.kids.filter(k => k.c >= 0).length, crew: T.length, mine: 'd' + DS.indexOf(DEPT),
      rooms: C.map((c, i) => ({ c: c.c, n: T[i].n, img: src(T[i].f), body: body(T[i].f), sub: !!S.subs[i], enr: c.enr, here: S.subs[i] ? c.h[5] : 0, on: S.subs[i] ? c.on : 0, rec: c.enr - due[i], kids: S.kids.filter(k => k.c === i).map(k => ({ n: k.n, w: k.w || '', img: src(fk(k)) })) })),
      far: [...far].sort((a, b) => !!a.v - !!b.v || b.n - a.n).map(x => ({ n: x.k.n, c: at(x.i), w: x.n, ok: !!x.v, img: src(fk(x.k)) })),
      people: care ? T.map((t, i) => ({ n: t.n, w: t.c, img: src(t.f), last: L[i], gap: gap(L[i]) })) : [],
      notes: care ? sort(S.tv.filter(v => T[v.k])).slice(0, 120).map(v => ({ i: own(v) ? v.id : '', from: own(v) ? '' : v.o ? '담당교역자님 기록' : '부장님 기록', n: T[v.k].n, w: at(v.k), d: v.d, t: v.t, m: v.m || '', x: v.n || '' })) : [],
      // 선생님이 가려 둔 이야기는 담당교역자님에게만 보내요
      visits: sort(S.visits.filter(v => K(v.k)?.c >= 0)).slice(0, 120).map(v => { const k = K(v.k), lock = v.s && !ME.all; return { n: k.n, c: at(k.c), d: v.d, t: v.t, m: lock ? '' : v.m || '', x: lock ? '' : v.n || '', lock: lock ? 1 : 0 }; }),
      fresh: S.kids.filter(k => k.c >= 0 && isNew(k)).map(k => ({ n: k.n, c: at(k.c), w: nwk(k), img: src(fk(k)) })),
      safe: S.kids.filter(k => k.c >= 0 && S.sf[k.id]).map(k => { const s = S.sf[k.id]; return { n: k.n, c: at(k.c), a: s.a || '', p: s.p || '', m: s.m || '' }; }),
      pr: sort(S.pr.filter(p => p.s || ME.all)).flatMap(p => { const c = p.k[0] === 'c' ? +p.k.slice(1) : K(p.k)?.c; return c >= 0 && T[c] ? [{ n: p.k[0] === 'c' ? '우리 반 모두' : K(p.k).n, c: at(c), m: p.m, ok: p.ok ? 1 : 0 }] : []; }),
      hugs: care ? hugs.filter(x => num(TODAY) - num(x.o.a) < 7).map(x => ({ n: x.n, c: x.c, f: x.o.f, m: x.o.m || '', a: x.o.a })) : [],
      pend: X ? vals(X.ask).filter(([, a]) => a.r === 't').map(([, a]) => ({ n: a.n, w: a.c || '' })) : [],
      staff: X ? vals(X.mem).filter(([, a]) => NAME[a.r]).sort((a, b) => 'hpst'.indexOf(a[1].r) - 'hpst'.indexOf(b[1].r) || String(a[1].c || '').localeCompare(b[1].c || '', 'ko')).map(([u, a]) => ({ k: hash(u), n: a.n + (a.r === 't' ? ' 선생님' : ''), w: a.r === 't' ? a.c : NAME[a.r], img: src(X.face(u, a.f)) })) : T.map(t => ({ k: hash('t' + t.n + t.c), n: t.n, w: t.c, img: src(t.f) })),
      classes: P?.length ? P.map(c => ({ n: c[1].n, w: boss(c) })) : T.filter(t => !t.m).map(t => ({ n: t.c, w: t.n })),
    };
  },
  c({ ME, R }) {
    const tab = k => !!$('bt').querySelector(`[data-g="tab:${k}"],[data-b="${k}"]`), ld = tab('ld'), RN = { h: '부장', s: '간사' }, ago = d => Math.round((num(SUN) - num(d)) / 7), of = d => DS[+String(d)[1]] || '예전 부서';
    const M = new Map(), nk = o => [o.d, o.r, String(o.n).replace(/\s/g, '')].join('|'), pen = SRC.lead(), notes = ld ? vals(SRC.notes()).map(([i, o]) => ({ ...o, i })).sort((a, b) => b.a.localeCompare(a.a) || b.at - a.at) : [];
    if (ld) { vals(SRC.people()).forEach(([u, p]) => { if (RN[p.r]) M.set(nk(p), { ...p, img: src(SRC.face?.(u, p.f) ?? p.f) }); }); notes.forEach(o => { if (!M.has(nk(o))) M.set(nk(o), { n: o.n, d: o.d, r: o.r, img: src(13) }); }); }
    return {
      ...base('c', '교육위원회' + (ME.n ? ` · ${ME.n} 위원님` : ''), '교육위원회', '교육위원회'), name: ME.n ? ME.n + ' 위원님' : '위원님', mine: '', plan: tab('plan'), ld, write: ld, top: tab('ask'), wait: A.P,
      mates: vals(SRC.people()).filter(([, p]) => p.r === 'c').sort((a, b) => String(a[1].n).localeCompare(b[1].n, 'ko')).map(([u, p]) => ({ k: hash(u), n: p.n, w: '교육위원회', img: src(SRC.face?.(u, p.f) ?? p.f) })),
      rows: R.map(r => r.wait ? { d: r.d, wait: 1, old: r.old || '' } : { d: r.d, enr: r.enr, here: r.h[5], sv: r.sv, tv: r.tv, care: r.care, un: r.un, was: r.h[4] }), text: $('copy').words?.() || '',
      sums: [0, 1, 2, 3, 4, 5].map(i => R.reduce((s, r) => s + ((r.h || [])[i + (r.old ? ago(r.old) : 0)] || 0), 0)), days: [5, 4, 3, 2, 1, 0].map(n => { const [, m, d] = iso(num(SUN) - 7 * n).split('-'); return `${+m}/${+d}`; }),
      people: [...M].sort((a, b) => a[1].d.localeCompare(b[1].d) || a[1].r.localeCompare(b[1].r)).map(([k, p]) => { const l = last(notes.filter(o => nk(o) === k).map(o => o.a)); return { k, n: p.n, w: `${of(p.d)} ${RN[p.r]}`, img: p.img, last: l, gap: gap(l) }; }),
      how: pen?.HOW || [], say: { m: pen?.QUICK || [] }, depts: DS.map((n, i) => ['d' + i, n]).filter(x => x[1]),
      notes: notes.slice(0, 120).map(o => ({ ...(pen?.mine(o.i) ? { i: o.i, k: nk(o) } : {}), n: o.n, w: `${of(o.d)} ${RN[o.r]}`, d: o.a, t: o.t, m: o.m || '', x: o.x || '', by: o.wn || '' })),
    };
  },
};

/* ---------- 보내기 ---------- */
function push() {
  if (!frame || !live || !A) return; let vm; try { vm = VIEW[role](A); } catch (e) { console.warn('diary', e); return quit('다이어리를 열지 못했어요. 대시보드는 그대로 쓸 수 있어요'); }
  const j = JSON.stringify(vm); if (j === sent) return;
  sent = j; post({ vm });
}
const post = o => frame?.contentWindow.postMessage(o, location.origin === 'null' ? '*' : location.origin);
/* 한꺼번에 여러 번 그려도 한 번만 보내요 */
let queued = 0; export const refresh = () => { if (frame && !queued) queued = setTimeout(() => { queued = 0; push(); }, 60); };
export function feed(r, a) { role = r; A = a; refresh(); start(); }
export function feedHugs(L) { hugs = L; refresh(); }
/* 날짜가 바뀌어 새로 열기 전에 묻는 것: 다이어리에서 글을 적고 있는지 */
export const writing = () => !!frame && typing;

/* ---------- 열고 닫기 ---------- */
export const hook = f => { act = f; };
export function openDiary() {
  if (frame || !A) return; frame = document.createElement('iframe'); frame.id = 'dyf'; frame.title = '3D 다이어리'; frame.src = 'diary/index.html'; live = typing = false; sent = '';
  [...document.body.children].forEach(e => { if (!e.inert && e.id !== 'tNow' && e.tagName !== 'DIALOG' && e.tagName !== 'SCRIPT') { e.inert = true; e.dataset.dy = ''; } });   // 음악 재생 창은 다이어리 위에서도 눌려요
  document.body.append(frame); document.body.classList.add('dmo'); frame.focus(); history.pushState({ diary: 1 }, '');   // 휴대폰의 뒤로 가기로도 나올 수 있어요
  slow = setTimeout(() => quit('다이어리를 여는 데 너무 오래 걸려서 대시보드로 돌아왔어요'), 45000);
}
/* 먼저 열 화면을 3D 다이어리로 골랐으면, 수첩을 연 뒤 한 번만 저절로 펼쳐요. 대시보드로 돌아온 뒤에는 다시 열지 않아요 */
let began = '';
export const first = () => SRC.first(), setFirst = v => { SRC.setFirst(v); refresh(); };
function start() { const id = SRC.id(); if (!id || began === id) return; began = id; if (SRC.first() === 'd') setTimeout(() => { if (A && !document.querySelector('dialog[open]')) openDiary(); }); }
function drop() {
  if (!frame) return false; clearTimeout(slow); frame.remove(); frame = null; live = typing = false; sent = ''; document.body.classList.remove('dmo');
  document.querySelectorAll('[data-dy]').forEach(e => { e.inert = false; delete e.dataset.dy; }); return true;
}
export function closeDiary() { if (hold) return; if (!SRC.id()) began = ''; if (drop() && history.state?.diary) history.back(); hugs = []; A = null; }
/* then: 뒤로 가기가 끝난 다음에 할 일 (그 전에 옮기면 브라우저가 예전 자리로 되돌려 놓아요) */
function quit(t, then) { if (!drop()) return; const f = () => then && setTimeout(then); if (history.state?.diary) { window.addEventListener('popstate', f, { once: true }); history.back(); } else f(); if (t) say(t); else if (!then) [...document.querySelectorAll('#ydy')].find(b => b.offsetParent)?.focus({ preventScroll: true }); }
/* 뒤로 가기: 다이어리에서 글을 적고 있으면 나가지 않고 알려 줘요 */
window.addEventListener('popstate', () => { if (frame && typing) { history.pushState({ diary: 1 }, ''); return post({ hold: 1 }); } drop(); });

/* ---------- 다이어리에서 적기 ---------- */
let DO = null;
async function write({ id, op, v }) {
  DO ||= writer((...a) => act(...a), SRC); const f = Object.hasOwn(DO[role] || {}, op) && DO[role][op]; let r;
  try { r = f && A ? await f(v || {}, A) : '지금은 할 수 없어요'; } catch (e) { console.warn('diary', op, e); r = '저장하지 못했어요. 대시보드에서 다시 해 주세요'; }
  push(); post({ done: id, ok: r === true, t: r === true ? '' : String(r || '저장하지 못했어요') });
}
/* 대시보드의 알림 글과 ‘되돌리기’를 다이어리에도 보여 줘요 */
new MutationObserver(() => { if (frame && live) post({ msg: $('msg').firstChild.textContent, undo: !$('msg').lastChild.hidden }); }).observe($('msg').firstChild, { childList: true, characterData: true, subtree: true });

/* 다이어리에서 고른 일을 대시보드에서 열어요. 정해 둔 자리만 열 수 있어요 */
const GO = { m: ['mserve', 'mpray', 'mhome', 'feel', 'cal'], t: ['att', 'visit', 'feel', 'cal'], h: ['tv', 'report', 'team', 'cal'], c: ['ld', 'cal', 'ask'] };
function leave(v) {
  const [k, id] = String(v).split(':'); if (!GO[role]?.includes(k)) return; const a = A, to = () => {
  if (k === 'visit' && !a.K.some(x => x.id === id) || k === 'tv' && !a.T[id]) return act('go', 'care');
  if (k === 'visit' || k === 'tv') return act('do', `${k}:${id}`);
  if (k === 'mhome') return act('go', 'home', 'mv');
  if (k === 'feel') return act('go', 'home', 'yc'); if (k === 'report') return act('go', 'dept', 'report'); act('go', k);
  }; quit('', to);
}
window.addEventListener('message', e => {
  if (!frame || e.source !== frame.contentWindow || !e.data?.diary) return; const { diary, v } = e.data;
  if (diary === 'ready') { live = true; push(); }
  else if (diary === 'open') { clearTimeout(slow); frame.dataset.ok = 1; }
  else if (diary === 'close') quit('');
  else if (diary === 'edit') typing = !!v;
  else if (diary === 'go') leave(v);
  else if (diary === 'do') write(v || {});
  else if (diary === 'undo') { if ($('msg').classList.contains('on') && !$('msg').lastChild.hidden) $('msg').lastChild.click(); }
  else if (diary === 'first') setFirst(v ? 'd' : '');
  else if (diary === 'deco') { if (typeof v === 'string' && v.length < 9000) SRC.setDeco(v); }   // 스티커와 키링. 그림 이름과 자리만 들어 있어요
  else if (diary === 'role' && SRC.role && SRC.roles.some(r => r[0] === v)) { hold = true; try { SRC.role(v); } finally { hold = false; } refresh(); }
  else if (diary === 'fail') { console.warn('diary', v); quit(v === 'webgl' ? '이 기기에서는 3D 다이어리를 열 수 없어요. 대시보드를 써 주세요' : '다이어리를 열지 못했어요. 대시보드는 그대로 쓸 수 있어요'); }
});
