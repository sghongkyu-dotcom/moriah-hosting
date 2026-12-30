from kit import *
from move import *
c = begin((0, -12, 3.3), (0, 0, 2.35), 23); dof(c, 12, 1.2)
sky([(0, '#fff3d8'), (.28, '#d3edf6'), (.62, '#8fcdf0'), (1, '#4fa6e8')], '#bcdcff', .6); light('SUN', (6, -5, 9), 3.4, '#ffeccb', .05); 
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(max(0, min(1, (x - a) / (b - a))))
lake = lambda x, y: ((x - 1.2 - .25 * (y - 4)) / 3.6) ** 2 + ((y - 4.6) / 3.4) ** 2 + .3 * nz(x * .5, y * .5)
def f(x, y): return .55 * sm(.8, 1.9, lake(x, y)) - .35 + .42 * nz(x * .28, y * .28, 2) * sm(1, 2, lake(x, y)) + .5 * sm(-2, -6.5, x) + .35 * sm(4, 7, x) + .25 * sm(-3, -7, y) * 0 + .06 * nz(x * 2, y * 2)
gr = mat('#7dbb55', .9, c2='#97cc66', ns=1.3, bump=.7, bs=70); land(f, -16, 16, -9, 14, 260, 200, gr)
W = mat('#3f9fc4', .06, c2='#58b7d2', ns=.5, bump=.25, bs=2.2, coat=1); land(lambda x, y: -.12, -14, 14, -2, 14, 2, 2, W)
for j, (yy, h, a, b) in enumerate([(30, 7.4, '#a9c3d9', '#c3d6e4'), (22, 4.6, '#8db6ad', '#a7cbb9'), (16, 2.5, '#7cb678', '#93c787')]):
    land(lambda x, y: -.5 + h * max(0, 1 - ((y - yy) / 5) ** 2) * (.42 + .5 * nz(x * .11 + j * 7, .3, j) + .13 * nz(x * .4, 1, j)) , -40, 40, yy - 5, yy + 5, 260, 30, mat(a, .95, c2=b, ns=.5, bump=.4, bs=6))
for i in range(80): x = U(-22, 22); pines(pine(x, U(12.4, 14.5), .15 + U(0, .5), U(.55, .95), ('#3f8a63', '#63a873'), n=4))
for x, y, s in [(-4.3, 5.4, .95), (-3.7, 6.2, .85), (-5.1, 6.4, 1.05), (-3.1, 7.2, .7), (-5.9, 7.4, .9), (4.2, 2.8, 1.0), (7.6, 3.6, 1.5), (6.7, 5, 1.3), (8.6, 5, 1.5), (3.9, 6, 1.0), (4.9, 6.3, 1.2), (9.8, 3.4, 1.55), (10.9, 4.6, 1.5), (12, 3.8, 1.3)]: pines(pine(x, y, f(x, y) - .05, s))
for x, y, s, *c in [(7.7, .9, 1.05), (3.75, 1.2, .7, ('#f0a94f', '#f6c066', '#e8913f'))]: leaves(take(tree, x, y, f(x, y), s, *c)[1], (x, y, f(x, y)), .022, s)
house(5.6, 2.1, f(5.6, 2.1) - .08, 1.12, -.3)
for i in range(16): t = i / 15; x = 5.35 - 1.2 * t + .5 * sin(t * 4); y = 1.2 - 3.4 * t; put(blob(i % 5, .12, 1.5, 3), (x, y, f(x, y) + .01), (U(.17, .24), U(.12, .16), .035), (0, 0, U(0, 6)), mat('#e6d5b4', .9, bump=.5))
F = mat('#fffaf0', .7); fence(f, 6.4, 9.6, .75, F); fence(f, 2.9, 4.5, .55, F)
# 돛단배와 물새
b = empty((1.3, 3.6, -.1), .62, (0, .04, -.35)); put(mesh('hull', lambda q: [bmesh.ops.create_uvsphere(q, u_segments=32, v_segments=16, radius=1), bmesh.ops.bisect_plane(q, geom=q.verts[:] + q.edges[:] + q.faces[:], plane_co=(0, 0, .02), plane_no=(0, 0, 1), clear_outer=True), bmesh.ops.holes_fill(q, edges=q.edges)]), (0, 0, .34), (.95, .34, .4), m=mat('#c65a3b', .5, coat=.5), par=b); put(cone(1, 12), (0, 0, 1.2), (.025, .025, 1.8), m=mat('#8a5a38'), par=b)
def sail(q):
    n = 10; R = [[q.verts.new((.08 + (1 - t) * .95 * k / 5, -.2 * sin(pi * k / 5 * .9) * (1 - t), .5 + 1.5 * t)) for k in range(6)] for t in [i / n for i in range(n + 1)]]
    for p, r in zip(R, R[1:]):
        for k in range(5): q.faces.new((p[k], p[k + 1], r[k + 1], r[k]))
