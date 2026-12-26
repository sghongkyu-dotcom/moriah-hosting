// v461: 배달 코너 드리프트 — 코너 앞에서 알려 주고, 깔끔하게 돌면 음식도 안전하고 보너스 · 너무 길게 미끄러지면 음식이 쏠려요.
export function createDrift450(D, J) {
  const { RIDE, RIDE416, THR427, IS_TOUCH, app } = D, $ = D.$, SV = f => `<svg viewBox="0 0 24 24" width="66%" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"${f}><path d="M18 20v-6a5 5 0 0 0-5-5H5M10 4 5 9l5 5"/></svg>`, ARR = { L: SV(''), R: SV(' style="transform:scaleX(-1)"') }, MAX = 8;
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  const S = {
    d: null, calm: 0, at: null, msg: 0, sig: '',
    CSS: `
#jbDf{position:fixed;left:50%;bottom:calc(150px + env(safe-area-inset-bottom));transform:translate(-50%,12px);z-index:27;display:flex;align-items:center;gap:10px;padding:7px 17px 7px 8px;border-radius:99px;background:rgba(12,24,40,.9);color:#fff;pointer-events:none;opacity:0;transition:opacity .15s,transform .15s;box-shadow:0 6px 20px rgba(0,0,0,.4);white-space:nowrap}
#jbDf.on{opacity:1;transform:translate(-50%,0)}#jbDf i{flex:none;width:38px;height:38px;border-radius:50%;display:grid;place-items:center;font:900 25px/1 "Noto Sans KR",sans-serif;background:#2f8bff;box-shadow:0 0 16px 3px rgba(80,160,255,.6)}#jbDf b{display:block;font-size:15px;font-weight:900;line-height:1.3}#jbDf small{display:block;font-size:12px;font-weight:700;color:#b9dcff}#jbDf kbd{font:inherit;font-weight:900;background:#fff;color:#17324d;border-radius:6px;padding:0 7px}
#jbDf u{display:none;position:relative;width:132px;height:9px;margin-top:4px;border-radius:9px;background:linear-gradient(90deg,#59636b 0 var(--a),#38c172 var(--a) var(--b),#ef4a34 var(--b));text-decoration:none}#jbDf u:after{content:'';position:absolute;top:-4px;left:calc(var(--p)*100%);width:5px;height:17px;margin-left:-2px;border-radius:3px;background:#fff;box-shadow:0 0 6px #000}#jbDf.go u{display:block}#jbDf.go small{display:none}#jbDf.go i{background:#38c172;box-shadow:0 0 18px 4px rgba(70,220,130,.6)}#jbDf.bad i{background:#ef4a34;box-shadow:0 0 18px 4px rgba(255,70,50,.7)}#jbDf.win{background:rgba(16,92,58,.95)}#jbDf.win i{background:#ffc93a;color:#4a3000}#jbDf.win small{color:#c9ffdf}
body.jbCue #th427b button[data-k=tB]{border-color:#7fc0ff;animation:jbdc .5s infinite alternate}@keyframes jbdc{to{background:rgba(47,139,255,.85);box-shadow:0 0 22px 5px rgba(80,160,255,.8)}}
@media (max-height:480px){#jbDf{bottom:calc(104px + env(safe-area-inset-bottom));padding:4px 13px 4px 5px}#jbDf i{width:29px;height:29px;font-size:18px}#jbDf b{font-size:13px}#jbDf small{font-size:10.5px}#jbDf u{width:100px}}
@media (prefers-reduced-motion:reduce){#jbDf{transition:none}body.jbCue #th427b button[data-k=tB]{animation:none;background:rgba(47,139,255,.85)}}`,
    init() { const e = document.createElement('div'); e.id = 'jbDf'; e.innerHTML = '<i></i><div><b></b><small></small><u></u></div>'; document.body.appendChild(e); },
    /* 음식이 버티는 시간 (국물은 짧게) */
    limit() { return 1.75 / Math.max(1, J.order?.f[2] || 1); },
    /* 지금 미끄러짐이 음식에 괜찮은지 */
    get safe() { return !!this.d && this.d.t < this.limit(); },
    get easy() { return this.calm > 0; },
    put(c, i, b, s = '') { const sig = c + i + b + s, e = $('jbDf'); if (sig === this.sig) return; this.sig = sig; e.className = c ? 'on ' + c : ''; if (!c) return; e.querySelector('i').innerHTML = i; e.querySelector('b').innerHTML = b; e.querySelector('small').innerHTML = s; },
    off() { this.d = null; this.calm = this.msg = 0; this.put(''); document.body.classList.remove('jbCue'); },
    /* 도로 쪽을 보고 끝났는지 */
    lined() { const p = J.phone.pts, a = p[0]; let q = p[1]; for (let i = 1; i < p.length && a && Math.hypot(q[0] - a[0], q[1] - a[1]) < 5; i++) q = p[i]; return !q || Math.abs(wrap(Math.atan2(q[0] - a[0], q[1] - a[1]) - RIDE416.h)) < .75; },
    end() { const d = this.d, o = J.order, p = app.player.pos, turn = Math.abs(d.a); this.d = null; if (d.hit || RIDE416.F || turn < .5 || d.t < .3) return;
      if (d.t >= d.lim) { this.msg = 1.4; this.put('bad', '!', '너무 길었어요', '코너를 돌면 바로 놓아 주세요'); return; }
      this.calm = 1.5; const far = !this.at || Math.hypot(p.x - this.at.x, p.z - this.at.z) > 14, fine = turn > .85 && this.lined(), n = fine ? 2 : 1; if (!far) { this.msg = 1.2; this.put('win', '✓', '좋은 드리프트!', '보너스는 코너마다 한 번이에요'); return; }
      this.at = { x: p.x, z: p.z }; o.dn = (o.dn || 0) + 1; const a = o.db || 0; o.db = Math.min(MAX, a + n); this.msg = 1.5; J.snd('coin'); this.put('win', '✓', fine ? '깔끔한 코너!' : '좋은 드리프트!', o.db > a ? `드리프트 보너스 +${o.db - a}` : '이번 배달 보너스를 다 모았어요'); },
    tick(dt) { const o = J.order, T = THR427, R = RIDE416; if (o !== this.o) { this.o = o; this.at = null; } this.calm = Math.max(0, this.calm - dt); if (!o || !RIDE.foot() || J.home.on || app.state !== 'play' || app.menuOpen) { if (this.d || this.sig) this.off(); return; }
      if (T.dr) { if (!this.d) { this.d = { t: 0, a: 0, h: R.h, cn: T.cn, lim: o.got ? this.limit() : 1.75 }; this.msg = 0; document.body.classList.remove('jbCue'); } const d = this.d; d.t += dt; d.a += wrap(R.h - d.h); d.h = R.h; if (T.cn !== d.cn || T.scr > .3) d.hit = 1; const bad = d.t >= d.lim, u = $('jbDf').querySelector('u'); this.put(bad ? 'go bad' : 'go', T.dr.s > 0 ? ARR.L : ARR.R, bad ? '놓으세요!' : d.t < .4 ? '드리프트!' : '지금 놓으면 좋아요!'); u.style.setProperty('--a', '18%'); u.style.setProperty('--b', d.lim / 2.2 * 100 + '%'); u.style.setProperty('--p', Math.min(1, d.t / 2.2)); return; }
      if (this.d) this.end(); if ((this.msg -= dt) > 0) return;
      // 코너가 가까우면 미리 알려 주기 (속도가 빠를수록 일찍)
      const t = J.phone.turn, v = R.v, cue = t && ARR[t.k] && v > 5.5 && !R.F && t.d < 3 + v * .75 && t.d > 1; document.body.classList.toggle('jbCue', !!cue); if (!cue) return this.put('');
      this.put('cue', ARR[t.k], IS_TOUCH ? '브레이크를 누른 채 꺾기' : '<kbd>스페이스</kbd> 누른 채 꺾기', '드리프트로 코너를 돌아 보세요'); }
  };
  return S;
}
