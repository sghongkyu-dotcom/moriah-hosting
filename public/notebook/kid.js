/* 모리아수첩: 학생의 로그인, 신청, 승인 기다리기, 다이어리 열기.
   학생은 tn/sm/<uid>(승인), 우리 반과 부서의 말씀(tn/sw), 본인 수첩(tn/sd), 본인이 보낸 큐티(tn/sq)만 읽어요.
   교사 수첩의 자료(명단, 출결, 심방)는 읽지 않고, 규칙도 막아요. */
import { load, pack, shares, view, act, today } from './kid-core.js';
import { TALK, INAPP, openOutside, signIn, why } from '../login480.js?v=488';

const CFG = { apiKey: 'AIzaSyBBi4knpiuJzxgm_LuTi2n7-28bNEjmA7o', authDomain: 'sipuna-moriah.firebaseapp.com', databaseURL: 'https://sipuna-moriah-default-rtdb.asia-southeast1.firebasedatabase.app', projectId: 'sipuna-moriah', appId: '1:326714319977:web:3693c5c6962a0f5687eef8' };
const FB = n => `https://www.gstatic.com/firebasejs/10.14.1/firebase-${n}.js`, LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname);
const DEPT = { d3: '유년부', d4: '초등부', d5: '중등부', d6: '고등부' }, $ = i => document.getElementById(i), esc = v => String(v ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), vals = o => Object.entries(o || {});
const CHARS = 'k-david k-pastor k-mirror k-058 k-sport k-line k-duck k-yum k-mile c-min c-seo c-do c-ji c-joon c-ha c-hj c-ms c-jh c-jm c-gp c-bear c-peng'.split(' ');   // cloud.js 와 같은 순서
const SAY = { h: '부장님', s: '간사님', p: '목사님', t: '선생님' };
let Au, D, auth, db, user = null, offs = [], sm, sa, prof, dn = {}, rooms = {}, err = '', form = null, run = 0;
const at = p => D.ref(db, 'tn/' + p), stop = () => { offs.forEach(f => f()); offs = []; frame?.remove(); frame = null; $('box').hidden = false; };
const listen = (p, f) => offs.push(D.onValue(at(p), s => f(s.val()), e => { console.warn(p, e.code); f(null, e); }));
const name = d => dn[d] || DEPT[d], card = h => { $('box').innerHTML = `<div>${h}</div>`; }, hash = s => { let h = 5381; for (const c of s) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return h.toString(36); };
const inside = window.top !== window, town = () => { const f = window.frameElement; f?.leave ? f.leave() : inside ? parent.postMessage('kid-close', location.origin) : location.href = '/'; };
const foot = `<div class="acts"><button data-g="town">타운으로</button>${inside ? '' : '<button data-g="out">다른 계정으로 로그인</button>'}</div>`;

