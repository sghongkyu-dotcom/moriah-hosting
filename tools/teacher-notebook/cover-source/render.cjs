/* 표지 사진 굽기: node render.cjs [design id ...]  (Playwright 와 Pillow 가 필요해요) */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const PUB = path.join(__dirname, '../../../public'), TY = { js: 'text/javascript', html: 'text/html', webp: 'image/webp' };
const sv = http.createServer((q, r) => { const u = q.url.split('?')[0], f = u === '/studio.html' ? path.join(__dirname, u) : path.join(PUB, u); fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TY[f.split('.').pop()] || 'application/octet-stream' }); r.end(b); }); }).listen(0, async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 720, height: 940 } });
  p.on('pageerror', e => console.log(e.message)); p.on('console', m => m.type() === 'error' && console.log(m.text()));
  await p.goto(`http://localhost:${sv.address().port}/studio.html`); await p.waitForFunction('window.ready', null, { timeout: 40000 });
  const want = process.argv.slice(2);
  for (let i = 0; i < await p.evaluate('N'); i++) {
    const id = await p.evaluate(async i => (await import('/notebook/design.js')).DESIGNS[i].id, i); if (want.length && !want.includes(id)) continue;
    await p.evaluate(i => render(i), i); const t = `/tmp/nb-${id}.png`, d = await p.evaluate(() => document.querySelector('canvas').toDataURL()); fs.writeFileSync(t, Buffer.from(d.split(',')[1], 'base64'));
    execFileSync('python3', ['-c', `from PIL import Image,ImageFilter,ImageChops
a=Image.open('${t}').convert('RGBA');o=Image.new('RGBA',a.size)
for dx,dy,b,k in((10,16,16,.30),(3,5,4,.28)):
    m=ImageChops.offset(a.getchannel('A'),dx,dy).filter(ImageFilter.GaussianBlur(b)).point(lambda v:int(v*k));l=Image.new('RGBA',a.size,(38,28,20,0));l.putalpha(m);o.alpha_composite(l)
o.alpha_composite(a);o.save('${t}');o.resize((360,470),Image.LANCZOS).save('${PUB}/notebook/img/nb-${id}.webp',quality=86,method=6)`]);
  }
  await b.close(); sv.close();
});
