from kit import *
from move import *
from move import w as MW
c = begin((0, -14, 3.1), (0, 0, 2.2), 23, 11); dof(c, 15, 1.6)
sky([(0, '#3b2a6b'), (.3, '#241f5c'), (.65, '#141a45'), (1, '#0b1030')], '#6a62c8', .28); light('SUN', (7, -6, 6), 3.4, '#fff0dc', .03); light('AREA', (-8, 2, 5), 420, '#8f7bff', 7, (0, 0, 1))
CR = [(U(-12, 13), U(-7, 6), U(.35, 1.25)) for _ in range(46)] + [(-3.0, -2.2, 1.2), (3.4, -3.4, 1.0), (8.6, -1.2, 1.4)]
def f(x, y):
    z = .28 * nz(x * .3, y * .3, 8) + .55 * sm(5, 11, abs(x - 1)) + .03 * nz(x * 2.4, y * 2.4)
    for a, b, r in CR:
        d = ((x - a) ** 2 + (y - b) ** 2) ** .5 / r
        if d < 1.5: z += r * .2 * ((d * d - 1) if d < 1 else 0) + r * .13 * math.exp(-((d - 1.02) / .16) ** 2)
    return z - .2
land(f, -18, 18, -9, 13, 420, 300, mat('#b9b2d8', .95, c2='#d6cfe9', ns=1.6, bump=1.0, bs=38))
land(lambda x, y: -.5 + 3.0 * max(0, 1 - ((y - 16) / 4) ** 2) * (.3 + .7 * abs(nz(x * .17, .4, 2)) + .16 * nz(x * .8, y * .4, 1)), -40, 40, 12, 20, 380, 46, mat('#8d84bd', .95, c2='#a79dd2', ns=1, bump=1, bs=8))
pulse(take(stars, 700, 70, 62, 2, 30, .085, ('#ffffff', '#bcd0ff', '#ffdcae'))[1], .45, (2, 3, 5)); NEB = []
def neb(x, z, w, h, col, k, sd):
    m = D.materials.new('nb'); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; N.clear(); A = lambda t: N.new('ShaderNode' + t); tc = A('TexCoord'); mp = A('Mapping'); mp.inputs[1].default_value = (sd, sd * 2, 0); mp.inputs['Scale'].default_value = (w / h * 1.3, 1.3, 1); no = A('TexNoise'); no.inputs['Detail'].default_value = 9; no.inputs['Roughness'].default_value = .62; no.inputs['Distortion'].default_value = .7
    L.new(tc.outputs['Object'], mp.inputs[0]); L.new(mp.outputs[0], no.inputs['Vector']); le = A('VectorMath'); le.operation = 'DISTANCE'; le.inputs[1].default_value = (.5, .5, 0); L.new(tc.outputs['Object'], le.inputs[0]); fo = A('MapRange'); fo.interpolation_type = 'SMOOTHERSTEP'; fo.inputs[1].default_value = .5; fo.inputs[2].default_value = .05; L.new(le.outputs[1], fo.inputs[0]); cl = A('MapRange'); cl.interpolation_type = 'SMOOTHSTEP'; cl.inputs[1].default_value = .4; cl.inputs[2].default_value = .72; L.new(no.outputs[0], cl.inputs[0]); mu = A('Math'); mu.operation = 'MULTIPLY'; L.new(fo.outputs[0], mu.inputs[0]); L.new(cl.outputs[0], mu.inputs[1])
    e = A('Emission'); e.inputs[0].default_value = lin(col); e.inputs[1].default_value = k; t = A('BsdfTransparent'); x_ = A('MixShader'); L.new(mu.outputs[0], x_.inputs[0]); L.new(t.outputs[0], x_.inputs[1]); L.new(e.outputs[0], x_.inputs[2]); o = A('OutputMaterial'); L.new(x_.outputs[0], o.inputs[0]); NEB.append(m); q = land(lambda a, b: 0, 0, 1, 0, 1, 1, 1, m); q.location = (x - w / 2, 64 + sd, z - h / 2); q.rotation_euler = (pi / 2, 0, 0); q.scale = (w, h, 1); q.visible_shadow = False; [setattr(p, 'use_smooth', False) for p in q.data.polygons]
