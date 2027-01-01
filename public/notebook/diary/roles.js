/* 부장(간사, 담당교역자)과 교육위원회 다이어리. 원본: Moria-Diary-V2
   적은 것은 save()로 대시보드에 보내서 저장해요. 선생님 승인과 반 이름처럼 관리하는 일만 대시보드를 열어요 */
const sections=()=>role===3?['달력','섬김','기도','마음']:role===2?['달력','보고','돌봄','일정']:role===1?['달력','반 현황',VM.care?'심방':'돌봄',VM.team?'관리':'선생님']:['오늘','출결','심방','마음']
const roleMenu=()=>'<div class="roles'+(VM.roles?.length>4?' six':'')+'" '+(VM.roles?'':'hidden')+' aria-label="둘러볼 역할">'+(VM.roles||[]).map(([k,n])=>'<button data-role='+k+' aria-pressed="'+((VM.at||VM.k)===k)+'">'+n+'</button>').join('')+'</div>'
function setRole(k){if(!busy&&!drag&&k!==(VM.at||VM.k))tell('role',k)}
let team
function resetTeam(){team={filter:'',scope:VM.k==='h'||VM.k==='m'?'@':'',date:VM.today}}
const ops=document.createElement('dialog');ops.id='ops';document.body.append(ops)
const opButton=(a,t,style='soft')=>'<button class="'+style+'" data-op="'+a+'">'+t+'</button>'
const item=(name,desc,action='',img='')=>'<div class=entry>'+(img?avatar(img):'')+'<div><b>'+name+'</b><small>'+desc+'</small></div>'+action+'</div>'
const noteBlock=(title,inner)=>'<h2>'+title+'</h2>'+inner
const stat=(num,txt)=>'<div><strong>'+num+'</strong><small>'+txt+'</small></div>'
const metrics=(...x)=>'<div class=metrics>'+x.join('')+'</div>'
const pane=(title,body)=>head(VM.year+'　 /　 '+E(VM.dept),title)+'<div class=entries><div>'+body+'</div></div>'
const pct=(a,b)=>b?Math.round(a/b*100):0,when=g=>g==null?'아직 만나기 전':g>0?g+'일 전':'오늘'
const optionsOf=(arr,value)=>arr.map(([v,t])=>'<option value="'+E(v)+'" '+(v===value?'selected':'')+'>'+E(t)+'</option>').join('')

/* ---------- 심방과 돌봄 ---------- */
function carePages(){
 if(role===1&&!VM.care)return [pane('학생 심방 이야기',studentCare()),pane('새 친구와 안전',newFriends()+safety())]
 if(role===2&&!VM.ld)return [pane('부장·간사 돌봄',none('새 권한 규칙을 게시하면 함께 볼 수 있어요.')),pane('만난 이야기',none('아직 볼 수 있는 기록이 없어요.'))]
 const seen=VM.people.map((p,i)=>item(E(p.n)+(p.gap==null||p.gap>30?'<span class=tagx>안부 필요</span>':''),E(p.w)+(p.last?' · '+md(p.last):'')+' · '+when(p.gap),VM.write?opButton('meet:'+i,'기록'):'',p.img)).join('')
 const names=[...new Set(VM.notes.map(v=>v.n))];if(!names.includes(team.filter))team.filter=''
 const history=VM.notes.filter(v=>!team.filter||team.filter===v.n)
 return [pane(role===1?'선생님 심방':'부장·간사 돌봄','<p>마지막으로 만난 날　·　'+md(VM.today)+' 기준</p>'+(seen||none(role===1?'승인된 선생님이 없어요.':'승인된 부장님, 간사님이 아직 없어요.'))+(VM.write&&(seen||role===2)?opButton('meet','＋ 새 기록','primary'):'')),
 pane('만난 이야기',(names.length>1?'<select aria-label="누구의 기록을 볼까요?" data-change="filter"><option value="">모든 기록</option>'+optionsOf(names.map(n=>[n,n]),team.filter)+'</select>':'')+history.map(v=>item(E(v.n)+(v.w?' <small style="display:inline">'+E(v.w)+'</small>':''),md(v.d)+' · '+E(v.t)+(v.by?' · '+E(v.by)+' 위원':'')+'<div class=say>'+(E(v.m)||'적은 이야기가 없어요.')+'</div>'+(v.x?'다음에 할 일　'+E(v.x):'')+(v.i?'<div class=acts>'+(role===2?opButton('remeet:'+v.i,'고치기','tiny'):'')+opButton('unmeet:'+v.i,'지우기','tiny')+'</div>':''))).join('')+(history.length?'':none('아직 기록이 없어요.')))]
}
const studentCare=()=>VM.visits.map(v=>item(E(v.n)+' <small style="display:inline">'+E(v.c)+'</small>',md(v.d)+' · '+E(v.t)+(v.lock?'<div class=lock>조심스러운 이야기라 담임 선생님과 담당교역자님만 볼 수 있어요.</div>':'<div class=say>'+(E(v.m)||'적은 이야기가 없어요.')+'</div>'+(v.x?'다음에 할 일　'+E(v.x):'')))).join('')||none('아직 적은 심방이 없어요.')
const newFriends=()=>noteBlock('새 친구 정착',VM.fresh.map(k=>item(E(k.n),E(k.c)+' · '+k.w+'주째 함께해요','',k.img)).join('')||none('지금은 새 친구가 없어요.'))
const safety=()=>noteBlock('안전 메모',VM.safe.map(k=>item(E(k.n)+(k.a?'<span class=tagx>'+E(k.a)+' 알레르기</span>':''),[E(k.c),k.p&&'데려갈 보호자 '+E(k.p),E(k.m)].filter(Boolean).join(' · '))).join('')||none('적어 둔 안전 메모가 없어요.'))
const prayers=()=>(VM.hugs.map(x=>'<div class=entry>'+face(x.f)+'<div><b>'+E(x.n)+'</b><small>'+E(x.c)+' · '+md(x.a)+'</small><div class=say>'+(E(x.m)||feel[x.f])+'</div></div></div>').join('')+VM.pr.map(p=>item(E(p.n),E(p.c)+(p.ok?' · 응답받았어요':'')+'<div class=say>'+E(p.m)+'</div>')).join(''))||none('함께 나눈 기도 제목이 없어요.')

