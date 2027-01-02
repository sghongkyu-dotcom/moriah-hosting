const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path');const P=path.join(__dirname,'../../../public'),mt={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.css':'text/css','.json':'application/json','.wasm':'application/wasm','.png':'image/png'};http.createServer((q,r)=>{let f=P+decodeURI(q.url.split('?')[0]);if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,b)=>{r.writeHead(e?404:200,{'content-type':mt[path.extname(f)]||'application/octet-stream'});r.end(b)})}).listen(5057);
const NS='sipuna-moriah-default-rtdb',adm=(m,p,v)=>fetch(`http://127.0.0.1:9000/${p}.json?ns=${NS}`,{method:m,headers:{Authorization:'Bearer owner'},body:v===undefined?undefined:JSON.stringify(v)}).then(r=>r.json());const t0=Date.now(),L=(...a)=>console.log(((Date.now()-t0)/1000).toFixed(0)+'s',...a);
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
/* `node side.cjs`는 단추, `node side.cjs g`는 학생의 새해 선물 상자 */
/* 타운 화면 오른쪽의 교사수첩 단추: 누구에게 보이는지, 가려지지 않는지, 눌러서 열리는지 */
const VP={pc:{viewport:{width:1280,height:720}},폰:{viewport:{width:390,height:780},hasTouch:true,isMobile:true},가로폰:{viewport:{width:780,height:360},hasTouch:true,isMobile:true}};
const mk=async(n,vp,sub,render)=>{const c=await b.newContext({...VP[vp]});await c.route('https://www.gstatic.com/firebasejs/**',r=>r.fulfill({contentType:'text/javascript',path:__dirname+'/node_modules/firebase/'+path.basename(r.request().url())}));
if(!render)await c.addInitScript(()=>{window.requestAnimationFrame=()=>0});await c.addInitScript(sub=>{window.moriahEmu480=(Au,auth,D,db)=>{Au.connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});D.connectDatabaseEmulator(db,'127.0.0.1',9000);window.T={auth,uid:()=>auth.currentUser?.uid,go:()=>Au.signInWithCredential(auth,Au.GoogleAuthProvider.credential(JSON.stringify({sub,email:sub+'@example.com',email_verified:true})))}}},sub);
await c.route(/\/app\.js/,r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync(P+'/app.js','utf8')+'\nwindow.__t={ME,net,app,ELV,HS,CORE};'}));const p=await c.newPage();p.setDefaultTimeout(15000);const wf=p.waitForFunction.bind(p);p.waitForFunction=(f,a)=>wf(f,a,{polling:200});p.on('pageerror',e=>ok(false,n+' 오류 '+e.message.slice(0,200)));p.on('console',m=>{if(/\[Moriah\]/.test(m.text()))L('로그',n,m.text().slice(0,160))});
await p.goto('http://localhost:5057/',{waitUntil:'commit'});await p.waitForFunction(()=>window.T?.uid()&&window.__t&&document.querySelector('#bookBtn'));return p};
let bad=0;const ok=(c,m)=>{L(c?'통과':'실패',m);if(!c)bad++};
const play=p=>p.evaluate(()=>{for(const i of['loader','title','tMenu','lobby','charPick'])document.getElementById(i)?.style.setProperty('display','none','important');hud.classList.add('on');document.getElementById('att').classList.remove('show');__t.app.state='play';__t.app.menuOpen=false});
const seen=p=>p.evaluate(()=>{const e=bookBtn,r=e.getBoundingClientRect();return e.offsetParent!==null&&r.right<=innerWidth&&r.bottom<=innerHeight&&e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))});
const hit=async(p,q)=>{const [x,y]=await p.evaluate(q=>{const r=document.querySelector(q).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]},q);await p.mouse.click(x,y)};
const role=(p,r,d)=>p.evaluate(([r,d])=>{__t.ME.d.role=r;__t.ME.d.dept=d;__t.ME.save()},[r,d]);
const one=async(vp)=>{const p=await mk(vp,vp,'side-'+({pc:1,폰:2,가로폰:3})[vp]);await play(p);
 ok(!await p.$('#elevBtn')&&!await p.$('#hsBtn'),vp+' 층 이동, 숨바꼭질 단추 없음');
 await role(p,'성도','');await p.waitForTimeout(500);ok(!await seen(p),vp+' 성도에게 안 보임');
 await role(p,'교사','초등부');await p.waitForTimeout(700);await play(p);ok(await seen(p),vp+' 교사에게 보임');
 await hit(p,'#bookBtn');await p.waitForSelector('#askD.show');ok(true,vp+' 로그인 안 했으면 물어봄');await p.evaluate(()=>askNo.click());
 await p.evaluate(()=>T.go());await p.waitForFunction(()=>!T.auth.currentUser.isAnonymous);const u=await p.evaluate(()=>T.uid());await adm('PUT','tn/mem/'+u,{n:'한결',r:'t',f:13,d:'d4',c:'소망반'});await role(p,'교사','초등부');await p.waitForTimeout(900);await play(p);
 await p.screenshot({path:`/tmp/fb/side_${vp}.png`});ok(await seen(p),vp+' 승인된 교사에게 보임');await hit(p,'#bookBtn');await p.waitForSelector('#bookP.show iframe');ok(true,vp+' 누르면 수첩이 열림');await hit(p,'#bookP .bkT button');ok(!await p.$('#bookP iframe')&&await seen(p),vp+' 타운으로 돌아가기');
 ok(await p.evaluate(()=>{document.body.classList.add('riding');const h=bookBtn.offsetParent===null;document.body.classList.remove('riding');return h}),vp+' 탈것을 탈 때는 숨김')};
