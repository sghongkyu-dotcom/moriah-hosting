/* v503: 새해 선물 상자. 유년부~고등부 학생이 타운에 들어오면 모리아수첩을 선물로 건네요.
   - 선물(new): 아직 신청하지 않은 학생에게 2027년 1월 동안, 하루에 한 번, 세 번까지만 보여 줘요.
   - 도착(ready): 선생님이 승인했는데 아직 수첩을 펼치지 않은 학생에게 보여 줘요. 수첩을 펼치면 kid.js 가 '다 봤음'으로 적어요.
   선물을 열어도 바로 쓸 수 있는 것은 아니에요. 신청과 선생님의 승인은 그대로예요. 본 기록은 그 기기에만 남아요 (localStorage mrGift:<계정>). */
const UNTIL = Date.parse('2027-02-01T00:00:00+09:00'), TIMES = 3, DAY = 864e5;
const key = uid => 'mrGift:' + uid, read = uid => { try { return JSON.parse(localStorage.getItem(key(uid))) || {}; } catch (_) { return {}; } };
const write = (uid, v) => { try { localStorage.setItem(key(uid), JSON.stringify({ ...read(uid), ...v })); } catch (_) {} };
const dayOf = t => Math.floor((t + 9 * 36e5) / DAY);   // 한국 날짜

