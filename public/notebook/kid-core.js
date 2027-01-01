/* 학생 다이어리 ‘모리아수첩’의 자료와 적기. 실제 화면(kid.js)과 미리보기(tools/teacher-notebook/student-preview)가 함께 써요.
   자료 D 는 글자 하나로 묶어 tn/sd/<uid> 에 저장해요 (본인만 읽어요).
   qt 큐티, todo 할 일, feel 마음, pr 기도, th 감사, plan 내 일정, rd 읽은 말씀 번호 */
const DAY = 864e5, pad = n => String(n).padStart(2, '0'), KEYS = ['qt', 'todo', 'feel', 'pr', 'th', 'plan', 'rd'];
export const today = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const at = (n, d) => new Date(Date.parse(d) + n * DAY).toISOString().slice(0, 10);
const str = (v, n) => String(v ?? '').trim().slice(0, n), date = v => /^20\d\d-\d\d-\d\d$/.test(v || '') && !isNaN(Date.parse(v)) ? v : '';
let seq = 0; const nid = () => 'n' + Date.now().toString(36) + (seq++ % 1296).toString(36);
export const MAX = 29000;
export function load(t) { let o = null; try { o = JSON.parse(t); } catch (_) {} return Object.fromEntries(KEYS.map(k => [k, Array.isArray(o?.[k]) ? o[k] : []])); }
/* 너무 길어지면 오래된 것부터 비워요: 마친 할 일, 마음, 읽은 표시. 직접 쓴 큐티와 기도는 지우지 않아요 */
export function pack(D) {
  const o = { ...D, rd: D.rd.slice(-200), feel: D.feel.slice(0, 120) }; let j = JSON.stringify(o);
  while (j.length > MAX) { const i = o.todo.findIndex(x => x.on); if (i >= 0) o.todo = o.todo.filter((_, n) => n !== i); else if (o.feel.length > 14) o.feel = o.feel.slice(0, -1); else return null; j = JSON.stringify(o); }
  return j;
}
/* 선생님께 보낸 큐티 (tn/sq) */
export const shares = D => Object.fromEntries(D.qt.filter(q => q.s).map(q => [q.i, { d: q.d, r: q.r, f: q.f, ...(q.a ? { a: q.a } : {}) }]));

