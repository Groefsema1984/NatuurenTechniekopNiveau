# Natuur & Techniek op Niveau © 2026 Op Niveau · bouwt index.html uit src/ (zelfde opzet als src/build.py van Rekenen op Niveau)
import os,sys,glob,hashlib,re
d=os.path.dirname(os.path.abspath(__file__))
r=lambda f:open(os.path.join(d,f),encoding='utf-8').read()
# volgorde: kern, vraagmodel, engine, dan de vragenbanken (b*) en leerdoelen (l*), dan de schermen
basis=['opnapp.js','opnkop.js','master.js','core.js','sociaal.js','vraag.js','adaptief.js','grafiek.js']
inhoud=sorted(glob.glob(os.path.join(d,'inhoud','*.js')))
app=['kerndoelen-nt.js','didactiek.js','opdracht.js','ui.js','overtik.js','intro.js','gezin.js','school.js','installeren.js','jong.js','kwaliteit.js','herhalen.js','motivatie.js','toets.js','flits.js','misconcepties.js','uitspraak.js','aoede.js','steun.js','docent.js','ouders.js','oefentoets.js','meting.js','dev.js','contact.js','natuurkaart.js','natuurbuiten.js','begrippen.js','denkfoutenik.js','zelfcheck.js','leguit.js','ontwerp.js','beroepen.js','teken.js','films.js','kijkvraag.js','leesontdek-teksten.js','leesontdek.js','dossier.js','voorpagina.js','opnvak.js','opnkoppel.js']
js='\n'.join([r(f) for f in basis]+[open(f,encoding='utf-8').read() for f in inhoud]+[r(f) for f in app])
# begrippenlijst (begrippen/begrippen.json, vakoverstijgende vorm) als BEGRIPPEN in de app
import json
beg=json.load(open(os.path.join(d,'..','begrippen','begrippen.json'),encoding='utf-8'))['begrippen']
assert '/*BEGRIPPEN*/{}' in js, 'begrippen.js: /*BEGRIPPEN*/{} niet gevonden'
js=js.replace('/*BEGRIPPEN*/{}',json.dumps(beg,ensure_ascii=False,separators=(',',':')),1)
css=r('app-basis.css')+'\n'+r('app.css')+'\n'+r('huisstijl-app.css')
shell=r('shell.html').replace('/*CSS*/',css)
url=os.environ.get('ENDPOINT','')
if url: js=re.sub(r'const TON_SERVER = "[^"]*";','const TON_SERVER = "%s";'%url,js,count=1)   # andere server: ENDPOINT=https://script.google.com/... python3 src/build.py
# vakwoordenlijst (keuring 16, 17-12): alle woorden van 4+ letters uit de app; de nakijkmotor gebruikt hem om te zien of een tikfout
# een ander bestaand vakwoord maakt (orkaan/orgaan) en of extra woorden bij een vrije verbetering echte woorden zijn
assert "'/*VAKWOORDEN*/'" in js, 'vraag.js: /*VAKWOORDEN*/ niet gevonden'
import unicodedata
# zonder commentaar: voorbeelden in commentaar (ook tikfouten) zijn geen vakwoorden
_zc=re.sub(r'/\*[\s\S]*?\*/','',js); _zc=re.sub(r'(?<![:\'"\\\w/])//[^\n]*','',_zc)
_vw=sorted({''.join(c for c in unicodedata.normalize('NFD',t.lower()) if not unicodedata.combining(c)) for t in re.findall(r'[A-Za-zÀ-ÖØ-öø-ÿ]{4,}',_zc)})
js=js.replace("'/*VAKWOORDEN*/'",json.dumps(' '.join(_vw),ensure_ascii=False),1)
# echte Nederlandse woorden (OpenTaal, tools/bron/opentaal-woorden.txt.gz) op één letter afstand van een woord uit de app
# (erbij, eraf, anders of twee omgedraaid; zelfde eerste letter). Een tikfout die zo'n woord oplevert telt niet goed (kurk/kruk).
assert "'/*ECHTWOORDEN*/'" in js, 'vraag.js: /*ECHTWOORDEN*/ niet gevonden'
import gzip
_nl=set(gzip.open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','tools','bron','opentaal-woorden.txt.gz'),'rt',encoding='utf-8').read().split('\n'))
_nl={w for w in _nl if re.fullmatch(r'[a-z]+',w)}   # alleen woorden zonder accent of trema (taël en señor niet als tael/senor)
_vws=set(_vw); _ab='abcdefghijklmnopqrstuvwxyz'
def _buren(w):
  for i in range(len(w)+1):
    for c in _ab: yield w[:i]+c+w[i:]
    if i<len(w):
      yield w[:i]+w[i+1:]
      for c in _ab: yield w[:i]+c+w[i+1:]
    if i<len(w)-1: yield w[:i]+w[i+1]+w[i]+w[i+2:]
_echt={x for v in _vws for x in _buren(v) if len(x)==len(v) and x in _nl and x not in _vws and x[:1]==v[:1]}   # alleen letter anders of omgedraaid
# ook een echt woord dat met een d/t-wissel aan het eind uit een woord van de app komt, als het zelf in de app staat (hard/hart, keuring 21-12)
_echt=sorted(_echt|{v[:-1]+('t' if v[-1]=='d' else 'd') for v in _vws if len(v)>=4 and v[-1] in 'dt' and v[:-1]+('t' if v[-1]=='d' else 'd') in _nl})
js=js.replace("'/*ECHTWOORDEN*/'",json.dumps(' '.join(_echt),ensure_ascii=False),1)
# keuring 16 T2 (27-12): een letter erbij of eraf die een ander bestaand woord maakt (helpen/helen, kopen/knopen, kerk/klerk) telt niet als
# tikfout, behalve een buiging: -s, -e of -n erbij of eraf aan het eind (feit/feite niet, maar wel staat/staats, rode/roden)
def _buiging(x,v): k,l=(x,v) if len(x)>len(v) else (v,x); return k[:-1]==l and k[-1] in 'sen'
_plus=sorted({x for v in _vws for x in _buren(v) if abs(len(x)-len(v))==1 and len(v)>=4 and x in _nl and x not in _vws and x[:1]==v[:1] and not _buiging(x,v)})
assert "'/*ECHTPLUS*/'" in js, 'vraag.js: /*ECHTPLUS*/ niet gevonden'
js=js.replace("'/*ECHTPLUS*/'",json.dumps(' '.join(_plus),ensure_ascii=False),1)
bouw=hashlib.sha1((shell+js).encode('utf-8')).hexdigest()[:10]
js=js.replace("const BOUW = '/*BOUW*/';","const BOUW = '%s';"%bouw)
# De app-code staat in een los bestand met de bouwcode in de naam (app.<bouw>.js). Voordeel op trage Chromebooks:
# de browser bewaart de gecompileerde code van een los script (niet van een script in de pagina), de service worker
# kan het bestand altijd direct uit de cache geven (de naam verandert bij elke nieuwe versie) en bij een nieuwe
# versie hoeft alleen de kleine index.html opnieuw gecontroleerd te worden.
naam='app.%s.js'%bouw
out=shell.replace('<script>\n/*JS*/\n','<script src="%s"></script>\n<script>\n'%naam,1)
assert naam in out, 'shell.html: <script> met /*JS*/ niet gevonden'
dest=sys.argv[1] if len(sys.argv)>1 else os.path.join(d,'..','index.html')
map_=os.path.dirname(os.path.abspath(dest))
for oud in glob.glob(os.path.join(map_,'app.*.js')):
    if re.fullmatch(r'app\.[0-9a-f]{10}\.js',os.path.basename(oud)) and os.path.basename(oud)!=naam: os.remove(oud)
open(os.path.join(map_,naam),'w',encoding='utf-8').write(js)
open(dest,'w',encoding='utf-8').write(out); print(dest,len(out),naam,len(js))
