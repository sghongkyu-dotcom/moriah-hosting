const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path');const P=path.join(__dirname,'../../../public');
const mt={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};http.createServer((q,r)=>{let f=P+q.url.split('?')[0];if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,b)=>{r.writeHead(e?404:200,{'content-type':mt[path.extname(f)]||'application/octet-stream'});r.end(b)})}).listen(5055);
const NS='sipuna-moriah-default-rtdb',adm=(m,p,v)=>fetch(`http://127.0.0.1:9000/${p}.json?ns=${NS}`,{method:m,headers:{Authorization:'Bearer owner'},body:JSON.stringify(v)}).then(r=>r.json());
(async()=>{await adm('PUT','tn',null);await adm('PUT','admins',null);const b=await chromium.launch();const U='http://localhost:5055/notebook/';
const mk=async(n,o={})=>{const c=await b.newContext({viewport:{width:1100,height:850},permissions:['clipboard-read','clipboard-write'],...o});await c.route('https://www.gstatic.com/firebasejs/**',r=>r.fulfill({contentType:'text/javascript',path:''+__dirname+'/node_modules/firebase/'+path.basename(r.request().url())}));const p=await c.newPage();await p.addLocatorHandler(p.locator('#rw[open] [data-rw]'),b=>b.click());p.setDefaultTimeout(5000);p.on('pageerror',e=>console.log('ERR',n,e.message));p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/fonts|ERR_|WebChannel/.test(m.text()))console.log('  로그',n,m.text().slice(0,160))});return p};
const sh=(p,n,f=true)=>p.screenshot({path:`s_${n}.png`,fullPage:f}),V=p=>p.evaluate(()=>document.body.dataset.v),tx=async(p,s)=>(await p.innerText(s)).replace(/\n+/g,' / ').slice(0,230);
const signin=async(p,id,nm,q='')=>{await p.goto(U+q);await p.waitForSelector('[data-g=google]');if(id==='a'){await p.evaluate(()=>guest());global.gu=await p.evaluate(()=>uidNow())}await p.evaluate(([a,b])=>testLogin(a,b),[id,nm]);await p.waitForSelector('#af')};
const ap=async(p,role,cls,dept)=>{await p.click(`[data-f="r:${role}"]`);if(dept)await p.click(`[data-f="d:${dept}"]`);if(cls)await p.fill('#ac',cls);await p.click('#af .go');await p.waitForSelector('[data-g=edit]')};
const phone={viewport:{width:360,height:780},colorScheme:'dark',isMobile:true,hasTouch:true};
/* 주일이 바뀔 때: 새 출결이 열리고 지난 기록이 남는지. 시계를 돌려 가며 봐요 (testSkew 가 없으면 서버와의 시간 차이는 보지 않아요) */
let bad=0;const ok=(c,m)=>{console.log(c?'통과':'실패',m);if(!c)bad++},uid=p=>p.evaluate(()=>uidNow()),at=(p,d)=>p.clock.setFixedTime(new Date(d));
const rules=t=>fetch(`http://127.0.0.1:9000/.settings/rules.json?ns=${NS}`,{method:'PUT',headers:{Authorization:'Bearer owner'},body:t}).then(r=>{if(!r.ok)throw Error('규칙')});await rules(fs.readFileSync(path.join(__dirname,'../../../database.rules.json'),'utf8'));
await adm('PUT','profile',null);await adm('PUT','tn',{top:{z:true},admins:{z:true}});
const A=await mk('교사'),B=await mk('교사2',phone),H=await mk('부장'),C=await mk('위원'),N=await mk('새 교사'),L=[A,B,H,C,N];await Promise.all(L.map(p=>at(p,'2026-12-29T10:00:00')));
await Promise.all(L.map((p,i)=>signin(p,'w'+i,['한결','온유','가온','바름','다온'][i])));const [a,b2,h,c,n]=await Promise.all(L.map(uid));
// 날짜가 고정되어 있던 때의 기록(wk 없음). 명단이 있는 반이에요
const kid=(i,nm,hh,w)=>({id:'r'+i,r:'k'+i+'00000',c:0,n:nm,h:hh,w,b:i===1?'1월 5일':''}),les=t=>({t,p:'본문',v:'말씀',vp:'위치',q:['물음'],hq:'',b:'',m:[['색연필',0]]});
const old=(kids,les2)=>JSON.stringify({kids,visits:[{id:'v1',k:kids[0].id,t:'전화',d:'2026-12-20',m:'잘 지냄',n:'',s:0}],pr:[],nf:{},sf:{},tl:{[kids[0].id]:{b:5,m:1,r:1,h:0}},les:les2,done:{[kids[0].id]:true},sent:{all:1},subs:[true]});
const K1=[kid(1,'소망이','PPPPA','A'),kid(2,'기쁨이','PPPPP','P')],K2=[kid(3,'별이','PPPPP','P')],R=l=>JSON.stringify(l.map(k=>({id:k.r,n:k.n,b:k.b})));
const M={},T0=Date.now();[[a,'한결','t','소망반','c1'],[b2,'온유','t','믿음반','c2'],[n,'다온','t','사랑반','c3'],[h,'가온','h'],[c,'바름','c']].forEach(([u,nm,r,cl,k])=>{M['mem/'+u]={n:nm,r,f:13,...(r!=='c'?{d:'d4'}:{}),...(cl?{c:cl,k}:{})};if(cl)M['dept/d4/'+u]={n:nm,c:cl,f:13}});
Object.assign(M,{['cls/d4/'+a]:{j:old(K1,[[les('이번'),les('다음')]]),t:T0},['cls/d4/'+b2]:{j:old(K2,[[les('이번'),les('다음')]]),t:T0},'kids/d4/c1':R(K1),'kids/d4/c2':R(K2),'kids/d4/c3':R([kid(5,'새봄이')]),['admins/'+c]:true,'rep/d4':{d:'초등부',enr:3,h:[3,3,3,3,2],on:2,sv:2,tv:0,care:1,un:0}});await adm('PATCH','tn',M);
const doc=async u=>JSON.parse((await adm('GET','tn/cls/d4/'+u)).j),kd=(d,i)=>d.kids.find(k=>k.id===i),rd=(p,s)=>p.waitForSelector(s,{state:'attached'}),txt=p=>p.evaluate(()=>document.body.innerText);
await Promise.all([A,B,N].map(p=>rd(p,'#ya .yk')));await H.waitForFunction(()=>document.body.dataset.v==='head');await C.waitForFunction(()=>document.body.dataset.v==='com'||document.body.dataset.v==='top'||/위원님/.test(document.body.innerText));
ok(/12월 27일/.test(await A.innerText('#ya')),'12월 29일에는 12월 27일 주일');let d=await doc(a);ok(kd(d,'r1').h==='PPPPA'&&kd(d,'r1').w==='A','적은 출결 그대로');ok(/3\s*명|2/.test(await txt(C))&&!/지난 보고는/.test(await txt(C)),'옛 보고는 12월 27일 것으로 봄');
d=await doc(n);ok(d.les[0].every(l=>!l.t)&&d.wk==='2026-12-27','새 반은 공과가 비어 있음');
// 1월 3일: 교사 A만 열어요
await Promise.all([A,H,C].map(p=>at(p,'2027-01-03T08:00:00')));await Promise.all([A,H,C].map(p=>p.reload()));await rd(A,'#ya .yk');await A.waitForTimeout(700);
ok(/1월 3일/.test(await A.innerText('#ya'))&&!/12월 27일/.test(await A.innerText('#ya')),'1월 3일 출결이 열림');d=await doc(a);
ok(d.wk==='2027-01-03'&&kd(d,'r1').h==='PPPPAA'&&kd(d,'r1').w===''&&kd(d,'r2').h==='PPPPPP','지난 출결이 기록으로 남음');ok(d.tl.r1.b===8&&!d.tl.r1.m,'달란트가 합쳐짐');ok(d.les[0][0].t==='다음'&&!d.les[0][1].t&&!d.subs[0]&&!Object.keys(d.done).length&&!Object.keys(d.sent).length,'다음 주 공과가 이번 주로, 제출과 표시는 새로');ok(d.visits.length===1,'심방 기록은 그대로');
ok(/2주째/.test(await txt(A)),'2주째 결석');await sh(A,'d_a',false);
await H.waitForFunction(()=>document.body.dataset.v==='head');await H.waitForTimeout(500);const ht=await H.evaluate(()=>document.querySelector('#head')?.innerText||document.body.innerText);ok(!/교육위원회에 보고했어요/.test(ht)&&/적는 중|아직/.test(ht),'부장: 모든 반이 새로 적는 중');ok((await doc(b2)).wk!=='2027-01-03','부장이 열어도 교사 기록은 바뀌지 않음');
await C.waitForFunction(()=>/12월 27일 주일이에요/.test(document.body.textContent));ok(true,'위원회: 지난 보고로 표시');
// 적고 제출하고 보고
await A.click('#ya [data-w="r1:P"]');await A.click('#ya [data-w="r2:P"]');await A.waitForTimeout(400);await A.evaluate(()=>document.querySelector('#submit').click());await A.waitForTimeout(400);ok((await doc(a)).subs[0]===true,'제출');
await H.waitForFunction(()=>!document.querySelector('#report').disabled);await H.evaluate(()=>document.querySelector('#report').click());await H.waitForTimeout(500);const r=await adm('GET','tn/rep/d4');ok(r.d==='20270103'&&r.on===0&&r.enr===2&&r.h.length===6&&r.h[4]===1,'보고에 주일이 적힘 '+JSON.stringify(r));
await C.waitForFunction(()=>!/12월 27일 주일이에요/.test(document.body.textContent));ok(/1월 3일/.test(await txt(C)),'위원회: 이번 주 보고');await sh(C,'d_c');await sh(H,'d_h');
// 심방 날짜, 다른 기기
await A.evaluate(()=>0);ok(await A.evaluate(()=>document.querySelector('#vd').value)==='2027-01-03'&&await A.evaluate(()=>document.querySelector('#vd').max)==='2027-01-03','심방 날짜는 오늘');
const A2=await mk('다른 기기',phone);await at(A2,'2027-01-06T10:00:00');await A2.goto(U);await A2.waitForSelector('[data-g=google]');await A2.evaluate(()=>testLogin('w0','한결'));await rd(A2,'#ya .yk');await A2.waitForTimeout(500);ok(kd(await doc(a),'r1').h==='PPPPAA'&&kd(await doc(a),'r1').w==='P','수요일에 열어도 같은 주');
// 열어 둔 채로 주일이 되면 새로 열려요. 글을 적는 중이면 기다려요
await at(A2,'2027-01-10T07:00:00');await A2.evaluate(()=>{const t=document.createElement('textarea');t.id='zz';document.body.prepend(t);t.focus();document.dispatchEvent(new Event('visibilitychange'))});await A2.waitForTimeout(500);ok(await A2.$('#zz')!=null,'글 적는 중에는 기다림');
await A2.evaluate(()=>{document.querySelector('#zz').blur();document.dispatchEvent(new Event('visibilitychange'))});await A2.waitForFunction(()=>/1월 10일/.test(document.querySelector('#ya')?.innerText));await A2.waitForTimeout(500);d=await doc(a);ok(kd(d,'r1').h==='PPPPAAP'&&d.wk==='2027-01-10','저절로 1월 10일로');
// 옛 날짜로 열린 A가 새 기록을 되돌리지 않아요
await A.waitForTimeout(300);await A.click('#ya [data-w="r2:A"]');await A.waitForTimeout(500);d=await doc(a);console.log('   옛 화면에서 누른 뒤',d.wk,JSON.stringify(d.kids.map(k=>[k.h,k.w])));ok(d.wk==='2027-01-10'&&kd(d,'r1').h==='PPPPAAP','옛 화면이 주를 되돌리지 않음');
// 3주 넘게 쉬었다가
await at(B,'2027-01-20T09:00:00');await B.reload();await rd(B,'#ya .yk');await B.waitForTimeout(600);d=await doc(b2);ok(kd(d,'r3').h==='PPPPPP--'&&d.wk==='2027-01-17'&&!d.les[0][0].t,'건너뛴 주는 빈칸');ok(!/주째/.test(await B.innerText('#ya')),'빈 주는 결석으로 세지 않음');
ok(await B.evaluate(()=>document.documentElement.scrollWidth)<=360,'휴대폰 폭');
// 기기 날짜가 틀리면
const was=JSON.stringify(await doc(b2));await B.addInitScript(()=>{window.testSkew=-9e8});await at(B,'2027-01-31T09:00:00');await B.reload();await rd(B,'#ya .yk');await B.waitForTimeout(600);ok(JSON.stringify(await doc(b2))===was,'기기 날짜가 틀리면 주를 넘기지 않음');ok(/날짜가 맞지 않아요/.test(await txt(B)),'안내');
// 체험판
for(const [r2,s2] of [['t','#ya'],['h','#head'],['c','body']]){const X=await mk('체험 '+r2);await at(X,'2027-02-14T10:00:00');await X.goto(U+'demo.html?r='+r2);await X.waitForTimeout(700);const t=await txt(X);ok(!/12월 2[07]일|NaN|undefined|Invalid/.test(t),'체험판 '+r2);if(r2!=='h')ok(/2월 14일/.test(t),'체험판 날짜 '+r2);await sh(X,'d_demo_'+r2,false)}
console.log(bad?'실패 '+bad:'모두 통과');process.exit(bad?1:0)})().catch(e=>{console.log('멈춤',e.message);process.exit(1)});
