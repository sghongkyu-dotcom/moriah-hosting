/* v485: 타운 안에서 교사 수첩 열기. 화면 오른쪽 단추(v490), ☰ 메뉴, 가방에 '교사 수첩'을 보여 주고, 게임 위에 겹쳐서 열어요.
   누가 무엇을 볼 수 있는지는 수첩과 데이터베이스 규칙이 정해요. 여기서는 버튼만 골라 보여 줘요. */
import { initGift } from './gift503.js?v=503';   // v503: 학생에게 주는 새해 선물 상자
const ROLES = ['담당교역자', '부장', '간사', '교사', '교육위원장', '교육위원', '목사', '강도사', '전도사'];
/* 유년부~고등부 학생에게는 교사 수첩 대신 ‘모리아수첩’(notebook/kid.html)을 보여 줘요 */
const KIDS = ['유년부', '초등부', '중등부', '고등부'];
const $ = id => document.getElementById(id);

export function initBook({ net, app, ME, ask, busy, tune, rest }) {
  const st = document.createElement('style');
  st.textContent = '#mMenu #mBook{grid-column:1/-1;background:rgba(255,214,120,.2)}#mBook[hidden],#bagBook[hidden]{display:none}'
    + '#bagBook{display:flex;align-items:center;gap:12px;width:calc(100% - 32px);margin:10px 16px 4px;padding:12px 14px;border:1px solid #e3d3a8;border-radius:14px;background:#fff6dd;color:#3a3222;font:inherit;text-align:left;cursor:pointer}#bagBook span{font-size:26px}#bagBook b{display:block;font-size:15px}#bagBook i{font-style:normal;font-size:12.5px;color:#6d6246}'
    + '#bookP{position:fixed;inset:0;z-index:90;display:none;flex-direction:column;background:#e6f5fd}#bookP.show{display:flex}#bookP iframe{flex:1;width:100%;border:0}#bookP .bkT{display:flex;justify-content:flex-end;padding:calc(8px + env(safe-area-inset-top)) 12px 8px;background:#bfe3f7}#bookP.full .bkT{display:none}#bookP button{min-height:44px;padding:0 18px;border:0;border-radius:12px;background:#24364b;color:#fff;font:700 15px "Noto Sans KR",sans-serif;cursor:pointer}';
  st.textContent += '#bookBtn{position:absolute;right:16px;top:50%;transform:translateY(-50%);min-width:64px;padding:13px 10px;display:flex;flex-direction:column;align-items:center;gap:6px;font-size:12px;font-weight:700;white-space:nowrap}#bookBtn svg{width:26px;height:26px}#bookBtn[hidden],body.riding #bookBtn,body.jbIn #bookBtn{display:none}'
    + 'body.touch #bookBtn{right:10px;top:176px;transform:none;min-width:56px;min-height:52px;padding:7px 6px;gap:3px;font-size:11px}body.touch #bookBtn svg{width:22px;height:22px}@media (max-height:430px){body.touch #bookBtn{top:58px;right:128px}}';
  document.head.append(st);
  const menu = document.createElement('button'); menu.id = 'mBook'; menu.hidden = true; $('mMenu').prepend(menu);
  const bag = document.createElement('button'); bag.id = 'bagBook'; bag.type = 'button'; bag.hidden = true; $('pS_bag').prepend(bag);
  const side = document.createElement('button'); side.id = 'bookBtn'; side.className = 'panel'; side.type = 'button'; side.hidden = true;
  side.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M7 3h11.5v18H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M9 3v18M12 8h3.5M12 11.5h3.5M3.5 8H6M3.5 12H6M3.5 16H6" stroke-linecap="round"/></svg><span>교사수첩</span>'; $('hud').append(side);
  const box = document.createElement('div'); box.id = 'bookP'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', '교사 수첩'); box.innerHTML = '<div class="bkT"><button type="button">타운으로 돌아가기</button></div>'; document.body.append(box);

  const isGoogle = () => { const u = net.auth?.currentUser; return !!u && !u.isAnonymous; };
  let state = '';
  const gift = initGift({ app, name: () => String(net.name || '').slice(0, 12), uid: () => net.auth?.currentUser?.uid, open });
  const draw = () => {
    const [t, d] = { kid: ['모리아수첩', '말씀과 큐티, 할 일을 적어요'], open: ['교사 수첩', '출결, 심방, 기도를 적고 볼 수 있어요'], wait: ['교사 수첩', '교육위원회의 승인을 기다리고 있어요'], new: ['교사 수첩 신청하기', '신청하고 승인받으면 내 수첩이 열려요'] }[state] || [];
    menu.hidden = bag.hidden = side.hidden = !t; if (!t) return;
    menu.textContent = '📒 ' + t + (state === 'wait' ? ' (승인 대기)' : ''); side.title = d; side.lastChild.textContent = state === 'kid' ? '모리아수첩' : '교사수첩'; box.setAttribute('aria-label', t); bag.innerHTML = `<span>📒</span><div><b>${t}</b><i>${d}</i></div>`;
  };
  async function refresh() {
    const mine = ROLES.includes(ME.d.role) ? 'new' : ''; let m = null, a = null, k = null, sm = null, sa = null;
    if (net.ok === true && isGoogle()) { const get = p => net.D.get(net.D.ref(net.db, `tn/${p}/${net.auth.currentUser.uid}`)).then(s => s.val(), () => null); [m, a, k, sm, sa] = await Promise.all([get('mem'), get('apply'), get('stu'), get('sm'), get('sa')]); }
    state = m ? 'open' : k === true || ME.d.role === '학생' ? KIDS.includes(String(ME.d.dept || '').replace(/^교회학교 /, '')) ? 'kid' : '' : a ? 'wait' : mine; draw(); gift.set(state !== 'kid' ? '' : sm ? 'ready' : sa ? '' : 'new');
  }
  async function open() {
    if (!state) return;   // 유년부~고등부가 아닌 학생에게는 열리지 않아요
    const kid = state === 'kid', nm = kid ? '모리아수첩' : '교사 수첩';
    $('mMenu').classList.remove('open'); if (ME.open) ME.close();
    if (!isGoogle()) { app.menuOpen = false; if (await ask(nm + '은 구글 로그인이 필요해요.\n시작 화면으로 가서 로그인할까요?', { ok: '시작 화면으로', no: '나중에' })) location.reload(); return; }
    const f = document.createElement('iframe'); f.src = kid ? '/notebook/kid.html' : '/notebook/'; f.title = nm; if (busy?.()) f.dataset.cd = '1';   /* v493: 타운에서 CD나 예배 소리가 나는 중이면 수첩 노래는 쉬어요 */ box.append(f); box.classList.add('show'); app.menuOpen = true; box.querySelector('button').focus();
  }
  function close() { box.querySelector('iframe')?.remove(); box.classList.remove('show'); app.menuOpen = false; refresh(); }

  /* v495: 메인화면에서 열기. 페이지를 옮기지 않고 위에 겹쳐서, 듣던 노래(tune)가 끊기지 않게 해요. 그동안 타운은 쉬어요(rest).
     휴대폰의 뒤로 가기로 메인화면에 돌아오고, 새로고침하면 수첩이 그대로 열려요 (index.html 의 history.state.nb) */
  let full = null;
  function over() {
    if (full) return true; if (app.state !== 'lobby' || !tune.on) return false;   // 노래를 껐으면 예전처럼 수첩만 가볍게 열어요
    const f = full = document.createElement('iframe'); f.uid0 = net.auth?.currentUser?.uid; f.tune = tune; f.leave = () => history.back(); f.src = '/notebook/'; f.title = '교사 수첩'; f.allow = 'autoplay';
    if (!history.state?.nb) history.pushState({ nb: 1 }, ''); box.append(f); box.classList.add('show', 'full'); $('tMenu').inert = true; rest(true); f.focus(); return true;
  }
  addEventListener('popstate', e => {
    if (!full) { if (e.state?.nb) over() || location.assign('/notebook/'); return; }
    if (e.state?.nb) return; const f = full; full = null; tune.back(); f.remove(); box.classList.remove('show', 'full'); $('tMenu').inert = false;
    if (net.auth?.currentUser?.uid !== f.uid0) return location.reload();   // 수첩에서 계정을 바꿨으면 새 계정으로 다시
    rest(false);
  });

  addEventListener('message', e => { if (e.data === 'kid-close' && e.origin === location.origin && e.source === box.querySelector('iframe')?.contentWindow) close(); });
  menu.onclick = bag.onclick = side.onclick = open; box.querySelector('button').onclick = close;
  addEventListener('keydown', e => { if (e.code === 'Escape' && !full && box.classList.contains('show')) { e.stopImmediatePropagation(); close(); } }, true);
  $('mMenuBtn').addEventListener('click', refresh);
  const show = ME.show; ME.show = function (...a) { refresh(); return show.apply(this, a); };
  const save = ME.save; ME.save = function (...a) { const r = save.apply(this, a); refresh(); return r; };
  net.ready.then(refresh); return { open, close, refresh, over };
}
