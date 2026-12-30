"""산호 바다 멀리 지나가는 고래. public/notebook/img/th-whale.webp 로 만들어요. python3 whale.py x"""
from lib import *
import lib, os
from PIL import Image, ImageFilter
begin((0, -9, .2), (0, 0, 0), 50); light('SUN', (1, -2, 9), 2.6, '#dff9ff', .2); sky([(0, '#ffffff'), (1, '#ffffff')], '#5fc6e6', .7)
B = mat('#2c74a8', .8, c2='#3a86b8', ns=1.2); W = mat('#9ed4e6', .8)
def body(b):
    N = 40; R = []
    for i in range(N + 1): t = i / N; r = .78 * max(0.004, sin(pi * t ** .62)) ** .75 * (1 - .28 * t); z = .28 * sm(.55, 1, t); R.append([b.verts.new((2.6 - 5 * t, r * cos(a) * .85, z + r * sin(a) * (.95 if sin(a) > 0 else .8))) for a in [2 * pi * k / 40 for k in range(40)]])
    for p, q in zip(R, R[1:]):
        for k in range(40): b.faces.new((p[k], q[k], q[(k + 1) % 40], p[(k + 1) % 40]))
put(mesh('w', body), (0, 0, 0), 1, m=B); put(ball(40), (.95, -.02, -.24), (1.42, .6, .46), m=W)
for s in (-1, 1): put(ball(), (-2.62, s * .42, .36), (.34, .5, .06), (0, .25, s * .55), B); put(ball(), (.75, s * .75, -.45), (.62, .2, .06), (s * .5, .35, s * .5), B)
put(ball(), (-.95, 0, .5), (.26, .05, .14), (0, .3, 0), B); put(ball(12), (1.75, -.57, .02), .05, m=mat('#112233', .4))
S = lib.S; r = S.render; r.engine = 'CYCLES'; S.cycles.samples = 32; S.cycles.use_denoising = True; r.threads_mode = 'FIXED'; r.threads = 1; r.film_transparent = True; r.resolution_x = 520; r.resolution_y = 200; r.image_settings.color_mode = 'RGBA'; S.view_settings.view_transform = 'Standard'; r.filepath = '/tmp/fb/whale.png'; bpy.ops.render.render(write_still=True)
O = os.environ.get('OUT') or os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../public/notebook/img'); g = Image.open(r.filepath).convert('RGBa').filter(ImageFilter.GaussianBlur(1.6)).convert('RGBA'); g.save(f'{O}/th-whale.webp', quality=84, method=6)