const kid=async()=>{const p=await mk('학생','폰','side-kid');await play(p);await p.clock.setFixedTime(new Date('2027-01-05T12:00:00+09:00'));await p.evaluate(()=>T.go());await p.waitForFunction(()=>!T.auth.currentUser.isAnonymous);const u=await p.evaluate(()=>T.uid());await adm('PUT','tn/stu/'+u,true);const src=()=>p.evaluate(()=>document.querySelector('#bookP iframe')?.getAttribute('src')||'');
 await role(p,'학생','넥스트2');await p.waitForTimeout(900);await play(p);ok(!await seen(p),'유년부~고등부가 아닌 학생에게 안 보임');await p.evaluate(()=>bookBtn.click());await p.waitForTimeout(300);ok(!await src(),'억지로 눌러도 안 열림');
 await role(p,'학생','초등부');await p.waitForTimeout(900);await play(p);ok(await seen(p)&&/모리아수첩/.test(await p.innerText('#bookBtn')),'초등부 학생에게 모리아수첩이 보임');await p.screenshot({path:'/tmp/fb/side_학생.png'});await hit(p,'#bookBtn');ok(await src()==='/notebook/kid.html','누르면 모리아수첩이 열림');
 const f=await(await p.$('#bookP iframe')).contentFrame();await f.waitForSelector('[data-g=town]');await f.click('[data-g=town]');await p.waitForFunction(()=>!document.querySelector('#bookP iframe'));ok(true,'타운으로 누르면 돌아옴');
 await role(p,'교사','초등부');await p.waitForTimeout(900);await play(p);await p.evaluate(()=>bookBtn.click());await p.waitForTimeout(300);ok(await src()!=='/notebook/','학생이 직분을 바꿔도 교사 수첩은 안 열림')};
