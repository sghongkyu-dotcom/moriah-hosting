from kit import *
from move import *
from move import w as MW
c = begin((0, -12, 2.6), (0, 0, 2.3), 23, 5); dof(c, 11.5, 1.0)
sky([(0, '#2f9fc4'), (.35, '#1f86bd'), (.7, '#2fa6d3'), (1, '#8fe6ee')], '#5fc6e6', .75); light('SUN', (2, -4, 10), 3.0, '#dff9ff', .15); light('AREA', (6, -4, 6), 260, '#ffd9b0', 5, (5, 1, 0))
def f(x, y): return -.35 + .3 * nz(x * .3, y * .3, 4) + .5 * sm(4, 9, abs(x + .5)) + .035 * sin(y * 7 + 2.5 * nz(x * .6, y * .4)) * sm(6, 0, y) + .03 * nz(x * 2, y * 2)
land(f, -18, 18, -9, 14, 280, 260, mat('#f1dcae', .9, c2='#e2c58e', ns=1.4, bump=.8, bs=110))
for j, (yy, h, a, b) in enumerate([(26, 7, '#4aa6c4', '#58b3cc'), (18, 4.4, '#4497ae', '#56a9ba'), (12.5, 2.4, '#5a9d9f', '#7cb3a6')]): land(lambda x, y: -.6 + h * max(0, 1 - ((y - yy) / 4) ** 2) * (.25 + .75 * abs(nz(x * .16 + j * 8, .4, j)) + .3 * nz(x * .7, y * .3, j)), -40, 40, yy - 4, yy + 4, 320, 40, mat(a, .95, c2=b, ns=.8, bump=.9, bs=5))
RAY = curtain([(-20, 11, 2), (-6, 12, 2), (8, 11, 2), (24, 12, 2)], 9, [(0, '#bff6ff', 0), (.5, '#c8f8ff', .16), (1, '#ffffff', .42)], .9, 60, 9)
def branch(p, d, r, n, m, tip, sp=.55, L=.42):
    if n == 0: put(ball(10), p, r * 1.25, m=tip); return
    q = p + d * L * U(.75, 1.15); tube([p, p.lerp(q, .5) + Vector((U(-.03, .03), 0, 0)), q], r, m, 3, .82)
    for i in range(2 if n > 1 else 3): e = (d + Vector((U(-sp, sp), U(-sp, sp) * .6, U(0, .35)))).normalized(); branch(q, e, r * .8, n - 1, m, tip, sp, L * .84)
def stag(x, y, s, col, t): [branch(Vector((x + U(-.12, .12) * s, y, f(x, y) - .05)), Vector((k * .55, U(-.2, .2), 1)).normalized(), .07 * s, 4, mat(col, .7, sss=.2, bump=.8, bs=60), mat(t, .6, sss=.3), .7, .5 * s) for k in (-1, -.35, .3, 1)]
def brain(x, y, r, a, b): put(blob(int(x) % 5, .1, 1.3, 5), (x, y, f(x, y) + r * .35), (r * 1.15, r, r * .85), (0, 0, x), mat(a, .75, c2=b, ns=5, bump=2.2, bs=9, sss=.15))
def tubes(x, y, s, a): 
    for i in range(9): h = U(.35, 1.0) * s; q = lathe(('sp', i % 3), [(.1, 0), (.13, .3), (.17, .75), (.2, 1), (.16, 1.03), (.12, .95), (.09, .5), (0, .45)]); put(q, (x + U(-.35, .35) * s, y + U(-.25, .25) * s, f(x, y) - .05), (s, s, h), (U(-.18, .18), U(-.2, .2), 0), mat(a, .7, c2=rgb_mix(a, '#ffffff', .3), ns=6, bump=1, bs=40, sss=.2))
def anem(x, y, s, a, t):
    put(blob(1, .1), (x, y, f(x, y) + .08 * s), (.3 * s, .3 * s, .2 * s), m=mat(rgb_mix(a, '#5a2a50', .3), .7))
    for i in range(46): g = i * 2.4; r = .27 * s * (i / 46) ** .5; o = Vector((x + cos(g) * r, y + sin(g) * r, f(x, y) + .2 * s)); d = Vector((cos(g) * r * 1.7, sin(g) * r * 1.2, U(.3, .5) * s)); w = U(-.08, .08); p = o + d; tube([o, o + d * .5 + Vector((w, 0, .03)), p], .028 * s, mat(a, .5, sss=.4), 3, .8); put(ball(8), p, .036 * s, m=mat(t, .5, sss=.4))
def fan(x, y, s, a):
    def go(p, g, r, n): 
        q = p + Vector((sin(g) * .26 * s, U(-.02, .02), cos(g) * .26 * s)); tube([p, (p + q) / 2, q], r, mat(a, .8, bump=.5), 2, .8)
        if n: [go(q, g + k * U(.25, .5), r * .78, n - 1) for k in (-1, 1)]
    go(Vector((x, y, f(x, y) - .05)), 0, .05 * s, 6)
