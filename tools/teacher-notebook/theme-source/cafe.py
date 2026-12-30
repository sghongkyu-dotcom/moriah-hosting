from kit import *
from move import *
from move import w as MW
c = begin((.3, -9.2, 1.9), (.3, 0, 1.16), 26, 4); dof(c, 8.4, .42)
sky([(0, '#5d7392'), (.5, '#4a6283'), (1, '#36496a')], '#7d93b5', .5); light('AREA', (0, 6, 5), 380, '#a9c3e8', 9, (0, -1, 1)); light('AREA', (6, -5, 5), 260, '#ffcf96', 3, (3, 0, .8)); light('AREA', (-6, -6, 4), 60, '#ffdcb5', 4, (-2, 0, 1))
wd = mat('#a86f45', .5, c2='#8d5836', ns=1.2, bump=.6, bs=14, coat=.25); dk = mat('#5b3b2a', .55, bump=.5, bs=20)
for i in range(5): put(box(.02), (0, -3.6 + i * .95, -.1), (22, .93, .2), m=mat(('#a86f45', '#9c6540', '#b27a4f')[i % 3], .45, c2=('#8d5836', '#a3683f', '#94603a')[i % 3], ns=1.6, bump=.7, bs=16, coat=.3))
# 창틀, 빗방울
for x in (-7.2, -2.4, 2.4, 7.2): put(box(.12), (x, 1.05, 2), (.2, .22, 5), m=dk)
put(box(.1), (0, 1.0, .1), (20, .34, .26), m=dk); put(box(.12), (0, 1.05, 3.05), (20, .18, .14), m=dk)
g = mat('#eef6ff', .02, trans=1); 
for i in range(900): r = .01 + .032 * rnd.random() ** 3.2; put(blob(i % 6, .18, 1.4, 3), (U(-7.5, 7.5), .98, U(.2, 3.9)), (r, r * .45, r * U(1, 1.5)), m=g)
for i in range(24): x = U(-7, 7); z = U(1.2, 3.9); L = U(.35, 1.3); T0_ = len(lib.OB); [put(blob(k % 5, .2, 1.5, 2), (x + .02 * sin(k), .98, z - L * k / 14), (.009, .006, .034), m=g) for k in range(14)]; put(blob(2, .1), (x, .97, z - L), (.032, .02, .05), m=g); shift(lib.OB[T0_:], lambda t, h=z - L, P=3.8 + L, lo=.2 - L, s=i: (0, 0, lo + (((h - lo) / P - t - .025 * MW(t, 3, s)) % 1) * P - h))   # 빗물이 흘러내려요
# 비 오는 거리: 흐릿한 건물과 불빛
for i in range(26): x = -19 + i * 1.6 + U(-.3, .3); h = U(3, 7.5); put(box(.02), (x, 15 + U(-2, 2), h / 2 - 1.5), (1.5, 1.5, h), m=mat(('#44597a', '#51688c', '#3b4f70', '#5d7090')[i % 4], .9)); [put(box(0), (x + U(-.5, .5), 13 - 2.0, U(0, h - 2)), (.22, .05, .3), m=mat(('#ffc46b', '#ffb055', '#ffe0a0')[k % 3], .9, .9)) for k in range(5)]
BOK = len(lib.OB)
for i in range(70): put(ball(16), (U(-16, 16), U(8, 12), U(-.6, 3.4) * (1 if i % 3 else .4)), U(.07, .17), m=mat(('#ffb04f', '#ff7a5c', '#ffe09a', '#7fd0ff', '#ff9ec0', '#9ff0c8')[i % 6], .9, 1.5))
pulse(lib.OB[BOK:], .16)
for x in (-9, -3.5, 5.2, 11): put(cone(1, 8), (x, 9.5, .8), (.05, .05, 4), m=mat('#2b3548', .8)); put(ball(16), (x, 9.4, 2.9), .3, m=mat('#ffc878', .9, 1.8))
# 머그컵과 김
def mug(x, y, s, col, liq='#6b3f24'):
    M = mat(col, .3, coat=.7, sss=.1); put(lathe('mug', [(0, 0), (.36, 0), (.42, .04), (.45, .2), (.46, .8), (.445, .83), (.42, .8), (.41, .2), (.36, .1), (0, .08)], 64), (x, y, 0), s, m=M); put(cone(1, 48), (x, y, .7 * s), (.415 * s, .415 * s, .01), m=mat(liq, .15, coat=1)); tube([(x + (.44 + .27 * sin(a)) * s, y - .02, (.45 + .25 * cos(a)) * s) for a in [pi * i / 10 for i in range(11)]], .055 * s, M, 6)
    put(lathe('sauc', [(0, 0), (.4, 0), (.72, .1), (.75, .13), (.7, .13), (.4, .05), (0, .04)], 64), (x, y, -.0), s, m=mat('#fff3e0', .3, coat=.7))
