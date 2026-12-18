import subprocess, json, wave, sys, os
sys.path.insert(0,'/home/user/work')
from script import SCENES
SPEED=sys.argv[1] if len(sys.argv)>1 else "135"
os.chdir('/home/user/work/audio')
tl=[]; t=0.0
LEAD=0.4; GAP=0.35; TAIL=0.9
sil=lambda d,n: subprocess.run(["ffmpeg","-y","-loglevel","error","-f","lavfi","-i","anullsrc=r=22050:cl=mono","-t",str(d),n],check=True)
sil(LEAD,"lead.wav"); sil(GAP,"gap.wav"); sil(TAIL,"tail.wav")
parts=[]
for si,(sid,title,sents) in enumerate(SCENES):
    start=t; t+=LEAD; parts.append("lead.wav"); ss=[]
    for i,s in enumerate(sents):
        fn=f"s{si:02d}_{i}.wav"
        subprocess.run(["espeak-ng","-v","hu","-s",SPEED,"-p","40","-g","3","-w",fn,s],check=True)
        w=wave.open(fn); d=w.getnframes()/w.getframerate(); w.close()
        ss.append({"text":s,"start":round(t,3),"end":round(t+d,3)})
        parts.append(fn); t+=d
        if i<len(sents)-1: parts.append("gap.wav"); t+=GAP
    parts.append("tail.wav"); t+=TAIL
    tl.append({"id":sid,"title":title,"start":round(start,3),"end":round(t,3),"sents":ss})
open("list.txt","w").write("".join(f"file '{p}'\n" for p in parts))
subprocess.run("ffmpeg -y -loglevel error -f concat -safe 0 -i list.txt -ar 44100 -ac 1 narration.wav && ffmpeg -y -loglevel error -i narration.wav -b:a 96k narration.mp3",shell=True,check=True)
json.dump({"total":round(t,3),"scenes":tl},open("/home/user/work/timeline.json","w"),ensure_ascii=False,indent=1)
print("TOTAL",t)
