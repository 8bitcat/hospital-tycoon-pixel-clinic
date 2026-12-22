// Smått som kom efter 1.0: bår, mopp, glimt (rapporten a4–a8). Samma regler som i GRAFIK.md.
import { Pix, memo, klar, hash, MORK, STAL, MINT, GRADDE, GULD, TRA, BLA, GRAS, ROD, ROSA, HUD } from './bas.js';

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

// ---------- julen (rapporten s1) ----------
const SNO = [0xffffff, 0xf0f8ff, 0xd8e8f6, 0xb8cfe6];
const GRAN = [0x7cc46a, 0x4f9e54, 0x35794a, 0x255c44, 0x1b4238];
export function julgran(stor, fi){ const f = (fi | 0) & 3; return memo('gran' + (stor ? 1 : 0) + f, () => { const W = stor ? 30 : 16, H = stor ? 46 : 27, P = Pix(W, H), cx = W >> 1, lag = stor ? 4 : 3, bas = H - (stor ? 8 : 5), topp = stor ? 7 : 5;
  P.rect(cx - 2, bas, 4, H - bas - 3, TRA[3]); P.rect(cx - (stor ? 5 : 3), H - (stor ? 5 : 4), stor ? 10 : 6, stor ? 5 : 4, ROD[2]); P.rect(cx - (stor ? 5 : 3), H - (stor ? 5 : 4), stor ? 10 : 6, 1, ROD[1]);
  const h = (bas - topp) / lag; for(let k = lag - 1; k >= 0; k--){ const y0 = Math.round(topp + k * h - (k ? 2 : 0)), y1 = Math.round(topp + (k + 1) * h); for(let y = y0; y < y1; y++){ const b = Math.max(1, Math.round((y - y0 + 1) / (y1 - y0) * (3 + (k + 1) * (cx - 4) / lag))); for(let x = -b; x <= b; x++){ const t = x / b; P.px(cx + x, y, y === y1 - 1 ? GRAN[4] : t < -0.45 ? GRAN[1] : t > 0.4 ? GRAN[3] : hash(x + 30, y, 5) < 0.2 ? GRAN[1] : GRAN[2]); } P.px(cx - b, y, GRAN[0]); } for(let x = -2 - k * 2; x <= 1 + k * 2; x += 3) P.rect(cx + x, y1 - 2 - (hash(x + 9, k, 2) * 2 | 0), 2, 1, SNO[1]); }
  const F = [GULD, ROD, BLA, ROSA], n = stor ? 13 : 6; for(let i = 0; i < n; i++){ const y = topp + 4 + Math.floor((i + 0.5) / n * (bas - topp - 6)), b = Math.max(1, ((y - topp) % h) / h * (cx - 5)), x = cx + Math.round((hash(i, 3, 8) * 2 - 1) * b), R = F[i & 3], pa = (i + f) % 4 !== 0; P.rect(x, y, stor ? 2 : 1, stor ? 2 : 1, pa ? R[1] : R[3]); if(pa) P.px(x, y, R[0]); }
  P.rect(cx - 1, topp - 4, 2, 5, GULD[1]); P.rect(cx - 3, topp - 2, 6, 1, GULD[1]); P.px(cx - 1, topp - 3, GULD[0]); P.kontur(); return klar(P, [cx, H - 2, stor ? 9 : 5, 2], true); }); }
export function ljusslinga(b, fi){ const f = (fi | 0) & 3; return memo('slinga' + b + ',' + f, () => { const P = Pix(b, 10), F = [ROD, GULD, [0xe0fab4, 0xa4e078, 0x5cb84c, 0x3a8840], BLA];
  for(let x = 0; x < b; x++){ const u = (x % 24) / 24, y = 1 + Math.round(Math.sin(u * Math.PI) * 4); P.px(x, y, 0x2c5c48); if(x % 6 === 3){ const k = (x / 6) | 0, R = F[k & 3], pa = ((k + f) & 3) !== 0; P.rect(x, y + 1, 2, 3, pa ? R[1] : R[3]); if(pa){ P.px(x, y + 1, R[0]); P.px(x - 1, y + 2, R[1], 0.4); P.px(x + 2, y + 2, R[1], 0.4); } } } return P.canvas(); }); }
