// Hospital Tycoon: Pixel Clinic – all grafik, ritad i kod i Drömgården-stilen: 1 bildpunkt = 2×2 CSS-px, ljus uppifrån
// vänster, ramper med 3–5 toner, sel-out-kontur (aldrig svart, aldrig på mark och golv), markskugga och varma färger.
// Kontraktet står i spel/GRAFIK.md. Varje bild är en canvas i bildpunkter (1:1) som cachas på sina argument.
// Koden är skriven för det här spelet: journaltavla, mintgrön bricka, runda knappar, sjukhusets rum och figurer.
import { SAKER } from './data.js';
const A = window.ARK, Pix = A.Pix, PAL = A.PAL, mix = A.mix, mul = A.mul, hash = A.hash;

// ---------- färger ----------
const MINT = [0xd4f0e0, 0xa8dcc0, 0x7cbc9e, 0x5f8f7e, 0x436e60];
const GRADDE = [0xfff8ec, 0xfff1dc, 0xf0dfc2, 0xd8c2a0, 0xb09a7c];
const KORS = [0xff9a84, 0xe0574a, 0xb83c3a, 0x8c2636];
// Vårdkorset är grönt: det röda korset på vitt är ett skyddat emblem (Genèvekonventionerna) och får inte användas i appen.
const VARD = [0xa8e890, 0x4fae5c, 0x2f8048, 0x1f5a34];
const GULD = [0xfff0a0, 0xf2b84b, 0xd08e30, 0xa06820];
const STAL = [0xf2f4f0, 0xc8ccd0, 0x98a0aa, 0x6c7482, 0x4a4e5e];
const GLAS = [0xe4f8f8, 0xa8e0ec, 0x78c0dc, 0x4a94c0];
const BLA = PAL.bla, TRA = PAL.tra, STEN = PAL.sten, GRAS = PAL.gras, LILA = PAL.lila;
const ASF = [0x9a94a0, 0x847e8c, 0x716b7a, 0x5c5666];
const MORK = 0x3a2a34, SKARM = 0x2c3848;
// en ramp ur en basfärg: ljus (varmt), bas, skugga och mörk (drar åt brunlila)
const ramp = c => [mix(c, 0xfff6dc, 0.42), c, mix(mul(c, 0.8), 0x4a2a40, 0.14), mix(mul(c, 0.6), 0x3a2036, 0.24)];
const R3 = r => [r[0], r[1], r[2]];

// ---------- cache och hjälpare ----------
const CACHE = new Map();
const memo = (k, f) => { let c = CACHE.get(k); if(!c){ c = f(); CACHE.set(k, c); } return c; };
// pixelbufferten till en canvas: sel-out-kontur och, om sk = [cx, cy, rx, ry], en markskugga under
function ut(P, sk, utanKontur){
  if(!utanKontur) P.kontur();
  const c = P.canvas(); if(!sk) return c;
  const S = Pix(P.w, P.h); S.skugga(sk[0], sk[1], sk[2], sk[3], 0.26);
  const u = S.canvas(); u.getContext('2d').drawImage(c, 0, 0); return u;
}
const bx = (P, x, y, w, h, r) => { P.rect(x, y, w, h, r[1]); P.rect(x, y, w, 1, r[0]); P.rect(x, y, 1, h, r[0]); P.rect(x, y + h - 1, w, 1, r[2]); P.rect(x + w - 1, y, 1, h, r[2]); };
// möbel sedd snett uppifrån: ljus ovansida (d rader) och en framsida med skuggkant
const mob = (P, x, y, w, h, d, r) => { P.rect(x, y, w, d, r[0]); P.rect(x, y + d, w, h - d, r[1]); P.rect(x, y + d, w, 1, r[2]); P.rect(x + w - 1, y + d, 1, h - d, r[2]); P.rect(x, y + h - 1, w, 1, r[2]); };
const rnd = (P, cx, cy, rx, ry, r) => { P.ellips(cx, cy, rx, ry, r[2]); if(rx > 1 && ry > 1) P.ellips(cx - 1, cy - 1, rx - 1, ry - 1, r[1]); else P.ellips(cx, cy, rx, ry, r[1]); P.px(cx - (rx >> 1), cy - (ry >> 1), r[0]); };
// ett kors med ljus- och skuggkant (s = hela måttet)
function kors(P, x, y, s, R){ const a = Math.round(s * 0.3), b = s - 2 * a;
  P.rect(x + a, y, b, s, R[1]); P.rect(x, y + a, s, b, R[1]);
  P.rect(x + a, y, b, 1, R[0]); P.rect(x + a, y, 1, a, R[0]); P.rect(x, y + a, a, 1, R[0]); P.rect(x, y + a, 1, b, R[0]);
  P.rect(x + a, y + s - 1, b, 1, R[2]); P.rect(x + s - 1, y + a, 1, b, R[2]); P.rect(x + a + b - 1, y + a + b, 1, a, R[2]); P.rect(x + a + b, y + a + b - 1, a, 1, R[2]); }
// bild ur en teckenkarta (se KARTFARG)
const KARTFARG = { W: 0xfff8ec, w: 0xf0dfc2, v: 0xd8c2a0, R: 0xe0574a, r: 0xb83c3a, P: 0xff9a84, G: 0xf2b84b, g: 0xd08e30, Y: 0xfff0a0,
  M: 0x7cbc9e, m: 0x5f8f7e, N: 0xa8dcc0, B: 0x5a90dc, b: 0x3d6cb8, C: 0xb8d8ff, T: 0xc98e52, t: 0xa46a3a, U: 0xe8b878, u: 0x7c4a2a,
  S: 0xc8ccd0, s: 0x98a0aa, Z: 0xf2f4f0, z: 0x6c7482, K: 0x3a2a34, L: 0xa874d0, l: 0x7a4ca8, E: 0x86c04a, e: 0x4c8a36, F: 0xa8d65a,
  H: 0xf4c098, h: 0xd8986e, O: 0xf6a04a, o: 0xd07428, D: 0xf592b8, d: 0xd0648e };
function karta(P, x, y, rader){ rader.forEach((r, j) => { for(let i = 0; i < r.length; i++){ const c = KARTFARG[r[i]]; if(c !== undefined) P.px(x + i, y + j, c); } }); }

export function rit(g, c, x, y){ g.imageSmoothingEnabled = false; g.drawImage(c, Math.round(x / 2) * 2, Math.round(y / 2) * 2, c.width * 2, c.height * 2); }
export function ritFot(g, c, cx, by){ rit(g, c, cx - c.width, by - c.height * 2); }

// ---------- marken utanför ----------
export function ute(x, y){ const v = (hash(x, y, 7) * 6) | 0; return memo('ute' + v, () => { const P = Pix(16, 16); P.rect(0, 0, 16, 16, GRAS[1]);
  for(let i = 0; i < 6; i++){ const px = (hash(i, v, 1) * 14) | 0, py = (hash(i, v, 2) * 14) | 0, t = hash(i, v, 3);
    if(t < 0.42){ P.px(px, py + 1, GRAS[0]); P.px(px + 1, py, GRAS[0]); }
    else if(t < 0.8){ P.px(px, py, GRAS[2]); P.px(px + 1, py + 1, GRAS[2]); P.px(px + 2, py, GRAS[2]); }
    else P.px(px, py, t < 0.9 ? 0xfff0a0 : 0xfff8ec); }
  return P.canvas(); }); }
export function gata(typ, x, y){ const v = (hash(x, y, 3) * 4) | 0; return memo('gata' + typ + v, () => { const P = Pix(16, 16);
  if(typ === 'trottoar'){ P.rect(0, 0, 16, 16, STEN[0]);
    for(let j = 0; j < 2; j++) for(let i = 0; i < 2; i++){ const ox = i * 8, oy = j * 8; P.rect(ox, oy, 8, 1, 0xe8e0d0); P.rect(ox, oy + 7, 8, 1, STEN[1]); P.rect(ox + 7, oy, 1, 8, STEN[1]);
      if(hash(i + v, j, 5) < 0.4) P.px(ox + 2 + ((hash(i, j, v) * 4) | 0), oy + 3, STEN[1]); }
    return P.canvas(); }
  P.rect(0, 0, 16, 16, ASF[1]);
  for(let i = 0; i < 5; i++){ const px = (hash(i, v, 4) * 15) | 0, py = (hash(i, v, 5) * 15) | 0; P.px(px, py, i % 2 ? ASF[0] : ASF[2]); if(i === 0) P.px(px + 1, py, ASF[2]); }
  if(typ === 'linje') P.rect(7, 3, 2, 10, GRADDE[1]);
  if(typ === 'infart') for(const oy of [2, 9]) for(let i = 0; i < 4; i++){ P.rect(7 - i, oy + i, 2, 1, GULD[1]); P.rect(7 + i, oy + i, 2, 1, GULD[1]); }
  return P.canvas(); }); }

// ---------- golv: en färg per bildpunkt, så att mönstret löper obrutet mellan rutorna ----------
function golv(stil, R, R2, wx, wy){
  switch(stil){
    case 'slit': case 'planka': case 'blank': { const rad = wy >> 2, sx = wx + rad * 13, pid = sx >> 5, t = hash(rad, pid, 5);
      if((sx & 31) === 31) return R[2];
      if((wy & 3) === 3) return mix(R[1], R[2], 0.55);
      if(stil === 'slit'){ if((sx & 31) === 2 && (wy & 3) === 1) return R[2]; if(hash(rad, pid, 9) < 0.3 && (wy & 3) === 2 && (sx & 31) > 8 && (sx & 31) < 15) return mix(R[1], R[2], 0.6); }
      if(stil === 'blank' && (wy & 3) === 0 && ((sx + rad * 5) & 31) < 9) return R[0];
      return t < 0.3 ? mix(R[1], R[0], 0.3) : t > 0.75 ? mix(R[1], R[2], 0.3) : R[1]; }
    case 'kakel4': case 'kakel8': case 'kakel16': { const s = stil === 'kakel4' ? 4 : stil === 'kakel8' ? 8 : 16, m = wx % s, n = wy % s;
      if(m === s - 1 || n === s - 1) return R[2]; if(m === 0 || n === 0) return R[0];
      return hash((wx / s) | 0, (wy / s) | 0, 6) < 0.2 ? mix(R[1], R[2], 0.3) : R[1]; }
    case 'schack': { const Q = ((wx >> 3) + (wy >> 3)) & 1 ? R2 : R, m = wx & 7, n = wy & 7; return m === 7 || n === 7 ? Q[2] : m === 0 || n === 0 ? Q[0] : Q[1]; }
    case 'lino': case 'prick': { if(stil === 'prick'){ const dx = Math.min(wx & 15, 16 - (wx & 15)), dy = Math.min(wy & 15, 16 - (wy & 15)); if(dx + dy <= 2) return dx + dy === 2 ? R2[3] : R2[2]; }
      const t = hash(wx >> 1, wy, 4); return t < 0.012 ? mix(R[1], R[2], 0.5) : t > 0.988 ? R[0] : R[1]; }
    case 'marmor': case 'guld': { const m = wx & 15, n = wy & 15;
      if(stil === 'guld'){ const dx = Math.min(m, 16 - m), dy = Math.min(n, 16 - n); if(dx + dy <= 2) return dx + dy === 2 ? MINT[3] : MINT[2]; if(m === 15 || n === 15) return GULD[1]; if(m === 0 || n === 0) return GULD[0]; }
      else if(m === 15 || n === 15) return R[2];
      if((wx + (wy >> 1) + ((hash(wx >> 4, wy >> 4, 2) * 9) | 0)) % 11 === 0 && hash(wx >> 1, wy >> 1, 6) < 0.55) return R[2];
      return m === 0 || n === 0 ? R[0] : R[1]; }
    case 'matta': return ((wx >> 1) + (wy >> 1)) & 1 ? R[1] : mix(R[1], R[2], 0.4);
    case 'pussel': { const Q = [ramp(0xf9c4c4), ramp(0xbfe0f4), ramp(0xfbe6a2), ramp(0xc4e8c4)][((wx >> 3) + 2 * (wy >> 3)) & 3], m = wx & 7, n = wy & 7; return m === 7 || n === 7 ? Q[2] : m === 0 || n === 0 ? Q[0] : Q[1]; }
    default: { const t = hash(wx, wy, 8); return t < 0.05 ? ASF[0] : t < 0.1 ? ASF[2] : ASF[1]; }
  }
}
const KORR = [['slit', 0x9a6a42], ['planka', 0xb07e4c], ['planka', 0xd0a064], ['blank', 0xe6c088], ['lino', 0xecdcb8], ['prick', 0xf0e2c0], ['kakel8', 0xf2e6cc], ['schack', 0xf8eed8], ['marmor', 0xf4ecdc], ['guld', 0xfaf2e4]];
export function korridor(x, y, niva){ const n = Math.max(0, Math.min(9, niva | 0)), mx = x & 3, my = y & 3; return memo('korr' + n + ',' + mx + ',' + my, () => {
  const P = Pix(16, 16), R = ramp(KORR[n][1]), R2 = MINT.slice(1);
  for(let j = 0; j < 16; j++) for(let i = 0; i < 16; i++) P.px(i, j, golv(KORR[n][0], R, R2, mx * 16 + i, my * 16 + j));
  return P.canvas(); }); }

// ---------- ytterväggen ----------
function fasad(n, x, y){
  if(n < 4){ const R = ramp([0xa85444, 0xbc5a46, 0xcc644c, 0xd87458][n]), rad = y >> 2, sx = x + (rad & 1) * 4;
    if((y & 3) === 3 || (sx & 7) === 7) return n < 2 ? R[3] : mix(R[1], 0xf0e0c8, 0.6);
    const t = hash(rad, sx >> 3, 11); if(n === 0 && t < 0.12) return R[3];
    return t < 0.25 ? R[2] : (y & 3) === 0 ? R[0] : R[1]; }
  if(n < 8){ const R = ramp([0xf0d8a8, 0xf4e0b8, 0xf8e8c8, 0xfcf0d8][n - 4]); { const t = hash(x >> 1, y, 5); return t < 0.012 ? mix(R[1], R[2], 0.5) : t > 0.99 ? R[0] : R[1]; } }
  const R = ramp(n === 8 ? 0xf0e8de : 0xf8f2ea); if((x & 15) === 15) return R[2];
  if((x + (y >> 1) + ((hash(x >> 4, 0, 2) * 9) | 0)) % 9 === 0 && hash(x >> 1, y >> 1, 6) < 0.5) return R[2];
  return R[1]; }
const takkant = n => n < 2 ? R3(ramp(0x8a8278)) : n < 4 ? R3(ramp(0xb0a898)) : n < 8 ? [MINT[1], MINT[2], MINT[3]] : R3(GULD);
const murkrona = n => n < 4 ? R3(ramp([0xa85444, 0xbc5a46, 0xcc644c, 0xd87458][n])) : n < 8 ? R3(ramp([0xf0d8a8, 0xf4e0b8, 0xf8e8c8, 0xfcf0d8][n - 4])) : R3(ramp(0xf4ece2));
function fonster(P, x, y, n){ const fr = n < 1 ? ramp(0xa46a3a) : ramp(0xfff1dc);
  bx(P, x, y, 9, 11, fr); P.rect(x + 1, y + 1, 7, 9, GLAS[2]); P.rect(x + 1, y + 1, 7, 4, GLAS[1]);
  P.linje(x + 1, y + 4, x + 3, y + 2, GLAS[0]); P.px(x + 6, y + 2, GLAS[0]); P.px(x + 6, y + 7, GLAS[1]);
  P.rect(x + 4, y + 1, 1, 9, fr[1]); P.rect(x + 1, y + 5, 7, 1, fr[1]);
  P.rect(x - 1, y + 11, 11, 1, STEN[0]);
  if(n >= 2){ P.rect(x, y + 12, 9, 2, TRA[2]); P.rect(x, y + 12, 9, 1, TRA[1]); for(let k = 0; k < 4; k++){ P.px(x + 1 + k * 2, y + 11, k % 2 ? GULD[1] : KORS[1]); P.px(x + 2 + k * 2, y + 11, GRAS[2]); } }
  if(n >= 6) P.rect(x - 1, y - 1, 11, 1, n >= 8 ? GULD[1] : STEN[0]);
}
function skyltKors(P, mx, n){ const kant = n >= 8 ? R3(GULD) : n >= 2 ? [MINT[1], MINT[2], MINT[3]] : [TRA[1], TRA[2], TRA[3]];
  bx(P, mx - 10, 4, 20, 16, kant); P.rect(mx - 8, 6, 16, 12, GRADDE[0]); P.rect(mx - 8, 17, 16, 1, GRADDE[2]);
  kors(P, mx - 5, 7, 10, VARD);
  if(n >= 4) for(const lx of [mx - 14, mx + 12]){ P.rect(lx, 9, 2, 3, GULD[0]); P.px(lx, 8, MORK); P.px(lx + 1, 8, MORK); P.px(lx, 12, GULD[2]); P.px(lx + 1, 12, GULD[2]); }
}
export function ytterVagg(fb, fh, niva){ const n = Math.max(0, Math.min(9, niva | 0)); return memo('yv' + fb + ',' + fh + ',' + n, () => {
  const W = fb * 16 + 8, H = fh * 16 + 28, P = Pix(W, H), mitt = W >> 1, tk = takkant(n);
  for(let y = 3; y < 21; y++) for(let x = 0; x < W; x++){ const c = fasad(n, x, y); P.px(x, y, y === 3 ? mul(c, 0.8) : c); }
  P.rect(0, 0, W, 1, tk[0]); P.rect(0, 1, W, 1, tk[1]); P.rect(0, 2, W, 1, tk[2]);
  const so = n < 2 ? ramp(0x8a8278) : n < 8 ? ramp(0xb0a898) : ramp(0xd8d0c0);
  for(let x = 0; x < W; x++){ P.px(x, 21, so[0]); P.px(x, 22, (x & 7) === 7 ? so[2] : so[1]); P.px(x, 23, so[2]); }
  if(n >= 5){ const pr = n >= 8 ? ramp(0xfaf6f0) : ramp(0xd8d0c0);
    for(const px of [0, W - 4, mitt - 16, mitt + 12]){ P.rect(px, 3, 4, 18, pr[1]); P.rect(px, 3, 1, 18, pr[0]); P.rect(px + 3, 3, 1, 18, pr[2]); P.rect(px, 3, 4, 1, n >= 8 ? GULD[1] : pr[0]); P.rect(px, 20, 4, 1, n >= 8 ? GULD[2] : pr[2]); } }
  for(let i = 0; i < fb; i++){ const cx = 4 + i * 16 + 8; if(Math.abs(cx - mitt) < 22) continue; if(n < 2 && i % 2) continue; fonster(P, cx - 4, 6, n); }
  skyltKors(P, mitt, n);
  if(n === 0){ P.linje(20, 8, 24, 14, mul(0xa85444, 0.6)); P.linje(24, 14, 22, 18, mul(0xa85444, 0.6)); }                    // en spricka i den slitna väggen
  if(n >= 7) for(let i = 0; i < fb; i += 2){ const x = 6 + i * 16; if(Math.abs(x - mitt) > 24){ P.px(x, 4, GULD[1]); P.px(x + 1, 4, GULD[0]); } }
  const sv = murkrona(n);
  for(let y = 24; y < H; y++) for(let i = 0; i < 4; i++){ const fog = n < 4 && y % 6 === 5, c = fog ? sv[2] : sv[i === 0 ? 0 : i === 3 ? 2 : 1]; P.px(i, y, c); P.px(W - 4 + i, y, c); }
  P.kontur(); return P.canvas(); }); }
export function ytterFram(fb, niva){ const n = Math.max(0, Math.min(9, niva | 0)); return memo('yf' + fb + ',' + n, () => {
  const W = fb * 16 + 8, P = Pix(W, 8), sv = murkrona(n), x0 = 4 + (fb >> 1) * 16, st = n >= 8 ? R3(GULD) : [STAL[0], STAL[1], STAL[3]];
  for(let x = 0; x < W; x++){ if(x >= x0 && x < x0 + 16) continue;
    P.px(x, 0, sv[0]); P.px(x, 1, sv[1]); P.px(x, 2, sv[2]);
    for(let y = 3; y < 8; y++) P.px(x, y, y === 7 ? mul(fasad(n, x, 22), 0.7) : mul(fasad(n, x, y + 5), 0.92)); }
  for(const px of [x0, x0 + 14]){ P.rect(px, 0, 2, 8, st[1]); P.rect(px, 0, 1, 8, st[0]); P.rect(px, 7, 2, 1, st[2]); }
  for(const px of [x0 + 2, x0 + 11]){ P.rect(px, 1, 3, 7, GLAS[1]); P.rect(px, 1, 3, 1, st[0]); P.px(px + 1, 3, GLAS[0]); P.px(px, 4, GLAS[0]); P.rect(px, 7, 3, 1, GLAS[3]); }
  P.kontur(); return P.canvas(); }); }

// ---------- rummen ----------
// [väggmönster, väggfärg, andra färgen (bröstpanel/list), golvmönster, golvfärg, andra golvfärgen, dekor vänster, dekor höger]
const RUMSTIL = {
  reception:   ['puts', 0xf6dcb4, 0x7cbc9e, 'kakel16', 0xf4e8d0, 0, 'klocka', 'fonster'],
  vantrum:     ['rand', 0xf2d9a0, 0xc98e52, 'planka', 0xd8a868, 0, 'tavla', 'fonster'],
  unders:      ['kakel', 0xa8dcc0, 0, 'lino', 0xf2e6cc, 0, 'a:hjarta', 'klocka'],
  apotek:      ['puts', 0xdcecc8, 0xf0dfc2, 'schack', 0xf8f0dc, 0x9ccfb4, 'hyllrad', 'hyllrad'],
  wc:          ['kakel', 0xb4dcec, 0, 'kakel4', 0xe4f0f0, 0, 'spegel', 'spegel'],
  labb:        ['kakel', 0xd8d0ec, 0, 'lino', 0xe6e0ee, 0, 'a:sjuk_prickar', 'klocka'],
  rontgen:     ['bly', 0x8a94a8, 0, 'kakel8', 0xa4a8b8, 0, 'rtg', 'varning'],
  gips:        ['puts', 0xeed6ac, 0xfff1dc, 'lino', 0xecd8b4, 0, 'a:sjuk_ben', 'klocka'],
  tand:        ['kakel', 0xa6e0dc, 0, 'schack', 0xfbf6ec, 0xa6dcd8, 'a:rum_tand', 'klocka'],
  cafe:        ['panel', 0xf6e2b8, 0xa46a3a, 'planka', 0xa8703e, 0, 'meny', 'fonster'],
  barn:        ['prick', 0xfbe8a8, 0x7cbc9e, 'pussel', 0, 0, 'a:sjuk_regnbage', 'fonster'],
  vardsal:     ['puts', 0xc8e4d8, 0xf4ecd8, 'lino', 0xf0e6cc, 0, 'fonster', 'fonster'],
  akut:        ['rodrand', 0xf8ecd8, 0xe0574a, 'kakel8', 0xf0e4d0, 0, 'klocka', 'a:utrop'],
  ambulans:    ['port', 0xb0a898, 0, 'betong', 0, 0, '', ''],
  operation:   ['kakel', 0x84c4a4, 0, 'kakel8', 0xb4d4c0, 0, 'klocka', 'a:hjarta'],
  personalrum: ['rand', 0xecb890, 0xa46a3a, 'blank', 0xc89058, 0, 'anslag', 'fonster'],
  ogon:        ['puts', 0xd4c6ec, 0xf4ecd8, 'matta', 0xb8a4d8, 0, 'a:rum_ogon', 'klocka'],
  skanner:     ['bly', 0xd8e4ee, 0x5a90dc, 'kakel16', 0xe4ecf2, 0, 'varning', 'klocka'],
  bb:          ['hjartan', 0xfbdcd8, 0xfff1dc, 'planka', 0xf0d0a0, 0, 'a:bebis', 'fonster'],
};
const TEMAF = { bla: [0x9ccbe6, 0x5a90dc, 0xd8e8f0, 0x9cc4e0], sol: [0xf8d880, 0xf6a04a, 0xfbeab8, 0xf6d488], skog: [0x9cc884, 0x8a603a, 0xdccc9c, 0xb9c890], godis: [0xf7b4d0, 0xb884d8, 0xfde4ec, 0xf9c4dc] };
function rumstil(typ, tema){ const s = RUMSTIL[typ] || RUMSTIL.unders, T = TEMAF[tema];
  let v = s[1], v2 = s[2] || mul(s[1], 0.8), g = s[4] || 0xf0e4d0, g2 = s[5] || 0x9ccfb4;
  if(T){ v = mix(v, T[0], 0.8); v2 = mix(v2, T[1], 0.7); g = mix(g, T[2], 0.75); g2 = mix(g2, T[3], 0.8); }
  return { vm: s[0], V: ramp(v), V2: ramp(v2), gm: s[3], G: ramp(g), G2: ramp(g2), d1: s[6], d2: s[7], tema: T }; }
function vagg(S, x, y){ const R = S.V, R2 = S.V2;       // y 2–13 = väggens yta
  switch(S.vm){
    case 'kakel': { const m = x & 3, n = (y - 2) & 3; return m === 3 || n === 3 ? R[2] : m === 0 && n === 0 ? R[0] : R[1]; }
    case 'bly': { const m = x & 15; if(y >= 12) return ((x + y) >> 1) & 1 ? GULD[1] : MORK; if(y === 11) return R[3];
      if((m === 2 || m === 13) && (y === 4 || y === 9)) return R[3]; return m === 0 ? R[0] : m === 15 ? R[2] : y === 6 && S.vm === 'bly' && R2 ? R[1] : R[1]; }
    case 'port': { if(x % 32 < 2 || x % 32 > 29) return STEN[2]; return (y & 1) ? STAL[2] : (y & 3) === 0 ? STAL[0] : STAL[1]; }
    case 'prick': { const yy = y - 2, rad = (yy / 4) | 0, sx = x + (rad & 1) * 3; if(yy % 4 === 1 && sx % 6 === 2) return [KORS[1], BLA[1], MINT[3], 0xf6a04a][((sx / 6) | 0) + rad & 3]; return R[1]; }
    case 'hjartan': { const yy = y - 2, rad = (yy / 5) | 0, sx = (x + (rad & 1) * 4) & 7, sy = yy % 5; if(y < 12 && ((sy === 1 && (sx === 1 || sx === 3)) || (sy === 2 && sx >= 1 && sx <= 3) || (sy === 3 && sx === 2))) return 0xf592b8; return R[1]; }
    case 'rodrand': return y === 7 || y === 8 ? R2[1] : y === 9 ? R2[2] : R[1];
    case 'panel': if(y >= 7) return y === 7 ? R2[0] : (x & 3) === 3 ? R2[2] : R2[1]; return R[1];
    case 'rand': if(y >= 10) return y === 10 ? R2[0] : R2[1]; return (x >> 2) & 1 ? R[1] : mix(R[1], R[0], 0.6);
    default: if(y >= 9) return y === 9 ? R2[0] : y === 13 ? R2[2] : R2[1]; return R[1];
  }
}
function vaggfonster(P, x, y){ const fr = ramp(0xfff1dc); bx(P, x, y, 12, 10, fr); P.rect(x + 1, y + 1, 10, 8, 0xa8e0ec); P.rect(x + 1, y + 6, 10, 3, GRAS[1]); P.rect(x + 1, y + 5, 10, 1, GRAS[0]);
  P.px(x + 7, y + 2, GRADDE[0]); P.px(x + 8, y + 2, GRADDE[0]); P.px(x + 8, y + 3, GRADDE[0]); P.rect(x + 5, y + 1, 1, 8, fr[1]); P.rect(x + 1, y + 4, 10, 1, fr[1]);
  P.rect(x + 1, y + 1, 2, 7, KORS[0]); P.rect(x + 9, y + 1, 2, 7, KORS[0]); P.px(x + 2, y + 7, KORS[1]); P.px(x + 9, y + 7, KORS[1]); P.rect(x - 1, y + 10, 14, 1, fr[2]); }
