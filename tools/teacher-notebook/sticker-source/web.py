"""구운 그림(/tmp/fb/stk)에 스티커처럼 흰 테두리를 두르고 public/notebook/diary/stk/ 에 모아요. python3 web.py"""
import glob, os
from PIL import Image, ImageFilter, ImageChops
I = '/tmp/fb/stk'; O = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../public/notebook/diary/stk'); os.makedirs(O, exist_ok=True); L = {}; total = 0
for f in sorted(glob.glob(I + '/*.png')):
    n = os.path.basename(f)[:-4]; m = Image.open(f).convert('RGBA'); key = n.startswith('k-')
    if key:   # 키링은 고리가 가운데 오도록 좌우를 똑같이 잘라요
        a = m.getchannel('A').point(lambda v: 255 if v > 12 else 0).getbbox(); r = max(m.width / 2 - a[0], a[2] - m.width / 2); m = m.crop((int(m.width / 2 - r), a[1], int(m.width / 2 + r), a[3])); s = .75
    elif n.startswith('t-'): s = .8
    else:
        g = 11; P = Image.new('RGBA', (m.width + 48, m.height + 48)); P.paste(m, (24, 24)); a = P.getchannel('A').point(lambda v: 255 if v > 70 else 0)
        a = a.filter(ImageFilter.GaussianBlur(3)).point(lambda v: 255 if v > 90 else 0)   # 털끝처럼 가는 것은 매끈하게
        b = a
        for _ in range(3): b = b.filter(ImageFilter.MaxFilter(2 * (g // 3) + 1)).filter(ImageFilter.GaussianBlur(2.4)).point(lambda v: 255 if v > 110 else 0)
        b = b.filter(ImageFilter.GaussianBlur(1.1)); W = Image.new('RGBA', P.size, '#fffdf8'); W.putalpha(b); m = Image.alpha_composite(W, P); m.putalpha(ImageChops.lighter(b, Image.eval(P.getchannel('A'), lambda v: v if v > 200 else 0))); m = m.crop(m.getchannel('A').getbbox()); s = 300 / max(m.size) if max(m.size) > 300 else 1
    m = m.resize((round(m.width * s), round(m.height * s)), Image.LANCZOS)
    if not key:   # 종이에 붙은 느낌의 옅은 그림자
        P = Image.new('RGBA', (m.width + 14, m.height + 14)); P.paste(m, (7, 5)); a = ImageChops.offset(P.getchannel('A'), 1, 3).filter(ImageFilter.GaussianBlur(2.6)); W = Image.new('RGBA', P.size, '#4a2c14'); W.putalpha(a.point(lambda v: int(v * .36))); m = Image.alpha_composite(W, P)
    m.save(f'{O}/{n}.webp', quality=84, alpha_quality=88, method=6); L[n] = m.size; total += os.path.getsize(f'{O}/{n}.webp')
open(O + '/size.js', 'w').write('/* sticker-source/web.py 가 만들어요. 그림의 가로와 세로 */\nconst STK={' + ','.join(f"'{k}':[{w},{h}]" for k, (w, h) in L.items()) + '}\n'); print(len(L), '장', total // 1024, 'KB')
