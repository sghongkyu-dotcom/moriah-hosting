/* 표지에 끼운 사진 네 칸. 0 큰 사진, 1~3 작은 사진. 칸마다 내 사진(pic)이나 우리 반 친구(kid, 담임교사만)를 넣어요.
   사진은 이 기기에만 보관하고 서버로 보내지 않아요. 친구는 번호만 적어 두고, 사진은 명단에서 그때그때 가져와요.
   비워 둔 칸에는 단체사진(부장·간사), 내 사진(사역교사), 풍경 그림이 차례로 들어가요. 그리는 곳은 scene.js 의 card */
let coverPix={spots:[null,null,null,null],film:true,look:true},cpAt=0,cpTurn=0
/* 골드 클립과 지퍼는 사진이 두 장이에요 */
const pairLook=()=>choice[1]===1||choice[1]===3
/* 칸의 가로÷세로. scene.js 의 card 가 그리는 칸과 같아야 해요 */
const cpRatio=i=>pairLook()?i?135/101:268/213:choice[1]===2?122/123:i?104/(382/3-9):248/304
const CP_NAME=['큰 사진','작은 사진 1','작은 사진 2','작은 사진 3'],cpShown=()=>[[0,1,2,3],[0,1],[1,2,3],[0,1]][choice[1]],cpKids=()=>VM.k==='t'?VM.kids:[]
const cpSrc=s=>!s?'':s.pic||s.crew&&groupOnCover()&&crew.pic||cpKids().find(k=>k.id===s.kid)?.img||'',cpImgs=new Map()
function resetCoverPics(){coverPix={spots:[null,null,null,null],film:true,look:true};cpAt=cpTurn=0;cpImgs.clear();cpDone.clear()
 try{const o=VM.key&&JSON.parse(localStorage.getItem('tn-diary-cover:'+VM.key));if(!o||!Array.isArray(o.spots))return;coverPix.film=o.film!==false;coverPix.look=o.look!==false
  coverPix.spots=[0,1,2,3].map(i=>{const s=o.spots[i],n=(v,a,b,d)=>Number.isFinite(v)?Math.min(b,Math.max(a,v)):d;if(!s)return null;const r={x:n(s.x,0,100,50),y:n(s.y,0,100,50),zoom:n(s.zoom,100,300,100)};if(/^data:image\/jpeg;base64,[\w+/=]+$/.test(s.pic))return {...r,pic:s.pic};if(s.crew===true)return {...r,crew:true};return typeof s.kid==='string'?{...r,kid:s.kid}:null})}catch{}}
function keepCoverPics(){if(!VM.key)return true;try{localStorage.setItem('tn-diary-cover:'+VM.key,JSON.stringify(coverPix));return true}catch{return false}}
/* 이 칸에 넣을 그림. 아직 읽는 중이면 다 읽은 뒤에 다시 그려요 */
function cpImage(i){const src=cpSrc(coverPix.spots[i]);if(!src)return null;let im=cpImgs.get(src);if(!im){im=new Image();cpImgs.set(src,im);im.onload=cpDraw;im.src=src}return im.complete&&im.naturalWidth?im:null}
function cpDraw(){cards.forEach(f=>f());renderSoon();if(ops.open)cpPreview()}
/* 칸에 맞게 잘라 그려요. 그렸으면 true */
function cpCut(g,i,x,y,w,h){const im=cpImage(i);if(!im)return false;const s=coverPix.spots[i],k=Math.max(w/im.naturalWidth,h/im.naturalHeight)*s.zoom/100,W=w/k,H=h/k;g.fillStyle='#e9dfc9';g.fillRect(x,y,w,h);g.imageSmoothingQuality='high';g.drawImage(im,(im.naturalWidth-W)*s.x/100,(im.naturalHeight-H)*s.y/100,W,H,x,y,w,h);return true}
/* 표지 분위기 색감. 사진마다 밝기와 색을 재서 같은 톤으로 맞춘 뒤, 빛바랜 크림색을 입혀요. film 이면 갈색빛 흑백이에요.
   너무 어둡거나 밝거나 푸르거나 쨍한 사진도 풍경 그림 옆에서 튀지 않게요. 그림 자료는 바꾸지 않고 표지에 그릴 때만 입혀요 */
