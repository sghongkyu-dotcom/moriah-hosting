// v446: 까치고개 장애물 달리기 — 규칙만 모은 파일 (화면 · 통신 없음, 그래서 따로 시험할 수 있어요)
// 거리 s: 사당역 출발선 0 → 모리아홀 결승선 LEN (m) · 옆 l: 길 가운데 0, 왼쪽(가게 쪽) -, 오른쪽(큰길 쪽) + (m)
// 장애물 자리와 움직임은 '대회 번호(seed)'와 '출발한 뒤 지난 시간(t)'만으로 정해져서 모두에게 똑같아요.
export const LEN = 740, HALF = 2.9;
export const P = { run: 7.2, sprint: 10.8, tired: 4.4, trip: 1.6, acc: 7, side: 4.6, jump: 6.5, g: 20, tripT: 1.3, safeT: 2, tiredT: 2.6 };
export const ZONES = [
  { a: 0, b: 150, n: '사당역 앞', d: '라바콘과 공사 가림막을 좌우로 피해요' },
  { a: 150, b: 462, n: '까치고개 오르막', d: '허들을 넘고, 굴러오는 눈덩이와 드럼통을 피해요' },
  { a: 462, b: 505, n: '고개 정상', d: '양쪽 급수대에서 물을 마시면 체력이 차요' },
  { a: 505, b: 662, n: '모리아홀 내리막', d: '빙판에서 전력 질주하면 미끄러져요 · 떨어지는 선물 상자를 조심해요' },
  { a: 662, b: LEN, n: '모리아홀 앞', d: '마지막 허들을 넘고 결승선까지 달려요' }];
export const zoneAt = s => ZONES.find(z => s < z.b) || ZONES[ZONES.length - 1];

