/* 다이어리 꾸미기: 스티커, 글자, 테이프, 키링 고르기. 그림은 stk/*.webp (tools/teacher-notebook/sticker-source).
   붙인 자리는 쪽의 크기를 1000으로 본 숫자라서, PC와 휴대폰에서 같은 자리에 보여요.
   deco.s['t0:1'] = [[그림, 가로 자리, 세로 자리, 너비, 기울기], …]  (t 역할, 0 펼친 장, 1 오른쪽. 표지는 'tc')
   이 기기와 내 프로필(profile/<uid>/ds)에 함께 보관해서 다른 기기에서도 보여요. 사진이나 글은 들어가지 않아요 */
const SHELF=[
 ['친구들',['bearhead','bearheart','bearhi','bearpray','sheep','bunny','chick','puppy','dove','ladybug']],
 ['마음',['heart','hearts','star','stars','sun','cloud','rainbow','moon','talent','crown','letter','gift','balloon','cupcake','cocoa','berry','note','pencil']],
 ['교회·꽃',['church','cross','bible','candle','loaves','cherry','daisy','sunflower','tulip','clover','pot','tree','mushroom']],
 ['글자',['w-well','w-thanks','w-pray','w-love','w-today','w-first','w-bday','w-best','w-miss','w-joy','w-bless','w-check']],
 ['테이프',['t-dot','t-stripe','t-gingham','t-heart','t-star','t-flower','t-check','t-kraft']],
 ['키링',KEYS.map(k=>'k-'+k[0])]]
const SAID={bearhead:'곰이 얼굴',bearheart:'하트를 안은 곰이',bearhi:'손 흔드는 곰이',bearpray:'기도하는 곰이',sheep:'양',bunny:'토끼',chick:'병아리',puppy:'강아지',dove:'비둘기',ladybug:'무당벌레',heart:'하트',hearts:'하트 셋',star:'별',stars:'별 셋',sun:'해',cloud:'구름',rainbow:'무지개',moon:'달',talent:'달란트',crown:'왕관',letter:'편지',gift:'선물',balloon:'풍선',cupcake:'컵케이크',cocoa:'코코아',berry:'딸기',note:'음표',pencil:'연필',church:'교회',cross:'꽃 십자가',bible:'성경책',candle:'초',loaves:'빵과 물고기',cherry:'벚꽃',daisy:'데이지',sunflower:'해바라기',tulip:'튤립',clover:'네잎클로버',pot:'새싹 화분',tree:'열매 나무',mushroom:'버섯','w-well':'잘했어요','w-thanks':'감사해요','w-pray':'기도할게요','w-love':'사랑해','w-today':'오늘도 힘내요','w-first':'처음 왔어요','w-bday':'생일 축하해','w-best':'최고','w-miss':'보고 싶어요','w-joy':'기쁨 가득','w-bless':'축복해요','w-check':'꼭 확인','t-dot':'분홍 물방울 테이프','t-stripe':'줄무늬 테이프','t-gingham':'초록 체크 테이프','t-heart':'하트 테이프','t-star':'밤하늘 테이프','t-flower':'꽃 테이프','t-check':'빨간 격자 테이프','t-kraft':'갈색 종이 테이프'}
const LIMIT=24,okStick=id=>!!STK[id]&&!id.startsWith('k-')
let deco={at:0,k:'bear',s:{}},picked=null,past=[],shelf=0,decoTimer=0

/* ---------- 읽고 보관하기 ---------- */
function readDeco(t){try{const o=JSON.parse(t);if(!o||typeof o.s!=='object')return null;const r={at:+o.at||0,k:KEYS.some(k=>k[0]===o.k)?o.k:'bear',s:{}}
 for(const [k,L] of Object.entries(o.s||{}))if(/^[thcm](c|-?\d:\d(@\d{4}-\d\d)?)$/.test(k)&&Array.isArray(L)){const v=L.filter(a=>Array.isArray(a)&&okStick(a[0])&&a.slice(1,5).every(Number.isFinite)).slice(0,LIMIT);if(v.length)r.s[k]=v}
 return r}catch{return null}}
