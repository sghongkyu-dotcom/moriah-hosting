/* v476: 💿 메인화면 음악 — 모리아 레코드에 진열된 앨범의 곡을 돌아가며 틀어요
   - 메인화면(타이틀 · 메뉴 · 닉네임)에서는 공식 유튜브 영상을 작은 카드로 재생해요
     (유튜브 규정: 소리만 따로 틀 수 없고, 화면은 200×200보다 작을 수 없고, 가려서도 안 돼요 → 더 줄이지 마세요)
   - v491: 타이틀이 뜨면 첫 곡을 소리 없이 미리 불러와 처음에 멈춰 두고, 화면을 누르면 바로 소리를 내요
   - 캐릭터 고르기 · 드론 투어처럼 카드를 놓을 자리가 없는 화면, 유튜브를 틀 수 없는 때에는 잔잔한 피아노가 대신 나와요
   - 들은 곡은 기기에 적어 두고 모든 곡을 한 번씩 들려준 뒤에 다시 섞어요 */
const KEY = 'moriahTitleHeard', ALB = 'moriahTitleAlbums', WAIT = 6000, MAX_ERR = 5;

const CSS = `#tNow{position:fixed;z-index:37;left:18px;top:66px;width:200px;border-radius:10px;overflow:hidden;background:rgba(18,22,32,.9);color:#eef1f6}
#tNow[hidden]{display:none}
#tNow .tnV{width:200px;height:200px;background:#000}#tNow iframe{display:block;width:200px;height:200px;border:0}
#tNow .tnP{padding:6px;display:flex;flex-direction:column;gap:5px;font-size:12px}
#tNow .tnR{display:flex;align-items:center;gap:7px;min-width:0}
#tNow .tnD{width:34px;height:34px;flex:none;border-radius:50%;background:conic-gradient(from 0deg,#cfd8e3,#f6f8fb,#aab6c4,#eef2f7,#cfd8e3);display:grid;place-items:center}
#tNow .tnD span{width:28px;height:28px;border-radius:50%;background:#30384a center/cover;-webkit-mask:radial-gradient(circle,transparent 3px,#000 4px);mask:radial-gradient(circle,transparent 3px,#000 4px)}
#tNow.spin .tnD{animation:tnSpin 2.4s linear infinite}@keyframes tnSpin{to{transform:rotate(360deg)}}
#tNow .tnT{min-width:0;flex:1}#tNow .tnT b,#tNow .tnT span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#tNow .tnT span{color:#ffd665;font-size:11px}
#tNow button{font:inherit;cursor:pointer}
#tNow .tnC{display:flex;gap:3px;justify-content:space-between}#tNow .tnC button{border:0;border-radius:7px;background:#2a3142;color:#fff;width:29px;height:28px;padding:0;font-size:12px}#tNow .tnC [data-k=pp]{background:#ffcf6a;color:#2a1a10}
#tNow ol{display:none;margin:0;padding:0;list-style:none;max-height:84px;overflow:auto}#tNow.lst ol{display:block}
#tNow li button{display:block;width:100%;text-align:left;border:0;background:none;color:#cfd6e4;padding:5px 4px;font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#tNow li.on button{color:#ffd665;font-weight:800}
@media(orientation:portrait) and (max-height:760px){#tNow{left:66px;top:10px}}
@media(orientation:portrait) and (max-height:700px){#tNow:not(.onTitle) .tnC{display:none}}
#tNow.onTitle{left:auto;right:18px;top:auto;bottom:40px}
@media(max-width:600px){#tNow.onTitle{right:12px;bottom:110px}}
@media(orientation:landscape) and (max-height:560px){#tNow{top:min(62px,calc(100vh - 284px));left:8px}#tNow.onTitle{left:auto;right:8px;top:auto;bottom:8px}#tNow.onTitle .tnC{display:none}}
@media(orientation:landscape) and (max-height:560px) and (max-width:820px){body:has(#tNow:not([hidden])) #tMenu{left:auto;right:8px;transform:none}}`;

