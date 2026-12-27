/* v476: 💿 메인화면 음악 — 모리아 레코드에 진열된 앨범의 곡을 돌아가며 틀어요
   - 메인화면(타이틀 · 메뉴 · 닉네임)에서는 공식 유튜브 영상을 작은 카드로 재생해요 (화면 200×200 · 가리지 않음)
   - 캐릭터 고르기 · 드론 투어처럼 카드를 놓을 자리가 없는 화면, 유튜브를 틀 수 없는 때에는 잔잔한 피아노가 대신 나와요
   - 들은 곡은 기기에 적어 두고 모든 곡을 한 번씩 들려준 뒤에 다시 섞어요 */
const KEY = 'moriahTitleHeard', WAIT = 6000, MAX_ERR = 5;

const CSS = `#tNow{position:fixed;z-index:37;left:18px;top:66px;display:flex;gap:12px;width:min(344px,calc(100vw - 36px));padding:8px;border-radius:16px;background:rgba(18,16,26,.72);border:1px solid rgba(255,230,190,.22);color:#fff3dc}
#tNow[hidden]{display:none}
#tNow .tnV{flex:none;width:200px;height:200px;border-radius:10px;overflow:hidden;background:#000}#tNow iframe{display:block;width:200px;height:200px;border:0}
#tNow .tnT{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px;padding:4px 4px 0 0}
#tNow small{font-size:12px;color:#e8c271;font-weight:700}#tNow b{font-size:15px;line-height:1.35;word-break:keep-all;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}
#tNow span{font-size:12.5px;color:#d9cdb8;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
#tNow button{margin-top:auto;height:44px;border-radius:12px;border:1px solid rgba(255,230,190,.25);background:rgba(255,255,255,.1);color:#fff6e4;font:inherit;font-size:14px;font-weight:700;cursor:pointer}
@media(orientation:portrait) and (max-height:760px){#tNow{left:66px;top:10px;width:min(344px,calc(100vw - 76px))}#tNow.onTitle{left:18px;width:min(344px,calc(100vw - 36px))}}
@media(orientation:portrait){#tNow.onTitle{top:42%;left:50%;transform:translateX(-50%)}}
@media(orientation:landscape){#tNow.onTitle{left:auto;right:18px;top:auto;bottom:40px}}
@media(orientation:landscape) and (max-height:560px){#tNow{top:62px;left:8px;flex-direction:column;gap:6px;width:218px}#tNow small,#tNow span{display:none}#tNow b{-webkit-line-clamp:1;font-size:13px}#tNow button{height:36px;margin:0}#tNow.onTitle{left:auto;right:8px;bottom:8px}}`;

