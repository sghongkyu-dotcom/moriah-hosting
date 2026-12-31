/* 홈 화면 설치 안내(public/install.js). 에뮬레이터 없이 돌아가요. node install.cjs (SHOT=폴더/ 를 주면 화면도 저장) */
const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path');const P=path.join(__dirname,'../../../public'),mt={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.webmanifest':'application/manifest+json'};
const srv=http.createServer((q,r)=>{let f=P+decodeURI(q.url.split('?')[0]);if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,b)=>{r.writeHead(e?404:200,{'content-type':mt[path.extname(f)]||'application/octet-stream'});r.end(b)})});
const UA={and:'Mozilla/5.0 (Linux; Android 14; SM-S921N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36',sam:'Mozilla/5.0 (Linux; Android 14; SM-S921N) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/28.0 Chrome/130.0.0.0 Mobile Safari/537.36',
ios:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1',old:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',
cri:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/140.0 Mobile/15E148 Safari/604.1',talk:'Mozilla/5.0 (Linux; Android 14; SM-S921N) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/140.0.0.0 Mobile Safari/537.36 KAKAOTALK 11.0'};
let bad=0;const ok=(c,m,x='')=>{console.log(c?'통과':'실패',m,c?'':x);if(!c)bad++};
(async()=>{await new Promise(r=>srv.listen(0,r));const U=`http://localhost:${srv.address().port}`,b=await chromium.launch();
/* 타운과 수첩의 큰 프로그램 대신, 첫 화면만 보여 주는 짧은 것을 넣어요 */
const mk=async(ua,o={})=>{const c=await b.newContext({viewport:{width:390,height:780},...(ua?{userAgent:UA[ua],isMobile:true,hasTouch:true}:{}),...o});await c.route(/fonts\.g|qrserver|youtube/,r=>r.abort());
await c.route(/\/app\.js/,r=>r.fulfill({contentType:'text/javascript',body:"document.getElementById('title').classList.remove('hide');document.getElementById('loader').remove();window.keys=0;addEventListener('keydown',()=>window.keys++)"}));
await c.route(/\/notebook\/cloud\.js/,r=>r.fulfill({contentType:'text/javascript',body:"document.getElementById('op')?.remove()"}));const p=await c.newPage();p.on('pageerror',e=>ok(false,'오류',e.message));return p};
const up=(p,w=1500)=>p.waitForSelector('#insD[open]',{timeout:w}).then(()=>true,()=>false),T=p=>p.innerText('#insD'),shot=async(p,n)=>{if(process.env.SHOT){await p.waitForTimeout(400);await p.screenshot({path:process.env.SHOT+n+'.png'})}};
const fire=(p,out)=>p.evaluate(out=>{const e=new Event('beforeinstallprompt',{cancelable:true});e.prompt=async()=>{window.asked=1};e.userChoice=Promise.resolve({outcome:out});dispatchEvent(e)},out);
for(const [at,nm] of [['/','타운'],['/notebook/','수첩']]){
 let p=await mk('and');await p.goto(U+at);ok(await up(p)&&/홈 화면에 설치하시겠습니까/.test(await T(p)),nm+': 안드로이드에서 저절로 뜸');await shot(p,'and-'+nm);
 await p.keyboard.press('a');if(at==='/')ok(await p.evaluate(()=>window.keys)===0,'창이 떠 있을 때 누른 키로 타운이 시작되지 않음');
 await p.click('[data-i=go]');ok(/앱 설치/.test(await T(p)),nm+': 설치 창이 준비되기 전에는 순서를 알려 줌');await shot(p,'how-'+nm);
 await fire(p,'accepted');ok(/바로 설치하기/.test(await T(p)),nm+': 준비되면 바로 설치하기로 바뀜');await p.click('[data-i=go]');await p.waitForTimeout(100);ok(await p.evaluate(()=>window.asked)===1&&!await p.isVisible('#insD'),nm+': 진짜 설치 창을 띄움');
 await p.reload();ok(!await up(p),nm+': 설치한 뒤에는 다시 뜨지 않음');const other=at==='/'?'/notebook/':'/';await p.goto(U+other);ok(await up(p),nm+'만 설치했으면 다른 쪽에서는 뜸');
 await p.goto(U+at);await p.evaluate(()=>localStorage.clear());await p.reload();await up(p);await p.click('[data-i=no]');await p.reload();ok(!await up(p),nm+': 나중에를 누르면 쉼');
 await p.evaluate(()=>{for(const k in localStorage)if(k.startsWith('mrInstall'))localStorage[k]=+localStorage[k]-3*864e5-1});await p.reload();ok(await up(p),nm+': 3일이 지나면 다시 뜸');
 await p.keyboard.press('Escape');ok(!await p.isVisible('#insD'),nm+': 뒤로 가기(Esc)로 닫힘');await p.context().close();
 p=await mk('ios');await p.goto(U+at);await up(p);await p.click('[data-i=go]');ok(/···/.test(await T(p))&&/홈 화면에 추가/.test(await T(p)),nm+': 아이폰 순서');await shot(p,'ios-'+nm);await p.context().close();
 p=await mk('');await p.goto(U+at);ok(!await up(p),nm+': 컴퓨터에서는 저절로 뜨지 않음');await p.context().close();
 p=await mk('ios');await p.addInitScript(()=>Object.defineProperty(navigator,'standalone',{get:()=>true}));await p.goto(U+at);ok(!await up(p),nm+': 설치된 앱에서는 뜨지 않음');await p.context().close()}
for(const [k,re] of [['sam',/현재 페이지 추가/],['old',/화면 아래 공유/],['cri',/주소창 옆 공유/]]){const p=await mk(k);await p.goto(U);await up(p);await p.click('[data-i=go]');ok(re.test(await T(p)),k+' 순서',await T(p));await p.context().close()}
{const p=await mk('talk');await p.goto(U);ok(await up(p)&&/크롬이나 사파리로 옮겨/.test(await T(p)),'카카오톡: 타운에서 뜸');await shot(p,'talk');await p.click('[data-i=go]');ok(/다른 브라우저로 열기/.test(await T(p)),'카카오톡: 못 옮겨 갔을 때의 순서');await p.goto(U+'/notebook/');ok(!await up(p),'카카오톡: 수첩은 원래 안내만');await p.context().close()}
{const p=await mk('');await p.goto(U);await p.click('#tInstallBtn');ok(await p.isVisible('#insD'),'컴퓨터: 단추로 열림');await p.click('[data-i=no]');ok(await p.evaluate(()=>!Object.keys(localStorage).some(k=>k.startsWith('mrInstall'))),'단추로 연 창은 닫아도 기록하지 않음');await p.context().close()}
{const p=await mk('and',{viewport:{width:740,height:360}});await p.goto(U);await up(p);await p.click('[data-i=go]');const r=await p.evaluate(()=>{const r=insD.getBoundingClientRect();return[r.top,innerHeight-r.bottom]});ok(r.every(v=>v>=0),'눕힌 휴대폰에서 넘치지 않음',r);await p.context().close()}
{const p=await mk('and');await p.goto(U);await up(p);await p.evaluate(()=>{const f=document.createElement('iframe');f.src='/notebook/';document.body.append(f)});await p.waitForTimeout(1500);ok(!await p.frames()[1].$('#insD'),'타운 위에 겹쳐 연 수첩에서는 뜨지 않음')}
console.log(bad?'실패 '+bad:'모두 통과');process.exit(bad?1:0)})().catch(e=>{console.log('멈춤',e.message.slice(0,400));process.exit(1)});
