/* 다이어리의 쪽과 넘기기, 교사 수첩의 내용. 원본: Moria-Diary-V2 (가상 자료 대신 실제 자료를 보여 줘요) */
const $=s=>document.querySelector(s),book=$('#book'),pages=$('#pages'),nav=$('nav'),tabs=['오늘','출결','심방','마음'],inks=['#246349','#31638a','#b14930'],choices=['왔어요','온라인','못 왔어요'],feel=['힘들어요','지쳤어요','괜찮아요','좋아요','기뻐요']
let seed=137,rand=()=> (seed=seed*16807%2147483647)/2147483647
for(let type of ['cloth','paper','hide']){
let c=document.createElement('canvas');c.width=c.height=384;let g=c.getContext('2d'),im=g.createImageData(384,384)
for(let i=0;i<384*384;i++){
let x=i%384,y=i/384|0,v=rand(),a=im.data,k=i*4
if(type=='hide'){let t=v*48+Math.sin(x/5+y/11)*4;a.set([103+t,46+t*.76,20+t*.5,190],k)}
else{let t=type=='cloth'?248-25*v-20*Math.sin(x*1.57)*Math.cos(y*.785)-12*Math.sin(y*1.57):255-11*v;a.set([t,t,t,255],k)}}
g.putImageData(im,0,0);for(let j=0;j<1300;j++){let x=rand()*384,y=rand()*384;g.strokeStyle=type=='hide'?'#380d0424':'#87582612';g.beginPath();g.moveTo(x,y);g.lineTo(x+rand()*6,y+rand()*4-2);g.stroke()}
document.body.style.setProperty('--'+type,'url('+c.toDataURL()+')')}
let g=$('#leaves').getContext('2d');g.fillStyle='#433e27';for(let [X,Y] of [[0,10],[120,20],[1390,750],[1490,120],[0,630],[350,-115]]){
for(let i=0;i<47;i++){let a=rand()*6.28,r=rand()*315;g.globalAlpha=rand()*.44+.12;g.beginPath();g.ellipse(X+Math.cos(a)*r,Y+Math.sin(a)*r,20+rand()*50,12+rand()*14,a+.7,0,7);g.fill()}}
/* 휴대폰을 세워 들면 종이를 화면 길이만큼 늘리고(PH) 글자를 키워요. 모양은 paper.css의 .tall. pen: 아래에 펜을 놓을 자리가 있는지 */
/* 가로로 든 휴대폰(높이 520 미만)은 두 쪽을 화면 폭에 가득 채우고, 넘치는 아래쪽은 위아래로 밀어서 봐요. 모양은 paper.css와 desk.css의 .wide */
const BAR=48,wideNow=()=>innerHeight<520&&innerWidth/innerHeight>=1.02
let PH=654,penRoom=true,decoOn=false   // decoOn: 스티커를 붙이는 중 (stickers.js)
let idx=-1,side=1,mobile=false,scale=1,busy=false,timer
/* ---------- 보여 줄 자료 ---------- VM 은 대시보드(../diary.js)가 권한에 맞게 골라서 보내 준 것이에요. 적은 것은 save()로 대시보드에 보내서 저장하고, 바뀐 자료를 다시 받아요 */
let state={month:'',day:'',p:0,ap:0,who:0},role=0
const ROLES=['t','h','c','m','s'],escapeText=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),E=escapeText
const iso=(s,n=0)=>new Date(Date.parse(s)+n*864e5).toISOString().slice(0,10),md=d=>+d.slice(5,7)+'월 '+ +d.slice(8,10)+'일',dow=d=>new Date(d).getUTCDay(),WEEK='일월화수목금토'
const shiftMonth=(m,n)=>{let d=new Date(m+'-01');d.setUTCMonth(d.getUTCMonth()+n);return d.toISOString().slice(0,7)}
const dayCount=m=>new Date(Date.UTC(+m.slice(0,4),+m.slice(5),0)).getUTCDate(),dayOf=(m,d)=>m+'-'+String(d).padStart(2,'0')
const sundays=m=>Array.from({length:dayCount(m)},(_,i)=>dayOf(m,i+1)).filter(d=>!dow(d))
/* 그 주일의 출결: 이번 주는 w, 지난 주일은 h 의 뒤에서부터. 아직 오지 않은 주일은 빈칸 */
const MARK={P:0,O:1,A:2},mark=(k,d)=>{const n=Math.round((Date.parse(VM.sun)-Date.parse(d))/6048e5),c=n<0?'':n?k.h[k.h.length-n]:k.w;return MARK[c]??-1}
const jo=(w,a,b)=>{const c=(w.charCodeAt(w.length-1)-44032);return w+(c>=0&&c<11172&&c%28?a:b)}
const PER=7,kidsAt=()=>VM.kids.slice(state.p*PER,state.p*PER+PER)
const pager=(v,n,per,key)=>n>per?'<span class=pager><button data-pg="'+key+':-1" aria-label="앞 친구들" '+(v?'':'disabled')+'>‹</button>'+(v*per+1)+'–'+Math.min(n,v*per+per)+' / '+n+'명<button data-pg="'+key+':1" aria-label="다음 친구들" '+((v+1)*per<n?'':'disabled')+'>›</button></span>':''
const avatar=src=>'<img class=avatar draggable=false alt="" src="'+E(src)+'">'
const none=t=>'<div class=none>'+t+'</div>'
function toast(t,undo){clearTimeout(timer);const m=$('#msg');m.textContent=t;if(undo){const b=document.createElement('button');b.textContent='되돌리기';b.onclick=()=>{tell('undo');m.textContent=''};m.append(b)}timer=setTimeout(()=>m.textContent='',undo?5800:3000)}
const head=(a,b)=>'<div class=eyebrow>'+a+'</div><h1 class=fit>'+b+'</h1>'
/* 풍경 앞에 함께 서 있는 모습 */
const scenery=bodies=>'<div class=scene>'+bodies.slice(0,9).map(b=>'<img draggable=false alt="" src="'+E(b)+'">').join('')+'</div>'
const FACES=['•︵•','–﹏–','•‒•','•ᴗ•','◠‿◠'],TINT=['#b8d3ee','#e2c9f2','#eed393','#badaac','#f8b793']
const face=i=>'<span class=face style="background:'+TINT[i]+'">'+FACES[i]+'</span>'
const moods=()=>'<div class=moods>'+feel.map((v,i)=>'<button class="'+(VM.mood?.f===i?'picked':'')+'" data-op="feel:'+i+'" aria-pressed="'+(VM.mood?.f===i)+'">'+face(i)+v+'</button>').join('')+'</div>'

