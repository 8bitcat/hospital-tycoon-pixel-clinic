// Småbilderna 10×10: skyltarna på väggarna, pratbubblorna och ikonerna för rum och sjukdomar.
import { KF, karta } from './bas.js';
const GIPS = ['..WWWw....', '..WwWv....', '..WWWv....', '..WwWv....', '..WWWv....', '..WwWWww..', '..WWWWWWv.', '..WwWwWHI.', '..vWWWWHh.', '...vvvvv..'];
const TOA = ['..........', '.WWWWw....', '.WZZWw....', '.WWWWwKK..', '.vWWWWWWW.', '..WAAAAWw.', '..vWWWWw..', '...vWWw...', '...WWWw...', '..vwwwwv..'];
const KOPP = ['...W..W...', '..W..W....', '...W..W...', '..........', '.WWWWWWw..', '.WTtttTWWW', '.WWWWWWw.W', '.WWWWWWwWv', '..WWWWwv..', '.vvvvvvvv.'];
export const GLYF = {
  rum_reception: ['....YG....', '....gg....', '...yYGG...', '..yYYGGg..', '..yYGGGg..', '.yYYGGGgg.', '.YYGGGGgg.', '.gggggggg.', 'UTTTTTTTTt', '.tttttttt.'],
  rum_vantrum: ['.NN.......', '.NMm......', '.NMm......', '.NMm......', '.NMmNNNN..', '.NMMMMMMm.', '.nmmmmmmn.', '..T....T..', '..T....T..', '..t....t..'],
  rum_unders: ['.K....K...', '.s....s...', '.s....s...', '.s....s...', '..s..s....', '...ss.....', '....s..YG.', '....s.YGGg', '....ss.Gg.', '.....sss..'],
  rum_apotek: ['.....PRR..', '....PpRRr.', '....PRRRr.', '...WRRRr..', '..WWWRr...', '.WWWWw....', '.WWWw.....', '.wWw......', '..v...BB..', '.....BccB.'],
  rum_wc: TOA,
  rum_labb: ['...ZZZs...', '....1Z....', '....1Z....', '...11Z....', '...1ZZs...', '..1FFEEs..', '..yFEEEe..', '.1FEEyEEs.', '.1EFEEEes.', '..seeees..'],
  rum_rontgen: ['.bbbbbbbb.', 'bKKKKKKKKb', 'bKccKKccKb', 'bKKcccKcKb', 'bKKKccKKKb', 'bKKccccKKb', 'bKccKKccKb', 'bKKKKKKKKb', '.bbbbbbbb.', '....zz....'],
  rum_gips: GIPS,
  rum_tand: ['..WW..WW..', '.WWWWWWWw.', '.WWWWWWWv.', '.WWWWWWWv.', '.wWWWWWwv.', '..WWWWWv..', '..WWwWWv..', '..WWv.Wv..', '..Wv..wv..', '..v....v..'],
  rum_cafe: KOPP,
  rum_barn: ['.UT....Tt.', 'UIIT..TIIt', 'TUTTTTTTTt', '.UTTTTTTt.', '.TKTTTTKt.', '.TTIIIITt.', '.TTIKKITt.', '..TIIIIt..', '...tttt...', '..........'],
  rum_vardsal: ['..........', 'S.........', 'S.........', 'SWWw......', 'SWWwCBBBBs', 'SWwwBBBBbs', 'SSSSSSSSSs', 's........s', 's........s', '..........'],
  rum_akut: ['....Y.....', '.Y..Y..Y..', '..Y....Y..', '....PR....', '...PpRR...', '..PpRRRr..', '..PRRRRr..', '..PRRRRr..', '.ZSSSSSSs.', '.ssssssss.'],
  rum_ambulans: ['....CB....', '.WWWWWWWw.', '.WAA1AAAv.', '.WaAAA1Av.', '.WWWEEWWv.', '.RRWEEWRR.', '.WEEEEEEv.', '.YWWEEWWY.', '.KKvvvvKK.', '.KK....KK.'],
  rum_operation: ['....Ss....', '....Ss....', '..ZSSSSs..', '.ZSyyyySs.', '.SyyWWyYs.', '..ssssss..', '..y....y..', '.y..yy..y.', 'y...yy...y', '..........'],
  rum_personalrum: ['...W.W....', '..W.W.....', '..........', '.NMMMMMm..', '.NMRMRMmMm', '.NMRRRMm.m', '.NMMRMMm.m', '.NMMMMMmMm', '..MMMMMm..', '...mmmm...'],
  rum_ogon: ['..........', '...KKKK...', '.KKWWWWKK.', 'KWWCBBBWWK', 'KWWBKKBWwK', 'KWWBKWbWwK', '.KKwbbwKK.', '...KKKK...', '..........', '..........'],
  rum_skanner: ['...ZZZS...', '.ZZSSSSss.', '.ZSaaaaSs.', 'ZSaKKKKaSs', 'ZSaKKKKaSs', 'ZSWWWWWWWW', 'ZSCCCCCCCw', '.ZSaaaaSs.', '.ssSSSSss.', '...ssss...'],
  rum_bb: ['....JD....', '....JD....', '...DDDd...', '...WWWw...', '..WWWWWv..', '..WCWWWv..', '..WCWWWv..', '..WCCWWv..', '..WWWWWv..', '...vvvv...'],
  sjuk_peppar: ['...TTTT...', '..TUTTUT..', '..TKTTKT..', '..TWWWWT..', 'TTTTTTTTTT', 'TWTTRTTTWT', '..TTTTTT..', '..TTETTT..', '..TT..TT..', '.tWt..tWt.'],
  sjuk_tomte: ['...RRR....', '..RRRRRWW.', '.RRRRRRWW.', '.WWWWWWW..', '.IKIIIKI..', '.IIDIDII..', '.WWWrWWW..', '.WWWWWWW..', '..WWWWW...', '...WWW....'],
  sjuk_gsnuva: ['.y........', 'yYy.PRR...', '.y.PpRRr..', '...PRRRr..', '...RRRRr.y', '....rrr.yY', '..y....1.y', '.yYy...1A.', '..y...1A..', '.......A..'],
  sjuk_snuva: ['..........', '...PPRR...', '..PpPRRR..', '.PpPRRRRr.', '.PPRRRRRr.', '.PRRRRRRr.', '..RRRRRr..', '...rrrr.1.', '.......1A.', '........A.'],
  sjuk_hosta: ['..........', '...WWW.W..', '..WWWWWWW.', '.WWWWWWWWw', '.WWWWWWWwv', '..wWWWWwv.', '...vwwvv..', '.w........', '..w..w....', '.....v....'],
  sjuk_hicka: ['......CCC.', '.....C..cB', '.....B...B', '..CC..BBB.', '.C.cB.....', '.B..B.....', '..BB......', '.C........', 'C.B.......', '.B........'],
  sjuk_prickar: ['..........', '..PR...CB.', '..Rr...Bb.', '..........', '.....YG...', '.FE..Gg...', '.Ee.....PR', '........Rr', '...CB.....', '...Bb.....'],
  sjuk_mage: ['......FE..', '.....F.yE.', '.....E..E.', '..FF..EE..', '.FyFE.....', '.FFEE..E..', '..EE..F.E.', '.......E..', '...FE.....', '...Ee.....'],
  sjuk_ben: GIPS,
  sjuk_fot: ['....IH....', '....HHh...', '....HHh...', '...WWWv...', '...WwWv...', '...WWwWIH.', '..HWWWHHHh', '.IHHHHHHh.', '.hhhhhhh..', '..........'],
  sjuk_tand: ['..WW..WW..', '.WWWWWWWw.', '.WWRRWWWv.', '.WWPRRWWv.', '.wWWRWWwv.', '..WWWWWv..', '..WWwWWv..', '..WWv.Wv..', '..Wv..wv..', '..v....v..'],
  sjuk_trott: ['......QQQ.', '...YG...L.', '..YG...L..', '.YYG..LLL.', '.YGG......', '.YGG......', '.YGGG...g.', '..GGGGGGg.', '...gGGgg..', '..........'],
  sjuk_feber: ['....WW....', '...WZZW...', '...WZRW...', '...WZZW...', '...WZRW...', '...WPRW...', '..WPRRRv..', '..WPpRRv..', '..WRRRrv..', '...vvvv...'],
  sjuk_kastrull: ['..........', '....KK....', '.ZZZZSSs..', 'ZZSSSSSSs.', '.ZZSSSSsKK', '.ZSSSSSsKK', '.ZSSSSSs..', '.ZSSSSss..', '..sssss...', '..........'],
  sjuk_glod: ['...yYYY...', '..yWYYYG..', '.yWYYYYGG.', '.YYYYYYYG.', '.YYYgYgYG.', '..YYgYgG..', '...YGGG...', '...ZSSs...', '...SSss...', '....ss....'],
  sjuk_ogon: ['..QQLLLL..', '.Q......L.', 'Q..LLLL..L', 'L.L....L.L', 'L.L.QL.L.L', 'L.L..L.L.L', 'L.LLLL.L.l', 'L......l..', '.LLLlll...', '..........'],
  sjuk_surr: ['..........', '...cc.cc..', '..cCc1Cc..', '...CCCC...', '.KYGKGGKg.', 'KKYGKGGKgg', '.KGGKGgKg.', '..g.....K.', '..........', '..........'],
  sjuk_vantar: ['..........', '.....JDD.K', '...JJDDDK.', '..JJDDDDK.', '.JDDDDDDK.', '.dddddddd.', '..ddddd...', '..K...K...', '.KSK.KSK..', '..K...K...'],
  sjuk_bula: ['..........', '...IIHH...', '..IWHHWH..', '.IHWHHWHh.', '.HHHWWHHh.', 'HHHHWWHHHh', 'HHHWHHWHHh', '.HHWHHWhh.', '..........', '.Y......Y.'],
  sjuk_regnbage: ['..........', '..PRRRRR..', '.PROOOORR.', 'PROOYYOORr', 'ROOYYYYOOR', 'ROYYEEYYOR', 'ROYECCEYOR', 'ROYECCEYOR', '.WW....WW.', 'WWWW..WWWW'],
  sjuk_frost: ['....C.....', '..C.B.C...', '...CBC....', '.C.CBC.C..', 'CBBBcBBBC.', '.C.CBC.C..', '...CBC....', '..C.B.C...', '....C.....', '..........'],
  sjuk_blatunga: ['..........', '.KKKKKKKK.', 'KrrrrrrrrK', 'KrWWWWWWrK', '.KrCBBBrK.', '..KCBBBK..', '...CBBb...', '...BBBb...', '....bb....', '..........'],
  sjuk_glitter: ['...Y......', '...Y......', '.YYyYY....', '...Y...G..', '...Y..GyG.', '.......G..', '..G.......', '.GyG......', '..G...Y...', '..........'],
  sjuk_ballong: ['...PPRR...', '..PpPRRR..', '.PpPRRRRr.', '.PPRRRRRr.', '.RRRRRRrr.', '..RRRRrr..', '...RRrr...', '....rr....', '....w.....', '.....w....'],
  hjarta: ['..........', '.PR...RR..', 'PpPR.RRRr.', 'PPRRRRRRr.', 'RRRRRRRrr.', '.RRRRRRr..', '..RRRRr...', '...RRr....', '....r.....', '..........'],
  arg: ['..........', '..PR..PR..', '..RR..RR..', 'PRRr..RRRr', 'rrr....rrr', '..........', 'PRRr..PRRr', 'rRRr..RRrr', '..RR..RR..', '..rr..rr..'],
  zzz: ['....QQQQL.', '.......L..', '......L...', '.....L....', '....LLLLl.', '.QQL......', '...L......', '..L.......', '.LLl......', '..........'],
  utrop: ['....PR....', '...PpRR...', '...PRRr...', '...PRRr...', '...RRRr...', '....Rr....', '....Rr....', '..........', '....PR....', '....Rr....'],
  mynt: ['...YYYG...', '.YYyyYYGG.', '.YyGGGYYg.', 'YyYGYyGYGg', 'YYGGYyGGGg', 'YYGGYyGGGg', 'YYYGYyGYGg', '.GYYGGYGg.', '.GGGGGGgg.', '...gggg...'],
  kaffe: KOPP, wc: TOA,
  bebis: ['....tt....', '..IIIIHH..', '.IIHHHHHh.', '.IKHHHHKh.', '.HKHHHHKh.', '.HDHHHHDh.', '..HHCCHh..', '...hBBh...', '....CB....', '..........'],
};
// ljusa bilder får en svag kant, så att de syns på gräddvitt papper. enfarg = allt i en färg (röntgenbilden)
export function glyf(P, namn, x, y, enfarg){ const G = GLYF[namn] || GLYF.hjarta;
  if(enfarg !== undefined){ G.forEach((r, j) => { for(let i = 0; i < r.length; i++) if(r[i] !== '.' && r[i] !== 'K') P.px(x + i, y + j, enfarg); }); return; }
  const ljus = (i, j) => { const c = KF[(G[j] || '')[i]]; return c !== undefined && ((c >> 16) & 255) > 200 && ((c >> 8) & 255) > 195 && (c & 255) > 150; };
  for(let j = -1; j <= 10; j++) for(let i = -1; i <= 10; i++) if(KF[(G[j] || '')[i]] === undefined && (ljus(i - 1, j) || ljus(i + 1, j) || ljus(i, j - 1) || ljus(i, j + 1)) && i >= 0 && j >= 0 && i < 10 && j < 10) P.px(x + i, y + j, 0xa88c78);
  karta(P, x, y, G); }
