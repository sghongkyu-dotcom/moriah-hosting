import re,os
H=os.path.dirname(os.path.abspath(__file__))
s=open(os.path.join(H,'draft.html'),encoding='utf8').read()
O=os.path.join(H,'..','..','public','notebook','')
css=s[s.index('<style>')+7:s.index('</style>')]
body=s[s.index('<section id="teacher">'):s.index('<footer>')]
js=s[s.index('<script>{')+9:s.rindex('}</script>')]
def R(t,a,b,n=1):
    assert t.count(a)==n,(a[:90],t.count(a));return t.replace(a,b)
def cut(t,a,b,new):
    i=t.index(a);j=t.index(b,i);return t[:i]+new+t[j:]
# ---- html
# 수첩을 여는 동안 나오는 장면(opening-source)은 가장 먼저 보여야 해서 화면 안에 바로 넣어요. 그림이 바뀌면 주소 뒤 번호도 바뀌어요
import hashlib
OP=os.path.join(H,'opening-source','');OPC=open(OP+'opening.css',encoding='utf8').read();OPJ=open(OP+'opening.js',encoding='utf8').read()
OPV=hashlib.md5(b''.join(open(O+'img/op/'+n+'.webp','rb').read() for n in ('book','cocoa','doze','scarf','kids'))).hexdigest()[:8]
OPJ=R(OPJ,"V=''","V='?v="+OPV+"'")
KID0=r'''/* 우리 반 명단. CTX.roster 가 있으면(교육위원회가 만든 반) 반 명단에 적고, 없으면 내 수첩에만 적어요 */
const BD=s=>{const m=(s.match(/\d+/g)||[]).slice(-2).map(Number);return!s.trim()?'':m.length>1&&m[0]>0&&m[0]<13&&m[1]>0&&m[1]<32?m[0]+'월 '+m[1]+'일':null},twin=(n,i)=>S.kids.some(k=>k.c===U.me&&k.id!==i&&k.n.replace(/\s/g,'')===n.replace(/\s/g,''));
const RO=async f=>{try{await CTX.roster(f);return 1}catch(e){console.warn(e.code||e);const p=/PERMISSION/i.test(e.code||e.message);say(p?'새 권한 규칙을 게시한 뒤에 할 수 있어요':'저장하지 못했어요. 인터넷 연결을 확인해 주세요');return p?-1:0}};
const KA={kedit(i){const k=kid(i);$('dlg').innerHTML=`<h2>이름과 생일 고치기</h2><form id="kf"><label class="fld"><b>이름</b><input name="n" maxlength="10" value="${esc(k.n)}"></label><label class="fld"><b>생일</b><input name="b" maxlength="14" placeholder="예: 3월 9일" value="${esc(k.b||'')}"></label><div class="act" style="margin-top:20px"><button class="go">저장하기</button><button type="button" data-close>닫기</button></div></form>`;if(!$('dlg').open)$('dlg').showModal();
 $('kf').onsubmit=async e=>{e.preventDefault();const f=e.target.elements,n=f.n.value.trim(),b=BD(f.b.value);if(!n)return say('이름을 적어 주세요');if(b==null)return say('생일을 ‘3월 9일’처럼 적어 주세요');if(twin(n,i))return say('같은 이름이 이미 있어요. 뒤에 숫자를 붙여 주세요');if(CTX.roster&&k.r&&await RO(l=>l.map(x=>x.id===k.r?{...x,n,b}:x))<1)return;const c=kid(i);c.n=n;c.b=b;save();$('dlg').close();say(n+' 정보를 고쳤어요')}},
 async kout(i){const k=kid(i);if(CTX.roster&&k.r){if(await RO(l=>l.filter(x=>x.id!==k.r))<1)return}else{k.c=-1;save()}say(k.n+' 이름을 명단에서 뺐어요. 기록은 남아 있어요',()=>KA.kin(i))},
 async kin(i){const k=kid(i);if(twin(k.n,i))return say('같은 이름이 이미 있어요');if(CTX.roster&&k.r){if(await RO(l=>l.some(x=>x.id===k.r)?l:[...l,{id:k.r,n:k.n,b:k.b||''}])<1)return}else{k.c=U.me;S.subs[U.me]=false;save()}say(k.n+' 이름을 다시 넣었어요')}};
'''
KID=r'''$('addf').onsubmit=async e=>{e.preventDefault();const n=$('newkid').value.trim(),b=BD($('newbd').value);if(!n)return say('이름을 적어 주세요');if(b==null)return say('생일을 ‘3월 9일’처럼 적어 주세요');if(twin(n))return say('같은 이름이 이미 있어요. 뒤에 숫자를 붙여 주세요');
 let id='r'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),ok=0;if(CTX.roster){ok=await RO(l=>[...l,{id,n,b}]);if(!ok)return}
 const k=ok>0&&S.kids.find(k=>k.r===id);if(k)id=k.id;else if(ok<1){id='k'+Date.now();S.kids.push({id,c:U.me,n,h:'-----',w:'',b,f:S.kids.length%6,nw:1});S.subs[U.me]=false}
 S.nf[id]=S.nf[id]||nf0(NOW,[0,0,0,0]);S.tl[id]=S.tl[id]||{b:0};$('newkid').value=$('newbd').value='';save();say(n+' 친구를 추가했어요. 출결도 적어 주세요')};
'''
i=body.index('<form id="addf">');j=body.index('</form>',i)+7
body=body[:i]+'<form id="addf"><h2>새 친구가 왔나요?</h2><p class="s">이름을 추가하면 우리 반 명단에 들어가고 친구들 옆에 함께 서요. 이름을 고치거나 뺄 때는 위에서 친구를 눌러 주세요.</p><div class="act" style="margin-top:9px"><input id="newkid" aria-label="새 친구 이름" placeholder="새 친구 이름" maxlength="10" style="flex:2 1 180px;width:auto"><input id="newbd" aria-label="생일" placeholder="생일 (예: 3월 9일)" maxlength="14" style="flex:1 1 150px;width:auto"><button class="go">우리 반에 추가</button></div></form><details id="outk" hidden></details>'+body[j:]
body=R(body,'<div data-tab="dept">','<div data-tab="team"><div id="tm"></div></div><div data-tab="dept">')
for k in('teacher','head','board'):body=R(body,f'<div class="say" id="g-{k}"></div></div>',f'<div class="say" id="g-{k}"></div></div><div class="soon" data-soon hidden></div>')
body=R(body,'<b>누구의 수첩인가요?</b><div class="chips f" id="iam"></div>','',1)
body=R(body,'<div class="iam"></div>','')
body=cut(body,'<div class="iam"><b>누구의 수첩인가요?</b><div class="chips f" id="irole">','<div class="tabs" id="ht2">','<h1 class="ttl" id="httl"></h1><p class="s" id="irolet"></p>')
body=R(body,'초등부 가온 부장님의 수첩이에요.','우리 부서 선생님과 만난 이야기는 부장님과 담당교역자님만 볼 수 있어요.')
body=R(body,'<p class="s">선생님이 나누기로 한 기도 제목만 보여요.</p>','<p class="s" id="hprs"></p>')
body=R(body,'나와 담당 교역자만 볼 수 있어요. 부장님께는','나와 담당교역자님만 볼 수 있어요. 부장님, 간사님께는')
body=R(body,'<section id="board"><div class="w"><div class="guide">','<section id="board"><div class="w"><div class="guide">')
body=R(body,'<div class="card"><div class="head"><div><h2 id="bh">','<h1 class="ttl" id="bttl"></h1><p class="s" id="bsub">부서별 통계, 위원회 일정, 부장님과 간사님을 돌본 기록을 한 수첩에서 봐요.</p><div class="tabs" id="bt"></div><div id="plan"></div><div id="ld"></div><div id="setup"></div><div id="admin"></div><div id="topc"></div><div class="card"><div class="head"><div><h2 id="bh">')
body=R(body,'부장님, 간사님과 함께 기도할래요','부장님, 간사님, 담당교역자님과 함께 기도할래요')
body=R(body,'나와 부장님, 간사님이 볼 수 있어요.','나와 부장님, 간사님, 담당교역자님이 볼 수 있어요.')
body=R(body,'적은 내용은 나만 볼 수 있어요. 함께 기도하고 싶을 때만 나눠 주세요.','적은 내용은 나와 담당교역자님만 볼 수 있어요. 부장님, 간사님과도 함께 기도하고 싶으면 나눠 주세요.')
body=R(body,'<div style="position:relative"><svg class="hills"','<div class="top1"><svg class="art" viewBox="0 0 300 400" preserveAspectRatio="xMaxYMax meet" aria-hidden="true"></svg><svg class="hills"')
css+='''
header.top .tbar{display:flex;align-items:center;gap:12px;padding-top:14px}.tbar img{width:48px;height:48px;border-radius:50%;background:var(--face)}.tbar b{font:400 22px/1.2 Jua,sans-serif;flex:1}.tbar .s{color:var(--ink);text-align:right;line-height:1.35}.tbar button{background:var(--card);font-size:15px;min-height:44px;padding:6px 14px}
body[data-v=gate] header.top{display:none}body[data-v=gate] #gate{display:block}body[data-v=gate] footer{display:none}.ttl{font-size:34px;margin-top:20px}
#off{background:var(--warm);color:var(--warmT);text-align:center;font-weight:600;padding:10px 16px}
.door{min-height:100vh;background:linear-gradient(var(--sky),var(--sky2) 60%);position:relative;padding-bottom:210px;overflow:hidden}.door>svg{position:absolute;left:0;right:0;bottom:0;width:100%;height:230px}.door .box{position:relative;background:var(--card);border-radius:28px;max-width:560px;margin:0 auto;padding:clamp(22px,5vw,38px);box-shadow:0 10px 30px #1e2f4522;z-index:1}.door .hey{width:150px;margin:0 auto -16px;position:relative;z-index:2;padding-top:26px}.door h1{font-size:clamp(30px,6vw,40px);text-align:center}.door .lead{text-align:center;margin-top:10px}
.door .cast{position:absolute;left:0;right:0;bottom:14px;margin:0}.door .cast img{width:clamp(66px,11vw,120px)}
.log{display:flex;align-items:center;justify-content:center;gap:12px;width:100%;min-height:56px;font-size:18px;margin-top:12px;border:1.5px solid #c9d3de;background:#fff;color:#1f1f1f}.log svg{width:22px;height:22px;margin:0}.log.k{background:#fee500;border-color:#fee500;color:#191600}.note{background:var(--soft);border-radius:16px;padding:13px 16px;margin-top:18px;font-size:15px}.err{background:var(--warm);color:var(--warmT);border-radius:16px;padding:13px 16px;margin-top:16px;font-weight:600}
.door form .go{width:100%;min-height:56px;font-size:18px;margin-top:26px}
.ap{display:flex;gap:12px;align-items:center;padding:10px 0;border-top:1.5px solid var(--line);cursor:pointer}.ap input{width:24px;height:24px;min-height:24px;flex:none;accent-color:var(--c)}.ap img{width:48px;height:48px;border-radius:50%;background:var(--face)}.ap div{flex:1}.ml{display:block;overflow-wrap:anywhere}.dup{background:var(--warm);border-radius:14px;padding:14px 16px;margin:2px 0 14px}.dup ul{margin:8px 0;padding-left:20px}.dup button{margin-top:10px}.ap b{display:block;line-height:1.35}.gp{margin-top:18px}.gp h3{margin-bottom:6px}details{margin-top:18px}summary{cursor:pointer;font-weight:600;min-height:44px;padding:8px 0}
#dz{border:0;border-radius:24px;padding:24px;background:var(--card);color:var(--ink);width:min(560px,calc(100vw - 24px))}#dz::backdrop{background:#0b1726a0}#dz .go{width:100%;margin-top:18px}.covers{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-top:12px}.covers button{padding:10px 4px 8px;border:2px solid transparent;font-size:15px;line-height:1.3}.covers [aria-pressed=true]{background:var(--ctint);border-color:var(--c);color:var(--ct)}.covers .cover{display:block;width:min(100%,84px);height:auto;margin:0 auto 6px}.tbar #dzb{display:flex;align-items:center;gap:8px;padding:4px 14px 4px 8px}.tbar #dzb .cover{width:26px;height:34px;margin:0}.mychar{display:flex;align-items:center;gap:12px;margin-top:22px}.mychar img{width:64px;height:64px;border-radius:50%;background:var(--face);flex:none}
@media(max-width:640px){.covers{grid-template-columns:repeat(auto-fill,minmax(76px,1fr))}.tbar #dzb span{display:none}.tbar #dzb{padding:4px 10px}.tbar b{font-size:17px;white-space:nowrap}.tbar img{width:40px;height:40px}.tbar{gap:8px}.door{padding-bottom:150px}.door>svg{height:160px}.ap{flex-wrap:wrap}.ap .tag{order:3}}
'''
css=cut(css,'section{display:none}','.guide{','section{display:none}body[data-v=teacher] #teacher,body[data-v=head] #head,body[data-v=board] #board{display:block}\n')
css=css.replace('Jua,"IBM Plex Sans KR",sans-serif;font-weight:400','"Gowun Batang","Nanum Myeongjo",serif;font-weight:700')
css=re.sub(r'font:400 ([^;{}]*?)Jua,sans-serif',r'font:700 \1"Gowun Batang","Nanum Myeongjo",serif',css)
assert 'Jua' not in css
css+='''/* ---------- 수첩다운 모습: 천 표지, 종이 속지, 색인 탭 ---------- */
body{background:var(--sky2);--dot:radial-gradient(circle,color-mix(in oklab,var(--ink) 13%,transparent) .9px,transparent 1.100px)}
h1,h2,h3,.j,legend{letter-spacing:-.02em}h2{font-size:25px;line-height:1.35}
header.top,.room,.door{--weave:repeating-linear-gradient(0deg,#ffffff0d 0 1px,transparent 1px 3px),repeating-linear-gradient(90deg,#0000000d 0 1px,transparent 1px 3px);background:var(--weave),var(--cov);color:var(--on);position:relative;isolation:isolate}
.art{position:absolute;z-index:-1;pointer-events:none;right:max(0px,calc(50% - 600px));top:0;height:100%;overflow:visible}
header.top{overflow:hidden}header.top .art{height:112%}body[data-v=teacher] header.top .art,.room.min .art{display:none}
body[data-v=head] header.top,body[data-v=board] header.top{padding-bottom:112px}
header.top .tbar{padding-top:16px}.tbar b{font:700 20px/1.2 "Gowun Batang","Nanum Myeongjo",serif}.tbar img{background:none;width:42px;height:42px;border-radius:0}.tbar .s{color:inherit}
.tbar button{background:color-mix(in oklab,var(--cov) 78%,var(--ov));color:inherit;border:1px solid color-mix(in oklab,var(--on) 35%,transparent);border-radius:10px;font-weight:500}.tbar #dzb .cover{width:26px;height:34px;object-fit:contain;transform:scale(1.25)}
.tbar :focus-visible,.room :focus-visible{outline-color:currentColor}
.room{display:flow-root;overflow:clip}.room>.w{z-index:2}.room>.top1{isolation:isolate;z-index:1}.top1 .art{clip-path:inset(-400px 0 0)}.room>.w,.room>div{position:relative}.hills,.door>svg.h{display:none}
.hero{justify-content:start;padding-top:26px;gap:clamp(14px,3vw,36px)}.hero img{width:clamp(128px,19vw,214px);margin-bottom:-34px;filter:drop-shadow(0 6px 8px #0003)}.hero>div{padding-bottom:clamp(26px,4vw,48px)}
.hero h1{font-size:clamp(46px,8.200vw,88px);line-height:1.100}.hero .j{font-size:clamp(21px,3vw,31px)}.hero p.s{color:inherit;font-size:16px;max-width:25em}
.ground{background:var(--dot) 0 0/22px 22px,var(--sky2);color:var(--ink);padding:54px 0 10px;box-shadow:0 -10px 24px #0000001f;border-radius:22px 22px 0 0}
.line span{background:none;font-size:18px;padding-top:9px;font-weight:600}.line small{font-weight:400}.line small:before{content:"";display:inline-block;width:7px;height:7px;border-radius:50%;margin-right:5px;vertical-align:1.500px;border:1.500px solid var(--mute)}.line .in small:before{background:var(--c);border-color:var(--c)}.line .in small{font-weight:600}.line button:hover{transform:translateY(-3px)}
#teacher>.w,#head>.w,#board>.w{position:relative}
.sos{background:var(--card);color:var(--ink);border-radius:16px;padding:16px 20px;box-shadow:0 10px 28px #0000002e;border-left:8px solid light-dark(#c3372f,#e0675c)}.sos h2{color:light-dark(#b32b24,#ff9d92);font-size:19px}.sos h2 svg{width:24px;height:24px}.sos .it+.it{border-color:var(--line)}.sos .who img{border:0;width:60px;height:60px}.sos .who b{font-size:20px}.sos button{background:light-dark(#b9322a,#c4473d);color:#fff}
.card{border:1px solid var(--line);border-radius:16px;box-shadow:none;padding:clamp(20px,3vw,32px)}.say{border:1px solid var(--line);border-radius:16px;box-shadow:0 8px 22px #0000000f}.say:before{bottom:27px;filter:drop-shadow(-1px 0 0 var(--line))}.say b{font-size:19px}
button{border-radius:11px}input,textarea{border-width:1px;border-radius:11px}.chips button{border-width:1px}.chips.f button,.chips.p button{border-radius:99px}
.kid,.wk article{border-width:1px;border-radius:14px}.kid.on,.wk article.on{box-shadow:0 0 0 1px var(--c)}.need,.warn,.ck,.note,.err,.verse{border-radius:12px}
.rec,.row,.ap,.mat,.tal{border-top-width:1px}.bar,.prog{height:8px}
.tabs{gap:4px;border-bottom:1px solid var(--line);padding-inline:6px;margin-top:28px}.tabs button{border:1px solid transparent;border-bottom:0;border-radius:12px 12px 0 0;margin-bottom:-1px;padding:10px 20px;color:var(--mute);font-weight:500}.tabs [aria-pressed=true]{background:var(--card);border-color:var(--line);color:var(--ct);font-weight:700;box-shadow:inset 0 3px var(--c)}
.sub{gap:0;border:1px solid var(--line);border-radius:14px;background:var(--card);overflow:hidden}.sub button{border:0;border-radius:0;background:none;outline-offset:-4px}.sub button+button{border-left:1px solid var(--line)}
.fig{gap:0;border-top:1px solid var(--line);padding-top:20px}.fig div{background:none;border-radius:0;padding:2px 20px}.fig div:first-child{padding-left:0}.fig div+div{border-left:1px solid var(--line)}.fig b{font-size:44px;letter-spacing:-.03em}
.tag{border-radius:7px;padding:2px 10px;font-size:14px}.ttl{font-size:36px;margin-top:26px}
dialog,#dz{border-radius:20px}
.door{background:var(--weave),linear-gradient(var(--cov) 0 400px,transparent 0),var(--sky2);padding-bottom:180px}.door .art{height:400px;clip-path:inset(0)}.door .box{color:var(--ink);border-radius:20px;border:1px solid var(--line);box-shadow:0 18px 44px #00000026}.door:after{content:"";position:absolute;z-index:-1;inset:400px 0 0;background:var(--dot) 0 0/22px 22px,var(--sky2)}
#dz{width:min(820px,calc(100vw - 24px));padding:clamp(18px,3vw,32px);background:var(--sky2)}.covers{gap:8px 14px;margin-top:16px}.covers button{background:none;border:0;border-radius:14px;padding:8px 6px 12px;font-weight:500}.covers .cover{width:100%;max-width:170px;margin-bottom:4px;transition:transform .2s}.covers button:hover{filter:none}.covers button:hover .cover{transform:translateY(-4px)}.covers [aria-pressed=true]{background:var(--ctint);box-shadow:inset 0 0 0 2px var(--c);font-weight:700}
body.set footer,body.cal footer{display:none}body.cal section{display:none!important}body.cal #cal{display:block!important;padding-bottom:40px}body.cal header.top{padding-bottom:16px!important}#setup .cl:first-of-type,.pv .row:first-of-type{margin-top:12px}
.ev{--h:0;--eb:light-dark(oklch(.9 .062 var(--h)),oklch(.42 .075 var(--h)));--et:light-dark(oklch(.36 .09 var(--h)),oklch(.95 .03 var(--h)));background:var(--eb);color:var(--et)}.ev.all{--eb:light-dark(#3a4256,#dfe4f0);--et:light-dark(#fff,#1d2433)}
i.ev{display:inline-block;width:12px;height:12px;border-radius:4px;flex:none;background:light-dark(oklch(.68 .13 var(--h)),oklch(.72 .12 var(--h)))}i.ev.all{background:var(--eb)}
.banner{position:relative;overflow:hidden;border-radius:20px;margin-top:20px;min-height:216px;padding:26px clamp(20px,4vw,40px);display:flex;flex-direction:column;justify-content:space-between;color:#22304a;isolation:isolate}.banner.dk{color:#fff}.sc{position:absolute;right:0;top:0;height:100%;aspect-ratio:3;container-type:size;z-index:-1;pointer-events:none}.sc>*{position:absolute;overflow:visible;animation:var(--s) ease-in-out var(--d) infinite alternate;animation-delay:calc(var(--d) - var(--t,0s))}.sc .fix{inset:0;width:100%;height:100%;animation:none}.sc .sway{animation-name:sc-sway}.sc .drift{animation-name:sc-drift}.sc .glow,.sc .twk{animation-name:sc-glow}.sc .twk{animation-name:sc-twk}.sc .rock{animation-name:sc-rock}.sc .float{animation-name:sc-float}.sc .spin{animation-name:sc-spin;animation-timing-function:linear;animation-direction:normal}.sc .smoke{animation-name:sc-smoke;animation-timing-function:linear;animation-direction:normal}.sc .glide{animation-name:sc-glide;animation-timing-function:linear;animation-direction:normal}.sc .wave{left:-1000px;width:3000px;height:44%;animation:sc-wave var(--s) linear infinite;animation-delay:calc(var(--d) - var(--t,0s))}.sc .fall{top:-8cqh;animation-name:sc-fall;animation-timing-function:linear;animation-direction:normal}.sc .fall svg{display:block;width:100%;overflow:visible;animation:sc-turn var(--w) ease-in-out infinite alternate}.sc .rain{width:1.6px;height:9cqh;background:#fff;opacity:.75;border-radius:2px}.sc .flap{display:block;width:100%;overflow:visible;animation:sc-flap .5s ease-in-out infinite alternate}@keyframes sc-sway{from{transform:rotate(calc(var(--a)*-1))}to{transform:rotate(var(--a))}}@keyframes sc-drift{from{transform:translateX(calc(var(--x)*-1))}to{transform:translateX(var(--x))}}@keyframes sc-glow{from{transform:scale(.95);opacity:.82}to{transform:scale(1.05);opacity:1}}@keyframes sc-twk{from{opacity:.2}to{opacity:1}}@keyframes sc-rock{from{transform:translateY(2%) rotate(-3deg)}to{transform:translateY(-3%) rotate(3deg)}}@keyframes sc-float{from{transform:translate(-3cqh,2cqh)}to{transform:translate(4cqh,-3cqh)}}@keyframes sc-spin{to{transform:rotate(1turn)}}@keyframes sc-smoke{0%{transform:scale(.5);opacity:0}15%{opacity:.6}100%{transform:translate(9cqh,-26cqh) scale(1.8);opacity:0}}@keyframes sc-glide{0%{transform:translate(-30cqh,8cqh);opacity:0}12%,85%{opacity:.9}100%{transform:translate(90cqh,-12cqh);opacity:0}}@keyframes sc-wave{to{transform:translateX(200px)}}@keyframes sc-fall{0%{transform:translate(0,0);opacity:0}10%,85%{opacity:.95}100%{transform:translate(var(--x),var(--fd,106cqh));opacity:0}}@keyframes sc-turn{from{transform:translateX(-60%) rotate(0)}to{transform:translateX(60%) rotate(var(--a))}}@keyframes sc-flap{from{transform:scaleX(1)}to{transform:scaleX(.45)}}.sc.off *,.sc.away *{animation-play-state:paused!important}@media(prefers-reduced-motion:reduce){.sc *{animation-play-state:paused!important}}.sc-p{position:absolute;right:12px;bottom:12px;width:32px;height:32px;min-height:0;padding:0;border-radius:50%;background:#ffffffa6;color:#22304a;display:grid;place-items:center}.sc-p svg{width:14px;height:14px}@media(max-width:640px){.sc .far{display:none}.banner .sc{top:auto;bottom:0;height:190px}}.banner .act{margin-top:16px}.banner p{font-size:18px;font-weight:600}.banner h1{font-size:clamp(50px,8vw,76px);line-height:1}.banner .act button{background:#ffffffe0;color:#22304a;min-width:46px}.banner .act button[aria-label]{font-size:26px;line-height:1;padding:4px 14px 8px}
.pickc{display:flex;flex-wrap:wrap;gap:10px 18px;justify-content:space-between;margin-top:18px}.pickc .chips{flex:1 1 480px}.pickc .chips button,#cd .chips:not(.p) button{display:flex;align-items:center;gap:8px;border:1px solid var(--line);background:none;font-weight:500;color:var(--mute);padding:7px 14px;min-height:44px}.pickc .chips [aria-pressed=true],#cd .chips:not(.p) [aria-pressed=true]{background:var(--card);border-color:var(--ink);color:var(--ink);font-weight:600}.pickc .chips [aria-pressed=false] i{opacity:.35}.pickc .act{align-self:start}.pickc .act button{min-height:44px;font-size:15px}
.calg{display:grid;grid-template-columns:minmax(0,1.9fr) minmax(0,1fr);gap:18px;align-items:start}.month{padding:14px}.wd7{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));text-align:center;font-size:14px;color:var(--mute);padding-bottom:6px}.wd7 span:first-child,.month .red b,.month .red small,p.red{color:light-dark(#bb3a32,#ff9d92)}.month .sat b{color:light-dark(#3565a8,#a5c6ff)}
.wk7{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));grid-template-rows:34px repeat(3,23px);min-height:124px;border-top:1px solid var(--line)}.wk7 button{grid-row:1/-1;background:none;border-radius:10px;padding:4px 2px;min-height:0;display:flex;align-items:start;gap:3px;position:relative;font-size:15px;outline-offset:-3px}.wk7 button b{width:27px;height:27px;border-radius:50%;display:grid;place-items:center;flex:none;font-weight:600}.wk7 small{font-size:12px;font-weight:500;line-height:1.15;color:var(--ct);text-align:left;max-height:28px;overflow:hidden}.wk7 .out{opacity:.4}.wk7 .now b{background:var(--c);color:#fff!important}.wk7 [aria-pressed=true]{background:var(--ctint)}.wk7 em{position:absolute;right:5px;bottom:1px;font:600 12px/1.2 "IBM Plex Sans KR",sans-serif;color:var(--mute)}
.wk7 span{pointer-events:none;z-index:1;margin:1px 3px;border-radius:6px;font-size:13px;font-weight:600;line-height:21px;padding:0 7px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.wk7 span.l{margin-left:0;border-radius:0 6px 6px 0}.wk7 span.r{margin-right:0;border-radius:6px 0 0 6px}.wk7 span.l.r{border-radius:0}
.ce{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:11px;padding:13px 0;border-top:1px solid var(--line)}.head+.ce{margin-top:10px}.ce i,.nx i{margin-top:7px}.ce button{align-self:start;font-size:15px;min-height:44px;padding:6px 12px}.nx{display:flex;gap:11px;width:100%;text-align:left;background:none;border-radius:0;border-top:1px solid var(--line);padding:11px 0;align-items:start}h2+.nx{margin-top:10px;border:0}.nx b,.nx small{display:block}.nx small{font-weight:400;font-size:14px;color:var(--mute)}
.soon button{width:100%;display:flex;flex-wrap:wrap;gap:6px 20px;text-align:left;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px 18px;font-weight:500;margin:12px 0 4px}.soon span{display:inline-flex;align-items:center;gap:7px}.soon b{color:var(--ct)}
#cd{width:min(620px,calc(100vw - 24px))}.duo{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 14px}#cd select{font:inherit;color:inherit;width:100%;min-height:48px;border:1px solid var(--line);border-radius:11px;background:var(--card);padding:8px 10px}
@media(max-width:860px){.calg{grid-template-columns:minmax(0,1fr)}}@media(max-width:640px){.tbar>img{display:none}.tbar #calb{padding:4px 11px}.tbar #calb svg{margin:0}.tbar #calb span{display:none}body.cal .tbar #calb span{display:inline;margin-left:5px}body.cal .tbar #calb svg,body.cal .tbar #dzb{display:none!important}.duo{grid-template-columns:minmax(0,1fr)}.pickc .chips{gap:6px}.pickc .chips button{font-size:15px;padding:5px 11px}.banner{min-height:256px;padding:18px 20px;border-radius:16px}.banner .act{position:absolute;right:14px;top:18px;margin:0;gap:6px}.month{padding:8px 4px;margin-top:14px}.wk7{grid-template-rows:42px repeat(3,9px);min-height:82px}.wk7 button{flex-direction:column;align-items:center;gap:0;padding-top:2px}.wk7 small{font-size:10px;white-space:nowrap;max-width:100%;letter-spacing:-.05em;line-height:13px}.wk7 span{font-size:0;height:6px;margin:1px 3px;padding:0;border-radius:3px}.wk7 em{right:0;left:0;text-align:center;font-size:10px;bottom:0}.pickc .chips{flex-basis:100%}.soon button{flex-direction:column}}
/* 교육위원회 수첩의 탭: set 은 첫 탭(부서 현황)이 아닐 때 */
#plan,#ld,#admin,#setup{display:none}#ld{margin-top:18px}#ld .two{margin-top:0}#ldw button:last-child{padding-left:16px}body[data-b=plan] #plan,body[data-b=ld] #ld,body[data-b=ask] #admin,body[data-b=set] #setup{display:block}body[data-v=board].set #board>.w>:not(#bt,#plan,#ld,#admin,#setup){display:none}.dy{border-top:1px solid var(--line);padding-top:12px;margin-top:4px}.head+.dy{margin-top:14px}.dy>p{font-weight:600;color:var(--ct)}.dy .ce{border:0;padding:4px 0 10px;margin:0}
.tm{display:flex;gap:14px;align-items:start;padding:14px 0;border-top:1px solid var(--line)}.tm>img{width:52px;height:52px;border-radius:50%;background:var(--face);flex:none}.tm>div{flex:1;min-width:0}.tm>button{flex:none;min-height:44px}.tr{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.tr select,.tr input{flex:1 1 150px;width:auto;min-width:0}#tm select{font:inherit;color:inherit;width:100%;min-height:48px;border:1px solid var(--line);border-radius:11px;background:var(--card);padding:8px 10px}.tr button{flex:none}#tm select+input:not([hidden]){margin-top:0}#tmr input,#tme .fld input{margin-top:8px}.ev.com{--eb:light-dark(#8a6414,#ecc968);--et:light-dark(#fff,#2b2108)}i.ev.com{background:var(--eb)}
body.set #bt{margin-top:18px;position:relative}body[data-v=board].set header.top{padding-bottom:26px}
summary h2{display:inline}#setup details{margin:0}#setup details>.s{margin:6px 0 12px}#setup select{font:inherit;color:inherit;width:100%;min-height:48px;border:1px solid var(--line);border-radius:11px;background:var(--card);padding:8px 10px}#stx{font-size:16px;white-space:pre;overflow-x:auto;tab-size:10}
.pv{margin-top:22px;border-top:1px solid var(--line);padding-top:20px}.dn{display:flex;flex-wrap:wrap;gap:10px;align-items:end;margin-top:18px}.dn label{flex:0 1 220px}
.cl{border-top:1px solid var(--line);padding:14px 0}.cr{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr) auto;gap:12px;align-items:end}.cr>button{min-height:48px}.ed{background:var(--sky2);border:1px solid var(--line);border-radius:14px;padding:16px;margin-top:12px}.kr{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr) minmax(0,1fr) auto;gap:8px;margin-bottom:8px}.lo{background:none;color:var(--mute);font-weight:500}.warn2{border:2px solid var(--warmT)}.gh{display:flex;flex-wrap:wrap;gap:10px;align-items:end;margin-top:12px}.gh label{flex:0 1 210px}.gh .tag{margin-bottom:12px}.pg .act{margin-top:10px}.pg p.s{margin-top:8px}.pg.nd{border:2px solid var(--warmT);border-radius:14px;padding:14px;margin-top:12px}.pn{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:8px 16px;margin-top:12px}.pn div{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) auto;gap:6px}.pk{margin-top:14px}.pk summary{cursor:pointer;font-weight:700;padding:6px 0}.ps{overflow-x:auto;margin-top:8px}.ps table{border-collapse:collapse}.ps th,.ps td{padding:6px 10px 6px 0;text-align:left;white-space:nowrap;border-bottom:1px solid var(--line)}.ps select{min-width:128px}
@media(max-width:640px){.cr{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.cr>button{grid-column:1/-1}.kr{grid-template-columns:minmax(0,1fr) minmax(0,1fr);padding-bottom:12px;border-bottom:1px solid var(--line)}.ed{padding:12px}.add{flex-wrap:wrap}.gh label{flex:1 1 130px}.pn{grid-template-columns:minmax(0,1fr)}}
@media(max-width:640px){header.top .art{opacity:.5}.room .art{height:78%;top:-6%;opacity:.3}#who{display:none}.tbar b{font-size:18px}.covers{grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}.covers button{padding:4px 2px 8px;font-size:13px}.box .covers{margin-inline:-10px}.fig{gap:18px 0}.fig div:nth-child(odd){padding-left:0;border:0}.tabs{padding-inline:0}.tabs button{padding:9px 11px}.sub button:nth-child(4){border-left:0}.sub button:nth-child(n+4){border-top:1px solid var(--line)}.sos{padding:14px 16px}.sos button{width:100%}.ground{padding-top:44px}.hero{padding-top:18px}.hero p.s{font-size:15px}}
.door{background:none;min-height:100vh;padding:0 0 150px}.door:after{display:none}.gsc{position:fixed;inset:0;z-index:-1;overflow:hidden}.gsc .sc{top:auto;bottom:0;height:clamp(260px,48vh,500px);z-index:0}.gsc .sc.up{bottom:clamp(260px,48vh,500px)}.gsc .fall{top:-112cqh;--fd:212cqh;animation-duration:calc(var(--s)*1.8)}.sc .shoot{animation:sc-shoot var(--s) linear infinite;animation-delay:calc(var(--d) - var(--t,0s))}@keyframes sc-shoot{0%{transform:rotate(24deg) translateX(0);opacity:0}1%{opacity:.9}7%{transform:rotate(24deg) translateX(75cqh);opacity:0}100%{transform:rotate(24deg) translateX(75cqh);opacity:0}}.gsc:after{content:"";position:absolute;inset:0;pointer-events:none;background:light-dark(transparent,#0a1222a8)}.gsc.dk:after{background:light-dark(transparent,#0a122250)}.gsc .sc-p{z-index:2}.door .hey{width:118px;padding-top:22px;margin-bottom:-12px;animation:gt-hey 5s ease-in-out infinite alternate;transform-origin:50% 100%}
.door .box{border:0;border-radius:24px;box-shadow:0 24px 70px #0d1c3059}.door .box.two{max-width:960px;padding:0;display:grid;grid-template-columns:minmax(0,320px) minmax(0,1fr);align-items:stretch;gap:0;overflow:clip}.fm{padding:clamp(24px,4vw,42px)}.side{background:var(--weave),var(--cov);color:var(--on);padding:38px 24px;display:flex;flex-direction:column;align-items:center;gap:26px}.box.two h1,.box.two .lead{text-align:left}
.bk{position:sticky;top:30px;width:min(100%,262px)}.bk .cover{display:block;width:100%;height:auto;filter:drop-shadow(0 18px 22px #0000004d)}.tagp{position:absolute;left:14%;width:60%;bottom:21%;background:#fffdf6;color:#26313f;border-radius:4px;padding:9px 10px 10px;text-align:center;transform:rotate(-2deg);box-shadow:0 2px 7px #00000040;border-top:5px solid #e2b95c}.tagp small{display:block;font-size:13px;line-height:1.35;color:#5a6472;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tagp b{font:600 23px/1.25 "Gowun Batang","Nanum Myeongjo",serif;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.seal{position:absolute;right:2%;top:13%;background:#c4412f;color:#fff;font-weight:700;font-size:15px;border-radius:99px;padding:7px 14px;transform:rotate(8deg);box-shadow:0 4px 10px #0000003d}
.side .mychar{margin:0;font-size:15px;line-height:1.45}.side .mychar img{width:58px;height:58px}.fan{position:relative;width:250px;height:250px;margin:auto}.fan .cover{position:absolute;width:158px;height:auto;left:46px;top:22px;filter:drop-shadow(0 10px 16px #0000004d);transform-origin:50% 100%}.fan .cover:nth-child(1){transform:translateX(-46px) rotate(-13deg)}.fan .cover:nth-child(3){transform:translateX(46px) rotate(13deg)}.fan .cover:nth-child(2){z-index:1;top:8px}
.wks{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.wks button{display:flex;align-items:center;gap:12px;text-align:left;padding:11px 13px;background:none;border:1px solid var(--line);min-height:64px;font-weight:500}.wks svg{width:26px;height:26px;margin:0;flex:none;fill:none;stroke:var(--c);stroke-width:1.700;stroke-linecap:round;stroke-linejoin:round}.wks b{display:block;font-size:17px}.wks small{display:block;font-size:14px;line-height:1.4;color:var(--mute);word-break:keep-all}.wks [aria-pressed=true]{background:var(--ctint);border-color:var(--c);box-shadow:inset 0 0 0 1px var(--c)}.wks [aria-pressed=true] svg{stroke:var(--ct)}.dpt button{display:flex;align-items:center;gap:8px}
.stp{list-style:none;margin:24px 0 0;padding:0}.stp li{display:flex;align-items:center;gap:14px;position:relative;padding-bottom:20px;color:var(--mute)}.stp li b{font-weight:500}.stp li:not(:last-child):before{content:"";position:absolute;left:14px;top:30px;bottom:0;width:2px;background:var(--line)}.stp i{width:30px;height:30px;border-radius:50%;border:2px solid var(--line);flex:none;display:grid;place-items:center;font-style:normal;font-size:16px;font-weight:700}.stp .ok i{background:var(--c);border-color:var(--c);color:#fff}.stp .ok,.stp .on{color:var(--ink)}.stp .on b{font-weight:700}.stp .on i{border-color:var(--c)}.stp .on i:after{content:"";width:12px;height:12px;border-radius:50%;background:var(--c);animation:gt-dot 1.500s ease-in-out infinite alternate}.stp li:last-child{padding-bottom:4px}
.door .cast{bottom:16px;pointer-events:none}.door .cast img{animation:gt-hey 4s ease-in-out infinite alternate;transform-origin:50% 100%}.door .cast img:nth-child(2n){animation-duration:5.500s;animation-direction:alternate-reverse}@keyframes gt-hey{from{transform:rotate(-2.500deg)}to{transform:rotate(2.500deg)}}@keyframes gt-dot{from{transform:scale(.55);opacity:.5}to{transform:scale(1);opacity:1}}@media(prefers-reduced-motion:reduce){.door .hey,.door .cast img,.stp i:after{animation:none!important}}.door:has(.sc.off) :is(.hey,.cast img){animation-play-state:paused}.door:has(.sc.off) .stp i:after{animation-play-state:paused}.wks button:last-child:nth-child(odd){grid-column:1/-1}
@media(min-width:1240px){.door{padding-bottom:60px}.door .cast{position:fixed;inset:auto 0 18px;display:block;height:0}.door .cast img{position:absolute;bottom:0;width:112px}.door .cast img:nth-child(1){left:calc(50% - 620px)}.door .cast img:nth-child(2){left:calc(50% - 730px)}.door .cast img:nth-child(3){left:calc(50% + 500px)}.door .cast img:nth-child(4){left:calc(50% + 605px)}.door .cast img:nth-child(5){left:calc(50% + 710px)}}
@media(max-width:820px){.door{background:linear-gradient(transparent 0 300px,var(--sky2) 0)}.gsc{position:absolute;inset:0 0 auto;height:300px}.gsc .sc{height:230px}.gsc .sc.up{display:none}.gsc .fall{top:-34cqh;--fd:132cqh;animation-duration:var(--s)}.gsc .sc-p{bottom:auto;top:12px}.door .hey{padding-top:70px}.door .box.two{grid-template-columns:minmax(0,1fr)}.side{padding:24px 20px;flex-direction:row;justify-content:center;gap:20px}.bk{position:relative;top:0;width:168px;flex:none}.tagp{padding:6px 6px 7px}.tagp b{font-size:17px}.tagp small{font-size:12px}.seal{font-size:13px;padding:5px 10px;right:-6%}.side .mychar{flex-direction:column;align-items:flex-start;max-width:140px}.fan{height:190px;width:210px}.fan .cover{width:118px}}
/* 체험판: 신청 화면의 안내 칸, 수첩 위에 덮는 창, 맨 위에 붙어 있는 띠 */
.try{display:flex;align-items:center;gap:12px 16px;flex-wrap:wrap;background:var(--ctint);border-radius:16px;padding:14px 16px;margin-top:18px}.try p{flex:1 1 200px;font-size:15px;line-height:1.45;word-break:keep-all}.try b{display:block;font-size:17px;color:var(--ct)}.try button{flex:none;background:var(--card);border:1.5px solid var(--c);color:var(--ct);font-weight:600}
#dmf{position:fixed;inset:0;width:100%;height:100%;border:0;z-index:50;background:var(--sky2)}body.dmo{overflow:hidden}
html:has(#demo){scroll-padding-top:104px}#demo{position:sticky;top:0;z-index:30;background:#ffe9a8;color:#3d2f05;box-shadow:0 2px 12px #0003}#demo .w{display:flex;flex-wrap:wrap;align-items:center;gap:6px 16px;padding-top:8px;padding-bottom:8px}#demo p{font-size:15px;line-height:1.4;word-break:keep-all}#demo p b{background:#3d2f05;color:#ffe9a8;border-radius:7px;padding:2px 9px;margin-right:8px}#demo #dmh{flex-basis:100%;font-weight:600}
#demo button{min-height:44px;padding:4px 14px;font-size:15px;background:none;color:inherit;border:1px solid #3d2f0566;font-weight:600}#demo :focus-visible{outline-color:#3d2f05}#demo .rl{display:flex;margin-left:auto}#demo .rl button{border-radius:0;margin-left:-1px}#demo .rl button:first-child{border-radius:11px 0 0 11px;margin:0}#demo .rl button:last-child{border-radius:0 11px 11px 0}#demo .rl [aria-pressed=true]{background:#3d2f05;color:#fff}#demo .nxt{background:#fff;box-shadow:inset 0 0 0 2px #b45309}#demo .ex{display:flex;gap:6px}#bt:empty{display:none}
@media(max-width:640px){html:has(#demo){scroll-padding-top:150px}#demo .w{gap:6px 8px}#demo>.w>p:first-child{flex:1 1 90px}#demo p b{display:table}#demo .rl{margin:0;order:1;flex:1 1 100%}#demo .rl button{flex:1}#demo #dmh{order:2}#demo button{padding:4px 11px;font-size:14px}#demo p{font-size:14px}}
/* 최고관리자의 테스트 모드: 역할이 여섯이라 좁은 화면에서는 두 줄로 놓아요 */
#demo.six{background:#cfe6ff;color:#12304f}#demo.six p b{background:#12304f;color:#cfe6ff}#demo.six button{border-color:#12304f66}#demo.six .rl [aria-pressed=true]{background:#12304f;color:#fff}#demo.six :focus-visible{outline-color:#12304f}#demo.six .ex{margin-left:auto}#demo.six .rl{margin:0;order:1}#demo.six #dmh{order:2;flex:1 1 300px}
@media(max-width:760px){html:has(#demo.six){scroll-padding-top:200px}#demo.six .rl{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;margin:0;order:1;flex:1 1 100%}#demo.six .rl button{margin:0;border-radius:10px}#demo.six #dmh{flex-basis:100%}}
@media(max-width:480px){.wks{grid-template-columns:minmax(0,1fr)}.wks button{min-height:58px;padding:9px 13px}}
'''
html='''<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8"><base href="/notebook/"><title>모리아 교사 수첩</title>
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<link rel="icon" href="img/f20.webp">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gowun+Batang:wght@700&family=IBM+Plex+Sans+KR:wght@400;500;600;700&display=swap">
<style>'''+css+'''</style></head><body data-v="gate">
<div id="off" role="status" hidden>인터넷 연결이 끊겼어요. 다시 연결되면 자동으로 저장돼요.</div>
<header class="top"><svg class="art" viewBox="0 0 300 400" preserveAspectRatio="xMaxYMax meet" aria-hidden="true"></svg><div class="w tbar"><img src="img/f20.webp" alt=""><b>모리아 교사 수첩</b><p class="s" id="who"></p><button id="calb" data-k="open" aria-pressed="false" aria-label="캘린더 열기" hidden><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 2.500v5M16 2.500v5M8 14h.010M12 14h.010M16 14h.010M8 17.500h.010M12 17.500h.010"/></svg><span>캘린더</span></button><button id="dzb" aria-label="수첩 디자인 바꾸기"></button><button id="out">로그아웃</button></div></header>
<section id="gate"><div class="door"><div id="gsc" class="gsc"></div><img class="hey" src="img/b20.webp" alt=""><div class="w"><div class="box" id="box"><p class="lead" id="wait">수첩을 여는 중이에요.</p></div></div><div class="cast" aria-hidden="true"><img src="img/b17.webp" alt=""><img src="img/b10.webp" alt=""><img src="img/b9.webp" alt=""><img src="img/b11.webp" alt=""><img src="img/b14.webp" alt=""></div></div><style>'''+OPC+'''</style><script>'''+OPJ+'''</script></section>
'''+body+'''<section id="cal"></section>
<footer><div class="w"><p id="fnote">강의 연습용 수첩이에요. 처음 보이는 아이들은 모두 가상이고, 날짜는 12월 27일 주일로 맞춰 두었어요. 실제 아이들의 이름이나 사정은 적지 마세요.</p></div></footer>
<dialog id="dlg" aria-label="자세히 보기"></dialog><div id="msg" role="status"><span></span><button hidden>되돌리기</button></div>
<script>/* 9초가 지나도 그대로면 무엇을 하면 되는지 알려 줘요. cloud.js 가 아예 안 열릴 때도 보이도록 여기에 두었어요 */
(function(){var err='',n=0;addEventListener('error',function(e){if(e.message)err=e.message.slice(0,80)});addEventListener('unhandledrejection',function(e){err=String(e.reason&&(e.reason.code||e.reason.message)||e.reason).slice(0,80)});
var t=setInterval(function(){var w=document.getElementById('wait');if(!w||document.body.dataset.v!=='gate')return clearInterval(t);if(++n<9)return;var y=window.tnWhy?tnWhy():{online:navigator.onLine,code:'화면 파일을 못 읽음'},b=document.getElementById('box');
if(n===9)b.innerHTML='<h1>수첩이 아직 안 열려요</h1><p class="lead" id="wait"></p><div class="act" style="justify-content:center;margin-top:18px"><button class="go" id="wr">다시 열기</button></div><p class="note" id="wc"></p>',document.getElementById('wr').onclick=function(){location.reload()};
document.getElementById('wait').textContent=y.online?'다시 열기를 눌러 주세요. 그래도 안 열리면 로그아웃했다가 다시 로그인해 주세요.':'인터넷 연결을 확인하고 다시 열기를 눌러 주세요. 타운이라면 F5로 새로고침한 뒤 열어 주세요.';document.getElementById('wc').textContent='계속 안 열리면 이 화면을 찍어 보내 주세요. 확인: '+y.code+(err?', '+err:'')},1000)})()</script>
<script type="module" src="cloud.js"></script></body></html>
'''
html=R(html,'body[data-v=board].set #board>.w>:not(','body[data-v=board].set #board>.w:not(#yh,#ball)>:not(')
html=html.replace(' value="2026-12-27" min="2026-12-01" max="2026-12-31"','').replace('12월에 만난 기록','만난 기록').replace('12월 27일 주일</p>','<span id="bday"></span> 주일</p>').replace(', 날짜는 12월 27일 주일로 맞춰 두었어요.','예요.').replace('아이들은 모두 가상이고예요.','아이들은 모두 가상이에요.')
assert '12월' not in html,[html[m.start()-60:m.end()+40] for m in re.finditer('12월',html)]
# 주소 뒤 번호는 today.css 내용에서 나와요. 내용이 바뀌면 브라우저가 예전 모양을 쓰지 않고 새로 받아요
import hashlib
cssv=hashlib.md5(open(O+'today.css','rb').read()).hexdigest()[:8]
rwv=hashlib.md5(open(O+'reward.css','rb').read()).hexdigest()[:8]
html=R(html,'</style></head>',f'</style><link rel="stylesheet" href="today.css?v={cssv}"><link rel="stylesheet" href="reward.css?v={rwv}"></head>')
# 홈 화면에 설치하기(public/install.js)는 진짜 수첩에만 넣어요. 체험판과 미리보기에는 넣지 않아요
inst=R(R(html,'<link rel="icon" href="img/f20.webp">','<link rel="icon" href="img/f20.webp"><link rel="manifest" href="/manifest.webmanifest?v=464"><link rel="apple-touch-icon" href="/icons/moriah-night-180.png"><meta name="apple-mobile-web-app-title" content="모리아타운">'),'<script type="module" src="cloud.js">','<script src="/install.js?v=499" defer></script><script type="module" src="cloud.js">')
open(O+'index.html','w',encoding='utf8').write(inst)
# 체험판: 같은 화면에 로그인 대신 demo.js 를 써요 (cloud.js 와 Firebase 를 부르지 않아요)
demo=R(cut(re.sub(r'<script>/\* 9초.*?</script>\n','',html,flags=re.S),'<section id="gate">','<section id="teacher">',''),'<script type="module" src="cloud.js">','<script type="module" src="demo.js">')
demo=R(R(demo,'<body data-v="gate">\n','<body data-v="teacher">\n<div id="demo" role="region" aria-label="체험판 안내"></div>\n'),'<title>모리아 교사 수첩</title>','<title>모리아 교사 수첩 체험판</title>')
open(O+'demo.html','w',encoding='utf8').write(demo)
# 하이브리드 수첩 미리보기: 체험판과 같은 화면에 today.js, today.css 를 입혀요
hy=R(R(demo,'<script type="module" src="demo.js">','<script type="module" src="hybrid.js">'),'<div id="demo" role="region" aria-label="체험판 안내"></div>\n','')
hy=R(hy,'모리아 교사 수첩 체험판</title>','하이브리드 교사 수첩 미리보기</title>')
open(O+'hybrid.html','w',encoding='utf8').write(hy)
# ---- js

