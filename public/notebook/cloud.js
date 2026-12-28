/* 모리아 교사 수첩: 로그인, 부서 신청, 교육위원회 승인, 저장
   게임과 다른 이름의 앱('notebook')으로 접속하므로 게임의 접속 상태와 캐릭터는 건드리지 않아요.
   데이터 위치는 tn/ 아래이고, 누가 읽고 쓰는지는 database.rules.json 의 tn 규칙이 지켜요. */
import { show, practice, blank, DS, $, esc, im, say, draw } from './notebook.js';

const CFG = { apiKey: 'AIzaSyBBi4knpiuJzxgm_LuTi2n7-28bNEjmA7o', authDomain: 'sipuna-moriah.firebaseapp.com', databaseURL: 'https://sipuna-moriah-default-rtdb.asia-southeast1.firebasedatabase.app', projectId: 'sipuna-moriah', appId: '1:326714319977:web:3693c5c6962a0f5687eef8' };
const FB = n => `https://www.gstatic.com/firebasejs/10.14.1/firebase-${n}.js`;
const ROLE = { t: '교사', h: '부장', s: '간사', c: '교육위원' }, FACES = [13, 16, 15, 19];
const UA = navigator.userAgent, TALK = /KAKAOTALK/i.test(UA), INAPP = /Instagram|FBAN|FBAV|NAVER\(inapp|Line\//i.test(UA);
const LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname);
const want = +new URLSearchParams(location.search).get('d');   // 초대 링크의 부서 (1~7)

let Au, D, auth, db, user = null, cfg = {}, offs = [], mem = null, form = null, failed = '';
const at = p => D.ref(db, 'tn/' + p);
const listen = (p, f) => { offs.push(D.onValue(at(p), s => f(s.val()), e => { console.warn(p, e.code); f(null, e); })); };
const stop = () => { offs.forEach(f => f()); offs = []; };
const parse = t => { try { return JSON.parse(t); } catch (_) { return null; } };
const vals = o => Object.entries(o || {});
const G = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.500c3.500 0 6.700 1.200 9.200 3.600l6.900-6.900C35.900 2.400 30.500 0 24 0 14.600 0 6.500 5.400 2.600 13.200l8 6.200C12.400 13.700 17.700 9.500 24 9.500z"/><path fill="#4285F4" d="M47 24.600c0-1.600-.200-3.100-.400-4.600H24v9h12.900c-.600 3-2.200 5.500-4.800 7.200l7.700 6C44.400 38 47 31.800 47 24.600z"/><path fill="#FBBC05" d="M10.500 28.600a14.500 14.500 0 0 1 0-9.200l-8-6.200a24 24 0 0 0 0 21.600z"/><path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.700-6c-2.200 1.500-4.900 2.300-8.200 2.300-6.300 0-11.600-4.200-13.500-9.900l-8 6.200C6.500 42.600 14.600 48 24 48z"/></svg>';
const K = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#191600" d="M12 3C6.500 3 2 6.500 2 10.800c0 2.800 1.900 5.200 4.700 6.600l-1 3.700c-.100.400.300.700.600.500l4.400-2.900 1.300.100c5.500 0 10-3.500 10-8S17.500 3 12 3z"/></svg>';

const gate = h => { document.body.dataset.v = 'gate'; $('box').innerHTML = h; };
const head = (n, r) => { $('who').textContent = r; $('who').hidden = !r; };

