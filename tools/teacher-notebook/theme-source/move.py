"""풍경 테마의 물건을 바람과 물결에 맞춰 잔잔하게 움직여요. 처음과 끝이 이어져서 끊김 없이 반복돼요.
python3 lake.py x m          모든 장을 /tmp/fb/th/lake-m/ 에 구워요 (이미 있는 장은 건너뛰어요)
python3 lake.py x m 0 2      두 개를 함께 돌릴 때: 짝수 장만 (다른 하나는 1 2)
뒤에 q 를 붙이면 작은 그림으로, f=0,50,100 을 붙이면 그 장만 구워요."""
import lib, os, sys, time
from lib import *
SEC, FPS = 10, 20; N = SEC * FPS
MV = []                                   # t(0~1)를 받아 물건을 옮기는 함수들
def w(t, k, p=0): return sin(2 * pi * (k * t) - p)      # k 는 한 바퀴 동안 흔들리는 횟수(정수라야 이어져요)
def quiet(x, y): return .45 + .55 * sm(-.45, .05, x / (.78 * (y + 12)))   # 이름이 놓이는 왼쪽은 덜 움직여요
def wind(x, y, t, lag=0):
    """바람: 왼쪽에서 오른쪽으로 지나가는 물결. 가끔 조금 세져요"""
    p = x * .55 + y * .3 + lag + .8 * nz(x * .9, y * .9, 5); return (.62 * w(t, 2, p) + .28 * w(t, 3, 1.7 * p) + .1 * w(t, 5, 2.3 * p)) * (1 + .45 * w(t, 1, x * .25)) * quiet(x, y)
def tilt(b, a, c): b = Vector(b); return Matrix.Translation(b) @ Matrix.Rotation(a, 4, 'Y') @ Matrix.Rotation(c, 4, 'X') @ Matrix.Translation(-b)
def take(f, *a, **k): i = len(lib.OB); r = f(*a, **k); return r, lib.OB[i:]      # f 가 새로 놓은 물건을 모아요
def base(o): return Matrix.LocRotScale(o.location, o.rotation_euler, o.scale)
def sway(obs, b, amp, nod=0):
    """뿌리를 붙잡고 통째로 휘청, 꽃송이는 조금 늦게 끄덕"""
    R = [(o, base(o), o.type == 'EMPTY') for o in obs if not o.parent]; x, y = b[:2]
    def go(t):
        a = wind(x, y, t); M = tilt(b, a * amp, .35 * amp * wind(x, y, t, 1.9))
        L = Matrix.Rotation(nod * wind(x, y, t, .9), 4, 'Y') if nod else None
        for o, m, h in R:
            if h and L: q = M @ m; o.matrix_basis = Matrix.Translation(q.translation) @ L @ Matrix.Translation(-q.translation) @ q
            else: o.matrix_basis = M @ m
    MV.append(go)
def pines(e, amp=.012):
    m = base(e); K = [(o, o.rotation_euler.copy(), i) for i, o in enumerate(lib.KID.get(e.name, [])[1:])]; x, y, z = e.location
    def go(t):
        e.matrix_basis = tilt((x, y, z), amp * wind(x, y, t), .4 * amp * wind(x, y, t, 2)) @ m
        for o, r, i in K: a = amp * .9 * (1 + i * .5); o.rotation_euler = (r[0] + a * wind(x, y, t, 1 + i * .35), r[1] + a * wind(x, y, t, 2.2 + i * .35), r[2])
    MV.append(go)
def leaves(obs, b, amp, s=1):
    """둥근 나무: 줄기는 거의 그대로, 잎 뭉치는 저마다 조금씩"""
    R = [(o, base(o), i) for i, o in enumerate(obs)]; x, y = b[:2]
    def go(t):
        for o, m, i in R:
            if o.type == 'CURVE': o.matrix_basis = tilt(b, amp * .8 * wind(x, y, t), 0) @ m; continue
            q = tilt(b, amp * wind(x, y, t, .25 * sin(i * 2.4)), .4 * amp * wind(x, y, t, 1.5)) @ m; j = Vector((.022 * w(t, 2, i * 1.9 + x), .012 * w(t, 3, i * 2.7), .02 * w(t, 2, i * 3.1 + 1))) * s
            o.matrix_basis = Matrix.Translation(j) @ q @ Matrix.Rotation(.05 * w(t, 2, i * 1.3), 4, 'Y')
    MV.append(go)