neb(-20, 13, 80, 26, '#8f5cf5', 1.0, 1); neb(4, 11, 76, 24, '#3f8df0', .9, 2); neb(28, 13, 66, 24, '#e85fa6', .9, 3); neb(-2, 15, 60, 14, '#ffb3d9', .55, 4.4)
PL = []
def planet(x, y, z, r, bands, ring=None, tilt=.4, storm=None):
    e = empty((x, y, z), r, (.42, tilt, 0)); m = D.materials.new('pl'); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; tc = N.new('ShaderNodeTexCoord'); no = N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 2.6; no.inputs['Detail'].default_value = 6; mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.7, .7, 3); sp = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], mp.inputs[0]); L.new(mp.outputs[0], no.inputs['Vector']); L.new(tc.outputs['Object'], sp.inputs[0]); PL.append((e, m, tc, mp))
    a = N.new('ShaderNodeMath'); a.operation = 'MULTIPLY_ADD'; a.inputs[1].default_value = .16; L.new(no.outputs[0], a.inputs[0]); L.new(sp.outputs[2], a.inputs[2]); q = N.new('ShaderNodeMapRange'); q.inputs[1].default_value = -.95; q.inputs[2].default_value = 1.05; L.new(a.outputs[0], q.inputs[0]); R = N.new('ShaderNodeValToRGB')
    while len(R.color_ramp.elements) < len(bands): R.color_ramp.elements.new(.5)
    for i, (E, c0) in enumerate(zip(R.color_ramp.elements, bands)): E.position = i / (len(bands) - 1); E.color = lin(c0)
    R.color_ramp.interpolation = 'B_SPLINE'; L.new(q.outputs[0], R.inputs[0]); b = N['Principled BSDF']; b.inputs['Roughness'].default_value = .7; L.new(R.outputs[0], b.inputs['Base Color']); put(ball(96), (0, 0, 0), 1, m=m, par=e).visible_shadow = False
    if ring:
        for i, (r0, r1, c0, al) in enumerate(ring): put(lathe(('ring', r0, r1), [(r0, -.004), (r1, -.004), (r1, .004), (r0, .004), (r0, -.004)], 160), (0, 0, 0), 1, m=mat(c0, .8, alpha=al), par=e).visible_shadow = False
    return e
planet(4.6, 14, 4.5, 1.75, ['#c96f52', '#e89a68', '#f7d3a0', '#e08a5c', '#fbe3b8', '#d97b57', '#f2b57e', '#fbe0b0', '#c97a5c'], [(1.35, 1.52, '#f5d9b0', .75), (1.55, 1.86, '#e0a98a', .9), (1.9, 2.02, '#fff0d2', .55), (2.06, 2.22, '#c98fa8', .6)], .42)
planet(14.2, 18, 5.3, 1.1, ['#2f7fc4', '#4fa8e0', '#8fd6f0', '#3f92d2', '#a9e6f4', '#2f7fc4']); planet(-2.2, 24, 6.2, .7, ['#e86a96', '#f59ab8', '#ffd0dc', '#e87aa4'], None, .2); planet(10.2, 26, 7.2, .7, ['#6fc8a0', '#a6e6b8', '#4fae8c'])
# 로켓
def rocket(x, y, z, s, rot):
    e = empty((x, y, z), s, rot); P = lambda me, l, sc, m, r=(0, 0, 0): put(me, l, sc, r, m, e); Wh = mat('#fff7ee', .3, coat=.8); Rd = mat('#f0563f', .35, coat=.8)
    P(lathe('rk', [(0, 0), (.3, 0), (.42, .35), (.48, .8), (.45, 1.3), (.36, 1.68)], 64), (0, 0, 0), 1, Wh); P(lathe('nose', [(.365, 1.66), (.28, 1.95), (.15, 2.2), (0, 2.36)], 64), (0, 0, 0), 1, Rd); P(lathe('bd', [(.44, .42), (.465, .43), (.475, .52), (.455, .53)], 64), (0, 0, 0), 1, Rd); P(lathe('noz', [(.2, 0), (.28, -.2), (.25, -.2), (.16, 0)], 40), (0, 0, 0), 1, mat('#6b6f86', .3, metal=.9))
    for zc, r in ((1.2, .17), (.78, .12)): P(lathe('por', [(.75, 0), (1, .1), (1, .25), (.8, .3), (.75, .2)], 40), (0, -.43 if zc > 1 else -.45, zc), (r, r, .22), mat('#c9a35a', .3, metal=.9), (pi / 2, 0, 0)); P(ball(24), (0, -.42 if zc > 1 else -.45, zc), (r * .8, .05, r * .8), mat('#7fd3f0', .1, .5, coat=1))
    for k in range(3): a = -pi / 2 + .5 + k * 2 * pi / 3; q = P(petal(1.1, .95, .0, .0, 1.4), (cos(a) * .36, sin(a) * .36, .62), 1, Rd, (0, 0, 0)); q.rotation_euler = Matrix.Rotation(a - pi / 2, 3, 'Z').to_euler(); q.rotation_euler = (Matrix.Rotation(a - pi / 2, 3, 'Z') @ Matrix.Rotation(-1.0, 3, 'X') @ Matrix.Rotation(pi / 2, 3, 'Y')).to_euler(); q.scale = (1.0, 1, 1); so = q.modifiers.new('s', 'SOLIDIFY'); so.thickness = .06
    return e