function dekor(P, namn, cx, S){ if(!namn) return;
  if(namn === 'fonster') return vaggfonster(P, cx - 6, 2);
  if(namn === 'klocka'){ rnd(P, cx, 6, 3, 3, [GRADDE[0], GRADDE[0], GRADDE[2]]); P.ellips(cx, 6, 3, 3, GRADDE[0]); for(const [dx, dy] of [[0, -3], [3, 0], [0, 3], [-3, 0]]) P.px(cx + dx, 6 + dy, MINT[3]);
    P.px(cx - 3, 4, MINT[3]); P.px(cx + 3, 4, MINT[3]); P.px(cx - 3, 8, MINT[3]); P.px(cx + 3, 8, MINT[3]); P.px(cx - 2, 3, MINT[3]); P.px(cx + 2, 3, MINT[3]); P.px(cx - 2, 9, MINT[3]); P.px(cx + 2, 9, MINT[3]);
    P.px(cx, 6, MORK); P.px(cx, 5, MORK); P.px(cx + 1, 6, KORS[1]); return; }
  if(namn === 'tavla'){ bx(P, cx - 6, 3, 12, 9, R3(GULD)); P.rect(cx - 5, 4, 10, 7, 0xa8e0ec); P.rect(cx - 5, 8, 10, 3, GRAS[1]); P.rect(cx - 2, 6, 4, 3, GRADDE[0]); P.rect(cx - 3, 5, 6, 1, KORS[1]); P.px(cx + 3, 5, GULD[0]); return; }
  if(namn === 'spegel'){ bx(P, cx - 4, 3, 8, 9, [STAL[0], STAL[1], STAL[3]]); P.rect(cx - 3, 4, 6, 7, GLAS[1]); P.linje(cx - 2, 8, cx + 1, 5, GLAS[0]); return; }
  if(namn === 'hyllrad'){ P.rect(cx - 9, 8, 18, 1, TRA[1]); P.rect(cx - 9, 9, 18, 1, TRA[3]);
    for(let k = 0; k < 6; k++){ const c = [KORS[1], BLA[1], GULD[1], MINT[3], LILA[1], 0xf6a04a][k], x = cx - 8 + k * 3, hh = 2 + (k % 3 === 1 ? 1 : 0); P.rect(x, 8 - hh, 2, hh, c); P.px(x, 8 - hh, GRADDE[0]); P.px(x, 7 - hh, GRADDE[2]); } return; }
  if(namn === 'rtg'){ bx(P, cx - 6, 3, 12, 9, [STAL[1], STAL[3], STAL[4]]); P.rect(cx - 5, 4, 10, 7, 0x24405c); glyf(P, 'sjuk_ben', cx - 5, 3, 0xc8ecf4); return; }
  if(namn === 'varning'){ bx(P, cx - 4, 3, 8, 6, [STAL[2], STAL[3], STAL[4]]); P.rect(cx - 3, 4, 6, 4, GULD[1]); P.rect(cx - 3, 4, 6, 1, GULD[0]); P.px(cx, 5, MORK); P.px(cx, 6, MORK); return; }
  if(namn === 'meny'){ bx(P, cx - 6, 2, 12, 10, [TRA[1], TRA[2], TRA[4]]); P.rect(cx - 5, 3, 10, 8, 0x3c4a44); for(let k = 0; k < 3; k++){ P.rect(cx - 4, 4 + k * 2, 4 + (k % 2) * 2, 1, GRADDE[1]); P.px(cx + 3, 4 + k * 2, GULD[1]); } P.px(cx + 2, 9, KORS[0]); return; }
  if(namn === 'anslag'){ bx(P, cx - 6, 3, 12, 9, [TRA[1], TRA[2], TRA[4]]); P.rect(cx - 5, 4, 10, 7, 0xd8a868); P.rect(cx - 4, 5, 3, 3, GRADDE[0]); P.rect(cx, 5, 4, 2, GULD[0]); P.rect(cx - 3, 9, 4, 1, MINT[1]); P.rect(cx + 1, 8, 3, 2, 0xf592b8); P.px(cx - 3, 5, KORS[1]); P.px(cx + 1, 5, BLA[1]); return; }
  if(namn.startsWith('a:')){ bx(P, cx - 6, 2, 12, 12, [GRADDE[2], GRADDE[3], GRADDE[4]]); P.rect(cx - 5, 3, 10, 10, GRADDE[0]); glyf(P, namn.slice(2), cx - 5, 3); }
}
export function rumBak(typ, b, h, tema, niva){ return memo('rb' + typ + b + ',' + h + tema + (niva | 0), () => {
  const W = b * 16, H = h * 16, P = Pix(W, H), S = rumstil(typ, tema), n = niva | 0;
  for(let y = 16; y < H; y++) for(let x = 0; x < W; x++){ let c = golv(S.gm, S.G, S.G2, x, y - 16); if(y < 18) c = mul(c, 0.8); else if(x === 2) c = mul(c, 0.88); P.px(x, y, c); }
  if(typ === 'ambulans'){ for(let x = 5; x < W - 5; x++) for(const y of [20, H - 5]) if((x >> 2) & 1) P.px(x, y, GULD[1]); for(let y = 20; y < H - 4; y++) for(const x of [5, W - 6]) if((y >> 2) & 1) P.px(x, y, GULD[1]);
    kors(P, (W >> 1) - 6, 16 + ((H - 16) >> 1) - 6, 12, [mix(VARD[1], ASF[1], 0.25), mix(VARD[1], ASF[1], 0.35), mix(VARD[2], ASF[1], 0.35)]); }
  if(typ === 'operation'){ const cy = 16 + ((H - 16) >> 1); for(let a = 0; a < 48; a++){ const an = a / 48 * Math.PI * 2; P.px((W >> 1) + Math.round(Math.cos(an) * (W / 2 - 8)), cy + Math.round(Math.sin(an) * ((H - 16) / 2 - 5)), MINT[4]); } }
  if(typ === 'reception' || typ === 'vantrum'){ const mx = (b >> 1) * 16; for(let y = H - 12; y < H; y++) for(let x = mx + 2; x < mx + 14; x++) P.px(x, y, x === mx + 2 || x === mx + 13 || y === H - 12 ? MINT[2] : ((x + y) & 1 ? MINT[3] : mix(MINT[3], MINT[4], 0.4))); }
  // bakväggen: krön (2), yta (12) och golvlist (2)
  const kr = mix(S.V[3], 0x3a2a34, 0.25), krL = mix(S.V[2], 0xfff6dc, 0.2), list = n >= 8 ? GULD : n >= 4 ? [GRADDE[0], GRADDE[2], GRADDE[4]] : [TRA[1], TRA[2], TRA[4]];
  for(let x = 0; x < W; x++){ P.px(x, 0, krL); P.px(x, 1, kr);
    for(let y = 2; y < 14; y++){ const c = vagg(S, x, y); P.px(x, y, y === 2 ? mul(c, 0.86) : c); }
    P.px(x, 14, list[1]); P.px(x, 15, list[2]); }
  if(S.vm === 'bly' && typ === 'skanner') for(let x = 2; x < W - 2; x++){ P.px(x, 4, BLA[0]); P.px(x, 5, BLA[1]); }
  if(b >= 4){ dekor(P, S.d1, Math.round(W / 4) - 1, S); dekor(P, S.d2, Math.round(W * 3 / 4) + 1, S); } else if(b >= 3) dekor(P, S.d1, 9, S);
  for(let y = 0; y < H; y++){ P.px(0, y, krL); P.px(1, y, kr); P.px(W - 2, y, krL); P.px(W - 1, y, kr); }
  return P.canvas(); }); }
export function rumFram(typ, b, tema){ return memo('rf' + typ + b + tema, () => {
  const W = b * 16, P = Pix(W, 6), S = rumstil(typ, tema), x0 = (b >> 1) * 16, kr = mix(S.V[3], 0x3a2a34, 0.25), krL = mix(S.V[2], 0xfff6dc, 0.2);
  for(let x = 0; x < W; x++){ if(x > x0 && x < x0 + 15) continue; P.px(x, 0, krL); P.px(x, 1, kr); for(let y = 2; y < 6; y++) P.px(x, y, y === 5 ? S.V[3] : y === 2 ? S.V[1] : S.V[2]); }
  for(const x of [x0, x0 + 15]){ P.rect(x, 0, 1, 6, GRADDE[1]); P.px(x, 5, GRADDE[4]); }
  P.px(x0 - 1, 0, GRADDE[0]); P.px(x0 + 16, 0, GRADDE[0]);
  return P.canvas(); }); }
export function rumSkylt(typ){ return memo('rs' + typ, () => { const P = Pix(16, 12);
  P.rect(2, 1, 12, 10, GRADDE[0]); P.rect(2, 1, 12, 1, MINT[2]); P.rect(2, 10, 12, 1, MINT[3]); P.rect(2, 1, 1, 10, MINT[2]); P.rect(13, 1, 1, 10, MINT[3]);
  P.px(4, 0, STAL[2]); P.px(11, 0, STAL[2]);
  glyf(P, 'rum_' + typ, 3, 1); return ut(P); }); }
export function byggplats(b, h, fi){ return memo('bp' + b + ',' + h + (fi & 3), () => { const W = b * 16, H = h * 16, P = Pix(W, H), f = fi & 3, S = PAL.sand;
  for(let y = 0; y < H; y++) for(let x = 0; x < W; x++){ const t = hash(x, y, 13); P.px(x, y, t < 0.06 ? S[2] : t < 0.12 ? S[0] : S[1]); }
  for(let k = 0; k < b; k++){ const x = 4 + k * 16 + ((hash(k, h, 2) * 5) | 0), y = 22 + ((hash(k, b, 3) * (H - 34)) | 0); P.rect(x, y, 9, 2, TRA[1]); P.rect(x, y + 2, 9, 1, TRA[3]); P.px(x + 2, y, TRA[0]); }
  const O = Pix(W, H);
  // byggställning
  for(const x of [3, 13]){ O.rect(x, 3, 2, 26, TRA[2]); O.rect(x, 3, 1, 26, TRA[1]); }
  for(const y of [8, 18]){ O.rect(2, y, 14, 2, TRA[1]); O.rect(2, y + 1, 14, 1, TRA[3]); } O.linje(4, 17, 12, 10, TRA[3]);
  // kon
  const kx = W - 10, ky = H - 6; O.rect(kx - 3, ky + 2, 7, 2, 0xd07428); O.rect(kx - 2, ky - 1, 5, 3, 0xf6a04a); O.rect(kx - 1, ky - 4, 3, 3, 0xf6a04a); O.px(kx, ky - 5, 0xf6a04a); O.rect(kx - 1, ky - 2, 3, 1, GRADDE[0]); O.px(kx - 2, ky, 0xffc070);
  // avspärrningsband mellan stolpar
  const band = (x0, y0, x1) => { for(let x = x0; x <= x1; x++){ const sag = Math.round(Math.sin((x - x0) / (x1 - x0) * Math.PI) * 2); O.px(x, y0 + sag, ((x >> 1) & 1) ? GULD[1] : MORK); O.px(x, y0 + sag + 1, ((x >> 1) & 1) ? GULD[2] : MORK); } };
  band(20, H - 12, W - 4); if(H > 40) band(2, 34, W - 3);
  for(const [x, y] of [[20, H - 14], [W - 4, H - 14], ...(H > 40 ? [[2, 32], [W - 3, 32]] : [])]){ O.rect(x - 1, y, 2, 9, KORS[1]); O.rect(x - 1, y, 1, 9, KORS[0]); O.rect(x - 1, y + 3, 2, 2, GRADDE[0]); }
  O.kontur(); const c = P.canvas(), g = c.getContext('2d'); g.drawImage(O.canvas(), 0, 0);
  // damm
  const D = Pix(W, H); for(let k = 0; k < 3; k++){ const x = 24 + k * ((W - 36) / 2 | 0) % (W - 12), y = H - 22 - ((f + k) & 3) * 2 - k * 5; if(x < W - 4 && y > 4){ D.ellips(x, y, 2 + ((f + k) & 1), 2, GRADDE[1], 0.75); D.px(x + 3, y + 1, GRADDE[0], 0.6); } }
  g.drawImage(D.canvas(), 0, 0); return c; }); }

// ---------- sakerna ----------
// Varje sak ritas i en låda (x, y, w, h): samma funktion ritar saken i rummet och den lilla menybilden (14×14),
// så menybilden är en egen ritning och aldrig en förminskning. t = nivå 0–2, fi = bildruta 0–3.
const mtr = t => ramp([0xc98e52, 0xe6c08c, 0xf8eedc][t]);           // möbelträ: furu → björk → gräddvit lack
const tyg = t => ramp([0x7cbc9e, 0x5a90dc, 0xd85a6a][t]);           // klädsel: mint → blått → röd sammet
const met = t => t === 2 ? R3(GULD) : [STAL[0], STAL[1], STAL[3]];
const STL = [STAL[0], STAL[1], STAL[3]], VITT = [GRADDE[0], GRADDE[1], GRADDE[3]];
const lyx = (P, x, y, t) => { if(t === 2){ P.px(x, y, GULD[0]); P.px(x - 1, y, GULD[1]); P.px(x + 1, y, GULD[1]); P.px(x, y - 1, GULD[1]); P.px(x, y + 1, GULD[1]); } };
const ben2 = (P, x, B, w, n, c) => { P.rect(x, B - n, 2, n, c); P.rect(x + w - 2, B - n, 2, n, c); };
const flaska = (P, x, B, c, hh = 4) => { P.rect(x, B - hh, 2, hh, c); P.px(x, B - hh, mix(c, 0xffffff, 0.5)); P.px(x, B - hh - 1, GRADDE[2]); };
const skarm = (P, x, y, w, h, c) => { bx(P, x, y, w, h, [STAL[1], STAL[3], STAL[4]]); P.rect(x + 1, y + 1, w - 2, h - 2, c); };
// en bädd (brits, säng, bår): madrass med kudde till vänster, sedd snett uppifrån
function badd(P, x, y, w, h, ram, mad, tacke, opt = {}){ const B = y + h, mh = Math.max(5, h - 6 - (opt.gavel || 0)), my = B - mh - 4;
  if(opt.gavel){ bx(P, x, my - opt.gavel, 3, opt.gavel + mh, ram); if(opt.gavel2) bx(P, x + w - 2, my - 2, 2, mh + 2, ram); }
  P.rect(x + 1, my + mh, w - 2, 2, ram[1]); P.rect(x + 1, my + mh + 1, w - 2, 1, ram[2]);
  if(opt.hjul){ for(const hx of [x + 2, x + w - 4]){ P.rect(hx, B - 2, 2, 2, MORK); P.px(hx, B - 2, STAL[2]); } } else { P.rect(x + 1, B - 2, 2, 2, ram[2]); P.rect(x + w - 3, B - 2, 2, 2, ram[2]); }
  P.rect(x + 1, my, w - 2, mh, mad[1]); P.rect(x + 1, my, w - 2, 1, mad[0]); P.rect(x + 1, my + mh - 1, w - 2, 1, mad[2]);
  const kw = Math.max(4, (w / 4) | 0); P.rect(x + 2, my + 1, kw, mh - 2, GRADDE[0]); P.rect(x + 2, my + mh - 2, kw, 1, GRADDE[2]);
  if(tacke){ const tx = x + 3 + kw; P.rect(tx, my, x + w - 1 - tx, mh, tacke[1]); P.rect(tx, my, x + w - 1 - tx, 1, tacke[0]); P.rect(tx, my + mh - 1, x + w - 1 - tx, 1, tacke[2]); P.rect(tx, my, 2, mh, GRADDE[0]); if(opt.rand) for(let i = tx + 4; i < x + w - 2; i += 4) P.rect(i, my + 1, 1, mh - 2, tacke[0]); }
  return my; }
