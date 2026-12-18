import json
tl=open('/home/user/work/timeline.json').read()
t=open('build/template.html').read(); d=open('build/draw.js').read()
tot=json.loads(tl)['total']; m=int(tot//60); sec=int(tot%60)
t=t.replace('/*TIMELINE*/null',tl).replace('/*DRAW*/',d).replace('0:00 / 5:03',f'0:00 / {m}:{sec:02d}')
open('/home/user/work/out/index.html','w').write(t)
