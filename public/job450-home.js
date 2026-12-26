// v454: 배달 알바 — 동네 집 문 12곳, 벨 누르기 · 문 앞에 두기 · 완료 사진 찍기.
import * as THREE from 'three';
import { Kit } from './market438.js?v=456';
import { pack450, packOf, awning, plant, tube, INK, TEAL } from './job450-art.js?v=456';

/* 문이 달린 벽 (wx,wz: 벽 위의 점 · nx,nz: 벽이 바라보는 쪽). x,z는 문 앞에 서는 자리 */
export const HOMES = [
  ['서쪽 오르막 집', '남부순환로 1812', -112.5, 15.3, 0, 1], ['오르막 담장 집', '남부순환로 1826', -69, 15.6, 0, 1], ['인헌1가길 언덕집', '인헌1가길 27', -81.3, -26.8, 1, 0], ['교회 옆 벽돌집', '인헌길 9', -41, -21, 1, 0],
  ['뒷길 돌담집', '인헌길 14', -34, -49.71, 0, -1], ['뒷길 돌담 옆집', '인헌길 18', -27.6, -49.71, 0, -1], ['뒷길 담장 집', '인헌길 23', 16.2, -55.5, 0, 1], ['뒷길 대문집', '인헌길 26', 12.2, -49.9, 0, -1],
  ['공방 옆집', '인헌길 35', 76.9, -55.5, 0, 1], ['레코드 가게 옆집', '인헌길 41', 84, -15.5, 1, 0], ['남부순환로 집', '남부순환로 1904', 164.2, 16.4, 0, 1], ['시장 앞집', '인헌2길 8', 169.8, -22.32, 0, -1]
].map(([n, ad, wx, wz, nx, nz], i) => ({ n, ad, wx, wz, nx, nz, i, x: wx + nx * 1.3, z: wz + nz * 1.3 }));

const LEAF = ['#7a3f2a', '#2f5a46', '#35506e', '#6b4a2c', '#4a4f57', '#8a5a34'];

