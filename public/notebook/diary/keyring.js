/* 수첩 줄에 매단 키링. 건드리거나 끌어서 흔들 수 있고, 표지를 여닫거나 종이를 넘기면 달랑거려요.
   그림은 stk/k-*.webp (tools/teacher-notebook/sticker-source). 고른 키링은 stickers.js 의 deco.k 에 있어요 */
const KEYS=[['bear','곰이'],['bunny','토끼'],['sheep','양'],['chick','병아리'],['dove','비둘기'],['star','별'],['heart','하트'],['berry','딸기'],['church','교회'],['cross','십자가'],['gem','보석'],['','없음']]
const stkPic=id=>polaURL.get(id)||'stk/'+id+'.webp',KU=56/147                       // 그림 1픽셀을 수첩 단위로
const kHang=group(charms),kRing=group(kHang),kBody=group(kHang,0,85.5,0),kTex=new Map()
/* a: 사슬 각도, b: 장식 각도 (라디안), va vb: 빠르기, px py: 줄에 걸린 자리, g: 기기를 기울인 만큼 */
const swing={a:0,b:0,va:0,vb:0,px:null,py:0,vx:0,g:0,held:null,on:0,at:0,slow:0}
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches
function kPlane(parent,name,pivot,z,turn){
 const [w,h]=STK[name],mat=new T.MeshBasicMaterial({map:kTex.get(name),transparent:true,alphaTest:.3,toneMapped:false,side:T.DoubleSide})
 const m=add(parent,new T.PlaneGeometry(w*KU,h*KU),mat,0,h*KU/2-pivot,z);m.receiveShadow=false;m.rotation.y=turn;return m
}
const kLoad=n=>kTex.has(n)?Promise.resolve():new T.TextureLoader().loadAsync(stkPic(n)).then(t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;kTex.set(n,t)})
let kNow=null
function hangKey(name,hello){
 name=KEYS.some(k=>k[0]===name)?name:'bear';kNow=name;const pic=name&&name!=='gem'
 kHang.visible=false;hung.forEach(h=>h.visible=name==='gem');for(const p of [kRing,kBody])while(p.children.length){const m=p.children[0];p.remove(m);m.geometry.dispose();m.material.dispose()}
 if(!pic){renderSoon();return}
 Promise.all([kLoad('k-ring'),kLoad('k-'+name)]).then(()=>{if(kNow!==name||kRing.children.length)return
  kPlane(kRing,'k-ring',10.4,0,-.38);kPlane(kBody,'k-'+name,3.6,5,0);kHang.visible=true;hangSet();if(hello){kTouch();nudge(5)}else renderSoon()
 }).catch(e=>console.warn('keyring',e))
}
/* accessories()가 줄을 옮길 때마다 불러요 */
function hangAt(p){kHang.position.copy(p);if(swing.px===null){swing.px=p.x;swing.py=p.y}else if(Math.abs(swing.px-p.x)+Math.abs(swing.py-p.y)>.5)wake()}
function hangSet(){kRing.rotation.z=swing.a;kBody.position.set(Math.sin(swing.a)*85.5,-Math.cos(swing.a)*85.5,0);kBody.rotation.z=swing.b}
/* 달랑거리는 소리: 손으로 건드린 다음 잠깐 동안, 방향이 바뀔 때마다 작게 나요. 저 혼자 살랑거릴 때는 조용해요 */
let kLoud=0,kRang=0,kWay=0
const kTouch=()=>{kLoud=performance.now()+2600;kRang=0;sfx(kNow==='gem'||kNow==='cross'||kNow==='star'?'gem':'toy',{v:.7});sfx('jingle',{v:.7})}
function kRing2(now){const way=Math.sign(swing.vb-swing.va*.4);if(way===kWay)return;kWay=way;const hard=Math.abs(swing.a-swing.g)+Math.abs(swing.b-swing.g)*.6;if(now>kLoud||hard<.16||now-kRang<130)return;kRang=now;sfx('jingle',{v:Math.min(.6,hard*.45),rate:1.04})}
const nudge=v=>{if(calm()||!kHang.visible)return;swing.va+=v;wake()}
function wake(){if(swing.on)return;if(calm()){swing.px=kHang.position.x;swing.py=kHang.position.y;return}swing.on=1;swing.slow=0;swing.at=performance.now();requestAnimationFrame(sway)}
function sway(now){
 const S=swing;S.slow=now-S.at>95?S.slow+1:0
 if(S.slow>7&&S.held===null){S.a=S.b=S.g;S.va=S.vb=S.vx=S.slow=0;S.px=kHang.position.x;S.on=0;hangSet();if(!busy)render();return}   // 느린 기기에서는 오래 흔들지 않아요
 const all=Math.min(.12,Math.max(.001,(now-S.at)/1000)),n=Math.ceil(all/.006),dt=all/n;S.at=now
 const x=kHang.position.x,v=clamp2((x-S.px)/all,2600),ax=clamp2((v-S.vx)/all,16000);S.px=x;S.py=kHang.position.y;S.vx=v
 for(let i=0;i<n;i++){
  let f=-62*Math.sin(S.a-S.g)-1.5*S.va-ax/85*Math.cos(S.a)
  if(S.held!==null)f=420*(S.held-S.a)-26*S.va
  S.va=clamp2(S.va+f*dt,16);S.a=clamp2(S.a+S.va*dt,2.4)
  S.vb=clamp2(S.vb+(-105*Math.sin(S.b-S.g)-2*S.vb-f*.62)*dt,20);S.b=clamp2(S.b+S.vb*dt,2.6)
 }
 hangSet();if(!busy)render();kRing2(now)
 if(S.held===null&&Math.abs(S.a-S.g)+Math.abs(S.b-S.g)<.006&&Math.abs(S.va)+Math.abs(S.vb)<.03&&Math.abs(v)<1){S.a=S.b=S.g;S.va=S.vb=S.vx=0;hangSet();if(!busy)render();S.on=0;return}
 requestAnimationFrame(sway)
}
const clamp2=(x,m)=>Math.min(m,Math.max(-m,x))
/* 손으로 잡고 흔들기 */
const kAt=(e)=>{const r=book.getBoundingClientRect(),s=r.width/1000;return [(e.clientX-r.left)/s,(e.clientY-r.top)/s]}
function onKey(e){
 if(!kHang.visible||busy||decoOn||zipOn()&&closedNow())return null
 const [x,y]=kAt(e),p=kHang.getWorldPosition(new T.Vector3()),b=kBody.getWorldPosition(new T.Vector3()),h=STK['k-'+kNow][1]*KU,cx=b.x+Math.sin(swing.b)*h/2,cy=-b.y+Math.cos(swing.b)*h/2,near=Math.max(38,24/(book.getBoundingClientRect().width/1000))
 return Math.hypot(x-cx,(y-cy)*.82)<near+12||Math.abs(x-(p.x+b.x)/2)<18&&y>-p.y-20&&y<-b.y?{x:p.x,y:-p.y,dx:x}:null
}
let kDrag=null,kSkip=false;const now3=()=>performance.now()
addEventListener('pointerdown',e=>{kSkip=false;if(e.button||!e.isPrimary||!e.target.closest?.('#stage'))return;const p=onKey(e);if(!p)return
 kSkip=true;e.stopPropagation();e.preventDefault();kDrag={...p,id:e.pointerId,sx:e.clientX,sy:e.clientY,go:false};document.body.classList.add('grab')},true)