/* ---------- 로그인 ---------- */
const WHY = { 'auth/popup-closed-by-user': '로그인 창이 닫혔어요. 다시 눌러 주세요.', 'auth/cancelled-popup-request': '로그인 창이 이미 열려 있어요.', 'auth/popup-blocked': '로그인 창이 막혔어요. 주소창 옆에서 팝업을 허용한 뒤 다시 눌러 주세요.', 'auth/operation-not-allowed': '아직 이 로그인 방법이 켜져 있지 않아요. 진행하시는 분께 알려 주세요.', 'auth/unauthorized-domain': '이 주소에서는 로그인할 수 없어요. 진행하시는 분께 알려 주세요.', 'auth/network-request-failed': '인터넷 연결을 확인해 주세요.' };
function login() {
  if (TALK || INAPP) return gate(`<h1>브라우저에서 열어 주세요</h1><p class="lead">${TALK ? '카카오톡' : '이 앱'} 안에서는 로그인이 막혀 있어요.</p>${TALK ? '<button class="log k" data-g="outside">크롬이나 사파리로 열기</button>' : ''}<p class="note">버튼이 안 되면 화면의 메뉴(점 세 개나 공유 버튼)에서 ‘다른 브라우저로 열기’를 눌러 주세요.</p>`);
  gate(`<h1>선생님, 반가워요</h1><p class="lead">로그인하면 내 반 수첩이 열려요.</p><div style="margin-top:22px">${cfg.kakao ? `<button class="log k" data-g="kakao">${K}카카오 로그인</button>` : ''}<button class="log" data-g="google">${G}Google 계정으로 로그인</button></div>${failed ? `<p class="err" role="alert">${failed}</p>` : ''}<p class="note">수첩에는 신청할 때 적은 이름과 부서만 저장해요. 비밀번호는 저희에게 보이지 않아요.</p>`);
}
async function sign(kind) {
  failed = '';
  try { const p = kind === 'kakao' ? new Au.OAuthProvider('oidc.kakao') : new Au.GoogleAuthProvider(); if (kind === 'google') p.setCustomParameters({ prompt: 'select_account' }); await Au.signInWithPopup(auth, p); }
  catch (e) { console.warn(e.code || e); failed = WHY[e.code] || '로그인하지 못했어요. 잠시 뒤 다시 눌러 주세요.'; login(); }
}

/* ---------- 부서 신청 ---------- */
const chips = (k, list, on) => `<div class="chips">${list.map(([v, n]) => `<button type="button" data-f="${k}:${v}" aria-pressed="${on === v}">${n}</button>`).join('')}</div>`;
function applyForm(old) {
  form = form || { r: 't', d: want >= 1 && want <= 7 ? 'd' + (want - 1) : '', f: 13, n: (user.displayName || '').slice(0, 12), c: '', ...(old || {}) };
  gate(`<h1>수첩을 신청해요</h1><p class="lead">처음 한 번만 적으면 돼요.</p><form id="af"><fieldset><legend>이름</legend><input id="an" maxlength="12" autocomplete="name" aria-label="이름" value="${esc(form.n)}"></fieldset><fieldset><legend>맡은 일</legend>${chips('r', vals(ROLE), form.r)}</fieldset>${form.r === 'c' ? '' : `<fieldset><legend>부서</legend>${chips('d', DS.map((n, i) => ['d' + i, n]), form.d)}</fieldset>`}${form.r === 't' ? `<fieldset><legend>반 이름</legend><input id="ac" maxlength="10" aria-label="반 이름" placeholder="예: 소망반" value="${esc(form.c)}"></fieldset>` : ''}<fieldset><legend>내 캐릭터</legend><div class="faces">${FACES.map((f, i) => `<button type="button" data-f="f:${f}" aria-pressed="${form.f === f}" aria-label="캐릭터 ${i + 1}">${im(f)}</button>`).join('')}</div></fieldset><button class="go">신청하기</button></form><p style="text-align:center;margin-top:14px"><button data-g="out">다른 계정으로 로그인</button></p>`);
  $('af').onsubmit = async e => {
    e.preventDefault(); keep();
    if (!form.n) return say('이름을 적어 주세요');
    if (form.r !== 'c' && !form.d) return say('부서를 골라 주세요');
    if (form.r === 't' && !form.c) return say('반 이름을 적어 주세요');
    const a = { n: form.n, r: form.r, f: form.f, t: D.serverTimestamp() }; if (form.r !== 'c') a.d = form.d; if (form.r === 't') a.c = form.c;
    try { await D.set(at('apply/' + user.uid), a); form = null; route(); } catch (_) { say('신청하지 못했어요. 잠시 뒤 다시 눌러 주세요'); }
  };
}
const keep = () => { if ($('an')) form.n = $('an').value.trim(); if ($('ac')) form.c = $('ac').value.trim(); };
const roleText = a => a.r === 'c' ? '교육위원회' : `${DS[+a.d[1]]} ${a.r === 't' ? a.c + ' ' : ''}${ROLE[a.r]}`;
function waiting(a) {
  gate(`<h1>신청을 보냈어요</h1><p class="lead"><b>${esc(a.n)}</b> · ${esc(roleText(a))}</p><p class="note" style="text-align:center">교육위원회가 승인하면 이 화면이 자동으로 수첩으로 바뀌어요. 창을 닫지 않고 기다려 주세요.</p><div class="act" style="justify-content:center;margin-top:16px"><button data-g="edit">신청 고치기</button><button data-g="out">로그아웃</button></div>${a.r === 'c' ? `<details><summary>교육위원회 첫 번째 분이신가요?</summary><p class="s">아래 확인 번호를 데이터베이스의 tn/admins 에 등록하면 바로 열려요.</p><p style="margin:8px 0"><code>${esc(user.uid)}</code></p><button data-g="uid">확인 번호 복사하기</button></details>` : ''}`);
}