/* ---------- 교사: 월간 캘린더와 출석 기록 ---------- */
function calendar(){
 const m=state.month,sun=sundays(m),n=VM.kids.length
 let cells='<span></span>'.repeat(dow(m+'-01'))
 for(let d=1;d<=dayCount(m);d++){
  const key=dayOf(m,d),now=key===VM.today?' now':'',dot=eventsOn(key).length?'<i></i>':''
  if(!sun.includes(key)||key>VM.sun){cells+='<span class="'+now+'"><b>'+d+'</b>'+dot+'</span>';continue}
  const c=VM.kids.filter(k=>mark(k,key)>=0).length,sent=key===VM.sun&&VM.sent
  cells+='<button data-week="'+key+'" class="sun'+(sent||key<VM.sun&&c?' reported':'')+now+'" aria-label="'+md(key)+' 출석부"><b>'+d+'</b><small>'+(sent?'✓ 제출':c?c+'/'+n:'출결')+'</small></button>'
 }
 const next=VM.ev.find(e=>e.b>=VM.today)
 return head(m.slice(0,4)+'　·　'+E(VM.cls)+' 캘린더','<span class=line><button data-month="-1" aria-label="지난달" '+(m<=VM.from?'disabled':'')+'>‹</button>'+ +m.slice(5)+'월<button data-month="1" aria-label="다음 달" '+(m>=VM.to?'disabled':'')+'>›</button></span>')+'<div class=cal>'+[...WEEK].map(v=>'<b>'+v+'</b>').join('')+cells+'</div><div class="line calnote"><span>'+(next?(next.a<=VM.today?'오늘':md(next.a))+'　'+E(next.t):'주일을 누르면 출석부가 열려요')+'</span><button class=soft data-now>오늘</button></div>'
}
function historyPage(){
 const sun=sundays(state.day.slice(0,7)).filter(d=>d<=VM.sun)
 return head(state.day.slice(0,4)+'　·　'+E(VM.cls),'<span class=line>'+ +state.day.slice(5,7)+'월 출석 기록'+pager(state.p,VM.kids.length,PER,'p')+'</span>')+'<div class="row hist"><b>이름</b>'+sun.map(d=>'<button data-week="'+d+'" class="'+(state.day===d?'on':'')+'">'+ +d.slice(8)+'일</button>').join('')+'</div>'+(kidsAt().map(k=>'<div class="row hist">'+avatar(k.img)+'<b>'+E(k.n)+'</b>'+sun.map(d=>{let j=mark(k,d);return '<span style="color:'+(inks[j]||'#aaa')+'">'+(['●','◉','×'][j]||'–')+'</span>'}).join('')+'</div>').join('')||none('아직 친구가 없어요. 대시보드의 우리 반 명단에서 추가해 주세요.'))+'<p class=sub>● 출석　 ◉ 온라인　 × 결석　 – 미기록</p>'
}
function attendance(){
 const d=state.day,n=VM.kids.length,c=VM.kids.filter(k=>mark(k,d)>=0).length,now=d===VM.sun
 return head(md(d)+' &nbsp; 일요일','<span class=line>주일 출석부 '+(pager(state.p,n,PER,'p')||'<small>'+c+' / '+n+'명 기록</small>')+'</span>')+'<div class=progress><div style="width:'+(n?c/n*100:0)+'%"></div></div>'+kidsAt().map(k=>{const j=mark(k,d);return '<div class=row>'+avatar(k.img)+'<b>'+E(k.n)+'</b>'+choices.map((v,i)=>now?'<button class="'+(j===i?'sel':'')+'" style="--ink:'+inks[i]+'" data-op="att:'+VM.kids.indexOf(k)+':'+i+'" aria-pressed="'+(j===i)+'" aria-label="'+E(k.n)+' '+v+'">'+v+'</button>':'<span class="stampv '+(j===i?'sel':'')+'" style="--ink:'+inks[i]+(j===i?'':';opacity:.45')+'">'+v+(j===i?'<span style="position:absolute;opacity:0"> 표시됨</span>':'')+'</span>').join('')+'</div>'}).join('')+(n?'':none('아직 친구가 없어요.'))+'<div class=line style="margin-top:18px"><small>'+(!now?'지난 주일의 기록이에요':VM.sent?'✓ 부장님께 제출했어요. 고쳐도 바로 반영돼요':c===n&&n?'모두 적었어요. 이제 제출해 주세요':n?n-c+'명이 남았어요':'')+'</small>'+(now?!n||VM.sent?'':c<n?opButton('allp','남은 친구 모두 왔어요','primary'):opButton('submit','부장님께 제출하기','primary'):'<button class=soft data-week="'+VM.sun+'">이번 주 보기</button>')+'</div>'
}

