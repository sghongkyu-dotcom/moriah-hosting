/* 교사 수첩 캘린더: 교회학교 전체(all)와 부서별(d0~d9) 일정
   tn/cal/<all 또는 부서>/<번호> = {t 제목, a 시작, b 끝, h 시각, p 장소, m 메모, r 반복, e 반복 끝, n 적은 사람}
   승인받은 분은 모두 볼 수 있고, 부서 일정은 그 부서 분들이, 전체 일정은 교육위원이 적어요 (규칙이 지켜요) */
import { DS, $, esc, say } from './notebook.js';
import { scene, layer, pause, flip } from './scene.js';

const DAY = 864e5, WD = '일월화수목금토', two = n => String(n).padStart(2, '0'), num = s => Math.round(Date.parse(s + 'T00:00:00Z') / DAY), D = n => new Date(n * DAY), iso = n => D(n).toISOString().slice(0, 10), wd = n => (n % 7 + 11) % 7;
const ymd = (y, m, d) => Math.round(Date.UTC(y, m - 1, d) / DAY), today = () => { const t = new Date(); return ymd(t.getFullYear(), t.getMonth() + 1, t.getDate()); };
const say1 = n => `${D(n).getUTCMonth() + 1}월 ${D(n).getUTCDate()}일`, vals = o => Object.entries(o || {});
const clock = h => { const [a, b] = h.split(':').map(Number); return `${a < 12 ? '오전' : '오후'} ${a % 12 || 12}시${b ? ` ${b}분` : ''}`; };

/* ---------- 공휴일과 교회 절기 ---------- */
const memo = {};
export function special(y) {
  if (memo[y]) return memo[y]; const H = {}, C = {}, hol = (n, t, sub) => { (H[n] ||= []).push(t); if (sub) S.push([n, sub]); }, S = [];
  hol(ymd(y, 1, 1), '새해 첫날'); hol(ymd(y, 3, 1), '삼일절', 1); if (y > 2025) hol(ymd(y, 5, 1), '노동절', 1); hol(ymd(y, 5, 5), '어린이날', 1); hol(ymd(y, 6, 6), '현충일'); if (y > 2025) hol(ymd(y, 7, 17), '제헌절', 1); hol(ymd(y, 8, 15), '광복절', 1); hol(ymd(y, 10, 3), '개천절', 1); hol(ymd(y, 10, 9), '한글날', 1); hol(ymd(y, 12, 25), '성탄절', 1);
  try {   // 음력 명절은 브라우저의 한국 음력 달력으로 찾아요
    const f = new Intl.DateTimeFormat('en-u-ca-dangi', { month: 'numeric', day: 'numeric', timeZone: 'UTC' });
    if (f.resolvedOptions().calendar === 'dangi') for (let n = ymd(y, 1, 10); n < ymd(y, 11, 1); n++) { const x = f.format(D(n)); if (x === '1/1' || x === '8/15') { const t = x === '1/1' ? '설날' : '추석'; hol(n - 1, t + ' 연휴', 2); hol(n, t, 2); hol(n + 1, t + ' 연휴', 2); } if (x === '4/8') hol(n, '부처님 오신 날', 1); }
  } catch (_) {}
  const done = new Set(); S.sort((a, b) => a[0] - b[0]).forEach(([n, k]) => { const w = wd(n), dup = H[n].length > 1; if (!(w === 0 || (k === 1 && w === 6) || dup) || done.has(n)) return; done.add(n); let x = n + 1; while (H[x] || wd(x) === 0 || wd(x) === 6) x++; H[x] = ['대체공휴일']; });
  const a = y % 19, b = y / 100 | 0, c = y % 100, h = (19 * a + b - (b >> 2) - ((b - ((b + 8) / 25 | 0) + 1) / 3 | 0) + 15) % 30, l = (32 + 2 * (b % 4) + 2 * (c >> 2) - h - c % 4) % 7, m = (a + 11 * h + 22 * l) / 451 | 0, q = h + l - 7 * m + 114, E = ymd(y, q / 31 | 0, q % 31 + 1);
  const sun = (mo, k) => { const f = ymd(y, mo, 1); return f + (7 - wd(f)) % 7 + 7 * (k - 1); }, ad = ymd(y, 12, 25) - (wd(ymd(y, 12, 25)) || 7) - 21;
  [[E - 46, '사순절 시작'], [E - 7, '종려주일'], [E - 2, '성금요일'], [E, '부활절'], [E + 49, '성령강림주일'], [sun(5, 1), '어린이주일'], [sun(5, 2), '어버이주일'], [sun(7, 1), '맥추감사주일'], [sun(11, 3), '추수감사주일'], [ad, '대림절 시작']].forEach(([n, t]) => (C[n] ||= []).push(t));
  return memo[y] = { H, C };
}

