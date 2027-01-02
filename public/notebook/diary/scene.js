/* 3D 표지와 책상. 원본: Moria-Diary-V2 */
const T=THREE,atelier=document.createElement('aside'),desk=document.createElement('canvas')
atelier.id='atelier';desk.id='desk';document.body.prepend(desk,atelier)
const options=[['버건디','브라운','올리브','더스티 블루'],['집게','골드 클립','참 장식','지퍼'],['오트 리넨','코듀로이','그린 타탄','레드 체크','와인 체크','커팅 매트']]
const colors=['#63242e','#975638','#555b36','#617b92'],cords=[0x686332,0x41442a,0x772c23,0x502432],jewels=[0xcc7528,0x1c7374,0xac3925,0x942f58]
let choice=[3,0,5]
try{let stored=JSON.parse(localStorage.getItem('tn-diary-look:'+VM.key));if(VM.key&&stored?.length===3&&options.every((o,i)=>o[stored[i]]))choice=stored}catch{}
/* 휴대폰에서는 아래쪽 꾸미기 창을 접을 수 있어요. 접으면 수첩이 커지고, 접은 상태는 이 기기에 기억해요 */
let folded=false
try{folded=localStorage.getItem('tn-diary-fold')==='1'}catch{}
const smallScreen=()=>matchMedia('(max-width:760px),(max-aspect-ratio:1/1)').matches
/* 가로로 든 작은 휴대폰에서는 창이 표지를 다 가려서 접어 둔 채로 시작해요. 이때 접은 것은 기억하지 않아요 */
function foldFor(wide){let v=false;try{v=localStorage.getItem('tn-diary-fold')==='1'}catch{};v=v||wide&&smallScreen();if(v!==folded){folded=v;panel()}}
function fold(v){
 if(busy||decoOn||v===folded||!closedNow())return
 const from=book.style.transform,tall=atelier.offsetHeight;folded=v;try{localStorage.setItem('tn-diary-fold',v?'1':'')}catch{}
 panel();sync3();$('#foldPanel').focus({preventScroll:true})
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)return
 book.animate([{transform:from},{transform:book.style.transform}],{duration:340,easing:'cubic-bezier(.3,.8,.3,1)'})
 atelier.animate([{transform:'translateY('+Math.max(0,atelier.offsetHeight-(v?0:tall))+'px)'},{transform:'none'}],{duration:340,easing:'cubic-bezier(.3,.8,.3,1)'})
}
function panel(){
 atelier.classList.toggle('folded',folded)
 atelier.innerHTML='<button id=foldPanel aria-expanded="'+!folded+'" aria-label="꾸미기 창 '+(folded?'보기':'숨기기')+'"><i></i><span>'+(folded?'꾸미기':'숨기기')+'</span></button>'+roleMenu()+'<div class=intro><div class=mark>Moriah　/　'+VM.year+'</div><br><h1>'+escapeText(VM.title)+'</h1><small>'+escapeText(VM.owner)+'</small></div>'+options.map((list,i)=>'<section><b>'+['가죽 색상','표지 장식','책상 배경'][i]+'</b><small>'+list[choice[i]]+'</small><div>'+list.map((v,j)=>'<button data-group='+i+' data-item='+j+' title="'+v+'" aria-label="'+v+'" aria-pressed="'+(choice[i]===j)+'" style="'+(i===0?'background-color:'+colors[j]:i===2?'background:'+['#c6ae8d','#661c29 repeating-linear-gradient(90deg,#23050555 0 2px,transparent 2px 4px)','repeating-linear-gradient(45deg,#234937 0 7px,#c19a4c 7px 8px,#1b2d20 8px 17px)','#db4834 repeating-conic-gradient(#fffc 0 25%,#fff3 0 50%) 0 0/16px 16px','#7a2230 repeating-conic-gradient(#fffa 0 25%,#fff3 0 50%) 0 0/20px 20px','#317854 repeating-linear-gradient(90deg,#fff4 0 1px,transparent 1px 8px)'][j]:'')+'">'+(i===1?v:'')+'</button>').join('')+'</div></section>').join('')+'<div class=enter><button id=coverPic>표지 사진</button><button id=decoCover>스티커 · 키링</button><button class=primary id=enter>수첩 펼치기　→</button></div><div class=opts><label class=first '+(role===4?'hidden':'')+'><input type=checkbox id=firstView '+(VM.first?'checked':'')+'>수첩을 열 때 이 다이어리부터 보기</label><label class=first><input type=checkbox id=sfxOn '+(sfxOn?'checked':'')+'>효과음</label></div><div class=sub>'+(role===4?'':'대시보드에서 적어도, 여기에서 적어도 똑같이 저장돼요.<br>')+'가죽 색상과 배경은 이 기기에 보관하고, 스티커와 키링은 다른 기기에서도 보여요.</div>'
}
function rnd(n){return ()=> (n=n*16807%2147483647)/2147483647}
function surface(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')}
function table(){
 let m=choice[2],w=desk.width=innerWidth,h=desk.height=innerHeight,g=desk.getContext('2d'),rand=rnd(170)
 const bg=['#d5bfa1','#541824','#193a2a','#fff2d9','#e8d0aa','#307956']
 g.fillStyle=bg[m];g.fillRect(0,0,w,h)
 if(m===5){
 let a=Math.max(22,Math.round(h/27));g.strokeStyle='#eee6b76b';g.fillStyle='#f9e9b69e';g.font='11px Arial'
 for(let x=0;x<w+a;x+=a){g.fillText(x/a,x+3,13);g.fillRect(x,21,1,h);for(let y=21;y<h;y+=a){g.fillRect(x+a/2-2,y+a/2,5,.65);g.fillRect(x+a/2,y+a/2-2,.65,5)}for(let k=0;k<10;k++)g.fillRect(x+k*a/10,20,1,k%5===0?9:4)}
 for(let y=21;y<h;y+=a)g.fillRect(0,y,w,1)
 for(let i=0;i<240;i++){let x=w*rand(),y=h*rand();g.beginPath();g.moveTo(x,y);g.lineTo(x+(rand()-.5)*550,y+(rand()-.5)*290);g.strokeStyle='rgba(233,238,192,'+rand()*.19+')';g.stroke()}
 }else if(m>1){
 for(let d=0;d<2;d++){g.save();if(d)g.transform(0,1,1,0,0,0);let size=m===2?122:89
 for(let j=-size;j<Math.max(w,h);j+=size){g.fillStyle=['','','#081a19b0','#c41816a1','#680922bb'][m];g.fillRect(j,0,size*.52,Math.max(w,h));if(m===2){for(let k of [5,44,85,89]){g.fillStyle=k===44?'#efba4da6':'#e6dfb45c';g.fillRect(j+k,0,2,w+h)}}}g.restore()}
 }
 let im=g.getImageData(0,0,w,h),p=im.data
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 let a=(y*w+x)*4,v=(rand()-.5)*(m===5?16:33)+3*Math.sin(x/70+y/35)+2*Math.cos(y/21-x/63)
 if(m!==5)v+=(m===1?18*Math.cos(x*1.04):10*Math.sin(x*2.2)*Math.cos(y*2.2))+8*Math.sin(.017*x+.003*y+Math.sin(y/86))
 for(let k=0;k<3;k++)p[a+k]+=v}
 g.putImageData(im,0,0)
 if(m===1||m===4){g.fillStyle='#d6aa5c';g.font='26px Georgia';for(let i=0;i<16;i++)g.fillText('✦',rand()*w,rand()*h)}
}
$('header .roles').outerHTML=roleMenu();$('header').onclick=e=>{if(e.target.dataset.role)setRole(e.target.dataset.role)};document.body.classList.toggle('solo',!VM.roles);panel();table()

