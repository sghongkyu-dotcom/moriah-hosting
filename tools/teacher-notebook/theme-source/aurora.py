from kit import *
from move import *
from move import w as MW
c = begin((0, -12, 3.0), (0, 0, 2.55), 23, 3); dof(c, 13, 1.6)
sky([(0, '#2f6a8c'), (.22, '#1b3f70'), (.6, '#10234f'), (1, '#0a1538')], '#4a6fb5', .32); light('SUN', (-5, -3, 8), 1.1, '#a9c4ff', .06); light('AREA', (0, 10, 9), 500, '#5cf0b4', 14, (0, 2, 0))
pond = lambda x, y: ((x - 1.6) / 3.4) ** 2 + ((y - 1.6) / 1.9) ** 2 + .3 * nz(x * .6, y * .6)
def f(x, y): p = pond(x, y); return .5 * sm(.8, 1.8, p) - .4 + .5 * nz(x * .24, y * .24, 5) * sm(1, 2, p) + .5 * sm(3, 8, x) + .3 * sm(-2, -7, x) + .035 * nz(x * 2.5, y * 2.5)
SN = '#eef4ff'; land(f, -18, 18, -9, 15, 280, 220, mat(SN, .75, sss=.25, c2='#dbe7fb', ns=.8, bump=.35, bs=45)); land(lambda x, y: -.2, -9, 12, -3, 8, 2, 2, mat('#7fb2d8', .1, c2='#a4cfe8', ns=1.2, bump=.12, bs=5, coat=1))
for j, (yy, h, a) in enumerate([(32, 9, '#3f5f95'), (24, 5.2, '#5577ab'), (18, 2.6, '#86a3cf')]):
    land(lambda x, y: -.5 + h * max(0, 1 - ((y - yy) / 5) ** 2) * (.42 + .62 * abs(nz(x * .12 + j * 5, .3, j)) + .16 * nz(x * .5, 1, j) + .05 * nz(x * 1.7, y, j)), -45, 45, yy - 5, yy + 5, 340, 36, mat(a, .9, c2='#e6eeff', ns=.55, bump=.6, bs=5))
