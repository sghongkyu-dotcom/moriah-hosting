"""수첩 테마 풍경: 찰흙으로 빚은 것 같은 작은 세상을 Blender(Cycles)로 구워요."""
import bpy, bmesh, sys, random, math, sys
from math import sin, cos, pi, radians
from mathutils import Vector, noise, Matrix
rnd = random.Random(7); U = rnd.uniform
import itertools, time; CT = itertools.count(); T0 = time.time()
def nm(): return 'n%d' % next(CT)
D = bpy.data; S = None; MT = {}; ME = {}; OB = []; KID = {}; LT = []   # OB 놓은 순서대로 모든 물건, KID 묶음에 딸린 물건
def lin(h):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c) + (1,)
def begin(cam=(0, -14, 2.2), look=(0, 0, 1.9), lens=35, seed=7):
    global S; bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; MT.clear(); ME.clear(); rnd.seed(seed)
    c = D.objects.new('cam', D.cameras.new('cam')); S.collection.objects.link(c); S.camera = c; c.location = cam; c.data.lens = lens
    c.rotation_euler = (Vector(look) - Vector(cam)).to_track_quat('-Z', 'Y').to_euler(); c.data.clip_end = 2000; return c
def dof(c, dist, f): c.data.dof.use_dof = True; c.data.dof.focus_distance = dist; c.data.dof.aperture_fstop = f
def sky(stops, fill, k=1.0, lo=-.06, hi=.32):
    """카메라에는 그러데이션 하늘, 물체에는 부드러운 빛"""
    w = D.worlds.new('w'); S.world = w; w.use_nodes = True; n = w.node_tree.nodes; l = w.node_tree.links; n.clear()
    tc = n.new('ShaderNodeTexCoord'); sp = n.new('ShaderNodeSeparateXYZ'); mr = n.new('ShaderNodeMapRange'); mr.inputs[1].default_value = lo; mr.inputs[2].default_value = hi; r = n.new('ShaderNodeValToRGB')
    while len(r.color_ramp.elements) < len(stops): r.color_ramp.elements.new(.5)
    for e, (p, c) in zip(r.color_ramp.elements, stops): e.position = p; e.color = lin(c)
    a = n.new('ShaderNodeBackground'); b = n.new('ShaderNodeBackground'); b.inputs[0].default_value = lin(fill); b.inputs[1].default_value = k; m = n.new('ShaderNodeMixShader'); lp = n.new('ShaderNodeLightPath'); o = n.new('ShaderNodeOutputWorld')
    l.new(tc.outputs['Generated'], sp.inputs[0]); l.new(sp.outputs[2], mr.inputs[0]); l.new(mr.outputs[0], r.inputs[0]); l.new(r.outputs[0], a.inputs[0]); l.new(lp.outputs['Is Camera Ray'], m.inputs[0]); l.new(b.outputs[0], m.inputs[1]); l.new(a.outputs[0], m.inputs[2]); l.new(m.outputs[0], o.inputs[0])
