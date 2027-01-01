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
 ['키링',KEYS.map(k=>'k-'+k[0])],
 ['폴라로이드',[]]]   // 사진은 polaroid.js 의 pola.pics
const SAID={bearhead:'곰이 얼굴',bearheart:'하트를 안은 곰이',bearhi:'손 흔드는 곰이',bearpray:'기도하는 곰이',sheep:'양',bunny:'토끼',chick:'병아리',puppy:'강아지',dove:'비둘기',ladybug:'무당벌레',heart:'하트',hearts:'하트 셋',star:'별',stars:'별 셋',sun:'해',cloud:'구름',rainbow:'무지개',moon:'달',talent:'달란트',crown:'왕관',letter:'편지',gift:'선물',balloon:'풍선',cupcake:'컵케이크',cocoa:'코코아',berry:'딸기',note:'음표',pencil:'연필',church:'교회',cross:'꽃 십자가',bible:'성경책',candle:'초',loaves:'빵과 물고기',cherry:'벚꽃',daisy:'데이지',sunflower:'해바라기',tulip:'튤립',clover:'네잎클로버',pot:'새싹 화분',tree:'열매 나무',mushroom:'버섯','w-well':'잘했어요','w-thanks':'감사해요','w-pray':'기도할게요','w-love':'사랑해','w-today':'오늘도 힘내요','w-first':'처음 왔어요','w-bday':'생일 축하해','w-best':'최고','w-miss':'보고 싶어요','w-joy':'기쁨 가득','w-bless':'축복해요','w-check':'꼭 확인','t-dot':'분홍 물방울 테이프','t-stripe':'줄무늬 테이프','t-gingham':'초록 체크 테이프','t-heart':'하트 테이프','t-star':'밤하늘 테이프','t-flower':'꽃 테이프','t-check':'빨간 격자 테이프','t-kraft':'갈색 종이 테이프'}
const LIMIT=24,okStick=id=>!!STK[id]&&!id.startsWith('k-')
let deco={at:0,k:'bear',s:{}},picked=null,past=[],shelf=0,decoTimer=0

/* ---------- 읽고 보관하기 ---------- */
function readDeco(t){try{const o=JSON.parse(t);if(!o||typeof o.s!=='object')return null;const r={at:+o.at||0,k:KEYS.some(k=>k[0]===o.k)?o.k:'bear',s:{}}
 for(const [k,L] of Object.entries(o.s||{}))if(/^[thcm](c|-?\d:\d(@\d{4}-\d\d)?)$/.test(k)&&Array.isArray(L)){const v=L.filter(a=>Array.isArray(a)&&okStick(a[0])&&a.slice(1,5).every(Number.isFinite)).slice(0,LIMIT);if(v.length)r.s[k]=v}
 return r}catch{return null}}
function loadDeco(){let here=null;try{here=VM.key&&readDeco(localStorage.getItem('tn-diary-deco:'+VM.key))}catch{}
 const far=readDeco(VM.deco);deco=here&&(!far||here.at>far.at)?here:far||{at:0,k:'bear',s:{}};if(here&&deco===here&&(!far||here.at>far.at))tell('deco',JSON.stringify(deco));picked=null;past=[];drawCover();hangKey(deco.k);loadPola()}
function keepDeco(){deco.at=Date.now();try{if(VM.key)localStorage.setItem('tn-diary-deco:'+VM.key,JSON.stringify(bare(deco)))}catch{};if(polaCount())keepPola();clearTimeout(decoTimer);decoTimer=setTimeout(sendDeco,1500)}
function sendDeco(){if(!decoTimer)return;clearTimeout(decoTimer);decoTimer=0
 /* 오래된 달력의 스티커부터 비워서 너무 커지지 않게 해요 */
 const b=bare(deco);let t=JSON.stringify(b);while(t.length>7000){const old=Object.keys(b.s).filter(k=>k.includes('@')).sort((a,b)=>a.split('@')[1].localeCompare(b.split('@')[1]))[0];if(!old)break;delete b.s[old];const L=(deco.s[old]||[]).filter(a=>isPola(a[0]));if(L.length)deco.s[old]=L;else delete deco.s[old];t=JSON.stringify(b)}
 tell('deco',t)}
