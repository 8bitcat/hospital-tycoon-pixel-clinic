// Världen: sjukhusgolvet som rutnät, rummen med väggar och dörr, sakerna, vägsökningen och simuleringen av patienter
// och personal. Ingen ritning här (spel.js ritar). S = det som sparas, T = det som bara finns medan spelet körs.
//
// Koordinater: golvruta (x, y), 0 ≤ x < FB, 0 ≤ y < FH. Raderna FH … FH+2 är trottoaren och gatan utanför.
// Entrén ligger alltid i kolumn EX i nedersta golvraden. Golvet växer uppåt och åt höger vid ny nivå, så att entrén
// och allt som står vid nederkanten stannar där det är (spel.js flyttar rummen nedåt med lika många rader).
import { NIVAER, ORTER, RUM, SAKER, SJUK, ROLLER, NAMN, LAKARE, LAKARNAMN, SASONGER, JUL, tierFart, tierKomfort, skillFart, RUTA } from './data.js';

export const EX = 3;                       // entréns kolumn
export const UTE = 3;                      // rader utanför (trottoar, gata)
const FRAMFOR = new Set(['disk', 'apoteksdisk', 'labbank', 'gipsbank', 'cafebord', 'kaffebar']);
const SITT = new Set(['stol', 'soffa', 'toalett']);           // patienten går in på saken och sätter sig

export const V = { FB: 8, FH: 9, O: null, B: null, SAK: null, slots: [], staffPlats: new Map(), personalRuta: new Set(), rumById: new Map(), sakById: new Map() };
const idx = (x, y) => y * V.FB + x;
const iGrid = (x, y) => x >= 0 && y >= 0 && x < V.FB && y < V.FH + UTE;
export const ute = (y) => y >= V.FH;

// ---------- hjälp ----------
export const dagStr = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export const vecka = (t = Date.now()) => { const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + 3 - ((d.getDay() + 6) % 7)); const v1 = new Date(d.getFullYear(), 0, 4); return 1 + Math.round(((d - v1) / 864e5 - 3 + ((v1.getDay() + 6) % 7)) / 7); };
export const arJul = (t = Date.now()) => { const d = new Date(t), m = d.getMonth(), g = d.getDate(); return (m === 11 && g >= 15) || (m === 0 && g <= 6); };
export const sasong = (t) => arJul(t) ? JUL : SASONGER[vecka(t) % SASONGER.length];
export const rnd = (a, b) => a + Math.random() * (b - a);
export const valj = (l) => l[Math.floor(Math.random() * l.length)];
export const cellPx = (x, y) => ({ x: x * RUTA + RUTA / 2, y: y * RUTA + RUTA - 6 });

// ---------- nytt spel ----------
export function nyttSpel(ort = 0){   // ort 1 = fjällen (valjOrt(1) måste vara gjort)
  const S = { v: 1, niva: 0, mynt: ORTER[ort].mynt, dia: 25, nid: 1, rum: [], saker: [], personal: [], nivaStat: { bota: 0, mynt: 0, akut: 0, sjuk: {} },
    tot: { bota: 0, mynt: 0, akut: 0 }, hjartan: [], bok: {}, dag: null, gava: { senast: '', kort: 0, svit: 0 }, sallsynt: { datum: '', kommit: false },
    kop: {}, tx: [], teman: { standard: true }, turboTill: 0, sistSedd: Date.now(), takt: 0, guide: { steg: 0, klar: false },
    sessioner: 0, speldagar: [], startpaket: { visad: 0 }, forstaVinst: false,
    pass: null, bokRader: [], smitt: '', gratisTurbo: false, stet: -1, lakare: ['Ingrid'], topp: { v: 0, n: 0 }, ort: 0, park: null, fjall: false };
  const fh = NIVAER[0].golv[1];
  // Reception nere till vänster om entrén, väntrummet bredvid och undersökningsrummet ovanför (konceptet: «en disk, två
  // stolar och en trött sjuksköterska»). Apoteket bygger spelaren själv i guiden.
  // Rummen står en rad upp från nederkanten: nedersta golvraden är korridoren från entrén, och varje dörr går ut mot en korridor.
  const rec = nyttRum(S, 'reception', 0, fh - 4, 0), vr = nyttRum(S, 'vantrum', 4, fh - 4, 0), ud = nyttRum(S, 'unders', 0, fh - 8, 0);
  S.saker.push({ id: S.nid++, sak: 'disk', rum: rec.id, x: 0, y: fh - 3, tier: 0 });
  S.saker.push({ id: S.nid++, sak: 'stol', rum: vr.id, x: 4, y: fh - 3, tier: 0 }, { id: S.nid++, sak: 'stol', rum: vr.id, x: 6, y: fh - 3, tier: 0 });
  S.saker.push({ id: S.nid++, sak: 'brits', rum: ud.id, x: 0, y: fh - 7, tier: 0 }, { id: S.nid++, sak: 'skrivbord', rum: ud.id, x: 2, y: fh - 7, tier: 0 });
  S.personal.push({ id: S.nid++, roll: 'reception', namn: ort ? 'Tilde' : 'Maja', look: ort, skill: 1, rum: rec.id });
  S.personal.push({ id: S.nid++, roll: 'lakare', namn: ort ? 'Hugo' : 'Ingrid', look: ort ? LAKARNAMN.indexOf('Hugo') : 0, skill: 1, rum: ud.id });
  return S;
}
export function nyttRum(S, typ, x, y, steg = 0, bygger = 0){ const r = { id: S.nid++, typ, x, y, steg, tema: 'standard', bygger }; S.rum.push(r); return r; }
export const storlek = (r) => RUM[r.typ].storlek[Math.min(r.steg, 3)];
export function rekt(r, x = r.x, y = r.y, steg = r.steg){
  const [b, h] = RUM[r.typ].storlek[Math.min(steg, 3)];
  const dx = x + Math.floor(b / 2), dy = y + h - 1;
  return { x, y, b, h, dorr: { x: dx, y: dy }, utanfor: { x: dx, y: dy + 1 } };
}
export const rumKlart = (r, nu = Date.now()) => !r.bygger || r.bygger <= nu;

