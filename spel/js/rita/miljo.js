// Miljön: gräset, gatan, golven, fasaden, rummen, bygget, träden, häcken och ambulansen.
import { Pix, PAL, mix, mul, hash, ton, memo, klar, skugg, block, mobel, klot, cyl, kors, platta, LINJE, MORK, MINT, GRADDE, ROD, VARD, GULD, STAL, GLAS, BLA, TRA, LJUSTRA, GRAS, LILA, ROSA, ORANGE, STEN, ASF } from './bas.js';
import { glyf } from './glyfer.js';
export const FASAD = 36;       // fasadens höjd ovanför golvet (bildpunkter)
export const KRON = 4;         // rummens väggkrön sticker upp så här mycket ovanför rummets övre kant
export const FRAMUPP = 6;      // den främre väggen börjar så här långt ovanför rummets nederkant

// ---------- marken utanför ----------
const tuva = (P, x, y, v) => { const T = [['.a.b', 'ac.b', 'cbcb'], ['a..', 'ab.', '.cb'], ['b.a.b', '.bab.', '.ccc.']][v % 3]; T.forEach((r, j) => { for(let i = 0; i < r.length; i++) if(r[i] !== '.') P.px(x + i, y + j, r[i] === 'a' ? GRAS[1] : r[i] === 'b' ? GRAS[3] : GRAS[4]); }); };
const blomma = (P, x, y, c, m) => { P.px(x + 1, y + 3, GRAS[3]); P.px(x + 1, y + 2, GRAS[3]); P.px(x, y + 1, c); P.px(x + 2, y + 1, c); P.px(x + 1, y, c); P.px(x + 1, y + 2, skugg(c, 0.2)); P.px(x + 1, y + 1, m); };
export function ute(x, y){ const v = (hash(x, y, 7) * 14) | 0; return memo('ute' + v, () => { const P = Pix(16, 16); P.rect(0, 0, 16, 16, GRAS[2]);
  const lj = mix(GRAS[2], GRAS[1], 0.45), mo = mix(GRAS[2], GRAS[3], 0.35);
  for(let i = 0; i < 5; i++){ const px = (hash(i, v, 21) * 12) | 0, py = (hash(i, v, 22) * 14) | 0, w = 2 + ((hash(i, v, 23) * 3) | 0), c = i % 2 ? lj : mo; P.rect(px, py, w, 1, c); P.rect(px + 1, py + 1, Math.max(1, w - 1), 1, c); }
  if(v < 9) tuva(P, 1 + ((hash(v, 1, 3) * 9) | 0), 2 + ((hash(v, 2, 3) * 9) | 0), v);
  if(v % 3 === 0) tuva(P, 9 - (v % 5), 10, v + 1);
  if(v === 9){ blomma(P, 3, 4, GRADDE[0], GULD[1]); blomma(P, 9, 9, GRADDE[0], GULD[1]); }
  if(v === 10){ blomma(P, 6, 3, ROSA[1], GULD[0]); tuva(P, 9, 10, 0); }
  if(v === 11){ blomma(P, 10, 6, GULD[1], ORANGE[2]); }
  if(v === 12){ P.rect(5, 8, 4, 2, STEN[2]); P.rect(5, 7, 3, 1, STEN[1]); P.px(5, 7, STEN[0]); P.rect(5, 10, 5, 1, GRAS[4]); }
  return P.canvas(); }); }
export function gata(typ, x, y){ const v = (hash(x, y, 3) * 4) | 0; return memo('gata' + typ + v, () => { const P = Pix(16, 16);
  if(typ === 'trottoar' || typ === 'matta'){
    for(let j = 0; j < 12; j++) for(let i = 0; i < 16; i++){ const m = i & 7, n = j % 6, q = hash((i >> 3) + v, (j / 6) | 0, 5); P.px(i, j, n === 5 || m === 7 ? STEN[2] : n === 0 || m === 0 ? STEN[0] : q < 0.3 ? mix(STEN[1], STEN[2], 0.25) : STEN[1]); }
    P.rect(0, 0, 16, 2, STEN[3], 0.35);                                                       // husets skugga
    P.rect(0, 12, 16, 1, STEN[0]); P.rect(0, 13, 16, 2, STEN[1]); P.rect(0, 15, 16, 1, STEN[4]); P.px(15, 13, STEN[3]); P.px(15, 14, STEN[3]);     // kantstenen
    if(v === 1){ P.px(3, 9, STEN[3]); P.px(4, 8, STEN[3]); } if(v === 2){ P.px(7, 5, GRAS[3]); P.px(8, 5, GRAS[2]); P.px(7, 4, GRAS[2]); }
    if(typ === 'matta'){ platta(P, 0, 0, 16, 10, [MINT[3], MINT[4], MINT[4]], MINT[3]); for(let j = 2; j < 8; j++) for(let i = 2; i < 14; i++) if((i + j) & 1) P.px(i, j, MINT[3]); kors(P, 5, 2, 6, [VARD[0], GRADDE[0], GRADDE[1], GRADDE[2], GRADDE[3]]); }
    return P.canvas(); }
  P.rect(0, 0, 16, 16, ASF[2]);
  for(let i = 0; i < 7; i++){ const px = (hash(i, v, 4) * 15) | 0, py = (hash(i, v, 5) * 15) | 0; P.px(px, py, i % 2 ? ASF[1] : ASF[3]); if(i % 3 === 0) P.px(px + 1, py, i % 2 ? ASF[1] : ASF[3]); }
  if(typ === 'kant' || typ === 'zebrakant'){ P.rect(0, 0, 16, 1, ASF[4]); P.rect(0, 1, 16, 1, ASF[3]); if(v === 3 && typ === 'kant'){ for(let i = 0; i < 4; i++) P.rect(4 + i * 2, 2, 1, 4, ASF[4]); P.ram(3, 2, 9, 4, STAL[4]); } }
  if(typ === 'linje'){ P.rect(3, 0, 10, 2, GRADDE[2]); P.rect(3, 0, 10, 1, GRADDE[1]); P.px(6, 1, ASF[1]); }
  if(typ === 'zebra' || typ === 'zebrakant') for(const i of [1, 9]){ const y0 = typ === 'zebrakant' ? 3 : 0; P.rect(i, y0, 5, 16 - y0, GRADDE[2]); P.rect(i, y0, 1, 16 - y0, GRADDE[1]); P.px(i + 3, 7 + v, ASF[1]); P.px(i + 2, 11 - v, ASF[1]); }
  if(typ === 'infart') for(const oy of [2, 9]) for(let i = 0; i < 4; i++){ P.rect(7 - i, oy + i, 2, 1, GULD[2]); P.rect(7 + i, oy + i, 2, 1, GULD[2]); }
  if(typ === 'gata' && v === 2){ P.px(4, 6, ASF[4]); P.px(5, 7, ASF[4]); P.px(6, 7, ASF[4]); P.px(7, 8, ASF[4]); P.px(8, 10, ASF[4]); P.px(8, 9, ASF[4]); }
  return P.canvas(); }); }