const SAK = {
  disk: [18, (P, x, y, w, h, t) => { const B = y + h, r = mtr(t), cx = x + (w >> 1);
    mob(P, x, B - 13, w, 13, 4, r); P.rect(x + 2, B - 7, w - 4, 4, MINT[t ? 2 : 3]); P.rect(x + 2, B - 7, w - 4, 1, MINT[1]);
    P.rect(cx - 2, B - 8, 5, 5, GRADDE[0]); P.rect(cx, B - 7, 1, 3, VARD[1]); P.rect(cx - 1, B - 6, 3, 1, VARD[1]);
    if(t === 2) P.rect(x, B - 9, w, 1, GULD[1]);
    skarm(P, x + 2, y, 7, 5, t ? 0x6cc4e4 : SKARM); P.px(x + 4, y + 2, GRADDE[0]); P.rect(x + 4, y + 5, 3, 1, STAL[3]);
    P.rect(x + w - 6, B - 14, 3, 2, GULD[1]); P.px(x + w - 5, B - 15, GULD[0]); if(t) { P.rect(x + w - 11, B - 15, 2, 3, GRAS[2]); P.px(x + w - 11, B - 16, KORS[1]); } }],
  nummer: [24, (P, x, y, w, h, t) => { const B = y + h, cx = x + (w >> 1), r = ramp([0xe0574a, 0x5a90dc, 0xf8eedc][t]);
    P.rect(cx - 1, B - 9, 3, 8, STAL[2]); P.rect(cx - 1, B - 9, 1, 8, STAL[0]); P.rect(cx - 4, B - 2, 9, 2, STAL[3]); P.rect(cx - 4, B - 2, 9, 1, STAL[2]);
    bx(P, cx - 5, y, 11, h - 9, r); P.rect(cx - 3, y + 2, 7, 4, SKARM); P.px(cx - 2, y + 3, 0x9ae07a); P.px(cx, y + 3, 0x9ae07a); P.px(cx + 1, y + 4, 0x9ae07a);
    P.rect(cx - 2, y + h - 13, 5, 1, MORK); P.rect(cx - 1, y + h - 13, 3, 3, GRADDE[0]); if(t === 2) P.rect(cx - 5, y, 11, 1, GULD[1]); }],
  vaxt: [22, (P, x, y, w, h, t) => { const B = y + h, cx = x + (w >> 1), kr = t === 2 ? R3(GULD) : t ? ramp(0x5a90dc) : ramp(0xc8623e), ph = Math.min(7, h >> 1);
    const G = [GRAS[0], GRAS[2], GRAS[3]];
    if(t === 2){ P.rect(cx, y + 5, 1, h - ph - 5, TRA[3]); for(const [dx, dy, l] of [[-1, 0, 5], [1, 0, 5], [-1, 1, 4], [1, 1, 4], [0, -1, 3]]) for(let i = 0; i < l; i++){ P.px(cx + dx * (i + 1), y + 4 + (dy > 0 ? 2 : 0) + ((i * i) >> 2) + (dx === 0 ? -i : 0), i < 2 ? G[1] : G[0]); P.px(cx + dx * (i + 1), y + 5 + (dy > 0 ? 2 : 0) + ((i * i) >> 2) + (dx === 0 ? -i : 0), G[2]); } }
    else { rnd(P, cx, B - ph - 4, Math.min(5, (w >> 1) - 1), Math.max(3, Math.min(6, h - ph - 6)), G); P.ellips(cx - 2, B - ph - 7, 2, 2, G[0]); P.px(cx + 2, B - ph - 3, G[2]); P.px(cx - 3, B - ph - 2, G[2]);
      if(t === 1) for(const [dx, dy] of [[-3, -6], [2, -8], [3, -3], [-1, -9]]){ P.px(cx + dx, B - ph + dy, 0xf592b8); P.px(cx + dx + 1, B - ph + dy, GULD[0]); } }
    P.rect(cx - 4, B - ph, 9, 2, kr[0]); P.rect(cx - 3, B - ph + 2, 7, ph - 2, kr[1]); P.rect(cx + 2, B - ph + 2, 2, ph - 2, kr[2]); P.rect(cx - 4, B - ph + 1, 9, 1, kr[1]); }],
  tavla: [26, (P, x, y, w, h, t) => { const B = y + h, cx = x + (w >> 1), fr = t === 2 ? R3(GULD) : t ? VITT : [TRA[1], TRA[2], TRA[4]], hh = Math.min(13, h - 6);
    P.linje(cx - 3, y + hh, cx - 5, B - 1, TRA[3]); P.linje(cx + 3, y + hh, cx + 5, B - 1, TRA[2]); P.rect(cx, y + hh, 1, h - hh - 2, TRA[4]);
    bx(P, cx - 6, y, 13, hh, fr); P.rect(cx - 5, y + 1, 11, hh - 2, 0xa8e0ec); P.rect(cx - 5, y + hh - 5, 11, 4, GRAS[1]); P.rect(cx - 5, y + hh - 5, 11, 1, GRAS[0]);
    if(t === 0){ P.ellips(cx + 2, y + 4, 2, 2, GULD[0]); }
    else if(t === 1){ P.rect(cx - 3, y + hh - 8, 5, 4, GRADDE[0]); P.rect(cx - 4, y + hh - 9, 7, 1, KORS[1]); P.px(cx - 1, y + hh - 6, KORS[1]); P.px(cx + 3, y + 3, GRADDE[0]); P.px(cx + 4, y + 3, GRADDE[0]); }
    else { P.rect(cx - 5, y + hh - 5, 11, 4, 0x3e9ad0); P.rect(cx - 5, y + hh - 5, 11, 1, 0xa8e4f0); P.rect(cx - 1, y + 3, 1, 5, TRA[3]); P.rect(cx, y + 3, 3, 4, GRADDE[0]); P.rect(cx - 3, y + hh - 6, 7, 1, KORS[1]); } }],
  stol: [19, (P, x, y, w, h, t) => { const B = y + h, r = mtr(t), k = tyg(t), cx = x + (w >> 1), sy = B - 8;
    bx(P, cx - 5, y, 10, sy - y + 1, r); P.rect(cx - 4, y + 2, 8, sy - y - 3, k[1]); P.rect(cx - 4, y + 2, 8, 1, k[0]); P.rect(cx + 3, y + 2, 1, sy - y - 3, k[2]);
    P.rect(cx - 6, sy, 12, 3, k[0]); P.rect(cx - 6, sy + 2, 12, 1, k[1]); P.rect(cx - 6, sy + 3, 12, 2, r[1]); P.rect(cx - 6, sy + 4, 12, 1, r[2]);
    ben2(P, cx - 5, B, 10, 3, r[3]); if(t === 2){ P.px(cx - 5, y, GULD[0]); P.px(cx + 4, y, GULD[1]); } }],
  soffa: [19, (P, x, y, w, h, t) => { const B = y + h, k = tyg(t), r = mtr(t), sy = B - 9;
    bx(P, x + 1, y, w - 2, sy - y + 2, k); for(let i = x + 2 + ((w - 4) >> 1); i < x + w - 3; i += 99) P.rect(i, y + 1, 1, sy - y, k[2]);
    P.rect(x + 3, sy, w - 6, 4, k[0]); P.rect(x + 3, sy + 3, w - 6, 1, k[1]); P.rect(x + (w >> 1), sy, 1, 3, k[1]);
    bx(P, x, sy - 3, 3, 10, k); bx(P, x + w - 3, sy - 3, 3, 10, k); P.rect(x + 3, sy + 4, w - 6, 3, k[1]); P.rect(x + 3, sy + 6, w - 6, 1, k[2]);
    P.rect(x + 1, B - 2, 2, 2, r[3]); P.rect(x + w - 3, B - 2, 2, 2, r[3]);
    if(t){ P.rect(x + 4, sy - 3, 4, 4, t === 2 ? GULD[1] : GRADDE[0]); P.px(x + 4, sy - 3, t === 2 ? GULD[0] : 0xffffff); } if(t === 2) P.rect(x + 1, y, w - 2, 1, GULD[1]); }],
  kaffe: [27, (P, x, y, w, h, t, fi) => { const B = y + h, cx = x + (w >> 1), r = ramp([0x8a5a3c, 0xc23e3a, 0x3a3440][t]), top = Math.min(y + 4, B - 12);
    bx(P, cx - 6, top, 12, B - top, r); P.rect(cx - 6, top, 12, 3, t === 2 ? GULD[1] : GRADDE[1]); P.rect(cx - 6, top + 2, 12, 1, t === 2 ? GULD[2] : GRADDE[3]);
    P.rect(cx - 4, top + 5, 8, Math.max(3, B - top - 13), MORK); P.rect(cx - 1, top + 5, 2, 2, STAL[1]);
    const ky = Math.min(B - 9, top + 5 + Math.max(3, B - top - 13) - 3); P.rect(cx - 2, ky, 4, 3, GRADDE[0]); P.px(cx + 2, ky + 1, GRADDE[2]);
    for(let i = 0; i < 3; i++) P.px(cx - 4 + i * 3, B - 5, [KORS[1], GULD[1], 0x9ae07a][i]); P.rect(cx - 6, B - 3, 12, 1, r[2]);
    if(h > 20){ const s = fi & 3; P.px(cx - 1 + (s & 1), top - 2 - (s >> 1), GRADDE[0], 0.8); P.px(cx + 1 - (s & 1), top - 4 + (s >> 1), GRADDE[0], 0.6); } }],
  tidningar: [19, (P, x, y, w, h, t) => { const B = y + h, r = mtr(t), cx = x + (w >> 1);
    bx(P, cx - 6, y + 2, 12, h - 4, r); ben2(P, cx - 6, B, 12, 2, r[3]);
    for(let k = 0; k < 2; k++){ const yy = y + 3 + k * ((h - 5) >> 1), hh = ((h - 5) >> 1) - 1; P.rect(cx - 5, yy + hh, 10, 1, r[2]);
      for(let i = 0; i < 3; i++){ const c = [[KORS[1], BLA[1], GULD[1]], [MINT[2], 0xf592b8, 0xf6a04a]][k][i]; P.rect(cx - 5 + i * 3 + (i > 1 ? 1 : 0), yy, 3, hh, c); P.rect(cx - 5 + i * 3 + (i > 1 ? 1 : 0), yy, 3, 1, GRADDE[0]); } }
    if(t === 2) P.rect(cx - 6, y + 2, 12, 1, GULD[1]); }],
  akvarium: [23, (P, x, y, w, h, t, fi) => { const B = y + h, r = mtr(t), th = Math.max(7, h - 9), f = fi & 3;
    mob(P, x + 1, y + th, w - 2, h - th - 1, 2, r); P.rect(x + 2, B - 1, 2, 1, r[3]); P.rect(x + w - 4, B - 1, 2, 1, r[3]); if(h > 16) P.rect(x + (w >> 1), y + th + 3, 1, h - th - 5, r[2]);
    bx(P, x, y, w, th, [GLAS[0], 0x6cc4e4, 0x3e9ad0]); P.rect(x + 1, y + 1, w - 2, 1, GLAS[0]); P.rect(x + 1, y + th - 2, w - 2, 1, PAL.sand[1]);
    for(let i = 0; i < (w > 20 ? 3 : 1); i++){ const gx = x + 3 + i * 9; P.rect(gx, y + th - 5, 1, 3, GRAS[2]); P.px(gx + 1, y + th - 4, GRAS[1]); }
    const fisk = (fx, fy, c, hoger) => { P.rect(fx, fy, 3, 2, c); P.px(hoger ? fx - 1 : fx + 3, fy, c); P.px(hoger ? fx - 1 : fx + 3, fy + 1, mul(c, 0.8)); P.px(hoger ? fx + 2 : fx, fy, MORK); };
    fisk(x + 3 + (f * 2) % (w - 9), y + 3, 0xf6a04a, true); if(w > 20) fisk(x + w - 7 - (f * 2) % (w - 10), y + th - 6, t ? 0xf592b8 : GULD[1], false);
    if(t === 2) fisk(x + (w >> 1) - 2 + (f & 1), y + 5, 0xe0574a, f < 2);
    P.px(x + w - 4, y + 2 + (3 - f), GLAS[0]); P.px(x + w - 5, y + 4 + ((5 - f) & 3), GLAS[0]); if(t === 2) P.rect(x, y, w, 1, GULD[1]); }],
  tv: [27, (P, x, y, w, h, t, fi) => { const B = y + h, cx = x + (w >> 1), r = mtr(t), sh = Math.min(11, h - 6), f = fi & 3;
    if(h > 20){ mob(P, cx - 5, B - 9, 10, 9, 2, r); P.rect(cx - 3, B - 5, 6, 3, r[2]); } else P.rect(cx - 3, B - 2, 6, 2, STAL[3]);
    P.rect(cx - 1, y + sh, 2, h > 20 ? h - sh - 9 : h - sh - 2, STAL[3]);
    bx(P, cx - 7, y, 14, sh, t === 2 ? R3(GULD) : [STAL[2], STAL[3], STAL[4]]); P.rect(cx - 6, y + 1, 12, sh - 2, 0x7cc4e8); P.rect(cx - 6, y + sh - 4, 12, 3, GRAS[1]);
    P.ellips(cx - 3 + f, y + 3, 1, 1, GULD[0]); P.rect(cx + 1 - (f & 1), y + sh - 6, 3, 3, [KORS[1], 0xf6a04a, BLA[1], LILA[1]][f]); P.px(cx - 5, y + 1, 0xffffff); }],
  vatten: [27, (P, x, y, w, h, t, fi) => { const B = y + h, cx = x + (w >> 1), r = t === 2 ? R3(GULD) : t ? ramp(0x9cd4e8) : VITT, fh = Math.max(5, (h * 0.4) | 0);
    P.rect(cx - 3, y, 6, fh + 1, 0x8ccff0); P.rect(cx - 3, y, 6, 1, 0xd8f4ff); P.rect(cx - 3, y, 1, fh, 0xd8f4ff); P.rect(cx + 2, y + 1, 1, fh, 0x5aa8dc); P.rect(cx - 2, y + 2, 4, 1, 0xd8f4ff);
    P.px(cx - 1 + (fi & 1), y + 4 + ((fi >> 1) & 1) * 2, 0xffffff); if(h > 20) P.px(cx + 1, y + fh - 2 - (fi & 3), 0xe8fbff);
    bx(P, cx - 5, y + fh, 10, h - fh, r); P.rect(cx - 5, y + fh, 10, 1, r[0]); P.rect(cx - 3, y + fh + 3, 6, 4, GRADDE[3]); P.px(cx - 2, y + fh + 3, BLA[1]); P.px(cx + 1, y + fh + 3, KORS[1]);
    if(h > 20){ P.rect(cx - 2, y + fh + 5, 3, 2, GRADDE[0]); P.rect(cx - 5, B - 2, 10, 1, r[2]); } }],
  brits: [15, (P, x, y, w, h, t) => { const ram = t === 2 ? R3(GULD) : STL; const my = badd(P, x, y, w, h, ram, tyg(t), null, {});
    P.rect(x + w - 6, my + 1, 4, Math.max(2, h - 12), GRADDE[0]); P.rect(x + w - 6, my + 1, 1, Math.max(2, h - 12), GRADDE[2]);
    if(t) P.rect(x + ((w / 4) | 0) + 4, my + 1, 1, Math.max(2, h - 12), tyg(t)[2]); }],
  skrivbord: [20, (P, x, y, w, h, t) => { const B = y + h, r = mtr(t), cx = x + (w >> 1);
    mob(P, x, B - 11, w, 6, 3, r); P.rect(x + 1, B - 5, 2, 5, r[2]); bx(P, x + w - 7, B - 6, 6, 6, r); P.px(x + w - 4, B - 4, t === 2 ? GULD[1] : r[3]); P.px(x + w - 4, B - 2, t === 2 ? GULD[1] : r[3]);
    if(t){ skarm(P, x + 1, B - 19, 8, 6, 0x6cc4e4); P.px(x + 3, B - 17, GRADDE[0]); P.rect(x + 4, B - 13, 2, 2, STAL[3]); } else { P.rect(x + 2, B - 13, 6, 2, GRADDE[0]); P.rect(x + 3, B - 12, 4, 1, GRADDE[3]); }
    P.rect(x + w - 4, B - 14, 1, 3, MORK); P.rect(x + w - 6, B - 16, 4, 2, t === 2 ? GULD[1] : MINT[2]); P.px(x + w - 5, B - 14, GULD[0]); }],
  skelett: [31, (P, x, y, w, h, t) => { const B = y + h, cx = x + (w >> 1), W = GRADDE[0], S = GRADDE[3], kort = h < 20;
    P.rect(cx - 4, B - 2, 9, 2, t === 2 ? GULD[1] : TRA[2]); P.rect(cx - 4, B - 2, 9, 1, t === 2 ? GULD[0] : TRA[1]); if(!kort) P.rect(cx + 5, y + 1, 1, h - 3, STAL[2]);
    P.rect(cx - 3, y, 6, 5, W); P.rect(cx - 2, y + 5, 4, 1, W); P.px(cx - 2, y + 2, MORK); P.px(cx + 1, y + 2, MORK); P.px(cx - 1, y + 4, S); P.px(cx, y + 4, S); P.rect(cx + 2, y + 1, 1, 4, S);
    const ry = y + 7; P.rect(cx, y + 6, 1, kort ? 4 : 12, S);
    for(let i = 0; i < (kort ? 2 : 3); i++){ P.rect(cx - 3, ry + i * 2, 7, 1, W); P.px(cx + 3, ry + i * 2, S); }
    if(!kort){ P.rect(cx - 3, y + 17, 7, 2, W); P.px(cx, y + 18, S); for(const dx of [-3, 2]){ P.rect(cx + dx, y + 19, 2, h - 22, W); P.px(cx + dx + 1, y + 24, S); P.rect(cx + dx - (dx < 0 ? 1 : 0), B - 3, 3, 1, W); }
      for(const dx of [-5, 4]){ P.rect(cx + dx, ry, 1, 9, W); P.px(cx + dx, ry + 4, S); P.px(cx + dx, ry + 9, W); } }
    else { P.rect(cx - 3, B - 5, 2, 3, W); P.rect(cx + 2, B - 5, 2, 3, W); }
    if(t){ P.px(cx - 1, y + 3, KORS[0]); P.rect(cx - 3, y - 1, 6, 1, t === 2 ? GULD[1] : KORS[1]); } }],
  vag: [26, (P, x, y, w, h, t) => { const B = y + h, cx = x + (w >> 1), r = t === 2 ? R3(GULD) : t ? ramp(0x9cd4b8) : STL;
    bx(P, cx - 6, B - 5, 12, 5, r); P.rect(cx - 5, B - 5, 10, 2, GRADDE[1]); P.rect(cx - 5, B - 4, 10, 1, GRADDE[3]);
    if(h > 20 && t){ P.rect(cx + 3, y + 3, 2, h - 8, STAL[2]); P.rect(cx + 3, y + 3, 1, h - 8, STAL[0]); rnd(P, cx + 3, y + 3, 3, 3, VITT); P.px(cx + 3, y + 3, KORS[1]); P.px(cx + 3, y + 2, MORK); P.rect(cx - 2, y + 9, 5, 1, STAL[3]); }
    else { const ty = h > 20 ? B - 13 : y + 1; rnd(P, cx, ty + 3, 4, 3, VITT); P.px(cx, ty + 3, KORS[1]); P.px(cx + 1, ty + 2, MORK); P.rect(cx - 1, ty + 6, 2, B - 5 - ty - 6, STAL[2]); } }],
  skap: [29, (P, x, y, w, h, t) => { const B = y + h, r = t ? ramp([0, 0xa8dcc0, 0xf8eedc][t]) : mtr(0), cx = x + (w >> 1);
    mob(P, x + 1, y, w - 2, h - 1, 2, r); P.rect(x + 2, B - 1, 2, 1, r[3]); P.rect(x + w - 4, B - 1, 2, 1, r[3]); P.rect(cx, y + 3, 1, h - 5, r[2]);
    const kn = t === 2 ? GULD[1] : STAL[3]; P.px(cx - 2, y + (h >> 1), kn); P.px(cx + 2, y + (h >> 1), kn);
    if(h > 20){ P.rect(x + 3, y + 4, 4, 6, GLAS[1]); P.rect(x + w - 7, y + 4, 4, 6, GLAS[1]); P.px(x + 3, y + 4, GLAS[0]); P.px(x + w - 7, y + 4, GLAS[0]); P.rect(x + 3, y + 7, 4, 1, r[2]); P.rect(x + w - 7, y + 7, 4, 1, r[2]);
      P.px(x + 4, y + 6, KORS[1]); P.px(x + w - 5, y + 6, BLA[1]); P.px(x + 5, y + 9, GULD[1]); P.px(x + w - 6, y + 9, MINT[3]); P.rect(x + 2, y + h - 9, w - 4, 1, r[2]); }
    if(t === 2) P.rect(x + 1, y, w - 2, 1, GULD[1]); }],
  apoteksdisk: [19, (P, x, y, w, h, t) => { const B = y + h, r = t ? ramp([0, 0xa8dcc0, 0xf8eedc][t]) : mtr(0), cx = x + (w >> 1);
    mob(P, x, B - 13, w, 13, 4, r); for(let i = x + 2; i < x + w - 3; i += 6){ P.rect(i, B - 7, 5, 5, r[0]); P.rect(i, B - 3, 5, 1, r[2]); P.px(i + 2, B - 5, t === 2 ? GULD[1] : MINT[4]); }
    bx(P, x + 2, B - 19, 7, 6, STL); P.rect(x + 3, B - 18, 5, 2, 0x9ae07a); P.px(x + 4, B - 15, KORS[1]); P.px(x + 6, B - 15, GULD[1]);
    flaska(P, x + w - 5, B - 12, KORS[1]); flaska(P, x + w - 8, B - 12, BLA[1], 3); if(w > 20){ flaska(P, x + w - 12, B - 12, GULD[1], 5); P.rect(cx - 3, B - 14, 4, 2, GRADDE[0]); P.px(cx - 2, B - 14, KORS[1]); }
    if(t === 2) P.rect(x, B - 9, w, 1, GULD[1]); }],
  hylla: [31, (P, x, y, w, h, t) => { const B = y + h, r = t ? ramp([0, 0xa8dcc0, 0xf8eedc][t]) : mtr(0), n = h > 20 ? 4 : 2, sh = ((h - 3) / n) | 0;
    bx(P, x + 1, y, w - 2, h - 1, r); P.rect(x + 2, B - 1, 2, 1, r[3]); P.rect(x + w - 4, B - 1, 2, 1, r[3]);
    for(let k = 0; k < n; k++){ const yy = y + 1 + k * sh; P.rect(x + 2, yy, w - 4, sh - 1, mix(r[3], MORK, 0.3)); P.rect(x + 2, yy + sh - 1, w - 4, 1, r[0]);
      for(let i = 0; i < ((w - 4) / 3 | 0); i++){ const c = [KORS[1], BLA[1], GULD[1], MINT[2], LILA[1], 0xf6a04a, GRADDE[0]][(i + k * 3) % 7]; flaska(P, x + 2 + i * 3, yy + sh - 1, c, Math.min(sh - 3, 2 + ((i + k) & 1) + (t ? 1 : 0))); } }
    if(t === 2) P.rect(x + 1, y, w - 2, 1, GULD[1]); }],
  kyl: [29, (P, x, y, w, h, t) => { const B = y + h, r = t === 2 ? ramp(0xf4d8a0) : t ? ramp(0xa8dcec) : VITT, cx = x + (w >> 1), d = (h * 0.35) | 0;
    mob(P, x + 1, y, w - 2, h - 1, 2, r); P.rect(x + 2, B - 1, 2, 1, STAL[4]); P.rect(x + w - 4, B - 1, 2, 1, STAL[4]); P.rect(x + 1, y + d, w - 2, 1, r[2]);
    P.rect(x + w - 4, y + 4, 1, d - 5, STAL[3]); P.rect(x + w - 4, y + d + 2, 1, Math.max(2, h - d - 8), STAL[3]);
    kors(P, x + 3, y + d + 3, 5, [MINT[1], MINT[2], MINT[3]]); if(t) { P.px(x + 3, y + 4, KORS[1]); P.px(x + 5, y + 5, GULD[1]); } if(t === 2) P.rect(x + 1, y, w - 2, 1, GULD[1]); }],
  toalett: [19, (P, x, y, w, h, t) => { const B = y + h, cx = x + (w >> 1), r = VITT, lock = t === 2 ? R3(GULD) : t ? ramp(0xa8dcc0) : VITT;
    bx(P, cx - 5, y, 10, Math.max(5, h - 11), r); P.rect(cx + 2, y + 2, 2, 1, t === 2 ? GULD[1] : STAL[2]);
    rnd(P, cx, B - 7, 5, 4, lock); P.ellips(cx, B - 8, 3, 2, r[2]); P.ellips(cx, B - 8, 2, 1, 0x8ccff0);
    P.rect(cx - 3, B - 4, 6, 4, r[1]); P.rect(cx + 2, B - 4, 1, 4, r[2]); P.rect(cx - 4, B - 1, 8, 1, r[2]); }],
  handfat: [23, (P, x, y, w, h, t) => { const B = y + h, cx = x + (w >> 1), r = VITT, k = t === 2 ? R3(GULD) : STL, fy = Math.max(y + 2, B - 12);
    if(h > 20){ bx(P, cx - 4, y, 8, 8, k); P.rect(cx - 3, y + 1, 6, 6, GLAS[1]); P.linje(cx - 2, y + 5, cx + 1, y + 2, GLAS[0]); }
    P.rect(cx, fy - 3, 1, 3, k[1]); P.rect(cx, fy - 3, 3, 1, k[1]); P.px(cx + 2, fy - 2, k[2]);
    P.rect(cx - 6, fy, 12, 2, r[0]); P.rect(cx - 5, fy + 2, 10, 3, r[1]); P.rect(cx - 4, fy + 1, 8, 1, 0x8ccff0); P.rect(cx - 5, fy + 4, 10, 1, r[2]);
    if(t){ bx(P, cx - 5, fy + 5, 10, B - fy - 5, t === 2 ? VITT : ramp(0xa8dcc0)); P.px(cx, fy + 8, k[1]); } else { P.rect(cx - 2, fy + 5, 4, B - fy - 5, r[1]); P.rect(cx + 1, fy + 5, 1, B - fy - 5, r[2]); } }],
  labbank: [19, (P, x, y, w, h, t, fi) => { const B = y + h, r = t === 2 ? VITT : t ? ramp(0xd8d0ec) : STL, f = fi & 3;
    mob(P, x, B - 12, w, 12, 4, r); for(let i = x + 2; i < x + w - 3; i += 7){ P.rect(i, B - 6, 6, 4, r[0]); P.px(i + 2, B - 4, t === 2 ? GULD[1] : STAL[3]); P.px(i + 3, B - 4, t === 2 ? GULD[1] : STAL[3]); }
    const kolv = (kx, c, hh) => { const ky = B - 11; P.rect(kx + 1, ky - hh, 2, hh - 3, GLAS[0]); P.rect(kx, ky - 3, 4, 3, c); P.rect(kx, ky - 3, 1, 3, mix(c, 0xffffff, 0.5)); P.px(kx + 1, ky - 4, c); P.px(kx + 2, ky - 4, c); P.px(kx + 1 + (f & 1), ky - hh - 1 - (f >> 1), mix(c, 0xffffff, 0.6)); };
    kolv(x + 2, 0x9ae07a, 7); if(w > 20){ kolv(x + 9, 0xf592b8, 6); kolv(x + w - 7, 0x6cc4e4, 8); P.rect(x + 15, B - 13, 5, 1, TRA[1]); for(let i = 0; i < 3; i++) P.rect(x + 15 + i * 2, B - 16, 1, 3, [KORS[1], GULD[1], LILA[1]][i]); } }],
  mikroskop: [23, (P, x, y, w, h, t) => { const B = y + h, cx = x + (w >> 1), r = t === 2 ? R3(GULD) : t ? ramp(0x5a90dc) : [STAL[1], STAL[3], STAL[4]], by = h > 20 ? B - 9 : B;
    if(h > 20){ mob(P, cx - 6, B - 9, 12, 9, 2, mtr(t)); P.rect(cx - 4, B - 5, 8, 3, mtr(t)[0]); }
    P.rect(cx - 4, by - 2, 9, 2, r[1]); P.rect(cx - 4, by - 2, 9, 1, r[0]); P.rect(cx + 2, by - 9, 2, 7, r[1]); P.rect(cx + 3, by - 9, 1, 7, r[2]);
    P.rect(cx - 2, by - 5, 5, 1, STAL[1]); P.linje(cx + 2, by - 10, cx - 2, by - 7, r[1]); P.linje(cx + 3, by - 10, cx - 1, by - 7, r[2]); P.rect(cx + 2, by - 13, 3, 3, r[1]); P.px(cx + 2, by - 13, r[0]); P.px(cx - 2, by - 6, GLAS[1]); }],
  centrifug: [19, (P, x, y, w, h, t, fi) => { const B = y + h, cx = x + (w >> 1), r = t === 2 ? VITT : t ? ramp(0xd8d0ec) : STL, f = fi & 3;
    bx(P, cx - 6, y + 4, 12, h - 4, r); rnd(P, cx, y + 4, 5, 3, [GLAS[0], GLAS[1], GLAS[2]]); P.px(cx + [-3, 0, 3, 0][f], y + 4 + [0, -2, 0, 2][f], KORS[1]); P.px(cx + [3, 0, -3, 0][f], y + 4 + [0, 2, 0, -2][f], BLA[1]); P.px(cx, y + 4, STAL[3]);
    P.rect(cx - 4, B - 5, 4, 2, SKARM); P.px(cx - 3 + (f & 1), B - 4, 0x9ae07a); P.px(cx + 2, B - 4, f < 2 ? KORS[1] : KORS[2]); P.px(cx + 4, B - 4, GULD[1]); P.rect(cx - 6, B - 1, 12, 1, r[2]); if(t === 2) P.rect(cx - 6, y + 4, 12, 1, GULD[1]); }],
  rontgen: [44, (P, x, y, w, h, t, fi) => { const B = y + h, r = t === 2 ? VITT : t ? ramp(0xa8c4dc) : [STAL[0], STAL[1], STAL[3]], liten = h < 20, kant = t === 2 ? GULD[1] : BLA[1];
    // pelare och arm
    P.rect(x + 2, y + 2, 5, h - 4, r[1]); P.rect(x + 2, y + 2, 1, h - 4, r[0]); P.rect(x + 6, y + 2, 1, h - 4, r[2]); P.rect(x + 1, B - 3, 8, 3, r[2]); P.rect(x + 1, B - 3, 8, 1, r[1]);
    P.rect(x + 2, y, w - 6, 4, r[1]); P.rect(x + 2, y, w - 6, 1, r[0]); P.rect(x + 2, y + 3, w - 6, 1, r[2]); P.rect(x + 3, y + 1, w - 8, 1, kant);
    const hx = x + w - 11; bx(P, hx, y + 4, 9, liten ? 4 : 9, r); P.rect(hx + 2, y + (liten ? 8 : 13), 5, 2, STAL[3]); P.rect(hx + 3, y + (liten ? 10 : 15), 3, 1, GULD[0]);
    if(!liten){ P.px(hx + 2, y + 7, 0x9ae07a); P.px(hx + 4, y + 7, (fi & 1) ? KORS[1] : KORS[2]); for(let i = 0; i < 3; i++) if((fi + i) & 1) P.px(hx + 4, y + 17 + i * 2, GULD[0], 0.7);
      // bord
      const by = B - 16; P.rect(x + 8, by, w - 9, 6, GRADDE[1]); P.rect(x + 8, by, w - 9, 1, GRADDE[0]); P.rect(x + 8, by + 5, w - 9, 1, GRADDE[3]); P.rect(x + 9, by + 1, 5, 4, MINT[1]); P.rect(x + 16, by + 1, w - 19, 4, 0x24405c); P.rect(x + 18, by + 3, w - 23, 1, 0xc8ecf4); P.px(x + 17, by + 2, 0xc8ecf4); P.px(x + 17, by + 4, 0xc8ecf4); P.px(x + w - 5, by + 2, 0xc8ecf4); P.px(x + w - 5, by + 4, 0xc8ecf4);
      P.rect(x + 8, by + 6, w - 9, 3, r[1]); P.rect(x + 8, by + 8, w - 9, 1, r[2]); P.rect(x + 12, by + 9, 3, 7, r[2]); P.rect(x + w - 6, by + 9, 3, 7, r[2]); P.rect(x + 10, B - 2, w - 12, 2, r[2]); P.rect(x + 10, B - 2, w - 12, 1, r[1]); }
    else { P.rect(x + 7, B - 5, w - 8, 2, GRADDE[1]); P.rect(x + 7, B - 3, w - 8, 1, r[2]); P.rect(x + w - 4, B - 2, 2, 2, r[2]); } }],
  ljuslada: [27, (P, x, y, w, h, t) => { const B = y + h, cx = x + (w >> 1), r = t === 2 ? R3(GULD) : STL, lh = Math.min(13, h - 3);
    if(h > 20){ P.rect(cx - 1, y + lh, 2, h - lh - 2, STAL[2]); P.rect(cx - 5, B - 2, 10, 2, STAL[3]); P.rect(cx - 5, B - 2, 10, 1, STAL[2]); }
    bx(P, cx - 7, y, 14, lh, r); P.rect(cx - 6, y + 1, 12, lh - 2, t ? 0xe8fbff : 0xd0ecf4); P.rect(cx - 4, y + 2, 8, lh - 4, 0x24405c);
    const c = 0xc8ecf4, my = y + (lh >> 1); P.rect(cx - 2, my, 5, 1, c); P.px(cx - 3, my - 1, c); P.px(cx - 3, my + 1, c); P.px(cx + 3, my - 1, c); P.px(cx + 3, my + 1, c); if(t) P.px(cx - 6, y + 1, 0xffffff); }],
  skarm: [21, (P, x, y, w, h, t, fi) => { const B = y + h, cx = x + (w >> 1), r = t === 2 ? VITT : t ? ramp(0xa8c4dc) : STL, f = fi & 3;
    mob(P, x + 1, B - 10, w - 2, 10, 4, r); P.rect(x + 2, B - 2, w - 4, 1, r[2]);
    for(let i = 0; i < 4; i++) P.px(x + 3 + i * 2, B - 9, [KORS[1], GULD[1], 0x9ae07a, BLA[1]][(i + f) & 3]); P.rect(x + w - 6, B - 9, 3, 2, STAL[3]); P.px(x + w - 5, B - 10, KORS[1]);
    const sh = Math.max(4, h - 12); skarm(P, cx - 5, y, 10, sh, SKARM); for(let i = 0; i < 8; i++) P.px(cx - 4 + i, y + 1 + (((i + f) * 5) % Math.max(1, sh - 2)), i % 3 ? 0x9ae07a : 0x6cc4e4); P.rect(cx - 1, y + sh, 2, 2, STAL[3]); if(t === 2) P.rect(x + 1, B - 6, w - 2, 1, GULD[1]); }],
  gipsbank: [16, (P, x, y, w, h, t) => { const B = y + h, ram = t === 2 ? R3(GULD) : STL, my = badd(P, x, y, w, h, ram, ramp(0xf0dfc2), null, {});
    const rx = x + w - 9; P.rect(rx, my - 1, 3, 4, GRADDE[0]); P.px(rx + 1, my, GRADDE[3]); P.rect(rx + 4, my, 3, 3, GRADDE[0]); P.px(rx + 5, my + 1, GRADDE[3]);
    if(w > 20){ bx(P, x + w - 18, my - 2, 6, 5, t ? ramp(0x5a90dc) : STL); P.rect(x + w - 17, my - 2, 4, 1, GRADDE[0]); } }],
  kryckor: [27, (P, x, y, w, h, t) => { const B = y + h, cx = x + (w >> 1), r = mtr(t), k = t === 2 ? GULD : t ? [STAL[0], STAL[1], STAL[3]] : [TRA[0], TRA[1], TRA[3]];
    bx(P, cx - 6, B - 6, 12, 6, r); P.rect(cx - 5, B - 6, 10, 2, mix(r[3], MORK, 0.4));
    for(const dx of [-4, 0, 3]){ P.rect(cx + dx, y + 3, 1, h - 7, k[1]); P.rect(cx + dx + 1, y + 5, 1, h - 9, k[2]); P.rect(cx + dx - 1, y, 4, 2, t ? MINT[3] : KORS[2]); P.rect(cx + dx - 1, y, 4, 1, t ? MINT[2] : KORS[1]); P.rect(cx + dx, y + ((h * 0.4) | 0), 2, 1, k[0]); } }],
  rullstol: [21, (P, x, y, w, h, t) => { const B = y + h, cx = x + (w >> 1), k = tyg(t), r = met(t), wy = B - 6;
    bx(P, cx - 4, y, 8, Math.max(4, h - 12), k); P.rect(cx - 6, y, 2, 1, r[2]); P.rect(cx + 4, y, 2, 1, r[2]);
    P.rect(cx - 5, wy - 4, 10, 3, k[0]); P.rect(cx - 5, wy - 2, 10, 1, k[1]); P.rect(cx - 5, wy - 1, 10, 2, r[1]);
    for(const dx of [-6, 5]){ P.ellips(cx + dx + (dx < 0 ? 0 : 0), wy, 2, 5, MORK); P.ellips(cx + dx, wy, 1, 3, r[1]); P.px(cx + dx, wy, r[0]); }
    P.rect(cx - 3, B - 3, 2, 3, r[2]); P.rect(cx + 1, B - 3, 2, 3, r[2]); P.rect(cx - 4, B - 1, 3, 1, STAL[3]); P.rect(cx + 1, B - 1, 3, 1, STAL[3]); }],
  tandstol: [23, (P, x, y, w, h, t, fi) => { const B = y + h, k = tyg(t), r = t === 2 ? VITT : STL, liten = w < 20, sy = B - 10;
    P.rect(x + (w >> 1) - 3, B - 5, 6, 3, r[2]); P.rect(x + (w >> 1) - 6, B - 2, 12, 2, r[1]); P.rect(x + (w >> 1) - 6, B - 1, 12, 1, r[2]);
    P.rect(x + 5, sy, w - 9, 4, k[1]); P.rect(x + 5, sy, w - 9, 1, k[0]); P.rect(x + 5, sy + 3, w - 9, 1, k[2]);
    for(let i = 0; i < 7; i++){ P.rect(x + 1 + i, sy - 7 + i, 4, 2, k[1]); P.px(x + 1 + i, sy - 7 + i, k[0]); } P.rect(x, sy - 10, 5, 3, GRADDE[0]); P.rect(x, sy - 8, 5, 1, GRADDE[2]);
    P.rect(x + w - 6, sy + 1, 5, 2, k[1]); P.rect(x + w - 3, sy + 3, 2, 3, k[2]);
    if(!liten){ P.rect(x + w - 4, y + 3, 2, sy - y - 2, r[1]); P.rect(x + w - 3, y + 3, 1, sy - y - 2, r[2]); P.rect(x + w - 11, y + 2, 9, 2, r[1]); P.rect(x + w - 11, y + 3, 9, 1, r[2]); rnd(P, x + w - 12, y + 4, 3, 2, [GULD[0], GULD[0], GULD[1]]);
      if(fi & 1) P.px(x + w - 13, y + 8, GULD[0], 0.6); bx(P, x + w - 9, sy - 5, 6, 3, r); P.px(x + w - 8, sy - 6, BLA[1]); P.px(x + w - 6, sy - 6, MINT[2]); }
    if(t === 2){ P.rect(x + 5, sy + 4, w - 9, 1, GULD[1]); } }],
  tandskap: [25, (P, x, y, w, h, t) => { const B = y + h, cx = x + (w >> 1), r = t === 2 ? VITT : t ? ramp(0xa6e0dc) : mtr(0), ty = y + Math.max(2, (h >> 1) - 5);
    mob(P, x + 1, y, w - 2, h - 1, 2, r); P.rect(x + 2, B - 1, 2, 1, r[3]); P.rect(x + w - 4, B - 1, 2, 1, r[3]); if(h > 20){ P.rect(x + 2, B - 8, w - 4, 1, r[2]); P.px(cx, B - 5, t === 2 ? GULD[1] : STAL[3]); }
    P.rect(cx - 3, ty, 6, 4, GRADDE[0]); P.rect(cx - 3, ty + 4, 2, 2, GRADDE[0]); P.rect(cx + 1, ty + 4, 2, 2, GRADDE[0]); P.px(cx - 3, ty, r[1]); P.px(cx + 2, ty, r[1]); P.rect(cx + 2, ty + 1, 1, 4, GRADDE[3]); P.px(cx - 2, ty + 1, 0xffffff);
    if(t === 2) P.rect(x + 1, y, w - 2, 1, GULD[1]); }],
  tandborste: [31, (P, x, y, w, h, t) => { const B = y + h, cx = x + (w >> 1), r = ramp([0x5a90dc, 0xf592b8, 0xf2b84b][t]);
    P.rect(cx - 4, B - 3, 9, 3, MINT[3]); P.rect(cx - 4, B - 3, 9, 1, MINT[2]);
    P.rect(cx - 1, y + 2, 3, h - 5, r[1]); P.rect(cx - 1, y + 2, 1, h - 5, r[0]); P.rect(cx + 1, y + 2, 1, h - 5, r[2]); P.rect(cx - 1, y, 3, 2, r[1]); P.px(cx - 1, y, r[0]);
    const bh = Math.min(8, h >> 1); P.rect(cx + 2, y + 1, 3, bh, GRADDE[0]); for(let i = 0; i < bh; i += 2) P.rect(cx + 2, y + 1 + i, 3, 1, i % 4 ? MINT[1] : GRADDE[2]);
    if(t){ P.rect(cx - 5, y + 3, 4, 3, 0xe8fbff); P.px(cx - 6, y + 2, 0xffffff); P.px(cx - 4, y + 1, 0xe8fbff); } lyx(P, cx - 4, y + bh + 3, t); }],
  kaffebar: [25, (P, x, y, w, h, t, fi) => { const B = y + h, r = mtr(t === 2 ? 2 : 0), mk = t === 2 ? R3(GULD) : t ? ramp(0xc23e3a) : STL;
    mob(P, x, B - 13, w, 13, 4, r); for(let i = x + 2; i < x + w - 2; i += 4) P.rect(i + 3, B - 8, 1, 7, r[2]); P.rect(x, B - 9, w, 1, t ? MINT[2] : r[2]);
    const mh = Math.max(4, h - 14); bx(P, x + 2, B - 13 - mh, 10, mh, mk); P.rect(x + 4, B - 13 - mh + 2, 6, Math.max(1, mh - 5), MORK); P.rect(x + 6, B - 16, 2, 2, GRADDE[0]); P.px(x + 3, B - 13 - mh + 1, KORS[1]); P.px(x + 10, B - 13 - mh + 1, 0x9ae07a);
    if(h > 20){ P.px(x + 6 + (fi & 1), B - 13 - mh - 2 - ((fi >> 1) & 1), GRADDE[0], 0.8); P.px(x + 8 - (fi & 1), B - 13 - mh - 3, GRADDE[0], 0.6); }
    if(w > 20){ for(let i = 0; i < 3; i++){ P.rect(x + w - 5 - i * 4, B - 15, 3, 2, GRADDE[0]); P.px(x + w - 5 - i * 4, B - 13, GRADDE[2]); } bx(P, x + 14, B - 19, 5, 6, [GLAS[0], GLAS[1], GLAS[2]]); P.rect(x + 15, B - 16, 3, 2, 0xd8986e); } }],
  cafebord: [17, (P, x, y, w, h, t) => { const B = y + h, cx = x + (w >> 1), r = mtr(t), duk2 = t === 2 ? VITT : t ? ramp(0xe0574a) : null, ty = B - 11;
    P.rect(cx - 1, ty + 3, 2, 7, r[2]); P.rect(cx - 3, B - 2, 6, 2, r[3]); P.rect(cx - 3, B - 2, 6, 1, r[2]);
    P.ellips(cx, ty + 1, 6, 2, (duk2 || r)[2]); P.ellips(cx, ty, 6, 2, (duk2 || r)[0]); if(duk2 && t === 1) for(let i = -4; i <= 4; i += 2) P.px(cx + i, ty + ((i / 2) & 1 ? 0 : 1), GRADDE[0]);
    P.rect(cx - 2, ty - 3, 3, 3, GRADDE[0]); P.px(cx + 1, ty - 2, GRADDE[2]); P.rect(cx - 2, ty - 3, 3, 1, 0x8a5a3c); if(t){ P.rect(cx + 3, ty - 1, 2, 1, 0xf592b8); P.px(cx + 3, ty - 2, GRADDE[0]); } lyx(P, cx - 4, ty - 2, t);
    if(y < ty - 6){ P.px(cx - 1, ty - 5, GRADDE[0], 0.7); } }],
  kakor: [23, (P, x, y, w, h, t) => { const B = y + h, cx = x + (w >> 1), r = mtr(t === 2 ? 2 : 0), gh = Math.max(6, h - 10);
    mob(P, x + 1, y + gh, w - 2, h - gh, 2, r); P.rect(x + 3, y + gh + 4, w - 6, Math.max(1, h - gh - 7), r[0]); if(t === 2) P.rect(x + 1, y + gh + 2, w - 2, 1, GULD[1]);
    bx(P, x + 1, y, w - 2, gh, [GLAS[0], 0xc8ecf0, GLAS[1]]); P.rect(x + 2, y + (gh >> 1), w - 4, 1, GLAS[0]); P.px(x + 2, y + 1, 0xffffff);
    const kaka = (kx, ky, c, c2) => { P.rect(kx, ky - 2, 4, 2, c); P.rect(kx, ky - 3, 4, 1, c2); P.px(kx + 1, ky - 4, KORS[1]); };
    kaka(x + 3, y + (gh >> 1), 0xf4c098, 0xf592b8); if(w > 12) kaka(x + w - 7, y + (gh >> 1), 0xc98e52, GRADDE[0]); kaka(x + 4 + (t ? 1 : 0), y + gh - 1, 0x8a5a3c, t ? GULD[0] : GRADDE[0]); if(t) kaka(x + w - 7, y + gh - 1, 0xf6d050, MINT[1]); }],
  barnsang: [17, (P, x, y, w, h, t) => { const ram = ramp([0xf6a04a, 0x5a90dc, 0xf592b8][t]), my = badd(P, x, y, w, h, ram, VITT, ramp([0xfbe6a2, 0xa8dcc0, 0xe0b8f0][t]), { gavel: Math.min(5, h - 11), gavel2: 1 });
    P.px(x + 1, my - 2, GULD[0]); const sx = x + ((w / 4) | 0) + 8; for(let i = 0; sx + i * 5 < x + w - 4; i++){ P.px(sx + i * 5, my + 2 + (i & 1), i % 2 ? KORS[1] : BLA[1]); P.px(sx + i * 5 + 1, my + 2 + (i & 1), GULD[0]); }
    if(t === 2){ P.rect(x + 4, my - 1, 3, 3, 0xc98e52); P.px(x + 4, my - 2, 0xc98e52); P.px(x + 6, my - 2, 0xc98e52); P.px(x + 5, my, MORK); } }],
  leksaker: [17, (P, x, y, w, h, t) => { const B = y + h, cx = x + (w >> 1), r = ramp([0xe0574a, 0x5a90dc, 0xf2b84b][t]), ky = B - Math.min(8, h - 5);
    // nalle och klossar som sticker upp
    P.rect(cx - 5, ky - 4, 5, 4, 0xc98e52); P.px(cx - 5, ky - 5, 0xc98e52); P.px(cx - 1, ky - 5, 0xc98e52); P.px(cx - 4, ky - 3, MORK); P.px(cx - 2, ky - 3, MORK); P.px(cx - 3, ky - 2, 0xe8b878);
    P.rect(cx + 1, ky - 3, 3, 3, BLA[1]); P.px(cx + 1, ky - 3, BLA[0]); P.rect(cx + 3, ky - 5, 3, 3, GULD[1]); P.px(cx + 3, ky - 5, GULD[0]); if(t) { P.rect(cx, ky - 6, 2, 3, 0x9ae07a); P.px(cx, ky - 7, KORS[1]); }
    bx(P, cx - 6, ky, 12, B - ky, r); P.rect(cx - 6, ky, 12, 2, r[0]); P.rect(cx - 6, ky + 2, 12, 1, r[2]); P.rect(cx - 2, ky + 3, 4, 3, GRADDE[0]); P.px(cx - 1, ky + 4, r[1]); P.px(cx, ky + 4, GULD[1]); }],
  gunghast: [19, (P, x, y, w, h, t, fi) => { const B = y + h, cx = x + (w >> 1), r = ramp([0xc98e52, 0xf8eedc, 0xf592b8][t]), v = (fi & 3) === 1 ? -1 : (fi & 3) === 3 ? 1 : 0, yy = B - 12;
    for(let i = -6; i <= 6; i++) P.px(cx + i, B - 2 + (Math.abs(i) > 4 ? -1 + (i * v > 0 ? 1 : 0) : 0) + (Math.abs(i) > 5 ? -1 : 0), KORS[1]); P.rect(cx - 4, B - 1, 9, 1, KORS[2]);
    P.rect(cx - 4, yy + 3 + v, 2, 6 - v, r[2]); P.rect(cx + 2, yy + 3 - v, 2, 6 + v, r[2]);
    P.rect(cx - 5, yy, 10, 4, r[1]); P.rect(cx - 5, yy, 10, 1, r[0]); P.rect(cx - 5, yy + 3, 10, 1, r[2]); P.rect(cx - 2, yy - 1, 4, 2, t === 2 ? GULD[1] : KORS[1]);
    const hx = cx + 3, hy = yy - 5 - v; P.rect(hx, hy + 2, 3, 4, r[1]); P.rect(hx + 1, hy, 4, 3, r[1]); P.px(hx + 1, hy, r[0]); P.px(hx + 4, hy + 2, r[2]); P.px(hx + 3, hy + 1, MORK); P.px(hx + 1, hy - 1, r[1]); P.rect(hx - 1, hy + 1, 2, 4, t ? GULD[1] : TRA[3]);
    P.rect(cx - 7, yy + v, 2, 4, t ? GULD[1] : TRA[3]); }],
  ballonger: [31, (P, x, y, w, h, t, fi) => { const B = y + h, cx = x + (w >> 1), sv = [0, 1, 0, -1][fi & 3], n = t + 2, liten = h < 20;
    P.rect(cx - 2, B - 3, 5, 3, t === 2 ? GULD[1] : KORS[1]); P.rect(cx - 2, B - 3, 5, 1, t === 2 ? GULD[0] : KORS[0]);
    const C = [ramp(0xe0574a), ramp(0x5a90dc), ramp(0xf6d050), ramp(0xa874d0)], pos = liten ? [[-3, 4], [3, 3], [0, 6], [0, 2]] : [[-3, 5], [3, 4], [0, 9], [1, 1]];
    for(let i = 0; i < n; i++){ const bxp = cx + pos[i][0] + (i & 1 ? sv : -sv), byp = y + pos[i][1]; P.linje(bxp, byp + 3, cx, B - 3, GRADDE[3]); }
    for(let i = n - 1; i >= 0; i--){ const bxp = cx + pos[i][0] + (i & 1 ? sv : -sv), byp = y + pos[i][1]; rnd(P, bxp, byp, 3, liten ? 3 : 4, C[i]); P.px(bxp - 1, byp - 2, 0xffffff); P.px(bxp, byp + (liten ? 4 : 5), C[i][2]); } }],
  sang: [19, (P, x, y, w, h, t) => { const ram = t === 2 ? R3(GULD) : t ? VITT : STL, my = badd(P, x, y, w, h, ram, VITT, ramp([0x7cbc9e, 0x5a90dc, 0xa8dcc0][t]), { gavel: Math.min(6, h - 11), gavel2: 1, hjul: 1, rand: t > 0 });
    if(h > 14){ P.rect(x + ((w / 4) | 0) + 6, my - 2, w - ((w / 4) | 0) - 9, 1, ram[1]); P.px(x + w - 4, my - 1, ram[2]); P.px(x + ((w / 4) | 0) + 6, my - 1, ram[2]); } if(t === 2) P.px(x + 1, my - 5, KORS[1]); }],
  nattduksbord: [17, (P, x, y, w, h, t) => { const B = y + h, cx = x + (w >> 1), r = mtr(t), by = Math.max(y + 3, B - 10);
    mob(P, cx - 5, by, 10, B - by, 2, r); P.rect(cx - 3, by + 4, 6, 1, r[2]); P.px(cx, by + 3, t === 2 ? GULD[1] : r[3]); P.px(cx, by + 6, t === 2 ? GULD[1] : r[3]); P.rect(cx - 4, B - 1, 2, 1, r[3]); P.rect(cx + 2, B - 1, 2, 1, r[3]);
    P.rect(cx - 1, by - 3, 1, 3, STAL[3]); P.rect(cx - 3, by - 6, 5, 3, t ? GULD[0] : GRADDE[1]); P.rect(cx - 3, by - 4, 5, 1, t ? GULD[1] : GRADDE[3]); P.px(cx - 2, by - 7, t ? GULD[0] : GRADDE[1]); P.px(cx, by - 7, t ? GULD[0] : GRADDE[1]); P.px(cx - 1, by - 7, t ? GULD[0] : GRADDE[1]);
    if(t){ P.rect(cx + 2, by - 2, 2, 2, KORS[1]); P.px(cx + 2, by - 2, KORS[0]); } }],
  blommor: [23, (P, x, y, w, h, t) => { const B = y + h, cx = x + (w >> 1), r = mtr(t), by = h > 20 ? B - 9 : B, vas = t === 2 ? R3(GULD) : t ? ramp(0x5a90dc) : ramp(0xa8dcc0);
    if(h > 20){ mob(P, cx - 4, by, 8, 9, 2, r); P.rect(cx - 3, B - 1, 2, 1, r[3]); P.rect(cx + 1, B - 1, 2, 1, r[3]); }
    P.rect(cx - 2, by - 5, 5, 5, vas[1]); P.rect(cx - 2, by - 5, 1, 5, vas[0]); P.rect(cx + 2, by - 5, 1, 5, vas[2]); P.rect(cx - 1, by - 6, 3, 1, vas[1]);
    const bl = [[-3, -10, KORS[1]], [0, -12, GULD[1]], [3, -10, 0xf592b8], [-2, -13, LILA[1]], [2, -14, KORS[0]]]; for(let i = 0; i < 3 + t; i++){ const [dx, dy, c] = bl[i]; P.linje(cx, by - 6, cx + dx, by + dy + 2, GRAS[3]); P.rect(cx + dx - 1, by + dy, 3, 3, c); P.px(cx + dx, by + dy + 1, GULD[0]); P.px(cx + dx - 1, by + dy, mix(c, 0xffffff, 0.4)); }
    P.px(cx - 2, by - 8, GRAS[1]); P.px(cx + 2, by - 7, GRAS[1]); }],
  bar: [17, (P, x, y, w, h, t) => { const ram = t === 2 ? R3(GULD) : STL, my = badd(P, x, y, w, h, ram, VITT, ramp([0xf6a04a, 0xe0574a, 0xa8dcc0][t]), { hjul: 1 }), B = y + h;
    P.rect(x + 3, B - 4, 1, 2, ram[2]); P.rect(x + w - 4, B - 4, 1, 2, ram[2]); if(h > 14){ P.rect(x + w - 2, my - 3, 1, 4, ram[1]); P.rect(x + w - 5, my - 3, 4, 1, ram[1]); }
    if(t){ const kx = x + (w >> 1) + 3; P.rect(kx, my + 1, 3, 1, GRADDE[0]); P.rect(kx + 1, my, 1, 3, GRADDE[0]); } }],
  monitor: [29, (P, x, y, w, h, t, fi) => { const B = y + h, cx = x + (w >> 1), r = t === 2 ? VITT : t ? ramp(0xa8c4dc) : STL, sh = Math.min(11, h - 3), f = fi & 3;
    if(h > 20){ P.rect(cx - 1, y + sh, 2, h - sh - 3, STAL[2]); P.rect(cx - 1, y + sh, 1, h - sh - 3, STAL[0]); P.rect(cx - 5, B - 3, 10, 2, STAL[3]); P.rect(cx - 5, B - 3, 10, 1, STAL[2]); P.rect(cx - 5, B - 1, 2, 1, MORK); P.rect(cx + 3, B - 1, 2, 1, MORK); bx(P, cx - 3, y + sh + 4, 6, 4, r); }
    bx(P, cx - 7, y, 14, sh, r); P.rect(cx - 6, y + 1, 10, sh - 2, 0x1e3038); const my = y + (sh >> 1), E = [0, 0, -1, -3, 2, 0, 0, -1, 0, 0];
    for(let i = 0; i < 10; i++) P.px(cx - 6 + i, my + E[(i + f * 2) % 10], 0x7ee08a); P.px(cx + 5, y + 2, f & 1 ? KORS[1] : KORS[2]); P.px(cx + 5, y + 4, 0x9ae07a); P.px(cx + 5, y + 6, GULD[1]); if(t === 2) P.rect(cx - 7, y, 14, 1, GULD[1]); }],
  droppstall: [31, (P, x, y, w, h, t, fi) => { const B = y + h, cx = x + (w >> 1), r = met(t), v = ramp([0x8ccff0, 0xf6d488, 0xf9b4cc][t]);
    P.rect(cx, y + 1, 1, h - 3, r[1]); P.rect(cx - 4, y, 9, 1, r[1]); P.px(cx - 4, y + 1, r[2]); P.px(cx + 4, y + 1, r[2]);
    P.rect(cx - 4, B - 2, 9, 1, r[2]); P.rect(cx - 5, B - 1, 2, 1, MORK); P.rect(cx + 4, B - 1, 2, 1, MORK); P.px(cx, B - 1, MORK);
    const ph = Math.min(8, h - 7); bx(P, cx - 6, y + 2, 5, ph, [GLAS[0], 0xd8f0f4, GLAS[2]]); P.rect(cx - 5, y + 2 + (ph >> 1), 3, ph - (ph >> 1) - 1, v[1]); P.px(cx - 4, y + ph + 2 + (h > 20 ? (fi & 3) : 0), v[1]);
    if(t && h > 20){ bx(P, cx + 2, y + 2, 4, ph - 2, [GLAS[0], 0xd8f0f4, GLAS[2]]); P.rect(cx + 3, y + 4, 2, ph - 5, 0x9ae07a); } }],
  opbord: [15, (P, x, y, w, h, t) => { const B = y + h, ram = t === 2 ? R3(GULD) : STL, my = badd(P, x, y, w, h, ram, ramp(0x84c4a4), ramp([0x5fae8c, 0x5a9ac8, 0x6cc4b4][t]), {});
    P.rect(x + (w >> 1) - 2, B - 3, 4, 3, ram[2]); P.rect(x + (w >> 1) - 5, B - 1, 10, 1, ram[1]); }],
  oplampa: [32, (P, x, y, w, h, t, fi) => { const B = y + h, cx = x + (w >> 1), r = t === 2 ? VITT : STL, liten = h < 20;
    if(!liten){ P.rect(cx + 4, y + 4, 2, h - 6, r[1]); P.rect(cx + 5, y + 4, 1, h - 6, r[2]); P.rect(cx + 1, B - 2, 8, 2, r[2]); P.rect(cx + 1, B - 2, 8, 1, r[1]); P.rect(cx - 2, y + 2, 8, 2, r[1]); P.rect(cx - 2, y + 3, 8, 1, r[2]); }
    const ly = y + (liten ? 5 : 8), lx = liten ? cx : cx - 2; rnd(P, lx, ly, liten ? 6 : 5, liten ? 5 : 4, t === 2 ? R3(GULD) : [STAL[0], STAL[1], STAL[2]]); P.ellips(lx, ly + 1, liten ? 4 : 3, liten ? 3 : 2, GULD[0]); P.px(lx - 1, ly, 0xffffff); P.px(lx + 2, ly + 1, 0xffffff); if(t) P.px(lx - 2, ly + 2, 0xffffff);
    if(!liten) for(let i = 0; i < 3; i++) if(((fi + i) & 3) !== 3){ P.px(lx - 3 + i * 3, ly + 6 + (i & 1), GULD[0], 0.55); P.px(lx - 4 + i * 4, ly + 9, GULD[0], 0.35); } }],
  synstol: [25, (P, x, y, w, h, t) => { const B = y + h, k = tyg(t), r = t === 2 ? VITT : STL, sy = B - 10, cx = x + (w >> 1), liten = w < 20, sx = liten ? x + 1 : x + 2;
    P.rect(sx + 3, B - 6, 4, 4, r[2]); P.rect(sx, B - 2, 10, 2, r[1]); P.rect(sx, B - 1, 10, 1, r[2]);
    bx(P, sx, Math.max(y, sy - 9), 10, sy - Math.max(y, sy - 9) + 1, k); P.rect(sx - 1, sy, 12, 4, k[0]); P.rect(sx - 1, sy + 3, 12, 1, k[2]);
    if(!liten){ P.rect(x + w - 5, y + 2, 2, h - 4, r[1]); P.rect(x + w - 4, y + 2, 1, h - 4, r[2]); P.rect(x + w - 8, B - 2, 8, 2, r[2]); P.rect(x + 14, y + 4, w - 18, 2, r[1]);
      bx(P, x + 11, y + 2, 7, 6, [STAL[1], STAL[3], STAL[4]]); rnd(P, x + 12, y + 5, 1, 1, [GLAS[0], GLAS[1], GLAS[2]]); rnd(P, x + 16, y + 5, 1, 1, [GLAS[0], GLAS[1], GLAS[2]]); }
    else { rnd(P, sx + 2, sy - 12 < y ? y + 1 : sy - 12, 2, 1, [GLAS[0], GLAS[1], GLAS[2]]); }
    if(t === 2) P.rect(sx - 1, sy + 4, 12, 1, GULD[1]); }],
  syntavla: [29, (P, x, y, w, h, t) => { const B = y + h, cx = x + (w >> 1), fr = t === 2 ? R3(GULD) : t ? [MINT[1], MINT[2], MINT[3]] : [TRA[1], TRA[2], TRA[4]], th = Math.min(18, h - 2);
    if(h > 20){ P.rect(cx - 1, y + th, 2, h - th - 2, STAL[2]); P.rect(cx - 4, B - 2, 8, 2, STAL[3]); P.rect(cx - 4, B - 2, 8, 1, STAL[2]); }
    bx(P, cx - 6, y, 12, th, fr); P.rect(cx - 5, y + 1, 10, th - 2, t ? 0xfffdf4 : GRADDE[0]);
    P.rect(cx - 2, y + 2, 4, 4, MORK); P.rect(cx, y + 3, 2, 1, GRADDE[0]); P.rect(cx, y + 5, 2, 0, GRADDE[0]);
    for(let k = 0; k < Math.min(4, (th - 8) >> 1); k++) for(let i = 0; i < 2 + k; i++){ const ww = k < 1 ? 2 : 1, span = 8; P.rect(cx - 4 + Math.round(i * span / (1 + k)) - (i === 1 + k ? ww - 1 : 0), y + 7 + k * 3, ww, k < 2 ? 2 : 1, k === 3 ? GRADDE[4] : MORK); }
    if(t) P.rect(cx - 5, y + th - 3, 10, 1, KORS[1]); }],
  glasogonhylla: [25, (P, x, y, w, h, t) => { const B = y + h, cx = x + (w >> 1), r = mtr(t), n = h > 20 ? 3 : 2, sh = ((h - 4) / n) | 0;
    P.rect(cx - 1, y + 2, 2, h - 4, r[2]); P.rect(cx - 5, B - 2, 10, 2, r[1]); P.rect(cx - 5, B - 1, 10, 1, r[2]); P.rect(cx - 2, y, 4, 2, t === 2 ? GULD[1] : r[1]);
    for(let k = 0; k < n; k++){ const yy = y + 3 + k * sh, c = [[KORS[1], BLA[1], GULD[1]], [BLA[1], LILA[1], MINT[3]], [MORK, GULD[1], KORS[1]]][t][k];
      P.rect(cx - 6, yy, 5, 3, c); P.rect(cx + 1, yy, 5, 3, c); P.rect(cx - 5, yy + 1, 3, 1, k === 1 ? 0x4a5a6c : GLAS[1]); P.rect(cx + 2, yy + 1, 3, 1, k === 1 ? 0x4a5a6c : GLAS[1]); P.px(cx - 1, yy, c); P.px(cx, yy, c); P.px(cx - 5, yy + 1, GLAS[0]); } }],
  skanner: [42, (P, x, y, w, h, t, fi) => { const B = y + h, r = t === 2 ? VITT : t ? ramp(0xd8e4f0) : ramp(0xdcd8d0), liten = h < 20, rx = liten ? 6 : 13, ry = liten ? 6 : 17, cx = x + rx + 1, cy = liten ? y + 7 : B - ry - 3, lj = [BLA[0], 0x6cc4e4, MINT[1], BLA[1]][fi & 3];
    // ringen
    P.ellips(cx + 2, cy, rx, ry, r[2]); P.ellips(cx, cy, rx, ry, r[1]); P.ellips(cx - 1, cy - 1, rx - 1, ry - 1, r[0]); P.ellips(cx, cy, rx - 1, ry - 1, r[1]);
    P.ellips(cx + 1, cy + 1, rx - (liten ? 3 : 5), ry - (liten ? 3 : 6), lj); P.ellips(cx + 1, cy + 1, rx - (liten ? 4 : 6), ry - (liten ? 4 : 7), 0x24405c); P.ellips(cx + 2, cy + 2, rx - (liten ? 5 : 8), ry - (liten ? 5 : 9), 0x18283c);
    if(!liten){ P.rect(cx - rx + 2, B - 4, rx * 2, 3, r[2]); P.rect(cx - rx + 2, B - 4, rx * 2, 1, r[1]); P.rect(cx - 3, cy - ry + 2, 6, 2, t === 2 ? GULD[1] : BLA[1]); P.px(cx - 2, cy - ry + 2, 0xffffff);
      // britsen som åker in
      const by = B - 15; P.rect(cx + 2, by, x + w - cx - 3, 5, GRADDE[1]); P.rect(cx + 2, by, x + w - cx - 3, 1, GRADDE[0]); P.rect(cx + 2, by + 4, x + w - cx - 3, 1, GRADDE[3]); P.rect(cx + 5, by + 1, x + w - cx - 12, 3, MINT[1]); P.rect(x + w - 7, by + 1, 4, 3, GRADDE[0]);
      P.rect(cx + 8, by + 5, x + w - cx - 12, 4, r[1]); P.rect(cx + 8, by + 8, x + w - cx - 12, 1, r[2]); P.rect(x + w - 12, by + 9, 5, 5, r[2]); P.rect(x + w - 14, B - 2, 10, 2, r[2]); P.rect(x + w - 14, B - 2, 10, 1, r[1]); if(t) P.rect(cx + 8, by + 6, x + w - cx - 12, 1, t === 2 ? GULD[1] : BLA[1]); }
    else { P.rect(cx + 2, B - 5, x + w - cx - 2, 2, GRADDE[1]); P.rect(cx + 2, B - 3, x + w - cx - 2, 1, r[2]); P.rect(x + w - 3, B - 2, 2, 2, r[2]); } }],
  bbsang: [19, (P, x, y, w, h, t) => { const ram = t === 2 ? R3(GULD) : t ? VITT : mtr(1), my = badd(P, x, y, w, h, ram, VITT, ramp([0xf9c4cc, 0xfbe6a2, 0xe0b8f0][t]), { gavel: Math.min(6, h - 11), gavel2: 1 });
    const hx = x + (w >> 1) + 2; P.px(hx, my + 2, 0xf592b8); P.px(hx + 2, my + 2, 0xf592b8); P.rect(hx, my + 3, 3, 1, 0xf592b8); P.px(hx + 1, my + 4, 0xf592b8); if(t === 2) P.px(x + 1, my - 5, 0xf592b8); }],
  vagga: [18, (P, x, y, w, h, t, fi) => { const B = y + h, cx = x + (w >> 1), r = t === 2 ? VITT : mtr(t), k = ramp([0xa8dcc0, 0xbfe0f4, 0xf9c4cc][t]), ky = B - 10;
    for(let i = -6; i <= 6; i++) P.px(cx + i, B - 1 - (Math.abs(i) > 4 ? 1 : 0), r[2]); P.rect(cx - 4, B - 3, 2, 2, r[2]); P.rect(cx + 2, B - 3, 2, 2, r[2]);
    bx(P, cx - 6, ky, 12, 7, r); P.rect(cx - 5, ky, 10, 3, k[1]); P.rect(cx - 5, ky, 10, 1, k[0]); for(let i = cx - 4; i < cx + 5; i += 3) P.rect(i, ky + 3, 1, 3, r[2]);
    P.rect(cx - 4, ky - 1, 3, 2, 0xf4c098); P.px(cx - 3, ky, MORK); P.rect(cx - 1, ky - 1, 5, 1, GRADDE[0]);
    if(t && y < ky - 6){ P.rect(cx - 6, ky - 7, 1, 7, r[2]); P.rect(cx - 6, ky - 8, 6, 2, k[1]); P.rect(cx - 6, ky - 8, 6, 1, k[0]); P.px(cx - 1, ky - 6, k[2]); P.px(cx - 1, ky - 5 + (fi & 1), t === 2 ? GULD[1] : KORS[1]); } }],
};
export function sak(id, tier, fi){ const t = Math.max(0, Math.min(2, tier | 0)), f = (fi | 0) & 3; return memo('sak' + id + t + f, () => { const D = SAKER[id] || { b: 1, h: 1 }, S = SAK[id] || SAK.vaxt;
  const W = D.b * 16, H = D.h * 16 + 16, P = Pix(W, H), hh = Math.min(S[0], H - 2);
  S[1](P, 1, H - 1 - hh, W - 2, hh, t, f);
  return ut(P, [W >> 1, H - 2, (W >> 1) - 1, D.h > 1 ? 4 : 2]); }); }
