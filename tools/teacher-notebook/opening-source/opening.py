"""수첩을 여는 동안 나오는 곰이 장면. 배경 없이 한 장씩 구워서 web.py 로 한 장의 그림판을 만들어요.
python3 opening.py book|cocoa|doze|scarf [q 는 작게] [장 번호들]"""
import os, sys; H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(H, '..', 'reward-source'))
from bear import *
from bear import _hg
FRAMES = {'book': 32, 'cocoa': 30, 'doze': 36, 'scarf': 40}
def scene(cam, look, lens=70):
    begin(cam, look, lens); sky([(0, '#ffffff'), (1, '#ffffff')], '#eef4ff', .75); studio()
def shoot(name, step):
    A = sys.argv[2:]; q = 'q' in A; N = [int(x) for x in A if x.isdigit()] or range(FRAMES[name])
    s = lib.S; r = s.render; r.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'; c.samples = 12 if q else 28; c.use_adaptive_sampling = True; c.adaptive_threshold = .04; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 5; c.transparent_max_bounces = 8; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 3
    r.film_transparent = True; r.resolution_x = r.resolution_y = 240 if q else 440; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; r.use_persistent_data = True; s.view_settings.view_transform = 'Khronos PBR Neutral'; r.hair_type = 'STRIP'
    o = f'/tmp/fb/op/{name}{"-q" if q else ""}'; os.makedirs(o, exist_ok=True)
    for i in N:
        t = time.time(); step(i); r.filepath = f'{o}/{i:03d}.png'; bpy.ops.render.render(write_still=True); print(name, i, round(time.time() - t, 1), '초', flush=True)
class Bear(Bear):
    """작게 보여도 웃는 입이 털에 묻히지 않도록 입을 조금 앞으로 빼요"""
    def __init__(s, *a):
        super().__init__(*a); s.grin.location.y -= .034; s.tongue.location.y -= .036; s.grin.scale = (1.15, 1, 1.05)
        for o in s.smile: o.location.y = -.014
def hands(B, L, R):
    """(옆으로, 앞으로, 안쪽으로)"""
    for a, q, (o, f, k) in ((B.arm[0], -1, L), (B.arm[1], 1, R)): a.rotation_euler = (-f, -q * o, -q * k)

