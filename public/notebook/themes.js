/* 풍경 테마 (하이브리드 수첩): 맨 위 그림, 은은한 움직임, 메뉴와 버튼 색이 함께 바뀌어요.
   그림 img/th-*.webp 는 tools/teacher-notebook/theme-source/ 에서 3D로 빚어 구웠어요.
   design.js 의 8가지는 '심플'로 그대로 골라 쓸 수 있어요. */
import { applyDesign, picker } from './design.js';
import { layer, pause, flip } from './scene.js';

/* cov 글자 밑에 깔리는 색, on 그 위의 글자, dk 어두운 화면에서 cov, a 강조 색(색상·진하기), p 속지 색상, at 좁은 화면에서 보일 자리, mv 그림 속 물건까지 움직이는 영상(img/th-*.mp4, webm)이 있으면 1, sky 가끔 지나가는 것, fx 움직임 [모양, 개수] */
export const THEMES = [
  { id: 'lake', n: '꽃 피는 호수', cov: '#dcf1ea', on: '#163a33', ov: '#c3e2d6', dk: '#22433b', a: [158, .09], p: 120, at: 72, mv: 1, sky: 'bird', fx: ['petal', 12], c: ['#fff', '#ffe9a8', '#ffd0dc'] },
  { id: 'train', n: '벚꽃 기차', cov: '#fde6ec', on: '#58233a', ov: '#f5cfd9', dk: '#55303f', a: [2, .125], p: 15, at: 66, mv: 1, fx: ['petal', 22], c: ['#ffc4d6', '#ffe1ea', '#f9a9c4'] },
  { id: 'coral', n: '산호 바다', cov: '#0e6188', on: '#fff', ov: '#0b5375', a: [228, .1], p: 215, at: 82, mv: 1, sky: 'whale', fx: ['bubble', 16], c: ['#fff'] },
  { id: 'cafe', n: '비 오는 창가', cov: '#252d49', on: '#fff', ov: '#1c233b', a: [48, .1], p: 70, at: 70, mv: 1, fx: ['rain', 26], c: ['#dbe8ff'] },
  { id: 'aurora', n: '오로라 마을', cov: '#11355a', on: '#fff', ov: '#0d2a49', a: [200, .08], p: 205, at: 84, mv: 1, sky: 'meteor', fx: ['snow', 30], c: ['#fff'] },
  { id: 'space', n: '별빛 우주', cov: '#2b2163', on: '#fff', ov: '#20184d', a: [292, .13], p: 290, at: 78, mv: 1, sky: 'meteor', fx: ['star', 22], c: ['#fff', '#cfe0ff', '#ffe3b0'] },
];
export const theme = id => THEMES.find(t => t.id === id);
/* 자리와 빠르기를 고르게 흩어요 */
const fx = ({ fx: [k, n], c }) => Array.from({ length: n }, (_, i) => { const r = j => (i * j * .6180339887 + j * .37) % 1, s = { petal: 13, bubble: 11, rain: .9, snow: 15, star: 4 }[k] * (.8 + r(3) * .7); return `<i class="${k}" style="left:${(r(1) * 104 - 2).toFixed(1)}%;--y:${(r(5) * 46 + 3).toFixed(1)}%;--k:${(.55 + r(7) * .75).toFixed(2)};--s:${s.toFixed(2)}s;--d:-${(r(11) * s).toFixed(2)}s;--x:${(r(13) * 90 - 45).toFixed(0)}px;color:${c[i % c.length]}"></i>`; }).join('');

/* 가끔 지나가는 것: 고래, 별똥별, 새 떼 [뒤처지는 거리, 높이, 크기] */
const SKY = { whale: '<div class="whale"></div>', meteor: '<div class="meteor"></div><div class="meteor b"></div>', bird: `<div class="flock">${[[0, 14, 1], [-27, 5, .82], [-30, 25, .88], [-55, 0, .72], [-60, 34, .76]].map(([x, y, k], i) => `<i style="left:${x}px;top:${y}px;--k:${k};--d:-${(i * .23).toFixed(2)}s"></i>`).join('')}</div>` };

/* 움직이는 그림: 영상이 준비될 때까지는 멈춘 그림이 보이고, 멈춤 단추나 화면 밖에서는 쉬어요. 데이터 절약이나 움직임 줄이기를 켠 기기에서는 받지 않아요 */
const calm = matchMedia('(prefers-reduced-motion:reduce)');
function film(box, id) {
  const im = box.querySelector('img.fix'), v = document.createElement('video'); let seen = true;
  v.className = 'fix film'; v.muted = v.loop = v.playsInline = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.preload = 'auto'; v.tabIndex = -1; v.disableRemotePlayback = true;
  const go = () => { if (seen && !calm.matches && !im.parentNode.classList.contains('off')) { if (!v.firstChild) v.innerHTML = `<source src="img/th-${id}.mp4" type="video/mp4"><source src="img/th-${id}.webm" type="video/webm">`; v.play().catch(() => { /* 자동 재생을 막은 기기에서는 멈춘 그림 그대로 */ }); } else v.pause(); };
  v.addEventListener('playing', () => v.classList.add('on')); im.after(v); box.film = go;
  calm.addEventListener('change', go);
  new IntersectionObserver((e, o) => { if (!box.isConnected) { o.disconnect(); calm.removeEventListener('change', go); v.pause(); return; } seen = e[e.length - 1].isIntersecting; go(); }).observe(box);
}

let now;
export function applyLook(id) {
  const t = theme(id), b = document.getElementById('yb'), old = document.getElementById('ysc'); if (!b) return applyDesign(id); applyDesign(t || id); now = t;
  old?.remove(); b.classList.toggle('th', !!t); if (!t) return;
  const e = document.createElement('div'); e.id = 'ysc'; e.style.setProperty('--at', t.at + '%');
  e.innerHTML = `${layer(`<img class="fix" src="img/th-${t.id}.webp" alt="">`)}<u></u>${layer((SKY[t.sky] || '') + fx(t))}${pause('data-g="still"')}`; e.lastElementChild.previousElementSibling.classList.add('yfx'); b.prepend(e);
  if (t.mv && !navigator.connection?.saveData) film(e, t.id);
}
document.addEventListener('click', e => { const s = document.getElementById('ysc'); if (now && e.target.closest('#ysc .sc-p')) { flip(s); s.film?.(); } });
export const looks = on => `<h3>풍경 테마</h3><div class="ths">${THEMES.map(t => `<button type="button" data-z="${t.id}" aria-pressed="${t.id === on}"><img src="img/th-${t.id}-s.webp" alt="" width="480" height="270"><span>${t.n}</span></button>`).join('')}</div><h3>심플 테마</h3>${theme(on) ? picker('').replace('aria-pressed="true"', 'aria-pressed="false"') : picker(on)}`;