/* ---------- 일정 ---------- */
const eventsOn=d=>VM.ev.filter(e=>e.a<=d&&e.b>=d)
const seenEvents=()=>VM.ev.filter(e=>!team.scope||(team.scope==='@'?e.s==='all'||e.s===VM.mine:e.s===team.scope))
/* 반복 일정은 다음 한 번만 */
const upcoming=(L,d,n=12)=>{const was=new Set();return L.filter(e=>e.b>=d&&!was.has(e.s+e.id)&&was.add(e.s+e.id)).slice(0,n)}
const eventList=L=>L.map(e=>item(E(e.t),(e.a<=VM.today&&e.b>=VM.today?'오늘':md(e.a)+' '+WEEK[dow(e.a)]+'요일')+(e.b>e.a?'부터 '+md(e.b)+'까지':'')+(e.h?'　'+E(e.h):'')+' · '+E(e.sn)+(e.p?' · '+E(e.p):'')+(e.m?'<br>'+E(e.m):''),e.own?opButton('replan:'+e.s+':'+e.id,'고치기','tiny'):'')).join('')||none('적어 둔 일정이 없어요.')
function planner(){
 const m=team.date.slice(0,7),all=seenEvents(),special=VM.hol[team.date]||[]
 let days='<span></span>'.repeat(dow(m+'-01'))
 for(let j=1;j<=dayCount(m);j++){const d=dayOf(m,j),h=VM.hol[d];days+='<button class="'+(d===team.date?'chosen':d===VM.today?'now':'')+'" '+(d!==team.date&&(h||!dow(d))?'style="color:#ae4034"':'')+' data-op="date:'+d+'" aria-label="'+md(d)+(h?' '+E(h[0]):'')+'">'+j+(all.some(e=>e.a<=d&&e.b>=d)?'<i></i>':'')+'</button>'}
 const S=[...new Map(VM.ev.map(e=>[e.s,e.sn]))]
 return [pane(+m.slice(0,4)+'년 '+ +m.slice(5)+'월','<div class=line><button class=soft data-op="month:-1" '+(m<=VM.from?'disabled':'')+'>‹ 이전</button>'+opButton('date:'+VM.today,'오늘')+'<button class=soft data-op="month:1" '+(m>=VM.to?'disabled':'')+'>다음 ›</button></div><div class=dates>'+[...WEEK].map(x=>'<b>'+x+'</b>').join('')+days+'</div><small>● 일정 있는 날　·　날짜를 누르면 자세히 보여요</small>'),
 pane(md(team.date)+' 일정','<select data-change="scope" aria-label="일정 범위">'+(VM.mine?'<option value="@" '+(team.scope==='@'?'selected':'')+'>우리 부서와 교회학교</option>':'')+'<option value="" '+(team.scope?'':'selected')+'>전체 일정</option>'+optionsOf(S,team.scope)+'</select>'+(special.length?'<p style="color:#ae4034">'+special.map(E).join(', ')+'</p>':'')+eventList(all.filter(e=>e.a<=team.date&&e.b>=team.date))+(VM.pens.length?opButton('plan','＋ 일정 적기','primary'):'')+noteBlock('다가오는 일정',eventList(upcoming(all.filter(e=>e.a>team.date),team.date))))]
}

/* ---------- 첫 장 단체사진 ---------- */
/* 사진과 글은 이 기기에만 보관하고 서버로 보내지 않아요. 열쇠는 사람마다 달라서 다른 사람 화면에는 나오지 않아요 */
let crew
const crewLine=()=>jo(VM.name,'과','와')+' 함께하는 '+VM.dept,crewWord=()=>role===3?'내 사진':'단체사진'
function resetCrew(){crew={pic:'',line:'',x:50,y:50,zoom:100,cover:true}
 try{const o=role&&VM.key&&JSON.parse(localStorage.getItem('tn-diary-crew:'+VM.key));if(o)for(const k in crew)if(typeof o[k]===typeof crew[k])crew[k]=o[k]}catch{}
 if(!/^data:image\/jpeg;base64,[\w+/=]+$/.test(crew.pic))crew.pic=''
 for(const [k,a,b] of [['x',0,100],['y',0,100],['zoom',100,300]])crew[k]=Math.min(b,Math.max(a,crew[k]))||a}
