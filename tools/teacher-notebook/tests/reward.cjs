/* 달란트 보상: 출결은 주일마다 한 번, 심방은 학생마다 일주일에 한 번(하루 세 번까지), 모두에게 연락하면 한 달에 한 번. 타운 선물상자로 가고, 막혀도 기록은 남아요 */
const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path');const P=path.join(__dirname,'../../../public');
const mt={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.webm':'video/webm','.mp4':'video/mp4'};http.createServer((q,r)=>{let f=P+q.url.split('?')[0];if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,b)=>{r.writeHead(e?404:200,{'content-type':mt[path.extname(f)]||'application/octet-stream'});r.end(b)})}).listen(5055);
const NS='sipuna-moriah-default-rtdb',adm=(m,p,v)=>fetch(`http://127.0.0.1:9000/${p}.json?ns=${NS}`,{method:m,headers:{Authorization:'Bearer owner'},body:JSON.stringify(v)}).then(r=>r.json());
const RN=fs.readFileSync(path.join(__dirname,'../../../database.rules.json'),'utf8'),rules=t=>fetch(`http://127.0.0.1:9000/.settings/rules.json?ns=${NS}`,{method:'PUT',headers:{Authorization:'Bearer owner'},body:t}).then(r=>{if(!r.ok)throw Error('규칙')});
let bad=0;const ok=(c,m)=>{console.log(c?'통과':'실패',m);if(!c)bad++};
(async()=>{await rules(RN);await adm('PUT','tn',{top:{z:true},admins:{z:true}});await adm('PUT','gifts',null);const b=await chromium.launch(),U='http://localhost:5055/notebook/';
const mk=async()=>{const c=await b.newContext({viewport:{width:390,height:800},reducedMotion:'reduce'});await c.route('https://www.gstatic.com/firebasejs/**',r=>r.fulfill({contentType:'text/javascript',path:__dirname+'/node_modules/firebase/'+path.basename(r.request().url())}));await c.route('https://fonts.*/**',r=>r.abort());const p=await c.newPage();p.setDefaultTimeout(6000);p.on('pageerror',e=>console.log('ERR',e.message));return p};
const open=async(id,nm)=>{const p=await mk();await p.goto(U);await p.waitForSelector('[data-g=google]');await p.evaluate(([a,b])=>testLogin(a,b),[id,nm]);await p.waitForFunction(()=>window.uidNow());return[p,await p.evaluate(()=>uidNow())]};
const w=p=>p.waitForTimeout(350),gifts=async u=>Object.values(await adm('GET','gifts/'+u)||{}),sum=L=>L.reduce((s,g)=>s+g.a,0),rec=async u=>JSON.parse((await adm('GET','tn/cls/d4/'+u)).j),priv=async u=>JSON.parse(await adm('GET','tn/priv/'+u));
const shut=async p=>{let n=[];while(await p.$('#rw[open] [data-rw]')){n.push(await p.evaluate(()=>document.querySelector('.rwc').className.split(' ')[1]+' '+document.querySelector('.rwm').innerText));await p.click('[data-rw]');await w(p)}return n};
const visit=async(p,n)=>{await p.click('#ynav [data-y=care]');if(await p.isVisible('[data-tt=visit]'))await p.click('[data-tt=visit]');await p.locator('#vk button',{hasText:n}).click();await p.fill('#vm','비밀 이야기');await p.click('#vf button.go');await w(p)};
const [p,u]=await open('rw1','한결');const names=['가람','나래','다솜','라온'];
await adm('PATCH','tn',{[`room/d4/creward1`]:{n:'소망반',o:0},[`kids/d4/creward1`]:JSON.stringify(names.map((n,i)=>({id:'r'+i,n,b:''}))),[`mem/${u}`]:{n:'한결',r:'t',d:'d4',c:'소망반',k:'creward1',f:13}});
await p.waitForSelector('#ya .yk');await w(p);await p.click('[data-y=allp]');await w(p);await p.click('#ya [data-do=submit]');await w(p);
let g=await gifts(u);ok(sum(g)===100&&g[0].id==='tal'&&g[0].n==='수첩 곰이','출결 제출: 선물상자 100');ok((await shut(p)).join()==='gift 모리아 타운에 선물상자로 넣어 두었어요.','출결 장면');
await p.click('#ynav [data-y=home]');await p.click('#ya [data-w$=":P"] >> nth=0');await w(p);await p.click('#ya [data-w$=":P"] >> nth=0');await w(p);await p.click('#ya [data-do=submit]');await w(p);ok(sum(await gifts(u))===100&&!(await p.$('#rw[open]')),'다시 제출해도 한 번만');
await visit(p,'가람');g=await gifts(u);ok(sum(g)===150,'심방 50');ok(/^flower/.test((await shut(p))[0]),'심방 장면');ok(!JSON.stringify(g).match(/가람|비밀/),'타운으로는 이름과 내용을 보내지 않음');
await visit(p,'가람');ok(sum(await gifts(u))===150&&!(await p.$('#rw[open]')),'같은 친구는 일주일에 한 번');
await visit(p,'나래');await shut(p);await visit(p,'다솜');await shut(p);ok(sum(await gifts(u))===250,'하루 세 번까지 50씩');
await visit(p,'라온');const L=await shut(p);ok(L.length===1&&/^garden.*3개/.test(L[0])&&sum(await gifts(u))===550,'네 번째 심방은 쉬고, 모두에게 연락해서 300');
await visit(p,'라온');ok(!(await p.$('#rw[open]'))&&sum(await gifts(u))===550,'모두 보너스는 한 달에 한 번');
ok(!('rw'in await rec(u))&&(await priv(u)).rw.m,'받은 기록은 나만 보는 곳에');await p.reload();await p.waitForSelector('#ya .yk');await w(p);await visit(p,'나래');ok(sum(await gifts(u))===550,'다시 열어도 이어짐');ok((await rec(u)).visits.length===7,'심방 기록은 모두 저장');
// 선물함이 막혀도 기록은 저장되고, 다음에 다시 드려요
const X=JSON.parse(RN);X.rules.gifts.$uid.$gid['.write']=false;await rules(JSON.stringify(X));const v0=(await priv(u));v0.rw={};await adm('PUT','tn/priv/'+u,JSON.stringify(v0));await p.reload();await p.waitForSelector('#ya .yk');await w(p);
await visit(p,'가람');await w(p);ok((await rec(u)).visits.length===8,'선물이 막혀도 심방은 저장');ok(!((await priv(u)).rw?.v||{})[Object.keys(v0.rw.v||{})[0]]&&!Object.keys((await priv(u)).rw?.v||{}).length&&sum(await gifts(u))===550,'받은 표시는 지움');await shut(p);await rules(RN);await visit(p,'가람');ok(sum(await gifts(u))>550,'다음에 다시 받음');await shut(p);
// 연습용 가상 아이들만 있는 반
const [q,u2]=await open('rw2','온유');await adm('PATCH','tn',{['mem/'+u2]:{n:'온유',r:'t',d:'d4',c:'믿음반',f:16}});await q.waitForSelector('#ya .yk');await w(q);await visit(q,'소망이');ok(/연습용/.test((await shut(q))[0])&&!(await gifts(u2)).length,'연습용 친구는 장면만');
console.log(bad?'실패 '+bad:'모두 통과');process.exit(bad?1:0)})().catch(e=>{console.log('멈춤',e.message);process.exit(1)});
