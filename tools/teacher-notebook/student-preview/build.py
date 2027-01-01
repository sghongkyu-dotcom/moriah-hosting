"""모리아수첩(학생 다이어리) 미리보기 묶음. 실제 사이트와 데이터베이스에 닿지 않는 가상 자료예요.
python3 build.py /tmp/student  →  그 폴더를 그대로 열거나(작은 서버 필요) Artifact 로 올려요."""
import pathlib, shutil, sys
here = pathlib.Path(__file__).resolve().parent; nb = here.parents[2] / 'public/notebook'; out = pathlib.Path(sys.argv[1])
shutil.rmtree(out, ignore_errors=True)
shutil.copytree(nb / 'diary', out / 'diary', ignore=shutil.ignore_patterns('*.md', '*.txt'))
(out / 'img').mkdir()
for f in ['th-lake.webp', 'b17.webp', 'f17.webp']: shutil.copy(nb / 'img' / f, out / 'img' / f)
shutil.copy(here / 'index.html', out / 'index.html')
shutil.copy(nb / 'kid-core.js', out / 'kid-core.js')