function keepCrew(){if(!VM.key)return true;try{localStorage.setItem('tn-diary-crew:'+VM.key,JSON.stringify(crew));return true}catch{return false}}
const crewFrame=fit=>crew.pic?'<div class="scene group"><img draggable=false alt="'+(role===3?'':E(VM.dept)+' ')+crewWord()+'" src="'+crew.pic+'" style="object-position:'+crew.x+'% '+crew.y+'%;transform-origin:'+crew.x+'% '+crew.y+'%;transform:scale('+crew.zoom/100+')">'+(fit?'<button type=button class=fitPhoto data-op=crewfit aria-label="'+crewWord()+' 위치와 크기 맞추기"></button>':'')+'</div>':scenery([VM.body,...(VM.rooms||[]).map(c=>c.body)])
const crewPhoto=()=>'<div class=photo>'+crewFrame(true)+'<div class=caption>'+E(crew.line||crewLine())+'</div><button class="crewEdit'+(crew.pic?' set':'')+'" data-op=crew '+(crew.pic?'aria-label="'+crewWord()+' 바꾸기" title="'+crewWord()+' 바꾸기">✎':'>＋ '+crewWord()+' 넣기')+'</button></div>'
/* 긴 쪽을 1400으로 줄여요. 사진에 든 찍은 곳 같은 정보도 함께 빠져요 */
async function shrink(file,most=1400){
 const url=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(file)}),im=new Image();im.src=url;await im.decode()
 const k=Math.min(1,most/Math.max(im.naturalWidth,im.naturalHeight)),g=surface(Math.max(1,Math.round(im.naturalWidth*k)),Math.max(1,Math.round(im.naturalHeight*k)))
 g.fillStyle='#fff';g.fillRect(0,0,g.canvas.width,g.canvas.height);g.imageSmoothingQuality='high';g.drawImage(im,0,0,g.canvas.width,g.canvas.height)
 return g.canvas.toDataURL('image/jpeg',.82)
}
/* 첫 장에 놓인 단체사진의 가로÷세로. 아직 사진이 없으면 빈 틀을 잠깐 넣어 재요 */
function crewRatio(){
 let e=pages.querySelector('.scene.group'),box;if(!e?.clientHeight){const at=[...pages.querySelectorAll('.page')].find(p=>p.clientWidth)?.querySelector('.entries>div');if(at){box=document.createElement('div');box.innerHTML='<div class=photo><div class="scene group"></div></div>'+(mateRole()?'<i class=mates></i>':'');at.append(box);e=box.querySelector('.scene')}}
 const r=e?.clientHeight?e.clientWidth/e.clientHeight:2.6;box?.remove();return Math.round(r*1000)/1000}
async function fitCrew(){
 const was=crew,inOps=ops.open;let v;try{v=await cropPhoto({src:crew.pic,x:crew.x,y:crew.y,zoom:crew.zoom,ratio:crewRatio()})}catch{return toast('사진을 열지 못했어요. 다시 골라 주세요')}
 if(!v||crew!==was)return;Object.assign(crew,v);const ok=keepCrew(),no='이 기기에 저장할 자리가 부족해서 지금만 보여요. 더 작은 사진을 골라 주세요.';paint();coverPhoto()
 if(inOps&&ops.open){editCrew();$('#crewMsg').textContent=ok?'':no;ops.querySelector('.fitRow button').focus({preventScroll:true})}else if(!ok)toast(no)}
function editCrew(){
 modal(role===3?crewWord():E(VM.dept)+' '+crewWord(),'<div class="photo crewView" style="--fit:'+crewRatio()+'">'+crewFrame(true)+'</div>'+(crew.pic?'<div class=fitRow><button type=button class=soft data-op=crewfit>위치·크기 맞추기</button></div>':'')+'<div class=line><label class="primary pick">'+(crew.pic?'다른 사진 고르기':'사진 고르기')+'<input type=file accept="image/*" id=crewFile></label>'+(crew.pic?'<button type=button class=soft id=crewOff>사진 빼기</button>':'')+'</div><p id=crewMsg role=status></p>'+(crew.pic?'<label class=tick><input type=checkbox id=crewCover '+(crew.cover?'checked':'')+'>표지에서 비워 둔 칸에도 넣기</label>':'')+'<label>사진 아래 글<input id=crewLine maxlength=24 value="'+E(crew.line)+'" placeholder="'+E(crewLine())+'"></label><p><small>사진과 글은 이 기기에만 보관하고 서버로 보내지 않아요. 다른 기기에서는 다시 골라 주세요.</small></p>')
 const note=t=>{const e=$('#crewMsg');if(e)e.textContent=t}
 const change=(cover=true)=>{note(keepCrew()?'':'이 기기에 저장할 자리가 부족해서 지금만 보여요. 더 작은 사진을 골라 주세요.');paint();if(cover)coverPhoto()}
 $('#crewFile').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const who=VM.key,was=crew;let pic,v;try{pic=await shrink(f);v=await cropPhoto({src:pic,ratio:crewRatio()})}catch{return note('이 사진은 열 수 없어요. JPG나 PNG 사진을 골라 주세요.')}
  if(!v||crew!==was||VM.key!==who||!ops.open)return;Object.assign(crew,{pic,...v});change();const t=$('#crewMsg').textContent;editCrew();$('#crewMsg').textContent=t}
 if($('#crewOff'))$('#crewOff').onclick=()=>{crew.pic='';change();editCrew()}
 if($('#crewCover'))$('#crewCover').onchange=e=>{crew.cover=e.target.checked;change()}
 $('#crewLine').onchange=e=>{crew.line=e.target.value.trim();change(false)}
}

