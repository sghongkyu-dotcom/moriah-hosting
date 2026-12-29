"""구운 장면(/tmp/fb/rw)을 수첩에 넣을 영상(mp4, webm)과 그림(webp)으로 바꿔요. ffmpeg 가 필요해요. python3 web.py [장면 이름들]"""
import sys, os, glob, subprocess as sp
from PIL import Image
I = '/tmp/fb/rw'; O = os.environ.get('OUT') or os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../public/notebook/img/reward'); os.makedirs(O, exist_ok=True)
for n in sys.argv[1:] or ('gift', 'flower', 'garden'):
    F = sorted(glob.glob(f'{I}/{n}/[0-9]*.png')); src = ['ffmpeg', '-y', '-v', 'error', '-framerate', '24', '-i', f'{I}/{n}/%03d.png']; vf = ['-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709']
    sp.run(src + vf + ['-c:v', 'libx264', '-preset', 'veryslow', '-crf', '21', '-movflags', '+faststart', '-an', f'{O}/{n}.mp4'], check=True)
    sp.run(src + vf + ['-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '30', '-row-mt', '1', '-an', f'{O}/{n}.webm'], check=True)
    for k, f in ((0, F[0]), (1, F[-1])): Image.open(f).convert('RGB').save(f'{O}/{n}-{k}.webp', quality=86, method=6)
    print(n, len(F), *(f'{os.path.getsize(f"{O}/{n}{e}") // 1024}KB' for e in ('.mp4', '.webm', '-0.webp', '-1.webp')))
S = Image.new('RGBA', (144 * 6, 144 * 4))
for i in range(24): S.paste(Image.open(f'{I}/ui/c{i:02d}.png'), (i % 6 * 144, i // 6 * 144))
S.save(f'{O}/coin.webp', quality=88, method=6)
for f in glob.glob(f'{I}/ui/[fs]*.png'): Image.open(f).save(f'{O}/{os.path.basename(f)[:-4]}.webp', quality=86, method=6)
