/* 모리아 교사 수첩: 로그인, 부서 신청, 교육위원회 승인, 저장
   게임(모리아 타운)과 같은 로그인을 써요. 게임에 손님으로 들어온 상태면 그 캐릭터에 계정을 이어 붙여요.
   데이터 위치는 tn/ 아래이고, 누가 읽고 쓰는지는 database.rules.json 의 tn 규칙이 지켜요. */
import { pics, PIC, show, practice, blank, roll, real, today, TODAY, SUN, WK, wkd, DS, $, esc, im, say, draw } from './notebook.js';
import { tidy as tidyMy } from './serve.js';
import { cover, picker, applyDesign } from './design.js';
import { applyLook, looks } from './themes.js';
import { start, end, paint, hugs, onPhoto } from './today.js';
import { source, refresh as diary, writing } from './diary.js';
import { url, pick } from './photo.js';
import { setup, merge, shown, roomsOf, key as same, MIN, isMin } from './setup.js';
import { calendar } from './cal.js';
import { leaders } from './care.js';
import { team as crew } from './team.js';
import { kidStaff } from './kid-staff.js';
import { scene, high, layer, pause, flip } from './scene.js';
import { music } from './music.js';
import { TALK, INAPP, openOutside, signIn, why, eye } from '../login480.js?v=488';

const CFG = { apiKey: 'AIzaSyBBi4knpiuJzxgm_LuTi2n7-28bNEjmA7o', authDomain: 'sipuna-moriah.firebaseapp.com', databaseURL: 'https://sipuna-moriah-default-rtdb.asia-southeast1.firebasedatabase.app', projectId: 'sipuna-moriah', appId: '1:326714319977:web:3693c5c6962a0f5687eef8' };
const FB = n => `https://www.gstatic.com/firebasejs/10.14.1/firebase-${n}.js`;
const ROLE = { t: '교사', s: '간사', h: '부장', p: '담당교역자', c: '교육위원' };
// 모리아 타운 캐릭터 순서 (app.js 의 portraitIds404 와 같아요)
const CHARS = 'k-david k-pastor k-mirror k-058 k-sport k-line k-duck k-yum k-mile c-min c-seo c-do c-ji c-joon c-ha c-hj c-ms c-jh c-jm c-gp c-bear c-peng'.split(' ');
const LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname);
const want = +new URLSearchParams(location.search).get('d');   // 초대 링크의 부서 (1~7)

let Au, D, auth, db, user = null, cfg = {}, offs = [], mem = null, form = null, failed = '', prof = {};
const at = p => D.ref(db, 'tn/' + p);
const bad = new Set(); let online = false;   // bad: 읽지 못한 곳
const listen = (p, f, q) => { offs.push(D.onValue(q || at(p), s => { bad.delete(p); f(s.val()); }, e => { console.warn(p, e.code); bad.add(p); f(null, e); })); };
/* 수첩이 오래 안 열릴 때 index.html 의 안내에 붙는 확인 번호. 이름이나 계정은 넣지 않아요 */
window.tnWhy = () => ({ online, code: [online ? '연결됨' : '연결 안 됨', user ? '로그인됨' : auth ? '로그인 확인 중' : '준비 중', user ? [['회원', gotM], ['위원', gotA], ['관리', gotT], ['신청', gotP], ['정보', gotF], ['학생', gotS], ['거절', gotN]].filter(x => !x[1]).map(x => x[0] + ' 기다림').join(' ') : '', mem ? '역할 ' + mem.r : '', [...bad].map(p => p.split('/')[0] + ' 막힘').join(' ')].filter(Boolean).join(', ') });
const stop = () => { offs.forEach(f => f()); offs = []; };
const DS0 = [...DS]; let rooms = {};   // DS0: 처음 부서 이름 (게임의 소속과 같아요), rooms: 교육위원회가 만든 반
const taken = (d, k) => vals(people).some(([, a]) => a.r === 't' && a.d === d && a.k === k);
const parse = t => { try { return JSON.parse(t); } catch (_) { return null; } };
const vals = o => Object.entries(o || {});
const nameKey = n => same(n).toLowerCase();   // 띄어쓰기와 대소문자가 달라도 같은 이름이에요 (규칙의 tn/nm 과 같아야 해요)
const G = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.500c3.500 0 6.700 1.200 9.200 3.600l6.900-6.900C35.900 2.400 30.500 0 24 0 14.600 0 6.500 5.400 2.600 13.200l8 6.200C12.400 13.700 17.700 9.500 24 9.500z"/><path fill="#4285F4" d="M47 24.600c0-1.600-.200-3.100-.400-4.600H24v9h12.900c-.600 3-2.200 5.500-4.800 7.200l7.700 6C44.400 38 47 31.800 47 24.600z"/><path fill="#FBBC05" d="M10.500 28.600a14.500 14.500 0 0 1 0-9.200l-8-6.200a24 24 0 0 0 0 21.600z"/><path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.700-6c-2.200 1.500-4.900 2.300-8.200 2.300-6.300 0-11.600-4.200-13.500-9.900l-8 6.200C6.500 42.600 14.600 48 24 48z"/></svg>';
const K = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#191600" d="M12 3C6.500 3 2 6.500 2 10.800c0 2.800 1.900 5.200 4.700 6.600l-1 3.700c-.100.400.300.700.600.500l4.400-2.900 1.300.100c5.500 0 10-3.500 10-8S17.500 3 12 3z"/></svg>';

/* 로그인과 신청 화면. 뒤에는 이번 달 풍경이 움직이고, 카드 왼쪽에는 고른 수첩이 이름표와 함께 보여요 */
const gate = (h, side = '') => {
  document.body.dataset.v = 'gate'; $('box').className = 'box' + (side ? ' two' : ''); $('box').innerHTML = side ? `<div class="side">${side}</div><div class="fm">${h}</div>` : h;
  if (!$('gsc').firstChild) { const mo = new Date().getMonth() + 1, S = scene(mo); $('gsc').style.background = S.sky; $('gsc').classList.toggle('dk', S.dark); $('gsc').innerHTML = layer(high(mo)).replace('"sc ', '"sc up ') + layer(S.html) + pause('data-g="still"'); }
};
const tag = a => a.r === 'c' ? '교육위원회' : [DS[+(a.d || 'dx')[1]], a.r === 'm' ? MIN : a.r === 't' ? (a.k && (rooms[a.d] || {})[a.k]?.n) || a.c : ROLE[a.r]].filter(Boolean).join(' ') || '우리 반';
const book = (n, t, f, sent) => `<div class="bk ${sent ? 'sent' : ''}">${cover(design)}<div class="tagp"><small id="bt2">${esc(t)}</small><b id="bn">${esc(n || '이름')}</b></div>${sent ? '<span class="seal">승인 대기</span>' : ''}</div>${f >= 0 ? `<div class="mychar">${im(f)}<p>타운에서 고른 캐릭터가 수첩에도 나와요</p></div>` : ''}`;
const head = (n, r) => { $('who').textContent = r; $('who').hidden = !r; };

/* ---------- 체험판 ---------- 등록 전에 예시 수첩을 덮어서 보여 줘요. demo.js 는 로그인과 기록을 전혀 쓰지 않아요 */
const TRY = `<div class="try"><p><b>먼저 써 보고 싶으신가요?</b>예시 수첩에 마음껏 눌러 보고 적어 보세요.</p><button type="button" data-g="demo">체험판 열기</button></div>`;
/* 최고관리자의 테스트 모드도 같은 화면이에요(test). 역할을 모두 바꿔 볼 수 있고, 실제 기록은 읽지도 쓰지도 않아요 */
let dm = null;
function demo(test) {
  if (dm) return; const r = form?.r || applied?.r || 't';
  dm = document.createElement('iframe'); dm.id = 'dmf'; dm.title = test ? '교사 수첩 테스트 모드' : '교사 수첩 체험판'; dm.src = test ? 'demo.html?in=1&test=1' : `demo.html?in=1&z=${design}&r=${isMin(applied) && !form ? 'm' : { t: 't', m: 'm', c: 'c' }[r] || 'h'}`;
  [...document.body.children].forEach(e => { if (!e.inert && e.id !== 'tNow' && !/^(DIALOG|SCRIPT)$/.test(e.tagName)) { e.inert = true; e.dataset.dm = ''; } });
  document.body.append(dm); document.body.classList.add('dmo'); dm.focus(); history.pushState({ demo: 1 }, '');   // 휴대폰의 뒤로 가기로도 나올 수 있어요
}
function demoEnd() { if (!dm) return false; dm.remove(); dm = null; document.body.classList.remove('dmo'); document.querySelectorAll('[data-dm]').forEach(e => { e.inert = false; delete e.dataset.dm; }); setTimeout(() => document.querySelector(opened ? '[data-y=test]' : '[data-g=demo]')?.focus({ preventScroll: true })); return true; }
window.addEventListener('popstate', demoEnd);
window.addEventListener('message', e => { if (dm && e.source === dm.contentWindow && e.data === 'tn-demo-exit') history.back(); });