export function initGift({ app, name, uid, open }) {
  const st = document.createElement('style');
  st.textContent = `#gift5{box-sizing:border-box;margin:auto;width:min(400px,calc(100vw - 24px));max-width:none;max-height:calc(100dvh - 24px);overflow:hidden auto;padding:22px 22px 14px;border:0;border-radius:26px;background:radial-gradient(circle at 50% 34%,#fffdf6 0,#fdf1d3 62%,#f8e3b4 100%);color:#3a2f1c;color-scheme:light;font:400 15.5px/1.6 "Noto Sans KR",system-ui,sans-serif;text-align:center;word-break:keep-all;box-shadow:0 24px 70px rgba(0,0,0,.5)}
#gift5:focus{outline:none}#gift5::backdrop{background:rgba(5,8,10,.62)}#gift5[open]{animation:g5in .35s ease-out}@keyframes g5in{from{transform:translateY(30px);opacity:0}}
#gift5 .g5-ey{margin:0;color:#8a5a14;font-weight:700;font-size:14px}#gift5 h2{margin:2px 0 4px;font:800 23px/1.35 "Noto Sans KR",system-ui,sans-serif;letter-spacing:-.02em;color:inherit}#gift5 p{margin:0;text-wrap:balance;color:#5f5136}#gift5 .g5-nt{margin-top:8px;font-size:14px}
#gift5 .g5-st{position:relative;height:min(290px,42dvh);margin:10px 0 12px}#gift5 .g5-st img{position:absolute;left:50%;top:50%;max-width:none;pointer-events:none;user-select:none}
#gift5 .g5-bx{height:64%;transform:translate(-50%,-44%);animation:g5rock 2.6s ease-in-out infinite;transform-origin:50% 90%}@keyframes g5rock{0%,62%,100%{transform:translate(-50%,-44%)}68%,80%{transform:translate(-50%,-47%) rotate(-5deg)}74%,86%{transform:translate(-50%,-47%) rotate(5deg)}}
#gift5 .g5-cv{height:100%;transform:translate(-50%,-50%);opacity:0;filter:drop-shadow(0 12px 14px rgba(70,40,10,.28))}#gift5 .g5-sp{width:34px;opacity:0;transform:translate(-50%,-50%)}
#gift5.on .g5-bx{animation:g5drop .6s ease-in forwards}@keyframes g5drop{30%{transform:translate(-50%,-50%) scale(1.1)}100%{transform:translate(-50%,10%) scale(.55);opacity:0}}
#gift5.on .g5-cv{animation:g5rise .8s .35s cubic-bezier(.2,1.3,.4,1) forwards}@keyframes g5rise{from{transform:translate(-50%,-10%) scale(.35) rotate(-10deg);opacity:0}40%{opacity:1}to{transform:translate(-50%,-50%);opacity:1}}
#gift5.on .g5-sp{animation:g5fly .9s .4s ease-out forwards}@keyframes g5fly{30%{opacity:1}to{transform:translate(calc(-50% + var(--x)),calc(-50% + var(--y))) rotate(var(--r));opacity:1}}
#gift5 button{display:block;width:100%;min-height:50px;margin:14px 0 0;padding:8px;border:0;border-radius:14px;background:#275342;color:#fff;font:800 16px/1.3 "Noto Sans KR",system-ui,sans-serif;cursor:pointer;touch-action:manipulation}#gift5 button.txt{min-height:44px;margin-top:2px;background:none;color:#5f5136;font-weight:500;font-size:14px;text-decoration:underline;text-underline-offset:3px}#gift5 button:focus-visible{outline:3px solid #c9781b;outline-offset:2px}
@media(max-height:480px){#gift5{width:min(620px,calc(100vw - 24px));display:none;grid-template-columns:42% 1fr;column-gap:18px;align-items:center;padding:14px 20px}#gift5[open]{display:grid}#gift5 .g5-st{height:min(270px,74dvh);margin:0}#gift5 .g5-sp{display:none}}
@media(prefers-reduced-motion:reduce){#gift5[open],#gift5 .g5-bx{animation:none}#gift5.on .g5-bx{animation:none;opacity:0}#gift5.on .g5-cv,#gift5.on .g5-sp{animation-duration:.01s;animation-delay:0s}}`;
  const d = document.createElement('dialog'); d.id = 'gift5'; d.setAttribute('aria-labelledby', 'g5t'); d.tabIndex = -1; document.head.append(st); document.body.append(d);
  const K = '/notebook/diary/stk/', SP = [['star', -150, -90, -18], ['heart', 148, -96, 14], ['daisy', -152, 60, 12], ['clover', 150, 48, -14]];
  let kind = '', who = '', timer = 0, since = 0, seen = false;

  const draw = on => {
    d.classList.toggle('on', on); const R = kind === 'ready';
    d.querySelector('.g5-tx').innerHTML = on
      ? `<p class="g5-ey">2027 새해 선물</p><h2 id="g5t">모리아수첩이에요</h2><p>말씀과 큐티, 일정과 할 일을 담는 나만의 다이어리예요.</p>${R ? '' : '<p class="g5-nt">이름과 반을 적어 신청하면 선생님이 확인하고 열어 주세요.</p>'}<button data-g5="go">${R ? '수첩 펼치기' : '내 수첩 신청하기'}</button><button class="txt" data-g5="no">나중에 할게요</button>`
      : `<p class="g5-ey"></p><h2 id="g5t">${R ? '내 수첩이 준비됐어요' : '새해 선물이 도착했어요'}</h2><p>${R ? '선생님이 확인해 주셨어요. 선물을 열어 보세요.' : '새해 복 많이 받아요! 상자를 열어 보세요.'}</p><button data-g5="open">선물 열기</button><button class="txt" data-g5="no">나중에 열게요</button>`;
    if (!on) d.querySelector('.g5-ey').textContent = name() ? name() + ' 친구에게' : '모리아 친구에게';   // 이름은 글자로만 넣어요
  };
  function show() {
    seen = true; const r = read(who); write(who, { t: Date.now(), ...(kind === 'new' ? { c: (r.c || 0) + 1 } : {}) });
    d.innerHTML = `<div class="g5-st"><img class="g5-bx" src="${K}gift.webp" alt="">${SP.map(([n, x, y, a]) => `<img class="g5-sp" src="${K}${n}.webp" alt="" style="--x:${x}px;--y:${y}px;--r:${a}deg">`).join('')}<img class="g5-cv" src="/assets/gift503.webp" alt=""></div><div class="g5-tx" aria-live="polite"></div>`;
    draw(false); document.exitPointerLock?.(); app.menuOpen = true; app.input?.keys?.clear?.(); d.showModal(); d.focus();
  }
  const shut = () => { d.close(); app.menuOpen = false; };
  d.onclick = e => { const a = e.target.closest('[data-g5]')?.dataset.g5; if (a === 'open') { draw(true); d.querySelector('[data-g5=go]').focus({ preventScroll: true }); } else if (a === 'no') shut(); else if (a === 'go') { shut(); open(); } };
  d.addEventListener('cancel', e => { e.preventDefault(); shut(); });   // Esc, 휴대폰의 뒤로 가기
  d.addEventListener('keydown', e => e.stopPropagation());   // 게임의 단축키가 함께 눌리지 않게 해요

  const due = () => { const r = read(who), now = Date.now(); if (r.t && dayOf(r.t) === dayOf(now) && r.k === kind) return false; return kind === 'ready' ? !r.done : now < UNTIL && (r.c || 0) < TIMES; };
  /* 들어오는 연출과 출석 도장, 소식 창이 끝나고 다른 창이 없을 때 */
  const step = () => {
    if (!kind || !due()) { clearInterval(timer); timer = 0; return; }
    if (app.state !== 'play' || app.menuOpen || app.jobMod || document.body.classList.contains('riding') || document.querySelector('dialog[open],#att.show,#askD.show')) { since = 0; return; }
    since ||= Date.now(); if (Date.now() - since < (seen ? 1500 : 7000)) return;
    clearInterval(timer); timer = 0; write(who, { k: kind }); show();
  };
  return { set(k) { const u = uid() || ''; if (k === kind && u === who) return; kind = u ? k : ''; who = u; since = 0; if (kind && !timer) timer = setInterval(step, 500); } };
}
