/* 부장, 간사, 담당교역자의 ‘선생님 관리’: 우리 부서에 신청한 교사를 승인하고, 아직 가입하지 않은 교사를 미리 적어 두고, 이름과 맡은 반을 고쳐요.
   교사 말고 다른 직분을 주거나 다른 부서를 고치는 것, 권한 거두기는 할 수 없어요 (database.rules.json 의 tn/mem, tn/apply, tn/pre) */
import { $, esc, im, say } from './notebook.js';
import { key, roomsOf, MIN, isMin } from './setup.js';

const vals = o => Object.entries(o || {}), tidy = s => String(s || '').trim().replace(/\s+/g, ' ');

/* X: {d(), rooms(), mem(), ask(), pre(), face(uid, f), save(바꿀 것), link(), rename() 반 이름을 고칠 수 있는지} */
export function team(X) {
  let ed = '', picks = {}, twice = '';   // twice: 이름이 겹쳐서 한 번 더 물어본 신청
  const twin = (u, a) => a.x || [...vals(X.mem()), ...vals(X.ask())].some(([v, b]) => v !== u && key(b.n).toLowerCase() === key(a.n).toLowerCase());
  const R = () => roomsOf(X.rooms(), X.d()), T = () => vals(X.mem()).filter(([, a]) => a.r === 't').sort((a, b) => a[1].c.localeCompare(b[1].c, 'ko', { numeric: true }) || a[1].n.localeCompare(b[1].n, 'ko'));
  const boss = (k, not) => T().find(([u, a]) => a.k === k && u !== not), asks = () => vals(X.ask()).filter(([, a]) => a.r === 't').sort((a, b) => a[1].t - b[1].t), hit = a => vals(X.pre()).find(([, p]) => key(p.n) === key(a.n));
  /* 반 고르기: 만들어 둔 반이 있으면 목록에서, 없으면 이름을 적어요 */
  const room = (id, v, not) => { const L = R(), own = L.some(([k]) => k === v.k); return `<select data-rk="${id}" aria-label="맡은 반">${L.length && !v.k && !v.c ? '<option value="">반 고르기</option>' : ''}${L.map(([k, o]) => { const b = boss(k, not); return `<option value="${k}" ${own && v.k === k ? 'selected' : ''} ${b ? 'disabled' : ''}>${esc(o.n)}${b ? ` (${esc(b[1].n)} 선생님)` : ''}</option>`; }).join('')}<option value="-" ${!own && v.c && v.c !== MIN ? 'selected' : ''}>반 이름 직접 적기</option><option value="m" ${!own && v.c === MIN ? 'selected' : ''}>사역교사 (맡은 반 없음)</option></select><input data-rc="${id}" maxlength="10" aria-label="반 이름" placeholder="예: 소망반" value="${esc(own || v.c === MIN ? '' : v.c || '')}" ${v.c === MIN || (L.length && (own || !v.c)) ? 'hidden' : ''}>`; };
  const got = (id, not) => {
    const s = $('tm').querySelector(`[data-rk="${id}"]`), k = s ? s.value : '-'; if (!k) { say('맡은 반을 골라 주세요'); return null; }
    if (k === 'm') return { c: MIN };
    if (k !== '-') { const b = boss(k, not), o = (X.rooms()[X.d()] || {})[k]; if (b || !o) { say(b ? `${b[1].n} 선생님이 이미 맡은 반이에요` : '없어진 반이에요. 다시 골라 주세요'); return null; } return { k, c: o.n }; }
    const c = tidy($('tm').querySelector(`[data-rc="${id}"]`).value); if (!c) { say('반 이름을 적어 주세요'); return null; } return { c };
  };
  const run = async (up, ok) => { try { await X.save(up); say(ok); return true; } catch (e) { console.warn(e.code || e); say(/PERMISSION/i.test(e.code || e.message) ? '저장할 권한이 없어요. 새로고침한 뒤 다시 해 주세요' : '저장하지 못했어요. 인터넷 연결을 확인해 주세요'); return false; } };

  function shell() {
    $('tm').innerHTML = `<div class="two"><div><div class="card"><h2>승인을 기다리는 선생님</h2><div id="tma"></div></div><div class="card"><h2>우리 부서 선생님</h2><div id="tmt"></div></div></div>
<div class="card"><h2>우리 부서 반 이름</h2><div id="tmc"></div></div>
<div class="card"><h2>아직 가입하지 않은 선생님</h2><p class="s">이름과 반을 미리 적어 두면, 그분이 신청했을 때 반이 골라져 있어서 바로 승인할 수 있어요.</p><form id="tmf"><label class="fld"><b>이름</b><input id="tmn" maxlength="12"></label><div class="fld"><b>맡을 반</b><div id="tmr"></div></div><div class="act" style="margin-top:16px"><button class="go">미리 적어 두기</button><button type="button" data-m="link">초대 링크 복사하기</button></div></form><div id="tmp" style="margin-top:18px"></div></div></div>`;
    $('tmr').innerHTML = room('new', {});
    $('tmf').onsubmit = async e => { e.preventDefault(); const n = tidy($('tmn').value); if (!n) return say('이름을 적어 주세요'); if (T().some(([, a]) => key(a.n) === key(n)) || hit({ n })) return say('이미 있는 이름이에요. 같은 이름이면 뒤에 숫자를 붙여 주세요'); const r = got('new'); if (r && await run({ [`pre/${X.d()}/n${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`]: { n, ...r } }, n + ' 선생님을 적어 두었어요. 초대 링크를 보내 주세요')) { $('tmn').value = ''; $('tmr').innerHTML = room('new', {}); lists(); } };
  }
  /* 반 이름 고치기. 그 반의 선생님과 미리 적어 둔 분에게 적힌 이름도 함께 바꿔요 */
  function names() {
    const box = $('tmc'), L = R(); if (box.contains(document.activeElement)) return;
    box.innerHTML = !L.length ? '<p class="s" style="padding:10px 0">아직 만들어 둔 반이 없어요. 최고관리자가 ‘초기 세팅’에서 반을 만들면 이곳에서 이름을 고칠 수 있어요. 그전에는 선생님 이름 옆의 ‘고치기’에서 반 이름을 바꿔 주세요.</p>' : (X.rename() ? '' : '<p class="s" style="padding:6px 0">새 권한 규칙을 게시한 뒤에 고칠 수 있어요.</p>') + L.map(([k, o]) => `<form class="rnm" data-rn1="${k}"><input maxlength="10" aria-label="${esc(o.n)} 이름" value="${esc(o.n)}" ${X.rename() ? '' : 'disabled'}><span class="s">${esc(boss(k)?.[1].n ? boss(k)[1].n + ' 선생님' : '담임 선생님이 아직 없어요')}</span><button ${X.rename() ? '' : 'disabled'}>이름 고치기</button></form>`).join('');
  }
  async function rename(k, v) {
    const n = tidy(v), d = X.d(), o = (X.rooms()[d] || {})[k]; if (!o || n === o.n) return; if (!n) return say('반 이름을 적어 주세요'); if (R().some(([c, x]) => c !== k && key(x.n) === key(n))) return say('같은 이름의 반이 있어요');
    const up = { [`room/${d}/${k}/n`]: n }, b = boss(k); if (b) { up[`mem/${b[0]}/c`] = n; up[`dept/${d}/${b[0]}/c`] = n; } vals(X.pre()).forEach(([i, p]) => { if (p.k === k) up[`pre/${d}/${i}/c`] = n; });
    document.activeElement?.blur(); await run(up, `${o.n} 이름을 ${n}으로 바꿨어요. 기록은 그대로예요`); lists();
  }
  $('tm').addEventListener('submit', e => { const k = e.target.dataset.rn1; if (k) { e.preventDefault(); rename(k, e.target.querySelector('input').value); } });
  function lists() {
    names();
    const A = asks(), P = vals(X.pre()).sort((a, b) => a[1].n.localeCompare(b[1].n, 'ko')), other = vals(X.ask()).length - A.length, sf = document.activeElement?.closest?.('#tma') ? document.activeElement.dataset : null;
    $('tma').innerHTML = (A.map(([u, a]) => { const p = hit(a), v = picks[u] || (p ? p[1] : a); return `<div class="tm">${im(X.face(u, a.f))}<div><b>${esc(a.n)}</b> ${p ? '<span class="tag">미리 적어 둔 분</span>' : ''}<p class="s">${isMin(a) ? '사역교사로' : esc(a.c) + ' 담임교사로'} 신청했어요</p>${twin(u, a) ? '<p class="note">이름이 같은 계정이 이미 있어요. 같은 분이 다른 계정으로 또 신청했는지 먼저 물어봐 주세요.</p>' : ''}<div class="tr">${room(u, v)}<button class="go" data-m="ok:${esc(u)}">${twice === u ? '다른 분이 맞아요' : '승인하기'}</button></div></div></div>`; }).join('') || '<p class="s" style="padding:12px 0">우리 부서에 새로 신청한 선생님이 없어요.</p>') + (other ? `<p class="note">부장, 간사, 담당교역자로 신청한 ${other}명은 최고관리자가 승인해요.</p>` : '');
    if (sf?.rc) { const x = $('tma').querySelector(`[data-rc="${sf.rc}"]`); if (x) { x.focus(); x.setSelectionRange(99, 99); } }
    $('tmp').innerHTML = P.map(([id, p]) => `<div class="tm"><div><b>${esc(p.n)}</b> <span class="tag no">가입 전</span><p class="s">${esc(p.c)}</p></div><button data-m="drop:${id}" aria-label="${esc(p.n)} 지우기">지우기</button></div>`).join('');
    if (!document.activeElement?.closest?.('#tmr')) { const k = $('tmr').querySelector('select')?.value, c = $('tmr').querySelector('input').value; $('tmr').innerHTML = room('new', k === 'm' ? { c: MIN } : k && k !== '-' ? { k } : { c: c || (k === '-' ? ' ' : '') }); }
    if (ed && !(X.mem() || {})[ed]) ed = ''; if (ed && $('tme')) return;   // 고치는 중이면 적던 것을 그대로 둬요
    $('tmt').innerHTML = T().map(([u, a]) => `<div class="tm">${im(X.face(u, a.f))}<div>${ed === u ? `<form id="tme"><label class="fld" style="margin:0"><b>이름</b><input id="tmen" maxlength="12" value="${esc(a.n)}"></label><div class="fld"><b>맡은 반</b>${room('ed', a, u)}</div><p class="s">담임교사를 사역교사로 바꾸면 그 선생님이 적은 출결과 심방은 부서 화면에서 보이지 않아요. 다시 담임교사로 바꾸면 돌아와요.</p><div class="act" style="margin-top:14px"><button class="go">저장하기</button><button type="button" data-m="stop">그만두기</button></div></form>` : `<b>${esc(a.n)}</b><p class="s">${isMin(a) ? '사역교사' : esc(a.c) + ' 담임교사'}</p>`}</div>${ed === u ? '' : `<button data-m="edit:${esc(u)}" aria-label="${esc(a.n)} 고치기">고치기</button>`}</div>`).join('') || '<p class="s" style="padding:12px 0">승인된 선생님이 아직 없어요.</p>';
    if ($('tme')) $('tme').onsubmit = async e => { e.preventDefault(); const u = ed, a = X.mem()[u], n = tidy($('tmen').value); if (!n) return say('이름을 적어 주세요'); const r = got('ed', u); if (!r) return; const { k, ...m } = a; if (await run({ ['mem/' + u]: { ...m, n, ...r }, [`dept/${X.d()}/${u}`]: { n, c: r.c, f: a.f } }, n + ' 선생님을 고쳤어요')) { ed = ''; $('tmt').innerHTML = ''; lists(); } };
  }
  const M = {
    link() { X.link(); }, stop() { ed = ''; $('tmt').innerHTML = ''; lists(); }, edit(u) { ed = u; $('tmt').innerHTML = ''; lists(); $('tmen').focus(); },
    async drop(id) { const was = X.pre()[id], p = `pre/${X.d()}/${id}`; if (await run({ [p]: null }, '')) { lists(); say(was.n + ' 선생님을 지웠어요', () => run({ [p]: was }, '되돌렸어요').then(lists)); } },
    async ok(u) { const a = X.ask()[u], r = got(u); if (!r) return; if (twin(u, a) && twice !== u) { twice = u; lists(); return say('이름이 같은 계정이 있어요. 다른 분이 맞으면 한 번 더 눌러 주세요'); } twice = ''; const p = hit(a), up = { ['mem/' + u]: { n: a.n, r: 't', f: a.f, d: X.d(), ...r }, ['apply/' + u]: null, [`dept/${X.d()}/${u}`]: { n: a.n, c: r.c, f: a.f } }; if (p) up[`pre/${X.d()}/${p[0]}`] = null; if (await run(up, a.n + ' 선생님을 승인했어요')) { delete picks[u]; lists(); } },
  };
  $('tm').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; const [a, v] = b.dataset.m.split(':'); M[a](v); });
  const keep = e => { const { rk, rc } = e.target.dataset; if (rk) { const i = $('tm').querySelector(`[data-rc="${rk}"]`); i.hidden = e.target.value !== '-'; if (!i.hidden) i.focus(); } const id = rk || rc; if (id && id !== 'ed' && id !== 'new') { const s = $('tm').querySelector(`[data-rk="${id}"]`), k = s?.value; picks[id] = k === 'm' ? { c: MIN } : k && k !== '-' ? { k, c: '' } : { c: $('tm').querySelector(`[data-rc="${id}"]`).value || ' ' }; } };
  $('tm').addEventListener('change', keep); $('tm').addEventListener('input', keep);
  return { waiting: () => asks().length, reset() { ed = twice = ''; picks = {}; shell(); lists(); }, refresh() { if ($('tma')) lists(); }, rooms() { if ($('tma')) lists(); } };
}
