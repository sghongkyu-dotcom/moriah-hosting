const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path');const P=path.join(__dirname,'../../../public');
const mt={'.html':'text/html','.js':'text/javascript','.webp':'image/webp'};http.createServer((q,r)=>{let f=P+q.url.split('?')[0];if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,b)=>{r.writeHead(e?404:200,{'content-type':mt[path.extname(f)]||'application/octet-stream'});r.end(b)})}).listen(5055);
const NS='sipuna-moriah-default-rtdb',adm=(m,p,v)=>fetch(`http://127.0.0.1:9000/${p}.json?ns=${NS}`,{method:m,headers:{Authorization:'Bearer owner'},body:JSON.stringify(v)}).then(r=>r.json());
(async()=>{await adm('PUT','tn',null);await adm('PUT','admins',null);const b=await chromium.launch();const U='http://localhost:5055/notebook/';
const mk=async(n,o={})=>{const c=await b.newContext({viewport:{width:1100,height:850},permissions:['clipboard-read','clipboard-write'],...o});await c.route('https://www.gstatic.com/firebasejs/**',r=>r.fulfill({contentType:'text/javascript',path:''+__dirname+'/node_modules/firebase/'+path.basename(r.request().url())}));const p=await c.newPage();p.setDefaultTimeout(5000);p.on('pageerror',e=>console.log('ERR',n,e.message));p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/fonts|ERR_|WebChannel/.test(m.text()))console.log('  로그',n,m.text().slice(0,160))});return p};
const sh=(p,n,f=true)=>p.screenshot({path:`s_${n}.png`,fullPage:f}),V=p=>p.evaluate(()=>document.body.dataset.v),tx=async(p,s)=>(await p.innerText(s)).replace(/\n+/g,' / ').slice(0,230);
const signin=async(p,id,nm,q='')=>{await p.goto(U+q);await p.waitForSelector('[data-g=google]');if(id==='a'){await p.evaluate(()=>guest());global.gu=await p.evaluate(()=>uidNow())}await p.evaluate(([a,b])=>testLogin(a,b),[id,nm]);await p.waitForSelector('#af')};
const ap=async(p,role,cls,dept)=>{await p.click(`[data-f="r:${role}"]`);if(dept)await p.click(`[data-f="d:${dept}"]`);if(cls)await p.fill('#ac',cls);await p.click('#af .go');await p.waitForSelector('[data-g=edit]')};
const phone={viewport:{width:360,height:780},colorScheme:'dark',isMobile:true,hasTouch:true};
const PW='EmuTestKey-2026';
const [C,A,B,H,N]=await Promise.all([mk('위원'),mk('교사1'),mk('교사2'),mk('부장'),mk('교사3',phone)]);
await Promise.all([signin(C,'c','김위원'),signin(A,'a1','한결'),signin(H,'h','가온')]);
await adm('PUT','adminKey',PW);await adm('PUT','admins/'+await C.evaluate(()=>uidNow()),PW);await C.click('[data-f="r:c"]');await C.click('#af .go');await C.waitForSelector('#admin .card');
await Promise.all([ap(A,'t','소망반','d4'),ap(H,'h',null,'d4')]);await C.waitForFunction(()=>document.querySelectorAll('[data-u]').length===2);await C.click('[data-g=approve]');await A.waitForSelector('#line button');
// 교사1: 직접 추가한 아이와 기록
await A.fill('#newkid','이바다');await A.click('#addf .go');await A.click('[data-tg=att]');await A.click('[data-w^="k1"]:has-text("왔어요")');await A.waitForTimeout(300);
await C.click('[data-g="tab:set"]');await C.waitForSelector('#stx');await sh(C,'set0');console.log('처음',await tx(C,'#setup .fig'));
await C.click('[data-s="d:d4"]');console.log('신청 반',await C.innerText('#setup .need'));
await C.fill('#stx','번호\t부서\t반\t이름\t생년월일\t연락처\n1\t초등부\t소망반\t김하늘\t2016-07-21\t010-1111-2222\n2\t\t\t이바다\t\t\n3\t\t믿음반\t박산\t3/9\t\n4\t\t\t최들\t99/99\n5\t중등부\t1학년 1반\t정별\t\n6\t없는부\t가반\t윤솔');await C.click('[data-s=see]');console.log('미리보기',await C.innerText('.pv'));await sh(C,'set1');
console.log('저장 전 DB',await adm('GET','tn/room'));await C.click('[data-s=put]');await C.waitForFunction(()=>/중등부의 반 1개|초등부의 반 2개/.test(document.getElementById('setup').innerText));await C.waitForTimeout(500);
const j=JSON.stringify(await adm('GET','tn/kids'));console.log('전화 저장?',/010|2016/.test(j),j);console.log('담임 이어짐',Object.values(await adm('GET','tn/mem')).map(m=>[m.n,m.c,m.k?1:0].join()).join(' | '));
const kids=p=>p.$$eval('#line button span',a=>a.map(x=>x.innerText.replace(/\n/,' ')));
await A.waitForFunction(()=>document.querySelectorAll('#line button').length===2||document.querySelectorAll('.kid').length===2);await A.click('[data-tg=mem]');console.log('교사1 아이들',await kids(A),'|',await A.innerText('#fnote'));await sh(A,'setA');
// 이름 바꾸기, 학생 고치기, 옮기기
await C.click('[data-s="d:d4"]');await C.locator('[data-rn]').first().fill('새소망반');await C.locator('[data-rn]').first().press('Tab');await A.waitForFunction(()=>/새소망반/.test(document.getElementById('hero').innerText));console.log('반 이름 바뀜',await tx(A,'#hero'),await kids(A));
await C.locator('[data-s^=open]').first().click();await C.waitForSelector('.kr');await sh(C,'set2');await C.fill('[data-k="0:n"]','김하늘이');await C.fill('[data-k="0:b"]','13월');await C.click('[data-s=keep]');await C.waitForTimeout(100);console.log('잘못된 생일',await C.innerText('#msg'));await C.fill('[data-k="0:b"]','7.22');await C.click('[data-s=keep]');await A.waitForFunction(()=>/김하늘이/.test(document.getElementById('line').innerText));console.log('이름 고침',await kids(A));
await A.click('[data-tg=att]');await A.click('.kid:has-text("이바다") .pick button');await A.click('[data-tg=mem]');await A.waitForTimeout(300);await C.click('[data-s="cut:1"]');await C.click('[data-s=keep]');await A.waitForFunction(()=>document.querySelectorAll('#line button').length===1);console.log('뺌',await kids(A));
await C.click('#big summary');await C.fill('#stx','이바다\n강솔');await C.click('[data-s=see]');console.log('이름만',await C.innerText('.pv .row'));await C.click('[data-s=put]');await A.waitForFunction(()=>document.querySelectorAll('#line button').length===3);console.log('다시 넣음',await kids(A));
// 신청서에서 반 고르기
await signin(N,'n','온유');await N.click('[data-f="d:d4"]');console.log('반 고르기',await N.$$eval('[data-f^="k:"]',a=>a.map(x=>x.innerText)),'적기 칸',await N.isVisible('#ac'));await sh(N,'setN');await N.click('[data-f^="k:c"]:has-text("믿음반")');await N.click('#af .go');await N.waitForSelector('[data-g=edit]');
await C.waitForTimeout(300);await signin(B,'b2','새론');await B.click('[data-f="d:d4"]');await B.click('[data-f^="k:c"]:has-text("믿음반")');await B.click('#af .go');await B.waitForSelector('[data-g=edit]');
await C.click('[data-g="tab:now"]');await C.waitForFunction(()=>document.querySelectorAll('[data-u]').length===2);await C.click('[data-g=approve]');await C.waitForTimeout(500);console.log('겹친 반',await C.innerText('#msg'),'|',await tx(C,'#admin .gp'));await N.waitForSelector('#line button');console.log('교사3',await kids(N),await N.evaluate(()=>document.documentElement.scrollWidth));
console.log('부장',await tx(H,'#classes'));console.log('부장이 숨긴 아이 보나',/소망이|기쁨이/.test(await H.evaluate(()=>document.getElementById('head').innerHTML)));
// 담임 바꾸기
await C.click('[data-g="tab:set"]');await C.click('[data-s="d:d4"]');await C.locator('[data-bs]').nth(1).selectOption({index:0});await N.waitForFunction(()=>!document.querySelector('#line button'));console.log('담임 비움: 교사3 아이',await kids(N));await C.waitForTimeout(300);await C.locator('[data-bs]').nth(1).selectOption({label:'온유'});await N.waitForSelector('#line button');console.log('다시 맡음',await kids(N));
// 부서
await C.fill('#sdn','어린이부');await C.press('#sdn','Tab');await A.waitForFunction(()=>/어린이부/.test(document.getElementById('hero').innerText));console.log('부서 이름',await tx(A,'#hero'),'|',await tx(H,'#httl'));await C.click('[data-s=hide]');await C.waitForTimeout(100);console.log('감추기 막음',await C.innerText('#msg'));
await C.click('[data-s="d:d0"]');await C.click('[data-s=hide]');await C.waitForFunction(()=>!/영아부/.test(document.querySelector('#setup .chips:last-of-type')?.innerText||''));await C.click('[data-s=newd]');await C.waitForSelector('[data-s="d:d7"]');await C.fill('#san','가반, 나반');await C.click('#saf button');await C.waitForFunction(()=>document.querySelectorAll('[data-rn]').length===2);console.log('부서들',await C.$$eval('[data-s^="d:"]',a=>a.map(x=>x.innerText)));
await C.locator('[data-s^=open]').first().click();await C.click('.lo');await C.click('.lo');await C.waitForFunction(()=>document.querySelectorAll('[data-rn]').length===1);console.log('반 없앰');
await C.click('[data-g="tab:now"]');console.log('현황',await C.$$eval('#depts h3',a=>a.map(x=>x.innerText)));
await C.setViewportSize({width:360,height:780});await C.click('[data-g="tab:set"]');await C.click('[data-s="d:d4"]');await C.locator('[data-s^=open]').first().click();await C.waitForTimeout(200);console.log('폭',await C.evaluate(()=>document.documentElement.scrollWidth));await sh(C,'set_m');
// 다른 선생님은 명단을 못 읽음
console.log('남은 기록',await adm('GET','tn/cls').then(v=>Object.values(v.d4).map(x=>JSON.parse(x.j).kids.map(k=>k.n+k.c).join())));
await b.close();process.exit(0)})().catch(e=>{console.log('STOP',e.message.slice(0,500),e.stack.match(/set\.cjs:\d+:\d+/)?.[0]);process.exit(1)})