// ---------- golven: en färg per bildpunkt, så att mönstret löper obrutet mellan rutorna ----------
function golv(stil, R, R2, wx, wy){
  switch(stil){
    case 'slit': case 'planka': case 'blank': { const h = stil === 'slit' ? 8 : stil === 'planka' ? 8 : 4, rad = Math.floor(wy / h), n = wy % h, sx = wx + rad * 23, pid = sx >> 6, m = sx & 63, t = hash(rad, pid, 5);
      const bas = t < 0.33 ? mix(R[2], R[1], 0.3) : t > 0.7 ? mix(R[2], R[3], 0.22) : R[2];
      if(n === h - 1) return mix(R[2], R[3], 0.75); if(m === 63) return mix(R[2], R[3], 0.7); if(n === 0) return mix(bas, R[1], 0.55);
      if(m === 2 && (n === 2 || n === h - 3)) return R[3];
      if(h === 8){ const g = hash(rad, (sx + n * 7) >> 3, 9 + n); if(g < 0.16 && n > 1 && n < 7) return mix(bas, R[3], 0.3); if(g > 0.93) return mix(bas, R[1], 0.5); }
      if(stil === 'slit' && t < 0.3 && n > 2 && n < 6 && m > 20 && m < 26 + n) return mix(bas, R[3], 0.6);
      return bas; }
    case 'stav': { const cx = wx >> 3, cy = wy >> 3, lod = (cx + cy) & 1, a = lod ? wx & 7 : wy & 7, b = lod ? wy & 7 : wx & 7, s = a >> 2, t = hash(cx, cy, 3 + s);
      const bas = t < 0.4 ? mix(R[2], R[1], 0.35) : t > 0.75 ? mix(R[2], R[3], 0.2) : R[2]; if((a & 3) === 3 || b === 7) return mix(R[2], R[3], 0.55); return (a & 3) === 0 ? mix(bas, R[1], 0.5) : bas; }
    case 'kakel4': case 'kakel8': case 'kakel16': { const s = stil === 'kakel4' ? 4 : stil === 'kakel8' ? 8 : 16, m = wx % s, n = wy % s, t = hash((wx / s) | 0, (wy / s) | 0, 6);
      if(m === s - 1 || n === s - 1) return mix(R[2], R[3], 0.55); if(m === 0 || n === 0) return R[1];
      if(s > 4 && m + n > 3 && m + n < (s > 8 ? 7 : 5) && m < 5) return R[0];
      return t < 0.18 ? mix(R[2], R[3], 0.16) : t > 0.85 ? mix(R[2], R[1], 0.5) : R[2]; }
    case 'schack': { const a = ((wx >> 3) + (wy >> 3)) & 1, Q = a ? R2 : R, m = wx & 7, n = wy & 7; return m === 7 || n === 7 ? mix(Q[2], Q[3], 0.45) : m === 0 || n === 0 ? Q[1] : (m === 1 && n < 4) || (n === 1 && m < 4) ? mix(Q[2], Q[1], 0.5) : Q[2]; }
    case 'lino': case 'ruter': { if(stil === 'ruter'){ const dx = Math.min(wx & 15, 16 - (wx & 15)), dy = Math.min(wy & 15, 16 - (wy & 15)); if(dx + dy <= 2) return dx + dy === 2 ? R2[3] : R2[2]; }
      if(stil === 'lino'){ const m = wx & 31, n = wy & 31; if(m === 31 || n === 31) return mix(R[2], R[3], 0.4); if(m === 0 || n === 0) return mix(R[2], R[1], 0.8); const q = (m + n) & 31; if(q > 20 && q < 24 && m > 4 && m < 20) return mix(R[2], R[1], 0.45); }
      const t = hash(wx, wy, 4); return t < 0.03 ? mix(R[2], R[3], 0.3) : t > 0.975 ? R[1] : R[2]; }
    case 'marmor': case 'guld': { const m = wx & 15, n = wy & 15, X = wx >> 4, Y = wy >> 4;
      if(stil === 'guld'){ const dx = Math.min(m, 16 - m), dy = Math.min(n, 16 - n); if(dx + dy <= 3) return dx + dy === 3 ? GULD[3] : dx + dy === 2 ? GULD[1] : GULD[2]; }
      if(m === 15 || n === 15) return mix(R[2], R[3], 0.5); if(m === 0 || n === 0) return R[0];
      const f = (hash(X, Y, 2) * 14) | 0, d = (m * 2 + n + f + ((hash(m >> 2, Y + X, 8) * 3) | 0)) % 19; if(d === 0) return mix(R[2], R[3], 0.45); if(d === 1) return mix(R[2], R[3], 0.18); if(d === 9 && hash(X, Y, 3) < 0.5) return R[1];
      return hash(X, Y, 12) < 0.4 ? mix(R[2], R[1], 0.4) : R[2]; }
    case 'matta': { const m = wx & 7, n = wy & 7, d = Math.abs(m - 3.5) + Math.abs(n - 3.5); return d < 1.5 ? R[1] : ((wx + wy) & 1) ? mix(R[2], R[3], 0.16) : R[2]; }
    case 'pussel': { const cx = wx >> 4, cy = wy >> 4, m = wx & 15, n = wy & 15, F = [ton(0xf9b8b8), ton(0xa8d4f4), ton(0xfbdf90), ton(0xb4e2b0)];
      let kx = cx, ky = cy; if(m > 13 && Math.abs(n - 7.5) < 2.6) kx++; if(n > 13 && Math.abs(m - 7.5) < 2.6) ky++;
      const Q = F[((kx & 1) + 2 * (ky & 1)) & 3]; if((m === 15 && kx === cx) || (n === 15 && ky === cy) || (m === 13 && kx !== cx && 0)) return mix(Q[2], Q[3], 0.5); if((kx !== cx && Math.abs(n - 7.5) > 1.6 && m > 13) || (ky !== cy && Math.abs(m - 7.5) > 1.6 && n > 13)) return Q[1];
      return m === 0 || n === 0 ? Q[1] : Q[2]; }
    default: { const t = hash(wx, wy, 8); return t < 0.05 ? ASF[1] : t < 0.11 ? ASF[3] : ASF[2]; }
  }
}
const KORR = [['slit', 0x9a6844], ['planka', 0xb67c4c], ['planka', 0xcf9c62], ['stav', 0xd8a86a], ['lino', 0xcfdcc6], ['ruter', 0xd3dfd0], ['kakel16', 0xccdadc], ['schack', 0xeee6d2], ['marmor', 0xe0dade], ['guld', 0xeae4e0], ['planka', 0xc88e58], ['stav', 0xc4905c], ['slit', 0xb98a62]];   // 10–12 = fjällen
export function korridor(x, y, niva){ const n = Math.max(0, Math.min(12, niva | 0)), mx = x & 7, my = y & 3; return memo('korr' + n + ',' + mx + ',' + my, () => {
  const P = Pix(16, 16), R = ton(KORR[n][1]), R2 = n === 7 ? ton(0x9fcdb8) : MINT;
  for(let j = 0; j < 16; j++) for(let i = 0; i < 16; i++) P.px(i, j, golv(KORR[n][0], R, R2, mx * 16 + i, my * 16 + j));
  return P.canvas(); }); }

// ---------- fasaden ----------
const PUTS = [0, 0, 0, 0, 0xf4d9a4, 0xf7e2b6, 0xd2e8da, 0xfae8cc, 0xf2ebe4, 0xfaf4ea], TEGEL = [0xa65644, 0xbb5c48, 0xc96650, 0xd6765a];
const TIMMER = [0xa8683e, 0xbd8048, 0x8e6a58];
function fasad(n, x, y){
  if(n > 9){ const R = ton(TIMMER[n - 10]), rad = Math.floor(y / 6), m = ((y % 6) + 6) % 6, t = hash(rad, (x + rad * 7) >> 3, 13);   // runda timmerstockar
    if(m === 5) return R[4]; if(m === 0) return R[1]; if(m === 1 && t > 0.35) return R[1]; if(m === 4) return R[3]; return t < 0.16 && (x & 7) > 1 && m === 3 ? R[3] : R[2]; }
  if(n < 4){ const R = ton(TEGEL[n]), rad = y >> 2, sx = x + (rad & 1) * 4, t = hash(rad, sx >> 3, 11), fog = n < 2 ? mix(R[3], R[4], 0.35) : mix(R[2], 0xf0dcc4, 0.55);
    if((y & 3) === 3 || (sx & 7) === 7) return fog; if(n === 0 && t < 0.1) return R[4];
    const c = t < 0.22 ? mix(R[2], R[3], 0.6) : t > 0.8 ? mix(R[2], R[1], 0.4) : R[2]; return (y & 3) === 0 ? mix(c, R[1], 0.55) : c; }
  const R = ton(PUTS[n]); if(n < 8){ if(y % 9 === 8) return mix(R[2], R[3], 0.4); if(y % 9 === 0) return R[1]; return hash(x >> 1, y, 5) < 0.02 ? mix(R[2], R[3], 0.3) : R[2]; }
  const m = (x + ((y / 9) | 0) * 8) & 15; if(m === 15 || y % 9 === 8) return mix(R[2], R[3], 0.5); if(m === 0 || y % 9 === 0) return R[0]; return (x * 2 + y + ((hash(x >> 4, (y / 9) | 0, 2) * 9) | 0)) % 21 === 0 ? mix(R[2], R[3], 0.3) : R[2]; }
