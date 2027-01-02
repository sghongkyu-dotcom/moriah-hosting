/* 모리아 교사 수첩 화면. 로그인과 저장은 cloud.js 가 맡아요 */
import { earn } from './reward.js';
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
/* 날짜. SUN: 이번 주 주일(주일에는 오늘), WK: 부서 보고(rep.d)에 적는 주일. FIRST: 날짜가 고정되어 있던 때의 기록은 이 주일 것이에요 */
const dd=(s,n)=>new Date(Date.parse(s)+n*864e5).toISOString().slice(0,10),today=()=>{const t=new Date();return new Date(Date.UTC(t.getFullYear(),t.getMonth(),t.getDate())).toISOString().slice(0,10)};
const TODAY=today(),SUN=dd(TODAY,-new Date(TODAY).getUTCDay()),FIRST='2026-12-27',WK=SUN.replace(/-/g,''),MON=SUN.slice(0,8)+'01',DAYS=[5,4,3,2,1,0].map(n=>dd(SUN,-7*n).slice(5).split('-').map(Number).join('/'));
const wkd=r=>/^\d{8}$/.test(r.d)?r.d.replace(/(....)(..)(..)/,'$1-$2-$3'):FIRST,ago=d=>Math.round((Date.parse(SUN)-Date.parse(d))/6048e5),hh=k=>(k.h||'').slice(-5).padStart(5,'-');
/* 연습용 자료의 날짜를 이번 주에 맞춰요 */
const shift=o=>JSON.parse(JSON.stringify(o).replace(/"(\d{4}-\d\d-\d\d)"/g,(_,d)=>`"${dd(d,-7*-ago(FIRST))}"`));
const nol=()=>({t:'',p:'',v:'',vp:'',q:[],hq:'',b:'',m:[]});
/* 주일이 바뀌었으면 새 주를 열어요. 바뀐 것이 있으면 true. 기기 날짜가 거꾸로면 아무것도 하지 않아요 */
function roll(S){let n=ago(S.wk||FIRST);if(n<=0){if(!n)S.wk=SUN;return false}S.wk=SUN;
 S.kids.forEach(k=>{k.h=((k.h||'').padStart(5,'-')+(k.w||'-')+'-'.repeat(n-1)).slice(-160);k.w='';delete k.nw});
 Object.values(S.tl).forEach(t=>{t.b=(t.b||0)+(t.m?2:0)+(t.r?1:0)+(t.h?1:0);t.m=t.r=t.h=0});
 S.les=S.les.map(l=>n>1?[nol(),nol()]:[l[1]||nol(),nol()]);S.subs=S.subs.map(()=>false);S.done={};S.sent={};return true}
/* 진짜 명단이 들어온 반에서는 예시 공과를 비워요 */
function real(S){if(!S.kids.some(k=>k.r))return false;const x=LES(),same=l=>x.some(e=>e.t===l.t&&e.v===l.v&&e.m.map(m=>m[0]).join()===l.m.map(m=>m[0]).join());let c=false;S.les=S.les.map(p=>p.map(l=>same(l)?(c=true,nol()):l));return c}
const LES=()=>[{t:'성전에 간 소년 예수님',p:'누가복음 2장 41~52절',v:'예수는 지혜와 키가 자라가며 하나님과 사람에게 더욱 사랑스러워 가시더라',vp:'누가복음 2장 52절',q:['예수님은 왜 성전에 남아 계셨을까요?','올해 내 몸과 마음은 어떻게 자랐나요?','새해에는 하나님과 어떻게 더 친해지고 싶나요?'],hq:'올 한 해 하나님께 가장 감사한 일은 무엇이었니?',b:'',m:[['성장 카드',1],['색연필',1],['키 재기 스티커',0],['간식',0]]},{t:'강하고 담대하게 새해를 시작해요',p:'여호수아 1장 1~9절',v:'강하고 담대하라 두려워하지 말며 놀라지 말라 네가 어디로 가든지 네 하나님 여호와가 너와 함께 하느니라',vp:'여호수아 1장 9절',q:['여호수아는 무엇이 두려웠을까요?','새 학년을 앞두고 떨리는 일이 있나요?','하나님이 함께하시면 무엇이 달라질까요?'],hq:'새해에 하나님과 함께 용기 내 보고 싶은 일은 무엇이니?',b:'성경책, 색연필',m:[['새해 다짐 카드',0],['봉투',0],['이름표',0]]}];
const nf0=(d,s,b)=>({d,s,b:b||''});
function more(j){const has=i=>j.kids.some(k=>k.id===i),H=(i,h)=>j.kids.forEach(k=>{if(k.id===i)k.h=h});
 if(!j.nf){j.nf={};if(has('k5'))H('k5','---PP'),j.nf.k5=nf0('2026-12-13',[1,1,0,0],'k1');if(has('x13'))H('x13','----P'),j.nf.x13=nf0('2026-12-20',[1,0,0,0]);j.kids.forEach(k=>{if(k.nw)j.nf[k.id]=nf0('2026-12-27',[0,0,0,0])})}
 j.pr=j.pr||[{id:'p1',k:'k3',d:'2026-12-13',m:'지친 마음이 쉬고 다시 힘을 얻도록',s:0,ok:0},{id:'p2',k:'k4',d:'2026-12-21',m:'다친 다리가 잘 낫도록',s:1,ok:0},{id:'p3',k:'c0',d:'2026-12-06',m:'찬양 발표를 즐겁게 준비하도록',s:1,ok:'2026-12-25'},{id:'p4',k:'x0',d:'2026-12-22',m:'독감이 빨리 낫도록',s:1,ok:0},{id:'p5',k:'x9',d:'2026-12-11',m:'새 학년에 좋은 친구를 만나도록',s:0,ok:0}].filter(p=>p.k[0]==='c'||has(p.k));
 j.sf=j.sf||{k1:{a:'땅콩',p:'어머니, 할머니',m:''},k4:{a:'',p:'아버지',m:'다리를 다쳐 계단에서는 손을 잡아 주세요.'},k5:{a:'우유',p:'어머니',m:''},x4:{a:'달걀',p:'어머니, 이모',m:''},x10:{a:'새우',p:'할아버지',m:''},x12:{a:'',p:'어머니',m:'천식 흡입기를 가방 앞주머니에 넣고 다녀요.'}};
 j.tl=j.tl||{};j.kids.forEach((k,i)=>j.tl[k.id]=j.tl[k.id]||(k.nw?{b:0}:{b:j.nf[k.id]?3:9+i*5%11,m:k.id==='k1'||k.id==='k6'?1:0,r:['k1','k2','k6'].includes(k.id)?1:0,h:k.id==='k2'?1:0}));
 j.les=j.les||[LES()];j.done=j.done||{};j.sent=j.sent||{};return j}
