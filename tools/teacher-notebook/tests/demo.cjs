const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path');const P=path.join(__dirname,'../../../public');
const mt={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};http.createServer((q,r)=>{let f=P+q.url.split('?')[0];if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,b)=>{r.writeHead(e?404:200,{'content-type':mt[path.extname(f)]||'application/octet-stream'});r.end(b)})}).listen(5055);
const NS='sipuna-moriah-default-rtdb',adm=(m,p,v)=>fetch(`http://127.0.0.1:9000/${p}.json?ns=${NS}`,{method:m,headers:{Authorization:'Bearer owner'},body:JSON.stringify(v)}).then(r=>r.json());
(async()=>{await adm('PUT','tn',null);await adm('PUT','admins',null);const b=await chromium.launch();const U='http://localhost:5055/notebook/';
const mk=async(n,o={})=>{const c=await b.newContext({viewport:{width:1100,height:850},permissions:['clipboard-read','clipboard-write'],...o});await c.route('https://www.gstatic.com/firebasejs/**',r=>r.fulfill({contentType:'text/javascript',path:''+__dirname+'/node_modules/firebase/'+path.basename(r.request().url())}));const p=await c.newPage();await p.addLocatorHandler(p.locator('#rw[open] [data-rw]'),b=>b.click());p.setDefaultTimeout(5000);p.on('pageerror',e=>console.log('ERR',n,e.message));p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/fonts|ERR_|WebChannel/.test(m.text()))console.log('  로그',n,m.text().slice(0,160))});return p};
const sh=(p,n,f=true)=>p.screenshot({path:`s_${n}.png`,fullPage:f}),V=p=>p.evaluate(()=>document.body.dataset.v),tx=async(p,s)=>(await p.innerText(s)).replace(/\n+/g,' / ').slice(0,230);
const signin=async(p,id,nm,q='')=>{await p.goto(U+q);await p.waitForSelector('[data-g=google]');if(id==='a'){await p.evaluate(()=>guest());global.gu=await p.evaluate(()=>uidNow())}await p.evaluate(([a,b])=>testLogin(a,b),[id,nm]);await p.waitForSelector('#af')};
const ap=async(p,role,cls,dept)=>{await p.click(`[data-f="r:${role}"]`);if(dept)await p.click(`[data-f="d:${dept}"]`);if(cls)await p.fill('#ac',cls);await p.click('#af .go');await p.waitForSelector('[data-g=edit]')};
const phone={viewport:{width:360,height:780},colorScheme:'dark',isMobile:true,hasTouch:true};
let bad=0;const ok=(c,m)=>{console.log(c?'통과':'실패',m);if(!c)bad++};
await adm('PUT','tn/rep/d4',{d:'초등부',enr:99,h:[1,1,1,1,1,1],on:0,sv:0,tv:0,care:0,un:0});
const all=async()=>JSON.stringify(await adm('GET',''));
// 1. 로그인 없이 주소로 바로 열기: 바깥 요청이 하나도 없어야 해요
{const p=await mk('바로'),req=[];p.on('request',r=>req.push(r.url()));p.on('websocket',w=>req.push('ws '+w.url()));const was=await all();
await p.goto(U+'demo.html');await p.waitForSelector('#ya .yk>div>button');
ok(/소망반/.test(await tx(p,'#yb')),'교사 화면이 열려요');await sh(p,'d_t',false);
await p.click('[data-y=att]');await p.click('#allp');await p.click('#submit');ok(/부장/.test(await tx(p,'#dmh')),'제출하면 다음 역할을 알려 줘요');
await p.click('[data-do^="tab"],[data-y=care]');await p.click('[data-tt=visit]');await p.fill('#vm','시험으로 적은 심방');await p.click('#vf .go');ok(/시험으로 적은/.test(await p.innerText('#visits')),'심방이 적혀요');
await sh(p,'d_t2',false);
await p.click('[data-r=h]');ok(await V(p)==='head','부장 화면');await sh(p,'d_h',false);
await p.click('#ynav [data-y=dept]');ok((await p.innerText('#classes')).split('제출했어요').length===4,'세 반이 모두 제출');await p.click('#ynav [data-y=all]');await p.click('#pall [data-y=team]');await p.click('#tma .go');await p.waitForTimeout(100);ok(/새봄/.test(await p.innerText('#tmt')),'교사 승인 예시');await p.click('#ynav [data-y=dept]');ok(/은혜반/.test(await p.innerText('#classes')),'새 반이 늘어요');await p.click('#report');
await p.click('[data-r=c]');const dt=await p.innerText('#depts');ok(/초등부/.test(dt)&&!/99명/.test(dt)&&(dt.match(/기다리는 중/g)||[]).length===1,'초등부 숫자가 보고돼요');await sh(p,'d_c');
await p.click('#ynav [data-y=ld]');ok(await p.locator('#ldr .rec').count()===3,'돌봄 예시');await p.click('[data-q^="who:d4|h"]');await p.fill('#ldm','체험 돌봄');await p.click('#ldf .go');ok(/체험 돌봄/.test(await p.innerText('#ldr')),'돌봄 적기');await p.click('#ldr [data-q^=del]');ok(!/체험 돌봄/.test(await p.innerText('#ldr')),'돌봄 지우기');await p.click('#ynav [data-y=cal]');ok(await p.isVisible('.month'),'캘린더');await p.click('[data-k=add]');await p.fill('#cf2 [name=t]','시험 일정');await p.click('#cf2 .go');await p.waitForFunction(()=>/시험 일정/.test(document.querySelector('#cal').innerText));ok(/시험 일정\s*교육위원회/.test(await p.innerText('#cal')),'교육위원의 새 일정은 위원회 캘린더에');await sh(p,'d_cal',false);
await p.click('[data-r=t]');ok(await p.isHidden('.month')&&await p.evaluate(()=>/출결을 모두 적으|제출했어요/.test(document.body.innerText)),'교사로 돌아와도 적은 내용이 남아요');
await p.click('#ythb');await p.click('#dz [data-z=wine]');await p.click('[data-dzx]');
await p.click('[data-r0]');ok(/7명 중 [0-6]명/.test(await tx(p,'#ya')),'처음부터');
ok(!req.some(u=>/firebase|:9000|:9099|cloud\.js|login480|^ws/.test(u)),'로그인과 데이터베이스를 부르지 않아요');console.log([...new Set(req.map(u=>new URL(u.replace('ws ','')).host))].join(' '));
ok(was===await all(),'자료가 그대로예요');
await p.click('[data-x]');await p.waitForSelector('[data-g=google]');ok(true,'로그인하러 가기')}
// 2. 로그인 화면에서 열고 나오기
{const p=await mk('로그인');await p.goto(U);await p.waitForSelector('[data-g=google]');await sh(p,'d_login',false);await p.click('[data-g=demo]');const f=p.frameLocator('#dmf');await f.locator('#ya .yk>div>button').first().waitFor();await f.locator('[data-x]').click();await p.waitForSelector('#dmf',{state:'detached'});ok(await p.isVisible('[data-g=google]'),'나가면 로그인 화면');
await p.click('[data-g=demo]');await f.locator('#ya .yk>div>button').first().waitFor();await p.goBack();ok(!await p.$('#dmf')&&p.url()===U,'뒤로 가기로 나오기')}
// 3. 신청서: 적던 내용이 남아요. 기다리다 승인되면 진짜 수첩
{const p=await mk('신청');await signin(p,'t1','가람');await p.click('[data-f="r:h"]');await p.click('[data-f="d:d4"]');await p.fill('#an','가람쌤');await sh(p,'d_form');await p.click('[data-g=demo]');const f=p.frameLocator('#dmf');await f.locator('#ybt').waitFor();ok(/부장/.test(await f.locator('#ybt').innerText()),'고른 맡은 일에 맞는 체험');
await f.locator('[data-x]').click();await p.waitForSelector('#dmf',{state:'detached'});ok(await p.inputValue('#an')==='가람쌤'&&await p.getAttribute('[data-f="d:d4"]','aria-pressed')==='true','적던 신청서가 남아요');
await p.click('[data-f="r:t"]');await p.fill('#ac','은하반');await p.click('#af .go');await p.waitForSelector('[data-g=edit]');await sh(p,'d_wait',false);await p.click('[data-g=demo]');await f.locator('#ya .yk>div>button').first().waitFor();await f.locator('#ynav [data-y=att]').click();await f.locator('#allp').click();
const u=await p.evaluate(()=>uidNow()),was=await all();await p.waitForTimeout(500);ok(was===await all(),'기다리며 체험해도 자료가 그대로');
await adm('PATCH','tn',{['mem/'+u]:{n:'가람쌤',r:'t',d:'d4',c:'은하반',f:13},['apply/'+u]:null,['dept/d4/'+u]:{n:'가람쌤',c:'은하반',f:13}});
await p.waitForSelector('#dmf',{state:'detached'});await p.waitForFunction(()=>/은하반/.test(document.querySelector('#yb').innerText));await p.waitForTimeout(600);ok(/승인됐어요/.test(await tx(p,'#msg'))&&!/제출/.test(await tx(p,'#dmh').catch(()=>''))&&await V(p)==='teacher','승인되면 진짜 수첩이 열려요')}
// 진짜 교육위원도 부서를 고르지 않으면 전체 캘린더에 적혀요
{const p=await mk('위원');await signin(p,'c1','다온');const u=await p.evaluate(()=>uidNow());await adm('PATCH','tn',{['admins/'+u]:true,['mem/'+u]:{n:'다온',r:'c',f:13}});await p.waitForSelector('#ynav button');await p.click('#ynav [data-y=cal]');await p.click('[data-k=add]');await p.fill('#cf2 [name=t]','위원 일정');await p.click('#cf2 .go');await p.waitForTimeout(500);const c=await adm('GET','tn/cal');const cc=await adm('GET','tn/ccal');ok(!c&&Object.keys(cc||{}).length===1,'교육위원 일정 저장 위치')}
// 4. 휴대폰
for(const[n,o]of[['폰',phone],['폰밝',{...phone,colorScheme:'light'}]]){const p=await mk(n,o);await p.goto(U+'demo.html');for(const r of['h','c','t']){await p.click(`[data-r=${r}]`);ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),n+r+' 넘침 없음');await sh(p,`d_${n}_${r}`,false)}await p.click('[data-y=att]');await p.click('#allp');await p.click('#submit');await sh(p,`d_${n}_s`,false)}
console.log(bad?'실패 '+bad:'모두 통과');await b.close();process.exit(bad?1:0)})().catch(e=>{console.log('멈춤',e.message.slice(0,400));process.exit(1)});
