"""구운 장면(/tmp/fb/op)과 친구들(/tmp/fb/kid)을 그림판(public/notebook/img/op/*.webp)으로 모아요. python3 web.py"""
import glob, os
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); O = os.path.join(H, '../../../public/notebook/img/op'); os.makedirs(O, exist_ok=True)
def sheet(n, F, s, cols):
    S = Image.new('RGBA', (cols * s, -(-len(F) // cols) * s))
    for i, f in enumerate(F): S.paste(Image.open(f).convert('RGBA').resize((s, s), Image.LANCZOS), (i % cols * s, i // cols * s))
    S.save(f'{O}/{n}.webp', quality=74, alpha_quality=70, method=6); print(n, len(F), S.size, os.path.getsize(f'{O}/{n}.webp') // 1024, 'KB')
for n in ('book', 'cocoa', 'doze', 'scarf'): sheet(n, sorted(glob.glob(f'/tmp/fb/op/{n}/*.png')), 400, 8)
sheet('kids', [f'/tmp/fb/kid/{p}{k}.png' for k in (17, 10, 9, 11, 14) for p in 'auw'], 260, 3)   # 한 줄에 한 친구: 선 모습, 손 든 모습 둘