export function uteSno(x, y){ const v = (hash(x, y, 7) * 14) | 0; return memo('usno' + v, () => { const P = Pix(16, 16); P.rect(0, 0, 16, 16, SNO[1]);
  for(let i = 0; i < 5; i++){ const px = (hash(i, v, 21) * 11) | 0, py = (hash(i, v, 22) * 14) | 0, w = 2 + ((hash(i, v, 23) * 4) | 0); P.rect(px, py, w, 1, i % 2 ? SNO[0] : SNO[2]); if(i % 2 === 0) P.rect(px + 1, py + 1, w - 1, 1, SNO[2]); }
  if(v < 3){ P.px(5, 9, GRAS[3]); P.px(6, 8, GRAS[2]); P.px(7, 9, GRAS[3]); P.px(6, 9, GRAS[4]); } if(v === 5){ P.rect(8, 6, 2, 1, SNO[3]); P.rect(11, 8, 2, 1, SNO[3]); } return P.canvas(); }); }
export function snoflack(x, y){ const v = (hash(x, y, 9) * 6) | 0; return memo('snf' + v, () => { const P = Pix(16, 16); for(let i = 0; i < 3 + (v & 1); i++){ const px = (hash(i, v, 1) * 11) | 0, py = (hash(i, v, 2) * 12) | 0, w = 3 + ((hash(i, v, 3) * 5) | 0); P.rect(px, py, w, 2, SNO[1]); P.rect(px + 1, py - 1, Math.max(1, w - 2), 1, SNO[0]); P.rect(px, py + 1, w, 1, SNO[2]); } return P.canvas(); }); }
// Snö på allt som sticker upp: de översta bildpunkterna i varje kolumn blir vita
const SNOAT = new WeakMap();
export function snoa(c){ let ut = SNOAT.get(c); if(ut) return ut; ut = document.createElement('canvas'); ut.width = c.width; ut.height = c.height; for(const k of Object.keys(c)) ut[k] = c[k]; const g = ut.getContext('2d'); g.drawImage(c, 0, 0); const D = g.getImageData(0, 0, c.width, c.height), d = D.data;
  for(let x = 0; x < c.width; x++) for(let y = 0; y < c.height * 0.8; y++){ if(d[(y * c.width + x) * 4 + 3] < 200) continue; const n = 2 + ((hash(x >> 1, c.width, 4) * 3) | 0); for(let j = 1; j <= n && y + j < c.height; j++){ const i = ((y + j) * c.width + x) * 4; if(d[i + 3] < 200) break; const k = j === n ? SNO[2] : SNO[0]; d[i] = k >> 16; d[i + 1] = (k >> 8) & 255; d[i + 2] = k & 255; } break; }
  g.putImageData(D, 0, 0); SNOAT.set(c, ut); return ut; }

// ---------- fjällen (rapporten s7) ----------
// Snötyngda granar i tre storlekar
export function fjallgran(v){ const k = ((v | 0) % 3 + 3) % 3; return memo('fgran' + k, () => { const W = [26, 30, 22][k], H = [42, 50, 34][k], P = Pix(W, H), cx = W >> 1, lag = [4, 5, 3][k], bas = H - 6, topp = 3, h = (bas - topp) / lag;
  P.rect(cx - 2, bas - 1, 4, 5, TRA[3]); P.rect(cx - 2, bas - 1, 1, 5, TRA[1]);
  for(let q = lag - 1; q >= 0; q--){ const y0 = Math.round(topp + q * h - (q ? 3 : 0)), y1 = Math.round(topp + (q + 1) * h); for(let y = y0; y < y1; y++){ const b = Math.max(1, Math.round((y - y0 + 1) / (y1 - y0) * (3 + (q + 1) * (cx - 4) / lag))); for(let x = -b; x <= b; x++){ const t = x / b, s = (y - y0) / (y1 - y0), sno = s < 0.62 + hash(x + 40, q, k) * 0.3 && t < 0.5;
        P.px(cx + x, y, y === y1 - 1 ? GRAN[4] : sno ? (t < -0.3 ? SNO[0] : t < 0.2 ? SNO[1] : SNO[2]) : t > 0.4 ? GRAN[3] : GRAN[2]); } } }
  P.kontur(); return klar(P, [cx, H - 2, 8, 2], true); }); }
