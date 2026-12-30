/* 표지를 여닫는 움직임과 꾸미기. 원본: Moria-Diary-V2 */
function prepareCover(opening){
 busy=true
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
 atelier.hidden=false
 const closed=panelPos()
 book.classList.add('turnCover');book.classList.remove('closed');layout(false)
 let opened=book.style.transform
 
 
 const startView=closed+' translateX('+(mobile&&!side?500:0)+'px)'
 const camera=book.animate([{transform:startView},{transform:'translate(0px,0px) '+opened+' translateX(0px)'}],{duration:1000,fill:'both'})
 camera.pause();renderer.domElement.style.zIndex=9;book.classList.add("underlay")
 const fly=document.createElement('div');fly.className='fly';fly.style.left=(mobile?side*500:500)+'px';const leafPage=pages.firstElementChild.cloneNode(true);keepScroll(pages.firstElementChild,leafPage);fly.append(leafPage);fly.inert=true;book.append(fly)
 function draw(p,v){
 let t=soft(clamp(p/.74)),leaf=soft(clamp((p-.3)/.7))
 camera.currentTime=t*1000;book.style.setProperty("--opened",clamp((p-.61)*11))
 atelier.style.transform='translate'+(atelier.offsetWidth===innerWidth?'Y('+(t*102)+'%)':'X('+(-t*102)+'%)')
 atelier.style.pointerEvents='none'
 pages.style.opacity=clamp((p-.15)*5)
 leftCover.visible=false
 if(PH>654){const cut=(PH-654)*(1-soft(clamp((p-.1)/.6)))+'px';pages.style.clipPath='inset(0 '+(side?0:500)+'px '+cut+' '+(side?500:0)+'px)';fly.style.clipPath='inset(0 0 '+cut+' 0)'}
 if(!mobile)pages.style.clipPath='inset(0 0 0 '+(50*(1-soft(clamp((p-.62)/.37))))+'%)'
 fly.style.transform='perspective(2200px) rotateY('+(-180*leaf)+'deg) skewY('+(-3*Math.sin(leaf*pi))+'deg)'
 fly.style.opacity=clamp(p*6)*clamp((1-p)*15)
 fly.firstChild.style.opacity=leaf>.5?1:0
 nav.style.opacity=ribbon.style.opacity=clamp((p-.75)*4)
 pose(p,v)
 }
 function complete(shut){
 camera.cancel();fly.remove();book.classList.remove('turnCover','underlay');book.classList.toggle('closed',shut)
 for(let e of [pages,nav,ribbon])e.style.opacity=''
 atelier.style.transform=atelier.style.pointerEvents=''
 busy=false;layout()
 }
 return {opening,reduced,draw,complete}
}
/* 손잡이를 아래로 쓸어내리면 숨기고, 위로 쓸어올리면 다시 보여요 */
let pull=null
atelier.addEventListener('pointerdown',e=>{pull=e.target.closest('#foldPanel')?e.clientY:null})
addEventListener('pointerup',e=>{const d=pull===null?0:e.clientY-pull;pull=null;if(Math.abs(d)>24&&!atelier.hidden&&(d>0)!==folded){const v=d>0;fold(v);pullSkip=true;setTimeout(()=>pullSkip=false,80)}})
let pullSkip=false
atelier.onchange=e=>{if(e.target.id==='firstView')tell('first',e.target.checked)}
atelier.onclick=e=>{if(busy||pullSkip)return;let b=e.target.closest('button');if(!b)return;if(b.dataset.role)return setRole(b.dataset.role)
 if(b.id==='enter')return toggle()
 if(b.id==='foldPanel')return fold(!folded)
 if(b.id==='decoCover')return openDeco()
 if(b.id==='coverPic')return editCoverPics()
 if(b.dataset.group==null)return
 choice[+b.dataset.group]=+b.dataset.item
 try{if(VM.key)localStorage.setItem('tn-diary-look:'+VM.key,JSON.stringify(choice))}catch{}
 panel();table();dye();sync3()
}
dye()
window.addEventListener('resize',()=>{table();if(!busy)layout()})
Promise.all([document.fonts.load('76px h','수첩'),document.fonts.load('38px p','수첩 2027')]).catch(()=>{}).then(()=>{dye();if(photoSource.complete)cards.forEach(f=>f());renderSoon()})

finishHide().catch(console.warn)
