// Gemensam start för proven: serverar spelet, öppnar det i iPhone-mått och ger hjälpare. Se tools/rapport-test.cjs.
const fs = require('fs'), path = require('path'), http = require('http'); const { chromium } = require('D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');
const ROT = path.join(__dirname, '../spel'), TY = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.json': 'application/json', '.ttf': 'font/ttf', '.m4a': 'audio/mp4' };
const kod = fs.readFileSync(__dirname + '/storebilder.cjs', 'utf8'), i0 = kod.indexOf('async function byggSjukhus'), byggSjukhus = eval('(' + kod.slice(i0, kod.indexOf('\n}', i0) + 2) + ')');
exports.starta = async (o = {}) => {
  const srv = http.createServer((q, s) => { const f = path.join(ROT, decodeURIComponent(q.url.split('?')[0])); if(!fs.existsSync(f) || fs.statSync(f).isDirectory()){ s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': TY[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  const b = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11'] }), UT = path.join(__dirname, 'out/prov'), fel = []; fs.mkdirSync(UT, { recursive: true });
  const X = { fel, UT, b, async ny({ lang = 'sv', w = 390, h = 844, full = true, klar = true, spar = null, extra = '' } = {}){
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 }), p = await c.newPage(); p.on('pageerror', (e) => fel.push(String(e.stack || e).slice(0, 300)));
    await p.route(/8bitcat\.io|github\.io/, (r) => r.abort()); if(spar) await c.addInitScript((s) => { if(!localStorage.getItem('pixelclinic.spel')) localStorage.setItem('pixelclinic.spel', s); }, JSON.stringify(spar));
    await p.goto(`http://127.0.0.1:${srv.address().port}/index.html?lang=${lang}&testkop=1&testnotis=1&notch=1${extra}`); await p.waitForFunction(() => window.SPEL); await p.waitForTimeout(400);
    if(full) await byggSjukhus(p); else if(klar) await p.evaluate(() => { const S = SPEL.S(); S.guide = { steg: 7, klar: true }; S.introKlar = true; SPEL.T.guideSpawnStopp = false; SPEL.T.pat = []; for(const e of SPEL.T.pers.values()) e.sover = false; });
    await p.evaluate(() => { SPEL.C.modal = null; });
    Object.assign(p, { shot: async (n, v = 250) => { await p.waitForTimeout(v); await p.screenshot({ path: `${UT}/${n}.png` }); }, kn: () => p.evaluate(() => SPEL.kn()),
      tryck: async (re, v = 300) => { for(let i = 0; i < 12; i++){ const k = (await p.kn()).filter((k) => re.test(k.id || '')).pop(); if(k){ await p.mouse.click(k.x + k.w / 2, k.y + k.h / 2); await p.waitForTimeout(v); return k; } await p.waitForTimeout(150); } fel.push('ingen tryckyta ' + re); return null; } });
    return p; },
    koll(ok, text){ console.log((ok ? '✓ ' : '✗ ') + text); if(!ok) fel.push(text); return ok; } };
  return X;
};