def book():
    """곰이가 가죽 수첩의 표지를 영차 넘기면 책장이 촤르르 넘어가고 빛이 나와요. 20장부터 끝까지는 되풀이해요"""
    scene((0, -11.4, 5.0), (0, 0, .95), 107)
    B = Bear((0, .95, 0), 1.72); W, Dp, T = 1.5, 1.72, .2; R = empty((0, -.62, .02)); C = mat('#c9473d', .5, c2='#b93a33', ns=6, bump=.35, bs=55, coat=.12); P = mat('#fffaf0', .75); G = GOLD()
    back_ = put(rbox(W + .08, Dp + .1, .05, .02), (W / 2, 0, .025), 1, m=C, par=R); left = put(rbox(W - .04, Dp, T * .5, .02), (-W / 2, 0, .1), 1, m=P, par=R)
    put(rbox(W - .04, Dp, T - .02, .02), (W / 2 - .01, 0, .05 + T / 2), 1, m=P, par=R); hinge = empty((0, 0, .15), par=R)
    put(rbox(.09, Dp + .1, .1, .03), (0, 0, .05), 1, m=C, par=R)
    F = empty(par=hinge); put(rbox(W + .08, Dp + .1, .05, .02), (W / 2, 0, .105), 1, m=C, par=F)
    e = put(mesh('heart2', _hg), (W / 2, 0, .135), (.3, .3, .3), (-pi / 2, 0, 0), m=G, par=F)
    for x, y, a, b in ((W / 2, Dp / 2 - .1, W - .24, .022), (W / 2, -Dp / 2 + .1, W - .24, .022), (.14, 0, .022, Dp - .2), (W - .1, 0, .022, Dp - .2)): put(rbox(a, b, .012, .004), (x, y, .133), 1, m=G, par=F)
    put(rbox(.13, .4, .07, .02), (W + .03, 0, .1), 1, m=mat('#8f2b27', .5), par=F)
    rb = put(rbox(.09, .5, .01, .003), (.35, -Dp / 2 - .2, .1), 1, (.25, 0, 0), mat('#ffd257', .5), R)
    glow = light('POINT', (0, -.6, .75), 0, '#ffd98a', .35); page = []
    def sheet(a, curl):
        """a: 0 오른쪽, 1 왼쪽. 넘어가는 동안 활처럼 휘어요"""
        n = 14; v = []; x = z = 0; ph = a * pi
        for i in range(n + 1):
            v.append((x, z)); th = ph + curl * sin(ph) * (.5 - i / n) * 2; x += cos(th) * (W - .06) / n; z += sin(th) * (W - .06) / n
        b = bmesh.new(); V = [[b.verts.new((x, y, max(z, .012 if a > .5 else .0) + .0)) for y in (-Dp / 2 + .03, Dp / 2 - .03)] for x, z in v]
        for p, q in zip(V, V[1:]): b.faces.new((p[0], q[0], q[1], p[1]))
        m = D.meshes.new('pg'); b.to_mesh(m); b.free(); m.polygons.foreach_set('use_smooth', [True] * len(m.polygons)); o = put(m, (0, 0, .165), 1, m=P, par=R); page.append(o)
    def step(i):
        for o in page: D.objects.remove(o)
        page.clear(); a = keys(i, (3, 0), (5, .04), (7, .02), (15, 1)); R.location.x = -W / 2 * (1 - sm(5, 15, i)); F.rotation_euler = (0, -pi * a, 0); F.location = (0, 0, -.02 * a); left.hide_render = a < .95; e.hide_render = a > .9; hop = 0
        if i >= 13:
            for k in range(5):
                u = (i - 13) / 7 - k * .3 if i < 20 else None
                if u is not None and 0 < u < 1: sheet(sm(0, 1, u), .9)
        if i >= 20:
            w = 2 * pi * (i - 20) / 12; [sheet(q, .5) for q in (.1 + .05 * sin(w), .05 + .03 * sin(w + 1), .91 - .04 * sin(w + 2))]
        g = keys(i, (6, 0), (15, 1)); glow.data.energy = 120 * g + (18 * sin(i * 1.05) if i >= 20 else 0); hx = R.location.x + W * cos(pi * a)
        if i < 16:
            x = keys(i, (0, .72), (3, .78), (6, .7), (15, -.95)); up = sin(pi * a); st = keys(i, (1, 0), (4, 1), (13, 1), (15, 0)); shake = .012 * sin(i * 2.6) * st
            B.pose(x=x + shake, sq=.1 * keys(i, (2, 0), (4, 1), (7, 0)), lean=-.2 * st, nod=.18 * st, turn=keys(i, (0, 0), (5, -.45), (13, -.5), (16, 0)), blink=2 < i < 8, look=-.1 * st)
            hands(B, (.15, .75 + .9 * up, .25), (.15, .85 + .9 * up, .5))
        else:
            u = ((i - 20) % 12) / 12; h = abs(sin(2 * pi * u)) if i >= 20 else sin(pi * (i - 16) / 4); x = keys(i, (15, -.95), (19, 0)); w = .16 * sin(2 * pi * u)
            B.pose(x=x, z=.26 * h, sq=.07 * (1 - h) - .02, happy=1, tilt=.09 * sin(2 * pi * u), nod=-.08, L=(2.35 + w, 0), R=(2.35 - w, 0), tail=.15 * sin(4 * pi * u))
    shoot('book', step)

