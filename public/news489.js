/* v489: 🌅 접속 소식창 — 2027 새해맞이. 띄우고 닫는 일은 app.js의 EVP356이 하고, 여기에는 내용과 모양만 있어요.
   - 소식을 바꿀 때: NEWS와 MORE를 고치고 KEY의 번호를 올려 주세요 (「오늘 하루 그만 보기」를 누른 사람에게도 새 소식이 다시 보여요)
   - 단추: go = 활동 바로 열기 (games.js의 act) · poi = 그곳으로 길 안내 · 그림은 assets/news489 (실제 게임 화면) */
export const KEY = 'moriahEvp489';
export const inSeason = (d = new Date()) => d >= new Date(2026, 11, 26) && d < new Date(2027, 1, 1);   // 2027년 1월 31일까지

const NEWS = [
  { t: '새로 생긴 게임', L: [
    { im: 'spy', n: '정탐꾼과 파수꾼', s: '단서 쪽지를 풀어 숨은 보석을 진영으로 날라요. 혼자서도 가상 친구들과 할 수 있어요.', b: '게임 하러 가기', go: 'sp' },
    { im: 'run', n: '까치고개 장애물 달리기', s: '사당역에서 모리아홀까지 740m를 함께 달려요.', b: '달리러 가기', go: 'kk' },
    { im: 'race', n: '남부순환로 카 레이스', s: '운전면허를 따고 연습 거리를 채우면 달릴 수 있어요.', b: '운전학원 길 안내', poi: '모리아 운전학원' }] },
  { t: '새 알바', L: [
    { im: 'dlv', n: '배달 알바', s: '콜을 받고 스쿠터로 동네 34곳에 배달해요. 문 앞에 두고 완료 사진까지 찰칵!', b: '배달하러 가기', go: 'dlv' },
    { im: 'cvs', n: '편의점 알바', s: '바코드 계산부터 물류차 하차와 진열까지 해요.', b: '출근하기', go: 'cvs' },
    { im: 'mkt', n: '인헌시장 장보기', s: '심부름을 하고 호떡과 붕어빵도 먹어요.', b: '시장으로 가기', go: 'mkt' }] },
  { t: '찾아가 볼 곳', L: [
    { im: 'gom', n: '모리아 곰탕', s: '자리에 앉아 주문하고, 간을 맞춰 따끈하게 한 그릇.', b: '곰탕집 길 안내', poi: '모리아 곰탕' },
    { im: 'kv', n: '문고리 심방', s: '새로 지은 모리아 아파트와 동네 집에 선물과 기도를 전해요.', b: '심방 가기', go: 'kv' }] }];
const MORE = [
  ['거리', '사당역에서 까치고개까지 실제 거리처럼 새로 지었어요'],
  ['실내', '모리아홀과 카페, 동네 가게 안이 더 자세해졌어요'],
  ['탈것', '귀여운 헬멧을 쓰고, 넘어지면 아픈 표정을 지어요'],
  ['전도', '관심을 준 이웃이 교회에 오면 특별 달란트 200을 받아요'],
  ['음악', '첫 화면에서 모리아 타운 음악이 바로 나와요'],
  ['친구', '접속한 친구가 어디에서 무엇을 하는지 보여요'],
  ['로그인', '구글로 로그인하면 다른 기기에서도 내 캐릭터를 이어 써요']];

