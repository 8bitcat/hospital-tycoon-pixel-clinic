// Figurerna: personal, patienter och barn. Kroppen byggs av materialytor i ett lager som ljussätts (glans, ljus, bas, skugga)
// och får kontur; huvudet (12 bildpunkter brett) och frisyrerna ritas ur teckenkartor framifrån, bakifrån och från sidan.
import { Pix, mix, mul, ton, memo, klar, rit, MORK, STAL, MINT, GRADDE, GULD, TRA, HUD } from './bas.js';

const FW = 44, FH = 46, FOX = 22, FFY = 40;
function Lager(w, h){ const m = new Int16Array(w * h), tn = new Int8Array(w * h), M = [null];
  const L = { w, h,
    mat(r){ M.push(Array.isArray(r) ? { r } : { r: [r, r, r, r, r], flat: 1 }); return M.length - 1; },
    px(x, y, k){ x = Math.floor(x); y = Math.floor(y); if(k && x >= 0 && y >= 0 && x < w && y < h){ m[y * w + x] = k; tn[y * w + x] = 0; } },
    rect(x, y, rw, rh, k){ for(let j = 0; j < rh; j++) for(let i = 0; i < rw; i++) L.px(x + i, y + j, k); },
    at(x, y){ return x < 0 || y < 0 || x >= w || y >= h ? 0 : m[y * w + x]; },
    ton(x, y, t = 1){ if(x >= 0 && y >= 0 && x < w && y < h && m[y * w + x]) tn[y * w + x] = t; },
    spegla(){ for(let y = 0; y < h; y++) for(let x = 0; x < (w >> 1); x++){ const i = y * w + x, j = y * w + w - 1 - x, a = m[i], b = tn[i]; m[i] = m[j]; tn[i] = tn[j]; m[j] = a; tn[j] = b; } },
    till(P){ for(let y = 0; y < h; y++) for(let x = 0; x < w; x++){ const k = m[y * w + x]; if(!k) continue; const R = M[k].r, t = tn[y * w + x]; let c = R[2];
      if(!M[k].flat){ const lf = L.at(x - 1, y) !== k, rt = L.at(x + 1, y) !== k, up = L.at(x, y - 1) !== k, dn = L.at(x, y + 1) !== k;
        if((rt && !lf) || (dn && !up && !lf)) c = R[3]; else if((lf && !rt) || (up && !dn && !rt)) c = R[1]; }
      if(t === 1) c = mix(mul(c, 0.8), 0x4a3068, 0.12); else if(t === 2) c = R[0]; else if(t === 3) c = R[3]; else if(t === 4) c = R[1]; else if(t === 5) c = R[4];
      P.px(x, y, c); } } };
  return L; }