/* 새해 선물 상자(gift503.js): 누구에게, 언제 보이는지 */
const gift=async(vp)=>{const n='선물'+vp,p=await mk(n,vp,'side-gift-'+vp),at=t=>p.clock.setFixedTime(new Date(t+'T12:00:00+09:00')),up=()=>p.evaluate(()=>!!document.querySelector('#gift5')?.open),wait=()=>p.waitForSelector('#gift5[open]'),G=q=>p.click(`#gift5 [data-g5=${q}]`);await p.emulateMedia({reducedMotion:'reduce'});
 /* 고정한 시계로는 기다리는 시간이 흐르지 않아서, 시계를 조금씩 밀어 줘요 */
 let tick=0;const run=async(d,ms=12000)=>{const t=+new Date(d+'T12:00:00+09:00')+(tick+=20000);for(let i=0;i<=ms;i+=1500){await p.clock.setFixedTime(t+i);await p.waitForTimeout(520);if(await up())return true}return false};
 await at('2027-01-05');await play(p);await p.evaluate(()=>T.go());await p.waitForFunction(()=>!T.auth.currentUser.isAnonymous);const u=await p.evaluate(()=>T.uid());await adm('PUT','tn/stu/'+u,true);
 await role(p,'학생','넥스트2');await p.waitForTimeout(700);await play(p);ok(!await run('2027-01-05'),n+': 네 부서가 아니면 상자 없음');
 await role(p,'학생','초등부');await p.waitForTimeout(700);await play(p);ok(await run('2027-01-05'),n+': 초등부 학생에게 상자가 보임');await p.screenshot({path:`/tmp/fb/gift_${vp}1.png`});
 const fit=()=>p.evaluate(()=>{const r=gift5.getBoundingClientRect();return gift5.scrollHeight<=gift5.clientHeight+1&&r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight});ok(await fit(),n+': 상자 창이 화면에 다 들어감');
 await G('open');await p.waitForTimeout(500);await p.screenshot({path:`/tmp/fb/gift_${vp}2.png`});ok(await fit()&&/신청하기/.test(await p.innerText('#gift5')),n+': 열면 모리아수첩이 나옴');
 await G('no');ok(!await up()&&!await p.evaluate(()=>__t.app.menuOpen),n+': 나중에를 누르면 게임으로');ok(!await run('2027-01-05'),n+': 같은 날에는 다시 안 뜸');
 const again=async d=>{await at(d);await role(p,'학생','');await p.waitForTimeout(500);await role(p,'학생','초등부');await p.waitForTimeout(500);await play(p);return run(d)};
 ok(await again('2027-01-06'),n+': 다음 날 다시 보임');await G('open');await G('go');await p.waitForSelector('#bookP iframe');ok(await p.evaluate(()=>document.querySelector('#bookP iframe').getAttribute('src'))==='/notebook/kid.html',n+': 신청하기를 누르면 모리아수첩이 열림');await p.evaluate(()=>document.querySelector('#bookP .bkT button').click());
 await adm('PUT','tn/sa/'+u,{n:'하늘',d:'d4',k:'-',q:'d4_-',t:1});ok(!await again('2027-01-07'),n+': 신청하고 기다리는 동안에는 안 뜸');
 await adm('PUT','tn/sa/'+u,null);ok(!await again('2027-02-01'),n+': 2월에는 안 뜸');
 await adm('PUT','tn/sm/'+u,{n:'하늘',d:'d4',k:'-',g:'y'});ok(await again('2027-02-02')&&/준비됐어요/.test(await p.innerText('#gift5')),n+': 승인되면 알려 줌');await G('open');await p.waitForTimeout(300);await p.screenshot({path:`/tmp/fb/gift_${vp}3.png`});await G('go');
 const f=await(await p.$('#bookP iframe')).contentFrame();await f.waitForSelector('#dy');await p.evaluate(()=>document.querySelector('#bookP .bkT button').click());ok(!await again('2027-02-03'),n+': 수첩을 펼친 뒤에는 안 뜸')};
const hs=async()=>{const p=await mk('놀이','폰','side-hs');await play(p);await p.evaluate(()=>{__t.HS.bind();__t.HS.open=true;__t.HS.ui()});ok(await p.isVisible('#hsP.show [data-a=x]'),'숨바꼭질은 게임 메뉴에서 그대로 열림')};
await adm('PUT','tn',null);const r=await Promise.allSettled(process.argv[2]==='g'?[gift('폰'),gift('가로폰')]:[one('pc'),one('폰'),one('가로폰'),kid(),hs()]);for(const x of r)if(x.status==='rejected')ok(false,'멈춤 '+x.reason.message.slice(0,300));
L('모두',bad?bad+'개 실패':'통과');await b.close();process.exit(bad?1:0)})().catch(e=>{L('STOP',e.message.slice(0,300));process.exit(1)})
