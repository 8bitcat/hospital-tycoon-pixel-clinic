// Smått som kom efter 1.0: bår, mopp, glimt (rapporten a4–a8). Samma regler som i GRAFIK.md.
import { Pix, memo, klar, block, MORK, STAL, MINT, GRADDE, GULD, TRA, BLA } from './bas.js';

// Rullbåren under en liggande akutpatient. Hjulen snurrar med fi.
export function rullbar(fi){ const f = (fi | 0) & 1; return memo('rbar' + f, () => { const P = Pix(34, 13);
  P.rect(2, 1, 30, 3, MINT[1]); P.rect(2, 1, 30, 1, MINT[0]); P.rect(2, 3, 30, 1, MINT[3]); P.rect(1, 4, 32, 1, STAL[1]); P.rect(1, 5, 32, 1, STAL[3]);
  P.rect(0, 1, 1, 4, STAL[2]); P.rect(33, 1, 1, 4, STAL[2]); P.linje(7, 6, 25, 9, STAL[3]); P.linje(25, 6, 7, 9, STAL[2]);
  for(const x of [6, 27]){ P.ellips(x, 10, 2, 2, MORK); P.px(x, 10, STAL[1]); P.px(x + (f ? 1 : 0), 10 + (f ? 0 : 1), STAL[2]); }
  P.kontur(); return P.canvas(); }); }
// Moppen i vaktmästarens händer: skaftet lutar fram och tillbaka
export function mopp(fi){ const f = (fi | 0) & 3, d = [-2, 0, 2, 0][f]; return memo('mopp' + f, () => { const P = Pix(22, 26), x = 11 + d;
  for(let i = 0; i < 19; i++){ const u = i / 18, px = Math.round(11 + d * u); P.rect(px, 1 + i, 2, 1, TRA[1]); P.px(px + 1, 1 + i, TRA[3]); }
  P.rect(x - 2, 19, 6, 1, BLA[2]); for(let i = -4; i <= 5; i++){ const h = 3 + ((i + f) & 1); P.rect(x + i, 20, 1, h, i & 1 ? GRADDE[1] : GRADDE[2]); P.px(x + i, 19 + h, GRADDE[3]); }
  if(f & 1){ P.px(x - 7, 22, BLA[0]); P.px(x + 8, 21, BLA[0]); } P.kontur(); return P.canvas(); }); }
// En glimt som slår ut och slocknar (0–3)
export function glimt(fi){ const f = Math.max(0, Math.min(3, fi | 0)); return memo('glimt' + f, () => { const P = Pix(11, 11), r = [1, 3, 5, 2][f];
  for(let i = -r; i <= r; i++){ const c = Math.abs(i) < r * 0.4 ? 0xffffff : Math.abs(i) < r * 0.75 ? GULD[0] : GULD[1]; P.px(5 + i, 5, c); P.px(5, 5 + i, c); } if(r > 2) for(const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) P.px(5 + x, 5 + y, GULD[1]); return P.canvas(); }); }
void klar; void block;