function loadDeco(){let here=null;try{here=VM.key&&readDeco(localStorage.getItem('tn-diary-deco:'+VM.key))}catch{}
 const far=readDeco(VM.deco);deco=here&&(!far||here.at>far.at)?here:far||{at:0,k:'bear',s:{}};if(here&&deco===here&&(!far||here.at>far.at))tell('deco',JSON.stringify(deco));picked=null;past=[];drawCover();hangKey(deco.k)}
function keepDeco(){deco.at=Date.now();try{if(VM.key)localStorage.setItem('tn-diary-deco:'+VM.key,JSON.stringify(deco))}catch{};clearTimeout(decoTimer);decoTimer=setTimeout(sendDeco,1500)}
function sendDeco(){if(!decoTimer)return;clearTimeout(decoTimer);decoTimer=0
 /* 오래된 달력의 스티커부터 비워서 너무 커지지 않게 해요 */
 let t=JSON.stringify(deco);while(t.length>7000){const old=Object.keys(deco.s).filter(k=>k.includes('@')).sort((a,b)=>a.split('@')[1].localeCompare(b.split('@')[1]))[0];if(!old)break;delete deco.s[old];t=JSON.stringify(deco)}
 tell('deco',t)}
addEventListener('pagehide',sendDeco)

/* ---------- 쪽에 붙이기 ---------- */
const keyOf=(n,i,html)=>VM.k+n+':'+i+(html.includes('class=cal>')||html.includes('class="cal"')?'@'+state.month:'')
const stickStyle=([id,x,y,w,r])=>'left:'+x/10+'%;top:'+y/10+'%;width:'+w/10+'%;aspect-ratio:'+STK[id].join('/')+';rotate:'+r+'deg'
/* markup(n)이 만든 두 쪽에 스티커를 얹어요. 종이가 넘어갈 때도 함께 넘어가요 */
function decorate(n,html){let i=0;return html.split('</section>').map(h=>{if(!h.includes('<section'))return h;const k=keyOf(n,i++,h);return h.replace('<section ','<section data-key="'+k+'" ')+(deco.s[k]||[]).map(a=>'<img class=stk draggable=false alt="" src="'+stkPic(a[0])+'" style="'+stickStyle(a)+'">').join('')+'</section>'}).join('')}
function layStickers(){for(const el of pages.children){const L=deco.s[el.dataset.key]||[],N=[...el.querySelectorAll(':scope>.stk')]
 L.forEach((a,i)=>{let m=N[i];if(!m){m=document.createElement('img');m.className='stk new';m.draggable=false;m.alt='';el.append(m)}const src=stkPic(a[0]);if(m.getAttribute('src')!==src)m.setAttribute('src',src);m.style.cssText=stickStyle(a)});N.slice(L.length).forEach(m=>m.remove())}}
/* 표지에 붙인 스티커는 표지와 함께 열려요 */
const coverInk=surface(1040,1380),coverPics=new Map();let coverFilm=null
function drawCover(){
 const L=deco.s[VM.k+'c']||[],g=coverInk
 for(const [id] of L)if(!coverPics.has(id)){const im=new Image();coverPics.set(id,im);im.onload=im.onerror=drawCover;im.src=stkPic(id)}
 if(!L.length&&!coverFilm||L.some(a=>!coverPics.get(a[0]).complete))return
 if(!coverFilm){coverFilm=add(flap,new T.PlaneGeometry(520,690),new T.MeshBasicMaterial({map:tex(g),transparent:true,depthWrite:false,toneMapped:false}),260,345,40);coverFilm.castShadow=coverFilm.receiveShadow=false}
 g.clearRect(0,0,1040,1380);g.save();g.beginPath();g.roundRect(2,2,1036,1376,66);g.clip()
 for(const [id,x,y,w,r] of L){const im=coverPics.get(id);if(!im.naturalWidth)continue;const W=w*1.04,H=W*STK[id][1]/STK[id][0];g.save();g.translate(x*1.04,y*1.38);g.rotate(r*pi/180);g.drawImage(im,-W/2,-H/2,W,H);g.restore()}
 g.restore();coverFilm.material.map.needsUpdate=true;coverFilm.visible=!!L.length;renderSoon()
}

