// v455: 배달 알바 — 거칠게 몰거나 음식이 흔들리면 켜지는 경고등 (화면 위 등 · 배달 가방 위 등 · 소리).
import * as THREE from 'three';

export function createWarn450(D, J) {
  const { app, RIDE, RIDE416, THR427 } = D, $ = D.$, clamp = J.clamp;
  const W = {
    lv: 0, g: 0, why: '', hold: 0, n: 0, bt: 0, h: null, v: 0, G: 0,
    CSS: `
#jbW{position:fixed;left:50%;top:calc(138px + env(safe-area-inset-top));transform:translate(-50%,-14px);z-index:27;display:flex;align-items:center;gap:11px;padding:7px 18px 7px 9px;border-radius:99px;background:rgba(16,20,26,.9);color:#fff;pointer-events:none;opacity:0;transition:opacity .18s,transform .18s;box-shadow:0 6px 20px rgba(0,0,0,.4);white-space:nowrap}
#jbW.on{opacity:1;transform:translate(-50%,0)}#jbW i{flex:none;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;font:900 24px/1 "Noto Sans KR",sans-serif;color:#2a1a00;background:#ffb52b;box-shadow:0 0 0 3px #3a424c}#jbW b{display:block;font-size:16px;font-weight:900;line-height:1.25}#jbW small{display:block;font-size:12.5px;font-weight:700;color:#ffdf9c}
#jbW.on i{animation:jbwl 1s infinite;--c:#ffb52b}#jbW.red{background:rgba(74,10,10,.93)}#jbW.red i{color:#fff;background:#ff3a2a;--c:#ff3a2a;animation-duration:.55s}#jbW.red small{color:#ffc9c0}
@keyframes jbwl{0%,55%{box-shadow:0 0 0 3px #3a424c,0 0 24px 7px var(--c);filter:none}56%,100%{box-shadow:0 0 0 3px #3a424c;filter:brightness(.5)}}
#jbWe{position:fixed;inset:0;z-index:25;pointer-events:none;opacity:0;transition:opacity .25s;box-shadow:inset 0 0 64px 10px rgba(255,170,30,.5)}#jbWe.on{opacity:1}#jbWe.red{box-shadow:inset 0 0 80px 14px rgba(255,40,24,.58)}
#jbH .ft .wn{color:#c96a00;font-weight:900}#jbH .ft .wn.red{color:#d92a1a}
@media (max-width:1100px){#jbW{top:calc(114px + env(safe-area-inset-top));padding:4px 14px 4px 6px;gap:8px}#jbW i{width:31px;height:31px;font-size:18px}#jbW b{font-size:13.5px}#jbW small{font-size:11px}#jbWe{box-shadow:inset 0 0 34px 5px rgba(255,170,30,.5)}#jbWe.red{box-shadow:inset 0 0 44px 8px rgba(255,40,24,.58)}}
@media (prefers-reduced-motion:reduce){#jbW,#jbWe{transition:none}#jbW.on i{animation:none;box-shadow:0 0 0 3px #3a424c,0 0 24px 7px var(--c)}}`,
    init() { for (const id of ['jbWe', 'jbW']) { const e = document.createElement('div'); e.id = id; document.body.appendChild(e); } $('jbW').innerHTML = '<i>!</i><div><b></b><small></small></div>'; },
    /* 배달 가방 위의 등 */
    lamp(g) { this.gl ||= new THREE.SphereGeometry(1, 14, 10); const m = new THREE.Mesh(this.gl, new THREE.MeshBasicMaterial({ color: '#d08a2a' })), a = new THREE.Mesh(this.gl, new THREE.MeshBasicMaterial({ transparent: true, opacity: .38, depthWrite: false, blending: THREE.AdditiveBlending })); m.scale.set(.044, .05, .044); a.scale.setScalar(.13); m.position.y = a.position.y = .215; a.visible = false; a.userData.noAO = true; g.add(m, a); return { m, a }; },
    glow(L) { const s = this.lv, on = s && (THR427.calm || J.t % (s > 1 ? .55 : 1) < (s > 1 ? .3 : .55)); L.m.material.color.set(!s ? '#d08a2a' : s > 1 ? on ? '#ff3020' : '#7a1a12' : on ? '#ffc02e' : '#8a641c'); L.a.visible = !!on; if (on) L.a.material.color.set(s > 1 ? '#ff2a18' : '#ffa51e'); },
    /* 넘어지거나 크게 쏟았을 때는 바로 빨간 등 */
    hit(t) { this.g = 1; this.hold = 1.3; this.why = t; },
    off() { this.g = this.hold = this.n = this.G = 0; this.h = null; this.set(0); },
    /* 지금 얼마나 거친지: 0 얌전함 ~ 1 아주 거침 */
    rough(dt) { const R = RIDE416, T = THR427, v = Math.abs(R.v); let d = this.h === null ? 0 : R.h - this.h; d = Math.atan2(Math.sin(d), Math.cos(d)); this.h = R.h; this.G += (v * Math.abs(d) / Math.max(dt, 1e-3) / 9.8 - this.G) * Math.min(1, dt * 9);
      if (R.F) return [1, '넘어졌어요']; if (T.scr > .3) return [1, '벽에 긁히고 있어요']; if (T.dr) { this.G = 0; return J.drift.safe ? [0, ''] : [1, '너무 오래 미끄러졌어요']; } if (J.drift.easy) { this.G = 0; return [0, '']; } const turn = clamp((this.G - .4) / .5, 0, 1) * .8, bo = T.on ? .5 : 0, br = T.brk && v > 3 ? .75 : 0, bu = T.bump > .38 ? .9 : 0, r = Math.min(1, turn + bo + br + bu);
      return [r, bu ? '덜컹! 턱을 넘었어요' : br ? '너무 급하게 멈췄어요' : turn > bo ? '너무 급하게 꺾었어요' : '너무 빨리 달려요']; },
    tick(dt) { const o = J.order; if (!o?.got || o.at || J.home.on || !RIDE.foot() || app.state !== 'play') { if (this.lv || this.g) { if (this.hold > 0 && o?.got) this.hold -= dt; else this.off(); } this.h = null; return; }
      const [r, y] = this.rough(dt); if (this.hold > 0) this.hold -= dt; else this.g += (r - this.g) * Math.min(1, dt * (r > this.g ? 4 : 1.7)); if (r > .3 && this.hold <= 0) this.why = y;
      // 켜질 때와 꺼질 때의 기준을 달리해서 깜빡거리며 바뀌지 않게
      const g = this.g, l = this.lv; this.set(g > (l > 1 ? .58 : .74) ? 2 : g > (l ? .2 : .34) ? 1 : 0);
      if (this.lv > 1 && !RIDE416.F && THR427.scr <= .3 && !THR427.dr) J.shake(2.6 * dt);
      if (this.lv > 1 && (this.bt -= dt) <= 0) { this.bt = .55; J.snd('warn2'); }
      this.show(); },
    set(l) { if (l === this.lv) return; const a = this.lv; this.lv = l; for (const id of ['jbW', 'jbWe']) { const c = $(id).classList; c.toggle('on', l > 0); if (l) c.toggle('red', l > 1); } if (l > a) { this.bt = .55; J.snd(l > 1 ? 'warn2' : 'warn1'); if (l > 1) { this.n++; try { navigator.vibrate?.(70); } catch (_) {} } } J.uiT = 0; this.show(); },
    show() { if (!this.lv) return; const s = this.lv > 1 ? '음식이 쏟아지고 있어요!' : this.why, t = this.lv > 1 ? this.why + ' · 속도를 줄여 주세요' : '음식이 흔들려요 · 천천히 가 주세요'; if (s + t === this.sig) return; this.sig = s + t; const e = $('jbW'); e.querySelector('b').textContent = s; e.querySelector('small').textContent = t; }
  };
  return W;
}