def weed(x, y, h, a):
    k = U(0, 6); P = [Vector((x + .13 * sin(k + t * 5) * t * h, y, f(x, y) - .05 + t * h)) for t in [i / 9 for i in range(10)]]; tube(P, .018, mat(a, .6, sss=.2), 3, .5)
    for i, p in enumerate(P[1:]): put(petal(1, .32, .6, .1), p, .3 * (1.1 - i / 12), (.7, 0, (pi / 2 if i % 2 else -pi / 2) + U(-.3, .3)), mat(a, .5, sss=.25, c2=rgb_mix(a, '#d8f090', .35), ns=5))
G = lambda fn, amp, *a: sway(take(fn, *a)[1], (a[0], a[1], f(a[0], a[1])), amp)   # 물살에 흔들
G(stag, .035, 5.2, 1.6, 1.35, '#f2785c', '#ffd9c2'); G(stag, .035, -5.6, 3.0, 1.0, '#e87fa8', '#ffe1ec'); G(stag, .035, 8.6, 2.6, 1.5, '#f0a63c', '#fff0c9'); G(stag, .035, 2.7, 4.2, 1.0, '#a07be0', '#eadcff')
brain(6.7, .4, .75, '#e9a4c0', '#c96f9a'); brain(3.9, -.3, .5, '#8fd08a', '#5fae74'); brain(-6.7, 1.3, .6, '#f0b765', '#d98f3f'); brain(9.9, .9, .9, '#8c9be8', '#6a78cc'); brain(-3.9, 4.4, .55, '#ef8f7a', '#d56e60'); brain(1.4, 2.5, .4, '#f3c0d4', '#dd8fb0')
tubes(7.7, 2.2, 1.2, '#8a63d8'); tubes(-7.6, 2.8, 1.0, '#f28b45'); tubes(4.4, 3.2, .9, '#3fb8b0'); tubes(11.4, 2.6, 1.3, '#e8607e')
for a in [(5.7, -1.6, 1.15, '#ff9fb8', '#fff1a8'), (-4.8, -.4, .85, '#8fe0c8', '#ffffff'), (2.6, .7, .8, '#c9a0f5', '#ffe0f5'), (9.0, -1.0, 1.1, '#ffb866', '#fff3cf')]:
    q = take(anem, *a)[1][1:]
    for i in range(46): turn(q[2 * i:2 * i + 2], (a[0], a[1], f(a[0], a[1]) + .1 * a[2]), 'Y', lambda t, i=i: .13 * MW(t, 2, i * .4) + .06 * MW(t, 3, i * 2.4))
G(fan, .06, 7.1, 3.6, 1.35, '#e04f72'); G(fan, .06, -6.6, 4.4, 1.0, '#c25ed0'); G(fan, .06, 3.4, 5.4, 1.0, '#f28a50'); G(fan, .06, 10.6, 4.4, 1.5, '#8f5fe0')
for i in range(70): x = rnd.choice([U(-13, -5), U(2.5, 13), U(3, 11)]); y = U(2, 8); G(weed, .15, x, y, U(.7, 2.0), ('#4faf6a', '#7cc05a', '#3a9a7c', '#b7b94c')[i % 4])
for i in range(260): y = U(-8, 6); x = U(-1, 1) * (3 + (y + 12) * .8); put(blob(i % 6, .25, 1.6, 3), (x, y, f(x, y)), (U(.03, .14), U(.03, .1), U(.02, .07)), (0, 0, U(0, 6)), mat(('#c9b18a', '#f7eedb', '#e7a9a0', '#9fb3b8', '#ffffff')[i % 5], .7, bump=.6))
def starfish(x, y, s, a):
    e = empty((x, y, f(x, y) + .04), s, (.25, .1, U(0, 6)))
    for i in range(5): q = pi * 2 * i / 5; tube([(0, 0, .03), (cos(q) * .5, sin(q) * .5, .03), (cos(q), sin(q), 0)], .2, mat(a, .8, bump=1.5, bs=50), 4, .3).parent = e
starfish(-2.5, -4.2, .26, '#f2683c'); starfish(3.5, -3.4, .3, '#f7a63c'); starfish(7.6, -2.4, .24, '#e0507a')
def fish(x, y, z, s, a, b, face=1, tilt=0):
    e = empty((x, y, z), s, (0, tilt, 0 if face > 0 else pi)); put(blob(0, .03), (0, 0, 0), (.5, .17, .34), m=mat(a, .4, sss=.2, coat=.4), par=e)
    for q, w in ((.2, .06), (-.08, .075), (-.32, .045)): put(ball(20), (q, 0, 0), (w, .178 * (1 - q * q) ** .5 * 1.0, .345 * (1 - (q / .52) ** 2) ** .5), m=mat(b, .4, sss=.2), par=e)
    F = mat(a, .5, sss=.4); put(petal(1, 1.1, 0, .05, 1.6), (-.42, 0, 0), .42, (pi / 2, 0, pi / 2), F, e); [e2 for e2 in ()]
    put(petal(1, .8, .2, .05), (.12, 0, .24), .36, (pi / 2 - .0, .0, 0), F, e).rotation_euler = (pi / 2, -.6, 0); put(petal(1, .8, .2, .05), (.05, 0, -.24), .28, (-pi / 2, .6, 0), F, e); put(petal(1, .7, .3, .1), (.1, -.16, -.03), .24, (.4, .4, 2.2), F, e)
    for sg in (-1, 1): put(ball(14), (.33, sg * .12, .07), .062, m=mat('#ffffff', .2), par=e); put(ball(12), (.35, sg * .165, .072), .038, m=mat('#15202e', .1, coat=1), par=e)