// ---------- rutnätet ----------
// O: −1 korridor, −2 ute, annars rummets id. B: 1 = går inte att gå på (vägg, sak). SAK: sakens id på rutan.
export function bygg(S){
  const [fb, fh] = NIVAER[S.niva].golv; V.FB = fb; V.FH = fh;
  const n = fb * (fh + UTE);
  V.O = new Int32Array(n).fill(-1); V.B = new Uint8Array(n); V.SAK = new Int32Array(n).fill(0);
  for(let y = fh; y < fh + UTE; y++) for(let x = 0; x < fb; x++) V.O[idx(x, y)] = -2;
  V.rumById.clear(); V.sakById.clear();
  for(const r of S.rum){ V.rumById.set(r.id, r); const R = rekt(r);
    for(let y = R.y; y < R.y + R.h; y++) for(let x = R.x; x < R.x + R.b; x++) if(iGrid(x, y)){ V.O[idx(x, y)] = r.id; if(y === R.y) V.B[idx(x, y)] = 1; } }
  for(const s of S.saker){ V.sakById.set(s.id, s); const d = SAKER[s.sak];
    for(let y = s.y; y < s.y + d.h; y++) for(let x = s.x; x < s.x + d.b; x++) if(iGrid(x, y)){ V.B[idx(x, y)] = 1; V.SAK[idx(x, y)] = s.id; } }
  byggSlots(S);
}
// Får man gå från ruta a till grannrutan b?
function kanGa(ax, ay, bx, by, mal){
  if(!iGrid(bx, by)) return false;
  const ib = idx(bx, by); if(V.B[ib] && !(mal && bx === mal.x && by === mal.y)) return false;
  const oa = V.O[idx(ax, ay)], ob = V.O[ib];
  if(oa === ob) return true;
  const lodrat = ax === bx;
  if(!lodrat) return false;
  const [ux, uy, ox, oy, ou, oo] = ay > by ? [ax, ay, bx, by, oa, ob] : [bx, by, ax, ay, ob, oa]; // u = undre, o = övre
  if(ou === -2 && oo === -1) return ux === EX && oy === V.FH - 1;           // entrén
  if(oo >= 0){ const r = V.rumById.get(oo); if(!r) return false; const R = rekt(r); return ox === R.dorr.x && oy === R.dorr.y && (ou === -1 || (ou === -2 && r.typ === 'ambulans')); }
  return false;
}
// Bredden först från (sx, sy) till (mx, my). Målet får vara en sak man sätter sig på. → [[x,y], …] utan start, eller null
export function vag(sx, sy, mx, my){
  if(sx === mx && sy === my) return [];
  const W = V.FB, H = V.FH + UTE, prev = new Int32Array(W * H).fill(-1), q = new Int32Array(W * H); let qh = 0, qt = 0;
  const s = sy * W + sx, m = my * W + mx, mal = { x: mx, y: my };
  prev[s] = s; q[qt++] = s;
  while(qh < qt){ const c = q[qh++]; if(c === m) break; const cx = c % W, cy = (c / W) | 0;
    for(const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]){ const nx = cx + dx, ny = cy + dy; if(nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      const ni = ny * W + nx; if(prev[ni] >= 0) continue; if(!kanGa(cx, cy, nx, ny, mal)) continue; prev[ni] = c; q[qt++] = ni; } }
  if(prev[m] < 0) return null;
  const ut = []; for(let c = m; c !== s; c = prev[c]) ut.push([c % W, (c / W) | 0]); return ut.reverse();
}
const nasbar = (sx, sy) => { const W = V.FB, H = V.FH + UTE, sett = new Uint8Array(W * H), q = [[sx, sy]]; sett[sy * W + sx] = 1;
  while(q.length){ const [cx, cy] = q.pop(); for(const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]){ const nx = cx + dx, ny = cy + dy; if(nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const ni = ny * W + nx; if(sett[ni] || !kanGa(cx, cy, nx, ny, null)) continue; sett[ni] = 1; q.push([nx, ny]); } }
  return sett; };

