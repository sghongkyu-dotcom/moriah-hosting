/* 사역교사 수첩: 반을 맡지 않고 찬양, 간식, 안내 같은 일로 섬기는 선생님의 개인 수첩 (대시보드)
   회원 자료에는 교사(r: 't')로 있고, 반 번호(k) 없이 반 이름 자리에 ‘사역교사’라고 적혀 있어요. 그래서 권한 규칙은 담임교사와 같아요.
   적은 글(S.my)은 마음 기록과 함께 나만 읽는 tn/mood 에 저장해요. 부장님도 담당교역자님도 볼 수 없어요.
   S.my = { v 올해의 말씀, g 다짐, d [맡은 일], l [{ i, t 할 일, on }], p [{ i, d 날짜, m 기도 제목, ok 응답받은 날 }] } */
import { $, esc, say, TODAY } from './notebook.js';

export const DUTY = ['찬양', '반주', '간식', '안내', '방송', '새 친구 맞이', '행정', '차량'];
const MAX = { d: 8, l: 30, p: 40 }, str = (v, n) => typeof v === 'string' ? v.slice(0, n) : '', arr = v => Array.isArray(v) ? v : [];
export const tidy = o => ({ v: str(o?.v, 100), g: str(o?.g, 100), d: arr(o?.d).map(x => str(x, 12)).filter(Boolean).slice(0, MAX.d), l: arr(o?.l).filter(x => x?.t).slice(0, MAX.l).map(x => ({ i: str(x.i, 20), t: str(x.t, 40), on: x.on ? 1 : 0 })), p: arr(o?.p).filter(x => x?.m).slice(0, MAX.p).map(x => ({ i: str(x.i, 20), d: str(x.d, 10), m: str(x.m, 100), ok: str(x.ok, 10) })) });
export const MNAV = [['home', '오늘'], ['mserve', '섬김'], ['mpray', '기도'], ['cal', '캘린더'], ['all', '전체']], MPAGE = { mserve: '섬김', mpray: '기도 제목', all: '전체' };
export const SHELL = `<div class="w" id="mhome"><div class="ygrid"><article class="card ya" id="mv"></article><article class="card" id="ml"></article><article class="card" id="mp"></article><article class="card"><div class="yt"><h2>다가오는 일정</h2><button data-y="cal">달력 보기</button></div><div class="soon" data-soon hidden></div><p class="s yno">2주 안에 적어 둔 일정이 없어요.</p></article></div></div><div class="w" id="mserve"><div class="card" id="md"></div><div class="card" id="mt"></div></div><div class="w" id="mpray"><div class="card" id="mq"></div></div>`;

let A, edit = false;
const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5), md = d => `${+d.slice(5, 7)}월 ${+d.slice(8)}일`, my = () => A.S.my;
/* 다시 그려도 적던 글과 커서는 그대로 둬요 */
function put(box, h) {
  const old = [...box.querySelectorAll('input, textarea')].map(e => [e.id, e.value, e.defaultValue]), f = box.contains(document.activeElement) ? document.activeElement : null, key = f?.id || f?.dataset.y, at = f && 'selectionStart' in f ? f.selectionStart : null;
  box.innerHTML = h; old.forEach(([i, v, d]) => { if (v !== d && $(i)) $(i).value = v; });
  const n = key && [...box.querySelectorAll('[id], [data-y]')].find(e => (e.id || e.dataset.y) === key); if (n) { n.focus({ preventScroll: true }); if (at != null && n.setSelectionRange) n.setSelectionRange(at, at); }
}
const todo = L => L.map(x => `<div class="mr"><button class="yd ${x.on ? 'on' : ''}" data-y="mck:${x.i}" aria-pressed="${!!x.on}"><i>${x.on ? '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l5 5 9-11"/></svg>' : ''}</i><span><b>${esc(x.t)}</b></span></button><button class="mx" data-y="mdel:${x.i}" aria-label="${esc(x.t)} 지우기">지우기</button></div>`).join('');
const add = (f, i, n, ph, max, b) => `<form class="mf" data-mf="${f}"><input id="${i}" maxlength="${max}" aria-label="${n}" placeholder="${ph}"><button>${b}</button></form>`;
const LOCK = '<p class="s">새 권한 규칙을 게시한 뒤에 적을 수 있어요.</p>';