const TAKT = n => n > 9 ? ton(0x6c7488) : n < 2 ? ton(0x7c6e78) : n < 4 ? ton(0x8f5a54) : n < 8 ? MINT : ton(0x5f86ac);
const MURT = n => n > 9 ? ton(TIMMER[n - 10]) : n < 4 ? ton(TEGEL[n]) : ton(PUTS[n]);
// fasadens fönster 12×15 med karm, spröjs, gardin och (från nivå 3) blomlåda
function fonster(P, x, y, n, k){ const K = n < 1 ? TRA : GRADDE;
  P.rect(x - 1, y - 1, 14, 1, n >= 8 ? GULD[2] : n < 4 ? STEN[1] : K[0]); block(P, x, y, 12, 14, [K[0], K[0], K[1], K[3], K[4]]);
  P.rect(x + 1, y + 1, 10, 12, GLAS[3]); for(let j = 0; j < 12; j++) for(let i = 0; i < 10; i++){ const d = i + j; P.px(x + 1 + i, y + 1 + j, j === 0 ? GLAS[4] : d > 5 && d < 9 ? GLAS[1] : d === 11 ? GLAS[1] : GLAS[2]); }
  if(k % 3 === 0){ P.rect(x + 1, y + 2, 2, 8, GRADDE[1]); P.rect(x + 9, y + 2, 2, 8, GRADDE[1]); P.rect(x + 3, y + 2, 1, 5, GRADDE[2]); P.rect(x + 8, y + 2, 1, 5, GRADDE[2]); }
  if(k % 3 === 1){ for(let j = 2; j < 7; j += 2) P.rect(x + 1, y + j, 10, 1, GRADDE[1]); }
  if(k % 3 === 2){ P.rect(x + 2, y + 9, 3, 4, ORANGE[3]); P.ellips(x + 3, y + 8, 2, 2, GRAS[3]); P.px(x + 3, y + 7, GRAS[1]); }
  P.rect(x + 5, y + 1, 2, 12, K[1]); P.rect(x + 6, y + 1, 1, 12, K[3]); P.rect(x + 1, y + 6, 10, 1, K[1]); P.rect(x + 1, y + 7, 10, 1, GLAS[4]); P.rect(x + 5, y + 6, 2, 2, K[1]);
  P.rect(x - 1, y + 14, 14, 1, STEN[0]); P.rect(x - 1, y + 15, 14, 1, STEN[3]);
  if(n >= 3){ P.rect(x, y + 13, 12, 3, TRA[2]); P.rect(x, y + 13, 12, 1, TRA[1]); P.rect(x, y + 15, 12, 1, TRA[3]); const F = [[ROD, GULD], [ROSA, GRADDE], [LILA, GULD]][k % 3]; for(let i = 0; i < 6; i++){ P.px(x + i * 2, y + 12, GRAS[3]); P.px(x + 1 + i * 2, y + 12, GRAS[1]); P.px(x + i * 2 + (i & 1), y + 11, F[i & 1][1]); P.px(x + i * 2 + (i & 1), y + 12, F[i & 1][2]); } } }
function skylt(P, mx, n){ const k = n >= 8 ? GULD : n >= 2 ? MINT : TRA;
  P.rect(mx - 13, 8, 27, 21, skugg(0x6a4a4c, 0.3), 0.35); platta(P, mx - 14, 6, 28, 22, [k[1], k[2], k[3]], k[4], 2); platta(P, mx - 12, 8, 24, 18, [GRADDE[0], GRADDE[0], GRADDE[2]], k[3], 1);
  kors(P, mx - 7, 10, 14); P.px(mx - 11, 9, 0xffffff);
  if(n >= 4) for(const lx of [mx - 20, mx + 17]){ P.rect(lx, 12, 3, 1, MORK); P.rect(lx, 13, 3, 5, GULD[1]); P.rect(lx, 13, 1, 5, GULD[0]); P.rect(lx + 2, 14, 1, 4, GULD[2]); P.rect(lx, 18, 3, 1, MORK); P.rect(lx + 1, 10, 1, 2, MORK); P.rect(lx - 1, 19, 5, 3, 0xfff0a8, 0.3); } }
export function ytterVagg(fb, fh, niva){ const v = Math.max(0, Math.min(12, niva | 0)), n = v > 9 ? 4 : v; return memo('yv' + fb + ',' + fh + ',' + v, () => {
  const W = fb * 16 + 8, H = fh * 16 + 4 + FASAD, P = Pix(W, H), mitt = W >> 1, T = TAKT(v), so = n < 8 ? ton(n < 2 ? 0x8a8078 : 0xb4a89c) : ton(0xcfc6c0);
  for(let y = 6; y < FASAD - 6; y++) for(let x = 0; x < W; x++){ const c = fasad(v, x, y - 6); P.px(x, y, y < 8 ? skugg(c, 0.42) : y < 9 ? skugg(c, 0.2) : c); }
  // takfoten med takpannor
  for(let x = 0; x < W; x++){ const m = x & 7; P.px(x, 0, T[1]); P.px(x, 1, m === 7 ? T[3] : T[2]); P.px(x, 2, m === 7 ? T[4] : m === 0 ? T[1] : T[2]); P.px(x, 3, m === 7 || m === 0 ? T[4] : T[3]); if(m !== 7 && m !== 0) P.px(x, 4, T[4]); else P.px(x, 4, skugg(fasad(v, x, 0), 0.5)); P.px(x, 5, skugg(fasad(v, x, 0), 0.5)); }
  if(n >= 8) for(let x = 3; x < W; x += 8) P.px(x, 2, GULD[1]);
  // sockeln
  for(let x = 0; x < W; x++){ const m = (x + 4) & 15; for(let y = 0; y < 5; y++) P.px(x, FASAD - 6 + y, y === 0 ? so[0] : m === 15 ? so[4] : y === 4 ? so[3] : m === 0 ? so[1] : so[2]); P.px(x, FASAD - 1, so[4]); }
  // pilastrar
  if(n >= 5) for(const px of [0, W - 5]){ const pr = n >= 8 ? GRADDE : STEN; cyl(P, px, 6, 5, FASAD - 12, [pr[0], pr[0], pr[1], pr[2], pr[3]]); P.rect(px, 6, 5, 2, n >= 8 ? GULD[2] : pr[0]); P.rect(px, FASAD - 8, 5, 2, n >= 8 ? GULD[3] : pr[2]); }
  const kvar = mitt - 24, ant = Math.max(1, Math.floor((kvar - 4) / 20)), mel = (kvar - ant * 12) / (ant + 1);
  for(let i = 0; i < ant; i++){ const x = Math.round(mel + i * (12 + mel)); fonster(P, x, 11, n, i); fonster(P, W - x - 12, 11, n, i + 1); }
  if(v > 9){ const K = ton(TIMMER[v - 10]); for(let y = 6; y < FASAD - 6; y += 6) for(const px of [0, W - 6]){ P.rect(px, y, 6, 5, K[1]); P.rect(px + 1, y + 1, 4, 3, K[0]); P.rect(px + 2, y + 2, 2, 1, K[2]); P.rect(px, y + 5, 6, 1, K[4]); } }
  skylt(P, mitt, n);
  if(n === 0) for(const [x, y] of [[18, 9], [19, 10], [19, 11], [20, 12], [19, 13], [21, 13], [22, 14], [19, 14], [18, 15]]) P.px(W - x, y, ton(TEGEL[0])[4]);
  if(n < 3){ P.rect(3, 8, 2, FASAD - 14, STAL[3]); P.rect(3, 8, 1, FASAD - 14, STAL[2]); for(const y of [12, 22]) P.rect(2, y, 4, 1, STAL[4]); }          // stuprör
  if(n >= 6) for(const x of [7, W - 10]){ for(let j = 0; j < 14; j++){ const w = 2 + ((hash(j, x, 1) * 3) | 0); P.rect(x - (j & 1), FASAD - 7 - j, w, 1, GRAS[j % 3 ? 3 : 2]); if(j % 4 === 1) P.px(x + (j % 3), FASAD - 7 - j, GRAS[1]); } }   // murgröna
  // sidoväggarna och skuggan de och fasaden ger på golvet
  const S = MURT(v); for(let y = FASAD; y < H; y++) for(let i = 0; i < 4; i++){ const fog = n < 4 ? (y + (i > 1 ? 3 : 0)) % 6 === 5 : y % 16 === 15; const c = fog ? S[3] : [S[0], S[1], S[2], S[4]][i]; P.px(i, y, c); P.px(W - 4 + i, y, fog ? S[3] : [S[4], S[1], S[2], S[3]][i]); }
  P.kontur();
  for(let x = 4; x < W - 4; x++) for(let y = 0; y < 5; y++) P.px(x, FASAD + y, 0x352450, [0.42, 0.34, 0.26, 0.16, 0.08][y]);
  for(let y = FASAD + 5; y < H; y++){ P.px(4, y, 0x352450, 0.26); P.px(5, y, 0x352450, 0.14); }
  return P.canvas(); }); }
export function ytterFram(fb, niva, ex = fb >> 1){ const v = Math.max(0, Math.min(12, niva | 0)), n = v > 9 ? 4 : v; return memo('yf' + fb + ',' + v + ',' + ex, () => {
  const W = fb * 16 + 8, P = Pix(W, 10), S = MURT(v), x0 = 4 + ex * 16, so = n < 2 ? ton(0x8a8078) : STEN, D = n >= 8 ? GULD : STAL;
  for(let x = 0; x < W; x++){ if(x >= x0 && x < x0 + 16) continue; P.px(x, 0, S[0]); P.px(x, 1, S[1]); P.px(x, 2, S[4]); for(let y = 3; y < 8; y++) P.px(x, y, y === 3 ? skugg(fasad(v, x, 0), 0.25) : fasad(v, x, y - 3)); P.px(x, 7, so[2]); P.px(x, 8, (x & 15) === 15 ? so[4] : so[3]); }
  for(const px of [x0, x0 + 13]){ P.rect(px, 0, 3, 9, D[2]); P.rect(px, 0, 1, 9, D[1]); P.rect(px + 2, 0, 1, 9, D[3]); P.px(px, 0, D[0]); }
  for(const [px, v] of [[x0 + 3, 0], [x0 + 11, 1]]){ P.rect(px, 1, 2, 8, GLAS[2]); P.px(px + v, 1, GLAS[0]); P.px(px, 3, GLAS[1]); P.px(px + 1, 5, GLAS[1]); P.rect(px, 8, 2, 1, D[4]); }
  P.kontur(); return P.canvas(); }); }