/* ---------- 로그인 ---------- */
function login() {
  if (INAPP) return gate(`<h1>브라우저에서 열어 주세요</h1><p class="lead">${TALK ? '카카오톡' : '이 앱'} 안에서는 로그인이 막혀 있어요.</p>${TALK ? '<button class="log k" data-g="outside">크롬이나 사파리로 열기</button>' : ''}<p class="note">버튼이 안 되면 화면의 메뉴(점 세 개나 공유 버튼)에서 ‘다른 브라우저로 열기’를 눌러 주세요.</p>${TRY}`);
  gate(`<h1>선생님, 반가워요</h1><p class="lead">로그인하면 내 반 수첩이 열려요.</p><div style="margin-top:22px">${cfg.kakao ? `<button class="log k" data-g="kakao">${K}카카오 로그인</button>` : ''}<button class="log" data-g="google">${G}Google 계정으로 로그인</button></div>${failed ? `<p class="err" role="alert">${failed}</p>` : ''}<p class="note">수첩에는 신청할 때 적은 이름과 부서, 로그인한 계정의 이메일을 저장해요. 이메일은 최고관리자만 볼 수 있고, 비밀번호는 저희에게 보이지 않아요.</p>${TRY}`, `<div class="fan">${['olive', 'sky', 'cherry'].map(cover).join('')}</div>`);
}
async function sign(kind) {
  failed = '';
  try { await signIn(Au, auth, kind); take(auth.currentUser); }
  catch (e) { console.warn(e.code || e); failed = why(e); login(); }
}

/* ---------- 수첩 디자인과 캐릭터 ---------- */
let design = 'sky', chosen = '', firstView = '', deco = '';   // firstView: 'd' 면 수첩을 열 때 3D 다이어리부터 (profile/uid/nv)
const HY = () => document.body.classList.contains('hy'); const faces = {};   // faces: 모리아 타운에서 고른 캐릭터 번호 (uid별)
function setDesign(id) { design = id || 'sky'; (HY() ? applyLook : applyDesign)(design); $('dzb').innerHTML = cover(design) + '<span>디자인</span>'; $('dzb').hidden = !user; }
function pickDesign(id) {
  setDesign(chosen = id); document.querySelectorAll('[data-z]').forEach(b => b.setAttribute('aria-pressed', b.dataset.z === id)); const bk = document.querySelector('.bk .cover'); if (bk) bk.outerHTML = cover(id);
  D.set(D.ref(db, `profile/${user.uid}/nb`), id).catch(fail);
}
const dz = document.createElement('dialog'); dz.id = 'dz'; dz.setAttribute('aria-label', '수첩 테마'); document.body.append(dz);
$('dzb').onclick = () => { dz.innerHTML = `<h2>수첩 ${HY() ? '테마' : '디자인'}</h2><p class="s">누르면 바로 바뀌고 저장돼요.</p>${HY() ? looks(design) : picker(design)}<div class="dzf"><button class="go" data-g="dzx">다 골랐어요</button></div>`; dz.showModal(); };
/* 다른 선생님의 얼굴도 타운 캐릭터로 보여 줘요. 처음 보는 분만 읽고, 다 읽으면 다시 그려요 */
function loadFaces(ids, done) {
  seePhotos(ids, done); const L = ids.filter(u => faces[u] === undefined); if (!L.length) return; L.forEach(u => { faces[u] = -1; });
  Promise.all(L.map(u => D.get(D.ref(db, `profile/${u}/c`)).then(s => { faces[u] = CHARS.indexOf(s.val()); }, () => {}))).then(() => { done(); again(); });
}
const face = (u, f) => photos[u] || (faces[u] >= 0 ? faces[u] : f);
/* 직접 넣은 프로필 사진(tn/face). 넣지 않은 분은 타운 캐릭터가 보여요. again: 지금 화면 다시 그리기, canPic: 새 규칙을 게시해서 사진을 쓸 수 있는지 */
let photos = {}, asked = new Set(), again = () => {}, canPic = false, later = new Set();
function seePhotos(ids, done) {
  if (!canPic) return ids.forEach(u => later.add(u));   // 사진을 쓸 수 있는지 알게 되면 그때 읽어요
  const L = ids.filter(u => !asked.has(u) && u !== user?.uid); if (!L.length) return; L.forEach(u => asked.add(u));
  Promise.all(L.map(u => D.get(at('face/' + u)).then(s => { photos[u] = url(s.val()); }, () => {}))).then(() => { done(); again(); });
}
const WHO = '보호자께 동의를 받은 사진만 넣어 주세요. 우리 반 선생님과 부서의 부장님, 간사님, 담당교역자님만 볼 수 있어요.';
const put1 = async (p, v, ok) => { try { await D.set(at(p), v); say(v ? ok : '사진을 지웠어요'); return true; } catch (e) { fail(e); return false; } };
async function myFace() { const v = await pick({ title: '내 프로필 사진', note: '우리 부서의 부장님, 간사님, 담당교역자님과 교육위원회가 볼 수 있어요.', has: !!photos[user.uid] }); if (v !== undefined) put1('face/' + user.uid, v, '프로필 사진을 바꿨어요'); }
function photoOn() { listen('face/' + user.uid, (v, e) => { canPic = !e; photos[user.uid] = url(v); onPhoto(canPic ? myFace : null); if (canPic && later.size) { seePhotos([...later], () => {}); later.clear(); } again(); if (mem && 'hsp'.includes(mem.r)) tm.refresh(); }); }

/* ---------- 부서 신청 ---------- */
const chips = (k, list, on) => `<div class="chips">${list.map(([v, n]) => `<button type="button" data-f="${k}:${v}" aria-pressed="${on === v}">${n}</button>`).join('')}</div>`;
/* 맡은 일: 무엇을 하게 되는지 함께 보여 줘요 */
const WORK = {
  t: ['우리 반 출결과 돌봄을 적어요', '<path d="M4 5.500C7 4 10 4.300 12 6c2-1.700 5-2 8-.500V19c-3-1.300-6-1-8 .600-2-1.600-5-1.900-8-.600zM12 6v13.500"/>'],
  m: ['찬양, 간식, 안내처럼 맡은 일로 섬겨요', '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>'],
  s: ['부서의 모든 반을 함께 살펴요', '<path d="M6 4h12v16H6zM9 9h6M9 13h6M9 17h3"/>'],
  h: ['선생님을 돌보고 부서를 보고해요', '<path d="M12 20s-7-4.300-7-9.500A3.900 3.900 0 0 1 12 8a3.900 3.900 0 0 1 7 2.500C19 15.700 12 20 12 20z"/>'],
  p: ['부서의 모든 기록을 보고 선생님을 돌봐요', '<path d="M12 3v18M7 8h10"/>'],
  c: ['부서 통계와 위원회 일정을 함께 봐요', '<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6zM9 12l2 2 4-4.500"/>'],
};
/* 신청서에서만 교사를 담임교사(t)와 사역교사(m)로 나눠 보여 줘요. 저장할 때는 둘 다 t 예요 */
const roles = on => `<div class="wks">${vals({ t: '담임교사', m: MIN, s: ROLE.s, h: ROLE.h, p: ROLE.p, c: ROLE.c }).map(([v, n]) => `<button type="button" data-f="r:${v}" aria-pressed="${on === v}"><svg viewBox="0 0 24 24" aria-hidden="true">${WORK[v][1]}</svg><span><b>${n}</b><small>${WORK[v][0]}</small></span></button>`).join('')}</div>`;
const HUE = [18, 48, 88, 140, 190, 235, 285, 335, 110, 262], depts = on => `<div class="chips dpt">${DS.map((n, i) => n && `<button type="button" data-f="d:d${i}" aria-pressed="${on === 'd' + i}"><i class="ev" style="--h:${HUE[i]}"></i>${esc(n)}</button>`).filter(Boolean).join('')}</div>`;
function applyForm(old) {
  form = form || { r: prof.r || 't', d: want >= 1 && DS[want - 1] ? 'd' + (want - 1) : prof.d || '', f: 13, k: '', n: (prof.n || user.displayName || user.providerData[0]?.displayName || '').slice(0, 12), c: '', ...(old || {}), ...(isMin(old) ? { r: 'm', c: '' } : {}) };
  const RM = form.d ? roomsOf(rooms, form.d) : []; if (form.k && form.k !== '-' && !RM.some(([c]) => c === form.k)) form.k = '';
  const cls = RM.length ? `${chips('k', [...RM.map(([c, o]) => [c, esc(o.n)]), ['-', '여기에 없어요']], form.k || (form.c ? '-' : ''))}${form.k === '-' || (!form.k && form.c) ? '<div style="height:10px"></div>' : ''}` : '';
  gate(`<h1>내 수첩을 만들어요</h1><p class="lead">처음 한 번만 적으면 돼요.</p>${TRY}<form id="af"><fieldset><legend>이름</legend><input id="an" maxlength="12" autocomplete="name" aria-label="이름" value="${esc(form.n)}"></fieldset><fieldset><legend>맡은 일</legend>${roles(form.r)}</fieldset>${form.r === 'c' ? '' : `<fieldset><legend>부서</legend>${depts(form.d)}</fieldset>`}${form.r === 't' ? `<fieldset><legend>${RM.length ? '맡은 반' : '반 이름'}</legend>${cls}<input id="ac" ${RM.length && form.k !== '-' && (form.k || !form.c) ? 'hidden' : ''} maxlength="10" aria-label="반 이름" placeholder="예: 소망반" value="${esc(form.c)}"></fieldset>` : ''}<fieldset><legend>수첩 디자인<span>나중에 바꿀 수 있어요</span></legend>${picker(design)}</fieldset><button class="go">신청하기</button></form><p style="text-align:center;margin-top:14px"><button data-g="out">다른 계정으로 로그인</button></p>`, book(form.n, tag(form), faces[user.uid]));
  $('an').oninput = () => { $('bn').textContent = $('an').value.trim() || '이름'; }; if ($('ac')) $('ac').oninput = () => { $('bt2').textContent = tag({ ...form, k: '', c: $('ac').value.trim() }); };
  $('af').onsubmit = async e => {
    e.preventDefault(); keep();
    if (!form.n) return say('이름을 적어 주세요');
    if (form.r !== 'c' && !form.d) return say('부서를 골라 주세요');
    const rm = form.r === 't' && (rooms[form.d] || {})[form.k];
    if (form.r === 't' && !rm && !form.c) return say(RM.length ? '맡은 반을 골라 주세요' : '반 이름을 적어 주세요');
    const k = nameKey(form.n), two = await taker(k); if (!form) return; if (two && sure !== k) return twin();
    const a = { n: form.n, r: form.r === 'm' ? 't' : form.r, f: form.f, t: D.serverTimestamp() }; if (form.r !== 'c') a.d = form.d; if (form.r === 'm') a.c = MIN; if (form.r === 't') a.c = rm ? rm.n : form.c; if (rm) a.k = form.k; if (two) a.x = true;
    try { const old = applied && nameKey(applied.n); await D.set(at('apply/' + user.uid), a); if (old && old !== k) putName(old, null); putName(k, true); sure = ''; if (a.r === 'c' && await claim()) return; form = null; first = true; route(); } catch (_) { say('신청하지 못했어요. 잠시 뒤 다시 눌러 주세요'); }
  };
}
/* 중복 가입 막기: 같은 이름으로 가입했거나 신청한 다른 계정이 있으면 먼저 물어봐요. 이름이 같은 다른 분은 그대로 신청할 수 있어요(x).
   tn/nm/<이름>/<uid> 에는 이름 말고 아무것도 없어요. 새 규칙을 게시하기 전에는 읽지 못해서 예전처럼 신청돼요 */
