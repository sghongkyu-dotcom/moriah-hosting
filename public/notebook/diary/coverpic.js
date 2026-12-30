/* 표지에 끼운 사진 네 칸. 0 큰 사진, 1~3 작은 사진. 칸마다 내 사진(pic)이나 우리 반 친구(kid, 담임교사만)를 넣어요.
   사진은 이 기기에만 보관하고 서버로 보내지 않아요. 친구는 번호만 적어 두고, 사진은 명단에서 그때그때 가져와요.
   비워 둔 칸에는 단체사진(부장·간사), 내 사진(사역교사), 풍경 그림이 차례로 들어가요. 그리는 곳은 scene.js 의 card */
let coverPix={spots:[null,null,null,null],film:true},cpAt=0,cpTurn=0
const CP_NAME=['큰 사진','작은 사진 1','작은 사진 2','작은 사진 3'],cpShown=()=>[[0,1,2,3],[0,1],[1,2,3]][choice[1]],cpKids=()=>VM.k==='t'?VM.kids:[]
const cpSrc=s=>!s?'':s.pic||cpKids().find(k=>k.id===s.kid)?.img||'',cpImgs=new Map()
function resetCoverPics(){coverPix={spots:[null,null,null,null],film:true};cpAt=cpTurn=0;cpImgs.clear()
 try{const o=VM.key&&JSON.parse(localStorage.getItem('tn-diary-cover:'+VM.key));if(!o||!Array.isArray(o.spots))return;coverPix.film=o.film!==false
  coverPix.spots=[0,1,2,3].map(i=>{const s=o.spots[i],n=(v,a,b,d)=>Number.isFinite(v)?Math.min(b,Math.max(a,v)):d;if(!s)return null;const r={x:n(s.x,0,100,50),y:n(s.y,0,100,50),zoom:n(s.zoom,100,300,100)};if(/^data:image\/jpeg;base64,[\w+/=]+$/.test(s.pic))return {...r,pic:s.pic};return typeof s.kid==='string'?{...r,kid:s.kid}:null})}catch{}}
