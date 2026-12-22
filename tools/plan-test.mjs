// Får varje nytt rum plats efter «Ordna om golvet»? Bygger nivåns alla rum i slumpad ordning och ordnar om när det tar stopp.
// node tools/plan-test.mjs [nivå …]
import * as v from '../spel/js/varld.js'; import { NIVAER, RUM, RUMORDNING, rumNiva } from '../spel/js/data.js'; import { ordna, flyttaDit } from '../spel/js/plan.js';
let fel = 0; const niv = process.argv.slice(2).map(Number);
for(const L of niv.length ? niv : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) for(let varv = 0; varv < 3; varv++){
  const S = v.nyttSpel(), T = v.nyT(); let om = 0, flyttat = 0, max = 0;
  for(let n = 0; n < L; n++){ if(n){ const dy = NIVAER[n].golv[1] - NIVAER[n - 1].golv[1]; S.niva = n; for(const r of S.rum) r.y += dy; for(const s of S.saker) s.y += dy; } v.bygg(S);
    for(const t of RUMORDNING.filter((t) => rumNiva(t) === n && !S.rum.some((r) => r.typ === t)).sort(() => Math.random() - 0.5)){
      let p = v.platsForRum(S, t, 0);
      if(!p){ const t0 = performance.now(), o = ordna(S, t); max = Math.max(max, performance.now() - t0); if(!o){ console.log(`  FEL nivå ${n + 1}: ${t} får inte plats`); fel++; continue; }
        flyttaDit(S, T, o.flytt); om++; flyttat += o.flytt.length; if(!v.kanRum(S, t, o.x, o.y, 0)){ console.log(`  FEL nivå ${n + 1}: ${t} platsen godkänns inte`); fel++; } p = o; }
      v.nyttRum(S, t, p.x, p.y, 0); v.bygg(S); }
    for(const r of S.rum) if(!v.kanRum(S, r.typ, r.x, r.y, r.steg, r.id)){ console.log(`  FEL nivå ${n + 1}: ${r.typ} går inte att nå`); fel++; }
    for(const s of S.saker) if(v.V.O[s.y * v.V.FB + s.x] !== s.rum){ console.log('  FEL en sak hamnade utanför sitt rum'); fel++; } }
  console.log(`nivå ${L} varv ${varv + 1}: ${S.rum.length} rum, ordnade om ${om} gånger, ${flyttat} rum flyttade, längst ${Math.round(max)} ms`); }
console.log(fel ? fel + ' FEL' : 'inga fel'); process.exit(fel ? 1 : 0);
