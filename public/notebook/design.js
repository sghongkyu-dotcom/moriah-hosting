/* 교사 수첩 디자인: 표지 그림, 속지 색, 고르는 화면.
   표지 사진 img/nb-*.webp 는 tools/teacher-notebook/cover-source/render.cjs 가 아래 그림(art)으로 구워요.
   고른 디자인은 profile/<uid>/nb 에 저장해서 어느 기기에서나 똑같이 보여요. */
const R = n => Math.round(n * 10) / 10, rad = a => a * Math.PI / 180;
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const P = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`, L = (d, c, w, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const C = (x, y, r, f, o = '') => `<circle cx="${R(x)}" cy="${R(y)}" r="${R(r)}" fill="${f}" ${o}/>`;
const at = (x, y, a, s, h) => `<g transform="translate(${R(x)} ${R(y)}) rotate(${R(a)}) scale(${R(s * 100) / 100})">${h}</g>`;
const bez = ([a, b, c, d], t) => { const u = 1 - t, f = i => u * u * u * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t * t * t * d[i], g = i => 3 * u * u * (b[i] - a[i]) + 6 * u * t * (c[i] - b[i]) + 3 * t * t * (d[i] - c[i]); return [f(0), f(1), Math.atan2(g(1), g(0)) * 180 / Math.PI]; };
const line = p => `M${p[0]}C${p[1]} ${p[2]} ${p[3]}`;
/* 잎: 밝은 반쪽과 그늘진 반쪽, 가운데 잎맥 */
const leaf = (l, w, a, b, v) => P(`M0 0C${l * .25} ${-w} ${l * .7} ${-w * .9} ${l} 0C${l * .7} ${w * .9} ${l * .25} ${w} 0 0z`, a) + P(`M0 0C${l * .25} ${w} ${l * .7} ${w * .9} ${l} 0C${l * .6} ${w * .12} ${l * .3} ${w * .1} 0 0z`, b) + (v ? L(`M2 0Q${l * .5} ${w * .12} ${l * .86} 0`, v, .7) : '');
const sprig = (p, n, l, w, cs, stem, t0 = .08) => { let h = L(line(p), stem, 1.6); for (let i = 0; i < n; i++) { const t = t0 + (1 - t0) * i / (n - 1), [x, y, a] = bez(p, t), k = 1 - .45 * t, c = cs[i % cs.length], s = i % 2 ? 1 : -1; h += at(x, y, i === n - 1 ? a : a + s * (48 - 16 * t + rnd() * 8), 1, leaf(l * k, w * k, c[0], c[1], stem)); } return h; };
const blossom = (a, b, m) => [0, 72, 144, 216, 288].map(r => `<g transform="rotate(${r})">${P('M0 0C-10-3-13-15-4.500-20.500Q-1.500-21 0-18.500Q1.500-21 4.500-20.500C13-15 10-3 0 0z', a)}${P('M0 0C-3-5-3-10 0-14C3-10 3-5 0 0z', b)}</g>`).join('') + [18, 60, 105, 150, 195, 240, 285, 330].map(r => { const x = Math.cos(rad(r)) * 7.500, y = Math.sin(rad(r)) * 7.500; return L(`M0 0L${R(x)} ${R(y)}`, m, .6) + C(x, y, 1.1, m); }).join('') + C(0, 0, 1.800, m);
const petal = (a, b) => P('M0 0C-7-3-8-12-3-15L0-13L3-15C8-12 7-3 0 0z', a) + P('M0 0C2-4 3-8 1-12L3-15C8-12 7-3 0 0z', b);
const star = (r, c) => P(`M0 ${-r}Q${r * .1} ${-r * .1} ${r} 0Q${r * .1} ${r * .1} 0 ${r}Q${-r * .1} ${r * .1} ${-r} 0Q${-r * .1} ${-r * .1} 0 ${-r}z`, c);
const FO = '#c9a25a';   // 금박. 표지 사진을 구울 때는 진짜 금속처럼 반짝여요

/* 그림판은 300×400. h 가 참이면 수첩을 열었을 때 맨 위에 쓰는 그림이에요 */
const ART = {
  sky: hero => { let h = C(196, 214, 92, '#e9b48a', 'opacity=".28"') + C(196, 214, 66, '#f3cfa2'); for (let i = 0; i < 6; i++) h += `<circle cx="196" cy="214" r="${84 + i * 17}" fill="none" stroke="${FO}" stroke-width="${R(1.5 - i * .17)}"/>`;
    const bird = L('M62 120q9-9 16 0q8-9 17-1M100 96q7-7 12 0q6-7 13-1M44 92q5-5 9 0q5-5 10-1', '#f4e6d2', 1.700); if (hero) return h + bird;
    return h + P('M0 262C50 236 96 242 146 256S250 232 300 246V400H0z', '#7f9fb6') + P('M0 300C64 262 112 286 166 294S258 268 300 280V400H0z', '#466a88') + P('M0 330C40 330 92 308 150 330S262 336 300 312V400H0z', '#2f506d') + P('M0 372C70 344 150 380 300 350V400H0z', '#213c55') + bird; },
  cherry: () => { seed = 11; const b = [[330, 30], [236, 84], [150, 130], [40, 318]], b2 = [[214, 103], [176, 104], [128, 118], [66, 150]], b3 = [[148, 162], [182, 196], [204, 236], [196, 300]], b4 = [[96, 232], [120, 252], [130, 276], [128, 304]], y = ['#c98d7e', '#b37468'];
    let h = L(line(b), '#6f423e', 5.500) + L(line(b), '#9a655c', 1.800) + [b2, b3, b4].map(p => L(line(p), '#6f423e', 2.600)).join('');
    [[b, .24, 40, y], [b, .5, 230, y], [b2, .3, 235, y], [b3, .3, 20, y], [b, .84, 200, y], [b4, .5, 10, y]].forEach(([p, t, a, c]) => { const [u, v] = bez(p, t); h += at(u, v, a, 1, leaf(24, 5, c[0], c[1])); });
    [[b2, .55, -70], [b2, .72, 110], [b3, .72, 20], [b, .99, 60], [b4, 1, 90], [b, .62, 160]].forEach(([p, t, a]) => { const [u, v] = bez(p, t); h += at(u, v, a, 1, L('M0 0L13 0', '#8d5a52', 1.300) + `<ellipse cx="18" rx="7" ry="5.500" fill="#dd8f97"/><ellipse cx="19" cy="-1.500" rx="5" ry="3" fill="#f2bcc0"/>`); });
    [[b, .1, 1.150, 0], [b, .2, .8, 2], [b, .4, 1.550, 0], [b, .49, .85, 2], [b, .74, 1.200, 1], [b, .93, .85, 0], [b2, 1, 1.100, 0], [b3, .5, .8, 2], [b3, 1, 1.400, 0], [b3, .84, .8, 1]].forEach(([p, t, s, c]) => { const [u, v] = bez(p, t); h += at(u, v, rnd() * 72, s, blossom(['#fffaf6', '#fbe6e3', '#f4cbcc'][c], ['#f3bcc0', '#eeb0b5', '#e39da5'][c], FO)); });
    [[84, 362, 30], [236, 214, 120], [246, 346, 200], [150, 374, 60], [268, 262, 300], [40, 226, 80]].forEach(([x, y, a]) => { h += at(x, y, a, .9, petal('#fff3f0', '#f0bcbf')); }); return h; },
  olive: () => { seed = 5; const p = [[40, 392], [70, 280], [130, 170], [250, 48]], q = [[118, 226], [170, 226], [226, 206], [272, 160]], r = [[84, 296], [60, 230], [40, 190], [52, 120]], c = [['#c3cda6', '#9aab80'], ['#e4e3c6', '#bcc4a0'], ['#a3b58c', '#7f946d']];
    let h = sprig(r, 9, 52, 9, c, FO) + sprig(q, 9, 54, 9.500, c, FO) + sprig(p, 17, 66, 11, c, FO, .12);
    [[150, 196, 0], [168, 214, 20], [104, 262, -10], [212, 112, 10], [198, 236, 14], [58, 208, 0]].forEach(([x, y, a]) => { h += at(x, y, a, 1, L('M0-16Q2-10 0-7', FO, 1.200) + `<ellipse cy="3" rx="8" ry="10.500" fill="#2c3527"/><path d="M-4-2Q-3-6 1-6" stroke="#8b9a78" stroke-width="1.800" fill="none" stroke-linecap="round"/>`); }); return h; },
  night: () => { seed = 21; let h = ''; for (let i = 0; i < 8; i++) { const r = 74 + i * 24, a = rnd() * 40 + 40, b = a + 50 + rnd() * 60, x = t => R(206 + Math.cos(rad(t)) * r), y = t => R(118 + Math.sin(rad(t)) * r); h += L(`M${x(a)} ${y(a)}A${r} ${r} 0 0 1 ${x(b)} ${y(b)}`, i % 3 ? '#5b6b9d' : FO, i % 3 ? .9 : 1.200); }
    h += P('M206 62a56 56 0 1 0 50 82a46 46 0 1 1-50-82z', FO); for (let i = 0; i < 46; i++) h += C(rnd() * 300, 80 + rnd() * 220, .5 + rnd() * 1.100, i % 4 ? '#c8d0ec' : FO);
    [[58, 176, 10], [112, 142, 7], [268, 226, 8], [40, 232, 6], [270, 44, 6], [176, 262, 10]].forEach(([x, y, r]) => { h += at(x, y, 0, 1, star(r, FO)); });
    return h + P('M0 330C40 300 74 316 112 300S190 330 226 306S276 318 300 300V400H0z', '#2b3862') + P('M0 366C60 334 130 362 180 346S270 358 300 340V400H0z', '#141c36'); },
  lemon: () => { seed = 9; const g = [['#5e7f4e', '#466640'], ['#7d9a5c', '#5e7f4e'], ['#3f5f42', '#2f4b36']], p = [[320, 30], [240, 60], [170, 110], [120, 230]], q = [[214, 86], [250, 150], [256, 220], [226, 306]], r = [[170, 124], [120, 100], [80, 100], [36, 126]];
    const lem = '<path d="M-32 0C-32-20-16-27 2-26C18-25 28-16 33-7C40-6 43-2 42 2C40 7 35 8 31 9C24 21 12 27-2 26C-18 25-32 17-32 0z" fill="#f2c230"/><path d="M-32 0C-32 17-18 25-2 26C12 27 24 21 31 9C35 8 40 7 42 2C30 6 22 14 4 15C-14 16-26 10-32 0z" fill="#d99f1c"/><path d="M-20-9C-14-18-4-20 6-19" stroke="#fbe58c" stroke-width="4.500" fill="none" stroke-linecap="round"/>';
    let h = sprig(r, 8, 58, 15, g, '#7a6a3e') + sprig(q, 9, 62, 16, g, '#7a6a3e') + sprig(p, 10, 72, 18, g, '#7a6a3e', .02);
    h += at(116, 262, 78, 1.250, lem) + at(212, 322, 96, 1.100, lem) + at(214, 170, 70, 1.150, lem) + at(44, 156, 110, .95, lem);
    [[158, 128, 1], [128, 86, .8], [262, 112, .9], [176, 236, .75]].forEach(([x, y, s]) => { h += at(x, y, rnd() * 60, s, blossom('#fffdf4', '#eee7cf', '#d99f1c')); }); return h; },
  lavender: () => { seed = 13; let h = ''; const T = [[46, 168, -14], [88, 116, -8], [134, 142, -3], [178, 74, 3], [220, 122, 8], [260, 176, 14], [112, 208, -6], [198, 200, 6]];
    T.forEach(([x, y, a], k) => { const p = [[150 + (x - 150) * .16, 420], [150 + (x - 150) * .3, 330], [x - a * .4, y + 150], [x, y]]; h += L(line(p), '#5f7a63', 1.800); if (k % 2) { const [u, v, w] = bez(p, .45); h += at(u, v, w - 24, 1, leaf(54, 5, '#86a084', '#6a866c')); h += at(u, v + 12, w + 24, 1, leaf(48, 5, '#9fb596', '#86a084')); }
      for (let i = 0; i < 11; i++) { const [u, v, w] = bez(p, 1 - i * .035), s = (.5 + Math.min(i, 7) * .09) * (i === 8 ? .5 : 1); [-1, 0, 1].forEach(j => { h += at(u + j * 5.500 * s, v, w + 90 + j * 34, s * 1.150, P('M0 5C-6 1-5-8 0-11C5-8 6 1 0 5z', ['#e6defa', '#c3b2ea', '#f4effe', '#6f5a9e'][(i + j + k + 5) % 4])); }); } });
    return h + L('M112 330Q150 346 190 330', FO, 3) + L('M150 338q-30-22-34-2q4 14 34 2q30-22 34-2q-4 14-34 2M150 338q-8 22-20 34M150 338q8 22 20 34', FO, 2); },
  wine: h0 => { let h = ''; const w = 58, fr = (i, sw) => L(`M${i + w * .4} ${i}H${300 - i - w * .4}Q${300 - i - w * .4} ${i + w * .4} ${300 - i} ${i + w * .4}V${400 - i - w * .4}Q${300 - i - w * .4} ${400 - i - w * .4} ${300 - i - w * .4} ${400 - i}H${i + w * .4}Q${i + w * .4} ${400 - i - w * .4} ${i} ${400 - i - w * .4}V${i + w * .4}Q${i + w * .4} ${i + w * .4} ${i + w * .4} ${i}z`, FO, sw);
    if (!h0) h += fr(20, 2.200) + fr(28, .8) + [[36, 36], [264, 36], [36, 364], [264, 364]].map(([x, y]) => at(x, y, 45, 1, star(8, FO))).join('');
    const g = [[FO, FO]]; [1, -1].forEach(s => { h += `<g transform="translate(150 176) scale(${s} 1)">${sprig([[4, 74], [52, 68], [78, 16], [52, -50]], 13, 27, 6, g, FO, .1)}</g>`; });
    return h + P('M146 134h8v24h20v8h-20v44h-8v-44h-20v-8h20z', FO) + C(150, 254, 3.500, FO); },
  arch: () => { const A = (x, y, r, w, c) => L(`M${x - r} ${y + 400}V${y}a${r} ${r} 0 0 1 ${2 * r} 0V${y + 400}`, c, w);
    return C(214, 92, 44, '#d9a441') + A(196, 236, 86, 22, '#b9583c') + A(196, 236, 63, 22, '#dd9c80') + A(196, 236, 40, 22, '#f3dfca') + P('M181 640V236a15 15 0 0 1 30 0V640z', '#2f5f5d') + A(62, 304, 50, 18, '#2f5f5d') + A(62, 304, 31, 18, '#7fa39a') + P('M41 640V304a21 21 0 0 1 42 0V640z', '#e2b95c') + L('M28 132q10-10 20 0t20 0t20 0M28 146q10-10 20 0t20 0t20 0', '#2f5f5d', 2.200); },
};

/* 캘린더의 달마다 다른 풍경은 scene.js 에 있어요 */
export const kit = { R, P, L, C, at, leaf, blossom, petal, star, line, bez };

/* hv 수첩 맨 위에 보일 그림 부분, cov 표지 색, fl 화면에 깔 표지 색(글자가 잘 보이게 조금 진하게), on 표지 위 글자, a 강조 색(색상·진하기), p 속지 색상, mat 표지 재질, tt 표지 글자 자리 */
export const DESIGNS = [
  { id: 'sky', hv: '0 34 300 196', n: '새벽 하늘', cov: '#5d809c', fl: '#4c6f8b', on: '#fff', ov: '#456780', a: [246, .085], p: 85, mat: 'linen', tt: [30, 52] },
  { id: 'cherry', hv: '0 6 300 250', n: '벚꽃 가지', cov: '#e8c4c0', on: '#4f2630', ov: '#ddb1ad', a: [10, .12], p: 45, mat: 'linen', tt: [30, 52], dk: '#5b3239' },
  { id: 'olive', hv: '0 40 300 255', n: '올리브', cov: '#4c5d48', on: '#fff', ov: '#3c4b39', a: [142, .075], p: 100, mat: 'linen', tt: [30, 52] },
  { id: 'night', hv: '0 44 300 235', n: '별밤', cov: '#212c50', on: '#fff', ov: '#182141', a: [272, .1], p: 85, mat: 'leather', tt: [30, 52] },
  { id: 'lemon', hv: '0 24 300 255', n: '레몬 나무', cov: '#efe0b4', on: '#2f4030', ov: '#e4d199', a: [148, .08], p: 95, mat: 'linen', tt: [30, 52], dk: '#4b4a2b' },
  { id: 'lavender', hv: '0 60 300 300', n: '라벤더', cov: '#8c82ae', fl: '#6c6292', on: '#fff', ov: '#6d6391', a: [298, .1], p: 75, mat: 'linen', tt: [30, 52] },
  { id: 'wine', hv: '46 92 208 180', n: '클래식 가죽', cov: '#5e2331', on: '#fff', ov: '#4a1925', a: [12, .12], p: 75, mat: 'leather', tt: [150, 296] },
  { id: 'arch', hv: '0 40 300 300', n: '모던 아치', cov: '#e9dfd0', on: '#2b3a39', ov: '#dccfbb', a: [40, .12], p: 80, mat: 'linen', tt: [30, 52], dk: '#4a4037' },
];
const find = id => DESIGNS.find(d => d.id === id) || DESIGNS[0];
export const art = (id, hero) => ART[find(id).id](hero);
export const cover = id => `<img class="cover" src="img/nb-${find(id).id}.webp" alt="" width="360" height="470">`;
export const picker = on => `<div class="covers">${DESIGNS.map(d => `<button type="button" data-z="${d.id}" aria-pressed="${find(on).id === d.id}">${cover(d.id)}<span>${d.n}</span></button>`).join('')}</div>`;

const st = document.createElement('style'); document.head.append(st);
export function applyDesign(id) {
  const d = id.cov ? id : find(id), [h, k] = d.a, c = (l, s, x) => `oklch(${l} ${s} ${x})`, v = (n, l, m) => `--${n}:light-dark(${l},${m});`;
  st.textContent = `body[data-v]{${v('cov', d.fl || d.cov, d.dk || d.ov)}${v('ov', d.ov, d.dk ? c(.27, .03, h) : c(.24, .035, h))}${v('on', d.on, '#fff')}${v('sky2', c(.985, .008, d.p), c(.215, .012, h))}${v('card', c(.998, .003, d.p), c(.255, .015, h))}${v('soft', c(.955, .012, d.p), c(.32, .02, h))}${v('line', c(.885, .016, d.p), c(.4, .022, h))}${v('face', c(.915, .03, h), c(.62, .04, h))}${v('ink', c(.27, .025, h), c(.95, .008, d.p))}${v('mute', c(.48, .02, h), c(.77, .015, d.p))}${v('c', c(.44, k, h), c(.52, k, h))}${v('ct', c(.41, k, h), c(.85, .07, h))}${v('ctint', c(.948, .018, h), c(.36, .05, h))}}`;
  document.querySelectorAll('.art').forEach(e => { if (d.hv) e.setAttribute('viewBox', d.hv); e.innerHTML = d.hv ? art(d.id, 1) : ''; });   // 풍경 테마(themes.js)는 그림을 따로 깔아요
}