/* ---------- 꾸미기 서랍 ---------- */
const tray=document.createElement('section'),grip=document.createElement('div');tray.id='tray';tray.hidden=grip.hidden=true;tray.setAttribute('aria-label','다이어리 꾸미기');grip.id='grip'
grip.innerHTML='<button data-t=del aria-label="떼기">✕</button><i data-t=spin title="끌어서 크기와 기울기 바꾸기">⤡</i>';document.body.append(grip,tray)
const TOOLS=[['small','작게'],['big','크게'],['left','↺','왼쪽으로 돌리기'],['right','↻','오른쪽으로 돌리기'],['flip','맨 위'],['twin','하나 더'],['del','떼기']]
function drawTray(){
 const shut=closedNow(),L=SHELF[shelf],keys=shelf===5,row=picked?'<div class=tools>'+TOOLS.map(([k,t,say])=>'<button data-t='+k+(say?' aria-label="'+say+'"':'')+'>'+t+'</button>').join('')+'</div>':'<div class=cats>'+SHELF.map((s,i)=>'<button data-c='+i+' aria-pressed="'+(i===shelf)+'">'+s[0]+'</button>').join('')+'</div>'
 const was=tray.querySelector('.shelf'),keep=was&&+was.dataset.n===shelf?was.scrollLeft:0,hot=tray.contains(document.activeElement)&&['t','c','id'].map(k=>document.activeElement.dataset[k]!=null&&'[data-'+k+'="'+document.activeElement.dataset[k]+'"]').find(Boolean)
 tray.innerHTML='<div class=bar>'+(shut?'<b>표지 꾸미기</b>':'<button data-t=prev aria-label="앞 장">‹</button><b>'+E($('#label').textContent)+'</b><button data-t=next aria-label="다음 장">›</button>')+'<span>'+(keys?'달고 싶은 키링을 골라 보세요':picked?'끌어서 옮기고, ⤡ 를 끌면 크기와 기울기가 바뀌어요':'누르거나 끌어다 붙여 보세요')+'</span><button data-t=undo '+(past.length?'':'disabled')+'>되돌리기</button><button data-t=done class=primary>완료</button></div>'+row
 +'<div class=shelf data-n='+shelf+'>'+L[1].map(id=>{const k=id.slice(2),name=keys?KEYS.find(v=>v[0]===k)[1]:SAID[id];return '<button data-id="'+id+'" aria-label="'+name+(keys?' 키링':' 붙이기')+'" '+(keys?'aria-pressed="'+(deco.k===k)+'"':'')+'>'+(STK[id]?'<img draggable=false alt="" src="'+stkPic(id)+'">':'<em>'+(k==='gem'?'<i></i>':'∅')+'</em>')+(keys?'<small>'+name+'</small>':'')+'</button>'}).join('')+'</div>'
 tray.querySelector('.shelf').scrollLeft=keep;if(hot)tray.querySelector(hot)?.focus({preventScroll:true})
}
/* 서랍에 가리지 않게 수첩을 조금 줄여서 올려요 */
function fitStage(){
 const st=$('#stage');st.style.transform='';if(!decoOn)return
 if(closedNow()){book.style.transform=panelPos();return placeGrip()}
 const r=book.getBoundingClientRect(),s=r.width/1000,top=r.top-18*s,h=(PH+36)*s,room=innerHeight-tray.offsetHeight-16,f=Math.min(1,room/h),y=8+Math.max(0,(room-h*f)/2)
 st.style.transformOrigin='0 0';st.style.transform='translate('+innerWidth/2*(1-f)+'px,'+(y-top*f)+'px) scale('+f+')';placeGrip()
}
function openDeco(){if(busy||drag||decoOn)return;decoOn=true;picked=null;past=[];document.body.classList.add('deco');tray.hidden=false;if(closedNow()&&deco.k!==undefined)atelier.hidden=true;drawTray();fitStage();tray.querySelector('[data-c="'+shelf+'"]')?.focus({preventScroll:true})}
function closeDeco(){decoOn=false;picked=null;document.body.classList.remove('deco');tray.hidden=grip.hidden=true;sendDeco();fitStage();sync3();warmSheets();(closedNow()?$('#decoCover'):$('#decoOpen'))?.focus({preventScroll:true})}