/* 새로 승인된 선생님에게 주는 연습용 반. 아이들은 모두 가상이에요 */
const practice=()=>{const h=[['소망이','PPPAA','','3월 9일',11],['기쁨이','PPPPP','P','7월 21일',10],['다윗이','PPAPO','P','11월 2일',9],['샛별이','APAAA','A','5월 14일',14],['이삭이','PPPPA','O','1월 30일',17],['은총이','PPPPP','','9월 6일',12],['한별이','PPPOP','P','12월 29일',18]],j=more({kids:h.map(([n,h,w,b,a],i)=>({id:'k'+i,n,h,w,b,a,c:0})),
visits:[{id:'v1',k:'k3',t:'문고리 심방',d:'2026-12-13',m:'주말 학원 때문에 많이 지쳐 보였어요. 간식과 말씀 카드를 걸어 두었어요.',n:'다음 주에 전화하기',s:0},{id:'v2',k:'k4',t:'전화',d:'2026-12-21',m:'다리를 다쳐 쉬는 동안 온라인으로 예배드리기로 했어요.',n:'깁스 풀면 반에서 축하하기',s:0},{id:'v3',k:'k2',t:'방문',d:'2026-12-09',m:'중학교에 올라가는 걱정을 나누었어요.',n:'',s:1}],tv:[],subs:[false],rep:null});j.sf=Object.fromEntries(Object.entries(j.sf).filter(([k])=>k[0]==='k'));const o=shift(j),b=dd(TODAY,2).split('-');o.wk=SUN;o.kids[6].b=+b[1]+'월 '+ +b[2]+'일';return o};
const blank=()=>({kids:[],visits:[],tv:[],subs:[],rep:null,pr:[],nf:{},sf:{},tl:{},les:[],done:{},sent:{}});
let T=[],DEPT='',REPS=[],ME={r:'t',n:''},CTX={};
const IC={P:'<path d="M5 13l5 5 9-11"/>',O:'<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8M12 17v4"/>',A:'<path d="M6 12h12"/>',전화:'<path d="M6 3h4l2 5-3 2q2 4 5 5l2-3 5 2v4q0 3-3 3C9 20 4 13 3 6q0-3 3-3z"/>',방문:'<path d="M4 11l8-7 8 7v9H4zM10 20v-6h4v6"/>','문고리 심방':'<rect x="5" y="3" width="14" height="18" rx="1"/><path d="M15 12v0M9 7h6"/>',문자:'<path d="M4 5h16v11H11l-5 4v-4H4z"/>',만남:'<circle cx="8" cy="8" r="3"/><circle cx="17" cy="9" r="2.500"/><path d="M2 20q0-6 6-6t6 6M15 14q6-1 7 5"/>'};
Object.assign(IC,{week:'<path d="M12 20C2 13 4 5 9 5q2 0 3 2 1-2 3-2c5 0 7 8-3 15z"/>',new:'<path d="M12 21v-9M12 13Q5 13 4 6q7 0 8 7zM12 11q0-6 8-7 0 7-8 7z"/>',visit:IC.방문,pray:'<path d="M12 4v16M12 4q-4 5-5 11l3 5h4l3-5Q16 9 12 4z"/>',safe:'<path d="M12 3l8 3v6q0 6-8 9-8-3-8-9V6z"/><path d="M12 9v6M9 12h6"/>',les:'<path d="M12 6Q8 3 3 4v15q5-1 9 2 4-3 9-2V4q-5-1-9 2zM12 6v15"/>',tal:'<circle cx="12" cy="12" r="9"/><path d="M12 7l1.500 3.500 3.500.300-2.700 2.400.900 3.500L12 14.800l-3.200 1.900.900-3.500L7 10.800l3.500-.300z"/>',par:'<path d="M3 6h18v13H3zM3 7l9 7 9-7"/>'});
const ic=k=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IC[k]||''}</svg>`,WD={P:'왔어요',O:'온라인',A:'못 왔어요'},FACE={k0:11,k1:10,k2:9,k3:14,k4:17,k5:12,k6:18},PIC={},pics=o=>{Object.keys(PIC).forEach(k=>delete PIC[k]);Object.assign(PIC,o)},fk=k=>PIC[k.id]||k.a||[12,10,17,14,9,11][(k.f||0)%6],pic=(k,n)=>typeof n==='string'?n:n>8&&n<21?`img/${k}${n}.webp`:`../assets/portraits404/${k}${n}.png`,im=n=>`<img src="${pic('f',n)}" alt="">`;
const jo=(w,a,b)=>{const c=(w.charCodeAt(w.length-1)-44032);return esc(w)+(c>=0&&c<11172&&c%28?a:b)};
const md=d=>{const[,m,x]=d.split('-');return +m+'월 '+ +x+'일'},gap=d=>Math.round((Date.parse(TODAY)-Date.parse(d))/864e5),pct=(a,b)=>b?Math.round(a/b*100):0;
const U0=()=>({t:'mem',h:'care',k:'k0',vt:'전화',hk:0,ht:'만남',me:0,r:'h',pk:'all',sk:'k0',pa:'all',lw:0,po:{v:1,q:1,b:1},pt:null});let S=blank(),U=U0(),look=null,tm,undo;

const save=r=>{CTX.save&&CTX.save(S,r);draw()},gain=(w,k)=>earn(w,{S,K:of(U.me).map(k=>({...k,fk:fk(k)})),k,week:SUN,demo:CTX.demo});
const say=(t,u)=>{const m=$('msg');undo=u;m.firstChild.textContent=t;m.lastChild.hidden=!u;m.classList.add('on');clearTimeout(tm);tm=setTimeout(()=>m.classList.remove('on'),u?6000:3000)};
const streak=k=>{const a=[...(k.h||''),k.w||'-'];let n=0,from=SUN;for(let i=a.length-1;i>=0&&'A-'.includes(a[i]);i--)if(a[i]==='A'){n++;from=dd(SUN,-7*(a.length-1-i))}return{n,from}};
const by=(a,b)=>b.d<a.d?-1:b.d>a.d?1:0,kid=id=>S.kids.find(k=>k.id===id);
const of=i=>S.kids.filter(k=>k.c===i),careOf=i=>of(i).map(k=>{const s=streak(k);return{k,n:s.n,v:S.visits.filter(v=>v.k===k.id&&v.d>=s.from).sort(by)[0]}}).filter(x=>x.n>1);
const cls=i=>{const K=of(i),on=K.filter(k=>k.w==='O').length;return{c:T[i].c,i,enr:K.length,h:[0,1,2,3,4].map(w=>K.filter(k=>'PO'.includes(hh(k)[w])).length).concat(K.filter(k=>k.w==='P').length+on),on,sv:S.visits.filter(v=>v.d>=MON&&K.some(k=>k.id===v.k)).length,care:careOf(i).map(x=>[x.k.n,x.n,x.v?1:0])}};
const sum=()=>{const a=T.map((_,i)=>i).filter(i=>S.subs[i]).map(cls),t=f=>a.reduce((s,c)=>s+f(c),0);return{d:WK,enr:t(c=>c.enr),h:DAYS.map((_,i)=>t(c=>c.h[i])),on:t(c=>c.on),sv:t(c=>c.sv),tv:S.tv.filter(v=>v.d>=MON).length,care:t(c=>c.care.length),un:t(c=>c.care.filter(x=>!x[2]).length)}};
const tvOwn=v=>ME.all?v.o==='p':ME.r==='h'&&!v.o;
const last=()=>T.map((t,i)=>S.tv.filter(v=>v.k===i).map(v=>v.d).sort().pop()||'');
const rec=(v,n,f,list,hide)=>`<div class="rec">${im(f)}<div><b>${esc(n)}</b> <span class="s">${md(v.d)} · ${esc(v.t)}</span><p>${hide&&v.s?'<span class="s">조심스러운 이야기라 담임 선생님과 담당교역자님만 볼 수 있어요.</span>':esc(v.m)||'<span class="s">적은 이야기가 없어요.</span>'}</p>${v.n&&!(hide&&v.s)?`<p class="s">다음에 할 일: ${esc(v.n)}</p>`:''}${v.s&&!hide?`<p class="s">${ME.all?'담임 선생님과':'나와'} 담당교역자님만 볼 수 있어요.</p>`:''}${list?`<button data-del="${list}:${v.id}" aria-label="${esc(n)} ${md(v.d)} 기록 지우기">지우기</button>`:''}</div></div>`;
const chip=(a,v,on,h)=>`<button type="button" data-${a}="${esc(v)}" aria-pressed="${on}">${h}</button>`;
const none=t=>`<p class="s" style="padding:12px 0">${t}</p>`;
const g=(v,t,s,b)=>$('g-'+v).innerHTML=`<div><b>${t}</b><span class="s">${s}</span></div><div class="act">${b.map(([l,a],i)=>`<button ${i?'':'class="go"'} data-do="${esc(a)}">${l}</button>`).join('')}</div>`;
const GR={home:['home'],all:['all'],att:['att'],care:['week','new','visit','pray','safe'],cls:['les','tal','par'],mem:['mem']},LN={week:'챙길 친구',new:'새 친구 정착',visit:'학생 심방',pray:'기도 수첩',safe:'안전 메모',les:'공과 준비',tal:'말씀과 달란트',par:'부모님께 한마디'};
const NOW=SUN,STEP=[['환영 연락하기','“와 줘서 고마워” 한마디면 충분해요.'],['반 친구와 이어 주기','곁에서 챙겨 줄 짝꿍을 정해 주세요.'],['부모님과 인사하기','연락해도 되는지 여쭙고 동의를 받아요.'],['등록 축하하기','반 친구들 앞에서 따뜻하게 축하해요.']];
const al=k=>(S.sf[k.id]||{}).a||'',isNew=k=>S.nf[k.id]&&!S.nf[k.id].s.every(Boolean),nwk=k=>Math.min(4,Math.floor(gap(S.nf[k.id].d)/7)+1),tot=k=>{const t=S.tl[k.id]||{b:0};return t.b+(t.m?2:0)+(t.r?1:0)+(t.h?1:0)};
const bday=k=>{const m=/(\d+)월 (\d+)일/.exec(k.b||'');if(!m)return 99;const Y=+TODAY.slice(0,4),a=y=>(Date.UTC(y,m[1]-1,m[2])-Date.parse(TODAY))/864e5;return a(Y)>=0?a(Y):a(Y+1)};
const week=i=>of(i).map(k=>{const n=streak(k).n,b=bday(k),V=S.visits.filter(v=>v.k===k.id).sort(by),v=V.filter(v=>v.d<NOW)[0],w=v?gap(v.d):99,R=[];let p=0,t='';
 if(n>1&&w>6){p+=30+n*5;R.push(n+'주째 결석');t=v&&w<n*7?`${md(v.d)}에 만났어요. 그 뒤로 어떻게 지내는지 물어봐 주세요.`:'보고 싶었다고 짧게 전화해 주세요.'}
 if(b<8){p+=40;R.push(b?b===1?'내일 생일':b+'일 뒤 생일':'오늘 생일');t=t||'생일 축하 인사를 먼저 건네 보세요.'}
 if(isNew(k)){const s=S.nf[k.id].s.indexOf(0);p+=28;R.push('새 친구 '+nwk(k)+'주째');t=t||`다음 단계는 ‘${STEP[s][0]}’예요.`}
 if(w>20){p+=v?6:8;R.push(v?w+'일 전 심방':'아직 심방 전');t=t||'요즘 어떻게 지내는지 안부를 물어봐 주세요.'}
 return{k,p,R:R.slice(0,2),t,on:!!S.done[k.id]||V.some(v=>v.d>=NOW)}}).filter(x=>x.p).sort((a,b)=>b.p-a.p).slice(0,3);
const jr=(w,a,b)=>{const c=w.charCodeAt(w.length-1)-44032;return w+(c>=0&&c<11172&&c%28?a:b)};
const letter=()=>{const c=U.me,A=S.les[c][0],B=S.les[c][1],k=U.pa==='all'?null:kid(U.pa),n=ME.n,o=[];
 o.push(k?`${k.n} 부모님, 안녕하세요.\n${DEPT} ${T[c].c} ${n} 교사예요.`:`${DEPT} ${T[c].c} 부모님, 안녕하세요.\n${n} 교사예요.`);
 if(k){const b=bday(k);o.push({P:`오늘 ${jr(k.n,'이와','와')} 함께 예배드려서 참 반가웠어요.`,O:`오늘 ${jr(k.n,'이와','와')} 온라인으로 함께 예배드려서 반가웠어요.`,A:`오늘 ${jr(k.n,'이를','를')} 만나지 못해 많이 보고 싶었어요.`}[k.w]||`한 주 동안 ${jr(k.n,'이를','를')} 생각하며 기도했어요.`);if((S.tl[k.id]||{}).m)o[o.length-1]+=' 암송 말씀도 잘 외웠어요.';if(b<8)o.push(b?`${k.b} 생일도 미리 축하해요.`:'오늘 생일을 진심으로 축하해요.')}
 if(A.t)o.push(`오늘 배운 말씀\n${A.t}${A.p?` (${A.p})`:''}`);if(U.po.v&&A.v)o.push(`함께 외워요\n“${A.v}” ${A.vp?`(${A.vp})`:''}`);if(U.po.q&&A.hq)o.push(`집에서 이렇게 물어봐 주세요\n“${A.hq}”`);if(U.po.b&&B.b)o.push(`다음 주에 가져올 것\n${B.b}`);o.push('한 주도 평안하세요. 고맙습니다.');return o.join('\n\n')};
function sfLoad(){const s=S.sf[U.sk]||{};$('sfa').value=s.a||'';$('sfp').value=s.p||'';$('sfm').value=s.m||''}
const prc=(p,own)=>{const k=p.k[0]==='c'?null:kid(p.k),c=k?k.c:+p.k.slice(1);return`<div class="rec">${im(k?fk(k):20)}<div><b>${k?esc(k.n):'우리 반 모두'}</b> <span class="s">${own?md(p.d):esc(T[c].c)}${p.ok?' · '+md(p.ok)+' 응답':''}</span><p>${esc(p.m)}</p>${own?`<p class="s">${p.s?'부장님, 간사님, 담당교역자님과 함께 기도해요.':'나와 담당교역자님만 볼 수 있어요.'}</p><button data-n="ans:${p.id}">${p.ok?'다시 기도하기':'응답받았어요'}</button><button data-n="share:${p.id}" style="margin-left:0">${p.s?'부장님께 가리기':'함께 기도하기'}</button><button data-del="pr:${p.id}" style="margin-left:0">지우기</button>`:(p.s?'':'<p class="s">담임 선생님과 담당교역자님만 볼 수 있어요.</p>')+(p.ok?'<span class="tag">응답받았어요</span>':'')}</div></div>`};
const pcl=p=>p.k[0]==='c'?+p.k.slice(1):kid(p.k)?kid(p.k).c:-1;
const sfr=(k,c)=>{const s=S.sf[k.id];return`<div class="rec">${im(fk(k))}<div><b>${esc(k.n)}</b>${c?` <span class="s">${esc(T[k.c].c)}</span>`:''} ${s.a?`<span class="tag no">${esc(s.a)} 알레르기</span>`:''}${s.p?`<p>데려갈 보호자: ${esc(s.p)}</p>`:''}${s.m?`<p class="s">${esc(s.m)}</p>`:''}${c?'':`<button data-do="safe:${k.id}">고치기</button>`}</div></div>`};
function extra(K,me,wl){
 const gr=Object.keys(GR).find(g=>GR[g].includes(U.t)),NF=K.filter(isNew),bad={week:wl.length,new:NF.length};$('ts').hidden=GR[gr].length<2;
 $('ts').innerHTML=GR[gr].map(v=>chip('tt',v,U.t===v,ic(v)+LN[v]+(bad[v]?`<i aria-label="${bad[v]}명">${bad[v]}</i>`:''))).join('');$('ts').style.gridTemplateColumns=gr==='cls'?'repeat(3,minmax(0,1fr))':'';
 const ids=K.map(k=>k.id);if(U.pk!=='all'&&!ids.includes(U.pk))U.pk='all';if(U.pa!=='all'&&!ids.includes(U.pa))U.pa='all',U.pt=null;if(!ids.includes(U.sk)&&ids[0])U.sk=ids[0],sfLoad();
 // 챙길 친구
 const W=week(me);$('wcnt').textContent=W.length?`${W.length}명 중 ${W.filter(x=>x.on).length}명 챙겼어요`:'';
 $('wk').innerHTML=W.map(x=>`<article class="${x.on?'on':''}">${im(fk(x.k))}<h3>${esc(x.k.n)}</h3><div>${x.R.map(r=>`<span class="tag">${r}</span>`).join('')}</div><p>${x.on?'이번 주에 챙겨 주셨어요. 고맙습니다.':x.t}</p><div class="act"><button class="${x.on?'':'go'}" data-do="visit:${x.k.id}">심방 적기</button>${x.on&&!S.done[x.k.id]?'':`<button data-n="done:${x.k.id}" aria-pressed="${!!S.done[x.k.id]}">${S.done[x.k.id]?'표시 지우기':'챙겼어요'}</button>`}</div></article>`).join('')||none('이번 주에 따로 챙길 친구가 없어요. 모두 잘 지내고 있어요.');
 // 새 친구
 $('nfs').innerHTML=K.filter(k=>S.nf[k.id]).map(k=>{const f=S.nf[k.id],nx=f.s.indexOf(0);return`<div class="card"><div class="head" style="align-items:center"><div class="who" style="margin:0">${im(fk(k))}<div><h2 style="font-family:inherit;font-weight:600">${esc(k.n)}</h2><span class="s">${md(f.d)}에 처음 왔어요. ${nx<0?'':nwk(k)+'주째 함께하고 있어요.'}</span></div></div><p class="j">${nx<0?'이제 우리 반 가족이에요':`네 단계 중 ${f.s.filter(Boolean).length}단계 했어요`}</p></div><ol class="steps">${STEP.map(([a,b],i)=>`<li class="${f.s[i]?'on':''} ${i===nx?'now':''}"><button class="no" data-n="step:${k.id}:${i}" aria-pressed="${!!f.s[i]}" aria-label="${i+1}주 ${a}">${f.s[i]?ic('P'):i+1}</button><div><b>${a} <span class="s" style="font-weight:400">${i+1}주</span></b><span class="s">${b}</span>${i===1?`<div class="chips p">${K.filter(x=>x!==k&&!isNew(x)).map(x=>`<button data-n="pal:${k.id}:${x.id}" aria-pressed="${f.b===x.id}">${esc(x.n)}</button>`).join('')}</div>`:''}</div></li>`).join('')}</ol></div>`}).join('')||'<div class="card"><h2>아직 새 친구가 없어요</h2><p style="margin:8px 0 16px">새 친구를 명단에 추가하면 4주 동안 할 일을 차례로 알려 드려요.</p><button class="go" data-do="tab:mem">새 친구 추가하러 가기</button></div>';
 // 기도
 $('prk').innerHTML=`<button type="button" data-n="pk:all" aria-pressed="${U.pk==='all'}">${im(20)}우리 반 모두</button>`+K.map(k=>`<button type="button" data-n="pk:${k.id}" aria-pressed="${U.pk===k.id}">${im(fk(k))}${esc(k.n)}</button>`).join('');
 const PR=S.pr.filter(p=>pcl(p)===me).sort(by);$('pr0').innerHTML=PR.filter(p=>!p.ok).map(p=>prc(p,1)).join('')||none('적어 둔 기도 제목이 없어요.');$('pr1').innerHTML=PR.filter(p=>p.ok).map(p=>prc(p,1)).join('')||none('응답받으면 이곳에 모아 둘게요.');
 const OK=S.kids.filter(k=>k.c===-1&&(k.r||!CTX.roster||!/^k\d$/.test(k.id)));$('outk').hidden=!OK.length;$('outk').innerHTML=`<summary>명단에서 뺀 친구 ${OK.length}명</summary>${OK.map(k=>`<div class="tm">${im(fk(k))}<div><b>${esc(k.n)}</b><p class="s">출결과 심방 기록은 그대로 있어요.</p></div><button data-do="kin:${k.id}">다시 넣기</button></div>`).join('')}`;
 // 안전
 const SF=K.filter(k=>S.sf[k.id]),AL=SF.filter(al);$('sfw').innerHTML=AL.length?`<div class="warn"><b>간식을 나누기 전에 확인해 주세요</b><ul>${AL.map(k=>`<li>${esc(k.n)}: ${esc(al(k))}</li>`).join('')}</ul></div>`:'';$('sfl').innerHTML=SF.map(k=>sfr(k)).join('')||none('적어 둔 안전 메모가 없어요.');
 $('sfk').innerHTML=K.map(k=>`<button type="button" data-n="sk:${k.id}" aria-pressed="${U.sk===k.id}">${im(fk(k))}${esc(k.n)}</button>`).join('');
 // 공과
 const A=S.les[me][U.lw],md1=A.m.filter(m=>m[1]).length;$('lw').innerHTML=['이번 주 '+md(SUN),'다음 주 '+md(dd(SUN,7))].map((t,i)=>`<button data-n="lw:${i}" aria-pressed="${U.lw===i}" style="${U.lw===i?'':'background:var(--card)'}">${t}</button>`).join('');
 $('lsheet').innerHTML=`<div class="head"><div><h2>${esc(A.t)||'공과를 적어 주세요'}</h2><p class="s">${esc(A.p)||'제목과 본문, 외울 말씀을 적어 두면 부모님께 보낼 글에도 들어가요.'}</p></div><button data-n="edit">내용 고치기</button></div><dl><dt>함께 외울 말씀</dt><dd class="verse">${esc(A.v)||'아직 적지 않았어요.'}<br><span class="s">${esc(A.vp)}</span></dd><dt>나눔 질문</dt><dd>${A.q.length?`<ol>${A.q.map(q=>`<li>${esc(q)}</li>`).join('')}</ol>`:'아직 적지 않았어요.'}</dd><dt>가정에서 나눌 질문</dt><dd>${esc(A.hq)||'아직 적지 않았어요.'}</dd>${A.b?`<dt>아이들이 가져올 것</dt><dd>${esc(A.b)}</dd>`:''}</dl>`;
 $('mcnt').textContent=!A.m.length?'필요한 것을 적어 두면 하나씩 확인할 수 있어요.':md1===A.m.length?'모두 챙겼어요. 준비가 끝났어요.':`${A.m.length}개 중 ${md1}개 챙겼어요.`;$('mats').innerHTML=A.m.map((m,i)=>`<div class="mat"><label><input type="checkbox" data-c="${i}" ${m[1]?'checked':''}><span>${esc(m[0])}</span></label><button data-n="mdel:${i}" aria-label="${esc(m[0])} 빼기">빼기</button></div>`).join('');
 // 달란트
 const L0=S.les[me][0],nn=f=>K.filter(k=>(S.tl[k.id]||{})[f]).length;$('talv').innerHTML=`${esc(L0.v)||'공과 준비에 외울 말씀을 적으면 이곳에 보여요.'}<br><span class="s">${esc(L0.vp)}</span>`;$('talc').textContent=`암송 ${nn('m')}명, 성경 읽기 ${nn('r')}명`;
 $('tals').innerHTML=K.map(k=>{const t=S.tl[k.id]||{};return`<div class="tal"><div class="who">${im(fk(k))}<b>${esc(k.n)}</b></div><div class="pick" role="group" aria-label="${esc(k.n)} 말씀 기록">${[['m','암송했어요'],['r','성경 읽었어요'],['h','친구 도왔어요']].map(([f,n])=>`<button data-n="tl:${k.id}:${f}" aria-pressed="${!!t[f]}">${n}</button>`).join('')}</div><div class="coin"><button data-n="co:${k.id}:-1" aria-label="${esc(k.n)} 달란트 빼기" ${t.b>0?'':'disabled'}>−</button><b>${tot(k)}개</b><button data-n="co:${k.id}:1" aria-label="${esc(k.n)} 달란트 더하기">+</button></div></div>`}).join('');
 // 부모님
 $('pak').innerHTML=`<button data-n="pa:all" aria-pressed="${U.pa==='all'}">${im(20)}우리 반 모두</button>`+K.map(k=>`<button data-n="pa:${k.id}" aria-pressed="${U.pa===k.id}">${im(fk(k))}${esc(k.n)}</button>`).join('');
 $('pao').innerHTML=[['v','외울 말씀'],['q','가정에서 나눌 질문'],['b','다음 주에 가져올 것']].map(([f,n])=>`<button data-n="po:${f}" aria-pressed="${!!U.po[f]}">${n}</button>`).join('');
 const m=$('pmsg'),tx=U.pt==null?letter():U.pt;if(m.value!==tx)m.value=tx;$('pfresh').hidden=U.pt==null;
}
function hview(){
 $('hsafe').innerHTML=S.kids.filter(k=>S.sf[k.id]).sort((a,b)=>a.c-b.c||!!al(b)-!!al(a)).map(k=>sfr(k,1)).join('')||none('적어 둔 안전 메모가 없어요.');
 $('hnew').innerHTML=S.kids.filter(isNew).map(k=>{const f=S.nf[k.id];return`<div class="rec">${im(fk(k))}<div><b>${esc(k.n)}</b> <span class="s">${esc(T[k.c].c)} · ${nwk(k)}주째</span><p>다음 단계는 ‘${STEP[f.s.indexOf(0)][0]}’예요.</p></div></div>`}).join('')||none('지금은 새 친구가 없어요.');
 $('hpray').innerHTML=S.pr.filter(p=>(p.s||ME.all)&&pcl(p)>=0).sort(by).map(p=>prc(p)).join('')||none('함께 나눈 기도 제목이 없어요.');$('hprs').textContent=ME.all?'선생님이 적은 기도 제목이 모두 보여요.':'선생님이 나누기로 한 기도 제목만 보여요.';
}
function draw(){
 if(CTX.real)$('fnote').textContent='아이들의 이름과 사정은 돌봄에만 쓰고 다른 분께 보여 주지 마세요.';
 const me=U.me,sec=U.r==='s',K=of(me),sub=S.subs[me],any=S.subs.some(Boolean),miss=S.subs.filter(x=>!x).length,TC=T.filter(t=>!t.m),C=TC.map((_,i)=>cls(i)),left=K.filter(k=>!k.w),care=careOf(me),un=care.filter(x=>!x.v),now=sum(),same=S.rep&&nr(S.rep)===nr(now),L=last(),wl=week(me).filter(x=>!x.on),far=L.map(gap).findIndex(x=>x>30);
 if(ME.r==='t'){
 // 안내
 if(left.length)g('teacher',`${left.length}명만 더 적으면 출결이 끝나요`,`${jo(left[0].n,'은','는')} 오늘 왔나요?`,[['적으러 가기','kid:'+left[0].id]]);
 else if(!sub)g('teacher','출결을 모두 적으셨어요','부장님께 보내면 오늘 할 일이 끝나요.',[['부장님께 제출하기','submit']]);
 else if(wl.length)g('teacher',`이번 주에 챙길 친구가 ${wl.length}명 있어요`,`${jo(wl[0].k.n,'이부터','부터')} 살펴볼까요? 짧은 안부면 충분해요.`,[['챙길 친구 보기','tab:week']]);
 else if(!S.sent[me])g('teacher','부모님께 한마디를 보내 볼까요?','이번 주 말씀으로 글을 미리 써 두었어요.',[['보낼 글 보기','tab:par']]);
 else g('teacher','오늘 할 일을 모두 마쳤어요','아이들을 마음에 품어 주셔서 고맙습니다. 편안한 한 주 보내세요.',[]);
 }
 // 교사
 if(ME.r==='t'){
 $('room').classList.toggle('min',U.t!=='mem');$('ground').hidden=U.t!=='mem';$('hero').innerHTML=`<img src="${pic('b',T[me].f)}" alt=""><div><h1>${esc(T[me].c)}</h1><p class="j">${esc(T[me].n)}</p><p class="s">${DEPT} 친구 ${K.length}명과 함께해요. 이 반만 보고 적을 수 있어요.</p></div>`;$('tcls').textContent=`${DEPT} ${T[me].c} · ${md(SUN)} 주일`;
 $('tt').innerHTML=[['mem','우리 반'],['att','오늘 출결'],['care','아이 돌봄'],['cls','반 운영']].map(([v,n])=>chip('tg',v,GR[v].includes(U.t),n)).join('');
 document.querySelectorAll('#teacher [data-tab]').forEach(e=>e.hidden=e.dataset.tab!==U.t);
 $('sos').hidden=!un.length;$('sos').innerHTML=`<h2><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 17q2-2 2-7a5 5 0 0 1 10 0q0 5 2 7zM10 20q2 2 4 0M12 3v2"/></svg>긴급 알림</h2>`+un.sort((a,b)=>b.n-a.n).map(x=>`<div class="it"><div class="who">${im(fk(x.k))}<div><b>${jo(x.k.n,'이','가')} ${x.n}주째 못 왔어요</b>아직 안부를 전하지 못했어요. 오늘 꼭 연락해 주세요.</div></div><button data-do="visit:${x.k.id}">심방 적기</button></div>`).join('');
 extra(K,me,wl);
 const dn=K.length-left.length;$('tcnt').textContent=`${K.length}명 중 ${dn}명 적었어요`;$('tprog').style.width=pct(dn,K.length)+'%';
 $('kids').innerHTML=K.map(k=>{const s=streak(k).n;return`<div class="kid ${k.w?'on':''} ${look===k.id?'look':''}" id="c-${k.id}"><div class="who">${im(fk(k))}<div><b>${esc(k.n)}</b><span class="s">${s>1?s+'주째 못 왔어요':k.nw?'새로 온 친구예요':hh(k)[4]==='-'&&!isNew(k)?'출결을 적어 주세요':isNew(k)?`새 친구예요. ${nwk(k)}주째 함께해요`:hh(k)[4]==='A'?'지난주에 못 왔어요':hh(k)[4]==='O'?'지난주는 온라인으로 함께했어요':'지난주에도 만났어요'}</span>${al(k)?`<span class="tag no" style="margin-top:5px">${esc(al(k))} 알레르기</span>`:''}</div></div><div class="pick" role="group" aria-label="${esc(k.n)} 출결">${Object.entries(WD).map(([c,t])=>`<button data-w="${k.id}:${c}" aria-pressed="${k.w===c}">${ic(c)}${t}</button>`).join('')}</div></div>`}).join('');
 $('allp').hidden=!left.length;$('submit').disabled=!!left.length||sub;$('submit').textContent=sub?'부장님께 제출했어요':'부장님께 제출하기';
 $('tstat').textContent=sub?'나중에 고쳐도 괜찮아요. 부장님 수첩에 바로 반영돼요.':left.length?'잘못 눌렀다면 한 번 더 눌러 지울 수 있어요.':'모두 적으셨어요. 제출하면 부장님이 볼 수 있어요.';
 $('needs').innerHTML=care.map(x=>`<div class="need"><div class="who">${im(fk(x.k))}<div><b>${esc(x.k.n)}</b><span class="s">${x.n}주째 못 왔어요. ${x.v?md(x.v.d)+'에 만났어요.':'아직 안부를 전하지 못했어요.'}</span></div></div><button data-do="visit:${x.k.id}">${x.v?'한 번 더 적기':'심방 적기'}</button></div>`).join('')||none('모두 잘 나오고 있어요.');
 if(!K.some(k=>k.id===U.k)&&K[0])U.k=K[0].id;
 $('vk').innerHTML=K.map(k=>chip('vk',k.id,U.k===k.id,im(fk(k))+esc(k.n))).join('');$('vt').innerHTML=['전화','방문','문고리 심방','문자'].map(t=>chip('vt',t,U.vt===t,ic(t)+t)).join('');
 $('visits').innerHTML=S.visits.filter(v=>kid(v.k).c===me).sort(by).map(v=>rec(v,kid(v.k).n,fk(kid(v.k)),'visits')).join('')||none('아직 적은 심방이 없어요.');
 {const q=K.length,n=q<9?q:Math.ceil(q/Math.ceil(q/8)),m=q<6?q:Math.ceil(q/Math.ceil(q/5));$('line').style.cssText=`--n:${Math.max(n,1)};--m:${Math.max(m,1)}`}
 $('line').innerHTML=K.map(k=>`<button data-mem="${k.id}" class="${k.w==='P'||k.w==='O'?'in':''}"><img src="img/b${fk(k)}.webp" alt=""><span>${esc(k.n)}<small>${{P:'오늘 왔어요',O:'온라인 출석',A:'오늘 못 왔어요'}[k.w]||'출결 적기 전'}</small></span></button>`).join('');
 }
 if(ME.r==='t'&&CTX.hy)CTX.hy({sun:md(SUN),S,U,K,T,DEPT,un,wl,W:week(me),IC,WD,fk,jo,save,photo:CTX.photo});
 // 부장, 간사
 if(ME.r==='h'||ME.r==='s'){
 if(!C.length)g('head','아직 승인된 선생님이 없어요','교육위원회가 선생님을 승인하면 반이 하나씩 나타나요.',[]);
 else if(ME.all)g('head','담당교역자님은 우리 부서의 모든 기록을 볼 수 있어요','조심스러운 심방과 기도는 다른 분께 전하지 말고 돌봄에만 써 주세요.',[[esc(T[0].c)+' 살펴보기','cls:0']]);
 else if(sec)g('head','간사님은 모든 반의 현황을 볼 수 있어요','반 이름 아래 버튼을 누르면 친구별 출결까지 보여요. 기록과 보고는 부장님이 해요.',[[esc(T[0].c)+' 살펴보기','cls:0']]);
 else if(!any)g('head','선생님들이 출결을 적고 있어요','한 반이라도 제출하면 교육위원회에 보고할 수 있어요.',[['교사 심방 적기','tv:0']]);
 else if(!same)g('head',S.rep?'보고한 뒤에 바뀐 내용이 있어요':miss?`${C.length}개 반 중 ${C.length-miss}개 반이 제출했어요`:'모든 반의 출결이 모였어요',miss?'지금 보고하면 제출한 반만 더해져요. 나중에 다시 보고해도 돼요.':'이름과 이야기는 빼고 숫자만 보내요.',[['교육위원회에 보고하기','report']]);
 else g('head','보고를 잘 마쳤어요','선생님들과 아이들을 돌봐 주셔서 고맙습니다.',[]);
 $('httl').textContent=`${DEPT} ${ME.n} ${ME.t||(sec?'간사님':'부장님')}`;$('irolet').textContent=ME.all?'우리 부서의 출결, 심방, 기도, 교사 심방을 모두 보고, 교사 심방을 적을 수 있어요. 교육위원회 보고는 부장님이 해요.':sec?'우리 부서 모든 반의 현황을 볼 수 있어요. 고치거나 보고할 수는 없어요.':'우리 부서 모든 반의 현황을 보고, 교사 심방을 적고 보고할 수 있어요.';
 $('hf').parentNode.hidden=sec&&!ME.all;$('report').parentNode.hidden=sec;const HT=[...(CTX.hy?[['home','오늘'],['all','전체']]:[]),...(sec&&!ME.all?[]:[['care','선생님 심방']]),['dept','부서 현황과 보고'],...(CTX.team?[['team','선생님 관리'+(CTX.team.waiting()?' '+CTX.team.waiting():'')]]:[])];if(!HT.some(x=>x[0]===U.h))U.h=HT[0][0];$('ht2').hidden=HT.length<2;$('ht2').innerHTML=HT.map(([v,n])=>chip('hh',v,U.h===v,n)).join('');document.querySelectorAll('#head [data-tab]').forEach(e=>e.hidden=e.dataset.tab!==U.h);if(U.hk>=T.length)U.hk=0;
 $('hk').innerHTML=T.map((t,i)=>chip('hk',i,U.hk===i,im(t.f)+esc(t.n))).join('');$('ht').innerHTML=['만남','전화','방문','문자'].map(t=>chip('ht',t,U.ht===t,ic(t)+t)).join('');
 $('tlist').innerHTML=T.map((t,i)=>{const x=L[i]?gap(L[i]):null;return`<div class="rec">${im(t.f)}<div class="head" style="align-items:center"><div><b>${esc(t.n)}</b><p class="s">${esc(t.c)}${L[i]?' · '+md(L[i]):''}</p></div><span class="tag ${x>30?'no':''}">${x==null?'아직 만나기 전':x>0?x+'일 전':'오늘'}</span></div></div>`}).join('')||none('승인된 선생님이 없어요.');
 $('hvisits').innerHTML=[...S.tv].filter(v=>T[v.k]).sort(by).map(v=>rec(v,T[v.k].n+(tvOwn(v)?'':` (${v.o?'담당교역자님':'부장님'} 기록)`),T[v.k].f,tvOwn(v)?'tv':'')).join('')||none('아직 적은 심방이 없어요.');
 $('classes').innerHTML=C.map((c,i)=>{const ok=S.subs[i];return`<div class="row"><header><h3>${esc(c.c)}</h3><span class="tag ${ok?'':'no'}">${ok?'제출했어요':'적는 중이에요'}</span></header><div class="bar"><i style="width:${ok?pct(c.h[5],c.enr):0}%"></i></div><p class="s">${ok?`${c.enr}명 중 ${c.h[5]}명이 왔어요${c.on?` (온라인 ${c.on}명)`:''}. `:''}이번 달 학생 심방은 ${c.sv}번 했어요.</p><button data-do="cls:${i}" style="margin-top:9px">${esc(c.c)} 친구별로 보기</button></div>`}).join('')||none('승인된 선생님이 아직 없어요.');
 $('care').innerHTML=C.flatMap(c=>c.care.map(x=>`<div class="row"><header><div><b>${esc(x[0])}</b> <span class="s">${esc(c.c)} · ${x[1]}주째</span></div><span class="tag ${x[2]?'':'no'}">${x[2]?'만났어요':'안부 전하기 전'}</span></header></div>`)).join('')||none('모두 잘 나오고 있어요.');
 $('hmemo').innerHTML=[...S.visits].sort(by).map(v=>rec(v,kid(v.k).n+' ('+T[kid(v.k).c].c+')',fk(kid(v.k)),'',!ME.all)).join('')||none('아직 적은 심방이 없어요.');
 $('report').disabled=!any||same;$('report').textContent=same?'교육위원회에 보고했어요':S.rep?'바뀐 내용 다시 보고하기':'교육위원회에 보고하기';
 $('hstat').textContent=sec?'교육위원회 보고는 부장님이 해요.':!any?'한 반이라도 출결을 제출하면 보고할 수 있어요.':miss?`${miss}개 반은 아직 적고 있어요. 지금 보고하면 제출한 반만 더해져요.`:'이름과 이야기는 빼고 숫자만 보내요.';
 hview();if(CTX.hy)CTX.hy({sun:md(SUN),S,U,T,DEPT,ME,C,L,HT,IC,fk,jo,gap,isNew,nwk,same,any,miss,sec,due:TC.map((_,i)=>of(i).filter(k=>!k.w).length),far:C.flatMap((_,i)=>careOf(i).map(x=>({...x,i}))),wait:CTX.team?CTX.team.waiting():0})}
 // 교육위원회
 if(ME.r!=='c')return;
 $('bday').textContent=md(SUN);$('bttl').textContent=ME.n?ME.n+' 위원님':'교육위원회';
 const R=DS.map((d,i)=>REPS[i]?wkd(REPS[i])===SUN?{...REPS[i],d}:{d,wait:1,old:wkd(REPS[i]),h:REPS[i].h}:{d,wait:1}).filter(r=>r.d),G=R.filter(r=>!r.wait),t=f=>G.reduce((s,r)=>s+f(r),0),enr=t(r=>r.enr),att=t(r=>r.h[5]),P=CTX.pending||0;
 if(P)g('board',`승인을 기다리는 선생님이 ${P}명 있어요`,'이름과 부서를 확인하고 한꺼번에 승인해 주세요.',[['승인하러 가기','pend']]);
 else if(!G.length)g('board','부서 보고를 기다리고 있어요','부장님이 보고하면 숫자가 바로 나타나요.',[]);
 else g('board',G.length===R.length?'모든 부서의 보고가 모였어요':`${R.length}개 부서 중 ${G.length}개 부서가 보고했어요`,'아래 숫자를 보고 관심이 필요한 부서를 도와주세요.',[['관심이 필요한 곳 보기','look']]);
 $('bh').textContent=G.length?`${enr}명 중 ${att}명이 함께했어요`:'아직 모인 보고가 없어요';
 $('figs').innerHTML=[[pct(att,enr)+'%','출석률'],[t(r=>r.sv)+'번','이번 달 학생 심방'],[t(r=>r.tv)+'번','이번 달 교사 심방'],[t(r=>r.care)+'명','2주 이상 결석']].map(([a,b])=>`<div><b>${a}</b>${b}</div>`).join('');
 $('depts').innerHTML=R.map(r=>`<div class="row"><header><h3>${esc(r.d)}</h3><span class="tag ${r.wait?'no':''}">${r.wait?'기다리는 중':'출석률 '+pct(r.h[5],r.enr)+'%'}</span></header>${r.wait?`<p class="s">${r.old?`지난 보고는 ${md(r.old)} 주일이에요. 이번 주 보고를 기다려요.`:'부장님이 보고하면 채워져요.'}</p>`:`<div class="bar"><i style="width:${pct(r.h[5],r.enr)}%"></i></div><p class="s">${r.enr}명 중 ${r.h[5]}명이 왔어요${r.on?` (온라인 ${r.on}명)`:""}.<br>이번 달에 학생 심방 ${r.sv}번, 교사 심방 ${r.tv}번 했어요.</p>`}</div>`).join('');
 const W=DAYS.map((_,i)=>R.reduce((s,r)=>s+((r.h||[])[i+(r.old?ago(r.old):0)]||0),0)),mx=Math.max(1,...W);
 $('cols').innerHTML=W.map((v,i)=>`<div class="">${v}<i style="height:${v/mx*165}px"></i><span>${DAYS[i]}</span></div>`).join('');$('cnote').textContent=G.length&&G.length<R.length?'보고한 부서만 더한 수예요.':'';
 $('look').innerHTML=G.filter(r=>r.un).map(r=>`<div class="need"><p><b>${esc(r.d)}</b>에 2주 이상 못 온 친구가 ${r.care}명 있어요. 그중 ${r.un}명에게는 아직 안부를 전하지 못했어요.</p></div>`).join('')||none(G.length?'오래 못 온 친구를 모두 만났어요.':'보고가 모이면 알려 드릴게요.');
 $('copy').words=()=>`[교육위원회 보고] ${md(SUN)} 주일\n`+`전체: ${G.length}/${R.length}개 부서 보고, 재적 ${enr}명, 출석 ${att}명, 출석률 ${pct(att,enr)}%, 학생 심방 ${t(r=>r.sv)}번, 교사 심방 ${t(r=>r.tv)}번, 2주 이상 결석 ${t(r=>r.care)}명\n`+R.map(r=>r.wait?`${r.d}: 보고 전`:`${r.d}: 재적 ${r.enr}명, 출석 ${r.h[5]}명(온라인 ${r.on}명), 출석률 ${pct(r.h[5],r.enr)}%, 학생 심방 ${r.sv}번, 교사 심방 ${r.tv}번, 2주 이상 결석 ${r.care}명`).join('\n');$('copy').onclick=()=>{navigator.clipboard.writeText($('copy').words()).then(()=>say('보고 글을 복사했어요'),()=>say('이 브라우저에서는 복사할 수 없어요'))};
 if(CTX.hy)CTX.hy({ME,R,G,P,IC,tab:CTX.tab});
}
const DS=['영아부','유아부','유치부','유년부','초등부','중등부','고등부'],nr=r=>JSON.stringify([r.d,r.enr,r.h,r.on,r.sv,r.tv,r.care,r.un]);
const ph=(i,to,a)=>$(i).innerHTML=a.map(x=>`<button type="button" data-ph="${to}">${x}</button>`).join('');
ph('pp','prm',['건강하게 자라도록','학교생활이 즐겁도록','가족이 함께 예배하도록']);ph('ps','sfa',['땅콩','우유','달걀','새우']);ph('pg','sfp',['어머니','아버지','할머니','할아버지']);ph('pm','vm',['감기로 쉬고 있어요.','학원 때문에 바빠요.','가족 여행을 다녀왔어요.','친구들을 보고 싶어 해요.']);ph('pn','vn',['주중에 전화하기','다음 주일에 반갑게 맞이하기','함께 기도하기']);ph('ph','hm',['수고에 감사를 전했어요.','반 운영 고민을 들었어요.','기도제목을 나누었어요.']);
const lset=(o,t)=>{const q=U.pt;U.pt=null;Object.assign(U,o);draw();if(q!=null)say('글을 새로 썼어요',()=>{U.pt=q;draw()})};
const N={done(i){S.done[i]=!S.done[i];save();if(S.done[i])say(kid(i).n+' 챙김을 표시했어요. 고맙습니다')},
 step(i,n){const f=S.nf[i];f.s[n]=f.s[n]?0:1;save();if(f.s.every(Boolean))say(jr(kid(i).n,'이가','가')+' 우리 반 가족이 됐어요!')},pal(i,b){const f=S.nf[i];f.b=f.b===b?'':b;f.s[1]=f.b?1:0;save();if(f.b)say(kid(b).n+' 친구를 짝꿍으로 정했어요')},
 pk(i){U.pk=i;draw()},ans(i){const p=S.pr.find(p=>p.id===i);p.ok=p.ok?0:TODAY;save();say(p.ok?'응답받은 기도로 옮겼어요':'다시 기도할 제목으로 옮겼어요')},share(i){const p=S.pr.find(p=>p.id===i);p.s=p.s?0:1;save();say(p.s?'부장님, 간사님, 담당교역자님과 함께 기도해요':'이제 나와 담당교역자님만 볼 수 있어요')},
 sk(i){U.sk=i;sfLoad();draw()},lw(i){U.lw=+i;draw()},mdel(i){const a=S.les[U.me][U.lw],o=a.m;a.m=o.filter((_,j)=>j!=i);save();say('준비물에서 뺐어요',()=>{a.m=o;save()})},
 tl(i,f){const t=S.tl[i];t[f]=t[f]?0:1;save()},co(i,n){const t=S.tl[i];t.b=Math.max(0,t.b+ +n);save()},pa(i){lset({pa:i})},po(f){lset({po:{...U.po,[f]:U.po[f]?0:1}})},fresh(){lset({})},
 edit(){const a=S.les[U.me][U.lw],F=[['t','제목',30],['p','본문',30],['v','함께 외울 말씀',150],['vp','외울 말씀의 위치',30],['q','나눔 질문 (한 줄에 하나씩)',300],['hq','가정에서 나눌 질문',100],['b','아이들이 가져올 것',60]];$('dlg').innerHTML=`<h2>공과 내용 고치기</h2><form id="lf">${F.map(([k,n,m])=>`<label class="fld"><b>${n}</b>${k==='q'||k==='v'?`<textarea name="${k}" rows="3" maxlength="${m}">${esc(k==='q'?a.q.join('\n'):a.v)}</textarea>`:`<input name="${k}" maxlength="${m}" value="${esc(a[k])}">`}</label>`).join('')}<div class="act" style="margin-top:20px"><button class="go">저장하기</button><button type="button" data-close>닫기</button></div></form>`;$('lf').onsubmit=e=>{e.preventDefault();const f=e.target.elements;F.forEach(([k])=>a[k]=k==='q'?f.q.value.split('\n').map(x=>x.trim()).filter(Boolean):f[k].value.trim());$('dlg').close();save();say('공과 내용을 저장했어요')};$('dlg').showModal();$('dlg').scrollTop=0}};