i=js.index('const LES=()=>');k=js.index('function fix(j){');mid=js[i:k]
prac="""/* 새로 승인된 선생님에게 주는 연습용 반. 아이들은 모두 가상이에요 */
const practice=()=>{const h=[['소망이','PPPAA','','3월 9일',11],['기쁨이','PPPPP','P','7월 21일',10],['다윗이','PPAPO','P','11월 2일',9],['샛별이','APAAA','A','5월 14일',14],['이삭이','PPPPA','O','1월 30일',17],['은총이','PPPPP','','9월 6일',12],['한별이','PPPOP','P','12월 29일',18]],j=more({kids:h.map(([n,h,w,b,a],i)=>({id:'k'+i,n,h,w,b,a,c:0})),
visits:[{id:'v1',k:'k3',t:'문고리 심방',d:'2026-12-13',m:'주말 학원 때문에 많이 지쳐 보였어요. 간식과 말씀 카드를 걸어 두었어요.',n:'다음 주에 전화하기',s:0},{id:'v2',k:'k4',t:'전화',d:'2026-12-21',m:'다리를 다쳐 쉬는 동안 온라인으로 예배드리기로 했어요.',n:'깁스 풀면 반에서 축하하기',s:0},{id:'v3',k:'k2',t:'방문',d:'2026-12-09',m:'중학교에 올라가는 걱정을 나누었어요.',n:'',s:1}],tv:[],subs:[false],rep:null});j.sf=Object.fromEntries(Object.entries(j.sf).filter(([k])=>k[0]==='k'));return j};
const blank=()=>({kids:[],visits:[],tv:[],subs:[],rep:null,pr:[],nf:{},sf:{},tl:{},les:[],done:{},sent:{}});
let T=[],DEPT='',REPS=[],ME={r:'t',n:''},CTX={};
"""
mid=R(mid,'[0,1,2].map(LES)','[LES()]')
js=cut(js,'const X=[[1,','const IC={',mid+prac)
js=R(js,"KEY='moriah-notebook-demo-1',","")
js=R(js,"let S=seed(),U=U0(),","let S=blank(),U=U0(),")
js=cut(js,'const start=d=>','const save=','')
js=cut(js,'const save=','const say=',"const save=()=>{CTX.save&&CTX.save(S);draw()};\n")
js=cut(js,"const FI=[","\n","")
js=R(js,"FACE[k.id]||[12,10,17,14,9,11][k.f%6]","[12,10,17,14,9,11][(k.f||0)%6]")
js=R(js,"const a=[0,1,2].map(cls),","const a=T.map((_,i)=>i).filter(i=>S.subs[i]).map(cls),")
js=R(js,"d:'초등부',enr:t","d:DEPT,enr:t")
js=R(js,"S.tv.filter(v=>v.k===i).map(v=>v.d).concat(t.last).sort().pop()","S.tv.filter(v=>v.k===i).map(v=>v.d).sort().pop()||''")
js=R(js,"나와 담당 교역자만 볼 수 있어요.","나만 볼 수 있어요.")
js=R(js,"조심스러운 이야기라 담당 교역자만 볼 수 있어요.","조심스러운 이야기라 담임 선생님만 볼 수 있어요.")
js=R(js,"p.k[0]==='c'?+p.k[1]:","p.k[0]==='c'?+p.k.slice(1):")
js=R(js,"c=k?k.c:+p.k[1];","c=k?k.c:+p.k.slice(1);")
js=js.replace("초등부 ${T[","${DEPT} ${T[")
js=R(js,"초등부 친구 ${K.length}명과","${DEPT} 친구 ${K.length}명과")
js=R(js,"T[c].n.split(' ')[0]","ME.n")
# draw 앞부분을 역할별로 가름
js=R(js,"all=S.subs.every(Boolean),wait=S.subs.indexOf(false),C=[0,1,2].map(cls)","any=S.subs.some(Boolean),miss=S.subs.filter(x=>!x).length,C=T.map((_,i)=>cls(i))")
js=R(js,"same=S.rep&&JSON.stringify(S.rep)===JSON.stringify(now)","same=S.rep&&nr(S.rep)===nr(now)")
js=cut(js," $('nav').innerHTML="," // 안내"," if(ME.r==='t'){\n")
js=js.replace("[['챙길 친구 보기','tab:week'],['부장 화면 이어서 보기','go:head']]","[['챙길 친구 보기','tab:week']]").replace("[['보낼 글 보기','tab:par'],['부장 화면 이어서 보기','go:head']]","[['보낼 글 보기','tab:par']]").replace("편안한 한 주 보내세요.',[['부장 화면 이어서 보기','go:head']]","편안한 한 주 보내세요.',[]")
js=cut(js," if(sec)g('head'"," // 교사\n"," }\n")
js=cut(js,"$('iam').innerHTML=","$('room').classList","  ")
js=cut(js," $('irole').innerHTML="," $('tt').innerHTML="," if(ME.r==='t'){\n")
js=R(js,"$('ht2').hidden=sec;$('report').parentNode.hidden=sec;$('ht2').innerHTML=[['care','선생님 돌보기'],['dept','부서 현황과 보고']].map(([v,n])=>chip('hh',v,U.h===v,n)).join('');","")
js=R(js,"document.querySelectorAll('#head [data-tab]').forEach(e=>e.hidden=e.dataset.tab!==(sec?'dept':U.h));","")
js=cut(js," // 부장\n"," $('hk').innerHTML=",""" }
 // 부장, 간사
 if(ME.r==='h'||ME.r==='s'){
 if(!T.length)g('head','아직 승인된 선생님이 없어요','교육위원회가 선생님을 승인하면 반이 하나씩 나타나요.',[]);
 else if(sec)g('head','간사님은 모든 반의 현황을 볼 수 있어요','반 이름 아래 버튼을 누르면 친구별 출결까지 보여요. 기록과 보고는 부장님이 해요.',[[esc(T[0].c)+' 살펴보기','cls:0']]);
 else if(!any)g('head','선생님들이 출결을 적고 있어요','한 반이라도 제출하면 교육위원회에 보고할 수 있어요.',[['교사 심방 적기','tv:0']]);
 else if(!same)g('head',S.rep?'보고한 뒤에 바뀐 내용이 있어요':miss?`${T.length}개 반 중 ${T.length-miss}개 반이 제출했어요`:'모든 반의 출결이 모였어요',miss?'지금 보고하면 제출한 반만 더해져요. 나중에 다시 보고해도 돼요.':'이름과 이야기는 빼고 숫자만 보내요.',[['교육위원회에 보고하기','report']]);
 else g('head','보고를 잘 마쳤어요','선생님들과 아이들을 돌봐 주셔서 고맙습니다.',[]);
 $('httl').textContent=`${DEPT} ${ME.n} ${sec?'간사님':'부장님'}`;$('irolet').textContent=sec?'우리 부서 모든 반의 현황을 볼 수 있어요. 고치거나 보고할 수는 없어요.':'우리 부서 모든 반의 현황을 보고, 교사 심방을 적고 보고할 수 있어요.';
 $('ht2').hidden=sec;$('report').parentNode.hidden=sec;$('ht2').innerHTML=[['care','선생님 돌보기'],['dept','부서 현황과 보고']].map(([v,n])=>chip('hh',v,U.h===v,n)).join('');document.querySelectorAll('#head [data-tab]').forEach(e=>e.hidden=e.dataset.tab!==(sec?'dept':U.h));if(U.hk>=T.length)U.hk=0;
""")
js=R(js,"const x=gap(L[i]);return","const x=L[i]?gap(L[i]):null;return")
js=R(js,"${t.n}</b><p class=\"s\">${t.c} · ${md(L[i])}</p>","${esc(t.n)}</b><p class=\"s\">${esc(t.c)}${L[i]?' · '+md(L[i]):''}</p>")
js=R(js,"${x>0?x+'일 전':'이번 주'}","${x==null?'아직 만나기 전':x>0?x+'일 전':'이번 주'}")
js=R(js,"</div></div>`}).join('');\n $('hvisits')","</div></div>`}).join('')||none('승인된 선생님이 없어요.');\n $('hvisits')")
js=R(js,"[...S.tv].sort(by).map(v=>rec(v,T[v.k].n","[...S.tv].filter(v=>T[v.k]).sort(by).map(v=>rec(v,T[v.k].n")
js=R(js,"<h3>${c.c}</h3>","<h3>${esc(c.c)}</h3>");js=R(js,"${c.c} 친구별로 보기","${esc(c.c)} 친구별로 보기")
js=R(js,"친구별로 보기</button></div>`}).join('');","친구별로 보기</button></div>`}).join('')||none('승인된 선생님이 아직 없어요.');")
js=R(js,"$('report').disabled=!all||same","$('report').disabled=!any||same")
js=R(js,":!all?`${T[wait].c}이 출결을 제출하면 보고할 수 있어요.`:'이름과",":!any?'한 반이라도 출결을 제출하면 보고할 수 있어요.':miss?`${miss}개 반은 아직 적고 있어요. 지금 보고하면 제출한 반만 더해져요.`:'이름과")
js=cut(js," // 교육위원회\n","$('bh').textContent=",""" hview();}
 // 교육위원회
 if(ME.r!=='c')return;
 const R=DS.map((d,i)=>REPS[i]||{d,wait:1}),G=R.filter(r=>!r.wait),t=f=>G.reduce((s,r)=>s+f(r),0),enr=t(r=>r.enr),att=t(r=>r.h[5]),P=CTX.pending||0;
 if(P)g('board',`승인을 기다리는 선생님이 ${P}명 있어요`,'이름과 부서를 확인하고 한꺼번에 승인해 주세요.',[['승인하러 가기','pend']]);
 else if(!G.length)g('board','부서 보고를 기다리고 있어요','부장님이 보고하면 숫자가 바로 나타나요.',[]);
 else g('board',G.length===R.length?'모든 부서의 보고가 모였어요':`${R.length}개 부서 중 ${G.length}개 부서가 보고했어요`,'아래 숫자를 보고 관심이 필요한 부서를 도와주세요.',[['관심이 필요한 곳 보기','look']]);
 """)
