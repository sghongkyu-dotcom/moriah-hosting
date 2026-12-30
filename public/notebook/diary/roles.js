/* 부장(간사, 담당교역자)과 교육위원회 다이어리. 원본: Moria-Diary-V2
   적는 일은 모두 대시보드에서 해요. 단추를 누르면 다이어리를 덮고 대시보드의 알맞은 자리를 열어요 */
const sections=()=>role===3?['달력','섬김','기도','마음']:role===2?['달력','보고','돌봄','일정']:role===1?['달력','반 현황',VM.care?'심방':'돌봄',VM.team?'관리':'선생님']:['오늘','출결','심방','마음']
const roleMenu=()=>'<div class=roles '+(VM.roles?'':'hidden')+' aria-label="둘러볼 역할">'+(VM.roles||[]).map(([k,n])=>'<button data-role='+k+' aria-pressed="'+(VM.k===k)+'">'+n+'</button>').join('')+'</div>'
function setRole(k){if(!busy&&!drag&&k!==VM.k)tell('role',k)}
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
 const seen=VM.people.map((p,i)=>item(E(p.n)+(p.gap==null||p.gap>30?'<span class=tagx>안부 필요</span>':''),E(p.w)+(p.last?' · '+md(p.last):'')+' · '+when(p.gap),VM.write?opButton('leave:'+(role===1?'tv:'+i:'ld'),'기록'):'',p.img)).join('')
 const names=[...new Set(VM.notes.map(v=>v.n))];if(!names.includes(team.filter))team.filter=''
 const history=VM.notes.filter(v=>!team.filter||team.filter===v.n)
 return [pane(role===1?'선생님 심방':'부장·간사 돌봄','<p>마지막으로 만난 날　·　'+md(VM.today)+' 기준</p>'+(seen||none(role===1?'승인된 선생님이 없어요.':'승인된 부장님, 간사님이 아직 없어요.'))+(VM.write&&(seen||role===2)?opButton('leave:'+(role===1?'tv:0':'ld'),'＋ 새 기록','primary'):'')),
 pane('만난 이야기',(names.length>1?'<select aria-label="누구의 기록을 볼까요?" data-change="filter"><option value="">모든 기록</option>'+optionsOf(names.map(n=>[n,n]),team.filter)+'</select>':'')+history.map(v=>item(E(v.n)+(v.w?' <small style="display:inline">'+E(v.w)+'</small>':''),md(v.d)+' · '+E(v.t)+(v.by?' · '+E(v.by)+' 위원':'')+'<div class=say>'+(E(v.m)||'적은 이야기가 없어요.')+'</div>'+(v.x?'다음에 할 일　'+E(v.x):''))).join('')+(history.length?'':none('아직 기록이 없어요.')))]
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
const eventList=L=>L.map(e=>item(E(e.t),(e.a<=VM.today&&e.b>=VM.today?'오늘':md(e.a)+' '+WEEK[dow(e.a)]+'요일')+(e.b>e.a?'부터 '+md(e.b)+'까지':'')+(e.h?'　'+E(e.h):'')+' · '+E(e.sn)+(e.p?' · '+E(e.p):'')+(e.m?'<br>'+E(e.m):''))).join('')||none('적어 둔 일정이 없어요.')
function planner(){
 const m=team.date.slice(0,7),all=seenEvents(),special=VM.hol[team.date]||[]
 let days='<span></span>'.repeat(dow(m+'-01'))
 for(let j=1;j<=dayCount(m);j++){const d=dayOf(m,j),h=VM.hol[d];days+='<button class="'+(d===team.date?'chosen':d===VM.today?'now':'')+'" '+(d!==team.date&&(h||!dow(d))?'style="color:#ae4034"':'')+' data-op="date:'+d+'" aria-label="'+md(d)+(h?' '+E(h[0]):'')+'">'+j+(all.some(e=>e.a<=d&&e.b>=d)?'<i></i>':'')+'</button>'}
 const S=[...new Map(VM.ev.map(e=>[e.s,e.sn]))]
 return [pane(+m.slice(0,4)+'년 '+ +m.slice(5)+'월','<div class=line><button class=soft data-op="month:-1" '+(m<=VM.from?'disabled':'')+'>‹ 이전</button>'+opButton('date:'+VM.today,'오늘')+'<button class=soft data-op="month:1" '+(m>=VM.to?'disabled':'')+'>다음 ›</button></div><div class=dates>'+[...WEEK].map(x=>'<b>'+x+'</b>').join('')+days+'</div><small>● 일정 있는 날　·　날짜를 누르면 자세히 보여요</small>'),
 pane(md(team.date)+' 일정','<select data-change="scope" aria-label="일정 범위">'+(VM.mine?'<option value="@" '+(team.scope==='@'?'selected':'')+'>우리 부서와 교회학교</option>':'')+'<option value="" '+(team.scope?'':'selected')+'>전체 일정</option>'+optionsOf(S,team.scope)+'</select>'+(special.length?'<p style="color:#ae4034">'+special.map(E).join(', ')+'</p>':'')+eventList(all.filter(e=>e.a<=team.date&&e.b>=team.date))+opButton('leave:cal','＋ 일정 적기','primary')+noteBlock('다가오는 일정',eventList(upcoming(all.filter(e=>e.a>team.date),team.date))))]
}

