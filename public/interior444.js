// v444 (v445: 카페와 12층): 모리아홀 내부 그래픽 — 창에서 들어온 빛과 구석 그늘 · 실제 크기의 재질 무늬와 요철 · 층마다 몰딩, 설비, 가구, 소품.
// 한 층에 덧붙이는 물건은 재질 하나짜리 메시로 합쳐서 그리기 횟수를 늘리지 않아요. 층별 물건은 interior444-floors.js에 있어요.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Builder436, LAYER, cell436 } from './interior436.js?v=436';
import { FLOORS443, PLANT443, SHELF443 } from './interior444-floors.js?v=445';
import { CAFE445 } from './interior445-cafe.js?v=445';

/* ---------- 실내 빛: 모든 표준 재질에 붙는 조각 ----------
   하늘빛은 창에서 멀어질수록 약해지고, 천장은 바닥에서 되비친 빛만 받아요. (예전엔 방 안쪽도 바깥과 똑같은 하늘빛을 받아 하얗게 떴음) */
export const LIGHT443 = { in: { value: new THREE.Vector4(0, 4.4, 0, 0) }, win: { value: new THREE.Vector4(1, 1, 1, 1) },   // in: 바닥 높이 · 층고 · 밤 · 켜짐 / win: 남 · 북 · 서 · 동 창 넓이
  uniforms(sh) { sh.uniforms.uIn443 = this.in; sh.uniforms.uWn443 = this.win; },
  pars: 'uniform vec4 uIn443,uWn443;\nfloat in443=0.;\n',
  apply: `#include <lights_fragment_end>
  if(uIn443.w>0.){ vec3 q=world331; q.y-=uIn443.x;
    in443=uIn443.w*step(abs(q.x),14.03)*step(-20.04,q.z)*step(q.z,10.04)*step(-.35,q.y)*step(q.y,uIn443.y);
    if(in443>0.){ vec3 n=inverseTransformDirection(normal,viewMatrix); float day=1.-uIn443.z,h=clamp(q.y/uIn443.y,0.,1.);
      vec4 d=vec4(10.1-q.z,q.z+20.1,q.x+14.1,14.1-q.x);
      float sky=dot(uWn443*exp(-d*.24),max(vec4(0.),.42+.58*vec4(n.z,-n.z,-n.x,n.x)))*(1.05-.45*h)*(1.-.45*max(-n.y,0.));
      float lamp=mix(1.02,1.,uIn443.z)*(.36+.1*n.y-.05*h), k=mix(lamp,lamp+.52*sky,day);
      k*=1.-.24*(1.-max(n.y,0.))*exp(-max(q.y,0.)*3.4);                    // 벽 아래쪽
      k*=1.-.2*(1.-abs(n.y))*exp(-max(uIn443.y-.4-q.y,0.)*3.2);            // 벽 위쪽
      vec3 tone=mix(vec3(1.09,1.,.88),vec3(.95,1.,1.06),clamp(sky*1.4,0.,1.)*day);
      reflectedLight.indirectDiffuse*=mix(mix(.95,1.,uIn443.z),k*1.,day)*tone;
      reflectedLight.indirectSpecular*=mix(1.,.2+.75*clamp(sky,0.,1.),day);
      float up=smoothstep(.55,.95,-n.y); reflectedLight.directDiffuse*=1.-.93*up; reflectedLight.directSpecular*=1.-up; reflectedLight.indirectDiffuse*=1.+.62*up*mix(1.,.55,uIn443.z); reflectedLight.indirectDiffuse+=material.diffuseColor*vec3(1.,.94,.85)*up*uIn443.z*.42;        // 천장에 바짝 붙은 등이 만들던 흰 얼룩
    } }`,
};

