"""다이어리 꾸미기 스티커와 키링 장식을 3D로 빚어 구워요. 배경은 투명해요.
python3 bake.py          모두 굽기 (/tmp/fb/stk)
python3 bake.py q sheep  작게 하나만 보기"""
import os, sys; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'reward-source'))
from bear import *
import bear
O = '/tmp/fb/stk'; os.makedirs(O, exist_ok=True); A = sys.argv[1:]; Q = 'q' in A; ONLY = [a for a in A if a != 'q']
X = (pi / 2, 0, 0)      # 눕혀 만든 모양을 카메라 쪽으로 세워요
clay = lambda c, k=.12: mat(c, .42, .05, .12, c2=rgb_mix(c, '#ffffff', k), ns=2, coat=.35)
DK = lambda: mat('#2b1610', .12, coat=1)
def puff(pts, d=.1, bev=.12, loc=(0, 0, 0), sc=1, m=None, par=None, smooth=True, rot=0, holes=()):
    """테두리를 따라 도톰하게 부풀린 납작한 모양. 앞면이 카메라를 봐요"""
    c = D.curves.new(nm(), 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.extrude = d; c.bevel_depth = bev; c.bevel_resolution = 6; c.offset = -bev * .85; c.resolution_u = 12
    for P in (pts, *holes):
        if smooth:
            s = c.splines.new('BEZIER'); s.bezier_points.add(len(P) - 1)
            for b, p in zip(s.bezier_points, P): b.co = (*p, 0); b.handle_left_type = b.handle_right_type = 'AUTO'
        else:
            s = c.splines.new('POLY'); s.points.add(len(P) - 1)
            for b, p in zip(s.points, P): b.co = (*p, 0, 1)
        s.use_cyclic_u = True
    c.materials.append(m); o = D.objects.new(nm(), c); S_().collection.objects.link(o); OB.append(o); o.location = loc; o.scale = (sc,) * 3; o.rotation_euler = (pi / 2, rot, 0)
    if par: o.parent = par
    return o
S_ = lambda: lib.S
def arc(cx, cz, r, a, b, n=12): return [(cx + r * cos(radians(a + (b - a) * i / n)), cz + r * sin(radians(a + (b - a) * i / n))) for i in range(n + 1)]
def B(loc, r, c, par=None, **k): return put(egg(*r), loc, 1, (0, k.get('rot', 0), 0), k.get('m') or clay(c), par)
def turn(key, P, seg=64):
    """돌려 빚은 모양. 옆선을 부드럽게 이어요"""
    L = []
    for i in range(len(P) - 1):
        a, b, c, d = P[max(0, i - 1)], P[i], P[i + 1], P[min(len(P) - 1, i + 2)]
        for k in range(8): t = k / 8; L.append(tuple(max(0, .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)) if j == 0 else .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3) for j in (0, 1)))
    return lathe(key, L + [P[-1]], seg)
def face(z, y, w=.2, s=1, par=None, blush='#ff8f86', mouth=True, x=0):
    """까만 눈, 볼, 작은 입"""
    for q in (-1, 1):
        put(egg(.05 * s, .03 * s, .065 * s), (x + q * w, y, z), 1, m=DK(), par=par); put(egg(.018 * s, .01, .02 * s), (x + q * w - .014 * s, y - .028 * s, z + .025 * s), 1, m=mat('#ffffff', .3, 1.4), par=par)
        put(egg(.07 * s, .02, .045 * s), (x + q * (w + .13 * s), y + .02, z - .1 * s), 1, m=mat(blush, .9, .15), par=par)
    if mouth:
        for q in (-1, 1): t = tube([(x, y - .01, z - .075 * s), (x + q * .025 * s, y - .01, z - .105 * s), (x + q * .058 * s, y, z - .085 * s)], .009 * s, mat('#6b2a1f', .5)); t.parent = par

def bearhead():
    F, W = '#dc9c5e', '#fff3e0'; b = Bear((0, 0, -2.42), 3.1); b.pose(happy=0)
    for o in b.root.children_recursive:
        if o != b.neck and b.neck not in chain(o): o.hide_render = True
def chain(o):
    r = []
    while o.parent: o = o.parent; r.append(o)
    return r
def bearheart():
    b = Bear((0, .1, -.98), 1.72); b.pose(happy=1, L=(-.25, 1.25), R=(-.25, 1.25), tilt=.08); put(_heart(), (0, -.78, -.22), .33, (0, 0, 0), mat('#ff5f7e', .25, .1, .3, coat=.8))
def bearhi():
    b = Bear((0, 0, -.98), 1.72); b.pose(happy=0, L=(.35, 0), R=(2.5, .25), tilt=-.12)
def bearpray():
    b = Bear((0, 0, -.98), 1.72); b.pose(happy=0, blink=1, L=(-.42, 1.35), R=(-.42, 1.35), nod=.14)