const HARF = [0xee8a34, 0xf2c458, 0x94603a, 0x4c4464, 0xe05a5c, 0xd4d0da, 0xf07aa8].map(ton);
// utseenden: hud 0–4, har (färg), fris (0 kort, 1 långt, 2 knut, 3 hästsvans, 4 flint, 5 afro, 6 tofsar), topp/byx (färg), kjol, kort (kort ärm), glas, skagg
const U = (hud, har, fris, topp, byx, x) => Object.assign({ hud, har, fris, topp, byx }, x);
const UTS = {
  patient: [U(0, 2, 0, 0xe0574a, 0x4e6e9c), U(1, 1, 1, 0xf6d050, 0x8a58b0, { kjol: 1 }), U(3, 3, 5, 0x40b8b0, 0x74829c, { kort: 1 }), U(2, 0, 3, 0x5a90dc, 0x8a603a, { rand: 1 }),
    U(4, 3, 0, 0xf6a04a, 0x3d4e88, { kort: 1 }), U(0, 5, 2, 0xb884d8, 0x7a6a78, { kjol: 1, glas: 1 }), U(1, 5, 4, 0x62b46a, 0x8a603a, { glas: 1, skagg: 1 }), U(2, 6, 6, 0xf592b8, 0x5a86c8, { kort: 1 })],
  barn: [U(0, 1, 0, 0x5a90dc, 0xc23e3a, { kort: 1 }), U(3, 3, 6, 0xf6d050, 0x40b8b0, { kjol: 1 }), U(1, 0, 3, 0x62b46a, 0x5a86c8, { rand: 1 }), U(4, 3, 5, 0xe0574a, 0x74829c, { kort: 1 })],
  lakare: [U(0, 2, 0, 0, 0x4e6e86, { glas: 1 }), U(3, 3, 2, 0, 0x5a546c), U(1, 1, 3, 0, 0x4e6e86), U(4, 5, 4, 0, 0x5a546c, { skagg: 1 }),
    U(3, 3, 1, 0, 0x5a546c, { glas: 1 }), U(3, 3, 0, 0, 0x4e6e86, { skagg: 1 }), U(0, 0, 6, 0, 0x5a546c), U(1, 5, 0, 0, 0x4e6e86, { glas: 1, skagg: 1 }), U(4, 3, 5, 0, 0x4e6e86), U(0, 0, 0, 0, 0x5a546c, { skagg: 1 }), U(0, 5, 2, 0, 0x4e6e86, { glas: 1 }), U(2, 6, 0, 0, 0x5a546c)],
  skoterska: [U(1, 0, 2, 0, 0), U(2, 3, 0, 0, 0), U(4, 3, 5, 0, 0), U(0, 1, 6, 0, 0)],
  reception: [U(0, 1, 1, 0xd8648e, 0x5a546c, { kjol: 1 }), U(3, 3, 0, 0xe8a43c, 0x4e6e86, { glas: 1 }), U(1, 0, 5, 0x8a70c8, 0x5a546c, { kjol: 1 })],
  vaktmastare: [U(2, 2, 0, 0xf2d488, 0x4a78c8, { skagg: 1 }), U(0, 5, 0, 0xf2d488, 0x4a78c8), U(4, 3, 0, 0xf2d488, 0x4a78c8)],
};
export const LOOKS = { patient: 8, barn: 4, lakare: 12, skoterska: 4, reception: 3, vaktmastare: 3 };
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
  if((sy === 'mage' || sy === 'feber' || sy === 'vantar' || sy === 'peppar' || o.bebis) && P.aL !== 'upp') P.aL = P.aR = 'fram';
  if(sy === 'hosta' && (fi & 7) < 3 && P.aR !== 'upp') P.aR = 'mun';
  if(sy === 'frost' && anim !== 'walk' && (fi & 1)) OX += 1;
  // material
  const hud = HUD[u.hud], mSk = L.mat(hud), mSk2 = L.mat(hud), mHr = L.mat(HARF[u.har]), fHrD = L.mat(HARF[u.har][u.har === 5 ? 2 : 3]);
  const TOPP = roll === 'lakare' ? GRADDE : roll === 'skoterska' ? MINT : ton(u.topp);
  const BYX = roll === 'skoterska' ? ton(MINT[3]) : ton(u.byx);
  const mTop = L.mat(TOPP), mArmL = L.mat(roll === 'vaktmastare' ? TOPP : TOPP), mArmR = L.mat(TOPP), mBot = L.mat(BYX), mBenL = L.mat(u.kjol ? hud : BYX), mBenR = L.mat(u.kjol ? hud : BYX);
  const mSkoL = L.mat(roll === 'skoterska' || roll === 'lakare' ? GRADDE : ton(0x94603a)), mSkoR = L.mat(roll === 'skoterska' || roll === 'lakare' ? GRADDE : ton(0x94603a));
  const mHL = L.mat(hud), mHR = L.mat(hud), mGips = L.mat(GRADDE), mVit = L.mat(GRADDE), mStal = L.mat(STAL), mTra = L.mat(TRA);
  const mSkj = L.mat(roll === 'lakare' ? MINT : roll === 'vaktmastare' ? ton(0x4a78c8) : GRADDE);
  const mMossa = L.mat(roll === 'vaktmastare' ? ton(0x4a78c8) : GRADDE), mNalle = L.mat(ton(0xc4854a)), mFilt = L.mat(ton(0xf9c4d4));
  const F = c => L.mat(c), fOga = F(0x2a1a26), fVit = F(0xffffff), fKind = F(mix(hud[2], 0xf08070, 0.55)), fMun = F(0xa8323c), fSkD = F(hud[3]), fRod = F(0xf0483c), fRodL = F(0xffa090), fBla = F(0x5a9ae8), fBlaL = F(0xc8e8ff),
    fGul = F(0xf6d050), fGulL = F(0xfff6b0), fGron = F(0x86c860), fGrad = F(0xfff8ec), fMork = F(MORK), fGra = F(0x8a9ab8), fMint = F(MINT[2]), fLila = F(0xa874d0), fOr = F(0xf6a04a), fRosa = F(0xf592b8), fFeb = F(mix(hud[2], 0xf04030, 0.5)), fMoln = F(0xf4f0e8), fIris = F(0x6a4258), fBryn = F(HARF[u.har][3]), fGG = F(0x46ad5c), fGl = F(0x5c5272);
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
  const tl = barn ? 5 : 7, ll = barn ? 3 : 6, hipY = P.sit ? by - (barn ? 4 : 5) : by - 2 - ll + P.bob, tt = hipY - tl, ht = tt - 10 + P.nick;
  const kort = u.kort ? 2 : 99, overall = roll === 'vaktmastare', rock = roll === 'lakare';
  const benet = (x0, lift, mB, mS, hoger) => { const y1 = by - 3 - lift, g = sy === 'ben' && hoger, b = sy === 'fot' && hoger;
    for(let y = hipY; y <= y1; y++){ L.rect(x0, y, 3, 1, g ? mGips : (u.kjol && y > hipY + 1 ? mB : (u.kjol ? mBot : mB))); if(g && (y - hipY) % 2 === 1) L.ton(x0 + 1, y); }
    if(g){ L.rect(x0 - (v === 3 ? 0 : 0), y1 + 1, 3, 2, mGips); if(v === 3) L.px(x0 + 3, y1 + 2, mGips); }
    else { L.rect(x0, y1 + 1, 3, 2, b ? mGips : mS); if(v === 3) L.px(x0 + 3, y1 + 2, b ? mGips : mS); if(b){ L.ton(x0 + 1, y1 + 1); L.ton(x0, y1 + 2); L.ton(x0 + 2, y1 + 2); } } };
  const armF = (s, lage) => { const mA = s < 0 ? mArmL : mArmR, mH = s < 0 ? mHL : mHR, sx = s < 0 ? OX - 6 : OX + 4, sw = s < 0 ? P.sw : -P.sw;
    const rad = (x, y, i) => L.rect(x, y, 2, 1, i >= kort ? mH : mA);
    if(lage === 'upp'){ const x = s < 0 ? OX - 7 : OX + 5; for(let i = 0; i < 6; i++) L.rect(x + (i > 3 ? (s < 0 ? -1 : 1) * (P.sw ? 1 : 0) : 0), tt + 1 - i, 2, 1, i >= 4 || i >= kort ? mH : mA); return; }
    if(lage === 'fram'){ for(let i = 0; i < 3; i++) rad(sx, tt + i, i); const y = tt + 3, x = s < 0 ? OX - 6 : OX + 2 + (anim === 'work' ? P.sw : 0); L.rect(x, y, 4, 2, kort < 99 ? mH : mA); L.rect(s < 0 ? OX - 3 : OX + 1 + (anim === 'work' ? P.sw : 0), y, 2, 2, mH); return; }
    if(lage === 'mun'){ for(let i = 0; i < 2; i++) rad(sx, tt + i, i); L.rect(sx - 1 + (s < 0 ? 1 : 0), tt - 1, 2, 2, mA); L.rect(OX + 2, ht + 9, 2, 2, mH); return; }
    if(lage === 'kna'){ for(let i = 0; i < 4; i++) rad(sx, tt + i, i); L.rect(s < 0 ? OX - 5 : OX + 3, tt + 4, 2, 2, mH); return; }
    const n = tl - 1 + sw; for(let i = 0; i < n; i++) rad(sx, tt + i, i); L.rect(sx, tt + n, 2, 2, mH); };
  const armS = (lage, far) => { const mA = far ? mArmL : mArmR, mH = far ? mHL : mHR, sw = far ? -P.sw : P.sw; const t0 = L.w;
    const ton = (x, y) => { if(far){ L.ton(x, y); L.ton(x + 1, y); } };
    if(lage === 'upp'){ for(let i = 0; i < 6; i++){ const x = OX + (i >> 1), y = tt + 1 - i; L.rect(x, y, 2, 1, i >= 4 ? mH : mA); ton(x, y); } return; }
    if(lage === 'fram'){ for(let i = 0; i < 2; i++){ L.rect(OX - 1, tt + 1 + i, 2, 1, mA); } const e = anim === 'work' ? P.sw : 0; L.rect(OX - 1, tt + 3, 4 + e, 2, kort < 99 ? mH : mA); L.rect(OX + 3 + e, tt + 3, 2, 2, mH); return; }
    if(lage === 'mun'){ L.rect(OX - 1, tt + 1, 2, 2, mA); L.rect(OX + 1, tt, 2, 2, mA); L.rect(OX + 3, ht + 8, 2, 2, mH); return; }
    if(lage === 'kna'){ for(let i = 0; i < 3; i++) L.rect(OX - 1 + (i > 1 ? 1 : 0), tt + 1 + i, 2, 1, i >= kort ? mH : mA); L.rect(OX + 1, tt + 4, 2, 2, mH); return; }
    const n = tl - 1; for(let i = 0; i < n; i++){ const x = OX - 1 + Math.round(sw * 1.6 * i / n); L.rect(x, tt + 1 + i, 2, 1, i >= kort ? mH : mA); ton(x, tt + 1 + i); } const hx = OX - 1 + Math.round(sw * 1.6); L.rect(hx, tt + n, 2, 2, mH); ton(hx, tt + n); ton(hx, tt + n + 1); };
  // mage (gravid, ballong) och saker i famnen
  const famn = () => { const s = v === 3;
    if(sy === 'peppar'){ const x = s ? OX + 1 : OX - 2, y = tt; L.rect(x, y, 4, 3, mNalle); L.rect(x - 1, y + 3, 6, 1, mNalle); L.rect(x, y + 4, 4, 2, mNalle); L.px(x, y + 6, mNalle); L.px(x + 3, y + 6, mNalle); L.px(x + 1, y + 1, fVit); L.px(x + 2, y + 1, fVit); L.px(x + 1, y + 3, fRod); L.px(x + 1, y + 5, fGron); L.px(x - 1, y + 3, fVit); L.px(x + 4, y + 3, fVit); }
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
  function huvud(vy, cx, ty){ const f = u.fris, hart = HARF[u.har], hp = (x, r, k) => L.px(cx + x, ty + r, k), hr = (a, b, r, k) => { for(let x = a; x <= b; x++) L.px(cx + x, ty + r, k); };
    const kart = (r0, K) => K.forEach((s, j) => { for(let i = 0; i < s.length; i++){ const c = s[i]; if(c === '.') continue; hp(i - 7, r0 + j, c === 's' ? mSk : mHr); if(c === 'l') L.ton(cx + i - 7, ty + r0 + j, 2); if(c === 'd') L.ton(cx + i - 7, ty + r0 + j, 3); if(c === 'D') L.ton(cx + i - 7, ty + r0 + j, 5); } });
    const nh = (x, r, w, h) => { L.rect(cx + x, ty + r, w, h, mHr); L.ton(cx + x, ty + r, 2); };
    const zzz = () => { const k = (fi >> 1) & 3; hr(7, 9, -2 - k, fLila); hp(8, -1 - k, fLila); hr(7, 9, -k, fLila); if(k > 0){ hr(11, 12, -6 - k, fLila); hp(11, -5 - k, fLila); hr(11, 12, -4 - k, fLila); } };
    const bi = () => { const a = (fi & 7) / 8 * Math.PI * 2, x = Math.round(Math.cos(a) * 9) - 1, y = 1 + Math.round(Math.sin(a) * 3); hp(x, y, fGul); hp(x + 1, y, fMork); hp(x + 2, y, fGul); hp(x + 3, y, fMork); hp(x, y + 1, fOr); hp(x + 1, y + 1, fMork); hp(x + 2, y + 1, fOr); hp(x + 1 + (fi & 1), y - 1, fVit); hp(x + 1, y - 2 + (fi & 1), fBlaL); };
    const ringar = () => { if((fi & 3) > 1) return; const k = fi & 1; const ring = (x, y, s) => { hr(x + 1, x + s - 2, y, fBlaL); hr(x + 1, x + s - 2, y + s - 1, fBlaL); for(let j = 1; j < s - 1; j++){ hp(x, y + j, fBlaL); hp(x + s - 1, y + j, fBla); } }; ring(6, -3 - k, 4); if(k) ring(9, -9, 5); };
    const kastrull = bak => { for(let r = -4; r <= 2; r++) hr(-6, 5, r, mStal); for(let r = -3; r <= 1; r++){ L.ton(cx - 4, ty + r, 2); L.ton(cx + 3, ty + r, 3); L.ton(cx + 4, ty + r, 3); } hr(-7, 6, 3, mStal); for(let x = -7; x <= 6; x++) L.ton(cx + x, ty + 3, 3); const s = bak ? -1 : 1, x0 = bak ? -7 : 6; for(let i = 0; i < 6; i++){ hp(x0 + s * i, -2, fMork); if(i > 1) hp(x0 + s * i, -1, fMork); } hp(x0 + s * 5, -2, fRod); hp(x0 + s * 5, -1, fRod); };
    const bula = x0 => { const mB = L.mat(ton(mix(hud[2], 0xf06058, 0.5))); hr(x0 + 1, x0 + 4, -5, mB); for(let r = -4; r <= 0; r++) hr(x0, x0 + 5, r, mB); L.ton(cx + x0 + 1, ty - 4, 2); hr(x0 + 1, x0 + 4, -2, fGrad); hp(x0 + 2, -3, fGrad); hp(x0 + 3, -3, fGrad); hp(x0 + 2, -1, fGrad); hp(x0 + 3, -1, fGrad); hp(x0 + 2, -2, fFeb);
      const st = (x, y) => { hp(x, y, fGulL); hp(x - 1, y, fGul); hp(x + 1, y, fGul); hp(x, y - 1, fGul); hp(x, y + 1, fGul); }; if(fi & 2){ st(x0 - 4, -5); hp(x0 + 9, -3, fGul); } else { st(x0 + 9, -5); hp(x0 - 3, -3, fGul); } };
    const tomte = vy2 => { if(vy2 !== 1){ const a = vy2 === 3 ? 0 : -5, b = vy2 === 3 ? 6 : 4; hr(a, b, 8, mVit); hr(a, b, 9, mVit); hr(a + 1, b - (vy2 === 3 ? 0 : 1), 10, mVit); hr(a + 2, b - 1, 11, mVit); hr(a + 3, b - 2, 12, mVit); if(vy2 === 3) hp(5, 7, mVit); else { hp(-3, 7, mVit); hp(-2, 7, mVit); hp(1, 7, mVit); hp(2, 7, mVit); hr(-1, 0, 8, fMun); } }
      hr(-6, 5, 1, mVit); hr(-6, 5, 0, mVit); const mH = L.mat(ton(0xe0443c)); hr(-5, 4, -1, mH); hr(-5, 4, -2, mH); hr(-4, 3, -3, mH); hr(-2, 4, -4, mH); hr(0, 6, -5, mH); hr(5, 7, -4, mVit); hr(5, 7, -3, mVit); };
    const rosett = x => { hr(x - 3, x - 1, -3, mVit); hr(x + 1, x + 3, -3, mVit); hr(x - 3, x + 3, -2, mVit); hp(x - 3, -1, mVit); hp(x + 3, -1, mVit); hr(x - 1, x + 1, -1, mVit); L.ton(cx + x, ty - 2, 3); };
    const PR = [fRod, fBla, fGron, fGul], prick = pts => pts.forEach((q, i) => hp(q[0], q[1], sy === 'regnbage' ? REGN[(i + (fi >> 1)) % 6] : PR[i & 3]));
    const stj = (x, y) => { hp(x, y, fVit); hp(x - 1, y, fGul); hp(x + 1, y, fGul); hp(x, y - 1, fGul); hp(x, y + 1, fGul); };
    const host = bak => { if(sy !== 'hosta' || bak || (fi & 7) > 2) return; hr(7, 9, 7, fMoln); hr(6, 10, 8, fMoln); hr(7, 9, 9, fMoln); if(fi & 7){ hp(12, 7, fMoln); hp(13, 9, fMoln); } };
    const hatt = () => {
      if(roll === 'skoterska'){ const b = vy === 3 ? 1 : 0; hr(-3, 2 - b, -2, mMossa); hr(-4, 3 - b, -1, mMossa); hr(-4, 3 - b, 0, mMossa); hr(-5, 4 - b, 1, fMint); if(vy !== 1){ const x = vy === 3 ? 0 : -1; hr(x - 1, x + 2 - b, -1, fGG); hp(x, -2, fGG); hp(x, 0, fGG); if(!b){ hp(x + 1, -2, fGG); hp(x + 1, 0, fGG); } } }
      if(roll === 'vaktmastare'){ hr(-4, 2, -2, mMossa); hr(-5, vy === 3 ? 3 : 4, -1, mMossa); for(let r = 0; r <= 2; r++) hr(-6, vy === 3 ? 4 : 5, r, mMossa); L.ton(cx - 3, ty - 1, 2); L.ton(cx - 4, ty, 2);
        if(vy === 3){ hr(2, 8, 3, mMossa); for(let x = 2; x <= 8; x++) L.ton(cx + x, ty + 3, 3); } else if(vy === 0){ hr(-6, 5, 3, mMossa); for(let x = -6; x <= 5; x++) L.ton(cx + x, ty + 3, 5); hr(-1, 0, 0, fGul); hr(-1, 0, 1, fOr); } else { hr(-2, 1, 2, mSk); hr(-2, 1, 3, fGul); } }
      if(roll === 'reception'){ if(vy === 3){ for(let r = -2; r <= 4; r++) hp(-1, r, fMork); L.rect(cx - 2, ty + 5, 3, 4, fMork); hp(-1, 6, fGra); hp(-1, 7, fGra); hp(1, 9, fMork); hp(2, 10, fMork); hp(3, 10, fMork); hp(4, 9, fRod); }
        else { hr(-3, 2, -2, fMork); hr(-5, -4, -1, fMork); hr(3, 4, -1, fMork); hp(-6, 0, fMork); hp(5, 0, fMork); for(let r = 1; r < 4; r++){ hp(-7, r, fMork); hp(6, r, fMork); } L.rect(cx - 8, ty + 4, 2, 4, fMork); L.rect(cx + 6, ty + 4, 2, 4, fMork); hp(-8, 5, fGra); hp(6, 5, fGra); if(vy === 0){ hp(6, 8, fMork); hp(5, 9, fMork); hp(4, 9, fRod); } } } };
    if(vy === 3){   // från sidan, tittar åt höger
      if(f === 5){ [[-3, 1, -5], [-5, 3, -4], [-6, 4, -3], [-7, 5, -2], [-8, 5, -1], [-8, 5, 0], [-9, 5, 1], [-9, 5, 2], [-9, 4, 3], [-9, 0, 4], [-9, 0, 5], [-8, 0, 6], [-8, -1, 7], [-7, -2, 8]].forEach(q => hr(q[0], q[1], q[2], mHr)); }
      if(f === 1){ for(let r = 3; r <= 12; r++) hr(r > 10 ? -7 : -8, -4, r, mHr); }
      if(f === 3) [[-8, 2, 3], [-9, 3, 4], [-10, 4, 4], [-10, 5, 4], [-10, 6, 3], [-10, 7, 3], [-9, 8, 2], [-10, 9, 2]].forEach(q => hr(q[0], q[0] + q[2] - 1, q[1], mHr));
      if(f === 6){ nh(-10, 3, 4, 5); hp(-7, 2, fRod); hp(-7, 3, fRod); }
      if(f === 2){ nh(-8, -3, 5, 4); L.ton(cx - 5, ty, 3); }
      hr(-4, 2, 0, mSk); hr(-5, 3, 1, mSk); hr(-6, 4, 2, mSk); for(let r = 3; r <= 7; r++) hr(-5, 4, r, mSk); hp(5, 6, mSk); hp(5, 7, mSk); hr(-4, 4, 8, mSk); hr(-3, 3, 9, mSk);
      const T = { 0: ['....hhhhhh....', '...hllhhhhh...', '..hllhhhhhhh..', '.hlhhhhhhhhhd.', '.hhhhhhhhhhhd.', '.hhhhhhhdshd..', '.hhhhhd.......', '.hhhhd........', '..hhd.........', '...d..........'],
        4: ['..............', '..............', '..............', '..............', '.hh...........', '.hhh..........', '.hhhh.........', '.hhhd.........', '..hhd.........', '...d..........'],
        2: ['....hhhhhh....', '...hllhhhhh...', '..hllhhhhhhh..', '.hlhhhhhhhhd..', '.hhhhhhhhd....', '.hhhhhhd......', '.hhhhd........', '.hhhd.........', '..hd..........'],
        5: ['..............', '...hlhhhhhh...', '..hlhhhhhhhh..', '..hhhhhhhhhhd.', '..hhhhhhhhhd..', '..hhhhhd......', '..hhhd........'] };
      kart(-1, T[f] || (f === 1 || f === 3 || f === 6 ? T[0].map((s, j) => f === 1 && j > 5 ? '.hhhhh........' : s) : T[0]));
      if(f === 4){ L.ton(cx - 2, ty + 1, 2); L.ton(cx - 3, ty + 2, 2); }
      hp(-1, 6, mSk); hp(0, 6, mSk); hp(-1, 7, mSk); L.ton(cx - 1, ty + 6, 3); L.ton(cx, ty + 6, 4); L.ton(cx - 1, ty + 7, 3);
      if(sy === 'feber') hr(0, 4, 4, fFeb);
      if(P.oga === 'blink' || P.oga === 'halv'){ hr(2, 3, 7, fOga); if(P.oga === 'halv'){ hr(2, 3, 6, fSkD); hr(2, 3, 8, fSkD); } }
      else if(P.oga === 'glad'){ hr(2, 3, 5, fOga); hp(1, 6, fOga); hp(4, 6, fOga); }
      else if(P.oga === 'snurr'){ for(let r = 5; r < 8; r++) hr(1, 3, r, fVit); hp(1 + [0, 2, 2, 0][fi & 3], [5, 5, 7, 7][fi & 3], fOga); hp(2, 6, fOga); }
      else { for(let r = 5; r < 8; r++) hr(2, 3, r, fOga); hp(2, 5, fVit); hp(3, 7, fIris); hr(2, 3, 4, fBryn); }
      hp(1, 8, fKind); hp(0, 8, fKind); if(P.mun === 'oppen'){ hr(3, 4, 8, fMun); hp(3, 9, fMun); } else if(P.mun === 'glad'){ hp(4, 8, fMun); hp(3, 9, fMun); } else hp(4, 8, fMun);
      if(u.skagg){ hr(0, 4, 9, fHrD); hr(-1, 3, 10, fHrD); hp(-1, 8, fHrD); hp(4, 8, fHrD); }
      if(u.glas){ hr(1, 4, 4, fGl); hr(1, 4, 8, fGl); hp(1, 5, fGl); hp(1, 6, fGl); hp(1, 7, fGl); hp(0, 5, fGl); hp(-1, 5, fGl); hp(4, 5, fBlaL); }
      if(sy === 'snuva' || sy === 'gsnuva'){ L.rect(cx + 4, ty + 6, 3, 2, fRod); hp(4, 6, fRodL); if(fi & 2) hp(6, 9, fBlaL); }
      if(sy === 'frost'){ L.rect(cx + 4, ty + 6, 3, 2, fBla); hp(4, 6, fBlaL); hp(6, 8, fBlaL); hp(6, 9, fBlaL); }
      if(sy === 'blatunga'){ hr(3, 4, 8, fMun); hr(4, 6, 9, fBla); hr(5, 6, 10, fBla); hp(6, 11, fBla); hp(5, 9, fBlaL); }
      if(sy === 'tand'){ hp(5, 8, mSk); hp(5, 9, mSk); hr(3, 4, 8, fRodL); for(let r = -1; r <= 10; r++) hp(-1, r, mVit); for(let r = -1; r <= 10; r++) hp(0, r, mVit); rosett(-1); }
      if(sy === 'prickar' || sy === 'regnbage') prick([[0, 4], [4, 5], [-1, 8], [2, 9], [1, 6]]);
      if(sy === 'glitter' || sy === 'gsnuva'){ [[0, 7], [1, 8], [4, 7], [-1, 8]].forEach((q, i) => hp(q[0], q[1], (fi + i) & 2 ? fGul : fVit)); if(fi & 2) stj(8, 2); else { hp(-9, 5, fVit); stj(8, 8); } }
      hatt(); if(sy === 'kastrull') kastrull(true); if(sy === 'bula') bula(-3); if(sy === 'tomte') tomte(3); host(false);
    } else {
      const bak = vy === 1;
      if(f === 5) [[-4, 3, -5], [-6, 5, -4], [-7, 6, -3], [-8, 7, -2], [-8, 7, -1], [-9, 8, 0], [-9, 8, 1], [-9, 8, 2], [-9, 8, 3], [-9, 8, 4], [-9, 8, 5], [-8, 7, 6], [-8, 7, 7], [-7, 6, 8]].forEach(q => hr(q[0], q[1], q[2], mHr));
      if(f === 6) for(const x of [-10, 6]){ nh(x, 2, 4, 6); hp(x + 1, 8, mHr); hp(x + 2, 8, mHr); hp(x < 0 ? -7 : 6, 2, fRod); hp(x < 0 ? -7 : 6, 3, fRod); }
      if(f === 3 && !bak){ [[6, 3, 2], [6, 4, 3], [6, 5, 4], [7, 6, 3], [7, 7, 3], [7, 8, 2], [8, 9, 2]].forEach(q => hr(q[0], q[0] + q[2] - 1, q[1], mHr)); hp(6, 3, fRod); hp(6, 2, fRod); }
      if(f === 2){ hr(-2, 1, -4, mHr); nh(-3, -3, 6, 3); L.ton(cx - 2, ty - 3, 2); for(let x = -3; x < 3; x++) L.ton(cx + x, ty - 1, 5); }
      const TOPPEN = ['....hhhhhh....', '...hllhhhhh...', '..hllhhhhhhh..', '.hlhhhhhhhhhd.', '.hhhhhhhhhhhd.'];
      hr(-4, 3, 0, mSk); hr(-5, 4, 1, mSk); for(let r = 2; r <= 7; r++) hr(-6, 5, r, mSk); hr(-5, 4, 8, mSk); hr(-4, 3, 9, mSk);
      if(bak){
        if(f === 4){ kart(3, ['.hh........hd.', '.hhh......hhd.', '.hhhhhhhhhhhd.', '.hhhhhhhhhhhd.', '..hhhhhhhhhd..']); L.ton(cx - 2, ty + 1, 2); L.ton(cx - 3, ty + 1, 2); }
        else { kart(-1, TOPPEN.concat(['.hhhhhhhhhhhd.', '.hhhdhhhhdhhd.', '.hhhdhhdhhhhd.', '..hhhhhdhhhd..', '...hhdhhhhd...']));
          if(f === 1) kart(7, ['.hhhhhhhhhhhd.', '.hhhdhhhdhhhd.', '.hhhdhhhdhhhd.', '..hhdhhhdhhd..', '..hhhhhhhhhd..', '...hhhhhhhd...']);
          if(f === 3){ hr(-1, 0, 2, fRod); [[-2, 3, 4], [-2, 4, 4], [-3, 5, 6], [-3, 6, 6], [-3, 7, 6], [-2, 8, 5], [-2, 9, 4], [-1, 10, 3], [-1, 11, 2]].forEach(q => { hr(q[0], q[0] + q[2] - 1, q[1], mHr); L.ton(cx + q[0], ty + q[1], 5); L.ton(cx + q[0] + q[2] - 1, ty + q[1], 5); L.ton(cx + q[0] + 1, ty + q[1], 4); }); } }
      } else {
        kart(-1, f === 4 ? ['', '', '', '', '.h..........d.', '.hh........hd.', '.hd........hd.', '.h..........d.'] : f === 5 ? ['', '...hlhhhhhh...', '..llhhhhhhhh..', '.hlhhhhhhhhhd.', '.hhhdhhhhdhhd.', '.hhd.dhhd.dhd.', '.hd........hd.']
          : f === 2 ? TOPPEN.slice(0, 4).concat(['.hhhdssssdhhd.', '.hhd......dhd.', '.hd........hd.', '.d..........d.']) : f === 1 ? TOPPEN.concat(['.hhhhdsshhhhd.', '.hhd......dhd.', '.hh........hd.', '.hh........hd.', '.hh........hd.', '.hhd......dhd.', '.hhh......hhd.', '..hh......hd..', '..hd......dd..']).slice(0, anim === 'lie' ? 10 : 20)
          : f === 3 ? TOPPEN.concat(['.hhdshhhhhhhd.', '.hd...dhhdshd.', '.hd........hd.', '.d..........d.']) : f === 6 ? TOPPEN.concat(['.hhhhhdshhhhd.', '.hhhd....dhhd.', '.hd........hd.', '.d..........d.']) : TOPPEN.concat(['.hhhhhhdshhhd.', '.hhdshd...dhd.', '.hd........hd.', '.d..........d.']));
        if(f === 4){ L.ton(cx - 3, ty + 1, 2); L.ton(cx - 2, ty + 1, 2); L.ton(cx - 4, ty + 2, 2); }
        if(sy === 'feber'){ hr(-4, 3, 4, fFeb); hp(7, 2, fBlaL); hp(7, 3, fBla); hp(7, 4, fBla); }
        if(sy === 'tand'){ L.rect(cx + 5, ty + 6, 2, 3, mSk); hp(4, 8, mSk); hr(4, 5, 7, fRodL); hr(4, 5, 8, fRodL); }
        const E = [-4, 2];
        if(P.oga === 'blink') E.forEach(x => hr(x, x + 1, 7, fOga));
        else if(P.oga === 'halv') E.forEach(x => { hr(x, x + 1, 5, fSkD); hr(x, x + 1, 6, fOga); hr(x, x + 1, 7, fSkD); });
        else if(P.oga === 'glad') E.forEach(x => { hr(x, x + 1, 5, fOga); hp(x - 1, 6, fOga); hp(x + 2, 6, fOga); });
        else if(P.oga === 'snurr'){ E.forEach((x, i) => { const x0 = x - i; for(let r = 5; r < 8; r++) hr(x0, x0 + 2, r, fVit); const k = (fi + i * 2) & 3; hp(x0 + [0, 2, 2, 0][k], [5, 5, 7, 7][k], fOga); hp(x0 + 1, 6, fOga); hp(x0 + [1, 2, 1, 0][k], [5, 6, 7, 6][k], fOga); }); if(fi & 2) stj(-9, 1); else stj(8, 0); }
        else E.forEach(x => { for(let r = 5; r < 8; r++) hr(x, x + 1, r, fOga); hp(x, 5, fVit); hp(x + 1, 7, fIris); if(f !== 5 && f !== 6 && !u.glas) hr(x, x + 1, 4, fBryn); });
        if(P.oga !== 'halv'){ hr(-5, -4, 8, fKind); hr(3, 4, 8, fKind); }
        const nasa = sy === 'snuva' || sy === 'gsnuva' || sy === 'frost', my = nasa ? 9 : 8; if(!nasa){ hp(0, 7, mSk); L.ton(cx, ty + 7, 3); }
        if(u.skagg){ hr(-4, 3, 9, fHrD); hr(-3, 2, 10, fHrD); hr(-2, 1, 8, fHrD); hp(-5, 8, fHrD); hp(4, 8, fHrD); hr(-1, 0, 9, fMun); }
        else if(sy === 'blatunga'){ hr(-2, 1, 8, fMun); hr(-1, 0, 9, fBla); hr(-1, 0, 10, fBla); hr(-1, 0, 11, fBla); hp(-1, 9, fBlaL); }
        else if(P.mun === 'oppen'){ hr(-2, 1, my, fMun); if(my === 8){ hr(-1, 0, 9, fMun); hr(-1, 0, 8, fVit); } }
        else if(P.mun === 'glad'){ hp(-2, 8, fMun); hp(1, 8, fMun); hr(-1, 0, 9, fMun); }
        else hr(-1, 0, my, fMun);
        if(u.glas){ E.forEach((x, i) => { const a = x - 1; hr(a, a + 3, 4, fGl); hr(a, a + 3, 8, fGl); for(let r = 5; r < 8; r++){ hp(a, r, fGl); hp(a + 3, r, fGl); } }); hr(-1, 0, 5, fGl); }
        if(sy === 'snuva' || sy === 'gsnuva'){ hr(-1, 0, 6, fRod); hr(-2, 1, 7, fRod); hr(-1, 0, 8, fRod); hp(-1, 7, fRodL); if(fi & 2) hp(1, 9, fBlaL); if((fi & 7) === 5){ hp(-8, 6, fRodL); hp(7, 6, fRodL); } }
        if(sy === 'frost'){ hr(-1, 0, 6, fBla); hr(-2, 1, 7, fBla); hp(-1, 7, fBlaL); hp(0, 8, fBlaL); hp(0, 9, fBlaL); if(fi & 2){ hp(-8, 3, fBlaL); hp(7, 5, fVit); hp(8, 0, fBlaL); } else { hp(7, 2, fBlaL); hp(-8, 6, fVit); hp(-9, 0, fBlaL); } }
        if(sy === 'prickar' || sy === 'regnbage') prick([[-1, 4], [1, 5], [-2, 6], [-5, 7], [4, 6], [2, 9], [-3, 9], [4, 4]]);
        if(sy === 'glitter' || sy === 'gsnuva'){ [[-2, 7], [1, 7], [-1, 5], [-5, 8], [4, 8], [3, 9]].forEach((q, i) => hp(q[0], q[1], (fi + i) & 2 ? fGul : fVit)); if(fi & 2) stj(8, 1); else stj(-9, 4); hp(fi & 2 ? -8 : 7, fi & 2 ? 9 : 8, fGulL); }
      }
      if(sy === 'tand'){ for(let r = 0; r <= 8; r++){ hp(-6, r, mVit); if(r < 5 || bak) hp(5, r, mVit); } if(!bak){ for(let r = 5; r < 9; r++) hp(7, r, mVit); hr(-5, 6, 10, mVit); hp(6, 9, mVit); hp(-6, 9, mVit); } else hr(-6, 5, 6, mVit); hr(-5, 4, 0, mVit); rosett(0); }
      hatt(); if(sy === 'kastrull') kastrull(false); if(sy === 'bula') bula(-2); if(sy === 'tomte') tomte(bak ? 1 : 0); host(bak);
    }
    if(sy === 'trott' || P.zzz) zzz(); if(sy === 'surr') bi(); if(sy === 'hicka') ringar();
  }
  if(bara === 'huvud'){ L.rect(OX - 4, ht + 10, 8, 4, mTop); if(rock){ L.rect(OX - 1, ht + 10, 2, 4, mSkj); } if(overall){ L.rect(OX - 4, ht + 10, 8, 2, mSkj); L.px(OX - 3, ht + 10, mBot); L.px(OX + 2, ht + 10, mBot); L.rect(OX - 4, ht + 12, 8, 2, mBot); } huvud(0, OX, ht); return L; }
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
    c = klar(P, o.anim === 'lie' ? null : [FOX, FFY - 1, o.roll === 'barn' ? 5 : 6, 2]); FIG.set(key, c); }
  rit(g, c, x - FOX * 2, y - FFY * 2); }
export function portratt(roll, look){ return memo('por' + roll + (look | 0), () => { const P = Pix(20, 20); figL({ roll, look, anim: 'idle', dir: 0, fi: 0 }, 20, 20, 10, roll === 'barn' ? 24 : 29).till(P); return klar(P); }); }
// huvudet ensamt i en 16×16-ruta (rollikonerna)
export function huvudIkon(P, roll, look, symptom){ figL({ roll, look, anim: 'idle', dir: 0, fi: 2, symptom }, 16, 16, 8, 16 + 14, 'huvud').till(P); }