/* 지금 붙일 수 있는 곳: 닫혀 있으면 표지, 펴 있으면 보이는 쪽 */
function places(){
 if(closedNow()){const r=book.getBoundingClientRect(),s=r.width/1000;return [{key:VM.k+'c',x:r.left+500*s,y:r.top-18*s,w:520*s,h:690*s}]}
 return [...pages.children].filter((_,i)=>!mobile||i===side).map(el=>{const r=el.getBoundingClientRect();return {key:el.dataset.key,x:r.left,y:r.top,w:r.width,h:r.height}})
}
const inside=(p,x,y)=>x>=p.x&&x<=p.x+p.w&&y>=p.y&&y<=p.y+p.h
const boxOf=(p,a)=>({x:p.x+a[1]/1000*p.w,y:p.y+a[2]/1000*p.h,w:a[3]/1000*p.w,h:a[3]/1000*p.w*STK[a[0]][1]/STK[a[0]][0],r:a[4]})
function hitStick(x,y){for(const p of places()){const L=deco.s[p.key]||[];if(!inside(p,x,y))continue;for(let i=L.length-1;i>=0;i--){const b=boxOf(p,L[i]),t=-b.r*pi/180,dx=x-b.x,dy=y-b.y,u=dx*Math.cos(t)-dy*Math.sin(t),v=dx*Math.sin(t)+dy*Math.cos(t);if(Math.abs(u)<Math.max(b.w/2,16)&&Math.abs(v)<Math.max(b.h/2,16))return {key:p.key,i}}}return null}
const nowStick=()=>picked&&deco.s[picked.key]?.[picked.i]
function placeGrip(){const a=nowStick(),p=a&&places().find(v=>v.key===picked.key);grip.hidden=!p||busy;if(grip.hidden)return;const b=boxOf(p,a);grip.style.cssText='left:'+b.x+'px;top:'+b.y+'px;width:'+(b.w+8)+'px;height:'+(b.h+8)+'px;rotate:'+b.r+'deg'}
const showDeco=()=>{closedNow()?drawCover():layStickers();placeGrip()}
const keepPast=t=>{past.push(t);if(past.length>40)past.shift()}
/* 바꾸기 전 모습을 남기고 바꿔요 */
function change(f){const t=JSON.stringify(deco);f();for(const k in deco.s)if(!deco.s[k].length)delete deco.s[k];if(JSON.stringify(deco)===t)return;keepPast(t);keepDeco();showDeco();drawTray()}
const FIRST=id=>id.startsWith('t-')?300:id.startsWith('w-')?(STK[id][0]/STK[id][1]<1.3?170:250):id.startsWith('bear')||id==='rainbow'?200:165
function stick(id,key,x,y){
 if((deco.s[key]||[]).length>=LIMIT)return toast('한 쪽에 '+LIMIT+'장까지 붙일 수 있어요')
 change(()=>{(deco.s[key]||=[]).push([id,Math.round(x),Math.round(y),FIRST(id),Math.round(Math.random()*16-8)]);picked={key,i:deco.s[key].length-1}})
}
function useTool(t){
 const a=nowStick(),L=a&&deco.s[picked.key]
 if(t==='done')return closeDeco()
 if(t==='prev'||t==='next'){const d=t==='next'?1:-1,k=mobile?idx*2+side+d:idx+d;if(busy||k<(mobile?-2:-1)||k>(mobile?7:3))return;picked=null;placeGrip();step(d);return}
 if(t==='undo'){const o=past.pop();if(o){deco={...JSON.parse(o)};picked=null;keepDeco();hangKey(deco.k);showDeco();drawTray()}return}
 if(!a)return
 if(t==='small'||t==='big')change(()=>a[3]=Math.round(Math.min(900,Math.max(50,a[3]*(t==='big'?1.15:.87)))))
 if(t==='left'||t==='right')change(()=>a[4]=turnTo(a[4]+(t==='right'?12:-12)))
 if(t==='flip')change(()=>{L.splice(picked.i,1);L.push(a);picked={key:picked.key,i:L.length-1}})
 if(t==='twin'){if(L.length>=LIMIT)return toast('한 쪽에 '+LIMIT+'장까지 붙일 수 있어요');change(()=>{L.push([a[0],edge(a[1]+60),edge(a[2]+40),a[3],a[4]]);picked={key:picked.key,i:L.length-1}})}
 if(t==='del')change(()=>{L.splice(picked.i,1);picked=null})
}
const turnTo=r=>Math.round(((r+180)%360+360)%360-180),edge=v=>Math.round(Math.min(1000,Math.max(0,v)))
tray.onclick=e=>{const b=e.target.closest('button');if(!b)return;const {t,c,id}=b.dataset
 if(t)return useTool(t);if(c!=null){shelf=+c;return drawTray()}
 if(shelf===5){const k=id.slice(2);if(k!==deco.k)change(()=>deco.k=k);return hangKey(k,true)}
 if(id&&!busy){const p=places()[0],n=(deco.s[p.key]||[]).length;stick(id,p.key,500+(n*137%5-2)*70,430+(n*89%5-2)*60)}}
