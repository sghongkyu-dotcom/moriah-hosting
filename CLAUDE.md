# 작업 안내

사용자는 개발자가 아니에요. 쉬운 한국어로 짧게 답해 주세요. 배경은 README.md에 있어요.

- 이 저장소의 `main`이 최신 원본이에요. 사용자 컴퓨터의 "MORIAH HALL 메타버스" 폴더나 PLAY*.html은 더 오래됐을 수 있으니, 그 파일로 덮어쓰지 마세요.
- `main` push는 곧 실제 사이트 배포예요. 브랜치와 PR로 작업하고, 합치기 전에 사용자에게 확인하세요.
- `push.bat`, `claude_publish.bat`, `deploy.bat`, `relogin.bat`은 폴더 내용을 확인 없이 GitHub나 실제 사이트에 올려요. 사용자가 요청할 때만 쓰세요.
- 공개 저장소예요. 비밀번호, 개인정보, 실제 이름이 들어간 파일이나 캡처를 커밋하지 마세요.

## tools/

- `teacher-notebook/build.py`: `draft.html`에서 `public/notebook/index.html`과 `notebook.js`를 만들어요. 두 파일을 직접 고쳤다면 다시 실행할 때 덮어써요. `demo.html`(체험판 화면)과 `hybrid.html`도 함께 만들어져요. `cloud.js`, `demo.js`(체험판), `setup.js`(초기 세팅), `cal.js`(캘린더), `care.js`(부장·간사 돌봄), `team.js`(부장·간사의 선생님 관리와 반 이름), `serve.js`(사역교사 수첩. 사역교사는 회원 자료에 교사 `r:'t'`로 있고 반 번호 없이 `c`가 ‘사역교사’예요. 확인은 `setup.js`의 `isMin`), `photo.js`(프로필 사진 고르기, 맞추기, 줄이기), `today.js`와 `today.css`(교사, 부장, 교육위원회의 오늘 화면과 메뉴, 교사의 컨디션, 부장 화면의 기도 부탁), `themes.js`(풍경 테마), `hybrid.js`(교사 화면만 보는 미리보기 `hybrid.html`), `scene.js`(캘린더 배경 그림), `reward.js`와 `reward.css`(출결과 심방의 달란트 보상: 고마운 말, 금액, 횟수, 움직임), `design.js`는 직접 고치는 파일이에요. 학생 프로필 카드와 고치기 창은 `tools/teacher-notebook/profile-card.js`를 고치고 `build.py`를 실행하세요.
- `public/notebook/diary/`: 3D 다이어리(담임교사, 사역교사, 부장·간사, 교육위원회). 대시보드와 다이어리 가운데 편한 쪽을 쓰고, 어느 쪽에서 적어도 결과가 같아야 해요. `public/notebook/diary.js`가 역할마다 볼 수 있는 것만 골라 보내 주고, 다이어리에서 적은 것은 `diary-write.js`가 대시보드의 단추와 적는 칸(`care.js`, `cal.js`의 `pen`, `serve.js`의 `put`)으로 저장해요. 다이어리는 데이터베이스를 직접 읽거나 쓰지 않아요. 승인과 명단, 프로필, 공과 같은 관리는 대시보드에만 있어요. 먼저 열 화면은 `profile/<uid>/nv`(`d`면 다이어리)에 적어요. 속지는 `journal.js`(교사와 넘기기), `roles.js`(사역교사, 부장, 교육위원회), 모양은 `paper.css`(속지)와 `desk.css`, 3D는 `scene.js`, `cover.js`, `pages.js`예요. 세워 든 휴대폰(폭 600 미만)에서는 `journal.js`의 `layout`이 종이 길이(`PH`)를 화면에 맞게 늘리고, `paper.css`의 `.tall`이 글자와 단추를 키워요. 부장·간사 첫 장의 단체사진과 사역교사 첫 장의 내 사진은 `roles.js`에 있고, 그 기기에만 보관해요(서버로 보내지 않아요). 모두 직접 고치는 파일이에요. 꾸미기는 `stickers.js`(스티커 서랍, 붙이고 옮기고 떼기)와 `keyring.js`(줄에 매단 키링의 흔들림)예요. 붙인 자리는 쪽 크기를 1000으로 본 숫자이고, 그 기기와 `profile/<uid>/ds`에 함께 보관해요(그림 이름과 자리만 들어가요). 휴대폰 표지의 아래쪽 창은 `scene.js`의 `fold`로 접고 펴고, 접은 상태는 그 기기에 기억해요. 표지의 끈 자국과 주름은 `scene.js`의 `relax`, 도톰한 속지 옆면과 색인은 `drawPad`예요. `lib/`는 외부 자료예요. 시험은 `tests/diary.cjs`(에뮬레이터 없이)와 `tests/diary-live.cjs`(권한, 에뮬레이터 필요), 사역교사는 `tests/serve.cjs`, 두 화면의 결과가 같은지는 `tests/same.cjs t`(m, h, c)(둘 다 에뮬레이터 필요)예요.
- `teacher-notebook/character-source/`: 수첩 캐릭터 그림의 3D 원본.
- `teacher-notebook/cover-source/`: 수첩 표지 사진(`public/notebook/img/nb-*.webp`)을 굽는 도구. 그림은 `public/notebook/design.js`에 있어요.
- `teacher-notebook/theme-source/`: 풍경 테마 그림(`public/notebook/img/th-*.webp`)을 3D로 빚어 굽는 도구. `pip install bpy` 뒤 이 폴더에서 `python3 lake.py x`(확인용 작은 그림은 `x q`)로 `/tmp/fb/th/`에 굽고, `python3 web.py`로 WebP를 만들어요. 그림 속 물건이 움직이는 반복 영상은 `python3 lake.py x m`으로 굽고(200장, 35분쯤. `train.py`는 400장) `python3 web.py film lake`로 `th-lake.mp4`, `th-lake.webm`을 만들어요. 움직이는 세기는 테마마다의 `.py`와 `move.py`에 있고, 작은 그림으로 몇 장만 볼 때는 `python3 lake.py x m q f=0,50,100`이에요. 가끔 지나가는 새는 `python3 bird.py x`, 고래는 `python3 whale.py x`.
- `teacher-notebook/opening-source/`: 수첩을 여는 동안 나오는 장면 다섯 가지. 움직임과 모양은 `opening.js`, `opening.css`를 고치고 `build.py`를 실행하세요. 곰이 그림은 `pip install bpy` 뒤 `python3 opening.py book`(cocoa, doze, scarf)로 굽고, 친구들은 `character-source`에서 `node shoot.cjs a17,u17,w17,a10,u10,w10,a9,u9,w9,a11,u11,w11,a14,u14,w14 280 32 /tmp/fb/kid`로 구운 뒤 `python3 web.py`로 `public/notebook/img/op/`에 모아요. 주소 뒤에 `?op=doze`처럼 붙이면 그 장면만 볼 수 있어요.
- `teacher-notebook/sticker-source/`: 다이어리 스티커와 키링 그림(`public/notebook/diary/stk/`). `pip install bpy` 뒤 `python3 bake.py`(3D 그림, 15분쯤. `python3 bake.py q sheep`이면 작게 하나만), `node words.cjs`(글자와 테이프), `python3 web.py`(흰 테두리를 두르고 WebP로) 순서예요. 새 그림은 `diary/stickers.js`의 `SHELF`와 `SAID`에도 이름을 넣으세요.
- `teacher-notebook/reward-source/`: 달란트 보상 장면(`public/notebook/img/reward/`)을 3D로 빚어 굽는 도구. `pip install bpy` 뒤 이 폴더에서 `python3 gift.py`(출결), `flower.py`(심방), `garden.py`(우리 반 모두), `coins.py`(달란트와 꽃 그림)를 돌리고 `python3 web.py`로 영상을 만들어요. 한 장면에 30분쯤 걸려요. 모습만 볼 때는 `python3 gift.py q 6 84 26`처럼 작게 몇 장만 구워요.
- `teacher-notebook/tests/`: 수첩과 게임 로그인 시험. Playwright, Firebase 에뮬레이터(인증 9099, 데이터베이스 9000)와 `tests/node_modules/firebase`가 필요해요. `rules.test.cjs`는 `/tmp/fb/emu/rules.json`을 읽으니, 그 자리에 `database.rules.json`을 복사해 두세요.
- `icons/`: 앱 아이콘 원본. 작업 폴더로 `/tmp/ic`를 써요.
- `lighting331/`: 미리 구운 조명(`public/assets/gi331.bin`)을 만드는 Windows용 도구. 여기로 옮긴 뒤에는 실행해 보지 않았어요.
