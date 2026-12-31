/* 표지 장식 '지퍼': 가죽 성경책 커버처럼 지퍼가 책등을 뺀 세 변(아래, 오른쪽, 위)을 둘러요. 가운데 끈은 없어요.
   손잡이(또는 거기 달린 키링)를 잡고 가장자리를 따라 끌면 이가 하나씩 벌어지고, 끝까지 열면 수첩이 펼쳐져요.
   중간에 놓으면 그 자리에 멈춰요. 표지나 '수첩 펼치기'를 누르면 저절로 끝까지 열리고, 덮으면 저절로 잠겨요.
   zip.z: 열린 정도 0~1. 자리는 표지 왼쪽 위가 (0,0)인 520×690 기준, s 는 아래 왼쪽에서 가장자리를 따라간 길이예요 */
const zip={z:0,run:0,job:0,held:null,skip:false,lean:0,drawn:'',theme:-1,hum:null,bz:0,n:0}
const ZW=520,ZH=690,ZR=40,ZO=14,ZA=12,Zr=ZR+ZO,ZL1=ZW+ZO-Zr-ZA,ZQ=Zr*Math.PI/2,ZL2=ZH+2*ZO-2*Zr,ZN=2*ZL1+2*ZQ+ZL2,ZS=[70,ZN-20]
const zipS=()=>ZS[0]+(ZS[1]-ZS[0])*zip.z
/* s 만큼 간 자리. off: 표지 가장자리에서 바깥으로 얼마나 (가운데는 ZO). [x, y, 나아가는 방향] */
function zipAt(s,off=ZO){
 const r=ZR+off,x1=ZW+off,y1=ZH+off,k=Math.PI/2
 if(s<ZL1)return [ZA+s,y1,0];s-=ZL1
 if(s<ZQ){const a=s/Zr;return [x1-r+r*Math.sin(a),y1-r+r*Math.cos(a),-a]}s-=ZQ
 if(s<ZL2)return [x1,ZH+ZO-Zr-s,-k];s-=ZL2
 if(s<ZQ){const a=s/Zr;return [x1-r+r*Math.cos(a),-off+r-r*Math.sin(a),-k-a]}s-=ZQ
 return [x1-r-s,-off,-2*k]
}
/* 손가락에서 가장 가까운 자리. 모퉁이에서 건너뛰지 않게 지금 자리의 앞뒤에서만 찾아요 */
function zipNear(x,y,from,wide=260){let best=1e9,at=from;for(let s=Math.max(ZS[0],from-wide);s<=Math.min(ZS[1],from+wide);s+=2){const p=zipAt(s),d=Math.hypot(p[0]-x,p[1]-y);if(d<best){best=d;at=s}}return at}