export function serve(a, t) {
  A = a; ['mhome', 'mserve', 'mpray'].forEach(k => { $(k).hidden = k !== (t === 'home' ? 'mhome' : t); });
  const m = my(); if (!m) { ['mv', 'ml', 'mp', 'md', 'mt', 'mq'].forEach(k => { $(k).innerHTML = LOCK; }); return; }
  const left = m.l.filter(x => !x.on), pray = m.p.filter(x => !x.ok), done = m.p.filter(x => x.ok);
  put($('mv'), edit || !(m.v || m.g) ? `<h2>올해의 말씀과 다짐</h2><p class="s">나만 볼 수 있어요. 3D 다이어리 첫 장에도 나와요.</p><form data-mf="v"><label class="fld"><b>올해의 말씀</b><textarea id="mvv" rows="2" maxlength="100" placeholder="마음에 품을 말씀을 적어요">${esc(m.v)}</textarea></label><label class="fld"><b>나의 다짐</b><textarea id="mvg" rows="2" maxlength="100" placeholder="예: 먼저 웃으며 인사하기">${esc(m.g)}</textarea></label><div class="act" style="margin-top:14px"><button class="go">적어 두기</button>${m.v || m.g ? '<button type="button" data-y="mstop">그만두기</button>' : ''}</div></form>`
    : `<div class="yt"><h2>올해의 말씀과 다짐</h2><button data-y="medit">고치기</button></div>${m.v ? `<blockquote class="mvq">${esc(m.v)}</blockquote>` : ''}${m.g ? `<p class="mvg"><b>나의 다짐</b>${esc(m.g)}</p>` : ''}${m.d.length ? `<p class="mtags">${m.d.map(x => `<span class="tag">${esc(x)}</span>`).join('')}</p>` : ''}`);
  put($('ml'), `<div class="yt"><h2>섬김 할 일</h2><button data-y="mserve">모두 보기</button></div>${todo(left.slice(0, 5)) || `<p class="s">${m.l.length ? '모두 마쳤어요. 수고하셨어요!' : '이번 주에 할 일을 적어 보세요.'}</p>`}${add('l', 'mla', '새 할 일', '예: 찬양 악보 챙기기', 40, '더하기')}`);
  put($('mp'), `<div class="yt"><h2>기도 제목</h2><button data-y="mpray">모두 보기</button></div>${pray.slice(0, 3).map(x => `<div class="mq1"><p>${esc(x.m)}</p><small>${md(x.d)}부터</small></div>`).join('') || '<p class="s">기도하고 있는 제목이 없어요.</p>'}${add('p', 'mpa', '새 기도 제목', '기도 제목을 적어요', 100, '더하기')}`);
  const all = [...DUTY, ...m.d.filter(x => !DUTY.includes(x))];
  put($('md'), `<h2>내가 맡은 일</h2><p class="s">맡은 일을 모두 눌러 주세요.</p><div class="chips" style="margin-top:12px">${all.map((x, i) => `<button data-y="mduty:${i}" aria-pressed="${m.d.includes(x)}">${esc(x)}</button>`).join('')}</div>${add('d', 'mda', '맡은 일 직접 적기', '다른 일은 직접 적어요', 12, '더하기')}`);
  put($('mt'), `<div class="yt"><h2>할 일 ${left.length ? left.length + '개' : ''}</h2>${m.l.some(x => x.on) ? '<button data-y="mclean">끝낸 일 지우기</button>' : ''}</div>${todo([...left, ...m.l.filter(x => x.on)]) || '<p class="s">아직 적어 둔 일이 없어요.</p>'}${add('l', 'mlb', '새 할 일', '예: 주일 간식 주문하기', 40, '더하기')}`);
  const pr = x => `<div class="rec"><div><p>${esc(x.m)}</p><p class="s">${md(x.d)}${x.ok ? ' · ' + md(x.ok) + ' 응답' : ''}</p><button data-y="mans:${x.i}">${x.ok ? '다시 기도하기' : '응답받았어요'}</button><button data-y="mpd:${x.i}">지우기</button></div></div>`;
  put($('mq'), `<h2>기도 제목</h2><p class="s">나만 볼 수 있어요.</p>${add('p', 'mpb', '새 기도 제목', '기도 제목을 적어요', 100, '더하기')}<h3>기도하고 있어요</h3>${pray.map(pr).join('') || '<p class="s">기도하고 있는 제목이 없어요.</p>'}${done.length ? `<h3>응답받았어요</h3>${done.map(pr).join('')}` : ''}`);
}

