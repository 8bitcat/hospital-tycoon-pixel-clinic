// node tools/plats-test.cjs – personalen ska alltid ha en ruta i sitt rum: nytt spel, sparfil från 1.0, fullmöblerat nivå 5, omanställd läkare
const fs=require('fs'),path=require('path'),http=require('http');const {chromium}=require('D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');
const ROT=path.join(__dirname,'../spel'),TY={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.png':'image/png','.json':'application/json','.ttf':'font/ttf'};
const kod=fs.readFileSync(__dirname+'/storebilder.cjs','utf8'),i0=kod.indexOf('async function byggSjukhus'),bygg=eval('('+kod.slice(i0,kod.indexOf('\n}',i0)+2)+')');
const srv=http.createServer((q,s)=>{const f=path.join(ROT,decodeURIComponent(q.url.split('?')[0]));if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}s.writeHead(200,{'Content-Type':TY[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(s)}).listen(0,'127.0.0.1',async()=>{
 const b=await chromium.launch({channel:'msedge'}),p=await b.newPage({viewport:{width:390,height:844}});const fel=[];p.on('pageerror',e=>fel.push(e.message));await p.route(/8bitcat\.io|github\.io/,r=>r.abort());
 await p.goto(`http://127.0.0.1:${srv.address().port}/index.html?lang=sv&testkop=1&testnotis=1&notch=1`);await p.waitForFunction(()=>window.SPEL);
 const koll=async n=>{const u=await p.evaluate(()=>{const S=SPEL.S(),V=SPEL.V;return S.personal.filter(q=>q.rum).map(q=>{const r=S.rum.find(r=>r.id===q.rum),e=SPEL.T.pers.get(q.id);return[r.typ,V.personalRuta.has(r.id),!e||e.borta]})});const d=u.filter(x=>!x[1]||x[2]);console.log(n,u.length,'anställda,',d.length,'utan plats',JSON.stringify(d));if(d.length)fel.push(n)};
 await p.waitForTimeout(500);await koll('nytt spel');
 console.log(await p.evaluate(async()=>{const v=await import('./js/varld.js'),S=v.nyttSpel();S.saker.find(s=>s.sak==='skrivbord').y+=1;v.bygg(S);const f=v.V.personalRuta.has(S.rum[2].id);v.friaPersonalen(S);const e=v.V.personalRuta.has(S.rum[2].id);v.bygg(SPEL.S());return 'sparfil 1.0: före '+f+' efter '+e}));
 await bygg(p);await p.evaluate(()=>{SPEL.C.modal=null});await p.waitForTimeout(14000);await koll('nivå 5');
 await p.evaluate(()=>{const S=SPEL.S(),r=S.rum.find(r=>r.typ==='unders');S.personal=S.personal.filter(q=>q.rum!==r.id);SPEL.anstall('lakare');SPEL.bygg()});await p.waitForTimeout(12000);await koll('ny läkare');
 await p.screenshot({path:__dirname+'/out/plats.png'});console.log(fel.length?'FEL '+fel.join('|'):'inga fel');process.exit(fel.length?1:0)});