def _heart(): return bear._h()
def sheep(par=None):
    e = empty((0, 0, -.05), 1, par=par); W = mat('#fffaf0', .85, .12, .25, bump=.35, bs=16); K = clay('#f6cfae')
    for i in range(70):
        t = i / 69; ph = math.acos(1 - 2 * t); a = i * 2.39996; put(blob(i % 5, .12, 2, 3), (.62 * sin(ph) * cos(a), .42 * sin(ph) * sin(a) + .1, -.12 + .53 * cos(ph)), .2, m=W, par=e)
    B((0, -.4, .02), (.36, .22, .33), '#f7d3b5', e)
    for i in range(9): a = pi * i / 8; put(blob(i % 5, .12, 2, 3), (.31 * cos(a), -.44, .19 + .2 * sin(a)), .13, m=W, par=e)
    for q in (-1, 1): B((q * .47, -.4, .1), (.16, .07, .085), '#f7d3b5', e, rot=q * .35); B((q * .25, -.14, -.78), (.1, .1, .17), '#8d6a55', e)
    face(.02, -.61, .13, .95, e)
def bunny(par=None):
    e = empty((0, 0, -.2), 1.02, par=par); c = '#fffdfb'; W = clay(c, 0); P = clay('#ffb9c6'); put(egg(.34, .28, .33), (0, .02, -.36), 1, m=W, par=e); put(egg(.45, .37, .38), (0, 0, .14), 1, m=W, par=e)
    for q in (-1, 1):
        put(egg(.115, .08, .36), (q * .19, .04, .72), 1, (0, q * .16, 0), W, e); put(egg(.06, .03, .25), (q * .195, -.03, .72), 1, (0, q * .16, 0), P, e); put(egg(.13, .15, .09), (q * .17, -.2, -.64), 1, m=W, par=e); put(egg(.09, .09, .15), (q * .27, -.2, -.3), 1, (0, -q * .6, 0), W, e)
    face(.14, -.355, .17, 1.1, e, '#ff9fae'); put(egg(.03, .02, .022), (0, -.375, .095), 1, m=mat('#f2788b', .4), par=e)
    for q in (-1, 1): put(egg(.13, .05, .085), (q * .12, -.29, -.115), 1, (0, q * .3, 0), clay('#8fc6f2'), e)
    put(ball(16), (0, -.32, -.12), .05, m=clay('#7ab4e4'), par=e)
def chick(par=None):
    e = empty((0, 0, -.12), 1.12, par=par); c = '#ffee9a'; fur(e, (0, 0, 0), (.58, .5, .56), c, .02, 15000)
    for q in (-1, 1): fur(e, (q * .56, -.05, -.08), (.12, .22, .2), '#ffe07a', .016, 2500, q * .5); B((q * .2, -.2, -.6), (.12, .16, .045), '#f79433', e)
    put(egg(.1, .12, .055), (0, -.5, .06), 1, m=clay('#f79433'), par=e); put(egg(.075, .09, .035), (0, -.49, .015), 1, m=clay('#dd7420'), par=e); face(.14, -.475, .2, 1.1, e, mouth=False)
    for i, a in enumerate((-.5, 0, .5)): t = tube([(0, 0, .52), (a * .2, 0, .66), (a * .42, 0, .72)], .035, clay('#ffc534'), taper=.4); t.parent = e
def puppy(par=None):
    e = empty((0, 0, -.1), 1.25, par=par); c = '#fff1de'; br = '#b9774a'; fur(e, (0, 0, .02), (.52, .42, .47), c, .025, 15000)
    for q in (-1, 1): fur(e, (q * .5, -.02, .0), (.14, .13, .34), br, .025, 5000, -q * .22)
    fur(e, (.2, -.21, .13), (.17, .2, .19), br, .014, 3000); fur(e, (0, -.33, -.12), (.2, .15, .15), c, .012, 4000); put(egg(.075, .05, .052), (0, -.485, -.055), 1, m=DK(), par=e); face(.09, -.405, .2, 1.1, e, mouth=False)
    for q in (-1, 1): t = tube([(0, -.485, -.1), (q * .03, -.485, -.17), (q * .09, -.45, -.165)], .012, mat('#6b2a1f', .5)); t.parent = e
    put(egg(.05, .03, .07), (0, -.46, -.215), 1, m=clay('#ff8d94'), par=e)
