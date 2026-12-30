/* v491: 🎵 메인화면 음악 — 모리아 타운 음악 네 곡을 돌아가며 틀어요 (직접 만든 음원 · 찬송가는 저작권이 끝난 멜로디)
   - 음원을 미리 받아 두었다가 바로 틀어요. 브라우저가 자동 재생을 막으면 화면을 처음 누르는 순간 시작해요
   - 유튜브 곡은 쓰지 않아요: 유튜브 규정이 소리만 따로 트는 것과 200×200보다 작은 화면을 금지해요
   - 음원을 틀 수 없을 때에만 잔잔한 피아노가 대신 나와요 */
const DIR = 'assets/bgm491/', VOL = 0.55;
const SONGS = [['day', '낮 산책'], ['evening', '저녁 노을'], ['night', '밤 골목'], ['hymn', '나 같은 죄인 살리신']];

const CSS = `#tNow{position:fixed;z-index:37;left:64px;top:20px;display:flex;align-items:center;height:32px;max-width:calc(100vw - 76px);padding:0 0 0 11px;border-radius:999px;background:rgba(10,10,20,.4);border:1px solid rgba(255,235,200,.22);color:#fff3dc;font-size:12px;backdrop-filter:blur(6px)}
#tNow[hidden]{display:none}
#tNow span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#tNow button{position:relative;flex:none;width:32px;height:30px;padding:0;border:0;background:none;color:#e8c271;font-size:12px;cursor:pointer}
#tNow button::after{content:"";position:absolute;inset:-7px -6px}
@media(max-width:600px),(max-height:500px){#tNow.onTitle{display:none}}`;   // 좁은 첫 화면은 제목 · 접속 인원과 겹쳐서 메뉴부터 보여요

export function createTitleBgm({ $, piano, inTour }) {
  const h = new Date().getHours();
  let i = h >= 6 && h < 17 ? 0 : h >= 17 && h < 20 ? 1 : 2;   // 첫 곡은 지금 시간에 어울리는 곡
  let want = false, done = false, failed = false, errs = 0, card = null, timer = 0;
  const el = new Audio(); el.volume = VOL;
  const shown = id => { const e = $(id); return !!e && !e.classList.contains('hide'); };
  const load = () => { el.src = DIR + SONGS[i][0] + '.mp3'; };

  function mount() {
    const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s);
    card = document.createElement('div'); card.id = 'tNow'; card.hidden = true;
    card.innerHTML = '<span></span><button type="button" aria-label="다음 곡" title="다음 곡">⏭</button>';
    card.querySelector('button').onclick = e => { e.stopPropagation(); errs = 0; next(); };
    document.body.appendChild(card);
  }
  function next() { if (done) return; i = (i + 1) % SONGS.length; load(); if (want) play(); tick(); }
  function play() {
    if (failed || document.hidden) return Promise.resolve();
    return el.play().catch(e => { if (e.name === 'NotAllowedError') { want = false; tick(); } });   // 아직 화면을 누르지 않음 → 누르면 다시 시작
  }
  function tick() {
    if (done) return;
    if (card) { card.classList.toggle('onTitle', shown('title')); card.hidden = !(want && !failed && !inTour() && (shown('title') || shown('tMenu') || shown('lobby'))); card.querySelector('span').textContent = '♪ ' + SONGS[i][1]; }
    const needPiano = want && failed;
    if (needPiano && !piano.on()) piano.start(); else if (!needPiano && piano.on()) piano.stop(0.8);
    $('tSound').textContent = want ? '🔊' : '🔈';
  }
  el.addEventListener('playing', () => { errs = 0; });
  el.addEventListener('ended', next);
  el.addEventListener('error', () => { if (done || failed) return; if (++errs >= SONGS.length) { failed = true; tick(); } else next(); });
  document.addEventListener('visibilitychange', () => { if (done) return; if (document.hidden) el.pause(); else if (want) play(); });   // 다른 앱으로 가면 쉬어요

  return {
    get on() { return want; },
    preload() { if (done || el.src) return; el.preload = 'auto'; load(); },
    start() { if (done) return; want = true; if (!card) mount(); if (!el.src) load(); timer ||= setInterval(tick, 300); play(); tick(); },
    mute() { want = false; el.pause(); tick(); },
    /* 타운에 들어가면 끝 — 소리를 줄이며 꺼요 */
    leave() {
      if (done) return; done = true; want = false; clearInterval(timer); card?.remove(); if (piano.on()) piano.stop(2.5);
      const f = setInterval(() => { el.volume = Math.max(0, el.volume - 0.05); if (el.volume <= 0.01 || el.paused) stop(); }, 100), stop = () => { clearInterval(f); clearTimeout(t); el.pause(); el.removeAttribute('src'); el.load(); }, t = setTimeout(stop, 1500);   // 아이폰은 소리 크기를 바꿀 수 없어 시간으로도 끝내요
    },
  };
}
