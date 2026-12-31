/* 종이가 휘며 넘어가는 움직임. 원본: Moria-Diary-V2 */
let motion
const paperCache=new Map()
function uri(src){return fetch(src).then(r=>r.blob()).then(blob=>new Promise(resolve=>{let rd=new FileReader();rd.onload=()=>resolve(rd.result);rd.readAsDataURL(blob)}))}
/* 넘어가는 종이는 그림으로 구워서 움직여요. 그 그림 안에서는 바깥 파일을 읽을 수 없어서 글꼴과 그림을 글자로 바꿔 넣어요 */
const packed=new Map(),pack=src=>{if(src.startsWith('data:'))return Promise.resolve(src);if(!packed.has(src))packed.set(src,uri(src).catch(()=>''));return packed.get(src)}
let cssJob
/* 휴대폰은 스크롤 막대가 자리를 차지하지 않아요. 구운 그림에는 막대가 생겨 글이 밀리니 없애요 */
const thinBar=(()=>{const e=document.createElement('div');e.style.cssText='position:absolute;width:50px;height:50px;overflow-y:scroll;scrollbar-width:thin;visibility:hidden';document.body.append(e);const w=e.offsetWidth-e.clientWidth;e.remove();return w})()
function inlineCSS(){
 const wide=mobile+'|'+PH+'|'+matchMedia('(max-width:700px)').matches
 if(cssJob?.wide===wide)return cssJob.job
 const find=n=>[...document.styleSheets].find(s=>s.href?.includes(n)),sheet=find('paper.css'),flat=L=>[...L].map(r=>r instanceof CSSMediaRule?matchMedia(r.conditionText).matches?flat(r.cssRules):'':r.cssText).join('\n')
 /* desk.css 에도 쪽 안의 모양(구성원 사진, 단추 줄)이 있어요. 화면의 다른 부분(#)과 그림을 쓰는 것은 빼고 함께 넣어요 */
 const own=L=>[...L].map(r=>r instanceof CSSMediaRule?matchMedia(r.conditionText).matches?own(r.cssRules):'':r.selectorText&&!/#|header|footer/.test(r.selectorText)&&!/url\(/.test(r.cssText)?r.cssText:'').join('\n')
 const css=flat(sheet.cssRules)+own(find('desk.css').cssRules),urls=[...new Set([...css.matchAll(/url\("?([^")]+)"?\)/g)].map(m=>m[1]))].filter(u=>!u.startsWith('data:'))
 const job=Promise.all(urls.map(u=>pack(new URL(u,sheet.href).href).then(d=>[u,d]))).then(L=>L.reduce((c,[u,d])=>c.replaceAll('url("'+u+'")','url('+d+')').replaceAll('url('+u+')','url('+d+')'),css)+' body{height:auto;--ph:'+PH+'px;--k:'+PH/654+';--paper:'+document.body.style.getPropertyValue('--paper')+'} .page{isolation:isolate} *{animation:none!important;transition:none!important}'+(thinBar?'':' *{scrollbar-width:none!important}'))
 cssJob={wide,job};return job
}
/* 길게 내려 둔 목록은 내려 둔 자리 그대로 넘어가요 */
function keepScroll(from,to){const a=from.querySelectorAll('.entries'),b=to.querySelectorAll('.entries');a.forEach((e,i)=>{if(e.scrollTop&&b[i]?.firstElementChild)b[i].firstElementChild.style.marginTop=-e.scrollTop+(parseFloat(getComputedStyle(e.firstElementChild).marginTop)||0)+'px'})}
const SAFARI=/^((?!chrome|android).)*safari/i.test(navigator.userAgent)
function sheetImage(el){
 let copy=el.cloneNode(true)
 copy.querySelectorAll('select').forEach((e,i)=>{for(let o of e.options)o.toggleAttribute('selected',o.index===el.querySelectorAll('select')[i].selectedIndex)})
 copy.querySelectorAll('textarea').forEach((e,i)=>e.textContent=el.querySelectorAll('textarea')[i].value)
 keepScroll(el,copy)
 const key=copy.outerHTML
 if(paperCache.has(key))return paperCache.get(key)
 let job=(async()=>{
 const css=await inlineCSS()
 await Promise.all(Array.from(copy.querySelectorAll('img')).map(async img=>{const d=await pack(img.src);if(d)img.src=d;else img.removeAttribute('src')}))
 let x=new XMLSerializer().serializeToString(copy)
 let src='<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="'+PH*2+'" viewBox="0 0 500 '+PH+'"><foreignObject width="500" height="'+PH+'"><body xmlns="http://www.w3.org/1999/xhtml" class="'+document.body.className+'" style="margin:0"><style>'+css.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</style>'+x+'</body></foreignObject></svg>'
 let im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(src);await im.decode()
 /* 그림 속 글꼴은 조금 늦게 읽혀요. 바로 그리면 손글씨가 빠지니, 모습이 더 바뀌지 않을 때까지 기다렸다가 써요 */
 const g=surface(1000,PH*2),eye=surface(100,160),look=()=>{g.clearRect(0,0,1000,PH*2);g.drawImage(im,0,0);eye.clearRect(0,0,100,160);eye.drawImage(g.canvas,0,0,100,160);return eye.getImageData(0,0,100,160).data.join()}
 let was=look();for(let n=0,same=0;n<9&&same<2;n++){await new Promise(r=>setTimeout(r,SAFARI?60:35));const now=look();same=now===was?same+1:0;was=now}
 return g
 })().catch(e=>{console.warn('sheet',e);return null})
 paperCache.set(key,job)
 if(paperCache.size>8)paperCache.delete(paperCache.keys().next().value)
 return job
}
function warmSheets(){if(!closedNow()&&!busy){for(let el of pages.children)sheetImage(el)}}
function start(n,r){
 if(closedNow()||busy||n< -1||n>3)return
 busy=true
 let dir=n*2+r>idx*2+side?1:-1,f=mobile?side:dir>0?1:0,b=mobile?r:1-f,target=document.createElement('div')
 target.innerHTML=markup(n)
 let face=pages.children[f],pending=[sheetImage(face),sheetImage(target.children[b])]
 const geo=new T.PlaneGeometry(500,PH,96,28)
 
 const layer=renderer.domElement,underlay=document.createElement('canvas')
 underlay.width=layer.width;underlay.height=layer.height
 underlay.style.cssText='position:absolute;pointer-events:none;left:-150px;top:-150px;width:1450px;height:'+WH+'px;z-index:1'
 underlay.getContext('2d').drawImage(layer,0,0)
 const curlScene=new T.Scene(),group3=group(curlScene),maps=[]
 function drawCurl(){
   if(!group3.visible)return
   renderer.render(curlScene,cam)
 }
 group3.visible=false
 for(let i=0;i<2;i++){
 let mat=new T.MeshBasicMaterial({side:i?T.BackSide:T.FrontSide,transparent:true,alphaTest:.15,toneMapped:false})
 mat.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 sheetN;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsheetN = normal;')
   shader.fragmentShader='varying vec3 sheetN;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 n=normalize(sheetN);
      float roll=1.0-abs(n.z);
      float light=1.0-.42*roll+.045*sin(roll*6.283)-.13*smoothstep(.72,1.,roll);
      outgoingLight*=vec3(light);
      #include <opaque_fragment>
   `)
 }
 let a=add(group3,geo,mat,0,0,35);a.frustumCulled=false;a.receiveShadow=false
 pending[i].then(g=>{
 if(motion?.group3!==group3)return;if(!g){motion.failed=true;return}
 let map=tex(g);map.anisotropy=1;map.generateMipmaps=false;map.minFilter=T.LinearFilter;map.magFilter=T.LinearFilter;if(i){map.repeat.x=-1;map.offset.x=1}
 maps.push(map);mat.map=map;mat.needsUpdate=true
 if(maps.length===2){
   book.insertBefore(underlay,layer);face.replaceWith(under)
   layer.style.zIndex=8;group3.visible=true;bend(motion.t||0)
 }})
 }
 
 const root={remove(){underlay.remove();layer.style.filter="";group3.removeFromParent();geo.dispose();group3.children.forEach(a=>a.material.dispose());maps.forEach(t=>t.dispose());renderer.domElement.style.zIndex=1}}
 motion={dir,n,r,root,group3,geo,drawCurl,lean:drag?.lean??.65}
 const under=target.children[mobile?r:f].cloneNode(true)
 if(mobile)under.className='page '+(side?'right ':'')+(n===-1?'album':'')
 bend(0)
}
function bend(t){
 motion.t=t;const {dir,geo,lean}=motion,positions=geo.attributes.position
 const pivot=mobile?(dir<0?500:0)+side*500:500,lift=Math.sin(pi*t)
 for(let row=0;row<=28;row++){
 let v=row/28,x=0,z=0
 for(let col=0;col<=96;col++){
 if(col){
 const u=(col-.5)/96
 let angle=pi*soft(clamp(t*1.7-.7*(1-u)+lean*(v-.5)*.19*lift))
 x+=500/96*Math.cos(angle);z+=500/96*Math.sin(angle)
 }
 let ix=row*97+(dir>0?col:96-col)
 positions.setXYZ(ix,pivot+dir*x-z*.115,-PH*v+z*(.15-v*.23),z)
 }}
 positions.needsUpdate=true;geo.computeVertexNormals()
 {
  const power=Math.pow(lift,.65)
  if(motion.group3.visible)renderer.domElement.style.filter='drop-shadow('+(dir*10*power)+'px '+(5*power)+'px '+(14*power)+'px rgba(55,31,12,'+(.40*power)+')) drop-shadow('+(dir*2*power)+'px 1px '+(4*power)+'px rgba(43,23,8,'+(.16*power)+'))'
 }
 motion.drawCurl()
 
}

onresize=()=>{if(!busy){if(mobile!=(innerWidth/innerHeight<1.02))paint();else layout()}}
receive();paint()
