/* 가름끈. 책등 위에서 내려오는 비단 끈이에요. 잡고 흔들 수 있고, 놓은 쪽에 끼워져서 다음에 바로 찾아가요.
   - 끼워 둔 쪽: 끈이 책등을 따라 길게 놓여요. 맨 아래쪽을 누르면 수첩을 덮어요
   - 다른 쪽: 아래에 끝만 나와 있어요 (컴퓨터에서는 아래 단추에 가리지 않게 왼쪽으로). 누르면 끼워 둔 쪽으로 가고, 위로 잡아당기면 끈이 빠져나와 이 쪽에 끼워져요
   - 끈을 잡은 채 다른 손가락으로 쪽을 넘겨도 돼요
   끼운 자리는 이 기기에만 기억해요 (tn-diary-mark). 숫자는 수첩 단위(쪽 너비 500)예요 */
const cord={held:null,full:false,P:[],seg:0,mark:{n:-1,r:1},key:'',on:0,at:0,rest:0,trip:0,rang:0}
const CN=20
ribbon.innerHTML='<path class=shade /><path class=silk /><path class=sheen /><path class=tail /><path class=grab />'
const [cShade,cSilk,cSheen,cTail,cGrab]=ribbon.children
const cordTop=()=>cord.full?[500,-5]:[mobile?500:150,PH-4],cordLong=()=>cord.full?PH+66:72
function resetMark(){cord.mark={n:-1,r:1};cord.held=null;cord.key=''
 try{const m=VM.key&&JSON.parse(localStorage.getItem('tn-diary-mark:'+VM.key));if(Array.isArray(m)&&Number.isInteger(m[0])&&m[0]>=-1&&m[0]<=3)cord.mark={n:m[0],r:m[1]?1:0}}catch{}}
function layCord(full){
 cord.full=full;cord.seg=cordLong()/(CN-1);const [x,y]=cordTop();cord.P=Array.from({length:CN},(_,i)=>{const X=x+Math.sin(i/CN*5)*(full?3:1.5),Y=y+i*cord.seg;return [X,Y,X,Y]});drawCord()}
/* 쪽이나 화면 크기가 바뀔 때마다 layout()이 불러요 */
function cordSync(){
 const here=idx===cord.mark.n;ribbon.setAttribute('aria-label',here?'가름끈을 끼워 둔 쪽이에요. 누르면 수첩을 덮어요':'가름끈을 끼워 둔 쪽으로 가기')
 if(cord.held||closedNow())return
 const key=[here,PH,mobile].join();if(cord.key===key)return;const was=cord.key;cord.key=key;layCord(here);if(was&&here&&!calm()){for(let i=1;i<CN;i++)cord.P[i][2]-=i/CN*3.2;wakeCord()}
}
function drawCord(){
 const P=cord.P,f=v=>v.toFixed(1);let d='M'+f(P[0][0])+' '+f(P[0][1])
 for(let i=1;i<CN-2;i++)d+='Q'+f(P[i][0])+' '+f(P[i][1])+' '+f((P[i][0]+P[i+1][0])/2)+' '+f((P[i][1]+P[i+1][1])/2)
 const a=P[CN-3],b=P[CN-1];d+='L'+f(P[CN-2][0])+' '+f(P[CN-2][1])
 for(const e of [cShade,cSilk,cSheen,cGrab])e.setAttribute('d',d+(e===cGrab?'L'+f(b[0])+' '+f(b[1]):''))
 /* 제비꼬리로 자른 끝 */
 const n=Math.hypot(b[0]-a[0],b[1]-a[1])||1,u=(b[0]-a[0])/n,v=(b[1]-a[1])/n,q=P[CN-2],at=(l,w)=>f(q[0]+u*l-v*w)+' '+f(q[1]+v*l+u*w),L=cord.full?26:17
 cTail.setAttribute('d','M'+at(-1.5,-5.5)+'L'+at(-1.5,5.5)+'L'+at(L,6.5)+'L'+at(L-8,0)+'L'+at(L,-6.5)+'Z')
}
function cordStep(dt){
 const P=cord.P,[x,y]=cordTop(),h=cord.held,g=2600*dt*dt
 for(let i=1;i<CN;i++){const p=P[i],vx=(p[0]-p[2])*.976,vy=(p[1]-p[3])*.976;p[2]=p[0];p[3]=p[1];p[0]+=vx+g*.012;p[1]+=vy+g}
 for(let k=0;k<14;k++){
  P[0][0]=x;P[0][1]=y;if(h?.go){P[h.i][0]=h.X;P[h.i][1]=h.Y}
  for(let i=1;i<CN;i++){const a=P[i-1],b=P[i],dx=b[0]-a[0],dy=b[1]-a[1],n=Math.hypot(dx,dy)||1,c=(n-cord.seg)/n,A=i===1||h?.go&&h.i===i-1?0:.5,B=h?.go&&h.i===i?0:A?.5:1,w=A||B?1/(A+B):0;a[0]+=dx*c*A*w;a[1]+=dy*c*A*w;b[0]-=dx*c*B*w;b[1]-=dy*c*B*w}}
}
function wakeCord(){if(cord.on)return;cord.on=1;cord.rest=0;cord.at=performance.now();requestAnimationFrame(cordRun)}
function cordRun(now){
 const all=Math.min(.05,Math.max(.004,(now-cord.at)/1000)),n=Math.ceil(all/.0084);cord.at=now
 for(let i=0;i<n;i++)cordStep(all/n);drawCord()
 let move=0;for(const p of cord.P)move=Math.max(move,Math.hypot(p[0]-p[2],p[1]-p[3]));cord.rest=move<.05?cord.rest+1:0
 if(!cord.held&&(cord.rest>6||closedNow())){cord.on=0;return}
 requestAnimationFrame(cordRun)
}
/* 움직임을 줄이는 설정이면 흔들지 않고 곧바로 놓아요 */
const cordSettle=()=>{if(calm()){cord.on=0;layCord(cord.full)}else wakeCord()}
function pullOut(X,Y){                       // 아래로 나온 끝을 위로 당기면 끈이 통째로 빠져나와요
 cord.full=true;cord.seg=cordLong()/(CN-1);const h=cord.held;h.i=CN-3;cord.P.forEach((p,i)=>{const t=Math.min(1,i/h.i);p[0]=p[2]=500+(X-500)*t+Math.sin(t*3.1)*26;p[1]=p[3]=-5+(Y+5)*t});sfx('cord');h.out=true}