js=cut(js,"$('bh').textContent=","\n","$('bh').textContent=G.length?`${enr}명 중 ${att}명이 함께했어요`:'아직 모인 보고가 없어요';")
js=R(js,"(i<5?R:G).reduce","G.reduce");js=R(js,"mx=Math.max(...W)","mx=Math.max(1,...W)")
js=R(js,"${i===5&&!S.rep?'part':''}","");js=R(js,"S.rep?'':'빗금은 초등부를 아직 더하지 않은 수예요.'","G.length&&G.length<R.length?'보고한 부서만 더한 수예요.':''")
js=R(js,"none('오래 못 온 친구를 모두 만났어요.')","none(G.length?'오래 못 온 친구를 모두 만났어요.':'보고가 모이면 알려 드릴게요.')")
js=R(js,"(시연용 가상 자료)","(연습용 자료)")
js=cut(js,"function view(){","const ph=","const DS=['영아부','유아부','유치부','유년부','초등부','중등부','고등부'],nr=r=>JSON.stringify([r.d,r.enr,r.h,r.on,r.sv,r.tv,r.care,r.un]);\n")
js=R(js,"look(){$('look')","pend(){$('admin').scrollIntoView({block:'start'})},look(){$('look')")
js=R(js,"go(v){location.hash=v},","")
js=R(js,"<h2>${c.c}</h2><p class=\"s\">${T[i].n}","<h2>${esc(c.c)}</h2><p class=\"s\">${esc(T[i].n)}")
js=R(js,"if(D.go)location.hash=D.go;if(D.do)","if(D.do)")
js=cut(js,"if(D.me){","if(D.tg)" if False else "\n","")
js=R(js,"k.w=k.w===c?'':c;","k.w=k.w===c?'':c;k.w=k.w||'';")
js=R(js," // 교사\n   $('room')"," // 교사\n if(ME.r==='t'){\n $('room')")
js=R(js," if(ME.r==='t'){\n $('tt').innerHTML="," $('tt').innerHTML=")
js=R(js,"'부장님, 간사님과 함께 기도해요.'","'부장님, 간사님, 담당교역자님과 함께 기도해요.'")
js=R(js,"sec?'간사님':'부장님'","ME.t||(sec?'간사님':'부장님')")
# 담당교역자(ME.all): 비공개 기록까지 보고, 부장처럼 교사 심방을 적어요. 위원회 보고는 부장만 해요
js=R(js,"담임 선생님만 볼 수 있어요.","담임 선생님과 담당교역자님만 볼 수 있어요.")
js=R(js,"""'<p class="s">나만 볼 수 있어요.</p>'""","""`<p class="s">${ME.all?'담임 선생님과':'나와'} 담당교역자님만 볼 수 있어요.</p>`""")
js=R(js,"함께 기도해요.':'나만 볼 수 있어요.'}","함께 기도해요.':'나와 담당교역자님만 볼 수 있어요.'}")
js=R(js,"'나만 보기':'함께 기도하기'","'부장님께 가리기':'함께 기도하기'")
js=R(js,"'부장님, 간사님과 함께 기도해요':'이제 나만 볼 수 있어요'","'부장님, 간사님, 담당교역자님과 함께 기도해요':'이제 나와 담당교역자님만 볼 수 있어요'")
js=R(js,":p.ok?'<span class=\"tag\">응답받았어요</span>':''}",":(p.s?'':'<p class=\"s\">담임 선생님과 담당교역자님만 볼 수 있어요.</p>')+(p.ok?'<span class=\"tag\">응답받았어요</span>':'')}")
js=R(js,"S.pr.filter(p=>p.s&&pcl(p)>=0)","S.pr.filter(p=>(p.s||ME.all)&&pcl(p)>=0)")
js=R(js,"none('함께 나눈 기도 제목이 없어요.');","none('함께 나눈 기도 제목이 없어요.');$('hprs').textContent=ME.all?'선생님이 적은 기도 제목이 모두 보여요.':'선생님이 나누기로 한 기도 제목만 보여요.';")
js=R(js,"else if(sec)g('head',","else if(ME.all)g('head','담당교역자님은 우리 부서의 모든 기록을 볼 수 있어요','조심스러운 심방과 기도는 다른 분께 전하지 말고 돌봄에만 써 주세요.',[[esc(T[0].c)+' 살펴보기','cls:0']]);\n else if(sec)g('head',")
js=R(js,"textContent=sec?'우리 부서","textContent=ME.all?'우리 부서의 출결, 심방, 기도, 교사 심방을 모두 보고, 교사 심방을 적을 수 있어요. 교육위원회 보고는 부장님이 해요.':sec?'우리 부서")
js=R(js,"$('ht2').hidden=sec;","$('ht2').hidden=sec&&!ME.all;$('hf').parentNode.hidden=sec&&!ME.all;")
js=R(js,"(sec?'dept':U.h)","(sec&&!ME.all?'dept':U.h)")
# 교사 심방은 부장님과 담당교역자님이 함께 적어요. o:'p' 는 담당교역자님이 적은 것이고, 지우는 것은 적은 분만 해요
js=R(js,"v=>rec(v,T[v.k].n,T[v.k].f,'tv')","v=>rec(v,T[v.k].n+(tvOwn(v)?'':` (${v.o?'담당교역자님':'부장님'} 기록)`),T[v.k].f,tvOwn(v)?'tv':'')")
js=R(js,"const last=()=>","const tvOwn=v=>ME.all?v.o==='p':ME.r==='h'&&!v.o;\nconst last=()=>")
js=R(js,"m:$('hm').value.trim()});","m:$('hm').value.trim(),...(ME.all?{o:'p'}:{})});")
js=R(js,"fk(kid(v.k)),'',1)","fk(kid(v.k)),'',!ME.all)")
# 캐릭터 그림: 9~20은 수첩용 그림, 나머지는 게임의 캐릭터 그림
js=R(js,"im=n=>`<img src=\"img/f${n}.webp\" alt=\"\">`;","pic=(k,n)=>n>8&&n<21?`img/${k}${n}.webp`:`../assets/portraits404/${k}${n}.png`,im=n=>`<img src=\"${pic('f',n)}\" alt=\"\">`;")
js=R(js,'<img src="img/b${T[me].f}.webp" alt=""><div><h1>','<img src="${pic(\'b\',T[me].f)}" alt=""><div><h1>')
i=js.index("$('reset').onclick");js=js[:i]
js=js.replace("${T[k.c].c}","${esc(T[k.c].c)}").replace("${T[c].c}</span>","${esc(T[c].c)}</span>").replace("<h1>${T[me].c}</h1><p class=\"j\">${T[me].n}</p>","<h1>${esc(T[me].c)}</h1><p class=\"j\">${esc(T[me].n)}</p>").replace("im(t.f)+t.n)","im(t.f)+esc(t.n))").replace("${c.c} · ${x[1]}주째","${esc(c.c)} · ${x[1]}주째").replace("<b>${r.d}</b>에","<b>${esc(r.d)}</b>에").replace("<h3>${r.d}</h3>","<h3>${esc(r.d)}</h3>")
# extra(): 교사 쪽과 부장 쪽 나누기
js=R(js," // 부장, 간사\n $('hsafe')","}\nfunction hview(){\n $('hsafe')")
js=js.lstrip()+"""
/* 바깥(cloud.js)에서 자료를 넣고 저장을 받아 가요 */
function open_(o){if(o.ME)ME=o.ME;if(o.T)T=o.T;if(o.DEPT!=null)DEPT=o.DEPT;if(o.REPS)REPS=o.REPS;if(o.S)S=o.S;if(o.CTX)CTX=o.CTX;U.r=ME.r==='s'?'s':'h';document.body.dataset.v={t:'teacher',h:'head',s:'head',c:'board'}[ME.r];if(o.fresh){U=U0();U.r=ME.r==='s'?'s':'h';if(ME.r==='t')sfLoad();if(ME.all)U.h='dept'}draw()}
export {open_ as show,practice,blank,DS,$,esc,im,say,draw};
"""
# 초기 세팅: 부서 이름을 바꾸거나 감추고, 교육위원회가 넣은 진짜 명단이면 안내를 바꿔요
js=R(js,"R=DS.map((d,i)=>REPS[i]||{d,wait:1}),","R=DS.map((d,i)=>REPS[i]?{...REPS[i],d}:{d,wait:1}).filter(r=>r.d),")
js=R(js,"k.nw?'새로 온 친구예요':","k.nw?'새로 온 친구예요':k.h[4]==='-'&&!isNew(k)?'출결을 적어 주세요':")
js=R(js,"${S.nf[k.id]&&!S.nf[k.id].s[2]?'받기 전이에요':'받았어요'}","${S.nf[k.id]?S.nf[k.id].s[2]?'받았어요':'받기 전이에요':k.r?'선생님이 확인해 주세요':'받았어요'}")
js=R(js,"function draw(){\n","function draw(){\n if(CTX.real)$('fnote').textContent='아이들의 이름과 사정은 돌봄에만 쓰고 다른 분께 보여 주지 마세요. 출결 날짜는 아직 12월 27일 주일로 맞춰져 있어요.';\n")
js=R(js,"pend(){$('admin').scrollIntoView({block:'start'})}","pend(){document.querySelector('[data-g=\"tab:ask\"]').click()}")
js=R(js," if(ME.r!=='c')return;\n"," if(ME.r!=='c')return;\n $('bttl').textContent=ME.n?ME.n+' 위원님':'교육위원회';\n")
# 담임이 우리 반 학생을 더하고, 고치고, 빼요. 뺀 학생의 기록은 지우지 않고 감춰요 (c:-1)
js=R(js,"${k.nw?`<button data-close data-rm=\"${k.id}\">명단에서 빼기</button>`:''}","<button data-do=\"kedit:${k.id}\">이름과 생일 고치기</button><button data-close data-do=\"kout:${k.id}\">명단에서 빼기</button>")
i=js.index(" if(D.rm){");j=js.index("\n",i);js=js[:i]+js[j+1:]
i=js.index("$('addf').onsubmit=");j=js.index("\n",i);js=js[:i]+KID+js[j+1:]
js=R(js,"const act={","const act={...KA,")
js=R(js,"const act={",KID0+"const act={")
js=R(js," // 안전\n"," const OK=S.kids.filter(k=>k.c===-1&&(k.r||!CTX.roster||!/^k\\d$/.test(k.id)));$('outk').hidden=!OK.length;$('outk').innerHTML=`<summary>명단에서 뺀 친구 ${OK.length}명</summary>${OK.map(k=>`<div class=\"tm\">${im(fk(k))}<div><b>${esc(k.n)}</b><p class=\"s\">출결과 심방 기록은 그대로 있어요.</p></div><button data-do=\"kin:${k.id}\">다시 넣기</button></div>`).join('')}`;\n // 안전\n")
# 부장, 간사 탭에 선생님 관리
i=js.index("$('ht2').innerHTML=");j=js.index("if(U.hk>=T.length)",i)
js=js[:i]+"const HT=[...(sec&&!ME.all?[]:[['care','선생님 돌보기']]),['dept','부서 현황과 보고'],...(CTX.team?[['team','선생님 관리'+(CTX.team.waiting()?' '+CTX.team.waiting():'')]]:[])];if(!HT.some(x=>x[0]===U.h))U.h=HT[0][0];$('ht2').hidden=HT.length<2;$('ht2').innerHTML=HT.map(([v,n])=>chip('hh',v,U.h===v,n)).join('');document.querySelectorAll('#head [data-tab]').forEach(e=>e.hidden=e.dataset.tab!==U.h);"+js[j:]
js=R(js,"$('ht2').hidden=sec&&!ME.all;","")
# 하이브리드 수첩(today.js): 교사 화면을 다 그린 뒤에 자료를 넘겨요. CTX.hy 가 없으면 지금 화면 그대로예요
js=R(js,"const GR={","const GR={home:['home'],all:['all'],")
js=R(js,"if(ME.r==='t')sfLoad();","if(ME.r==='t')sfLoad();if(CTX.hy)U.t='home';")
js=R(js," // 부장, 간사\n if(ME.r==='h'"," if(ME.r==='t'&&CTX.hy)CTX.hy({S,U,K,T,DEPT,un,wl,W:week(me),IC,WD,fk,jo,save,photo:CTX.photo});\n // 부장, 간사\n if(ME.r==='h'")
# 실제 날짜: 주일마다 새 출결이 열리고, 지난 출결은 k.h 뒤에 이어 붙여요. 고정된 12월 27일은 모두 여기서 바꿔요
i=js.index(",DAYS=['11/22'");j=js.index(";",js.index("ISO=[",i));js=js[:i]+js[j:]
DATE=r"""/* 날짜. SUN: 이번 주 주일(주일에는 오늘), WK: 부서 보고(rep.d)에 적는 주일. FIRST: 날짜가 고정되어 있던 때의 기록은 이 주일 것이에요 */
const dd=(s,n)=>new Date(Date.parse(s)+n*864e5).toISOString().slice(0,10),today=()=>{const t=new Date();return new Date(Date.UTC(t.getFullYear(),t.getMonth(),t.getDate())).toISOString().slice(0,10)};
const TODAY=today(),SUN=dd(TODAY,-new Date(TODAY).getUTCDay()),FIRST='2026-12-27',WK=SUN.replace(/-/g,''),MON=SUN.slice(0,8)+'01',DAYS=[5,4,3,2,1,0].map(n=>dd(SUN,-7*n).slice(5).split('-').map(Number).join('/'));
const wkd=r=>/^\d{8}$/.test(r.d)?r.d.replace(/(....)(..)(..)/,'$1-$2-$3'):FIRST,ago=d=>Math.round((Date.parse(SUN)-Date.parse(d))/6048e5),hh=k=>(k.h||'').slice(-5).padStart(5,'-');
/* 연습용 자료의 날짜를 이번 주에 맞춰요 */
const shift=o=>JSON.parse(JSON.stringify(o).replace(/"(\d{4}-\d\d-\d\d)"/g,(_,d)=>`"${dd(d,-7*-ago(FIRST))}"`));
const nol=()=>({t:'',p:'',v:'',vp:'',q:[],hq:'',b:'',m:[]});
/* 주일이 바뀌었으면 새 주를 열어요. 바뀐 것이 있으면 true. 기기 날짜가 거꾸로면 아무것도 하지 않아요 */
function roll(S){let n=ago(S.wk||FIRST);if(n<=0){if(!n)S.wk=SUN;return false}S.wk=SUN;
 S.kids.forEach(k=>{k.h=((k.h||'').padStart(5,'-')+(k.w||'-')+'-'.repeat(n-1)).slice(-160);k.w='';delete k.nw});
 Object.values(S.tl).forEach(t=>{t.b=(t.b||0)+(t.m?2:0)+(t.r?1:0)+(t.h?1:0);t.m=t.r=t.h=0});
 S.les=S.les.map(l=>n>1?[nol(),nol()]:[l[1]||nol(),nol()]);S.subs=S.subs.map(()=>false);S.done={};S.sent={};return true}
/* 진짜 명단이 들어온 반에서는 예시 공과를 비워요 */
function real(S){if(!S.kids.some(k=>k.r))return false;const x=LES(),same=l=>x.some(e=>e.t===l.t&&e.v===l.v&&e.m.map(m=>m[0]).join()===l.m.map(m=>m[0]).join());let c=false;S.les=S.les.map(p=>p.map(l=>same(l)?(c=true,nol()):l));return c}
"""
js=R(js,"const LES=()=>",DATE+"const LES=()=>")
js=R(js,"const a=[...k.h,k.w];if(!k.w)a.pop();let n=0;while(a.length&&a[a.length-1]==='A'){a.pop();n++}return{n,from:ISO[a.length]}","const a=[...(k.h||''),k.w||'-'];let n=0,from=SUN;for(let i=a.length-1;i>=0&&'A-'.includes(a[i]);i--)if(a[i]==='A'){n++;from=dd(SUN,-7*(a.length-1-i))}return{n,from}")
js=R(js,"'PO'.includes(k.h[w])","'PO'.includes(hh(k)[w])")
js=js.replace("k.h[4]","hh(k)[4]");js=R(js,"[...k.h,k.w].map","[...hh(k),k.w].map")
js=R(js,"sv:S.visits.filter(v=>K.some(k=>k.id===v.k)).length","sv:S.visits.filter(v=>v.d>=MON&&K.some(k=>k.id===v.k)).length")
js=R(js,"return{d:DEPT,enr:","return{d:WK,enr:");js=R(js,"tv:S.tv.length,","tv:S.tv.filter(v=>v.d>=MON).length,")
js=R(js,"(Date.UTC(2026,11,27)-Date.parse(d))","(Date.parse(TODAY)-Date.parse(d))")
js=R(js,"const NOW='2026-12-27',","const NOW=SUN,")
js=R(js,"const a=y=>(Date.UTC(y,m[1]-1,m[2])-Date.UTC(2026,11,27))/864e5;return a(2026)>=0?a(2026):a(2027)","const Y=+TODAY.slice(0,4),a=y=>(Date.UTC(y,m[1]-1,m[2])-Date.parse(TODAY))/864e5;return a(Y)>=0?a(Y):a(Y+1)")
js=R(js,"'12월 심방 전'","'아직 심방 전'")
js=R(js,"'12월 심방 없음'","'심방 기록 없음'");js=R(js,"<dt>12월 심방</dt>","<dt>심방</dt>")
js=R(js,"p.ok?0:NOW","p.ok?0:TODAY");js=R(js,"U.pk,d:NOW,m","U.pk,d:TODAY,m")
js=R(js,"x>0?x+'일 전':'이번 주'","x>0?x+'일 전':'오늘'")
js=R(js,"['이번 주 12월 27일','다음 주 1월 3일']","['이번 주 '+md(SUN),'다음 주 '+md(dd(SUN,7))]")
js=R(js,"${T[me].c} · 12월 27일 주일","${T[me].c} · ${md(SUN)} 주일")
js=R(js,"o.push(`오늘 배운 말씀\\n${A.t} (${A.p})`);","if(A.t)o.push(`오늘 배운 말씀\\n${A.t}${A.p?` (${A.p})`:''}`);")
js=R(js,"(${A.vp})`","${A.vp?`(${A.vp})`:''}`")
js=R(js,"<h2>${esc(A.t)}</h2><p class=\"s\">${esc(A.p)}</p>","<h2>${esc(A.t)||'공과를 적어 주세요'}</h2><p class=\"s\">${esc(A.p)||'제목과 본문, 외울 말씀을 적어 두면 부모님께 보낼 글에도 들어가요.'}</p>")
js=R(js,"<dd class=\"verse\">${esc(A.v)}<br>","<dd class=\"verse\">${esc(A.v)||'아직 적지 않았어요.'}<br>")
js=R(js,"<ol>${A.q.map(q=>`<li>${esc(q)}</li>`).join('')}</ol>","${A.q.length?`<ol>${A.q.map(q=>`<li>${esc(q)}</li>`).join('')}</ol>`:'아직 적지 않았어요.'}")
js=R(js,"$('talv').innerHTML=`${esc(L0.v)}<br>","$('talv').innerHTML=`${esc(L0.v)||'공과 준비에 외울 말씀을 적으면 이곳에 보여요.'}<br>")
js=R(js,"a.t=a.t||'제목을 적어 주세요';","")
js=R(js,"오늘 배운 말씀으로 글을","이번 주 말씀으로 글을")
js=R(js," 출결 날짜는 아직 12월 27일 주일로 맞춰져 있어요.'","'")
js=R(js,"학생 심방은 ${c.sv}번","이번 달 학생 심방은 ${c.sv}번")
# 교육위원회: 이번 주 보고만 더하고, 지난주 보고는 그래프에만 써요
js=R(js,"R=DS.map((d,i)=>REPS[i]?{...REPS[i],d}:{d,wait:1}).filter(r=>r.d)","R=DS.map((d,i)=>REPS[i]?wkd(REPS[i])===SUN?{...REPS[i],d}:{d,wait:1,old:wkd(REPS[i]),h:REPS[i].h}:{d,wait:1}).filter(r=>r.d)")
js=R(js,"'<p class=\"s\">부장님이 보고하면 채워져요.</p>'","`<p class=\"s\">${r.old?`지난 보고는 ${md(r.old)} 주일이에요. 이번 주 보고를 기다려요.`:'부장님이 보고하면 채워져요.'}</p>`")
js=R(js,"const W=DAYS.map((_,i)=>G.reduce((s,r)=>s+r.h[i],0))","const W=DAYS.map((_,i)=>R.reduce((s,r)=>s+((r.h||[])[i+(r.old?ago(r.old):0)]||0),0))")
js=R(js,"학생 심방 ${r.sv}번, 교사 심방 ${r.tv}번 했어요.","이번 달에 학생 심방 ${r.sv}번, 교사 심방 ${r.tv}번 했어요.")
js=R(js,"'번','학생 심방']","'번','이번 달 학생 심방']");js=R(js,"'번','교사 심방']","'번','이번 달 교사 심방']")
js=R(js,"'[교육위원회 보고] 12월 27일 주일 (연습용 자료)\\n'","`[교육위원회 보고] ${md(SUN)} 주일\\n`")
js=R(js,"$('bttl').textContent=","$('bday').textContent=md(SUN);$('bttl').textContent=")
# 연습용 반
js=R(js,"filter(([k])=>k[0]==='k'));return j}","filter(([k])=>k[0]==='k'));const o=shift(j),b=dd(TODAY,2).split('-');o.wk=SUN;o.kids[6].b=+b[1]+'월 '+ +b[2]+'일';return o}")
js=R(js,"성탄 발표를","찬양 발표를")
js=R(js,"CTX.hy({S,","CTX.hy({sun:md(SUN),S,")
js=R(js,"export {open_ as show,","['vd','hd'].forEach(i=>{$(i).value=$(i).max=TODAY;$(i).min=dd(TODAY,-365)});\nexport {roll,real,shift,today,TODAY,SUN,WK,wkd,open_ as show,")
assert '2026' not in re.sub(r"'2026-\d\d-\d\d'",'',js) and not re.search('12월(?! \\d+일\')',js),[m.group(0) for m in re.finditer('.{30}(12월(?! \\d+일\')|2026(?!-)).{20}',js)][:9]
# 부장, 교육위원회의 새 화면 (today.js): 자료를 넘기고, ‘오늘’과 ‘전체’ 쪽을 더해요
js=R(js,"const HT=[...(sec&&!ME.all?[]:[['care','선생님 돌보기']])","const HT=[...(CTX.hy?[['home','오늘'],['all','전체']]:[]),...(sec&&!ME.all?[]:[['care','선생님 심방']])")
js=R(js," hview();}"," hview();if(CTX.hy)CTX.hy({sun:md(SUN),S,U,T,DEPT,ME,C,L,HT,IC,fk,jo,gap,isNew,nwk,same,any,miss,sec,due:T.map((_,i)=>of(i).filter(k=>!k.w).length),far:C.flatMap((_,i)=>careOf(i).map(x=>({...x,i}))),wait:CTX.team?CTX.team.waiting():0})}")
js=R(js,"say('이 브라우저에서는 복사할 수 없어요'))};\n}","say('이 브라우저에서는 복사할 수 없어요'))};\n if(CTX.hy)CTX.hy({ME,R,G,P,IC,tab:CTX.tab});\n}")
js=R(js,"if(CTX.hy)U.t='home';if(ME.all)U.h='dept'","if(ME.all)U.h='dept';if(CTX.hy)U.t=U.h='home'")
# 프로필과 사진. PIC: 학생 사진 주소(photo.js), k.pf: 선생님이 적은 프로필
js=R(js,"fk=k=>k.a||","PIC={},pics=o=>{Object.keys(PIC).forEach(k=>delete PIC[k]);Object.assign(PIC,o)},fk=k=>PIC[k.id]||k.a||")
js=R(js,"pic=(k,n)=>n>8","pic=(k,n)=>typeof n==='string'?n:n>8")
# 학생 프로필 카드와 고치기는 profile-card.js 에 있어요
card=open(os.path.join(H,'profile-card.js'),encoding='utf8').read()
js=cut(js,'const KA={kedit(i)',' async kout(i)',card)
i=js.index(" if(D.mem){const k=kid(D.mem),");e="$('dlg').showModal()}\n";j=js.index(e,i)+len(e);js=js[:i]+" if(D.mem)memd(D.mem);\n"+js[j:]
js=R(js,"알레르기가 있어요.</p>`:''}</div><span class=\"tag ${k.w==='A'","알레르기가 있어요.</p>`:''}${pfl(k).length?`<p class=\"s\">${pfl(k).map(x=>esc(x[1])).join(' · ')}</p>`:''}</div><span class=\"tag ${k.w==='A'")
js=R(js,"export {roll,","export {pic,pics,PIC,roll,")
# 달란트 보상 (reward.js): 출결을 제출할 때와 심방을 저장할 때 받을 선물을 정하고, 기록과 함께 저장한 뒤 장면을 보여 줘요
js=R(js,"const save=()=>{CTX.save&&CTX.save(S);draw()};","const save=r=>{CTX.save&&CTX.save(S,r);draw()},gain=(w,k)=>earn(w,{S,K:of(U.me).map(k=>({...k,fk:fk(k)})),k,week:SUN,demo:CTX.demo});")
js=R(js,"submit(){S.subs[U.me]=true;save();say('부장님께 보냈어요. 수고하셨어요!')}","submit(){const r=gain('att');S.subs[U.me]=true;save(r);r?r.show():say('부장님께 보냈어요. 수고하셨어요!')}")
js=R(js,"$('vs').checked=false;save();say(","$('vs').checked=false;const r=gain('visit',kid(U.k));save(r);say(")
js=R(js,"$('g-teacher').scrollIntoView({block:'center'})};","$('g-teacher').scrollIntoView({block:'center'});r&&r.show()};")
# 사역교사(t.m)는 부서 선생님이지만 반이 없어서 반별 출결과 반 수에서 빼요. 언제나 목록의 맨 뒤에 있어요
js=R(js,"C=T.map((_,i)=>cls(i))","TC=T.filter(t=>!t.m),C=TC.map((_,i)=>cls(i))")
js=R(js,"if(!T.length)g('head'","if(!C.length)g('head'")
js=R(js,"`${T.length}개 반 중 ${T.length-miss}개 반이 제출했어요`","`${C.length}개 반 중 ${C.length-miss}개 반이 제출했어요`")
js=R(js,"due:T.map(","due:TC.map(")
open(O+'notebook.js','w',encoding='utf8').write("/* 모리아 교사 수첩 화면. 로그인과 저장은 cloud.js 가 맡아요 */\nimport { earn } from './reward.js';\n"+js)
