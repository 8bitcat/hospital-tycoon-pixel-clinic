// Grunden för sjukhusets grafik: färger, 5-tonsramper och de former allt byggs av (block, klot, cylinder, tyg, trä).
// 1 bildpunkt = 2×2 CSS-px. Ljuset kommer uppifrån vänster: varma ljusa toner, skuggor som drar åt blåviolett.
const A = window.ARK;
export const Pix = A.Pix, PAL = A.PAL, mix = A.mix, mul = A.mul, hash = A.hash;

// ton(c) = [glans, ljus, bas, skugga, djup]
const TON = new Map();
export function ton(c){ let r = TON.get(c); if(!r){ r = [mix(c, 0xfffbe6, 0.66), mix(c, 0xfff2c8, 0.34), c, mix(mul(c, 0.82), 0x55306a, 0.17), mix(mul(c, 0.6), 0x382050, 0.3)]; TON.set(c, r); } return r; }

export const LINJE = 0x4a3440;                                   // mörk inre linje (aldrig svart)
export const MORK = 0x3a2a38, SKARM = 0x243448;
export const MINT = [0xdcf6e8, 0xa9dfc6, 0x74bfa0, 0x4c8f7c, 0x32685f];
export const GRADDE = [0xfffdf4, 0xfff4de, 0xf3e2c4, 0xd8bf9c, 0xac8c74];
export const ROD = [0xffc0a4, 0xf58068, 0xdd4b46, 0xad3147, 0x74223f];
export const VARD = [0xcdf6a4, 0x86d670, 0x46ad5c, 0x2b7f53, 0x1d5548];   // vårdkorset är grönt (Röda korset är skyddat)
export const GULD = [0xfff7bc, 0xffdc6c, 0xf2b040, 0xc97c30, 0x8c4f2c];
export const STAL = [0xffffff, 0xdde4e8, 0xb2bcc8, 0x7e889c, 0x535a74];
export const GLAS = [0xf2ffff, 0xbfeef4, 0x86d0e6, 0x4fa0cc, 0x34719f];
export const BLA = [0xcfe6ff, 0x8abcf4, 0x4f8ae0, 0x3562b4, 0x274480];
export const TRA = [0xf6d29a, 0xdfa564, 0xbd7c44, 0x8d5434, 0x5f372c];
export const LJUSTRA = [0xfff0cc, 0xf4d49c, 0xdcae72, 0xae7f52, 0x7a5440];
export const GRAS = [0xc6e872, 0x9ed356, 0x7cbb48, 0x549a42, 0x37733f];
export const LILA = [0xf0d8ff, 0xc9a0ea, 0x9c6cd0, 0x7048a4, 0x4a3078];
export const ROSA = [0xffe2ec, 0xffb8d0, 0xf286b0, 0xc85c90, 0x8a3c70];
export const ORANGE = [0xffe6b0, 0xffbe70, 0xf49444, 0xc66434, 0x873f30];
export const STEN = [0xf6efe2, 0xdcd3c6, 0xb9aea6, 0x8d8286, 0x625868];
export const ASF = [0xa49cac, 0x8c8498, 0x787086, 0x625a72, 0x4c455c];
export const HUD = [[0xfff0d8, 0xffdcb8, 0xf4bd94, 0xd48f70, 0x9c5c50], [0xfff4ec, 0xffe2d2, 0xf6c8b4, 0xd89c8c, 0xa06a68], [0xffdfae, 0xf4bf84, 0xdb9860, 0xb07044, 0x7a4838], [0xe8b484, 0xcc9060, 0xab6c44, 0x824c34, 0x57302c], [0xbe8860, 0x99643f, 0x74462e, 0x542f26, 0x381f22]];

const CACHE = new Map();
export const memo = (k, f) => { let c = CACHE.get(k); if(!c){ c = f(); CACHE.set(k, c); } return c; };
// färdig bild: sel-out-kontur och, om sk = [cx, cy, rx, ry], en mjuk markskugga i två steg under
export function klar(P, sk, utanKontur){ if(!utanKontur) P.kontur(); const c = P.canvas(); if(!sk) return c;
  const S = Pix(P.w, P.h); S.skugga(sk[0] + 1, sk[1], sk[2], sk[3], 0.2); S.skugga(sk[0], sk[1], Math.max(1, sk[2] - 1), Math.max(1, sk[3] - 1), 0.16);
  const u = S.canvas(); u.getContext('2d').drawImage(c, 0, 0); return u; }
export const skugg = (c, a) => mix(c, 0x352450, a);              // en kall skugga över en färg

// ett plant block: ljus kant uppe och till vänster, skugga nere och till höger
export function block(P, x, y, w, h, R){ P.rect(x, y, w, h, R[2]); P.rect(x, y, w, 1, R[1]); P.rect(x, y, 1, h, R[1]); P.rect(x, y + h - 1, w, 1, R[3]); P.rect(x + w - 1, y + (h > 1 ? 1 : 0), 1, h - 1, R[3]); P.px(x, y, R[0]); }
// en möbel sedd snett uppifrån: skivan (d rader) med glanskant, en läpp och en framsida
export function mobel(P, x, y, w, h, d, R, F = R){ const n = h - d;
  P.rect(x, y, w, d, R[1]); P.rect(x, y, w, 1, R[0]); P.rect(x + w - 1, y + 1, 1, d - 1, R[2]); P.rect(x, y + d - 1, w, 1, R[0]);
  if(n <= 0) return; P.rect(x, y + d, w, n, F[2]); P.rect(x, y + d, w, 1, F[4]); if(n > 2) P.rect(x + 1, y + d + 1, w - 2, 1, F[3]);
  P.rect(x, y + d + 1, 1, n - 1, F[1]); P.rect(x + w - 1, y + d + 1, 1, n - 1, F[3]); P.rect(x, y + h - 1, w, 1, F[3]); }