// ---------- stationerna (där patienterna behandlas eller sitter) och personalens platser ----------
function byggSlots(S){
  V.slots = []; V.staffPlats.clear(); V.personalRuta.clear();
  const sett = nasbar(EX, V.FH + 1), W = V.FB, nu = Date.now();
  const fri = (x, y, r) => iGrid(x, y) && V.O[idx(x, y)] === r.id && !V.B[idx(x, y)] && sett[y * W + x];
  const anvanda = new Set();
  for(const r of S.rum){ const def = RUM[r.typ], R = rekt(r);
    for(const s of S.saker.filter((s) => s.rum === r.id && def.station.includes(s.sak))){ const d = SAKER[s.sak];
      const platser = s.sak === 'soffa' ? [[s.x, s.y], [s.x + 1, s.y]] : [[s.x, s.y]];
      if(SITT.has(s.sak)){ for(const [x, y] of platser){ // in på saken: en granne måste gå att nå
          const ok = [[0, 1], [0, -1], [-1, 0], [1, 0]].some(([dx, dy]) => fri(x + dx, y + dy, r) || (x + dx === R.dorr.x && y + dy === R.dorr.y));
          if(ok) V.slots.push({ key: `${s.id}:${x}`, rum: r.id, typ: r.typ, sak: s.id, gaX: x, gaY: y, px: x * RUTA + RUTA / 2, py: y * RUTA + RUTA - 4, anim: 'sit', dir: 0, tier: s.tier }); }
        continue; }
      // bredvid saken: helst rutan under, annars ovanför eller vid sidan
      const kand = []; for(let i = 0; i < d.b; i++) kand.push([s.x + i, s.y + d.h]);
      for(let i = 0; i < d.b; i++) kand.push([s.x + i, s.y - 1]); for(let j = 0; j < d.h; j++){ kand.push([s.x - 1, s.y + j]); kand.push([s.x + d.b, s.y + j]); }
      const g = kand.find(([x, y]) => fri(x, y, r) && !anvanda.has(x + ',' + y));
      if(!g) continue; anvanda.add(g[0] + ',' + g[1]);
      const ligg = !FRAMFOR.has(s.sak);
      const cx = (s.x + d.b / 2) * RUTA, cy = (s.y + d.h) * RUTA - 6;
      V.slots.push({ key: `${s.id}`, rum: r.id, typ: r.typ, sak: s.id, gaX: g[0], gaY: g[1], px: ligg ? cx : g[0] * RUTA + RUTA / 2, py: ligg ? cy - (d.h > 1 ? 8 : 2) : g[1] * RUTA + RUTA - 6,
        anim: ligg ? 'lie' : (s.sak === 'cafebord' ? 'sit' : 'idle'), dir: g[1] < s.y ? 0 : g[1] >= s.y + d.h ? 1 : g[0] < s.x ? 3 : 2, tier: s.tier });
    }
    if(def.roll){ // personalens plats: en fri ruta bredvid första stationen som ingen patient använder
      const st = S.saker.find((s) => s.rum === r.id && def.station.includes(s.sak));
      let p = null;
      if(st){ const d = SAKER[st.sak]; const k = r.typ === 'reception' ? [[st.x, st.y - 1], [st.x + 1, st.y - 1]] : [];
        for(let j = -1; j <= d.h; j++) for(let i = -1; i <= d.b; i++) k.push([st.x + i, st.y + j]);
        p = k.find(([x, y]) => fri(x, y, r) && !anvanda.has(x + ',' + y) && !(x === R.dorr.x && y === R.dorr.y)); }
      if(!p) for(let y = R.y + 1; y < R.y + R.h && !p; y++) for(let x = R.x; x < R.x + R.b && !p; x++) if(fri(x, y, r) && !anvanda.has(x + ',' + y) && !(x === R.dorr.x && y === R.dorr.y)) p = [x, y];
      // reserv för gamla sparfiler där rummet är fullt: personalen står i rummets dörr, aldrig ute i entrén
      if(!p) p = [R.dorr.x, R.dorr.y]; else V.personalRuta.add(r.id);
      if(p){ anvanda.add(p[0] + ',' + p[1]); V.staffPlats.set(r.id, { x: p[0], y: p[1], dir: st ? (p[1] < st.y ? 0 : p[1] >= st.y + SAKER[st.sak].h ? 1 : p[0] < st.x ? 3 : 2) : 0 }); }
    }
  }
  void nu;
}

// ---------- placering ----------
// Rum: inom golvet, inte på andra rum, inte på entrén, rutan under dörren är korridor (ambulanshallen: nederkanten mot gatan),
// och alla rums dörrar går fortfarande att nå från entrén.
const TMPID = 999999;   // provrummet i kanRum (positivt, så att kanGa räknar det som ett rum)
export function kanRum(S, typ, x, y, steg, ignorera = null){
  const [b, h] = RUM[typ].storlek[Math.min(steg, 3)];
  if(x < 0 || y < 0 || x + b > V.FB || y + h > V.FH) return false;
  for(let yy = y; yy < y + h; yy++) for(let xx = x; xx < x + b; xx++){ const o = V.O[idx(xx, yy)]; if(o >= 0 && o !== ignorera) return false; if(xx === EX && yy >= V.FH - 2) return false; }
  const dx = x + Math.floor(b / 2), dy = y + h;
  if(typ === 'ambulans'){ if(dy !== V.FH) return false; } else if(dy >= V.FH) return false;
  // prova: lägg rummet i en kopia av ägarrutnätet och se att alla dörrar nås
  const sparO = V.O, sparB = V.B; V.O = V.O.slice(); V.B = V.B.slice();
  const tmp = { id: TMPID, typ, x, y, steg };
  for(let yy = 0; yy < V.FH; yy++) for(let xx = 0; xx < V.FB; xx++) if(V.O[idx(xx, yy)] === ignorera && ignorera != null){ V.O[idx(xx, yy)] = -1; V.B[idx(xx, yy)] = 0; }
  for(let yy = y; yy < y + h; yy++) for(let xx = x; xx < x + b; xx++){ V.O[idx(xx, yy)] = TMPID; V.B[idx(xx, yy)] = yy === y ? 1 : 0; }
  V.rumById.set(TMPID, tmp);
  let ok = typ === 'ambulans' || V.O[idx(dx, dy)] === -1;
  if(ok){ const sett = nasbar(EX, V.FH + 1);
    for(const r of S.rum.concat([tmp])){ if(r.id === ignorera) continue; const R = r.id === TMPID ? rekt(tmp) : rekt(r); if(!sett[R.dorr.y * V.FB + R.dorr.x]){ ok = false; break; } } }
  V.rumById.delete(TMPID); V.O = sparO; V.B = sparB;
  return ok;
}
export function platsForRum(S, typ, steg, nara = null){
  const [b, h] = RUM[typ].storlek[Math.min(steg, 3)], kand = [];
  for(let y = 0; y + h <= V.FH; y++) for(let x = 0; x + b <= V.FB; x++) kand.push([x, y]);
  const cx = nara ? nara.x : V.FB / 2, cy = nara ? nara.y : V.FH / 2;
  kand.sort((a, c) => Math.hypot(a[0] + b / 2 - cx, a[1] + h / 2 - cy) - Math.hypot(c[0] + b / 2 - cx, c[1] + h / 2 - cy));
  for(const [x, y] of kand) if(kanRum(S, typ, x, y, steg)) return { x, y };
  return null;
}
// Sak: inne i rummet (inte bakväggen), inte på dörren, inte på andra saker, och alla saker i rummet nås från dörren.
export function kanSak(S, rum, sak, x, y, ignorera = null){
  const r = typeof rum === 'object' ? rum : V.rumById.get(rum); if(!r) return false;
  const R = rekt(r), d = SAKER[sak];
  if(x < R.x || y < R.y + 1 || x + d.b > R.x + R.b || y + d.h > R.y + R.h) return false;
  for(let yy = y; yy < y + d.h; yy++) for(let xx = x; xx < x + d.b; xx++){ if(xx === R.dorr.x && yy === R.dorr.y) return false; const s = V.SAK[idx(xx, yy)]; if(s && s !== ignorera) return false; }
  // nåbarhet inne i rummet
  const fritt = (xx, yy) => xx >= R.x && yy > R.y && xx < R.x + R.b && yy < R.y + R.h && !(xx >= x && yy >= y && xx < x + d.b && yy < y + d.h) && (!V.SAK[idx(xx, yy)] || V.SAK[idx(xx, yy)] === ignorera);
  const sett = new Set([R.dorr.x + ',' + R.dorr.y]), q = [[R.dorr.x, R.dorr.y]];
  while(q.length){ const [cx, cy] = q.pop(); for(const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]){ const nx = cx + dx, ny = cy + dy, k = nx + ',' + ny; if(sett.has(k) || !fritt(nx, ny)) continue; sett.add(k); q.push([nx, ny]); } }
  const narSak = (sx, sy, sb, sh) => { for(let yy = sy - 1; yy <= sy + sh; yy++) for(let xx = sx - 1; xx <= sx + sb; xx++){ const kant = (yy === sy - 1 || yy === sy + sh) !== (xx === sx - 1 || xx === sx + sb); if(kant && sett.has(xx + ',' + yy)) return true; } return false; };
  if(!narSak(x, y, d.b, d.h)) return false;
  for(const s of S.saker){ if(s.rum !== r.id || s.id === ignorera) continue; const e = SAKER[s.sak]; if(!narSak(s.x, s.y, e.b, e.h)) return false; }
  // Personalen och varje station behåller sin ruta: prova med saken på plats. Ett rum som redan är för fullt får inte bli sämre.
  const lage = () => ({ pers: V.personalRuta.has(r.id), st: V.slots.filter((q) => q.rum === r.id).length }), fore = lage();
  bygg({ niva: S.niva, rum: S.rum, saker: S.saker.filter((q) => q.id !== ignorera).concat([{ id: ignorera ?? TMPID, sak, rum: r.id, x, y, tier: 0 }]) });
  const efter = lage(); bygg(S);
  return (efter.pers || !fore.pers) && efter.st >= fore.st;
}
// Sparfiler från 1.0: startrummets skrivbord stod på läkarens enda ruta. Flytta en sak i taget tills personalen får plats.
export function friaPersonalen(S){
  bygg(S);
  for(const r of S.rum){ if(!RUM[r.typ].roll || V.personalRuta.has(r.id)) continue;
    const R = rekt(r); let klar = false;
    for(const s of S.saker.filter((q) => q.rum === r.id && !RUM[r.typ].station.includes(q.sak))){ const x0 = s.x, y0 = s.y, d = SAKER[s.sak];
      for(let y = R.y + 1; y + d.h <= R.y + R.h && !klar; y++) for(let x = R.x; x + d.b <= R.x + R.b && !klar; x++) if(kanSak(S, r, s.sak, x, y, s.id)){ s.x = x; s.y = y; bygg(S); klar = V.personalRuta.has(r.id); if(!klar){ s.x = x0; s.y = y0; bygg(S); } }
      if(klar) break; } }
}
export function platsForSak(S, rum, sak){
  const r = typeof rum === 'object' ? rum : V.rumById.get(rum); const R = rekt(r), d = SAKER[sak], kand = [];
  for(let y = R.y + 1; y + d.h <= R.y + R.h; y++) for(let x = R.x; x + d.b <= R.x + R.b; x++) kand.push([x, y]);
  kand.sort((a, b) => (a[1] - b[1]) || (a[0] - b[0]));     // bakifrån, så att dörren hålls fri
  for(const [x, y] of kand) if(kanSak(S, r, sak, x, y)) return { x, y };
  return null;
}
export const sakerIRum = (S, r) => S.saker.filter((s) => s.rum === r.id);
export const stationer = (r) => V.slots.filter((s) => s.rum === r.id);

