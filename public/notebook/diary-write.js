/* 3D 다이어리에서 적은 것을 저장하는 파일.
   대시보드와 결과가 꼭 같도록 따로 저장하지 않아요. 대시보드의 단추를 누르고, 대시보드의 적는 칸에 넣어서 저장해요.
   그래서 저장하는 자리, 달란트 보상, 긴급 알림, 되돌리기까지 대시보드에서 적은 것과 똑같아요.
   DO[역할][할 일](보낸 값, 자료) 은 저장했으면 true(또는 {ok, t}), 못 했으면 까닭을 적은 글을 돌려줘요. */
import { $, draw, TODAY } from './notebook.js';
import { put, ACTS, DUTY } from './serve.js';

const str = (v, n) => String(v ?? '').slice(0, n), said = () => $('msg').firstChild.textContent;
/* 대시보드의 단추를 누른 것과 같아요 */
const tap = (k, v) => { const b = document.createElement('button'); b.type = 'button'; b.dataset[k] = v; b.hidden = true; document.body.append(b); b.click(); b.remove(); };
/* 대시보드의 적는 칸에 넣고 저장해요. 대시보드에서 적다 만 글과 골라 둔 것은 그대로 되돌려 놓아요 */
function fill(A, form, pick, V) {
  const E = Object.entries(V).map(([id, v]) => { const e = $(id), k = e.type === 'checkbox' ? 'checked' : 'value', old = e[k]; e[k] = k === 'checked' ? !!v : e.maxLength > 0 ? str(v, e.maxLength) : str(v, 600); return { e, k, old }; });
  const back = () => E.forEach(({ e, k, old }) => { e[k] = old; }), bad = E.find(({ e, k }) => e.type === 'date' && (!e[k] || !e.checkValidity())); if (bad) { back(); return '날짜를 확인해 주세요. 지난 1년 안에서 오늘까지 적을 수 있어요'; }
  const U = A.U, was = Object.fromEntries(Object.keys(pick).map(k => [k, U[k]])); Object.assign(U, pick);
  try { $(form).dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })); } finally { back(); Object.assign(U, was); draw(); }
  return true;
}
/* 만난 방법: 대시보드에서 고를 수 있는 것 (k: vt 학생, ht 선생님) */
export const ways = k => [...$(k).querySelectorAll('button')].map(b => b.dataset[k]);
const one = (L, i) => L.find(x => x.id === i);
const gone = '이미 바뀌었거나 지워진 기록이에요', later = '지금은 저장할 수 없어요';
const mood = act => ({
  feel: ({ f, m }, { S }) => !S.cd ? later : [0, 1, 2, 3, 4].includes(f) ? (act('mood', { f, m: m == null ? null : str(m, 60).trim() }), true) : '마음에 가까운 표정을 골라 주세요',
  ask: (v, { S }) => S.cd?.[TODAY] ? (act('y', 'send'), true) : '먼저 오늘 마음을 골라 주세요',
  unask: (v, { S }) => S.cd?.[TODAY]?.s ? (act('y', 'unsend'), true) : gone,
});
/* 일정과 돌봄: 저장이 끝날 때까지 기다렸다가 알려 줘요 */
const plan = X => ({ plan: v => X.cal().put(v), unplan: v => X.cal().del(v) });

export const writer = (act, X) => ({
  t: {
    ...mood(act), ...plan(X),
    att({ k, c }, { K }) { const x = one(K, k); if (!x || !['', 'P', 'O', 'A'].includes(c)) return gone; if (x.w !== c) tap('w', `${k}:${c || x.w}`); return true; },
    /* 대시보드의 프로필 카드와 같은 사진 창이 다이어리 위에 열려요. 저장하는 자리도 같아요 */
    face: async ({ k }, { K, photo }) => { const x = one(K, k); if (!x) return gone; if (!photo) return later; await photo(x.id, x.n); return true; },
    allp: () => { $('allp').click(); return true; },
    submit(v, { S, U }) { $('submit').click(); return !!S.subs[U.me] || '모두 적은 뒤에 제출할 수 있어요'; },
    visit({ k, t, d, m, n, s }, A) { if (!one(A.K, k)) return gone; if (!ways('vt').includes(t)) return '어떻게 만났는지 골라 주세요'; const c = A.S.visits.length, r = fill(A, 'vf', { k, vt: t }, { vd: d, vm: m, vn: n, vs: s }); return r !== true ? r : A.S.visits.length > c || said(); },
    unvisit: ({ i }, { S }) => one(S.visits, i) ? (tap('del', 'visits:' + i), true) : gone,
    done: ({ k }, { K }) => one(K, k) ? (tap('n', 'done:' + k), true) : gone,
    pray({ k, m, s }, A) { if (k !== 'all' && !one(A.K, k)) return gone; const c = A.S.pr.length, r = fill(A, 'prf', { pk: k }, { prm: m, prs: s }); return r !== true ? r : A.S.pr.length > c || said(); },
    ans: ({ i }, { S }) => one(S.pr, i) ? (tap('n', 'ans:' + i), true) : gone, share: ({ i }, { S }) => one(S.pr, i) ? (tap('n', 'share:' + i), true) : gone, unpray: ({ i }, { S }) => one(S.pr, i) ? (tap('del', 'pr:' + i), true) : gone,
  },
  m: {
    ...mood(act), ...plan(X),
    verse: ({ v, g }, { S }) => S.my ? put.v(str(v, 100), str(g, 100)) : later, add: ({ f, t }, { S }) => S.my && ['d', 'l', 'p'].includes(f) ? put.add(f, str(t, { d: 12, l: 40, p: 100 }[f])) : later,
    duty({ t }, { S }) { const i = S.my ? [...DUTY, ...S.my.d.filter(x => !DUTY.includes(x))].indexOf(t) : -1; if (i < 0) return gone; const on = S.my.d.includes(t); ACTS.mduty(i); return S.my.d.includes(t) !== on || said(); },
    ...Object.fromEntries([['tick', 'l', 'mck'], ['untask', 'l', 'mdel'], ['ans', 'p', 'mans'], ['unpray', 'p', 'mpd']].map(([k, l, a]) => [k, ({ i }, { S }) => S.my?.[l].some(x => x.i === i) ? (ACTS[a](i), true) : gone])),
    clean: (v, { S }) => S.my ? (ACTS.mclean(), true) : later,
  },
  h: {
    ...plan(X),
    report(v, { sec }) { if (sec) return later; if ($('report').disabled) return '보고할 내용이 없거나 이미 보고했어요'; $('report').click(); return true; },
    tv({ k, n, t, d, m }, A) { if (A.sec && !A.ME.all) return later; if (A.T[k]?.n !== n) return '선생님 명단이 바뀌었어요. 닫고 다시 골라 주세요'; if (!ways('ht').includes(t)) return '어떻게 만났는지 골라 주세요'; const c = A.S.tv.length, r = fill(A, 'hf', { hk: k, ht: t }, { hd: d, hm: m }); return r !== true ? r : A.S.tv.length > c || said(); },
    untv: ({ i }, { S, sec, ME }) => (ME.all ? one(S.tv, i)?.o === 'p' : !sec && one(S.tv, i) && !one(S.tv, i).o) ? (tap('del', 'tv:' + i), true) : gone,
  },
  c: { ...plan(X), ld: v => X.lead().put(v), unld: ({ i }) => X.lead().del(i) },
});
/* 바로 넣을 수 있는 말은 대시보드에 있는 것을 그대로 써요 */
export const words = id => [...($(id)?.querySelectorAll('button') || [])].map(b => b.textContent);
