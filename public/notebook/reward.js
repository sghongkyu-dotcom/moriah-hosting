/* 달란트 보상: 출결을 제출하거나 심방을 적으면 곰이가 고맙다며 달란트를 건네요.
   장면은 tools/teacher-notebook/reward-source 에서 3D로 구운 영상이고, 화면 밖으로 쏟아지는 달란트는 여기에서 그려요.
   달란트는 모리아 타운의 선물상자(gifts/)로 보내서, 타운에 들어가면 열어 볼 수 있어요. 학생 이름은 보내지 않아요.
   받은 기록은 S.rw 에 있어요: { a 출결을 받은 주일, v { 학생: 심방을 받은 주일 }, d [날짜, 그날 심방 선물 수], m 모두에게 연락한 달, i 메시지 차례 } */
import { $, esc, im, say } from './notebook.js';

export const PAY = { gift: 100, flower: 50, garden: 300 }, DAY = 3;   // 심방 선물은 하루 세 번까지
const DIR = 'img/reward/', still = matchMedia('(prefers-reduced-motion: reduce)');
const josa = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 44032; return w + (c >= 0 && c < 11172 && c % 28 ? a : b); };
/* 고마운 말. 순서대로 돌아가며 나와요. n: 학생 이름, k: 우리 반 친구 수 */
const TALK = {
  gift: [
    ['오늘도 아이들 곁에 계셔 주셨네요', '한 명 한 명 이름을 불러 주셔서 고맙습니다.'],
    ['선생님 덕분에 따뜻한 주일이에요', '기다려 주는 선생님이 있어서 아이들이 든든해요.'],
    ['이번 주일도 수고 많으셨어요', '이제 마음 편히 쉬세요. 곰이가 작은 선물을 준비했어요.'],
    ['빈자리까지 살펴 주셔서 고마워요', '온 친구도, 못 온 친구도 선생님 마음에 있네요.'],
    ['선생님의 주일은 참 귀해요', '보이지 않는 수고를 하나님이 다 아세요.'],
  ],
  flower: [
    [n => `${josa(n, '이', '')}의 마음에 꽃이 피었어요`, '선생님이 건넨 안부가 오래 남을 거예요.'],
    ['기억해 주는 것만큼 큰 선물은 없어요', n => `${josa(n, '이', '')}도 선생님을 오래 기억할 거예요.`],
    [n => `${josa(n, '이에게', '에게')} 마음을 써 주셨네요`, '바쁜 하루 중에 시간을 내어 주셔서 고맙습니다.'],
    ['작은 안부가 큰 힘이 돼요', n => `오늘 ${josa(n, '이', '')}의 하루가 조금 더 따뜻해졌을 거예요.`],
    ['사랑을 심고 오셨네요', '물을 주는 선생님이 있어서 아이들이 자라요.'],
  ],
  garden: [
    ['우리 반 모두에게 마음이 닿았어요', (n, k) => `이번 달 ${k}명 모두에게 안부를 전하셨어요. 정말 고맙습니다.`],
    ['우리 반 정원이 활짝 피었어요', (n, k) => `친구 ${k}명이 모두 선생님의 사랑을 받았어요.`],
  ],
};