// ---------- rummen ----------
// [väggmönster, väggfärg, bröstpanel/list, golvmönster, golvfärg, andra golvfärgen, dekor vänster, dekor höger]
const RUMSTIL = {
  reception:   ['panel', 0xf8dfae, 0x74bfa0, 'kakel16', 0xf2e2c2, 0, 'klocka', 'fonster'],
  vantrum:     ['rand', 0xf6dc98, 0xbd7c44, 'planka', 0xdcaa68, 0, 'tavla', 'fonster'],
  unders:      ['kakel', 0x9fd9c0, 0x4c8f7c, 'lino', 0xf0e6d2, 0, 'a:hjarta', 'lampa'],
  apotek:      ['panel', 0xdcefc0, 0xf4ead0, 'schack', 0xf8f0dc, 0xa4d8bc, 'hyllrad', 'hyllrad'],
  wc:          ['kakel', 0xa9d9f0, 0x3562b4, 'kakel4', 0xdceaf0, 0, 'spegel', 'spegel'],
  labb:        ['kakel', 0xcdc2ee, 0x7048a4, 'lino', 0xe4dcf0, 0, 'a:sjuk_prickar', 'klocka'],
  rontgen:     ['bly', 0x7f8cab, 0, 'kakel8', 0xa7aec6, 0, 'rtg', 'varning'],
  gips:        ['panel', 0xf4cf9a, 0xfdf0d6, 'lino', 0xeed8b2, 0, 'a:sjuk_ben', 'klocka'],
  tand:        ['kakel', 0x94dcd8, 0x34719f, 'schack', 0xfbf6ec, 0x9fdcdc, 'a:rum_tand', 'lampa'],
  cafe:        ['panel', 0xf6dba4, 0x9a5c3a, 'planka', 0xa86c40, 0, 'meny', 'fonster'],
  barn:        ['prick', 0xfdea9c, 0x74bfa0, 'pussel', 0, 0, 'a:sjuk_regnbage', 'fonster'],
  vardsal:     ['panel', 0xbfe4dc, 0xf6ecd6, 'lino', 0xf0e4c6, 0, 'fonster', 'fonster'],
  akut:        ['rodrand', 0xfaeedc, 0xdd4b46, 'kakel8', 0xeee0cc, 0, 'klocka', 'a:utrop'],
  ambulans:    ['port', 0xb2bcc8, 0, 'betong', 0, 0, '', ''],
  operation:   ['kakel', 0x78c4a8, 0x32685f, 'kakel8', 0xb2dcc8, 0, 'klocka', 'a:hjarta'],
  personalrum: ['rand', 0xf4bc8c, 0x9a5c3a, 'stav', 0xcc9258, 0, 'anslag', 'fonster'],
  ogon:        ['panel', 0xcbbbee, 0xf6ecd6, 'matta', 0xb39ad8, 0, 'a:rum_ogon', 'lampa'],
  skanner:     ['bly', 0xd6e4f2, 0x4f8ae0, 'kakel16', 0xdfe9f2, 0, 'varning', 'klocka'],
  bb:          ['hjartan', 0xffdcdc, 0xfff4de, 'planka', 0xf2cf9c, 0, 'a:bebis', 'fonster'],
};
const TEMAF = { bla: [0x8cc4ec, 0x4f8ae0, 0xd6e8f4, 0x94c0e4], sol: [0xffd870, 0xf49444, 0xfdeab0, 0xf8d078], skog: [0x92c878, 0x8a5c3a, 0xdccd98, 0xb4c886], godis: [0xffaed2, 0xb27cdc, 0xffe2ee, 0xfcbcdc] };
function rumstil(typ, tema){ const s = RUMSTIL[typ] || RUMSTIL.unders, T = TEMAF[tema]; let v = s[1], v2 = s[2] || mul(s[1], 0.7), g = s[4] || 0xf0e4d0, g2 = s[5] || 0x9ccfb4;
  if(T){ v = mix(v, T[0], 0.8); v2 = mix(v2, T[1], 0.7); g = mix(g, T[2], 0.75); g2 = mix(g2, T[3], 0.8); }
  return { vm: s[0], V: ton(v), V2: ton(v2), gm: s[3], G: ton(g), G2: ton(g2), d1: s[6], d2: s[7] }; }
// väggens yta: y 0–13
function vagg(S, x, y){ const R = S.V, L = S.V2;
  switch(S.vm){
    case 'kakel': if(y === 9) return L[1]; if(y === 10) return L[2]; { const yy = y > 10 ? y - 11 : y, m = x & 3, n = yy % 3; return m === 3 || n === 2 ? mix(R[2], R[3], 0.5) : m === 0 && n === 0 ? R[0] : hash(x >> 2, y > 10 ? 9 : (yy / 3) | 0, 4) < 0.2 ? R[1] : R[2]; }
    case 'bly': { const m = x & 15; if(y >= 11) return ((x + y) & 7) < 4 ? GULD[2] : MORK; if(y === 10) return R[4]; if((m === 3 || m === 12) && (y === 2 || y === 7)) return R[4]; if((m === 3 || m === 12) && (y === 1 || y === 6)) return R[0]; return m === 0 ? R[1] : m === 15 ? R[3] : R[2]; }
    case 'port': { const m = x % 32; if(m < 2 || m > 29) return y < 1 ? STEN[1] : m === 0 || m === 30 ? STEN[1] : STEN[3]; const n = y % 4; if(y > 2 && y < 6 && m > 6 && m < 26 && m % 7 !== 5) return y === 3 ? GLAS[1] : GLAS[2]; return n === 0 ? STAL[1] : n === 3 ? STAL[3] : STAL[2]; }
    case 'prick': { const rad = (y / 4) | 0, sx = x + (rad & 1) * 4, m = sx & 7, n = y % 4; if(y === 12) return L[1]; if(y > 12) return L[2]; if((m === 2 || m === 3) && (n === 1 || n === 2)) return [ROD, BLA, MINT, ORANGE][((sx >> 3) + rad) & 3][n === 1 && m === 2 ? 1 : 2]; return R[2]; }
    case 'hjartan': { if(y === 10) return L[0]; if(y > 10) return y === 13 ? L[3] : (x & 7) === 7 ? L[3] : L[2]; const rad = (y / 5) | 0, sx = (x + (rad & 1) * 5) % 10, sy = y % 5; if((sy === 1 && (sx === 2 || sx === 4)) || (sy === 2 && sx >= 2 && sx <= 4) || (sy === 3 && sx === 3)) return ROSA[2]; return R[2]; }
    case 'rodrand': return y === 6 ? L[1] : y === 7 || y === 8 ? L[2] : y === 9 ? L[3] : y > 9 && (x & 7) === 7 ? R[3] : R[2];
    case 'rand': if(y === 9) return L[1]; if(y === 10) return L[3]; if(y > 10) return (x & 7) === 7 ? L[3] : (x & 7) === 0 ? L[1] : L[2]; { const m = x & 7; return m < 3 ? R[1] : m === 3 ? mix(R[2], R[3], 0.25) : R[2]; }
    default: if(y === 7) return L[0]; if(y === 8) return L[3]; if(y > 8){ const m = x & 7; return y === 13 ? L[3] : m === 7 ? L[3] : m === 0 ? L[1] : L[2]; } return y === 6 ? mix(R[2], R[3], 0.35) : hash(x, y, 7) < 0.03 ? R[1] : R[2];
  } }
