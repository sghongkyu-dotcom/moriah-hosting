/* 시작 메뉴가 처음부터 완성된 모습 하나로만 뜨는지 (에뮬레이터 필요). node menu.cjs */
const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path');const P=path.join(__dirname,'../../../public'),mt={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png'};
http.createServer((q,r)=>{let f=P+decodeURI(q.url.split('?')[0]);if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,b)=>{r.writeHead(e?404:200,{'content-type':mt[path.extname(f)]||'application/octet-stream'});r.end(b)})}).listen(5057);
const NS='sipuna-moriah-default-rtdb',adm=(p,v)=>fetch(`http://127.0.0.1:9000/${p}.json?ns=${NS}`,{method:'PATCH',headers:{Authorization:'Bearer owner'},body:JSON.stringify(v)}).then(r=>r.json());
let bad=0;const ok=(c,...m)=>{console.log(c?'통과':'실패',...m);if(!c)bad++};
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const run=async(name,{google,role,mem,slow=0,want,not=[],late})=>{const c=await b.newContext({viewport:{width:390,height:760}});let delay=0;
 await c.route('https://www.gstatic.com/firebasejs/**',async r=>{const f=path.basename(r.request().url());if(delay&&/database/.test(f))await new Promise(s=>setTimeout(s,delay));await r.fulfill({contentType:'text/javascript',path:__dirname+'/node_modules/firebase/'+f}).catch(()=>{})});
 await c.addInitScript(id=>{window.requestAnimationFrame=()=>0;localStorage.moriahProfile||=JSON.stringify({nick:'시험',char:'x'});
  window.moriahEmu480=(Au,auth,D,db)=>{Au.connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});D.connectDatabaseEmulator(db,'127.0.0.1',9000);window.T={Au,auth};window.cred=Au.GoogleAuthProvider.credential(JSON.stringify({sub:'menu-'+id,email:'m'+id+'@example.com',email_verified:true}))};
  window.seen=[];window.press=[];const look=()=>{const m=document.getElementById('tMenu'),p=document.getElementById('tPress');if(p&&press.at(-1)!==p.textContent)press.push(p.textContent);if(!m||m.classList.contains('hide'))return;const t=[...m.querySelectorAll('button')].filter(e=>e.offsetParent).map(e=>e.innerText.trim()).join(' | ');if(seen.at(-1)!==t)seen.push(t)};
  new MutationObserver(look).observe(document,{subtree:true,childList:true,attributes:true,characterData:true})},encodeURIComponent(name).replace(/\W/g,''));
 const p=await c.newPage();p.setDefaultTimeout(25000);p.on('pageerror',e=>console.log('ERR',name,e.message.slice(0,200)));p.on('console',m=>{if(/login480|온라인 연결/.test(m.text()))console.log('로그',name,m.text().slice(0,200))});
 const wait=f=>p.waitForFunction(f,null,{polling:50});
 if(google){await p.goto('http://localhost:5057/',{waitUntil:'commit'});await wait(()=>window.T?.auth.currentUser);const id=await p.evaluate(async()=>(await T.Au.signInWithCredential(T.auth,cred)).user.uid);await adm('profile/'+id,{n:'시험',c:'x',dept:'초등부',role});if(mem)await adm('tn/mem/'+id,mem);await p.goto('http://localhost:5057/?r=0',{waitUntil:'commit'});await wait(()=>localStorage.mrOwner===window.T?.auth.currentUser?.uid&&document.querySelector('#tLogin [data-l=out]'))}   // 계정이 바뀐 뒤의 새로고침까지 끝내기
 delay=slow;await p.goto('http://localhost:5057/?r=1',{waitUntil:'commit'});await wait(()=>!document.getElementById('title')?.classList.contains('hide')&&window.__moriahBootStarted);
 const t=Date.now();await p.evaluate(()=>{title.click();title.click()});await wait(()=>!document.getElementById('tMenu').classList.contains('hide'));const ms=Date.now()-t;await p.waitForTimeout(late||3000);
 const s=await p.evaluate(()=>({seen,press}));const last=s.seen.at(-1);
 ok(late?s.seen.length<=2:s.seen.length===1,name,'나온 모습',s.seen.length+'가지',ms+'ms 뒤',JSON.stringify(s.seen));ok(want.every(w=>last.includes(w))&&!not.some(w=>last.includes(w)),name,'단추');ok(s.press.at(-1)==='화면을 눌러 시작하기',name,'안내 글',JSON.stringify(s.press));
 if(process.env.SHOT){await p.screenshot({path:process.env.SHOT+'/'+name.replace(/ /g,'-')+'.png'})}
 await p.evaluate(()=>{tBack.click();title.click()});ok(await p.evaluate(()=>!tMenu.classList.contains('hide')),name,'다시 열면 바로 뜸');await c.close()};
const T={n:'시험',r:'t',f:13,d:'d4',c:'소망반'},book='교사 수첩';
const all=[['교사',{google:1,role:'교사',mem:T,want:['로그아웃','교사 수첩 열기']}],['교사 느린 인터넷',{google:1,role:'교사',mem:T,slow:3500,want:['로그아웃','교사 수첩 열기']}],['학생',{google:1,role:'학생',want:['로그아웃'],not:[book]}],['승인 전 교사',{google:1,role:'교사',want:['교사 수첩 신청하기']}],['손님',{want:['Google 계정으로 로그인'],not:[book,'로그아웃']}],['아주 느린 인터넷',{slow:14000,late:12000,want:['Google 계정으로 로그인'],not:[book]}]];
const q=all.filter(a=>!process.argv[2]||a[0]===process.argv[2]);await Promise.all([0,1].map(async()=>{for(let a;a=q.shift();)await run(...a)}));
await b.close();console.log(bad?'실패 '+bad:'모두 통과');process.exit(bad?1:0)})().catch(e=>{console.log('멈춤',e.message.slice(0,300));process.exit(1)});