export function createTitleBgm({ $, net, defaults, valid, sold, loadYT, piano, inTour }) {
  let want = false, prep = false, done = false, card = null, yt = null, cur = null, pool = null, st = -1, ready = false, played = false, since = 0, errs = 0, failed = false, held = false, paused = false, past = [], timer = 0, gen = 0;

  const heard = () => { try { const a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (_) { return []; } };
  const remember = a => { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (_) {} };
  const shown = id => { const e = $(id); return !!e && !e.classList.contains('hide'); };
  const limit = (p, ms) => Promise.race([p, new Promise(r => setTimeout(() => r(null), ms))]);

  /* 운영자가 발매 · 내린 앨범까지 반영한 목록 — 서버에 닿지 않으면 기본 앨범 */
  function saved() { try { const a = JSON.parse(localStorage.getItem(ALB) || 'null'); return Array.isArray(a) && a.length ? list(a) : null; } catch (_) { return null; } }
  async function songs() {
    let albums = defaults();
    try {
      if (await limit(net.ready, 3000)) {
        const s = await limit(net.D.get(net.D.ref(net.db, 'records')), 3000), R = s && s.val();
        if (R && R.albums) albums = Object.values(R.albums).map(a => ({ t: String(a.t || ''), a: String(a.a || ''), jk: a.jk, g: a.g, tr: Object.values(a.tr || {}).map(t => [t.v, String(t.n || '')]) }));
        else if (R && R.seeded) albums = [];
        if (s) try { localStorage.setItem(ALB, JSON.stringify(albums)); } catch (_) {}   // 다음에는 서버를 기다리지 않고 이 목록으로 바로 시작
      }
    } catch (e) { console.warn('[title bgm] 앨범 목록', e); }
    return list(albums);
  }
  function list(albums) {
    const seen = new Set();
    return albums.filter(sold).flatMap(A => A.tr.map((t, i) => ({ v: t[0], n: t[1], a: A.a, al: A.t, jk: A.jk || A.tr[0][0], i, tr: A.tr }))).filter(t => valid(t.v) && !seen.has(t.v) && seen.add(t.v));
  }
  const heardIt = v => remember([...heard().filter(x => x !== v), v]);
  function pick(but) {
    let h = heard(), left = pool.filter(t => !h.includes(t.v) && t.al !== but);
    if (!left.length) { remember([]); left = pool.filter(t => t.v !== cur?.v && t.al !== but); if (!left.length) left = pool; }
    const t = left[Math.floor(Math.random() * left.length)]; heardIt(t.v); return t;
  }
  function mount() {
    const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s);
    card = document.createElement('div'); card.id = 'tNow'; card.hidden = true;
    // 타운 안 CD플레이어(app.js의 #recPl)와 같은 모양 — 메인화면에서는 ⏏ = 음악 끄기, 📀 = 다른 앨범
    card.innerHTML = '<div class="tnV"><div></div></div><div class="tnP"><div class="tnR"><div class="tnD"><span></span></div><div class="tnT"><b></b><span></span></div></div><div class="tnC">'
      + [['pv', '⏮', '이전 곡'], ['pp', '▶', '재생 · 멈춤'], ['nx', '⏭', '다음 곡'], ['ls', '☰', '곡 목록'], ['ej', '⏏', '음악 끄기'], ['cd', '📀', '다른 앨범']].map(([k, t, n]) => `<button type="button" data-k="${k}" aria-label="${n}" title="${n}">${t}</button>`).join('') + '</div><ol></ol></div>';
    card.onclick = e => {
      const b = e.target.closest('button'); if (!b) return; const k = b.dataset.k; errs = 0;
      if (k === 'ls') return void card.classList.toggle('lst');
      if (k === 'ej') return want ? $('tSound').click() : mute();
      if (k === 'pp') { if (!want) return start(); paused = st === 1 || st === 3; try { paused ? yt.pauseVideo() : yt.playVideo(); } catch (_) {} since = performance.now(); return; }
      if (!want) start();
      if (k === 'pv') { const t = past.pop(); return t ? go(t) : void yt?.seekTo?.(0, true); }
      if (k === 'go') { const t = cur.tr[+b.dataset.i]; return next({ ...cur, v: t[0], n: t[1], i: +b.dataset.i }); }
      next(k === 'cd' ? pick(cur.al) : null);
    };
    document.body.appendChild(card);
  }
  function label() {
    card.querySelector('.tnT b').textContent = cur.al; card.querySelector('.tnT span').textContent = `${cur.i + 1}/${cur.tr.length} · ${cur.n}`; card.querySelector('.tnT').title = `${cur.n} · ${cur.a}`;
    card.querySelector('.tnD span').style.backgroundImage = valid(cur.jk) ? `url(https://i.ytimg.com/vi/${cur.jk}/hqdefault.jpg)` : '';
    card.querySelector('ol').replaceChildren(...cur.tr.map((t, i) => { const l = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.dataset.k = 'go'; b.dataset.i = i; b.textContent = `${i + 1}. ${t[1]}`; l.className = i === cur.i ? 'on' : ''; l.append(b); return l; }));
  }
  function next(t) { if (!yt || done) return; past.push(cur); go(t || pick()); }
  function go(t) { if (!yt || done) return; cur = t; heardIt(t.v); label(); paused = false; played = false; since = performance.now(); held = false; try { yt.loadVideoById(cur.v); } catch (_) { giveUp(); } }
  function giveUp() { failed = true; try { yt?.destroy(); } catch (_) {} yt = null; tick(); }

  async function open() {
    const g = ++gen; since = performance.now(); played = false;
    try {
      const api = loadYT(), fresh = songs(); api.catch(() => {});
      pool ||= saved(); if (pool?.length) fresh.then(p => { if (p.length) pool = p; }); else pool = await fresh;
      if (g !== gen) return; if (!pool.length) return giveUp();
      const YT = await api; if (g !== gen) return;
      if (!card) mount(); cur = pick(); label(); since = performance.now();
      const mine = f => e => { if (g === gen) f(e); };
      yt = new YT.Player(card.querySelector('.tnV > div'), { width: 200, height: 200, videoId: cur.v, playerVars: { autoplay: 1, playsinline: 1, rel: 0, fs: 0, controls: 0, mute: want ? 0 : 1 },
        events: {
          onReady: mine(e => { ready = true; e.target.setVolume(55); if (want) e.target.unMute(); else e.target.mute(); if ((want || prep) && where() !== 'away') e.target.playVideo(); else held = true; }),
          onStateChange: mine(e => { st = e.data; if (st === 1 && !want) { errs = 0; e.target.pauseVideo(); e.target.seekTo(0, true); return; }   // 미리 불러오기 끝 → 처음에 멈춰 두기
            if (st === 1) { played = true; errs = 0; } if (st === 0) next(); tick(); }),
          onError: mine(() => { if (++errs >= Math.min(MAX_ERR, pool.length)) giveUp(); else next(); }) } });
    } catch (e) { if (g === gen) { console.warn('[title bgm] 유튜브', e); giveUp(); } }
  }
  /* home = 카드를 놓을 수 있는 메인화면 · away = 자리가 없는 화면 · null = 화면이 바뀌는 중 */
  function where() { if (shown('charPick') || inTour()) return 'away'; return shown('title') || shown('tMenu') || shown('lobby') ? 'home' : null; }
  function tick() {
    if (done) return; const w = where(); if (!w) return;
    const home = w === 'home', video = want && home && !failed, show = (want || prep) && home && !failed;
    if (card) { card.hidden = !(show && yt); card.classList.toggle('onTitle', shown('title')); const on = want && (st === 1 || st === 3); card.classList.toggle('spin', on); card.querySelector('[data-k=pp]').textContent = on ? '⏸' : '▶'; }
    if (ready && yt && !prep) {
      if (!video && !held) { held = true; try { yt.pauseVideo(); } catch (_) {} }
      else if (video && held) { held = false; since = performance.now(); if (!paused) try { yt.playVideo(); } catch (_) {} }
    }
    // 영상이 나오는 동안엔 피아노를 멈추고, 6초 안에 시작하지 못하면 (자동재생이 막힌 기기 등) 피아노로 채워요
    const needPiano = want && (!video || (!played && !paused && performance.now() - since > WAIT));
    if (needPiano && !piano.on()) piano.start(); else if (!needPiano && piano.on()) piano.stop(0.8);
    $('tSound').textContent = want ? '🔊' : '🔈';
  }
  function start() {
    if (done) return; want = true; prep = paused = false; since = performance.now();
    if (!gen) open();
    else if (ready && yt) { played = st === 1; held = where() === 'away'; try { yt.unMute(); yt.setVolume(55); if (!held) yt.playVideo(); } catch (_) {} }
    timer ||= setInterval(tick, 300); tick();
  }
  function mute() { want = prep = false; tick(); }
  return {
    get on() { return want; },
    /* 타이틀이 뜰 때: 첫 곡을 소리 없이 미리 불러와요. 브라우저가 소리 자동 재생을 허락하면 바로 틀어요 */
    prepare() {
      if (done || want || gen) return; let ok = false; try { const C = new (window.AudioContext || window.webkitAudioContext)(); ok = C.state === 'running'; C.close(); } catch (_) {}
      if (ok) return start(); prep = true; open(); timer ||= setInterval(tick, 300);
    },
    start,
    mute,
    /* 타운에 들어가면 끝 — 소리를 줄이고 플레이어를 없애요 */
    leave() {
      if (done) return; done = true; want = prep = false; gen++; clearInterval(timer); if (piano.on()) piano.stop(2.5);
      const p = yt; yt = null; if (!p) { card?.remove(); return; }
      let v = 55; const f = setInterval(() => { v -= 5; try { p.setVolume(Math.max(0, v)); } catch (_) {} if (v <= 0) { clearInterval(f); try { p.destroy(); } catch (_) {} card?.remove(); } }, 100);
    },
  };
}
