import glob,json
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
f=glob.glob('/tmp/ic/fnt/**/lilita-one-latin-400-normal.woff2',recursive=True)[0]
t=TTFont(f);gs=t.getGlyphSet();cm=t.getBestCmap();U=t['head'].unitsPerEm
o={}
mid=lambda a,b:((a[0]+b[0])/2,(a[1]+b[1])/2)
for c in 'MORIAH':
  p=DecomposingRecordingPen(gs);gs[cm[ord(c)]].draw(p);d=[]
  for op,a in p.value:
    a=list(a)
    if op=='qCurveTo' and a[-1] is None:
      pts=a[:-1]; st=mid(pts[-1],pts[0]); d.append(['moveTo',[st]]); a=pts+[st]
    d.append([op,a])
  o[c]=dict(w=gs[cm[ord(c)]].width/U,d=[[k,[[x/U,y/U] for x,y in b]] for k,b in d])
open('/tmp/ic/glyph.js','w').write('export default '+json.dumps(o))
print({c:(o[c]['w'],set(a for a,_ in o[c]['d'])) for c in o})
