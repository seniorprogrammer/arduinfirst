const {chromium}=require('playwright');const {spawn}=require('child_process');
(async()=>{const FPS=20;const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});
await p.goto('file:///home/user/work/out/index.html?render=1');
const total=await p.evaluate(()=>TLs.total);const N=Math.floor(total*FPS);
const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',String(FPS),'-c:v','mjpeg','-i','-','-i','../audio/narration.wav','-c:v','libx264','-preset','medium','-crf','21','-pix_fmt','yuv420p','-c:a','aac','-b:a','128k','-shortest','-movflags','+faststart','/home/user/work/out/kosarfonas-bevezeto.mp4'],{stdio:['pipe','inherit','inherit']});
for(let i=0;i<N;i++){const d=await p.evaluate(t=>{renderAt(t);return document.getElementById('c').toDataURL('image/jpeg',0.93)},i/FPS);
 const buf=Buffer.from(d.split(',')[1],'base64');if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));}
ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close();console.log('done',N);})();