/* ---------- 역할에 맞는 수첩 열기 ---------- */
let applied, isAdmin, gotM, gotA, gotP, opened = '';
function route() {
  if (!gotM || !gotA || !gotP) return;
  const key = isAdmin ? 'c' : mem ? [mem.r, mem.d, mem.c, mem.n, mem.f].join('|') : '';
  if (key && key === opened) return;
  if (opened) { opened = ''; return enter(); }     // 권한이 바뀌면 처음부터 다시 연결
  if (key) { opened = key; form = null; $('dlg').open && $('dlg').close(); return isAdmin ? committee() : mem.r === 't' ? teacher() : leader(); }
  if (applied && !form) waiting(applied); else applyForm();
}
function enter() {
  stop(); mem = applied = null; isAdmin = gotM = gotA = gotP = false; opened = '';
  if (!user) return login();
  listen('admins/' + user.uid, v => { isAdmin = v === true; gotA = true; route(); });
  listen('mem/' + user.uid, v => { mem = v; gotM = true; route(); });
  listen('apply/' + user.uid, v => { applied = v; gotP = true; route(); });
}
const fail = e => { console.warn(e); say('저장하지 못했어요. 인터넷 연결을 확인해 주세요'); };

/* 교사: 부장님이 보는 부분(cls)과 나만 보는 부분(priv)을 나눠 저장해요 */
function split(S) {
  const p = { v: {}, pr: S.pr.filter(x => !x.s) };
  const visits = S.visits.map(v => { if (!v.s) return v; p.v[v.id] = [v.m, v.n]; return { ...v, m: '', n: '' }; });
  return [JSON.stringify({ kids: S.kids, visits, pr: S.pr.filter(x => x.s), nf: S.nf, sf: S.sf, tl: S.tl, les: S.les, done: S.done, sent: S.sent, subs: S.subs }), JSON.stringify(p)];
}
function join(a, b) {
  const j = { ...blank(), ...a }, p = b || { v: {}, pr: [] };
  j.visits = j.visits.map(v => p.v[v.id] ? { ...v, m: p.v[v.id][0], n: p.v[v.id][1] } : v); j.pr = [...j.pr, ...p.pr]; return j;
}
function teacher() {
  const { uid } = user, dept = DS[+mem.d[1]], pc = `cls/${mem.d}/${uid}`, pp = 'priv/' + uid; let A, B, a, b, ready = false;
  const put = S => { const [x, y] = split(S), up = {}; if (x !== a) up[pc] = { j: x, t: D.serverTimestamp() }; if (y !== b) up[pp] = y; if (!Object.keys(up).length) return; a = x; b = y; D.update(at(''), up).catch(fail); };
  const got = () => {
    if (A === undefined || B === undefined) return;
    if (!A) { if (ready) return; const S = practice(); ready = true; view(S, true); put(S); return; }
    a = A.j; b = B || ''; view(join(parse(a) || {}, parse(b)), !ready); ready = true;
  };
  const view = (S, fresh) => show({ S, fresh, ME: { r: 't', n: mem.n }, DEPT: dept, T: [{ n: mem.n + ' 선생님', c: mem.c, f: mem.f }], CTX: { save: put } });
  head('', `${dept} ${mem.c}`);
  // 내가 방금 저장한 것은 다시 그리지 않아요
  listen(pc, (v, e) => { if (e) return; A = v; if (!ready || (v && v.j !== a)) got(); }); listen(pp, (v, e) => { if (e) return; B = v; if (!ready || (v || '') !== (b || '')) got(); });
}