/* ---------- 교사: 첫 장 ---------- */
const palette=[['#808d48','#ad3a32','★','♥'],['#b78386','#a4586e','♥','✿'],['#6686a8','#364e78','☾','★']]
let album
function resetAlbum(){album={title:'우리 '+(VM.group||''),line1:'함께 걷는 '+VM.year+'년',line2:'소중한 우리 ♡',theme:0,tone:0}
 try{const o=VM.key&&JSON.parse(localStorage.getItem('tn-diary-album:'+VM.key));if(o)for(const k in album)if(typeof o[k]===typeof album[k])album[k]=o[k]}catch{}
 album.theme=palette[album.theme]?album.theme:0;album.tone=[0,1,2].includes(album.tone)?album.tone:0}
function albumPage(){
 const [tint,tape,star,heart]=palette[album.theme],style='style="--tint:'+tint+';--tape:'+tape+';--tone:'+['grayscale(1) sepia(.21)','none','sepia(.65)'][album.tone]+'"',K=VM.kids.slice(state.ap*7,state.ap*7+7)
 const photo=(img,n)=>'<button class="slot big" data-pic aria-label="'+E(n)+' 사진, 첫 장 꾸미기"><img draggable=false src="'+E(img)+'" alt=""><span></span></button>'
 /* 친구 얼굴을 누르면 사진을 넣거나 바꿔요 */
 const face=k=>VM.faces?'<button class="slot big" data-face="'+E(k.id)+'" aria-label="'+E(k.n)+' '+(k.pic?'사진 바꾸기':'사진 넣기')+'"><img draggable=false src="'+E(k.img)+'" alt="">'+(k.pic?'':'<i class=cam><svg viewBox="0 0 24 24" width=17 height=17><path d="M4 8h4l2-3h4l2 3h4v11H4z" fill="none" stroke="#4e5141" stroke-width="1.8" stroke-linejoin="round"/><circle cx=12 cy=13 r=3 fill="none" stroke="#4e5141" stroke-width="1.8" /></svg></i>')+'</button>':photo(k.img,k.n)
 let left='<div class="eyebrow" style="margin-bottom:4px">OUR CLASS　·　'+VM.year+'</div><h2 class=line>우리 반 친구들'+pager(state.ap,VM.kids.length,7,'ap')+'</h2>'
 ;[[45,111,-6],[258,95,5],[53,306,4],[262,290,-5],[152,470,-3]].forEach(([x,y,r],j)=>{const k=K[j+2]||(K.length<3&&K[j]);if(k)left+='<div class=snap style="left:'+x+'px;top:calc(var(--k,1)*'+y+'px);rotate:'+r+'deg">'+face(k)+E(k.n)+'</div>'})
 if(!K.length)left+=none('<br><br>아직 친구가 없어요.<br>대시보드의 우리 반 명단에서 추가해 주세요.')
 left+='<span class=decal style="left:365px;top:calc(var(--k,1)*522px);font-size:30px">🐞</span><span class=decal style="left:51px;top:calc(var(--k,1)*505px);color:#b94346">'+heart+'</span>'
 let right='<div class=check></div><button class=albTitle data-pic>'+E(album.title)+'<em>'+VM.year+'</em></button><svg style="position:absolute;left:94px;top:calc(var(--k,1)*249px)" width=157 height=65 viewBox="0 0 157 65"><path d="M3 3 Q99 74 82 25 C67 4 47 49 143 47 l-13 -9 M143 47 l-13 8" fill="none" stroke="#564939" stroke-width="1.7"/></svg><div class=film>'+photo(VM.img,VM.name)+K.slice(0,2).map(face).join('')+'</div><span class=decal style="left:238px;top:calc(var(--k,1)*337px);color:#edbc16">'+star+'</span><span class=stampname>✿ ♡ ✿<br>'+E(VM.cls)+'</span><button class=wish data-pic>'+E(album.line1)+'<br>'+E(album.line2)+'</button><span class=decal style="left:365px;bottom:57px;color:#ad3d4b">'+heart+'</span><button class=editAlbum data-pic>＋ 첫 장 꾸미기</button>'
 return '<section class="page album" '+style+'>'+left+'</section><section class="page right album" '+style+'>'+right+'</section>'
}
const editor=document.createElement('dialog')
editor.id='editor';document.body.append(editor)
editor.innerHTML='<div class=line><h2>첫 장 꾸미기</h2><button id=done class=primary>완료</button></div><small>꾸민 글과 스티커는 이 기기에만 보관해요. 친구들 얼굴 사진은 첫 장에서 그 친구를 누르면 넣을 수 있어요.</small><label>제목<input id=title maxlength=12></label><label>메모<input id=line1 maxlength=18><input id=line2 maxlength=18></label><div class=line><label>테이프와 스티커<select id=theme><option>올리브 · 별</option><option>로즈 · 꽃</option><option>블루 · 달</option></select></label><label>사진 색감<select id=tone><option>흑백 필름</option><option>원본 색상</option><option>세피아</option></select></label></div>'
function edit(){for(let k in album){let el=$('#'+k);if(el.tagName=='SELECT')el.selectedIndex=album[k];else el.value=album[k];el.oninput=()=>{album[k]=el.tagName=='SELECT'?el.selectedIndex:el.value;try{if(VM.key)localStorage.setItem('tn-diary-album:'+VM.key,JSON.stringify(album))}catch{};paint()}}editor.showModal();tell('edit',1)}
$('#done').onclick=()=>editor.close();editor.onclose=()=>tell('edit',0)
const ribbon=$('.ribbon')   // 가름끈 (ribbon.js)