const clamp=x=>Math.min(1,Math.max(0,x)),soft=x=>x*x*(3-2*x),blend=(a,b,t)=>a+(b-a)*t

function buildRenderer(){
 try{return new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})}
 catch(err){
 document.body.dataset.bad=1;tell('fail','webgl')
 throw err
 }
}
const renderer=buildRenderer()
renderer.domElement.addEventListener('webglcontextlost',()=>tell('fail','lost'));renderer.domElement.id='world';book.append(renderer.domElement)
/* 휴대폰에서는 종이가 길어서 그리는 자리도 길게 */
const WH=Math.min(innerWidth,innerHeight)<600?1330:1060
renderer.setPixelRatio(Math.min(2,Math.max(1.65,devicePixelRatio)));renderer.setSize(1450,WH,false);renderer.domElement.style.height=WH+'px';renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
const scene=new T.Scene(),cam=new T.OrthographicCamera(-150,1300,150,150-WH,.1,4000)
cam.position.z=1800
const lamp=new T.DirectionalLight(0xfff4dc,2.05);lamp.position.set(-45,210,1380);lamp.target.position.set(540,-300,0);scene.add(lamp,lamp.target,new T.HemisphereLight(0xfff8ee,0xc1a990,1.75))
lamp.castShadow=true;Object.assign(lamp.shadow.camera,{left:-900,right:900,top:840,bottom:-840,near:5,far:3200});lamp.shadow.mapSize.set(2048,2048);lamp.shadow.normalBias=1;lamp.shadow.bias=-.0002
const pi=Math.PI,render=()=>renderer.render(scene,cam)
/* 그림이 하나씩 도착할 때마다 그리지 않고 한 번에 모아서 그려요 */
let soon=0;const renderSoon=()=>{soon||=requestAnimationFrame(()=>{soon=0;if(!busy)render()})}
function material(color,metalness=0,roughness=.68){return new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide})}
function add(parent,geo,mat,x=0,y=0,z=0){let a=new T.Mesh(geo,mat);a.position.set(x,-y,z);parent.add(a);a.castShadow=a.receiveShadow=true;return a}
function group(p,x=0,y=0,z=0){let a=new T.Group();p.add(a);a.position.set(x,-y,z);return a}
function tex(g){let t=new T.CanvasTexture(g.canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
function wire(parent,pts,r,mat){return add(parent,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(([x,y,z])=>new T.Vector3(x,-y,z))),48,r,8,false),mat)}
function ball(p,x,y,z,r,mat){return add(p,new T.SphereGeometry(r,24,18),mat,x,y,z)}
function ring(p,x,y,z,r,t,mat){return add(p,new T.TorusGeometry(r,t,12,40),mat,x,y,z)}
function box(p,x,y,z,w,h,d,m){return add(p,new T.BoxGeometry(w,h,d),m,x,y,z)}
function rod(p,x,y,z,r,h,m){return add(p,new T.CylinderGeometry(r,r,h,36),m,x,y,z)}
function rounded(w,h,r,d){
 const path=new T.Shape();path.moveTo(r,0);path.lineTo(w-r,0);path.quadraticCurveTo(w,0,w,-r);path.lineTo(w,r-h);path.quadraticCurveTo(w,-h,w-r,-h);path.lineTo(r,-h);path.quadraticCurveTo(0,-h,0,r-h);path.lineTo(0,-r);path.quadraticCurveTo(0,0,r,0)
 let geom=new T.ExtrudeGeometry(path,{depth:d,bevelThickness:2,bevelSize:2,bevelSegments:3,curveSegments:10})
 let a=geom.attributes.position,uv=geom.attributes.uv
 for(let i=0;i<a.count;i++)uv.setXY(i,a.getX(i)/w,1+a.getY(i)/h)
 return geom
}
const floor=add(scene,new T.PlaneGeometry(1900,1550),new T.ShadowMaterial({opacity:.26}),520,350,-6);floor.castShadow=false
const env=surface(512,256);env.fillStyle='#46342a';env.fillRect(0,0,512,256)
for(let j=0;j<7;j++){env.fillStyle=j%2?'#faf9ee':'#a79984';env.fillRect(j*85,4,j%2?40:17,185)}
let refl=tex(env);refl.mapping=T.EquirectangularReflectionMapping;scene.environment=refl
const silver=material(0xfafafa,.73,.22),gold=material(0xe8af5a,.83,.25),cream=material(0xffeac3,.1),dark=material(0x35251d),jade=material(0x163438,.34,.27)
const back=material(0x543329),front=material(0xffffff,0,.66),thread=material(0x5f592e),stone=material(0x803030,.34,.17)
const backplate=add(scene,rounded(520,690,34,8),back,500,-18,0),block=add(scene,rounded(500,654,17,15),cream,500,0,10)
/* 도톰한 표지: 끈이 지나가는 자리(STRAP)는 가장자리가 살짝 잘록하고 가죽이 눌려 있어요. 단위는 표지 크기 520×690 */
/* tied: 끈을 두른 표지인지. 장식이 '지퍼'면 끈이 없어서 눌린 자국도 없어요 (strapLook) */
let tied=true
const STRAP=x=>tied?339+x*.021:1e5,pinch=(y,x)=>Math.exp(-(((y-STRAP(x))/15)**2))+.42*Math.exp(-(((y-STRAP(x))/42)**2))
/* 모서리가 둥근 네모를 점으로 잇고, 끈 자리에서 안으로 당겨요. deep: 잘록한 정도, wob: 가장자리의 자연스러운 굽음 */
function outline(w,h,r,deep,wob=1){
 const L=[],line=(x0,y0,x1,y1,n)=>{for(let i=0;i<n;i++)L.push([blend(x0,x1,i/n),blend(y0,y1,i/n)])},turn=(cx,cy,a)=>{for(let i=0;i<10;i++){const t=(a+i*9)*Math.PI/180;L.push([cx+r*Math.cos(t),cy+r*Math.sin(t)])}}
 line(r,0,w-r,0,24);turn(w-r,r,-90);line(w,r,w,h-r,90);turn(w-r,h-r,0);line(w-r,h,r,h,24);turn(r,h-r,90);line(0,h-r,0,r,90);turn(r,r,180)
 return L.map(([x,y])=>{const e=clamp(Math.abs(x-w/2)*2/w*3-2),v=clamp(Math.abs(y-h/2)*2/h*3-2);return [x-Math.sign(x-w/2)*e*(deep*pinch(y,x)+wob*(1+Math.sin(y/57+x)*.9)),y-Math.sign(y-h/2)*v*wob*(1.1+Math.sin(x/61+y)*1.1)]})
}
function padded(w,h,r,d,deep){
 const g=new T.ExtrudeGeometry(new T.Shape(outline(w,h,r,deep).map(([x,y])=>new T.Vector2(x,-y))),{depth:d,bevelThickness:2,bevelSize:2,bevelSegments:4,curveSegments:4}),a=g.attributes.position,uv=g.attributes.uv
 for(let i=0;i<a.count;i++)uv.setXY(i,a.getX(i)/w,1+a.getY(i)/h)
 return g
}
const trace=(g,L,k=1,dx=0,dy=0)=>{g.beginPath();L.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x*k+dx,y*k+dy));g.closePath()}
/* 가죽의 높낮이를 셈해서 왼쪽 위의 빛에 맞춘 그늘과 빛으로 바꿔요: 부푼 가장자리, 끈에 눌린 골과 옆의 볼록한 곳, 끈 끝에 모인 주름, 책등의 접힌 자국 */
const relaxOf=()=>{
 const W=520,H=690,g=surface(W,H),im=g.createImageData(W,H),Z=new Float32Array(W*H)
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const d=y-STRAP(x),e=Math.max(0,Math.min(x,y,W-1-x,H-1-y)),end=1+1.1*Math.exp(-x/46)+1.1*Math.exp(-(W-x)/46)
  let z=15*(1-Math.exp(-e/9))+end*(-11*Math.exp(-((d/7)**2))+9*Math.exp(-(((Math.abs(d)-23)/15)**2)))+5*Math.sin(x/88+y/131)+4*Math.sin(y/59-x/143)
  for(const X of [0,W]){const u=Math.abs(x-X),r=Math.hypot(u,d);z+=4.2*Math.exp(-r/74)*Math.sin(Math.atan2(d,u+14)*13+X)*clamp(r/16)}
  for(const [c,k,f] of [[34,3.4,71],[44,2.3,113],[63,3,92]])z-=k*Math.exp(-(((x-c-3.5*Math.sin(y/f))/2.7)**2))*clamp(.45+.75*Math.sin(y/f*1.7+c))
  Z[y*W+x]=z}
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const i=y*W+x,hx=Z[y*W+Math.min(W-1,x+1)]-Z[y*W+Math.max(0,x-1)],hy=Z[Math.min(H-1,y+1)*W+x]-Z[Math.max(0,y-1)*W+x],b=(hx*.5+hy*.78)*.5,deep=.4*Math.exp(-(((y-STRAP(x)-1)/6)**2)),v=b<0?Math.min(.72,-b*.5+deep):b*.3-deep,k=i*4
  im.data.set(v>0&&b>=0?[255,232,205,Math.min(.42,v)*255]:[20,6,3,Math.abs(b<0?v:Math.min(0,v))*255],k)}
 g.putImageData(im,0,0);return g.canvas
}
let relax=relaxOf()
const flap=group(scene,500,-18,30)
const plate=add(flap,padded(520,690,34,9,8.5),front)
add(flap,rounded(519,689,33,1),back,0,0,-2);const dense=new T.PlaneGeometry(520,690,68,8)
const leather=add(flap,dense,front,260,345,11.4)
const shape=surface(1024,1360),grain=surface(1024,1360)
let random=rnd(7782)
grain.fillStyle='#888';grain.fillRect(0,0,1024,1360)
for(let size of [16,48,120,290,740,1024]){
 let g=surface(size,Math.ceil(size*1.33)),im=g.createImageData(g.canvas.width,g.canvas.height)
 for(let i=0;i<im.data.length;i+=4){let k=random()*255;im.data.set([k,k,k,255],i)}
 g.putImageData(im,0,0);grain.globalAlpha=size>500?.23:.31;grain.drawImage(g.canvas,0,0,1024,1360)
}
grain.globalAlpha=.29;grain.strokeStyle='#f4f1de'
for(let j=0;j<4800;j++){let x=random()*1024,y=random()*1360;grain.beginPath();grain.moveTo(x,y);grain.lineTo(x+random()*15,y+random()*8-4);grain.stroke()}
const bump=new T.CanvasTexture(grain.canvas);front.bumpMap=bump;front.bumpScale=.33;back.bumpMap=bump;back.bumpScale=.95
const mask=surface(512,680),drawMask=()=>{mask.clearRect(0,0,512,680);mask.fillStyle='white';mask.save();mask.scale(512/520,680/690);trace(mask,outline(520,690,34,8.5));mask.fill();mask.restore()};drawMask()
const topMat=front.clone();topMat.alphaMap=new T.CanvasTexture(mask.canvas);topMat.alphaTest=.5;leather.material=topMat
/* 끈이 있는 표지와 없는 표지의 모양을 바꿔 끼워요. 한 번 만든 것은 다시 써요 */
const looks=new Map([[true,{geo:plate.geometry,relax}]])
function strapLook(){const on=!zipOn();binding.visible=on;if(tied===on)return;tied=on;if(!looks.has(on))looks.set(on,{geo:padded(520,690,34,9,8.5),relax:relaxOf()});const l=looks.get(on);plate.geometry=l.geo;relax=l.relax;drawMask();topMat.alphaMap.needsUpdate=true}
const zipOn=()=>choice[1]===3
// Rob Tuytel / Poly Haven, Brown Leather, CC0. PBR maps.
const wear=surface(1024,1360),relief=surface(1024,1360),gloss=surface(1024,1360)
let patina=false
function scanImage(data){const im=new Image();im.src='lib/'+data+'.jpg';return im.decode().then(()=>im)}
async function finishHide(){
 const [albedo,norm,rough]=await Promise.all(['diff','nor_gl','rough'].map(scanImage))
 const W=1024,H=1360,rand=rnd(56548)
 for(let [g,img] of [[wear,albedo],[relief,norm],[gloss,rough]])g.drawImage(img,0,0,W,H)
 let d=wear.getImageData(0,0,W,H),r=gloss.getImageData(0,0,W,H),p=d.data,a=r.data,cloud=grain.getImageData(0,0,W,H).data
 const cracks=surface(W,H)
 cracks.fillStyle='#808080';cracks.fillRect(0,0,W,H)
 function crease(x,y,angle,count,weight){
 const path=new Path2D();path.moveTo(x,y)
 for(let n=0;n<count;n++){angle+=.27*(rand()-.5);x+=Math.cos(angle)*3;y+=Math.sin(angle)*3;path.lineTo(x+(rand()-.5)*2,y+(rand()-.5)*2)}
 for(let [w,col,dy] of [[12,'#160f0814',1],[4,'#ffe9ca48',-2],[1.6,'#1d0b0780',0]]){
 cracks.save();cracks.translate(0,dy);cracks.globalAlpha=weight;cracks.lineWidth=w;cracks.strokeStyle=col;cracks.stroke(path);cracks.restore()}
 }
 for(let i=0;i<62;i++)crease(rand()*W,rand()*H,rand()*6.28,7+rand()*30,.22+rand()*.45)
 for(let i=0;i<13;i++)crease(33+rand()*73,rand()*H,1.57,45+rand()*64,.54)
 for(let i=0;i<25;i++)crease(rand()*W,850+rand()*455,-.46,9+rand()*24,.28)
 let v=cracks.getImageData(0,0,W,H).data
 for(let i=0;i<p.length;i+=4){
 let x=i/4%W,y=Math.floor(i/4/W),dist=Math.min(x,y,W-x,H-y)
 let edge=Math.exp(-dist/39),spine=Math.exp(-Math.abs(x-81)/45)
 let noise=cloud[i]-128,vein=(p[i]*.45+p[i+1]*.55-66)
 let wax=clamp((noise-14+vein*.66)/28+edge*.83+spine*.29)
 let value=120+vein*.65+noise*.25+wax*15+(v[i]-128)*1.36+edge*6
  let fissure=Math.sin(x*.012+y*.024+Math.sin(y*.036)*.31+Math.cos(x*.019)*1.4+noise*.006)
 let patches=Math.sin(.007*x+.003*y)+Math.cos(.015*y-x*.006)+.48*Math.sin(x*.03+y*.018)
 let fold=Math.exp(-Math.abs(fissure)*13)*clamp(.5+patches*.48+edge)
 let faded=clamp(patches-1.23+spine*.9+edge*1.15)*clamp(.4+noise*.026+vein*.032)
 value+=faded*34-fold*57+patches*3
 p[i]=value+faded*19;p[i+1]=value;p[i+2]=value+faded*5
 a[i+1]=Math.min(227,Math.max(66,108+a[i+1]*.34+noise*.42-50*wax-20*faded))
 }
 wear.putImageData(d,0,0);gloss.putImageData(r,0,0)
 const normalMap=new T.CanvasTexture(relief.canvas),roughnessMap=new T.CanvasTexture(gloss.canvas)
 for(let m of [topMat,front,back]){
 m.bumpMap=null;m.normalMap=normalMap;m.normalScale.set(.32,.32);m.roughnessMap=roughnessMap;m.roughness=.89;m.envMapIntensity=.46;m.needsUpdate=true
 }
 patina=true;dye();renderSoon()
}
function age(g,theme){
 if(!patina)return
 g.save()
 g.globalCompositeOperation='soft-light';g.drawImage(wear.canvas,0,0)
 g.globalCompositeOperation='overlay';g.globalAlpha=.52;g.drawImage(wear.canvas,0,0)
 g.globalCompositeOperation='source-over'
 const rand=rnd(322)
 for(let k=0;k<145;k++){
 let x=rand()*1024,y=rand()*1360
 if(k<90){if(k%2)x=rand()<.5?rand()*120:1024-rand()*64;else y=rand()<.5?rand()*72:1360-rand()*55}
 const rad=rand()*38+3,spread=g.createRadialGradient(x,y,0,x,y,rad)
 spread.addColorStop(0,['#da967548','#ffc79041','#dfcd964d','#ddc5bb55'][theme]);spread.addColorStop(1,'#ffffdd00')
 g.fillStyle=spread;g.fillRect(x-rad,y-rad,rad*2,rad*2)
 for(let n=0;n<50;n++){let u=x+(rand()-.5)*rad,h=y+(rand()-.5)*rad
 g.fillStyle=rand()>.57?'#3111114a':'#ffdcb85c';g.fillRect(u,h,rand()*4,rand()*1.85)}
 }
 g.restore()
}

