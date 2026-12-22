// Bilder av ett fullbyggt sjukhus och menyerna i 390×844, för före och efter-jämförelsen.
// node tools/scen.cjs <repo-rot> <fore|efter>   → tools/out/omritning/scen-<namn>-<fore|efter>.png
const fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require('D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');
const ROT = path.resolve(process.argv[2] || path.join(__dirname, '..'), 'spel'), VAR = process.argv[3] || 'efter', UT = path.join(__dirname, 'out', 'omritning');
const TYP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.json': 'application/json', '.m4a': 'audio/mp4', '.ttf': 'font/ttf' };
const kod = fs.readFileSync(path.join(__dirname, 'storebilder.cjs'), 'utf8'), i0 = kod.indexOf('async function byggSjukhus'), bygg = eval('(' + kod.slice(i0, kod.indexOf('\n}', i0) + 2) + ')');
const srv = http.createServer((q, s) => { const f = path.join(ROT, decodeURIComponent(q.url.split('?')[0])); if(!f.startsWith(ROT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': TYP[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); }).listen(0, '127.0.0.1', async () => {
  const b = await chromium.launch({ channel: 'msedge' }), p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  p.on('pageerror', e => console.log('FEL', String(e.stack || e).slice(0, 500)));
  await p.goto(`http://127.0.0.1:${srv.address().port}/index.html?lang=sv&testkop=1&testnotis=1&notch=1`); await p.waitForFunction(() => window.SPEL, null, { timeout: 60000 }); await p.waitForTimeout(500);
  await bygg(p); const bild = n => p.screenshot({ path: path.join(UT, `scen-${n}-${VAR}.png`) }), stang = () => p.evaluate(() => { window.SPEL.C.modal = null; });
  await stang(); await p.waitForTimeout(22000); await stang(); await p.waitForTimeout(200); await bild('sjukhuset');
  const dra = async (dx, dy) => { await p.mouse.move(195, 420); await p.mouse.down(); await p.mouse.move(195 + dx, 420 + dy, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(700); };
  await dra(150, 300); await bild('uppe'); await dra(-300, 0); await bild('hoger'); await dra(0, -390); await dra(0, -300); await bild('entre');
  for(const n of ['bygg', 'personal', 'butik', 'mer', 'bok', 'mal', 'uppdrag', 'gava', 'sasong']){ await p.evaluate(n => window.SPEL.oppna(n), n); await p.waitForTimeout(450); await bild('meny-' + n); await stang(); }
  await p.evaluate(() => window.SPEL.oppna('rum', { id: window.SPEL.S().rum.find(r => r.typ === 'unders').id })); await p.waitForTimeout(450); await bild('meny-rum');
  await b.close(); srv.close(); console.log('✓', VAR); });