const VY = KRON + 0;             // väggytans överkant i rumsbilden (krönet ligger ovanför)
function dekor(P, namn, cx, S){ if(!namn) return; const y = VY + 1;
  if(namn === 'fonster'){ P.rect(cx - 7, y - 1, 14, 12, LINJE); block(P, cx - 6, y, 12, 10, [GRADDE[0], GRADDE[0], GRADDE[1], GRADDE[3], GRADDE[3]]); P.rect(cx - 5, y + 1, 10, 8, 0x9fdcf6); P.rect(cx - 5, y + 1, 10, 2, 0x7cc4ec); P.rect(cx + 1, y + 3, 3, 1, 0xffffff); P.rect(cx, y + 4, 3, 1, 0xffffff); P.ellips(cx - 3, y + 8, 2, 1, GRAS[1]); P.rect(cx - 5, y + 7, 10, 2, GRAS[2]); P.rect(cx - 1, y + 6, 4, 1, GRAS[1]); P.rect(cx - 5, y + 8, 10, 1, GRAS[3]);
    P.rect(cx - 1, y + 1, 1, 8, GRADDE[1]); P.rect(cx - 5, y + 4, 10, 1, GRADDE[1]); const G = S.vm === 'rand' ? ORANGE : S.vm === 'prick' ? BLA : S.vm === 'hjartan' ? ROSA : ROD; for(const [a, b] of [[-5, 0], [3, 1]]){ P.rect(cx + a, y + 1, 2, 7, G[2]); P.rect(cx + a + b, y + 1, 1, 7, G[1]); P.px(cx + a + 1 - b, y + 7, G[3]); } P.rect(cx - 6, y, 12, 1, TRA[2]); P.rect(cx - 7, y + 10, 14, 1, GRADDE[1]); P.rect(cx - 7, y + 11, 14, 1, GRADDE[4]); return; }
  if(namn === 'klocka'){ P.ellips(cx, y + 5, 5, 5, LINJE); P.ellips(cx, y + 5, 4, 4, S.V2[2] === GRADDE[2] ? TRA[2] : TRA[2]); P.px(cx - 3, y + 3, TRA[1]); P.ellips(cx, y + 5, 3, 3, GRADDE[0]); P.px(cx, y + 3, MORK); P.px(cx, y + 4, MORK); P.px(cx, y + 5, MORK); P.px(cx + 1, y + 5, ROD[2]); P.px(cx + 2, y + 6, ROD[2]); P.px(cx, y + 8, GRADDE[3]); P.px(cx - 3, y + 5, GRADDE[3]); return; }
  if(namn === 'lampa'){ P.rect(cx - 6, y + 2, 2, 7, STAL[3]); P.rect(cx - 6, y + 2, 1, 7, STAL[1]); P.rect(cx - 4, y + 5, 3, 1, STAL[4]); P.rect(cx - 2, y + 2, 1, 4, STAL[4]); P.rect(cx - 2, y - 1, 8, 7, LINJE); P.rect(cx - 1, y, 6, 5, GULD[1]); P.rect(cx - 1, y, 6, 1, GULD[0]); P.rect(cx + 4, y + 1, 1, 4, GULD[3]); P.rect(cx - 1, y + 5, 6, 1, 0xfff7bc); for(let j = 0; j < 5; j++) P.rect(cx - 2 - (j >> 1), y + 6 + j, 8 + (j >> 1) * 2, 1, 0xfff7bc, 0.45 - j * 0.08); return; }
  if(namn === 'tavla'){ P.rect(cx - 8, y, 15, 11, LINJE); block(P, cx - 7, y + 1, 13, 9, GULD); P.rect(cx - 6, y + 2, 11, 7, 0xffc890); P.rect(cx - 6, y + 2, 11, 2, 0xffa888); P.ellips(cx + 1, y + 4, 1, 1, GULD[0]); P.rect(cx - 6, y + 6, 11, 3, BLA[2]); P.rect(cx - 6, y + 6, 11, 1, BLA[1]); P.rect(cx - 4, y + 5, 4, 1, GRADDE[0]); P.px(cx - 3, y + 4, GRADDE[0]); P.px(cx - 3, y + 3, GRADDE[0]); P.rect(cx - 4, y + 6, 4, 1, ROD[2]); P.rect(cx, y + 7, 3, 1, GULD[1]); return; }
  if(namn === 'spegel'){ P.rect(cx - 6, y, 12, 11, LINJE); block(P, cx - 5, y + 1, 10, 9, STAL); for(let j = 0; j < 7; j++) for(let i = 0; i < 8; i++){ const d = i + j; P.px(cx - 4 + i, y + 2 + j, d > 4 && d < 8 ? GLAS[0] : d === 9 ? GLAS[0] : j > 4 ? GLAS[2] : GLAS[1]); } return; }
  if(namn === 'hyllrad'){ P.rect(cx - 9, y + 7, 18, 1, TRA[1]); P.rect(cx - 9, y + 8, 18, 1, TRA[3]); P.rect(cx - 9, y + 9, 18, 1, MORK, 0.25); for(const x of [cx - 8, cx + 7]) P.rect(x, y + 9, 1, 2, TRA[3]);
    [[ROD, 4], [GRADDE, 5], [BLA, 3], [GULD, 5], [MINT, 4], [LILA, 3]].forEach(([C, h], k) => { const x = cx - 9 + k * 3; P.rect(x, y + 7 - h, 2, h, C[2]); P.rect(x, y + 7 - h, 1, h, C[1]); P.rect(x, y + 6 - h, 2, 1, MORK); if(h > 3) P.rect(x, y + 5, 2, 1, C === GRADDE ? ROD[2] : GRADDE[0]); }); return; }
  if(namn === 'rtg'){ P.rect(cx - 7, y, 14, 12, MORK); P.rect(cx - 6, y + 1, 12, 10, 0x2a4c74); P.rect(cx - 6, y + 1, 12, 1, 0x5f94c4); glyf(P, 'sjuk_ben', cx - 5, y + 1, 0xd2f2fa); return; }
  if(namn === 'varning'){ P.rect(cx - 5, y, 10, 9, MORK); P.rect(cx - 4, y + 1, 8, 7, GULD[1]); P.rect(cx - 4, y + 7, 8, 1, GULD[3]); P.rect(cx - 1, y + 2, 2, 3, MORK); P.rect(cx - 1, y + 6, 2, 1, MORK); return; }
  if(namn === 'meny'){ P.rect(cx - 8, y, 15, 12, LINJE); block(P, cx - 7, y + 1, 13, 10, TRA); P.rect(cx - 6, y + 2, 11, 8, 0x34524c); for(let k = 0; k < 3; k++){ P.rect(cx - 5, y + 3 + k * 2, 4 + (k % 2) * 2, 1, GRADDE[1]); P.rect(cx + 2, y + 3 + k * 2, 2, 1, GULD[1]); } P.px(cx - 5, y + 9, ROSA[1]); P.px(cx - 3, y + 9, MINT[1]); return; }
  if(namn === 'anslag'){ P.rect(cx - 8, y, 15, 12, LINJE); block(P, cx - 7, y + 1, 13, 10, TRA); P.rect(cx - 6, y + 2, 11, 8, 0xe2b074); P.rect(cx - 5, y + 3, 4, 4, GRADDE[0]); P.rect(cx - 5, y + 6, 4, 1, GRADDE[2]); P.rect(cx, y + 3, 4, 3, GULD[1]); P.rect(cx - 4, y + 8, 4, 1, MINT[1]); P.rect(cx + 1, y + 7, 3, 2, ROSA[1]); P.px(cx - 4, y + 3, ROD[2]); P.px(cx + 1, y + 3, BLA[2]); return; }
  if(namn.startsWith('a:')){ P.rect(cx - 7, y - 1, 14, 13, LINJE); P.rect(cx - 6, y, 12, 11, GRADDE[0]); P.rect(cx - 6, y + 10, 12, 1, GRADDE[2]); P.rect(cx + 5, y, 1, 11, GRADDE[2]); glyf(P, namn.slice(2), cx - 5, y); P.px(cx - 6, y, STAL[3]); P.px(cx + 5, y, STAL[3]); } }