let sure = '', mailed = '';   // sure: ‘다른 사람이에요’를 누른 이름, mailed: 이메일을 적어 둔 계정
const plain = k => k && !/[.#$/[\]]/.test(k);   // 데이터베이스의 자리 이름으로 쓸 수 있는지
const taker = async k => { if (!plain(k)) return false; try { return Object.keys((await D.get(at('nm/' + k))).val() || {}).some(u => u !== user.uid); } catch (_) { return false; } };
const putName = (k, v) => { if (plain(k)) D.set(at(`nm/${k}/${user.uid}`), v).catch(() => {}); };
function twin() {
  gate(`<h1>이미 가입한 이름이에요</h1><p class="lead"><b>${esc(form.n)}</b> 이름으로 가입했거나 신청한 다른 계정이 있어요.</p><p class="note">전에 가입한 적이 있다면 그때 쓰던 계정으로 로그인해 주세요. 적어 둔 기록도 그 계정에 있어요.${window.top !== window && !window.frameElement?.leave ? ' 로그아웃은 모리아 타운 시작 화면에서 할 수 있어요.' : ''}</p><div style="margin-top:20px"><button class="log" data-g="out">전에 쓰던 계정으로 로그인</button><button class="log" data-g="notme">이름만 같은 다른 사람이에요</button></div><p style="text-align:center;margin-top:14px"><button data-g="form">신청서로 돌아가기</button></p>`, book(form.n, tag(form), faces[user.uid]));
}
/* 가입한 계정의 이메일. 본인이 로그인한 계정의 것만 적을 수 있고, 최고관리자만 읽어요 (tn/mail) */
async function noteMail() {
  const u = user; if (mailed === u.uid) return; mailed = u.uid;
  try { const e = (await u.getIdTokenResult()).claims.email; if (e && user === u) await D.set(at('mail/' + u.uid), e); } catch (_) { mailed = ''; }
}
const keep = () => { if ($('an')) form.n = $('an').value.normalize('NFC').trim(); if ($('ac')) form.c = $('ac').value.trim(); };
const roleText = a => a.r === 'c' ? '교육위원회' : `${DS[+a.d[1]] || '부서'} ${a.r === 't' ? (isMin(a) ? MIN : a.c + ' 담임교사') : ROLE[a.r]}`;
function waiting(a) {
  gate(`<h1>신청을 보냈어요</h1><p class="lead"><b>${esc(a.n)}</b> · ${esc(roleText(a))}</p><ol class="stp"><li class="ok"><i>✓</i><b>신청을 보냈어요</b></li><li class="on" aria-current="step"><i></i><b>교육위원회가 확인하고 있어요</b></li><li><i></i><b>내 수첩이 열려요</b></li></ol><p class="note">승인되면 이 화면이 저절로 수첩으로 바뀌어요. 창을 닫지 않고 기다려 주세요.</p>${TRY.replace('먼저 써 보고 싶으신가요?', '기다리는 동안 써 볼까요?')}<div class="act" style="justify-content:center;margin-top:16px">${window.parent === window ? '<button data-g="town">모리아 타운으로 가기</button>' : ''}<button data-g="edit">신청 고치기</button><button data-g="out">로그아웃</button></div>${a.r === 'c' ? CLAIM(first) : ''}`, book(a.n, tag(a), faces[user.uid], 1));
  claimForm();
}
/* 회원 명단에는 교육위원으로 있는데 교육위원 권한이 없을 때: 부장 화면을 열려다 멈추지 않게 알려 줘요 */
function lostSeat() {
  gate(`<h1>교육위원 권한이 꺼져 있어요</h1><p class="lead">다시 승인받으면 수첩이 열려요.</p><p class="note">최고관리자가 수첩의 ‘선생님 승인’ 탭에서 이 계정의 ‘권한 거두기’를 누르면 이 화면이 신청서로 바뀌어요. 신청한 뒤 승인받으면 돼요.</p><div class="act" style="justify-content:center;margin-top:16px"><button data-g="again">다시 열기</button><button data-g="out">로그아웃</button></div>${CLAIM(false)}`, book(mem.n, '교육위원회', faces[user.uid]));
  claimForm();
}
const CLAIM = open => `<details${open ? ' open' : ''}><summary>교육위원회 첫 번째 분이신가요?</summary><p class="s">모리아 타운 운영자 비밀번호를 넣으면 기다리지 않고 바로 열려요. 맨 처음 한 분만 쓸 수 있어요.</p><form id="cf" class="act" style="margin-top:10px"><input id="cp" type="password" autocomplete="off" aria-label="운영자 비밀번호" style="flex:1 1 180px;width:auto"><button class="go">바로 열기</button></form></details>`;
function claimForm() {
  eye($('cp'));
  if ($('cf')) $('cf').onsubmit = async e => {
    e.preventDefault(); const p = $('cp').value; if (!p) return say('운영자 비밀번호를 적어 주세요');
    try { await D.set(D.ref(db, 'admins/' + user.uid), p); } catch (_) { return say('비밀번호가 맞지 않아요'); }
    if (!await claim()) say('이미 교육위원회가 있어요. 승인을 기다려 주세요');
  };
}
/* 교육위원회가 아직 없을 때, 게임 운영자로 확인된 계정만 첫 교육위원이 될 수 있어요 (규칙이 지켜요) */
let first = false;
async function claim() {
  try {
    if (!(await D.get(D.ref(db, 'admins/' + user.uid))).exists()) return false;
    await (older ? D.set(at('admins/' + user.uid), true) : D.update(at(''), { ['admins/' + user.uid]: true, ['top/' + user.uid]: true })); return true;
  } catch (_) { return false; }
}

/* ---------- 역할에 맞는 수첩 열기 ---------- */
/* isAdmin: 교육위원, isTop: 그중 최고관리자(승인, 권한 거두기, 초기 세팅). 새 규칙을 게시하기 전(older)에는 예전처럼 모든 교육위원이 해요 */
let applied, isAdmin, isTop, older, gotM, gotA, gotT, gotP, gotF, gotS, gotN, nope = null, stu = null, opened = '';
/* 학생으로 가입한 계정: 신청서도 체험판도 보여 주지 않아요. stu 가 false 면 최고관리자가 풀어 준 선생님이에요 */
const isKid = () => stu === true || (stu !== false && prof.kid);
function kidGate() {
  demoEnd(); gate(`<h1>선생님만 쓰는 수첩이에요</h1><p class="lead">학생 계정으로는 열 수 없어요.</p><p style="margin-top:16px"><button class="log" data-g="kidbook">모리아수첩 열기 (유년부~고등부)</button></p>${window.parent === window || window.frameElement?.leave ? '<p style="margin-top:20px;text-align:center"><button class="go" data-g="town">모리아 타운으로 가기</button></p>' : ''}<p class="note">선생님인데 학생으로 가입했다면 교육위원회에 말씀해 주세요. 풀어 드리면 신청할 수 있어요.</p><p style="text-align:center;margin-top:14px"><button data-g="out">다른 계정으로 로그인</button></p>`);
}
/* 최고관리자가 거절한 계정: 거절을 풀 때까지 신청서를 보여 주지 않아요 (규칙도 막아요) */
function nopeGate() {
  demoEnd(); gate(`<h1>신청이 거절됐어요</h1><p class="lead">이름이 같은 다른 계정이 있어서 이 계정으로는 수첩을 열 수 없어요.</p><p class="note">전에 가입한 적이 있다면 그때 쓰던 계정으로 로그인해 주세요. 적어 둔 기록도 그 계정에 있어요. 가입한 적이 없다면 교육위원회에 말씀해 주세요. 풀어 드리면 다시 신청할 수 있어요.</p><div style="margin-top:20px"><button class="log" data-g="out">전에 쓰던 계정으로 로그인</button></div>`);
}
function route() {
  if (!gotM || !gotA || !gotT || !gotP || !gotF || !gotS || !gotN) return;
  if (older) isTop = isAdmin; if (mem || applied) noteMail();
  const lost = !isAdmin && mem?.r === 'c', key = isAdmin ? 'c' + (isTop ? '!' : '') : mem && !lost ? [mem.r, mem.d, mem.c, mem.k, mem.n, mem.f, DS[+(mem.d || 'd0')[1]]].join('|') : '';
  if (key && key === opened) return;
  if (opened) { opened = ''; if (demoEnd()) history.back(); return enter(); }     // 권한이 바뀌면 처음부터 다시 연결
  if (key) { if (demoEnd()) { history.back(); setTimeout(() => say('승인됐어요. 이제 진짜 내 수첩이에요'), 300); } calOn(); pics({}); again = () => {}; photoOn(); opened = key; form = null; $('dlg').open && $('dlg').close(); return isAdmin ? committee() : mem.r === 't' ? (isMin(mem) ? minister() : teacher()) : leader(); }
  if (lost) return lostSeat();
  if (isKid()) { form = null; return kidGate(); }
  if (nope) { form = null; return nopeGate(); }
  if (applied && !form) waiting(applied); else applyForm();
}
const take = u => { const v = u && !u.isAnonymous ? u : null; if (v && user && v.uid === user.uid) return; user = v; form = null; enter(); };   // 게임 손님(익명)은 로그인 전으로 봐요
/* 캘린더: 승인받은 분은 모두 보고, 우리 부서 것(교육위원은 전체)을 적어요 */
let days = null, dayNo = false, cdays = null, cdayNo = false;   // cdays: 교육위원끼리만 보는 일정
const cal = calendar({ data: () => days && { ...days, c: cdays }, denied: () => dayNo, me: () => ({ n: mem?.n || '', d: mem?.d, admin: isTop, board: isAdmin && !cdayNo }), save: up => D.update(at(''), Object.fromEntries(vals(up).map(([k, v]) => [k.startsWith('c/') ? 'ccal' + k.slice(1) : 'cal/' + k, v]))) });
function calOn() {
  days = cdays = null; dayNo = false; cdayNo = older; cal.start();
  if (isAdmin && !older) listen('ccal', (v, e) => { cdayNo = !!e; cdays = v || {}; cal.refresh(); diary(); });
  listen('cal', (v, e) => { dayNo = !!e; days = v || {}; cal.refresh(); diary(); });
}
function enter() {
  document.body.classList.remove('set'); end();
  stop(); cal.stop(); mem = applied = null; bad.clear(); isAdmin = isTop = older = gotM = gotA = gotT = gotP = gotF = gotS = gotN = false; stu = nope = null; prof = {}; opened = chosen = sure = mailed = ''; photos = {}; asked.clear(); later.clear(); canPic = false; onPhoto(null); pics({});
  if (!user) { setDesign(); return login(); }
  // 게임 ‘내 정보’에 적은 교회학교 소속과 직분을 신청서에 미리 골라 둬요 (권한은 승인받아야 생겨요)
  const u = user, seen = s => { if (gotF || user !== u) return; const v = s?.val() || {}; faces[u.uid] = CHARS.indexOf(v.c); setDesign(chosen = v.nb || ''); firstView = v.nv === 'd' ? 'd' : ''; deco = typeof v.ds === 'string' ? v.ds : ''; const dept = String(v.dept || '').replace(/^교회학교 /, ''), i = DS0.indexOf(dept); if (i >= 0 && DS[i]) prof = { d: 'd' + i, r: vals(ROLE).find(([k, n]) => k !== 'c' && n === v.role)?.[0] }; if (dept === '교육위원회') prof = { r: 'c' }; if (!prof.r && ['목사', '강도사', '전도사'].includes(v.role)) prof = { ...prof, r: 'p' };   // 소속을 직접 적은 교역자는 부서만 고르면 돼요
    if (prof.r && v.n) prof.n = String(v.n); prof.kid = v.role === '학생'; if (prof.kid) prof.r = undefined; gotF = true; route(); };
  D.get(D.ref(db, 'profile/' + u.uid)).then(seen, () => seen()); setTimeout(seen, 3000);
  listen('room', v => { rooms = v || {}; if (form && $('af')) { keep(); applyForm(); } else if (isTop && tool) { tool.refresh(); admin(); } else if (opened) tm.rooms(); });
  listen('admins/' + user.uid, v => { isAdmin = v === true; gotA = true; route(); });
  listen('top/' + user.uid, (v, e) => { older = !!e; isTop = v === true; gotT = true; route(); });
  listen('mem/' + user.uid, v => { mem = v; gotM = true; route(); });
  listen('stu/' + user.uid, v => { if (gotS && stu === true && v !== true) return enter(); stu = v; gotS = true; route(); });   // 풀리면 반 목록부터 다시 읽어요
  listen('no/' + user.uid, v => { nope = v; gotN = true; route(); });   // 최고관리자가 거절한 계정
  listen('apply/' + user.uid, v => { applied = v; gotP = true; route(); });
}
const fail = e => { console.warn(e); say('저장하지 못했어요. 인터넷 연결을 확인해 주세요'); };

/* 교사: 부장님이 보는 부분(cls)과 나와 담당교역자만 보는 부분(priv)을 나눠 저장해요 */
function split(S) {
  const p = { v: {}, pr: S.pr.filter(x => !x.s), ...(S.rw ? { rw: S.rw } : {}) };   // rw: 달란트를 받은 기록 (reward.js)
  const visits = S.visits.map(v => { if (!v.s) return v; p.v[v.id] = [v.m, v.n]; return { ...v, m: '', n: '' }; });
  return [JSON.stringify({ wk: S.wk, kids: S.kids, visits, pr: S.pr.filter(x => x.s), nf: S.nf, sf: S.sf, tl: S.tl, les: S.les, done: S.done, sent: S.sent, subs: S.subs }), JSON.stringify(p)];
}
function join(a, b) {
  const j = { ...blank(), ...a }, p = b || { v: {}, pr: [] };
  j.visits = j.visits.map(v => p.v[v.id] ? { ...v, m: p.v[v.id][0], n: p.v[v.id][1] } : v); j.pr = [...j.pr, ...p.pr]; if (p.rw) j.rw = p.rw; return j;
}
/* 기기의 날짜가 서버와 12시간 넘게 다르면 주를 넘기지 않아요. 출결이 엉뚱한 주일로 밀리지 않게요 */
let skew = 0, told = false; const turn = S => { if (Math.abs(skew) < 432e5) return roll(S); if (!told) say('이 기기의 날짜가 맞지 않아요. 날짜와 시간을 자동으로 맞춘 뒤 다시 열어 주세요'); told = true; return false; };
/* 열어 둔 채 날짜가 바뀌면 새로 열어요. 글을 적는 중이면 기다려요 */
const fresh = () => { if (today() !== TODAY && !writing() && !dm && !document.querySelector('dialog[open]') && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName) && ![...document.querySelectorAll('textarea, input:not([type=checkbox], [type=date])')].some(x => x.offsetParent && x.value !== x.defaultValue)) location.reload(); };
document.addEventListener('visibilitychange', () => { if (!document.hidden) fresh(); }); setInterval(fresh, 60000);
/* 컨디션은 나만 읽는 mood 에, 기도를 부탁한 것만 부장님과 담당교역자님이 읽는 ask 에 저장해요. 막혀도 다른 기록 저장에는 영향이 없어요.
   사역교사의 개인 글(my, serve.js)도 mood 에 함께 넣어요. 담임교사로 바뀌어도 지우지 않아요. got: 기록을 새로 읽었을 때 */