/* ---------- 재질 무늬 ---------- */
const TEX_GLSL = `
uniform highp sampler2DArray tD443; uniform vec4 uF443,uG443; uniform vec2 uR443;
vec3 wn443; vec2 st443; vec3 tu443,tv444; float h443; vec3 rb443=vec3(0.);
// 세로 골 패널: x 간격(m) · y 1=둥근 골, 2=네모 루버
float ribs443(){ if(uR443.x<=0.)return 1.; vec3 u=abs(wn443.x)>abs(wn443.z)?vec3(0.,0.,1.):vec3(1.,0.,0.); float c=dot(world331,u)/uR443.x,w=fwidth(c),x=(fract(c)-.5)*2.,a=clamp(1.5-w*3.,0.,1.),e=abs(x),g;
  if(uR443.y<1.5){ rb443=u*x*.95*a; g=mix(1.,.36,smoothstep(.62,1.,e)); return mix(.84,g*1.05,a); }
  float f=smoothstep(.6,.6+max(w*2.,.05),e); rb443=u*sign(x)*smoothstep(.5,.6,e)*(1.-f)*.7*a; return mix(.7,mix(1.,.14,f),a); }
void axis443(float s,float turn){ vec3 a=abs(wn443),p=world331/s; tu443=vec3(1.,0.,0.); tv444=vec3(0.,1.,0.);
  if(a.y>.707){tv444=vec3(0.,0.,1.);} else if(a.x>a.z){tu443=vec3(0.,0.,1.);}
  if(turn>.5){vec3 t=tu443;tu443=tv444;tv444=t;} st443=vec2(dot(p,tu443),dot(p,tv444)); }
void bump443(inout vec3 nm,float l,float s,float k){ if(k<=0.)return; float e=.0022; vec2 o=vec2(e,0.);
  float a=texture(tD443,vec3(st443+o.xy,l)).g,b=texture(tD443,vec3(st443+o.yx,l)).g; vec3 g=(tu443*(a-h443)+tv444*(b-h443))*k; g-=wn443*dot(g,wn443); nm=normalize((viewMatrix*vec4(normalize(inverseTransformDirection(nm,viewMatrix)-g),0.)).xyz); }
`;
// 층마다 평균 밝기로 나눠, 무늬를 입혀도 원래 색이 어두워지지 않게
const MEAN = [.96, .6, .62, .8, .74, .8, .5, .9, .72, .82, .62, .62, .72, .74, .4, .5];
const METRES = [1, 1.8, 1.2, .9, 1.2, 1.6, 1.05, 2.4, 1, 1.2, .35, 2.6, .5, 1.3, .3, .8];