export function createTitleBgm({ $, net, defaults, valid, sold, loadYT, piano, inTour }) {
  let want = false, done = false, card = null, yt = null, cur = null, pool = null, st = -1, played = false, since = 0, errs = 0, failed = false, held = false, timer = 0, gen = 0;

  const heard = () => { try { const a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (_) { return []; } };
  const remember = a => { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (_) {} };
  const shown = id => { const e = $(id); return !!e && !e.classList.contains('hide'); };
  const limit = (p, ms) => Promise.race([p, new Promise(r => setTimeout(() => r(null), ms))]);

  /* 운영자가 발매 · 내린 앨범까지 반영한 목록 — 서버에 닿지 않으면 기본 앨범 */
  async function songs() {
    let albums = defaults();
    try {
      if (await limit(net.ready, 3000)) {
        const s = await limit(net.D.get(net.D.ref(net.db, 'records')), 3000), R = s && s.val();
        if (R && R.albums) albums = Object.values(R.albums).map(a => ({ a: String(a.a || ''), g: a.g, tr: Object.values(a.tr || {}).map(t => [t.v, String(t.n || '')]) }));
        else if (R && R.seeded) albums = [];
      }
    } catch (e) { console.warn('[title bgm] 앨범 목록', e); }
    const seen = new Set();
    return albums.filter(sold).flatMap(A => A.tr.map(t => ({ v: t[0], n: t[1], a: A.a }))).filter(t => valid(t.v) && !seen.has(t.v) && seen.add(t.v));
  }
  function pick() {
    let h = heard(), left = pool.filter(t => !h.includes(t.v));
    if (!left.length) { const last = h[h.length - 1]; h = []; left = pool.filter(t => t.v !== last); if (!left.length) left = pool; }
    const t = left[Math.floor(Math.random() * left.length)]; remember([...h, t.v]); return t;
  }
  function mount() {
    const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s);
    card = document.createElement('div'); card.id = 'tNow'; card.hidden = true;
    card.innerHTML = '<div class="tnV"><div></div></div><div class="tnT"><small>💿 모리아 레코드</small><b></b><span></span><button type="button">⏭ 다음 곡</button></div>';
    card.querySelector('button').onclick = () => { errs = 0; next(); };
    document.body.appendChild(card);
  }
  function label() { card.querySelector('b').textContent = cur.n; card.querySelector('.tnT span').textContent = cur.a; }
  function next() { if (!yt || done) return; cur = pick(); label(); played = false; since = performance.now(); held = false; try { yt.loadVideoById(cur.v); } catch (_) { giveUp(); } }
  function giveUp() { failed = true; try { yt?.destroy(); } catch (_) {} yt = null; tick(); }

  async function open() {
    const g = ++gen; since = performance.now(); played = false;
    try {
      pool ||= await songs(); if (g !== gen) return; if (!pool.length) return giveUp();
      const YT = await loadYT(); if (g !== gen) return;
      if (!card) mount(); cur = pick(); label(); since = performance.now();
      const mine = f => e => { if (g === gen) f(e); };
      yt = new YT.Player(card.querySelector('.tnV > div'), { width: 200, height: 200, videoId: cur.v, playerVars: { autoplay: 1, playsinline: 1, rel: 0, fs: 0, controls: 0 },
        events: {
          onReady: mine(e => { e.target.setVolume(55); if (want && where() !== 'away') e.target.playVideo(); else held = true; }),
          onStateChange: mine(e => { st = e.data; if (st === 1) { played = true; errs = 0; } if (st === 0) next(); tick(); }),
          onError: mine(() => { if (++errs >= Math.min(MAX_ERR, pool.length)) giveUp(); else next(); }) } });
    } catch (e) { if (g === gen) { console.warn('[title bgm] 유튜브', e); giveUp(); } }
  }
  /* home = 카드를 놓을 수 있는 메인화면 · away = 자리가 없는 화면 · null = 화면이 바뀌는 중 */
  function where() { if (shown('charPick') || inTour()) return 'away'; return shown('title') || shown('tMenu') || shown('lobby') ? 'home' : null; }
  function tick() {
    if (done) return; const w = where(); if (!w) return;
    const home = w === 'home', video = want && home && !failed;
    if (card) { card.hidden = !(video && yt); card.classList.toggle('onTitle', shown('title')); }
    if (yt?.playVideo) {
      if (!video && !held) { held = true; try { yt.pauseVideo(); } catch (_) {} }
      else if (video && held) { held = false; since = performance.now(); try { yt.playVideo(); } catch (_) {} }
    }
    // 영상이 나오는 동안엔 피아노를 멈추고, 6초 안에 시작하지 못하면 (자동재생이 막힌 기기 등) 피아노로 채워요
    const needPiano = want && (!video || (!played && performance.now() - since > WAIT));
    if (needPiano && !piano.on()) piano.start(); else if (!needPiano && piano.on()) piano.stop(0.8);
    $('tSound').textContent = want ? '🔊' : '🔈';
  }
  return {
    get on() { return want; },
    start() { if (done) return; want = true; if (!gen) open(); timer ||= setInterval(tick, 300); tick(); },
    mute() { want = false; tick(); },
    /* 타운에 들어가면 끝 — 소리를 줄이고 플레이어를 없애요 */
    leave() {
      if (done) return; done = true; want = false; gen++; clearInterval(timer); if (piano.on()) piano.stop(2.5);
      const p = yt; yt = null; if (!p) { card?.remove(); return; }
      let v = 55; const f = setInterval(() => { v -= 5; try { p.setVolume(Math.max(0, v)); } catch (_) {} if (v <= 0) { clearInterval(f); try { p.destroy(); } catch (_) {} card?.remove(); } }, 100);
    },
  };
}