for i, a in enumerate([(4.2, -1.0, 2.0, .95, '#ff8a2a', '#ffffff', -1, .1), (5.6, .4, 2.75, .7, '#ff8a2a', '#ffffff', -1, -.05), (8.0, 0, 2.3, .9, '#ffd23c', '#3b6fd0', -1), (9.4, 1.4, 3.2, .75, '#ffd23c', '#3b6fd0', -1, .1), (1.6, 2, 3.5, .7, '#6d8cf0', '#ffe066', 1, .1), (-3.6, 5, 1.9, .55, '#f56f9a', '#ffe3ec', 1)]):
    q = take(fish, *a)[1]; floaty(q[0], (.38, .1, .13), (.03, .07, .1), 1, i * 1.9); turn(q[5], (-.4, 0, 0), 'Z', lambda t, i=i: .5 * MW(t, 9 + i % 3, i))   # 꼬리를 살랑살랑
SF = mesh('sf', lambda b: [b.faces.new([b.verts.new(v) for v in q]) for q in [((-1, 0, 0), (-.3, -.16, .34), (.55, 0, 0), (-.3, -.16, -.34)), ((-1, 0, 0), (-.3, .16, -.34), (.55, 0, 0), (-.3, .16, .34)), ((-1, 0, 0), (-.3, .16, .34), (-.3, -.16, .34)), ((-.3, .16, .34), (.55, 0, 0), (-.3, -.16, .34)), ((.45, 0, 0), (1, 0, .34), (.82, 0, 0), (1, 0, -.34))]])
for i in range(46): a = i * 2.4; r = .2 * i ** .68; o = put(SF, (-1.6 + cos(a) * r * 1.9, 7 + U(-1, 1), 3.5 + sin(a) * r * .5), .17 * U(.85, 1.15), (0, U(-.12, .12), U(-.25, .25)), mat(('#e8f7fb', '#bfe6f2', '#ffe9a8')[i % 3], .35, .12, coat=.6)); floaty(o, (.62 + .08 * sin(i), 0, .12), (0, .08, .12), 1, .25 * sin(i * 1.3) - .15 * o.location.x)
# 바다거북
T0_ = len(lib.OB)
T = empty((2.9, 3, 2.9), .85, (.35, -.12, .45)); put(blob(1, .03), (0, 0, .05), (.62, .5, .27), m=mat('#7d9a4a', .5, c2='#4f6f38', ns=3.4, bump=1, bs=7, coat=.5), par=T); put(blob(1, .03), (0, 0, -.05), (.6, .48, .17), m=mat('#efdca0', .7), par=T); k = mat('#8fbf7f', .6, c2='#5d9465', ns=9, sss=.2); put(blob(2, .05), (.78, 0, .05), (.21, .16, .15), m=k, par=T)
for sg in (-1, 1): put(petal(1, .42, .4, .1), (.38, sg * .35, 0), .8, (0, .25, -pi / 2 + sg * pi / 2 + .5 * sg), k, T); put(petal(1, .5, .4, .1), (-.45, sg * .3, 0), .42, (0, 0, -pi / 2 + sg * (pi / 2 + .5)), k, T); put(ball(12), (.88, sg * .11, .1), .033, m=mat('#14202a', .1, coat=1), par=T)
q = lib.OB[T0_:]; floaty(T, (.6, 0, .16), (.05, .08, .06)); turn(q[3], (.5, 0, .02), 'Y', lambda t: .1 * MW(t, 1, 1))
for i, sg in enumerate((-1, 1)): turn(q[4 + 3 * i], (.38, sg * .35, 0), 'X', lambda t, sg=sg: sg * (.1 + .42 * MW(t, 3))); turn(q[5 + 3 * i], (-.45, sg * .3, 0), 'X', lambda t, sg=sg: sg * .25 * MW(t, 3, 1.5))
g = mat('#eafcff', .02, trans=1, coat=1)
for x0 in (-4.4, 5.8, 7.2, .4): 
    rise([(put(ball(20), (x0 + U(-.25, .25), U(-1, 1), .6 + i * .42 + U(0, .2)), U(.03, .11), m=g), .5, 4.2) for i in range(9)], 1, 2, .05)
if 'm' in sys.argv[2:]: flow(RAY.data.materials[0], .35); film('coral', bounces=6); sys.exit()
render('coral', view='Standard', look='None')