def cocoa():
    """두 손으로 컵을 들고 호로록 마시고 하아. 처음부터 되풀이해요"""
    scene((0, -11, 2.2), (0, 0, 1.13), 122); B = Bear((0, 0, 0), 2.0); m = mat('#f7f1e6', .35, coat=.5); E = empty(par=B.root)
    put(lathe('mug', [(0, -.09), (.075, -.09), (.088, -.08), (.092, .09), (.088, .096), (.08, .09), (.078, .055), (0, .055)], 48), m=mat('#e8574c', .3, coat=.6), par=E)
    put(lathe('band', [(.0925, -.02), (.0945, -.015), (.0945, .02), (.0935, .025)], 48), m=m, par=E); put(ball(24), (0, 0, .062), (.077, .077, .006), m=mat('#6b3a22', .3, coat=.4), par=E)
    for x, y in ((-.03, -.02), (.03, .01), (0, .04)): put(rbox(.045, .045, .035, .012), (x, y, .078), 1, (0, 0, x * 20), mat('#fffdf8', .7), E)
    def step(i):
        t = i / 30; up = keys(t, (.1, 0), (.28, 1), (.5, 1), (.64, 0)); sip = .02 * sin(t * 90) * up; ah = keys(t, (.62, 0), (.7, 1), (.9, 1), (1, 0)); br = sin(2 * pi * t)
        E.location = (0, -.335 - .06 * up, .36 + .3 * up + sip * .3); E.rotation_euler = (.62 * up, 0, 0)
        B.pose(z=.05 * ah * abs(sin(t * 40)), sq=.02 * br - .05 * ah, nod=-.1 * up + .1 * ah * 0, tilt=.12 * ah, happy=t > .64 and t < .95, blink=.2 < t < .6, look=.05 * br, tail=.08 * br)
        hands(B, (.0, 1.02 + .95 * up, .27), (.0, 1.02 + .95 * up, .27))
    shoot('cocoa', step)

def doze():
    """꾸벅꾸벅 졸면 콧방울이 커지다가 톡! 화들짝 깨서 두리번거려요. 처음부터 되풀이해요"""
    scene((0, -11, 2.2), (0, 0, 1.38), 98); B = Bear((0, 0, 0), 2.0)
    M = mat('#bfe6ff', .05, .12, alpha=.45, coat=1); bub = put(ball(48), m=M, par=B.neck); shine = put(egg(.16, .06, .2), (-.42, -.8, .42), 1, (0, .5, 0), mat('#ffffff', .2, 1.5), bub)
    drops = [put(ball(12), m=mat('#d9f1ff', .1, .5)) for _ in range(8)]
    def step(i):
        n = 21; s = i < n; u = i - n
        if s:
            k = i / n; nod = .16 + .3 * (k * 2 % 1) ** 1.6 * (1 if k < .5 else 1.15); r = keys(i, (1, .02), (6, .11), (9, .07), (15, .2), (18, .16), (20, .27)); sway = .05 * sin(2 * pi * k)
            B.pose(sq=.03 * sin(4 * pi * k), nod=nod, tilt=.12 + sway, lean=sway * .6, blink=1, L=(.28, .1), R=(.28, .1))
        else:
            r = 0; z = .55 * max(0, 4 * (u / 6) * (1 - u / 6)); up = keys(u, (0, .6), (1.5, 1), (5, 1), (8, 0)); lk = keys(u, (6, 0), (8, .5), (10, .5), (12, -.5), (13, -.5), (15, 0))
            B.pose(z=z, sq=-.05 * (u < 5) + .14 * math.exp(-1.2 * abs(u - 6.3)), nod=-.12 * up + .1 * (u > 12), tilt=.03, look=lk, L=(.35 + 1.75 * up, 0), R=(.35 + 1.75 * up, 0), blink=u in (9,) or u > 13)
            for e in B.open: e.scale = (1 + .22 * up,) * 3
        bub.hide_render = shine.hide_render = not s; bub.scale = (r,) * 3; bub.location = (.05 + r * .55, -.33 - r * .8, .19 - r * .35)
        for k, o in enumerate(drops): a = k / 8 * 2 * pi; v = u / 3; o.hide_render = not 0 <= u < 3; o.location = (.3 + (.3 + .35 * v) * cos(a), -1.2, 1.35 + (.3 + .35 * v) * sin(a)); o.scale = (.045 * (1 - v * .7),) * 3
    shoot('doze', step)