def dove(par=None):
    e = empty((0.05, 0, 0), 1.05, par=par); W = clay('#fdfdff', 0); G = clay('#dfe9f7'); put(egg(.56, .3, .34), (0, 0, -.12), 1, (0, .32, 0), W, e); put(egg(.25, .23, .24), (-.48, -.03, .22), 1, m=W, par=e); put(egg(.22, .2, .3), (-.36, 0, .02), 1, (0, .5, 0), W, e)
    for i in range(4): put(egg(.34 - i * .02, .06, .1), (.55 + i * .02, .05 - i * .03, -.42 + i * .13), 1, (0, .62 - i * .24, 0), G if i % 2 else W, e)
    for i in range(6): put(egg(.13, .07, .42 - i * .035), (-.12 + i * .13, -.24, .3 - i * .055), 1, (.2, .25 + i * .22, 0), G if i % 2 else W, e)
    put(cone(0, 20), (-.74, -.05, .2), (.055, .055, .14), (0, -pi / 2 - .1, 0), clay('#ffb155'), e); put(egg(.034, .02, .042), (-.56, -.245, .27), 1, m=DK(), par=e); put(egg(.045, .02, .03), (-.5, -.255, .18), 1, m=mat('#ff9f9f', .9, .1), par=e)
    t = tube([(-.83, -.08, .19), (-.92, -.1, .06), (-.9, -.1, -.1)], .017, mat('#5a9a48', .6)); t.parent = e
    for i, (x, z, r) in enumerate(((-.98, .09, 1.1), (-.83, .02, -.9), (-.99, -.05, 1.3), (-.8, -.13, -.8), (-.92, -.18, .2))): put(egg(.045, .02, .095), (x, -.12, z), 1, (0, r, 0), clay('#77bb5c'), e)
def ladybug(par=None):
    e = empty((0, 0, 0), 1.2, (0, .3, 0), par=par); put(egg(.52, .3, .55), (0, 0, -.1), 1, m=clay('#f0453f', .06), par=e); put(egg(.34, .25, .25), (0, -.02, .46), 1, m=clay('#3b2a2a', .05), par=e); put(box(.4), (0, -.295, -.12), (.022, .03, .9), m=DK(), par=e)
    for x, z, r in ((.26, .12, .1), (-.26, .12, .1), (.3, -.22, .085), (-.3, -.22, .085), (.14, -.42, .07), (-.14, -.42, .07)): put(egg(r, .03, r), (x, -.29 * (1 - x * x / .32 - (z + .1) ** 2 / .36) ** .5 if (x * x / .32 + (z + .1) ** 2 / .36) < .95 else -.1, z), 1, (0, 0, x * .9), DK(), e)
    for q in (-1, 1):
        put(egg(.07, .04, .08), (q * .13, -.24, .5), 1, m=mat('#ffffff', .3, .3), par=e); put(egg(.035, .02, .045), (q * .125, -.275, .495), 1, m=DK(), par=e); t = tube([(q * .1, 0, .66), (q * .17, 0, .8), (q * .27, 0, .85)], .02, DK()); t.parent = e; put(ball(16), (q * .28, 0, .855), .045, m=DK(), par=e)
def star5(R=.92, r=.5, n=5): return [((R if i % 2 == 0 else r) * sin(pi * i / n), (R if i % 2 == 0 else r) * cos(pi * i / n)) for i in range(2 * n)]
def star(par=None):
    puff(star5(.96, .53), .1, .2, (0, 0, -.06), 1, clay('#ffd04a'), par); face(-.02, -.31, .17, 1.15, par)
def stars_():
    for x, z, s, c, r in ((-.3, .26, .55, '#ffd04a', -.2), (.45, .0, .4, '#ff9fb4', .25), (-.18, -.52, .34, '#8fc6f2', .1)): puff(star5(.96, .53), .1, .2, (x, 0, z), s, clay(c), None, rot=r)
def heart1(par=None): put(_heart(), (0, 0, -.05), .85, (0, 0, 0), mat('#ff6f8c', .22, .08, .3, coat=.9), par)
def hearts():
    for x, z, s, c, r in ((-.32, .18, .5, '#ff6f8c', -.22), (.42, .32, .3, '#ffb0c2', .3), (.3, -.42, .4, '#ff9468', .14)): put(_heart(), (x, 0, z), s, (0, r, 0), mat(c, .22, .08, .3, coat=.9))
def sun(par=None):
    for i in range(12): a = 2 * pi * i / 12; put(egg(.095, .09, .17), (.74 * sin(a), .06, .74 * cos(a)), 1, (0, a, 0), clay('#ffa93b'), par)
    B((0, 0, 0), (.56, .3, .56), '#ffd14d', par); face(.03, -.29, .19, 1.2, par, '#ff8a5c')
def cloudy(par=None):
    W = clay('#eaf5ff', .6)
    for x, z, r in ((-.55, -.16, .33), (-.2, .12, .44), (.27, .06, .4), (.6, -.18, .3), (0, -.2, .42), (.3, -.24, .34), (-.3, -.26, .34)): put(ball(32), (x, 0, z), (r, r * .75, r), m=W, par=par)
    face(-.12, -.33, .18, 1.1, par, '#ffa9b5')
