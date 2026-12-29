"""심방 보상: 물을 주면 싹이 트고 큰 꽃이 피어요. 꽃 가운데에 달란트가 들어 있어요."""
from bear import *
from bear import _h
cam = begin((0, -10.2, 2.9), (0, 0, 1.66), 71); dof(cam, 10.2, 1.1)
sky([(0, '#fff2d6'), (.3, '#ffd6d6'), (.65, '#ffb9d4'), (1, '#c3a6f0')], '#fff0ee', .62)
studio(2.3, '#ffe6bd', '#ffc4a0', 2.2)
hill = lambda x, y: 1.0 * sm(2.5, 9, y) + .3 * sin(x * .6 + 2) * sm(2.5, 6, y) - .06
land(hill, -14, 14, -9, 16, 70, 70, mat('#b9d489', .85, c2='#9cc67c', ns=1.2, bump=.3, bs=14))
put(ball(48), (-2.5, 13, 3.4), 1.15, m=mat('#fff0b8', 1, 2.6))
for x, z, s in ((-1.2, 5.9, .5), (3.2, 5.0, .7), (-4.6, 5.2, .6)): cloud(x, 11.5, z, s, mat('#fff0f2', .9, .3, .2))
house(2.35, 5.4, hill(2.35, 5.4) - .05, .95, -.35, wall='#fff3e0', roof=('#a78bd8', '#8f73c6'), door='#d98a5c')
for x, y, s in ((-3.3, 5.6, 1.0), (4.6, 6.6, 1.1), (-1.5, 8, .8)): tree(x, y, hill(x, y), s, ('#ffb3c6', '#ffc9d6', '#f59ab4'))
for i in range(44):   # 라벤더와 데이지 꽃밭
    x, y = U(-4.2, 4.2), U(.9, 4.4)
    if abs(x) > 1.0 or y > 2.2: (lavender if i % 3 else daisy)(x, y, hill(x, y) - .03, U(.55, .9))
for i in range(16):
    x = (-1) ** i * U(2.1, 3.1); y = U(-2.6, .4); (cosmos if i % 2 else daisy)(x, y, hill(x, y) - .02, U(.25, .5), .13)
