"""출결 보상: 곰이가 선물상자를 톡 건드리면 뚜껑이 날아가고 달란트가 솟아올라요."""
from bear import *
cam = begin((0, -10.2, 3.15), (0, 0, 1.66), 71); dof(cam, 10.2, 1.1)
sky([(0, '#e9f7ee'), (.35, '#bfe6e6'), (1, '#7cc4dc')], '#eaf4ff', .7)
studio()
# 언덕 위 작은 교회와 구름, 주일 아침
hill = lambda x, y: 1.1 * sm(2.5, 9, y) + .35 * sin(x * .5 + 1) * sm(2.5, 6, y) - .06
land(hill, -14, 14, -9, 16, 70, 70, mat('#a9d98a', .85, c2='#8ccb7c', ns=1.2, bump=.3, bs=14))
def church(x, y, s):
    e = empty((x, y, hill(x, y) - .05), s); W, T = mat('#fffaf0', .7, bump=.1), mat('#f0826c', .7, bump=.2); P = lambda m, l, sc, c, r=(0, 0, 0): put(m, l, sc, r, c, e)
    P(rbox(1.5, 1.3, 1.1), (0, 0, .55), 1, W); P(cone(0, 4), (0, 0, 1.45), (1.25, 1.12, .75), T, (0, 0, pi / 4)); P(rbox(.62, .62, 1.9), (0, -.6, .95), 1, W); P(cone(0, 4), (0, -.6, 2.3), (.56, .56, .85), T, (0, 0, pi / 4))
    for a, b in ((.05, .4), (.26, .05)): P(rbox(a, .05, b, .01), (0, -.6, 2.95), 1, mat('#ffd257', .4, .3))
    P(rbox(.3, .05, .55, .02), (0, -.93, .3), 1, mat('#b9744c', .7)); P(ball(24), (0, -.92, 1.35), (.15, .04, .15), mat('#ffe08a', .4, 1.2))
    for q in (-1, 1): P(rbox(.22, .05, .4, .02), (q * .52, -.66, .6), 1, mat('#ffe08a', .4, 1))
church(-1.95, 6.2, 1.0)
for x, y, s in ((-4, 7, 1.1), (2.6, 5.4, .95), (3.9, 7, 1.2), (.9, 8, .9)): tree(x, y, hill(x, y), s)
for x, z, s in ((-2.6, 5.7, .55), (2.4, 5.1, .7), (.2, 6.6, .4)): cloud(x, 11, z, s)
put(lathe('stage', [(0, 0), (2.02, 0), (2.14, -.05), (2.18, -.14), (2.18, -.5)], 96), (0, 0, .14), 1, m=mat('#fff7e8', .55, coat=.2))
for x, y, s, c in ((-2.45, .3, 1, '#ff9fb2'), (2.5, .1, .95, '#ffcf5c')):
    put(lathe('pot', [(0, 0), (.24, 0), (.34, .42), (.38, .42), (.38, .52), (.3, .52), (.28, .44), (0, .42)], 40), (x, y, hill(x, y)), s, m=mat('#f7a48b', .6, coat=.2))
    for k in range(9): a = k * 2.4; r = .05 * k ** .5 * 1.4; daisy(x + r * s * cos(a), y + r * s * sin(a), .45 * s, U(.4, .85) * s, .19, (c, '#ffffff')[k % 2])
for i in range(34):
    x, y = U(-4, 4), U(-3.6, 2.4)
    if x * x / 5.6 + y * y / 5 > 1.05: daisy(x, y, hill(x, y) - .02, U(.1, .25), .09, ('#ffffff', '#ffd7e0')[i % 2])
put(lathe('step', [(0, 0), (.72, 0), (.79, -.04), (.8, -.12), (.8, -.5)], 72), (0, .6, .5), 1, m=mat('#ffc9b0', .6, coat=.2))
B = Bear((0, .6, .5), 1.95); X = Gift((0, -.85, .14), .92, c='#f25f78'); glow = light('POINT', (0, -.85, .65), 0, '#ffcf70', .3)
lib.rnd.seed(5); T1 = 1.25
C = []
for i in range(34):
    a = i * 2.39996; v = U(.5, 2.0); C.append((coin(r=U(.15, .19)), T1 + .02 + i * .022, cos(a) * v, sin(a) * v * .72 - .25, U(4.7, 7.3), U(0, 6), U(5, 11) * (1 if i % 2 else -1), U(-3, 3), U(0, 6)))