/* 우리 반 명단. CTX.roster 가 있으면(교육위원회가 만든 반) 반 명단에 적고, 없으면 내 수첩에만 적어요 */
const BD=s=>{const m=(s.match(/\d+/g)||[]).slice(-2).map(Number);return!s.trim()?'':m.length>1&&m[0]>0&&m[0]<13&&m[1]>0&&m[1]<32?m[0]+'월 '+m[1]+'일':null},twin=(n,i)=>S.kids.some(k=>k.c===U.me&&k.id!==i&&k.n.replace(/\s/g,'')===n.replace(/\s/g,''));
const RO=async f=>{try{await CTX.roster(f);return 1}catch(e){console.warn(e.code||e);const p=/PERMISSION/i.test(e.code||e.message);say(p?'새 권한 규칙을 게시한 뒤에 할 수 있어요':'저장하지 못했어요. 인터넷 연결을 확인해 주세요');return p?-1:0}};
/* 학생 프로필 카드(memd)와 고치기(kedit). build.py 가 notebook.js 에 넣어요 */
const PF=[['s','학교와 학년',20,'예: 새빛초등학교 3학년'],['l','좋아하는 것',40,'예: 축구, 공룡 그림책'],['g','잘하는 것',40,'예: 노래, 친구 챙기기'],['y','가족 이야기',40,'예: 동생이 유아부에 있어요'],['t','세례','',['아직 받지 않았어요','유아세례를 받았어요','세례를 받았어요','입교했어요']],['m','기억할 점',100,'예: 낯을 가려서 먼저 인사해 주면 좋아해요']],pfl=k=>PF.filter(([f])=>(k.pf||{})[f]).map(([f,n])=>[n,k.pf[f]]);
const QK={l:['축구','그림 그리기','노래','책 읽기','게임','만들기','춤','동물'],g:['노래','그림','운동','악기','친구 챙기기','말씀 외우기','정리하기','발표']};
const CAM='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h4l2-3h4l2 3h4v11H4z"/><circle cx="12" cy="13" r="3"/></svg>',XB='<button type="button" class="px" data-close aria-label="닫기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
const pface=k=>CTX.photo?`<button type="button" class="pfc" data-do="kpic:${k.id}" aria-label="${esc(k.n)} ${PIC[k.id]?'사진 바꾸기':'사진 넣기'}">${im(fk(k))}<i>${CAM}</i></button>`:`<span class="pfc">${im(fk(k))}</span>`,popen=()=>{if(!$('dlg').open)$('dlg').showModal();$('dlg').scrollTop=0};
function memd(i){const k=kid(i),n=streak(k).n,v=S.visits.filter(v=>v.k===k.id).length,L=pfl(k),N=S.nf[k.id],yes=N?N.s[2]:!k.r,sf=S.sf[k.id]||{},r=(n,v,e)=>`<dt>${n}</dt><dd${v?'':' class="no"'}>${esc(v||e)}</dd>`;
$('dlg').innerHTML=`<div class="phero who">${pface(k)}<div><b>${esc(k.n)}</b><span class="s">${DEPT} ${esc(T[k.c].c)}</span><p class="ptg"><span>생일 ${esc(k.b||'아직 몰라요')}</span><span>달란트 ${tot(k)}개</span><span>심방 ${v}번</span></p></div></div>
<section class="psec"><div><h3>${esc(k.n)} 이야기</h3><button data-do="kedit:${k.id}">${L.length?'고치기':'프로필 적기'}</button></div>${L.length?`<dl>${L.map(([n,v])=>r(n,v)).join('')}</dl>`:'<p class="s">좋아하는 것이나 기억할 점을 적어 두면 만날 때 도움이 돼요.</p>'}</section>
<section class="psec"><div><h3>출석</h3><span class="s">${n>1?n+'주째 못 왔어요':'지난 6주'}</span></div><div class="dots">${[...hh(k),k.w].map((x,i)=>`<div><i class="${x}" title="${WD[x]||'기록 없음'}">${ic(x)}</i>${DAYS[i]}</div>`).join('')}</div></section>
<section class="psec"><div><h3>안전</h3><button data-close data-do="safe:${k.id}">안전 메모 적기</button></div><dl>${r('알레르기',al(k),'적은 내용이 없어요')}${r('데려갈 보호자',sf.p,'적은 내용이 없어요')}${r('보호자 동의',yes?'받았어요':'',N?'받기 전이에요':'선생님이 확인해 주세요')}</dl></section>
<div class="pft"><button class="go" data-close data-do="visit:${k.id}">심방 적기</button><button class="pqt" data-close data-do="kout:${k.id}">명단에서 빼기</button></div>${XB}`;popen()}
const KA={async kpic(i){const k=kid(i);if(!await CTX.photo(i,k.n)||!$('dlg').open)return;if(!$('kf'))return memd(i);const b=$('dlg').querySelector('.pfc');b.querySelector('img').src=pic('f',fk(k))},
 kedit(i){const k=kid(i),p=k.pf||{},[bm,bd]=((k.b||'').match(/\d+/g)||[]).slice(-2).map(Number),opt=(n,on,u)=>`<option value="">${u}</option>`+Array.from({length:n},(_,j)=>`<option value="${j+1}" ${on===j+1?'selected':''}>${j+1}${u}</option>`).join('');
 const F=f=>{const[,t,m,h]=PF.find(x=>x[0]===f),v=esc(p[f]||'');return f==='t'?`<fieldset class="fld"><legend>${t}</legend><div class="pch">${h.map(x=>`<label><input type="radio" name="t" value="${x}" ${p.t===x?'checked':''}><span>${x.replace(/(를|을)? 받았어요|했어요/,'').replace('아직 받지 않았어요','아직이에요')}</span></label>`).join('')}<label><input type="radio" name="t" value="" ${p.t?'':'checked'}><span>몰라요</span></label></div></fieldset>`:`<label class="fld"><b>${t}</b>${f==='m'?`<textarea name="m" rows="3" maxlength="${m}" placeholder="${h}">${v}</textarea>`:`<input name="${f}" maxlength="${m}" placeholder="${h}" value="${v}">`}</label>${QK[f]?`<div class="pqk" aria-label="${t} 바로 넣기">${QK[f].map(x=>`<button type="button" data-qk="${f}">${x}</button>`).join('')}</div>`:''}`};
 $('dlg').innerHTML=`<form id="kf" novalidate><div class="phero pe">${pface(k)}<div><h2>${esc(k.n)} 프로필</h2><p class="s">${CTX.photo?'사진을 누르면 바꿀 수 있어요. ':''}아는 것만 적어도 괜찮아요.</p></div></div>
<section class="psec"><h3>기본 정보</h3><label class="fld"><b>이름</b><input name="n" maxlength="10" value="${esc(k.n)}"></label><fieldset class="fld"><legend>생일</legend><div class="pbd"><select name="bm" aria-label="생일 월">${opt(12,bm,'월')}</select><select name="bd" aria-label="생일 일">${opt(31,bd,'일')}</select></div></fieldset>${F('s')}</section>
<section class="psec"><h3>친해지기</h3>${F('l')}${F('g')}${F('y')}</section>
<section class="psec"><h3>믿음과 돌봄</h3>${F('t')}${F('m')}<p class="s" style="margin-top:14px">${CTX.demo?'체험판이라 저장되지 않아요.':'우리 부서 부장님, 간사님, 담당교역자님도 볼 수 있어요. 전화번호와 주소는 적지 마세요.'}</p></section>
<div class="pft st"><p class="per" role="alert"></p><button class="go">저장하기</button><button type="button" class="pqt" data-do="kback:${k.id}">취소</button></div></form>${XB}`;popen();
 const f=$('kf').elements,no=(t,e)=>{$('kf').querySelector('.per').textContent=t;e&&e.focus()},parts=e=>e.value.split(',').map(x=>x.trim()).filter(Boolean),mark=()=>$('kf').querySelectorAll('[data-qk]').forEach(b=>b.setAttribute('aria-pressed',parts(f[b.dataset.qk]).includes(b.textContent)));
 mark();$('kf').oninput=()=>{no('');mark()};$('kf').onclick=e=>{const b=e.target.closest('[data-qk]');if(!b)return;const g=f[b.dataset.qk],L=parts(g),t=b.textContent,v=(L.includes(t)?L.filter(x=>x!==t):[...L,t]).join(', ');if(v.length>g.maxLength)return no('더 적을 자리가 없어요');g.value=v;no('');mark()};
 $('kf').onsubmit=async e=>{e.preventDefault();const n=f.n.value.trim(),m=+f.bm.value,d=+f.bd.value;if(!n)return no('이름을 적어 주세요',f.n);if(!m!==!d)return no('생일은 월과 일을 모두 골라 주세요',m?f.bd:f.bm);if(m&&d>new Date(2024,m,0).getDate())return no(m+'월에는 '+d+'일이 없어요',f.bd);if(twin(n,i))return no('같은 이름이 이미 있어요. 뒤에 숫자를 붙여 주세요',f.n);
  const b=m?m+'월 '+d+'일':bm&&bd||!k.b?'':k.b,go=$('kf').querySelector('.go');go.disabled=true;if(CTX.roster&&k.r&&(n!==k.n||b!==(k.b||''))&&await RO(l=>l.map(x=>x.id===k.r?{...x,n,b}:x))<1){go.disabled=false;return no('이름과 생일을 저장하지 못했어요. 잠시 뒤 다시 눌러 주세요')}
  const c=kid(i);c.n=n;c.b=b;c.pf=Object.fromEntries(PF.map(([x])=>[x,f[x].value.trim()]).filter(x=>x[1]));if(!Object.keys(c.pf).length)delete c.pf;save();if($('dlg').open)memd(i);say(n+' 프로필을 저장했어요')}},
 kback(i){memd(i)},
 async kout(i){const k=kid(i);if(CTX.roster&&k.r){if(await RO(l=>l.filter(x=>x.id!==k.r))<1)return}else{k.c=-1;save()}say(k.n+' 이름을 명단에서 뺐어요. 기록은 남아 있어요',()=>KA.kin(i))},
 async kin(i){const k=kid(i);if(twin(k.n,i))return say('같은 이름이 이미 있어요');if(CTX.roster&&k.r){if(await RO(l=>l.some(x=>x.id===k.r)?l:[...l,{id:k.r,n:k.n,b:k.b||''}])<1)return}else{k.c=U.me;S.subs[U.me]=false;save()}say(k.n+' 이름을 다시 넣었어요')}};
