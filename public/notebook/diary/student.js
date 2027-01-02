/* 학생 다이어리 ‘모리아수첩’ (유년부, 초등부, 중등부, 고등부). 대시보드 없이 이 다이어리만 써요.
   VM.k === 's' (role 4). 반 친구나 출결, 심방 자료는 받지 않아요. VM 에 오는 것:
   words 받은 말씀 [{i, d, by, c: '말씀'|'큐티', r 구절, v 본문, m 한마디, on 읽었는지}]  qt 내 큐티 [{i, d, r, f 느낀 점, a 해 볼 일, s 보냈는지}]
   todo 할 일 [{i, t, d 날짜(없으면 ''), on}]  pr 기도 [{i, d, m, ok}]  th 감사 [{i, d, m}]  feel, mood 마음 (교사 다이어리와 같아요)
   적은 것은 save('s…')로 바깥 화면에 보내서 저장해요 */
const sTodo=(x,del)=>'<div class="entry chk'+(x.on?' on':'')+'"><button class=tick data-op="stick:'+x.i+'" aria-pressed="'+!!x.on+'"><i>'+(x.on?'✓':'')+'</i><b>'+E(x.t)+'</b></button>'+(x.d&&del?'<small class=due'+(!x.on&&x.d<VM.today?' style="color:#ae4034"':'')+'>'+(x.d===VM.today?'오늘':+x.d.slice(5,7)+'/'+ +x.d.slice(8))+'</small>':'')+(del?opButton('sdel:todo:'+x.i,'지우기','tiny'):'')+'</div>'
const sWord=w=>'<div class=gotword><div class=line><small>'+(w.d===VM.today?'오늘':md(w.d))+' · '+E(w.by)+'</small><span class=tagw>'+E(w.c)+'</span></div><b>'+E(w.r)+'</b>'+(w.v?'<p class=vs>'+E(w.v)+'</p>':'')+(w.m?'<p class=say>'+E(w.m)+'</p>':'')+'<div class=acts>'+(w.c==='큐티'?opButton('sqt:'+w.i,VM.qt.some(q=>q.w===w.i)?'내 큐티 고치기':'큐티 적기'):'')+opButton('sread:'+w.i,w.on?'✓ 읽었어요':'읽었어요',w.on?'tiny on':'tiny')+'</div></div>'
const sNew=()=>VM.words.filter(w=>!w.on).length
/* 지난 날짜의 할 일은 마칠 때까지 오늘에 보여 줘요 */
const sToday=()=>VM.todo.filter(x=>!x.d||x.d===VM.today||x.d<VM.today&&!x.on).sort((a,b)=>!!a.on-!!b.on)
function student(n){
 const V=VM,w=V.words[0],now=md(V.today)+' '+WEEK[dow(V.today)]+'요일'
 if(n===-1){
  const L=sToday(),left=L.filter(x=>!x.on).length,E1=V.ev.filter(e=>e.a<=V.today&&e.b>=V.today&&(e.s==='me'||e.s==='all'||e.s===V.mine))
  return [pane('나의 '+V.year+'년',crewPhoto()+(w?'<div class="sticky verse"><small>'+E(w.by)+'이 주신 말씀</small>'+E(w.v||w.m)+'<small class=ref>'+E(w.r)+'</small></div>'+opButton('open:1',sNew()?'새 말씀 '+sNew()+'개 보기':'받은 말씀 모두 보기','primary'):none('선생님이 말씀을 보내 주시면 이곳에 보여요.'))),
   pane(now,noteBlock('오늘 할 일'+(L.length?' <small class=cnt>'+(L.length-left)+' / '+L.length+'</small>':''),(L.slice(0,5).map(x=>sTodo(x)).join('')||none('적어 둔 할 일이 없어요.'))+opButton('stodo','＋ 할 일 적기'))+noteBlock('오늘 일정',eventList(E1))+noteBlock('오늘 내 마음',V.mood?'<div class=entry style="justify-content:flex-start">'+face(V.mood.f)+'<div><b>'+feel[V.mood.f]+'</b><small>'+E(V.mood.m)+'</small></div></div>':opButton('open:3','마음 고르기')))]
 }
 if(n===1)return [pane('받은 말씀',V.words.map(sWord).join('')||none('아직 받은 말씀이 없어요.')),
  pane('나의 큐티',opButton('sqt:','＋ 큐티 적기','primary')+(V.qt.map(q=>'<div class=entry><div><small>'+md(q.d)+(q.s?' · 선생님께 보냈어요':' · 나만 봐요')+'</small><b>'+E(q.r)+'</b><div class=say>'+E(q.f)+'</div>'+(q.a?'<div class="say do">해 볼 일　'+E(q.a)+'</div>':'')+'<div class=acts>'+opButton('sqtedit:'+q.i,'고치기','tiny')+(V.share||q.s?opButton('sshare:'+q.i,q.s?'보낸 것 거두기':'선생님께 보내기','tiny'):'')+opButton('sdel:qt:'+q.i,'지우기','tiny')+'</div></div></div>').join('')||none('말씀을 읽고 마음에 남은 것을<br>한 줄만 적어도 좋아요.')))]
 if(n===2){
  const due=(a,b)=>(a.d||'9').localeCompare(b.d||'9'),open=V.todo.filter(x=>!x.on).sort(due),done=V.todo.filter(x=>x.on),a=iso(V.today,-dow(V.today))
  const day=i=>{const d=iso(a,i),ev=V.ev.filter(e=>e.a<=d&&e.b>=d&&(e.s==='me'||e.s==='all'||e.s===V.mine)),td=V.todo.filter(x=>x.d===d)
   return '<button class="wday'+(d===V.today?' now':'')+'" data-op="stodo:'+d+'" aria-label="'+md(d)+'에 할 일 적기"><b'+(i?'':' style="color:#ae4034"')+'>'+WEEK[i]+'<small>'+ +d.slice(8)+'</small></b><span>'+ev.map(e=>'<i class=ev>'+(e.h?E(e.h)+' ':'')+E(e.t)+'</i>').join('')+td.map(x=>'<i class="'+(x.on?'ok':'')+'">'+E(x.t)+'</i>').join('')+(ev.length+td.length?'':'<i class=no>＋</i>')+'</span></button>'}
  return [pane('할 일',opButton('stodo','＋ 할 일 적기','primary')+(V.todo.length?'<p>'+V.todo.length+'개 중 '+done.length+'개 마쳤어요</p>':'')+([...open,...done].map(x=>sTodo(x,1)).join('')||none('적어 둔 할 일이 없어요.'))+(done.length?opButton('sclean','마친 일 비우기'):'')),
   pane('이번 주','<div class=week>'+[0,1,2,3,4,5,6].map(day).join('')+'</div>')]
 }
 const pray=V.pr.filter(p=>!p.ok),ans=V.pr.filter(p=>p.ok),wish=p=>'<div class=entry><div><div class=say>'+E(p.m)+'</div><small>'+(p.ok?md(p.ok)+' 응답받았어요':md(p.d)+'부터 기도해요')+'</small><div class=acts>'+opButton('sans:'+p.i,p.ok?'다시 기도하기':'응답받았어요','tiny')+opButton('sdel:pr:'+p.i,'지우기','tiny')+'</div></div></div>'
 return [pane('오늘 내 마음은?',moods()+opButton('sheart','마음 한 줄 적기','primary')+'<p><small>마음과 기도는 나만 볼 수 있어요.</small></p>'+(V.feel.map(x=>'<div class=entry style="justify-content:flex-start">'+face(x.f)+'<div><small>'+md(x.d)+' '+WEEK[dow(x.d)]+'요일</small><span class=say>'+(E(x.m)||feel[x.f])+'</span></div></div>').join('')||none('아직 적은 마음이 없어요.'))),
  pane('감사와 기도',noteBlock('감사한 일',opButton('sthank','＋ 감사 적기')+V.th.map(t=>'<div class=entry><div><div class=say>'+E(t.m)+'</div><small>'+md(t.d)+'</small></div>'+opButton('sdel:th:'+t.i,'지우기','tiny')+'</div>').join(''))+noteBlock('기도하고 있어요',opButton('swish','＋ 기도 적기')+pray.map(wish).join(''))+(ans.length?noteBlock('응답받았어요',ans.map(wish).join('')):''))]
}