def rainbow():
    for i, c in enumerate(('#ff7f86', '#ffb35a', '#ffe06a', '#8fd37c', '#7cbcf0', '#b79af0')): r = .9 - i * .105; tube([(r * cos(pi * k / 16), 0, r * sin(pi * k / 16) - .45) for k in range(17)], .062, clay(c))
    for q in (-1, 1):
        for x, z, r in ((-.14, -.45, .17), (.08, -.4, .2), (.2, -.48, .14)): put(ball(28), (q * .62 + x, -.08, z), (r, r * .8, r), m=clay('#ffffff', 0))
def moon():
    P = arc(0, 0, .85, 70, 290, 16) + arc(.42, 0, .73, 245, 115, 12)[1:-1]; puff(P, .1, .16, (.1, 0, 0), 1, clay('#ffe08a')); face(.02, -.27, .12, .95, x=-.38); puff(star5(.96, .53), .1, .2, (.46, 0, .2), .24, clay('#ffc04a')); puff(star5(.96, .53), .1, .2, (.32, 0, -.3), .15, clay('#ffd98c'))
def clover():
    tube([(0, .1, 0), (.06, .08, -.5), (.24, .06, -.88)], .05, clay('#5aa84a'))
    for i in range(4):
        a = pi / 4 + i * pi / 2; put(_heart(), (.44 * sin(a), 0, .1 + .44 * cos(a)), (.36, .26, .4), (0, a, 0), clay('#6cc058'))
def tulips():
    for x, h, c, b in ((-.3, .22, '#ffb0c2', -.12), (.06, .5, '#ff7d95', .02), (.4, .16, '#ffd27a', .16)):
        tube([(x * .25, .05, -.95), (x * .8, .03, -.3), (x, 0, h)], .035, clay('#5aa84a')); e = empty((x, 0, h - .02), .22, (.08, b, 0))
        for k in range(2):
            for i in range(3): put(petal(1.75, 1.35, -.18, .32, .62, 14), (0, 0, 0), 1 - k * .06, (1.28 + k * .1, 0, 2 * pi * (i + k * .5) / 3), mat(c, .45, .08, .3, c2=rgb_mix(c, '#ffffff', .28), ns=5), e)
    for q in (-1, 1): put(petal(1, .3, .6, .2, .5, 14), (0, -.05, -.95), .85, (1.15, q * .55, 0), clay('#6cb85a'))
def _flower(c, eye, n, w, r=.9, dbl=False):
    e = empty((0, 0, 0), r, X)
    for k in range(2 if dbl else 1):
        for i in range(n): put(petal(1, w, .16 + k * .3, .1, .5, 14), (0, 0, .03 + k * .07), .98 - k * .24, (0, 0, 2 * pi * (i + k * .5) / n), mat(c, .5, .08, .25, c2=rgb_mix(c, '#ffffff', .3), ns=3), e)
    put(blob(1, .05, 6), (0, 0, .1), (.32, .32, .2), m=mat(eye, .8, bump=.8, bs=60), par=e)
def daisy1(): _flower('#ffffff', '#ffc43d', 13, .42); face(0, -.31, .09, .6, mouth=False)
def sunfl(): _flower('#ffc02e', '#7a4a26', 16, .36, .95, True)
def cherry():
    for i in range(5): a = 2 * pi * i / 5; put(_heart(), (.44 * sin(a), .02 * i, .44 * cos(a)), (.42, .24, .42), (0, a, 0), clay('#ffc6d6', .5))
    for i in range(10): a = 2 * pi * (i + .5) / 10; tube([(0, -.2, 0), (.27 * sin(a), -.26, .27 * cos(a))], .014, clay('#ff8fa8')); put(ball(12), (.28 * sin(a), -.27, .28 * cos(a)), .035, m=clay('#ffd04a'))
    put(egg(.13, .1, .13), (0, -.2, 0), 1, m=clay('#ff9db2'))
def treec():
    C = ('#7cc168', '#93d17c', '#68b058'); put(cone(.72, 24), (0, .05, -.72), (.16, .16, .5), m=clay('#a9734a'))
    for i, (x, z, r) in enumerate(((0, .3, .5), (-.38, .05, .36), (.38, .05, .36), (0, -.12, .42), (-.24, .45, .33), (.26, .48, .32))): put(blob(i, .06, 2, 4), (x, 0, z), (r, r * .8, r), m=clay(C[i % 3]))
    for x, z in ((-.35, .2), (.18, .5), (.38, -.05), (-.05, -.02)): put(_heart(), (x, -.4, z), .085, m=clay('#ff6f7f'))
def mushroom():
    B((0, 0, -.42), (.33, .3, .45), '#fff1dc'); e = empty((0, 0, -.12))
    o = put(turn('cap', [(0, .72), (.28, .68), (.55, .52), (.76, .24), (.84, 0), (.78, -.1), (.5, -.06), (0, -.04)], 56), (0, 0, -.08), 1, m=clay('#f2605a', .06))
    for x, z, r in ((0, .42, .16), (-.45, .2, .12), (.46, .22, .13), (.2, .08, .08), (-.17, .1, .07)): put(egg(r, .05, r * .85), (x, -(.84 ** 2 - x * x - (z * .75) ** 2) ** .5 * .93 - .02, z), 1, (-.45 * (z > .3), 0, x * 1.1), mat('#fff8ea', .5))
    face(-.42, -.29, .13, .9)