ribbon.addEventListener('pointerdown',e=>{
 if(cord.held||e.button||decoOn||closedNow()||book.classList.contains('turnCover'))return
 e.stopPropagation();e.preventDefault();ribbon.setPointerCapture(e.pointerId);const [X,Y]=kAt(e);let i=2,best=1e9;cord.P.forEach((p,j)=>{const d=Math.hypot(p[0]-X,p[1]-Y);if(j>1&&d<best){best=d;i=j}})
 cord.held={id:e.pointerId,i,sx:e.clientX,sy:e.clientY,X,Y,Y0:Y,go:false,out:false}
})
ribbon.addEventListener('pointermove',e=>{
 const h=cord.held;if(!h||h.id!==e.pointerId)return;e.stopPropagation()
 if(!h.go){if(Math.hypot(e.clientX-h.sx,e.clientY-h.sy)<6)return;h.go=true;sfx('cord',{v:.8});cord.trip=0}
 let [X,Y]=kAt(e);cord.trip+=Math.hypot(X-h.X,Y-h.Y);const now=performance.now();if(cord.trip>170&&now-cord.rang>330){cord.trip=0;cord.rang=now;sfx('cord',{v:.55,rate:1.1})}
 if(!cord.full&&Y<PH-34)pullOut(X,Y)
 /* 끈 길이보다 멀리는 못 가요 */
 const [ax,ay]=cordTop(),far=h.i*cord.seg*.995,d=Math.hypot(X-ax,Y-ay);if(d>far){X=ax+(X-ax)*far/d;Y=ay+(Y-ay)*far/d}
 h.X=X;h.Y=Y;if(calm()){for(let k=0;k<90;k++)cordStep(.008);drawCord()}else wakeCord()
})
function cordTap(){if(busy)return;if(idx===cord.mark.n)return toggle();sfx('cord');go(cord.mark.n,mobile?cord.mark.r:cord.mark.n===-1?1:0)}
/* 톡 누르기: 맨 아래쪽은 덮기나 찾아가기. 휴대폰에서는 책등이 쪽의 가장자리라서, 다른 곳을 누르면 쪽을 넘겨요 */
function dropCord(e,cancel){
 const h=cord.held;if(!h||h.id!==e.pointerId)return;cord.held=null
 if(!h.go){if(cancel)return;if(!cord.full||h.Y0>PH-70)return cordTap();if(mobile)return step(side?-1:1);sfx('cord',{v:.7});for(let i=1;i<CN;i++)cord.P[i][2]+=Math.sin(i/CN*pi)*5;return cordSettle()}
 if(cord.full&&(cord.mark.n!==idx||h.out)&&!cancel){cord.mark={n:idx,r:side};try{if(VM.key)localStorage.setItem('tn-diary-mark:'+VM.key,JSON.stringify([idx,side]))}catch{};toast('이 쪽에 가름끈을 끼웠어요')}
 if(cord.full)sfx('tuck',{at:.12});const here=idx===cord.mark.n;if(here!==cord.full){cord.key='';return cordSync()}
 cord.key=[here,PH,mobile].join();cordSync();cordSettle()
}
ribbon.addEventListener('pointerup',e=>{e.stopPropagation();dropCord(e)});ribbon.addEventListener('pointercancel',e=>dropCord(e,true));ribbon.addEventListener('lostpointercapture',e=>dropCord(e,true))
/* 손가락으로 끈을 끄는 동안 화면이 함께 밀리지 않게 */
ribbon.addEventListener('touchstart',e=>{if(cord.held||!closedNow())e.preventDefault()},{passive:false})
ribbon.addEventListener('click',e=>e.stopPropagation())
ribbon.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();cordTap()}})