export class Interior443 {
  constructor({ light, lite = false, maps }) { Object.assign(this, { light, lite, maps, swaps: new Map(), floors: {} }); }   // maps: 가게 내부(v436)와 그림을 함께 씀
  /** 무늬 있는 재질. layer: 무늬 · s: 한 장의 크기(m) · k: 무늬 세기 · bump: 요철 · turn: 결을 세로로 · seam: 타일 한 변(m) · alt: 타일끼리 밝기 차이 */
  surf(params, { layer = 'plaster', s, k = .85, bump = .5, turn = 0, seam = 0, alt = 0, src, ribs = null } = {}) {
    const l = LAYER[layer], m = src ? src.clone() : new THREE.MeshStandardMaterial(params);
    const F = new THREE.Vector4(l, s || METRES[l], turn, bump * (this.lite ? 0 : 1)), G = new THREE.Vector4(k, 1 / MEAN[l], seam, alt), self = this;
    m.onBeforeCompile = sh => { self.light.shader(sh); sh.uniforms.tD443 = { value: self.maps()[0] }; sh.uniforms.uF443 = { value: F }; sh.uniforms.uG443 = { value: G }; sh.uniforms.uR443 = { value: new THREE.Vector2(...(ribs || [0, 0])) };
      sh.fragmentShader = sh.fragmentShader.replace('#include <normal_pars_fragment>', '#include <normal_pars_fragment>' + TEX_GLSL)
        .replace('#include <map_fragment>', `#include <map_fragment>
          wn443=inverseTransformDirection(normalize(vNormal),viewMatrix); axis443(uF443.y,uF443.z); vec3 t443=texture(tD443,vec3(st443,uF443.x)).rgb; h443=t443.g;
          diffuseColor.rgb*=mix(vec3(1.),t443*uG443.y,uG443.x)*ribs443();
          if(uG443.z>0.){ vec2 c=st443*uF443.y/uG443.z,f=abs(fract(c)-.5),w=fwidth(c); float r=fract(sin(dot(floor(c),vec2(12.99,78.23)))*43758.5); diffuseColor.rgb*=1.+(r-.5)*uG443.w; float e=.5-max(f.x,f.y); diffuseColor.rgb*=1.-(uF443.x==10.?.13:.42)*(1.-smoothstep(.004,.009+max(w.x,w.y),e))*clamp(.03/max(w.x,w.y),0.,1.); }`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor=clamp(roughnessFactor+(MEANL-h443)*.35*uG443.x,.05,1.);'.replace('MEANL', '1./uG443.y'))
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n bump443(normal,uF443.x,uF443.y,uF443.w); if(uR443.x>0.)normal=normalize(normal+(viewMatrix*vec4(rb443,0.)).xyz);'); };
    m.customProgramCacheKey = () => 'surf443'; m.userData = { shared: true, surf443: 1 };
    const opt = { layer, s, k, bump, turn, seam, alt, ribs }; m.clone = () => self.surf(null, { ...opt, src: { clone: () => THREE.MeshStandardMaterial.prototype.clone.call(m) } });   // 복제해도(벽에 붙는 평면 등) 무늬가 남게
    return m;
  }
  /** 단색이던 공용 재질을 무늬 있는 재질로. 세로로 긴 나무는 결도 세로로 */
  floor(k) { const T = { oak: [{ color: '#c69c6c', roughness: .46 }, { layer: 'oak', k: .95, bump: .7 }], ash: [{ color: '#cfb08a', roughness: .5 }, { layer: 'oak', k: .9, bump: .6 }], walnut: [{ color: '#a27a55', roughness: .42 }, { layer: 'oak', k: .95, bump: .7 }],
      carpet: [{ color: '#85868b', roughness: 1 }, { layer: 'fabric', s: .32, k: 1, bump: 1.6, seam: .5, alt: .16 }], stone: [{ color: '#cfc5b4', roughness: .3 }, { layer: 'concrete', s: 3.1, k: .4, bump: 0, seam: 1.2, alt: .07 }], flute: [{ color: '#d3b48c', roughness: .6 }, { layer: 'veneer', s: 1.6, k: .8, bump: .3, turn: 1, ribs: [.12, 1] }], louver: [{ color: '#6a4631', roughness: .5 }, { layer: 'wood', s: 1.2, k: .9, bump: .5, turn: 1, ribs: [.16, 2] }],
      hall: [{ color: '#96928b', roughness: 1 }, { layer: 'fabric', s: .34, k: 1, bump: 1.8, seam: .5, alt: .1 }], cafe: [{ color: '#c9a67c', roughness: .44 }, { layer: 'oak', s: 1.7, k: .8, bump: .6 }], tier: [{ color: '#cfae85', roughness: .5 }, { layer: 'oak', s: 1.9, k: .9, bump: .5 }], lounge: [{ color: '#b3aca1', roughness: 1 }, { layer: 'fabric', s: .5, k: .5, bump: 1.1, seam: .5, alt: .09 }], loungeDark: [{ color: '#4c4f55', roughness: 1 }, { layer: 'fabric', s: .5, k: .6, bump: 1.1 }],
      steel: [{ color: '#b9b6af', roughness: .36, metalness: .45 }, { layer: 'steel', k: .5, bump: .1 }], chair: [{ color: '#6b4329', roughness: .4 }, { layer: 'veneer', s: .9, k: .85, bump: .25 }], drape: [{ color: '#efeae0', roughness: 1 }, { layer: 'fabric', s: .5, k: .7, bump: .8, turn: 1 }], teal: [{ color: '#3f9a8c', roughness: .5 }, { layer: 'plaster', s: 2.7, k: .6, bump: .25 }] };
    return this.floors[k] ||= this.surf(...T[k]); }
  /** 그림이 있는 바닥에 재질감만 더함 */
  over(m, o) { return this.surf(null, { src: m, ...o }); }
  plant(ctx, x, z, s) { PLANT443(ctx.kit, x, z, s); } shelf(ctx, ...a) { SHELF443(ctx.kit, ...a); }
  init(MAT) {
    this.MAT = MAT;
    const T = { wood: ['wood', { s: 1.1, bump: .7 }], woodLight: ['veneer', { s: 1.3, bump: .5 }], woodDark: ['wood', { s: 1.1, bump: .8 }], wall: ['plaster', { k: 1, bump: 1.2 }], white: ['plaster', { k: 1, bump: .5 }],
      concrete: ['concrete', { bump: 1 }], fabric: ['fabric', { s: .3, k: .8, bump: 1 }], carpet: ['fabric', { s: .4, k: 1, bump: 1.5 }], stone: ['floorTile', { s: 2.4, k: .7 }], black: ['plaster', { k: .6, bump: .8 }], metalDark: ['steel', { k: .5, bump: .2 }], stoneFloor: null };
    for (const [key, v] of Object.entries(T)) { const m = MAT[key]; if (!m || !v || m.map) continue; const o = { layer: v[0], ...v[1], src: m }; this.swaps.set(m, [this.surf(null, o), v[0] === 'wood' || v[0] === 'veneer' ? this.surf(null, { ...o, turn: 1 }) : null]); }
    this.kitM = this.kitMaterial(); this.wallM = MAT.wall;
  }
  swap(g) {
    g.traverse(o => { if (!o.isMesh || o.userData.chibi) return; const s = this.swaps.get(o.material); if (!s) return; const p = o.geometry.parameters, tall = s[1] && p && p.height > 1.2 * Math.max(p.width || 0, p.depth || 0, (p.radiusTop || 0) * 2);
      o.material = tall ? s[1] : s[0]; if (o.geometry.attributes.color) o.material = this.vc ||= Object.assign(this.surf(null, { layer: 'fabric', s: .3, k: .6, bump: .8, src: o.material }), { vertexColors: true }); });
  }
  /* 덧붙이는 물건 전부가 쓰는 재질: 점마다 색 · 무늬 · 거칠기 · 금속 · 발광 */
  kitMaterial() {
    const make = sign => { const m = new THREE.MeshStandardMaterial({ roughness: .6 }), self = this;
      m.onBeforeCompile = sh => { self.light.shader(sh); const [arr, atlas] = self.maps(); Object.assign(sh.uniforms, { tD443: { value: arr }, tA443: { value: atlas }, tS443: { value: sign }, uF443: { value: new THREE.Vector4() }, uG443: { value: new THREE.Vector4() }, uR443: { value: new THREE.Vector2() }, uM443: { value: METRES }, uK443: { value: MEAN }, uB443: { value: self.lite ? 0 : 1 } });
        sh.vertexShader = 'attribute vec4 tint,surf; varying vec4 vT443; flat varying vec4 vS443; varying vec2 vU443;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vT443=tint; vS443=surf; vU443=uv;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <normal_pars_fragment>', '#include <normal_pars_fragment>' + TEX_GLSL + 'uniform sampler2D tA443,tS443; uniform float uM443[16],uK443[16],uB443; varying vec4 vT443; flat varying vec4 vS443; varying vec2 vU443; int L443; vec3 al443;')
          .replace('#include <map_fragment>', `L443=int(vS443.x+.5); wn443=inverseTransformDirection(normalize(vNormal),viewMatrix); h443=.5;
            { int i=min(L443,15); axis443(uM443[i],vS443.w); vec3 a=texture(tD443,vec3(st443,float(i))).rgb,b=texture2D(tA443,vU443).rgb,c=texture2D(tS443,vU443).rgb; h443=a.g; al443=L443<16?mix(vec3(1.),a/uK443[i],.85):L443==100?b:c; }
            diffuseColor.rgb=vT443.rgb*al443;`)
          .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(vS443.y/255.+(L443<16?(uK443[L443]-h443)*.3:0.),.05,1.);')
          .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vS443.z/255.;')
          .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n if(L443>0&&L443<16)bump443(normal,float(L443),1.,.6*uB443);')
          .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*vT443.a*5.1*(.55+.45*uIn443.z);'); };
      m.customProgramCacheKey = () => 'kit443'; m.userData = { surf443: 1 }; return m; };
    return make;
  }
  /* 층 하나 꾸미기 시작: 층 코드가 ctx.kit으로 물건을 더할 수 있게 */
  begin(ctx) { ctx.kit = new Kit443(ctx); ctx.in443 = this; }
  finish(ctx, lv) {
    const k = ctx.kit; if (!k) return;
    FLOORS443(k, ctx, lv, this); CAFE445(k, ctx, lv, this.MAT); this.swap(ctx.g);
    const g = k.mesh(this); for (const m of g) ctx.g.add(m); ctx.kit = null;
  }
  live(cur, night, outside) {   // 매 프레임: 지금 층의 자리
    const v = LIGHT443.in.value, on = cur !== null && cur !== 13 ? 1 : 0; v.set(cur > 0 ? (cur - 1) * 4.4 : cur * 4.4, cur === 1 ? 8.8 : 4.42, night, on);
    if (cur < 0) LIGHT443.win.value.set(0, 0, 0, 0); else if (cur === 1) LIGHT443.win.value.set(1.15, .55, .5, .25); else if (cur === 3) LIGHT443.win.value.set(.9, .2, .25, .2); else LIGHT443.win.value.set(1.1, 1, .55, .25);
  }
}

/* ---------- 물건 짓는 도구 ---------- */
const _v = new THREE.Vector3(), _n = new THREE.Vector3(), RB = new Map();
export const M = { steel: { c: '#c3c8cb', l: LAYER.steel, r: .3, m: .85 }, chrome: { c: '#d5d9dc', r: .16, m: 1 }, dark: { c: '#26282b', r: .5 }, black: { c: '#17181a', r: .4 }, white: { c: '#f1efe9', r: .5 }, oak: { c: '#c79a66', l: LAYER.veneer, r: .5 }, walnut: { c: '#7a5236', l: LAYER.veneer, r: .48 }, pine: { c: '#deb988', l: LAYER.veneer, r: .55 }, brass: { c: '#c9a052', r: .28, m: 1 } };
export class Kit443 extends Builder436 {
  constructor(ctx) { super(28, 4.4, 30, ctx.lv * 13 + 443); this.ctx = ctx; this.L = LAYER; this.cell = cell436; this.soft = 1; }
  tint(n, o) { const a = this.M.length; super.tint(n, o); if (o.v) for (let i = a + 3; i < this.M.length; i += 4) this.M[i] = 1; }
  geo(g, x, y, z, o = {}, rx = 0, rz = 0) {   // three.js 도형을 그대로 붙이기
    const p = g.attributes.position, n = g.attributes.normal, a = this.P.length / 3, e = rx || rz ? new THREE.Euler(rx, 0, rz) : null;
    for (let i = 0; i < p.count; i++) { _v.fromBufferAttribute(p, i); _n.fromBufferAttribute(n, i); if (e) { _v.applyEuler(e); _n.applyEuler(e); } this.v(x + _v.x, y + _v.y, z + _v.z, _n.x, _n.y, _n.z, 0, 0); }
    this.tint(p.count, o); if (g.index) for (let i = 0; i < g.index.count; i++) this.I.push(a + g.index.getX(i)); else for (let i = 0; i < p.count; i++) this.I.push(a + i);
  }
  rbox(x, y, z, w, h, d, r, o = {}, rx = 0, rz = 0) {   // 모서리가 둥근 상자 (쿠션 · 매트리스 · 가전)
    const key = [w, h, d, r].map(v => v.toFixed(3)).join(); let g = RB.get(key); if (!g) { g = new RoundedBoxGeometry(w, h, d, 1, r); RB.set(key, g); if (RB.size > 160) RB.delete(RB.keys().next().value); }
    this.geo(g, x, y, z, o, rx, rz); if (this.m[3] + y - h / 2 < .5) this.foot(x, z, w, d, .7);
  }
  tube(pts, r, o = {}, seg = 24, rs = 6) { this.geo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), seg, r, rs), 0, 0, 0, o); }
  solid(x, z, w, d) { this.ctx.colBox(x, z, w, d); }
  mesh(E) {
    if (!this.P.length) return []; const g = this.geometry(); g.boundingSphere = null; g.computeBoundingSphere();
    const t = new THREE.CanvasTexture(this.sign); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = E.lite ? 2 : 8;
    const mat = E.kitM(t), m = new THREE.Mesh(g, mat); m.name = 'kit443'; m.castShadow = !E.lite; m.receiveShadow = true; m.userData.noCam = true; mat.addEventListener('dispose', () => t.dispose());
    const out = [m], S = this.ctx.shade445, sh = this.floorShade(E); if (sh) out.push(sh); if (S?.up) out.push(this.floorShade(E, S.up)); return out;
  }
  /* 가구와 벽 밑 그늘: 위에서 본 자리를 흐리게 찍은 그림 한 장을 바닥 바로 위에 깖 */
  floorShade(E, S = { y: this.ctx.shade443, ...this.ctx.shade445 }) {   // S: 높이 · 그늘을 그릴 자리(ok) · 그늘을 만드는 충돌 상자(box). 통층 카페는 1층과 2층에 따로 깖
    const { ctx } = this, box = S.box || (c => c.y1 === undefined); if (!S.y) return null; const N = 256, a = new Float32Array(N * N), W = 28, D = 30, put = (x, z, w, d, k, R = .5) => { const i0 = Math.max(0, (x - w / 2 - R + 14) / W * N | 0), i1 = Math.min(N - 1, (x + w / 2 + R + 14) / W * N | 0), j0 = Math.max(0, (z - d / 2 - R + 20) / D * N | 0), j1 = Math.min(N - 1, (z + d / 2 + R + 20) / D * N | 0);
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const dx = Math.max(0, Math.abs((i + .5) / N * W - 14 - x) - w / 2), dz = Math.max(0, Math.abs((j + .5) / N * D - 20 - z) - d / 2), q = Math.hypot(dx, dz); if (q < R) { const v = k * (1 - q / R) ** 2, p = j * N + i; a[p] = 1 - (1 - a[p]) * (1 - v); } } };
    for (const c of ctx.colliders) if (c.x2 - c.x1 < 28 && box(c)) put((c.x1 + c.x2) / 2, (c.z1 + c.z2) / 2, c.x2 - c.x1 - .1, c.z2 - c.z1 - .1, ctx.walls.includes(c) ? .5 : .55, .55);
    if (S.y < 1) for (const [x, z, w, d, k] of this.feet) if (w < 6 && d < 6) put(x, z, w * .9, d * .9, k * .45, .3);
    if (S.ok) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (!S.ok((i + .5) / N * W - 14, (j + .5) / N * D - 20)) a[j * N + i] = 0;
    const px = new Uint8Array(N * N * 4); for (let i = 0; i < N * N; i++) px[i * 4 + 3] = 255 * Math.min(.62, a[i]);
    const t = new THREE.DataTexture(px, N, N); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(W, D).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -1 })); m.geometry.type = 'BufferGeometry';   // decalize가 앞으로 당기면 러그 위로 비쳐서 대상에서 뺌
    const uv = m.geometry.attributes.uv; for (let i = 0; i < 4; i++) uv.setY(i, 1 - uv.getY(i));
    m.position.set(0, S.y, -5); m.userData.noCam = m.userData.noAO = true; m.renderOrder = 1; return m;
  }
}

