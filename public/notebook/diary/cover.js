/* 표지를 여닫는 움직임과 꾸미기. 원본: Moria-Diary-V2 */
function prepareCover(opening){
 busy=true
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
 atelier.hidden=false
 const closed=panelPos(),low=stage.scrollTop   // low: 가로 화면에서 아래로 밀어 둔 만큼
 book.classList.add('turnCover');book.classList.remove('closed');layout(false)
 let opened='translate(0px,'+-low+'px) '+book.style.transform
 
 
 const startView=closed+' translateX('+(mobile&&!side?500:0)+'px)'
 const camera=book.animate([{transform:startView},{transform:opened+' translateX(0px)'}],{duration:1000,fill:'both'})
 camera.pause();renderer.domElement.style.zIndex=9
 /* 속지는 3D 수첩 안의 그림이 대신해요. 화면의 쪽은 다 펼쳐질 때쯤 그 밑에서 미리 준비해요 */
 dressLeaf()
 if(opening)for(const e of [nav,ribbon])e.style.transition='none'   // 덮여 있던 색인이 열 때 잠깐 비치지 않게
 function draw(p,v){
 let t=soft(clamp(p/.74))
 camera.currentTime=t*1000
 atelier.style.transform='translate'+(atelier.offsetWidth===innerWidth?'Y('+(t*102)+'%)':'X('+(-t*102)+'%)')
 atelier.style.pointerEvents='none'
 pages.style.visibility=p<.74?'hidden':''
 nav.style.opacity=ribbon.style.opacity=0
 leftCover.visible=false
 pose(p,v)
 }
 function complete(shut){
 camera.cancel();book.classList.remove('turnCover');book.classList.toggle('closed',shut)
 for(let e of [nav,ribbon])e.style.opacity=e.style.transition='';pages.style.visibility=''
 atelier.style.transform=atelier.style.pointerEvents=''
 busy=false;layout();if(!shut&&low)stage.scrollTop=low;if(shut&&zipOn()&&!decoOn)zipRun(0)
 }
 return {opening,reduced,draw,complete}
}
/* 손잡이를 아래로 쓸어내리면 숨기고, 위로 쓸어올리면 다시 보여요 */
let pull=null
atelier.addEventListener('pointerdown',e=>{pull=e.target.closest('#foldPanel')?e.clientY:null})
addEventListener('pointerup',e=>{const d=pull===null?0:e.clientY-pull;pull=null;if(Math.abs(d)>24&&!atelier.hidden&&(d>0)!==folded){const v=d>0;fold(v);pullSkip=true;setTimeout(()=>pullSkip=false,80)}})
let pullSkip=false
atelier.onchange=e=>{if(e.target.id==='firstView')tell('first',e.target.checked);if(e.target.id==='sfxOn')setSfx(e.target.checked)}
atelier.onclick=e=>{if(busy||pullSkip)return;let b=e.target.closest('button');if(!b)return;if(b.dataset.role)return setRole(b.dataset.role)
 if(b.id==='enter')return toggle()
 if(b.id==='foldPanel')return fold(!folded)
 if(b.id==='decoCover')return openDeco()
 if(b.id==='coverPic')return editCoverPics()
 if(b.dataset.group==null)return
 choice[+b.dataset.group]=+b.dataset.item
 try{if(VM.key)localStorage.setItem('tn-diary-look:'+VM.key,JSON.stringify(choice))}catch{}
 panel();table();dye();sync3();zipHello(+b.dataset.group)
}
dye()
window.addEventListener('resize',()=>{table();if(!busy)layout()})
Promise.all([document.fonts.load('76px h','수첩'),document.fonts.load('38px p','수첩 2027')]).catch(()=>{}).then(()=>{dye();if(photoSource.complete)cards.forEach(f=>f());renderSoon()})

finishHide().catch(console.warn)
