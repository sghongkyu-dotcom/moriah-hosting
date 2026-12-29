"""보상 장면의 곰이와 달란트, 선물상자, 큰 꽃. 털은 한 올씩 심어서 Blender(Cycles)로 구워요."""
import os, sys; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'theme-source'))
from lib import *
import lib
from kit import *
ease = lambda t: 1 - (1 - max(0, min(1, t))) ** 3
def back(t, k=1.9): t = max(0, min(1, t)) - 1; return t * t * ((k + 1) * t + k) + 1     # 살짝 넘쳤다 돌아와요
def spring(t, f=2.2, d=4.5): return 0 if t <= 0 else 1 - math.exp(-d * t) * cos(2 * pi * f * t)
def keys(t, *K):
    """(시각, 값) 사이를 부드럽게 이어요"""
    if t <= K[0][0]: return K[0][1]
    for (a, x), (b, y) in zip(K, K[1:]):
        if t <= b: return x + (y - x) * sm(0, 1, (t - a) / (b - a))
    return K[-1][1]

def egg(rx, ry, rz, seg=48):
    def g(b):
        bmesh.ops.create_uvsphere(b, u_segments=seg, v_segments=seg // 2, radius=1)
        for v in b.verts: v.co = (v.co.x * rx, v.co.y * ry, v.co.z * rz)
    return mesh(('egg', rx, ry, rz, next(CT)), g)
def fur(par, loc, r, c, L=.03, n=9000, rot=0, down=.3):
    o = put(egg(*r), loc, 1, (0, rot, 0), mat(rgb_mix(c, '#8a4a1c', .12), .95), par)
    o.data.materials.append(None); s = o.material_slots[1]; s.link = 'OBJECT'; s.material = mat(c, .6, .05, c2=rgb_mix(c, '#fff2dc', .22), ns=9)
    o.modifiers.new('fur', 'PARTICLE_SYSTEM'); p = o.particle_systems[0].settings; p.type = 'HAIR'; p.count = int(n * 1.35); p.hair_length = L; p.hair_step = 3; p.display_step = 3; p.render_step = 3
    p.material = 2; p.normal_factor = .02; p.factor_random = .006; p.brownian_factor = .012; p.object_align_factor = (0, -.004, -down * .02); p.root_radius = .22; p.tip_radius = .05; p.radius_scale = .0095; p.use_close_tip = True; o.show_instancer_for_render = True
    return o

class Bear:
    """팔, 머리, 표정을 따로 움직이는 곰이. 크기는 키 약 1.1"""
    def __init__(s, loc=(0, 0, 0), sc=2):
        F, B = '#dc9c5e', '#fff3e0'; s.sc = sc; s.loc = loc; s.root = empty(loc, sc); R = s.root
        fur(R, (0, 0, .35), (.205, .19, .225), F, n=11000); fur(R, (0, -.085, .335), (.135, .118, .16), B, .02, 6000)
        for q in (-1, 1): fur(R, (q * .1, -.03, .085), (.082, .1, .085), F, .024, 4000); fur(R, (q * .1, -.118, .06), (.05, .022, .046), B, .01, 1200)
        s.arm = []
        for q in (-1, 1):
            a = empty((q * .165, -.02, .475), par=R); fur(a, (0, 0, -.125), (.066, .068, .155), F, .024, 5000); fur(a, (0, -.045, -.235), (.038, .028, .04), B, .01, 900); s.arm.append(a)
        s.neck = empty((0, 0, .56), par=R); H = s.neck; z = -.56
        fur(H, (0, 0, .78 + z), (.275, .262, .255), F, .03, 17000)
        for q in (-1, 1): fur(H, (q * .205, .02, 1.0 + z), (.085, .052, .085), F, .024, 3600); fur(H, (q * .205, -.024, .997 + z), (.05, .022, .05), B, .012, 1300)
        fur(H, (0, -.222, .715 + z), (.108, .075, .08), B, .014, 4200)
        dk = mat('#24100b', .1, coat=1); put(egg(.047, .028, .032), (0, -.312, .757 + z), 1, m=dk, par=H); put(ball(16), (-.014, -.338, .772 + z), .0085, m=mat('#ffffff', .2, 1), par=H)
        s.open, s.shut = [], []
        for q in (-1, 1):
            e = empty((q * .1, -.277, .815 + z), rot=(0, 0, q * .32), par=H); s.open.append(e)
            put(egg(.035, .02, .045), (0, 0, 0), 1, m=dk, par=e); put(egg(.0125, .006, .014), (-.009, -.0185, .017), 1, m=mat('#ffffff', .3, 1.4), par=e); put(egg(.006, .004, .006), (.011, -.019, -.016), 1, m=mat('#ffe6c8', .3, 1), par=e)
            h = empty((q * .1, -.292, .815 + z), rot=(0, 0, q * .32), par=H); s.shut.append(h); c = tube([(.036 * cos(a), -.004 + .008 * sin(a), -.014 + .034 * sin(a)) for a in [pi * i / 10 for i in range(11)]], .0078, mat('#24100b', .4)); c.parent = h
            w = tube([(q * .1 - .028, -.282, .886 + z), (q * .1, -.29, .897 + z), (q * .1 + .028, -.282, .886 + z)], .0072, mat('#7a4524', .8)); w.parent = H
            put(egg(.042, .012, .03), (q * .172, -.236, .735 + z), 1, (0, 0, q * .62), mat('#ff8f86', .9, .12), H)
        m = mat('#6b2a1f', .5)
        t = tube([(0, -.309, .73 + z), (0, -.314, .706 + z)], .0045, m); t.parent = H
        s.smile = [tube([(0, -.314, .706 + z), (q * .018, -.311, .689 + z), (q * .04, -.297, .7 + z)], .0048, m) for q in (-1, 1)]
        s.grin = put(egg(.034, .016, .03), (0, -.3, .683 + z), 1, (.25, 0, 0), mat('#8c2f2a', .5), H); s.tongue = put(egg(.02, .01, .013), (0, -.313, .672 + z), 1, (.25, 0, 0), mat('#ff8d88', .5), H)
        for x in s.smile: x.parent = H
        K = mat('#2fb0a2', .85, c2='#45c4b5', ns=30, bump=1, bs=110)   # 목도리
        n = 64; c = tube([(.19 * sin(2 * pi * i / n), -.178 * cos(2 * pi * i / n), .553 + .01 * sin(4 * pi * i / n)) for i in range(n)], .046, K, cyclic=True); c.parent = R
        put(egg(.05, .036, .044), (.075, -.2, .53), 1, m=K, par=R); s.tail = empty((.08, -.215, .52), par=R); put(egg(.044, .022, .1), (0, -.006, -.085), 1, (.1, 0, 0), K, s.tail)
        for i in range(6): t = tube([(-.03 + i * .012, -.012, -.165), (-.032 + i * .013, -.016, -.2)], .0052, mat('#eafffb', .8)); t.parent = s.tail
    def pose(s, x=0, y=0, z=0, sq=0, turn=0, lean=0, tilt=0, nod=0, look=0, L=(.35, 0), R=(.35, 0), happy=0, blink=0, tail=0):
        """L, R: 팔 (옆으로 벌리기, 앞으로 들기). sq: 눌림(+)과 늘어남(-)"""
        s.root.location = (s.loc[0] + x, s.loc[1] + y, s.loc[2] + z); s.root.scale = (s.sc * (1 + sq * .5), s.sc * (1 + sq * .5), s.sc * (1 - sq)); s.root.rotation_euler = (0, lean, turn)
        for a, q, (o, f) in ((s.arm[0], -1, L), (s.arm[1], 1, R)): a.rotation_euler = (-f, -q * o, 0)
        s.neck.rotation_euler = (nod, tilt, look); s.tail.rotation_euler = (tail, tail * .5, 0)
        for G, on in ((s.open, not happy and not blink), (s.shut, happy or blink)):
            for e in G:
                for c in e.children: c.hide_render = not on
        for x in s.smile: x.hide_render = bool(happy)
        s.grin.hide_render = s.tongue.hide_render = not happy
        for e in s.shut: e.scale = (1, 1, 1 if happy else -.5)

def rbox(w, d, h, bev=.03):
    def g(b):
        bmesh.ops.create_cube(b, size=1)
        for v in b.verts: v.co = (v.co.x * w, v.co.y * d, v.co.z * h)
        bmesh.ops.bevel(b, geom=b.edges[:], offset=bev, segments=4, profile=.5, affect='EDGES')
    return soft(mesh(('rbox', w, d, h, bev), g))
def soft(m):
    """넓은 면은 평평하게, 모서리만 둥글게"""
    A = sorted(p.area for p in m.polygons)[-1] * .3
    for p in m.polygons: p.use_smooth = p.area < A
    return m
GOLD = lambda: mat('#ffb936', .22, .09, metal=1)
_c = {}
def coin(loc=(0, 0, 0), r=.2, rot=(0, 0, 0), par=None):
    """달란트: 테두리와 구슬 무늬, 가운데 하트가 볼록해요. 앞뒤가 같아요 (z 축이 앞면)"""
    if _c.get('s') is not lib.S:
        _c.clear(); _c['s'] = lib.S
        _c['d'] = lathe('coin', [(0, .055), (.8, .055), (.84, .075), (.88, .11), (.95, .118), (.99, .09), (1, .05), (1, -.05), (.99, -.09), (.95, -.118), (.88, -.11), (.84, -.075), (.8, -.055), (0, -.055)], 72)
        _c['h'] = mesh('heart', _hg); _c['b'] = mesh(('beads',), lambda b: [bmesh.ops.create_icosphere(b, subdivisions=2, radius=.032, matrix=Matrix.Translation((.72 * cos(2 * pi * i / 30), .72 * sin(2 * pi * i / 30), q * .058))) for i in range(30) for q in (-1, 1)])
    e = empty(loc, r, rot, par); g = GOLD(); put(_c['d'], m=g, par=e); put(_c['h'], (0, .02, 0), (.42, .3, .42), (-pi / 2, 0, 0), m=mat('#fff0b4', .3, .12, metal=.45), par=e); put(_c['b'], m=g, par=e); return e

class Gift:
    """리본을 묶은 선물상자. open(각도, 높이)로 뚜껑이 날아가요"""
    def __init__(s, loc, w=1.0, c='#f2657a', r='#fff3d6', rz=0):
        s.e = empty(loc, w, (0, 0, rz)); C = mat(c, .55, c2=rgb_mix(c, '#ffffff', .1), ns=4, bump=.15, bs=60); K = mat(rgb_mix(c, '#3a0a1a', .3), .8); Rb = mat(r, .4, coat=.3)
        def tub(b):
            bmesh.ops.create_cube(b, size=1)
            for v in b.verts: v.co.z = (v.co.z + .5) * .8
            bmesh.ops.delete(b, geom=[f for f in b.faces if f.normal.z > .5], context='FACES'); bmesh.ops.bevel(b, geom=[e for e in b.edges if not e.is_boundary], offset=.03, segments=4, profile=.5, affect='EDGES')
            bmesh.ops.solidify(b, geom=b.faces[:], thickness=.04)
        o = put(mesh('tub', tub), m=C, par=s.e); soft(o.data)
        put(box(.01), (0, 0, .05), (.9, .9, .03), m=K, par=s.e)
        for x, y, a, b in ((0, -.51, .2, .03), (0, .51, .2, .03), (-.51, 0, .03, .2), (.51, 0, .03, .2)): put(rbox(a, b, .79, .012), (x, y, .4), m=Rb, par=s.e)
        s.lid = empty((0, 0, .8), par=s.e); put(rbox(1.1, 1.1, .2, .04), (0, 0, .07), m=C, par=s.lid)
        for a, b in ((.22, 1.125), (1.125, .22)): put(rbox(a, b, .215, .03), (0, 0, .073), m=Rb, par=s.lid)
        for q in (-1, 1):   # 리본 고리
            o = tube([(0, 0, .2), (q * .16, -.04, .42), (q * .38, -.02, .46), (q * .4, 0, .28), (q * .2, .02, .19), (0, 0, .2)], .052, Rb, 10); o.parent = s.lid; o.scale = (1, 1.9, 1)
            o = tube([(0, -.02, .2), (q * .18, -.2, .2), (q * .3, -.38, .22)], .04, Rb, 8); o.parent = s.lid; o.scale = (1, 1, .9)
        put(egg(.09, .1, .075), (0, 0, .23), 1, m=Rb, par=s.lid)

class Bloom:
    """화분에서 자라 활짝 피는 큰 꽃. grow 0~1 줄기, bloom 0~1 꽃잎. 가운데에는 달란트가 있어요"""
    def __init__(s, loc, h=1.5, r=.6, c='#ff8fa8', c2='#ffd0d8', n=9, medal=True):
        s.h, s.n, s.loc = h, n, loc; s.e = empty(loc); s.G = mat('#5aa84a', .55, sss=.15); s.st = None; s.r = r
        s.top = empty((0, 0, 0), par=s.e); s.P = []
        for k in range(2):
            for i in range(n): o = put(petal(1, .62, .32, .2, .62, 12), (0, 0, 0), r, m=mat(c if not k else c2, .5, sss=.3, c2=rgb_mix(c if not k else c2, '#ffffff', .35), ns=3), par=s.top); s.P.append((o, k, 2 * pi * (i + k * .5) / n))
        s.eye = coin((0, 0, .1 * r), .36 * r, (0, 0, 0), s.top) if medal else put(blob(1, .06, 6), (0, 0, .06 * r), (.3 * r, .3 * r, .16 * r), m=mat('#f6bd2f', .8, bump=1, bs=90), par=s.top)
        s.leaf = [empty(par=s.e) for _ in range(2)]
        for q, o in zip((-1, 1), s.leaf): put(petal(1, .5, .7, .18), (0, 0, 0), .5 * r / .6, (.35, 0, -q * 1.35), s.G, o)
    def pose(s, grow, bloom, sway=0, face=1.05):
        if s.st: D.objects.remove(s.st)
        g = max(.02, grow); h = s.h * g; b = .1 * sin(grow * 5) + sway; f = lambda t: Vector((b * t * t, 0, h * t)); s.st = tube([f(i / 6) for i in range(7)], .042 * s.r / .6, s.G, taper=.75); s.st.parent = s.e
        s.top.location = f(1); s.top.rotation_euler = (face * sm(.45, 1, bloom) + .05, sway * .8, 0); u = max(.05, min(1, grow * 1.1)) * (.45 + .55 * sm(0, .5, bloom)); s.top.scale = (u,) * 3
        for o, k, a in s.P:
            q = back((bloom - (a % (2 * pi)) / (2 * pi) * .22 - k * .08) / .66, 1.4); o.rotation_euler = Matrix.Rotation(a, 3, 'Z').to_euler() if False else (1.42 * (1 - q) + .1 + k * .3, 0, a); o.scale = (s.r * (.62 + .38 * q) * (1 - k * .22),) * 3
        for c in s.eye.children if s.eye.type == 'EMPTY' else [s.eye]: c.hide_render = bloom < .12
        if s.eye.type == 'EMPTY': s.eye.scale = (.36 * s.r * max(.01, back((bloom - .3) / .5)),) * 3
        for i, o in enumerate(s.leaf): o.location = f(.3 + i * .2); v = max(.001, back((grow - .3 - i * .2) / .4)); o.scale = (v,) * 3

def heart(loc, r, c='#ff6f86', em=.15): return put(_h(), loc, r, (0, 0, 0), mat(c, .3, em, .3, coat=.6))
def _h():
    if _c.get('hs') is not lib.S: _c['hs'] = lib.S; _c['hh'] = mesh('heart', _hg)
    return _c['hh']
def _hg(b):
    bmesh.ops.create_icosphere(b, subdivisions=5, radius=1)
    for v in b.verts: x, y, z = v.co; v.co = (x * 1.08, y * .55 * (1 - .25 * abs(x)), z * .92 + .62 * (x * x + .004) ** .33 - .35)
def studio(key=2.5, warm='#fff0d6', rim='#ffe9bd', rk=1.6):
    """왼쪽 위의 해, 앞쪽의 넓고 부드러운 빛, 뒤에서 비추는 테두리 빛"""
    light('SUN', (-4, -4.5, 7), key, warm, .1); a = light('AREA', (-3.5, -7, 5), 230, '#ffffff', 4, (0, 0, 1)); light('SUN', (4, 5, 4.5), rk, rim, .2); light('AREA', (4.5, -5, 2.5), 90, '#ffdfe8', 3, (0, 0, 1))
def film(name, step, frames, w=720, h=800, spp=20):
    """step(i)로 자세를 잡고 한 장씩 구워요. python3 장면.py [시작 끝 간격] [q 는 작게]"""
    A = [x for x in sys.argv[1:]]; q = 'q' in A; N = [int(x) for x in A if x.isdigit()]; a, b, g = (N + [0, frames, 1][len(N):])[:3]
    s = lib.S; r = s.render; r.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'; c.samples = 16 if q else spp; c.use_adaptive_sampling = True; c.adaptive_threshold = .05; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 5; c.diffuse_bounces = 3; c.glossy_bounces = 3; c.transparent_max_bounces = 8; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 3; c.sample_clamp_direct = 12
    r.resolution_x = w; r.resolution_y = h; r.resolution_percentage = 50 if q else 100; r.image_settings.file_format = 'PNG'; r.use_persistent_data = True; s.view_settings.view_transform = 'Khronos PBR Neutral'; s.render.hair_type = 'STRIP'
    os.makedirs(f'/tmp/fb/rw/{name}', exist_ok=True)
    for i in range(a, b, g):
        f = f'/tmp/fb/rw/{name}/{i:03d}.png'
        if not q and os.path.exists(f): continue
        t = time.time(); step(i / 24); r.filepath = f if not q else f'/tmp/fb/rw/{name}/q{i:03d}.png'; bpy.ops.render.render(write_still=True); print(name, i, round(time.time() - t, 1), '초', flush=True)