function heart(uid, d, got) {
  let M = null, my = null, z = '', sent = '';
  const now = () => { const t = new Date(); return [t.getFullYear(), t.getMonth() + 1, t.getDate()].map(x => String(x).padStart(2, '0')).join('-'); }, mark = (o, k) => o?.[k]?.s ? JSON.stringify([k, o[k].s]) : '';
  const pack = L => JSON.stringify({ ...Object.fromEntries(L), ...(my ? { my } : {}) });
  listen('mood/' + uid, (v, e) => { if (!e && M && (v || '') === z) return; const o = e ? null : parse(v) || {}; my = o?.my || null; if (o) delete o.my; M = o; z = v || ''; sent = mark(M, now()); got(); });
  return {
    cd: () => M, my: () => my,
    save(S) {
      if (!S.cd) return; if (S.my) my = S.my; const k = now(), L = vals(S.cd).sort().slice(-60); let j = pack(L); while (j.length > 11800 && L.length > 1) { L.shift(); j = pack(L); }   // 규칙이 12000자까지 받아요. 넘치면 오래된 마음부터 빼요
      const o = Object.fromEntries(L), q = mark(o, k), s = o[k]?.s;
      if (j !== z && (z || j !== '{}')) { z = j; D.set(at('mood/' + uid), j).catch(fail); }
      if (q !== sent && (q || sent.includes(k))) D.set(at(`ask/${d}/${uid}`), s ? { f: s.f, m: s.m || '', a: k, t: D.serverTimestamp() } : null).catch(fail); sent = q;
    },
  };
}
/* 사역교사: 출석부 없이 나만 보는 수첩. 반 기록(cls, priv)은 읽지도 쓰지도 않아요 */
function minister() {
  const { uid } = user, S = { ...blank(), les: practice().les }; let open = false; start('m'); setDesign(chosen || 'lake'); head('', `${DS[+mem.d[1]]} ${MIN}`);
  const view = () => { S.cd = H.cd(); S.my = S.cd && tidyMy(H.my()); show({ S, fresh: !open, ME: { r: 't', n: mem.n }, DEPT: DS[+mem.d[1]], T: [{ n: mem.n + ' 선생님', c: MIN, f: face(uid, mem.f) }], CTX: { save: S => H.save(S), hy: paint } }); open = true; $('fnote').textContent = '적은 글은 나만 볼 수 있어요.'; };
  const H = heart(uid, mem.d, view); again = () => open && view();
}
/* 학생의 모리아수첩: 승인, 말씀 보내기, 받은 큐티 (kid-staff.js) */
const kidBook = refresh => kidStaff({ uid: user.uid, mem, rooms: () => rooms, D, at, listen, refresh });
function teacher() {
  const { uid } = user, dept = DS[+mem.d[1]], pc = `cls/${mem.d}/${uid}`, pp = 'priv/' + uid; let A, B, C = mem.k ? undefined : [], a, b, ready = false;   // C: 교육위원회가 넣은 우리 반 명단
  start(); setDesign(chosen || 'lake');
  let cur; const H = heart(uid, mem.d, () => { if (cur) { cur.cd = H.cd(); draw(); } });
  /* 달란트(r)는 기록과 함께 한 번에 보내요. 달란트만 막히면 기록은 그대로 저장하고, 받은 표시를 지워 다음에 다시 드려요 */
  const send = (up, r, S) => {
    const all = Object.fromEntries(vals(up).map(([k, v]) => ['tn/' + k, v])); r?.gifts.forEach(g => { all[`gifts/${uid}/${D.push(D.ref(db, 'gifts/' + uid)).key}`] = { id: 'tal', a: g.a, n: '수첩 곰이', w: 'g', m: g.m, t: D.serverTimestamp() }; });
    D.update(D.ref(db), all).catch(e => { if (!r?.gifts.length) return fail(e); console.warn('달란트', e.code || e); r.undo(); const [x, y] = split(S); a = x; b = y; view(S);   // 막히면 화면이 저장하기 전으로 돌아가 있어서, 적은 그대로 다시 보여 줘요
      D.update(at(''), { [pc]: { j: x, t: D.serverTimestamp() }, [pp]: y }).then(() => say('기록은 저장했어요. 달란트는 다음에 다시 드릴게요'), fail); });
  };
  const put = (S, r) => { H.save(S); const [x, y] = split(S), up = {}; if (x !== a) up[pc] = { j: x, t: D.serverTimestamp() }; if (y !== b) up[pp] = y; if (!Object.keys(up).length) return; a = x; b = y; send(up, r, S); };
  const got = () => {
    if (A === undefined || B === undefined || C === undefined) return;
    let S, first = !A;
    if (first) { if (ready) return; S = practice(); if (C && C.length) Object.assign(S, { kids: [], visits: [], pr: [], nf: {}, sf: {}, tl: {} }); }
    else { a = A.j; b = B || ''; S = join(parse(a) || {}, parse(b)); }
    if (turn(S)) first = true;                                       // 주일이 바뀌었으면 새 출결을 열고 저장해요
    if (C && merge(S, C, mem.k)) first = true;                       // 명단이 바뀌었으면 맞추고 저장해요 (기록은 지우지 않아요)
    if (real(S)) first = true;
    view(S, !ready); ready = true; if (first) put(S);
  };
  const view = (S, fresh) => { cur = S; S.cd = H.cd(); show({ S, fresh, ME: { r: 't', n: mem.n }, DEPT: dept, T: [{ n: mem.n + ' 선생님', c: mem.c, f: face(uid, mem.f) }], CTX: { save: put, real: S.kids.some(k => k.r), roster: mem.k && C ? roster : null, photo: canPic ? photo : null, hy: paint } }); };
  again = () => cur && view(cur);
  const pk = `pic/${mem.d}/${uid}`, photo = async (i, n) => { const v = await pick({ title: n + ' 사진', note: WHO, has: !!PIC[i] }); return v !== undefined && put1(`${pk}/${i}`, v, n + ' 사진을 넣었어요'); };
  listen(pk, v => { pics(Object.fromEntries(vals(v).map(([i, s]) => [i, url(s)]))); if (cur) draw(); });
  // 우리 반 명단 고치기. 교육위원회와 동시에 고쳐도 서로 지우지 않게 지금 명단에서 바꿔요
  const roster = async f => { const t = await D.runTransaction(at(`kids/${mem.d}/${mem.k}`), s => JSON.stringify(f(parse(s) || []))); if (!t.committed) throw new Error('not saved'); };
  head('', `${dept} ${mem.c}`); kidBook(() => cur && view(cur));
  if (mem.k) listen(`kids/${mem.d}/${mem.k}`, (v, e) => { C = e ? null : parse(v) || []; if (!ready || C) got(); });   // 못 읽었을 때(null)는 명단을 건드리지 않아요
  // 내가 방금 저장한 것은 다시 그리지 않아요
  listen(pc, (v, e) => { if (e) return; A = v; if (!ready || (v && v.j !== a)) got(); }); listen(pp, (v, e) => { if (e) return; B = v; if (!ready || (v || '') !== (b || '')) got(); });
}