function keepCoverPics(){if(!VM.key)return true;try{localStorage.setItem('tn-diary-cover:'+VM.key,JSON.stringify(coverPix));return true}catch{return false}}
/* 이 칸에 넣을 그림. 아직 읽는 중이면 다 읽은 뒤에 다시 그려요 */
function cpImage(i){const src=cpSrc(coverPix.spots[i]);if(!src)return null;let im=cpImgs.get(src);if(!im){im=new Image();cpImgs.set(src,im);im.onload=cpDraw;im.src=src}return im.complete&&im.naturalWidth?im:null}
function cpDraw(){cards.forEach(f=>f());renderSoon();if(ops.open)cpPreview()}
/* 칸에 맞게 잘라 그려요. 그렸으면 true */
function cpCut(g,i,x,y,w,h){const im=cpImage(i);if(!im)return false;const s=coverPix.spots[i],k=Math.max(w/im.naturalWidth,h/im.naturalHeight)*s.zoom/100,W=w/k,H=h/k;g.fillStyle='#e9dfc9';g.fillRect(x,y,w,h);g.imageSmoothingQuality='high';g.drawImage(im,(im.naturalWidth-W)*s.x/100,(im.naturalHeight-H)*s.y/100,W,H,x,y,w,h);return true}
function cpPreview(){for(const c of ops.querySelectorAll('canvas[data-cp]')){const i=+c.dataset.cp,g=c.getContext('2d'),[w,h]=[c.width,c.height];g.clearRect(0,0,w,h);if(!cpCut(g,i,0,0,w,h))cut(g,i?[0,.33,.56,.8][i]:.7,0,0,w,h);if(i&&coverPix.film&&choice[1]!==1){tone(g,0,0,w,h,'#888','saturation',1);tone(g,0,0,w,h,'#f3e3c6','multiply',.55)}}}
function editCoverPics(){
 const shown=cpShown();if(!shown.includes(cpAt))cpAt=shown[0]
 const s=coverPix.spots[cpAt],K=cpKids(),slide=(k,t,a,b)=>'<label>'+t+'<input type=range data-cps='+k+' min='+a+' max='+b+' value='+s[k]+'></label>',top=ops.open?ops.scrollTop:0
 modal('표지 사진','<p style="margin:4px 0 10px"><small>바꿀 칸을 누르고 사진을 골라 주세요.</small></p><div class="cpics n'+choice[1]+'">'+shown.map(i=>'<button type=button data-cpi='+i+' aria-pressed="'+(i===cpAt)+'" aria-label="'+CP_NAME[i]+(coverPix.spots[i]?'':' 비어 있음')+'"><canvas data-cp='+i+' width='+(i?choice[1]===1?270:208:496)+' height='+(i?choice[1]===1?202:228:608)+'></canvas></button>').join('')+'</div>'
 +(K.length?'<button type=button class=primary id=cpFill>'+(coverPix.spots.some(v=>v?.kid)?'다른 친구들로 바꾸기':'우리 반 사진으로 채우기')+'</button>':'')
 +'<h2>'+CP_NAME[cpAt]+'</h2><div class=line style="justify-content:flex-start;gap:8px"><label class="'+(K.length?'soft':'primary')+' pick">내 사진 고르기<input type=file accept="image/*" id=cpFile></label>'+(s?'<button type=button class=soft id=cpOff>비우기</button>':'')+'</div><p id=crewMsg role=status></p>'
 +(K.length?'<div class=cpkids>'+K.map(k=>'<button type=button data-cpk="'+E(k.id)+'" aria-pressed="'+(s?.kid===k.id)+'">'+avatar(k.img)+'<small>'+E(k.n)+'</small></button>').join('')+'</div>':'')
 +(s&&cpSrc(s)?slide('zoom','크기',100,300)+slide('x','좌우 위치',0,100)+slide('y','위아래 위치',0,100):'')
 +(choice[1]===1?'':'<label class=tick><input type=checkbox id=cpFilm '+(coverPix.film?'checked':'')+'>작은 사진은 흑백 필름처럼</label>')
 +'<p><small>표지 사진은 이 기기에만 보관하고 서버로 보내지 않아요.'+(K.length?' 친구 사진은 대시보드의 우리 반 명단에서 바꿀 수 있어요.':'')+'</small></p>')
 ops.scrollTop=top;cpPreview()
 const say=t=>{const e=$('#crewMsg');if(e)e.textContent=t},change=redo=>{const ok=keepCoverPics();if(redo)editCoverPics();cpDraw();say(ok?'':'이 기기에 저장할 자리가 부족해서 지금만 보여요. 다른 칸의 사진을 비워 주세요.')}
 for(const b of ops.querySelectorAll('[data-cpi]'))b.onclick=()=>{cpAt=+b.dataset.cpi;editCoverPics();ops.querySelector('[data-cpi="'+cpAt+'"]').focus({preventScroll:true})}
 for(const b of ops.querySelectorAll('[data-cpk]'))b.onclick=()=>{const L=ops.querySelector('.cpkids').scrollLeft;coverPix.spots[cpAt]={kid:b.dataset.cpk,x:50,y:50,zoom:100};change(true);ops.querySelector('.cpkids').scrollLeft=L;ops.querySelector('[data-cpk="'+CSS.escape(b.dataset.cpk)+'"]')?.focus({preventScroll:true})}
 for(const el of ops.querySelectorAll('[data-cps]')){el.oninput=()=>{coverPix.spots[cpAt][el.dataset.cps]=+el.value;cpPreview()};el.onchange=()=>change()}
 /* 진짜 사진이 있는 친구부터 채우고, 다시 누르면 다음 친구들로 넘어가요 */
 if($('#cpFill'))$('#cpFill').onclick=()=>{const real=k=>!/\/img\/f\d+\.webp$/.test(k.img),L=[...K.filter(real),...K.filter(k=>!real(k))];shown.slice(0,L.length).forEach((i,j)=>coverPix.spots[i]={kid:L[(cpTurn+j)%L.length].id,x:50,y:50,zoom:100});cpTurn=(cpTurn+shown.length)%L.length;change(true);$('#cpFill').focus({preventScroll:true})}
 if($('#cpOff'))$('#cpOff').onclick=()=>{coverPix.spots[cpAt]=null;change(true)}
 if($('#cpFilm'))$('#cpFilm').onchange=e=>{coverPix.film=e.target.checked;change()}
 $('#cpFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;const was=coverPix,i=cpAt;let pic;try{pic=await shrink(f,i?640:1000)}catch{return say('이 사진은 열 수 없어요. JPG나 PNG 사진을 골라 주세요.')}
  if(coverPix!==was||!ops.open)return;coverPix.spots[i]={pic,x:50,y:50,zoom:100};cpAt=i;change(true)}
}