const act={...KA,tab(t){U.t=t;draw();$('tt').scrollIntoView({block:'start'})},safe(i){U.t='safe';U.sk=i;sfLoad();draw();$('sff').scrollIntoView({block:'start'});$('sfa').focus({preventScroll:true})},
 submit(){const r=gain('att');S.subs[U.me]=true;save(r);r?r.show():say('부장님께 보냈어요. 수고하셨어요!')},report(){S.rep=sum();save();say('교육위원회에 숫자만 보고했어요')},pend(){document.querySelector('[data-g="tab:ask"]').click()},look(){$('look').scrollIntoView({block:'center'})},
 cls(i){const c=cls(+i);$('dlg').innerHTML=`<h2>${esc(c.c)}</h2><p class="s">${esc(T[i].n)} · 열람만 할 수 있어요${S.subs[i]?'':' · 아직 적는 중이에요'}</p><div style="margin:12px 0">${of(+i).map(k=>{const v=S.visits.filter(v=>v.k===k.id).sort(by)[0],n=streak(k).n;return`<div class="rec">${im(fk(k))}<div class="head" style="align-items:center"><div><b>${esc(k.n)}</b><p class="s">${n>1?n+'주째 못 왔어요. ':''}${v?md(v.d)+' 심방':'심방 기록 없음'}</p>${al(k)?`<p class="s">${esc(al(k))} 알레르기가 있어요.</p>`:''}${pfl(k).length?`<p class="s">${pfl(k).map(x=>esc(x[1])).join(' · ')}</p>`:''}</div><span class="tag ${k.w==='A'?'no':''}">${WD[k.w]||'적기 전'}</span></div></div>`}).join('')}</div><button data-close>닫기</button>`;$('dlg').showModal();$('dlg').scrollTop=0},
 kid(i){U.t='att';look=i;draw();$('c-'+i).scrollIntoView({block:'center'});$('c-'+i).querySelector('.pick button').focus({preventScroll:true})},
 visit(i){U.t='visit';U.k=i;draw();$('vf').scrollIntoView({block:'start'});$('vm').focus({preventScroll:true})},tv(i){U.h='care';U.hk=+i;draw();$('hf').scrollIntoView({block:'start'});$('hm').focus({preventScroll:true})}};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const D=b.dataset,re=(a,v)=>{const x=document.querySelector(`[data-${a}="${v}"]`);if(x)x.focus({preventScroll:true})};
 if(D.do){const[a,v]=D.do.split(':');act[a](v)}
 if(D.w){const[i,c]=D.w.split(':'),k=kid(i);k.w=k.w===c?'':c;k.w=k.w||'';if(!k.w)S.subs[k.c]=false;look=null;save();re('w',D.w)}
 
 if(D.n){const[a,...v]=D.n.split(':');N[a](...v);if(!$('dlg').open)re('n',D.n)}if(D.tg){const y=$('tt').getBoundingClientRect().top;U.t=GR[D.tg][0];draw();scrollBy(0,$('tt').getBoundingClientRect().top-y);re('tg',D.tg)}
 if(D.tt){U.t=D.tt;draw();re('tt',D.tt)}if(D.hh){U.h=D.hh;draw();re('hh',D.hh)}
 if(D.vk){U.k=D.vk;draw();re('vk',D.vk)}if(D.vt){U.vt=D.vt;draw();re('vt',D.vt)}if(D.hk){U.hk=+D.hk;draw();re('hk',D.hk)}if(D.ht){U.ht=D.ht;draw();re('ht',D.ht)}
 if(D.ph){const f=$(D.ph);f.value=(f.value.trim()+(f.value.trim()?/^sf/.test(D.ph)?', ':' ':'')+b.textContent).trim().slice(0,f.maxLength)}
 if(D.del){const[l,i]=D.del.split(':'),o=S[l];S[l]=o.filter(v=>v.id!==i);save();say(l==='pr'?'기도 제목을 지웠어요':'기록을 지웠어요',()=>{S[l]=o;save()})}
 if(D.mem)memd(D.mem);
 if('close'in D)$('dlg').close()});