/* ---------- 교사: 오늘, 심방, 마음 ---------- */
/* 내 마음: 담임교사와 사역교사가 함께 써요 */
function heartPages(){const V=VM,date=V.today.replaceAll('-','. ')
const heart=head(date,'오늘 내 마음은?')+'<div class=photo>'+scenery([V.body])+'<div class=caption>오늘도 수고한 나에게</div></div>'+moods()+'<div class=sticky>'+(!V.feel?'마음 기록을 불러오지 못했어요.':V.mood?feel[V.mood.f]+(V.mood.m?'<br>'+E(V.mood.m):''):'마음에 가까운 표정을<br>골라 보세요.')+'</div>'
const diary=head('MY JOURNAL','마음 한 줄')+'<div class="entries ml"><div>'+((V.feel||[]).map(x=>'<div class=entry style="justify-content:flex-start">'+face(x.f)+'<div><small>'+md(x.d)+' '+WEEK[dow(x.d)]+'요일'+(x.s?' · 기도를 부탁했어요':'')+'</small><span class=say>'+(E(x.m)||feel[x.f])+'</span></div></div>').join('')||none('아직 적은 마음이 없어요.'))+'</div></div><p class=sub>마음 기록은 나만 볼 수 있어요.<br>기도를 부탁하면 부장님과 담당교역자님도 볼 수 있어요.</p>'+(V.feel?opButton('heart','마음 적기','primary'):'')+' '+(role?'':'<button class=primary data-go=0>오늘로 돌아가기</button>')
return [heart,diary]}
const markup=n=>decorate(n,sheets(n))
function sheets(n){if(role)return rolePages(n);if(n===-1)return albumPage()
const V=VM,left=V.kids.filter(k=>!k.w).length,un=V.un[0],W=V.week.find(x=>!x.on),date=V.today.replaceAll('-','. ')
const todo=[['주일 출결 기록하기',V.kids.length&&!left,1],[un?un.n+' 심방하기 · '+un.w+'주째 결석':W?W.n+' 심방하기 · '+W.why:'이번 주 친구들 안부 챙기기',!un&&!W,2],['부장님께 출결 제출하기',V.sent,1]]
let home=head(date+' &nbsp; '+WEEK[dow(V.today)]+'요일',E(V.cls)+'의 한 주')+'<div class=photo>'+scenery([V.body,...V.kids.map(k=>k.body)])+'<div class=caption>'+E(jo(V.name,'과','와'))+' 친구 '+V.kids.length+'명 ♡</div></div><h2>이번 주 할 일</h2>'+todo.map(([t,on,go])=>'<button class="task '+(on?'done':'')+'" data-go='+go+' data-task>'+E(t)+'</button>').join('')+'<h2 style="margin-top:20px">오늘 내 마음은?</h2>'+moods()
let visits=head('CARE &nbsp; / &nbsp; '+V.today.slice(5,7),'심방 일지')+'<div class=sticky>'+(un?E(jo(un.n,'이','가'))+' '+un.w+'주째 못 왔어요.<br>이번 주에는 꼭 안부를 물어봐요.':W?E(W.n)+' · '+E(W.why)+'<br>짧은 안부면 충분해요.':'모두 잘 지내고 있어요.<br>챙겨 주셔서 고마워요.')+'</div><div class="entries vl"><div>'+(V.visits.map(v=>'<h2>'+v.d.slice(5).replace('-','.')+'　'+E(v.n)+' · '+E(v.t)+'</h2><p class=say>'+(E(v.m)||'적은 이야기가 없어요.')+(v.x?'<br><small>다음에 할 일　'+E(v.x)+'</small>':'')+(v.s?'<br><small>나와 담당교역자님만 볼 수 있어요.</small>':'')+'<br>'+opButton('unvisit:'+v.i,'지우기','tiny')+'</p>').join('')||none('아직 적은 심방이 없어요.'))+'</div></div>'
let form=head(date,'새로운 심방 기록')+(V.kids.length?'<select aria-label="친구 선택" id=who>'+V.kids.map((k,i)=>'<option '+(state.who==i?'selected':'')+'>'+E(k.n)+'</option>').join('')+'</select>'+'<div>'+opButton('visit','이 친구 심방 적기','primary')+' '+opButton('prays','기도 수첩 '+V.pr.filter(p=>!p.ok).length)+'</div>':none('아직 친구가 없어요.'))+'<h2 style="margin-top:26px">이번 주에 챙길 친구</h2><div class=entries style="height:330px;margin-top:4px"><div>'+(V.week.map(x=>'<div class=entry>'+avatar(x.img)+'<div><b>'+E(x.n)+'</b><small>'+(x.on?'챙겨 주셨어요':E(x.why))+'</small></div>'+(x.on&&!x.done?'':opButton('done:'+x.id,x.done?'표시 지우기':'챙겼어요'))+opButton('visit:'+V.kids.findIndex(k=>k.id===x.id),x.on?'더 적기':'적기')+'</div>').join('')||none('이번 주에 따로 챙길 친구가 없어요.'))+'</div></div>'
return [[home,calendar()],[historyPage(),attendance()],[visits,form],heartPages()][n].map((v,i)=>'<section class="page '+(i?'right':'')+'" data-num="– '+(2*n+i+1)+' –">'+v+'</section>').join('')}
let shown=''
function paint(){
const hot=pages.contains(document.activeElement)&&document.activeElement.dataset.op,at=idx+'|'+VM.k,keep=shown===at&&[...pages.querySelectorAll('.entries')].map(e=>e.scrollTop);shown=at
pages.innerHTML=markup(idx);if(keep)pages.querySelectorAll('.entries').forEach((e,i)=>e.scrollTop=keep[i]||0)
if(hot)pages.querySelector('[data-op="'+CSS.escape(hot)+'"]')?.focus({preventScroll:true})
const who=$('#who');if(who)who.onchange=()=>state.who=who.selectedIndex
nav.innerHTML='<button data-go="-1" id=frontTab class="'+(idx==-1?"active":"")+'">'+(role&&role!==3?'오늘':'첫 장')+'</button>'+tabs.map((v,i)=>'<button data-go='+i+' class="'+(idx==i?'active':'')+'" style="background:'+['#376952','#47718a','#ad633e','#985969'][i]+'">'+v+'</button>').join('')
$('#label').textContent=idx==-1?(mobile?(side?'첫 장 꾸미기':'우리 반 사진'):'첫 장　·　우리 반 사진'):mobile?['오늘','월간 캘린더',+state.day.slice(5,7)+'월 출석 기록','주일 출석부','심방 일지','심방 기록하기','내 마음','마음 한 줄'][idx*2+side]:tabs[idx]+'　·　0'+(idx+1)+' / 04'
if(role)$('#label').textContent=(idx===-1?(role===3?'첫 장':'오늘'):tabs[idx])+(mobile?'':'　·　0'+(idx+2)+' / 05');if(role&&mobile)$('#label').textContent=pages.children[side].querySelector('h1').textContent;if(decoOn){picked=null;drawTray()}$('#prev').title=atFront()?'수첩 덮기':'이전 장';$('#next').title=idx==3&&(!mobile||side==1)?'수첩 덮기':'다음 장';layout()}
function layout(force){mobile=innerWidth/innerHeight<1.02;let shut=force??book.classList.contains('closed'),single=mobile&&!shut
scale=Math.min((innerWidth-24)/(single?567:shut?640:1340),shut?(innerHeight-87)/837:(innerHeight-148)/(single?875:704))
const tall=mobile&&innerWidth<600,was=PH;let up=-402;PH=654;penRoom=true
if(tall){const s=(innerWidth-12)/562,room=(innerHeight-132)/s-36;penRoom=room-168>=740;PH=Math.round(Math.max(654,Math.min(penRoom?room-168:room,900)))
 if(single){scale=Math.min(s,(innerHeight-132)/(PH+36));up=(68-innerHeight/2)/scale+18+Math.max(0,(innerHeight-132)/scale-PH-36-(penRoom?168:0))/2}}
const wide=wideNow();let left=-615
if(wide&&!shut){scale=Math.min((innerWidth-12)/1086,.92);left=-523;up=(BAR-innerHeight/2)/scale+18}
if(document.body.classList.contains('wide')!==wide){document.body.classList.toggle('wide',wide);paperCache.clear();leaf.hright=leaf.hleft=null;foldFor(wide)}
document.body.classList.toggle('tall',tall);document.body.style.setProperty('--ph',PH+'px');document.body.style.setProperty('--k',PH/654);if(was!==PH)paperCache.clear()
book.style.transform='scale('+scale+') translate('+ (shut?-500:single?-277-side*500:left)+'px,'+(shut?-311:single||wide?up:-327)+'px)'
pages.style.clipPath=single?'inset(0 '+(side?0:500)+'px 0 '+(side?500:0)+'px)':'none'
nav.style.left=(single&&!side?506:1006)+'px';nav.style.zIndex=2
$('.leather').style.inset=single?'-18px '+(side?'-20px':'480px')+' -18px '+(side?'480px':'-20px'):'-18px -20px'
$('.pen').style.display=mobile||innerWidth/scale<1340?'none':'';setRoll();sync3();cordSync();warmSheets()}
/* 가로로 든 휴대폰에서 펼친 수첩을 위아래로 밀 수 있게 해요. 여닫거나 꾸미는 동안에는 풀어 두어요 */
function setRoll(){const on=wideNow()&&!busy&&!decoOn&&!book.classList.contains('closed'),roll=$('#roll');document.body.classList.toggle('rolling',on);roll.style.height=on?Math.max(innerHeight,Math.ceil(BAR+(PH+78)*scale))+'px':'';if(!on)stage.scrollTop=0}
function jump(n,r=0){idx=n;side=r;paint()}
function finish(from=0,to=1){if(!motion)return;if(to)sfx('page',{v:mobile?.8:1,rate:mobile?1.2:1});else if(from>.02)sfx('lay');let time=performance.now(),dur=matchMedia('(prefers-reduced-motion:reduce)').matches?1:(mobile?780:1060)*Math.abs(to-from)+1
function frame(now){let u=clamp((now-time)/dur);bend(from+(to-from)*u*u*(3-2*u));if(u<1)return requestAnimationFrame(frame)
let {root,n,r}=motion;root.remove();motion=null;busy=false;pages.style.transform='';pages.style.opacity='';jump(to?n:idx,to?r:side)}
requestAnimationFrame(frame)}
function go(n,r=0){if(busy||drag||n==idx&&(!mobile||side==r))return;start(n,r);finish()}
function step(d,held=false){
 if(busy||book.classList.contains('closed'))return
 const k=mobile?idx*2+side+d:idx+d
 if(k<(mobile?-2:-1)||k>(mobile?7:3)){if(!held)toggle();return}
 start(mobile?k>>1:k,mobile?(k&1):k===-1?1:0)
 if(!held)finish()
}
let drag
/* 맨 앞쪽인지. 휴대폰은 한 쪽씩 보여서, 2쪽에서는 덮지 않고 1쪽으로 돌아가요 */
const atFront=()=>idx===-1&&(!mobile||!side)
book.addEventListener('pointerdown',e=>{
 if(busy||drag||e.button||!e.isPrimary&&!cord.held||book.classList.contains('closed')||e.target.closest('nav,textarea,select,.ribbon,input'))return
 const rect=pages.getBoundingClientRect(),x=(e.clientX-rect.left)/scale-(mobile?side*500:0),y=(e.clientY-rect.top)/scale
 if(x< -20||x>(mobile?520:1020)||y< -12||y>PH+12)return
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,lean:clamp(y/PH)*2-1,d:x<(mobile?250:500)?-1:1,t:0,unit:scale,button:e.target.closest('button'),edge:x<56}
})
book.addEventListener('pointermove',e=>{
 const h=drag
 if(!h||h.id!==e.pointerId)return
 let dx=h.x-e.clientX,dy=h.y-e.clientY
 if(!h.active){
  if(Math.abs(dx)<8||Math.abs(dy)>Math.abs(dx)*1.4)return
  h.d=Math.sign(dx);h.active=true
  book.setPointerCapture(h.id)
  if((atFront()&&h.d<0)||(idx===3&&h.d>0&&(!mobile||side))){
   h.cover=prepareCover(false)
  }else{step(h.d,true);if(motion)sfx('lift')}
 }
 h.t=clamp(dx*h.d/(h.unit*(mobile?390:800)))
 if(h.cover)h.cover.draw(1-h.t,1,2)
 else if(motion)bend(h.t)
})
function releaseTurn(e,cancel=false){
 let h=drag
 if(!h||e.pointerId!==h.id)return
 drag=null
 if(!h.active){
  if(cancel||h.button||e.target.closest('.entries')&&!h.edge)return
  if(tapStick(e))return   // 붙여 둔 스티커를 눌렀으면 넘기지 않아요 (stickers.js)
  if(atFront()&&h.d<0)toggle()
  else step(h.d)
  return
 }
 const commit=!cancel&&h.t>=(h.cover ? .22 : .16)
 if(h.cover)settleCover(h.cover,h.t,commit)
 else if(motion)finish(h.t,commit?1:0)
}
book.addEventListener('pointerup',e=>releaseTurn(e))
book.addEventListener('pointercancel',e=>releaseTurn(e,true))
book.addEventListener('lostpointercapture',e=>{if(e.target===book)releaseTurn(e,true)})
window.addEventListener('blur',()=>{if(drag)releaseTurn({pointerId:drag.id},true)})


