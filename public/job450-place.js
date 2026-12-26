// v466: 배달 알바 — 어디로 배달할지 고르기 (주택 · 빌라 · 가게 · 사무실 · 바깥이 돌아가며, 층도 골고루) 와 배달 실적 랭킹.
/* 가게와 바깥: [이름, 주소, 벽 위의 점 x,z, 벽이 바라보는 쪽 x,z, 받는 분, 생김새, 그림]. 주택과 빌라는 job450-home.js */
const MX = .36, MZ = .933;
export const SHOPS = [
  ['모리아 약국', '남부순환로 1852', 97.4, 10.02, 0, 1, '약국 약사님', 3, '💊'], ['GS25 인헌길점', '남부순환로 1854', 112.2, 16.5, 0, 1, '편의점 직원분', 7, '🏪'], ['가전 매장', '남부순환로 1856', 120.4, 16.42, 0, 1, '가전 매장 점장님', 2, '📺'], ['생활용품점', '남부순환로 1860', 141.3, 16.42, 0, 1, '생활용품점 직원분', 11, '🧺'], ['낙성대 책방', '남부순환로 1864', 152.3, 16.42, 0, 1, '책방 사장님', 13, '📚'],
  ['로마양복점', '인헌길 41', 84.13, -43.7, 1, 0, '양복점 사장님', 0, '🧵'], ['똥머리 헤어', '인헌길 44', 95.97, -43.8, -1, 0, '미용실 원장님', 5, '💇'], ['총각폰', '인헌2길 21', 146.4, -36.78, -MX, MZ, '휴대폰 가게 사장님', 8, '📱'], ['네일 가게', '인헌2길 19', 143.2, -37.98, -MX, MZ, '네일 가게 원장님', 11, '💅'],
  ['림 부동산', '인헌2길 20', 140.5, -32.32, MX, -MZ, '부동산 소장님', 1, '🏠'], ['손뜨개 공방', '인헌2길 8', 115.6, -41.82, MX, -MZ, '공방 선생님', 6, '🧶'], ['스터디카페', '낙성대역길 12', 177.87, 1, -1, 0, '스터디카페 매니저님', 8, '✏️'], ['문구점', '낙성대역길 10', 177.87, -5.7, -1, 0, '문구점 사장님', 3, '🖍️'], ['곡물 가게', '인헌시장길 7', 177.87, -47.4, -1, 0, '곡물 가게 사장님', 6, '🌾']
];
export const OUTS = [
  ['인헌중고 정류장', '남부순환로 · 사당 방면', 125.5, 21.6, 0, -1, '정류장에 계신 최 선생님', 3, '🚌'], ['모리아홀 현관 앞', '남부순환로 1828', 4, 13.3, 0, 1, '교회 사무실 간사님', 11, '⛪'], ['인헌시장 입구', '강감찬 조형물 맞은편', 179.6, -23.5, 0, -1, '장 보러 오신 오 할머니', 6, '⭐']
];
const ROOMS = { '영일오피스텔': [['세무사 사무실 김 대리님', 1], ['디자인 사무실 윤 실장님', 11], ['번역 사무실 한 선생님', 13], ['관리실 정 소장님', 2]], '가정의학과 건물': [['가정의학과 간호사님', 5], ['물리치료실 선생님', 3], ['보험 사무실 이 과장님', 8], ['건물 관리실 소장님', 2]] };
const WHO = [['김 집사님', 1], ['박 권사님', 5], ['이 청년', 8], ['최 선생님', 3], ['정 장로님', 2], ['윤 자매님', 11], ['한 형제님', 13], ['오 할머니', 6], ['서 사장님', 0], ['하늘이네', 9]];
export const EM = { h: '🏠', v: '🏢', o: '💼', s: '🏪', p: '📍' };
export const homey = T => T.k === 'h' || T.k === 'v';
/* 누구에게: 집이면 "○○ 댁", 가게와 사무실은 그분 이름 그대로 */
export const dst = o => homey(o.to) ? `${o.w[0]} 댁` : o.w[0];