addEventListener('pointermove',e=>{
 if(kDrag&&kDrag.id===e.pointerId){e.stopPropagation();if(!kDrag.go&&Math.hypot(e.clientX-kDrag.sx,e.clientY-kDrag.sy)<5)return;if(!kDrag.go)kTouch();kDrag.go=true;kLoud=now3()+2600;if(calm())return
  const [x,y]=kAt(e);swing.held=clamp2(Math.atan2(x-kDrag.x,Math.max(12,y-kDrag.y)),1.5);wake();return}
 if(e.pointerType==='mouse'&&!e.buttons)document.body.classList.toggle('overKey',!!e.target.closest?.('#stage')&&!!onKey(e))
},true)
const kDrop=e=>{if(!kDrag||kDrag.id!==e.pointerId)return;e.stopPropagation();if(!kDrag.go){kTouch();nudge(kDrag.dx>kDrag.x?-7:7)};kDrag=null;swing.held=null;document.body.classList.remove('grab')}
addEventListener('pointerup',kDrop,true);addEventListener('pointercancel',kDrop,true)
addEventListener('click',e=>{if(kSkip){kSkip=false;e.stopPropagation();e.preventDefault()}},true)
/* 휴대폰을 기울이면 그쪽으로 늘어져요 (따로 허락을 묻지 않는 기기에서만) */
addEventListener('deviceorientation',e=>{if(e.gamma==null||Math.abs(e.beta)>150)return;const g=clamp2(e.gamma*Math.PI/180*.75,.7);if(Math.abs(g-swing.g)>.05&&kHang.visible&&!calm()){swing.g=g;wake()}})
/* 표지를 보고 있으면 가끔 저 혼자 살랑거려요 */
setInterval(()=>{if(!document.hidden&&closedNow()&&!busy&&!swing.on&&!decoOn)nudge(Math.random()<.5?1.6:-1.6)},9000)