export function sakIkon(id){ return memo('saki' + id, () => { const P = Pix(16, 16), S = SAK[id] || SAK.vaxt; S[1](P, 1, 1, 14, 14, 1, 0); return ut(P); }); }

// ---------- figurerna ----------
// Egen figur för sjukhuset: ritas som materialytor i ett lager, ljussätts (ljus kant uppe till vänster, skugga nere till
// höger) och får sel-out-kontur. Ca 25 bildpunkter hög (barn ca 20), stort huvud, 2 punkters ögon med glimt, rosa kind.
const FW = 44, FH = 46, FOX = 22, FFY = 40;
function Lager(w, h){ const m = new Int16Array(w * h), tn = new Int8Array(w * h), M = [null];
  const L = { w, h,
    mat(r){ M.push(Array.isArray(r) ? { r } : { r: [r, r, r], flat: 1 }); return M.length - 1; },
    px(x, y, k){ x = Math.floor(x); y = Math.floor(y); if(k && x >= 0 && y >= 0 && x < w && y < h){ m[y * w + x] = k; tn[y * w + x] = 0; } },
    rect(x, y, rw, rh, k){ for(let j = 0; j < rh; j++) for(let i = 0; i < rw; i++) L.px(x + i, y + j, k); },
    at(x, y){ return x < 0 || y < 0 || x >= w || y >= h ? 0 : m[y * w + x]; },
    ton(x, y){ if(x >= 0 && y >= 0 && x < w && y < h && m[y * w + x]) tn[y * w + x] = 1; },
    spegla(){ for(let y = 0; y < h; y++) for(let x = 0; x < (w >> 1); x++){ const i = y * w + x, j = y * w + w - 1 - x, a = m[i], b = tn[i]; m[i] = m[j]; tn[i] = tn[j]; m[j] = a; tn[j] = b; } },
    till(P){ for(let y = 0; y < h; y++) for(let x = 0; x < w; x++){ const k = m[y * w + x]; if(!k) continue; const R = M[k]; let c = R.r[1];
      if(!R.flat){ const lf = L.at(x - 1, y) !== k, rt = L.at(x + 1, y) !== k, up = L.at(x, y - 1) !== k, dn = L.at(x, y + 1) !== k;
        if((rt && !lf) || (dn && !up && !lf)) c = R.r[2]; else if((lf && !rt) || (up && !dn && !rt)) c = R.r[0]; }
      if(tn[y * w + x]) c = mul(c, 0.8); P.px(x, y, c); } } };
  return L; }
