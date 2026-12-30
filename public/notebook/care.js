/* 교육위원회의 ‘부장·간사 돌봄’: 부서를 이끄는 분들을 만난 이야기를 남기고 교육위원끼리 함께 봐요.
   부장, 간사 본인을 비롯해 교육위원이 아닌 분께는 보이지 않고, 고치고 지우는 것은 적은 사람만 해요 (database.rules.json 의 tn/care) */
import { DS, $, esc, im, say } from './notebook.js';

const ROLE = { h: '부장', s: '간사' }, HOW = ['만남', '전화', '방문', '문자'], QUICK = ['수고에 감사를 전했어요.', '부서 운영 고민을 들었어요.', '기도제목을 나누었어요.', '건강과 가정의 안부를 나눴어요.'];
const vals = o => Object.entries(o || {}), WD = '일월화수목금토', pad = n => String(n).padStart(2, '0');
const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const day = s => { const [y, m, d] = s.split('-').map(Number); return `${y === new Date().getFullYear() ? '' : y + '년 '}${m}월 ${d}일 ${WD[new Date(y, m - 1, d).getDay()]}요일`; };
const ago = s => Math.round((Date.parse(today()) - Date.parse(s)) / 864e5);
const stamp = t => { const d = new Date(t), h = d.getHours(); return `${d.getMonth() + 1}월 ${d.getDate()}일 ${h < 12 ? '오전' : '오후'} ${h % 12 || 12}시${d.getMinutes() ? ` ${d.getMinutes()}분` : ''}`; };
const chip = (q, on, h) => `<button type="button" data-q="${esc(q)}" aria-pressed="${on}">${h}</button>`;