/* 부장, 간사, 담당교역자: 우리 부서 선생님들의 반을 모아서 봐요 (고치고 보고하는 건 부장만)
   담당교역자는 비공개 심방과 기도(priv), 교사 심방(tv)까지 모두 읽어요 */
let mates = {}, asks = {}, pre = {};
const tm = crew({ d: () => mem.d, rooms: () => rooms, mem: () => mates, ask: () => asks, pre: () => pre, face: (u, f) => face(u, f), rename: () => canPic, save: up => D.update(at(''), up), link: () => copy(`${location.origin}/notebook/?d=${+mem.d[1] + 1}`, DS[+mem.d[1]] + ' 초대 링크를 복사했어요') });
function leader() {
  const d = mem.d, dept = DS[+d[1]], h = mem.r === 'h', all = mem.r === 'p', priv = {}, on = new Set(); let team, docs, tv = h || all ? undefined : [], rep, first = true, ids = [];
  let canTeam = false, shots = {}; again = () => build();
  const px = (i, id) => i + '_' + id, ren = (o, i) => Object.fromEntries(vals(o).map(([k, v]) => [px(i, k), v]));
  const build = () => {
    if (team === undefined || docs === undefined || tv === undefined || rep === undefined) return;
    const one = t => t.c === MIN, list = vals(team).sort((x, y) => one(x[1]) - one(y[1]) || x[1].c.localeCompare(y[1].c, 'ko') || x[1].n.localeCompare(y[1].n, 'ko')), S = blank(); ids = list.map(x => x[0]); pics(Object.fromEntries(ids.flatMap((u, i) => vals(shots[u]).map(([k, s]) => [px(i, k), url(s)]))));
    if (all && ids.some(u => priv[u] === undefined)) return;
    ids.forEach((u, i) => {
      if (one(team[u])) return;   // 사역교사는 반이 없어요
      const q = join(parse((docs || {})[u]?.j), parse(priv[u])), j = (turn(q), shown(q)), P = (x, k) => x.map(v => ({ ...v, id: px(i, v.id), k: k(v.k) }));
      S.kids.push(...j.kids.map(k => ({ ...k, id: px(i, k.id), c: i }))); S.visits.push(...P(j.visits, k => px(i, k))); S.pr.push(...P(j.pr, k => k[0] === 'c' ? 'c' + i : px(i, k)));
      Object.assign(S.nf, ren(j.nf, i)); Object.assign(S.sf, ren(j.sf, i)); Object.assign(S.tl, ren(j.tl, i)); S.les[i] = j.les[0]; S.subs[i] = !!j.subs[0];
    });
    S.tv = tv.map(v => ({ ...v, k: ids.indexOf(v.u) })); S.rep = rep && wkd(rep) === SUN ? { ...rep, d: WK } : null;
    show({ S, fresh: first, ME: { r: h ? 'h' : 's', n: mem.n, f: face(user.uid, mem.f), t: ROLE[mem.r] + '님', all }, DEPT: dept, T: list.map(([u, t]) => ({ n: t.n + ' 선생님', c: t.c, f: face(u, t.f), m: one(t) ? 1 : 0 })), CTX: { save, real: S.kids.some(k => k.r), team: canTeam ? tm : null, hy: paint } }); first = false; hug();
  };
  /* 교사 심방은 부장님과 담당교역자님이 함께 적어요. 서로의 글을 덮어쓰지 않도록 내가 더하거나 지운 것만 바꿔요 */
  const keepTv = (was, now) => {
    const ids = L => new Set(L.map(v => v.id)), a = ids(was), b = ids(now), add = now.filter(v => !a.has(v.id));
    D.runTransaction(at('tv/' + d), s => { const L = (parse(s) || []).filter(v => b.has(v.id) || !a.has(v.id)), k = ids(L); return JSON.stringify([...L, ...add.filter(v => !k.has(v.id))]); }).catch(fail);
  };
  let ho = {}; const hug = () => hugs(ids.map((u, i) => ({ i, n: team[u].n + ' 선생님', c: team[u].c, f: face(u, team[u].f), o: ho[u] })).filter(x => x.o), h || all);
  const save = S => {
    if (!h && !all) return; const t = S.tv.map(({ k, ...v }) => ({ ...v, u: v.u || ids[k] })), up = {};
    if (JSON.stringify(t) !== JSON.stringify(tv)) { const was = tv; tv = t; keepTv(was, t); }
    if (h && S.rep && JSON.stringify(S.rep) !== JSON.stringify(rep)) { rep = S.rep; up['rep/' + d] = S.rep; }
    if (Object.keys(up).length) D.update(at(''), up).catch(fail);
  };
  head('', `${dept} ${ROLE[mem.r]}`); start('h'); setDesign(chosen || 'lake'); hugs([]); if (h || all) listen('ask/' + d, v => { ho = v || {}; if (ids.length) hug(); });
  // 부장, 간사, 담당교역자: 우리 부서 교사 승인, 미리 적어 두기, 고치기. 새 규칙을 게시하기 전에는 탭이 보이지 않아요
  {
    const only = p => D.query(at(p), D.orderByChild('d'), D.equalTo(d)); mates = {}; asks = {}; pre = {}; tm.reset();
    listen('mem', (v, e) => { canTeam = !e; mates = v || {}; tm.refresh(); build(); loadFaces(Object.keys(mates), () => { tm.refresh(); diary(); }); }, only('mem'));
    listen('apply', v => { asks = v || {}; tm.refresh(); build(); loadFaces(Object.keys(asks), () => tm.refresh()); }, only('apply'));
    listen('pre/' + d, v => { pre = v || {}; tm.refresh(); });
  }
  // 비공개 기록은 선생님마다 따로 있어서 한 분씩 연결해요
  const watch = () => vals(team).forEach(([u]) => { if (on.has(u)) return; on.add(u); listen('priv/' + u, (v, e) => { if (e) on.delete(u); priv[u] = v || ''; build(); }); });
  listen('dept/' + d, (v, e) => { if (e) return; team = v; if (all) watch(); build(); loadFaces(Object.keys(v || {}), build); }); listen('cls/' + d, (v, e) => { if (e) return; docs = v; build(); });
  kidBook(() => { if (ids.length) build(); });
  listen('pic/' + d, v => { shots = v || {}; build(); });
  listen('rep/' + d, (v, e) => { if (e) return; rep = v; build(); }); if (h || all) listen('tv/' + d, (v, e) => { if (e && h) return; tv = parse(v) || []; build(); });
}