function cpTone(g,W,H,film){
 const im=g.getImageData(0,0,W,H),d=im.data,N=d.length,hist=new Uint32Array(256),avg=[0,0,0];let sat=0,n=0
 for(let i=0;i<N;i+=16){const r=d[i],q=d[i+1],b=d[i+2],hi=Math.max(r,q,b);hist[(r*77+q*150+b*29)>>8]++;avg[0]+=r;avg[1]+=q;avg[2]+=b;sat+=hi?(hi-Math.min(r,q,b))/hi:0;n++}
 const at=f=>{let s=0;for(let i=0;i<256;i++){s+=hist[i];if(s>=n*f)return i/255}return 1},lim=(v,a,b)=>Math.min(b,Math.max(a,v))
 const lo=at(.01)*.8,hi=Math.max(1-(1-at(.99))*.8,lo+.45),mid=lim((at(.5)-lo)/(hi-lo),.06,.94),gam=lim(1+(Math.log(.57)/Math.log(mid)-1)*.6,.55,1.5),mean=(avg[0]+avg[1]+avg[2])/3||1,bal=avg.map(v=>lim(1+(mean/(v||1)-1)*.35,.88,1.14)),S=lim(.86-(sat/n-.3)*.5,.62,.9)
 const curve=new Float32Array(1025);for(let i=0;i<1025;i++)curve[i]=lim((i/1024*1.25-lo)/(hi-lo),0,1.1)**gam
 /* 어두운 곳은 살짝 띄우고 밝은 곳은 크림색으로 */
 const A=film?[72,63,53]:[58,56,46],B=film?[246,229,200]:[255,245,218];let seed=7
 for(let i=0,p=0;i<N;i+=4,p++){let r=curve[d[i]*bal[0]/255/1.25*1024|0],q=curve[d[i+1]*bal[1]/255/1.25*1024|0],b=curve[d[i+2]*bal[2]/255/1.25*1024|0];const y=r*.3+q*.59+b*.11,k=film?0:S;r=y+(r-y)*k;q=y+(q-y)*k;b=y+(b-y)*k
  const u=(p%W)/W-.5,v=(p/W|0)/H-.5,edge=1-(u*u+v*v)*.22;seed=seed*16807%2147483647;const grain=(seed/2147483647-.5)*(film?9:5)
  d[i]=A[0]+(B[0]-A[0])*r*edge+grain;d[i+1]=A[1]+(B[1]-A[1])*q*edge+grain;d[i+2]=A[2]+(B[2]-A[2])*b*edge+grain}
 g.putImageData(im,0,0)}
/* 고른 사진(또는 단체사진)을 분위기 색감까지 입혀 칸에 그려요. 고른 사진이 없으면 false. 같은 그림은 다시 계산하지 않아요 */
const cpDone=new Map()
function cpDraws(g,i,x,y,w,h,at){
 const s=coverPix.spots[i],own=cpImage(i),film=i>0&&coverPix.film&&!pairLook();if(!own&&!groupOnCover())return false
 const scale=g.getTransform().a,W=Math.round(w*scale),H=Math.round(h*scale),src=own?own.src:photoSource.src,key=[src.length,src.slice(-60),...(own?[s.x,s.y,s.zoom]:[at,crew.y]),film,coverPix.look].join(),spot=[i,W,H].join();let c=cpDone.get(spot)
 if(c?.key!==key){const f=surface(W,H);if(!own||!cpCut(f,i,0,0,W,H))cut(f,at,0,0,W,H);if(coverPix.look||film)try{cpTone(f,W,H,film)}catch{}c={key,cv:f.canvas};cpDone.set(spot,c)}
 g.drawImage(c.cv,x,y,w,h);return true}
