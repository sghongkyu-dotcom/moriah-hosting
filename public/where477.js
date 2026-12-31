/* v477: 접속자 목록에 보이는 「어디에서 무엇을 하는 중」
   - place(): 지금 서 있는 곳의 이름 (가게 안 → 가게 앞 → 정류장 · 이름난 곳 → 길 이름)
   - now():   { p: 장소, o: 건물 밖이면 1, w: '🍲 모리아 곰탕에서 곰탕 먹는 중' }
   - 숨바꼭질 · 정탐꾼처럼 숨는 놀이를 할 때는 장소를 알리지 않아요 */
import { MENU } from './gomtang470-room.js?v=470';
import { FOODS } from './market438.js?v=466';

const has = s => { const c = s.charCodeAt(s.length - 1) - 0xAC00; return c >= 0 && c % 28 > 0; };
const and = L => L.length < 2 ? L[0] || '' : L.length === 2 ? `${L[0]}${has(L[0]) ? '과' : '와'} ${L[1]}` : `${L[0]} 외 ${L.length - 1}가지`;

/* 간판에 적힌 말 → 가게 이름으로 부를 때 */
const ALIAS = { '분식': '분식집', '세탁': '세탁소', '세탁 · 수선': '세탁소', '아이스크림': '아이스크림 가게', '생활 잡화': '생활 잡화점', '문구 · 복사': '문구점', '구제 옷': '구제 옷가게', '국수 · 김밥': '국수 · 김밥집', '부대찌개': '부대찌개집', '카페인중독': '카페인중독 카페', '전자담배': '', '복권판매점': '' };
/* 간판이 없는 이름난 곳: [이름, x, z, 반지름] */
const SPOTS = [
  ['모리아 레코드 앞', 85.2, -22, 4], ['강감찬 조형물 앞', 185.1, -26.6, 5], ['모리아 아파트 앞', 96.2, -20, 5], ['붕어싸롱 앞', 95.4, -38.7, 2.4], ['모리아 운전학원 앞', 47.5, 11.6, 4.5], ['모리아 라이딩 대여소', -20.5, 13.6, 5.5],
  ['분리수거장', 21.45, 14.2, 3], ['고물상 앞', 20, 9, 3], ['시냇가푸른나무교회 본당 앞', -60, -24, 13], ['필로티 주차장', -64, 4, 9], ['인헌1가길 사거리', -90, -54, 9]
];