// ---------- personalen ----------
export const personalI = (S, r) => S.personal.find((p) => p.rum === r.id);
export function placeraPersonal(S){ // ledig personal tar rum av sin roll som saknar personal
  for(const p of S.personal){ if(p.rum && V.rumById.has(p.rum) && RUM[V.rumById.get(p.rum).typ].roll === p.roll) continue; p.rum = null; }
  for(const r of S.rum){ const roll = RUM[r.typ].roll; if(!roll || personalI(S, r)) continue; const p = S.personal.find((q) => q.roll === roll && !q.rum); if(p) p.rum = r.id; }
}
// s5: läkarna som är i tjänst (har ett rum) och deras specialiteter
export const special = (p) => p.roll === 'lakare' ? LAKARE[p.namn] : null;
const spec = (S, falt) => { let n = 0; for(const p of S.personal) if(p.rum && p.roll === 'lakare') n += LAKARE[p.namn]?.[falt] || 0; return n; };
const specFart = (S, typ) => { let n = 0; for(const p of S.personal) if(p.rum && p.roll === 'lakare' && LAKARE[p.namn]?.rum === typ) n += LAKARE[p.namn].fart; return n; };
export function lakarna(S){ if(!S.lakare) S.lakare = []; for(const p of S.personal) if(special(p)){ p.look = LAKARNAMN.indexOf(p.namn); if(!S.lakare.includes(p.namn)) S.lakare.push(p.namn); } }   // gamla sparfiler
export const lediga = (S) => LAKARNAMN.filter((n) => !S.personal.some((p) => p.roll === 'lakare' && p.namn === n));
export function anstall(S, roll, namn = null){
  const anvanda = new Set(S.personal.map((p) => p.namn));
  const lista = roll === 'lakare' ? [...LAKARNAMN, ...NAMN] : NAMN.filter((x) => !LAKARE[x]);   // s5: läkarna med specialitet först
  const n = namn || lista.find((x) => !anvanda.has(x)) || valj(NAMN);
  const p = { id: S.nid++, roll, namn: n, look: roll === 'lakare' && LAKARE[n] ? LAKARNAMN.indexOf(n) : Math.floor(Math.random() * 6), skill: 1, rum: null };
  if(roll === 'lakare' && LAKARE[n] && !S.lakare.includes(n)) S.lakare.push(n);
  S.personal.push(p); placeraPersonal(S); return p;
}

