// Renders index.html frame-by-frame (30 fps) + offline-synthesised score -> showreel.mp4
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const FPS = 30, DUR = 20, OUT = __dirname + '/math-showreel.mp4', WAV = __dirname + '/.score.wav';
(async () => {
  const b = await chromium.launch({ args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file://' + __dirname + '/index.html?render=1');
  fs.writeFileSync(WAV, Buffer.from(await p.evaluate(() => renderAudioWAV()), 'base64'));
  console.log('audio ok');
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-i', WAV, '-c:v', 'libx264', '-preset', 'medium', '-crf', '15', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', OUT],
    { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise(r => ff.on('close', r));
  const N = FPS * DUR;
  for (let i = 0; i < N; i++) {
    const d = await p.evaluate(t => { R(t); return cv.toDataURL('image/jpeg', 0.95).slice(23); }, i / FPS);
    if (!ff.stdin.write(Buffer.from(d, 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 60 === 0) console.log('frame', i, '/', N);
  }
  ff.stdin.end(); await done; await b.close(); fs.unlinkSync(WAV);
  console.log('done', OUT);
})();
