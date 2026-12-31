/* 다이어리 효과음. 녹음 파일 없이 이 파일의 셈으로 소리를 빚어요 (다른 앱이나 영상의 소리는 쓰지 않아요).
   sfx(이름, {v 크기, at 몇 초 뒤, rate 빠르기}). 켜고 끈 것은 이 기기에 기억해요 (tn-diary-sfx).
   레코드 노래(../music.js)와는 따로라서, 소리가 겹쳐도 노래가 끊기지 않아요. */
const SFX=(()=>{
 const TAU=Math.PI*2
 /* n초짜리 빈 소리, 잡음, 울림(낮고 높은 소리를 거르는 두 가지 거르개) */
 const mk=(sr,n)=>new Float32Array(Math.ceil(sr*n))
 const noise=R=>()=>R()*2-1
 /* 한가운데 소리만 남기는 거르개. f: 높이(함수도 됨), q: 좁은 정도 */
 function band(sr,q){let a=0,b=0;return (x,f)=>{const g=2*Math.sin(Math.PI*Math.min(f,sr/6.5)/sr);a+=g*b;const h=x-a-b/q;b+=g*h;return b/Math.sqrt(q)}}
 function low(sr,f){let a=0;const k=1-Math.exp(-TAU*f/sr);return x=>a+=k*(x-a)}
 const bump=(t,c,w)=>Math.exp(-(((t-c)/w)**2)),ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
 /* 두드린 소리: [높이, 크기, 잦아드는 초] 를 겹쳐요 */
 function hit(o,sr,at,L,v=1,bend=0){for(const [f,g,d] of L){const s=Math.floor(at*sr),n=Math.min(o.length-s,Math.ceil(d*7*sr));let p=0;for(let i=0;i<n;i++){const t=i/sr;p+=TAU*f*(1+bend*Math.exp(-t*60))/sr;o[s+i]+=v*g*Math.sin(p)*Math.exp(-t/d)*Math.min(1,i/(sr*.0006))}}}
 /* 짧고 거친 알갱이 하나 (종이의 바스락, 지퍼 이) */
 function grain(o,sr,R,at,f,len,v,q=3){const s=Math.floor(at*sr),n=Math.min(o.length-s,Math.ceil(len*sr*4)),B=band(sr,q);for(let i=0;i<n;i++)o[s+i]+=B((R()*2-1)*Math.exp(-i/sr/len),f)*v}
 /* 종이가 스치는 소리. env(t): 세기, tone(t): 높이 */
 function rustle(o,sr,R,env,tone,crisp=1){const A=band(sr,.9),B=band(sr,1.6),N=noise(R),D=low(sr,5200),D2=low(sr,6800);let flut=0,ft=0
  for(let i=0;i<o.length;i++){const t=i/sr,e=env(t);if(i%64===0)ft=.55+.45*R();flut+=(ft-flut)*.004;const x=N()*e*flut;o[i]+=D2(D(A(x,tone(t))*.62+B(x,tone(t)*2.3)*.34))}
  const n=Math.floor(o.length/sr*230*crisp);for(let k=0;k<n;k++){const t=R()*o.length/sr,e=env(t);if(R()<e)grain(o,sr,R,t,2200+R()*4600,.0011+R()*.0022,e*(.1+R()*.42),2)}}
 const thud=(o,sr,R,at,f,v,len=.05)=>{const s=Math.floor(at*sr),L=low(sr,f*4),n=Math.min(o.length-s,Math.ceil(len*8*sr));for(let i=0;i<n;i++){const t=i/sr;o[s+i]+=v*(Math.sin(TAU*f*t*(1+.5*Math.exp(-t*50)))*.75+L(R()*2-1)*1.1)*Math.exp(-t/len)*Math.min(1,i/(sr*.0012))}}
 const METAL=(f,d=.13)=>[[f,1,d],[f*1.507,.55,d*.72],[f*2.02,.4,d*.6],[f*2.74,.28,d*.42],[f*3.41,.16,d*.3]]
 const recipe={
  /* 종이 한 장: 들려서 휘었다가(점점 밝게) 반대쪽에 사락 내려앉아요 */
  page:(sr,R)=>{const o=mk(sr,.78),c=.2+R()*.05;rustle(o,sr,R,t=>.5*bump(t,c,.12)+.85*bump(t,c+.21,.1)+.1*bump(t,.6,.09),t=>1300+2300*ease(t/.45)-900*ease((t-.45)/.2));thud(o,sr,R,.53+R()*.02,150,.16,.028);return o},
  /* 손으로 잡아 드는 순간, 놓아서 도로 눕는 순간 */
  lift:(sr,R)=>{const o=mk(sr,.24);rustle(o,sr,R,t=>.4*bump(t,.075,.045),t=>1700+3000*t);return o},
  lay:(sr,R)=>{const o=mk(sr,.34);rustle(o,sr,R,t=>.45*bump(t,.1,.06),t=>2700-3400*t);thud(o,sr,R,.17,140,.13,.026);return o},
  /* 가죽 표지: 끈이 풀리고, 표지가 삐걱 넘어가고, 무겁게 덮여요 */
  untie:(sr,R)=>{const o=mk(sr,.36);rustle(o,sr,R,t=>.32*bump(t,.13,.07),t=>900+1500*t,.25);hit(o,sr,.018,[[310,.24,.03],[640,.12,.02]],1,.4);return o},
  tie:(sr,R)=>{const o=mk(sr,.42);rustle(o,sr,R,t=>.26*bump(t,.1,.06),t=>1500-1500*t,.2);thud(o,sr,R,.2,190,.34,.03);hit(o,sr,.2,[[420,.15,.03],[905,.07,.016]],1,.5);return o},
  cover:(sr,R)=>{const o=mk(sr,.95),B=band(sr,9),N=noise(R);let p=0;for(let i=0;i<o.length;i++){const t=i/sr,e=bump(t,.24,.14);p+=(38+44*t+7*Math.sin(t*37))/sr;const c=(p%1<.11?1:0)*N();o[i]+=B(c*e*.8,430+260*t)*.5}rustle(o,sr,R,t=>.3*bump(t,.42,.17),t=>620+700*t,.1);thud(o,sr,R,.66,104,.5,.05);return o},
  shut:(sr,R)=>{const o=mk(sr,.55);rustle(o,sr,R,t=>.42*bump(t,.09,.06),t=>700+900*t,.3);thud(o,sr,R,.15,86,.95,.07);thud(o,sr,R,.162,230,.34,.024);return o},
  /* 키링: 쇠고리가 찰랑, 장식이 톡 */
  jingle:(sr,R)=>{const o=mk(sr,.75);let t=.004;const n=4+Math.floor(R()*3);for(let k=0;k<n;k++){hit(o,sr,t,METAL(2750+R()*2500,.05+R()*.08),.17*(1-k/n*.72)*(.6+R()*.4));t+=.028+R()*.062}return o},
  toy:(sr,R)=>{const o=mk(sr,.3),f=560+R()*90;hit(o,sr,.002,[[f,.5,.028],[f*1.92,.22,.016],[f*3.1,.1,.009]],.8,.22);thud(o,sr,R,.002,200,.18,.014);return o},
  gem:(sr,R)=>{const o=mk(sr,.9),f=1980+R()*160;hit(o,sr,.002,[[f,.3,.2],[f*2.41,.16,.13],[f*3.9,.08,.07]],.8);hit(o,sr,.075,[[f*1.335,.16,.17],[f*3.2,.07,.08]],.8);return o},
  /* 가름끈: 비단 끈이 스르륵, 종이 위에 톡 */
  cord:(sr,R)=>{const o=mk(sr,.36);rustle(o,sr,R,t=>.4*bump(t,.13,.075),t=>2300+1500*Math.sin(t*9),.06);return o},
  tuck:(sr,R)=>{const o=mk(sr,.4);rustle(o,sr,R,t=>.4*bump(t,.09,.05),t=>2900-3000*t,.12);thud(o,sr,R,.17,180,.26,.022);return o},
  /* 지퍼: 이가 하나씩. zip 은 처음부터 끝까지, tooth 는 손으로 당길 때 한 칸 */
  tooth:(sr,R)=>{const o=mk(sr,.035);grain(o,sr,R,.001,3300+R()*900,.0016,1.5,5);grain(o,sr,R,.0035,5600+R()*900,.001,.7,4);hit(o,sr,.001,[[1250+R()*200,.1,.003]]);return o},
  /* 끄는 동안 이어지는 드르륵. 1초에 이 40개가 고르게 지나가서, 빠르기를 바꾸면 끄는 속도와 맞아요 */
  zipbed:(sr,R)=>{const o=mk(sr,1.05);for(let k=0;k<42;k++){const t=k/40+.002+R()*.0016;grain(o,sr,R,t,2700+R()*900,.0016,.8+R()*.4,5);grain(o,sr,R,t+.0028,5200+R()*900,.001,.5,4);thud(o,sr,R,t,420,.1,.004)}rustle(o,sr,R,()=>.1,()=>2400,0);return o},
  /* 손잡이가 끝에 닿는 소리 */
  zipend:(sr,R)=>{const o=mk(sr,.22);hit(o,sr,.002,METAL(1900,.03),.4);grain(o,sr,R,.002,2600,.003,1.2,3);thud(o,sr,R,.002,210,.4,.018);return o},
  zip:(sr,R)=>{const o=mk(sr,.56);let t=.012;while(t<.47){const u=t/.47,v=.35+.65*Math.sin(Math.PI*Math.min(1,u*1.1))**.7;grain(o,sr,R,t,2500+2300*u+R()*500,.0015,1.15*v,5);grain(o,sr,R,t+.002,5200+1500*u,.0009,.5*v,3);t+=.0135-.0068*Math.sin(Math.PI*u)+R()*.0012}hit(o,sr,.482,METAL(2300,.022),.26);thud(o,sr,R,.482,260,.2,.014);return o},
  /* 즉석 사진기: 찰칵, 위잉 하며 밀려 나오고, 문지르면 사각 */
  snap:(sr,R)=>{const o=mk(sr,.4);for(const [t,v] of [[.004,1],[.088,.72]]){grain(o,sr,R,t,2500,.0035,1.5*v,2);grain(o,sr,R,t+.006,4700,.002,.8*v,2);hit(o,sr,t,[[880,.3,.012],[1710,.18,.008],[3050,.12,.006]],v,.3);thud(o,sr,R,t,170,.3*v,.018)}return o},
  print:(sr,R)=>{const o=mk(sr,1.32),B=band(sr,2.2),C=band(sr,1.1),N=noise(R);let p=0,q=0;for(let i=0;i<o.length;i++){const t=i/sr,e=ease(t/.06)*(1-ease((t-1.12)/.1)),f=128*(.72+.28*ease(t/.16))*(1+.012*Math.sin(t*61));p+=f/sr;q+=f*6.02/sr;const s=(p%1*2-1)*.5+Math.sin(TAU*q)*.24*(.7+.3*Math.sin(t*83));o[i]+=(B(s,820)*.42+s*.05+C(N(),2600)*.085)*e*.7}
   hit(o,sr,1.15,[[520,.24,.02],[1330,.13,.01]],1,.3);thud(o,sr,R,1.15,150,.28,.02);return o},
  rub:(sr,R)=>{const o=mk(sr,.17);rustle(o,sr,R,t=>.32*bump(t,.07,.035),()=>2100+R()*300,.1);return o},
  /* 스티커: 떼고, 꾹 붙이기. 연필로 표시하기 */
  peel:(sr,R)=>{const o=mk(sr,.22);let t=.008;while(t<.16){grain(o,sr,R,t,2300+t*16000,.0014,.35+t*3,2.4);t+=.0042+R()*.006}rustle(o,sr,R,t=>.16*bump(t,.1,.06),t=>2500+9000*t,.2);return o},
  press:(sr,R)=>{const o=mk(sr,.2);thud(o,sr,R,.012,165,.55,.026);rustle(o,sr,R,t=>.26*bump(t,.02,.016),()=>2500,.2);return o},
  pencil:(sr,R)=>{const o=mk(sr,.3);rustle(o,sr,R,t=>.42*bump(t,.05,.026)+.6*bump(t,.155,.045),t=>3100+2600*t,.5);thud(o,sr,R,.012,330,.12,.008);return o}}
 const KINDS={page:4,lift:2,lay:2,jingle:4,toy:2,tooth:4,cord:3,rub:3,peel:2,press:2,pencil:3}
 /* 쓸 만한 크기로 맞춰요. 끝은 부드럽게 0으로 */
 const LEVEL={page:.6,lift:.3,lay:.42,untie:.4,tie:.5,cover:.55,shut:.8,jingle:.42,toy:.45,gem:.4,cord:.32,tuck:.42,tooth:.34,zipbed:.3,zipend:.42,zip:.5,snap:.7,print:.42,rub:.2,peel:.4,press:.5,pencil:.42}
 function make(name,kind,sr){let s=(name.length*7919+name.charCodeAt(0)*104729+kind*15485863)%2147483646+1;const R=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<5;i++)R()
  const o=recipe[name](sr,R);let top=0;for(const v of o)top=Math.max(top,Math.abs(v));const k=LEVEL[name]/(top||1),tail=Math.floor(sr*.012);for(let i=0;i<o.length;i++)o[i]*=k*Math.min(1,(o.length-1-i)/tail);return o}
 return {make,names:Object.keys(recipe),kinds:n=>KINDS[n]||1}
})()
if(typeof module==='object')module.exports=SFX

