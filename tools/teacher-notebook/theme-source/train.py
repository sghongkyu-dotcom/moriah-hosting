from kit import *
from move import *
c = begin((0, -12, 3.2), (0, 0, 2.45), 23, 9); dof(c, 13, 1.1)
sky([(0, '#fff0e4'), (.3, '#fbdfe6'), (.65, '#bfdcf3'), (1, '#8fc4ee')], '#e6dcff', .62); light('SUN', (5, -6, 8), 3.1, '#fff0d8', .06)
riv = lambda x, y: abs(x - 1.0 - .5 * sin(y * .35)) / (1.5 - .05 * y)
def f(x, y): return -.75 + 1.05 * sm(.75, 1.7, riv(x, y)) + .35 * nz(x * .3, y * .3, 3) * sm(1, 2, riv(x, y)) + .4 * sm(3, 9, abs(x)) + .05 * nz(x * 2, y * 2)
land(f, -18, 18, -9, 15, 280, 220, mat('#93c46a', .9, c2='#b0d67e', ns=1.3, bump=.7, bs=70)); W = mat('#6db4d6', .06, c2='#8fcbe2', ns=.7, bump=.3, bs=3, coat=1); land(lambda x, y: -.45, -5, 7, -9, 15, 2, 2, W)
for j, (yy, h, a, b) in enumerate([(34, 9.5, '#b7c6e6', '#d3dbf2'), (24, 4.8, '#b9c4dd', '#d8c5dc'), (17, 2.7, '#e2b7c9', '#c5d6a2')]): land(lambda x, y: -.5 + h * max(0, 1 - ((y - yy) / 5) ** 2) * ((.36 + .5 * nz(x * .11 + j * 6, .3, j) + .12 * nz(x * .45, 1, j)) if j else (.25 + .72 * max(0, 1 - abs(x + 5) / 9) ** 1.4)), -42, 42, yy - 5, yy + 5, 280, 32, mat(a, .95, c2=b, ns=.6, bump=.5, bs=6))
drift(take(cloud, -5.6, 27, 7.4, .9)[1], -5.6, .9, .05, 0)
PK = ['#ffc4d8', '#ffdbe6', '#f9a9c6', '#fff0f4']
pt = mesh('pt', lambda b: b.faces.new([b.verts.new((cos(a) * (1 if i % 2 else .7), sin(a) * .75, .12 * cos(2 * a))) for i, a in enumerate([k * pi / 4 for k in range(8)])]))
def cherry(x, y, s, n=30, lean=0):
    z = f(x, y) - .1; tk = mat('#6d4a40', .95, c2='#8a6455', ns=6, bump=1.5, bs=22); top = (x + lean * .4 * s, y, z + 1.15 * s); tube([(x, y, z), (x + .07 * s, y, z + .55 * s), top], .13 * s, tk, 5, .7)
    for i in range(7): a = i * .9; q = (top[0] + cos(a) * .95 * s, y + sin(a) * .7 * s, z + (1.75 + .3 * sin(i * 2)) * s); tube([top, ((top[0] + q[0]) / 2, (y + q[1]) / 2, z + 1.55 * s), q], .055 * s, tk, 4, .4)
    for i in range(n):
        a = U(0, 2 * pi); u = U(0, 1) ** .5; h = U(-.3, .75); r = u * 1.15 * s * (1 - .5 * max(0, h)); o = Vector((top[0] + cos(a) * r, y + sin(a) * r * .8, z + (1.85 + h) * s)); k = U(.24, .4) * s; put(blob(i % 6, .32, 3), o, (k, k, k * .8), (U(0, 6), 0, U(0, 6)), mat(PK[i % 3], .8, sss=.35, c2=PK[(i + 1) % 4], ns=9, bump=1.2, bs=26))
        for _ in range(16): d = Vector((U(-1, 1), U(-1, .6), U(-1, 1))).normalized(); put(pt, o + d * k * 1.02, U(.035, .06) * s, (U(0, 6), U(0, 6), U(0, 6)), mat(PK[_ % 4], .6, sss=.3))