function login() {
  if (INAPP) return card(`<h1>브라우저에서 열어 주세요</h1><p>${TALK ? '카카오톡' : '이 앱'} 안에서는 로그인할 수 없어요.</p>${TALK ? '<button class="go" data-g="outside">크롬이나 사파리로 열기</button>' : ''}`);
  card(`<h1>모리아수첩</h1><p>말씀과 큐티, 일정과 할 일을 담는 나만의 다이어리예요.</p><button class="log" data-g="google">Google 계정으로 로그인</button>${err ? `<p class="err" role="alert">${err}</p>` : ''}<p class="note">유년부, 초등부, 중등부, 고등부 학생이 쓸 수 있어요.</p>${foot.replace(/<button data-g="out".*?<\/button>/, '')}`);
}
function apply() {
  form ||= { n: sa?.n || String(prof.n || '').slice(0, 12), d: sa?.d || Object.keys(DEPT).find(d => DEPT[d] === String(prof.dept || '').replace(/^교회학교 /, '')) || '', k: sa?.k || '' };
  const R = vals(rooms[form.d]).sort((a, b) => a[1].o - b[1].o);
  card(`<h1>내 수첩을 만들어요</h1><p class="s">선생님이 확인하면 수첩이 열려요.</p><form id="f"><label for="n">이름</label><input id="n" maxlength="12" autocomplete="name" value="${esc(form.n)}"><label for="d">부서</label><select id="d"><option value="">부서를 골라 주세요</option>${Object.keys(DEPT).map(d => `<option value="${d}" ${d === form.d ? 'selected' : ''}>${esc(name(d))}</option>`).join('')}</select><label for="k">반</label><select id="k" ${form.d ? '' : 'disabled'}><option value="">반을 골라 주세요</option>${R.map(([k, r]) => `<option value="${esc(k)}" ${k === form.k ? 'selected' : ''}>${esc(r.n)}</option>`).join('')}<option value="-" ${form.k === '-' ? 'selected' : ''}>우리 반이 없거나 잘 몰라요</option></select><p class="note">만 14세가 되지 않았다면 보호자 동의서가 필요해요. 선생님께 받아서 부모님과 함께 적어 주세요.</p><p class="err" id="e" role="alert"></p><button class="go">신청하기</button></form>${foot}`);
  const keep = () => { form = { n: $('n').value.normalize('NFC').trim(), d: $('d').value, k: $('k').value }; };
  $('d').onchange = async () => { keep(); form.k = ''; await room(form.d); apply(); $('k').focus(); };
  $('f').onsubmit = async e => {
    e.preventDefault(); keep(); const bad = !form.n ? '이름을 적어 주세요' : !form.d ? '부서를 골라 주세요' : !form.k ? '반을 골라 주세요' : ''; if (bad) return $('e').textContent = bad;
    try { await D.set(at('sa/' + user.uid), { ...form, q: form.d + '_' + form.k, t: D.serverTimestamp() }); form = null; route(); } catch (x) { console.warn(x.code || x); if ($('e')) $('e').textContent = '신청하지 못했어요. 잠시 뒤 다시 눌러 주세요'; }
  };
}
const room = async d => { if (d && !rooms[d]) rooms[d] = await D.get(at('room/' + d)).then(s => s.val() || {}, () => ({})); };
const clsOf = (d, k) => k === '-' ? '' : rooms[d]?.[k]?.n || '';
async function route() {
  const me = ++run; if (sm === undefined || sa === undefined || !prof) return;
  if (frame && sm) return; if (frame) stop2();
  if (sm) { await room(sm.d); if (me === run) open(); return; }
  if (prof.teacher) return card(`<h1>학생이 쓰는 수첩이에요</h1><p>선생님은 교사 수첩을 써 주세요.</p>${foot}`);
  if (!prof.kid) return card(`<h1>학생이 쓰는 수첩이에요</h1><p>모리아 타운의 ‘내 정보’에서 직분을 <b>학생</b>으로 고른 뒤 다시 열어 주세요.</p>${foot}`);
  if (sa && !form) { await room(sa.d); if (me !== run) return; const c = clsOf(sa.d, sa.k); return card(`<h1>신청을 보냈어요</h1><p><b>${esc(sa.n)}</b> · ${esc(name(sa.d))} ${esc(c)}</p><p>선생님이 확인하면 이 화면이 저절로 수첩으로 바뀌어요.</p><p class="note">만 14세가 되지 않았다면 보호자 동의서를 선생님께 드려 주세요.</p><div class="acts"><button data-g="edit">신청 고치기</button><button data-g="town">타운으로</button>${inside ? '' : '<button data-g="out">로그아웃</button>'}</div>`); }
  const d = form?.d || Object.keys(DEPT).find(d => DEPT[d] === String(prof.dept || '').replace(/^교회학교 /, '')); await room(d); if (me === run) apply();
}