/* 교육위원회: 한꺼번에 승인하고, 부서별 숫자를 봐요 */
let locks = {}, kidN = {}, openKids = false;   // 학생으로 가입한 계정과 그 이름
let tops = {}, tool = null, kids = null, locked = false, tab = 'now', ask = {}, people = {}, off = new Set(), names = '', openList = false, armed = '';
const known = a => names.split('\n').some(l => { const x = l.replace(/\s/g, ''); return x.includes(a.n.replace(/\s/g, '')) && (a.r === 'c' || x.includes(same(DS[+a.d[1]]))); });
const row = (u, a, extra) => `${im(face(u, a.f))}<div><b>${esc(a.n)}</b><span class="s">${esc(roleText(a))}</span>${mailNo ? '' : `<span class="s ml">${mails[u] ? mailText(u) : '계정은 이분이 수첩을 다시 열면 보여요'}</span>`}</div>${extra}`;
/* 이름이 같은 다른 계정. 승인을 기다리는 분 가운데 이름이 겹치면 체크를 풀어 두고, 누구와 겹치는지 보여 줘요 */
const mailText = u => esc(mails[u]).replace('@', '<wbr>@');
let mails = {}, mailNo = true, nms = null, nos = {}, heard = {}, held = new Set(), syncT = 0;
const twins = (u, a, L) => vals(L).filter(([v, b]) => v !== u && nameKey(b.n) === nameKey(a.n));
const sift = () => vals(ask).forEach(([u, a]) => { if (!held.has(u) && (a.x || twins(u, a, people).length || twins(u, a, ask).length)) { held.add(u); off.add(u); } });
const dupBox = (u, a) => {
  const L = [...twins(u, a, people).map(x => [...x, '승인된 계정']), ...twins(u, a, ask).map(x => [...x, '승인을 기다리는 계정'])]; if (!L.length) return '';
  return `<div class="dup"><b>이름이 같은 계정이 있어요. 같은 분인지 확인해 주세요.</b><ul>${L.map(([v, b, w]) => `<li>${w}: ${esc(roleText(b))}${mails[v] ? ` <span class="ml">${mailText(v)}</span>` : ''}</li>`).join('')}</ul>${a.x ? '<p class="s">신청한 분은 ‘이름만 같은 다른 사람’이라고 답했어요.</p>' : ''}<p class="s">다른 분이 맞으면 위의 체크를 켜고 승인해 주세요. 같은 분이면 거절해 주세요.</p><button data-g="reject:${esc(u)}">${armed === 'x:' + u ? '정말 거절하기' : '거절하기'}</button></div>`;
};
/* 이름 자리(tn/nm)를 지금 회원, 신청과 맞추고, 그만둔 분의 이메일을 지워요. 최고관리자가 수첩을 열어 둔 동안 해요 */
function sync() {
  clearTimeout(syncT); const me = user?.uid; syncT = setTimeout(() => {
    if (user?.uid !== me || !isTop || !heard.mem || !heard.ask || !heard.no || !nms) return;
    const now = {}, up = {}; [...vals(people), ...vals(ask)].forEach(([u, a]) => { const k = nameKey(a.n); if (plain(k)) (now[k] = now[k] || {})[u] = true; });
    vals(now).forEach(([k, o]) => Object.keys(o).forEach(u => { if (!nms[k]?.[u]) up[`nm/${k}/${u}`] = true; }));
    vals(nms).forEach(([k, o]) => Object.keys(o).forEach(u => { if (!now[k]?.[u]) up[`nm/${k}/${u}`] = null; }));
    Object.keys(mails).forEach(u => { if (!people[u] && !ask[u] && !nos[u]) up['mail/' + u] = null; });
    if (Object.keys(up).length) D.update(at(''), up).catch(e => { console.warn('이름 맞추기', e.code || e); nms = null; });
  }, 600);
}
function admin() {
  if (!isTop) return;
  const L = vals(ask).sort((x, y) => x[1].t - y[1].t), groups = [...DS.map((n, i) => [n || '쓰지 않는 부서', L.filter(([, a]) => a.d === 'd' + i)]), ['교육위원회', L.filter(([, a]) => a.r === 'c')]].filter(g => g[1].length), n = L.filter(([u]) => !off.has(u)).length, M = vals(people);
  const keepNames = $('names') && document.activeElement === $('names') ? $('names').value : null, openDone = $('dm')?.open, openNo = $('dn')?.open;   // 다시 그려도 펼쳐 둔 명단은 그대로
  $('admin').innerHTML = `<div class="card"><div class="head"><div><h2>승인을 기다리는 선생님</h2><p class="s">${L.length ? '빼고 싶은 분은 체크를 풀어 주세요.' : '새로 신청하면 이곳에 바로 나타나요.'}</p></div>${L.length ? `<button class="go" data-g="approve" ${n ? '' : 'disabled'}>${n}명 한꺼번에 승인하기</button>` : ''}</div>${groups.map(([g, l]) => `<div class="gp"><h3>${g} ${l.length}명</h3>${l.map(([u, a]) => `<label class="ap"><input type="checkbox" data-u="${esc(u)}" ${off.has(u) ? '' : 'checked'}>${row(u, a, `${names ? `<span class="tag ${known(a) ? '' : 'no'}">${known(a) ? '명단과 맞아요' : '명단에 없어요'}</span>` : ''}${a.r === 't' ? '' : `<span class="tag no">${ROLE[a.r]} 권한</span>`}${a.r === 't' && a.k && taken(a.d, a.k) ? '<span class="tag no">담임이 이미 있어요</span>' : ''}`)}</label>${dupBox(u, a)}`).join('')}</div>`).join('')}
<details id="dl" ${openList ? 'open' : ''}><summary>선생님 명단과 초대 링크</summary><label class="fld"><b>선생님 명단</b><textarea id="names" rows="5" maxlength="6000" placeholder="한 줄에 한 분씩 적어 주세요. 예: 초등부 홍길동">${esc(keepNames ?? names)}</textarea></label><div class="act" style="margin-top:10px"><button data-g="names">명단 저장하기</button></div><p class="s" style="margin:16px 0 8px">부서를 누르면 부서가 미리 골라진 초대 링크를 복사해요.</p><div class="chips">${DS.map((x, i) => x && `<button data-g="link:${i + 1}">${esc(x)}</button>`).join('')}</div><label class="ck"><input type="checkbox" id="kk" ${cfg.kakao ? 'checked' : ''}><span><b>카카오 로그인 버튼 보이기</b><span class="s">카카오 연결을 마친 뒤에 켜 주세요.</span></span></label></details>
<details id="dm" ${openDone ? 'open' : ''}><summary>승인한 선생님 ${M.length}명</summary>${mailNo ? '<p class="s">새 권한 규칙을 게시하면 선생님마다 가입한 계정이 보여요.</p>' : ''}${M.map(([u, a]) => `<div class="ap" style="cursor:auto">${row(u, a, (twins(u, a, people).length ? '<span class="tag no">같은 이름이 또 있어요</span>' : '') + (tops[u] || u === user.uid ? (older ? '' : '<span class="tag">최고관리자</span>') : `<button data-g="revoke:${esc(u)}">${armed === u ? '정말 거두기' : '권한 거두기'}</button>`))}</div>`).join('') || '<p class="s">아직 없어요.</p>'}</details>${noList(openNo)}${kidList()}</div>`;
  if (keepNames != null) $('names').focus(); if (armed && !armed.startsWith('x:')) $(armed[0] === 'k' && locks[armed.slice(1)] ? 'dk' : 'dm').open = true; $('dk').ontoggle = () => { openKids = $('dk').open; if (openKids) kidNames(); };
}
/* 부장님, 간사님을 돌본 기록: 교육위원이 함께 보고, 고치기와 지우기는 적은 사람만 해요 */
let notes = {};
const lead = leaders({ data: () => notes, people: () => people, face: (u, f) => face(u, f), me: () => ({ id: user.uid, n: mem?.n || '' }), now: () => D.serverTimestamp(), save: (id, o) => D.set(at('care/' + id), o) });
/* 3D 다이어리에 보여 줄 것 (diary.js). 이미 읽어 온 자료만 넘겨요 */
source({ cal: () => cal.pen, lead: () => lead.pen, first: () => firstView, setFirst: v => { firstView = v; D.set(D.ref(db, `profile/${user.uid}/nv`), v || null).catch(fail); }, deco: () => deco, setDeco: v => { if (!user || v === deco) return; deco = v; D.set(D.ref(db, `profile/${user.uid}/ds`), v).catch(fail); }, id: () => user?.uid || '', days: () => days && { ...days, c: cdays }, crew: () => ({ rooms, d: mem.d, mem: mates, ask: asks, face }), notes: () => notes, people: () => people, face });
function committee() {
  const reps = []; let first = true, claimed = null;
  const view = () => { const n = vals(ask).length; $('bt').innerHTML = [['now', '부서 현황'], ...(older ? [] : [['plan', '위원회 일정'], ['ld', '부장·간사 심방']]), ...(isTop ? [['ask', '선생님 승인' + (n ? ` ${n}` : '')], ['set', '초기 세팅']] : [])].map(([k, n]) => `<button data-g="tab:${k}" aria-pressed="${tab === k}">${n}</button>`).join(''); mark(); show({ S: blank(), fresh: first, ME: { r: 'c', n: mem?.n || '', f: face(user.uid, mem?.f), top: isTop && !older }, T: [], REPS: reps, CTX: { pending: n, hy: paint, tab: pickTab } }); first = false; admin(); };
  start('c'); setDesign(chosen || 'lake'); head('', isTop && !older ? '최고관리자' : '교육위원회'); off.clear(); tab = 'now'; kids = null; locked = false; ask = {}; people = {}; tops = {}; names = ''; mails = {}; mailNo = true; nms = null; nos = {}; heard = {}; held.clear(); $('admin').innerHTML = $('topc').innerHTML = '';
  again = () => view();
  listen('rep', v => { DS.forEach((_, i) => { reps[i] = (v || {})['d' + i]; }); view(); });
  if (!older) listen('top', v => { tops = v || {}; admin(); if (!isTop && claimed !== !!v) { claimed = !!v; claimBox(claimed); } });
  if (!older) { notes = {}; lead.reset(); listen('care', v => { notes = v || {}; lead.refresh(); diary(); }); }
  listen('mem', (v, e) => { people = v || {}; heard.mem = !e; if (isTop) { sift(); sync(); } admin(); if (!older) lead.refresh(); diary(); if (isTop && tab === 'set') tool.refresh(); loadFaces(Object.keys(people), () => { admin(); if (!older) lead.refresh(); diary(); }); });
  if (!isTop) return;
  locks = {}; listen('stu', v => { locks = v || {}; if (openKids) kidNames(); admin(); });
  tool = tool || setup({ rooms: () => rooms, kids: () => kids || {}, ready: () => !!kids || locked, people: () => people, ask: () => ask, denied: () => locked, save: up => D.update(at(''), up) });
  if (applied) { const { t, x, ...m } = applied; D.update(at(''), { ['mem/' + user.uid]: m, ['apply/' + user.uid]: null }).catch(fail); }   // 콘솔에서 등록한 첫 위원의 신청 정리
  listen('mail', (v, e) => { mailNo = !!e; mails = v || {}; sync(); admin(); }); listen('nm', (v, e) => { nms = e ? null : v || {}; sync(); }); listen('no', (v, e) => { nos = v || {}; heard.no = !e; sync(); admin(); });
  listen('apply', (v, e) => { const was = ask; ask = v || {}; heard.ask = !e; if (names) vals(ask).forEach(([u, a]) => { if (!was[u] && !known(a)) off.add(u); }); sift(); sync(); view(); loadFaces(Object.keys(ask), admin); });
  listen('roster', v => { names = v || ''; if (names) vals(ask).forEach(([u, a]) => known(a) ? off.delete(u) : off.add(u)); held.clear(); sift(); admin(); });
}
/* 최고관리자 등록: 교육위원 가운데 모리아 타운 운영자 비밀번호를 아는 분만 될 수 있어요 (규칙이 지켜요). 누가 최고관리자인지는 코드에 적지 않아요 */
function claimBox(has) {
  const f = `<p class="s">모리아 타운 운영자 비밀번호를 넣으면 이 계정이 최고관리자가 돼요. 최고관리자는 선생님 승인, 권한 거두기, 초기 세팅을 해요.</p><form id="tf" class="act" style="margin-top:12px"><input id="tp" type="password" autocomplete="off" aria-label="운영자 비밀번호" style="flex:0 1 280px;width:auto"><button class="go">최고관리자로 등록하기</button></form>`;
  $('topc').innerHTML = has ? `<details class="card"><summary>최고관리자이신가요?</summary>${f}</details>` : `<div class="card"><h2>최고관리자를 정해 주세요</h2>${f}</div>`; eye($('tp'));
  $('tf').onsubmit = async e => {
    e.preventDefault(); const p = $('tp').value; if (!p) return say('운영자 비밀번호를 적어 주세요');
    try { await D.set(D.ref(db, 'admins/' + user.uid), p); } catch (_) { return say('비밀번호가 맞지 않아요'); }
    try { await D.set(at('top/' + user.uid), true); say('최고관리자로 등록했어요'); } catch (x) { fail(x); }
  };
}
const mark = () => { document.body.dataset.b = tab; document.body.classList.toggle('set', tab !== 'now'); };
/* 학생 이름은 세팅 화면을 열 때만 읽어요 */
function pickTab(k) {
  if (k === 'test') return demo(1);
  tab = k; mark(); $('bt').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.g === 'tab:' + k));
  if (k !== 'set') return; tool.draw(); if (kids) return;
  listen('kids', (v, e) => { locked = !!e; kids = e ? null : v || {}; if (tab === 'set') tool.draw(); });
}
/* 신청한 반에 이미 담임이 있으면 빼고 승인해요. 반을 고르지 않고 이름만 적은 분은 같은 이름의 빈 반에 이어요 */
async function approve() {
  const up = {}, L = vals(ask).filter(([u]) => !off.has(u)).sort((x, y) => x[1].t - y[1].t);
  const full = [], used = new Set();
  L.forEach(([u, a]) => {
    const { t, x, ...m } = a;
    if (a.r === 't' && !isMin(a)) {
      const R = rooms[a.d] || {}; if (m.k && !R[m.k]) delete m.k;
      if (!m.k) { const c = vals(R).find(([c, o]) => same(o.n) === same(m.c) && !taken(a.d, c) && !used.has(c)); if (c) m.k = c[0]; }
      if (m.k && (taken(a.d, m.k) || used.has(m.k))) return full.push(a.n); if (m.k) { used.add(m.k); m.c = R[m.k].n; }
    }
    up['mem/' + u] = m; up['apply/' + u] = null; if (a.r === 'c') up['admins/' + u] = true; if (a.r === 't') up[`dept/${a.d}/${u}`] = { n: a.n, c: m.c, f: a.f };
  });
  const n = L.length - full.length, no = full.length ? `${full.join(', ')} 선생님은 담임이 이미 있는 반이라 남겨 뒀어요` : '';
  if (!n) return say(no);
  try { await D.update(at(''), up); say(`${n}명을 승인했어요${no ? '. ' + no : ''}`); } catch (e) { fail(e); }
}
/* 학생으로 가입한 계정. 잘못 고른 선생님만 풀어 줘요 */
const kidList = () => { const K = vals(locks).filter(([, v]) => v === true).map(([u]) => [u, kidN[u]]).sort((a, b) => String(a[1]?.n || '').localeCompare(b[1]?.n || '', 'ko'));
  return `<details id="dk" ${openKids ? 'open' : ''}><summary>학생으로 가입한 계정 ${K.length}명</summary><p class="s" style="margin-bottom:8px">학생은 교사 수첩을 신청하거나 볼 수 없어요. 선생님이 잘못 고른 경우에만 풀어 주세요.</p>${K.map(([u, p]) => `<div class="ap" style="cursor:auto">${im(faces[u] >= 0 ? faces[u] : 13)}<div><b>${esc(p?.n || '이름 없음')}</b><span class="s">${esc(p?.dept || '')} 학생</span></div><button data-g="unkid:${esc(u)}">${armed === 'k' + u ? '정말 풀기' : '선생님으로 풀기'}</button></div>`).join('') || '<p class="s">아직 없어요.</p>'}</details>`; };
