"""구운 그림(PNG)을 수첩에 넣을 WebP 두 장(큰 그림, 고르는 화면의 작은 그림)으로 바꿔요. python3 web.py [그림이 있는 폴더]"""
import sys, os
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__)); I = sys.argv[1] if len(sys.argv) > 1 else '/tmp/fb/th'; O = os.environ.get('OUT') or os.path.join(here, '../../../public/notebook/img')
for n, c in (('lake', .74), ('train', .62), ('coral', .8), ('cafe', .66), ('aurora', .82), ('space', .78)):
    f = f'{I}/{n}.full.png'; f = f if os.path.exists(f) else f'{I}/{n}.png'; g = Image.open(f).convert('RGB'); g.save(f'{O}/th-{n}.webp', quality=88, method=6)
    w = g.height * 16 // 9; x = min(g.width - w, max(0, int(g.width * c - w / 2))); g.crop((x, 0, x + w, g.height)).resize((480, 270), Image.LANCZOS).save(f'{O}/th-{n}-s.webp', quality=84, method=6)
    print(n, g.size, os.path.getsize(f'{O}/th-{n}.webp') // 1024, 'KB')
