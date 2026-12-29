const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path');const P=path.join(__dirname,'../../../public');
const mt={'.html':'text/html','.js':'text/javascript','.webp':'image/webp'};http.createServer((q,r)=>{let f=P+q.url.split('?')[0];if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,b)=>{r.writeHead(e?404:200,{'content-type':mt[path.extname(f)]||'application/octet-stream'});r.end(b)})}).listen(5055);
const NS='sipuna-moriah-default-rtdb',adm=(m,p,v)=>fetch(`http://127.0.0.1:9000/${p}.json?ns=${NS}`,{method:m,headers:{Authorization:'Bearer owner'},body:JSON.stringify(v)}).then(r=>r.json());
(async()=>{await adm('PUT','tn',null);await adm('PUT','admins',null);const b=await chromium.launch();const U='http://localhost:5055/notebook/';
const mk=async(n,o={})=>{const c=await b.newContext({viewport:{width:1100,height:850},permissions:['clipboard-read','clipboard-write'],...o});await c.route('https://www.gstatic.com/firebasejs/**',r=>r.fulfill({contentType:'text/javascript',path:''+__dirname+'/node_modules/firebase/'+path.basename(r.request().url())}));const p=await c.newPage();p.setDefaultTimeout(5000);p.on('pageerror',e=>console.log('ERR',n,e.message));p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/fonts|ERR_|WebChannel/.test(m.text()))console.log('  로그',n,m.text().slice(0,160))});return p};
const sh=(p,n,f=true)=>p.screenshot({path:`s_${n}.png`,fullPage:f}),V=p=>p.evaluate(()=>document.body.dataset.v),tx=async(p,s)=>(await p.innerText(s)).replace(/\n+/g,' / ').slice(0,230);
const signin=async(p,id,nm,q='')=>{await p.goto(U+q);await p.waitForSelector('[data-g=google]');if(id==='a'){await p.evaluate(()=>guest());global.gu=await p.evaluate(()=>uidNow())}await p.evaluate(([a,b])=>testLogin(a,b),[id,nm]);await p.waitForSelector('#af')};
const ap=async(p,role,cls,dept)=>{await p.click(`[data-f="r:${role}"]`);if(dept)await p.click(`[data-f="d:${dept}"]`);if(cls)await p.fill('#ac',cls);await p.click('#af .go');await p.waitForSelector('[data-g=edit]')};
const phone={viewport:{width:360,height:780},colorScheme:'dark',isMobile:true,hasTouch:true};
let bad=0;const ok=(c,m)=>{console.log(c?'통과':'실패',m);if(!c)bad++};const PW='EmuTestKey-2026',T=p=>p.$$eval('#bt button',a=>a.map(x=>x.innerText)),uid=p=>p.evaluate(()=>uidNow());
await adm('PUT','adminKey',PW);const A=await mk('가'),B=await mk('나');await signin(A,'ca','가온');await signin(B,'cb','나래');const a=await uid(A),b2=await uid(B);
// 지금 실제 상태: 교육위원이 둘이고 최고관리자는 아직 없음
await adm('PUT','tn',{admins:{[a]:true,[b2]:true},mem:{[a]:{n:'가온',r:'c',f:13},[b2]:{n:'나래',r:'c',f:13}},rep:{d4:{d:'초등부',enr:20,h:[15,16,14,17,16,18],on:1,sv:4,tv:1,care:2,un:1},d5:{d:'중등부',enr:24,h:[17,18,16,18,17,19],on:2,sv:8,tv:3,care:4,un:2}},cal:{all:{eaaaaaaa:{t:'교사 전체 모임',a:new Date(Date.now()+5*864e5).toISOString().slice(0,10)}}}});
for(const p of[A,B]){await p.waitForSelector('#tf')}ok((await T(A)).join()==='부서 현황,위원회 일정','등록 전에는 두 탭');await sh(A,'t_claim');
await A.fill('#tp','wrong-pass');await A.click('#tf .go');await A.waitForTimeout(300);ok(/맞지 않아요/.test(await tx(A,'#msg')),'틀린 비밀번호');
await A.fill('#tp',PW);await A.click('#tf .go');await A.waitForSelector('[data-g="tab:set"]');ok((await T(A)).length===4,'최고관리자 네 탭 '+await tx(A,'#who'));
await B.waitForSelector('#topc details');ok((await T(B)).length===2&&!(await B.$('[data-g^=revoke]')),'다른 위원에게 거두기 버튼 없음');
await A.click('[data-g="tab:ask"]');await A.click('#dm summary');ok(await A.locator('[data-g^=revoke]').count()===1&&/가온 교육위원회 최고관리자/.test((await tx(A,'#dm')).replace(/ \/ /g,' ')),'최고관리자 표시');await sh(A,'t_ask',false);
await B.click('[data-g="tab:plan"]');await B.click('[data-k="add:c"]');ok(await B.getAttribute('[data-k="to:c"]','aria-pressed')==='true'&&/교육위원만/.test(await B.innerText('#cdn')),'위원회 일정 적기');ok(await B.locator('#cd [data-k^="to:"]').count()===2,'일반 위원은 위원회와 전체만');
await B.fill('#cf2 [name=t]','예산 회의');await B.fill('#cf2 [name=h]','15:00');await B.click('#cf2 .go');await B.waitForFunction(()=>/예산 회의/.test(document.querySelector('#plan').innerText));
await A.click('[data-g="tab:plan"]');await A.waitForFunction(()=>/예산 회의/.test(document.querySelector('#plan').innerText));ok(true,'다른 위원에게 바로 보임');ok(Object.keys(await adm('GET','tn/cal')).join()==='all'&&Object.keys(await adm('GET','tn/ccal')).length===1,'따로 저장');await sh(B,'t_plan',false);
await B.click('#plan [data-k="open"]');await B.waitForSelector('.month');ok(/예산 회의/.test(await B.innerText('.month')),'달력에도 보임');await sh(B,'t_cal',false);await B.click('#calb');ok(await B.isVisible('#plan'),'수첩으로 돌아오면 같은 탭');
// 고쳐서 전체로 옮기기
await B.locator('#plan [data-k^="edit:c"]').click();await B.click('[data-k="to:all"]');await B.click('#cf2 .go');await B.waitForTimeout(400);ok(!(await adm('GET','tn/ccal'))&&Object.keys((await adm('GET','tn/cal')).all).length===2,'전체 일정으로 옮기기');
// 교사는 위원회 일정을 모름, 승인은 최고관리자만
const P=await mk('교사');await signin(P,'tt','다온');await adm('PUT','tn/ccal/ebbbbbbb',{t:'비밀 회의',a:new Date().toISOString().slice(0,10)});await ap(P,'t','소망반','d4');await A.waitForFunction(()=>/선생님 승인 1/.test(document.querySelector('#bt').innerText));await A.click('[data-g="tab:now"]');await A.click('[data-do=pend]');await A.click('[data-g=approve]');await P.waitForSelector('#line button');await P.click('#calb');await P.waitForSelector('.month');ok(!/비밀 회의|교육위원회/.test(await P.innerText('#cal')),'교사 캘린더에 위원회 없음');
// 나중에 다시 열어도 최고관리자
await adm('PUT','admins',null);await A.reload();await A.waitForSelector('[data-g="tab:set"]');ok(true,'다시 열어도 최고관리자');await A.click('[data-g="tab:set"]');await A.waitForSelector('#stx');
await A.click('[data-g="tab:ask"]');await A.click('#dm summary');const rv=A.locator(`[data-g="revoke:${b2}"]`);await rv.click();await A.locator(`[data-g="revoke:${b2}"]`).click();await B.waitForSelector('#af');ok(true,'최고관리자가 위원 권한 거두기');
// 첫 설치: 비밀번호로 바로 위원이자 최고관리자
await adm('PUT','tn',null);const Q=await mk('처음');await signin(Q,'q1','라온');await Q.click('[data-f="r:c"]');await Q.click('#af .go');await Q.fill('#cp',PW);await Q.click('#cf .go');await Q.waitForSelector('[data-g="tab:set"]');ok((await adm('GET','tn/top'))[await uid(Q)]===true,'첫 위원은 최고관리자');
await Q.setViewportSize({width:360,height:780});for(const t of['now','plan','ask','set']){await Q.click(`[data-g="tab:${t}"]`);ok(await Q.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'폭 '+t)}await Q.click('[data-g="tab:plan"]');await sh(Q,'t_m',false);
console.log(bad?'실패 '+bad:'모두 통과');await b.close();process.exit(bad?1:0)})().catch(e=>{console.log('멈춤',e.message.slice(0,400));process.exit(1)});
