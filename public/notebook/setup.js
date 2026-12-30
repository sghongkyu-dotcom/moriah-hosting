/* 교사 수첩 초기 세팅 (교육위원만): 부서, 반, 담임, 학생 명단
   tn/room/<부서>/<반> = {n: 반 이름, o: 순서}      로그인한 사람은 읽을 수 있어요 (신청할 때 반을 골라요)
   tn/kids/<부서>/<반> = 학생 [{id, n: 이름, b: 생일}] 교육위원과 그 반 담임만 읽어요
   선생님이 적은 출결, 심방, 기도는 선생님 수첩(cls, priv)에 따로 있어서 여기서 이름이나 명단을 바꿔도 지워지지 않아요. */
import { DS, $, esc, say } from './notebook.js';

/* 사역교사: 반을 맡지 않는 선생님. 반 번호(k)가 없고 반 이름 자리에 이 말이 적혀 있어요 */
export const MIN = '사역교사', isMin = a => !!a && a.r === 't' && !a.k && a.c === MIN;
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
/* 양식은 부서마다 달라서 맞추라고 하지 않아요. 읽을 수 있는 모양:
   1) 제목 줄이 있는 표 (칸 순서는 상관없고, 이름 칸이 여러 번 나와도 돼요)   2) 제목 줄이 없는 표
   3) 반 이름이 윗줄에 나란히 있고 아래로 이름이 적힌 표   4) 한글, 카톡, 메모의 글 ("소망반: 김하늘, 이바다")
   잘못 읽은 칸은 pick(칸마다 n c d b '')으로 고치고, 나머지는 미리보기에서 고쳐요. 모두 이 화면 안에서만 읽어요 */
