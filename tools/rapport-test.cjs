// Prov för rapportens förslag. node tools/rapport-test.cjs <del> [<del> …] – varje del går att köra för sig och samtidigt.
const { starta } = require('./lib-prov.cjs'); setTimeout(() => { console.error('tidsgräns'); process.exit(2); }, 110000);
const DEL = {
  async ux(X){
    const p = await X.ny();
    await p.evaluate(() => { SPEL.S().niva; SPEL.oppna('bygg'); }); await p.shot('u3-bygg');
    const las = await p.evaluate(async () => { const d = await import('./js/data.js'), v = await import('./js/varld.js'), S = SPEL.S(); return d.RUMORDNING.filter((t) => d.rumNiva(t) <= S.niva && S.rum.filter((r) => r.typ === t).length < d.RUM[t].max && !v.platsForRum(S, t, 0)); });
    X.koll(las.length > 0, 'u3: rum som inte får plats just nu: ' + las.join(', '));
    const typ = las[0], fore = await p.evaluate(() => JSON.stringify([SPEL.S().rum, SPEL.S().saker]));
    await p.evaluate((t) => { SPEL.C.modal = null; SPEL.S().mynt = 1e6; SPEL.oppna('ordna', { rumTyp: t }); }, typ); await p.shot('u3-fraga'); await p.tryck(/^ordnaJa$/, 700); await p.shot('u3-placera');
    const pl = await p.evaluate(() => SPEL.C.plac); if(X.koll(!!pl, `u3: ${typ} ligger klart att placera`)){ await p.tryck(/^placAvbryt$/); X.koll(await p.evaluate(() => JSON.stringify([SPEL.S().rum, SPEL.S().saker])) === fore, 'u3: ✗ lägger tillbaka alla rum');
      await p.evaluate((t) => SPEL.oppna('ordna', { rumTyp: t }), typ); const n = await p.evaluate(() => SPEL.S().rum.length); await p.tryck(/^ordnaJa$/, 700); await p.tryck(/^placOk$/); X.koll(await p.evaluate(() => SPEL.S().rum.length) === n + 1, 'u3: rummet byggdes'); await p.waitForTimeout(2500); await p.shot('u3-byggt'); }
    // u5: stolen läggs klar igen
    await p.evaluate(async () => { const S = SPEL.S(), r = S.rum.find((r) => r.typ === 'vantrum'); S.saker = S.saker.filter((s) => s.rum !== r.id || s.sak !== 'stol' && s.sak !== 'soffa'); SPEL.bygg(); SPEL.oppna('saker', { rum: r.id }); }); await p.shot('u5-saker'); await p.tryck(/^sak_stol$/); await p.tryck(/^placOk$/); X.koll(await p.evaluate(() => SPEL.C.plac?.sak === 'stol'), 'u5: nästa stol ligger klar'); await p.tryck(/^placAvbryt$/);
    await p.evaluate(() => { const r = SPEL.S().rum.find((r) => r.typ === 'unders'); SPEL.S().saker = SPEL.S().saker.filter((s) => s.rum !== r.id || s.sak === 'brits'); SPEL.bygg(); SPEL.oppna('saker', { rum: r.id }); }); await p.tryck(/^sak_skrivbord$/); await p.shot('u5-personalruta'); await p.tryck(/^placAvbryt$/);
    await p.evaluate(() => { SPEL.oppna('butik'); }); await p.shot('u6-butik'); await p.evaluate(() => { SPEL.C.modal.sk = SPEL.C.modal.skMax; }); await p.shot('u6-butik-ner');
    await p.evaluate(() => { SPEL.S().mynt = 0; SPEL.S().dia = 100; SPEL.oppna('brist', { saknas: 900 }); }); await p.shot('u8-brist'); await p.tryck(/^bristDia$/, 200); X.koll(await p.evaluate(() => SPEL.S().mynt >= 1000 && SPEL.S().dia === 80), 'u8: 1 000 mynt för 20 diamanter i ett tryck');
    const id = await p.evaluate(() => { const q = SPEL.S().personal.find((q) => q.roll === 'lakare'); q.skill = 3; SPEL.oppna('anstalld', { id: q.id }); return q.id; }); await p.tryck(/^sagUpp$/); await p.shot('u9-sagupp'); await p.tryck(/^sagUppNej$/); X.koll(await p.evaluate((i) => SPEL.S().personal.some((q) => q.id === i), id), 'u9: Behåll behåller'); await p.evaluate((i) => SPEL.oppna('sagUpp', { id: i }), id); await p.tryck(/^sagUppJa$/); X.koll(await p.evaluate((i) => !SPEL.S().personal.some((q) => q.id === i), id), 'u9: Säg upp säger upp');
    await p.evaluate(() => { SPEL.S().dag.arg = { n: 8, rum: { unders: 7, labb: 1 } }; SPEL.oppna('uppdrag'); }); await p.shot('u10-uppdrag');
    await p.evaluate(() => { SPEL.S().niva = 5; SPEL.oppna('nyNiva'); }); await p.shot('u7-nyniva');
  },
  async spel(X){
    const p = await X.ny({ full: false }); const m = await p.evaluate(async () => { const v = await import('./js/varld.js'), S = SPEL.S(), T = SPEL.T; T.guideSpawnStopp = true; T.pat = []; for(let i = 0; i < 9; i++) v.nyPatient(S, T, 'snuva'); S.dag.arg = null; return 1; }); await p.waitForTimeout(14000); await p.shot('m2-ko');
    const l = await p.evaluate(() => { const st = SPEL.T.pat.filter((q) => q.lage === 'star' && !q.vag.length).map((q) => q.cx + ',' + q.cy); return { n: st.length, unika: new Set(st).size, ko: SPEL.T.ko }; }); X.koll(l.n === l.unika, 'a1: varje väntande har en egen ruta ' + JSON.stringify(l));
    X.koll((await p.kn()).some((k) => /^ko\d/.test(k.id)), 'm2: lappen syns på rummet'); await p.tryck(/^ko\d/); await p.shot('m2-ruta'); await p.evaluate(() => { SPEL.C.modal = null; SPEL.S().turboTill = 0; for(const q of SPEL.T.pat) if(q.lage === 'star' || q.lage === 'sitter') q.nojd = 0.5; }); await p.waitForTimeout(1200); await p.shot('m5-arg');
    X.koll(await p.evaluate(() => SPEL.S().dag.arg?.n > 0), 'm5: arga räknas per rum ' + await p.evaluate(() => JSON.stringify(SPEL.S().dag.arg)));
    await p.evaluate(async () => { const u = await import('./js/ui.js'); u.toast('En patient behövde röntgen. Det öppnar på nivå 3 och sedan går det att bygga.', 'rum_rontgen'); u.toast('Kort lapp', 'ok'); }); await p.shot('u4-lapp', 400);
  },
};
(async () => { const X = await starta(); await Promise.all(process.argv.slice(2).map((d) => DEL[d](X).catch((e) => X.fel.push(d + ': ' + e.message)))); console.log(X.fel.length ? 'FEL\n' + [...new Set(X.fel)].join('\n') : 'inga fel'); process.exit(X.fel.length ? 1 : 0); })();
Object.assign(DEL, {
  // a4 ambulansen, a5 moppen
  async anim1(X){
    const p = await X.ny();
    X.koll(await p.evaluate(async () => { const v = await import('./js/varld.js'), pl = await import('./js/plan.js'), S = SPEL.S(); SPEL.nastaNiva(true); SPEL.C.modal = null; for(const t of ['ambulans', 'akut']){ let q = v.platsForRum(S, t, 0); if(!q){ const o = pl.ordna(S, t); if(!o) return false; pl.flyttaDit(S, SPEL.T, o.flytt); q = o; } const r = v.nyttRum(S, t, q.x, q.y, 0); v.bygg(S); if(t === 'akut'){ const b = v.platsForSak(S, r, 'bar'); S.saker.push({ id: S.nid++, sak: 'bar', rum: r.id, x: b.x, y: b.y, tier: 0 }); } v.bygg(S); }
      SPEL.anstall('lakare'); SPEL.bygg(); S.turboTill = 0; SPEL.T.guideSpawnStopp = true; SPEL.T.pat = []; SPEL.T.upp.clear(); SPEL.T.ambTid = 0.2; SPEL.T.sallsynt = 1; return true; }), 'a4: akutrum och ambulanshall fick plats');
    await p.evaluate(() => { const S = SPEL.S(), r = S.rum.find((r) => r.typ === 'ambulans'); SPEL.centrera(); SPEL.cam.x = r.x * 32 - 130; SPEL.T.pat = []; });
    const kl = { x: 40, y: 330, width: 310, height: 420 }, k = async (n) => p.screenshot({ path: `${X.UT}/a4-${n}.png`, clip: kl }); await p.waitForTimeout(1900); await k(1); await p.waitForTimeout(1900); await k(2); await p.tryck(/^ambulans$/, 500); await k(3); X.koll(await p.evaluate(() => SPEL.T.pat.some((q) => q.akut && q.bar)), 'a4: patienten ligger på båren'); await p.waitForTimeout(700); await k(4); await p.waitForTimeout(1000); await k(5); await p.waitForTimeout(1300); await k(6);
    await p.evaluate(() => { const T = SPEL.T, S = SPEL.S(); SPEL.anstall('vaktmastare'); const V = SPEL.V; T.flackar = []; T.flackar.push({ id: 9001, x: 3, y: V.FH - 1, v: 0 }); SPEL.centrera(); SPEL.cam.x = -76; }); for(let i = 0; i < 60; i++){ if(await p.evaluate(() => [...SPEL.T.pers.values()].some((e) => e.torka > 0.2))) break; await p.waitForTimeout(100); }
    for(let i = 1; i < 4; i++){ await p.screenshot({ path: `${X.UT}/a5-${i}.png`, clip: { x: 100, y: 520, width: 200, height: 160 } }); await p.waitForTimeout(420); }
  },
  // a6 nivå upp, a7 rummet klart, a8 glimten, a9 tacket
  async anim2(X){
    const p = await X.ny({ full: false }); await p.evaluate(() => { const S = SPEL.S(); S.niva = 0; SPEL.T.guideSpawnStopp = true; S.nivaStat.bota = 99; S.mynt = 1e6; S.dia = 500; });
    await p.evaluate(async () => { const v = await import('./js/varld.js'), S = SPEL.S(); const q = v.platsForRum(S, 'apotek', 0); v.nyttRum(S, 'apotek', q.x, q.y); for(let i = 0; i < 6; i++) S.saker.push({ id: S.nid++, sak: 'vaxt', rum: S.rum[1].id, x: S.rum[1].x, y: S.rum[1].y + 1, tier: 0 }); SPEL.bygg(); });
    await p.tryck(/^malrad$/, 100); X.koll(await p.evaluate(() => SPEL.S().niva === 1 && !!SPEL.T.vaxt), 'a6: nivån börjar växa'); for(let i = 1; i < 5; i++){ await p.screenshot({ path: `${X.UT}/a6-${i}.png` }); await p.waitForTimeout(260); } await p.waitForTimeout(1500); X.koll(await p.evaluate(() => SPEL.C.modal?.typ === 'nyNiva'), 'a6: rutan kommer efter'); await p.evaluate(() => { SPEL.C.modal = null; });
    await p.evaluate(async () => { const v = await import('./js/varld.js'), S = SPEL.S(); const q = v.platsForRum(S, 'labb', 0); v.nyttRum(S, 'labb', q.x, q.y, 0, Date.now() + 1200); SPEL.bygg(); }); for(let i = 1; i < 5; i++){ await p.waitForTimeout(i === 1 ? 1250 : 160); await p.screenshot({ path: `${X.UT}/a7-${i}.png` }); }
    await p.evaluate(() => SPEL.oppna('personal')); await p.waitForTimeout(300); await p.evaluate(() => { SPEL.C.modal.sk = SPEL.C.modal.skMax; }); await p.waitForTimeout(100); await p.tryck(/^pers_\d+_k$|^pers_\d+$/, 160); await p.shot('a8-rad', 0); await p.evaluate(() => { SPEL.C.modal = null; }); await p.waitForTimeout(80); await p.shot('a8-hopp', 0);
    await p.evaluate(() => { SPEL.oppna('butik'); }); await p.tryck(/^kop_startpaket$/, 900); await p.shot('a9-tack', 0); X.koll(await p.evaluate(() => SPEL.C.modal?.typ === 'tack'), 'a9: tacket visas');
  },
});
