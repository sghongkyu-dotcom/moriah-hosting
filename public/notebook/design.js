/* 교사 수첩 디자인: 표지 그림과 화면 색. 고른 디자인은 profile/<uid>/nb 에 저장해서 어느 기기에서나 똑같이 보여요. */
const leaf = (x, y, r, c, s = 1) => `<path transform="translate(${x} ${y}) rotate(${r}) scale(${s})" d="M0 0Q5-7 0-15Q-5-7 0 0z" fill="${c}"/>`;
const flower = (x, y, c, m, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${[0, 72, 144, 216, 288].map(a => `<path transform="rotate(${a})" d="M0-1Q-5-6-2-10L0-8.500L2-10Q5-6 0-1z" fill="${c}"/>`).join('')}<circle r="2" fill="${m}"/></g>`;
const star = (x, y, s, c) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0-6Q1-1 6 0Q1 1 0 6Q-1 1-6 0Q-1-1 0-6z" fill="${c}"/>`;
const cloud = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-14 6a6 6 0 0 1 2-11a9 9 0 0 1 17-2a7 7 0 0 1 8 13z" fill="#fff"/>`;
const lemon = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-13 0Q-10-9 0-9T13 0Q10 9 0 9T-13 0z" fill="#ffd440"/><path d="M-7-4Q-3-7 3-6" stroke="#fff3b0" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M12-2Q17-10 24-8Q21 0 12-2z" fill="#7fb55a"/></g>`;
const sprig = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0 16V-14" stroke="#7d9a6b" stroke-width="1.600"/>${[-14, -9, -4, 1].map((k, i) => `<ellipse cx="${i ? -3 : 0}" cy="${k}" rx="2.800" ry="3.600" fill="#8f74cf"/>${i ? `<ellipse cx="3" cy="${k}" rx="2.800" ry="3.600" fill="#a68de0"/>` : ''}`).join('')}</g>`;

/* h: 바탕 색상, a: 강조 색상, k: 강조 색의 진하기, g: 언덕 색상 / base, tile(60×60 무늬), spine: 표지 */
export const DESIGNS = [
  { id: 'sky', n: '맑은 하늘', base: '#8fcdf0', spine: '#4f9fd0', tile: cloud(18, 20, .8) + cloud(47, 47, .6) },
  { id: 'cherry', n: '벚꽃', h: 355, a: 5, k: .16, g: 350, base: '#ffd3de', spine: '#e88aa4', tile: flower(16, 18, '#fff', '#f2809f', 1.1) + flower(45, 44, '#ff9fb8', '#fff3c4', 1.1) + leaf(45, 14, 50, '#ffb3c6', .6) + leaf(14, 50, 200, '#fff', .6) },
  { id: 'olive', n: '올리브 숲', h: 135, a: 150, k: .11, g: 140, base: '#cfe0c0', spine: '#5f8a5a', tile: leaf(15, 24, 20, '#6f9a64', 1.2) + leaf(18, 24, 70, '#8fb37d', 1.1) + leaf(43, 52, -30, '#6f9a64', 1.2) + leaf(43, 52, 25, '#8fb37d', 1.1) + '<circle cx="42" cy="17" r="4" fill="#4c6b3f"/><circle cx="13" cy="46" r="3.200" fill="#4c6b3f"/>' },
  { id: 'night', n: '별밤', h: 275, a: 275, k: .15, g: 280, base: '#2c3673', spine: '#1b2350', tile: '<path d="M22 10a9 9 0 1 0 8 13a8 8 0 0 1-8-13z" fill="#ffe08a"/>' + star(46, 18, .9, '#ffe9ad') + star(14, 46, .7, '#c9d2ff') + star(42, 46, 1.100, '#fff') + '<circle cx="30" cy="40" r="1.300" fill="#fff"/><circle cx="54" cy="34" r="1.200" fill="#c9d2ff"/>' },
  { id: 'lemon', n: '레몬', h: 95, a: 60, k: .13, g: 130, base: '#fff6cf', spine: '#f0bd2f', tile: lemon(18, 17, -20) + lemon(38, 46, 30) },
  { id: 'lavender', n: '라벤더', h: 300, a: 300, k: .16, g: 310, base: '#e8dffa', spine: '#9a80d0', tile: sprig(17, 22, -12) + sprig(45, 42, 14) },
  { id: 'berry', n: '딸기 체크', h: 25, a: 22, k: .17, g: 135, base: '#fff7f3', spine: '#d6453f', tile: '<path d="M0 0h15v60H0zM30 0h15v60H30zM0 0v15h60V0zM0 30v15h60V30z" fill="#ee7d76" opacity=".45"/>' },
  { id: 'kraft', n: '크라프트', h: 70, a: 50, k: .1, g: 100, base: '#d3ab7c', spine: '#7a5436', tile: '<g stroke="#fff4e0" stroke-width="1.500" stroke-linecap="round" fill="none" opacity=".8"><path d="M14 12v12M8 18h12M44 42v12M38 48h12"/><path d="M44 21q-8-5-4-9q3-2 4 1q1-3 4-1q4 4-4 9zM14 53q-8-5-4-9q3-2 4 1q1-3 4-1q4 4-4 9z"/></g>' },
];
const find = id => DESIGNS.find(d => d.id === id) || DESIGNS[0];
let no = 0;
export function cover(id) {
  const d = find(id), p = 'nb' + ++no;
  return `<svg class="cover" viewBox="0 0 120 156" aria-hidden="true"><defs><pattern id="${p}" width="40" height="40" patternUnits="userSpaceOnUse"><svg width="40" height="40" viewBox="0 0 60 60">${d.tile}</svg></pattern><clipPath id="${p}c"><rect x="6" y="4" width="104" height="144" rx="9"/></clipPath></defs>
<rect x="11" y="9" width="104" height="144" rx="9" fill="#0002"/><rect x="9" y="7" width="104" height="143" rx="8" fill="#fffdf6" stroke="#d9d2c0"/><g clip-path="url(#${p}c)"><rect x="6" y="4" width="104" height="144" fill="${d.base}"/><rect x="6" y="4" width="104" height="144" fill="url(#${p})"/><rect x="6" y="4" width="17" height="144" fill="${d.spine}"/><rect x="23" y="4" width="2.500" height="144" fill="#0002"/><rect x="95" y="4" width="5" height="144" fill="${d.spine}"/></g>
<rect x="35" y="50" width="50" height="40" rx="6" fill="#fffdf6" stroke="${d.spine}" stroke-width="2"/><path d="M60 67q-10-6-5-11q4-3 5 1q1-4 5-1q5 5-5 11z" fill="${d.spine}"/><path d="M43 75h34M48 82h24" stroke="${d.spine}" stroke-width="2" stroke-linecap="round" opacity=".55"/></svg>`;
}
export const picker = on => `<div class="covers">${DESIGNS.map(d => `<button type="button" data-z="${d.id}" aria-pressed="${find(on).id === d.id}">${cover(d.id)}<span>${d.n}</span></button>`).join('')}</div>`;

/* 화면 색 바꾸기. '맑은 하늘'은 원래 색 그대로예요. */
const st = document.createElement('style'); document.head.append(st);
export function applyDesign(id) {
  const d = find(id), { h, a, k, g } = d, c = (l, s, x) => `oklch(${l} ${s} ${x})`, v = (n, l, m) => `--${n}:light-dark(${l},${m});`;
  const tile = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 60 60">${d.tile}</svg>`)}")`;
  st.textContent = d.id === 'sky' ? '' : `body[data-v]{${v('sky', c(.89, .06, h), c(.27, .05, h))}${v('sky2', c(.968, .02, h), c(.32, .05, h))}${v('card', '#fff', c(.27, .035, h))}${v('soft', c(.958, .018, h), c(.355, .045, h))}${v('line', c(.9, .025, h), c(.42, .045, h))}${v('face', c(.88, .06, h), c(.72, .07, h))}${v('hill', c(.8, .1, g), c(.42, .06, g))}${v('hill2', c(.72, .115, g), c(.35, .06, g))}${v('c', c(.51, k, a), c(.53, k, a))}${v('ct', c(.44, k * .9, a), c(.86, .08, a))}${v('ctint', c(.945, .035, a), c(.39, .07, a))}}
header.top,.room,.door{position:relative;isolation:isolate}header.top:before,.room:before,.door:before{content:"";position:absolute;inset:0;z-index:-1;background:${tile} 0 0/76px;opacity:.4;mask:linear-gradient(#000,transparent 300px);pointer-events:none}@media(prefers-color-scheme:dark){header.top:before,.room:before,.door:before{opacity:.16}}`;
}