/* 표지 글자: 가죽을 눌러 새기고 바닥에 오래된 금박을 얇게 입혀요. 금박 사이로 가죽 결이 비치고,
   위쪽 안벽은 그늘지게, 아래쪽 테두리는 빛을 받게 해서 글자가 읽히게 해요. 빛은 왼쪽 위에서 와요. */
const dies=[surface(1024,340),surface(1024,340),surface(1024,340)],inkTop=960
function ink(g,paint){g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.shadowColor='transparent';g.clearRect(0,0,1024,340);paint(g);g.restore()}
function stamp(g,theme){
 const [word,wall,lip]=dies
 ink(word,w=>{w.textAlign='center';w.lineJoin='round';w.fillStyle=w.strokeStyle='#000'
 for(let [s,y,size,bold] of [['✧   '+[...VM.year].join(' ')+'   ✧',1036,38,1.6],[[...VM.title].join('\u2009'),1140,92,3],[VM.owner,1214,46,1.8]]){
 for(let z=size;z>24;z--){w.font=z+'px h';if(w.measureText(s).width<=880)break}
 w.lineWidth=bold;w.strokeText(s,515,y-inkTop);w.fillText(s,515,y-inkTop)}})
 const shape=word.canvas
 /* 안벽 그늘: 글자 바깥을 채운 판의 그림자가 글자 안으로 떨어지게 */
 ink(wall,w=>{w.fillStyle='#000';w.fillRect(0,0,1024,340);w.globalCompositeOperation='destination-out';w.drawImage(shape,0,0)
 const hole=surface(1024,340);hole.drawImage(w.canvas,0,0);w.globalCompositeOperation='source-over';w.clearRect(0,0,1024,340)
 w.shadowColor='#080301';w.shadowBlur=2;w.shadowOffsetX=1.5;w.shadowOffsetY=2.5;w.drawImage(hole.canvas,0,0)
 w.shadowColor='transparent';w.globalCompositeOperation='destination-in';w.drawImage(shape,0,0)})
 /* 빛 받는 테두리: 글자를 오른쪽 아래로 밀고 글자 자리는 비워요 */
 ink(lip,w=>{w.shadowColor='#fff0d0';w.shadowBlur=2;w.shadowOffsetX=2002;w.shadowOffsetY=3;w.drawImage(shape,-2000,0);w.shadowColor='transparent'
 w.globalCompositeOperation='destination-out';w.drawImage(shape,0,0)})
 g.save()
 /* 글자 둘레는 고르게 가라앉혀 얼룩을 재우고 금색이 떠 보이게 해요 */
 g.save();g.translate(515,1130);g.scale(1,.4);const calm=g.createRadialGradient(0,0,60,0,0,480);[[0,.42],[.55,.3],[1,0]].forEach(([k,o])=>calm.addColorStop(k,polished[theme]+Math.round(o*255).toString(16).padStart(2,'0')));g.fillStyle=calm;g.fillRect(-500,-490,1000,980);g.restore()
 /* 눌린 둘레가 살짝 꺼진 느낌 */
 g.save();g.globalAlpha=.7;g.shadowColor='#120803';g.shadowBlur=7;g.shadowOffsetX=2000;g.shadowOffsetY=0;g.drawImage(shape,-2000,inkTop);g.restore()
 g.globalAlpha=.34;g.drawImage(lip.canvas,0,inkTop)
 g.globalAlpha=.75;g.drawImage(shape,0,inkTop)
 ink(lip,w=>{w.drawImage(shape,0,0);w.globalCompositeOperation='source-in'
 const gilt=w.createLinearGradient(200,0,830,340);[[0,'#e3b95f'],[.35,'#fadf9a'],[.6,'#e9c26c'],[1,'#f3d389']].forEach(([k,c])=>gilt.addColorStop(k,c));w.fillStyle=gilt;w.fillRect(0,0,1024,340)
 w.globalCompositeOperation='source-atop';w.globalAlpha=.13;w.drawImage(wear.canvas,0,-inkTop)})
 g.globalAlpha=.96;g.drawImage(lip.canvas,0,inkTop)
 g.globalAlpha=.5;g.drawImage(wall.canvas,0,inkTop)
 g.restore()
}
const polished=['#3d1319','#5e3019','#33371d','#38495a']

