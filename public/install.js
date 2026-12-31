/* v497: 홈 화면에 설치하기. 모리아타운(/)과 교사 수첩(/notebook/)이 함께 써요.
   - 휴대폰으로 들어오면(QR코드, 링크 모두) '홈 화면에 설치하시겠습니까?' 창이 저절로 떠요. 컴퓨터에서는 단추를 누를 때만 열려요.
   - 설치된 앱으로 열었거나, 타운 위에 겹쳐 연 수첩에서는 뜨지 않아요.
   - '나중에'를 누르면 3일 동안, '이미 설치했어요'를 누르거나 설치를 마치면 그 기기에서 다시 뜨지 않아요 (localStorage mrInstall:town, mrInstall:book).
   - 안드로이드 크롬은 화면을 한 번 누르고 30초쯤 지나야 설치 창을 내줘요(beforeinstallprompt). 그 전에는 순서를 그림으로 알려 주고, 준비되면 '바로 설치하기'가 나타나요.
   - 아이폰은 웹에서 설치 창을 띄울 수 없어서 순서만 알려 줘요. 카카오톡 안에서는 설치할 수 없어서 크롬이나 사파리로 옮겨 가요. */
(() => {
  if (window.top !== window) return;
  const $ = id => document.getElementById(id), UA = navigator.userAgent, book = location.pathname.startsWith('/notebook');
  const APP = book ? { key: 'book', name: '교사 수첩', icon: '/icons/notebook-192.png', why: '아이콘만 누르면 수첩이 바로 열려요.' }
    : { key: 'town', name: '모리아타운', icon: '/icons/moriah-night-192.png', why: '아이콘만 누르면 타운에 바로 들어와요.' };
  const ios = /iPad|iPhone|iPod/.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), android = /Android/.test(UA);
  const talk = /KAKAOTALK/i.test(UA), inapp = talk || /Instagram|FBAN|FBAV|NAVER\(inapp|Line\//i.test(UA);
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const KEY = 'mrInstall:' + APP.key, DAY = 864e5;
  const rest = until => { try { localStorage.setItem(KEY, until); } catch (_) {} };
  const resting = () => { try { return Date.now() < Number(localStorage.getItem(KEY)); } catch (_) { return false; } };
  const buttons = [$('tInstallBtn'), $('tMenuInstall')].filter(Boolean);
  let ready = null, view = '', auto = false;

  const st = document.createElement('style');
  st.textContent = `#insD{box-sizing:border-box;margin:auto;width:min(400px,calc(100vw - 24px));max-width:none;max-height:calc(100dvh - 24px);overflow:auto;padding:26px 22px 14px;border:0;border-radius:26px;background:#fbf8f1;color:#263d35;color-scheme:light;font:400 15px/1.6 "Noto Sans KR","IBM Plex Sans KR",system-ui,sans-serif;text-align:center;word-break:keep-all;box-shadow:0 24px 70px rgba(0,0,0,.5)}
#insD:focus{outline:none}#insD::backdrop{background:rgba(5,8,10,.62)}#insD[open]{animation:insIn .3s ease-out}@keyframes insIn{from{transform:translateY(30px);opacity:0}}
#insD>img{display:block;width:84px;height:84px;margin:0 auto;border-radius:20px;box-shadow:0 8px 22px rgba(0,40,20,.22)}
#insD h2{margin:14px 0 4px;font-weight:800;font-size:21px;line-height:1.4;font-family:inherit;letter-spacing:-.02em;color:inherit}#insD p{margin:0;color:#53685e}
#insD ol{list-style:none;margin:16px 0 0;padding:0;text-align:left;counter-reset:n}#insD li{display:flex;align-items:center;gap:11px;padding:10px 12px;margin-top:7px;border-radius:14px;background:#eef1ea;line-height:1.45;counter-increment:n}
#insD li:before{content:counter(n);flex:none;width:25px;height:25px;border-radius:50%;background:#265e46;color:#fff;font-weight:800;font-size:13px;line-height:25px;text-align:center}
#insD li svg{width:20px;height:20px;vertical-align:-4px;margin:0 2px;fill:none;stroke:#1f6fd6;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
#insD button{display:block;width:100%;min-height:50px;margin:16px 0 0;padding:8px;border:0;border-radius:14px;background:#265e46;color:#fff;font-weight:800;font-size:16px;line-height:1.3;font-family:inherit;cursor:pointer;touch-action:manipulation}
#insD button.sub{margin-top:8px;background:#e6eae3;color:#2f5a46}#insD button.txt{min-height:44px;margin-top:2px;background:none;color:#53685e;font-weight:500;font-size:14px;text-decoration:underline;text-underline-offset:3px}
#insD button:focus-visible{outline:3px solid #e8913a;outline-offset:2px}@media(max-width:600px) and (orientation:portrait){#insD{margin-bottom:calc(12px + env(safe-area-inset-bottom))}}@media(prefers-reduced-motion:reduce){#insD[open]{animation:none}}`;
  const d = document.createElement('dialog'); d.id = 'insD'; d.setAttribute('aria-labelledby', 'insT'); d.tabIndex = -1; d.autofocus = true;
  document.head.append(st); document.body.append(d);

  const share = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M8 6.500 12 2.500l4 4M7 10H5v11h14V10h-2"/></svg>';
  function steps() {
    if (inapp) return ['화면 구석의 메뉴를 눌러 주세요', '<span><b>다른 브라우저로 열기</b>를 눌러 주세요</span>', '새로 열린 화면에서 설치할 수 있어요'];
    if (ios) {
      const add = '<span>아래로 내려 <b>홈 화면에 추가</b>를 눌러 주세요</span>', end = '<span>오른쪽 위 <b>추가</b>를 누르면 끝나요</span>';
      if (/CriOS/.test(UA)) return [`<span>주소창 옆 공유 단추 ${share}를 눌러 주세요</span>`, add, end];
      if (/FxiOS|EdgiOS|NAVER|Whale/.test(UA)) return [`<span>메뉴에서 <b>공유</b> ${share}를 눌러 주세요</span>`, add, end];
      return +(/Version\/(\d+)/.exec(UA) || [])[1] >= 26 ? ['<span>주소창 옆 <b>···</b> 단추를 눌러 주세요</span>', `<span><b>공유</b> ${share}를 눌러 주세요</span>`, add, end]
        : [`<span>화면 아래 공유 단추 ${share}를 눌러 주세요</span>`, add, end];
    }
    if (/SamsungBrowser/.test(UA)) return ['<span>화면 아래 메뉴 <b>≡</b>를 눌러 주세요</span>', '<span><b>현재 페이지 추가</b>를 눌러 주세요</span>', '<span><b>홈 화면</b>을 고르면 끝나요</span>'];
    if (android) return ['<span>주소창 옆 메뉴 <b>⋮</b>를 눌러 주세요</span>', '<span><b>홈 화면에 추가</b>나 <b>앱 설치</b>를 눌러 주세요</span>', '<span><b>설치</b>를 누르면 끝나요</span>'];
    return ['<span>크롬이나 엣지 주소창의 <b>설치</b> 아이콘을 눌러 주세요</span>', '<span>안 보이면 브라우저 메뉴에서 <b>앱 설치</b>를 눌러 주세요</span>'];
  }
  function draw() {
    const how = view === 'how', no = auto ? '나중에' : '닫기';
    d.innerHTML = `<img src="${APP.icon}" alt=""><h2 id="insT">${how ? (inapp ? '크롬이나 사파리로 열어 주세요' : '이렇게 설치해요') : '홈 화면에 설치하시겠습니까?'}</h2>`
      + (how ? `<p>${ready ? '이제 바로 설치할 수 있어요.' : inapp ? '이 앱 안에서는 설치할 수 없어요.' : `${APP.name} 아이콘이 홈 화면에 생겨요.`}</p>${ready ? '<button data-i="go">바로 설치하기</button>' : `<ol>${steps().map(s => `<li>${s}</li>`).join('')}</ol>`}`
        : `<p>${APP.why}${talk ? '<br>크롬이나 사파리로 옮겨서 설치해요.' : ''}</p><button data-i="go">설치하기</button>`)
      + `<button class="sub" data-i="no">${no}</button>${auto && !inapp ? '<button class="txt" data-i="had">이미 설치했어요</button>' : ''}`;
  }
  function open(v, byself) {
    if (d.open) return; view = v; auto = byself; draw(); d.showModal();
  }
  // 저절로 뜬 창을 닫으면 3일 쉬어요. 단추로 연 창은 닫아도 기록하지 않아요
  function close(until = auto ? Date.now() + 3 * DAY : 0) { if (until) rest(until); if (d.open) d.close(); }
  async function go() {
    if (talk) { location.href = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(location.href); view = 'how'; if (d.open) draw(); else open('how', false); return; }
    if (!ready) { view = 'how'; if (d.open) draw(); else open('how', false); return; }
    const p = ready; ready = null;
    try { await p.prompt(); const r = await p.userChoice; r.outcome === 'accepted' ? close(Date.now() + 3650 * DAY) : close(); }
    catch (_) { view = 'how'; if (d.open) draw(); else open('how', false); }
  }
  d.addEventListener('click', e => {
    e.stopPropagation(); const k = e.target.closest('button')?.dataset.i;
    if (k === 'go') go(); else if (k === 'had') close(Date.now() + 3650 * DAY); else if (k === 'no') close();
  });
  d.addEventListener('cancel', e => { e.preventDefault(); close(); });
  d.addEventListener('keydown', e => e.stopPropagation());   // 창이 떠 있는 동안 누른 키로 타운이 시작되지 않게
  for (const b of buttons) b.addEventListener('click', e => { e.stopPropagation(); go(); });
  const sync = () => { for (const b of buttons) b.hidden = standalone(); if (standalone() && d.open) d.close(); };
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ready = e; if (d.open && view === 'how') draw(); });
  addEventListener('appinstalled', () => { ready = null; close(Date.now() + 3650 * DAY); sync(); });
  sync();

  // 저절로 띄우기: 타운은 첫 화면이 보일 때, 수첩은 여는 장면이 끝난 뒤. 수첩은 카카오톡 안에서 이미 '브라우저에서 열어 주세요'가 나와서 띄우지 않아요
  if (!(ios || android) || standalone() || resting() || (book && inapp)) return;
  const seen = () => book ? !$('op') : ['title', 'tMenu'].some(i => $(i) && !$(i).classList.contains('hide'));
  const t = setInterval(() => {
    if (d.open || (!book && $('hud')?.classList.contains('on'))) return clearInterval(t);
    if (document.hidden || !seen() || document.querySelector('dialog[open]')) return;
    clearInterval(t); open('ask', true);
  }, 400);
})();