/* ---------- 그림 ---------- 닫힌 띠(shut)와 벌어진 두 줄(rows)은 한 번만 그려 두고, 어디까지 보일지만 바꿔요 */
const zipSet=group(flap);sets.push(zipSet)
cards.push(card(zipSet,232,236,286,282,.09,18,'note'),card(zipSet,372,390,152,172,-.14,24,'main',1))
const zipG=group(scene),zipCut={value:0},PX=60,PY=60
function zipFilm(w,h,z,dir){
 const g=surface(w*2,h*2),m=add(zipG,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex(g),transparent:true,depthWrite:false,toneMapped:false}),500-PX+w/2,-18-PY+h/2,z);m.castShadow=m.receiveShadow=m.frustumCulled=false
 /* 가장자리를 따라간 길이를 셈해서 손잡이 앞쪽(dir 1)이나 뒤쪽(-1)만 보여요 */
 if(dir)m.material.customProgramCacheKey=()=>'zip'+dir   // 앞뒤가 같은 셈을 나눠 쓰지 않게
 if(dir)m.material.onBeforeCompile=sh=>{sh.uniforms.uCut=zipCut
  sh.vertexShader='varying vec2 zp;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nzp=vec2(position.x+'+(w/2-PX).toFixed(1)+',-position.y+'+(h/2-PY).toFixed(1)+');')
  const n=v=>v.toFixed(3),cx=ZW+ZO-Zr,cy=ZH+ZO-Zr,ty=-ZO+Zr
  sh.fragmentShader='varying vec2 zp;uniform float uCut;\n'+sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   float zs;
   if(zp.y>${n(cy)}){ zs = zp.x<${n(cx)} ? zp.x-${n(ZA)} : ${n(ZL1)}+${n(Zr)}*atan(zp.x-${n(cx)},zp.y-${n(cy)}); }
   else if(zp.y>${n(ty)}) zs=${n(ZL1+ZQ)}+${n(cy)}-zp.y;
   else zs = zp.x>${n(cx)} ? ${n(ZL1+ZQ+ZL2)}+${n(Zr)}*atan(${n(ty)}-zp.y,zp.x-${n(cx)}) : ${n(ZL1+2*ZQ+ZL2)}+${n(cx)}-zp.x;
   if(${dir>0?'zs<uCut && zs>'+n(ZS[0]-14):'zs>uCut-116. || zs<'+n(ZS[0]-14)}) discard;`)}
 return {g,m}
}
/* 손잡이와 키링의 높이. 윗변에서는 들린 표지 위로 늘어져서 그만큼 띄워요 */
const zipTop=()=>soft(clamp((zipS()-ZL1-ZQ-ZL2*.6)/(ZL2*.4)))*Math.sin(zipLift())*ZW
let zShut=null,zRows,zWedge,zPull
const ZD=300
const zipWalk=(g,off,a=0,b=ZN)=>{g.beginPath();for(let s=a;s<b;s+=2){const p=zipAt(s,off);g.lineTo(p[0],p[1])}}
function zipTooth(g,[x,y,a],w,h,c){g.save();g.translate(x,y);g.rotate(a);g.fillStyle='#4d3513';g.fillRect(-w/2+.5,-h/2+.6,w,h);g.fillStyle=c;g.fillRect(-w/2,-h/2,w,h);g.fillStyle='#fff3cf';g.fillRect(-w/2,-h/2,w,1.1);g.restore()}
function zipTape(g,P,wd){g.beginPath();P.forEach(p=>g.lineTo(p[0],p[1]));g.lineWidth=wd;g.strokeStyle='#3a2415';g.lineJoin='round';g.lineCap='butt';g.shadowColor='#1c0e0888';g.shadowBlur=7;g.shadowOffsetY=3;g.stroke();g.shadowColor='transparent';g.shadowOffsetY=0}
const ZT=3.7,zOut=u=>ZO+8*u,zIn=u=>ZO-12*u   // u: 벌어진 정도
/* 표지 색이 바뀌면 띠도 다시 물들여요 (drawPad 가 불러요) */
function zipDye(theme){
 zip.theme=theme;zip.drawn='';if(!zipOn())return
 if(!zShut){zShut=zipFilm(700,850,25,1);zRows=zipFilm(700,850,25.5,-1);zWedge=zipFilm(ZD,ZD,26,0);zPull=zipFilm(ZD,ZD,64,0);zPull.m.renderOrder=6}
 let g=zShut.g;const own=g=>{g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,1400,1700);g.setTransform(2,0,0,2,PX*2,PY*2);g.lineJoin='round'}
 own(g);g.lineCap='round'
 g.save();g.shadowColor='#1c0e0890';g.shadowBlur=16;g.shadowOffsetX=6;g.shadowOffsetY=10;zipWalk(g,ZO);g.lineWidth=34;g.strokeStyle=colors[theme];g.stroke();g.restore()
 zipWalk(g,ZO);g.strokeStyle='#0000002e';g.lineWidth=34;g.stroke();zipWalk(g,ZO*2+1);g.lineWidth=1.4;g.strokeStyle='#ffdcb050';g.stroke()
 zipWalk(g,ZO);g.lineWidth=15;g.strokeStyle='#3a2415';g.stroke();g.setLineDash([.8,1.6]);g.strokeStyle='#ffffff12';g.stroke();g.setLineDash([]);zipWalk(g,1);g.lineWidth=6;g.strokeStyle='#1408037a';g.stroke()
 for(let s=2,k=0;s<ZN;s+=ZT,k++)zipTooth(g,zipAt(s,ZO+(k%2?1.3:-1.3)),2.7,5.6,k%2?'#e2b966':'#c4954a')
 g=zRows.g;own(g)
 for(const f of [zOut,zIn]){const P=[];for(let s=0;s<ZN;s+=ZT*2)P.push(zipAt(s,f(1)));zipTape(g,P,f===zOut?9:8);for(const p of P)zipTooth(g,p,3,5,'#dcb15e')}
 zShut.m.material.map.needsUpdate=zRows.m.material.map.needsUpdate=true
}
/* 손잡이 자리의 V자로 벌어지는 곳과 손잡이만 그때그때 그려요 */
function zipDraw(){
 if(!zipOn()||!zShut)return;const s=zipS(),key=[zip.z,zip.lean.toFixed(2),zip.theme].join();zipCut.value=s;if(zip.drawn===key)return;zip.drawn=key
 const at=zipAt(s),ox=at[0]-ZD/2,oy=at[1]-ZD/2;for(const f of [zWedge,zPull]){f.m.position.set(500+at[0],18-at[1],f.m.position.z);f.g.setTransform(1,0,0,1,0,0);f.g.clearRect(0,0,ZD*2,ZD*2);f.g.setTransform(2,0,0,2,-ox*2,-oy*2);f.m.material.map.needsUpdate=true}zPull.m.position.z=64+zipTop()
 let g=zWedge.g;const from=Math.max(ZS[0]-14,s-118)
 if(s-from>15)for(const f of [zOut,zIn]){const P=[],T1=[];for(let q=s;q>=from;q-=ZT){const u=Math.min(1,(s-q)/112,(q-ZS[0]+14)/26);T1.push(zipAt(q,f(soft(u))))}zipTape(g,T1,f===zOut?9:8);T1.forEach((p,k)=>k%2||zipTooth(g,p,3,5,'#dcb15e'))}
 g=zPull.g;const [x,y,a]=at,brass=g.createLinearGradient(-12,-12,12,50);brass.addColorStop(0,'#f3d58e');brass.addColorStop(.35,'#c9993f');brass.addColorStop(1,'#7c561d')
 g.save();g.translate(x,y);g.rotate(a);g.shadowColor='#1a0a04aa';g.shadowBlur=8;g.shadowOffsetX=3;g.shadowOffsetY=5;g.fillStyle=brass;g.beginPath();g.roundRect(-13,-10,26,20,6);g.fill();g.shadowColor='transparent';g.fillStyle='#fff6d540';g.beginPath();g.roundRect(-10,-7.5,20,5,3);g.fill();g.restore()
 g.save();g.translate(x,y+3);g.rotate(zip.lean);g.shadowColor='#1a0a0499';g.shadowBlur=9;g.shadowOffsetX=4;g.shadowOffsetY=6;g.fillStyle=brass;g.beginPath();g.moveTo(-6,0);g.lineTo(6,0);g.lineTo(9,44);g.quadraticCurveTo(9,53,0,53);g.quadraticCurveTo(-9,53,-9,44);g.closePath();g.moveTo(4.6,43);g.arc(0,43,4.6,0,7,true);g.fill('evenodd');g.shadowColor='transparent';g.fillStyle='#7c561d';g.beginPath();g.roundRect(-3,9,6,20,3);g.fill();g.restore()
}
/* 표지를 여닫는 정도(p)에 맞춰 보이기. scene.js 의 pose 가 불러요 */
const zipLift=()=>zipOn()?.2*Math.min(1,zip.z*2.2):0
function zipPose(p){const o=1-soft(clamp((p-.06)/.2));zipG.visible=zipOn()&&!!zShut&&p<.26;if(!zipG.visible)return;zipDraw();for(const f of [zShut,zRows,zWedge,zPull])f.m.material.opacity=o}
/* 끈이 없으니 키링은 손잡이에 달려요. 펼친 동안에는 수첩 오른쪽 아래로 늘어뜨려요 */
function zipHang(v){
 prevCord='';fountain.visible=loop.visible=false;charms.position.set(0,0,0);charms.rotation.z=0
 const [x,y]=zipAt(zipS()),t=soft(v),l=zip.lean,small=mobile?.52:.62,X=blend(x-Math.sin(l)*46,400,t),Y=blend(y-18+3+Math.cos(l)*43,PH+17+(mobile&&!penRoom?500:0),t),p=cvec(X,Y,blend(74+zipTop(),21,t))
 kHang.scale.setScalar(blend(.82,small,t));hangAt(p);hung[0].position.copy(p);hung[0].rotation.z=0;hung[1].position.set(p.x,p.y-88,p.z);hung[1].rotation.z=0
}

/* ---------- 움직임, 소리, 진동 ---------- */
function zipPaint(){if(busy)return;const m=renderer.shadowMap;m.autoUpdate=false;pose(0,0);m.autoUpdate=true}
function zipReset(){zip.job++;zip.run=0;zip.held=null;zipHush();zip.lean=0;if(zip.z){zip.z=0;if(closedNow()&&!busy)zipPaint()}}
const zipHush=()=>{zip.hum?.stop();zip.hum=null}
/* 지나간 이의 수(n)와 빠르기(v: 1초에 지나간 길이)로 소리와 진동을 내요.
   천천히 끌면 하나씩 톡톡, 빨리 끌면 드르륵 이어져요 */
function zipFeel(now,v){
 const n=Math.floor(zipS()/12),d=Math.abs(n-zip.n);if(!d)return;zip.n=n;const rate=v/12
 if(rate<26)for(let i=0;i<Math.min(3,d);i++)sfx('tooth',{at:i*.016,v:.75+Math.random()*.35,rate:.9+Math.min(.3,rate*.012)})
 zip.hum||=sfxLoop('zipbed');zip.hum?.set(clamp((rate-14)/36)*.95,Math.min(2.3,Math.max(.55,rate/40)))
 const gap=rate>60?64:rate>26?48:34;if(now-zip.bz<gap)return;zip.bz=now;buzz(rate>60?[11,7,13,7,13]:rate>26?[12,12,12]:14)
}
/* 저절로 끝까지 가기 */
function zipRun(to,then){
 if(zip.run&&zip.to===to){if(then)zip.then=then;return}
 const job=++zip.job,from=zip.z,far=Math.abs(to-from);zip.held=null;zip.to=to;zip.then=then;zipHush()
 const end=()=>{zip.run=0;zip.lean=0;const f=zip.then;zip.then=null;f?.()}
 if(far<.002||calm()){if(far>.1)sfx('zip');zip.z=to;zipPaint();return end()}
 zip.run=1;const t0=performance.now(),dur=180+720*far;let last=t0,ls=zipS();zip.n=Math.floor(ls/12)
 const f=now=>{if(job!==zip.job)return zipHush();const u=clamp((now-t0)/dur);zip.z=blend(from,to,soft(u));zip.lean=Math.sin(u*pi)*(to>from?-.35:.35);const s=zipS();zipFeel(now,Math.abs(s-ls)/Math.max(.008,(now-last)/1000));ls=s;last=now;if(u===1)zip.lean=0;zipPaint();if(u<1)return requestAnimationFrame(f);zipHush();sfx('zipend');buzz(28);end()}
 requestAnimationFrame(f)
}
const zipXY=e=>{const [x,y]=kAt(e);return [x-500,y+18]}
/* 손잡이나 키링을 눌렀는지. 키링이면 'key' */
function onZip(e){
 if(!zipOn()||busy||decoOn||!closedNow()||ops.open||editor.open||!e.target.closest?.('#stage'))return ''
 const [x,y]=zipXY(e),[sx,sy]=zipAt(zipS()),near=Math.max(30,26/(book.getBoundingClientRect().width/1000))
 if(Math.abs(x-sx)<near&&y>sy-near&&y<sy+58)return 'pull'
 const b=kNow==='gem'?hung[0]:kBody;if(!(kNow==='gem'||kHang.visible))return '';const w=b.getWorldPosition(new T.Vector3()),kx=w.x-500,ky=18-w.y
 return Math.abs(x-kx)<near+8&&y>sy&&y<ky+100?'key':''
}
addEventListener('pointerdown',e=>{zip.skip=false;if(zip.held||e.button||!e.isPrimary)return;const what=onZip(e);if(!what)return
 e.stopImmediatePropagation();e.preventDefault();zip.job++;zip.run=0;zip.then=null;zip.skip=true;const [x,y]=zipXY(e),at=zipAt(zipS())
 zip.held={id:e.pointerId,what,dx:at[0]-x,dy:at[1]-y,x:e.clientX,y:e.clientY,s:zipS(),t:performance.now(),v:0,go:false};zip.n=Math.floor(zipS()/12);buzz(10);document.body.classList.add('grab');stage.setPointerCapture?.(e.pointerId)},true)
addEventListener('pointermove',e=>{const h=zip.held
 if(!h){if(e.pointerType==='mouse'&&!e.buttons&&zipOn()&&onZip(e))document.body.classList.add('overKey');return}
 if(h.id!==e.pointerId)return;e.stopImmediatePropagation()
 if(!h.go){if(Math.hypot(e.clientX-h.x,e.clientY-h.y)<5)return;h.go=true}
 /* 손가락이 가장자리에서 조금 벗어나도, 아주 빨리 쓸어도 따라와요. 잡은 곳과 손잡이의 어긋남은 끌수록 줄여요 */
 const [x,y]=zipXY(e),now=performance.now(),was=zipS();h.dx*=.985;h.dy*=.985;let s=was;for(let i=0;i<4;i++){const n=zipNear(x+h.dx,y+h.dy,s);if(n===s)break;s=n}const dt=Math.max(.006,(now-h.t)/1000);h.t=now;if(s===was)return
 h.v+=(Math.abs(s-was)/dt-h.v)*.5;zip.z=clamp((s-ZS[0])/(ZS[1]-ZS[0]));const q=zipAt(s),k=Math.max(-.5,Math.min(.5,(was-s)*Math.cos(q[2])*.02));zip.lean+=(k-zip.lean)*.4
 zipFeel(now,h.v);clearTimeout(zip.quiet);zip.quiet=setTimeout(()=>{zip.hum?.set(0,.6);if(zip.held){zip.lean=0;zipPaint()}},70)
 if(!zip.soon)zip.soon=requestAnimationFrame(()=>{zip.soon=0;zipPaint()})
 if(zip.z>.985)zipDrop(e)   // 끝까지 열면 수첩이 펼쳐져요
},true)
function zipDrop(e){
 const h=zip.held;if(!h||h.id!==e.pointerId)return;e.stopImmediatePropagation();zip.held=null;clearTimeout(zip.quiet);zipHush();document.body.classList.remove('grab')
 if(!h.go){if(e.type!=='pointerup')return;if(h.what==='key'){kTouch();return nudge(h.dx>0?-7:7)}return toggle()}
 zip.lean=0;if(zip.z>.9)return toggle();if(zip.z<.03&&zip.z>0)return zipRun(0);if(zip.z===0){sfx('zipend');buzz(24)}zipPaint();nudge(2)
}
addEventListener('pointerup',zipDrop,true);addEventListener('pointercancel',zipDrop,true)
addEventListener('click',e=>{if(zip.skip&&e.detail){zip.skip=false;e.stopImmediatePropagation();e.preventDefault()}},true)
/* 처음 고르면 살짝 당겨서 어디를 끄는지 보여 줘요 */
function zipHello(k){if(k!==1)return;zipReset();if(!zipOn())return;toast('손잡이를 잡고 가장자리를 따라 끌어 보세요');if(calm())return;setTimeout(()=>{if(zipOn()&&closedNow()&&!busy&&!decoOn&&!zip.held&&!zip.run)zipRun(.07,()=>zipRun(0))},350)}