def church(par=None):
    e = empty((0, 0, 0), 1, (.0, 0, 0), par); W = clay('#fff3dd', .3); R = clay('#e8705c'); T = clay('#b9805a')
    put(rbox(1.15, .5, .72, .05), (.0, .1, -.5), 1, m=W, par=e); o = puff([(-.7, 0), (.7, 0), (0, .52)], .3, .05, (0, .1, -.17), 1, R, e, False); put(rbox(.44, .36, 1.12, .045), (0, -.16, -.28), 1, m=W, par=e)
    puff([(-.33, 0), (.33, 0), (0, .5)], .17, .05, (0, -.16, .27), 1, R, e, False); G = mat('#ffc94a', .25, .1, metal=.7); put(rbox(.055, .05, .3, .015), (0, -.16, .9), 1, m=G, par=e); put(rbox(.2, .05, .055, .015), (0, -.16, .94), 1, m=G, par=e)
    puff([(-.12, -.0), (.12, 0)] + arc(0, .24, .12, 0, 180, 8), .02, .015, (0, -.35, -.84), 1, T, e, False); L = mat('#8fd0f0', .15, .15, coat=1)
    puff([(-.08, 0), (.08, 0)] + arc(0, .14, .08, 0, 180, 8), .015, .012, (0, -.35, -.2), 1, L, e, False)
    for q in (-1, 1): puff([(-.075, 0), (.075, 0)] + arc(0, .16, .075, 0, 180, 8), .015, .012, (q * .4, -.17, -.65), 1, L, e, False); put(blob(2, .1, 2), (q * .56, -.22, -.82), (.2, .16, .15), m=clay('#7cc168'), par=e); put(blob(3, .1, 2), (q * .38, -.3, -.86), (.12, .1, .1), m=clay('#93d17c'), par=e)
def cross(par=None):
    a, b = .17, .52; puff([(-a, -.88), (a, -.88), (a, .06), (b, .06), (b, .4), (a, .4), (a, .86), (-a, .86), (-a, .4), (-b, .4), (-b, .06), (-a, .06)], .06, .09, (0, 0, 0), 1, clay('#c98d5e', .18), par, False)
    for i, (x, z, c) in enumerate(((-.2, .08, '#ff9fb4'), (.02, -.06, '#ffd36b'), (.2, .13, '#ffffff'), (-.05, .3, '#ffc3d3'))):
        e = empty((x, -.2, z), .15, X, par)
        for k in range(6): put(petal(1, .8, .2, .1), (0, 0, 0), 1, (0, 0, 2 * pi * k / 6), clay(c), e)
        put(ball(12), (0, 0, .1), .28, m=clay('#ffc43d' if c != '#ffd36b' else '#f08a4a'), par=e)
    for x, z, r in ((-.38, .16, -1.2), (.38, .05, 1.3), (-.12, -.2, -2.6), (.2, -.14, 2.4), (.08, .42, .4)): put(egg(.055, .03, .13), (x, -.18, z), 1, (0, r, 0), clay('#77bb5c'), par)
def bible():
    e = empty((0, 0, 0), 1, (.0, 0, 0)); e.rotation_euler = (0, .1, -.38); put(rbox(1.2, .1, 1.56, .045), (0, -.17, 0), 1, m=clay('#8f3440', .08), par=e); put(rbox(1.2, .1, 1.56, .045), (0, .17, 0), 1, m=clay('#8f3440', .08), par=e); put(rbox(.12, .4, 1.56, .05), (-.56, 0, 0), 1, m=clay('#7c2a36', .08), par=e); put(rbox(1.1, .26, 1.46, .02), (-.01, 0, 0), 1, m=mat('#fff3d6', .8, bump=.6, bs=8), par=e)
    G = mat('#ffc94a', .25, .1, metal=.75); put(rbox(.09, .05, .62, .02), (.04, -.225, .1), 1, m=G, par=e); put(rbox(.36, .05, .09, .02), (.04, -.225, .2), 1, m=G, par=e); puff([(-.06, 0), (.06, 0), (.06, -.42), (0, -.34), (-.06, -.42)], .01, .01, (.34, -.02, -.72), 1, clay('#ffb84a'), e, False)