// ---------- komfort och fart ----------
export function komfort(S, r){ let k = 0; for(const s of sakerIRum(S, r)) k += (SAKER[s.sak].komfort || 0) * tierKomfort(s.tier); const [b, h] = storlek(r); return Math.min(60, k * 9 / (b * h)); }
export function fart(S, r){ let f = 0; for(const s of sakerIRum(S, r)) f += (SAKER[s.sak].fart || 0) * tierFart(s.tier); return 1 + Math.min(0.8, f) + specFart(S, r.typ); }

// ---------- simuleringen ----------
// T: { pat: [], pers: Map(id → {x,y,dir,anim,…}), upp: Map(slotKey → patientId), fx: [], flackar: [], amb: null, … }
export function nyT(){ return { pat: [], pers: new Map(), upp: new Map(), fx: [], flackar: [], amb: null, spawn: 3, flackTid: 30, ambTid: 60, tid: 0, pid: 1, hint: null, hintTid: 0, valt: null }; }

function behovsRum(S, typ, nu){ return S.rum.filter((r) => r.typ === typ && rumKlart(r, nu)); }
function harRum(S, typ){ return S.rum.some((r) => r.typ === typ); }
function ledigSlot(S, T, typ, nu, p){
  let bast = null, bd = 1e9;
  for(const r of behovsRum(S, typ, nu)){
    const roll = RUM[typ].roll; if(roll && !personalI(S, r)) continue;
    if(roll && T.pers.get(personalI(S, r).id)?.borta) continue;      // personalen har inte kommit fram än
    for(const s of stationer(r)){ if(T.upp.has(s.key)) continue; const d = Math.abs(s.gaX - p.cx) + Math.abs(s.gaY - p.cy); if(d < bd){ bd = d; bast = s; } }
  }
  return bast;
}
function vantplats(S, T, p, nu){ // en stol i ett väntrum, annars en ståplats i korridoren nära receptionen
  const s = ledigSlot(S, T, 'vantrum', nu, p); if(s) return s;
  return null;
}
// a1: kön står på led. Rutorna räknas ut från dörren till rummet de väntar på: först längs korridoren, sedan runt hörnet.
// Rutorna framför andra dörrar och entrén tas sist, så att ingen står i vägen.
function koRutor(S, typ){
  const nyckel = typ + '|' + S.rum.map((r) => r.id + ':' + r.x + ',' + r.y + ',' + r.steg).join(';') + V.FB; if(V.ko?.nyckel !== nyckel.slice(typ.length)) V.ko = { nyckel: nyckel.slice(typ.length), l: new Map() };
  if(V.ko.l.has(typ)) return V.ko.l.get(typ);
  const r = S.rum.find((q) => q.typ === typ) || S.rum.find((q) => q.typ === 'reception'), D = r ? rekt(r).utanfor : { x: EX, y: V.FH - 1 };
  const dorrar = new Set(S.rum.map((q) => { const u = rekt(q).utanfor; return u.x + ',' + u.y; })), W = V.FB, avst = new Map([[D.y * W + D.x, 0]]), q = [[D.x, D.y]], ut = [];
  while(q.length){ const [x, y] = q.shift(), a = avst.get(y * W + x);
    if(y < V.FH && V.O[idx(x, y)] === -1) ut.push([x, y, a + (dorrar.has(x + ',' + y) ? 60 : 0) + (x === EX && y >= V.FH - 2 ? 90 : 0) + (y !== D.y ? 3 : 0) + (x < D.x ? 0.5 : 0)]);
    for(const [dx, dy] of [[1, 0], [-1, 0], [0, -1], [0, 1]]){ const nx = x + dx, ny = y + dy; if(nx < 0 || ny < 0 || nx >= W || ny >= V.FH || avst.has(ny * W + nx) || V.O[idx(nx, ny)] !== -1) continue; avst.set(ny * W + nx, a + 1); q.push([nx, ny]); } }
  ut.sort((a, b) => a[2] - b[2]); V.ko.l.set(typ, ut); return ut;
}
function staPlats(S, T, p){
  const upptagna = new Set(T.pat.filter((q) => q !== p && q.lage === 'star').map((q) => q.mx + ',' + q.my));
  return koRutor(S, p.plan[p.i]).find(([x, y]) => !upptagna.has(x + ',' + y)) || [EX, V.FH + 1];
}
function ga(p, mx, my){ const v = vag(p.cx, p.cy, mx, my); if(!v) return false; p.vag = v; p.mx = mx; p.my = my; return true; }

export function nyPatient(S, T, sjuk, o = {}){
  const d = SJUK[sjuk];
  const plan = o.akut ? d.vag.slice() : ['reception', 'unders', ...d.vag];
  const start = o.start || [Math.random() < 0.5 ? 0 : V.FB - 1, V.FH + 2];
  const p = { id: T.pid++, sjuk, plan, i: 0, cx: start[0], cy: start[1], ...cellPx(start[0], start[1]), vag: [], lage: 'behov', slot: null, t: 0, nojd: 100, vantat: 0,
    look: Math.floor(Math.random() * 16), barn: !!d.barn, akut: !!o.akut, akutTid: o.akut ? 90 : 0, sallsynt: !!d.sallsynt, guide: !!o.guide, dir: 1, fi: 0, bubbla: null, bubblaT: 0, kandSjuk: !!o.akut, behov: null };
  T.pat.push(p); return p;
}
function valjSjuk(S, nu){
  const sas = sasong(nu), l = [];
  for(const [k, d] of Object.entries(SJUK)){ if(d.niva > S.niva || d.sallsynt || d.akut || (d.jul && sas.id !== 'jul')) continue;
    let w = 1; if(sas.fler.includes(k)) w *= d.jul ? 1.5 : 3; if(!d.vag.every((t) => harRum(S, t))) w *= 0.12; if(k === 'forkyld') w = S.niva < 2 ? 1.2 : 0.4; l.push([k, w]); }
  let t = Math.random() * l.reduce((a, b) => a + b[1], 0); for(const [k, w] of l){ t -= w; if(t <= 0) return k; } return l[0][0];
}

