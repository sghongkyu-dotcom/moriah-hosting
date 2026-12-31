/* 수첩을 쓰는 동안 나오는 모리아 레코드 노래. 재생은 타운 첫 화면과 같은 ../title476.js 가 하고, 여기에는 수첩에서의 자리와 모양만 있어요.
   - 평소에는 작은 음반 하나만 보이고, 누르면 재생 창이 펼쳐져요. 3D 다이어리 위에서도 그대로예요
   - 처음 자리는 휴대폰에서는 왼쪽 맨 위(그만큼 화면 위를 비워요: 대시보드는 body.mtop, 다이어리는 desk.css의 body.mus), 컴퓨터에서는 오른쪽 아래예요
   - 끌면 원하는 곳으로 옮겨지고, 그 자리를 이 기기에 기억해요 (moriahTuneAt: 음반 가운데를 화면 크기의 비율로). 다이어리 위쪽 띠(이름, 대시보드, 표지)나 ‘대시보드로’ 단추 위에 놓으면 바로 아래로 비켜나요
   - 로그인하고 내 수첩이 열린 뒤에 나와요. 끈 것은 타운 첫 화면의 소리 단추와 함께 기억해요 (moriahSound)
   - 타운 첫 화면에서 열었을 때(iframe 의 tune)는 새로 틀지 않고, 첫 화면에서 나오던 창을 그대로 빌려 써요. 그래서 노래가 끊기지 않아요
   - 타운 안에서 CD나 예배 소리가 나는 중에 열면(data-cd) 저절로 틀지 않아요 */
import { createTitleBgm } from '../title476.js?v=495';

const CSS = `#tNow{position:fixed;z-index:61;right:14px;bottom:14px;box-sizing:border-box;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;cursor:grab;display:flex;flex-direction:column;gap:5px;width:208px;padding:6px;border-radius:14px;background:rgba(18,22,32,.94);color:#eef1f6;box-shadow:0 6px 18px #0005;font:12px/1.5 "IBM Plex Sans KR","Malgun Gothic",sans-serif}
#tNow[hidden]{display:none}
#tNow button{min-height:0;padding:0;border:0;border-radius:7px;background:none;color:inherit;font:inherit;cursor:pointer}
#tNow .rpV{position:absolute;left:0;top:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none}
#tNow .rpR{padding:0;display:flex;align-items:center;gap:7px;min-width:0}
#tNow .rpDisc{box-shadow:none;width:36px;height:36px;flex:none;border-radius:50%;background:conic-gradient(from 0deg,#cfd8e3,#f6f8fb,#aab6c4,#eef2f7,#cfd8e3);display:grid;place-items:center;cursor:pointer}
#tNow .rpDisc span{width:30px;height:30px;border-radius:50%;background:#30384a center/cover;-webkit-mask:radial-gradient(circle,transparent 3px,#000 4px);mask:radial-gradient(circle,transparent 3px,#000 4px)}
#tNow.spin .rpDisc{animation:rpSpin 2.4s linear infinite}@keyframes rpSpin{to{transform:rotate(360deg)}}
#tNow .rpT{min-width:0;flex:1}#tNow .rpT>*{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#tNow .rpTr{color:#ffd665;font-size:11px}
#tNow .rpC{display:flex;gap:3px;justify-content:space-between}#tNow .rpC button{width:29px;height:32px;background:#2a3142;color:#fff}#tNow .rpC .rpPP{background:#ffcf6a;color:#2a1a10}
#tNow .rpList{position:static;width:auto;background:none;box-shadow:none;border-radius:0;display:none;touch-action:pan-y;margin:0;padding:2px 0;list-style:none;max-height:180px;overflow:auto}#tNow.lst .rpList{display:block}#tNow.low .rpList{order:-1}#tNow:not(.low) .rpList{order:1}#tNow.drag{cursor:grabbing;opacity:.85}
#tNow .rpList button{display:block;width:100%;text-align:left;color:#cfd6e4;padding:6px 7px;font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#tNow .rpList li.on button{color:#ffd665;font-weight:700}
#tNow.fold{width:auto;padding:4px;border-radius:50%}#tNow.fold :is(.rpT,.rpC,.rpList){display:none}
@media(max-width:760px){#tNow{left:8px;top:calc(8px + env(safe-area-inset-top));right:auto;bottom:auto}#tNow.dm{top:calc(12px + env(safe-area-inset-top))}}#tNow.dlg{visibility:hidden}
@media(prefers-reduced-motion:reduce){#tNow.spin .rpDisc{animation:none}}`;

