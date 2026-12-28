from PIL import Image, ImageDraw
D='/home/user/moriah-hosting/public/icons/'
o=lambda z,k:Image.open(f'{z}/{k}.png').convert('RGB')
def rnd(m,k=.225):
  a=Image.new('L',m.size,0);ImageDraw.Draw(a).rounded_rectangle((0,0,m.width-1,m.height-1),int(m.width*k),fill=255);m=m.convert('RGBA');m.putalpha(a);return m
S=Image.new('RGB',(1500,1090),'#f4f4f6')
for row,(k,sm,n) in enumerate([('h','f','night'),('i','g','day')]):
  z=rnd(o('z100',k)); r=rnd(o('z122',{'h':'b','i':'e'}[k])); q=rnd(o('zs',sm)); sv=lambda m,s,x:m.resize((s,s),1).save(f'{D}moriah-{n}-{x}.png',optimize=True)
  sv(z,192,192); sv(r,96,96); sv(q,32,32); sv(q,48,48)
  if n=='night':
    for s in (256,512): sv(z,s,s)
    sv(o('z100',k),180,180)
    for s in (192,512): sv(o('z77',k),s,f'maskable-{s}')
    im=[q.resize((s,s),1) for s in (16,32,48)]; im[2].save(f'{D}moriah-night-favicon.ico',sizes=[(16,16),(32,32),(48,48)],append_images=im[:2])
  y=20+row*535; t=z.resize((512,512),1); S.paste(t,(20,y),t); x=560
  for s in (96,48,32,16):
    m=(r if s>48 else q).resize((s,s),1); S.paste(m,(x,y),m); u=m.resize((192,192),0); S.paste(u,(x,y+120),u); x+=205
S.save('chk.png')

P='/mnt/project-files/icon-v2/'
s=Image.new('RGB',(1140,800),'#f4f4f6')
for i,k in enumerate('ih'):
  m=o('z100',k).resize((1024,1024),1); m.save(P+('MORIAH-낮.png' if k=='i' else 'MORIAH-밤.png'))
  for z,x,y in ((500,40,40),(132,40,590),(64,210,624)):
    t=rnd(m).resize((z,z),1); s.paste(t,(x+i*560,y),t)
s.save(P+'MORIAH-글자-낮과-밤.png')
m=o('z77','h').resize((512,512),1);a=Image.new('L',(512,512),0);ImageDraw.Draw(a).ellipse((0,0,511,511),fill=255);c=Image.new('RGB',(1660,800),'#fff');c.paste(s,(0,0));c.paste(m,(1145,40),a);c.save('/tmp/ic/chk.png')