function dye(){
 strapLook();const i=choice[0],g=shape
 g.globalCompositeOperation='source-over';g.fillStyle=colors[i];g.fillRect(0,0,1024,1360)
 g.globalCompositeOperation='overlay';g.globalAlpha=.39;g.drawImage(grain.canvas,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over'
 age(g,i);g.drawImage(relax,0,0,1024,1360);let v=g.createLinearGradient(0,0,1024,80);['#1108029c','#fff4da25','#27130528','#fff2dc08','#0c020047'].forEach((c,k)=>v.addColorStop([0,.045,.095,.61,1][k],c));g.fillStyle=v;g.fillRect(0,0,1024,1360)
 g.strokeStyle='#ffe5be7a';g.lineWidth=2;g.setLineDash([9,7]);g.beginPath();g.roundRect(22,22,980,1316,49);g.stroke();g.setLineDash([])
 stamp(g,i)
 drawPad(i)
 if(!front.map)front.map=topMat.map=tex(g);front.map.needsUpdate=true
 book.style.setProperty("--coverColor",colors[i]);back.color.set(colors[i]);thread.color.set(cords[i]);stone.color.set(jewels[i])
 for(let [j,m] of sets.entries())m.visible=j===choice[1]
}
const binding=group(flap)
for(let y of [55,620]){for(let dy of [0,23]){ball(binding,18,y+dy,12,9,dark).scale.z=.3;ring(binding,18,y+dy,15,9,3,gold)}wire(binding,[[18,y,15],[5,y+9,24],[18,y+23,15]],3,thread)}
const sets=[group(flap),group(flap),group(flap)]
/* 풍경 그림에서 at(0~1) 자리를 칸에 꽉 차게 잘라 그려요 */
function cut(g,at,x,y,w,h){const im=photoSource;if(!im.width)return;const W=Math.min(im.width,im.height*w/h),H=W*h/w;g.drawImage(im,Math.min(im.width-W,clamp(at-W/2/im.width)*im.width),(im.height-H)*(groupOnCover()?crew.y/100:1),W,H,x,y,w,h)}
function tone(g,x,y,w,h,c,mode,a){g.save();g.globalCompositeOperation=mode;g.globalAlpha=a;g.fillStyle=c;g.fillRect(x,y,w,h);g.restore()}
/* spot: 표지 사진의 몇째 칸인지 (coverpic.js). 세 칸짜리 strip 은 1, 2, 3 */
function card(parent,x,y,w,h,a,z,kind,spot=0){
 const g=surface(w*2,h*2);g.scale(2,2);g.fillStyle='#fffbed';g.fillRect(0,0,w,h)
 const obj=box(parent,x,y,z,w,h,2,material(0xffffff));obj.rotation.z=a;shadePlane(parent,x+3,y+5,z-2,w,h,5,.43,2).rotation.z=a;obj.material.map=tex(g)
 const draw=()=>{g.fillStyle='#fffbed';g.fillRect(0,0,w,h)
 if(kind==='strip'){
 for(let j=0;j<3;j++){const x=8,y=8+j*(h-22)/3,W=w-16,H=(h-22)/3-9;const at=(groupOnCover()?[.2,.5,.8]:[.33,.56,.8])[j];if(!cpDraws(g,j+1,x,y,W,H,at)){cut(g,at,x,y,W,H);if(coverPix.film)cpFilmTone(g,x,y,W,H)}}}
 else{
 const at=groupOnCover()?crew.x/100:.7;if(!cpDraws(g,spot,10,10,w-20,h-74,at)){cut(g,at,10,10,w-20,h-74);cpMainTone(g,10,10,w-20,h-74)}
 g.textAlign='center';g.fillStyle='#304f58';const t=kind==='note'?'우리 함께, '+VM.group:VM.group;for(let z=kind==='note'?26:22;z>9;z--){g.font=(kind==='note'?z+'px p':'bold '+z+'px h');if(g.measureText(t).width<w-20)break}g.fillText(t,w/2,h-34);g.font='italic 13px Georgia';g.fillText('our year   /   '+VM.year,w/2,h-13)}
 obj.material.map.needsUpdate=true}
 draw.hit=(X,Y)=>{if(!parent.visible)return -1;const p=obj.worldToLocal(new T.Vector3(X,-Y,0));return Math.abs(p.x)>w/2||Math.abs(p.y)>h/2?-1:kind==='strip'?1+Math.min(2,Math.max(0,Math.floor((h/2-p.y)/h*3))):spot}
 /* 사진 칸이 표지에서 차지하는 자리 (가운데, 크기, 기울기). 이 카드에 없는 칸이면 없음 */
 draw.box=i=>{if(!parent.visible||(kind==='strip'?i<1:i!==spot))return null;const H=(h-22)/3-9,[W,G,cy]=kind==='strip'?[w-16,H,8+(i-1)*(h-22)/3+H/2]:[w-20,h-74,10+(h-74)/2],p=obj.localToWorld(new T.Vector3(0,h/2-cy,0));return {x:p.x,y:-p.y,w:W,h:G,r:-a*180/pi}}
 return draw
}
const cards=[card(sets[0],232,216,268,378,.037,18,'main'),card(sets[0],390,230,120,404,-.045,26,'strip'),card(sets[1],242,224,288,287,.14,22,'note'),card(sets[1],360,337,155,175,-.16,27,'main',1),card(sets[2],184,255,138,418,-.04,20,'strip')]
const photoSource=new Image();photoSource.onload=()=>{cards.forEach(f=>f());renderSoon()};photoSource.src='../img/th-lake.webp'
/* 부장·간사가 고른 단체사진은 표지에 끼운 사진에도 넣어요 */
const lake=photoSource.src,groupOnCover=()=>(role===1||role>2)&&crew.cover&&!!crew.pic
function coverPhoto(){const src=groupOnCover()?crew.pic:lake;if(photoSource.src===src&&photoSource.complete){cards.forEach(f=>f());renderSoon()}else photoSource.src=src}
const clip3=group(sets[0],289,16,44)
clip3.rotation.z=-.028
const steel=material(0xd8d8d6,.98,.165)
steel.envMapIntensity=.32
const brushed=surface(512,256),sr=rnd(710)
brushed.fillStyle='#888';brushed.fillRect(0,0,512,256)
for(let k=0;k<1400;k++){brushed.fillStyle=sr()<.5?'#4443':'#eee3';brushed.fillRect(sr()*512,sr()*256,3+sr()*100,.55)}
steel.bumpMap=new T.CanvasTexture(brushed.canvas);steel.bumpScale=.045
const tilt={value:new T.Vector2(0,0)}
steel.onBeforeCompile=shader=>{
 shader.uniforms.uTilt=tilt
 shader.fragmentShader='uniform vec2 uTilt;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
 vec3 mirrorRay = reflect(vec3(0.,0.,-1.),normal);
 float X = mirrorRay.x+uTilt.x;
 float Y = mirrorRay.y+uTilt.y;
 float softBox = smoothstep(.50,.57,Y)*(1.-smoothstep(.69,.76,Y));
 float rimLight = 1.-smoothstep(.026,.081,abs(Y+.57-X*.04));
 float tallLight = 1.-smoothstep(.075,.17,abs(X+.56));
 float streak = (1.-smoothstep(.015,.06,abs(X-.69)))*smoothstep(-.4,.2,Y);
 float planeTone = .035+.12*pow(max(0.,1.-abs(Y-.08)),5.);
 float reflected = planeTone+.95*softBox+.61*rimLight+1.6*tallLight+.65*streak;
 outgoingLight = outgoingLight*.37 + vec3(1.,.978,.944)*reflected;
 #include <opaque_fragment>`)
}
function sheetMetal(cols,rows,sample){
 const geom=new T.PlaneGeometry(1,1,cols,rows),pos=geom.attributes.position
 for(let y=0;y<=rows;y++)for(let x=0;x<=cols;x++)pos.setXYZ(y*(cols+1)+x,...sample(x/cols,y/rows))
 geom.computeVertexNormals();return add(clip3,geom,steel)
}
sheetMetal(88,54,(u,v)=>{
 const x=u*2-1,bend=(v-.5)*2
 return [x*105, -bend*27, 12-10*bend*bend-9*Math.pow(x,16)+2*Math.cos(x*2)]
})
for(let side of [-1,1]){
 const barrel=rod(clip3,0,side*26,1,4.4,206,steel);barrel.rotation.z=pi/2
 const lip=rod(clip3,side*103,0,1,3.4,49,steel);lip.rotation.x=.09
 ball(clip3,side*100,22,1,4,steel)
}
box(clip3,0,26,-6,199,5,10,dark)
rod(clip3,0,30,-9,2.2,198,steel).rotation.z=pi/2
sheetMetal(42,34,(u,v)=>{
 let t=u*2-1,width=19+13*Math.pow(v,8)+4*Math.pow(1-v,7)
 return [width*t,96-80*v,18-6*t*t-5*Math.pow(t,10)+2*Math.sin(v*pi)-8*Math.pow(v,5)]
})
rod(clip3,0,-45,-2,4,68,steel).rotation.z=pi/2
ring(clip3,0,-94,16,21.5,7.1,steel)
ring(clip3,0,-94,20,14.5,1.9,steel)
ring(clip3,0,-94,9,15.1,2.7,dark)
ring(clip3,-7,-85,-16,21.4,5.6,steel)
function shadePlane(parent,x,y,z,w,h,blur,opacity,radius){
 let g=surface(Math.ceil(w+blur*5),Math.ceil(h+blur*5))
 g.shadowBlur=blur*2;g.shadowColor='#1c0e08';g.shadowOffsetX=9999;g.fillStyle='#000';g.beginPath();g.roundRect(blur*2.5-9999,blur*2.5,w,h,radius);g.fill()
 const sh=add(parent,new T.PlaneGeometry(g.canvas.width,g.canvas.height),new T.MeshBasicMaterial({map:tex(g),transparent:true,opacity,depthWrite:false}),x,y,z)
 sh.castShadow=sh.receiveShadow=false;return sh
}
const padShadow=shadePlane(scene,774,334,-4,523,687,22,.47,31)
const edgeShadow=shadePlane(scene,761,331,-3,522,692,6,.52,30)
const claspShadow=shadePlane(clip3,4,19,-14,208,42,8,.59,6)
const smallShadow=shadePlane(clip3,1,29,-13,198,7,2,.65,1)
const penShadow=shadePlane(scene,0,0,-3,32,451,7,.46,14)
const pressShadow=shadePlane(flap,261,346,32,520,15,9,.42,8);pressShadow.rotation.z=-.021
const stringShadow=shadePlane(flap,261,347,33,517,9,4,.6,4);stringShadow.rotation.z=-.021
const gemShadow=shadePlane(flap,89,389,34,47,57,7,.49,25)
let lightFrame=0
window.addEventListener('pointermove',e=>{
 if(!closedNow()||busy||e.pointerType==='touch')return
 tilt.value.set((e.clientX/innerWidth-.5)*.32,(e.clientY/innerHeight-.5)*.32)
 if(!lightFrame)lightFrame=requestAnimationFrame(()=>{lightFrame=0;if(!busy&&closedNow())render()})
})
/* 도톰한 속: 뒤표지의 테, 여러 겹의 종이 옆면, 삐져나온 색인과 끼워 둔 종이. 표지보다 오른쪽 아래로 조금씩 밀려 보여서 두께가 느껴져요 */
const pad=surface(1240,1580),padFilm=add(scene,new T.PlaneGeometry(620,790),new T.MeshBasicMaterial({map:tex(pad),transparent:true,depthWrite:false,toneMapped:false}),500-20+310,-40+395,24);padFilm.castShadow=padFilm.receiveShadow=false
const thickShadow=shadePlane(scene,781,347,-3.5,520,690,34,.42,31)
/* 뜯은 종이: 가장자리가 우둘투둘해요 */
function torn(g,x,y,w,h,step,amp,rand,fill){g.beginPath();const P=[];for(let i=0;i<w;i+=step)P.push([x+i,y]);for(let i=0;i<h;i+=step)P.push([x+w,y+i]);for(let i=w;i>0;i-=step)P.push([x+i,y+h]);for(let i=h;i>0;i-=step)P.push([x,y+i]);P.forEach(([a,b],i)=>g[i?'lineTo':'moveTo'](a+(rand()-.5)*amp,b+(rand()-.5)*amp));g.closePath();g.fillStyle=fill;g.fill()}
function drawPad(theme){
 const g=pad,rand=rnd(4410),cast=(b,x,y,a)=>{g.shadowColor='rgba(28,14,6,'+a+')';g.shadowBlur=b*2;g.shadowOffsetX=x*2;g.shadowOffsetY=y*2},plain=()=>{g.shadowColor='transparent'}
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,1240,1580);g.setTransform(2,0,0,2,40,44)   // 표지의 왼쪽 위가 (0,0)
 g.save();if(zipOn()){g.beginPath();g.rect(-20,-22,569,741);g.clip()}   // 지퍼를 닫으면 안에 다 숨어요
 /* 뒤표지: 가죽 테두리와 박음질 */
 const rear=outline(536,704,34,5);trace(g,rear);cast(5,3,4,.5);g.fillStyle=colors[theme];g.fill();plain();g.save();trace(g,rear);g.clip();g.globalAlpha=.55;g.globalCompositeOperation='overlay';if(patina)g.drawImage(wear.canvas,0,0,536,704);g.globalCompositeOperation='source-over';g.globalAlpha=1
 trace(g,rear);g.strokeStyle='#ffe3c06b';g.lineWidth=2.4;g.stroke();trace(g,rear,1,-2.4,-2.4);g.strokeStyle='#1006036e';g.lineWidth=2;g.stroke();g.restore()
 /* 끼워 둔 종이: 입장권과 접은 약도 */
 g.save();g.translate(142,668);g.rotate(.035);cast(3,2,3,.42);torn(g,0,0,84,54,4,1.5,rand,'#e3a79c');plain();g.strokeStyle='#8f4a42a0';g.lineWidth=1;g.strokeRect(6,8,72,40);g.fillStyle='#8f4a42';for(let i=0;i<9;i++)g.fillRect(52+i*2.4,30,rand()*1.5+.4,13);g.font='bold 7px Georgia';g.fillText('MORIAH',12,38);g.font='6px Georgia';g.fillText('ADMIT ONE',12,46);g.setLineDash([2,2]);g.beginPath();g.moveTo(46,8);g.lineTo(46,48);g.stroke();g.setLineDash([]);g.restore()
 g.save();g.translate(246,664);g.rotate(-.03);cast(3,2,3,.42);torn(g,0,0,206,50,5,2.6,rand,'#ddd6c2');plain();g.beginPath();g.rect(2,2,202,46);g.clip()
 for(let i=0;i<26;i++){g.strokeStyle=['#7f9c6a88','#93836388','#7d9fae99'][i%3];g.lineWidth=.6+rand()*1.3;g.beginPath();let x=rand()*206,y=rand()*50;g.moveTo(x,y);for(let k=0;k<7;k++){x+=(rand()-.45)*34;y+=(rand()-.5)*17;g.lineTo(x,y)}g.stroke()}
 for(const x of [52,104,155]){const f=g.createLinearGradient(x-9,0,x+9,0);f.addColorStop(0,'#fff0');f.addColorStop(.48,'#fffa');f.addColorStop(.52,'#4a3c2866');f.addColorStop(1,'#4a3c2800');g.fillStyle=f;g.fillRect(x-9,0,18,50)}g.restore()
 /* 색인: 천과 종이 조각 */
 ;[[52,44,'#8fa6bd'],[104,40,'#c99aa0'],[150,36,'#dcd3bd'],[193,46,'#d8b57c'],[246,30,'#b9786a'],[384,46,'#d9c391'],[438,34,'#a9b48f'],[482,52,'#cfa6a0'],[542,40,'#9fb0a6'],[590,48,'#c7b7a3']].forEach(([y,h,c],i)=>{const w=11+(i*7%5)*1.4;cast(1.6,1,2,.42);torn(g,519,y,w+9,h,3.4,2.4,rand,c);plain();g.fillStyle='#fff3';for(let k=2;k<h;k+=3)g.fillRect(527,y+k,w,.7);const f=g.createLinearGradient(527,0,541,0);f.addColorStop(0,'#2d170a88');f.addColorStop(.5,'#2d170a00');g.fillStyle=f;g.fillRect(523,y-1,18,h+2)})
 /* 내지: 한 겹씩 밀려 쌓인 종이 옆면. 아래로 갈수록 그늘져요 */
 for(let k=13;k>=0;k--){const L=outline(511,679,15,5,.7).map(([x,y])=>[x+7+k*.82+(rand()-.5)*.5,y+6+k*.8+(rand()-.5)*.5]);trace(g,L);g.fillStyle=k%4===3?'#cdb48c':k%2?'#efe2c5':'#fbf3df';g.fill();g.strokeStyle='rgba(96,62,28,'+(.2+k*.022)+')';g.lineWidth=.55;g.stroke()}
 /* 앞표지가 종이 위에 드리우는 그늘 */
 g.save();trace(g,outline(511,679,15,5,.7).map(([x,y])=>[x+18,y+17]));g.clip();cast(4,2.4,3,.75);g.shadowOffsetX+=4000;g.translate(-2000,0);trace(g,outline(520,690,34,8.5));g.fillStyle='#000';g.fill();g.restore();plain()
 g.restore();padFilm.material.map.needsUpdate=true;zipDye(theme)
}