function cells(t, sep) {
  const rows = [[]]; let c = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const x = t[i];
    if (q) { if (x === '"') { if (t[i + 1] === '"') { c += x; i++; } else q = false; } else c += x; }
    else if (x === '"' && !c) q = true;
    else if (x === sep) { rows.at(-1).push(c); c = ''; }
    else if (x === '\n') { rows.at(-1).push(c); c = ''; rows.push([]); }
    else c += x;
  }
  rows.at(-1).push(c); return rows.map(r => r.map(tidy));
}
const HEAD = { n: /^(학생|아동|어린이|아이|친구|유아|영아|원아|재적)?(이름|성명|성함|명단)$|^(학생|아동|어린이|원아|학생명|아동명)$/, d: /^(소속)?부서(명|이름)?$|^소속$/, c: /^(소속|배정|담당)?(반|반이름|반명|학급|분반|조|셀)$/, b: /^(생일|생년월일|출생일|출생)$/ };
const role = x => { const k = key(x).replace(/[(\[].*$|[*:.]/g, ''); return Object.keys(HEAD).find(f => HEAD[f].test(k)) || ''; };
const NOTNAME = /^(남|여|남자|여자|남성|여성|남아|여아|학생|교사|재적|출석|결석|양력|음력|합계|총원|인원|이름|성명|번호|연번|순번|비고|명단|반장|신급|세례|유아세례|학습|입교|주소|연락처|전화|전화번호|학교|학년|성별|보호자|부모|담임|선생님|새친구|장결|장기결석)$/;
const TEACH = /^(담임|부담임|교사|선생님|부장|간사|담당)(교사|선생님|교역자)?$/;
const SUR = '김이박최정강조윤장임한오서신권황안송전홍유고문양손배백허남심노하곽성차주우구민류나진지엄채원천방공현함변염여추도소석선설마길연위표명기반왕금옥육인맹제모탁국어은편용예경봉사부';
const isName = s => /^[가-힣]{2,6}[A-Za-z0-9]?$/.test(key(s)) && !NOTNAME.test(key(s)) || /^[A-Za-z][A-Za-z .'-]{1,11}$/.test(s);
const like = s => { const k = key(s); return isName(s) ? /^[가-힣]{2,4}[A-Z0-9]?$/.test(k) && SUR.includes(k[0]) && !/(학교|교회|아파트|[초중고]교)$/.test(k) ? 1 : .3 : 0; };
const bare = s => tidy(s).replace(/^[\s\-–•·*○●◆■□▶★☆#]+/, '').replace(/^\d{1,3}\s*[.)번]\s*(?=\D)/, '').trim(), clean = s => bare(s).replace(/\s*[(\[（].*$/, '').replace(/^\d{1,3}\s+/, '').trim();
const PHONE = /\+?\d{2,3}[-. ]\d{3,4}[-. ]\d{4}|01\d{8,9}/g, BD = /(?:\d{4}|\d{2})\s*[.\-/년]\s*\d{1,2}\s*[.\-/월]\s*\d{1,2}\s*일?\.?|\d{1,2}\s*월\s*\d{1,2}\s*일?|\d{1,2}\/\d{1,2}|\b\d{8}\b|\b\d{6}\b/g;
export const deptOf = s => { const k = key(s).replace(/^교회학교/, ''); return k ? DS.findIndex(n => n && (key(n) === k || key(n) === k + '부')) : -1; };
export function readList(text, rooms, base = {}, pick) {
  const t = String(text).replace(/\r\n?/g, '\n'), L = [], miss = [];
  const known = (c, D) => (D ? [D] : DS.map((_, i) => 'd' + i)).some(D => roomsOf(rooms, D).some(([, o]) => ck(o.n) === ck(c)));
  /* 글 전체가 '부서', '반', '부서 반'이면 {d: 부서 글, c: 반 글} */
  const place = (s, cur) => {
    let x = tidy(bare(s).replace(/[<>【】\[\]《》「」]/g, ' ').replace(/\(.*?\)|（.*?）/g, ' ').replace(/\d{4}\s*(년도|학년도|년)?/g, ' ').replace(/(학생|재적|어린이)?\s*(명단|명부|출석부|현황|교적)/g, ' ').replace(/\s\d+\s*명|[:：]\s*$/g, ' ').replace(/담임.*$/, '').replace(/^교회학교\s*/, '')), d = '';
    if (!x) return null; const w = x.split(/[\s\-/>]+/); if (deptOf(w[0]) >= 0) { d = w[0]; x = tidy(x.slice(d.length).replace(/^[\s\-/>]+/, '')); }
    if (!x) return { d, c: '' }; const D = deptOf(d || cur);
    return x.length <= 12 && (/[^\s]반$/.test(x) && !/[,]/.test(x) || !/\s/.test(x) && known(x, D >= 0 ? 'd' + D : base.d)) ? { d, c: x } : null;
  };
  let ld = '', lc = ''; const go = p => { if (p.d) { if (key(p.d) !== key(ld)) lc = ''; ld = p.d; } if (p.c) lc = p.c; };
  const put = (line, n, b, d = ld, c = lc) => L.push({ line, dt: d, c, n, b: birth(b) || tidy(b).slice(0, 12) });
  const lost = (i, r) => miss.push({ line: i + 1, text: r.filter(Boolean).join(' ').slice(0, 24) });
  const sep = t.includes('\t') ? '\t' : ',', T = cells(t, sep), named = r => r.filter(x => role(x)).length > 1 || r.filter(Boolean).length === 1 && role(r.find(Boolean)) === 'n';
  if (sep === '\t' || T.some(r => r.some(x => role(x) === 'n') && named(r))) {
    const W = Math.max(...T.map(r => r.length)), heads = r => r.some(x => role(x) === 'n') && named(r) && !r.some(x => birth(x));
    const tops = r => { const o = {}; r.forEach((x, j) => { const p = x && place(x, ld); if (p && p.c) o[j] = p; }); return o; };
    /* 제목 줄이 없을 때는 칸마다 무엇이 많은지 보고 정해요 */
    const guess = () => {
      const cnt = f => [...Array(W)].map((_, j) => T.reduce((s, r) => s + (r[j] && r.filter(Boolean).length > 1 ? f(r[j]) : 0), 0)), o = Array(W).fill('');
      const best = (f, a) => { let k = -1; a.forEach((v, j) => { if (v > 0 && !o[j] && (k < 0 || v > a[k])) k = j; }); if (k >= 0) o[k] = f; };
      best('d', cnt(x => deptOf(x) >= 0 ? 1 : 0)); best('c', cnt(x => place(x, ld)?.c ? 1 : 0)); best('b', cnt(x => birth(x) ? 1 : 0)); best('n', cnt(x => like(clean(x)))); return o;
    };
    let H = null, top = null, first = T.findIndex(heads), G = T.findIndex(r => Object.keys(tops(r)).length > 1);
    const any = first >= 0 || G >= 0, shown = pick || (first >= 0 ? [...Array(W)].map((_, j) => role(T[first][j] || '')) : G >= 0 ? [...Array(W)].map((_, j) => tops(T[G])[j] ? 'n' : '') : guess());
    if (!any || pick) H = shown;
    T.forEach((r, i) => {
      const full = r.filter(Boolean); if (!full.length) return;
      if (heads(r)) { if (!pick) H = [...Array(W)].map((_, j) => role(r[j] || '')); if (H.includes('c')) top = null; return; }
      const o = tops(r), nt = Object.keys(o).length;
      if (nt > 1 && !(H && H.includes('c'))) { top = o; if (!pick) H = [...Array(W)].map((_, j) => o[j] ? 'n' : ''); return; }
      if (full.length === 1) { const p = place(full[0], ld); if (p) { if (p.c) top = null; return go(p); } }
      if (r.some(x => TEACH.test(key(x)) && r.indexOf(x) < 2) && !(H && H.includes('c') && r[H.indexOf('c')])) return;
      if (!H) return;   // 제목 줄 위에 적힌 글
      const of = f => H.flatMap((x, j) => x === f ? [j] : []), N = of('n'), one = (f, k) => { const a = of(f); return a.length === N.length ? r[a[k]] || '' : f === 'b' && N.length > 1 ? '' : r[a[0]] || ''; };
      if (N.length < 2) { const d = one('d', 0), c = one('c', 0), p = c && deptOf(d) < 0 && place(c, ld); go(p && p.d ? { d: p.d, c: p.c } : { d, c }); }
      let got = 0;
      N.forEach((j, k) => {
        const n = clean(r[j] || ''); if (!n || !/[가-힣A-Za-z]/.test(n) || NOTNAME.test(key(n)) || role(n)) return; if (n.length > 12) return;
        if (N.length > 1) { const d = one('d', k), c = one('c', k); if (d || c) go({ d, c }); }
        const w = top && Object.keys(top).map(Number).filter(x => x <= j).pop(), p = w != null ? top[w] : null; got++;
        put(i + 1, n, one('b', k) || (r[j].match(BD) || [])[0] || '', p && p.d || ld, p ? p.c : lc);
      });
      if (!got && full.length > 1 && !/^(합계|계|총계|총원|소계)$/.test(key(full[0])) && full.some(x => /[가-힣]/.test(x) && !NOTNAME.test(key(x)))) lost(i, r);
    });
    return { items: L, miss, cols: W > 1 ? { roles: shown, rows: T.filter(r => r.some(Boolean)).slice(0, 4) } : null };
  }
  /* 글로 적힌 명단: 반 이름을 만나면 그 뒤 이름은 모두 그 반이에요 */
  t.split('\n').forEach((raw, i) => {
    let s = bare(raw); if (!s) return; const h = place(s, ld); if (h) return go(h);
    const m = /^(.{1,24}?)\s*[:：]\s*(.*)$/.exec(s); if (m) { const p = place(m[1], ld); if (p) { go(p); s = m[2]; } else if (TEACH.test(key(m[1]))) return; else if (role(m[1]) === 'n') s = m[2]; }
    const B = [], hold = x => { B.push(x); return ` \u0001${B.length - 1} `; }, list = /[,，、;·|]/.test(s);
    s = s.replace(PHONE, ' ').replace(BD, x => birth(x) ? hold(x) : x).replace(/[(\[（]([^)\]）]*)[)\]）]/g, (_, x) => ' ' + (x.match(/\u0001\d+/g) || []).join(' ') + ' ');
    const W = s.split(/[\s,，、;·|/]+/).filter(Boolean), n0 = L.length; let pre = '', moved = false;
    for (let k = 0; k < W.length; k++) {
      let x = W[k];
      if (x[0] === '\u0001') { if (L.length > n0 && !L.at(-1).b) L.at(-1).b = birth(B[+x.slice(1)]); continue; }
      x = x.replace(/^\d{1,3}[.)번](?=\D)/, ''); if (!x || /^\d+[.)명]?$/.test(x)) continue;
      if (TEACH.test(key(x))) { k++; continue; } if (/(선생님|교사|전도사|목사|집사|권사)$/.test(W[k + 1] || '') && L.length === n0) { k++; continue; }
      if (/^\d+학년$/.test(x)) { pre = x + ' '; continue; }
      if (deptOf(x) >= 0) { go({ d: x, c: '' }); moved = true; continue; }
      const p = place(pre + x, ld); if (p && p.c) { go(p); pre = ''; moved = true; continue; } pre = '';
      if (/^[가-힣]$/.test(x) && SUR.includes(x) && /^[가-힣]{1,2}$/.test(W[k + 1] || '')) x += W[++k];
      if (isName(x) && (L.length === n0 || list || like(x) === 1)) put(i + 1, x, '');
    }
    if (L.length === n0 && !moved && /[가-힣A-Za-z]/.test(s)) lost(i, [raw]);
  });
  return { items: L, miss, cols: null };
}
/* 읽은 학생을 반별로 묶어요. 부서나 반을 모르는 묶음은 need 가 있어서 화면에서 정해야 저장할 수 있어요 */
export function settle(items, rooms, base = {}) {
  const G = new Map();
  items.forEach((x, i) => {
    let D = x.d || (x.dt ? deptOf(x.dt) >= 0 ? 'd' + deptOf(x.dt) : '' : base.d || ''); const c = tidy(x.c || base.c || '');
    if (!D && !x.dt && c) { const h = DS.flatMap((n, i) => n && roomsOf(rooms, 'd' + i).some(([, o]) => ck(o.n) === ck(c)) ? ['d' + i] : []); if (h.length === 1) D = h[0]; }
    const L = D ? roomsOf(rooms, D) : [], own = c && (L.find(([, o]) => key(o.n) === key(c)) || L.find(([, o]) => ck(o.n) === ck(c)))?.[0] || '';
    const k = (D || '?' + key(x.dt)) + '|' + (own || ck(c)), g = G.get(k) || { k, d: D, dt: x.dt, c: own, n: own ? rooms[D][own].n : c, rows: [], ix: [], dup: 0, need: !D ? 'd' : !c ? 'c' : !own && c.length > 10 ? 'l' : '' }; G.set(k, g);
    const b = birth(x.b); g.ix.push(i); if (!tidy(x.n)) return; if (g.rows.some(y => key(y.n) === key(x.n) && y.b === b)) g.dup++; else g.rows.push({ n: tidy(x.n), b });
  });
  return [...G.values()].sort((a, b) => !!b.need - !!a.need);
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
  let d = '', open = '', rows = null, dirty = false, txt = '', rep = false, pv = null, got = null, pick = null, to = { d: '', c: '' }, wide = new Set(), view = [], armed = '', late = false, big = true;
  const kidsOf = (D, c) => read((X.kids()[D] || {})[c]), T = D => vals(X.people()).filter(([, a]) => a.r === 't' && a.d === D), boss = (D, c) => T(D).find(([, a]) => a.k === c);
  const act = i => DS.map((n, i) => ['d' + i, n]).filter(x => x[1]);
  const load = () => { rows = open ? kidsOf(d, open).map(k => ({ ...k, to: open })) : null; dirty = false; };
  const run = async (up, ok) => { if (X.denied()) { say('새 규칙을 게시한 뒤 새로고침해 주세요'); return false; } try { await X.save(up); if (ok) say(ok); return true; } catch (e) { console.warn(e.code || e); say(/PERMISSION/i.test(e.code || e.message) ? '저장할 권한이 아직 없어요. 위쪽 안내를 봐 주세요' : '저장하지 못했어요. 인터넷 연결을 확인해 주세요'); return false; } };
  /* 반을 새로 만들 때, 같은 이름으로 이미 쓰고 있던 선생님이 한 분이면 담임으로 이어요 */
  const link = (up, D, c, n) => { const L = T(D).filter(([u, a]) => !a.k && !isMin(a) && ck(a.c) === ck(n) && !up['mem/' + u]); if (L.length === 1) seat(up, L[0], D, c, n); };
  const seat = (up, [u, a], D, c, n) => { up['mem/' + u] = { ...a, k: c, c: n }; up[`dept/${D}/${u}/c`] = n; };

  /* got: 붙여넣은 글에서 읽은 것(화면에서 고칠 수 있어요), pv: 지금 명단과 견준 결과 */
  const scan = () => { got = txt.trim() ? readList(txt, X.rooms(), to, pick) : null; if (got) got.items.forEach(x => { if (!x.dt && to.d) x.d = to.d; if (!x.c && to.c) x.c = to.c; }); wide.clear(); preview(); };
  const preview = () => {
    pv = null; if (!got) return;
    const L = settle(got.items, X.rooms());
    pv = { need: L.filter(g => g.need), list: L.filter(g => !g.need && g.rows.length).map(g => ({ ...g, ...plan(g.c ? kidsOf(g.d, g.c) : [], g.rows, rep) })) }; pv.all = [...pv.need, ...pv.list];
    const all = {}; X.rooms() && act().forEach(([D]) => roomsOf(X.rooms(), D).forEach(([c]) => { const g = pv.list.find(g => g.d === D && g.c === c); (g ? g.next : kidsOf(D, c)).forEach(k => (all[D + key(k.n)] ||= []).push(c)); }));
    pv.list.filter(g => !g.c).forEach(g => g.next.forEach(k => (all[g.d + key(k.n)] ||= []).push('+' + g.n)));
    pv.also = [...new Set(pv.list.flatMap(g => g.add.filter(k => new Set(all[g.d + key(k.n)]).size > 1).map(k => k.n)))];
    pv.big = pv.list.find(g => g.next.length > 200);
  };
  const names = (L, n = 6) => L.slice(0, n).map(k => esc(k.n)).join(', ') + (L.length > n ? ` 외 ${L.length - n}명` : '');
  const dopt = (v, none) => `<option value="">${none}</option>` + act().map(([D, n]) => `<option value="${D}" ${v === D ? 'selected' : ''}>${esc(n)}</option>`).join('');
  const kinds = [['', '쓰지 않는 칸'], ['n', '이름'], ['c', '반'], ['d', '부서'], ['b', '생일']];
  const pickHtml = () => { const C = got.cols; if (!C) return ''; return `<details class="pk" ${pick || !got.items.length || got.miss.length > got.items.length ? 'open' : ''}><summary>칸이 잘못 읽혔으면 여기서 골라 주세요</summary><div class="ps"><table><tr>${C.roles.map((v, j) => `<th><select data-pk="${j}" aria-label="${j + 1}번째 칸">${kinds.map(([k, t]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${t}</option>`).join('')}</select></th>`).join('')}</tr>${C.rows.map(r => `<tr>${C.roles.map((_, j) => `<td>${esc(r[j] || '')}</td>`).join('')}</tr>`).join('')}</table></div></details>`; };
  const grp = (g, i) => {
    const on = g.ix.some(x => wide.has(got.items[x])), bad = g.ix.filter(x => tidy(got.items[x].b) && !birth(got.items[x].b)).length;
    const why = g.need === 'd' ? (g.dt ? `‘${esc(g.dt)}’라는 부서가 없어요. 어느 부서인지 골라 주세요` : '어느 부서인지 골라 주세요') : g.need === 'c' ? '반 이름을 적거나 골라 주세요' : g.need === 'l' ? '반 이름을 10자까지로 줄여 주세요' : '';
    return `<div class="row pg ${g.need ? 'nd' : ''}">${why ? `<p class="why"><b>${why}</b></p>` : ''}<div class="gh"><label><span class="s">부서</span><select data-pd="${i}">${dopt(g.d, '골라 주세요')}</select></label><label><span class="s">반</span><input data-pc="${i}" list="pl${i}" maxlength="10" placeholder="반 이름" value="${esc(g.n)}"><datalist id="pl${i}">${g.d ? roomsOf(X.rooms(), g.d).map(([, o]) => `<option value="${esc(o.n)}">`).join('') : ''}</datalist></label>${g.need || g.c ? '' : '<span class="tag">새 반</span>'}</div>
<p class="s">${g.need ? `${g.rows.length}명 (${names(g.rows)})` : [g.add.length && `새로 ${g.add.length}명 (${names(g.add)})`, g.keep && `그대로 ${g.keep}명`, g.chg && `생일 바뀜 ${g.chg}명`, g.dup && `두 번 적힌 ${g.dup}명은 한 번만`].filter(Boolean).join(' · ')}</p>${bad ? `<p class="s"><b>생일을 읽지 못한 학생이 ${bad}명 있어요.</b> 그대로 저장하면 이름만 넣어요.</p>` : ''}${!g.need && g.gone.length ? `<p class="s"><b>${rep ? '명단에서 빠져요' : '붙여넣은 명단에 없지만 그대로 둬요'}</b> ${names(g.gone, 12)}</p>` : ''}
<div class="act"><button data-s="wide:${i}" aria-expanded="${on}">${on ? '학생 접기' : '학생 고치기'}</button><button data-s="skip:${i}" class="lo">이 묶음 빼기</button></div>
${on ? `<div class="pn">${g.ix.map(x => { const k = got.items[x]; return `<div><input data-pi="${x}:n" maxlength="12" aria-label="학생 이름" value="${esc(k.n)}"><input data-pi="${x}:b" maxlength="12" aria-label="${esc(k.n)} 생일" placeholder="생일" value="${esc(k.b)}"><button data-s="out:${x}" aria-label="${esc(k.n)} 빼기">빼기</button></div>`; }).join('')}</div>` : ''}</div>`;
  };
  const pvHtml = () => {
    if (!pv) return ''; const L = pv.list, add = L.reduce((s, g) => s + g.add.length, 0), nw = L.filter(g => !g.c).length, M = got.miss, wait = pv.need.reduce((s, g) => s + g.rows.length, 0);
    return `<div class="pv" role="status"><h3>${pv.all.length ? '이렇게 읽었어요' : '이름을 찾지 못했어요'}</h3>${L.length ? `<p class="s">${L.length}개 반, 새 학생 ${add}명${nw ? `, 새로 만드는 반 ${nw}개` : ''}. 틀린 곳은 바로 고칠 수 있고, 저장하기 전에는 아무것도 바뀌지 않아요.</p>` : pv.all.length ? '' : `<p class="s">${got.cols ? '아래에서 어느 칸이 이름인지 골라 주세요.' : '학생 이름이 들어 있는 글인지 확인해 주세요.'}</p>`}${pickHtml()}
${(view = pv.all).map(grp).join('')}
${pv.also.length ? `<p class="warn">같은 부서의 다른 반에도 있는 이름이에요. 반을 옮긴 학생이면 예전 반에서 빼 주세요.<br><b>${pv.also.slice(0, 12).map(esc).join(', ')}</b></p>` : ''}${M.length ? `<div class="warn"><b>이름을 찾지 못해 건너뛴 줄이에요</b><ul>${M.slice(0, 8).map(e => `<li>${e.line}번째 줄 ${esc(e.text)}</li>`).join('')}${M.length > 8 ? `<li>외 ${M.length - 8}줄</li>` : ''}</ul></div>` : ''}${pv.big ? `<p class="warn">${esc(pv.big.n)}이 200명을 넘어요. 반 칸을 확인해 주세요.</p>` : ''}
${wait ? `<p class="s" style="margin-top:14px"><b>${wait}명은 부서와 반을 정하거나 빼야 저장할 수 있어요.</b></p>` : ''}<div class="act" style="margin-top:16px"><button class="go" data-s="put" ${L.length && !pv.big && !wait ? '' : 'disabled'}>이대로 저장하기</button><button data-s="nopv">취소</button></div></div>`;
  };
  const classRow = ([c, o]) => {
    const n = kidsOf(d, c).length, b = boss(d, c), on = open === c;
    return `<div class="cl ${on ? 'on' : ''}"><div class="cr"><label><span class="s">반 이름</span><input data-rn="${c}" maxlength="10" value="${esc(o.n)}"></label><label><span class="s">담임 선생님</span><select data-bs="${c}"><option value="">아직 없어요</option>${T(d).map(([u, a]) => `<option value="${esc(u)}" ${b && b[0] === u ? 'selected' : ''}>${esc(a.n)}${a.k && a.k !== c ? ` (지금 ${esc(a.c)})` : ''}</option>`).join('')}</select></label><button data-s="open:${c}" aria-expanded="${on}">학생 ${n}명 ${on ? '접기' : '보기'}</button></div>${on ? edit(c) : ''}</div>`;
  };
  const edit = c => `<div class="ed">${rows.map((k, i) => `<div class="kr"><input data-k="${i}:n" maxlength="12" aria-label="학생 이름" value="${esc(k.n)}"><input data-k="${i}:b" maxlength="12" aria-label="${esc(k.n)} 생일" placeholder="생일 예: 3월 9일" value="${esc(k.b)}"><select data-k="${i}:to" aria-label="${esc(k.n)} 반">${roomsOf(X.rooms(), d).map(([x, o]) => `<option value="${x}" ${k.to === x ? 'selected' : ''}>${esc(o.n)}</option>`).join('')}</select><button data-s="cut:${i}" aria-label="${esc(k.n)} 명단에서 빼기">빼기</button></div>`).join('') || '<p class="s">아직 학생이 없어요. 한 명씩 추가하거나 여러 명을 붙여넣어 주세요.</p>'}
<div class="act" style="margin-top:12px"><button data-s="plus">학생 한 명 추가</button><button data-s="many">이름 여러 명 붙여넣기</button><button class="go" data-s="keep" ${dirty ? '' : 'disabled'}>학생 명단 저장하기</button>${dirty ? '<button data-s="undo">되돌리기</button>' : ''}<button data-s="drop:${c}" class="lo">${armed === c ? '한 번 더 누르면 반이 없어져요' : '이 반 없애기'}</button></div><p class="s" style="margin-top:10px">명단에서 빼거나 반을 옮겨도 예전 선생님이 적은 기록은 지워지지 않고 보관돼요. 옮긴 반에서는 새로 적기 시작해요.</p></div>`;
  function draw() {
    if (!X.ready()) { $('setup').innerHTML = '<div class="card"><p class="s">명단을 불러오는 중이에요.</p></div>'; return; }
    const A = act(); if (!A.some(x => x[0] === d)) { d = A[0]?.[0] || ''; open = ''; rows = null; }
    if (open && !(X.rooms()[d] || {})[open]) { open = ''; rows = null; } if (open && !dirty) load();
    const R = roomsOf(X.rooms(), d), all = A.flatMap(([D]) => roomsOf(X.rooms(), D).map(([c]) => [D, c])), free = T(d).filter(([, a]) => !a.k && !isMin(a) && !R.some(([c, o]) => ck(o.n) === ck(a.c))), i = +d[1], sit = all.filter(([D, c]) => boss(D, c)).length;
    const waits = T(d).filter(([, a]) => !a.k && !isMin(a));
    late = false; const y = scrollY;
    $('setup').innerHTML = `${X.denied() ? '<div class="card warn2"><h2>새 권한 규칙을 게시해야 쓸 수 있어요</h2><p>Firebase에 새 규칙을 게시한 뒤 이 화면을 새로고침해 주세요. 그전에는 저장되지 않아요.</p></div>' : ''}
<div class="card"><h2>수첩을 처음 준비해요</h2><p class="s">반과 학생을 넣고 담임 선생님을 정하면, 선생님 수첩에 우리 반 아이들이 바로 나타나요.</p><div class="fig"><div><b>${A.length}개</b>부서</div><div><b>${all.length}개</b>반</div><div><b>${all.reduce((s, [D, c]) => s + kidsOf(D, c).length, 0)}명</b>학생</div><div><b>${sit}개</b>담임이 정해진 반</div></div></div>
<div class="card"><details id="big" ${big ? 'open' : ''}><summary><h2>학생 명단 붙여넣기</h2></summary><p class="s">양식은 맞추지 않아도 돼요. 엑셀, 한글, 카톡, 메모 어디서든 명단을 그대로 복사해 붙여넣어 주세요. 한 명씩 적으시려면 아래 ‘부서와 반’에서 적을 수 있어요.</p><textarea id="stx" rows="7" aria-label="학생 명단" placeholder="소망반: 김하늘, 이바다&#10;믿음반: 박산, 최들&#10;&#10;엑셀 표를 그대로 붙여넣어도 돼요">${esc(txt)}</textarea>
<div class="gh"><label><span class="s">명단에 부서가 없으면</span><select id="stod">${dopt(to.d, '나중에 고를게요')}</select></label><label><span class="s">명단에 반이 없으면</span><input id="stoc" maxlength="10" list="stol" placeholder="반 이름" value="${esc(to.c)}"><datalist id="stol">${to.d ? roomsOf(X.rooms(), to.d).map(([, o]) => `<option value="${esc(o.n)}">`).join('') : ''}</datalist></label></div><p class="s" style="margin-top:8px">이름, 반, 부서, 생일만 저장해요. 전화번호나 주소는 버리고, 생일은 달과 날만 남겨요.</p>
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
  const later = () => { late = true; setTimeout(() => { if (late && !busy()) draw(); }, 400); };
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
    rep(v) { rep = v === '1'; if (pv) preview(); draw(); }, nopv() { pv = got = pick = null; draw(); },
    wide(i) { const L = view[i].ix.map(x => got.items[x]), on = L.some(k => wide.has(k)); L.forEach(k => on ? wide.delete(k) : wide.add(k)); draw(); }, out(i) { const k = got.items.splice(+i, 1)[0]; preview(); draw(); say(`${k.n || '빈 줄'}${k.n ? ' 학생을' : '을'} 뺐어요`); },
    skip(i) { const x = new Set(view[i].ix); got.items = got.items.filter((_, j) => !x.has(j)); preview(); draw(); say(`${x.size}명을 뺐어요. 다시 넣으려면 미리보기를 눌러 주세요`); },
    many() { if (dirty) return say('학생 명단을 먼저 저장하거나 되돌려 주세요'); to = { d, c: X.rooms()[d][open].n }; big = true; pv = got = pick = null; txt = ''; draw(); $('big').scrollIntoView({ block: 'start' }); $('stx').focus({ preventScroll: true }); },
    see() { pick = null; scan(); draw(); if (!pv) return say('명단을 붙여넣어 주세요'); $('setup').querySelector('.pv').scrollIntoView({ block: 'nearest' }); },
    async put() {
      if (dirty) return say('아래에서 고치던 학생 명단을 먼저 저장하거나 되돌려 주세요');
      preview(); if (!pv || !pv.list.length || pv.big || pv.need.some(g => g.rows.length)) return draw(); const up = {}, o = {}; let n = 0;
      pv.list.forEach(g => { const c = g.c || nid('c'); if (!g.c) { o[g.d] ??= Math.max(0, ...roomsOf(X.rooms(), g.d).map(x => x[1].o || 0)); up[`room/${g.d}/${c}`] = { n: g.n, o: ++o[g.d] }; link(up, g.d, c, g.n); } up[`kids/${g.d}/${c}`] = JSON.stringify(g.next); n += g.add.length; });
      const D = pv.list[0].d, k = pv.list.length; if (await run(up, `${k}개 반 명단을 저장했어요. 새 학생은 ${n}명이에요`)) { txt = ''; pv = got = pick = null; to = { d: '', c: '' }; d = D; open = ''; big = false; draw(); }
    },
    async newd() { const i = [...DS, '', '', ''].slice(0, 10).findIndex((n, i) => !n && i > 6), j = i < 0 ? DS.findIndex(n => !n) : i; if (j < 0) return say('부서는 10개까지 만들 수 있어요'); let n = '새 부서', x = 2; while (DS.includes(n)) n = '새 부서' + x++; if (await run({ ['cfg/dn/d' + j]: n }, '부서를 만들었어요. 이름을 고쳐 주세요')) { d = 'd' + j; open = ''; draw(); $('sdn')?.select(); } },
    async hide() { if (roomsOf(X.rooms(), d).length) return say('반이 있는 부서예요. 반을 먼저 없애 주세요'); if ([...vals(X.people()), ...vals(X.ask())].some(([, a]) => a.d === d)) return say('이 부서에 선생님이 있어서 감출 수 없어요'); if (act().length < 2) return say('부서가 하나는 있어야 해요'); const n = DS[+d[1]]; if (await run({ ['cfg/dn/' + d]: +d[1] > 6 ? null : '' }, `${n} 부서를 쓰지 않기로 했어요`)) draw(); },
    pull() { make([...new Set(T(d).filter(([, a]) => !a.k && !isMin(a)).map(([, a]) => a.c))]); },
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
  $('setup').addEventListener('click', e => { if (e.target.closest('#big > summary')) big = !$('big').open; const b = e.target.closest('[data-s]'); if (!b) return; const [a, v] = b.dataset.s.split(':'); S[a](v); });
  $('setup').addEventListener('input', e => {
    if (e.target.id === 'stx') txt = e.target.value;
    if (e.target.dataset.k) { const [i, f] = e.target.dataset.k.split(':'); rows[i][f] = e.target.value; dirty = true; const k = $('setup').querySelector('[data-s=keep]'); if (k) k.disabled = false; }
  });
  $('setup').addEventListener('change', async e => {
    const t = e.target;
    if (t.dataset.rn) rename(t.dataset.rn, t.value);
    if (t.id === 'stod') { to.d = t.value; draw(); } if (t.id === 'stoc') to.c = tidy(t.value);
    if (t.dataset.pk) { pick = [...got.cols.roles]; pick[+t.dataset.pk] = t.value; scan(); draw(); }
    if (t.dataset.pd) {   // 부서가 안 적힌 반이 여럿이면 한 번만 골라도 모두 채워요
      const g = view[+t.dataset.pd], L = !g.d && !g.dt && t.value ? view.filter(x => !x.d && !x.dt) : [g]; L.forEach(x => x.ix.forEach(i => { got.items[i].d = t.value; got.items[i].dt = ''; })); preview(); draw();
      if (L.length > 1) say(`${L.length}개 반을 모두 ${DS[+t.value[1]]}로 정했어요. 다르면 하나씩 고쳐 주세요`);
    }
    if (t.dataset.pc) { view[+t.dataset.pc].ix.forEach(i => { got.items[i].c = tidy(t.value); }); preview(); later(); }
    if (t.dataset.pi) { const [i, f] = t.dataset.pi.split(':'); got.items[+i][f] = f === 'b' ? birth(t.value) || tidy(t.value) : tidy(t.value); preview(); later(); }
    if (t.id === 'sdn') { const n = tidy(t.value), i = +d[1]; if (n === DS[i]) return; if (!n || DS.some((x, j) => j !== i && x && key(x) === key(n))) { say(n ? '같은 이름의 부서가 있어요' : '부서 이름을 적어 주세요'); return draw(); } if (!await run({ ['cfg/dn/' + d]: n }, `부서 이름을 ${n}로 바꿨어요`)) draw(); }
    if (t.dataset.bs) {
      const c = t.dataset.bs, up = {}, o = boss(d, c), n = X.rooms()[d][c].n; if (o) { const { k, ...a } = o[1]; up['mem/' + o[0]] = a; }
      const w = T(d).find(([u]) => u === t.value); if (w) seat(up, w, d, c, n); t.blur(); if (await run(up, w ? `${w[1].n} 선생님이 ${n} 담임이 됐어요` : `${n} 담임을 비웠어요`)) draw(); else draw();
    }
  });
  $('setup').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing && e.target.dataset.k && !/:to$/.test(e.target.dataset.k) && tidy(e.target.value)) { e.preventDefault(); S.plus(); } });
  $('setup').addEventListener('submit', e => { e.preventDefault(); if (e.target.id === 'saf') make($('san').value.split(/[,\n]/)); });
  $('setup').addEventListener('toggle', e => { if (e.target.id === 'big') big = e.target.open; }, true);
  return { draw, refresh };
}