/* ---------- 손가락과 마우스 ---------- */
let act=null;const touches=new Map(),two=()=>{const [a,b]=[...touches.values()];return {d:Math.hypot(a.x-b.x,a.y-b.y),r:Math.atan2(b.y-a.y,b.x-a.x)*180/pi}}
addEventListener('pointerdown',e=>{
 if(!decoOn)return;const item=e.target.closest?.('#tray [data-id]')
 if(item){if(shelf!==5&&!busy&&!e.button)act={kind:'new',id:item.dataset.id,x:e.clientX,y:e.clientY,p:e.pointerId};return}
 if(e.target.closest?.('#tray'))return
 e.stopPropagation();if(e.button||busy)return;touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
 if(e.target.dataset?.t==='del')return
 e.preventDefault();const before=JSON.stringify(deco)
 if(touches.size===2&&nowStick()){const a=nowStick();act={kind:'pinch',...two(),w:a[3],a:a[4],before:act?.before||before};return}
 if(act)return
 if(e.target.dataset?.t==='spin'){const a=nowStick(),p=places().find(v=>v.key===picked.key),b=boxOf(p,a);act={kind:'spin',p:e.pointerId,cx:b.x,cy:b.y,d:Math.hypot(e.clientX-b.x,e.clientY-b.y),r:Math.atan2(e.clientY-b.y,e.clientX-b.x)*180/pi,w:a[3],a:a[4],before};return}
 const h=hitStick(e.clientX,e.clientY);if(!h){if(picked){picked=null;placeGrip();drawTray()}return}
 const same=picked&&picked.key===h.key&&picked.i===h.i;picked=h;const p=places().find(v=>v.key===h.key),b=boxOf(p,nowStick());act={kind:'move',p:e.pointerId,dx:b.x-e.clientX,dy:b.y-e.clientY,before};placeGrip();if(!same)drawTray()
},true)
addEventListener('pointermove',e=>{
 if(!decoOn)return;if(touches.has(e.pointerId))touches.set(e.pointerId,{x:e.clientX,y:e.clientY});if(!act)return
 if(act.kind==='new'){
  if(act.p!==e.pointerId)return
  if(!act.ghost){const up=act.y-e.clientY;if(up<14||up<Math.abs(e.clientX-act.x)*.7)return;act.ghost=document.createElement('img');act.ghost.id='ghost';act.ghost.src=stkPic(act.id);act.ghost.style.width=FIRST(act.id)/1000*places()[0].w+'px';document.body.append(act.ghost)}
  act.ghost.style.left=e.clientX+'px';act.ghost.style.top=e.clientY+'px';return}
 const a=nowStick();if(!a)return;e.stopPropagation()
 if(act.kind==='pinch'){if(touches.size<2)return;const t=two();a[3]=Math.round(Math.min(900,Math.max(50,act.w*t.d/act.d)));a[4]=turnTo(act.a+t.r-act.r)}
 else if(act.p!==e.pointerId)return
 else if(act.kind==='spin'){const d=Math.hypot(e.clientX-act.cx,e.clientY-act.cy),r=Math.atan2(e.clientY-act.cy,e.clientX-act.cx)*180/pi;a[3]=Math.round(Math.min(900,Math.max(50,act.w*d/act.d)));let t=turnTo(act.a+r-act.r);a[4]=Math.abs(t)<4?0:t}
 else{
  const P=places(),x=e.clientX+act.dx,y=e.clientY+act.dy;let p=P.find(v=>v.key===picked.key);const q=P.find(v=>v.key!==picked.key&&inside(v,x,y))
  if(q&&!inside(p,x,y)&&(deco.s[q.key]||[]).length<LIMIT){deco.s[picked.key].splice(picked.i,1);(deco.s[q.key]||=[]).push(a);picked={key:q.key,i:deco.s[q.key].length-1};p=q}   // 옆 쪽으로 옮겨 붙이기
  a[1]=edge((x-p.x)/p.w*1000);a[2]=edge((y-p.y)/p.h*1000)}
 showDeco()
},true)
function letGo(e){
 if(!decoOn)return;touches.delete(e.pointerId);const o=act;if(!o)return
 if(o.kind==='new'){if(o.p!==e.pointerId)return;act=null;if(!o.ghost)return;o.ghost.remove();skipTap=true;setTimeout(()=>skipTap=false,60);const p=e.type==='pointerup'&&places().find(v=>inside(v,e.clientX,e.clientY));if(p)stick(o.id,p.key,(e.clientX-p.x)/p.w*1000,(e.clientY-p.y)/p.h*1000);return}
 if(o.kind==='pinch'?touches.size>1:o.p!==e.pointerId)return
 act=null;for(const k in deco.s)if(!deco.s[k].length)delete deco.s[k]
 if(JSON.stringify(deco)!==o.before){keepPast(o.before);keepDeco();drawTray()}
}
let skipTap=false
addEventListener('pointerup',letGo,true);addEventListener('pointercancel',letGo,true)
/* 꾸미는 동안에는 쪽에 있는 출결 단추나 표지가 눌리지 않아요 */
addEventListener('click',e=>{if(!decoOn)return;if(skipTap||e.target.closest?.('#stage')){e.stopPropagation();e.preventDefault();return}if(e.target.dataset?.t==='del'&&e.target.closest('#grip'))useTool('del')},true)
addEventListener('keydown',e=>{
 if(!decoOn)return;const a=nowStick(),m={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,-10],ArrowDown:[0,10]}[e.key]
 if(e.key==='Escape'){if(picked){picked=null;placeGrip();drawTray()}else closeDeco()}
 else if(a&&m)change(()=>{a[1]=edge(a[1]+m[0]);a[2]=edge(a[2]+m[1])})
 else if(a&&(e.key==='Delete'||e.key==='Backspace'))useTool('del')
 else if(a&&(e.key==='+'||e.key==='='||e.key==='-'))useTool(e.key==='-'?'small':'big')
 else if(!m)return
 e.preventDefault();e.stopImmediatePropagation()
},true)
addEventListener('resize',()=>{if(decoOn)setTimeout(fitStage)})