// en lucka eller låda i en framsida
export function lucka(P, x, y, w, h, R, kn){ P.rect(x, y, w, h, R[1]); P.rect(x, y, w, 1, R[0]); P.rect(x, y + h - 1, w, 1, R[3]); P.rect(x + w - 1, y, 1, h, R[3]); if(kn) for(const [i, j] of kn) P.px(x + i, y + j, MORK); }
// klot och runda former med fyra toner
export function klot(P, cx, cy, rx, ry, R, o = {}){ for(let y = -ry; y <= ry; y++) for(let x = -rx; x <= rx; x++){ if((x * x) / (rx * rx + 0.5) + (y * y) / (ry * ry + 0.5) > 1) continue;
  const l = -(x / (rx + 0.5)) * 0.62 - (y / (ry + 0.5)) * 0.78; P.px(cx + x, cy + y, l > 0.62 ? R[1] : l > -0.22 ? R[2] : l > -0.72 ? R[3] : (o.djup ? R[4] : R[3])); }
  if(!o.matt && rx > 1){ P.px(cx - (rx >> 1), cy - Math.ceil(ry / 2), R[0]); if(rx > 3) P.px(cx - (rx >> 1) + 1, cy - Math.ceil(ry / 2), R[0]); } }
// en stående cylinder (stolpe, burk, kruka)
export function cyl(P, x, y, w, h, R){ for(let i = 0; i < w; i++){ const u = (i + 0.5) / w; P.rect(x + i, y, 1, h, w < 3 ? (i === 0 ? R[1] : R[3]) : u < 0.18 ? R[2] : u < 0.45 ? R[1] : u < 0.72 ? R[2] : R[3]); } }
// ådring i trä
export function adring(P, x, y, w, h, c, s = 1){ for(let j = 0; j < h; j += 2){ const a = (hash(x + j, y, s) * w) | 0; for(let i = 0; i < 3 + (hash(j, x, s + 1) * 3 | 0); i++) if(a + i < w) P.px(x + a + i, y + j, c); } }
// ett kors med ljus- och skuggkant (s = hela måttet)
export function kors(P, x, y, s, R = VARD){ const a = Math.round(s * 0.31), b = s - 2 * a, i = (u, v) => u >= 0 && v >= 0 && u < s && v < s && ((u >= a && u < a + b) || (v >= a && v < a + b));
  for(let v = 0; v < s; v++) for(let u = 0; u < s; u++) if(i(u, v)) P.px(x + u, y + v, !i(u, v - 1) || !i(u - 1, v) ? R[1] : !i(u, v + 1) || !i(u + 1, v) ? R[3] : R[2]); }
// rundad platta
export function platta(P, x, y, w, h, R, kant, r = 1){ for(let j = 0; j < h; j++) for(let i = 0; i < w; i++){ const ex = Math.min(i, w - 1 - i), ey = Math.min(j, h - 1 - j); if(ex + ey < r) continue;
  const k = kant !== undefined && (ex === 0 || ey === 0 || ex + ey === r); const n = kant !== undefined ? 1 : 0;
  P.px(x + i, y + j, k ? kant : j === n ? R[0] : j >= h - 1 - n ? R[2] : R[1]); } }

// ---------- teckenkartor ----------
export const KF = { W: 0xfffdf4, w: 0xf3e2c4, v: 0xd8bf9c, V: 0xac8c74, R: 0xdd4b46, r: 0xad3147, P: 0xf58068, p: 0xffc0a4, G: 0xf2b040, g: 0xc97c30, Y: 0xffdc6c, y: 0xfff7bc,
  M: 0x74bfa0, m: 0x4c8f7c, N: 0xa9dfc6, n: 0x32685f, B: 0x4f8ae0, b: 0x3562b4, C: 0x8abcf4, c: 0xcfe6ff, T: 0xbd7c44, t: 0x8d5434, U: 0xdfa564, u: 0x5f372c,
  S: 0xb2bcc8, s: 0x7e889c, Z: 0xdde4e8, z: 0x535a74, K: 0x3a2a38, L: 0x9c6cd0, l: 0x7048a4, Q: 0xc9a0ea, E: 0x7cbb48, e: 0x549a42, F: 0x9ed356, f: 0x37733f,
  H: 0xf4bd94, h: 0xd48f70, I: 0xffdcb8, O: 0xf49444, o: 0xc66434, X: 0xffbe70, D: 0xf286b0, d: 0xc85c90, J: 0xffb8d0, A: 0x86d0e6, a: 0x4fa0cc, '1': 0xbfeef4 };
export function karta(P, x, y, rader){ rader.forEach((r, j) => { for(let i = 0; i < r.length; i++){ const c = KF[r[i]]; if(c !== undefined) P.px(x + i, y + j, c); } }); }
export function rit(g, c, x, y){ g.imageSmoothingEnabled = false; g.drawImage(c, Math.round(x / 2) * 2, Math.round(y / 2) * 2, c.width * 2, c.height * 2); }
export function ritFot(g, c, cx, by){ rit(g, c, cx - c.width, by - c.height * 2); }