def drift(obs, x, dx, dz, p):
    """구름: 옆으로 흘러갔다 돌아오고, 뭉치마다 조금씩 부풀어요"""
    R = [(o, o.location.copy(), o.scale.copy(), i) for i, o in enumerate(obs)]
    def go(t):
        for o, l, s, i in R: o.location = l + Vector((dx * w(t, 1, p), 0, dz * w(t, 1, p + 1.2))); o.scale = s * (1 + .035 * w(t, 2, i * 1.7 + p))
    MV.append(go)
def floaty(e, d, r, k=1, p=0):
    """둥실: d 는 자리(x, y, z), r 은 기울기"""
    l, q = e.location.copy(), e.rotation_euler.copy()
    def go(t): e.location = l + Vector((d[0] * w(t, k, p), d[1] * w(t, k, p + 1), d[2] * w(t, k, p + 1.6))); e.rotation_euler = (q[0] + r[0] * w(t, k, p + .7), q[1] + r[1] * w(t, k, p + 2.1), q[2] + r[2] * w(t, k, p + .3))
    MV.append(go)
def ripple(m, r=.32, k=1.0, d=.05):
    """물결: 네 번째 축까지 써서 동그랗게 돌리면 처음과 끝이 이어져요. 비친 그림이 일렁이도록 k(세기)와 d(높이)를 키워요"""
    n = m.node_tree.nodes; l = m.node_tree.links; q = next(x for x in n if x.type == 'BUMP'); q.inputs['Strength'].default_value = k; q.inputs['Distance'].default_value = d; t4 = q.inputs['Height'].links[0].from_node; t4.noise_dimensions = '4D'
    a = n.new('ShaderNodeVectorMath'); a.operation = 'MULTIPLY_ADD'; a.inputs[1].default_value = (.8, 1.5, 1); s = t4.inputs['Vector'].links[0].from_socket; l.new(s, a.inputs[0]); l.new(a.outputs[0], t4.inputs['Vector'])
    def go(t): a.inputs[2].default_value = (0, 0, r * cos(2 * pi * t)); t4.inputs['W'].default_value = r * t4.inputs['Scale'].default_value * sin(2 * pi * t)
    MV.append(go)
def film(name, wd=1600, h=374, spp=12, view='Standard', look='None'):
    A = sys.argv[2:]; I = [int(a) for a in A if a.isdigit()]; k, n = I if len(I) == 2 else (0, 1); F = next(([int(v) for v in a[2:].split(',')] for a in A if a[:2] == 'f='), range(k, N, n))
    if 'q' in A: wd, h = wd // 2, h // 2
    S = lib.S; r = S.render; r.engine = 'CYCLES'; c = S.cycles; c.device = 'CPU'; c.samples = spp; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 5; c.transparent_max_bounces = 16; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 4; c.seed = 3   # 알갱이 무늬를 고정해서 가만히 있는 곳이 반짝이지 않아요
    r.use_persistent_data = True; r.resolution_x = wd; r.resolution_y = h; r.image_settings.file_format = 'PNG'; S.view_settings.view_transform = view; S.view_settings.look = look
    if n > 1: r.threads_mode = 'FIXED'; r.threads = max(1, os.cpu_count() // n)
    O = f'/tmp/fb/th/{name}-m' + ('q' if 'q' in A else ''); os.makedirs(O, exist_ok=True)
    for i in F:
        f = f'{O}/{i:03d}.png'
        if os.path.exists(f): continue
        t0 = time.time(); [g(i / N) for g in MV]; r.filepath = f'{O}/.{i:03d}.png'; bpy.ops.render.render(write_still=True); os.replace(r.filepath, f); print('장', i, round(time.time() - t0, 1), '초', flush=True)
