/* 하이브리드 수첩 미리보기 (hybrid.html): 교사 화면만 있어요. 로그인과 저장은 없고, 아이들과 선생님은 모두 가상이에요 */
import { show, practice, $, say } from './notebook.js';
import { applyLook, looks } from './themes.js';
import { calendar } from './cal.js';
import { start, paint } from './today.js';

const day = n => { const d = new Date(); d.setDate(d.getDate() + n); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-'); }, sun = (7 - new Date().getDay()) % 7;
const events = () => ({ all: { a1: { t: '교사 전체 모임', a: day(sun), h: '13:30', p: '교육관 2층', r: 'n' }, a2: { t: '연합 성경학교', a: day(sun + 12), b: day(sun + 14), p: '수양관' } }, d2: { c1: { t: '유치부 발표회', a: day(sun + 7), h: '11:00' } }, d4: { e1: { t: '초등부 찬양 연습', a: day(sun + 6), h: '14:00', p: '초등부실', r: 'w' }, e3: { t: '초등부 교사 회의', a: day(2), h: '19:30' } } });
const sample = () => { const S = practice(); S.cd = {}; [[6, 3], [5, 2], [4, 2], [2, 1], [1, 3]].forEach(([n, f]) => { S.cd[day(-n)] = { f, m: '' }; }); return S; };
let S, days = events(), design = 'lake';
const cal = calendar({ data: () => days, denied: () => false, me: () => ({ n: '체험', d: 'd4' }), save: async up => { Object.entries(up).forEach(([p, v]) => { const [s, id] = p.split('/'); days[s] = days[s] || {}; if (v) days[s][id] = v; else delete days[s][id]; }); } });
const look = () => applyLook(design);
function open(s) { S = s; show({ S, fresh: true, DEPT: '초등부', T: [{ n: '한결 선생님', c: '소망반', f: 13 }], ME: { r: 't', n: '한결' }, CTX: { save: v => { S = v; }, hy: paint } }); cal.stop(); cal.start(); }

const bar = document.createElement('div'); bar.id = 'ydemo'; bar.className = 'w'; bar.innerHTML = '<b>미리보기</b><span>적은 내용은 저장되지 않아요</span><button id="yre">처음부터</button>'; document.body.prepend(bar);
$('out').hidden = true;
$('yre').onclick = () => { days = events(); open(sample()); say('처음 모습으로 되돌렸어요'); };
$('fnote').textContent = '미리보기예요. 아이들과 선생님은 모두 가상이고, 출결 날짜는 12월 27일 주일로 맞춰 두었어요.';
const dz = document.createElement('dialog'); dz.id = 'dz'; dz.setAttribute('aria-label', '수첩 테마'); document.body.append(dz);
$('dzb').onclick = () => { dz.innerHTML = `<h2>수첩 테마</h2><p class="s">누르면 그림과 메뉴, 버튼 색이 함께 바뀌어요.</p>${looks(design)}<div class="dzf"><button class="go" data-dzx>다 골랐어요</button></div>`; dz.showModal(); };
dz.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (!b.dataset.z) return dz.close(); design = b.dataset.z; look(); dz.querySelectorAll('[data-z]').forEach(x => x.setAttribute('aria-pressed', x === b)); };

const hot = window.claude?.hot, boot = d => { design = d?.design || design; days = d?.days || days; start(); look(); open(d?.S || sample()); };
hot?.snapshot?.(() => ({ S, days, design })); hot?.ready ? hot.ready(boot) : boot(hot?.data);
