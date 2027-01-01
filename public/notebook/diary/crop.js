/* 사진 맞추기: 사진 위의 틀을 손가락으로 끌어 옮기고, 모서리를 끌거나 두 손가락으로 벌려 크기를 바꿔요.
   단체사진과 내 사진(roles.js), 구성원 사진(mates.js), 표지 사진(coverpic.js), 폴라로이드(polaroid.js)가 함께 써요.
   자리는 예전 막대와 같은 숫자로 돌려줘요: zoom(100~300)은 크기, x와 y(0~100)는 object-position 과 같은 뜻이에요.
   그래서 전에 맞춰 둔 사진도 그 자리에서 시작해요. 돌리거나 뒤집었을 때만 새 그림(pic)을 함께 돌려줘요 */
const CROP_MAX=3,cropBox=document.createElement('dialog');cropBox.id='cropBox';document.body.append(cropBox)
let cropNow=null
const cropIcon=d=>'<svg viewBox="0 0 24 24" aria-hidden=true>'+d+'</svg>'
/* src 그림, ratio 가로÷세로, round 동그란 틀, fixed 돌리기와 뒤집기 없음. 그만두면 null */
async function cropPhoto({src,x=50,y=50,zoom=100,ratio=1,round=false,fixed=false}){
 const im=new Image();im.src=src;await im.decode();if(cropNow){const o=cropNow;cropNow=null;o.end(null)}if(cropBox.open)cropBox.close()
 cropBox.setAttribute('aria-label','사진 위치와 크기 맞추기')
 cropBox.innerHTML='<div class=cropTop><button type=button data-k=back aria-label="그만두기">'+cropIcon('<path d="M20 12H5M11 5l-7 7 7 7"/>')+'</button><span></span>'
  +(fixed?'':'<button type=button data-k=turn aria-label="옆으로 돌리기">'+cropIcon('<path d="M12 5a7.500 7.500 0 1 0 7.500 7.500M12 1.500 15.500 5 12 8.500"/>')+'</button><button type=button data-k=flip aria-label="좌우 뒤집기">'+cropIcon('<path d="M12 2v20M8.500 5H4v14h4.500M15.500 5H17M20 5v1.500M20 10v4M20 17.500V19M15.500 19H17"/>')+'</button>')
  +'<button type=button data-k=done>자르기</button></div><div class=cropArea><div class=cropPic><canvas></canvas><div class="cropFrame'+(round?' round':'')+'" tabindex=0 role=group aria-label="보이는 자리. 화살표로 옮기고 더하기와 빼기로 크기를 바꿔요"><i></i><i></i><i></i><i></i></div></div></div><p>틀을 끌어 옮기고, 모서리를 끌거나 두 손가락으로 크기를 바꿔요.</p>'
 const cv=cropBox.querySelector('canvas'),g=cv.getContext('2d');cv.width=im.naturalWidth;cv.height=im.naturalHeight;g.drawImage(im,0,0)
 const big=()=>Math.min(cv.width,cv.height*ratio),w=big()/Math.min(CROP_MAX,Math.max(1,zoom/100)),h=w/ratio
 const o=cropNow={cv,ratio,big,w,x:(cv.width-w)*x/100+w/2,y:(cv.height-h)*y/100+h/2,turned:false,touch:new Map(),act:null}   // x, y 틀의 가운데, w 틀의 너비 (모두 사진의 점 기준)
 cropBox.showModal();cropLay();cropBox.querySelector('.cropFrame').focus({preventScroll:true})
 return new Promise(r=>o.end=r)
}
const cropLim=(v,a,b)=>Math.min(b,Math.max(a,v))
function cropShow(){
 const o=cropNow,{cv}=o;o.w=cropLim(o.w,o.big()/CROP_MAX,o.big());const h=o.w/o.ratio;o.x=cropLim(o.x,o.w/2,cv.width-o.w/2);o.y=cropLim(o.y,h/2,cv.height-h/2)
 cropBox.querySelector('.cropFrame').style.cssText='left:'+(o.x-o.w/2)*o.k+'px;top:'+(o.y-h/2)*o.k+'px;width:'+o.w*o.k+'px;height:'+h*o.k+'px'
}
/* 사진 전체가 보이게 놓아요. k 는 사진 한 점이 화면에서 차지하는 크기 */
function cropLay(){const o=cropNow,a=cropBox.querySelector('.cropArea'),p=cropBox.querySelector('.cropPic');o.k=Math.min((a.clientWidth-24)/o.cv.width,(a.clientHeight-24)/o.cv.height);p.style.width=o.cv.width*o.k+'px';p.style.height=o.cv.height*o.k+'px';cropShow()}
function cropRedraw(W,H,f){const o=cropNow,c=document.createElement('canvas');c.width=o.cv.width;c.height=o.cv.height;c.getContext('2d').drawImage(o.cv,0,0);o.cv.width=W;o.cv.height=H;const g=o.cv.getContext('2d');f(g);g.drawImage(c,0,0);g.setTransform(1,0,0,1,0,0);o.turned=true}
function cropTurn(){const o=cropNow,z=o.big()/o.w,H=o.cv.height;cropRedraw(H,o.cv.width,g=>{g.translate(H,0);g.rotate(Math.PI/2)});[o.x,o.y]=[H-o.y,o.x];o.w=o.big()/z;cropLay()}
function cropFlip(){const o=cropNow,W=o.cv.width;cropRedraw(W,o.cv.height,g=>{g.translate(W,0);g.scale(-1,1)});o.x=W-o.x;cropShow()}
function cropDone(){
 const o=cropNow,h=o.w/o.ratio,at=(c,s,all)=>all-s<.5?50:Math.round(cropLim((c-s/2)/(all-s)*100,0,100)*10)/10
 const r={x:at(o.x,o.w,o.cv.width),y:at(o.y,h,o.cv.height),zoom:Math.round(o.big()/o.w*1000)/10};if(o.turned)r.pic=o.cv.toDataURL('image/jpeg',.85)
 cropNow=null;cropBox.close();o.end(r)
}
/* 뒤로 가기, Esc, 화살표로 닫으면 바꾸지 않아요 */
cropBox.addEventListener('close',()=>{if(cropBox.open)return;const o=cropNow;cropNow=null;cropBox.innerHTML='';o?.end(null)})
cropBox.addEventListener('click',e=>{const k=e.target.closest('[data-k]')?.dataset.k;if(!k||!cropNow)return;({back:()=>cropBox.close(),turn:cropTurn,flip:cropFlip,done:cropDone})[k]()})
{
 const spot=e=>{const r=cropBox.querySelector('.cropPic').getBoundingClientRect();return [(e.clientX-r.left)/cropNow.k,(e.clientY-r.top)/cropNow.k]}
 const pair=o=>{const [a,b]=[...o.touch.values()];return {d:Math.hypot(a[0]-b[0],a[1]-b[1]),x:(a[0]+b[0])/2,y:(a[1]+b[1])/2}}
 const start=(o,e,tap)=>{   // 모서리 가까이를 잡으면 크기, 다른 곳은 옮기기
  if(o.touch.size===2){o.act={kind:'two',...pair(o),w:o.w,cx:o.x,cy:o.y};return}
  const p=[...o.touch.values()][0],h=o.w/o.ratio,near=Math.min(30,Math.min(o.w,h)*o.k*.36)/o.k;if(!p){o.act=null;return}
  for(const sx of [-1,1])for(const sy of [-1,1]){const X=o.x+sx*o.w/2,Y=o.y+sy*h/2,dx=p[0]-X,dy=p[1]-Y,out=30/o.k;if((dx*sx>0?dx*sx<out:-dx*sx<near)&&(dy*sy>0?dy*sy<out:-dy*sy<near)){o.act={kind:'corner',sx,sy,ax:X-sx*o.w,ay:Y-sy*h,dx,dy};return}}
  o.act={kind:'move',px:p[0],py:p[1],cx:o.x,cy:o.y,tap:tap&&(Math.abs(p[0]-o.x)>o.w/2||Math.abs(p[1]-o.y)>h/2)}
 }
 cropBox.addEventListener('pointerdown',e=>{const o=cropNow,a=e.target.closest('.cropArea');if(!o||!a||e.button||o.touch.size>1)return;a.setPointerCapture(e.pointerId);o.touch.set(e.pointerId,spot(e));start(o,e,o.touch.size===1);cropBox.classList.add('held')})
 cropBox.addEventListener('pointermove',e=>{const o=cropNow;if(!o?.touch.has(e.pointerId)||!o.act)return;const p=spot(e),c=o.act;o.touch.set(e.pointerId,p)
  if(c.kind==='two'){const t=pair(o);o.w=c.w*t.d/Math.max(1,c.d);o.x=c.cx+t.x-c.x;o.y=c.cy+t.y-c.y}
  else if(c.kind==='move'){if(c.tap&&Math.hypot(p[0]-c.px,p[1]-c.py)*o.k<7)return;c.tap=false;o.x=c.cx+p[0]-c.px;o.y=c.cy+p[1]-c.py}
  else{   // 맞은편 모서리는 그대로 두고, 사진 밖으로 나가지 않게
   const W=(p[0]-c.dx-c.ax)*c.sx,H=(p[1]-c.dy-c.ay)*c.sy,room=Math.min(c.sx>0?o.cv.width-c.ax:c.ax,(c.sy>0?o.cv.height-c.ay:c.ay)*o.ratio);o.w=cropLim((W+H*o.ratio)/2,o.big()/CROP_MAX,Math.min(room,o.big()));o.x=c.ax+c.sx*o.w/2;o.y=c.ay+c.sy*o.w/o.ratio/2}
  cropShow()})
 const up=e=>{const o=cropNow;if(!o?.touch.delete(e.pointerId))return;if(o.act?.tap&&e.type==='pointerup'){o.x=o.act.px;o.y=o.act.py;cropShow()}start(o,e,false);if(!o.touch.size)cropBox.classList.remove('held')}   // 틀 밖을 톡 누르면 틀이 그리로 와요
 cropBox.addEventListener('pointerup',up);cropBox.addEventListener('pointercancel',up)
 cropBox.addEventListener('wheel',e=>{const o=cropNow;if(!o||!e.target.closest('.cropArea'))return;e.preventDefault();o.w=cropLim(o.w*Math.exp(-cropLim(e.deltaY,-120,120)/600),o.big()/CROP_MAX,o.big());cropShow()},{passive:false})
 cropBox.addEventListener('keydown',e=>{e.stopPropagation();const o=cropNow;if(!o||!e.target.closest('.cropFrame'))return;const s=8/o.k,m={ArrowLeft:[-s,0],ArrowRight:[s,0],ArrowUp:[0,-s],ArrowDown:[0,s]}[e.key],q={'+':1.08,'=':1.08,'-':1/1.08}[e.key]
  if(e.key==='Enter'){e.preventDefault();return cropDone()}if(!m&&!q)return;e.preventDefault();if(m){o.x+=m[0];o.y+=m[1]}else o.w*=q;cropShow()})
 addEventListener('resize',()=>cropNow&&cropLay())
}
