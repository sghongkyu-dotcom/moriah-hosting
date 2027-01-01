/* 폴라로이드: 사진을 고르면 즉석 사진기가 내려와 찰칵 찍고 인화지를 뱉어요. 문지르면 사진이 더 빨리 떠올라요.
   다 나온 사진은 스티커처럼 옮기고 돌리고 키울 수 있고(stickers.js), 떼면 서랍의 '폴라로이드'에 남아 다시 붙일 수 있어요.
   사진과 붙인 자리, 적은 글은 이 기기에만 보관하고 서버로 보내지 않아요 (tn-diary-pola). 그래서 서버로 가는 스티커 자료에서는 bare()가 빼요 */
const PW=400,PH2=480,POLA_MAX=12,isPola=id=>id.startsWith('p-')
let pola={pics:{}},polaJob=0,polaReady=true,polaWait={},printing=null
const polaURL=new Map()
const polaCount=()=>Object.keys(pola.pics).length
function bare(d){const r={...d,s:{}};for(const [k,L] of Object.entries(d.s)){const v=L.filter(a=>!isPola(a[0]));if(v.length)r.s[k]=v}return r}
const polaSpots=()=>{const s={};for(const [k,L] of Object.entries(deco.s)){const v=L.filter(a=>isPola(a[0]));if(v.length)s[k]=v}return s}
function keepPola(){if(!VM.key)return true;try{localStorage.setItem('tn-diary-pola:'+VM.key,JSON.stringify({pics:pola.pics,s:polaReady?polaSpots():polaWait}));return true}catch{return false}}
/* 인화지 한 장을 그려요: 살짝 바랜 색, 아래 넓은 여백에 손글씨 */
async function bakePola(id){
 const p=pola.pics[id],im=new Image();im.src=p.src;await Promise.all([im.decode(),document.fonts.load('38px p',p.t||'사진').catch(()=>{})])
 const g=surface(PW,PH2),S=352,W=Math.min(im.naturalWidth,im.naturalHeight)*100/(p.zoom||100)
 const paper=g.createLinearGradient(0,0,PW,PH2);paper.addColorStop(0,'#fffef9');paper.addColorStop(1,'#f4efe3');g.fillStyle=paper;g.fillRect(0,0,PW,PH2)
 g.imageSmoothingQuality='high';g.drawImage(im,(im.naturalWidth-W)*p.x/100,(im.naturalHeight-W)*p.y/100,W,W,24,24,S,S)
 tone(g,24,24,S,S,'#ffedcf','multiply',.42);tone(g,24,24,S,S,'#27324a','lighten',.38);const v=g.createRadialGradient(200,200,120,200,200,270);v.addColorStop(0,'#0000');v.addColorStop(1,'#1a120a4a');g.fillStyle=v;g.fillRect(24,24,S,S)
 g.strokeStyle='#00000022';g.lineWidth=2;g.strokeRect(24,24,S,S);g.strokeStyle='#d8cfba';g.lineWidth=1;g.strokeRect(.5,.5,PW-1,PH2-1)
 if(p.t){g.fillStyle='#3d3a36';g.textAlign='center';for(let z=42;z>18;z--){g.font=z+'px p';if(g.measureText(p.t).width<S-10)break}g.fillText(p.t,PW/2,438)}
 const blob=await new Promise(r=>g.canvas.toBlob(r,'image/jpeg',.9));return URL.createObjectURL(blob)
}
function setPola(id,url){const was=polaURL.get(id);polaURL.set(id,url);STK[id]=[PW,PH2];coverPics.delete(id);if(was)setTimeout(()=>URL.revokeObjectURL(was),4000)}
/* loadDeco()가 스티커를 읽은 뒤에 불러요. 사진을 다 그린 다음 쪽에 얹어요 */
function loadPola(){
 const job=++polaJob;for(const [id,u] of polaURL){URL.revokeObjectURL(u);delete STK[id];coverPics.delete(id)}polaURL.clear();pola={pics:{}};polaWait={};polaReady=true;if(printing)dropPrint()
 let o=null;try{o=VM.key&&JSON.parse(localStorage.getItem('tn-diary-pola:'+VM.key))}catch{}
 if(!o||typeof o.pics!=='object')return
 for(const [id,p] of Object.entries(o.pics||{}).slice(0,POLA_MAX))if(/^p-\w{1,20}$/.test(id)&&/^data:image\/jpeg;base64,[\w+/=]+$/.test(p?.src)){const n=(v,a,b,d)=>Number.isFinite(v)?Math.min(b,Math.max(a,v)):d,x=n(p.x,0,100,50);pola.pics[id]={src:p.src,x,y:n(p.y,0,100,x),zoom:n(p.zoom,100,300,100),t:String(p.t||'').slice(0,14)}}   // 예전 사진은 y 없이 x 하나로 맞췄어요
 for(const [k,L] of Object.entries(o.s||{}))if(/^[thcm](c|-?\d:\d(@\d{4}-\d\d)?)$/.test(k)&&Array.isArray(L)){const v=L.filter(a=>Array.isArray(a)&&pola.pics[a[0]]&&a.slice(1,5).every(Number.isFinite)).slice(0,LIMIT);if(v.length)polaWait[k]=v}
 if(!polaCount())return;polaReady=false
 Promise.all(Object.keys(pola.pics).map(id=>bakePola(id).then(u=>[id,u],()=>[id,null]))).then(L=>{
  if(job!==polaJob)return L.forEach(([,u])=>u&&URL.revokeObjectURL(u))
  for(const [id,u] of L)if(u)setPola(id,u);else delete pola.pics[id]
  for(const [k,L] of Object.entries(polaWait)){const v=L.filter(a=>STK[a[0]]);if(v.length)deco.s[k]=[...v,...(deco.s[k]||[])]}
  polaReady=true;polaWait={};if(picked)picked=null
  if(!busy&&!drag&&!closedNow())layStickers();else if(closedNow()&&!busy){paint()}drawCover();if(decoOn){placeGrip();drawTray()}
 })
}
/* 서랍의 '폴라로이드' 칸 */
const polaShelf=()=>'<label class=shoot><input type=file accept="image/*" id=polaFile aria-label="사진 고르기"><svg viewBox="0 0 48 44" width=48 height=44 aria-hidden=true><rect x=3 y=9 width=42 height=25 rx=6 fill="#fffaf0" stroke="#275844" stroke-width=2 /><path d="M3 22h42" stroke="#b9473a" stroke-width=4 /><circle cx=24 cy=21 r=8.5 fill="#275844" stroke="#fffaf0" stroke-width=2 /><circle cx=22 cy=19 r=2.4 fill="#fff9" /><rect x=34 y=12 width=7 height=5 rx=1.5 fill="#e8c274" /><path d="M10 34h28v7H10z" fill="#fff" stroke="#275844" stroke-width=1.6 /></svg><small>사진 찍기</small></label>'

