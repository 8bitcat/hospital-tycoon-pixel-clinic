// Ordnar om golvet så att ett rum till får plats (rapporten u3). Först provas att flytta ett enda rum, sedan ritas hela
// planen om. Rummen behåller storlek och saker. Ingen ritning här, och inget i S ändras förrän flyttaDit().
import { RUM } from './data.js';
import { V, EX, UTE, kanRum, platsForRum, bygg, storlek, cellPx, placeraPersonal } from './varld.js';

const flytta = (S, r, x, y) => { const dx = x - r.x, dy = y - r.y; r.x = x; r.y = y; for(const s of S.saker) if(s.rum === r.id){ s.x += dx; s.y += dy; } };

// Ett slumpat försök: rummen läggs ett i taget, rutan framför varje dörr hålls fri. → [[x, y], …] eller null
function packa(lista, fb, fh){
  const occ = new Uint8Array(fb * fh); occ[(fh - 1) * fb + EX] = occ[(fh - 2) * fb + EX] = 2;   // 1 = rum, 2 = måste vara korridor
  const vx = Math.random() < 0.5 ? 1 : -1, vy = Math.random() < 0.5 ? 1 : -1, br = Math.random() * 24, nara = Math.random() < 0.5 ? Math.random() * 6 : 0;
  const ord = lista.map((r, i) => ({ r, i, k: (r.kant ? 200 : r.entre ? 100 : r.b * r.h) + Math.random() * 8 })).sort((a, b) => b.k - a.k), ut = [];
  for(const { r, i } of ord){ let bast = null, bk = 1e9; const dx = r.b >> 1;
    for(let y = r.kant ? fh - r.h : 0; y + r.h <= (r.kant ? fh : fh - 1); y++) for(let x = 0; x + r.b <= fb; x++){
      const k = r.entre ? Math.abs(y + r.h - fh + 1) * 3 + Math.abs(x + dx - EX) + Math.random() * 3 : vy * y * 10 + vx * x + Math.random() * br +   // receptionen stannar vid entrén, annars blir vägen in lång
        (r.x == null ? 0 : nara * (Math.abs(x - r.x) + Math.abs(y - r.y))); if(k >= bk) continue;
      if(!r.kant && occ[(y + r.h) * fb + x + dx] === 1) continue;
      let ok = true; for(let j = y; j < y + r.h && ok; j++) for(let q = x; q < x + r.b; q++) if(occ[j * fb + q]){ ok = false; break; }
      if(ok){ bk = k; bast = [x, y]; } }
    if(!bast) return null; ut[i] = bast;
    for(let j = bast[1]; j < bast[1] + r.h; j++) for(let q = bast[0]; q < bast[0] + r.b; q++) occ[j * fb + q] = 1;
    if(!r.kant) occ[(bast[1] + r.h) * fb + bast[0] + dx] = 2; }
  const sett = new Uint8Array(fb * fh), q = [(fh - 1) * fb + EX]; sett[q[0]] = 1;
  while(q.length){ const c = q.pop(), x = c % fb; for(const n of [x ? c - 1 : -1, x < fb - 1 ? c + 1 : -1, c - fb, c + fb]) if(n >= 0 && n < fb * fh && !sett[n] && occ[n] !== 1){ sett[n] = 1; q.push(n); } }
  return lista.every((r, i) => r.kant || sett[(ut[i][1] + r.h) * fb + ut[i][0] + (r.b >> 1)]) ? ut : null;
}
// → { flytt: [[rummets id, x, y], …], x, y } där (x, y) är det nya rummets plats, eller null
export function ordna(S, typ, ms = 900){
  const T0 = performance.now(), yta = (r) => { const [b, h] = storlek(r); return b * h; };
  for(const r of [...S.rum].sort((a, b) => yta(a) - yta(b))){ const x0 = r.x, y0 = r.y;
    for(let y = V.FH - 1; y >= 0; y--) for(let x = 0; x < V.FB; x++){
      if(performance.now() - T0 > ms * 0.35) break;
      if((x === x0 && y === y0) || (r.typ === 'reception' && y < y0 - 1) || !kanRum(S, r.typ, x, y, r.steg, r.id)) continue;
      r.x = x; r.y = y; bygg(S); const p = platsForRum(S, typ, 0); r.x = x0; r.y = y0; bygg(S);
      if(p) return { flytt: [[r.id, x, y]], x: p.x, y: p.y }; } }
  const [nb, nh] = RUM[typ].storlek[0], lista = S.rum.map((r) => { const [b, h] = storlek(r); return { b, h, x: r.x, y: r.y, kant: r.typ === 'ambulans', entre: r.typ === 'reception' }; }).concat([{ b: nb, h: nh, x: null, kant: typ === 'ambulans' }]);
  let bast = null, bn = 1e9; const T1 = performance.now();
  while(performance.now() - T0 < ms || (!bast && performance.now() - T0 < ms * 3)){ const l = packa(lista, V.FB, V.FH); if(!l) continue;
    const n = S.rum.reduce((a, r, i) => a + (l[i][0] !== r.x || l[i][1] !== r.y ? 1 : 0), 0); if(n < bn){ bn = n; bast = l; } if(performance.now() - T1 > ms * 0.5) break; }
  if(!bast) return null;
  const sist = bast[bast.length - 1];
  return { flytt: S.rum.map((r, i) => [r.id, bast[i][0], bast[i][1]]).filter(([id, x, y]) => { const r = S.rum.find((q) => q.id === id); return r.x !== x || r.y !== y; }), x: sist[0], y: sist[1] };
}
// Flyttar rummen, sakerna och personalen. Patienterna börjar om från entrén eller korridoren där de står. → var rummen stod
export function flyttaDit(S, T, flytt){
  const fore = flytt.map(([id]) => { const r = S.rum.find((q) => q.id === id); return r && [id, r.x, r.y]; }).filter(Boolean);
  for(const [id, x, y] of flytt){ const r = S.rum.find((q) => q.id === id); if(r) flytta(S, r, x, y); }
  bygg(S); placeraPersonal(S); T.upp.clear();
  for(const p of T.pat){ p.slot = null; p.vag = []; if(p.lage !== 'gar_ut') p.lage = 'behov';
    if(p.cy < V.FH && V.O[p.cy * V.FB + p.cx] !== -1){ p.cx = EX; p.cy = V.FH - 1; Object.assign(p, cellPx(p.cx, p.cy)); }
    if(p.lage === 'gar_ut') p.ute = true; }
  for(const p of S.personal){ const e = T.pers.get(p.id), m = p.rum && V.staffPlats.get(p.rum); if(!e) continue; e.vag = []; if(m){ e.cx = m.x; e.cy = m.y; } else if(e.cy < V.FH){ e.cx = EX; e.cy = V.FH - 1; } Object.assign(e, cellPx(e.cx, e.cy)); }
  return fore;
}
void UTE;
