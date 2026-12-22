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