addEventListener('pagehide',sendDeco)

/* ---------- 쪽에 붙이기 ---------- */
const keyOf=(n,i,html)=>VM.k+n+':'+i+(html.includes('class=cal>')||html.includes('class="cal"')?'@'+state.month:'')
const stickStyle=([id,x,y,w,r])=>'left:'+x/10+'%;top:'+y/10+'%;width:'+w/10+'%;aspect-ratio:'+STK[id].join('/')+';rotate:'+r+'deg'
/* markup(n)이 만든 두 쪽에 스티커를 얹어요. 종이가 넘어갈 때도 함께 넘어가요 */
function decorate(n,html){let i=0;return html.split('</section>').map(h=>{if(!h.includes('<section'))return h;const k=keyOf(n,i++,h);return h.replace('<section ','<section data-key="'+k+'" ')+(deco.s[k]||[]).map(a=>'<img class="stk'+(isPola(a[0])?' pola':'')+'" draggable=false alt="" src="'+stkPic(a[0])+'" style="'+stickStyle(a)+'">').join('')+'</section>'}).join('')}
function layStickers(){for(const el of pages.children){const L=deco.s[el.dataset.key]||[],N=[...el.querySelectorAll(':scope>.stk')]
 L.forEach((a,i)=>{let m=N[i];if(!m){m=document.createElement('img');m.className='stk new';m.draggable=false;m.alt='';el.append(m)}const src=stkPic(a[0]);if(m.getAttribute('src')!==src)m.setAttribute('src',src);m.style.cssText=stickStyle(a);m.classList.toggle('pola',isPola(a[0]))});N.slice(L.length).forEach(m=>m.remove())}}
/* 표지에 붙인 스티커는 표지와 함께 열려요 */
const coverInk=surface(1040,1380),coverPics=new Map();let coverFilm=null
const coverLoad=id=>{if(coverPics.has(id))return;const im=new Image();coverPics.set(id,im);im.onload=im.onerror=drawCover;im.src=stkPic(id)}
function drawCover(quick){
 const L=deco.s[VM.k+'c']||[],g=coverInk
 for(const [id] of L)coverLoad(id)
 if(!L.length&&!coverFilm||L.some(a=>!coverPics.get(a[0]).complete))return
 if(!coverFilm){coverFilm=add(flap,new T.PlaneGeometry(520,690),new T.MeshBasicMaterial({map:tex(g),transparent:true,depthWrite:false,toneMapped:false}),260,345,40);coverFilm.castShadow=coverFilm.receiveShadow=false}
 g.clearRect(0,0,1040,1380);g.save();g.beginPath();g.roundRect(2,2,1036,1376,66);g.clip()
 for(const a of L){const [id,x,y,w,r]=a,im=coverPics.get(id);if(!im.naturalWidth||held?.a===a)continue;const W=w*1.04,H=W*STK[id][1]/STK[id][0];g.save();g.translate(x*1.04,y*1.38);g.rotate(r*pi/180);if(isPola(id)){g.shadowColor='#1c0e0870';g.shadowBlur=14;g.shadowOffsetX=4;g.shadowOffsetY=6}g.drawImage(im,-W/2,-H/2,W,H);g.restore()}
 g.restore();coverFilm.material.map.needsUpdate=true;coverFilm.visible=!!L.length
 if(quick!==1)return renderSoon()
 /* 스티커만 바뀌었으니 그림자는 다시 만들지 않아요 */
 requestAnimationFrame(()=>{if(busy)return;const m=renderer.shadowMap;m.autoUpdate=false;render();m.autoUpdate=true})
}

/* ---------- 손에 든 스티커 ----------
   움직일 때마다 표지(3D)나 쪽을 다시 그리면 휴대폰에서 손가락을 늦게 따라와요.
   그래서 잡은 한 장만 떼어 맨 위의 그림으로 옮기고, 손을 떼면 그 자리에 다시 그려요 */