def candle():
    put(lathe('cn', [(0, -.62), (.3, -.62), (.32, -.58), (.32, .22), (.27, .3), (.12, .27), (0, .26)], 48), (0, 0, 0), 1, m=clay('#fff0dc', .4)); put(lathe('pl', [(0, -.74), (.5, -.74), (.64, -.6), (.6, -.56), (.42, -.66), (0, -.66)], 56), (0, 0, 0), 1, m=clay('#e9a94f')); tube([(0, 0, .25), (.01, 0, .4)], .02, DK())
    put(turn('fl', [(0, 0), (.1, .06), (.15, .17), (.11, .32), (.04, .46), (0, .54)], 32), (0, 0, .36), 1, m=mat('#ff9d2e', .5, 1.1)); put(turn('fl2', [(0, 0), (.06, .04), (.085, .12), (.05, .24), (0, .3)], 24), (0, -.1, .38), 1, m=mat('#fff0a0', .5, 1.6)); face(-.16, -.31, .11, .85)
def cocoa():
    M = clay('#7fb4c9', .1); put(turn('mug', [(0, -.62), (.42, -.62), (.52, -.52), (.55, .3), (.52, .36), (.47, .32), (.46, .18), (0, .18)], 56), (-.1, 0, -.08), 1, m=M); tube([(.42, 0, .08), (.72, 0, .1), (.74, 0, -.36), (.4, 0, -.42)], .07, M); put(egg(.46, .46, .05), (-.1, 0, .14), 1, m=clay('#6b3f2a'))
    for x, y, z, r in ((-.3, -.12, .3, .2), (.08, -.1, .33, .22), (-.1, .1, .4, .2)): put(rbox(.32, .3, .27, .09), (x, y, z), 1, (0, r * 1.2 * (1 if x > -.1 else -1), x), clay('#fffaf2', 0))
    face(-.2, -.545, .16, 1.0, x=-.1); put(_heart(), (.32, -.2, .74), .12, (0, .2, 0), clay('#ff8fa3')); put(_heart(), (.05, -.2, .82), .075, (0, -.2, 0), clay('#ffb7c4'))
def cupcake():
    o = put(lathe('cup', [(0, -.78), (.38, -.78), (.42, -.74), (.56, -.12), (0, -.12)], 48), (0, 0, 0), 1, m=clay('#f4a46a'))
    for i in range(20): a = 2 * pi * i / 20; tube([(.4 * cos(a), .4 * sin(a), -.76), (.57 * cos(a), .57 * sin(a), -.13)], .035, clay('#ffb884' if i % 2 else '#fff0d8'))
    for z, r, h in ((-.02, .6, .19), (.2, .47, .18), (.4, .32, .16), (.56, .17, .13)): put(egg(r, r, h), (0, 0, z), 1, m=clay('#ffc3d2', .4))
    put(ball(24), (0, 0, .74), .13, m=clay('#ee4d56')); tube([(0, 0, .85), (.05, 0, .97)], .014, clay('#5a8a48'))
    for i in range(16): a = pi + .2 + i * 1.9 % 2.8; z = -.02 + (i % 4) * .17; r = (.6, .5, .36, .22)[i % 4]; put(egg(.05, .02, .02), (r * cos(a), r * sin(a), z + .06), 1, (0, i, a), clay(('#7cbcf0', '#ffe06a', '#8fd37c', '#ffffff')[i % 4]))
def berry(par=None, stem=True):
    put(turn('br', [(0, -.8), (.16, -.76), (.36, -.52), (.55, -.12), (.6, .16), (.5, .38), (.26, .46), (0, .46)], 56), (0, 0, 0), 1, m=mat('#f2424e', .25, .06, .15, coat=.8), par=par)
    for r in range(6):
        for i in range(12): a = 2 * pi * (i + r % 2 * .5) / 12; z = -.56 + r * .165; w = (.35, .48, .565, .605, .59, .5)[r]; put(egg(.021, .02, .038), (w * cos(a) * .985, w * sin(a) * .985, z), 1, m=mat('#ffe59a', .4), par=par)
    for i in range(7): a = 2 * pi * i / 7; put(petal(1, .5, -.75, .1), (0, 0, .47), .56, (.05, 0, a), clay('#66b255'), par)
    if stem: tube([(0, 0, .46), (.02, 0, .62), (.08, 0, .76)], .045, clay('#66b255'))
    face(-.02, -.615, .16, 1.05, par, '#ff9d92')
def gift(): g = Gift((0, 0, -.78), 1.12, '#7fb8d8', '#fff3d6', .42)
def balloon():
    for x, z, c, k in ((-.36, .36, '#ff8fa3', -.12), (.36, .42, '#7cbcf0', .12), (0, .14, '#ffd04a', 0)): put(turn('bl', [(0, -.44), (.05, -.41), (.2, -.25), (.33, .0), (.35, .16), (.27, .33), (.13, .42), (0, .44)], 48), (x, .1 if x else -.15, z), 1, (0, k, 0), mat(c, .16, .08, .25, coat=1)); tube([(x - k * .5, .1 if x else -.15, z - .42), (x * .4, 0, -.45), (0, 0, -.75)], .011, mat('#8a6a55', .7)); put(cone(0, 20), (x - k * .4, .1 if x else -.15, z - .45), (.05, .05, .07), m=clay(c))
    tube([(0, 0, -.72), (.03, 0, -.85), (-.03, 0, -.95)], .012, mat('#8a6a55', .7)); put(_heart(), (0, -.05, -.74), .085, m=clay('#ff6f7f'))