const HARF = [[0xffb85c, 0xe8822e, 0xb4541e], [0xffe9a0, 0xf2c860, 0xc89438], [0xb88458, 0x8a5a34, 0x5e3a20], [0x6a6478, 0x46405a, 0x2c2840], [0xff9a8c, 0xe85a5c, 0xb0303e], [0xf2f0ec, 0xcfccd4, 0xa09cac], [0xf9b4cc, 0xf07aa8, 0xc0507c]];
// utseenden: hud 0–4, har (färg), fris (0 kort, 1 långt, 2 knut, 3 hästsvans, 4 flint, 5 afro, 6 tofsar), topp/byx (färg), kjol, kort (kort ärm), glas, skagg
const U = (hud, har, fris, topp, byx, x) => Object.assign({ hud, har, fris, topp, byx }, x);
const UTS = {
  patient: [U(0, 2, 0, 0xe0574a, 0x4e6e9c), U(1, 1, 1, 0xf6d050, 0x8a58b0, { kjol: 1 }), U(3, 3, 5, 0x40b8b0, 0x74829c, { kort: 1 }), U(2, 0, 3, 0x5a90dc, 0x8a603a, { rand: 1 }),
    U(4, 3, 0, 0xf6a04a, 0x3d4e88, { kort: 1 }), U(0, 5, 2, 0xb884d8, 0x7a6a78, { kjol: 1, glas: 1 }), U(1, 5, 4, 0x62b46a, 0x8a603a, { glas: 1, skagg: 1 }), U(2, 6, 6, 0xf592b8, 0x5a86c8, { kort: 1 })],
  barn: [U(0, 1, 0, 0x5a90dc, 0xc23e3a, { kort: 1 }), U(3, 3, 6, 0xf6d050, 0x40b8b0, { kjol: 1 }), U(1, 0, 3, 0x62b46a, 0x5a86c8, { rand: 1 }), U(4, 3, 5, 0xe0574a, 0x74829c, { kort: 1 })],
  lakare: [U(0, 2, 0, 0, 0x4e6e86, { glas: 1 }), U(3, 3, 2, 0, 0x5a546c), U(1, 1, 3, 0, 0x4e6e86), U(4, 5, 4, 0, 0x5a546c, { skagg: 1 })],
  skoterska: [U(1, 0, 2, 0, 0), U(2, 3, 0, 0, 0), U(4, 3, 5, 0, 0), U(0, 1, 6, 0, 0)],
  reception: [U(0, 1, 1, 0xd8648e, 0x5a546c, { kjol: 1 }), U(3, 3, 0, 0xe8a43c, 0x4e6e86, { glas: 1 }), U(1, 0, 5, 0x8a70c8, 0x5a546c, { kjol: 1 })],
  vaktmastare: [U(2, 2, 0, 0xf2d488, 0x4a78c8, { skagg: 1 }), U(0, 5, 0, 0xf2d488, 0x4a78c8), U(4, 3, 0, 0xf2d488, 0x4a78c8)],
};
export const LOOKS = { patient: 8, barn: 4, lakare: 4, skoterska: 4, reception: 3, vaktmastare: 3 };
const FN = { idle: 8, walk: 8, sit: 8, lie: 8, work: 4, happy: 6, sleep: 8 };
function pose(anim, fi){ const P = { hop: 0, bob: 0, lL: 0, lR: 0, dx: 0, aL: 'ner', aR: 'ner', sw: 0, oga: 'oppen', mun: 'liten', sit: false, nick: 0 };
  if(anim === 'walk'){ const s = Math.sin((fi & 7) / 8 * Math.PI * 2); P.bob = Math.abs(s) < 0.5 ? 1 : 0; P.lL = s > 0.5 ? 2 : s > 0.1 ? 1 : 0; P.lR = s < -0.5 ? 2 : s < -0.1 ? 1 : 0; P.dx = Math.round(s * 3); P.sw = Math.round(s * 1.4); }
  else if(anim === 'sit'){ P.sit = true; P.oga = (fi & 7) === 6 ? 'blink' : 'oppen'; P.aL = P.aR = 'kna'; }
  else if(anim === 'work'){ const i = fi & 3; P.aL = P.aR = 'fram'; P.sw = i < 2 ? 0 : 1; P.bob = i === 1 ? 1 : 0; }
  else if(anim === 'happy'){ const i = fi % 6; P.hop = [0, 2, 4, 4, 2, 0][i]; if(i > 0 && i < 5) P.aL = P.aR = 'upp'; P.sw = i & 1; P.oga = 'glad'; P.mun = 'oppen'; P.bob = i === 0 || i === 5 ? 1 : 0; }
  else if(anim === 'sleep'){ P.oga = 'blink'; P.nick = 1 + ((fi >> 2) & 1); P.bob = 1; P.zzz = 1; }
  else { P.bob = (fi & 7) >= 4 ? 1 : 0; P.oga = (fi & 7) === 6 ? 'blink' : 'oppen'; }
  return P; }
function figL(o, W, H, OX, FY, bara){
  const L = Lager(W, H), roll = UTS[o.roll] ? o.roll : 'patient', barn = roll === 'barn', u = UTS[roll][((o.look | 0) % LOOKS[roll] + LOOKS[roll]) % LOOKS[roll]];
  const sy = o.frisk ? '' : (o.symptom || ''), anim = FN[o.anim] ? o.anim : 'idle', fi = o.fi | 0, dir = o.dir & 3, v = anim === 'lie' ? 0 : dir === 2 ? 3 : dir, P = pose(anim, fi);
  if(o.frisk && P.mun === 'liten') P.mun = 'glad';
  if(sy === 'hicka' && (fi & 3) === 0 && !P.sit) P.hop += 1;
  if(sy === 'ballong' && !P.sit) P.hop += 1 + ((fi >> 2) & 1);
  if(sy === 'fot' && anim === 'walk') P.bob = (fi & 7) < 4 ? 2 : 0;
  if(sy === 'trott' && P.oga === 'oppen') P.oga = (fi & 7) < 6 ? 'halv' : 'blink';
  if(sy === 'ogon') P.oga = 'snurr';
  if((sy === 'mage' || sy === 'feber' || sy === 'vantar' || o.bebis) && P.aL !== 'upp') P.aL = P.aR = 'fram';
  if(sy === 'hosta' && (fi & 7) < 3 && P.aR !== 'upp') P.aR = 'mun';
  if(sy === 'frost' && anim !== 'walk' && (fi & 1)) OX += 1;
  // material
  const hud = PAL.hud[u.hud], mSk = L.mat(hud), mSk2 = L.mat(hud), mHr = L.mat(HARF[u.har]), fHrD = L.mat(HARF[u.har][2]);
  const TOPP = roll === 'lakare' ? [0xfffaf0, 0xfff1dc, 0xdcc8a8] : roll === 'skoterska' ? [MINT[1], MINT[2], MINT[3]] : R3(ramp(u.topp));
  const BYX = roll === 'skoterska' ? [MINT[2], MINT[3], MINT[4]] : R3(ramp(u.byx));
  const mTop = L.mat(TOPP), mArmL = L.mat(roll === 'vaktmastare' ? TOPP : TOPP), mArmR = L.mat(TOPP), mBot = L.mat(BYX), mBenL = L.mat(u.kjol ? hud : BYX), mBenR = L.mat(u.kjol ? hud : BYX);
  const mSkoL = L.mat(roll === 'skoterska' || roll === 'lakare' ? [0xfff8ec, 0xf0dfc2, 0xc8b494] : [0xc08850, 0x94603a, 0x664028]), mSkoR = L.mat(roll === 'skoterska' || roll === 'lakare' ? [0xfff8ec, 0xf0dfc2, 0xc8b494] : [0xc08850, 0x94603a, 0x664028]);
  const mHL = L.mat(hud), mHR = L.mat(hud), mGips = L.mat([0xfffdf4, 0xf4ead8, 0xd0c0a4]), mVit = L.mat([0xfffdf4, 0xf6ecd8, 0xd8c8ac]), mStal = L.mat([STAL[0], STAL[1], STAL[3]]), mTra = L.mat([TRA[0], TRA[1], TRA[3]]);
  const mSkj = L.mat(roll === 'lakare' ? [MINT[1], MINT[2], MINT[3]] : roll === 'vaktmastare' ? [0x8fb4f0, 0x4a78c8, 0x2e4e94] : [0xfffaf0, 0xfff1dc, 0xdcc8a8]);
  const mMossa = L.mat(roll === 'vaktmastare' ? [0x8fb4f0, 0x4a78c8, 0x2e4e94] : [0xfffdf4, 0xfff1dc, 0xdcc8a8]), mNalle = L.mat([0xe0a868, 0xc08850, 0x94603a]), mFilt = L.mat([0xfff4dc, 0xf9d0d8, 0xe0a8b8]);
  const F = c => L.mat(c), fOga = F(0x2a1a26), fVit = F(0xffffff), fKind = F(mix(hud[1], 0xf08070, 0.55)), fMun = F(0xa8323c), fSkD = F(hud[2]), fRod = F(0xf0483c), fRodL = F(0xffa090), fBla = F(0x5a9ae8), fBlaL = F(0xc8e8ff),
    fGul = F(0xf6d050), fGulL = F(0xfff6b0), fGron = F(0x86c860), fGrad = F(0xfff8ec), fMork = F(MORK), fGra = F(0x8a9ab8), fMint = F(MINT[2]), fLila = F(0xa874d0), fOr = F(0xf6a04a), fRosa = F(0xf592b8), fFeb = F(mix(hud[1], 0xf04030, 0.5)), fMoln = F(0xf4f0e8);
  const REGN = [fRod, fOr, fGul, fGron, fBla, fLila];
  const by = FY - P.hop;
  // ---------- liggande (huvudet åt vänster) ----------
  if(anim === 'lie'){ const hx = OX - 8, ty = by - 11;
    L.rect(OX - 4, by - 5, 2, 3, mSk2);
    L.rect(OX - 3, by - 7, 8, 6, mTop); L.rect(OX + 5, by - 6, 7, 5, mBot);
    if(u.kjol) L.rect(OX + 8, by - 5, 4, 4, mBenL);
    L.rect(OX + 12, by - 8, 2, 7, sy === 'fot' ? mGips : mSkoL);
    if(sy === 'ben'){ L.rect(OX + 5, by - 6, 9, 5, mGips); L.rect(OX + 12, by - 8, 2, 3, mGips); for(let i = 6; i < 13; i += 2) L.ton(OX + i, by - 5); }
    if(roll === 'lakare'){ L.rect(OX - 3, by - 5, 8, 1, mSkj); }
    if(sy === 'vantar' || sy === 'ballong'){ L.rect(OX - 1, by - 9, 5, 2, mTop); L.rect(OX, by - 10, 3, 1, mTop); }
    if(sy === 'glod'){ L.rect(OX - 1, by - 6, 4, 3, fGul); L.rect(OX, by - 5, 2, 1, fGulL); if(fi & 1){ L.px(OX, by - 9, fGulL); L.px(OX + 3, by - 9, fGulL); } }
    L.rect(OX - 2, by - 4, 5, 2, mArmL); L.rect(OX + 3, by - 4, 2, 2, mHL);
    if(sy === 'feber'){ L.rect(OX - 1, by - 10, 4, 4, mNalle); L.px(OX - 1, by - 11, mNalle); L.px(OX + 2, by - 11, mNalle); L.px(OX, by - 9, fMork); L.px(OX + 2, by - 9, fMork); }
    if(o.bebis){ L.rect(OX - 2, by - 10, 6, 4, mFilt); L.rect(OX - 2, by - 10, 2, 2, mSk2); L.px(OX - 1, by - 9, fOga); }
    if(sy === 'mage') for(let i = 0; i < 3; i++) L.px(OX + i * 2, by - 9 - ((fi + i * 2) & 3), fGron);
    if(P.oga === 'oppen' && (sy === 'trott' || (fi & 7) > 5)) P.oga = 'blink';
    huvud(0, hx, ty);
    return L; }
  // ---------- stående och sittande ----------
  const tl = barn ? 5 : 7, ll = barn ? 3 : 6, hipY = P.sit ? by - (barn ? 4 : 5) : by - 2 - ll + P.bob, tt = hipY - tl, ht = tt - 9 + P.nick;
  const kort = u.kort ? 2 : 99, overall = roll === 'vaktmastare', rock = roll === 'lakare';
  const benet = (x0, lift, mB, mS, hoger) => { const y1 = by - 3 - lift, g = sy === 'ben' && hoger, b = sy === 'fot' && hoger;
    for(let y = hipY; y <= y1; y++){ L.rect(x0, y, 3, 1, g ? mGips : (u.kjol && y > hipY + 1 ? mB : (u.kjol ? mBot : mB))); if(g && (y - hipY) % 2 === 1) L.ton(x0 + 1, y); }
    if(g){ L.rect(x0 - (v === 3 ? 0 : 0), y1 + 1, 3, 2, mGips); if(v === 3) L.px(x0 + 3, y1 + 2, mGips); }
    else { L.rect(x0, y1 + 1, 3, 2, b ? mGips : mS); if(v === 3) L.px(x0 + 3, y1 + 2, b ? mGips : mS); if(b){ L.ton(x0 + 1, y1 + 1); L.ton(x0, y1 + 2); L.ton(x0 + 2, y1 + 2); } } };
  const armF = (s, lage) => { const mA = s < 0 ? mArmL : mArmR, mH = s < 0 ? mHL : mHR, sx = s < 0 ? OX - 6 : OX + 4, sw = s < 0 ? P.sw : -P.sw;
    const rad = (x, y, i) => L.rect(x, y, 2, 1, i >= kort ? mH : mA);
    if(lage === 'upp'){ const x = s < 0 ? OX - 7 : OX + 5; for(let i = 0; i < 6; i++) L.rect(x + (i > 3 ? (s < 0 ? -1 : 1) * (P.sw ? 1 : 0) : 0), tt + 1 - i, 2, 1, i >= 4 || i >= kort ? mH : mA); return; }
    if(lage === 'fram'){ for(let i = 0; i < 3; i++) rad(sx, tt + i, i); const y = tt + 3, x = s < 0 ? OX - 6 : OX + 2 + (anim === 'work' ? P.sw : 0); L.rect(x, y, 4, 2, kort < 99 ? mH : mA); L.rect(s < 0 ? OX - 3 : OX + 1 + (anim === 'work' ? P.sw : 0), y, 2, 2, mH); return; }
    if(lage === 'mun'){ for(let i = 0; i < 2; i++) rad(sx, tt + i, i); L.rect(sx - 1 + (s < 0 ? 1 : 0), tt - 1, 2, 2, mA); L.rect(OX + 2, ht + 8, 2, 2, mH); return; }
    if(lage === 'kna'){ for(let i = 0; i < 4; i++) rad(sx, tt + i, i); L.rect(s < 0 ? OX - 5 : OX + 3, tt + 4, 2, 2, mH); return; }
    const n = tl - 1 + sw; for(let i = 0; i < n; i++) rad(sx, tt + i, i); L.rect(sx, tt + n, 2, 2, mH); };
  const armS = (lage, far) => { const mA = far ? mArmL : mArmR, mH = far ? mHL : mHR, sw = far ? -P.sw : P.sw; const t0 = L.w;
    const ton = (x, y) => { if(far){ L.ton(x, y); L.ton(x + 1, y); } };
    if(lage === 'upp'){ for(let i = 0; i < 6; i++){ const x = OX + (i >> 1), y = tt + 1 - i; L.rect(x, y, 2, 1, i >= 4 ? mH : mA); ton(x, y); } return; }
    if(lage === 'fram'){ for(let i = 0; i < 2; i++){ L.rect(OX - 1, tt + 1 + i, 2, 1, mA); } const e = anim === 'work' ? P.sw : 0; L.rect(OX - 1, tt + 3, 4 + e, 2, kort < 99 ? mH : mA); L.rect(OX + 3 + e, tt + 3, 2, 2, mH); return; }
    if(lage === 'mun'){ L.rect(OX - 1, tt + 1, 2, 2, mA); L.rect(OX + 1, tt, 2, 2, mA); L.rect(OX + 3, ht + 7, 2, 2, mH); return; }
    if(lage === 'kna'){ for(let i = 0; i < 3; i++) L.rect(OX - 1 + (i > 1 ? 1 : 0), tt + 1 + i, 2, 1, i >= kort ? mH : mA); L.rect(OX + 1, tt + 4, 2, 2, mH); return; }
    const n = tl - 1; for(let i = 0; i < n; i++){ const x = OX - 1 + Math.round(sw * 1.6 * i / n); L.rect(x, tt + 1 + i, 2, 1, i >= kort ? mH : mA); ton(x, tt + 1 + i); } const hx = OX - 1 + Math.round(sw * 1.6); L.rect(hx, tt + n, 2, 2, mH); ton(hx, tt + n); ton(hx, tt + n + 1); };
  // mage (gravid, ballong) och saker i famnen
  const famn = () => { const s = v === 3;
    if(sy === 'feber'){ const x = s ? OX + 1 : OX - 2, y = tt + 1; L.rect(x, y, 4, 4, mNalle); L.px(x, y - 1, mNalle); L.px(x + 3, y - 1, mNalle); L.px(x + (s ? 2 : 1), y + 1, fMork); if(!s) L.px(x + 2, y + 1, fMork); L.px(x + (s ? 3 : 1), y + 2, fGrad); }
    if(o.bebis){ const x = s ? OX : OX - 3, y = tt + 1; L.rect(x, y, 6, 4, mFilt); L.rect(x, y, 2, 2, mSk2); L.px(x + 1, y + 1, fOga); L.px(x + 2, y, fRosa); L.ton(x + 4, y + 2); }
    if(sy === 'mage') for(let i = 0; i < 3; i++){ const k = (fi + i * 3) & 7; if(k < 6) L.px((s ? OX + 5 : OX + 6) + (i & 1) * 2 + ((k >> 1) & 1), tt + 3 - k - i, i === 1 ? fGulL : fGron); } };
  const magen = () => { if(v === 1) return; const stor = sy === 'ballong';
    if(sy === 'vantar' || stor){ if(v === 3){ L.rect(OX + 3, tt + 2, stor ? 3 : 2, tl - 2, mTop); L.rect(OX + 3, tt + 3, stor ? 4 : 3, tl - 4, mTop); }
      else { L.rect(OX - 5, tt + 2, 10, tl - 2, mTop); if(stor) L.rect(OX - 6, tt + 3, 12, tl - 4, mTop); L.px(OX - 2, tt + 3, fVit); } }
    if(sy === 'glod'){ const x = v === 3 ? OX : OX - 2; L.rect(x - 1, tt + 2, v === 3 ? 5 : 6, 3, fGul); L.rect(x, tt + 1, v === 3 ? 3 : 4, 5, fGul); L.rect(x, tt + 2, v === 3 ? 3 : 4, 3, fGulL); L.rect(x + 1, tt + 3, v === 3 ? 1 : 2, 1, fVit);
      if(fi & 1){ L.px(x - 1, tt + 1, fGulL); L.px(x + (v === 3 ? 3 : 4), tt + 1, fGulL); L.px(x - 1, tt + 5, fGulL); L.px(x + (v === 3 ? 3 : 4), tt + 5, fGulL); } else { L.px(x + 1, tt + 1, fGulL); L.px(x + 1, tt + 5, fGulL); } } };
  const balen = () => {
    if(v === 3){ L.rect(OX - 3, tt, 6, tl, mTop); if(!rock && !overall) L.rect(OX - 3, tt + tl - 1, 6, 1, mBot);
      if(u.rand) for(let i = 1; i < tl - 1; i += 2) for(let x = -3; x < 3; x++) L.ton(OX + x, tt + i);
      if(rock){ L.rect(OX - 3, hipY, 6, 2, mTop); L.rect(OX + 2, tt + 1, 1, tl - 1, mSkj); L.px(OX + 2, tt + 1, fGra); L.px(OX + 3, tt + 2, fGra); L.px(OX + 2, tt + 3, fGul); }
      if(overall){ L.rect(OX - 3, tt, 6, 2, mSkj); L.rect(OX - 3, tt + 2, 6, tl - 2, mBot); L.rect(OX, tt, 1, 2, mBot); L.px(OX, tt + 2, fGul); }
      if(roll === 'skoterska'){ L.px(OX + 2, tt, mSk); L.px(OX + 1, tt + 3, fGrad); }
      if(roll === 'reception'){ L.rect(OX + 2, tt, 1, tl - 1, mSkj); L.px(OX + 1, tt + 2, fGul); }
      if(u.kjol) L.rect(OX - 4, hipY, 8, 3, mBot);
      return; }
    L.rect(OX - 4, tt, 8, tl, mTop); if(!rock && !overall) L.rect(OX - 4, tt + tl - 1, 8, 1, mBot);
    if(u.rand) for(let i = 1; i < tl - 1; i += 2) for(let x = -4; x < 4; x++) L.ton(OX + x, tt + i);
    if(rock){ L.rect(OX - 4, hipY, 8, 2, mTop);
      if(v === 0){ L.rect(OX - 1, tt, 2, tl, mSkj); L.rect(OX - 1, hipY, 2, 2, mBot); L.ton(OX - 2, tt + 1); L.ton(OX + 1, tt + 1); L.px(OX + 2, tt + 4, fRod); L.px(OX + 2, tt + 5, fGra);
        L.px(OX - 2, tt, fGra); L.px(OX + 1, tt, fGra); L.px(OX - 2, tt + 1, fGra); L.px(OX + 1, tt + 1, fGra); L.px(OX - 2, tt + 2, fGra); L.px(OX - 2, tt + 3, fGul); }
      else { L.ton(OX - 1, tt + tl); L.rect(OX - 2, tt, 4, 1, fGra); } }
    if(overall){ L.rect(OX - 4, tt, 8, 2, mSkj); L.rect(OX - 4, tt + 2, 8, tl - 2, mBot);
      if(v === 0){ L.px(OX - 3, tt, mBot); L.px(OX + 2, tt, mBot); L.px(OX - 3, tt + 1, mBot); L.px(OX + 2, tt + 1, mBot); L.px(OX - 3, tt + 2, fGul); L.px(OX + 2, tt + 2, fGul); L.rect(OX - 1, tt + 4, 2, 2, mSkj); }
      else { L.px(OX - 3, tt, mBot); L.px(OX + 2, tt, mBot); L.px(OX - 2, tt + 1, mBot); L.px(OX + 1, tt + 1, mBot); } }
    if(roll === 'skoterska' && v === 0){ L.px(OX - 1, tt, mSk); L.px(OX, tt, mSk); L.rect(OX + 1, tt + 3, 2, 2, mTop); L.ton(OX + 1, tt + 3); L.ton(OX + 2, tt + 3); L.px(OX - 3, tt + 2, fGrad); L.px(OX - 3, tt + 3, fRod); }
    if(roll === 'reception' && v === 0){ L.rect(OX - 1, tt, 2, tl - 1, mSkj); L.px(OX - 2, tt + 2, fGul); L.px(OX - 2, tt + 4, fGul); L.px(OX - 1, tt, mSk); L.px(OX, tt, mSk); }
    if(roll === 'patient' || barn){ if(v === 0 && !u.rand){ L.px(OX - 1, tt, mSk); L.px(OX, tt, mSk); if(u.kjol) L.px(OX - 2, tt + 2, fGrad); } }
    if(u.kjol){ L.rect(OX - 5, hipY, 10, 3, mBot); for(let x = -4; x < 5; x += 3) L.ton(OX + x, hipY + 1); } };
  const prickarK = () => { if(sy !== 'regnbage' && sy !== 'prickar') return; const pts = v === 3 ? [[-2, 1], [1, 3], [-1, 5]] : [[-3, 1], [2, 2], [-1, 4], [3, 5], [-6, 3], [5, 4]];
    pts.forEach((q, i) => { if(i < tl) L.rect(OX + q[0], tt + Math.min(q[1], tl - 1), i < 4 && v !== 3 ? 2 : 1, 1, sy === 'regnbage' ? REGN[(i + (fi >> 1)) % 6] : [fRod, fBla, fGul, fGron][i & 3]); }); };
  function huvud(vy, cx, ty){ const f = u.fris, hp = (x, r, k) => L.px(cx + x, ty + r, k), hr = (a, b, r, k) => { for(let x = a; x <= b; x++) L.px(cx + x, ty + r, k); };
    const zzz = () => { const k = (fi >> 1) & 3, zx = cx + 6, zy = ty - 2 - k; hr(6, 8, -2 - k, fLila); L.px(zx + 1, zy + 1, fLila); hr(6, 8, -k, fLila); if(k > 0){ hr(10, 11, -6 - k, fLila); hp(10, -5 - k, fLila); hr(10, 11, -4 - k, fLila); } };
    const bi = () => { const a = (fi & 7) / 8 * Math.PI * 2, x = cx + Math.round(Math.cos(a) * 8) - 1, y = ty + 1 + Math.round(Math.sin(a) * 3); L.px(x, y, fGul); L.px(x + 1, y, fMork); L.px(x + 2, y, fGul); L.px(x, y + 1, fMork); L.px(x + 1, y + 1, fGul); L.px(x + 2, y + 1, fMork); L.px(x + (fi & 1), y - 1, fVit); L.px(x + 1 + (fi & 1), y - 1, fBlaL); };
    const ringar = () => { if((fi & 3) > 1) return; const k = fi & 1; const ring = (x, y, s) => { hr(x + 1, x + s - 2, y, fBlaL); hr(x + 1, x + s - 2, y + s - 1, fBlaL); for(let j = 1; j < s - 1; j++){ hp(x, y + j, fBlaL); hp(x + s - 1, y + j, fBlaL); } }; ring(5, -3 - k, 4); if(k) ring(8, -9, 5); };
    const kastrull = (x0, x1, bak) => { for(let r = -3; r <= 2; r++) hr(x0, x1, r, mStal); hr(x0 - 1, x1 + 1, 3, mStal); for(let x = x0 - 1; x <= x1 + 1; x++) L.ton(cx + x, ty + 3); hr(bak ? x0 - 5 : x1 + 1, bak ? x0 - 1 : x1 + 5, -1, fMork); hp(x0 + 2, -2, fVit); hp(x0 + 2, -1, fVit); };
    const bula = (x0) => { const mB = L.mat([mix(hud[0], 0xff9a84, 0.4), mix(hud[1], 0xf07060, 0.45), mix(hud[2], 0xc04040, 0.4)]); hr(x0 + 1, x0 + 4, -5, mB); for(let r = -4; r <= -1; r++) hr(x0, x0 + 5, r, mB); hr(x0 + 1, x0 + 4, -3, fGrad); hp(x0 + 2, -4, fGrad); hp(x0 + 3, -4, fGrad); hp(x0 + 2, -2, fGrad); hp(x0 + 3, -2, fGrad);
      if(fi & 2){ hp(x0 - 3, -5, fGul); hp(x0 + 8, -3, fGul); } else { hp(x0 - 2, -3, fGul); hp(x0 + 7, -6, fGul); } };
    const rosett = (x) => { hr(x - 2, x - 1, -2, mVit); hr(x + 1, x + 2, -2, mVit); hr(x - 2, x + 2, -1, mVit); hp(x - 2, 0, mVit); hp(x + 2, 0, mVit); };
    const hatt = () => {
      if(roll === 'skoterska'){ const b = vy === 3 ? 1 : 0; hr(-3, 2 - b, -1, mMossa); hr(-4, 3 - b, 0, mMossa); hr(-4, 3 - b, 1, fMint); if(vy !== 1){ hp(vy === 3 ? 0 : -1, 0, fRod); if(vy === 0) hp(0, 0, fRod); } }
      if(roll === 'vaktmastare'){ if(vy === 3){ hr(-3, 1, -1, mMossa); hr(-4, 2, 0, mMossa); hr(-5, 3, 1, mMossa); hr(-5, 3, 2, mMossa); hr(2, 7, 3, mMossa); for(let x = 2; x <= 7; x++) L.ton(cx + x, ty + 3); }
        else { hr(-3, 2, -1, mMossa); hr(-4, 3, 0, mMossa); hr(-5, 4, 1, mMossa); hr(-5, 4, 2, mMossa); if(vy === 0){ hr(-5, 4, 3, mMossa); for(let x = -5; x <= 4; x++) L.ton(cx + x, ty + 3); hp(-1, 1, fGul); hp(0, 1, fGul); } else { hp(-1, 3, fGul); hp(0, 3, fGul); } } }
      if(roll === 'reception'){ if(vy === 3){ for(let r = -1; r <= 3; r++) hp(-2, r, fMork); L.rect(cx - 3, ty + 4, 3, 3, fMork); hp(-2, 5, fGra); hp(-1, 7, fMork); hp(0, 8, fMork); hp(1, 8, fMork); hp(2, 8, fRod); }
        else { hr(-3, 2, -1, fMork); hp(-4, 0, fMork); hp(3, 0, fMork); hp(-5, 1, fMork); hp(4, 1, fMork); hp(-6, 2, fMork); hp(5, 2, fMork); L.rect(cx - 7, ty + 3, 2, 4, fMork); L.rect(cx + 5, ty + 3, 2, 4, fMork); hp(-7, 4, fGra); hp(5, 4, fGra); if(vy === 0){ hp(5, 7, fMork); hp(4, 8, fMork); hp(3, 8, fRod); } } } };
    if(vy === 3){   // profil, tittar åt höger
      if(f === 1) for(let r = 3; r <= 11; r++) hr(r > 8 ? -7 : -6, -4, r, mHr);
      if(f === 3) [[-6, 3], [-7, 4], [-7, 5], [-7, 6], [-6, 7], [-6, 8], [-7, 9]].forEach(q => { hp(q[0], q[1], mHr); hp(q[0] + 1, q[1], mHr); });
      if(f === 5) for(let r = -2; r <= 6; r++){ const w = r < -1 ? 3 : r < 0 ? 5 : r > 5 ? 4 : 6; hr(-1 - w, -1 + w - (r > 3 ? 4 : 0), r, mHr); }
      if(f === 6){ L.rect(cx - 8, ty + 4, 3, 4, mHr); hp(-6, 3, fRod); }
      const tk = f === 4 ? mSk : mHr; hr(-3, 1, 0, tk); hr(-4, 2, 1, tk); hr(-5, 3, 2, tk);
      hr(-5, f === 4 ? -4 : 1, 3, mHr); hr(f === 4 ? -3 : 2, 3, 3, mSk); hr(-5, f === 4 ? -4 : -2, 4, mHr); hr(f === 4 ? -3 : -1, 3, 4, mSk);
      hr(-5, -3, 5, mHr); hr(-2, 3, 5, mSk); hr(-5, -3, 6, mHr); hr(-2, 3, 6, mSk); hp(4, 6, mSk); hr(-4, 3, 7, mSk); hp(-4, 7, mHr); hr(-3, 2, 8, mSk); hp(-2, 5, fSkD);
      if(f === 4){ hp(-5, 2, mHr); hp(-1, 1, fVit); }
      if(f === 2){ hr(-5, -4, -2, mHr); hr(-6, -3, -1, mHr); hr(-6, -4, 0, mHr); }
      if(sy === 'feber') hr(0, 3, 4, fFeb);
      if(P.oga === 'blink' || P.oga === 'halv'){ hp(1, 6, fOga); hp(2, 6, fOga); if(P.oga === 'halv'){ hp(1, 7, fSkD); hp(2, 7, fSkD); } }
      else if(P.oga === 'glad'){ hp(1, 5, fOga); hp(2, 5, fOga); }
      else if(P.oga === 'snurr'){ hr(1, 2, 5, fVit); hr(1, 2, 6, fVit); hp(1 + ((fi + 1) >> 1 & 1), 5 + (fi >> 1 & 1), fOga); }
      else { hp(2, 5, fOga); hp(2, 6, fOga); hp(1, 5, fVit); }
      hp(0, 7, fKind); if(P.mun === 'oppen'){ hp(3, 7, fMun); hp(2, 7, fMun); hp(3, 8, fMun); } else if(P.mun === 'glad'){ hp(3, 7, fMun); hp(2, 8, fMun); } else hp(3, 7, fMun);
      if(u.glas){ hp(1, 4, fGra); hp(2, 4, fGra); hp(3, 4, fGra); hp(0, 5, fGra); hp(-1, 5, fGra); hp(3, 5, fGra); }
      if(u.skagg){ hr(2, 4, 7, fHrD); }
      if(sy === 'snuva'){ hp(4, 6, fRod); hp(5, 6, fRod); hp(4, 5, fRodL); if(fi & 2) hp(5, 8, fBlaL); }
      if(sy === 'frost'){ hp(4, 6, fBla); hp(5, 6, fBla); hp(5, 7, fBlaL); hp(5, 8, fBlaL); }
      if(sy === 'blatunga'){ hp(3, 7, fMun); hr(3, 5, 8, fBla); hr(4, 5, 9, fBla); hp(5, 10, fBla); hp(4, 8, fBlaL); }
      if(sy === 'tand'){ hp(4, 7, mSk); hp(3, 7, fRodL); for(let r = 0; r <= 8; r++) hp(-1, r, mVit); rosett(-1); }
      if(sy === 'prickar' || sy === 'regnbage') [[0, 4], [3, 5], [-1, 6], [1, 8]].forEach((q, i) => hp(q[0], q[1], sy === 'regnbage' ? REGN[(i + (fi >> 1)) % 6] : [fRod, fBla, fGron, fGul][i]));
      if(sy === 'glitter'){ [[0, 6], [-1, 7], [3, 6]].forEach((q, i) => hp(q[0], q[1], (fi + i) & 2 ? fGul : fVit)); if(fi & 2){ hp(7, 2, fVit); hp(6, 2, fGul); hp(8, 2, fGul); hp(7, 1, fGul); hp(7, 3, fGul); } else { hp(-8, 5, fVit); hp(7, 7, fGul); } }
      hatt();
      if(sy === 'kastrull') kastrull(-6, 4, true);
      if(sy === 'bula') bula(-3);
      if(sy === 'hosta' && (fi & 7) < 3){ hr(6, 8, 6, fMoln); hr(5, 9, 7, fMoln); hr(6, 8, 8, fMoln); if(fi & 7){ hp(11, 6, fMoln); hp(12, 8, fMoln); } }
    } else {
      const bak = vy === 1;
      if(f === 5) for(let r = -2; r <= 6; r++){ const w = r < -1 ? 4 : r < 0 ? 6 : r > 5 ? 5 : 7; hr(-w, w - 1, r, mHr); }
      if(f === 1 && !bak) for(let r = 3; r <= 10; r++){ hp(-6, r, mHr); hp(5, r, mHr); if(r >= 7){ hp(-5, r, mHr); hp(4, r, mHr); } }
      if(f === 6) for(const x of [-8, 5]){ L.rect(cx + x, ty + 3, 3, 4, mHr); hp(x < 0 ? -6 : 5, 2, fRod); }
      if(f === 3 && !bak){ hp(5, 5, mHr); hp(5, 6, mHr); hp(6, 6, mHr); hp(6, 7, mHr); hp(5, 7, mHr); hp(6, 8, mHr); hp(6, 9, mHr); hp(5, 4, fRod); }
      const tk = f === 4 ? mSk : mHr; hr(-3, 2, 0, tk); hr(-4, 3, 1, tk); hr(-5, 4, 2, tk);
      if(bak){ for(let r = 3; r <= 7; r++) hr(r > 6 ? -4 : -5, r > 6 ? 3 : 4, r, mHr); hr(-2, 1, 8, mSk);
        if(f === 4){ hr(-4, 3, 3, mSk); hp(-1, 1, fVit); } else { L.ton(cx - 3, ty + 5); L.ton(cx, ty + 6); L.ton(cx + 2, ty + 4); }
        if(f === 1) for(let r = 3; r <= 10; r++){ hr(r > 9 ? -3 : r > 7 ? -4 : -5, r > 9 ? 2 : r > 7 ? 3 : 4, r, mHr); if(r > 4){ L.ton(cx - 2, ty + r); if(r > 6) L.ton(cx + 1, ty + r); } }
        if(f === 3){ hp(-1, 3, fRod); hp(0, 3, fRod); for(let r = 4; r <= 11; r++){ hp(-1, r, mHr); hp(0, r, mHr); if(r > 5 && r < 10){ hp(-2, r, mHr); hp(1, r, mHr); } } }
      } else {
        hr(-5, 4, 3, f === 4 ? mSk : mHr); if(f === 4){ hp(-5, 2, mHr); hp(4, 2, mHr); hp(-5, 3, mHr); hp(4, 3, mHr); hp(-2, 1, fVit); } else { hp(-2, 3, mSk); hp(-1, 3, mSk); hp(2, 3, mSk); }
        for(let r = 4; r <= 6; r++){ hr(-5, 4, r, mSk); if(r < 6){ hp(-5, r, mHr); hp(4, r, mHr); } }
        hr(-4, 3, 7, mSk); hr(-3, 2, 8, mSk);
        if(sy === 'feber'){ hr(-4, 3, 4, fFeb); hp(5, 3, fBlaL); hp(5, 4, fBla); }
        if(sy === 'tand'){ hp(5, 6, mSk); hp(5, 7, mSk); hp(4, 7, mSk); hp(3, 6, fRodL); hp(4, 6, fRodL); }
        if(P.oga === 'blink'){ hr(-4, -3, 6, fOga); hr(2, 3, 6, fOga); }
        else if(P.oga === 'halv'){ hr(-4, -3, 6, fOga); hr(2, 3, 6, fOga); hr(-4, -3, 5, fSkD); hr(2, 3, 5, fSkD); hr(-4, -3, 7, fSkD); hr(2, 3, 7, fSkD); }
        else if(P.oga === 'glad'){ hr(-4, -3, 5, fOga); hr(2, 3, 5, fOga); hp(-5, 6, fOga); hp(-2, 6, fOga); hp(1, 6, fOga); hp(4, 6, fOga); }
        else if(P.oga === 'snurr'){ for(const x of [-4, 2]){ hr(x, x + 1, 5, fVit); hr(x, x + 1, 6, fVit); const k = (fi + (x > 0 ? 2 : 0)) & 3; hp(x + (k === 1 || k === 2 ? 1 : 0), 5 + (k > 1 ? 1 : 0), fOga); } if(fi & 2){ hp(-7, 1, fGul); hp(6, -1, fGul); } else { hp(-6, -1, fGul); hp(7, 2, fGul); } }
        else { hp(-4, 5, fVit); hp(-3, 5, fOga); hr(-4, -3, 6, fOga); hp(2, 5, fVit); hp(3, 5, fOga); hr(2, 3, 6, fOga); }
        if(P.oga !== 'halv'){ hp(-4, 7, fKind); hp(3, 7, fKind); }
        const nasa = sy === 'snuva' || sy === 'frost', my = nasa || u.skagg ? 8 : 7;
        if(sy === 'blatunga'){ hr(-2, 1, 7, fMun); hr(-1, 0, 8, fBla); hr(-1, 0, 9, fBla); hr(-1, 0, 10, fBla); hp(-1, 8, fBlaL); }
        else if(P.mun === 'oppen'){ hr(-1, 0, my, fMun); if(my === 7){ hr(-1, 0, 8, fMun); hp(-1, 7, fVit); hp(0, 7, fVit); } }
        else if(P.mun === 'glad'){ if(my === 7){ hp(-2, 7, fMun); hp(1, 7, fMun); hr(-1, 0, 8, fMun); } else hr(-1, 0, 8, fMun); }
        else hr(-1, 0, my, fMun);
        if(u.skagg){ hr(-2, 1, 7, fHrD); hp(-3, 8, fHrD); hp(2, 8, fHrD); }
        if(u.glas){ hr(-5, -2, 4, fGra); hr(1, 4, 4, fGra); hp(-2, 5, fGra); hp(1, 5, fGra); hp(-1, 4, fGra); hp(0, 4, fGra); hp(-5, 5, fGra); hp(4, 5, fGra); }
        if(sy === 'snuva'){ hr(-1, 0, 6, fRod); hr(-1, 0, 7, fRod); hp(-1, 6, fRodL); if(fi & 2) hp(1, 8, fBlaL); if((fi & 7) === 5){ hp(-7, 6, fRodL); hp(6, 6, fRodL); } }
        if(sy === 'frost'){ hr(-1, 0, 6, fBla); hp(-1, 6, fBlaL); hp(0, 7, fBlaL); if(fi & 2){ hp(-7, 3, fBlaL); hp(6, 5, fVit); } else { hp(6, 2, fBlaL); hp(-7, 6, fVit); } }
        if(sy === 'prickar' || sy === 'regnbage') [[-1, 4], [1, 5], [-2, 6], [-5, 6], [4, 6], [1, 8], [-2, 8]].forEach((q, i) => hp(q[0], q[1], sy === 'regnbage' ? REGN[(i + (fi >> 1)) % 6] : [fRod, fBla, fGron, fGul][i & 3]));
        if(sy === 'glitter'){ [[-2, 6], [1, 6], [-1, 5], [-5, 7], [4, 7]].forEach((q, i) => hp(q[0], q[1], (fi + i) & 2 ? fGul : fVit)); const s = (x, y) => { hp(x, y, fVit); hp(x - 1, y, fGul); hp(x + 1, y, fGul); hp(x, y - 1, fGul); hp(x, y + 1, fGul); }; if(fi & 2) s(7, 1); else s(-8, 4); hp(fi & 2 ? -7 : 6, fi & 2 ? 8 : 7, fGulL); }
      }
      if(f === 2){ hr(-1, 0, -3, mHr); hr(-2, 1, -2, mHr); hr(-2, 1, -1, mHr); }
      if(sy === 'tand'){ for(let r = 2; r <= 7; r++) hp(-5, r, mVit); for(let r = 2; r <= 4; r++) hp(4, r, mVit); if(!bak){ hp(6, 5, mVit); hp(6, 6, mVit); hp(6, 7, mVit); hp(5, 8, mVit); hr(-4, 4, 8, mVit); hp(5, 5, mVit); } else { hr(-5, 4, 5, mVit); } rosett(0); }
      hatt();
      if(sy === 'kastrull') kastrull(-6, 5, false);
      if(sy === 'bula') bula(-1);
      if(sy === 'hosta' && !bak && (fi & 7) < 3){ hr(6, 8, 6, fMoln); hr(5, 9, 7, fMoln); hr(6, 8, 8, fMoln); if(fi & 7){ hp(11, 6, fMoln); hp(12, 8, fMoln); } }
    }
    if(sy === 'trott' || P.zzz) zzz();
    if(sy === 'surr') bi();
    if(sy === 'hicka') ringar();
  }
  if(bara === 'huvud'){ L.rect(OX - 4, ht + 9, 8, 4, mTop); if(rock){ L.rect(OX - 1, ht + 9, 2, 4, mSkj); } if(overall){ L.rect(OX - 4, ht + 9, 8, 2, mSkj); L.px(OX - 3, ht + 9, mBot); L.px(OX + 2, ht + 9, mBot); L.rect(OX - 4, ht + 11, 8, 2, mBot); } huvud(0, OX, ht); return L; }
  const krycka = () => { if(sy !== 'ben') return; const x = v === 3 ? OX + 4 : OX + 7; L.rect(x, tt + 2, 1, by - tt - 2, mTra); L.rect(x - 1, tt + 1, 3, 1, mTra); L.rect(x - 1, tt + 5, 2, 1, mTra); };
  if(v === 3){
    if(P.sit){ L.rect(OX - 2, hipY, 6, 3, mBot); L.rect(OX + 2, hipY + 1, 3, by - 2 - hipY - 1, u.kjol ? mBenR : mBot); L.rect(OX + 2, by - 2, 3, 2, sy === 'fot' ? mGips : mSkoR); L.px(OX + 5, by - 1, sy === 'fot' ? mGips : mSkoR);
      if(sy === 'ben'){ L.rect(OX + 2, hipY, 3, by - hipY, mGips); L.px(OX + 5, by - 1, mGips); L.ton(OX + 3, hipY + 2); L.ton(OX + 3, by - 2); } }
    else { const x0 = OX - 2; benet(x0 - P.dx, P.lR, mBenL, mSkoL, false); for(let y = hipY; y < by; y++) for(let i = 0; i < 4; i++) if(L.at(x0 - P.dx + i, y)) L.ton(x0 - P.dx + i, y);
      if(anim === 'walk' && P.aL === 'ner') armS('ner', true);
      benet(x0 + P.dx, P.lL, mBenR, mSkoR, true); }
    balen(); magen(); huvud(3, OX, ht); krycka(); armS(P.aR, false); famn();
    prickarK();
  } else {
    if(P.sit){ L.rect(OX - 4, hipY, 8, 2, u.kjol ? mBot : mBot); benet(OX - 4, 0, mBenL, mSkoL, false); benet(OX + 1, 0, mBenR, mSkoR, true); if(!u.kjol){ L.ton(OX - 1, hipY + 1); } }
    else { benet(OX - 4, P.lL, mBenL, mSkoL, false); benet(OX + 1, P.lR, mBenR, mSkoR, true); }
    balen(); magen();
    if(v === 0){ krycka(); armF(-1, P.aL); armF(1, P.aR); huvud(0, OX, ht); famn(); }
    else { huvud(1, OX, ht); armF(-1, P.aL === 'fram' || P.aL === 'mun' || P.aL === 'kna' ? 'ner' : P.aL); armF(1, P.aR === 'fram' || P.aR === 'mun' || P.aR === 'kna' ? 'ner' : P.aR); krycka(); }
    prickarK();
  }
  if(dir === 2) L.spegla();
  return L; }
