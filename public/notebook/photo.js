/* 프로필 사진: 고르고, 얼굴이 보이게 맞추고, 작게(240px) 줄여요.
   이 기기에서 새 그림으로 다시 그리기 때문에 원본 파일과 촬영 장소 같은 정보는 올라가지 않아요.
   저장하는 곳과 볼 수 있는 사람은 database.rules.json 의 tn/pic(학생), tn/face(선생님)에 있어요 */
import { esc, say } from './notebook.js';

const N = 240, OK = /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/, made = new Map();
/* 저장된 글자를 화면에서 쓰는 짧은 주소로 바꿔요. 사진이 아니면 쓰지 않아요 */
export function url(s) {
  if (typeof s !== 'string' || s.length > 40000 || !OK.test(s)) return '';
  if (!made.has(s)) try { made.set(s, URL.createObjectURL(new Blob([Uint8Array.from(atob(s.slice(23)), c => c.charCodeAt(0))], { type: 'image/jpeg' }))); } catch (_) { return ''; }
  return made.get(s);
}

let dg, im, k, x, y, end;   // im: 고른 사진, k: 크기, x y: 가운데에 올 자리
const cv = () => dg.querySelector('canvas'), z0 = () => N / Math.min(im.width, im.height);
function show() {
  const c = cv().getContext('2d'), s = z0() * k, h = N / s / 2; x = Math.min(im.width - h, Math.max(h, x)); y = Math.min(im.height - h, Math.max(h, y));
  c.fillStyle = '#fff'; c.fillRect(0, 0, N, N); c.imageSmoothingQuality = 'high'; c.drawImage(im, N / 2 - x * s, N / 2 - y * s, im.width * s, im.height * s);
}
const done = v => { const f = end; end = null; im?.close?.(); im = null; if (dg.open) dg.close(); f && f(v); };
/* 돌려주는 값: 새 사진(글자), null 은 지우기, undefined 는 그만두기 */
export function pick({ title, note, has }) {
  if (!dg) {
    dg = document.createElement('dialog'); dg.id = 'pd'; dg.setAttribute('aria-label', '프로필 사진'); document.body.append(dg);
    dg.addEventListener('close', () => end && done()); let at = null; const by = (dx, dy) => { const s = z0() * k; x -= dx / s; y -= dy / s; show(); };
    dg.addEventListener('pointerdown', e => { if (e.target === cv() && im) { at = [e.clientX, e.clientY]; e.target.setPointerCapture(e.pointerId); } });
    dg.addEventListener('pointermove', e => { if (!at || !im) return; const r = N / cv().clientWidth; by((e.clientX - at[0]) * r, (e.clientY - at[1]) * r); at = [e.clientX, e.clientY]; });
    ['pointerup', 'pointercancel'].forEach(n => dg.addEventListener(n, () => { at = null; }));
    dg.addEventListener('keydown', e => { const d = { ArrowLeft: [8, 0], ArrowRight: [-8, 0], ArrowUp: [0, 8], ArrowDown: [0, -8] }[e.key]; if (d && im && e.target === cv()) { e.preventDefault(); by(...d); } });
    dg.addEventListener('input', e => { if (e.target.type === 'range' && im) { k = +e.target.value; show(); } });
    dg.addEventListener('change', async e => {
      if (e.target.type !== 'file' || !e.target.files[0]) return; let b;
      try { b = await createImageBitmap(e.target.files[0]); } catch (_) { return say('이 사진은 열 수 없어요. JPG나 PNG 사진으로 골라 주세요'); }
      if (!end) return b.close(); im?.close?.(); im = b; k = 1; x = im.width / 2; y = im.height * .42; dg.classList.add('on'); dg.querySelector('[type=range]').value = 1; show(); dg.querySelector('[data-p=save]').focus();
    });
    dg.addEventListener('click', e => {
      const p = e.target.closest('[data-p]')?.dataset.p; if (!p) return; if (p !== 'save') return done(p === 'del' ? null : undefined);
      let s = cv().toDataURL('image/jpeg', .84); if (s.length > 38000) s = cv().toDataURL('image/jpeg', .55); if (!url(s)) return say('사진을 줄이지 못했어요. 다른 사진으로 골라 주세요'); done(s);
    });
  }
  dg.className = ''; dg.innerHTML = `<h2>${esc(title)}</h2><p class="s">${esc(note)}</p><div class="pcr"><canvas width="${N}" height="${N}" tabindex="0" aria-label="사진을 끌어서 자리를 맞춰요"></canvas><p class="s">사진을 끌어서 얼굴을 가운데에 맞춰 주세요.</p><label><span class="s">크기</span><input type="range" min="1" max="4" step=".02" value="1"></label></div><div class="act"><button class="go" data-p="save">이 사진으로 하기</button><label class="pfl"><input type="file" accept="image/*"><span>사진 고르기</span></label>${has ? '<button data-p="del">사진 지우기</button>' : ''}<button data-p="x">닫기</button></div>`;
  dg.showModal(); return new Promise(r => { end = r; });
}