$('msg').lastChild.onclick=()=>{undo&&undo();$('msg').classList.remove('on')};
$('allp').onclick=()=>{const c=U.me,o=of(c).filter(k=>!k.w);o.forEach(k=>k.w='P');look=null;save();say(`${o.length}명을 출석으로 적었어요`,()=>{o.forEach(k=>{const x=kid(k.id);if(x)x.w=''});S.subs[c]=false;save()})};
$('submit').onclick=act.submit;$('report').onclick=act.report;
$('addf').onsubmit=async e=>{e.preventDefault();const n=$('newkid').value.trim(),b=BD($('newbd').value);if(!n)return say('이름을 적어 주세요');if(b==null)return say('생일을 ‘3월 9일’처럼 적어 주세요');if(twin(n))return say('같은 이름이 이미 있어요. 뒤에 숫자를 붙여 주세요');
 let id='r'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),ok=0;if(CTX.roster){ok=await RO(l=>[...l,{id,n,b}]);if(!ok)return}
 const k=ok>0&&S.kids.find(k=>k.r===id);if(k)id=k.id;else if(ok<1){id='k'+Date.now();S.kids.push({id,c:U.me,n,h:'-----',w:'',b,f:S.kids.length%6,nw:1});S.subs[U.me]=false}
 S.nf[id]=S.nf[id]||nf0(NOW,[0,0,0,0]);S.tl[id]=S.tl[id]||{b:0};$('newkid').value=$('newbd').value='';save();say(n+' 친구를 추가했어요. 출결도 적어 주세요')};