let held=null
function pickUp(){
 const a=nowStick();if(!a||held?.a===a)return;if(held)putDown()
 const P=places(),p=P.find(v=>v.key===picked.key);if(!p)return
 const box=document.createElement('div'),img=document.createElement('img'),b=boxOf(p,a);box.className='hold';img.alt='';img.draggable=false;img.src=stkPic(a[0]);img.style.width=b.w+'px';img.style.height=b.h+'px';box.append(img);document.body.append(box)
 held={a,P,box,img,w:b.w,h:b.h,key:null,cover:closedNow()};moveHeld();if(held.cover)drawCover(1)
}
function moveHeld(){
 const h=held,p=h.P.find(v=>v.key===picked.key),b=boxOf(p,h.a)
 if(h.key!==p.key){h.key=p.key;h.box.style.cssText='left:'+p.x+'px;top:'+p.y+'px;width:'+p.w+'px;height:'+p.h+'px;border-radius:'+(h.cover?p.w*66/1040+'px':0)
  if(!h.cover){layStickers();const el=[...pages.children].find(e=>e.dataset.key===p.key),m=el?.querySelectorAll(':scope>.stk')[picked.i];if(m){m.classList.remove('new');m.style.visibility='hidden'}}}
 h.img.style.transform='translate('+(b.x-p.x-h.w/2)+'px,'+(b.y-p.y-h.h/2)+'px) rotate('+b.r+'deg) scale('+b.w/h.w+')';placeGrip(p)
}
function putDown(){
 const h=held;if(!h)return;held=null
 if(!h.cover){layStickers();h.box.remove();return}
 drawCover(1);requestAnimationFrame(()=>h.box.remove())   // 표지에 그려진 다음에 치워서 깜박이지 않아요
}

