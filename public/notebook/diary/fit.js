/* 사진 맞추기: 사진을 누르면 그 자리에서 골라져요. 끌면 액자 안에서 사진이 움직이고, 두 손가락이나 ⤡ 로 크기를 바꿔요. 손을 떼면 바로 보관해요.
   단체사진과 내 사진(roles.js), 구성원 사진(mates.js), 표지 사진(coverpic.js), 폴라로이드(polaroid.js)가 함께 써요.
   x, y(0~100)는 object-position, zoom(100~300)은 크기예요. 돌리거나 뒤집었을 때만 새 그림(pic)을 함께 보관해요.
   움직이는 동안에는 쪽이나 3D 표지를 다시 그리지 않고 맨 위의 그림만 움직여요. 작은 사진은 손가락으로 맞추기 쉽게 그 자리에서 크게 보여요 */
const FIT_MAX=300,FIT_SMALL=90,fitBox=document.createElement('div'),fitBar=document.createElement('div')
fitBox.id='fit';fitBar.id='fitBar';fitBox.hidden=fitBar.hidden=true;fitBox.tabIndex=0;fitBox.setAttribute('role','group');fitBox.setAttribute('aria-label','고른 사진. 화살표로 옮기고 더하기와 빼기로 크기를 바꿔요')
fitBox.innerHTML='<img class=ghost alt="" draggable=false><div class=win><img alt="" draggable=false></div><i>⤡</i>';document.body.append(fitBox,fitBar)
let fit=null,fitJob=0
const fitLim=(v,a,b)=>Math.min(b,Math.max(a,v)),fitIcon=d=>'<svg viewBox="0 0 24 24" aria-hidden=true>'+d+'</svg>'
/* o: src, x, y, zoom, box() 화면에서의 자리 {x, y 가운데, w, h, r 기울기}, keep(v) 보관하기(못 하면 false), swap() 다른 사진 고르기, round, fixed 돌리지 않음, tone(g,w,h) 색감 */
async function openFit(o){
 endFit();const job=++fitJob,im=new Image();im.src=o.src;try{await im.decode()}catch{return toast('사진을 열지 못했어요. 다시 골라 주세요')}
 if(job!==fitJob||busy||ops.open||editor.open||!o.box())return
 fit={...o,im,touch:new Map(),act:null,dirty:false,turned:false};fitSkin()
 fitBar.innerHTML='<small>끌어서 옮기고, 두 손가락이나 ⤡ 로 크기를 바꿔요</small><div>'+(o.fixed?'':'<button type=button data-k=turn aria-label="옆으로 돌리기">'+fitIcon('<path d="M12 5a7.500 7.500 0 1 0 7.500 7.500M12 1.500 15.500 5 12 8.500"/>')+'</button><button type=button data-k=flip aria-label="좌우 뒤집기">'+fitIcon('<path d="M12 2v20M8.500 5H4v14h4.500M15.500 5H17M20 5v1.500M20 10v4M20 17.500V19M15.500 19H17"/>')+'</button>')+(o.swap?'<button type=button data-k=swap>사진 바꾸기</button>':'')+'<button type=button data-k=done class=primary>완료</button></div>'
 fitBox.classList.toggle('round',!!o.round);fitBox.hidden=fitBar.hidden=false;document.body.classList.add('fitting');fitPlace();fitBox.focus({preventScroll:true})
}
/* 맨 위에서 움직일 그림. 표지 사진은 표지와 같은 색감을 입혀요 */
function fitSkin(){const f=fit;let s=f.im.src;if(f.tone){const g=surface(f.im.naturalWidth,f.im.naturalHeight);g.drawImage(f.im,0,0);try{f.tone(g,g.canvas.width,g.canvas.height);s=g.canvas.toDataURL('image/jpeg',.85)}catch{}}for(const e of fitBox.querySelectorAll('img'))e.src=s}
function fitPlace(){
 const f=fit,b=f.box();if(!b)return endFit();const up=Math.max(1,FIT_SMALL/Math.min(b.w,b.h)),w=b.w*up,h=b.h*up,big=up>1.02;f.w=w;f.h=h;f.r=(big?0:b.r||0)*Math.PI/180;f.big=big
 f.cx=big?fitLim(b.x,w/2+14,innerWidth-w/2-14):b.x;f.cy=big?fitLim(b.y,h/2+14,innerHeight-h/2-120):b.y
 fitBox.classList.toggle('big',big);fitBox.style.cssText='left:'+(f.cx-w/2)+'px;top:'+(f.cy-h/2)+'px;width:'+w+'px;height:'+h+'px;rotate:'+f.r+'rad'
 const B=fitBar.getBoundingClientRect(),half=(Math.abs(w*Math.sin(f.r))+Math.abs(h*Math.cos(f.r)))/2,under=f.cy+half+24,over=f.cy-half-B.height-20
 fitBar.style.left=fitLim(f.cx-B.width/2,8,Math.max(8,innerWidth-B.width-8))+'px';fitBar.style.top=(under+B.height<innerHeight-8?under:over>8?over:innerHeight-B.height-8)+'px';fitDraw()
}
function fitSize(){const f=fit,k=Math.max(f.w/f.im.naturalWidth,f.h/f.im.naturalHeight)*f.zoom/100;return [f.im.naturalWidth*k,f.im.naturalHeight*k]}
function fitDraw(){const f=fit,[W,H]=fitSize(),L=(f.w-W)*f.x/100,T=(f.h-H)*f.y/100;for(const e of fitBox.querySelectorAll('img')){e.style.width=W+'px';e.style.height=H+'px';e.style.transform='translate('+L+'px,'+T+'px)'}}
/* (px, py) 아래에 있던 사진의 점이 (qx, qy)로 오게 하면서 크기를 z 로 바꿔요. 자리는 액자의 왼쪽 위에서 잰 거리 */
function fitTo(from,z,p,q){
 const f=fit;f.zoom=from.zoom;const [A,B]=fitSize(),l=(f.w-A)*from.x/100,t=(f.h-B)*from.y/100;f.zoom=fitLim(z,100,FIT_MAX);const [W,H]=fitSize(),k=W/A
 const at=(pos,room,was)=>room<.5?was:fitLim(-pos/room*100,0,100);f.x=at(q[0]-(p[0]-l)*k,W-f.w,from.x);f.y=at(q[1]-(p[1]-t)*k,H-f.h,from.y);f.dirty=true;fitDraw()
}
const fitWas=()=>({x:fit.x,y:fit.y,zoom:fit.zoom})
/* 보관하고, 진짜 사진이 다시 그려진 다음에 맨 위의 그림을 감춰요 */
async function fitKeep(){
 const f=fit;clearTimeout(f?.later);if(!f?.dirty)return;f.dirty=false;const n=f.turn=(f.turn||0)+1,v={x:Math.round(f.x*10)/10,y:Math.round(f.y*10)/10,zoom:Math.round(f.zoom*10)/10};if(f.turned)v.pic=f.im.src
 if(await f.keep(v)===false)toast('이 기기에 저장할 자리가 부족해서 지금만 보여요')
 await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));if(fit===f&&f.turn===n&&!f.touch.size&&!f.dirty)fitBox.classList.remove('live')
}
function fitSoon(){fitBox.classList.add('live');clearTimeout(fit.later);fit.later=setTimeout(fitKeep,350)}
function endFit(){fitJob++;if(!fit)return;fitKeep();fit=null;fitBox.hidden=fitBar.hidden=true;fitBox.classList.remove('live','held');document.body.classList.remove('fitting')}
async function fitRedraw(turn){
 const f=fit;if(f.working)return;f.working=true;const w=f.im.naturalWidth,h=f.im.naturalHeight,g=surface(turn?h:w,turn?w:h);if(turn){g.translate(h,0);g.rotate(Math.PI/2)}else{g.translate(w,0);g.scale(-1,1)}g.drawImage(f.im,0,0)
 const im=new Image();im.src=g.canvas.toDataURL('image/jpeg',.85);await im.decode();f.working=false;if(fit!==f)return
 f.im=im;[f.x,f.y]=turn?[100-f.y,f.x]:[100-f.x,f.y];f.turned=f.dirty=true;fitSkin();fitDraw();fitBox.classList.add('live');fitKeep()
}
fitBar.onclick=e=>{const k=e.target.closest('[data-k]')?.dataset.k;if(!k||!fit)return;if(k==='done')return endFit();if(k==='swap'){const s=fit.swap;endFit();return s()}fitRedraw(k==='turn')}
{
 /* 화면의 점을 기울어진 액자 안의 자리로 */
 const spot=e=>{const f=fit,x=e.clientX-f.cx,y=e.clientY-f.cy,c=Math.cos(-f.r),s=Math.sin(-f.r);return [x*c-y*s+f.w/2,x*s+y*c+f.h/2]}
 const pair=()=>{const [a,b]=[...fit.touch.values()];return {d:Math.hypot(a[0]-b[0],a[1]-b[1]),m:[(a[0]+b[0])/2,(a[1]+b[1])/2]}}
 const start=()=>{const f=fit,L=[...f.touch.values()];f.act=!L.length?null:L.length>1?{kind:'two',...pair(),was:fitWas()}:{kind:'move',p:L[0],was:fitWas()}}
 let skip=false
 addEventListener('pointerdown',e=>{
  skip=false;const f=fit;if(!f||ops.open)return;if(e.target.closest?.('#fitBar'))return e.stopImmediatePropagation()
  const p=spot(e),m=16,grip=e.target.closest?.('#fit i'),on=grip||f.touch.size||p[0]>-m&&p[1]>-m&&p[0]<f.w+m&&p[1]<f.h+m
  if(!on){const stage=e.target.closest?.('#stage');endFit();if(!stage)return;e.stopImmediatePropagation()   // 빈 곳을 누르면 끝내고, 다른 사진을 누르면 그 사진으로 넘어가요
   skip=decoOn||!(closedNow()?cpHit({detail:1,clientX:e.clientX,clientY:e.clientY})>=0:e.target.closest('.fitPhoto,.mate'));return}
  e.stopImmediatePropagation();e.preventDefault();if(e.button||f.touch.size>1)return;skip=true;try{fitBox.setPointerCapture(e.pointerId)}catch{}
  f.touch.set(e.pointerId,p);if(grip){const c=[f.w/2,f.h/2];f.act={kind:'grip',c,d:Math.hypot(p[0]-c[0],p[1]-c[1]),was:fitWas()}}else start();fitBox.classList.add('live','held')
 },true)
 addEventListener('pointermove',e=>{const f=fit;if(!f)return;if(!f.touch.has(e.pointerId)){if(f.touch.size)e.stopImmediatePropagation();return}e.stopImmediatePropagation();const p=spot(e),a=f.act;f.touch.set(e.pointerId,p)
  if(a.kind==='move')fitTo(a.was,a.was.zoom,a.p,p);else if(a.kind==='two'){const t=pair();fitTo(a.was,a.was.zoom*t.d/Math.max(8,a.d),a.m,t.m)}else fitTo(a.was,a.was.zoom*Math.hypot(p[0]-a.c[0],p[1]-a.c[1])/Math.max(8,a.d),a.c,a.c)},true)
 const up=e=>{const f=fit;if(!f?.touch.delete(e.pointerId))return;e.stopImmediatePropagation();start();if(f.touch.size)return;fitBox.classList.remove('held');f.dirty?fitKeep():fitBox.classList.remove('live')}
 addEventListener('pointerup',up,true);addEventListener('pointercancel',up,true)
 addEventListener('click',e=>{if(!skip||!e.detail)return;skip=false;if(e.target.closest?.('#stage,#fit')){e.stopImmediatePropagation();e.preventDefault()}},true)
 addEventListener('wheel',e=>{const f=fit;if(!f||!e.target.closest?.('#fit'))return;e.preventDefault();e.stopImmediatePropagation();const p=spot(e);fitTo(fitWas(),f.zoom*Math.exp(-fitLim(e.deltaY,-120,120)/500),p,p);fitSoon()},{passive:false,capture:true})
 addEventListener('keydown',e=>{const f=fit;if(!f||ops.open)return;const m={ArrowLeft:[-8,0],ArrowRight:[8,0],ArrowUp:[0,-8],ArrowDown:[0,8]}[e.key],q={'+':1.1,'=':1.1,'-':1/1.1}[e.key],c=[f.w/2,f.h/2]
  e.stopImmediatePropagation();if(e.key==='Escape'||e.key==='Enter'&&!e.target.closest('#fitBar')){e.preventDefault();return endFit()}if(!m&&!q)return;e.preventDefault();fitTo(fitWas(),f.zoom*(q||1),c,m?[c[0]+m[0],c[1]+m[1]]:c);fitSoon()},true)
 addEventListener('resize',()=>setTimeout(()=>fit&&fitPlace()))
}
/* 쪽에 있는 사진(el)이 화면에서 차지하는 자리. 종이에 비스듬히 붙은 만큼 기울기도 재요 */
function fitSpot(el){
 if(!el?.clientWidth)return null;const r=el.getBoundingClientRect();let t=0
 for(let e=el;e&&e!==pages;e=e.parentElement){const c=getComputedStyle(e);if(c.transform!=='none'){const m=new DOMMatrix(c.transform);t+=Math.atan2(m.b,m.a)*180/Math.PI}}
 const q=t*Math.PI/180,s=r.width/(el.clientWidth*Math.abs(Math.cos(q))+el.clientHeight*Math.abs(Math.sin(q)))
 return {x:r.x+r.width/2,y:r.y+r.height/2,w:el.clientWidth*s,h:el.clientHeight*s,r:t}}
