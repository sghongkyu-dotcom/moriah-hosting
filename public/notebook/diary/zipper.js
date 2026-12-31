/* 표지 장식 '지퍼': 투명한 주머니에 지퍼가 달려 있어요. 손잡이를 옆으로 당기면 이가 하나씩 벌어지고 스티커 서랍이 열려요.
   도로 당기거나 완료를 누르면 닫혀요. 표지에 붙인 스티커와 사진은 비닐 안쪽에 들어가 보여요. 자리는 표지 크기 520×690 기준이에요 */
const zip={z:0,to:0,on:0,at:0,lean:0,seen:-1,held:null,skip:false},ZX=[44,474],ZY=50
const zipOn=()=>choice[1]===3,zipX=()=>ZX[0]+(ZX[1]-ZX[0])*zip.z
const zipSet=group(flap);sets.push(zipSet)
cards.push(card(zipSet,232,252,286,282,.09,18,'note'),card(zipSet,372,398,152,172,-.14,24,'main',1))
const zipPlane=(g,w,h,x,y,z)=>{const m=add(zipSet,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex(g),transparent:true,depthWrite:false,toneMapped:false}),x,y,z);m.castShadow=m.receiveShadow=false;m.renderOrder=2;return m}
/* 비닐: 빛이 비스듬히 지나가고, 가장자리는 눌러 붙인 자국이 있어요. 끈이 지나가는 자리는 비워요 */
{const g=surface(1040,1380);g.scale(2,2);g.beginPath();g.roundRect(20,38,480,632,18);g.save();g.clip()
 g.fillStyle='rgba(255,255,255,.07)';g.fillRect(0,0,520,690)
 for(const [x,w,a] of [[70,46,.17],[128,12,.13],[330,84,.12],[430,16,.16]]){const s=g.createLinearGradient(x,0,x+w,w*.4);s.addColorStop(0,'#fff0');s.addColorStop(.5,'rgba(255,255,255,'+a+')');s.addColorStop(1,'#fff0');g.fillStyle=s;g.save();g.transform(1,0,-.42,1,150,0);g.fillRect(x-20,0,w+40,690);g.restore()}
 g.restore();g.lineWidth=7;g.strokeStyle='rgba(255,255,255,.16)';g.beginPath();g.roundRect(24,42,472,624,15);g.stroke();g.lineWidth=1;g.strokeStyle='rgba(255,255,255,.55)';g.beginPath();g.roundRect(20.5,38.5,479,631,18);g.stroke();g.strokeStyle='rgba(40,20,8,.28)';g.beginPath();g.roundRect(28,46,464,616,12);g.stroke()
 g.globalCompositeOperation='destination-out';g.lineWidth=13;g.beginPath();g.moveTo(0,STRAP(0)-1);g.lineTo(520,STRAP(520)-1);g.stroke()
 zipPlane(g,520,690,260,345,42)}
