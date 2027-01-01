const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path');const P=path.join(__dirname,'../../../public');
const mt={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};http.createServer((q,r)=>{let f=P+q.url.split('?')[0];if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,b)=>{r.writeHead(e?404:200,{'content-type':mt[path.extname(f)]||'application/octet-stream'});r.end(b)})}).listen(5055);
const NS='sipuna-moriah-default-rtdb',adm=(m,p,v)=>fetch(`http://127.0.0.1:9000/${p}.json?ns=${NS}`,{method:m,headers:{Authorization:'Bearer owner'},body:JSON.stringify(v)}).then(r=>r.json());
(async()=>{await adm('PUT','tn',null);await adm('PUT','admins',null);const b=await chromium.launch();const U='http://localhost:5055/notebook/';
const mk=async(n,o={})=>{const c=await b.newContext({viewport:{width:1100,height:850},deviceScaleFactor:+process.env.DSF||1,permissions:['clipboard-read','clipboard-write'],...o});await c.route('https://www.gstatic.com/firebasejs/**',r=>r.fulfill({contentType:'text/javascript',path:''+__dirname+'/node_modules/firebase/'+path.basename(r.request().url())}));const p=await c.newPage();p.setDefaultTimeout(5000);p.on('pageerror',e=>console.log('ERR',n,e.message));p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/fonts|ERR_|WebChannel/.test(m.text()))console.log('  로그',n,m.text().slice(0,160))});return p};
const sh=(p,n,f=true)=>p.screenshot({path:`s_${n}.png`,fullPage:f}),V=p=>p.evaluate(()=>document.body.dataset.v),tx=async(p,s)=>(await p.innerText(s)).replace(/\n+/g,' / ').slice(0,230);
const signin=async(p,id,nm,q='')=>{await p.goto(U+q);await p.waitForSelector('[data-g=google]');if(id==='a'){await p.evaluate(()=>guest());global.gu=await p.evaluate(()=>uidNow())}await p.evaluate(([a,b])=>testLogin(a,b),[id,nm]);await p.waitForSelector('#af')};
const ap=async(p,role,cls,dept)=>{await p.click(`[data-f="r:${role}"]`);if(dept)await p.click(`[data-f="d:${dept}"]`);if(cls)await p.fill('#ac',cls);await p.click('#af .go');await p.waitForSelector('[data-g=edit]')};
const phone={viewport:{width:360,height:780},colorScheme:'dark',isMobile:true,hasTouch:true};
let bad=0;const ok=(c,m)=>{console.log(c?'통과':'실패',m);if(!c)bad++};const uid=p=>p.evaluate(()=>uidNow()),wait=(p,re,s='#admin')=>p.waitForFunction(([r,s])=>new RegExp(r).test(document.querySelector(s)?.innerText||''),[re,s]);
// 중복 가입 막기와 가입한 계정(이메일) 보기
const A=await mk('최고'),H=await mk('부장'),O=await mk('원래',phone),D2=await mk('또',phone),N=await mk('동명'),F=await mk('새분');
for(const[p,i,n]of[[A,'top1','가온'],[H,'head1','바름'],[O,'old1','채움'],[D2,'dup1','채움'],[N,'same1','채움'],[F,'new1','새봄']])await signin(p,i,n);
const[a,h,o,d,n,f]=await Promise.all([A,H,O,D2,N,F].map(uid));
await adm('PUT','tn',{admins:{[a]:true},top:{[a]:true},mem:{[a]:{n:'가온',r:'c',f:13},[h]:{n:'바름',r:'h',d:'d5',f:13},[o]:{n:'채움',r:'s',d:'d5',f:13}}});
await A.waitForSelector('[data-g="tab:ask"]',{state:'attached'});await A.click('#ynav [data-y=all]');await A.click('#ball [data-y=ask]');await A.click('#dm summary');
await wait(A,'old1@example.com');ok(true,'이미 가입한 분의 계정이 보임');await A.waitForTimeout(900);ok((await adm('GET','tn/nm'))?.['채움']?.[o]===true,'이름 자리가 저절로 채워짐');
// 같은 이름으로 신청하면 먼저 물어봄 (띄어쓰기를 달리해도)
await D2.click('[data-f="r:s"]');await D2.click('[data-f="d:d5"]');await D2.fill('#an','채 움');await D2.click('#af .go');await D2.waitForSelector('[data-g=notme]');ok(!(await adm('GET','tn/apply')),'묻는 동안에는 신청되지 않음');await sh(D2,'d_ask');
await D2.click('[data-g=form]');ok(await D2.inputValue('#an')==='채 움','신청서로 돌아가면 적던 것이 남음');await D2.click('#af .go');await D2.click('[data-g=notme]');await D2.waitForSelector('.stp');
ok((await adm('GET','tn/apply/'+d)).x===true,'다른 사람이라고 답하면 신청됨');
await wait(A,'이름이 같은 계정이 있어요');await wait(A,'dup1@example.com');ok(!(await A.isChecked(`[data-u="${d}"]`))&&await A.isDisabled('[data-g=approve]'),'겹치는 분은 체크가 풀려 있음');
ok(/승인된 계정: 중등부 간사 old1@example.com/.test((await A.innerText('.dup')).replace(/\s+/g,' ')),'누구와 겹치는지 보임');await A.setViewportSize({width:390,height:844});await sh(A,'d_top');ok(await A.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'폭');await A.setViewportSize({width:1100,height:850});
// 이름이 다른 분은 예전처럼
await ap(F,'t','소망반','d5');await wait(A,'새봄');ok(await A.isChecked(`[data-u="${f}"]`)&&!(await adm('GET','tn/apply/'+f)).x,'이름이 다르면 묻지 않음');await A.click('[data-g=approve]');await F.waitForSelector('#ya');ok(Object.keys(await adm('GET','tn/apply')).join()===d,'겹치는 신청은 남고 나머지만 승인');
// 거절하기
await A.click(`[data-g="reject:${d}"]`);ok(!!(await adm('GET','tn/apply/'+d)),'한 번으로는 거절 안 됨');await A.click(`[data-g="reject:${d}"]`);await wait(D2,'신청이 거절됐어요','#box');await A.waitForTimeout(1000);await sh(D2,'d_no');ok(!(await D2.$('#af')),'거절되면 신청서가 안 보임');await D2.reload();await wait(D2,'신청이 거절됐어요','#box');ok(true,'다시 열어도 그대로');
ok(!!(await adm('GET','tn/mem/'+o))&&!(await adm('GET','tn/apply'))&&!(await adm('GET','tn/nm/'+encodeURIComponent('채움')+'/'+d)),'신청만 거절되고 원래 계정은 그대로');
await A.click('#dn summary');ok(/거절한 신청 1명.*dup1@example.com/.test((await A.innerText('#dn')).replace(/\s+/g,' ')),'거절한 신청 목록');await A.setViewportSize({width:390,height:844});await sh(A,'d_rej');await A.setViewportSize({width:1100,height:850});await A.click(`[data-g="unno:${d}"]`);await D2.waitForSelector('#af');await A.waitForTimeout(1000);ok(!(await adm('GET','tn/no'))&&!(await adm('GET','tn/mail/'+d)),'거절을 풀면 다시 신청할 수 있고 이메일은 지움');
// 진짜 동명이인은 승인할 수 있음 (부장 화면)
await N.click('[data-f="r:t"]');await N.click('[data-f="d:d5"]');await N.fill('#ac','믿음반');await N.click('#af .go');await N.click('[data-g=notme]');await N.waitForSelector('.stp');
await H.click('#ynav [data-y=all]');await H.click('#pall [data-y=team]');await wait(H,'이름이 같은 계정','#tma');ok(!/example.com/.test(await H.innerText('#tm')),'부장에게는 이메일이 안 보임');await sh(H,'d_team');await H.click('#tma .go');await H.waitForTimeout(300);ok(!(await adm('GET','tn/mem/'+n)),'부장도 한 번 더 확인');await H.click('#tma .go');await N.waitForSelector('#ya');const m=await adm('GET','tn/mem/'+n);ok(m.r==='t'&&!('x'in m),'동명이인 승인');
await wait(A,'같은 이름이 또 있어요');ok(true,'승인한 명단에도 표시');
// 승인 화면에서 체크해서 승인
await D2.click('[data-f="r:s"]');await D2.click('[data-f="d:d5"]');await D2.fill('#an','채움');await D2.click('#af .go');await D2.click('[data-g=notme]');await A.waitForSelector(`[data-u="${d}"]`);ok(!(await A.isChecked(`[data-u="${d}"]`)),'다시 신청해도 체크가 풀려 있음');await A.click(`[data-u="${d}"]`);await A.click('[data-g=approve]');await D2.waitForSelector('#af',{state:'detached'});await A.waitForTimeout(300);const e=await adm('GET','tn/mem/'+d);ok(e?.r==='s'&&!('x'in e),'체크하면 승인됨');
// 새 규칙을 게시하기 전: 예전처럼 신청되고, 계정 칸은 안내만
const R=path.join(__dirname,'../../../database.rules.json'),put=s=>fetch(`http://127.0.0.1:9000/.settings/rules.json?ns=${NS}`,{method:'PUT',headers:{Authorization:'Bearer owner'},body:s}),rules=fs.readFileSync(R,'utf8'),old=JSON.parse(rules);delete old.rules.tn.nm;delete old.rules.tn.mail;delete old.rules.tn.no;delete old.rules.tn.apply.$uid.x;await put(JSON.stringify(old));
const G=await mk('예전');await signin(G,'pre1','채움');await ap(G,'t','사랑반','d5');ok(true,'예전 규칙에서도 신청됨');await A.reload();await A.waitForSelector('[data-g="tab:ask"]',{state:'attached'});await A.click('#ynav [data-y=all]');await A.click('#ball [data-y=ask]');await A.click('#dm summary');await wait(A,'새 권한 규칙을 게시하면');ok(!(await A.isChecked(`[data-u="${await uid(G)}"]`)),'예전 규칙에서도 승인 화면은 겹침을 알려 줌');await put(rules);
console.log(bad?'실패 '+bad:'모두 통과');await b.close();process.exit(bad?1:0)})().catch(e=>{console.log('멈춤',e.stack.slice(0,600));process.exit(1)});