/* ---------- 다이어리 ---------- */
let frame = null, live = false, data = null, raw, words = { all: {}, k: {} }, sent = '', typing = false, shared = '', busy = Promise.resolve();
const stop2 = () => { frame?.remove(); frame = null; $('box').hidden = false; };
function open() {
  const u = user.uid, { d, k } = sm; try { localStorage.setItem('mrGift:' + u, '{"done":1}'); } catch (_) {}   // 타운의 선물 상자(gift503.js)를 다시 띄우지 않아요
  data = null; raw = undefined; words = { all: {}, k: {} }; sent = ''; live = typing = false;
  frame = document.createElement('iframe'); frame.id = 'dy'; frame.title = '모리아수첩'; frame.src = 'diary/index.html'; document.body.append(frame); $('box').hidden = true;
  listen('sd/' + u, (v, e) => { if (e) return; if (data && v === raw) return; raw = v; data = load(v); shared = JSON.stringify(shares(data)); push(); });
  listen(`sw/${d}/all`, v => { words.all = v || {}; push(); }); if (k !== '-') listen(`sw/${d}/${k}`, v => { words.k = v || {}; push(); });
}
const wordList = () => [...vals(words.all), ...vals(words.k)].sort((a, b) => b[1].t - a[1].t).slice(0, 60).map(([i, w]) => ({ i, d: today(new Date(w.t)), by: w.n + ' ' + (SAY[w.o] || '선생님'), c: w.c === 'q' ? '큐티' : '말씀', r: w.r || '', v: w.v || '', m: w.m || '' }));
const post = o => frame?.contentWindow.postMessage(o, location.origin);
function push() {
  if (!frame || !live || !data) return; const c = clsOf(sm.d, sm.k), n = CHARS.indexOf(prof.c), b = n > 8 && n < 21 ? n : 13, abs = p => new URL(p, document.baseURI).href;
  const vm = view(data, { owner: `${name(sm.d)} ${c ? c + ' ' : ''}· ${sm.n}`, group: c || name(sm.d), dept: name(sm.d), name: sm.n, img: abs(`img/f${b}.webp`), body: abs(`img/b${b}.webp`), key: hash(user.uid), deco: typeof prof.ds === 'string' ? prof.ds : '', share: sm.k !== '-' ? 1 : 0 }, wordList());
  const j = JSON.stringify(vm); if (j !== sent) { sent = j; post({ vm }); }
}
/* 하나씩 차례로 저장해요. 저장하지 못하면 적기 전으로 되돌려요 */
async function write({ id, op, v }) {
  const U = user?.uid; let r; if (!data) r = '아직 수첩을 읽고 있어요';
  else {
    const old = data, next = load(JSON.stringify(data)), share = sm.k !== '-'; r = act(next, op, v, { share });
    if (!r) { const j = pack(next); if (j === null) r = '수첩이 가득 찼어요. 오래된 큐티나 기도를 지우고 적어 주세요';
      else { const up = { ['sd/' + U]: j }, s = shares(next), z = JSON.stringify(s), was = raw; if (share && z !== shared) up[`sq/${sm.d}/${sm.k}/${U}`] = Object.keys(s).length ? s : null;
        data = load(j); raw = j; try { await D.update(at(''), up); shared = z; } catch (e) { console.warn(op, e.code || e); if (raw === j) { data = old; raw = was; } r = '저장하지 못했어요. 인터넷 연결을 확인해 주세요'; } } }
  }
  push(); post({ done: id, ok: !r, t: r || '' });
}
window.addEventListener('message', e => {
  if (!frame || e.source !== frame.contentWindow || !e.data?.diary) return; const { diary, v } = e.data;
  if (diary === 'ready') { live = true; push(); } else if (diary === 'close') town(); else if (diary === 'edit') typing = !!v;
  else if (diary === 'do') busy = busy.then(() => write(v || {}));
  else if (diary === 'deco') { if (typeof v === 'string' && v.length < 9000 && v !== prof.ds) { prof.ds = v; D.set(D.ref(db, `profile/${user.uid}/ds`), v).catch(x => console.warn(x.code || x)); } }
  else if (diary === 'fail') { console.warn('diary', v); stop2(); card(`<h1>수첩을 열지 못했어요</h1><p>이 기기에서는 3D 다이어리를 열기 어려워요. 다른 휴대폰이나 컴퓨터에서 열어 주세요.</p>${foot}`); }
});
/* 날짜가 바뀌면 오늘 쪽도 바뀌어요 */
let day = today(); setInterval(() => { if (day !== today() && !typing) { day = today(); push(); } }, 60000);

/* ---------- 시작 ---------- */
const ACT = { google: async () => { err = ''; try { await signIn(Au, auth, 'google'); take(auth.currentUser); } catch (e) { console.warn(e.code || e); err = why(e); login(); } }, outside: openOutside, town, out: () => { form = null; Au.signOut(auth); }, edit: () => { form = { n: sa.n, d: sa.d, k: sa.k }; route(); } };
document.addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (b) ACT[b.dataset.g](); });
function take(u) {
  const v = u && !u.isAnonymous ? u : null; if (v && user?.uid === v.uid) return; stop(); run++; user = v; sm = sa = prof = undefined; form = null; if (!user) return login(); card('<h1>모리아수첩</h1><p>수첩을 꺼내고 있어요.</p>');
  const me = user, get = p => D.get(D.ref(db, p + '/' + me.uid)).then(s => s.val(), () => null);
  Promise.all([get('profile'), get('tn/stu'), get('tn/mem')]).then(([p, s, m]) => { if (user !== me) return; prof = { ...(p || {}), kid: s === true || s !== false && p?.role === '학생', teacher: !!m }; route(); });
  listen('sm/' + me.uid, v => { const was = sm; sm = v; if (was && JSON.stringify(was) !== JSON.stringify(v)) { user = null; return take(me); } route(); }); listen('sa/' + me.uid, v => { sa = v; route(); });
}
(async () => {
  try {
    const [A, U, B] = await Promise.all([import(FB('app')), import(FB('auth')), import(FB('database'))]); Au = U; D = B; const app = A.initializeApp(CFG); auth = Au.getAuth(app); db = D.getDatabase(app); auth.languageCode = 'ko';
    if (LOCAL) { Au.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true }); D.connectDatabaseEmulator(db, '127.0.0.1', 9000); window.testLogin = (sub, n) => { window.testCred = Au.GoogleAuthProvider.credential(JSON.stringify({ sub, email: sub + '@example.com', email_verified: true, name: n })); return ACT.google(); }; window.uidNow = () => auth.currentUser?.uid; }
    let was = false; D.onValue(D.ref(db, '.info/connected'), s => { const on = !!s.val(); if (on) was = true; $('off').hidden = on || !was; }); D.onValue(at('cfg/dn'), s => { dn = s.val() || {}; push(); }, () => {});
    Au.onAuthStateChanged(auth, take);
  } catch (e) { console.warn(e); card('<h1>수첩을 열지 못했어요</h1><p>인터넷 연결을 확인하고 새로고침해 주세요.</p>'); }
})();
