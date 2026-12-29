"""화면 위로 쏟아지는 달란트(24장)와 돌봄 정원의 새싹, 꽃 그림. 배경은 투명해요"""
from bear import *
cam = begin((0, -10, 0), (0, 0, 0), 50); cam.data.type = 'ORTHO'; cam.data.ortho_scale = 2.16
sky([(0, '#fff0d8'), (1, '#dfeaff')], '#ffe2b0', .62); light('SUN', (-4, -5, 7), 2.2, '#fff0d6', .1)
for p, e, z in (((-5, -5, 3), 420, 3), ((1.5, -8, 6), 420, 2.4), ((6, -3, -1), 260, 2.4), ((-2, -6, -6), 120, 3), ((0, 5, 5), 260, 3)): light('AREA', p, e, '#fff6e6', z)
s = lib.S; r = s.render; s.cycles.device = 'CPU'; r.engine = 'CYCLES'; s.cycles.samples = 40; s.cycles.use_denoising = True; r.film_transparent = True; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; s.view_settings.view_transform = 'Khronos PBR Neutral'; os.makedirs('/tmp/fb/rw/ui', exist_ok=True)
def shot(n, w): r.resolution_x = r.resolution_y = w; r.filepath = f'/tmp/fb/rw/ui/{n}.png'; bpy.ops.render.render(write_still=True)
p = empty(rot=(pi / 2, 0, 0)); q = empty(par=p); c = coin(r=.98, par=q)
for o, k in zip(c.children, ('#ffd452', '#fff0a6', '#ffe27a')): o.material_slots[0].material = mat(k, .19, .05, metal=1)
for i in range(24) if 'c' not in sys.argv else (0, 3, 14): q.rotation_euler = (0, 2 * pi * i / 24, 0); p.rotation_euler = (pi / 2 + .16, 0, 0); shot(f'c{i:02d}', 144)
for o in [p, q, c, *c.children]: o.hide_render = True
for k, (a, b) in enumerate((('#ff86a4', '#ffc2d0'), ('#ffc24a', '#ffe9a8'), ('#8fa8ff', '#d3dcff'), ('#ff9c6e', '#ffd8c0'), ('#bf8ff2', '#ead6ff'))):
    f = Bloom((0, 0, -1), 1.02, .78, a, b, 8, medal=False); f.pose(1, 1, 0, 1.18); shot(f'f{k}', 128)
    for o in [f.e, *f.e.children_recursive]: o.hide_render = True
e = empty((0, 0, -.72)); tube([(0, 0, -.72), (.02, 0, -.3), (0, 0, .05)], .05, mat('#6db75a', .5))
for g in (-1, 1): put(petal(1, .55, .6, .2), (0, 0, .0), .62, (.62, 0, -g * 1.1), mat('#7cc566', .5, sss=.2, c2='#a4dc84', ns=4))
put(egg(.5, .3, .16), (0, 0, -.78), 1, m=mat('#8a5a40', .95, bump=.6, bs=20)); shot('s', 128)