/* 부장, 간사: 우리 부서 선생님들의 반을 모아서 봐요 */
function leader() {
  const d = mem.d, dept = DS[+d[1]], h = mem.r === 'h'; let team, docs, tv = h ? undefined : [], rep, first = true, ids = [];
  const px = (i, id) => i + '_' + id, ren = (o, i) => Object.fromEntries(vals(o).map(([k, v]) => [px(i, k), v]));
  const build = () => {
    if (team === undefined || docs === undefined || tv === undefined || rep === undefined) return;
    const list = vals(team).sort((x, y) => x[1].c.localeCompare(y[1].c, 'ko') || x[1].n.localeCompare(y[1].n, 'ko')), S = blank(); ids = list.map(x => x[0]);
    ids.forEach((u, i) => {
      const j = { ...blank(), ...parse((docs || {})[u]?.j) }, P = (x, k) => x.map(v => ({ ...v, id: px(i, v.id), k: k(v.k) }));
      S.kids.push(...j.kids.map(k => ({ ...k, id: px(i, k.id), c: i }))); S.visits.push(...P(j.visits, k => px(i, k))); S.pr.push(...P(j.pr, k => k[0] === 'c' ? 'c' + i : px(i, k)));
      Object.assign(S.nf, ren(j.nf, i)); Object.assign(S.sf, ren(j.sf, i)); Object.assign(S.tl, ren(j.tl, i)); S.les[i] = j.les[0]; S.subs[i] = !!j.subs[0];
    });
    S.tv = tv.map(v => ({ ...v, k: ids.indexOf(v.u) })); S.rep = rep;
    show({ S, fresh: first, ME: { r: mem.r, n: mem.n }, DEPT: dept, T: list.map(([, t]) => ({ n: t.n + ' 선생님', c: t.c, f: t.f })), CTX: { save } }); first = false;
  };
  const save = S => {
    if (!h) return; const t = S.tv.map(({ k, ...v }) => ({ ...v, u: v.u || ids[k] })), up = {};
    if (JSON.stringify(t) !== JSON.stringify(tv)) { tv = t; up['tv/' + d] = JSON.stringify(t); }
    if (S.rep && JSON.stringify(S.rep) !== JSON.stringify(rep)) { rep = S.rep; up['rep/' + d] = S.rep; }
    if (Object.keys(up).length) D.update(at(''), up).catch(fail);
  };
  head('', `${dept} ${ROLE[mem.r]}`);
  listen('dept/' + d, (v, e) => { if (e) return; team = v; build(); }); listen('cls/' + d, (v, e) => { if (e) return; docs = v; build(); });
  listen('rep/' + d, (v, e) => { if (e) return; rep = v; build(); }); if (h) listen('tv/' + d, (v, e) => { if (e) return; tv = parse(v) || []; build(); });
}