// Ett steg i simuleringen. h = krokar till spel.js: botad(p, mynt, nojd), lamnar(p), fx(…), hint(typ, rum), ljud(namn)
export function steg(S, T, dt, h){
  const nu = Date.now(); T.tid += dt;
  const fartF = (S.turboTill > nu ? 2 : 1);
  const sdt = dt * fartF;
  // personalen: kommer gående från entrén när de anställs, står sedan på sin plats
  for(const p of S.personal){
    let e = T.pers.get(p.id); if(e) e.fi += e.vag.length ? sdt * 11 : dt * 8;
    const plats = p.rum ? V.staffPlats.get(p.rum) : null;
    if(!e){ const ny = T.forsta; e = { cx: ny ? (plats?.x ?? EX) : EX, cy: ny ? (plats?.y ?? V.FH - 1) : V.FH + 1, vag: [], dir: 0, fi: 0, anim: 'idle', arbetar: 0, borta: !ny }; Object.assign(e, cellPx(e.cx, e.cy)); T.pers.set(p.id, e); }
    if(p.roll === 'vaktmastare'){ vaktmastare(S, T, p, e, sdt); continue; }
    const mal = plats || null;
    if(mal && (e.cx !== mal.x || e.cy !== mal.y) && !e.vag.length){ const v = vag(e.cx, e.cy, mal.x, mal.y); if(v) e.vag = v; else { e.cx = mal.x; e.cy = mal.y; Object.assign(e, cellPx(mal.x, mal.y)); } }
    if(e.vag.length) stega(e, sdt, 62); else if(mal){ e.borta = false; e.dir = mal.dir; }
    e.anim = e.vag.length ? 'walk' : (e.sover ? 'sleep' : (e.arbetar > 0 ? 'work' : 'idle')); e.arbetar = Math.max(0, e.arbetar - dt);
  }
  for(const id of [...T.pers.keys()]) if(!S.personal.some((p) => p.id === id)) T.pers.delete(id);

  // nya patienter
  const rec = S.rum.find((r) => r.typ === 'reception');
  const kap = (4 + V.slots.length + S.niva) * (T.smitt ? 1.5 : 1);
  if(!T.paus){
    T.spawn -= sdt;
    if(T.spawn <= 0 && rec && T.pat.length < kap && !T.guideSpawnStopp){
      const hj = hjartan(S);
      T.spawn = Math.max(2.4, 8.5 - S.niva * 0.55) * (hj < 50 ? 1.4 : hj > 85 ? 0.85 : 1) * rnd(0.7, 1.3) * (T.smitt ? 0.5 : 1);
      nyPatient(S, T, valjSjuk(S, nu));
    }
    // dagens sällsynta patient (samlarboken), efter en minuts spel
    // Hann en ny sällsynt inte bli botad (spelaren stängde, eller patienten gick hem) kommer den tillbaka samma dag, högst tre gånger.
    const sl = S.sallsynt, igen = sl.datum === dagStr(nu) && sl.sjuk && !S.bok[sl.sjuk] && (sl.igen || 0) < 3 && !T.pat.some((p) => p.sjuk === sl.sjuk);
    if((sl.datum !== dagStr(nu) || igen) && T.tid > 60 && rec){
      const kand = Object.keys(SJUK).filter((k) => SJUK[k].sallsynt && SJUK[k].niva <= S.niva && SJUK[k].vag.every((t) => harRum(S, t)));
      // De sju sista som saknas i journalen sparas till dagar då inget annat är nytt: då väntar vi högst åtta minuters spel på något nytt, sedan kommer en av dem. Kom ingen i går väntar vi inte.
      const osedda = Object.keys(SJUK).filter((k) => SJUK[k].sallsynt && !S.bok[k]).length, nya = kand.filter((q) => !S.bok[q]), sedda = kand.filter((q) => S.bok[q]), spara = nya.length && sedda.length && osedda <= 7, d = S.dag || {};
      const vanta = spara && !d.nytt && sl.datum >= dagStr(nu - 864e5) && (d.sallVantan = (d.sallVantan || 0) + dt) < 480;
      if(igen){ sl.igen = (sl.igen || 0) + 1; if(kand.includes(sl.sjuk)){ nyPatient(S, T, sl.sjuk); h.fx?.('sallsynt'); } }
      else if(kand.length && !vanta){ const l = spara && d.nytt ? sedda : nya.length ? nya : kand, k = l[Math.floor(nu / 864e5) % l.length];
        S.sallsynt = { datum: dagStr(nu), sjuk: k, kommit: false };
        nyPatient(S, T, k); h.fx?.('sallsynt'); }
    }
    // ambulansen (från nivå 6, med ambulanshall och akutrum)
    const hall = S.rum.find((r) => r.typ === 'ambulans' && rumKlart(r, nu));
    if(hall && behovsRum(S, 'akut', nu).length && !T.amb){ T.ambTid -= sdt; if(T.ambTid <= 0){ T.ambTid = rnd(80, 140); T.amb = { rum: hall.id, t: 0, lage: 'kor', y: V.FH + 2.5 }; h.ljud?.('ambulans'); } }
  }
  // a4: bilen backar in i hallen (kor), väntar på spelaren (vantar), dörrarna öppnas och båren rullas ut (lossar), bilen kör ut (aker)
  if(T.amb){ const a = T.amb; a.t += dt; const hall = V.rumById.get(a.rum);
    if(!hall) T.amb = null;
    else if(a.lage === 'kor'){ if(a.t > 3.2){ a.lage = 'vantar'; a.t = 0; } }
    else if(a.lage === 'vantar'){ if(a.t > 40) a.lossa = true;
      if(a.lossa){ const R = rekt(hall), k = valj(Object.keys(SJUK).filter((k) => SJUK[k].akut && SJUK[k].niva <= S.niva)); a.lage = 'lossar'; a.t = 0;
        const p = nyPatient(S, T, k, { akut: true, start: [R.x, R.y + 1] }); p.bubbla = 'utrop'; p.bubblaT = 3; p.bar = true; h.ljud?.('dorr'); } }
    else if(a.lage === 'lossar'){ if(a.t > 2.6){ a.lage = 'aker'; a.t = 0; } }
    else if(a.t > 2.6) T.amb = null; }

  // fläckar som vaktmästaren torkar
  T.flackTid -= sdt;
  if(T.flackTid <= 0 && T.pat.length >= 3 && T.flackar.length < 4){ T.flackTid = rnd(35, 60);
    const kand = []; for(let y = 0; y < V.FH; y++) for(let x = 0; x < V.FB; x++) if(V.O[idx(x, y)] === -1 && !(x === EX && y >= V.FH - 1)) kand.push([x, y]);
    if(kand.length){ const [x, y] = valj(kand); T.flackar.push({ id: T.pid++, x, y, v: Math.floor(Math.random() * 3) }); } }

  // patienterna
  const forut = T.pat.slice().sort((a, b) => (b.akut - a.akut) || (a.id - b.id));
  for(const p of forut) patient(S, T, p, dt, sdt, nu, h);
  T.pat = T.pat.filter((p) => !p.ute);
  for(const f of T.fx) f.t += dt; T.fx = T.fx.filter((f) => f.t < (f.liv || 1.4));
  if(T.hintTid > 0) T.hintTid -= dt;
  T.koTid = (T.koTid || 0) - dt; if(T.koTid <= 0){ T.koTid = 0.5; T.ko = {}; for(const p of T.pat) if(p.lage === 'star' || p.lage === 'sitter'){ const t = p.plan[p.i]; T.ko[t] = (T.ko[t] || 0) + 1; } }
}
function stega(e, dt, fart){
  let kvar = fart * dt;
  while(kvar > 0 && e.vag.length){ const [nx, ny] = e.vag[0], m = cellPx(nx, ny), dx = m.x - e.x, dy = m.y - e.y, d = Math.hypot(dx, dy);
    if(Math.abs(dx) > Math.abs(dy)) e.dir = dx < 0 ? 2 : 3; else if(Math.abs(dy) > 0.1) e.dir = dy < 0 ? 1 : 0;
    if(d <= kvar){ e.x = m.x; e.y = m.y; e.cx = nx; e.cy = ny; e.vag.shift(); kvar -= d; } else { e.x += dx / d * kvar; e.y += dy / d * kvar; kvar = 0; } }
}
function vaktmastare(S, T, p, e, dt){
  if(e.flack && !T.flackar.includes(e.flack)) e.flack = null;
  if(!e.flack && T.flackar.length && !e.vag.length){ const f = T.flackar.filter((f) => !f.tas).sort((a, b) => Math.abs(a.x - e.cx) + Math.abs(a.y - e.cy) - Math.abs(b.x - e.cx) - Math.abs(b.y - e.cy))[0];
    if(f){ const v = vag(e.cx, e.cy, f.x, f.y); if(v){ e.vag = v; e.flack = f; f.tas = true; } } }
  if(e.vag.length){ stega(e, dt, 66 * skillFart(p.skill)); e.anim = 'walk'; e.borta = false; return; }
  e.borta = false;
  if(e.flack && e.cx === e.flack.x && e.cy === e.flack.y){ e.anim = 'work'; e.torka = (e.torka || 0) + dt * skillFart(p.skill); e.flack.steg = Math.floor(e.torka / 2.4 * 4); if(e.torka > 2.4){ T.flackar = T.flackar.filter((f) => f !== e.flack); e.flack = null; e.torka = 0; } return; }
  e.anim = 'idle';
  if(!e.flack && Math.random() < dt * 0.15){ // promenerar lite i korridoren
    const kand = []; for(let y = 0; y < V.FH; y++) for(let x = 0; x < V.FB; x++) if(V.O[idx(x, y)] === -1) kand.push([x, y]);
    if(kand.length){ const [x, y] = valj(kand); const v = vag(e.cx, e.cy, x, y); if(v) e.vag = v.slice(0, 6); } }
}
export function hjartan(S){ const l = S.hjartan; return l.length ? Math.round(l.reduce((a, b) => a + b, 0) / l.length) : 80; }

