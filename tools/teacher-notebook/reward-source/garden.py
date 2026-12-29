"""우리 반 모두 보상: 밤 정원에 꽃이 차례로 피고, 선물상자 세 개에서 달란트가 터져 나와요."""
from bear import *
cam = begin((0, -10.2, 3.2), (0, 0, 1.72), 69); dof(cam, 10.0, 1.2)
sky([(0, '#5b5aa6'), (.35, '#3c3f8c'), (1, '#1d2560')], '#8c96dc', .42)
light('SUN', (-4, -4.5, 7), .9, '#cfd8ff', .1); light('AREA', (-3, -7, 4.5), 200, '#ffe6c2', 4, (0, 0, 1)); light('SUN', (4, 5, 4.5), 1.6, '#9fb4ff', .2); light('AREA', (4.5, -4, 2.5), 90, '#ffb9cf', 3, (0, 0, 1))
hill = lambda x, y: 1.0 * sm(2.5, 9, y) + .3 * sin(x * .6 + 1) * sm(2.5, 6, y) - .06
land(hill, -14, 14, -9, 16, 70, 70, mat('#4f8f72', .85, c2='#3f7d6c', ns=1.2, bump=.3, bs=14))
stars(110, 14, 9, 2.8, 8.5, .035); put(ball(48), (2.2, 13, 5.7), .62, m=mat('#fff3cf', 1, 2.4))
church_y = 6.4; e = empty((-2.0, church_y, hill(-2, church_y) - .05), 1.0); Wm, Tm, Lm = mat('#e9e4ff', .7), mat('#7d6fd0', .7, bump=.2), mat('#ffd98a', .4, 3.2)
for m, l, c, r, sc in ((rbox(1.5, 1.3, 1.1), (0, 0, .55), Wm, 0, 1), (cone(0, 4), (0, 0, 1.45), Tm, pi / 4, (1.25, 1.12, .75)), (rbox(.62, .62, 1.9), (0, -.6, .95), Wm, 0, 1), (cone(0, 4), (0, -.6, 2.3), Tm, pi / 4, (.56, .56, .85)), (rbox(.05, .05, .4, .01), (0, -.6, 2.95), Lm, 0, 1), (rbox(.26, .05, .05, .01), (0, -.6, 2.98), Lm, 0, 1), (ball(24), (0, -.92, 1.35), Lm, 0, (.15, .04, .15)), (rbox(.3, .05, .55, .02), (0, -.93, .3), Lm, 0, 1), (rbox(.22, .05, .4, .02), (-.52, -.66, .6), Lm, 0, 1), (rbox(.22, .05, .4, .02), (.52, -.66, .6), Lm, 0, 1)): put(m, l, sc, (0, 0, r), c, e)
for x, y, s in ((-4.1, 6.4, 1.1), (3.4, 5.8, 1.15), (1.5, 8, .9)): tree(x, y, hill(x, y), s, ('#4d8f6d', '#5fa57c', '#3f7d64'))
# 꼬마전구 줄
for x0, x1, z, s in ((-4.2, .3, 4.05, .55), (-.3, 4.2, 4.2, .6)):
    L = [(x0 + (x1 - x0) * i / 10, 1.6, z - s * (1 - (i / 5 - 1) ** 2)) for i in range(11)]; tube(L, .012, mat('#2a2a4a', .8))
    for i, p in enumerate(L): put(ball(16), (p[0], p[1], p[2] - .09), (.065, .065, .085), m=mat(('#ffd98a', '#ff9fb2', '#9fe6d8', '#fff3cf')[i % 4], .4, 4.5))