/* ---------- 첫 장 단체사진 ---------- */
/* 사진과 글은 이 기기에만 보관하고 서버로 보내지 않아요. 열쇠는 사람마다 달라서 다른 사람 화면에는 나오지 않아요 */
let crew
const crewLine=()=>jo(VM.name,'과','와')+' 함께하는 '+VM.dept,crewWord=()=>role===3?'내 사진':'단체사진'
function resetCrew(){crew={pic:'',line:'',x:50,y:50,zoom:100,cover:true}
 try{const o=(role===1||role===3)&&VM.key&&JSON.parse(localStorage.getItem('tn-diary-crew:'+VM.key));if(o)for(const k in crew)if(typeof o[k]===typeof crew[k])crew[k]=o[k]}catch{}
 if(!/^data:image\/jpeg;base64,[\w+/=]+$/.test(crew.pic))crew.pic=''
 for(const [k,a,b] of [['x',0,100],['y',0,100],['zoom',100,250]])crew[k]=Math.min(b,Math.max(a,crew[k]))||a}
function keepCrew(){if(!VM.key)return true;try{localStorage.setItem('tn-diary-crew:'+VM.key,JSON.stringify(crew));return true}catch{return false}}
const crewFrame=()=>crew.pic?'<div class="scene group"><img draggable=false alt="'+(role===3?'':E(VM.dept)+' ')+crewWord()+'" src="'+crew.pic+'" style="object-position:'+crew.x+'% '+crew.y+'%;transform-origin:'+crew.x+'% '+crew.y+'%;transform:scale('+crew.zoom/100+')"></div>':scenery([VM.body,...(VM.rooms||[]).map(c=>c.body)])
const crewPhoto=()=>'<div class=photo>'+crewFrame()+'<div class=caption>'+E(crew.line||crewLine())+'</div><button class="crewEdit'+(crew.pic?' set':'')+'" data-op=crew '+(crew.pic?'aria-label="'+crewWord()+' 바꾸기" title="'+crewWord()+' 바꾸기">✎':'>＋ '+crewWord()+' 넣기')+'</button></div>'
/* 긴 쪽을 1400으로 줄여요. 사진에 든 찍은 곳 같은 정보도 함께 빠져요 */
async function shrink(file){
 const url=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(file)}),im=new Image();im.src=url;await im.decode()
 const k=Math.min(1,1400/Math.max(im.naturalWidth,im.naturalHeight)),g=surface(Math.max(1,Math.round(im.naturalWidth*k)),Math.max(1,Math.round(im.naturalHeight*k)))
 g.fillStyle='#fff';g.fillRect(0,0,g.canvas.width,g.canvas.height);g.imageSmoothingQuality='high';g.drawImage(im,0,0,g.canvas.width,g.canvas.height)
 return g.canvas.toDataURL('image/jpeg',.82)
}
function editCrew(){
 const slide=(k,t,a,b)=>'<label>'+t+'<input type=range data-crew='+k+' min='+a+' max='+b+' value='+crew[k]+'></label>'
 modal(role===3?crewWord():E(VM.dept)+' '+crewWord(),'<div class="photo crewView">'+crewFrame()+'</div><div class=line><label class="primary pick">'+(crew.pic?'다른 사진 고르기':'사진 고르기')+'<input type=file accept="image/*" id=crewFile></label>'+(crew.pic?'<button type=button class=soft id=crewOff>사진 빼기</button>':'')+'</div><p id=crewMsg role=status></p>'+(crew.pic?slide('zoom','크기',100,250)+slide('x','좌우 위치',0,100)+slide('y','위아래 위치',0,100)+'<label class=tick><input type=checkbox id=crewCover '+(crew.cover?'checked':'')+'>표지에 끼운 사진에도 넣기</label>':'')+'<label>사진 아래 글<input id=crewLine maxlength=24 value="'+E(crew.line)+'" placeholder="'+E(crewLine())+'"></label><p><small>사진과 글은 이 기기에만 보관하고 서버로 보내지 않아요. 다른 기기에서는 다시 골라 주세요.</small></p>')
 const note=t=>{const e=$('#crewMsg');if(e)e.textContent=t}
 const change=(cover=true)=>{note(keepCrew()?'':'이 기기에 저장할 자리가 부족해서 지금만 보여요. 더 작은 사진을 골라 주세요.');paint();if(cover)coverPhoto()}
 $('#crewFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;const who=VM.key,was=crew;let pic;try{pic=await shrink(f)}catch{return note('이 사진은 열 수 없어요. JPG나 PNG 사진을 골라 주세요.')}
  if(crew!==was||VM.key!==who||!ops.open)return;Object.assign(crew,{pic,x:50,y:50,zoom:100});change();const t=$('#crewMsg').textContent;editCrew();$('#crewMsg').textContent=t}
 if($('#crewOff'))$('#crewOff').onclick=()=>{crew.pic='';change();editCrew()}
 for(const el of ops.querySelectorAll('[data-crew]')){el.oninput=()=>{crew[el.dataset.crew]=+el.value;ops.querySelector('.crewView').innerHTML=crewFrame()};el.onchange=()=>change()}
 if($('#crewCover'))$('#crewCover').onchange=e=>{crew.cover=e.target.checked;change()}
 $('#crewLine').onchange=e=>{crew.line=e.target.value.trim();change(false)}
}