export function createHome450(D, J) {
  const { app, scene, camera, renderer, ui, RIDE, clamp = J.clamp } = D, $ = D.$;
  const V = new THREE.Vector3(), at = (o, d, s = 0) => [o.wx + o.nx * d + o.nz * s, o.wz + o.nz * d - o.nx * s];
  const H = {
    on: false, step: '', cam: false, wait: 0, park: {}, doors: [],
    CSS: `
#jbD{display:none;position:fixed;left:50%;bottom:64px;transform:translateX(-50%);z-index:40;width:min(560px,94vw);text-align:center}#jbD.show{display:block}
#jbD .m{display:inline-block;background:rgba(16,32,52,.92);color:#fff;border-radius:14px;padding:9px 15px;font-size:14px;font-weight:700;line-height:1.45;box-shadow:0 6px 18px rgba(0,0,0,.3)}#jbD .m small{display:block;font-size:12px;color:#a9c8e6;font-weight:600}
#jbD .b{display:flex;gap:9px;justify-content:center;margin-top:9px}#jbD button{flex:1;max-width:180px;border:0;border-radius:16px;padding:11px 6px;background:#fff;color:#154a85;font:inherit;font-size:14.5px;font-weight:900;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.3);touch-action:manipulation}#jbD button i{display:block;font-style:normal;font-size:27px;line-height:1.25}#jbD button.pri{background:#1c5fa8;color:#fff}#jbD kbd{font-size:11px;opacity:.6;margin-left:4px}body.touch #jbD kbd{display:none}
#jbC{display:none;position:fixed;inset:0;z-index:62;touch-action:none;cursor:grab;overflow:hidden;user-select:none;-webkit-user-select:none}#jbC.show{display:block}
#jbC .f{position:absolute;left:50%;top:46%;transform:translate(-50%,-50%);height:min(68vh,620px);aspect-ratio:3/4;border-radius:14px;box-shadow:0 0 0 200vmax rgba(8,14,22,.74),inset 0 0 0 3px rgba(255,255,255,.9);pointer-events:none;background:linear-gradient(90deg,transparent 33.2%,rgba(255,255,255,.35) 33.2% 33.5%,transparent 33.5% 66.5%,rgba(255,255,255,.35) 66.5% 66.8%,transparent 66.8%),linear-gradient(transparent 33.2%,rgba(255,255,255,.35) 33.2% 33.5%,transparent 33.5% 66.5%,rgba(255,255,255,.35) 66.5% 66.8%,transparent 66.8%)}#jbC.ok .f{box-shadow:0 0 0 200vmax rgba(8,14,22,.74),inset 0 0 0 5px #55d67f}
#jbC .t{position:absolute;left:0;right:0;top:max(8px,env(safe-area-inset-top));text-align:center;color:#fff;font-size:14.5px;font-weight:800;pointer-events:none}#jbC .s{position:absolute;left:50%;bottom:max(14px,env(safe-area-inset-bottom));transform:translateX(-50%);width:66px;height:66px;border-radius:50%;border:5px solid #fff;background:#ff5a4a;cursor:pointer;padding:0;font-size:26px;box-shadow:0 4px 16px rgba(0,0,0,.5)}#jbC.ok .s{background:#35b865}
#jbC .c{position:absolute;right:max(16px,env(safe-area-inset-right));top:max(12px,env(safe-area-inset-top));width:42px;height:42px;border-radius:50%;border:0;background:rgba(255,255,255,.2);color:#fff;font-size:17px;font-weight:900;cursor:pointer}#jbC.fl:after{content:'';position:absolute;inset:0;background:#fff;animation:jbfl .35s forwards}@keyframes jbfl{to{opacity:0}}
@media (max-height:480px){#jbC .f{top:50%;height:84vh}#jbC .t{left:max(14px,env(safe-area-inset-left));right:auto;top:40%;width:calc(50vw - 34vh - 30px);text-align:left;font-size:13px}#jbC .s{left:auto;right:max(28px,env(safe-area-inset-right));top:50%;bottom:auto;transform:translateY(-50%)}#jbD{bottom:12px}#jbD .m{padding:6px 12px;font-size:13px}#jbD button{padding:7px 6px;font-size:13.5px}#jbD button i{font-size:22px}}
.jbPic{display:block;margin:8px auto 2px;height:min(190px,30vh);border-radius:10px;box-shadow:0 3px 12px rgba(0,0,0,.28);border:4px solid #fff}`,

    /* ---------- 문 12개: 처음부터 동네에 있는 집 ---------- */
    build(G) { this.root = new THREE.Group(); G.add(this.root); const n = HOMES.length;
      const tx = D.canvasTex(256, 64 * n, (c, w) => { HOMES.forEach((o, i) => { const y = i * 64; c.fillStyle = '#1f4f9c'; c.fillRect(0, y, w, 64); c.strokeStyle = '#fff'; c.lineWidth = 3; c.strokeRect(5, y + 5, w - 10, 54); c.fillStyle = '#fff'; c.font = '800 30px "Noto Sans KR","Malgun Gothic",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(o.ad, w / 2, y + 34, w - 26); }); }), pm = D.nightGlow(new THREE.MeshStandardMaterial({ map: tx, emissiveMap: tx, emissive: 0xffffff, roughness: .5 }), .05, .55);
      const lm = D.nightGlow(new THREE.MeshStandardMaterial({ color: '#ffe9c0', emissive: '#ffcf8a', roughness: .6 }), .1, 1.6), rm = D.nightGlow(new THREE.MeshStandardMaterial({ color: '#c9a16a', emissive: '#ffbe73', roughness: .9 }), .18, .8);
      const gm = D.nightGlow(new THREE.MeshStandardMaterial({ color: '#ffe2ae', emissive: '#ffc877', roughness: .25 }), .12, 1.1), mt = D.canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#6b4a30'; c.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { c.fillStyle = Math.random() < .5 ? 'rgba(30,16,6,.22)' : 'rgba(255,225,180,.13)'; c.fillRect(Math.random() * w, Math.random() * h, 1.5, 5); } c.strokeStyle = '#e9d3a8'; c.lineWidth = 5; c.strokeRect(14, 14, w - 28, h - 28); c.fillStyle = '#f4e2bd'; c.font = '900 40px "Noto Sans KR","Malgun Gothic",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('어서 오세요', w / 2, h / 2 + 2); }), mm = new THREE.MeshStandardMaterial({ map: mt, roughness: .95 });
      for (const o of HOMES) { const g = new THREE.Group(), y = J.gy(o.x, o.z), K = new Kit(), leaf = new THREE.Group(), L = new Kit(), c = LEAF[o.i % 6], fr = o.i % 2 ? '#e8e4da' : '#3a3f46'; g.position.set(o.wx, y, o.wz); g.rotation.y = Math.atan2(o.nx, o.nz); o.y = y;
        const v = o.i % 3, S = { k: 's' }, G = { k: 'g' }, dk = new THREE.Color(c).multiplyScalar(.72), lt = new THREE.Color(c).multiplyScalar(1.18), dl = [];
        // 돌계단 · 문틀 · 머릿돌
        K.rb(1.56, .5, .72, '#aaa69d', 0, -.17, .34, { q: .02 }).rb(1.62, .05, .78, '#c9c5bb', 0, .066, .36, { q: .016 }); for (const x of [-.4, 0, .4]) K.box(.006, .003, .74, '#928e85', x, .0915, .36);
        for (const x of [-.57, .57]) K.rb(.15, 2.16, .2, fr, x, 1.15, .1, { q: .022 }).rb(.19, .1, .24, fr, x, .13, .11, { q: .014 }); K.rb(1.32, .17, .22, fr, 0, 2.19, .11, { q: .022 }).rb(1.4, .045, .27, fr, 0, 2.29, .125, { q: .012 });
        // 지붕 세 가지: 기와 · 유리와 검은 쇠 · 줄무늬 천
        if (v === 0) { for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) K.box(.172, .03, .2, (i + r) % 3 ? '#7a4632' : '#8d5640', -.72 + i * .18 + (r % 2 ? .03 : -.03), 2.62 - r * .055, .1 + r * .155, { r: [.34, 0, 0] }); K.rb(1.7, .05, .06, '#5c3a2a', 0, 2.4, .66, { q: .012 }); for (const x of [-.7, .7]) K.add(tube([[x, 2.0, .05], [x, 2.1, .3], [x, 2.38, .6]], .022), '#5c3a2a').box(.05, .5, .05, '#5c3a2a', x, 2.22, .04); }
        else if (v === 1) { K.rb(1.66, .05, .82, '#23292f', 0, 2.5, .42, { q: .012 }).rb(1.56, .012, .74, '#a9c9d6', 0, 2.531, .42, { k: 'g', q: .004 }).rb(1.66, .09, .03, '#23292f', 0, 2.49, .83, { q: .01 }); for (const x of [-.72, .72]) K.add(tube([[x, 2.95, .03], [x, 2.75, .36], [x, 2.53, .72]], .011), '#cfd4d9', 0, 0, 0, S).cyl(.035, .035, .03, '#cfd4d9', x, 2.95, .02, { r: [Math.PI / 2, 0, 0], k: 's' }); }
        else awning(K, 1.68, .86, 2.66, .02, c, 8);
        // 인터폰 · 등받침 · 우편함
        K.rb(.15, .24, .04, '#2b3138', .8, 1.26, .03, { q: .014 }).rb(.1, .07, .012, '#8fd3ea', .8, 1.32, .05, { q: .004, k: 'g' }).cyl(.012, .012, .012, '#0b0e12', .8, 1.268, .052, { r: [Math.PI / 2, 0, 0], k: 'g' }).cyl(.03, .03, .018, '#e9edf0', .8, 1.205, .054, { r: [Math.PI / 2, 0, 0], k: 's' }).cyl(.021, .021, .02, '#ffb63a', .8, 1.205, .058, { r: [Math.PI / 2, 0, 0], k: 'g' });
        K.cyl(.045, .045, .02, INK, .8, 1.93, .02, { r: [Math.PI / 2, 0, 0] }).add(tube([[.8, 1.93, .02], [.8, 1.95, .1], [.8, 2.03, .13]], .01), INK).cyl(.03, .07, .05, INK, .8, 2.05, .13).cyl(.05, .05, .012, INK, .8, 1.885, .13);
        const mb = ['#c23b32', '#3f6fa3', '#5a7f4c'][v]; K.rb(.28, .2, .12, mb, -.86, 1.12, .07, { q: .02 }).add(new THREE.CylinderGeometry(.14, .14, .12, 20, 1, false, -Math.PI / 2, Math.PI), mb, -.86, 1.2, .07, { r: [Math.PI / 2, 0, 0], s: [1, 1, .6] }).rb(.19, .024, .012, '#14181d', -.86, 1.17, .132, { q: .004 }).rb(.2, .012, .02, '#e8edf0', -.86, 1.188, .134, { q: .003, k: 's' }).cyl(.011, .011, .01, '#f0c860', -.86, 1.08, .134, { r: [Math.PI / 2, 0, 0], k: 's' }).rb(.014, .1, .012, '#ffc83a', -.71, 1.2, .07, { q: .003 });
        plant(K, -.95, .24, 1.05, ['#c9714a', '#4a5560', '#e4ddcf'][v]); plant(K, .95, .24, 1.15, ['#c9714a', '#4a5560', '#e4ddcf'][v], 1);
        K.bake(g); const hall = new THREE.Mesh(new THREE.PlaneGeometry(1, 2.02), rm); hall.position.set(0, 1.09, .035); g.add(hall);
        // 문짝 세 가지: 나무 판문 · 세로 유리문 · 둥근 창문
        L.rb(.99, 2.01, .055, c, .49, 0, 0, { q: .012 }); const pan = (x, y, w, h) => L.rb(w, h, .016, dk, x, y, .028, { q: .006 }).rb(w - .07, h - .07, .02, lt, x, y, .032, { q: .009 });
        if (v === 0) { for (const x of [.27, .71]) { pan(x, -.56, .36, .62); pan(x, .16, .36, .62); } dl.push([.49, .72, .78, .26]); }
        else if (v === 1) { for (let i = 0; i < 6; i++) L.rb(.6, .012, .01, dk, .6, -.75 + i * .3, .03, { q: .003 }); dl.push([.17, .05, .15, 1.6]); }
        else { pan(.49, -.5, .74, .72); L.add(new THREE.TorusGeometry(.2, .026, 10, 30), lt, .49, .42, .03); dl.push([.49, .42, .19]); }
        L.rb(.07, .24, .035, '#1b2026', .88, .04, .042, { q: .012, k: 'g' }).box(.04, .05, .004, '#6fe0ff', .88, .1, .061, { k: 'g' }); if (v === 1) L.cyl(.014, .014, .95, '#dfe4e8', .8, -.1, .08, S).box(.02, .02, .06, '#dfe4e8', .8, .3, .055, S).box(.02, .02, .06, '#dfe4e8', .8, -.5, .055, S); else L.add(tube([[.88, -.03, .06], [.88, -.03, .095], [.8, -.03, .1], [.75, -.03, .095]], .011), '#e6c36a', 0, 0, 0, S);
        if (v !== 1) { const wy = v ? .42 : .2, wr = v ? .24 : .2; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; L.add(new THREE.IcosahedronGeometry(.052, 1), i % 2 ? '#2f6b3c' : '#3f8449', .49 + Math.cos(a) * wr, wy + Math.sin(a) * wr, .06, { s: [1, 1, .7] }); if (i % 4 === 1) L.add(new THREE.SphereGeometry(.02, 8, 6), '#d8322e', .49 + Math.cos(a) * wr, wy + Math.sin(a) * wr, .1, G); } L.rb(.12, .05, .03, '#c9302c', .46, wy - wr, .1, { q: .012, r: [0, 0, .4] }).rb(.12, .05, .03, '#c9302c', .54, wy - wr, .1, { q: .012, r: [0, 0, -.4] }); }   // 동그란 화환
        L.bake(leaf); for (const [x, y, w, h] of dl) { const m = new THREE.Mesh(h ? new THREE.PlaneGeometry(w, h) : new THREE.CircleGeometry(w, 26), gm); m.position.set(x, y, .0345); leaf.add(m); } leaf.position.set(-.49, 1.1, .13); g.add(leaf);
        const pl = new THREE.Mesh(new THREE.PlaneGeometry(.46, .115), pm), uv = pl.geometry.attributes.uv; for (let i = 0; i < 4; i++) uv.setY(i, 1 - (o.i + 1 - uv.getY(i)) / n); pl.position.set(.88, 1.56, .012); g.add(pl); const la = new THREE.Mesh(new THREE.SphereGeometry(.075, 12, 9), lm); la.position.set(.8, 1.965, .13); g.add(la);
        const mat = new THREE.Mesh(new THREE.BoxGeometry(.86, .022, .43), mm); mat.position.set(0, .102, .46); mat.receiveShadow = true; g.add(mat); this.root.add(g); this.doors[o.i] = { g, leaf, o, a: 0, k: 0 }; }
      this.box = new THREE.Group(); this.packs = {}; this.box.visible = false; G.add(this.box); },
    door(o) { return this.doors[o.to.i]; },

    /* ---------- 음식을 받으면: 받는 분 준비 ---------- */
    ready(o) { this.reset(); { const k = packOf(o.f[1]); for (const q in this.packs) this.packs[q].visible = false; const m = this.packs[k] ||= pack450(k); m.visible = true; this.box.add(m); } const T = o.to, hand = o.note === 'hand', [x, z] = at(T, hand ? .62 : .3, hand ? -1.05 : 0); this.cust = J.person(o.w[1], x, z, Math.atan2(T.nx, T.nz), {}, T.y + (hand ? 0 : .08)); J.g.add(this.cust.m); this.cust.m.visible = hand; J.tag(this.cust.m, 1.62, o.w[0]); this.cust.out = hand; const d = this.door(o); this.tagEl = J.tag(d.g, 2.95, `🏠 ${o.w[0]} 댁`); },
    reset() { this.stopCam(); if (this.on) { this.on = false; $('jbD').classList.remove('show'); document.body.classList.remove('jbDoor'); } if (this.cust) { J.gone(this.cust); this.cust = null; } if (this.tagEl) { this.tagEl.element.remove(); this.tagEl.removeFromParent(); this.tagEl = null; } if (this.box) this.box.visible = false; for (const d of this.doors) d.k = 0; this.unpark(); this.seq = this.later = null; this.held = 0; this.put = this.given = false; this.o = null; },

    /* 탈것을 문 옆에 세워 두고 내림 */
    parkRide(T) { const k = RIDE.k; if (!k || RIDE.C) return; const src = RIDE.mesh; if (src) { src.updateWorldMatrix(true, false); const m = this.park[k] ||= k === 'kick' ? RIDE.mkKick() : k === 'bike' ? RIDE.mkBike() : RIDE.mkScoot(TEAL); m.traverse(q => { if (q.isLight) q.visible = false; }); src.matrixWorld.decompose(m.position, m.quaternion, m.scale); const q = new THREE.Euler().setFromQuaternion(m.quaternion, 'YXZ'); m.rotation.set(0, q.y, .12); { const [x, z] = at(T, 1.75, -2.15); m.position.set(x, J.gy(x, z), z); m.rotation.y = Math.atan2(T.nz, -T.nx) + .25; } scene.add(m); this.pk = m; } RIDE.off(true); ui.toast('🛵 탈것은 잠시 옆에 세워 두었어요'); },
    unpark() { this.pk?.removeFromParent(); this.pk = null; },

    /* ---------- 문 앞 미션 ---------- */
    begin(o) { if (this.on) return; this.parkRide(o.to); this.on = true; this.o = o; o.at = 1; this.rung = this.put = this.given = false; this.seq = null; const T = o.to, p = app.player; const [x, z] = at(T, 1.3, .85); this.px = x; this.pz = z; p.pos.set(x, J.gy(x, z) + .02, z); p.vel.set(0, 0, 0); p.root.rotation.y = Math.atan2(-T.nx, -T.nz); app.camCtl.yaw = Math.atan2(T.nx, T.nz) - .35; app.camCtl.pitch = .2; app.camCtl.want = 3.4; document.body.classList.add('jbDoor'); J.snd('put'); this.msg(`${o.w[0]} 댁 문 앞이에요`); },
    acts() { const A = [], c = this.cust; if (!this.rung) A.push(['bell', '🔔', '벨 누르기']); if (!this.put && !this.given) { A.push(['put', '📦', '문 앞에 두기']); if (c?.out) A.push(['hand', '🤝', '직접 드리기']); } else A.push(['cam', '📷', '사진 찍기']); return A; },
    msg(t) { this.tx = t; this.ui(); },
    ui() { const E = $('jbD'), show = this.on && !this.cam && !this.seq; E.classList.toggle('show', !!show); if (!show) return; E.innerHTML = `<div class="m">${this.tx}<small>💬 부탁: ${J.NOTE[this.o.note].t}</small></div><div class="b">${this.acts().map(([k, e, n], i) => `<button data-a="${k}"${k === 'cam' ? ' class="pri"' : ''}><i>${e}</i>${n}<kbd>${i + 1}</kbd></button>`).join('')}</div>`; },
    act(k) { if (!this.on || this.seq || this.cam) return; const o = this.o, c = this.cust, d = this.door(o);
      if (k === 'bell' && !this.rung) { this.rung = true; J.snd('bell'); app.player.playGesture?.('wave'); this.msg('딩동~ 🔔'); this.later = { t: 1, f: () => {
        if (o.note === 'hand') { c.bub.say('네~ 나가요! 기다리고 있었어요.'); this.come(); this.msg('받는 분이 나오셨어요. 직접 드려 볼까요?'); }
        else if (o.note === 'quiet') { this.come(); c.bub.say('쉿… 아기가 막 깼어요.'); J.snd('no'); this.msg('앗, 벨을 누르지 말아 달라고 하셨어요'); }
        else { this.voice('네~ 문 앞에 두고 가 주세요!'); this.msg(this.put ? '벨 소리를 들으셨어요. 이제 사진을 찍어요' : '인터폰에서 대답이 들려요. 음식을 문 앞에 두세요'); } } }; }
      else if (k === 'put' && !this.put) { this.put = true; const [x, z] = at(o.to, .92, -.12); this.box.position.set(x, J.gy(x, z), z); this.box.rotation.y = Math.atan2(o.to.nx, o.to.nz) + .15; this.box.visible = true; J.snd('put'); J.hand(); this.msg('음식을 문 앞에 두었어요. 배달 완료 사진을 찍어 주세요'); }
      else if (k === 'hand' && c?.out) { this.given = true; this.hold(); J.snd('put'); J.hand(); c.bub.say('고맙습니다! 사진도 같이 찍을까요?'); this.msg('음식을 받으셨어요. 배달 완료 사진을 찍어 주세요'); }
      else if (k === 'cam') this.startCam(); },
    voice(t) { const d = this.door(this.o), b = this.vb ||= D.makeBubble(new THREE.Group(), 1.75); d.g.add(b.o); this.vo = b.o; b.o.position.set(.76, 1.75, .1); b.say(t); },
    /* 받는 분이 문을 열고 나옴 */
    come() { const c = this.cust; if (!c) return; const d = this.door(this.o); d.k = 1; if (c.sl != null) return; c.fr = [c.x, c.z]; c.out = true; c.m.visible = true; c.sl = 0; },
    hold() { const c = this.cust, T = this.o.to; this.box.visible = true; this.held = 1; const r = c.m.rotation.y; this.box.position.set(c.m.position.x + Math.sin(r) * .3, c.m.position.y + .52, c.m.position.z + Math.cos(r) * .3); this.box.rotation.y = r; },

    /* ---------- 배달 완료 사진 ---------- */
    startCam() { const T = this.o.to; this.cam = true; this.aimd = 0; const s = Math.random() < .5 ? -1 : 1; this.cy = Math.atan2(T.nx, T.nz) + s * (.3 + Math.random() * .12); this.cp = -.12 + Math.random() * .1; $('jbC').classList.add('show'); $('jbC').classList.remove('ok', 'fl'); document.body.classList.add('jbCam'); this.fov = camera.fov; this.ui(); },
    stopCam() { if (!this.cam) return; this.cam = false; this.unzoom(); $('jbC').classList.remove('show'); document.body.classList.remove('jbCam'); this.ui(); },
    unzoom() { if (this.fov && camera.fov !== this.fov) { camera.fov = this.fov; camera.updateProjectionMatrix(); } this.fov = 0; },
    turn(dx, dy) { const T = this.o.to, y0 = Math.atan2(T.nx, T.nz); this.cy = y0 + clamp(Math.atan2(Math.sin(this.cy - y0), Math.cos(this.cy - y0)) - dx * .004, -.9, .9); this.cp = clamp(this.cp + dy * .004, -.5, .8); },
    view() { const T = this.o.to, [x, z] = at(T, T.i === 2 ? 2.5 : 2.75, .12), y = T.y + 1.32, cp = Math.cos(this.cp); if (camera.fov !== 68) { camera.fov = 68; camera.updateProjectionMatrix(); } camera.position.set(x, y, z); camera.lookAt(x - Math.sin(this.cy) * cp, y - Math.sin(this.cp), z - Math.cos(this.cy) * cp); camera.updateMatrixWorld(); app.player.rig.visible = false; },
    /* 음식과 문이 네모 안에 들어왔는지 */
    inFrame() { const r = $('jbC').querySelector('.f').getBoundingClientRect(), W = innerWidth, h = innerHeight, T = this.o.to, ok = (x, y, z) => { V.set(x, y, z).project(camera); const X = (V.x + 1) / 2 * W, Y = (1 - V.y) / 2 * h; return V.z < 1 && X > r.left + r.width * .06 && X < r.right - r.width * .06 && Y > r.top + r.height * .03 && Y < r.bottom - r.height * .03; }, b = this.box.position, [hx, hz] = at(T, .15); if (!ok(b.x, b.y + .06, b.z) || !ok(b.x, b.y + .26, b.z)) return 0; return ok(hx, T.y + 1.05, hz) ? 2 : 1; },
    snap() { if (!this.cam) return; const q = this.inFrame(); if (!q) { J.snd('no'); $('jbC').querySelector('.t').textContent = '음식이 네모 안에 안 들어왔어요. 화면을 끌어서 맞춰 주세요'; this.hint = 2.5; return; }
      const r = $('jbC').querySelector('.f').getBoundingClientRect(), src = renderer.domElement, k = src.width / innerWidth, cv = document.createElement('canvas'); cv.width = 360; cv.height = 480; const c = cv.getContext('2d'); let url = '';
      try { J.hideGuide(true); this.view(); if (app.usePost && app.post) app.post.composer.render(); else renderer.render(scene, camera); c.drawImage(src, r.left * k, r.top * k, r.width * k, r.height * k, 0, 0, 360, 480); c.fillStyle = 'rgba(12,24,40,.62)'; c.fillRect(0, 440, 360, 40); c.fillStyle = '#fff'; c.font = '800 17px "Noto Sans KR","Malgun Gothic",sans-serif'; c.textBaseline = 'middle'; const n = new Date(); c.fillText(`배달 완료 · ${this.o.to.ad}`, 12, 461, 250); c.textAlign = 'right'; c.fillText(`${String(n.getHours()).padStart(2, '0')}:${String(n.getMinutes()).padStart(2, '0')}`, 348, 461); url = cv.toDataURL('image/jpeg', .85); } catch (e) { console.warn('[Moriah] job450 photo', e); } finally { J.hideGuide(false); }
      this.shot = { url, q }; J.snd('snap'); $('jbC').classList.add('fl'); this.seq = { t: 0, n: 0 }; },

    /* ---------- 끝: 받는 분이 나와서 가져가심 ---------- */
    finish(dt) { const S = this.seq, o = this.o, c = this.cust; S.t += dt; if (S.n === 0 && S.t > .45) { S.n = 1; this.stopCam(); this.come(); app.camCtl.want = 3.6; }
      if (S.n === 1 && S.t > 1.5) { S.n = 2; const right = this.right(); S.line = J.line(o, right); this.hold(); c.bub.say(S.line); c.wv = 3; J.snd('coin'); app.player.playGesture?.('wave'); }
      if (S.n === 2 && S.t > 3.4) { S.n = 3; J.give(this.right(), S.line, this.shot); } },
    right() { const n = this.o.note; return n === 'hand' ? this.given : n === 'quiet' ? this.put && !this.rung : this.put && this.rung; },
    /* 결과를 닫으면 다시 탈것에 */
    leave() { this.on = false; this.seq = null; this.cam = false; this.held = 0; document.body.classList.remove('jbDoor'); $('jbD').classList.remove('show'); const c = this.cust, d = this.o && this.door(this.o); this.bye = { c, d, t: 6 }; this.cust = null; this.box.visible = false; this.unpark(); if (this.tagEl) { this.tagEl.element.remove(); this.tagEl.removeFromParent(); this.tagEl = null; } this.o = null; },

    init() { const mk = id => { const e = document.createElement('div'); e.id = id; document.body.appendChild(e); return e; }, B = mk('jbD'), C = mk('jbC'); B.onclick = e => { const b = e.target.closest('button'); if (b) this.act(b.dataset.a); };
      C.innerHTML = '<div class="f"></div><div class="t"></div><button class="c" aria-label="사진 그만두기">✕</button><button class="s" aria-label="사진 찍기">📷</button>'; C.querySelector('.s').onclick = () => { if (!this.seq) this.snap(); }; C.querySelector('.c').onclick = () => { if (!this.seq) this.stopCam(); };
      let q = null; C.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; q = [e.clientX, e.clientY]; C.setPointerCapture(e.pointerId); }); C.addEventListener('pointermove', e => { if (!q || !this.cam || this.seq) return; this.turn(e.clientX - q[0], e.clientY - q[1]); q = [e.clientX, e.clientY]; }); for (const n of ['pointerup', 'pointercancel']) C.addEventListener(n, () => { q = null; }); this.keys = new Set(); addEventListener('keyup', e => this.keys.delete(e.code), true); },
    key(e) { if (!this.on) return false; const c = e.code; if (this.cam) { if (/^(Arrow|Key[WASD]$)/.test(c)) { this.keys.add(c); return true; } if (e.repeat) return true; if (/^(Space|Enter|KeyE)$/.test(c) && !this.seq) this.snap(); else if (c === 'Escape' && !this.seq) this.stopCam(); return true; }
      const m = /^(?:Digit|Numpad)([1-3])$/.exec(c); if (m) { if (!e.repeat) { const a = this.acts()[m[1] - 1]; if (a) this.act(a[0]); } return true; } return /^(Key[WASDEQ]|Space|Arrow)/.test(c); },
    tick(dt) { const p = app.player;
      for (const d of this.doors) { d.g.visible = Math.hypot(p.pos.x - d.o.wx, p.pos.z - d.o.wz) < 75; if (Math.abs(d.k - d.a) > .002) { d.a += (d.k - d.a) * Math.min(1, dt * 5); d.leaf.rotation.y = -d.a * 1.75; } }
      const b = this.bye; if (b) { if (b.c) { D.animChibi(b.c.c, dt, 'idle'); b.c.c.arms[1].rotation.z = 2.5 + Math.sin(J.t * 9) * .3; } if ((b.t -= dt) < 0) { if (b.c) J.gone(b.c); if (b.d) b.d.k = 0; this.bye = null; } }
      const c = this.cust; if (c?.m.visible) { D.animChibi(c.c, dt, 'idle'); const T = J.order?.to || this.o?.to; if (c.sl < 1 && T) { c.sl = Math.min(1, c.sl + dt * 1.6); const [x, z] = at(T, .56, -.08), u = c.sl; c.x = c.fr[0] + (x - c.fr[0]) * u; c.z = c.fr[1] + (z - c.fr[1]) * u; c.m.position.x = c.x; c.m.position.z = c.z; } const q = Math.hypot(p.pos.x - c.x, p.pos.z - c.z); if (q < 16) J.turn(c, Math.atan2(p.pos.x - c.x, p.pos.z - c.z), dt); if (this.held) { c.c.arms[0].rotation.x = c.c.arms[1].rotation.x = -1.15; this.hold(); } else if (q < 16) c.c.arms[1].rotation.z = 2.5 + Math.sin(J.t * 9) * .3; }
      if (!this.on) return; if (this.later && (this.later.t -= dt) < 0) { const f = this.later.f; this.later = null; if (!this.seq) f(); }
      p.pos.x = this.px; p.pos.z = this.pz; p.vel.set(0, 0, 0); app.input.keys?.clear?.(); p.root.rotation.y = Math.atan2(-this.o.to.nx, -this.o.to.nz);
      if (this.cam) { const k = this.keys, s = dt * 190; if (k.size && !this.seq) this.turn((k.has('ArrowRight') || k.has('KeyD') ? s : 0) - (k.has('ArrowLeft') || k.has('KeyA') ? s : 0), (k.has('ArrowDown') || k.has('KeyS') ? s : 0) - (k.has('ArrowUp') || k.has('KeyW') ? s : 0)); this.view(); const q = this.inFrame(); $('jbC').classList.toggle('ok', q > 1); if ((this.hint = (this.hint || 0) - dt) < 0) $('jbC').querySelector('.t').textContent = q > 1 ? '좋아요! 지금 찍어 주세요' : q ? '문도 함께 나오게 조금만 위로 돌려 주세요' : '화면을 끌어서 음식과 문을 네모 안에 넣어 주세요'; } else this.keys.clear();
      if (this.seq) this.finish(dt); }
  };
  return H;
}