/* ---------- 반복 일정 펼치기 ---------- */
export function spread(ev, from, to) {
  const a = num(ev.a), len = Math.max(0, num(ev.b || ev.a) - a), end = Math.min(to, ev.e ? num(ev.e) : to), out = [], push = n => { if (n >= a && n + len >= from && n <= end) out.push({ a: n, b: n + len }); };
  if (!ev.r) { if (a <= to && a + len >= from) out.push({ a, b: a + len }); return out; }
  if (ev.r === 'w') { for (let n = a + Math.max(0, Math.floor((from - len - a) / 7)) * 7; n <= end; n += 7) push(n); return out; }
  const s = D(a), k = Math.ceil(s.getUTCDate() / 7), w = wd(a);
  for (let y = D(from - len).getUTCFullYear(), m = D(from - len).getUTCMonth() + 1; ymd(y, m, 1) <= end; m === 12 ? (y++, m = 1) : m++) {
    const last = ymd(m === 12 ? y + 1 : y, m === 12 ? 1 : m + 1, 1) - 1, n = ev.r === 'm' ? ymd(y, m, s.getUTCDate()) : ymd(y, m, 1) + (w - wd(ymd(y, m, 1)) + 7) % 7 + 7 * (k - 1); if (n <= last) push(n);
  }
  return out;
}

/* X: {data(), denied(), me(): {n, d, admin, board}, save({'어디/번호': 내용})}
   어디: all 교회학교 전체, d0~d9 부서, c 교육위원회(위원만 보여요). admin 은 모두 고치고, board(교육위원)는 전체와 위원회 것을 고쳐요 */