function kidNames() { const L = Object.keys(locks).filter(u => locks[u] === true && !(u in kidN)); L.forEach(u => { kidN[u] = null; }); if (!L.length) return;
  Promise.all(L.map(u => D.get(D.ref(db, 'profile/' + u)).then(s => { const v = s.val() || {}; kidN[u] = { n: String(v.n || ''), dept: String(v.dept || '') }; faces[u] = CHARS.indexOf(v.c); }, () => {}))).then(admin); }
async function unkid(u) {
  if (armed !== 'k' + u) { armed = 'k' + u; admin(); say('한 번 더 누르면 이 계정이 교사 수첩을 신청할 수 있어요'); setTimeout(() => { if (armed === 'k' + u) { armed = ''; admin(); } }, 6000); return; }
  armed = ''; try { await D.set(at('stu/' + u), false); say('풀었어요. 이제 교사 수첩을 신청할 수 있어요'); } catch (e) { fail(e); }
}
/* 거절한 신청. 잘못 거절했으면 풀어 줘요 */
const noList = open => { const L = vals(nos).sort((x, y) => y[1].t - x[1].t); return L.length ? `<details id="dn" ${open ? 'open' : ''}><summary>거절한 신청 ${L.length}명</summary><p class="s" style="margin-bottom:8px">이 계정으로는 다시 신청할 수 없어요. 잘못 거절했다면 풀어 주세요.</p>${L.map(([u, a]) => `<div class="ap" style="cursor:auto">${im(faces[u] >= 0 ? faces[u] : 13)}<div><b>${esc(a.n)}</b>${mails[u] ? `<span class="s ml">${mailText(u)}</span>` : ''}</div><button data-g="unno:${esc(u)}">거절 풀기</button></div>`).join('')}</details>` : ''; };
async function unno(u) { const n = nos[u]?.n; try { await D.set(at('no/' + u), null); say(n + ' 님의 거절을 풀었어요. 다시 신청할 수 있어요'); } catch (e) { fail(e); } }
/* 같은 분이 두 번 신청했을 때 신청을 거절해요. 이미 승인된 계정과 기록은 그대로예요 */
async function reject(u) {
  const k = 'x:' + u, a = ask[u]; if (!a) return; if (armed !== k) { armed = k; admin(); say('한 번 더 누르면 이 신청을 거절해요. 승인된 계정은 그대로예요'); setTimeout(() => { if (armed === k) { armed = ''; admin(); } }, 6000); return; }
  armed = ''; if (!heard.no) { admin(); return say('새 권한 규칙을 게시한 뒤에 거절할 수 있어요'); }
  try { await D.update(at(''), { ['no/' + u]: { n: a.n, t: D.serverTimestamp() }, ['apply/' + u]: null }); say(a.n + ' 님의 신청을 거절했어요'); } catch (e) { fail(e); }
}
async function revoke(u) {
  if (armed !== u) { armed = u; admin(); say('한 번 더 누르면 권한과 그 선생님이 적은 기록이 지워져요'); setTimeout(() => { if (armed === u) { armed = ''; admin(); } }, 6000); return; }
  armed = ''; const a = people[u], up = { ['mem/' + u]: null, ['priv/' + u]: null }; if (a.r === 'c') up['admins/' + u] = null; if (a.r === 't') { up[`dept/${a.d}/${u}`] = null; up[`cls/${a.d}/${u}`] = null; }
  try { await D.update(at(''), up); say(a.n + ' 선생님의 권한을 거뒀어요'); if (a.r === 't') D.update(at(''), { ['mood/' + u]: null, [`ask/${a.d}/${u}`]: null }).catch(() => {}); D.update(at(''), { ['face/' + u]: null, ...(a.r === 't' ? { [`pic/${a.d}/${u}`]: null } : {}) }).catch(() => {}); } catch (e) { fail(e); }
}
const copy = (t, ok) => navigator.clipboard.writeText(t).then(() => say(ok), () => say('이 브라우저에서는 복사할 수 없어요'));

