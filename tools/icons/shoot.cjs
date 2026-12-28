const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path');
const [,,keys,px,zoom='1',out='out']=process.argv;
(async()=>{const s=http.createServer((q,r)=>{const f=path.join('/tmp/ic',q.url.split('?')[0]);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':f.endsWith('.html')?'text/html':'text/javascript'});r.end(fs.readFileSync(f))}).listen(8123);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage();p.on('console',m=>m.type()=='error'&&console.log(m.text()));p.on('pageerror',e=>console.log(e.message));
await p.goto('http://localhost:8123/i.html');await p.waitForFunction('window.ready',{timeout:20000});p.setDefaultTimeout(300000);
for(const k of keys){const d=await p.evaluate(([k,a,z])=>shot(k,a,z),[k,+px,+zoom]);fs.mkdirSync(out,{recursive:true});fs.writeFileSync(`${out}/${k}.png`,Buffer.from(d.split(',')[1],'base64'));console.log(k)}
await b.close();s.close()})();