const KR = [0xfffaf0, 0xf4e6ce, 0xdcc6aa];                  // väggkrönet: ljus puts, så att planlösningen läses på en gång
// Rummet: canvas (b*16) × (h*16 + KRON), ritas KRON bildpunkter ovanför rummets övre kant
export function rumBak(typ, b, h, tema, niva){ const n = niva | 0; return memo('rb' + typ + b + ',' + h + tema + (n >= 8 ? 2 : n >= 4 ? 1 : 0), () => {
  const W = b * 16, H = h * 16 + KRON, P = Pix(W, H), S = rumstil(typ, tema), G0 = KRON + 16;
  for(let y = G0; y < H; y++) for(let x = 0; x < W; x++) P.px(x, y, golv(S.gm, S.G, S.G2, x, y - G0));
  if(typ === 'ambulans'){ for(let x = 5; x < W - 5; x++) for(const y of [G0 + 5, H - 9]) if((x >> 2) & 1) P.rect(x, y, 1, 2, GULD[2]); for(let y = G0 + 5; y < H - 8; y++) for(const x of [5, W - 7]) if((y >> 2) & 1) P.rect(x, y, 2, 1, GULD[2]);
    P.ellips(W >> 1, G0 + 24, 12, 11, mix(ASF[2], GRADDE[1], 0.55)); P.ellips(W >> 1, G0 + 24, 10, 9, ASF[2]); kors(P, (W >> 1) - 6, G0 + 18, 13, VARD.map(c => mix(c, ASF[2], 0.2))); }
  if(typ === 'operation'){ const cy = G0 + ((H - G0) >> 1), R = ton(0x98cdb6); for(let y = G0; y < H; y++) for(let x = 0; x < W; x++){ const d = Math.hypot((x - W / 2) / (W / 2 - 7), (y - cy) / ((H - G0) / 2 - 5)); if(d < 1 && d > 0.93) P.px(x, y, R[4]); else if(d <= 0.93 && d > 0.86) P.px(x, y, R[1]); } }
  if(typ === 'bb' || typ === 'personalrum' || typ === 'vantrum'){ const M = typ === 'bb' ? ROSA : typ === 'vantrum' ? MINT : BLA, mx = W >> 1, my = G0 + ((H - G0) >> 1) + 2, rx = Math.min(24, (W >> 1) - 8), ry = Math.min(12, ((H - G0) >> 1) - 6);
    if(ry > 5){ P.ellips(mx, my + 1, rx, ry, skugg(S.G[3], 0.3)); P.ellips(mx, my, rx, ry, M[3]); P.ellips(mx, my, rx - 1, ry - 1, M[2]); P.ellips(mx, my, rx - 3, ry - 3, M[1]); P.ellips(mx, my, rx - 4, ry - 4, M[2]); } }
  // ljuset genom fönstren och väggarnas skugga på golvet
  const fon = [b >= 3 && S.d1 === 'fonster' ? 10 : -1, b >= 3 && S.d2 === 'fonster' ? W - 10 : -1];
  for(const fx of fon) if(fx > 0) for(let y = 4; y < 20; y++) for(let i = 0; i < 12; i++){ const x = fx - 4 + i + (y >> 1); if(x < 2 || x > W - 3 || G0 + y > H - 7 || i === 5 || i === 6 && y & 1) continue; P.px(x, G0 + y, 0xfff4b8, 0.34); }
  for(let x = 0; x < W; x++) for(let y = 0; y < 5; y++) P.px(x, G0 + y, 0x352450, [0.36, 0.28, 0.19, 0.1, 0.05][y]);
  for(let y = G0; y < H; y++){ P.px(2, y, 0x352450, 0.26); P.px(3, y, 0x352450, 0.15); P.px(4, y, 0x352450, 0.07); }
  // bakväggen: krön, yta och golvlist
  const list = n >= 8 ? GULD : n >= 4 ? GRADDE : TRA;
  for(let x = 0; x < W; x++){ P.px(x, 0, LINJE); P.px(x, 1, KR[0]); P.px(x, 2, KR[1]); P.px(x, 3, LINJE); for(let y = 0; y < 14; y++){ const c = vagg(S, x, y); P.px(x, VY + y, y === 0 ? skugg(c, 0.32) : y === 1 ? skugg(c, 0.14) : c); } P.px(x, VY + 14, list[1]); P.px(x, VY + 15, list[3]); }
  if(typ === 'skanner') for(let x = 2; x < W - 2; x++){ P.px(x, VY + 3, BLA[1]); P.px(x, VY + 4, BLA[2]); }
  if(b >= 3){ dekor(P, S.d1, b >= 4 ? Math.round(W / 4) - 2 : 9, S); dekor(P, S.d2, b >= 4 ? Math.round(W * 3 / 4) + 2 : W - 9, S); }
  for(let y = 1; y < H; y++){ P.px(0, y, y < 3 ? KR[0] : KR[1]); P.px(1, y, y < 3 ? KR[1] : LINJE); P.px(W - 2, y, y < 3 ? KR[1] : LINJE); P.px(W - 1, y, y < 3 ? KR[1] : KR[2]); }
  P.px(0, 1, LINJE); P.px(W - 1, 1, LINJE);
  return P.canvas(); }); }
// Den främre väggen: (b*16) × 13. Ritas FRAMUPP bildpunkter ovanför rummets nederkant; de sista raderna är skugga
export function rumFram(typ, b, tema){ return memo('rf' + typ + b + tema, () => {
  const W = b * 16, P = Pix(W, 13), S = rumstil(typ, tema), x0 = (b >> 1) * 16, bred = typ === 'ambulans', A = bred ? x0 - 10 : x0, B = bred ? x0 + 24 : x0 + 14;   // ambulanshallen har en bred port
  for(let x = 0; x < W; x++){ const dorr = x > A + 1 && x < B; if(dorr) continue; P.px(x, 0, LINJE); P.px(x, 1, KR[0]); P.px(x, 2, KR[1]); P.px(x, 3, LINJE);
    for(let y = 4; y < 9; y++) P.px(x, y, y === 4 ? S.V2[1] : y === 8 ? S.V2[4] : (x & 7) === 7 ? S.V2[3] : (x & 7) === 0 ? S.V2[1] : S.V2[2]); P.px(x, 9, 0x352450, 0.3); P.px(x, 10, 0x352450, 0.2); P.px(x, 11, 0x352450, 0.1); }
  for(const [x, d] of [[A, 0], [B - 1, 1]]){ P.rect(x, 0, 3, 9, TRA[2]); P.rect(x, 0, 1, 9, TRA[1]); P.rect(x + 2, 0, 1, 9, TRA[3]); P.rect(x, 0, 3, 1, TRA[0]); P.rect(x - (d ? 0 : 1), 0, 1, 9, LINJE); if(d) P.rect(x + 3, 0, 1, 9, LINJE); P.rect(x, 8, 3, 1, TRA[4]); }
  P.rect(A + 3, 7, B - A - 4, 1, TRA[1]); P.rect(A + 3, 8, B - A - 4, 1, TRA[3]);                                           // tröskeln
  P.rect(0, 0, 1, 9, KR[2]); P.rect(W - 1, 0, 1, 9, KR[2]);
  return P.canvas(); }); }
export function rumSkylt(typ){ return memo('rs' + typ, () => { const P = Pix(16, 14);
  P.px(4, 0, STAL[2]); P.px(11, 0, STAL[2]); P.rect(1, 1, 14, 12, MINT[3]); P.rect(1, 1, 14, 1, MINT[1]); P.rect(1, 1, 1, 12, MINT[1]); P.rect(1, 12, 14, 1, MINT[4]); P.rect(14, 2, 1, 11, MINT[4]); P.rect(2, 2, 12, 10, GRADDE[0]); P.rect(2, 11, 12, 1, GRADDE[2]);
  glyf(P, 'rum_' + typ, 3, 2); return klar(P); }); }

export function byggplats(b, h, fi){ return memo('bp' + b + ',' + h + (fi & 3), () => { const W = b * 16, H = h * 16, P = Pix(W, H), f = fi & 3, S = ton(0xdcb67c);
  for(let y = 0; y < H; y++) for(let x = 0; x < W; x++){ const t = hash(x, y, 13), u = hash(x >> 2, y >> 1, 3); P.px(x, y, t < 0.05 ? S[3] : t > 0.95 ? S[0] : u < 0.25 ? mix(S[2], S[1], 0.6) : S[2]); }
  P.ram(0, 0, W, H, S[3]);
  const O = Pix(W, H);
  // en plankhög och en säck
  for(let k = 0; k < 3; k++){ O.rect(6 + k, H - 14 - k * 3, 20, 3, LJUSTRA[2]); O.rect(6 + k, H - 14 - k * 3, 20, 1, LJUSTRA[1]); O.rect(6 + k, H - 12 - k * 3, 20, 1, LJUSTRA[3]); O.rect(6 + k, H - 14 - k * 3, 2, 3, LJUSTRA[3]); }
  klot(O, W - 13, H - 11, 6, 5, GRADDE, { matt: 1 }); O.rect(W - 16, H - 17, 6, 2, GRADDE[3]); O.rect(W - 15, H - 12, 5, 3, MINT[2]);
  // ställningen med plattform
  const sw = Math.min(34, W - 14); for(const x of [5, 5 + sw - 2]){ O.rect(x, 2, 2, H - 24, STAL[2]); O.rect(x, 2, 1, H - 24, STAL[1]); O.rect(x - 1, H - 23, 4, 1, STAL[4]); }
  O.linje(7, H - 24, 4 + sw, 14, STAL[3]); for(const y of [4, 15]){ if(y > H - 26) continue; O.rect(3, y, sw + 4, 3, LJUSTRA[1]); O.rect(3, y, sw + 4, 1, LJUSTRA[0]); O.rect(3, y + 2, sw + 4, 1, LJUSTRA[3]); }
  // hammaren arbetar
  const hy = [6, 5, 7, 8][f]; O.rect(W - 13, hy + 5, 2, 7, TRA[2]); O.rect(W - 16, hy + 2, 8, 4, STAL[2]); O.rect(W - 16, hy + 2, 8, 1, STAL[0]); O.rect(W - 16, hy + 5, 8, 1, STAL[4]);
  // bandet
  for(let x = 0; x < W; x++){ const s = Math.round(Math.sin(x / (W - 1) * Math.PI) * 2), c = ((x + 2) >> 2) & 1; O.px(x, H - 8 + s, c ? GULD[1] : MORK); O.px(x, H - 7 + s, c ? GULD[2] : MORK); O.px(x, H - 6 + s, c ? GULD[3] : MORK); }
  for(const x of [0, W - 3]){ O.rect(x, H - 11, 3, 10, ORANGE[2]); O.rect(x, H - 11, 1, 10, ORANGE[1]); O.rect(x, H - 7, 3, 2, GRADDE[0]); }
  O.kontur(); const c = P.canvas(), g = c.getContext('2d'); g.drawImage(O.canvas(), 0, 0);
  const D = Pix(W, H); for(let k = 0; k < 3; k++){ const x = (W >> 1) - 8 + k * 9, y = H - 22 - ((f + k) & 3) * 2; klot(D, x, y, 3 - ((f + k) & 1), 2, GRADDE, { matt: 1 }); } g.globalAlpha = 0.75; g.drawImage(D.canvas(), 0, 0); return c; }); }