/* ---------- 부장, 간사, 담당교역자 ---------- */
const classRows=()=>VM.rooms.map((c,i)=>item(E(c.c)+'　<small style="display:inline">'+E(c.n)+'</small>',c.sub?'제출 완료 · 출석 '+c.here+'/'+c.enr+'명'+(c.on?' (온라인 '+c.on+'명)':''):'기록 중 · '+c.rec+'/'+c.enr+'명',opButton('class:'+i,'상세'),c.img)).join('')||none('승인된 선생님이 아직 없어요.')
function dept(n){
 const ok=VM.rooms.filter(c=>c.sub),far=VM.far.filter(x=>!x.ok).length,sum=k=>ok.reduce((s,c)=>s+c[k],0)
 const send=!VM.write?'':VM.same?'<p>✓ 교육위원회에 보고했어요</p>':ok.length?opButton('report',VM.sent?'바뀐 내용 다시 보고하기':'교육위원회에 보고하기','primary'):'<p>한 반이라도 제출하면 교육위원회에 보고할 수 있어요.</p>'
 if(n===-1)return [pane(E(VM.dept)+'의 한 주',crewPhoto()+matesRow()+metrics(stat(VM.crew+'명','선생님'),stat(VM.count+'명','우리 부서'),stat(ok.length+'/'+VM.rooms.length,'제출한 반'))+noteBlock('이번 주 할 일','<div class=quick>'+opButton('open:1','반별 출결')+opButton('open:2',VM.care?'선생님 심방':'학생 돌봄')+(VM.team?opButton('open:3','승인 대기 '+VM.pend.length+'명'):'')+'</div>')),
  pane(md(VM.sun)+' 주일',classRows()+send+noteBlock('챙길 친구 '+far+'명',opButton('watch','안부와 안전 메모 확인'))+noteBlock('다가오는 일정',eventList(upcoming(seenEvents(),VM.today,2))))]
 if(n===1)return [pane('반 현황'+(VM.write?'과 보고':''),classRows()+metrics(stat(sum('enr')+'명','제출된 반 재적'),stat(sum('here')+'명','온라인 포함 출석'))+send+'<p>'+(VM.write?VM.same?'보고를 잘 마쳤어요. 바뀐 내용이 있으면 다시 보고할 수 있어요.':'제출한 반만 더해요. 나중에 다시 보고해도 돼요.':'교육위원회 보고는 부장님이 해요.')+'</p>'),
  pane('오래 못 온 친구',(VM.far.map(x=>item(E(x.n)+'　<small style="display:inline">'+E(x.c)+'</small>',x.w+'주째 · '+(x.ok?'안부를 전했어요':'안부 전하기 전'),x.ok?'':'<span class=tagx>확인 필요</span>',x.img)).join('')||none('모두 잘 나오고 있어요.'))+noteBlock('반별 돌봄 수첩',(VM.care?opButton('careDetail','학생 심방 · 새 친구 · 안전 메모'):'')+opButton('prayer','기도 부탁 보기')))]
 const staff=VM.staff.map(v=>item(E(v.n),E(v.w),'',v.img)).join('')||none('승인된 선생님이 없어요.')
 return [pane(VM.team?'교사 관리':'함께하는 선생님',VM.team?noteBlock('승인 대기',VM.pend.map(v=>item(E(v.n)+' 선생님',E(v.w),opButton('leave:team','승인하기'))).join('')||'<p>기다리는 분이 없어요.</p>')+noteBlock('함께하는 선생님',staff)+opButton('leave:team','＋ 교사 관리','primary'):staff),
  pane('우리 반',VM.classes.map(c=>item(E(c.n),c.w?E(c.w):'담임 선생님을 기다려요',VM.team?opButton('leave:team','이름 수정'):'')).join('')+noteBlock('부서 일정',opButton('open:0','달력으로 보기')+eventList(upcoming(VM.ev.filter(e=>e.s===VM.mine),VM.today,6))))]
}

/* ---------- 사역교사 ---------- 적은 글은 나만 보는 자료예요 */
function minister(n){
 const m=VM.my,lock=none('새 권한 규칙을 게시하면 적을 수 있어요.');if(n===3)return heartPages()
 const left=m?m.l.filter(x=>!x.on):[],pray=m?m.p.filter(x=>!x.ok):[],done=m?m.p.filter(x=>x.ok):[]
 const task=(x,del)=>'<div class="entry chk'+(x.on?' on':'')+'"><button class=tick data-op="tick:'+x.i+'" aria-pressed="'+!!x.on+'"><i>'+(x.on?'✓':'')+'</i><b>'+E(x.t)+'</b></button>'+(del===true?opButton('untask:'+x.i,'지우기','tiny'):'')+'</div>',duty=m&&m.d.length?'<p class=duty>'+m.d.map(x=>'<span>'+E(x)+'</span>').join('')+'</p>':''
 const wish=(x,act)=>'<div class=entry><div><div class=say>'+E(x.m)+'</div><small>'+md(x.d)+(x.ok?'　→　'+md(x.ok)+' 응답받았어요':'부터 기도해요')+'</small>'+(act===true?'<div class=acts>'+opButton('ans:'+x.i,x.ok?'다시 기도하기':'응답받았어요','tiny')+opButton('unpray:'+x.i,'지우기','tiny')+'</div>':'')+'</div></div>'
 if(n===-1)return [pane('나의 '+VM.year+'년',crewPhoto()+(!m?lock:(m.v?'<div class="sticky verse"><small>올해의 말씀</small>'+E(m.v)+'</div>':'')+(m.g?noteBlock('나의 다짐','<p class=say>'+E(m.g)+'</p>'):'')+opButton('verse',m.v||m.g?'말씀과 다짐 고치기':'＋ 올해의 말씀과 다짐 적기'))),
  pane(md(VM.today)+' '+WEEK[dow(VM.today)]+'요일',noteBlock('섬김 할 일',m?left.slice(0,4).map(x=>task(x)).join('')||none(m.l.length?'모두 마쳤어요. 수고하셨어요!':'적어 둔 할 일이 없어요.'):lock)+noteBlock('기도하고 있어요',m?pray.slice(0,2).map(x=>wish(x)).join('')||none('기도 제목을 적어 보세요.'):lock)+noteBlock('다가오는 일정',eventList(upcoming(seenEvents(),VM.today,2))))]
 if(n===1)return [pane('내가 맡은 일',!m?lock:(duty||none('찬양, 간식, 안내처럼 맡은 일을 골라 보세요.'))+opButton('duty','맡은 일 고르기','primary')+noteBlock('우리 부서 일정',eventList(upcoming(VM.ev.filter(e=>e.s===VM.mine),VM.today,4)))),
  pane('섬김 할 일',!m?lock:(m.l.length?'<p>'+m.l.length+'개 중 '+(m.l.length-left.length)+'개 마쳤어요</p>':'')+([...left,...m.l.filter(x=>x.on)].map(x=>task(x,true)).join('')||none('적어 둔 할 일이 없어요.'))+opButton('todo','＋ 할 일 적기','primary')+(m.l.some(x=>x.on)?opButton('clean','끝낸 일 지우기'):''))]
 return [pane('기도하고 있어요',!m?lock:opButton('wish','＋ 기도 제목 적기','primary')+(pray.map(x=>wish(x,true)).join('')||none('기도하고 있는 제목이 없어요.'))),pane('응답받았어요',!m?lock:done.map(x=>wish(x,true)).join('')||none('응답받은 기도가 이곳에 모여요.'))]
}

