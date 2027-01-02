/* v480: 구글 로그인. 게임과 교사 수첩(/notebook/)이 함께 써요.
   - 손님(익명)으로 쓰던 캐릭터는 같은 uid 에 구글 계정을 이어 붙여 그대로 남겨요.
   - 이미 다른 기기에서 쓰던 구글 계정이면 그 계정으로 바꾸고, 이 기기에 저장된 게임 기록도 계정별로 갈아 끼워요. */
const UA = navigator.userAgent;
export const TALK = /KAKAOTALK/i.test(UA), INAPP = TALK || /Instagram|FBAN|FBAV|NAVER\(inapp|Line\//i.test(UA);
export const openOutside = () => { location.href = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(location.href); };
export const isGoogle = u => !!u && !u.isAnonymous;
export const WHY = {
  'auth/popup-closed-by-user': '로그인 창이 닫혔어요. 다시 눌러 주세요.', 'auth/cancelled-popup-request': '로그인 창이 이미 열려 있어요.',
  'auth/popup-blocked': '로그인 창이 막혔어요. 팝업을 허용한 뒤 다시 눌러 주세요.', 'auth/operation-not-allowed': '아직 이 로그인 방법이 켜져 있지 않아요.',
  'auth/unauthorized-domain': '이 주소에서는 로그인할 수 없어요.', 'auth/network-request-failed': '인터넷 연결을 확인해 주세요.' };
export const why = e => WHY[e?.code] || '로그인하지 못했어요. 잠시 뒤 다시 눌러 주세요.';

/* 로그인. 돌려주는 값: 'linked' 쓰던 캐릭터에 이어 붙임 · 'switched' 이미 있던 계정으로 바꿈 · 'cancel' 바꾸지 않음
   ask: 이미 있던 계정으로 바꾸기 전에 물어보는 함수 (없으면 바로 바꿈) */
export async function signIn(Au, auth, kind = 'google', ask) {
  const P = kind === 'kakao' ? Au.OAuthProvider : Au.GoogleAuthProvider, p = kind === 'kakao' ? new P('oidc.kakao') : new P();
  if (kind === 'google') p.setCustomParameters({ prompt: 'select_account' });
  const u = auth.currentUser, test = window.testCred;   // testCred: 에뮬레이터 시험용 (localhost 에서만 써요)
  if (!u || !u.isAnonymous) { test ? await Au.signInWithCredential(auth, test) : await Au.signInWithPopup(auth, p); return 'switched'; }
  try { test ? await Au.linkWithCredential(u, test) : await Au.linkWithPopup(u, p); return 'linked'; }
  catch (e) {
    if (e.code !== 'auth/credential-already-in-use' && e.code !== 'auth/email-already-in-use') throw e;
    const cred = test || P.credentialFromError(e); if (!cred) throw e;
    if (ask && !(await ask())) return 'cancel';
    await Au.signInWithCredential(auth, cred); return 'switched';
  }
}

/* 이 기기에 저장된 게임 기록의 주인이 바뀌었으면 계정별로 갈아 끼워요. true 면 새로고침이 필요해요 */
const OWNER = 'mrOwner', BOX = 'mrSave:';
const DEVICE = new Set(['moriahSound', 'moriah.graphics415', 'moriahAssist380', 'moriahDrvView373', 'moriahDrvVoice', 'moriahXtMute', 'moriahCdFold', 'moriahWx', 'moriahWxFx', 'moriahTitleHeard', 'moriahTitleAlbums', 'moriahTuneAt']);   // 계정이 아니라 기기 설정
export function swapLocal(uid, L = localStorage) {
  const was = L.getItem(OWNER); if (was === uid) return false;
  if (!was) { L.setItem(OWNER, uid); return false; }     // 이 기능이 생기기 전부터 쓰던 기록은 지금 접속의 것
  const keys = Object.keys(L).filter(k => k.startsWith('moriah') && !DEVICE.has(k)), old = Object.fromEntries(keys.map(k => [k, L.getItem(k)]));
  let next = {}; try { next = JSON.parse(L.getItem(BOX + uid) || '{}'); } catch (_) {}
  keys.forEach(k => L.removeItem(k));
  try { L.setItem(BOX + was, JSON.stringify(old)); L.removeItem(BOX + uid); for (const [k, v] of Object.entries(next)) L.setItem(k, v); L.setItem(OWNER, uid); }
  catch (e) { keys.forEach(k => L.setItem(k, old[k])); throw e; }
  return true;
}
const reload = () => { location.reload(); return new Promise(() => {}); };

/* 게임을 켤 때: 로그인돼 있으면 그대로, 아니면 손님으로 접속 */
export async function boot(Au, auth, D, db) {
  await auth.authStateReady();
  const u = auth.currentUser || (await Au.signInAnonymously(auth)).user;
  try {
    if (swapLocal(u.uid)) return reload();
    if (isGoogle(u) && !localStorage.getItem('moriahProfile')) {     // 새 기기: 닉네임과 캐릭터를 계정에서 가져오기
      const v = (await D.get(D.ref(db, 'profile/' + u.uid))).val();
      if (v?.n && v?.c) { localStorage.setItem('moriahProfile', JSON.stringify({ nick: v.n, char: v.c })); return reload(); }
    }
  } catch (e) { console.warn('[Moriah] login480', e); }
  return u;
}

/* 시작 메뉴의 로그인 칸 */
const G = '<svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#EA4335" d="M24 9.500c3.500 0 6.700 1.200 9.200 3.600l6.900-6.900C35.900 2.400 30.500 0 24 0 14.600 0 6.500 5.400 2.600 13.200l8 6.200C12.400 13.700 17.700 9.500 24 9.500z"/><path fill="#4285F4" d="M47 24.600c0-1.600-.200-3.100-.400-4.600H24v9h12.900c-.600 3-2.200 5.500-4.800 7.200l7.700 6C44.400 38 47 31.800 47 24.600z"/><path fill="#FBBC05" d="M10.500 28.600a14.500 14.500 0 0 1 0-9.200l-8-6.200a24 24 0 0 0 0 21.600z"/><path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.700-6c-2.200 1.500-4.900 2.300-8.200 2.300-6.300 0-11.600-4.200-13.500-9.900l-8 6.200C6.500 42.600 14.600 48 24 48z"/></svg>';
export function loginMenu({ net, must = false, book }) {
  const box = document.getElementById('tLogin'), enter = document.getElementById('tEnter'); if (!box) return;
  const st = document.createElement('style'); st.textContent = '#tLogin{display:flex;flex-direction:column;gap:8px}#tLogin:empty{display:none}#tMenu #tLogin .g{display:flex;align-items:center;justify-content:center;gap:10px;background:#fff;color:#1f1f1f;border:0;letter-spacing:0}#tLogin p{margin:0;text-align:center;font-size:13px;line-height:1.5;color:#f6ead2}#tLogin .er{color:#ffc2b3}#tLogin .on{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:14px;color:#f6ead2}#tMenu #tLogin .on button{height:44px;padding:0 14px;font-size:13px}#tLogin .two{display:flex;gap:8px}#tLogin .two button{flex:1;font-size:14px}'; document.head.append(st);
  let msg = '', mode = '', teacher = '', busy = false, answer;
  const user = () => net.auth?.currentUser;
  const draw = () => {
    const u = user(), on = isGoogle(u); enter.hidden = must && !on && net.ok !== 'fail'; if (net.ok !== true) { box.innerHTML = ''; return; }
    if (mode === 'ask') box.innerHTML = '<p>이 구글 계정에는 이미 쓰던 캐릭터가 있어요. 그 캐릭터로 바꿀까요? 지금 이 기기의 손님 캐릭터는 옮겨지지 않아요.</p><div class="two"><button data-l="yes">그 캐릭터로 바꾸기</button><button data-l="no">그대로 두기</button></div>';
    else if (mode === 'out') box.innerHTML = '<p>로그아웃하면 손님으로 새로 시작해요. 다시 로그인하면 지금 캐릭터로 돌아와요.</p><div class="two"><button data-l="bye">로그아웃하기</button><button data-l="stay">그대로 있기</button></div>';
    else if (on) box.innerHTML = `<div class="on"><span>구글 계정으로 로그인했어요</span><button data-l="out">로그아웃</button></div>${teacher ? `<button data-l="book">교사 수첩 ${teacher === 'new' ? '신청하기' : '열기'}</button>` : ''}${msg ? `<p role="status">${msg}</p>` : ''}`;
    else if (INAPP) box.innerHTML = `<p>이 앱 안에서는 구글 로그인이 막혀 있어요.${TALK ? '' : ' 크롬이나 사파리에서 열어 주세요.'}</p>${TALK ? '<button data-l="outside">크롬이나 사파리로 열기</button>' : ''}`;
    else box.innerHTML = `<button class="g" data-l="in">${G}Google 계정으로 로그인</button><p class="${msg ? 'er' : ''}" ${msg ? 'role="alert"' : ''}>${msg || (must ? '로그인하면 입장할 수 있어요.' : '로그인하면 다른 기기에서도 이어서 할 수 있어요.')}</p>`;
  };
  const act = {
    async in() {
      if (busy) return; busy = true; msg = '';
      try {
        let has = false; try { has = !!localStorage.getItem('moriahProfile'); } catch (_) {}
        const r = await signIn(net.Au, net.auth, 'google', has ? () => new Promise(f => { answer = f; mode = 'ask'; draw(); }) : null); mode = '';
        if (r === 'switched') { location.reload(); return; }
        if (r === 'linked') { msg = '쓰던 캐릭터와 기록을 계정에 이어 붙였어요.'; look(); }
      } catch (e) { console.warn('[Moriah] login480', e.code || e); mode = ''; msg = why(e); }
      busy = false; draw();
    },
    yes() { answer?.(true); }, no() { answer?.(false); }, out() { mode = 'out'; draw(); }, stay() { mode = ''; draw(); },
    async bye() { await net.Au.signOut(net.auth); location.reload(); }, outside: openOutside, book() { if (!book?.()) location.href = '/notebook/'; } };
  // 승인된 분께는 '열기', 내 정보에 교회학교나 교육위원회 직분을 적은 분께는 '신청하기'를 보여 줘요
  const look = async () => { const u = user(); if (!isGoogle(u)) return; const get = p => net.D.get(net.D.ref(net.db, p + '/' + u.uid)).then(s => s.val(), () => null), [m, p, k] = await Promise.all([get('tn/mem'), get('profile'), get('tn/stu')]);
    teacher = m ? 'open' : k === true ? '' : ['담당교역자', '부장', '간사', '교사', '교육위원장', '교육위원', '목사', '강도사', '전도사'].includes(p?.role) ? 'new' : ''; draw(); };
  box.addEventListener('click', e => { const b = e.target.closest('[data-l]'); if (b) act[b.dataset.l](); });
  if (must) enter.hidden = true;
  // v492: 로그인과 교사 수첩 확인이 모두 끝나면 done. 시작 메뉴는 그때 완성된 모습으로 한 번에 나와요 (app.js 의 showMenu)
  const m = { done: false };
  m.ready = net.ready.then(() => { draw(); if (net.ok === true) return look(); }).catch(e => console.warn('[Moriah] login480', e)).then(() => { m.done = true; });
  return m;
}

/* 비밀번호 칸의 눈 버튼. 처음에는 가려 두고, 누를 때만 보여 줘요. 보내면 다시 가려요. */
export function eye(inp) {
  if (!inp || inp.parentNode.classList.contains('eye486')) return;
  const w = document.createElement('span'), b = document.createElement('button'), size = Math.max(32, Math.min(44, inp.offsetHeight || 32));
  w.className = 'eye486'; w.style.cssText = `position:relative;display:flex;min-width:0;flex:${getComputedStyle(inp).flex}`;
  inp.before(w); w.append(inp, b); inp.style.flex = '1 1 auto'; inp.style.width = '100%'; inp.style.paddingRight = size + 4 + 'px';
  b.type = 'button'; b.style.cssText = `position:absolute;right:2px;top:50%;transform:translateY(-50%);width:${size}px;height:${size}px;min-height:0;padding:0;margin:0;border:0;background:none;color:inherit;display:grid;place-items:center;cursor:pointer`;
  const set = on => { inp.type = on ? 'text' : 'password'; b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? '비밀번호 가리기' : '비밀번호 보기'); b.title = on ? '비밀번호 가리기' : '비밀번호 보기';
    b.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="margin:0"><path d="M2 12q4-7 10-7t10 7q-4 7-10 7T2 12z"/><circle cx="12" cy="12" r="3"/>${on ? '<path d="M4 4l16 16"/>' : ''}</svg>`; };
  b.onclick = () => { set(inp.type === 'password'); inp.focus(); }; inp.form?.addEventListener('submit', () => set(false)); inp.spellcheck = false; inp.autocapitalize = 'off'; set(false);
}