const fountain=group(scene)
rod(fountain,0,0,0,13,434,cream);rod(fountain,0,-145,0,15,152,jade)
for(let y of [-221,-70,217])rod(fountain,0,y,0,15,8,silver)
wire(fountain,[[0,-218,12],[-5,-209,17],[-6,-99,16]],2,silver)
/* 보석과 구슬은 줄이 지나가는 고리에 하나씩 걸려 있어요. 묶음의 가운데가 줄이 지나가는 자리예요 */
const charms=group(scene),hung=[0,1].map(()=>group(charms)),oval=ring(hung[0],0,37,5,22,2.4,gold);oval.scale.y=1.32
ball(hung[0],0,37,5,21,stone).scale.y=1.32
ball(hung[1],0,21,5,11,cream).scale.y=1.24
for(const g of hung)ring(g,0,1.5,0,7.4,1.7,gold).rotation.y=pi/2-.42
const loop=add(scene,new T.BufferGeometry(),thread),cvec=(x,y,z)=>new T.Vector3(x,-y,z)
let prevCord=''
function accessories(v){
 if(zipOn())return zipHang(v);loop.visible=true
 const key=[v,mobile,choice[1],PH,penRoom].join(),down=mobile?PH-654+(penRoom?0:500):0
 if(prevCord===key){fountain.position.x-=500;charms.position.x-=500;return};prevCord=key
 let t=soft(v),hop=Math.sin(pi*t)
 fountain.visible=choice[1]===0
 fountain.position.set(blend(560,mobile?243:665,t),-blend(279,mobile?793+down:262,t),blend(15,10,t)+hop*44)
 fountain.rotation.set(0,t*5.4,blend(-.015,mobile?1.5:-.09,t),'ZXY')
 let edge=fountain.visible?580:522
 let loose=mobile?[[106,742],[165,757],[253,704],[352,701],[403,738],[327,755],[222,692],[150,702],[84,719]]:[[658,484],[719,434],[732,287],[638,149],[663,60],[717,140],[630,318],[626,421],[628,476]]
 let pts=loose.map(([x,y],i)=>{let s=i<5?i/4:(9-i)/5
 return cvec(blend(-3+s*edge,x,t),blend(320+s*12,y+down,t)+(i<5?-95:76)*hop,blend(i<5?63:-4,21,t)+hop*135)})
 let curve=new T.CatmullRomCurve3(pts,true)
 loop.geometry.dispose();loop.geometry=new T.TubeGeometry(curve,112,4.5,9,true)
 /* 줄의 방향을 따라 돌려서, 고리는 줄을 감싸고 보석은 줄 바깥쪽으로 늘어져요 */
 charms.position.set(0,0,0)
 const at=blend([.075,.18,.31,.075][choice[1]],mobile?.012:.985,t),far=44/curve.getLength()
 hung.forEach((g,i)=>{const u=(at+i*far)%1,d=curve.getTangentAt(u);g.position.copy(curve.getPointAt(u));g.rotation.z=Math.atan2(d.y,d.x)+(hop*.43+Math.sin(t*13)*.05)*(i?-.6:1)})
 /* 키링은 넓은 자리에 걸어요. 세워 든 휴대폰에서는 종이 아래 오른쪽 */
 kHang.scale.setScalar(blend(1,mobile?.52:1,t));hangAt(curve.getPointAt(blend(.075,mobile?.35:.985,t)%1))
}
const v3pos=dense.attributes.position
/* 표지를 여닫는 동안 보이는 속지. 화면의 쪽(글과 단추)을 미리 그림으로 구워 3D 수첩 안에 넣어 두어요.
   여닫는 동안에는 이 그림만 움직이고, 다 펼친 다음 같은 자리의 진짜 쪽이 보여서 깜박이지 않아요.
   right: 표지 바로 아래의 쪽, left: 컴퓨터에서 표지 안쪽에 붙어 함께 넘어가는 왼쪽 */