def scarf():
    """목도리를 빙글빙글 너무 많이 감아서 눈만 나왔다가, 쏙! 30장부터 끝까지는 되풀이해요"""
    scene((0, -11, 2.2), (0, 0, 1.3), 104); old = set(D.objects); B = Bear((0, 0, 0), 2.0); K = mat('#2fb0a2', .85, c2='#45c4b5', ns=30, bump=1, bs=110); K2 = mat('#eafffb', .8)
    mine = [o for o in D.objects if o not in old and any(s.material == K for s in o.material_slots)] + list(B.tail.children); cur = []
    def wrap(w, sq, spin):
        """w 바퀴 감은 목도리. sq 1 이면 목까지 내려앉아요"""
        n = max(3, int(w * 26)); P = []
        for j in range(n + 1):
            a = j / 26 * 2 * pi; l = j / 26; z = .545 + .051 * l * (1 - sq) + .02 * l * sq; f = sm(.6, 2.0, l) * (1 - sq); rx, ry = .195 + .125 * f + .012 * l * sq, .182 + .165 * f + .012 * l * sq; P.append((rx * sin(a + .6), -ry * cos(a + .6), z))
        o = tube(P, .056, K, 5); o.parent = B.root; cur.append(o)
        L = max(0, 1 - w / 3.6) * .62 + .16; x, y, z = P[-1]; a = w * 2 * pi + .6; E = [(x + cos(a) * L * k / 6 + .03 * sin(k + spin), y + sin(a) * L * k / 6, z - .16 * L * (k / 6) ** 2 - .05 * sin(k * 1.3 + spin) * (k / 6)) for k in range(7)]
        if sq < .5:
            o = tube(E, .052, K, 5); o.parent = B.root; cur.append(o)
            for k in range(5): q = E[-1]; o = tube([(q[0], q[1], q[2] - .03 + k * .015), (q[0] + cos(a) * .05, q[1] + sin(a) * .05, q[2] - .04 + k * .02)], .007, K2); o.parent = B.root; cur.append(o)
    def step(i):
        for o in cur: D.objects.remove(o)
        cur.clear(); w = keys(i, (0, .35), (18, 3.6)) if i < 18 else 3.6; dn = keys(i, (25, 0), (28, 1)); done = i >= 28
        for o in mine: o.hide_render = not done
        if not done: wrap(w, dn, i * .8)
        if i < 19:
            a = w * 2 * pi; B.pose(lean=.05 * sin(a), tilt=.06 * sin(a), turn=.14 * sin(a), sq=.02 * sin(a * 2), happy=i < 9, L=(.4, .3), R=(.4, .3)); hands(B, (.7 + .5 * sin(a), .9 + .7 * cos(a), .1), (.7 - .5 * sin(a), .9 - .7 * cos(a), .1))
        elif i < 25: B.pose(sq=.03 * keys(i, (19, 0), (24, 3)), look=(0, .25, .25, -.25, -.25, 0)[i - 19], blink=i in (21, 24), L=(.3, .1), R=(.3, .1))
        else:
            u = ((i - 30) % 10) / 10; h = abs(sin(2 * pi * u)) * .16 if i >= 30 else .5 * sin(pi * (i - 25) / 5); B.pose(z=h, sq=-.05 if i < 29 else .05 * (1 - h / .16), happy=1, tilt=.1 * sin(2 * pi * u) if i >= 30 else 0, nod=-.06, L=(.75, .1), R=(2.3 + .28 * sin(4 * pi * u), .1), tail=.3 * sin(2 * pi * u))
    shoot('scarf', step)
if __name__ == '__main__': globals()[sys.argv[1]]()