mug(.55, -1.3, 1.0, '#e8785a'); t = mat('#fff1dc', .5)
for i in range(1, 5): put(blob(1, .05), (.55 + (.0 if i < 4 else 0), -1.36 + .0, .712), (.05, .05, .012), m=t) if i == 4 else put(blob(1, .02), (.55 + (i - 2) * .11, -1.3 + (.07 if i != 2 else 0), .712), (.085, .1, .01), m=t)
# 책, 안경, 연필
y = -.6; zz = 0
for w, d, h, col, r in ((1.9, 1.25, .24, '#3f7d78', .06), (1.7, 1.15, .2, '#e0a43f', -.08), (1.75, 1.1, .26, '#b9506a', .1), (1.45, 1.0, .17, '#5d74b8', -.04)):
    e = empty((-1.35, y, zz), 1, (0, 0, r)); put(box(.03), (0, 0, h / 2), (w, d, h), m=mat(col, .6, bump=.4, bs=50), par=e); put(box(.01), (.05, -.03, h / 2), (w - .02, d - .0, h * .72), m=mat('#fff6e4', .9, bump=1.5, bs=80), par=e); put(box(.0), (-w * .28, -d / 2 - .012, h / 2), (.26, .02, h * .999), m=mat(rgb_mix(col, '#ffffff', .4), .6), par=e); zz += h
gl = mat('#33282a', .3, coat=1)
for q in (-.2, .2): tube([(-1.35 + q + .15 * cos(a), y - .1 + .02 * q, zz + .19 + .13 * sin(a)) for a in [2 * pi * i / 16 for i in range(17)]], .018, gl)
tube([(-1.4, y - .1, zz + .22), (-1.35, y - .12, zz + .25), (-1.3, y - .1, zz + .22)], .015, gl)
# 잠든 고양이
K = '#f0a860'; F = mat(K, .9, c2='#e0934a', ns=3.2, bump=1.4, bs=55, sss=.15); Wt = mat('#fff2df', .9, bump=1.2, bs=60, sss=.2); CAT = len(lib.OB); e = empty((3.5, -.55, 0), 1.08)
P = lambda me, l, s, m, r=(0, 0, 0): put(me, l, s, r, m, e)
P(lathe('cush', [(0, 0), (1.05, 0), (1.22, .1), (1.2, .22), (1.0, .28), (0, .24)], 64), (0, 0, 0), (1.05, .72, 1), mat('#6f8fc0', .85, c2='#7f9fd0', ns=9, bump=1.2, bs=45)); P(blob(1, .05), (.12, .05, .62), (.86, .55, .44), F); P(blob(3, .04), (.55, 0, .6), (.5, .5, .42), F); P(blob(2, .03), (-.62, -.2, .55), (.39, .35, .33), F); P(blob(2, .03), (-.72, -.44, .46), (.17, .12, .12), Wt)
for sg in (-1, 1): P(cone(.12, 24), (-.62 + sg * .22, -.16, .88), (.13, .07, .22), F, (0, sg * .25, 0)); P(cone(.1, 20), (-.62 + sg * .215, -.2, .87), (.08, .04, .15), mat('#ffb3a8', .7), (0, sg * .25, 0)); 
for q in (-.79, -.5): tube([(q - .06, -.525, .58), (q, -.535, .545), (q + .06, -.525, .58)], .012, mat('#5a3520', .6)).parent = e
P(ball(10), (-.73, -.56, .5), (.03, .02, .022), mat('#e87a78', .5)); 
for sg in (-1, 1): [setattr(tube([(-.72 + sg * .1, -.54, .46), (-.72 + sg * .42, -.62, .47 + k * .06)], .004, mat('#ffffff', .5), 3), 'parent', e) for k in (-1, 0, 1)]
for i in range(6):
    q = -.2 + i * .2; k1 = max(0, 1 - ((q - .12) / .86) ** 2) ** .5; k2 = max(0, 1 - ((q - .55) / .5) ** 2) ** .5; P(blob(1, .02), (q, .05, .62), (.045, max(.55 * k1 - .0, .5 * k2 - .05) + .012, max(.44 * k1, .42 * k2 - .02) + .02), mat('#c97a38', .9, bump=1.2, bs=60))
tube([(.95, -.2, .4), (.75, -.62, .33), (.1, -.72, .33), (-.32, -.62, .36)], .12, F, 10, .75).parent = e; P(ball(16), (-.35, -.6, .36), (.12, .1, .1), Wt); P(blob(1, .04), (-.34, -.42, .36), (.24, .13, .11), Wt)
Q = lib.OB[CAT:]; assert len(Q) == 28, len(Q)
def breathe():
    B = [(o, base(o)) for o in Q[2:4] + Q[19:25]]; H = [(o, base(o)) for o in Q[4:19]]; p = Vector((.2, .05, .26))
    def go(t):
        a = .5 + .5 * MW(t, 3); M = Matrix.Translation(p) @ Matrix.Diagonal((1 + .010 * a, 1 + .02 * a, 1 + .042 * a, 1)) @ Matrix.Translation(-p); h = Matrix.Translation((-.004 * a, 0, .014 * a))
        ear = Matrix.Translation((-.4, -.16, .8)) @ Matrix.Rotation(.3 * once(t, .30, .345) + .24 * once(t, .36, .40), 4, 'Y') @ Matrix.Translation((.4, .16, -.8))
        for o, m in B: o.matrix_basis = M @ m
        for i, (o, m) in enumerate(H): o.matrix_basis = h @ (ear @ m if i in (4, 5) else m)
    MV.append(go)