def letter():
    e = empty((0, 0, 0), 1, (0, -.08, 0)); put(rbox(1.72, .14, 1.16, .05), (0, 0, 0), 1, m=clay('#fff2d8', .3), par=e); puff([(-.83, .55), (.83, .55), (.05, -.12), (-.05, -.12)], .02, .03, (0, -.09, 0), 1, clay('#ffe3b8', .2), e, False); put(_heart(), (0, -.16, -.08), .19, m=mat('#ff5f7e', .25, .1, .3, coat=.8), par=e)
def note():
    c = clay('#9a83e0', .2)
    for x, z in ((-.42, -.52), (.4, -.36)): put(egg(.27, .16, .2), (x, 0, z), 1, (0, -.4, 0), c); tube([(x + .21, 0, z + .02), (x + .21, 0, z + 1.12)], .06, c)
    puff([(-.27, .5), (.67, .66), (.67, .9), (-.27, .74)], .05, .04, (0, 0, 0), 1, c, None, False); put(_heart(), (.0, -.1, .02), .13, m=clay('#ff9fb4'))
def pencil():
    e = empty((0, 0, 0), 1, (0, .72, 0)); 
    for (z0, z1, r0, r1, c) in ((-.62, .5, .17, .17, '#ffc94a'), (.5, .62, .18, .18, '#c9ced6'), (-.88, -.62, .05, .17, '#ffe2bd')): put(lathe(('p', z0), [(0, z0), (r0, z0), (r1, z1), (0, z1)], 6 if c == '#ffc94a' else 32), (0, 0, 0), 1, m=clay(c), par=e)
    put(egg(.17, .17, .15), (0, 0, .68), 1, m=clay('#ff8fa3'), par=e); put(cone(0, 20), (0, 0, -.93), (.055, .055, .14), (pi, 0, 0), DK(), e); face(-.02, -.17, .075, .6, e)
def crown(): 
    G = mat('#ffc53a', .22, .08, metal=.65); puff([(-.75, -.45), (.75, -.45), (.86, .42), (.4, .02), (0, .62), (-.4, .02), (-.86, .42)], .08, .09, (0, 0, -.05), 1, G, None, False)
    for x, z, c in ((-.86, .44, '#ff8fa3'), (0, .64, '#7cbcf0'), (.86, .44, '#8fd37c')): put(ball(24), (x, 0, z), .12, m=mat(c, .12, .1, coat=1))
    for x, c in ((-.42, '#7cbcf0'), (.42, '#8fd37c')): put(egg(.09, .06, .11), (x, -.2, -.25), 1, m=mat(c, .1, .1, coat=1))
    put(_heart(), (0, -.2, -.2), .16, m=mat('#ff4d6e', .15, .1, coat=1))
def talent():
    p = empty((0, 0, 0), 1, (pi / 2, 0, 0)); c = coin(r=.9, par=p); p.rotation_euler = (pi / 2 + .12, .35, 0)
    for o, k in zip(c.children, ('#ffd452', '#fff0a6', '#ffe27a')): o.material_slots[0].material = mat(k, .19, .05, metal=1)
def pot():
    put(lathe('pt', [(0, -.85), (.34, -.85), (.38, -.8), (.5, -.2), (.56, -.2), (.56, -.04), (.46, -.04), (.45, -.12), (0, -.12)], 48), (0, 0, 0), 1, m=clay('#e58f66')); face(-.48, -.44, .14, .95); tube([(0, 0, -.12), (.02, 0, .2)], .04, clay('#6cb85a'))
    for a, l, c in ((-.95, .62, '#7cc566'), (.95, .62, '#7cc566'), (0, .7, '#93d17c')): h = empty((0, 0, .0), 1, (0, a, 0)); put(egg(.17, .06, l * .5), (0, -.02, l * .62), 1, (.15, 0, 0), clay(c, .25), h)
def loafs():   # 오병이어: 빵 다섯, 물고기 둘을 담은 바구니
    W = mat('#c98d52', .8, c2='#e0ab6e', ns=12, bump=.8, bs=26)
    for k in range(5): z = -.62 + k * .11; r = .6 + k * .035; tube([(r * cos(2 * pi * i / 40), .55 * r * sin(2 * pi * i / 40), z + .02 * sin(i * pi / 2 + k * pi)) for i in range(40)], .065, W, cyclic=True)
    put(egg(.62, .34, .1), (0, 0, -.25), 1, m=clay('#fff0dc'))
    for x, y, z, r in ((-.45, 0, .02, .3), (-.12, .1, .14, .1), (.0, -.14, -.02, -.1)): put(egg(.27, .2, .18), (x, y, z), 1, (0, r, 0), clay('#e6a35a', .2)); [tube([(x + d - .03, y - .19, z + .04), (x + d + .03, y - .17, z + .13)], .014, clay('#fbe0b4')) for d in (-.09, 0, .09)]
    for x, z, r in ((.42, .16, -.75), (.6, .0, -.45)):
        e = empty((x, -.1, z), 1, (0, r, 0)); put(egg(.32, .09, .14), (0, 0, 0), 1, m=clay('#7fb8d8', .2), par=e); puff([(.24, 0), (.48, .16), (.42, 0), (.48, -.16)], .02, .03, (0, 0, 0), 1, clay('#5e9cc2'), e, False); put(ball(12), (-.2, -.085, .03), .026, m=DK(), par=e)