rocket(8.9, 1.2, f(8.9, 1.2) + .42, 1.12, (0, .05, .2)); [put(cone(.6, 12), (8.9 + cos(a) * .5, 1.2 + sin(a) * .5, f(8.9, 1.2) + .2), (.04, .04, .7), (sin(a) * .5, -cos(a) * .5, 0), mat('#8a8fa8', .3, metal=.9)) for a in (0.4, 2.5, 4.6)]
# 우주 친구와 깃발
def astro(x, y, s, rz, wave=1):
    e = empty((x, y, f(x, y)), s, (0, 0, rz)); W = mat('#fbf7ff', .55, sss=.15, bump=.25, bs=20); G = mat('#8f9ac4', .5); O = mat('#ff8a4a', .5); P = lambda me, l, sc, m, r=(0, 0, 0): put(me, l, sc, r, m, e)
    P(blob(1, .03), (0, 0, .72), (.34, .27, .38), W); P(ball(48), (0, 0, 1.33), (.42, .4, .39), W); P(ball(48), (0, -.12, 1.33), (.335, .31, .28), mat('#2a3568', .06, coat=1, metal=.4)); P(lathe('vis', [(1, -.05), (1.08, 0), (1, .05), (.95, 0), (1, -.05)], 64), (0, -.2, 1.33), (.33, .28, .7), O, (pi / 2, 0, 0)); P(box(.15), (0, .3, .82), (.48, .24, .6), G); P(box(.1), (0, -.26, .74), (.26, .06, .17), G); [P(ball(12), (-.07 + i * .07, -.3, .76), .022, mat(k, .4, 2)) for i, k in enumerate(('#ff6a5c', '#ffd84f', '#6fe09a'))]
    for sg in (-1, 1): tube([(sg * .14, 0, .5), (sg * .17, 0, .3), (sg * .17, -.02, .14)], .13, W).parent = e; P(blob(1, .03), (sg * .17, -.06, .08), (.15, .21, .1), O); hi = wave and sg > 0; T = [(sg * .28, 0, .95), (sg * .52, -.06, .92 if hi else .8), (sg * .62, -.08, 1.24 if hi else .6)]; tube(T, .095, W).parent = e; P(ball(16), T[2], .115, O); P(ball(16), (sg * .42, 0, 1.33), (.06, .12, .12), G)
    return e
