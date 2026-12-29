"""나무, 꽃, 집처럼 여러 테마에서 함께 쓰는 것"""
from lib import *
def pine(x, y, z, s=1, c=('#1f6b52', '#3f9468'), snow=None, n=5):
    e = empty((x, y, z), s, (U(-.04, .04), U(-.04, .04), U(0, 6))); put(cone(.7, 16), (0, 0, .15), (.09, .09, .4), m=mat('#7a4e33', .9), par=e)
    def sk(k):
        def g(b):
            N = 48; T = b.verts.new((0, 0, 1)); A = []
            for r, zz, w in ((.38, .62, .1), (.74, .28, .2), (1, .02, .3), (.86, -.06, .3), (0.3, .06, 0)): A.append([b.verts.new((r * (1 + w * .5 * sin(9 * a + k)) * cos(a), r * (1 + w * .5 * sin(9 * a + k)) * sin(a), zz - w * .22 * sin(9 * a + k))) for a in [2 * pi * i / N for i in range(N)]])
            for i in range(N): b.faces.new((T, A[0][i], A[0][(i + 1) % N]))
            for p, q in zip(A, A[1:]):
                for i in range(N): b.faces.new((p[i], q[i], q[(i + 1) % N], p[(i + 1) % N]))
        return mesh(('skirt', k), g)
    for i in range(n):
        t = i / (n - 1); r = .62 * (1 - t) + .15; zz = .3 + t * 1.45; put(sk(i % 3), (0, 0, zz), (r, r, .62 * (1 - .3 * t)), (0, 0, i * 1.3), mat(rgb_mix(*c, t), .75, c2=rgb_mix(*c, min(1, t + .25)), ns=9, bump=.4, bs=60), e)
        if snow: put(sk(i % 3), (0, 0, zz + .055), (r * .9, r * .9, .56 * (1 - .3 * t)), (0, 0, i * 1.3), mat(snow, .7, sss=.3, bump=.2), e)
    return e
def tree(x, y, z, s=1, cs=('#6fae4f', '#8cc665', '#5c9a4a'), trunk='#80563a', n=16):
    tube([(x, y, z - .1), (x + .04 * s, y, z + .5 * s), (x - .02 * s, y, z + 1.1 * s)], .09 * s, mat(trunk, .9, bump=.5), taper=.6)
    for i in range(n):
        a, b = U(0, 2 * pi), U(-.5, 1); r = .55 * s; q = U(.26, .42) * s; put(blob(i % 6, .28, 2.6), (x + cos(a) * r * (1 - b * .35), y + sin(a) * r * .8, z + (1.35 + b * .5) * s), (q, q, q * .85), (U(0, 6), 0, U(0, 6)), mat(cs[i % len(cs)], .75, c2=cs[(i + 1) % len(cs)], ns=7, bump=.6, bs=30))
def blade(x, y, z, h, c, lean=.3):
    def g(b):
        R = [[b.verts.new((u * .035 * (1 - t) ** .7, lean * t * t, t)) for u in (-1, 0, 1)] for t in (0, .3, .6, .85, 1)]
        for p, q in zip(R, R[1:]):
            for k in (0, 1): b.faces.new((p[k], p[k + 1], q[k + 1], q[k]))
    return put(mesh(('blade', round(lean, 1)), g), (x, y, z), h, (U(-.15, .15), U(-.15, .15), U(0, 6.3)), mat(c, .6, sss=.1))
G1, G2 = '#4f9a45', '#3b8242'
def stem(x, y, z, h, c=G2, r=.012, bend=None):
    b = bend if bend is not None else U(-.08, .08); tube([(x, y, z), (x + b * .3 * h, y, z + h * .5), (x + b * h, y, z + h)], r * max(1, h), mat(c, .6)); 
    for sgn in (-1, 1): put(petal(1, .3, .7, .1), (x + b * .15 * h, y, z + h * U(.2, .4)), h * .42, (.55, 0, sgn * U(.9, 1.7)), mat(c, .6, c2='#5fae52', ns=8))
    return x + b * h, y, z + h
def head(x, y, z, s, tilt=.55): return empty((x, y, z), s, (tilt + U(-.2, .2), U(-.25, .25), 0))   # 카메라 쪽으로 고개를 들어요
def daisy(x, y, z, h, s=.2, c='#ffffff', eye='#f6bd2f', n=13, l=1, w=.36, dbl=False):
    e = head(*stem(x, y, z, h), s)
    for k in range(2 if dbl else 1):
        for i in range(n): put(petal(l, w, .18 + k * .5, .12), (0, 0, .02 + k * .06), .95 - k * .3, (U(-.06, .1), 0, 2 * pi * (i + k * .5) / n), mat(c, .55, sss=.25), e)
    put(blob(1, .06, 6), (0, 0, .07), (.3, .3, .16), m=mat(eye, .8, bump=1, bs=90), par=e)
