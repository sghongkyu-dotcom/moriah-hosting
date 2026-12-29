/* 수첩을 여는 동안 나오는 장면 다섯 가지. 열 때마다 다른 장면이 나와요. 원본은 tools/teacher-notebook/opening-source 에 있고 build.py 가 넣어요.
   준비가 끝나면(화면이 바뀌거나 안내 상자가 바뀌면) 장면이 덜 끝났어도 바로 비켜요 */
(function(){
var IMG='img/op/',V='',d=document,b=d.body,N=['book','roll','doze','cocoa','scarf'],calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
/* s 그림판, n 장 수, l 되풀이를 시작하는 장, w 처음에 기다리는 시간(초), lit 빛이 켜지는 장 */
var SC={book:{s:'book',n:32,l:20,lit:12,t:'영차! 수첩을 펼치고 있어요'},roll:{s:'book',n:32,l:20,lit:12,w:1.75,t:'우리 반 친구들이 모이고 있어요'},doze:{s:'doze',n:36,l:0,lit:21,t:'곰이가 깜빡 졸았어요. 얼른 열게요'},cocoa:{s:'cocoa',n:30,l:0,t:'코코아 한 모금 마시고 얼른 열게요'},scarf:{s:'scarf',n:40,l:30,lit:99,t:'곰이가 목도리를 두르고 수첩을 가지러 가요'}};
var mix=function(a){for(var i=a.length;i>1;){var j=Math.random()*i--|0,x=a[i];a[i]=a[j];a[j]=x}return a},Q=[];
/* 순서를 섞어 두고 하나씩 꺼내요. 다 나오면 다시 섞고, 같은 장면이 이어지지 않게 해요 */
try{Q=JSON.parse(localStorage.getItem('tn-op')||'[]').filter(function(x){return SC[x]})}catch(e){}
var me=(/[?&]op=(\w+)/.exec(location.search)||[])[1];if(!SC[me])me=Q.shift()||'book';
if(!Q.length){Q=mix(N.slice());if(Q[0]===me)Q.push(Q.shift())}try{localStorage.setItem('tn-op',JSON.stringify(Q))}catch(e){}
var url=function(n){return IMG+n+'.webp'+V},c=SC[me],o=d.createElement('div'),h='<div class="du">',i;o.id='op';o.className=me;o.setAttribute('aria-hidden','true');
for(i=0;i<12;i++)h+='<i style="--x:'+(i*37%100)+'%;--r:'+(4+i%3*2)+'px;--s:'+(6+i%5)+'s;--d:-'+(i*1.7%8).toFixed(1)+'s;--k:'+(i%2?40:-40)+'px"></i>';
h+='</div><div class="st"><div class="gl"></div><img class="ld" src="img/b20.webp" alt=""><div class="fr"></div>';
if(me==='cocoa')for(i=0;i<3;i++)h+='<i class="sm" style="--x:'+(42+i*5)+'%;--d:-'+i*.8+'s"></i>';
if(me==='doze')h+='<i class="z" style="--d:0s">z</i><i class="z" style="--d:.7s">z</i><i class="z" style="--d:1.4s">z</i><b class="ex">!</b>';
if(me==='roll'){var T=mix(['저 왔어요!','저도 왔어요!','안녕하세요!','저 여기 있어요!','선생님, 안녕!']);h+='<div class="ks">'+mix([0,1,2,3,4]).map(function(k,j){return'<span style="--f:'+(j<2||j===2&&k%2?-70:70)+'vw" data-k="'+k+'"><u></u><b>'+T[j]+'</b></span>'}).join('')+'</div>'}
o.innerHTML=h+'</div><p>'+c.t+'</p>';b.appendChild(o);
var fr=o.querySelector('.fr'),ks=[].slice.call(o.querySelectorAll('.ks span')),t0=0,raf=0,last=-1,gone=0;
var put=function(f){if(f===last)return;last=f;fr.style.backgroundPosition=(f%8)/7*100+'% '+(f>>3)/(Math.ceil(c.n/8)-1)*100+'%';o.classList.toggle('lit',f>=c.lit);o.classList.toggle('ah',me==='doze'&&f>20&&f<30)};
var ord=mix([0,1,2,3,4]);
function tick(now){if(!t0)t0=now;var t=(now-t0)/1000,f=Math.max(0,(t-(c.w||0))*15|0);put(f<c.n?f:c.l+(f-c.l)%(c.n-c.l));
 ks.forEach(function(e,j){var u=t-.1-ord[j]*.27;if(u<0)return;e.classList.add('go');if(u>.5)e.classList.add('in');e.firstChild.style.backgroundPosition=(u<.5?0:1+(u*5|0)%2)*50+'% '+e.dataset.k*25+'%'});
 raf=requestAnimationFrame(tick)}
var need=ks.length?[c.s,'kids']:[c.s],left=need.length;
need.forEach(function(n){var p=new Image();p.onload=function(){if(--left||gone)return;fr.style.backgroundImage='url("'+url(c.s)+'")';ks.forEach(function(e){e.firstChild.style.background='url("'+url('kids')+'") 50% '+e.dataset.k*25+'%/300% 500%'});o.classList.add('on');if(calm)put(me==='doze'?28:c.n-1);else raf=requestAnimationFrame(tick)};p.src=url(n)});
/* 다음에 나올 장면은 수첩이 열린 뒤 한가할 때 미리 받아 둬요 */
function warm(){if(navigator.connection&&navigator.connection.saveData)return;var x=Q[0];(x==='roll'?['book','kids']:[x]).forEach(function(n){new Image().src=url(n)})}
var see=new MutationObserver(function(){if(b.dataset.v==='gate'&&d.getElementById('wait')&&!d.getElementById('wr'))return;bye()});
function bye(){if(gone)return;gone=1;see.disconnect();o.classList.add('bye');setTimeout(function(){cancelAnimationFrame(raf);o.remove()},calm?0:480);setTimeout(warm,3000)}
see.observe(b,{attributes:true,attributeFilter:['data-v']});see.observe(d.getElementById('box'),{childList:true});
})()