/* ---------- 교육위원회 ---------- */
/* 첫 장은 출석, 주일 보고서는 지난주와 달라진 점과 돌봄이에요. 같은 숫자를 두 번 보여 주지 않아요. 보고 글은 대시보드가 만든 것을 그대로 써요 */
function committee(n){
 const G=VM.rows.filter(r=>!r.wait),t=(k,L=G)=>L.reduce((s,r)=>s+r[k],0),a=t('enr'),b=t('here'),none0=!G.length
 if(n===-1){
  const mx=Math.max(1,...VM.sums),graph='<div class="bars'+(crew.pic?'':' low')+'">'+VM.sums.map((v,i)=>'<div>'+v+'<i style="height:'+Math.round(v/mx*(crew.pic?108:54))+'px"></i>'+VM.days[i]+'</div>').join('')+'</div><p>온라인 포함 · 보고한 부서만 더했어요.</p>'
  const chart=VM.rows.map(r=>item(E(r.d),r.wait?'보고 대기'+(r.old?' · 지난 보고는 '+md(r.old):''):'<div class=meter><i style="width:'+pct(r.here,r.enr)+'%"></i></div>'+r.here+'/'+r.enr+'명',r.wait?'':'<strong>'+pct(r.here,r.enr)+'%</strong>')).join('')
  return [pane('교육위원회','<p>'+E(VM.name)+'　·　'+md(VM.sun)+' 주일</p>'+(crew.pic?crewPhoto():'')+matesRow()+metrics(stat(G.length+'/'+VM.rows.length,'보고 부서'),stat(none0?'–':b+'/'+a,'출석 / 재적'),stat(none0?'–':pct(b,a)+'%','출석률'))+noteBlock('주일마다 함께한 인원',VM.sums.some(Boolean)?graph:none('보고가 모이면 주일마다 달라지는 모습을 보여 드려요.'))+opButton('open:1','주일 보고서 보기','primary')+(VM.top?opButton('leave:ask','선생님 승인'+(VM.wait?' '+VM.wait+'명':'')):'')),pane('부서별 현황',chart)]
 }
 if(n===1){
  const title='주일 보고서',day='<p>'+md(VM.sun)+' 주일　·　지난주와 달라진 점과 돌봄</p>',late=VM.rows.filter(r=>r.wait).map(r=>E(r.d))
  if(none0)return [pane(title,'<p>'+md(VM.sun)+' 주일</p><div class="sticky verse">아직 들어온 보고가 없어요.<br>부서에서 보고하면 이곳에 정리해 드려요.</div>'+noteBlock('이곳에서 볼 수 있어요','<ul class=will><li>지난주보다 늘거나 줄어든 인원</li><li>이번 달 학생 심방과 교사 심방</li><li>2주 이상 못 온 친구 수</li><li>모임에 바로 나눌 수 있는 보고 글</li></ul>')),pane('관심이 필요한 곳',none('보고가 모이면 알려 드릴게요.'))]
  /* 지난주 기록이 없는 부서는 견주지 않아요 */
  const past=G.filter(r=>r.was),gapOf=(x,ok)=>!ok?'–':x>0?'<b class=up>+'+x+'</b>':x<0?'<b class=down>−'+-x+'</b>':'같음'
  const row=(name,x,ok,r)=>'<tr><th scope=row>'+name+'</th><td>'+gapOf(x,ok)+'</td><td>'+r.sv+'</td><td>'+r.tv+'</td><td>'+r.care+'</td></tr>'
  const table='<table class=report><thead><tr><th scope=col>부서</th><th scope=col>지난주보다</th><th scope=col>학생<br>심방</th><th scope=col>교사<br>심방</th><th scope=col>2주 이상<br>결석</th></tr></thead><tbody>'+G.map(r=>row(E(r.d),r.here-r.was,r.was,r)).join('')+'</tbody><tfoot>'+row('합계',t('here',past)-t('was',past),past.length,{sv:t('sv'),tv:t('tv'),care:t('care')})+'</tfoot></table>'
  const look=G.map(r=>({r,why:[r.un&&'오래 못 온 '+r.care+'명'+(r.un===r.care?'':' 중 '+r.un+'명')+'에게 아직 안부를 전하지 못했어요.',r.was-r.here>2&&'지난주보다 '+(r.was-r.here)+'명 적게 왔어요.'].filter(Boolean)})).filter(x=>x.why.length)
  return [pane(title,day+table+'<p><small>심방은 이번 달 횟수예요.'+(late.length?' 아직 보고 전: '+late.join(', '):'')+'</small></p>'+opButton('copy','보고 글 보기','primary')),pane('관심이 필요한 곳',(look.map(x=>item(E(x.r.d),x.why.join('<br>'))).join('')||none('오래 못 온 친구를 모두 만났어요.'))+'<p><small>이름과 개별 심방 내용은 들어 있지 않아요.</small></p>')]
 }
 return [pane('위원회 일정',VM.plan?opButton('plan:c','＋ 일정 적기','primary')+eventList(upcoming(VM.ev.filter(e=>e.s==='c'),VM.today)):none('새 권한 규칙을 게시하면 함께 볼 수 있어요.')),pane('교회학교와 부서',opButton('open:0','달력으로 보기')+eventList(upcoming(VM.ev.filter(e=>e.s!=='c'),VM.today)))]
}
function rolePages(n){
 /* 달력은 교사 다이어리처럼 첫 장 바로 다음이에요 */
 const pair=n===0?planner():role===3?minister(n):n===2?carePages():role===1?dept(n):committee(n)
 return pair.map((s,i)=>'<section class="page management '+(i?'right':'')+'" data-num="– '+(2*n+i+3)+' –">'+s+'</section>').join('')
}

