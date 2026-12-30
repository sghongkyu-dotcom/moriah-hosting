/* 수첩을 쓰는 동안 나오는 모리아 레코드 노래. 재생은 타운 첫 화면과 같은 ../title476.js 가 하고, 여기에는 수첩에서의 자리와 모양만 있어요.
   - 평소에는 오른쪽 아래에 작은 음반 하나만 보이고, 누르면 재생 창이 펼쳐져요. 3D 다이어리 위에서도 그대로예요
   - 로그인하고 내 수첩이 열린 뒤에 나와요. 끈 것은 타운 첫 화면의 소리 단추와 함께 기억해요 (moriahSound)
   - 타운 안에서 CD나 예배 소리가 나는 중에 열면(data-cd) 저절로 틀지 않아요 */
import { createTitleBgm } from '../title476.js?v=493';

const CSS = `#tNow{position:fixed;z-index:61;right:14px;bottom:14px;display:flex;flex-direction:column;gap:5px;width:196px;padding:6px;border-radius:14px;background:rgba(18,22,32,.94);color:#eef1f6;box-shadow:0 6px 18px #0005;font:12px/1.5 "IBM Plex Sans KR","Malgun Gothic",sans-serif}
#tNow[hidden]{display:none}
#tNow button{min-height:0;padding:0;border:0;border-radius:7px;background:none;color:inherit;font:inherit;cursor:pointer}
#tNow .rpV{position:absolute;left:0;top:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none}
#tNow .rpR{display:flex;align-items:center;gap:7px;min-width:0}
#tNow .rpDisc{width:36px;height:36px;flex:none;border-radius:50%;background:conic-gradient(from 0deg,#cfd8e3,#f6f8fb,#aab6c4,#eef2f7,#cfd8e3);display:grid;place-items:center;cursor:pointer}
#tNow .rpDisc span{width:30px;height:30px;border-radius:50%;background:#30384a center/cover;-webkit-mask:radial-gradient(circle,transparent 3px,#000 4px);mask:radial-gradient(circle,transparent 3px,#000 4px)}
#tNow.spin .rpDisc{animation:rpSpin 2.4s linear infinite}@keyframes rpSpin{to{transform:rotate(360deg)}}
#tNow .rpT{min-width:0;flex:1}#tNow .rpT>*{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#tNow .rpTr{color:#ffd665;font-size:11px}
#tNow .rpC{display:flex;gap:3px;justify-content:space-between}#tNow .rpC button{width:29px;height:32px;background:#2a3142;color:#fff}#tNow .rpC .rpPP{background:#ffcf6a;color:#2a1a10}
#tNow .rpList{display:none;order:-1;margin:0;padding:2px 0;list-style:none;max-height:180px;overflow:auto}#tNow.lst .rpList{display:block}
#tNow .rpList button{display:block;width:100%;text-align:left;color:#cfd6e4;padding:6px 7px;font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#tNow .rpList li.on button{color:#ffd665;font-weight:700}
#tNow.fold{width:auto;padding:4px;border-radius:50%}#tNow.fold :is(.rpT,.rpC,.rpList){display:none}
@media(max-width:760px){#tNow{right:10px;bottom:calc(84px + env(safe-area-inset-bottom))}body.dmo #tNow{right:3px;bottom:calc(8px + env(safe-area-inset-bottom))}body.dmo #tNow.fold .rpDisc{width:30px;height:30px}body.dmo #tNow.fold .rpDisc span{width:25px;height:25px}}
@media(prefers-reduced-motion:reduce){#tNow.spin .rpDisc{animation:none}}`;

const pref = v => { try { if (v === undefined) return (localStorage.getItem('moriahSound') ?? '1') === '1'; localStorage.setItem('moriahSound', v ? '1' : '0'); } catch (_) {} return true; };
const xmas = (d = new Date()) => d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6);   // 캐롤은 성탄 기간에만 (app.js 의 XMAS_ON 과 같아요)
let api = null;
const loadYT = () => api ||= new Promise((res, rej) => {
  if (window.YT?.Player) return res(window.YT); window.onYouTubeIframeAPIReady = () => res(window.YT);
  const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.async = true; s.onerror = () => rej(Error('yt')); document.head.append(s); setTimeout(() => rej(Error('yt timeout')), 15000);
});

export function music({ D, db }) {
  const open = () => document.body.dataset.v !== 'gate'; let auto = false, first = true;
  const M = createTitleBgm({ $: id => document.getElementById(id), net: { ready: Promise.resolve(true), D, db }, defaults: () => [], valid: v => /^[\w-]{11}$/.test(v || ''), sold: A => A.g !== 'xmas' || xmas(), loadYT,
    piano: { on: () => false, start() {}, stop() {} }, inTour: () => false, css: CSS, home: open, eject() { pref(false); auto = false; M.mute(); fold(true); } });
  let card = null;
  const fold = v => { card.classList.toggle('fold', v); const d = card.querySelector('.rpDisc'); d.setAttribute('aria-expanded', !v); d.setAttribute('aria-label', v ? '레코드 재생 창 펼치기' : '레코드 재생 창 접기'); d.title = v ? '모리아 레코드' : '접기'; };
  const begin = () => { if (!auto || !open()) return; auto = false; M.start(); };
  function ready() {
    card = M.show(); const d = card.querySelector('.rpDisc'); d.setAttribute('role', 'button'); d.tabIndex = 0; d.onclick = () => fold(!card.classList.contains('fold'));
    d.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); d.click(); } }; fold(true);
    card.addEventListener('click', e => { if (e.target.closest('[data-k]:not([data-k=ej],[data-k=ls])')) { auto = false; pref(true); } });
    if (pref() && !window.frameElement?.dataset.cd) { auto = true; M.prepare(); if (M.on) auto = false; }
  }
  /* 내 수첩이 열리면 준비하고, 브라우저가 소리를 막으면 처음 누를 때 시작해요 (다이어리 안에서 누른 것은 hasBeenActive 로 알아요) */
  addEventListener('click', e => { if (!e.target.closest?.('#tNow')) begin(); }, true);
  setInterval(() => { if (first) { if (open()) { first = false; ready(); } } else if (auto && navigator.userActivation?.hasBeenActive) begin(); }, 300);
}