book.onclick=e=>{let b=e.target.closest('button');if(!b||busy)return;let d=b.dataset,s=state
if(d.op)return operate(d.op)
if(d.pic!=null)return edit()
if(d.face)return save('face',{k:d.face}).then(r=>{if(!r.ok)toast(r.t)})
if(d.pg){const [k,n]=d.pg.split(':');s[k]=Math.max(0,s[k]+ +n);return paint()}
if(role&&d.go!=null)return go(+d.go,0)
if(d.month!=null){s.month=shiftMonth(s.month,+d.month);return paint()}
if(d.now!=null){s.month=VM.today.slice(0,7);return paint()}
if(d.week!=null){s.day=d.week;s.month=s.day.slice(0,7);if(idx==1&&(!mobile||side==1))paint();else go(1,1);return}
if(d.go==1&&d.task!=null){s.day=VM.sun;s.month=s.day.slice(0,7)}
if(d.go==-1)return go(-1,1);if(d.go!=null)return go(+d.go,mobile&&(d.go==1||d.go==2)?1:0)
if(b.id=='cover'){const i=cpHit(e);if(i<0||busy)return toggle();return fitCover(i)}}
/* 표지를 여닫는 소리: 끈이 풀리고 표지가 넘어가 눕거나, 덮이고 끈이 다시 묶여요 */
function coverSound(opening,from,commit,reduced,delay,span,cordBack){
 if(reduced)return sfx(opening===commit?'cover':'shut')
 if(opening===commit){if(!from&&!zipOn())sfx('untie');sfx('cover',{at:Math.max(0,(delay+span*.62)/1000-.66),v:from?.8:1})}
 else sfx('shut',{at:Math.max(0,span*(from?.45:.86)/1000-.15),v:opening&&from<.2?.45:1})
 if(cordBack&&!zipOn())sfx('tie',{at:(delay+span+160)/1000})
}
/* untied: 끈이 풀린 정도. 끈을 조금만 풀다 놓으면 그만큼에서 다시 묶어요 */
function settleCover(ctrl,from=0,commit=true,untied=1){
 const {opening,draw,complete,reduced}=ctrl
 const distance=commit?1-from:from
 const delay=opening&&!from?336:0,span=Math.max(1,Math.round((from?890:1360)*Math.pow(distance,.72))),returnCord=opening?!!from&&!commit:commit
 const end=span+delay+(returnCord?460:0)
 coverSound(opening,from,commit,reduced,delay,span,returnCord)
 let start
 function frame(now){
  start??=now
  const ms=reduced?end:Math.min(end,now-start),t=clamp((ms-delay)/span)
  const k=from?1-Math.pow(1-t,2.5):soft(t)
  const p=opening?blend(from,commit?1:0,k):1-blend(from,commit?1:0,k)
  const v=opening&&!from?clamp(ms/420):returnCord?untied*(1-clamp((ms-span)/460)):1
  draw(p,v,opening?ms/1000:ms<span?2:(ms-span)/1000)
  if(ms<end)requestAnimationFrame(frame)
  else complete(returnCord)
 }
 requestAnimationFrame(frame)
}
/* 덮인 수첩을 손가락으로 밀어서 열기. 왼쪽이나 위로 밀면 끈이 먼저 풀리고 표지가 손가락을 따라 열려요. 조금만 밀고 놓으면 다시 덮여요 */
let lift=null
const stage=$('#stage')
stage.addEventListener('pointerdown',e=>{lift=busy||drag||decoOn||e.button||!e.isPrimary||!closedNow()?null:{id:e.pointerId,x:e.clientX,y:e.clientY,t:0}})
stage.addEventListener('pointermove',e=>{
 const h=lift;if(!h||h.id!==e.pointerId)return
 const dx=h.x-e.clientX,dy=h.y-e.clientY
 if(!h.cover){
  if(Math.hypot(dx,dy)<10)return
  if(busy||Math.max(dx,dy)<8){lift=null;return}
  if(zipOn()&&zip.z<1){lift=null;return toggle()}
  h.up=dy>dx;stage.setPointerCapture(h.id);h.cover=prepareCover(true)
 }
 h.t=clamp((h.up?dy/(innerHeight*.5):dx/Math.min(innerWidth*.8,520)));h.cover.draw(clamp((h.t-.12)/.88),clamp(h.t/.12))
})
function dropLift(e,cancel){const h=lift;if(!h||h.id!==e.pointerId)return;lift=null;if(!h.cover)return
 const p=clamp((h.t-.12)/.88);settleCover(h.cover,Math.max(p,.001),!cancel&&h.t>=.2,clamp(h.t/.12))}