put(lathe('stage', [(0, 0), (2.1, 0), (2.22, -.05), (2.26, -.14), (2.26, -.5)], 96), (0, 0, .14), 1, m=mat('#f4e6ff', .55, coat=.3)); put(lathe('step', [(0, 0), (.78, 0), (.85, -.04), (.86, -.12), (.86, -.6)], 72), (0, .75, .62), 1, m=mat('#c9b0f0', .55, coat=.3))
B = Bear((0, .75, .62), 1.8)
lib.rnd.seed(11); FC = (('#ff86a4', '#ffc2d0'), ('#ffcf5c', '#ffe9a8'), ('#8fb4ff', '#cfe0ff'), ('#ffffff', '#ffe3ea'), ('#ff9c6e', '#ffd0b4'), ('#c79bf2', '#ead6ff')); FL = []
for k, (x, y, h, r) in enumerate(((-2.35, .5, 1.25, .36), (-1.72, 1.15, 1.75, .4), (-2.75, -.6, .8, .3), (-1.15, 1.7, 2.35, .36), (1.15, 1.7, 2.3, .36), (1.75, 1.15, 1.7, .4), (2.4, .5, 1.2, .36), (2.8, -.6, .85, .3), (-2.15, -1.7, .45, .25), (2.2, -1.7, .5, .25), (-3.1, 1.6, 1.5, .34), (3.1, 1.6, 1.55, .34))):
    FL.append((Bloom((x, y, min(hill(x, y), .1)), h, r, *FC[k % 6], n=8, medal=False), .15 + abs(x) * .16 + U(0, .15), U(0, 6)))
G = [(Gift((x, y, .14), w, c, r, z), t0, x, y, w) for x, y, w, c, r, z, t0 in ((-1.08, -.55, .72, '#ff7f9c', '#fff3d6', .2, 1.15), (0, -.95, .82, '#ffc24a', '#fff7e6', 0, 1.6), (1.08, -.55, .72, '#5cc3b8', '#fff3d6', -.2, 1.37))]
GL = [light('POINT', (x, y - .1, .75), 0, '#ffcf70', .25) for _, _, x, y, _ in G]
C = []
for k, (_, t0, x0, y0, _) in enumerate(G):
    for i in range(20): a = i * 2.4 + k; v = U(.3, 1.5); C.append((coin(r=U(.13, .17)), t0 + .02 + i * .025, x0, y0, cos(a) * v, sin(a) * v * .6 - .2, U(4.6, 7.4), U(0, 6), U(5, 10) * (1 if i % 2 else -1), U(-3, 3), U(0, 6)))
