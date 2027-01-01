/* 선생님 쪽의 모리아수첩: 학생 승인, 말씀 보내기, 학생이 보낸 큐티 보기. ‘전체’의 모리아수첩에서 열려요.
   담임교사는 우리 반, 부장과 간사는 부서 전체를 승인하고, 담당교역자는 말씀만 보내요. 큐티는 담임교사만 봐요.
   누가 무엇을 할 수 있는지는 규칙(tn/sa, sm, sw, sq)이 지켜요. 유년부~고등부(d3~d6)에서만 나와요 */
import { esc, say } from './notebook.js';
import { roomsOf, isMin } from './setup.js';

const vals = o => Object.entries(o || {}), SAY = { h: '부장님', s: '간사님', p: '목사님', t: '선생님' }, when = t => { const d = new Date(t); return `${d.getMonth() + 1}월 ${d.getDate()}일`; };
let X = null, on = false, can = false, ask = {}, kids = {}, words = {}, qts = {}, tab = 'word', armed = '', box = null, draft = {}, picks = {};
/* 오늘 화면의 ‘전체’에 넣을 칸. 새 규칙을 게시하기 전에는 나오지 않아요 */
export const kidTile = () => on ? [['kid', '모리아수첩', wait() ? `학생 ${wait()}명이 승인을 기다려요` : can ? '말씀을 보내고 학생을 승인해요' : '학생에게 말씀을 보내요', 200, '<path d="M6 3h12v18H6zM6 3v18M10 8h5M10 12h5"/>']] : [];
const wait = () => can ? Object.keys(ask).length : 0;
export const openKid = () => { if (!on) return; tab = wait() ? 'ask' : 'word'; draw(); if (!box.open) box.showModal(); };
/* o: {uid, mem, rooms(), D, at(p), listen(p, f, q), refresh()} */
export function kidStaff(o) {
  X = o; on = can = false; ask = {}; kids = {}; words = {}; qts = {}; armed = ''; draft = {}; picks = {}; box?.close(); const { mem: m, D, at, listen } = o; if (!/^d[3-6]$/.test(m.d || '') || m.r === 't' && (!m.k || isMin(m))) return;
  const mine = m.r === 't' ? D.query : null, q = p => m.r === 't' ? D.query(at(p), D.orderByChild('q'), D.equalTo(m.d + '_' + m.k)) : D.query(at(p), D.orderByChild('d'), D.equalTo(m.d)), up = () => { o.refresh(); if (box?.open) draw(); };
  const hear = k => listen(`sw/${m.d}/${k}`, (v, e) => { if (X !== o) return; if (!e) on = true; words[k] = v || {}; up(); });
  hear('all'); if (mine) hear(m.k); else roomsOf(o.rooms(), m.d).forEach(([k]) => hear(k));
  if (m.r !== 'p') { listen('sa', (v, e) => { if (X !== o) return; can = !e; ask = v || {}; up(); }, q('sa')); listen('sm', v => { if (X !== o) return; kids = v || {}; up(); }, q('sm')); }
  if (mine) listen(`sq/${m.d}/${m.k}`, v => { if (X !== o) return; qts = v || {}; up(); });
}
const room = k => k === 'all' ? '부서 모두' : k === '-' ? '반 미정' : (X.rooms()[X.mem.d] || {})[k]?.n || '없어진 반', R = () => roomsOf(X.rooms(), X.mem.d);
const fld = (k, t, h) => `<label class="fld"><b>${t}</b>${h}</label>`;
function shell() {
  box = document.createElement('dialog'); box.id = 'kbd'; box.setAttribute('aria-label', '모리아수첩'); document.body.append(box);
  document.head.insertAdjacentHTML('beforeend', '<style>#kbd{border:0;border-radius:24px;padding:22px;background:var(--card);color:var(--ink);width:min(620px,calc(100vw - 20px));max-height:92dvh;overflow:auto}#kbd::backdrop{background:#0b1726a0}#kbd .tabs{margin-top:12px}#kbd .kbr{padding:12px 0;border-top:1.5px solid var(--line)}#kbd .kbr p{white-space:pre-line}#kbd .kbr .act{margin-top:8px}#kbd select{width:auto;max-width:100%;min-height:46px;border:2px solid var(--line);border-radius:14px;background:var(--card);padding:8px 12px}#kbd label.fld select{width:100%}#kbd h3{margin-top:18px}#kbd .fld{display:block;margin-top:12px}</style>');
  box.oninput = e => { if (e.target.dataset.w) draft[e.target.dataset.w] = e.target.value; if (e.target.dataset.a) { const [u, k] = e.target.dataset.a.split(':'); (picks[u] ||= {})[k] = e.target.value; } };
  box.onclick = e => { const b = e.target.closest('[data-k]'); if (b) { const [a, ...v] = b.dataset.k.split(':'); DO[a](...v); } };
  box.onsubmit = e => { e.preventDefault(); send(); };
}
function draw() {
  if (!box) shell(); const m = X.mem, T = [['word', '말씀 보내기'], ...(can ? [['ask', '학생 승인' + (wait() ? ` ${wait()}` : '')]] : []), ...(m.r === 't' ? [['qt', '받은 큐티']] : [])]; if (!T.some(t => t[0] === tab)) tab = 'word';
  const hot = box.contains(document.activeElement) ? document.activeElement.id : '', top = box.scrollTop;
  box.innerHTML = `<div class="head"><h2>모리아수첩</h2><button data-k="x">닫기</button></div><div class="tabs">${T.map(([k, n]) => `<button data-k="tab:${k}" aria-pressed="${tab === k}">${n}</button>`).join('')}</div>${{ word: wordTab, ask: askTab, qt: qtTab }[tab]()}`;
  if (hot) document.getElementById(hot)?.focus({ preventScroll: true }); box.scrollTop = top;
}
function wordTab() {
  const m = X.mem, to = m.r === 't' ? [[m.k, room(m.k)]] : [['all', '부서 모두'], ...R().map(([k, r]) => [k, r.n])], v = k => esc(draft[k] || ''), L = vals(words).flatMap(([k, o]) => vals(o).map(([i, w]) => ({ ...w, i, k }))).sort((a, b) => b.t - a.t).slice(0, 40);
  return `<form id="kw"><p class="s" style="margin-top:12px">보내면 학생 수첩의 첫 장과 ‘말씀’에 바로 보여요. 받는 학생이 모두 볼 수 있으니 한 아이의 사정은 적지 말아 주세요.</p>${fld('to', '받는 학생', `<select id="kwto" data-w="to">${to.map(([k, n]) => `<option value="${esc(k)}" ${draft.to === k ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>`)}${fld('c', '종류', `<select id="kwc" data-w="c"><option value="w">말씀</option><option value="q" ${draft.c === 'q' ? 'selected' : ''}>큐티</option></select>`)}${fld('r', '말씀 구절', `<input id="kwr" data-w="r" maxlength="30" placeholder="예: 시편 119:105" value="${v('r')}">`)}${fld('v', '본문', `<textarea id="kwv" data-w="v" rows="3" maxlength="200">${v('v')}</textarea>`)}${fld('m', '한마디', `<input id="kwm" data-w="m" maxlength="120" value="${v('m')}">`)}<div class="act" style="margin-top:14px"><button class="go" id="kwgo">보내기</button></div></form><h3>보낸 말씀</h3>${L.map(w => `<div class="kbr"><span class="s">${when(w.t)} · ${esc(room(w.k))} · ${esc(w.n)} ${SAY[w.o] || ''} · ${w.c === 'q' ? '큐티' : '말씀'}</span><p><b>${esc(w.r || '')}</b>${w.v ? `\n${esc(w.v)}` : ''}${w.m ? `\n${esc(w.m)}` : ''}</p>${w.w === X.uid || m.r === 'h' ? `<div class="act"><button data-k="unword:${esc(w.k)}:${esc(w.i)}">${armed === w.i ? '정말 지우기' : '지우기'}</button></div>` : ''}</div>`).join('') || '<p class="s">아직 보낸 말씀이 없어요.</p>'}`;
}
function askTab() {
  const t = X.mem.r === 't', A = vals(ask).sort((a, b) => a[1].t - b[1].t), K = vals(kids).sort((a, b) => room(a[1].k).localeCompare(room(b[1].k), 'ko', { numeric: true }) || a[1].n.localeCompare(b[1].n, 'ko'));
  return `<h3>승인을 기다리는 학생</h3><p class="s">우리 부서 학생이 맞는지 이름과 반을 확인해 주세요. 만 14세가 되지 않은 학생은 보호자 동의서를 먼저 받아야 해요.</p>${A.map(([u, a]) => { const p = picks[u] || {}, k = p.k ?? a.k, g = p.g || ''; return `<div class="kbr"><b>${esc(a.n)}</b> <span class="s">${esc(room(a.k))}</span><div class="act">${t ? '' : `<select data-a="${esc(u)}:k" aria-label="${esc(a.n)} 학생의 반">${[...R().map(([c, r]) => [c, r.n]), ['-', '반 미정']].map(([c, n]) => `<option value="${esc(c)}" ${c === k ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>`}<select id="kg_${esc(u)}" data-a="${esc(u)}:g" aria-label="${esc(a.n)} 학생의 보호자 동의"><option value="">보호자 동의 확인</option><option value="y" ${g === 'y' ? 'selected' : ''}>동의서를 받았어요</option><option value="a" ${g === 'a' ? 'selected' : ''}>만 14세 이상이에요</option></select><button class="go" data-k="ok:${esc(u)}">승인하기</button><button data-k="no:${esc(u)}">${armed === u ? '정말 거절하기' : '거절하기'}</button></div></div>`; }).join('') || '<p class="s" style="margin-top:8px">기다리는 학생이 없어요.</p>'}<h3>수첩을 쓰는 학생 ${K.length}명</h3>${K.map(([u, a]) => `<div class="kbr"><b>${esc(a.n)}</b> <span class="s">${esc(room(a.k))} · ${a.g === 'y' ? '보호자 동의서 받음' : '만 14세 이상'}</span><div class="act"><button data-k="out:${esc(u)}">${armed === u ? '정말 거두기 (적은 글도 지워져요)' : '수첩 거두기'}</button></div></div>`).join('') || '<p class="s">아직 없어요.</p>'}`;
}
function qtTab() {
  const L = vals(qts).flatMap(([u, o]) => vals(o).map(([i, q]) => ({ ...q, i, n: kids[u]?.n || '우리 반 학생' }))).sort((a, b) => b.d.localeCompare(a.d));
  return `<p class="s" style="margin-top:12px">학생이 ‘선생님께 보내기’를 누른 큐티만 보여요. 마음, 할 일, 기도는 학생만 볼 수 있어요.</p>${L.map(q => `<div class="kbr"><span class="s">${when(q.d)} · ${esc(q.n)}</span><p><b>${esc(q.r)}</b>\n${esc(q.f)}${q.a ? `\n해 볼 일: ${esc(q.a)}` : ''}</p></div>`).join('') || '<p class="s" style="margin-top:10px">아직 받은 큐티가 없어요.</p>'}`;
}
const save = async (up, ok) => { try { await X.D.update(X.at(''), up); say(ok); return true; } catch (e) { console.warn(e.code || e); say('저장하지 못했어요. 새로고침한 뒤 다시 해 주세요'); return false; } };
const sure = (k, t) => { if (armed === k) { armed = ''; return true; } armed = k; draw(); say(t); setTimeout(() => { if (armed === k) { armed = ''; if (box.open) draw(); } }, 6000); return false; };
async function send() {
  const g = k => box.querySelector(`[data-w=${k}]`).value.trim(), m = X.mem, r = g('r'), v = g('v'), t = g('m'), to = g('to'), c = g('c'); if (!v && !t) return say('본문이나 한마디를 적어 주세요');
  const b = box.querySelector('#kwgo'); if (b.disabled) return; b.disabled = true;
  const id = 'w' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6).padEnd(4, '0');
  if (await save({ [`sw/${m.d}/${to}/${id}`]: { n: m.n, o: m.r, w: X.uid, c, ...(r ? { r } : {}), ...(v ? { v } : {}), ...(t ? { m: t } : {}), t: X.D.serverTimestamp() } }, room(to) + ' 학생들에게 보냈어요')) { draft = { to, c }; draw(); } else b.disabled = false;
}
const DO = {
  x: () => box.close(), tab: k => { tab = k; draw(); box.scrollTop = 0; },
  ok: async u => { const a = ask[u], p = picks[u] || {}, k = X.mem.r === 't' ? a?.k : p.k ?? a?.k; if (!a) return; if (!p.g) { say('보호자 동의를 먼저 확인해 주세요'); return document.getElementById('kg_' + u)?.focus(); } if (await save({ ['sm/' + u]: { n: a.n, d: a.d, k, q: a.d + '_' + k, g: p.g, t: X.D.serverTimestamp() }, ['sa/' + u]: null }, a.n + ' 학생에게 모리아수첩을 주었어요')) { delete picks[u]; draw(); } },
  no: u => { if (ask[u] && sure(u, '한 번 더 누르면 이 신청을 거절해요')) save({ ['sa/' + u]: null }, '신청을 거절했어요'); },
  out: u => { const a = kids[u]; if (a && sure(u, '한 번 더 누르면 수첩과 학생이 적은 글이 지워져요')) save({ ['sm/' + u]: null, ['sd/' + u]: null, ...(a.k === '-' ? {} : { [`sq/${a.d}/${a.k}/${u}`]: null }) }, a.n + ' 학생의 수첩을 거두었어요'); },
  unword: (k, i) => { if (sure(i, '한 번 더 누르면 학생 수첩에서도 지워져요')) save({ [`sw/${X.mem.d}/${k}/${i}`]: null }, '말씀을 지웠어요'); },
};