let sfxOn=true,ac=null,acOut=null,acRest=0,sfxLog=[]   // sfxLog: 무엇이 났는지 (시험에서 봐요)
try{sfxOn=localStorage.getItem('tn-diary-sfx')!=='0'}catch{}
const sfxBuf=new Map(),sfxTurn={}
/* 브라우저는 손이 닿은 다음에만 소리를 허락해요. 처음 누를 때 준비하고, 한동안 조용하면 쉬게 해요 */
function wakeSound(){
 if(!sfxOn)return false;const A=globalThis.AudioContext||globalThis.webkitAudioContext;if(!A)return false
 try{if(!ac){ac=new A({latencyHint:'interactive'});acOut=ac.createGain();acOut.gain.value=.75;acOut.connect(ac.destination)}
  if(ac.state!=='running')ac.resume().catch(()=>{})}catch{return false}
 clearTimeout(acRest);acRest=setTimeout(()=>{if(ac?.state==='running')ac.suspend().catch(()=>{})},15000);return true
}
function sfx(name,{v=1,at=0,rate=1}={}){
 if(!sfxOn||document.hidden)return null
 sfxLog.push(name);if(sfxLog.length>60)sfxLog.shift()
 if(!wakeSound())return null
 const n=SFX.kinds(name),k=sfxTurn[name]=((sfxTurn[name]??-1)+1)%n,id=name+k;let b=sfxBuf.get(id)
 if(!b){const d=SFX.make(name,k,ac.sampleRate);b=ac.createBuffer(1,d.length,ac.sampleRate);b.copyToChannel(d,0);sfxBuf.set(id,b)}
 const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.playbackRate.value=rate*(.97+Math.random()*.06);g.gain.value=v;s.connect(g);g.connect(acOut)
 const go=()=>s.start(ac.currentTime+at),t=performance.now()
 if(ac.state==='running')go();else ac.resume().then(()=>{if(performance.now()-t<250)go()}).catch(()=>{})   // 늦게 깨어나면 때를 놓친 소리는 내지 않아요
 return {stop(){try{g.gain.setTargetAtTime(0,ac.currentTime,.03);s.stop(ac.currentTime+.2)}catch{}}}
}
/* 이어지는 소리. set(크기, 빠르기) 로 바꿔 가며 내고 stop() 으로 끝내요 */
function sfxLoop(name){
 if(!sfxOn||document.hidden||!wakeSound())return null
 let b=sfxBuf.get(name+'~');if(!b){const d=SFX.make(name,0,ac.sampleRate);b=ac.createBuffer(1,d.length,ac.sampleRate);b.copyToChannel(d,0);sfxBuf.set(name+'~',b)}
 const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.loop=true;s.loopStart=0;s.loopEnd=1;g.gain.value=0;s.connect(g);g.connect(acOut);s.start()
 return {set(v,rate){g.gain.setTargetAtTime(v,ac.currentTime,.025);s.playbackRate.setTargetAtTime(rate,ac.currentTime,.03)},stop(){try{g.gain.setTargetAtTime(0,ac.currentTime,.03);s.stop(ac.currentTime+.25)}catch{}}}
}
/* 진동. 안드로이드에서만 돼요 (아이폰 사파리는 웹 진동이 없어서 소리와 움직임만). 효과음을 끄면 함께 꺼져요 */
let buzzLog=0
function buzz(p){if(!sfxOn||!navigator.vibrate)return;buzzLog++;try{navigator.vibrate(p)}catch{}}
function setSfx(on){sfxOn=on;try{localStorage.setItem('tn-diary-sfx',on?'1':'0')}catch{};if(on)sfx('jingle');else{sfxLog=[];ac?.suspend().catch(()=>{})}}
if(typeof document==='object'){
 for(const k of ['pointerdown','pointerup','keydown'])addEventListener(k,()=>{if(sfxOn&&ac?.state!=='running')wakeSound()},true)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)ac?.suspend().catch(()=>{})})
}
