"""초원 집 하늘을 지나가는 새. 날갯짓 여덟 장을 한 줄로 이어 public/notebook/img/th-bird.webp 로 만들어요. python3 bird.py x"""
from lib import *
import lib, os
from PIL import Image
begin((0, -6, 1.1), (0, 0, 0), 62); light('SUN', (3, -5, 8), 3.2, '#ffeccb', .1); sky([(0, '#ffffff'), (1, '#ffffff')], '#cfe4ff', .9)
W, G, O = mat('#ffffff', .7, sss=.2), mat('#c9d8e6', .7, sss=.2), mat('#f2a13c', .6)
b = empty(); put(ball(), (0, 0, 0), (.62, .3, .27), (0, -.08, 0), W, b); put(ball(), (.58, 0, .13), .22, m=W, par=b); put(cone(), (.86, 0, .1), (.07, .07, .22), (0, 1.62, 0), O, b); put(ball(10), (.68, -.17, .19), .032, m=mat('#2c3440', .3), par=b); put(ball(), (-.68, 0, .03), (.3, .2, .045), (0, .16, 0), G, b)
A = []
for s in (-1, 1): e = empty((.08, s * .16, .1), par=b); put(ball(), (-.02, s * .48, 0), (.27, .52, .045), (0, 0, s * .22), W, e); t = empty((-.02, s * .86, 0), par=e); put(ball(), (-.1, s * .34, 0), (.2, .44, .035), (0, 0, s * .42), G, t); A.append((s, e, t))
S = lib.S; r = S.render; r.engine = 'CYCLES'; S.cycles.samples = 32; S.cycles.use_denoising = True; r.threads_mode = 'FIXED'; r.threads = 1; r.film_transparent = True; r.resolution_x = 120; r.resolution_y = 100; r.image_settings.color_mode = 'RGBA'; S.view_settings.view_transform = 'Standard'
O = os.environ.get('OUT') or os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../public/notebook/img'); os.makedirs('/tmp/fb/bird', exist_ok=True); g = Image.new('RGBA', (960, 100))
for i in range(8):
    p = 2 * pi * i / 8
    for s, e, t in A: e.rotation_euler = (s * (.18 + .62 * cos(p)), 0, 0); t.rotation_euler = (s * .5 * cos(p - 1), 0, 0)
    b.location.z = -.07 * cos(p - .5); r.filepath = f'/tmp/fb/bird/{i}.png'; bpy.ops.render.render(write_still=True); g.paste(Image.open(r.filepath), (i * 120, 0))
g.save(f'{O}/th-bird.webp', quality=88, method=6)