// ---------- träd, häck och prydnader ----------
function krona(P, cx, cy, B, G){ for(const [x, y, r] of B) P.ellips(cx + x, cy + y + 1, r, r - 1, G[4]); for(const [x, y, r] of B) P.ellips(cx + x, cy + y, r, r - 1, G[3]);
  for(const [x, y, r] of B) P.ellips(cx + x - 1, cy + y - 1, r - 1, r - 2, G[2]); for(const [x, y, r] of B) if(x < 4) P.ellips(cx + x - 2, cy + y - 2, r - 3, Math.max(1, r - 4), G[1]);
  for(let i = 0; i < 40; i++){ const x = cx - 12 + ((hash(i, cx, 3) * 24) | 0), y = cy - 11 + ((hash(i, cy, 4) * 22) | 0), c = P.get(x, y); const k = G.indexOf(c); if(k > 0 && k < 4){ P.px(x, y, G[k - 1]); P.px(x + 1, y, G[k - 1]); P.px(x + 1, y + 1, G[Math.min(4, k + 1)]); } } }
export function trad(v){ const k = ((v | 0) % 4 + 4) % 4; return memo('trad' + k, () => { const P = Pix(32, 42);
  if(k === 3){ const G = [0xb8e0a0, 0x74b878, 0x4a9468, 0x32705c, 0x24504c]; cyl(P, 14, 32, 4, 8, TRA); P.rect(13, 39, 6, 1, TRA[4]);
    for(const [y, w] of [[24, 12], [16, 10], [8, 7]]) for(let j = 0; j < 11; j++){ const ww = Math.round(w * (j + 2) / 12); for(let x = -ww; x <= ww; x++){ if(j === 10 && (x + y) % 3 === 0) continue; P.px(16 + x, y + j, j > 8 ? G[4] : x < -ww * 0.35 ? G[1] : x < ww * 0.35 ? G[2] : G[3]); } } P.rect(15, 5, 2, 4, G[1]); P.px(14, 10, G[0]); P.px(11, 21, G[0]); P.px(8, 30, G[0]);
    return klar(P, [16, 39, 11, 2]); }
  const G = k === 1 ? [0xffe89a, 0xffc45c, 0xf09440, 0xc4623a, 0x8a4038] : GRAS;
  cyl(P, 14, 24, 5, 15, TRA); P.rect(12, 38, 9, 1, TRA[3]); P.px(13, 37, TRA[2]); P.px(19, 37, TRA[3]); P.linje(16, 28, 21, 23, TRA[3]); P.rect(15, 30, 1, 3, TRA[4]);
  krona(P, 16, 14, [[-6, 4, 8], [6, 4, 8], [0, -3, 10], [0, 7, 8], [-7, -2, 6], [8, -2, 6]], G);
  if(k === 2) for(const [x, y] of [[8, 9], [14, 5], [20, 8], [11, 15], [18, 16], [24, 14], [6, 17], [15, 21], [23, 20]]){ P.rect(x, y, 2, 2, ROSA[1]); P.px(x, y, 0xffffff); P.px(x + 1, y + 1, ROSA[2]); }
  if(k === 0) for(const [x, y] of [[8, 14], [18, 9], [22, 17], [13, 19]]){ P.rect(x, y, 2, 2, ROD[2]); P.px(x, y, ROD[0]); }
  return klar(P, [16, 39, 11, 2]); }); }
export function buske(v){ const k = ((v | 0) % 3 + 3) % 3; return memo('buske' + k, () => { const P = Pix(22, 16);
  krona(P, 11, 9, [[-5, 1, 5], [5, 1, 5], [0, -2, 6]], GRAS); const F = [null, ROD, ROSA][k]; if(F) for(const [x, y] of [[4, 8], [9, 4], [14, 6], [17, 10], [8, 11], [12, 10]]){ P.rect(x, y, 2, 2, F[2]); P.px(x, y, F[0]); }
  return klar(P, [11, 14, 9, 1]); }); }
// klippt häck längs husets sidor, 14×16 per ruta (fortsätter sömlöst nedåt)
export function hack(v, slut){ const k = v & 3; return memo('hack' + k + (slut ? 1 : 0), () => { const P = Pix(16, slut ? 20 : 16), H = 16;
  P.rect(14, 0, 2, H, 0x203c30, 0.28); for(let y = 0; y < H; y++) for(let x = 1; x < 14; x++){ const t = hash(x >> 1, (y >> 1) + k * 8, 31); P.px(x, y, x === 1 || x === 13 ? GRAS[4] : x < 4 ? (t < 0.4 ? GRAS[0] : GRAS[1]) : x > 10 ? (t < 0.3 ? GRAS[4] : GRAS[3]) : t < 0.22 ? GRAS[1] : t > 0.8 ? GRAS[3] : GRAS[2]); }
  if(k === 1){ P.rect(5, 5, 2, 2, GRADDE[0]); P.px(6, 6, GULD[1]); } if(k === 2){ P.rect(8, 10, 2, 2, ROSA[1]); P.px(9, 11, ROSA[3]); } if(k === 3){ P.rect(6, 12, 2, 2, GULD[1]); P.px(7, 13, ORANGE[2]); }
  if(slut){ for(let x = 1; x < 14; x++){ P.px(x, 15, GRAS[3]); P.rect(x, 16, 1, 3, x & 1 ? GRAS[4] : mix(GRAS[4], GRAS[3], 0.5)); } P.rect(1, 19, 14, 1, 0x203c30, 0.35); }
  return P.canvas(); }); }
export function lykta(){ return memo('lykta', () => { const P = Pix(12, 38), S = [0x9ab0b8, 0x6c8490, 0x4a5c70, 0x34405a, 0x282c44];
  cyl(P, 5, 12, 3, 22, S); P.rect(4, 31, 5, 3, S[2]); P.rect(4, 31, 1, 3, S[1]); P.rect(3, 34, 7, 2, S[3]); P.rect(3, 34, 7, 1, S[1]); P.rect(4, 15, 5, 1, S[1]); P.rect(4, 16, 5, 1, S[4]);
  P.rect(3, 3, 7, 9, S[3]); P.rect(4, 4, 5, 7, GULD[1]); P.rect(4, 4, 2, 7, GULD[0]); P.rect(6, 6, 1, 3, 0xffffff); P.rect(8, 5, 1, 6, GULD[2]); P.rect(2, 2, 9, 1, S[1]); P.rect(3, 1, 7, 1, S[2]); P.rect(5, 0, 3, 1, S[2]); P.rect(3, 11, 7, 1, S[4]);
  return klar(P, [6, 35, 4, 1]); }); }
export function bank(){ return memo('bank', () => { const P = Pix(26, 17), S = [0x9ab0b8, 0x6c8490, 0x4a5c70, 0x34405a, 0x282c44];
  for(const x of [3, 21]){ P.rect(x, 1, 2, 14, S[2]); P.rect(x, 1, 1, 14, S[1]); P.rect(x - 1, 14, 4, 1, S[3]); }
  for(const y of [1, 5]){ P.rect(1, y, 24, 3, TRA[2]); P.rect(1, y, 24, 1, TRA[0]); P.rect(1, y + 2, 24, 1, TRA[3]); P.px(4, y + 1, STAL[1]); P.px(21, y + 1, STAL[1]); }
  P.rect(0, 9, 26, 3, TRA[1]); P.rect(0, 9, 26, 1, TRA[0]); P.rect(0, 11, 26, 1, TRA[3]); return klar(P, [13, 15, 12, 1]); }); }