/* ---------- 부장, 간사, 담당교역자 ---------- */
const classRows=()=>VM.rooms.map((c,i)=>item(E(c.c)+'　<small style="display:inline">'+E(c.n)+'</small>',c.sub?'제출 완료 · 출석 '+c.here+'/'+c.enr+'명'+(c.on?' (온라인 '+c.on+'명)':''):'기록 중 · '+c.rec+'/'+c.enr+'명',opButton('class:'+i,'상세'),c.img)).join('')||none('승인된 선생님이 아직 없어요.')
function dept(n){
 const ok=VM.rooms.filter(c=>c.sub),far=VM.far.filter(x=>!x.ok).length,sum=k=>ok.reduce((s,c)=>s+c[k],0)
 const send=VM.write?opButton('leave:report',VM.same?'✓ 교육위원회에 보고했어요':VM.sent?'바뀐 내용 다시 보고하기':'교육위원회에 보고하기','primary'):''
 if(n===-1)return [pane(E(VM.dept)+'의 한 주',crewPhoto()+metrics(stat(VM.crew+'명','선생님'),stat(VM.count+'명','우리 부서'),stat(ok.length+'/'+VM.rooms.length,'제출한 반'))+noteBlock('이번 주 할 일',opButton('open:1','반별 출결 확인　→')+opButton('open:2',VM.care?'선생님 심방　→':'학생 돌봄　→')+(VM.team?opButton('open:3','승인 대기 '+VM.pend.length+'명　→'):''))),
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
 const task=x=>'<div class="entry chk'+(x.on?' on':'')+'"><i>'+(x.on?'✓':'')+'</i><div><b>'+E(x.t)+'</b></div></div>',duty=m&&m.d.length?'<p class=duty>'+m.d.map(x=>'<span>'+E(x)+'</span>').join('')+'</p>':''
 const wish=x=>'<div class=entry><div><div class=say>'+E(x.m)+'</div><small>'+md(x.d)+(x.ok?'　→　'+md(x.ok)+' 응답받았어요':'부터 기도해요')+'</small></div></div>'
 if(n===-1)return [pane('나의 '+VM.year+'년',crewPhoto()+(!m?lock:(m.v?'<div class="sticky verse"><small>올해의 말씀</small>'+E(m.v)+'</div>':'')+(m.g?noteBlock('나의 다짐','<p class=say>'+E(m.g)+'</p>'):'')+opButton('leave:mhome',m.v||m.g?'말씀과 다짐 고치기':'＋ 올해의 말씀과 다짐 적기'))),
  pane(md(VM.today)+' '+WEEK[dow(VM.today)]+'요일',noteBlock('섬김 할 일',m?left.slice(0,4).map(task).join('')||none(m.l.length?'모두 마쳤어요. 수고하셨어요!':'적어 둔 할 일이 없어요.'):lock)+noteBlock('기도하고 있어요',m?pray.slice(0,2).map(wish).join('')||none('기도 제목을 적어 보세요.'):lock)+noteBlock('다가오는 일정',eventList(upcoming(seenEvents(),VM.today,2))))]
 if(n===1)return [pane('내가 맡은 일',!m?lock:(duty||none('찬양, 간식, 안내처럼 맡은 일을 골라 보세요.'))+opButton('leave:mserve','맡은 일과 할 일 적기','primary')+noteBlock('우리 부서 일정',eventList(upcoming(VM.ev.filter(e=>e.s===VM.mine),VM.today,4)))),
  pane('섬김 할 일',!m?lock:(m.l.length?'<p>'+m.l.length+'개 중 '+(m.l.length-left.length)+'개 마쳤어요</p>':'')+([...left,...m.l.filter(x=>x.on)].map(task).join('')||none('적어 둔 할 일이 없어요.')))]
 return [pane('기도하고 있어요',!m?lock:(pray.map(wish).join('')||none('기도하고 있는 제목이 없어요.'))+opButton('leave:mpray','기도 제목 적기','primary')),pane('응답받았어요',!m?lock:done.map(wish).join('')||none('응답받은 기도가 이곳에 모여요.'))]
}

/* ---------- 교육위원회 ---------- */
function summary(){
 const G=VM.rows.filter(r=>!r.wait),t=k=>G.reduce((s,r)=>s+r[k],0),a=t('enr'),b=t('here'),rate=pct(b,a)
 const text=VM.sun.slice(0,4)+'년 '+md(VM.sun)+' 주일 출결 보고\n'+G.length+'/'+VM.rows.length+'개 부서 보고 · 재적 '+a+'명 중 출석 '+b+'명 ('+rate+'%, 온라인 포함)\n이번 달 학생 심방 '+t('sv')+'회 · 교사 심방 '+t('tv')+'회 · 2주 이상 결석 '+t('care')+'명\n'+VM.rows.map(r=>r.d+'  '+(r.wait?'보고 대기':r.here+'/'+r.enr+'명')).join('\n')
 return {G,t,a,b,rate,text}
}
function committee(n){
 const {G,t,a,b,rate,text}=summary(),mx=Math.max(1,...VM.sums)
 const chart=VM.rows.map(r=>item(E(r.d),r.wait?'보고 대기'+(r.old?' · 지난 보고는 '+md(r.old):''):'<div class=meter><i style="width:'+pct(r.here,r.enr)+'%"></i></div>'+r.here+'/'+r.enr+'명 · 심방 '+r.sv+'회 · 장기 결석 '+r.care+'명',r.wait?'':'<strong>'+pct(r.here,r.enr)+'%</strong>')).join('')
 const graph='<div class=bars>'+VM.sums.map((v,i)=>'<div>'+v+'<i style="height:'+Math.round(v/mx*108)+'px"></i>'+VM.days[i]+'</div>').join('')+'</div>',copy=opButton('copy','보고 글 복사하기','primary')
 if(n===-1)return [pane('교육위원회','<p>'+E(VM.name)+'　·　'+md(VM.sun)+' 주일</p>'+metrics(stat(G.length+'/'+VM.rows.length,'보고 부서'),stat(b+'/'+a,'출석 / 재적'),stat(rate+'%','출석률'))+noteBlock('주일마다 함께한 인원',graph)+'<p>온라인 포함 · 보고한 부서만 더했어요.</p>'+copy+opButton('open:1','보고서 보기')+(VM.top?opButton('leave:ask','선생님 승인'+(VM.wait?' '+VM.wait+'명':'')):'')),pane('부서별 현황',chart)]
 if(n===1)return [pane('주일 보고서','<div class=reportText>'+E(text)+'</div>'+copy),pane('관심이 필요한 곳',metrics(stat(t('sv')+'회','학생 심방'),stat(t('tv')+'회','교사 심방'),stat(t('care')+'명','장기 결석'))+(G.filter(r=>r.un).map(r=>item(E(r.d),r.care+'명 중 '+r.un+'명에게 안부를 전하기 전이에요')).join('')||none(G.length?'오래 못 온 친구를 모두 만났어요.':'보고가 모이면 알려 드릴게요.'))+noteBlock('보고 대기','<p>'+(VM.rows.filter(r=>r.wait).map(r=>E(r.d)).join(' · ')||'모두 보고했어요')+'</p>')+'<p>이름과 개별 심방 내용은 들어 있지 않아요.</p>')]
 return [pane('위원회 일정',VM.plan?opButton('leave:cal','＋ 일정 적기','primary')+eventList(upcoming(VM.ev.filter(e=>e.s==='c'),VM.today)):none('새 권한 규칙을 게시하면 함께 볼 수 있어요.')),pane('교회학교와 부서',opButton('open:0','달력으로 보기')+eventList(upcoming(VM.ev.filter(e=>e.s!=='c'),VM.today)))]
}
function rolePages(n){
 /* 달력은 교사 다이어리처럼 첫 장 바로 다음이에요 */
 const pair=n===0?planner():role===3?minister(n):n===2?carePages():role===1?dept(n):committee(n)
 return pair.map((s,i)=>'<section class="page management '+(i?'right':'')+'" data-num="– '+(2*n+i+3)+' –">'+s+'</section>').join('')
}

/* ---------- 누르기 ---------- */
function modal(title,content,go,label){
 ops.innerHTML='<div class=line><h2>'+title+'</h2><button type=button aria-label="닫기" class=soft>닫기</button></div>'+content+(go?'<button type=button class=primary id=goDash>'+label+'</button>':'')
 ops.querySelector('button').onclick=()=>ops.close()
 if(go)$('#goDash').onclick=()=>{ops.close();tell('go',go)}
 if(!ops.open)ops.showModal();ops.scrollTop=0;(go?$('#goDash'):ops.querySelector('button')).focus()
}
pages.onchange=e=>{const k=e.target.dataset.change;if(k){team[k]=e.target.value;e.target.blur();paint()}}
const LEAVE={mhome:'올해의 말씀과 다짐은',mserve:'맡은 일과 할 일은',mpray:'기도 제목은',att:'출결은',visit:'심방 이야기는',feel:'마음과 기도 부탁은',cal:'일정은',tv:'선생님 심방은',report:'교육위원회 보고는',team:'선생님 관리는',ld:'돌본 기록은',ask:'선생님 승인은'}
async function operate(key){
 const [cmd,arg,x]=key.split(':'),i=Number(arg)
 if(cmd==='leave'){
  const go=arg==='visit'?'visit:'+(VM.kids[x??state.who]?.id||''):key.slice(6)
  return modal('대시보드에서 적어요','<p>'+LEAVE[arg]+' 대시보드에서 적을 수 있어요. 적은 내용은 다이어리에도 바로 보여요.</p>',go,'대시보드 열기')
 }
 if(cmd==='crew')return editCrew()
 if(cmd==='open')return go(i,0)
 if(cmd==='watch')return go(1,1)
 if(cmd==='date'){team.date=arg;if(mobile&&side===0)return go(0,1);return paint()}
 if(cmd==='month'){const m=shiftMonth(team.date.slice(0,7),i);team.date=m===VM.today.slice(0,7)?VM.today:m+'-01';return paint()}
 if(cmd==='copy'){
  const text=summary().text
  try{await navigator.clipboard.writeText(text);toast('보고 글을 복사했어요')}catch{modal('보고 글 복사','<textarea rows=11 readonly></textarea>');ops.querySelector('textarea').value=text;ops.querySelector('textarea').select()}
  return
 }
 if(cmd==='class'){const c=VM.rooms[i];return modal(E(c.c)+' 출결','<p>'+md(VM.sun)+' 주일 · '+E(c.n)+'</p>'+(c.kids.map(k=>item(E(k.n),choices[MARK[k.w]]||'미기록','',k.img)).join('')||none('아직 친구가 없어요.')))}
 if(cmd==='careDetail')return modal('반별 돌봄 수첩',safety()+newFriends()+noteBlock('학생 심방',studentCare()))
 if(cmd==='prayer')return modal('함께 기도해요',prayers())
}
