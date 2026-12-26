/* v458: 말풍선 — 새 디자인 · 벽 뒤에서는 숨김 · 이름표와 다른 말풍선을 피해 자리 잡기
   벽 가림은 그래픽 카드에 직접 물어봐요. 장면을 그린 바로 뒤에 말풍선 자리에 보이지 않는 점을 찍고
   그 점들이 앞의 물체에 다 가려졌는지(occlusion query) 몇 프레임 뒤에 받아요. 벽 · 차 · 건물 목록을 따로 관리하지 않아도 돼요. */
const LIFE = 6000, FAR = 30, STEP = 80, LIFT_MAX = 130, GAP = 5, EDGE = 8, TAIL = 9;
const CSS = `
.bubble{width:max-content;max-width:min(250px,64vw);pointer-events:none;transition:translate .16s ease-out}
.bubble .bbI{position:relative;transform-origin:50% 100%;scale:var(--k,1);filter:drop-shadow(0 1px 1px rgba(40,26,14,.22)) drop-shadow(0 5px 10px rgba(30,20,12,.24));transition:opacity .16s,visibility .16s}
.bubble .bbT{display:block;padding:8px 14px 9px;border-radius:17px;background:linear-gradient(#fffefa,#fbf4e6);box-shadow:inset 0 0 0 1px rgba(122,84,48,.15),inset 0 1.5px 0 #fff;color:#33261c;font-size:14px;font-weight:600;line-height:1.42;letter-spacing:-.01em;text-align:center;white-space:pre-wrap;word-break:keep-all;overflow-wrap:anywhere;text-wrap:balance}
.bubble svg{position:absolute;top:calc(100% - 1px);left:calc(50% + var(--tx,0px));width:16px;height:var(--th,${TAIL}px);margin-left:-8px;display:block;fill:#fbf4e6}
.bubble.own .bbT{background:linear-gradient(#eefbf4,#d2f0e1);box-shadow:inset 0 0 0 1px rgba(30,110,80,.2),inset 0 1.5px 0 #fff;color:#143a2c}
.bubble.own svg{fill:#d2f0e1}
.bubble.act .bbT{padding:6px 13px 7px;background:rgba(44,34,27,.86);box-shadow:inset 0 0 0 1px rgba(255,236,205,.2);color:#ffeed6;font-size:12.5px;font-weight:500}
.bubble.act svg{fill:rgba(44,34,27,.86);top:100%}
.bubble.emo .bbT{padding:5px 12px 6px;font-size:21px;line-height:1.25}
.bubble.off .bbI,.bubble.hid .bbI{opacity:0;visibility:hidden}
.bubble.pop .bbI{animation:bbPop .3s cubic-bezier(.25,1.5,.45,1)}
@keyframes bbPop{from{scale:calc(var(--k,1)*.55);opacity:0}}
@media (prefers-reduced-motion:reduce){.bubble{transition:none}.bubble.pop .bbI{animation:none}}`;

