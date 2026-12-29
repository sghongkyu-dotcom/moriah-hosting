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
body=R(body,'<b>누구의 수첩인가요?</b><div class="chips f" id="iam"></div>','',1)
body=R(body,'<div class="iam"></div>','')
body=cut(body,'<div class="iam"><b>누구의 수첩인가요?</b><div class="chips f" id="irole">','<div class="tabs" id="ht2">','<h1 class="ttl" id="httl"></h1><p class="s" id="irolet"></p>')
body=R(body,'초등부 가온 부장님의 수첩이에요.','우리 부서 선생님과 만난 이야기는 부장님과 담당교역자님만 볼 수 있어요.')
body=R(body,'<p class="s">선생님이 나누기로 한 기도 제목만 보여요.</p>','<p class="s" id="hprs"></p>')
body=R(body,'나와 담당 교역자만 볼 수 있어요. 부장님께는','나와 담당교역자님만 볼 수 있어요. 부장님, 간사님께는')
body=R(body,'시연용이니 가상 이름으로','연습이니 가상 이름으로')
body=R(body,'<section id="board"><div class="w"><div class="guide">','<section id="board"><div class="w"><div class="guide">')
body=R(body,'<div class="card"><div class="head"><div><h2 id="bh">','<div id="admin"></div><div class="card"><div class="head"><div><h2 id="bh">')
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
.ap{display:flex;gap:12px;align-items:center;padding:10px 0;border-top:1.5px solid var(--line);cursor:pointer}.ap input{width:24px;height:24px;min-height:24px;flex:none;accent-color:var(--c)}.ap img{width:48px;height:48px;border-radius:50%;background:var(--face)}.ap div{flex:1}.ap b{display:block;line-height:1.35}.gp{margin-top:18px}.gp h3{margin-bottom:6px}details{margin-top:18px}summary{cursor:pointer;font-weight:600;min-height:44px;padding:8px 0}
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
@media(max-width:640px){header.top .art{opacity:.5}.room .art{height:78%;top:-6%;opacity:.3}#who{display:none}.tbar b{font-size:18px}.door .art{height:300px;opacity:.75}.covers{grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}.covers button{padding:4px 2px 8px;font-size:13px}.box .covers{margin-inline:-10px}.fig{gap:18px 0}.fig div:nth-child(odd){padding-left:0;border:0}.tabs{padding-inline:0}.tabs button{padding:9px 11px}.sub button:nth-child(4){border-left:0}.sub button:nth-child(n+4){border-top:1px solid var(--line)}.sos{padding:14px 16px}.sos button{width:100%}.ground{padding-top:44px}.hero{padding-top:18px}.hero p.s{font-size:15px}}
'''
html='''<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8"><base href="/notebook/"><title>모리아 교사 수첩</title>
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<link rel="icon" href="img/f20.webp">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gowun+Batang:wght@700&family=IBM+Plex+Sans+KR:wght@400;500;600;700&display=swap">
<style>'''+css+'''</style></head><body data-v="gate">
<div id="off" role="status" hidden>인터넷 연결이 끊겼어요. 다시 연결되면 자동으로 저장돼요.</div>
<header class="top"><svg class="art" viewBox="0 0 300 400" preserveAspectRatio="xMaxYMax meet" aria-hidden="true"></svg><div class="w tbar"><img src="img/f20.webp" alt=""><b>모리아 교사 수첩</b><p class="s" id="who"></p><button id="dzb" aria-label="수첩 디자인 바꾸기"></button><button id="out">로그아웃</button></div></header>
<section id="gate"><div class="door"><svg class="art" viewBox="0 0 300 400" preserveAspectRatio="xMaxYMax meet" aria-hidden="true"></svg><svg class="h" viewBox="0 0 1200 230" preserveAspectRatio="none" aria-hidden="true"><path d="M0 90Q260 20 560 70T1200 30V230H0z" fill="var(--hill)"/><path d="M0 150Q340 90 700 140T1200 120V230H0z" fill="var(--hill2)"/></svg><img class="hey" src="img/b20.webp" alt=""><div class="w"><div class="box" id="box"><p class="lead">수첩을 여는 중이에요.</p></div></div><div class="cast" aria-hidden="true"><img src="img/b17.webp" alt=""><img src="img/b10.webp" alt=""><img src="img/b9.webp" alt=""><img src="img/b11.webp" alt=""><img src="img/b14.webp" alt=""></div></div></section>
'''+body+'''<footer><div class="w"><p>강의 연습용 수첩이에요. 처음 보이는 아이들은 모두 가상이고, 날짜는 12월 27일 주일로 맞춰 두었어요. 실제 아이들의 이름이나 사정은 적지 마세요.</p></div></footer>
<dialog id="dlg" aria-label="자세히 보기"></dialog><div id="msg" role="status"><span></span><button hidden>되돌리기</button></div>
<script type="module" src="cloud.js"></script></body></html>
'''
open(O+'index.html','w',encoding='utf8').write(html)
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
 else g('board',G.length===7?'일곱 부서의 보고가 모두 모였어요':`일곱 부서 중 ${G.length}개 부서가 보고했어요`,'아래 숫자를 보고 관심이 필요한 부서를 도와주세요.',[['관심이 필요한 곳 보기','look']]);
 """)
js=cut(js,"$('bh').textContent=","\n","$('bh').textContent=G.length?`${enr}명 중 ${att}명이 함께했어요`:'아직 모인 보고가 없어요';")
js=R(js,"(i<5?R:G).reduce","G.reduce");js=R(js,"mx=Math.max(...W)","mx=Math.max(1,...W)")
js=R(js,"${i===5&&!S.rep?'part':''}","");js=R(js,"S.rep?'':'빗금은 초등부를 아직 더하지 않은 수예요.'","G.length&&G.length<7?'보고한 부서만 더한 수예요.':''")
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
# 담당교역자(ME.all): 비공개 기록과 교사 심방까지 보기만
js=R(js,"담임 선생님만 볼 수 있어요.","담임 선생님과 담당교역자님만 볼 수 있어요.")
js=R(js,"""'<p class="s">나만 볼 수 있어요.</p>'""","""`<p class="s">${ME.all?'담임 선생님과':'나와'} 담당교역자님만 볼 수 있어요.</p>`""")
js=R(js,"함께 기도해요.':'나만 볼 수 있어요.'}","함께 기도해요.':'나와 담당교역자님만 볼 수 있어요.'}")
js=R(js,"'나만 보기':'함께 기도하기'","'부장님께 가리기':'함께 기도하기'")
js=R(js,"'부장님, 간사님과 함께 기도해요':'이제 나만 볼 수 있어요'","'부장님, 간사님, 담당교역자님과 함께 기도해요':'이제 나와 담당교역자님만 볼 수 있어요'")
js=R(js,":p.ok?'<span class=\"tag\">응답받았어요</span>':''}",":(p.s?'':'<p class=\"s\">담임 선생님과 담당교역자님만 볼 수 있어요.</p>')+(p.ok?'<span class=\"tag\">응답받았어요</span>':'')}")
js=R(js,"S.pr.filter(p=>p.s&&pcl(p)>=0)","S.pr.filter(p=>(p.s||ME.all)&&pcl(p)>=0)")
js=R(js,"none('함께 나눈 기도 제목이 없어요.');","none('함께 나눈 기도 제목이 없어요.');$('hprs').textContent=ME.all?'선생님이 적은 기도 제목이 모두 보여요.':'선생님이 나누기로 한 기도 제목만 보여요.';")
js=R(js,"else if(sec)g('head',","else if(ME.all)g('head','담당교역자님은 우리 부서의 모든 기록을 볼 수 있어요','조심스러운 심방과 기도는 다른 분께 전하지 말고 돌봄에만 써 주세요.',[[esc(T[0].c)+' 살펴보기','cls:0']]);\n else if(sec)g('head',")
js=R(js,"textContent=sec?'우리 부서","textContent=ME.all?'우리 부서의 출결, 심방, 기도, 교사 심방을 모두 볼 수 있어요. 고치거나 보고할 수는 없어요.':sec?'우리 부서")
js=R(js,"$('ht2').hidden=sec;","$('ht2').hidden=sec&&!ME.all;$('hf').parentNode.hidden=sec;")
js=R(js,"(sec?'dept':U.h)","(sec&&!ME.all?'dept':U.h)")
js=R(js,"T[v.k].f,'tv')","T[v.k].f,sec?'':'tv')")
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
open(O+'notebook.js','w',encoding='utf8').write("/* 모리아 교사 수첩 화면. 로그인과 저장은 cloud.js 가 맡아요 */\n"+js)