const FIG = new Map();
export function figur(g, o, x, y){ const n = FN[o.anim] || 8, fi = (((o.fi | 0) % n) + n) % n, sy = o.frisk ? '' : (o.symptom || '');
  const key = o.roll + '|' + (o.look | 0) + '|' + o.anim + '|' + (o.dir & 3) + '|' + fi + '|' + sy + '|' + (o.frisk ? 1 : 0) + (o.bebis ? 1 : 0);
  let c = FIG.get(key);
  if(!c){ if(FIG.size > 3000) FIG.clear(); const L = figL(Object.assign({}, o, { fi }), FW, FH, FOX, FFY), P = Pix(FW, FH); L.till(P);
    c = ut(P, o.anim === 'lie' ? null : [FOX, FFY - 1, o.roll === 'barn' ? 5 : 6, 2]); FIG.set(key, c); }
  rit(g, c, x - FOX * 2, y - FFY * 2); }
export function portratt(roll, look){ return memo('por' + roll + (look | 0), () => { const P = Pix(20, 20); figL({ roll, look, anim: 'idle', dir: 0, fi: 0 }, 20, 20, 10, roll === 'barn' ? 24 : 29).till(P); return ut(P); }); }
// huvudet ensamt i en 16×16-ruta (rollikonerna)
function huvudIkon(P, roll, look, symptom){ figL({ roll, look, anim: 'idle', dir: 0, fi: 2, symptom }, 16, 16, 8, 16 + 14, 'huvud').till(P); }

// ---------- småbilderna 10×10 (skyltar, pratbubblor, rums- och sjukdomsikoner) ----------
const GIPS10 = ['..WWWW....', '..WWWW....', '..WwWW....', '..WWWW....', '..WwWW....', '..WWWW....', '..WWWWWW..', '..WwWWWWH.', '..WWWWWWh.', '..wwwwww..'];
const ROLL10 = ['..........', '..WWWWW...', '.WwwwwWW..', '.WwKKwWWW.', '.WwwwwWWw.', '..WWWWWWw.', '...WWWWWw.', '...WWWWWw.', '...WwWwWw.', '...w.w.w..'];
const KOPP10 = ['...W..W...', '..W..W....', '...W..W...', '..........', '.WWWWWWW..', '.WTTTTTWWW', '.WWWWWWW.W', '.WWWWWWWWw', '..WWWWWw..', '.wwwwwwww.'];
const GLYF = {
  rum_reception: ['....GG....', '....gg....', '...YGGG...', '..YGGGGg..', '..YGGGGg..', '.YGGGGGGg.', '.YGGGGGGg.', '.gggggggg.', 'uuuuuuuuuu', '.tttttttt.'],
  rum_vantrum: ['..MM......', '..MN......', '..MN......', '..MN......', '..MN......', '..MNNNNNN.', '..MMMMMMm.', '..t.....t.', '..t.....t.', '..t.....t.'],
  rum_unders: ['.K....K...', '.z....z...', '.z....z...', '.z....z...', '.zz..zz...', '..zzzz....', '...zz.....', '...zz.GG..', '...zzGYYG.', '....zzGG..'],
  rum_apotek: ['......RR..', '.....RPRR.', '....RPRRR.', '...WRRRRr.', '..WWWRRr..', '.WWWWWr...', '.WWWWw....', '.WWWw.....', '..ww......', '..........'],
  rum_wc: ROLL10,
  rum_labb: ['...ZZZZ...', '....ZZ....', '....ZZ....', '....ZZ....', '...ZZZZ...', '..ZEEEEZ..', '..EFEEEe..', '.EFEEEEEe.', '.EEEEEEee.', '..eeeeee..'],
  rum_rontgen: ['KKKKKKKKKK', 'KCCKKKKCCK', 'KCCCKKCCCK', 'KKCCCCCCKK', 'KKKCCCCKKK', 'KKKCCCCKKK', 'KKCCCCCCKK', 'KCCCKKCCCK', 'KCCKKKKCCK', 'KKKKKKKKKK'],
  rum_gips: GIPS10,
  rum_tand: ['..........', '.WWW..WWW.', 'WWWWWWWWWW', 'WWWWWWWWWw', 'WWWWWWWWWw', '.WWWWWWWw.', '.WWWWWWWw.', '.WWw..WWw.', '.WWw..WWw.', '..w....w..'],
  rum_cafe: KOPP10,
  rum_barn: ['.TT....TT.', 'TUUT..TUUT', 'TTTTTTTTTT', '.TTTTTTTT.', '.TKTTTTKT.', '.TTTTTTTT.', '.TTUUUUTT.', '.TTUKKUTT.', '..TUUUUT..', '...tttt...'],
  rum_vardsal: ['..........', 'B.........', 'B.........', 'BWW.......', 'BWWMMMMMMB', 'BWWMMMMMMB', 'BBBBBBBBBB', 'Bbbbbbbbbb', 'B........B', 'B........B'],
  rum_akut: ['....Y.....', '.Y..Y..Y..', '..Y...Y...', '....RR....', '...RPRR...', '..RPRRRR..', '..RPRRRr..', '..RRRRRr..', '.SSSSSSSS.', '.ssssssss.'],
  rum_ambulans: ['....BB....', '.WWWWWWWW.', '.WCCCCCCW.', '.WCCCCCCW.', '.WWWWWWWW.', '.WWWRRWWW.', '.WWRRRRWW.', '.WWWRRWWW.', '.YwwwwwwY.', '.KK....KK.'],
  rum_operation: ['....SS....', '....SS....', '..SSSSSS..', '.SSYYYYSS.', '.SYYYYYYs.', '..ssssss..', '..........', '.Y..Y..Y..', 'Y...Y...Y.', '..........'],
  rum_personalrum: ['..........', '.MMMMMMM..', '.MNMMMMMMM', '.MMRMRMM.M', '.MMRRRMM.M', '.MMMRMMMMM', '.MMMMMMm..', '.MMMMMMm..', '..mmmmm...', '..........'],
  rum_ogon: ['..........', '..........', '...KKKK...', '.KKWWWWKK.', 'KWWBBBBWWK', 'KWWBKKBWWK', '.KKWBBWKK.', '...KKKK...', '..........', '..........'],
  rum_skanner: ['...ZZZZ...', '.ZZSSSSZZ.', '.ZSBBBBSs.', 'ZSBKKKKBSs', 'ZSBKKKKBSs', 'ZSBKKKKBSs', 'ZSBKKKKBSs', '.ZSBBBBSs.', '.ZSSSSSss.', '...ssss...'],
  rum_bb: ['....HH....', '....HH....', '...DDDD...', '...WWWW...', '..WWWWWW..', '..WCWWWw..', '..WCWWWw..', '..WWWWWw..', '..WCWWWw..', '..wwwwww..'],
  sjuk_snuva: ['..........', '...RRRR...', '..RPPRRR..', '.RPPRRRRR.', '.RPRRRRRr.', '.RRRRRRRr.', '..RRRRRr..', '...rrrr.C.', '........B.', '..........'],
  sjuk_hosta: ['..........', '...WWW....', '..WWWWWW..', '.WWWWWWWW.', '.WWWWWWWw.', '..wWWWww..', '...www....', '.......W..', '.s......w.', '..........'],
  sjuk_hicka: ['......BBB.', '.....B...B', '.....B...B', '..BB..BBB.', '.B..B.....', '.B..B.....', '..BB......', '.b........', 'b.b.......', '.b........'],
  sjuk_prickar: ['..........', '..RR...BB.', '..RR...BB.', '..........', '.....GG...', '.EE..GG...', '.EE.....RR', '........RR', '...BB.....', '...BB.....'],
  sjuk_mage: ['......EE..', '.....E.FE.', '.....E..E.', '..EE..EE..', '.EFFE.....', '.EFFE..E..', '..EE..E.E.', '.......E..', '...EE.....', '...EE.....'],
  sjuk_ben: GIPS10,
  sjuk_fot: ['....HH....', '....HH....', '....HHh...', '...WWWW...', '...WwWW...', '...WWwWHH.', '..HWWWHHHh', '.HHHHHHHh.', '.hhhhhhh..', '..........'],
  sjuk_tand: ['..........', '.WWW..WWW.', 'WWWWWWWWWW', 'WWWRRWWWWw', 'WWWRRWWWWw', '.WWWWWWWw.', '.WWWWWWWw.', '.WWw..WWw.', '.WWw..WWw.', '..w....w..'],
  sjuk_trott: ['......LLL.', '...GG...L.', '..GG...L..', '.GGG..LLL.', '.GGG......', '.GGG......', '.GGGG...G.', '..GGGGGGG.', '...GGGGG..', '..........'],
  sjuk_feber: ['....WW....', '...WSSW...', '...WSRW...', '...WSSW...', '...WSRW...', '...WSRW...', '..WRRRRW..', '..WRPRRW..', '..WRRRRW..', '...WWWW...'],
  sjuk_kastrull: ['..........', '....KK....', '.ZZZZZZZ..', 'ZSSSSSSSs.', '.ZSSSSSsKK', '.ZSSSSSsK.', '.ZSSSSSs..', '.ZSSSSSs..', '..sssss...', '..........'],
  sjuk_glod: ['...YYYY...', '..YYYYYY..', '.YYWYYYYG.', '.YWYYYYYG.', '.YYYYYYYG.', '..YYYYYG..', '...YGGG...', '...SSSS...', '...ssss...', '....SS....'],
  sjuk_ogon: ['..LLLLLL..', '.L......L.', 'L..LLLL..L', 'L.L....L.L', 'L.L.LL.L.L', 'L.L..L.L.L', 'L.LLLL.L.L', 'L......L..', '.LLLLLL...', '..........'],
  sjuk_surr: ['..........', '...CC.CC..', '..CCCCCC..', '...CCCC...', '.KGGKGGKG.', 'KKGGKGGKGG', '.KGGKGGKG.', '..........', '..........', '..........'],
  sjuk_vantar: ['..........', '.....DDD.K', '...DDDDDK.', '..DDDDDDK.', '.DDDDDDDK.', '.DdddddD..', '..DDDDD...', '..K...K...', '.KSK.KSK..', '..K...K...'],
  sjuk_bula: ['..........', '...HHHH...', '..HHWWHH..', '.HHWWWWHh.', '.HHHWWHHh.', 'HHHHHHHHHh', 'HHHHHHHHHh', '..........', '.G......G.', '..........'],
  sjuk_regnbage: ['..........', '..RRRRRR..', '.RROOOORR.', 'RROOYYOORR', 'ROOYYYYOOR', 'ROYYEEYYOR', 'ROYE..EYOR', 'ROYE..EYOR', '..........', '..........'],
  sjuk_frost: ['....B.....', '..B.B.B...', '...BBB....', '.B.BBB.B..', 'BBBBCBBBB.', '.B.BBB.B..', '...BBB....', '..B.B.B...', '....B.....', '..........'],
  sjuk_blatunga: ['..........', '.KKKKKKKK.', 'KRRRRRRRRK', 'KRWWWWWWRK', '.KRBBBBRK.', '..KBBBBK..', '...BCBB...', '...BBBB...', '....BB....', '..........'],
  sjuk_glitter: ['...G......', '...G......', '.GGYGG....', '...G...G..', '...G..GYG.', '.......G..', '..G.......', '.GYG......', '..G...G...', '..........'],
  sjuk_ballong: ['...RRRR...', '..RPPRRR..', '.RPPRRRRR.', '.RPRRRRRr.', '.RRRRRRRr.', '..RRRRRr..', '...RRRr...', '....rr....', '....w.....', '.....w....'],
  hjarta: ['..........', '.RR...RR..', 'RPPR.RRRR.', 'RPRRRRRRr.', 'RRRRRRRRr.', '.RRRRRRr..', '..RRRRr...', '...RRr....', '....r.....', '..........'],
  arg: ['..........', '..RR..RR..', '..RR..RR..', 'RRRR..RRRR', '..........', '..........', 'RRRR..RRRR', '..RR..RR..', '..RR..RR..', '..........'],
  zzz: ['....LLLLL.', '.......L..', '......L...', '.....L....', '....LLLLL.', '.LLL......', '...L......', '..L.......', '.LLL......', '..........'],
  utrop: ['....RR....', '...RPRR...', '...RPRR...', '...RRRR...', '...RRRR...', '....RR....', '....RR....', '..........', '....RR....', '....RR....'],
  mynt: ['...GGGG...', '.GGYYYYGG.', '.GYYGGYYg.', 'GYYYGGYYYg', 'GYGGGGGGYg', 'GYGGGGGGYg', 'GYYYGGYYYg', '.GYYGGYYg.', '.GGYYYYgg.', '...gggg...'],
  kaffe: KOPP10, wc: ROLL10,
  bebis: ['....HH....', '..HHHHHH..', '.HHHHHHHH.', '.HKHHHHKH.', '.HHHHHHHH.', '.HDHBBHDH.', '..HBCCBH..', '...HBBH...', '....hh....', '..........'],
};
function glyf(P, namn, x, y, enfarg){ const G = GLYF[namn] || GLYF.hjarta;
  if(enfarg === undefined){ const fg = (i, j) => j >= 0 && j < G.length && i >= 0 && i < G[j].length ? KARTFARG[G[j][i]] : undefined, ljus = c => c !== undefined && ((c >> 16) & 255) > 215 && ((c >> 8) & 255) > 200 && (c & 255) > 170;
    for(let j = 0; j < G.length; j++) for(let i = 0; i < G[j].length; i++){ if(fg(i, j) !== undefined) continue; if(ljus(fg(i - 1, j)) || ljus(fg(i + 1, j)) || ljus(fg(i, j - 1)) || ljus(fg(i, j + 1))) P.px(x + i, y + j, 0x9a8468); }
    return karta(P, x, y, G); }
  G.forEach((r, j) => { for(let i = 0; i < r.length; i++) if(r[i] !== '.' && r[i] !== 'K') P.px(x + i, y + j, enfarg); }); }
