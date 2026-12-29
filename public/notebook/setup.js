/* 교사 수첩 초기 세팅 (교육위원만): 부서, 반, 담임, 학생 명단
   tn/room/<부서>/<반> = {n: 반 이름, o: 순서}      로그인한 사람은 읽을 수 있어요 (신청할 때 반을 골라요)
   tn/kids/<부서>/<반> = 학생 [{id, n: 이름, b: 생일}] 교육위원과 그 반 담임만 읽어요
   선생님이 적은 출결, 심방, 기도는 선생님 수첩(cls, priv)에 따로 있어서 여기서 이름이나 명단을 바꿔도 지워지지 않아요. */
import { DS, $, esc, say } from './notebook.js';

export const key = s => String(s ?? '').normalize('NFC').replace(/\s/g, ''), tidy = s => String(s ?? '').normalize('NFC').replace(/\s+/g, ' ').trim();
const ck = s => key(s).replace(/반$/, ''), vals = o => Object.entries(o || {}), read = t => { try { return JSON.parse(t) || []; } catch (_) { return []; } };
const nid = p => p + Date.now().toString(36).slice(-5) + Math.random().toString(36).slice(2, 7).padEnd(5, '0');
export const roomsOf = (rooms, d) => vals((rooms || {})[d]).sort((a, b) => (a[1].o || 0) - (b[1].o || 0) || a[1].n.localeCompare(b[1].n, 'ko', { numeric: true }));