/* ---------- 누르기 ---------- */
function modal(title,content,go,label){
 ops.innerHTML='<div class=line><h2 tabindex=-1>'+title+'</h2><button type=button aria-label="닫기" class=soft>닫기</button></div>'+content+(go?'<button type=button class=primary id=goDash>'+label+'</button>':'')
 writing=null;ops.querySelector('button').onclick=()=>shut()
 if(go)$('#goDash').onclick=()=>{ops.close();tell('go',go)}
 if(!ops.open)ops.showModal();ops.scrollTop=0;(go?$('#goDash'):ops.querySelector('h2')).focus()
}
pages.onchange=e=>{const k=e.target.dataset.change;if(k){team[k]=e.target.value;e.target.blur();paint()}}
const LEAVE={team:'선생님 관리는',ask:'선생님 승인은'}

/* ---------- 적기 ---------- 저장은 대시보드가 해요 (../diary-write.js). 못 하면 창을 닫지 않고 까닭을 알려 줘요 */
let writing=null
/* 적던 글이 있으면 한 번 더 물어보고 닫아요 */
function shut(){if(cpHold())return;if(writing?.dirty&&!writing.sure){writing.sure=1;return note('적던 글이 있어요. 한 번 더 누르면 지우고 닫아요.')}ops.close()}
const note=t=>{const e=$('#opMsg');if(e){e.textContent=t;e.scrollIntoView({block:'nearest'})}}
ops.addEventListener('cancel',e=>{e.preventDefault();shut()})
ops.addEventListener('close',()=>{if(writing){writing=null;tell('edit',0)}})
/* 휴대폰의 뒤로 가기: 열어 둔 창을 먼저 닫아요 */
function hold(){if(cropBox.open)cropBox.close();else if(editor.open)editor.close();else if(ops.open)shut()}
/* F: [이름, 종류, 제목, {값 v, 고를 것 o, 최대 n, 보기 h, 바로 넣는 말 q}] */
function field([k,type,title,x={}]){
 const v=x.v??'',at='name='+k+' id=f_'+k+(x.n?' maxlength='+x.n:'')+(x.h?' placeholder="'+E(x.h)+'"':''),lab=s=>'<label for=f_'+k+'>'+title+'</label>'+s
 if(type==='pick')return '<fieldset><legend>'+title+'</legend><div class=picks>'+x.o.map(([a,b])=>'<label><input type=radio name='+k+' value="'+E(a)+'" '+(a===v?'checked':'')+'><span>'+E(b)+'</span></label>').join('')+'</div></fieldset>'
 if(type==='check')return '<label class=tick><input type=checkbox '+at+' '+(v?'checked':'')+'>'+title+'</label>'
 if(type==='list')return lab('<select '+at+'>'+optionsOf(x.o,v)+'</select>')
 return lab(type==='area'?'<textarea rows=3 '+at+'>'+E(v)+'</textarea>':'<input type='+type+' '+at+' value="'+E(v)+'" '+(x.max?'max='+x.max:'')+'>')+(x.q?.length?'<div class=quick>'+x.q.map(q=>'<button type=button data-q="'+k+'">'+E(q)+'</button>').join('')+'</div>':'')
}
function compose(title,F,op,make,opt={}){
 modal(title,'<form id=opForm novalidate>'+(opt.top||'')+F.map(field).join('')+'<p id=opMsg role=alert></p><button class=primary>'+(opt.go||'저장하기')+'</button>'+(opt.more||'')+'</form>'+(opt.foot||''))
 const f=$('#opForm'),W=writing={dirty:false};tell('edit',1)
 f.oninput=()=>{W.dirty=true;W.sure=0;note('');opt.change?.(f)};opt.change?.(f)
 f.onclick=e=>{const b=e.target.closest('[data-q]');if(!b)return;const i=f.elements[b.dataset.q];i.value=(i.value.trim()+(i.value.trim()?' ':'')+b.textContent).trim().slice(0,i.maxLength>0?i.maxLength:600);W.dirty=true;W.sure=0}
 f.onsubmit=async e=>{e.preventDefault();if(W.busy)return
  const v=Object.fromEntries(F.map(([k,t])=>[k,t==='check'?f.elements[k].checked:f.elements[k].value]))
  W.busy=1;note('저장하고 있어요.');const r=await save(op,make?make(v):v);W.busy=0
  if(writing!==W)return;if(!r.ok)return note(r.t);if(opt.stay){W.dirty=false;return opt.stay()}ops.close()}
  if(!mobile&&!opt.calm)(f.querySelector('textarea:not([hidden]),input[type=text]:not([hidden])')||f.querySelector('input,select'))?.focus({preventScroll:true})
}
/* 누르면 바로 저장되는 것 */
async function quick(op,v){const r=await save(op,v);if(!r.ok)toast(r.t);return r.ok}
const HOWS=()=>VM.how.map(x=>[x,x])
function visitForm(i){const k=VM.kids[i];if(!k)return
 compose(E(k.n)+' 심방 적기',[['t','pick','어떻게 만났나요?',{v:VM.how[0],o:HOWS()}],['d','date','언제였나요?',{v:VM.today,max:VM.today}],['m','area','어떤 이야기를 나눴나요?',{n:160,q:VM.say.m}],['n','text','다음에 할 일',{n:60,q:VM.say.n}],['s','check','조심스러운 이야기예요. 나와 담당교역자님만 볼래요']],'visit',v=>({...v,k:k.id}))}