CF = [(put(box(.02), sc=(U(.05, .09), .012, U(.03, .06)), m=mat(('#ff7f96', '#ffd257', '#6fd7c8', '#8fb4ff', '#ffffff')[i % 5], .5, .35)), 1.15 + (i % 3) * .22 + U(0, .1), (-1.08, 1.08, 0)[i % 3], U(-1.8, 1.8), U(-1, .9), U(4, 7.8), U(0, 6), U(4, 12)) for i in range(90)]
FF = [(put(ball(8), sc=U(.018, .034), m=mat('#ffe88a', 1, 9)), U(-3, 3), U(-1.5, 3), U(.5, 3.6), U(0, 6), U(.6, 1.6)) for _ in range(34)]
H = [(heart((0, 0, 0), .1, c, .5), t, x, s) for c, t, x, s in (('#ff6f86', 1.7, -1.0, .14), ('#ff9fb2', 1.95, 1.0, .13), ('#ffb84a', 2.2, -.7, .1), ('#ff6f86', 2.35, .75, .1))]
def step(t):
    hop = lambda a, d, h: h * 4 * ((t - a) / d) * (1 - (t - a) / d) if a < t < a + d else 0
    z = hop(1.18, .4, .35) + hop(1.64, .48, .6) + hop(2.18, .42, .38) + hop(2.66, .36, .2); up = keys(t, (1.05, 0), (1.3, 1)); sq = sum(k * math.exp(-9 * abs(t - a)) for a, k in ((1.13, .14), (1.61, .13), (2.15, .15), (2.63, .11), (3.05, .07)))
    w = sin(t * 9) * .14 * up; B.pose(z=z, sq=sq, turn=.1 * sin(t * 4) * up, nod=keys(t, (.2, 0), (.9, .1), (1.4, -.14), (3, -.02)), tilt=.09 * sin(t * 4.2) * min(1, t), look=keys(t, (.1, .1), (.4, .5), (.75, -.5), (1.1, 0)), L=(.4 + up * 1.95 + w, 0), R=(.4 + up * 1.95 - w, 0), happy=t > 1.2, blink=.5 < t < .58, tail=.25 * sin(t * 7) * up)
    for f, t0, p in FL: f.pose(ease((t - t0) / .75) * (.72 + .28 * sm(.5, 1.1, t - t0)), max(0, min(1, (t - t0 - .35) / .75)), .03 * sin(t * 2.6 + p), .95)
    for (X, t0, x, y, s), L in zip(G, GL):
        u = t - t0; p = sin(t * 46) * .035 * keys(t, (t0 - .6, 0), (t0 - .05, 1), (t0, 0)); k = .1 * keys(t, (t0 - .28, 0), (t0 - .07, 1), (t0 + .02, -1), (t0 + .15, 0)); X.e.rotation_euler = (0, p, X.e.rotation_euler.z); X.e.scale = (s * (1 + k * .6), s * (1 + k * .6), s * (1 - k)); q = -1 if x < 0 else 1
        if x == 0: q = 1
        if u > 0: f = min(u, .95); X.lid.location = (q * (1.35 if x else 1.5) * f, -.45 * f if x else -.5 * f, max(.8 + 5.4 * u - 5.4 * u * u, 0.02)); X.lid.rotation_euler = (-.5 * f, q * 2.2 * f, .6 * f)
        else: X.lid.location = (0, 0, .8 + abs(p) * 1.2); X.lid.rotation_euler = (0, -p, 0)
        if u > .95: X.lid.location = (q * 1.283, -.43 if x else -.475, .02); X.lid.rotation_euler = (0, .05, .6)
        L.data.energy = 130 * keys(t, (t0 - .06, 0), (t0 + .08, 1), (t0 + 1, .5), (t0 + 2, .35))
    for e, t0, x0, y0, vx, vy, vz, a, w1, w2, rz in C:
        q = t - t0; vis = q > 0
        for c in e.children: c.hide_render = not vis
        if not vis: continue
        g = 9.2; z0 = .7; x, y, zz = x0 + vx * q, y0 + vy * q, z0 + vz * q - g / 2 * q * q; T = (vz + math.sqrt(vz * vz + 2 * g * (z0 - .2))) / g; R = (a + w1 * q, w2 * q, rz); X, Y = x0 + vx * T, y0 + vy * T; fl = .16 if math.hypot(X, Y) < 2.2 else 0
        if q > T: q2 = q - T; h = max(0, 1.7 * q2 - g / 2 * q2 * q2); s2 = min(q2, .37); x, y = X + vx * s2 * .35, Y + vy * s2 * .35; zz = fl + .03 + h; l = sm(0, .37, q2); n = round((a + w1 * T) / pi) * pi; R = ((a + w1 * T) * (1 - l) + n * l, w2 * T * (1 - l), rz)
        e.location = (x, y, zz); e.rotation_euler = R
    for o, t0, x0, vx, vy, vz, a, w in CF:
        q = t - t0; o.hide_render = q < 0; d = 1 - math.exp(-1.5 * max(q, 0)); o.location = (x0 + vx * d * 1.2, -.7 + vy * d, max(.17, .8 + vz * d / 1.5 * 1.25 - 1.0 * max(q, 0) ** 1.6)); o.rotation_euler = (a + w * min(q, 2), a * 2 + w * .7 * min(q, 2), a)
    for o, x, y, z, a, k in FF: o.location = (x + .25 * sin(t * k + a), y, z + .18 * sin(t * k * 1.3 + a * 2))
    for o, t0, x, s in H: q = t - t0; o.hide_render = q < 0; o.location = (x + .12 * sin(q * 3), .2, 2.5 + .7 * max(0, q) ** .8); o.scale = (s * max(.01, back(q / .35, 3)),) * 3; o.rotation_euler = (0, .2 * sin(q * 2.4), .5 * sin(q * 2.4))
film('garden', step, 90)