// rundad platta (hörnen avskurna)
function platta(P, x, y, w, h, R, kant){ for(let j = 0; j < h; j++) for(let i = 0; i < w; i++){ if((i === 0 || i === w - 1) && (j === 0 || j === h - 1)) continue;
  const k = i === 0 || j === 0 || i === w - 1 || j === h - 1; P.px(x + i, y + j, k && kant !== undefined ? kant : j === (kant !== undefined ? 1 : 0) ? R[0] : j === h - (kant !== undefined ? 2 : 1) ? R[2] : R[1]); } }

// ---------- ikonerna 16×16 ----------
const HUDR = PAL.hud[0], GRON = [0xb4ec84, 0x62b44a, 0x3a7a34], BLAR = [BLA[0], BLA[1], BLA[2]], RODR = [KORS[0], KORS[1], KORS[2]], VARDR = [VARD[0], VARD[1], VARD[2]], MINTR = [MINT[1], MINT[2], MINT[3]];
const adel = (P, x, y, R = BLAR) => { for(let j = 0; j < 6; j++){ const a = j < 2 ? 2 - j : j - 1, w = 8 - 2 * (j < 2 ? 1 - j : j - 1) - (j < 2 ? 0 : 0); for(let i = 0; i < 8; i++){ const ins = j < 2 ? 1 - j : j - 1; if(i < ins || i > 7 - ins) continue; P.px(x + i, y + j, i + j < 4 ? R[0] : i - j > 2 ? R[2] : R[1]); } } P.px(x + 2, y + 1, 0xffffff); };
const STETO = ['................', '...z......z.....', '...z......z.....', '...z......z.....', '...z......z.....', '...z......z.....', '....z....z......', '.....zzzz.......', '.......z........', '.......z........', '.......z...GG...', '.......z..GYYG..', '........zzGYYG..', '...........GG...', '................', '................'];
const helikopterIkon = P => { P.rect(1, 3, 13, 1, STAL[3]); P.rect(7, 4, 1, 2, STAL[3]); rnd(P, 7, 9, 5, 3, VITT); P.rect(11, 8, 4, 2, GRADDE[1]); P.rect(14, 5, 1, 4, KORS[1]); P.rect(3, 8, 3, 2, GLAS[1]); P.px(3, 8, GLAS[0]); P.rect(8, 8, 1, 3, VARD[1]); P.rect(7, 9, 3, 1, VARD[1]); P.rect(3, 13, 9, 1, STAL[3]); P.px(5, 12, STAL[3]); P.px(9, 12, STAL[3]); };
const IK = {
  mynt: P => { rnd(P, 8, 8, 6, 6, R3(GULD)); P.rect(7, 5, 2, 7, GULD[0]); P.rect(5, 7, 6, 2, GULD[0]); P.px(8, 11, GULD[2]); P.px(10, 8, GULD[2]); },
  hjarta: P => { P.ellips(5, 6, 3, 3, KORS[1]); P.ellips(11, 6, 3, 3, KORS[1]); for(let i = 0; i < 7; i++) P.rect(2 + i, 7 + i, 13 - 2 * i, 1, KORS[1]); P.rect(4, 4, 2, 2, KORS[0]); P.px(3, 6, KORS[0]); P.linje(13, 8, 8, 13, KORS[2]); P.px(14, 7, KORS[2]); },
  diamant: P => { for(let y = 3; y < 14; y++){ const ins = y < 6 ? 5 - y : y - 5 < 0 ? 0 : y - 6 < 0 ? 0 : y - 6; for(let x = 2 + Math.max(0, ins); x <= 13 - Math.max(0, ins); x++) P.px(x, y, x + y < 12 ? BLA[0] : x - y > 2 ? BLA[2] : BLA[1]); } P.rect(4, 6, 8, 1, BLA[0]); P.px(5, 4, 0xffffff); P.px(6, 4, 0xffffff); },
  stjarna: P => karta(P, 0, 0, ['................', '.......GG.......', '.......YG.......', '......YYGG......', '......YYGG......', '.YYYYYYYGGGGGGG.', '..YYYYYYGGGGGg..', '...YYYYYGGGGg...', '....YYYYGGGg....', '....YYYYGGGg....', '...YYYYGGGGGg...', '...YYYG..GGGg...', '..YYG......Ggg..', '..Y..........g..']),
  bygg: P => karta(P, 0, 0, ['................', '......SSSSSS....', '.....ZSSSSSSs...', '.....ZSSSSSSs...', '.....ZSSssSSs...', '......sTT..ss...', '......TUt.......', '.....TUt........', '....TUt.........', '...TUt..........', '..TUt...........', '.TUt............', '.Ut.............']),
  personal: P => { rnd(P, 11, 5, 2, 2, PAL.hud[3]); P.rect(9, 2, 5, 2, 0x46405a); bx(P, 8, 8, 7, 6, MINTR); rnd(P, 6, 6, 3, 3, HUDR); P.rect(3, 3, 7, 2, 0x8a5a34); P.px(3, 5, 0x8a5a34); bx(P, 2, 10, 9, 5, VITT); P.rect(5, 10, 3, 2, MINT[2]); P.px(8, 12, KORS[1]); },
  butik: P => { for(let i = 0; i < 14; i++){ P.rect(1 + i, 3, 1, 4, (i >> 1) & 1 ? GRADDE[0] : KORS[1]); P.px(1 + i, 7, (i >> 1) & 1 ? GRADDE[2] : KORS[2]); } P.rect(1, 2, 14, 1, KORS[0]); bx(P, 2, 8, 12, 6, [TRA[0], TRA[1], TRA[3]]); P.rect(4, 9, 4, 3, GLAS[1]); P.rect(10, 9, 3, 5, TRA[3]); P.px(5, 10, GULD[1]); },
  mer: P => { for(const x of [3, 8, 13]) rnd(P, x, 8, 2, 2, MINTR); },
  gava: P => { bx(P, 2, 7, 12, 7, RODR); bx(P, 1, 4, 14, 3, RODR); P.rect(7, 4, 2, 10, GULD[1]); P.rect(7, 4, 1, 10, GULD[0]); P.rect(4, 2, 3, 2, GULD[1]); P.rect(9, 2, 3, 2, GULD[1]); P.px(5, 1, GULD[0]); P.px(10, 1, GULD[1]); P.rect(7, 3, 2, 1, GULD[2]); },
  uppdrag: P => { bx(P, 2, 2, 12, 13, [TRA[0], TRA[1], TRA[3]]); P.rect(3, 4, 10, 10, GRADDE[0]); bx(P, 6, 1, 4, 3, STL); for(let k = 0; k < 3; k++){ P.rect(7, 6 + k * 3, 5, 1, GRADDE[3]); P.px(4, 6 + k * 3, k < 2 ? GRON[1] : GRADDE[3]); P.px(5, 5 + k * 3, k < 2 ? GRON[1] : GRADDE[3]); } },
  bok: P => { bx(P, 2, 2, 12, 12, MINTR); P.rect(2, 2, 2, 12, MINT[4]); P.rect(4, 13, 10, 1, GRADDE[0]); P.rect(4, 14, 10, 1, MINT[3]); P.rect(6, 5, 2, 2, KORS[1]); P.rect(9, 5, 2, 2, KORS[1]); P.rect(6, 6, 5, 2, KORS[1]); P.rect(7, 8, 3, 1, KORS[1]); P.px(8, 9, KORS[1]); P.px(6, 5, KORS[0]); },
  kompisar: P => { rnd(P, 5, 9, 3, 3, HUDR); P.rect(2, 6, 7, 2, 0xe8822e); rnd(P, 11, 9, 3, 3, PAL.hud[3]); P.rect(8, 6, 7, 2, 0x46405a); P.rect(2, 13, 6, 2, KORS[1]); P.rect(9, 13, 6, 2, BLA[1]); P.px(7, 2, KORS[1]); P.px(9, 2, KORS[1]); P.rect(7, 3, 3, 1, KORS[1]); P.px(8, 4, KORS[1]); P.px(4, 9, MORK); P.px(6, 9, MORK); P.px(10, 9, MORK); P.px(12, 9, MORK); },
  installningar: P => karta(P, 0, 0, ['................', '......ssss......', '..ss..sSSs..ss..', '.sSSssSSSSssSSs.', '.sSSSSSSSSSSSSs.', '..sSSSSzzSSSSs..', '.ssSSSz..zSSSss.', 'sSSSSz....zSSSSs', 'sSSSSz....zSSSSs', '.ssSSSz..zSSSss.', '..sSSSSzzSSSSs..', '.sSSSSSSSSSSSSs.', '.sSSssSSSSssSSs.', '..ss..sSSs..ss..', '......ssss......']),
  ljud: P => karta(P, 0, 0, ['................', '........S.......', '.......SS...B...', '......SSS....B..', '..SSSSSSS..B.B..', '..SZSSSSS...B.B.', '..SZSSSSS.B.B.B.', '..SSSSSSS.B.B.B.', '..SSSSSSS...B.B.', '..sssSSSS..B.B..', '......SSS....B..', '.......SS...B...', '........s.......']),
  musik: P => karta(P, 0, 0, ['................', '......LLLLLLLL..', '......LLLLLLLL..', '......L......L..', '......L......L..', '......L......L..', '......L......L..', '......L......L..', '...LLLL...LLLL..', '..LLLLL..LLLLL..', '..LLLLL..LLLLL..', '...lll....lll...']),
  notis: P => karta(P, 0, 0, ['................', '.......GG.......', '......GGGG......', '.....GYGGGG.....', '....GYGGGGGg....', '....GYGGGGGg....', '....GYGGGGGg....', '...GYGGGGGGGg...', '...GYGGGGGGGg...', '..GGGGGGGGGGGg..', '..gggggggggggg..', '.......GG.......', '.......gg.......']),
  sprak: P => { rnd(P, 8, 8, 6, 6, BLAR); P.rect(4, 5, 4, 3, GRON[1]); P.rect(5, 8, 2, 2, GRON[1]); P.rect(10, 7, 3, 4, GRON[1]); P.px(9, 4, GRON[1]); P.px(10, 4, GRON[1]); P.px(4, 5, GRON[0]); P.px(11, 11, GRON[2]); },
  fler: P => { bx(P, 2, 2, 5, 5, RODR); bx(P, 9, 2, 5, 5, R3(GULD)); bx(P, 2, 9, 5, 5, MINTR); bx(P, 9, 9, 5, 5, BLAR); },
  dela: P => karta(P, 0, 0, ['................', '.......BB.......', '......BBBB......', '.....BBBBBB.....', '....BB.BB.BB....', '.......BB.......', '.......BB.......', '..BB...BB...BB..', '..BB...BB...BB..', '..BB........BB..', '..BB........BB..', '..BB........BB..', '..BBBBBBBBBBBB..', '..bbbbbbbbbbbb..']),
  stang: P => { for(let i = 0; i < 9; i++){ P.rect(3 + i, 3 + i, 2, 2, KORS[1]); P.rect(11 - i, 3 + i, 2, 2, KORS[1]); } P.px(3, 3, KORS[0]); P.px(12, 3, KORS[0]); P.px(12, 12, KORS[2]); P.px(4, 12, KORS[2]); },
  ok: P => { for(let i = 0; i < 4; i++) P.rect(2 + i, 8 + i, 2, 3, GRON[1]); for(let i = 0; i < 8; i++) P.rect(6 + i, 11 - i, 2, 3, GRON[1]); P.px(2, 8, GRON[0]); P.px(13, 4, GRON[0]); P.px(6, 13, GRON[2]); P.px(7, 13, GRON[2]); },
  las: P => { P.rect(5, 2, 6, 2, STAL[1]); P.rect(4, 3, 2, 5, STAL[1]); P.rect(10, 3, 2, 5, STAL[2]); P.px(5, 2, STAL[0]); bx(P, 3, 7, 10, 8, R3(GULD)); P.rect(7, 9, 2, 2, MORK); P.rect(7, 11, 2, 2, GULD[3]); },
  pil: P => { P.rect(2, 6, 8, 4, MINT[3]); P.rect(2, 6, 8, 1, MINT[2]); for(let i = 0; i < 6; i++) P.rect(9 + i, 2 + i, 1, 12 - 2 * i, i ? MINT[3] : MINT[2]); P.rect(2, 9, 8, 1, MINT[4]); },
  klocka: P => { P.ellips(8, 8, 6, 6, MINT[3]); P.ellips(8, 8, 5, 5, GRADDE[0]); P.ellips(7, 7, 4, 4, 0xffffff); P.rect(8, 4, 1, 5, MORK); P.rect(8, 8, 4, 1, KORS[1]); P.px(8, 3, MINT[3]); P.px(13, 8, MINT[3]); P.px(3, 8, MINT[3]); P.px(8, 13, MINT[3]); },
  ambulans: P => { bx(P, 1, 5, 10, 7, VITT); bx(P, 11, 7, 4, 5, VITT); P.rect(11, 7, 3, 3, GLAS[1]); kors(P, 3, 6, 5, VARDR); P.rect(1, 11, 14, 1, KORS[1]); rnd(P, 4, 13, 1, 1, [STAL[2], MORK, MORK]); rnd(P, 12, 13, 1, 1, [STAL[2], MORK, MORK]); P.rect(5, 3, 2, 2, BLA[1]); P.px(5, 3, BLA[0]); },
  helikopter: helikopterIkon,
  stetoskop: P => karta(P, 0, 0, STETO),
  turbo: P => karta(P, 0, 0, ['................', '.........YY.....', '........YYG.....', '.......YYG......', '......YYG.......', '.....YYG........', '....YYYYYYG.....', '....YYYYYGG.....', '........YG......', '.......YG.......', '......YG........', '.....YG.........', '....YG..........', '....G...........']),
  plus: P => kors(P, 2, 2, 12, GRON),
  flytta: P => karta(P, 0, 0, ['................', '.......BB.......', '......BBBB......', '.....BBBBBB.....', '.......BB.......', '...B...BB...B...', '..BB...BB...BB..', '.BBBBBBBBBBBBBB.', '.BBBBBBBBBBBBBB.', '..BB...BB...BB..', '...B...BB...B...', '.......BB.......', '.....BBBBBB.....', '......BBBB......', '.......BB.......']),
  salja: P => { rnd(P, 6, 10, 4, 4, R3(GULD)); P.rect(6, 8, 1, 5, GULD[0]); for(let i = 0; i < 5; i++) P.rect(8 + i, 7 - i, 2, 2, GRON[1]); P.rect(10, 2, 4, 2, GRON[1]); P.rect(12, 2, 2, 5, GRON[1]); P.px(10, 2, GRON[0]); },
  uppgradera: P => karta(P, 0, 0, ['................', '.......EE.......', '......EEEE......', '.....EEEEEE.....', '....EEE..EEE....', '...EEE....EEE...', '..EEE..EE..EEE..', '......EEEE......', '.....EEEEEE.....', '....EEE..EEE....', '...EEE....EEE...', '..EEE......EEE..']),
  utbygg: P => { bx(P, 5, 5, 6, 6, MINTR); for(const [x, y, dx, dy] of [[1, 1, 1, 1], [14, 1, -1, 1], [1, 14, 1, -1], [14, 14, -1, -1]]){ for(let i = 0; i < 4; i++){ P.px(x + dx * i, y, GULD[1]); P.px(x, y + dy * i, GULD[1]); } P.px(x + dx, y + dy, GULD[1]); P.px(x + dx * 2, y + dy * 2, GULD[2]); } },
  tema: P => { bx(P, 2, 2, 11, 5, [0xffc8dc, 0xf592b8, 0xd0648e]); P.rect(13, 4, 1, 5, STAL[3]); P.rect(8, 8, 6, 1, STAL[3]); P.rect(8, 8, 1, 3, STAL[3]); bx(P, 7, 10, 3, 5, [TRA[0], TRA[1], TRA[3]]); P.rect(3, 7, 4, 1, 0xf592b8); P.px(4, 8, 0xf592b8); P.px(4, 10, 0xf592b8); },
  kassa: P => { bx(P, 2, 8, 12, 6, MINTR); bx(P, 4, 3, 8, 5, STL); P.rect(5, 4, 6, 2, 0x9ae07a); for(let i = 0; i < 4; i++) P.px(4 + i * 2, 10, GRADDE[0]); P.rect(3, 12, 10, 1, MINT[4]); P.px(8, 12, GULD[1]); P.rect(11, 1, 2, 3, GRADDE[0]); },
  sasong: P => { P.rect(5, 9, 2, 6, BLA[1]); P.rect(9, 9, 2, 6, BLA[2]); rnd(P, 8, 6, 5, 5, RODR); P.ellips(8, 6, 3, 3, GULD[1]); P.px(7, 5, GULD[0]); P.px(8, 6, GULD[0]); P.px(9, 7, GULD[2]); },
  betyg: P => { rnd(P, 8, 8, 6, 6, BLAR); P.rect(7, 4, 2, 9, GULD[1]); P.rect(4, 7, 8, 2, GULD[1]); P.rect(6, 6, 4, 4, GULD[0]); P.px(5, 11, GULD[1]); P.px(10, 11, GULD[2]); P.px(6, 10, GULD[1]); P.px(9, 10, GULD[1]); },
  integritet: P => karta(P, 0, 0, ['................', '..BBBBBBBBBBBB..', '..BCCBBBBBBBBb..', '..BCBBBBBBBBBb..', '..BCBBBWWBBBBb..', '..BBBBWWWWBBBb..', '..BBBBWWWWBBBb..', '..BBBBBWWBBBBb..', '...BBBBWWBBBb...', '...BBBBWWBBBb...', '....BBBBBBBb....', '.....BBBBBb.....', '......BBBb......', '.......bb.......']),
  support: P => { platta(P, 1, 2, 14, 10, [GRADDE[0], GRADDE[0], GRADDE[2]]); P.rect(4, 12, 3, 1, GRADDE[0]); P.rect(4, 13, 2, 1, GRADDE[0]); P.px(4, 14, GRADDE[2]); karta(P, 5, 3, ['.mmmm.', 'mm..mm', '....mm', '...mm.', '..mm..', '......', '..mm..']); },
  aterstall: P => karta(P, 0, 0, ['................', '......BBBB......', '....BBBBBBBB.B..', '...BBB....BBBB..', '..BBB......BBB..', '..BB.....BBBBB..', '..BB............', '..BB............', '..BB........BB..', '..BBB......BBB..', '...BBB....BBB...', '....BBBBBBBB....', '......BBBB......']),
  guide: P => { rnd(P, 8, 8, 6, 6, BLAR); P.rect(7, 4, 2, 2, GRADDE[0]); P.rect(7, 7, 2, 5, GRADDE[0]); P.px(6, 7, GRADDE[0]); P.rect(6, 12, 4, 1, GRADDE[0]); },
  kalender: P => { bx(P, 2, 3, 12, 11, VITT); P.rect(2, 3, 12, 3, KORS[1]); P.rect(2, 3, 12, 1, KORS[0]); P.rect(4, 1, 2, 3, STAL[3]); P.rect(10, 1, 2, 3, STAL[3]); for(let j = 0; j < 3; j++) for(let i = 0; i < 4; i++) P.px(4 + i * 2 + (i > 1 ? 1 : 0), 7 + j * 2, GRADDE[4]); P.rect(8, 9, 2, 2, KORS[1]); },
  kop_helasjukhuset: P => { bx(P, 2, 6, 12, 9, VITT); P.rect(1, 4, 14, 2, MINT[2]); P.rect(1, 4, 14, 1, MINT[1]); P.rect(6, 7, 4, 4, GRADDE[0]); P.rect(7, 7, 2, 4, VARD[1]); P.rect(6, 8, 4, 2, VARD[1]); P.rect(7, 12, 2, 3, GLAS[2]); P.rect(3, 8, 2, 2, GLAS[1]); P.rect(11, 8, 2, 2, GLAS[1]); P.rect(3, 12, 2, 2, GLAS[1]); P.rect(11, 12, 2, 2, GLAS[1]); P.rect(11, 1, 3, 3, GULD[1]); P.px(12, 0, GULD[0]); P.px(10, 2, GULD[0]); P.px(14, 2, GULD[2]); P.px(12, 4, GULD[2]); },
  kop_guldstetoskop: P => { karta(P, 0, 0, STETO.map(r => r.replace(/z/g, 'G').replace(/Y/g, 'W'))); P.px(13, 3, GULD[0]); P.px(12, 4, GULD[0]); P.px(14, 4, GULD[0]); P.px(13, 5, GULD[0]); P.px(13, 4, 0xffffff); },
  kop_helikopter: helikopterIkon,
  kop_startpaket: P => { bx(P, 2, 8, 12, 7, MINTR); bx(P, 1, 6, 14, 3, MINTR); P.rect(7, 6, 2, 9, GULD[1]); P.rect(7, 6, 1, 9, GULD[0]); adel(P, 4, 0); },
  kop_diamanthog: P => { adel(P, 1, 8); adel(P, 7, 8); adel(P, 4, 2); P.px(13, 3, 0xffffff); P.px(1, 5, 0xffffff); },
  kop_kaffekassa: P => { bx(P, 2, 5, 9, 9, VITT); P.rect(3, 6, 7, 2, 0x8a5a3c); P.rect(11, 7, 2, 1, GRADDE[1]); P.rect(12, 8, 1, 3, GRADDE[1]); P.rect(11, 10, 2, 1, GRADDE[3]); P.px(5, 3, GRADDE[1]); P.px(6, 2, GRADDE[1]); P.px(8, 3, GRADDE[1]); rnd(P, 11, 12, 3, 3, R3(GULD)); P.rect(11, 10, 1, 5, GULD[0]); P.rect(9, 12, 5, 1, GULD[0]); },
};
export function ikon(namn){ return memo('ik' + namn, () => { const P = Pix(16, 16);
  if(IK[namn]) IK[namn](P);
  else if(namn.startsWith('rum_')){ platta(P, 1, 1, 14, 14, [GRADDE[0], GRADDE[0], GRADDE[2]], MINT[2]); P.rect(2, 13, 12, 1, MINT[3]); P.rect(13, 2, 1, 12, MINT[3]); glyf(P, namn, 3, 3); }
  else if(namn.startsWith('sjuk_')){ platta(P, 1, 1, 14, 14, [0xfff4ee, 0xfff4ee, 0xf8dcd4], KORS[0]); P.rect(2, 13, 12, 1, KORS[1]); P.rect(13, 2, 1, 12, KORS[1]); glyf(P, namn, 3, 3); }
  else if(namn.startsWith('roll_')) huvudIkon(P, namn.slice(5), 0);
  else IK.guide(P);
  return ut(P); }); }
export const ikonNamn = () => Object.keys(IK);
export function bubbla(namn){ return memo('bub' + namn, () => { const P = Pix(18, 18);
  platta(P, 2, 1, 14, 12, [GRADDE[0], GRADDE[0], GRADDE[1]]); P.rect(3, 12, 12, 1, GRADDE[2]); P.rect(7, 13, 4, 1, GRADDE[0]); P.rect(8, 14, 2, 1, GRADDE[0]); P.px(8, 15, GRADDE[1]);
  glyf(P, namn, 4, 2); return ut(P); }); }

// ---------- menyerna: journaltavlan, arken, brickan och knapparna ----------
const FARG = { rod: [KORS[0], KORS[1], KORS[2], KORS[3]], mint: [MINT[1], MINT[2], MINT[3], MINT[4]], gul: GULD, bla: [BLA[0], BLA[1], BLA[2], BLA[3]], gra: [STAL[1], STAL[2], STAL[3], STAL[4]], vit: [0xffffff, GRADDE[0], GRADDE[3], GRADDE[4]], gron: [0xb4ec84, 0x62b44a, 0x3a7a34, 0x285a2c] };
export function journal(w, h){ return memo('jo' + w + 'x' + h, () => { const P = Pix(w, h), cx = w >> 1, PL = mix(GRADDE[0], MINT[2], 0.3);
  platta(P, 0, 2, w, h - 2, [TRA[0], TRA[1], TRA[3]], TRA[4]);
  for(let y = 7; y < h - 3; y += 5) for(let x = 2; x < w - 2; x++) if(hash(x >> 3, y, 3) < 0.5) P.px(x, y, TRA[2]);
  P.rect(1, 3, 1, h - 5, TRA[0]); P.rect(w - 2, 4, 1, h - 6, TRA[3]);
  P.rect(3, 5, w - 6, h - 9, GRADDE[0]); P.rect(3, h - 5, w - 6, 1, GRADDE[3]); P.rect(w - 4, 5, 1, h - 9, GRADDE[2]); P.rect(3, 4, w - 6, 1, TRA[3]);
  for(let y = 12; y < h - 6; y += 6) P.rect(5, y, w - 10, 1, PL);
  P.px(w - 4, h - 5, TRA[2]); P.px(w - 5, h - 5, GRADDE[4]); P.px(w - 4, h - 6, GRADDE[4]);
  bx(P, cx - 10, 0, 20, 7, STL); P.rect(cx - 10, 0, 1, 1, TRA[1]); P.rect(cx - 3, 1, 6, 2, STAL[4]); P.rect(cx - 8, 5, 16, 1, STAL[2]); P.px(cx - 8, 2, STAL[3]); P.px(cx + 7, 2, STAL[3]); P.rect(cx - 11, 6, 22, 1, mul(TRA[3], 0.8));
  return P.canvas(); }); }