Q = take(astro, 5.2, -.6, 1.0, -.15)[1]
x, y = 6.5, -.7; z = f(x, y); put(cone(1, 10), (x, y, z + .75), (.022, .022, 1.5), m=mat('#d9dcf0', .3, metal=.8)); o = land(lambda a, b: 0, 0, 1, 0, 1, 24, 10, mat('#ffcf4a', .6, sss=.2)); o.location = (x, y, z + .98); o.rotation_euler = (pi / 2, 0, 0); o.scale = (.82, .5, 1)
for v in o.data.vertices: v.co.z = .05 * sin(v.co.x * 8)
FLAG = o
put(blob(0, .02), (x + .41, y - .06, z + 1.23), (.13, .02, .13), m=mat('#ffffff', .6)); DOT = lib.OB[-1]
# 탐사차
RV = len(lib.OB); e = empty((2.4, 1.0, f(2.4, 1.0) + .1), 1.05, (0, 0, .3)); P = lambda me, l, sc, m, r=(0, 0, 0): put(me, l, sc, r, m, e); P(box(.12), (0, 0, .45), (1.3, .75, .26), mat('#f2f0fa', .4, coat=.6)); P(box(.05), (0, 0, .63), (1.4, .85, .05), mat('#3a4f9c', .2, coat=1)); [P(box(0), (-.6 + i * .2, 0, .66), (.015, .85, .01), mat('#c9d3ff', .4)) for i in range(7)]
for a in (-.48, 0, .48): [P(lathe('whl', [(.1, -.09), (.2, -.09), (.23, -.05), (.23, .05), (.2, .09), (.1, .09)], 36), (a, sg * .47, .2), 1, mat('#4a4f6e', .7, bump=1), (pi / 2, 0, 0)) for sg in (-1, 1)]
P(cone(1, 10), (.42, 0, .95), (.03, .03, .55), mat('#c9cde0', .3, metal=.8)); P(box(.2), (.42, -.02, 1.28), (.34, .2, .2), mat('#ff8a4a', .4)); [P(ball(16), (.42 + q, -.13, 1.29), .06, mat('#15203f', .1, coat=1)) for q in (-.08, .08)]; P(lathe('dish', [(0, 0), (.15, .03), (.28, .12), (.27, .13), (.14, .05), (0, .02)], 40), (-.4, 0, .85), 1, mat('#ffffff', .4), (.6, -.3, 0)); P(cone(1, 8), (-.4, .02, .74), (.02, .02, .25), mat('#c9cde0', .3, metal=.8)); ROV = lib.OB[RV:]
for i in range(260): y = U(-8, 6); x = U(-1, 1) * (3 + (y + 14) * .8); r = .03 + .2 * rnd.random() ** 4; put(blob(i % 6, .35, 1.6, 3), (x, y, f(x, y) + r * .2), (r * U(1, 1.5), r, r * .8), (0, 0, U(0, 6)), mat(('#9d95c4', '#c9c1e4', '#7f77ab')[i % 3], .95, bump=1.2, bs=25))
for i, (x, y, s) in enumerate([(-6.4, 1.5, .8), (-5.7, 2.0, .5), (10.4, -.6, .9), (3.0, 3.6, .7), (-1.2, 3.4, .5), (11.2, .3, .6), (6.9, 3.4, .8)]): [put(cone(0, 6), (x + U(-.3, .3) * s, y + U(-.2, .2) * s, f(x, y) + .3 * s), (.12 * s, .12 * s, U(.6, 1.2) * s), (U(-.4, .4), U(-.4, .4), U(0, 3)), mat(('#7fe0ff', '#c99bff', '#ff9fd0')[i % 3], .1, .55, sss=.3, coat=1)) for _ in range(6)]
def alive():
    turn(Q[17:19], (.28, 0, .95), 'Y', lambda t: -(.12 + .3 * sin(2 * pi * 9 * t)) * once(t, .15, .6) ** .5); floaty(Q[0], (0, 0, .045), (.02, .03, .05), 2)   # 우주인이 손을 흔들어요
    h, dy = FLAG.data, DOT.location.copy(); X0 = [v.co.x for v in h.vertices]
    def flag(t):
        g = lambda x: .085 * x ** .7 * sin(x * 8 - 2 * pi * 4 * t) if x > 0 else 0
        for v, x_ in zip(h.vertices, X0): v.co.z = g(x_)
        h.update(); DOT.location = dy + Vector((0, -g(.5) + .05 * sin(4), 0))
    MV.append(flag); r = ROV[0]; l0 = r.location.copy(); a0 = r.rotation_euler[2]
    def drive(t): d = .42 * MW(t, 1); x_, y_ = l0.x - d * cos(a0), l0.y - d * sin(a0); r.location = (x_, y_, f(x_, y_) + .1); r.rotation_euler = (.015 * MW(t, 3), .02 * MW(t, 2), a0)
    MV.append(drive); cam = [o for o in ROV if o.parent and o.location.z > 1.2]; turn(cam, (.42, 0, 1.2), 'Z', lambda t: .5 * MW(t, 1, 1.2) + .12 * MW(t, 3))
    for i, (e_, m, tc, mp) in enumerate(PL):   # 행성: 90도마다 같은 무늬라 10초에 90도만 돌아도 이어져요
        n = m.node_tree.nodes; l = m.node_tree.links
        def M(op, a, b=None):
            q = n.new('ShaderNodeMath'); q.operation = op
            for s_, v in ((0, a), (1, b)):
                if v is not None: (setattr(q.inputs[s_], 'default_value', v) if isinstance(v, (int, float)) else l.new(v, q.inputs[s_]))
            return q
        sp = n.new('ShaderNodeSeparateXYZ'); l.new(tc.outputs['Object'], sp.inputs[0]); an = M('ADD', M('MULTIPLY', M('ARCTAN2', sp.outputs[1], sp.outputs[0]).outputs[0], 4).outputs[0], 0.); cb = n.new('ShaderNodeCombineXYZ'); l.new(M('MULTIPLY', M('COSINE', an.outputs[0]).outputs[0], .5).outputs[0], cb.inputs[0]); l.new(M('MULTIPLY', M('SINE', an.outputs[0]).outputs[0], .5).outputs[0], cb.inputs[1]); l.new(sp.outputs[2], cb.inputs[2]); l.new(cb.outputs[0], mp.inputs[0])
        MV.append(lambda t, q=an.inputs[1]: setattr(q, 'default_value', -2 * pi * t)); floaty(e_, (.06, 0, .07), (.02, .03, 0), 1, i * 1.6)
    for m in NEB: flow(m, .06)
    glow([mat(k, .1, .55, sss=.3, coat=1) for k in ('#7fe0ff', '#c99bff', '#ff9fd0')], .6)
if 'm' in sys.argv[2:]: alive(); film('space'); sys.exit()
render('space', view='Standard', look='None')