/* ---------- 여러 개 놓는 의자 · 책상 (인스턴스용 도형) ---------- */
const lift = (g, y) => { const n = g.index ? g.toNonIndexed() : g, a = new Float32Array(n.attributes.position.count * 3).fill(y); n.setAttribute('color', new THREE.BufferAttribute(a, 3)); return n; };
const rb = (w, h, d, r, x, y, z, rx = 0) => { const g = new RoundedBoxGeometry(w, h, d, 1, r); if (rx) g.rotateX(rx); return g.translate(x, y, z); };
const leg = (x0, y0, z0, x1, y1, z1, r) => { const a = new THREE.Vector3(x0, y0, z0), b = new THREE.Vector3(x1, y1, z1), d = b.clone().sub(a), g = new THREE.CylinderGeometry(r, r, d.length(), 6, 1); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); return g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); };
const tubeG = (pts, r, seg, closed = false, rs = 6) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), closed, 'catmullrom', .35), seg, r, rs, closed);
export const GEO443 = {
  // 본당 의자: 둥근 흰 관 틀 · 등에 맞게 휜 그물 등받이 · 도톰한 방석 · 둥근 팔걸이
  hallFrame: () => { const b = (x, y) => [x, y, -.235 - (y - .5) * .13 - (.0576 - x * x) * .55]; return mergeGeometries([tubeG([b(-.22, .53), b(0, .515), b(.22, .53), b(.238, .56), b(.238, .92), b(.215, .95), b(0, .955), b(-.215, .95), b(-.238, .92), b(-.238, .56)], .0155, 44, true),
    ...[-1, 1].flatMap(s => [tubeG([[s * .24, .06, .2], [s * .24, .42, .185], [s * .262, .5, .18], [s * .27, .63, .17]], .0145, 10), tubeG([[s * .24, .06, -.21], [s * .24, .42, -.2], [s * .238, .56, -.243]], .0145, 8), leg(s * .24, .43, .19, s * .24, .43, -.2, .012), leg(s * .27, .63, .17, s * .24, .64, -.255, .01), rb(.048, .026, .38, .012, s * .268, .652, -.005)]), leg(-.24, .43, .15, .24, .43, .15, .011), leg(-.24, .43, -.17, .24, .43, -.17, .011)].map(g => g.index ? g.toNonIndexed() : g)); },
  hallSeat: () => rb(.47, .075, .45, .032, 0, .475, .012),
  hallBack: () => { const g = new THREE.PlaneGeometry(.47, .42, 8, 4), p = g.attributes.position, k = g.clone(), q = k.attributes.position; for (const [P, e] of [[p, .004], [q, -.004]]) { for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i) + .737; P.setXYZ(i, x, y, -.235 - (y - .5) * .13 - (.0576 - x * x) * .55 + e); } } const ix = k.index.array; for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; g.computeVertexNormals(); k.computeVertexNormals(); return mergeGeometries([g, k]); },
  // 책상: 모서리가 둥근 상판 · 상판 밑 틀 · 아래로 갈수록 가는 다리
  table: (w, d, h = .74) => mergeGeometries([rb(w, .034, d, .012, 0, h + .008, 0), rb(w - .16, .06, d - .12, .006, 0, h - .036, 0), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([i, j]) => { const g = new THREE.CylinderGeometry(.027, .018, h - .01, 8, 1); return g.translate(i * (w / 2 - .07), (h - .01) / 2, j * (d / 2 - .06)); })].map(g => g.index ? g.toNonIndexed() : g)),
  // 쿠션 의자: 둥근 방석 · 살짝 누운 등받이 · 가는 금속 다리
  chair: () => mergeGeometries([lift(rb(.46, .07, .45, .028, 0, .455, .01), 1), lift(rb(.44, .36, .05, .022, 0, .75, -.225, -.13), 1), ...[-1, 1].flatMap(s => [leg(s * .2, .42, .17, s * .22, 0, .21, .012), leg(s * .2, .42, -.17, s * .22, 0, -.22, .012), leg(s * .19, .42, -.17, s * .19, .72, -.235, .012), leg(s * .21, .2, .19, s * .21, .2, -.19, .008)].map(g => lift(g, .1)))]),
  // 어린이 의자: 통나무 다리 · 손잡이 구멍이 있는 등받이
  kidChair: () => mergeGeometries([lift(rb(.34, .045, .32, .018, 0, .3, 0), 1), lift(rb(.32, .1, .032, .014, 0, .56, -.158, -.12), 1), lift(rb(.32, .06, .032, .014, 0, .43, -.142, -.12), 1), ...[-1, 1].flatMap(s => [leg(s * .13, .29, .12, s * .16, 0, .15, .017), leg(s * .13, .29, -.12, s * .16, 0, -.15, .017), leg(s * .135, .3, -.128, s * .135, .58, -.165, .014)].map(g => lift(g, .72)))]),
};