/* 새해 아침: 해 · 산 · 모리아홀과 교회 · 연 */
const win = (x, y, c, r, w = 5, h = 6, gx = 10, gy = 11) => Array.from({ length: c * r }, (_, i) => (i * 7 + c) % 5 < 3 ? `<rect x="${x + i % c * gx}" y="${y + (i / c | 0) * gy}" width="${w}" height="${h}"/>` : '').join('');
const kite = (x, y, c, cls) => `<g class="${cls}"><path d="M${x} ${y + 24}q-12 24 4 58" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width=".8"/><g transform="translate(${x} ${y}) rotate(-12)"><path d="M-12-16h24v32h-24z" fill="#fffaf0"/><path d="M-12-16h24v9h-24z" fill="${c}"/><circle r="4.6" cy="3" fill="none" stroke="${c}" stroke-width="2.6"/></g></g>`;
const SCENE = `<svg class="nwSky" viewBox="0 0 440 216" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <defs><linearGradient id="nwA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c3a63"/><stop offset=".42" stop-color="#4d6690"/><stop offset=".68" stop-color="#e58a6a"/><stop offset="1" stop-color="#ffd08a"/></linearGradient>
  <radialGradient id="nwB"><stop offset="0" stop-color="#fff0c4" stop-opacity=".95"/><stop offset=".35" stop-color="#ffc677" stop-opacity=".55"/><stop offset="1" stop-color="#ffb066" stop-opacity="0"/></radialGradient></defs>
  <path d="M0 0h440v216H0z" fill="url(#nwA)"/>
  <g class="nwSun"><circle cx="220" cy="160" r="112" fill="url(#nwB)"/><circle cx="220" cy="160" r="27" fill="#fff3d2"/></g>
  <path d="M0 172q46-26 92-10t86-8q44-20 88 4t84-8q46-20 90 8v58H0z" fill="#9c5f69"/>
  <path d="M0 190q60-22 118-8t112-2q58-14 108 2t102-8v42H0z" fill="#5d4560"/>
  ${kite(66, 104, '#d8452f', 'nwK')}${kite(376, 96, '#2f6db0', 'nwK b')}
  <g fill="#28304e"><path d="M0 200h22v-20h30v14h22v-30h34v38h20v-16h26v22h38v8h44v-4h36v-18h26v12h26v-30h36v26h24v-16h30v20h26v20H0z"/>
    <path d="M150 216v-74h52v74z"/><path d="M262 216v-40l22-20 22 20v40zM281 158v-28h6v28zM275 136h18v5h-18z"/></g>
  <g fill="#ffd98c">${win(156, 149, 4, 5, 6, 6, 12, 12)}${win(80, 172, 3, 3)}${win(331, 182, 3, 2)}<path d="M279 190q5-9 10 0v14h-10z"/></g>
  <path d="M0 216v-6q110-9 220-4t220-2v12z" fill="#1d2540"/></svg>`;

const btn = o => `<button class="nwGo" ${o.go ? `data-egm="${o.go}"` : `data-epoi="${o.poi}"`}>${o.b}</button>`;
const card = o => `<article class="nwC"><img src="assets/news489/${o.im}.webp" alt=""><div><h4>${o.n}</h4><p>${o.s}</p>${btn(o)}</div></article>`;
export const html = () => `<div class="evpC" role="dialog" aria-modal="true" aria-labelledby="nwT"><button class="evpX" data-ex="1" aria-label="닫기">✕</button>
  <header class="nwTop">${SCENE}<div><small>2027 HAPPY NEW YEAR</small><h2 id="nwT">모리아의 새해맞이</h2><p>그동안 타운이 훌쩍 자랐어요.<br>새해에도 함께 놀아요!</p></div></header>
  ${NEWS.map(g => `<section><h3>${g.t}</h3><div class="nwG${g.L.length % 2 ? ' odd' : ''}">${g.L.map(card).join('')}</div></section>`).join('')}
  <section><h3>이것도 새로워졌어요</h3><dl class="nwM">${MORE.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl></section>
  <div class="evpF"><label><input type="checkbox" id="evpNo"> 오늘 하루 그만 보기</label><button data-ex="1">확인</button></div></div>`;