/* 부탁: 집이 아닌 곳은 말이 달라요 */
const N2 = {
  s: { bell: { t: '문을 두드리고 문 옆에 놓아 주세요. 사진도 부탁드려요!', s: '문 두드리고 문 옆에', ok: ['두드리는 소리 듣고 나왔어요. 고맙습니다!', '마침 출출했는데 잘 왔네요!'] }, hand: { t: '문을 두드리면 나갈게요. 직접 받고 싶어요!', s: '문 두드리고 직접 드리기' }, quiet: { t: '손님이 계세요. 두드리지 말고 문 옆에 놓아 주세요.', s: '두드리지 말고 문 옆에', ok: ['손님 응대 중이었는데 조용히 놓아 주셔서 고마워요!'] } },
  o: { bell: { t: '벨을 누르고 사무실 문 앞에 놓아 주세요. 사진도 부탁드려요!', s: '벨 누르고 문 앞에' }, hand: { t: '벨을 누르면 나갈게요. 다 같이 먹을 거예요!', s: '벨 누르고 직접 드리기' }, quiet: { t: '회의하고 있어요. 벨은 누르지 말고 문 앞에 놓아 주세요.', s: '벨 누르지 말고 문 앞에', ok: ['회의가 막 끝났어요. 조용히 와 주셔서 고마워요!'] } },
  p: { hand: { t: '바깥에 나와 있어요. 저를 찾아서 직접 주세요!', s: '만나서 직접 드리기', ok: ['여기예요! 잘 찾아오셨네요. 고맙습니다!', '바깥까지 와 주셔서 고마워요!'] } }
};
const MISS = { s: { hand: '직접 받고 싶었는데… 그래도 고마워요.', quiet: '손님이 놀라셨어요… 다음엔 부탁을 한 번만 봐 주세요.', bell: '온 줄 몰라서 이제 봤어요. 그래도 고마워요!' }, o: { hand: '직접 받고 싶었는데… 그래도 고마워요.', quiet: '회의 중에 벨이 울렸어요… 다음엔 부탁을 한 번만 봐 주세요.', bell: '벨이 안 울려서 이제 봤어요. 그래도 고마워요!' } };

/* 빨리 도착할수록 더 주는 돈: 남은 시간이 많을수록, 먼 곳일수록 커짐. 지금 도착하면 몇 달란트인지 휴대폰에도 나옴 */
export const fastOf = (o, t = o.t) => t <= 0 ? 0 : Math.round((3 + 27 * Math.min(1, t / o.T)) * (.75 + Math.min(.5, o.d / 500)));
export const fastEm = (o, t = o.t) => t / o.T >= .5 ? '⚡ 번개 도착' : t / o.T >= .3 ? '🚀 아주 빠른 도착' : '🕒 빠른 도착';