/* X: {data(): {번호: 기록}, people(): {uid: 회원}, face(uid, f), me(): {id, n}, now(), save(번호, 기록|null)} */
export function leaders(X) {
  const NEW = () => ({ id: '', who: '', d: '', r: 'h', t: HOW[0] }); let F = NEW(), only = '';
  const key = o => [o.d, o.r, o.n.replace(/\s/g, '')].join('|'), dept = d => DS[+d[1]] || '예전 부서';
  const log = () => vals(X.data()).map(([id, o]) => ({ ...o, id })).sort((a, b) => b.a.localeCompare(a.a) || b.at - a.at);
  /* 승인된 부장님, 간사님과, 이름을 직접 적어 기록한 분 */
  const team = () => { const M = new Map(); vals(X.people()).forEach(([u, p]) => { if (ROLE[p.r]) M.set(key(p), { ...p, u }); }); log().forEach(o => { if (!M.has(key(o))) M.set(key(o), { n: o.n, d: o.d, r: o.r }); }); return [...M].map(([k, p]) => ({ ...p, k })).sort((a, b) => a.d.localeCompare(b.d) || a.r.localeCompare(b.r) || a.n.localeCompare(b.n, 'ko')); };
  const face = p => im(p.u ? X.face(p.u, p.f) : p.f || 13), label = p => `${dept(p.d)} ${ROLE[p.r]}`;

  function shell() {
    $('ld').innerHTML = `<p class="note" style="margin:0 0 18px">교육위원 모두가 함께 봐요. 부장님, 간사님을 비롯해 교육위원이 아닌 분께는 보이지 않아요.</p>
<div class="two"><div class="card"><h2 id="ldh"></h2><form id="ldf"><fieldset><legend>어느 분인가요?</legend><div class="chips f" id="ldw"></div><div id="ldn"></div></fieldset><fieldset><legend>어떻게 만났나요?</legend><div class="chips" id="ldt"></div></fieldset><fieldset><legend>언제였나요?</legend><input type="date" id="lda" aria-label="만난 날짜" max="${today()}" value="${today()}"></fieldset>
<fieldset><legend>어떤 이야기를 나눴나요?<span>아래 말을 눌러도 돼요</span></legend><textarea id="ldm" rows="4" maxlength="600" aria-label="나눈 이야기"></textarea><div class="chips p">${QUICK.map(x => `<button type="button" data-ph="ldm">${x}</button>`).join('')}</div></fieldset><label class="fld"><b>다음에 할 일</b><input id="ldx" maxlength="60" placeholder="예: 2주 뒤에 전화하기"></label><div class="act" style="margin-top:20px"><button class="go">기록 저장하기</button><button type="button" data-q="stop" id="lds">고치기 그만두기</button></div></form></div>
<div><div class="card"><h2>마지막으로 만난 날</h2><p class="s">30일이 지나면 알려 드려요.</p><div id="ldl"></div></div><div class="card"><h2>함께 보는 기록</h2><div id="ldo"></div><div id="ldr"></div></div></div></div>`;
    $('ldf').onsubmit = submit; pick();
  }
  function pick() {
    const P = team(); if (F.who && F.who !== '-' && !P.some(p => p.k === F.who)) F.who = ''; if (F.auto && P.length && !$('ldi')?.value) F.who = ''; F.auto = !P.length; if (F.auto) F.who = '-';
    $('ldh').textContent = F.id ? '기록을 고쳐요' : '부장님, 간사님과 나눈 이야기를 적어요'; $('lds').hidden = !F.id;
    $('ldw').innerHTML = P.map(p => chip('who:' + p.k, F.who === p.k, `${face(p)}${esc(p.n)}<small style="font-weight:400">${esc(label(p))}</small>`)).join('') + chip('who:-', F.who === '-', '이름 직접 적기');
    if (F.who !== '-') $('ldn').innerHTML = '';
    else {
      const n = $('ldi')?.value || '';
      $('ldn').innerHTML = `<div class="chips" style="margin-top:12px">${DS.map((x, i) => x && chip('d:d' + i, F.d === 'd' + i, esc(x))).filter(Boolean).join('')}</div><div class="chips" style="margin:10px 0">${vals(ROLE).map(([k, x]) => chip('r:' + k, F.r === k, x)).join('')}</div><input id="ldi" maxlength="12" aria-label="이름" placeholder="이름" value="${esc(n)}">`;
    }
    $('ldt').innerHTML = HOW.map(x => chip('t:' + x, F.t === x, x)).join('');
  }
  function lists() {
    const L = log(), P = team(), me = X.me().id; if (only && !P.some(p => p.k === only)) only = '';
    $('ldl').innerHTML = P.map(p => { const v = L.find(o => key(o) === p.k), n = v && ago(v.a); return `<div class="rec">${face(p)}<div class="head" style="align-items:center"><div><b>${esc(p.n)}</b><p class="s">${esc(label(p))}</p></div><span class="tag ${!v || n > 30 ? 'no' : ''}">${!v ? '아직 만나기 전' : n > 0 ? n + '일 전' : '오늘'}</span></div></div>`; }).join('') || '<p class="s" style="padding:12px 0">승인된 부장님, 간사님이 아직 없어요. 이름을 직접 적어 기록할 수 있어요.</p>';
    $('ldo').innerHTML = P.length > 1 && L.length ? `<label class="fld" style="margin-top:12px"><select aria-label="누구의 기록을 볼까요?" id="lde" style="font:inherit;color:inherit;width:100%;min-height:48px;border:1px solid var(--line);border-radius:11px;background:var(--card);padding:8px 10px"><option value="">모든 분의 기록</option>${P.map(p => `<option value="${esc(p.k)}" ${only === p.k ? 'selected' : ''}>${esc(p.n)} (${esc(label(p))})</option>`).join('')}</select></label>` : '';
    $('ldr').innerHTML = L.filter(o => !only || key(o) === only).map(o => `<div class="rec">${face(P.find(p => p.k === key(o)))}<div><b>${esc(o.n)}</b> <span class="s">${esc(label(o))}</span><p class="s">${day(o.a)} · ${esc(o.t)}</p><p style="white-space:pre-line">${esc(o.m)}</p>${o.x ? `<p class="s">다음에 할 일: ${esc(o.x)}</p>` : ''}<p class="s">${esc(o.wn)} 위원이 ${stamp(o.at)}에 적었어요</p>${o.w === me ? `<div class="act" style="margin-top:8px"><button data-q="edit:${o.id}">고치기</button><button data-q="del:${o.id}">지우기</button></div>` : ''}</div></div>`).join('') || '<p class="s" style="padding:12px 0">아직 적은 기록이 없어요.</p>';
  }
  const BAD = '저장하지 못했어요. 인터넷 연결을 확인해 주세요', fail = e => { console.warn(e.code || e); say(BAD); };
  async function submit(e) {
    e.preventDefault(); let p = team().find(x => x.k === F.who);
    if (F.who === '-') { p = { n: $('ldi').value.trim(), d: F.d, r: F.r }; if (!p.d) return say('부서를 골라 주세요'); if (!p.n) return say('이름을 적어 주세요'); }
    if (!p) return say('어느 분인지 골라 주세요');
    const r = await store(p, F.id, { t: F.t, a: $('lda').value, m: $('ldm').value.trim(), x: $('ldx').value.trim() }); if (r !== true) return say(r);
    F = NEW(); F.who = key(p); shell(); lists();
  }
  /* 확인하고 저장하기. 저장하면 true, 아니면 까닭 */
  async function store(p, id, { t, a, m, x }) {
    const M = X.me(); if (!/^\d{4}-\d\d-\d\d$/.test(a)) return '날짜를 골라 주세요'; if (a > today()) return '아직 오지 않은 날이에요. 만난 날을 골라 주세요'; if (!m) return '나눈 이야기를 적어 주세요';
    const o = { n: p.n, d: p.d, r: p.r, t, a, m, w: M.id, wn: M.n, at: X.now() }; if (x) o.x = x;
    try { await X.save(id || 'l' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7), o); } catch (e) { console.warn(e.code || e); return BAD; }
    say('기록을 저장했어요. 교육위원 모두가 볼 수 있어요'); return true;
  }
  async function wipe(id) {
    const was = X.data()[id]; try { await X.save(id, null); } catch (e) { console.warn(e.code || e); return BAD; }
    if (F.id === id) Q.stop(); lists(); say('기록을 지웠어요', () => X.save(id, { ...was, at: X.now() }).then(lists, fail)); return true;
  }
  const Q = {
    who(k) { F.who = k; pick(); if (k === '-') $('ldi').focus(); }, d(v) { F.d = v; pick(); }, r(v) { F.r = v; pick(); }, t(v) { F.t = v; pick(); }, stop() { F = NEW(); shell(); lists(); },
    edit(id) { const o = X.data()[id]; F = { id, who: key(o), d: o.d, r: o.r, t: o.t }; shell(); $('lda').value = o.a; $('ldm').value = o.m; $('ldx').value = o.x || ''; $('ldf').parentNode.scrollIntoView({ block: 'start' }); $('ldm').focus({ preventScroll: true }); },
    async del(id) { const r = await wipe(id); if (r !== true) say(r); },
  };
  $('ld').addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (!b) return; const q = b.dataset.q, i = q.indexOf(':'); i < 0 ? Q[q]() : Q[q.slice(0, i)](q.slice(i + 1)); if (!/^(edit|del|who:-)/.test(q)) $('ld').querySelector(`[data-q="${CSS.escape(q)}"]`)?.focus({ preventScroll: true }); });
  $('ld').addEventListener('change', e => { if (e.target.id === 'lde') { only = e.target.value; lists(); $('lde').focus(); } });
  /* 다른 위원이 새로 적어도 내가 쓰던 글은 그대로 두고 목록만 바꿔요 */
  /* 3D 다이어리에서 적기 (diary-write.js) */
  const mine = id => X.data()?.[id]?.w === X.me().id, pen = {
    async put({ id, who, n, d, r, t, a, m, x }) {
      if (id && !mine(id)) return '적은 분만 고칠 수 있어요'; let p = team().find(o => o.k === who);
      if (who === '-') { if (!DS[+String(d)[1]]) return '부서를 골라 주세요'; if (!ROLE[r]) return '직분을 골라 주세요'; p = { n: String(n || '').trim().slice(0, 12), d, r }; if (!p.n) return '이름을 적어 주세요'; }
      if (!p) return '어느 분인지 골라 주세요'; if (!HOW.includes(t)) return '어떻게 만났는지 골라 주세요';
      const q = await store(p, id, { t, a: String(a || ''), m: String(m || '').trim().slice(0, 600), x: String(x || '').trim().slice(0, 60) }); if (q === true && $('ldf')) { if (F.id === id && id) { F = NEW(); shell(); } pick(); lists(); } return q;
    },
    async del(id) { return mine(id) ? wipe(id) : '적은 분만 지울 수 있어요'; }, mine, key, HOW, QUICK,
  };
  return { pen, reset() { F = NEW(); only = ''; shell(); lists(); }, refresh() { if (!$('ldf')) return; if (F.id && !(X.data() || {})[F.id]) F.id = ''; pick(); lists(); } };
}