const ROOM = '@media(max-width:760px){body.mtop:not(.dmo){padding-top:calc(42px + env(safe-area-inset-top))}}';
const pref = v => { try { if (v === undefined) return (localStorage.getItem('moriahSound') ?? '1') === '1'; localStorage.setItem('moriahSound', v ? '1' : '0'); } catch (_) {} return true; };
const xmas = (d = new Date()) => d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6);   // 캐롤은 성탄 기간에만 (app.js 의 XMAS_ON 과 같아요)
const AT = 'moriahTuneAt', DISC = 44, phone = matchMedia('(max-width:760px)');
let api = null;
const loadYT = () => api ||= new Promise((res, rej) => {
  if (window.YT?.Player) return res(window.YT); window.onYouTubeIframeAPIReady = () => res(window.YT);
  const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.async = true; s.onerror = () => rej(Error('yt')); document.head.append(s); setTimeout(() => rej(Error('yt timeout')), 15000);
});

export function music({ D, db }) {
  const open = () => document.body.dataset.v !== 'gate'; let auto = false, first = true;
  const tune = window.frameElement?.tune, sty = document.createElement('style'); sty.textContent = ROOM; document.head.append(sty);
  const eject = () => { pref(false); auto = false; M.mute(); fold(true); };
  const M = tune || createTitleBgm({ $: id => document.getElementById(id), net: { ready: Promise.resolve(true), D, db }, defaults: () => [], valid: v => /^[\w-]{11}$/.test(v || ''), sold: A => A.g !== 'xmas' || xmas(), loadYT,
    piano: { on: () => false, start() {}, stop() {} }, inTour: () => false, css: CSS, home: open, eject });
  let card = null, at = null, drag = null;
  try { const a = JSON.parse(localStorage.getItem(AT)); if (a && [a.x, a.y].every(v => v >= 0 && v <= 1)) at = a; } catch (_) {}
  const fit = (v, size, all) => Math.max(6, Math.min(v, all - size - 6));
  /* 옮긴 자리에 놓기. 펼친 창은 음반이 있던 쪽 모서리에 맞춰 화면 안으로 펼쳐요 */
  function place() {
    if (!card || drag?.on) return; const W = innerWidth, H = innerHeight, doc = document.getElementById('dyf')?.contentDocument, top = !at && phone.matches && !card.hidden && open();
    document.body.classList.toggle('mtop', top); doc?.body?.classList.toggle('mus', top); card.classList.toggle('low', at ? at.y > .5 : !phone.matches);
    card.classList.toggle('dm', document.body.classList.contains('dmo')); if (tune) card.classList.toggle('dlg', !!document.querySelector('dialog[open]'));   // 빌린 창은 수첩의 알림 창보다 위에 있으니 잠깐 숨겨요
    if (card.hidden) return; const w = card.offsetWidth, h = card.offsetHeight, S = card.style;
    if (at) { const x = at.x * W, y = at.y * H; S.left = fit(at.x > .5 ? x + DISC / 2 - w : x - DISC / 2, w, W) + 'px'; S.top = fit(at.y > .5 ? y + DISC / 2 - h : y - DISC / 2, h, H) + 'px'; S.right = S.bottom = 'auto'; }
    const r = { l: card.offsetLeft, t: card.offsetTop - (parseFloat(S.marginTop) || 0) }; let m = 0;
    for (const b of doc?.querySelectorAll(at ? '#home, header' : '#home, header button') || []) { const q = b.getBoundingClientRect(); if (q.width && r.l < q.right + 4 && r.l + w > q.left - 4 && r.t < q.bottom + 4 && r.t + h > q.top - 4) m = q.bottom + 8 - r.t; }
    S.marginTop = m ? m + 'px' : '';
  }
  const stop = new AbortController(), sig = { signal: stop.signal };
  function movable() {
    const top = card.ownerDocument.defaultView;
    card.addEventListener('pointerdown', e => { if (e.button || drag || e.target.closest('button,.rpList')) return; const r = card.getBoundingClientRect(); drag = { id: e.pointerId, x: e.clientX, y: e.clientY, l: r.left, t: r.top }; try { e.target.setPointerCapture(e.pointerId); } catch (_) {} }, sig);   // 빨리 끌어도 다이어리(iframe) 쪽으로 빠지지 않게 처음부터 붙잡아요
    top.addEventListener('pointermove', e => {
      if (drag?.id !== e.pointerId) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.on) { if (Math.hypot(dx, dy) < 8) return; drag.on = true; card.classList.add('drag'); }
      Object.assign(card.style, { left: fit(drag.l + dx, card.offsetWidth, innerWidth) + 'px', top: fit(drag.t + dy, card.offsetHeight, innerHeight) + 'px', right: 'auto', bottom: 'auto', marginTop: '' });
    }, sig);
    const end = e => {
      if (drag?.id !== e.pointerId) return; const on = drag.on; drag = null; if (!on) return; card.classList.remove('drag'); const r = card.getBoundingClientRect(), W = innerWidth, H = innerHeight, c = DISC / 2;
      at = { x: (r.left + r.width / 2 > W / 2 ? r.right - c : r.left + c) / W, y: (r.top + r.height / 2 > H / 2 ? r.bottom - c : r.top + c) / H }; try { localStorage.setItem(AT, JSON.stringify(at)); } catch (_) {}
      moved = performance.now(); place();
    };
    let moved = -1e9; top.addEventListener('pointerup', end, sig); top.addEventListener('pointercancel', end, sig); addEventListener('resize', place);
    card.addEventListener('click', e => { if (performance.now() - moved < 80) { e.stopPropagation(); e.preventDefault(); } }, { capture: true, signal: stop.signal });   // 끌어 옮긴 끝에 저절로 눌리지 않게
    const ro = new ResizeObserver(place); ro.observe(card); stop.signal.addEventListener('abort', () => ro.disconnect());
  }
  const fold = v => { card.classList.toggle('fold', v); const d = card.querySelector('.rpDisc'); d.setAttribute('aria-expanded', !v); d.setAttribute('aria-label', v ? '레코드 재생 창 펼치기' : '레코드 재생 창 접기'); d.title = v ? '모리아 레코드 (끌면 옮겨져요)' : '접기'; place(); };
  const begin = () => { if (!auto || !open()) return; auto = false; M.start(); };
  function ready() {
    card = tune ? tune.lend({ css: CSS.replace('z-index:61', 'z-index:95'), home: () => true, eject, off() { stop.abort(); const d = card.querySelector('.rpDisc'); d.onclick = d.onkeydown = null; for (const a of ['role', 'tabindex', 'title', 'aria-label', 'aria-expanded']) d.removeAttribute(a); card = null; } }) : M.show(); if (!card) return; const d = card.querySelector('.rpDisc'); d.setAttribute('role', 'button'); d.tabIndex = 0; d.onclick = () => fold(!card.classList.contains('fold'));
    d.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); d.click(); } }; movable(); fold(true);
    card.addEventListener('click', e => { if (e.target.closest('[data-k]:not([data-k=ej],[data-k=ls])')) { auto = false; pref(true); } }, sig);
    if (tune) { addEventListener('pagehide', () => tune.back()); if (M.on || !pref()) return; }
    if (pref() && !window.frameElement?.dataset.cd) { auto = true; M.prepare(); if (M.on) auto = false; }
  }
  /* 내 수첩이 열리면 준비하고, 브라우저가 소리를 막으면 처음 누를 때 시작해요 (다이어리 안에서 누른 것은 hasBeenActive 로 알아요) */
  addEventListener('click', e => { if (!e.target.closest?.('#tNow')) begin(); }, true);
  setInterval(() => { place(); if (first) { if (tune || open()) { first = false; ready(); } } else if (auto && navigator.userActivation?.hasBeenActive) begin(); }, 300);
}