/* ---------- 찍고 인화하기 ---------- */
async function snapPola(file){
 if(printing)finishPrint();if(polaCount()>=POLA_MAX)return toast('사진은 '+POLA_MAX+'장까지 보관해요. 안 쓰는 사진을 크게 보고 버려 주세요')
 const who=VM.key,job=polaJob;let src;try{src=await shrink(file,720)}catch{return toast('이 사진은 열 수 없어요. JPG나 PNG 사진을 골라 주세요')}
 if(!decoOn||VM.key!==who||job!==polaJob||busy)return
 const id='p-'+Date.now().toString(36);pola.pics[id]={src,x:50,y:50,zoom:100,t:''}
 let url;try{url=await bakePola(id)}catch{delete pola.pics[id];return toast('이 사진은 열 수 없어요. 다른 사진을 골라 주세요')}
 if(!decoOn||job!==polaJob){delete pola.pics[id];return URL.revokeObjectURL(url)}
 setPola(id,url);if(!keepPola()){delete pola.pics[id];delete STK[id];polaURL.delete(id);URL.revokeObjectURL(url);keepPola();return toast('이 기기에 저장할 자리가 부족해요. 안 쓰는 사진을 버리고 다시 해 주세요')}
 const p=places()[0],n=(deco.s[p.key]||[]).length;if(n>=LIMIT){drawTray();return toast('이 쪽은 가득 찼어요. 사진은 서랍에 넣어 두었어요')}
 const o=printing={id,key:p.key,x:500+(n*137%5-2)*45,y:440+(n*89%5-2)*36,r:Math.round(Math.random()*10-5),d:0};picked=null;placeGrip();drawTray()
 if(calm()){sfx('snap');return finishPrint()}
 const w=FIRST(id)/1000*p.w,h=w*PH2/PW,cx=p.x+o.x/1000*p.w,cy=p.y+o.y/1000*p.h,cw=Math.max(150,w+44),ch=cw*.62,left=Math.min(innerWidth-cw/2-6,Math.max(cw/2+6,cx))
 const cam3=document.createElement('div');cam3.id='polaCam';cam3.style.cssText='left:'+(left-cw/2)+'px;width:'+cw+'px;height:'+ch+'px'
 cam3.innerHTML='<svg viewBox="0 0 200 124" width=100% height=100%><defs><linearGradient id=pcA x2=0 y2=1><stop offset=0 stop-color="#fffdf5"/><stop offset=1 stop-color="#e6dcc6"/></linearGradient><linearGradient id=pcB x2=0 y2=1><stop offset=0 stop-color="#3a7359"/><stop offset=1 stop-color="#1c4534"/></linearGradient><radialGradient id=pcC cx=.35 cy=.3><stop offset=0 stop-color="#8fb4c9"/><stop offset=.35 stop-color="#2b4354"/><stop offset=1 stop-color="#0c1216"/></radialGradient></defs><path d="M16 0h168q8 0 8 9v78H8V9q0-9 8-9z" fill="url(#pcA)"/><path d="M8 84h184l6 26q2 12-10 12H12Q0 122 2 110z" fill="url(#pcB)"/><rect x=22 y=112 width=156 height=6 rx=3 fill="#0d2018"/><circle cx=100 cy=46 r=33 fill="#efe5cf" stroke="#cdbf9f"/><circle cx=100 cy=46 r=26 fill="#26332d"/><circle cx=100 cy=46 r=18 fill="url(#pcC)"/><circle cx=93 cy=39 r=4.5 fill="#fffb"/><rect x=146 y=14 width=32 height=20 rx=5 fill="#2b2b28"/><rect class=lamp x=149 y=17 width=26 height=14 rx=3 fill="#f6ecc8"/><circle cx=34 cy=26 r=9 fill="#b9473a" stroke="#8b2f25"/><path d="M22 62h30M22 68h30M22 74h30" stroke="#b9473a" stroke-width=3 /><path d="M22 68h30" stroke="#e3b257" stroke-width=3 /><text x=163 y=74 text-anchor=middle font-size=12 fill="#7c6a4c" style="font-family:h">Moriah</text></svg><i></i>'
 const slot=document.createElement('div');slot.className='polaSlot';slot.style.cssText='left:'+(left-w/2)+'px;top:'+(ch*.93)+'px;width:'+w+'px;height:'+(h+6)+'px'
 const sheet=document.createElement('div');sheet.className='polaSheet';sheet.style.cssText='width:'+w+'px;height:'+h+'px';sheet.innerHTML='<img alt="" draggable=false src="'+url+'"><b></b>';slot.append(sheet)
 document.body.append(slot,cam3);Object.assign(o,{cam:cam3,slot,sheet,w,h,cx,cy});showDev()
 const go=(el,k,opt)=>el.animate(k,{fill:'both',...opt}).finished.catch(()=>{}),mine=()=>printing===o
 sheet.style.transform='translateY(-100%)';await go(cam3,[{transform:'translateY(-105%)'},{transform:'none'}],{duration:380,easing:'cubic-bezier(.2,1.2,.4,1)'});if(!mine())return
 await new Promise(r=>setTimeout(r,160));if(!mine())return;sfx('snap');const flash=document.createElement('div');flash.className='polaFlash';document.body.append(flash);o.flash=flash;go(flash,[{opacity:.85},{opacity:0}],{duration:420,easing:'ease-out'}).then(()=>flash.remove())
 await new Promise(r=>setTimeout(r,330));if(!mine())return;o.motor=sfx('print');go(cam3,[0,1,-1,1,-1,0].map(v=>({transform:'translate('+v*.6+'px,0)'})),{duration:110,iterations:10})
 await go(sheet,[{transform:'translateY(-100%)'},{transform:'translateY(-62%)',offset:.34},{transform:'translateY(-58%)',offset:.42},{transform:'translateY(0)'}],{duration:1160,easing:'linear'});if(!mine())return
 /* 뱉은 사진이 쪽 위로 내려앉아요 */
 sheet.getAnimations().forEach(a=>a.cancel());sheet.classList.add('out');sheet.style.cssText='left:'+(cx-w/2)+'px;top:'+(cy-h/2)+'px;width:'+w+'px;height:'+h+'px;transform:rotate('+o.r+'deg)';document.body.append(sheet);slot.remove()
 go(cam3,[{transform:'none'},{transform:'translateY(-110%)'}],{duration:360,delay:160,easing:'ease-in'}).then(()=>cam3.remove())
 await go(sheet,[{transform:'translate('+(left-cx)+'px,'+(ch*.93+h/2-cy)+'px)'},{transform:'translateY(-14px) rotate('+o.r*1.6+'deg) scale(1.08)',offset:.7},{transform:'rotate('+o.r+'deg)'}],{duration:520,easing:'cubic-bezier(.4,.1,.3,1)'});if(!mine())return
 sfx('press');toast('사진을 문지르면 더 빨리 나타나요');o.live=true;let last=performance.now()
 const dev=now=>{if(!mine())return;o.d=Math.min(1,o.d+Math.min(100,now-last)/6500);last=now;showDev();if(o.d>=1)return finishPrint();requestAnimationFrame(dev)};requestAnimationFrame(dev)
}
/* 잿빛 막이 걷히며 색이 차오르는 정도 */
function showDev(){const o=printing,d=o.d,im=o.sheet.firstChild,b=o.sheet.lastChild;b.style.opacity=1-soft(clamp(d/.86));im.style.filter='saturate('+(.25+.75*d)+') contrast('+(.55+.45*d)+') brightness('+(1.22-.22*d)+')'}
addEventListener('pointermove',e=>{const o=printing;if(!o?.live)return;const r=o.sheet.getBoundingClientRect();if(e.clientX<r.left-8||e.clientX>r.right+8||e.clientY<r.top-8||e.clientY>r.bottom+8){o.px=null;return}
 if(o.px!=null){const m=Math.hypot(e.clientX-o.px,e.clientY-o.py);o.d=Math.min(1,o.d+m/1500);o.rub=(o.rub||0)+m;const now=performance.now();if(o.rub>38&&now-(o.rt||0)>120){o.rub=0;o.rt=now;sfx('rub')}}o.px=e.clientX;o.py=e.clientY},true)