function prayBook(){
 const row=p=>'<div class=entry><div><b>'+E(p.n)+'</b><small>'+md(p.d)+(p.ok?' · '+md(p.ok)+' 응답':'')+' · '+(p.s?'함께 기도해요':'나와 담당교역자님만 봐요')+'</small><div class=say>'+E(p.m)+'</div><div class=acts>'+opButton('ans:'+p.i,p.ok?'다시 기도하기':'응답받았어요','tiny')+opButton('share:'+p.i,p.s?'부장님께 가리기':'함께 기도하기','tiny')+opButton('unpray:'+p.i,'지우기','tiny')+'</div></div></div>'
 modal('기도 수첩',opButton('pray','＋ 기도 제목 적기','primary')+noteBlock('기도하고 있어요',VM.pr.filter(p=>!p.ok).map(row).join('')||none('적어 둔 기도 제목이 없어요.'))+noteBlock('응답받았어요',VM.pr.filter(p=>p.ok).map(row).join('')||none('응답받으면 이곳에 모아 둘게요.')));inBook=1}
let inBook=0;ops.addEventListener('close',()=>inBook=0)
const prayForm=()=>compose('기도 제목 적기',[['k','list','누구를 위한 기도인가요?',{v:'all',o:[['all','우리 반 모두'],...VM.kids.map(k=>[k.id,k.n])]}],['m','area','무엇을 위해 기도할까요?',{n:120,q:VM.say.p}],['s','check','부장님, 간사님, 담당교역자님과 함께 기도할래요']],'pray')
function heartForm(){const c=VM.mood
 compose('오늘 내 마음',[['f','pick','마음에 가까운 표정',{v:c?String(c.f):'',o:feel.map((t,i)=>[String(i),t])}],['m','text','오늘 마음 한 줄',{v:c?.m,n:60,h:'안 적어도 돼요'}]],'feel',v=>({f:v.f===''?-1:+v.f,m:v.m}),{go:'적어 두기',foot:'<p><small>나만 볼 수 있어요. 기도를 부탁하면 부장님과 담당교역자님도 볼 수 있어요.</small></p>'+(c?(!c.s||c.new?opButton('ask',c.s?'바뀐 내용 다시 보내기':'부장님께 기도 부탁하기'):'')+(c.s?opButton('unask','부탁 거두기'):''):'')})}
function planForm(e,s){
 const o=e?.own||{};compose(e?'일정 고치기':'일정 적기',[['s','list','어느 캘린더인가요?',{v:e?.s||s||(VM.pens.some(x=>x[0]===VM.mine)?VM.mine:VM.pens[0][0]),o:VM.pens}],['t','text','제목',{v:e?.t,n:30,q:['교사 회의','생일 축하','야외 예배','성경학교','찬양 연습']}],['a','date','날짜',{v:o.a||(role?team.date:VM.today)}],['b','date','끝나는 날 (하루 일정이면 비워 두세요)',{v:o.b}],['h','time','시각',{v:e?.h}],['p','text','장소',{v:e?.p,n:20}],['r','list','반복',{v:o.r||'',o:[['','반복 안 함'],['w','매주 같은 요일'],['m','매달 같은 날짜'],['n','매달 같은 주 같은 요일']]}],['e','date','반복이 끝나는 날',{v:o.e}],['m','area','메모',{v:e?.m,n:200}]],'plan',({s,...v})=>({s,id:e?.id,from:e?.s,v}),
  {more:e?opButton('unplan:'+e.s+':'+e.id,'지우기').replace('<button','<button type=button'):'',foot:'<p id=planNote></p>',change:f=>{const n=$('#planNote');if(n)n.textContent=(f.elements.s.value==='c'?'교육위원만 볼 수 있어요.':'다른 부서 선생님도 볼 수 있으니 아이 이름이나 사정은 적지 말아 주세요.')+(o.r?' 반복 일정은 모두 함께 바뀌어요.':'')}})}
function meetForm(i,was){
 const day={v:was?.d||VM.today,max:VM.today}
 if(role===1){if(!VM.people.length)return;return compose('선생님 심방 적기',[['k','list','어느 선생님인가요?',{v:String(i||0),o:VM.people.map((p,j)=>[String(j),p.n+' ('+p.w+')'])}],['t','pick','어떻게 만났나요?',{v:VM.how[0],o:HOWS()}],['d','date','언제였나요?',day],['m','area','어떤 이야기를 나눴나요?',{n:160,q:VM.say.m}]],'tv',v=>({...v,k:+v.k,n:VM.people[+v.k]?.n}))}
 const P=VM.people,who=was?.k||P[i]?.k||P[0]?.k||'-'
 compose(was?'기록 고치기':'부장·간사 돌봄 적기',[['who','list','어느 분인가요?',{v:who,o:[...P.map(p=>[p.k,p.n+' ('+p.w+')']),['-','이름 직접 적기']]}],['dp','list','부서',{v:VM.depts[0]?.[0],o:VM.depts}],['r','list','직분',{v:'h',o:[['h','부장'],['s','간사']]}],['n','text','이름',{n:12}],['t','pick','어떻게 만났나요?',{v:was?.t||VM.how[0],o:HOWS()}],['d','date','언제였나요?',day],['m','area','어떤 이야기를 나눴나요?',{v:was?.m,n:600,q:VM.say.m}],['x','text','다음에 할 일',{v:was?.x,n:60}]],'ld',v=>({id:was?.i,who:v.who,n:v.n,d:v.dp,r:v.r,t:v.t,a:v.d,m:v.m,x:v.x}),
  {foot:'<p><small>교육위원 모두가 함께 보고, 고치고 지우는 것은 적은 분만 할 수 있어요.</small></p>',change:f=>{for(const k of ['dp','r','n']){const h=f.elements.who.value!=='-';f.elements[k].hidden=h;f.querySelector('[for=f_'+k+']').hidden=h}}})}