export function createWhere477(o) {
  const { app, HS, floorInfo, BW0, BW1 } = o;
  let shops = null, nShop = -1;
  /* 거리의 가게들: 유리 앞면의 가운데와 바라보는 쪽을 한 번만 계산 (거리는 나중에 이어서 지어지므로 늘어나면 다시) */
  const front = () => {
    const I = o.IN436; I.sync(); if (I.items.length === nShop) return shops; nShop = I.items.length; shops = [];
    for (const { o: s } of I.items) { const n = ALIAS[s.title] ?? s.title; if (!n || !s.g) continue; s.g.updateWorldMatrix(true, false);
      const a = s.g.localToWorld(new o.V3(s.x, s.y, s.z)), b = s.g.localToWorld(new o.V3(s.x + Math.sin(s.rot), s.y, s.z + Math.cos(s.rot))), nx = b.x - a.x, nz = b.z - a.z, l = Math.hypot(nx, nz) || 1; shops.push({ n, x: a.x, y: a.y, z: a.z, nx: nx / l, nz: nz / l, w: s.w / 2 + .5 }); }
    return shops;
  };
  const shopAt = p => { let best = null, bd = 4.2; for (const s of front()) { const dx = p.x - s.x, dz = p.z - s.z, d = dx * s.nx + dz * s.nz; if (d > -.3 && d < bd && Math.abs(dx * s.nz - dz * s.nx) < s.w && Math.abs(p.y + 1 - s.y) < 2.6) { bd = d; best = s; } } return best; };
  const road = p => { const { x, z } = p;
    if (z > BW1 + .2) return x < -706 ? '사당역 건너편' : x < -550 ? '사당동 상점가 건너편' : x < -360 ? '예술인마을 건너편' : x < -145 ? '까치고개 건너편' : x < 41 ? '모리아홀 건너편' : x < 96 ? '해오름교회 앞' : x > 222 ? '낙성대역 8번 출구' : '남부순환로 건너편 상점가';
    if (z > BW0 - .3) return '남부순환로';
    if (x < -115) return x < -706 ? '사당역 앞' : x < -550 ? '사당동 상점가' : x < -360 ? '예술인마을' : x < -145 ? '까치고개' : '남부순환로';
    if (x > 170 && x < 181 && z < -20) return '인헌시장'; if (x > 181 && z < -18) return '인헌시장 입구';
    if (x > 104 && z < -22) return '인헌2길 골목'; if (x > 83 && x < 104 && z < 6) return '인헌길';
    if (x > 170 && x < 181 && z < 14) return '인헌시장길'; if (x > 222) return '낙성대역 근처';
    if (x > 41) return '모리아홀 동쪽 거리';
    if (x < -74 && z < 8) return '교회 서쪽 옆길'; if (z < -43) return '모리아홀 뒤 골목'; if (x < -26) return z < 8 ? '시냇가푸른나무교회 앞마당' : '교회 앞길';
    return z > 10 ? '모리아홀 앞 광장' : '모리아홀 옆길'; };
  const W = {
    outside() { const p = app.player.pos; return app.bld.current === 1 && !app.world.inside(p.x, p.z); },
    room() { const p = app.player.pos; if (!W.outside()) return ''; if (o.GOM470.inside(p.x, p.z)) return '모리아 곰탕'; if (o.PHARM.inside(p.x, p.z)) return '모리아 약국'; return o.GSROOM.at(p.x, p.z, p.y)?.n || ''; },
    place() {
      const p = app.player.pos, lv = app.bld.current;
      if (app.state === 'metro') return '';
      if (app.jbIn) { const T = o.VISIT474.apt.on ? o.VISIT474.apt : o.JOB450.home.st, [f, n] = T.title(); return `${n} ${f.replace('F', '층')}`; }
      if (!W.outside()) { const lv2 = lv === 1 && p.y > o.FH - 1 ? 2 : lv, n = floorInfo(lv2)?.name || ''; return lv2 === 2 ? `${n} 2층` : lv2 === -1 ? `지하 ${n}` : n; }
      const r = W.room(); if (r) return r;
      const s = shopAt(p); if (s) return `${s.n} 앞`;
      for (const [n, x, z, R] of SPOTS) if (Math.hypot(p.x - x, p.z - z) < R) return n;
      for (const k in o.BUS349.STOPS) { const S = o.BUS349.STOPS[k]; if (Math.abs(p.x - S.x) < 6 && (S.up ? p.z > BW1 - .5 && p.z < BW1 + 6 : p.z > BW0 - 6 && p.z < BW0 + .5)) return `${S.n} 정류장`; }
      return road(p);
    },
    /* [그림, 하는 일, 장소 뒤에 붙는 말] — 붙는 말이 ''이면 장소 없이 하는 일만 */
    act(at) {
      const pl = app.player, h = pl.hand, st = pl.seat, out = W.outside(), J = o.JOB450, G = o.GOM470, C = o.CAFE;
      if (o.SPY450.on) return ['🧭', '정탐꾼과 파수꾼 하는 중', '']; if (HS.lockActive()) return ['🙈', '숨바꼭질하는 중', ''];
      if (document.hidden) return ['💤', '자리 비움', '에서'];
      if (app.state === 'metro') return ['🚇', o.METRO390.board ? '지하철 타고 가는 중' : '지하철역에 있는 중', ''];
      if (o.RACE.on) return ['🏁', '계단 레이스 중', '']; if (o.RUN446.st !== 'idle') return ['🏃', '까치고개 달리기 하는 중', '']; if (o.CR416.st !== 'idle') return ['🏁', '카 레이스 중', ''];
      if (app.state === 'moving' || app.state === 'elev') return ['🛗', '엘리베이터로 이동하는 중', '']; if (app.inShaft) return ['🪜', '계단으로 이동하는 중', ''];
      // 알바 · 봉사
      if (o.BAR.on) return ['☕', '바리스타 알바 중', '에서']; if (o.PT.on || o.PK.on || o.VW.on || o.GW.on || o.GO.on) return ['🅿️', '주차팀 알바 중', '']; if (o.LOST.on) return ['🐑', '잃어버린 양을 찾는 중', '']; if (o.DRV.on) return ['🚗', '운전 연습하는 중', '']; if (o.RIDE.job) return ['🚐', '교회 셔틀 알바 중', ''];
      if (J.store.on) return ['🏪', '편의점 알바 중', '에서'];
      if (J.on) { const q = J.order; return q ? ['🛵', q.got ? `${q.F.s}의 ${q.f[0]} 배달하는 중` : `${q.F.s}에 ${q.f[0]} 받으러 가는 중`, ''] : ['🛵', '배달 콜 기다리는 중', '에서']; }
      if (o.VISIT474.on) return ['🚪', '문고리 심방하는 중', '에서']; if (o.EV.on) return o.EV.mode === 'hd' ? ['☕', '호데이 나눔 하는 중', '에서'] : ['💬', '노방전도 하는 중', '에서'];
      if (o.CLN.on) return ['🧹', '청소 알바 중', '에서'];
      // 탈것
      if (o.BUS349.riding) return ['🚌', `버스 타고 ${o.BUS349.STOPS[o.BUS349.riding.to].n} 가는 중`, ''];
      if (o.RIDE.k) { const K = o.RIDE.K[o.RIDE.k]; return [K.em, `${K.n} 타는 중`, '에서']; }
      // 먹고 마시기
      const g = G.ord; if (g && st?.gom) { const M = MENU[g.k]; return g.st !== 'eat' ? [M.em, `${M.n} 기다리는 중`, '에서'] : g.left > 0 ? [M.em, `${M.n} 먹는 중`, '에서'] : [M.em, `${M.n} 다 먹고 쉬는 중`, '에서']; }
      const f = o.MKT438.food; if (f && FOODS[f.k]) return [FOODS[f.k].em, `${FOODS[f.k].n} 먹는 중`, '에서'];
      if (o.MKT438.er) return ['🧺', '장보기 심부름하는 중', '에서'];
      const doing = st && ({ study: ['✏️', '공부하'], laptop: ['💻', '노트북 하'], work: ['🗂️', '일하'], game: ['🎮', '게임하'], pray: ['🙏', '기도하'] }[pl.seatAct] || (h?.id === 'bibR' ? ['📖', '말씀 읽'] : null));
      if (h?.t === 'bell') return ['🔔', C.order?.ready ? '주문한 메뉴 받으러 가는 중' : '주문한 메뉴 기다리는 중', '에서'];
      if (h?.t === 'tray' && !h.paid) return ['🥐', '빵 고르는 중', '에서'];
      if (h?.t === 'cup' || h?.t === 'tray') { const L = (h.items || [h]).filter(i => i.left > .01).map(i => o.ITEM(i.id)).filter(Boolean), n = and(L.map(i => i.name)), eat = L.some(i => o.isBread(i.id)), v = eat ? '먹' : '마시';
        if (L.length) return !st ? [L[0].em, h.t === 'tray' ? `${n} 들고 자리 찾는 중` : `${n} 들고 ${out ? '산책하는' : '둘러보는'} 중`, '에서'] : doing && doing[0] !== '🙏' ? [doing[0], `${n} ${v}${eat ? '으' : ''}며 ${doing[1]}는 중`, '에서'] : doing ? [doing[0], `${doing[1]}는 중`, '에서'] : [L[0].em, `${n} ${v}는 중`, '에서'];
        if (st && !doing) return ['😋', '다 먹고 쉬는 중', '에서']; }
      if (doing) return [doing[0], `${doing[1]}는 중`, '에서'];
      const cd = o.PLAY.al && o.PLAY.playing();
      if (st) return st.gom ? ['🪑', '메뉴 고르는 중', '에서'] : /정류장$/.test(at) ? ['🚌', '버스 기다리는 중', '에서'] : cd ? ['🎧', '앉아 음악 듣는 중', '에'] : ['🪑', '앉아 쉬는 중', '에'];
      // 구경
      const r = W.room(); if (o.REC.open) return ['💿', '음반 고르는 중', '에서'];
      if (r) return r === '모리아 곰탕' ? ['🍲', '자리 찾는 중', '에서'] : r === '모리아 약국' ? ['💊', '약 둘러보는 중', '에서'] : ['🏪', '물건 고르는 중', '에서'];
      return cd ? ['🎧', out ? '음악 들으며 산책하는 중' : '음악 듣는 중', '에서'] : out ? ['🚶', '산책하는 중', '에서'] : ['👀', '둘러보는 중', '에서'];
    },
    now() {
      try { const p = W.place(), [e, t, j] = W.act(p), hide = HS.lockActive() || o.SPY450.on, u = hide || app.state === 'metro' || app.jbIn || W.outside() ? 1 : 0;
        return { p: hide ? '' : p.slice(0, 30), o: u, w: `${e} ${j && p ? `${p}${j} ` : ''}${t}`.slice(0, 70) };
      } catch (e) { if (!W._e) { W._e = 1; console.warn('[Moriah] where477', e); } return null; }
    }
  };
  return W;
}