const month = (m, n) => { const d = new Date(m + '-01'); d.setUTCMonth(d.getUTCMonth() + n); return d.toISOString().slice(0, 7); };
/* 반복 일정을 from ~ to 사이에 펼쳐요. w 매주, m 매달 같은 날짜, n 매달 같은 주 같은 요일 */
export function spread(e, from, to) {
  const L = [], len = e.b ? Math.round((Date.parse(e.b) - Date.parse(e.a)) / DAY) : 0, put = a => { const b = at(len, a); if (b >= from && a <= to && (!e.e || a <= e.e)) L.push([a, b]); };
  if (e.r === 'w') { let k = Math.max(0, Math.floor((Date.parse(from) - Date.parse(e.a)) / DAY / 7) - Math.ceil(len / 7) - 1); for (; at(7 * k, e.a) <= to; k++) put(at(7 * k, e.a)); }
  else if (e.r === 'm' || e.r === 'n') {
    const n = +e.a.slice(8), wd = new Date(e.a).getUTCDay();
    for (let k = 0, m = e.a.slice(0, 7); m <= to.slice(0, 7); m = month(e.a.slice(0, 7), ++k)) { const x = e.r === 'm' ? n : 1 + (wd - new Date(m + '-01').getUTCDay() + 7) % 7 + 7 * Math.floor((n - 1) / 7), last = new Date(Date.UTC(+m.slice(0, 4), +m.slice(5), 0)).getUTCDate(); if (x <= last) put(m + '-' + pad(x)); }
  } else put(e.a);
  return L;
}
/* 다이어리(diary/)에 보낼 자료. I: {owner, group, dept, name, img, body, key, deco, share 담임 선생님께 보낼 수 있는지}, W: 받은 말씀 */
export function view(D, I, W, now = today()) {
  const from = month(now.slice(0, 7), -12), to = month(now.slice(0, 7), 12), a = from + '-01', b = to + '-28';
  const ev = D.plan.flatMap(e => spread(e, a, b).map(([x, y]) => ({ s: 'me', sn: '내 일정', id: e.id, t: e.t, h: e.h || '', p: e.p || '', m: e.m || '', a: x, b: y, own: { a: e.a, b: e.b || '', r: e.r || '', e: e.e || '' } }))).sort((p, q) => (p.a + p.h).localeCompare(q.a + q.h));
  return { k: 's', at: 's', title: '모리아수첩', key: '', deco: '', ...I, year: String(new Date(Date.parse(now) + 14 * DAY).getUTCFullYear()), today: now, sun: at(-new Date(now).getUTCDay(), now), roles: null, first: 0, pens: [['me', '내 일정']], ev, hol: {}, from, to, mine: '', write: true,
    mood: D.feel.find(x => x.d === now) || null, feel: D.feel, qt: D.qt, todo: D.todo, pr: D.pr, th: D.th, words: W.map(w => ({ ...w, on: D.rd.includes(w.i) ? 1 : 0 })) };
}
/* 다이어리에서 적은 것. 했으면 아무것도 돌려주지 않고, 못 하면 까닭을 적은 글을 돌려줘요 */
export function act(D, op, v, { now = today(), share = true } = {}) {
  const one = (k, i) => D[k].find(x => x.i === i), gone = '이미 바뀌었거나 지워진 기록이에요', far = '담임 선생님이 정해지면 보낼 수 있어요', full = k => D[k].length >= 300 && '너무 많이 모였어요. 오래된 것을 지우고 적어 주세요';
  const DO = {
    feel({ f, m }) { if (![0, 1, 2, 3, 4].includes(f)) return '마음에 가까운 표정을 골라 주세요'; const o = D.feel.find(x => x.d === now); if (o) { o.f = f; if (m != null) o.m = str(m, 60); } else D.feel.unshift({ d: now, f, m: str(m, 60) }); },
    stodo({ t, d }) { if (!str(t, 40)) return '할 일을 적어 주세요'; if (full('todo')) return full('todo'); D.todo.push({ i: nid(), t: str(t, 40), d: date(d), on: 0 }); },
    stick({ i }) { const x = one('todo', i); if (!x) return gone; x.on = x.on ? 0 : 1; },
    sclean() { D.todo = D.todo.filter(x => !x.on); },
    sread({ i }) { D.rd = D.rd.includes(i) ? D.rd.filter(x => x !== i) : [...D.rd, String(i).slice(0, 24)]; },
    sshare({ i }) { const x = one('qt', i); if (!x) return gone; if (!x.s && !share) return far; x.s = x.s ? 0 : 1; },
    sans({ i }) { const x = one('pr', i); if (!x) return gone; x.ok = x.ok ? '' : now; },
    sdel({ k, i }) { if (!['todo', 'qt', 'pr', 'th'].includes(k) || !one(k, i)) return gone; D[k] = D[k].filter(x => x.i !== i); },
    sadd({ k, m }) { if (!['pr', 'th'].includes(k)) return gone; if (!str(m, 100)) return '한 줄만 적어 주세요'; if (full(k)) return full(k); D[k].unshift({ i: nid(), d: now, m: str(m, 100), ...(k === 'pr' ? { ok: '' } : {}) }); },
    sqt(v) {
      if (!str(v.r, 30)) return '어떤 말씀인지 적어 주세요'; if (!str(v.f, 300)) return '마음에 남은 것을 한 줄만 적어 주세요'; if (v.s && !share) return far;
      const o = { r: str(v.r, 30), f: str(v.f, 300), a: str(v.a, 60), s: v.s ? 1 : 0, w: str(v.w, 24) }, x = v.i && one('qt', v.i); if (v.i && !x) return gone;
      if (x) Object.assign(x, o); else { if (full('qt')) return full('qt'); D.qt.unshift({ i: nid(), d: now, ...o }); } if (o.w && !D.rd.includes(o.w)) D.rd.push(o.w);
    },
    plan({ id, v }) {
      if (!str(v?.t, 30)) return '제목을 적어 주세요'; if (!date(v.a)) return '날짜를 골라 주세요'; if (date(v.b) && v.b < v.a) return '끝나는 날이 시작하는 날보다 빨라요';
      const o = { t: str(v.t, 30), a: v.a, b: date(v.b) > v.a ? v.b : '', h: /^\d\d:\d\d$/.test(v.h) ? v.h : '', p: str(v.p, 20), r: ['w', 'm', 'n'].includes(v.r) ? v.r : '', e: date(v.e), m: str(v.m, 200) }, x = D.plan.find(e => e.id === id);
      if (id && !x) return gone; if (x) Object.assign(x, o); else { if (full('plan')) return full('plan'); D.plan.push({ id: nid(), ...o }); }
    },
    unplan({ id }) { if (!D.plan.some(e => e.id === id)) return gone; D.plan = D.plan.filter(e => e.id !== id); },
  };
  return Object.hasOwn(DO, op) ? DO[op](v || {}) : '지금은 할 수 없어요';
}