const GANG = 62;   // m1: patienternas gångfart (44 i 1.0; platsen i undersökningen stod tom medan de gick)
function patient(S, T, p, dt, sdt, nu, h){
  p.ald = (p.ald || 0) + dt; p.fi += p.vag.length ? sdt * 11 : dt * 8; if(p.bubblaT > 0) p.bubblaT -= dt;   // a2: stegen följer farten, även i turbo
  if(p.akut) p.akutTid -= dt;
  const r0 = p.vag.length;
  if(p.vag.length){ stega(p, sdt, p.guide ? 150 : p.bar ? 92 : GANG); if(p.vag.length) return; }   // K13: guidens patient går fort, ingen väntan över 2–3 s
  void r0;
  const nara = (typ) => T.flackar.some((f) => Math.abs(f.x - p.cx) + Math.abs(f.y - p.cy) <= 1) ? 1.5 : 1;
  switch(p.lage){
    case 'gar_ut': if(p.cy >= V.FH + 2){ p.tona = (p.tona ?? 0.3) - dt; if(p.tona <= 0) p.ute = true; } return;   // a3: tonas ut på 0,3 s
    case 'till': { // framme vid stationen
      const s = V.slots.find((s) => s.key === p.slot);
      if(!s){ p.lage = 'behov'; return; }
      p.lage = s.typ === 'vantrum' ? 'sitter' : 'beh'; p.t = 0; if(p.lage === 'beh') p.bar = false; p.dir = s.dir;
      return; }
    case 'beh': { // behandlas
      const s = V.slots.find((s) => s.key === p.slot); const r = s && V.rumById.get(s.rum);
      if(!s || !r){ T.upp.delete(p.slot); p.slot = null; p.lage = 'behov'; return; }
      const pers = personalI(S, r), def = RUM[r.typ];
      const f = (pers ? skillFart(pers.skill) : 1) * tierFart(s.tier) * fart(S, r);
      const tid = (p.guide ? (r.typ === 'unders' ? 2 : 1) : def.tid) / f;
      if(pers){ const e = T.pers.get(pers.id); if(e){ if(e.sover){ return; } e.arbetar = 0.3; } }
      if(r.typ === 'unders' && p.guide && T.guideVantaLakare) return;   // guiden: läkaren ropar in när spelaren trycker
      if(p.opereras) return;   // s6: spelaren opererar själv
      p.t += sdt;
      if(p.t >= tid){ T.upp.delete(p.slot); p.slot = null; p.i++;
        if(r.typ === 'unders'){ p.kandSjuk = true; p.nojd = Math.min(100, p.nojd + spec(S, 'glad')); const nasta = p.plan[p.i]; p.bubbla = nasta ? 'rum_' + nasta : 'hjarta'; p.bubblaT = 2.2; h.ljud?.('pling'); }
        if(r.typ === 'wc' || r.typ === 'cafe') p.nojd = Math.min(100, p.nojd + 12);
        if(p.i >= p.plan.length) return frisk(S, T, p, h, nu);
        p.lage = 'behov'; }
      return; }
    case 'sitter': case 'star': case 'behov': {
      if(p.lage !== 'behov'){ p.vantat += dt;
        const vr = p.slot && V.slots.find((s) => s.key === p.slot), rum = vr && V.rumById.get(vr.rum);
        const k = rum ? komfort(S, rum) : 0;
        p.nojd -= dt * (p.lage === 'star' ? 2.2 : 0.9) * (1 - k / 100) * nara() * (p.akut ? 0.5 : 1) * 0.5 * (1 - Math.min(0.5, spec(S, 'lugn')));
        // vill gå på toaletten eller ta en kaffe
        if(p.lage === 'sitter' && !p.behov && p.vantat > 9 && Math.random() < dt * 0.04){ p.behov = Math.random() < 0.6 ? 'wc' : 'cafe';
          if(harRum(S, p.behov)){ p.plan.splice(p.i, 0, p.behov); } else { p.bubbla = p.behov === 'wc' ? 'wc' : 'kaffe'; p.bubblaT = 2.5; p.nojd -= 8; } }
        if(p.nojd <= 0) return lamna(S, T, p, h, 'arg');
        p.tick = (p.tick || 0) - dt; if(p.tick > 0) return; p.tick = 0.4;
      }
      const typ = p.plan[p.i];
      if(!harRum(S, typ)){ // rummet finns inte: patienten går hem och spelet tipsar om rummet
        p.bubbla = 'rum_' + typ; p.bubblaT = 2.6; h.hint?.('saknar', typ); return lamna(S, T, p, h, 'saknar'); }
      const s = ledigSlot(S, T, typ, nu, p);
      if(s && ga(p, s.gaX, s.gaY)){ if(p.slot) T.upp.delete(p.slot); T.upp.set(s.key, p.id); p.slot = s.key; p.lage = 'till'; return; }
      if(s === null){ const finns = behovsRum(S, typ, nu); if(finns.length && RUM[typ].roll && !finns.some((r) => personalI(S, r))) h.hint?.('personal', typ); }
      if(p.lage === 'behov' || p.lage === 'star'){ // vänta: sätt dig i väntrummet, annars stå i korridoren
        const v = typ === 'reception' ? null : vantplats(S, T, p, nu);
        if(v && ga(p, v.gaX, v.gaY)){ T.upp.set(v.key, p.id); p.slot = v.key; p.lage = 'till'; return; }
        if(p.lage === 'behov'){ const [x, y] = staPlats(S, T, p); if(ga(p, x, y)){ p.lage = 'star'; p.slot = null; return; } p.lage = 'star'; p.mx = p.cx; p.my = p.cy; }
        else { const [x, y] = staPlats(S, T, p); if(x !== p.cx || y !== p.cy){ const l = koRutor(S, typ), plats = (a, b) => { const i = l.findIndex((q) => q[0] === a && q[1] === b); return i < 0 ? 1e9 : i; }; if(plats(x, y) < plats(p.cx, p.cy)) ga(p, x, y); } } }   // kön flyttar fram
      return; }
  }
}
// Det mesta ett sjukhus på nivån kan tjäna per minut: patienterna som hinner komma × det dyraste besöket, dubbelt för turbo och smittdag.
export function rimligTakt(takt, park, ort, kop){ const niv = ORTER[ort].nivaer, oppna = new Set(niv.slice(0, park.niva + 1).flatMap((n) => n.nya));
  const dyrast = Math.max(...Object.values(SJUK).filter((d) => !d.sallsynt && (!d.ort || d.ort === ort) && d.vag.every((t) => oppna.has(t))).map((d) => d.betalt));
  const tak = Math.round(60 / Math.max(2.4, 8.5 - park.niva * 0.55) * dyrast * ORTER[ort].betalt * (kop.guldstetoskop || kop.helasjukhuset ? 4 : 2)); return Number.isFinite(takt) ? Math.max(0, Math.min(takt, tak)) : tak; }