export function createPlace450(D, J, HOMES) {
  const { net, INV, weekKey, esc } = D, mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }, pick = a => a[Math.random() * a.length | 0], KEY = 'moriahDlv466', medal = ['🥇', '🥈', '🥉'];
  let M; try { M = JSON.parse(localStorage.getItem(KEY)); } catch (_) {} M = { k: [], f: [], n: [], ...(M || {}) };   // 앞으로 나올 종류 · 층, 최근에 다녀온 곳 (다시 들어와도 이어짐)
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(M)); } catch (_) {} };
  const P = {
    note(o) { const a = N2[o.to.k]?.[o.note], b = J.NOTE[o.note]; return a ? { ...b, ...a } : b; },
    miss(o) { return MISS[o.to.k]?.[o.note]; },
    /* 카드 섞듯이: 여덟 번 가운데 주택 2 · 빌라 2 · 가게 2 · 사무실 1 · 바깥 1. 층은 1~4층이 한 번씩 */
    next(dist, near) { const last = M.lk; if (!M.k.length) { M.k = mix(['h', 'h', 'v', 'v', 's', 's', 'o', 'p']); if (M.k[0] === last) M.k.push(M.k.shift()); } let i = M.k.findIndex(k => k !== last); if (i < 0) i = 0; const k = M.lk = M.k.splice(i, 1)[0], up = k === 'v' || k === 'o'; let fl = 0;
      if (up) { if (!M.f.length) M.f = mix([1, 2, 3, 4]); fl = M.f.shift(); } const all = HOMES.filter(t => t.k === k && (!fl || t.v >= fl)), ok = L => L.map(t => ({ t, d: dist(t) })).filter(o => o.d > 25); let L = ok(all.filter(t => !M.n.includes(t.n))); if (!L.length) L = ok(all); if (!L.length) L = ok(HOMES.filter(t => t.k === 'h')); L.sort((a, b) => a.d - b.d); const c = pick(near ? L.slice(0, Math.max(2, L.length >> 1)) : L); if (!up || !c.t.v) fl = 0;
      M.n.push(c.t.n); while (M.n.length > 6) M.n.shift(); keep(); const w = c.t.w || (c.t.k === 'o' ? pick(ROOMS[c.t.n]) : pick(WHO)); return { t: c.t, d: c.d, fl, w, note: k === 'p' ? 'hand' : pick(['bell', 'bell', 'hand', 'hand', 'quiet']) }; },

    /* ---------- 배달 실적 랭킹: 온라인이면 모두와, 아니면 내 기록만 ---------- */
    all: null, per: 'w',
    st() { const S = J.save(), R = S.rk ||= { a: 0, an: 0, w: 0, wn: 0, wk: '' }, k = weekKey(); if (R.wk !== k) { R.wk = k; R.w = R.wn = 0; } return R; },
    /* 한 건을 마쳤을 때: 기본 10점 + 별 하나에 5점 + 빨리 도착한 만큼 */
    add(star, fast) { const R = this.st(), v = 10 + star * 5 + fast; R.a += v; R.w += v; R.an++; R.wn++; INV.save(); this.pub().then(() => this.load()).then(() => { if (J.open === 'res') { const e = document.getElementById('jbRk'); if (e) e.innerHTML = this.mine(); } }); return v; },
    ref(p = '') { return net.D.ref(net.db, 'race/r/dlv466' + p); },
    async pub() { if (!net.joined || !net.uid) return; const R = this.st(); if (!R.an) return; try { await net.D.set(this.ref('/' + net.uid), { n: String(net.name || '나').slice(0, 20), a: R.a, an: R.an, w: R.w, wn: R.wn, wk: R.wk }); } catch (_) {} },
    async load() { if (!net.joined) return; try { const v = (await net.D.get(this.ref())).val() || {}; this.all = Object.entries(v).map(([id, x]) => ({ id, ...x })); } catch (_) {} },
    list() { const R = this.st(), me = net.uid || 'me', k = weekKey(), L = (this.all || []).filter(x => x.id !== me); if (R.an) L.push({ id: me, n: net.name || '나', ...R }); const w = this.per === 'w', num = v => Number.isFinite(+v) ? Math.round(+v) : 0; return L.map(x => ({ id: x.id, n: x.n, me: x.id === me, v: w ? x.wk === k ? num(x.w) : 0 : num(x.a), c: w ? num(x.wn) : num(x.an) })).filter(x => x.v > 0).sort((a, b) => b.v - a.v); },
    mine() { const p = this.per; this.per = 'w'; const L = this.list(), i = L.findIndex(x => x.me); this.per = p; return i < 0 ? '' : `🏆 이번 주 실적 <b>${L[i].v}점</b> · ${L[i].c}건${net.joined ? ` · <b>${i + 1}위</b>${i ? ` (${i}위까지 ${L[i - 1].v - L[i].v + 1}점)` : ''}` : ''}`; },
    async open() { J.show('rk'); await this.pub(); await this.load(); if (J.open === 'rk') J.show('rk'); },
    panel() { const L = this.list(), i = L.findIndex(x => x.me), row = (x, q) => `<div class="jbL${x.me ? ' me' : ''}"><span>${medal[q] || q + 1}</span><b>${esc(String(x.n || '친구').slice(0, 20))}${x.me ? ' (나)' : ''}</b><small>${x.c}건</small><em>${x.v.toLocaleString()}점</em></div>`; return `<h3>🏆 배달 실적 랭킹</h3><div class="jbW">${[['w', '이번 주'], ['a', '전체']].map(([k, n]) => `<button data-per="${k}" class="${this.per === k ? 'on' : ''}">${n}</button>`).join('')}</div>${L.length ? L.slice(0, 10).map(row).join('') + (i > 9 ? row(L[i], i) : '') : '<div class="say">아직 기록이 없어요. 첫 배달의 주인공이 되어 보세요!</div>'}<div class="sub" style="margin-top:10px">한 건에 10점, 별 하나에 5점, 빨리 도착할수록 점수가 더해져요. 급여 한도를 다 채운 뒤에도 점수는 계속 쌓여요. 이번 주 순위는 월요일에 새로 시작해요.${net.joined ? '' : '<br>지금은 오프라인이라 내 기록만 보여요.'}</div><div class="row"><button data-x="1">닫기</button></div>`; }
  };
  return P;
}
