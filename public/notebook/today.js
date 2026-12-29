/* 교사의 ‘오늘’ 화면, 메뉴, 컨디션 (하이브리드 수첩)
   지금 수첩(notebook.js)의 자료와 기능을 그대로 쓰고, 보여 주는 방식만 바꿔요.
   notebook.js 의 draw() 가 끝날 때 CTX.hy(자료) 를 불러 줘요. 모양은 today.css 에 있어요.
   컨디션: S.cd = { '2026-12-29': { f 얼굴 0~4, m 한 줄, s 부장님께 보낸 그대로의 {f, m} } } */
import { $, esc, im, say, draw } from './notebook.js';

const two = n => String(n).padStart(2, '0'), key = n => { const d = new Date(); d.setDate(d.getDate() - n); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`; }, WD = '일월화수목금토';
const I = {
  home: '<path d="M4 11l8-7 8 7v9H4zM10 20v-6h4v6"/>', att: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8 12.500l3 3 5.500-6.500"/>', care: '<path d="M12 20C2 13 4 5 9 5q2 0 3 2 1-2 3-2c5 0 7 8-3 15z"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 2.500v5M16 2.500v5"/>', all: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
  go: '<path d="M9 5l7 7-7 7"/>', back: '<path d="M15 5l-7 7 7 7"/>', ok: '<path d="M5 13l5 5 9-11"/>', bell: '<path d="M5 17q2-2 2-7a5 5 0 0 1 10 0q0 5 2 7zM10 20q2 2 4 0M12 3v2"/>',
  out: '<path d="M14 4H5v16h9M10 12h11M17 8l4 4-4 4"/>',
  mem: '<circle cx="8" cy="8" r="3"/><circle cx="17" cy="9" r="2.500"/><path d="M2 20q0-6 6-6t6 6M15 14q6-1 7 5"/>', book: '<path d="M6 3h12v18H6zM6 3v18M10 3v18"/>',
};
const i = (k, X) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[k] || X || ''}</svg>`;
const FEEL = ['힘들어요', '지쳤어요', '괜찮아요', '좋아요', '기뻐요'], HUE = [262, 305, 85, 140, 45];
const KIND = ['오늘도 자리를 지켜 주셔서 고마워요. 혼자 안고 계시지 않아도 돼요.', '수고 많으셨어요. 오늘은 조금 쉬어 가도 괜찮아요.', '잔잔한 하루도 참 귀해요.', '좋은 마음이 아이들에게도 전해질 거예요.', '기쁜 날이네요. 함께 감사해요!'];
const face = f => `<svg class="fc" viewBox="0 0 48 48" aria-hidden="true" style="--h:${HUE[f]}"><circle cx="24" cy="24" r="22"/><path d="${['M14 21l6-2.500M34 21l-6-2.500', 'M14 21h6M28 21h6', 'M17 19v3M31 19v3', 'M17 19v3M31 19v3', 'M13 21q3.500-5 7 0M28 21q3.500-5 7 0'][f]}M${['16 35Q24 26 32 35', '18 33Q24 30 30 33', '18 32H30', '16 29Q24 38 32 29', '14 28Q24 42 34 28z'][f]}"/></svg>`;
const NAV = [['home', '오늘'], ['att', '출결'], ['care', '심방'], ['cal', '캘린더'], ['all', '전체']];
const PAGE = { att: '출결', all: '전체', mem: '우리 반 명단', les: '반 운영', tal: '반 운영', par: '반 운영' };
const group = t => ['home', 'att', 'all'].includes(t) ? t : ['mem', 'les', 'tal', 'par'].includes(t) ? 'all' : 'care';

let A, was, wrote = null;   // A: 마지막으로 받은 자료
const today = () => (A.S.cd || {})[key(0)];

/* 교사 수첩을 열 때 start, 다른 화면(로그인, 부장, 교육위원회)으로 갈 때 end */
export function end() { document.body.classList.remove('hy'); $('ysc')?.remove(); A = was = wrote = null; menu.h = ''; }
export function start() {
  document.body.classList.add('hy'); if ($('ynav')) return;
  const nav = document.createElement('nav'); nav.id = 'ynav'; nav.setAttribute('aria-label', '수첩 메뉴'); document.body.prepend(nav);
  const h = document.createElement('div'); h.innerHTML = `<div class="w" id="yh"></div><div class="w" id="yhome"><div class="yband" id="yb"><svg class="art" viewBox="0 0 300 400" preserveAspectRatio="xMaxYMid slice" aria-hidden="true"></svg><div id="ybt"></div><button id="ythb" data-y="dz">테마 바꾸기</button></div><div id="ysos"></div><div class="ygrid"><article class="card ya" id="ya"></article><article class="card yc" id="yc"></article><article class="card" id="yw"></article><article class="card" id="yt"></article><article class="card"><div class="yt"><h2>다가오는 일정</h2><button data-y="cal">달력 보기</button></div><div class="soon" data-soon hidden></div><p class="s yno">2주 안에 적어 둔 일정이 없어요.</p></article></div></div><div class="w" id="yall"></div><div class="w" id="ymem"></div>`;
  $('teacher').prepend(...h.children);
  document.addEventListener('click', e => { const b = e.target.closest('[data-y]'); if (b) { const [a, v] = b.dataset.y.split(':'); (Y[a] || (() => go(a)))(v, b); } });
  document.addEventListener('input', e => { if (e.target.id === 'ycm') wrote = e.target.value; });
  document.addEventListener('submit', e => { if (e.target.id === 'ycf') { e.preventDefault(); keep(); say('컨디션을 적어 두었어요. 나만 볼 수 있어요'); } });
  new MutationObserver(menu).observe(document.body, { attributes: true, attributeFilter: ['class'] });   // 캘린더를 열고 닫을 때
}
function go(p) {
  const open = document.body.classList.contains('cal');
  if (p === 'cal') { if (!open) $('calb').click(); return; }
  if (open) $('calb').click();
  A.U.t = p === 'care' ? 'visit' : p; draw(); scrollTo(0, 0);
  if (!$('ynav').contains(document.activeElement)) $('ynav').querySelector('[aria-current]')?.focus({ preventScroll: true });
}
const keep = () => { const c = today(); if (!c) return; if (wrote != null) c.m = wrote.trim(); wrote = null; A.save(); };
const Y = {
  feel(f) { const k = key(0), c = A.S.cd[k]; A.S.cd[k] = { ...(c || {}), f: +f, m: (wrote ?? c?.m ?? '').trim() }; wrote = null; A.save(); $('yc').querySelector(`[data-y="feel:${f}"]`).focus({ preventScroll: true }); },
  send() { keep(); const c = today(), old = c.s; c.s = { f: c.f, m: c.m }; A.save(); say('부장님께 기도를 부탁했어요', () => { c.s = old; A.save(); }); },
  unsend() { const c = today(); delete c.s; A.save(); say('부탁을 거두었어요. 이제 나만 볼 수 있어요'); },
  allp() { $('allp').click(); }, dz() { $('dzb').click(); }, out() { $('out').click(); },
};
function menu() {
  if (!A) return; const on = document.body.classList.contains('cal') ? 'cal' : group(A.U.t), n = A.un.length;
  const h = `<b class="ylogo"><img src="img/f20.webp" alt="">교사 수첩</b>${NAV.map(([k, t]) => `<button data-y="${k}" ${k === on ? 'aria-current="page"' : ''}>${i(k)}<span>${t}</span>${k === 'care' && n ? `<em aria-label="안부가 필요한 친구 ${n}명">${n}</em>` : ''}</button>`).join('')}`;
  if (menu.h !== h) { const f = document.activeElement?.closest('#ynav [data-y]')?.dataset.y; $('ynav').innerHTML = menu.h = h; if (f) $('ynav').querySelector(`[data-y="${f}"]`).focus({ preventScroll: true }); }
}

export function paint(a) {
  A = a; if (!$('ynav')) return; const { sun, S, U, K, T, DEPT, un, wl, W, IC, WD: AT, fk, jo } = a, t = U.t, p = group(t), sub = S.subs[U.me], left = K.filter(k => !k.w).length;
  menu(); if (was !== t) { if (was) scrollTo(0, 0); was = t; }
  $('yhome').hidden = t !== 'home'; $('yall').hidden = t !== 'all'; $('ymem').hidden = t !== 'mem'; $('yh').hidden = t === 'home';
  $('yh').innerHTML = `${p === 'all' && t !== 'all' ? `<button data-y="all">${i('back')}전체</button>` : ''}<h1>${PAGE[t] || '심방'}</h1><p class="s">${esc(DEPT)} ${esc(T[U.me].c)}</p>`;
  if (t === 'mem') $('ymem').innerHTML = `<div class="card"><div class="yt"><h2>우리 반 친구 ${K.length}명</h2></div><div class="ykl">${K.map(k => `<button data-mem="${k.id}">${im(fk(k))}<span><b>${esc(k.n)}</b><small>${esc(k.b ? '생일 ' + k.b : '생일을 아직 몰라요')}</small></span></button>`).join('')}</div></div>`;
  if (t === 'all') $('yall').innerHTML = [['우리 반', [['mem', '우리 반 명단', '친구를 추가하고 고쳐요', 235, I.mem], ['les', '공과 준비', '말씀과 준비물을 챙겨요', 85, IC.les], ['tal', '말씀과 달란트', '암송과 달란트를 적어요', 45, IC.tal], ['par', '부모님께 한마디', '보낼 글을 써 두었어요', 335, IC.par]]], ['심방', [['visit', '학생 심방', '만난 이야기를 적어요', 140, IC.visit], ['pray', '기도 수첩', '기도 제목을 모아요', 285, IC.pray], ['safe', '안전 메모', '알레르기와 보호자', 18, IC.safe], ['new', '새 친구 정착', '4주 동안 함께해요', 110, IC.new]]], ['내 수첩', [['dz', '수첩 테마', '표지와 색을 골라요', 190, I.book], ...($('out').hidden || window.top !== window ? [] : [['out', '로그아웃', '다른 계정으로 들어와요', 260, I.out]])]]].map(([h, L]) => `<h2>${h}</h2><div class="ytile">${L.map(([k, n, s, c, x]) => `<button data-y="${k}" style="--h:${c}">${i('', x)}<b>${n}</b><small>${s}</small></button>`).join('')}</div>`).join('');
  if (t !== 'home') { $('ya').innerHTML = ''; return; }

  const d = new Date(), hr = d.getHours();
  $('ybt').innerHTML = `<p>${d.getMonth() + 1}월 ${d.getDate()}일 ${WD[d.getDay()]}요일</p><h1>${esc(T[U.me].c)}</h1><div class="yme">${im(T[U.me].f)}<span><b>${esc(T[U.me].n)}</b>${esc(DEPT)} 친구 ${K.length}명과 함께해요</span></div>`;
  $('ysos').innerHTML = un.map(x => `<div class="yal">${im(fk(x.k))}<p><strong>${i('bell')}긴급 알림</strong><b>${jo(x.k.n, '이', '가')} ${x.n}주째 못 왔어요</b></p><button data-do="visit:${x.k.id}">심방 적기</button></div>`).join('');
  $('ya').innerHTML = `<div class="yt"><h2>주일 출결</h2><span class="s">${sun} · ${K.length}명 중 ${K.length - left}명 적었어요</span></div><div class="prog"><i style="width:${K.length ? (K.length - left) / K.length * 100 : 0}%"></i></div><div class="yk">${K.map(k => `<div class="${k.w ? 'on' : ''}"><button data-mem="${k.id}" aria-label="${esc(k.n)} 자세히 보기">${im(fk(k))}<b>${esc(k.n)}</b></button><span role="group" aria-label="${esc(k.n)} 출결">${Object.entries(AT).map(([c, n]) => `<button data-w="${k.id}:${c}" aria-pressed="${k.w === c}">${n}</button>`).join('')}</span></div>`).join('') || '<p class="s">아직 친구가 없어요. ‘전체’의 우리 반 명단에서 추가해 주세요.</p>'}</div><div class="act">${left ? '<button data-y="allp">남은 친구 모두 왔어요</button>' : ''}<button class="go" data-do="submit" ${left || sub || !K.length ? 'disabled' : ''}>${sub ? '부장님께 제출했어요' : '부장님께 제출하기'}</button></div>`;

  const c = today(), txt = wrote ?? c?.m ?? '', same = c?.s && c.s.f === c.f && c.s.m === (c.m || ''), typing = document.activeElement?.id === 'ycm' ? $('ycm').selectionStart : -1;
  $('yc').hidden = !S.cd;   // 컨디션을 저장할 수 없을 때(새 규칙을 게시하기 전)는 보이지 않아요
  $('yc').innerHTML = `<h2>오늘 내 마음은 어때요?</h2><p class="s">나만 볼 수 있어요. 기도를 부탁하면 부장님과 담당교역자님도 볼 수 있어요.</p><div class="yf" role="group" aria-label="오늘 컨디션">${FEEL.map((n, f) => `<button data-y="feel:${f}" aria-pressed="${c?.f === f}">${face(f)}<span>${n}</span></button>`).join('')}</div>${c ? `<p class="ykind" role="status">${KIND[c.f]}</p><form id="ycf"><input id="ycm" maxlength="60" aria-label="오늘 마음 한 줄" placeholder="한 줄 남기기 (안 적어도 돼요)" value="${esc(txt)}"><button>적기</button></form>${c.s ? `<div class="ysent"><p class="s">부장님께는 이렇게 보여요</p><div>${face(c.s.f)}<p><b>${esc(T[U.me].n)}이 기도를 부탁했어요</b>${esc(c.s.m || FEEL[c.s.f])}</p></div><div class="act">${same ? '' : '<button data-y="send">바뀐 내용 다시 보내기</button>'}<button data-y="unsend">부탁 거두기</button></div></div>` : '<button class="yask" data-y="send">부장님께 기도 부탁하기</button>'}` : ''}<div class="yw7" aria-label="지난 7일 컨디션">${[6, 5, 4, 3, 2, 1, 0].map(n => { const x = (S.cd || {})[key(n)], g = new Date(); g.setDate(g.getDate() - n); return `<div title="${x ? FEEL[x.f] : '적지 않은 날'}">${x ? face(x.f) : '<i></i>'}<small>${n ? WD[g.getDay()] : '오늘'}</small></div>`; }).join('')}</div>`;
  if (typing >= 0 && $('ycm')) { $('ycm').focus({ preventScroll: true }); $('ycm').setSelectionRange(typing, typing); }

  $('yw').innerHTML = `<div class="yt"><h2>이번 주 심방할 친구</h2><button data-y="week">모두 보기</button></div>${W.map(x => `<div class="yr">${im(fk(x.k))}<p><b>${esc(x.k.n)}</b><small>${x.on ? '챙겨 주셨어요' : x.R.join(', ')}</small></p><button data-do="visit:${x.k.id}">${x.on ? '더 적기' : '심방 적기'}</button></div>`).join('') || '<p class="s">모두 잘 지내고 있어요.</p>'}`;
  const m = S.les[U.me][0].m, md = m.filter(x => x[1]).length;
  const L = [['att', '출결 적기', left ? left + '명 남았어요' : '모두 적었어요', !left && K.length], ['home', '부장님께 제출하기', sub ? '보냈어요' : left ? '출결을 다 적으면 보낼 수 있어요' : '바로 보낼 수 있어요', sub], ['week', '심방할 친구 챙기기', wl.length ? wl.length + '명 남았어요' : '모두 챙겼어요', !wl.length], ['les', '공과 준비물', m.length ? `${m.length}개 중 ${md}개 챙겼어요` : '적어 둔 것이 없어요', m.length && md === m.length], ['par', '부모님께 한마디', S.sent[U.me] ? '글을 복사했어요' : '보낼 글을 써 두었어요', !!S.sent[U.me]]];
  $('yt').innerHTML = `<div class="yt"><h2>이번 주 할 일</h2><span class="s">${L.length}개 중 ${L.filter(x => x[3]).length}개 했어요</span></div>${L.map(([k, n, s, o]) => `<button class="yd ${o ? 'on' : ''}" ${k === 'home' ? `data-do="submit" ${left || sub ? 'disabled' : ''}` : `data-y="${k}"`}><i>${o ? i('ok') : ''}</i><span><b>${n}</b><small>${s}</small></span>${k === 'home' ? '' : i('go')}</button>`).join('')}`;
}

/* 부장, 담당교역자 화면: 최근 7일 안에 기도를 부탁한 선생님. L = [{ i 선생님 순서, n, c, f 얼굴, o: { f, m, a } }], can 심방을 적을 수 있는지 */
export function hugs(L, can) {
  let e = $('yhug'); if (!e) { e = document.createElement('div'); e.id = 'yhug'; e.dataset.tab = 'care'; $('ht2').after(e); e.addEventListener('click', x => { if (x.target.closest('[data-hk]')) setTimeout(() => $('hf').scrollIntoView({ block: 'center' })); }); }
  const N = L.filter(x => x.o.a > key(7)).sort((a, b) => a.o.a < b.o.a ? 1 : -1);
  e.innerHTML = N.length ? `<div class="card"><h2>기도를 부탁한 선생님</h2><p class="s">부장님과 담당교역자님만 볼 수 있어요.</p>${N.map(x => `<div class="yr yh1">${im(x.f)}<p><b>${esc(x.n)}</b><small>${esc(x.c)} · ${+x.o.a.slice(5, 7)}월 ${+x.o.a.slice(8)}일</small></p><div class="yh2">${face(x.o.f)}<span><b>${FEEL[x.o.f]}</b>${esc(x.o.m)}</span></div>${can ? `<button data-hk="${x.i}">만난 이야기 적기</button>` : ''}</div>`).join('')}</div>` : '';
}