/* 교육위원회: 한꺼번에 승인하고, 부서별 숫자를 봐요 */
let ask = {}, people = {}, off = new Set(), names = '', openList = false, armed = '';
const known = a => names.split('\n').some(l => { const x = l.replace(/\s/g, ''); return x.includes(a.n.replace(/\s/g, '')) && (a.r === 'c' || x.includes(DS[+a.d[1]])); });
const row = (u, a, extra) => `${im(a.f)}<div><b>${esc(a.n)}</b><span class="s">${esc(roleText(a))}</span></div>${extra}`;
function admin() {
  const L = vals(ask).sort((x, y) => x[1].t - y[1].t), groups = [...DS.map((n, i) => [n, L.filter(([, a]) => a.d === 'd' + i)]), ['교육위원회', L.filter(([, a]) => a.r === 'c')]].filter(g => g[1].length), n = L.filter(([u]) => !off.has(u)).length, M = vals(people);
  const keepNames = $('names') && document.activeElement === $('names') ? $('names').value : null;
  $('admin').innerHTML = `<div class="card"><div class="head"><div><h2>승인을 기다리는 선생님</h2><p class="s">${L.length ? '빼고 싶은 분은 체크를 풀어 주세요.' : '새로 신청하면 이곳에 바로 나타나요.'}</p></div>${L.length ? `<button class="go" data-g="approve" ${n ? '' : 'disabled'}>${n}명 한꺼번에 승인하기</button>` : ''}</div>${groups.map(([g, l]) => `<div class="gp"><h3>${g} ${l.length}명</h3>${l.map(([u, a]) => `<label class="ap"><input type="checkbox" data-u="${esc(u)}" ${off.has(u) ? '' : 'checked'}>${row(u, a, `${names ? `<span class="tag ${known(a) ? '' : 'no'}">${known(a) ? '명단과 맞아요' : '명단에 없어요'}</span>` : ''}${a.r === 't' ? '' : `<span class="tag no">${ROLE[a.r]} 권한</span>`}`)}</label>`).join('')}</div>`).join('')}
<details id="dl" ${openList ? 'open' : ''}><summary>선생님 명단과 초대 링크</summary><label class="fld"><b>선생님 명단</b><textarea id="names" rows="5" maxlength="6000" placeholder="한 줄에 한 분씩 적어 주세요. 예: 초등부 홍길동">${esc(keepNames ?? names)}</textarea></label><div class="act" style="margin-top:10px"><button data-g="names">명단 저장하기</button></div><p class="s" style="margin:16px 0 8px">부서를 누르면 부서가 미리 골라진 초대 링크를 복사해요.</p><div class="chips">${DS.map((x, i) => `<button data-g="link:${i + 1}">${x}</button>`).join('')}</div><label class="ck"><input type="checkbox" id="kk" ${cfg.kakao ? 'checked' : ''}><span><b>카카오 로그인 버튼 보이기</b><span class="s">카카오 연결을 마친 뒤에 켜 주세요.</span></span></label></details>
<details id="dm"><summary>승인한 선생님 ${M.length}명</summary>${M.map(([u, a]) => `<div class="ap" style="cursor:auto">${row(u, a, u === user.uid ? '' : `<button data-g="revoke:${esc(u)}">${armed === u ? '정말 거두기' : '권한 거두기'}</button>`)}</div>`).join('') || '<p class="s">아직 없어요.</p>'}</details></div>`;
  if (keepNames != null) $('names').focus(); if (armed) $('dm').open = true;
}
function committee() {
  const reps = []; let first = true;
  const view = () => { show({ S: blank(), fresh: first, ME: { r: 'c', n: '' }, T: [], REPS: reps, CTX: { pending: Object.keys(ask).length } }); first = false; admin(); };
  head('', '교육위원회'); off.clear();
  if (applied) { const { t, ...m } = applied; D.update(at(''), { ['mem/' + user.uid]: m, ['apply/' + user.uid]: null }).catch(fail); }   // 콘솔에서 등록한 첫 위원의 신청 정리
  listen('rep', v => { DS.forEach((_, i) => { reps[i] = (v || {})['d' + i]; }); view(); });
  listen('apply', v => { const was = ask; ask = v || {}; if (names) vals(ask).forEach(([u, a]) => { if (!was[u] && !known(a)) off.add(u); }); view(); });
  listen('mem', v => { people = v || {}; admin(); });
  listen('roster', v => { names = v || ''; if (names) vals(ask).forEach(([u, a]) => known(a) ? off.delete(u) : off.add(u)); admin(); });
}
async function approve() {
  const up = {}, L = vals(ask).filter(([u]) => !off.has(u));
  L.forEach(([u, a]) => { const { t, ...m } = a; up['mem/' + u] = m; up['apply/' + u] = null; if (a.r === 'c') up['admins/' + u] = true; if (a.r === 't') up[`dept/${a.d}/${u}`] = { n: a.n, c: a.c, f: a.f }; });
  try { await D.update(at(''), up); say(`${L.length}명을 승인했어요`); } catch (e) { fail(e); }
}
async function revoke(u) {
  if (armed !== u) { armed = u; admin(); say('한 번 더 누르면 권한과 그 반의 연습 기록이 지워져요'); setTimeout(() => { if (armed === u) { armed = ''; admin(); } }, 6000); return; }
  armed = ''; const a = people[u], up = { ['mem/' + u]: null, ['priv/' + u]: null }; if (a.r === 'c') up['admins/' + u] = null; if (a.r === 't') { up[`dept/${a.d}/${u}`] = null; up[`cls/${a.d}/${u}`] = null; }
  try { await D.update(at(''), up); say(a.n + ' 선생님의 권한을 거뒀어요'); } catch (e) { fail(e); }
}
const copy = (t, ok) => navigator.clipboard.writeText(t).then(() => say(ok), () => say('이 브라우저에서는 복사할 수 없어요'));