export function createBubbles458({ THREE, CSS2DObject, scene, camera, renderer, labels }) {
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: CSS }));
  const live = new Set(), idle = [], gl = renderer.getContext(), V = new THREE.Vector3();
  const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, -.28, 0, 0, .28, 0, 0], 3));   // 세 점: 가로등 같은 가는 기둥에는 가려지지 않게
  const mat = new THREE.PointsMaterial({ size: 12, sizeAttenuation: false, colorWrite: false, depthWrite: false, fog: false, toneMapped: false });
  const group = new THREE.Group(); group.name = 'bubble458';
  let laidAt = 0;

  /* ---------- 가림 확인 ---------- */
  function newProbe() {
    const p = new THREE.Points(geo, mat); p.frustumCulled = false; p.renderOrder = 1e6;   // 불투명 물체를 다 그린 뒤 · 유리보다 먼저 (유리 너머는 보임)
    p.onBeforeRender = (r, s, cam) => { if (cam !== camera || p.wait || p.open) return; p.q ||= gl.createQuery(); if (!p.q) return; gl.beginQuery(gl.ANY_SAMPLES_PASSED, p.q); p.open = true; };
    p.onAfterRender = () => { if (!p.open) return; gl.endQuery(gl.ANY_SAMPLES_PASSED); p.open = false; p.wait = performance.now(); };
    return p;
  }
  function read(b, now) {
    const p = b.probe; if (!p?.wait) return;
    if (gl.getQueryParameter(p.q, gl.QUERY_RESULT_AVAILABLE)) { p.wait = 0; b.known = true; b.miss = gl.getQueryParameter(p.q, gl.QUERY_RESULT) ? 0 : b.miss + 1; }
    else if (now - p.wait > 1000) { gl.deleteQuery(p.q); p.q = null; p.wait = 0; }   // 화면이 끊겼다 돌아온 경우
  }
  const shownUp = o => { for (; o; o = o.parent) { if (!o.visible) return false; if (o === scene) return true; } return false; };
  function anchor(b) { if (b.tagY) b.o.position.y = b.tagY(); return V.copy(b.o.position).applyMatrix4(b.o.parent.matrixWorld); }
  function drop(b) { live.delete(b); if (b.probe) { b.probe.removeFromParent(); if (!b.probe.wait) idle.push(b.probe); else { gl.deleteQuery(b.probe.q); b.probe.q = null; b.probe.wait = 0; idle.push(b.probe); } b.probe = null; } }

  /* 장면을 그리기 바로 전 · 후에만 점을 넣어, 거울 · 지도 · 사진용 그리기에는 끼지 않게 해요 */
  function before() {
    if (!live.size) return;
    for (const b of live) { if (b.own || !b.o.parent || !shownUp(b.o)) { b.probe?.removeFromParent(); continue; }
      b.probe ||= idle.pop() || newProbe(); b.probe.position.copy(anchor(b)); b.probe.quaternion.copy(camera.quaternion); group.add(b.probe); }
    if (group.children.length) scene.add(group);
  }
  function after() { if (group.parent) scene.remove(group); }

  /* ---------- 자리 잡기 (이름표를 다 놓은 뒤 · 1초에 12번) ---------- */
  function layout() {
    if (!live.size) return;
    const now = performance.now(); for (const b of live) read(b, now);
    if (now - laidAt < STEP) return; laidAt = now;
    const W = innerWidth, H = innerHeight, L = [];
    for (const b of live) {
      if (!b.o.parent || !shownUp(b.o)) { b.hide(true); continue; }
      const p = anchor(b), d = p.distanceTo(camera.position); p.project(camera);
      if (p.z > 1 || p.z < -1 || Math.abs(p.x) > 1.3 || Math.abs(p.y) > 1.3) { b.hide(true); continue; }
      const off = Math.abs(p.x) > 1 || Math.abs(p.y) > 1;   // 머리 위가 화면 밖이면 가림을 잴 수 없어 직전 상태를 유지
      const clear = b.own || (off ? !b.known || !b.hid : b.known ? b.miss < 3 : now - b.bornAt > 350);
      if (!clear || (!b.own && d > (b.hid ? FAR - 2 : FAR))) { b.hide(true); continue; }
      L.push({ b, d, x: (p.x + 1) * W / 2, y: (1 - p.y) * H / 2, k: Math.min(1, Math.max(.74, 1.08 - d * .016)), key: b.own ? -1 : d - (b.hid ? 0 : 1.5) });
    }
    if (!L.length) return;
    const tags = []; for (const el of labels.children) { if (el.style.display === 'none' || el.classList.contains('bubble')) continue; const r = el.getBoundingClientRect(); if (r.width) tags.push({ l: r.left, r: r.right, t: r.top, b: r.bottom }); }
    const put = []; L.sort((a, c) => a.key - c.key);
    for (const { b, x, y, k } of L) {
      b.w ||= b.el.offsetWidth; b.h ||= b.el.offsetHeight; const w = b.w * k, h = b.h * k, g0 = TAIL * k + (b.tagY ? 13 : 2);
      const cx = w + EDGE * 2 < W ? Math.min(W - EDGE - w / 2, Math.max(EDGE + w / 2, x)) : W / 2;
      const box = up => ({ l: cx - w / 2, r: cx + w / 2, t: y - g0 - up - h, b: y - g0 - up });
      const hit = (q, A) => A.find(a => a.l < q.r + GAP && a.r > q.l - GAP && a.t < q.b + GAP && a.b > q.t - GAP);
      const climb = A => { let up = 0; for (let i = 0; i < 12; i++) { const a = hit(box(up), A); if (!a) return up; up = y - g0 - a.t + GAP + .5; if (up > LIFT_MAX) return -1; } return -1; };
      let up = climb([...put, ...tags]); if (up < 0) up = climb(put);   // 이름표까지 피할 자리가 없으면 말풍선끼리만 피함
      if (up < 0 && !b.own) { b.hide(true); continue; }
      up = Math.max(0, up);
      if (!b.hid && b.up > up && b.up - up < 14 && !hit(box(b.up), put)) up = b.up;   // 조금씩 오르내리며 떨리지 않게
      const top = box(up).t; if (top < EDGE) up -= Math.min(EDGE - top, h);           // 화면 위로 잘리지 않게
      const q = box(up); put.push(q); b.up = up;
      const s = b.el.style, tx = Math.max(-w / 2 + 20, Math.min(w / 2 - 20, x - cx));
      s.translate = `${(cx - x).toFixed(1)}px ${(-g0 - up).toFixed(1)}px`; s.setProperty('--k', k.toFixed(3)); s.setProperty('--tx', (tx / k).toFixed(1) + 'px');
      s.setProperty('--th', (TAIL + Math.max(0, up) / k).toFixed(1) + 'px'); b.hide(false);
    }
  }

  function make(parent, y, tagY) {   // tagY가 있으면 이름표 바로 위에 붙음 (앉으면 같이 내려감)
    const el = document.createElement('div'), I = document.createElement('div'), T = document.createElement('span');
    el.className = 'bubble off hid'; I.className = 'bbI'; T.className = 'bbT';
    I.innerHTML = '<svg viewBox="0 0 16 10" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0C5 .6 6.6 5 8 10C9.4 5 11 .6 16 0Z"/></svg>'; I.prepend(T); el.append(I);
    const o = new CSS2DObject(el); o.center.set(.5, 1); o.renderOrder = 10; o.position.set(0, tagY ? tagY() : y, 0); parent.add(o);   // renderOrder: 이름표보다 위에
    return { el, o, tagY, hid: true, up: 0, own: false,
      hide(v) { if (this.hid === v) return; this.hid = v; el.classList.toggle('hid', v); el.classList.toggle('pop', !v); },
      say(t) {
        t = String(t ?? ''); const s = t.trim(), was = live.has(this); T.textContent = t; this.w = this.h = 0; clearTimeout(this.tm);
        if (!s) { el.classList.add('off'); drop(this); return; }
        el.classList.toggle('own', this.own); el.classList.toggle('act', /^\(.*\)$/s.test(s)); el.classList.toggle('emo', s.length < 12 && /^[\p{Extended_Pictographic}\u200d\ufe0f\u{1f3fb}-\u{1f3ff}♪♥\s]+$/u.test(s));
        if (!was) { this.known = false; this.miss = 3; this.bornAt = performance.now(); this.hide(true); live.add(this); }
        el.classList.remove('off'); this.tm = setTimeout(() => { el.classList.add('off'); drop(this); }, LIFE);
      } };
  }
  return { make, before, after, layout, live };
}
