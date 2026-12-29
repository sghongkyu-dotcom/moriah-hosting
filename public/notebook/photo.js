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

/* 사진 맞추기: 얼굴을 한 번 누르면 그 자리가 가운데로 와요. 끌기, 두 손가락, 마우스 휠, 막대와 단추로도 맞춰요 */
const MAX = 5, REST = matchMedia('(prefers-reduced-motion:reduce)');
let dg, im, k, x, y, end, W = 300, run = 0;   // im: 고른 사진, k: 크기, x y: 가운데에 올 자리(사진 기준), W: 화면에서 본 판의 너비
const el = q => dg.querySelector(q), R = () => W * .43, scale = q => R() * 2 / Math.min(im.width, im.height) * q, lim = (v, a, b) => Math.min(b, Math.max(a, v));
function fit() { k = lim(k, 1, MAX); const h = R() / scale(k); x = lim(x, h, im.width - h); y = lim(y, h, im.height - h); }
function paint(c, w, s) { c.fillStyle = '#fff'; c.fillRect(0, 0, w, w); c.imageSmoothingQuality = 'high'; c.drawImage(im, w / 2 - x * s, w / 2 - y * s, im.width * s, im.height * s); }
function show() {
  fit(); const v = el('canvas'), d = Math.min(3, devicePixelRatio || 1); W = v.clientWidth || W; if (v.width !== Math.round(W * d)) v.width = v.height = Math.round(W * d);
  const c = v.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.fillStyle = '#20242c'; c.fillRect(0, 0, W, W); c.imageSmoothingQuality = 'high'; const s = scale(k); c.drawImage(im, W / 2 - x * s, W / 2 - y * s, im.width * s, im.height * s);
  c.fillStyle = '#12161dA6'; c.beginPath(); c.rect(0, 0, W, W); c.arc(W / 2, W / 2, R(), 0, 7); c.fill('evenodd'); c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(W / 2, W / 2, R(), 0, 7); c.stroke();
  el('[type=range]').value = k;
}
/* 부드럽게 옮겨요 */
function go(to) {
  const a = [k, x, y], b = [to.k ?? k, to.x ?? x, to.y ?? y], me = ++run, t0 = performance.now(), n = REST.matches ? 0 : 220;
  const f = t => { if (me !== run || !im) return; const p = n ? lim((t - t0) / n, 0, 1) : 1, e = 1 - (1 - p) ** 3; [k, x, y] = a.map((v, i) => v + (b[i] - v) * e); show(); if (p < 1) requestAnimationFrame(f); }; f(n ? t0 : 0);
}
/* 누른 자리(px, py: 판의 가운데에서 잰 거리)를 그대로 두고 크기만 바꿔요 */
function zoom(q, px = 0, py = 0) { run++; const a = scale(k); q = lim(q, 1, MAX); const b = scale(q); x += px / a - px / b; y += py / a - py / b; k = q; show(); }
const move = (dx, dy) => { run++; const s = scale(k); x -= dx / s; y -= dy / s; show(); };
/* 누른 자리를 가운데로. 사진 끝에 가까우면 가운데에 올 만큼만 키워요 */
function center(px, py) { const s = scale(k), a = lim(x + px / s, 0, im.width), b = lim(y + py / s, 0, im.height), near = Math.min(a, b, im.width - a, im.height - b), need = Math.min(im.width, im.height) / 2 / Math.max(1, near); go({ x: a, y: b, k: Math.max(k, Math.min(need, 2.2)) }); }
const bad = t => { el('.per').textContent = t; if (t) say(t); };
async function load(file) {
  if (!file) return; let b; bad('');
  try { b = await createImageBitmap(file); } catch (_) { return bad('이 사진은 열 수 없어요. JPG나 PNG 사진으로 골라 주세요'); }
  if (!end) return b.close(); im?.close?.(); im = b; run++; k = 1; x = im.width / 2; y = im.height * .42; dg.classList.add('on'); show(); el('[data-p=save]').focus({ preventScroll: true });
}
function turn() { const c = document.createElement('canvas'); c.width = im.height; c.height = im.width; const g = c.getContext('2d'); g.translate(c.width, 0); g.rotate(Math.PI / 2); g.drawImage(im, 0, 0); [x, y] = [im.height - y, x]; im.close?.(); im = c; run++; show(); }
function save() {
  const o = document.createElement('canvas'); o.width = o.height = N; run++; fit(); paint(o.getContext('2d'), N, scale(k) * N / (R() * 2));
  let s = o.toDataURL('image/jpeg', .84); if (s.length > 38000) s = o.toDataURL('image/jpeg', .55); if (!url(s)) return bad('사진을 줄이지 못했어요. 다른 사진으로 골라 주세요'); done(s);
}
const done = v => { const f = end; end = null; run++; im?.close?.(); im = null; if (dg.open) dg.close(); f && f(v); };
function build() {
  dg = document.createElement('dialog'); dg.id = 'pd'; dg.setAttribute('aria-label', '프로필 사진'); document.body.append(dg);
  dg.addEventListener('close', () => end && done());
  const P = new Map(); let down = null, moved = false;   // P: 닿아 있는 손가락
  const on = e => im && e.target === el('canvas'), at = (a, b) => { const r = el('canvas').getBoundingClientRect(); return [a - r.left - r.width / 2, b - r.top - r.height / 2]; };
  dg.addEventListener('pointerdown', e => { if (!on(e) || e.button > 0) return; e.target.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]); if (P.size === 1) { down = [e.clientX, e.clientY]; moved = false; } else moved = true; });
  dg.addEventListener('pointermove', e => {
    const a = P.get(e.pointerId); if (!a || !im) return; const b = [e.clientX, e.clientY];
    if (P.size === 1) { if (!moved && Math.hypot(b[0] - down[0], b[1] - down[1]) < 7) return; moved = true; move(b[0] - a[0], b[1] - a[1]); }
    else if (P.size === 2) { const o = [...P].find(([i]) => i !== e.pointerId)[1], d0 = Math.hypot(a[0] - o[0], a[1] - o[1]), d1 = Math.hypot(b[0] - o[0], b[1] - o[1]); move((b[0] - a[0]) / 2, (b[1] - a[1]) / 2); if (d0 > 8) zoom(k * d1 / d0, ...at((b[0] + o[0]) / 2, (b[1] + o[1]) / 2)); }
    P.set(e.pointerId, b);
  });
  dg.addEventListener('pointerup', e => { if (P.delete(e.pointerId) && !P.size && !moved && im) center(...at(e.clientX, e.clientY)); }); dg.addEventListener('pointercancel', e => P.delete(e.pointerId));
  dg.addEventListener('wheel', e => { if (!on(e)) return; e.preventDefault(); zoom(k * Math.exp(-lim(e.deltaY, -120, 120) / 500), ...at(e.clientX, e.clientY)); }, { passive: false });
  dg.addEventListener('keydown', e => { if (!on(e)) return; const d = { ArrowLeft: [10, 0], ArrowRight: [-10, 0], ArrowUp: [0, 10], ArrowDown: [0, -10] }[e.key], q = { '+': 1.15, '=': 1.15, '-': 1 / 1.15 }[e.key]; if (d || q) { e.preventDefault(); d ? move(...d) : zoom(k * q); } });
  dg.addEventListener('input', e => { if (e.target.type === 'range' && im) zoom(+e.target.value); });
  dg.addEventListener('change', e => { if (e.target.type === 'file') { const f = e.target.files[0]; load(f).then(() => { e.target.value = ''; }); } });
  dg.addEventListener('dragover', e => e.preventDefault()); dg.addEventListener('drop', e => { e.preventDefault(); load(e.dataTransfer.files[0]); });
  dg.addEventListener('click', e => { const p = e.target.closest('[data-p]')?.dataset.p; if (p) ({ save, turn, in: () => go({ k: lim(k * 1.25, 1, MAX) }), out: () => go({ k: lim(k / 1.25, 1, MAX) }), del: () => done(null), x: () => done() })[p](); });
  addEventListener('resize', () => im && show());
}
const I = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
/* 돌려주는 값: 새 사진(글자), null 은 지우기, undefined 는 그만두기 */
export function pick({ title, note, has }) {
  if (!dg) build();
  dg.className = ''; dg.innerHTML = `<div class="phd"><h2>${esc(title)}</h2><button class="px" data-p="x" aria-label="닫기">${I('<path d="M6 6l12 12M18 6L6 18"/>')}</button></div><label class="pdz"><input type="file" accept="image/*">${I('<path d="M4 8h4l2-3h4l2 3h4v11H4z"/><circle cx="12" cy="13" r="3"/>')}<b>사진 고르기</b><span class="s">얼굴이 잘 보이는 사진이 좋아요</span></label>
<div class="pcr"><canvas width="300" height="300" tabindex="0" aria-label="사진. 화살표로 옮기고 더하기와 빼기로 크기를 바꿔요"></canvas><p><b>얼굴을 한 번 눌러 주세요.</b> 누른 곳이 가운데로 와요.</p><div class="pzm"><button data-p="out" aria-label="작게">${I('<path d="M6 12h12"/>')}</button><input type="range" min="1" max="${MAX}" step="any" value="1" aria-label="크기"><button data-p="in" aria-label="크게">${I('<path d="M6 12h12M12 6v12"/>')}</button><button data-p="turn" aria-label="옆으로 돌리기">${I('<path d="M19 12a7 7 0 1 1-2.500-5.400M19 4v4h-4"/>')}</button></div></div>
<p class="per" role="alert"></p><button class="go pgo" data-p="save">이 사진으로 하기</button><div class="pmo"><label class="pfl"><input type="file" accept="image/*"><span>다른 사진 고르기</span></label>${has ? '<button data-p="del">지금 사진 지우기</button>' : ''}</div><p class="s pnt">${esc(note)}</p>`;
  dg.showModal(); const p = new Promise(r => { end = r; }); if (!has) el('.pdz input').click(); return p;   // 아직 사진이 없으면 고르는 창부터 열어요
}