def sunflower(x, y, z, h, s=.3): daisy(x, y, z, h, s, '#ffbf2b', '#5b3a1e', 17, 1.05, .3, True)
def cosmos(x, y, z, h, s=.2, c='#f07fa6'): daisy(x, y, z, h, s, c, '#ffd75c', 8, 1, .74)
def poppy(x, y, z, h, s=.2, c='#f2703f'): daisy(x, y, z, h, s, c, '#ffe08a', 6, .95, .95, True)
def tulip(x, y, z, h, s=.17, c='#f0708c'):
    p = stem(x, y, z, h, bend=U(-.05, .05)); e = empty(p, s, (U(-.1, .15), U(-.12, .12), U(0, 1)))
    for k in range(2):
        for i in range(3): put(petal(1.75, 1.35, -.18, .32, .62), (0, 0, 0), 1 - k * .06, (1.28 + k * .1, 0, 2 * pi * (i + k * .5) / 3), mat(c, .45, sss=.3, c2=rgb_mix(c, '#ffffff', .28), ns=5), e)
def lavender(x, y, z, h, c='#8a6ad0'):
    p = stem(x, y, z, h, r=.01)
    for i in range(22): t = i / 21; a = i * 2.4; r = .06 * (1 - t * .75) * h; put(blob(i % 4, .25, 2, 2), (p[0] + cos(a) * r, p[1] + sin(a) * r, p[2] - .12 * h + t * .5 * h), .05 * h * (1.15 - t * .55), (0, 0, a), mat(rgb_mix(c, '#c9b2f5', (i % 3) * .3), .7, sss=.2))
def bell(x, y, z, h, c='#5a8fe6'):
    p = stem(x, y, z, h, bend=.1)
    for i in range(5): put(petal(1, .9, .5, .2), p, .1, (.5, 0, 2 * pi * i / 5), mat(c, .5, sss=.2))
    put(ball(12), (p[0], p[1] - .02, p[2] + .02), .03, m=mat('#ffe27a', .6))
def house(x, y, z, s=1, rz=0, wall='#fff1d6', roof=('#d9603f', '#c24d33'), door='#8a5a38', lit=0, snow=None, wood='#8a5a38'):
    e = empty((x, y, z), s, (0, 0, rz)); P = lambda me, l, sc, r=(0, 0, 0), m=None: put(me, l, sc, r, m, e); W = mat(wall, .85, bump=.35, bs=25); T = mat(wood, .8, bump=.5, bs=30)
    P(box(.02), (0, 0, .45), (1.7, 1.15, .95), m=W)
    def gab(b):
        v = [b.verts.new(p) for p in ((-.85, -.575, 0), (-.85, .575, 0), (-.85, 0, .62), (.85, -.575, 0), (.85, .575, 0), (.85, 0, .62))]
        for f in ((0, 1, 2), (3, 5, 4), (0, 2, 5, 3), (1, 4, 5, 2), (0, 3, 4, 1)): b.faces.new([v[i] for i in f])
    P(mesh('gab', gab, False), (0, 0, .9), 1, m=W); A = math.atan2(.62, .575)
    for sg in (-1, 1):
        for r in range(7):
            t = (r + .4) / 7.2; yy = sg * .74 * (1 - t); zz = .86 + .8 * t - .03
            for i in range(14): P(box(.12), (-.98 + i * .151 + (r % 2) * .05, yy, zz + .05), (.15, .19, .045), (-sg * A, 0, 0), mat(roof[(i * 7 + r * 3) % 2], .7, bump=.3))
            if snow and r > 0: P(blob(r, .12, 3), (0, yy, zz + .1), (1.05, .13, .075), (-sg * A, 0, 0), mat(snow, .7, sss=.3))
    P(ball(16), (0, 0, 1.62), (1.03, .05, .05), m=mat(snow or roof[1], .7))
    gl = mat('#ffd27a', .4, lit) if lit else mat('#9cc7de', .15, coat=1)
    def win(px, pz, w=.3, h=.34):
        P(box(.03), (px, -.585, pz), (w + .1, .05, h + .1), m=T); P(box(.02), (px, -.605, pz), (w, .04, h), m=gl)
        for a in ((.025, h), (w, .025)): P(box(0), (px, -.63, pz), (a[0], .02, a[1]), m=T)
        P(box(.04), (px, -.66, pz - h / 2 - .08), (w + .12, .13, .08), m=T)
        for i in range(6): P(blob(i % 3, .2, 2, 2), (px - w / 2 + i * w / 5, -.67, pz - h / 2 + .0), .048, m=mat(snow or ('#e8567a', '#ffb347', '#ffffff')[i % 3], .7))
    win(-.52, .5); win(.55, .5); win(0, 1.17, .2, .2)
    P(box(.03), (.02, -.59, .32), (.36, .06, .64), m=mat(door, .7, bump=.5)); P(ball(10), (.14, -.63, .3), .022, m=mat('#e8c15a', .3, metal=1)); P(box(.05), (.02, -.7, .03), (.5, .25, .07), m=mat('#b9aa98', .9, bump=.5))
    P(box(.04), (.5, .2, 1.55), (.2, .2, .55), m=mat('#b56a4e', .85, bump=.6)); P(box(.05), (.5, .2, 1.83), (.26, .26, .07), m=mat(snow or '#8f4f3a', .8)); return e
def fence(f, x0, x1, y, m, step=.24, h=.34):
    n = int((x1 - x0) / step)
    for i in range(n + 1): x = x0 + i * step; put(box(.1), (x, y, f(x, y) + h / 2), (.055, .04, h), (0, U(-.03, .03), 0), m)
    for k in (.35, .72): tube([(x0 + (x1 - x0) * i / 12, y + .02, f(x0 + (x1 - x0) * i / 12, y) + h * k) for i in range(13)], .017, m)