/* ---------- 엑셀에서 붙여넣은 글 읽기 ---------- */
/* 생일은 달과 날만 남겨요. 못 읽으면 '' */
export function birth(s) {
  const t = tidy(s); let m, a;
  if ((m = /^\d{4}\s*[.\-/년]\s*(\d{1,2})\s*[.\-/월]\s*(\d{1,2})\s*일?\.?$/.exec(t))) a = [m[1], m[2]];
  else if ((m = /^(\d{1,2})\/(\d{1,2})\/\d{4}$/.exec(t))) a = [m[1], m[2]];
  else if ((m = /^\d{2}\s*[.\-/년]\s*(\d{1,2})\s*[.\-/월]\s*(\d{1,2})\s*일?\.?$/.exec(t))) a = [m[1], m[2]];
  else if ((m = /^(\d{1,2})\s*[.\-/월]\s*(\d{1,2})\s*일?\.?$/.exec(t))) a = [m[1], m[2]];
  else if ((m = /^(?:\d{4}|\d{2})(\d{2})(\d{2})$/.exec(t))) a = [m[1], m[2]];
  return a && +a[0] >= 1 && +a[0] <= 12 && +a[1] >= 1 && +a[1] <= new Date(2024, +a[0], 0).getDate() ? `${+a[0]}월 ${+a[1]}일` : '';
}
function cells(text) {
  const t = String(text).replace(/\r\n?/g, '\n'), sep = t.includes('\t') ? '\t' : t.includes(',') ? ',' : ' ', rows = [[]]; let c = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const x = t[i];
    if (q) { if (x === '"') { if (t[i + 1] === '"') { c += x; i++; } else q = false; } else c += x; }
    else if (x === '"' && !c) q = true;
    else if (x === sep) { if (sep !== ' ' || c) rows.at(-1).push(c); c = ''; }
    else if (x === '\n') { rows.at(-1).push(c); c = ''; rows.push([]); }
    else c += x;
  }
  rows.at(-1).push(c); return { rows: rows.map(r => r.map(tidy)), carry: sep !== ' ' };
}
const HEAD = { d: ['부서', '부서명', '소속', '소속부서'], c: ['반', '반이름', '반명', '학급', '소속반'], n: ['이름', '성명', '학생명', '학생이름', '학생성명', '학생'], b: ['생일', '생년월일', '생년월일(양력)', '생일(양력)'] };
const NOTNAME = ['남자', '여자', '남성', '여성', '학생', '교사', '재적', '출석', '결석', '양력', '음력', '합계', '이름', '성명'];
const isName = s => /^[가-힣]{2,6}[A-Za-z0-9]?$/.test(key(s)) && !NOTNAME.includes(key(s)) || /^[A-Za-z][A-Za-z .'-]{1,11}$/.test(s);
/* 결과: groups [{d, c(이미 있는 반), n, rows:[{n,b}], dup}], errs [{line, why, text}]
   base: 부서나 반 칸이 없을 때 쓸 {d, c}. 필요 없는 칸(전화번호, 주소 등)은 읽지 않고 버려요 */
export function parse(text, rooms, base = {}) {
  const { rows, carry } = cells(text), G = new Map(), errs = []; let H = null, ld = '', lc = '';
  const dept = s => { const k = key(s).replace(/^교회학교/, ''); return k ? DS.findIndex(n => n && key(n) === k) : -1; };
  rows.forEach((r, i) => {
    if (!r.some(Boolean)) return;
    const at = f => r.findIndex(x => HEAD[f].includes(key(x)));
    if (at('n') >= 0 && !r.some(x => birth(x))) { H = { d: at('d'), c: at('c'), n: at('n'), b: at('b') }; ld = lc = ''; return; }
    let d = '', c = '', n = '', b = ''; const bad = why => errs.push({ line: i + 1, why, text: [d, c, n].filter(Boolean).join(' ') || r.filter(Boolean)[0].slice(0, 12) });
    if (H) { d = r[H.d] || ''; c = r[H.c] || ''; n = r[H.n] || ''; b = r[H.b] || ''; }
    else r.forEach(x => {
      if (!x) return;
      if (!d && dept(x) >= 0) d = x;
      else if (!b && birth(x)) b = x;
      else if (!c && (/반$/.test(x) && x.length > 1 || roomsOf(rooms, d ? 'd' + dept(d) : base.d).some(([, o]) => ck(o.n) === ck(x)))) c = x;
      else if (!n && isName(x)) n = x;
    });
    // 합친 칸은 첫 줄에만 글이 있어서 윗줄 것을 이어 써요
    if (carry) { if (d) { if (key(d) !== key(ld)) lc = ''; ld = d; } else d = ld; if (c) lc = c; else c = lc; }
    if (!n) { if (!H || d || c || b) { if (r.filter(Boolean).length > 1 || !H) bad('이름을 찾지 못했어요'); } return; }
    if (n.length > 12) return bad('이름이 너무 길어요');
    const di = d ? dept(d) : base.d ? +base.d[1] : -1; if (di < 0) return bad(d ? `‘${d}’ 부서가 없어요` : '부서가 비어 있어요');
    const D = 'd' + di, own = base.c && base.d === D && !c ? base.c : roomsOf(rooms, D).find(([, o]) => key(o.n) === key(c))?.[0] || roomsOf(rooms, D).find(([, o]) => c && ck(o.n) === ck(c))?.[0];
    if (!own && !c) return bad('반이 비어 있어요'); if (!own && c.length > 10) return bad('반 이름이 너무 길어요');
    const gk = D + '|' + (own || ck(c)), g = G.get(gk) || { d: D, c: own || '', n: own ? rooms[D][own].n : c, rows: [], dup: 0 }; G.set(gk, g);
    const bb = birth(b); if (b && !bb) errs.push({ line: i + 1, why: '생일을 읽지 못해서 이름만 넣어요', text: n, soft: 1 });
    if (g.rows.some(x => key(x.n) === key(n) && x.b === bb)) g.dup++; else g.rows.push({ n: tidy(n), b: bb });
  });
  return { groups: [...G.values()], errs };
}
/* 지금 명단(old)과 새 명단(rows)을 견줘요. 같은 이름이면 번호(id)를 그대로 둬서 기록이 이어져요 */
export function plan(old, rows, replace) {
  const used = new Set(), hit = rows.map(r => { const o = old.find(o => !used.has(o.id) && key(o.n) === key(r.n) && o.b === r.b); if (o) used.add(o.id); return o; });
  rows.forEach((r, i) => { if (hit[i]) return; const o = old.find(o => !used.has(o.id) && key(o.n) === key(r.n) && !(o.b && r.b && rows.filter(x => key(x.n) === key(r.n)).length > 1)); if (o) { used.add(o.id); hit[i] = o; } });
  const next = rows.map((r, i) => hit[i] ? { ...hit[i], n: r.n, b: r.b || hit[i].b } : { id: nid('r'), n: r.n, b: r.b }), gone = old.filter(o => !used.has(o.id));
  return { next: replace ? next : [...next, ...gone], add: next.filter((_, i) => !hit[i]), chg: next.filter((x, i) => hit[i] && x.b !== hit[i].b).length, keep: hit.filter(Boolean).length, gone };
}

/* ---------- 선생님 수첩에 명단 맞추기 ----------
   명단에서 빠진 학생은 지우지 않고 감춰 둬요 (c: -1). 다시 넣으면 기록과 함께 돌아와요. 연습용 아이들(k0~k6)도 감춰요 */
export function merge(S, list, room) {   // room: 우리 반 번호. 같은 반에서 뺐던 학생만 이름으로 다시 이어요
  if (!list.length && !S.kids.some(k => k.r)) return false;
  const was = JSON.stringify([S.kids, S.pr, S.tl, S.subs]), demo = k => /^k\d$/.test(k.id), ids = new Set(list.map(r => r.id));
  list.forEach((r, i) => {
    let k = S.kids.find(k => k.r === r.id) || S.kids.find(k => !k.r && !demo(k) && k.c === 0 && key(k.n) === key(r.n))
      || S.kids.find(k => k.r && k.g === room && !ids.has(k.r) && key(k.n) === key(r.n) && !(k.b && r.b && k.b !== r.b));
    if (!k) { k = { id: r.id, c: 0, n: r.n, h: '-----', w: '', b: '', f: i % 6 }; S.kids.push(k); S.tl[k.id] = { b: 0 }; S.subs[0] = false; }
    delete k.nw; k.r = r.id; k.g = room; k.n = r.n; if (r.b) k.b = r.b; if (k.c !== 0) { k.c = 0; S.subs[0] = false; }
  });
  S.kids.forEach(k => { if (k.r ? !ids.has(k.r) : demo(k)) k.c = -1; });
  const o = new Map(list.map((r, i) => [r.id, i])); S.kids.sort((a, b) => (o.get(a.r) ?? 1e4) - (o.get(b.r) ?? 1e4));
  S.pr.forEach(p => { if (p.id === 'p3' && p.k === 'c0') p.k = 'c-1'; });
  return JSON.stringify([S.kids, S.pr, S.tl, S.subs]) !== was;
}
/* 부장, 간사, 담당교역자가 볼 때는 감춘 학생과 그 기록을 빼요 */
export function shown(j) {
  const out = new Set(j.kids.filter(k => k.c < 0).map(k => k.id)); if (!out.size) return j;
  const cut = o => Object.fromEntries(vals(o).filter(([k]) => !out.has(k)));
  return { ...j, kids: j.kids.filter(k => !out.has(k.id)), visits: j.visits.filter(v => !out.has(v.k)), pr: j.pr.filter(p => !out.has(p.k) && p.k !== 'c-1'), nf: cut(j.nf), sf: cut(j.sf), tl: cut(j.tl) };
}

/* ---------- 세팅 화면 ---------- */
/* X: cloud.js 가 주는 것 {rooms(), kids(), ready(), people(), ask(), denied(), save(바꿀 것)} */
export function setup(X) {
  let d = '', open = '', rows = null, dirty = false, txt = '', rep = false, pv = null, armed = '', late = false, big = true;
  const kidsOf = (D, c) => read((X.kids()[D] || {})[c]), T = D => vals(X.people()).filter(([, a]) => a.r === 't' && a.d === D), boss = (D, c) => T(D).find(([, a]) => a.k === c);
  const act = i => DS.map((n, i) => ['d' + i, n]).filter(x => x[1]);
  const load = () => { rows = open ? kidsOf(d, open).map(k => ({ ...k, to: open })) : null; dirty = false; };
  const run = async (up, ok) => { if (X.denied()) { say('새 규칙을 게시한 뒤 새로고침해 주세요'); return false; } try { await X.save(up); if (ok) say(ok); return true; } catch (e) { console.warn(e.code || e); say(/PERMISSION/i.test(e.code || e.message) ? '저장할 권한이 아직 없어요. 위쪽 안내를 봐 주세요' : '저장하지 못했어요. 인터넷 연결을 확인해 주세요'); return false; } };
  /* 반을 새로 만들 때, 같은 이름으로 이미 쓰고 있던 선생님이 한 분이면 담임으로 이어요 */
  const link = (up, D, c, n) => { const L = T(D).filter(([u, a]) => !a.k && ck(a.c) === ck(n) && !up['mem/' + u]); if (L.length === 1) seat(up, L[0], D, c, n); };
  const seat = (up, [u, a], D, c, n) => { up['mem/' + u] = { ...a, k: c, c: n }; up[`dept/${D}/${u}/c`] = n; };

  const preview = () => {
    pv = null; if (!txt.trim()) return;
    const { groups, errs } = parse(txt, X.rooms(), { d, c: open });
    pv = { errs, list: groups.map(g => ({ ...g, ...plan(g.c ? kidsOf(g.d, g.c) : [], g.rows, rep) })) };
    const all = {}; X.rooms() && act().forEach(([D]) => roomsOf(X.rooms(), D).forEach(([c]) => { const g = pv.list.find(g => g.d === D && g.c === c); (g ? g.next : kidsOf(D, c)).forEach(k => (all[D + key(k.n)] ||= []).push(c)); }));
    pv.list.filter(g => !g.c).forEach(g => g.next.forEach(k => (all[g.d + key(k.n)] ||= []).push('+' + g.n)));
    pv.also = [...new Set(pv.list.flatMap(g => g.add.filter(k => new Set(all[g.d + key(k.n)]).size > 1).map(k => k.n)))];
    pv.big = pv.list.find(g => g.next.length > 200);
  };
  const names = (L, n = 6) => L.slice(0, n).map(k => esc(k.n)).join(', ') + (L.length > n ? ` 외 ${L.length - n}명` : '');
  const pvHtml = () => {
    if (!pv) return ''; const L = pv.list, add = L.reduce((s, g) => s + g.add.length, 0), hard = pv.errs.filter(e => !e.soft), nw = L.filter(g => !g.c).length;
    return `<div class="pv" role="status"><h3>이렇게 저장돼요</h3>${L.length ? `<p class="s">${L.length}개 반, 새 학생 ${add}명${nw ? `, 새로 만드는 반 ${nw}개` : ''}. 저장하기 전에는 아무것도 바뀌지 않아요.</p>` : ''}
${L.map(g => `<div class="row"><header><b>${esc(DS[+g.d[1]])} ${esc(g.n)}</b>${g.c ? '' : '<span class="tag">새 반</span>'}</header><p class="s">${[g.add.length && `새로 ${g.add.length}명 (${names(g.add)})`, g.keep && `그대로 ${g.keep}명`, g.chg && `생일 바뀜 ${g.chg}명`, g.dup && `두 번 적힌 ${g.dup}명은 한 번만`].filter(Boolean).join(' · ')}</p>${g.gone.length ? `<p class="s"><b>${rep ? '명단에서 빠져요' : '붙여넣은 명단에 없지만 그대로 둬요'}</b> ${names(g.gone, 12)}</p>` : ''}</div>`).join('')}
${pv.also.length ? `<p class="warn">같은 부서의 다른 반에도 있는 이름이에요. 반을 옮긴 학생이면 예전 반에서 빼 주세요.<br><b>${pv.also.slice(0, 12).map(esc).join(', ')}</b></p>` : ''}${pv.errs.length ? `<div class="warn"><b>${hard.length ? `${hard.length}줄은 넣지 못해요` : '확인해 주세요'}</b><ul>${pv.errs.slice(0, 8).map(e => `<li>${e.line}번째 줄 ${esc(e.text)}: ${esc(e.why)}</li>`).join('')}${pv.errs.length > 8 ? `<li>외 ${pv.errs.length - 8}줄</li>` : ''}</ul></div>` : ''}${pv.big ? `<p class="warn">${esc(pv.big.n)}이 200명을 넘어요. 반 칸을 확인해 주세요.</p>` : ''}
<div class="act" style="margin-top:16px"><button class="go" data-s="put" ${L.length && !pv.big ? '' : 'disabled'}>이대로 저장하기</button><button data-s="nopv">취소</button></div></div>`;
  };
  const classRow = ([c, o]) => {
    const n = kidsOf(d, c).length, b = boss(d, c), on = open === c;
    return `<div class="cl ${on ? 'on' : ''}"><div class="cr"><label><span class="s">반 이름</span><input data-rn="${c}" maxlength="10" value="${esc(o.n)}"></label><label><span class="s">담임 선생님</span><select data-bs="${c}"><option value="">아직 없어요</option>${T(d).map(([u, a]) => `<option value="${esc(u)}" ${b && b[0] === u ? 'selected' : ''}>${esc(a.n)}${a.k && a.k !== c ? ` (지금 ${esc(a.c)})` : ''}</option>`).join('')}</select></label><button data-s="open:${c}" aria-expanded="${on}">학생 ${n}명 ${on ? '접기' : '보기'}</button></div>${on ? edit(c) : ''}</div>`;
  };
  const edit = c => `<div class="ed">${rows.map((k, i) => `<div class="kr"><input data-k="${i}:n" maxlength="12" aria-label="학생 이름" value="${esc(k.n)}"><input data-k="${i}:b" maxlength="12" aria-label="${esc(k.n)} 생일" placeholder="생일 예: 3월 9일" value="${esc(k.b)}"><select data-k="${i}:to" aria-label="${esc(k.n)} 반">${roomsOf(X.rooms(), d).map(([x, o]) => `<option value="${x}" ${k.to === x ? 'selected' : ''}>${esc(o.n)}</option>`).join('')}</select><button data-s="cut:${i}" aria-label="${esc(k.n)} 명단에서 빼기">빼기</button></div>`).join('') || '<p class="s">아직 학생이 없어요. 아래에서 추가하거나 위쪽에서 명단을 붙여넣어 주세요.</p>'}
<div class="act" style="margin-top:12px"><button data-s="plus">학생 한 명 추가</button><button class="go" data-s="keep" ${dirty ? '' : 'disabled'}>학생 명단 저장하기</button>${dirty ? '<button data-s="undo">되돌리기</button>' : ''}<button data-s="drop:${c}" class="lo">${armed === c ? '한 번 더 누르면 반이 없어져요' : '이 반 없애기'}</button></div><p class="s" style="margin-top:10px">명단에서 빼거나 반을 옮겨도 예전 선생님이 적은 기록은 지워지지 않고 보관돼요. 옮긴 반에서는 새로 적기 시작해요.</p></div>`;
  function draw() {
    if (!X.ready()) { $('setup').innerHTML = '<div class="card"><p class="s">명단을 불러오는 중이에요.</p></div>'; return; }
    const A = act(); if (!A.some(x => x[0] === d)) { d = A[0]?.[0] || ''; open = ''; rows = null; }
    if (open && !(X.rooms()[d] || {})[open]) { open = ''; rows = null; } if (open && !dirty) load();
    const R = roomsOf(X.rooms(), d), all = A.flatMap(([D]) => roomsOf(X.rooms(), D).map(([c]) => [D, c])), free = T(d).filter(([, a]) => !a.k && !R.some(([c, o]) => ck(o.n) === ck(a.c))), i = +d[1], sit = all.filter(([D, c]) => boss(D, c)).length;
    const waits = T(d).filter(([, a]) => !a.k);
    late = false; const y = scrollY;
    $('setup').innerHTML = `${X.denied() ? '<div class="card warn2"><h2>새 권한 규칙을 게시해야 쓸 수 있어요</h2><p>Firebase에 새 규칙을 게시한 뒤 이 화면을 새로고침해 주세요. 그전에는 저장되지 않아요.</p></div>' : ''}
<div class="card"><h2>수첩을 처음 준비해요</h2><p class="s">반과 학생을 넣고 담임 선생님을 정하면, 선생님 수첩에 우리 반 아이들이 바로 나타나요.</p><div class="fig"><div><b>${A.length}개</b>부서</div><div><b>${all.length}개</b>반</div><div><b>${all.reduce((s, [D, c]) => s + kidsOf(D, c).length, 0)}명</b>학생</div><div><b>${sit}개</b>담임이 정해진 반</div></div></div>
<div class="card"><details id="big" ${big ? 'open' : ''}><summary><h2>엑셀 명단 한꺼번에 넣기</h2></summary><p class="s">엑셀에서 부서, 반, 이름, 생일 칸을 제목 줄까지 골라 복사한 뒤 붙여넣어 주세요. 없는 반은 새로 만들어요. 생일은 없어도 돼요.</p><textarea id="stx" rows="7" aria-label="엑셀 명단" placeholder="부서	반	이름	생일&#10;초등부	소망반	김하늘	3월 9일&#10;초등부	소망반	이바다	2016-07-21">${esc(txt)}</textarea><p class="s" style="margin-top:8px">전화번호나 주소 같은 다른 칸은 저장하지 않아요. 생일은 달과 날만 남겨요. ${open ? `이름만 붙여넣으면 지금 펼친 ${esc(DS[i])} ${esc(X.rooms()[d][open].n)}에 넣어요.` : '이름만 있는 명단은 아래에서 반을 펼친 뒤 붙여넣어 주세요.'}</p>
<div class="chips" style="margin-top:14px"><button data-s="rep:0" aria-pressed="${!rep}">학생 추가하기</button><button data-s="rep:1" aria-pressed="${rep}">이 명단으로 바꾸기</button></div><p class="s" style="margin-top:8px">${rep ? '붙여넣은 반은 이 명단과 똑같아져요. 빠진 학생의 기록은 선생님 수첩에 보관돼요.' : '지금 있는 학생은 그대로 두고, 새 이름만 더해요.'}</p><div class="act" style="margin-top:14px"><button class="go" data-s="see">미리보기</button></div>${pvHtml()}</details></div>
<div class="card"><h2>부서와 반</h2><div class="chips" style="margin-top:14px">${A.map(([D, n]) => `<button data-s="d:${D}" aria-pressed="${D === d}">${esc(n)}</button>`).join('')}<button data-s="newd">부서 추가</button></div>
${d ? `<div class="dn"><label><span class="s">부서 이름</span><input id="sdn" maxlength="8" value="${esc(DS[i])}"></label><button data-s="hide">이 부서 쓰지 않기</button></div>
<h3 style="margin-top:24px">${esc(DS[i])}의 반 ${R.length}개</h3>${R.map(classRow).join('') || '<p class="s" style="margin-top:8px">아직 반이 없어요.</p>'}
<form id="saf" class="add"><input id="san" maxlength="80" aria-label="새 반 이름" placeholder="새 반 이름. 쉼표로 여러 개를 적어도 돼요"><button>반 만들기</button></form>
${free.length ? `<div class="need"><p><b>선생님이 신청하며 적은 반이 있어요.</b><br><span class="s">${free.map(([, a]) => `${esc(a.c)} (${esc(a.n)})`).join(', ')}</span></p><button data-s="pull">이 반들 만들기</button></div>` : ''}${R.length && waits.length && !free.length ? `<p class="s" style="margin-top:14px">담임 반이 정해지지 않은 선생님: ${waits.map(([, a]) => esc(a.n)).join(', ')}</p>` : ''}` : ''}</div>`;
    if (scrollY !== y) scrollTo(0, y);
  }
  /* 적는 중에 다른 곳에서 바뀐 내용이 와도 적던 글이 사라지지 않게, 칸에서 나온 뒤에 다시 그려요 */
  const busy = () => $('setup').contains(document.activeElement) && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
  const refresh = () => { if (pv) preview(); if (busy()) late = true; else draw(); };
  $('setup').addEventListener('focusout', () => setTimeout(() => { if (late && !busy()) draw(); }, 400));
  const rename = async (c, v) => {
    const n = tidy(v), old = X.rooms()[d][c].n; if (n === old) return; if (!n) { say('반 이름을 적어 주세요'); return draw(); }
    if (roomsOf(X.rooms(), d).some(([x, o]) => x !== c && key(o.n) === key(n))) { say('같은 이름의 반이 있어요'); return draw(); }
    const up = { [`room/${d}/${c}/n`]: n }, b = boss(d, c); if (b) seat(up, b, d, c, n); if (!await run(up, `${old} 이름을 ${n}으로 바꿨어요. 기록은 그대로예요`)) draw();
  };
  const make = async list => {
    const up = {}, R = roomsOf(X.rooms(), d), seen = new Set(R.map(([, o]) => key(o.n))); let o = Math.max(0, ...R.map(x => x[1].o || 0)), n = 0;
    for (const x of list.map(tidy).filter(Boolean)) { if (x.length > 10) return say(`‘${x.slice(0, 10)}…’ 이름은 10자까지 적을 수 있어요`); if (seen.has(key(x))) continue; seen.add(key(x)); const c = nid('c'); up[`room/${d}/${c}`] = { n: x, o: ++o }; link(up, d, c, x); n++; }
    if (!n) return say('이미 있는 반이에요'); if (await run(up, `반 ${n}개를 만들었어요`)) draw();
  };
  const S = {
    d(v) { if (dirty) return say('학생 명단을 먼저 저장하거나 되돌려 주세요'); d = v; open = ''; armed = ''; if (pv) preview(); draw(); },
    open(c) { if (dirty) return say('학생 명단을 먼저 저장하거나 되돌려 주세요'); open = open === c ? '' : c; armed = ''; load(); if (pv) preview(); draw(); },
    rep(v) { rep = v === '1'; if (pv) preview(); draw(); }, nopv() { pv = null; draw(); },
    see() { preview(); draw(); if (!pv) return say('명단을 붙여넣어 주세요'); $('setup').querySelector('.pv').scrollIntoView({ block: 'nearest' }); },
    async put() {
      if (dirty) return say('아래에서 고치던 학생 명단을 먼저 저장하거나 되돌려 주세요');
      preview(); if (!pv || !pv.list.length || pv.big) return; const up = {}, o = {}; let n = 0;
      pv.list.forEach(g => { const c = g.c || nid('c'); if (!g.c) { o[g.d] ??= Math.max(0, ...roomsOf(X.rooms(), g.d).map(x => x[1].o || 0)); up[`room/${g.d}/${c}`] = { n: g.n, o: ++o[g.d] }; link(up, g.d, c, g.n); } up[`kids/${g.d}/${c}`] = JSON.stringify(g.next); n += g.add.length; });
      const D = pv.list[0].d, k = pv.list.length; if (await run(up, `${k}개 반 명단을 저장했어요. 새 학생은 ${n}명이에요`)) { txt = ''; pv = null; d = D; open = ''; big = false; draw(); }
    },
    async newd() { const i = [...DS, '', '', ''].slice(0, 10).findIndex((n, i) => !n && i > 6), j = i < 0 ? DS.findIndex(n => !n) : i; if (j < 0) return say('부서는 10개까지 만들 수 있어요'); let n = '새 부서', x = 2; while (DS.includes(n)) n = '새 부서' + x++; if (await run({ ['cfg/dn/d' + j]: n }, '부서를 만들었어요. 이름을 고쳐 주세요')) { d = 'd' + j; open = ''; draw(); $('sdn')?.select(); } },
    async hide() { if (roomsOf(X.rooms(), d).length) return say('반이 있는 부서예요. 반을 먼저 없애 주세요'); if ([...vals(X.people()), ...vals(X.ask())].some(([, a]) => a.d === d)) return say('이 부서에 선생님이 있어서 감출 수 없어요'); if (act().length < 2) return say('부서가 하나는 있어야 해요'); const n = DS[+d[1]]; if (await run({ ['cfg/dn/' + d]: +d[1] > 6 ? null : '' }, `${n} 부서를 쓰지 않기로 했어요`)) draw(); },
    pull() { make([...new Set(T(d).filter(([, a]) => !a.k).map(([, a]) => a.c))]); },
    plus() { rows.push({ id: nid('r'), n: '', b: '', to: open }); dirty = true; draw(); $('setup').querySelector(`[data-k="${rows.length - 1}:n"]`).focus(); },
    cut(i) { const k = rows.splice(+i, 1)[0]; dirty = true; draw(); say(k.n ? `${k.n} 학생을 뺐어요. 저장하면 바뀌어요` : '빈 줄을 뺐어요'); }, undo() { load(); draw(); },
    async keep() {
      const L = rows.filter(k => tidy(k.n)), wrong = L.find(k => tidy(k.b) && !birth(k.b)); if (wrong) return say(`${tidy(wrong.n)} 생일을 ‘3월 9일’처럼 적어 주세요`);
      const up = {}, put = (c, a) => up[`kids/${d}/${c}`] = a.length ? JSON.stringify(a) : null, cl = k => ({ id: k.id, n: tidy(k.n), b: birth(k.b) }); put(open, L.filter(k => k.to === open).map(cl));
      [...new Set(L.map(k => k.to))].filter(c => c !== open).forEach(c => put(c, [...kidsOf(d, c), ...L.filter(k => k.to === c).map(cl)]));
      if (await run(up, '학생 명단을 저장했어요')) { dirty = false; load(); draw(); }
    },
    async drop(c) {
      if (boss(d, c)) return say('담임을 ‘아직 없어요’로 바꾼 뒤에 없앨 수 있어요');
      if (armed !== c) { armed = c; return draw(); }
      armed = ''; const n = X.rooms()[d][c].n; dirty = false; if (await run({ [`room/${d}/${c}`]: null, [`kids/${d}/${c}`]: null }, n + '을 없앴어요')) { open = ''; draw(); }
    },
  };
  $('setup').addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b) return; const [a, v] = b.dataset.s.split(':'); S[a](v); });
  $('setup').addEventListener('input', e => {
    if (e.target.id === 'stx') txt = e.target.value;
    if (e.target.dataset.k) { const [i, f] = e.target.dataset.k.split(':'); rows[i][f] = e.target.value; dirty = true; const k = $('setup').querySelector('[data-s=keep]'); if (k) k.disabled = false; }
  });
  $('setup').addEventListener('change', async e => {
    const t = e.target;
    if (t.dataset.rn) rename(t.dataset.rn, t.value);
    if (t.id === 'sdn') { const n = tidy(t.value), i = +d[1]; if (n === DS[i]) return; if (!n || DS.some((x, j) => j !== i && x && key(x) === key(n))) { say(n ? '같은 이름의 부서가 있어요' : '부서 이름을 적어 주세요'); return draw(); } if (!await run({ ['cfg/dn/' + d]: n }, `부서 이름을 ${n}로 바꿨어요`)) draw(); }
    if (t.dataset.bs) {
      const c = t.dataset.bs, up = {}, o = boss(d, c), n = X.rooms()[d][c].n; if (o) { const { k, ...a } = o[1]; up['mem/' + o[0]] = a; }
      const w = T(d).find(([u]) => u === t.value); if (w) seat(up, w, d, c, n); t.blur(); if (await run(up, w ? `${w[1].n} 선생님이 ${n} 담임이 됐어요` : `${n} 담임을 비웠어요`)) draw(); else draw();
    }
  });
  $('setup').addEventListener('submit', e => { e.preventDefault(); if (e.target.id === 'saf') make($('san').value.split(/[,\n]/)); });
  $('setup').addEventListener('toggle', e => { if (e.target.id === 'big') big = e.target.open; }, true);
  return { draw, refresh };
}