/* ---------- 꾸미기 서랍 ---------- */
const tray=document.createElement('section'),grip=document.createElement('div');tray.id='tray';tray.hidden=grip.hidden=true;tray.setAttribute('aria-label','다이어리 꾸미기');grip.id='grip'
grip.innerHTML='<button data-t=del aria-label="떼기">✕</button><i data-t=spin title="끌어서 크기와 기울기 바꾸기">⤡</i>';document.body.append(grip,tray)
const POLA_TOOL=['see','크게 보기']
const TOOLS=[['small','작게'],['big','크게'],['left','↺','왼쪽으로 돌리기'],['right','↻','오른쪽으로 돌리기'],['flip','맨 위'],['twin','하나 더'],['del','떼기']]
function drawTray(){
 const shut=closedNow(),L=SHELF[shelf],keys=shelf===5,row=picked?'<div class=tools>'+(isPola(nowStick()?.[0]||'')?[POLA_TOOL,...TOOLS]:TOOLS).map(([k,t,say])=>'<button data-t='+k+(say?' aria-label="'+say+'"':'')+'>'+t+'</button>').join('')+'</div>':'<div class=cats>'+[6,0,1,2,3,4,5].map(i=>'<button data-c='+i+' aria-pressed="'+(i===shelf)+'">'+SHELF[i][0]+'</button>').join('')+'</div>'
 const was=tray.querySelector('.shelf'),keep=was&&+was.dataset.n===shelf?was.scrollLeft:0,hot=tray.contains(document.activeElement)&&['t','c','id'].map(k=>document.activeElement.dataset[k]!=null&&'[data-'+k+'="'+document.activeElement.dataset[k]+'"]').find(Boolean)
 tray.innerHTML='<div class=bar>'+(shut?'<b>표지 꾸미기</b>':'<button data-t=prev aria-label="앞 장">‹</button><b>'+E($('#label').textContent)+'</b><button data-t=next aria-label="다음 장">›</button>')+'<span>'+(keys?'달고 싶은 키링을 골라 보세요':shelf===6&&!picked?'사진은 이 기기에만 보관해요':picked?'끌어서 옮기고, ⤡ 를 끌면 크기와 기울기가 바뀌어요':'누르거나 끌어다 붙여 보세요')+'</span><button data-t=undo '+(past.length?'':'disabled')+'>되돌리기</button><button data-t=done class=primary>완료</button></div>'+row
 +'<div class=shelf data-n='+shelf+'>'+(shelf===6?polaShelf():'')+(shelf===6?Object.keys(pola.pics).filter(id=>STK[id]&&printing?.id!==id).reverse():L[1]).map(id=>{const k=id.slice(2),name=keys?KEYS.find(v=>v[0]===k)[1]:isPola(id)?E(pola.pics[id].t||'사진'):SAID[id];return '<button data-id="'+id+'" aria-label="'+name+(keys?' 키링':' 붙이기')+'" '+(keys?'aria-pressed="'+(deco.k===k)+'"':'')+'>'+(STK[id]?'<img draggable=false alt="" src="'+stkPic(id)+'">':'<em>'+(k==='gem'?'<i></i>':'∅')+'</em>')+(keys?'<small>'+name+'</small>':'')+'</button>'}).join('')+'</div>'
 tray.querySelector('.shelf').scrollLeft=keep;if(hot)tray.querySelector(hot)?.focus({preventScroll:true})
}
/* 서랍에 가리지 않게 수첩을 조금 줄여서 올려요 */
function fitStage(){
 const st=$('#stage');st.style.transform='';setRoll();if(!decoOn)return
 if(closedNow()){book.style.transform=panelPos();return placeGrip()}
 const r=book.getBoundingClientRect(),s=r.width/1000,top=r.top-18*s,h=(PH+36)*s,room=innerHeight-tray.offsetHeight-16,f=Math.min(1,room/h),y=8+Math.max(0,(room-h*f)/2)
 st.style.transformOrigin='0 0';st.style.transform='translate('+innerWidth/2*(1-f)+'px,'+(y-top*f)+'px) scale('+f+')';placeGrip()
}
function openDeco(){if(busy||drag||decoOn)return;decoOn=true;picked=null;past=[];document.body.classList.add('deco');tray.hidden=false;if(closedNow()&&deco.k!==undefined)atelier.hidden=true;drawTray();zipReset();fitStage();tray.querySelector('[data-c="'+shelf+'"]')?.focus({preventScroll:true})}
/* 붙여 둔 스티커를 톡 누르면 꾸미기가 열리면서 그 스티커가 골라져요.
   스티커에 거의 가려지는 작은 단추(출결, 마음)가 밑에 있으면 단추가 먼저이고, 글줄이나 사진처럼 더 큰 칸 위에서는 스티커가 먼저예요 */
let tapAt=null
addEventListener('pointerdown',e=>{tapAt=e.isPrimary&&!e.button?{x:e.clientX,y:e.clientY}:null},true)
function tapStick(e){
 if(decoOn||busy||drag?.active||ops.open||editor.open||!tapAt||Math.hypot(e.clientX-tapAt.x,e.clientY-tapAt.y)>9)return false
 const h=hitStick(e.clientX,e.clientY);if(!h)return false
 const under=!closedNow()&&document.elementFromPoint(e.clientX,e.clientY)?.closest('button,a,select,textarea,input')
 if(under){const r=under.getBoundingClientRect(),b=boxOf(places().find(p=>p.key===h.key),deco.s[h.key][h.i]);const over=(p,s,q,t)=>Math.max(0,Math.min(p+s,q+t/2)-Math.max(p,q-t/2));if(over(r.x,r.width,b.x,b.w)*over(r.y,r.height,b.y,b.h)>r.width*r.height*.55)return false}
 return h
}
function reopen(h){openDeco();if(!decoOn)return;picked=h;drawTray();fitStage()}
addEventListener('click',e=>{if(decoOn||e.defaultPrevented||!e.detail||!e.target.closest?.('#stage'))return;const h=tapStick(e);if(!h)return;e.stopPropagation();e.preventDefault();openStick(h)},true)
/* 사진을 누르면 크게 보고, 스티커를 누르면 꾸미기가 열려요 */
function openStick(h){const id=deco.s[h.key][h.i][0];if(isPola(id))viewPola(id,h);else reopen(h)}
function closeDeco(){if(printing)finishPrint();putDown();act=null;touches.clear();decoOn=false;picked=null;document.body.classList.remove('deco');tray.hidden=grip.hidden=true;sendDeco();fitStage();sync3();warmSheets();(closedNow()?$('#decoCover'):$('#decoOpen'))?.focus({preventScroll:true})}