const leafMat=side=>new T.MeshBasicMaterial({color:0xfff8e6,side,toneMapped:false})
const leaf={right:add(scene,new T.PlaneGeometry(500,1),leafMat(T.FrontSide),0,0,27.5),left:add(flap,new T.PlaneGeometry(500,1),leafMat(T.BackSide),0,18,-16),seen:{},job:0}
for(const m of [leaf.right,leaf.left])m.castShadow=m.receiveShadow=m.frustumCulled=false
{const a=leaf.left.geometry.attributes.uv;a.setX(0,1);a.setX(1,0);a.setX(2,1);a.setX(3,0)}
const fold3=(()=>{const g=surface(256,4),f=g.createLinearGradient(0,0,256,0);f.addColorStop(0,'rgba(43,22,9,.85)');f.addColorStop(.3,'rgba(43,22,9,.42)');f.addColorStop(1,'rgba(43,22,9,0)');g.fillStyle=f;g.fillRect(0,0,256,4)
 const m=add(scene,new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:tex(g),transparent:true,depthWrite:false,toneMapped:false}),0,0,28);m.castShadow=m.receiveShadow=m.frustumCulled=false;return m})()
/* 종이와 뒤표지는 덮인 크기(654)에서 펼친 크기(PH)로 자라요. 늘어난 만큼 쪽의 아래쪽이 드러나요 */
function leafSize(m,x,h){const a=m.geometry.attributes.position,u=m.geometry.attributes.uv;a.setXYZ(0,x,0,0);a.setXYZ(1,x+500,0,0);a.setXYZ(2,x,-h,0);a.setXYZ(3,x+500,-h,0);u.setY(2,1-h/PH);u.setY(3,1-h/PH);a.needsUpdate=u.needsUpdate=true}
const back0=backplate.geometry.attributes.position.array.slice()
function growBack(h){if(backplate.H===h)return;backplate.H=h;const a=backplate.geometry.attributes.position,d=h===654?0:h-654;for(let i=0;i<a.count;i++)a.setY(i,back0[i*3+1]-(back0[i*3+1]<-345?d:0));a.needsUpdate=true}
/* 지금 쪽의 그림을 3D 속지에 입혀요. 이미 입혔으면 그대로 두어요 */
const blankLeaf=(()=>{const g=surface(4,4);g.fillStyle='#fff8e6';g.fillRect(0,0,4,4);return tex(g)})()
function dressLeaf(){const job=++leaf.job,L=mobile?[['right',pages.children[side]]]:[['right',pages.children[1]],['left',pages.children[0]]]
 /* 내용이 바뀌었으면 새 그림이 올 때까지 빈 종이로 두어요. 이전 역할의 쪽이 비치면 안 돼요 */
 for(const [k,el] of L){const h=el?.outerHTML,m=leaf[k].material;if(leaf['h'+k]===h&&m.map)continue;leaf['h'+k]=h;leaf.seen[k]=null;if(m.map!==blankLeaf){m.map?.dispose();m.map=blankLeaf;m.needsUpdate=true}}
 return Promise.all(L.map(([k,el])=>el&&sheetImage(el).then(g=>{if(!g||job!==leaf.job||leaf.seen[k]===g)return
  leaf.seen[k]=g;const m=leaf[k].material,t=tex(g);t.generateMipmaps=false;t.minFilter=t.magFilter=T.LinearFilter;t.anisotropy=1;if(m.map!==blankLeaf)m.map?.dispose();m.map=t;m.needsUpdate=true;renderer.initTexture(t)
  if(closedNow())renderSoon()})))}