def light(kind, loc, power, col='#ffffff', size=1, look=(0, 0, 0)):
    d = D.lights.new('l', kind); d.energy = power; d.color = lin(col)[:3]
    if kind == 'SUN': d.angle = size
    elif kind == 'AREA': d.size = size
    else: d.shadow_soft_size = size
    o = D.objects.new('l', d); S.collection.objects.link(o); o.location = loc; LT.append(o); o.rotation_euler = (Vector(look) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
def mat(c, rough=.62, em=0, sss=0, c2=None, ns=3, bump=0, bs=40, metal=0, trans=0, alpha=1, coat=0):
    k = (c, rough, em, sss, c2, ns, bump, bs, metal, trans, alpha, coat)
    if k in MT: return MT[k]
    m = D.materials.new('m'); m.use_nodes = True; n = m.node_tree.nodes; l = m.node_tree.links; b = n['Principled BSDF']; I = b.inputs
    I['Base Color'].default_value = lin(c); I['Roughness'].default_value = rough; I['Metallic'].default_value = metal; I['Transmission Weight'].default_value = trans; I['Alpha'].default_value = alpha; I['Coat Weight'].default_value = coat
    if sss: I['Subsurface Weight'].default_value = sss; I['Subsurface Radius'].default_value = (.3, .2, .1); I['Subsurface Scale'].default_value = .15
    if em: I['Emission Color'].default_value = lin(c); I['Emission Strength'].default_value = em
    if c2 or bump: g = n.new('ShaderNodeNewGeometry')
    if c2:
        t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = ns; t.inputs['Detail'].default_value = 5; r = n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .36; r.color_ramp.elements[1].position = .64; r.color_ramp.elements[0].color = lin(c); r.color_ramp.elements[1].color = lin(c2)
        l.new(g.outputs['Position'], t.inputs['Vector']); l.new(t.outputs[0], r.inputs[0]); l.new(r.outputs[0], I['Base Color'])
        if em: l.new(r.outputs[0], I['Emission Color'])
    if bump:
        t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = bs; t.inputs['Detail'].default_value = 4; q = n.new('ShaderNodeBump'); q.inputs['Strength'].default_value = bump; q.inputs['Distance'].default_value = .02
        l.new(g.outputs['Position'], t.inputs['Vector']); l.new(t.outputs[0], q.inputs['Height']); l.new(q.outputs[0], I['Normal'])
    MT[k] = m; return m
def mesh(key, f, smooth=True):
    if key in ME: return ME[key]
    b = bmesh.new(); f(b); m = D.meshes.new(str(key)); b.to_mesh(m); b.free()
    if smooth: m.polygons.foreach_set('use_smooth', [True] * len(m.polygons))
    ME[key] = m; return m
def put(me, loc=(0, 0, 0), sc=1, rot=(0, 0, 0), m=None, par=None):
    """같은 모양을 여러 번 놓아도 가벼워요. 색은 물건마다 따로"""
    o = D.objects.new(nm(), me); S.collection.objects.link(o); o.location = loc; o.scale = (sc,) * 3 if isinstance(sc, (int, float)) else sc; o.rotation_euler = rot
    if not me.materials: me.materials.append(None)
    if m: o.material_slots[0].link = 'OBJECT'; o.material_slots[0].material = m
    if par: o.parent = par; KID.setdefault(par.name, []).append(o)
    OB.append(o); return o
def empty(loc=(0, 0, 0), sc=1, rot=(0, 0, 0), par=None):
    o = D.objects.new(nm(), None); S.collection.objects.link(o); o.location = loc; o.scale = (sc,) * 3; o.rotation_euler = rot
    if par: o.parent = par
    OB.append(o); return o
def ball(seg=24): return mesh(('ball', seg), lambda b: bmesh.ops.create_uvsphere(b, u_segments=seg, v_segments=seg // 2, radius=1))
def blob(v=0, amp=.18, f=1.4, sub=4):
    def g(b):
        bmesh.ops.create_icosphere(b, subdivisions=sub, radius=1)
        for x in b.verts: x.co *= 1 + amp * noise.noise(x.co * f + Vector((v * 9.1, v * 3.3, 0)))
    return mesh(('blob', v, amp, f, sub), g)
def cone(r2=0, seg=32): return mesh(('cone', r2, seg), lambda b: bmesh.ops.create_cone(b, cap_ends=True, segments=seg, radius1=1, radius2=r2, depth=1))
def box(bev=.06):
    def g(b):
        bmesh.ops.create_cube(b, size=1)
        if bev: bmesh.ops.bevel(b, geom=b.edges[:] + b.verts[:], offset=bev, segments=3, profile=.5, affect='EDGES')
    return mesh(('box', bev), g)
def lathe(key, pts, seg=40):
    def g(b):
        R = [[b.verts.new((r * cos(2 * pi * i / seg), r * sin(2 * pi * i / seg), z)) for i in range(seg)] for r, z in pts]
        for p, q in zip(R, R[1:]):
            for i in range(seg): b.faces.new((p[i], p[(i + 1) % seg], q[(i + 1) % seg], q[i]))
        bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-5); bmesh.ops.recalc_face_normals(b, faces=b.faces)
    return mesh(key, g)
def tube(pts, r, m, res=6, taper=None, cyclic=False):
    c = D.curves.new(nm(), 'CURVE'); c.dimensions = '3D'; c.bevel_depth = 1; c.bevel_resolution = 4; c.use_fill_caps = True; s = c.splines.new('NURBS'); s.points.add(len(pts) - 1); s.order_u = min(4, len(pts)); s.use_endpoint_u = True; s.use_cyclic_u = cyclic; s.resolution_u = res
    for i, (p, q) in enumerate(zip(s.points, pts)): p.co = (*q, 1); p.radius = r * (1 + (taper - 1) * i / (len(pts) - 1)) if taper is not None else r
    c.materials.append(m); o = D.objects.new(nm(), c); S.collection.objects.link(o); OB.append(o); return o
def land(f, x0, x1, y0, y1, nx, ny, m, flat=False):
    b = bmesh.new(); V = [[b.verts.new((x0 + (x1 - x0) * i / nx, y0 + (y1 - y0) * j / ny, f(x0 + (x1 - x0) * i / nx, y0 + (y1 - y0) * j / ny))) for i in range(nx + 1)] for j in range(ny + 1)]
    for j in range(ny):
        for i in range(nx): b.faces.new((V[j][i], V[j][i + 1], V[j + 1][i + 1], V[j + 1][i]))
    me = D.meshes.new('land'); b.to_mesh(me); b.free()
    if not flat: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    me.materials.append(m); o = D.objects.new('land', me); S.collection.objects.link(o); return o
def nz(x, y, s=0): return noise.noise(Vector((x, y, s)))
def petal(l, w, curl=.3, cup=.2, tip=.5, n=8):
    """꽃잎 하나: 살짝 휘고 오목해요"""
    def g(b):
        R = []
        for i in range(n + 1):
            t = i / n; h = w * (sin(pi * min(1, t ** tip * .93 + .02)) ** .8) * .5 + w * .04; R.append([b.verts.new((h * u, l * t * cos(curl * t), l * sin(curl * t) * t + cup * abs(u) ** 2 * w)) for u in (-1, -.6, -.2, .2, .6, 1)])
        for p, q in zip(R, R[1:]):
            for k in range(5): b.faces.new((p[k], p[k + 1], q[k + 1], q[k]))
    return mesh(('petal', l, w, curl, cup, tip), g)
def cloud(x, y, z, s=1, m=None, n=9, flat=.62):
    m = m or mat('#ffffff', .9, .36, .2)
    for i in range(n): a = (i / (n - 1) - .5) * 2; r = s * (.62 - .34 * a * a) * U(.82, 1.12); put(blob(i % 5, .1, 1.8), (x + a * s * 1.75, y + U(-.3, .3) * s, z + r * .45 + U(0, .16) * s), (r * 1.1, r * .8, r * flat * 1.15), (0, 0, U(0, 6)), m).visible_shadow = False
def rgb_mix(a, b, t): x, y = [[int(h[i:i+2], 16) for i in (1, 3, 5)] for h in (a, b)]; return '#' + ''.join('%02x' % round(p + (q - p) * t) for p, q in zip(x, y))
def render(name, w=2400, h=560, spp=48, expo=0, look='AgX - Medium High Contrast', view='AgX', glow=0):
    print('빚기', round(time.time() - T0), '초', len(S.collection.objects)); a = sys.argv; q = 'q' in a[2:]
    if 'b' in a[2:]: return
    if q: w, h, spp = w // 2, h // 2, 24
    r = S.render; r.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = spp; S.cycles.use_denoising = True; S.cycles.denoiser = 'OPENIMAGEDENOISE'; S.cycles.max_bounces = 6; S.cycles.transparent_max_bounces = 16; S.cycles.caustics_reflective = S.cycles.caustics_refractive = False; S.cycles.sample_clamp_indirect = 4
    r.resolution_x = w; r.resolution_y = h; r.image_settings.file_format = 'PNG'; S.view_settings.view_transform = view
    try: S.view_settings.look = look
    except TypeError: pass
    S.view_settings.exposure = expo; __import__('os').makedirs('/tmp/fb/th', exist_ok=True); r.filepath = f'/tmp/fb/th/{name}.png'; bpy.ops.render.render(write_still=True); print('굽기 끝', round(time.time() - T0), '초')

def curtain(pts, h, stops, k, n=220, rays=9, base=0):
    """빛 커튼: 아래는 진하고 위로 갈수록 사라져요 (오로라, 물속 햇살)"""
    b = bmesh.new(); uv = b.loops.layers.uv.new('u'); V = []
    for i in range(n + 1):
        t = i / n * (len(pts) - 1); a = min(int(t), len(pts) - 2); q = t - a; q = q * q * (3 - 2 * q); x, y = [pts[a][c] + (pts[a + 1][c] - pts[a][c]) * q for c in (0, 1)]; z = pts[a][2] + (pts[a + 1][2] - pts[a][2]) * q; V.append([b.verts.new((x, y, z + h * j / 6)) for j in range(7)])
    for i in range(n):
        for j in range(6):
            f = b.faces.new((V[i][j], V[i + 1][j], V[i + 1][j + 1], V[i][j + 1]))
            for l, (u, v) in zip(f.loops, ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))): l[uv].uv = (u / n, v / 6)
    me = D.meshes.new(nm()); b.to_mesh(me); b.free(); m = D.materials.new('cur'); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; N.clear()
    tc = N.new('ShaderNodeUVMap'); sp = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs[0], sp.inputs[0]); r = N.new('ShaderNodeValToRGB')
    while len(r.color_ramp.elements) < len(stops): r.color_ramp.elements.new(.5)
    for e, (p, c, a) in zip(r.color_ramp.elements, stops): e.position = p; e.color = lin(c)[:3] + (a,)
    L.new(sp.outputs[1], r.inputs[0]); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (rays * 3, .25, 1); L.new(tc.outputs[0], mp.inputs[0]); t = N.new('ShaderNodeTexNoise'); t.inputs['Detail'].default_value = 3; L.new(mp.outputs[0], t.inputs['Vector']); q = N.new('ShaderNodeMapRange'); q.inputs[1].default_value = .3; q.inputs[2].default_value = .72; q.inputs[3].default_value = .15; L.new(t.outputs[0], q.inputs[0])
    ed = N.new('ShaderNodeValToRGB'); E = ed.color_ramp.elements; E.new(.1); E.new(.9); [setattr(e, 'color', (v, v, v, 1)) for e, v in zip(E, (0, 1, 1, 0))]; L.new(sp.outputs[0], ed.inputs[0])
    A = N.new('ShaderNodeMath'); A.operation = 'MULTIPLY'; L.new(r.outputs[1], A.inputs[0]); L.new(q.outputs[0], A.inputs[1]); B = N.new('ShaderNodeMath'); B.operation = 'MULTIPLY'; L.new(A.outputs[0], B.inputs[0]); L.new(ed.outputs[0], B.inputs[1])
    em = N.new('ShaderNodeEmission'); em.inputs[1].default_value = k; L.new(r.outputs[0], em.inputs[0]); tr = N.new('ShaderNodeBsdfTransparent'); mx = N.new('ShaderNodeMixShader'); L.new(B.outputs[0], mx.inputs[0]); L.new(tr.outputs[0], mx.inputs[1]); L.new(em.outputs[0], mx.inputs[2]); o = N.new('ShaderNodeOutputMaterial'); L.new(mx.outputs[0], o.inputs[0])
    me.materials.append(m); o = D.objects.new(nm(), me); S.collection.objects.link(o); o.visible_shadow = False; return o
def stars(n, y, x, z0, z1, s=.05, cs=('#ffffff', '#cfe0ff', '#ffe9c4')):
    for i in range(n): put(ball(8), (U(-x, x), y, z0 + (z1 - z0) * rnd.random() ** .8), s * (.35 + rnd.random() ** 4 * 1.3), m=mat(cs[i % 3], 1, 2.5 if i % 4 else 5))
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(max(0, min(1, (x - a) / (b - a))))
