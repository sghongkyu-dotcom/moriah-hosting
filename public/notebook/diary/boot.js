/* 3D 다이어리의 시작. 화면(대시보드)이 보내 준 자료를 받은 뒤에 수첩을 만들어요.
   이 화면은 데이터베이스를 직접 읽지 않아요. 볼 수 있는 것만 ../diary.js 가 골라서 보내 줘요. */
let VM = null, late = null, take = null;   // VM: 지금 보여 주는 자료, late: 넘기는 중에 온 새 자료
const HOST = window.parent, tell = (act, v) => HOST.postMessage({ diary: act, v }, location.origin === 'null' ? '*' : location.origin);
if (HOST === window) location.replace('../');
let booted = false; const broke = e => { if (!booted) tell('fail', String(e?.message || e || '')); };
addEventListener('error', e => broke(e.error || e.message));
addEventListener('unhandledrejection', e => broke(e.reason));
document.addEventListener('click', e => { if (e.target.closest('[data-home]')) tell('close'); });
addEventListener('message', e => {
  if (e.source !== HOST || !e.data?.vm) return;
  if (VM) { late = e.data.vm; take?.(); return; }
  VM = e.data.vm;
  const L = ['lib/three', 'journal', 'roles', 'scene', 'cover', 'pages']; let n = 0;
  L.forEach(f => { const s = document.createElement('script'); s.src = f + '.js'; s.async = false; s.onerror = () => broke('load ' + f); s.onload = () => { if (++n === L.length && !document.body.dataset.bad) { booted = true; document.getElementById('wait').remove(); tell('open'); } }; document.body.append(s); });
});
tell('ready');