/* 덮여 있을 때 미리 입혀 두면 여는 순간에 기다리지 않아요 */
let dressAt=0
function dressSoon(){clearTimeout(dressAt);dressAt=setTimeout(()=>{if(closedNow()&&!busy)dressLeaf()},150)}
function pose(p,v){
 let q=1-(1-clamp(p/.7))**1.6
 flap.rotation.y=-Math.max(pi*q,zipLift())
 const flex=Math.sin(pi*q)
 for(let i=0;i<v3pos.count;i++)v3pos.setZ(i,6*flex*Math.cos(v3pos.getX(i)*pi/520))
 v3pos.needsUpdate=true;dense.computeVertexNormals()
 clip3.position.y=-14+v*150;clip3.visible=v<.98;clip3.scale.setScalar(1-soft(clamp((v-.63)/.37)))
 sets.forEach((g,j)=>g.visible=choice[1]===j&&q<.53)
 padFilm.material.opacity=1-soft(clamp((p-.06)/.2));padFilm.visible=thickShadow.visible=p<.26;flap.visible=p<.7||busy&&!mobile
 const offset=mobile&&!closedNow()?side*500:500
 scene.position.x=offset-500;zipPose(p)
 block.visible=p<.27;block.scale.x=block.scale.y=blend(1,.96,soft(clamp((p-.04)/.2)))
 /* 늘린 종이에 맞춘 뒤표지. 덮을 때는 처음 크기로 돌아가요 */
 const H=blend(654,PH,soft(clamp((p-.1)/.6))),shut=closedNow();growBack(H)
 leaf.right.visible=busy||shut;leaf.left.visible=!mobile&&busy;leaf.right.position.x=500;leafSize(leaf.right,0,H);leafSize(leaf.left,0,H)
 leaf.right.material.color.setScalar(blend(.86,1,q));leaf.left.material.color.setScalar(blend(.6,1,soft(clamp(q*2-1))))
 /* 들린 표지가 속지에 드리우는 그늘. 활짝 열리면 사라져요 */
 fold3.visible=busy&&q<1;fold3.position.set(500+250*(1-q)+125,-H/2,28);fold3.scale.set(500*(1-q)+250,H,1);fold3.material.opacity=.75*(1-q)
 accessories(v)
 /* 덮인 수첩이 책상에 드리운 그림자. 펼치는 동안에는 이 그림이 종이보다 앞에 있어서, 남겨 두면 종이가 새까맣게 덮여 보여요 */
 const under=1-soft(clamp((p-.04)/.2));padShadow.visible=edgeShadow.visible=under>0;padShadow.material.opacity=.47*under;edgeShadow.material.opacity=.52*under
 stringShadow.visible=pressShadow.visible=v<.8&&!zipOn();pressShadow.material.opacity=.42*(1-v);gemShadow.visible=v<.8&&deco.k==='gem'&&!zipOn();stringShadow.material.opacity= .42*(1-v);gemShadow.material.opacity=.5*(1-v)
 gemShadow.position.x=[87,172,288,87][choice[1]]
 penShadow.visible=fountain.visible;penShadow.position.set(fountain.position.x+505,fountain.position.y-6,-3);penShadow.rotation.z=fountain.rotation.z
 tilt.value.y=Math.sin(v*pi)*.36
 for(let a of [fountain,loop,charms]){if(a===fountain)a.position.x+=500;else if(a===loop)a.position.x=500;else a.position.x+=500}
 render()
 
}
const leftCover=add(scene,rounded(520,690,32,8),back,-20,-18,0)
const closedNow=()=>book.classList.contains('closed')
function panelPos(){
 const small=smallScreen()
 const x=small?0:atelier.offsetWidth,y=small?atelier.offsetHeight:0
 /* 지퍼 표지는 손잡이와 키링이 아래로 늘어져서 자리를 더 비워요 */
 if(zipOn()){const b=decoOn?tray.offsetHeight:y,side=decoOn?0:x,s=Math.min((innerWidth-side-26)/(small?620:735),(innerHeight-b-(decoOn||folded?10:20))/(decoOn?940:small&&folded?960:small?1080:1010));return 'translate('+side/2+'px,'+(-b/2)+'px) scale('+s+') translate(-775px,'+(small&&!folded&&!decoOn?-360:-396)+'px)'}
 if(decoOn){const t=tray.offsetHeight,s=Math.min((innerWidth-26)/620,(innerHeight-t-20)/(choice[1]===0?880:770));return 'translate(0px,'+(-t/2)+'px) scale('+s+') translate(-764px,'+(choice[1]===0?-280:-345)+'px)'}
 if(small&&folded){const s=Math.min((innerWidth-12)/606,(innerHeight-y-14)/(choice[1]===0?880:770));return 'translate(0px,'+(-y/2)+'px) scale('+s+') translate(-783px,'+(choice[1]===0?-280:-345)+'px)'}
 const s=Math.min((innerWidth-x-26)/735,(innerHeight-y-32)/893)
 return 'translate('+x/2+'px,'+(-y/2)+'px) scale('+s+') translate(-781px,-310px)'
}
function sync3(){
 if(busy)return
 let c=closedNow();atelier.hidden=!c||decoOn
 if(c)book.style.transform=panelPos()
 leftCover.visible=!c&&!mobile
 renderer.domElement.style.zIndex='1'
 if(!c)$('#closeBook').textContent=innerWidth<600?'표지':'표지 · 꾸미기'
 pose(c?0:1,c?0:1);if(c)dressSoon()
}
