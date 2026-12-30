"""구운 그림(PNG)을 수첩에 넣을 WebP 두 장(큰 그림, 고르는 화면의 작은 그림)으로 바꿔요. python3 web.py [그림이 있는 폴더]
움직이는 그림은 python3 web.py film lake 처럼 하면 구운 장들(/tmp/fb/th/lake-m)을 반복 영상(mp4, webm)으로 만들어요. ffmpeg 가 필요해요."""
import sys, os
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__)); I = sys.argv[1] if len(sys.argv) > 1 else '/tmp/fb/th'; O = os.environ.get('OUT') or os.path.join(here, '../../../public/notebook/img')
if sys.argv[1:2] == ['film']:
    import subprocess as sp; from move import FPS, SECS
    for n in sys.argv[2:]:
        N = SECS.get(n, 10) * FPS; d = f'/tmp/fb/th/{n}-m'; miss = [i for i in range(N) if not os.path.exists(f'{d}/{i:03d}.png')]; assert not miss, f'아직 굽지 않은 장: {miss}'; O = os.environ.get('OUT') or os.path.join(here, '../../../public/notebook/img')
        src = ['ffmpeg', '-y', '-v', 'error', '-framerate', str(FPS), '-i', f'{d}/%03d.png', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-an']
        J = [sp.Popen(src + ['-c:v', 'libx264', '-preset', 'veryslow', '-crf', '22', '-movflags', '+faststart', f'{O}/th-{n}.mp4']), sp.Popen(src + ['-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '31', '-row-mt', '1', f'{O}/th-{n}.webm'])]; assert not any(j.wait() for j in J)
        print(n, *(f'{os.path.getsize(f"{O}/th-{n}{e}") // 1024}KB' for e in ('.mp4', '.webm')))
    sys.exit()
for n, c in (('lake', .74), ('train', .62), ('coral', .8), ('cafe', .66), ('aurora', .82), ('space', .78)):
    f = f'{I}/{n}.full.png'; f = f if os.path.exists(f) else f'{I}/{n}.png'; g = Image.open(f).convert('RGB'); g.save(f'{O}/th-{n}.webp', quality=88, method=6)
    w = g.height * 16 // 9; x = min(g.width - w, max(0, int(g.width * c - w / 2))); g.crop((x, 0, x + w, g.height)).resize((480, 270), Image.LANCZOS).save(f'{O}/th-{n}-s.webp', quality=84, method=6)
    print(n, g.size, os.path.getsize(f'{O}/th-{n}.webp') // 1024, 'KB')