/* ---------- 받을 선물 정하기 ---------- */
const two = x => String(x).padStart(2, '0'), day = () => { const d = new Date(); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`; };
/* 연습용으로 들어 있는 가상 아이들은 장면만 보여 주고 달란트는 보내지 않아요 */
const SAM = ['소망이', '기쁨이', '다윗이', '샛별이', '이삭이', '은총이', '한별이'], real = k => !!k.r || !/^k\d$/.test(k.id) || !SAM.includes(k.n);
export const reached = (S, K) => { const m = day().slice(0, 7); return K.filter(k => S.visits.some(v => v.k === k.id && v.d.startsWith(m))); };
/* what: 'att' 출결 제출, 'visit' 심방 저장. 자료를 저장하기 전에 불러요. 받을 것이 없으면 null */
export function earn(what, { S, K, k, week, demo }) {
  const old = JSON.stringify(S.rw || {}), R = S.rw = JSON.parse(old), L = [], add = (t, n) => { L.push({ t, n, i: R.i = (R.i || 0) + 1 }); };
  if (what === 'att' && R.a !== week && K.length) { R.a = week; add('gift'); }
  if (what === 'visit') {
    const T = day(), n = R.d?.[0] === T ? R.d[1] : 0; R.v = Object.fromEntries(Object.entries(R.v || {}).filter(([, w]) => w === week));
    if (R.v[k.id] !== week && n < DAY) { R.v[k.id] = week; R.d = [T, n + 1]; add('flower', k.n); }
    if (K.length > 1 && R.m !== T.slice(0, 7) && reached(S, K).length === K.length) { R.m = T.slice(0, 7); add('garden'); }
  }
  if (!L.length) { S.rw = JSON.parse(old); return null; }
  const play = demo ? 'demo' : !(k ? real(k) : K.some(real)) || (L.some(x => x.t === 'garden') && !K.some(real)) ? 'try' : '', sum = play ? 0 : L.reduce((s, x) => s + PAY[x.t], 0);
  const gifts = []; if (!play) L.forEach(x => { for (let a = PAY[x.t]; a > 0; a -= 100) gifts.push({ a: Math.min(100, a), m: { gift: '주일마다 아이들 곁을 지켜 주셔서 고마워요', flower: '마음 써 주셔서 고마워요', garden: '우리 반 모두를 돌봐 주셔서 고마워요' }[x.t] }); });
  return { L, sum, play, gifts, undo: () => { S.rw = JSON.parse(old); }, show: () => run(L.map(x => ({ ...x, play, K: [...K], on: new Set(reached(S, K).map(k => k.id)) }))) };
}

/* ---------- 장면 ---------- */
/* at: 달란트가 화면 밖으로 쏟아지는 때(초)와 곳(그림 안의 비율), 개수. pc: 꽃잎과 색종이 색 */
const SC = {
  gift: { alt: '곰이가 선물상자를 열자 달란트가 솟아올라요', at: [[1.32, .5, .6, 26]], pc: ['#ff7f96', '#ffd257', '#6fc7b8', '#8fb4f2', '#ffffff'], end: 3.1 },
  flower: { alt: '곰이가 물을 주자 큰 꽃이 피고 달란트가 쏟아져요', at: [[1.95, .66, .42, 18]], pc: ['#ffc2d0', '#ff9db6', '#ffffff', '#ffe1e8'], petal: 1, end: 3.1 },
  garden: { alt: '밤 정원에 꽃이 피고 선물상자 세 개에서 달란트가 터져 나와요', at: [[1.2, .25, .66, 16], [1.42, .75, .66, 16], [1.66, .5, .7, 24]], pc: ['#ff7f96', '#ffd257', '#6fd7c8', '#8fb4ff', '#ffffff'], end: 3.4 },
};
const kept = {}, pre = {};
const film = t => { const v = document.createElement('video'); v.muted = v.playsInline = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.preload = 'auto'; v.tabIndex = -1; v.innerHTML = `<source src="${DIR + t}.mp4" type="video/mp4"><source src="${DIR + t}.webm" type="video/webm">`; return v; };
/* 곧 볼 것 같은 장면만 미리 받아 둬요 */
export function warm(t) { if (!t || kept[t] || still.matches || navigator.connection?.saveData) return; kept[t] = film(t); kept[t].load(); [DIR + 'coin.webp', `${DIR + t}-1.webp`].forEach(u => { if (!pre[u]) (pre[u] = new Image()).src = u; }); }
const pictures = () => (pictures.c ||= Object.assign(new Image(), { src: DIR + 'coin.webp' }));

let dlg = null, queue = [], cur = null;
function box() {
  if (dlg) return dlg; dlg = document.createElement('dialog'); dlg.id = 'rw'; dlg.setAttribute('aria-labelledby', 'rwh'); document.body.append(dlg);
  dlg.addEventListener('click', e => { if (e.target.closest('[data-rw]')) next(); });
  dlg.addEventListener('cancel', e => { e.preventDefault(); next(); });
  return dlg;
}
export function run(L) { queue.push(...L); if (!cur) { queue.back = document.activeElement; next(); } }
function next() {
  cur?.stop(); const x = queue.shift(); if (x) return play(x);
  if (!cur) return; cur = null; dlg.classList.add('bye'); setTimeout(() => { dlg.close(); dlg.innerHTML = ''; dlg.classList.remove('bye'); document.body.classList.remove('rwo'); queue.back?.isConnected && queue.back.focus({ preventScroll: true }); }, still.matches ? 0 : 220);
}
const row = x => {   // 돌봄 정원: 이번 달에 안부를 전한 친구의 자리에 꽃이 피어요
  const n = x.K.length, m = x.K.filter(k => x.on.has(k.id)).length; if (x.t === 'gift' || n < 2) return '';
  return `<div class="rwg" style="--n:${n < 9 ? n : Math.ceil(n / Math.ceil(n / 8))}"><p>이번 달 돌봄 정원 <b>${n}명 중 ${m}명</b></p><ul>${x.K.map((k, i) => { const on = x.on.has(k.id); return `<li class="${on ? 'on' : ''} ${k.n === x.n ? 'me' : ''}" style="--i:${i}"><span class="rwp">${on && k.n !== x.n ? '' : `<img class="sp" src="${DIR}s.webp" alt="">`}${on ? `<img class="fl" src="${DIR}f${i % 5}.webp" alt="">` : ''}</span>${im(k.fk)}<small>${esc(k.n)}<i>${on ? ' 안부를 전했어요' : ' 아직이에요'}</i></small></li>`; }).join('')}</ul></div>`;
};
function play(x) {
  const c = SC[x.t], T = TALK[x.t][(x.i - 1) % TALK[x.t].length].map(f => typeof f === 'function' ? f(x.n || '', x.K.length) : f), pay = PAY[x.t], d = box(), calm = still.matches;
  const note = x.play === 'demo' ? '체험판이라 달란트는 쌓이지 않아요.' : x.play ? '연습용 친구라 달란트는 쌓이지 않아요. 우리 반 친구부터 진짜로 드려요.' : `모리아 타운에 선물상자${pay > 100 ? ' ' + Math.ceil(pay / 100) + '개' : ''}로 넣어 두었어요.`;
  d.innerHTML = `<div class="rwc ${x.t}"><div class="rwv" role="img" aria-label="${c.alt}"><img src="${DIR + x.t}-${calm ? 1 : 0}.webp" alt=""></div><div class="rwt"><h2 id="rwh">${esc(T[0])}</h2><p class="rws">${esc(T[1])}</p><div class="rwn" aria-label="달란트 ${pay}개"><i class="rwi"></i><b aria-hidden="true">+<span>${calm ? pay : 0}</span></b><em aria-hidden="true">달란트</em></div><p class="rwm">${note}</p>${row(x)}<button class="go" data-rw>${queue.length ? '선물이 하나 더 있어요' : '고마워요'}</button></div></div><canvas aria-hidden="true"></canvas>`;
  document.body.classList.add('rwo'); if (!d.open) d.showModal(); d.querySelector('[data-rw]').focus({ preventScroll: true }); d.scrollTop = 0;
  const V = d.querySelector('.rwv'), N = d.querySelector('.rwn span'), card = d.querySelector('.rwc'); if (calm) { card.classList.add('up', 'full'); cur = { stop() {} }; return; }
  const v = kept[x.t] || film(x.t); kept[x.t] = null; let t0 = 0, mode = '', dead = false; const fx = spill(d.querySelector('canvas'), V, d.querySelector('.rwi'), n => { N.textContent = Math.round(pay * n); if (n >= 1) card.classList.add('full'); }, c);
  const last = () => { const g = V.querySelector('img'); g.src = `${DIR + x.t}-1.webp`; };
  const go = m => { if (mode || dead) return; mode = m; t0 = performance.now(); card.classList.add('on'); if (m === 'film') v.classList.add('on'); else { last(); c.off = c.at[0][0] - .35; } };
  v.addEventListener('playing', () => go('film'), { once: true }); v.addEventListener('ended', last, { once: true }); V.append(v); v.currentTime = 0;
  const p = v.play(); p?.catch(() => go('still'));   // 저전력 모드처럼 영상이 막히면 마지막 그림과 달란트만 보여 줘요
  const late = setTimeout(() => go('still'), 2500), hit = new Set();
  let id = requestAnimationFrame(function loop(now) {
    if (dead) return; id = requestAnimationFrame(loop);
    if (mode) { const t = mode === 'film' ? Math.max(v.currentTime, v.ended ? 9 : 0) : (now - t0) / 1000 + c.off; c.at.forEach((a, i) => { if (t >= a[0] && !hit.has(i)) { hit.add(i); card.classList.add('up'); fx.burst(a[1], a[2], a[3], c.at.reduce((s, q) => s + q[3], 0)); } }); }
    fx.draw(now);
  });
  cur = { stop() { dead = true; clearTimeout(late); cancelAnimationFrame(id); v.pause(); v.removeAttribute('src'); v.remove(); fx.stop(); } };
}

/* ---------- 그림 밖으로 쏟아지는 달란트 ----------
   상자에서 솟아 → 화면 앞으로 커졌다가 → 숫자로 빨려 들어가면서 달란트가 하나씩 올라가요 */
function spill(cv, V, goal, count, c) {
  const g = cv.getContext('2d'), P = [], F = [], G = [], R = Math.random, S = pictures(); let W, H, k, prev = 0, got = 0, all = 0, ring = 0;
  const fit = () => { k = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * k; cv.height = H * k; }; fit(); addEventListener('resize', fit);
  const glow = document.createElement('canvas'); glow.width = glow.height = 64; { const q = glow.getContext('2d'), r = q.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,240,180,1)'); r.addColorStop(.3, 'rgba(255,206,92,.55)'); r.addColorStop(1, 'rgba(255,190,60,0)'); q.fillStyle = r; q.fillRect(0, 0, 64, 64); }
  const star = (x, y, r, a, o) => { g.save(); g.translate(x, y); g.rotate(a); g.globalAlpha = o; g.fillStyle = '#fff8dc'; g.beginPath(); for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4, l = i % 2 ? r * .16 : r; g.lineTo(Math.cos(q) * l, Math.sin(q) * l); } g.fill(); g.restore(); };
  const E = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
  return {
    burst(ax, ay, n, total) {
      const b = V.getBoundingClientRect(), x = b.left + b.width * ax, y = b.top + b.height * ay, u = Math.min(1.25, Math.max(.8, b.width / 400)); all = total; G.push({ x, y, t: 0, r: b.width * .9 });
      for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (R() - .5) * 2.1, s = (430 + R() * 560) * u; P.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, z: .35, vz: .5 + R() * .75, f: R() * 24, w: (14 + R() * 22) * (R() < .5 ? -1 : 1), r: (13 + R() * 8) * u, a: (R() - .5) * 1.2, va: (R() - .5) * 3, t: -i * .012, hold: .82 + R() * .55 + i * .022 }); }
      for (let i = 0; i < n * 2.2; i++) { const a = -Math.PI / 2 + (R() - .5) * 2.6, s = (260 + R() * 680) * u; F.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, s: (4 + R() * 6) * u, a: R() * 6, w: (R() - .5) * 9, p: R() * 6, c: c.pc[i % c.pc.length], t: 0, l: 2.6 + R() * 1.6 }); }
    },
    draw(now) {
      const dt = Math.min(.034, (now - (prev || now)) / 1000); prev = now; g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H);
      g.globalCompositeOperation = 'lighter'; for (let i = G.length; i--;) { const q = G[i]; q.t += dt; const o = Math.max(0, 1 - q.t / .7); if (!o) { G.splice(i, 1); continue; } g.globalAlpha = o * .8; const r = q.r * (.35 + .65 * (1 - o)); g.drawImage(glow, q.x - r, q.y - r, r * 2, r * 2); } g.globalCompositeOperation = 'source-over';
      for (let i = F.length; i--;) { const q = F[i]; q.t += dt; if (q.t > q.l || q.y > H + 20) { F.splice(i, 1); continue; } const e = Math.exp(-2.4 * dt); q.vx *= e; q.vy = q.vy * e + 250 * dt; q.x += (q.vx + Math.sin(q.t * 3 + q.p) * 34) * dt; q.y += q.vy * dt; q.a += q.w * dt; g.save(); g.translate(q.x, q.y); g.rotate(q.a); g.scale(1, Math.cos(q.t * 6 + q.p)); g.globalAlpha = Math.min(1, (q.l - q.t) * 1.6); g.fillStyle = q.c; if (c.petal) { g.beginPath(); g.ellipse(0, 0, q.s, q.s * .62, 0, 0, 7); g.fill(); } else g.fillRect(-q.s * .8, -q.s * .45, q.s * 1.6, q.s * .9); g.restore(); }
      const b = goal.getBoundingClientRect(), gx = b.left + b.width / 2, gy = b.top + b.height / 2;
      P.sort((a, b) => a.z - b.z);
      for (let i = P.length; i--;) if (P[i].done) { P.splice(i, 1); }
      for (const q of P) {
        q.t += dt; if (q.t < 0) continue; q.f = (q.f + q.w * dt + 48) % 24; let x, y, s, o = 1;
        if (q.t < q.hold) { q.vy += 1050 * dt; q.vx *= Math.exp(-.7 * dt); q.x += q.vx * dt; q.y += q.vy * dt; q.z = Math.min(1.7, q.z + q.vz * dt * 1.6); q.a += q.va * dt; if (q.x < 14 || q.x > W - 14) { q.vx *= -.6; q.x = Math.max(14, Math.min(W - 14, q.x)); } if (q.y > H - 16) { q.y = H - 16; q.vy *= -.45; } x = q.x; y = q.y; s = q.z; q.sx = x; q.sy = y; q.sz = s; }
        else { const t = Math.min(1, (q.t - q.hold) / .52), e = E(t), mx = (q.sx + gx) / 2 + (q.sx < gx ? -1 : 1) * 60, my = Math.min(q.sy, gy) - 70; x = (1 - e) ** 2 * q.sx + 2 * e * (1 - e) * mx + e * e * gx; y = (1 - e) ** 2 * q.sy + 2 * e * (1 - e) * my + e * e * gy; s = q.sz + (.8 - q.sz) * e; o = t > .94 ? (1 - t) / .06 : 1; g.globalCompositeOperation = 'lighter'; g.globalAlpha = .5 * o; const r = q.r * s * 1.7; g.drawImage(glow, x - r, y - r, r * 2, r * 2); g.globalCompositeOperation = 'source-over';
          if (t >= 1) { q.done = 1; got++; ring = 1; count(got / all); goal.animate([{ transform: 'scale(1.28)' }, { transform: 'none' }], { duration: 200, easing: 'ease-out' }); } }
        const r = q.r * s; if (S.complete && S.naturalWidth) { g.save(); g.globalAlpha = o; g.translate(x, y); g.rotate(q.a); const n = q.f | 0; g.drawImage(S, n % 6 * 144, (n / 6 | 0) * 144, 144, 144, -r, -r, r * 2, r * 2); g.restore(); const h = Math.abs(Math.cos(q.f / 24 * 2 * Math.PI)); if (h > .97) star(x - r * .4, y - r * .45, r * .55, q.t, .9 * o); }
      }
      if (ring > 0) { ring = Math.max(0, ring - dt * 3.2); g.globalAlpha = ring * .8; g.strokeStyle = '#ffd257'; g.lineWidth = 3 * ring + .5; g.beginPath(); g.arc(gx, gy, 20 + 26 * (1 - ring), 0, 7); g.stroke(); for (let i = 0; i < 6; i++) { const a = i * 1.047 + .4, l = 24 + 26 * (1 - ring); star(gx + Math.cos(a) * l, gy + Math.sin(a) * l, 7 * ring, a, ring); } }
      g.globalAlpha = 1;
    },
    stop() { removeEventListener('resize', fit); },
  };
}