/* 지금 붙일 수 있는 곳: 닫혀 있으면 표지, 펴 있으면 보이는 쪽 */
function places(){
 if(closedNow()){const r=book.getBoundingClientRect(),s=r.width/1000;return [{key:VM.k+'c',x:r.left+500*s,y:r.top-18*s,w:520*s,h:690*s}]}
 return [...pages.children].filter((_,i)=>!mobile||i===side).map(el=>{const r=el.getBoundingClientRect();return {key:el.dataset.key,x:r.left,y:r.top,w:r.width,h:r.height}})
}
const inside=(p,x,y)=>x>=p.x&&x<=p.x+p.w&&y>=p.y&&y<=p.y+p.h
const boxOf=(p,a)=>({x:p.x+a[1]/1000*p.w,y:p.y+a[2]/1000*p.h,w:a[3]/1000*p.w,h:a[3]/1000*p.w*STK[a[0]][1]/STK[a[0]][0],r:a[4]})
function hitStick(x,y){for(const p of places()){const L=deco.s[p.key]||[];if(!inside(p,x,y))continue;for(let i=L.length-1;i>=0;i--){const b=boxOf(p,L[i]),t=-b.r*pi/180,dx=x-b.x,dy=y-b.y,u=dx*Math.cos(t)-dy*Math.sin(t),v=dx*Math.sin(t)+dy*Math.cos(t);if(Math.abs(u)<Math.max(b.w/2,16)&&Math.abs(v)<Math.max(b.h/2,16))return {key:p.key,i}}}return null}
const nowStick=()=>picked&&deco.s[picked.key]?.[picked.i]
function placeGrip(at){const a=nowStick(),p=a&&(at||places().find(v=>v.key===picked.key));grip.hidden=!p||busy;if(grip.hidden)return;const b=boxOf(p,a);grip.style.cssText='translate:calc('+b.x+'px - 50%) calc('+b.y+'px - 50%);width:'+(b.w+8)+'px;height:'+(b.h+8)+'px;rotate:'+b.r+'deg'}
const showDeco=()=>{if(held){if(held.a===nowStick())return moveHeld();putDown()}closedNow()?drawCover():layStickers();placeGrip()}
const keepPast=t=>{past.push(t);if(past.length>40)past.shift()}
/* 바꾸기 전 모습을 남기고 바꿔요 */
function change(f){const t=JSON.stringify(deco);f();for(const k in deco.s)if(!deco.s[k].length)delete deco.s[k];if(JSON.stringify(deco)===t)return;keepPast(t);keepDeco();showDeco();drawTray()}
const FIRST=id=>isPola(id)?330:id.startsWith('t-')?300:id.startsWith('w-')?(STK[id][0]/STK[id][1]<1.3?170:250):id.startsWith('bear')||id==='rainbow'?200:165
function stick(id,key,x,y){
 if((deco.s[key]||[]).length>=LIMIT)return toast('한 쪽에 '+LIMIT+'장까지 붙일 수 있어요')
 sfx('press');change(()=>{(deco.s[key]||=[]).push([id,Math.round(x),Math.round(y),FIRST(id),Math.round(Math.random()*16-8)]);picked={key,i:deco.s[key].length-1}})
}
function useTool(t){
 if(printing)finishPrint()
 const a=nowStick(),L=a&&deco.s[picked.key]
 if(t==='done')return closeDeco()
 if(t==='prev'||t==='next'){const d=t==='next'?1:-1,k=mobile?idx*2+side+d:idx+d;if(busy||k<(mobile?-2:-1)||k>(mobile?7:3))return;picked=null;placeGrip();step(d);return}
 if(t==='undo'){const o=past.pop();if(o){deco={...JSON.parse(o)};picked=null;keepDeco();hangKey(deco.k);showDeco();drawTray()}return}
 if(!a)return
 if(t==='small'||t==='big')change(()=>a[3]=Math.round(Math.min(900,Math.max(50,a[3]*(t==='big'?1.15:.87)))))
 if(t==='left'||t==='right')change(()=>a[4]=turnTo(a[4]+(t==='right'?12:-12)))
 if(t==='flip')change(()=>{L.splice(picked.i,1);L.push(a);picked={key:picked.key,i:L.length-1}})
 if(t==='twin'){if(L.length>=LIMIT)return toast('한 쪽에 '+LIMIT+'장까지 붙일 수 있어요');change(()=>{L.push([a[0],edge(a[1]+60),edge(a[2]+40),a[3],a[4]]);picked={key:picked.key,i:L.length-1}})}
 if(t==='see')return viewPola(a[0])
 if(t==='del')sfx('peel');if(t==='del')change(()=>{L.splice(picked.i,1);picked=null})
}
const turnTo=r=>Math.round(((r+180)%360+360)%360-180),edge=v=>Math.round(Math.min(1000,Math.max(0,v)))
tray.onclick=e=>{const b=e.target.closest('button');if(!b)return;const {t,c,id}=b.dataset
 if(t)return useTool(t);if(c!=null){shelf=+c;return drawTray()}
 if(shelf===5){const k=id.slice(2);if(k!==deco.k)change(()=>deco.k=k);return hangKey(k,true)}
 if(id&&!busy){const p=places()[0],n=(deco.s[p.key]||[]).length;stick(id,p.key,500+(n*137%5-2)*70,430+(n*89%5-2)*60)}}