function clearPrint(o){o.motor?.stop();for(const k of ['cam','slot','flash'])o[k]?.remove();const s=o.sheet;if(s)requestAnimationFrame(()=>requestAnimationFrame(()=>s.remove()))}
/* 끝까지 기다리지 않고 다른 일을 해도 사진은 그 자리에 붙어요 */
function finishPrint(){const o=printing;if(!o)return;printing=null
 if(STK[o.id]&&(deco.s[o.key]||[]).length<LIMIT)change(()=>{(deco.s[o.key]||=[]).push([o.id,o.x,o.y,FIRST(o.id),o.r]);const p=places().some(v=>v.key===o.key);picked=p&&decoOn?{key:o.key,i:deco.s[o.key].length-1}:null});clearPrint(o)}
function dropPrint(){const o=printing;printing=null;if(o)clearPrint(o)}

/* 골라 둔 폴라로이드의 사진을 인화지 안에서 맞춰요. 인화지째 옮기고 키우는 것은 stickers.js 예요 */
function fitPola(){
 const a=nowStick(),id=a?.[0],p=a&&pola.pics[id];if(!p)return
 openFit({src:p.src,x:p.x,y:p.y,zoom:p.zoom,box:()=>{const a=nowStick(),q=a&&places().find(v=>v.key===picked.key);if(!q||a[0]!==id)return null;const b=boxOf(q,a),t=b.r*pi/180,d=b.h*40/PH2;return {x:b.x+Math.sin(t)*d,y:b.y-Math.cos(t)*d,w:b.w*352/PW,h:b.w*352/PW,r:b.r}},
  keep:async v=>{if(pola.pics[id]!==p)return;p.src=v.pic||p.src;p.x=v.x;p.y=v.y;p.zoom=v.zoom;const ok=keepPola(),job=polaJob,u=await bakePola(id).catch(()=>null);if(!u)return ok;if(job!==polaJob||pola.pics[id]!==p){URL.revokeObjectURL(u);return ok}
   const im=new Image();im.src=u;await im.decode().catch(()=>{});setPola(id,u);refreshPola();return ok}})}