export function snogubbe(){ return memo('snogubbe', () => { const P = Pix(20, 32), boll = (cy, r) => { for(let y = -r; y <= r; y++) for(let x = -r; x <= r; x++) if(x * x + y * y <= r * r + r * 0.6){ const l = -x * 0.6 - y * 0.8; P.px(10 + x, cy + y, l > r * 0.2 ? SNO[0] : l > -r * 0.4 ? SNO[1] : l > -r * 0.8 ? SNO[2] : SNO[3]); } };
  boll(23, 7); boll(12, 5); P.rect(5, 16, 10, 2, ROD[2]); P.rect(5, 16, 10, 1, ROD[1]); P.rect(12, 18, 2, 5, ROD[2]); P.rect(13, 18, 1, 5, ROD[3]);
  P.rect(6, 7, 9, 1, MINT[3]); P.rect(7, 3, 7, 4, MINT[2]); P.rect(7, 3, 7, 1, MINT[1]); P.rect(9, 1, 3, 2, SNO[0]); P.px(8, 11, MORK); P.px(12, 11, MORK); P.rect(10, 12, 4, 1, 0xf49444); P.px(10, 13, 0xc66434); P.px(10, 21, MORK); P.px(10, 25, MORK);
  P.linje(3, 20, 0, 16, TRA[3]); P.linje(17, 20, 19, 15, TRA[3]); P.kontur(); return klar(P, [10, 30, 7, 2], true); }); }
// Ett par skidor med stavar, nedstuckna i en liten snöhög
export function skidor(v){ const R = [ROD, BLA, GULD][((v | 0) % 3 + 3) % 3]; return memo('skidor' + R[2], () => { const P = Pix(18, 36);
  for(const x of [5, 9]){ P.rect(x, 3, 3, 29, R[2]); P.rect(x, 3, 1, 29, R[1]); P.rect(x + 2, 5, 1, 27, R[3]); P.rect(x + 1, 1, 2, 2, R[1]); P.rect(x, 12, 3, 2, GRADDE[1]); P.rect(x, 20, 3, 3, STAL[3]); }
  for(const x of [2, 15]){ P.rect(x, 9, 1, 23, STAL[2]); P.rect(x, 7, 1, 4, MORK); P.rect(x - 1, 28, 3, 1, STAL[3]); }
  for(let x = 1; x < 17; x++){ const h = 2 + Math.round(Math.sin((x - 1) / 15 * Math.PI) * 3); P.rect(x, 34 - h, 1, h, SNO[1]); P.px(x, 34 - h, SNO[0]); P.px(x, 33, SNO[2]); }
  P.kontur(); return klar(P, [9, 34, 7, 1], true); }); }

