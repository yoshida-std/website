/* たいじろうのビンゴマシーンのサムネイルを作る（Playwright でタイトル画面を撮る）。
 * 使い方:
 *   python3 -I .github/scripts/make_taijiro_bingo_icons.py /tmp/pose.png
 *   python3 -m http.server 8765 &
 *   node .github/scripts/make_taijiro_bingo_thumbs.js /tmp/pose.png
 * 出力: games/Taijiro-Bingo/ogp.jpg（1200×630）、portfolio/img/games/taijiro-bingo.jpg（960×504） */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '../..'), pose = 'data:image/png;base64,' + fs.readFileSync(process.argv[2]).toString('base64');
const base = process.env.BASE || 'http://localhost:8765';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  await Promise.all([[1200, 630, 'games/Taijiro-Bingo/ogp.jpg'], [960, 504, 'portfolio/img/games/taijiro-bingo.jpg']].map(async ([width, height, out]) => {
    const p = await b.newPage({ viewport: { width, height } });
    await p.route(/goatcounter|zgo\.at/, r => r.abort());
    // ボールの並びを毎回同じにする
    await p.addInitScript(() => { let s = 77; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; });
    await p.goto(base + '/games/Taijiro-Bingo/');
    await p.addStyleTag({ content: `.tb,.copy,#tLine{display:none!important}.logo{animation:none!important}
      #title{padding:2vh 2.5vw!important;grid-template-columns:59fr 41fr!important;grid-template-rows:minmax(0,1fr)!important;grid-template-areas:"logo tj"!important}
      #tj3{background:url(${pose}) center/contain no-repeat!important}` });
    await p.evaluate(() => { frames = -1e9; qual = 0; glide = false; resize(); });   // 画質を下げない
    await p.waitForTimeout(3500);
    if (!await p.evaluate(() => !!GL)) throw Error('WebGL が動いていません');
    await p.screenshot({ path: path.join(root, out), type: 'jpeg', quality: 88 });
  }));
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