W1 = [(-34 + i * 1.7, 40 + 2.2 * sin(i * .55) + 1.2 * sin(i * 1.3), 4.6 + 1.5 * sin(i * .31 + 1) + .5 * sin(i * .83)) for i in range(42)]; W2 = [(-30 + i * 1.9, 48 + 2.4 * sin(i * .5 + 2), 6.6 + 1.6 * sin(i * .27 + 3.4) + .4 * sin(i * .9)) for i in range(36)]
A1 = curtain(W1, 9, [(0, '#3dffb0', 0), (.1, '#5dffb8', .8), (.3, '#38e0b5', .45), (.62, '#7a7cf5', .3), (1, '#c55cf0', 0)], 1.25, 700, 34)
A2 = curtain(W2, 9, [(0, '#58ffd0', 0), (.12, '#6dffc9', .6), (.4, '#4fb8f0', .35), (1, '#d678ff', 0)], 1.0, 600, 24)
pulse(take(stars, 420, 60, 50, 2, 24, .085)[1], .45, (2, 3, 5))
for i in range(120): x = U(-24, 24); y = U(11, 15); pines(pine(x, y, .1 + U(0, .5), U(.6, 1.05), ('#234c5c', '#3a6b78'), SN, 4))
for x, y, s in [(-6.6, 5.4, 1.0), (-5.7, 6.2, 1.15), (-7.7, 6.4, 1.2), (-4.6, 7, .85), (-9.6, 5.5, 1.3), (-3.6, 7.6, .8), (7.9, 3.4, 1.6), (9.2, 4.6, 1.9), (3.6, 5.8, 1.15), (4.7, 6.3, 1.4), (10.8, 3, 1.8), (6.9, 5.6, 1.5), (12.4, 4.4, 1.7), (-11, 4, 1.4)]: pines(pine(x, y, f(x, y) - .05, s, ('#1d4a52', '#34707a'), SN))
house(6.0, 1.9, f(6, 1.9) - .1, 1.25, -.28, '#a8693f', ('#7c4430', '#6b3a2a'), '#5b3a26', 9, SN, '#6b4128'); light('POINT', (5.3, .6, .9), 45, '#ffb45c', .3); light('POINT', (6.6, .5, .9), 35, '#ffb45c', .3)
SM = len(lib.OB)
for i in range(26): put(blob(i % 5, .2, 2), (6.62 + sin(i * .5) * .12 + i * .012, 2.2 + i * .02, 2.9 + f(6, 1.9) + i * .062), .07 + i * .007, m=mat('#dfe8f7', 1, .12, alpha=.22 * (1 - i / 27)))
SMOKE = lib.OB[SM:]; z0 = 2.9 + f(6, 1.9)
# 눈사람, 가로등, 썰매
x, y = 1.9, -2.4; z = f(x, y); w = mat('#ffffff', .8, sss=.3, bump=.4, bs=50); SW = len(lib.OB); sx, sy, sz = x, y, z
for r, h in ((.36, .3), (.26, .82), (.2, 1.2)): put(blob(2, .04, 2), (x, y, z + h), r, m=w)
for q in (-.07, .07): put(ball(10), (x + q, y - .18, z + 1.25), .024, m=mat('#20242e', .3))
put(cone(0, 12), (x, y - .29, z + 1.19), (.03, .03, .2), (pi / 2, 0, 0), mat('#f28a34', .6)); sc = mat('#e0523f', .85, bump=1, bs=70); tube([(x + .2 * cos(a), y + .2 * sin(a), z + 1.02) for a in [i * pi / 6 for i in range(13)]], .055, sc); tube([(x + .12, y - .19, z + 1.0), (x + .16, y - .27, z + .82), (x + .15, y - .3, z + .66)], .05, sc)
put(cone(.94, 24), (x, y, z + 1.46), (.16, .16, .22), m=sc); put(cone(1, 24), (x, y, z + 1.36), (.25, .25, .035), m=sc)
for q in (-1, 1): tube([(x + q * .22, y, z + .88), (x + q * .42, y - .03, z + 1.05), (x + q * .56, y - .05, z + 1.02)], .016, mat('#5b3d28', .9))
Q = lib.OB[SW:]; turn(Q[2:-2], (sx, sy, sz + .95), 'Y', lambda t: .035 * MW(t, 1) + .07 * once(t, .3, .62)); turn(Q[-1], (sx + .22, sy, sz + .88), 'Y', lambda t: -(.55 + .28 * sin(2 * pi * 12 * t)) * once(t, .3, .62) ** .5)   # 눈사람이 인사해요
for x, y in ((4.1, .1), (8.2, -.4), (-1.6, 3.2)):
    z = f(x, y); k = mat('#2c3850', .5, metal=.4); put(cone(.6, 12), (x, y, z + .55), (.045, .045, 1.2), m=k); put(box(.1), (x, y, z + 1.28), (.17, .17, .24), m=mat('#ffcf7a', .4, 14)); put(cone(0, 4), (x, y, z + 1.47), (.19, .19, .14), (0, 0, pi / 4), k); put(blob(1, .1), (x, y, z + 1.53), (.12, .12, .06), m=mat(SN)); light('POINT', (x, y - .25, z + 1.25), 22, '#ffc36b', .12)
for i in range(500):   # 눈 사이로 나온 마른 풀과 눈덩이
    y = U(-8, 4); x = U(-1, 1) * (3 + (y + 12) * .8)
    if pond(x, y) > 1.3: blade(x, y, f(x, y) - .03, U(.1, .3), ('#b89f7a', '#d6c3a0', '#8a9aa8')[i % 3], .4) if i % 2 else put(blob(i % 6, .2, 1.5, 3), (x, y, f(x, y)), (U(.06, .22), U(.05, .16), U(.03, .09)), (0, 0, U(0, 6)), w)
for i in range(8): x = U(-8, 9); y = U(-6, -3); z = f(x, y); [blade(x + U(-.1, .1), y, z, U(.3, .5), '#c98f6a', .1) for _ in range(5)]; [put(ball(8), (x + U(-.14, .14), y + U(-.1, .1), z + U(.25, .5)), .035, m=mat('#e0403a', .3, coat=1)) for _ in range(9)]
if 'm' in sys.argv[2:]:
    lamp(lib.LT[2:], .12)
    for o, d in ((A1, .9), (A2, 1.1)): billow(o, d, d * .55, .16); flow(o.data.materials[0], .4)
    puffs(SMOKE, lambda a, i, t: ((6.62 + sin(a * 13 - 2 * pi * t * 2) * .12 * (.3 + a) + a * .3, 2.2 + a * .5, z0 + a * 1.65), (.07 + a * .18) * (1 - sm(.8, 1, a)) + .001, .24 * sm(0, .08, a) * (1 - a)), 5, ghost('#dfe8f7')); film('aurora'); sys.exit()
render('aurora', view='Standard', look='None')