const cpFilmTone=(g,x,y,w,h)=>{tone(g,x,y,w,h,'#888','saturation',1);tone(g,x,y,w,h,'#f3e3c6','multiply',.55)}
const cpMainTone=(g,x,y,w,h)=>{tone(g,x,y,w,h,'#a08a68','saturation',.3);tone(g,x,y,w,h,'#ffeccb','multiply',.5)}
const cpSpotAt=i=>i===0||pairLook()?groupOnCover()?crew.x/100:.7:(groupOnCover()?[.2,.5,.8]:[.33,.56,.8])[i-1]
function cpPreview(){for(const c of ops.querySelectorAll('canvas[data-cp]')){const i=+c.dataset.cp,g=c.getContext('2d'),[w,h]=[c.width,c.height],at=cpSpotAt(i);g.clearRect(0,0,w,h);if(cpDraws(g,i,0,0,w,h,at))continue;cut(g,at,0,0,w,h);if(!i||pairLook())cpMainTone(g,0,0,w,h);else if(coverPix.film)cpFilmTone(g,0,0,w,h)}}
/* 표지를 누른 자리가 사진의 몇째 칸인지. 사진이 아니면 -1 (키보드로 누르면 수첩을 펼쳐요) */
function cpHit(e){if(!e.detail||!closedNow())return -1;const [x,y]=kAt(e);for(const f of [...cards].reverse()){const i=f.hit(x,y);if(i>=0)return i}return -1}
/* 창을 여는 동안 바꾼 것은 저장하기를 눌러야 남아요. cpWas 는 열 때의 모습이고, 저장하지 않고 닫으면 그대로 돌아가요 */
let cpWas=null
const cpDirty=()=>!!cpWas&&JSON.stringify(coverPix)!==cpWas
function cpFoot(ask){const e=$('#cpFoot');if(!e)return;e.innerHTML=(ask?'<p role=alert>바꾼 사진을 아직 저장하지 않았어요.</p>':'')+'<p id=crewMsg role=status></p><div>'+(ask?'<button type=button class=soft id=cpDrop>저장하지 않고 닫기</button>':'')+'<button type=button class=primary id=cpSave>저장하기</button></div>'
 if(ask)$('#cpDrop').onclick=()=>{cpBack();ops.close()}
 $('#cpSave').onclick=()=>{const changed=cpDirty();if(!keepCoverPics()){cpFoot();$('#crewMsg').textContent='이 기기에 저장할 자리가 부족해요. 다른 칸의 사진을 비우고 다시 눌러 주세요.';return}cpWas=null;ops.close();if(changed)toast('표지 사진을 저장했어요')}
 if(ask)$('#cpSave').focus()}
/* 닫기를 눌렀을 때 저장하지 않은 것이 있으면 물어보고 true */
function cpHold(){if(!cpDirty())return false;cpFoot(true);return true}
function cpBack(){if(cpDirty()){coverPix=JSON.parse(cpWas);cpWas=null;cpDraw()}cpWas=null}
ops.addEventListener('close',()=>{if(!ops.open)cpBack()})
/* 표지의 사진을 누르면 그 자리에서 맞춰요. 빈 칸은 고르는 창을 열어요. crew: 단체사진을 그대로 쓰면서 이 칸에서만 자리를 바꾼 것 */
function fitCover(i){
 cpAt=i;const was=coverPix,s=coverPix.spots[i],own=!!cpSrc(s),group=!own&&groupOnCover();if(!own&&!group)return editCoverPics()
 let v=own?s:null;if(!v){const im=photoSource,W=Math.min(im.width,im.height*cpRatio(i)),room=im.width-W;v={crew:true,x:room<1?50:Math.min(room,clamp(cpSpotAt(i)-W/2/im.width)*im.width)/room*100,y:crew.y,zoom:100}}
 const film=i>0&&coverPix.film&&!pairLook(),draw=cards.find((f,j)=>f.box(i))
 openFit({src:cpSrc(v),x:v.x,y:v.y,zoom:v.zoom,fixed:!v.pic,tone:coverPix.look||film?(g,w,h)=>cpTone(g,w,h,film):null,swap:()=>{cpAt=i;editCoverPics()},
  box:()=>{if(!closedNow())return null;const b=draw?.box(i);if(!b)return null;const r=book.getBoundingClientRect(),k=r.width/1000;return {x:r.left+b.x*k,y:r.top+b.y*k,w:b.w*k,h:b.h*k,r:b.r}},
  keep:async at=>{if(coverPix!==was)return;const n=coverPix.spots[i]={...v,...at};if(at.pic){const im=new Image();im.src=at.pic;cpImgs.set(at.pic,im);await im.decode().catch(()=>{})}v=n;cpDraw();return keepCoverPics()}})}