put(mesh('sail', sail), (0, 0, 0), 1, m=mat('#fffaf0', .8, sss=.2), par=b); put(mesh('sail', sail), (-.05, 0, .1), (-.62, 1, .82), m=mat('#ffd9a0', .8, sss=.2), par=b); put(box(0), (.12, 0, 2.05), (.26, .01, .13), m=mat('#e5533d'), par=b)
# 열기구
B = empty((1.9, 7, 4.35), .8, (0, .05, .2)); CC = ['#f0673f', '#fff2dc', '#f7a93b', '#fff2dc']
def gore(q):
    R = []
    for i in range(25): t = i / 24; a = t * pi * .86; r = sin(a) * (1 if t < .5 else 1 - .12 * (t - .5)); R.append([q.verts.new((r * (1 + .05 * sin(pi * k / 4)) * cos(-pi / 16 + k * pi / 32), r * (1 + .05 * sin(pi * k / 4)) * sin(-pi / 16 + k * pi / 32), cos(a) * 1.12)) for k in range(5)])
    for p, r in zip(R, R[1:]):
        for k in range(4): q.faces.new((p[k], r[k], r[k + 1], p[k + 1]))
for i in range(16): put(mesh('gore', gore), (0, 0, 0), .78, (0, 0, i * pi / 8), mat(CC[i % 4], .55, sss=.15), B)
put(box(.12), (0, 0, -1.33), (.3, .3, .24), m=mat('#a9743f', .9, bump=1, bs=60), par=B)
for a in range(4): t = tube([(cos(a * pi / 2 + .78) * .3, sin(a * pi / 2 + .78) * .3, -.8), (cos(a * pi / 2 + .78) * .19, sin(a * pi / 2 + .78) * .19, -1.24)], .01, mat('#6b4a2c')); t.parent = B
for i, a in enumerate([(-9.5, 16, 4.9, .85), (-2.2, 18, 5.6, 1.0), (8.2, 17, 4.9, 1.05), (15, 17, 5.4, .9)]): drift(take(cloud, *a)[1], a[0], .75, .05, i * .5)
floaty(B, (.2, 0, .16), (.02, .035, .12)); floaty(b, (.09, 0, .03), (.03, .06, .05), 2)
# 풀과 꽃밭: 앞은 크고 또렷하게, 뒤는 작게
gc = ['#5da648', '#4b963f', '#7ab955', '#3d8740']
for i in range(9000): y = -9 + 9.5 * rnd.random() ** .8; x = U(-1, 1) * (3 + (y + 12) * .82); lake(x, y) > 1.25 and sway([blade(x, y, f(x, y) - .02, U(.14, .34) * (1 if y > -7 else .9), gc[i % 4], (.2, .4, .6)[i % 3])], (x, y, f(x, y) - .02), .17)
K = [lambda *a: sunflower(*a), lambda *a: tulip(*a), lambda *a: tulip(*a, c='#ffb03b'), lavender, lambda *a: daisy(*a), lambda *a: poppy(*a), lambda *a: cosmos(*a), lambda *a: cosmos(*a, c='#fff0f5'), bell, lambda *a: daisy(*a, s=.15, c='#ffd84f'), lambda *a: tulip(*a, c='#e4483f')]
for i in range(420):
    y = -8 + 8.6 * rnd.random() ** 1.1; w = 2.2 + (y + 12) * .82; x = U(-1, 1) * w
    if lake(x, y) < 1.35 or (abs(x - 4.6) < .5 and y > -2.2): continue
    sway(take(K[rnd.choice([0, 1, 1, 2, 3, 3, 4, 4, 5, 6, 6, 7, 8, 8, 9, 9, 10])], x, y, f(x, y) - .02, U(.34, .62) * (.85 if x < 0 else 1))[1], (x, y, f(x, y) - .02), .075, .07)
if 'm' in sys.argv[2:]: ripple(W); film('lake'); sys.exit()
render('lake', view='Standard', look='None')