// ---------- operera själv (rapporten s6) ----------
// Magen under operationsduken. steg 0 = öppen ficka, 1 = söm, 2 = plåster. Punkterna i bildpunkter i scenen (150×96).
export const OPSTYGN = [[51, 47], [63, 51], [75, 52], [87, 51], [99, 47]], OPSAKER = [[55, 48], [76, 43], [95, 51]];
export function opScen(steg, sydda, plastrad){ return memo('ops' + steg + ',' + sydda + ',' + (plastrad ? 1 : 0), () => { const P = Pix(150, 96), H = HUD[1];
  P.rect(0, 0, 150, 96, MINT[2]); for(let y = 0; y < 96; y += 12) for(let x = 0; x < 150; x += 12) if(((x + y) / 12) & 1) P.rect(x, y, 12, 12, MINT[1]);
  for(let i = 0; i < 9; i++){ const x = 6 + i * 17; P.rect(x, 0, 1, 14 + (hash(i, 1, 2) * 8 | 0), MINT[3]); P.rect(x + 5, 80 + (hash(i, 2, 2) * 6 | 0), 1, 16, MINT[3]); }
  P.ellips(75, 49, 60, 41, MINT[3]); P.ellips(75, 48, 59, 40, GRADDE[1]); P.ellips(75, 49, 54, 36, GRADDE[2]); P.ellips(75, 50, 52, 34, H[2]); P.ellips(72, 46, 46, 28, H[1]); P.ellips(60, 34, 14, 6, H[0]); P.ellips(76, 53, 45, 27, H[2]); P.ellips(70, 46, 40, 22, H[1]);
  P.rect(74, 74, 3, 2, H[3]); P.px(75, 73, H[3]);
  if(steg === 0){ P.ellips(75, 48, 34, 15, H[3]); P.ellips(75, 48, 32, 13, ROSA[1]); P.ellips(75, 49, 31, 12, ROSA[3]); P.ellips(75, 51, 28, 9, ROSA[2]); }
  else { for(let x = 46; x <= 104; x++){ const y = Math.round(52 - Math.pow((x - 75) / 29, 2) * 6); P.px(x, y, H[3]); P.px(x, y + 1, ROSA[2]); }
    OPSTYGN.forEach(([x, y], i) => { if(i < sydda){ P.rect(x - 1, y - 4, 2, 10, BLA[3]); P.px(x - 1, y - 4, BLA[1]); P.rect(x - 2, y - 5, 4, 1, BLA[2]); P.rect(x - 2, y + 6, 4, 1, BLA[2]); } }); }
  if(plastrad){ P.rect(49, 42, 52, 16, 0xe8b888); P.rect(49, 42, 52, 1, 0xf6d4ac); P.rect(49, 57, 52, 1, 0xc08a5c); P.rect(48, 44, 1, 12, 0xe8b888); P.rect(101, 44, 1, 12, 0xc08a5c); P.rect(64, 44, 22, 12, 0xf6d4ac); for(const x of [53, 57, 91, 95]) for(const y of [46, 50, 54]) P.px(x, y, 0xc08a5c);
    P.px(70, 48, MORK); P.px(70, 49, MORK); P.px(79, 48, MORK); P.px(79, 49, MORK); P.rect(72, 52, 6, 1, MORK); P.px(71, 51, MORK); P.px(78, 51, MORK); }
  return P.canvas(); }); }
// leksakerna patienten har svalt
export function opSak(i){ return memo('opsak' + i, () => { const P = Pix(20, 20);
  if(i === 0){ P.ellips(9, 13, 7, 4, GULD[1]); P.ellips(9, 14, 6, 3, GULD[2]); P.ellips(13, 7, 4, 4, GULD[1]); P.rect(16, 7, 3, 2, 0xf28a3c); P.px(14, 6, MORK); P.rect(5, 12, 5, 2, GULD[3]); P.px(11, 5, GULD[0]); }
  else if(i === 1){ P.rect(3, 9, 14, 5, ROD[2]); P.rect(3, 9, 14, 1, ROD[1]); P.rect(6, 5, 8, 4, ROD[2]); P.rect(7, 6, 3, 3, BLA[0]); P.rect(11, 6, 2, 3, BLA[0]); P.ellips(6, 14, 2, 2, MORK); P.ellips(14, 14, 2, 2, MORK); P.px(6, 14, STAL[1]); P.px(14, 14, STAL[1]); P.rect(16, 10, 1, 2, GULD[0]); }
  else if(i === 2){ P.ellips(10, 8, 5, 6, GULD[1]); P.ellips(9, 7, 3, 3, GULD[0]); P.px(8, 5, 0xffffff); P.rect(8, 13, 5, 1, STAL[1]); P.rect(8, 14, 5, 1, STAL[3]); P.rect(8, 15, 5, 1, STAL[1]); P.rect(9, 16, 3, 1, STAL[3]); P.px(10, 9, 0xf28a3c); P.px(10, 10, 0xf28a3c); }
  else if(i === 3){ P.ellips(10, 10, 7, 7, BLA[2]); P.ellips(9, 9, 5, 5, BLA[1]); P.rect(3, 10, 14, 2, 0xffffff); P.px(7, 6, 0xffffff); }
  else { P.ellips(6, 10, 4, 4, GULD[2]); P.ellips(6, 10, 2, 2, ROSA[3]); P.rect(9, 9, 9, 2, GULD[2]); P.rect(9, 9, 9, 1, GULD[1]); P.rect(14, 11, 2, 3, GULD[2]); P.rect(17, 11, 1, 2, GULD[2]); }
  P.kontur(); return P.canvas(); }); }