const zipInk=surface(1000,280),zipFilm=zipPlane(zipInk,500,140,260,ZY+44,43)
/* 왼쪽 위가 (10, ZY-26) 인 그림. X 왼쪽은 벌어진 곳, 오른쪽은 물린 곳이에요 */
function drawZip(){
 const g=zipInk,X=zipX(),open=x=>x<X?Math.min(15,(X-x)*.2)*Math.min(1,(x-14)/34):0;zip.seen=zip.z
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,1000,280);g.setTransform(2,0,0,2,-20,-2*(ZY-26))
 const edge=(side,off)=>{for(let x=26;x<=494;x+=4)g.lineTo(x,ZY+side*off+(side>0?open(x):0))}
 /* 벌어진 틈 안쪽 */
 if(zip.z>.01){g.beginPath();for(let x=26;x<=X;x+=4)g.lineTo(x,ZY-1);for(let x=X;x>=26;x-=4)g.lineTo(x,ZY+1+open(x));g.closePath();g.fillStyle='#1c0d06d9';g.fill()}
 /* 위아래 천 */
 for(const s of [-1,1]){g.beginPath();edge(s,2);for(let x=494;x>=26;x-=4)g.lineTo(x,ZY+s*15+(s>0?open(x):0));g.closePath();const f=g.createLinearGradient(0,ZY-15,0,ZY+30);f.addColorStop(0,'#6d5a45');f.addColorStop(.35,'#4c3c2d');f.addColorStop(1,'#5c4a38');g.save();g.shadowColor='#1a0a0488';g.shadowBlur=6;g.shadowOffsetY=3;g.fillStyle=f;g.fill();g.restore()
  g.setLineDash([4,3]);g.lineWidth=.9;g.strokeStyle='#e3cfa9a0';g.beginPath();edge(s,11.5);g.stroke();g.setLineDash([])}
 /* 이 */
 for(let x=30,i=0;x<=490;x+=4.3,i++)for(const s of [-1,1]){if(x>X&&(i+(s>0))%2)continue;const y=ZY+(s>0?open(x):0),shut=x>X;g.fillStyle='#6b4a1c';g.fillRect(x-1.4,y+(shut?-4:s>0?.5:-6.5),3.3,shut?8.4:6.4);g.fillStyle=i%2?'#e9c57c':'#cfa355';g.fillRect(x-1.7,y+(shut?-4.4:s>0?0:-7),2.9,shut?7.6:5.8);g.fillStyle='#fff4cf';g.fillRect(x-1.5,y+(shut?-4:s>0?.4:-6.6),1,shut?3:2)}
 for(const x of [25,495]){g.fillStyle='#8d6829';g.fillRect(x-3,ZY-9,6,19);g.fillStyle='#f0d596';g.fillRect(x-2,ZY-8,1.4,16)}
 /* 손잡이 */
 const gold2=g.createLinearGradient(X-13,ZY-13,X+13,ZY+14);gold2.addColorStop(0,'#fff0c4');gold2.addColorStop(.4,'#d9ac5b');gold2.addColorStop(1,'#8a6124')
 g.save();g.shadowColor='#1a0a04aa';g.shadowBlur=9;g.shadowOffsetX=3;g.shadowOffsetY=5;g.fillStyle=gold2;g.beginPath();g.moveTo(X-13,ZY-11);g.quadraticCurveTo(X,ZY-15,X+13,ZY-9);g.lineTo(X+11,ZY+10);g.quadraticCurveTo(X,ZY+15,X-13,ZY+12);g.closePath();g.fill();g.restore()
 g.save();g.translate(X,ZY+3);g.rotate(zip.lean);g.shadowColor='#1a0a0499';g.shadowBlur=10;g.shadowOffsetX=4;g.shadowOffsetY=7
 g.strokeStyle=gold2;g.lineWidth=3.4;g.beginPath();g.ellipse(0,9,5.5,9,0,0,7);g.stroke();g.fillStyle='#d3a552';g.beginPath();g.roundRect(-8.5,16,17,47,8);g.fill();g.shadowColor='transparent'
 g.fillStyle='#f3d897';g.beginPath();g.roundRect(-6.5,18,4,42,3);g.fill();g.fillStyle='#8a6124';g.font='bold 15px h';g.textAlign='center';g.fillText('M',1.5,47);g.restore()
 zipFilm.material.map.needsUpdate=true
}
drawZip()
function zipPaint(){drawZip();if(busy)return;const m=renderer.shadowMap;m.autoUpdate=false;render();m.autoUpdate=true}
/* 손을 떼거나 단추를 누르면 끝까지 저절로 당겨져요 */
function zipTo(v){
 if(!zipOn()||!closedNow()){if(zip.z!==v){zip.z=zip.to=v;drawZip()}return}
 if(zip.to===v&&(zip.on||zip.z===v))return;zip.to=v;const far=Math.abs(v-zip.z);if(far>.12)sfx('zip',{v:.5+far*.5,rate:v?1:1.1})
 if(calm()){zip.z=v;zip.lean=0;return zipPaint()}
 const from=zip.z,t0=performance.now(),dur=90+400*far,run=zip.on=zip.at+1;zip.at=run
 const f=now=>{if(zip.on!==run)return;const u=clamp((now-t0)/dur),e=soft(u);zip.z=from+(v-from)*e;zip.lean=Math.sin(u*pi)*(v>from?.5:-.5);if(u===1){zip.on=0;zip.lean=0}zipPaint();if(u<1)requestAnimationFrame(f)}
 requestAnimationFrame(f)
}
const zipAt=e=>{const [x,y]=kAt(e);return [x-500,y+18]}
function onZip(e){if(!zipOn()||busy||!closedNow()||ops.open||printing||!e.target.closest?.('#stage'))return false;const [x,y]=zipAt(e),near=Math.max(26,24/(book.getBoundingClientRect().width/1000));return Math.abs(x-zipX())<near&&y>ZY-26&&y<ZY+78}
addEventListener('pointerdown',e=>{zip.skip=false;if(zip.held||e.button||!e.isPrimary||!onZip(e))return
 e.stopImmediatePropagation();e.preventDefault();zip.skip=true;zip.on=0;zip.held={id:e.pointerId,dx:zipAt(e)[0]-zipX(),from:zip.z,go:false,tooth:zip.z,t:0,v:0};document.body.classList.add('grab')},true)
addEventListener('pointermove',e=>{const h=zip.held
 if(!h){if(e.pointerType==='mouse'&&!e.buttons&&zipOn()&&onZip(e))document.body.classList.add('overKey');return}
 if(h.id!==e.pointerId)return;e.stopImmediatePropagation();const z=clamp((zipAt(e)[0]-h.dx-ZX[0])/(ZX[1]-ZX[0]));if(!h.go&&Math.abs(z-h.from)<.012)return
 h.go=true;const now=performance.now(),n=Math.floor(Math.abs(z-h.tooth)*48);if(n&&now-h.t>11){const many=Math.min(4,n);for(let i=0;i<many;i++)sfx('tooth',{at:i*.009,rate:.95+Math.min(.35,n*.05)});h.tooth=z;h.t=now}
 zip.lean=Math.max(-.6,Math.min(.6,(z-zip.z)*14))*.5+zip.lean*.5;zip.z=z;zipPaint()},true)
function zipDrop(e){const h=zip.held;if(!h||h.id!==e.pointerId)return;e.stopImmediatePropagation();zip.held=null;document.body.classList.remove('grab')
 const open=h.go?zip.z>(h.from>.5?.72:.28):h.from<.5;zip.to=-1;if(open){if(decoOn)zipTo(1);else openDeco()}else if(decoOn)closeDeco();else zipTo(0)}
addEventListener('pointerup',zipDrop,true);addEventListener('pointercancel',zipDrop,true)
addEventListener('click',e=>{if(zip.skip&&e.detail){zip.skip=false;e.stopImmediatePropagation();e.preventDefault()}},true)
/* 처음 고르면 한 번 살짝 당겨 보여 줘요 */
function zipHello(k){if(k!==1||!zipOn())return;toast('지퍼를 옆으로 당기면 스티커 주머니가 열려요');if(calm())return;zipTo(.16);setTimeout(()=>{if(!decoOn&&!zip.held&&zip.to===.16)zipTo(0)},520)}