/* ---------- 누르기 ---------- */
const ACT = {
  google: () => sign('google'), kakao: () => sign('kakao'), out: () => { form = null; failed = ''; stop(); Au.signOut(auth); }, edit: () => { if (applied.x) sure = nameKey(applied.n); applyForm(applied); }, form: () => applyForm(), notme: () => { sure = nameKey(form.n); applyForm(); $('af').requestSubmit(); }, reject, unno,
  again: () => location.reload(), kidbook: () => { location.href = 'kid.html'; }, demo: () => demo(), dzx: () => dz.close(), still: () => flip($('gsc')), tab: pickTab, outside: openOutside, approve, revoke, unkid, town: () => { const f = window.frameElement; f?.leave ? f.leave() : location.href = '/'; },
  names: async () => { const v = $('names').value.trim(); try { openList = true; $('names').blur(); await D.set(at('roster'), v || null); say('명단을 저장했어요'); } catch (e) { fail(e); } },
  link: i => copy(`${location.origin}/notebook/?d=${i}`, DS[i - 1] + ' 초대 링크를 복사했어요'),
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-g],[data-f],[data-z]'); if (!b) return;
  if (b.dataset.z) return pickDesign(b.dataset.z);
  if (b.dataset.g) { const [a, v] = b.dataset.g.split(':'); ACT[a](v); }
  if (b.dataset.f) { const [k, v] = b.dataset.f.split(':'); keep(); form[k] = v; applyForm(); document.querySelector(`[data-f="${b.dataset.f}"]`)?.focus({ preventScroll: true }); }
});
document.addEventListener('change', e => {
  if (e.target.dataset.u) { const u = e.target.dataset.u; e.target.checked ? off.delete(u) : off.add(u); admin(); document.querySelector(`[data-u="${u}"]`)?.focus(); }
  if (e.target.id === 'kk') D.set(at('cfg/kakao'), e.target.checked).then(() => say(e.target.checked ? '카카오 로그인 버튼을 켰어요' : '카카오 로그인 버튼을 껐어요'), fail);
});
$('admin').addEventListener('toggle', e => { if (e.target.id === 'dl') openList = e.target.open; }, true);
$('out').onclick = ACT.out;
if (window.top !== window && !window.frameElement?.leave) document.head.insertAdjacentHTML('beforeend', '<style>#out,[data-g=out]{display:none!important}</style>');   // 타운 안에서 열었을 때: 로그아웃은 게임에서 해요

/* ---------- 시작 ---------- */
(async () => {
  try {
    const [A, U, B] = await Promise.all([import(FB('app')), import(FB('auth')), import(FB('database'))]); Au = U; D = B;
    const app = A.initializeApp(CFG); auth = Au.getAuth(app); db = D.getDatabase(app); auth.languageCode = 'ko';
    if (LOCAL) { Au.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true }); D.connectDatabaseEmulator(db, '127.0.0.1', 9000); window.testLogin = (sub, name) => { window.testCred = Au.GoogleAuthProvider.credential(JSON.stringify({ sub, email: sub + '@example.com', email_verified: true, name })); return sign('google'); }; window.guest = () => Au.signInAnonymously(auth); window.uidNow = () => auth.currentUser?.uid; }
    D.onValue(D.ref(db, '.info/serverTimeOffset'), s => { skew = (LOCAL ? window.testSkew : s.val()) || 0; });
    let was = false; D.onValue(D.ref(db, '.info/connected'), s => { const on = online = !!s.val(); if (on) was = true; $('off').hidden = on || !was; });
    D.onValue(at('cfg'), s => { cfg = s.val() || {};
      const dn = cfg.dn || {}, now = DS0.map((n, i) => dn['d' + i] ?? n); for (let i = DS0.length; i < 10; i++) if (dn['d' + i]) now[i] = dn['d' + i];
      const old = DS.join('|'); DS.splice(0, DS.length, ...Array.from(now, n => n || ''));
      if (old !== DS.join('|') && user) { if (form && $('af')) { keep(); applyForm(); } else if (isTop && tool) { draw(); if (tab === 'set') tool.refresh(); } else if (opened) route(); cal.refresh(); }
      if (!user && $('box').querySelector('[data-g=google]')) login(); if (isAdmin) admin(); }, () => {});
    Au.onAuthStateChanged(auth, take); music({ D, db });
  } catch (e) { console.warn(e); gate('<h1>수첩을 열지 못했어요</h1><p class="lead">인터넷 연결을 확인하고 새로고침해 주세요.</p>'); }
})();
