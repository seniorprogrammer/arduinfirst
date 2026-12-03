const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on('pageerror', e => console.log('ERR', e.message));
  p.on('console', m => m.type()==='error' && console.log('CONSOLE', m.text()));
  await p.goto('file://' + __dirname + '/index.html?render=1');
  const ts = process.argv.slice(2).map(Number);
  for (const t of ts) {
    const t0 = Date.now();
    await p.evaluate(t => R(t), t);
    await p.locator('canvas').screenshot({ path: `/tmp/claude-0/-home-user-arduinfirst/4ff31116-cd6c-5294-972f-a862f90e7169/scratchpad/p_${t}.png` });
    console.log(t, Date.now() - t0, 'ms');
  }
  await b.close();
})();