$('vf').onsubmit=e=>{e.preventDefault();if(!$('vd').value)return say('날짜를 골라 주세요');const sosWas=careOf(U.me).filter(x=>!x.v).map(x=>x.k.id);S.visits.push({id:'v'+Date.now(),k:U.k,t:U.vt,d:$('vd').value,m:$('vm').value.trim(),n:$('vn').value.trim(),s:$('vs').checked?1:0});$('vm').value=$('vn').value='';$('vs').checked=false;const r=gain('visit',kid(U.k));save(r);say(kid(U.k).n+' 심방을 저장했어요'+(sosWas.includes(U.k)&&!careOf(U.me).some(x=>!x.v&&x.k.id===U.k)?'. 긴급 알림을 껐어요':''));$('g-teacher').scrollIntoView({block:'center'});r&&r.show()};
$('prf').onsubmit=e=>{e.preventDefault();const m=$('prm').value.trim();if(!m)return say('기도 제목을 적어 주세요');S.pr.push({id:'p'+Date.now(),k:U.pk==='all'?'c'+U.me:U.pk,d:TODAY,m,s:$('prs').checked?1:0,ok:0});$('prm').value='';$('prs').checked=false;save();say('기도 제목을 저장했어요')};
$('sff').onsubmit=e=>{e.preventDefault();const o=S.sf[U.sk],[a,p,m]=['sfa','sfp','sfm'].map(i=>$(i).value.trim()),i=U.sk;if(a||p||m)S.sf[i]={a,p,m};else delete S.sf[i];save();say(kid(i).n+(a||p||m?' 안전 메모를 저장했어요':' 안전 메모를 비웠어요'),()=>{if(o)S.sf[i]=o;else delete S.sf[i];sfLoad();save()});$('sfl').parentNode.scrollIntoView({block:'nearest'})};
$('mf').onsubmit=e=>{e.preventDefault();const n=$('matn').value.trim();if(!n)return say('준비물 이름을 적어 주세요');S.les[U.me][U.lw].m.push([n,0]);$('matn').value='';save();$('matn').focus()};
$('mats').onchange=e=>{const i=e.target.dataset.c;S.les[U.me][U.lw].m[i][1]=e.target.checked?1:0;save();document.querySelector(`[data-c="${i}"]`).focus()};
$('pmsg').oninput=e=>{U.pt=e.target.value;$('pfresh').hidden=false};
$('pcopy').onclick=()=>{const c=U.me;navigator.clipboard.writeText($('pmsg').value).then(()=>{S.sent[c]=1;save();say('글을 복사했어요. 붙여 넣어 보내 주세요')},()=>{$('pmsg').select();say('글을 골라 두었어요. 길게 눌러 복사해 주세요')})};
$('hf').onsubmit=e=>{e.preventDefault();if(!$('hd').value)return say('날짜를 골라 주세요');S.tv.push({id:'t'+Date.now(),k:U.hk,t:U.ht,d:$('hd').value,m:$('hm').value.trim(),...(ME.all?{o:'p'}:{})});$('hm').value='';save();say(T[U.hk].n+' 심방을 저장했어요');$('g-head').scrollIntoView({block:'center'})};

/* 바깥(cloud.js)에서 자료를 넣고 저장을 받아 가요 */
function open_(o){if(o.ME)ME=o.ME;if(o.T)T=o.T;if(o.DEPT!=null)DEPT=o.DEPT;if(o.REPS)REPS=o.REPS;if(o.S)S=o.S;if(o.CTX)CTX=o.CTX;U.r=ME.r==='s'?'s':'h';document.body.dataset.v={t:'teacher',h:'head',s:'head',c:'board'}[ME.r];if(o.fresh){U=U0();U.r=ME.r==='s'?'s':'h';if(ME.r==='t')sfLoad();if(ME.all)U.h='dept';if(CTX.hy)U.t=U.h='home'}draw()}
['vd','hd'].forEach(i=>{$(i).value=$(i).max=TODAY;$(i).min=dd(TODAY,-365)});
export {pic,pics,PIC,roll,real,shift,today,TODAY,SUN,WK,wkd,open_ as show,practice,blank,DS,$,esc,im,say,draw};