const gone = (k, i, t) => { const m = my(), was = m[k]; m[k] = was.filter(x => x.i !== i); A.save(); say(t, () => { my()[k] = was; A.save(); }); };
export const ACTS = {
  medit() { edit = true; A.save(); $('mvv').focus(); }, mstop() { $('mv').innerHTML = ''; edit = false; A.save(); },
  mck(i) { const x = my().l.find(x => x.i === i); if (x) { x.on = x.on ? 0 : 1; A.save(); } }, mdel(i) { gone('l', i, '할 일을 지웠어요'); },
  mclean() { const m = my(), was = m.l; m.l = was.filter(x => !x.on); A.save(); say('끝낸 일을 지웠어요', () => { my().l = was; A.save(); }); },
  mduty(i) { const m = my(), x = [...DUTY, ...m.d.filter(x => !DUTY.includes(x))][+i]; if (!x) return; if (!m.d.includes(x) && m.d.length >= MAX.d) return say(`맡은 일은 ${MAX.d}개까지 고를 수 있어요`); m.d = m.d.includes(x) ? m.d.filter(y => y !== x) : [...m.d, x]; A.save(); },
  mans(i) { const x = my().p.find(x => x.i === i); if (!x) return; x.ok = x.ok ? '' : TODAY; A.save(); say(x.ok ? '응답받은 기도로 옮겼어요' : '다시 기도할 제목으로 옮겼어요'); }, mpd(i) { gone('p', i, '기도 제목을 지웠어요'); },
};
export const leave = () => { edit = false; };
/* 새로 적기. 3D 다이어리(diary-write.js)도 함께 써요. 저장하면 true, 아니면 까닭 */
const keep = {
  v(v, g) { const m = my(); m.v = v.trim(); m.g = g.trim(); A.save(); say('적어 두었어요. 나만 볼 수 있어요'); return true; },
  add(f, v) {
    const m = my(), t = v.trim().replace(/\s+/g, ' '); if (!t) return '내용을 적어 주세요'; if (f === 'd' && m.d.includes(t)) return '이미 고른 일이에요';
    if (m[f].length >= MAX[f]) return `${{ d: '맡은 일', l: '할 일', p: '기도 제목' }[f]}은 ${MAX[f]}개까지 적을 수 있어요. ${f === 'd' ? '다른 일을 빼 주세요' : '지난 것을 지워 주세요'}`;
    if (f === 'd') m.d.push(t); else if (f === 'l') m.l.push({ i: id(), t, on: 0 }); else m.p.unshift({ i: id(), d: TODAY, m: t, ok: '' }); A.save(); return true;
  },
};
export { keep as put };
document.addEventListener('submit', e => {
  const f = e.target.dataset?.mf; if (!f) return; e.preventDefault(); if (!my()) return;
  if (f === 'v') { const v = $('mvv').value, g = $('mvg').value; $('mv').innerHTML = ''; edit = false; keep.v(v, g); return; }
  const box = e.target.querySelector('input'), t = box.value; box.value = ''; const r = keep.add(f, t); if (r !== true) { box.value = t; say(r); }
});