export function rand(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const hash = (seed, k) => rand((seed ^ Math.imul(k + 1, 2654435761)) >>> 0)();

/* 코스 만들기 — 막는 것(box): [l0, l1] 폭과 높이 h. 높이 1m 이상은 못 넘고 피해야 해요 */
export function makeCourse(seed) {
  const R = rand(seed), box = [], ice = [], gifts = [], rolls = [], forks = [], water = [];
  const put = (k, s, l0, l1, h) => box.push({ i: box.length, k, s, l0, l1, h });
  // ① 사당역 앞: 가림막(한쪽을 막음)과 라바콘 줄을 번갈아
  let side = R() < 0.5 ? -1 : 1;
  for (let s = 26, n = 0; s < 146; s += 13 + R() * 4, n++) {
    if (n % 2 === 0) { const w = 2.5 + R() * 1.1; side = -side; side < 0 ? put('board', s, -HALF - 0.3, -HALF + w, 1.2) : put('board', s, HALF - w, HALF + 0.3, 1.2); }
    else { const gap = -1.9 + R() * 3.8; for (let l = -2.6; l <= 2.61; l += 0.87) if (Math.abs(l - gap) > 0.95) put('cone', s + (R() - 0.5) * 0.8, l - 0.2, l + 0.2, 0.62); }
  }
  // ② 오르막: 허들 · 갈림길(왼쪽은 빠르지만 허들, 오른쪽은 눈길이라 느리지만 안전)
  const f1 = 262 + Math.round(R() * 20), f2 = 566 + Math.round(R() * 10);
  forks.push({ a: f1, b: f1 + 56, slow: 0.86 }, { a: f2, b: f2 + 44, slow: 0.88 });
  const inFork = (s, m = 5) => forks.some(f => s > f.a - m && s < f.b + m);
  for (let s = 166; s < 452; s += 15 + R() * 6) { if (inFork(s)) continue; const full = R() < 0.45; if (full) put('hurdle', s, -HALF - 0.1, HALF + 0.1, 0.55); else { const o = R() < 0.5 ? -1 : 1; o < 0 ? put('hurdle', s, -HALF - 0.1, 0.7, 0.55) : put('hurdle', s, -0.7, HALF + 0.1, 0.55); } }
  for (const f of forks) for (let s = f.a + 9; s < f.b - 3; s += 11.5) put('hurdle', s, -HALF - 0.1, -0.15, 0.55);
  // 굴러 내려오는 눈덩이 · 드럼통 (정상에서 6초 남짓마다 하나씩)
  rolls.push({ s0: 458, s1: 172, v: 6.2, P: 6.4, off: 3 + R() * 2, r: 0.52 });
  // ③ 정상 급수대: 양쪽 길가
  water.push({ a: 474, b: 484, side: -1 }, { a: 474, b: 484, side: 1 });
  // ④ 내리막: 빙판 · 까치가 떨어뜨리는 선물 상자
  for (let s = 514; s < 655; s += 21 + R() * 6) { if (inFork(s + 4, 9)) continue; const c = -1.3 + R() * 2.6, w = 1.5 + R() * 0.8; ice.push({ a: s, b: s + 9, l0: clamp(c - w, -HALF - 0.2, HALF), l1: clamp(c + w, -HALF, HALF + 0.2) }); }
  for (let s = 526; s < 656; s += 12 + R() * 4) { if (inFork(s, 2)) continue; gifts.push({ i: gifts.length, s, P: 3.4 + R() * 0.8, off: R() * 3 }); }
  // ⑤ 모리아홀 앞 마지막 허들 셋
  for (const s of [676, 692, 708]) put('hurdle', s + R() * 3, -HALF - 0.1, HALF + 0.1, 0.55);
  box.sort((a, b) => a.s - b.s); box.forEach((b, i) => b.i = i);
  return { seed, box, ice, gifts, rolls, forks, water };
}
/* t초에 길 위에 있는 굴러오는 것들 */
export function rollsAt(C, t, out = []) {
  out.length = 0; let n = 0;
  for (const q of C.rolls) { const T = (q.s0 - q.s1) / q.v, k1 = Math.floor((t - q.off) / q.P), k0 = Math.max(-6, Math.ceil((t - q.off - T) / q.P)); for (let k = k0; k <= k1; k++) { const u = t - q.off - k * q.P, h = hash(C.seed, k + 50); out.push({ id: n * 1000 + k, s: q.s0 - q.v * u, l: clamp(-2.3 + h * 4.6 + Math.sin(u * 0.9 + h * 9) * 0.45, -2.4, 2.4), r: q.r, drum: ((k % 2) + 2) % 2 === 1 }); } n++; }
  return out;
}
/* 선물 상자: 1.1초 동안 그림자로 알려 주고 떨어진 뒤 1.3초 머물러요. y<0 이면 지금은 없음 */
export function giftAt(C, g, t) { const u = t - g.off, k = Math.floor(u / g.P), w = u - k * g.P; const l = -2.2 + hash(C.seed + g.i * 97, k + 9) * 4.4; if (t < 0 || w > 2.4) return { l, y: -1, w, k }; return { l, y: w < 1.1 ? 8 * (1 - (w / 1.1) ** 2) : 0, w, k }; }

export function makeRunner() { return { s: 0, l: 0, y: 0, vy: 0, v: 0, vl: 0, sta: 100, tired: 0, trip: 0, safe: 0, iceT: 0, sipT: 0, sip: 0, ft: 0, hits: 0, nice: 0, ev: [], air: false, jumps: 0 }; }
const RT = [];
/* 한 걸음 (dt는 1/60초 정도로 잘게) · inp: { x: -1~1, sprint, jump, slow } · grade(s): 그 자리의 기울기(오르막 +) */
export function step(r, inp, dt, t, C, grade) {
  if (r.ft || t < 0) return r;
  const g = grade(r.s), up = Math.max(0, g), down = Math.max(0, -g), s0 = r.s, onIce = !r.air && C.ice.some(q => r.s > q.a && r.s < q.b && r.l > q.l0 && r.l < q.l1);
  r.trip = Math.max(0, r.trip - dt); r.safe = Math.max(0, r.safe - dt); r.tired = Math.max(0, r.tired - dt); r.sipT = Math.max(0, r.sipT - dt);
  const go = inp.sprint && r.tired <= 0 && r.trip <= 0 && r.sta > 0;
  // 체력
  if (go) { r.sta -= 15 * (1 + up * 9) * (1 - down * 4) * dt; if (r.sta <= 0) { r.sta = 0; r.tired = P.tiredT; r.ev.push('tired'); } }
  else r.sta = Math.min(100, r.sta + (up > 0.02 ? 4.5 : down > 0.02 ? 8.5 : 6.5) * (r.tired > 0 ? 1.4 : 1) * dt);
  // 빠르기
  const fork = C.forks.find(f => r.s > f.a && r.s < f.b), slowLane = fork && r.l > 0 ? fork.slow : 1;
  let want = r.trip > 0 ? P.trip : r.tired > 0 ? P.tired : go ? P.sprint : inp.slow ? 3.4 : P.run;
  if (r.trip <= 0) want *= (1 - up * 3 + down * 1.6) * slowLane * (r.sipT > 0 ? 0.72 : 1);
  r.v += clamp(want - r.v, -(onIce ? 3 : 14) * dt, P.acc * dt);
  // 옆으로 (빙판에서는 잘 안 듣고, 공중에서는 조금만)
  const k = 1 - Math.exp(-(onIce ? 1.1 : r.air ? 3 : 12) * dt); r.vl += ((r.trip > 0 ? 0 : clamp(inp.x, -1, 1) * P.side) - r.vl) * k;
  const l0 = r.l; r.l += r.vl * dt; if (Math.abs(r.l) > HALF) { r.l = Math.sign(r.l) * HALF; r.vl = 0; }
  if (fork && r.s > fork.a + 0.5 && l0 * r.l <= 0) { r.l = l0 >= 0 ? 0.02 : -0.02; r.vl = 0; }   // 갈림길 가운데 울타리
  if (fork && Math.abs(r.l) < 0.3) r.l = r.l < 0 ? -0.3 : 0.3;
  // 점프
  if (inp.jump && !r.air && r.trip <= 0) { r.air = true; r.vy = P.jump; r.sta = Math.max(0, r.sta - 2.5); r.jumps++; r.ev.push('jump'); }
  if (r.air) { r.vy -= P.g * dt; r.y += r.vy * dt; if (r.y <= 0) { r.y = 0; r.vy = 0; r.air = false; r.ev.push('land'); } }
  r.s += r.v * dt;
  // 빙판에서 전력 질주하면 미끄러짐
  r.iceT = onIce && go ? r.iceT + dt : 0;
  const hit = (why, i) => { if (r.safe > 0) return; r.trip = P.tripT; r.safe = P.safeT; r.v = Math.min(r.v, 2.4); r.hits++; r.iceT = 0; r.ev.push('hit', why, i); };
  if (r.iceT > 0.3) hit('ice', -1);
  // 서 있는 장애물: 지나가는 순간 한 번만 판정
  for (const b of C.box) { if (b.s <= s0) continue; if (b.s > r.s) break; if (r.l > b.l0 - 0.22 && r.l < b.l1 + 0.22) { if (r.y < b.h) hit(b.k, b.i); else if (b.k === 'hurdle' && Math.abs(r.vy) < 2.3) { r.sta = Math.min(100, r.sta + 7); r.nice++; r.ev.push('nice'); } } }   // 가장 높이 떴을 때 넘으면 '깔끔!' 체력 +7
  // 굴러오는 것
  if (r.s > 165 && r.s < 465) for (const q of rollsAt(C, t, RT)) if (Math.abs(q.s - r.s) < q.r + 0.2 && Math.abs(q.l - r.l) < q.r + 0.18 && r.y < q.r * 1.5) hit(q.drum ? 'drum' : 'ball', q.id);
  // 선물 상자
  if (r.s > 515 && r.s < 662) for (const q of C.gifts) if (Math.abs(q.s - r.s) < 0.6) { const a = giftAt(C, q, t); if (a.y >= 0 && a.y < 1.4 && Math.abs(a.l - r.l) < 0.62 && r.y < a.y + 0.55) hit('gift', q.i); }
  // 급수대: 길가 1.2m 안을 지나가면 한 번 마심
  if (!r.sip && C.water.some(q => r.s > q.a && r.s < q.b && r.l * q.side > HALF - 1.2)) { r.sip = 1; r.sipT = 0.7; r.sta = Math.min(100, r.sta + 45); r.tired = 0; r.ev.push('sip'); }
  if (r.s >= LEN) { r.ft = t - (r.s - LEN) / Math.max(1, r.v); r.ev.push('fin'); }
  return r;
}

/* 가상 주자: skill 0(초보) ~ 1(고수). 사람처럼 앞을 보고, 늦게 알아채거나 헛디디기도 해요 */
export function makeBot(seed, skill) { const R = rand(seed); return { R, k: skill, x: 0, tgt: (R() - 0.5) * 4, thinkT: 0, sprint: false, j: false, jS: -1, miss: new Map(), at: new Map(), save: 15 + R() * 25 + skill * 12, idle: 0.1 + (1 - skill) * R() * 0.5 }; }
export function botInput(b, r, t, C, grade, inp) {
  inp.jump = false; inp.slow = false; if (t < b.idle) { inp.x = 0; inp.sprint = false; return inp; }
  const k = b.k, look = 6 + k * 9, err = id => { let e = b.miss.get(id); if (e === undefined) b.miss.set(id, e = b.R() < 0.2 - 0.18 * k ? 1 : 0); return e; };
  b.thinkT -= 1 / 60;
  if (b.thinkT <= 0) { b.thinkT = 0.34 - 0.22 * k;
    // 가장 덜 막힌 자리 고르기
    const wall = []; for (const q of C.box) if (q.s > r.s && q.s < r.s + look && q.h > 0.6 && !err(q.i)) wall.push([q.l0, q.l1, 3]);
    if (r.s > 160 && r.s < 465) for (const q of rollsAt(C, t, [])) if (q.s > r.s && q.s < r.s + look * 1.9 && !err(9000 + q.id)) wall.push([q.l - q.r, q.l + q.r, 3]);
    for (const q of C.gifts) if (q.s > r.s && q.s < r.s + look) { const a = giftAt(C, q, t + (q.s - r.s) / Math.max(3, r.v)); if (a.y >= 0 && a.y < 3 && !err(5000 + q.i * 50 + a.k)) wall.push([a.l - 0.5, a.l + 0.5, 3]); }
    for (const q of C.ice) if (q.b > r.s && q.a < r.s + look) wall.push([q.l0, q.l1, 0.8]);
    const f = C.forks.find(q => q.b > r.s && q.a < r.s + look + 4); if (f) wall.push(k > 0.45 ? [0, HALF, 2] : [-HALF, 0, 2]);
    if (r.sta < 75 && r.s > 440 && r.s < 484 && !r.sip) wall.push([-1.75, 1.75, 1.5]);
    let best = r.l, bc = 1e9; for (let l = -2.6; l <= 2.61; l += 0.4) { let c = Math.abs(l - r.l) * 0.22 + Math.abs(l) * 0.03; for (const w of wall) if (l > w[0] - 0.4 && l < w[1] + 0.4) c += w[2]; if (c < bc) { bc = c; best = l; } } b.tgt = best;
    const g = grade(r.s), left = LEN - r.s, ice = C.ice.some(q => q.b > r.s && q.a < r.s + 4 && r.l > q.l0 - 0.3 && r.l < q.l1 + 0.3);
    if (ice && b.R() < 0.55 + 0.45 * k) b.sprint = false;
    else if (left < 75 + k * 20) b.sprint = r.sta > 1; else if (b.sprint) b.sprint = r.sta > b.save; else b.sprint = r.sta > b.save + 28 + (g > 0.03 ? 22 * k : 0); }
  inp.sprint = b.sprint; const d = b.tgt - r.l; inp.x = Math.abs(d) < 0.12 ? 0 : clamp(d * 2.2, -1, 1) * (0.7 + 0.3 * k);
  for (const q of C.box) { if (q.s <= r.s) continue; const lead = q.s - r.s; if (lead > 5) break; if (q.h > 0.6 || r.l < q.l0 - 0.25 || r.l > q.l1 + 0.25) continue; let at = b.at.get(q.i); if (at === undefined) b.at.set(q.i, at = (0.325 + (b.R() - 0.5) * (1 - k) * 0.4) * (err(7000 + q.i) ? (b.R() < 0.5 ? 0.35 : 1.9) : 1)); at *= r.v; if (b.jS !== q.i && lead <= at) { b.jS = q.i; inp.jump = true; } break; }
  return inp;
}