export function blomrabatt(v){ const k = ((v | 0) % 3 + 3) % 3; return memo('rab' + k, () => { const P = Pix(28, 14), F = [[ROD, GULD], [ROSA, GRADDE], [LILA, ORANGE]][k];
  platta(P, 1, 7, 26, 6, [STEN[0], STEN[1], STEN[3]], STEN[3], 2); P.rect(3, 8, 22, 3, 0x6a4030); P.rect(3, 8, 22, 1, 0x4a2c2c);
  for(let i = 0; i < 7; i++){ const x = 3 + i * 3 + (i > 3 ? 1 : 0), y = 3 + ((i * 2) % 3), C = F[i & 1]; P.rect(x + 1, y + 3, 1, 5 - (y - 3), GRAS[4]); P.px(x, y + 4, GRAS[2]); P.px(x + 2, y + 5, GRAS[1]); P.rect(x, y, 3, 3, C[2]); P.rect(x, y, 2, 1, C[1]); P.px(x + 1, y + 1, C === GULD ? ORANGE[3] : GULD[0]); P.px(x + 2, y + 2, C[3]); }
  return klar(P, [14, 12, 13, 1]); }); }
// klippt buxbom i kruka, en på var sida om entrén
export function kruka(){ return memo('kruka', () => { const P = Pix(14, 24); klot(P, 7, 6, 5, 5, GRAS, { djup: 1 }); P.px(5, 8, GRAS[1]); P.px(9, 5, GRAS[1]); P.px(8, 9, GRAS[3]); P.rect(6, 11, 2, 4, TRA[3]); P.rect(2, 14, 10, 2, MINT[1]); P.rect(2, 15, 10, 1, MINT[3]); cyl(P, 3, 16, 8, 6, MINT); return klar(P, [7, 21, 5, 1]); }); }

// ---------- ambulansen, helikoptern och plattan ----------
export function ambulans(fi, blink, bak){ const f = (fi | 0) & 1; return memo('amb' + f + (blink ? 1 : 0) + (bak ? 1 : 0), () => { const P = Pix(28, 40), y = 1 + f, V = GRADDE;
  for(const hy of [y + 6, y + 26]) for(const x of [1, 24]){ P.rect(x, hy, 3, 7, MORK); P.rect(x, hy + 2, 3, 1, STAL[4]); }
  platta(P, 3, y, 22, 36, [V[0], V[1], V[2]], V[3], 2); P.rect(4, y + 2, 1, 32, 0xffffff); P.rect(23, y + 3, 1, 31, V[3]);
  // taket med korset, orange sidorand och hytten
  P.rect(6, y + 3, 16, 17, V[0]); P.rect(6, y + 19, 16, 1, V[2]); P.rect(21, y + 3, 1, 17, V[2]); kors(P, 8, y + 5, 12);
  for(const x of [3, 23]){ P.rect(x, y + 4, 2, 22, ORANGE[2]); P.rect(x, y + 4, 1, 22, ORANGE[1]); for(let j = 6; j < 24; j += 5) P.rect(x, y + j, 2, 2, GULD[0]); }
  P.rect(5, y + 21, 18, 5, GLAS[3]); P.rect(5, y + 21, 18, 1, GLAS[4]); for(let i = 0; i < 4; i++){ P.px(8 + i, y + 25 - i, GLAS[0]); P.px(9 + i, y + 25 - i, GLAS[1]); P.px(17 + i, y + 25 - i, GLAS[1]); } if(!bak){ P.rect(8, y + 22, 3, 2, 0xf4bd94); P.rect(8, y + 21, 3, 1, TRA[4]); }
  P.rect(5, y + 26, 18, 7, V[1]); P.rect(5, y + 26, 18, 1, V[0]); P.rect(5, y + 32, 18, 1, V[3]); P.rect(10, y + 28, 8, 3, STAL[3]); P.rect(10, y + 28, 8, 1, STAL[4]); P.rect(10, y + 30, 8, 1, STAL[2]);
  P.rect(5, y + 28, 4, 3, GULD[1]); P.rect(5, y + 28, 2, 2, 0xffffff); P.rect(19, y + 28, 4, 3, GULD[1]); P.rect(19, y + 28, 2, 2, 0xffffff); P.rect(4, y + 33, 20, 2, STAL[3]); P.rect(4, y + 33, 20, 1, STAL[1]);
  // blåljusen
  P.rect(6, y + 18, 16, 3, STAL[4]); const a = blink ? [0xffffff, BLA[0], BLA[2]] : [BLA[1], BLA[2], BLA[3]], b = blink ? [BLA[2], BLA[3], BLA[4]] : [BLA[1], BLA[2], BLA[3]];
  [[7, f ? b : a], [15, f ? a : b]].forEach(([x, L]) => { P.rect(x, y + 18, 6, 3, L[1]); P.rect(x, y + 18, 6, 1, L[0]); P.rect(x, y + 20, 6, 1, L[2]); });
  if(bak){ P.rect(8, y, 12, 3, MORK); P.rect(9, y + 2, 10, 1, STAL[4]); for(const x of [3, 21]){ P.rect(x, y - 1, 4, 3, V[1]); P.rect(x, y - 1, 4, 1, V[0]); P.rect(x, y + 1, 4, 1, V[3]); } }
  P.kontur(); if(blink){ const x = f ? 18 : 10; for(let j = -6; j <= 6; j++) for(let i = -8; i <= 8; i++) if(Math.hypot(i / 8, j / 6) < 1) P.px(x + i, y + 19 + j, BLA[0], 0.24); }
  return klar(P, [14, 37, 13, 2], true); }); }
export function helikopter(fi){ const f = (fi | 0) & 3; return memo('heli' + f, () => { const P = Pix(48, 36), V = GRADDE;
  P.rect(10, 31, 26, 2, STAL[3]); P.rect(10, 31, 26, 1, STAL[1]); P.px(9, 30, STAL[2]); P.px(8, 29, STAL[2]); for(const x of [15, 29]){ P.rect(x, 27, 2, 4, STAL[3]); P.rect(x, 27, 1, 4, STAL[1]); }
  P.rect(30, 17, 14, 4, V[1]); P.rect(30, 17, 14, 1, V[0]); P.rect(30, 20, 14, 1, V[3]); P.rect(32, 18, 10, 1, ORANGE[2]);
  P.rect(41, 9, 4, 10, ROD[2]); P.rect(41, 9, 1, 10, ROD[1]); P.rect(44, 10, 1, 9, ROD[3]); P.rect(38, 20, 8, 2, ROD[3]); P.ellips(43, 14, f & 1 ? 1 : 3, f & 1 ? 3 : 1, STAL[2]); P.px(43, 14, MORK);
  klot(P, 21, 20, 13, 8, V, { djup: 0 }); P.rect(10, 24, 23, 2, ORANGE[2]); P.rect(10, 24, 23, 1, ORANGE[1]); P.rect(13, 26, 17, 1, ORANGE[3]);
  P.ellips(13, 19, 6, 5, GLAS[3]); P.ellips(12, 18, 5, 4, GLAS[2]); P.ellips(11, 17, 3, 2, GLAS[1]); P.px(9, 16, 0xffffff); P.px(10, 15, 0xffffff); P.rect(18, 14, 1, 10, V[3]);
  kors(P, 21, 15, 8); P.rect(30, 17, 3, 4, GLAS[2]); P.px(30, 17, GLAS[0]);
  P.rect(20, 9, 4, 4, STAL[3]); P.rect(20, 9, 1, 4, STAL[1]); P.rect(18, 8, 8, 2, STAL[2]); P.rect(18, 8, 8, 1, STAL[0]);
  P.kontur(); const [l, d] = [[21, 0], [15, 3], [6, 2], [15, -3]][f]; for(let i = -l; i <= l; i++){ const x = 22 + i, y = 7 + Math.round(i / l * d); P.px(x, y, STAL[3]); P.px(x, y - 1, STAL[1], 0.8); } P.ellips(22, 7, 20, 3, STAL[0], 0.12);
  return klar(P, [22, 33, 15, 2], true); }); }
export function helipad(){ return memo('helipad', () => { const P = Pix(48, 46);
  P.ellips(24, 24, 23, 21, STEN[4]); P.ellips(24, 22, 23, 21, STEN[2]); P.ellips(24, 22, 22, 20, ASF[2]); P.ellips(24, 22, 19, 17, GRADDE[1]); P.ellips(24, 22, 17, 15, ASF[2]);
  for(let i = 0; i < 60; i++){ const x = 6 + ((hash(i, 3, 1) * 36) | 0), y = 5 + ((hash(i, 4, 2) * 34) | 0); if(P.get(x, y) === ASF[2]) P.px(x, y, i & 1 ? ASF[1] : ASF[3]); }
  for(const x of [15, 28]){ P.rect(x, 13, 5, 19, GRADDE[1]); P.rect(x, 13, 1, 19, GRADDE[0]); P.rect(x, 31, 5, 1, GRADDE[3]); } P.rect(15, 20, 18, 5, GRADDE[1]); P.rect(20, 24, 8, 1, GRADDE[3]);
  for(let i = 0; i < 8; i++){ const a = i / 8 * Math.PI * 2 + 0.4; const x = Math.round(24 + Math.cos(a) * 21), y = Math.round(22 + Math.sin(a) * 19); P.rect(x, y, 2, 2, GULD[2]); P.px(x, y, GULD[0]); }
  return P.canvas(); }); }
