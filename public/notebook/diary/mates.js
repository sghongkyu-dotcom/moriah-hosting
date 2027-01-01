/* 부장·간사와 교육위원회 첫 장의 구성원 사진. 명단과 프로필 사진은 대시보드에서 와요 (VM.staff, VM.mates).
   여기서 고른 사진과 더 적은 이름은 이 기기에만 보관하고 서버로 보내지 않아요. 열쇠는 사람마다 달라서 다른 사람 화면에는 나오지 않아요 */
let mates={pics:{},extra:[]},mateAt=''
const MATE_MAX=24,mateRole=()=>role===1||role===2,mateWord=()=>role===2?'위원님':'선생님'
const mateList=()=>[...((role===2?VM.mates:VM.staff)||[]).map(m=>({...m,n:m.n.replace(/ 선생님$/,'')})),...mates.extra.map(m=>({...m,w:'직접 적은 분',img:'',own:1}))]
function resetMates(){mates={pics:{},extra:[]};mateAt=''
 try{const o=mateRole()&&VM.key&&JSON.parse(localStorage.getItem('tn-diary-mates:'+VM.key));if(!o)return;const n=(v,a,b,d)=>Number.isFinite(v)?Math.min(b,Math.max(a,v)):d
  for(const [k,s] of Object.entries(o.pics||{}))if(/^\w{1,40}$/.test(k)&&/^data:image\/jpeg;base64,[\w+/=]+$/.test(s?.pic))mates.pics[k]={pic:s.pic,x:n(s.x,0,100,50),y:n(s.y,0,100,50),zoom:n(s.zoom,100,300,100)}
  if(Array.isArray(o.extra))mates.extra=o.extra.filter(m=>/^x\w{1,20}$/.test(m?.k)&&typeof m.n==='string'&&m.n.trim()).slice(0,MATE_MAX).map(m=>({k:m.k,n:m.n.trim().slice(0,12)}))}catch{}}
function keepMates(){if(!VM.key)return true;try{localStorage.setItem('tn-diary-mates:'+VM.key,JSON.stringify(mates));return true}catch{return false}}
const mug=m=>{const s=mates.pics[m.k];return '<span class=mug>'+(s?'<img draggable=false alt="" src="'+s.pic+'" style="object-position:'+s.x+'% '+s.y+'%;transform-origin:'+s.x+'% '+s.y+'%;transform:scale('+s.zoom/100+')">':m.img?'<img draggable=false alt="" src="'+E(m.img)+'">':'<i>'+E(m.n.slice(0,1))+'</i>')+'</span>'}
/* 첫 장의 한 줄. 여섯 분까지 보이고, 더 있으면 마지막 칸에 남은 수를 적어요 */
function matesRow(){const L=mateList(),few=L.length>6?L.slice(0,5):L
 return '<button class=mates data-op=mates aria-label="함께하는 '+mateWord()+' 사진 '+(L.length?'보기와 바꾸기':'넣기')+'">'+few.map(m=>'<span class=mate>'+mug(m)+'<small>'+E(m.n)+'</small></span>').join('')+(L.length>6?'<span class=mate><span class=mug><i>+'+(L.length-5)+'</i></span><small>더 보기</small></span>':L.length<6?'<span class="mate add"><span class=mug><i>＋</i></span><small>넣기</small></span>':'')+'</button>'}