/* ---------- 손가락과 마우스 ---------- */
let act=null;const touches=new Map(),two=()=>{const [a,b]=[...touches.values()];return {d:Math.hypot(a.x-b.x,a.y-b.y),r:Math.atan2(b.y-a.y,b.x-a.x)*180/pi}}
addEventListener('pointerdown',e=>{
 if(!decoOn||ops.open||cropBox.open)return;const item=e.target.closest?.('#tray [data-id]')
 if(item){if(shelf!==5&&!busy&&!e.button)act={kind:'new',id:item.dataset.id,x:e.clientX,y:e.clientY,p:e.pointerId};return}
 if(e.target.closest?.('#tray'))return
 e.stopPropagation();if(e.button||busy)return;touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
 if(e.target.dataset?.t==='del')return
 e.preventDefault();const before=JSON.stringify(deco)
 if(touches.size===2&&nowStick()){const a=nowStick();act={kind:'pinch',...two(),w:a[3],a:a[4],before:act?.before||before,fresh:act?.fresh};pickUp();return}
 if(act)return
 if(e.target.dataset?.t==='spin'){const a=nowStick(),p=places().find(v=>v.key===picked.key),b=boxOf(p,a);act={kind:'spin',p:e.pointerId,cx:b.x,cy:b.y,d:Math.hypot(e.clientX-b.x,e.clientY-b.y),r:Math.atan2(e.clientY-b.y,e.clientX-b.x)*180/pi,w:a[3],a:a[4],before};pickUp();return}
 if(printing)return;const h=hitStick(e.clientX,e.clientY);if(!h){if(picked){picked=null;placeGrip();drawTray()}return}
 const same=picked&&picked.key===h.key&&picked.i===h.i;picked=h;const p=places().find(v=>v.key===h.key),b=boxOf(p,nowStick());act={kind:'move',p:e.pointerId,dx:b.x-e.clientX,dy:b.y-e.clientY,before,fresh:!same};sfx('peel',{v:.6});pickUp()   // 서랍은 손을 뗀 다음에 바꿔서 바로 따라와요
},true)
addEventListener('pointermove',e=>{
 if(!decoOn)return;if(touches.has(e.pointerId))touches.set(e.pointerId,{x:e.clientX,y:e.clientY});if(!act)return
 if(act.kind==='new'){
  if(act.p!==e.pointerId)return
  if(!act.ghost){const up=act.y-e.clientY;if(up<14||up<Math.abs(e.clientX-act.x)*.7)return;act.ghost=document.createElement('img');act.ghost.id='ghost';act.ghost.src=stkPic(act.id);act.ghost.style.width=FIRST(act.id)/1000*places()[0].w+'px';document.body.append(act.ghost);if(closedNow())coverLoad(act.id)}
  act.ghost.style.translate='calc('+e.clientX+'px - 50%) calc('+e.clientY+'px - 50%)';return}
 const a=nowStick();if(!a)return;e.stopPropagation()
 if(act.kind==='pinch'){if(touches.size<2)return;const t=two();a[3]=Math.round(Math.min(900,Math.max(50,act.w*t.d/act.d)));a[4]=turnTo(act.a+t.r-act.r)}
 else if(act.p!==e.pointerId)return
 else if(act.kind==='spin'){const d=Math.hypot(e.clientX-act.cx,e.clientY-act.cy),r=Math.atan2(e.clientY-act.cy,e.clientX-act.cx)*180/pi;a[3]=Math.round(Math.min(900,Math.max(50,act.w*d/act.d)));let t=turnTo(act.a+r-act.r);a[4]=Math.abs(t)<4?0:t}
 else{
  const P=held?.P||places(),x=e.clientX+act.dx,y=e.clientY+act.dy;let p=P.find(v=>v.key===picked.key);const q=P.find(v=>v.key!==picked.key&&inside(v,x,y))
  if(q&&!inside(p,x,y)&&(deco.s[q.key]||[]).length<LIMIT){deco.s[picked.key].splice(picked.i,1);(deco.s[q.key]||=[]).push(a);picked={key:q.key,i:deco.s[q.key].length-1};p=q}   // 옆 쪽으로 옮겨 붙이기
  a[1]=edge((x-p.x)/p.w*1000);a[2]=edge((y-p.y)/p.h*1000)}
 showDeco()
},true)
function letGo(e){
 if(!decoOn)return;touches.delete(e.pointerId);const o=act;if(!o)return
 if(o.kind==='new'){if(o.p!==e.pointerId)return;act=null;if(!o.ghost)return;skipTap=true;setTimeout(()=>skipTap=false,60);const p=e.type==='pointerup'&&places().find(v=>inside(v,e.clientX,e.clientY));if(p)stick(o.id,p.key,(e.clientX-p.x)/p.w*1000,(e.clientY-p.y)/p.h*1000);requestAnimationFrame(()=>o.ghost.remove());return}
 if(o.kind==='pinch'?touches.size>1:o.p!==e.pointerId)return
 act=null;putDown();sfx('press',{v:.8});for(const k in deco.s)if(!deco.s[k].length)delete deco.s[k]
 const moved=JSON.stringify(deco)!==o.before;if(moved){keepPast(o.before);keepDeco()}if(moved||o.fresh)drawTray()
}
let skipTap=false
addEventListener('pointerup',letGo,true);addEventListener('pointercancel',letGo,true)
/* 꾸미는 동안에는 쪽에 있는 출결 단추나 표지가 눌리지 않아요 */
addEventListener('click',e=>{if(!decoOn)return;if(skipTap||e.target.closest?.('#stage')){e.stopPropagation();e.preventDefault();return}if(e.target.dataset?.t==='del'&&e.target.closest('#grip'))useTool('del')},true)
addEventListener('keydown',e=>{
 if(!decoOn||ops.open||cropBox.open)return;const a=nowStick(),m={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,-10],ArrowDown:[0,10]}[e.key]
 if(e.key==='Escape'){if(picked){picked=null;placeGrip();drawTray()}else closeDeco()}
 else if(a&&m)change(()=>{a[1]=edge(a[1]+m[0]);a[2]=edge(a[2]+m[1])})
 else if(a&&(e.key==='Delete'||e.key==='Backspace'))useTool('del')
 else if(a&&(e.key==='+'||e.key==='='||e.key==='-'))useTool(e.key==='-'?'small':'big')
 else if(!m)return
 e.preventDefault();e.stopImmediatePropagation()
},true)
addEventListener('resize',()=>{if(decoOn)setTimeout(fitStage)})