breathe(); turn(Q[25:27], (.95, -.2, .4), 'Y', lambda t: .075 * once(t, .58, .72) + .055 * once(t, .72, .84))   # 새근새근, 귀 쫑긋, 꼬리 살짝
# 화분, 스탠드
def pot(x, y, s, col, kind):
    put(lathe('pot', [(0, 0), (.3, 0), (.4, .55), (.45, .56), (.45, .68), (.38, .68), (.36, .56), (0, .54)], 48), (x, y, 0), s, m=mat(col, .75, bump=.5, bs=30)); put(blob(3, .1), (x, y, .56 * s), (.35 * s, .35 * s, .06 * s), m=mat('#4a3325', 1, bump=2))
    n = 26 if kind else 14
    for i in range(n): a = i * 2.4; l = U(.55, .95) * s; q = Vector((x + cos(a) * .32 * s * U(.4, 1.6), y + sin(a) * .3 * s, U(.8, 1.7) * s)); tube([(x, y, .55 * s), (x + (q.x - x) * .3, y + (q.y - y) * .3, q.z * .8), q], .014 * s, mat('#5a8f4a', .6)); put(petal(1, .72 if kind else .4, .7, .15), q, l * (.55 if kind else .9), (U(.1, .7), U(-.3, .3), a - pi / 2), mat(('#4f9a52', '#6cb45c', '#3b8248')[i % 3], .4, c2='#8ccc70', ns=4, sss=.2, coat=.3))
for a in [(5.55, .1, 1.25, '#d9785a', 1), (-3.0, .35, .72, '#e9d8c0', 0), (6.75, -.9, .8, '#7fa8a0', 0)]:
    q = take(pot, *a)[1][2:]
    for i in range(len(q) // 2): turn(q[2 * i:2 * i + 2], (a[0], a[1], .55 * a[2]), 'Y', lambda t, i=i: .022 * MW(t, 1, i * .5) + .012 * MW(t, 2, i * 1.9))
lx, ly = 2.0, .45; br = mat('#c9a04e', .3, metal=.9); put(cone(.9, 40), (lx, ly, .04), (.32, .32, .08), m=br); tube([(lx, ly, .05), (lx, ly, 1.2), (lx - .1, ly, 1.95), (lx - .42, ly - .1, 2.1)], .03, br, 12); put(lathe('shade', [(.1, .3), (.16, .28), (.42, 0), (.4, 0), (.14, .25), (.08, .27)], 48), (lx - .45, ly - .1, 1.85), 1.1, (.0, .25, 0), mat('#2f6f68', .4, coat=.5)); put(ball(20), (lx - .46, ly - .12, 1.86), .13, m=mat('#ffd998', .4, 2.2)); light('POINT', (lx - .5, ly - .25, 1.7), 40, '#ffc778', .15)
put(box(.03), (-.1, -2.2, .03), (.9, .62, .05), (0, 0, .2), mat('#f7ead2', .8)); [put(box(0), (-.1 + .02 * i, -2.4 + i * .1, .058), (.62, .012, .004), (0, 0, .2), mat('#b9a58a', .9)) for i in range(5)]; put(cone(1, 6), (.28, -2.28, .09), (.03, .03, .8), (pi / 2, 0, .9), mat('#f0b93c', .5))
for i in range(6): put(cone(.92, 40), (-3.0 + U(-.05, .05) if i > 2 else -4.2, -1.6, .05 + .1 * (i % 3)), (.23, .23, .09), m=mat('#d9a35f', .85, c2='#c48a48', ns=8, bump=2, bs=25)); 
for i in range(26): put(blob(i % 5, .2), (rnd.choice((-3.0, -4.2)) + U(-.17, .17), -1.6 + U(-.17, .1), .33), .025, m=mat('#4a2c1c', .6))
if 'm' in sys.argv[2:]:
    ST = [put(blob(i % 6, .2, 1.6), (0, 0, 0), 1, (0, 0, i), mat('#ffffff')) for i in range(22)]   # 컵에서 오르는 김
    puffs(ST, lambda a, i, t: ((.55 + .13 * sin(i * 2.4) * (1 - a * .5) + .16 * a * sin(a * 5 + i % 2 * 1.5), -1.3 + .08 * cos(i * 2.4), .74 + 1.25 * a), Vector((.09 + .13 * a, .09 + .13 * a, .16 + .2 * a)), .13 * sm(0, .15, a) * (1 - sm(.3, 1, a))), 5, ghost('#fff6ea', soft=1)); film('cafe', expo=.1, bounces=6); sys.exit()
render('cafe', view='Standard', look='None', expo=.1)
