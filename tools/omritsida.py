# Tornsidan med före och efter: python tools/omritsida.py
from PIL import Image
import glob,os,html
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));O=R+'/tools/out/omritning/';UT='D:/GamesProjects/kontrolltorn/app/rapporter/hospital-tycoon-pixel-clinic-omritning/';os.makedirs(UT+'b',exist_ok=True)
g=lambda m:sorted(glob.glob(O+m))[0]
S=lambda n:(g(f'scen-{n}-fore.png'),g(f'scen-{n}-efter.png'))
V=lambda n:(g(f'sv-*-{n}-fore.png'),g(f'sv-*-{n}-efter.png'))
A=lambda n:(O+f'ark-fore/ark-{n}.png',R+f'/spel/bilder/ark-{n}.png')
def K(n,b):
    ut=[]
    for f,v in zip(A(n),('fore','efter')):
        p=O+f'snitt-{n}-{v}.png';Image.open(f).convert('RGB').crop(b).save(p);ut.append(p)
    return ut
D=[('sjukhuset','Sjukhuset','Ljusa väggkrön så att planlösningen syns direkt, skuggor på golven, högre fasad, häckar, rabatter och övergångsställe. Överraden går att läsa.',[('Första mottagningen',V('spel-efter-guiden')),('Fullbyggt sjukhus',S('sjukhuset')),('Övervåningen',S('uppe')),('Östra delen',S('hoger')),('Entrén',S('entre')),('Nivå 10',V('niva-10'))]),
('guide','Guiden','Samma guide som förut, med den nya doktorn.',[('Välkommen',V('guide-0-valkommen')),('Ställ ut en stol',V('guide-3-placOk'))]),
('menyer','Menyerna','Ny kakelrubrik med ljus text, nya knappar och alla ikoner omritade. Menybilderna är samma saker som står i rummen.',[(t,S('meny-'+n)) for n,t in [('bygg','Bygg'),('personal','Personal'),('butik','Butik'),('mer','Mer'),('bok','Journalboken'),('mal','Målen'),('uppdrag','Uppdrag'),('gava','Dagens gåva'),('sasong','Veckan'),('rum','Ett rum')]]),
('delar','Saker och figurer','48 saker i tre nivåer, all personal, alla patienter och alla symptom.',[('Möblerna',K(7,(0,0,480,560))),('Saker som rör sig',K(8,(0,28,700,247))),('Personal och patienter',K(9,(0,28,620,271))),('Sjukdomstecknen',K(11,(0,28,620,420)))]),
('ikon','Appikonen och startbilden','Ikonen byts på hemskärmen med nästa version i App Store.',[('Appikonen',(O+'ikon-fore.png',O+'ikon-efter.png')),('Startbilden',(O+'splash-fore.png',O+'splash-efter.png'))])]
n=0;H=''
for id,t,om,L in D:
    H+=f'<section id="{id}"><h2>{t}</h2><p class="om">{om}</p><div class="gal">'
    for namn,par in L:
        n+=1;H+=f'<div class="ruta"><h3>{html.escape(namn)}</h3><div class="par'+(' bred' if id=='delar' else '')+'">'
        for v,f in zip(('fore','efter'),par):
            i=Image.open(f).convert('RGB')
            if i.width==390:i=i.resize((780,1688),Image.NEAREST)
            if i.width==2732:i=i.crop((0,0,2732,2732)).resize((768,768),Image.BOX)
            fil=f'b/{id}-{n}-{v}.jpg';i.save(UT+fil,quality=88,subsampling=0);l='Före' if v=='fore' else 'Efter'
            H+=f'<figure><img loading="lazy" width="{i.width}" height="{i.height}" src="{fil}" alt="{html.escape(namn)}, {l.lower()}"><figcaption class="{v}">{l}</figcaption></figure>'
        H+='</div></div>'
    H+='</div></section>'
css=open('D:/GamesProjects/kontrolltorn/app/rapporter/museum-tycoon-dino-bones-omritning/index.html',encoding='utf8').read().split('<style>')[1].split('</style>')[0]
for a,b in [('#1c2240','#1f3a36'),('#2a3568','#2c5c55'),('#e8a83a','#f2b040'),('#263060','#29504a'),('#3a4680','#41806f'),('#d3d8ee','#dcf6e8'),('#bcc4e4','#b9dccd'),('#ffc860','#ffdc6c')]:css=css.replace(a,b)
nav=' '.join(f'<a href="#{d[0]}">{d[1]}</a>' for d in D)
open(UT+'index.html','w',encoding='utf8').write(f'<!doctype html><html lang="sv"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Hospital Tycoon: Pixel Clinic – omritningen, före och efter</title><style>{css}.par.bred{{grid-template-columns:1fr}}.bred img{{image-rendering:pixelated}}</style></head><body><header><h1>Hospital Tycoon: Pixel Clinic – all grafik är omritad</h1><p>{n} vyer, före till vänster och efter till höger. Allt är ritat i kod i spelets egen stil.</p><p>Ligger i TestFlight som 1.0 (3). Spelarna får den när Apple har godkänt 1.0.</p></header><nav>{nav}</nav><main>{H}</main></body></html>')
print(n,'vyer')