STICK = dict(bearhead=bearhead, bearheart=bearheart, bearhi=bearhi, bearpray=bearpray, sheep=sheep, bunny=bunny, chick=chick, puppy=puppy, dove=dove, ladybug=ladybug, star=star, stars=stars_, heart=heart1, hearts=hearts, sun=sun, cloud=cloudy, rainbow=rainbow, moon=moon, clover=clover, tulip=tulips, daisy=daisy1, sunflower=sunfl, cherry=cherry, tree=treec, mushroom=mushroom, pot=pot,
    church=church, cross=cross, bible=bible, candle=candle, loaves=loafs, crown=crown, talent=talent, cocoa=cocoa, cupcake=cupcake, berry=berry, gift=gift, balloon=balloon, letter=letter, note=note, pencil=pencil)
# 키링: 장식 꼭대기(높이)에 금색 고리를 달아요
def kbear(): b = Bear((0, 0, -.98), 1.62); b.pose(happy=1, L=(.55, .1), R=(.55, .1))
def kchurch(): e = empty((0, 0, -.1), .88); church(e)
RING = dict(bear=(kbear, .82), sheep=(sheep, .6), bunny=(bunny, .32), star=(star, .84), heart=(heart1, .47), church=(kchurch, .84), cross=(cross, .84), berry=(lambda: berry(stem=False), .53), chick=(chick, .52), dove=(dove, .36))
def eye(z):
    G = mat('#f3c565', .2, .04, metal=1); put(lathe('capk', [(0, .06), (.05, .055), (.09, .02), (.1, -.05), (0, -.05)], 32), (0, 0, z + .02), 1, m=G); o = tube([(.085 * cos(2 * pi * i / 20), 0, z + .14 + .085 * sin(2 * pi * i / 20)) for i in range(20)], .024, G, cyclic=True)
def hardware():
    """큰 고리와 사슬. 위쪽 큰 고리는 수첩 줄에 걸려요"""
    G = mat('#f3c565', .18, .04, metal=1); R = lambda r, z, w, rot=0, sq=1: [tube([(r * sq * cos(2 * pi * i / 32) * cos(rot), r * sq * cos(2 * pi * i / 32) * sin(rot), z + r * sin(2 * pi * i / 32)) for i in range(32)], w, G, 8, cyclic=True)]
    R(.33, .62, .042); R(.29, .625, .03)
    for i in range(7): R(.1, .22 - i * .145, .026, .35 if i % 2 else 1.25, .72)
def setup():
    c = begin((0, -10, .55), (0, 0, 0), 50); c.data.type = 'ORTHO'; c.data.ortho_scale = 2.24; bear._c.clear()
    sky([(0, '#fff6ea'), (1, '#e8f0ff')], '#fff3e2', .82); light('SUN', (-4, -5, 7), 2.0, '#fff2dc', .3)
    for p, e, z in (((-5, -6, 4), 380, 4), ((5, -6, 1), 170, 4), ((0, 4, 6), 260, 3)): light('AREA', p, e, '#fffaf0', z)
    s = lib.S; r = s.render; r.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = 24 if Q else 72; s.cycles.use_denoising = True; s.cycles.max_bounces = 6; s.cycles.sample_clamp_indirect = 3; r.film_transparent = True; r.hair_type = 'STRIP'; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; s.view_settings.view_transform = 'Khronos PBR Neutral'; r.resolution_x = r.resolution_y = 160 if Q else 440
def shot(n):
    if not Q and os.path.exists(f'{O}/{n}.png'): return
    t = time.time(); lib.S.render.filepath = f'{O}/{n}.png'; bpy.ops.render.render(write_still=True); print(n, round(time.time() - t, 1), flush=True)
for n, f in [*STICK.items(), *(('k-' + k, v) for k, v in RING.items()), ('k-ring', hardware)]:
    if ONLY and n not in ONLY: continue
    if not Q and os.path.exists(f'{O}/{n}.png'): continue
    try:
        setup()
        if isinstance(f, tuple): e = f[0](); eye(f[1])
        else: f()
        shot(n)
    except Exception as x: print('!!', n, repr(x), flush=True)