/* ---------- 적기 ---------- */
function sQtForm(w,q){
 const from=w&&VM.words.find(x=>x.i===w);q||=from&&VM.qt.find(x=>x.w===w)
 compose(q?'큐티 고치기':'큐티 적기',[['r','text','오늘 말씀',{v:q?.r||from?.r,n:30,h:'예: 시편 119:105'}],['f','area','마음에 남은 것',{v:q?.f,n:300,h:'한 줄만 적어도 좋아요'}],['a','text','오늘 해 볼 일',{v:q?.a,n:60,h:'예: 동생에게 먼저 인사하기'}],...(VM.share?[['s','check','담임 선생님께도 보여 드릴래요',{v:q?.s}]]:[])],'sqt',v=>({...v,s:VM.share?v.s:0,i:q?.i,w:q?.w||from?.i||''}),
  {top:from?.v?'<p class=vs>'+E(from.v)+'</p>':'',foot:'<p><small>'+(VM.share?'고르지 않으면 ':'')+'나만 볼 수 있어요.</small></p>'})
}
Object.assign(DOES,{
 stodo:d=>compose('할 일 적기',[['t','text','할 일',{n:40,q:['숙제','성경 읽기','준비물 챙기기','악기 연습']}],['d','date','언제까지인가요? (안 정해도 돼요)',{v:d||VM.today}]],'stodo'),
 stick:i=>{sfx('pencil');quick('stick',{i})},sclean:()=>quick('sclean'),sread:i=>quick('sread',{i}),sshare:i=>quick('sshare',{i}),sans:i=>quick('sans',{i}),sdel:(k,i)=>quick('sdel',{k,i}),
 sqt:w=>sQtForm(w),sqtedit:i=>{const q=VM.qt.find(x=>x.i===i);if(q)sQtForm('',q)},
 sheart:()=>compose('오늘 내 마음',[['f','pick','마음에 가까운 표정',{v:VM.mood?String(VM.mood.f):'',o:feel.map((t,i)=>[String(i),t])}],['m','text','오늘 마음 한 줄',{v:VM.mood?.m,n:60,h:'안 적어도 돼요'}]],'feel',v=>({f:v.f===''?-1:+v.f,m:v.m})),
 sthank:()=>compose('감사한 일 적기',[['m','area','오늘 감사한 일',{n:100}]],'sadd',v=>({k:'th',m:v.m})),
 swish:()=>compose('기도 적기',[['m','area','하나님께 부탁드리고 싶은 것',{n:100}]],'sadd',v=>({k:'pr',m:v.m})),
})