/* ---------- 크게 보기 ---------- 글을 적고, 보일 자리를 맞추고, 버릴 수 있어요 */
function viewPola(id){
 const p=pola.pics[id];if(!p||busy)return;if(printing)finishPrint();let sure=false,seq=0
 modal('폴라로이드','<div class=polaBig><img alt="'+E(p.t||'사진')+'" src="'+polaURL.get(id)+'"></div><div class=fitRow><button type=button class=soft id=polaFit>위치·크기 맞추기</button></div><label>사진 아래 글<input id=polaText maxlength=14 value="'+E(p.t)+'" placeholder="예) 여름성경학교"></label><p id=polaMsg role=status></p><div class=polaActs><button type=button class=soft id=polaDrop>사진 버리기</button></div><p><small>사진과 글은 이 기기에만 보관하고 서버로 보내지 않아요.</small></p>')
 ops.classList.add('polaOn');sfx('lift')
 const redo=async()=>{const n=++seq,job=polaJob,u=await bakePola(id).catch(()=>null);if(!u)return;if(n!==seq||job!==polaJob||!pola.pics[id])return URL.revokeObjectURL(u);setPola(id,u);const b=ops.querySelector('.polaBig img');if(b)b.src=u;refreshPola()}
 const save=()=>{$('#polaMsg').textContent=keepPola()?'':'이 기기에 저장할 자리가 부족해서 지금만 보여요.'}
 $('#polaText').oninput=e=>{p.t=e.target.value.slice(0,14);redo()};$('#polaText').onchange=()=>{p.t=p.t.trim();save();redo()}
 $('#polaFit').onclick=()=>{ops.close();fitPola()}
 $('#polaDrop').onclick=()=>{if(!sure){sure=true;$('#polaMsg').textContent='한 번 더 누르면 사진을 지워요. 되돌릴 수 없어요.';return}
  putDown();for(const k in deco.s){deco.s[k]=deco.s[k].filter(a=>a[0]!==id);if(!deco.s[k].length)delete deco.s[k]}past=[];picked=null;delete pola.pics[id];keepPola();ops.close();sfx('peel');refreshPola();coverPics.delete(id);delete STK[id];if(decoOn)drawTray();toast('사진을 버렸어요')}
}
ops.addEventListener('close',()=>{if(!ops.open)ops.classList.remove('polaOn')})
function refreshPola(){paperCache.clear();layStickers();drawCover();if(decoOn){placeGrip();drawTray()}else warmSheets()}
tray.addEventListener('change',e=>{if(e.target.id!=='polaFile')return;const f=e.target.files[0];e.target.value='';if(f)snapPola(f)})
