export function createGames({ CLN, $, app, ui, closeMobileActivity, setPanel, RACE, net, OLY, WAL, dayKey, INV, BAR_CAP, PT_CAP, PK_CAP, LOST, LOST_CAP, BAR, PT, PK, XMAS_ON, EV, fmtSec, GO, RK, goFloor, nextFrame, wait, levelY, SITE_Y, XMAS, HS, MKT438, MK_CAP, RUN446, SPY450, JOB450, VISIT474 }) {
/* v183: 🎮 게임 모음 — 계단 레이스 · 바이블 올림피아드 · 잃어버린 양 · 바리스타 알바 · 성탄 포토존 */
const GAMES = { open_: false, uT: 0, tab: 'game',
  init() { $('gameBtn').onclick = () => this.open_ ? this.close() : this.open(); $('gmX').onclick = () => this.close();
    addEventListener('keydown', e => { if (e.code === 'Escape' && this.open_) this.close(); });
    $('gmTabs').onclick = e => { const b = e.target.closest('[data-t]'); if (b) { this.tab = b.dataset.t; this.render(); $('gmList').scrollTop = 0; } };
    $('gmList').onclick = e => { const b = e.target.closest('[data-g]'); if (b && !b.disabled) this.act(b.dataset.g); }; },
  open(tab) { if (tab) this.tab = tab; if (app.state !== 'play' && app.state !== 'moving') return ui.toast('지금 하는 것을 마치고 열어 주세요'); closeMobileActivity?.(); $('mMenu')?.classList.remove('open'); setPanel(false);
    this.open_ = true; app.menuOpen = true; this.render(); $('gamesP').classList.add('show'); },
  close() { this.open_ = false; $('gamesP').classList.remove('show'); app.menuOpen = false; },
  tick(dt) { this.uT -= dt; if (this.uT > 0) return; this.uT = 1; const live = this.liveCount(); $('gDot').classList.toggle('on', live > 0); if (this.open_) this.render(); },
  liveCount() { let n = 0; try { if (RUN446.lobby()) n++; } catch (_) {} try { if (SPY450.lobby()) n++; } catch (_) {} try { const v = RACE.cur; if (v && v.st === 'lobby' && v.go > Date.now() + (net.skew || 0)) n++; } catch (_) {} try { const ph = OLY.phase().ph; if (ph === 'lobby' || ph === 'soon' || ph === 'q' || ph === 'grade' || ph === 'final') n++; } catch (_) {} try { const p = HS.ph(); if (p === 'lobby' && HS.members().length) n++; } catch (_) {} return n; },
  today() { const a = (WAL.d && WAL.d.act) || {}; return a.day === dayKey() ? (a.job || 0) + (a.lost || 0) + (a.rcoin || 0) + (a.pt || 0) + (a.vl || 0) + (a.gd || 0) + (a.cl || 0) + MKT438.used() + JOB450.used('dl') + JOB450.used('cv') + (a.kv || 0) : 0; },
  sum() { const bd = INV.d.bd || {}, a = (WAL.d && WAL.d.act) || {}, td = a.day === dayKey(), job = this.tab === 'job';
    if (this.tab === 'ev') { const G = [['hoday', '🎅', '호데이 찬양대'], ['hp100', '🥟', '호빵 100개'], ['invite', '💌', '초대장 전달자'], ['polite', '🤝', '정중한 이웃'], ['newfam', '🕊', '새가족의 친구'], ['doorvisit', '🚪', '사랑의 문고리']]; return `<span class="gT">오늘 전도로 🪙 ${td ? a.ev || 0 : 0} / 160 · 심방 ${td ? a.kv || 0 : 0} / 200</span><span class="gB">${G.map(([id, em, n]) => bd[id] ? `<span title="${n}">${em}</span>` : `<i title="${n} (아직)">${em}</i>`).join('')}</span><span>${G.filter(g => bd[g[0]]).length}/${G.length}</span>`; }
    const G = job ? [['barista', '☕', '바리스타'], ['tower', '🏗', '주차타워 기사'], ['valet', '🔑', '발렛 기사'], ['angel', '🦺', '주차 천사'], ['basket', '🧺', '장보기 달인'], ['rider', '🛵', '믿음직한 라이더'], ['cvs', '🏪', '든든한 점원']] : [['racer', '🏁', '계단 레이스 완주'], ['bell', '🔔', '골든벨'], ['goodshep', '🐑', '선한 목자'], ['hidelamb', '🫥', '숨바꼭질 달인']];
    const own = G.filter(g => bd[g[0]]).length, v = td ? (job ? (a.job || 0) + (a.pt || 0) + (a.vl || 0) + (a.gd || 0) + (a.cl || 0) + MKT438.used() + JOB450.used('dl') + JOB450.used('cv') : (a.lost || 0) + (a.rcoin || 0)) : 0, cap = BAR_CAP + PT_CAP + PK_CAP.vl + PK_CAP.gd + 400 + MK_CAP + JOB450.cap('dl') + JOB450.cap('cv');
    return `<span class="gT">${job ? `오늘 알바 급여 🪙 ${v} / ${cap}` : `오늘 게임으로 🪙 ${v} 달란트`}</span><span class="gB" title="${job ? '알바' : '게임'} 배지">${G.map(([id, em, n]) => bd[id] ? `<span title="${n}">${em}</span>` : `<i title="${n} (아직)">${em}</i>`).join('')}</span><span>${own}/${G.length}</span>${job && INV.d.serve ? `<span>🙌 섬김 도장 ${INV.d.serve}</span>` : ''}`; },
  bar(v, max) { return `<div class="gmBar"><i style="width:${Math.min(100, v / max * 100)}%"></i></div>`; },
  card(o) { return `<div class="gmC${o.live ? ' live' : ''}"><div class="gE" style="--gc:${o.gc}">${o.em}</div><div class="gN">${o.n}${o.live ? `<em>${o.live}</em>` : ''}</div><div class="gW">📍 ${o.w}</div><div class="gS">${o.s}</div><div class="gA">${o.a.map(([k, t, pri, dis]) => `<button data-g="${k}"${pri ? ' class="pri"' : ''}${dis ? ' disabled' : ''}>${t}</button>`).join('')}</div></div>`; },
  render() { $('gmSum').innerHTML = this.sum(); const C = [], JB = []; for (const b of document.querySelectorAll('#gmTabs button')) b.classList.toggle('on', b.dataset.t === this.tab); $('gmTabs').querySelector('[data-t=game] em').style.display = this.liveCount() ? '' : 'none';
    // 계단 레이스
    { let live = '', s = '', A = []; const v = RACE.cur, now = Date.now() + (net.skew || 0); const pb = RACE.pb && RACE.pb.t ? fmtSec(RACE.pb.t) : null;
      if (v && v.st === 'lobby' && v.go > now) { live = `모집 중 ${Math.ceil((v.go - now) / 1000)}초`; A.push(['raceJoin', '🏁 참가하기', 1]); }
      s = `B2부터 13층까지 계단을 달려 올라요 · 리듬 맞춰 점프·숙이기${pb ? `<br>내 최고 기록 <b>${pb}</b>` : '<br>아직 기록이 없어요 · 첫 완주에 도전!'}`;
      A.push(['race', live ? '혼자 연습' : '🪜 바로 하기', !live], ['rank', '🏆 순위']);
      C.push(this.card({ em: '🪜', gc: '#e4efe6', n: '계단 레이스', w: '1층 카페 북쪽 현관 출발대', s, live, a: A })); }
    // v446: 까치고개 장애물 달리기
    { const L = RUN446.lobby(), B = RUN446.best(); C.unshift(this.card({ em: '🏃', gc: '#fbe6d6', n: '까치고개 장애물 달리기', live: L ? `모집 중 ${Math.ceil((L.go - RUN446.clock()) / 1000)}초` : '', w: '사당역 앞 출발선 → 모리아홀 앞 · 어디서든 참여', s: `허들과 굴러오는 눈덩이, 빙판을 피해 740m를 함께 달려요 · 체력을 아끼는 사람이 이겨요${B.t ? `<br>내 최고 기록 <b>${fmtSec(B.t)}</b>` : '<br>아직 기록이 없어요 · 첫 완주에 도전!'}`, a: L ? [['kkJoin', '🏃 참가하기', 1], ['kk', '자세히']] : [['kk', '🏃 달리러 가기', 1]] })); }
    // v450: 정탐꾼과 파수꾼
    { const L = SPY450.lobby(), B = SPY450.best(); C.unshift(this.card({ em: '🧭', gc: '#e3efdc', n: '정탐꾼과 파수꾼', live: L ? `모집 중 ${Math.ceil((L.go - SPY450.clock()) / 1000)}초` : '', w: '모리아홀 앞 동네 · 어디서든 참여', s: `단서를 풀어 숨은 보석을 진영으로 나르고, 경찰 복장 파수꾼은 정탐꾼을 잡아 여리고 성에 가둬요 · 혼자서도 가상 캐릭터와 할 수 있어요${B.g ? `<br>내 기록 <b>${B.w || 0}승 / ${B.g}판</b>` : ''}`, a: L ? [['spJoin', '참가하기', 1], ['sp', '자세히']] : [['sp', '게임 하러 가기', 1]] })); }
    // 바이블 올림피아드
    { let ph = 'none', L = null; try { ph = OLY.phase().ph; L = OLY.live; } catch (_) {} let live = '', s = '', A = [];
      const at = L && L.lobbyAt ? new Date(L.lobbyAt) : null, tm = at ? `${at.getMonth() + 1}/${at.getDate()} ${at.getHours()}:${String(at.getMinutes()).padStart(2, '0')}` : '';
      if (ph === 'soon') { live = '곧 시작'; s = `<b>${L.title || '바이블 올림피아드'}</b> · ${tm} 입장 시작`; A.push(['olyJoin', '🔔 참가하기', 1]); }
      else if (ph === 'lobby') { live = '입장 중'; s = `<b>${L.title || '바이블 올림피아드'}</b> 참가자를 모으고 있어요!`; A.push(['olyJoin', '🔔 참가하기', 1]); }
      else if (ph === 'q' || ph === 'grade' || ph === 'final') { live = '진행 중'; s = `<b>${L.title || '바이블 올림피아드'}</b> 진행 중 · 관전으로 함께해요`; A.push(['oly', '👀 관전하러 가기', 1]); }
      else { s = 'OX · 객관식 · 주관식으로 성경 퀴즈 서바이벌 · 끝까지 남으면 골든벨!<br><span style="color:#8a958d">지금은 열린 대회가 없어요 · 운영자가 열면 여기서 알려드려요</span>'; A.push(['oly', '3층으로 가 보기']); }
      if (INV.d.bd.bell) s += '<br>🔔 골든벨 배지 보유'; C.push(this.card({ em: '🔔', gc: '#fbeed0', n: '바이블 올림피아드', w: '3층 모리아홀', s, live, a: A })); }
    // 잃어버린 양
    { const R = INV.d.lost || {}, B = R.best || {}, used = LOST.used(), D = { easy: '쉬움', normal: '보통', hard: '어려움', expert: '아주 어려움' };
      const best = Object.keys(D).filter(k => B[k]).map(k => `${D[k]} ${B[k].f}마리`).join(' · '), hw = Object.values(R.hide || {}).reduce((a, b) => a + b, 0);
      const s = `앞마당에 몸을 칠해 숨은 어린 양을 1인칭으로 찾아요 · 내가 양이 되어 숨을 수도 있어요${best ? `<br>최고 ${best}` : ''}${hw ? ` · 숨기 성공 ${hw}번` : ''}<br>오늘 받은 달란트 <b>${used}</b>/${LOST_CAP}${this.bar(used, LOST_CAP)}`;
      C.push(this.card({ em: '🐑', gc: '#eaf0f7', n: '잃어버린 양을 찾아라', w: '교회 앞마당 표지판', s, a: [['lost', '🐑 바로 하기', 1]] })); }
    // v279: 🙈 숨바꼭질 (여럿이 · 바깥 + 1층)
    { let p = 'none', mem = [], m = null; try { HS.watch(); p = HS.ph(); mem = HS.members(); m = HS.m; } catch (_) {} let live = '', A = [], st = '';
      if (!net.joined) { st = '<br><span style="color:#8a958d">온라인에 연결되면 함께할 수 있어요</span>'; A.push(['hs', '🙈 열어 보기']); }
      else if (p === 'lobby') { live = `모집 중 ${mem.length}명`; st = `<br>👑 방장 ${m && m.n ? m.n : ''} · 지금 참여하면 함께 시작해요`; A.push(['hsJoin', mem.includes(net.uid) ? '✓ 참여 중 · 열기' : '🙈 참여하기', 1]); }
      else if (p === 'hide' || p === 'seek') { live = '진행 중'; st = `<br>남은 사람 ${HS.left().length}명 · 끝나면 새 방을 만들 수 있어요`; A.push(['hs', HS.inGame() ? '🙈 게임 화면' : '👀 보기']); if (!HS.inGame() || HS.ghost()) A.push(['hsWatch', '📺 실시간 중계', 1]); }
      else { st = '<br>지금 열린 방이 없어요 · 먼저 방을 만들고 친구를 불러 보세요!'; A.push(['hsNew', '🙈 방 만들기', 1], ['hs', '규칙 보기']); }
      C.unshift(this.card({ em: '🙈', gc: '#f3e6f0', n: '숨바꼭질 (여럿이 함께)', w: '바깥 + 모리아홀 1층 · 어디서든 참여', live, s: `술래 1명 · 60초 숨기 → 5분 찾기 · 🧎 C 웅크리기 · 술래가 가까우면 두근두근 · 📦 비밀 공간 6곳 · 술래 미니맵엔 👣 발소리 · 🤧 재채기 물결 · 2분마다 구역 힌트${st}`, a: A })); }
      C.splice(1, 0, this.card({ em: '🤖', gc: '#e6eef8', n: '숨바꼭질 · 혼자 (NPC 친구들과)', live: HS.solo && HS.solo() ? '하는 중' : '', w: '바깥 + 모리아홀 1층 · 인터넷 없어도 OK', s: 'NPC 친구 5명과 바로 시작해요 · 👀 술래가 되어 물결 소리를 따라 찾거나, 🙈 숨어서 NPC 술래를 피해요 · 뛰면 멀리서도 들리고, 웅크리면 조용해요 · NPC 술래는 비밀 공간도 열어 봐요!', a: [['hsSoloS', '👀 내가 술래', 1], ['hsSoloH', '🙈 내가 숨기', 1]] }));
    // 바리스타 알바
    { const used = BAR.used(), [rk] = BAR.rank(), J = INV.d.job || {};
      const s = `1인칭으로 원두를 갈고 에스프레소·라떼·핸드드립을 내려요 · <b>${rk}</b>${J.n ? ` · ${J.n}잔 완성 · 최고 ${J.best || 0}점` : ''}<br>오늘 받은 달란트 <b>${used}</b>/${BAR_CAP}${this.bar(used, BAR_CAP)}`;
      JB.push(this.card({ em: '☕', gc: '#f3e6da', n: '바리스타 알바', w: '1층 · 12층 카페 데스크', s, a: [['bar', '☕ 바로 하기', 1, used >= BAR_CAP]] })); }
    { const sun = PK.sunday(), live = sun ? '주일 봉사' : '', tail = sun ? '<br>🙌 지금은 <b>주일 주차 봉사</b> 시간 · 섬김 도장이 찍혀요' : '', P = INV.d.pt || {}, V = INV.d.vl || {}, G = INV.d.gd || {};
      JB.push(this.card({ em: '🏗', gc: '#e6ebf2', n: '주차타워 조작', w: '지하 1층 주차타워 조작반', live, s: `턴테이블·문·리프트를 직접 조작해 입고·출고 · CCTV 안전 확인 · 비상정지 · <b>${PT.rank()[0]}</b>${P.n ? ` · ${P.n}대 처리` : ''}${tail}<br>오늘 받은 달란트 <b>${PT.used()}</b>/${PT_CAP}${this.bar(PT.used(), PT_CAP)}`, a: [['pt', '🏗 바로 하기', 1]] }));
      JB.push(this.card({ em: '🔑', gc: '#efe8dc', n: '발렛 주차', w: '모리아홀 정문 앞 → 본당 앞 · 성탄 트리 뒤 필로티', live, s: `모리아홀 앞에서 차주에게 키를 받아 직접 운전해 주차 · 출차 요청이 오면 정문 앞까지 인도 · 흠집 없이 반듯하게!${V.n ? ` · ${V.n}대` : ''}${tail}<br>오늘 받은 달란트 <b>${PK.used('vl')}</b>/${PK_CAP.vl}${this.bar(PK.used('vl'), PK_CAP.vl)}`, a: [['vl', '🔑 바로 하기', 1]] }));
      JB.push(this.card({ em: '🦺', gc: '#eef6d6', n: '주차 안내', w: '모리아홀 앞 길 · 본당 앞 골목 · 트리 뒤 필로티', live, s: `예배 전 입차 몰림 · 타워 / 본당 앞 / 필로티 / 공영 배정 (규격 · ♿ · 만차) · 어르신 먼저 하차 · 새가족 인사 · 오라이~ 스톱!${G.n ? ` · ${G.n}대` : ''}${tail}<br>오늘 받은 달란트 <b>${PK.used('gd')}</b>/${PK_CAP.gd}${this.bar(PK.used('gd'), PK_CAP.gd)}`, a: [['gd', '🦺 예배 전', 1], ['go', '🚗 예배 후 출차', 1]] })); }
    // v438: 🧺 인헌시장 장보기 심부름 · 먹방
    { const used = MKT438.used(), S = INV.d.mk || {};
      JB.unshift(this.card({ em: '🧺', gc: '#f7e6d3', n: '장보기 심부름 · 시장 먹방', live: MKT438.er ? '하는 중' : '', w: '인헌시장 입구 정 권사님 · 골목 끝 시장 분식', s: `메모를 보고 좌판 12곳을 돌며 부탁받은 물건을 사다 드려요 · 완벽하게 마치면 간식 쿠폰 · 떡볶이, 어묵, 호떡, 붕어빵을 후후 불어 먹으며 몸을 녹여요${S.n ? `<br>완벽하게 마친 심부름 <b>${S.n}</b>번` : ''}<br>오늘 받은 달란트 <b>${used}</b>/${MK_CAP}${this.bar(used, MK_CAP)}`, a: [['mkt', '🧺 시장으로 가기', 1]] })); }
    // v452: 🛵 배달 · 🏪 편의점
    { const S = JOB450.save(), box = k => `<br><b>${JOB450.rank(k).em} ${JOB450.rank(k).n}</b> · 급여 ×${JOB450.rank(k).k}<br>오늘 받은 달란트 <b>${JOB450.used(k)}</b>/${JOB450.cap(k)}${this.bar(JOB450.used(k), JOB450.cap(k))}`;
      JB.unshift(this.card({ em: '🛵', gc: '#dcebfa', n: '배달 알바', live: JOB450.on ? '하는 중' : '', w: '카페 모리아 앞 · 인헌시장 옆 픽업대', s: `음식을 받아 킥보드, 자전거, 스쿠터로 제시간에 갖다줘요 · 부딪히면 음식이 쏟아져요 · 받는 분의 부탁도 기억해 주세요${S.dl ? ` · ${S.dl}건 배달` : ''}${box('dl')}`, a: [['dlv', '🛵 바로 하기', 1]] }),
        this.card({ em: '🏪', gc: '#d9f1f6', n: '편의점 알바', live: JOB450.store.on ? '하는 중' : '', w: 'GS25 인헌길점 계산대', s: `상품을 돌려 바코드를 찍고 카드, 휴대폰, 현금으로 계산해요 · 물류차에서 상자를 내려 검수하고 진열해요${S.cv ? ` · 손님 ${S.cv}명 계산` : ''}${box('cv')}`, a: [['cvs', '🏪 바로 하기', 1]] })); }
    // v267: 🚶 쓰레기 플로깅 · 🧹 카페 청소 (청소 알바 · 같은 급여 한도 400)
    { const A = (WAL.d && WAL.d.act) || {}, used = A.day === dayKey() ? A.cl || 0 : 0, tail = `<br>오늘 받은 달란트 <b>${used}</b>/400${this.bar(used, 400)}`;
      JB.push(this.card({ em: '🚶', gc: '#e3f2e6', n: '쓰레기 플로깅', live: CLN.on && !CLN.vc() ? '하는 중' : '', w: '모리아홀 앞 분리수거장 → 교회 · 모리아홀 주변 길', s: `알바를 시작하면 교회 뒷길 · 서쪽 오르막 · 인헌1가길 · 모리아홀 앞에 쓰레기가 생겨요 · 집게로 줍고 봉투(8개)가 차면 분리수거장에서 플라스틱 · 캔 · 종이 · 비닐 · 일반으로 나눠 넣기 · 한 번도 안 틀리면 보너스${tail}`, a: [['plog', '🚶 바로 하기', 1, used >= 400]] }));
      JB.push(this.card({ em: '🍂', gc: '#f6ead8', n: '앞마당 낙엽 쓸기', live: CLN.br() ? '하는 중' : '', w: '모리아홀 앞 분리수거장 → 모리아홀 앞마당 · 교회 마당', s: `빗자루를 들고 낙엽 더미를 쓱쓱 · 바람에 흩날리는 낙엽 · 다 쓸면 보너스${tail}`, a: [['leaf', '🍂 바로 하기', 1, used >= 400]] }));
      const pc = lv => { const F = CLN.fl[lv]; return F ? ` · ${CLN.FL[lv].nm} 청결도 ${CLN.pct(F)}%` : ''; };
      JB.push(this.card({ em: '🧹', gc: '#e6eef6', n: '실내 청소 (카페 · 모리아홀)', live: CLN.vc() || CLN.mp() ? '하는 중' : '', w: '1층 카페 모리아 동쪽 벽 청소 카트 → 3층 모리아홀', s: `청소 카트에서 도구를 골라요 · 🧹 청소기로 빵 부스러기 · 카페 2층 · 객석 먼지 뭉치를 슈우웅~ · 🧻 손걸레로 테이블 위를 동글동글 · 🧽 밀대로 발자국 · 커피 얼룩을 싹싹 (미끄럼 주의!) · 층을 100% 깨끗하게 만들면 보너스${pc(1)}${pc(3)}${tail}`, a: [['vac', '🧹 바로 하기', 1, used >= 400]] })); }
    if (XMAS_ON) C.push(this.card({ em: '🎄', gc: '#e3efe3', n: '성탄 포토존', w: '바깥 성탄 트리 앞', s: `트리 앞에서 친구들과 성탄 사진을 찍어요${INV.d.bd.xmas ? ' · 🎄 배지 보유' : ''}`, a: [['xmas', '📸 가는 길', 1]] }));
    const EVC = []; { const d = INV.d.ev || {}, ss = EV.season(), np = Object.values(d.ppl || {}).filter(r => r.n).length, nf = Object.values(d.ppl || {}).filter(r => r.st >= 4).length, tail = `<br>만난 이웃 <b>${d.meet || 0}</b>분 · 기억하는 이웃 ${np}분${nf ? ` · 🕊 새가족 ${nf}분` : ''}`;
      if (ss) EVC.push(this.card({ em: '🎅', gc: '#fbe3e3', n: '호데이 · 찬양하며 호빵 나누기', live: '성탄 시즌', w: '모리아홀 정문 동쪽 인도 부스', s: `산타모자와 빨간 망토를 입고 찬양팀과 함께 · 찜기 김을 지키며 팥·야채·피자 호빵을 상대에 맞게 건네고 성탄 예배 초대장을 전해요${d.hp ? `<br>지금까지 나눈 호빵 <b>${d.hp}</b>개` : ''}${tail}`, a: [['evhd', '🎅 호데이 나가기', 1]] }));
      if (ss) EVC.push(`<div class="gmTip">🎄 성탄 시즌(12월 ~ 1월 6일)에는 <b>노방전도 대신 호데이</b>로 거리에 나가요 · 정문 옆 호데이 부스에서도 바로 함께할 수 있어요 · 1월 7일부터 다시 노방전도</div>`);
      else EVC.push(this.card({ em: '🚶', gc: '#e6eef6', n: '노방전도', w: '모리아홀 앞 인도 (성탄 시즌 외 1년 내내)', s: `핫팩·따뜻한 차·교회 안내 카드를 들고 거리로 · 지나가는 이웃의 신호(바쁨 · 지침 · 호기심 · 거절)를 읽고 존중하며 다가가요 · 거리의 이웃은 평소에도 오가요 · 모두의 마음 온도가 100°가 되면 그분이 교회를 찾아와요${tail}`, a: [['evst', '🚶 거리로 나가기', !ss]] }));
      { const kv = INV.d.kv || {}, op = Object.values(kv.h || {}).filter(r => r.c >= 3).length; EVC.push(this.card({ em: '🚪', gc: '#e3efdc', n: '문고리 심방', live: VISIT474.on ? '심방 중' : '', w: '동네 빌라와 주택 · 새로 지은 모리아 아파트', s: `주일학교 친구와 성도님 댁을 골라 가게에서 물품을 사고, 전도지와 말씀 카드를 넣어 문고리에 걸고 기도하고 와요${kv.n ? `<br>지금까지 다녀온 심방 <b>${kv.n}</b>번${op ? ` · 🕊 마음을 연 가정 ${op}곳` : ''}` : ''}`, a: [['kv', VISIT474.on ? '📒 심방 수첩' : '🚪 심방 가기', 1]] })); }
      EVC.push(`<div class="gmTip">💡 밀어붙이면 마음 온도가 내려가요 · 바쁜 분은 짧게, 거절하는 분은 축복하며 보내 드리는 것도 점수예요 · 📒 전도 일지에서 만난 이웃을 위해 기도할 수 있어요</div>`); }
    $('gmList').innerHTML = (this.tab === 'job' ? JB : this.tab === 'ev' ? EVC : C).join(''); },
  async warpOut(x, z, ry) { if (app.state !== 'play') return false; await goFloor(1, true); if (app.state !== 'play') return false;
    const p = app.player.pos, gy = app.world?.groundAt(x, z, SITE_Y + 1); p.set(x, (gy ?? SITE_Y) + 0.02, z); app.player.vel.set(0, 0, 0); app.player.root.rotation.y = ry; app.camCtl.yaw = ry - Math.PI; app.camCtl.pitch = 0.25; app.camCtl.dist = 5; app.camCtl.want = 5; return true; },
  async act(k) { this.close(); await nextFrame();
    if (HS.lockActive && HS.lockActive() && !k.startsWith('hs') && k !== 'rank') { HS.blockWarn('⛔ 숨바꼭질 진행 중에는 다른 활동으로 이동할 수 없어요 · 먼저 게임을 마쳐 주세요'); return; }
    if (EV.on && k !== 'evhd' && k !== 'evst' && k !== 'rank') EV.exit();
    if (k === 'hsWatch') { if (app.bld.current !== 1) await goFloor(1); HS.watch(); HS.watchLive(); return; }
    if (k === 'hsSoloS' || k === 'hsSoloH') { await HS.soloStart(k === 'hsSoloS' ? 'seek' : 'hide'); return; }
    if (k === 'hs' || k === 'hsJoin' || k === 'hsNew') { if (app.bld.current !== 1) await goFloor(1); HS.watch(); HS.open = true; if (k === 'hsNew') await HS.create(); else if (k === 'hsJoin' && !HS.members().includes(net.uid)) await HS.join(); HS.ui(); return; }
    if (k === 'kv') { VISIT474.book(); return; }
    if (k === 'sp') { SPY450.panel(); return; } if (k === 'spJoin') { SPY450.join(); return; }
    if (k === 'kk') { RUN446.panel(); return; } if (k === 'kkJoin') { RUN446.join(); return; }
    if (k === 'race') RACE.prep('solo'); else if (k === 'raceJoin') RACE.join(); else if (k === 'rank') RK.open();
    else if (k === 'olyJoin' || k === 'oly') { if (app.bld.current !== 3) await goFloor(3); if (k === 'olyJoin') OLY.join(); else ui.toast('🔔 모리아홀로 들어가 보세요'); }
    else if (k === 'bar') BAR.enter();
    else if (k === 'mkt') { await this.warpOut(175.7, -29.4, Math.PI); ui.toast('🧺 시장 입구에 계신 정 권사님께 말을 걸어 보세요'); }
    else if (k === 'dlv' || k === 'cvs') { if (JOB450.on || JOB450.store.on) return ui.toast('이미 알바를 하고 있어요'); if (k === 'dlv') await this.warpOut(1.6, 14.9, Math.PI); else await this.warpOut(111.6, 13.5, 0); await wait(200); ui.toast(k === 'dlv' ? '🛵 픽업대에 계신 분께 말을 걸어 보세요' : '🏪 계산대에 계신 점장님께 말을 걸어 보세요'); }
    else if (k === 'plog') { if (!CLN.built) CLN.build(); const S = CLN.st; if (!S) return ui.toast('조금 뒤에 다시 해 주세요'); if (Math.hypot(app.player.pos.x - S.x, app.player.pos.z - S.z) > 3) { await this.warpOut(S.x, S.z, Math.PI); await wait(150); } if (!CLN.on || CLN.vc()) { if (CLN.vc()) CLN.stop(true); CLN.start(); } }
    else if (k === 'leaf') { if (!CLN.built) CLN.build(); const S = CLN.st; if (!S) return ui.toast('조금 뒤에 다시 해 주세요'); if (Math.hypot(app.player.pos.x - S.x, app.player.pos.z - S.z) > 3) { await this.warpOut(S.x, S.z, Math.PI); await wait(150); } if (CLN.on) CLN.stop(true); CLN.startLeaves(); }
    else if (k === 'vac') { if (app.bld.current !== 1) await goFloor(1, true); if (app.state !== 'play') return; const ctx = app.bld.ctx; if (!ctx) return; CLN.indoor(ctx); const C = CLN.cart; app.player.pos.set(C.x - 1.3, levelY(1) + 0.02, C.z); app.player.vel.set(0, 0, 0); app.player.root.rotation.y = Math.PI / 2; app.camCtl.yaw = -Math.PI / 2; await wait(150); CLN.cartPanel(); }
    else if (k === 'evhd' || k === 'evst') EV.enter(k === 'evhd' ? 'hd' : 'st');
    else if (k === 'vl' || k === 'gd') PK.enter(k); else if (k === 'go') GO.enter();
    else if (k === 'pt') { if (app.bld.current !== -1) await goFloor(-1); if (app.state !== 'play') return; const p = app.player.pos; p.set(0.35, levelY(-1) + 0.02, -10.25); app.player.vel.set(0, 0, 0); app.player.root.rotation.y = Math.PI / 2; PT.enter(); }
    else if (k === 'lost') { if (!LOST.near(app.player.pos)) { await this.warpOut(9.0, 16.4, -2.2); await wait(150); } LOST.openLobby(); }
    else if (k === 'xmas') { const T = XMAS.wpos() || { x: -48.6, z: 17.15 }; await this.warpOut(T.x, T.z + 3.2, Math.PI); ui.toast('🎄 트리 앞에서 사진을 찍어 보세요'); } }
};
return GAMES;
}