function editCoverPics(){
 const shown=cpShown();if(!shown.includes(cpAt))cpAt=shown[0]
 const again=ops.open&&!!$('#cpBody'),top=again?$('#cpBody').scrollTop:0;if(!again)cpWas=JSON.stringify(coverPix)
 const s=coverPix.spots[cpAt],K=cpKids(),kid=s?.kid&&K.find(k=>k.id===s.kid)
 const swap=(id,on,t,d)=>'<label class=cpswitch><span><b>'+t+'</b><small>'+d+'</small></span><input type=checkbox role=switch id='+id+(on?' checked':'')+'></label>'
 modal('표지 사진','<div id=cpBody tabindex=-1><p class=cphelp>바꿀 칸을 누르고 사진을 골라 주세요.</p><div class="cpics n'+(pairLook()?1:choice[1])+'">'+shown.map(i=>'<button type=button data-cpi='+i+' aria-pressed="'+(i===cpAt)+'" aria-label="'+CP_NAME[i]+(coverPix.spots[i]?'':' 비어 있음')+'"><canvas data-cp='+i+' width='+(i?pairLook()?270:208:496)+' height='+Math.round((i?pairLook()?270:208:496)/cpRatio(i))+'></canvas></button>').join('')+'</div>'
 +(K.length?'<button type=button class=soft id=cpFill>'+(coverPix.spots.some(v=>v?.kid)?'다른 친구들로 바꾸기':'우리 반 사진으로 한 번에 채우기')+'</button>':'')
 +'<section class=cppane><h3>'+CP_NAME[cpAt]+'<small>'+(kid?E(kid.n):s?.pic?'내가 고른 사진':groupOnCover()?E(crewWord()):'기본 그림')+'</small></h3><div class=cpacts><label class="pick cppick">'+(s?'다른 사진 고르기':'사진 고르기')+'<input type=file accept="image/*" id=cpFile></label>'+(s?'<button type=button class=soft id=cpOff>비우기</button>':'')+'</div>'
 +(K.length?'<p class=cphelp>우리 반 친구를 눌러도 들어가요.</p><div class=cpkids>'+K.map(k=>'<button type=button data-cpk="'+E(k.id)+'" aria-pressed="'+(s?.kid===k.id)+'">'+avatar(k.img)+'<small>'+E(k.n)+'</small></button>').join('')+'</div>':'')
 +(s&&cpSrc(s)?'<div class=fitRow style="margin:0"><button type=button class=primary id=cpFit>표지에서 위치·크기 맞추기</button></div>':'')+'</section>'
 +swap('cpLook',coverPix.look,'색감 자동으로 맞추기','표지처럼 따뜻한 색으로 바꿔요')
 +(pairLook()?'':swap('cpFilm',coverPix.film,'작은 사진은 흑백으로','갈색빛 필름 사진처럼 보여요'))
 +'<p class=cphelp>사진은 이 기기에만 보관하고 서버로 보내지 않아요.'+(K.length?' 친구 사진은 대시보드의 우리 반 명단에서 바꿀 수 있어요.':'')+'</p></div><div id=cpFoot></div>')
 cpFoot();$('#cpBody').scrollTop=top;if(!again)$('#cpBody').focus();cpPreview()
 const change=redo=>{if(redo)editCoverPics();else cpFoot();cpDraw()},say=t=>{cpFoot();$('#crewMsg').textContent=t}
 for(const b of ops.querySelectorAll('[data-cpi]'))b.onclick=()=>{cpAt=+b.dataset.cpi;editCoverPics();ops.querySelector('[data-cpi="'+cpAt+'"]').focus({preventScroll:true})}
 for(const b of ops.querySelectorAll('[data-cpk]'))b.onclick=()=>{const L=ops.querySelector('.cpkids').scrollLeft;coverPix.spots[cpAt]={kid:b.dataset.cpk,x:50,y:50,zoom:100};change(true);ops.querySelector('.cpkids').scrollLeft=L;ops.querySelector('[data-cpk="'+CSS.escape(b.dataset.cpk)+'"]')?.focus({preventScroll:true})}
 if($('#cpFit'))$('#cpFit').onclick=()=>{const i=cpAt;if(!keepCoverPics())return say('이 기기에 저장할 자리가 부족해요. 다른 칸의 사진을 비우고 다시 눌러 주세요.');cpWas=null;ops.close();fitCover(i)}
 /* 진짜 사진이 있는 친구부터 채우고, 다시 누르면 다음 친구들로 넘어가요 */
 if($('#cpFill'))$('#cpFill').onclick=()=>{const real=k=>!/\/img\/f\d+\.webp$/.test(k.img),L=[...K.filter(real),...K.filter(k=>!real(k))];shown.slice(0,L.length).forEach((i,j)=>coverPix.spots[i]={kid:L[(cpTurn+j)%L.length].id,x:50,y:50,zoom:100});cpTurn=(cpTurn+shown.length)%L.length;change(true);$('#cpFill').focus({preventScroll:true})}
 if($('#cpOff'))$('#cpOff').onclick=()=>{coverPix.spots[cpAt]=null;change(true)}
 $('#cpLook').onchange=e=>{coverPix.look=e.target.checked;change()}
 if($('#cpFilm'))$('#cpFilm').onchange=e=>{coverPix.film=e.target.checked;change()}
 $('#cpFile').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const was=coverPix,i=cpAt;let pic;try{pic=await shrink(f,i?640:1000)}catch{return say('이 사진은 열 수 없어요. JPG나 PNG 사진을 골라 주세요.')}
  if(coverPix!==was||!ops.open||!$('#cpBody'))return;coverPix.spots[i]={pic,x:50,y:50,zoom:100};cpAt=i;change(true)}
}