export const CSS = `#evp356{position:fixed;inset:0;z-index:80;display:none;align-items:center;justify-content:center;background:rgba(14,20,38,.6);backdrop-filter:blur(3px);padding:14px}
#evp356.show{display:flex;animation:evpIn .35s ease}@keyframes evpIn{from{opacity:0}}@keyframes evpPop{from{transform:translateY(24px) scale(.96)}}
.evpC{position:relative;width:min(440px,100%);max-height:calc(100vh - 28px);max-height:calc(100dvh - 28px);overflow:auto;overscroll-behavior:contain;border-radius:22px;background:#fbf5ea;box-shadow:0 22px 60px rgba(0,0,0,.45);color:#2b2a33;word-break:keep-all;animation:evpPop .4s cubic-bezier(.2,1.2,.4,1)}
.evpC button{font-family:inherit;cursor:pointer;touch-action:manipulation}.evpC button:focus-visible{outline:3px solid #e8913a;outline-offset:2px}
.evpX{position:absolute;top:10px;right:10px;width:36px;height:36px;border-radius:50%;border:0;background:rgba(20,30,56,.5);color:#fff;font-size:15px;z-index:2}
.nwTop{position:relative;height:216px;overflow:hidden;color:#fff;text-align:center}.nwSky{position:absolute;inset:0;width:100%;height:100%}.nwTop>div{position:relative;padding:22px 46px 0}
.nwTop small{font-size:12px;font-weight:700;letter-spacing:.14em;color:#ffdc9c}.nwTop h2{margin:3px 0 3px;font-size:27px;font-weight:900;letter-spacing:-.02em;line-height:1.25}.nwTop p{margin:0;font-size:13.5px;line-height:1.45;text-wrap:balance}
.nwSun{animation:nwUp 1.8s cubic-bezier(.2,.7,.2,1) both}@keyframes nwUp{from{transform:translateY(56px)}}
.nwK{animation:nwFly 5s ease-in-out infinite alternate}.nwK.b{animation-duration:6.4s;animation-direction:alternate-reverse}@keyframes nwFly{from{transform:translate(-4px,4px)}to{transform:translate(5px,-5px)}}
.evpC section{padding:18px 16px 0}.evpC h3{margin:0 0 9px;font-size:17px;font-weight:900;color:#24345c}
.nwG{display:grid;grid-template-columns:1fr 1fr;gap:10px}.nwC{display:flex;flex-direction:column;overflow:hidden;border-radius:14px;background:#fff;box-shadow:0 1px 6px rgba(60,44,24,.14)}
.nwC img{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:cover;background:#d9dfe8}.nwC>div{flex:1;display:flex;flex-direction:column;padding:10px 11px 11px;min-width:0}
.nwC h4{margin:0 0 3px;font-size:14.5px;font-weight:800;line-height:1.35}.nwC p{flex:1;margin:0 0 9px;font-size:12.5px;line-height:1.5;color:#5b5862}
.nwGo{width:100%;min-height:40px;border:0;border-radius:10px;padding:8px 6px;background:#c8432d;color:#fff;font-size:13px;font-weight:800}.nwGo[data-epoi]{background:#e6ebf5;color:#24345c}.nwGo:hover{filter:brightness(1.06)}
.nwG.odd>:first-child{grid-column:1/-1;flex-direction:row}.nwG.odd>:first-child img{width:47%;aspect-ratio:auto;height:auto;min-height:100%}.nwG.odd>:first-child h4{font-size:16px}
.nwM{display:grid;grid-template-columns:auto 1fr;gap:7px 12px;margin:0;font-size:13px;line-height:1.5}.nwM dt{font-weight:800;color:#b83a26;white-space:nowrap}.nwM dd{margin:0}
.evpF{position:sticky;bottom:0;display:flex;align-items:center;justify-content:space-between;margin-top:18px;padding:10px 16px;background:#fbf5ea;border-top:1px solid #eadfca;font-size:13px;color:#5b5862}.evpF label{display:flex;align-items:center;gap:7px;min-height:40px;cursor:pointer}.evpF input{width:18px;height:18px;margin:0;accent-color:#24345c}
.evpF button{border:0;border-radius:10px;background:#24345c;color:#fff;font-size:14px;font-weight:800;min-height:40px;padding:0 24px}
@media (prefers-reduced-motion:reduce){#evp356,.evpC,.nwSun,.nwK{animation:none!important}}
`;