/* ---------- 누르기 ---------- */
const ACT = {
  google: () => sign('google'), kakao: () => sign('kakao'), out: () => { form = null; failed = ''; stop(); Au.signOut(auth); }, edit: () => { applyForm(applied); }, uid: () => copy(user.uid, '확인 번호를 복사했어요'),
  outside: () => { location.href = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(location.href); }, approve, revoke,
  names: async () => { const v = $('names').value.trim(); try { openList = true; $('names').blur(); await D.set(at('roster'), v || null); say('명단을 저장했어요'); } catch (e) { fail(e); } },
  link: i => copy(`${location.origin}/notebook/?d=${i}`, DS[i - 1] + ' 초대 링크를 복사했어요'),
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-g],[data-f]'); if (!b) return;
  if (b.dataset.g) { const [a, v] = b.dataset.g.split(':'); ACT[a](v); }
  if (b.dataset.f) { const [k, v] = b.dataset.f.split(':'); keep(); form[k] = k === 'f' ? +v : v; applyForm(); document.querySelector(`[data-f="${b.dataset.f}"]`)?.focus({ preventScroll: true }); }
});
document.addEventListener('change', e => {
  if (e.target.dataset.u) { const u = e.target.dataset.u; e.target.checked ? off.delete(u) : off.add(u); admin(); document.querySelector(`[data-u="${u}"]`)?.focus(); }
  if (e.target.id === 'kk') D.set(at('cfg/kakao'), e.target.checked).then(() => say(e.target.checked ? '카카오 로그인 버튼을 켰어요' : '카카오 로그인 버튼을 껐어요'), fail);
});
$('admin').addEventListener('toggle', e => { if (e.target.id === 'dl') openList = e.target.open; }, true);
$('out').onclick = ACT.out;

/* ---------- 시작 ---------- */
(async () => {
  try {
    const [A, U, B] = await Promise.all([import(FB('app')), import(FB('auth')), import(FB('database'))]); Au = U; D = B;
    const app = A.initializeApp(CFG, 'notebook'); auth = Au.getAuth(app); db = D.getDatabase(app); auth.languageCode = 'ko';
    if (LOCAL) { Au.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true }); D.connectDatabaseEmulator(db, '127.0.0.1', 9000); window.testLogin = (sub, name) => Au.signInWithCredential(auth, Au.GoogleAuthProvider.credential(JSON.stringify({ sub, email: sub + '@example.com', email_verified: true, name }))); }
    let was = false; D.onValue(D.ref(db, '.info/connected'), s => { const on = !!s.val(); if (on) was = true; $('off').hidden = on || !was; });
    D.onValue(at('cfg'), s => { cfg = s.val() || {}; if (!user && auth.currentUser === null && $('box').querySelector('[data-g=google]')) login(); if (isAdmin) admin(); }, () => {});
    Au.onAuthStateChanged(auth, u => { user = u; form = null; enter(); });
  } catch (e) { console.warn(e); gate('<h1>수첩을 열지 못했어요</h1><p class="lead">인터넷 연결을 확인하고 새로고침해 주세요.</p>'); }
})();