export function calendar(X) {
  let y = 0, m = 0, sel = 0, on = null, ed = null;
  /* 배경 그림: 화면에 보일 때만 움직여요 */
  const eye = new IntersectionObserver(L => L.forEach(e => e.target.querySelector('.sc').classList.toggle('away', !e.isIntersecting)));
  const me = () => X.me(), scopes = () => [...(me().board ? [['c', '교육위원회']] : []), ['all', '교회학교 전체'], ...DS.map((n, i) => ['d' + i, n]).filter(x => x[1])], name = s => s === 'all' ? '교회학교 전체' : s === 'c' ? '교육위원회' : DS[+s[1]] || '부서', can = s => !X.denied() && (me().admin || s === me().d || (!!me().board && (s === 'all' || s === 'c')));
  const list = (from, to, S) => [...S].flatMap(s => vals((X.data() || {})[s]).flatMap(([id, ev]) => spread(ev, from, to).map(o => ({ ...o, s, id, ev })))).sort((p, q) => p.a - q.a || (q.b - q.a) - (p.b - p.a) || (p.ev.h || '').localeCompare(q.ev.h || '') || (p.s === 'all' ? -1 : 0));
  const bar = (s, cls, st) => `class="${cls}ev${s === 'all' ? ' all' : s === 'c' ? ' com' : ''}" style="${s === 'all' || s === 'c' ? '' : `--h:${hues[+s[1]]};`}${st}"`, hues = [18, 48, 88, 140, 190, 235, 285, 335, 110, 262], tone = s => bar(s, '', '');
  const reset = () => { on = new Set((me().admin || me().board) && !me().d ? scopes().map(x => x[0]) : ['all', me().d].filter(Boolean)); const t = today(); y = D(t).getUTCFullYear(); m = D(t).getUTCMonth() + 1; sel = t; };
  const rep = ev => ev.r === 'w' ? `매주 ${WD[wd(num(ev.a))]}요일` : ev.r === 'm' ? `매달 ${D(num(ev.a)).getUTCDate()}일` : ev.r === 'n' ? `매달 ${['첫째', '둘째', '셋째', '넷째', '다섯째'][Math.ceil(D(num(ev.a)).getUTCDate() / 7) - 1]} ${WD[wd(num(ev.a))]}요일` : '';
  const item = o => `<div class="ce"><i ${tone(o.s)}></i><div><b>${esc(o.ev.t)}</b><p class="s">${esc(name(o.s))}${o.b > o.a ? ` · ${say1(o.a)}부터 ${say1(o.b)}까지` : ''}${o.ev.h ? ' · ' + clock(o.ev.h) : ''}${o.ev.p ? ' · ' + esc(o.ev.p) : ''}${rep(o.ev) ? ' · ' + rep(o.ev) : ''}</p>${o.ev.m ? `<p>${esc(o.ev.m)}</p>` : ''}</div>${can(o.s) ? `<button data-k="edit:${o.s}:${o.id}" aria-label="${esc(o.ev.t)} 고치기">고치기</button>` : ''}</div>`;

  function draw() {
    if (!on) reset(); const f = ymd(y, m, 1), last = ymd(m === 12 ? y + 1 : y, m === 12 ? 1 : m + 1, 1) - 1, from = f - wd(f), weeks = Math.ceil((last - from + 1) / 7), to = from + weeks * 7 - 1, E = list(from, to, on), T = today(), sp = n => { const { H, C } = special(D(n).getUTCFullYear()); return { h: H[n], c: C[n] }; };
    const S = scene(m), here = me().d, R = [];
    for (let w = 0; w < weeks; w++) {
      const a = from + w * 7, b = a + 6, used = [], segs = [], more = Array(7).fill(0);
      E.filter(o => o.a <= b && o.b >= a).sort((p, q) => (q.b > q.a) - (p.b > p.a) || p.a - q.a).forEach(o => { const s = Math.max(o.a, a) - a, e = Math.min(o.b, b) - a; let l = 0; while ((used[l] ||= Array(7).fill(0)).slice(s, e + 1).some(Boolean)) l++; used[l].fill(1, s, e + 1); if (l < 3) segs.push([o, s, e, l]); else for (let i = s; i <= e; i++) more[i]++; });
      R.push(`<div class="wk7">${[0, 1, 2, 3, 4, 5, 6].map(i => { const n = a + i, x = sp(n), c = E.filter(o => o.a <= n && o.b >= n).length; return `<button data-k="day:${n}" class="${D(n).getUTCMonth() + 1 === m ? '' : 'out'} ${n === T ? 'now' : ''} ${i === 0 || x.h ? 'red' : i === 6 ? 'sat' : ''}" style="grid-column:${i + 1}" aria-pressed="${n === sel}" aria-label="${say1(n)} ${WD[i]}요일${n === T ? ' 오늘' : ''}${x.h ? ' ' + x.h[0] : ''}${x.c ? ' ' + x.c[0] : ''}, 일정 ${c}개"><b>${D(n).getUTCDate()}</b><small>${esc((x.c || x.h || [''])[0])}</small>${more[i] ? `<em>+${more[i]}</em>` : ''}</button>`; }).join('')}${segs.map(([o, s, e, l]) => `<span ${bar(o.s, (o.a < a ? 'l ' : '') + (o.b > b ? 'r ' : ''), `grid-column:${s + 1}/${e + 2};grid-row:${l + 2}`)} aria-hidden="true">${esc(o.ev.t)}</span>`).join('')}</div>`);
    }
    const P = E.filter(o => o.a <= sel && o.b >= sel), x = sp(sel), N = list(T, T + 30, on).filter(o => o.b >= T).slice(0, 6), wr = scopes().some(([s]) => can(s));
    $('cal').innerHTML = `<div class="w"><div class="banner ${S.dark ? 'dk' : ''}" style="background:${S.sky}">${layer(S.html)}<div><p>${y}년</p><h1>${m}월</h1></div><div class="act"><button data-k="go:-1" aria-label="지난달">‹</button><button data-k="now">오늘</button><button data-k="go:1" aria-label="다음 달">›</button></div>${pause('data-k="still"')}</div>
${X.denied() ? '<p class="warn">새 권한 규칙을 게시하면 일정을 적고 함께 볼 수 있어요.</p>' : ''}
<div class="pickc"><div class="chips" role="group" aria-label="볼 캘린더">${scopes().sort((p, q) => (q[0] === here) - (p[0] === here)).map(([s, n]) => `<button data-k="sc:${s}" aria-pressed="${on.has(s)}"><i ${tone(s)}></i>${esc(n)}${s === here ? ' (우리 부서)' : ''}</button>`).join('')}</div><div class="act"><button data-k="every">모두 보기</button>${here ? '<button data-k="mine">우리 부서만</button>' : ''}</div></div>
<div class="calg"><div class="card month"><div class="wd7">${[...WD].map(c => `<span>${c}</span>`).join('')}</div>${R.join('')}</div>
<div><div class="card"><div class="head"><h2>${say1(sel)} ${WD[wd(sel)]}요일</h2>${sel === T ? '<span class="tag">오늘</span>' : ''}</div>${[...(x.h || []), ...(x.c || [])].length ? `<p class="s red">${[...(x.h || []), ...(x.c || [])].map(esc).join(', ')}</p>` : ''}${P.map(item).join('') || '<p class="s" style="padding:12px 0">적어 둔 일정이 없어요.</p>'}${wr ? '<button class="go" data-k="add" style="width:100%;margin-top:14px">이날 일정 적기</button>' : ''}</div>
<div class="card"><h2>다가오는 일정</h2>${N.map(o => `<button class="nx" data-k="day:${Math.max(o.a, T)}"><i ${tone(o.s)}></i><span><b>${esc(o.ev.t)}</b><small>${say1(o.a)} ${WD[wd(o.a)]}요일${o.ev.h ? ' ' + clock(o.ev.h) : ''} · ${esc(name(o.s))}</small></span></button>`).join('') || '<p class="s" style="padding:12px 0">앞으로 30일 안에 적어 둔 일정이 없어요.</p>'}</div></div></div></div>`;
    eye.disconnect(); eye.observe($('cal').querySelector('.banner'));
  }
  /* 수첩 첫 화면에 보이는 한 줄: 2주 안의 우리 부서와 전체 일정 */
  function soon() {
    const T = today(), M = me(), S = new Set(['all', ...(M.board ? ['c'] : []), ...(M.d ? [M.d] : [])]), L = X.data() ? list(T, T + 14, S).slice(0, 3) : [];
    if (M.board) agenda(T);
    document.querySelectorAll('[data-soon]').forEach(e => { e.hidden = !L.length; e.innerHTML = L.length ? `<button data-k="open"><b>다가오는 일정</b>${L.map(o => `<span><i ${tone(o.s)}></i>${o.a <= T ? '오늘' : `${say1(o.a)}(${WD[wd(o.a)]})`} ${esc(o.ev.t)}</span>`).join('')}</button>` : ''; });
  }
  /* 교육위원회 수첩의 ‘위원회 일정’: 우리끼리 보는 일정과 함께 보는 일정. 반복 일정은 다음 한 번만 보여요 */
  function agenda(T) {
    const next = S => { const was = new Set(); return list(T, T + 60, S).filter(o => o.b >= T && !was.has(o.s + o.id) && was.add(o.s + o.id)); }, A = next(['c']), B = next(scopes().map(x => x[0]).filter(s => s !== 'c')).slice(0, 8);
    const day = o => `<div class="dy"><p>${o.a <= T ? '오늘' : `${say1(o.a)} ${WD[wd(o.a)]}요일`}</p>${item(o)}</div>`, no = '<p class="s" style="padding:16px 0">앞으로 두 달 안에 적어 둔 일정이 없어요.</p>';
    $('plan').innerHTML = `<div class="two"><div class="card"><div class="head"><div><h2>교육위원회 일정</h2><p class="s">교육위원끼리만 보고 함께 고쳐요.</p></div><button class="go" data-k="add:c">일정 적기</button></div>${A.map(day).join('') || no}</div><div class="card"><div class="head"><div><h2>교회학교와 부서 일정</h2><p class="s">선생님들도 함께 보는 일정이에요.</p></div><button data-k="open">달력으로 보기</button></div>${B.map(day).join('') || no}</div></div>`;
  }
  const isOpen = () => document.body.classList.contains('cal');
  const show = v => { document.body.classList.toggle('cal', v); $('calb').setAttribute('aria-pressed', v); $('calb').lastChild.textContent = v ? '수첩으로' : '캘린더'; $('calb').setAttribute('aria-label', v ? '수첩으로 돌아가기' : '캘린더 열기'); if (v) draw(); else $('cal').innerHTML = ''; scrollTo(0, 0); };

  /* ---------- 적기 ---------- */
  const dg = document.createElement('dialog'); dg.id = 'cd'; dg.setAttribute('aria-label', '일정 적기'); document.body.append(dg);
  const memo = s => s === 'c' ? '교육위원만 볼 수 있어요.' : '다른 부서 선생님도 볼 수 있으니 아이 이름이나 사정은 적지 말아 주세요.';
  function form(s, id) {
    if (!on) reset();
    const ev = id ? X.data()[s][id] : { a: iso(sel) }, W = scopes().filter(([x]) => can(x)); ed = { s: s || (me().d && can(me().d) ? me().d : W[0][0]), id, from: s };
    const op = [['', '반복 안 함'], ['w', '매주 같은 요일'], ['m', '매달 같은 날짜'], ['n', '매달 같은 주 같은 요일']];
    dg.innerHTML = `<h2>${id ? '일정 고치기' : '일정 적기'}</h2><form id="cf2"><fieldset><legend>어느 캘린더인가요?</legend><div class="chips">${W.map(([x, n]) => `<button type="button" data-k="to:${x}" aria-pressed="${x === ed.s}"><i ${tone(x)}></i>${esc(n)}</button>`).join('')}</div></fieldset>
<label class="fld"><b>제목</b><input name="t" maxlength="30" required value="${esc(ev.t || '')}"></label><div class="chips p">${['교사 회의', '생일 축하', '야외 예배', '성경학교', '찬양 연습'].map(t => `<button type="button" data-k="ph:${t}">${t}</button>`).join('')}</div>
<div class="duo"><label class="fld"><b>날짜</b><input type="date" name="a" required value="${ev.a}"></label><label class="fld"><b>끝나는 날</b><input type="date" name="b" value="${ev.b || ''}"></label><label class="fld"><b>시각</b><input type="time" name="h" value="${ev.h || ''}"></label><label class="fld"><b>장소</b><input name="p" maxlength="20" value="${esc(ev.p || '')}"></label><label class="fld"><b>반복</b><select name="r">${op.map(([v, n]) => `<option value="${v}" ${v === (ev.r || '') ? 'selected' : ''}>${n}</option>`).join('')}</select></label><label class="fld"><b>반복이 끝나는 날</b><input type="date" name="e" value="${ev.e || ''}"></label></div>
<label class="fld"><b>메모</b><textarea name="m" rows="2" maxlength="200">${esc(ev.m || '')}</textarea></label><p class="s" style="margin-top:12px">하루 일정이면 끝나는 날은 비워 두세요.${id && ev.r ? ' 반복 일정은 모두 함께 바뀌어요.' : ''} <span id="cdn">${memo(ed.s)}</span></p>
<div class="act" style="margin-top:18px"><button class="go">저장하기</button>${id ? '<button type="button" data-k="del">지우기</button>' : ''}<button type="button" data-k="shut">닫기</button></div>${id && ev.n ? `<p class="s" style="margin-top:12px">마지막으로 적은 분: ${esc(ev.n)}</p>` : ''}</form>`;
    dg.showModal(); dg.scrollTop = 0; if (!id) dg.querySelector('[name=t]').focus();
    $('cf2').onsubmit = async e => {
      e.preventDefault(); const F = e.target.elements, v = {}; for (const k of ['t', 'a', 'b', 'h', 'p', 'r', 'e', 'm']) { const x = F[k].value.trim(); if (x) v[k] = x; }
      const r = await store(ed.s, v, ed.id, ed.from); if (r !== true) return say(r);
      dg.close(); on.add(ed.s); sel = num(v.a); y = D(sel).getUTCFullYear(); m = D(sel).getUTCMonth() + 1; again();
    };
  }
  /* 확인하고 저장하기. 3D 다이어리도 함께 써요. 저장하면 true, 아니면 까닭 */
  async function store(s, v, id, from) {
    if (!v.t) return '제목을 적어 주세요'; if (!/^\d{4}-\d\d-\d\d$/.test(v.a || '')) return '날짜를 골라 주세요'; if (v.b && v.b < v.a) return '끝나는 날이 시작하는 날보다 빨라요'; if (v.b === v.a) delete v.b; if (v.b && num(v.b) - num(v.a) > 60) return '한 일정은 60일까지 적을 수 있어요';
    if (!v.r) delete v.e; if (v.e && v.e < v.a) return '반복이 끝나는 날을 확인해 주세요'; if (v.r === 'w' && v.b && num(v.b) - num(v.a) > 6) return '매주 반복은 7일보다 짧은 일정만 돼요'; if (me().n) v.n = me().n.slice(0, 12);
    const k = id || 'e' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7), up = { [`${s}/${k}`]: v }; if (id && from !== s) up[`${from}/${k}`] = null;
    try { await X.save(up); } catch (x) { console.warn(x); return '저장하지 못했어요. 인터넷 연결을 확인해 주세요'; }
    say('일정을 저장했어요'); return true;
  }
  async function wipe(s, id) {
    const was = X.data()[s][id]; try { await X.save({ [`${s}/${id}`]: null }); } catch (_) { return '지우지 못했어요'; }
    again(); say('일정을 지웠어요', () => X.save({ [`${s}/${id}`]: was }).then(again).catch(() => say('되돌리지 못했어요'))); return true;
  }
  const K = {
    open() { show(!isOpen()); }, still() { flip($('cal')); }, day(n) { sel = +n; const d = D(sel); y = d.getUTCFullYear(); m = d.getUTCMonth() + 1; draw(); }, now() { K.day(today()); },
    go(v) { m += +v; if (m < 1) { m = 12; y--; } if (m > 12) { m = 1; y++; } const t = D(today()); sel = t.getUTCFullYear() === y && t.getUTCMonth() + 1 === m ? today() : ymd(y, m, 1); draw(); },
    sc(s) { on.has(s) ? on.delete(s) : on.add(s); draw(); }, every() { on = new Set(scopes().map(x => x[0])); draw(); }, mine() { on = new Set([me().d]); draw(); },
    add(s) { form(s); }, edit(s, id) { form(s, id); }, to(s) { ed.s = s; $('cdn').textContent = memo(s); dg.querySelectorAll('[data-k^="to:"]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === 'to:' + s)); }, ph(t) { dg.querySelector('[name=t]').value = t; }, shut() { dg.close(); },
    async del() { const r = await wipe(ed.from, ed.id); if (r === true) dg.close(); else say(r); },
  };
  document.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b || !(b.closest('#cal,#cd,#plan,[data-soon]') || b.id === 'calb')) return; const k = b.dataset.k, [a, ...v] = k.split(':'); K[a](...v); if (!dg.open && isOpen()) $('cal').querySelector(`[data-k="${k}"]`)?.focus({ preventScroll: true }); });
  const again = () => { soon(); if (isOpen()) draw(); };
  /* 3D 다이어리에서 적기 (diary-write.js) */
  const pen = {
    can, scopes: () => scopes().filter(([s]) => can(s)),
    async put({ s, id, from, v }) {
      if (!can(s) || !scopes().some(x => x[0] === s) || id && (!can(from) || !X.data()?.[from]?.[id])) return '이 일정은 고칠 수 없어요';
      const o = {}; for (const [k, n] of [['t', 30], ['a', 10], ['b', 10], ['h', 5], ['p', 20], ['r', 1], ['e', 10], ['m', 200]]) { const x = String(v?.[k] ?? '').trim().slice(0, n); if (x) o[k] = x; }
      const r = await store(s, o, id, from); if (r === true) again(); return r;
    },
    async del({ s, id }) { return can(s) && X.data()?.[s]?.[id] ? wipe(s, id) : '이 일정은 지울 수 없어요'; },
  };
  return { pen, refresh: again, start() { on = null; $('calb').hidden = false; soon(); }, stop() { on = null; if (isOpen()) show(false); if (dg.open) dg.close(); $('calb').hidden = true; } };
}