export function panel(w, h, typ){ return memo('pa' + typ + w + 'x' + h, () => { const P = Pix(w, h);
  if(typ === 'mork'){ platta(P, 0, 0, w, h, [0x5a4650, 0x3a2a34, 0x2e2028], 0x241820); return P.canvas(); }
  if(typ === 'mint'){ platta(P, 0, 0, w, h, [MINT[0], MINT[1], MINT[2]], MINT[4]); for(const [x, y] of [[3, 3], [w - 4, 3], [3, h - 4], [w - 4, h - 4]]) P.px(x, y, GRADDE[0]); return P.canvas(); }
  const K = PAL.papper; P.rect(0, 0, w, h, K[0]); P.ram(0, 0, w, h, K[4]); P.rect(1, 1, w - 2, 1, 0xffffff); P.rect(1, h - 2, w - 2, 1, K[2]); P.rect(w - 2, 1, 1, h - 2, K[1]);
  if(h > 24){ P.rect(1, 1, w - 2, 10, MINT[2]); P.rect(1, 1, w - 2, 1, MINT[1]); P.rect(1, 10, w - 2, 1, MINT[3]); P.rect(1, 11, w - 2, 1, K[2]); }
  const T = [0xfbeab0, 0xf2d488, 0xd8b468];
  for(const [sx, sy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) for(let i = 0; i < 6; i++) for(let k = 0; k < 3; k++){ const x = i + k - 1, y = 5 - i; if(x < 0 || y < 0) continue; P.px(sx ? w - 1 - x : x, sy ? h - 1 - y : y, T[k === 0 ? 0 : k === 2 ? 2 : 1]); }
  return P.canvas(); }); }
export function bricka(w, h){ return memo('br' + w + 'x' + h, () => { const P = Pix(w, h);
  for(let y = 4; y < h; y++) for(let x = 0; x < w; x++){ const m = x & 7, n = (y - 4) & 7; let c = m === 7 || n === 7 ? MINT[3] : m === 0 || n === 0 ? MINT[1] : MINT[2]; if(y < 6) c = mul(c, 0.85); P.px(x, y, c); }
  P.rect(0, 0, w, 1, TRA[0]); P.rect(0, 1, w, 2, TRA[1]); P.rect(0, 3, w, 1, TRA[4]); for(let x = 11; x < w; x += 24) P.px(x, 2, TRA[3]);
  return P.canvas(); }); }
export function rundKnapp(d, farg, nere){ return memo('rk' + d + farg + (nere ? 1 : 0), () => { const P = Pix(d, d), F = FARG[farg] || FARG.mint, lip = d >= 14 ? 2 : 1, r = (d - lip) / 2, cx = (d - 1) / 2;
  const skiva = (oy, fyll) => { const cy = r - 0.5 + oy; for(let y = 0; y < d; y++) for(let x = 0; x < d; x++){ const q = Math.hypot(x - cx, y - cy); if(q > r + 0.1) continue;
    if(!fyll){ P.px(x, y, F[3]); continue; }
    const kant = q > r - 1, ljus = q > r - 2.4 && !kant && (x - cx) + (y - cy) < -r * 0.5, sk = q > r - 2.4 && !kant && (x - cx) + (y - cy) > r * 0.7;
    P.px(x, y, kant ? F[3] : ljus ? F[0] : sk ? F[2] : F[1]); } };
  if(!nere){ skiva(lip, false); skiva(0, true); } else skiva(lip, true);
  return P.canvas(); }); }
export function knapp(w, h, farg, nere){ return memo('kn' + w + 'x' + h + farg + (nere ? 1 : 0), () => { const P = Pix(w, h), F = FARG[farg] || FARG.mint, lip = h >= 12 ? 2 : 1;
  if(!nere){ platta(P, 0, lip, w, h - lip, [F[3], F[3], F[3]]); P.px(1, h - 1, F[3]); }
  platta(P, 0, nere ? lip : 0, w, h - lip, [F[0], F[1], F[2]], F[3]);
  const y0 = nere ? lip : 0; P.px(1, y0 + 1, F[3]); P.px(w - 2, y0 + 1, F[3]); P.px(1, y0 + h - lip - 2, F[3]); P.px(w - 2, y0 + h - lip - 2, F[3]);
  return P.canvas(); }); }
export function flik(w, h, aktiv){ return memo('fl' + w + 'x' + h + (aktiv ? 1 : 0), () => { const P = Pix(w, h), K = PAL.papper, y0 = aktiv ? 0 : 2, c = aktiv ? [0xffffff, K[0], K[0]] : [K[1], K[2], K[3]];
  for(let y = y0; y < h; y++) for(let x = 0; x < w; x++){ if(y === y0 && (x === 0 || x === w - 1)) continue; const kant = x === 0 || x === w - 1 || y === y0 || (y === y0 + 1 && (x === 1 || x === w - 2)) || (!aktiv && y === h - 1);
    P.px(x, y, kant ? K[4] : y === y0 + 1 ? c[0] : c[1]); }
  if(aktiv) P.rect(2, y0 + 2, w - 4, 2, MINT[2]);
  return P.canvas(); }); }
export function prick(){ return memo('prick', () => { const P = Pix(7, 7); P.ellips(3, 3, 3, 3, KORS[3]); P.ellips(3, 3, 2, 2, KORS[1]); P.px(2, 2, KORS[0]); P.px(4, 4, KORS[2]); return P.canvas(); }); }
const css = c => '#' + c.toString(16).padStart(6, '0');
export function matare(g, x, y, w, h, andel, farg){ const F = FARG[farg === 'gron' ? 'gron' : farg] || FARG.gron, a = Math.max(0, Math.min(1, andel || 0));
  x = Math.round(x / 2) * 2; y = Math.round(y / 2) * 2; w = Math.round(w / 2) * 2; h = Math.round(h / 2) * 2;
  g.fillStyle = css(MORK); g.fillRect(x + 2, y, w - 4, h); g.fillRect(x, y + 2, w, h - 4);
  g.fillStyle = '#6a5460'; g.fillRect(x + 2, y + 2, w - 4, h - 4); g.fillStyle = '#58444e'; g.fillRect(x + 2, y + 2, w - 4, 2);
  const fw = Math.round((w - 4) * a / 2) * 2; if(fw <= 0) return;
  g.fillStyle = css(F[1]); g.fillRect(x + 2, y + 2, fw, h - 4); g.fillStyle = css(F[0]); g.fillRect(x + 2, y + 2, fw, 2);
  if(h >= 10){ g.fillStyle = css(F[2]); g.fillRect(x + 2, y + h - 4, fw, 2); } }
const EKG = [0, 0, 0, 0, 0, -1, -2, -1, 0, 0, 2, -7, 6, -2, 0, 0, 0, -1, -2, -2, -1, 0, 0, 0];
export function ekg(g, x, y, w, h, t){ x = Math.round(x / 2) * 2; y = Math.round(y / 2) * 2; const n = w >> 1, mitt = y + (Math.round(h / 4) * 2), s = h / 18, steg = Math.floor((t || 0) * 14);
  let forra = null; for(let i = 0; i < n; i++){ const v = Math.round(EKG[(i + steg) % 24] * s) * 2, yy = mitt + v, nytt = n - 1 - ((steg % n) + n) % n;
    g.fillStyle = i > n - 4 ? css(KORS[0]) : css(KORS[1]);
    if(forra === null) g.fillRect(x + i * 2, yy, 2, 2); else { const a = Math.min(forra, yy), b = Math.max(forra, yy); g.fillRect(x + i * 2, a, 2, b - a + 2); }
    forra = yy; } }
export function konfetti(i){ const k = ((i | 0) % 6 + 6) % 6; return memo('konf' + k, () => { const P = Pix(3, 3), c = [KORS[1], GULD[1], MINT[2], BLA[1], LILA[1], 0xf592b8][k];
  if(k % 3 === 0) P.rect(0, 0, 3, 2, c); else if(k % 3 === 1){ P.rect(0, 0, 2, 3, c); } else { P.px(0, 0, c); P.px(1, 1, c); P.px(2, 2, c); P.px(1, 0, c); } P.px(0, 0, mix(c, 0xffffff, 0.5)); return P.canvas(); }); }
export function smaMynt(fi){ const f = (fi | 0) & 3; return memo('sm' + f, () => { const P = Pix(7, 7), w = [3, 2, 1, 2][f]; P.ellips(3, 3, w, 3, GULD[3]); if(w > 1){ P.ellips(3, 3, w - 1, 2, GULD[1]); P.px(3 - w + 1, 2, GULD[0]); P.px(3, 4, GULD[2]); } else P.rect(3, 1, 1, 5, GULD[1]); return P.canvas(); }); }
export function hjartaLiten(){ return memo('hjl', () => { const P = Pix(7, 7); karta(P, 0, 0, ['.RR.RR.', 'RPRRRRR', 'RPRRRRr', 'RRRRRRr', '.RRRRr.', '..RRr..', '...r...']); return P.canvas(); }); }
export function flack(v){ const k = ((v | 0) % 3 + 3) % 3; return memo('flack' + k, () => { const P = Pix(14, 10);
  if(k === 0){ P.ellips(7, 5, 6, 3, 0xf07aa8, 0.75); P.ellips(4, 6, 3, 2, 0xf07aa8, 0.75); P.ellips(6, 4, 3, 1, 0xf9b4cc, 0.9); P.px(12, 8, 0xf07aa8, 0.75); P.px(1, 3, 0xf07aa8, 0.75); return P.canvas(); }
  if(k === 1){ rnd(P, 4, 6, 3, 2, VITT); rnd(P, 9, 6, 3, 2, VITT); rnd(P, 7, 4, 3, 2, VITT); P.px(6, 5, GRADDE[3]); P.px(9, 7, GRADDE[3]); P.px(3, 6, GRADDE[2]); return ut(P); }
  for(const [x, y] of [[2, 1], [8, 4]]){ P.ellips(x + 1, y + 1, 2, 1, 0x74482c, 0.8); P.rect(x, y + 3, 3, 2, 0x74482c, 0.8); P.px(x + 3, y + 2, 0x96643c, 0.7); } P.px(6, 1, 0x96643c, 0.7); P.px(12, 8, 0x74482c, 0.7); return P.canvas(); }); }
export function hand(fi){ const f = (fi | 0) & 1; return memo('hand' + f, () => { const P = Pix(16, 16);
  karta(P, f ? -1 : 0, f ? -1 : 0, ['................', '.....WW.........', '....WWWw........', '....WWWw........', '....WWWw........', '....WWWwWW......', '....WWWWWWWW....', '..WWWWWWWWWWw...', '.WWwWWWWWWWWw...', '.WWWWWWWWWWWw...', '..WWWWWWWWWWw...', '...WWWWWWWWw....', '....WWWWWWWw....', '....MMMMMMM.....', '....MNMMMMm.....']);
  if(f){ P.px(1, 1, GULD[1]); P.px(8, 1, GULD[1]); } return ut(P); }); }
export function ledig(ok){ return memo('ledig' + (ok ? 1 : 0), () => { const P = Pix(16, 16), c = ok ? 0x62c45a : 0xe0574a, l = ok ? 0xc4f4a8 : 0xffb0a0;
  P.rect(0, 0, 16, 16, c, 0.38); for(let i = 0; i < 16; i++){ for(const [x, y] of [[i, 0], [i, 15], [0, i], [15, i]]) P.px(x, y, c, 0.85); }
  for(const [x, y, dx, dy] of [[1, 1, 1, 1], [14, 1, -1, 1], [1, 14, 1, -1], [14, 14, -1, -1]]) for(let i = 0; i < 3; i++){ P.px(x + dx * i, y, l, 0.95); P.px(x, y + dy * i, l, 0.95); }
  return P.canvas(); }); }
export function ram(b, h, ok){ return memo('ram' + b + 'x' + h + (ok ? 1 : 0), () => { const W = b * 16, H = h * 16, P = Pix(W, H), c = ok ? 0x8ae070 : 0xff8a74, d = ok ? 0x3a7a34 : 0x8c2636;
  for(let i = 0; i < W; i++) if(((i >> 2) & 1) === 0){ P.px(i, 0, c); P.px(i, 1, d); P.px(i, H - 2, c); P.px(i, H - 1, d); }
  for(let i = 0; i < H; i++) if(((i >> 2) & 1) === 0){ P.px(0, i, c); P.px(1, i, d); P.px(W - 2, i, c); P.px(W - 1, i, d); }
  return P.canvas(); }); }
export function puff(fi){ const f = (fi | 0) & 3; return memo('puff' + f, () => { const P = Pix(24, 16), R = [GRADDE[0], GRADDE[1], GRADDE[3]];
  const s = [2, 4, 6, 8][f], r = [3, 4, 3, 2][f];
  for(const [dx, dy] of [[-1, 0.3], [1, 0.2], [0, -0.6], [-0.5, -0.4], [0.6, -0.35]]) rnd(P, Math.round(12 + dx * s), Math.round(9 + dy * s * 0.7), Math.max(1, r - (dy < -0.3 ? 1 : 0)), Math.max(1, r - 1), R);
  if(f > 1){ P.px(3, 4, GRADDE[1]); P.px(20, 3, GRADDE[1]); P.px(12, 1, GRADDE[0]); }
  return ut(P); }); }

// ---------- utemiljön ----------
export function trad(v){ const k = ((v | 0) % 3 + 3) % 3; return memo('trad' + k, () => { const P = Pix(26, 34), G = k === 1 ? [0xffd070, 0xf6a04a, 0xd07428, 0xa85424] : [GRAS[0], GRAS[1], GRAS[2], GRAS[3]];
  P.rect(11, 20, 4, 12, TRA[2]); P.rect(11, 20, 1, 12, TRA[1]); P.rect(14, 20, 1, 12, TRA[4]); P.px(10, 31, TRA[2]); P.px(15, 31, TRA[3]); P.px(12, 25, TRA[4]);
  P.ellips(13, 12, 11, 10, G[3]); P.ellips(12, 11, 10, 9, G[2]); P.ellips(10, 9, 7, 6, G[1]);
  for(const [x, y, r] of [[7, 6, 3], [14, 5, 2], [17, 12, 3], [6, 14, 2], [12, 16, 2]]){ P.ellips(x, y, r, r - 1, G[1]); P.ellips(x - 1, y - 1, r - 1, Math.max(1, r - 2), G[0]); }
  for(const [x, y] of [[18, 17], [9, 19], [20, 8], [15, 19]]) P.px(x, y, G[3]);
  if(k === 2) for(const [x, y] of [[6, 7], [12, 4], [17, 9], [9, 13], [15, 15], [20, 13], [4, 12]]){ P.px(x, y, 0xfff0f4); P.px(x + 1, y, 0xf9b4cc); P.px(x, y + 1, 0xf592b8); }
  return ut(P, [13, 32, 9, 2]); }); }
export function buske(v){ const k = ((v | 0) % 3 + 3) % 3; return memo('buske' + k, () => { const P = Pix(16, 12), G = [GRAS[0], GRAS[2], GRAS[3]];
  rnd(P, 5, 7, 4, 3, G); rnd(P, 11, 7, 4, 3, G); rnd(P, 8, 5, 5, 4, G); P.ellips(6, 4, 2, 1, GRAS[0]); P.px(11, 8, GRAS[4]); P.px(4, 9, GRAS[4]);
  if(k) for(const [x, y] of [[4, 5], [9, 3], [12, 6], [7, 8]]){ P.px(x, y, k === 1 ? KORS[1] : GRADDE[0]); if(k === 2) P.px(x + 1, y, GULD[1]); }
  return ut(P, [8, 10, 7, 1]); }); }
export function lykta(){ return memo('lykta', () => { const P = Pix(8, 28), S = [0x6a7482, 0x4a4e5e, 0x363848];
  P.rect(3, 8, 2, 18, S[1]); P.rect(3, 8, 1, 18, S[0]); P.rect(2, 24, 4, 2, S[1]); P.rect(1, 26, 6, 1, S[2]); P.rect(2, 12, 4, 1, S[0]);
  P.rect(2, 1, 4, 1, S[1]); P.rect(1, 2, 6, 1, S[0]); bx(P, 2, 3, 4, 5, [GULD[0], 0xffe488, GULD[1]]); P.px(3, 4, 0xffffff); P.rect(1, 3, 1, 5, S[1]); P.rect(6, 3, 1, 5, S[2]); P.px(3, 0, S[1]); P.px(4, 0, S[1]);
  return ut(P, [4, 26, 3, 1]); }); }
export function bank(){ return memo('bank', () => { const P = Pix(18, 12), S = [0x6a7482, 0x4a4e5e, 0x363848];
  for(const y of [1, 4]){ P.rect(1, y, 16, 2, TRA[1]); P.rect(1, y, 16, 1, TRA[0]); } P.rect(3, 1, 1, 6, S[1]); P.rect(14, 1, 1, 6, S[1]);
  P.rect(1, 7, 16, 2, TRA[0]); P.rect(1, 8, 16, 1, TRA[2]); P.rect(1, 9, 16, 1, TRA[3]); P.rect(2, 9, 2, 2, S[1]); P.rect(14, 9, 2, 2, S[1]); P.px(2, 9, S[0]); P.px(14, 9, S[0]);
  return ut(P, [9, 10, 8, 1]); }); }
export function blomrabatt(v){ const k = ((v | 0) % 3 + 3) % 3; return memo('rab' + k, () => { const P = Pix(16, 10), J = PAL.jord, C = [[KORS[1], GULD[1]], [0xf592b8, GRADDE[0]], [LILA[1], GULD[0]]][k];
  P.ellips(8, 7, 7, 2, J[3]); P.ellips(8, 6, 6, 2, J[2]); for(let i = 0; i < 5; i++){ const x = 2 + i * 3, y = 3 + (i & 1); P.rect(x, y + 1, 1, 3, GRAS[3]); P.px(x + 1, y + 2, GRAS[1]); P.rect(x - 1, y - 1, 3, 2, C[i & 1]); P.px(x, y - 1, mix(C[i & 1], 0xffffff, 0.5)); P.px(x, y, GULD[0]); }
  return ut(P); }); }

// ---------- fordonen (sedda uppifrån-framifrån; bak = true ritar dem bakifrån, på väg uppåt) ----------
function bilkropp(P, x, y, w, h, R, bak, lang){ const tak = Math.round(h * 0.34), ty = y + Math.round(h * (bak ? 0.3 : 0.16));
  // hjul
  for(const hy of [y + 3, y + h - 8]){ P.rect(x - 1, hy, 2, 5, MORK); P.rect(x + w - 1, hy, 2, 5, MORK); }
  P.rect(x, y + 1, w, h - 2, R[1]); P.rect(x + 1, y, w - 2, h, R[1]); P.rect(x, y + 1, 1, h - 2, R[0]); P.rect(x + 1, y, w - 2, 1, R[0]); P.rect(x + w - 1, y + 1, 1, h - 2, R[2]); P.rect(x + 1, y + h - 1, w - 2, 1, R[2]);
  // rutor och tak
  const gl = [GLAS[0], GLAS[1], GLAS[3]];
  P.rect(x + 2, ty - 3, w - 4, 3, bak ? gl[1] : gl[2]); P.rect(x + 2, ty + tak, w - 4, bak ? 3 : 4, gl[1]); P.rect(x + 3, ty + tak, 3, 1, gl[0]);
  P.rect(x + 1, ty, w - 2, tak, R[0]); P.rect(x + 1, ty + tak - 1, w - 2, 1, R[1]); P.rect(x + w - 2, ty, 1, tak, R[1]);
  P.rect(x + 1, ty - 2, 1, tak + 5, gl[2]); P.rect(x + w - 2, ty - 2, 1, tak + 5, gl[2]);
  // lyktor och stötfångare
  const ly = y + h - 3; P.rect(x + 1, ly, 3, 2, bak ? KORS[1] : GULD[0]); P.rect(x + w - 4, ly, 3, 2, bak ? KORS[1] : GULD[0]); P.rect(x + 1, y + h - 1, w - 2, 1, STAL[3]);
  if(!bak){ P.rect(x + 5, ly, w - 10, 1, STAL[3]); P.rect(x - 1, ty + tak + 1, 1, 2, R[2]); P.rect(x + w, ty + tak + 1, 1, 2, R[2]); } else P.rect(x + (w >> 1) - 2, ly, 4, 1, GRADDE[0]);
  return ty; }
export function bil(v, fi, bak){ const k = ((v | 0) % 5 + 5) % 5, f = (fi | 0) & 1; return memo('bil' + k + f + (bak ? 1 : 0), () => { const P = Pix(18, 26), R = R3(ramp([0xe0574a, 0x5a90dc, 0xf2b84b, 0x7cbc9e, 0xa874d0][k]));
  bilkropp(P, 2, 1 + f, 14, 22, R, bak); return ut(P, [9, 23, 8, 2]); }); }
export function ambulans(fi, blink, bak){ const f = (fi | 0) & 1; return memo('amb' + f + (blink ? 1 : 0) + (bak ? 1 : 0), () => { const P = Pix(22, 30), y = 1 + f;
  const ty = bilkropp(P, 2, y, 18, 26, [0xffffff, GRADDE[0], GRADDE[3]], bak);
  P.rect(2, y + 12, 1, 9, KORS[1]); P.rect(19, y + 12, 1, 9, KORS[2]); kors(P, 8, ty + 1, 6, VARDR);
  const by = bak ? ty + 8 : ty - 1; P.rect(5, by, 12, 2, STAL[3]); P.rect(6, by, 4, 2, blink ? 0xe8f8ff : BLA[1]); P.rect(12, by, 4, 2, blink ? BLA[1] : BLA[2]); P.px(6, by, 0xffffff);
  if(blink){ P.px(5, by - 1, BLA[0], 0.8); P.px(8, by - 1, BLA[0], 0.8); P.px(4, by, BLA[0], 0.7); }
  if(!bak){ kors(P, 9, y + 21, 4, VARDR); }
  return ut(P, [11, 27, 10, 2]); }); }
export function helikopter(fi){ const f = (fi | 0) & 3; return memo('heli' + f, () => { const P = Pix(40, 32), V = [0xffffff, GRADDE[0], GRADDE[3]];
  // medar
  P.rect(8, 27, 20, 1, STAL[3]); P.rect(7, 26, 1, 1, STAL[3]); P.rect(12, 23, 1, 4, STAL[3]); P.rect(22, 23, 1, 4, STAL[3]); P.rect(8, 27, 20, 1, STAL[2]);
  // stjärtbom och fena
  P.rect(24, 15, 13, 3, V[1]); P.rect(24, 15, 13, 1, V[0]); P.rect(24, 17, 13, 1, V[2]); P.rect(35, 9, 3, 8, KORS[1]); P.rect(35, 9, 1, 8, KORS[0]); P.rect(37, 10, 1, 7, KORS[2]); P.rect(33, 17, 6, 1, KORS[2]);
  // kropp
  P.ellips(17, 18, 11, 6, V[2]); P.ellips(16, 17, 10, 5, V[1]); P.ellips(14, 15, 6, 2, V[0]); P.rect(8, 21, 18, 1, KORS[1]); P.rect(10, 22, 14, 1, KORS[2]);
  P.ellips(10, 17, 4, 3, GLAS[2]); P.ellips(9, 16, 3, 2, GLAS[1]); P.px(8, 15, GLAS[0]); P.px(9, 15, GLAS[0]);
  kors(P, 17, 14, 6, VARDR); P.rect(24, 16, 2, 3, GLAS[1]);
  // rotor
  P.rect(16, 9, 2, 4, STAL[3]); P.rect(15, 8, 4, 1, STAL[2]);
  const a = [[19, 0], [13, 3], [5, 1], [13, -3]][f];
  for(let i = -a[0]; i <= a[0]; i++){ const x = 17 + i, y = 8 + Math.round(i / a[0] * a[1]); if(x < 1 || x > 38) continue; P.px(x, y, f === 2 ? STAL[3] : STAL[2], f === 2 ? 1 : 0.92); if(f !== 2 && Math.abs(i) > 3) P.px(x, y + 1, STAL[1], 0.55); }
  return ut(P, [18, 29, 12, 2]); }); }
export function helipad(){ return memo('helipad', () => { const P = Pix(40, 40);
  P.ellips(20, 21, 19, 18, ASF[3]); P.ellips(20, 20, 19, 18, ASF[1]); P.ellips(20, 20, 16, 15, GRADDE[1]); P.ellips(20, 20, 14, 13, ASF[1]);
  for(let i = 0; i < 40; i++){ const an = i / 40 * Math.PI * 2; if(i % 5 === 0) P.px(20 + Math.round(Math.cos(an) * 18), 20 + Math.round(Math.sin(an) * 17), GULD[1]); }
  P.rect(13, 12, 4, 17, GRADDE[0]); P.rect(23, 12, 4, 17, GRADDE[0]); P.rect(13, 18, 14, 4, GRADDE[0]); P.rect(13, 28, 4, 1, GRADDE[3]); P.rect(23, 28, 4, 1, GRADDE[3]);
  for(let k = 0; k < 14; k++){ const x = 6 + ((hash(k, 3, 1) * 28) | 0), y = 6 + ((hash(k, 4, 2) * 28) | 0); if(P.get(x, y) === ASF[1]) P.px(x, y, k & 1 ? ASF[0] : ASF[2]); }
  return P.canvas(); }); }

// ---------- appikonen och startbilden ----------
// ett litet sjukhus snett uppifrån med rött kors
function litetSjukhus(P, x, y, w, h){ const V = ramp(0xfff1dc), T = [MINT[1], MINT[2], MINT[3], MINT[4]], cx = x + (w >> 1), th = Math.round(h * 0.26);
  // taket (uppifrån) och fasaden
  for(let j = 0; j < th; j++){ const ins = Math.round((th - 1 - j) * 0.6); P.rect(x + ins, y + j, w - ins * 2, 1, j === 0 ? T[0] : j === th - 1 ? T[2] : T[1]); }
  for(let i = x + 6; i < x + w - 6; i += 7) P.rect(i, y + 2, 1, th - 3, T[2]);
  P.rect(x - 1, y + th, w + 2, 2, T[3]); P.rect(x - 1, y + th, w + 2, 1, T[2]);
  P.rect(x, y + th + 2, w, h - th - 2, V[1]); P.rect(x, y + th + 2, w, 1, V[2]); P.rect(x, y + th + 2, 1, h - th - 2, V[0]); P.rect(x + w - 2, y + th + 2, 2, h - th - 2, V[2]);
  P.rect(x, y + h - 3, w, 3, STEN[1]); P.rect(x, y + h - 3, w, 1, STEN[0]);
  // skylten med korset
  const ks = Math.round(w * 0.24), ky = y + th - Math.round(ks * 0.55); platta(P, cx - (ks >> 1) - 2, ky - 2, ks + 4, ks + 4, [GRADDE[0], GRADDE[0], GRADDE[2]], GULD[1]); kors(P, cx - (ks >> 1), ky, ks, [VARD[0], VARD[1], VARD[2]]);
  // dörr och fönster
  const dw = Math.round(w * 0.2), dh = Math.round(h * 0.26), dy = y + h - 3 - dh; bx(P, cx - (dw >> 1) - 1, dy - 1, dw + 2, dh + 1, [MINT[2], MINT[3], MINT[4]]); P.rect(cx - (dw >> 1), dy, dw, dh, GLAS[1]); P.rect(cx - (dw >> 1), dy, dw, 2, GLAS[0]); P.rect(cx, dy, 1, dh, MINT[3]); P.rect(cx - (dw >> 1), dy + dh - 3, dw, 3, GLAS[2]);
  for(let i = 0; i < dw + 6; i++) P.rect(cx - (dw >> 1) - 3 + i, dy - 4, 1, 3, (i >> 1) & 1 ? GRADDE[0] : KORS[1]);
  const fw = Math.round(w * 0.13), fh = Math.round(h * 0.17), fy = y + th + 5 + Math.round(h * 0.06);
  for(const fx of [x + Math.round(w * 0.08), x + Math.round(w * 0.24), x + w - Math.round(w * 0.08) - fw, x + w - Math.round(w * 0.24) - fw]){ if(Math.abs(fx + fw / 2 - cx) < ks / 2 + fw / 2 + 2 && fy < ky + ks + 3) continue;
    bx(P, fx - 1, fy - 1, fw + 2, fh + 2, [GRADDE[0], GRADDE[0], GRADDE[3]]); P.rect(fx, fy, fw, fh, GLAS[2]); P.rect(fx, fy, fw, fh >> 1, GLAS[1]); P.px(fx, fy, GLAS[0]); P.px(fx + 1, fy, GLAS[0]); P.px(fx, fy + 1, GLAS[0]); P.rect(fx + (fw >> 1), fy, 1, fh, GRADDE[0]); }
}
function moln(P, x, y){ P.rect(x + 2, y, 5, 1, 0xffffff); P.rect(x + 1, y + 1, 8, 1, 0xffffff); P.rect(x, y + 2, 10, 1, 0xfff4e0); }
function stafigur(g, o, x, y){ const L = figL(o, FW, FH, FOX, FFY), P = Pix(FW, FH); L.till(P); g.drawImage(ut(P, [FOX, FFY - 1, 6, 2]), x - FOX, y - FFY); }
export function appikon(){ return memo('appikon', () => { const P = Pix(64, 64);
  // varm himmel i band, sol och mark
  for(let y = 0; y < 64; y++) P.rect(0, y, 64, 1, y < 12 ? 0xfdc878 : y < 24 ? 0xfed690 : y < 34 ? 0xfee4ac : 0xfeecc0);
  for(let x = 0; x < 64; x += 2){ P.px(x, 12, 0xfdc878); P.px(x + 1, 24, 0xfed690); P.px(x, 34, 0xfee4ac); }
  P.ellips(53, 9, 6, 6, 0xfff0b8); P.ellips(53, 9, 4, 4, 0xfffbe0); moln(P, 3, 6); moln(P, 34, 3);
  P.rect(0, 46, 64, 18, GRAS[1]); P.rect(0, 46, 64, 1, GRAS[0]); for(let k = 0; k < 16; k++){ const x = (hash(k, 1, 5) * 62) | 0, y = 48 + ((hash(k, 2, 6) * 15) | 0); P.px(x, y, k % 3 ? GRAS[2] : GRAS[0]); P.px(x + 1, y + (k & 1), k % 3 ? GRAS[2] : GRAS[0]); }
  for(let y = 47; y < 64; y++){ const w = 7 + ((y - 47) >> 1); P.rect(32 - w, y, w * 2, 1, PAL.sand[0]); P.px(32 - w, y, PAL.sand[2]); P.px(31 + w, y, PAL.sand[2]); }
  const B = Pix(64, 64); litetSjukhus(B, 7, 12, 50, 36);
  rnd(B, 5, 45, 4, 3, [GRAS[0], GRAS[2], GRAS[3]]); rnd(B, 59, 45, 4, 3, [GRAS[0], GRAS[2], GRAS[3]]); B.px(4, 43, KORS[1]); B.px(60, 44, GULD[0]);
  B.kontur(); const c = P.canvas(), g = c.getContext('2d'); g.drawImage(B.canvas(), 0, 0);
  stafigur(g, { roll: 'lakare', look: 0, anim: 'idle', dir: 0, fi: 0 }, 21, 62); stafigur(g, { roll: 'patient', look: 3, anim: 'idle', dir: 0, fi: 0, symptom: 'snuva' }, 44, 62);
  return c; }); }
export const SPLASHBG = '#fee4ac';
export function splash(){ return memo('splash', () => { const P = Pix(96, 96);
  P.rect(0, 0, 96, 96, 0xfee4ac); P.ellips(48, 44, 44, 40, 0xfeecc0); P.ellips(48, 42, 36, 32, 0xfff4d4);
  moln(P, 8, 16); moln(P, 74, 10); moln(P, 60, 22);
  P.ellips(48, 74, 44, 11, GRAS[3]); P.ellips(48, 73, 44, 10, GRAS[1]); P.ellips(44, 70, 30, 5, GRAS[0]); for(let k = 0; k < 20; k++){ const x = 10 + ((hash(k, 7, 5) * 76) | 0), y = 68 + ((hash(k, 8, 6) * 11) | 0); if(P.get(x, y) === GRAS[1]){ P.px(x, y, GRAS[2]); P.px(x + 1, y + 1, GRAS[2]); } }
  for(let y = 62; y < 82; y++){ const w = 6 + ((y - 62) >> 1); P.rect(48 - w, y, w * 2, 1, PAL.sand[0]); P.px(48 - w, y, PAL.sand[2]); P.px(47 + w, y, PAL.sand[2]); }
  const B = Pix(96, 96); litetSjukhus(B, 16, 20, 64, 44);
  rnd(B, 13, 61, 5, 4, [GRAS[0], GRAS[2], GRAS[3]]); rnd(B, 83, 61, 5, 4, [GRAS[0], GRAS[2], GRAS[3]]); B.px(11, 58, KORS[1]); B.px(15, 59, GULD[0]); B.px(84, 58, 0xf592b8); B.px(81, 60, GRADDE[0]);
  B.kontur(); const c = P.canvas(), g = c.getContext('2d'); g.drawImage(B.canvas(), 0, 0);
  stafigur(g, { roll: 'skoterska', look: 0, anim: 'idle', dir: 0, fi: 0 }, 26, 78); stafigur(g, { roll: 'lakare', look: 0, anim: 'happy', dir: 0, fi: 2 }, 40, 81);
  stafigur(g, { roll: 'patient', look: 3, anim: 'idle', dir: 0, fi: 0, symptom: 'snuva' }, 57, 81); stafigur(g, { roll: 'barn', look: 1, anim: 'idle', dir: 0, fi: 0, symptom: 'feber' }, 71, 78);
  return c; }); }