H = [(heart((0, 0, 0), .11, c), t, x) for c, t, x in (('#ff6f86', 1.6, -1.25), ('#ff9fb2', 1.85, 1.3), ('#ff6f86', 2.1, 1.0), ('#ffb84a', 2.3, -1.0))]
CF = [(put(box(.02), sc=(U(.05, .09), .012, U(.03, .06)), m=mat(('#ff7f96', '#ffd257', '#6fc7b8', '#8fb4f2', '#ffffff')[i % 5], .5, .1)), T1 + U(0, .12), U(-2.1, 2.1), U(-1.2, .9), U(4, 7.5), U(0, 6), U(4, 12)) for i in range(60)]
def step(t):
    u = t - T1; hop = lambda a, d, h: h * 4 * ((t - a) / d) * (1 - (t - a) / d) if a < t < a + d else 0
    tap = keys(t, (.55, 0), (.8, 1), (.98, .1), (1.12, 1), (1.3, 0)); up = keys(t, (1.25, 0), (1.5, 1)); z = hop(.0, .42, .35) + hop(1.38, .46, .62) + hop(2.0, .42, .34)
    sq = .13 * math.exp(-8 * abs(t - .46)) + .16 * math.exp(-9 * abs(t - 1.32)) + .15 * math.exp(-9 * abs(t - 1.88)) + .1 * math.exp(-9 * abs(t - 2.46)) - (.05 if z > .2 else 0)
    w = sin(t * 9) * .12 * up * math.exp(-max(0, u - 1) * .7); F = 1.15
    B.pose(z=z, sq=sq, nod=keys(t, (.3, 0), (.6, .2), (1.2, .22), (1.45, -.12), (2.6, .02)), tilt=keys(t, (.4, 0), (.8, -.1), (1.2, .06), (1.7, -.1), (2.2, .1), (3, -.05)), look=keys(t, (0, .15), (.5, 0)), L=(.4 + up * 1.95 + w, F * .5 * (1 - up) * keys(t, (.3, 0), (.6, 1))), R=(.4 + up * 1.95 - w, (F * .55 + tap * .55) * (1 - up) * keys(t, (.3, 0), (.6, 1))), happy=t > 1.36, blink=.24 < t < .33, tail=.25 * sin(t * 7) * math.exp(-u * u * .5))
    p = sin(t * 46) * .03 * keys(t, (.6, 0), (1.2, 1), (1.25, 0)); k = .1 * keys(t, (.95, 0), (1.18, 1), (1.27, -1), (1.4, 0)); X.e.rotation_euler = (0, p, 0); X.e.scale = (.92 * (1 + k * .6), .92 * (1 + k * .6), .92 * (1 - k))
    if u > 0: X.lid.location = (1.62 * min(u, .95), .6 * min(u, .95), max(.8 + 5.4 * u - 4.9 * u * u, -.02 + .12)); f = min(u, 1.06); X.lid.rotation_euler = (-.6 * f * 1.5, 2.3 * f if u < 1.06 else 2.4, .7 * f)
    else: X.lid.location = (0, 0, .8 + abs(p) * 1.5); X.lid.rotation_euler = (0, -p, 0)
    if u > .95: X.lid.location = (1.54, .57, .12); X.lid.rotation_euler = (0, .1, .7)
    glow.data.energy = 210 * keys(t, (1.15, 0), (1.32, 1), (2.2, .55), (3.4, .35))
    for e, t0, vx, vy, vz, a, w1, w2, rz in C:
        q = t - t0; vis = q > 0
        for c in e.children: c.hide_render = not vis
        if not vis: continue
        g = 9.2; z0 = .75; x, y, zz = vx * q, -.85 + vy * q, z0 + vz * q - g / 2 * q * q; T = (vz + math.sqrt(vz * vz + 2 * g * (z0 - .2))) / g; R = (a + w1 * q, w2 * q, rz)
        rr = math.hypot(vx * T, vy * T); fl = .16 if rr < 2.1 else .02
        if q > T:   # 바닥에서 한 번 튀고 누워요
            q2 = q - T; h = max(0, 1.7 * q2 - g / 2 * q2 * q2); s2 = min(q2, .37); x, y = vx * (T + s2 * .35), -.85 + vy * (T + s2 * .35); zz = fl + .03 + h; l = sm(0, .37, q2); n = round((a + w1 * T) / pi) * pi; R = ((a + w1 * T) * (1 - l) + n * l, w2 * T * (1 - l), rz)
        e.location = (x, y, zz); e.rotation_euler = R
    for o, t0, x in H: q = t - t0; o.hide_render = q < 0; o.location = (x + .12 * sin(q * 3), -.3, 1.9 + .75 * max(0, q) ** .8); o.scale = (.11 * back(q / .35, 3),) * 3; o.rotation_euler = (0, .2 * sin(q * 2.4), .5 * sin(q * 2.4))
    for o, t0, vx, vy, vz, a, w in CF:
        q = t - t0; o.hide_render = q < 0; d = 1 - math.exp(-1.5 * max(q, 0)); o.location = (vx * d * 1.35, -.85 + vy * d, max(.17, .8 + vz * d / 1.5 * 1.25 - 1.0 * max(q, 0) ** 1.6)); o.rotation_euler = (a + w * min(q, 2), a * 2 + w * .7 * min(q, 2), a)
film('gift', step, 84)