const verseForm=()=>compose('올해의 말씀과 다짐',[['v','area','올해의 말씀',{v:VM.my.v,n:100,h:'마음에 품을 말씀을 적어요'}],['g','area','나의 다짐',{v:VM.my.g,n:100}]],'verse')
const lineForm=(f,title,label,n,h)=>compose(title,[['t','text',label,{n,h}]],'add',v=>({f,t:v.t}))
const dutyForm=()=>compose('내가 맡은 일',[['t','text','다른 일 직접 적기',{n:12}]],'add',v=>({f:'d',t:v.t}),{go:'더하기',calm:1,stay:()=>again=dutyForm,top:'<p>맡은 일을 모두 눌러 주세요.</p><div class=quick>'+VM.my.all.map((t,i)=>'<button type=button data-op="duty1:'+i+'" aria-pressed="'+VM.my.d.includes(t)+'">'+E(t)+'</button>').join('')+'</div>'})
/* 창을 열어 둔 채 자료가 바뀌면 다시 그릴 창 */
let again=null
ops.onclick=e=>{const b=e.target.closest('[data-op]');if(b)operate(b.dataset.op)}
const DOES={
 att:(i,c)=>{const k=VM.kids[i],v='POA'[c];if(k)quick('att',{k:k.id,c:k.w===v?'':v})},allp:()=>quick('allp'),submit:()=>quick('submit'),report:()=>quick('report'),
 visit:i=>visitForm(i===undefined?state.who:+i),done:k=>quick('done',{k}),prays:prayBook,pray:prayForm,heart:heartForm,feel:i=>quick('feel',{f:+i}),
 verse:verseForm,duty:dutyForm,todo:()=>lineForm('l','할 일 적기','할 일',40,'예: 주일 간식 주문하기'),wish:()=>lineForm('p','기도 제목 적기','기도 제목',100),clean:()=>quick('clean'),tick:i=>quick('tick',{i}),
 plan:s=>planForm(null,s),replan:(s,id)=>{const e=VM.ev.find(e=>e.s===s&&e.id===id);if(e?.own)planForm(e)},meet:i=>meetForm(i&&+i),remeet:i=>{const n=VM.notes.find(n=>n.i===i);if(n)meetForm(0,n)},
}
/* 지우기는 알림에 ‘되돌리기’가 나와서 바로 지워요 */
for(const [k,op] of [['unvisit','unvisit'],['untask','untask'],['unmeet',''],['unpray','unpray'],['ans','ans'],['share','share']])DOES[k]=async i=>{const b=inBook;if(await quick(op||(role===1?'untv':'unld'),{i})&&b)again=prayBook}
DOES.ask=async()=>{if(await quick('ask'))ops.close()};DOES.unask=async()=>{if(await quick('unask'))ops.close()}
DOES.unplan=async(s,id)=>{const r=await save('unplan',{s,id});if(r.ok)ops.close();else note(r.t)}
DOES.duty1=async i=>{if(await quick('duty',{t:VM.my.all[i]}))again=dutyForm}
async function operate(key){
 if(/^(att|allp|done|feel):?/.test(key))sfx('pencil')
 const [cmd,arg,x]=key.split(':'),i=Number(arg)
 if(cmd==='leave'){
  return modal('대시보드에서 해요','<p>'+LEAVE[arg]+' 대시보드에서 할 수 있어요. 바뀐 내용은 다이어리에도 바로 보여요.</p>',arg,'대시보드 열기')
 }
 if(Object.hasOwn(DOES,cmd)){const [,...a]=key.split(':');return DOES[cmd](...a)}
 if(cmd==='crew')return editCrew()
 if(cmd==='crewfit')return crew.pic?fitCrew():editCrew()
 if(cmd==='mates')return editMates()
 if(cmd==='open')return go(i,0)
 if(cmd==='watch')return go(1,1)
 if(cmd==='date'){team.date=arg;if(mobile&&side===0)return go(0,1);return paint()}
 if(cmd==='month'){const m=shiftMonth(team.date.slice(0,7),i);team.date=m===VM.today.slice(0,7)?VM.today:m+'-01';return paint()}
 if(cmd==='copy')return modal('보고 글',opButton('copyText','복사하기','primary')+'<div class=reportText>'+E(VM.text)+'</div>')
 if(cmd==='copyText'){try{await navigator.clipboard.writeText(VM.text);ops.close();toast('보고 글을 복사했어요')}catch{const r=document.createRange();r.selectNodeContents(ops.querySelector('.reportText'));getSelection().removeAllRanges();getSelection().addRange(r);toast('글을 골라 두었어요. 길게 누르거나 Ctrl+C로 복사해 주세요')}return}
 if(cmd==='class'){const c=VM.rooms[i];return modal(E(c.c)+' 출결','<p>'+md(VM.sun)+' 주일 · '+E(c.n)+'</p>'+(c.kids.map(k=>item(E(k.n),choices[MARK[k.w]]||'미기록','',k.img)).join('')||none('아직 친구가 없어요.')))}
 if(cmd==='careDetail')return modal('반별 돌봄 수첩',safety()+newFriends()+noteBlock('학생 심방',studentCare()))
 if(cmd==='prayer')return modal('함께 기도해요',prayers())
}
