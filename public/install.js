/* v497: 홈 화면에 설치하기. 모리아타운(/)과 교사 수첩(/notebook/)이 함께 써요.
   - 휴대폰으로 들어오면(QR코드, 링크 모두) '홈 화면에 설치하시겠습니까?' 창이 저절로 떠요. 컴퓨터에서는 단추를 누를 때만 열려요.
   - 설치된 앱으로 열었거나, 타운 위에 겹쳐 연 수첩에서는 뜨지 않아요.
   - '나중에'를 누르면 3일 동안, '이미 설치했어요'를 누르거나 설치를 마치면 그 기기에서 다시 뜨지 않아요 (localStorage mrInstall:town, mrInstall:book).
   - 안드로이드 크롬: 단추를 누르면 브라우저의 설치 창이 바로 떠요. 크롬은 화면을 한 번 누르고 30초쯤 본 사람에게만 설치 창을 내줘서(beforeinstallprompt),
     그 전에 누르면 남은 시간을 보여 주며 기다렸다가 이어서 설치해요. 끝내 안 내주면 그때만 직접 추가하는 순서를 보여 줘요.
     타운 앱이 이미 있으면 크롬은 /notebook/ 도 타운 앱의 일부로 봐서 수첩 설치 창을 내주지 않아요 (web.dev, 같은 주소의 여러 앱).
   - 삼성 인터넷과 네이버, 인스타그램 같은 앱 안의 화면(안드로이드): 크롬으로 옮겨 가서 설치해요. 카카오톡은 카카오톡이 정한 브라우저로 옮겨 가요.
   - 아이폰은 웹에서 설치 창을 띄울 수 없어서 순서만 알려 줘요. */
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
  const samsung = /SamsungBrowser/.test(UA), chrome = android && !inapp && !samsung && /Chrome\//.test(UA) && !/Whale|Firefox|OPR|EdgA/.test(UA), hop = android && !talk && (inapp || samsung);
  let ready = null, view = '', auto = false, tick = 0, seenS = 0, late = 0, townApp = false;
  setInterval(() => { if (!document.hidden) seenS++; }, 1000);   // 크롬이 세는 '화면을 본 시간'을 어림해요

  const st = document.createElement('style');
  st.textContent = `#insD{box-sizing:border-box;margin:auto;width:min(400px,calc(100vw - 24px));max-width:none;max-height:calc(100dvh - 24px);overflow:auto;padding:26px 22px 14px;border:0;border-radius:26px;background:#fbf8f1;color:#263d35;color-scheme:light;font:400 15px/1.6 "Noto Sans KR","IBM Plex Sans KR",system-ui,sans-serif;text-align:center;word-break:keep-all;box-shadow:0 24px 70px rgba(0,0,0,.5)}
#insD .bar{height:10px;margin:18px 0 0;border-radius:9px;background:#e1e6dd;overflow:hidden}#insD .bar i{display:block;height:100%;border-radius:9px;background:#265e46;transition:width 1s linear}#insD:focus{outline:none}#insD::backdrop{background:rgba(5,8,10,.62)}#insD[open]{animation:insIn .3s ease-out}@keyframes insIn{from{transform:translateY(30px);opacity:0}}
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
    if (inapp && !android) return ['화면 구석의 메뉴를 눌러 주세요', '<span><b>사파리로 열기</b>나 <b>다른 브라우저로 열기</b>를 눌러 주세요</span>', '새로 열린 화면에서 설치할 수 있어요'];
    if (inapp) return ['화면 구석의 메뉴를 눌러 주세요', '<span><b>다른 브라우저로 열기</b>를 눌러 주세요</span>', '새로 열린 화면에서 설치할 수 있어요'];
    if (ios) {
      const add = '<span>아래로 내려 <b>홈 화면에 추가</b>를 눌러 주세요</span>', end = '<span>오른쪽 위 <b>추가</b>를 누르면 끝나요</span>';
      if (/CriOS/.test(UA)) return [`<span>주소창 옆 공유 단추 ${share}를 눌러 주세요</span>`, add, end];
      if (/FxiOS|EdgiOS|NAVER|Whale/.test(UA)) return [`<span>메뉴에서 <b>공유</b> ${share}를 눌러 주세요</span>`, add, end];
      return +(/Version\/(\d+)/.exec(UA) || [])[1] >= 26 ? ['<span>주소창 옆 <b>···</b> 단추를 눌러 주세요</span>', `<span><b>공유</b> ${share}를 눌러 주세요</span>`, add, end]
        : [`<span>화면 아래 공유 단추 ${share}를 눌러 주세요</span>`, add, end];
    }
    if (/SamsungBrowser/.test(UA)) return ['<span>화면 아래 메뉴 <b>≡</b>를 눌러 주세요</span>', '<span><b>현재 페이지 추가</b>를 눌러 주세요</span>', '<span><b>홈 화면</b>을 고르면 끝나요</span>'];
    if (android) return ['<span>오른쪽 위 메뉴 <b>⋮</b>를 눌러 주세요. <b>Chrome에서 열기</b>가 보이면 먼저 누르고 다시 <b>⋮</b>를 눌러 주세요</span>', '<span><b>홈 화면에 추가</b>나 <b>앱 설치</b>를 눌러 주세요</span>', '<span><b>설치</b>를 누르면 끝나요</span>'];
    return ['<span>크롬이나 엣지 주소창의 <b>설치</b> 아이콘을 눌러 주세요</span>', '<span>안 보이면 브라우저 메뉴에서 <b>앱 설치</b>를 눌러 주세요</span>'];
  }
  const left = () => Math.max(0, 32 - seenS);
  function draw() {
    const no = auto ? '나중에' : '닫기', btn = t => `<button data-i="go">${t}</button>`, V = view === 'wait' && ready ? 'now' : view;
    const [h, b] = {
      ask: ['홈 화면에 설치하시겠습니까?', `<p>${APP.why}${talk ? '<br>크롬이나 사파리로 옮겨서 설치해요.' : hop ? '<br>크롬으로 옮겨서 설치해요.' : ''}</p>${btn('설치하기')}`],
      wait: ['설치를 준비하고 있어요', `<p id="insW" role="status"></p><div class="bar"><i></i></div>`],
      now: ['준비됐어요', `<p>이제 누르면 바로 설치돼요.</p>${btn('바로 설치하기')}`],
      how: [inapp ? '다른 브라우저로 열어 주세요' : chrome ? '직접 추가해 주세요' : '이렇게 설치해요',
        `<p>${inapp ? '이 앱 안에서는 설치할 수 없어요.' : !chrome ? `${APP.name} 아이콘이 홈 화면에 생겨요.` : townApp ? '모리아타운 앱이 이미 있어서 크롬이 수첩 설치 창을 띄워 주지 않아요.' : `크롬이 설치 창을 띄워 주지 않았어요.${book ? ' 모리아타운 앱이 이미 있으면 그럴 수 있어요.' : ' 이미 설치되어 있으면 그럴 수 있어요.'}`}</p><ol>${steps().map(s => `<li>${s}</li>`).join('')}</ol>`]
    }[V];
    d.innerHTML = `<img src="${APP.icon}" alt=""><h2 id="insT">${h}</h2>${b}<button class="sub" data-i="no">${no}</button>${auto && !inapp && V !== 'wait' ? '<button class="txt" data-i="had">이미 설치했어요</button>' : ''}`;
    if (V === 'wait') count();
  }
  function count() {
    const n = left(), w = $('insW'); if (!w) return;
    w.textContent = n > 1 ? `${n}초쯤 뒤에 바로 설치할 수 있어요. 이 창을 그대로 두세요.` : '거의 다 됐어요. 잠시만 기다려 주세요.';
    d.querySelector('.bar i').style.width = Math.min(96, seenS / 32 * 100) + '%';
  }
  function show(v) { view = v; if (d.open) draw(); else open(v, false); }
  function wait() {
    clearInterval(tick); late = Math.max(45, seenS + 12); show('wait');
    tick = setInterval(() => { if (!d.open || view !== 'wait' || ready) return clearInterval(tick); if (seenS >= late) { clearInterval(tick); return show('how'); } count(); }, 500);
  }
  function open(v, byself) {
    if (d.open) return; view = v; auto = byself; draw(); d.showModal();
  }
  // 저절로 뜬 창을 닫으면 3일 쉬어요. 단추로 연 창은 닫아도 기록하지 않아요
  function close(until = auto ? Date.now() + 3 * DAY : 0) { if (until) rest(until); if (d.open) d.close(); }
  async function go() {
    if (ready) {
      const p = ready;
      try { await p.prompt(); ready = null; const r = await p.userChoice; r.outcome === 'accepted' ? close(Date.now() + 3650 * DAY) : close(); }
      catch (e) { console.warn('[install]', e); ready = null; show('how'); }
      return;
    }
    if (talk) { location.href = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(location.href); return show('how'); }
    if (hop) { location.href = `intent://${location.host}${location.pathname}#Intent;scheme=https;package=com.android.chrome;end`; return show('how'); }
    if (chrome && !townApp) return wait();
    show('how');
  }
  d.addEventListener('click', e => {
    e.stopPropagation(); const k = e.target.closest('button')?.dataset.i;
    if (k === 'go') go(); else if (k === 'had') close(Date.now() + 3650 * DAY); else if (k === 'no') close();
  });
  d.addEventListener('cancel', e => { e.preventDefault(); close(); });
  d.addEventListener('keydown', e => e.stopPropagation());   // 창이 떠 있는 동안 누른 키로 타운이 시작되지 않게
  for (const b of buttons) b.addEventListener('click', e => { e.stopPropagation(); go(); });
  const sync = () => { for (const b of buttons) b.hidden = standalone(); if (standalone() && d.open) d.close(); };
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ready = e; if (!d.open || view === 'ask') return;
    // 방금 누른 사람이면 설치 창을 이어서 띄워요. 누른 지 5초쯤 지나면 브라우저가 막아서, 한 번 더 누를 단추를 보여 줘요
    if (view === 'wait' && navigator.userActivation?.isActive) return go();
    view = 'wait'; draw(); });
  addEventListener('appinstalled', () => { ready = null; close(Date.now() + 3650 * DAY); sync(); });
  sync();

  // 안드로이드 크롬은 이미 설치했는지 알려 줘요 (manifest 의 related_applications). 못 알아내면 빈 목록이 와요
  const mine = book ? '/notebook/app.webmanifest' : '/manifest.webmanifest';
  navigator.getInstalledRelatedApps?.().then(L => { for (const a of L) { if (a.url?.includes(mine)) { rest(Date.now() + 30 * DAY); if (d.open && auto) d.close(); } else if (book && a.url?.includes('/manifest.webmanifest')) townApp = true; } }).catch(() => {});

  // 저절로 띄우기: 타운은 첫 화면이 보일 때, 수첩은 여는 장면이 끝난 뒤. 수첩은 카카오톡 안에서 이미 '브라우저에서 열어 주세요'가 나와서 띄우지 않아요
  if (!(ios || android) || standalone() || resting() || (book && inapp)) return;
  const seen = () => book ? !$('op') : ['title', 'tMenu'].some(i => $(i) && !$(i).classList.contains('hide'));
  const t = setInterval(() => {
    if (d.open || resting() || (!book && $('hud')?.classList.contains('on'))) return clearInterval(t);
    if (document.hidden || !seen() || document.querySelector('dialog[open]')) return;
    clearInterval(t); open('ask', true);
  }, 400);
})();