stage.addEventListener('pointerup',e=>dropLift(e));stage.addEventListener('pointercancel',e=>dropLift(e,true));stage.addEventListener('lostpointercapture',e=>{if(e.target===stage)dropLift(e,true)})
addEventListener('blur',()=>{if(lift)dropLift({pointerId:lift.id},true)})
function toggle(){
 if(busy||drag)return
 if(closedNow()&&zipOn()&&zip.z<1)return zipRun(1,()=>{if(closedNow()&&!decoOn&&!busy)toggle()})   // 지퍼를 먼저 열어요
 const ctrl=prepareCover(book.classList.contains('closed'))
 ctrl.draw(ctrl.opening?0:1,ctrl.opening?0:1,2)
 settleCover(ctrl)
}

$('#closeBook').onclick=toggle;$('#decoOpen').onclick=()=>openDeco();
$('#prev').onclick=()=>step(-1);$('#next').onclick=()=>step(1)
onkeydown=e=>{if(ops.open||editor.open||e.target.closest?.('textarea,select,input')||book.classList.contains('closed'))return;if(e.key=='Escape')toggle();if(e.key=='ArrowRight')step(1);if(e.key=='ArrowLeft')step(-1)}

/* 새 자료가 오면 다시 그려요. 종이를 넘기거나 창을 열어 둔 동안에는 끝날 때까지 기다려요 */
const idle=()=>!busy&&!decoOn&&!drag&&!ops.open&&!fit&&!editor.open&&document.activeElement?.tagName!=='SELECT'
function receive(){
 if(late){if(again&&ops.open&&!busy&&!drag&&!writing?.dirty){const f=again,y=ops.scrollTop,hot=document.activeElement?.dataset.op;again=null;VM=late;late=null;paint();f();ops.scrollTop=y;if(hot)ops.querySelector('[data-op="'+CSS.escape(hot)+'"]')?.focus({preventScroll:true});return}if(!ops.open)again=null;if(!idle())return;const was=VM;VM=late;late=null;if(was.k===VM.k&&was.at===VM.at&&was.key===VM.key&&was.sun===VM.sun){clampPages();panel();dye();coverPhoto();return paint()}}
 role=ROLES.indexOf(VM.k);idx=-1;side=role?0:1;state={month:VM.today.slice(0,7),day:VM.sun,p:0,ap:0,who:0}
 resetAlbum();resetTeam();resetCrew();resetMates();resetCoverPics();tabs.splice(0,4,...sections());paperCache.clear()
 document.title=VM.title;$('#identity').innerHTML='<span>'+E(VM.title)+' · </span>'+E(VM.owner);$('#cover').ariaLabel=VM.title+' 펼치기';$('header .roles').outerHTML=roleMenu();document.querySelectorAll('[data-home]').forEach(b=>b.textContent=(b.id==='home'?'‹ ':'')+(role===4?'타운으로':'대시보드로'))
 zipReset();loadDeco();resetMark();panel();dye();coverPhoto();if(!closedNow()){book.classList.add('closed');sync3()}
 paint()
}
const clampPages=()=>{if(role)return;const n=Math.max(0,Math.ceil(VM.kids.length/7)-1);state.p=Math.min(state.p,n);state.ap=Math.min(state.ap,n);state.who=Math.min(state.who,Math.max(0,VM.kids.length-1))}
take=receive;setInterval(()=>{if(late)receive()},400)