for a in [(-6.3, 6.2, 1.0), (-4.4, 7.4, .85), (-8.6, 6.6, 1.15), (6.9, .7, 1.45), (9.4, 1.6, 1.6), (4.1, 6, 1.05), (7.2, 6.4, 1.2), (12.2, 2.6, 1.6), (10.3, 6.5, 1.3), (-10.8, 5.2, 1.3), (-2.4, 8.4, .8)]: leaves(take(cherry, *a, n=26 if a[2] < 1.1 else 40, lean=U(-1, 1))[1], (a[0], a[1], f(a[0], a[1]) - .1), .016, a[2], lambda i: (i - 8) // 17)
# 돌다리와 철길
BY = 3.0; TZ = 1.12; st = ['#c9b7a4', '#b9a591', '#d8c8b5', '#a99684']
def rock(b): bmesh.ops.create_cube(b, size=1); bmesh.ops.bevel(b, geom=b.edges[:] + b.verts[:], offset=.12, segments=3, profile=.5, affect='EDGES')
R = mesh('rock', rock); x = -17
for r in range(8):
    x = -17 + (r % 2) * .16
    while x < 17:
        z = TZ - .12 - r * .2; ar = min(abs(x - k) for k in (-1.55, 1.0, 3.55)); inside = ar < 1.0 and z < -.55 + (1.0 - ar * ar) ** .5 * 1.25
        if not inside and z > f(x, BY) - .3: put(R, (x, BY - .42, z), (.31, .3, .19), m=mat(st[rnd.randrange(4)], .95, bump=1, bs=18))
        x += .32
for k in (-1.55, 1.0, 3.55):
    for i in range(17): a = pi * i / 16; put(R, (k + cos(a) * 1.06, BY - .47, -.55 + sin(a) * 1.33), (.27, .36, .19), (0, -a, 0), mat('#efe0cb' if i != 8 else '#e3b98f', .9, bump=1, bs=18))
put(box(.02), (0, BY + .2, TZ - .1), (34, 1.1, .16), m=mat('#a89582', .95, bump=1, bs=12))
for i in range(120): put(box(.08), (-17 + i * .285, BY + .1, TZ + .02), (.11, .82, .06), m=mat('#7c5a43', .95, bump=1))
for q in (-.2, .4): put(box(.05), (0, BY + q, TZ + .09), (34, .05, .07), m=mat('#8b8f98', .3, metal=.9))
for i in range(60): put(R, (-17 + i * .58, BY - .47, TZ + .12), (.13, .14, .3), m=mat('#efe0cb', .9)); 
put(box(.06), (0, BY - .47, TZ + .3), (34, .1, .06), m=mat('#e6d5bf', .9))
def wheel(x, z, r, c='#3b3f4c'): put(cone(1, 32), (x, BY - .24, z), (r, r, .07), (pi / 2, 0, 0), mat(c, .4, metal=.3)); put(cone(1, 24), (x, BY - .28, z), (r * .45, r * .45, .04), (pi / 2, 0, 0), mat('#f3d37a', .3, metal=.7))
def car(x, col, w=1.62):
    M = mat(col, .35, coat=.6); C = mat('#fff4e2', .4, coat=.5); z = TZ + .28; put(box(.08), (x, BY + .1, z + .22), (w, .78, .44), m=M); put(box(.06), (x, BY + .1, z + .58), (w * .985, .76, .36), m=C); put(box(.16), (x, BY + .1, z + .82), (w * 1.03, .88, .15), m=mat(rgb_mix(col, '#3a2a3a', .25), .5)); put(box(0), (x, BY - .295, z + .42), (w * .96, .012, .035), m=mat('#f3d37a', .3, metal=.7))
    for i in range(4): q = x - w * .36 + i * w * .24; put(box(.1), (q, BY - .275, z + .6), (.27, .03, .24), m=mat('#5a4038', .6)); put(box(.1), (q, BY - .287, z + .6), (.225, .03, .195), m=mat('#ffe2a0', .2, .9, coat=1))
    for q in (-.55, -.3, .3, .55): wheel(x + q * w / 1.62, TZ + .23, .125)
X = 2.0; T0_ = len(lib.OB); car(X + 1.9, '#e86a7f'); car(X + 3.72, '#4fa3a8'); car(X + 5.54, '#f0b04a')
z = TZ + .28; M = mat('#2f5d8c', .3, coat=.8); G = mat('#f3d37a', .25, metal=.8); put(box(.05), (X, BY + .1, z + .05), (1.75, .7, .13), m=mat('#b8433f', .5)); put(cone(1, 40), (X - .22, BY + .1, z + .4), (.3, .3, 1.1), (0, pi / 2, 0), M); put(ball(24), (X - .77, BY + .1, z + .4), (.07, .28, .28), m=G)
for q in (-.62, -.22, .16): put(cone(1, 40), (X + q, BY + .1, z + .4), (.312, .312, .05), (0, pi / 2, 0), G)
put(box(.06), (X + .56, BY + .1, z + .45), (.6, .76, .8), m=M); put(box(.14), (X + .56, BY + .1, z + .9), (.74, .9, .11), m=mat('#b8433f', .5)); put(box(.1), (X + .56, BY - .28, z + .6), (.32, .03, .28), m=mat('#ffe2a0', .2, .9, coat=1))
put(lathe('chim', [(.09, 0), (.09, .25), (.15, .4), (.16, .44), (.1, .44)]), (X - .55, BY + .1, z + .66), 1, m=mat('#2b2f3a', .4)); put(ball(20), (X - .12, BY + .1, z + .72), (.13, .13, .12), m=G); put(cone(.4, 4), (X - .98, BY + .1, z - .08), (.2, .34, .22), (0, -pi / 2, 0), mat('#b8433f', .5)); put(cone(1, 20), (X - .84, BY + .1, z + .68), (.09, .09, .1), (0, pi / 2, 0), mat('#fff3c0', .2, 3))
for q, r in ((-.55, .15), (-.2, .15), (.42, .2), (.76, .14)): wheel(X + q, TZ + .1 + r, r, '#a83c3a')
TRAIN = lib.OB[T0_:]; T1_ = len(lib.OB)
for i in range(16): t = i / 15; put(blob(i % 6, .22, 2.2), (X - .55 + t * 3.4 + .1 * sin(i * 2), BY + .2 + t, z + 1.25 + t * .9 + .1 * sin(i * 1.7)), .13 + .27 * t, m=mat('#f4eef6', .9, .06, .2, alpha=round(1 - .5 * t, 2))).visible_shadow = False
SMOKE = lib.OB[T1_:]
house(9.8, 7.2, f(9.8, 7.2), 1.0, -.25, '#fff4e4', ('#7d8fc4', '#6d7fb5')); house(-7.4, 8.2, f(-7.4, 8.2), .8, .25, '#ffeede', ('#d98a6a', '#c97a5c'))
gc = ['#79b653', '#64a549', '#9bcb68', '#58994a']
for i in range(8000): y = -9 + 11 * rnd.random() ** .8; x = U(-1, 1) * (3 + (y + 12) * .82); riv(x, y) > 1.15 and sway([blade(x, y, f(x, y) - .02, U(.12, .3), gc[i % 4], (.2, .4, .6)[i % 3])], (x, y, f(x, y) - .02), .17)
for i in range(300):
    y = -8 + 9 * rnd.random() ** 1.1; x = U(-1, 1) * (2.2 + (y + 12) * .82)
    if riv(x, y) > 1.35: sway(take([lambda *a: daisy(*a, s=.13), lambda *a: daisy(*a, s=.15, c='#ffd84f'), lambda *a: cosmos(*a, s=.15, c='#ffc4d8'), lambda *a: tulip(*a, c='#fff0b0', s=.14), bell, lavender, lambda *a: tulip(*a, c='#f58fb0', s=.15)][i % 7], x, y, f(x, y) - .02, U(.25, .48))[1], (x, y, f(x, y) - .02), .075, .07)
for i in range(1100): y = U(-8, 6); x = U(-1, 1) * (3 + (y + 12) * .82); put(pt, (x, y, (f(x, y) if riv(x, y) > .95 else -.45) + .05), U(.03, .055), (U(-.4, .4), U(-.4, .4), U(0, 6)), mat(PK[i % 4], .6, sss=.3))
rise([(put(pt, (U(-9, 10), U(-5, 4), U(.6, 5.4)), U(.035, .06), (U(0, 6), U(0, 6), U(0, 6)), mat(PK[i % 3], .6, .6, .3)), .5, 5) for i in range(120)], -1, 1, .3)
for i in range(24): y = U(-8, 1); s = rnd.choice((-1, 1)); x = 1 + .5 * sin(y * .35) + s * (1.5 - .05 * y) * U(.95, 1.2); put(blob(i % 6, .3, 1.5), (x, y, f(x, y)), (U(.12, .3), U(.1, .25), U(.08, .2)), (0, 0, U(0, 6)), mat(('#b9b2ac', '#d0c8bf', '#a39d9a')[i % 3], .9, bump=1.2, bs=16))
for i, a in enumerate([(-12, 20, 5.6, 1.0), (4.5, 21, 5.9, 1.2)]): drift(take(cloud, *a)[1], a[0], .75, .05, i + .5)
# 기차: 오른쪽에서 들어와 다리를 건너 왼쪽으로 나가요. 연기는 뒤로 흘러요
TX = lambda t: (2 - 31.7 * t + 18.5) % 31.7 - 18.5 - 2
if 'm' in sys.argv[2:]:
    ripple(W, k=.6); shift(TRAIN, lambda t: (TX(t), 0, .008 * sin(2 * pi * 40 * t)))
    puffs(SMOKE, lambda a, i, t: ((X + TX(t) - .55 + a * 3.4 + .1 * sin(i * 2), BY + .2 + a, z + 1.2 + a * .95 + .1 * sin(i * 1.7) * a), (.1 + .3 * a) * (1 - sm(.75, 1, a)) + .001, 1 - .5 * a), 2.5, ghost('#f4eef6')); film('train'); sys.exit()
render('train', view='Standard', look='None')