function editMates(){
 const L=mateList();if(!L.some(m=>m.k===mateAt))mateAt=L[0]?.k||''
 const m=L.find(v=>v.k===mateAt),s=m&&mates.pics[m.k],top=ops.open?ops.scrollTop:0,fits=m&&(s||m.img&&!/\/img\/f\d+\.webp/.test(m.img))   // 기본 그림은 맞추지 않아요
 modal('함께하는 '+mateWord(),(L.length?'<p style="margin:4px 0 10px"><small>사진을 바꿀 분을 눌러 주세요.</small></p><div class=mateGrid>'+L.map(v=>'<button type=button data-mk="'+E(v.k)+'" aria-pressed="'+(v.k===mateAt)+'">'+mug(v)+'<small>'+E(v.n)+'</small></button>').join('')+'</div>':'<p>아직 함께하는 분이 없어요. 아래에서 이름을 더해 주세요.</p>')
 +(m?'<h2>'+E(m.n)+' <small>'+E(m.w)+'</small></h2><div class=line style="justify-content:flex-start;gap:8px"><label class="primary pick">사진 고르기<input type=file accept="image/*" id=mateFile></label>'+(s?'<button type=button class=soft id=mateOff>'+(m.own?'사진 빼기':'원래 사진으로')+'</button>':'')+(m.own?'<button type=button class=soft id=mateDrop>이름 지우기</button>':'')+'</div>':'')
 +(fits?'<div class=fitRow style="margin-top:8px"><button type=button class=soft id=mateFit>위치·크기 맞추기</button></div>':'')+'<p id=crewMsg role=status></p>'
 +(role===2?'<div class=mateGroup><b>위원회 단체사진</b><button type=button class=soft id=mateCrew>'+(crew.pic?'단체사진 바꾸기':'단체사진 넣기')+'</button></div>':'')
 +(mates.extra.length<MATE_MAX?'<label>명단에 없는 분 더하기<span class=mateNew><input id=mateName maxlength=12 placeholder="이름"><button type=button class=soft id=mateAdd>더하기</button></span></label>':'')
 +'<p><small>프로필 사진을 올린 분은 그 사진이 보여요. 여기서 고른 사진과 더한 이름은 이 기기에만 보관하고 서버로 보내지 않아요.</small></p>')
 ops.scrollTop=top
 const say=t=>{const e=$('#crewMsg');if(e)e.textContent=t},change=redo=>{const ok=keepMates();paint();if(redo)editMates();say(ok?'':'이 기기에 저장할 자리가 부족해서 지금만 보여요. 다른 사진을 빼 주세요.')}
 for(const b of ops.querySelectorAll('[data-mk]'))b.onclick=()=>{mateAt=b.dataset.mk;editMates();ops.querySelector('[data-mk="'+CSS.escape(mateAt)+'"]').focus({preventScroll:true})}
 /* 프로필 사진을 맞추면 이 기기에만 맞춘 사진을 따로 두어요. '원래 사진으로'를 누르면 프로필 사진으로 돌아가요 */
 const put=async(k,get,at={})=>{const was=mates;let pic,v;try{pic=await get();v=await cropPhoto({src:pic,round:true,...at})}catch{return say('이 사진은 열 수 없어요. JPG나 PNG 사진을 골라 주세요.')}
  if(!v||mates!==was||!ops.open)return;mates.pics[k]={pic,...v};mateAt=k;change(true);$('#mateFit')?.focus({preventScroll:true})}
 if($('#mateFit'))$('#mateFit').onclick=()=>s?put(mateAt,()=>s.pic,{x:s.x,y:s.y,zoom:s.zoom}):put(mateAt,async()=>shrink(await(await fetch(m.img)).blob(),480))
 if($('#mateFile'))$('#mateFile').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)put(mateAt,()=>shrink(f,480))}
 if($('#mateOff'))$('#mateOff').onclick=()=>{delete mates.pics[mateAt];change(true)}
 if($('#mateDrop'))$('#mateDrop').onclick=()=>{delete mates.pics[mateAt];mates.extra=mates.extra.filter(v=>v.k!==mateAt);change(true)}
 if($('#mateCrew'))$('#mateCrew').onclick=()=>editCrew()
 const add=()=>{const n=$('#mateName').value.trim();if(!n)return say('이름을 적어 주세요.');mateAt='x'+Date.now().toString(36)+mates.extra.length;mates.extra.push({k:mateAt,n});change(true)}
 if($('#mateAdd')){$('#mateAdd').onclick=add;$('#mateName').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();add()}}}
}
