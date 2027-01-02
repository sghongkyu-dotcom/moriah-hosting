/* 표지 장식 '골드 클립'(sets[1])과 '참 장식'(sets[2])의 쇠붙이. 자리는 표지 왼쪽 위가 (0,0)이고 아래로 갈수록 y 가 커요.
   금과 보석은 빛이 비치는 방향(왼쪽 위)을 정해 두고 셈으로 칠해서, 작은 고리에도 밝은 줄과 어두운 줄이 생겨요 */
{   // 이름이 다른 파일과 겹치지 않게 이 안에서만 써요
const lustre=(m,code)=>{m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>','vec3 N=normalize(normal),R=reflect(vec3(0.,0.,-1.),N);float H=R.y*.74-R.x*.7;float lit=clamp(dot(outgoingLight,vec3(.4))*2.2,0.,1.);\n'+code+'\n#include <opaque_fragment>')};m.customProgramCacheKey=()=>code;return m}
const gilt=lustre(material(0xe8af5a,.6,.35),`
 vec3 au=mix(vec3(.13,.048,.008),vec3(.74,.40,.075),smoothstep(-.95,.2,H));
 au*=1.-.5*exp(-pow((H-.2)/.13,2.));
 au+=vec3(1.,.80,.40)*smoothstep(.42,.66,H)*(1.-.55*smoothstep(.86,.99,H))*.85;
 au+=vec3(.55,.27,.06)*(1.-smoothstep(.03,.2,abs(H+.72)))*.5;
 outgoingLight=au*(.5+.5*lit)+outgoingLight*.12;`)
const pearl=lustre(material(0xfff4e4,.05,.3),`
 float rim=1.-N.z;
 vec3 pe=mix(vec3(.80,.69,.57),vec3(.42,.28,.22),smoothstep(.15,.95,rim-N.y*.35+N.x*.2));
 pe+=vec3(.10,.03,.08)*exp(-pow((rim-.35)/.16,2.))+vec3(0.,.05,.06)*exp(-pow((rim-.62)/.14,2.));
 pe+=vec3(.6)*smoothstep(.9,.985,dot(N,normalize(vec3(-.36,.5,.8))));
 outgoingLight=pe*(.62+.38*lit);`)
/* 둥글게 깎은 보석: 가장자리는 깊고, 빛이 들어온 반대쪽(오른쪽 아래)이 안에서 환해요. 색은 가죽 색을 따라가요 (scene.js 의 dye) */
const cabochon=lustre(stone.clone(),`
 float rim=1.-N.z,far=clamp(dot(N.xy,normalize(vec2(.55,-.8))),0.,1.);
 vec3 base=diffuse*1.15;
 vec3 je=base*mix(.62,.1,smoothstep(.05,.85,rim));
 je+=(base*3.6+vec3(.14,.04,.01))*pow(far,1.6)*smoothstep(.08,.42,rim)*(1.-smoothstep(.6,.95,rim));
 vec2 w=(N.xy-vec2(-.33,.42));w=mat2(.86,.5,-.5,.86)*w;
 float pane=(1.-smoothstep(.13,.17,abs(w.x)))*(1.-smoothstep(.085,.12,abs(w.y)))*smoothstep(.008,.02,abs(w.x-.01));
 je+=vec3(1.,.95,.9)*pane*.82;
 je+=vec3(1.)*(1.-smoothstep(.02,.05,length(N.xy-vec2(.36,-.52))))*.35;
 outgoingLight=je*(.7+.3*lit);`)
cabochon.color=stone.color

/* 촘촘한 점을 따라가는 매끈한 철사. 끝은 둥글게 막아요 */
function smoothWire(p,P,r,mat){const c=new T.CatmullRomCurve3(P.map(([x,y,z])=>new T.Vector3(x,-y,z)),false,'centripetal');for(const q of [P[0],P[P.length-1]])ball(p,...q,r,mat);return add(p,new T.TubeGeometry(c,P.length*3,r,14,false),mat)}

/* ---------- 골드 클립 ----------
   종이를 끼운 진짜 클립처럼 굽은 머리만 사진 위로 나오고, 한쪽 다리는 사진 뒤로 들어가고, 앞쪽 다리는 사진을 누르며 돌아와요.
   (x,y,z,w,h,a) 는 집을 사진의 자리 (scene.js 의 card 와 같아요), at: 사진 가운데에서 옆으로 얼마나 */
function paperClip(x,y,z,h,a,at,k){
 const g=group(sets[1],x,y,z);g.rotation.z=a;const c=group(g,at,-h/2,0);c.scale.setScalar(k);const up=1/k,F=1.2*up+4.4,B=-6*up,P=[],R=22,r=17,top=-9,low=60
 for(let q=74;q>top;q-=8)P.push([-R,q,B])
 for(let i=0;i<=20;i++){const t=pi*i/20;P.push([-R*Math.cos(t),top-R*Math.sin(t),blend(B,F,soft(i/20))])}
 for(let q=top+8;q<low;q+=8)P.push([R,q,F])
 for(let i=0;i<=20;i++){const t=pi*i/20;P.push([R-r+r*Math.cos(t),low+r*Math.sin(t),F])}
 for(let q=low-7;q>22;q-=7)P.push([R-2*r,q,F])
 smoothWire(c,P,4.3,gilt)
 /* 앞다리 끝의 진주와 받침, 머리를 감은 가는 금줄 */
 const e=P[P.length-1];ball(c,e[0],e[1]-7,F+3,8.4,pearl);const cup=ring(c,e[0],e[1]-.5,F+1,5.2,1.7,gilt);cup.rotation.x=pi/2
 for(let i=0;i<5;i++){const w=ring(c,R,top+4+i*3.1,F,5,1.35,gilt);w.rotation.x=pi/2-.12}
 /* 뒤로 들어간 다리 때문에 살짝 도드라진 자국 */
 for(const [dx,o,col] of [[-R-3.4,.5,'#fff'],[-R+3.6,.22,'#2a1508']]){const t=surface(16,128),f=t.createLinearGradient(0,0,16,0);f.addColorStop(0,col+(col.length<5?'0':'00'));f.addColorStop(.5,col);f.addColorStop(1,col+(col.length<5?'0':'00'));t.fillStyle=f;t.fillRect(0,0,16,128);t.globalCompositeOperation='destination-in';const v=t.createLinearGradient(0,0,0,128);v.addColorStop(0,'#000');v.addColorStop(.75,'#000');v.addColorStop(1,'#0000');t.fillStyle=v;t.fillRect(0,0,16,128)
  const m=add(g,new T.PlaneGeometry(6*k,72*k),new T.MeshBasicMaterial({map:tex(t),transparent:true,opacity:o,depthWrite:false}),at+dx*k,-h/2+36*k,1.3);m.castShadow=m.receiveShadow=false}
}
paperClip(242,224,22,287,.14,-66,1.06)
paperClip(360,337,27,175,-.16,34,.66)

/* ---------- 참 장식 ----------
   표지 위쪽을 넘어 뒤로 이어지는 목걸이. 고리는 앞을 보는 것과 옆을 보는 것이 번갈아 맞물리고, 가운데에 보석 펜던트가 걸려요 */
const CX=394,CW=74,CT=-7,CB=158,necklace=new T.CatmullRomCurve3((()=>{const P=[[CX-CW,CT+3,-6],[CX-CW,CT,6]],n=16,K=1.55;for(let i=0;i<=n;i++){const u=i/n*2-1;P.push([CX+u*CW*(.985),CB-(CB-CT-9)*(Math.cosh(K*u)-1)/(Math.cosh(K)-1),16.5])}P.push([CX+CW,CT,6],[CX+CW,CT+3,-6]);return P.map(([x,y,z])=>new T.Vector3(x,-y,z))})(),false,'centripetal')
{const len=necklace.getLength(),n=Math.round(len/7.1),n2=n+(n%2?0:1),geo=new T.TorusGeometry(4.1,1.28,9,22),m=new T.InstancedMesh(geo,gilt,n2),o=new T.Object3D(),X=new T.Vector3(1,0,0)
 for(let i=0;i<n2;i++){const u=i/(n2-1),p=necklace.getPointAt(u),d=necklace.getTangentAt(u);o.position.copy(p);o.quaternion.setFromUnitVectors(X,d);o.rotateX(i%2?1.22:.2);o.scale.set(1.42,.92,1);o.updateMatrix();m.setMatrixAt(i,o.matrix)}
 m.castShadow=m.receiveShadow=true;m.frustumCulled=false;sets[2].add(m)}
/* 금판을 도톰하게 오려 낸 작은 참 */
function plaque(p,draw,d,b=1.6){const s=new T.Shape();draw(s);return add(p,new T.ExtrudeGeometry(s,{depth:d,bevelThickness:b*1.15,bevelSize:b,bevelSegments:7,curveSegments:20}),gilt,0,0,-d/2)}
function hangCharm(u,make){const p=necklace.getPointAt(u),g=group(sets[2],p.x,-p.y,17);ring(g,0,5,1,4.6,1.15,gilt).rotation.y=.5;const b=group(g,0,9.5,1);make(b);return g}
hangCharm(.285,g=>{const a=1.5,t=8,w=8.5,h=26;plaque(g,s=>{s.moveTo(-a,-1);s.lineTo(a,-1);s.lineTo(a,-t);s.lineTo(w,-t);s.lineTo(w,-t-2*a);s.lineTo(a,-t-2*a);s.lineTo(a,-h);s.lineTo(-a,-h);s.lineTo(-a,-t-2*a);s.lineTo(-w,-t-2*a);s.lineTo(-w,-t);s.lineTo(-a,-t);s.closePath()},.8,1.9);for(const [x,y] of [[0,1],[0,h],[-w,t+a],[w,t+a]])ball(g,x,y,1,3.1,gilt);ball(g,0,t+a,3.4,3.3,cabochon);ring(g,0,t+a,3,3.7,.9,gilt)}).rotation.z=.05
hangCharm(.715,g=>{plaque(g,s=>{s.moveTo(0,-8.5);s.bezierCurveTo(-2,-4,-7.5,-4.5,-7.2,-9.5);s.bezierCurveTo(-6.8,-13,-3,-15.5,0,-19);s.bezierCurveTo(3,-15.5,6.8,-13,7.2,-9.5);s.bezierCurveTo(7.5,-4.5,2,-4,0,-8.5)},.6,5.2)}).rotation.z=-.05
/* 펜던트: 걸쇠, 꽃잎 테, 알갱이 테, 보석, 아래로 늘어진 진주 */
{const g=group(sets[2],CX,CB+62,15),rx=27,ry=33,E=(n,f)=>{for(let i=0;i<n;i++){const t=2*pi*i/n;f(Math.sin(t),-Math.cos(t),t)}}
 ring(g,0,-61,2,6,1.7,gilt).rotation.y=.95
 const bail=add(g,new T.SphereGeometry(1,20,14),gilt,0,-50,3);bail.scale.set(6.5,8.5,4.5);ball(g,0,-50,7,2.3,pearl)
 const plate=add(g,new T.SphereGeometry(1,48,20),gilt,0,0,-1);plate.scale.set(rx+13,ry+13,4.5)
 E(16,(x,y,t)=>{const p=add(g,new T.SphereGeometry(1,18,12),gilt,x*(rx+13),y*(ry+13),0);p.scale.set(6.9,7.6,4.2);p.rotation.z=-t;ball(g,x*(rx+14.5),y*(ry+14.5),3.6,2.1,gilt)})
 const rim=(k,z,r)=>{const P=[];for(let i=0;i<72;i++){const t=2*pi*i/72;P.push(new T.Vector3(Math.sin(t)*(rx+k),Math.cos(t)*(ry+k),z))}return add(g,new T.TubeGeometry(new T.CatmullRomCurve3(P,true),144,r,10,true),gilt)}
 rim(1.2,5.4,2.5);rim(9.6,3.4,1.5)
 const beads=new T.InstancedMesh(new T.SphereGeometry(2.25,12,9),gilt,44),o=new T.Object3D();E(44,(x,y,t)=>{o.position.set(x*(rx+5.6),-y*(ry+5.6),4.6);o.updateMatrix();beads.setMatrixAt(Math.round(t/2/pi*44),o.matrix)});beads.castShadow=beads.receiveShadow=true;beads.frustumCulled=false;g.add(beads)
 const gem=add(g,new T.SphereGeometry(1,56,40),cabochon,0,0,3.4);gem.scale.set(rx,ry,25)
 /* 보석을 잡은 발 넷 */
 for(const [x,y] of [[-.72,-.72],[.72,-.72],[-.72,.72],[.72,.72]]){const c=add(g,new T.SphereGeometry(1,14,10),gilt,x*rx*.98,y*ry*.98,9.5);c.scale.set(2.7,4.4,2.6);c.rotation.z=-Math.atan2(x,-y)}
 ring(g,0,ry+22,2,3.7,1.1,gilt).rotation.y=.6;const cap=add(g,new T.SphereGeometry(1,16,10),gilt,0,ry+28,3);cap.scale.set(4.6,3.4,4);const drop=ball(g,0,ry+37.5,3,8.2,pearl);drop.scale.y=1.14}
}