put(lathe('stage', [(0, 0), (1.95, 0), (2.07, -.05), (2.11, -.14), (2.11, -.5)], 96), (0, 0, .14), 1, m=mat('#fff7ee', .55, coat=.2))
B = Bear((-.82, .15, .14), 1.95)
PX = .72; put(lathe('pot', [(0, .3), (.3, .3), (.36, .1), (.4, .12), (.47, .52), (.53, .52), (.55, .56), (.55, .66), (.52, .69), (.46, .69), (.44, .6), (0, .6)], 64), (PX, -.35, .04), 1.0, m=mat('#6fc3bd', .4, coat=.6))
put(_h(), (PX, -.76, .37), (.13, .07, .13), (-.2, 0, 0), mat('#fff6e6', .5, coat=.3)); put(blob(2, .12, 3), (PX, -.35, .62), (.44, .44, .07), m=mat('#7a4c34', .95, bump=1, bs=30))
F = Bloom((PX, -.35, .64), 1.18, .62, '#ff86a4', '#ffc2d0', 10); glow = light('POINT', (PX, -.95, 1.9), 0, '#ffd27a', .3)
# 물뿌리개 (오른팔에 들어요)
can = empty((0, 0, 0)); K = mat('#ffc84d', .35, coat=.6); put(lathe('can', [(0, 0), (.2, 0), (.22, .02), (.19, .32), (.17, .34), (0, .34)], 48), (0, 0, 0), 1, m=K, par=can)
for o in (tube([(.17, 0, .08), (.32, 0, .16), (.42, 0, .36)], .035, K), tube([(-.18, 0, .28), (-.36, 0, .3), (-.34, 0, .08), (-.19, 0, .06)], .024, K, 10)): o.parent = can
put(cone(.5, 32), (.44, 0, .4), (.09, .09, .07), (0, .5 + pi, 0), mat('#f0a93a', .4), can)
lib.rnd.seed(3); T1 = 1.45
DR = [(put(ball(12), sc=(.022, .022, .032), m=mat('#a8e2ff', .05, .35, coat=1)), .5 + i * .02, U(-.13, .13), U(-.1, .1)) for i in range(38)]
C = []
for i in range(20): a = i * 2.4; v = U(.5, 1.7); C.append((coin(r=U(.13, .17)), T1 + .42 + i * .028, cos(a) * v, -.5 + sin(a) * v * .55, U(2.6, 5.0), U(0, 6), U(5, 10) * (1 if i % 2 else -1), U(-3, 3), U(0, 6)))
H = [(heart((0, 0, 0), .1, c), t, x, y, s) for c, t, x, y, s in (('#ff6f86', 1.75, -.25, -.7, .15), ('#ff8fa8', 1.95, 1.45, -.4, .12), ('#ffb84a', 2.1, .2, -.6, .1), ('#ff6f86', 2.25, -1.6, -.2, .12), ('#ff8fa8', 2.4, 1.0, -.7, .09))]
P = [(put(petal(1, .75, .5, .25), sc=U(.07, .11), m=mat(('#ffc2d0', '#ff9db6', '#ffffff')[i % 3], .5, .05, .3)), U(0, 6), U(-2.6, 2.6), U(-1.6, 1.2), T1 + U(.1, .8), U(.5, 1)) for i in range(40)]
def step(t):
    u = t - T1; hop = lambda a, d, h: h * 4 * ((t - a) / d) * (1 - (t - a) / d) if a < t < a + d else 0
    z = hop(1.72, .42, .42) + hop(2.2, .38, .22); up = keys(t, (1.62, 0), (1.85, 1)); pour = keys(t, (.15, 0), (.42, 1), (1.12, 1), (1.4, 0)); sq = .14 * math.exp(-9 * abs(t - 1.68)) + .13 * math.exp(-9 * abs(t - 2.16)) + .09 * math.exp(-9 * abs(t - 2.6)) + .02 * sin(t * 5)
    w = sin(t * 9) * .1 * up * math.exp(-max(0, u - 1) * .7)
    B.pose(z=z, sq=sq, turn=.42 - .22 * up, lean=.07 * pour, nod=keys(t, (.1, 0), (.5, .16), (1.0, .14), (1.7, -.16), (2.7, -.04)), tilt=keys(t, (.3, 0), (.8, .1), (1.5, -.08), (2.0, .12), (2.6, -.02), (3.4, .1)), look=keys(t, (.1, -.3), (.4, .15), (1.6, .1), (2.8, -.12)), L=(.42 + up * 1.85 + w, .25 * pour), R=(.35 + .1 * pour + up * 1.6 - w, (.55 + 1.55 * pour) * (1 - up)), happy=t > 1.62, blink=.05 < t < .13 or .92 < t < 1.0, tail=.2 * sin(t * 6) * up)
    bpy.context.view_layer.update(); p = B.arm[1].matrix_world @ Vector((0, -.02, -.27)); a = keys(t, (1.35, 0), (1.62, 1)); rx, rz = .62 * pour, -.12 + a * .6
    h = Matrix.Rotation(rz, 3, 'Z') @ Matrix.Rotation(rx, 3, 'Y') @ Vector((-.35, .02, .19)); can.location = (p - h).lerp(Vector((-.6, -1.1, .14)), a); can.location.z = max(.14, can.location.z); can.rotation_euler = (0, rx, rz)
    F.pose(keys(t, (.72, 0), (1.05, .28), (1.35, .55), (1.75, 1)) + .05 * math.exp(-6 * max(0, t - 1.75)) * sin(max(0, t - 1.75) * 14), max(0, min(1, (t - 1.4) / .8)), .05 * sin(t * 3.2) * min(1, t / 1.5)); glow.data.energy = 70 * keys(t, (1.5, 0), (1.9, 1), (2.8, .5))
    bpy.context.view_layer.update(); TIP = can.matrix_world @ Vector((.46, 0, .43))
    for o, t0, x, y in DR: q = t - t0; o.hide_render = not 0 < q < .42; o.location = (TIP.x + x * .5 + .3 * q, TIP.y + y * .5, TIP.z - .2 * q - 5.5 * q * q)
    for e, t0, vx, vy, vz, a, w1, w2, rz in C:
        q = t - t0; vis = q > 0
        for c in e.children: c.hide_render = not vis
        if not vis: continue
        g = 9.2; z0 = 1.85; x, y, zz = PX + vx * q, -.6 + vy * q, z0 + vz * q - g / 2 * q * q; T = (vz + math.sqrt(vz * vz + 2 * g * (z0 - .2))) / g; R = (a + w1 * q, w2 * q, rz); X, Y = PX + vx * T, -.6 + vy * T; fl = .16 if math.hypot(X, Y) < 1.95 else .0
        if q > T: q2 = q - T; h = max(0, 1.6 * q2 - g / 2 * q2 * q2); s2 = min(q2, .35); x, y = X + vx * s2 * .3, Y + vy * s2 * .3; zz = fl + .03 + h; l = sm(0, .35, q2); n = round((a + w1 * T) / pi) * pi; R = ((a + w1 * T) * (1 - l) + n * l, w2 * T * (1 - l), rz)
        e.location = (x, y, zz); e.rotation_euler = R
    for o, t0, x, y, s in H: q = t - t0; o.hide_render = q < 0; o.location = (x + .12 * sin(q * 3), y, 2.35 + .7 * max(0, q) ** .8); o.scale = (s * max(.01, back(q / .35, 3)),) * 3; o.rotation_euler = (0, .2 * sin(q * 2.4), .5 * sin(q * 2.4))
    for o, a, x, y, t0, k in P:
        q = t - t0; o.hide_render = q < 0; d = 1 - math.exp(-2 * max(0, q)); o.location = (PX + (x - PX) * d + .15 * sin(q * 3 + a), -.4 + y * d, max(.16, 1.9 + 1.7 * k * d - .6 * max(q, 0) ** 1.4)); o.rotation_euler = (a + q * 2 * k, a * 2 + q * 1.5, a)
film('flower', step, 84)
