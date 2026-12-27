/* v471: 모든 카드 오른쪽 위에 X 닫기 버튼
   카드 내용은 열 때마다 새로 그려지므로, 그려질 때마다 X를 다시 붙인다. 내용이 길어 스크롤해도 X는 오른쪽 위에 남는다. */
const CSS = `
.cx471{position:sticky!important;top:0!important;display:block!important;flex:none!important;align-self:stretch!important;width:auto!important;height:0!important;margin:0!important;padding:0!important;background:none!important;border:0!important;box-shadow:none!important;z-index:6;pointer-events:inherit!important}
.cx471>button{position:absolute!important;right:-4px!important;top:-4px!important;display:grid!important;place-items:center!important;width:34px!important;height:34px!important;min-width:0!important;min-height:0!important;margin:0!important;padding:0!important;border:0!important;border-radius:50%!important;background:#e3ebe5!important;color:#2f4a3c!important;font:900 15px/1 "Noto Sans KR",sans-serif!important;cursor:pointer!important;pointer-events:inherit!important;transition:filter .15s}
.cx471>button::after{content:"";position:absolute;inset:-6px}
.cx471>button:hover{filter:brightness(.92)}.cx471>button:focus-visible{outline:3px solid #2f8a55;outline-offset:2px}
.cx471.dk>button{background:#3b4752!important;color:#fff!important}.cx471.dk>button:hover{filter:brightness(1.2)}
.cx471:not(.np)+*{padding-right:38px!important}.cx471.mid:not(.np)+*{padding-left:38px!important}
#prayD.min .cx471{display:none!important}
#raceInv{width:max-content;max-width:94vw;box-sizing:border-box}
:is(#jbP,#mkP,#gmP)>.x,.evpC>.evpX,#recShop .rcX,.cafeM .mX,#hlPanel .hlH button,.pcC>.cX{transform:translateY(var(--sy471,0));z-index:6}
.sc471 .mX,.pcC.sc471>.cX{width:34px;height:34px;border-radius:50%;background:#e3ebe5;color:#2f4a3c;opacity:1}.sc471>.evpX{background:#2f4a3c}`;
const KEEP = '#jbP,#mkP,#gmP,.evpC,#recShop,.cafeM,#hlPanel,.pcC';   // 원래 X가 있던 카드: 스크롤하면 X가 따라 내려온다

/* 카드(host)의 맨 앞에 X를 붙인다. o: dk 어두운 카드 · mid 제목이 가운데 · np 첫 줄을 비켜 두지 않음 */
export function addX(host, close, o = {}) {
  if (!host || host.firstElementChild?.classList.contains('cx471')) return;
  const w = document.createElement('div'), b = document.createElement('button');
  w.className = 'cx471' + (o.dk ? ' dk' : '') + (o.mid ? ' mid' : '') + (o.np ? ' np' : '');
  b.type = 'button'; b.textContent = '✕'; b.title = '닫기'; b.setAttribute('aria-label', '닫기');
  b.onclick = e => { e.stopPropagation(); close(); };   // 카드의 클릭 처리로 넘어가지 않게
  w.appendChild(b); host.prepend(w);
}

/* 카드 목록: [뿌리 id, 닫는 법, 옵션]
   닫는 법이 글자면 카드 안의 그 버튼을 누른 것과 똑같이 닫고, 함수면 그 함수를 부른다. 옵션 in: 뿌리 안에서 실제 카드가 되는 칸 */
export function mountClose471(extra) {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  document.addEventListener('scroll', e => { const t = e.target; if (!t.matches?.(KEEP)) return; t.style.setProperty('--sy471', t.scrollTop + 'px'); t.classList.toggle('sc471', t.scrollTop > 2); }, { capture: true, passive: true });
  const X = '[data-a="x"]', cards = new Map([
    ['phP', '[data-x]'], ['csP', '[data-x],[data-ok]'], ['clnPanel', '[data-c]', { dk: 1 }], ['ridePanel', '[data-x]'],
    ['hsP', X], ['hsResBody', '[data-a="close"]', { dk: 1, mid: 1 }],
    ['cr416P', X, { dk: 1 }], ['cr416R', X, { dk: 1 }], ['k446P', X], ['k446R', X], ['sp450P', X], ['sp450R', X],
    ['raceInv', '#riNo', { mid: 1 }], ['rStart', '#rsBack', { in: '.rsC', mid: 1 }], ['raceRes', '#rrTop', { in: '.rrC', mid: 1 }],
    ['lsPause', '#lsResume', { in: '.lspC', mid: 1 }], ['lsRes', '#lsQuit', { in: '.lsrC', mid: 1 }],
    ['gBox', '#gbOk', { in: '#gbOpen', mid: 1 }], ['prayD', '#pyEnd', { in: '.pyX', dk: 1, np: 1 }], ['wordD', '#wdClose', { in: '.wdC', np: 1 }],
    ['askD', '#askNo', { in: '.askC' }], ...extra]
    .map(([id, how, o]) => [id, { how, o: o || {} }]));
  const put = (root, c) => {
    const host = c.o.in ? root.querySelector(c.o.in) : root; if (!host || !host.firstElementChild) return;
    addX(host, typeof c.how === 'function' ? c.how : () => host.querySelector(c.how)?.click(), c.o);
  };
  const watch = root => { const c = cards.get(root.id); if (!c || c.on) return; c.on = true; put(root, c); new MutationObserver(() => put(root, c)).observe(root, { childList: true }); };
  for (const id of cards.keys()) { const e = document.getElementById(id); if (e) watch(e); }
  new MutationObserver(L => { for (const m of L) for (const n of m.addedNodes) if (n.id) watch(n); }).observe(document.body, { childList: true });   // 처음 열 때 만들어지는 카드
}