function frisk(S, T, p, h, nu){
  const d = SJUK[p.sjuk];
  let mynt = d.betalt * (0.6 + Math.max(0, p.nojd) / 100 * 0.7);
  const sas = sasong(nu); if(p.plan.includes(sas.rum)) mynt *= 1.25;
  if(S.kop.guldstetoskop || S.kop.helasjukhuset) mynt *= 2;
  mynt *= ORTER[S.ort | 0].betalt * (1 + spec(S, 'mynt')) * (p.bonus || 1);
  mynt = Math.max(1, Math.round(mynt));
  const nojd = Math.round(Math.max(0, Math.min(100, p.nojd)));
  p.frisk = true; p.bebis = p.sjuk === 'vantar';
  h.botad?.(p, mynt, nojd);
  ut(p);
}
function lamna(S, T, p, h, varfor){ if(p.slot) T.upp.delete(p.slot); p.slot = null; h.lamnar?.(p, varfor); ut(p); }
function ut(p){ p.lage = 'gar_ut'; p.slot = null; const v = vag(p.cx, p.cy, Math.random() < 0.5 ? 0 : V.FB - 1, V.FH + 2); p.vag = v || []; if(!v){ p.ute = true; } }
// Spelaren trycker på en patient: lägger patienten först i kön (används inte i 1.0, men guiden kallar den)
export function spawnNu(T){ T.spawn = 0; }
export { ROLLER };
