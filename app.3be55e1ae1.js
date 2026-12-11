// ===== Master-ontwikkelaarsinlog van Op Niveau (in alle apps precies hetzelfde bestand) =====
// Eén persoonlijke code die in elke app alles opent: alle niveaus en levels, alles bekijken, het docentscherm.
// - In de app staat alleen een PBKDF2-hash van de code (SHA-256, 310.000 rondes, eigen zout). De code zelf staat nergens.
// - Intypen kan in elk docent-inlogveld. Daarna blijft dit apparaat ontgrendeld (localStorage 'gs-master').
//   Alle apps op groefsema1984.github.io delen die opslag: één keer inloggen opent ze allemaal.
// - Leerlinggegevens blijven op de server beveiligd: daar staat dezelfde code als scripteigenschap MASTER_CODE.
// - Nieuwe code? node tools/masterhash.js "nieuwe code" en vervang GS_MASTER hieronder in elke app.
const GS_MASTER = { zout:'cd0ea45b5a7fc373660cf7e7f7a0a674', rondes:310000, hash:'7edf4482ebf8427da9021ae98b87919051721583c9256b03bd2612738a856c68' };
const GS_MASTER_KEY = 'gs-master';
const gsMasterNorm = c => String(c||'').trim().toLowerCase();
async function gsMasterCheck(code){
  try{
    const c=gsMasterNorm(code); if(!c||!(window.crypto&&crypto.subtle)) return false;
    const zout=new Uint8Array(GS_MASTER.zout.match(/../g).map(h=>parseInt(h,16)));
    const sleutel=await crypto.subtle.importKey('raw',new TextEncoder().encode(c),'PBKDF2',false,['deriveBits']);
    const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:zout,iterations:GS_MASTER.rondes},sleutel,256);
    return [...new Uint8Array(bits)].map(b=>b.toString(16).padStart(2,'0')).join('')===GS_MASTER.hash;
  }catch(e){ return false }
}
// code op dit apparaat (alleen gezet na een geslaagde controle)
const gsMasterCode = () => { try{ return localStorage.getItem(GS_MASTER_KEY)||'' }catch(e){ return '' } };
const gsMaster = () => !!gsMasterCode();
// controleert de code; klopt hij, dan wordt dit apparaat ontgrendeld en geeft hij true
async function gsMasterIn(code){
  if(!await gsMasterCheck(code)) return false;
  try{ localStorage.setItem(GS_MASTER_KEY,gsMasterNorm(code)) }catch(e){}
  return true;
}
// vergrendelt dit apparaat weer (in alle apps tegelijk)
function gsMasterUit(){ try{ localStorage.removeItem(GS_MASTER_KEY) }catch(e){} }

// Natuur & Techniek op Niveau © 2026 Op Niveau. Alle rechten voorbehouden. Zie LICENSE.
// ===== Natuur & Techniek op Niveau · kern: instellingen, hulpfuncties, staat, opslag en synchronisatie =====
// Zusje van Rekenen en Taal op Niveau: dezelfde opbouw (12 niveaus, domeinen, instaptoets, adaptief oefenen, niveautoets),
// maar met eigen opslag-sleutels, zodat de apps naast elkaar op hetzelfde apparaat (en dezelfde website) werken.
const TON_SERVER = "";   // de Google Apps Script web-app van Natuur & Techniek op Niveau (leeg = testmodus: alles blijft op het apparaat)
const DATA_ENDPOINT_URL = (typeof window!=="undefined"&&"TON_ENDPOINT" in window)?String(window.TON_ENDPOINT||""):TON_SERVER;   // window.TON_ENDPOINT='' geeft testmodus (alleen op dit apparaat)
const BOUW = '3be55e1ae1';
const APP_NAAM = 'Natuur & Techniek op Niveau';
// Groepen en klassen. Natuur & Techniek begint in groep 3 (op niveau 1 en 2 wordt alles voorgelezen) en loopt door tot
// klas 3 van het voortgezet onderwijs (de onderbouw, waar de kerndoelen mens en natuur gelden).
const GROEPEN = ['groep 3','groep 4','groep 5','groep 6','groep 7','groep 8'];
const SCHOOLTYPEN = [{id:'vmbo',jaren:3,start:8,doel:11},{id:'havo',jaren:3,start:8,doel:12},{id:'vwo',jaren:3,start:8,doel:12}];
const KLASSEN = GROEPEN.concat(...SCHOOLTYPEN.map(t=>Array.from({length:t.jaren},(_,i)=>`klas ${i+1} ${t.id}`)));
const VER = 2;                            // versie van de opgeslagen staat (zelfde nummering als de andere apps)
// Ontwikkelaarsmodus (ontgrendeld met de docentcode): eigen opslag, niets naar de server, telt niet mee in statistieken.
const DEV_VLAG='ntniveau-dev', DEV = (()=>{ try{ const v=localStorage.getItem(DEV_VLAG); return v==='1'||(v===null&&gsMaster()) }catch(e){ return false } })();   // master-inlog (master.js): standaard aan
const KEY = DEV ? 'ntniveau-dev-staat' : 'ntniveau-v1';
const OUTBOX = 'ntniveau-outbox';
const IDLE_MS = 90*1000;

// Twaalf niveaus, doorlopend van groep 3 tot en met klas 3. Elk niveau heeft dezelfde zes domeinen (de inhouden van
// het leergebied mens en natuur en techniek); elk domein komt op elk niveau terug, een stap dieper (spiraal).
// ref = groep of klas waar het niveau bij hoort.
const NIVEAUS = [
  {n:1,ref:'Groep 3',titel:'Kijken, voelen en ontdekken', sub:'Je lichaam en zintuigen, dieren en planten om je heen, het weer'},
  {n:2,ref:'Groep 4',titel:'Wat leeft er en wat niet?',   sub:'Groeien, eten en drinken, drijven en zinken, dag en nacht'},
  {n:3,ref:'Groep 5',titel:'Vergelijken en ordenen',      sub:'Skelet en spieren, levenscycli, vast en vloeibaar, magneten'},
  {n:4,ref:'Groep 6',titel:'Hoe werkt het?',              sub:'Organen, voedselketens, licht en schaduw, de stroomkring'},
  {n:5,ref:'Groep 6',titel:'Eerlijke proefjes',           sub:'Gezond leven, bloemen en zaden, krachten, een eerlijke proef'},
  {n:6,ref:'Groep 7',titel:'Systemen in de natuur',       sub:'Bloedsomloop en ademhaling, ecosystemen, oplossen, energie'},
  {n:7,ref:'Groep 7',titel:'Kringlopen',                  sub:'Zenuwen en zintuigen, de waterkringloop, het zonnestelsel'},
  {n:8,ref:'Groep 8',titel:'Klaar voor de brugklas',      sub:'Puberteit, evolutie, verbranden, elektriciteit en duurzaamheid'},
  {n:9,ref:'Klas 1',titel:'Cellen en stoffen',            sub:'Cellen en organen, fotosynthese, deeltjesmodel, krachten meten'},
  {n:10,ref:'Klas 2',titel:'Energie en evenwicht',        sub:'Voeding en vertering, ecosystemen, reacties, licht en geluid'},
  {n:11,ref:'Klas 3',titel:'Modellen en verbanden',       sub:'Hormonen en afweer, erfelijkheid, schakelingen, klimaat'},
  {n:12,ref:'Klas 3 havo/vwo',titel:'Alles samen',        sub:'Alle domeinen door elkaar: redeneren met modellen en gegevens'}
];
// Subdomeinen (onderdelen): het wiel op de domeinpagina heeft per onderdeel een ring per niveau.
const SUBDOMEINEN = {
  M:[{id:'lichaam',naam:'Bouw van je lichaam'},{id:'zintuig',naam:'Zintuigen, zenuwen en bewegen'},{id:'gezond',naam:'Gezond leven en groeien'}],
  D:[{id:'dier',naam:'Dieren'},{id:'plant',naam:'Planten'},{id:'samen',naam:'Samenleven in de natuur'}],
  S:[{id:'eigen',naam:'Eigenschappen van stoffen'},{id:'fase',naam:'Vast, vloeibaar en gas'},{id:'reactie',naam:'Mengen, scheiden en reacties'}],
  K:[{id:'kracht',naam:'Krachten en bewegen'},{id:'licht',naam:'Licht en geluid'},{id:'energie',naam:'Energie en elektriciteit'}],
  A:[{id:'weer',naam:'Weer en klimaat'},{id:'aarde',naam:'Aarde, water en duurzaamheid'},{id:'heelal',naam:'Zon, maan en heelal'}],
  T:[{id:'onderzoek',naam:'Onderzoeken en proefjes'},{id:'ontwerp',naam:'Ontwerpen en maken'},{id:'techniek',naam:'Techniek om je heen'}]
};
// Startniveau van de instaptoets: groep 3 = Niveau 1, groep 4 = 2, groep 5 = 3, groep 6 = 4, groep 7 = 6, groep 8 = 7;
// klas 1 = 9, klas 2 = 10, klas 3 = 11. Het doelniveau: vmbo Niveau 11, havo en vwo Niveau 12.
const START_GROEP = {3:1,4:2,5:3,6:4,7:6,8:7};
function startNiveau(klas){ const k=String(klas||''); const g=k.match(/^groep (\d)/); if(g) return START_GROEP[+g[1]]||1;
  const m=k.match(/^klas (\d) (\w+)/); if(m){ const t=SCHOOLTYPEN.find(x=>x.id===m[2])||SCHOOLTYPEN[2]; return Math.min(t.doel,t.start+ +m[1]) } return 4 }
function doelNiveau(klas){ const m=String(klas||'').match(/^klas \d (\w+)/); return m?(SCHOOLTYPEN.find(x=>x.id===m[1])||{doel:12}).doel:12 }
const STARTNIVEAU_KLAS = Object.fromEntries(KLASSEN.map(k=>[k,startNiveau(k)]));
function migreer(st){ if(st&&typeof st==='object'&&!st.ver) st.ver=VER; return st }
const DOMEINEN = [
  {id:'M',naam:'Mens en gezondheid',kort:'Mens',k:'#d6453d',ic:'🫀'},
  {id:'D',naam:'Dieren en planten',kort:'Dieren en planten',k:'#3f8f3a',ic:'🌱'},
  {id:'S',naam:'Stoffen en materialen',kort:'Stoffen',k:'#7a5bd6',ic:'🧪'},
  {id:'K',naam:'Krachten en energie',kort:'Krachten en energie',k:'#f08a09',ic:'⚡'},
  {id:'A',naam:'Aarde en heelal',kort:'Aarde en heelal',k:'#1b8fb0',ic:'🌍'},
  {id:'T',naam:'Techniek en onderzoek',kort:'Techniek',k:'#b8860b',ic:'🔧'}
];
const DOM = Object.fromEntries(DOMEINEN.map(d=>[d.id,d]));
const DREMPEL = 80;                       // beheersing waarbij een domein "Klaar voor de check" is
const MEDAILLES = [{n:'brons',e:'🥉',min:50},{n:'zilver',e:'🥈',min:80},{n:'goud',e:'🥇',min:95}];

// ---------- hulpfuncties ----------
const $ = (s,el=document)=>el.querySelector(s);
const $$ = (s,el=document)=>[...el.querySelectorAll(s)];
// Maakt alle teksten in een serverantwoord onschadelijk: tekens waarmee HTML of script te maken is, worden gelijkende leestekens.
// Zo kan een leerling via zijn naam, antwoord of opgeslagen voortgang nooit code laten draaien in het docentenscherm.
const ONTSMET={'<':'‹','>':'›','"':'”',"'":'’','`':'ˋ','&':'＆','\\':'∖'};
const ontsmet = x => typeof x==='string'?x.replace(/[<>"'`&\\]/g,c=>ONTSMET[c]):Array.isArray(x)?x.map(ontsmet)
  :x&&typeof x==='object'?Object.fromEntries(Object.entries(x).map(([k,v])=>[ontsmet(k),ontsmet(v)])):x;
const esc = s => String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rondaf = (x,d=2)=>{ const f=Math.pow(10,d); return Math.round((x+Number.EPSILON*Math.sign(x||1))*f)/f };
const duiz = s => s.replace(/\B(?=(\d{3})+(?!\d))/g,'.');
// getal in Nederlandse notatie: max d decimalen, geen overbodige nullen; duizendtallen met punt (vanaf 10.000)
function nl(x,d=4){
  if(typeof x!=='number'||!isFinite(x)) return String(x);
  const neg=x<0; let s=String(rondaf(Math.abs(x),d));
  if(/e/.test(s)) s=Math.abs(x).toFixed(d).replace(/0+$/,'').replace(/\.$/,'');
  let [h,dd]=s.split('.'); if(h.length>4) h=duiz(h);
  return (neg?'−':'')+h+(dd?','+dd:'');
}
const eur = (x,altijdCent=false) => { const c=Math.abs(rondaf(x,2)%1)>1e-9||altijdCent; const [h,d]=Math.abs(x).toFixed(2).split('.'); return '€ '+(x<0?'−':'')+(h.length>3?duiz(h):h)+(c?','+d:',-') };
const pct = x => nl(x,2)+'%';
function parseGetal(s){
  if(s==null) return NaN;
  s=String(s).trim().replace(/[−–]/g,'-');
  const gem=s.replace(/[€%]/g,'').trim().match(/^(-?)(\d+)\s+(\d+)\s*\/\s*(\d+)\s*[a-zA-Z]*$/); // gemengd getal: 1 1/6
  if(gem) return (gem[1]?-1:1)*(Number(gem[2])+Number(gem[3])/Number(gem[4]));
  s=s.replace(/[€%\s]/g,'').replace(/[a-zA-Z²³\/]+$/,'');
  if(/^-?[1-9]\d{0,2}(\.\d{3})+(,\d+)?$/.test(s)) s=s.replace(/\./g,'');
  s=s.replace(',','.');
  if(/^-?\d+\/\d+$/.test(s)){ const [a,b]=s.split('/'); return Number(a)/Number(b) }
  return s===''||!/^-?(\d+\.?\d*|\.\d+)$/.test(s)?NaN:Number(s);
}
const vandaag = ()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
function weekId(d=new Date()){const t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));const dn=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-dn);const y=new Date(Date.UTC(t.getUTCFullYear(),0,1));return t.getUTCFullYear()+'-W'+String(Math.ceil(((t-y)/864e5+1)/7)).padStart(2,'0')}
const datumKort = t => t?new Date(t).toLocaleDateString('nl-NL',{day:'numeric',month:'short'}):'–';
const eid = () => Date.now().toString(36)+Math.random().toString(36).slice(2,8);
function shuffle(a,r=Math.random){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}

// ---------- seeded random (spiegelvragen = zelfde generator, andere seed) ----------
function RNG(seed){
  let a=seed>>>0||1;
  const f=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const r={ f,
    int:(lo,hi)=>lo+Math.floor(f()*(hi-lo+1)),
    pick:arr=>arr[Math.floor(f()*arr.length)],
    stap:(lo,hi,s)=>lo+s*Math.floor(f()*(Math.floor((hi-lo)/s)+1)),
    shuffle:arr=>shuffle(arr,f),
    naam:()=>r.pick(NAMEN), naam2:()=>{const a=r.pick(NAMEN);let b;do{b=r.pick(NAMEN)}while(b===a);return [a,b]},
    ja:(p=.5)=>f()<p
  };
  return r;
}
const NAMEN=['Sem','Noor','Daan','Aya','Milan','Sara','Mohammed','Lotte','Finn','Yara','Luuk','Emma','Bram','Fenna','Jayden','Zoë','Ravi','Lina','Thijs','Iris','Ilias','Julia','Mees','Nora','Jesse','Hanna','Ayoub','Sophie','Tim','Elif'];
const nieuweSeed = () => (Math.random()*2**31)>>>0;

// ---------- staat ----------
function nieuweStaat(){
  return { id:'', code:'', naam:'', klas:'', upd:0, aangemaakt:Date.now(),
    niv:0, max:0, plaatsing:null,            // niv 0 = nog geen instaptoets gemaakt
    ld:{}, dom:{}, fb:{}, toetsen:[], diplomas:{}, rec:[], recNiv:0,
    tijd:0, week:{}, dag:{}, aantal:0, goed:0, badges:[], th:'', ver:VER };
}
let S = null;

function laad(){
  const lees=k=>{ const r=localStorage.getItem(k); if(!r) return null; const o=JSON.parse(r); if(!o.ver) o.ver=1; return Object.assign(nieuweStaat(),o) };
  try{ S=lees(KEY) }catch(e){ S=null }
  if(!S){ try{ S=lees(KEY+'-reserve') }catch(e){} }
  if(S&&(S.ver||1)<VER){ try{ localStorage.setItem(KEY+'-v1-kopie',JSON.stringify(S)) }catch(e){} S=migreer(S); bewaar(false) }
}
function bewaar(sync=true){
  if(!S) return; S.upd=Date.now();
  try{ const oud=localStorage.getItem(KEY); if(oud) localStorage.setItem(KEY+'-reserve',oud); localStorage.setItem(KEY,JSON.stringify(S)); }catch(e){}
  if(sync) planSync();
}

// ---------- samenvoegen (zelfde regels als server/Code.gs) ----------
const MAX_VELDEN = new Set(['tijd','aantal','goed','max']);
function merge(a,b,pad=''){
  if(a===undefined||a===null) return b; if(b===undefined||b===null) return a;
  if(Array.isArray(a)&&Array.isArray(b)){
    const ab=a.concat(b);
    if(ab.length&&ab.every(x=>x&&typeof x==='object'&&x.eid)){ const s=new Set(),u=[]; ab.forEach(x=>{if(!s.has(x.eid)){s.add(x.eid);u.push(x)}}); return u.sort((x,y)=>(x.tijd||0)-(y.tijd||0)) }
    if(ab.length&&ab.every(x=>typeof x==='string')){ const u=a.slice(); b.forEach(x=>{if(!u.includes(x))u.push(x)}); return u }
    return b;
  }
  if(typeof a==='object'&&typeof b==='object'){
    if('u' in a||'u' in b) return (a.u||0)>(b.u||0)?a:b;
    const o={}; for(const k of Object.keys(a).concat(Object.keys(b))) if(!(k in o)) o[k]=merge(a[k],b[k],pad+'.'+k); return o;
  }
  if(typeof a==='number'&&typeof b==='number'){ const v=pad.split('.').pop(); if(MAX_VELDEN.has(v)||pad.startsWith('.week.')||pad.startsWith('.dag.')) return Math.max(a,b) }
  return b;
}
function mergeStaat(p,q){ const [o,n]=(p.upd||0)<=(q.upd||0)?[p,q]:[q,p]; const m=merge(o,n); m.upd=Math.max(o.upd||0,n.upd||0); return m }

// ---------- events (fouten, toetsen) voor de Sheet ----------
function outbox(){ try{ return JSON.parse(localStorage.getItem(OUTBOX)||'[]') }catch(e){ return [] } }
function zetOutbox(l){ try{ localStorage.setItem(OUTBOX,JSON.stringify(l.slice(-800))) }catch(e){} }
function event(ev){ if(!S||demoModus||S.demo) return; ev.eid=ev.eid||eid(); ev.tijd=ev.tijd||Date.now(); const l=outbox(); l.push(ev); zetOutbox(l); planSync(4000,ev.t==='toets') }

// ---------- server ----------
const serverModus = ()=>!!DATA_ENDPOINT_URL||!!(S&&S.srv);   // S.srv: thuis met ouderaccount (gezin.js)
let syncStatus='lokaal', syncTimer=null, bezig=false, syncTijd=0, syncFout='', demoModus=DEV, syncPoging=0, syncMislukt=0, serverVersie=0;
// De app vraagt om deze versie van server/Code.gs. Is de server ouder, dan ziet de docent een melding in het docentenscherm.
const SERVER_MIN = 3;
// welke server: docentacties altijd naar de eigen server, leerlingacties naar die van het ouderaccount als dat gekoppeld is
function serverUrl(data){ if(data&&data.docentcode!==undefined) return DATA_ENDPOINT_URL; return (S&&S.srv)||DATA_ENDPOINT_URL }
async function api(actie,data,url){
  let r; try{ r=await fetch(url||serverUrl(data),{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(Object.assign({actie},data))}) }
  catch(e){ throw new Error('Geen verbinding met de server ('+(e.message||e)+')') }
  const t=await r.text(); let j;
  try{ j=JSON.parse(t) }catch(e){ throw new Error('De server gaf geen geldig antwoord (HTTP '+r.status+'). Controleer de implementatie van Code.gs: '+t.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim().slice(0,140)) }
  serverVersie=j.sv||1; if(!j.ok) throw new Error(j.fout||'Serverfout');
  // docentenscherm: gegevens die (deels) door leerlingen zijn ingevuld, kunnen nooit HTML of script worden
  return data&&data.docentcode!==undefined?ontsmet(j):j;
}
// Opslaan naar de server: hooguit eens per 45 seconden tijdens het oefenen (een hele klas tegelijk blijft zo binnen wat de
// server aankan), direct bij een toets, aan het eind van een ronde, als de app naar de achtergrond gaat of weer online komt.
// Een kleine willekeurige wachttijd voorkomt dat 30 iPads op exact hetzelfde moment versturen.
const SYNC_MIN_MS = 45000;
const SYNC_KEY = KEY+'-sync';
let syncGepland=0, syncNietVoor=0;
function planSync(ms=4000,dringend=false){
  if(!serverModus()||!S||!S.id||demoModus||S.demo) return;
  const nu=Date.now(); let wacht=ms; if(!dringend) wacht=Math.max(ms,SYNC_MIN_MS-(nu-syncPoging));
  wacht=Math.max(wacht,syncNietVoor-nu)+Math.floor(Math.random()*(dringend?800:3000));   // na een fout: eerst even wachten
  if(syncTimer&&syncGepland>nu&&syncGepland<=nu+wacht) return;                           // er staat al een eerdere opslag gepland
  clearTimeout(syncTimer); syncGepland=nu+wacht; syncTimer=setTimeout(()=>{ syncTimer=null; sync() },wacht);
}
function laatstVerstuurd(){ try{ return +localStorage.getItem(SYNC_KEY)||0 }catch(e){ return 0 } }
async function sync(){
  if(!serverModus()||!S||!S.id||bezig||demoModus||S.demo) return;
  if(typeof navigator!=='undefined'&&navigator.onLine===false){ syncStatus='offline'; toonSync(); return }
  bezig=true; syncStatus='bezig'; syncPoging=Date.now(); toonSync();
  const alle=outbox(), evs=alle.slice(0,300); evs.forEach(e=>{ e.n=(e.n||0)+1 }); zetOutbox(alle);   // n > 1: al eens verstuurd
  const upd=S.upd, metStaat=upd!==laatstVerstuurd();
  try{
    // gezin: naam en groep beheert de ouder in het portaal; de stand van het abonnement hoort niet in de staat
    const uit=()=>S.gezin?Object.assign({},S,{naam:'',toegang:undefined}):S;
    let j=await api('sync2',Object.assign({id:S.id,code:S.code,events:evs},metStaat?{staat:uit()}:{}));
    if(j.vraagStaat) j=await api('sync2',{id:S.id,code:S.code,staat:uit(),events:[]});
    if(j.staat){ const bew={code:S.code,naam:S.naam,srv:S.srv,gezin:S.gezin,toegang:S.toegang}; S=mergeStaat(S,migreer(j.staat)); S.code=bew.code; if(bew.gezin) Object.assign(S,bew) }
    if(j.toegang&&typeof gezinStand==='function') gezinStand(j.toegang);
    const nietBewaard=j.toegang&&j.toegang.ok===false;   // gezin zonder lopend abonnement: de server bewaarde niets
    if(j.klasinst) S.klasinst=j.klasinst;
    const klaar=new Set(j.verwerkt||[]); zetOutbox(outbox().filter(e=>!klaar.has(e.eid)));
    // onthouden welke versie van de staat de server heeft; dan hoeft die de volgende keer niet opnieuw mee
    try{ localStorage.setItem(KEY,JSON.stringify(S)); if(!j.staat&&!nietBewaard&&S.upd===upd) localStorage.setItem(SYNC_KEY,String(upd)) }catch(e){}
    syncStatus='ok'; syncTijd=Date.now(); syncFout=''; syncMislukt=0; syncNietVoor=0;
    if(evs.length>=300&&outbox().length) setTimeout(()=>planSync(2000,true),0);   // er staat nog meer klaar
  }catch(e){
    syncStatus=navigator.onLine===false?'offline':'fout'; syncFout=String(e.message||e); syncMislukt++;
    const terug=Math.min(300000,30000*Math.pow(2,Math.min(4,syncMislukt-1)));   // 30 s, 1, 2, 4, 5 minuten
    syncNietVoor=Date.now()+terug; setTimeout(()=>planSync(terug,true),0);
  }
  bezig=false; toonSync();
}
function toonSync(){ const el=$('#syncStatus'); if(el) el.innerHTML=syncLabel() }
// oudste antwoord dat nog niet verstuurd is (voor de waarschuwing na een dag)
function oudsteNietVerstuurd(){ const l=outbox(); return l.length?Math.min(...l.map(e=>e.tijd||Date.now())):0 }
function syncLabel(){
  if(!serverModus()) return '<span class="sync">Testmodus: alleen op dit apparaat</span>';
  const n=outbox().length, oud=oudsteNietVerstuurd(), dag=oud&&Date.now()-oud>864e5;
  if(dag) return `<span class="sync fout" title="Maak verbinding met internet zodat je docent je werk ziet.">⚠ Werk sinds ${datumKort(oud)} nog niet verstuurd</span>`;
  if(syncStatus==='offline'||(typeof navigator!=='undefined'&&navigator.onLine===false)) return `<span class="sync offline" title="Alles wordt op deze iPad bewaard en verstuurd zodra er weer internet is.">Offline · je werk is veilig${n?` (${n} wacht)`:''}</span>`;
  if(syncStatus==='ok') return `<span class="sync ok">✓ Opgeslagen ${new Date(syncTijd).toLocaleTimeString('nl-NL',{hour:'2-digit',minute:'2-digit'})}</span>`;
  if(syncStatus==='fout') return `<span class="sync fout" title="${esc(syncFout)}">Niet verstuurd, probeert het straks opnieuw</span>`;
  if(syncStatus==='bezig') return '<span class="sync">Opslaan…</span>';
  return '<span class="sync">Op dit apparaat opgeslagen</span>';
}
window.addEventListener('offline',()=>{ syncStatus='offline'; toonSync(); try{ melding('Je bent offline. Je kunt gewoon doorwerken: alles wordt bewaard en later verstuurd.',5000) }catch(e){} });
window.addEventListener('online',()=>{ syncStatus='lokaal'; syncNietVoor=0; toonSync(); planSync(500,true) });
document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='hidden'&&S&&S.id){ bewaar(false); clearTimeout(syncTimer); sync() } });

// ---------- oefentijd ----------
let laatsteTik=Date.now(), oefenActief=false;
['pointerdown','keydown'].forEach(e=>document.addEventListener(e,()=>{laatsteTik=Date.now()},{passive:true}));
setInterval(()=>{
  if(!S||!S.id||!oefenActief||document.visibilityState!=='visible'||Date.now()-laatsteTik>IDLE_MS) return;
  S.tijd=(S.tijd||0)+15; const w=weekId(); S.week[w]=(S.week[w]||0)+15; const d=vandaag(); S.dag[d]=(S.dag[d]||0)+15;
  if(S.tijd%120===0) bewaar(); else { try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){} }
},15000);

/* Socialemediaknoppen Op Niveau: in de voettekst van elke site en app, in deze vaste volgorde.
   DIT IS DE ENIGE PLEK MET DE PROFIELLINKS. Dit bestand is in elke Op Niveau-repo precies hetzelfde:
   pas je een link aan, kopieer het bestand dan naar alle repo's (zie de README van op-niveau.nl).
   - TikTok: de gebruikersnaam kan pas na 31-12-2026 worden gewijzigd; pas daarna de link hieronder aan.
   - LinkedIn: er is nog geen bedrijfspagina. Zolang url leeg is, wordt het icoon niet getoond.
   Iconen: Simple Icons (CC0). Ze nemen de tekstkleur over (currentColor), dus de rustige kleur van de voettekst. */
var OP_NIVEAU_SOCIAAL = [
  { naam: 'Instagram', url: 'https://www.instagram.com/op_niveau.nl/',
    pad: 'M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077' },
  { naam: 'Facebook', url: 'https://www.facebook.com/profile.php?id=61597145458784',
    pad: 'M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z' },
  { naam: 'TikTok', url: 'https://www.tiktok.com/@taalenrekenenopniveau',
    pad: 'M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z' },
  { naam: 'LinkedIn', url: '',
    pad: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z' }
];

/* De knoppen als HTML. Elke link opent in een nieuw tabblad; de naam staat in aria-label en title. */
function sociaalKnoppen() {
  var a = OP_NIVEAU_SOCIAAL.filter(function (s) { return s.url; }).map(function (s) {
    return '<a href="' + s.url + '" target="_blank" rel="noopener noreferrer" aria-label="Op Niveau op ' + s.naam + ' (opent in een nieuw tabblad)" title="' + s.naam + '">' +
      '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path fill="currentColor" d="' + s.pad + '"/></svg></a>';
  }).join('');
  return a ? '<nav class="on-sociaal" aria-label="Op Niveau op sociale media">' + a + '</nav>' : '';
}

/* Statische pagina's: zet de knoppen in elk leeg element met data-sociaal. */
(function () {
  if (typeof document === 'undefined') return;
  function vul() {
    var el = document.querySelectorAll('[data-sociaal]');
    for (var i = 0; i < el.length; i++) if (!el[i].firstChild) el[i].outerHTML = sociaalKnoppen();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', vul); else vul();
})();

// ===== Leerdoelen, opgaven maken, tonen en nakijken (taal) =====
// Een leerdoel heeft een generator gen(r) die met een seed een opgave kiest uit een vragenbank (woordenlijst,
// zinnen, teksten) of hem opbouwt met een regel (werkwoordspelling). Elke opgave, spiegelvraag en toetsvraag
// wordt daaruit gemaakt; tools/controleer.js maakt elk leerdoel honderden keren en controleert het resultaat.
//
// Velden van een leerdoel (alle optioneel behalve id, niv, dom, sub, naam, uitleg, gen, vraag):
//   opties(v)  → [[tekst, goed, feedback, denkfout]]       meerkeuze
//   antw(v)    → 'tekst'  (+ alt(v) → andere goede antwoorden, hoofd:true = hoofdletters tellen mee,
//                leesteken:true = leestekens tellen mee) open vraag; fouten(v) → [[fout antwoord, feedback, denkfout]]
//   stappen(v) → [[tekst met {?}, invulwaarde of null]]  uitgewerkt voorbeeld (fase 1) en invulstap (fase 2)
//   waarom     → {vraag, opties:[goed, fout, fout]}       checkvraag bij het uitgewerkte voorbeeld
//   sab(v)     → {intro, stappen:[zinnen], fout, juist, vraag, uitleg}   De Saboteur: zoek de foute zin en verbeter
//   volg(v)    → {vraag, delen:[in goede volgorde], ook:[[andere goede volgorde als indexen]]}
//   tik(v)     → {vraag, woorden:[...], goed:[indexen]}   tik de goede woorden in een zin
//   koppel(v,r)→ {vraag, paren:[[links, rechts]]}
//   v3(v)      → {vraag, goed, bijna, fout, kijkwijzer:[...]}   drie antwoorden vergelijken (schrijven)
//   tekst(v)   → leestekst (html) die boven de vraag staat
//   dictee(v)  → woord of zin die de app voorleest (dictee); de leerling schrijft het op
const LD = {}; const LDS = [];
function L(def){
  def.rm = false;
  def.verwar = def.verwar||[];
  if(LD[def.id]) throw new Error('Dubbel leerdoel '+def.id);
  LD[def.id]=def; LDS.push(def); return def;
}
const ldsVan = (niv,dom,sub) => LDS.filter(l=>l.niv===niv&&(!dom||l.dom===dom)&&(!sub||l.sub===sub));
// in de instaptoets en de niveautoets: geen leerdoelen die alleen voor oefenen zijn (luisteren: niet elke klas heeft koptelefoons)
const toetsLds = (niv,dom) => { const l=ldsVan(niv,dom).filter(x=>!x.oefen); return l.length?l:ldsVan(niv,dom) };
const subVan = (dom,id) => (SUBDOMEINEN[dom]||[]).find(s=>s.id===id)||{id,naam:id};
const eenheidVan = () => '';
const antwTekst = (ld,v,x=ld.antw?ld.antw(v):'') => String(x);
// stap in een uitwerking: [tekst, invulwaarde]
const st = (t,x=null) => [t,x];

// vormen die een jonge leerling zonder typen kan maken
const TIKVORMEN = ['mc','koppel','volgorde','tik'];
// welke vraagvormen kan dit leerdoel op trede 3 (zelf doen)?
function vormen(ld){
  const v=[];
  if(ld.opties){ v.push('mc'); if(!ld.antw) v.push('mc') }
  if(ld.antw) v.push('open','open');
  if(ld.sab) v.push('sab'); if(ld.volg) v.push('volgorde'); if(ld.tik) v.push('tik','tik');
  if(ld.koppel) v.push('koppel'); if(ld.v3) v.push('v3');
  return v;
}

// ---------- tekst vergelijken ----------
const NORM_QUOTES = s => String(s==null?'':s).replace(/[’‘`´]/g,"'").replace(/[“”„]/g,'"');
function normTekst(s,ld={}){
  let t=NORM_QUOTES(s).replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
  if(!ld.hoofd) t=t.toLowerCase();
  if(!ld.leesteken) t=t.replace(/[.!?;:,]+$/,'').trim();
  return t;
}
function tekstGelijk(x,goed,ld){ const a=normTekst(x,ld); return [].concat(goed).some(g=>a===normTekst(g,ld)) }
const zonderHtml = s => String(s==null?'':s).replace(/<[^>]+>/g,'');

// ---------- opgave maken ----------
// opt: {vorm, trede, seed, bron:'oefen'|'spiegel'|'herhaal'|'toets'|'instap'}
function maakItem(ldId,opt={}){
  const ld=LD[ldId]; const seed=opt.seed||nieuweSeed(); const r=RNG(seed); const v=ld.gen(r);
  const trede=opt.trede||3;
  let vorm=opt.vorm;
  if(!vorm){
    const blok=k=>typeof sjGeblokkeerd==='function'&&sjGeblokkeerd(ldId+'|'+k);
    if(trede===1&&ld.stappen&&!blok('faded1')) vorm='faded1';
    else if(trede<=2&&ld.stappen&&heeftInvulstap(ld,v)&&!blok('faded2')) vorm='faded2';
    else if(typeof invoerStap==='function'&&invoerStap(ld)==='tik'&&ld.opties&&!blok('mc')) vorm='mc';   // jonge leerlingen: eerst tikken, later typen
    else { let vs=vormen(ld); if(typeof sjabloonFilter==='function') vs=sjabloonFilter(ld,vs); vorm=vs[Math.floor(RNG(seed+7).f()*vs.length)] }
  }
  if(vorm==='faded2'&&!heeftInvulstap(ld,v)) vorm=ld.antw?'open':'mc';
  const it={ key:ldId+'#'+seed, ld:ldId, niv:ld.niv, dom:ld.dom, sub:ld.sub, seed, v, vorm, trede, bron:opt.bron||'oefen', rm:false, r:RNG(seed+99) };
  it.vraag = ld.vraag?ld.vraag(v):'';
  it.tekst = ld.tekst?ld.tekst(v):'';
  it.fig = ld.fig?ld.fig(v):'';
  it.dictee = ld.dictee?ld.dictee(v):'';
  if(ld.antw) it.antw = ld.antw(v);
  it.eenheid = '';
  if(vorm==='mc'){
    if(ld.opties) it.opties=it.r.shuffle(ld.opties(v).map(o=>({t:o[0],goed:!!o[1],fb:o[2]||'',tag:o[3]||''})));
    else { // meerkeuze uit het goede antwoord en de bekende fouten
      const f=(ld.fouten?ld.fouten(v):[]).filter(x=>!tekstGelijk(x[0],it.antw,ld));
      const uniek=[]; f.forEach(x=>{ if(!uniek.some(u=>normTekst(u[0],ld)===normTekst(x[0],ld))) uniek.push(x) });
      it.opties=it.r.shuffle([{t:esc(it.antw),goed:true}].concat(uniek.slice(0,3).map(x=>({t:esc(x[0]),goed:false,fb:x[1]||'',tag:x[2]||''}))));
    }
  }
  if(vorm==='faded1'||vorm==='faded2'){ it.stappen=ld.stappen(v) }
  if(vorm==='faded1'){ const w=ld.waarom?(typeof ld.waarom==='function'?ld.waarom(v):ld.waarom):foutAnalyseVraag(ld,v,it.r);
    it.check={vraag:w.vraag,opties:it.r.shuffle(w.opties.map((t,i)=>({t,goed:i===0})))} }
  if(vorm==='faded2'){ const kand=it.stappen.map((s,i)=>i).filter(i=>typeof it.stappen[i][1]==='string'&&it.stappen[i][1]!=='');
    const midden=kand.filter(i=>i<it.stappen.length-1);
    it.leeg=(midden.length&&it.r.f()<.6)?it.r.pick(midden):kand[kand.length-1] }
  if(vorm==='volgorde'){ const g=ld.volg(v); it.vvraag=g.vraag; it.stappen=g.delen.map(d=>[d]); it.ook=g.ook||[];
    it.volg=it.r.shuffle(it.stappen.map((s,i)=>i)); if(it.volg.every((x,i)=>x===i)) it.volg.reverse() }
  if(vorm==='sab') it.sab=ld.sab(v);
  if(vorm==='tik') it.tik=ld.tik(v);
  if(vorm==='koppel'){ const k=ld.koppel(v,it.r); it.kvraag=k.vraag; it.paren=k.paren; it.rechts=it.r.shuffle(k.paren.map((p,i)=>i)) }
  if(vorm==='v3'){ const k=ld.v3(v); it.v3=k; it.v3volg=it.r.shuffle([0,1,2]) }
  return it;
}
function heeftInvulstap(ld,v){ try{ return !!ld.stappen&&ld.stappen(v).some(s=>typeof s[1]==='string'&&s[1]!=='') }catch(e){ return false } }
const spiegelVan = (it,bron='spiegel') => maakItem(it.ld,{trede:3,vorm:LD[it.ld].antw?'open':(LD[it.ld].opties?'mc':null),bron});

// ---------- tonen ----------
const TREDE_LABEL={faded1:'Voorbeeld',faded2:'Invuloefening',open:'Zelf doen',mc:'Kies het goede antwoord',sab:'De Saboteur',volgorde:'Zet in de goede volgorde',koppel:'Koppel',v3:'Drie antwoorden vergelijken',tik:'Tik de goede woorden aan'};
// Contrast bij het uitgewerkte voorbeeld: naast de goede vorm ook de meest gemaakte fout laten zien.
function contrastHtml(it){
  try{ const ld=LD[it.ld]; if(!ld.fouten||it.antw==null) return ''; const f=ld.fouten(it.v).find(x=>x&&x[1]&&!tekstGelijk(x[0],it.antw,ld)); if(!f) return '';
    return `<div class="contrast"><span class="eyebrow">Zo gaat het vaak mis</span><p>Iemand anders schrijft <b>${esc(f[0])}</b>. ${f[1]}</p></div>` }catch(e){ return '' }
}
function invoerVak(id,extra=''){
  return `<div class="reken taalin"><input type="text" id="${id}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="Jouw antwoord" ${extra}></div>`;
}
const tekstBlok = it => it.tekst?`<div class="leestekst" tabindex="0">${it.tekst}</div>`:'';
const dicteeKnop = it => it.dictee?`<button type="button" class="knop zacht dicteeknop" onclick="spreekDictee()">🔊 ${it.dom==='L'?'Luister (nog een keer)':'Luister nog een keer'}</button>`:'';
function itemHtml(it){
  const ld=LD[it.ld]; let h='';
  const vraag=`${tekstBlok(it)}<div class="vraag">${it.vraag}</div>${it.fig?`<div class="figuur">${it.fig}</div>`:''}${dicteeKnop(it)}`;
  switch(it.vorm){
    case 'open': h=vraag+invoerVak('antw'); break;
    case 'mc':
      h=vraag+`<div class="opties">${it.opties.map((o,i)=>`<button class="optie" data-i="${i}" onclick="kiesOptie(${i})"><span class="l">${'ABCDEF'[i]}</span><span>${o.t}</span></button>`).join('')}</div>`;
      break;
    case 'faded1':
      h=`<div class="uitlegblok"><span class="eyebrow">Zo werkt het</span><p>${ld.uitleg}</p></div>`+vraag+
        `<ol class="stappen">${it.stappen.map(s=>`<li>${vulIn(s)}</li>`).join('')}</ol>`+contrastHtml(it)+
        `<div class="checkvraag"><b>Checkvraag:</b> ${esc(it.check.vraag)}</div><div class="opties">${it.check.opties.map((o,i)=>`<button class="optie" data-i="${i}" onclick="kiesOptie(${i})"><span class="l">${'ABC'[i]}</span><span>${esc(o.t)}</span></button>`).join('')}</div>`;
      break;
    case 'faded2':
      h=vraag+`<ol class="stappen">${it.stappen.map((s,i)=>i===it.leeg?`<li class="leegstap">${s[0].replace(/\{\?\}/,'<b>…</b>')}<div style="margin-top:8px">${invoerVak('antw')}</div></li>`:`<li>${vulIn(s)}</li>`).join('')}</ol><p class="zacht klein">Vul de lege stap in.</p>`;
      break;
    case 'sab':
      h=`${tekstBlok(it)}<div class="vraag">${it.sab.intro||it.vraag}</div><p class="zacht">In één zin zit een fout. Tik op die zin en schrijf het goede woord of de goede woordgroep op.</p>`+
        `<div class="sabstappen">${it.sab.stappen.map((s,i)=>`<button class="sabstap" data-i="${i}" onclick="kiesSab(${i})"><span class="nr">${i+1}</span><span>${s}</span></button>`).join('')}</div>`+
        `<div id="sabverb" hidden><label class="label">${esc(it.sab.vraag||'Hoe moet het wel?')}</label>${invoerVak('antw')}</div>`;
      break;
    case 'volgorde':
      h=`${tekstBlok(it)}<div class="vraag">${it.vvraag||it.vraag}</div><p class="zacht">Tik de delen aan in de goede volgorde.</p><div class="volgorde" id="volgBron">${it.volg.map(i=>`<button class="vstap" data-i="${i}" onclick="tikVolg(${i})">${it.stappen[i][0]}</button>`).join('')}</div><ol class="stappen" id="volgDoel"></ol><button class="knop zacht klein" onclick="wisVolg()">Opnieuw</button>`;
      break;
    case 'tik':
      h=`${tekstBlok(it)}<div class="vraag">${it.tik.vraag}</div><div class="tikzin">${it.tik.woorden.map((w,i)=>`<button type="button" class="tikwoord" data-i="${i}" onclick="tikWoord(${i})">${esc(w)}</button>`).join(' ')}</div><p class="zacht klein">${it.tik.goed.length>1?'Tik alle woorden aan die erbij horen. Nog een keer tikken = weghalen.':'Tik het woord aan. Nog een keer tikken = weghalen.'}</p>`;
      break;
    case 'koppel':
      h=`${tekstBlok(it)}<div class="vraag">${it.kvraag}</div><p class="zacht">Tik links, dan rechts om een paar te maken.</p><div class="koppelgrid"><div>${it.paren.map((p,i)=>`<button class="kp links" data-i="${i}" onclick="tikKop('l',${i})">${p[0]}</button>`).join('')}</div><div>${it.rechts.map(i=>`<button class="kp rechts" data-i="${i}" onclick="tikKop('r',${i})">${it.paren[i][1]}</button>`).join('')}</div></div>`;
      break;
    case 'v3':
      h=`${tekstBlok(it)}<div class="vraag">${it.v3.vraag}</div><label class="label">Stap 1 · Schrijf eerst zelf je antwoord</label><textarea id="eigen" rows="3" placeholder="Mijn antwoord…" autocapitalize="sentences"></textarea><div id="v3deel2" hidden></div>`;
      break;
  }
  return h;
}
const vulIn = s => String(s[0]).replace(/\{\?\}/,s[1]!=null?`<b>${esc(s[1])}</b>`:'');

// ---------- interactie per vorm (houdt de keuze bij in Q) ----------
let Q=null;
function kiesOptie(i){ if(Q.klaar) return; Q.keuze=i; $$('.optie').forEach(b=>b.classList.toggle('kies',+b.dataset.i===i)) }
function kiesSab(i){ if(Q.klaar) return; Q.sabStap=i; $$('.sabstap').forEach(b=>b.classList.toggle('kies',+b.dataset.i===i)); const v=$('#sabverb'); v.hidden=false; setTimeout(()=>$('#antw').focus(),50) }
function tikVolg(i){ if(Q.klaar) return; Q.volg=Q.volg||[]; if(Q.volg.includes(i)) return; Q.volg.push(i); $(`.vstap[data-i="${i}"]`).disabled=true; $('#volgDoel').insertAdjacentHTML('beforeend',`<li>${Q.it.stappen[i][0]}</li>`) }
function wisVolg(){ if(Q.klaar) return; Q.volg=[]; $$('.vstap').forEach(b=>b.disabled=false); $('#volgDoel').innerHTML='' }
function tikWoord(i){ if(Q.klaar) return; Q.tik=Q.tik||[]; const j=Q.tik.indexOf(i);
  if(j>=0) Q.tik.splice(j,1); else { if(Q.it.tik.goed.length===1) Q.tik=[]; Q.tik.push(i) }
  $$('.tikwoord').forEach(b=>b.classList.toggle('kies',Q.tik.includes(+b.dataset.i))) }
function tikKop(kant,i){
  if(Q.klaar) return; Q.paar=Q.paar||{};
  if(kant==='l'){ Q.links=i; $$('.kp.links').forEach(b=>b.classList.toggle('kies',+b.dataset.i===i)); return }
  if(Q.links==null) return;
  for(const k in Q.paar) if(Q.paar[k]===i) delete Q.paar[k];
  Q.paar[Q.links]=i; Q.links=null; tekenKoppel();
}
function tekenKoppel(){
  const kl=['#f08a09','#1b8fb0','#3f8f3a','#7a5bd6','#d6453d','#c49a00'];
  $$('.kp').forEach(b=>{b.style.borderColor='';b.classList.remove('kies');b.querySelector('.kb')?.remove()});
  Object.entries(Q.paar).forEach(([l,r])=>{ const c=kl[+l%kl.length]; const bl=$(`.kp.links[data-i="${l}"]`), br=$(`.kp.rechts[data-i="${r}"]`); [bl,br].forEach(b=>{b.style.borderColor=c;b.insertAdjacentHTML('afterbegin',`<i class="kb" style="background:${c}"></i>`)}) });
}

// is er iets ingevuld? (voordat Zeker/Gok werkt)
function heeftAntwoord(){
  const it=Q.it;
  switch(it.vorm){
    case 'mc': case 'faded1': return Q.keuze!=null;
    case 'open': case 'faded2': return $('#antw').value.trim()!=='';
    case 'sab': return Q.sabStap!=null && $('#antw').value.trim()!=='';
    case 'volgorde': return (Q.volg||[]).length===it.stappen.length;
    case 'tik': return (Q.tik||[]).length>0;
    case 'koppel': return Object.keys(Q.paar||{}).length===it.paren.length;
    case 'v3': return true;
  }
  return true;
}
const zelfde = (a,b) => a===b;

// nakijken → {goed, gegeven, juist, fb (html), mis (denkfout)}
function nakijk(){
  const it=Q.it, ld=LD[it.ld]; let goed=false, gegeven='', fb='', mis='', juist='';
  switch(it.vorm){
    case 'open': {
      gegeven=$('#antw').value.trim(); const alle=[it.antw].concat(ld.alt?ld.alt(it.v):[]);
      goed=tekstGelijk(gegeven,alle,ld); juist=it.antw;
      if(!goed&&ld.fouten){ const m=ld.fouten(it.v).find(f=>tekstGelijk(gegeven,f[0],ld)); if(m){ fb=m[1]; mis=m[2]||'misconceptie' } }
      if(!goed&&!fb&&normTekst(gegeven,Object.assign({},ld,{hoofd:false}))===normTekst(it.antw,Object.assign({},ld,{hoofd:false}))) fb='Bijna: let op de hoofdletter.';
      if(!goed&&ld.tikfout&&!/\d/.test(gegeven)&&normTekst(gegeven).length>=5&&alle.some(a=>bijnaGoed(gegeven,a))){ goed=true; fb=`Goed! Let op de spelling: <b>${esc(it.antw)}</b>.`; Q.spelling=true }
      if(!goed&&!fb&&bijnaGoed(gegeven,it.antw)) fb='Je zit er dichtbij. Kijk letter voor letter.';
      break; }
    case 'mc': case 'faded1': {
      const l=it.vorm==='mc'?it.opties:it.check.opties; const o=l[Q.keuze]; goed=o.goed; gegeven=zonderHtml(o.t);
      if(!goed){ fb=o.fb||''; mis=o.tag||(o.fb?'misconceptie':'') }
      $$('.optie').forEach((b,i)=>{ if(l[i].goed) b.classList.add('goed'); else if(i===Q.keuze) b.classList.add('fout') });
      juist=zonderHtml(l.find(o=>o.goed).t);
      break; }
    case 'faded2': {
      const s=it.stappen[it.leeg]; gegeven=$('#antw').value.trim(); goed=tekstGelijk(gegeven,s[1],ld); juist=s[1];
      if(!goed) fb=`In deze stap hoort <b>${esc(s[1])}</b>.`;
      break; }
    case 'sab': {
      const sb=it.sab; gegeven='zin '+(Q.sabStap+1)+': '+$('#antw').value.trim(); const stapGoed=Q.sabStap===sb.fout;
      const getypt=$('#antw').value, valGoed=tekstGelijk(getypt,[sb.juist].concat(sb.alt||[]),Object.assign({},ld,{hoofd:false}))||(sb.vrij&&getypt.trim().length>2&&normTekst(getypt,{})!==normTekst(sb.fw,{})&&!normTekst(sb.fw,{}).includes(normTekst(getypt,{})));
      goed=stapGoed&&valGoed; juist=sb.juist;
      $$('.sabstap').forEach((b,i)=>{ if(i===sb.fout) b.classList.add('goed'); else if(i===Q.sabStap) b.classList.add('fout') });
      if(!stapGoed) fb=`De fout zit in zin ${sb.fout+1}. ${sb.uitleg}`;
      else if(!valGoed) fb=`Goed gezien: zin ${sb.fout+1} is fout. ${sb.uitleg} Maar je verbetering klopt nog niet.`;
      else fb=sb.uitleg+(sb.vrij?` Een mogelijke verbetering: <b>${esc(sb.juist)}</b>.`:'');
      if(!goed) mis=sb.tag||'';
      break; }
    case 'volgorde': {
      const ok=[it.stappen.map((s,i)=>i)].concat(it.ook||[]); goed=ok.some(o=>o.length===Q.volg.length&&o.every((x,i)=>x===Q.volg[i]));
      gegeven=Q.volg.map(x=>zonderHtml(it.stappen[x][0])).join(' / '); juist=it.stappen.map(s=>zonderHtml(s[0])).join(' / ');
      if(!goed) fb='De goede volgorde staat hieronder.';
      break; }
    case 'tik': {
      const g=it.tik.goed.slice().sort((a,b)=>a-b), k=(Q.tik||[]).slice().sort((a,b)=>a-b);
      goed=g.length===k.length&&g.every((x,i)=>x===k[i]);
      gegeven=k.map(i=>it.tik.woorden[i]).join(' '); juist=g.map(i=>it.tik.woorden[i]).join(' ');
      $$('.tikwoord').forEach(b=>{ const i=+b.dataset.i; if(g.includes(i)) b.classList.add('goed'); else if(k.includes(i)) b.classList.add('fout') });
      if(!goed) fb=it.tik.uitleg||'';
      if(!goed) mis=it.tik.tag||'';
      break; }
    case 'koppel': {
      goed=it.paren.every((p,i)=>Q.paar[i]===i); gegeven=Object.entries(Q.paar).map(([l,r])=>zonderHtml(it.paren[l][0])+' = '+zonderHtml(it.paren[r][1])).join('; ');
      $$('.kp.links').forEach(b=>{ const i=+b.dataset.i; b.classList.add(Q.paar[i]===i?'goed':'fout') });
      juist=it.paren.map(p=>zonderHtml(p[0])+' = '+zonderHtml(p[1])).join('; ');
      if(!goed) fb='Goede paren: '+it.paren.map(p=>`${p[0]} ↔ ${p[1]}`).join(' · ');
      break; }
  }
  return {goed,gegeven,juist:zonderHtml(juist),fb,mis};
}
// één letter anders, erbij of eraf (tikfout of klein spellingprobleem)
function bijnaGoed(a,b){ a=normTekst(a); b=normTekst(b); if(!a||!b||Math.abs(a.length-b.length)>1||a===b) return false;
  let i=0; while(i<a.length&&a[i]===b[i]) i++; return a.slice(i+1)===b.slice(i+1)||a.slice(i)===b.slice(i+1)||a.slice(i+1)===b.slice(i) }

// uitwerking van een opgave en andere uitleg
function uitwerkingHtml(it){
  const ld=LD[it.ld];
  if(it.vorm==='sab') return it.sab.goed?`<ol class="stappen klein">${it.sab.goed.map(s=>`<li>${s}</li>`).join('')}</ol>`:'';
  if(it.vorm==='volgorde') return `<ol class="stappen klein">${it.stappen.map(s=>`<li>${s[0]}</li>`).join('')}</ol>`;
  if(!ld.stappen) return '';
  return `<ol class="stappen klein">${ld.stappen(it.v).map(s=>`<li>${vulIn(s)}</li>`).join('')}</ol>`;
}
function vormModel(){ return '' }
function modelHtml(){ return '' }
function andersHtml(it){
  const ld=LD[it.ld]; if(!ld.anders) return `<p>${ld.uitleg}</p>`;
  const a=ld.anders(it.v); return `<p>${typeof a==='string'?a:a.tekst}</p>`;
}
// Zelfuitleg bij het uitgewerkte voorbeeld: "Iemand schrijft X. Welke fout is dat?" (uit fouten(v) van het leerdoel)
function foutAnalyseVraag(ld,v,r){
  let f=[]; try{ f=(ld.fouten?ld.fouten(v):[]).filter(x=>x&&zonderHtml(x[1]).trim()) }catch(e){}
  const juist=ld.antw?ld.antw(v):null;
  f=f.filter((x,i)=>!tekstGelijk(x[0],juist,ld)&&f.findIndex(y=>zonderHtml(y[1])===zonderHtml(x[1]))===i);
  if(!f.length) return {vraag:'Wat is het belangrijkste om te onthouden?',opties:[zonderHtml(ld.uitleg).split('. ')[0].slice(0,140)+'.','Je kiest het woord dat het mooist klinkt.','Je schrijft het op zoals je het hoort.']};
  const k=r.pick(f); const andere=f.filter(x=>x!==k).map(x=>zonderHtml(x[1]));
  const vul=['Er gaat niets mis: zo mag het ook.','Het is alleen een tikfout, de regel klopt wel.','Het woord is te lang, daarom is het fout.'];
  return {vraag:`Stel: iemand schrijft "${zonderHtml(k[0])}". Wat gaat er dan mis?`,opties:[zonderHtml(k[1])].concat(andere.slice(0,2)).concat(vul).slice(0,3)};
}
// dictee: het woord of de zin laten horen (zonder het in beeld te zetten)
function spreekDictee(){ try{ if(Q&&Q.it&&Q.it.dictee) spreek(Q.it.dictee) }catch(e){} }

// ===== Adaptieve engine: beheersing, treden, foutenbank (spaced repetition), vraagkeuze en niveau omhoog/omlaag =====
// Gewichten van de beheersing (lopend gemiddelde). Een fout weegt iets minder zwaar dan vroeger (.40/.30), zodat één
// misser een beheerst leerdoel niet meteen van 80% naar 48% gooit (nu 56%). Een goed antwoord bij meerkeuze telt
// voor 60%: daar zit 25% gokkans in. Een goed antwoord na een hint telt als een invulsom.
const GEWICHT = { t3zg:.30, t3zf:.30, t3gg:.20, t3gf:.25, t2g:.15, t2f:.15, t1g:.05, t1f:.08, spg:.15, spf:.25, hint:.10 };
const MC_FACTOR = .6;
// Taal: een goed antwoord bij meerkeuze telt voor 60% als het leerdoel ook een open vorm heeft (zelf schrijven is het doel).
// Leesvragen zijn altijd meerkeuze (zoals in de doorstroomtoets): die tellen volledig.
const AUTO_SEC = 5;                      // binnen 5 seconden goed (incl. tikken of typen op de iPad) = geautomatiseerd
// Leerdoelen met een open vorm gelden pas als beheerst (80%) na minstens één goed open antwoord. Alleen voor
// leerdoelen die na deze versie voor het eerst geoefend worden (og===0), zodat bestaande voortgang niet zakt.
const heeftOpen = ld => !!(ld&&ld.antw&&!ld.opties);
const ldS = id => S.ld[id] || {b:0,n:0,tr:0,rij:0,frij:0,l:0,u:0};
const domKey = (n,d) => n+'.'+d;

// beheersing van een domein op een niveau = gemiddelde van de leerdoelen (niet geoefend = 0)
const telMee = x => !x.sinds || (S&&S.aangemaakt&&S.aangemaakt>=x.sinds) || ldS(x.id).n>0;   // uitbreiding: ongeoefende nieuwe leerdoelen tellen bij oudere accounts nog niet mee
function domB(n,d){ const l=ldsVan(n,d).filter(telMee); if(!l.length) return 0; return Math.round(l.reduce((s,x)=>s+ldS(x.id).b,0)/l.length) }
function subB(n,d,sub){ const l=ldsVan(n,d,sub).filter(telMee); if(!l.length) return null; return Math.round(l.reduce((s,x)=>s+ldS(x.id).b,0)/l.length) }
function nivB(n){ return Math.round(DOMEINEN.reduce((s,d)=>s+domB(n,d.id),0)/DOMEINEN.length) }
const medaille = b => [...MEDAILLES].reverse().find(m=>b>=m.min)||null;
function domStatus(n,d){
  if(S.diplomas[n]) return 'beheerst';
  const b=domB(n,d); const x=S.dom[domKey(n,d)]||{};
  if(x.herk&&b<DREMPEL) return 'herkansing';
  return b>=DREMPEL?'check':'oefenen';
}
const toetsOpen = n => DOMEINEN.every(d=>domB(n,d.id)>=DREMPEL) && !S.diplomas[n] && (!S.klasinst||S.klasinst.toetsVrij!==false);
// aandachtspunten: zwakste onderdelen van een domein op het huidige niveau
function aandachtspunten(n,d,max=3){
  return (SUBDOMEINEN[d]||[]).map(s=>({s,b:subB(n,d,s.id)})).filter(x=>x.b!==null&&x.b<DREMPEL).sort((a,b)=>a.b-b.b).slice(0,max);
}

// ---------- verwerken van een antwoord ----------
// res: {goed, zeker(bool|null), gegeven, juist, mis, fouttype}
function verwerk(it,res){
  const ld=LD[it.ld]; const x=Object.assign({},ldS(it.ld)); const nu=Date.now();
  const zelfstandig = it.trede===3 && it.bron!=='instap-oefen';
  // 1. beheersing
  let w;
  if(it.bron==='spiegel') w=res.goed?GEWICHT.spg:GEWICHT.spf;
  else if(it.trede===1) w=res.goed?GEWICHT.t1g:GEWICHT.t1f;
  else if(it.trede===2) w=res.goed?GEWICHT.t2g:GEWICHT.t2f;
  else if(res.metHint) w=res.goed?GEWICHT.hint:GEWICHT.t3gf;
  else if(res.zeker===false) w=res.goed?GEWICHT.t3gg:GEWICHT.t3gf;
  else w=res.goed?GEWICHT.t3zg:GEWICHT.t3zf;
  if(it.trede===1&&!res.goed) w=0;                 // checkvraag fout: geen straf, wel extra uitleg
  if(res.goed&&it.vorm==='mc'&&it.trede===3&&ld.antw) w*=MC_FACTOR;   // er bestaat ook een open vorm: meerkeuze telt minder   // gokkans
  if(x.n===0&&x.og===undefined) x.og=0;
  if(res.goed&&!res.metHint&&it.trede===3&&['open','sab','tik','volgorde'].includes(it.vorm)) x.og=(x.og||0)+1;
  x.b = rondaf(x.b + w*((res.goed?100:0)-x.b),1);
  if(x.og===0&&heeftOpen(ld)&&x.b>=DREMPEL) x.b=DREMPEL-1;
  // tempo bij automatiseren (tafels, sommen tot 20): lopend gemiddelde van de tijd bij goede antwoorden, los van de beheersing
  if(ld.auto&&res.goed&&!res.metHint&&it.trede===3&&Q&&Q.t0){ const sec=Math.min(60,(Date.now()-Q.t0)/1000); x.tempo=x.tempo?rondaf(.7*x.tempo+.3*sec,1):rondaf(sec,1); x.snel=(x.snel||0)+(sec<=AUTO_SEC?1:0) }
  if(zelfstandig||it.bron==='spiegel') x.n++;
  // itemanalyse: eerste zelfstandige pogingen (geen herhaling/spiegel) → p-waarde per leerdoel voor de docent
  if(it.trede===3&&!['spiegel','herhaal','instap','onderhoud','succes'].includes(it.bron)){ x.p3=(x.p3||0)+1; if(res.goed) x.g3=(x.g3||0)+1; else if(res.zeker===true) x.zf3=(x.zf3||0)+1 }
  // 2. treden (faded examples)
  if(it.bron==='spiegel'){ if(!res.goed) x.tr=Math.min(x.tr||3,2) }
  else if(x.tr===0){ x.tr = res.goed ? (res.zeker!==false?3:2) : 1 }      // instapvraag van een nieuw leerdoel
  else if(it.trede===1){ x.tr=2 }
  else if(it.trede===2){ if(res.goed){ x.tr=3; x.frij=0 } else { x.frij=(x.frij||0)+1; if(x.frij>=2){ x.tr=1; x.frij=0 } } }
  else if(res.metHint){ x.rij=0; if(!res.goed){ x.frij=(x.frij||0)+1; if(x.frij>=2){ x.tr=2; x.frij=0 } } }
  else { if(res.goed){ x.rij=(x.rij||0)+1; x.frij=0 } else { x.rij=0; x.frij=(x.frij||0)+1; if(x.frij>=2){ x.tr=2; x.frij=0 } } }
  // signaal 'snel klikken': 5 van de laatste 10 zelfstandige antwoorden binnen 3 seconden én fout = waarschijnlijk niet gelezen
  if(it.trede===3&&Q&&Q.t0&&!res.metHint){ const sec=(Date.now()-Q.t0)/1000; S.klik=(S.klik||[]).concat([sec<3&&!res.goed?1:0]).slice(-10);
    if(S.klik.length>=10&&S.klik.reduce((a,b)=>a+b,0)>=5&&S.klikSignaal!==vandaag()){ S.klikSignaal=vandaag(); S.klik=[]; event({t:'signaal',soort:'snel klikken',niveau:S.niv}) } }
  onderhoudBij(it,res,x);
  x.l=nu; x.u=nu; S.ld[it.ld]=x;
  // 3. foutenbank
  if(it.trede===3||it.bron==='spiegel') foutenbank(it,res.metHint&&res.goed?Object.assign({},res,{goed:false,zeker:res.zeker1}):res);
  // 4. tellers, recente resultaten (voor niveau omlaag), domeinstatus
  S.aantal=(S.aantal||0)+1; if(res.goed) S.goed=(S.goed||0)+1;
  if(it.niv===S.niv&&it.trede===3&&it.bron!=='spiegel'){ if(S.recNiv!==S.niv){S.rec=[];S.recNiv=S.niv} S.rec=S.rec.concat([res.goed?1:0]).slice(-24) }
  werkDomBij(it.niv,it.dom);
  // 5. log voor de Sheet
  if(!res.goed&&it.trede!==1) event({t:'fout',niveau:it.niv,domein:it.dom,leerdoel:it.ld,opgave:it.key,type:TREDE_LABEL[it.vorm]||it.vorm,trede:it.trede,
    gegeven:res.gegeven,juist:res.juist,zeker:res.zeker,fouttype:res.fouttype||(res.mis?'Misconceptie: '+res.mis:''),misc:misTag(res.fb,res.mis),regelkaart:!!it.rkGebruikt});
  if(it.bron==='spiegel'&&Q&&Q.vorigeFout) event({t:'fout',eid:Q.vorigeFout+'-sp',niveau:it.niv,domein:it.dom,leerdoel:it.ld,opgave:it.key,type:'Spiegelvraag',trede:3,gegeven:res.gegeven,juist:res.juist,zeker:res.zeker,spiegelGoed:res.goed});
  badgesBijwerken();
  bewaar();
}
function werkDomBij(n,d){
  const k=domKey(n,d); const oud=S.dom[k]||{}; const b=domB(n,d);
  const nieuw=Object.assign({},oud,{b,n:(oud.n||0)+1,l:Date.now(),u:Date.now()});
  if(oud.herk&&b>=DREMPEL) nieuw.herk=false;
  nieuw.st=domStatus(n,d); S.dom[k]=nieuw;
}

// ---------- foutenbank ----------
// één item per leerdoel; komt terug in dezelfde sessie (na 6-10 vragen) en daarna na 1 en 3 dagen.
// opgelost na 2 keer achter elkaar zelfstandig goed (3 keer bij "Zeker én fout").
function foutenbank(it,res){
  const k=it.ld; const f=S.fb[k]; const nu=Date.now();
  if(it.bron==='herhaal'&&f&&!f.opgelost){
    const g=Object.assign({},f,{u:nu});
    if(res.goed){ g.rij=(g.rij||0)+1; if(g.rij>=g.nodig){ g.opgelost=true; g.opgelostOp=nu } else { g.dueN=1e12; g.dueT=nu+[1,1,3][g.rij]*864e5 } }
    else { g.rij=0; g.dueN=S.aantal+6; g.dueT=0; if(res.zeker!==false){ g.zf=true; g.nodig=3 } g.gegeven=res.gegeven; g.juist=res.juist; g.keer=(g.keer||1)+1 }
    g.geparkeerd=false; S.fb[k]=g; return;
  }
  // Frustratie-noodrem: is na hint en uitleg ook de spiegelvraag fout, dan komt dit leerdoel niet nog eens in deze
  // ronde terug. We parkeren het voor 2 dagen; de leerling krijgt eerst een opgave die hij al beheerst (succesItem).
  if(it.bron==='spiegel'&&!res.goed&&f&&!f.opgelost){ S.fb[k]=Object.assign({},f,{dueN:1e12,dueT:nu+NOODREM_DAGEN*864e5,geparkeerd:true,u:nu}); return }
  if(res.goed||it.bron==='spiegel') return;
  const zf=res.zeker!==false;
  const basis=f&&!f.opgelost?f:{keer:0,t0:nu};
  S.fb[k]=Object.assign({},basis,{ld:it.ld,niv:it.niv,dom:it.dom,sub:it.sub,vorm:it.vorm,gegeven:res.gegeven,juist:res.juist,zeker:res.zeker,
    zf:!!(basis.zf||zf), nodig:(basis.zf||zf)?3:2, rij:0, keer:(basis.keer||0)+1, dueN:S.aantal+6+Math.floor(Math.random()*5), dueT:0, opgelost:false, t:nu, u:nu});
}
const NOODREM_DAGEN = 2;
// Na de noodrem: een opgave uit een leerdoel dat de leerling al beheerst (liefst hetzelfde domein), zodat de ronde
// verdergaat met een succeservaring. Geen beheerst leerdoel? Dan een leerdoel van het niveau eronder. Anders null.
function succesItem(ctx,nietLd){
  const niv=ctx.niv||S.niv, dom=LD[nietLd]?LD[nietLd].dom:ctx.dom;
  const vrij=l=>l.id!==nietLd&&!(S.fb[l.id]&&!S.fb[l.id].opgelost)&&!l.oefen;
  const kan=l=>vrij(l)&&ldS(l.id).b>=DREMPEL&&ldS(l.id).tr===3;
  const lijsten=[LDS.filter(l=>l.niv<=niv&&l.dom===dom&&kan(l)), LDS.filter(l=>l.niv<=niv&&kan(l)), LDS.filter(l=>l.niv===niv-1&&l.dom===dom&&vrij(l))];
  const kand=lijsten.find(x=>x.length); if(!kand) return null;
  kand.sort((a,b)=>ldS(b.id).b-ldS(a.id).b);
  const it=itemVoor(kand[Math.floor(Math.random()*Math.min(3,kand.length))].id); if(!it) return null; it.bron='succes'; return it;
}
const fbOpen = () => Object.entries(S.fb).filter(([k,f])=>!f.opgelost&&LD[k]);
const fbDue = () => fbOpen().filter(([k,f])=>(f.dueN<=S.aantal)||(f.dueT&&f.dueT<=Date.now()));

// ---------- welke vraag komt nu? ----------
// ctx: {modus:'slim'|'domein'|'sub'|'ld'|'tijdvak'|'fouten', niv, tv, dom, sub, ld, recent:[ldIds]}
function volgende(ctx){
  const niv=ctx.niv||S.niv; const recent=ctx.recent||[];
  const inScope = id => { const l=LD[id]; if(!l) return false;
    if(ctx.modus==='fouten'||ctx.modus==='herhaal') return true;
    if(ctx.modus==='ld') return id===ctx.ld;
    if(ctx.modus==='tijdvak') return l.tv===ctx.tv&&l.niv<=niv;
    if(l.niv!==niv && !(ctx.modus==='slim'&&l.niv<niv)) return false;
    if(ctx.dom&&l.dom!==ctx.dom) return false; if(ctx.sub&&l.sub!==ctx.sub) return false; return true };
  // 1. foutenbank (Zeker én fout eerst)
  const due=fbDue().filter(([k])=>inScope(k)).sort((a,b)=>(b[1].zf-a[1].zf)||(a[1].t-b[1].t));
  const kans = ctx.modus==='fouten'||ctx.modus==='herhaal'?1 : due.length&&due[0][1].zf?.6:.35;
  if(due.length&&Math.random()<kans) return maakItem(due[0][0],{trede:3,vorm:LD[due[0][0]].antw?'open':'mc',bron:'herhaal'});
  if(ctx.modus==='fouten'){ const open=fbOpen().sort((a,b)=>(b[1].zf-a[1].zf)||(a[1].t-b[1].t)); if(open.length) return maakItem(open[0][0],{trede:3,vorm:LD[open[0][0]].antw?'open':'mc',bron:'herhaal'}); return null }
  // 1b. herhaalmomenten (gespreide herhaling van beheerste leerdoelen)
  if(['slim','domein','herhaal'].includes(ctx.modus)){ const od=onderhoudDue().filter(([k])=>ctx.modus==='herhaal'||(LD[k].niv<=niv&&(!ctx.dom||LD[k].dom===ctx.dom)&&!recent.includes(k)));
    if(od.length&&(ctx.modus==='herhaal'||Math.random()<.3)) return maakItem(od[0][0],{trede:3,bron:'onderhoud'}); }
  if(ctx.modus==='herhaal') return null;
  if(ctx.modus==='ld') return itemVoor(ctx.ld);
  // oefenen per tijdvak (vanuit de tijdlijn): alle leerdoelen van dat tijdvak tot en met het eigen niveau, zwakste eerst
  if(ctx.modus==='tijdvak'){ const tk=LDS.filter(l=>l.tv===ctx.tv&&l.niv<=niv); if(tk.length){
    const sc=l=>{ const x=ldS(l.id); return (100-x.b)+(x.tr===0?12:0)+Math.random()*25-(recent.slice(-2).includes(l.id)?40:0)-(x.b>=95?30:0) };
    tk.sort((a,b)=>sc(b)-sc(a)); return itemVoor(tk[0].id) } }
  // 2. interleaving: na 3 keer hetzelfde leerdoel een verwarbaar leerdoel
  const laatste=recent.slice(-3);
  if(laatste.length===3&&laatste.every(x=>x===laatste[0])){
    const opties=(LD[laatste[0]].verwar||[]).filter(id=>LD[id]&&LD[id].niv<=niv);
    if(opties.length) return itemVoor(opties[Math.floor(Math.random()*opties.length)]);
  }
  // 3. domein kiezen (slim: zwakste domein krijgt voorrang) en daarbinnen het zwakste leerdoel
  let doms=ctx.dom?[ctx.dom]:DOMEINEN.map(d=>d.id);
  if(doms.length>1){
    const g=doms.map(d=>Math.max(5,105-domB(niv,d))+(recent.length&&LD[recent[recent.length-1]]?.dom===d?-20:0));
    let t=Math.random()*g.reduce((a,b)=>a+Math.max(1,b),0); let i=0; for(;i<g.length;i++){ t-=Math.max(1,g[i]); if(t<=0) break } doms=[doms[Math.min(i,doms.length-1)]];
  }
  let kand=LDS.filter(l=>l.niv===niv&&l.dom===doms[0]&&(!ctx.sub||l.sub===ctx.sub));
  // af en toe onderhoud van lagere niveaus; vaker (35%) in een domein waar de instaptoets een lager niveau aangaf, tot dat lagere niveau op 80% staat
  const prof=S.plaatsing&&S.plaatsing.profiel&&S.plaatsing.profiel[doms[0]]; const zwakDom=ctx.modus==='slim'&&prof&&prof<niv&&domB(prof,doms[0])<DREMPEL;
  if(ctx.modus==='slim'&&Math.random()<(zwakDom?.35:.12)){ const lager=LDS.filter(l=>l.niv<niv&&l.niv>=(zwakDom?prof:niv-2)&&l.dom===doms[0]); if(lager.length) kand=lager }
  if(!kand.length) kand=LDS.filter(l=>l.niv===niv);
  const score=l=>{ const x=ldS(l.id); return (100-x.b) + (x.tr===0?12:0) + Math.random()*25 - (recent.slice(-2).includes(l.id)?40:0) - (x.b>=95?30:0) };
  kand.sort((a,b)=>score(b)-score(a));
  return itemVoor(kand[0].id);
}
// Afwisselregel: nooit meer dan twee keer achter elkaar meerkeuze als het leerdoel ook een andere vorm heeft.
function itemVoor(id){ const x=ldS(id), opt={trede:x.tr===0?3:x.tr,bron:x.tr===0?'nieuw':'oefen'};
  let it=maakItem(id,opt);
  const h=(typeof SES!=='undefined'&&SES&&SES.soort==='oefen')?(SES.vormen=SES.vormen||[]):null;
  if(h&&it.vorm==='mc'&&h.slice(-2).length===2&&h.slice(-2).every(v=>v==='mc')){
    const ld=LD[id]; let vs=[...new Set(vormen(ld))].filter(v=>v!=='mc');
    if(typeof invoerStap==='function'&&invoerStap(ld)==='tik') vs=vs.filter(v=>TIKVORMEN.includes(v));
    for(const vorm of shuffle(vs)){ const n=maakItem(id,Object.assign({},opt,{vorm})); if(n.vorm!=='mc'){ it=n; break } } }
  if(h){ h.push(it.vorm); if(h.length>10) h.shift() }
  return it }

// ---------- niveau omlaag ----------
// als op het huidige niveau 24 zelfstandige vragen gemaakt zijn en minder dan 40% goed is, gaat de leerling een niveau terug
// Eerder ingrijpen: na 10 zelfstandige vragen onder 40% komen bij de zwakste leerdoelen de uitgewerkte voorbeelden
// terug en krijgt de docent een signaal "vastgelopen" (één keer per niveau).
function checkVastgelopen(){
  if(!S.niv||S.recNiv!==S.niv||S.rec.length<10) return false;
  const laatste=S.rec.slice(-10); if(laatste.reduce((a,b)=>a+b,0)/10>=.4) return false;
  S.vast=S.vast||{}; if(S.vast[S.niv]) return false; S.vast=Object.assign({},S.vast,{[S.niv]:Date.now()});
  const zwak=LDS.filter(l=>l.niv===S.niv&&ldS(l.id).n>0&&l.stappen).sort((a,b)=>ldS(a.id).b-ldS(b.id).b).slice(0,4);
  zwak.forEach(l=>{ const x=ldS(l.id); if(x.tr===3) S.ld[l.id]=Object.assign({},x,{tr:2,frij:0,u:Date.now()}) });
  event({t:'signaal',soort:'vastgelopen',niveau:S.niv,leerdoelen:zwak.map(l=>l.id).join(' '),pGoed:Math.round(100*laatste.reduce((a,b)=>a+b,0)/10)});
  bewaar(); return true;
}
function checkNiveauOmlaag(){
  if(!S.niv||S.niv<=nivMin()||S.recNiv!==S.niv||S.rec.length<24) return false;
  const p=S.rec.reduce((a,b)=>a+b,0)/S.rec.length;
  if(p>=.4) return false;
  const van=S.niv; S.niv=van-1; S.rec=[]; S.recNiv=S.niv;
  event({t:'niveau',van,naar:S.niv,reden:'beheersing te laag'});
  bewaar(); return true;
}

// ---------- badges ----------
const BADGES = [
  {id:'start',e:'🚀',naam:'Gestart',uit:'Instaptoets gemaakt',test:()=>!!S.plaatsing},
  {id:'o100',e:'💯',naam:'100 opgaven',uit:'100 opgaven gemaakt',test:()=>S.aantal>=100},
  {id:'o500',e:'🏋️',naam:'500 opgaven',uit:'500 opgaven gemaakt',test:()=>S.aantal>=500},
  {id:'sab',e:'🕵️',naam:'Saboteur-jager',uit:'10 Saboteurs ontmaskerd (fout in een tekst gevonden en verbeterd)',test:()=>(S.sabGoed||0)>=10},
  {id:'fb10',e:'🧹',naam:'Opruimer',uit:'10 fouten uit je foutenbank opgelost',test:()=>Object.values(S.fb).filter(f=>f.opgelost).length>=10},
  {id:'zilver4',e:'🎯',naam:'Klaar voor de check',uit:'Alle zes domeinen op zilver',test:()=>S.niv&&DOMEINEN.every(d=>domB(S.niv,d.id)>=80)},
  {id:'dip1',e:'🎓',naam:'Eerste diploma',uit:'Een niveautoets gehaald',test:()=>Object.keys(S.diplomas).length>=1},
  {id:'po',e:'🏅',naam:'Klaar voor de brugklas',uit:'Niveautoets van Niveau 8 gehaald: de hele tijdlijn',test:()=>!!S.diplomas[8]},
  {id:'k3',e:'🏅',naam:'Moderne tijd',uit:'Niveautoets van Niveau 11 gehaald',test:()=>!!S.diplomas[11]},
  {id:'alle',e:'🏆',naam:'Natuurkenner',uit:'Niveautoets van Niveau 12 gehaald',test:()=>!!S.diplomas[12]}
];
function badgesBijwerken(){ BADGES.forEach(b=>{ if(!S.badges.includes(b.id)&&b.test()){ S.badges=S.badges.concat([b.id]); setTimeout(()=>melding(`${b.e} Badge: ${b.naam}`),600) } }) }

// ===== Voortgangsgrafieken (huisstijlkleuren): ringen, donuts en het onderdelenwiel =====
function boog(cx,cy,r,a0,a1){ // a in graden, 0 = boven, met de klok mee
  const p=a=>[cx+r*Math.sin(a*Math.PI/180), cy-r*Math.cos(a*Math.PI/180)];
  const [x0,y0]=p(a0),[x1,y1]=p(a1); return `M${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 ${a1-a0>180?1:0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
}
// concentrische ringen (totaaloverzicht): vals [{b,k,label}]
function ringenSvg(vals,midden){
  const S0=230,c=S0/2; let o='';
  vals.forEach((v,i)=>{ const r=c-14-i*19;
    o+=`<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="var(--ring)" stroke-width="13"/>`;
    if(v.b>0) o+=`<path d="${boog(c,c,r,0,Math.min(359.9,3.6*v.b))}" fill="none" stroke="${v.k}" stroke-width="13" stroke-linecap="round"/>`;
  });
  o+=`<text x="${c}" y="${c+4}" text-anchor="middle" class="ringgetal">${esc(midden)}</text>`;
  return `<svg class="ringen" viewBox="0 0 ${S0} ${S0}" role="img" aria-label="Totaaloverzicht">${o}</svg>`;
}
function donutSvg(b,k,klein=false){
  const S0=klein?90:130,c=S0/2,r=c-12,sw=klein?11:15;
  return `<svg class="donut" viewBox="0 0 ${S0} ${S0}" role="img" aria-label="${b}%"><circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="var(--ring)" stroke-width="${sw}"/>${b>0?`<path d="${boog(c,c,r,0,Math.min(359.9,3.6*b))}" fill="none" stroke="${k}" stroke-width="${sw}" stroke-linecap="round"/>`:''}<text x="${c}" y="${c+(klein?6:8)}" text-anchor="middle" class="donutgetal" style="font-size:${klein?19:26}px">${b}%</text></svg>`;
}
// onderdelenwiel: taartpunten = onderdelen, ringen = niveau 1 (binnen) t/m 12 (buiten)
function wielSvg(dom,huidig){
  const subs=SUBDOMEINEN[dom]; const k=DOM[dom].k; const m=subs.length; const W=520,c=W/2, r0=48, dr=Math.floor(196/NIVEAUS.length), gap=3;
  let o='';
  subs.forEach((s,i)=>{
    const a0=i*360/m+gap/2, a1=(i+1)*360/m-gap/2;
    for(let n=1;n<=NIVEAUS.length;n++){
      const ri=r0+(n-1)*dr, ro=ri+dr-2; const b=subB(n,dom,s.id);
      const p=a=>[c+Math.sin(a*Math.PI/180),-Math.cos(a*Math.PI/180)];
      const [sx,sy]=p(a0),[ex,ey]=p(a1); const gr=a1-a0>180?1:0;
      const d=`M${(c+ (sx-c)*ri).toFixed(1)} ${(c+sy*ri).toFixed(1)} A${ri} ${ri} 0 ${gr} 1 ${(c+(ex-c)*ri).toFixed(1)} ${(c+ey*ri).toFixed(1)} L${(c+(ex-c)*ro).toFixed(1)} ${(c+ey*ro).toFixed(1)} A${ro} ${ro} 0 ${gr} 0 ${(c+(sx-c)*ro).toFixed(1)} ${(c+sy*ro).toFixed(1)} Z`;
      const op = b===null?0: b>=DREMPEL?1: b>=50?.62: b>0?.32:.1;
      const fill = b===null?'var(--ring-leeg)':k;
      o+=`<path d="${d}" fill="${fill}" fill-opacity="${b===null?1:Math.max(op,.1)}" stroke="${n===huidig?'var(--ink)':'none'}" stroke-width="${n===huidig?1.5:0}" class="wielcel" data-sub="${s.id}" data-n="${n}" onclick="go('domein',{dom:'${dom}',niv:${n},sub:'${s.id}'})"><title>${esc(s.naam)} · Niveau ${n}${b===null?' (geen opgaven)':': '+b+'%'}</title></path>`;
    }
    const am=(a0+a1)/2, rl=r0+NIVEAUS.length*dr+18, lx=c+rl*Math.sin(am*Math.PI/180), ly=c-rl*Math.cos(am*Math.PI/180);
    const anchor=Math.abs(lx-c)<20?'middle':lx>c?'start':'end';
    o+=`<text x="${lx.toFixed(1)}" y="${(ly+5).toFixed(1)}" text-anchor="${anchor}" class="wiellabel">${esc(s.naam)}</text>`;
  });
  o+=`<circle cx="${c}" cy="${c}" r="${r0-6}" fill="var(--kaart)" stroke="var(--lijn)"/><text x="${c}" y="${c-4}" text-anchor="middle" class="wielmidden">Niveau</text><text x="${c}" y="${c+22}" text-anchor="middle" class="wielmidden groot">${huidig||'–'}</text>`;
  return `<svg class="wiel" viewBox="-130 -10 ${W+260} ${W+20}" role="img" aria-label="Voortgang per onderdeel en niveau">${o}</svg>`;
}

// Natuur & Techniek op Niveau © 2026 Op Niveau. Alle rechten voorbehouden. Zie LICENSE.
// ===== Hulpfuncties voor de vragenbank =====
// Elke vraag staat als één regel: 'band|onderdeel|vraag|goed|fout|fout|fout|uitleg'.
// band 1 = groep 3–4 (Niveau 1–2), band 2 = groep 5–6 (Niveau 3–5), band 3 = groep 7–8 (Niveau 6–8),
// band 4 = onderbouw voortgezet onderwijs (Niveau 9–12). Een leerdoel op niveau n kiest uit zijn eigen band en de
// band eronder: zo komt de stof van vorig jaar steeds terug (spiraal), maar nooit stof van een hoger niveau.
const TEKSTEN = [];   // (taal-app: leesteksten) hier niet gebruikt, wel verwacht door de controlescripts
const ODD = (a,n,r,uit=[]) => { const s=new Set(uit.map(x=>String(x).toLowerCase())); const o=[]; for(const x of r.shuffle(a)){ const k=String(x).toLowerCase(); if(!s.has(k)){ s.add(k); o.push(x) } if(o.length>=n) break } return o };
// meerkeuze-leerdoel: maak(r) geeft {vraag, goed, fout:[...], uitleg}
function MC(def){
  const d=Object.assign({
    gen:r=>{ const v=def.maak(r); v.fout=ODD(v.fout,3,r,[v.goed]); return v },
    vraag:v=>v.vraag,
    opties:v=>[[v.goed,true]].concat(v.fout.map(f=>{ const id=v.denk&&v.denk[f]; return id&&DENKFOUTEN[id]?[f,false,DENKFOUTEN[id].weerleg,id]:v.ofb&&v.ofb[f]?[f,false,v.ofb[f],v.tag||def.tag||'']:[f,false,v.fb||'',v.tag||def.tag||''] })),
    goedUitleg:v=>v.uitleg||'',
    fig:v=>v.schema&&SCHEMA[v.schema]||''
  },def);
  // invulvraag: zelf typen (open), met meerkeuze als tikvorm voor jonge leerlingen en in de toets
  if(def.open){ d.antw=v=>v.open; d.alt=v=>(v.alt||[]).filter(Boolean); d.fouten=v=>v.fout.map(f=>[f,v.ofb&&v.ofb[f]||v.fb||'Dat klopt niet. Kijk nog eens naar de uitleg.']); d.tikfout=true }
  return L(d);
}
const Cap = s => s.charAt(0).toUpperCase()+s.slice(1);
const band = n => n<=2?1:n<=5?2:n<=8?3:4;
const BANDNAAM = {1:'groep 3 en 4',2:'groep 5 en 6',3:'groep 7 en 8',4:'klas 1 tot en met 3'};
// alle vragen van een domein, per onderdeel en band
const VRAGEN = {};   // VRAGEN[dom] = [{b,sub,vraag,goed,fout,uitleg,dom}]
function vragen(dom,regels){
  VRAGEN[dom]=(VRAGEN[dom]||[]).concat(regels.map(x=>{ const d=x.split('|').map(y=>y.trim());
    if(d.length!==8) throw new Error('Vraag met '+d.length+' delen in '+dom+': '+x);
    const sm=d[2].match(/^\{(\w+)\}\s*(.*)$/); if(sm) d[2]=sm[2];
    // fout antwoord: '!id!tekst' = bekende denkfout; 'tekst § uitleg' = eigen uitleg waarom dit antwoord niet klopt
    const denk={}, ofb={}; const fout=d.slice(4,7).map(f=>{ const m=f.match(/^!(\w+)!(.*)$/); if(m){ denk[m[2]]=m[1]; f=m[2] }
      const [t,u]=f.split('§').map(y=>y.trim()); if(u) ofb[t]=u; return t });
    return {dom,b:+d[0],sub:d[1],vraag:d[2],goed:d[3],fout,uitleg:d[7],denk:Object.keys(denk).length?denk:null,ofb:Object.keys(ofb).length?ofb:null,schema:sm?sm[1]:null} }));
}
// ===== Schema's bij vragen (zie n8zx-schemas.js): een vraag die begint met '{id}' krijgt de tekening SCHEMA[id] erbij =====
const SCHEMA = {};
// ===== Denkfouten (zie n8zz-denkfouten.js en misconcepties.js) =====
// Een fout antwoord dat een bekende denkfout is, schrijf je als '!id!tekst'. Wie dat antwoord kiest, krijgt de weerlegging
// ("Veel mensen denken …, maar …") en de docent ziet de denkfout in het overzicht.
const DENKFOUTEN = {};
function denkfout(id,dom,naam,weerleg,tip){ DENKFOUTEN[id]={id,dom,naam,weerleg,tip} }
// een bestaande vraag achteraf aan een denkfout koppelen: het foute antwoord 'fout' bij de vraag 'vraag'
function koppelDenkfout(dom,vraag,fout,id){
  const q=(VRAGEN[dom]||[]).find(x=>x.vraag===vraag); if(!q||!q.fout.includes(fout)) throw new Error('koppelDenkfout: niet gevonden: '+vraag+' / '+fout);
  q.denk=Object.assign(q.denk||{},{[fout]:id});
}
// vragen voor een leerdoel op niveau n: eigen band plus de band eronder (op niveau 1–2 alleen band 1)
const vragenVoor = (dom,sub,n) => { const b=band(n); return (VRAGEN[dom]||[]).filter(q=>q.sub===sub&&(q.b===b||q.b===b-1)) };
// een denkfout-categorie per foutief antwoord: zie misconcepties.js (herkend aan de uitleg)
// Uitleg vooraf (zie intro.js): INTRO['dom.onderdeel'][band] = {tekst:[alinea's], woorden:[[woord, betekenis]]}.
// intro(dom, onderdeel, band, 'alinea | alinea', 'woord = betekenis; woord = betekenis')
const INTRO = {};
function intro(dom,sub,b,tekst,woorden){
  const k=dom+'.'+sub; INTRO[k]=INTRO[k]||{};
  INTRO[k][b]={tekst:tekst.split('|').map(x=>x.trim()).filter(Boolean),woorden:(woorden||'').split(';').map(x=>x.trim()).filter(Boolean).map(x=>{ const i=x.indexOf('='); if(i<0) throw new Error('INTRO-woord zonder =: '+x); return [x.slice(0,i).trim(),x.slice(i+1).trim()] })};
}

// ===== Domein Mens en gezondheid (M): bouw van het lichaam, zintuigen en zenuwen, gezond leven en groeien =====
// Kerndoelen mens en natuur: de mens als organisme (bouw en werking van het lichaam), gezondheid en leefstijl.
vragen('M',[
 // ---------- bouw van je lichaam ----------
 '1|lichaam|Waar zit je hart?|In je borst|In je hoofd § In je hoofd zitten je hersenen. Je hart zit in je borst, een beetje links.|In je been|In je voet|Je hart zit in je borst, een beetje naar links. Leg je hand erop, dan voel je het kloppen.',
 '1|lichaam|Wat doet je hart?|Het pompt bloed door je lichaam|Het laat je denken en dromen|Het maakt je eten klein|Het blaast lucht in je longen § Lucht in je longen komt door ademen met je longen en middenrif, niet door je hart.|Je hart is een spier die de hele dag bloed rondpompt.',
 '1|lichaam|Waar denk je mee?|Met je hersenen|Met je maag|Met je hart § Je hart pompt bloed. Denken doe je met je hersenen in je hoofd.|Met je longen|Je hersenen zitten in je hoofd. Daarmee denk, leer en onthoud je.',
 '1|lichaam|Wat zit er onder je huid, waardoor je stevig staat?|Botten|Water|Lucht|Zand § Zand zit niet in je lichaam. Je botten maken je stevig.|Je botten vormen samen je skelet. Daardoor sta je stevig.',
 '1|lichaam|Waar gaat je eten heen als je het doorslikt?|Naar je maag|Naar je longen § Lucht gaat naar je longen. Eten gaat via je slokdarm naar je maag.|Naar je hart|Naar je hersenen|Via je slokdarm gaat je eten naar je maag.',
 '1|lichaam|Waarmee adem je lucht in?|Met je longen|Met je maag § Je maag is voor eten. Lucht adem je in met je longen.|Met je botten|Met je oren|Je longen zitten in je borst. Ze vullen zich met lucht als je inademt.',
 '1|lichaam|Wat beschermt je hersenen?|Je schedel|Je haren § Haren houden je hoofd warm, maar het harde bot van je schedel beschermt je hersenen.|Je oren|Je tanden|Je schedel is een stevig bot om je hersenen heen.',
 '2|lichaam|Wat is de taak van je skelet?|Steun geven, beschermen en helpen bewegen|Voedsel verteren en opnemen in je bloed § Voedsel verteren doet je spijsverteringsstelsel. Je skelet zijn je botten: die steunen en beschermen.|Bloed rondpompen naar je hele lichaam § Bloed rondpompen doet je hart. Je skelet is het geraamte van botten.|Zuurstof opnemen uit de lucht|Je skelet geeft je lichaam steun, beschermt organen en samen met je spieren kun je bewegen.',
 '2|lichaam|Hoe heet de plek waar twee botten beweeglijk aan elkaar zitten?|Een gewricht|Een spier § Een spier trekt aan een bot. De plek waar twee botten beweeglijk aan elkaar zitten, heet een gewricht.|Een pees|Een orgaan § Een orgaan is een deel met een taak, zoals je hart. Een gewricht is de plek waar botten bewegen.|Je knie en je elleboog zijn gewrichten: daar kunnen botten ten opzichte van elkaar bewegen.',
 '2|lichaam|Welk orgaan haalt zuurstof uit de lucht?|De longen|De maag § Je maag verteert eten. Zuurstof uit de lucht komt in je bloed via je longen.|De nieren § Je nieren maken je bloed schoon en maken urine. Zuurstof uit de lucht halen doen je longen.|De lever|In je longen gaat zuurstof uit de lucht over in je bloed.',
 '2|lichaam|Wat doen je spieren?|Ze trekken aan je botten zodat je beweegt|Ze maken nieuw bloed voor je lichaam § Nieuw bloed wordt gemaakt in het beenmerg binnen in je botten, niet door je spieren.|Ze verteren het eten in je buik|Ze geven je botten kalk zodat ze sterk worden § Kalk komt uit je eten, zoals melk. Spieren trekken aan je botten.|Een spier kan alleen trekken. Door aan je botten te trekken kun je bewegen.',
 '2|lichaam|Welke ribben beschermen je hart en longen?|Je ribbenkast|Je ruggengraat § De ruggengraat zit in je rug. De ribben vormen samen je ribbenkast.|Je bekken § Je bekken zit onderaan je romp, bij je heupen. Je hart en longen zitten hoger, achter je ribben.|Je schedel|De ribbenkast ligt als een kooi om je hart en longen.',
 '2|lichaam|Wat is de ruggengraat?|Een rij botjes in je rug die je rechtop houdt|Een sterke spier in je buik die je rechtop houdt § Een spier is zacht en kan trekken. De ruggengraat is een rij harde botjes.|Een orgaan in je hoofd dat je laat denken § Denken doe je met je hersenen. De ruggengraat is een rij wervels die je rechtop houdt.|Een lang bloedvat van je hoofd naar je benen|De ruggengraat bestaat uit wervels. Door het midden loopt het ruggenmerg.',
 '2|lichaam|Wat doen je nieren?|Ze halen afvalstoffen uit je bloed en maken urine|Ze pompen bloed rond door je hele lichaam § Bloed rondpompen is de taak van je hart. Nieren filteren je bloed.|Ze halen zuurstof uit de lucht die je inademt § Zuurstof uit de lucht halen doen je longen. Je nieren filteren afvalstoffen uit je bloed.|Ze maken verteringssap voor je maag|Je nieren filteren je bloed. De afvalstoffen plas je uit.',
 '3|lichaam|Welke weg neemt je eten door je lichaam?|Mond, slokdarm, maag, dunne darm, dikke darm|Mond, luchtpijp, longen, maag, darmen § De luchtpijp gaat naar je longen. Eten gaat via de slokdarm naar je maag.|Mond, maag, slokdarm, dikke darm, dunne darm § Kijk naar de volgorde: na je mond komt eerst de slokdarm en pas dan de maag. De dunne darm komt vóór de dikke darm.|Mond, slokdarm, longen, dunne darm, dikke darm|Dit is het verteringskanaal. In de dunne darm gaan voedingsstoffen je bloed in.',
 '3|lichaam|Waar gaan de meeste voedingsstoffen je bloed in?|In de dunne darm|In de slokdarm § De slokdarm is alleen een buis die eten naar je maag duwt. Daar wordt nog niets opgenomen.|In de mond|In de dikke darm § De dikke darm haalt vooral water terug. Voedingsstoffen gaan in de dunne darm het bloed in.|De wand van de dunne darm heeft heel veel plooitjes. Daar worden voedingsstoffen opgenomen.',
 '3|lichaam|Wat vervoert je bloed?|Zuurstof, voedingsstoffen en afvalstoffen|Alleen zuurstof, verder helemaal niets § Bloed vervoert veel meer: ook voedingsstoffen naar je cellen en afvalstoffen naar je nieren.|Alleen water, zout en suiker § Bloed vervoert veel meer dan water, zout en suiker: ook zuurstof en afvalstoffen.|Lucht, gal en speeksel voor je maag|Bloed brengt zuurstof en voedingsstoffen naar je cellen en neemt afvalstoffen mee.',
 '3|lichaam|Wat is het verschil tussen een slagader en een ader?|Een slagader voert bloed van het hart af, een ader naar het hart toe|Een ader voert bloed van het hart af, een slagader naar het hart toe § Precies andersom: een slagader voert bloed van het hart af, een ader terug naar het hart.|Een slagader zit alleen in je armen, een ader in je benen § Slagaders en aders zitten overal in je lichaam. Het verschil is de richting: weg van het hart of naar het hart toe.|Er is geen verschil, het zijn twee namen voor hetzelfde|Slagaders gaan van het hart weg, aders gaan terug naar het hart.',
 '3|lichaam|Wat gebeurt er in je longblaasjes?|Zuurstof gaat het bloed in en koolstofdioxide gaat eruit|Koolstofdioxide gaat het bloed in en zuurstof gaat eruit § Precies andersom: in de longblaasjes neemt het bloed zuurstof op en geeft het koolstofdioxide af.|Het eten wordt verteerd tot kleine stukjes § Eten verteren gebeurt in je maag en darmen. In je longen wisselen zuurstof en koolstofdioxide.|Er worden nieuwe rode bloedcellen gemaakt|In de longblaasjes wisselen zuurstof en koolstofdioxide van plaats.',
 '3|lichaam|Welk orgaan maakt gal en ruimt giftige stoffen op?|De lever|De longen § De longen nemen zuurstof op. Gal wordt gemaakt in de lever.|Het hart § Je hart pompt bloed rond, maar maakt geen gal en breekt geen giftige stoffen af. Dat doet de lever.|De milt|De lever maakt gal (voor vetvertering) en maakt giftige stoffen onschadelijk.',
 '3|lichaam|Waarom heeft je hart twee helften?|De ene helft pompt bloed naar de longen, de andere naar de rest van je lichaam|Zodat er nog één helft werkt als de andere helft kapotgaat of moe wordt § Je hart heeft geen reservehelft. Beide helften pompen tegelijk, elk naar een andere plek.|De ene helft pompt bloed naar je hoofd, de andere naar je armen en benen § Je hoofd, armen en benen krijgen bloed uit dezelfde helft. De andere helft stuurt bloed naar de longen.|De ene helft pompt het bloed rond, de andere helft maakt nieuw bloed aan|Je hebt een kleine en een grote bloedsomloop: twee pompen in één hart.',
 '4|lichaam|Wat is de kleinste levende eenheid van je lichaam?|Een cel|Een orgaan § Een orgaan bestaat uit heel veel cellen. De cel is het kleinste levende deel.|Een weefsel § Een weefsel bestaat uit heel veel cellen samen. De kleinste levende bouwsteen is één cel.|Een atoom|Alles wat leeft, bestaat uit cellen. Een atoom leeft niet.',
 '4|lichaam|Wat is de goede volgorde van klein naar groot?|Cel, weefsel, orgaan, orgaanstelsel|Orgaan, cel, weefsel, orgaanstelsel § Een orgaan is te groot om mee te beginnen. Begin bij het kleinste: de cel.|Weefsel, cel, orgaan, orgaanstelsel|Cel, orgaan, weefsel, orgaanstelsel § Weefsel komt vóór orgaan: een orgaan is gemaakt van verschillende weefsels.|Cellen samen vormen een weefsel, weefsels een orgaan, organen een orgaanstelsel.',
 '4|lichaam|Waar in de cel ligt het erfelijk materiaal (DNA)?|In de celkern|In het celmembraan § Het celmembraan is het vliesje om de cel. Het DNA ligt in de kern.|In het cytoplasma § Het cytoplasma is de vloeistof in de cel. Het erfelijk materiaal (DNA) zit in de celkern.|In de celwand|De celkern bevat het DNA: de bouwtekening van de cel.',
 '4|lichaam|Welk deel heeft een dierlijke cel NIET, maar een plantaardige cel wel?|Een celwand|Een celkern § Dieren- en mensencellen hebben ook een celkern. Alleen plantencellen hebben een stevige celwand.|Een celmembraan § Een celmembraan hebben alle cellen. Alleen plantencellen hebben daaromheen nog een stevige celwand.|Cytoplasma|Plantencellen hebben een stevige celwand (en vaak bladgroenkorrels). Dierlijke cellen niet.',
 '4|lichaam|Wat doen enzymen bij de vertering?|Ze knippen grote voedingsstoffen in kleine stukjes|Ze vervoeren zuurstof van je longen naar je darmen § Zuurstof wordt door je rode bloedcellen vervoerd. Enzymen knippen voedingsstoffen in kleine stukjes.|Ze maken het eten warm zodat het sneller smelt|Ze doden alle bacteriën die in je eten zitten § Bacteriën in je eten worden vooral door maagzuur gedood. Enzymen knippen voedingsstoffen klein.|Enzymen versnellen de afbraak van bijvoorbeeld zetmeel en eiwitten tot kleine deeltjes.',
 '4|lichaam|Welke bloedcellen vervoeren zuurstof?|Rode bloedcellen|Witte bloedcellen § Witte bloedcellen ruimen ziekteverwekkers op. Zuurstof wordt vervoerd door rode bloedcellen.|Bloedplaatjes § Bloedplaatjes helpen een wondje dicht te maken. Zuurstof vervoeren doen de rode bloedcellen.|Zenuwcellen|Rode bloedcellen bevatten hemoglobine, dat zuurstof bindt.',
 '4|lichaam|Wat is de functie van bloedplaatjes?|Ze zorgen dat bloed stolt bij een wondje|Ze vervoeren zuurstof door je lichaam § Zuurstof vervoeren doen rode bloedcellen. Bloedplaatjes zorgen dat het bloed stolt bij een wondje.|Ze maken antistoffen tegen ziektes § Antistoffen worden gemaakt door witte bloedcellen. Bloedplaatjes laten je bloed stollen.|Ze vervoeren suiker naar je spieren|Bloedplaatjes helpen een korstje te vormen zodat je niet blijft bloeden.',
 // ---------- zintuigen, zenuwen en bewegen ----------
 '1|zintuig|Waarmee ruik je?|Met je neus|Met je oren § Met je oren hoor je. Ruiken doe je met je neus.|Met je ogen|Met je handen|Je neus is je reukzintuig.',
 '1|zintuig|Waarmee hoor je?|Met je oren|Met je neus|Met je tong § Met je tong proef je. Horen doe je met je oren.|Met je voeten|Je oren vangen geluid op.',
 '1|zintuig|Waarmee proef je of iets zoet of zout is?|Met je tong|Met je oren § Met je oren hoor je. Proeven doe je met je tong.|Met je ogen|Met je haren|Op je tong zitten smaakpapillen.',
 '1|zintuig|Hoeveel zintuigen heb je?|Vijf|Twee|Tien § Je hebt vijf zintuigen: zien, horen, ruiken, proeven en voelen.|Honderd|Zien, horen, ruiken, proeven en voelen: dat zijn de vijf bekende zintuigen. Later leer je dat er nog meer zijn, zoals je evenwicht.',
 '1|zintuig|Waarmee voel je of iets warm of koud is?|Met je huid|Met je oren|Met je neus|Met je tanden § Je tanden zijn om te bijten. Warm en koud voel je met je huid.|In je huid zitten kleine voelers voor warm, koud, aanraking en pijn.',
 '1|zintuig|Waarom knipper je met je ogen?|Om je ogen schoon en nat te houden|Om je ogen even rust te geven van licht|Om beter te kunnen horen|Om je ogen warm te houden § Knipperen maakt je ogen niet warm. Het verspreidt traanvocht, zodat je ogen schoon en nat blijven.|Knipperen verspreidt traanvocht over je oog.',
 '2|zintuig|Wat doet je pupil in het donker?|Hij wordt groter|Hij wordt kleiner § Kleiner wordt je pupil juist in fel licht. In het donker wordt hij groter, zodat er meer licht in valt.|Hij verdwijnt § Je pupil verdwijnt nooit: het is een opening in je oog. In het donker wordt hij juist groter.|Hij wordt rood|In het donker wordt je pupil groter, zodat er meer licht in je oog valt.',
 '2|zintuig|Waarom proef je minder als je verkouden bent?|Je ruikt minder, en ruiken hoort bij proeven|Je tong is ook verkouden en werkt niet § Je tong werkt gewoon. Maar je neus zit dicht, en veel van wat je proeft, ruik je eigenlijk.|Je oren zitten dicht, en horen hoort bij proeven § Je oren hebben niets met proeven te maken. Je neus wel: een groot deel van smaak is eigenlijk geur.|Je ogen tranen, waardoor je minder proeft|Veel van wat je "proeft" ruik je eigenlijk. Met een verstopte neus proef je minder.',
 '2|zintuig|Wat stuurt je hersenen een bericht als je je hand brandt?|Je zenuwen|Je bloed § Bloed vervoert stoffen, geen berichten. Zenuwen sturen een signaal naar je hersenen.|Je botten § Botten geven steun, maar ze geven geen signalen door. Dat doen je zenuwen.|Je spieren|Zenuwen geven berichten door tussen je lichaam en je hersenen.',
 '2|zintuig|Wat is een reflex?|Een snelle beweging zonder dat je erover nadenkt|Een spier in je been die je laat springen § Een reflex is geen spier, maar een snelle beweging die vanzelf gaat zonder nadenken.|Een beweging die je eerst goed moet oefenen § Een beweging die je oefent, doe je bewust. Een reflex gaat vanzelf, zonder nadenken.|Een droom die je \'s nachts hebt|Als je iets heets aanraakt, trek je je hand al terug voordat je erover nadenkt.',
 '2|zintuig|Hoe kan een spier je arm buigen en strekken?|Twee spieren werken samen: de ene trekt om te buigen, de andere om te strekken|Eén spier doet alles: hij duwt om te strekken en trekt om te buigen § Een spier kan alleen trekken, niet duwen. Daarom werken er altijd twee samen.|De botten bewegen vanzelf, de spieren houden ze alleen op hun plek § Botten kunnen zelf niet bewegen. Spieren trekken aan de botten en laten ze zo bewegen.|De pezen doen het werk: ze worden korter en langer als elastiek|Spieren kunnen alleen trekken. Daarom werken ze in paren, zoals biceps en triceps.',
 '2|zintuig|Wat verbindt een spier met een bot?|Een pees|Een zenuw § Een zenuw brengt signalen. Een pees is het stevige koord tussen spier en bot.|Een ader § Een ader vervoert bloed. Een pees is het stevige touwtje dat een spier aan een bot vastmaakt.|Een gewricht|Een pees is een stevige band die de spier aan het bot vastmaakt.',
 '3|zintuig|Wat is de taak van het netvlies in je oog?|Het vangt het licht op en zet het om in een signaal voor je hersenen|Het maakt tranen die je oog de hele dag schoon en nat houden § Tranen komen uit de traanklier, niet uit het netvlies. Het netvlies vangt licht op.|Het beschermt de voorkant van je oog tegen stof en vuil van buiten|Het geeft je oog zijn kleur, bijvoorbeeld blauw, groen of bruin § De kleur van je oog zit in de iris. Het netvlies vangt het licht op.|Op het netvlies zitten zintuigcellen die gevoelig zijn voor licht.',
 '3|zintuig|Welk deel van je zenuwstelsel loopt door je ruggengraat?|Het ruggenmerg|De oogzenuw § De oogzenuw loopt van je oog naar je hersenen. Door je ruggengraat loopt het ruggenmerg.|De hersenstam § De hersenstam zit in je hoofd, boven je nek. Het ruggenmerg loopt door je ruggengraat.|Het netvlies|Het ruggenmerg verbindt je hersenen met de zenuwen in je lichaam.',
 '3|zintuig|Waarom heb je twee oren?|Zo hoor je uit welke richting een geluid komt|Zodat je nog kunt horen als er één kapotgaat § Je oren zijn geen reserve: samen laten ze horen uit welke richting een geluid komt.|Zo kun je met het ene oor praten en met het andere horen § Je praat met je mond, niet met je oor. Twee oren helpen je horen waar een geluid vandaan komt.|Zo blijft je hoofd in evenwicht|Geluid komt net iets eerder en harder bij het ene oor aan: zo hoor je de richting.',
 '3|zintuig|Wat helpt je om je evenwicht te bewaren?|Het evenwichtsorgaan in je binnenoor|Het trommelvlies voorin je oor § Het trommelvlies is voor horen. Het evenwichtsorgaan zit dieper, in je binnenoor.|De sterke spieren in je buik § Buikspieren helpen wel bij je houding, maar voelen niet of je scheef staat. Dat doet het evenwichtsorgaan.|Het netvlies achterin je oog|In je binnenoor zitten kanaaltjes met vloeistof die voelen hoe je hoofd beweegt.',
 '3|zintuig|Waarom is een fietshelm belangrijk?|Hij beschermt je hersenen bij een val|Hij houdt je hoofd warm in de winter § Een helm is niet bedoeld tegen de kou, maar om je hoofd en hersenen te beschermen bij een val.|Hij zorgt dat je sneller kunt fietsen § Een helm maakt je niet sneller. Hij vangt de klap op als je valt, zodat je hersenen beschermd zijn.|Hij helpt je beter te horen in het verkeer|Hersenletsel kan blijvende schade geven. Een helm vangt de klap op.',
 '3|zintuig|Een bal komt op je af en je vangt hem. Wat is de goede volgorde?|Zintuig, zenuw, hersenen, zenuw, spier|Spier, hersenen, zintuig § Eerst moet een zintuig de bal zien. Pas daarna gaat er een signaal naar je hersenen en spieren.|Hersenen, zintuig, spier § Hier ontbreken de zenuwen. Een signaal gaat van zintuig via een zenuw naar de hersenen en via een zenuw terug naar de spier.|Zenuw, spier, zintuig, hersenen|Je ogen zien de bal, zenuwen geven het door, je hersenen beslissen, en zenuwen sturen je spieren aan.',
 '4|zintuig|Vaak hoor je dat je vijf zintuigen hebt. Welk zintuig zit niet in dat rijtje?|Evenwicht|Reuk § Reuk zit wel in het rijtje van vijf: zien, horen, ruiken, proeven en voelen.|Gehoor § Je gehoor zit ook in je oor, maar daarmee hoor je geluid. Draaierig worden gaat over je evenwicht.|Smaak|Naast zien, horen, ruiken, proeven en voelen heb je meer zintuigen, zoals je evenwichtszintuig in je binnenoor en het gevoel voor de stand van je spieren en gewrichten.',
 '4|zintuig|Wat is een prikkel?|Een verandering waarop een zintuig reageert|Een zenuwcel die een signaal doorgeeft § Een zenuwcel geeft het signaal door. De prikkel is de verandering zelf, zoals licht of geluid.|Een spier die samentrekt als je schrikt § Een prikkel is niet iets in je lichaam, maar een verandering buiten of binnen je waarop een zintuig reageert.|Een stofje dat in je bloed wordt gemaakt|Licht, geluid en warmte zijn voorbeelden van prikkels.',
 '4|zintuig|Wat is het verschil tussen een reflex en een bewuste beweging?|Bij een reflex gaat het signaal via het ruggenmerg, niet eerst via je grote hersenen|Een reflex gaat altijd langzamer, omdat je er eerst over moet nadenken § Een reflex is juist sneller, omdat je er niet over nadenkt. Het signaal gaat via het ruggenmerg.|Bij een bewuste beweging gebruik je geen zenuwen, alleen je spieren|Bij een reflex gaat het signaal eerst naar je grote hersenen en dan terug § Precies andersom: bij een reflex gaat het signaal via het ruggenmerg, zonder eerst naar je grote hersenen.|Een reflexboog is korter en daardoor sneller.',
 '4|zintuig|Wat doet de ooglens als je naar iets dichtbij kijkt?|Hij wordt boller|Hij wordt platter § Platter wordt de lens als je ver weg kijkt. Dichtbij moet hij het licht sterker breken: dan wordt hij boller.|Hij gaat dicht § De lens gaat niet dicht; dat doen je oogleden. Voor dichtbij kijken wordt de lens boller.|Hij wordt donkerder|Door de lens boller te maken, stel je scherp op iets dichtbij (accommodatie).',
 '4|zintuig|Wat is de functie van het trommelvlies?|Het gaat trillen door geluid en geeft die trilling door|Het maakt oorsmeer, zodat er geen vuil in je oor komt § Oorsmeer wordt in je gehoorgang gemaakt. Het trommelvlies is een vliesje dat trilt door geluid.|Het zorgt ervoor dat je je evenwicht bewaart|Het zet geluid om in signalen voor je hersenen § Signalen maken gebeurt in het slakkenhuis. Het trommelvlies trilt alleen mee met het geluid.|Het trommelvlies trilt mee met het geluid en geeft dat via de gehoorbeentjes door.',
 '4|zintuig|Een bijziende ziet ver weg wazig. Wat helpt?|Een bril met holle (negatieve) lenzen|Een bril met bolle (positieve) lenzen § Bolle lenzen helpen juist bij verziendheid. Een bijziende heeft holle lenzen nodig.|Een zonnebril met donkere glazen § Een zonnebril maakt alles donkerder, maar maakt het beeld niet scherp. Bijziend helpen holle lenzen.|Meer slapen en minder licht|Holle lenzen spreiden de lichtstralen, zodat het beeld weer op het netvlies valt.',
 '4|zintuig|Wat stuurt een zenuwcel door?|Een elektrisch signaal|Een druppeltje bloed § Bloed gaat door bloedvaten. Een zenuwcel stuurt een klein elektrisch signaal.|Een beetje zuurstof § Zenuwen vervoeren geen bloed. Ze geven een klein elektrisch signaal door.|Een klein stukje voedsel|Zenuwcellen geven kleine elektrische signalen door, van cel naar cel.',
 // ---------- gezond leven en groeien ----------
 '1|gezond|Wanneer was je je handen?|Na de wc en voor het eten|Alleen op zondag|Nooit|Alleen als ze vies lijken § Ook schone handen kunnen bacteriën hebben die je niet ziet. Was ze daarom na de wc en voor het eten.|Op je handen zitten bacteriën die je niet ziet. Wassen voorkomt dat je ziek wordt.',
 '1|gezond|Wat is het gezondst om veel van te drinken?|Water|Cola|Limonade § In limonade zit veel suiker. Water is het gezondst.|Energiedrank|Water heeft geen suiker en je lichaam heeft het elke dag nodig.',
 '1|gezond|Waarom is slapen belangrijk?|Je lichaam en hersenen rusten uit en groeien|Je maag kan dan het eten opeten § Je maag eet niets op. Tijdens het slapen rusten je lichaam en hersenen uit.|Dan hoef je de volgende dag niet te eten|Dan worden je tanden vanzelf schoon|Tijdens je slaap herstelt je lichaam en verwerken je hersenen wat je hebt geleerd.',
 '1|gezond|{p_tanden}Hoe vaak poets je je tanden?|Twee keer per dag|Eén keer per week|Alleen als ze pijn doen § Wacht niet tot het pijn doet: dan is er vaak al een gaatje. Poets twee keer per dag.|Nooit|Twee keer per dag poetsen voorkomt gaatjes.',
 '1|gezond|Welke snack is het gezondst?|Een appel|Een zak chips|Een snoepje|Een koek § In een koek zit veel suiker en vet. Een appel is gezonder.|Fruit heeft vitamines en weinig vet.',
 '1|gezond|Waarom is buiten spelen goed voor je?|Je beweegt en je spieren en botten worden sterk|Je wordt er moe van en dat is slecht voor je § Moe worden van spelen is niet slecht. Je spieren en botten worden er juist sterker van.|Je wordt er ziek van als het buiten koud is|Je hoeft dan niet meer te slapen|Bewegen maakt je hart, spieren en botten sterk.',
 '2|gezond|Wat is de Schijf van Vijf?|Een hulpmiddel om gezond en gevarieerd te eten|Een spel met vijf vakjes en een dobbelsteen § De Schijf van Vijf is geen spel, maar een hulpmiddel om gezond en gevarieerd te eten.|Een lijst met vijf soorten snoep|Een plan om vijf keer per week te sporten § De Schijf van Vijf gaat over eten, niet over sporten.|In de Schijf van Vijf staan producten die goed zijn voor je.',
 '2|gezond|Waarvoor heeft je lichaam eiwitten nodig?|Om te groeien en te herstellen|Alleen om warm te blijven § Warm blijven doe je vooral met koolhydraten en vetten. Eiwitten zijn bouwstoffen om te groeien.|Om goed te kunnen slapen § Slapen kan ook zonder eiwitten. Je lichaam gebruikt eiwitten om te groeien en te herstellen.|Om beter te kunnen ruiken|Eiwitten zijn bouwstoffen voor je spieren en organen.',
 '2|gezond|Waarom kun je beter niet te veel suiker eten?|Je krijgt gaatjes en je kunt te zwaar worden|Je wordt er sneller langer van dan goed is § Van suiker word je niet langer. Je kunt er wel gaatjes van krijgen en te zwaar worden.|Je ogen worden er langzaam slechter van § Suiker heeft geen invloed op je ogen. Het is slecht voor je tanden en je kunt te zwaar worden.|Je krijgt er te veel spieren van|Te veel suiker is slecht voor je tanden en je gewicht.',
 '2|gezond|Hoe verspreiden griepvirussen zich vaak?|Via druppeltjes als iemand hoest of niest|Via het licht als de zon fel schijnt § Licht kan geen griepvirus vervoeren. Griep gaat over via druppeltjes van hoesten en niezen.|Via het water uit de kraan thuis § Kraanwater is in Nederland schoon. Griep verspreidt zich via druppeltjes in de lucht.|Via de muggen die je in de zomer prikken|Daarom nies je in je elleboog.',
 '2|gezond|Waarom zit er fluoride in tandpasta?|Het maakt je tandglazuur sterker|Het maakt je tanden geel § Fluor kleurt je tanden niet geel. Het maakt het glazuur juist sterker tegen gaatjes.|Het geeft een zoete smaak § Fluoride is er niet voor de smaak. Het maakt je tandglazuur harder.|Het maakt de tandenborstel zacht|Fluoride maakt het glazuur van je tanden harder. Daardoor kunnen zuren uit je eten er minder makkelijk gaatjes in maken.',
 '2|gezond|Hoe lang moeten kinderen ongeveer bewegen per dag?|Minstens een uur|Vijf minuten § Vijf minuten is veel te kort. Kinderen moeten elke dag minstens een uur bewegen.|Een uur per week § Een uur per week is te weinig. Kinderen moeten elke dag minstens een uur bewegen.|Helemaal niet|De beweegrichtlijn voor kinderen is minstens een uur per dag.',
 '3|gezond|Wat gebeurt er in de puberteit?|Je lichaam verandert van kind naar volwassene|Je wordt weer kleiner en je botten krimpen § In de puberteit krimp je niet. Je lichaam groeit juist en verandert naar volwassen.|Je hart stopt met groeien en wordt kleiner|Er verandert niets aan je lichaam, alleen je gedrag § Je lichaam verandert juist veel: je groeit en je lichaam wordt volwassen.|Hormonen zorgen voor groei en lichaamsveranderingen.',
 '3|gezond|Welke stoffen zorgen in de puberteit voor de veranderingen in je lichaam?|Hormonen|Vitamines § Vitamines heb je nodig om gezond te blijven. De veranderingen komen door hormonen.|Mineralen § Mineralen haal je uit je eten. De veranderingen in de puberteit komen door hormonen.|Vetten|Hormonen zijn boodschapperstoffen die via het bloed door je lichaam gaan.',
 '3|gezond|Waarom is roken slecht voor je longen?|Teer en andere stoffen beschadigen je longblaasjes|Rook maakt je longen groter en dat is slecht § Je longen worden niet groter van rook. Teer beschadigt de kleine longblaasjes.|Roken geeft te veel zuurstof in je bloed § Roken geeft niet meer zuurstof, maar juist minder. Teer beschadigt je longblaasjes.|Rook maakt je longen alleen een beetje vies|Roken beschadigt longen en vaten en vergroot de kans op kanker.',
 '3|gezond|Wat doet een vaccinatie?|Je lichaam leert een ziekteverwekker herkennen zonder dat je echt ziek wordt|Het doodt meteen alle bacteriën en virussen die in je lichaam zitten § Een vaccin doodt niet meteen alles. Je lichaam leert ervan een ziekteverwekker te herkennen.|Het geeft je extra vitamines, zodat je sterker wordt tegen ziektes|Het geneest een ziekte die je al hebt, zoals griep of mazelen § Een vaccin geneest niet. Het bereidt je afweer voor, zodat je niet of minder ziek wordt.|Na een vaccinatie maakt je afweer sneller antistoffen als de echte ziekteverwekker komt.',
 '3|gezond|Waarom helpt een antibioticum niet tegen griep?|Griep komt door een virus en antibiotica werken alleen tegen bacteriën|Antibiotica zijn te zwak voor griep, je hebt een sterkere soort nodig § Het gaat niet om sterkte. Antibiotica werken alleen tegen bacteriën, en griep komt door een virus.|Griep zit diep in je longen en daar komen antibiotica niet § Antibiotica komen overal in je lichaam. Ze werken alleen niet tegen virussen.|Griep gaat vanzelf over, dus antibiotica hebben geen tijd om te werken|Antibiotica doden bacteriën. Griep komt door een virus, en een virus heeft niet de onderdelen waar een antibioticum op werkt.',
 '3|gezond|Waarvoor gebruikt je lichaam koolhydraten en vetten vooral?|Als brandstof voor energie|Als bouwstof voor je botten § Bouwstoffen voor botten zijn vooral eiwitten en kalk. Koolhydraten en vetten zijn brandstof.|Om afvalstoffen af te voeren § Afvalstoffen worden afgevoerd door je nieren en longen. Koolhydraten zijn brandstof voor energie.|Om zuurstof te vervoeren|Je lichaam verbrandt koolhydraten en vetten met zuurstof. Daarbij komt energie vrij om te bewegen, te denken en warm te blijven.',
 '4|gezond|Wat zijn antistoffen?|Eiwitten die je afweer maakt om ziekteverwekkers onschadelijk te maken|Medicijnen uit de apotheek die je inneemt als je ziek bent § Medicijnen komen van buiten. Antistoffen maakt je eigen afweer.|Stoffen uit je eten die je darmen tegen bacteriën beschermen § Antistoffen komen niet uit je eten. Je eigen afweer maakt ze tegen ziekteverwekkers.|Goede bacteriën in je darmen die ziekteverwekkers opeten|Witte bloedcellen maken antistoffen die passen op één ziekteverwekker.',
 '4|gezond|Welk hormoon regelt de hoeveelheid suiker in je bloed?|Insuline|Adrenaline § Adrenaline werkt bij schrik. De suiker in je bloed wordt geregeld door insuline.|Testosteron § Testosteron is een hormoon voor de puberteit. Insuline regelt de hoeveelheid suiker in je bloed.|Groeihormoon|Insuline uit de alvleesklier zorgt dat cellen suiker uit het bloed opnemen.',
 '4|gezond|Wat doet adrenaline bij schrik?|Je hart klopt sneller en je spieren krijgen meer energie|Je hart klopt langzamer zodat je rustig wordt § Adrenaline maakt je juist klaar voor actie: je hart gaat sneller kloppen.|Je groeit sneller en je botten worden sterker § Groeien gaat langzaam en komt door andere hormonen. Adrenaline maakt je in een flits klaar voor actie.|Je spijsvertering gaat sneller en je krijgt honger|Adrenaline maakt je lichaam klaar om te vechten of te vluchten.',
 '4|gezond|Waarom is alcohol extra schadelijk voor jongeren?|Hun hersenen zijn nog in ontwikkeling|Ze hebben meer bloed dan volwassenen § Kinderen hebben juist minder bloed dan volwassenen. Het gaat om hun hersenen, die nog groeien.|Hun lever is groter dan die van volwassenen § Hun lever is niet groter. Het probleem is dat hun hersenen nog groeien en alcohol die schaadt.|Ze worden er langer van dan goed is|De hersenen groeien door tot ongeveer je 24e en zijn gevoelig voor alcohol.',
 '4|gezond|Wat bedoelen we met een gezonde energiebalans?|Je neemt evenveel energie op als je verbruikt|Je eet zo weinig mogelijk energie per dag § Zo weinig mogelijk eten is niet gezond. In balans betekent: evenveel energie erin als eruit.|Je verbruikt meer energie dan je opneemt § Als je meer verbruikt dan je opneemt, val je af. In balans is opnemen en verbruiken gelijk.|Je eet elke dag precies even veel|Neem je meer op dan je verbruikt, dan word je zwaarder; minder, dan val je af.',
 '4|gezond|Hoe ontstaat een zwangerschap?|Een zaadcel bevrucht een eicel en die nestelt zich in de baarmoeder|Een eicel groeit vanzelf uit tot een baby, zonder een zaadcel § Zonder zaadcel groeit een eicel niet uit tot een baby. Eerst moet een zaadcel de eicel bevruchten.|Een zaadcel nestelt zich in de baarmoeder en groeit uit tot een baby § Een zaadcel alleen groeit niet uit. Hij moet een eicel bevruchten; die nestelt zich in de baarmoeder.|Door een hormoon dat de baarmoeder aanzet om een baby te maken|Bij de bevruchting smelten een eicel en een zaadcel samen.'
]);

// ===== Domein Dieren en planten (D): dieren, planten en samenleven in de natuur =====
// Kerndoelen mens en natuur: organismen (kenmerken, ordenen, levenscycli), planten (bouw, fotosynthese), ecosystemen,
// voedselrelaties, aanpassing en evolutie.
vragen('D',[
 // ---------- dieren ----------
 '1|dier|Welk dier legt eieren?|Een kip|Een koe § Een koe legt geen eieren. Een kalfje groeit in de buik van de koe.|Een hond|Een paard|Vogels, zoals de kip, leggen eieren.',
 '1|dier|{p_koe}Hoe heet een jonge koe?|Een kalf|Een veulen § Een veulen is een jong paard. Een jonge koe heet een kalf.|Een lam|Een big|Een kalf is een jonge koe. Een veulen is een jong paard.',
 '1|dier|{p_schaap}Hoe heet een jong schaap?|Een lam|Een kalf § Een kalf is een jonge koe. Een jong schaap heet een lam.|Een kuiken|Een welp|Een lammetje wordt in het voorjaar geboren.',
 '1|dier|Welk dier heeft veren?|Een merel|Een kat|Een kikker § Een kikker heeft een gladde, natte huid. Alleen vogels hebben veren.|Een vis|Alleen vogels hebben veren.',
 '1|dier|{p_vis}Waarmee ademt een vis?|Met kieuwen|Met longen § Een vis heeft geen longen. Hij haalt zuurstof uit het water met zijn kieuwen.|Met zijn staart|Met zijn vinnen|Vissen halen zuurstof uit het water met hun kieuwen.',
 '1|dier|{p_konijn}Wat eet een konijn?|Planten, zoals gras en wortels|Vlees, zoals muizen en vogels|Vissen uit de sloot|Insecten, zoals mieren en kevers § Een konijn eet geen insecten. Het knabbelt aan gras, blaadjes en wortels.|Een konijn is een planteneter.',
 '1|dier|Hoeveel poten heeft een insect, zoals een mier?|Zes|Acht § Acht poten heeft een spin. Een spin is geen insect.|Vier|Tien|Insecten hebben zes poten. Een spin heeft er acht en is geen insect.',
 '2|dier|Wat is het eerste stadium van een vlinder?|Een ei|Een rups § De rups komt uit het eitje. Eerst legt de vlinder dus een ei.|Een pop § Een pop komt pas na de rups. Een vlinder begint als heel klein eitje op een blad.|Een larve met vleugels|Een vlinder legt eitjes. Daaruit komt een rups, die een pop wordt.',
 '2|dier|Wat is de goede volgorde bij een kikker?|Ei (kikkerdril), kikkervisje, jonge kikker, kikker|Kikkervisje, ei (kikkerdril), jonge kikker, kikker § Een kikkervisje komt uit een eitje. Dus het kikkerdril moet eerst komen.|Ei (kikkerdril), rups, pop, jonge kikker, kikker § Een rups en een pop horen bij een vlinder, niet bij een kikker.|Jonge kikker, kikkervisje, ei (kikkerdril), kikker|Dit noem je een levenscyclus. Een kikkervisje ademt eerst met kieuwen.',
 '2|dier|Welk dier is een zoogdier?|Een walvis|Een haai § Een haai is een vis: hij ademt met kieuwen en zoogt geen jongen.|Een pinguïn § Een pinguïn heeft veren en legt eieren. Het is dus een vogel, geen zoogdier.|Een krokodil|Een walvis zoogt zijn jongen en ademt met longen. Dus is hij een zoogdier.',
 '2|dier|Wat hebben alle zoogdieren gemeen?|Hun jongen drinken melk bij de moeder|Ze kunnen allemaal vliegen § De meeste zoogdieren kunnen niet vliegen, denk aan een koe of een hond. Wat ze wel allemaal doen: hun jongen drinken melk.|Ze leggen allemaal eieren § Bijna alle zoogdieren krijgen levende jongen. Wat ze allemaal doen: hun jongen drinken melk.|Ze leven allemaal in het water|Het woord zegt het al: zoogdieren zogen. De moeder maakt melk, en daarvan leven de jongen in het begin.',
 '2|dier|Wat is een gewervelde dier?|Een dier met een ruggengraat|Een dier zonder poten § Een slang heeft geen poten, maar wel een ruggengraat. Gewerveld gaat over de ruggengraat.|Een dier met een schelp § Een slak met een schelp heeft geen ruggengraat. Hij is juist ongewerveld.|Een dier dat in de grond woont|Vissen, amfibieën, reptielen, vogels en zoogdieren hebben een ruggengraat.',
 '2|dier|Wat doet een egel in de winter?|Hij houdt een winterslaap|Hij trekt naar het zuiden § Trekken naar het zuiden doen vogels, zoals de zwaluw. Een egel slaapt de winter door.|Hij krijgt een witte vacht § Een witte wintervacht krijgen bijvoorbeeld de hermelijn en de sneeuwhaas. Een egel gaat slapen.|Hij legt eieren|Een egel slaapt de winter door omdat er weinig voedsel is.',
 '2|dier|Waarom trekken zwaluwen in de herfst naar Afrika?|Daar is in onze winter genoeg voedsel (insecten)|Omdat het in Afrika in de winter sneeuwt en ze dat fijn vinden § In Afrika is het niet koud en sneeuwt het bijna nergens. Ze gaan voor het voedsel.|Om daar hun eieren te leggen in de sneeuw § Vogels leggen geen eieren in de sneeuw. Ze vliegen naar Afrika omdat daar genoeg insecten zijn.|Omdat ze in Afrika in de zee willen zwemmen|In onze winter zijn er bijna geen insecten. In Afrika wel.',
 '3|dier|Tot welke groep hoort een salamander?|Amfibieën|Reptielen § Een salamander heeft een vochtige huid zonder schubben. Dat past bij een amfibie.|Vissen § Een salamander heeft geen vinnen en geen schubben zoals een vis. Hij begint in het water en leeft later ook op het land.|Zoogdieren|Amfibieën beginnen hun leven in het water en hebben een vochtige huid.',
 '3|dier|Wat is het verschil tussen een reptiel en een amfibie?|Een reptiel heeft een droge huid met schubben, een amfibie een vochtige huid|Een reptiel heeft een vochtige huid, een amfibie een droge huid met schubben § Dit is precies andersom: het reptiel heeft de droge huid met schubben.|Een reptiel leeft alleen in het water, een amfibie alleen op het land § Er zijn reptielen in het water en op het land, net als amfibieën. Het verschil zit in de huid.|Een reptiel legt eieren, een amfibie krijgt levende jongen|Hagedissen en slangen zijn reptielen; kikkers en salamanders zijn amfibieën.',
 '3|dier|Waarom is een vleermuis geen vogel?|Hij heeft een vacht en zoogt zijn jongen|Hij vliegt alleen in het donker § Er zijn ook vogels die \'s nachts vliegen, zoals de uil. Het gaat om de vacht en het zogen.|Hij eet insecten en geen zaadjes § Wat een dier eet, bepaalt niet tot welke groep het hoort. Een vleermuis heeft een vacht en zoogt zijn jongen.|Hij is te klein en te licht voor een vogel|Een vleermuis is een vliegend zoogdier.',
 '3|dier|Wat betekent koudbloedig?|De lichaamstemperatuur hangt af van de omgeving|Het dier heeft koud bloed van 0 graden § Koud bloed van 0 graden kan niet. Het bloed is net zo warm als de omgeving.|Het dier leeft alleen op de Noordpool § Koudbloedige dieren leven juist vaak in warme landen. Hun temperatuur gaat mee met de omgeving.|Het dier heeft geen bloed|Een hagedis warmt op in de zon: hij maakt zelf weinig warmte.',
 '3|dier|Wat is een ongewerveld dier?|Een slak|Een kikker § Een kikker heeft een ruggengraat, dus hij is gewerveld.|Een mus § Een mus is een vogel en heeft een ruggengraat. Een slak heeft geen ruggengraat.|Een karper|Slakken, insecten, wormen en spinnen hebben geen ruggengraat.',
 '3|dier|Waarvoor gebruikt een uil zijn grote ogen?|Om in het donker goed te kunnen zien|Om muizen in het gras te kunnen ruiken § Ruiken doe je met je neus, niet met je ogen. Een uil ziet goed in het donker.|Om zijn kop warm te houden in de nacht § Ogen houden je niet warm. Grote ogen vangen veel licht op, zodat een uil \'s nachts goed ziet.|Om vijanden bang te maken als ze dichtbij komen|Uilen jagen vooral in de schemering en nacht.',
 '4|dier|Wat is een soort?|Een groep organismen die samen vruchtbare nakomelingen kunnen krijgen|Alle dieren met dezelfde kleur en ongeveer dezelfde grootte § Kleur en grootte zeggen weinig: honden zijn heel verschillend en toch één soort. Het gaat om samen vruchtbare jongen krijgen.|Alle dieren en planten die samen in één bos leven|Een groep dieren die er van buiten precies hetzelfde uitziet § Ook dieren die er hetzelfde uitzien, kunnen verschillende soorten zijn. Het gaat om samen vruchtbare jongen krijgen.|Een paard en een ezel krijgen een muilezel, maar die is onvruchtbaar: het zijn twee soorten.',
 '4|dier|Welke indeling van klein naar groot klopt?|Soort, geslacht, familie, orde, klasse|Klasse, soort, familie, orde, geslacht § Begin bij de kleinste groep. Dat is de soort, niet de klasse.|Familie, soort, geslacht, orde, klasse|Soort, familie, geslacht, klasse, orde § Geslacht is kleiner dan familie. De volgorde is soort, geslacht, familie, orde, klasse.|Linnaeus deelde organismen in groepen in, van soort tot rijk.',
 '4|dier|Waarom is een walvis een zoogdier en geen vis?|Hij ademt met longen, is warmbloedig en zoogt zijn jongen|Hij is veel groter en zwaarder dan alle vissen in de zee § Grootte maakt een dier geen zoogdier. Het gaat om longen, warm bloed en zogen.|Hij eet plankton en kleine visjes, net als andere zoogdieren|Hij zwemt in de zee en heeft een staart en vinnen § Vissen zwemmen ook en hebben vinnen. Longen, warm bloed en zogen maken hem een zoogdier.|De kenmerken bepalen de groep, niet waar het dier leeft.',
 '4|dier|Wat is het gedrag van een dier dat niet aangeleerd is?|Aangeboren gedrag|Aangeleerd gedrag § Aangeleerd gedrag leert een dier juist wel. Niet-aangeleerd gedrag heet aangeboren.|Imitatie § Imitatie is nadoen wat een ander doet. Dat heb je dus geleerd en is niet aangeboren.|Conditionering|Een spin weet zonder les hoe hij een web maakt: aangeboren.',
 '4|dier|Wat is een volledige gedaanteverwisseling?|Ei, larve, pop, volwassen dier|Ei, jong, volwassen dier § Ei, jong, volwassen is een onvolledige gedaanteverwisseling: er zit geen pop tussen.|Alleen ei en volwassen dier § Bij een volledige gedaanteverwisseling zitten er twee stadia tussen ei en volwassen dier: larve en pop.|Een dier dat van kleur verandert|Een vlinder en een kever hebben een popstadium; een sprinkhaan niet.',
 '4|dier|Waarvoor dient camouflage bij dieren?|Niet opvallen voor vijanden of prooi|Warm blijven als het koud is § Camouflage gaat over kleur en vorm, niet over warmte. Het dier valt minder op.|Sneller kunnen zwemmen of rennen § Camouflage gaat over kleur en vorm, niet over snelheid. Het dier valt minder op.|Beter kunnen ruiken en horen|Een kameleon of een sneeuwhaas valt minder op in zijn omgeving.',
 // ---------- planten ----------
 '1|plant|Wat heeft een plant nodig om te groeien?|Water en licht|Alleen snoep|Alleen donker|Alleen lucht en zand § Een plant heeft ook water en licht nodig. Alleen lucht en zand is niet genoeg.|Een plant heeft water, licht en lucht nodig.',
 '1|plant|Wat zit er in de grond bij een plant?|De wortels|De bloemen § De bloemen zitten boven de grond. In de grond zitten de wortels.|De bladeren|De vruchten|Met de wortels neemt een plant water op.',
 '1|plant|Wat groeit er uit een zaadje?|Een nieuwe plant|Een steen|Een dier|Een paddenstoel § Een paddenstoel groeit niet uit een zaadje. Uit een zaadje groeit een plant.|In een zaadje zit een kleine plant die kan gaan groeien.',
 '1|plant|Welke kleur hebben de meeste bladeren in de zomer?|Groen|Blauw § Blauwe bladeren zie je bijna nooit. Bladgroen maakt de bladeren groen.|Paars|Zwart|Bladeren zijn groen door bladgroen.',
 '1|plant|Wat gebeurt er met veel bomen in de herfst?|Ze laten hun bladeren vallen|Ze krijgen nieuwe bloemen § Nieuwe bloemen komen in de lente. In de herfst vallen de bladeren.|Ze gaan lopen|Ze worden blauw|In de herfst vallen de bladeren van loofbomen.',
 '1|plant|Wat maakt een appelboom?|Appels met pitten erin|Eikels met een dopje|Kastanjes met stekels|Peren met een steen § Peren groeien aan een perenboom. Een appelboom maakt appels.|In de pitten zitten zaadjes voor nieuwe appelbomen.',
 '2|plant|Wat doen bijen bij bloemen?|Ze brengen stuifmeel van bloem naar bloem|Ze eten de bladeren van de bloem op § Bijen eten geen bladeren. Ze halen nectar en nemen zo stuifmeel mee naar de volgende bloem.|Ze maken de bloem kapot voor hun nest|Ze geven de bloem water uit hun lijf § Bijen geven de bloem geen water. Ze halen nectar en nemen stuifmeel mee.|Zo bestuiven bijen bloemen. Daarna kunnen er zaden groeien.',
 '2|plant|Waardoor groeit een plant naar het raam toe?|De plant groeit naar het licht|De plant wil graag naar buiten § Een plant wil niets, want hij kan niet denken. Hij groeit vanzelf naar het licht toe.|Door de wind die door het raam komt|Door de warmte van de verwarming § Ook zonder verwarming buigt een plant naar het raam. Hij groeit naar het licht.|Planten groeien naar het licht toe.',
 '2|plant|Hoe komen zaden van een paardenbloem op een andere plek?|Ze waaien weg met de wind|Ze lopen weg § Zaden hebben geen pootjes. Het pluisje van een paardenbloem werkt als een parachuutje in de wind.|Ze worden door vissen meegenomen § Vissen komen niet bij een paardenbloem. De pluisjes waaien weg met de wind.|Ze blijven altijd op dezelfde plek|De zaden hebben een soort parachuutje.',
 '2|plant|Wat is een vrucht?|Het deel van een plant waar de zaden in zitten|Het deel van een plant dat zonlicht opvangt § Zonlicht opvangen doen de bladeren. In een vrucht zitten de zaden.|Het deel van een plant dat water opneemt § Water opnemen doen de wortels. In de vrucht zitten de zaden.|Het deel van een plant dat het blad draagt|Een tomaat en een komkommer zijn vruchten, want er zitten zaden in.',
 '2|plant|Wat vervoert de stengel van een plant?|Water van de wortels naar de bladeren|Stuifmeel van de bloem naar de wortels § Stuifmeel gaat van bloem naar bloem, met insecten. De stengel vervoert water.|Zand van de grond naar de bloem § Een plant neemt geen zand op. De stengel vervoert water met opgeloste stoffen naar de bladeren.|Lucht van de bladeren naar de wortels|In de stengel lopen vaatbundels die water en voedsel vervoeren.',
 '2|plant|Waarom heeft een cactus dikke stengels en stekels?|Hij bewaart water en verliest zo weinig mogelijk water|Om tegen andere planten op te kunnen klimmen § Een cactus klimt niet. Dikke stengels bewaren water en stekels laten weinig water verdampen.|Om insecten te lokken die zijn bloemen bestuiven § Een cactus lokt insecten met zijn bloemen, niet met stekels. De stekels en dikke stengel sparen water.|Om sneller te groeien dan andere planten|Een cactus leeft in droge gebieden en is daaraan aangepast.',
 '3|plant|Wat maakt een plant met licht, water en koolstofdioxide?|Suiker (glucose) en zuurstof|Zetmeel en koolstofdioxide § Zetmeel maakt de plant later uit suiker, en koolstofdioxide neemt hij juist op.|Stikstof en water § Stikstof is geen product van fotosynthese. Een plant maakt glucose en geeft zuurstof af.|Bladgroen en zout|Dit heet fotosynthese. Met de energie van licht maakt de plant suiker als voedsel, en de zuurstof komt in de lucht.',
 '3|plant|Waar vindt fotosynthese vooral plaats?|In de bladeren|In de wortels § Wortels zitten in het donker. Fotosynthese heeft licht nodig, dus vooral in de bladeren.|In de bloemen § Bloemen zijn er voor de voortplanting. Het meeste bladgroen zit in de bladeren.|In de zaden|Bladeren bevatten veel bladgroen en vangen veel licht.',
 '3|plant|Wat is bestuiving?|Stuifmeel komt op de stempel van een bloem|Een plant krijgt water via zijn wortels § Water opnemen doen de wortels. Bij bestuiving komt stuifmeel op de stempel.|Een zaadje begint te groeien in de grond § Een zaadje dat gaat groeien heet ontkieming. Bestuiving gaat over stuifmeel.|Een blad valt in de herfst van de boom|Na bestuiving kan bevruchting plaatsvinden en ontstaat een zaad.',
 '3|plant|Wat is ontkieming?|Een zaad begint te groeien tot een kiemplant|Een bloem gaat open als de zon gaat schijnen § Een bloem die opengaat is geen ontkieming. Ontkiemen doet een zaad.|Een rijpe vrucht valt van de boom op de grond § Een vallende vrucht is nog geen groei. Ontkiemen is als een zaad zelf begint te groeien.|Een blad verkleurt en valt af in de herfst|Een zaad heeft water, warmte en zuurstof nodig om te kiemen.',
 '3|plant|Waarom maken bloemen nectar en hebben ze felle kleuren?|Om insecten te lokken voor bestuiving|Om planteneters af te schrikken § Felle kleuren en nectar lokken juist dieren aan, ze schrikken niet af.|Om water te bewaren voor droge dagen § Nectar is suikerwater als beloning voor insecten, geen voorraad voor droge dagen.|Om warm te blijven in de nacht|Insecten komen af op kleur en nectar en nemen stuifmeel mee.',
 '3|plant|Hoe heet de manier van voortplanten met uitlopers, zoals bij aardbeien?|Ongeslachtelijke voortplanting|Geslachtelijke voortplanting § Bij geslachtelijke voortplanting zijn stuifmeel en eicel nodig. Een uitloper groeit zonder.|Bestuiving door insecten § Bestuiving hoort bij geslachtelijke voortplanting met bloemen. Uitlopers zijn ongeslachtelijk.|Kieming uit zaad|Bij uitlopers ontstaat een nieuwe plant zonder zaad: ongeslachtelijk.',
 '4|plant|Welke stof heeft een plant nodig voor fotosynthese en haalt hij uit de lucht?|Koolstofdioxide|Zuurstof § Zuurstof geeft de plant juist af bij fotosynthese. Hij neemt koolstofdioxide op.|Stikstof § Er zit veel stikstof in de lucht, maar dat gebruikt een plant niet voor fotosynthese. Hij neemt koolstofdioxide op.|Koolstofmonoxide|Via huidmondjes in de bladeren neemt de plant koolstofdioxide op.',
 '4|plant|Wat zijn huidmondjes?|Openingen in het blad waardoor gassen in en uit gaan|Haartjes op de wortel waarmee de plant water opneemt § Water opnemen doen wortelharen. Huidmondjes zijn kleine openingen in het blad voor gassen.|Kleine bloemblaadjes die insecten lokken|Buisjes in de stengel die water vervoeren § Water vervoeren doen de vaatbundels in de stengel. Huidmondjes zijn openingen voor gassen.|Door huidmondjes gaan koolstofdioxide, zuurstof en waterdamp.',
 '4|plant|In welk deel van de cel vindt fotosynthese plaats?|In de bladgroenkorrels|In de celkern § In de celkern zit het DNA. Fotosynthese gebeurt in de groene bladgroenkorrels.|In de vacuole § De vacuole is een blaas met vocht in de plantencel. Fotosynthese gebeurt in de groene bladgroenkorrels.|In het celmembraan|Bladgroenkorrels (chloroplasten) bevatten bladgroen dat licht opvangt.',
 '4|plant|Wat doet een plant met de glucose die hij maakt?|Hij gebruikt het als energie en bouwstof en slaat het op als zetmeel|Hij geeft het allemaal af aan de lucht, samen met zuurstof § Zuurstof geeft de plant af, maar de glucose houdt hij om te gebruiken en op te slaan.|Hij voert het via de wortels af naar de grond als afval § Glucose is geen afval: de plant heeft het nodig als energie en bouwstof en bewaart het als zetmeel.|Hij zet het om in water en stuurt het naar de bladeren|Glucose is brandstof en grondstof, en wordt opgeslagen als zetmeel.',
 '4|plant|Hoe heet het proces waarbij ook planten suiker verbranden met zuurstof?|Verbranding (dissimilatie)|Fotosynthese (assimilatie) § Bij fotosynthese maakt de plant suiker. Bij verbranding breekt hij suiker af.|Bestuiving § Bestuiving gaat over stuifmeel en bloemen. Suiker verbranden met zuurstof heet verbranding.|Verdamping|Planten verbranden net als dieren glucose om energie vrij te maken, dag en nacht.',
 '4|plant|Waarom gaat een plant zonder licht dood, ook al krijgt hij water?|Zonder licht kan hij geen fotosynthese doen en raakt zijn voedsel op|Water wordt giftig in het donker en dat maakt de plant ziek § Water wordt niet giftig in het donker. Zonder licht kan de plant geen nieuw voedsel maken.|Zonder licht worden de wortels koud en bevriezen ze|Zonder licht kan hij geen water meer opnemen uit de grond § In het donker neemt de plant nog wel water op. Hij kan alleen geen voedsel maken.|Zonder licht maakt de plant geen glucose meer.',
 // ---------- samenleven in de natuur ----------
 '1|samen|{p_uil}Wat eet een uil?|Muizen|Gras § Een uil eet geen gras. Hij jaagt op muizen.|Bladeren|Zand|Een uil is een roofvogel die muizen vangt.',
 '1|samen|{p_eekhoorn}Waar woont een eekhoorn?|In het bos, in bomen|In de zee, bij de vissen|In de woestijn, in het zand|Op de Noordpool, in het ijs § Op de Noordpool staan geen bomen. Een eekhoorn woont in het bos.|Eekhoorns maken een nest in de bomen.',
 '1|samen|Wat kun je doen om vogels te helpen in de winter?|Voer en water neerzetten|Hun nesten weghalen|Ze vangen|Niets, ze hebben nooit honger § In de winter is er weinig eten, dus vogels hebben juist vaak honger.|In de winter is er weinig voedsel.',
 '1|samen|Waar woont een vis?|In het water|In een boom § Een vis kan niet in een boom leven. Hij heeft water nodig om te ademen.|In de grond|In de lucht|Vissen leven in sloten, rivieren, meren en de zee.',
 '1|samen|Waarom laat je afval niet in de natuur liggen?|Dieren kunnen er ziek van worden of erin vast komen te zitten|Omdat het afval dan te snel vergaat en verdwijnt|Omdat dieren het lekker vinden en er te veel van eten|Het maakt niet uit, de natuur ruimt het zelf op § Plastic en blik vergaan heel langzaam. De natuur ruimt het niet zelf op.|Plastic en blikjes zijn gevaarlijk voor dieren.',
 '1|samen|{p_koe}Wat eet een koe?|Gras|Vlees § Een koe eet geen vlees. Ze graast de hele dag gras.|Vissen|Muizen|Een koe is een planteneter.',
 '2|samen|Welke voedselketen klopt?|Gras, konijn, vos|Vos, gras, konijn § Een voedselketen begint altijd bij een plant. De vos staat hier aan het begin, dat kan niet.|Konijn, vos, gras|Gras, vos, konijn § Een vos eet geen gras. Het konijn eet het gras en de vos eet het konijn.|De pijlen wijzen van wie gegeten wordt naar wie eet.',
 '2|samen|Hoe heet een dier dat alleen planten eet?|Een planteneter|Een vleeseter § Een vleeseter eet juist andere dieren. Een dier dat alleen planten eet, is een planteneter.|Een alleseter|Een opruimer § Een opruimer eet dode resten. Een dier dat alleen planten eet, heet een planteneter.|Koeien, konijnen en herten zijn planteneters.',
 '2|samen|Wat is een alleseter?|Een dier dat zowel planten als vlees eet|Een dier dat alleen vlees eet § Een dier dat alleen vlees eet, is een vleeseter. Een alleseter eet planten én vlees.|Een dier dat alles eet wat het ziet, ook stenen § Een alleseter eet planten en vlees, maar geen stenen.|Een dier dat alleen gras en blaadjes eet|Een varken, een beer en een mens zijn alleseters.',
 '2|samen|Wat doen regenwormen in de bodem?|Ze verwerken dode bladeren en maken de grond luchtig|Ze eten de wortels van levende planten op § Regenwormen eten vooral dode bladeren, geen levende wortels.|Ze maken de grond hard en droog, zodat hij stevig is § Regenwormen maken gangen. Daardoor wordt de grond juist luchtiger en losser.|Ze maken zand van de kleine stenen in de grond|Regenwormen zijn opruimers en maken de bodem vruchtbaar.',
 '2|samen|Wat gebeurt er met een dood blad op de bosgrond?|Het wordt verteerd door schimmels, bacteriën en kleine diertjes|Het blijft altijd liggen tot iemand het opruimt § Een dood blad verdwijnt vanzelf, omdat schimmels, bacteriën en kleine diertjes het opeten.|Het wordt in het voorjaar weer groen en groeit verder § Een dood blad wordt nooit meer groen. Het wordt opgegeten en afgebroken.|Het waait terug omhoog en groeit weer aan de boom|Zo komen de stoffen weer in de bodem terecht.',
 '2|samen|Waarom is een bijenhotel nuttig?|Wilde bijen vinden er een plek om eitjes te leggen|Honingbijen maken er honing voor de imker § Honingbijen wonen in een bijenkast bij de imker. Het hotel is voor wilde bijen.|Het houdt wespen en vliegen uit je tuin § Een bijenhotel is voor wilde bijen die eitjes leggen. Wespen en vliegen houdt het niet tegen.|Bijen gaan er in de zomer \'s nachts slapen|Er zijn steeds minder plekken voor wilde bijen. Die zijn belangrijk voor bestuiving.',
 '3|samen|Wat is een producent in een voedselketen?|Een plant die zijn eigen voedsel maakt|Een dier dat andere dieren opeet § Een dier dat andere dieren eet, is een consument. Een producent maakt zelf voedsel.|Een schimmel die dode resten opruimt|Een dier dat alleen planten eet § Een dier dat planten eet, maakt zijn voedsel niet zelf. Dat is een consument.|Planten maken met zonlicht voedsel: ze staan aan het begin van elke keten.',
 '3|samen|Wat is een voedselweb?|Allemaal voedselketens die met elkaar verbonden zijn|Een spinnenweb waarin een spin zijn voedsel vangt § Een spinnenweb is iets anders. Een voedselweb laat zien hoe veel voedselketens met elkaar verbonden zijn.|Een rij planten en dieren van klein naar groot § Een rij van klein naar groot is één voedselketen. Een web zijn veel ketens samen.|Een lijst met wat een dier op een dag eet|De meeste dieren eten meer dan één soort voedsel; zo ontstaat een web.',
 '3|samen|Wat zijn reducenten?|Bacteriën en schimmels die dode resten afbreken|Roofdieren die bovenaan de voedselketen staan § Roofdieren eten andere dieren op. Reducenten breken dode resten af tot stoffen in de bodem.|Planten die zelf hun voedsel maken § Planten zijn producenten. Reducenten breken dode resten af.|Dieren die alleen planten eten|Reducenten maken van dode resten weer voedingsstoffen voor planten.',
 '3|samen|Wat is een ecosysteem?|Alle levende wezens in een gebied samen met de levenloze omgeving|Alleen de dieren die samen in een bos of een sloot leven § Bij een ecosysteem horen ook de planten en de levenloze dingen, zoals water en bodem.|Alle planten van één soort die samen in een gebied groeien § Een ecosysteem is meer dan één plantensoort. Alle dieren, planten en de bodem, het water en de lucht horen erbij.|Een plek waar mensen dieren verzorgen, zoals een dierentuin|Planten, dieren, bodem, water en lucht vormen samen een ecosysteem.',
 '3|samen|Wat gebeurt er als alle vossen uit een gebied verdwijnen?|Er komen meer konijnen, die meer planten eten|Er komen minder konijnen, want die hebben vossen nodig § Konijnen hebben vossen niet nodig. Zonder vossen worden ze minder opgegeten.|Er verandert niets, want vossen eten geen konijnen § Vossen eten wel konijnen. Als de vossen weg zijn, worden er dus minder konijnen opgegeten.|Er komen minder planten, want vossen eten planten|In een voedselweb hangt alles samen.',
 '3|samen|Wat is biodiversiteit?|De verscheidenheid aan planten en dieren in een gebied|Het aantal mensen dat in een stad of dorp woont § Biodiversiteit gaat over planten en dieren, niet over hoeveel mensen er wonen.|De hoeveelheid regen die in een jaar valt|Het aantal bomen van één soort in een bos § Veel bomen van één soort is juist weinig verscheidenheid. Het gaat om veel verschillende soorten.|Hoe meer soorten, hoe sterker een ecosysteem vaak is.',
 '4|samen|Wat stelt een voedselpiramide voor?|Hoeveel energie of biomassa er op elk niveau van een voedselketen is|Welke voedingsmiddelen mensen het meest moeten eten om gezond te blijven § Dat is de schijf van vijf voor mensen. Een voedselpiramide gaat over een voedselketen.|Hoe oud de dieren op elk niveau van een voedselketen worden § De piramide gaat niet over leeftijd. Hij laat zien hoeveel energie of biomassa er op elk niveau is.|Hoeveel verschillende soorten er in een gebied leven|Op elk hoger niveau is er minder energie beschikbaar.',
 '4|samen|Waarom staan er zo weinig roofdieren bovenaan een voedselketen?|Bij elke stap gaat veel energie verloren als warmte|Roofdieren zijn lui en krijgen daarom weinig jongen § Luiheid heeft er niets mee te maken. Bij elke stap in de keten gaat energie verloren als warmte.|Roofdieren eten ook planten, dus ze hebben weinig voedsel § De meeste roofdieren eten geen planten. Het komt door energieverlies bij elke stap.|Er is bovenaan altijd te veel voedsel voor ze|Maar ongeveer een tiende van de energie gaat over naar het volgende niveau.',
 '4|samen|Wat is natuurlijke selectie?|Organismen die het best aangepast zijn, overleven vaker en krijgen meer nakomelingen|Mensen kiezen welke dieren mogen blijven leven en welke niet § Bij natuurlijke selectie kiest de mens niet. De natuur zelf bepaalt wie het best overleeft.|Alle dieren overleven even goed, maar de sterkste krijgen meer eten|Dieren veranderen zichzelf expres zodat ze beter passen bij hun omgeving § Dieren kunnen zich niet expres aanpassen. Wie toevallig beter past, overleeft vaker.|Dit idee van Darwin verklaart evolutie.',
 '4|samen|Wat is een mutatie?|Een verandering in het DNA|Een verandering van woonplaats § Verhuizen verandert niets aan je erfelijk materiaal. Een mutatie is een verandering in het DNA.|Een soort voedselketen|Een ziekte door een virus § Een virus is een ziekteverwekker. Een mutatie is een verandering in het DNA.|Mutaties zorgen voor nieuwe varianten waarop selectie kan werken.',
 '4|samen|Wat is symbiose?|Twee soorten leven nauw samen, vaak met voordeel voor allebei|Twee dieren van verschillende soorten vechten om hetzelfde voedsel § Vechten om voedsel heet concurrentie. Bij symbiose leven ze samen.|Een dier eet een plant op en verspreidt zo de zaden § Bij symbiose leven twee soorten nauw samen. Iets opeten is geen samenleven.|Een plant groeit naar het licht toe, weg van de schaduw|Een voorbeeld is het korstmos: een schimmel en een alg samen.',
 '4|samen|Wat is een parasiet?|Een organisme dat leeft op of in een ander en daar schade toebrengt|Een organisme dat met zonlicht zelf zijn voedsel maakt § Zelf voedsel maken met zonlicht doen planten. Een parasiet leeft juist van een ander.|Een dier dat dode resten van planten en dieren opruimt|Een organisme dat samenleeft met een ander, met voordeel voor allebei § Samenleven met voordeel voor allebei is symbiose. Een parasiet doet de ander schade.|Een lintworm en een teek zijn parasieten.'
]);

// ===== Domein Stoffen en materialen (S): eigenschappen, fasen, mengen, scheiden en reacties =====
// Kerndoelen mens en natuur: materie (eigenschappen van stoffen en materialen, faseovergangen, het deeltjesmodel,
// mengsels en scheidingsmethoden, chemische reacties).
vragen('S',[
 // ---------- eigenschappen ----------
 '1|eigen|Welk ding is van hout?|Een houten lepel|Een glazen pot|Een metalen sleutel|Een plastic beker § Een plastic beker is van plastic, niet van hout. Een houten lepel wel.|Hout komt van bomen.',
 '1|eigen|Waarvan is een raam gemaakt?|Van glas|Van papier § Papier laat geen licht door en scheurt in de regen. Een raam is van glas.|Van wol|Van klei|Glas is doorzichtig: je kunt erdoor kijken.',
 '1|eigen|Wat blijft drijven in water?|Een kurk|Een steen|Een sleutel|Een knikker § Een knikker is van glas en zinkt meteen. Kurk is heel licht en blijft drijven.|Kurk is heel licht voor zijn grootte en drijft.',
 '1|eigen|Wat is zacht?|Een kussen|Een steen|Een spijker|Een tegel § Een tegel is hard. Een kussen is zacht.|Een kussen geeft mee als je erop drukt.',
 '1|eigen|{p_schaap}Welk materiaal komt van een schaap?|Wol|Glas|IJzer|Plastic § Plastic wordt in een fabriek gemaakt. Wol komt van een schaap.|Van de vacht van een schaap maken we wol.',
 '1|eigen|Wat wordt aangetrokken door een magneet?|Een ijzeren spijker|Een houten blokje|Een plastic lepel § Een magneet trekt geen plastic aan. Alleen dingen van ijzer, zoals een spijker.|Een stukje papier|Magneten trekken ijzer aan.',
 '2|eigen|Waarom is een pan van metaal gemaakt?|Metaal geleidt warmte goed|Metaal is zacht § Metaal is juist hard. Een pan is van metaal omdat warmte er goed doorheen gaat.|Metaal is doorzichtig § Metaal is juist niet doorzichtig. Een pan is van metaal omdat warmte er goed doorheen gaat.|Metaal is licht als een veer|De warmte van het vuur gaat zo snel naar het eten.',
 '2|eigen|Waarom heeft een pan vaak een handvat van plastic of hout?|Die materialen geleiden warmte slecht, dus je verbrandt je niet|Omdat plastic en hout mooier staan in de keuken dan metaal § Het gaat niet om hoe het eruitziet. Plastic en hout geleiden warmte slecht, dus het handvat blijft koel.|Omdat metaal te duur is om een heel handvat van te maken|Omdat plastic en hout sterker zijn dan metaal § Metaal is sterker. Plastic en hout worden niet heet, daarom zitten ze aan het handvat.|Plastic en hout zijn isolatoren voor warmte.',
 '2|eigen|Welk materiaal laat geen licht door?|Hout|Glas § Glas is doorzichtig: licht gaat er gewoon doorheen. Door hout komt geen licht.|Helder water § Door helder water kun je heen kijken. Het laat licht door.|Doorzichtig plastic|Hout is ondoorzichtig: het licht kan er niet doorheen, dus erachter ontstaat een schaduw. Glas laat licht wel door.',
 '2|eigen|Welk materiaal is buigzaam?|Rubber|Glas § Glas breekt als je het probeert te buigen. Rubber kun je buigen zonder dat het breekt.|Steen|Porselein § Porselein breekt als je het buigt. Rubber is buigzaam.|Rubber kun je buigen en uitrekken; glas breekt.',
 '2|eigen|Wat is een natuurlijk materiaal?|Katoen|Plastic § Plastic wordt in een fabriek gemaakt van aardolie. Katoen groeit aan een plant.|Nylon § Nylon wordt in een fabriek gemaakt, net als plastic. Katoen groeit aan een plant.|Polyester|Katoen komt van de katoenplant. Plastic wordt gemaakt van aardolie.',
 '2|eigen|Waarom is een regenjas vaak van plastic of nylon?|Die stoffen laten geen water door|Die stoffen zijn warm, net als wol § Wol is warm, maar laat wel water door. Plastic en nylon houden de regen tegen.|Die stoffen zijn zwaar en stevig § Plastic en nylon zijn juist licht. Ze zijn handig voor een regenjas omdat er geen water door komt.|Die stoffen laten de wind goed door|Plastic en nylon hebben geen gaatjes waar water door kan. Katoen zuigt water op en wordt nat.',
 '3|eigen|Wat bedoelen we met de dichtheid van een stof?|Hoeveel massa er in een bepaald volume zit|Hoe hard een stof is als je erop drukt § Hoe hard iets is, is een andere eigenschap. Dichtheid gaat over massa per volume.|Hoe warm een stof wordt in de zon|Hoeveel ruimte een stof inneemt § Dat is het volume. Dichtheid zegt hoeveel massa er in dat volume zit.|Een stof met een kleine dichtheid, zoals hout, drijft op water.',
 '3|eigen|Waarom drijft een groot houten schip, maar zinkt een kleine steen?|Hout heeft een kleinere dichtheid dan water, steen een grotere|Grote dingen drijven altijd, kleine dingen zinken altijd § Een klein stukje hout drijft ook, en een grote steen zinkt. Het gaat om de dichtheid, niet om de grootte.|Het schip is zwaarder dan de steen, en zware dingen drijven § Een schip is wel zwaarder, maar dat is het niet. Het gaat om de dichtheid.|Hout heeft een grotere dichtheid dan water, steen een kleinere|Of iets drijft, hangt af van de dichtheid, niet van de grootte.',
 '3|eigen|Wat is een geleider van elektriciteit?|Koper|Rubber § Rubber laat geen stroom door. Daarom zit er rubber om een snoer.|Plastic § Plastic laat geen stroom door; daarom zit het om draden heen. Koper geleidt stroom wel.|Glas|Daarom zijn draden van koper en zit er plastic omheen.',
 '3|eigen|Waarom wordt plastic afval een probleem in de natuur?|Plastic vergaat heel langzaam|Plastic lost op in water § Plastic lost niet op in water. Het blijft honderden jaren liggen.|Plastic is gezond voor dieren § Plastic is juist schadelijk: dieren eten het op of raken erin verstrikt.|Plastic verdwijnt binnen een week|Plastic blijft honderden jaren bestaan en breekt af tot microplastics.',
 '3|eigen|Welk metaal roest?|IJzer|Goud § Goud roest niet; daarom blijft een gouden ring glanzen. IJzer roest wel.|Aluminium § Aluminium roest niet zoals ijzer. Er komt alleen een dun beschermlaagje op.|Zilver|IJzer reageert met zuurstof en water tot roest.',
 '3|eigen|Wat is recyclen?|Van oud materiaal nieuwe producten maken|Afval verbranden § Bij verbranden is het materiaal weg. Bij recyclen maak je er iets nieuws van.|Afval begraven § Begraven is storten, daar maak je niets nieuws van. Recyclen is van oud materiaal iets nieuws maken.|Nieuwe grondstoffen uit de grond halen|Van oud papier maak je nieuw papier.',
 '4|eigen|Een blokje heeft een massa van 54 gram en een volume van 20 cm³. Wat is de dichtheid?|2,7 g/cm³|1080 g/cm³ § Je deelt massa door volume, niet vermenigvuldigen: 54 : 20 = 2,7.|0,37 g/cm³ § Je hebt het volume door de massa gedeeld. Het moet andersom: massa gedeeld door volume, 54 : 20.|74 g/cm³|Dichtheid = massa : volume = 54 : 20 = 2,7 g/cm³ (dat is aluminium).',
 '4|eigen|Water heeft een dichtheid van 1,0 g/cm³. Welke stof drijft op water?|Olie met een dichtheid van 0,9 g/cm³|IJzer met een dichtheid van 7,9 g/cm³ § IJzer heeft een veel grotere dichtheid dan water, dus het zinkt. Een stof drijft als de dichtheid kleiner is dan 1,0.|Glas met een dichtheid van 2,5 g/cm³ § Glas heeft een grotere dichtheid dan water (2,5 is meer dan 1,0), dus het zinkt.|Steen met een dichtheid van 2,7 g/cm³|Een stof met een kleinere dichtheid dan water drijft.',
 '4|eigen|Wat is het smeltpunt van een stof?|De temperatuur waarbij de stof van vast naar vloeibaar gaat|De temperatuur waarbij de stof gaat branden § Branden is een reactie met zuurstof. Smelten is van vast naar vloeibaar.|De temperatuur waarbij de stof bevriest tot ijs van water § Bevriezen is de omgekeerde richting: van vloeibaar naar vast. Smelten gaat van vast naar vloeibaar.|Het punt waar de stof oplost|Elke zuivere stof heeft een eigen smeltpunt; voor ijs is dat 0 °C.',
 '4|eigen|Waarom kun je een zuivere stof herkennen aan het kookpunt?|Elke zuivere stof heeft een vast kookpunt|Alle stoffen koken bij 100 °C § Alleen water kookt bij 100 °C. Elke zuivere stof heeft een eigen kookpunt.|Het kookpunt hangt af van de kleur § Kleur zegt niets over het kookpunt. Elke zuivere stof heeft zijn eigen vaste kookpunt.|Alleen water heeft een kookpunt|Stofeigenschappen zoals smeltpunt, kookpunt en dichtheid zijn kenmerkend.',
 '4|eigen|Wat is een legering?|Een mengsel van metalen, zoals brons of staal|Een soort plastic dat op metaal lijkt § Een legering is geen plastic, maar een mengsel van metalen, zoals brons of staal.|Een metaal dat helemaal zuiver is, zoals goud § Zuiver goud is maar één metaal. Een legering is een mengsel van metalen.|Een laagje roest op een metaal|Brons is koper met tin; staal is ijzer met een beetje koolstof.',
 '4|eigen|Welke stof is een element?|Zuurstof|Water § Water is opgebouwd uit waterstof en zuurstof. Het is dus geen element.|Zout § Zout bestaat uit natrium en chloor, dus twee soorten atomen. Een element bestaat uit één soort atoom.|Suiker|Een element bestaat uit één soort atomen. Water is een verbinding van waterstof en zuurstof.',
 // ---------- vast, vloeibaar en gas ----------
 '1|fase|{p_ijsje}Wat gebeurt er met een ijsje in de zon?|Het smelt|Het wordt harder|Het gaat groeien|Het wordt kouder § Een ijsje wordt in de zon juist warmer. Daardoor smelt het.|Door de warmte wordt het ijs vloeibaar.',
 '1|fase|Wat is ijs?|Bevroren water|Gesmolten water § Gesmolten water is gewoon water. IJs is bevroren water.|Melk|Glas|Water dat heel koud wordt, bevriest tot ijs.',
 '1|fase|Wat zie je als water heel heet wordt in een pan?|Het gaat koken en er komt damp af|Het wordt ijs en het gaat kraken § IJs ontstaat bij kou, niet bij hitte. Heet water gaat koken.|Het wordt groen en het gaat stinken|Er gebeurt helemaal niets mee|Bij het koken wordt water waterdamp.',
 '1|fase|Waar droogt de was het snelst?|Buiten in de zon en de wind|In een dichte kast op zolder § In een dichte kast komt geen wind en geen zon. Daar droogt de was heel langzaam.|In de koelkast bij de melk|In een plastic zak in de schuur|Warmte en wind laten het water sneller verdampen.',
 '1|fase|Wat is vloeibaar?|Melk|Een stoel|Een steen § Een steen kun je niet schenken. Melk wel, dus melk is vloeibaar.|Een boek|Een vloeistof kun je schenken.',
 '1|fase|Wat gebeurt er met een plas water na een zonnige dag?|Hij is verdwenen omdat het water is verdampt|Hij is groter geworden door de warme zon|Hij is ijs geworden door de koude nacht|Hij is helemaal de grond in gezakt § Een beetje water zakt in de grond, maar op een zonnige dag verdampt het meeste.|Het water is waterdamp geworden en zit nu in de lucht.',
 '2|fase|Wat zijn de drie fasen waarin water kan voorkomen?|Vast, vloeibaar en gas|Hard, zacht en nat § Hard, zacht en nat zijn geen fasen. De drie fasen zijn vast, vloeibaar en gas.|Warm, lauw en koud|IJs, sneeuw en hagel § IJs, sneeuw en hagel zijn allemaal vast. Water kan ook vloeibaar en een gas zijn.|Water kan vast zijn (ijs), vloeibaar (water) en een gas (waterdamp). Het blijft dezelfde stof, alleen de deeltjes bewegen anders.',
 '2|fase|Hoe heet het als waterdamp weer water wordt, zoals op een koude spiegel?|Condenseren|Verdampen § Verdampen is van water naar damp. Hier gaat het andersom: dat is condenseren.|Smelten § Smelten is van vast naar vloeibaar. Van gas naar vloeibaar heet condenseren.|Stollen|Waterdamp koelt af tegen de koude spiegel en wordt weer druppeltjes.',
 '2|fase|Hoe heet het als water ijs wordt?|Bevriezen (stollen)|Smelten (vloeibaar worden) § Smelten is van ijs naar water. Hier gaat het andersom: bevriezen.|Verdampen (gas worden) § Verdampen is van vloeibaar naar gas. Water dat ijs wordt, bevriest.|Condenseren|Als water afkoelt tot 0 °C, gaan de deeltjes vaste plekken innemen. Water wordt dan vast: het bevriest.',
 '2|fase|Bij welke temperatuur kookt water op zeeniveau?|100 °C|0 °C § Bij 0 °C bevriest water. Koken doet het bij 100 °C.|50 °C § Bij 50 °C is water heet, maar het kookt nog niet. Op zeeniveau kookt water bij 100 °C.|37 °C|Water kookt bij 100 graden Celsius en bevriest bij 0 graden.',
 '2|fase|Waarom zet een glas koude limonade druppels aan de buitenkant?|Waterdamp uit de lucht condenseert tegen het koude glas|De limonade lekt heel langzaam door het glas heen § Glas laat geen limonade door. Het water komt uit de lucht.|Het glas zweet, net zoals jij als je het warm hebt § Een glas kan niet zweten. Het water komt uit de lucht en condenseert tegen het koude glas.|Kou uit het glas verandert in waterdruppels|De druppels komen uit de lucht, niet uit het glas.',
 '2|fase|Wat is een gas?|Een stof die de hele ruimte vult en geen vaste vorm heeft|Een stof met een vaste vorm, zoals hout of steen § Een stof met een vaste vorm is vast. Een gas heeft geen vaste vorm en vult de hele ruimte.|Een stof die je kunt schenken en die onderin een glas blijft § Dat is een vloeistof. Een gas blijft niet onderin, het vult de hele ruimte.|Een stof die je niet kunt samenpersen, zoals water|Lucht is een mengsel van gassen.',
 '3|fase|Wat gebeurt er met de deeltjes van een stof als je hem verwarmt?|Ze gaan sneller bewegen|Ze worden groter § De deeltjes zelf worden niet groter. Ze gaan sneller bewegen.|Ze verdwijnen § Deeltjes verdwijnen niet als je ze verwarmt. Ze gaan sneller bewegen.|Ze stoppen met bewegen|Warmte laat de deeltjes harder bewegen. Daardoor zet een stof uit.',
 '3|fase|Waarom zet een stof uit als hij warmer wordt?|De deeltjes bewegen meer en hebben meer ruimte nodig|De deeltjes zelf worden groter als ze warm worden § De deeltjes blijven even groot. Ze bewegen meer en nemen meer ruimte in.|Er komen door de warmte nieuwe deeltjes bij § Er komen geen nieuwe deeltjes bij. Dezelfde deeltjes bewegen meer en hebben meer ruimte nodig.|De stof wordt zwaarder en duwt naar buiten|Daarom hebben bruggen naden: in de zomer zet het metaal uit.',
 '3|fase|Hoe heet het als een vaste stof direct een gas wordt, zoals droogijs?|Sublimeren|Smelten § Bij smelten wordt een stof vloeibaar. Droogijs slaat dat over en wordt meteen gas.|Condenseren § Condenseren is van gas naar vloeibaar. Van vast direct naar gas heet sublimeren.|Stollen|Droogijs (vaste koolstofdioxide) gaat direct over in gas.',
 '3|fase|Wat gebeurt er met suiker in warme thee?|Het lost op|Het verdampt § Suiker verdampt niet in thee. De suikerdeeltjes mengen zich tussen de waterdeeltjes: het lost op.|Het smelt tot vloeibare suiker § Smelten vraagt veel meer warmte. In thee lost suiker op tussen het water.|Het verdwijnt helemaal|De suiker is er nog: je proeft het. Het is opgelost.',
 '3|fase|Waarom lost suiker sneller op in warme thee dan in koude?|De deeltjes bewegen in warm water sneller|Warme thee is zoeter dan koude thee § Zoeter is het gevolg, niet de reden. In warm water bewegen de deeltjes sneller.|Suiker smelt in warm water, net als ijs § Suiker smelt pas bij heel hoge temperatuur. In thee lost het op, en warmte maakt dat sneller.|Koud water is zwaarder dan warm water|Snellere deeltjes maken de suiker sneller los.',
 '3|fase|In welke fase liggen de deeltjes het dichtst op elkaar en in een vaste ordening?|Vast|Vloeibaar § In een vloeistof liggen de deeltjes ook dicht bij elkaar, maar niet op een vaste plek.|Gas § In een gas zitten de deeltjes juist het verst uit elkaar. Dicht en geordend is vast.|In alle drie hetzelfde|In een vaste stof trillen de deeltjes op hun plek.',
 '4|fase|Hoe beschrijft het deeltjesmodel een gas?|Deeltjes ver uit elkaar, bewegen snel en vrij door de ruimte|Deeltjes dicht op elkaar, elk op een vaste plek in een rooster § Deeltjes op een vaste plek in een rooster: dat is een vaste stof, geen gas.|Deeltjes dicht tegen elkaar, ze schuiven langs elkaar heen § Dat past bij een vloeistof. In een gas zijn de deeltjes ver uit elkaar.|Een gas heeft geen deeltjes, het bestaat alleen uit lege ruimte|In een gas zijn de afstanden tussen de deeltjes groot.',
 '4|fase|Wat gebeurt er met de temperatuur van ijs dat smelt (bij gelijke druk)?|Die blijft 0 °C tot al het ijs gesmolten is|Die stijgt steeds, ook tijdens het smelten § Tijdens het smelten gaat de warmte naar het losmaken van de deeltjes. De temperatuur blijft 0 °C.|Die daalt, want smelten kost kou § Smelten kost juist warmte, geen kou. Die warmte gaat in het smelten zitten, dus de temperatuur blijft 0 °C.|Die springt in één keer naar 100 °C|De warmte wordt gebruikt om de deeltjes los te maken; de temperatuur blijft gelijk.',
 '4|fase|Waarom verdampt water ook al onder 100 °C?|Sommige deeltjes aan het oppervlak zijn snel genoeg om te ontsnappen|Water kookt eigenlijk altijd een klein beetje, ook als het koud is § Koken is iets anders: dan komen er overal in het water bellen. Verdampen gebeurt alleen aan het oppervlak.|Het water wordt niet minder, het wordt alleen onzichtbaar|Dat kan niet: water verdampt alleen als het 100 °C is § Een plas droogt ook op als het 20 °C is. Snelle deeltjes ontsnappen al eerder.|Verdampen gebeurt aan het oppervlak bij elke temperatuur, koken in de hele vloeistof.',
 '4|fase|Wat is een verzadigde oplossing?|Een oplossing waarin niet meer van de stof kan oplossen|Een oplossing waarin helemaal geen water meer zit § Er zit nog gewoon water in. Verzadigd betekent dat er niet méér van de stof in kan oplossen.|Een oplossing die net is gaan koken|Een oplossing waarin nog veel meer kan oplossen § Dan is hij juist niet verzadigd. Verzadigd betekent: er kan niets meer bij.|Wat je er dan nog bij doet, blijft op de bodem liggen.',
 '4|fase|Wat gebeurt er met het volume van water als het bevriest?|Het wordt groter|Het wordt kleiner § Water is een uitzondering: als ijs neemt het meer ruimte in. Daarom drijft ijs.|Het blijft hetzelfde § Water is bijzonder: het zet uit als het bevriest. Daarom kan een volle fles in de vriezer barsten.|Het verdwijnt|Water is een uitzondering: ijs neemt meer ruimte in. Daarom drijft ijs en kunnen leidingen knappen.',
 '4|fase|Waarom koel je af als je zweet?|Voor het verdampen van zweet is warmte nodig, die uit je huid komt|Zweet is altijd kouder dan je huid, en dat koelt je af § Zweet is ongeveer net zo warm als je huid. Het verdampen haalt warmte weg.|Zweet maakt kleine gaatjes waardoor koude lucht je huid in gaat § Zweet maakt geen gaatjes in je huid. Verdampen kost warmte, en die warmte komt uit je huid.|Als je zweet, gaat je hart langzamer kloppen en word je koel|Verdampen kost energie; die wordt aan je huid onttrokken.',
 // ---------- mengen, scheiden en reacties ----------
 '1|reactie|Je mengt zand en water. Hoe krijg je het zand er weer uit?|Door het door een filter of zeef te gieten|Door het heel lang en hard te roeren § Door roeren blijft het zand gemengd. Je moet het zand tegenhouden met een filter.|Door er een schep suiker bij te doen|Door het een nacht in de vriezer te zetten|Het zand blijft in het filter achter.',
 '1|reactie|{p_kampvuur}Wat gebeurt er met een stuk hout in een kampvuur?|Het verbrandt tot as|Het wordt ijs|Het smelt tot water § Hout smelt niet. Het verbrandt, en daarna blijft er as over.|Het wordt groter|Na het branden blijft er as over.',
 '1|reactie|{p_appel}Wat gebeurt er met een appel die lang ligt?|Hij gaat rotten|Hij wordt nieuw § Een appel wordt niet nieuw. Hij gaat rotten.|Hij wordt van steen|Hij verandert in een peer|Schimmels en bacteriën breken de appel af.',
 '1|reactie|Wat gebeurt er als je cake bakt?|Het beslag verandert in cake door de warmte|Het beslag blijft beslag, het wordt alleen warm § Beslag verandert in de oven echt. Je krijgt het daarna niet meer terug.|De cake wordt hard als ijs in de oven|Het beslag verdampt en er blijft niets over|Door de warmte verandert het beslag. Het wordt nooit meer beslag.',
 '1|reactie|Hoe krijg je de stukjes sinaasappel uit sap?|Met een zeef|Met een magneet § Een magneet trekt alleen ijzer aan, geen stukjes sinaasappel.|Door te blazen|Door te schudden|Een zeef houdt grote stukjes tegen.',
 '1|reactie|{p_fietsregen}Wat gebeurt er met een ijzeren fiets die altijd buiten in de regen staat?|Hij gaat roesten|Hij wordt goud|Hij smelt § Smelten kan alleen bij heel hoge hitte. In de regen gaat ijzer roesten.|Hij gaat groeien|Roest is bruin en ontstaat door water en lucht.',
 '2|reactie|Wat heeft een vuur nodig om te branden?|Brandstof, zuurstof en warmte|Alleen water en wind § Water dooft vuur juist vaak. Een vuur heeft brandstof, zuurstof en warmte nodig.|Alleen hout, verder niets § Hout alleen is niet genoeg. Een vuur heeft ook zuurstof en warmte nodig.|Zand, zout en lucht|Dit heet de branddriehoek. Haal je één ervan weg, dan gaat het vuur uit.',
 '2|reactie|Waarom dooft een kaarsje als je er een glas over zet?|De zuurstof raakt op|Het glas is te koud § Een glas maakt het vuur niet koud. De zuurstof in het glas raakt op.|Het glas houdt het licht tegen § Het licht gaat gewoon door het glas. De zuurstof onder het glas raakt op.|De kaars smelt te snel|Zonder zuurstof kan het vuur niet branden.',
 '2|reactie|Hoe haal je zout terug uit zout water?|Door het water te laten verdampen|Door het te filtreren § Zout is opgelost en gaat dwars door een filter. Laat het water verdampen.|Door een magneet te gebruiken § Zout is niet magnetisch. Laat het water verdampen, dan blijft het zout over.|Door te roeren|Zout gaat door een filter heen. Laat je het water verdampen, dan blijft het zout over.',
 '2|reactie|Hoe haal je ijzervijlsel uit zand?|Met een magneet|Met een zeef met grote gaten § IJzervijlsel en zand zijn allebei fijn en gaan allebei door de zeef.|Door te verdampen § Zand en ijzer verdampen niet. IJzer is magnetisch, dus een magneet trekt het eruit.|Door water toe te voegen|IJzer wordt aangetrokken door een magneet, zand niet.',
 '2|reactie|Waarom blus je een pan met brandende olie NIET met water?|Het water verdampt explosief en de brandende olie spat rond|Water maakt het vuur juist veel groter omdat water brandt § Water brandt niet. Het verdampt in één keer en laat de olie rondspatten.|Water is te koud en de pan kan daardoor barsten § Het gaat niet om de pan. Water zakt onder de olie, verdampt in een flits en laat de brandende olie spatten.|Olie lost op in water en gaat dan nog harder branden|Doe er een deksel op: dan komt er geen zuurstof meer bij.',
 '2|reactie|Is het smelten van chocolade een blijvende verandering?|Nee, als het afkoelt wordt het weer vast|Ja, het wordt daarna nooit meer vast § Gesmolten chocolade wordt wel weer vast als het afkoelt. Het is geen blijvende verandering.|Ja, er ontstaat een andere stof uit § Er ontstaat geen andere stof. Gestolde chocolade is nog steeds chocolade.|Nee, het verdampt en komt later terug|Smelten verandert alleen de fase, niet de stof.',
 '3|reactie|Wat is het verschil tussen een mengsel en een nieuwe stof?|In een mengsel blijven de stoffen hetzelfde; bij een reactie ontstaan nieuwe stoffen|Er is geen verschil: als je stoffen mengt, ontstaat altijd een nieuwe stof § Als je zand en water mengt, ontstaat er geen nieuwe stof. Dat is een mengsel.|Een mengsel is altijd vloeibaar, een nieuwe stof is altijd vast § Een mengsel kan ook vast zijn, zoals zand met ijzer. Het verschil is of er nieuwe stoffen ontstaan.|Een nieuwe stof kun je altijd weer scheiden met een zeef of filter|Bij een chemische reactie verdwijnen stoffen en ontstaan nieuwe.',
 '3|reactie|Welke verandering is een chemische reactie?|Hout verbranden|IJs smelten § Gesmolten ijs is nog steeds water. Er ontstaat geen nieuwe stof, dus het is geen reactie.|Suiker oplossen in thee § Opgeloste suiker is nog steeds suiker. Er ontstaat geen nieuwe stof.|Water koken|Bij verbranden ontstaan nieuwe stoffen, zoals koolstofdioxide en as.',
 '3|reactie|Welke stoffen ontstaan als hout of aardgas verbrandt?|Koolstofdioxide en water|Zuurstof en suiker § Zuurstof is juist nodig om te branden. Er ontstaan koolstofdioxide en water.|Zand en as § As blijft wel over, maar er ontstaat geen zand. De gassen die ontstaan zijn koolstofdioxide en water(damp).|Stikstof en zuurstof|Bij volledige verbranding van zulke brandstoffen ontstaan koolstofdioxide en water.',
 '3|reactie|Hoe kun je zien dat er een chemische reactie is gebeurd?|Er ontstaan gasbelletjes, er verandert een kleur of er komt warmte vrij|De stof wordt kleiner of groter, maar verder blijft alles hetzelfde § Groter of kleiner worden zegt niets. Bij een reactie zie je bijvoorbeeld belletjes, een andere kleur of warmte.|De stof is gesmolten of gestold, maar het is nog dezelfde stof § Smelten en stollen veranderen alleen de fase. Er ontstaat geen nieuwe stof.|De stof is opgelost in water en je ziet hem niet meer|Bijvoorbeeld azijn en soda: het bruist.',
 '3|reactie|Wat gebeurt er als je azijn bij bakpoeder doet?|Het gaat bruisen omdat er koolstofdioxide ontstaat|Het gaat bruisen omdat het water gaat koken § Er is niets verwarmd, dus het kookt niet. De bellen zijn koolstofdioxide.|Het wordt vast en hard, zoals gips § Het mengsel wordt niet hard. Het gaat bruisen omdat er een gas ontstaat: koolstofdioxide.|Het bevriest omdat het mengsel kouder wordt|Dit is een chemische reactie waarbij een gas ontstaat.',
 '3|reactie|Waarom wordt een gesneden appel bruin?|Stoffen in de appel reageren met zuurstof uit de lucht|De appel verbrandt door het licht in de keuken § Lamplicht verbrandt geen appel. Stoffen in de appel reageren met zuurstof uit de lucht.|De appel droogt uit en wordt daardoor bruin § Uitdrogen maakt de appel niet zo snel bruin. Het is een reactie met zuurstof.|De appel wordt vies van het metaal van je mes|Een beetje citroensap remt die reactie.',
 '4|reactie|Wat zijn de beginstoffen en reactieproducten bij een reactie?|Beginstoffen verdwijnen, reactieproducten ontstaan|Ze blijven allebei onveranderd § Bij een reactie verandert er juist iets: beginstoffen verdwijnen, nieuwe stoffen ontstaan.|Reactieproducten bestaan al voor de reactie § Reactieproducten ontstaan pas tijdens de reactie; daarvoor waren ze er nog niet.|Beginstoffen ontstaan uit het niets|Bijvoorbeeld: methaan + zuurstof geeft koolstofdioxide + water.',
 '4|reactie|Wat zegt de wet van behoud van massa?|Bij een reactie is de totale massa voor en na gelijk|Bij een reactie verdwijnt altijd een deel van de massa § Er verdwijnt geen massa. Ook een gas dat ontsnapt, heeft massa: alles samen blijft gelijk.|Gassen hebben geen massa, dus die tellen niet mee § Gassen hebben wel massa. Als je ze meetelt, blijft de totale massa gelijk.|Bij verbranding wordt de massa altijd groter|Atomen gaan niet verloren; ze worden anders gerangschikt.',
 '4|reactie|Wat is een ontledingsreactie?|Eén stof valt uiteen in twee of meer stoffen|Twee stoffen mengen zonder te reageren § Bij een mengsel ontstaan geen nieuwe stoffen. Bij ontleding valt één stof uiteen.|Een stof lost op § Bij oplossen ontstaat geen nieuwe stof. Bij ontleden valt één stof uiteen in nieuwe stoffen.|Een stof smelt|Bijvoorbeeld water ontleden met stroom in waterstof en zuurstof.',
 '4|reactie|Welke scheidingsmethode gebruik je om alcohol en water van elkaar te scheiden?|Destilleren|Filtreren § Alcohol en water zijn allebei vloeibaar en gaan samen door een filter.|Bezinken § Alcohol en water mengen helemaal, dus er bezinkt niets. Je scheidt ze door hun verschillende kookpunt: destilleren.|Met een magneet|Alcohol kookt bij 78 °C en water bij 100 °C. Bij destilleren verdampt de alcohol eerst en vang je die apart op.',
 '4|reactie|Een oplossing heeft pH 3. Wat is dat?|Zuur|Basisch § Basisch is boven pH 7. Onder pH 7 is zuur.|Neutraal § Neutraal is pH 7. Lager dan 7 is zuur.|Zout|Onder pH 7 is zuur, pH 7 neutraal, boven 7 basisch.',
 '4|reactie|Wat is een molecuul?|Een deeltje dat bestaat uit twee of meer aan elkaar gebonden atomen|Een losse cel die je alleen met een microscoop kunt zien § Een cel is veel groter en bestaat uit heel veel moleculen. Een molecuul is een groepje gebonden atomen.|Een stof die uit maar één soort atomen bestaat § Ook een stof met één soort atomen kan moleculen hebben, zoals zuurstof O₂. Het gaat om gebonden atomen.|Een mengsel van verschillende stoffen, zoals lucht|Een watermolecuul (H₂O) bestaat uit twee waterstofatomen en één zuurstofatoom.'
]);

// ===== Domein Krachten en energie (K): krachten en bewegen, licht en geluid, energie en elektriciteit =====
// Kerndoelen mens en natuur: energie (vormen, omzetting, behoud, energievoorziening), krachten en beweging,
// licht en geluid, elektriciteit en magnetisme.
vragen('K',[
 // ---------- krachten en bewegen ----------
 '1|kracht|{p_bal}Wat gebeurt er als je een bal loslaat?|Hij valt naar beneden|Hij blijft zweven § Een bal blijft niet zweven. De aarde trekt hem naar beneden.|Hij gaat omhoog|Hij verdwijnt|De aarde trekt alles naar beneden. Dat heet zwaartekracht.',
 '1|kracht|Hoe krijg je een bal in beweging?|Je duwt of trapt ertegen|Je kijkt ernaar|Je praat ertegen|Je wacht tot hij zelf gaat § Een bal gaat niet vanzelf rollen. Er is een duw of trap nodig.|Een duw of een trek is een kracht.',
 '1|kracht|{p_ijs}Waarom glijd je makkelijk uit op ijs?|IJs is glad, er is weinig wrijving|IJs is warm en daardoor nat|IJs is ruw en daardoor stroef § IJs is juist glad, niet ruw. Daarom glijd je zo makkelijk uit.|Je schoenen worden kleiner van de kou|Op een glad oppervlak is er weinig wrijving.',
 '1|kracht|Wat trekt een magneet aan?|Een paperclip van ijzer|Een gum|Een potlood van hout|Een glazen knikker § Een magneet trekt geen glas aan. Alleen ijzer, zoals een paperclip.|Magneten trekken ijzer aan.',
 '1|kracht|Waar ga je harder van een glijbaan: van een hoge of een lage?|Van een hoge|Van een lage|Allebei even hard § Hoe hoger je begint, hoe harder je beneden gaat.|Van geen van beide|Hoe hoger je begint, hoe harder je beneden bent.',
 '1|kracht|Wat gebeurt er als je twee magneten met dezelfde kant naar elkaar houdt?|Ze duwen elkaar weg|Ze plakken aan elkaar § Met dezelfde kanten duwen magneten elkaar weg. Ze plakken alleen met verschillende kanten.|Ze worden warm|Er gebeurt niets|Gelijke polen stoten elkaar af.',
 '2|kracht|Wat is wrijving?|Een kracht die beweging tegenwerkt als twee oppervlakken langs elkaar gaan|Een kracht die ervoor zorgt dat dingen blijven zweven en niet vallen § Wrijving laat niets zweven. Het is een kracht die beweging afremt als oppervlakken langs elkaar schuren.|Een kracht waarmee een magneet ijzer naar zich toe trekt|Een kracht die dingen steeds sneller laat gaan als ze rollen § Wrijving maakt dingen juist langzamer. Het werkt de beweging tegen.|Door wrijving remt een fiets en worden je handen warm als je ze tegen elkaar wrijft.',
 '2|kracht|Waarom hebben fietsbanden een profiel?|Voor meer grip (wrijving) op de weg|Om minder snel een lekke band te krijgen § Profiel helpt niet tegen een lekke band. Het geeft grip op een natte weg.|Omdat het er mooier en stoerder uitziet § Het profiel is er niet voor de sier. De groeven geven meer wrijving, dus meer grip op de weg.|Om de band lichter te maken|Het profiel zorgt dat je niet wegglijdt.',
 '2|kracht|Welke magneetpolen trekken elkaar aan?|Noord en zuid|Noord en noord § Twee noordpolen duwen elkaar weg. Alleen noord en zuid trekken elkaar aan.|Zuid en zuid § Twee gelijke polen stoten elkaar af, dus ook zuid en zuid. Alleen ongelijke polen trekken elkaar aan.|Geen enkele|Een magneet heeft een noordpool en een zuidpool. Ongelijke polen trekken elkaar aan, gelijke polen duwen elkaar weg.',
 '2|kracht|Waarom wijst een kompasnaald naar het noorden?|De naald is een magneetje en de aarde gedraagt zich als een grote magneet|De wind waait meestal uit het noorden en duwt de naald die kant op § Wind kan een kompas in een doosje niet bewegen. De aarde werkt als een grote magneet.|De naald wordt aangetrokken door de zon, die altijd in het noorden staat § De zon staat nooit in het noorden. De aarde zelf werkt als een grote magneet.|De naald volgt de maan, net zoals het water bij eb en vloed|De aarde werkt als een grote magneet. De kompasnaald is een klein magneetje en draait zo dat hij met die grote magneet meedraait.',
 '2|kracht|Waarom kun je met een lange stok een zware steen makkelijker optillen?|Een hefboom vergroot je kracht|De stok maakt de steen magnetisch § Hout is niet magnetisch, en een steen ook niet. Een lange stok werkt als hefboom en vergroot je kracht.|De steen wordt lichter door de stok § De steen blijft even zwaar. De stok werkt als hefboom en vergroot je kracht.|Je spieren worden sterker door de stok|Met een hefboom heb je minder kracht nodig, maar beweeg je over een langere afstand.',
 '2|kracht|Waarom drijft een opgeblazen ballon op water?|Hij is licht voor zijn grootte|Hij is zwaar § Een opgeblazen ballon is niet zwaar. Hij zit vol lucht en is licht voor zijn grootte.|Ballonnen zinken altijd § Een ballon met lucht zinkt niet: lucht is veel lichter dan water.|Water trekt ballonnen aan|Het water duwt omhoog tegen de ballon. Dat heet opwaartse kracht.',
 '3|kracht|In welke eenheid meet je kracht?|Newton|Kilogram § Kilogram is de eenheid van massa. Kracht meet je in newton.|Meter § Met een meter meet je lengte. Kracht meet je in newton.|Liter|Een kracht van ongeveer 10 newton is nodig om 1 kilogram op te tillen.',
 '3|kracht|Waarom valt een veer langzamer dan een knikker?|De luchtweerstand remt de veer veel meer af|Op een veer werkt geen zwaartekracht § Op een veer werkt wel zwaartekracht, anders zou hij niet vallen. De lucht remt de veer af.|De knikker wordt door de aarde aangetrokken als een magneet|Lichte dingen vallen altijd langzamer, ook zonder lucht § Zonder lucht vallen een veer en een knikker even snel. Het verschil komt door de lucht.|Zonder lucht, zoals op de maan, vallen ze even snel.',
 '3|kracht|Wat gebeurt er met een fietser als hij plotseling remt?|Zijn lichaam wil nog doorgaan en schiet naar voren|Zijn lichaam wordt naar achteren geduwd § Zijn lichaam gaat niet naar achteren. Het wil doorgaan en schiet naar voren.|Hij wordt even zwaarder en zakt in elkaar § Je wordt niet zwaarder als je remt. Je lichaam wil nog doorgaan en schiet naar voren.|Er gebeurt niets, hij stopt meteen mee|Dit heet traagheid. Daarom draag je in de auto een gordel.',
 '3|kracht|Wat is een katrol?|Een wiel met een touw om dingen makkelijker op te hijsen|Een magneet waarmee je ijzeren dingen kunt optillen § Een katrol is geen magneet. Het is een wiel met een touw eroverheen om iets op te hijsen.|Een schakelaar waarmee je een kraan aan en uit zet|Een tandwiel dat in een klok de wijzers laat draaien § Een tandwiel heeft tanden en geen touw. Een katrol is een wiel met een touw.|Met meerdere katrollen heb je minder kracht nodig.',
 '3|kracht|Waarom zak je met sneeuwschoenen niet weg in de sneeuw?|Je gewicht wordt over een groter oppervlak verdeeld|Sneeuwschoenen maken je lichter dan je bent § Je wordt niet lichter. Je gewicht wordt over meer sneeuw verdeeld.|De sneeuw wordt hard door de vorm van de schoenen § De sneeuw wordt niet hard. Je gewicht wordt over een groot oppervlak verdeeld, dus de druk is kleiner.|Je zweeft een klein beetje boven de sneeuw|Een groter oppervlak geeft minder druk.',
 '3|kracht|Wat betekent het als krachten in evenwicht zijn?|Ze heffen elkaar op en er verandert niets aan de beweging|Er werkt helemaal geen enkele kracht op het voorwerp § Er werken wel krachten, maar ze zijn even groot en tegengesteld.|Het voorwerp valt altijd naar beneden § Een voorwerp in evenwicht valt juist niet. De krachten heffen elkaar op.|Het voorwerp gaat steeds sneller in één richting|Bij touwtrekken met twee even sterke teams beweegt het touw niet.',
 '4|kracht|Een auto rijdt 90 km in 1,5 uur. Wat is de gemiddelde snelheid?|60 km/h|135 km/h § Je deelt de afstand door de tijd: 90 : 1,5 = 60. Niet keer 1,5.|45 km/h § Je hebt 90 gedeeld door 2. Deel door 1,5 uur: 90 : 1,5 = 60 km/h.|90 km/h|Snelheid = afstand : tijd = 90 : 1,5 = 60 km/h.',
 '4|kracht|Wat is het verschil tussen massa en gewicht?|Massa is hoeveel stof er is (kg), gewicht is de kracht waarmee iets op een ondergrond drukt (N)|Gewicht is hoeveel stof er is (kg), massa is de kracht waarmee iets op een ondergrond drukt (N) § Je hebt ze omgedraaid. Massa is hoeveel stof er is (kg), gewicht is een kracht (N).|Er is geen verschil: massa en gewicht meet je allebei in kilogram|Massa verandert op de maan, gewicht blijft overal in het heelal hetzelfde § Het is andersom: je massa blijft overal gelijk, je gewicht is op de maan kleiner.|Op de maan is je massa hetzelfde, maar je gewicht kleiner.',
 '4|kracht|Wat is de formule voor druk?|Druk = kracht : oppervlakte|Druk = massa x snelheid § Massa keer snelheid heeft niets met druk te maken. Druk is kracht gedeeld door oppervlakte.|Druk = afstand : tijd|Druk = kracht x oppervlakte § Bij een groter oppervlak wordt de druk juist kleiner. Je deelt dus door de oppervlakte.|Een spijker heeft een kleine punt: daardoor is de druk groot.',
 '4|kracht|Wat zegt de hefboomwet?|Kracht x arm links = kracht x arm rechts|Kracht + arm is altijd 10 § Er is geen vast getal 10. Bij evenwicht is kracht keer arm links gelijk aan kracht keer arm rechts.|Hoe korter de arm, hoe kleiner de kracht die nodig is § Bij een kortere arm heb je juist een grotere kracht nodig.|Een hefboom werkt alleen met magneten|Een kind van 30 kg op 2 meter houdt een volwassene van 60 kg op 1 meter in evenwicht.',
 '4|kracht|Een veer rekt 2 cm uit bij 1 N. Hoeveel rekt hij uit bij 3 N?|6 cm|3 cm § Bij 3 keer zoveel kracht rekt hij 3 keer zo ver uit: 3 x 2 cm = 6 cm.|2 cm § Bij 3 keer zoveel kracht rekt de veer ook 3 keer zo ver uit: 3 x 2 cm.|1,5 cm|De uitrekking is evenredig met de kracht: 3 x 2 cm = 6 cm.',
 '4|kracht|Waarom heeft een auto kreukelzones?|Ze verlengen de botsing zodat de kracht op de inzittenden kleiner is|Ze maken de auto lichter, zodat hij minder brandstof gebruikt § Kreukelzones gaan over veiligheid, niet over brandstof. Ze vangen de klap op door in te deuken.|Ze zorgen voor minder luchtweerstand als de auto hard rijdt|Ze maken de auto zo stijf dat hij bij een botsing niet vervormt § Juist omdat de voorkant kreukt, duurt de botsing langer en wordt de kracht kleiner.|Een langere remweg bij een botsing betekent een kleinere kracht.',
 // ---------- licht en geluid ----------
 '1|licht|Wanneer zie je een schaduw?|Als iets het licht tegenhoudt|Als het helemaal donker is § In het helemaal donker is er geen licht, dus ook geen schaduw.|Als het regent|Als je je ogen dicht doet|Een schaduw ontstaat achter een voorwerp dat licht tegenhoudt.',
 '1|licht|Waar komt licht vandaan?|Van de zon of een lamp|Van een stoel of tafel|Van een boek of schrift|Van de grond of de muur § Een muur geeft zelf geen licht. Licht komt van de zon of een lamp.|De zon en lampen geven licht.',
 '1|licht|Waarmee kun je jezelf zien?|Met een spiegel|Met een stuk hout|Met een steen|Met een handdoek § Een handdoek kaatst geen beeld terug. Een spiegel wel.|Een spiegel kaatst licht terug.',
 '1|licht|{p_trommel}Hoe ontstaat geluid bij een trommel?|Het vel trilt als je erop slaat|De trommel wordt warm § Warmte maakt geen geluid. Het vel trilt en die trilling hoor je.|De trommel geeft licht|Door de kleur van de trommel|Geluid ontstaat door trillingen.',
 '1|licht|{p_regenboog}Wanneer zie je een regenboog?|Als de zon schijnt en het tegelijk regent|Als het nacht is en de maan schijnt § Voor een regenboog heb je zonlicht en regendruppels nodig, geen maan.|Als het sneeuwt en het donker is|Als het mistig is en de zon weg is|Zonlicht wordt in de regendruppels gesplitst in kleuren.',
 '1|licht|Waarom draag je in het donker reflecterende kleding op de fiets?|Zodat auto\'s je beter zien|Omdat die kleding warmer is|Omdat het mooi glimt|Zodat jij de weg beter ziet § Reflecterende kleding geeft zelf geen licht. Het kaatst licht van auto\'s terug.|Reflectoren kaatsen het licht van koplampen terug.',
 '2|licht|Wanneer is je schaduw het kortst?|Midden op de dag als de zon hoog staat|Vroeg in de ochtend als de zon opkomt § Vroeg in de ochtend staat de zon laag. Dan is je schaduw juist lang.|Laat in de middag als de zon zakt § Als de zon laag staat, aan het eind van de middag, wordt je schaduw juist lang.|Bij zonsondergang als de zon laag staat|Hoe hoger de zon, hoe korter de schaduw.',
 '2|licht|Waarom zie je eerst de bliksem en hoor je daarna de donder?|Licht gaat veel sneller dan geluid|Geluid gaat sneller dan licht § Het is andersom: licht is veel sneller dan geluid.|De donder komt later § Licht is juist veel sneller dan geluid. Daarom zie je de bliksem eerst.|Je ogen werken sneller dan je oren|Licht is bijna meteen bij je, geluid doet over een kilometer ongeveer drie seconden.',
 '2|licht|Hoe maak je een hogere toon op een gitaar?|Door de snaar korter of strakker te maken|Door de snaar langer of losser te maken § Een langere of lossere snaar trilt langzamer. Dan wordt de toon juist lager.|Door veel harder op de snaar te slaan § Harder slaan maakt de toon luider, maar niet hoger.|Door zachter en langzamer te spelen|Een kortere of strakkere snaar trilt sneller en geeft een hogere toon.',
 '2|licht|Kan geluid door water gaan?|Ja, geluid gaat door lucht, water en vaste stoffen|Nee, geluid gaat alleen door lucht en door niets anders § Geluid gaat niet alleen door lucht. Onder water hoor je ook geluid, en door een muur heen ook.|Nee, water houdt al het geluid tegen § Onder water kun je best geluid horen. Water geeft geluid zelfs goed door.|Alleen als het water bevroren is tot ijs|Walvissen roepen elkaar onder water over grote afstand.',
 '2|licht|Waarom is een witte auto in de zomer minder heet dan een zwarte?|Wit kaatst meer licht terug, zwart neemt meer op|Zwart kaatst meer licht terug, wit neemt meer op § Het is andersom: wit kaatst licht terug en zwart neemt het op.|Wit is zwaarder en wordt daardoor minder warm § Kleur heeft niets met zwaarte te maken. Wit kaatst het licht terug, zwart neemt het op.|Zwart geeft zelf licht en warmte af|Donkere kleuren nemen meer licht op en worden warmer.',
 '2|licht|Wat is een echo?|Geluid dat terugkaatst tegen een muur of berg|Licht dat terugkaatst tegen een spiegel § Licht tegen een spiegel heet terugkaatsing. Een echo is teruggekaatst geluid.|Een geluid dat steeds harder wordt § Een echo wordt niet harder, eerder zachter. Het is geluid dat terugkaatst.|Een trilling die je in je buik voelt|In een lege hal hoor je vaak een echo.',
 '3|licht|Wat gebeurt er met licht als het van lucht in water gaat?|Het verandert van richting (breking)|Het stopt meteen bij het water § Licht gaat gewoon door water heen, dat zie je in een zwembad. Het buigt wel af.|Het wordt omgezet in geluid|Het gaat sneller en rechtdoor § In water gaat licht juist langzamer en het verandert van richting.|Daarom lijkt een rietje in een glas water geknikt.',
 '3|licht|Waaruit bestaat wit licht?|Uit alle kleuren van de regenboog|Uit één kleur, en die heet wit § Met een prisma zie je dat wit licht uit alle kleuren bestaat.|Uit zwart en wit door elkaar § Zwart is geen licht. Wit licht bestaat uit alle kleuren van de regenboog samen.|Uit alleen rood en blauw licht|Met een prisma kun je wit licht splitsen in kleuren.',
 '3|licht|Waarom zie je een rode appel als rood?|De appel kaatst vooral rood licht terug|De appel maakt zelf rood licht § Een appel geeft zelf geen licht; in het donker zie je hem niet. Hij kaatst rood licht terug.|De appel neemt vooral rood licht op § Het rode licht wordt juist teruggekaatst, en dat zien je ogen.|Je ogen kleuren de appel rood|De andere kleuren worden opgenomen door de appel.',
 '3|licht|Waarom kun je in de ruimte niets horen?|Er is geen lucht die kan trillen|Het is daar te koud voor geluid § Kou houdt geluid niet tegen. Er is geen lucht die kan trillen.|Het is daar te donker om te horen § Donker heeft niets met horen te maken. In de ruimte is geen lucht die kan trillen.|Geluid gaat daar te snel om te horen|Geluid heeft een stof nodig om zich te verplaatsen.',
 '3|licht|Waarom kan te hard geluid je oren beschadigen?|De haarcellen in je binnenoor raken kapot|Je trommelvlies wordt er groter van § Je trommelvlies groeit niet. De kleine haarcellen in je binnenoor raken kapot.|Je oren worden te warm en gaan ontsteken|Je kunt daarna alleen nog hoge tonen horen § Je raakt juist vaak eerst de hoge tonen kwijt. De haarcellen gaan kapot.|Kapotte haarcellen herstellen niet. Draag oordoppen bij harde muziek.',
 '3|licht|Hoe heet een lens die in het midden dikker is dan aan de rand?|Een bolle lens|Een holle lens § Een holle lens is in het midden dunner dan aan de rand.|Een vlakke lens § Een vlakke lens is overal even dik. Dikker in het midden is een bolle lens.|Een spiegel|Een vergrootglas is een bolle lens.',
 '4|licht|Wat is de frequentie van een geluid?|Het aantal trillingen per seconde|Hoe hard het geluid klinkt in je oor § Hoe hard het klinkt, is de geluidssterkte. Frequentie is trillingen per seconde.|Hoe snel het geluid door de lucht gaat § Hoe snel geluid gaat, is de geluidssnelheid. Frequentie is het aantal trillingen per seconde.|Hoe lang het geluid blijft klinken|Frequentie meet je in hertz (Hz). Hoe hoger, hoe hoger de toon.',
 '4|licht|In welke eenheid meet je hoe hard geluid is?|Decibel (dB)|Hertz (Hz) § In hertz meet je de toonhoogte. Hoe hard geluid is, meet je in decibel.|Newton (N) § Newton is de eenheid van kracht. Hoe hard geluid is, meet je in decibel.|Watt (W)|Boven ongeveer 80 dB kan langdurig luisteren gehoorschade geven.',
 '4|licht|Wat zegt de terugkaatsingswet?|Hoek van inval is gelijk aan hoek van terugkaatsing|Licht kaatst altijd recht terug naar waar het vandaan kwam § Alleen licht dat recht op de spiegel valt, gaat recht terug. Verder zijn de hoeken gelijk.|De hoek van terugkaatsing is twee keer de hoek van inval § Geen twee keer: de hoek van inval en de hoek van terugkaatsing zijn precies even groot.|Licht wordt bij een spiegel gebroken en gaat er dwars doorheen|Gemeten ten opzichte van de normaal.',
 '4|licht|Hoe snel gaat licht ongeveer?|300.000 km per seconde|340 meter per seconde § 340 meter per seconde is de snelheid van geluid. Licht is veel sneller.|1000 km per uur § 1000 km per uur is ongeveer zo snel als een vliegtuig. Licht gaat veel sneller: 300.000 km per seconde.|30 km per seconde|Geluid gaat in lucht ongeveer 340 m/s; licht bijna een miljoen keer sneller.',
 '4|licht|Je hoort de donder 6 seconden na de bliksem. Hoe ver is het onweer ongeveer?|2 kilometer|6 kilometer § Geluid gaat ongeveer 1 km per 3 seconden. 6 seconden is dus 2 km.|600 meter § Geluid legt ongeveer 340 meter per seconde af. In 6 seconden is dat ongeveer 2000 meter.|20 kilometer|Geluid legt ongeveer 1 km af in 3 seconden: 6 : 3 = 2 km.',
 '4|licht|Wat doet een bolle lens met evenwijdige lichtstralen?|Hij laat ze samenkomen in het brandpunt|Hij spreidt ze uit, zodat ze uit elkaar gaan § Een holle lens spreidt licht uit. Een bolle lens brengt het samen.|Hij kaatst ze terug, net als een spiegel § Terugkaatsen doet een spiegel. Licht gaat door een lens heen en komt samen in het brandpunt.|Hij houdt ze tegen, zodat er schaduw ontstaat|Daarom kun je met een vergrootglas zonlicht bundelen.',
 // ---------- energie en elektriciteit ----------
 '1|energie|{p_zaklamp}Wat heeft een zaklamp nodig om te branden?|Een batterij|Water|Zand|Een magneet § Een magneet geeft geen stroom aan een zaklamp. Daarvoor is een batterij nodig.|De batterij geeft de stroom voor het lampje.',
 '1|energie|Waarom mag je nooit iets in een stopcontact steken?|Je kunt een gevaarlijke schok krijgen|Het stopcontact gaat dan kapot § Het gaat niet om het stopcontact, maar om jou: een schok is gevaarlijk.|Het mag wel|Dan gaat het licht aan|Stroom uit het stopcontact is levensgevaarlijk.',
 '1|energie|Wat heb je nodig om te kunnen rennen en spelen?|Energie uit je eten|Stroom uit een batterij § Jij werkt niet op batterijen. Je haalt energie uit je eten.|Benzine uit de tank|Stroom uit het stopcontact|Je lichaam haalt energie uit voedsel.',
 '1|energie|Wat geeft warmte?|De zon|De maan § De maan geeft geen warmte. Ze kaatst alleen licht van de zon terug.|Een ijsblokje|Sneeuw|De zon verwarmt de aarde.',
 '1|energie|Hoe kun je energie besparen?|Het licht uitdoen als je de kamer uitgaat|Alle lampen aanlaten als je weggaat § Lampen laten branden kost juist energie. Doe ze uit als je weggaat.|De koelkast open laten staan als het warm is|De tv aanlaten als je gaat slapen|Zo verspil je geen stroom.',
 '1|energie|Wat draait er bij een windmolen?|De wieken|De deur|Het dak § Het dak van een molen kan soms draaien, maar wat in de wind ronddraait zijn de wieken.|De grond|De wind laat de wieken draaien en zo maakt de molen stroom.',
 '2|energie|Wat is een stroomkring?|Een gesloten rondje waardoor stroom kan lopen|Een batterij waar geen draden aan vastzitten § Een batterij zonder draden is geen kring: de stroom kan nergens heen. Een kring is een gesloten rondje.|Een lampje dat los op tafel ligt|Een draad die aan één kant open is § Als de draad open is, kan de stroom niet rond. De kring moet dicht zijn.|Alleen als de kring gesloten is, brandt het lampje.',
 '2|energie|Wat doet een schakelaar?|Hij maakt de stroomkring open of dicht|Hij maakt zelf nieuwe stroom § Een schakelaar maakt geen stroom. Hij opent of sluit de kring.|Hij geeft licht als het donker is § Een schakelaar geeft zelf geen licht. Hij maakt de stroomkring open of dicht.|Hij slaat de stroom op voor later|Met een schakelaar zet je een apparaat aan of uit.',
 '2|energie|Welke energiebron raakt NIET op?|Zonne-energie|Aardgas § Aardgas raakt op: er zit maar een beperkte voorraad in de grond.|Steenkool § Steenkool is een fossiele brandstof en raakt een keer op. De zon blijft schijnen.|Uranium voor kerncentrales|Zon, wind en water zijn duurzame energiebronnen.',
 '2|energie|Welk materiaal geleidt stroom?|Een ijzeren spijker|Een plastic liniaal § Plastic laat geen stroom door. IJzer wel.|Een houten potlood § Hout geleidt geen stroom. IJzer is een metaal en geleidt wel.|Een rubberen gum|In metalen zoals ijzer kunnen kleine deeltjes (elektronen) makkelijk bewegen. Daardoor kan stroom erdoor lopen.',
 '2|energie|Wat zijn fossiele brandstoffen?|Aardgas, aardolie en steenkool|Zon, wind en stromend water § Zon, wind en water zijn duurzame energiebronnen die niet opraken. Fossiel zijn aardgas, aardolie en steenkool.|Hout, stro en mest § Hout en mest groeien steeds opnieuw. Fossiel betekent: miljoenen jaren oud.|Batterijen en accu\'s|Ze zijn miljoenen jaren geleden ontstaan uit planten en dieren.',
 '2|energie|Welke energie zit er in een gespannen elastiek?|Veerenergie|Lichtenergie § Een elastiek geeft geen licht. De energie zit in het uitrekken: veerenergie.|Geluidsenergie § Een gespannen elastiek maakt geen geluid zolang het stil is. Het bewaart veerenergie.|Kernenergie|Als je loslaat, wordt die energie bewegingsenergie.',
 '3|energie|Welke omzetting gebeurt er in een zonnepaneel?|Stralingsenergie wordt elektrische energie|Elektrische energie wordt stralingsenergie § Dit is andersom. Het zonnepaneel vangt licht en maakt er stroom van.|Warmte wordt bewegingsenergie § Een zonnepaneel gebruikt geen warmte en beweegt niet. Het zet licht (straling) om in stroom.|Chemische energie wordt warmte|Een zonnepaneel zet zonlicht om in stroom.',
 '3|energie|Welke omzetting gebeurt er in een gloeilamp?|Elektrische energie wordt licht en veel warmte|Licht wordt elektrische energie en warmte § Dit is andersom. De lamp krijgt stroom en maakt er licht en warmte van.|Warmte wordt bewegingsenergie en licht § Een gloeilamp begint met stroom uit het stopcontact, niet met warmte.|Bewegingsenergie wordt geluid en licht|Een gloeilamp verliest veel energie als warmte; een ledlamp veel minder.',
 '3|energie|Waarom geeft het verbranden van fossiele brandstoffen een probleem voor het klimaat?|Er komt koolstofdioxide vrij, een broeikasgas|Er komt veel zuurstof vrij, en dat warmt op § Bij verbranden wordt zuurstof juist opgebruikt. Er komt koolstofdioxide vrij.|Ze maken de aarde kouder door de rook § Rook maakt de aarde niet kouder. Het koolstofdioxide dat vrijkomt, houdt juist warmte vast.|Er komt alleen waterdamp vrij, en dat is schoon|Meer broeikasgassen houden meer warmte vast.',
 '3|energie|Wat is het verschil tussen een serieschakeling en een parallelschakeling?|In serie loopt de stroom door één weg, parallel heeft elke lamp een eigen weg|Parallel loopt de stroom door één weg, in serie heeft elke lamp een eigen weg § Dit is precies andersom: in serie is er één weg voor de stroom.|Er is geen verschil, de lampjes branden in allebei precies even fel § Er is wel verschil: in serie gaat alles uit als één lampje kapot is, parallel niet.|In serie heeft elke lamp een eigen batterij, parallel delen ze één batterij|In huis zijn lampen parallel geschakeld: gaat er één kapot, dan doen de andere het nog.',
 '3|energie|Wat zegt de wet van behoud van energie?|Energie gaat nooit verloren, ze wordt alleen omgezet|Energie raakt altijd op als je haar gebruikt § Energie raakt niet op. Ze wordt omgezet in iets anders, vaak warmte.|Energie ontstaat vanzelf als iets beweegt § Energie ontstaat nooit uit het niets. Ze verandert alleen van vorm.|Alleen elektrische energie blijft altijd bestaan|Vaak wordt een deel omgezet in warmte die we niet gebruiken.',
 '3|energie|Hoe kun je met een spoel en een batterij een magneet maken?|Stroom door een spoel om een ijzeren kern sturen (elektromagneet)|De batterij een paar keer langs een stuk ijzer wrijven § Wrijven met een magneet kan ijzer magnetisch maken, maar niet met een batterij.|De spoel met de batterij in een bak water leggen § Water maakt geen magneet. Stroom door een spoel om een ijzeren kern maakt een elektromagneet.|Dat kan niet: magneten kun je alleen uit de grond halen|Een elektromagneet werkt alleen als er stroom loopt.',
 '4|energie|Wat is de formule voor elektrisch vermogen?|P = U x I|P = U : I § Bij vermogen vermenigvuldig je spanning en stroom, je deelt niet.|P = I : U § Vermogen is spanning keer stroomsterkte, niet gedeeld. P = U x I.|P = U + I|Vermogen (watt) = spanning (volt) x stroomsterkte (ampère).',
 '4|energie|Een lamp van 10 W brandt 5 uur. Hoeveel energie gebruikt hij?|50 Wh (0,05 kWh)|2 Wh (0,002 kWh) § Energie is vermogen keer tijd: 10 W x 5 h = 50 Wh. Niet delen.|15 Wh (0,015 kWh) § Je hebt 10 en 5 opgeteld. Energie is vermogen keer tijd: 10 x 5 = 50 Wh.|500 Wh (0,5 kWh)|Energie = vermogen x tijd = 10 W x 5 h = 50 Wh.',
 '4|energie|Wat meet een voltmeter?|De spanning|De stroomsterkte § Stroomsterkte meet je met een ampèremeter. Een voltmeter meet spanning.|Het vermogen § Vermogen meet je niet met één meter. Een voltmeter meet de spanning in volt.|De weerstand van een mens|Een voltmeter sluit je parallel aan; een ampèremeter in serie.',
 '4|energie|Wat is het rendement van een apparaat?|Het deel van de energie dat nuttig wordt gebruikt|Hoeveel geld het apparaat per jaar kost aan stroom § Rendement gaat niet over geld, maar over welk deel van de energie nuttig wordt gebruikt.|Alle energie die het apparaat in totaal gebruikt § Dat is het totale verbruik. Rendement is welk deel daarvan nuttig is.|Hoeveel jaar het apparaat meegaat|Rendement = nuttige energie : totale energie x 100%.',
 '4|energie|Wat zegt de wet van Ohm?|U = I x R|U = I : R § Spanning is stroom keer weerstand, niet gedeeld door.|P = U x I x R § Vermogen hoort niet in de wet van Ohm. Die zegt: spanning = stroomsterkte x weerstand.|R = U x I|Spanning (U, in volt) is stroomsterkte (I, in ampère) keer weerstand (R, in ohm). Meer weerstand betekent bij dezelfde spanning minder stroom.',
 '4|energie|Wat doet een zekering of aardlekschakelaar?|Hij onderbreekt de stroom bij overbelasting of lekstroom|Hij maakt extra stroom als je veel apparaten gebruikt § Een zekering maakt geen stroom. Hij schakelt de stroom uit als het gevaarlijk wordt.|Hij bespaart energie door de stroom zwakker te maken § Een zekering maakt de stroom niet zwakker. Hij zet hem helemaal uit als het mis gaat.|Hij laat de lampen feller branden als het donker is|Zo voorkomt hij brand en schokken.'
]);

// ===== Domein Aarde en heelal (A): weer en klimaat, aarde, water en duurzaamheid, zon, maan en heelal =====
// Kerndoelen mens en natuur: aarde (weer, klimaat, water- en koolstofkringloop, bodem), het zonnestelsel en het heelal,
// en duurzaam omgaan met de aarde.
vragen('A',[
 // ---------- weer en klimaat ----------
 '1|weer|In welk seizoen vallen de bladeren van de bomen?|De herfst|De lente § In de lente komen er juist nieuwe blaadjes aan de bomen.|De zomer|De winter|In de herfst kleuren de bladeren en vallen ze af.',
 '1|weer|Wat valt er uit de lucht als het heel koud is?|Sneeuw|Zand|Bladeren|Zonnestralen § Zonnestralen geven licht en warmte. Als het heel koud is, valt er sneeuw.|Sneeuw is bevroren water uit de wolken.',
 '1|weer|Waar komt regen vandaan?|Uit de wolken|Uit de zon § De zon geeft licht. Regen valt uit de wolken.|Uit de bomen|Uit de grond|Wolken bestaan uit kleine waterdruppeltjes.',
 '1|weer|Welk seizoen komt na de winter?|De lente|De zomer § De zomer komt na de lente. Na de winter komt eerst de lente.|De herfst|Weer de winter|De volgorde is lente, zomer, herfst, winter.',
 '1|weer|Waarmee meet je hoe warm het is?|Met een thermometer|Met een liniaal|Met een weegschaal § Met een weegschaal weeg je hoe zwaar iets is, niet hoe warm.|Met een klok|Een thermometer meet de temperatuur.',
 '1|weer|Wat zie je aan bomen die heen en weer bewegen?|Dat het waait|Dat het warm is § Warmte kun je niet aan bewegende bomen zien. Wind wel.|Dat het nacht is|Dat het sneeuwt|Wind is bewegende lucht.',
 '2|weer|Waarom is het in de zomer warmer dan in de winter?|De zon staat hoger en schijnt langer|De aarde is dichter bij de zon § In onze zomer staat de aarde juist iets verder van de zon. Het komt door de hoogte van de zon.|De zon is groter in de zomer § De zon blijft altijd even groot. In de zomer staat hij hoger en schijnt hij langer.|Er zijn meer wolken in de winter|Door de scheve stand van de aardas staat de zon in de zomer hoger.',
 '2|weer|Waarmee meet je hoeveel regen er valt?|Met een regenmeter|Met een thermometer § Een thermometer meet hoe warm het is, niet hoeveel regen er valt.|Met een windvaan § Een windvaan laat de windrichting zien. Regen vang je op in een regenmeter.|Met een kompas|Een regenmeter vangt de regen op in millimeters.',
 '2|weer|Wat laat een windvaan zien?|Uit welke richting de wind waait|Hoe warm of koud het buiten is § Hoe warm het is, meet je met een thermometer. Een windvaan wijst de windrichting aan.|Hoeveel regen er die dag valt|Hoe hard de wind op dit moment waait § Hoe hard het waait, meet je met een windmeter. De vaan laat de richting zien.|Een westenwind komt uit het westen.',
 '2|weer|Wat is het verschil tussen weer en klimaat?|Weer is het weer van nu, klimaat is het gemiddelde weer over vele jaren|Klimaat is het weer van nu, weer is het gemiddelde weer over vele jaren § Dit is andersom: weer is nu, klimaat is het gemiddelde over vele jaren.|Er is geen verschil, weer en klimaat zijn twee woorden voor hetzelfde § Er is wel verschil: weer is wat je vandaag buiten ziet, klimaat is het gemiddelde over vele jaren.|Klimaat is het weer van morgen, weer is het weer van vandaag|Nederland heeft een gematigd zeeklimaat, maar het weer wisselt elke dag.',
 '2|weer|Hoe ontstaat hagel?|Regendruppels bevriezen hoog in een buienwolk tot ijsbolletjes|Sneeuw die op de grond ligt smelt en bevriest weer tot bolletjes § Hagel komt uit de lucht, uit een buienwolk. Niet van sneeuw op de grond.|Wolken worden zo koud dat er stukjes steen uit vallen § Uit wolken vallen geen stenen. Hagel is bevroren regen: bolletjes ijs.|Harde wind op zee blaast bevroren zeewater het land op|In buienwolken is het hoog in de lucht ver onder nul.',
 '2|weer|Waarom is het in de woestijn overdag heet en \'s nachts koud?|Er zijn bijna geen wolken die de warmte vasthouden|De zon schijnt er ook \'s nachts, maar heel zwak § \'s Nachts schijnt de zon daar niet. Zonder wolken ontsnapt de warmte.|Het zand blijft altijd koud, ook als de zon schijnt § Zand wordt in de zon juist gloeiend heet. Zonder wolken ontsnapt die warmte \'s nachts.|Het waait er overdag nooit en \'s nachts heel hard|Wolken houden \'s nachts warmte vast, zoals een deken. In de woestijn zijn bijna geen wolken, dus de warmte gaat \'s nachts snel weg.',
 '3|weer|Wat is het broeikaseffect?|Gassen in de lucht houden warmte van de aarde vast|De aarde komt elk jaar dichter bij de zon § De afstand tot de zon blijft ongeveer gelijk. Gassen in de lucht houden warmte vast, net als een deken.|Door het gat in de ozonlaag komt meer warmte binnen § Het gat in de ozonlaag laat UV-straling door. Het broeikaseffect is iets anders.|Kassen van tuinders maken de aarde warm|Zonder broeikaseffect zou de aarde te koud zijn; door extra broeikasgassen wordt het warmer.',
 '3|weer|Wat is een gevolg van de opwarming van de aarde?|Het zeewater stijgt en ijs smelt|De zon wordt kleiner § De zon wordt niet kleiner. Door de opwarming smelt ijs en stijgt de zeespiegel.|Er komt meer ijs op de Noordpool § Door opwarming smelt het ijs juist. Er komt minder ijs, niet meer.|De dagen worden langer|Smeltend landijs en uitzettend zeewater laten de zeespiegel stijgen.',
 '3|weer|Wat meet een barometer?|De luchtdruk|De temperatuur § De temperatuur meet je met een thermometer. Een barometer meet luchtdruk.|De windsnelheid § Windsnelheid meet je met een windmeter. Een barometer meet de luchtdruk.|De hoeveelheid regen|Bij hoge luchtdruk is het vaak droog en rustig weer.',
 '3|weer|Waarom waait het vaak aan zee?|Land en zee warmen verschillend op, waardoor lucht gaat stromen|De golven op zee duwen de lucht voor zich uit naar het land § De wind maakt juist de golven, niet andersom.|Er staan aan zee veel windmolens die de wind maken § Windmolens maken geen wind, ze gebruiken hem. Land en zee warmen verschillend op en dat laat lucht stromen.|Zout zeewater verdampt snel en dat maakt wind|Warme lucht stijgt op; koelere lucht stroomt toe.',
 '3|weer|In welke klimaatzone ligt Nederland?|De gematigde zone|De tropische zone § In de tropen is het het hele jaar heet. Nederland heeft milde zomers en winters.|De poolzone § De poolzone ligt veel noordelijker, waar het bijna altijd koud is. Nederland ligt in de gematigde zone.|De woestijnzone|We hebben milde winters en niet te hete zomers.',
 '3|weer|Wat is het belangrijkste broeikasgas dat mensen uitstoten?|Koolstofdioxide|Zuurstof § Zuurstof is geen broeikasgas. Koolstofdioxide wel.|Stikstof § Stikstof is het meeste gas in de lucht, maar het is geen broeikasgas. Koolstofdioxide wel.|Helium uit ballonnen|Koolstofdioxide komt vrij bij het verbranden van fossiele brandstoffen.',
 '4|weer|Waarom stijgt warme lucht op?|Warme lucht heeft een kleinere dichtheid dan koude lucht|Warme lucht is zwaarder en wordt omhoog geduwd § Warme lucht is juist lichter voor zijn volume. Daarom stijgt hij.|Warme lucht bevat geen deeltjes meer § Warme lucht bevat nog steeds deeltjes. Ze zitten verder uit elkaar, dus de dichtheid is kleiner.|De zon trekt warme lucht naar zich toe|In warme lucht bewegen de deeltjes sneller en zitten ze verder uit elkaar. Daardoor is warme lucht lichter voor zijn grootte en stijgt hij op.',
 '4|weer|Hoe ontstaan wolken?|Opstijgende lucht koelt af en waterdamp condenseert tot druppeltjes|Rook van fabrieken en schoorstenen stijgt op en blijft als wolk in de lucht § Rook is geen wolk. Wolken ontstaan als waterdamp in afkoelende lucht condenseert.|De zee verdampt in één keer en het water vliegt omhoog als druppels § Water verdampt niet in één keer als druppels. Waterdamp stijgt op, koelt af en condenseert tot wolkjes.|IJs dat hoog in de lucht zweeft, smelt door de zon tot wolken|Hoe hoger, hoe kouder: waterdamp condenseert op stofdeeltjes.',
 '4|weer|Waarom hebben we seizoenen?|De aardas staat scheef ten opzichte van de baan om de zon|De afstand tussen de aarde en de zon verandert sterk in een jaar § De afstand tot de zon verandert maar een beetje. Het komt door de scheve aardas.|De zon wordt in de zomer warmer en in de winter kouder § De zon blijft het hele jaar even warm. De scheve aardas zorgt voor de seizoenen.|De maan draait om de aarde en houdt soms zonlicht tegen|In onze zomer is het noordelijk halfrond naar de zon gekanteld.',
 '4|weer|Wat is de warme golfstroom en wat doet hij voor Nederland?|Een zeestroom die warm water naar het noorden brengt, waardoor onze winters milder zijn|Een warme rivier in Duitsland die via de Rijn warm water naar Nederland brengt § De golfstroom is geen rivier, maar een zeestroom in de oceaan die warm water naar het noorden brengt.|Een warme wind uit de woestijn die in de zomer hittegolven naar ons blaast|Een zeestroom die koud water naar het zuiden brengt, waardoor onze zomers koel zijn § Dit klopt niet: de golfstroom brengt warm water naar het noorden.|Zonder de Golfstroom zou het hier kouder zijn.',
 '4|weer|Waarom is meten van klimaatverandering lastig?|Je moet gemiddelden over tientallen jaren vergelijken, het weer schommelt sterk|Er zijn te weinig thermometers op de wereld om goed te kunnen meten § Er wordt al heel lang op heel veel plekken gemeten. Het lastige is dat het weer sterk schommelt.|Het klimaat verandert zo langzaam dat niemand het ooit kan meten § Het klimaat kun je wel meten, maar je moet over veel jaren kijken. Het weer schommelt namelijk sterk.|Je kunt de temperatuur alleen in de zomer goed meten, niet in de winter|Eén koude winter zegt niets over het klimaat.',
 '4|weer|Wat betekent het als de luchtvochtigheid 100% is?|De lucht kan geen extra waterdamp meer bevatten|Het regent altijd als het 100 procent is § Bij 100% kan het mistig zijn zonder dat het regent. De lucht zit alleen vol waterdamp.|Er zit helemaal geen lucht meer in de ruimte § Er is wel lucht, alleen kan die geen extra waterdamp meer bevatten.|Het is buiten 100 graden en heel benauwd|Bij 100% zit er zoveel waterdamp in de lucht als bij die temperatuur kan. Extra damp condenseert tot druppeltjes: mist of dauw.',
 // ---------- aarde, water en duurzaamheid ----------
 '1|aarde|Hoe noemen we het grote zoute water rondom de landen?|De zee|Een sloot § Een sloot is een smal stuk water tussen weilanden. De zee is groot en zout.|Een plas|Een kraan|Zeewater is zout.',
 '1|aarde|Waarom gooi je papier in de papierbak?|Zodat er nieuw papier van gemaakt kan worden|Omdat papier anders gaat branden in de vuilnisbak § Papier gaat in de vuilnisbak niet branden. In de papierbak kun je het hergebruiken.|Omdat de papierbak het mooist is|Omdat papier slecht is voor ander afval|Dat heet recyclen.',
 '1|aarde|Waarvoor zijn dijken in Nederland?|Om het land te beschermen tegen het water|Om er fietspaden op te kunnen maken § Op een dijk kan best een fietspad liggen, maar hij is er om het water tegen te houden.|Om koeien een plek te geven om te lopen|Om het water in de zee warm te houden|Een groot deel van Nederland ligt onder zeeniveau.',
 '1|aarde|Wat gebeurt er met water dat je niet nodig hebt als de kraan aan blijft staan?|Het wordt verspild|Het wordt schoner § Water wordt niet schoner als het wegloopt. Het is dan verspild.|Het wordt ijs|Het wordt meer|Zuinig zijn met water is goed voor de aarde.',
 '1|aarde|Waar komt kraanwater vandaan?|Het wordt gezuiverd uit grondwater, rivieren of meren|Het valt uit de wolken en gaat zo in de kraan § Regenwater gaat niet zomaar in de kraan. Het wordt eerst gezuiverd.|Het komt uit de zee, zonder dat het schoon wordt gemaakt|Het wordt in een fabriek gemaakt van lucht|Waterbedrijven maken het water schoon.',
 '1|aarde|Wat is goed voor de natuur?|Afval in de prullenbak gooien|Plastic in de sloot gooien|Bloemen uit het park trekken § Bloemen in het park zijn voor iedereen en voor de insecten. Laat ze staan.|Takken van bomen breken|Zo blijft de natuur schoon.',
 '2|aarde|Wat is de waterkringloop?|Water verdampt, vormt wolken, valt als regen en stroomt terug naar zee|Water blijft altijd in de zee en komt alleen met de golven op het land § Water blijft niet alleen in zee. Het verdampt, wordt een wolk en valt weer als regen.|Water komt uit de grond, stroomt naar zee en verdwijnt daar voorgoed § Water verdwijnt niet in zee. Het verdampt en komt als regen terug.|Regen valt alleen op zee, en het land krijgt water uit de rivieren|Het water op aarde gaat steeds rond.',
 '2|aarde|Waarom is het goed om de fiets te pakken in plaats van de auto?|Er komen minder uitlaatgassen in de lucht|Met de fiets ben je altijd sneller dan met de auto § Een auto is op lange stukken juist sneller. Het gaat om minder uitlaatgassen.|Auto\'s maken de weg kapot en fietsen niet § Het gaat om de lucht: auto\'s stoten uitlaatgassen uit, een fiets niet.|Fietsen is goedkoper, en verder maakt het niet uit|Fietsen stoot geen broeikasgassen uit en is gezond.',
 '2|aarde|Waarvan is grond (aarde) vooral gemaakt?|Kleine stukjes steen en verteerde planten en dieren|Alleen zand dat de zee lang geleden heeft aangevoerd § Er zit wel zand in grond, maar ook verteerde resten van planten en dieren.|Kleine stukjes plastic, glas en papier § Plastic, glas en papier zijn afval en horen niet in de grond. Grond is steen en verteerde resten van planten en dieren.|Gemalen ijzer en andere metalen uit de diepte|Humus uit verteerde resten maakt de grond vruchtbaar.',
 '2|aarde|Wat is zwerfafval?|Afval dat op straat of in de natuur rondslingert|Afval dat netjes in de container is gegooid § Afval in de container is juist netjes opgeruimd. Zwerfafval ligt overal rond.|Groente die je weggooit omdat ze over datum is § Groente die je weggooit is voedselverspilling. Zwerfafval slingert rond op straat of in de natuur.|Afval dat wordt gerecycled tot iets nieuws|Zwerfafval komt vaak in sloten en de zee terecht.',
 '2|aarde|Wat bedoelen we met duurzaam?|Zo leven dat de aarde ook voor later goed blijft|Zo veel mogelijk nieuwe dingen kopen § Veel nieuwe dingen kopen kost juist veel grondstoffen. Duurzaam is zuinig zijn.|Alles maar één keer gebruiken en weggooien § Alles één keer gebruiken en weggooien is juist niet duurzaam. Duurzaam is zuinig zijn op de aarde.|Alles zo snel mogelijk doen|Duurzaam is zuinig zijn op grondstoffen, energie en natuur.',
 '2|aarde|Wat doet het rioleringssysteem?|Het voert vies water af naar de waterzuivering|Het brengt schoon drinkwater naar je huis § Schoon drinkwater komt via de waterleiding. Het riool voert vies water af.|Het vangt regenwater op voor de planten § Regenwater voor planten vang je op in een regenton. Het riool voert vies water af.|Het verwarmt huizen met warm water|In de rioolwaterzuivering wordt het water schoongemaakt.',
 '3|aarde|Wat is grondwater?|Water dat in de bodem tussen zand en stenen zit|Water dat in de zee ver onder de golven zit § Water in de zee is zeewater. Grondwater zit in de bodem.|Water dat als druppeltjes in de wolken zit § Druppeltjes in de wolken zijn geen grondwater. Grondwater zit in de bodem.|Water dat in een zwembad of vijver staat|Regen zakt in de bodem en wordt grondwater.',
 '3|aarde|Hoe ontstaat een vulkaan?|Gesmolten gesteente (magma) komt van diep onder de aardkorst naar boven|Een grote meteoriet slaat in en maakt een berg met een gat erin § Een inslag maakt een krater, geen vulkaan. Bij een vulkaan komt magma omhoog.|Heel veel regen spoelt een gat in een berg en dat gaat roken § Regen maakt geen vulkaan. Magma van diep onder de aardkorst komt naar boven.|Mensen graven diepe mijnen en daardoor ontsnapt hete lucht|De aardkorst bestaat uit platen; op sommige plaatsen komt magma omhoog.',
 '3|aarde|Wat zijn grondstoffen?|Stoffen uit de natuur waarvan we producten maken|Afval dat overblijft als je iets hebt gemaakt § Afval is wat overblijft. Grondstoffen komen uit de natuur en daar maak je iets van.|Alleen voedsel dat op het land groeit § Grondstoffen zijn meer dan voedsel: ook hout, olie, metaal en zand komen uit de natuur.|Producten die je in de winkel koopt|Bijvoorbeeld hout, aardolie, ijzererts en zand.',
 '3|aarde|Waarom is het kappen van regenwoud slecht voor het klimaat?|Bomen nemen koolstofdioxide op; zonder bos komt er meer in de lucht|Bomen maken de aarde warmer, dus kappen helpt juist tegen opwarming § Bomen nemen juist koolstofdioxide op. Zonder bos komt er meer CO₂ in de lucht.|Regenwoud maakt geen zuurstof, dus kappen maakt voor het klimaat niets uit § Bomen in het regenwoud maken wel zuurstof en nemen koolstofdioxide op. Kappen maakt dus veel uit.|Bomen houden de wolken tegen, zonder bos regent het overal minder|Ook verdwijnen veel planten- en diersoorten.',
 '3|aarde|Wat is een aardbeving?|Het trillen van de aardkorst doordat aardplaten verschuiven|Een zwaar onweer waarbij de bliksem in de grond slaat § Onweer laat de grond niet beven. Bij een aardbeving schuiven aardplaten langs elkaar.|Een hoge golf op zee die door harde wind ontstaat § Een hoge golf door de wind is een storm op zee. Een aardbeving is trillen van de grond.|Een vulkaan die afkoelt en daardoor gaat krimpen|In Groningen ontstaan ook bevingen door gaswinning.',
 '3|aarde|Wat is de circulaire economie?|Producten en grondstoffen zo veel mogelijk opnieuw gebruiken|Alles na één keer gebruiken weggooien en nieuw kopen § Na één keer weggooien is juist het oude idee. Circulair is opnieuw gebruiken.|Huizen en wegen alleen in een cirkel bouwen § Circulair gaat niet over ronde huizen, maar over grondstoffen steeds opnieuw gebruiken, als in een kringetje.|Meer fabrieken bouwen zodat er meer te koop is|Er is dan bijna geen afval meer.',
 '4|aarde|Wat beschrijft de koolstofkringloop?|Hoe koolstof steeds wisselt tussen lucht, levende wezens, bodem en oceaan|Hoe water steeds verdampt, wolken vormt en als regen terugvalt op aarde § Dat is de waterkringloop. De koolstofkringloop gaat over koolstof.|Hoe stenen ontstaan, afslijten en weer nieuwe stenen worden § Dat is de gesteentekringloop. De koolstofkringloop gaat over koolstof in lucht, levende wezens, bodem en oceaan.|Hoe koolstof alleen in steenkool zit en daar nooit meer uitkomt|Fotosynthese haalt CO₂ uit de lucht; verbranding en ademhaling brengen het terug.',
 '4|aarde|Wat bedoelen we met planetaire grenzen?|Grenzen aan wat de aarde kan hebben, zoals aan opwarming en verlies van soorten|De grenzen tussen de landen op aarde, zoals die op de wereldkaart staan § Het gaat niet om landsgrenzen, maar om wat de hele aarde aankan.|De grootste afstand die een raket vanaf de aarde naar Mars kan vliegen § Het gaat niet om raketten. Planetaire grenzen zijn grenzen aan wat de aarde kan hebben.|De rand van ons zonnestelsel, waar de laatste planeet om de zon draait|Als we die grenzen overschrijden, raakt het systeem aarde uit balans.',
 '4|aarde|Hoe ontstaat een sedimentgesteente?|Lagen zand, klei of schelpen worden samengeperst|Gesmolten lava koelt snel af aan de lucht § Afgekoelde lava geeft stollingsgesteente, zoals basalt. Sediment wordt samengeperst.|Een meteoriet slaat in en smelt de bodem § Smelten door een inslag maakt geen lagen. Sedimentgesteente ontstaat uit lagen die samengeperst worden.|Water bevriest in een rots en splijt hem|Zand, klei of schelpen zakken laag voor laag naar de bodem. Door het gewicht van de lagen erboven worden ze in miljoenen jaren tot steen geperst.',
 '4|aarde|Wat is verzuring van de oceanen?|Zeewater neemt CO₂ op en wordt daardoor zuurder|Er komt steeds meer zout in de zee § Er komt niet meer zout in. Door opgenomen CO₂ wordt het water zuurder.|Het water wordt warmer door de zon § Warmer worden is opwarming, niet verzuring. Verzuring komt doordat zeewater CO₂ opneemt.|Er stroomt zoveel regen in dat de zee zoet wordt|Koraal en schelpdieren kunnen daardoor moeilijker hun kalkskelet maken.',
 '4|aarde|Wat is een ecologische voetafdruk?|De oppervlakte aarde die nodig is voor wat iemand gebruikt|De sporen die je achterlaat als je door de natuur loopt § Het gaat niet om echte voetstappen, maar om hoeveel aarde jouw leven kost.|Het aantal dieren en planten dat in je tuin leeft § Het gaat niet om je tuin. Een ecologische voetafdruk is hoeveel aarde nodig is voor wat jij gebruikt.|Hoeveel kilometer je per jaar loopt of fietst|Gemiddeld gebruiken Nederlanders meer dan de aarde per persoon kan leveren.',
 '4|aarde|Waarom daalt de bodem in veengebieden?|Als het grondwater daalt, komt veen aan lucht bloot en verteert|Door aardbevingen die door gaswinning in het hele land ontstaan § Bodemdaling door gaswinning speelt in Groningen. In veengebieden verteert het veen.|Door te veel regen, die het veen wegspoelt naar de zee § Regen spoelt veen niet weg. Als het grondwater daalt, komt veen aan de lucht en verteert het.|Door de maan, die bij eb en vloed aan de bodem trekt|Bij die vertering komt ook CO₂ vrij.',
 // ---------- zon, maan en heelal ----------
 '1|heelal|Wanneer zie je de sterren?|\'s Nachts als het donker en helder is|Midden op de dag als de zon schijnt § Overdag zijn de sterren er wel, maar de zon is veel feller.|Alleen als het regent en bewolkt is|Alleen in de winter als het sneeuwt|Overdag is de zon te fel om de sterren te zien.',
 '1|heelal|Waarom is het \'s nachts donker?|Onze kant van de aarde is van de zon af gedraaid|De zon gaat \'s avonds uit en \'s ochtends weer aan § De zon gaat nooit uit. De aarde draait, en wij draaien van de zon weg.|De maan schuift \'s avonds voor de zon|De wolken worden \'s nachts zwart|De aarde draait in één dag één keer rond.',
 '1|heelal|{p_zon}Wat is de zon?|Een ster|Een planeet § Een planeet geeft zelf geen licht. De zon wel, dus de zon is een ster.|Een maan|Een wolk|De zon is de ster die het dichtst bij ons staat.',
 '1|heelal|Waar komt de zon op?|In het oosten|In het westen § In het westen gaat de zon onder. Ze komt op in het oosten.|In het noorden|Op elke plek|De zon komt op in het oosten en gaat onder in het westen.',
 '1|heelal|Mag je recht in de zon kijken?|Nee, dat is slecht voor je ogen|Ja, dat is gezond|Ja, met je ogen half dicht § Ook met je ogen half dicht beschadigt het felle licht je ogen.|Ja, als het warm is|Het felle licht kan je ogen beschadigen.',
 '1|heelal|Op welke planeet wonen wij?|De aarde|Mars|De maan § De maan is geen planeet. Ze draait om de aarde, en daar wonen wij.|De zon|De aarde is de enige planeet waarvan we weten dat er leven is.',
 '2|heelal|Hoe lang duurt het voordat de aarde één keer om de zon is gedraaid?|Een jaar|Een dag § In één dag draait de aarde om haar eigen as. Om de zon duurt een jaar.|Een maand § In een maand draait de maan om de aarde. De aarde doet een jaar over een rondje om de zon.|Een week|Daarom duurt een jaar ongeveer 365 dagen.',
 '2|heelal|Waarom zie je de maan steeds in een andere vorm?|Je ziet een ander deel van de verlichte kant|De maan verandert echt elke dag van vorm § De maan blijft altijd rond. Je ziet steeds een ander stuk van de kant waar de zon op schijnt.|De schaduw van de aarde valt steeds op de maan § De schaduw van de aarde valt alleen bij een maansverduistering op de maan.|Er vallen stukken van de maan af en die groeien terug|De maan geeft zelf geen licht; de zon verlicht hem.',
 '2|heelal|Hoeveel planeten heeft ons zonnestelsel?|Acht|Negen § Vroeger telde Pluto mee. Sinds 2006 heet het een dwergplaneet, dus het zijn er acht.|Twaalf § Er zijn geen twaalf planeten. Ons zonnestelsel heeft er acht.|Drie|Mercurius, Venus, Aarde, Mars, Jupiter, Saturnus, Uranus en Neptunus.',
 '2|heelal|Welke planeet is de grootste?|Jupiter|Mars § Mars is juist kleiner dan de aarde. Jupiter is de grootste planeet.|Aarde § De aarde is veel kleiner dan Jupiter. Jupiter is de grootste.|Mercurius|Jupiter is zo groot dat de aarde er meer dan 1000 keer in past. Het is een gasreus, net als Saturnus.',
 '2|heelal|Hoe lang doet de maan ongeveer over één rondje om de aarde?|Ongeveer een maand|Ongeveer een dag § In een dag draait de aarde om haar as. De maan doet een maand over een rondje.|Ongeveer een jaar § Een jaar is de tijd dat de aarde om de zon draait. De maan doet ongeveer een maand over een rondje.|Ongeveer een week|Het woord maand komt van maan.',
 '2|heelal|Welke planeet heet de rode planeet?|Mars|Venus § Venus is geelachtig wit. Mars is de rode planeet.|Jupiter § Jupiter is een gasreus met strepen, geen rode planeet. Mars ziet er rood uit door roestig stof.|Saturnus|Mars ziet er roodachtig uit door roest in de bodem.',
 '3|heelal|Wat gebeurt er bij een zonsverduistering?|De maan schuift tussen de zon en de aarde|De aarde schuift tussen de zon en de maan § Als de aarde tussen zon en maan staat, is het een maansverduistering.|De zon gaat uit § De zon gaat nooit uit. De maan schuift ervoor en houdt het licht even tegen.|De wolken bedekken de zon|Op een smalle strook van de aarde wordt het even donker.',
 '3|heelal|Wat gebeurt er bij een maansverduistering?|De aarde staat tussen de zon en de maan, de maan staat in de schaduw van de aarde|De maan staat tussen de zon en de aarde, de aarde staat in de schaduw van de maan § Dat is een zonsverduistering. Bij een maansverduistering staat de aarde ertussen.|De maan gaat even uit, omdat hij zelf geen licht meer kan maken § De maan maakt nooit zelf licht; hij kaatst zonlicht terug. Bij een maansverduistering valt de schaduw van de aarde erop.|Er schuiven dikke wolken voor de maan, zodat je hem niet meer ziet|De maan wordt dan vaak koperrood.',
 '3|heelal|Waarom heeft de maan geen weer zoals op aarde?|De maan heeft bijna geen dampkring|De maan is te dichtbij § De afstand maakt het niet uit. Zonder dampkring kunnen er geen wolken of wind zijn.|De maan is van kaas § De maan is van steen, niet van kaas. Er is bijna geen dampkring, dus ook geen wolken of wind.|Op de maan regent het altijd|Zonder lucht zijn er geen wolken en geen wind.',
 '3|heelal|Wat zorgt ervoor dat de planeten om de zon blijven draaien?|De zwaartekracht van de zon|De zonnewind die ze vooruit duwt § De zonnewind is te zwak om planeten te duwen. De zwaartekracht van de zon houdt ze vast.|De magneten in de kern van de planeten § Planeten hebben geen grote magneten die ze vasthouden. De zwaartekracht van de zon houdt ze in hun baan.|De manen die om de planeten draaien|De zon is zo zwaar dat hij alle planeten aantrekt.',
 '3|heelal|Wat zijn eb en vloed?|Het zakken en stijgen van het water in de zee, vooral door de maan|Golven die de wind op zee maakt en die op het strand breken § Golven door de wind zijn iets anders. Eb en vloed komen door de maan.|Regen die op zee valt en het water hoger maakt § Regen maakt de zee niet twee keer per dag hoger en lager. Dat doet vooral de maan met zijn zwaartekracht.|Water dat in de zomer verdampt en in de winter terugkomt|De aantrekkingskracht van de maan trekt aan het zeewater.',
 '3|heelal|Wat is een lichtjaar?|De afstand die licht in een jaar aflegt|Een jaar waarin de zon extra vaak schijnt § Een lichtjaar is geen jaar op de kalender, maar een afstand: zo ver gaat licht in een jaar.|De tijd die licht nodig heeft om de aarde te bereiken § Een lichtjaar is geen tijd maar een afstand: zo ver komt licht in een jaar.|Een jaar dat minder lang duurt dan normaal|Sterren staan zo ver weg dat we afstanden in lichtjaren meten.',
 '4|heelal|Wat is het Melkwegstelsel?|Het sterrenstelsel waarin onze zon een van de miljarden sterren is|Een grote gasplaneet aan de verre rand van ons zonnestelsel § Het Melkwegstelsel is geen planeet, maar een sterrenstelsel met miljarden sterren.|Een witte wolk van waterdamp hoog in de dampkring van de aarde|Ons zonnestelsel, met de zon en de acht planeten die eromheen draaien § Ons zonnestelsel is maar een heel klein deel van de Melkweg.|In het heelal zijn miljarden sterrenstelsels.',
 '4|heelal|Waarom duurt een jaar op Mars langer dan op aarde?|Mars staat verder van de zon en heeft een langere baan|Mars draait veel sneller om zijn eigen as dan de aarde § Hoe snel Mars om zijn as draait, bepaalt de lengte van een dag, niet van een jaar.|Mars is groter dan de aarde en daardoor trager § Mars is juist kleiner dan de aarde. Het komt door de langere baan.|Mars heeft twee manen die hem in zijn baan afremmen|Hoe verder van de zon, hoe langer de omlooptijd.',
 '4|heelal|Waaruit haalt de zon zijn energie?|Kernfusie: waterstof wordt helium|Verbranding van steenkool en gas § In de zon brandt geen steenkool. Kernfusie maakt de energie.|Elektriciteit uit de bliksem § Er is geen bliksem in de zon. De zon maakt energie door kernfusie.|Licht van andere sterren|Bij kernfusie komt enorm veel energie vrij.',
 '4|heelal|Waarom is het zonlicht dat we zien al ongeveer 8 minuten oud?|Het licht heeft 8 minuten nodig om de afstand van zon naar aarde af te leggen|Het licht blijft eerst 8 minuten in de dampkring voordat het de grond raakt § Licht blijft niet stilstaan in de dampkring. Het doet ongeveer 8 minuten over de 150 miljoen km van zon naar aarde.|Onze ogen hebben 8 minuten nodig om het licht van de zon te verwerken § Je ogen zien licht meteen. Het licht is al 8 minuten onderweg.|De zon maakt het licht elke 8 minuten opnieuw, in een soort pulsjes|De zon staat ongeveer 150 miljoen km weg.',
 '4|heelal|Wat bedoelen we met een satelliet?|Een voorwerp dat in een baan om een planeet draait|Een ster die heel dicht bij de aarde staat § Een ster geeft zelf licht en staat heel ver weg. Een satelliet draait om een planeet.|Een komeet met een lange staart van ijs § Een komeet draait om de zon, niet om een planeet. Een satelliet draait in een baan om een planeet.|Een donkere vlek op de zon|De maan is een natuurlijke satelliet; er zijn ook kunstmanen.',
 '4|heelal|Waarom kun je de ISS soms als een snel bewegend lichtpuntje zien?|Hij weerkaatst zonlicht terwijl hij snel om de aarde draait|Hij geeft zelf fel licht met grote lampen § Het ISS heeft geen grote lampen. Het licht komt van de zon.|Het is een vallende ster die door de lucht schiet § Een vallende ster is een stukje steen dat verbrandt in de lucht. Het ISS weerkaatst zonlicht.|Het is een vliegtuig dat met lampen hoog vliegt|Het ruimtestation draait in ongeveer anderhalf uur om de aarde.'
]);

// ===== Domein Techniek en onderzoek (T): onderzoeken en proefjes, ontwerpen en maken, techniek om je heen =====
// Kerndoelen mens en natuur: de werkwijzen onderzoeken, ontwerpen en modelleren, en de denkwijzen patronen,
// oorzaak en gevolg en systemen. Ook: techniek in het dagelijks leven en de invloed van techniek op mens en milieu.
vragen('T',[
 // ---------- onderzoeken en proefjes ----------
 '1|onderzoek|Je wilt weten of een appel drijft. Wat doe je?|Je legt hem in een bak water en kijkt|Je weegt hem op een weegschaal § Met een weegschaal zie je hoe zwaar hij is. Of hij drijft, zie je alleen in water.|Je gooit hem hoog in de lucht|Je knijpt erin en voelt of hij zacht is|Uitproberen en goed kijken: zo doe je onderzoek.',
 '1|onderzoek|Wat doe je eerst als je iets wilt onderzoeken?|Een vraag bedenken|Het antwoord opschrijven § Het antwoord weet je pas na het onderzoek. Eerst bedenk je een vraag.|Opruimen|Naar huis gaan|Een onderzoek begint met een vraag, zoals: welke dingen drijven?',
 '1|onderzoek|{p_beestje}Waarmee kun je kleine diertjes goed bekijken?|Met een loep (vergrootglas)|Met een donkere zonnebril|Met een klein spiegeltje § Een spiegeltje maakt niets groter. Met een loep zie je kleine diertjes groot.|Met een lange liniaal|Een loep maakt dingen groter.',
 '1|onderzoek|Je zet een plantje in het donker en een in het licht. Wat wil je onderzoeken?|Of een plant licht nodig heeft|Of een plant kan praten|Hoe zwaar een plant is|Of een plant water nodig heeft § Beide plantjes krijgen water. Het verschil is licht of donker.|Je vergelijkt twee plantjes die alleen in licht verschillen.',
 '1|onderzoek|Je raadt vooraf wat er gaat gebeuren. Hoe heet dat?|Een verwachting|Een uitkomst|Een meting|Een conclusie § Een conclusie schrijf je na de proef op. Vooraf raden is een verwachting.|Na de proef kijk je of je verwachting klopte.',
 '1|onderzoek|Waarmee meet je hoe lang iets is?|Met een liniaal of meetlint|Met een thermometer|Met een klok of stopwatch § Met een stopwatch meet je tijd, niet hoe lang iets is.|Met een weegschaal|Met een liniaal meet je centimeters.',
 '2|onderzoek|Wat is een eerlijke proef?|Je verandert maar één ding en houdt de rest gelijk|Je verandert alles tegelijk om snel klaar te zijn § Als je alles tegelijk verandert, weet je niet welk ding het verschil maakte. Verander maar één ding.|Je doet de proef maar één keer, dan is het eerlijk § Eén keer is juist weinig. Eerlijk is: maar één ding veranderen.|Je kiest de uitkomst die je het mooist vindt|Alleen dan weet je wat het verschil veroorzaakt.',
 '2|onderzoek|Je onderzoekt of zout ijs sneller laat smelten. Wat moet gelijk blijven?|Hoeveel ijs en de temperatuur van de kamer|Of er wel of geen zout bij het ijs komt § Het zout is wat je verandert. Dat mag dus niet gelijk blijven.|Niets, je mag alles veranderen § Als je alles verandert, weet je niet of het zout het ijs liet smelten. Houd de rest gelijk.|Alleen de kleur van het bakje|Bij een eerlijke proef verander je maar één ding: het zout. Blijft de rest gelijk, dan weet je dat een verschil door het zout komt.',
 '2|onderzoek|Waarom doe je een proef liever een paar keer?|Zo weet je zekerder dat de uitkomst klopt|Omdat een proef dan leuker wordt § Het gaat niet om leuk. Als je vaker meet, weet je zekerder dat de uitkomst klopt.|Om de les zo lang mogelijk te maken|Dat hoeft niet, één keer is genoeg § Bij één keer kan er toevallig iets misgaan. Daarom doe je het vaker.|Bij één keer kan er toevallig iets misgaan.',
 '2|onderzoek|Waarmee meet je hoe zwaar iets is?|Met een weegschaal|Met een liniaal § Met een liniaal meet je lengte. Hoe zwaar iets is, meet je met een weegschaal.|Met een thermometer|Met een maatbeker § In een maatbeker meet je hoeveel vloeistof erin zit, niet hoe zwaar iets is.|Een weegschaal meet de massa in gram of kilogram.',
 '2|onderzoek|Wat schrijf je op in je conclusie?|Het antwoord op je onderzoeksvraag|Welke spullen je hebt gebruikt § De spullen zet je bij de werkwijze. In de conclusie beantwoord je je onderzoeksvraag.|Wat je verwachtte voor de proef § Wat je verwachtte, schrijf je vooraf op. De conclusie is het antwoord op je vraag.|De datum waarop je begon|In de conclusie beantwoord je de vraag met wat je hebt gemeten.',
 '2|onderzoek|Waarom draag je bij sommige proefjes een veiligheidsbril?|Om je ogen te beschermen tegen spatten|Om de kleuren beter te kunnen zien § Een veiligheidsbril is er niet om beter te zien. Hij beschermt je ogen.|Omdat het stoer staat bij een proef § Een veiligheidsbril is niet voor de sier. Hij beschermt je ogen tegen spatten.|Om je oren te beschermen tegen knallen|Veiligheid gaat altijd voor bij proefjes.',
 '3|onderzoek|Wat is een hypothese?|Een verwachting die je met een proef kunt toetsen|De uitkomst die je na de proef opschrijft § De uitkomst ken je pas na de proef. Een hypothese bedenk je vooraf.|Een tabel waarin je je metingen zet § Een tabel is waar je metingen in zet. Een hypothese is wat je verwacht vóór de proef.|Een conclusie die je aan het eind trekt|Bijvoorbeeld: als ik de bal hoger laat vallen, stuitert hij hoger.',
 '3|onderzoek|Wat is de onafhankelijke variabele?|Wat je zelf verandert in een proef|Wat je meet tijdens een proef § Wat je meet, is de afhankelijke variabele. Wat je verandert, is de onafhankelijke.|Wat je gelijk houdt in een proef § Wat je gelijk houdt, zijn de controlevariabelen. De onafhankelijke variabele verander je zelf.|Wat je verwacht voor een proef|Bijvoorbeeld de hoogte waarvan je een bal laat vallen.',
 '3|onderzoek|Wat is de afhankelijke variabele?|Wat je meet als uitkomst|Wat je zelf verandert § Wat je zelf verandert, is de onafhankelijke variabele. De afhankelijke meet je.|Wat je gelijk houdt § Wat je gelijk houdt, zijn de controlevariabelen. De afhankelijke variabele meet je.|Je hypothese|Bijvoorbeeld hoe hoog de bal terugstuitert.',
 '3|onderzoek|Welke grafiek gebruik je om te laten zien hoe de temperatuur in een week verandert?|Een lijngrafiek|Een cirkeldiagram § Een cirkeldiagram laat delen van een geheel zien, geen verandering in de tijd.|Een woordweb § Een woordweb is voor ideeën, niet voor metingen. Een verandering in de tijd laat je zien met een lijngrafiek.|Een stamboom|Een lijngrafiek laat goed zien hoe iets verandert in de tijd.',
 '3|onderzoek|Je metingen kloppen niet met je hypothese. Wat doe je?|Je schrijft eerlijk op dat de hypothese niet klopte|Je verandert je metingen zodat ze wel kloppen § Metingen veranderen is valsspelen. Schrijf eerlijk op dat je hypothese niet klopte.|Je gooit de proef weg en vertelt het aan niemand|Je zegt dat de hypothese toch klopt, want dat dacht je § Een hypothese mag fout blijken. Dat eerlijk zeggen hoort bij goed onderzoek.|Ook een hypothese die niet klopt, levert kennis op.',
 '3|onderzoek|Wat is een controlegroep in een proef?|Een groep waarbij je niets verandert, om mee te vergelijken|De groep leerlingen die controleert of de proef goed ging § Een controlegroep zijn geen controleurs. Het is de groep waar je niets verandert.|Een groep die al weet wat de uitkomst wordt § Een controlegroep weet niet meer dan de rest. Bij die groep verander je niets, zodat je kunt vergelijken.|De groep waarbij je het meest verandert|Zonder controlegroep weet je niet of het verschil door jouw verandering komt.',
 '4|onderzoek|Wat is het verschil tussen een waarneming en een interpretatie?|Een waarneming is wat je ziet of meet, een interpretatie is wat je ervan denkt|Een interpretatie is wat je ziet of meet, een waarneming is wat je ervan denkt § Dit is andersom: een waarneming is wat je ziet of meet.|Er is geen verschil, het zijn twee woorden voor wat je ziet tijdens een proef § Er is wel verschil: wat je ziet of meet is een waarneming, wat je ervan denkt een interpretatie.|Een waarneming is altijd een getal, een interpretatie is altijd een tekening|Waarneming: het water wordt troebel. Interpretatie: er ontstaat een neerslag.',
 '4|onderzoek|Waarom geef je bij een meting ook de eenheid?|Zonder eenheid weet je niet wat het getal betekent|Omdat het netter staat in je tabel § Het gaat niet om netjes. Zonder eenheid weet je niet of 5 nu meter of gram is.|Eenheden zijn niet nodig als je goed meet § Ook als je goed meet, zegt 5 niets. Is het 5 cm, 5 gram of 5 seconden?|Om je tabel langer en duidelijker te maken|5 is iets anders dan 5 cm of 5 kg.',
 '4|onderzoek|Wat is een correlatie?|Twee dingen veranderen samen, maar dat bewijst nog geen oorzaak|Het bewijs dat het ene ding het andere ding veroorzaakt § Samen veranderen bewijst nog niet dat het een het ander veroorzaakt.|Een fout in een meting, waardoor je opnieuw moet meten § Een correlatie is geen meetfout. Het betekent dat twee dingen samen veranderen.|Een grafiek met twee lijnen die elkaar kruisen|IJsverkoop en verdrinkingen stijgen samen in de zomer; de oorzaak is het warme weer.',
 '4|onderzoek|Waarom is een groot aantal proefpersonen beter?|Toevallige verschillen middelen dan uit|Het onderzoek gaat dan veel sneller § Met meer proefpersonen duurt het onderzoek juist langer. Het voordeel is dat toeval minder invloed heeft.|Dan hoef je per persoon minder te meten|Dan klopt de hypothese altijd § Een hypothese kan ook bij veel proefpersonen niet kloppen. Wel middelen toevallige verschillen uit.|Met meer metingen wordt de uitkomst betrouwbaarder.',
 '4|onderzoek|Wat is een model in de natuurwetenschappen?|Een vereenvoudigde voorstelling van de werkelijkheid om iets te verklaren of te voorspellen|Een precieze kopie van de werkelijkheid waarin elk klein detail precies klopt zoals het echt is § Een model is juist niet in elk detail precies. Het is een vereenvoudiging om iets uit te leggen.|Een meetinstrument waarmee je heel kleine afstanden nauwkeurig kunt meten|Een bewezen wet die nooit meer verandert, ook niet als er nieuw onderzoek komt § Een model kan veranderen als er nieuw onderzoek komt. Het is een vereenvoudiging.|Het deeltjesmodel en een globe zijn modellen.',
 '4|onderzoek|Wat bedoelen we met de nauwkeurigheid van een meetinstrument?|De kleinste waarde die je ermee kunt aflezen|Hoeveel het instrument kost in de winkel § De prijs zegt niets over hoe nauwkeurig iets meet. Het gaat om de kleinste waarde die je kunt aflezen.|Hoe zwaar het instrument is|Hoe snel het instrument een meting doet § Hoe snel een meting gaat, zegt niets over hoe precies hij is.|Een liniaal met millimeterstreepjes is nauwkeuriger dan een met centimeters.',
 // ---------- ontwerpen en maken ----------
 '1|ontwerp|Je wilt een brug maken van papier. Wat doe je eerst?|Bedenken en tekenen hoe hij eruit moet zien|Meteen het papier knippen en plakken § Als je meteen knipt, weet je niet waar je heen wilt. Eerst bedenken en tekenen.|Kijken hoeveel papier er in de kast ligt|Een brug van een ander kopen|Eerst bedenk je een plan, dan ga je bouwen.',
 '1|ontwerp|Welk materiaal kies je voor een stevige toren van blokken?|Houten blokken|Papieren zakdoekjes|Water|Zand dat los ligt § Los zand valt uit elkaar. Houten blokken blijven goed staan.|Houten blokken zijn stevig en blijven op elkaar staan.',
 '1|ontwerp|Je toren valt steeds om. Wat helpt het meest?|Een bredere onderkant maken|Hem hoger maken § Een hogere toren valt juist sneller om. Maak de onderkant breder.|Er snel op blazen|Hem bovenop breder maken|Een brede basis maakt een toren stabiel.',
 '1|ontwerp|Waarmee maak je twee stukjes karton aan elkaar vast?|Met lijm of plakband|Met een beetje water § Water droogt op en plakt niets vast. Gebruik lijm of plakband.|Met een gum|Met een potlood|Lijm en plakband verbinden materialen.',
 '1|ontwerp|{p_paraplu}Waarom heeft een paraplu de vorm van een dak?|Zodat het water eraf loopt|Omdat het er mooi uitziet|Om de wind goed te vangen § Een paraplu moet de wind juist niet vangen, anders klapt hij om.|Om de zon te laten schijnen|De schuine vorm laat de regen weglopen.',
 '1|ontwerp|Je bootje van klei zinkt. Wat kun je doen?|Er een bakje met een holle vorm van maken|Er meer klei bij doen en er een bal van maken § Een bal van klei zinkt nog steeds. Met een holle vorm duw je meer water weg.|Het een nacht in de vriezer leggen|Het in een vrolijke kleur verven|Een holle vorm verplaatst meer water en blijft drijven.',
 '2|ontwerp|Wat is de goede volgorde bij het ontwerpen?|Probleem, ideeën, ontwerp maken, testen, verbeteren|Testen, probleem, ideeën, ontwerp maken, verbeteren § Testen kan pas als er een ontwerp is. Je begint bij het probleem.|Ideeën, ontwerp maken, probleem, verbeteren, testen § Je kunt geen ideeën bedenken voordat je weet wat het probleem is. Begin bij het probleem.|Ontwerp maken, testen, probleem, ideeën, verbeteren|Dit heet de ontwerpcyclus. Na testen ga je vaak nog een rondje.',
 '2|ontwerp|Wat is een prototype?|Een eerste proefversie van een ontwerp|Het eindproduct zoals het in de winkel ligt § Het eindproduct komt pas na het testen. Een prototype is een proefversie.|Een tekening van een dier of plant § Een prototype is geen tekening van een dier, maar een eerste proefversie van een ontwerp.|Een stuk gereedschap om mee te bouwen|Met een prototype test je of je idee werkt.',
 '2|ontwerp|Waarom zitten er driehoeken in een brug of hoogspanningsmast?|Driehoeken zijn heel stevig en vervormen niet makkelijk|Omdat driehoeken er mooi en modern uitzien in het landschap § Ingenieurs kiezen driehoeken niet om het uiterlijk, maar omdat ze stevig zijn en niet vervormen.|Om zo minder materiaal te hoeven kopen en te bouwen § Het gaat om stevigheid. Een driehoek kan niet scheef worden zoals een vierkant.|Om de wind te vangen en de brug zo af te koelen|Een vierkant kun je scheef duwen, een driehoek niet.',
 '2|ontwerp|Waarvoor maak je een programma van eisen?|Om op te schrijven waar je ontwerp aan moet voldoen|Om te bepalen wie er de baas is in het groepje § Een programma van eisen gaat over het ontwerp, niet over wie de baas is.|Om de kleur en het merk van je ontwerp te kiezen|Om achteraf op te schrijven wat er mis is gegaan § Een programma van eisen schrijf je vooraf, niet achteraf.|Bijvoorbeeld: de brug moet 1 kilo kunnen dragen.',
 '2|ontwerp|Welk materiaal kies je voor een beker voor hete chocolademelk?|Een materiaal dat slecht warmte geleidt, zoals karton met een laagje|Dun metaal, want dat geleidt warmte goed en houdt de chocolademelk warm § Metaal geleidt warmte goed, dus je verbrandt je handen aan de beker.|Papier zonder laagje, want dat is licht en makkelijk te vouwen § Papier zonder laagje wordt zacht van hete chocolademelk en lekt. Je brandt je er ook aan.|Dun glas, want dan kun je zien hoeveel chocolademelk er nog in zit|Zo brand je je handen niet en blijft de drank warm.',
 '2|ontwerp|Je ontwerp werkt niet goed bij de test. Wat doe je?|Je zoekt uit waarom en verbetert het|Je stopt meteen en gooit het weg § Een mislukte test is juist nuttig. Zoek uit wat er mis ging en verbeter het.|Je zegt toch dat het goed werkt § Doen alsof het werkt, helpt niet. Zoek uit wat er misgaat en verbeter het.|Je begint snel aan iets heel anders|Fouten bij een test helpen je om het ontwerp beter te maken.',
 '3|ontwerp|Waarom is een koker (holle buis) bijna even stevig als een massieve staaf?|Het materiaal zit aan de buitenkant, waar het het meest helpt tegen buigen|De lucht in de buis duwt van binnen tegen de wanden en maakt hem stijf § Lucht in een buis geeft geen stevigheid. Het materiaal aan de buitenkant doet het werk.|Holle buizen zijn van zichzelf sterker, omdat ze lichter zijn § Licht maakt iets niet sterker. Het materiaal aan de buitenkant helpt het meest tegen buigen.|Dat is niet zo: een holle buis buigt veel makkelijker dan een staaf|Daarom zijn fietsframes en botten hol.',
 '3|ontwerp|Wat is een technische tekening?|Een nauwkeurige tekening met maten waarmee iemand iets kan maken|Een schets zonder maten, om snel een idee te laten zien § Een schets is snel en zonder maten. Een technische tekening heeft precieze maten.|Een stripverhaal over hoe een machine werkt § Een stripverhaal heeft geen maten. Een technische tekening wel, zodat iemand het precies kan maken.|Een foto van een machine met de onderdelen erbij|Met een technische tekening kan iedereen hetzelfde product bouwen.',
 '3|ontwerp|Waarom gebruik je bij een ontwerp liever gerecycled materiaal?|Het spaart grondstoffen en geeft minder afval|Het is altijd sterker dan nieuw materiaal § Gerecycled materiaal is niet altijd sterker. Het spaart wel grondstoffen.|Het is altijd mooier dan nieuw materiaal § Gerecycled materiaal is niet altijd mooier. Het voordeel is dat het grondstoffen spaart.|Het moet van de wet bij elk ontwerp|Duurzaam ontwerpen houdt rekening met het milieu.',
 '3|ontwerp|Je ontwerpt een drinkfles voor kleine kinderen. Wat is een belangrijke eis?|Hij moet makkelijk vast te houden zijn en niet breken|Hij moet zo zwaar mogelijk zijn, dan valt hij niet om § Een zware fles is lastig voor kleine handen. Hij moet licht en stevig zijn.|Hij moet van dun glas zijn, dan zie je wat erin zit § Dun glas kan breken als een klein kind de fles laat vallen. Dat is gevaarlijk.|Hij moet zo groot mogelijk zijn, dan past er veel in|Een ontwerp past bij de gebruiker.',
 '3|ontwerp|Wat bedoelen we met ergonomie?|Een ontwerp afstemmen op het menselijk lichaam|Een ontwerp zo mooi mogelijk maken § Mooi is vormgeving. Ergonomie gaat over passen bij je lichaam.|Een ontwerp zo goedkoop mogelijk maken § Ergonomie gaat niet over de prijs, maar over een ontwerp dat past bij het menselijk lichaam.|Afval van een ontwerp recyclen|Een goede stoel past bij je rug.',
 '3|ontwerp|Waarom test je een brug met steeds meer gewicht?|Om te zien hoeveel hij kan dragen voordat hij bezwijkt|Om hem expres kapot te maken en opnieuw te beginnen § Je wilt weten wat hij aankan, niet hem zomaar kapotmaken.|Om te zien of hij mooier wordt met gewicht erop § Gewicht maakt een brug niet mooier. Je wilt weten hoeveel hij kan dragen.|Om te meten hoe zwaar de brug zelf is|Zo weet je of hij aan de eis voldoet.',
 '4|ontwerp|Wat is een levenscyclusanalyse van een product?|Onderzoek naar de milieu-invloed van grondstof tot afval|Onderzoek naar hoe lang een product houdbaar is § Houdbaarheid is maar een klein deel. Een levenscyclusanalyse kijkt naar het hele leven, tot afval.|Een verzekering voor een product dat kapotgaat § Een verzekering is iets anders. Een levenscyclusanalyse kijkt naar het milieu, van grondstof tot afval.|Een berekening van wat een product per jaar kost|Zo vergelijk je bijvoorbeeld een plastic en een glazen fles.',
 '4|ontwerp|Waarom gebruiken ingenieurs simulaties en computermodellen?|Om ontwerpen te testen voordat ze gebouwd worden|Omdat echt bouwen en testen niet meer mag § Echt testen mag nog steeds. Een simulatie is goedkoper en sneller vooraf.|Om het ontwerp duurder en mooier te maken § Een simulatie maakt een ontwerp niet duurder. Je kunt er juist goedkoop mee testen voordat je bouwt.|Omdat computers altijd gelijk hebben|Een model is wel een vereenvoudiging: je test daarna ook echt.',
 '4|ontwerp|Wat betekent het als een ontwerp een compromis is?|Je moest kiezen tussen eisen die elkaar tegenwerken|Het ontwerp is mislukt en moet opnieuw § Een compromis is niet mislukt. Je hebt eisen tegen elkaar afgewogen.|Alle eisen zijn helemaal perfect gehaald § Bij een compromis is juist niet alles perfect. Je moest kiezen tussen eisen die botsen.|Het ontwerp is gekopieerd van iemand anders|Sterker maakt vaak zwaarder en duurder: je zoekt een balans.',
 '4|ontwerp|Wat doe je met de resultaten van een gebruikerstest?|Je gebruikt ze om het ontwerp aan te passen|Je negeert ze als ze tegenvallen § Negeren is zonde: juist van tegenvallende resultaten leer je wat beter moet.|Je bewaart ze voor het volgende ontwerp § Bewaren is niet genoeg. Je past dit ontwerp meteen aan.|Je laat ze geheim voor de gebruikers|De gebruiker ziet vaak dingen die de ontwerper mist.',
 '4|ontwerp|Wat is het voordeel van een modulair ontwerp?|Onderdelen kun je los vervangen of hergebruiken|Het is altijd goedkoper om weg te gooien § Weggooien is bij modulair juist niet nodig. Je vervangt alleen het onderdeel dat kapot is.|Het kan nooit kapot § Ook een modulair ontwerp kan kapotgaan, maar dan vervang je alleen dat onderdeel.|Het is lichter|Een telefoon met een losse accu gaat langer mee.',
 '4|ontwerp|Waarom maak je eerst een schaalmodel van een gebouw?|Om ideeën goedkoop te bekijken en te testen|Omdat het verplicht is in de grondwet § Een schaalmodel is niet wettelijk verplicht. Het is een goedkope manier om ideeën te bekijken.|Om te spelen|Om het gebouw te vervangen § Een schaalmodel vervangt het gebouw niet. Je test er vooraf je ideeën mee.|Een schaalmodel van 1 : 100 is honderd keer kleiner.',
 // ---------- techniek om je heen ----------
 '1|techniek|{p_schaar}Waarvoor gebruik je een schaar?|Om te knippen|Om te plakken § Plakken doe je met lijm. Met een schaar knip je.|Om te meten|Om te verven|Een schaar heeft twee messen die langs elkaar gaan.',
 '1|techniek|{p_fietsbel}Waarom heeft een fiets een bel?|Om anderen te waarschuwen|Om sneller te kunnen fietsen|Om op tijd te kunnen remmen § Remmen doe je met de rem. Met de bel waarschuw je anderen.|Om licht te geven in het donker|Met de bel laat je horen dat je eraan komt.',
 '1|techniek|Wat zorgt dat de wielen van een fiets draaien?|Je trapt op de pedalen en de ketting brengt het over|Je drukt op de bel en die zet de wielen in beweging|Je zit op het zadel en je gewicht duwt de wielen rond § Zitten alleen laat de wielen niet draaien. Je moet trappen.|Je draait aan het stuur en dat laat de wielen draaien|De ketting brengt de beweging van de trappers naar het achterwiel.',
 '1|techniek|Wat doet een koelkast?|Hij houdt eten koud|Hij maakt eten warm § Warm maken doet een oven of magnetron. Een koelkast houdt eten koud.|Hij wast kleren|Hij maakt muziek|In de kou blijft eten langer goed.',
 '1|techniek|Waarom zit er een rem op een fiets?|Om te kunnen stoppen|Om harder te gaan § Met de rem ga je juist langzamer en kun je stoppen.|Om te bellen|Om te sturen|Een rem gebruikt wrijving.',
 '1|techniek|Welk gereedschap gebruik je om een spijker in hout te slaan?|Een hamer|Een schaar|Een lepel|Een kwast § Met een kwast verf je. Een spijker sla je met een hamer.|Met een hamer geef je een harde klap.',
 '2|techniek|Wat doen tandwielen in een apparaat?|Ze brengen een draaiende beweging over|Ze maken licht als ze snel draaien § Tandwielen geven geen licht. Ze geven een draaiende beweging door.|Ze koelen het apparaat af als het warm is|Ze slaan stroom op voor later § Tandwielen slaan geen stroom op. Ze geven een draaiing door.|In een klok of een fiets draaien tandwielen elkaar mee.',
 '2|techniek|Je fiets heeft een groot tandwiel voor en een klein achter. Wat gebeurt er?|Het achterwiel draait sneller rond dan de trappers|Het achterwiel draait langzamer rond dan de trappers § Groot voor en klein achter maakt het achterwiel juist sneller.|Het achterwiel en de trappers draaien even snel § Bij een groot tandwiel voor en een klein achter draait het achterwiel meerdere rondjes per trap.|Het achterwiel draait de andere kant op|Een kleiner tandwiel achter draait vaker rond: je gaat harder, maar trappen is zwaarder.',
 '2|techniek|Hoe werkt een flessenopener?|Als hefboom|Als magneet § Een flessenopener is niet magnetisch. Je duwt aan de lange kant en wipt de dop eraf: een hefboom.|Als lens|Als katrol § Een katrol is een wiel met een touw. Een flessenopener is een hefboom.|Met een kleine kracht op het lange stuk krijg je een grote kracht bij het dopje.',
 '2|techniek|Waarom heeft een huis isolatie in de muren en het dak?|Om de warmte binnen te houden en energie te besparen|Om meer zonlicht binnen te laten in de winter § Isolatie laat geen extra zonlicht binnen. Het houdt de warmte binnen.|Om het huis zwaarder en steviger te maken § Isolatie maakt een huis niet steviger. Het houdt de warmte binnen.|Om de muren en het dak sneller te laten drogen|Isolatiemateriaal zit vol stilstaande lucht, en dat laat warmte slecht door. Zo lekt er minder warmte weg en stook je minder.',
 '2|techniek|Wat is een sensor?|Een onderdeel dat iets uit de omgeving waarneemt, zoals licht of beweging|Een onderdeel dat stroom opslaat, zodat een apparaat ook zonder stekker werkt § Stroom opslaan doet een batterij. Een sensor neemt iets waar.|Een draad die de stroom van de batterij naar de lamp brengt § Een draad vervoert alleen stroom. Een sensor neemt iets waar, zoals licht of beweging.|Een knop waarmee je een apparaat aan- en uitzet|Een lamp die aangaat als je langsloopt heeft een bewegingssensor.',
 '2|techniek|Wat is een algoritme?|Een stappenplan dat precies zegt wat er moet gebeuren|Een robot die zelf kan leren en nadenken § Een robot kan een algoritme gebruiken, maar een algoritme is zelf een stappenplan.|Een computerspel met verschillende levels § Een spel kan een algoritme gebruiken, maar een algoritme is zelf een stappenplan.|Een kabel die computers met elkaar verbindt|Een recept is ook een soort algoritme.',
 '3|techniek|Hoe werkt een thermostaat van de verwarming?|Hij meet de temperatuur en zet de verwarming aan of uit|Hij maakt zelf warmte en blaast die de kamer in § Een thermostaat maakt zelf geen warmte. Hij zet de verwarming aan of uit.|Hij koelt de kamer af als het te warm wordt § Een thermostaat koelt niet. Hij meet de temperatuur en zet de verwarming aan of uit.|Hij meet hoe vochtig de lucht is en zet de ramen open|Een thermostaat regelt: meten, vergelijken met de ingestelde waarde, bijsturen.',
 '3|techniek|Wat is een systeem in de techniek?|Onderdelen die samenwerken met een invoer, verwerking en uitvoer|Eén los onderdeel dat zonder andere onderdelen zijn werk doet § Eén los onderdeel is geen systeem. Bij een systeem werken onderdelen samen.|Een gereedschapskist met alles wat je nodig hebt om te bouwen § Een gereedschapskist werkt niet samen. Een systeem heeft invoer, verwerking en uitvoer.|Een tekening die laat zien hoe je een machine in elkaar zet|Bij een robot: sensor (invoer), computer (verwerking), motor (uitvoer).',
 '3|techniek|Hoe werkt een dynamo op een fiets?|Draaiende beweging wordt omgezet in elektriciteit|Elektriciteit wordt omgezet in draaiende beweging § Dit is andersom: dat doet een elektromotor. Een dynamo maakt stroom uit beweging.|Licht wordt omgezet in draaiende beweging § Een dynamo gebruikt geen licht. Draaien van het wiel wordt omgezet in stroom.|Warmte van de band wordt omgezet in licht|In de dynamo draait een magneet bij een spoel.',
 '3|techniek|Wat doet een elektromotor?|Hij zet elektrische energie om in beweging|Hij zet beweging om in elektrische energie § Dit is andersom: dat doet een dynamo. Een motor maakt beweging uit stroom.|Hij slaat stroom op voor later § Stroom opslaan doet een accu. Een elektromotor maakt van stroom beweging.|Hij meet de spanning van een batterij|Elektromotoren zitten in ventilatoren, boormachines en elektrische auto\'s.',
 '3|techniek|Wat is een voorbeeld van een uitvinding die het leven veranderde?|De gloeilamp|De regenboog § Een regenboog is een natuurverschijnsel. Die heeft niemand uitgevonden.|Het zonlicht § Zonlicht is er altijd al geweest. Een uitvinding is iets wat mensen hebben bedacht.|De donder|Techniek is door mensen bedacht; natuurverschijnselen niet.',
 '3|techniek|Waarom wordt een robot geprogrammeerd met als-dan-regels?|Zodat hij kan reageren op wat zijn sensoren meten|Zodat hij nooit meer zelf hoeft te bewegen § Met zulke regels gaat een robot juist bewegen als een sensor iets meet.|Omdat robots precies kunnen denken zoals mensen § Een robot denkt niet zoals een mens. Hij volgt precies de regels die je geeft.|Om zo veel mogelijk stroom te kunnen besparen|Bijvoorbeeld: als de sensor een muur ziet, dan draai je.',
 '4|techniek|Wat is een terugkoppeling (feedback) in een regelsysteem?|De uitvoer wordt gemeten en gebruikt om het systeem bij te sturen|Een klant laat weten wat hij van het product vindt en wat beter kan § In een regelsysteem stuurt het apparaat zichzelf bij, zonder klant.|Een knop waarmee je het apparaat in noodgevallen kunt uitzetten § Een noodknop is geen terugkoppeling. Bij terugkoppeling meet je de uitvoer en stuur je bij.|De invoer wordt één keer ingesteld en daarna nooit meer veranderd|Een cruisecontrol houdt zo de snelheid gelijk.',
 '4|techniek|Hoe werkt een warmtepomp?|Hij haalt warmte uit lucht, bodem of water en brengt die met een compressor naar binnen|Hij verbrandt aardgas en blaast de warme lucht met een pomp door het huis § Een warmtepomp verbrandt geen gas. Hij haalt warmte uit lucht, bodem of water.|Hij maakt warmte uit het niets, daarom gebruikt hij helemaal geen stroom § Een warmtepomp gebruikt wel stroom, maar hij haalt meer warmte uit de omgeving.|Hij vangt zonlicht op met panelen op het dak en zet dat om in warm water|Met één deel stroom levert hij meerdere delen warmte.',
 '4|techniek|Waarom is een binair getal belangrijk voor computers?|Computers werken met twee toestanden: stroom aan (1) of uit (0)|Computers kunnen alleen tot twee tellen en niet verder § Computers kunnen heel ver tellen, maar ze schrijven alles met alleen 0 en 1.|Met tien cijfers rekenen gaat voor computers te langzaam § Het gaat niet om snelheid. Een computer werkt met stroom aan of uit: 1 of 0.|Een binair getal is een soort kabel tussen twee computers|Alle gegevens worden opgeslagen als enen en nullen.',
 '4|techniek|Wat is een nadeel van techniek dat je moet meewegen?|Het kan afval, vervuiling of nieuwe risico\'s geven|Techniek maakt alles duurder dan nodig is § Techniek kan ook goedkoper maken. Een echt nadeel is bijvoorbeeld afval, vervuiling of nieuwe risico\'s.|Techniek zorgt dat mensen minder kunnen|Techniek heeft geen nadelen, alleen voordelen § Elke techniek heeft ook nadelen, zoals afval of risico\'s. Die moet je meewegen.|Bij elke techniek kijk je naar voor- en nadelen voor mens en milieu.',
 '4|techniek|Hoe slaat een accu energie op?|Als chemische energie, die weer elektrische energie wordt|Als licht, dat in de accu heen en weer blijft kaatsen § Licht kan niet blijven kaatsen in een accu. Hij bewaart energie als chemische energie.|Als warmte, die later weer wordt omgezet in stroom § Een accu slaat geen warmte op. De energie zit er chemisch in.|Als beweging van kleine wieltjes die in de accu draaien|Bij opladen gaat het andersom: elektrische energie wordt chemische energie.',
 '4|techniek|Wat doet een transformator?|Hij verandert de spanning van wisselstroom|Hij maakt van gelijkstroom fel licht § Een transformator maakt geen licht. Hij verandert de spanning van wisselstroom.|Hij slaat stroom op voor later gebruik § Stroom opslaan doet een accu. Een transformator verandert de spanning.|Hij meet hoeveel stroom er door een draad loopt|Een oplader zet 230 volt om naar een lage spanning.'
]);

// ===== Aanvulling na het naast elkaar leggen van de vragenbank en de definitieve conceptkerndoelen mens en natuur =====
// (SLO, november 2025, PO kerndoel 29–32 en VO onderbouw kerndoel 29–33). Hier staan de onderwerpen die nog ontbraken:
// gevaren en noodhulp, relationele en seksuele gezondheid, micro-organismen en biotechnologie, erfelijkheid,
// reactiesnelheid en circulaire productie, atoombouw, optica (havo/vwo), plaattektoniek, verwering en erosie,
// en de aard van natuurwetenschap (feit en mening, eerlijk werken, beroepen).
vragen('M',[
 // gevaren en noodhulp (VO 29E) en relationele en seksuele gezondheid (PO 31B, VO 32D)
 '3|gezond|Iemand is gewond en reageert niet. Welk nummer bel je?|112|911 § 911 is het alarmnummer in Amerika. In Nederland en heel Europa bel je 112.|0800 § Een 0800-nummer is een gratis informatienummer. Bij nood bel je altijd 112.|1000|Iemand die niet reageert, is in levensgevaar. Met 112 krijg je meteen een ambulance; de meldkamer vertelt je wat je moet doen.',
 '3|gezond|Je verbrandt je hand aan heet water. Wat doe je eerst?|Minstens tien minuten koelen met lauw stromend water|Er meteen een dikke laag boter of zalf op smeren § Boter of zalf houdt de warmte juist vast. Eerst moet je de brandwond lang koelen met lauw water.|Er een paar ijsblokjes direct op de huid leggen § IJs direct op de huid kan de huid extra beschadigen. Koel met lauw stromend water.|Er een pleister op plakken en gewoon doorgaan|Koelen met lauw water beperkt de schade.',
 '3|gezond|Wie kun je bellen als je thuis of op school niet veilig bent of ergens mee zit?|De Kindertelefoon|De brandweer § De brandweer bel je bij brand of gevaar via 112. Om te praten kun je de Kindertelefoon bellen.|De dierenambulance § De dierenambulance helpt dieren. Als jij ergens mee zit, kun je de Kindertelefoon bellen.|De ANWB|De Kindertelefoon (0800-0432) is gratis en anoniem.',
 '3|gezond|Wat betekent het dat jouw lichaam van jou is?|Jij beslist wie je mag aanraken, en je mag altijd nee zeggen|Volwassenen beslissen altijd voor jou wie je mag aanraken § Over jouw lichaam beslis jij zelf. Ook tegen een volwassene mag je nee zeggen.|Je mag nooit nee zeggen tegen familie of vrienden|Het betekent alleen dat je goed voor je lichaam moet zorgen § Goed zorgen hoort er ook bij, maar het gaat er vooral om dat jij beslist en nee mag zeggen.|Je grenzen aangeven is altijd goed, en je mag erover praten met iemand die je vertrouwt.',
 '4|gezond|Wat betekent toestemming (consent) in een relatie?|Allebei duidelijk en vrijwillig ja zeggen, en je mag altijd van gedachten veranderen|Als iemand niets zegt of zich niet verzet, dan betekent dat dat het goed is § Niets zeggen is geen ja. Toestemming is een duidelijk en vrijwillig ja.|Als iemand één keer ja heeft gezegd, dan geldt dat ja daarna voor altijd § Een ja geldt niet voor altijd. Je mag altijd van gedachten veranderen, en de ander ook.|De oudste in de relatie beslist wat er gebeurt, de ander hoeft niets te zeggen|Toestemming is vrijwillig, duidelijk en kan altijd worden ingetrokken.',
 '4|gezond|Wat beschermt het best tegen soa\'s bij seks?|Een condoom|De pil § De pil helpt tegen zwangerschap, maar niet tegen soa\'s. Een condoom wel.|Douchen na afloop § Douchen achteraf beschermt niet: een soa krijg je tijdens de seks. Een condoom beschermt wel.|Vitamines|De pil voorkomt zwangerschap, maar geen soa\'s.',
 '4|gezond|Hoe kun je hiv krijgen?|Via onbeschermde seks of bloed van iemand met hiv|Door iemand met hiv een hand te geven of te knuffelen § Een hand geven of knuffelen is veilig. Hiv gaat via bloed of onbeschermde seks.|Via een muggenbeet, net als bij malaria § Muggen geven hiv niet door. Hiv gaat via onbeschermde seks of bloed.|Door uit hetzelfde glas te drinken als iemand met hiv|Hiv gaat niet over door gewoon contact.',
 '4|gezond|Iemand stuurt een naaktfoto van een klasgenoot door. Wat klopt?|Dat is grensoverschrijdend en strafbaar; je kunt hulp vragen, bijvoorbeeld bij Helpwanted|Dat mag als het als grap bedoeld is en je het maar naar een paar vrienden stuurt § Ook als grap is doorsturen strafbaar en het doet de ander veel pijn.|Dat mag als de foto toch al rondgaat, want dan maakt één keer meer niet uit § Elke keer doorsturen maakt de schade groter en is strafbaar, ook als de foto al rondgaat.|Daar kun je niets aan doen: wat online staat, krijg je er nooit meer af|Zonder toestemming beelden delen is strafbaar.',
 '4|gezond|Wat doe je als iemand een elektrische schok krijgt en nog vastzit aan het apparaat?|Eerst de stroom uitschakelen, dan pas aanraken, en 112 bellen|De persoon meteen vastpakken en van het apparaat lostrekken § Als je iemand aanraakt die nog stroom krijgt, gaat de stroom ook door jou heen.|Water over de persoon gooien om de stroom te stoppen § Water geleidt stroom. Dan krijg jij ook een schok. Zet eerst de stroom uit.|Wachten tot de stroom vanzelf ophoudt en dan pas helpen|Anders krijg je zelf ook een schok.',
 '4|gezond|Waarom zet je de stroom uit voordat je een stopcontact repareert?|Stroom door je lichaam kan je hart laten stoppen|Om stroom te besparen terwijl je bezig bent § Het gaat om je veiligheid, niet om besparen. Stroom door je lichaam is levensgevaarlijk.|Omdat het stopcontact anders te warm wordt|Dat hoeft niet als je rubberen schoenen draagt § Rubberen schoenen zijn geen veilige bescherming. Zet altijd eerst de stroom uit.|Op een stopcontact staat 230 volt. Als die stroom door je lichaam gaat, kan je hart uit zijn ritme raken of stoppen.'
]);
vragen('D',[
 // micro-organismen, voedselproductie en biotechnologie (PO 31A, VO 32A), erfelijkheid (VO 32B), ecosystemen (VO 33C)
 '2|dier|Welk klein levend wezen gebruik je om brood te laten rijzen?|Gist|Zout § Zout is geen levend wezen. Gist eet suiker en maakt gasbelletjes die het deeg laten rijzen.|Zand|Suiker alleen § Suiker is voedsel voor de gist, maar suiker alleen laat het deeg niet rijzen.|Gist is een schimmel die gas maakt, waardoor het deeg rijst.',
 '3|samen|Hoe maak je yoghurt van melk?|Met bacteriën die de melk zuur en dik maken|Door de melk te laten bevriezen § Bevroren melk wordt ijs, geen yoghurt. Bacteriën maken de melk zuur en dik.|Door er zout in te doen|Door de melk te koken tot hij hard is § Koken maakt melk niet tot yoghurt. Dat doen bacteriën.|Melkzuurbacteriën zetten melksuiker om in melkzuur.',
 '3|plant|Waarom gebruiken boeren kunstmest of mest?|Planten krijgen extra voedingsstoffen om beter te groeien|Om de insecten op het land extra voedsel te geven § Mest is voeding voor de planten, niet voor insecten.|Om de grond harder en droger te maken voor de trekker|Om het onkruid tussen de planten dood te maken § Mest maakt onkruid niet dood, het laat juist alles groeien. Het geeft planten voeding.|Planten hebben stoffen als stikstof nodig om te groeien.',
 '4|dier|Wat is biotechnologie?|Organismen of hun onderdelen gebruiken om producten te maken|Robots bouwen die het werk van mensen in fabrieken overnemen § Robots bouwen is techniek, maar biotechnologie werkt met levende organismen.|Planten en dieren tekenen voor een natuurboek of website § Tekenen is geen technologie. Bij biotechnologie gebruik je levende wezens om producten te maken.|Dieren in het bos tellen met camera\'s en computers|Je laat levende wezens het werk doen. Bacteriën maken bijvoorbeeld insuline voor mensen met diabetes, en gist laat brood rijzen.',
 '4|dier|Hoe heet het als een cel zich in tweeën deelt tot twee gelijke cellen?|Mitose (gewone celdeling)|Meiose (reductiedeling) § Bij meiose ontstaan geslachtscellen met de helft van het DNA, dus geen gelijke cellen.|Bevruchting § Bij bevruchting smelten twee cellen samen. Hier deelt één cel zich in twee gelijke cellen.|Mutatie|Door celdeling groei je en herstellen wonden.',
 '4|dier|Waarom lijk je op je ouders?|Je krijgt de helft van je DNA van je moeder en de helft van je vader|Omdat je bij ze woont en elke dag hun gewoontes en gezicht nadoet § Nadoen kan gedrag verklaren, maar je gezicht en ogen komen uit het DNA.|Omdat je hetzelfde eet als zij en daardoor op ze gaat lijken § Eten verandert je gezicht niet. Je lijkt op je ouders door het DNA dat je van hen krijgt.|Je krijgt al je DNA van je moeder en alleen je naam van je vader|Genen in je DNA erf je van allebei je ouders.',
 '4|samen|Wat is successie in een ecosysteem?|De geleidelijke verandering van de begroeiing, bijvoorbeeld van kale grond tot bos|Het uitsterven van alle planten en dieren in een gebied na een grote ramp § Successie is geen uitsterven, maar een langzame verandering van kale grond naar bos.|De volgorde van eten en gegeten worden, van plant tot roofdier bovenaan § Eten en gegeten worden is een voedselketen. Successie is verandering van begroeiing.|De wisseling van de seizoenen, waardoor bomen in de herfst hun blad verliezen|Eerst komen mossen en grassen, later struiken en bomen.',
 '4|samen|Wat is een dynamisch evenwicht in een ecosysteem?|Aantallen schommelen, maar blijven gemiddeld ongeveer gelijk|Er verandert nooit iets aan de aantallen planten en dieren § De aantallen veranderen juist wel, ze schommelen om een gemiddelde.|Alle dieren sterven tegelijk en daarna begint het opnieuw § Bij dynamisch evenwicht sterven niet alle dieren. De aantallen gaan op en neer rond een gemiddelde.|Er komen elk jaar steeds meer dieren bij|Meer prooien geven meer roofdieren, die weer minder prooien geven.'
]);
vragen('S',[
 // reactiesnelheid, circulaire productie, atoombouw (VO 31A/B)
 '3|reactie|Waarom maken we van oude plastic flessen nieuwe flessen?|Dan zijn er minder nieuwe grondstoffen nodig en minder afval|Omdat oud plastic sterker en beter is dan nieuw plastic § Oud plastic is niet sterker. Recyclen spaart grondstoffen en afval.|Omdat plastic flessen dan gratis worden § Gerecyclede flessen zijn niet gratis. Het voordeel: minder nieuwe grondstoffen en minder afval.|Omdat nieuwe flessen niet meer gemaakt mogen worden|Zo blijven grondstoffen in de kringloop: circulaire productie.',
 '4|reactie|Waardoor gaat een reactie meestal sneller?|Een hogere temperatuur|Een lagere temperatuur § Bij een lagere temperatuur bewegen deeltjes langzamer, dus de reactie gaat trager.|Grotere brokken stof § Grote brokken hebben juist minder oppervlak. Dan gaat de reactie langzamer.|Minder van de beginstof|Deeltjes bewegen sneller en botsen vaker.',
 '4|reactie|Waarom brandt fijn houtzaagsel sneller dan een blok hout?|Het heeft een veel groter oppervlak dat met zuurstof kan reageren|Zaagsel is altijd van een andere, beter brandende houtsoort gemaakt § Het hout is hetzelfde. Het verschil is het oppervlak: zaagsel heeft veel meer oppervlak.|Zaagsel bevat meer water, en water helpt het vuur § Water helpt een vuur niet. Zaagsel heeft veel meer oppervlak voor zuurstof.|Een blok hout is lichter en bevat daardoor minder brandstof|Hoe kleiner de stukjes, hoe groter het oppervlak.',
 '4|reactie|Wat doet een katalysator?|Hij versnelt een reactie zonder zelf op te raken|Hij stopt een reactie die te snel gaat § Een katalysator stopt een reactie niet, hij versnelt haar juist.|Hij wordt zelf opgebruikt en maakt een nieuwe stof § Een katalysator raakt juist niet op. Hij versnelt de reactie.|Hij koelt de reactie af zodat die veilig blijft|In een auto zorgt een katalysator dat schadelijke gassen sneller omgezet worden.',
 '4|eigen|Uit welke deeltjes bestaat een atoom?|Protonen, neutronen en elektronen|Cellen, weefsels en organen § Cellen en organen zijn veel groter dan een atoom. Een cel bestaat zelf uit atomen.|Moleculen, ionen en kristallen § Moleculen zijn groter dan atomen. Een atoom bestaat uit protonen, neutronen en elektronen.|Alleen uit elektronen en lege ruimte|In de kern zitten protonen en neutronen, eromheen elektronen.',
 '4|eigen|Wat bepaalt om welk element het gaat?|Het aantal protonen in de kern|Het aantal elektronen in de buitenste schil § Het aantal elektronen kan veranderen bij een ion. Het aantal protonen bepaalt het element.|De kleur van het atoom § Atomen hebben geen kleur die je kunt zien. Het aantal protonen bepaalt het element.|Het gewicht van het molecuul|Elk element heeft een eigen atoomnummer.'
]);
vragen('K',[
 // optica (havo/vwo 30D), gevaren van elektriciteit, kracht (30B)
 '4|licht|Wat voor beeld maakt een bolle lens van een verre lamp op een scherm?|Een omgekeerd, scherp beeld in het brandpunt|Een rechtopstaand, vergroot beeld op het scherm § Een vergroot rechtop beeld zie je als je door een loep kijkt, niet op een scherm.|Helemaal geen beeld, alleen een lichtvlek § Een bolle lens maakt wel een beeld: in het brandpunt zie je een scherp, omgekeerd plaatje.|Een rechtopstaand beeld achter de lens|Zo werkt ook je oog: het beeld op je netvlies staat op zijn kop.',
 '4|licht|Waarom zie je een zwart T-shirt als zwart?|Het neemt bijna al het licht op (absorptie)|Het kaatst al het licht terug (reflectie) § Wat al het licht terugkaatst, zie je juist als wit.|Het maakt zelf zwart licht § Zwart licht bestaat niet. Een zwart shirt neemt bijna al het licht op.|Het breekt het licht in kleuren|Een wit shirt kaatst bijna al het licht terug.',
 '4|licht|Hoe heet het verschijnsel dat een vergrootglas licht bundelt?|Breking van licht in de lens|Terugkaatsing van licht § Terugkaatsen doet een spiegel. Een lens buigt het licht af: breking.|Absorptie van licht § Bij absorptie wordt licht opgenomen. Een vergrootglas buigt licht af: breking.|Verstrooiing van licht|Licht verandert van richting bij de overgang van lucht naar glas.',
 '4|kracht|Wat is de normaalkracht?|De kracht waarmee een ondergrond terugduwt|De kracht waarmee een magneet aantrekt § Een magneet maakt een magnetische kracht. De normaalkracht is de ondergrond die terugduwt.|De zwaartekracht die je op de maan voelt § Zwaartekracht trekt je naar beneden. De normaalkracht duwt terug omhoog.|De kracht waarmee de wind tegen je duwt|Een boek op tafel valt niet omdat de tafel terugduwt.',
 '4|energie|Waarom mag je geen vlieger oplaten bij hoogspanningsleidingen?|Stroom kan via het touw door je lichaam gaan|De vlieger kan in de draden blijven steken en kapotgaan § De vlieger is niet het grootste gevaar. De stroom kan door jou heen gaan.|De draden zijn plakkerig en houden het touw vast § De draden zijn niet plakkerig. Het gevaar is stroom die via het touw door jou gaat.|Daar is het altijd te winderig om te vliegeren|Hoogspanning kan overspringen en is dodelijk.'
]);
vragen('A',[
 // plaattektoniek, verwering, erosie, extreem weer (VO 33A/B, 29E)
 '3|aarde|Waarom passen Zuid-Amerika en Afrika op de kaart een beetje in elkaar?|Ze zaten vroeger aan elkaar en zijn uit elkaar gedreven|Dat is toeval, de kusten van werelddelen hebben vaak zo\'n vorm § Het is geen toeval: er zijn ook dezelfde fossielen en gesteenten aan beide kanten gevonden.|Iemand heeft de kaart expres zo getekend, zodat het mooi past § De kaart is niet expres zo getekend. De werelddelen zaten echt aan elkaar en dreven uit elkaar.|De zee heeft de kusten in die vorm uitgeslepen met golven|Continenten liggen op platen die langzaam bewegen.',
 '4|aarde|Wat is verwering?|Het afbrokkelen van gesteente door water, ijs, temperatuur of planten|Het ontstaan van een nieuwe berg doordat een vulkaan uitbarst § Een vulkaan maakt nieuw gesteente. Verwering is juist het afbrokkelen ervan.|Het smelten van gesteente diep onder de aardkorst|Het verschuiven van aardplaten, waardoor gebergten ontstaan § Verschuivende platen maken gebergten. Verwering is afbrokkelen van gesteente.|Water dat in spleten bevriest, kan rotsen laten scheuren.',
 '4|aarde|Wat is erosie?|Het wegvoeren van losgeraakt materiaal door water, wind of ijs|Het vormen van nieuw gesteente uit lagen zand en klei § Nieuw gesteente vormen is iets anders. Erosie is het wegvoeren van losgeraakt materiaal.|Een aardbeving die de grond laat scheuren|Het bevriezen van water in scheuren van een rots § Bevriezen in scheuren is verwering. Erosie is het wegvoeren van het losse materiaal.|Rivieren voeren zand en klei mee naar zee.',
 '4|aarde|Wat is plaattektoniek?|De theorie dat de aardkorst uit platen bestaat die bewegen|De studie van borden en schalen uit de prehistorie § Het gaat niet over borden. Plaattektoniek zegt dat de aardkorst uit bewegende platen bestaat.|De theorie dat de aarde een platte schijf is § De aarde is rond. Plaattektoniek gaat over bewegende platen in de korst.|De studie van het weer en de wolken|Waar platen botsen of uit elkaar gaan, ontstaan bergen, vulkanen en aardbevingen.',
 '3|weer|Wat doe je bij onweer als je buiten bent?|Niet onder een losse boom gaan staan en zo snel mogelijk naar binnen of in een auto|Onder de hoogste boom gaan staan, want die vangt de bliksem voor jou op § De bliksem slaat juist vaak in hoge bomen. Ga er niet onder staan.|Gaan zwemmen, want in het water kan de bliksem je niet raken § Water geleidt stroom. Zwemmen bij onweer is juist heel gevaarlijk.|Met een paraplu het open veld op lopen, zodat je droog blijft|Bliksem slaat vaak in hoge punten in.',
 '4|weer|Wat is code rood van het KNMI?|Een waarschuwing voor zeer gevaarlijk weer, met grote gevolgen|Een melding dat het de komende dagen mooi en warm weer wordt § Rood betekent gevaar, geen mooi weer. Code rood is de zwaarste waarschuwing.|Een code die laat zien hoe warm het zeewater is § Code rood gaat niet over zeewater. Het is een waarschuwing voor zeer gevaarlijk weer.|Een weerkaart waarop de regen rood is gekleurd|Bij code rood volg je de adviezen en blijf je zo veel mogelijk binnen.'
]);
vragen('T',[
 // aard van natuurwetenschap en techniek, beroepen (PO/VO 29A en 29D)
 '2|onderzoek|Welke zin is een feit?|Water kookt bij 100 °C|Biologie is het leukste vak § Of een vak leuk is, vindt iedereen anders. Dat is een mening, geen feit.|Kikkers zijn eng § Of iets eng is, vindt de een wel en de ander niet. Dat is een mening.|Zomer is het mooiste seizoen|Een feit kun je controleren; een mening is wat iemand vindt.',
 '3|onderzoek|Waarom schrijven onderzoekers precies op hoe ze een proef hebben gedaan?|Zodat anderen de proef kunnen herhalen en controleren|Om het verslag langer en mooier te maken voor het cijfer § Het gaat niet om een langer verslag. Anderen moeten de proef kunnen herhalen en controleren.|Omdat de juf of meester dat nu eenmaal verplicht|Om de uitkomst zo goed mogelijk geheim te kunnen houden § Onderzoekers willen dat anderen het kunnen controleren. Geheim houden past daar niet bij.|Herhaalbaar en eerlijk werken hoort bij wetenschap.',
 '3|onderzoek|Wat doet een bioloog?|Bestudeert planten, dieren en andere levende wezens|Repareert auto\'s, fietsen en andere machines § Auto\'s repareren doet een monteur. Een bioloog bestudeert levende wezens.|Ontwerpt bruggen, tunnels en hoge gebouwen § Bruggen ontwerpen doet een ingenieur. Een bioloog bestudeert het leven.|Voorspelt het weer voor morgen en overmorgen|Bio betekent leven. Een bioloog onderzoekt hoe planten, dieren en mensen werken en hoe ze met elkaar samenleven.',
 '4|onderzoek|Waarom kan wetenschappelijke kennis veranderen?|Nieuw bewijs kan een oud idee verbeteren of weerleggen|Omdat wetenschappers elk jaar van mening wisselen § Wetenschappers wisselen niet zomaar van mening. Kennis verandert door nieuw bewijs.|Omdat kennis na een paar jaar vanzelf veroudert|Dat kan niet: wat bewezen is, blijft altijd waar § Ook bewezen ideeën kunnen bijgesteld worden als er nieuw bewijs komt.|Wetenschap gaat uit van bewijs. Als nieuwe metingen niet passen bij een oud idee, wordt het idee verbeterd, zoals bij het atoommodel.',
 '4|onderzoek|Een onderzoek naar een frisdrank is betaald door de fabrikant. Waar let je op?|Of het belang van de betaler de uitkomst kan kleuren|Nergens op, want het is toch wetenschap § Ook wetenschap kan gekleurd worden. Kijk wie het betaalde en waarom.|Alleen op de kleur en vorm van het blikje § Het blikje zegt niets over het onderzoek. Let op wie betaalt en of dat de uitkomst kan kleuren.|Of de frisdrank lekker smaakt en goedkoop is|Kijk wie het betaalde en of anderen hetzelfde vonden.',
 '2|techniek|Wie ontwerpt en bouwt bruggen en machines?|Een ingenieur|Een bakker § Een bakker bakt brood. Bruggen en machines ontwerpt een ingenieur.|Een dierenarts § Een dierenarts zorgt voor dieren. Bruggen bouwt een ingenieur.|Een kapper|Een ingenieur gebruikt natuurkunde en wiskunde om te bedenken hoe een brug of machine sterk en veilig wordt.',
 '4|techniek|Wat doet een laborant?|Voert proeven en metingen uit in een laboratorium|Bouwt huizen, scholen en andere gebouwen § Huizen bouwen doet een bouwvakker. Een laborant doet proeven in een laboratorium.|Verkoopt medicijnen in een winkel of apotheek § Medicijnen verkopen doet een apotheker. Een laborant doet proeven in een lab.|Rijdt een ambulance met spoed naar het ziekenhuis|Laboranten werken bijvoorbeeld in ziekenhuizen en fabrieken.'
]);

// ===== Meer vraagvormen: koppelen, volgorde en invullen =====
// Zo is niet elke vraag meerkeuze. De leerdoelen in n9-leerdoelen.js krijgen er een koppel- en volgordevorm bij als er
// genoeg materiaal is voor hun onderdeel en band; invulvragen worden een eigen leerdoel per onderdeel (vanaf groep 5).

// ---------- koppelen: 'band|domein|onderdeel|links|rechts' (binnen een onderdeel is elk links en elk rechts uniek) ----------
const KOPPEL = [
 // Mens
 '1|M|lichaam|hart|pompt bloed rond','1|M|lichaam|longen|ademen lucht in','1|M|lichaam|maag|verteert je eten','1|M|lichaam|hersenen|denken en onthouden','1|M|lichaam|botten|geven je stevigheid',
 '3|M|lichaam|nieren|maken urine van afvalstoffen','3|M|lichaam|lever|maakt gal en ruimt gif op','3|M|lichaam|dunne darm|neemt voedingsstoffen op','3|M|lichaam|slokdarm|brengt eten naar de maag','3|M|lichaam|longblaasjes|wisselen zuurstof en koolstofdioxide',
 '4|M|lichaam|rode bloedcellen|vervoeren zuurstof','4|M|lichaam|witte bloedcellen|bestrijden ziekteverwekkers','4|M|lichaam|bloedplaatjes|laten bloed stollen','4|M|lichaam|celkern|bevat het DNA','4|M|lichaam|celmembraan|grens van de cel',
 '1|M|zintuig|ogen|zien','1|M|zintuig|oren|horen','1|M|zintuig|neus|ruiken','1|M|zintuig|tong|proeven','1|M|zintuig|huid|voelen',
 '3|M|zintuig|netvlies|vangt licht op','3|M|zintuig|trommelvlies|trilt mee met geluid','3|M|zintuig|ruggenmerg|verbindt hersenen en zenuwen','3|M|zintuig|pees|maakt een spier vast aan een bot','3|M|zintuig|gewricht|plek waar botten bewegen',
 '1|M|gezond|tanden poetsen|twee keer per dag','1|M|gezond|handen wassen|na de wc','1|M|gezond|slapen|je lichaam rust uit','1|M|gezond|water drinken|geen suiker','1|M|gezond|buiten spelen|sterke spieren',
 '3|M|gezond|eiwitten|bouwstof voor spieren','3|M|gezond|koolhydraten|brandstof voor energie','3|M|gezond|vaccinatie|je afweer leert een ziekte herkennen','3|M|gezond|antibiotica|doden bacteriën','3|M|gezond|hormonen|boodschappers in je bloed',
 '4|M|gezond|insuline|regelt suiker in je bloed','4|M|gezond|adrenaline|maakt je klaar voor actie','4|M|gezond|antistoffen|maken ziekteverwekkers onschadelijk','4|M|gezond|testosteron|geslachtshormoon van jongens','4|M|gezond|oestrogeen|geslachtshormoon van meisjes',
 // Dieren en planten
 '1|D|dier|koe|kalf','1|D|dier|paard|veulen','1|D|dier|schaap|lam','1|D|dier|kip|kuiken','1|D|dier|varken|big','1|D|dier|hond|pup',
 '2|D|dier|kikker|amfibie','2|D|dier|hagedis|reptiel','2|D|dier|walvis|zoogdier','2|D|dier|haai|vis','2|D|dier|pinguïn|vogel','2|D|dier|mier|insect',
 '4|D|dier|soort|kunnen samen vruchtbare jongen krijgen','4|D|dier|aangeboren gedrag|hoeft niet geleerd te worden','4|D|dier|camouflage|niet opvallen in de omgeving','4|D|dier|warmbloedig|maakt zelf warmte','4|D|dier|koudbloedig|temperatuur hangt af van de omgeving',
 '1|D|plant|wortel|neemt water op','1|D|plant|blad|vangt licht','1|D|plant|bloem|lokt bijen','1|D|plant|zaadje|wordt een nieuwe plant','1|D|plant|stengel|houdt de plant rechtop',
 '3|D|plant|bestuiving|stuifmeel op de stamper','3|D|plant|fotosynthese|suiker maken met licht','3|D|plant|ontkieming|zaad begint te groeien','3|D|plant|vrucht|daar zitten de zaden in','3|D|plant|uitloper|nieuwe plant zonder zaad',
 '4|D|plant|bladgroenkorrel|plek van fotosynthese','4|D|plant|huidmondje|opening voor gassen','4|D|plant|celwand|stevige wand van een plantencel','4|D|plant|zetmeel|opgeslagen glucose','4|D|plant|vaatbundel|vervoert water en voedsel',
 '1|D|samen|uil|muizen','1|D|samen|koe|gras','1|D|samen|eekhoorn|nootjes','1|D|samen|merel|wormen','1|D|samen|reiger|vissen',
 '3|D|samen|producent|plant die zelf voedsel maakt','3|D|samen|consument|dier dat andere organismen eet','3|D|samen|reducent|breekt dode resten af','3|D|samen|roofdier|jaagt op andere dieren','3|D|samen|alleseter|eet planten en vlees',
 '4|D|samen|parasiet|leeft ten koste van een ander','4|D|samen|symbiose|samenleven met voordeel voor allebei','4|D|samen|mutatie|verandering in het DNA','4|D|samen|natuurlijke selectie|best aangepast overleeft vaker','4|D|samen|biodiversiteit|verscheidenheid aan soorten',
 // Stoffen
 '1|S|eigen|raam|glas','1|S|eigen|trui|wol','1|S|eigen|tafel|hout','1|S|eigen|sleutel|metaal','1|S|eigen|regenjas|plastic',
 '3|S|eigen|geleider|laat stroom of warmte goed door','3|S|eigen|isolator|laat stroom of warmte slecht door','3|S|eigen|doorzichtig|laat licht door','3|S|eigen|dichtheid|massa per volume','3|S|eigen|roest|ijzer met water en zuurstof',
 '4|S|eigen|element|één soort atomen','4|S|eigen|verbinding|twee of meer soorten atomen gebonden','4|S|eigen|legering|mengsel van metalen','4|S|eigen|smeltpunt|van vast naar vloeibaar','4|S|eigen|kookpunt|van vloeibaar naar gas',
 '2|S|fase|smelten|vast wordt vloeibaar','2|S|fase|stollen|vloeibaar wordt vast','2|S|fase|verdampen|vloeibaar wordt gas','2|S|fase|condenseren|gas wordt vloeibaar','2|S|fase|sublimeren|vast wordt direct gas',
 '4|S|fase|vaste stof|deeltjes op een vaste plek','4|S|fase|vloeistof|deeltjes schuiven langs elkaar','4|S|fase|gas|deeltjes ver uit elkaar en snel','4|S|fase|oplossing|stof verdeeld in een vloeistof','4|S|fase|verzadigd|er kan niets meer oplossen',
 '2|S|reactie|zand uit water|filtreren','2|S|reactie|zout uit zout water|indampen','2|S|reactie|ijzer uit zand|magneet','2|S|reactie|stukjes uit sap|zeven','2|S|reactie|vuur doven|zuurstof weghalen',
 '4|S|reactie|alcohol uit water|destilleren','4|S|reactie|kleurstoffen uit inkt|chromatografie','4|S|reactie|klei uit water|bezinken','4|S|reactie|geur uit lucht|adsorberen aan koolstof','4|S|reactie|olie van water|afschenken',
 // Krachten en energie
 '2|K|kracht|zwaartekracht|trekt alles naar beneden','2|K|kracht|wrijving|remt beweging af','2|K|kracht|magnetische kracht|trekt ijzer aan','2|K|kracht|opwaartse kracht|duwt omhoog in water','2|K|kracht|spierkracht|duwen of trekken met je lichaam',
 '4|K|kracht|newton|eenheid van kracht','4|K|kracht|pascal|eenheid van druk','4|K|kracht|kilogram|eenheid van massa','4|K|kracht|meter per seconde|eenheid van snelheid','4|K|kracht|joule|eenheid van energie',
 '2|K|licht|spiegel|kaatst licht terug','2|K|licht|schaduw|licht wordt tegengehouden','2|K|licht|echo|teruggekaatst geluid','2|K|licht|prisma|splitst licht in kleuren','2|K|licht|loep|maakt dingen groter',
 '4|K|licht|hertz|trillingen per seconde','4|K|licht|decibel|hoe hard geluid is','4|K|licht|brandpunt|waar lichtstralen samenkomen','4|K|licht|breking|licht verandert van richting','4|K|licht|terugkaatsing|licht kaatst terug van een spiegel',
 '2|K|energie|zonnepaneel|licht wordt stroom','2|K|energie|lamp|stroom wordt licht','2|K|energie|windmolen|beweging wordt stroom','2|K|energie|kachel|stroom of gas wordt warmte','2|K|energie|batterij|chemische energie wordt stroom',
 '4|K|energie|volt|spanning','4|K|energie|ampère|stroomsterkte','4|K|energie|watt|vermogen','4|K|energie|ohm|weerstand','4|K|energie|kilowattuur|energie op je energierekening',
 // Aarde en heelal
 '1|A|weer|thermometer|temperatuur','1|A|weer|regenmeter|neerslag','1|A|weer|windvaan|windrichting','1|A|weer|barometer|luchtdruk','1|A|weer|windzak|wind op een vliegveld',
 '3|A|weer|broeikaseffect|warmte wordt vastgehouden','3|A|weer|klimaat|gemiddeld weer over jaren','3|A|weer|hagel|bevroren regendruppels','3|A|weer|mist|wolk op de grond','3|A|weer|dauw|druppels op het gras in de ochtend',
 '2|A|aarde|grondwater|water in de bodem','2|A|aarde|dijk|houdt het water tegen','2|A|aarde|riool|voert vies water af','2|A|aarde|recyclen|nieuw van oud materiaal','2|A|aarde|zwerfafval|afval in de natuur',
 '4|A|aarde|vulkaan|magma komt naar boven','4|A|aarde|aardbeving|aardplaten verschuiven','4|A|aarde|sedimentgesteente|samengeperste lagen','4|A|aarde|grondstof|materiaal uit de natuur','4|A|aarde|circulaire economie|zo weinig mogelijk afval',
 '2|A|heelal|zon|ster','2|A|heelal|maan|draait om de aarde','2|A|heelal|aarde|planeet waar wij wonen','2|A|heelal|Jupiter|grootste planeet','2|A|heelal|Mars|rode planeet',
 '4|A|heelal|lichtjaar|afstand die licht in een jaar aflegt','4|A|heelal|Melkweg|ons sterrenstelsel','4|A|heelal|satelliet|draait in een baan om een planeet','4|A|heelal|kernfusie|energiebron van de zon','4|A|heelal|komeet|ijsbal met een staart',
 // Techniek en onderzoek
 '2|T|onderzoek|liniaal|lengte','2|T|onderzoek|weegschaal|massa','2|T|onderzoek|thermometer|temperatuur','2|T|onderzoek|stopwatch|tijd','2|T|onderzoek|maatbeker|volume',
 '3|T|onderzoek|hypothese|verwachting die je kunt toetsen','3|T|onderzoek|conclusie|antwoord op de onderzoeksvraag','3|T|onderzoek|variabele|iets wat kan veranderen','3|T|onderzoek|waarneming|wat je ziet of meet','3|T|onderzoek|controlegroep|daarmee vergelijk je',
 '2|T|ontwerp|prototype|eerste proefversie','2|T|ontwerp|programma van eisen|waar het ontwerp aan moet voldoen','2|T|ontwerp|testen|kijken of het werkt','2|T|ontwerp|schets|eerste tekening van je idee','2|T|ontwerp|verbeteren|het ontwerp beter maken na de test',
 '1|T|techniek|schaar|knippen','1|T|techniek|hamer|spijker in hout slaan','1|T|techniek|schroevendraaier|schroef draaien','1|T|techniek|zaag|hout doorzagen','1|T|techniek|lijm|dingen vastplakken',
 '3|T|techniek|sensor|neemt iets waar','3|T|techniek|motor|maakt beweging','3|T|techniek|dynamo|maakt stroom van beweging','3|T|techniek|tandwiel|brengt draaiing over','3|T|techniek|thermostaat|regelt de temperatuur'
].map(x=>{ const d=x.split('|'); return {b:+d[0],dom:d[1],sub:d[2],l:d[3],r:d[4]} });

// ---------- volgorde: 'band|domein|onderdeel|vraag|stap > stap > stap' ----------
const VOLGORDE = [
 '2|M|lichaam|Zet de weg van je eten in de goede volgorde.|mond > slokdarm > maag > dunne darm > dikke darm',
 '3|M|lichaam|Zet de weg van de lucht bij het inademen in de goede volgorde.|neus of mond > luchtpijp > longen > longblaasjes',
 '4|M|lichaam|Zet op volgorde van klein naar groot.|cel > weefsel > orgaan > orgaanstelsel > organisme',
 '3|M|zintuig|Je vangt een bal. Zet in de goede volgorde.|ogen zien de bal > zenuwen geven het door > hersenen beslissen > spieren bewegen je handen',
 '4|M|zintuig|Zet de weg van geluid in je oor in de goede volgorde.|oorschelp > gehoorgang > trommelvlies > gehoorbeentjes > slakkenhuis',
 '1|M|gezond|Zet in de goede volgorde: zo was je je handen.|handen nat maken > zeep erop > goed wrijven > afspoelen > afdrogen',
 '3|M|gezond|Zet in de goede volgorde: zo groeit een mens.|baby > peuter > kind > puber > volwassene',
 '1|D|dier|Zet de vlinder in de goede volgorde.|eitje > rups > pop > vlinder',
 '2|D|dier|Zet de kikker in de goede volgorde.|kikkerdril > kikkervisje > jonge kikker > kikker',
 '2|D|dier|Zet de kip in de goede volgorde.|ei > kuiken > jonge kip > kip',
 '1|D|plant|Zet in de goede volgorde: zo groeit een plant.|zaadje > kiemplantje > plantje > plant met bloem',
 '3|D|plant|Zet in de goede volgorde: van bloem tot nieuwe plant.|bestuiving > bevruchting > zaad in een vrucht > ontkieming',
 '1|D|samen|Zet de voedselketen in de goede volgorde.|gras > konijn > vos',
 '2|D|samen|Zet de voedselketen in de goede volgorde.|bladeren > rups > mees > sperwer',
 '3|D|samen|Zet de voedselketen in de goede volgorde.|alg > watervlo > stekelbaars > reiger',
 '1|S|fase|Zet in de goede volgorde: van ijs tot waterdamp.|ijs > water > waterdamp',
 '3|S|reactie|Zout water met zand: zet de stappen om zuiver zout te krijgen in de goede volgorde.|filtreren > het heldere water opvangen > indampen > zoutkristallen over',
 '2|K|energie|Zet de stroomkring van een zaklamp in de goede volgorde.|batterij > draad > schakelaar > lampje > terug naar de batterij',
 '4|K|energie|Zet de energieomzetting in een waterkrachtcentrale in de goede volgorde.|hoogte-energie van water > bewegingsenergie > turbine draait > generator maakt elektrische energie',
 '1|A|weer|Zet de seizoenen in de goede volgorde, te beginnen met de lente.|lente > zomer > herfst > winter',
 '2|A|aarde|Zet de waterkringloop in de goede volgorde.|water verdampt > waterdamp stijgt op > wolken ontstaan > regen valt > water stroomt naar zee',
 '2|A|heelal|Zet de planeten in volgorde vanaf de zon.|Mercurius > Venus > Aarde > Mars',
 '3|A|heelal|Zet de planeten in volgorde vanaf de zon.|Mars > Jupiter > Saturnus > Uranus > Neptunus',
 '2|T|onderzoek|Zet de stappen van een onderzoek in de goede volgorde.|onderzoeksvraag > verwachting > proef doen > meten en opschrijven > conclusie',
 '4|T|onderzoek|Zet de stappen van een natuurwetenschappelijk onderzoek in de goede volgorde.|onderzoeksvraag > hypothese > werkplan > uitvoeren en meten > resultaten verwerken > conclusie en discussie',
 '2|T|ontwerp|Zet de ontwerpcyclus in de goede volgorde.|probleem > eisen > ideeën > ontwerp maken > testen > verbeteren',
 '1|T|techniek|Zet in de goede volgorde: zo maak je een tosti.|brood pakken > kaas ertussen > in het tostiapparaat > wachten tot hij klaar is'
].map(x=>{ const d=x.split('|'); return {b:+d[0],dom:d[1],sub:d[2],vraag:d[3],delen:d[4].split('>').map(y=>y.trim())} });

// ---------- invullen: 'band|domein|onderdeel|vraag|antwoord|ook goed;ook goed|fout;fout;fout|uitleg' ----------
// invulregel: 'band|domein|onderdeel|vraag|antwoord|ook goed;…|fout;fout;fout|uitleg'
// een fout antwoord als 'tekst § uitleg' geeft eigen uitleg als de leerling precies dat antwoord typt of kiest
function invulRegel(x){ const d=x.split('|'); if(d.length!==8) throw new Error('INVUL: '+x);
  const ofb={}; const fout=d[6].split(';').map(f=>{ const [t,u]=f.split('§').map(y=>y.trim()); if(u) ofb[t]=u; return t });
  return {b:+d[0],dom:d[1],sub:d[2],vraag:d[3],antw:d[4],alt:d[5]?d[5].split(';'):[],fout,uitleg:d[7],ofb:Object.keys(ofb).length?ofb:null} }
const INVUL = [
 '2|M|lichaam|Welk orgaan pompt je bloed rond?|hart|het hart|longen § Met je longen adem je. Het hart pompt het bloed rond.;maag;lever|Je hart is een spier die bloed rondpompt.',
 '2|M|lichaam|Hoe heten alle botten van je lichaam samen?|skelet|het skelet;geraamte|spieren;ribben § Ribben zijn maar een deel. Alle botten samen heten het skelet.;gewricht|Al je botten samen vormen je skelet.',
 '2|M|lichaam|Met welk orgaan adem je?|longen|de longen;long|nieren;hart § Het hart pompt bloed. Ademen doe je met je longen.;maag|In je longen komt zuurstof in je bloed.',
 '2|M|lichaam|Hoe heet de plek waar twee botten kunnen bewegen, zoals je knie?|gewricht|een gewricht|pees § Een pees maakt een spier vast aan een bot. De plek waar botten bewegen is een gewricht.;spier;wervel|Knie, elleboog en schouder zijn gewrichten.',
 '4|M|lichaam|Hoe heet de kleinste levende eenheid van je lichaam?|cel|een cel|atoom § Een atoom leeft niet. De kleinste levende eenheid is de cel.;orgaan;weefsel|Alles wat leeft, bestaat uit cellen.',
 '4|M|lichaam|Welke bloedcellen vervoeren zuurstof?|rode bloedcellen|rode|witte bloedcellen § Witte bloedcellen bestrijden ziektes. Zuurstof vervoeren de rode.;bloedplaatjes;zenuwcellen|Rode bloedcellen bevatten hemoglobine.',
 '4|M|lichaam|In welk deel van de cel ligt het DNA?|celkern|de celkern;kern|celmembraan § Het celmembraan is de rand van de cel. Het DNA ligt in de celkern.;cytoplasma;celwand|De celkern bevat het erfelijk materiaal.',
 '4|M|lichaam|Welke cellen in je bloed zorgen voor een korstje?|bloedplaatjes|plaatjes|rode bloedcellen;witte bloedcellen § Witte bloedcellen ruimen ziekteverwekkers op. Bloedplaatjes maken het korstje.;zenuwcellen|Bloedplaatjes laten bloed stollen.',
 '2|M|zintuig|Met welk zintuig ruik je?|neus|de neus|tong § Met je tong proef je. Ruiken doe je met je neus.;oor;oog|Je neus is je reukzintuig.',
 '2|M|zintuig|Wat verbindt een spier met een bot?|pees|een pees|zenuw § Een zenuw geeft berichten door. Een pees maakt de spier vast aan het bot.;ader;gewricht|Een pees is een stevige band.',
 '2|M|zintuig|Hoe heet een snelle beweging waar je niet over nadenkt?|reflex|een reflex|reactie § Een reactie kan ook bedacht zijn. Zonder nadenken heet het een reflex.;spier;gedachte|Je hand terugtrekken van iets heets is een reflex.',
 '2|M|zintuig|Wat wordt groter in het donker: je pupil of je iris?|pupil|de pupil|iris § De iris is het gekleurde deel. Het gat in het midden, de pupil, wordt groter.;lens;netvlies|De pupil wordt groter zodat er meer licht in je oog valt.',
 '4|M|zintuig|Welk deel van het oog vangt het licht op?|netvlies|het netvlies|lens § De lens maakt het beeld scherp. Het netvlies vangt het licht op.;iris;hoornvlies|Op het netvlies zitten lichtgevoelige cellen.',
 '4|M|zintuig|Wat gaat er trillen als geluid je oor binnenkomt?|trommelvlies|het trommelvlies|slakkenhuis;oorschelp § De oorschelp vangt geluid op, maar trilt niet mee. Het trommelvlies wel.;netvlies|Het trommelvlies geeft de trilling door aan de gehoorbeentjes.',
 '4|M|zintuig|Hoe heet een verandering waarop een zintuig reageert?|prikkel|een prikkel|reflex § Een reflex is wat je doet. De verandering waarop je reageert, heet een prikkel.;signaal;impuls|Licht, geluid en warmte zijn prikkels.',
 '4|M|zintuig|Wat loopt er door je ruggengraat?|ruggenmerg|het ruggenmerg|bloedvat;slokdarm § De slokdarm zit voor je ruggengraat, niet erin. Erdoor loopt het ruggenmerg.;luchtpijp|Het ruggenmerg verbindt je hersenen met je zenuwen.',
 '2|M|gezond|Hoeveel keer per dag poets je je tanden?|2|twee;twee keer;2 keer|1 § Eén keer is te weinig. Poets je tanden twee keer per dag.;3;4|Twee keer per dag poetsen voorkomt gaatjes.',
 '2|M|gezond|Welke stof in tandpasta maakt je tanden sterker?|fluoride|fluor|suiker;zout;kalk § Kalk zit niet in tandpasta om je tanden te beschermen. Fluoride wel.|Fluoride helpt tegen gaatjes.',
 '2|M|gezond|Hoe heet het hulpmiddel om gezond te eten, met vijf vakken?|Schijf van Vijf|de Schijf van Vijf;schijf van 5|voedselpiramide § Een voedselpiramide gaat over een voedselketen. Voor gezond eten is er de Schijf van Vijf.;eetkaart;vijfhoek|De Schijf van Vijf laat zien wat gezond is.',
 '2|M|gezond|Hoeveel uur per dag moeten kinderen minstens bewegen?|1|een;één;1 uur;een uur|2 § Twee uur is goed, maar het minimum is één uur per dag.;3;5|De beweegrichtlijn is minstens een uur per dag.',
 '4|M|gezond|Welk hormoon regelt de hoeveelheid suiker in je bloed?|insuline|de insuline|adrenaline § Adrenaline maakt je klaar voor actie. Insuline regelt je bloedsuiker.;testosteron;groeihormoon|Insuline komt uit de alvleesklier.',
 '4|M|gezond|Welke medicijnen werken tegen bacteriën, maar niet tegen virussen?|antibiotica|antibioticum|vaccins § Een vaccin voorkomt een ziekte, maar doodt geen bacteriën. Dat doen antibiotica.;vitamines;paracetamol|Antibiotica doden bacteriën.',
 '4|M|gezond|Welk hormoon maakt je hart sneller kloppen bij schrik?|adrenaline|de adrenaline|insuline § Insuline regelt je bloedsuiker. Bij schrik maakt je lichaam adrenaline.;melatonine;oestrogeen|Adrenaline maakt je klaar voor actie.',
 '4|M|gezond|Wat maakt je afweer om ziekteverwekkers onschadelijk te maken?|antistoffen|antilichamen|antibiotica § Antibiotica zijn medicijnen. Je afweer maakt zelf antistoffen.;hormonen;enzymen|Witte bloedcellen maken antistoffen.',
 '2|D|dier|Hoe heet een jong paard?|veulen|een veulen|kalf § Een kalf is een jonge koe. Een jong paard heet een veulen.;lam;big|Een jong paard is een veulen.',
 '2|D|dier|Hoe heet een rups als hij zich heeft ingepakt?|pop|een pop|cocon § Een cocon is het omhulsel, maar de rups zelf heet dan een pop.;larve;eitje|In de pop verandert de rups in een vlinder.',
 '2|D|dier|Hoeveel poten heeft een insect?|6|zes|8 § Acht poten heeft een spin. Een insect heeft er zes.;4;10|Insecten hebben zes poten.',
 '2|D|dier|Waarmee ademt een vis?|kieuwen|met kieuwen|longen § Een vis heeft geen longen. Hij ademt met kieuwen.;vinnen;schubben|Kieuwen halen zuurstof uit het water.',
 '4|D|dier|Hoe heet de groep dieren met een vochtige huid die in water beginnen, zoals de kikker?|amfibieën|amfibie;amfibieen|reptielen § Reptielen hebben een droge huid met schubben. Kikkers zijn amfibieën.;vissen;zoogdieren|Amfibieën leven eerst in het water.',
 '4|D|dier|Hoe heet gedrag dat een dier niet hoeft te leren?|aangeboren gedrag|aangeboren|aangeleerd gedrag;imitatie;instinct leren § Instinct hoef je juist niet te leren. Dat heet aangeboren gedrag.|Een spin weet vanzelf hoe hij een web maakt.',
 '4|D|dier|Hoe heet een dier dat zelf warmte maakt?|warmbloedig|een warmbloedig dier|koudbloedig;zoogdier § Er zijn meer warmbloedige dieren, zoals vogels. Het woord is warmbloedig.;wisselwarm|Vogels en zoogdieren zijn warmbloedig.',
 '4|D|dier|Wat hebben gewervelde dieren dat ongewervelde niet hebben?|ruggengraat|een ruggengraat;wervels|schelp § Een slak heeft een schelp en is juist ongewerveld. Het gaat om de ruggengraat.;vacht;veren|Gewervelde dieren hebben een ruggengraat.',
 '2|D|plant|Met welk deel neemt een plant water op?|wortels|wortel;de wortels|bladeren § Bladeren vangen licht. Water neemt een plant op met de wortels.;bloem;stengel|Wortels zuigen water uit de grond.',
 '2|D|plant|Wat brengen bijen van bloem naar bloem?|stuifmeel|pollen|nectar § Nectar drinken bijen zelf. Ze brengen stuifmeel van bloem naar bloem.;honing;water|Stuifmeel zorgt voor bestuiving.',
 '2|D|plant|Waarin zitten de zaden van een plant?|vrucht|de vrucht;een vrucht|blad § In een blad wordt voedsel gemaakt. Zaden zitten in de vrucht.;wortel;stengel|In een vrucht zitten zaden.',
 '2|D|plant|Waarom zijn bladeren groen? Door het ...|bladgroen|chlorofyl|water;zonlicht § Zonlicht is nodig, maar de groene kleur komt van het bladgroen.;suiker|Bladgroen vangt licht op.',
 '4|D|plant|Hoe heet het proces waarbij een plant met licht suiker maakt?|fotosynthese|de fotosynthese|verbranding;bestuiving § Bestuiving gaat over stuifmeel. Suiker maken met licht heet fotosynthese.;verdamping|Bij fotosynthese ontstaan glucose en zuurstof.',
 '4|D|plant|Welk gas neemt een plant op voor fotosynthese?|koolstofdioxide|CO2;kooldioxide;co₂|zuurstof § Zuurstof geeft de plant juist af. Hij neemt koolstofdioxide op.;stikstof;waterstof|Planten halen koolstofdioxide uit de lucht.',
 '4|D|plant|Hoe heten de openingen in een blad voor gassen?|huidmondjes|huidmondje|poriën § Poriën heb je in je huid. In een blad heten de openingen huidmondjes.;nerven;haarwortels|Door huidmondjes gaan gassen in en uit.',
 '4|D|plant|Als wat slaat een plant glucose op?|zetmeel|als zetmeel|eiwit;vet;suiker § Glucose is al een suiker. Opgeslagen heet het zetmeel.|Zetmeel is opgeslagen glucose.',
 '2|D|samen|Hoe heet een dier dat alleen planten eet?|planteneter|een planteneter;herbivoor|vleeseter;alleseter § Een alleseter eet ook vlees. Alleen planten: een planteneter.;roofdier|Een koe is een planteneter.',
 '2|D|samen|Hoe heet een dier dat planten en vlees eet?|alleseter|een alleseter;omnivoor|planteneter § Een planteneter eet geen vlees. Planten en vlees: een alleseter.;vleeseter;opruimer|Een varken en een mens zijn alleseters.',
 '2|D|samen|Welke kleine dieren maken de grond luchtig en eten dode bladeren?|regenwormen|wormen;regenworm|mieren;slakken;mollen § Mollen graven gangen, maar eten geen dode bladeren. Regenwormen wel.|Regenwormen zijn opruimers.',
 '2|D|samen|Vul aan: gras, konijn, ...|vos|de vos|koe § Een koe eet gras, geen konijnen. Een vos eet het konijn.;muis;merel|Een vos eet konijnen.',
 '4|D|samen|Hoe heten organismen die dode resten afbreken?|reducenten|reducent;afbrekers|producenten § Producenten maken voedsel. Afbreken doen reducenten.;consumenten;parasieten|Bacteriën en schimmels zijn reducenten.',
 '4|D|samen|Hoe heet een organisme dat ten koste van een ander leeft?|parasiet|een parasiet|symbiont § Een symbiont leeft samen met voordeel voor allebei. Een parasiet doet schade.;reducent;producent|Een teek is een parasiet.',
 '4|D|samen|Hoe heet een verandering in het DNA?|mutatie|een mutatie|selectie;evolutie § Evolutie is verandering over heel veel generaties. Een verandering in het DNA is een mutatie.;bevruchting|Mutaties zorgen voor nieuwe varianten.',
 '4|D|samen|Welke wetenschapper bedacht de evolutietheorie met natuurlijke selectie?|Darwin|Charles Darwin|Linnaeus;Newton;Mendel § Mendel onderzocht erfelijkheid bij erwten. De evolutietheorie is van Darwin.|Darwin beschreef natuurlijke selectie.',
 '2|S|eigen|Van welk materiaal is een raam gemaakt?|glas|van glas|plastic § Sommige ramen zijn van plastic, maar meestal is een raam van glas.;hout;papier|Glas is doorzichtig.',
 '2|S|eigen|Wat trekt een magneet aan: ijzer of hout?|ijzer|ijzer.|hout § Een magneet trekt geen hout aan. Wel ijzer.;plastic;glas|Magneten trekken ijzer aan.',
 '2|S|eigen|Welk materiaal maak je van aardolie?|plastic|kunststof|glas § Glas maak je van zand. Plastic maak je van aardolie.;hout;wol|Plastic wordt van aardolie gemaakt.',
 '2|S|eigen|Hoe heet een materiaal dat warmte of stroom slecht doorlaat?|isolator|een isolator|geleider § Een geleider laat juist veel door. Slecht doorlaten doet een isolator.;magneet;metaal|Plastic en hout zijn isolatoren.',
 '4|S|eigen|Water heeft een dichtheid van ... g/cm³|1|1,0;1 g/cm³;1,0 g/cm³|0;10 § Dat is te veel: 1 cm³ water weegt 1 gram, dus 1 g/cm³.;100|De dichtheid van water is 1,0 g/cm³.',
 '4|S|eigen|Hoe heet een stof die uit één soort atomen bestaat?|element|een element|verbinding § Een verbinding bestaat uit meer soorten atomen. Eén soort is een element.;mengsel;molecuul|Zuurstof en ijzer zijn elementen.',
 '4|S|eigen|Hoe heet een mengsel van metalen, zoals brons?|legering|een legering|oplossing § Een oplossing is iets opgelost in een vloeistof. Metalen mengen heet een legering.;verbinding;element|Brons is koper met tin.',
 '4|S|eigen|Bij welke temperatuur in °C smelt ijs?|0|0 °C;0 graden;nul|100;-10;4 § Bij 4 °C is water het zwaarst. Smelten doet ijs bij 0 °C.|IJs smelt bij 0 °C.',
 '2|S|fase|Hoe heet het als ijs water wordt?|smelten|het smelt;smelt|stollen § Stollen is andersom: van water naar ijs.;verdampen;condenseren|Door warmte wordt ijs vloeibaar.',
 '2|S|fase|Hoe heet het als waterdamp weer water wordt?|condenseren|condensatie|verdampen § Verdampen is andersom: van water naar damp.;smelten;stollen|Op een koude spiegel condenseert waterdamp.',
 '2|S|fase|Bij hoeveel graden Celsius kookt water?|100|100 °C;100 graden;honderd|0;50;37 § 37 graden is je lichaamstemperatuur. Water kookt bij 100 graden.|Water kookt bij 100 °C.',
 '2|S|fase|Hoe heet het als water een gas wordt?|verdampen|verdamping|condenseren § Condenseren is andersom: van damp naar water.;smelten;stollen|De plas verdwijnt doordat het water verdampt.',
 '4|S|fase|Hoe heet het als een vaste stof direct een gas wordt?|sublimeren|sublimatie|smelten;verdampen § Verdampen begint bij een vloeistof. Van vast meteen naar gas heet sublimeren.;condenseren|Droogijs sublimeert.',
 '4|S|fase|Hoe heet een oplossing waarin niets meer kan oplossen?|verzadigd|verzadigde oplossing;een verzadigde oplossing|onverzadigd;geconcentreerd § Geconcentreerd betekent veel opgelost, maar er kan nog meer bij. Vol is verzadigd.;neutraal|Wat je erbij doet, blijft liggen.',
 '4|S|fase|Hoe heet het model met kleine bewegende deeltjes?|deeltjesmodel|het deeltjesmodel|atoommodel § Het atoommodel gaat over wat er in een atoom zit. Bewegende deeltjes: deeltjesmodel.;celmodel;golfmodel|Met het deeltjesmodel verklaar je fasen.',
 '4|S|fase|Wat doen de deeltjes van een stof als je hem verwarmt?|sneller bewegen|ze bewegen sneller;bewegen sneller|groter worden § De deeltjes zelf worden niet groter. Ze gaan sneller bewegen.;stilstaan;verdwijnen|De deeltjes worden niet groter, ze bewegen sneller.',
 '2|S|reactie|Met welke methode haal je zand uit water?|filtreren|filter;een filter|indampen § Indampen gebruik je voor opgeloste stoffen zoals zout. Zand haal je eruit met een filter.;roeren;smelten|Het zand blijft in het filter.',
 '2|S|reactie|Welk gas heeft vuur nodig om te branden?|zuurstof|de zuurstof|stikstof;koolstofdioxide § Koolstofdioxide dooft vuur juist. Vuur heeft zuurstof nodig.;helium|Zonder zuurstof dooft het vuur.',
 '2|S|reactie|Wat ontstaat er als ijzer lang nat wordt?|roest|het roest|kalk;zout;schimmel § Schimmel groeit op eten. Op nat ijzer komt roest.|Roest is een nieuwe stof.',
 '2|S|reactie|Wat blijft er over als hout is verbrand?|as|de as|zand;roet § Roet is zwarte rook. Wat er overblijft, heet as.;water|Na verbranden blijft as over.',
 '4|S|reactie|Met welke methode scheid je alcohol en water?|destilleren|destillatie|filtreren § Alcohol en water gaan samen door een filter. Je scheidt ze door te destilleren.;indampen;bezinken|Ze hebben een verschillend kookpunt.',
 '4|S|reactie|Welk gas ontstaat als azijn en baksoda reageren?|koolstofdioxide|CO2;kooldioxide;co₂|zuurstof § Er ontstaat geen zuurstof. De bruisbellen zijn koolstofdioxide.;waterstof;stikstof|Het bruist door koolstofdioxide.',
 '4|S|reactie|Een vloeistof heeft pH 7. Is dat zuur, neutraal of basisch?|neutraal|neutraal.|zuur § Zuur is onder pH 7. Precies 7 is neutraal.;basisch;zout|pH 7 is neutraal.',
 '4|S|reactie|Hoe heet een reactie waarbij één stof uiteenvalt in meer stoffen?|ontleding|ontledingsreactie;een ontledingsreactie|verbranding § Bij verbranding reageert een stof met zuurstof. Uiteenvallen heet ontleding.;oplossing;menging|Water ontleden geeft waterstof en zuurstof.',
 '2|K|kracht|Welke kracht trekt alles naar de grond?|zwaartekracht|de zwaartekracht|wrijving;magnetisme § Een magneet trekt alleen ijzer aan. Alles wordt naar de grond getrokken door de zwaartekracht.;spierkracht|De aarde trekt alles aan.',
 '2|K|kracht|Welke kracht remt een fiets af?|wrijving|wrijvingskracht;de wrijving|zwaartekracht § Zwaartekracht trekt naar beneden. Afremmen doet de wrijving.;magneetkracht;opwaartse kracht|Remmen werkt door wrijving.',
 '2|K|kracht|Welke magneetpool trekt de noordpool aan?|zuidpool|de zuidpool;zuid|noordpool § Twee noordpolen duwen elkaar weg. De zuidpool trekt aan.;oostpool;westpool|Ongelijke polen trekken elkaar aan.',
 '2|K|kracht|Hoe heet een lange stok waarmee je makkelijker iets optilt?|hefboom|een hefboom|katrol § Een katrol is een wiel met een touw. Een lange stok is een hefboom.;tandwiel;wig|Een hefboom vergroot je kracht.',
 '4|K|kracht|In welke eenheid meet je kracht?|newton|N;Newton|kilogram § Kilogram is de eenheid van massa. Kracht meet je in newton.;joule;pascal|Kracht meet je in newton.',
 '4|K|kracht|In welke eenheid meet je druk?|pascal|Pa;Pascal;N/m²|newton;bar § Bar wordt ook gebruikt, maar de officiële eenheid is pascal.;joule|1 Pa = 1 N per m².',
 '4|K|kracht|Hoe heet het dat een lichaam wil blijven doen wat het deed?|traagheid|de traagheid|zwaartekracht;wrijving;versnelling § Versnelling is sneller gaan. Willen blijven doen wat je deed, heet traagheid.|Daarom draag je een gordel.',
 '4|K|kracht|Hoeveel newton is de zwaartekracht op 1 kg ongeveer?|10|10 N;9,8;9,8 N;10 newton|1 § Op 1 kg werkt ongeveer 10 newton zwaartekracht, niet 1.;100;0,1|Op aarde is dat ongeveer 10 N (9,8 N).',
 '2|K|licht|Wat ontstaat er achter iets dat licht tegenhoudt?|schaduw|een schaduw|spiegel § Een spiegel kaatst licht terug. Achter iets dat licht tegenhoudt, ontstaat schaduw.;regenboog;echo|Een schaduw is een plek waar geen licht komt.',
 '2|K|licht|Hoe heet geluid dat terugkaatst tegen een muur?|echo|een echo|galm § Galm is nagalm in een ruimte. Duidelijk teruggekaatst geluid heet een echo.;trilling;toon|In een lege hal hoor je een echo.',
 '2|K|licht|Wat gaat sneller: licht of geluid?|licht|het licht|geluid § Geluid is veel langzamer. Daarom hoor je de donder na de bliksem.;even snel;wind|Daarom zie je eerst de bliksem.',
 '2|K|licht|Waardoor ontstaat geluid?|trillingen|trilling;door trillingen|licht;warmte;wind § Wind kan geluid meenemen, maar geluid ontstaat door trillingen.|Alle geluid ontstaat door trillingen.',
 '4|K|licht|In welke eenheid meet je de frequentie van geluid?|hertz|Hz;Hertz|decibel § In decibel meet je hoe hard geluid is. De frequentie meet je in hertz.;newton;watt|Frequentie is trillingen per seconde.',
 '4|K|licht|In welke eenheid meet je hoe hard geluid is?|decibel|dB;Decibel|hertz § In hertz meet je de toonhoogte. Hoe hard: decibel.;watt;joule|Boven 80 dB loop je risico op gehoorschade.',
 '4|K|licht|Hoe heet het punt waar een bolle lens lichtstralen samenbrengt?|brandpunt|het brandpunt|focus § Focus is een Engels woord. In het Nederlands heet het het brandpunt.;middelpunt;knooppunt|Daarom kun je met een vergrootglas zonlicht bundelen.',
 '4|K|licht|Hoe heet het als licht van richting verandert bij een overgang van lucht naar water?|breking|lichtbreking;de breking|terugkaatsing § Terugkaatsen doet een spiegel. Van richting veranderen in water is breking.;verstrooiing;buiging|Het rietje in een glas lijkt geknikt.',
 '2|K|energie|Wat heeft een zaklamp nodig om te branden?|batterij|een batterij;batterijen|magneet § Een magneet geeft geen stroom. Een zaklamp heeft een batterij nodig.;water;zand|De batterij geeft de stroom.',
 '2|K|energie|Wat maakt een stroomkring open of dicht?|schakelaar|een schakelaar;knop|lampje § Een lampje gebruikt stroom. Open of dicht maken doet de schakelaar.;batterij;draad|Met een schakelaar zet je iets aan of uit.',
 '2|K|energie|Welke energiebron raakt nooit op: zon of aardgas?|zon|de zon;zonne-energie|aardgas § Aardgas raakt op. De zon blijft schijnen.;steenkool;aardolie|Zon, wind en water zijn duurzaam.',
 '2|K|energie|Wat maakt een windmolen?|stroom|elektriciteit;elektrische energie|wind § Wind laat de windmolen draaien. De molen maakt er stroom van.;warmte;licht|De wieken draaien een generator.',
 '4|K|energie|In welke eenheid meet je spanning?|volt|V;Volt|ampère § In ampère meet je stroomsterkte. Spanning meet je in volt.;watt;ohm|Een batterij heeft bijvoorbeeld 1,5 V.',
 '4|K|energie|In welke eenheid meet je vermogen?|watt|W;Watt|volt;ampère;joule § In joule meet je energie. Vermogen meet je in watt.|Een lamp van 10 W.',
 '4|K|energie|In welke eenheid meet je stroomsterkte?|ampère|A;ampere;Ampère|volt § In volt meet je spanning. Stroomsterkte meet je in ampère.;watt;ohm|Stroomsterkte meet je met een ampèremeter.',
 '4|K|energie|Hoe heet het deel van de energie dat nuttig wordt gebruikt, in procenten?|rendement|het rendement|vermogen § Vermogen is hoeveel energie per seconde. Het nuttige deel heet rendement.;spanning;verbruik|Rendement = nuttig : totaal x 100%.',
 '2|A|weer|Waarmee meet je de temperatuur?|thermometer|een thermometer|barometer § Een barometer meet de luchtdruk. Temperatuur meet je met een thermometer.;regenmeter;windvaan|Een thermometer meet de temperatuur.',
 '2|A|weer|In welk seizoen vallen de bladeren?|herfst|de herfst;najaar|lente § In de lente komen er juist nieuwe blaadjes. Ze vallen in de herfst.;zomer;winter|In de herfst vallen de bladeren.',
 '2|A|weer|Hoe heet het gemiddelde weer over vele jaren?|klimaat|het klimaat|weer § Weer is wat het nu is. Het gemiddelde over vele jaren is klimaat.;seizoen;weerbericht|Nederland heeft een gematigd zeeklimaat.',
 '2|A|weer|Waaruit bestaan wolken?|waterdruppeltjes|water;druppeltjes;kleine waterdruppeltjes|rook § Wolken zijn geen rook. Ze bestaan uit kleine waterdruppeltjes.;stof;lucht|Wolken zijn heel kleine druppeltjes of ijskristallen.',
 '4|A|weer|Hoe heet het effect waarbij gassen warmte bij de aarde vasthouden?|broeikaseffect|het broeikaseffect|ozongat § Het ozongat laat UV-straling door. Warmte vasthouden is het broeikaseffect.;golfstroom;zeeklimaat|Extra broeikasgassen maken de aarde warmer.',
 '4|A|weer|Welk instrument meet de luchtdruk?|barometer|een barometer|thermometer § Een thermometer meet de temperatuur. Luchtdruk meet je met een barometer.;hygrometer;anemometer|Hoge druk betekent vaak mooi weer.',
 '4|A|weer|Welke warme zeestroom maakt onze winters milder?|Golfstroom|de Golfstroom;golfstroom|Humboldtstroom § De Humboldtstroom is koud en ligt bij Zuid-Amerika. Bij ons is het de Golfstroom.;Kuroshio;Labradorstroom|De Golfstroom brengt warm water naar het noorden.',
 '4|A|weer|Welk broeikasgas komt vrij bij het verbranden van aardgas?|koolstofdioxide|CO2;kooldioxide;co₂|zuurstof § Zuurstof wordt juist gebruikt bij verbranden. Er komt koolstofdioxide vrij.;stikstof;helium|Bij verbranding ontstaat CO₂.',
 '2|A|aarde|Hoe heet water dat in de bodem zit?|grondwater|het grondwater|zeewater;regenwater § Regenwater zakt de bodem in. Daar heet het grondwater.;kraanwater|Regen zakt in de bodem.',
 '2|A|aarde|Wat beschermt Nederland tegen de zee?|dijken|een dijk;dijk;de dijken|bomen § Bomen houden de zee niet tegen. Dat doen dijken en duinen.;wegen;sloten|Een groot deel van Nederland ligt onder zeeniveau.',
 '2|A|aarde|Hoe heet het maken van nieuwe dingen van oud materiaal?|recyclen|recycling;hergebruik|verbranden § Bij verbranden is het materiaal weg. Iets nieuws maken van oud is recyclen.;weggooien;storten|Van oud papier maak je nieuw papier.',
 '2|A|aarde|Hoe heet afval dat op straat of in de natuur ligt?|zwerfafval|zwerfvuil|restafval § Restafval gooi je netjes in de bak. Afval dat rondslingert, is zwerfafval.;gft;grofvuil|Zwerfafval komt vaak in de zee terecht.',
 '4|A|aarde|Hoe heet gesmolten gesteente onder de aardkorst?|magma|het magma|lava § Lava is gesmolten gesteente boven de grond. Onder de korst heet het magma.;basalt;graniet|Boven de grond heet het lava.',
 '4|A|aarde|Hoe heet een economie waarin bijna niets afval wordt?|circulaire economie|circulair;kringloopeconomie|lineaire economie § Lineair is juist maken, gebruiken en weggooien. Zonder afval is circulair.;vrije markt;planeconomie|Grondstoffen gaan steeds opnieuw rond.',
 '4|A|aarde|Welk gesteente ontstaat uit samengeperste lagen zand of schelpen?|sedimentgesteente|sediment|stollingsgesteente § Stollingsgesteente ontstaat uit afgekoelde lava of magma. Samengeperste lagen geven sedimentgesteente.;metamorf gesteente;lava|Zandsteen en kalksteen zijn sedimentgesteenten.',
 '4|A|aarde|Hoe heet de oppervlakte aarde die nodig is voor wat iemand gebruikt?|ecologische voetafdruk|voetafdruk|ecosysteem § Een ecosysteem is een gebied met alles wat er leeft. Wat jij gebruikt is je ecologische voetafdruk.;biodiversiteit;klimaatzone|Nederlanders hebben een grote voetafdruk.',
 '2|A|heelal|In hoeveel dagen draait de aarde om de zon?|365|365 dagen;een jaar;1 jaar|24 § In 24 uur draait de aarde om haar eigen as. Om de zon duurt 365 dagen.;30;100|Een jaar duurt ongeveer 365 dagen.',
 '2|A|heelal|Wat is de zon: een ster of een planeet?|ster|een ster|planeet § Een planeet geeft zelf geen licht. De zon wel, dus de zon is een ster.;maan;komeet|De zon is een ster.',
 '2|A|heelal|Hoeveel planeten heeft ons zonnestelsel?|8|acht|9 § Pluto telde vroeger mee, maar is sinds 2006 een dwergplaneet. Het zijn er acht.;7;12|Er zijn acht planeten.',
 '2|A|heelal|Welke planeet is de grootste?|Jupiter|jupiter|Saturnus § Saturnus is de tweede. Jupiter is de grootste planeet.;Aarde;Mars|Jupiter is een gasreus.',
 '4|A|heelal|Hoe heet ons sterrenstelsel?|Melkweg|de Melkweg;melkwegstelsel|Andromeda;zonnestelsel § Het zonnestelsel is alleen de zon met haar planeten. Het sterrenstelsel heet de Melkweg.;Orion|De zon is een van de miljarden sterren in de Melkweg.',
 '4|A|heelal|Hoe heet de afstand die licht in een jaar aflegt?|lichtjaar|een lichtjaar|lichtseconde § Een lichtseconde is wat licht in één seconde aflegt. In een jaar: lichtjaar.;parsec;kilometer|Sterren staan lichtjaren ver weg.',
 '4|A|heelal|Hoe heet het proces waarmee de zon energie maakt?|kernfusie|fusie|kernsplijting § Kernsplijting gebeurt in een kerncentrale. De zon smelt kernen samen: kernfusie.;verbranding;fotosynthese|Waterstof wordt helium.',
 '4|A|heelal|Hoeveel minuten doet zonlicht ongeveer over de reis naar de aarde?|8|8 minuten;acht|1 § Licht is snel, maar de zon is ver weg. Het duurt ongeveer 8 minuten.;60;24|De zon staat 150 miljoen km weg.',
 '2|T|onderzoek|Waarmee meet je hoe zwaar iets is?|weegschaal|een weegschaal|liniaal;thermometer;maatbeker § Met een maatbeker meet je hoeveel vloeistof. Hoe zwaar iets is, meet een weegschaal.|Een weegschaal meet de massa.',
 '2|T|onderzoek|Hoeveel dingen verander je in een eerlijke proef?|1|één;een;1 ding|2 § Bij twee dingen tegelijk weet je niet welke het verschil maakte. Verander er maar één.;3;alles|Je verandert maar één ding.',
 '2|T|onderzoek|Wat schrijf je op als antwoord op je onderzoeksvraag?|conclusie|de conclusie|verwachting § Je verwachting schrijf je vooraf op. Het antwoord achteraf is de conclusie.;meting;vraag|In de conclusie geef je antwoord op de vraag.',
 '2|T|onderzoek|Waarmee kijk je naar kleine diertjes?|loep|een loep;vergrootglas|liniaal;spiegel;bril § Een gewone bril vergroot bijna niet. Met een loep zie je kleine diertjes groot.|Een loep maakt dingen groter.',
 '4|T|onderzoek|Hoe heet een verwachting die je met een proef toetst?|hypothese|een hypothese|conclusie § De conclusie trek je na de proef. Een verwachting vooraf is een hypothese.;variabele;theorie|Bijvoorbeeld: als ... dan ...',
 '4|T|onderzoek|Hoe heet de variabele die je zelf verandert?|onafhankelijke variabele|onafhankelijke;de onafhankelijke variabele|afhankelijke variabele § De afhankelijke variabele meet je. Wat je zelf verandert, is de onafhankelijke.;controlevariabele;constante|De afhankelijke variabele meet je.',
 '4|T|onderzoek|Hoe heet de variabele die je meet?|afhankelijke variabele|afhankelijke;de afhankelijke variabele|onafhankelijke variabele § De onafhankelijke variabele verander je zelf. Wat je meet, is de afhankelijke.;controlevariabele;constante|Die hangt af van wat je verandert.',
 '4|T|onderzoek|Welke grafiek gebruik je om verandering in de tijd te laten zien?|lijngrafiek|een lijngrafiek;lijndiagram|cirkeldiagram;staafdiagram § Een staafdiagram vergelijkt losse dingen. Verandering in de tijd laat een lijngrafiek zien.;tabel|Een lijngrafiek laat verloop zien.',
 '2|T|ontwerp|Hoe heet een eerste proefversie van een ontwerp?|prototype|een prototype|ontwerp § Een ontwerp is het idee. De eerste proefversie heet een prototype.;tekening;product|Met een prototype test je je idee.',
 '2|T|ontwerp|Welke vorm maakt een brug extra stevig?|driehoek|driehoeken;een driehoek|vierkant § Een vierkant kan scheef duwen. Een driehoek houdt zijn vorm.;cirkel;rechthoek|Een driehoek vervormt niet makkelijk.',
 '2|T|ontwerp|Wat doe je na het testen van een ontwerp?|verbeteren|het verbeteren;verbeteren van het ontwerp|weggooien § Weggooien leert je niets. Na het testen ga je verbeteren.;verkopen;niets|Na testen verbeter je.',
 '2|T|ontwerp|Hoe heet de lijst met waar je ontwerp aan moet voldoen?|programma van eisen|eisen;eisenlijst|bouwtekening;handleiding § Een handleiding legt uit hoe je iets gebruikt. De eisen staan in het programma van eisen.;planning|Bijvoorbeeld: de brug moet 1 kg dragen.',
 '4|T|ontwerp|Hoe heet het afstemmen van een ontwerp op het menselijk lichaam?|ergonomie|ergonomisch|economie § Economie gaat over geld en handel. Passen bij je lichaam heet ergonomie.;ecologie;esthetiek|Een goede stoel past bij je rug.',
 '4|T|ontwerp|Hoe heet een kleine nagebouwde versie van een gebouw?|schaalmodel|een schaalmodel;maquette|prototype § Een prototype is een werkende proefversie. Een klein nagebouwd gebouw is een schaalmodel.;bouwtekening;plattegrond|Een schaalmodel van 1 : 100.',
 '4|T|ontwerp|Hoe heet een ontwerp waarvan je onderdelen los kunt vervangen?|modulair|modulair ontwerp;een modulair ontwerp|circulair § Circulair gaat over hergebruik van grondstoffen. Losse, vervangbare onderdelen: modulair.;digitaal;compact|Een losse accu kun je vervangen.',
 '4|T|ontwerp|Hoe heet een tekening met maten waarmee iemand iets kan maken?|technische tekening|een technische tekening;werktekening|schets § Een schets is snel en zonder maten. Met precieze maten: technische tekening.;schilderij;plattegrond|Met maten kan iedereen hetzelfde bouwen.',
 '2|T|techniek|Wat brengt bij een fiets de beweging van de trappers naar het wiel?|ketting|de ketting|bel;zadel;stuur § Met het stuur stuur je. De ketting brengt de beweging naar het wiel.|De ketting loopt over tandwielen.',
 '2|T|techniek|Hoe heet een stappenplan voor een computer?|algoritme|een algoritme|programma § Een programma bevat algoritmes, maar het stappenplan zelf heet een algoritme.;robot;sensor|Een recept is ook een soort algoritme.',
 '2|T|techniek|Wat neemt iets waar, zoals licht of beweging?|sensor|een sensor|motor § Een motor maakt beweging. Waarnemen doet een sensor.;lamp;batterij|Een bewegingssensor zet de lamp aan.',
 '2|T|techniek|Hoe heten wielen met tanden die elkaar laten draaien?|tandwielen|tandwiel|katrollen § Een katrol is een wiel met een touw. Wielen met tanden zijn tandwielen.;wielen;assen|Tandwielen brengen draaiing over.',
 '4|T|techniek|Welk apparaat regelt de verwarming op de goede temperatuur?|thermostaat|de thermostaat|thermometer § Een thermometer meet alleen. De thermostaat zet de verwarming ook aan of uit.;sensor;radiator|Meten, vergelijken en bijsturen.',
 '4|T|techniek|Hoe heet het als de uitvoer gemeten wordt om het systeem bij te sturen?|terugkoppeling|feedback|invoer;verwerking;uitvoer § De uitvoer is wat het systeem doet. Meten en bijsturen heet terugkoppeling.|Een cruisecontrol gebruikt terugkoppeling.',
 '4|T|techniek|Welk apparaat verandert de spanning van wisselstroom?|transformator|een transformator|dynamo § Een dynamo maakt stroom uit beweging. Spanning veranderen doet een transformator.;accu;zekering|Een oplader zet 230 V om naar een lage spanning.',
 '4|T|techniek|Met welke twee cijfers werkt een computer?|0 en 1|1 en 0;nul en een;nul en één|1 en 2;0 en 9 § Wij rekenen met 0 tot en met 9. Een computer gebruikt alleen 0 en 1.;1 en 10|Binair: stroom uit of aan.'
].map(invulRegel);

// materiaal voor een leerdoel op niveau n: eigen band en de band eronder (zoals vragenVoor)
const voorBand = (lijst,dom,sub,n) => { const b=band(n); return lijst.filter(x=>x.dom===dom&&x.sub===sub&&(x.b===b||x.b===b-1)) };

// ===== Rekenen met formules (klas 1–3): dichtheid, snelheid, druk, vermogen en energie =====
// Elke opgave heeft steeds andere getallen. De leerling ziet eerst een uitgewerkt voorbeeld, vult daarna één stap zelf in
// en rekent ten slotte zelf (open antwoord, of meerkeuze met de bekende denkfouten als foute opties).
const RK = x => nl(Math.round(x*100)/100,2);
const varianten = (x,eenheden) => { const s=RK(x), p=s.replace(',','.'); const o=[s,p]; eenheden.forEach(e=>{ o.push(s+' '+e,s+e,p+' '+e) }); return [...new Set(o)].filter(y=>y!==s) };
function rekenLD(def){
  const d=Object.assign({
    vraag:v=>v.vraag,
    antw:v=>RK(v.uit),
    alt:v=>varianten(v.uit,v.eenheden),
    fouten:v=>v.fout.filter(f=>isFinite(f[0])&&Math.abs(f[0]-v.uit)>1e-6).map(f=>[RK(f[0])+' '+v.eenheden[0],f[1],'formule']),
    opties:v=>{ const s=new Set([RK(v.uit)]); const o=[[RK(v.uit)+' '+v.eenheden[0],true]];
      v.fout.forEach(f=>{ const t=RK(f[0]); if(isFinite(f[0])&&f[0]>0&&!s.has(t)&&o.length<4){ s.add(t); o.push([t+' '+v.eenheden[0],false,f[1],'formule']) } });
      let k=2; while(o.length<4){ const t=RK(v.uit*k); if(!s.has(t)){ s.add(t); o.push([t+' '+v.eenheden[0],false,'Reken de formule nog eens na.','formule']) } k+=1 } return o },
    stappen:v=>[[`Formule: ${v.formule}`,null],[`Invullen: ${v.invul}`,null],[`Uitrekenen: ${v.invul} = `,RK(v.uit)],[`Antwoord: ${RK(v.uit)} ${v.eenheden[0]}`,null]],
    waarom:v=>({vraag:v.waaromVraag,opties:v.waaromOpties}),
    goedUitleg:v=>`${v.formule}. ${v.invul} = ${RK(v.uit)} ${v.eenheden[0]}.`
  },def);
  return L(d);
}
const STOF_D = [['water',1.0],['aluminium',2.7],['ijzer',7.9],['koper',8.9],['ijs',0.92],['eikenhout',0.75],['glas',2.5],['goud',19.3],['olie',0.9],['zilver',10.5]];
for(let n=9;n<=12;n++){
  rekenLD({id:`S${n}.rk-dichtheid`,niv:n,dom:'S',sub:'eigen',naam:'Rekenen met dichtheid',
    uitleg:'Dichtheid = massa : volume (ρ = m : V). Met massa in gram en volume in cm³ krijg je g/cm³. Is de dichtheid kleiner dan die van water (1,0 g/cm³), dan drijft de stof.',
    gen:r=>{ const [stof,rho]=r.pick(STOF_D); const V=r.pick([10,20,25,40,50,80,100,125,200]); const m=Math.round(rho*V*100)/100;
      const soort=n>=11?r.pick(['rho','m','V']):'rho';
      if(soort==='m') return {uit:m,eenheden:['g','gram'],vraag:`Een blokje ${stof} heeft een volume van <b>${V} cm³</b>. De dichtheid van ${stof} is <b>${RK(rho)} g/cm³</b>. Wat is de massa?`,
        formule:'m = ρ x V',invul:`${RK(rho)} x ${V}`,fout:[[rho/V,'Je deelde. Massa = dichtheid x volume.'],[V/rho,'Je deelde het volume door de dichtheid. Vermenigvuldig.'],[rho+V,'Je telde op. Vermenigvuldig.']],
        waaromVraag:'Waarom vermenigvuldig je hier?',waaromOpties:['Uit ρ = m : V volgt m = ρ x V','Omdat de massa altijd groter is','Omdat je altijd vermenigvuldigt']};
      if(soort==='V') return {uit:V,eenheden:['cm³','cm3'],vraag:`Een voorwerp van ${stof} heeft een massa van <b>${RK(m)} g</b>. De dichtheid van ${stof} is <b>${RK(rho)} g/cm³</b>. Wat is het volume?`,
        formule:'V = m : ρ',invul:`${RK(m)} : ${RK(rho)}`,fout:[[m*rho,'Je vermenigvuldigde. Volume = massa : dichtheid.'],[rho/m,'Je deelde de dichtheid door de massa. Andersom.'],[m-rho,'Je trok af. Deel de massa door de dichtheid.']],
        waaromVraag:'Waarom deel je de massa door de dichtheid?',waaromOpties:['Uit ρ = m : V volgt V = m : ρ','Omdat volume altijd kleiner is','Omdat delen sneller is']};
      return {uit:rho,eenheden:['g/cm³','g/cm3'],vraag:`Een blokje heeft een massa van <b>${RK(m)} g</b> en een volume van <b>${V} cm³</b>. Wat is de dichtheid?`,
        formule:'ρ = m : V',invul:`${RK(m)} : ${V}`,fout:[[V/m,'Je deelde het volume door de massa. Het is massa : volume.'],[m*V,'Je vermenigvuldigde. Dichtheid = massa : volume.'],[m-V,'Je trok af. Deel de massa door het volume.']],
        waaromVraag:'Waarom deel je de massa door het volume?',waaromOpties:['Dichtheid is de massa per cm³','Omdat de massa groter is','Omdat je altijd deelt']} } });
  rekenLD({id:`K${n}.rk-snelheid`,niv:n,dom:'K',sub:'kracht',naam:'Rekenen met snelheid',
    uitleg:'Gemiddelde snelheid = afstand : tijd (v = s : t). Afstand in km en tijd in uur geeft km/h; meter en seconde geeft m/s.',
    gen:r=>{ const t=r.pick([0.5,1.5,2,2.5,3,4]); const v=r.pick([12,15,20,40,60,80,90,100,120]); const s=v*t; const wie=v<=20?'Een fietser':v<=40?'Een scooter':r.pick(['Een auto','Een trein']);   // voertuig past bij de snelheid
      if(n>=11&&r.ja(.4)) return {uit:s,eenheden:['km','kilometer'],vraag:`${wie} rijdt <b>${RK(t)} uur</b> met een gemiddelde snelheid van <b>${v} km/h</b>. Hoeveel kilometer legt hij af?`,
        formule:'s = v x t',invul:`${v} x ${RK(t)}`,fout:[[v/t,'Je deelde. Afstand = snelheid x tijd.'],[v+t,'Je telde op. Vermenigvuldig.'],[t/v,'Je deelde de tijd door de snelheid.']],
        waaromVraag:'Waarom vermenigvuldig je de snelheid met de tijd?',waaromOpties:['Elk uur leg je v kilometer af','Omdat afstand altijd groot is','Omdat je altijd vermenigvuldigt']};
      return {uit:v,eenheden:['km/h','km/u'],vraag:`${wie} legt <b>${RK(s)} km</b> af in <b>${RK(t)} uur</b>. Wat is de gemiddelde snelheid?`,
        formule:'v = s : t',invul:`${RK(s)} : ${RK(t)}`,fout:[[t/s,'Je deelde de tijd door de afstand. Het is afstand : tijd.'],[s*t,'Je vermenigvuldigde. Snelheid = afstand : tijd.'],[s-t,'Je trok af. Deel de afstand door de tijd.']],
        waaromVraag:'Waarom deel je de afstand door de tijd?',waaromOpties:['Snelheid is de afstand per uur','Omdat de afstand groter is','Omdat dat korter is']} } });
  rekenLD({id:`K${n}.rk-energie`,niv:n,dom:'K',sub:'energie',naam:'Rekenen met vermogen en energie',
    uitleg:'Energie = vermogen x tijd (E = P x t). Met kilowatt en uur krijg je kilowattuur (kWh). Vermogen = spanning x stroomsterkte (P = U x I), in watt.',
    gen:r=>{ if(r.ja()){ const U=r.pick([6,12,230]); const I=r.pick([0.5,2,4,5,10]); const P=U*I;
        return {uit:P,eenheden:['W','watt'],vraag:`Een apparaat werkt op <b>${U} V</b> en er loopt een stroom van <b>${RK(I)} A</b>. Wat is het vermogen?`,
          formule:'P = U x I',invul:`${U} x ${RK(I)}`,fout:[[U/I,'Je deelde. Vermogen = spanning x stroomsterkte.'],[U+I,'Je telde op. Vermenigvuldig.'],[I/U,'Je deelde de stroom door de spanning.']],
          waaromVraag:'Welke formule hoort bij vermogen?',waaromOpties:['P = U x I','P = U : I','P = I : U']} }
      const P=r.pick([0.1,0.5,1,1.5,2,2.5]); const t=r.pick([2,3,4,5,8,10]); const app=r.pick(['Een waterkoker','Een kachel','Een laptop','Een wasmachine']);
      return {uit:P*t,eenheden:['kWh','kilowattuur'],vraag:`${app} met een vermogen van <b>${RK(P)} kW</b> staat <b>${t} uur</b> aan. Hoeveel energie gebruikt hij?`,
        formule:'E = P x t',invul:`${RK(P)} x ${t}`,fout:[[P/t,'Je deelde. Energie = vermogen x tijd.'],[t/P,'Je deelde de tijd door het vermogen.'],[P+t,'Je telde op. Vermenigvuldig.']],
        waaromVraag:'Waarom vermenigvuldig je vermogen en tijd?',waaromOpties:['Elk uur gebruikt het apparaat P kilowattuur','Omdat energie altijd groot is','Omdat watt en uur hetzelfde zijn']} } });
  if(n>=10) rekenLD({id:`K${n}.rk-druk`,niv:n,dom:'K',sub:'kracht',naam:'Rekenen met druk',
    uitleg:'Druk = kracht : oppervlakte (p = F : A). Met newton en m² krijg je pascal (Pa); met N en cm² krijg je N/cm².',
    gen:r=>{ const A=r.pick([2,4,5,10,20,25,50]); const p=r.pick([2,3,5,8,10,12,20]); const F=p*A; const wat=r.pick(['Een kist','Een tafelpoot','Een schoen','Een blok']);
      return {uit:p,eenheden:['N/cm²','N/cm2'],vraag:`${wat} drukt met een kracht van <b>${F} N</b> op een oppervlakte van <b>${A} cm²</b>. Wat is de druk?`,
        formule:'p = F : A',invul:`${F} : ${A}`,fout:[[F*A,'Je vermenigvuldigde. Druk = kracht : oppervlakte.'],[A/F,'Je deelde de oppervlakte door de kracht.'],[F-A,'Je trok af. Deel de kracht door de oppervlakte.']],
        waaromVraag:'Waarom wordt de druk groter als de oppervlakte kleiner wordt?',waaromOpties:['Dezelfde kracht komt op minder cm² terecht','Omdat de kracht groter wordt','Omdat oppervlakte en druk hetzelfde zijn']} } });
}

// ===== Verdieping Mens en gezondheid (10-12-2026): uitleg vooraf, meer vragen per band en meer vraagvormen =====
// Elk onderdeel heeft per band nu minstens tien meerkeuzevragen, en vanaf groep 5 genoeg invulvragen, koppelparen en
// volgordevragen, zodat een leerling niet steeds dezelfde vraag krijgt en niet steeds meerkeuze.

// ---------- uitleg vooraf (zie intro.js) ----------
intro('M','lichaam',1,'Je lichaam is net een slimme machine. Binnenin zitten organen. Elk orgaan heeft een eigen taak. | Je hart pompt bloed rond. Met je longen adem je. Je maag maakt je eten klein. Met je hersenen denk je. | Je botten zorgen dat je stevig staat.',
  'hart = pompt bloed door je lichaam; longen = daarmee adem je; maag = daar gaat je eten heen; hersenen = daarmee denk je; botten = geven je stevigheid');
intro('M','lichaam',2,'Al je botten samen heten je skelet. Je skelet geeft steun, beschermt je organen en helpt je bewegen. Waar twee botten beweeglijk aan elkaar zitten, zit een gewricht. | Spieren trekken aan je botten. Zo kun je bewegen. | Je organen werken samen: je longen halen zuurstof binnen, je hart pompt bloed rond en je nieren maken je bloed schoon.',
  'skelet = alle botten samen; gewricht = plek waar botten kunnen bewegen, zoals je knie; spier = trekt aan een bot; ribbenkast = beschermt je hart en longen; nieren = maken urine van afvalstoffen');
intro('M','lichaam',3,'Je organen werken samen in orgaanstelsels. Het verteringsstelsel maakt van je eten kleine voedingsstoffen. In de dunne darm gaan die je bloed in. | Je bloed vervoert zuurstof, voedingsstoffen en afvalstoffen. Je hart pompt het rond door slagaders en aders. | In je longblaasjes gaat zuurstof je bloed in en koolstofdioxide gaat eruit.',
  'vertering = eten klein maken tot voedingsstoffen; dunne darm = daar gaan voedingsstoffen je bloed in; slagader = bloedvat van het hart af; ader = bloedvat naar het hart toe; longblaasjes = daar wisselen zuurstof en koolstofdioxide');
intro('M','lichaam',4,'Alles wat leeft, bestaat uit cellen. Cellen met dezelfde taak vormen een weefsel, weefsels vormen een orgaan en organen samen een orgaanstelsel. | In de celkern ligt het DNA. Om de cel zit een celmembraan; een plantencel heeft daarbuiten ook nog een celwand. | Je bloed bestaat uit bloedplasma met rode bloedcellen, witte bloedcellen en bloedplaatjes. Enzymen helpen bij de vertering.',
  'cel = kleinste levende eenheid; weefsel = groep cellen met dezelfde taak; celkern = bevat het DNA; enzym = eiwit dat een stof sneller laat reageren, bijvoorbeeld bij vertering; bloedplasma = vloeibaar deel van je bloed');
intro('M','zintuig',1,'Je hebt zintuigen. Daarmee merk je wat er om je heen gebeurt. | Met je ogen zie je, met je oren hoor je, met je neus ruik je, met je tong proef je en met je huid voel je. | Pas goed op je zintuigen. Kijk nooit in de zon en zet muziek niet te hard.',
  'zintuig = deel van je lichaam waarmee je iets merkt; ogen = zien; oren = horen; neus = ruiken; tong = proeven; huid = voelen');
intro('M','zintuig',2,'Je zintuigen sturen berichten via je zenuwen naar je hersenen. Je hersenen beslissen wat je doet en sturen je spieren aan. | Soms beweeg je heel snel zonder na te denken, bijvoorbeeld als je iets heets aanraakt. Dat is een reflex. | Spieren kunnen alleen trekken. Daarom werken ze in paren: de ene buigt je arm, de andere strekt hem.',
  'zenuw = geeft berichten door; reflex = snelle beweging zonder nadenken; pupil = gaatje in je oog dat groter en kleiner wordt; pees = maakt een spier vast aan een bot');
intro('M','zintuig',3,'In je oog vangt het netvlies het licht op. In je oor gaat het trommelvlies trillen door geluid. Zo maken je zintuigen van licht en geluid een signaal voor je hersenen. | Je hersenen en je ruggenmerg vormen samen het centrale zenuwstelsel. | In je binnenoor zit ook je evenwichtsorgaan. Daardoor val je niet om.',
  'netvlies = vangt licht op in je oog; trommelvlies = trilt mee met geluid; ruggenmerg = zenuwbaan door je ruggengraat; evenwichtsorgaan = helpt je rechtop te blijven');
intro('M','zintuig',4,'Een zintuig reageert op een prikkel: licht, geluid, druk, warmte of een stof. Zintuigcellen zetten de prikkel om in een elektrisch signaal dat zenuwcellen doorgeven. | Bij een reflex gaat het signaal via het ruggenmerg direct terug naar de spier. Bij een bewuste beweging beslissen eerst je grote hersenen. | De ooglens wordt boller als je dichtbij kijkt. Bij bijziendheid of verziendheid helpt een bril met een passende lens.',
  'prikkel = verandering waarop een zintuig reageert; zintuigcel = cel die een prikkel opvangt; zenuwcel = geeft een elektrisch signaal door; ooglens = breekt het licht op je netvlies; bijziend = ver weg wazig zien');
intro('M','gezond',1,'Gezond leven betekent goed voor je lichaam zorgen. | Eet gevarieerd, drink vooral water en beweeg elke dag. Slaap genoeg, dan groei je en kun je goed leren. | Was je handen na de wc en voor het eten, en poets twee keer per dag je tanden.',
  'gezond = goed voor je lichaam; bewegen = rennen, spelen, fietsen; hygiëne = schoon houden, zoals handen wassen');
intro('M','gezond',2,'De Schijf van Vijf helpt je om gezond en gevarieerd te eten. Je lichaam heeft eiwitten nodig om te groeien, en koolhydraten en vetten als brandstof. | Bacteriën en virussen kunnen je ziek maken. Ze verspreiden zich bijvoorbeeld via hoesten, niezen en vieze handen. | Kinderen moeten minstens een uur per dag bewegen.',
  'Schijf van Vijf = hulpmiddel om gezond te eten; eiwitten = bouwstof om te groeien; bacterie = heel klein levend wezentje, soms maakt het je ziek; virus = ziekteverwekker, zoals bij griep');
intro('M','gezond',3,'In de puberteit verandert je lichaam van kind naar volwassene. Hormonen zorgen daarvoor. | Je afweer beschermt je tegen ziekteverwekkers. Een vaccinatie leert je afweer een ziekte herkennen. Antibiotica helpen tegen bacteriën, niet tegen virussen. | Weet wat je doet bij een ongeluk: bij levensgevaar bel je 112. Jouw lichaam is van jou: jij mag nee zeggen.',
  'puberteit = tijd waarin je lichaam volwassen wordt; hormoon = boodschapper in je bloed; vaccinatie = prik die je afweer traint; antibiotica = medicijn tegen bacteriën; 112 = alarmnummer bij levensgevaar');
intro('M','gezond',4,'Hormonen regelen veel in je lichaam: insuline regelt de suiker in je bloed, adrenaline maakt je klaar voor actie. | Je afweer maakt antistoffen tegen ziekteverwekkers. | Gezond leven gaat ook over je energiebalans, over de gevolgen van alcohol, roken en drugs, en over gezonde relaties en seksualiteit: toestemming, grenzen en veilig vrijen.',
  'insuline = hormoon dat de bloedsuiker regelt; antistof = eiwit van je afweer dat een ziekteverwekker onschadelijk maakt; energiebalans = evenveel energie opnemen als verbruiken; toestemming = duidelijk en vrijwillig ja zeggen; soa = seksueel overdraagbare aandoening');

// ---------- meer meerkeuzevragen ----------
vragen('M',[
 // bouw van je lichaam
 '1|lichaam|Wat voel je kloppen als je je hand op je borst legt?|Je hart|Je maag|Je longen § Je longen voel je niet kloppen, die gaan op en neer als je ademt. Kloppen doet je hart.|Je botten|Je hart klopt de hele dag. Dat voel je in je borst.',
 '1|lichaam|Waar zitten je ribben?|Om je borst|In je hoofd § In je hoofd zit je schedel. Je ribben zitten om je borst.|In je voet|In je hand|Je ribben liggen als een kooi om je hart en longen.',
 '1|lichaam|Wat gebeurt er met je borst als je diep inademt?|Hij wordt groter|Hij wordt kleiner § Bij inademen komt er lucht in je longen. Je borst wordt dan juist groter.|Er gebeurt niets|Hij wordt koud|Je longen vullen zich met lucht. Daardoor wordt je borst groter.',
 '1|lichaam|Waarom gaat je hart sneller kloppen als je rent?|Je spieren hebben meer bloed nodig|Je hoofd wordt moe van het rennen|Je maag is leeg en wil eten|Je longen hebben minder lucht nodig § Bij rennen hebben je spieren juist meer zuurstof nodig, dus ook meer lucht.|Bij rennen werken je spieren hard. Je hart pompt dan sneller bloed naar ze toe.',
 '1|lichaam|Wat zit er in je mond om eten klein te maken?|Je tanden|Je oren|Je longen|Je nagels § Nagels zitten aan je vingers en tenen. In je mond zitten je tanden.|Met je tanden kauw je je eten klein.',
 '2|lichaam|Waar zit je grootste bot?|In je bovenbeen|In je duim § Je duim heeft juist kleine botjes. Je grootste bot is je dijbeen, in je bovenbeen.|In je oor|In je ruggengraat § Je ruggengraat is lang, maar hij bestaat uit veel kleine botjes. Het bovenbeen is het grootst.|Je dijbeen in je bovenbeen is het langste en sterkste bot van je lichaam.',
 '2|lichaam|Wat gebeurt er met lucht die je inademt?|Zuurstof gaat in je bloed|Hij gaat naar je maag § Lucht gaat naar je longen, niet naar je maag. Daar gaat zuurstof in je bloed.|Hij blijft in je hart § Lucht gaat niet naar je hart. In je longen gaat zuurstof in je bloed, en je bloed gaat naar je hart.|Hij wordt water|In je longen gaat zuurstof uit de lucht over in je bloed.',
 '2|lichaam|Waarom heb je een schedel van bot en niet van spieren?|Bot is hard en beschermt je hersenen|Bot kan trekken en je hoofd bewegen § Trekken en bewegen doen spieren, niet botten. Bot is hard en beschermt.|Bot verteert eten voor je hersenen § Botten verteren geen eten. Een harde schedel beschermt je hersenen.|Bot maakt het bloed in je hoofd schoon|Je schedel is een harde helm om je hersenen.',
 '2|lichaam|Wat gebeurt er met eten in je maag?|Het wordt met maagsap fijngemaakt|Het gaat meteen naar je longen § Eten gaat via je slokdarm naar je maag. Lucht gaat naar je longen.|Het wordt zuurstof § Eten wordt geen zuurstof. In je maag maakt maagsap het eten fijn.|Het wordt bot|In je maag mengt eten met maagsap. Zo wordt het kleiner gemaakt.',
 '2|lichaam|Welk orgaan is het grootste van je lichaam?|Je huid|Je hart § Je hart is ongeveer zo groot als je vuist. Je huid bedekt je hele lichaam.|Je maag § Je maag is maar zo groot als een vuist. Je huid bedekt je hele lichaam en is veel groter.|Je neus|Je huid bedekt je hele lichaam en beschermt je. Het is je grootste orgaan.',
 '3|lichaam|Wat doet je dikke darm vooral?|Water uit de etensresten opnemen|Zuurstof uit de lucht opnemen § Zuurstof opnemen doen je longen. De dikke darm haalt water uit de etensresten.|Het bloed door je lichaam pompen|Gal maken om vet te verteren § Gal maakt je lever. Je dikke darm haalt water uit de resten.|In de dikke darm wordt water teruggehaald. De rest verlaat je lichaam als ontlasting.',
 '3|lichaam|Waarom is je hartspier nooit moe?|Hij is gemaakt om de hele dag door te werken|Hij rust elke nacht helemaal uit als je slaapt § Je hart klopt ook als je slaapt. Het rust nooit helemaal uit.|Hij werkt alleen als je beweegt of sport § Je hart werkt ook als je stilzit of slaapt. Het is gemaakt om altijd door te gaan.|Hij is geen spier, maar een soort pomp van bot|Je hartspier werkt je hele leven lang zonder te stoppen.',
 '3|lichaam|Wat is je pols?|Het kloppen van je bloed in een slagader|Een klein bot in je arm bij je hand § Er is ook een plek die pols heet bij je hand, maar je pols voelen is het kloppen van je bloed.|Een spier in je hand die je vingers buigt § Je pols is geen spier. Het is het kloppen van je bloed dat je voelt in een slagader.|Een zenuw in je vinger die pijn voelt|Bij elke hartslag duwt je hart bloed door je slagaders. Dat voel je als je pols.',
 '3|lichaam|Waar komt het koolstofdioxide vandaan dat je uitademt?|Van je cellen, die energie maken|Uit de lucht die je inademt § De lucht die je inademt, heeft maar heel weinig koolstofdioxide. Je cellen maken het.|Uit je maag § Koolstofdioxide komt niet uit je maag. Het ontstaat in je cellen als ze energie maken.|Uit je botten|Je cellen gebruiken zuurstof om energie te maken. Daarbij ontstaat koolstofdioxide, dat je uitademt.',
 '3|lichaam|Welk orgaanstelsel zorgt voor het vervoer door je lichaam?|De bloedsomloop|Het skelet § Je skelet geeft steun, maar vervoert niets. Je bloedsomloop vervoert stoffen door je lichaam.|Het verteringsstelsel § Het verteringsstelsel breekt eten af. Het vervoer doet je bloed.|De zintuigen|Hart, bloedvaten en bloed samen vormen de bloedsomloop.',
 '4|lichaam|Wat is een orgaanstelsel?|Organen die samenwerken voor één taak|Eén cel met een kern en een celwand § Eén cel is veel te klein. Een orgaanstelsel is een groep organen die samenwerken.|Een groep gelijke cellen bij elkaar § Een groep gelijke cellen is een weefsel. Een orgaanstelsel zijn organen samen.|Een klein deeltje binnen in een cel|Bijvoorbeeld het verteringsstelsel: mond, maag, darmen, lever en alvleesklier werken samen.',
 '4|lichaam|Wat doen mitochondriën in een cel?|Ze maken energie vrij uit voedingsstoffen|Ze bewaren het DNA van de cel § Het DNA zit in de celkern. Mitochondriën maken energie vrij.|Ze vormen de stevige celwand § Een celwand hebben alleen plantencellen, en die maken mitochondriën niet. Ze maken energie vrij.|Ze maken nieuwe rode bloedcellen aan|Mitochondriën zijn de energiecentrales van de cel.',
 '4|lichaam|Waarom heeft de dunne darm darmvlokken?|Ze maken het oppervlak groot, zodat meer voedingsstoffen worden opgenomen|Ze persen het eten fijn, zodat het makkelijker door de darm kan schuiven § Fijnpersen doen de spieren in de darmwand. Darmvlokken maken het oppervlak groot.|Ze maken maagsap dat het eten in kleine stukjes knipt § Maagsap komt uit je maag. Darmvlokken maken het oppervlak groot om voedingsstoffen op te nemen.|Ze houden water tegen, zodat je darmen niet uitdrogen|Door de vlokken is het oppervlak van de dunne darm heel groot.',
 '4|lichaam|Welk bloedvat heeft de dikste, stevigste wand?|Een slagader|Een ader § Een ader heeft juist een dunnere wand. De slagader moet de hoge druk van het hart opvangen.|Een haarvat § Een haarvat heeft juist een heel dunne wand, zodat stoffen erdoor kunnen. Een slagader is het stevigst.|Ze zijn allemaal gelijk|In een slagader staat het bloed onder hoge druk. Daarom is de wand dik en stevig.',
 '4|lichaam|Waar vindt de uitwisseling van stoffen tussen bloed en cellen plaats?|In de haarvaten|In de grote slagader § De wand van een slagader is te dik voor uitwisseling. Dat gebeurt in dunne haarvaten.|In het hart § Het hart pompt alleen. De uitwisseling gebeurt in de dunne haarvaten bij de cellen.|In de holle ader|Haarvaten hebben een heel dunne wand. Daar gaan zuurstof en voedingsstoffen naar de cellen.',
 // zintuigen, zenuwen en bewegen
 '1|zintuig|Waarom moet je nooit recht in de zon kijken?|Je ogen kunnen kapotgaan|Je oren gaan ervan piepen|Je wordt er heel moe van § Het gaat niet om moe worden. Fel zonlicht kan je ogen echt beschadigen.|Je neus gaat ervan lopen|Het felle zonlicht kan je ogen beschadigen.',
 '1|zintuig|Je doet je ogen dicht en pakt een knuffel. Welk zintuig gebruik je?|Voelen|Zien § Je ogen zijn dicht, dus je ziet niets. Je voelt de knuffel met je huid.|Horen|Ruiken|Met je huid voel je of iets zacht of hard is.',
 '1|zintuig|{p_citroen}Hoe proeft een citroen?|Zuur|Zoet § Een citroen is niet zoet. Hij is zuur.|Zout|Je proeft niets|Citroen is zuur. Dat proef je met je tong.',
 '1|zintuig|Waarom is heel harde muziek niet goed?|Je oren kunnen beschadigd raken|Je ogen worden er moe van § Harde muziek gaat in je oren, niet in je ogen.|Je tanden kunnen ervan stukgaan|Je neus gaat ervan dicht|Te hard geluid kan je gehoor voor altijd beschadigen.',
 '1|zintuig|Welk zintuig gebruik je om te ruiken of de soep lekker is?|Je neus|Je oren|Je ogen § Met je ogen zie je de soep, maar ruiken doe je met je neus.|Je huid|Met je neus ruik je.',
 '2|zintuig|Je raakt een hete pan aan en trekt meteen je hand terug. Wat is dat?|Een reflex|Een droom § Een droom heb je als je slaapt. Je hand terugtrekken zonder nadenken is een reflex.|Een gewoonte|Een besluit § Bij een besluit denk je eerst na. Een reflex gaat vanzelf en heel snel.|Bij een reflex beweeg je heel snel, nog voordat je erover nadenkt.',
 '2|zintuig|Wat doet je pupil in fel licht?|Hij wordt kleiner|Hij wordt groter § In het donker wordt je pupil groter. In fel licht wordt hij kleiner.|Hij verandert van kleur § Je pupil heeft geen kleur; het is een gaatje. In fel licht wordt hij kleiner.|Hij gaat dicht|Zo komt er minder licht in je oog.',
 '2|zintuig|Waarom draag je een helm op de skateboard?|Om je hoofd en hersenen te beschermen|Om de wind en geluiden beter te horen § Een helm laat je juist minder horen. Hij beschermt je hoofd en hersenen.|Om sneller te kunnen gaan § Een helm maakt je niet sneller. Hij beschermt je hoofd als je valt.|Om beter te kunnen zien|Je hersenen zijn kwetsbaar. Een helm vangt de klap op.',
 '2|zintuig|Wat gebeurt er als je je arm buigt?|De spier aan de voorkant van je bovenarm trekt samen|De spier aan de achterkant van je bovenarm trekt samen § De spier aan de achterkant gebruik je om je arm te strekken. Bij buigen trekt de voorkant samen.|Het bot in je bovenarm wordt een stukje korter|De spier aan de voorkant duwt het bot naar boven § Spieren kunnen alleen trekken, niet duwen. De voorste spier trekt je onderarm omhoog.|Je biceps aan de voorkant trekt samen. Je triceps aan de achterkant ontspant.',
 '2|zintuig|Welke boodschappers brengen berichten van je zintuigen naar je hersenen?|Zenuwen|Botten § Botten geven geen berichten door. Dat doen je zenuwen.|Bloedplaatjes § Bloedplaatjes zorgen dat een wondje dicht gaat. Berichten gaan via zenuwen.|Pezen|Zenuwen zijn als draden die berichten doorgeven.',
 '3|zintuig|Wat is het centrale zenuwstelsel?|Je hersenen en je ruggenmerg|Al je spieren samen § Spieren horen niet bij het zenuwstelsel. Het centrale zenuwstelsel zijn je hersenen en ruggenmerg.|Je ogen, oren en neus § Ogen, oren en neus zijn zintuigen. Het centrale deel zijn hersenen en ruggenmerg.|Je hart en je bloedvaten|Hersenen en ruggenmerg vormen samen het centrale zenuwstelsel.',
 '3|zintuig|Waarom word je duizelig na het ronddraaien?|Je evenwichtsorgaan in je binnenoor raakt in de war|Je ogen worden moe van al het ronddraaien § Ook met je ogen dicht word je duizelig. Het komt door je evenwichtsorgaan.|Je hart klopt te langzaam en je krijgt te weinig bloed § Je hart klopt bij ronddraaien eerder sneller. Je evenwichtsorgaan raakt in de war.|Je spieren worden zwak en kunnen je niet meer dragen|De vloeistof in je evenwichtsorgaan blijft nog even doordraaien.',
 '3|zintuig|Wat gebeurt er in je oog als licht op het netvlies valt?|Zintuigcellen sturen een signaal naar je hersenen|Het licht wordt in je oog omgezet in geluid § Je oog maakt geen geluid. Zintuigcellen in het netvlies sturen een signaal naar je hersenen.|Je pupil wordt groter en je ziet scherper § Je pupil regelt hoeveel licht er binnenkomt. Het netvlies stuurt een signaal naar je hersenen.|Je oog maakt tranen die het licht wegspoelen|Je hersenen maken van dat signaal een beeld.',
 '3|zintuig|Waarom moet je spieren opwarmen voor het sporten?|Warme spieren raken minder snel geblesseerd|Dan worden je botten langer en sterker § Opwarmen maakt je botten niet langer. Warme spieren raken minder snel geblesseerd.|Dan heb je tijdens het sporten geen zuurstof nodig § Je spieren hebben bij sporten juist veel zuurstof nodig. Opwarmen voorkomt blessures.|Dan ga je tijdens het sporten niet zweten|Een warming-up maakt je spieren soepel.',
 '3|zintuig|Welk zintuig waarschuwt je voor bedorven eten?|Je reukzintuig|Je gehoor § Horen helpt niet bij eten. Je ruikt dat eten bedorven is.|Je evenwichtszintuig|Je gezichtsvermogen § Soms zie je schimmel, maar vaak ruik je eerder dat eten bedorven is.|Bedorven eten ruikt vaak vies. Zo weet je dat je het niet moet eten.',
 '4|zintuig|Wat is een motorische zenuwcel?|Een zenuwcel die een signaal naar een spier stuurt|Een zenuwcel die licht opvangt in je oog § Licht opvangen doen zintuigcellen in je oog. Een motorische zenuwcel stuurt een signaal naar een spier.|Een cel in je bloed die zuurstof vervoert|Een zenuwcel die een signaal van je huid naar je hersenen stuurt § Dat is een gevoelszenuwcel. Een motorische stuurt signalen naar een spier.|Motorische zenuwcellen brengen het bevel van hersenen of ruggenmerg naar je spieren.',
 '4|zintuig|Wat doet je iris?|Hij regelt hoe groot je pupil is|Hij vangt het licht op achterin je oog § Licht opvangen doet het netvlies. De iris regelt de pupil.|Hij breekt het licht zodat je scherp ziet § Licht breken doen het hoornvlies en de lens. De iris regelt hoe groot je pupil is.|Hij maakt tranen om je oog nat te houden|De iris is het gekleurde deel van je oog. Hij maakt de pupil groter of kleiner.',
 '4|zintuig|Een verziende ziet dichtbij wazig. Wat helpt?|Een bril met bolle (positieve) lenzen|Een bril met holle (negatieve) lenzen § Holle lenzen zijn voor bijzienden, die ver weg wazig zien.|Een zonnebril § Een zonnebril maakt het donkerder, niet scherper. Verziend helpen bolle lenzen.|Geen bril, alleen rust|Een bolle lens helpt het licht eerder samen te komen op het netvlies.',
 '4|zintuig|Waarom heb je een blinde vlek in je oog?|Daar verlaat de oogzenuw het oog en zitten geen zintuigcellen|Daar is je iris te dik, zodat er geen licht doorheen kan § De iris zit vooraan in je oog, niet bij het netvlies. Bij de blinde vlek gaat de oogzenuw het oog uit.|Daar zit je pupil, en die vangt zelf geen licht op|Daar is je oog beschadigd door te veel fel zonlicht § Iedereen heeft een blinde vlek, ook met gezonde ogen. Daar zit de oogzenuw.|Je hersenen vullen dat stukje vanzelf in, daarom merk je het niet.',
 '4|zintuig|Wat is het verschil tussen een pees en een gewrichtsband?|Een pees verbindt spier en bot, een gewrichtsband verbindt bot en bot|Een pees verbindt bot en bot, een gewrichtsband verbindt spier en bot § Dit is andersom: de pees zit tussen spier en bot.|Ze zijn hetzelfde, het zijn twee woorden voor één ding in je lichaam § Het zijn twee verschillende dingen: een pees verbindt spier en bot, een band verbindt twee botten.|Een pees zit alleen in je hand, een gewrichtsband alleen in je knie|Pezen zitten aan spieren; banden houden een gewricht bij elkaar.',
 // gezond leven en groeien
 '1|gezond|{p_niezen}Wat moet je doen als je moet niezen?|In je elleboog niezen|In je hand niezen en verder spelen § Met een hand vol bacteriën geef je die door aan alles wat je aanraakt.|Naar iemand toe niezen|Niets|Zo verspreid je minder bacteriën en virussen.',
 '1|gezond|{p_petzon}Waarom draag je in de zon een pet en zonnebrandcrème?|Zodat je niet verbrandt|Zodat je sneller kunt rennen § Een pet maakt je niet sneller. Hij beschermt tegen de zon.|Zodat je beter hoort|Zodat je minder honger hebt|De zon kan je huid laten verbranden.',
 '1|gezond|Wat is een goed ontbijt?|Volkorenbrood met kaas en een glas melk|Chips met een groot glas cola erbij|Een zak snoep en een paar koekjes|Helemaal niets, dan heb je meer trek § Zonder ontbijt heb je juist minder energie op school.|Een goed ontbijt geeft je energie voor de hele ochtend.',
 '1|gezond|Waarom groei je vooral als je slaapt?|Je lichaam maakt dan een groeistof aan|Je eet dan heel veel tegelijk § In je slaap eet je niets. Je lichaam maakt dan een groeistof aan.|Je beweegt dan heel veel in bed|Je drinkt dan heel veel water|Tijdens je slaap maakt je lichaam een stof die je laat groeien.',
 '1|gezond|{p_fruit}Waarom was je groente en fruit voor je het eet?|Om vuil en bacteriën eraf te halen|Om het zoeter en lekkerder te maken § Wassen maakt fruit niet zoeter. Het haalt vuil en bacteriën weg.|Om het groter en sappiger te maken|Om het warm te maken voor het eten|Zo eet je geen vuil en bacteriën mee.',
 '2|gezond|Welk eten hoort NIET in de Schijf van Vijf?|Snoep en chips|Volkorenbrood § Volkorenbrood staat juist wel in de Schijf van Vijf. Snoep en chips niet.|Groente|Melk § Melk staat wel in de Schijf van Vijf. Snoep en chips niet.|Snoep en chips staan buiten de Schijf van Vijf. Die eet je maar af en toe.',
 '2|gezond|Waarom is het goed om veel groente en fruit te eten?|Er zitten veel vitamines en vezels in|Er zit veel suiker en vet in § Groente en fruit hebben juist weinig vet. Er zitten vitamines en vezels in.|Er zit veel zout en olie in § In groente en fruit zit weinig zout en olie. Er zitten veel vitamines en vezels in.|Je hoeft dan niet meer te drinken|Vitamines en vezels houden je lichaam gezond.',
 '2|gezond|Waar zitten veel eiwitten in?|Vis, vlees, eieren en bonen|Snoep, koek en chips § Snoep, koek en chips zijn vooral suiker en vet. Eiwitten zitten in vis, vlees, eieren en bonen.|Frisdrank, sap en limonade|Boter, olie en suiker § Boter en olie zijn vooral vet. Eiwit zit in vis, vlees, eieren en bonen.|Eiwitten heb je nodig om te groeien en te herstellen.',
 '2|gezond|Waarom is het slim om te stoppen met gamen voor het slapen?|Het licht van het scherm maakt je wakker|Je wordt er sneller moe en slaperig van § Schermlicht maakt je juist wakker, niet moe.|Je ogen worden groter van het scherm § Je ogen worden niet groter van een scherm. Het licht van het scherm houdt je wakker.|Je slaapt daarna altijd veel langer|Schermlicht maakt het moeilijker om in slaap te vallen.',
 '2|gezond|Wat doet je lichaam als je het warm hebt van het rennen?|Het gaat zweten om af te koelen|Het gaat rillen om op te warmen § Rillen doe je als je het koud hebt. Bij warmte ga je zweten.|Het stopt even met ademen § Je blijft gewoon ademen, zelfs sneller. Je lichaam koelt af door te zweten.|Het wordt vanbinnen kouder|Zweet verdampt op je huid. Daardoor koel je af.',
 '3|gezond|Waarom is een gebroken bot na een paar weken weer heel?|Botcellen maken nieuw bot aan|Het gips groeit vast § Gips houdt het bot alleen stil. Je lichaam maakt zelf nieuw bot.|Spieren worden bot § Spieren veranderen niet in bot. Botcellen maken nieuw bot aan.|Het bot was niet echt gebroken|Bot is levend weefsel en kan zich herstellen.',
 '3|gezond|Hoe kun je een besmetting met bacteriën in een wondje voorkomen?|Het wondje schoonmaken en afdekken|Er een beetje zand op doen § Zand maakt een wondje juist vies, met meer bacteriën. Maak het schoon en dek het af.|Er niets aan doen en het laten zitten § Een vies wondje kan ontsteken. Maak het schoon en dek het af.|Er steeds aan krabben tot het droog is|Een schoon, afgedekt wondje raakt minder snel ontstoken.',
 '3|gezond|Waarom is energiedrank niet goed voor kinderen?|Er zit veel suiker en cafeïne in|Er zitten veel vitamines in § Energiedrank is vooral suiker en cafeïne, en die zijn niet goed voor kinderen.|Het is alleen water § Energiedrank is geen gewoon water. Er zit veel suiker en cafeïne in.|Het maakt je botten sterker|Cafeïne en suiker kunnen je onrustig maken en slecht laten slapen.',
 '3|gezond|Wat verandert er bij meisjes in de puberteit?|Borsten groeien en de menstruatie begint|Ze krijgen een lagere stem en baardgroei § Een lagere stem en baardgroei horen bij jongens in de puberteit.|Er verandert niets § Er verandert juist veel in de puberteit. Bij meisjes groeien de borsten en begint de menstruatie.|Ze worden kleiner|Hormonen zorgen bij meisjes voor deze veranderingen.',
 '3|gezond|Wat verandert er bij jongens in de puberteit?|De stem wordt lager en er groeit haar op het gezicht|Borsten groeien en de menstruatie begint § Groeiende borsten en menstruatie horen bij meisjes in de puberteit.|Er verandert niets aan hun lichaam, alleen hun gedrag § Het lichaam van jongens verandert wel: de stem wordt lager en er komt baardgroei.|Ze worden kleiner en hun stem wordt hoger|Hormonen zorgen bij jongens voor deze veranderingen.',
 '4|gezond|Waarom is roken extra verslavend?|Nicotine zorgt dat je hersenen er steeds meer om vragen|Er zit suiker in, en daar word je verslaafd aan § Er zit geen suiker in sigaretten die je verslaafd maakt. Nicotine doet dat.|Rook smaakt lekker, dus je wilt steeds meer § Rook smaakt de meeste mensen helemaal niet lekker. Nicotine maakt je hersenen verslaafd.|Je longen worden er sterker van, dus je wilt door|Nicotine komt binnen een paar seconden in je hersenen en geeft een prettig gevoel. Je hersenen wennen eraan en willen steeds meer.',
 '4|gezond|Wat is het verschil tussen een bacterie en een virus?|Een bacterie is een cel die zelf kan leven, een virus heeft een gastheercel nodig|Een virus is een cel die zelf kan leven, een bacterie heeft een gastheercel nodig § Dit is andersom: de bacterie is de cel die zelf kan leven.|Een virus is veel groter dan een bacterie en kun je zonder microscoop zien § Het is andersom: een virus is veel kleiner dan een bacterie, je ziet het zelfs niet met een gewone microscoop.|Er is geen verschil, het zijn twee namen voor dezelfde ziekteverwekker|Een virus kan zich alleen vermenigvuldigen in een cel van een ander organisme.',
 '4|gezond|Wat is groepsimmuniteit?|Als genoeg mensen gevaccineerd zijn, kan een ziekte zich moeilijk verspreiden|Als iedereen in een groep tegelijk ziek wordt, is de ziekte daarna weg § Groepsimmuniteit betekent niet dat iedereen ziek wordt. Genoeg mensen zijn gevaccineerd, zodat een ziekte zich moeilijk verspreidt.|Als je één keer gevaccineerd bent, word je nooit meer ziek van iets § Een vaccin beschermt tegen één ziekte, niet tegen alles.|Een groep mensen die samenwoont, heeft samen één gedeelde afweer|Zo worden ook mensen beschermd die zelf niet gevaccineerd kunnen worden.',
 '4|gezond|Waarom kan langdurig te veel suiker eten leiden tot diabetes type 2?|Het lichaam reageert steeds slechter op insuline|Je maakt dan te veel bloed in je botten § Bloed wordt gemaakt in het beenmerg, en suiker verandert daar niets aan. Het gaat om insuline.|Je botten worden zwak door de suiker § Suiker maakt je botten niet zwak. Het lichaam reageert slechter op insuline.|Je longen werken minder goed door de suiker|Bij diabetes type 2 werkt de regeling van de bloedsuiker niet goed meer.',
 '4|gezond|Wat is de eisprong?|Een rijpe eicel komt vrij uit de eierstok|De menstruatie begint en duurt een paar dagen § De menstruatie is iets anders. Bij de eisprong komt een rijpe eicel vrij uit de eierstok.|Een zaadcel wordt gemaakt in de eierstok § Zaadcellen maken de teelballen. De eierstok geeft een eicel af.|De baarmoeder wordt kleiner en leeg|Rond de eisprong kan een meisje of vrouw zwanger worden.'
]);

// ---------- invulvragen (vanaf groep 5) ----------
INVUL.push(...[
 '2|M|lichaam|Hoe heet het harde stuk bot om je hersenen?|schedel|de schedel|ribben § Ribben beschermen je hart en longen. Het bot om je hersenen is de schedel.;wervel;kaak|Je schedel beschermt je hersenen.',
 '2|M|lichaam|Waar komt je eten terecht na de slokdarm?|maag|de maag|longen;darm § Na de maag komt de darm. Direct na de slokdarm komt je eten in de maag.;mond|Via de slokdarm komt je eten in je maag.',
 '3|M|lichaam|In welk deel van de darm gaan de meeste voedingsstoffen je bloed in?|dunne darm|de dunne darm|dikke darm § De dikke darm haalt vooral water terug. Voedingsstoffen gaan in de dunne darm je bloed in.;maag;slokdarm|De dunne darm is lang en heeft een groot oppervlak.',
 '3|M|lichaam|Hoe heet een bloedvat dat bloed van het hart af voert?|slagader|een slagader|ader § Een ader voert bloed naar het hart toe. Van het hart af: slagader.;haarvat;luchtpijp|Slagaders voeren bloed van het hart weg.',
 '3|M|lichaam|Hoe heet een bloedvat dat bloed naar het hart toe voert?|ader|een ader|slagader § Een slagader voert bloed van het hart af. Naar het hart toe: ader.;haarvat;zenuw|Aders voeren bloed terug naar het hart.',
 '3|M|lichaam|Welk gas adem je uit dat je cellen hebben gemaakt?|koolstofdioxide|CO2;kooldioxide|zuurstof § Zuurstof adem je juist in. Je cellen maken koolstofdioxide.;stikstof;waterstof|Je cellen maken koolstofdioxide als ze energie maken.',
 '3|M|lichaam|Hoe heten de kleine blaasjes in je longen waar zuurstof je bloed in gaat?|longblaasjes|longblaasje|luchtpijpen;bronchiën;haarvaten § Haarvaten zitten om de longblaasjes heen, maar de blaasjes zelf heten longblaasjes.|Je hebt honderden miljoenen longblaasjes.',
 '3|M|lichaam|Welk orgaan maakt gal?|lever|de lever|maag § De maag maakt maagsap. Gal komt uit de lever.;nier;milt|Gal helpt bij het verteren van vet.',
 '4|M|lichaam|Hoe heten de dunste bloedvaten, waar stoffen naar de cellen gaan?|haarvaten|haarvat|aders § Aders zijn veel dikker. De dunste bloedvaten heten haarvaten.;slagaders;longblaasjes|Haarvaten hebben een wand van maar één cel dik.',
 '4|M|lichaam|Hoe heet een groep cellen met dezelfde vorm en taak?|weefsel|een weefsel|orgaan § Een orgaan bestaat uit meerdere weefsels. Gelijke cellen samen vormen een weefsel.;orgaanstelsel;celkern|Spierweefsel en zenuwweefsel zijn voorbeelden.',
 '2|M|zintuig|Hoe heet het zwarte gaatje midden in je oog?|pupil|de pupil|iris § De iris is het gekleurde deel. Het zwarte gaatje is de pupil.;lens;netvlies|Door je pupil valt licht je oog in.',
 '2|M|zintuig|Wat brengt berichten van je zintuigen naar je hersenen?|zenuwen|zenuw;de zenuwen|spieren § Spieren laten je bewegen. Berichten gaan via zenuwen.;pezen;botten|Zenuwen werken als draden.',
 '3|M|zintuig|Welk deel van je oor gaat trillen door geluid?|trommelvlies|het trommelvlies|oorschelp § De oorschelp vangt geluid op, maar trilt niet mee. Het trommelvlies wel.;slakkenhuis;gehoorgang|Het trommelvlies geeft de trilling door aan de gehoorbeentjes.',
 '3|M|zintuig|Welk deel van je oog vangt het licht op?|netvlies|het netvlies|iris § De iris regelt hoeveel licht er binnenkomt. Het netvlies vangt het licht op.;pupil;hoornvlies|Op het netvlies zitten zintuigcellen voor licht.',
 '3|M|zintuig|Hoe heet de zenuwbaan die door je ruggengraat loopt?|ruggenmerg|het ruggenmerg|ruggengraat § De ruggengraat zijn de botten. De zenuwbaan erin heet het ruggenmerg.;wervel;zenuw|Het ruggenmerg verbindt je hersenen met de zenuwen in je lichaam.',
 '3|M|zintuig|Welk orgaan in je binnenoor helpt je rechtop te blijven?|evenwichtsorgaan|het evenwichtsorgaan|trommelvlies;slakkenhuis § Het slakkenhuis is voor horen. Rechtop blijven doet het evenwichtsorgaan.;oorschelp|Je evenwichtsorgaan merkt hoe je hoofd beweegt.',
 '3|M|zintuig|Hoe heet het gekleurde deel van je oog?|iris|de iris|pupil § De pupil is het zwarte gaatje. Het gekleurde deel heet de iris.;netvlies;lens|De iris geeft je ogen hun kleur.',
 '3|M|zintuig|Welk orgaan in je hoofd stuurt al je bewegingen aan?|hersenen|de hersenen;brein|ruggenmerg § Het ruggenmerg geeft berichten door, maar de hersenen sturen aan.;hart;longen|Je hersenen krijgen berichten van je zintuigen en sturen je spieren aan.',
 '4|M|zintuig|Welk deel van het oog wordt boller als je dichtbij kijkt?|ooglens|de lens;lens|iris;pupil § De pupil wordt groter of kleiner door licht. Boller worden doet de ooglens.;netvlies|De ooglens verandert van vorm om scherp te zien.',
 '4|M|zintuig|Hoe heet de plek op het netvlies zonder zintuigcellen?|blinde vlek|de blinde vlek|gele vlek § In de gele vlek zie je juist het scherpst. Zonder zintuigcellen: de blinde vlek.;pupil;iris|Daar verlaat de oogzenuw het oog.',
 '2|M|gezond|Welke ziekteverwekker zorgt voor griep: een bacterie of een virus?|virus|een virus|bacterie § Griep komt door een virus. Daarom helpen antibiotica er niet tegen.;schimmel;parasiet|Griep komt door een virus.',
 '2|M|gezond|Wat doet je lichaam om af te koelen als je het warm hebt?|zweten|zweet|rillen § Rillen doe je als je het koud hebt. Bij warmte ga je zweten.;niezen;hoesten|Zweet verdampt en koelt je af.',
 '3|M|gezond|Welk nummer bel je bij levensgevaar?|112|een-een-twee|911 § 911 is het alarmnummer in Amerika. In Nederland bel je 112.;113;999|112 is het alarmnummer in heel Europa.',
 '3|M|gezond|Hoe heet de tijd waarin je lichaam van kind naar volwassene verandert?|puberteit|de puberteit|kleutertijd;volwassenheid § Volwassen ben je daarna. De tijd van veranderen heet puberteit.;ouderdom|In de puberteit zorgen hormonen voor de veranderingen.',
 '3|M|gezond|Welk medicijn helpt tegen bacteriën, maar niet tegen virussen?|antibiotica|antibioticum;een antibioticum|vaccin § Een vaccin voorkomt een ziekte. Bacteriën doden doen antibiotica.;paracetamol;vitamine|Antibiotica werken niet tegen griep of verkoudheid.',
 '3|M|gezond|Hoe heet een prik die je afweer leert een ziekte te herkennen?|vaccinatie|vaccin;inenting|antibioticum § Een antibioticum doodt bacteriën. Je afweer trainen doet een vaccinatie.;pleister;tablet|Door vaccinaties worden veel ziektes zeldzaam.',
 '3|M|gezond|Welke stoffen in je eten zijn vooral een brandstof: eiwitten of koolhydraten?|koolhydraten|koolhydraat|eiwitten § Eiwitten zijn vooral bouwstof. Koolhydraten zijn de brandstof.;vitamines;mineralen|Brood, pasta en rijst bevatten veel koolhydraten.',
 '3|M|gezond|Hoe lang koel je een brandwond minstens met lauw water, in minuten?|10|tien|1;3 § Drie minuten is te kort. Koel minstens 10 minuten.;60|Koel minstens tien minuten met lauw stromend water.',
 '4|M|gezond|Welk verslavend stofje zit in tabak?|nicotine|de nicotine|cafeïne;alcohol;teer § Teer is slecht voor je longen, maar het verslavende stofje is nicotine.|Nicotine maakt roken verslavend.',
 '4|M|gezond|Hoe heet het als een rijpe eicel vrijkomt uit de eierstok?|eisprong|de eisprong;ovulatie|menstruatie § Bij de menstruatie komt het baarmoederslijmvlies los. Het vrijkomen van een eicel is de eisprong.;bevruchting;zwangerschap|Rond de eisprong kan een bevruchting plaatsvinden.'
].map(invulRegel));

// ---------- koppelen en volgorde ----------
KOPPEL.push(...[
 '2|M|lichaam|skelet|alle botten samen','2|M|lichaam|schedel|beschermt je hersenen','2|M|lichaam|ribbenkast|beschermt hart en longen','2|M|lichaam|ruggengraat|rij wervels in je rug','2|M|lichaam|spieren|trekken aan je botten',
 '2|M|zintuig|pupil|laat licht je oog in','2|M|zintuig|zenuwen|geven berichten door','2|M|zintuig|reflex|beweging zonder nadenken','2|M|zintuig|wenkbrauwen|houden zweet uit je ogen','2|M|zintuig|oorsmeer|houdt stof uit je oor',
 '4|M|zintuig|ooglens|breekt licht op het netvlies','4|M|zintuig|iris|regelt de grootte van de pupil','4|M|zintuig|slakkenhuis|zet trillingen om in signalen','4|M|zintuig|blinde vlek|plek waar de oogzenuw vertrekt','4|M|zintuig|motorische zenuw|stuurt een signaal naar een spier',
 '2|M|gezond|vitamines|zitten veel in groente en fruit','2|M|gezond|vezels|goed voor je darmen','2|M|gezond|zweten|koelt je af','2|M|gezond|virus|ziekteverwekker van griep','2|M|gezond|Schijf van Vijf|gezond en gevarieerd eten'
].map(x=>{ const d=x.split('|'); return {b:+d[0],dom:d[1],sub:d[2],l:d[3],r:d[4]} }));
VOLGORDE.push(...[
 '1|M|lichaam|Zet in de goede volgorde: zo eet je een boterham.|happen > kauwen > doorslikken > in je maag',
 '4|M|lichaam|Zet de weg van zuurstof in de goede volgorde.|longblaasjes > longader > hart > slagader > haarvaten > cel',
 '1|M|zintuig|Zet in de goede volgorde: je hoort de bel van het ijsje.|geluid > je oren horen het > je denkt: ijs! > je rent naar buiten',
 '2|M|zintuig|Je raakt een hete pan aan. Zet in de goede volgorde.|je huid voelt de hitte > een zenuw geeft het door > je spieren trekken je hand terug > je voelt pijn',
 '2|M|gezond|Zet in de goede volgorde: zo verzorg je een schaafwond.|handen wassen > wondje spoelen met water > droog deppen > pleister erop',
 '4|M|gezond|Zet in de goede volgorde: zo werkt een vaccinatie.|onschadelijke ziekteverwekker of een stukje ervan wordt ingespoten > afweer maakt antistoffen > geheugencellen onthouden de ziekteverwekker > bij besmetting snelle afweer'
].map(x=>{ const d=x.split('|'); return {b:+d[0],dom:d[1],sub:d[2],vraag:d[3],delen:d[4].split('>').map(y=>y.trim())} }));

// ===== Verdieping Dieren en planten (10-12-2026): uitleg vooraf, meer vragen per band en meer vraagvormen =====

// ---------- uitleg vooraf (zie intro.js) ----------
intro('D','dier',1,'Er zijn heel veel soorten dieren. Sommige hebben veren, andere een vacht of schubben. | Dieren krijgen jongen. Een koe krijgt een kalf en een kip legt eieren. Daar komen kuikens uit. | Elk dier eet iets anders: een konijn eet planten, een uil eet muizen.',
  'vacht = haren die een dier warm houden; veren = bedekken een vogel; jong = baby van een dier; insect = klein dier met zes poten');
intro('D','dier',2,'Dieren deel je in groepen in. Gewervelde dieren hebben een ruggengraat: zoogdieren, vogels, vissen, reptielen en amfibieën. | Zoogdieren zogen hun jongen: de jongen drinken melk bij de moeder. | Veel dieren hebben een levenscyclus. Een vlinder begint als ei, wordt een rups, dan een pop en dan een vlinder. In de winter houden sommige dieren een winterslaap en vliegen trekvogels naar het zuiden.',
  'gewerveld = met een ruggengraat; zoogdier = jongen drinken melk bij de moeder; amfibie = begint in het water, zoals een kikker; levenscyclus = de stappen van ei tot volwassen dier; winterslaap = de winter slapend doorbrengen');
intro('D','dier',3,'Elke diergroep heeft eigen kenmerken. Een reptiel heeft een droge huid met schubben, een amfibie een vochtige huid. Vogels en zoogdieren zijn warmbloedig, reptielen, amfibieën en vissen zijn koudbloedig. | Dieren zonder ruggengraat heten ongewerveld, zoals slakken, wormen en insecten. | Dieren zijn aangepast aan hun omgeving: een uil ziet goed in het donker en een eend heeft zwemvliezen.',
  'warmbloedig = houdt zelf de lichaamstemperatuur gelijk; koudbloedig = temperatuur hangt af van de omgeving; ongewerveld = zonder ruggengraat; aanpassing = kenmerk dat helpt om te overleven');
intro('D','dier',4,'Biologen delen organismen in van groot naar klein: rijk, stam, klasse, orde, familie, geslacht en soort. Een soort is een groep die samen vruchtbare jongen kan krijgen. | Gedrag kan aangeboren zijn of aangeleerd. | Jongen lijken op hun ouders omdat ze de helft van hun DNA van elke ouder krijgen. Bij een volledige gedaanteverwisseling gaat een dier van ei via larve en pop naar volwassen dier.',
  'soort = groep die samen vruchtbare jongen kan krijgen; aangeboren gedrag = gedrag dat een dier niet hoeft te leren; DNA = erfelijk materiaal in je cellen; larve = jong stadium dat er anders uitziet dan het volwassen dier; erfelijkheid = het doorgeven van eigenschappen');
intro('D','plant',1,'Een plant heeft wortels, een stengel, bladeren en vaak bloemen. | Met de wortels neemt de plant water op uit de grond. De bladeren vangen licht. | Een plant heeft water en licht nodig om te groeien. Uit een zaadje groeit een nieuwe plant.',
  'wortel = neemt water op uit de grond; stengel = houdt de plant rechtop; blad = vangt licht; zaadje = daar groeit een nieuwe plant uit');
intro('D','plant',2,'Bijen en andere insecten brengen stuifmeel van bloem naar bloem. Daarna groeit er een vrucht met zaden. | Zaden verspreiden zich op veel manieren: met de wind, door dieren of doordat ze wegspringen. | De stengel vervoert water van de wortels naar de bladeren. Planten groeien naar het licht toe.',
  'stuifmeel = geel poeder in een bloem; vrucht = deel van de plant waar de zaden in zitten; bladgroen = groene stof in bladeren; verspreiden = op een andere plek terechtkomen');
intro('D','plant',3,'Planten maken hun eigen voedsel. Met licht, water en koolstofdioxide maken ze glucose (suiker) en zuurstof. Dat heet fotosynthese en gebeurt vooral in de bladeren. | Bij bestuiving komt stuifmeel op de stamper. Daarna volgt de bevruchting en groeit er zaad in een vrucht. | Sommige planten planten zich ook voort zonder zaad, bijvoorbeeld met uitlopers of bollen.',
  'fotosynthese = suiker en zuurstof maken met licht; bestuiving = stuifmeel komt op de stamper; bevruchting = stuifmeelkorrel en eicel smelten samen; ontkieming = een zaad begint te groeien; uitloper = stengel waaruit een nieuwe plant groeit');
intro('D','plant',4,'Fotosynthese vindt plaats in de bladgroenkorrels: koolstofdioxide en water worden met lichtenergie omgezet in glucose en zuurstof. | Gassen gaan het blad in en uit via de huidmondjes. Vaatbundels vervoeren water en voedingsstoffen. | Een plant gebruikt glucose als brandstof en bouwstof, en slaat het op als zetmeel. Net als dieren verbranden planten ook glucose met zuurstof (dissimilatie).',
  'bladgroenkorrel = deel van de plantencel waar fotosynthese gebeurt; huidmondje = opening in het blad voor gassen; vaatbundel = vervoert water en voedingsstoffen; zetmeel = opgeslagen glucose; dissimilatie = glucose verbranden om energie vrij te maken');
intro('D','samen',1,'In de natuur hebben dieren en planten elkaar nodig. | Een konijn eet gras en een vos eet het konijn. Zo krijg je een voedselketen. | Elk dier woont op een plek die bij hem past: een vis in het water, een eekhoorn in het bos. Daarom laat je geen afval liggen in de natuur.',
  'voedselketen = wie eet wie; leefgebied = plek waar een dier woont; afval = rommel die je weggooit');
intro('D','samen',2,'Er zijn planteneters, vleeseters en alleseters. In een voedselketen begin je altijd met een plant. | Dode bladeren en dieren worden opgeruimd door regenwormen, schimmels en bacteriën. Zo wordt het weer voedsel voor planten. | Mensen kunnen de natuur helpen, bijvoorbeeld met een bijenhotel of door het duin open te houden met grazers.',
  'planteneter = eet alleen planten; vleeseter = eet andere dieren; alleseter = eet planten en vlees; opruimer = breekt dode resten af');
intro('D','samen',3,'In een ecosysteem hangen levende wezens en hun omgeving samen. Planten zijn producenten: ze maken zelf voedsel. Dieren zijn consumenten. Reducenten zoals bacteriën en schimmels breken dode resten af. | Voedselketens die met elkaar verbonden zijn, vormen een voedselweb. | Verdwijnt er één soort, dan merken andere soorten dat ook. Daarom is biodiversiteit belangrijk.',
  'ecosysteem = levende wezens en hun omgeving samen; producent = maakt zelf voedsel; consument = eet andere organismen; reducent = breekt dode resten af; biodiversiteit = de verscheidenheid aan soorten');
intro('D','samen',4,'In een voedselpiramide zie je hoeveel energie of biomassa er op elk niveau is. Bij elke stap gaat veel energie verloren als warmte. | Soorten veranderen over heel veel generaties door mutaties en natuurlijke selectie: wie het best is aangepast, krijgt vaker nakomelingen. Dat is evolutie. | Soorten leven op allerlei manieren samen: symbiose, parasitisme en concurrentie. Een ecosysteem verandert ook zelf, bijvoorbeeld van kaal zand tot bos (successie).',
  'biomassa = de massa van alle organismen op een niveau; mutatie = verandering in het DNA; natuurlijke selectie = best aangepaste organismen overleven vaker; symbiose = samenleven met voordeel voor allebei; successie = geleidelijke verandering van begroeiing');

// ---------- meer meerkeuzevragen ----------
vragen('D',[
 // dieren
 '1|dier|Welk dier heeft een vacht?|Een hond|Een vis|Een slak|Een kip § Een kip heeft veren, geen vacht. Een hond heeft een vacht.|Een vacht is een dikke laag haar.',
 '1|dier|Welk dier woont in een hol onder de grond?|Een konijn|Een merel § Een merel maakt een nest in een boom of struik. Een konijn graaft een hol.|Een karper|Een vlinder|Een konijn graaft holen om in te wonen.',
 '1|dier|Welk dier kan vliegen?|Een vlinder|Een slak § Een slak kruipt langzaam over de grond. Een vlinder heeft vleugels.|Een koe|Een egel|Een vlinder heeft vleugels.',
 '1|dier|{p_hond}Hoe heet een jonge hond?|Een pup|Een kalf § Een kalf is een jonge koe. Een jonge hond heet een pup.|Een veulen|Een lam|Een jonge hond is een pup.',
 '1|dier|Hoeveel poten heeft een spin?|Acht|Zes § Zes poten heeft een insect. Een spin heeft er acht.|Vier|Twee|Een spin is geen insect. Spinnen hebben acht poten.',
 '2|dier|Welk dier is een amfibie?|Een kikker|Een hagedis § Een hagedis heeft een droge huid met schubben. Dat is een reptiel.|Een mus § Een mus heeft veren en is een vogel. Een kikker begint in het water en leeft later ook op het land.|Een karper|Amfibieën beginnen hun leven in het water, zoals de kikker.',
 '2|dier|Welk dier is een reptiel?|Een slang|Een salamander § Een salamander heeft een vochtige huid zonder schubben. Dat is een amfibie.|Een dolfijn § Een dolfijn is een zoogdier: hij ademt met longen en zoogt zijn jongen. Een slang is een reptiel.|Een zwaluw|Reptielen hebben een droge huid met schubben.',
 '2|dier|Wat doet een eekhoorn in de herfst?|Hij verstopt nootjes voor de winter|Hij vliegt naar het warme Afrika § Een eekhoorn kan niet vliegen. Hij legt een voorraad nootjes aan.|Hij legt eieren in het water § Een eekhoorn is een zoogdier en legt geen eieren. Hij verstopt nootjes voor de winter.|Hij verliest zijn staart en vacht|Zo heeft hij in de winter eten.',
 '2|dier|Waarom heeft een ijsbeer een dikke vacht en een laag vet?|Om warm te blijven in de kou|Om snel te kunnen rennen § Een dikke vacht maakt je niet sneller. Het gaat om warm blijven.|Om goed te kunnen zien § Een vacht helpt niet bij zien. Vacht en vet houden de ijsbeer warm.|Om licht te zijn|Een ijsbeer leeft in een heel koud gebied.',
 '3|dier|Waarom heeft een eend zwemvliezen?|Om goed te kunnen zwemmen|Om goed te kunnen vliegen § Vliegen doet een eend met zijn vleugels. De zwemvliezen zitten aan zijn poten.|Om warm te blijven § Warm blijven doen veren en vet. Zwemvliezen helpen de eend zwemmen.|Om eten te vangen in de lucht|Met zwemvliezen duwt een eend het water goed weg.',
 '3|dier|Welk dier is ongewerveld?|Een regenworm|Een kikker § Een kikker heeft een ruggengraat, dus hij is gewerveld.|Een merel § Een merel is een vogel met een ruggengraat. Een regenworm heeft geen ruggengraat.|Een zeehond|Gewervelde dieren hebben een ruggengraat van wervels. Een regenworm heeft geen botten, alleen spieren onder zijn huid.',
 '3|dier|Waarom is een pinguïn een vogel, ook al kan hij niet vliegen?|Hij heeft veren en legt eieren|Hij kan goed zwemmen § Vissen en zeehonden zwemmen ook. Veren en eieren maken hem een vogel.|Hij woont waar het koud is § Ook zeehonden wonen waar het koud is, en dat zijn geen vogels. Het gaat om veren en eieren.|Hij eet vis|Vogels hebben veren en leggen eieren met een harde schaal.',
 '3|dier|Hoe vindt een vleermuis zijn weg in het donker?|Met geluid dat terugkaatst (echolocatie)|Met zijn goede reukzin, net als een hond § Een vleermuis ruikt niet zijn weg. Hij maakt geluid en luistert naar de echo.|Met licht dat uit zijn ogen komt § Uit ogen komt geen licht. Een vleermuis hoort de echo van zijn eigen geluid.|Hij vliegt alleen overdag, als het licht is|Een vleermuis roept hoge tonen en luistert naar de echo.',
 '3|dier|Waarom heeft een haas zijn ogen opzij van zijn kop?|Hij ziet bijna rondom en ziet vijanden aankomen|Hij kan zo beter afstanden schatten bij het springen § Afstanden schatten lukt juist beter met ogen voorop. Opzij zie je bijna alles rondom.|Hij ziet zo beter in het donker van zijn hol § Een haas woont niet in een hol. Met ogen opzij ziet hij bijna rondom.|Hij kan zo beter ruiken waar het eten ligt|Prooidieren hebben vaak ogen opzij; roofdieren vaak naar voren.',
 '4|dier|Wat is aangeleerd gedrag?|Gedrag dat een dier leert door ervaring of nadoen|Gedrag dat een dier al bij de geboorte kan § Wat een dier al bij de geboorte kan, is aangeboren gedrag.|Gedrag dat alleen planten hebben § Planten hebben geen aangeleerd gedrag. Een dier leert gedrag door ervaring of nadoen.|Gedrag dat nooit verandert|Een hond die "zit" leert, laat aangeleerd gedrag zien.',
 '4|dier|Wat is een onvolledige gedaanteverwisseling?|Ei, larve (nimf) en volwassen dier, zonder popstadium|Ei, larve, pop en volwassen dier, met een popstadium § Dat is de volledige gedaanteverwisseling. Bij onvolledig zit er geen pop tussen.|Alleen een ei en daarna meteen een volwassen dier § Er zit wel een tussenstadium in: de larve (nimf). Alleen het popstadium ontbreekt.|Een dier dat nooit van vorm verandert in zijn leven|Bij een onvolledige gedaanteverwisseling is er geen pop. De nimf van een sprinkhaan lijkt al op de volwassen sprinkhaan en vervelt een paar keer.',
 '4|dier|Een bruine en een zwarte cavia krijgen jongen. Waarom kunnen de jongen verschillend zijn?|Elk jong krijgt een andere combinatie van de genen van de ouders|De jongen kiezen zelf welke kleur ze willen krijgen § Een jong kan niet kiezen hoe het eruitziet. Elk jong krijgt een andere mix van de genen van zijn ouders.|De kleur hangt alleen af van het eten dat de moeder at § Eten kan de kleur niet zo veranderen. Het komt door de genen van beide ouders.|Het jong lijkt altijd op het ouderdier dat het eerst bij hem was|Bij de voortplanting worden de genen van beide ouders steeds anders gecombineerd.',
 // planten
 '1|plant|Wat gebeurt er met een plant die geen water krijgt?|Hij verwelkt en gaat dood|Hij groeit harder § Zonder water groeit een plant niet harder. Hij verwelkt.|Hij krijgt meer bloemen|Er gebeurt niets|Zonder water hangen de bladeren slap en gaat de plant dood.',
 '1|plant|{p_appel}Waar groeit een appel aan?|Aan een boom|In de grond|In het water|Aan een struik met doorns § Bramen groeien aan een struik met doorns. Appels groeien aan een boom.|Appels groeien aan een appelboom.',
 '1|plant|Welk deel van de plant is vaak gekleurd en ruikt lekker?|De bloem|De wortel § De wortel zit in de grond en is niet gekleurd. De bloem wel.|De stengel|Het zaadje|Met hun kleur en geur lokken bloemen bijen.',
 '1|plant|Van welke groente eet je de wortel?|Van een peen|Van een sla|Van een tomaat § Van een tomaat eet je de vrucht. Van een peen eet je de wortel.|Van een erwt|Een peen is de wortel van de plant. Daarom heet hij ook wortel.',
 '1|plant|Wanneer bloeien veel bloemen?|In de lente en de zomer|Alleen in de winter § In de winter bloeien juist weinig bloemen. Het is dan koud en donker.|Nooit|Alleen \'s nachts|In de lente en zomer is er veel licht en warmte.',
 '2|plant|Waarom breng je een kamerplant niet in een donkere kast?|Een plant heeft licht nodig om te groeien|Een plant heeft kou nodig § Een plant heeft geen kou nodig. In een kast krijgt hij geen licht, en dat heeft hij wel nodig.|Een plant groeit beter zonder lucht|In een kast krijgt hij te veel water § In een kast krijgt hij juist geen water vanzelf. Het probleem is het donker.|Zonder licht kan een plant geen voedsel maken.',
 '2|plant|Hoe verspreidt een eikenboom zijn zaden?|Eekhoorns en gaaien verstoppen eikels en vergeten er een paar|De eikels waaien ver weg met kleine pluisjes eraan § Eikels zijn zwaar en hebben geen pluisjes. Dieren nemen ze mee.|De eikels drijven via sloten en rivieren naar zee § Eikels zijn zwaar en drijven niet ver weg. Eekhoorns en gaaien nemen ze mee en verstoppen ze.|De eikels springen weg uit een peul als die openbarst|Een vergeten eikel kan uitgroeien tot een nieuwe eik.',
 '2|plant|Waarom laten loofbomen in de herfst hun bladeren vallen?|Zo verliezen ze in de winter minder water|Omdat de bladeren te zwaar worden § Bladeren zijn niet te zwaar. Zonder bladeren verliest de boom minder water.|Omdat vogels ze opeten § Vogels eten geen bladeren op. De boom laat ze vallen om in de winter minder water te verliezen.|Omdat ze dan sneller groeien|In de winter is water moeilijk op te nemen als de grond bevroren is.',
 '2|plant|Wat is een kiemplantje?|Een jong plantje dat net uit een zaad groeit|Een bloem die nog geen blaadjes heeft § Een kiemplantje groeit uit een zaad. Het is nog geen bloem.|Een oude boom die geen zaden meer maakt § Een oude boom is het tegenovergestelde. Een kiemplantje is een jong plantje dat net uit een zaad komt.|Een vrucht met veel zaden erin|Uit een zaad groeit eerst een kiemplantje.',
 '2|plant|Welk deel van een plant eet je bij een appel?|De vrucht|De wortel § Een appel groeit aan een tak, niet in de grond. Het is de vrucht van de appelboom.|Het blad|De stengel § De stengel van een appelboom is de stam. Je eet de vrucht.|In de vrucht zitten de zaden: de pitten.',
 '3|plant|Welk gas maken planten bij fotosynthese, dat wij inademen?|Zuurstof|Koolstofdioxide § Koolstofdioxide nemen planten juist op. Ze maken zuurstof.|Stikstof § Stikstof maakt een plant niet bij fotosynthese. Het gas dat wij inademen en dat de plant maakt, is zuurstof.|Waterdamp|Planten maken zuurstof. Dat hebben mens en dier nodig.',
 '3|plant|Wat is de stamper van een bloem?|Het vrouwelijke deel, waar het stuifmeel op terechtkomt|Het mannelijke deel, waar het stuifmeel wordt gemaakt § Dat zijn de meeldraden. De stamper is het vrouwelijke deel.|Het groene blaadje onder de bloem dat de knop beschermt § Het groene blaadje onder de bloem is een kelkblad. De stamper is het vrouwelijke deel.|Het stengeltje dat de bloem met de plant verbindt|Onderaan de stamper zit het vruchtbeginsel.',
 '3|plant|Wat zijn meeldraden?|De mannelijke delen van een bloem, met stuifmeel|De vrouwelijke delen van een bloem, met een stempel § Dat is de stamper. De meeldraden zijn mannelijk en maken stuifmeel.|De wortels van een bloem, die water opnemen § Meeldraden zitten bovenin de bloem, niet in de grond. Het zijn de mannelijke delen met stuifmeel.|De zaden van een bloem, die later kiemen|Aan de meeldraden zit het stuifmeel.',
 '3|plant|Waarom is een tulpenbol een voorraadschuur?|Er zit voedsel in voor de nieuwe plant in het voorjaar|Er zit water in dat de plant in de zomer drinkt § Een bol is geen waterfles. Er zit voedsel in voor de nieuwe plant.|Er zitten zaden in die in het voorjaar kiemen § Een bol is geen zaad. Er zit voedsel in voor de nieuwe plant.|Hij vangt onder de grond licht op voor de plant|Uit de bol groeit in het voorjaar snel een nieuwe tulp.',
 '3|plant|Waarom groeien er onder dichte bomen weinig planten?|Er komt weinig licht op de bodem|Er is daar veel te veel water § Onder dichte bomen is het niet natter. Er komt weinig licht op de bodem.|De bomen eten die planten op § Bomen eten geen planten. Hun bladeren houden het licht tegen.|De grond is daar te warm en droog|Planten op de bodem krijgen te weinig licht.',
 '4|plant|Welke formule hoort bij fotosynthese?|koolstofdioxide + water → glucose + zuurstof|glucose + zuurstof → koolstofdioxide + water § Dat is de verbranding (dissimilatie), precies andersom.|water → waterstof + zuurstof § Dat is water splitsen, geen fotosynthese. Bij fotosynthese maakt een plant glucose uit koolstofdioxide en water.|zuurstof + water → glucose|De plant gebruikt koolstofdioxide en water, en maakt daar met lichtenergie glucose en zuurstof van. De energie zit daarna in de glucose.',
 '4|plant|Wanneer zijn huidmondjes vaak dicht?|Als het heel droog en warm is|Als het donker en vochtig is § In het donker gaan ze dicht, maar vooral bij droogte sluiten ze om water te sparen.|Altijd § Huidmondjes zijn niet altijd dicht, anders kan er geen koolstofdioxide in. Bij droogte gaan ze dicht.|Nooit|Zo verliest de plant minder water.',
 '4|plant|Waarom verdampt een plant water via zijn bladeren?|Zo trekt hij water en voedingszouten omhoog vanaf de wortels|Zo maakt hij zuurstof die hij aan de lucht kan afgeven § Zuurstof maakt de plant bij fotosynthese. Verdampen trekt water omhoog.|Zo houdt hij de grond rond zijn wortels droog en stevig § De plant wil de grond niet droog maken. Door verdamping trekt hij water omhoog vanaf de wortels.|Zo wordt hij zwaarder en blijft hij beter staan in de wind|Verdamping zorgt voor een zuigkracht door de vaatbundels.',
 '4|plant|Wat bewijst de jodiumproef bij een blad dat in het licht stond?|Er is zetmeel gemaakt|Er is zuurstof gemaakt § Jodium kleurt zetmeel blauwzwart. Zuurstof kun je er niet mee aantonen.|Er zit water in het blad § Jodium kleurt geen water. Het wordt blauwzwart door zetmeel.|Er zit DNA in het blad|Jodium kleurt zetmeel blauwzwart. De plant maakt in het licht glucose en slaat dat op als zetmeel, dus het blad kleurt.',
 '4|plant|Wat is het verschil tussen fotosynthese en dissimilatie?|Bij fotosynthese wordt glucose gemaakt, bij dissimilatie wordt glucose verbrand|Bij dissimilatie wordt glucose gemaakt, bij fotosynthese wordt glucose verbrand § Je hebt het omgedraaid: bij fotosynthese wordt glucose gemaakt, bij dissimilatie verbrand.|Ze zijn hetzelfde, alleen gebeurt fotosynthese overdag en dissimilatie \'s nachts|Fotosynthese gebeurt alleen bij planten, dissimilatie alleen bij dieren § Ook planten verbranden glucose, de hele dag door. Alleen fotosynthese is voor planten.|Dissimilatie gebeurt dag en nacht, fotosynthese alleen in het licht.',
 '4|plant|Een paddenstoel heeft geen bladgroen. Hoe komt hij toch aan voedsel?|Hij is een schimmel en haalt voedsel uit dode resten|Hij maakt suiker met het licht van de maan § Zonder bladgroen kan hij geen suiker maken met licht. Hij eet dode resten.|Hij heeft helemaal geen voedsel nodig om te groeien § Elk levend wezen heeft voedsel nodig. Een paddenstoel haalt het uit dode resten.|Hij vangt kleine insecten onder zijn hoed|Schimmels doen geen fotosynthese. Ze zijn reducenten.',
 // samenleven in de natuur
 '1|samen|{p_vos}Wat eet een vos?|Konijnen en muizen|Gras en klaver § Een vos is een vleeseter. Gras eet hij niet.|Bladeren van bomen|Nootjes en eikels|Een vos is een roofdier.',
 '1|samen|Waarom zijn bijen belangrijk?|Ze helpen bloemen om vruchten te maken|Ze maken de grond luchtig en los § De grond los maken doet de regenworm. Bijen bestuiven bloemen.|Ze eten alle muggen in de tuin op|Ze maken nesten die het water schoon houden|Zonder bijen zouden er veel minder appels en peren zijn.',
 '1|samen|{p_rups}Wat eet een rups?|Bladeren|Vlees § Een rups eet geen vlees. Hij eet blaadjes.|Muizen|Zand|Rupsen eten bladeren. Later worden ze vlinders.',
 '1|samen|Waar maakt een vogel vaak zijn nest?|In een boom of struik|In het water van de sloot|Onder de grond, net als een mol § Onder de grond woont de mol. Vogels bouwen een nest in een boom of struik.|In de wolken|Hoog in een boom of struik zijn de eieren veilig.',
 '1|samen|{p_mees}Wat eet een mees?|Rupsen en zaadjes|Vissen en kikkers|Gras en bladeren § Een mees eet geen gras. Hij eet rupsen en zaadjes.|Muizen en konijnen|Mezen eten insecten, rupsen en zaden.',
 '2|samen|Hoe heet een dier dat andere dieren vangt en opeet?|Een roofdier|Een planteneter § Een planteneter eet alleen planten. Een dier dat andere dieren vangt, is een roofdier.|Een opruimer § Een opruimer eet dode resten. Een roofdier vangt levende dieren.|Een producent|Een vos en een sperwer zijn roofdieren.',
 '2|samen|Wat is het leefgebied van een dier?|De plek waar het woont en eten vindt|Het eten dat het dier het lekkerst vindt § Eten hoort bij het leefgebied, maar het is de plek waar het dier woont.|De jongen die het dier elk jaar krijgt § Jongen hebben niets met een leefgebied te maken. Het is de plek waar een dier woont en eten vindt.|De tijd van de dag waarop het dier slaapt|Een bos, een sloot of het duin kan een leefgebied zijn.',
 '2|samen|Waarom zijn er zo veel muggen bij een sloot?|De larven van muggen leven in het water|Muggen houden van modder en zand § Muggen zijn er niet voor de modder. Hun larven leven in het water van de sloot.|Muggen eten de waterplanten op|Muggen leggen hun eieren in bomen bij het water § Muggen leggen hun eitjes op het water, niet in bomen.|Muggenlarven groeien op in stilstaand water.',
 '2|samen|Wat gebeurt er als er geen opruimers in het bos zouden zijn?|Dode bladeren en dieren zouden blijven liggen|Er zouden juist veel meer bloemen groeien § Zonder opruimers krijgen bloemen juist minder voeding uit de bodem.|Het zou in het bos altijd zomer blijven § Opruimers hebben niets met de seizoenen te maken. Zonder hen blijven dode resten liggen.|Er zou meer licht op de bosgrond vallen|Opruimers maken van dode resten weer voeding voor planten.',
 '2|samen|Wat eet een merel vooral?|Wormen, insecten en bessen|Muizen en jonge vogels § Muizen eet een uil of een vos. Een merel eet wormen, insecten en bessen.|Vissen en kikkers § Een merel is geen reiger. Hij eet vooral wormen, insecten en bessen.|Alleen gras en klaver|Een merel eet dieren (wormen en insecten) én plantendelen (bessen). Wie allebei eet, noem je een alleseter.',
 '3|samen|Wat is een consument in een voedselketen?|Een organisme dat andere organismen eet|Een plant die zelf voedsel maakt § Een plant die zelf voedsel maakt, is een producent.|Een bacterie die dode resten afbreekt § Een bacterie die dode resten afbreekt, is een reducent. Een consument eet andere organismen.|Het zonlicht|Consumeren betekent opeten. Dieren kunnen niet zelf voedsel maken zoals planten, dus ze eten planten of andere dieren.',
 '3|samen|Waarom staat er bij een voedselketen altijd een plant vooraan?|Alleen planten maken voedsel met de energie van de zon|Planten zijn het grootst, dus die komen altijd eerst § Het gaat niet om grootte. Alleen planten maken voedsel met zonlicht.|Planten eten dieren, dus ze staan aan het begin § Planten eten geen dieren. Ze maken zelf voedsel met zonlicht, daarom staan ze vooraan.|Planten zijn het oudst, dus die komen altijd eerst|De energie in een voedselketen komt van de zon.',
 '3|samen|Wat is een exoot?|Een soort die door de mens in een nieuw gebied terecht is gekomen|Een dier of plant die hier al heel lang leeft, al eeuwenlang § Een soort die hier al eeuwen leeft, is juist inheems.|Een plant die alleen in de duinen groeit en nergens anders § Een exoot gaat niet over duinen. Het is een soort die door de mens in een nieuw gebied kwam.|Een dier dat is uitgestorven en alleen nog in boeken staat|Een exoot kan soms inheemse soorten verdringen.',
 '4|samen|Wat is concurrentie tussen soorten?|Ze strijden om hetzelfde voedsel of dezelfde ruimte|Ze helpen elkaar om aan voedsel te komen § Elkaar helpen is samenwerking. Bij concurrentie strijden soorten om hetzelfde voedsel of dezelfde ruimte.|De ene soort eet de andere soort op § Als de ene de andere opeet, is dat een roofdier en prooi.|Ze leven in verschillende landen en zien elkaar nooit|Bij concurrentie hebben beide soorten nadeel.',
 '4|samen|Hoe ontstaan nieuwe soorten volgens de evolutietheorie?|Door mutaties en natuurlijke selectie over heel veel generaties|Doordat dieren zelf besluiten om te veranderen als dat nodig is § Dieren kunnen niet besluiten om te veranderen. Selectie kiest wie overleeft.|In één generatie, als een jong er anders uitziet dan zijn ouders § Eén jong dat er anders uitziet, is nog geen nieuwe soort. Dat duurt heel veel generaties.|Door het weer, dat dieren in een paar jaar laat veranderen|Kleine veranderingen stapelen zich op over lange tijd.'
]);

// ---------- invulvragen (vanaf groep 5) ----------
INVUL.push(...[
 '2|D|dier|Hoe heet een dier met een ruggengraat?|gewerveld|gewerveld dier;een gewerveld dier|ongewerveld;zoogdier § Er zijn ook andere dieren met een ruggengraat, zoals vissen. Het woord is gewerveld.;insect|Vogels, vissen en zoogdieren zijn gewerveld.',
 '2|D|dier|Wat doet een egel in de winter?|winterslaap|een winterslaap|trekken § Trekken doen vogels. Een egel slaapt de winter door.;zomerslaap;jagen|De egel slaapt de winter door.',
 '3|D|dier|Hoe heet een dier zonder ruggengraat?|ongewerveld|ongewerveld dier;een ongewerveld dier|gewerveld;koudbloedig § Koudbloedig gaat over temperatuur. Zonder ruggengraat: ongewerveld.;warmbloedig|Slakken, wormen en insecten zijn ongewerveld.',
 '3|D|dier|Tot welke diergroep hoort een slang?|reptielen|reptiel|amfibieën § Amfibieën hebben een vochtige huid. Een slang heeft schubben: reptiel.;vissen;zoogdieren|Een slang heeft een droge huid met schubben.',
 '3|D|dier|Tot welke diergroep hoort een vleermuis?|zoogdieren|zoogdier|vogels § Een vleermuis heeft geen veren. Hij heeft een vacht en zoogt: zoogdier.;insecten;reptielen|Een vleermuis heeft een vacht en zoogt zijn jongen.',
 '3|D|dier|Hoe heet een dier waarvan de temperatuur afhangt van de omgeving?|koudbloedig|koudbloedig dier|warmbloedig § Een warmbloedig dier maakt zelf warmte. Afhankelijk van de omgeving: koudbloedig.;gewerveld;ongewerveld|Een hagedis zit graag in de zon om op te warmen.',
 '3|D|dier|Met welke huidplaatjes is een vis bedekt?|schubben|schub|veren § Veren hebben vogels. Een vis heeft schubben.;haren;stekels|Schubben beschermen de vis.',
 '3|D|dier|Hoe heet het als een vleermuis zijn weg vindt met de echo van geluid?|echolocatie|echo-locatie|camouflage § Camouflage is niet opvallen. Zien met echo heet echolocatie.;winterslaap;reflex|Dolfijnen gebruiken ook echolocatie.',
 '4|D|dier|Hoe heet het jonge stadium van een insect dat er anders uitziet dan het volwassen dier?|larve|een larve;larf|pop § In de pop verandert het dier. Het jonge stadium daarvoor heet larve.;eitje;nimf|Een rups is de larve van een vlinder.',
 '4|D|dier|Hoe heet gedrag dat een dier leert door ervaring?|aangeleerd gedrag|aangeleerd|aangeboren gedrag § Aangeboren gedrag hoef je niet te leren. Door ervaring: aangeleerd gedrag.;reflex;instinct|Aangeleerd gedrag kan veranderen.',
 '2|D|plant|Wat maakt een bloem om insecten te lokken, een zoet sap?|nectar|de nectar|stuifmeel § Stuifmeel is geen zoet sap. Het zoete sap heet nectar.;bladgroen;hars|Bijen maken van nectar honing.',
 '2|D|plant|Hoe heet het jonge plantje dat uit een zaad groeit?|kiemplant|kiemplantje;een kiemplant|stek § Een stek is een stukje van een plant. Uit een zaad groeit een kiemplant.;bol;knop|Een kiemplant heeft nog maar een paar blaadjes.',
 '3|D|plant|Welk gas maakt een plant bij fotosynthese?|zuurstof|O2|koolstofdioxide § Koolstofdioxide neemt de plant op. Hij maakt zuurstof.;stikstof;waterstof|Wij ademen die zuurstof in.',
 '3|D|plant|Hoe heet het vrouwelijke deel van een bloem?|stamper|de stamper|meeldraad § De meeldraad is mannelijk. Het vrouwelijke deel is de stamper.;kroonblad;kelkblad|Op de stamper komt het stuifmeel terecht.',
 '3|D|plant|Hoe heten de mannelijke delen van een bloem, met stuifmeel?|meeldraden|meeldraad|stampers § De stamper is vrouwelijk. Mannelijk zijn de meeldraden.;kroonbladeren;kelkbladeren|Aan de meeldraden zit het stuifmeel.',
 '3|D|plant|Hoe heet het als stuifmeel op de stamper komt?|bestuiving|de bestuiving|bevruchting § Bevruchting komt daarna. Stuifmeel op de stamper heet bestuiving.;ontkieming;fotosynthese|Bestuiving gebeurt door insecten of door de wind.',
 '3|D|plant|Welke suiker maakt een plant bij fotosynthese?|glucose|druivensuiker|zetmeel § Zetmeel is opgeslagen glucose. De plant maakt eerst glucose.;zout;eiwit|Glucose is brandstof voor de plant.',
 '3|D|plant|Hoe heet de stengel waaruit bij een aardbei een nieuwe plant groeit?|uitloper|een uitloper|wortel § Een wortel groeit in de grond. Een stengel over de grond is een uitloper.;bol;knol|Zo plant een aardbei zich voort zonder zaad.',
 '4|D|plant|Waarmee toon je zetmeel aan in een blad?|jodium|jodiumoplossing;joodoplossing|kalkwater § Kalkwater toont koolstofdioxide aan. Zetmeel kleurt blauwzwart met jodium.;azijn;zout|Jodium kleurt zetmeel blauwzwart.',
 '4|D|plant|Welke stof verbrandt een plant bij dissimilatie?|glucose|suiker|zuurstof § Zuurstof is nodig om te verbranden, maar wat verbrandt is glucose.;zetmeel;water|Daarbij komt energie vrij.',
 '2|D|samen|Hoe heet een dier dat andere dieren vangt en eet?|roofdier|een roofdier;vleeseter|planteneter;alleseter;opruimer § Een opruimer eet dode resten. Een jager is een roofdier.|Een uil is een roofdier.',
 '3|D|samen|Hoe heet een organisme dat zelf voedsel maakt, zoals een plant?|producent|een producent|consument § Een consument eet anderen. Zelf voedsel maken doet een producent.;reducent;parasiet|Planten maken voedsel met licht.',
 '3|D|samen|Hoe heet een organisme dat andere organismen eet?|consument|een consument|producent;reducent;roofdier § Een roofdier is een soort consument, maar het algemene woord is consument.|Alle dieren zijn consumenten.',
 '3|D|samen|Hoe heten bacteriën en schimmels die dode resten afbreken?|reducenten|reducent|producenten;consumenten;parasieten § Parasieten leven op levende organismen. Dode resten breken reducenten af.|Zo komen voedingsstoffen terug in de bodem.',
 '3|D|samen|Hoe heet het geheel van levende wezens en hun omgeving in een gebied?|ecosysteem|een ecosysteem|voedselketen;voedselweb;biotoop § Een biotoop is alleen de leefplek. Met alle levende wezens erbij: ecosysteem.|Een sloot of een bos is een ecosysteem.',
 '3|D|samen|Hoe heten voedselketens die met elkaar verbonden zijn?|voedselweb|een voedselweb|voedselketen § Eén voedselketen is één rij. Verbonden ketens vormen een voedselweb.;voedselpiramide;ecosysteem|De meeste dieren eten meer dan één soort voedsel.',
 '3|D|samen|Hoe heet de verscheidenheid aan soorten in een gebied?|biodiversiteit|de biodiversiteit|ecosysteem;evolutie;populatie § Een populatie is één soort in een gebied. Veel verschillende soorten: biodiversiteit.|Hoe meer soorten, hoe hoger de biodiversiteit.',
 '4|D|samen|Hoe heet samenleven van twee soorten met voordeel voor allebei?|symbiose|mutualisme|parasitisme § Bij parasitisme heeft de een er last van. Voordeel voor allebei: symbiose.;concurrentie;predatie|Bijen en bloemen leven in symbiose.',
 '4|D|samen|Hoe heet de geleidelijke verandering van kaal zand tot bos?|successie|de successie|evolutie § Evolutie gaat over soorten in miljoenen jaren. Van zand tot bos heet successie.;erosie;selectie|Successie duurt vele tientallen jaren.'
].map(invulRegel));

// ---------- koppelen en volgorde ----------
KOPPEL.push(...[
 '3|D|dier|kieuwen|ademen onder water','3|D|dier|winterslaap|de winter slapend doorbrengen','3|D|dier|trekvogel|vliegt in de herfst naar het zuiden','3|D|dier|echolocatie|vinden met de echo van geluid','3|D|dier|nachtdier|is in het donker actief','3|D|dier|zwemvliezen|helpen een eend zwemmen',
 '2|D|plant|stuifmeel|geel poeder in een bloem','2|D|plant|bladgroen|maakt bladeren groen','2|D|plant|cactus|bewaart water in zijn dikke stengel','2|D|plant|paardenbloem|zaadjes waaien weg met pluisjes','2|D|plant|loofboom|verliest in de herfst zijn bladeren'
].map(x=>{ const d=x.split('|'); return {b:+d[0],dom:d[1],sub:d[2],l:d[3],r:d[4]} }));
VOLGORDE.push(...[
 '3|D|dier|Zet de levenscyclus van een mug in de goede volgorde.|eitje op het water > larve in het water > pop > volwassen mug',
 '4|D|dier|Zet de indeling in de goede volgorde, van groot naar klein.|rijk > stam > klasse > orde > familie > geslacht > soort',
 '2|D|plant|Zet in de goede volgorde: zo groeit een appel.|bloesem > bij bestuift de bloem > kleine groene vrucht > rijpe appel',
 '4|D|plant|Zet de weg van water door een plant in de goede volgorde.|bodem > wortelharen > vaatbundels in de stengel > blad > huidmondjes',
 '4|D|samen|Zet de successie in de goede volgorde.|kaal zand > mossen en grassen > struiken > bos',
 '2|D|samen|Zet in de goede volgorde: zo wordt een dood blad weer voeding.|blad valt op de grond > regenwormen en schimmels breken het af > er ontstaat humus > een plant neemt de voedingsstoffen op'
].map(x=>{ const d=x.split('|'); return {b:+d[0],dom:d[1],sub:d[2],vraag:d[3],delen:d[4].split('>').map(y=>y.trim())} }));

// ===== Verdieping Stoffen en materialen (10-12-2026): uitleg vooraf, meer vragen per band en meer vraagvormen =====

// ---------- uitleg vooraf (zie intro.js) ----------
intro('S','eigen',1,'Alles om je heen is van een materiaal gemaakt: hout, glas, metaal, plastic of wol. | Elk materiaal is anders. Glas is doorzichtig, wol is zacht en warm, metaal is hard. | Een kurk blijft drijven in water, een steen zinkt. Een magneet trekt ijzer aan.',
  'materiaal = waar iets van gemaakt is; doorzichtig = je kunt erdoorheen kijken; drijven = blijven liggen op het water; zinken = naar de bodem gaan');
intro('S','eigen',2,'Materialen hebben eigenschappen. Metaal geleidt warmte goed, hout en plastic slecht. Daarom heeft een pan een handvat van hout of plastic. | Sommige materialen komen uit de natuur, zoals hout, katoen en wol. Andere maakt de mens, zoals plastic uit aardolie. | Je kiest een materiaal dat past bij wat een voorwerp moet kunnen.',
  'eigenschap = hoe een materiaal is, bijvoorbeeld hard of buigzaam; geleiden = warmte of stroom doorlaten; isolator = laat warmte of stroom slecht door; natuurlijk materiaal = komt uit de natuur');
intro('S','eigen',3,'Dichtheid vertelt hoeveel massa er in een bepaald volume zit. Een stof met een kleinere dichtheid dan water drijft. | Metalen geleiden stroom en warmte goed; plastic, glas en hout zijn isolatoren. IJzer roest als het nat wordt. | Plastic vergaat heel langzaam. Daarom is recyclen belangrijk: van oud materiaal maak je iets nieuws.',
  'dichtheid = massa per volume; massa = hoeveel stof iets bevat, in gram of kilogram; volume = hoeveel ruimte iets inneemt; roest = ijzer dat met water en zuurstof heeft gereageerd; recyclen = oud materiaal opnieuw gebruiken');
intro('S','eigen',4,'Je herkent een zuivere stof aan stofeigenschappen zoals dichtheid, smeltpunt en kookpunt. De dichtheid bereken je met dichtheid = massa : volume. | Alle stoffen bestaan uit atomen. Een element bestaat uit één soort atomen, een verbinding uit twee of meer soorten atomen die aan elkaar vastzitten. | Een atoom heeft een kern met protonen en neutronen, met elektronen eromheen. Het aantal protonen bepaalt welk element het is.',
  'stofeigenschap = eigenschap waaraan je een stof herkent; smeltpunt = temperatuur waarbij een stof smelt; element = stof uit één soort atomen; verbinding = stof uit twee of meer soorten atomen; proton = positief deeltje in de atoomkern');
intro('S','fase',1,'Water kan ijs zijn, gewoon water of waterdamp. | Als het warm is, smelt ijs. In de vriezer bevriest water tot ijs. | Als water heel heet wordt, gaat het koken en komt er damp vanaf. Een plas verdwijnt in de zon, omdat het water verdampt.',
  'smelten = ijs wordt water; bevriezen = water wordt ijs; verdampen = water verdwijnt in de lucht; damp = water als een soort wolkje');
intro('S','fase',2,'Een stof kan vast, vloeibaar of een gas zijn. Dat noem je de fase. | Door te verwarmen gaat een stof smelten of verdampen. Door af te koelen gaat hij condenseren of stollen. | Water kookt bij 100 °C en bevriest bij 0 °C. Op een koude spiegel condenseert waterdamp tot druppeltjes.',
  'vast = houdt zijn eigen vorm; vloeibaar = stroomt en past zich aan de vorm van de beker aan; gas = vult de hele ruimte; condenseren = gas wordt vloeibaar; stollen = vloeibaar wordt vast');
intro('S','fase',3,'Alle stoffen bestaan uit heel kleine deeltjes die bewegen. Hoe warmer, hoe sneller ze bewegen. Daardoor zetten stoffen uit als ze warm worden. | In een vaste stof liggen de deeltjes vast op hun plek, in een vloeistof schuiven ze langs elkaar, in een gas vliegen ze vrij rond. | Suiker lost op in thee: de suikerdeeltjes verdelen zich tussen de waterdeeltjes. In warme thee gaat dat sneller.',
  'deeltje = heel klein stukje van een stof; uitzetten = meer ruimte innemen door warmte; oplossen = een stof verdeelt zich in een vloeistof; sublimeren = vast wordt direct gas');
intro('S','fase',4,'Het deeltjesmodel verklaart de fasen: hoe meer energie de deeltjes hebben, hoe sneller ze bewegen en hoe verder ze uit elkaar gaan. | Tijdens smelten en koken blijft de temperatuur gelijk, omdat de energie nodig is om de deeltjes los te maken. Water verdampt ook onder 100 °C, omdat sommige deeltjes snel genoeg zijn om te ontsnappen. | Een oplossing is verzadigd als er niets meer van de stof in kan oplossen.',
  'deeltjesmodel = model waarin een stof bestaat uit kleine bewegende deeltjes; faseovergang = overgang van de ene fase naar de andere; verzadigd = er kan niets meer oplossen; oplosmiddel = de vloeistof waarin iets oplost');
intro('S','reactie',1,'Soms kun je dingen die je gemengd hebt weer uit elkaar halen. Zand haal je uit water met een filter of een zeef. | Soms verandert iets voor altijd. Hout in een kampvuur wordt as. Een cake wordt in de oven gebakken. Een oude appel gaat rotten. | Een ijzeren fiets die altijd in de regen staat, gaat roesten.',
  'mengen = dingen door elkaar doen; zeef = bakje met gaatjes; verbranden = in het vuur opgaan; roesten = ijzer wordt bruin en brokkelig');
intro('S','reactie',2,'Een mengsel kun je weer scheiden: filtreren, indampen, zeven of met een magneet. | Bij smelten verandert een stof niet echt: chocolade wordt bij afkoelen weer vast. Bij verbranden ontstaan nieuwe stoffen. | Een vuur heeft brandstof, zuurstof en warmte nodig. Haal je er één weg, dan gaat het vuur uit.',
  'mengsel = stoffen door elkaar; filtreren = een vaste stof uit een vloeistof halen met een filter; indampen = de vloeistof laten verdampen zodat de opgeloste stof overblijft; branddriehoek = brandstof, zuurstof en warmte');
intro('S','reactie',3,'In een mengsel blijven de stoffen dezelfde. Bij een chemische reactie verdwijnen stoffen en ontstaan er nieuwe. | Je ziet een reactie aan gasbelletjes, een andere kleur, een andere geur of doordat er warmte vrijkomt. | Bij verbranden reageert een stof met zuurstof. Als hout of aardgas verbrandt, ontstaan koolstofdioxide en water.',
  'chemische reactie = er ontstaan nieuwe stoffen; verbranding = reactie met zuurstof; koolstofdioxide = gas dat ontstaat bij verbranden; grondstof = materiaal waar je iets nieuws van maakt');
intro('S','reactie',4,'Bij een reactie verdwijnen de beginstoffen en ontstaan reactieproducten. De atomen blijven bestaan, ze worden alleen anders gegroepeerd. Daarom blijft de totale massa gelijk (wet van behoud van massa). | Een reactie gaat sneller bij een hogere temperatuur, een groter oppervlak, een hogere concentratie of met een katalysator. | Met de pH-schaal zie je of een oplossing zuur, neutraal of basisch is. Mengsels scheid je onder andere door destilleren, bezinken en chromatografie.',
  'beginstof = stof die bij een reactie verdwijnt; reactieproduct = stof die ontstaat; molecuul = deeltje van aan elkaar gebonden atomen; katalysator = versnelt een reactie zonder op te raken; pH = maat voor zuur of basisch');

// ---------- meer meerkeuzevragen ----------
vragen('S',[
 // eigenschappen van stoffen
 '1|eigen|Waarvan is een trui vaak gemaakt?|Van wol|Van glas § Van glas kun je geen trui maken, dat breekt. Een trui is van wol.|Van steen|Van ijzer|Wol is zacht en houdt je warm.',
 '1|eigen|Wat is hard?|Een steen|Een kussen|Een spons § Een spons kun je indrukken. Een steen is hard.|Een knuffel|Een steen kun je niet indeuken.',
 '1|eigen|Waar kun je doorheen kijken?|Door glas|Door hout|Door een muur|Door een deur § Door een deur kun je niet kijken, alleen als hij open is. Glas is doorzichtig.|Glas is doorzichtig.',
 '1|eigen|Wat zinkt in water?|Een steen|Een kurk|Een plastic eendje § Een plastic eendje blijft juist drijven. Een steen zinkt.|Een blad|Een steen is zwaarder dan het water dat hij wegduwt. Hij zakt naar de bodem.',
 '1|eigen|{p_sleutel}Waarvan is een sleutel gemaakt?|Van metaal|Van papier|Van wol|Van ijs § IJs smelt in je zak. Een sleutel is van metaal.|Metaal is hard en sterk.',
 '1|eigen|Welk ding is van papier?|Een boek|Een vork|Een fles § Een fles is van glas of plastic. Een boek is van papier.|Een fiets|Papier wordt gemaakt van hout.',
 '2|eigen|Welk materiaal maak je van hout?|Papier|Glas § Glas wordt gemaakt van zand, niet van hout. Papier maak je van houtvezels.|IJzer|Plastic § Plastic wordt van aardolie gemaakt. Papier maak je van hout.|Hout bestaat uit vezels. In een papierfabriek worden die vezels met water fijngemalen en tot dunne vellen geperst.',
 '2|eigen|Waarom zijn elektriciteitskabels omhuld met plastic?|Plastic laat geen stroom door|Plastic is mooi gekleurd § De kleur is niet de reden. Plastic laat geen stroom door, dus je krijgt geen schok.|Plastic geleidt stroom heel goed § Dit is andersom: plastic laat geen stroom door, en daarom zit het om de kabel.|Plastic maakt de kabel zwaarder|Het plastic beschermt je tegen een schok.',
 '2|eigen|Welk materiaal kun je goed buigen en uitrekken?|Elastiek|Glas § Glas breekt als je het buigt of uitrekt. Elastiek kun je goed uitrekken.|Steen|Hout § Hout kun je een klein beetje buigen, maar niet uitrekken. Elastiek wel.|Elastiek is van rubber en is rekbaar.',
 '2|eigen|Waarom zijn ramen van glas en niet van hout?|Glas laat licht door|Glas is zachter § Glas is niet zacht, het is hard en breekbaar. Het gaat om licht doorlaten.|Glas is goedkoper dan alles § Glas is niet altijd goedkoper. Het belangrijkste is dat glas licht doorlaat.|Glas geleidt stroom|Door glas komt daglicht naar binnen.',
 '2|eigen|Welk materiaal is door de mens gemaakt?|Plastic|Wol § Wol groeit op een schaap, dus het is een natuurlijk materiaal. Plastic is door mensen gemaakt.|Hout § Hout groeit aan bomen. Plastic wordt in een fabriek gemaakt.|Katoen|Plastic komt niet zo in de natuur voor. Mensen maken het in een fabriek, meestal van aardolie.',
 '3|eigen|Waarom is een fietsframe vaak van aluminium?|Aluminium is licht en sterk en roest niet|Aluminium is doorzichtig en mooi § Aluminium is niet doorzichtig. Het is licht, sterk en roest niet.|Aluminium geleidt helemaal geen warmte § Aluminium geleidt warmte juist goed. Het is gekozen omdat het licht en sterk is.|Aluminium is zacht en buigt als rubber|Aluminium heeft een kleine dichtheid, dus het frame is licht. Het is toch sterk genoeg en roest niet zoals ijzer.',
 '3|eigen|Hoe voorkom je dat ijzer roest?|Het verven of in een laagje vet zetten|Het elke dag nat houden met water § Water laat ijzer juist sneller roesten. Een laagje verf of vet houdt het water weg.|Het de hele dag in de zon leggen § Zon houdt roest niet tegen. Verf of vet houdt water en zuurstof weg van het ijzer.|Het in een bak zout water leggen|Verf houdt water en zuurstof weg van het ijzer.',
 '3|eigen|Welke stof heeft de kleinste dichtheid?|Kurk|IJzer § IJzer zinkt meteen in water: het heeft een grote dichtheid. Kurk drijft en heeft de kleinste.|Steen|Glas § Glas zinkt in water. Kurk is veel lichter voor zijn grootte.|Kurk drijft heel goed op water.',
 '3|eigen|Waarom drijft een ijsblokje in je glas?|IJs heeft een kleinere dichtheid dan water|IJs is warmer dan het water eromheen § IJs is juist kouder dan het water. Het drijft omdat de dichtheid kleiner is.|IJs bevat lucht, en zonder lucht zinkt het § IJs zonder luchtbelletjes drijft ook. Water zet uit als het bevriest.|IJs heeft een grotere dichtheid dan water|Als water bevriest, zet het uit. Daardoor is ijs lichter per cm³.',
 '3|eigen|Welk afval hoort NIET bij het plastic afval?|Een glazen pot|Een lege shampoofles § Een shampoofles is van plastic, dus die hoort juist bij het plastic afval. Glas niet.|Een chipszak § Een chipszak is van plastic en mag wel bij het plastic. De glazen pot hoort in de glasbak.|Een plastic tasje|Glas wordt apart ingezameld en gesmolten tot nieuw glas. In het plastic afval maakt het de machines kapot.',
 '4|eigen|Een stof heeft een dichtheid van 7,9 g/cm³. Welke stof kan het zijn?|IJzer|Water § Water heeft een dichtheid van 1,0 g/cm³. 7,9 g/cm³ is veel zwaarder: dat is ijzer.|Kurk|Aluminium § Aluminium is veel lichter: ongeveer 2,7 g/cm³. IJzer is 7,9 g/cm³.|IJzer heeft een dichtheid van ongeveer 7,9 g/cm³.',
 '4|eigen|Welke stof is een verbinding?|Water (H₂O)|Zuurstof (O₂) § Zuurstof bestaat uit één soort atoom. Een verbinding heeft er minstens twee.|IJzer (Fe) § IJzer bestaat uit één soort atoom: het is een element. Water bestaat uit waterstof en zuurstof.|Goud (Au)|Water bestaat uit waterstof- en zuurstofatomen die aan elkaar vastzitten.',
 // vast, vloeibaar en gas
 '1|fase|Wat gebeurt er met water in de vriezer?|Het wordt ijs|Het wordt warm|Het verdwijnt § Water verdwijnt niet in de vriezer. Het bevriest tot ijs.|Het wordt melk|In de vriezer bevriest water tot ijs.',
 '1|fase|Wat is vast?|Een steen|Water § Water kun je schenken, dus het is vloeibaar. Een steen is vast.|Melk|Lucht|Een vaste stof houdt zijn eigen vorm.',
 '1|fase|Welke van deze is een gas?|Lucht|Een steen|Water § Water uit de kraan is vloeibaar. Lucht is een gas.|Een appel|Lucht zie je niet, maar het is er wel.',
 '1|fase|{p_sneeuwpop}Wat gebeurt er met een sneeuwpop als het gaat dooien?|Hij smelt|Hij wordt groter § Bij dooien wordt het warmer. Een sneeuwpop wordt dan kleiner, niet groter.|Hij wordt harder|Er gebeurt niets|Bij dooi is het warmer dan 0 °C. Dan smelt sneeuw.',
 '1|fase|Je blaast tegen een koud raam. Wat zie je?|Het raam wordt beslagen|Het raam wordt warm § Je adem is warm, maar het koude raam wordt er niet warm van. Het beslaat.|Het raam breekt|Er gebeurt niets|Je adem bevat waterdamp. Die wordt tegen het koude raam weer water.',
 '2|fase|Waarom is een vloeistof in een fles anders van vorm dan in een glas?|Een vloeistof neemt de vorm aan van wat hem vasthoudt|Een vloeistof krimpt een beetje als je hem in een fles doet § Een vloeistof krimpt niet in een fles. Hij neemt gewoon de vorm aan van de fles.|Een vloeistof is eigenlijk een vaste stof die zacht is|Een vloeistof heeft altijd dezelfde vorm, het lijkt alleen anders § De vloeistof verandert echt van vorm. Hij past zich aan het glas of de fles aan.|Een vloeistof stroomt en vult de onderkant van de bak.',
 '2|fase|Hoe heet het als kaarsvet na het branden weer hard wordt?|Stollen|Smelten § Smelten is van hard naar vloeibaar. Hard worden heet stollen.|Verdampen § Verdampen is van vloeibaar naar gas. Kaarsvet dat hard wordt, stolt.|Condenseren|Vloeibaar kaarsvet stolt als het afkoelt.',
 '2|fase|Waarom strooien ze zout op de weg als het vriest?|Zout water bevriest pas bij een lagere temperatuur|Zout maakt de weg warm, net als een kachel § Zout maakt de weg niet warm. Zout water bevriest pas bij een lagere temperatuur.|Zout smelt in de zon en wordt dan water § Zout smelt niet in de zon. Zout water bevriest pas bij een lagere temperatuur.|Zout zuigt al het water op, zodat de weg droog is|Zo ontstaat er minder snel ijs op de weg.',
 '2|fase|Bij welke temperatuur bevriest water?|0 °C|100 °C § Bij 100 °C kookt water. Bevriezen doet het bij 0 °C.|10 °C § Bij 10 °C is water nog vloeibaar. Water bevriest bij 0 °C.|-100 °C|Onder 0 °C wordt water ijs.',
 '3|fase|Waarom laten ze tussen stukken spoorrails een kleine ruimte?|Rails zetten uit als het warm is|Om regenwater af te kunnen voeren § Het gaat niet om water. Rails worden langer als het warm is.|Zodat de trein harder kan rijden § De ruimte is er niet voor snelheid. Rails zetten uit in de warmte en hebben dan ruimte nodig.|Om ijzer en geld te besparen|Zonder ruimte zouden de rails krom trekken bij hitte.',
 '3|fase|Waarom ruik je parfum aan de andere kant van de kamer?|Geurdeeltjes verspreiden zich door de lucht|De lucht in de kamer wordt warmer § Warmte helpt een beetje, maar de geurdeeltjes bewegen zelf door de lucht.|Parfum maakt de lucht zwaarder en dikker § Parfum maakt de lucht niet dikker. Geurdeeltjes bewegen en verspreiden zich door de kamer.|Je neus wordt groter als je iets lekkers ruikt|Gasdeeltjes bewegen vrij en verspreiden zich.',
 '3|fase|Wat gebeurt er met een ballon die je in de vriezer legt?|Hij wordt kleiner|Hij wordt groter § Kou laat de lucht in de ballon juist krimpen. Hij wordt kleiner.|Hij knapt § In de kou bewegen de deeltjes langzamer en wordt de ballon kleiner. Hij knapt niet.|Er gebeurt niets|Koude gasdeeltjes bewegen langzamer en nemen minder ruimte in.',
 '3|fase|Wat is een oplossing?|Een vloeistof waarin een stof zo verdeeld is dat je hem niet meer ziet|Een mengsel van zand en water waarin het zand naar de bodem zakt § Bij zand in water zie je het zand nog. Dat is geen oplossing.|Een vaste stof die in water wel zichtbaar blijft, zoals krijt § Krijt in water blijft zichtbaar: dat is geen oplossing. In een oplossing zie je de stof niet meer.|Een gas dat in een dichte fles wordt bewaard, zoals in frisdrank|Suiker in thee is een oplossing.',
 '3|fase|Welke vloeistof kan veel verschillende stoffen oplossen en heet daarom een goed oplosmiddel?|Water|Olie § Olie lost heel weinig stoffen op en mengt niet met water. Water lost veel op.|Kwik § Kwik is een vloeibaar metaal en giftig. Water lost juist veel stoffen op.|Melk|Suiker, zout en veel andere stoffen lossen op in water.',
 '4|fase|Wat gebeurt er met de deeltjes zelf als ijs smelt?|Ze blijven hetzelfde, maar bewegen meer en raken los van hun vaste plek|Ze worden groter en duwen elkaar uit elkaar, zodat het ijs vloeibaar wordt § De deeltjes zelf worden niet groter. Ze bewegen meer en raken los.|Ze veranderen in andere deeltjes, die we waterdeeltjes noemen § De deeltjes blijven waterdeeltjes, ook in ijs. Ze bewegen alleen meer.|Ze verdwijnen voor een deel, daarom is water minder zwaar dan ijs|Bij een faseovergang veranderen de deeltjes zelf niet.',
 '4|fase|Waarom duurt het lang voordat een pan water kookt?|Er is veel energie nodig om water te verwarmen|Water geleidt helemaal geen warmte § Water geleidt wel warmte, maar het kost veel energie om het op te warmen.|De pan houdt de warmte van het vuur tegen § Een pan houdt warmte niet tegen; metaal geleidt juist goed. Water heeft veel energie nodig.|Water kookt pas bij 200 °C|Water heeft veel energie nodig om warmer te worden.',
 '4|fase|Waarom kookt water hoog in de bergen bij minder dan 100 °C?|De luchtdruk is daar lager|Het water is daar zouter § Bergwater is niet zouter. De luchtdruk is daar lager, dus water kookt eerder.|Het is daar kouder § Het is er wel kouder, maar dat is niet de reden. De lagere luchtdruk is het.|Er is daar meer zuurstof|Bij een lagere druk ontsnappen de waterdeeltjes makkelijker.',
 '4|fase|Hoe heet het als een gas direct een vaste stof wordt, zoals bij rijp op het gras?|Rijpen (desublimeren)|Stollen (bevriezen) § Bij stollen wordt een vloeistof vast. Bij rijp wordt waterdamp meteen ijs.|Condenseren § Condenseren is van gas naar vloeibaar. Bij rijp gaat het gas direct naar vast.|Smelten|In een koude nacht wordt waterdamp uit de lucht meteen ijs, zonder eerst water te worden. Dat heet rijpen.',
 // mengen, scheiden en reacties
 '1|reactie|Wat gebeurt er met suiker in je thee als je roert?|Het verdwijnt in de thee (het lost op)|Het wordt groter en zwaarder|Het wordt zout door het roeren|Het gaat bovenop de thee drijven § Suiker blijft niet bovenop drijven. Het lost op in de thee.|De suiker is er nog wel. Je proeft het nog.',
 '1|reactie|Wat gebeurt er als je gele en blauwe verf mengt?|Je krijgt groen|Je krijgt rood § Rood is zelf een basiskleur. Geel en blauw samen maken groen.|Je krijgt wit|Er gebeurt niets|Gemengde verf krijgt een nieuwe kleur.',
 '1|reactie|{p_ei}Wat gebeurt er met een ei als je het kookt?|Het wordt hard|Het wordt vloeibaar § Een ei wordt bij koken juist hard, niet vloeibaar.|Het verdwijnt|Het wordt een kuiken|Een gekookt ei wordt nooit meer rauw.',
 '1|reactie|Hoe haal je spijkers uit een bak met zand?|Met een magneet|Met een zeef met grote gaten § Spijkers en zand gaan allebei door grote gaten. Een magneet pakt alleen de spijkers.|Met water|Door te blazen|Een magneet trekt de ijzeren spijkers aan.',
 '1|reactie|{p_brood}Wat gebeurt er met brood dat te lang in de broodrooster zit?|Het wordt zwart|Het wordt wit § Te lang roosteren maakt het brood donker en zwart, niet wit.|Het wordt nat|Het wordt groter|Het brood verbrandt een beetje.',
 '2|reactie|Wat doe je als er brand is in huis?|Meteen naar buiten gaan en 112 bellen|Je spullen bij elkaar zoeken § Spullen zoeken kost tijd en is gevaarlijk. Ga meteen naar buiten.|Je verstoppen onder je bed § Onder je bed vinden brandweermensen je moeilijk. Ga meteen naar buiten en bel 112.|Het vuur zelf proberen uit te blazen|Rook is giftig en een brand groeit heel snel. Ga dus eerst naar buiten, en bel dan 112. Spullen laat je achter.',
 '2|reactie|Waarom maak je een kampvuur nooit bij droog gras?|Het vuur kan zich snel verspreiden|Droog gras dooft het vuur meteen § Droog gras dooft niets. Het brandt juist heel snel.|Droog gras maakt het vuur kouder § Droog gras maakt vuur niet kouder. Het brandt juist heel snel.|Het mag alleen als het regent|Droog gras vat heel makkelijk vlam. Eén vonk kan het gras aansteken, en dan verspreidt het vuur zich snel.',
 '2|reactie|Hoe haal je theeblaadjes uit de thee?|Met een theezeefje|Met een magneet § Theeblaadjes zijn niet magnetisch. Je zeeft ze eruit.|Door te koken § Door koken blijven de blaadjes in de thee. Gebruik een zeefje.|Door het te bevriezen|De blaadjes blijven in de zeef achter.',
 '2|reactie|Welke verandering kun je niet meer terugdraaien?|Een papiertje verbranden|IJs laten smelten § IJs dat gesmolten is, kun je weer laten bevriezen. As kun je nooit meer papier maken.|Water bevriezen|Chocolade laten smelten § Gesmolten chocolade wordt weer vast als hij afkoelt. Dat kun je terugdraaien.|Bij verbranden reageert het papier met zuurstof. Er ontstaan nieuwe stoffen, zoals as en rook, en daar maak je geen papier meer van.',
 '3|reactie|Wat ontstaat er als een kaars brandt?|Koolstofdioxide en water|Zuurstof en zand § Er ontstaat geen zuurstof, die wordt juist gebruikt. Er ontstaan koolstofdioxide en water.|Alleen rook en roet|Niets, de kaars verdwijnt § Een kaars verdwijnt niet zomaar. Het kaarsvet reageert tot koolstofdioxide en water.|Kaarsvet bestaat uit koolstof en waterstof. Met zuurstof uit de lucht wordt dat koolstofdioxide en waterdamp.',
 '3|reactie|Waarom moet je een gesneden appel met citroensap besprenkelen?|Het citroensap remt de reactie met zuurstof|Het citroensap maakt de appel zoeter § Citroensap maakt de appel niet zoeter. Het remt de reactie met zuurstof.|Het citroensap maakt de appel warmer § Citroensap maakt de appel niet warmer. Het remt de reactie met zuurstof, zodat hij minder snel bruin wordt.|Het citroensap laat de appel verder groeien|Zo wordt de appel minder snel bruin.',
 '3|reactie|Hoe zie je dat er bij het bakken van een cake een reactie is gebeurd?|Er ontstaan gasbelletjes en de kleur en geur veranderen|De cake weegt na het bakken precies evenveel als het beslag § Gelijke massa zie je niet aan de cake. Belletjes, kleur en geur laten zien dat er een reactie is.|De cake wordt in de oven kouder dan het beslag|Er gebeurt niets, het beslag wordt alleen warm § Het beslag wordt echt iets anders: je kunt het niet terug veranderen.|Het beslag verandert in een nieuwe stof.',
 '3|reactie|Welke stof heeft een brand nodig uit de lucht?|Zuurstof|Stikstof § Stikstof doet niet mee bij verbranden. Een brand heeft zuurstof nodig.|Koolstofdioxide § Koolstofdioxide dooft een vuur juist. Een brand heeft zuurstof nodig.|Waterdamp|Voor vuur heb je brandstof, warmte en zuurstof nodig. Haal je de zuurstof weg, bijvoorbeeld met een deksel, dan dooft het vuur.',
 '4|reactie|Welke pH heeft een basische oplossing, zoals zeep?|Groter dan 7|Precies 7 § Precies 7 is neutraal, zoals zuiver water. Basisch is hoger dan 7.|Kleiner dan 7 § Kleiner dan 7 is zuur. Basisch is groter dan 7.|Altijd 0|Basisch is boven 7, zuur onder 7.'
]);

// ---------- invulvragen (vanaf groep 5) ----------
INVUL.push(...[
 '2|S|eigen|Hoe heet een materiaal dat warmte of stroom goed doorlaat?|geleider|een geleider|isolator § Een isolator laat juist weinig door. Goed doorlaten doet een geleider.;magneet;plastic|Metalen zijn goede geleiders.',
 '2|S|eigen|Van welk materiaal maak je papier?|hout|houtvezels|glas;plastic § Plastic maak je van aardolie. Papier maak je van hout.;ijzer|Papier wordt gemaakt van houtvezels.',
 '3|S|eigen|Hoe heet hoeveel massa er in een volume zit?|dichtheid|de dichtheid|gewicht § Gewicht is een kracht. Massa per volume heet dichtheid.;massa;volume|Dichtheid = massa : volume.',
 '3|S|eigen|Welk metaal roest als het nat wordt?|ijzer|het ijzer|goud;aluminium § Aluminium roest niet zoals ijzer. IJzer wordt bruin van roest.;koper|Roest ontstaat als ijzer met water en zuurstof reageert.',
 '3|S|eigen|Hoe heet het als je van oud materiaal nieuwe producten maakt?|recyclen|recycling;hergebruiken|verbranden;weggooien;smelten § Smelten kan een stap bij recyclen zijn, maar het woord is recyclen.|Recyclen bespaart grondstoffen.',
 '3|S|eigen|Welk metaal zit in elektriciteitsdraden omdat het stroom goed geleidt?|koper|het koper|ijzer § IJzer geleidt minder goed en roest. In draden zit koper.;goud;lood|Koper is een heel goede geleider.',
 '3|S|eigen|In welke eenheid meet je massa?|gram|g;kilogram;kg|liter § In liter meet je inhoud. Massa meet je in gram.;meter;graden|Massa meet je in gram of kilogram.',
 '3|S|eigen|Welk afval gaat in de glasbak?|glas|glazen potten;flessen|plastic;papier;blik § Blik mag bij het plastic en blik, niet in de glasbak.|Glas kun je smelten en opnieuw gebruiken.',
 '4|S|eigen|Uit welke deeltjes bestaan alle stoffen?|atomen|atoom;moleculen|cellen § Cellen zijn er alleen in levende dingen. Alle stoffen bestaan uit atomen.;kristallen;korrels|Alle stoffen zijn opgebouwd uit atomen.',
 '4|S|eigen|Hoe heet een stof uit twee of meer soorten atomen die aan elkaar vastzitten?|verbinding|een verbinding|element;mengsel § In een mengsel zitten stoffen los door elkaar. Vastzittende atomen: verbinding.;legering|Water is een verbinding van waterstof en zuurstof.',
 '2|S|fase|Hoe heet het als vloeibaar kaarsvet weer vast wordt?|stollen|bevriezen;stolt|smelten § Smelten is andersom: van vast naar vloeibaar.;verdampen;condenseren|Stollen is van vloeibaar naar vast.',
 '2|S|fase|Bij hoeveel graden Celsius bevriest water?|0|nul;0 graden|100 § Bij 100 graden kookt water. Bevriezen doet het bij 0 graden.;10;37|Onder 0 °C wordt water ijs.',
 '3|S|fase|Wat doen de deeltjes van een stof als hij afkoelt?|langzamer bewegen|langzamer;trager bewegen|sneller bewegen;groter worden § De deeltjes zelf veranderen niet van grootte. Ze bewegen langzamer.;verdwijnen|Hoe kouder, hoe langzamer de deeltjes.',
 '3|S|fase|Hoe heet het als een stof meer ruimte inneemt door warmte?|uitzetten|uitzetting;zet uit|krimpen § Krimpen is kleiner worden, bij afkoelen. Door warmte zet een stof uit.;smelten;stollen|Daarom zitten er naden in bruggen.',
 '3|S|fase|Hoe heet het als suiker zich in water verdeelt en je het niet meer ziet?|oplossen|lost op;oplossing|smelten § Smelten vraagt warmte en gebeurt ook zonder water. In water lost suiker op.;verdampen;bezinken|Suiker lost op in thee.',
 '3|S|fase|In welke fase liggen de deeltjes op een vaste plek?|vast|vaste stof;de vaste fase|vloeibaar § In een vloeistof schuiven de deeltjes langs elkaar. Een vaste plek: vast.;gas;damp|In een vaste stof trillen de deeltjes op hun plek.',
 '3|S|fase|In welke fase vliegen de deeltjes vrij en ver uit elkaar rond?|gas|gasvormig;een gas|vast;vloeibaar § In een vloeistof liggen de deeltjes nog dicht bij elkaar. Ver uit elkaar: gas.;oplossing|Een gas vult de hele ruimte.',
 '3|S|fase|Welke vloeistof gebruik je het vaakst om iets in op te lossen?|water|het water|olie § Olie lost weinig stoffen op. Water gebruik je het vaakst.;melk;azijn|Water is een heel goed oplosmiddel.',
 '4|S|fase|Hoe heet het als een gas direct een vaste stof wordt?|rijpen|desublimeren;desublimatie|sublimeren § Sublimeren is andersom: van vast meteen naar gas. Van gas naar vast heet rijpen.;stollen;condenseren|Zo ontstaat rijp op koude ochtenden.',
 '4|S|fase|Hoe heet de vloeistof waarin een stof oplost?|oplosmiddel|het oplosmiddel|oplossing § De oplossing is het geheel. De vloeistof zelf heet het oplosmiddel.;mengsel;suspensie|In zout water is water het oplosmiddel.',
 '2|S|reactie|Met welke methode haal je zout terug uit zout water?|indampen|verdampen;het water laten verdampen|filtreren § Opgelost zout gaat dwars door een filter. Laat het water verdampen: indampen.;zeven;bezinken|Het water verdampt, het zout blijft over.',
 '2|S|reactie|Wat heeft een vuur nodig naast brandstof en zuurstof?|warmte|hitte;ontbrandingstemperatuur|water;zand;wind § Wind kan een vuur aanwakkeren, maar het derde nodige ding is warmte.|Samen heten ze de branddriehoek.',
 '3|S|reactie|Welk gas ontstaat als hout of aardgas verbrandt?|koolstofdioxide|CO2;kooldioxide|zuurstof § Zuurstof wordt juist opgebruikt. Er ontstaat koolstofdioxide.;stikstof;waterstof|Bij verbranden ontstaan koolstofdioxide en water.',
 '3|S|reactie|Hoe heet een verandering waarbij nieuwe stoffen ontstaan?|chemische reactie|reactie;een chemische reactie|mengsel;oplossing;faseovergang § Bij een faseovergang blijft het dezelfde stof. Nieuwe stoffen: chemische reactie.|Verbranden en roesten zijn chemische reacties.',
 '3|S|reactie|Hoe heet een reactie van een stof met zuurstof waarbij vuur ontstaat?|verbranding|verbranden|ontleding § Bij ontleding valt een stof uiteen. Met zuurstof en vuur: verbranding.;oplossen;smelten|Bij verbranding komt warmte en licht vrij.',
 '3|S|reactie|Welk gas ontstaat als je azijn bij bakpoeder doet?|koolstofdioxide|CO2;kooldioxide|zuurstof § De bellen zijn geen zuurstof. Het is koolstofdioxide.;waterstof;stikstof|Daarom gaat het bruisen.',
 '3|S|reactie|Hoe heet het als stoffen door elkaar zitten en je ze nog kunt scheiden?|mengsel|een mengsel|verbinding § In een verbinding zitten atomen vast. Los door elkaar en te scheiden: mengsel.;element;reactie|In een mengsel blijven de stoffen dezelfde.',
 '3|S|reactie|Welk gas uit de lucht maakt een gesneden appel bruin?|zuurstof|O2|stikstof;koolstofdioxide § Er is maar weinig koolstofdioxide in de lucht. Zuurstof maakt de appel bruin.;waterdamp|Stoffen in de appel reageren met zuurstof.',
 '4|S|reactie|Hoe heet een stof die een reactie versnelt zonder zelf op te raken?|katalysator|een katalysator|oplosmiddel;brandstof;indicator § Een indicator laat met een kleur iets zien. Versnellen doet een katalysator.|In een auto zit een katalysator voor schonere uitlaatgassen.',
 '4|S|reactie|Hoe heten de stoffen die bij een reactie ontstaan?|reactieproducten|reactieproduct|beginstoffen § Beginstoffen heb je vooraf. Wat ontstaat zijn reactieproducten.;katalysatoren;mengsels|De beginstoffen verdwijnen, de reactieproducten ontstaan.'
].map(invulRegel));

// ---------- koppelen en volgorde ----------
KOPPEL.push(...[
 '2|S|eigen|kurk|drijft op water','2|S|eigen|magneet|trekt ijzer aan','2|S|eigen|katoen|komt van een plant','2|S|eigen|rubber|kun je buigen en rekken','2|S|eigen|aardolie|daar maak je plastic van',
 '1|S|fase|ijsje in de zon|smelt','1|S|fase|plas na een zonnige dag|verdampt','1|S|fase|water in de vriezer|bevriest','1|S|fase|kaarsvet dat afkoelt|wordt weer hard','1|S|fase|spiegel na het douchen|wordt beslagen',
 '3|S|fase|uitzetten|meer ruimte innemen door warmte','3|S|fase|krimpen|minder ruimte innemen door kou','3|S|fase|kookpunt van water|100 graden Celsius','3|S|fase|waterdamp|water als gas','3|S|fase|rijp|ijslaagje op het gras',
 '1|S|reactie|kampvuur|hout wordt as','1|S|reactie|oude appel|gaat rotten','1|S|reactie|cake bakken|beslag wordt cake','1|S|reactie|fiets in de regen|gaat roesten','1|S|reactie|zeef|haalt pitjes uit sap',
 '3|S|reactie|verbranden|reageren met zuurstof en vuur','3|S|reactie|roesten|ijzer reageert met water en zuurstof','3|S|reactie|bruisen|er ontstaat een gas','3|S|reactie|chemische reactie|er ontstaan nieuwe stoffen','3|S|reactie|mengsel|de stoffen blijven dezelfde'
].map(x=>{ const d=x.split('|'); return {b:+d[0],dom:d[1],sub:d[2],l:d[3],r:d[4]} }));
VOLGORDE.push(...[
 '2|S|eigen|Zet op volgorde van kleine naar grote dichtheid.|kurk > water > glas > ijzer',
 '3|S|eigen|Zet in de goede volgorde: zo wordt een oude plastic fles een nieuwe.|in de plasticbak > sorteren > wassen en vermalen > smelten > nieuwe fles maken',
 '2|S|fase|Zet in de goede volgorde: zo gaat het water in een pan op het vuur.|koud water > warm water > water kookt > waterdamp',
 '4|S|fase|Zet de fasen op volgorde van weinig naar veel beweging van de deeltjes.|vast > vloeibaar > gas',
 '2|S|reactie|Zet in de goede volgorde: zo maak je schoon water van modderig water.|laten staan zodat de modder zakt > bovenste water afschenken > filtreren > helder water',
 '4|S|reactie|Zet in de goede volgorde: zo werkt destilleren.|mengsel verwarmen > stof met het laagste kookpunt verdampt > damp koelt af in de koeler > vloeistof druppelt in de opvangbeker'
].map(x=>{ const d=x.split('|'); return {b:+d[0],dom:d[1],sub:d[2],vraag:d[3],delen:d[4].split('>').map(y=>y.trim())} }));

// ===== Verdieping Krachten en energie (10-12-2026): uitleg vooraf, meer vragen per band en meer vraagvormen =====

// ---------- uitleg vooraf (zie intro.js) ----------
intro('K','kracht',1,'Een kracht is een duw of een trek. | Als je tegen een bal trapt, gaat hij rollen. Als je een bal loslaat, valt hij naar beneden. | Op ijs glijd je makkelijk uit, want ijs is glad. Een magneet trekt dingen van ijzer naar zich toe.',
  'kracht = duwen of trekken; vallen = naar beneden gaan; glad = je glijdt er makkelijk over; magneet = trekt ijzer aan');
intro('K','kracht',2,'Er zijn verschillende krachten. De zwaartekracht trekt alles naar beneden. Wrijving remt een beweging af. | Een magneet heeft een noordpool en een zuidpool. Ongelijke polen trekken elkaar aan, gelijke polen duwen elkaar weg. | Met een hefboom, zoals een lange stok, kun je iets zwaars makkelijker optillen.',
  'zwaartekracht = trekt alles naar de aarde; wrijving = remt beweging af; magneetpool = uiteinde van een magneet; hefboom = stok of staaf waarmee je je kracht vergroot');
intro('K','kracht',3,'Kracht meet je in newton (N), bijvoorbeeld met een veerunster. | Als krachten in evenwicht zijn, verandert er niets aan de beweging. Zijn ze niet in evenwicht, dan gaat iets sneller, langzamer of een andere kant op. | Luchtweerstand remt vallende dingen af. Met een katrol of hefboom heb je minder kracht nodig.',
  'newton = eenheid van kracht; veerunster = meet kracht met een veer; evenwicht = krachten heffen elkaar op; katrol = wiel met een touw om iets op te hijsen; luchtweerstand = wrijving met de lucht');
intro('K','kracht',4,'Snelheid bereken je met snelheid = afstand : tijd. | Massa is hoeveel stof er is (in kg); gewicht is de kracht waarmee iets op een ondergrond drukt (in N). Op aarde is de zwaartekracht op 1 kg ongeveer 10 N. | Druk is kracht gedeeld door oppervlakte. Voor een hefboom geldt: kracht × arm aan de ene kant = kracht × arm aan de andere kant.',
  'snelheid = afstand per tijd; massa = hoeveelheid stof in kg; gewicht = kracht op de ondergrond in N; druk = kracht per oppervlakte, in pascal; traagheid = een voorwerp wil blijven doen wat het deed');
intro('K','licht',1,'Licht komt van de zon of van een lamp. | Als iets het licht tegenhoudt, zie je een schaduw. In een spiegel zie je jezelf. | Geluid ontstaat als iets trilt, zoals het vel van een trommel. Met je oren hoor je het geluid.',
  'licht = daardoor kun je zien; schaduw = donkere plek achter iets dat licht tegenhoudt; spiegel = daarin zie je jezelf; trillen = heel snel heen en weer bewegen');
intro('K','licht',2,'Licht gaat in rechte lijnen. Daarom ontstaat er een schaduw. Een spiegel kaatst licht terug. | Geluid ontstaat door trillingen en gaat door lucht, water en vaste stoffen. Kaatst geluid terug, dan hoor je een echo. | Licht gaat veel sneller dan geluid. Daarom zie je de bliksem eerder dan je de donder hoort.',
  'terugkaatsen = weerkaatsen, zoals licht op een spiegel; echo = teruggekaatst geluid; toonhoogte = hoe hoog of laag een geluid is; prisma = splitst licht in kleuren');
intro('K','licht',3,'Wit licht bestaat uit alle kleuren van de regenboog. Een rode appel kaatst vooral rood licht terug. | Als licht van lucht in water of glas gaat, verandert het van richting: breking. Lenzen gebruiken breking. Een bolle lens maakt dingen groter. | Geluid heeft lucht of een andere stof nodig. In de ruimte hoor je daarom niets. Te hard geluid beschadigt je oren.',
  'breking = licht verandert van richting; bolle lens = in het midden dikker dan aan de rand; kleur = het licht dat iets terugkaatst; gehoorschade = blijvende schade aan je oren door hard geluid');
intro('K','licht',4,'De frequentie van een geluid is het aantal trillingen per seconde, in hertz. Hoe hoger de frequentie, hoe hoger de toon. Hoe hard geluid is, meet je in decibel. | Bij terugkaatsing is de hoek van inval gelijk aan de hoek van terugkaatsing. Een bolle lens brengt evenwijdige stralen samen in het brandpunt. | Licht gaat ongeveer 300.000 km per seconde, geluid in lucht ongeveer 340 meter per seconde.',
  'frequentie = trillingen per seconde, in hertz; decibel = maat voor hoe hard geluid is; brandpunt = punt waar een lens lichtstralen samenbrengt; absorptie = licht opnemen in plaats van terugkaatsen');
intro('K','energie',1,'Je hebt energie nodig om te rennen en te spelen. Die energie haal je uit je eten. | Een zaklamp werkt op een batterij. De zon geeft licht en warmte. | Stroom is handig, maar ook gevaarlijk. Steek nooit iets in een stopcontact. Doe het licht uit als je de kamer uitgaat: zo bespaar je energie.',
  'energie = wat je nodig hebt om iets te doen; batterij = geeft stroom; stroom = elektriciteit; besparen = minder gebruiken');
intro('K','energie',2,'Energie kan van de ene soort in de andere veranderen. Een lamp maakt van stroom licht, een windmolen maakt van beweging stroom. | Een lampje brandt alleen in een gesloten stroomkring. Met een schakelaar maak je de kring open of dicht. | Aardgas, aardolie en steenkool raken op. Zon en wind raken nooit op.',
  'stroomkring = gesloten rondje waardoor stroom loopt; schakelaar = maakt de stroomkring open of dicht; fossiele brandstof = aardgas, aardolie of steenkool; duurzame energie = energie die niet opraakt');
intro('K','energie',3,'Energie gaat nooit verloren, ze wordt alleen omgezet. Vaak gaat een deel verloren als warmte. | In een serieschakeling loopt de stroom door één weg. In een parallelschakeling heeft de stroom meer wegen. | Als je fossiele brandstoffen verbrandt, komt koolstofdioxide vrij. Dat versterkt het broeikaseffect. Daarom kiezen we steeds vaker voor zon en wind.',
  'omzetten = van de ene energiesoort naar de andere; serieschakeling = alles achter elkaar in één kring; parallelschakeling = naast elkaar, meer wegen voor de stroom; elektromagneet = magneet die werkt met stroom');
intro('K','energie',4,'Elektrische stroom heeft een spanning (volt) en een stroomsterkte (ampère). Het vermogen is P = U × I, in watt. De energie bereken je met E = P × t. | De wet van Ohm zegt: U = I × R, met R de weerstand in ohm. | Het rendement is het deel van de energie dat nuttig wordt gebruikt. Een zekering of aardlekschakelaar beschermt je tegen gevaarlijke situaties.',
  'spanning = hoe hard de stroom wordt aangeduwd, in volt; stroomsterkte = hoeveel stroom er loopt, in ampère; vermogen = energie per seconde, in watt; weerstand = hoe moeilijk stroom erdoor gaat, in ohm; rendement = nuttige energie gedeeld door totale energie');

// ---------- meer meerkeuzevragen ----------
vragen('K',[
 // krachten en bewegen
 '1|kracht|{p_slee}Hoe krijg je een slee de heuvel op?|Je trekt hem aan het touw|Je blaast er hard tegen § Blazen is veel te weinig kracht voor een slee. Je moet hem trekken.|Je kijkt er heel lang naar|Je zingt er een liedje bij|Trekken is een kracht.',
 '1|kracht|Waarom rolt een bal van een helling naar beneden?|De aarde trekt hem naar beneden|De wind blaast hem altijd|De bal wil graag rollen § Een bal wil niets. De aarde trekt hem naar beneden.|Iemand duwt hem altijd|Alles wordt naar beneden getrokken.',
 '1|kracht|Wat gebeurt er als je hard tegen een bal trapt?|Hij gaat ver en snel|Hij blijft liggen|Hij wordt groter|Hij gaat zachter rollen § Een harde trap geeft juist een grote kracht. De bal gaat snel.|Hoe harder je trapt, hoe sneller de bal gaat.',
 '1|kracht|{p_voetbal}Waarom heb je noppen onder je voetbalschoenen?|Zodat je niet uitglijdt op het gras|Zodat je veel harder kunt schoppen § Noppen zijn er voor grip op het gras, niet om harder te schoppen.|Omdat het er mooi en stoer uitziet|Zodat je voeten niet nat worden|Noppen geven grip.',
 '1|kracht|Wat trekt een magneet NIET aan?|Een houten blokje|Een ijzeren spijker|Een paperclip van ijzer § Een paperclip van ijzer trekt een magneet wel aan. Hout niet.|Een ijzeren schroef|Een magneet trekt alleen bepaalde metalen aan, zoals ijzer.',
 '1|kracht|Hoe stop je met fietsen?|Je knijpt in je remmen|Je trapt harder § Harder trappen maakt je juist sneller. Met de rem stop je.|Je laat het stuur los|Je gaat staan op de trappers|Remmen zorgen voor wrijving.',
 '2|kracht|Waarom is het moeilijk een zware kast over de vloer te duwen?|Er is veel wrijving tussen de kast en de vloer|Er werkt geen zwaartekracht op de kast § Op de kast werkt wel zwaartekracht. Het moeilijke is de wrijving.|De kast is magnetisch en plakt aan de vloer § Een houten kast is niet magnetisch. Kast en vloer schuren langs elkaar: dat is wrijving.|De lucht in de kamer duwt hard terug|Hoe zwaarder iets is, hoe meer wrijving.',
 '2|kracht|Waarom glijd je harder van een natte glijbaan?|Water maakt de wrijving kleiner|Water maakt je zwaarder § Water maakt je niet zwaarder. Het maakt de glijbaan gladder.|Water trekt je naar beneden § Water trekt niet aan je. Het maakt de glijbaan gladder, dus de wrijving wordt kleiner.|Water maakt de glijbaan hoger|Water vormt een glad laagje tussen jou en de glijbaan. Daardoor is er minder wrijving die je afremt.',
 '2|kracht|Welke twee magneetpolen duwen elkaar weg?|Twee noordpolen|Een noordpool en een zuidpool § Noord en zuid trekken elkaar juist aan.|Een zuidpool en een noordpool § Een zuidpool en een noordpool trekken elkaar juist aan. Gelijke polen duwen elkaar weg.|Geen enkele|Twee noordpolen zijn gelijke polen. Gelijke polen stoten elkaar af, ongelijke polen (noord en zuid) trekken elkaar aan.',
 '2|kracht|Waarom gebruik je een flesopener?|Het is een hefboom die je kracht vergroot|Hij maakt de fles kouder § Een opener koelt niets af. Hij werkt als hefboom: met weinig kracht wip je de dop eraf.|Hij maakt de dop zachter|Hij trekt de dop aan met magnetisme § Een flesopener is meestal niet magnetisch. Hij werkt als hefboom.|Met een lange arm heb je minder kracht nodig.',
 '2|kracht|Waarom blijft een boot drijven?|Het water duwt hem omhoog|De boot is van lucht § Een boot is van hout of staal. Het water duwt hem omhoog.|Er zit een magneet in § Er zit geen magneet in een boot. Het water duwt hem omhoog: de opwaartse kracht.|De wind houdt hem omhoog|Een boot duwt water opzij. Het water duwt terug omhoog: de opwaartse kracht. Is die even groot als het gewicht, dan drijft de boot.',
 '3|kracht|Waarmee meet je een kracht?|Met een veerunster|Met een thermometer § Een thermometer meet temperatuur. Kracht meet je met een veerunster.|Met een liniaal|Met een weegschaal in liters § Met een liniaal meet je lengte. Kracht meet je met een veerunster.|Hoe verder de veer uitrekt, hoe groter de kracht.',
 '3|kracht|Waarom draag je een gordel in de auto?|Bij een botsing wil je lichaam doorschieten; de gordel houdt je tegen|De gordel maakt de auto sneller en zuiniger, omdat je stiller zit § Een gordel maakt een auto niet sneller of zuiniger. Hij houdt je tegen bij een botsing.|De gordel houdt je warm en droog als het buiten koud is|De gordel duwt je bij een botsing naar voren, zodat je eruit kunt § Een gordel houdt je juist tegen. Zonder gordel schiet je naar voren.|Je lichaam wil door blijven bewegen als de auto plots stopt.',
 '3|kracht|Waarom heeft een parachute een groot doek?|Zo is er veel luchtweerstand en val je langzaam|Zo val je sneller en ben je eerder beneden § Je valt juist langzamer: het grote doek vangt veel lucht.|Zo wordt de zwaartekracht op de parachutist groter § Het doek verandert de zwaartekracht niet. Het geeft veel luchtweerstand, zodat je langzaam valt.|Zo kun je hem beter zien vanaf de grond|Een groot doek vangt veel lucht. Die luchtweerstand werkt de zwaartekracht tegen, zodat je langzaam en veilig landt.',
 '3|kracht|Een auto rijdt met gelijke snelheid rechtdoor. Wat klopt?|De krachten op de auto zijn in evenwicht|Er werken geen krachten op de auto § Er werken wel krachten, maar ze heffen elkaar op.|De motorkracht is veel groter dan de wrijving § Als de motorkracht groter was, zou de auto steeds sneller gaan. Bij gelijke snelheid zijn de krachten in evenwicht.|De auto heeft geen massa|Bij gelijke snelheid heffen de krachten elkaar op.',
 '3|kracht|Waarom snijdt een scherp mes beter dan een bot mes?|De kracht drukt op een kleiner oppervlak|Een scherp mes is zwaarder dan een bot mes § Het gaat niet om het gewicht. Bij een scherp mes is het oppervlak heel klein.|Een bot mes is van zacht plastic gemaakt § Een bot mes is meestal ook van metaal. Het verschil is het oppervlak waarop je kracht drukt.|Een scherp mes trekt het eten naar zich toe|Een kleiner oppervlak geeft een grotere druk.',
 '4|kracht|Een fietser legt 15 km af in 30 minuten. Wat is de gemiddelde snelheid?|30 km/h|15 km/h § 30 minuten is een half uur. In een heel uur rijdt hij dus 30 km.|45 km/h § 30 minuten is een half uur. In een heel uur rijdt hij dus 2 x 15 = 30 km.|7,5 km/h|30 minuten is een half uur: 15 km : 0,5 h = 30 km/h.',
 '4|kracht|Wat is je gewicht op de maan vergeleken met op aarde, als je massa gelijk blijft?|Kleiner, want de zwaartekracht op de maan is kleiner|Groter, want de maan trekt harder aan je § De maan is kleiner dan de aarde en trekt juist minder hard. Je gewicht wordt kleiner.|Precies gelijk, want je massa blijft hetzelfde § Je massa blijft gelijk, maar je gewicht hangt van de zwaartekracht af. Die is op de maan kleiner.|Nul, want op de maan is geen zwaartekracht|Je massa blijft gelijk, maar de maan trekt minder hard.',
 '4|kracht|Een kracht van 200 N drukt op 0,5 m². Hoe groot is de druk?|400 Pa|100 Pa § Je deelt kracht door oppervlakte: 200 : 0,5 = 400. Niet keer 0,5.|200 Pa § Je moet de kracht delen door de oppervlakte: 200 : 0,5 = 400 Pa.|50 Pa|Druk = kracht : oppervlakte = 200 : 0,5 = 400 N/m² = 400 Pa.',
 // licht en geluid
 '1|licht|Waarom zie je niets in een kamer zonder licht?|Je ogen hebben licht nodig om te zien|Je ogen gaan in het donker vanzelf dicht § Je ogen blijven open in het donker. Ze hebben licht nodig om te zien.|Er is in het donker geen lucht|Je oren werken niet in het donker|Zonder licht kun je niets zien.',
 '1|licht|Welk ding geeft zelf licht?|Een kaars die brandt|Een glimmende spiegel § Een spiegel glimt, maar kaatst alleen licht terug. Een kaars maakt zelf licht.|Een wit boek|Een gele stoel|Een brandende kaars maakt zelf licht.',
 '1|licht|Hoe maak je een schaduwfiguur op de muur?|Je houdt je hand voor een lamp|Je doet alle lampen uit § Zonder licht is er ook geen schaduw. Je hand moet het licht tegenhouden.|Je kijkt in een spiegel naar de muur|Je klapt hard in je handen|Je hand houdt het licht tegen.',
 '1|licht|Wat trilt er als je zingt?|Je stembanden in je keel|Je tanden in je mond § Je tanden trillen niet als je zingt. Je stembanden wel.|Je haren op je hoofd|Je oren aan je hoofd|Je stembanden trillen en maken geluid.',
 '1|licht|Welk dier maakt een hard geluid in de nacht?|Een uil die roept|Een vis in de sloot § Een vis in de sloot maakt geen geluid dat je hoort. Een uil roept \'s nachts.|Een slak op een blad|Een vlinder in de tuin|Een uil roept vaak als het donker is.',
 '1|licht|Waarom draag je een zonnebril?|Om je ogen te beschermen tegen fel licht|Om beter te kunnen horen op het strand § Een bril helpt niet bij horen. Een zonnebril beschermt je ogen.|Om je hoofd warm te houden|Om beter te kunnen ruiken|Fel zonlicht is niet goed voor je ogen.',
 '2|licht|Waarom is je schaduw \'s avonds heel lang?|De zon staat dan laag|De zon staat dan hoog § Als de zon hoog staat, is je schaduw juist kort.|Je bent \'s avonds groter § Je groeit niet in een dag. \'s Avonds staat de zon laag en wordt je schaduw lang.|Er is \'s avonds geen licht|Hoe lager de zon, hoe langer de schaduw.',
 '2|licht|Hoe maak je een lagere toon op een gitaar?|Door de snaar losser of langer te maken|Door de snaar strakker of korter te maken § Strakker of korter maakt de toon juist hoger.|Door veel harder te tokkelen § Harder tokkelen maakt het geluid harder, niet lager. Een lossere of langere snaar geeft een lagere toon.|Door de gitaar flink te schudden|Een lange, losse snaar trilt langzamer.',
 '2|licht|Waarom kunnen walvissen elkaar onder water van ver horen?|Geluid gaat goed door water|Onder water is geen geluid § Onder water is wel geluid. Het gaat er zelfs heel goed doorheen.|Walvissen horen met hun ogen § Walvissen horen niet met hun ogen. Geluid gaat ver en goed door water.|Water maakt elk geluid stil|Geluid gaat door lucht, maar nog sneller en verder door water.',
 '2|licht|Wat gebeurt er met licht dat op een spiegel valt?|Het kaatst terug|Het verdwijnt § Licht verdwijnt niet bij een spiegel. Daarom zie je jezelf: het licht kaatst terug.|Het wordt geluid|Het gaat door de spiegel heen § Een spiegel laat geen licht door. Hij kaatst het terug.|Een spiegel kaatst bijna al het licht terug.',
 '2|licht|Welk ding laat licht door?|Een helder glas water|Een houten plank § Hout laat geen licht door; je kunt er niet doorheen kijken. Helder water wel.|Een stenen muur|Een dikke wollen deken § Een dikke deken houdt het licht tegen. Helder water laat licht door.|Door helder glas en water kan licht heen.',
 '3|licht|Waarom lijkt een rietje in een glas water geknakt?|Het licht breekt bij de overgang van water naar lucht|Het rietje buigt echt een beetje door in het water § Als je het rietje eruit haalt, is het nog recht. Het licht breekt.|Het water duwt het rietje krom, zoals een stroming § Er is geen stroming in een glas. Het rietje lijkt geknakt omdat licht breekt bij het wateroppervlak.|Je ogen zijn moe en zien daardoor dingen scheef|Breking laat het rietje geknakt lijken.',
 '3|licht|Welke kleur kaatst een groen blad vooral terug?|Groen|Rood § Rood licht neemt het blad juist op. Je ziet het blad groen omdat het groen terugkaatst.|Blauw|Zwart § Zwart kaatst juist geen licht terug. Een blad kaatst groen terug.|Het blad neemt de andere kleuren vooral op.',
 '3|licht|Waarom draagt iemand bij een concert oordopjes?|Om gehoorschade door hard geluid te voorkomen|Om de muziek nog beter en harder te horen § Oordopjes maken geluid juist zachter, zodat je oren niet beschadigen.|Om hun oren warm te houden in de zaal § Oordopjes zijn er niet tegen de kou. Ze beschermen tegen gehoorschade.|Om niet met de mensen naast hen te hoeven praten|Lang hard geluid kan je oren voor altijd beschadigen.',
 '3|licht|Hoe maakt een vleermuis of dolfijn een beeld van zijn omgeving?|Met teruggekaatst geluid|Met licht uit zijn ogen § Ogen geven geen licht. Ze horen de echo van hun eigen geluid.|Met warmte § Warmte gebruiken ze niet om te kijken. Ze maken geluid en luisteren naar de echo.|Met magnetisme|Ze roepen en luisteren naar de echo.',
 '3|licht|Wat doet een holle lens met lichtstralen?|Hij laat ze uit elkaar gaan|Hij brengt ze samen in een punt § Een bolle lens brengt licht samen. Een holle lens spreidt het uit.|Hij houdt ze tegen § Een holle lens laat licht wel door. Hij laat de stralen uit elkaar gaan.|Hij maakt ze gekleurd|Een holle lens is in het midden dunner dan aan de rand.',
 // energie en elektriciteit
 '1|energie|Welke energie geeft een zonnepaneel?|Stroom|Water|Wind § Wind laat een windmolen draaien. Een zonnepaneel maakt stroom.|Eten|Een zonnepaneel maakt stroom van zonlicht.',
 '1|energie|Waarom eet je ontbijt?|Om energie te hebben voor de dag|Om weer moe te worden|Om daarna te kunnen slapen § Ontbijt geeft je energie om wakker te zijn, niet om te slapen.|Om je lichaam af te koelen|Eten is de brandstof voor je lichaam.',
 '1|energie|Wat maakt een kachel?|Warmte|Kou § Een kachel maakt het juist warm, niet koud.|Wind|Water|Een kachel verwarmt de kamer.',
 '1|energie|Hoe bespaar je water en energie bij het douchen?|Korter douchen|Langer douchen|De kraan open laten|Twee keer per dag douchen § Twee keer douchen kost juist meer water en energie.|Warm water kost veel energie.',
 '1|energie|Wat moet je doen als een snoer kapot is?|Het niet aanraken en het aan een volwassene vertellen|Het zelf repareren met een stukje plakband eromheen § Plakband beschermt niet goed tegen stroom. Laat het een volwassene doen.|Het voorzichtig met natte handen oppakken en wegleggen|Er niets mee doen en gewoon verder spelen|Een kapot snoer kan een schok geven.',
 '1|energie|Waardoor draait een windmolen?|Door de wind|Door de zon § De zon laat een windmolen niet draaien. De wind duwt tegen de wieken.|Door het water|Door een batterij|De wind duwt tegen de wieken.',
 '2|energie|Waarom gaat een lampje uit als je de draad losmaakt?|De stroomkring is niet meer gesloten|De batterij is ineens helemaal leeg § De batterij is nog vol. De stroom kan alleen niet meer rond.|Het lampje is daardoor kapotgegaan § Het lampje is niet kapot: maak je de draad weer vast, dan brandt het weer. De kring was open.|De draad wordt te warm en stopt|Stroom kan alleen lopen in een gesloten kring.',
 '2|energie|Welk materiaal geleidt GEEN stroom?|Plastic|Koper § Koper geleidt juist heel goed; daarom zitten koperdraden in kabels. Plastic geleidt niet.|IJzer|Aluminium § Aluminium is een metaal en geleidt stroom. Plastic niet.|In plastic kunnen elektronen niet vrij bewegen, dus er loopt geen stroom door. Daarom zit er plastic om snoeren.',
 '2|energie|Welke energie gebruik je als je fietst?|Spierkracht uit je eten|Zonne-energie uit je fiets § Je fiets maakt geen zonne-energie. Je trapt met je spieren.|Stroom uit het stopcontact § Een gewone fiets heeft geen stekker. Je trapt met spierkracht uit je eten.|Windenergie uit je banden|Je benen zetten energie uit je eten om in beweging.',
 '2|energie|Wat is duurzame energie?|Energie die niet opraakt, zoals zon en wind|Energie uit steenkool en aardgas § Steenkool en aardgas raken op. Dat is juist niet duurzaam.|Energie die heel duur is om te maken § Duurzaam betekent niet duur, maar dat het niet opraakt, zoals zon en wind.|Energie die je maar één keer kunt gebruiken|Zon en wind blijven er altijd, en bij het gebruik ervan komt geen koolstofdioxide vrij. Kolen en aardgas raken wel op.',
 '2|energie|Waarom zijn er steeds meer windmolens in zee?|Het waait daar veel en ze maken stroom zonder koolstofdioxide|Ze houden het water van de zee tegen, net als een dijk § Windmolens houden geen water tegen. Ze maken stroom.|Ze vangen vissen met hun wieken als die langs zwemmen § Windmolens vangen geen vissen. Op zee waait het veel en ze maken stroom zonder CO₂.|Ze maken de zee warmer, zodat er meer vissen komen|Wind op zee is een duurzame energiebron.',
 '3|energie|Wat gebeurt er in een serieschakeling als één lampje kapotgaat?|Alle lampjes gaan uit|Alleen dat lampje gaat uit § In serie is er maar één weg. Is die onderbroken, dan gaan alle lampjes uit.|De andere lampjes branden feller § In serie is er maar één weg. Als één lampje kapot is, gaat de stroom nergens meer heen.|Er gebeurt niets|In serie is er maar één weg voor de stroom.',
 '3|energie|Waarom zijn de lampen in je huis parallel geschakeld?|Zo kun je elke lamp los aan- en uitzetten|Zo gaan alle lampen tegelijk aan en uit § Parallel kun je juist elke lamp los aan- en uitzetten.|Zo is het goedkoper en heb je minder stroom nodig § Parallel is niet zuiniger. Het voordeel is dat je elke lamp los aan en uit kunt zetten.|Zo zijn er minder draden nodig in huis|Elke lamp heeft zijn eigen weg voor de stroom.',
 '3|energie|Welke energieomzetting gebeurt er in een dynamo van een fiets?|Bewegingsenergie wordt elektrische energie|Elektrische energie wordt beweging § Dit is andersom: dat doet een motor. Een dynamo maakt stroom.|Licht wordt warmte § Een dynamo gebruikt geen licht. Het draaiende wiel (beweging) wordt omgezet in stroom.|Warmte wordt beweging|Het draaiende wiel laat de dynamo stroom maken.',
 '3|energie|Waarom is een ledlamp zuiniger dan een gloeilamp?|Er gaat minder energie verloren als warmte|Hij geeft veel minder licht dan een gloeilamp § Een ledlamp geeft net zoveel licht, maar verliest minder warmte.|Hij werkt op batterijen in plaats van stroom § Een ledlamp kan ook op gewone stroom werken. Hij is zuinig omdat hij weinig warmte maakt.|Hij brandt maar een paar uur per dag|Een ledlamp zet meer stroom om in licht.',
 '3|energie|Welke energiebron gebruikt de warmte uit de grond?|Aardwarmte (geothermie)|Zonne-energie (zonlicht) § Zonne-energie komt uit zonlicht, niet uit de grond.|Windenergie (wind) § Wind komt niet uit de grond. Warmte uit de grond heet aardwarmte.|Waterkracht (stromend water)|Diep in de grond is het warm.',
 '4|energie|Een waterkoker van 2000 W staat 3 minuten aan. Hoeveel kWh gebruikt hij?|0,1 kWh|6 kWh § 3 minuten is 0,05 uur. 2 kW x 0,05 h = 0,1 kWh.|0,6 kWh § 3 minuten is geen 0,3 uur maar 0,05 uur. 2 kW x 0,05 h = 0,1 kWh.|1 kWh|2 kW × 0,05 h = 0,1 kWh.',
 '4|energie|Een lamp heeft een rendement van 20%. Wat gebeurt er met de rest van de energie?|Die wordt vooral warmte|Die verdwijnt § Energie verdwijnt niet. De rest wordt vooral warmte.|Die wordt geluid § Een lamp maakt bijna geen geluid. De rest van de energie wordt vooral warmte.|Die gaat terug naar het stopcontact|Energie gaat nooit verloren, maar wordt wel omgezet in warmte.',
 '4|energie|Over een weerstand van 10 Ω staat 5 V. Hoe groot is de stroomsterkte?|0,5 A|50 A § Je deelt spanning door weerstand: 5 : 10 = 0,5 A.|2 A § Je hebt 10 gedeeld door 5. Het moet andersom: I = U : R = 5 : 10 = 0,5 A.|15 A|I = U : R = 5 : 10 = 0,5 A.'
]);

// ---------- invulvragen (vanaf groep 5) ----------
INVUL.push(...[
 '2|K|kracht|Hoe heten de twee uiteinden van een magneet: noordpool en ...?|zuidpool|de zuidpool|westpool § Een magneet heeft geen westpool. De polen heten noord en zuid.;oostpool;middenpool|Elke magneet heeft een noordpool en een zuidpool.',
 '2|K|kracht|Welke kracht duwt een boot omhoog in het water?|opwaartse kracht|de opwaartse kracht;opwaartse druk|zwaartekracht § Zwaartekracht trekt de boot juist omlaag. Het water duwt omhoog.;wrijving;spierkracht|Daardoor blijft een boot drijven.',
 '3|K|kracht|De zwaartekracht op 1 kg is ongeveer 10 newton. Hoeveel newton is het op een tas van 2 kg?|20|20 N;20 newton|2;10 § 10 newton hoort bij 1 kg. Bij 2 kg is het 2 x 10 = 20.;200|2 × 10 N = 20 N.',
 '3|K|kracht|Waarmee meet je een kracht?|veerunster|een veerunster;krachtmeter|thermometer;liniaal § Een liniaal meet lengte. Kracht meet je met een veerunster.;kompas|Een veerunster heeft een veer die uitrekt.',
 '3|K|kracht|Welke kracht remt een vallende parachute af?|luchtweerstand|de luchtweerstand|zwaartekracht § Zwaartekracht trekt omlaag. De lucht remt af: luchtweerstand.;opwaartse kracht;spierkracht|Een groot doek geeft veel luchtweerstand.',
 '3|K|kracht|Hoe heet een wiel met een touw om iets zwaars op te hijsen?|katrol|een katrol|hefboom § Een hefboom is een stok of plank. Een wiel met touw is een katrol.;tandwiel;veer|Met een katrol trek je naar beneden om iets omhoog te krijgen.',
 '3|K|kracht|Hoe heet het als krachten elkaar opheffen?|evenwicht|in evenwicht|wrijving;versnelling;traagheid § Traagheid is blijven doen wat je deed. Opheffende krachten: evenwicht.|Bij evenwicht verandert de beweging niet.',
 '3|K|kracht|Welk apparaat met een magneetnaald wijst het noorden aan?|kompas|een kompas|thermometer;veerunster;barometer § Een barometer meet de luchtdruk. Het noorden wijst een kompas aan.|De naald is een klein magneetje.',
 '4|K|kracht|Hoeveel km/h is de snelheid als je 100 km aflegt in 2 uur?|50|50 km/h|200 § Je deelt de afstand door de tijd: 100 : 2 = 50, niet keer 2.;100;102|Snelheid = afstand : tijd = 100 : 2.',
 '4|K|kracht|Hoe heet de kracht waarmee iets op een ondergrond drukt?|gewicht|het gewicht|massa § Massa is hoeveel stof er is, in kilogram. De kracht op de ondergrond is gewicht.;druk;normaalkracht|Gewicht meet je in newton, massa in kilogram.',
 '2|K|licht|Licht valt op een spiegel en gaat terug. Hoe heet dat?|terugkaatsen|weerkaatsen;terugkaatsing;spiegelen|breken § Breken is van richting veranderen in water of glas. Een spiegel kaatst terug.;verdwijnen;smelten|Een spiegel kaatst licht terug.',
 '2|K|licht|Wat ontstaat er als een snaar heen en weer beweegt?|geluid|een geluid;een toon|licht § Een trillende snaar geeft geen licht. Hij maakt geluid.;warmte;wind|Een trillende snaar maakt geluid.',
 '3|K|licht|Uit welke kleuren bestaat wit licht?|alle kleuren|de regenboogkleuren;alle kleuren van de regenboog|alleen wit § Met een prisma zie je dat wit licht uit alle kleuren bestaat.;alleen geel;zwart en wit|Een prisma laat dat zien.',
 '3|K|licht|Hoe heet een lens die in het midden dikker is dan aan de rand?|bolle lens|een bolle lens;positieve lens|holle lens § Een holle lens is in het midden juist dunner.;platte lens;spiegel|Een vergrootglas is een bolle lens.',
 '3|K|licht|Waarom hoor je in de ruimte niets? Er is geen ...|lucht|stof;materie|licht § In de ruimte is wel licht. Er is geen lucht die kan trillen.;zwaartekracht;warmte|Geluid heeft een stof nodig om te trillen.',
 '3|K|licht|Hoe heet het als licht van richting verandert bij een overgang van lucht naar glas?|breking|lichtbreking;breken|terugkaatsing § Terugkaatsen doet een spiegel. Van richting veranderen in glas is breking.;schaduw;absorptie|Lenzen werken door breking.',
 '3|K|licht|Welke kleur licht kaatst een rode appel vooral terug?|rood|rood licht|groen § Groen licht neemt een rode appel juist op. Rood kaatst hij terug.;blauw;wit|De andere kleuren neemt de appel vooral op.',
 '3|K|licht|Hoe heet het hoe hoog of laag een geluid klinkt?|toonhoogte|de toonhoogte|geluidssterkte § Geluidssterkte is hoe hard. Hoog of laag heet toonhoogte.;echo;klankkleur|Een korte snaar geeft een hoge toon.',
 '4|K|licht|Hoeveel meter per seconde gaat geluid ongeveer door lucht?|340|340 m/s;343|300000 § 300.000 km per seconde is de snelheid van licht. Geluid gaat 340 meter per seconde.;34;3400|Licht is bijna een miljoen keer sneller.',
 '4|K|licht|Hoe heet het opnemen van licht door een voorwerp?|absorptie|absorberen|reflectie § Reflectie is terugkaatsen. Licht opnemen heet absorptie.;breking;terugkaatsing|Een zwart voorwerp absorbeert bijna al het licht.',
 '2|K|energie|Hoe heet een gesloten rondje waardoor stroom loopt?|stroomkring|een stroomkring;kring|schakelaar § Een schakelaar is een onderdeel. Het gesloten rondje heet stroomkring.;batterij;stopcontact|Is de kring open, dan loopt er geen stroom.',
 '2|K|energie|Welk gas gebruiken veel huizen nog om te koken en te verwarmen?|aardgas|gas|zuurstof;stikstof;waterstof § Waterstof wordt nog weinig gebruikt in huizen. De meeste huizen gebruiken aardgas.|Aardgas is een fossiele brandstof.',
 '3|K|energie|Hoe heet een schakeling waarbij de stroom maar één weg heeft?|serieschakeling|serie;in serie|parallelschakeling § Parallel heeft de stroom juist meer wegen. Eén weg: serie.;stroomkring;kortsluiting|Gaat één lampje kapot, dan gaan ze allemaal uit.',
 '3|K|energie|Hoe heet een schakeling waarbij de stroom meer wegen heeft?|parallelschakeling|parallel;parallel geschakeld|serieschakeling § In serie is er maar één weg. Meer wegen: parallel.;stroomkring;kortsluiting|In je huis zijn lampen parallel geschakeld.',
 '3|K|energie|Hoe heet een magneet die alleen werkt als er stroom door een spoel loopt?|elektromagneet|een elektromagneet|kompas;dynamo § Een dynamo maakt stroom uit beweging. Een magneet door stroom: elektromagneet.;batterij|Zet je de stroom uit, dan is de magneet weg.',
 '3|K|energie|Welk apparaat op een fiets maakt stroom van beweging?|dynamo|een dynamo|batterij § Een batterij maakt stroom uit stoffen, niet uit beweging. Dat doet de dynamo.;lampje;schakelaar|De dynamo draait mee met het wiel.',
 '3|K|energie|Welk gas komt vrij bij het verbranden van fossiele brandstoffen en versterkt het broeikaseffect?|koolstofdioxide|CO2;kooldioxide|zuurstof § Zuurstof wordt juist opgebruikt bij verbranden. Er komt koolstofdioxide vrij.;waterstof;stikstof|Koolstofdioxide houdt warmte vast in de dampkring.',
 '3|K|energie|Welk soort lamp is zuiniger: een ledlamp of een gloeilamp?|ledlamp|led;een ledlamp|gloeilamp § Een gloeilamp maakt vooral warmte. Een ledlamp is zuiniger.;halogeenlamp;tl-lamp|Een ledlamp maakt minder warmte.',
 '4|K|energie|Hoe heet het deel van de energie dat nuttig wordt gebruikt?|rendement|het rendement|vermogen § Vermogen is energie per seconde. Het nuttige deel is het rendement.;spanning;weerstand|Rendement = nuttige energie : totale energie × 100%.',
 '4|K|energie|In welke eenheid meet je weerstand?|ohm|Ω|volt § In volt meet je spanning. Weerstand meet je in ohm.;ampère;watt|De wet van Ohm: U = I × R.'
].map(invulRegel));

// ---------- koppelen en volgorde ----------
KOPPEL.push(...[
 '1|K|kracht|bal loslaten|valt naar beneden','1|K|kracht|ijs|glad, je glijdt uit','1|K|kracht|duwen|iets gaat van je af','1|K|kracht|trekken|iets komt naar je toe','1|K|kracht|hoge glijbaan|je gaat harder naar beneden',
 '3|K|kracht|katrol|wiel met touw om te hijsen','3|K|kracht|evenwicht|krachten heffen elkaar op','3|K|kracht|sneeuwschoenen|gewicht over een groot oppervlak','3|K|kracht|veerunster|meet een kracht','3|K|kracht|kompas|naald wijst naar het noorden',
 '1|K|licht|zon|schijnt overdag','1|K|licht|trommel|vel trilt als je erop slaat','1|K|licht|regenboog|zon en regen tegelijk','1|K|licht|reflector|maakt je fiets zichtbaar in het donker','1|K|licht|oren|daarmee hoor je geluid',
 '3|K|licht|wit licht|alle kleuren samen','3|K|licht|rode appel|kaatst rood licht terug','3|K|licht|ruimte|geen lucht, dus geen geluid','3|K|licht|oordopjes|beschermen tegen hard geluid','3|K|licht|toonhoogte|hoog of laag geluid',
 '1|K|energie|zaklamp|werkt op een batterij','1|K|energie|stopcontact|nooit iets in steken','1|K|energie|eten|geeft jou energie','1|K|energie|wieken|draaien door de wind','1|K|energie|lichtknop|uitdoen als je weggaat',
 '3|K|energie|serieschakeling|één weg voor de stroom','3|K|energie|parallelschakeling|meer wegen voor de stroom','3|K|energie|elektromagneet|spoel met stroom om ijzer','3|K|energie|fossiele brandstof|aardgas, aardolie en steenkool','3|K|energie|dynamo|maakt stroom op je fiets'
].map(x=>{ const d=x.split('|'); return {b:+d[0],dom:d[1],sub:d[2],l:d[3],r:d[4]} }));
VOLGORDE.push(...[
 '1|K|kracht|Zet in de goede volgorde: zo schiet je een knikker.|knikker neerleggen > duim spannen > knikker wegschieten > knikker rolt en stopt',
 '3|K|kracht|Zet in de goede volgorde: een parachutist springt.|springen uit het vliegtuig > snel vallen > parachute gaat open > langzaam dalen > landen',
 '4|K|kracht|Zet de stappen om een snelheid uit te rekenen in de goede volgorde.|afstand en tijd opzoeken > eenheden goed zetten > afstand delen door tijd > eenheid erachter zetten',
 '2|K|licht|Zet in de goede volgorde: zo hoor je een echo.|je roept > geluid gaat naar de muur > geluid kaatst terug > je hoort je eigen stem',
 '3|K|licht|Zet de kleuren van de regenboog in de goede volgorde.|rood > oranje > geel > groen > blauw > paars',
 '1|K|energie|Zet in de goede volgorde: zo gebruik je een zaklamp.|batterij erin > knopje aan > lampje brandt > knopje uit',
 '3|K|energie|Zet de energieomzetting van een fietslampje met dynamo in de goede volgorde.|energie uit je eten > beweging van je benen > wiel draait de dynamo > elektrische energie > licht'
].map(x=>{ const d=x.split('|'); return {b:+d[0],dom:d[1],sub:d[2],vraag:d[3],delen:d[4].split('>').map(y=>y.trim())} }));

// ===== Verdieping Aarde en heelal (10-12-2026): uitleg vooraf, meer vragen per band en meer vraagvormen =====

// ---------- uitleg vooraf (zie intro.js) ----------
intro('A','weer',1,'Het weer verandert elke dag. Het kan zonnig zijn, regenen, waaien, sneeuwen of mistig zijn. | Er zijn vier seizoenen: lente, zomer, herfst en winter. In de zomer is het warm, in de winter is het koud. | Met een thermometer meet je hoe warm het is.',
  'weer = hoe het buiten is: zon, regen, wind; seizoen = lente, zomer, herfst of winter; thermometer = meet hoe warm het is; neerslag = regen, hagel of sneeuw');
intro('A','weer',2,'Weer is hoe het nu buiten is. Klimaat is het gemiddelde weer over vele jaren. | Je meet het weer met instrumenten: een thermometer voor de temperatuur, een regenmeter voor de neerslag en een windvaan voor de windrichting. | In de zomer staat de zon hoger en schijnt hij langer. Daarom is het dan warmer dan in de winter.',
  'klimaat = gemiddeld weer over vele jaren; temperatuur = hoe warm of koud het is, in graden Celsius; windrichting = waar de wind vandaan komt; wolk = heel veel kleine waterdruppeltjes');
intro('A','weer',3,'Broeikasgassen, zoals koolstofdioxide, houden warmte bij de aarde vast. Zonder dat broeikaseffect zou het hier ijskoud zijn. Maar doordat mensen veel fossiele brandstoffen verbranden, wordt het effect sterker en warmt de aarde op. | Gevolgen zijn smeltend ijs, een stijgende zeespiegel en meer extreem weer. | Nederland ligt in de gematigde klimaatzone: geen heel hete zomers en geen heel koude winters.',
  'broeikaseffect = gassen houden warmte bij de aarde vast; klimaatverandering = het klimaat verandert over lange tijd; zeespiegel = hoogte van het zeewater; klimaatzone = gebied met ongeveer hetzelfde klimaat; luchtdruk = hoe hard de lucht drukt, gemeten met een barometer');
intro('A','weer',4,'We hebben seizoenen omdat de aardas scheef staat. Daardoor valt het zonlicht in de zomer steiler en zijn de dagen langer. | Warme lucht heeft een kleinere dichtheid en stijgt op. Opstijgende lucht koelt af, waterdamp condenseert en er ontstaan wolken. | De warme Golfstroom maakt onze winters milder. Klimaatverandering meet je met gemiddelden over tientallen jaren, niet met één koude of warme dag.',
  'aardas = denkbeeldige lijn waar de aarde om draait; condenseren = waterdamp wordt druppeltjes; luchtvochtigheid = hoeveel waterdamp er in de lucht zit; Golfstroom = warme zeestroom naar het noorden; hogedrukgebied = gebied met hoge luchtdruk, meestal droog weer');
intro('A','aarde',1,'Op aarde is veel water: in zee, in rivieren, in sloten en in de grond. | Nederland ligt voor een deel lager dan de zee. Dijken beschermen het land tegen het water. | Zorg goed voor de aarde: gooi afval in de prullenbak en draai de kraan dicht als je hem niet gebruikt.',
  'dijk = hoge wal die het water tegenhoudt; polder = laag land met een dijk eromheen; afval = wat je weggooit; zee = groot zout water');
intro('A','aarde',2,'Water gaat steeds rond. Het verdampt, vormt wolken, valt als regen en stroomt via rivieren terug naar zee. Dat is de waterkringloop. | In de bodem zit grondwater. Daar maken we ook drinkwater van. Vies water gaat via het riool naar de waterzuivering. | Duurzaam leven betekent zo leven dat de aarde ook later goed blijft: minder afval, recyclen en minder energie gebruiken.',
  'waterkringloop = water gaat steeds rond; grondwater = water in de bodem; riool = buizen die vies water afvoeren; duurzaam = goed voor nu en voor later; recyclen = nieuw maken van oud materiaal');
intro('A','aarde',3,'De aardkorst bestaat uit grote platen die heel langzaam bewegen. Waar ze botsen of langs elkaar schuiven, ontstaan aardbevingen en vulkanen. | We halen grondstoffen uit de aarde, zoals aardolie, metalen en zand. Die raken een keer op. In een circulaire economie gebruiken we materialen steeds opnieuw. | In Noord-Holland zijn meren drooggemalen tot polders, zoals de Schermer. Gemalen houden het water op peil.',
  'aardkorst = buitenste laag van de aarde; magma = gesmolten gesteente onder de aardkorst; grondstof = materiaal uit de natuur waar we iets van maken; circulaire economie = materialen steeds opnieuw gebruiken; gemaal = pompt water uit de polder');
intro('A','aarde',4,'Gesteente verandert steeds: door verwering brokkelt het af, door erosie wordt het weggevoerd en ergens anders afgezet. Samengeperste lagen worden sedimentgesteente. | Koolstof gaat rond tussen lucht, levende wezens, bodem en oceaan: de koolstofkringloop. Extra CO₂ maakt de oceanen zuurder en warmt de aarde op. | Met je ecologische voetafdruk zie je hoeveel aarde nodig is voor wat jij gebruikt. Planetaire grenzen laten zien wat de aarde aankan.',
  'verwering = afbrokkelen van gesteente; erosie = wegvoeren van los materiaal door water, wind of ijs; sedimentgesteente = gesteente uit samengeperste lagen; koolstofkringloop = koolstof gaat rond tussen lucht, leven, bodem en oceaan; ecologische voetafdruk = oppervlakte aarde die nodig is voor wat iemand gebruikt');
intro('A','heelal',1,'Overdag schijnt de zon. \'s Nachts zie je de maan en de sterren. | De zon is een ster. Hij geeft licht en warmte. Kijk nooit recht in de zon. | Wij wonen op de aarde. De aarde draait rond. Daardoor wordt het dag en nacht.',
  'ster = bol die zelf licht geeft, zoals de zon; maan = draait om de aarde; planeet = grote bol die om de zon draait, zoals de aarde');
intro('A','heelal',2,'De aarde draait in een dag om haar eigen as. Daardoor heb je dag en nacht. In een jaar draait de aarde één keer om de zon. | De maan draait in ongeveer een maand om de aarde. Je ziet steeds een ander deel van de verlichte kant: de schijngestalten. | Ons zonnestelsel heeft acht planeten. Jupiter is de grootste, Mars heet de rode planeet.',
  'as = denkbeeldige lijn waar de aarde om draait; zonnestelsel = de zon met alle planeten eromheen; schijngestalten = de vormen van de maan; baan = de weg die een planeet om de zon aflegt');
intro('A','heelal',3,'De zwaartekracht van de zon houdt de planeten in hun baan. De maan zorgt, samen met de zon, voor eb en vloed. | Bij een zonsverduistering schuift de maan voor de zon. Bij een maansverduistering staat de maan in de schaduw van de aarde. | Afstanden in het heelal zijn zo groot dat we ze in lichtjaren meten: de afstand die licht in een jaar aflegt.',
  'zwaartekracht = kracht die dingen naar elkaar toe trekt; eb en vloed = zakken en stijgen van het zeewater; zonsverduistering = de maan schuift voor de zon; lichtjaar = afstand die licht in een jaar aflegt; dampkring = laag lucht rond een planeet');
intro('A','heelal',4,'Onze zon is een van de miljarden sterren in de Melkweg, en de Melkweg is een van de miljarden sterrenstelsels. | De zon maakt energie door kernfusie: waterstof wordt helium. Zonlicht doet ongeveer 8 minuten over de reis naar de aarde. | Om de aarde draaien veel satellieten, voor weerberichten, navigatie en internet. Hoe verder een planeet van de zon, hoe langer zijn jaar duurt.',
  'Melkweg = ons sterrenstelsel; sterrenstelsel = enorme groep sterren; kernfusie = atoomkernen smelten samen en geven energie; satelliet = voorwerp in een baan om een planeet; komeet = ijsbal met een staart');

// ---------- meer meerkeuzevragen ----------
vragen('A',[
 // weer en klimaat
 '1|weer|In welk seizoen is het het warmst?|In de zomer|In de winter § In de winter is het juist het koudst. De zomer is het warmst.|In de herfst|In de lente|In de zomer schijnt de zon lang en hoog.',
 '1|weer|{p_regen}Wat trek je aan als het regent?|Een regenjas|Een zwembroek|Een zonnehoed § Een zonnehoed houdt de regen niet goed tegen. Een regenjas wel.|Slippers|Een regenjas houdt je droog.',
 '1|weer|Wat zie je soms als het onweert?|Bliksem|Sneeuw|Een regenboog in de nacht|Sterren § Sterren zie je bij een heldere lucht. Bij onweer zie je bliksem.|Bij onweer flitst de bliksem en hoor je de donder.',
 '1|weer|In welk seizoen komen de eerste bloemen en blaadjes?|In de lente|In de herfst § In de herfst vallen de blaadjes juist af. In de lente komen ze.|In de winter|Nooit|In de lente wordt het warmer en gaat alles groeien.',
 '1|weer|Waaraan zie je dat het gevroren heeft?|Er ligt ijs op de plassen|De bomen staan in bloei § Bomen bloeien in de lente, als het warmer wordt. Vorst zie je aan ijs.|Het is buiten heel warm|Er vliegen veel vlinders|Als het vriest, wordt water ijs.',
 '1|weer|Wat is mist?|Een wolk die laag bij de grond hangt|Rook van een groot vuur in de verte § Rook komt van vuur. Mist zijn kleine waterdruppeltjes, net als een wolk.|Sneeuw die in de lucht smelt|Een soort wind die je kunt zien|In de mist kun je niet ver kijken.',
 '2|weer|Uit welke richting waait de wind als de windvaan naar het westen wijst?|Uit het westen|Uit het oosten § Een windvaan wijst met zijn pijl naar de kant waar de wind vandaan komt.|Uit het noorden § Noorden staat nergens in de vraag. Een windvaan wijst naar de kant waar de wind vandaan komt: het westen.|Uit het zuiden|De pijl van een windvaan wijst naar waar de wind vandaan komt.',
 '2|weer|Hoe heet regen, hagel en sneeuw samen?|Neerslag|Bewolking § Wolken horen bij het weer, maar regen, hagel en sneeuw samen heten neerslag.|Luchtdruk § Luchtdruk is hoe hard de lucht drukt. Regen, hagel en sneeuw samen heet neerslag.|Wind|Alles wat uit de lucht valt, heet neerslag.',
 '2|weer|Waarom zijn de dagen in de winter korter?|De zon komt later op en gaat eerder onder|De zon is in de winter kleiner en zwakker § De zon blijft even groot. Hij staat in de winter korter aan de hemel.|De maan schijnt dan langer en houdt de zon weg § De maan kan de zon niet wegdrukken. In de winter komt de zon later op en gaat eerder onder.|Het regent dan meer en dat maakt het donker|In de winter staat de zon korter boven de horizon.',
 '2|weer|Waarom is het in Nederland vaak nat en winderig?|We liggen aan zee, waar veel wind en wolken vandaan komen|We liggen dicht bij de woestijn, waar de wind vandaan komt § Er ligt geen woestijn bij Nederland. Onze wind en wolken komen vaak van zee.|We liggen op de evenaar, waar het elke dag regent|We hebben veel hoge bergen die de wolken tegenhouden § Nederland is juist heel plat. De wind en wolken komen vaak van zee.|Wind van zee brengt vaak wolken en regen.',
 '2|weer|Wanneer ontstaat er een regenboog?|Als de zon schijnt op regendruppels|Als het sneeuwt en de zon weg is § Zonder zon geen regenboog. Je hebt zonlicht en regendruppels nodig.|Als het donker is en de maan schijnt § Maanlicht is te zwak voor een regenboog. Je hebt zon en regendruppels nodig.|Als het onweert zonder dat het regent|Regendruppels splitsen het zonlicht in kleuren.',
 '3|weer|Wat gebeurt er met de zeespiegel als ijs op land smelt?|Die stijgt|Die daalt § Smeltend ijs van land stroomt naar zee. De zee wordt dus hoger.|Die blijft precies gelijk § IJs op land dat smelt, stroomt als water naar zee. Dan stijgt de zeespiegel.|Die bevriest|Smeltwater van gletsjers stroomt naar zee.',
 '3|weer|Wat kun je zelf doen tegen klimaatverandering?|Vaker fietsen en minder energie gebruiken|Vaker met de auto gaan in plaats van lopen § Met de auto stoot je juist meer koolstofdioxide uit dan lopend.|Het licht altijd aan laten als je weggaat § Licht aan laten kost juist energie. Licht uit doen helpt.|Meer nieuwe spullen kopen en weggooien|Minder fossiele brandstof betekent minder CO₂.',
 '3|weer|Wat betekent een hoge luchtdruk vaak voor het weer?|Droog en rustig weer|Storm en veel regen § Storm en regen horen bij lage luchtdruk. Hoge druk geeft rustig weer.|Sneeuw en hagel § Sneeuw en hagel horen meer bij lage druk met buien. Hoge druk geeft vaak droog weer.|Onweer en wind|Bij hogedruk is het vaak zonnig en droog.',
 '3|weer|Waarom staat er bij een weerbericht vaak een kans op regen in procenten?|Het weer is niet precies te voorspellen|Het regent dan precies zoveel procent van de dag § Het is een kans, geen deel van de dag. 30% is: op 3 van de 10 zulke dagen regent het.|Het is altijd fout § Een weerbericht is niet altijd fout; het klopt vaak. Een kans laat zien dat het weer niet precies te voorspellen is.|Om het moeilijk te maken|Een weersverwachting is een kans, geen zekerheid.',
 '4|weer|Waarom is het op een berg kouder dan in het dal?|De lucht is daar ijler en koelt af als hij opstijgt|De berg ligt dichter bij de maan, en die is koud § De maan is veel te ver weg. Op een berg is de lucht ijler en die koelt af.|Er komt op een berg minder zonlicht aan § Op een berg komt juist evenveel of meer zonlicht. De lucht is er ijler.|Bergen maken zelf kou uit hun stenen|Per 100 meter hoger wordt het ongeveer 0,6 °C kouder.',
 '4|weer|Waarom is het bewijs voor klimaatverandering sterk?|Veel verschillende metingen over lange tijd laten dezelfde opwarming zien|Het was vorig jaar warmer dan het jaar daarvoor, dus het is bewezen § Eén warm jaar zegt weinig. Het bewijs komt van veel metingen over lange tijd.|Een paar bekende mensen zeggen het op televisie en internet § Wat bekende mensen zeggen, is geen bewijs. Sterk bewijs komt uit veel metingen over lange tijd.|Eén koude winter of één warme zomer is al genoeg bewijs|Wetenschappers vergelijken temperatuur, ijs en zeespiegel over tientallen jaren.',
 '4|weer|Hoe ontstaat een zeewind op een warme zomerdag?|Het land warmt sneller op, warme lucht stijgt en koele zeelucht stroomt naar het land|De zee warmt sneller op, warme zeelucht stijgt en koele landlucht stroomt naar zee § Dit is andersom: overdag warmt het land sneller op dan de zee.|De maan trekt op warme dagen aan de lucht, net zoals bij eb en vloed § De maan stuurt eb en vloed, niet de zeewind. Het land warmt sneller op dan de zee.|Wolken boven zee duwen de lucht voor zich uit naar het land|Land warmt sneller op dan water. Warme lucht boven het land stijgt op, en koelere lucht van zee stroomt erheen: zeewind.',
 // aarde, water en duurzaamheid
 '1|aarde|Waar komt het water in de kraan vandaan?|Het wordt schoongemaakt en via buizen naar je huis gebracht|Het valt uit de lucht en gaat zo via het dak in de kraan § Regenwater gaat niet zomaar in de kraan. Water wordt eerst gezuiverd.|Het komt uit de koelkast en stroomt dan naar de kraan|Het wordt in een fabriek van zout zeewater gemaakt|Waterbedrijven maken het water schoon.',
 '1|aarde|Waarom poets je je tanden met de kraan dicht?|Om water te besparen|Om je tanden schoner te maken § Je tanden worden niet schoner van stromend water. Dicht bespaart water.|Om sneller klaar te zijn|Omdat water vies is|Zo stroomt er geen water voor niets weg.',
 '1|aarde|Wat kun je doen met een lege glazen pot?|In de glasbak gooien|In de sloot gooien|Op straat laten liggen|In de papierbak gooien § Glas is geen papier. Een glazen pot hoort in de glasbak.|Van oud glas wordt nieuw glas gemaakt.',
 '1|aarde|Waarom is een sloot in de polder belangrijk?|Hij voert het water af|Hij maakt het land hoger § Een sloot maakt het land niet hoger. Hij voert water af.|Hij houdt de zon tegen|Er wonen geen dieren in|Via sloten wordt het water weggepompt.',
 '1|aarde|Wat ligt er op het strand?|Zand en schelpen|Bomen en struiken § Op het strand groeien geen bomen. Er ligt zand met schelpen.|Asfalt|Sneeuw in de zomer|Het strand ligt langs de zee.',
 '2|aarde|Wat gebeurt er met regenwater dat in de grond zakt?|Het wordt grondwater|Het verdwijnt helemaal § Het water verdwijnt niet. Het zakt in de bodem en wordt grondwater.|Het wordt zout § Regenwater wordt niet zout in de grond. Het zakt weg en wordt grondwater.|Het wordt olie|Regenwater zakt door zand en grond naar beneden. Onderweg wordt het gefilterd. Dat grondwater wordt vaak opgepompt voor drinkwater.',
 '2|aarde|Waarom is plastic in zee gevaarlijk voor dieren?|Ze eten het op of raken erin verstrikt|Het maakt het zeewater veel warmer § Plastic maakt de zee niet warmer. Dieren eten het of raken erin vast.|Het geeft licht en dat maakt vissen bang § Plastic geeft geen licht. Dieren eten het of raken erin verstrikt.|Het lost op en maakt de zee zoet|Plastic vergaat heel langzaam en blijft lang in zee.',
 '2|aarde|Waarom maakt Nederland gebruik van gemalen?|Om water uit de lage polders te pompen|Om graan te malen tot meel voor brood § Een korenmolen maalt graan. Een gemaal pompt water uit de polder.|Om stroom te maken met de wind § Stroom maken met wind doet een windmolen. Een gemaal pompt water uit de polder.|Om zand te maken voor de stranden|Zonder gemalen zouden polders onder water lopen.',
 '2|aarde|Welke manier van reizen is het duurzaamst?|Fietsen|Vliegen § Vliegen stoot juist veel CO₂ uit. Fietsen stoot niets uit.|Met de auto alleen rijden § Alleen in de auto stoot je per persoon veel uit. Fietsen stoot niets uit.|Met een motorboot varen|Een fiets rijdt op jouw spierkracht. Er wordt geen benzine of stroom gebruikt en er komt geen koolstofdioxide vrij.',
 '2|aarde|Wat doet een waterzuivering?|Vies water schoonmaken voordat het terug de natuur in gaat|Zout zeewater zoet maken zodat je het kunt drinken § Zout water zoet maken is ontzilten. Een waterzuivering maakt vies water schoon.|Regen maken als het lang droog is geweest § Een waterzuivering maakt geen regen. Hij maakt vies water schoon.|Zand uit het water halen voor het strand|Rioolwater zit vol vuil en bacteriën. In de waterzuivering wordt het schoongemaakt, zodat vissen en planten in de sloot er niet ziek van worden.',
 '3|aarde|Waarom zijn de duinen belangrijk voor Nederland?|Ze beschermen het land tegen de zee|Ze maken het land warmer § Duinen maken het land niet warmer. Ze beschermen ons tegen de zee.|Ze vangen regenwater voor de zee|Ze zijn er alleen om te wandelen § Wandelen kan er wel, maar vooral houden de duinen de zee tegen.|Een groot deel van Nederland ligt lager dan de zee. De zandheuvels van de duinen houden bij storm het zeewater tegen.',
 '3|aarde|Welke grondstof is NIET hernieuwbaar?|Aardolie|Hout uit duurzaam bos § Hout uit duurzaam bos groeit weer aan. Aardolie raakt op.|Wind § Wind raakt niet op; die is hernieuwbaar. Aardolie raakt wel een keer op.|Zonlicht|Aardolie is in miljoenen jaren ontstaan en raakt op.',
 '3|aarde|Waarom zijn er in Groningen aardbevingen?|Door het winnen van aardgas uit de bodem|Door vulkanen diep onder de grond § In Nederland zijn geen werkende vulkanen. Het komt door de gaswinning.|Door de golven van de zee § Golven veroorzaken geen aardbevingen. In Groningen komen ze door gaswinning.|Door de windmolens op het land|Door de gaswinning zakt de bodem en ontstaan bevingen.',
 // zon, maan en heelal
 '1|heelal|Wat zie je \'s nachts aan de lucht?|De maan en sterren|De zon § De zon zie je overdag. \'s Nachts zie je de maan en sterren.|Een regenboog|Wolken van zand|\'s Nachts zie je soms de maan en sterren.',
 '1|heelal|Waar gaat de zon onder?|In het westen|In het oosten § In het oosten komt de zon op. Hij gaat onder in het westen.|In het noorden|Hij gaat nooit onder|De zon komt op in het oosten en gaat onder in het westen.',
 '1|heelal|{p_raket}Wie reist er met een raket naar de ruimte?|Een astronaut|Een piloot van een vliegtuig § Een piloot vliegt in de lucht, niet in de ruimte. Een astronaut gaat de ruimte in.|Een kapitein van een schip|Een buschauffeur|Astronauten werken in de ruimte.',
 '1|heelal|Wat is groter: de zon of de aarde?|De zon|De aarde § De aarde is heel veel kleiner dan de zon. Er passen meer dan een miljoen aardes in.|Ze zijn even groot|De maan|De zon is veel groter. Hij lijkt klein omdat hij ver weg is.',
 '1|heelal|Waarom lijkt de zon zo klein?|Hij staat heel ver weg|Hij is echt heel klein § De zon is enorm groot. Hij lijkt klein omdat hij heel ver weg staat.|Hij staat achter de wolken|Hij is kleiner dan de maan|Dingen die ver weg zijn, lijken klein.',
 '1|heelal|Waar is de zon \'s nachts?|Hij schijnt aan de andere kant van de aarde|Hij gaat slapen in een hol achter de horizon|Hij gaat uit en morgenvroeg weer aan § De zon gaat nooit uit. Hij schijnt dan aan de andere kant van de aarde.|Hij zit de hele nacht verstopt achter de maan|De aarde draait. \'s Nachts is onze kant van de zon af gedraaid.',
 '2|heelal|Welke planeet staat het dichtst bij de zon?|Mercurius|Venus § Venus staat op de tweede plek. Mercurius staat het dichtst bij de zon.|Aarde § De aarde staat op plek drie. Mercurius staat het dichtst bij de zon.|Mars|Mercurius is de kleinste planeet en staat het dichtst bij de zon.',
 '2|heelal|Welke planeet heeft grote, mooie ringen?|Saturnus|Mars § Mars heeft geen grote ringen. Saturnus wel.|Venus § Venus heeft geen ringen. Saturnus heeft de bekende grote ringen.|Mercurius|De ringen van Saturnus bestaan uit ijs en steen.',
 '2|heelal|Waarom geeft de maan licht?|Hij kaatst het licht van de zon terug|Hij brandt zelf, net als de zon § De maan brandt niet zelf. Ze kaatst zonlicht terug.|Er staan grote lampen op § Op de maan staan geen lampen. Hij kaatst het licht van de zon terug.|Hij is een ster die dichtbij staat|De maan geeft zelf geen licht.',
 '2|heelal|Hoe heet het als je de hele verlichte kant van de maan ziet?|Volle maan|Nieuwe maan § Bij nieuwe maan zie je juist bijna niets van de maan.|Halve maan § Bij halve maan zie je maar de helft van de verlichte kant. Alles zie je bij volle maan.|Maansverduistering|Bij volle maan zie je een helemaal ronde maan.',
 '2|heelal|Welke planeet is het warmst, door een dikke laag broeikasgassen?|Venus|Mercurius § Mercurius staat dichter bij de zon, maar heeft geen dikke laag gas. Venus houdt de warmte vast.|Mars § Mars is juist koud, met een dunne dampkring. Venus is door broeikasgassen het warmst.|Neptunus|Venus heeft een dikke dampkring die de warmte vasthoudt.',
 '2|heelal|Welke ster staat het dichtst bij de aarde?|De zon|De Poolster § De Poolster is veel verder weg. De dichtstbijzijnde ster is de zon.|De maan § De maan is geen ster. De zon is de dichtstbijzijnde ster.|Mars|De zon is de dichtstbijzijnde ster.',
 '3|heelal|Waarom zweven astronauten in het ruimtestation?|Ze vallen samen met het station steeds om de aarde heen|Er is helemaal geen zwaartekracht in de ruimte § Daar is wel zwaartekracht. Ze vallen steeds mee om de aarde heen.|Ze dragen magneten § Astronauten dragen geen magneten om te zweven. Ze vallen samen met het station om de aarde heen.|Ze zijn heel licht|Het station en de astronauten vallen samen rond de aarde.',
 '3|heelal|Waarom is er op de maan geen geluid te horen?|Er is bijna geen lucht|Het is er te koud § Kou houdt geen geluid tegen. Zonder lucht kan geluid zich niet verplaatsen.|Het is er altijd donker § Donker heeft niets met geluid te maken. Op de maan is bijna geen lucht die kan trillen.|De maan is te klein|Geluid is trillende lucht. Op de maan is bijna geen lucht, dus er is niets dat de trilling kan doorgeven.',
 '3|heelal|Waarom zie je altijd dezelfde kant van de maan?|De maan draait even snel om haar as als om de aarde|De maan draait helemaal niet om haar eigen as § De maan draait wel om haar as, net zo snel als om de aarde.|De andere kant van de maan is altijd zwart § De andere kant is niet zwart; de zon schijnt er ook op. Maar de maan keert ons altijd dezelfde kant toe.|De aarde draait niet, dus we kijken steeds hetzelfde|Daardoor kijkt steeds dezelfde kant naar ons.',
 '3|heelal|Welke planeten zijn gasreuzen?|Jupiter, Saturnus, Uranus en Neptunus|Mercurius, Venus, Aarde en Mars § Mercurius, Venus, Aarde en Mars zijn rotsplaneten, geen gasreuzen.|Alleen de aarde § De aarde is een rotsplaneet met een vaste bodem. De gasreuzen zijn Jupiter, Saturnus, Uranus en Neptunus.|De zon en de maan|De buitenste planeten zijn groot en bestaan vooral uit gas.',
 '3|heelal|Hoe vaak is het ongeveer vloed op een dag?|Twee keer|Eén keer per week § Eb en vloed wisselen elkaar veel vaker af: ongeveer twee keer vloed per dag.|Tien keer § Tien keer is veel te vaak. Het is ongeveer twee keer per dag vloed.|Nooit|Het water stijgt en zakt ongeveer twee keer per dag.',
 '3|heelal|Wat is een meteoor (vallende ster)?|Een stukje steen dat opbrandt in de dampkring|Een ster die echt naar beneden valt § Een vallende ster is geen echte ster. Het is een steentje dat opbrandt.|Een satelliet die terugvalt naar de aarde § Een satelliet is door mensen gemaakt. Een vallende ster is een stukje steen dat opbrandt.|Een vliegtuig met fel licht hoog in de lucht|Door de wrijving met de lucht gaat het stukje gloeien.',
 '4|heelal|Waarom worden sterren in de verte gezien zoals ze vroeger waren?|Hun licht doet er jaren over om hier te komen|Sterren bewegen niet en blijven dus altijd gelijk § Sterren veranderen wel. Je ziet het licht dat lang geleden vertrok.|Sterren staan stil in de tijd, ze worden niet ouder § Sterren worden wel ouder. Je ziet ze zoals ze vroeger waren, omdat hun licht jaren onderweg is.|Ze zijn allemaal al lang geleden gedoofd|Kijken in de ruimte is terugkijken in de tijd.',
 '4|heelal|Wat zorgt voor het noorderlicht?|Deeltjes van de zon die in de dampkring botsen|Licht van de maan dat op het poolijs valt § Maanlicht maakt geen noorderlicht. Het komt door deeltjes van de zon.|Wolken die hoog in de lucht gaan branden § Wolken branden niet. Noorderlicht ontstaat als deeltjes van de zon botsen in de dampkring.|Vliegtuigen die gekleurde rook achterlaten|Het aardmagnetisch veld leidt die deeltjes naar de polen.',
 '4|heelal|Waarvoor gebruikt een navigatieapp satellieten?|Om met signalen je plaats te bepalen|Om het weer van morgen te maken § Het weer voorspellen doen andere satellieten. De app bepaalt je plaats.|Om je scherm licht te geven § Je scherm krijgt licht van je telefoon zelf. Satellieten sturen signalen om je plaats te bepalen.|Om de zwaartekracht te meten|GPS-satellieten sturen tijdsignalen. Je telefoon rekent daarmee je plaats uit.',
 '4|heelal|Waarom bestaat een jaar uit ongeveer 365,25 dagen en hebben we schrikkeljaren?|Elke vier jaar tellen we die extra kwartdagen op tot één dag|Omdat de maan steeds iets langzamer om de aarde draait § De maan bepaalt niet hoe lang een jaar is. De aarde doet ongeveer 365 en een kwart dag over een rondje om de zon.|Omdat de zon soms een paar uur stilstaat aan de hemel|Omdat februari te kort is en elke vier jaar langer moet § Februari krijgt wel een dag extra, maar dat komt door de kwartdagen van de aarde.|Zo blijft de kalender gelijk lopen met de seizoenen.'
]);

// ---------- invulvragen (vanaf groep 5) ----------
INVUL.push(...[
 '2|A|weer|Hoe heten regen, hagel en sneeuw samen?|neerslag|de neerslag|bewolking § Wolken horen bij het weer, maar regen, hagel en sneeuw samen heten neerslag.;luchtdruk;wind|Neerslag meet je met een regenmeter.',
 '2|A|weer|Welk seizoen komt na de zomer?|herfst|de herfst|lente;winter § De winter komt na de herfst. Na de zomer komt eerst de herfst.;voorjaar|Na de zomer komt de herfst.',
 '3|A|weer|Wat meet je met een regenmeter?|neerslag|regen;de neerslag|temperatuur § Temperatuur meet je met een thermometer. Een regenmeter meet neerslag.;wind;luchtdruk|Je leest af hoeveel millimeter regen er is gevallen.',
 '3|A|weer|Hoe heet het effect waardoor gassen warmte bij de aarde vasthouden?|broeikaseffect|het broeikaseffect|klimaat § Klimaat is het gemiddelde weer. Warmte vasthouden heet het broeikaseffect.;golfstroom;smeltwater|Broeikasgassen werken als een deken.',
 '3|A|weer|In welke klimaatzone ligt Nederland?|gematigde zone|gematigd;gematigde;de gematigde zone|tropische zone;poolzone;subtropische zone § Subtropisch is warmer, zoals rond de Middellandse Zee. Nederland ligt in de gematigde zone.|Niet heel heet en niet heel koud.',
 '3|A|weer|Hoe heten bevroren regendruppels uit een buienwolk?|hagel|hagelstenen;hagelbollen|sneeuw;rijp;ijzel § IJzel is regen die op de koude grond bevriest. IJsbolletjes uit een buienwolk: hagel.|Hagel valt vaak bij een onweersbui.',
 '3|A|weer|Hoe heet een wolk die op de grond hangt?|mist|de mist;nevel|dauw § Dauw zijn druppels op het gras. Een wolk op de grond heet mist.;rijp;hagel|In de mist kun je niet ver kijken.',
 '3|A|weer|Welk instituut maakt in Nederland de weerberichten en geeft weeralarm?|KNMI|het KNMI|NASA;RIVM § Het RIVM gaat over gezondheid en milieu. Het weer doet het KNMI.;ANWB|Het KNMI geeft codes geel, oranje en rood.',
 '4|A|weer|Hoe heet de warme zeestroom die onze winters milder maakt?|Golfstroom|de Golfstroom;golfstroom|Noordzeestroom;Atlantische stroom;passaatwind § Een passaatwind is een wind bij de evenaar. De warme zeestroom heet de Golfstroom.|Hij brengt warm water uit het zuiden.',
 '4|A|weer|Hoe heet hoeveel waterdamp er in de lucht zit?|luchtvochtigheid|de luchtvochtigheid;vochtigheid|luchtdruk § Luchtdruk is hoe hard de lucht drukt. Waterdamp in de lucht: luchtvochtigheid.;neerslag;temperatuur|Bij 100% kan er niets meer bij.',
 '2|A|aarde|Hoe heet het rondgaan van water: verdampen, wolken, regen en terug naar zee?|waterkringloop|de waterkringloop;kringloop van water|waterzuivering § Een waterzuivering maakt vies water schoon. Het rondgaan van water heet waterkringloop.;grondwater;riool|Water gaat steeds rond.',
 '2|A|aarde|Welke machine pompt water uit de polder?|gemaal|een gemaal;pomp;molen|dijk;sluis § Een sluis laat schepen door. Water wegpompen doet een gemaal.;riool|Vroeger deden windmolens dat.',
 '3|A|aarde|Hoe heet gesmolten gesteente dat uit een vulkaan stroomt?|lava|de lava|magma § Magma zit nog onder de grond. Buiten de vulkaan heet het lava.;as;zand|Onder de grond heet het magma, boven de grond lava.',
 '3|A|aarde|Hoe heet het trillen van de aardkorst doordat platen verschuiven?|aardbeving|een aardbeving|vulkaan;erosie;tsunami § Een tsunami is een golf die door een beving kan ontstaan. Het trillen zelf is een aardbeving.|Aardbevingen meet je met een seismometer.',
 '3|A|aarde|Hoe heet een stof uit de natuur waarvan we producten maken?|grondstof|een grondstof|afval;product § Een product maak je juist van grondstoffen. Het woord is grondstof.;fabriek|Hout, zand en aardolie zijn grondstoffen.',
 '3|A|aarde|Welke fossiele brandstof werd in Groningen uit de bodem gehaald?|aardgas|gas|aardolie § In Groningen werd vooral aardgas gewonnen, geen aardolie.;steenkool;turf|Door de gaswinning ontstonden aardbevingen.',
 '3|A|aarde|Hoe heet de buitenste laag van de aarde?|aardkorst|de aardkorst;korst|mantel;kern;dampkring § De dampkring is lucht. De buitenste laag steen heet de aardkorst.|De aardkorst is opgedeeld in platen.',
 '4|A|aarde|Hoe heet het afbrokkelen van gesteente door water, ijs of planten?|verwering|de verwering|erosie § Erosie is het wegvoeren. Het afbrokkelen zelf heet verwering.;sedimentatie;verzuring|Daarna kan erosie het losse materiaal wegvoeren.',
 '4|A|aarde|Hoe heet het wegvoeren van losgeraakt materiaal door water, wind of ijs?|erosie|de erosie|verwering § Verwering is het afbrokkelen. Het wegvoeren heet erosie.;sedimentatie;inklinking|Rivieren en wind zorgen voor erosie.',
 '2|A|heelal|Welke planeet staat het dichtst bij de zon?|Mercurius|mercurius|Venus § Venus is de tweede planeet. Mercurius staat het dichtst bij de zon.;Mars;Aarde|Mercurius is ook de kleinste planeet.',
 '2|A|heelal|Hoe heet het als je de hele ronde maan ziet?|volle maan|volle maan;de volle maan|nieuwe maan § Bij nieuwe maan zie je juist bijna niets. De hele ronde maan is volle maan.;halve maan;maansverduistering|Bij volle maan staat de aarde tussen zon en maan.',
 '3|A|heelal|Welke kracht houdt de planeten in hun baan om de zon?|zwaartekracht|de zwaartekracht|wrijving;magnetisme § Magnetisme houdt de planeten niet vast. Dat doet de zwaartekracht van de zon.;spierkracht|De zon trekt de planeten aan.',
 '3|A|heelal|Hoe heet het als de maan voor de zon schuift?|zonsverduistering|een zonsverduistering|maansverduistering § Bij een maansverduistering staat de aarde ertussen. Maan voor de zon: zonsverduistering.;eclips van de maan;volle maan|Het wordt dan even donker overdag.',
 '3|A|heelal|Welke planeet heeft opvallende ringen van ijs en steen?|Saturnus|saturnus|Jupiter § Jupiter heeft alleen heel dunne ringen. De opvallende ringen zijn van Saturnus.;Mars;Venus|Ook andere gasreuzen hebben ringen, maar die van Saturnus zie je het best.',
 '3|A|heelal|Hoe heet de laag lucht rond de aarde?|dampkring|de dampkring;atmosfeer|aardkorst;ozonlaag § De ozonlaag is maar een deel van de lucht. De hele laag lucht heet dampkring.;ruimte|De dampkring beschermt ons en houdt warmte vast.',
 '3|A|heelal|Hoe heet het stijgen van het zeewater door de maan?|vloed|de vloed|eb § Bij eb zakt het water juist. Stijgen heet vloed.;golf;tsunami|Bij eb zakt het water weer.',
 '3|A|heelal|Hoe heet een stukje steen dat opbrandt in de dampkring?|meteoor|vallende ster;een meteoor|komeet § Een komeet is een grote bol ijs en stof met een staart. Een opbrandend steentje is een meteoor.;satelliet;planeet|Je ziet het als een lichtstreep.',
 '4|A|heelal|Hoe heet een voorwerp dat in een baan om een planeet draait?|satelliet|een satelliet;maan|komeet § Een komeet draait om de zon, niet om een planeet. Om een planeet: satelliet.;meteoor;ster|De maan is een natuurlijke satelliet.',
 '4|A|heelal|In welk sterrenstelsel ligt ons zonnestelsel?|Melkweg|de Melkweg;melkweg|Andromeda § Andromeda is een ander sterrenstelsel. Wij liggen in de Melkweg.;Orion;Grote Beer|De Melkweg heeft miljarden sterren.'
].map(invulRegel));

// ---------- koppelen en volgorde ----------
KOPPEL.push(...[
 '2|A|weer|lente|bloesem aan de bomen','2|A|weer|zomer|langste dagen van het jaar','2|A|weer|herfst|bladeren vallen','2|A|weer|winter|kortste dagen van het jaar','2|A|weer|onweer|bliksem en donder',
 '4|A|weer|Golfstroom|warme zeestroom naar het noorden','4|A|weer|luchtvochtigheid|hoeveel waterdamp in de lucht zit','4|A|weer|aardas|staat scheef, daardoor seizoenen','4|A|weer|KNMI|waarschuwt voor gevaarlijk weer','4|A|weer|hogedrukgebied|meestal droog en rustig weer',
 '1|A|aarde|zee|groot zout water','1|A|aarde|papierbak|oud papier','1|A|aarde|polder|laag land met een dijk eromheen','1|A|aarde|kraan dichtdraaien|water besparen','1|A|aarde|prullenbak|afval weggooien',
 '1|A|heelal|dag|de zon schijnt','1|A|heelal|nacht|het is donker','1|A|heelal|telescoop|kijker voor de sterren','1|A|heelal|raket|vliegt de ruimte in','1|A|heelal|astronaut|reist naar de ruimte',
 '3|A|heelal|zonsverduistering|de maan schuift voor de zon','3|A|heelal|maansverduistering|de maan in de schaduw van de aarde','3|A|heelal|eb en vloed|zeewater zakt en stijgt','3|A|heelal|dampkring|laag lucht om een planeet','3|A|heelal|Saturnus|planeet met ringen'
].map(x=>{ const d=x.split('|'); return {b:+d[0],dom:d[1],sub:d[2],l:d[3],r:d[4]} }));
VOLGORDE.push(...[
 '2|A|weer|Zet in de goede volgorde: zo ontstaat een regenbui.|zon verwarmt het water > water verdampt > waterdamp koelt af in de lucht > er ontstaat een wolk > het gaat regenen',
 '3|A|weer|Zet in de goede volgorde: zo versterken mensen het broeikaseffect.|fossiele brandstof verbranden > er komt koolstofdioxide vrij > meer warmte blijft bij de aarde > de aarde warmt op',
 '4|A|weer|Zet in de goede volgorde: zo ontstaat een stapelwolk.|zon verwarmt de grond > warme lucht stijgt op > lucht koelt af > waterdamp condenseert > er ontstaat een wolk',
 '1|A|aarde|Zet in de goede volgorde: zo wordt een oude krant weer nieuw papier.|krant in de papierbak > vrachtwagen haalt het op > fabriek maakt er nieuw papier van > nieuwe krant',
 '4|A|aarde|Zet in de goede volgorde: zo ontstaat zandsteen.|gesteente verweert > zand wordt meegevoerd door een rivier > zand bezinkt in lagen > lagen worden samengeperst tot zandsteen',
 '1|A|heelal|Zet in de goede volgorde: zo gaat een dag.|ochtend: de zon komt op > middag: de zon staat hoog > avond: de zon gaat onder > nacht: het is donker',
 '4|A|heelal|Zet op volgorde van klein naar groot.|maan > aarde > zon > Melkweg'
].map(x=>{ const d=x.split('|'); return {b:+d[0],dom:d[1],sub:d[2],vraag:d[3],delen:d[4].split('>').map(y=>y.trim())} }));

// ===== Verdieping Techniek en onderzoek (10-12-2026): uitleg vooraf, meer vragen per band en meer vraagvormen =====

// ---------- uitleg vooraf (zie intro.js) ----------
intro('T','onderzoek',1,'Onderzoeken is iets uitzoeken door goed te kijken en te proberen. | Je begint met een vraag, bijvoorbeeld: drijft een appel? Daarna denk je na wat er gaat gebeuren. Dat is je verwachting. | Dan doe je de proef en kijk je goed. Klopte je verwachting?',
  'onderzoeken = iets uitzoeken; vraag = wat je wilt weten; verwachting = wat je denkt dat er gebeurt; loep = vergrootglas');
intro('T','onderzoek',2,'Een onderzoek doe je in stappen: onderzoeksvraag, verwachting, proef doen, meten en opschrijven, en een conclusie. | Bij een eerlijke proef verander je maar één ding. De rest houd je gelijk. Zo weet je wat het verschil maakt. | Je meet met instrumenten: een liniaal, een weegschaal, een thermometer, een stopwatch of een maatbeker.',
  'onderzoeksvraag = de vraag die je met je onderzoek wilt beantwoorden; eerlijke proef = je verandert maar één ding; meten = met een instrument een getal bepalen; conclusie = het antwoord op je onderzoeksvraag');
intro('T','onderzoek',3,'Een hypothese is een verwachting die je met een proef kunt toetsen. | Wat je zelf verandert, is de onafhankelijke variabele. Wat je meet, is de afhankelijke variabele. Met een controlegroep heb je iets om mee te vergelijken. | Je resultaten zet je in een tabel of grafiek. Klopt je hypothese niet, dan schrijf je dat eerlijk op.',
  'hypothese = verwachting die je kunt toetsen; variabele = iets wat kan veranderen; controlegroep = groep zonder verandering, om mee te vergelijken; lijngrafiek = laat zien hoe iets verandert in de tijd; waarneming = wat je ziet of meet');
intro('T','onderzoek',4,'Een goed onderzoek is betrouwbaar en valide: je meet echt wat je wilt meten, en een ander kan je proef herhalen en hetzelfde vinden. | Een waarneming is wat je meet; een interpretatie is wat je ervan denkt. Een correlatie bewijst nog geen oorzaak. | Wetenschappers werken met modellen en kunnen hun ideeën aanpassen als er nieuw bewijs komt. Let ook op wie een onderzoek betaalt.',
  'betrouwbaar = bij herhalen krijg je ongeveer hetzelfde resultaat; valide = je meet wat je echt wilt meten; correlatie = twee dingen veranderen samen; model = vereenvoudigde voorstelling van de werkelijkheid; nauwkeurigheid = de kleinste waarde die je kunt aflezen');
intro('T','ontwerp',1,'Ontwerpen is iets bedenken en maken dat een probleem oplost. | Eerst bedenk en teken je hoe het eruit moet zien. Dan kies je materialen en ga je bouwen. | Werkt het niet goed? Dan probeer je het opnieuw en maak je het beter.',
  'ontwerpen = iets bedenken en maken; tekening = plaatje van je idee; materiaal = waar je het van maakt; stevig = valt niet snel om of stuk');
intro('T','ontwerp',2,'Ontwerpen gaat in stappen: het probleem, de eisen, ideeën, een ontwerp maken, testen en verbeteren. Dat heet de ontwerpcyclus. | In een programma van eisen schrijf je op waar je ontwerp aan moet voldoen. Een eerste proefversie heet een prototype. | Driehoeken maken een bouwwerk extra stevig. Kies een materiaal dat past bij wat het ontwerp moet kunnen.',
  'ontwerpcyclus = de stappen van probleem tot verbeterd ontwerp; eis = waar je ontwerp aan moet voldoen; prototype = eerste proefversie; schets = eerste tekening van je idee');
intro('T','ontwerp',3,'Een goed ontwerp past bij de gebruiker. Daarom let je op ergonomie: het ontwerp moet passen bij het menselijk lichaam. | Met een technische tekening met maten kan iemand anders je ontwerp precies maken. | Je test je ontwerp eerlijk, bijvoorbeeld met steeds meer gewicht, en kiest zo mogelijk voor gerecycled materiaal.',
  'ergonomie = een ontwerp afstemmen op het lichaam; technische tekening = tekening met maten; belasting = het gewicht of de kracht op een ontwerp; constructie = de manier waarop iets in elkaar zit');
intro('T','ontwerp',4,'Bij ontwerpen moet je vaak kiezen tussen eisen die elkaar tegenwerken, bijvoorbeeld sterk en licht. Dan maak je een compromis. | Ingenieurs testen ontwerpen eerst met schaalmodellen en computersimulaties. Gebruikerstesten laten zien wat er beter kan. | Met een levenscyclusanalyse kijk je naar de milieu-invloed van grondstof tot afval. Een modulair ontwerp kun je makkelijk repareren.',
  'compromis = keuze tussen eisen die elkaar tegenwerken; schaalmodel = verkleinde versie; simulatie = test op de computer; levenscyclusanalyse = milieu-invloed van grondstof tot afval; modulair = opgebouwd uit losse, vervangbare onderdelen');
intro('T','techniek',1,'Techniek is alles wat mensen bedenken om iets makkelijker te maken. | Met gereedschap kun je dingen maken: met een schaar knip je, met een hamer sla je een spijker in hout. | Een fiets is ook techniek: je trapt op de pedalen, de ketting laat het wiel draaien en met de rem stop je.',
  'techniek = slimme oplossingen van mensen; gereedschap = hulpmiddel om iets te maken; machine = apparaat dat werk doet');
intro('T','techniek',2,'In veel apparaten zitten slimme onderdelen. Tandwielen brengen een draaiende beweging over, een hefboom vergroot je kracht. | Een sensor neemt iets waar, zoals licht of beweging. Een algoritme is een stappenplan voor een computer. | Ingenieurs bedenken en bouwen bruggen, machines en apparaten.',
  'tandwiel = wiel met tanden dat een ander wiel laat draaien; sensor = neemt iets waar; algoritme = stappenplan voor een computer; ingenieur = bedenkt en bouwt techniek');
intro('T','techniek',3,'Een technisch systeem heeft een invoer, een verwerking en een uitvoer. Een thermostaat meet bijvoorbeeld de temperatuur (invoer), vergelijkt die (verwerking) en zet de verwarming aan of uit (uitvoer). | Een elektromotor maakt beweging van stroom, een dynamo maakt stroom van beweging. | Robots werken met sensoren en als-dan-regels.',
  'systeem = onderdelen die samenwerken; invoer = wat erin gaat; uitvoer = wat eruit komt; elektromotor = maakt beweging van stroom; als-dan-regel = als dit gebeurt, doe dan dat');
intro('T','techniek',4,'In een regelsysteem wordt de uitvoer gemeten en gebruikt om bij te sturen: terugkoppeling. | Computers werken met twee toestanden, 0 en 1: binair. Een accu slaat energie op als chemische energie, een warmtepomp haalt warmte uit lucht, bodem of water. | Techniek heeft voordelen, maar soms ook nadelen zoals afval of nieuwe risico\'s. Die weeg je af.',
  'terugkoppeling = uitvoer meten om bij te sturen; binair = rekenen met alleen 0 en 1; accu = oplaadbare batterij; warmtepomp = haalt warmte uit de omgeving; transformator = verandert de spanning');

// ---------- meer meerkeuzevragen ----------
vragen('T',[
 // onderzoeken en proefjes
 '1|onderzoek|Je wilt weten hoe warm het buiten is. Wat gebruik je?|Een thermometer|Een liniaal|Een weegschaal § Met een weegschaal weeg je hoe zwaar iets is. Hoe warm het is, meet een thermometer.|Een loep|Een thermometer meet de temperatuur.',
 '1|onderzoek|Je laat een veer en een steen tegelijk vallen. Wat zie je?|De steen is eerder beneden|De veer is eerder beneden|Ze komen tegelijk aan § Alleen zonder lucht komen ze tegelijk aan. Hier remt de lucht de veer af.|Ze blijven allebei zweven in de lucht|De lucht remt de veer veel meer af.',
 '1|onderzoek|Wat doe je NIET bij een proefje?|Iets proeven zonder dat het mag|Goed kijken|Je verwachting opschrijven § Je verwachting opschrijven is juist goed. Proeven zonder dat het mag niet.|Netjes opruimen|Proef nooit iets bij een proefje als het niet mag.',
 '1|onderzoek|Je kijkt elke dag hoe hoog je boon gegroeid is. Wat doe je?|Je meet en schrijft het op|Je raadt het § Raden is niet precies. Meten en opschrijven wel.|Je kijkt alleen op de eerste dag|Je trekt eraan|Zo zie je hoe snel hij groeit.',
 '1|onderzoek|Je wilt weten welke bal het hoogst stuitert. Wat doe je?|Alle ballen van dezelfde hoogte laten vallen|Elke bal van een andere hoogte gooien § Als de hoogte verschilt, is het niet eerlijk. Dan weet je niet waardoor het komt.|Alleen naar de mooiste bal kijken|De ballen in een zak doen|Zo is het eerlijk.',
 '1|onderzoek|Wat doe je na een proefje?|Opruimen en vertellen wat je zag|Alles laten liggen § Alles laten liggen is niet netjes en soms gevaarlijk. Ruim op en vertel wat je zag.|Weglopen zonder te kijken|Alles weggooien zonder te kijken|Wat je ontdekt hebt, vertel je aan anderen.',
 '2|onderzoek|Je meet de tijd die een knikker nodig heeft van een helling. Wat gebruik je?|Een stopwatch|Een thermometer § Een thermometer meet temperatuur. Tijd meet je met een stopwatch.|Een maatbeker|Een weegschaal § Een weegschaal meet hoe zwaar iets is, geen tijd.|Met een stopwatch meet je tijd.',
 '2|onderzoek|Je onderzoekt of planten beter groeien met meer water. Wat moet gelijk blijven?|Het soort plant, de pot, de grond en het licht|De hoeveelheid water die elke plant krijgt § Het water is juist wat je verandert. De rest moet gelijk blijven.|Niets, je mag alles tegelijk veranderen § Als je alles verandert, weet je niet of het water het verschil maakte. Houd de rest gelijk.|Alleen de kleur en de vorm van de pot|Je verandert alleen de hoeveelheid water.',
 '2|onderzoek|Welke zin is een mening?|Een cactus is de mooiste plant|Een cactus bewaart water § Dat een cactus water bewaart, kun je nagaan. Dat is een feit.|Een cactus heeft stekels § Dat een cactus stekels heeft, kun je zien en controleren. Dat is een feit, geen mening.|Een cactus groeit in droge gebieden|Een mening kun je niet meten of bewijzen.',
 '2|onderzoek|Waarmee meet je hoeveel water er in een beker zit?|Met een maatbeker|Met een liniaal § Met een liniaal meet je lengte. Voor water gebruik je een maatbeker.|Met een thermometer § Een thermometer meet hoe warm het water is, niet hoeveel. Gebruik een maatbeker.|Met een stopwatch|Met een maatbeker meet je volume in milliliter.',
 '2|onderzoek|Waarom schrijf je je metingen meteen op?|Zodat je ze niet vergeet en later kunt vergelijken|Omdat de juf of meester dat nu eenmaal wil § Het gaat niet om de juf. Opschrijven zorgt dat je niets vergeet en later kunt vergelijken.|Om je schrift mooi en netjes te maken|Dat hoeft niet, je onthoudt ze toch wel § Je vergeet meetwaarden snel. Daarom schrijf je ze meteen op.|Wat je onthoudt, verandert snel. Als je meteen opschrijft, kun je later eerlijk vergelijken en kan een ander je onderzoek controleren.',
 '3|onderzoek|Je onderzoekt of de temperatuur invloed heeft op hoe snel suiker oplost. Wat is de onafhankelijke variabele?|De temperatuur van het water|De tijd tot de suiker is opgelost § De tijd meet je als uitkomst. Dat is de afhankelijke variabele.|De hoeveelheid suiker § De hoeveelheid suiker houd je juist gelijk. Je verandert zelf de temperatuur.|Het soort beker|Wat je zelf verandert, is de onafhankelijke variabele.',
 '3|onderzoek|Welke grafiek gebruik je om de lengte van leerlingen in je klas te vergelijken?|Een staafgrafiek|Een lijngrafiek § Een lijngrafiek past bij een verandering in de tijd. Leerlingen vergelijk je met staven.|Een cirkeldiagram met tijd § Een cirkeldiagram laat delen van een geheel zien, en tijd speelt hier geen rol. Vergelijken doe je met staven.|Geen grafiek|Met staven vergelijk je losse waarden.',
 '3|onderzoek|Waarom is het slim om een proef met meer dan één plant te doen?|Eén plant kan toevallig afwijken|Dan is het sneller klaar § Meer planten kost juist meer werk, maar je ziet zo wat toeval is.|Dan hoeft het niet eerlijk § Een proef moet altijd eerlijk zijn. Meer planten helpen omdat één plant toevallig kan afwijken.|Dan heb je minder werk|Meer metingen maken je uitkomst betrouwbaarder.',
 '3|onderzoek|Wat doet een natuurkundige?|Onderzoekt krachten, energie, licht en materie|Onderzoekt alleen planten en bomen § Planten onderzoekt een bioloog. Een natuurkundige onderzoekt krachten en energie.|Geneest zieke mensen in het ziekenhuis § Zieke mensen genezen doet een arts. Een natuurkundige onderzoekt krachten, energie en licht.|Ontwerpt kleding en schoenen|Natuurkunde gaat over hoe de natuur werkt.',
 '4|onderzoek|Wat betekent het dat een meting betrouwbaar is?|Bij herhalen krijg je ongeveer hetzelfde resultaat|Je hebt maar één keer heel precies gemeten § Eén keer meten zegt weinig. Betrouwbaar is: bij herhalen ongeveer hetzelfde.|Het resultaat klopt met wat je zelf vindt § Wat je zelf vindt, maakt een meting niet betrouwbaar. Bij herhalen moet je ongeveer hetzelfde krijgen.|De meting is met een duur apparaat gedaan|Een meting is betrouwbaar als je bij herhalen ongeveer hetzelfde meet. Daarom meet je vaker en neem je het gemiddelde.',
 '4|onderzoek|Wat betekent het dat een onderzoek valide is?|Je meet echt wat je wilt meten|Je hebt heel veel gemeten § Veel meten maakt het betrouwbaarder, maar valide gaat over meten wat je wilt meten.|Je hebt een mooie grafiek § Een mooie grafiek zegt niet of je het goede meet. Valide is: je meet echt wat je wilt meten.|Je hypothese klopte|Een valide onderzoek meet het goede.',
 '4|onderzoek|IJsverkoop en verdrinkingen stijgen allebei in de zomer. Wat kun je concluderen?|Er is een verband, maar ijs eten is niet de oorzaak: de warmte speelt mee|IJs eten veroorzaakt verdrinkingen, want met een volle buik zwem je slechter § Samen stijgen bewijst geen oorzaak. De warmte zorgt voor allebei.|Verdrinkingen zorgen ervoor dat mensen meer ijs gaan kopen § Verdrinkingen laten mensen geen ijs kopen. Allebei komen ze door het warme weer.|Er is geen enkel verband, want het zijn twee heel verschillende dingen|Een correlatie is nog geen oorzaak.',
 '4|onderzoek|Waarom laten wetenschappers hun onderzoek nakijken door andere wetenschappers?|Zo worden fouten eerder ontdekt|Zo wordt het onderzoek duurder § Nakijken is niet bedoeld om het duurder te maken. Anderen vinden zo fouten eerder.|Zo hoeft er niet gemeten te worden § Er wordt juist wel gemeten. Anderen kijken mee om fouten te vinden.|Zo blijft het geheim|Iedereen maakt weleens een fout. Andere deskundigen kijken kritisch mee (peer review), zodat fouten worden gevonden voordat het onderzoek verschijnt.',
 // ontwerpen en maken
 '1|ontwerp|Je wilt een huisje van karton maken dat niet omvalt. Wat helpt?|Een stevige, brede bodem|Een heel smalle bodem § Een smalle bodem valt juist makkelijk om. Maak hem breed.|Geen bodem|Een rond dak van papier|Hoe breder de onderkant, hoe steviger.',
 '1|ontwerp|Welk materiaal laat geen water door, voor een bootje?|Plastic|Papier § Papier wordt nat en zakt in elkaar. Plastic laat geen water door.|Wc-papier|Stof|Plastic wordt niet nat en zacht.',
 '1|ontwerp|Je wilt een vliegtuigje vouwen dat ver vliegt. Wat doe je als hij niet ver vliegt?|Een ander model proberen en het opnieuw testen|Hem weggooien en meteen stoppen § Weggooien leert je niets. Probeer iets anders en test opnieuw.|Hem nat maken zodat hij zwaarder wordt|Er een steentje in stoppen en hard gooien|Proberen en verbeteren hoort bij ontwerpen.',
 '1|ontwerp|Waarom heeft een stoel vier poten?|Zo staat hij stevig|Zo is hij mooier § Het gaat niet om mooi. Met vier poten staat hij stevig.|Zo is hij zachter|Zo kan hij rollen|Met vier poten wiebelt een stoel niet.',
 '1|ontwerp|Wat gebruik je om een tekening van je ontwerp te maken?|Papier en potlood|Een hamer en spijkers § Met een hamer bouw je, maar een tekening maak je met papier en potlood.|Een zaag|Een lijmpot|Een tekening helpt je om je idee te laten zien.',
 '1|ontwerp|Je wilt een knikkerbaan maken. Wat moet de baan doen?|Een beetje schuin aflopen|Helemaal plat liggen § Op een platte baan blijft de knikker liggen. Hij moet een beetje schuin aflopen.|Steeds omhoog lopen|Gaten in de bodem hebben|Op een helling rolt de knikker vanzelf.',
 '2|ontwerp|Wat is een eis voor een fietshelm?|Hij moet je hoofd beschermen bij een val|Hij moet zo zwaar mogelijk zijn § Een zware helm is niet fijn en niet veiliger. Hij moet je hoofd beschermen.|Hij moet altijd rood of oranje zijn § De kleur maakt een helm niet veiliger. Hij moet je hoofd beschermen bij een val.|Hij moet een geluid maken als je valt|Een eis zegt wat het ontwerp moet kunnen.',
 '2|ontwerp|Waarom test je een ontwerp?|Om te zien of het doet wat het moet doen|Omdat het leuk is om dingen kapot te maken § Testen is niet om iets kapot te maken. Je kijkt of het werkt.|Om het duurder te maken § Testen is niet om iets duurder te maken. Je kijkt of het ontwerp doet wat het moet doen.|Testen is niet nodig|Bij het testen zie je wat er beter kan.',
 '2|ontwerp|Welke vorm is het stevigst voor een toren van rietjes?|Een driehoek|Een vierkant zonder schuine latjes § Een vierkant zonder schuine latjes klapt makkelijk scheef. Een driehoek niet.|Een cirkel van papier § Papier zakt in elkaar als je erop drukt. Een driehoek van rietjes vervormt niet.|Een rechte streep|Een driehoek kan niet scheef worden geduwd.',
 '2|ontwerp|Waarom maak je eerst een schets?|Om je idee snel te laten zien en te bespreken|Omdat het verplicht is bij elk ontwerp § Een schets is niet verplicht, maar wel handig om je idee snel te laten zien.|Om zo lang mogelijk bezig te zijn § Een schets is juist snel. Je laat er je idee mee zien om het te bespreken.|Om het ontwerp duurder en mooier te maken|Een schets is een snelle eerste tekening.',
 '2|ontwerp|Welk materiaal kies je voor een stevige brug van een kartonnen doos over een sloot van een speelgoedstad?|Stevig karton met vouwen of driehoeken|Een paar velletjes wc-papier op elkaar § Wc-papier scheurt en wordt slap als het nat wordt. Kies stevig karton met vouwen.|Een dun stuk aluminiumfolie § Aluminiumfolie is dun en zakt meteen in. Stevig karton met vouwen werkt beter.|Een natte theedoek die je strak trekt|Vouwen en driehoeken maken karton stijver.',
 '2|ontwerp|Wat doe je als je ontwerp niet aan alle eisen voldoet?|Je past het ontwerp aan en test opnieuw|Je verandert de eisen stiekem achteraf § De eisen achteraf veranderen is valsspelen. Pas het ontwerp aan.|Je stopt en begint aan iets anders § Stoppen leert je niets. Pas het ontwerp aan en test opnieuw.|Je zegt dat het toch goed genoeg is|Zo doorloop je de ontwerpcyclus opnieuw.',
 '3|ontwerp|Waarom heeft een schaar zachte handvatten?|Zodat hij prettig in je hand ligt|Om beter en scherper te knippen § Zachte handvatten maken de schaar niet scherper. Ze liggen prettig in je hand.|Om de schaar zwaarder te maken § Zachte handvatten maken een schaar niet zwaarder. Ze liggen prettig in je hand.|Om het mes sneller te laten slijten|Een product moet passen bij het lichaam van de gebruiker. Zachte, ronde handvatten drukken minder in je hand. Dat heet ergonomie.',
 '3|ontwerp|Waarom is een I-balk (in de vorm van een I) zo stevig?|Het materiaal zit boven en onder, waar het meeste moet worden opgevangen|Hij is van plastic gemaakt, en plastic buigt niet zo snel als staal § Een I-balk is meestal van staal, niet van plastic. Het materiaal boven en onder vangt het meeste op.|Hij is hol vanbinnen, en holle balken zijn altijd sterker § Een I-balk is niet hol. Het materiaal zit boven en onder, waar het moet.|Hij is helemaal rond, zodat de kracht naar alle kanten gaat|Zo heb je met weinig materiaal veel stevigheid.',
 '3|ontwerp|Wat staat er op een technische tekening dat NIET op een schets hoeft?|Precieze maten|Je idee § Ook een schets laat je idee zien. Precieze maten zet je alleen op een technische tekening.|Een vorm|De naam van het voorwerp § De naam mag op allebei. Precieze maten horen alleen op de technische tekening.|Met maten kan iemand het precies maken.',
 '3|ontwerp|Je ontwerpt een tas voor een rolstoelgebruiker. Wat doe je eerst?|Vragen wat de gebruiker nodig heeft|Direct beginnen met knippen en naaien § Eerst knippen is te vroeg. Je wilt eerst weten wat de gebruiker nodig heeft.|Een mooie tas in de winkel kopen § Een tas uit de winkel past misschien niet. Vraag eerst wat de gebruiker nodig heeft.|De duurste stof uitkiezen die er is|Een ontwerp begint bij de gebruiker.',
 '3|ontwerp|Waarom gebruiken ontwerpers steeds vaker een 3D-printer voor een prototype?|Ze kunnen snel en goedkoop een proefmodel maken|Het eindproduct wordt daardoor altijd beter § Een prototype is nog geen eindproduct. De printer maakt snel een proefmodel.|Het is verplicht bij elk nieuw product § Een 3D-printer is niet verplicht. Je maakt er snel en goedkoop een proefmodel mee.|Een 3D-printer tekent alleen het ontwerp op papier|Zo kunnen ze vaker testen en verbeteren.',
 '3|ontwerp|Waarom heeft een fietsframe vaak driehoeken?|Driehoeken maken het frame stevig en toch licht|Driehoeken maken het frame mooier en sneller § Het gaat niet om mooi of snel. Driehoeken zijn stevig en licht.|Driehoeken helpen de fiets sneller te remmen § Remmen doen de remmen, niet het frame. Driehoeken maken het frame stevig en licht.|Driehoeken beschermen de ketting tegen vuil|Met driehoeken heb je weinig materiaal nodig.',
 '4|ontwerp|Een telefoon moet licht én onbreekbaar zijn. Wat moet de ontwerper doen?|Een compromis zoeken tussen de eisen|Alleen naar de prijs kijken § Alleen naar de prijs kijken lost niets op. Je zoekt een middenweg tussen licht en sterk.|De eisen negeren|Altijd het zwaarste materiaal kiezen § Het zwaarste materiaal maakt de telefoon juist zwaar. Je zoekt een middenweg.|Sterk materiaal is vaak zwaarder. De ontwerper zoekt de beste balans tussen de eisen: een compromis.',
 '4|ontwerp|Waarom ontwerpen bedrijven producten die makkelijk te repareren zijn?|Zo gaan ze langer mee en ontstaat er minder afval|Zo gaan ze sneller kapot en kopen mensen iets nieuws § Dit is precies het omgekeerde. Repareren laat iets juist langer meegaan.|Zo zijn ze duurder om te maken en verdienen ze meer § Makkelijk te repareren producten zijn niet duurder bedoeld. Ze gaan langer mee en geven minder afval.|Dat is niet nodig, want kapotte dingen gooi je weg|Repareren past bij een circulaire economie.',
 '4|ontwerp|Wat is het voordeel van een computersimulatie bij het ontwerpen van een brug?|Je kunt veel varianten testen zonder iets te bouwen|De brug wordt dan vanzelf door de computer gebouwd § De computer bouwt de brug niet. Je test er veel ontwerpen mee.|Je hoeft daarna helemaal niets meer te rekenen § Je moet daarna nog steeds rekenen en controleren. Het voordeel is dat je veel varianten kunt testen.|Je hebt dan geen eisen meer nodig voor de brug|Zo spaar je tijd en materiaal.',
 '4|ontwerp|Wat is duurzaam ontwerpen?|Ontwerpen met zo min mogelijk schade voor mens en milieu, van grondstof tot afval|Zo goedkoop mogelijk ontwerpen, zodat zo veel mogelijk mensen het kunnen kopen § Goedkoop is niet hetzelfde als duurzaam. Het gaat om weinig schade aan milieu en mens.|Zo snel mogelijk ontwerpen, zodat het product snel in de winkel ligt § Snelheid is geen duurzaamheid. Duurzaam is zo min mogelijk schade, van grondstof tot afval.|Een ontwerp maken dat zo duur mogelijk is, zodat het lang meegaat|Je kijkt naar de hele levensloop van een product.',
 '4|ontwerp|Waarom maakt een ontwerper een gebruikersscenario?|Om te beschrijven hoe iemand het product stap voor stap gebruikt|Om de prijs van het product in de winkel en online te bepalen § De prijs bepaal je niet met een scenario. Het beschrijft hoe iemand het product stap voor stap gebruikt.|Om te bepalen hoe groot de fabriek moet worden voor het product|Om de kleur, de vorm en het logo van het product te kiezen § Een scenario gaat niet over het uiterlijk, maar over hoe iemand het product gebruikt.|Zo ontdek je waar een gebruiker tegenaan loopt.',
 '4|ontwerp|Wat betekent het als een product ontworpen is voor demontage?|Je kunt het makkelijk uit elkaar halen om onderdelen te hergebruiken|Het is zo gemaakt dat het snel kapotgaat en je een nieuw moet kopen § Demontage gaat niet over snel kapotgaan. Het betekent dat je het makkelijk uit elkaar haalt voor hergebruik.|Het is helemaal aan elkaar gelijmd, zodat het niet uit elkaar valt § Helemaal gelijmd kun je juist niet uit elkaar halen.|Het kan niet gerepareerd worden en moet in één keer worden weggegooid|Als je onderdelen los kunt schroeven in plaats van lijmen, kun je ze vervangen of hergebruiken. Zo wordt er minder weggegooid.',
 // techniek om je heen
 '1|techniek|Waarvoor gebruik je een zaag?|Om hout door te zagen|Om papier te knippen § Papier knip je met een schaar. Met een zaag zaag je hout.|Om dingen te lijmen|Om te meten hoe lang iets is|Met een zaag maak je hout korter.',
 '1|techniek|Wat doet een wasmachine?|Kleren wassen|Eten koken § Koken doe je op het fornuis. Een wasmachine wast kleren.|Muziek maken|Licht geven|Een wasmachine maakt je kleren schoon.',
 '1|techniek|Waarom heeft een fiets licht?|Zodat anderen je in het donker zien|Om je handen warm te houden in de winter|Om sneller te kunnen fietsen § Licht maakt je niet sneller. Anderen zien je dan in het donker.|Om de weg droog te maken als het regent|Fietslicht is in het donker verplicht.',
 '1|techniek|Wat doet een kraan?|Water laten stromen als je hem opendraait|Water koken als je hem opendraait § Water uit de kraan is niet gekookt. Voor heet water heb je een ketel nodig.|Water bevriezen tot ijsblokjes|Water een kleur geven|Met een kraan regel je het water.',
 '1|techniek|Welk gereedschap gebruik je om een schroef vast te draaien?|Een schroevendraaier|Een hamer § Een hamer slaat spijkers. Een schroef draai je met een schroevendraaier.|Een tang|Een steeksleutel|Een schroef draai je met een schroevendraaier.',
 '1|techniek|Wat doet een lift?|Mensen naar boven en beneden brengen|Eten koud houden in de keuken § Een koelkast houdt eten koud. Een lift brengt mensen omhoog en omlaag.|Kleren wassen en drogen|Licht maken in de gang|Een lift is een soort bak die omhoog en omlaag gaat.',
 '2|techniek|Waarom heeft een kruiwagen een wiel vooraan?|Hij werkt als een hefboom, zodat je zware dingen makkelijk verplaatst|Het wiel maakt de kruiwagen mooier en makkelijker te verkopen § Het wiel is er niet voor de sier. De kruiwagen werkt als hefboom met het wiel als draaipunt.|Het wiel maakt de kruiwagen zwaarder, zodat hij niet omvalt § Het wiel maakt hem niet zwaarder. Het werkt als draaipunt van een hefboom.|Het wiel zorgt dat de kruiwagen sneller kan remmen bergaf|Het wiel is het draaipunt. De last zit dicht bij het wiel en jouw handen ver weg, dus je hebt maar weinig kracht nodig.',
 '2|techniek|Wat doet een bewegingssensor bij een buitenlamp?|Hij zet de lamp aan als iemand langsloopt|Hij maakt de lamp feller als het regent § Regen speelt geen rol. De sensor ziet beweging.|Hij meet de temperatuur buiten § Temperatuur meet een thermometer. Een bewegingssensor ziet iemand langslopen.|Hij maakt geluid als er iemand aanbelt|De sensor meet warmte of beweging (invoer). Het systeem beslist dan om de lamp aan te zetten (uitvoer).',
 '2|techniek|Hoe werkt een sluis?|Het water wordt hoger of lager gezet, zodat schepen een hoogteverschil kunnen overbruggen|Hij pompt de zee leeg, zodat schepen over de droge bodem kunnen varen § Een sluis pompt de zee niet leeg. Het water binnen de sluis gaat omhoog of omlaag.|Hij maakt stroom met het water dat erdoorheen stroomt, net als een molen § Stroom maken doet een waterkrachtcentrale. Een sluis zet het water hoger of lager.|Hij zuivert het water, zodat schepen op schoon water kunnen varen|Een sluis heeft twee deuren. Tussen de deuren wordt het water hoger of lager gezet tot het gelijk is aan de andere kant, dan gaat de deur open.',
 '2|techniek|Waarom heeft een fiets versnellingen?|Om makkelijker heuvelop of harder vlak te kunnen fietsen|Om de fiets mooier en duurder te maken in de winkel § Versnellingen zijn niet voor de sier. Ze maken heuvelop of hard rijden makkelijker.|Om sneller te kunnen remmen als er gevaar is § Remmen doe je met de rem. Versnellingen helpen bij heuvels en snelheid.|Om de bel en de lampen beter te laten werken|Met een andere versnelling verander je hoe zwaar het trappen is.',
 '2|techniek|Wat is programmeren?|Een computer of robot een stappenplan geven|Een computer of robot goed schoonmaken § Schoonmaken is geen programmeren. Je geeft een stappenplan.|Een robot een nieuwe kleur verf geven § Programmeren heeft niets met verf te maken. Je geeft een computer of robot een stappenplan.|Een computer aan- en uitzetten met een knop|Met een programma zeg je precies wat er moet gebeuren.',
 '3|techniek|Wat is de invoer bij een automatische deur?|De sensor die iemand ziet aankomen|De deur die vanzelf opengaat § De deur die opengaat, is de uitvoer. De invoer is wat de sensor ziet.|De motor die de deur laat schuiven § De motor is de verwerking, niet de invoer. De invoer is de sensor die iemand ziet.|Het glas van de deur|De sensor neemt waar, de motor zorgt voor de uitvoer.',
 '3|techniek|Waarom is de uitvinding van de stoommachine belangrijk geweest?|Machines konden het zware werk doen, en fabrieken en treinen ontstonden|Mensen konden er voor het eerst mee bellen over grote afstanden § Bellen over afstand kwam pas later met de telefoon. De stoommachine deed zwaar werk.|Hij maakte stroom uit zonlicht, zodat er overal licht kwam § De stoommachine werkt met stoom, niet met zonlicht. Machines namen zwaar werk over.|Hij maakte het weer beter, zodat de oogst groter werd|Dat was het begin van de industriële revolutie.',
 '3|techniek|Wat zet een elektromotor in een elektrische fiets om?|Elektrische energie in beweging|Beweging in elektrische energie § Dit is andersom: dat doet een dynamo. De motor maakt beweging.|Licht in warmte § Een elektromotor gebruikt geen licht. Hij zet stroom om in beweging.|Warmte in beweging|De accu levert elektrische energie. De motor zet die om in bewegingsenergie, zodat de wielen extra hard draaien.',
 '3|techniek|Hoe werkt een stofzuiger?|Een motor zuigt lucht aan, en het stof blijft achter in een zak of bak|Hij blaast het stof zo hard weg dat het de kamer uit vliegt § Wegblazen zou het stof door de kamer verspreiden. Een stofzuiger zuigt het op.|Hij maakt het stof nat, zodat het aan de vloer blijft plakken § Een stofzuiger maakt stof niet nat. Hij zuigt lucht aan en het stof blijft achter.|Hij trekt het stof aan met een sterke magneet in de buis|De lucht gaat door een filter.',
 '3|techniek|Een robot moet stoppen voor een muur. Welke regel past?|Als de sensor een muur ziet, dan stoppen|Altijd rechtdoor rijden, wat er ook gebeurt § Altijd rechtdoor betekent dat hij tegen de muur botst. Je hebt een als-dan-regel nodig.|Als het licht is, dan sneller gaan rijden § Licht zegt niets over een muur. De regel moet over de sensor en de muur gaan.|Nooit stoppen, behalve als de batterij leeg is|Een als-dan-regel laat een robot reageren.',
 '3|techniek|Waarom heeft een huis zonnepanelen en een omvormer?|De omvormer maakt van de stroom van de panelen stroom die in huis bruikbaar is|De omvormer maakt van de stroom van de panelen warm water voor de douche § Een omvormer maakt geen warm water. Hij maakt van de paneelstroom stroom die je in huis kunt gebruiken.|De omvormer draait de zonnepanelen de hele dag met de zon mee|De omvormer is een grote batterij die de stroom van de dag bewaart § Stroom bewaren doet een thuisbatterij. De omvormer zet de stroom om.|Zonnepanelen geven gelijkstroom; in huis gebruik je wisselstroom.',
 '4|techniek|Waarom is een warmtepomp zuiniger dan een elektrische kachel?|Hij verplaatst warmte uit de omgeving in plaats van alle warmte zelf te maken|Hij gebruikt helemaal geen stroom, alleen de warmte van de zon § Een warmtepomp gebruikt wel stroom, maar minder dan de warmte die hij levert.|Hij verbrandt aardgas, en dat is goedkoper dan stroom § Een warmtepomp verbrandt geen gas. Hij verplaatst warmte uit de omgeving.|Hij werkt alleen in de zomer, als het buiten al warm is|Met 1 deel stroom haal je meerdere delen warmte binnen.',
 '4|techniek|Wat doet kunstmatige intelligentie (AI) bij het herkennen van foto\'s?|Een computer leert patronen uit heel veel voorbeelden|De computer kijkt met een soort echte ogen naar de foto § Een computer heeft geen echte ogen. Hij leert patronen uit heel veel voorbeelden.|De computer weet alles al vanzelf, zonder voorbeelden § AI weet niets vanzelf. Het leert van heel veel voorbeelden.|Een mens tekent bij elke foto het goede antwoord|AI kan ook fouten maken; controleer belangrijke uitkomsten.',
 '4|techniek|Waarom gebruiken we hoogspanning voor stroom over grote afstanden?|Er gaat dan minder energie verloren in de draden|Hoogspanning is veel veiliger om in huis te gebruiken § Hoogspanning is juist gevaarlijk. In huis gebruik je 230 volt.|Dan heb je minder of geen draden nodig § Je hebt nog steeds draden nodig. Bij hoogspanning gaat er minder energie verloren.|Dan wordt de stroom vanzelf groene stroom|Bij het stopcontact wordt de spanning weer omlaag getransformeerd.',
 '4|techniek|Wat is een nadeel van veel elektronica?|Er zijn zeldzame grondstoffen voor nodig en het geeft e-waste|Het gebruikt helemaal nooit stroom, ook niet als het aanstaat § Elektronica gebruikt wel stroom. Een echt nadeel is het afval en de grondstoffen.|Het gaat altijd minstens honderd jaar mee § Elektronica gaat juist vaak maar een paar jaar mee. Daardoor ontstaat veel e-waste.|Het kan niet kapotgaan, dus je hebt nooit een nieuwe nodig|Daarom is recyclen van elektronica belangrijk.',
 '4|techniek|Hoe weet een cv-ketel wanneer hij moet stoppen met stoken?|De thermostaat meet dat de gewenste temperatuur bereikt is|De ketel raadt zelf wanneer het warm genoeg is § Een ketel raadt niets. De thermostaat meet de temperatuur.|De radiator geeft de ketel een seintje met een lampje § Een radiator geeft geen seintjes. De thermostaat meet of het warm genoeg is.|De ketel stopt altijd na precies een uur stoken|De thermostaat meet steeds de temperatuur en geeft dat door aan de ketel. Is het warm genoeg, dan stopt de ketel. Dat heet terugkoppeling.'
]);

// ---------- invulvragen (vanaf groep 5) ----------
INVUL.push(...[
 '2|T|onderzoek|Waarmee meet je tijd?|stopwatch|een stopwatch;klok;horloge|thermometer § Een thermometer meet temperatuur. Tijd meet je met een stopwatch.;liniaal;weegschaal|Met een stopwatch meet je in seconden.',
 '2|T|onderzoek|Wat bedenk je vooraf over wat er gaat gebeuren?|verwachting|een verwachting;voorspelling|conclusie § De conclusie schrijf je achteraf. Vooraf bedenk je een verwachting.;meting;proef|Na de proef kijk je of je verwachting klopte.',
 '3|T|onderzoek|Hoe heet een verwachting die je met een proef kunt toetsen?|hypothese|een hypothese|conclusie § De conclusie trek je na de proef. Een toetsbare verwachting is een hypothese.;variabele;meting|Een hypothese kan kloppen of niet.',
 '3|T|onderzoek|Hoe heet iets wat kan veranderen in een proef?|variabele|een variabele|constante § Een constante blijft juist gelijk. Wat kan veranderen, is een variabele.;hypothese;conclusie|Temperatuur en tijd zijn voorbeelden van variabelen.',
 '3|T|onderzoek|Hoe heet de groep waarbij je niets verandert, om mee te vergelijken?|controlegroep|de controlegroep|proefgroep § In de proefgroep verander je juist iets. De vergelijkingsgroep is de controlegroep.;testgroep;klas|Zonder controlegroep weet je niet of je verandering het verschil maakt.',
 '3|T|onderzoek|Welke grafiek gebruik je om losse waarden te vergelijken, zoals lengtes?|staafgrafiek|staafdiagram;een staafgrafiek|lijngrafiek § Een lijngrafiek past bij verandering in de tijd. Losse waarden vergelijk je met staven.;cirkeldiagram;tabel|Staven zijn makkelijk naast elkaar te vergelijken.',
 '3|T|onderzoek|Hoe heet wat je ziet of meet tijdens een proef?|waarneming|een waarneming;observatie|hypothese;mening;verwachting § Een verwachting bedenk je vooraf. Wat je ziet of meet, is een waarneming.|Een waarneming schrijf je precies op.',
 '3|T|onderzoek|Wat draag je om je ogen te beschermen bij een proef?|veiligheidsbril|een veiligheidsbril;labbril|zonnebril § Een zonnebril beschermt niet tegen spatten. Draag een veiligheidsbril.;leesbril;duikbril|Zo krijg je geen spetters in je ogen.',
 '4|T|onderzoek|Hoe heet het als twee dingen samen veranderen, zonder dat het een het ander veroorzaakt?|correlatie|een correlatie;verband|oorzaak § Bij een oorzaak zorgt het een voor het ander. Samen veranderen zonder dat: correlatie.;hypothese;variabele|Een correlatie is geen bewijs voor een oorzaak.',
 '4|T|onderzoek|Hoe heet een vereenvoudigde voorstelling van de werkelijkheid?|model|een model|meting;hypothese;grafiek § Een grafiek laat metingen zien. Een vereenvoudigde voorstelling heet een model.|Het deeltjesmodel is een voorbeeld.',
 '2|T|ontwerp|Hoe heten de stappen van probleem tot verbeterd ontwerp?|ontwerpcyclus|de ontwerpcyclus|onderzoekscyclus § De onderzoekscyclus is voor een vraag beantwoorden. Voor een ontwerp: ontwerpcyclus.;waterkringloop;levenscyclus|Na verbeteren begin je zo nodig opnieuw.',
 '2|T|ontwerp|Hoe heet een snelle eerste tekening van je idee?|schets|een schets|technische tekening § Een technische tekening heeft precieze maten en kost tijd. Snel is een schets.;foto;bouwtekening|Een schets hoeft niet precies te zijn.',
 '3|T|ontwerp|Welk materiaal kies je voor een duurzaam ontwerp: nieuw of gerecycled?|gerecycled|gerecycleerd;hergebruikt|nieuw § Nieuw materiaal kost nieuwe grondstoffen. Gerecycled is duurzamer.;duur;zwaar|Gerecycled materiaal spaart grondstoffen.',
 '3|T|ontwerp|Hoe heet een tekening met precieze maten?|technische tekening|een technische tekening;werktekening|schets § Een schets heeft geen precieze maten. Met maten: technische tekening.;tekening;foto|Hiermee kan iemand anders je ontwerp precies maken.',
 '3|T|ontwerp|Welke vorm maakt een constructie het stevigst?|driehoek|een driehoek|vierkant § Een vierkant kan scheef duwen. Een driehoek houdt zijn vorm.;cirkel;rechthoek|Een driehoek kan niet scheef worden geduwd.',
 '3|T|ontwerp|Hoe heet het gewicht of de kracht die op een ontwerp werkt?|belasting|de belasting|druk;spanning;eis § Een eis is wat het ontwerp moet kunnen. De kracht die erop werkt, is de belasting.|Je test hoeveel belasting je ontwerp kan hebben.',
 '3|T|ontwerp|Met welke printer maak je snel een prototype in drie dimensies?|3D-printer|3D printer;driedimensionale printer|laserprinter § Een laserprinter print op papier. In drie dimensies: 3D-printer.;inktprinter;scanner|Laag voor laag wordt het model opgebouwd.',
 '3|T|ontwerp|Hoe heet de persoon voor wie je iets ontwerpt?|gebruiker|de gebruiker;klant|ontwerper;fabrikant § De fabrikant maakt het product. Voor wie je ontwerpt, is de gebruiker.;ingenieur|Een goed ontwerp past bij de gebruiker.',
 '4|T|ontwerp|Hoe heet een keuze tussen eisen die elkaar tegenwerken?|compromis|een compromis|eis § Eisen kunnen botsen. De keuze daartussen heet een compromis.;prototype;schaalmodel|Sterk en licht tegelijk vraagt vaak om een compromis.',
 '4|T|ontwerp|Hoe heet een test van een ontwerp op de computer?|simulatie|een simulatie;computersimulatie|prototype § Een prototype bouw je echt. Een test op de computer is een simulatie.;schaalmodel;schets|Met een simulatie test je zonder te bouwen.',
 '2|T|techniek|Waarmee draai je een schroef vast?|schroevendraaier|een schroevendraaier|hamer § Met een hamer sla je spijkers. Een schroef draai je met een schroevendraaier.;zaag;tang|De punt past in de gleuf van de schroef.',
 '2|T|techniek|Hoe heet een bouwwerk waarmee schepen een hoogteverschil in het water overbruggen?|sluis|een sluis|dijk;gemaal § Een gemaal pompt water weg. Schepen gaan door een sluis.;brug|In de sluis wordt het water hoger of lager gezet.',
 '3|T|techniek|Hoe heet wat er in een systeem gaat, zoals een meting van een sensor?|invoer|de invoer;input|uitvoer § Uitvoer is wat er uitkomt. Wat erin gaat, is invoer.;verwerking;output|Invoer, verwerking en uitvoer.',
 '3|T|techniek|Hoe heet wat er uit een systeem komt, zoals licht of beweging?|uitvoer|de uitvoer;output|invoer § Invoer is wat erin gaat. Wat eruit komt, is uitvoer.;verwerking;input|De uitvoer is het resultaat.',
 '3|T|techniek|Welk apparaat zet elektrische energie om in beweging?|elektromotor|motor;een elektromotor|dynamo § Een dynamo doet het andersom: beweging wordt stroom.;batterij;lamp|In een elektrische fiets zit een elektromotor.',
 '3|T|techniek|Welke machine was het begin van de industriële revolutie?|stoommachine|de stoommachine|computer;elektromotor § De elektromotor kwam pas later. De industriële revolutie begon met de stoommachine.;windmolen|Fabrieken en treinen gingen op stoom werken.',
 '3|T|techniek|Hoe heet het geven van een stappenplan aan een computer?|programmeren|programmeren;coderen|tekenen;schrijven § Je schrijft wel code, maar het woord voor een stappenplan geven is programmeren.;printen|Een programma bestaat uit regels die de computer uitvoert.',
 '3|T|techniek|Welk onderdeel neemt beweging waar en zet een lamp aan?|sensor|bewegingssensor;een sensor|motor;schakelaar § Een schakelaar zet je zelf om. Beweging waarnemen doet een sensor.;batterij|De sensor merkt de beweging op.',
 '4|T|techniek|Welk apparaat haalt warmte uit lucht, bodem of water om een huis te verwarmen?|warmtepomp|een warmtepomp|cv-ketel § Een cv-ketel verbrandt gas. Warmte uit de omgeving halen doet een warmtepomp.;kachel;boiler|Een warmtepomp is zuiniger dan een gewone kachel.',
 '4|T|techniek|Hoe heet een oplaadbare batterij?|accu|een accu|dynamo § Een dynamo maakt stroom maar slaat niets op. Een oplaadbare batterij is een accu.;zekering;transformator|In een accu wordt energie opgeslagen als chemische energie.'
].map(invulRegel));

// ---------- koppelen en volgorde ----------
KOPPEL.push(...[
 '1|T|onderzoek|loep|dingen groter zien','1|T|onderzoek|vraag|wat je wilt weten','1|T|onderzoek|verwachting|wat je denkt dat er gebeurt','1|T|onderzoek|kijken|goed opletten wat er gebeurt','1|T|onderzoek|opschrijven|zodat je het niet vergeet',
 '4|T|onderzoek|betrouwbaar|bij herhalen hetzelfde resultaat','4|T|onderzoek|valide|je meet wat je wilt meten','4|T|onderzoek|correlatie|twee dingen veranderen samen','4|T|onderzoek|model|vereenvoudigde werkelijkheid','4|T|onderzoek|peer review|andere wetenschappers kijken het na',
 '1|T|ontwerp|schaar|karton knippen','1|T|ontwerp|plakband|stukjes aan elkaar plakken','1|T|ontwerp|brede onderkant|toren valt niet om','1|T|ontwerp|plastic bootje|blijft drijven','1|T|ontwerp|proberen|opnieuw doen als het mislukt',
 '3|T|ontwerp|ergonomie|past bij het menselijk lichaam','3|T|ontwerp|technische tekening|tekening met maten','3|T|ontwerp|belasting|gewicht op een ontwerp','3|T|ontwerp|3D-printer|print een model laag voor laag','3|T|ontwerp|gebruiker|voor wie je ontwerpt',
 '4|T|ontwerp|compromis|kiezen tussen eisen die botsen','4|T|ontwerp|schaalmodel|verkleinde versie','4|T|ontwerp|simulatie|testen op de computer','4|T|ontwerp|modulair|onderdelen los te vervangen','4|T|ontwerp|levenscyclusanalyse|milieu-invloed van grondstof tot afval',
 '2|T|techniek|versnelling|maakt trappen lichter of zwaarder','2|T|techniek|bewegingssensor|zet de buitenlamp aan','2|T|techniek|algoritme|stappenplan voor een computer','2|T|techniek|sluis|schepen gaan omhoog of omlaag','2|T|techniek|kruiwagen|hefboom met een wiel',
 '4|T|techniek|terugkoppeling|uitvoer meten om bij te sturen','4|T|techniek|warmtepomp|haalt warmte uit de omgeving','4|T|techniek|accu|oplaadbare batterij','4|T|techniek|binair|rekenen met 0 en 1','4|T|techniek|transformator|verandert de spanning'
].map(x=>{ const d=x.split('|'); return {b:+d[0],dom:d[1],sub:d[2],l:d[3],r:d[4]} }));
VOLGORDE.push(...[
 '1|T|onderzoek|Zet de stappen van een proefje in de goede volgorde.|vraag bedenken > verwachting zeggen > proefje doen > kijken wat er gebeurt',
 '3|T|onderzoek|Zet in de goede volgorde: zo maak je een grafiek van je metingen.|metingen in een tabel zetten > assen tekenen met grootheid en eenheid > punten zetten > lijn of staven tekenen > titel erboven',
 '1|T|ontwerp|Zet in de goede volgorde: zo maak je een bootje.|bedenken > tekenen > bouwen > testen in water',
 '3|T|ontwerp|Zet in de goede volgorde: zo ontwerp je een nieuwe tas.|gebruiker vragen wat nodig is > eisen opschrijven > schetsen maken > prototype maken > testen met de gebruiker > verbeteren',
 '4|T|ontwerp|Zet de levensloop van een product in de goede volgorde.|grondstof winnen > product maken > vervoeren > gebruiken > recyclen of afval',
 '2|T|techniek|Zet in de goede volgorde: zo gaat een schip door een sluis omhoog.|schip vaart de sluis in > deuren achter gaan dicht > water stroomt in de sluis > schip gaat omhoog > deuren voor gaan open',
 '3|T|techniek|Zet in de goede volgorde: zo werkt een automatische deur.|iemand loopt naar de deur > sensor ziet beweging > besturing geeft een signaal > motor opent de deur',
 '4|T|techniek|Zet de regelkring van een verwarming in de goede volgorde.|thermostaat meet de temperatuur > vergelijkt met de gewenste temperatuur > ketel gaat aan > kamer warmt op > thermostaat meet opnieuw'
].map(x=>{ const d=x.split('|'); return {b:+d[0],dom:d[1],sub:d[2],vraag:d[3],delen:d[4].split('>').map(y=>y.trim())} }));

// ===== Natuur buiten: vragen over duin en polder (hoort bij src/natuurbuiten.js) =====
// Algemene kennis die bij de praktijkopdrachten in de natuurgebieden past: duinen, grazers, weidevogels, polders.
// In verschillende vormen (meerkeuze, koppelen, volgorde, invullen), zodat het niet alleen meerkeuze is.
vragen('D',[
 '1|samen|Wat doe je als je in de natuur wandelt?|Je blijft op het pad|Je plukt bloemen voor thuis § Als iedereen bloemen plukt, blijft er niets over voor de insecten en de volgende wandelaar.|Je rent dieren achterna|Je breekt takken van bomen|Op het pad vertrap je geen planten en stoor je geen dieren.',
 '1|plant|Welk stug gras groeit op de duinen?|Helm|Riet § Riet groeit bij water, niet op droog duinzand. Op de duinen groeit helm.|Mos|Klaver|Helm houdt het zand van de duinen vast.',
 '1|dier|Welke vogel heeft een kuifje op zijn kop en woont in de wei?|De kievit|De merel § Een merel is zwart en heeft geen kuifje. De kievit wel.|De meeuw|De duif|Een kievit heeft een kuifje. Hij roept zijn eigen naam: kie-wiet.',
 '2|samen|Waarom laten natuurbeheerders koeien en paarden grazen in de duinen?|Zodat het duin niet dichtgroeit met gras en struiken|Om melk te maken voor de mensen in het dorp § Het gaat niet om melk. De grazers houden het duin open.|Omdat de dieren geen stal hebben in de winter § De dieren lopen er niet omdat ze geen stal hebben. Ze eten gras en struiken, zodat het duin open blijft.|Om de fietspaden in de duinen kort te maaien|Grazers houden het duin open. Dan is er plek voor bloemen en vlinders.',
 '2|plant|Wat doet helm in de duinen?|Het houdt het zand vast met zijn wortels|Het maakt het zand nat en zwaar § Helm maakt het zand niet nat. Zijn wortels houden het zand vast.|Het jaagt de konijnen uit de duinen § Helm doet niets met konijnen. Zijn lange wortels houden het zand vast.|Het maakt het zand zout, zodat niets groeit|Helm groeit door als het onder het zand raakt en houdt zo het duin bij elkaar.',
 '2|dier|Waar leggen weidevogels zoals de grutto hun eieren?|Op de grond in het weiland|Hoog in een boom bij de boerderij § Weidevogels broeden niet in bomen. Ze leggen hun eieren op de grond.|In een nestkast aan een paal § Een nestkast is voor vogels als mezen. De grutto legt zijn eieren op de grond in het weiland.|Op een drijvend vlot in het water|Daarom blijf je in het voorjaar op de weg en ga je niet het weiland in.',
 '3|samen|Waarom is de grond in het bos donker en het zand op een kaal duin licht?|In het bos vergaan naalden en bladeren tot humus|Het zand in het bos komt uit een fabriek § Bosgrond komt niet uit een fabriek. Vergane naalden en bladeren maken de grond donker: humus.|Op het duin regent het nooit|In het bos schijnt de zon nooit § Ook in het bos schijnt de zon. Vergane bladeren maken de grond donker.|Humus ontstaat uit vergane plantenresten en maakt de grond donker en vruchtbaar.',
 '3|samen|Wat betekent het als je veel verschillende waterbeestjes in een sloot vindt?|Het water is waarschijnlijk vrij schoon|Het water is waarschijnlijk erg vervuild § In vies water leven juist weinig soorten. Veel soorten wijst op schoon water.|Het water is waarschijnlijk zout § Of water zout is, zie je niet aan het aantal beestjes. Veel soorten beestjes wijzen op schoon water.|Er zwemmen waarschijnlijk geen vissen|Veel soorten waterbeestjes kunnen alleen in schoon water leven.',
 '3|dier|Waarom is een struik met doorns, zoals de duindoorn, een goede plek voor een vogelnest?|Rovers zoals katten kunnen er moeilijk bij|De doorns houden het nest \'s nachts warm § Doorns houden geen warmte vast. Ze houden rovers zoals katten weg.|De vogels eten de doorns als ze honger hebben § Vogels eten geen doorns. De doorns houden katten en andere rovers weg.|Er valt nooit regen tussen de doorns|De bessen van de duindoorn zijn in de winter ook voedsel voor vogels.',
 '4|samen|Waarom laten beheerders op sommige plekken in de duinen het zand weer stuiven?|Kaal zand geeft ruimte aan soorten die van open zand houden|Om de dorpen achter de duinen te bedekken met zand § Dorpen bedekken met zand is juist niet de bedoeling. Kaal zand geeft ruimte aan soorten die daarvan houden.|Omdat helm in de duinen verboden is en weg moet § Helm is niet verboden. Kaal zand is nodig voor soorten die van open zand houden.|Omdat de grazers in de duinen zand nodig hebben om te eten|Zo neemt de biodiversiteit toe: soorten van kaal zand krijgen weer een kans.',
 '4|samen|Wat doet begrazing door grote grazers meestal met de biodiversiteit in de duinen?|Die neemt toe, omdat het duin open blijft|Die neemt altijd af, omdat de dieren planten opeten § De grazers eten wel planten, maar daardoor krijgen meer soorten juist een plek.|Die blijft precies gelijk, wat er ook gebeurt § Grazers veranderen het duin wel: ze houden het open. Daardoor komen er meer soorten.|Die verdwijnt helemaal, omdat alles kaal wordt|Grazers houden snelgroeiende planten kort, waardoor ook kleine soorten licht krijgen.'
]);
vragen('A',[
 '1|aarde|Wat is een polder?|Laag land met een dijk eromheen|Een hoge berg met bos erop § Een polder is laag land, geen berg. Er ligt een dijk omheen.|Een groot bos met veel paden|Een brede rivier met schepen|Uit een polder wordt het water weggepompt, anders loopt hij vol.',
 '2|aarde|Waarvoor dienden de molens in de polder?|Om het water uit de polder te pompen|Om stroom te maken voor huizen § Molens in de polder pompten water weg. Stroom maken kwam veel later.|Om de wind tegen te houden § Molens houden de wind niet tegen; ze gebruiken de wind. Daarmee pompten ze water uit de polder.|Om de koeien te voeren|Nu doen gemalen dat meestal. Sommige molens malen nog steeds.',
 '3|aarde|De Schermer in Noord-Holland was vroeger een meer. Hoe werd het land?|Het water werd met molens weggemalen|Het meer droogde vanzelf op door de zon § Een meer droogt niet vanzelf op. Het water werd met molens weggemalen.|Er werd zand in gestort § Er is geen zand in het meer gestort. Molens maalden het water weg.|Het water bevroor en smolt nooit meer|Tussen 1633 en 1635 werd de Schermer drooggemalen. Zo ontstond een droogmakerij.',
 '4|aarde|Wat is een droogmakerij?|Een polder die vroeger een meer was en is drooggemalen|Een fabriek waar kleren worden gewassen en gedroogd § Het gaat niet om kleren. Een droogmakerij was eerst een meer.|Een duin waar door de droogte geen planten groeien § Een droogmakerij is geen duin. Het is een meer dat is drooggemalen tot polder.|Een rivier die is opgedroogd door de hitte|Voorbeelden zijn de Schermer en de Beemster.'
]);
// koppelen, volgorde en invullen (zelfde opbouw als n7-vormen.js)
KOPPEL.push(...[
 '2|D|samen|helm|houdt het duinzand vast','2|D|samen|grazer|houdt het duin open','2|D|samen|duindoorn|struik met oranje bessen','2|D|samen|grutto|weidevogel met een lange snavel','2|D|samen|konijn|graaft holen in het duin',
 '3|A|aarde|gemaal|pompt water uit de polder','3|A|aarde|ringvaart|kanaal rond een drooggemalen meer','3|A|aarde|veen|grond van vergane planten','3|A|aarde|helderheid|hoe ver je in het water kunt kijken'
].map(x=>{ const d=x.split('|'); return {b:+d[0],dom:d[1],sub:d[2],l:d[3],r:d[4]} }));
VOLGORDE.push(...[
 '3|A|aarde|Zet de stappen bij het droogmaken van een meer in de goede volgorde.|een ringvaart graven en een ringdijk aanleggen > het water met molens wegmalen > sloten graven > het land gebruiken als weiland of akker'
].map(x=>{ const d=x.split('|'); return {b:+d[0],dom:d[1],sub:d[2],vraag:d[3],delen:d[4].split('>').map(y=>y.trim())} }));
INVUL.push(...[
 '2|D|samen|Hoe heet het stugge gras dat het zand van de duinen vasthoudt?|helm|helmgras|riet § Riet groeit bij water. Op de droge duinen groeit helm.;mos;klaver|Helm groeit door als het onder het zand raakt.',
 '3|A|aarde|Hoe heet laag land waar het water uit wordt gepompt?|polder|een polder;de polder|duin;dijk § Een dijk ligt om de polder heen. Het lage land zelf heet polder.;delta|Nederland heeft heel veel polders.'
].map(invulRegel));

// Natuur & Techniek op Niveau © 2026 Op Niveau. Alle rechten voorbehouden. Zie LICENSE.
// ===== Schema's: eenvoudige tekeningen bij vragen (plant, waterkringloop, stroomkring, dag en nacht, insect, deeltjes,
// hefboom, voedselketen). Zelf getekend in SVG, zonder externe plaatjes. Een vraag die begint met '{id}' krijgt SCHEMA[id].
// Letters in een rondje (A, B, C, D) wijzen de delen aan waar de vraag over gaat.
const SVG_L = (x,y,t) => `<circle cx="${x}" cy="${y}" r="13" fill="#1d3a6e"/><text x="${x}" y="${y+5}" text-anchor="middle" class="op" style="font-size:15px">${t}</text>`;
const SVG_P = (x1,y1,x2,y2,k='#1d3a6e') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${k}" stroke-width="3" marker-end="url(#pijl)"/>`;
const SVG_DEFS = `<defs><marker id="pijl" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#1d3a6e"/></marker></defs>`;
const svg = (w,h,label,binnen) => `<svg class="fig" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">${SVG_DEFS}${binnen}</svg>`;

SCHEMA.plant = svg(320,250,'Tekening van een plant met vier delen: A, B, C en D',
  `<rect x="0" y="175" width="320" height="75" fill="#c9a77c"/>
   <line x1="160" y1="175" x2="160" y2="70" stroke="#3f8f3a" stroke-width="6"/>
   <ellipse cx="125" cy="125" rx="32" ry="13" fill="#4caf50" transform="rotate(-25 125 125)"/>
   <ellipse cx="195" cy="110" rx="32" ry="13" fill="#4caf50" transform="rotate(25 195 110)"/>
   ${[0,72,144,216,288].map(a=>`<ellipse cx="${160+16*Math.cos(a*Math.PI/180)}" cy="${55+16*Math.sin(a*Math.PI/180)}" rx="12" ry="9" fill="#f06292" transform="rotate(${a} ${160+16*Math.cos(a*Math.PI/180)} ${55+16*Math.sin(a*Math.PI/180)})"/>`).join('')}
   <circle cx="160" cy="55" r="9" fill="#fdd835"/>
   <path d="M160 175 L140 215 M160 175 L160 225 M160 175 L182 212 M148 198 L132 205 M171 195 L190 200" stroke="#7b5e3b" stroke-width="3" fill="none"/>
   ${SVG_L(240,45,'A')}<line x1="227" y1="47" x2="180" y2="54" stroke="#1d3a6e" stroke-width="2"/>
   ${SVG_L(60,105,'B')}<line x1="73" y1="108" x2="100" y2="120" stroke="#1d3a6e" stroke-width="2"/>
   ${SVG_L(240,145,'C')}<line x1="227" y1="147" x2="165" y2="150" stroke="#1d3a6e" stroke-width="2"/>
   ${SVG_L(240,215,'D')}<line x1="227" y1="214" x2="186" y2="210" stroke="#1d3a6e" stroke-width="2"/>`);

SCHEMA.water = svg(400,250,'Waterkringloop met zon, zee, wolk, berg en rivier, en vier pijlen A, B, C en D',
  `<rect x="0" y="0" width="400" height="250" fill="#e8f4fb"/>
   <circle cx="45" cy="40" r="24" fill="#fdd835"/>
   <rect x="0" y="195" width="170" height="55" fill="#4fa3d1"/>
   <path d="M170 250 L170 200 L280 110 L400 190 L400 250 Z" fill="#8d6e63"/>
   <path d="M282 125 C 260 170, 230 190, 170 205" stroke="#4fa3d1" stroke-width="7" fill="none"/>
   <g fill="#ffffff" stroke="#9fb4c7" stroke-width="2"><ellipse cx="210" cy="45" rx="45" ry="20"/><ellipse cx="245" cy="38" rx="35" ry="18"/></g>
   ${SVG_P(90,185,120,85)}${SVG_L(78,130,'A')}
   ${SVG_P(140,60,170,50)}${SVG_L(150,95,'B')}
   <g stroke="#2b7bb9" stroke-width="2">${[255,270,285,300].map(x=>`<line x1="${x}" y1="70" x2="${x-6}" y2="95"/>`).join('')}</g>
   ${SVG_P(320,70,320,108)}${SVG_L(345,85,'C')}
   ${SVG_P(230,185,190,200)}${SVG_L(240,215,'D')}`);

const KRING = (dicht,label) => svg(360,220,label,
  `<rect x="40" y="35" width="280" height="150" rx="6" fill="none" stroke="#333" stroke-width="4"/>
   <rect x="30" y="85" width="20" height="50" fill="#fff"/>
   <rect x="22" y="92" width="36" height="12" fill="#e53935"/><rect x="22" y="108" width="36" height="22" fill="#424242"/>
   <text x="68" y="100" style="font-size:14px">+</text><text x="68" y="132" style="font-size:16px">−</text>
   <rect x="150" y="25" width="60" height="20" fill="#fff"/>
   <circle cx="150" cy="35" r="5" fill="#333"/><circle cx="210" cy="35" r="5" fill="#333"/>
   ${dicht?'<line x1="150" y1="35" x2="210" y2="35" stroke="#333" stroke-width="4"/>':'<line x1="150" y1="35" x2="200" y2="8" stroke="#333" stroke-width="4"/>'}
   <rect x="300" y="85" width="40" height="50" fill="#fff"/>
   <circle cx="320" cy="110" r="22" fill="${dicht?'#fff59d':'#f5f5f5'}" stroke="#333" stroke-width="3"/>
   <path d="M306 110 L312 100 L318 118 L324 100 L330 118 L334 110" stroke="#333" stroke-width="2" fill="none"/>
   ${dicht?'<g stroke="#f9a825" stroke-width="3"><line x1="350" y1="85" x2="358" y2="77"/><line x1="352" y1="110" x2="360" y2="110"/><line x1="350" y1="135" x2="358" y2="143"/></g>':''}
   <text x="180" y="72" text-anchor="middle" class="zacht" style="font-size:13px">schakelaar</text>
   <text x="70" y="205" class="zacht" style="font-size:13px">batterij</text><text x="240" y="115" class="zacht" style="font-size:13px">lampje</text>
   ${dicht?`${SVG_P(250,185,200,185)}${SVG_L(225,205,'A')}`:''}`);
SCHEMA.kringopen = KRING(false,'Stroomkring met een batterij, een open schakelaar en een lampje');
SCHEMA.kringdicht = KRING(true,'Stroomkring met een batterij, een gesloten schakelaar en een brandend lampje, en een pijl A in de draad na het lampje');

SCHEMA.dagnacht = svg(400,200,'De zon links en de aarde rechts. De linkerhelft van de aarde is licht, de rechterhelft donker. Punt A ligt aan de lichte kant, punt B aan de donkere kant',
  `<rect width="400" height="200" fill="#0d1b3d"/>
   <circle cx="40" cy="100" r="50" fill="#fdd835"/>
   <g stroke="#fdd835" stroke-width="2" opacity=".8">${[50,80,100,120,150].map(y=>`<line x1="100" y1="${y}" x2="230" y2="${y}"/>`).join('')}</g>
   <circle cx="290" cy="100" r="60" fill="#1e3a5f"/>
   <path d="M290 40 A60 60 0 0 0 290 160 Z" fill="#64b5f6"/>
   <circle cx="250" cy="90" r="5" fill="#fff"/>${SVG_L(250,120,'A')}
   <circle cx="330" cy="90" r="5" fill="#fff"/>${SVG_L(330,120,'B')}
   <text x="40" y="180" text-anchor="middle" class="op" style="font-size:14px">zon</text><text x="290" y="185" text-anchor="middle" class="op" style="font-size:14px">aarde</text>`);

SCHEMA.insect = svg(360,200,'Tekening van een insect met drie lichaamsdelen A, B en C en zes poten',
  `<g stroke="#5d4037" stroke-width="3" fill="none">
     ${[[150,112,118,150,104,166],[170,114,168,156,160,174],[190,112,218,150,236,164]].map(([x,y,a,b,c,d])=>`<path d="M${x} ${y} L${a} ${b} L${c} ${d}"/><path d="M${x} ${200-y} L${a} ${200-b} L${c} ${200-d}"/>`).join('')}
     <path d="M95 90 Q80 55 60 45 M95 92 Q75 70 50 68"/></g>
   <ellipse cx="100" cy="100" rx="22" ry="20" fill="#6d4c41"/>
   <ellipse cx="170" cy="100" rx="35" ry="22" fill="#795548"/>
   <ellipse cx="260" cy="100" rx="60" ry="30" fill="#8d6e63"/>
   ${SVG_L(100,170,'A')}<line x1="100" y1="157" x2="100" y2="121" stroke="#1d3a6e" stroke-width="2"/>
   ${SVG_L(205,170,'B')}<line x1="200" y1="158" x2="180" y2="122" stroke="#1d3a6e" stroke-width="2"/>
   ${SVG_L(300,170,'C')}<line x1="295" y1="157" x2="275" y2="128" stroke="#1d3a6e" stroke-width="2"/>`);

const DEELTJES = (pos) => pos.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="7" fill="#1b8fb0"/>`).join('');
const DT_VAST=[]; for(let r=0;r<4;r++) for(let k=0;k<5;k++) DT_VAST.push([30+k*16,75+r*16]);
const DT_VLOEI=[[28,118],[44,124],[60,117],[76,124],[92,119],[36,104],[52,108],[68,103],[86,106],[30,90],[48,92],[72,90],[90,92],[58,78]];
const DT_GAS=[[30,40],[85,55],[50,90],[95,110],[25,125],[65,130]];
SCHEMA.fasen = svg(390,180,'Drie bakjes met deeltjes. A: deeltjes dicht op elkaar in vaste rijen. B: deeltjes dicht bij elkaar maar door elkaar. C: weinig deeltjes ver uit elkaar',
  [[0,DT_VAST,'A'],[130,DT_VLOEI,'B'],[260,DT_GAS,'C']].map(([dx,p,t])=>`<g transform="translate(${dx+10} 0)"><rect x="10" y="20" width="100" height="125" rx="4" fill="#f3f7fb" stroke="#333" stroke-width="3"/>${DEELTJES(p)}</g>${SVG_L(dx+70,165,t)}`).join(''));

SCHEMA.hefboom = svg(400,190,'Een plank op een steuntje. Links ligt een zware steen bij punt A, het steuntje is punt B, rechts duwt een hand bij punt C naar beneden',
  `<rect x="0" y="160" width="400" height="30" fill="#c9a77c"/>
   <polygon points="130,160 150,125 170,160" fill="#607d8b"/>
   <rect x="30" y="115" width="340" height="10" fill="#a1887f" transform="rotate(-4 150 120)"/>
   <path d="M40 112 Q35 80 70 78 Q100 76 100 108 Z" fill="#757575"/>
   ${SVG_P(350,40,350,95)}<text x="355" y="35" style="font-size:14px" class="zacht">duwen</text>
   ${SVG_L(70,50,'A')}${SVG_L(150,180,'B')}${SVG_L(320,60,'C')}`);

SCHEMA.keten = svg(420,120,'Voedselketen: gras, pijl naar konijn, pijl naar vos',
  `${[['gras','#7cb342',60],['konijn','#bcaaa4',210],['vos','#ff8a65',360]].map(([t,k,x])=>`<rect x="${x-50}" y="35" width="100" height="50" rx="10" fill="${k}"/><text x="${x}" y="66" text-anchor="middle" style="font-size:17px;font-weight:700">${t}</text>`).join('')}
   ${SVG_P(112,60,155,60)}${SVG_P(262,60,305,60)}`);

vragen('D',[
 '1|plant|{plant}Met welk deel neemt de plant water op uit de grond?|D, de wortels|A, de bloem|B, het blad|C, de stengel § De stengel brengt het water omhoog, maar opnemen doen de wortels in de grond.|De wortels zuigen water op uit de grond.',
 '2|plant|{plant}In welk deel maakt de plant met zonlicht zijn voedsel?|B, het blad|A, de bloem § In de bloem (A) groeien zaadjes. Voedsel maken met zonlicht gebeurt in het blad (B).|C, de stengel|!plantvoedsel!D, de wortels|In het groene blad maakt de plant suiker met zonlicht, water en koolstofdioxide.',
 '2|plant|{plant}Uit welk deel groeien later de zaadjes?|A, de bloem|B, het blad § Het blad (B) maakt voedsel, maar geen zaadjes. Zaadjes groeien uit de bloem (A).|C, de stengel § De stengel draagt de bloem. De zaadjes groeien in de bloem.|D, de wortels|Na de bestuiving groeien uit de bloem vruchten met zaadjes.',
 '1|plant|{plant}Welk deel brengt het water van de wortels naar boven?|C, de stengel|A, de bloem|B, het blad § In het blad wordt voedsel gemaakt. Het water gaat via de stengel omhoog.|D, de grond|Door de stengel gaat het water naar het blad en de bloem.',
 '2|dier|{insect}Aan welk deel van het insect zitten de zes poten?|B, het borststuk|A, de kop § Aan de kop zitten de ogen en voelsprieten. De poten zitten aan het borststuk.|C, het achterlijf § Aan het achterlijf (C) zitten geen poten. Alle zes poten zitten aan het borststuk (B).|Aan alle drie de delen|Bij een insect zitten alle poten aan het borststuk.',
 '1|dier|{insect}Hoeveel poten heeft dit insect?|Zes|Acht § Acht poten heeft een spin. Een insect heeft er zes.|Vier|Tien|Een insect heeft zes poten.',
 '2|dier|{insect}Uit hoeveel delen bestaat het lijf van dit insect?|Drie|Twee § Kop, borststuk en achterlijf: dat zijn drie delen.|Vier § Tel de delen in de tekening: kop, borststuk en achterlijf. Dat zijn er drie, niet vier.|Eén|Kop, borststuk en achterlijf: drie delen.',
 '3|samen|{keten}Wat betekent een pijl in deze voedselketen?|Wordt gegeten door|!pijlketen!Eet|Is groter dan § Een pijl gaat niet over grootte. Hij wijst naar wie het eten opeet: gras wordt gegeten door het konijn.|Woont in hetzelfde bos als|De pijl wijst van het voedsel naar wie het eet.',
 '2|samen|{keten}Welke soort in deze voedselketen is de producent?|Het gras|Het konijn § Het konijn eet het gras. Het gras maakt zelf voedsel: dat is de producent.|De vos § De vos eet andere dieren en maakt geen voedsel. De producent is het gras.|Geen van drieën|Een producent maakt zelf voedsel met zonlicht. Dat doen planten.',
 '3|samen|{keten}Wat gebeurt er eerst met de konijnen als er veel minder vossen zijn?|Er komen meer konijnen|Er komen minder konijnen § Minder vossen betekent minder konijnen die worden opgegeten. Er komen er dus meer.|Er verandert niets § Er verandert wel iets: minder vossen betekent dat er minder konijnen worden opgegeten.|De konijnen gaan gras planten|Minder vossen betekent dat er minder konijnen worden opgegeten.',
]);
vragen('A',[
 '2|aarde|{water}Wat gebeurt er bij pijl A?|Water uit de zee verdampt|Het regent § Regen valt uit de wolk. Bij pijl A gaat water van de zee omhoog.|Water bevriest § Bevriezen gebeurt niet boven een warme zee. Bij A verdampt het zeewater door de zon.|Een rivier stroomt naar zee|Door de warmte van de zon wordt water waterdamp.',
 '3|aarde|{water}Bij B wordt waterdamp een wolk. Hoe heet dat?|Condenseren|Verdampen § Verdampen gebeurt bij pijl A. Van waterdamp naar wolkendruppeltjes heet condenseren.|Smelten|!stoomzien!Zo heet het niet, een wolk is gewoon waterdamp|Waterdamp koelt af en wordt kleine waterdruppeltjes: een wolk.',
 '2|aarde|{water}Wat laat pijl C zien?|Neerslag: regen valt op het land|Verdamping: water wordt waterdamp § Verdampen gaat omhoog, van zee naar de lucht. Pijl C gaat naar beneden.|Een wolk ontstaat boven zee § Pijl C gaat van de wolk naar het land. Dat is regen die valt.|De zon verwarmt het water|Uit de wolk valt regen of sneeuw.',
 '2|aarde|{water}Wat laat pijl D zien?|Water stroomt via een rivier terug naar zee|Water verdampt uit de rivier naar de wolk § Water verdampt omhoog. Pijl D loopt over de grond van de berg naar zee.|Regen valt in zee en stroomt de berg op § Water stroomt nooit een berg op. Via de rivier stroomt het terug naar zee.|De zee stroomt via de rivier de berg op|Zo is de kringloop rond: van zee naar wolk, naar land en terug.',
 '1|heelal|{dagnacht}Is het bij punt A dag of nacht?|Dag|Nacht § Punt A ligt aan de kant van de zon. Daar is het licht, dus dag.|Je kunt het niet weten|Het is altijd schemer|De kant van de aarde die naar de zon gekeerd is, heeft dag.',
 '2|heelal|{dagnacht}Waarom is het bij punt B nacht?|Die kant van de aarde is van de zon af gedraaid|!dagnacht!De zon is naar de andere kant van de aarde gegaan|De zon is uit § De zon gaat nooit uit. Die kant van de aarde is van de zon af gedraaid.|Er hangt een wolk voor de zon|De aarde draait om haar as. Wat van de zon af gedraaid is, heeft nacht.',
 '3|heelal|{dagnacht}Hoe lang duurt het tot punt B weer dag heeft?|Ongeveer een halve dag|Ongeveer een maand § De aarde draait in een dag om haar as. Na ongeveer een halve dag is B weer bij de zon.|Ongeveer een jaar § Een jaar is één rondje om de zon. De aarde draait in één dag om haar as, dus na een halve dag is het weer dag.|Ongeveer een week|De aarde draait in 24 uur één keer rond. Na ongeveer 12 uur is B naar de zon gedraaid.',
]);
vragen('K',[
 '1|energie|{kringopen}Brandt het lampje in deze stroomkring?|Nee, de schakelaar is open|Ja, er zit een batterij in|Ja, maar heel zwak|Nee, de batterij zit verkeerd § De batterij zit goed. Het lampje brandt niet omdat de schakelaar open is.|Stroom loopt alleen in een gesloten kring.',
 '1|energie|{kringdicht}Wat gebeurt er met het lampje als je de schakelaar open zet?|Het gaat uit|Het gaat feller branden|Het blijft branden § Een open schakelaar onderbreekt de kring. Het lampje kan dan niet blijven branden.|Het gaat knipperen|Met een open schakelaar is de kring niet meer gesloten.',
 '2|energie|{kringdicht}Wat gebeurt er met de stroom bij pijl A, na het lampje?|Die gaat verder terug naar de batterij|!stroomop!Daar is de stroom op|Die gaat de lucht in § Stroom gaat niet de lucht in. Hij loopt door de draad terug naar de batterij.|Die stroomt terug naar het lampje|De stroom gaat de hele kring rond. Het lampje zet energie om in licht.',
 '2|energie|{kringopen}Wat moet je doen zodat het lampje gaat branden?|De schakelaar dichtdoen|Een tweede lampje erbij zetten § Een tweede lampje helpt niet zolang de kring open is. Doe de schakelaar dicht.|De batterij omdraaien § Omdraaien helpt niet. De kring is open, dus de schakelaar moet dicht.|Een draad weghalen|Pas als de kring gesloten is, loopt er stroom.',
]);
vragen('S',[
 '3|fase|{fasen}Welk bakje laat de deeltjes van een gas zien?|C|A § In bakje A zitten de deeltjes dicht in rijen. Dat is een vaste stof, geen gas.|B § In B liggen de deeltjes nog dicht bij elkaar. Dat is een vloeistof.|Geen van de drie|In een gas zitten de deeltjes ver uit elkaar en bewegen ze snel.',
 '3|fase|{fasen}Welk bakje laat de deeltjes van een vaste stof zien?|A|B § In B liggen de deeltjes door elkaar. Dat is een vloeistof, geen vaste stof.|C § In bakje C zitten de deeltjes ver uit elkaar. Dat is een gas, geen vaste stof.|Geen van de drie|In een vaste stof zitten de deeltjes dicht op elkaar op een vaste plek.',
 '4|fase|{fasen}Wat gebeurt er met de deeltjes als een stof van A naar B gaat?|Ze komen los van hun vaste plek: de stof smelt|Ze worden groter § De deeltjes zelf worden niet groter. Ze komen los van hun vaste plek.|Ze verdwijnen|Ze gaan verder uit elkaar en vliegen weg: de stof verdampt § Dat gebeurt van B naar C. Van A naar B gaan de deeltjes alleen los van hun plek.|Bij smelten blijven de deeltjes dicht bij elkaar, maar kunnen ze langs elkaar bewegen.',
 '4|fase|{fasen}Bij welk bakje kun je de stof het makkelijkst samenpersen?|C|A § In A zitten de deeltjes al tegen elkaar aan. Samenpersen kan alleen als er ruimte tussen zit, zoals in C.|B § In B zitten de deeltjes al dicht tegen elkaar. In C is veel lege ruimte.|Bij alle drie even makkelijk|Tussen de deeltjes van een gas zit veel lege ruimte.',
]);
vragen('T',[
 '3|techniek|{hefboom}Hoe heet punt B?|Het draaipunt|De last § De last is de steen bij A. B is het steuntje waar de plank om draait.|Het krachtpunt § Het krachtpunt is waar je duwt, bij C. Punt B is het draaipunt.|De arm|Een hefboom draait om het draaipunt.',
 '3|techniek|{hefboom}Waar moet het steuntje B liggen om de steen zo makkelijk mogelijk op te tillen?|Dicht bij de steen|Dicht bij je hand § Dicht bij je hand maakt jouw arm juist kort. Dan heb je meer kracht nodig.|Precies in het midden § In het midden moet je even hard duwen als de steen zwaar is. Dicht bij de steen gaat het makkelijker.|Dat maakt niet uit|Hoe langer de arm aan jouw kant, hoe minder kracht je nodig hebt.',
 '4|techniek|{hefboom}Je duwt bij C met 100 N. De afstand van C tot B is vier keer zo groot als van A tot B. Hoe zwaar mag de steen dan ongeveer zijn?|400 N|100 N § Een langere arm vergroot je kracht. 4 keer zo lang geeft 4 x 100 = 400 N.|25 N § Je hebt gedeeld in plaats van vermenigvuldigd. Een vier keer langere arm geeft 4 x 100 = 400 N.|40 N|Hefboomregel: kracht × arm = last × arm. 100 × 4 = 400.',
]);

// ===== Grafieken en tabellen met meetgegevens (lezen, verband zien, conclusie trekken) =====
// Zelfde woorden als bij Rekenen: lijngrafiek, staafgrafiek, de as, de schaal. Elke grafiek heeft een beschrijving.
function lijnGrafiek(label,xn,yn,pts,ymax,stap){
  const W=380,H=240,L=52,R=16,T=18,B=46, pw=W-L-R, ph=H-T-B, xs=i=>L+i*pw/(pts.length-1), ys=v=>T+ph-v*ph/ymax;
  let g=''; for(let v=0;v<=ymax;v+=stap) g+=`<line x1="${L}" y1="${ys(v)}" x2="${W-R}" y2="${ys(v)}" class="rast"/><text x="${L-6}" y="${ys(v)+5}" text-anchor="end" style="font-size:13px">${v}</text>`;
  pts.forEach(([x],i)=>g+=`<text x="${xs(i)}" y="${H-B+18}" text-anchor="middle" style="font-size:13px">${x}</text>`);
  return svg(W,H,label,`${g}<line x1="${L}" y1="${T}" x2="${L}" y2="${T+ph}" class="ax"/><line x1="${L}" y1="${T+ph}" x2="${W-R}" y2="${T+ph}" class="ax"/>
    <polyline points="${pts.map(([,v],i)=>xs(i)+','+ys(v)).join(' ')}" fill="none" stroke="#2E7D32" stroke-width="3"/>${pts.map(([,v],i)=>`<circle cx="${xs(i)}" cy="${ys(v)}" r="4.5" fill="#2E7D32"/>`).join('')}
    <text x="${L+pw/2}" y="${H-6}" text-anchor="middle" class="zacht" style="font-size:13px">${xn}</text><text x="12" y="${T+ph/2}" text-anchor="middle" class="zacht" style="font-size:13px" transform="rotate(-90 12 ${T+ph/2})">${yn}</text>`);
}
function staafGrafiek(label,yn,staven,ymax,stap){
  const W=380,H=240,L=52,R=16,T=18,B=40, pw=W-L-R, ph=H-T-B, bw=pw/staven.length, ys=v=>T+ph-v*ph/ymax;
  let g=''; for(let v=0;v<=ymax;v+=stap) g+=`<line x1="${L}" y1="${ys(v)}" x2="${W-R}" y2="${ys(v)}" class="rast"/><text x="${L-6}" y="${ys(v)+5}" text-anchor="end" style="font-size:13px">${v}</text>`;
  staven.forEach(([n,v],i)=>g+=`<rect x="${L+i*bw+bw*.2}" y="${ys(v)}" width="${bw*.6}" height="${T+ph-ys(v)}" fill="#1b8fb0"/><text x="${L+i*bw+bw/2}" y="${H-B+18}" text-anchor="middle" style="font-size:13px">${n}</text>`);
  return svg(W,H,label,`${g}<line x1="${L}" y1="${T}" x2="${L}" y2="${T+ph}" class="ax"/><line x1="${L}" y1="${T+ph}" x2="${W-R}" y2="${T+ph}" class="ax"/>
    <text x="12" y="${T+ph/2}" text-anchor="middle" class="zacht" style="font-size:13px" transform="rotate(-90 12 ${T+ph/2})">${yn}</text>`);
}
const meetTabel = (titel,kop,rijen) => `<table class="meettabel"><caption>${titel}</caption><thead><tr>${kop.map(k=>`<th>${k}</th>`).join('')}</tr></thead><tbody>${rijen.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;

SCHEMA.gTemp = lijnGrafiek('Lijngrafiek van de temperatuur op een dag: 6 uur 8 graden, 9 uur 12, 12 uur 17, 15 uur 19, 18 uur 15, 21 uur 11','tijd (uur)','temperatuur (°C)',[[6,8],[9,12],[12,17],[15,19],[18,15],[21,11]],20,5);
SCHEMA.gHart = lijnGrafiek('Lijngrafiek van de hartslag na een minuut springen: minuut 0: 140, 1: 120, 2: 105, 3: 95, 4: 88, 5: 82 slagen per minuut','minuten na het springen','hartslag (slagen per minuut)',[[0,140],[1,120],[2,105],[3,95],[4,88],[5,82]],160,20);
SCHEMA.gPlant = lijnGrafiek('Lijngrafiek van de lengte van een plant: week 0: 0 cm, week 1: 2, week 2: 5, week 3: 9, week 4: 14','week','lengte (cm)',[[0,0],[1,2],[2,5],[3,9],[4,14]],15,5);
SCHEMA.gSmelt = staafGrafiek('Staafgrafiek: hoe lang het duurt tot een ijsblokje gesmolten is. Met zout 6 minuten, in de zon 9 minuten, gewoon 15 minuten','smelttijd (minuten)',[['met zout',6],['in de zon',9],['gewoon',15]],16,4);
SCHEMA.gRol = staafGrafiek('Staafgrafiek: hoe ver een knikker rolt na dezelfde duw. Op tapijt 40 cm, op een houten vloer 120 cm, op een gladde tafel 190 cm','afstand (cm)',[['tapijt',40],['houten vloer',120],['gladde tafel',190]],200,50);
SCHEMA.tSlinger = meetTabel('Metingen met een slinger',['lengte touw','gewicht','tijd voor één keer heen en weer'],[['25 cm','sleutel','1,0 s'],['50 cm','sleutel','1,4 s'],['100 cm','sleutel','2,0 s'],['50 cm','sleutelbos (zwaarder)','1,4 s']]);
SCHEMA.tIsoleer = meetTabel('Temperatuur van warm water in drie potjes (°C)',['tijd','met sok','met folie','zonder jasje'],[['0 min','50','50','50'],['10 min','45','43','41'],['20 min','41','37','34'],['30 min','38','33','29']]);

vragen('A',[
 '2|weer|{gTemp}Hoe warm was het om 12 uur?|17 °C|12 °C § 12 °C was het om 9 uur. Zoek 12 uur op de onderste as en kijk omhoog.|19 °C § 19 °C was het om 15 uur. Zoek 12 uur op de onderste as en lees af: 17 °C.|15 °C|Zoek 12 op de onderste as, ga recht omhoog naar de lijn en lees links de temperatuur af.',
 '2|weer|{gTemp}Hoe laat was het op deze dag het warmst?|Om 15 uur|Om 12 uur § Om 12 uur was het 17 °C. Om 15 uur was het met 19 °C nog warmer.|Om 21 uur § Om 21 uur was het nog maar 11 °C. Het hoogste punt van de lijn staat bij 15 uur.|Om 6 uur|Het hoogste punt van de lijn staat bij 15 uur: 19 °C.',
 '3|weer|{gTemp}Tussen welke twee tijden steeg de temperatuur het meest?|Tussen 9 en 12 uur|Tussen 6 en 9 uur § Van 6 naar 9 uur ging het van 8 naar 12 graden: 4 erbij. Van 9 naar 12 uur was het 5.|Tussen 12 en 15 uur § Van 12 naar 15 uur ging het maar van 17 naar 19 graden. Van 9 naar 12 uur steeg het 5 graden.|Tussen 15 en 18 uur|Van 12 naar 17 °C is 5 graden erbij. Dat is het steilste stuk omhoog.',
 '3|weer|{gTemp}Hoeveel graden koelde het af tussen 15 en 21 uur?|8 graden|4 graden § Om 15 uur 19 °C en om 21 uur 11 °C: 19 - 11 = 8 graden.|11 graden § 11 °C is de temperatuur om 21 uur, niet het verschil. 19 - 11 = 8 graden.|19 graden|Van 19 °C naar 11 °C is 8 graden kouder.',
]);
vragen('M',[
 '3|gezond|{gHart}Hoe hoog was de hartslag direct na het springen?|140 slagen per minuut|82 slagen per minuut § 82 is de hartslag na 5 minuten rust. Direct na het springen is minuut 0: 140.|120 slagen per minuut|160 slagen per minuut § De grafiek begint bij 140, niet bij 160. Kijk naar minuut 0.|Direct na het springen is minuut 0. Daar staat de lijn op 140.',
 '3|gezond|{gHart}Wat laat deze grafiek zien?|Na het springen wordt de hartslag langzaam weer lager|De hartslag blijft na het springen even hoog § De lijn gaat na het springen steeds omlaag. De hartslag daalt dus.|De hartslag gaat na het springen steeds verder omhoog § De lijn gaat omlaag, niet omhoog. De hartslag wordt na het springen lager.|Springen maakt de hartslag lager|De lijn daalt: je hart pompt minder snel als je spieren minder zuurstof nodig hebben.',
 '4|gezond|{gHart}Na hoeveel minuten was de hartslag voor het eerst onder de 100?|Na 3 minuten|Na 1 minuut § Na 1 minuut was het nog 120. Pas na 3 minuten kwam het onder de 100.|Na 2 minuten § Na 2 minuten was het nog 105. Pas na 3 minuten kwam het onder de 100.|Na 5 minuten|Bij minuut 2 is het 105, bij minuut 3 is het 95.',
 '4|gezond|{gHart}Wanneer daalde de hartslag het snelst?|Tussen minuut 0 en 1|Tussen minuut 2 en 3 § Van minuut 2 naar 3 ging het maar van 105 naar 95. Van 0 naar 1 was het 20 slagen.|Tussen minuut 4 en 5|Elke minuut even snel § De lijn is eerst steil en daarna vlakker. Eerst daalt hij dus het snelst.|Van 140 naar 120 is 20 slagen minder, daarna daalt het steeds minder snel.',
]);
vragen('D',[
 '2|plant|{gPlant}Hoe lang was de plant na week 3?|9 cm|5 cm § 5 cm was hij na week 2. Na week 3 was het 9 cm.|14 cm § 14 cm was na week 4. Na week 3 was het 9 cm.|3 cm|Zoek week 3 op de onderste as en lees bij de lijn links de lengte af.',
 '3|plant|{gPlant}Groeide de plant elke week evenveel?|Nee, hij groeide elke week sneller|Ja, elke week 2 cm § De stappen zijn 2, 3, 4 en 5 cm. Hij groeide elke week een beetje meer.|Nee, hij groeide steeds langzamer § De stappen worden groter, niet kleiner: 2, 3, 4 en 5 cm. Hij groeide steeds sneller.|Ja, elke week 5 cm|De lijn wordt steeds steiler: 2, 3, 4 en 5 cm per week.',
 '3|plant|{gPlant}Hoeveel cm groeide de plant in week 4?|5 cm|14 cm § 14 cm is de hele lengte. In week 4 kwam er 14 - 9 = 5 cm bij.|9 cm § 9 cm was de lengte na week 3. In week 4 kwam er 14 - 9 = 5 cm bij.|4 cm|Na week 3 was hij 9 cm, na week 4 14 cm. 14 − 9 = 5.',
]);
vragen('S',[
 '2|fase|{gSmelt}Welk ijsblokje was het eerst gesmolten?|Het ijsblokje met zout|Het ijsblokje in de zon § In de zon duurde het 9 minuten, met zout maar 6 minuten.|Het gewone ijsblokje § Het gewone ijsblokje heeft de langste staaf: 15 minuten. Het smolt het laatst.|Ze smolten tegelijk|De kortste staaf hoort bij de kortste smelttijd: met zout, 6 minuten.',
 '2|fase|{gSmelt}Hoeveel minuten langer deed het gewone ijsblokje erover dan het blokje met zout?|9 minuten|6 minuten § 6 minuten is de tijd van het blokje met zout zelf. Het verschil is 15 - 6 = 9 minuten.|15 minuten|21 minuten § 21 is 15 + 6. Je zoekt het verschil: 15 - 6 = 9 minuten.|15 − 6 = 9 minuten.',
 '3|fase|{gSmelt}Wat moest gelijk zijn om deze proef eerlijk te maken?|Even grote ijsblokjes|Evenveel zon voor alle blokjes § De zon was juist iets wat je vergeleek. Gelijk moest zijn: even grote blokjes.|Alle blokjes met zout § Als alle blokjes zout krijgen, kun je niet meer vergelijken. De blokjes moesten even groot zijn.|Het moest buiten regenen|Alleen wat je onderzoekt mag verschillen. De blokjes moeten even groot zijn.',
 '3|eigen|{tIsoleer}Welk potje bleef het langst warm?|Het potje met de sok|Het potje met folie § Met folie was het na 30 minuten 33 °C, met de sok nog 38 °C.|Het potje zonder jasje § Het potje zonder jasje was na 30 minuten het koudst: 29 °C. De sok hield het warmst.|Ze bleven even warm|Na 30 minuten was het potje met de sok nog 38 °C, de andere waren kouder.',
 '4|eigen|{tIsoleer}Hoeveel graden koelde het potje zonder jasje af in 30 minuten?|21 graden|29 graden § 29 graden is de eindtemperatuur. Hij koelde 50 - 29 = 21 graden af.|12 graden § 12 graden is de daling bij de sok. Zonder jasje: 50 - 29 = 21 graden.|9 graden|Van 50 °C naar 29 °C is 21 graden.',
 '4|eigen|{tIsoleer}Wat is de beste conclusie uit deze metingen?|De sok houdt de warmte het best vast|!jaswarm!De sok maakt warmte, daarom blijft dat potje warmer|Folie houdt het best warm § Folie werkte minder goed dan de sok: na 30 minuten 33 °C tegen 38 °C.|Alle potjes koelen evenveel af|Alle potjes koelen af. Om het potje met de sok gaat de warmte het langzaamst weg.',
]);
vragen('K',[
 '2|kracht|{gRol}Op welke ondergrond rolde de knikker het verst?|Op de gladde tafel|Op het tapijt § Op tapijt rolde hij maar 40 cm, het minst ver. Op de gladde tafel 190 cm.|Op de houten vloer § Op de houten vloer rolde hij 120 cm, op de gladde tafel 190 cm.|Overal even ver|De hoogste staaf hoort bij de gladde tafel: 190 cm.',
 '3|kracht|{gRol}Waarom rolde de knikker op het tapijt het minst ver, met dezelfde duw?|Tapijt geeft de meeste wrijving|!duwbeweging!Op tapijt was de kracht van de duw sneller op|Tapijt trekt de knikker aan § Tapijt is niet magnetisch. Het remt de knikker af door wrijving.|De knikker is op tapijt zwaarder|Wrijving remt de knikker af. Hoe ruwer de ondergrond, hoe meer wrijving.',
 '4|kracht|{tSlinger}Wat is de beste conclusie uit deze metingen?|De slingertijd hangt af van de lengte, niet van het gewicht|!zwaarvalt!Een zwaarder gewicht slingert sneller heen en weer|De slingertijd hangt af van het gewicht, niet van de lengte § Andersom: met de zwaardere sleutelbos bleef de tijd 1,4 s. Alleen een ander touw veranderde de tijd.|Een langer touw slingert sneller dan een kort touw|Bij 50 cm is de tijd 1,4 s, met een licht en met een zwaar gewicht.',
]);
vragen('T',[
 '4|onderzoek|{tSlinger}Welke twee metingen moet je vergelijken om te zien of het gewicht uitmaakt?|50 cm met sleutel en 50 cm met sleutelbos|25 cm en 100 cm met sleutel § Bij 25 en 100 cm verandert de lengte. Om het gewicht te testen, moet de lengte gelijk blijven.|25 cm met sleutel en 50 cm met sleutelbos|Alle vier tegelijk § Als je alles tegelijk bekijkt, verandert de lengte ook. Vergelijk alleen het gewicht bij 50 cm.|Vergelijk metingen waarin alleen het gewicht verschilt en de lengte gelijk is.',
 '3|onderzoek|{tIsoleer}Waarom begonnen alle potjes met water van 50 °C?|Anders is de proef niet eerlijk|Omdat water altijd 50 °C is § Water is niet altijd 50 °C. Alle potjes moesten hetzelfde beginnen, anders is de proef niet eerlijk.|Zodat het sneller gaat|Dat maakt niet uit § Als het ene potje warmer begint, kun je niet eerlijk vergelijken.|Bij een eerlijke proef verschilt alleen het jasje, de rest blijft gelijk.',
 '3|onderzoek|{gSmelt}Welke grafiek past het best bij deze metingen?|Een staafgrafiek, want je vergelijkt drie losse proefjes|Een lijngrafiek, want het gaat over tijd § Het gaat niet om tijd die verloopt. Je vergelijkt drie losse proefjes met staven.|Een cirkeldiagram, want het zijn delen van een geheel § Een cirkeldiagram is voor delen van een geheel. Hier vergelijk je drie losse proefjes.|Geen grafiek, alleen een tekening|Een staafgrafiek gebruik je om losse dingen te vergelijken. Een lijngrafiek laat zien hoe iets verandert.',
]);

// Ronde 3: tekeningen van het oog, het oor, de bloedsomloop en de standen van de maan.
const LIJN = (x1,y1,x2,y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#1d3a6e" stroke-width="2"/>`;
SCHEMA.oog = svg(400,220,'Doorsnede van een oog van opzij. A: de opening voorin, B: het doorzichtige bolletje achter de opening, C: de binnenkant achterin het oog, D: de zenuw die naar achteren loopt',
  `<path d="M276 100 L360 90 L360 134 L276 122 Z" fill="#ffcc80" stroke="#333" stroke-width="2"/>
   <circle cx="200" cy="110" r="80" fill="#ffffff" stroke="#333" stroke-width="3"/>
   <path d="M226 39 A76 76 0 0 1 226 181" fill="none" stroke="#e57373" stroke-width="6"/>
   <path d="M135 64 Q98 110 135 156" fill="#e3f2fd" stroke="#333" stroke-width="2"/>
   <line x1="135" y1="66" x2="135" y2="98" stroke="#6d4c41" stroke-width="6"/><line x1="135" y1="122" x2="135" y2="154" stroke="#6d4c41" stroke-width="6"/>
   <ellipse cx="152" cy="110" rx="9" ry="24" fill="#bbdefb" stroke="#333" stroke-width="2"/>
   ${SVG_L(60,40,'A')}${LIJN(71,48,132,108)}
   ${SVG_L(120,200,'B')}${LIJN(126,188,149,135)}
   ${SVG_L(290,200,'C')}${LIJN(281,190,260,160)}
   ${SVG_L(372,50,'D')}${LIJN(366,62,345,96)}`);

SCHEMA.oor = svg(400,220,'Doorsnede van een oor. A: het deel buiten aan je hoofd, B: een dun vliesje aan het eind van de gang, C: drie kleine botjes, D: een opgerold buisje',
  `<path d="M60 40 C 10 60, 10 170, 60 200 C 80 190, 70 150, 85 132 L85 100 C 75 80, 90 50, 60 40 Z" fill="#ffcc99" stroke="#333" stroke-width="2"/>
   <rect x="85" y="100" width="110" height="32" fill="#fde0c5" stroke="#333" stroke-width="2"/>
   <line x1="195" y1="92" x2="195" y2="140" stroke="#c62828" stroke-width="4"/>
   <path d="M199 116 L222 100 L240 120 L258 112" fill="none" stroke="#795548" stroke-width="5" stroke-linejoin="round"/>
   <path d="M301 116 A6 6 0 0 0 289 116 A12 12 0 0 0 313 116 A18 18 0 0 0 277 116 A24 24 0 0 0 325 116" fill="none" stroke="#7e57c2" stroke-width="4"/>
   <line x1="322" y1="100" x2="372" y2="66" stroke="#ffb74d" stroke-width="6"/>
   ${SVG_L(28,24,'A')}${LIJN(36,35,44,58)}
   ${SVG_L(195,40,'B')}${LIJN(195,53,195,90)}
   ${SVG_L(232,190,'C')}${LIJN(232,177,229,112)}
   ${SVG_L(320,190,'D')}${LIJN(316,177,303,142)}`);

SCHEMA.bloed = svg(360,260,'De bloedsomloop: bovenaan de longen, in het midden het hart, onderaan het lichaam. Vier pijlen: A rood van het hart naar het lichaam, B blauw van het lichaam naar het hart, C blauw van het hart naar de longen, D rood van de longen naar het hart',
  `<rect x="120" y="12" width="120" height="44" rx="12" fill="#f8bbd0" stroke="#333" stroke-width="2"/><text x="180" y="40" text-anchor="middle" fill="#222" style="font-size:15px">longen</text>
   <rect x="135" y="110" width="90" height="50" rx="12" fill="#ef9a9a" stroke="#333" stroke-width="2"/><line x1="180" y1="110" x2="180" y2="160" stroke="#333" stroke-width="2"/><text x="180" y="181" text-anchor="middle" class="zacht" style="font-size:14px">hart</text>
   <rect x="105" y="204" width="150" height="44" rx="12" fill="#ffe0b2" stroke="#333" stroke-width="2"/><text x="180" y="232" text-anchor="middle" fill="#222" style="font-size:15px">lichaam</text>
   ${SVG_P(212,160,212,200,'#c62828')}${SVG_L(250,182,'A')}
   ${SVG_P(148,204,148,164,'#1565c0')}${SVG_L(110,182,'B')}
   ${SVG_P(148,110,148,60,'#1565c0')}${SVG_L(110,84,'C')}
   ${SVG_P(212,56,212,106,'#c62828')}${SVG_L(250,84,'D')}`);

const MAAN = (x,y) => `<circle cx="${x}" cy="${y}" r="13" fill="#455a64" stroke="#333" stroke-width="1.5"/><path d="M${x} ${y-13} A13 13 0 0 0 ${x} ${y+13} Z" fill="#fff59d"/>`;
SCHEMA.maan = svg(400,230,'Links de zon. Rechts de aarde met de maan op vier plekken eromheen: A boven de aarde, B rechts van de aarde (van de zon af), C onder de aarde, D links van de aarde (tussen aarde en zon). De kant van de maan naar de zon is steeds verlicht',
  `<circle cx="30" cy="115" r="26" fill="#fdd835"/>
   <g stroke="#f9a825" stroke-width="2" stroke-dasharray="6 6"><line x1="62" y1="80" x2="120" y2="80"/><line x1="62" y1="115" x2="120" y2="115"/><line x1="62" y1="150" x2="120" y2="150"/></g>
   <circle cx="240" cy="115" r="80" fill="none" stroke="#9fb4c7" stroke-width="1.5" stroke-dasharray="4 5"/>
   <circle cx="240" cy="115" r="20" fill="#4fa3d1" stroke="#333" stroke-width="1.5"/><path d="M232 104 q8 -4 12 4 q-6 8 -12 2 z M246 118 q6 4 2 10 q-8 -2 -2 -10 z" fill="#66bb6a"/>
   ${MAAN(240,35)}${MAAN(320,115)}${MAAN(240,195)}${MAAN(160,115)}
   ${SVG_L(272,30,'A')}${SVG_L(355,115,'B')}${SVG_L(272,200,'C')}${SVG_L(160,78,'D')}`);

vragen('M',[
 '3|zintuig|{oog}Door welk deel komt het licht je oog binnen?|A, de pupil|B, de lens § De lens (B) zit achter de pupil. Licht komt eerst binnen door de pupil (A).|C, het netvlies § Het netvlies zit achterin. Het licht komt binnen via de pupil.|D, de oogzenuw|De pupil is een opening in de gekleurde iris. Daardoor valt het licht je oog in.',
 '3|zintuig|{oog}Wat gebeurt er met de pupil (A) als je in het donker komt?|Hij wordt groter, zodat er meer licht binnenkomt|Hij wordt kleiner, zodat je minder ziet § In het donker wordt de pupil juist groter, zodat er meer licht in kan.|Hij blijft even groot § De pupil blijft niet even groot. In het donker wordt hij groter om meer licht binnen te laten.|Hij gaat helemaal dicht|In het donker is er weinig licht. Een grotere pupil laat meer licht door, zodat je toch iets ziet.',
 '3|zintuig|{oog}Op welk deel valt het beeld van wat je ziet?|C, het netvlies|A, de pupil § De pupil (A) is de opening vooraan. Het beeld valt achterin op het netvlies (C).|B, de lens § De lens breekt het licht. Het beeld valt op het netvlies.|D, de oogzenuw|Op het netvlies zitten cellen die licht opvangen. Daar komt het beeld terecht.',
 '4|zintuig|{oog}Welk deel zorgt ervoor dat het beeld scherp op het netvlies valt?|B, de lens|A, de pupil § De pupil laat licht binnen, maar maakt het beeld niet scherp. Dat doet de lens.|C, het netvlies § Het netvlies (C) vangt het beeld op. De lens (B) maakt het scherp.|D, de oogzenuw|De lens buigt de lichtstralen zo dat ze precies op het netvlies samenkomen. Daardoor zie je scherp.',
 '4|zintuig|{oog}Wat gaat er door de oogzenuw (D) naar je hersenen?|Signalen van het netvlies|!zienogen!Lichtstralen die je ogen uitzenden|Bloed met zuurstof § Bloed gaat door bloedvaten, niet door de oogzenuw. De zenuw stuurt signalen naar je hersenen.|Een klein plaatje van wat je ziet|Het netvlies maakt van licht signalen. De oogzenuw brengt die naar je hersenen, en daar ontstaat wat je ziet.',
 '3|zintuig|{oor}Welk deel vangt het geluid op en leidt het je oor in?|A, de oorschelp|B, het trommelvlies § Het trommelvlies (B) zit binnenin je oor. De oorschelp (A) vangt het geluid op.|C, de gehoorbeentjes § Het trommelvlies zit binnen in je oor. De oorschelp vangt het geluid op.|D, het slakkenhuis|De oorschelp werkt als een trechter: hij vangt geluid op en stuurt het de gehoorgang in.',
 '3|zintuig|{oor}Welk dun vliesje gaat trillen als het geluid binnenkomt?|B, het trommelvlies|A, de oorschelp § De oorschelp is van kraakbeen en trilt niet mee. Het trommelvlies wel.|C, de gehoorbeentjes § De gehoorbeentjes (C) zijn kleine botjes, geen vliesje. Het trommelvlies (B) gaat trillen.|D, het slakkenhuis|Geluid is trillende lucht. Die trillingen laten het trommelvlies meetrillen.',
 '4|zintuig|{oor}Wat doen de gehoorbeentjes (C)?|Ze geven de trillingen van het trommelvlies door en maken ze sterker|Ze vangen het geluid op uit de lucht en sturen het je oor in § Opvangen doet de oorschelp. De beentjes geven de trilling door.|Ze maken van trillingen signalen voor je hersenen § Signalen maken gebeurt in het slakkenhuis. De gehoorbeentjes geven trillingen door.|Ze maken zelf geluid als je je hoofd beweegt|De drie botjes werken als hefboompjes: ze geven de trilling door aan het slakkenhuis en maken hem sterker.',
 '4|zintuig|{oor}In welk deel worden trillingen omgezet in signalen voor je hersenen?|D, het slakkenhuis|A, de oorschelp § De oorschelp (A) vangt geluid alleen op. In het slakkenhuis (D) worden trillingen signalen.|B, het trommelvlies § Het trommelvlies trilt alleen. In het slakkenhuis worden signalen gemaakt.|C, de gehoorbeentjes|In het slakkenhuis zitten haarcellen. Die bewegen mee met de trilling en maken er signalen van voor de gehoorzenuw.',
 '3|lichaam|{bloed}Welke pijl laat bloed zien dat net zuurstof heeft gekregen?|D|A § Pijl A gaat van het hart naar het lichaam. Pijl D komt net uit de longen.|B § Pijl B is blauw: dat bloed komt van het lichaam en heeft weinig zuurstof. D komt van de longen.|C|In de longen neemt het bloed zuurstof op. Pijl D brengt dat bloed van de longen naar het hart.',
 '3|lichaam|{bloed}Welke pijl brengt bloed met veel zuurstof naar je spieren?|A|B § Pijl B is blauw en gaat naar het hart. Bloed met zuurstof gaat via A naar je spieren.|C|D § Pijl C is blauw en gaat naar de longen om zuurstof op te halen.|Het hart pompt zuurstofrijk bloed langs pijl A naar je lichaam. Je spieren hebben die zuurstof nodig om te werken.',
 '3|lichaam|{bloed}Waarom zijn pijl B en C blauw getekend?|Dat bloed heeft weinig zuurstof meer|!blauwbloed!Dat bloed is echt blauw|Dat bloed is koud § Bloed is niet koud. Blauw betekent hier: weinig zuurstof.|Dat bloed gaat niet door het hart|Op tekeningen kleuren we bloed met weinig zuurstof blauw. Echt bloed is altijd rood; bloed met weinig zuurstof is donkerrood.',
 '4|lichaam|{bloed}Hoe vaak gaat je bloed door het hart als het één keer langs de longen én het lichaam gaat?|Twee keer|Eén keer § Het bloed komt twee keer in het hart: na de longen en na het lichaam.|Drie keer § Tel mee: één keer voor de longen en één keer voor het lichaam. Dat is twee keer.|Vier keer|Eén keer na de longen en één keer na het lichaam. Daarom heet dit de dubbele bloedsomloop.',
]);
vragen('A',[
 '3|heelal|{maan}Bij welke stand van de maan is het volle maan?|B|A § Bij A zie je maar half de verlichte kant. Bij B kijk je recht op de verlichte kant: volle maan.|C|D § Bij D staat de maan tussen aarde en zon. Dan is het juist nieuwe maan.|Bij B staat de aarde tussen de zon en de maan. Vanaf de aarde kijk je dan precies naar de verlichte kant.',
 '3|heelal|{maan}Bij welke stand van de maan is het nieuwe maan?|D|A § Bij A zie je een halve maan. Bij D staat de maan tussen aarde en zon: nieuwe maan.|B § Bij B staat de aarde tussen zon en maan. Dan is het juist volle maan.|C|Bij D staat de maan tussen de aarde en de zon. De verlichte kant wijst van ons af, dus je ziet bijna niets.',
 '4|heelal|{maan}De zon verlicht altijd de helft van de maan. Waarom zien we niet altijd een volle maan?|Vanaf de aarde zien we bij elke stand een ander deel van de verlichte helft|!maanfasen!De schaduw van de aarde valt steeds op een ander stuk van de maan|De maan geeft zelf minder licht als hij ver weg is § De maan geeft zelf geen licht. Je ziet steeds een ander deel van de verlichte helft.|Wolken bedekken altijd een deel van de maan|De maan draait om de aarde. Daardoor kijken we steeds onder een andere hoek naar de verlichte helft.',
 '4|heelal|{maan}Hoe lang duurt het ongeveer voordat de maan van stand D weer bij stand D is?|Ongeveer een maand|Ongeveer een dag § In een dag draait de aarde om haar as. Een rondje van de maan duurt een maand.|Ongeveer een week § Een week is ongeveer een kwart rondje. Een heel rondje duurt ongeveer een maand.|Ongeveer een jaar|Van nieuwe maan tot nieuwe maan duurt ongeveer 29,5 dagen. Daar komt het woord maand vandaan.',
]);

// Natuur & Techniek op Niveau © 2026 Op Niveau. Alle rechten voorbehouden. Zie LICENSE.
// ===== Plaatjes bij vragen voor groep 3 en 4: het onderwerp van de vraag als plaatje, zodat jonge lezers meteen zien
// waar de vraag over gaat. Het plaatje laat nooit het antwoord zien. Zelfde opzet als de schema's: vraag '{p_id}tekst'.
const beeld = (tekens,label) => svg(240,110,'Plaatje: '+label.charAt(0).toLowerCase()+label.slice(1),`<rect x="4" y="4" width="232" height="102" rx="18" fill="#eef6ee"/><text x="120" y="76" text-anchor="middle" class="emoji" style="font-size:60px">${tekens}</text>`);
SCHEMA.p_bal = beeld('⚽','Een bal in een hand');
SCHEMA.p_ijs = beeld('⛸️','Een schaats op het ijs');
SCHEMA.p_trommel = beeld('🥁','Een trommel');
SCHEMA.p_regenboog = beeld('🌈','Een regenboog');
SCHEMA.p_zaklamp = beeld('🔦','Een zaklamp');
SCHEMA.p_schaap = beeld('🐑','Een schaap');
SCHEMA.p_ijsje = beeld('🍦 ☀️','Een ijsje en de zon');
SCHEMA.p_kampvuur = beeld('🔥','Een kampvuur');
SCHEMA.p_appel = beeld('🍎','Een appel');
SCHEMA.p_fietsregen = beeld('🚲 🌧️','Een fiets in de regen');
SCHEMA.p_koe = beeld('🐄','Een koe');
SCHEMA.p_vis = beeld('🐟','Een vis');
SCHEMA.p_konijn = beeld('🐇','Een konijn');
SCHEMA.p_uil = beeld('🦉','Een uil');
SCHEMA.p_eekhoorn = beeld('🐿️','Een eekhoorn');
SCHEMA.p_hond = beeld('🐕','Een hond');
SCHEMA.p_vos = beeld('🦊','Een vos');
SCHEMA.p_rups = beeld('🐛','Een rups');
SCHEMA.p_mees = beeld('🐦','Een vogeltje');
SCHEMA.p_citroen = beeld('🍋','Een citroen');
SCHEMA.p_niezen = beeld('🤧','Iemand die moet niezen');
SCHEMA.p_petzon = beeld('🧢 ☀️','Een pet en de zon');
SCHEMA.p_fruit = beeld('🥕 🍎','Een wortel en een appel');
SCHEMA.p_tanden = beeld('🪥','Een tandenborstel');
SCHEMA.p_beestje = beeld('🐞','Een lieveheersbeestje');
SCHEMA.p_paraplu = beeld('☂️','Een paraplu in de regen');
SCHEMA.p_schaar = beeld('✂️','Een schaar');
SCHEMA.p_fietsbel = beeld('🚲 🔔','Een fiets en een bel');
SCHEMA.p_zon = beeld('☀️','De zon');
SCHEMA.p_regen = beeld('🌧️','Een regenwolk');
SCHEMA.p_raket = beeld('🚀','Een raket');
SCHEMA.p_slee = beeld('🛷','Een slee');
SCHEMA.p_voetbal = beeld('⚽ 👟','Een voetbal en een schoen');
SCHEMA.p_sleutel = beeld('🔑','Een sleutel');
SCHEMA.p_sneeuwpop = beeld('⛄','Een sneeuwpop');
SCHEMA.p_ei = beeld('🥚','Een ei');
SCHEMA.p_brood = beeld('🍞','Een boterham');
SCHEMA.p_dolfijn = beeld('🐬','Een dolfijn');
SCHEMA.p_jas = beeld('🧥 ❄️','Een winterjas en sneeuw');

// Natuur & Techniek op Niveau © 2026 Op Niveau. Alle rechten voorbehouden. Zie LICENSE.
// ===== Denkfoutenlijn: bekende denkfouten (misconcepties) bij natuur en techniek =====
// Elke denkfout heeft een weerlegging: noem de denkfout één keer en geef direct de juiste uitleg met het waarom
// (weerleggende tekst, zie VERANTWOORDING.md). De docent ziet per klas welke denkfouten het vaakst voorkomen,
// met een tip voor een korte instructie. Een fout antwoord '!id!tekst' hoort bij denkfout id.
// tools/denkfouttest.js controleert: elke denkfout heeft minstens vier vragen, en elke vraag noemt een bestaande denkfout.

// ---------- de denkfouten ----------
denkfout('zwaarvalt','K','Zware dingen vallen sneller',
 'Veel mensen denken dat zware dingen sneller vallen, maar zonder lucht vallen alle dingen even snel. Een veer of een blad valt alleen langzamer doordat de lucht het afremt.',
 'Laat een boek en een vel papier tegelijk vallen, daarna het papier plat op het boek. Bespreek: wat remt het papier af als het los valt?');
denkfout('maanlicht','A','De maan geeft zelf licht',
 'Veel mensen denken dat de maan zelf licht geeft, maar de maan kaatst het licht van de zon terug. Alleen de zon en andere sterren maken zelf licht.',
 'Schijn in een donker lokaal met een zaklamp op een bal. De bal lijkt te stralen, maar geeft zelf geen licht. Vergelijk met de maan.');
denkfout('seizoenen','A','Seizoenen komen door de afstand tot de zon',
 'Veel mensen denken dat het zomer is omdat de aarde dan dichter bij de zon staat, maar seizoenen komen door de scheve aardas. In onze zomer staat de zon hoger en schijnt ze langer. In januari staat de aarde zelfs het dichtst bij de zon.',
 'Houd een schuine wereldbol om een lamp heen. Laat zien dat Nederland in de zomer naar de lamp toe helt en de stralen steiler vallen.');
denkfout('dagnacht','A','De zon draait om de aarde',
 'Veel mensen denken dat de zon om de aarde draait en daardoor opkomt en ondergaat, maar de aarde draait in een dag om haar eigen as. Daardoor lijkt de zon te bewegen.',
 'Laat een leerling als aarde rondjes om de eigen as draaien naast een lamp. Wanneer ziet de neus de lamp (dag) en wanneer niet (nacht)?');
denkfout('maanfasen','A','Maanfasen komen door de schaduw van de aarde',
 'Veel mensen denken dat de maan van vorm verandert door de schaduw van de aarde, maar we zien elke dag een ander deel van de kant van de maan waar de zon op schijnt. De schaduw van de aarde zie je alleen bij een maansverduistering.',
 'Laat leerlingen in een donker lokaal een bal aan een gestrekte arm om hun hoofd heen draaien, met één lamp in de hoek. Wat zie je van de verlichte kant?');
denkfout('plantvoedsel','D','Een plant haalt zijn voedsel uit de grond',
 'Veel mensen denken dat een plant zijn voedsel uit de grond haalt, maar een plant maakt zelf voedsel (suiker) uit water, koolstofdioxide en zonlicht. Uit de grond haalt hij water en een klein beetje mineralen.',
 'Vertel over het proefje van Van Helmont: een wilg werd 74 kilo zwaarder, terwijl de grond in de pot bijna niets lichter werd. Waar kwam die massa vandaan?');
denkfout('waterdier','D','Een dier dat in het water leeft is een vis',
 'Veel mensen denken dat een dier dat in het water leeft een vis is, maar je deelt dieren in op hun bouw. Een walvis en een dolfijn ademen met longen en geven hun jongen melk, dus het zijn zoogdieren.',
 'Maak samen een tabel met kenmerken (ademen, huid, jongen, melk) en zet de walvis, haai, dolfijn en zeehond erin. Laat de kenmerken beslissen, niet de plek waar het dier leeft.');
denkfout('spininsect','D','Een spin is een insect',
 'Veel mensen denken dat een spin een insect is, maar een spin heeft acht poten en twee lichaamsdelen. Een insect heeft zes poten en drie lichaamsdelen.',
 'Laat leerlingen poten en lichaamsdelen tellen op foto\'s van een spin, mier, pissebed en vlieg. Tel samen, en sorteer daarna.');
denkfout('jaswarm','S','Een jas of deken maakt warmte',
 'Veel mensen denken dat een jas of deken zelf warmte maakt, maar een jas maakt geen warmte. Hij houdt de warmte van je lichaam vast, zodat die niet zo snel weglekt.',
 'Wikkel een thermometer in een wollen trui en laat hem een uur liggen. Stijgt de temperatuur? Doe daarna hetzelfde met een flesje warm water.');
denkfout('metaalkoud','S','Metaal is kouder dan hout',
 'Veel mensen denken dat metaal in een kamer kouder is dan hout, maar ze zijn even warm. Metaal voert de warmte van je hand veel sneller weg, daarom voelt het kouder.',
 'Meet met een thermometer een metalen en een houten voorwerp die al lang in het lokaal liggen. Laat daarna voelen. Waarom voelt het anders, als het even warm is?');
denkfout('oplossen','S','Opgeloste suiker of zout verdwijnt',
 'Veel mensen denken dat suiker of zout verdwijnt als het oplost, maar het is er nog: in hele kleine deeltjes tussen het water. Je proeft het nog, het water weegt meer en als het water verdampt, blijft het over.',
 'Weeg een glas water en een schepje zout apart, los het zout op en weeg opnieuw. Laat daarna een schoteltje zout water een paar dagen staan.');
denkfout('condens','S','Druppels op een koud glas komen door het glas heen',
 'Veel mensen denken dat de druppels op een koud glas door het glas heen komen, maar ze komen uit de lucht. Onzichtbare waterdamp koelt af tegen het koude glas en wordt weer vloeibaar water.',
 'Vul een glas met gekleurd ijswater. Zijn de druppels aan de buitenkant ook gekleurd? Wat zegt dat over waar ze vandaan komen?');
denkfout('stoomzien','S','De witte wolk boven een pan is waterdamp',
 'Veel mensen denken dat de witte wolk boven kokend water waterdamp is, maar waterdamp kun je niet zien. De witte wolk bestaat uit hele kleine waterdruppeltjes die ontstaan als de damp afkoelt, net als in een wolk aan de lucht.',
 'Kijk goed naar een fluitketel: vlak bij de tuit is het helder (waterdamp), een stukje verder wit (druppeltjes). Laat leerlingen die twee plekken aanwijzen.');
denkfout('luchtniets','S','Lucht is niets en weegt niets',
 'Veel mensen denken dat lucht niets is en niets weegt, maar lucht is een stof. Lucht neemt ruimte in en heeft massa: een liter lucht weegt ruim 1 gram.',
 'Duw een omgekeerd glas met een propje papier onderin recht onder water. Blijft het papier droog? Wat zat er in de weg?');
denkfout('drijven','S','Zware dingen zinken en lichte dingen drijven',
 'Veel mensen denken dat zware dingen zinken en lichte dingen drijven, maar het gaat om hoe zwaar iets is voor zijn grootte. Een groot houten vlot drijft, een klein steentje zinkt. Een ijzeren schip drijft door zijn holle vorm met veel lucht.',
 'Laat leerlingen eerst voorspellen en dan testen: een grote kaars, een kleine knikker, een appel, een paperclip. Maak van klei eerst een bolletje en daarna een bootje.');
denkfout('duwbeweging','K','Iets beweegt alleen zolang je duwt',
 'Veel mensen denken dat iets alleen blijft bewegen zolang je duwt of trekt, maar een bewegend ding gaat vanzelf door. Het stopt alleen door een kracht die tegenwerkt, zoals wrijving of luchtweerstand.',
 'Laat een knikker rollen op tapijt, op een houten vloer en op een gladde tafel. Waar rolt hij het verst? Wat remt hem af?');
denkfout('stroomop','K','De stroom raakt op in een lampje',
 'Veel mensen denken dat de stroom in een lampje wordt opgebruikt, maar de stroom gaat de hele kring rond en komt terug bij de batterij. Wat opraakt, is de energie uit de batterij.',
 'Zet in een stroomkring een stroommeter vóór en een na het lampje. Laat leerlingen voorspellen en meten: is de stroom erna kleiner?');
denkfout('zienogen','K','Je ziet doordat er iets uit je ogen komt',
 'Veel mensen denken dat je ziet doordat er iets uit je ogen gaat, maar licht valt van een voorwerp in je ogen. Een voorwerp geeft zelf licht of kaatst licht terug. Zonder licht zie je daarom niets.',
 'Maak het lokaal helemaal donker (of gebruik een schoenendoos met een kijkgaatje). Zie je de voorwerpen? Wat verandert er als je een lampje aandoet?');
denkfout('antibiotica','M','Antibiotica helpen tegen griep en verkoudheid',
 'Veel mensen denken dat antibiotica helpen tegen griep of verkoudheid, maar antibiotica werken alleen tegen bacteriën. Griep en verkoudheid komen door virussen, en daar doen antibiotica niets tegen.',
 'Maak een tabel: bacterie of virus? Zet keelontsteking, griep, verkoudheid, blaasontsteking en waterpokken erin. Bespreek waarom de dokter niet altijd antibiotica geeft.');
denkfout('blauwbloed','M','Bloed in je aders is blauw',
 'Veel mensen denken dat bloed in je aders blauw is, maar bloed is altijd rood. Bloed met weinig zuurstof is donkerrood. Aders lijken blauw door je huid heen.',
 'Vraag: wie heeft weleens bloed geprikt gekregen uit een ader? Welke kleur had het bloed in het buisje?');
denkfout('ruimtezweven','K','In de ruimte is geen zwaartekracht',
 'Veel mensen denken dat er in de ruimte geen zwaartekracht is, maar ook in het ruimtestation werkt de zwaartekracht van de aarde. Astronauten zweven omdat ze samen met het station steeds om de aarde heen vallen.',
 'Vraag: waarom draait de maan om de aarde, als er in de ruimte geen zwaartekracht zou zijn? Laat een emmer water aan een touw rondzwaaien als voorbeeld van een baan.');
denkfout('eerlijkeproef','T','Je mag meer dingen tegelijk veranderen in een proef',
 'Veel mensen denken dat je in een proef meer dingen tegelijk mag veranderen, maar bij een eerlijke proef verander je maar één ding. Anders weet je niet wat het verschil veroorzaakt.',
 'Geef een proef waarin twee dingen tegelijk veranderen (zon én water bij plantjes). Laat leerlingen uitleggen waarom je de uitkomst niet kunt verklaren.');
denkfout('ozongat','A','Het gat in de ozonlaag veroorzaakt de opwarming van de aarde',
 'Veel mensen denken dat de aarde opwarmt door het gat in de ozonlaag, maar dat zijn twee verschillende dingen. De opwarming komt door broeikasgassen zoals koolstofdioxide, die warmte vasthouden. De ozonlaag houdt uv-straling tegen.',
 'Maak twee kolommen: broeikaseffect en ozonlaag. Laat leerlingen oorzaak, gevolg en oplossing per kolom invullen.');

// ---------- vragen die een denkfout uitlokken ----------
vragen('K',[
 '1|kracht|Je laat een bal en een veertje los. Waarom komt de bal eerst beneden?|De lucht remt het veertje meer af|!zwaarvalt!De bal is zwaarder, dus hij valt sneller|Het veertje heeft geen zwaartekracht|De bal wordt door de grond aangetrokken|Lucht remt lichte, brede dingen het meest af.',
 '2|kracht|Een knikker en een grote stalen kogel vallen tegelijk van dezelfde hoogte. Wat zie je?|Ze komen bijna tegelijk beneden|!zwaarvalt!De zware kogel is veel eerder beneden|De knikker is veel eerder beneden § De knikker valt niet sneller omdat hij licht is. Zonder veel luchtweerstand vallen ze bijna even snel.|De kogel blijft zweven|Beide zijn klein en zwaar voor hun grootte, dus de lucht remt ze bijna niet af.',
 '3|kracht|Op de maan laat een astronaut een hamer en een veer tegelijk vallen. Wat gebeurt er?|Ze komen tegelijk neer|!zwaarvalt!De hamer valt sneller, want die is zwaarder|De veer valt sneller § Op de maan is geen lucht die de veer afremt. Daarom vallen ze precies even snel.|Ze blijven allebei zweven|Op de maan is geen lucht. Zonder luchtweerstand vallen alle dingen even snel.',
 '4|kracht|Waarom valt een vel papier langzamer dan een even zwaar propje papier?|Het platte vel heeft meer luchtweerstand|!zwaarvalt!Het propje is zwaarder geworden|Het vel heeft minder zwaartekracht § De zwaartekracht hangt af van de massa, en die is gelijk. Het platte vel vangt meer lucht.|Het propje wordt door de aarde sneller aangetrokken|Ze zijn even zwaar, alleen de vorm verschilt. Het vel vangt meer lucht.',
 '2|kracht|Je geeft een speelgoedautootje een duw over de vloer. Waarom stopt het na een tijdje?|De wrijving met de vloer remt het af|!duwbeweging!De kracht van je duw is op|Het autootje wordt moe § Een speelgoedauto kan niet moe worden. Wrijving met de vloer remt hem af.|De zwaartekracht duwt het naar achteren|Zonder wrijving zou het autootje gewoon doorrijden.',
 '3|kracht|Een ijshockeypuck glijdt ver over het ijs. Waarom gaat hij zo ver door?|Er is weinig wrijving op glad ijs|!duwbeweging!De stick blijft de puck duwen|IJs trekt de puck naar voren § IJs trekt niet aan de puck. Er is weinig wrijving, dus hij remt bijna niet af.|De puck is erg licht|Een bewegend voorwerp gaat door tot een kracht het afremt. Op ijs is die kracht klein.',
 '4|kracht|Een ruimtesonde vliegt ver weg van planeten met de motor uit. Wat gebeurt er met zijn snelheid?|Die blijft gelijk|!duwbeweging!Hij remt af en stopt, want de motor duwt niet meer|Hij gaat steeds sneller § Zonder motor komt er geen kracht bij die hem sneller maakt. Zijn snelheid blijft gelijk.|Hij valt terug naar de aarde|Waar geen wrijving of andere kracht is, blijft een voorwerp met dezelfde snelheid bewegen.',
 '2|kracht|Je schopt een bal over het gras. Waarom rolt hij steeds langzamer?|Het gras en de lucht remmen hem af|!duwbeweging!De kracht van je schop raakt op|De bal heeft geen zin meer § Een bal heeft geen zin of geen zin. Gras en lucht remmen hem af.|De bal wordt zwaarder|Wrijving met het gras en de lucht werkt de beweging tegen.',
 '4|kracht|Waarom draait het ruimtestation om de aarde in plaats van weg te vliegen?|De zwaartekracht van de aarde houdt het in zijn baan|!ruimtezweven!Er is daar geen zwaartekracht, dus het blijft gewoon hangen|Het heeft een motor die steeds aan staat § Het ruimtestation heeft geen motor die steeds aan staat. De zwaartekracht houdt het in zijn baan.|Het zit vast aan een satelliet|Zonder zwaartekracht zou het station in een rechte lijn de ruimte in vliegen.',
 '3|kracht|Waarom draait de maan om de aarde?|De zwaartekracht van de aarde trekt aan de maan|!ruimtezweven!De maan zweeft, want in de ruimte is geen zwaartekracht|De wind blaast de maan rond § In de ruimte waait geen wind. De zwaartekracht van de aarde trekt aan de maan.|De zon duwt de maan om de aarde|De aarde trekt aan de maan. Zo blijft de maan in een baan om de aarde.',
 '4|kracht|Een astronaut weegt op aarde 80 kg. Hoe groot is de zwaartekracht op hem in het ruimtestation, 400 km hoog?|Bijna net zo groot als op aarde|!ruimtezweven!Nul, want hij zweeft|Twee keer zo groot als op aarde § Hoger weg van de aarde wordt de zwaartekracht iets kleiner, niet groter. Op 400 km is ze bijna even groot.|Precies de helft van op aarde|Op 400 km hoogte is de zwaartekracht nog ongeveer 90% van die op aarde. Hij zweeft omdat hij steeds valt.',
 '2|energie|Een lampje brandt in een stroomkring. Wat gebeurt er met de stroom na het lampje?|Die gaat verder door de draad terug naar de batterij|!stroomop!Die is op, het lampje heeft hem opgebruikt|Die gaat de lucht in als licht § Het lampje maakt licht van energie, maar de stroom zelf gaat niet de lucht in. Die loopt terug naar de batterij.|Die blijft in het lampje zitten|In een kring loopt de stroom helemaal rond. Het lampje zet energie om in licht en warmte.',
 '3|energie|Je meet de stroom vóór en na een lampje. Wat meet je?|Overal evenveel stroom|!stroomop!Na het lampje minder stroom|Na het lampje meer stroom § Er komt na het lampje geen stroom bij. Overal in de kring is de stroom even groot.|Na het lampje geen stroom|In een kring zonder aftakkingen is de stroom overal even groot.',
 '3|energie|Wat raakt op als een batterij leeg is?|De energie die erin opgeslagen zat|!stroomop!De stroom die het lampje heeft opgebruikt|De draden § De draden zijn na afloop nog gewoon heel. Wat op is, is de opgeslagen energie.|Het licht|De batterij duwt de stroom rond. Wat opraakt is de energie om dat te doen.',
 '4|energie|Twee lampjes staan achter elkaar in een kring. Waarom branden ze allebei even fel?|Door beide lampjes gaat evenveel stroom|!stroomop!Het eerste lampje gebruikt stroom op, dus het tweede brandt zwakker|Het tweede lampje krijgt meer stroom § Het tweede lampje krijgt niet meer. Door beide gaat evenveel stroom, daarom branden ze even fel.|Alleen het eerste lampje krijgt stroom|In een serieschakeling gaat door alle onderdelen dezelfde stroom.',
 '1|licht|Hoe kun je een boek zien?|Er valt licht van het boek in je ogen|!zienogen!Je ogen sturen stralen naar het boek|Het boek maakt geluid|Je ogen voelen het boek|Je ziet iets als er licht van dat ding in je ogen komt.',
 '2|licht|Waarom zie je in een helemaal donkere kamer niets?|Er komt geen licht van de dingen in je ogen|!zienogen!Je ogen kunnen in het donker geen stralen uitsturen|Je ogen slapen in het donker § Je ogen slapen niet als je wakker bent. Er komt gewoon geen licht in je ogen.|De dingen zijn weg|Zonder licht kan er niets in je ogen vallen.',
 '3|licht|Hoe zie je de maan?|Zonlicht kaatst van de maan in je ogen|!zienogen!Je ogen schijnen licht op de maan|De maan stuurt geluid naar je oren § Je ziet met licht, niet met geluid. Zonlicht kaatst van de maan in je ogen.|De maan is heel warm en gloeit|De maan kaatst zonlicht terug, en dat licht valt in je ogen.',
 '4|licht|Een kat ziet in het donker veel beter dan jij. Hoe kan dat?|Kattenogen vangen het beetje licht dat er is beter op|!zienogen!Kattenogen geven zelf licht om mee te kijken|Katten zien met hun snorharen § Met snorharen voelt een kat, maar zien doet hij met zijn ogen. Die vangen weinig licht beter op.|Katten zien warmte|Achter in het kattenoog zit een laag die licht terugkaatst, zodat het oog twee keer licht vangt. Er is wel een beetje licht nodig.',
]);
vragen('A',[
 '1|heelal|Waarom zie je de maan \'s nachts?|De zon schijnt op de maan|!maanlicht!De maan brandt zelf, net als een lamp|De sterren schijnen op de maan|De maan is van ijs|De maan geeft zelf geen licht. Het licht komt van de zon.',
 '2|heelal|Welk van deze maakt zelf licht?|De zon|!maanlicht!De maan|De aarde § De aarde geeft zelf geen licht. Alleen de zon maakt hier zelf licht.|Mars|Alleen sterren, zoals de zon, maken zelf licht. Planeten en manen kaatsen licht terug.',
 '3|heelal|Waarom zie je soms overdag de maan?|Ook overdag kaatst de maan zonlicht terug|!maanlicht!De maan geeft altijd licht, ook overdag|De maan staat overdag dichterbij § De maan staat overdag niet dichterbij. Ook overdag kaatst hij zonlicht terug.|Dat is een andere maan|De maan kaatst zonlicht terug, en als hij hoog genoeg staat, zie je dat ook overdag.',
 '4|heelal|Waarom is de maan helderder dan Venus?|De maan staat veel dichter bij de aarde|!maanlicht!De maan maakt zelf licht en Venus niet|Venus is kleiner dan een ster § Venus is een planeet, geen ster, en heel groot. De maan staat gewoon veel dichterbij.|Venus staat altijd achter de zon|Beide kaatsen zonlicht terug. De maan staat veel dichterbij.',
 '3|heelal|In Australië is het zomer als het bij ons winter is. Wat zegt dat over de seizoenen?|Ze komen niet door de afstand tot de zon|!seizoenen!Australië staat dichter bij de zon|De zon draait om Australië § De zon draait niet om Australië. De seizoenen komen niet door de afstand, maar door de scheve aardas.|Australië heeft een andere zon|Als de afstand de oorzaak was, zou het overal tegelijk zomer zijn. Het komt door de scheve aardas.',
 '4|heelal|In welke maand staat de aarde het dichtst bij de zon?|Januari|!seizoenen!Juli|April § In april staat de aarde niet het dichtst bij de zon. Dat is in januari, midden in onze winter.|Oktober|Begin januari staat de aarde het dichtst bij de zon, toch is het dan bij ons winter.',
 '3|heelal|Waarom zijn de dagen in de zomer lang?|Ons halfrond helt dan naar de zon toe|!seizoenen!De aarde staat dan dicht bij de zon|De aarde draait in de zomer langzamer § De aarde draait in de zomer niet langzamer. Ons halfrond helt dan naar de zon.|De zon is in de zomer groter|Door de scheve aardas helt ons deel van de aarde in de zomer naar de zon.',
 '1|heelal|Waarom wordt het \'s avonds donker?|De aarde draait, onze kant draait weg van de zon|!dagnacht!De zon gaat achter de aarde om naar de andere kant|De zon gaat uit|De wolken worden zwart|De aarde draait om haar as. De kant die van de zon af draait, krijgt nacht.',
 '2|heelal|Waardoor hebben we dag en nacht?|De aarde draait om haar eigen as|!dagnacht!De zon draait in een dag om de aarde|De maan staat voor de zon § De maan staat niet elke nacht voor de zon. Dag en nacht komen doordat de aarde om haar as draait.|De zon gaat \'s nachts slapen|In 24 uur draait de aarde één keer om haar as.',
 '3|heelal|Waarom lijkt de zon van oost naar west te gaan?|De aarde draait van west naar oost|!dagnacht!De zon draait elke dag om de aarde|De wind blaast de zon § Wind kan de zon niet verplaatsen. De aarde draait, daarom lijkt de zon te bewegen.|De aarde staat stil en de hemel draait|Wij draaien mee met de aarde. Daardoor lijkt de zon te bewegen.',
 '4|heelal|Wat draait om wat?|De aarde om de zon, de maan om de aarde|!dagnacht!De zon om de aarde, de maan om de zon|De aarde om de maan § De aarde draait niet om de maan, het is andersom: de maan draait om de aarde.|De zon om de maan|De zon staat in het midden van ons zonnestelsel. De aarde draait er in een jaar omheen.',
 '2|heelal|Waarom zie je soms een halve maan?|Je ziet maar de helft van de verlichte kant|!maanfasen!De schaduw van de aarde bedekt de helft|Een wolk bedekt de helft § Een wolk is er maar even. Bij een halve maan zie je de helft van de verlichte kant.|De maan is half kapot|De zon schijnt altijd op de helft van de maan. Hoeveel je daarvan ziet, hangt af van waar de maan staat.',
 '3|heelal|Waardoor verandert de vorm van de maan in een maand?|De maan draait om de aarde, zo zien we steeds een ander deel van de verlichte kant|!maanfasen!De aarde werpt elke nacht een andere schaduw op de maan, die steeds verschuift|De maan krimpt en groeit echt, omdat hij uit gas bestaat dat uitzet en krimpt § De maan is van steen, niet van gas, en krimpt niet. We zien steeds een ander deel van de verlichte kant.|Wolken bedekken telkens een ander stuk van de maan, zodat je een deel niet ziet|Dit noem je de schijngestalten van de maan.',
 '4|heelal|Wanneer valt de schaduw van de aarde op de maan?|Bij een maansverduistering|!maanfasen!Bij elke halve maan|Bij elke nieuwe maan § Bij nieuwe maan staat de maan tussen zon en aarde. De schaduw van de aarde valt er niet op.|Elke nacht een beetje|De schaduw van de aarde valt alleen op de maan als zon, aarde en maan precies op een lijn staan.',
 '3|heelal|Bij nieuwe maan zie je de maan bijna niet. Hoe komt dat?|De verlichte kant is van ons af gedraaid|!maanfasen!De aarde staat precies tussen zon en maan en geeft schaduw|De maan is dan aan de andere kant van de zon § Bij nieuwe maan staat de maan juist tussen ons en de zon, niet aan de andere kant.|De maan geeft dan geen licht|Bij nieuwe maan staat de maan tussen de zon en de aarde in.',
 '3|weer|Wat is de belangrijkste oorzaak van de opwarming van de aarde?|Meer broeikasgassen, zoals koolstofdioxide|!ozongat!Het gat in de ozonlaag boven de zuidpool|Meer vulkanen die uitbarsten op de maan § Op de maan zijn geen actieve vulkanen. De opwarming komt door meer broeikasgassen.|De zon komt elk jaar dichterbij de aarde|Broeikasgassen houden warmte vast in de dampkring.',
 '4|weer|Wat doet de ozonlaag?|Hij houdt veel uv-straling van de zon tegen|!ozongat!Hij houdt de warmte van de aarde vast|Hij maakt de regen § Regen ontstaat in wolken. De ozonlaag houdt uv-straling tegen.|Hij maakt zuurstof voor de planten|De ozonlaag beschermt tegen uv-straling. Warmte vasthouden doen broeikasgassen.',
 '4|weer|Welke maatregel helpt het meest tegen de opwarming van de aarde?|Minder kolen, olie en gas verbranden|!ozongat!Minder spuitbussen gebruiken, zodat het ozongat dicht gaat|Meer zonnebrand smeren § Zonnebrand beschermt je huid, maar doet niets tegen opwarming. Minder kolen, olie en gas verbranden wel.|Meer koelkasten kopen|Bij het verbranden van kolen, olie en gas komt koolstofdioxide vrij.',
 '3|weer|Wat houdt broeikasgas vast in de dampkring?|Warmte|!ozongat!Uv-straling uit het ozongat|Regen § Broeikasgas houdt geen regen vast. Het houdt warmte vast.|Zuurstof|Broeikasgassen laten zonlicht door, maar houden een deel van de warmte vast.',
]);
vragen('D',[
 '2|plant|Waar haalt een plant zijn voedsel vandaan?|Hij maakt het zelf met zonlicht in zijn bladeren|!plantvoedsel!Hij eet het uit de grond met zijn wortels|Hij vangt het uit de regen § Regen geeft een plant water, geen voedsel. Hij maakt zelf voedsel met zonlicht.|Hij krijgt het van insecten|Een plant maakt suiker in zijn bladeren. Dat heet fotosynthese.',
 '3|plant|Een boom wordt in vijftig jaar duizenden kilo\'s zwaarder. Waar komt de meeste stof vandaan?|Uit koolstofdioxide uit de lucht en water|!plantvoedsel!Uit de aarde in de grond onder de boom|Uit de vogels en insecten die erin wonen § Dieren in de boom maken hem niet zwaarder. De stof komt uit koolstofdioxide uit de lucht en water.|Uit het zonlicht, dat in hout verandert|Met zonlicht maakt de boom van koolstofdioxide en water suiker, en daarvan bouwt hij hout.',
 '4|plant|Waarvoor gebruikt een plant de mineralen uit de bodem?|Als kleine bouwstoffen, maar niet als energie|!plantvoedsel!Als zijn belangrijkste voedsel en energie|Om water te maken § Water maakt een plant niet van mineralen. Mineralen zijn kleine bouwstoffen.|Om zonlicht te maken|De energie komt uit suiker die de plant zelf maakt. Mineralen zijn nodig in kleine hoeveelheden.',
 '2|plant|Wat heeft een plant nodig om zelf voedsel te maken?|Zonlicht, water en lucht|!plantvoedsel!Alleen goede potgrond|Alleen water § Met alleen water kan een plant geen voedsel maken. Hij heeft ook licht en lucht nodig.|Kunstmest en donker|Met zonlicht maakt een plant van water en koolstofdioxide uit de lucht suiker.',
 '1|dier|{p_dolfijn}Een dolfijn zwemt in de zee. Wat voor dier is het?|Een zoogdier|!waterdier!Een vis|Een vogel|Een insect|Een dolfijn ademt met longen en drinkt als jong melk bij zijn moeder.',
 '2|dier|Waarom is een walvis geen vis?|Hij ademt met longen en geeft zijn jongen melk|!waterdier!Hij is wel een vis, want hij zwemt in zee|Hij heeft geen staart § Een walvis heeft wel een staart. Hij ademt met longen en geeft zijn jongen melk.|Hij eet geen plankton|Je deelt dieren in op hun bouw, niet op waar ze leven.',
 '3|dier|Welk dier is GEEN zoogdier?|De haai|!waterdier!De zeehond|De dolfijn § Een dolfijn ademt met longen en zoogt zijn jongen: wel een zoogdier. Een haai is een vis.|De bruinvis|Een haai ademt met kieuwen en is een vis. De andere drie hebben longen en zogen hun jongen.',
 '4|dier|Waarom moet een walvis af en toe boven water komen?|Hij ademt lucht met zijn longen|!waterdier!Om zijn kieuwen te drogen|Om te eten § Een walvis eet juist onder water. Hij komt boven om lucht te ademen.|Om warm te worden in de zon|Een walvis heeft longen, net als alle zoogdieren. Vissen ademen met kieuwen.',
 '1|dier|Je telt de poten van een spin in het web. Hoeveel tel je?|Acht|!spininsect!Zes|Vier|Tien|Een spin heeft acht poten. Een insect heeft er zes.',
 '2|dier|Bij welke groep hoort een spin?|Spinachtigen|!spininsect!Insecten|Kreeftachtigen § Kreeftachtigen zijn bijvoorbeeld krabben en kreeften. Een spin met acht poten is een spinachtige.|Wormen|Een spin heeft acht poten en twee lichaamsdelen. Insecten hebben zes poten en drie delen.',
 '3|dier|Welk van deze dieren is GEEN insect?|De spin|!spininsect!De mier|Het lieveheersbeestje § Een lieveheersbeestje heeft zes poten: het is een kever, dus een insect. Een spin heeft er acht.|De vlinder|Mieren, lieveheersbeestjes en vlinders hebben zes poten. Een spin heeft er acht.',
 '4|dier|Waaraan zie je dat een teek geen insect is?|Hij heeft acht poten|!spininsect!Hij heeft zes poten, dus hij is wel een insect|Hij zuigt bloed § Ook muggen zuigen bloed, en dat zijn insecten. Tel de poten: een teek heeft er acht.|Hij is heel klein|Een teek is een spinachtige: een volwassen teek heeft acht poten, net als een spin.',
]);
vragen('S',[
 '1|eigen|{p_jas}Waarom heb je in de winter een dikke jas aan?|De jas houdt je eigen warmte vast|!jaswarm!De jas maakt warmte|De jas trekt de zon aan|De jas maakt de lucht warmer|Jouw lichaam maakt warmte. Een jas houdt die warmte vast.',
 '2|eigen|Je wikkelt een ijsblokje in een wollen sjaal. Wat gebeurt er?|Het smelt langzamer|!jaswarm!Het smelt sneller, want wol maakt warm|Het wordt kouder dan nul graden § Wol maakt niets kouder. Het houdt de warmte van buiten tegen, dus het ijs smelt langzamer.|Er gebeurt niets anders|Wol houdt warmte tegen, ook de warmte van buiten naar het ijs.',
 '3|eigen|Waarom zit er in een dekbed veel lucht tussen de veren?|Lucht laat warmte slecht door|!jaswarm!Lucht in veren maakt zelf warmte|Lucht maakt het dekbed zwaarder § Lucht maakt een dekbed niet zwaarder. Lucht laat warmte slecht door.|Lucht houdt het dekbed koel|Stilstaande lucht isoleert goed, zodat je lichaamswarmte niet weglekt.',
 '4|eigen|Je legt een thermometer een uur in een wollen trui. Wat wijst hij aan?|Dezelfde temperatuur als de kamer|!jaswarm!Een hogere temperatuur, want wol is warm|Een lagere temperatuur § Wol maakt niets kouder. De thermometer wijst dezelfde temperatuur aan als de kamer.|Nul graden|De trui maakt zelf geen warmte. Hij houdt alleen warmte vast.',
 '2|eigen|Een metalen lepel en een houten lepel liggen al uren in de keuken. Welke is het warmst?|Ze zijn even warm|!metaalkoud!De houten lepel, want metaal is altijd koud|De metalen lepel § Na uren in dezelfde keuken is metaal niet warmer. Ze zijn even warm.|Dat hangt af van de kleur|Alles wat lang in dezelfde kamer ligt, krijgt dezelfde temperatuur.',
 '3|eigen|Waarom voelt een metalen deurklink kouder dan een houten deur?|Metaal voert de warmte van je hand sneller weg|!metaalkoud!Metaal is altijd kouder dan hout, ook in dezelfde kamer|Hout maakt zelf warmte, metaal niet § Hout maakt zelf geen warmte. Metaal voert de warmte van je hand sneller weg.|Metaal trekt de kou van buiten aan|Ze zijn even warm, maar metaal geleidt warmte goed.',
 '4|eigen|Je staat met blote voeten op een tegelvloer en op een kleed in dezelfde kamer. Welke stelling klopt?|Beide zijn even warm, maar de tegels geleiden warmte beter|!metaalkoud!De tegels zijn echt kouder dan het kleed, ook in dezelfde kamer|Het kleed maakt zelf warmte, de tegels niet § Een kleed maakt zelf geen warmte. Tegels geleiden je voetwarmte beter weg.|De tegels trekken kou uit de grond naar boven|Een goede warmtegeleider voelt kouder aan.',
 '3|eigen|Waarom zit er om een pannensteel vaak plastic of hout?|Die geleiden warmte slecht|!metaalkoud!Die zijn altijd koud|Die maken de pan lichter § Het gaat niet om licht zijn. Plastic en hout geleiden warmte slecht.|Die laten de pan sneller koken|Plastic en hout voeren de warmte van de pan slecht naar je hand.',
 '1|eigen|Je duwt een omgekeerd leeg glas onder water. Waarom komt er bijna geen water in?|Er zit lucht in het glas|!luchtniets!Het glas is leeg, er zit niets in|Het water is te koud|Glas stoot water af|Lucht is een stof. Die neemt ruimte in.',
 '2|eigen|Waarom wordt een ballon dikker als je erin blaast?|Je blaast er lucht in en die neemt ruimte in|!luchtniets!De ballon rekt vanzelf uit, lucht is niets|De ballon wordt warm § Een ballon wordt niet dik van warmte. De lucht die je erin blaast, neemt ruimte in.|Het rubber groeit|Lucht is een stof die ruimte inneemt.',
 '3|eigen|Een opgepompte voetbal weegt meer dan een lege. Hoe kan dat?|Lucht heeft massa|!luchtniets!Dat kan niet, lucht weegt niets|Het rubber wordt zwaarder § Het rubber blijft even zwaar. De extra massa is de lucht die erin zit.|De pomp laat olie achter|Een liter lucht weegt ruim 1 gram.',
 '4|eigen|Hoeveel weegt de lucht in een lokaal van 8 bij 6 bij 3 meter ongeveer?|Ongeveer 170 kilo|!luchtniets!Niets|Ongeveer 1 gram § Lucht weegt meer dan je denkt: 1 kubieke meter is ongeveer 1,2 kilo. Het lokaal is 144 kubieke meter.|Ongeveer 1 kilo|144 kubieke meter maal ongeveer 1,2 kilo per kubieke meter is ongeveer 170 kilo.',
 '1|eigen|Waarom drijft een grote houten balk, terwijl een klein steentje zinkt?|Hout is licht voor zijn grootte|!drijven!Kleine dingen zinken altijd|De balk is zwaarder, dus hij drijft|Steen houdt niet van water|Het gaat erom hoe zwaar iets is voor zijn grootte.',
 '2|eigen|Hoe kan een groot ijzeren schip drijven?|Het is hol en zit vol lucht|!drijven!Het is lichter dan een spijker|Grote dingen drijven altijd § Groot zegt niets: een grote steen zinkt. Het schip is hol en zit vol lucht.|IJzer drijft|Door de holle vorm is het schip met alle lucht erin licht voor zijn grootte.',
 '3|eigen|Een bolletje klei zinkt. Hoe laat je dezelfde klei drijven?|Maak er een bootje van|!drijven!Maak er een kleiner bolletje van|Maak de klei natter § Nattere klei zinkt nog steeds. Een bootje vorm houdt veel lucht vast en blijft drijven.|Dat kan niet, klei is te zwaar|Als bootje verplaatst de klei meer water, zodat de opwaartse kracht groter wordt.',
 '4|eigen|Wanneer drijft een voorwerp in water?|Als zijn dichtheid kleiner is dan die van water|!drijven!Als het minder weegt dan een kilo|Als het kleiner is dan een liter water § Een klein steentje zinkt toch. Het gaat om de dichtheid, niet om de grootte.|Als het van plastic of hout is gemaakt|Dichtheid is massa per volume. Water heeft een dichtheid van 1 g per cm³.',
 '2|fase|Waarom zitten er druppels aan de buitenkant van een glas met ijswater?|Waterdamp uit de lucht wordt water tegen het koude glas|!condens!Het water lekt heel langzaam door het glas heen|Het ijs smelt en het water komt naar buiten § Het ijs zit binnen in het glas en kan er niet uit. Waterdamp uit de lucht condenseert op het koude glas.|Het glas zweet, net zoals een mens dat doet|De druppels komen uit de lucht, niet uit het glas.',
 '3|fase|Je doet gekleurd ijswater in een glas. Welke kleur hebben de druppels aan de buitenkant?|Ze zijn kleurloos|!condens!Dezelfde kleur als het water|Wit § De druppels komen uit de lucht en zijn helder, zoals gewoon water. Wit zijn ze niet.|Zwart|De druppels komen uit de lucht. Daarom zijn ze niet gekleurd.',
 '1|fase|Waarom wordt de spiegel in de badkamer nat als je doucht?|Warme damp uit de douche wordt water op de koude spiegel|!condens!Er komt water uit de spiegel als hij warm wordt|De spiegel wordt nat van het licht van de lamp|Het lekt van het plafond op de spiegel|Damp koelt af tegen de spiegel en wordt weer water.',
 '4|fase|Waarom beslaan je brillenglazen als je in de winter naar binnen gaat?|Waterdamp uit de warme lucht condenseert op de koude glazen|!condens!Er komt vocht uit het glas zelf als het warmer wordt|Je ogen worden nat en dat komt op de glazen § Je ogen maken je bril niet nat. Waterdamp uit de warme lucht condenseert op de koude glazen.|De bril wordt warm en gaat daardoor zweten|Condenseren is van gas naar vloeistof. Dat gebeurt op een koud oppervlak.',
 '2|fase|Wat is de witte wolk boven een pan met kokend water?|Kleine waterdruppeltjes|!stoomzien!Waterdamp (gas)|Rook van het fornuis § Water maakt geen rook. De witte wolk zijn kleine druppeltjes water.|Hete lucht|Waterdamp is onzichtbaar. De witte wolk is damp die al weer druppeltjes is geworden.',
 '3|fase|Vlak bij de tuit van een fluitketel zie je niets, een stukje verder een witte wolk. Waarom?|Bij de tuit is het onzichtbare waterdamp, verderop is het afgekoeld tot druppeltjes|!stoomzien!Bij de tuit is het nog gewone lucht, verderop is het zichtbare waterdamp|Bij de tuit is het rook van het vuur, verderop is het waterdamp geworden § Water geeft geen rook. Bij de tuit is het onzichtbare waterdamp, verderop afgekoeld tot druppeltjes.|De wolk komt van buiten de keuken en heeft niets met de ketel te maken|Waterdamp is een gas en kun je niet zien.',
 '4|fase|Kun je waterdamp zien?|Nee, waterdamp is een onzichtbaar gas|!stoomzien!Ja, het is de witte wolk boven kokend water|Ja, als het donker is § In het donker zie je nog minder. Waterdamp is een gas dat je nooit kunt zien.|Alleen met een vergrootglas|De witte wolk bestaat uit kleine waterdruppeltjes, net als een wolk in de lucht.',
 '3|fase|Achter een hoog vliegend vliegtuig zie je soms een witte streep. Waaruit bestaat die?|Kleine ijskristallen|!stoomzien!Onzichtbare waterdamp die je toch ziet|Rook van de motor § De streep is geen rook. Waterdamp uit de motor bevriest hoog in de koude lucht tot ijskristallen.|Wolkenzaad|Waterdamp uit de motor bevriest in de koude lucht tot kleine ijskristallen. Waterdamp zelf zie je niet.',
 '1|reactie|Je roert suiker door je thee. Waar is de suiker gebleven?|Die is nog in de thee, in hele kleine stukjes|!oplossen!Die is helemaal weg, er is niets meer van over|Die is naar de bodem van de kast gezakt|Die is in de lepel gekropen|Je proeft de suiker nog. Hij is opgelost.',
 '2|reactie|Je lost een schepje zout op in een glas water. Wat gebeurt er met het gewicht?|Het water met zout weegt meer|!oplossen!Het blijft gelijk, het zout is verdwenen|Het weegt minder § Er gaat niets weg als je zout oplost. Er komt zout bij, dus het wordt zwaarder.|Het wordt twee keer zo zwaar|Het zout is er nog, dus de massa telt mee.',
 '3|reactie|Je laat een schoteltje zout water een paar dagen in de zon staan. Wat blijft er over?|Zout|!oplossen!Niets, het zout was al verdwenen|Suiker § Er zat geen suiker in het water. Het zout blijft over als het water verdampt.|Zand|Het water verdampt. Het opgeloste zout blijft achter.',
 '4|reactie|Hoe kun je laten zien dat opgeloste suiker niet verdwenen is?|Indampen: dan blijft de suiker over|!oplossen!Dat kan niet, opgeloste stoffen bestaan niet meer|Door te filteren § Opgeloste suiker gaat dwars door een filter heen. Indampen laat de suiker weer zien.|Door het water te bevriezen|Bij oplossen verdelen de deeltjes zich tussen de waterdeeltjes.',
]);
vragen('M',[
 '2|gezond|Je bent verkouden. Helpt een antibioticum?|Nee, verkoudheid komt door een virus|!antibiotica!Ja, antibiotica helpen tegen elke ziekte|Ja, als je het snel neemt § Snel of niet: antibiotica werken niet tegen virussen, en verkoudheid is een virus.|Alleen als je koorts hebt|Verkoudheid komt door een virus. Antibiotica werken alleen tegen bacteriën, dus je wordt er niet sneller beter van.',
 '3|gezond|Waartegen werken antibiotica?|Bacteriën|!antibiotica!Virussen, zoals griep|Allergieën § Tegen allergieën heb je andere medicijnen nodig. Antibiotica werken tegen bacteriën.|Gebroken botten|Tegen virussen helpen antibiotica niet. Soms helpt een vaccin wel.',
 '4|gezond|Waarom is het slecht om antibiotica te slikken tegen griep?|Ze helpen niet en bacteriën kunnen ertegen bestand raken|!antibiotica!Ze maken het griepvirus juist sterker en gevaarlijker|Ze werken pas na een jaar, dan is de griep al over § Antibiotica werken binnen een paar dagen, niet na een jaar. Tegen griep helpen ze gewoon niet.|Ze zijn alleen bedoeld voor dieren, niet voor mensen|Bij te veel gebruik worden bacteriën resistent.',
 '3|gezond|Welke ziekte kan de dokter met een antibioticum behandelen?|Een blaasontsteking door bacteriën|!antibiotica!Griep door een virus|Waterpokken door een virus § Waterpokken komen door een virus. Daartegen werken antibiotica niet.|Een verkoudheid door een virus|Griep, waterpokken en verkoudheid komen door virussen.',
 '1|lichaam|Welke kleur heeft je bloed?|Rood|!blauwbloed!Blauw|Groen|Geel|Bloed is altijd rood. Je aders lijken alleen blauw door je huid.',
 '2|lichaam|Waarom lijken de aders op je pols blauw?|Dat komt door je huid, het bloed is rood|!blauwbloed!Het bloed in je aders is echt blauw|Er zit blauwe inkt in je aders § Er zit geen inkt in je aders. Het bloed is rood; je huid laat het blauw lijken.|Je aders zijn koud en daardoor blauw|Licht gaat anders door je huid. Daardoor lijken aders blauw.',
 '3|lichaam|Welke kleur heeft bloed met weinig zuurstof?|Donkerrood|!blauwbloed!Blauw|Wit § Bloed is nooit wit. Met weinig zuurstof is het donkerrood.|Lichtgroen|Bloed met veel zuurstof is helderrood, met weinig zuurstof donkerrood.',
 '4|lichaam|Bij een bloedprik wordt bloed uit een ader gehaald. Welke kleur heeft het in het buisje?|Donkerrood|!blauwbloed!Blauw, tot het lucht raakt|Paars § Bloed uit een ader is donkerrood, niet paars. Het buisje is dicht, dus er komt geen lucht bij.|Doorzichtig|Het buisje is luchtdicht, en toch is het bloed rood.',
]);
vragen('T',[
 '2|onderzoek|Je wilt weten of een plant beter groeit met meer water. Wat doe je?|Geef twee planten op dezelfde plek een verschillende hoeveelheid water|!eerlijkeproef!Zet één plant in de zon met veel water en één in het donker met weinig water|Geef één plant water en kijk wat er gebeurt § Met één plant kun je niets vergelijken. Je hebt twee planten nodig die alleen in water verschillen.|Vraag het aan een vriend|Verander maar één ding, dan weet je wat het verschil maakt.',
 '3|onderzoek|Sam test welke bal het hoogst stuitert. Hij laat de ene bal vallen van 1 meter en de andere van 2 meter. Wat is er mis?|Hij verandert twee dingen tegelijk|!eerlijkeproef!Niets, zo weet hij het sneller|Hij moet meer ballen nemen § Meer ballen helpen niet zolang de hoogte verschilt. Hij moet beide ballen van dezelfde hoogte laten vallen.|Hij moet de ballen gooien|Een eerlijke proef: alleen de bal verandert, de hoogte blijft gelijk.',
 '4|onderzoek|Wat maakt een proef eerlijk?|Een proef waarin je één ding verandert en de rest gelijk houdt|!eerlijkeproef!Een proef waarin je alles verandert, zodat je snel antwoord hebt|Een proef die je één keer doet § Eén keer doen maakt een proef niet eerlijk. Eerlijk is: één ding veranderen, de rest gelijk.|Een proef waarvan je de uitkomst al weet|Alleen zo weet je wat de oorzaak is van het verschil.',
 '3|onderzoek|Je test welk papieren vliegtuig het verst vliegt. Wat moet gelijk blijven?|Hoe hard en hoe hoog je gooit|!eerlijkeproef!Niets, alles mag verschillen|Alleen de kleur van het papier § De kleur doet er weinig toe. Hoe hard en hoe hoog je gooit, moet gelijk blijven.|De vorm van het vliegtuig|Alleen het vliegtuigje verandert. Al het andere houd je gelijk.',
]);

// ---------- bestaande vragen die al een denkfout als fout antwoord hadden ----------
koppelDenkfout('A','Waarom hebben we seizoenen?','De afstand tussen de aarde en de zon verandert sterk in een jaar','seizoenen');
koppelDenkfout('A','Waarom geeft de maan licht?','Hij brandt zelf, net als de zon','maanlicht');
koppelDenkfout('S','Wat gebeurt er met suiker in warme thee?','Het verdwijnt helemaal','oplossen');
koppelDenkfout('S','Waarom zet een glas koude limonade druppels aan de buitenkant?','De limonade lekt heel langzaam door het glas heen','condens');
koppelDenkfout('A','Waarom is het in de zomer warmer dan in de winter?','De aarde is dichter bij de zon','seizoenen');
koppelDenkfout('M','Waarom helpt een antibioticum niet tegen griep?','Antibiotica zijn te zwak voor griep, je hebt een sterkere soort nodig','antibiotica');
koppelDenkfout('A','Waarom zweven astronauten in het ruimtestation?','Er is helemaal geen zwaartekracht in de ruimte','ruimtezweven');

// ---------- ronde 4: denkfouten bij samenleven, ontwerpen, techniek, aarde en zintuigen ----------
denkfout('pijlketen','D','Een pijl in een voedselketen betekent "eet"',
 'Veel mensen denken dat een pijl in een voedselketen "eet" betekent, maar de pijl wijst van het voedsel naar wie het opeet. Hij laat zien welke kant de energie op gaat: van gras naar konijn naar vos.',
 'Laat leerlingen bij elke pijl hardop zeggen "wordt gegeten door". Draai daarna een keten met verkeerde pijlen om en bespreek waarom.');
denkfout('weghalen','D','Als één soort verdwijnt, merkt alleen die soort dat',
 'Veel mensen denken dat het verdwijnen van één soort alleen gevolgen heeft voor die soort, maar in een voedselweb hangt alles samen. Verdwijnt de vos, dan komen er meer konijnen, en die eten meer planten op.',
 'Maak met touwtjes een voedselweb tussen leerlingen. Laat één leerling loslaten: wie voelt het touw slap worden?');
denkfout('vanzelfweg','D','Dode planten en dieren verdwijnen vanzelf',
 'Veel mensen denken dat dode bladeren en dieren vanzelf verdwijnen, maar ze worden afgebroken door schimmels, bacteriën en kleine bodemdieren. Zonder die opruimers zou alles blijven liggen.',
 'Leg een appel in een afgesloten pot en een in de vriezer. Vergelijk na twee weken: wat breekt de appel af?');
denkfout('meteenbouwen','T','Een goede ontwerper begint meteen met bouwen',
 'Veel mensen denken dat je bij ontwerpen meteen gaat bouwen, maar een goede ontwerper begint met het probleem en de eisen. Pas daarna bedenk je ideeën, kies je er één en maak je een proefversie.',
 'Geef een ontwerpopdracht en laat groepjes eerst drie eisen opschrijven voordat ze materiaal krijgen. Vergelijk achteraf met een groepje dat meteen mocht bouwen.');
denkfout('mislukt','T','Als een proefversie niet werkt, is het ontwerp mislukt',
 'Veel mensen denken dat een ontwerp mislukt is als de eerste versie niet werkt, maar testen en verbeteren hoort bij ontwerpen. Elke test laat zien wat er beter kan.',
 'Laat leerlingen na een test steeds één ding verbeteren en opnieuw testen. Houd bij hoeveel rondes nodig waren.');
denkfout('gratiskracht','T','Een hefboom of katrol geeft je gratis extra kracht',
 'Veel mensen denken dat een hefboom of katrol je gratis extra kracht geeft, maar je hebt wel minder kracht nodig, alleen moet je over een langere afstand duwen of trekken. De energie die je erin stopt, blijft gelijk.',
 'Laat leerlingen met een lange en een korte hefboom hetzelfde gewicht optillen en meten hoe ver hun hand moet bewegen.');
denkfout('computerdenkt','T','Een computer of robot denkt zelf na',
 'Veel mensen denken dat een computer of robot zelf nadenkt, maar hij voert een stappenplan uit dat iemand heeft gemaakt. Ook kunstmatige intelligentie denkt niet zoals een mens: die zoekt patronen in heel veel voorbeelden.',
 'Laat een leerling als robot precies de opdrachten van een klasgenoot uitvoeren, ook als die fout zijn. Bespreek: wie bedenkt hier wat er gebeurt?');
denkfout('afvalweg','A','Afval dat je weggooit, is weg',
 'Veel mensen denken dat afval weg is als je het weggooit, maar het verdwijnt niet. Het wordt verbrand, gestort, gerecycled of komt in de natuur terecht. Plastic blijft honderden jaren bestaan.',
 'Volg met de klas de route van een plastic flesje: waar kan het terechtkomen? Maak er een stroomschema van.');
denkfout('tongkaart','M','Elke smaak proef je op een eigen plek op je tong',
 'Veel mensen denken dat je zoet alleen voorop je tong proeft en bitter alleen achterop, maar je kunt alle smaken overal op je tong proeven. Dat "tongkaartje" uit oude boeken klopt niet.',
 'Laat leerlingen met een wattenstaafje een beetje suikerwater op verschillende plekken van hun tong zetten. Proeven ze het overal?');

vragen('D',[
 '2|samen|Wat betekent de pijl in: gras → konijn?|Het gras wordt gegeten door het konijn|!pijlketen!Het gras eet het konijn|Het gras is kleiner dan het konijn § De pijl gaat niet over grootte. Hij betekent: wordt gegeten door.|Het gras groeit naast het konijn|De pijl wijst van het voedsel naar wie het eet: het konijn eet het gras.',
 '3|samen|In een voedselketen staat: blad → rups → mees. Welke kant gaat de energie op?|Van het blad naar de rups en dan naar de mees|!pijlketen!Van de mees naar de rups en dan naar het blad|Van de rups naar het blad en naar de mees § De rups eet het blad, niet andersom. De energie gaat van blad naar rups naar mees.|Alle kanten tegelijk, ook terug naar het blad|De pijlen wijzen de weg van de energie: van voedsel naar eter.',
 '3|samen|Welke voedselketen is goed getekend?|Alg → watervlo → stekelbaars → reiger|!pijlketen!Reiger → stekelbaars → watervlo → alg|Watervlo → alg → reiger → stekelbaars § Een watervlo eet geen reiger, en de keten moet bij de plant beginnen: de alg.|Stekelbaars → reiger → alg → watervlo|Een keten begint bij een plant of alg, en de pijl wijst steeds naar wie het eet.',
 '2|samen|In een bos verdwijnen alle vossen. Wat gebeurt er waarschijnlijk?|Er komen meer konijnen, en die eten meer planten op|!weghalen!Alleen de vossen zijn weg, verder verandert er niets|Er komen minder konijnen, want die missen de vossen § Konijnen missen de vossen niet. Er worden er minder opgegeten, dus er komen er meer.|De planten groeien beter, want vossen eten planten|In een voedselweb hangt alles samen: zonder vossen worden minder konijnen gegeten.',
 '3|samen|In een sloot sterven alle watervlooien. Wat gebeurt er met de algen?|Die groeien sterk, want er eet niemand meer van|!weghalen!Daar verandert niets aan, het gaat alleen om de watervlooien|Die sterven ook, want algen eten watervlooien § Algen eten geen watervlooien; het is andersom. Zonder watervlooien groeien de algen juist hard.|Die worden kleiner, omdat ze watervlooien missen|Watervlooien eten algen. Zonder watervlooien worden er minder algen gegeten.',
 '4|samen|Waarom is het verdwijnen van bijen een probleem voor veel meer dan alleen de bijen?|Veel planten worden dan niet bestoven en maken minder vruchten en zaden|!weghalen!Dat is geen probleem, alleen de imker heeft dan geen honing meer|Bijen eten veel schadelijke insecten, die dan niet meer worden opgegeten § Bijen eten geen insecten; ze halen nectar. Het probleem is dat planten niet meer bestoven worden.|Bijen maken de grond luchtig, zodat planten er beter in kunnen groeien|Bijen brengen stuifmeel van bloem naar bloem. Zonder bestuiving komen er minder vruchten en zaden.',
 '4|samen|Op een eiland worden alle katten weggehaald om vogels te beschermen. Toch gaat het slechter met de vogels. Hoe kan dat?|Katten aten ook ratten; zonder katten komen er meer ratten die eieren roven|!weghalen!Dat kan niet: als de katten weg zijn, verandert er alleen iets voor de katten|De vogels missen de katten en worden daardoor minder actief § Vogels missen katten niet. Zonder katten komen er meer ratten, en die roven eieren.|Zonder katten is er te veel voedsel voor de vogels, en daar worden ze ziek van|In een voedselweb heeft het weghalen van één soort gevolgen voor veel andere soorten.',
 '1|samen|Wat gebeurt er met de bladeren die in de herfst op de grond vallen?|Kleine diertjes en schimmels eten ze langzaam op|!vanzelfweg!Ze verdwijnen vanzelf als je even wacht|Ze waaien allemaal terug de boom in|Ze worden in het voorjaar weer groen|Wormen, pissebedden en schimmels breken het blad af. Zo wordt het weer aarde.',
 '2|samen|Waarom ligt de bosgrond niet vol met dode bladeren van honderden jaren?|Schimmels, bacteriën en bodemdieren breken de bladeren af|!vanzelfweg!Dode bladeren lossen na een tijdje vanzelf op in de lucht|De wind blaast elk jaar alle bladeren uit het bos weg § De wind blaast niet alle bladeren weg. Schimmels, bacteriën en bodemdieren breken ze af.|De bomen nemen hun oude bladeren weer op via de wortels|Opruimers zoals schimmels en wormen maken van dode bladeren weer aarde.',
 '3|samen|Wat doen reducenten in een ecosysteem?|Ze breken dode resten af tot stoffen die planten weer gebruiken|!vanzelfweg!Niets, dode resten verdwijnen ook zonder hen|Ze maken met zonlicht hun eigen voedsel, net als planten § Zelf voedsel maken met zonlicht doen producenten. Reducenten breken dode resten af.|Ze eten levende planten en dieren op|Reducenten, zoals schimmels en bacteriën, maken van dode resten weer voedingsstoffen voor planten.',
 '4|samen|Een appel in een afgesloten pot gaat rotten, een appel in de vriezer niet. Waarom?|In de vriezer is het te koud voor de schimmels en bacteriën die hem afbreken|!vanzelfweg!Een appel rot vanzelf, maar kou houdt de tijd een beetje tegen|In de vriezer zit geen lucht, en zonder lucht kan een appel niet rotten § Ook in de vriezer zit lucht. Het is er te koud voor schimmels en bacteriën.|Kou maakt de appel harder, en harde appels kunnen niet rotten|Rotten is afbreken door schimmels en bacteriën. Die werken bijna niet als het heel koud is.',
]);
vragen('T',[
 '1|ontwerp|Je wilt een huisje voor je knuffel maken. Wat doe je eerst?|Bedenken wat het huisje nodig heeft|!meteenbouwen!Meteen dozen aan elkaar plakken|Het mooiste papier kiezen|Kijken wie het snelst klaar is|Eerst bedenk je wat er nodig is: hoe groot, met een deur, stevig genoeg.',
 '2|ontwerp|Een groepje begint meteen te bouwen, zonder plan. Wat gaat er vaak mis?|Het ontwerp past niet bij wat nodig is, en ze moeten opnieuw|!meteenbouwen!Niets, meteen bouwen is de snelste manier om een goed ontwerp te maken|Ze zijn te snel klaar en hebben daarna niets meer te doen § Zonder plan ben je juist vaak langer bezig. Het ontwerp past dan niet en je moet opnieuw.|Ze gebruiken te weinig materiaal, en dat mag niet|Zonder eisen weet je niet waar je ontwerp aan moet voldoen. Daarom begin je met het probleem.',
 '3|ontwerp|Wat is de eerste stap van de ontwerpcyclus?|Het probleem onderzoeken en de eisen opschrijven|!meteenbouwen!Een proefversie bouwen en kijken of hij werkt|Het eindproduct testen bij de gebruikers § Testen komt pas aan het eind. Je begint met het probleem en de eisen.|Het ontwerp verbeteren na de test|Eerst moet je weten wat het probleem is en waar een goede oplossing aan moet voldoen.',
 '4|ontwerp|Waarom schrijft een ontwerper eerst een programma van eisen?|Zo kun je later toetsen of het ontwerp doet wat nodig is|!meteenbouwen!Dat is niet nodig, de eisen blijken vanzelf tijdens het bouwen|Zo weet de fabriek hoeveel het product mag kosten in de winkel § De eisen gaan niet alleen over de prijs. Je toetst ermee of het ontwerp doet wat nodig is.|Zo kun je bewijzen dat jouw ontwerp het mooiste is|Met de eisen kun je ideeën vergelijken en na de test nagaan of het ontwerp goed genoeg is.',
 '1|ontwerp|Je papieren bootje zinkt bij de eerste test. Wat doe je?|Kijken waarom en een beter bootje maken|!mislukt!Stoppen, het is mislukt|Het bootje boos weggooien|Zeggen dat het toch drijft|Testen hoort bij maken. Je kijkt wat er mis ging en maakt het beter.',
 '2|ontwerp|Waarom test je een proefversie van je ontwerp?|Om te ontdekken wat er nog beter kan|!mislukt!Om te zien of je moet stoppen omdat het mislukt is|Om te laten zien dat jouw ontwerp het beste is § Testen is niet om op te scheppen. Je ontdekt wat er nog beter kan.|Om de proefversie zo snel mogelijk af te maken|Een test laat zien wat werkt en wat niet. Daarna verbeter je het ontwerp.',
 '3|ontwerp|De brug van jouw groepje zakt na 20 muntjes in. De eis was 30. Wat is de beste conclusie?|De brug voldoet nog niet; we zoeken de zwakke plek en verbeteren hem|!mislukt!Het ontwerp is mislukt; we moeten helemaal opnieuw beginnen met iets anders|We zetten de eis op 20 muntjes, dan klopt het wel § De eis veranderen is valsspelen. Zoek de zwakke plek en verbeter de brug.|De muntjes waren te zwaar, dus aan de brug ligt het niet|Na een test pas je het ontwerp aan. Een zwakke plek vinden is juist nuttig.',
 '4|ontwerp|Een uitvinder maakte honderden lampen voordat er één lang bleef branden. Wat leert dat?|Testen en verbeteren hoort bij ontwerpen; elke test geeft informatie|!mislukt!De eerste honderd ontwerpen waren mislukt en dus voor niets|Hij had geluk dat de laatste lamp toevallig wel werkte § Het was geen geluk: elke test leerde hem iets wat hij in het volgende ontwerp gebruikte.|Een goede uitvinder heeft het in één keer goed|Elke mislukte versie liet zien wat niet werkte. Zo kwam hij stap voor stap bij een goede lamp.',
 '2|techniek|Met een lange stok til je een zware steen op. Wat klopt?|Je hebt minder kracht nodig, maar je hand moet verder bewegen|!gratiskracht!De stok geeft je gratis extra kracht, zonder dat er iets anders verandert|De steen wordt lichter zolang de stok eronder ligt § De steen wordt niet lichter. Je hebt minder kracht nodig, maar je hand beweegt verder.|Je hebt meer kracht nodig, maar het gaat sneller|Een hefboom ruilt kracht tegen afstand: minder kracht, langere weg.',
 '3|techniek|Met een katrol met twee wielen hoef je maar half zo hard te trekken. Wat is de prijs?|Je moet het touw twee keer zo ver trekken|!gratiskracht!Er is geen prijs, de katrol maakt de extra kracht zelf|De last wordt twee keer zo zwaar § De last blijft even zwaar. De prijs is dat je het touw twee keer zo ver moet trekken.|Je moet twee keer zo snel trekken|Je trekt met de helft van de kracht, maar over de dubbele afstand. De energie blijft gelijk.',
 '4|techniek|Waarom maakt een hefboom geen energie?|Kracht keer afstand blijft gelijk: minder kracht betekent een langere weg|!gratiskracht!Een hefboom maakt wel energie, daarom gebruiken we hem|Een hefboom verbruikt juist energie, daarom wordt hij warm § Een hefboom wordt niet warm van gebruik. Minder kracht betekent gewoon een langere weg.|Energie bestaat niet bij hefbomen, alleen bij elektriciteit|Een hefboom verdeelt het werk anders, maar de energie die je erin stopt komt er niet extra uit.',
 '3|techniek|Waarom fiets je in een lichte versnelling makkelijker heuvelop?|Je trapt met minder kracht, maar je moet vaker rondtrappen|!gratiskracht!De versnelling geeft je fiets gratis extra kracht|De fiets wordt lichter in een lichte versnelling § Een fiets wordt niet lichter van een versnelling. Je trapt lichter, maar vaker rond.|De heuvel lijkt minder steil door de versnelling|In een lichte versnelling ruil je kracht tegen afstand: je trapt makkelijker, maar vaker.',
 '1|techniek|Een robotje rijdt tegen de muur. Waarom stopt hij niet?|Niemand heeft hem verteld dat hij moet stoppen|!computerdenkt!Hij heeft zelf besloten om door te rijden|Hij vindt de muur leuk|Hij is boos op de muur|Een robot doet alleen wat in zijn stappenplan staat.',
 '2|techniek|Hoe weet een robotstofzuiger waar hij heen moet?|Hij volgt een programma en gebruikt zijn sensoren|!computerdenkt!Hij denkt zelf na, net als een mens|Hij ruikt waar het meeste stof ligt § Een robotstofzuiger kan niet ruiken. Hij volgt een programma en gebruikt sensoren.|Iemand bestuurt hem steeds met een afstandsbediening|Een robotstofzuiger meet met sensoren en volgt regels uit zijn programma.',
 '3|techniek|Een spelcomputer doet iets wat jij niet verwacht. Wat is de beste verklaring?|Het programma zegt dat hij dat moet doen, misschien zit er een fout in|!computerdenkt!De computer heeft zelf een plan bedacht om jou te verrassen|De computer is moe en doet daarom iets anders § Een computer wordt niet moe. Hij doet wat het programma zegt, misschien met een fout erin.|De computer heeft gevoel en wil niet meer meedoen|Een computer voert precies de stappen uit die een programmeur heeft gemaakt, ook als die fout zijn.',
 '4|techniek|Hoe leert een AI-programma katten herkennen op foto\'s?|Het zoekt patronen in heel veel voorbeeldfoto\'s van katten|!computerdenkt!Het begrijpt wat een kat is, net zoals een kind dat doet|Het vraagt bij elke foto aan een mens wat erop staat § Een AI vraagt niet bij elke foto om hulp. Het zoekt zelf patronen in heel veel voorbeelden.|Het heeft een lijst met alle katten op de wereld|AI vindt patronen in voorbeelden. Het begrijpt niet zoals een mens wat een kat is.',
]);
vragen('A',[
 '1|aarde|Je gooit een papiertje in de prullenbak. Is het dan weg?|Nee, het gaat met de vuilniswagen naar een verwerker|!afvalweg!Ja, dan is het helemaal weg|Ja, de prullenbak eet het op|Nee, het blijft altijd in de prullenbak|Afval verdwijnt niet. Het wordt opgehaald en verbrand, gerecycled of gestort.',
 '2|aarde|Waar kan een plastic flesje terechtkomen dat iemand in de berm gooit?|In een sloot, rivier en uiteindelijk de zee|!afvalweg!Nergens, het lost na een paar dagen vanzelf op|In de grond, waar het binnen een jaar vergaat § Plastic vergaat niet binnen een jaar. Het spoelt via sloten en rivieren naar zee.|In de lucht, want plastic is heel licht|Plastic vergaat bijna niet. Via sloten en rivieren komt veel plastic in zee.',
 '3|aarde|Wat gebeurt er met restafval in Nederland meestal?|Het wordt verbrand en de warmte wordt gebruikt voor stroom|!afvalweg!Niets, het verdwijnt vanzelf zodra de vuilniswagen weg is|Het wordt in zee gegooid, ver van de kust § In Nederland wordt geen afval in zee gegooid. Restafval wordt verbrand en de warmte wordt gebruikt.|Het wordt naar de maan geschoten|Het meeste restafval gaat naar een afvalenergiecentrale. Daar wordt het verbrand.',
 '4|aarde|Waarom is "weggooien" bij plastic eigenlijk een vreemd woord?|Plastic blijft honderden jaren bestaan en valt uiteen in microplastics|!afvalweg!Weggegooid plastic is weg, dus het woord klopt precies|Plastic lost in water op en wordt weer olie § Plastic lost niet op in water. Het blijft honderden jaren en valt uiteen in microplastics.|Plastic wordt in de natuur binnen een paar weken afgebroken|Er is geen "weg". Plastic blijft lang bestaan en komt in bodem, water en dieren terecht.',
]);
vragen('M',[
 '1|zintuig|Waar op je tong proef je dat iets zoet is?|Overal op je tong|!tongkaart!Alleen voorop het puntje|Alleen achterop|Alleen aan de zijkant|Je kunt zoet overal op je tong proeven.',
 '2|zintuig|Je legt een suikerkorrel achter op je tong. Wat proef je?|Zoet, want je proeft alle smaken overal|!tongkaart!Bitter, want achterop proef je alleen bitter|Niets, want daar zitten geen smaakpapillen § Achter op je tong zitten wel smaakpapillen. Je proeft daar ook zoet.|Zout, want achterop proef je alleen zout|Op je hele tong zitten smaakpapillen voor alle smaken.',
 '3|zintuig|In een oud boek staat een "tongkaart" met voor elke smaak een eigen plek. Klopt dat?|Nee, je proeft alle smaken op de hele tong|!tongkaart!Ja, elke smaak heeft zijn eigen plek op de tong|Ja, maar alleen bij kinderen § Ook bij kinderen klopt de tongkaart niet. Iedereen proeft alle smaken op de hele tong.|Nee, je proeft alleen met je neus|Onderzoek liet zien dat de tongkaart niet klopt: alle smaken kun je overal op je tong proeven.',
 '4|zintuig|Hoe kun je onderzoeken of de tongkaart klopt?|Met een wattenstaafje smaken op verschillende plekken van de tong zetten|!tongkaart!Dat hoef je niet te onderzoeken, het staat al in boeken|Een plaatje van een tong goed bekijken onder een loep § Een plaatje bekijken is geen onderzoek. Zet echte smaken op verschillende plekken van je tong.|Aan zoveel mogelijk mensen vragen wat ze ervan vinden|Met een eerlijke proef test je het: zelfde smaak, steeds een andere plek op de tong.',
]);

// ===== Leerdoelen: per niveau, domein en onderdeel één leerdoel dat kiest uit de vragenbank =====
// Elk leerdoel op niveau n gebruikt de vragen van zijn eigen band en de band eronder (zie n0-basis.js).
// De korte uitleg hieronder ziet de leerling bij "Uitleg" en na een fout.
const UITLEG = {
  lichaam:'Je lichaam bestaat uit organen die elk een eigen taak hebben: je hart pompt bloed, je longen halen zuurstof binnen, je maag en darmen verteren je eten. Je skelet geeft steun en beschermt.',
  zintuig:'Met je zintuigen merk je wat er om je heen gebeurt. Zenuwen sturen die berichten naar je hersenen, en je hersenen sturen je spieren aan. Spieren kunnen alleen trekken: ze werken in paren.',
  gezond:'Gezond leven is gevarieerd eten, genoeg water drinken, bewegen, goed slapen en hygiëne. In de puberteit zorgen hormonen dat je lichaam verandert.',
  dier:'Dieren deel je in op kenmerken: heeft het een ruggengraat? Veren, een vacht of schubben? Zoogt het zijn jongen? Veel dieren hebben een levenscyclus: van ei tot volwassen dier.',
  plant:'Een plant heeft wortels, een stengel, bladeren en bloemen. Met licht, water en koolstofdioxide maakt een plant zijn eigen voedsel (fotosynthese). Bloemen worden bestoven en vormen zaden.',
  samen:'In de natuur hangt alles samen. Planten maken voedsel, dieren eten planten of andere dieren, en opruimers breken dode resten af. Dat zie je in voedselketens en ecosystemen.',
  eigen:'Elk materiaal heeft eigenschappen: hard of zacht, doorzichtig of niet, geleidt het warmte of stroom, drijft of zinkt het. Daarom kies je voor elk voorwerp een passend materiaal.',
  fase:'Een stof kan vast, vloeibaar of een gas zijn. Door te verwarmen of af te koelen verandert de fase: smelten, verdampen, condenseren en stollen. De stof zelf blijft dezelfde.',
  reactie:'Een mengsel kun je weer scheiden, bijvoorbeeld met een filter, door verdampen of met een magneet. Bij een chemische reactie, zoals verbranden, ontstaan nieuwe stoffen.',
  kracht:'Een kracht is een duw of een trek. Krachten laten dingen bewegen, stoppen of van vorm veranderen. Zwaartekracht trekt naar beneden, wrijving remt af, magneten trekken ijzer aan.',
  licht:'Licht gaat in rechte lijnen en kan terugkaatsen of breken. Geluid ontstaat door trillingen en heeft lucht, water of een vaste stof nodig om zich te verplaatsen.',
  energie:'Energie gaat nooit verloren, maar wordt omgezet: van stroom naar licht, van beweging naar stroom. Een lampje brandt alleen in een gesloten stroomkring.',
  weer:'Het weer verandert elke dag: temperatuur, wind, wolken en neerslag. Klimaat is het gemiddelde weer over vele jaren. Broeikasgassen houden warmte vast.',
  aarde:'Water gaat steeds rond: verdampen, wolken, regen en terug naar zee. De aarde levert grondstoffen. Duurzaam leven betekent dat de aarde ook voor later goed blijft.',
  heelal:'De aarde draait in een dag om haar as (dag en nacht) en in een jaar om de zon. De maan draait in ongeveer een maand om de aarde. De zon is een ster.',
  onderzoek:'Onderzoeken doe je stap voor stap: een vraag, een verwachting, een eerlijke proef (verander maar één ding), meten, en een conclusie die antwoord geeft op je vraag.',
  ontwerp:'Ontwerpen gaat in een cyclus: probleem, eisen, ideeën, een ontwerp maken, testen en verbeteren. Je kiest materialen en vormen die passen bij wat het moet kunnen.',
  techniek:'Techniek is door mensen bedacht om problemen op te lossen: van hefboom en tandwiel tot sensor en robot. Een systeem heeft een invoer, een verwerking en een uitvoer.'
};
for(let n=1;n<=12;n++) for(const d of DOMEINEN) for(const s of SUBDOMEINEN[d.id]){
  const pool=vragenVoor(d.id,s.id,n);
  if(!pool.length) continue;
  const kp=voorBand(KOPPEL,d.id,s.id,n), vp=voorBand(VOLGORDE,d.id,s.id,n);
  const def={id:`${d.id}${n}.${s.id}`,niv:n,dom:d.id,sub:s.id,naam:s.naam,flits:true,uitleg:UITLEG[s.id],
    maak:r=>{ const q=r.pick(pool); return {vraag:q.vraag,goed:q.goed,fout:q.fout.slice(),uitleg:q.uitleg,denk:q.denk,ofb:q.ofb,schema:q.schema,reeks:vp.length?r.pick(vp):null} } };
  // koppelen: vier paren uit het onderdeel (eigen band en de band eronder)
  if(kp.length>=4) def.koppel=(v,r)=>({vraag:'Koppel elk woord aan wat erbij hoort.',paren:r.shuffle(kp).slice(0,4).map(x=>[x.l,x.r])});
  // volgorde: een reeks uit het onderdeel
  if(vp.length) def.volg=v=>({vraag:v.reeks.vraag,delen:v.reeks.delen});
  MC(def);
  // invullen: een eigen leerdoel vanaf groep 5 (Niveau 3), als er genoeg invulvragen zijn
  const ip=voorBand(INVUL,d.id,s.id,n);
  if(n>=3&&ip.length>=4) MC({id:`${d.id}${n}.${s.id}.in`,niv:n,dom:d.id,sub:s.id,naam:s.naam+': zelf invullen',uitleg:UITLEG[s.id],open:true,
    maak:r=>{ const q=r.pick(ip); return {vraag:q.vraag,goed:q.antw,fout:q.fout.slice(),uitleg:q.uitleg,open:q.antw,alt:q.alt,ofb:q.ofb} } });
}

// Gemaakt met tools/kerndoelen.js uit dezelfde koppeling als kerndoelen/koppeling.json. Niet met de hand bewerken.
const KD_NT={"bron":"https://slo.nl/publish/pages/23184/kerndoelen-en-toelichtingsdocument-mens-en-natuur.pdf","kerndoelen":{"PO-29A":"Natuurwetenschap en technologie in je leefomgeving en beroepen","PO-29B":"Denkwijzen: patronen, oorzaak en gevolg, systemen","PO-29C":"Werkwijzen: onderzoeken, ontwerpen en modelleren","PO-29D":"Aard van natuurwetenschap","PO-30A":"Technische systemen","PO-30B":"Stoffen en hun eigenschappen","PO-30C":"Licht, geluid, energie en krachten","PO-31A":"Bouw en werking van organismen","PO-31B":"Voortbestaan: levenscyclus, voortplanting en evolutie","PO-31C":"Leefstijl en gezondheid","PO-31D":"Relationele en seksuele gezondheid","PO-32A":"De aarde: dag en nacht, seizoenen, landschap","PO-32B":"Weer, klimaat en water","PO-32C":"Ecosystemen, voedselrelaties en kringlopen","VO-29A":"Natuurwetenschap en technologie in je leefomgeving en beroepen","VO-29B":"Denkwijzen: patronen, oorzaak en gevolg, systemen","VO-29C":"Werkwijzen: onderzoeken, ontwerpen en modelleren","VO-29D":"Aard van natuurwetenschap","VO-29E":"Gevaren en noodhulp","VO-30A":"Technische systemen","VO-30B":"Krachten en beweging","VO-30C":"Schakelingen en energie","VO-30D":"Optica (havo/vwo)","VO-31A":"Deeltjes, fasen, scheiden en reacties","VO-31B":"Chemische processen en circulariteit","VO-32A":"Bouw en werking van organismen","VO-32B":"Voortbestaan: voortplanting, evolutie en erfelijkheid","VO-32C":"Leefstijl en gezondheid","VO-32D":"Relationele en seksuele gezondheid","VO-33A":"De aarde: dag en nacht, seizoenen, plaattektoniek, verwering en erosie","VO-33B":"Weer, klimaat en water","VO-33C":"Ecosystemen, kringlopen en evenwicht"},"sub":{"S.eigen":{"po":["PO-30B"],"vo":["VO-31A"]},"K.kracht":{"po":["PO-30C"],"vo":["VO-30B"]},"K.energie":{"po":["PO-30C","PO-30A"],"vo":["VO-30C"]},"M.lichaam":{"po":["PO-31A"],"vo":["VO-32A"]},"M.zintuig":{"po":["PO-31A"],"vo":["VO-32A"]},"M.gezond":{"po":["PO-31C","PO-31D"],"vo":["VO-32C","VO-32D","VO-29E"]},"D.dier":{"po":["PO-31A","PO-31B"],"vo":["VO-32A","VO-32B"]},"D.plant":{"po":["PO-31A","PO-31B"],"vo":["VO-32A","VO-32B"]},"D.samen":{"po":["PO-32C","PO-29B"],"vo":["VO-33C","VO-29B"]},"S.fase":{"po":["PO-30B"],"vo":["VO-31A"]},"S.reactie":{"po":["PO-30B"],"vo":["VO-31A","VO-31B"]},"K.licht":{"po":["PO-30C"],"vo":["VO-30D"]},"A.weer":{"po":["PO-32B"],"vo":["VO-33B"]},"A.aarde":{"po":["PO-32A","PO-32B"],"vo":["VO-33A","VO-33B"]},"A.heelal":{"po":["PO-32A"],"vo":["VO-33A"]},"T.onderzoek":{"po":["PO-29C","PO-29D"],"vo":["VO-29C","VO-29D"]},"T.ontwerp":{"po":["PO-29C"],"vo":["VO-29C"]},"T.techniek":{"po":["PO-30A","PO-29A"],"vo":["VO-30A","VO-29A"]}}};
// kerndoelen bij een onderdeel op een niveau: [[code, omschrijving], ...]
function kerndoelenVan(dom,sub,n){ const s=KD_NT.sub[dom+'.'+sub]; return s?(n<=8?s.po:s.vo).map(c=>[c,KD_NT.kerndoelen[c]]):[] }

// ===== Taaldidactiek: regel terug bij een fout, regelkaart als hulpmiddel, extra informatie voor de docent =====
// Bij rekenen zakt een leerling na een fout terug naar het model (strook, getallenlijn). Bij taal is dat de regel of de
// strategie: na een fout op trede 3 staat bij de volgende opgave van dat leerdoel de regel er meteen bij
// (expliciete instructie + direct toepassen). Alleen bij oefenen, niet in toetsen.
function modelSteun(it){
  try{
    if(!SES||SES.soort!=='oefen'||it.trede!==3||it.bron==='spiegel') return '';
    const x=ldS(it.ld); if(!(x.frij>=1)) return '';
    return `<div class="uitlegblok modelsteun"><span class="eyebrow">Vorige keer ging het mis · denk aan de regel</span><p>${LD[it.ld].uitleg}</p></div>`;
  }catch(e){ return '' }
}
// Leerdoelen waarbij snelheid ertoe doet (automatiseren): woorden vlot lezen en veelvoorkomende werkwoordvormen.
const AUTOMATISEREN = [];
function didactiekLabels(){ LDS.forEach(ld=>{ if(AUTOMATISEREN.includes(ld.id)||ld.auto) ld.auto=true }) }
// ----- regelkaart (Protocol Leesproblemen en Dyslexie: spellingregels als hulpmiddel). Aan te zetten bij Account. -----
// Alleen bij oefenen; in toetsen niet. Gebruik wordt bij de opgave bewaard.
const REGELKAART = {
  klanken:['Korte klank: a e i o u (kat, pen, vis, bos, bus). Lange klank: aa ee oo uu (maan, been, boom, muur).','Tweetekenklanken: ie, oe, eu, ui, ei/ij, au/ou. Eén klank, twee letters.','Aan het eind van een woord hoor je /t/ of /p/, maar soms schrijf je d of b: hond (honden), krab (krabben). Maak het woord langer.'],
  regels:['Klinkt de klank lang aan het eind van een klankgroep? Dan één letter: ma-nen, bo-men.','Korte klank in een gesloten klankgroep: medeklinker dubbel als er een klinker volgt: bak-ken, pet-ten.','ei of ij, au of ou: dat moet je onthouden (de ij is de "lange ij"). Twijfel? Zoek het op.','-ig klinkt als /ug/ (aardig), -lijk klinkt als /luk/ (eerlijk).'],
  werkwoorden:['Tegenwoordige tijd: ik → stam (ik loop, ik word). Jij/je, hij, zij, het, u → stam + t (jij loopt, hij wordt). Staat jij/je achter de persoonsvorm? Dan géén t (loop jij, word je).','Verleden tijd van zwakke werkwoorden: zit de laatste letter van de stam in \'t kofschip (t k f s ch p)? Dan -te(n), anders -de(n): fietste, woonde.','Voltooid deelwoord: ge + stam + t of d (zelfde kofschip-regel): gefietst, gewoond. Verleng het woord als bijvoeglijk naamwoord: de gefietste route, het verhuisde gezin.','Stam die al op t eindigt (zetten): geen extra t (hij zet). Stam op d: wel een t erachter (hij wordt, hij vindt).'],
  leestekens:['Hoofdletter: aan het begin van een zin, bij namen van mensen, plaatsen, landen, dagen? Nee: dagen en maanden met kleine letter.','Punt aan het eind van een mededeling, vraagteken bij een vraag, uitroepteken bij een uitroep of bevel.','Komma tussen twee hoofdzinnen of tussen een bijzin en een hoofdzin; bij een opsomming tussen de delen (niet voor "en").','Aanhalingstekens om wat iemand letterlijk zegt: Ze zei: "Ik kom morgen."'],
  leenwoorden:['Meervoud op -s na een lange klinker aan het eind: auto\'s, pyjama\'s (met apostrof). Na een stomme e geen apostrof: tafels.','Trema als twee klinkers apart klinken: ruïne, geïnteresseerd.','Tussen-n: schrijf -en- als het eerste deel alleen een meervoud op -en heeft: pannenkoek (pannen), boekenkast (boeken). Uitzonderingen: als er maar één van is (zonnebril, Koninginnedag) of als er geen meervoud is (rijstebrij). Twijfel? Kijk op woordenlijst.org.'],
  letterlijk:['Lees eerst de vraag. Zoek in de tekst het stuk waar het over gaat. Lees dat stuk nog eens precies.'],
  afleiden:['Het staat er niet letterlijk. Zoek aanwijzingen in de tekst en combineer ze met wat je al weet.'],
  hoofdzaak:['Onderwerp = waar gaat de tekst over (een paar woorden). Hoofdgedachte = wat is het belangrijkste dat de schrijver erover zegt (een hele zin).','Kijk naar titel, eerste en laatste alinea en de kernzinnen (vaak de eerste zin van een alinea).'],
  verbanden:['Verwijswoorden (hij, die, dat, dit, daar, deze) verwijzen naar iets wat eerder genoemd is. Zoek terug.','Signaalwoorden: opsomming (ook, bovendien), tegenstelling (maar, echter), oorzaak-gevolg (daardoor, doordat), reden (want, omdat), conclusie (dus, kortom), voorbeeld (bijvoorbeeld).'],
  kritisch:['Feit = te controleren. Mening = wat iemand vindt (vaak met: vind, denk, mooi, beter, moeten).','Standpunt = de mening die de schrijver verdedigt. Argument = de reden waarom.','Tekstdoel: informeren, overtuigen, amuseren of aanzetten tot handelen (instrueren).'],
  fictie:['Personage, plaats en tijd: wie, waar, wanneer? Verhaalopbouw: begin, probleem, hoogtepunt, afloop.','Verteller: ik-verteller (weet alleen wat de ik weet), hij/zij-verteller, alwetend. De verteller is niet de schrijver.','Thema = abstract (rouw, vriendschap). Motief = terugkerend element. Stijlmiddelen: vergelijking (als), metafoor (zonder als), personificatie.'],
  zinsbouw:['Een zin begint met een hoofdletter en eindigt met een punt, vraagteken of uitroepteken.','Hoofdzin: kan alleen staan. Bijzin: begint vaak met een voegwoord (omdat, als, dat, die) en de persoonsvorm staat achteraan.'],
  woordsoorten:['Zelfstandig naamwoord: de/het ervoor. Werkwoord: wat je doet of wat er gebeurt. Bijvoeglijk naamwoord: zegt iets over een zelfstandig naamwoord (het rode huis).','Lidwoorden: de, het, een. Voornaamwoorden: ik, jij, mijn, die, dat, deze.'],
  zinsdelen:['Persoonsvorm: verander de tijd (de pv verandert mee) of maak er een vraag van (de pv komt vooraan).','Onderwerp: wie of wat + persoonsvorm? Lijdend voorwerp: wie of wat + gezegde + onderwerp? Meewerkend voorwerp: aan/voor wie?'],
  formuleren:['Dubbelop: twee keer hetzelfde zeggen (oude grijsaard, samen met elkaar). Schrap het dubbele.','Verwijzing: "die" bij de-woorden en meervoud, "dat" bij het-woorden. "Hun" alleen als bezit of meewerkend voorwerp, nooit als onderwerp.'],
  schrijven:['Plan: voor wie schrijf je (publiek), waarom (doel), wat (inhoud), in welke volgorde (opbouw)?','Een alinea = één deelonderwerp. Vaak begint hij met een kernzin.'],
};
function regelkaartKnop(it){
  if(!S.regelkaart||!SES||SES.soort!=='oefen'||!REGELKAART[it.sub]) return '';
  return `<button class="rmknop" onclick="toonRegelkaart()" title="Regelkaart">📋 Regelkaart</button>`;
}
function toonRegelkaart(){
  const el=$('#rekenmachine'); if(!el) return; if(!el.hidden&&el.dataset.soort==='rk'){ el.hidden=true; return }
  const it=Q&&Q.it; if(!it) return; it.rkGebruikt=true;
  el.dataset.soort='rk'; el.hidden=false;
  el.innerHTML=`<div class="kaart tafelkaart regelkaart"><div class="mkop"><b>Regelkaart · ${esc(subVan(it.dom,it.sub).naam)}</b><button class="mdicht" onclick="$('#rekenmachine').hidden=true" aria-label="Sluiten">✕</button></div><ul>${REGELKAART[it.sub].map(r=>`<li>${esc(r)}</li>`).join('')}</ul></div>`;
}
function zetRegelkaart(aan){ S.regelkaart=aan; bewaar(); melding(aan?'De regelkaart staat aan bij het oefenen.':'De regelkaart staat uit.'); if(scherm==='account') go('account') }
// ----- docent: vastgelopen, opdrachten, hulpmiddelen -----
function docentExtraHtml(){
  const op=Object.entries(S.opdr||{}); const opd=op.length?`<p class="klein"><b>Opdrachten:</b> ${op.map(([k,v])=>`${v.g} van ${v.n} goed (${datumKort(v.u)})`).join(' · ')}</p>`:'';
  const vast=S.vast&&Object.keys(S.vast).length?`<p class="klein"><b>Vastgelopen op:</b> ${Object.entries(S.vast).map(([n,t])=>`Niveau ${n} (${datumKort(t)})`).join(', ')}</p>`:'';
  const hulp=(S.regelkaart||S.rustig)?`<p class="klein"><b>Hulpmiddelen aan:</b> ${[S.regelkaart?'regelkaart':'',S.rustig?'rustige modus (50% extra tijd bij oefentoetsen)':''].filter(x=>x).join(', ')}</p>`:'';
  const zwak=LDS.filter(l=>l.niv===S.niv&&ldS(l.id).n>0&&ldS(l.id).b<50);
  const per={}; zwak.forEach(l=>{ per[l.dom]=(per[l.dom]||0)+1 });
  const tip=zwak.length?`<p class="klein"><b>Lastige leerdoelen op dit niveau:</b> ${Object.entries(per).map(([k,v])=>`${DOM[k].kort} ${v}`).join(' · ')}.${per.L>=2?' Tip: modelleer hardop hoe je een leesvraag aanpakt (vraag lezen, terugzoeken, aanwijzingen combineren).':''}${per.S>=2?' Tip: herhaal kort de regel of het stappenplan en laat 5 woorden direct toepassen.':''}</p>`:'';
  return tip+opd+vast+hulp;
}
didactiekLabels();

// ===== Opdracht van de docent: een leerdoel, domein of niveau klaarzetten voor de klas, met einddatum =====
// De opdracht komt via de klasinstelling van de server mee (S.klasinst.opdracht). De leerling ziet hem bovenaan
// het dashboard tot en met de einddatum; de voortgang staat in S.opdr (zichtbaar in het leerlingdetail van de docent).
function opdrachtNu(){
  const o=S&&S.klasinst&&S.klasinst.opdracht; if(!o||!o.niv) return null;
  if(o.tot&&vandaag()>o.tot) return null;
  if(o.ld&&!LD[o.ld]) return null;
  return o;
}
const opdrachtSleutel = o => String(o.gemaakt||o.titel);
function opdrachtVoortgang(o){ return (S.opdr||{})[opdrachtSleutel(o)]||{n:0,g:0} }
function opdrachtKaart(){
  const o=opdrachtNu(); if(!o) return '';
  const v=opdrachtVoortgang(o); const klaar=v.n>=o.n;
  return `<div class="kaart opdracht"><span class="eyebrow" style="color:var(--knop)">Opdracht van je docent${o.tot?' · tot en met '+new Date(o.tot+'T12:00').toLocaleDateString('nl-NL',{weekday:'long',day:'numeric',month:'long'}):''}</span>
    <h3 style="margin:6px 0">${esc(o.titel)}</h3><p class="zacht klein">${klaar?`Klaar: ${v.g} van de ${v.n} goed.`:`${Math.min(v.n,o.n)} van de ${o.n} opgaven gemaakt.`}</p>
    <button class="knop ${klaar?'zacht':''}" onclick="startOpdracht()">${klaar?'Nog een keer oefenen':v.n?'Verder met de opdracht':'Start de opdracht'}</button></div>`;
}
function startOpdracht(){
  const o=opdrachtNu(); if(!o) return go('home');
  const modus=o.ld?'ld':o.dom?'domein':'slim';
  startOefen({modus,niv:o.niv,dom:o.dom,ld:o.ld,opdracht:opdrachtSleutel(o),n:o.n});
}
// na elke oefensessie: telt de sessie mee voor de opdracht?
function opdrachtBijwerken(){
  if(!SES||!SES.ctx||!SES.ctx.opdracht) return;
  const k=SES.ctx.opdracht; const oud=(S.opdr||{})[k]||{n:0,g:0};
  S.opdr=Object.assign({},S.opdr||{},{[k]:{n:oud.n+SES.res.length,g:oud.g+SES.res.filter(x=>x).length,u:Date.now()}});
  bewaar();
}

// ===== Schermen voor de leerling =====
// Paginakoppen: geen foto's meer (huisstijl Op Niveau: nachtblauwe banner, geen externe verbinding met een fotodienst).
// foto(k) bestaat nog zodat oude aanroepen blijven werken; de kleur komt uit .foto in huisstijl-app.css.
const foto=()=>'';
const VOET=()=>`<footer class="voettekst"><div class="in"><b>Natuur &amp; Techniek op <span class="o">Niveau</span></b><span>Lichaam, dieren en planten, stoffen, energie, aarde en techniek, adaptief geoefend van groep 3 tot en met klas 3.</span><a href="#" onclick="go('contact');return false">Contact</a><span style="margin-left:auto">© 2026 Op Niveau · Alle rechten voorbehouden${typeof STEM!=='undefined'&&STEM.actief?' · Voorleesstem: ElevenLabs':''}</span>${voetSociaal()}</div></footer>`;
// socialemediaknoppen (src/sociaal.js), niet in de schoolomgeving: daar alleen de app zelf
const voetSociaal=()=>((typeof SCHOOL!=='undefined'&&SCHOOL)||(typeof S!=='undefined'&&S&&S.pilot)||(typeof schoolthema==='function'&&schoolthema()))?'':sociaalKnoppen();

let scherm='welkom', param={};
function go(naam,p={}){
  if(typeof gezinBlok==='function') naam=gezinBlok(naam);   // ouderabonnement verlopen: alleen het pauzescherm
  if(naam!=='quiz') oefenActief=false;
  try{ if(typeof stopVoorlezen==='function') stopVoorlezen() }catch(e){}
  scherm=naam; param=p; document.body.dataset.scherm=naam;
  { const n=(naam==='quiz'&&typeof Q!=='undefined'&&Q&&Q.it)?Q.it.niv:(S&&S.niv)||0; document.body.dataset.fase=!n?'':n<=2?'jong':n<=4?'midden':n<=6?'po':'vo' }   // vormgeving past zich aan het niveau aan
  const f=SCHERMEN[naam]||SCHERMEN.home; $('#app').innerHTML=f(p); menu(); profiel(); window.scrollTo(0,0);
  if(naam==='quiz') naRender();
  try{ toegankelijk($('#app')) }catch(e){}
}
// Toegankelijkheid na elke render: figuren krijgen een tekstalternatief (de teksten en getallen uit de figuur),
// feedback wordt voorgelezen door schermlezers (aria-live), invoervakken en icoonknoppen krijgen een naam.
function figuurLabel(svg){
  if(svg.getAttribute('aria-label')||svg.getAttribute('aria-hidden')==='true') return;
  const t=[...svg.querySelectorAll('text')].map(x=>x.textContent.trim()).filter(Boolean);
  svg.setAttribute('role','img'); svg.setAttribute('aria-label',t.length?'Figuur met de teksten: '+t.slice(0,30).join(', '):'Figuur bij de opgave');
}
function toegankelijk(root){
  if(!root) return;
  $$('.figuur svg, .model svg',root).forEach(figuurLabel);
  const fb=$('#qfb',root); if(fb){ fb.setAttribute('aria-live','polite'); fb.setAttribute('role','status') }
  $$('input:not([aria-label]):not([id^="r"]), select:not([aria-label]), textarea:not([aria-label])',root).forEach(x=>{ if(!x.labels||!x.labels.length) x.setAttribute('aria-label',x.id==='antw'?'Jouw antwoord':x.id==='eenh'?'Eenheid':x.placeholder||'Invulvak') });
  $$('button',root).forEach(b=>{ if(!b.getAttribute('aria-label')&&b.title&&!/[A-Za-z]{3}/.test(b.textContent)) b.setAttribute('aria-label',b.title) });
}
function menu(){
  const m=$('#menu'); if(!m) return;
  if(!S||!S.naam||!S.niv){ m.innerHTML=''; return }
  const items=[['home','Dashboard'],['niveaus','Niveaus'],['planning','Planning'],['fouten','Foutenbank'],['oefentoets','Oefentoets'],['ouders','Ouders'],['account','Account']];
  if(DEV) items.push(['dev','🛠 Ontwikkelaar']);
  m.innerHTML=items.map(([k,t])=>`<button class="${scherm===k||(k==='home'&&scherm==='domein')?'aan':''}" onclick="go('${k}')">${t}</button>`).join('')+
    `<button onclick="go('docentLogin')" style="margin-left:auto">Docent</button>`;
}
function profiel(){
  const p=$('#profiel'); if(!p) return;
  if(!S||!S.naam){ p.innerHTML=`<a class="vpnavlink" href="https://taalenrekenenopniveau.nl/">Voor ouders</a>${['inloggen','docentLogin','gezinKoppel'].includes(scherm)?'':`<a class="knop klein vpinlogknop" href="#inloggen" onclick="vpNaarInloggen();return false">Inloggen</a>`}`; return }
  p.innerHTML=`<span id="syncStatus">${syncLabel()}</span><button class="profiel" onclick="go('account')"><span class="avatar">${esc(S.naam.trim()[0]||'?').toUpperCase()}</span><span>${esc(S.naam.split(' ')[0])}${S.niv?' · Niveau '+S.niv:''}</span></button>`;
}
function melding(t,ms=3500){ const d=document.createElement('div'); d.className='melding'; d.innerHTML=t; document.body.appendChild(d); setTimeout(()=>d.remove(),ms) }
const balk=(b,k)=>`<div class="balk"><i style="width:${Math.max(0,Math.min(100,b))}%;${k?`background:${k}`:''}"></i></div>`;

// ---------- account ----------
function klasSelect(id,gekozen=''){ const opt=k=>`<option ${k===gekozen?'selected':''}>${esc(k)}</option>`;
  return `<select id="${id}"><option value="" disabled ${gekozen?'':'selected'}>Kies…</option><optgroup label="Basisschool">${GROEPEN.map(opt).join('')}</optgroup>${SCHOOLTYPEN.map(t=>`<optgroup label="${t.id}">${KLASSEN.filter(k=>k.endsWith(' '+t.id)).map(opt).join('')}</optgroup>`).join('')}</select>` }
async function nieuwAccount(){
  const naam=$('#wNaam').value.trim().replace(/\s+/g,' '), klas=$('#wKlas').value;
  if(!KLASSEN.includes(klas)){ melding('Kies je groep of klas.'); return }
  if(naam.length<3||!naam.includes(' ')){ melding('Vul je voor- én achternaam in.'); return }
  const inschrijfcode=($('#wCode')&&$('#wCode').value||'').trim();
  if(serverModus()&&inschrijfcode.length<6){ melding('Vul de inschrijfcode in. Die krijg je van je leerkracht of via Contact onderaan de pagina.'); return }
  const btn=$('#wMaak'); btn.disabled=true; btn.textContent='Bezig…';
  S=nieuweStaat(); S.naam=naam; S.klas=klas;
  if(serverModus()){
    try{ const j=await api('nieuw2',{naam,klas,inschrijfcode}); S.id=j.id; S.code=j.code; S.klasinst=j.klasinst; bewaar(false); go('code'); return }
    catch(e){ btn.disabled=false; btn.textContent='Account maken'; melding('Account maken lukte niet: '+esc(e.message)+'. Controleer je internet.'); S=null; return }
  }
  S.id='LOKAAL-'+Math.random().toString(36).slice(2,6).toUpperCase(); bewaar(false); go('instapIntro');
}
// demo: proberen zonder account, er gaat niets naar de server
function demoStart(){ S=nieuweStaat(); Object.assign(S,{id:'DEMO-'+Math.random().toString(36).slice(2,6).toUpperCase(),code:'DEMO',naam:'Demo',klas:'groep 7',demo:true}); bewaar(false); melding('Demo: er gaat niets naar de server. Log als docent in met de code DEMO voor een voorbeeld van het docentendashboard.',7000); go('instapIntro');
}
async function herstelAccount(){
  const id=$('#hId').value.trim().toUpperCase(), code=$('#hCode').value.trim();
  if(!id||code.length!==6){ melding('Vul je leerling-ID en je herstelcode van 6 cijfers in.'); return }
  try{ const j=await api('herstel2',{id,code}); S=Object.assign(nieuweStaat(),migreer(j.staat)); S.id=id; S.code=code; S.klasinst=j.klasinst; bewaar(false); melding('Welkom terug, '+esc(S.naam.split(' ')[0])+'!'); go(S.niv?'home':'instapIntro') }
  catch(e){ melding(esc(e.message)) }
}
function kiesKlas(){ const k=$('#kKlas').value; if(!KLASSEN.includes(k)){ melding('Kies je groep of klas.'); return } S.klas=k; S.klasU=Date.now(); bewaar(); go(S.niv?'home':'instapIntro') }
function uitloggen(){ if(!confirm(S&&S.gezin?'Weet je zeker dat je dit apparaat wilt ontkoppelen? Je voortgang blijft bewaard; met een nieuwe koppelcode van je ouder ga je verder.':'Weet je zeker dat je wilt uitloggen? Schrijf eerst je leerling-ID en herstelcode op.')) return; sync().finally(()=>{ try{localStorage.removeItem(KEY);localStorage.removeItem(KEY+'-reserve');localStorage.removeItem(OUTBOX);localStorage.removeItem(SYNC_KEY)}catch(e){} S=null; go('welkom') }) }

const SCHERMEN = {
// welkom (voorpagina) en inloggen staan in voorpagina.js
code(){
  return `<div class="wrap" style="max-width:560px"><div class="kaart mid"><div class="groot">🔐</div>
   <h2 style="margin-top:0">Bewaar deze gegevens goed</h2><p>Hiermee haal je je voortgang terug op een andere iPad of als de app gewist is. <b>Maak nu een screenshot.</b></p>
   <p class="zacht" style="margin-bottom:2px">Leerling-ID</p><div class="code">${esc(S.id)}</div>
   <p class="zacht" style="margin-bottom:2px">Herstelcode</p><div class="code">${esc(S.code)}</div>
   <p class="zacht" style="font-size:14px">Je vindt ze later ook onder Account. Je docent kan ze ook opzoeken.</p>
   <div class="voet" style="justify-content:center"><button class="knop" onclick="go(S.niv?'home':'instapIntro')">Ik heb een screenshot gemaakt</button></div></div></div>`;
},
instapIntro(){
  const opnieuw=!!S.plaatsing;
  return `<section class="foto paginakop" style="${foto('instap')};border-radius:0;min-height:260px"><div class="wrap" style="width:100%;padding-bottom:0"><span class="eyebrow" style="color:var(--acc)">Instaptoets</span><h1>${opnieuw?'Instaptoets opnieuw maken':'Eerst kijken wat je al kunt'}</h1></div></section>
   <div class="wrap smal"><div class="kaart">
   <p>Deze toets bepaalt op welk niveau je begint. Je krijgt ${INSTAP_N} opgaven uit de zes domeinen: <b>Mens</b>, <b>Dieren en planten</b>, <b>Stoffen</b>, <b>Krachten en energie</b>, <b>Aarde en heelal</b> en <b>Techniek</b>. Je begint op het niveau van je klas. Na elke fout krijg je een opgave van een niveau lager, na twee goede antwoorden achter elkaar een niveau hoger. Zo vinden we precies jouw niveau.</p>
   <ul class="lijst"><li>Het duurt ongeveer 20 minuten.</li><li>Je krijgt tijdens de toets nog geen uitleg. Dat komt daarna, bij het oefenen.</li><li>Kies bij elk antwoord <b>Zeker (!)</b> of <b>Gok (?)</b>. Wees eerlijk: een goed gegokt antwoord telt maar half, zo kom je niet te hoog uit.</li><li>Lees elke vraag en elke tekst rustig. Bij een dictee hoor je het woord met 🔊.</li></ul>
   ${opnieuw?'<p class="zacht">Je huidige niveau wordt vervangen door de uitslag van deze toets. Je oefenvoortgang blijft bewaard.</p>':''}
   <div class="voet"><button class="knop groot" onclick="startInstap()">Start de instaptoets</button></div></div></div>`;
},
home(){
  if(!S.niv) return SCHERMEN.instapIntro();
  const n=S.niv, N=NIVEAUS[n-1]; const totaal=nivB(n);
  const due=fbDue().length, open=fbOpen().length, zf=fbOpen().filter(([k,f])=>f.zf).length;
  const omlaagNu = S.omlaagMelding; if(omlaagNu){ S.omlaagMelding=false; bewaar(false) }
  const domKaart=d=>{ const b=domB(n,d.id), st=domStatus(n,d.id), med=medaille(b), ap=aandachtspunten(n,d.id);
    return `<div class="domkaart" style="--k:${d.k}"><div class="dkkop"><h3>${esc(d.naam)} <span>${b}%</span></h3>${med?`<span class="med" title="${med.n}">${med.e}</span>`:''}</div>
      <div class="dkbody">${donutSvg(b,d.k)}<div><small class="ap">Aandachtspunten</small>${ap.length?`<ul class="aplijst">${ap.map(x=>`<li><button onclick="startOefen({modus:'sub',dom:'${d.id}',sub:'${x.s.id}'})">${esc(x.s.naam)}</button></li>`).join('')}</ul>`:`<p class="zacht klein">${st==='beheerst'?'Dit domein is beheerst.':'Geen: alles staat op zilver.'}</p>`}
      ${st==='check'?'<span class="status check">Klaar voor de check</span>':st==='herkansing'?'<span class="status herk">Terug naar oefenen</span>':''}</div></div>
      <div class="dkvoet"><button class="knop klein" style="background:color-mix(in srgb,${d.k} 70%,#000)" onclick="go('domein',{dom:'${d.id}'})">Bekijk je voortgang</button><button class="knop zacht klein" onclick="startOefen({modus:'domein',dom:'${d.id}'})">Oefen</button></div></div>` };
  const toets = S.diplomas[n] ? `<p>Je hebt de niveautoets van Niveau ${n} gehaald. 🎓</p>` :
    toetsOpen(n) ? `<p>Alle domeinen staan op 80% of hoger. Je mag de niveautoets van Niveau ${n} maken.</p><button class="knop vol" onclick="go('toetsIntro',{niv:${n}})">Start de niveautoets</button>` :
    `<p class="zacht klein">De niveautoets van Niveau ${n} gaat open als alle zes domeinen op 80% staan.</p>${DOMEINEN.map(d=>`<div class="minirij"><span>${d.kort}</span>${balk(domB(n,d.id),d.k)}<b>${domB(n,d.id)}%</b></div>`).join('')}`;
  return `<section class="foto niveaukop" style="${foto('start',1800)}"><div class="in">
     <div><span class="eyebrow">Niveau ${n} · ${esc(N.ref)}</span><h1>${esc(N.titel)}</h1><p>${esc(N.sub)}</p>
     <div class="ladder">${NIVEAUS.map(x=>`<span class="${x.n<n||S.diplomas[x.n]?'af':x.n===n?'nu':''}" title="Niveau ${x.n}">${S.diplomas[x.n]?'✓':x.n}</span>`).join('')}</div></div>
     <button class="knop groot" onclick="startOefen({modus:'slim'})">Verder oefenen</button></div></section>
   <div class="wrap">
   ${omlaagNu?`<div class="kaart melden"><b>We zijn een niveau teruggegaan.</b> De laatste opgaven op Niveau ${n+1} gingen nog lastig. Op Niveau ${n} maak je de basis eerst sterker. Haal de niveautoets van Niveau ${n} en je gaat weer omhoog.</div>`:''}
   ${opdrachtKaart()}
   ${natuurKaart()}
   <div class="gotdash">
    <aside class="kaart totaal"><h3 class="kaartkop">Totaaloverzicht</h3>
      ${ringenSvg(DOMEINEN.map(d=>({b:domB(n,d.id),k:d.k})),totaal+'%')}
      <div class="legenda">${DOMEINEN.map(d=>`<span><i style="background:${d.k}"></i>${d.kort} ${domB(n,d.id)}%</span>`).join('')}</div>
      <div class="cijfers"><div><span class="getal">${S.aantal||0}</span><small>opgaven</small></div><div><span class="getal">${Object.keys(S.diplomas).length}</span><small>toetsen gehaald</small></div><div><span class="getal">${Math.round((S.tijd||0)/60)}</span><small>minuten</small></div></div>
    </aside>
    <div class="domgrid">${DOMEINEN.map(domKaart).join('')}</div>
    <aside class="rechterkol">
      ${weekKaart()}
      <div class="kaart"><h3 class="kaartkop">Verder werken</h3>
        <button class="verder" onclick="startOefen({modus:'slim'})"><b>Slim oefenen</b><small>10 opgaven, precies op wat je nodig hebt</small><span>›</span></button>
        <button class="verder" onclick="startFit()"><b>Natuurflits · 2 minuten</b><small>Korte vragen uit alle domeinen, vlot en foutloos${S.fit?` · record ${S.fit.best}`:''}</small><span>›</span></button>
        ${due?`<button class="verder rood" onclick="startOefen({modus:'fouten'})"><b>Herhaal je fouten (${due})</b><small>${zf?zf+' keer "Zeker én fout": die eerst':'Ze komen terug tot je ze 2× goed hebt'}</small><span>›</span></button>`:''}
      </div>
      ${planningKaart()}
      <div class="kaart"><h3 class="kaartkop">Jouw niveautoets</h3>${toets}</div>
      <div class="kaart"><h3 class="kaartkop">Foutenbank</h3><p class="klein" style="margin:0 0 10px">${open?`${open} onderdelen staan nog open${zf?`, waarvan ${zf} "Zeker én fout"`:''}.`:'Je foutenbank is leeg. Netjes!'}</p><button class="knop zacht klein vol" onclick="go('fouten')">Bekijk foutenbank</button></div>
      <div class="kaart"><h3 class="kaartkop">Badges</h3><div class="badges">${BADGES.map(b=>`<span class="${S.badges.includes(b.id)?'':'nee'}" title="${esc(b.naam+': '+b.uit)}">${b.e}</span>`).join('')}</div></div>
    </aside></div></div>${VOET()}`;
},
domein(p){
  const d=DOM[p.dom]; const n=p.niv||S.niv; const subs=SUBDOMEINEN[p.dom]; const b=domB(n,p.dom);
  const todo=subs.map(s=>{ const lds=ldsVan(n,p.dom,s.id); if(!lds.length) return '';
    return `<div class="todo ${p.sub===s.id?'uit':''}"><h4>${esc(s.naam)} <span>${subB(n,p.dom,s.id)}%</span></h4>${typeof kerndoelenVan==='function'&&kerndoelenVan(p.dom,s.id,n).length?`<p class="zacht klein kdregel">Kerndoel${kerndoelenVan(p.dom,s.id,n).length>1?'en':''}: ${kerndoelenVan(p.dom,s.id,n).map(([c,t])=>`<span title="${esc(t)}">${esc(c.replace('-',' '))} ${esc(t)}</span>`).join(' · ')}</p>`:''}${introVan(p.dom,s.id,n)?`<button class="knop zacht klein introknop" onclick="introLeesOpnieuw('${p.dom}','${s.id}',${n})">📖 Lees de uitleg</button>`:''}${lds.map(l=>{ const x=ldS(l.id); const fase=x.tr===0?'Nog niet gestart':x.b>=DREMPEL?'Beheerst':['','Fase 1 · voorbeeld','Fase 2 · invulsom','Fase 3 · zelf doen'][x.tr];
      return `<button class="todoitem" onclick="startOefen({modus:'ld',ld:'${l.id}',niv:${n}})"><span class="vink ${x.b>=DREMPEL?'ja':x.n?'half':''}">${x.b>=DREMPEL?'✓':''}</span><span><b>${esc(l.naam)}</b><small>${fase}${x.n?` · ${Math.round(x.b)}%`:''}${x.hd?` · 📅 herhalen ${wanneerTekst(x.hd)}`:''}</small></span>${S.fb[l.id]&&!S.fb[l.id].opgelost?'<em title="In je foutenbank">!</em>':''}</button>` }).join('')}</div>` }).join('');
  const nivKeuze=`<div class="nivkeuze">${NIVEAUS.map(x=>`<button class="${x.n===n?'aan':''}" ${x.n>S.niv?'disabled':''} onclick="go('domein',{dom:'${p.dom}',niv:${x.n}})">${x.n}</button>`).join('')}</div>`;
  return `<section class="foto paginakop" style="${foto(p.dom)};border-radius:0;min-height:230px"><div class="wrap" style="width:100%;padding-bottom:0"><button class="terug" onclick="go('home')">← Dashboard</button><span class="eyebrow" style="color:${d.k};display:block;margin-top:10px">Niveau ${n} · ${b}%</span><h1>${esc(d.naam)}</h1></div></section>
   <div class="wrap"><div class="domlayout">
    <div class="kaart wielkaart"><div class="wielkop"><h3 class="kaartkop">Jouw voortgang per onderdeel</h3>${nivKeuze}</div>${wielSvg(p.dom,n)}
      <div class="wiellegenda"><span><i style="background:${d.k}"></i>beheerst (80%+)</span><span><i style="background:${d.k};opacity:.62"></i>op weg (50%+)</span><span><i style="background:${d.k};opacity:.32"></i>gestart</span><span><i style="background:var(--ring-leeg)"></i>nog niet gestart</span></div>
      <p class="zacht klein mid">Binnen is Niveau 1, buiten Niveau 12. Tik op een vakje om dat onderdeel en niveau te bekijken.</p>
      <div class="voet" style="justify-content:center"><button class="knop" style="background:color-mix(in srgb,${d.k} 70%,#000)" onclick="startOefen({modus:'domein',dom:'${p.dom}',niv:${n}})">Oefen ${esc(d.naam.toLowerCase())}${n!==S.niv?' (Niveau '+n+')':''}</button></div></div>
    <aside class="kaart todokaart"><h3 class="kaartkop">To do · Niveau ${n}</h3>${todo||'<p class="zacht">Geen onderdelen op dit niveau.</p>'}</aside>
   </div></div>${VOET()}`;
},
niveaus(){
  return `<section class="foto paginakop" style="${foto('niveaus')};border-radius:0;min-height:210px"><div class="wrap" style="width:100%;padding-bottom:0"><span class="eyebrow" style="color:var(--acc)">Jouw route</span><h1>Niveau 1 tot en met 12</h1></div></section>
   <div class="wrap"><div class="levels">${NIVEAUS.map(x=>{ const dicht=x.n>S.niv; const b=dicht?0:nivB(x.n); const dip=S.diplomas[x.n];
    return `<div class="levelkaart ${dicht?'dicht':''}"><div class="boven"><span>Niveau ${x.n} · ${esc(x.ref)}</span><span>${dip?'🎓':x.n===S.niv?'📍':dicht?'🔒':''}</span></div><h3>${esc(x.titel)}</h3><p>${esc(x.sub)}</p>
     ${dicht?'':`${DOMEINEN.map(d=>`<div class="minirij"><span>${d.kort}</span>${balk(domB(x.n,d.id),d.k)}<b>${domB(x.n,d.id)}%</b></div>`).join('')}`}
     <div class="onder">${dicht?'<span class="zacht">Haal eerst de toets van het niveau ervoor</span>':`<button class="knop zacht klein" onclick="startOefen({modus:'slim',niv:${x.n}})">Oefen dit niveau</button>`}${dip?`<span class="zacht">${dip.score}%</span>`:''}</div></div>` }).join('')}</div>
   <p class="zacht" style="margin-top:20px">Niveau 1 tot en met 8 horen bij groep 3 tot en met 8: daar ontdek je je lichaam, dieren en planten, stoffen, energie, de aarde en techniek. Niveau 9 tot en met 12 horen bij klas 1 tot en met 3: dezelfde domeinen, dieper en met modellen. Jouw doel: Niveau ${doelNiveau(S.klas)}.</p></div>${VOET()}`;
},
fouten(){
  const open=fbOpen().sort((a,b)=>(b[1].zf-a[1].zf)||(b[1].t-a[1].t));
  const opgelost=Object.entries(S.fb).filter(([k,f])=>f.opgelost&&LD[k]).length;
  return `<section class="foto paginakop" style="${foto('fouten')};border-radius:0;min-height:210px"><div class="wrap" style="width:100%;padding-bottom:0"><span class="eyebrow" style="color:var(--acc)">Foutenbank</span><h1>Fouten zijn er om van te leren</h1></div></section>
   <div class="wrap smal"><div class="kaart">
   <p>Elke fout komt hier terug, met een andere opgave van dezelfde soort. Na <b>2 keer achter elkaar goed</b> is hij opgelost. Bij <b>Zeker én fout</b> (je dacht dat je het wist) moet het 3 keer goed. ${opgelost?`Je hebt al ${opgelost} fouten opgelost.`:''}</p>
   ${open.length?`<div class="voet" style="justify-content:flex-start"><button class="knop" onclick="startOefen({modus:'fouten'})">Herhaal nu (${Math.min(10,open.length)})</button></div>`:''}
   ${open.map(([k,f])=>{ const l=LD[k]; return `<div class="rij"><span class="fbicoon ${f.zf?'zf':''}">${f.zf?'!':'?'}</span><div style="flex:1"><b>${esc(l.naam)}</b><br><small class="zacht">Niveau ${l.niv} · ${DOM[l.dom].naam} · jouw antwoord: ${esc(f.gegeven||'–')} · goed: ${esc(f.juist||'–')} · ${f.rij||0}/${f.nodig} keer goed · terug ${wanneerTekst(f.dueT||Date.now())}</small></div><button class="knop zacht klein" onclick="startOefen({modus:'ld',ld:'${k}',niv:${l.niv}})">Oefen</button></div>` }).join('')||'<p class="zacht">Er staan geen open fouten in je foutenbank.</p>'}
   </div></div>${VOET()}`;
},
klasKiezen(){
  return `<div class="wrap" style="max-width:560px"><div class="kaart"><span class="eyebrow" style="color:var(--knop)">Nieuw in Natuur & Techniek op Niveau</span><h2 style="margin-top:6px">In welke groep of klas zit je?</h2>
   <p>Natuur & Techniek op Niveau loopt van groep 3 tot en met klas 3. Kies je groep of klas. Je voortgang blijft gewoon bewaard.</p>${klasSelect('kKlas',S.klas)}
   <div class="voet"><button class="knop vol" onclick="kiesKlas()">Opslaan</button></div></div></div>`;
},
account(){
  return `<div class="wrap smal"><h1>Account</h1><div class="kaart">
   ${S.gezin?`<p><b>${esc(S.naam)}</b> · ${esc(S.klas)} · thuis met ouderaccount</p>
   <p class="klein zacht">Naam en groep past je ouder aan in <a href="${esc(GEZIN.portaal)}" target="_blank" rel="noopener">het ouderportaal</a>.${S.toegang&&S.toegang.tot?' Abonnement loopt tot '+datumKort(S.toegang.tot)+'.':''}</p>`:
   `<p><b>${esc(S.naam)}</b> · ${esc(S.klas)} · <a href="#" onclick="go('klasKiezen');return false">groep of klas wijzigen</a></p>
   <p class="zacht" style="margin-bottom:2px">Leerling-ID</p><div class="code">${esc(S.id||'–')}</div>
   <p class="zacht" style="margin-bottom:2px">Herstelcode</p><div class="code">${esc(S.code||'–')}</div>`}
   <p>${syncLabel()}</p>${syncStatus==='fout'&&syncFout?`<p class="klein zacht">Reden: ${esc(syncFout)}</p>`:''}
   <div class="voet" style="justify-content:flex-start"><button class="knop zacht" onclick="sync().then(()=>{ go('account'); if(syncStatus==='fout') melding('Opslaan lukte niet: '+esc(syncFout),9000) })">Nu opslaan</button><button class="knop zacht" onclick="zetRustig(!S.rustig)">${S.rustig?'Rustige modus uitzetten':'Rustige modus aanzetten'}</button><button class="knop zacht" onclick="zetRegelkaart(!S.regelkaart)">${S.regelkaart?'Regelkaart uitzetten':'Regelkaart als hulpmiddel'}</button><button class="knop zacht" onclick="go('instapIntro')">Instaptoets opnieuw</button><button class="knop zacht" onclick="document.body.classList.toggle('th-nacht');S.th=document.body.classList.contains('th-nacht')?'nacht':'';bewaar(false)">Donker thema</button><button class="knop rand" onclick="uitloggen()">Uitloggen</button></div></div>${installLink()}</div>`;
},
quiz(){ return quizHtml() },
uitslag(p){ return p.html },
};

// ===================================================================
// Oefensessies, instaptoets en taaltoets (één quizscherm)
// ===================================================================
let SES=null;
function startOefen(ctx){
  ctx=Object.assign({niv:ctx.niv||S.niv},ctx);
  const titel = ctx.opdracht?'Opdracht van je docent': ctx.modus==='fouten'?'Herhaal je fouten': ctx.modus==='herhaal'?'Herhaalmomenten': ctx.modus==='ld'?LD[ctx.ld].naam : ctx.modus==='sub'?subVan(ctx.dom,ctx.sub).naam : ctx.modus==='domein'?DOM[ctx.dom].naam : 'Slim oefenen';
  SES={soort:'oefen',ctx,titel,n:ctx.modus==='fouten'?Math.min(10,Math.max(1,fbOpen().length)):ctx.modus==='herhaal'?Math.min(10,Math.max(1,herhaalNu())):ctx.n||10,i:0,res:[],recent:[],start:{b:DOMEINEN.map(d=>domB(ctx.niv,d.id)),ld:{}}};
  volgendeItem();
}
function volgendeItem(){
  if(SES.i>=SES.n) return eindeSessie();
  let it;
  if(SES.soort==='oefen'){ if(SES.noodrem){ const ld=SES.noodrem; SES.noodrem=null; it=succesItem(SES.ctx,ld) }
    if(!it) it=volgende(Object.assign({},SES.ctx,{recent:SES.recent})); if(!it) return eindeSessie() }
  else if(SES.soort==='instap') it=SES.blok[SES.bi];
  else it=SES.items[SES.i];
  toonItem(it);
}
function toonItem(it){ if(typeof introNodig==='function'&&introNodig(it)) return toonIntro(it); Q={it,keuze:null,klaar:false,start:Date.now()}; oefenActief=true; go('quiz') }
function quizHtml(){
  const it=Q.it, ld=LD[it.ld], d=DOM[it.dom];
  const dots = `<div class="voortgang">${Array.from({length:SES.n},(_,i)=>`<i class="${i<SES.res.length?(SES.res[i]?'g':'f'):i===SES.i?'nu':''}"></i>`).join('')}</div>`;
  const label = it.bron==='spiegel'?'Spiegelvraag · zelfde regel, andere opgave':it.bron==='succes'?'Even iets wat je al goed kunt':it.bron==='herhaal'?'Uit je foutenbank':it.bron==='onderhoud'?'Herhaalmoment · haal op wat je al kon':TREDE_LABEL[it.vorm];
  const fase = SES.soort==='oefen'&&it.bron!=='spiegel'&&it.bron!=='succes'&&it.bron!=='herhaal'&&it.bron!=='onderhoud'?(it.trede===1?'Fase 1':it.trede===2?'Fase 2':'Fase 3'):'';
  const tk = regelkaartKnop(it);
  const knoppen = (it.vorm==='faded1'||it.vorm==='v3') ? `<button class="knop" id="kCheck" onclick="indienen(null)">Controleer</button>`
     : `<button class="knop zekerknop" onclick="indienen(true)" title="Ik weet het zeker"><b>!</b> Zeker</button><button class="knop gokknop" onclick="indienen(false)" title="Ik gok"><b>?</b> Gok</button>`;
  return `<div class="wrap" id="qz"><div class="top"><button class="terug" onclick="stopSessie()">← Stoppen</button><h1>${esc(SES.titel)}</h1>${SES.soort==='instap'?`<span class="chip">Niveau ${it.niv}</span>`:''}${SES.soort==='toets'?`<span class="chip">Vraag ${SES.i+1} van ${SES.n}</span>`:''}</div>${dots}
   <div class="kaart" style="--k:${d.k}"><div class="qkop"><span class="eyebrow" style="color:${d.k}">${esc(d.naam)} · ${esc(subVan(it.dom,it.sub).naam)}</span><span class="zacht klein">${esc(label)}${fase?' · '+fase:''}</span><button class="rmknop" onclick="voorlezen()" title="Lees de opgave voor">🔊 Lees voor</button>${tk}</div>
   <div id="qbody">${modelSteun(it)}${itemHtml(it)}</div>
   <div id="modelpaneel" class="modelpaneel" hidden></div>
   <div id="qfb"></div>
   <div class="voet" id="qknoppen">${knoppen}</div></div></div><div id="rekenmachine" hidden></div>`;
}
function naRender(){
  if(Q&&!Q.t0) Q.t0=Date.now();
  try{ woordenMarkeren($('#qbody')) }catch(e){}
  if(Q.it.dictee&&!Q.dicteeGehad){ Q.dicteeGehad=true; setTimeout(spreekDictee,400) }
  const a=$('#antw'); if(a&&!('ontouchstart' in window)) a.focus();
  $$('#qbody input').forEach(x=>x.addEventListener('keydown',e=>{ if(e.key==='Enter'){ e.preventDefault(); enterGedrukt() } }));
  if(Q.it.vorm==='v3') $('#kCheck').textContent='Verder';
  if(!rendertGoed()) return opgaveOverslaan(); _overslaan=0;
}
// Vangnet: rendert een opgave niet goed (lege kolom, onzichtbare knoppen, NaN in de tekst),
// dan krijgt de leerling een vervangende opgave in plaats van vast te lopen.
let _overslaan=0;
function rendertGoed(){
  try{ const it=Q.it, b=$('#qbody'); if(!b) return false;
    const zicht=e=>!!e&&e.getClientRects().length>0&&e.offsetWidth>0&&e.offsetHeight>0;
    if(/undefined|NaN|\[object Object\]/.test(b.textContent)) return false;
    if(it.vorm==='tik'){ const k=$$('#qbody .tikwoord'); return k.length===it.tik.woorden.length&&k.every(zicht) }
    if(it.vorm==='koppel'){ const k=$$('#qbody .kp'); return k.length===2*it.paren.length&&k.every(zicht) }
    if(it.vorm==='mc'||it.vorm==='faded1'){ const o=$$('#qbody .optie'); return o.length>=2&&o.every(zicht) }
    if(it.vorm==='open'||it.vorm==='faded2'){ const i=$$('#qbody input'); return !i.length||i.some(zicht) }
    return true }catch(e){ return true }
}
function opgaveOverslaan(){
  const it=Q.it; _overslaan++;
  try{ if(typeof SJ!=='undefined'&&SJ.blok&&!SJ.blok.includes(it.ld+'|'+it.vorm)) SJ.blok.push(it.ld+'|'+it.vorm) }catch(e){}
  try{ event({t:'item',sj:it.ld+'|'+it.vorm,ld:it.ld,vorm:it.vorm,niv:it.niv,skip:true,render:false}) }catch(e){}
  if(_overslaan>5){ _overslaan=0; melding('Deze opgave kon niet worden getoond. Probeer het zo nog eens.'); return go('home') }
  if(SES.soort==='oefen') return setTimeout(volgendeItem,0);
  // instap of toets: vervang door een opgave van hetzelfde niveau (liefst hetzelfde domein), open of meerkeuze
  const zelfde=LDS.filter(l=>l.niv===it.niv&&l.id!==it.ld&&l.dom===it.dom), kand=zelfde.length?zelfde:LDS.filter(l=>l.niv===it.niv&&l.id!==it.ld);
  let nieuw=null; for(const l of shuffle(kand)){ try{ nieuw=maakItem(l.id,{trede:3,vorm:l.antw?'open':'mc',bron:it.bron}); break }catch(e){} }
  if(!nieuw){ melding('Deze opgave kon niet worden getoond.'); return go('home') }
  if(SES.soort==='instap') SES.blok[SES.bi]=nieuw; else if(SES.items) SES.items[SES.i]=nieuw;
  setTimeout(()=>toonItem(nieuw),0);
}
// Enter is geen keuze: de leerling kiest zelf Zeker of Gok (anders klopt "Zeker én fout" niet)
function enterGedrukt(){
  if(!Q||Q.klaar) return; if(Q.it.vorm==='faded1'||Q.it.vorm==='v3') return indienen(null);
  const k=$$('.zekerknop,.gokknop'); k.forEach(b=>{ b.classList.toggle('pols',false); void b.offsetWidth; b.classList.add('pols') }); if(k[0]) k[0].focus();
  melding('Kies <b>! Zeker</b> of <b>? Gok</b>.',2500);
}
function stopSessie(){
  if(SES&&SES.soort==='toets'&&!confirm('Wil je stoppen met de toets? Je antwoorden tellen dan niet.')) return;
  if(SES&&SES.soort==='instap'&&!confirm('Wil je stoppen met de instaptoets? Je kunt hem later opnieuw starten.')) return;
  try{ if(Q&&!Q.klaar&&Q.it&&Q.t0&&Date.now()-Q.t0>15000) itemEvent(Q.it,{},true) }catch(e){}   // gestopt midden in een opgave = overgeslagen
  bewaar(); go(S.niv?'home':'instapIntro');
}

function indienen(zeker){
  if(!Q||Q.klaar) return;
  const it=Q.it;
  if(it.vorm==='v3') return v3Stap();
  if(!heeftAntwoord()){ melding('Vul eerst je antwoord in.'); return }
  Q.klaar=true; const res=nakijk(); res.zeker=zeker; Q.res=res;
  if(Q.hint){ res.metHint=true; res.zeker1=Q.hint.zeker }
  // Hintladder (oefenen, open vraag): bij de eerste fout eerst een hint en nog één poging, pas daarna de uitwerking.
  if(!res.goed&&!Q.hint&&hintMogelijk(it)) return toonHint(it,res);
  $$('#qbody input,#qbody select,#qbody textarea').forEach(x=>x.disabled=true);
  if(it.vorm==='sab'&&res.goed) S.sabGoed=(S.sabGoed||0)+1;
  if(!Q.hint) try{ itemEvent(it,res) }catch(e){}
  if(SES.soort==='instap') return instapAntwoord(res);
  if(SES.soort==='toets'){ SES.res.push(res.goed); SES.antw.push({it,res}); SES.i++; return volgendeItem() }
  // oefenen: verwerken + feedback
  onthoudBegin(it); verwerk(it,res);
  if(it.bron!=='spiegel'){ SES.res.push(res.goed); SES.recent.push(it.ld) }
  toonFeedback(it,res);
}
// ---------- hintladder ----------
// Stap 1: een hint (de denkfout die bij het antwoord past, of de eerste stap van de uitwerking zonder uitkomst) en nog één
// poging. Stap 2 (weer fout): de gewone feedback met model en uitwerking. Goed na een hint telt als invulsom en de
// opgave komt terug in de foutenbank. De itemanalyse gebruikt alleen de eerste poging.
function hintMogelijk(it){ const ld=LD[it.ld]; return SES&&SES.soort==='oefen'&&it.vorm==='open'&&it.trede===3&&it.bron!=='spiegel'&&!!ld.stappen }
function hintTekst(it,res){
  const ld=LD[it.ld];
  if(res.fb&&res.mis&&res.mis!=='eenheid') return `<p><b>Je antwoord past bij een bekende denkfout.</b> ${res.fb}</p>`;
  if(res.fb) return `<p>${res.fb}</p>`;
  let st=[]; try{ st=ld.stappen(it.v) }catch(e){}
  const eerste=st.find(x=>x&&x[0]); if(!eerste) return '';
  return `<p><b>Hint · begin zo:</b> ${String(eerste[0]).replace(/\{\?\}/,'…')}</p>`;
}
function toonHint(it,res){
  try{ itemEvent(it,res) }catch(e){}
  Q.hint={zeker:res.zeker,gegeven:res.gegeven}; Q.klaar=false;
  const h=hintTekst(it,res)||'<p>Lees de vraag nog eens rustig. Welke regel hoort hierbij?</p>';
  $('#qfb').innerHTML=`<div class="fb hint" role="status"><b>Nog niet goed. Probeer het nog één keer.</b>${h}</div>`;
  const a=$('#antw'); if(a){ a.value=''; a.focus() }
  try{ woordenMarkeren($('#qfb')) }catch(e){}
}
function toonFeedback(it,res){
  const fb=$('#qfb'), kn=$('#qknoppen');
  if(res.goed){
    const extra = res.metHint?'Goed! Met de hint lukte het. Deze opgave komt later nog eens terug, dan zonder hint.': it.bron==='spiegel'?'Het kwartje is gevallen. 👍': it.vorm==='faded1'?'Precies. Nu ga je het zelf proberen.': res.zeker===false?'Goed! Je gokte, maar het klopte. Volgende keer durf je vast "Zeker".':it.niv<=4?['Goed zo! ⭐','Knap gedaan! 🌟','Top, helemaal goed! ⭐'][Math.floor(Math.random()*3)]:'Goed!';
    fb.innerHTML=`<div class="fb goed"><b>${extra}</b>${res.fb&&(it.vorm==='sab'||Q.spelling)?`<p>${res.fb}</p>`:''}${LD[it.ld].goedUitleg&&!['sab','koppel','volgorde'].includes(it.vorm)?`<p class="klein">${LD[it.ld].goedUitleg(it.v)}</p>`:''}${herhaalInfo(it,res)}${uitwerkingHtml(it)?`<details><summary>Bekijk de uitwerking</summary>${uitwerkingHtml(it)}</details>`:''}</div>`;
    kn.innerHTML=`<button class="knop" onclick="naVraag()">Volgende →</button>`;
  } else {
    const zf=res.zeker===true&&it.bron!=='spiegel'?`<p class="zf">Je was zeker, maar het was fout. Juist deze vraag komt extra vaak terug.</p>`:'';
    fb.innerHTML=`<div class="fb fout"><b>Nog niet goed.</b>${res.fb?`<p>${res.fb}</p>`:''}${!['sab','faded1','koppel','volgorde'].includes(it.vorm)&&res.juist?`<p>Het goede antwoord is <b>${esc(res.juist)}</b>.</p>`:''}${LD[it.ld].goedUitleg&&!['sab','koppel','volgorde'].includes(it.vorm)?`<p>${LD[it.ld].goedUitleg(it.v)}</p>`:''}${zf}${herhaalInfo(it,res)}</div>
      <div class="anders"><span class="eyebrow" style="color:var(--knop)">Andere uitleg</span>${andersHtml(it)}${uitwerkingHtml(it)?`<details ${it.vorm==='faded1'?'':'open'}><summary>Uitwerking stap voor stap</summary>${uitwerkingHtml(it)}</details>`:''}</div>`;
    const spiegel = it.bron!=='spiegel' && it.vorm!=='faded1';
    kn.innerHTML = spiegel?`<button class="knop" onclick="naarSpiegel()">Probeer een spiegelvraag →</button>`:`<button class="knop" onclick="naVraag()">Volgende →</button>`;
    if(it.bron==='spiegel'){   // frustratie-noodrem: niet nog een keer dezelfde stap, eerst weer succes
      const f=S.fb[it.ld]; if(SES.soort==='oefen') SES.noodrem=it.ld;
      fb.insertAdjacentHTML('beforeend',`<p class="noodrem">Deze is nog even lastig, en dat is helemaal normaal. ${f&&f.geparkeerd?'We parkeren hem: over 2 dagen komt hij terug in je foutenbank.':'Je oefent dit onderdeel later nog eens.'} Nu eerst iets wat je al goed kunt.</p>`) }
  }
  try{ meldKnop(it,res) }catch(e){}
  try{ woordenMarkeren(fb) }catch(e){}
  fb.scrollIntoView({behavior:'smooth',block:'nearest'});
}
function naarSpiegel(){ const vorig=Q.it; const sp=spiegelVan(vorig); Q={it:sp,keuze:null,klaar:false,vorigeFout:vorig.key}; go('quiz') }
function naVraag(){
  SES.i=SES.res.length;
  if(checkVastgelopen()) melding('Dit gaat nog lastig. Bij een paar onderdelen krijg je weer eerst een uitgewerkt voorbeeld.',5000);
  if(checkNiveauOmlaag()){ S.omlaagMelding=true; bewaar(); melding('We gaan een niveau terug om de basis sterker te maken.',5000); return go('home') }
  volgendeItem();
}
function eindeSessie(){
  oefenActief=false; planSync(800,true); try{ opdrachtBijwerken() }catch(e){} const g=SES.res.filter(x=>x).length, n=SES.res.length; const niv=SES.ctx.niv;
  const nu=DOMEINEN.map(d=>domB(niv,d.id));
  const rijen=DOMEINEN.map((d,i)=>{ const v=SES.start.b[i], w=nu[i]; return w!==v?`<div class="minirij"><span>${d.kort}</span>${balk(w,d.k)}<b>${w}%</b><small class="${w>v?'plus':'min'}">${w>v?'+':''}${w-v}</small></div>`:'' }).join('');
  const open=toetsOpen(S.niv);
  go('uitslag',{html:`<div class="wrap smal"><div class="kaart mid"><div class="groot">${g/n>=.8?'🚀':g/n>=.5?'💪':'🧠'}</div><h2 style="margin-top:0">${g} van de ${n} goed</h2>
    <p class="zacht">${g/n>=.8?'Sterk gewerkt!':g/n>=.5?'Goed bezig. De fouten komen later terug in je foutenbank.':'Lastige ronde. Juist hiervan leer je het meest: je fouten komen terug met uitleg.'}</p>
    ${rijen?`<div style="text-align:left;margin:18px 0">${rijen}</div>`:''}
    ${ditKunJeNuHtml()}
    ${open?`<div class="kaart melden"><b>Alle domeinen staan op 80% of meer.</b> Je mag de niveautoets van Niveau ${S.niv} maken.</div>`:''}
    <div class="voet" style="justify-content:center"><button class="knop zacht" onclick="go('home')">Naar dashboard</button>${open?`<button class="knop" onclick="go('toetsIntro',{niv:${S.niv}})">Naar de niveautoets</button>`:`<button class="knop" onclick="startOefen(SES.ctx)">Nog een ronde</button>`}</div></div></div>`});
}

// ---------- drie antwoorden vergelijken ----------
function v3Stap(){
  const it=Q.it; Q.v3fase=(Q.v3fase||0)+1;
  if(Q.v3fase===1){
    if(($('#eigen').value||'').trim().length<5){ Q.v3fase=0; melding('Schrijf eerst kort je eigen aanpak op.'); return }
    $('#eigen').disabled=true; const a=[it.v3.goed,it.v3.bijna,it.v3.fout];
    $('#v3deel2').hidden=false; $('#v3deel2').innerHTML=`<label class="label">Stap 2 · Beoordeel deze drie antwoorden</label>${it.v3volg.map((k,j)=>`<div class="v3ant"><p>${a[k]}</p><div class="segment" data-j="${j}">${['Goed','Bijna goed','Fout'].map((t,x)=>`<button onclick="kiesV3(${j},${x})" data-x="${x}">${t}</button>`).join('')}</div></div>`).join('')}`;
    $('#kCheck').textContent='Controleer'; return;
  }
  if(Q.v3fase===2){
    Q.v3k=Q.v3k||{}; if(Object.keys(Q.v3k).length<3){ Q.v3fase=1; melding('Beoordeel alle drie de antwoorden.'); return }
    const goed=it.v3volg.every((k,j)=>Q.v3k[j]===k);
    $$('.segment').forEach(s=>{ const j=+s.dataset.j; $$('button',s).forEach(b=>{ const x=+b.dataset.x; if(x===it.v3volg[j]) b.classList.add('goed'); else if(x===Q.v3k[j]) b.classList.add('fout'); b.disabled=true }) });
    Q.v3goed=goed;
    $('#qfb').innerHTML=`<div class="fb ${goed?'goed':'fout'}"><b>${goed?'Je hebt alle drie goed beoordeeld.':'Niet alle beoordelingen kloppen. Kijk naar de groene vakjes.'}</b><p><b>Kijkwijzer</b></p><ul>${it.v3.kijkwijzer.map(k=>`<li>${k}</li>`).join('')}</ul></div>
      <label class="label">Stap 3 · Vergelijk met jouw aanpak. Hoe was die?</label><div class="segment" id="zelf">${['Goed','Bijna goed','Nog niet goed'].map((t,x)=>`<button onclick="Q.zelf=${x};$$('#zelf button').forEach((b,i)=>b.classList.toggle('kies',i===${x}))">${t}</button>`).join('')}</div>`;
    $('#kCheck').textContent='Afronden'; return;
  }
  if(Q.zelf==null){ Q.v3fase=2; melding('Kies hoe jouw eigen aanpak was.'); return }
  Q.klaar=true; const res={goed:Q.v3goed,zeker:null,gegeven:'Eigen aanpak: '+['goed','bijna','nog niet'][Q.zelf]+' · '+($('#eigen').value||'').slice(0,120),juist:'',mis:''};
  try{ itemEvent(it,res) }catch(e){}
  if(SES.soort==='toets'){ SES.res.push(res.goed); SES.antw.push({it,res}); SES.i++; return volgendeItem() }
  onthoudBegin(it); verwerk(it,res); SES.res.push(res.goed); SES.recent.push(it.ld);
  $('#qknoppen').innerHTML=`<button class="knop" onclick="naVraag()">Volgende →</button>`;
}
function kiesV3(j,x){ Q.v3k=Q.v3k||{}; Q.v3k[j]=x; $$(`.segment[data-j="${j}"] button`).forEach(b=>b.classList.toggle('kies',+b.dataset.x===x)) }

// ---------- opstart ----------
function start(){
  laad();
  if(S&&S.th==='nacht') document.body.classList.add('th-nacht');
  if(S&&S.rustig) document.body.classList.add('rustig');
  if(location.hash==='#docent') return go('docentLogin');
  if(GEZIN_KOPPEL&&GEZIN.url) return go('gezinKoppel');
  if(location.hash==='#installeren') return go('installeren');
  if(!S||!S.naam) return go(location.hash==='#inloggen'?'inloggen':'welkom');
  if(!KLASSEN.includes(S.klas)) return go('klasKiezen');
  if(!S.niv) return go('instapIntro');
  go('home'); planSync(1500); setTimeout(()=>{ try{ haalSjablonen() }catch(e){} },2500);
}

// Rustige modus (dyslexie, prikkelgevoelig): meer ruimte, rustiger beeld, geen bewegingen, 50% extra tijd bij oefentoetsen.
function zetRustig(aan){ S.rustig=aan; bewaar(false); document.body.classList.toggle('rustig',aan); melding(aan?'Rustige modus staat aan.':'Rustige modus staat uit.'); if(scherm==='account') go('account') }

// ===== Uitleg vooraf: een korte introductie per onderwerp =====
// Begint een leerling aan een onderdeel (bijvoorbeeld "Planten") in een nieuwe leeftijdsband (groep 3-4, 5-6, 7-8 of klas 1-3),
// dan ziet hij eerst een korte uitleg: waar gaat het over, en welke woorden zijn belangrijk. Daarna begint het oefenen.
// De teksten staan per domein in src/inhoud/n8y-*.js (INTRO). De uitleg is ook altijd terug te lezen via de domeinpagina.
// Hoogstens één uitleg per oefenronde; de rest komt in een volgende ronde. Op Niveau 1-2 (groep 3-4) leest de app de uitleg vanzelf voor, als voorlezen aan staat.
function introVan(dom,sub,niv){ const x=INTRO[dom+'.'+sub]; if(!x) return null; for(let b=band(niv);b>=1;b--) if(x[b]) return x[b]; return null }
const introSleutel=(dom,sub,niv)=>dom+'.'+sub+'.'+band(niv);
function introNodig(it){
  if(!it||!SES||SES.soort!=='oefen'||['herhaal','spiegel','onderhoud'].includes(it.bron)) return false;
  if(SES.introGehad) return false;   // hoogstens één uitleg per oefenronde, anders wordt het lezen in plaats van oefenen
  return !!introVan(it.dom,it.sub,it.niv)&&!((S.intro||{})[introSleutel(it.dom,it.sub,it.niv)]);
}
let INTRO_IT=null;
function toonIntro(it){ INTRO_IT=it; SES.introGehad=true; go('intro',{dom:it.dom,sub:it.sub,niv:it.niv}); introVoorlezen(it.niv) }
function introVoorlezen(niv){ if(niv<=2&&typeof autoLezen==='function'&&autoLezen()) setTimeout(()=>{ try{ if(!bezigMetVoorlezen()) voorlezen() }catch(e){} },400) }
function introKlaar(){
  const p=param||{}; S.intro=S.intro||{}; S.intro[introSleutel(p.dom,p.sub,p.niv)]=Date.now(); bewaar(false);
  const it=INTRO_IT; INTRO_IT=null; if(it) toonItem(it); else go('domein',{dom:p.dom,niv:p.niv});
}
function introTerug(){ const p=param||{}; if(INTRO_IT){ INTRO_IT=null; stopSessie() } else go('domein',{dom:p.dom,niv:p.niv}) }
function introLeesOpnieuw(dom,sub,niv){ INTRO_IT=null; go('intro',{dom,sub,niv,lezen:true}); introVoorlezen(niv) }
SCHERMEN.intro=function(p){
  const d=DOM[p.dom], s=subVan(p.dom,p.sub), x=introVan(p.dom,p.sub,p.niv); if(!x) return SCHERMEN.home();
  const oefenen=!!INTRO_IT;
  return `<div class="wrap smal" id="introScherm"><div class="top"><button class="terug" onclick="introTerug()">← ${oefenen?'Stoppen':'Terug'}</button><h1>${esc(s.naam)}</h1></div>
   <div class="kaart introkaart" style="--k:${d.k}"><div class="qkop"><span class="eyebrow" style="color:${d.k}">${esc(d.naam)} · uitleg vooraf</span><span class="zacht klein">${esc(BANDNAAM[band(p.niv)])}</span><button class="rmknop" onclick="voorlezen()" title="Lees de uitleg voor">🔊 Lees voor</button></div>
   <div id="qbody"><h2>Waar gaat het over?</h2>${x.tekst.map(t=>`<p>${esc(t)}</p>`).join('')}
   ${x.woorden.length?`<h3>Belangrijke woorden</h3><ul class="introwoorden">${x.woorden.map(([w,u])=>`<li><b>${esc(w)}</b>: ${esc(u)}</li>`).join('')}</ul>`:''}</div>
   <div class="voet">${oefenen?'<button class="knop groot" onclick="introKlaar()">Begin met oefenen</button>':`<button class="knop" onclick="introKlaar()">Klaar</button><button class="knop zacht" onclick="startOefen({modus:'sub',dom:'${p.dom}',sub:'${p.sub}',niv:${p.niv}})">Oefen dit onderdeel</button>`}</div></div></div>${VOET()}`;
};

// ===== Thuis met ouderaccount (ouderabonnement) =====
// De ouder maakt in het ouderportaal een koppelcode. Op het apparaat van het kind vult het kind (of de ouder) die code in,
// of opent de link …/?koppel=ABCD-EFGH. Daarna slaat de app de voortgang op in de ouderomgeving (Supabase, EU) in plaats
// van in de Google Sheet. Het kind heeft geen e-mailadres of wachtwoord nodig.
// GEZIN.url = de ouderomgeving (Supabase-project Op Niveau, EU). Leeg maken = in de app niets meer van te zien.
// Natuur & Techniek is nog niet gelanceerd: standaard staat de ouderomgeving uit (url leeg). Bij de lancering hier het
// Supabase-adres invullen. Tests zetten window.GEZIN_URL.
const GEZIN = { url:(typeof window!=='undefined'&&window.GEZIN_URL)||'', portaal:'https://taalenrekenenopniveau.nl/account.html' };
const GEZIN_APP = 'natuur';
const gezinUrl = ()=>GEZIN.url?GEZIN.url.replace(/\/$/,'')+'/functions/v1/app?app='+GEZIN_APP:'';
const GEZIN_KOPPEL = (()=>{ try{ return (new URLSearchParams(location.search).get('koppel')||'').toUpperCase().replace(/[^A-Z0-9-]/g,'').slice(0,12) }catch(e){ return '' } })();
// Mag dit kind nu oefenen? De server stuurt bij elke opslag mee tot wanneer het abonnement loopt (inclusief coulance).
function gezinToegang(){ if(!S||!S.gezin) return true; const t=S.toegang; if(!t) return true; return t.ok!==false&&(!t.tot||Date.now()<t.tot) }
function gezinBlok(naam){ return S&&S.gezin&&!gezinToegang()&&!['gezinGesloten','account','welkom','inloggen','gezinKoppel','docentLogin'].includes(naam)?'gezinGesloten':naam }
// na elke opslag: de server meldt de stand van het abonnement
function gezinStand(t){ if(!S||!S.gezin||!t) return; const was=gezinToegang(); S.toegang={ok:!!t.ok,tot:t.tot||0,status:t.status||''}; try{ localStorage.setItem(KEY,JSON.stringify(S)) }catch(e){}
  if(was&&!gezinToegang()&&scherm!=='quiz') go('gezinGesloten'); else if(!was&&gezinToegang()&&scherm==='gezinGesloten') go(S.niv?'home':'instapIntro') }
async function gezinStart(){
  const code=$('#gzCode').value.trim();
  if(code.replace(/[^A-Za-z0-9]/g,'').length!==8){ melding('Een koppelcode heeft 8 tekens, bijvoorbeeld ABCD-EFGH.'); return }
  if(S&&S.id&&!S.gezin&&!S.demo&&!confirm('Op dit apparaat staat al een account van '+S.naam+'. Dat wordt vervangen door het account van je ouder. Doorgaan?')) return;
  const btn=$('#gzStart'); btn.disabled=true; btn.textContent='Bezig…';
  try{ const url=gezinUrl(), j=await api('koppel',{code},url);
    S=j.staat?Object.assign(nieuweStaat(),migreer(j.staat)):nieuweStaat();
    Object.assign(S,{id:j.id,code:j.code,naam:j.naam,klas:j.klas,srv:url,gezin:true,toegang:j.toegang?{ok:!!j.toegang.ok,tot:j.toegang.tot||0}:null});
    try{ localStorage.removeItem(SYNC_KEY); localStorage.removeItem(OUTBOX) }catch(e){}
    bewaar(false); try{ history.replaceState(null,'',location.pathname) }catch(e){}
    melding((j.staat?'Welkom terug, ':'Welkom, ')+esc(j.naam)+'!'); go(S.niv?'home':'instapIntro'); planSync(1500,true);
  }catch(e){ btn.disabled=false; btn.textContent='Koppelen'; melding(esc(e.message),6000) }
}
Object.assign(SCHERMEN,{
gezinKoppel(){
  return `<div class="wrap" style="max-width:600px"><div class="kaart">
   <span class="eyebrow" style="color:var(--knop)">Thuis met ouderaccount</span><h2 style="margin-top:6px">Koppel dit apparaat</h2>
   <p>Je ouder of verzorger maakt in het ouderportaal een koppelcode voor jou. Vul die hier in.</p>
   <label class="label">Koppelcode</label><input type="text" id="gzCode" autocapitalize="characters" autocomplete="off" placeholder="ABCD-EFGH" maxlength="12" value="${esc(GEZIN_KOPPEL)}">
   <div class="voet"><button class="knop vol" id="gzStart" onclick="gezinStart()">Koppelen</button></div>
   <p class="klein zacht">Nog geen code? Je ouder maakt die op <a href="${esc(GEZIN.portaal)}" target="_blank" rel="noopener">het ouderportaal</a>. Een code werkt één keer en 15 minuten lang.</p></div>
   <p class="mid"><a href="#" onclick="go('inloggen');return false">Terug</a></p></div>${VOET()}`;
},
gezinGesloten(){
  const st=(S&&S.toegang&&S.toegang.status)||'';
  return `<div class="wrap" style="max-width:600px"><div class="kaart mid"><div class="groot">⏸️</div>
   <h2 style="margin-top:0">Even pauze</h2>
   <p>${st==='opgezegd'||st==='beeindigd'?'Het abonnement is gestopt.':'Het abonnement loopt op dit moment niet.'} Je voortgang is veilig bewaard. Vraag je ouder of verzorger om in het ouderportaal te kijken.</p>
   <div class="voet" style="justify-content:center"><button class="knop" onclick="sync().then(()=>{ if(gezinToegang()) go(S.niv?'home':'instapIntro'); else melding('Het abonnement loopt nog niet weer.') })">Opnieuw proberen</button>
   <a class="knop zacht" href="${esc(GEZIN.portaal)}" target="_blank" rel="noopener">Ouderportaal</a></div></div></div>${VOET()}`;
},
});

// © 2026 Op Niveau · De app installeren: op de iPad (Safari: Zet op beginscherm), Chromebook, Android en computer.
// Zelfde bestand in Rekenen op Niveau en Taal op Niveau. Geen tracking: alleen een vlag op het apparaat.
const INST={prompt:null,klaar:false};
const INST_APP=(document.querySelector('meta[name="apple-mobile-web-app-title"]')||{}).content||document.title;
window.addEventListener('beforeinstallprompt',e=>{ e.preventDefault(); INST.prompt=e; if(typeof scherm!=='undefined'&&scherm==='installeren') go('installeren') });
window.addEventListener('appinstalled',()=>{ INST.prompt=null; INST.klaar=true; if(typeof scherm!=='undefined'&&scherm==='installeren') go('installeren') });
// Geopend vanuit de Google Play-app (Trusted Web Activity start met ?bron=play): onthouden op dit apparaat,
// zodat de app daar geen betaalscherm toont (Google Play staat betalen buiten Play om niet toe).
(function(){ try{ const b=new URLSearchParams(location.search).get('bron'); if(b==='play') localStorage.setItem('opniveau-bron','play'); if(b==='web') localStorage.removeItem('opniveau-bron') }catch(e){} })();
function inStoreApp(){ try{ return localStorage.getItem('opniveau-bron')==='play'||/^android-app:\/\//.test(document.referrer) }catch(e){ return false } }
function alsApp(){ return INST.klaar||inStoreApp()||navigator.standalone===true||(window.matchMedia&&matchMedia('(display-mode: standalone)').matches) }
function apparaat(){
  const ua=navigator.userAgent||'';
  const ios=/iPad|iPhone|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1);   // iPadOS doet zich voor als Mac
  if(ios) return /CriOS|FxiOS|EdgiOS|OPiOS/.test(ua)?'ios-ander':'ios';
  if(/CrOS/.test(ua)) return 'chromebook';
  if(/Android/.test(ua)) return 'android';
  return 'computer';
}
async function installeerNu(){
  if(!INST.prompt) return go('installeren');
  INST.prompt.prompt(); const k=await INST.prompt.userChoice.catch(()=>({})); INST.prompt=null;
  if(k&&k.outcome==='accepted'){ INST.klaar=true; melding(INST_APP+' staat nu bij je apps.') }
  go('installeren');
}
// korte link voor het welkomstscherm, het pilotscherm en Account (niet tonen als de app al geïnstalleerd is)
function installLink(){
  if(alsApp()) return '';
  const a=apparaat(), w=a==='ios'||a==='ios-ander'?'op je iPad of iPhone':a==='chromebook'?'op je Chromebook':a==='android'?'op je tablet of telefoon':'op je apparaat';
  return `<p class="zacht mid klein" style="margin-top:22px">📲 <a href="#" onclick="go('installeren');return false">Zet ${esc(INST_APP)} als app ${w}</a></p>`;
}
const INST_DEEL=`<svg viewBox="0 0 24 24" width="22" height="22" aria-label="deel-icoon" style="vertical-align:-5px"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5" fill="none" stroke="#0a84ff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 11H6v9h12v-9h-2" fill="none" stroke="#0a84ff" stroke-width="2" stroke-linejoin="round"/></svg>`;
const INST_PLUS=`<svg viewBox="0 0 24 24" width="22" height="22" aria-label="plus-icoon" style="vertical-align:-5px"><rect x="3.5" y="3.5" width="17" height="17" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 8v8M8 12h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
const INST_STAPPEN={
  ios:['iPad of iPhone (Safari)',[
    `Open deze pagina in <b>Safari</b>.`,
    `Tik op het deel-icoon ${INST_DEEL} (op de iPad rechtsboven, op de iPhone onderin). Zie je het niet? Tik dan eerst op de drie puntjes ⋯ naast het adres.`,
    `Scroll omlaag en kies <b>Zet op beginscherm</b> ${INST_PLUS}.`,
    `Laat de naam staan en tik op <b>Voeg toe</b>. Het icoon van ${'{APP}'} staat nu tussen je apps en opent zonder adresbalk.`]],
  'ios-ander':['iPad of iPhone (Chrome, Edge of Firefox)',[
    `Tik op het deel-icoon ${INST_DEEL} in de adresbalk of in het menu.`,
    `Kies <b>Zet op beginscherm</b> ${INST_PLUS}. Staat het er niet tussen? Open de pagina dan in <b>Safari</b> en volg de stappen voor Safari.`,
    `Tik op <b>Voeg toe</b>.`]],
  chromebook:['Chromebook',[
    `Klik rechts in de adresbalk op het installeer-icoon (een scherm met een pijltje), of open het menu ⋮ en kies <b>Casten, opslaan en delen › Pagina installeren</b> (soms heet het <b>App installeren</b>).`,
    `Klik op <b>Installeren</b>. ${'{APP}'} staat nu in je lijst met apps en kun je vastzetten op de plank.`,
    `Lukt het niet? Op een Chromebook van school kan de beheerder installeren hebben uitgezet. Je kunt de app gewoon in Chrome gebruiken.`]],
  android:['Android-tablet of telefoon',[
    `Open deze pagina in <b>Chrome</b>.`,
    `Tik op het menu ⋮ rechtsboven en kies <b>App installeren</b> of <b>Toevoegen aan startscherm</b>.`,
    `Tik op <b>Installeren</b>. ${'{APP}'} staat nu tussen je apps.`]],
  computer:['Computer (Chrome of Edge)',[
    `Klik rechts in de adresbalk op het installeer-icoon, of open het menu en kies <b>App installeren</b> (Edge: <b>Apps › Deze site als app installeren</b>).`,
    `Klik op <b>Installeren</b>. Op een Mac met Safari: kies <b>Archief › Voeg toe aan Dock</b>.`]],
};
function instKaart(k,open){
  const [titel,stappen]=INST_STAPPEN[k];
  const lijst=`<ol class="inststappen">${stappen.map(s=>`<li>${s.split('{APP}').join(esc(INST_APP))}</li>`).join('')}</ol>`;
  return open?`<div class="kaart"><h2 style="margin-top:0">${titel}</h2>${lijst}</div>`:`<details class="kaart"><summary><b>${titel}</b></summary>${lijst}</details>`;
}
SCHERMEN.installeren=function(){
  const a=apparaat(), terug=S&&S.naam?'account':(typeof SCHOOL!=='undefined'&&SCHOOL?'pilotWelkom':'welkom');
  const kop=alsApp()?`<div class="kaart"><h2 style="margin-top:0">✓ ${esc(INST_APP)} staat als app op dit apparaat</h2><p style="margin:0">Je kunt hem openen via het icoon tussen je apps. Je voortgang blijft gewoon bewaard.</p></div>`
    :INST.prompt?`<div class="kaart mid"><h2 style="margin-top:0">Installeren met één klik</h2><p>Dit apparaat kan ${esc(INST_APP)} direct installeren.</p><div class="voet" style="justify-content:center"><button class="knop" onclick="installeerNu()">Installeer ${esc(INST_APP)}</button></div></div>`
    :instKaart(a,true);
  const rest=Object.keys(INST_STAPPEN).filter(k=>k!==a||alsApp()||INST.prompt);
  return `<div class="wrap smal"><div class="top"><button class="terug" onclick="go('${terug}')">← Terug</button><h1>Als app gebruiken</h1></div>
   <p class="zacht">Je hebt geen App Store of Play Store nodig. Zet ${esc(INST_APP)} op je beginscherm: dan opent hij met één tik, zonder adresbalk, en werkt hij ook als het internet even weg is.</p>
   ${kop}<h3 style="margin:22px 0 8px">Ander apparaat?</h3>${rest.map(k=>instKaart(k,false)).join('')}
   <p class="zacht klein" style="margin-top:18px"><b>Let op bij de iPad:</b> de app op je beginscherm heeft een eigen geheugen, los van Safari. Open de app na het installeren en log één keer in met je inlogcode van school, of met je leerling-ID en herstelcode. Je voortgang staat op de server en komt dan terug.</p></div>${VOET()}`;
};

// ===== Groep 3 t/m 6 (niveau 1–4): eerst tikken, dan zelf schrijven; voorlezen op niveau 1–2 =====
// Opbouw per leerdoel:  'tik'   – de eerste opgaven zijn meerkeuze (grote tegels om op te tikken), als het leerdoel dat heeft
//                       'typen' – daarna zelf schrijven (open vraag)
// Op niveau 1–2 wordt de opdracht vanzelf voorgelezen (uit te zetten). Bij leesopgaven (domein Lezen) niet: daar is het lezen
// zelf de oefening. Bij een dictee hoort de leerling het woord, en ziet hij het niet.
function invoerStap(ld){
  if(!ld||ld.niv>4||typeof S==='undefined'||!S||!S.ld) return 'typen';
  const x=S.ld[ld.id]||{n:0,b:0};
  if(x.n<3) return 'tik';
  return 'typen';
}
const autoLezen = () => !!(S&&S.autoLees!==false);
function zetAutoLezen(aan){ S.autoLees=aan; bewaar(false); const b=$('#autoLeesKnop'); if(b){ b.textContent=aan?'🔊 Voorlezen: aan':'🔈 Voorlezen: uit'; b.classList.toggle('aan',aan) } if(!aan) try{ stopVoorlezen() }catch(e){} }

const _naRenderJong=naRender;
naRender=function(){
  _naRenderJong();
  try{
    const it=Q&&Q.it; if(!it||it.niv>4) return;
    { const k=$('.qkop'); if(k&&!$('#tempoKnop')) k.insertAdjacentHTML('beforeend',`<button class="rmknop ${leesLangzaam()?'aan':''}" id="tempoKnop" onclick="zetLeesLangzaam(!leesLangzaam())" title="Voorlezen nog langzamer of gewoon">${leesLangzaam()?'🐢 Langzaam':'🐇 Gewoon tempo'}</button>`); }
    const kop=$('.qkop'); if(kop&&!$('#autoLeesKnop')&&it.niv<=2) kop.insertAdjacentHTML('beforeend',`<button class="rmknop ${autoLezen()?'aan':''}" id="autoLeesKnop" onclick="zetAutoLezen(!autoLezen())">${autoLezen()?'🔊 Voorlezen: aan':'🔈 Voorlezen: uit'}</button>`);
    // niveau 1–2: de opdracht wordt vanzelf voorgelezen, behalve bij lezen (dan leest het kind zelf) en bij een dictee
    if(it.niv<=2&&autoLezen()&&it.dom!=='L'&&!it.dictee){ stopVoorlezen(); setTimeout(()=>{ try{ if(!bezigMetVoorlezen()) voorlezen() }catch(e){} },350) }
  }catch(e){ console.warn(e) }
};

// ===== Automatische kwaliteitscontrole van opgaven (itemanalyse per opgavesjabloon) =====
// Een opgavesjabloon = leerdoel + vraagvorm (bv. "V4.terugrekenen|mc"). Na elke opgave stuurt de app
// een klein event naar de Sheet: goed/fout, Zeker/Gok, tijd, overgeslagen, en of de leerling sterk is.
// Code.gs telt alles op en zet sjablonen die slecht werken op "Geblokkeerd" (bv. bijna iedereen fout,
// vaak overgeslagen, of sterke leerlingen maken hem vaker fout dan zwakke). De app haalt die lijst op
// en biedt geblokkeerde sjablonen niet meer aan; sjablonen die goed werken krijgen vaker een beurt.
const SJ_KEY='ntniveau-sjablonen';
let SJ=(()=>{ try{ const x=JSON.parse(localStorage.getItem(SJ_KEY)||'null'); if(x&&x.blok) return x }catch(e){} return {blok:[],sterk:[],t:0} })();
const sjKey = (ld,vorm) => ld+'|'+vorm;
const sjGeblokkeerd = k => (SJ.blok.includes(k)&&!VRIJGEGEVEN.includes(k))||UITGEZET.includes(k);
// welke vormen mag maakItem kiezen? geblokkeerde eruit (behalve als er dan niets overblijft), sterke dubbel
function sjabloonFilter(ld,vs){
  const ok=vs.filter(v=>!sjGeblokkeerd(sjKey(ld.id,v))); const l=ok.length?ok:vs;
  return l.concat(l.filter(v=>SJ.sterk.includes(sjKey(ld.id,v))));
}
async function haalSjablonen(){
  if(!serverModus()||demoModus) return;
  if(Date.now()-(SJ.t||0)<6*36e5) return;          // hooguit eens per 6 uur
  try{ const j=await api('sjablonen',S&&S.gezin?{id:S.id,code:S.code}:{}); SJ={blok:j.blok||[],sterk:j.sterk||[],t:Date.now()}; localStorage.setItem(SJ_KEY,JSON.stringify(SJ)) }catch(e){ /* offline: laatste lijst blijft gelden */ }
}
// is de leerling sterk op dit onderdeel? (voor de discriminatie: maken sterke leerlingen hem vaker goed?)
const leerlingSterk = it => !!S&&(it.niv<(S.niv||1)||domB(it.niv,it.dom)>=DREMPEL);
function itemEvent(it,res,skip=false){
  if(!it||!S||['spiegel','herhaal','succes'].includes(it.bron)) return;   // gekozen op zwakte of sterkte: geen eerlijke meting
  const sec=Math.round((Date.now()-(Q&&Q.t0||Date.now()))/1000);
  event({t:'item',sj:sjKey(it.ld,it.vorm),ld:it.ld,vorm:it.vorm,niv:it.niv,soort:SES?SES.soort:'',goed:skip?null:!!res.goed,zeker:skip?null:res.zeker,skip:!!skip,sec:Math.min(sec,1800),sterk:leerlingSterk(it)});
}

// ===== Twijfelvragen: melden, uitzetten en vervangen (zie KWALITEIT.md, punt 5) =====
// 1. Onder de feedback staat "Klopt deze vraag niet?". Een melding gaat als event mee met de gewone opslag.
// 2. De server zet een vraag automatisch uit als twee of meer kinderen hem melden, en een opgavesjabloon als de
//    cijfers slecht zijn (bijna iedereen fout, vaak overgeslagen, sterke leerlingen fout). De app haalt die lijst op.
// 3. Elke maand komt er een rapport (kwaliteit/rapporten/ in de repo rekentrainer). Claude kijkt elke twijfelvraag na,
//    vervangt hem door een betere en zet hem tot die tijd hieronder vast uit.
// Sleutels: 'leerdoel|vorm' (een hele opgavesjabloon) of 'vq:…' (één vraag, zie vraagCode).
const UITGEZET = [
];
// door de maandcontrole nagekeken en in orde bevonden: niet meer automatisch uitzetten
const VRIJGEGEVEN = [
];
// vaste code per vraag: vraagtekst + goed antwoord (de vraagtekst alleen is vaak gelijk, bv. "Welke zin is goed?")
function vraagCode(it){
  const goed=it&&it.opties?((it.opties.find(o=>o.goed)||{}).t||''):(it&&it.antw!=null?it.antw:'');
  const t=String((it&&it.vraag||'')+'|'+goed).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim().toLowerCase();
  let h=2166136261; for(let i=0;i<t.length;i++){ h^=t.charCodeAt(i); h=Math.imul(h,16777619) }
  return 'vq:'+(h>>>0).toString(36);
}
const GEMELD_KEY=SJ_KEY+'-gemeld';
let GEMELD=(()=>{ try{ return JSON.parse(localStorage.getItem(GEMELD_KEY)||'[]') }catch(e){ return [] } })();
function vraagUit(it){ const c=vraagCode(it); return !VRIJGEGEVEN.includes(c)&&(UITGEZET.includes(c)||SJ.blok.includes(c)||GEMELD.includes(c)) }
// maakItem: een uitgezette vraag niet tonen, maar een andere uit hetzelfde leerdoel
if(typeof maakItem==='function'){
  const maakItemOrigineel=maakItem;
  maakItem=function(ldId,opt={}){
    let it=maakItemOrigineel(ldId,opt);
    for(let i=1;i<=12&&vraagUit(it);i++) it=maakItemOrigineel(ldId,Object.assign({},opt,{seed:(opt.seed||it.seed||1)+i*7919}));
    return it;
  };
}
let MELD=null;
const MELD_REDENEN=[['antwoord','Het goede antwoord klopt niet'],['meer','Er zijn meer goede antwoorden'],['onduidelijk','De vraag is onduidelijk'],['taal','Er staat een taalfout in']];
function meldKnop(it,res){
  MELD=null; const fb=$('#qfb');
  if(!fb||!it||!S||!S.id||S.demo||demoModus||!serverModus()) return;
  MELD={it,res};
  fb.insertAdjacentHTML('beforeend',`<div id="meldVak" style="margin-top:10px"><button type="button" class="knop zacht klein" onclick="meldOpen()">Klopt deze vraag niet?</button></div>`);
}
function meldOpen(){
  const vak=$('#meldVak'); if(!vak||!MELD) return;
  vak.innerHTML=`<div class="kaart" style="padding:14px"><b>Wat klopt er niet?</b>
    ${MELD_REDENEN.map(([k,t],i)=>`<label style="display:block;margin-top:8px"><input type="radio" name="meldReden" value="${k}"${i?'':' checked'}> ${t}</label>`).join('')}
    <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="knop klein" onclick="meldStuur()">Versturen</button><button type="button" class="knop zacht klein" onclick="meldDicht()">Annuleren</button></div></div>`;
}
function meldDicht(){ const vak=$('#meldVak'); if(vak) vak.innerHTML=`<button type="button" class="knop zacht klein" onclick="meldOpen()">Klopt deze vraag niet?</button>` }
const meldTekst=(s,n)=>String(s==null?'':s).replace(/<svg[\s\S]*?<\/svg>/g,'[figuur]').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim().slice(0,n);
function meldStuur(){
  if(!MELD) return; const {it,res}=MELD; const r=document.querySelector('input[name="meldReden"]:checked');
  const vc=vraagCode(it);
  event({t:'melding',vc,sj:sjKey(it.ld,it.vorm),ld:it.ld,vorm:it.vorm,niv:it.niv,reden:r?r.value:'antwoord',
    vraag:meldTekst(it.vraag,400),opties:it.opties?it.opties.map(o=>meldTekst(o.t,80)).join(' | ').slice(0,400):'',
    juist:meldTekst(res&&res.juist,120),gegeven:meldTekst(res&&res.gegeven,120),goed:!!(res&&res.goed)});
  if(!GEMELD.includes(vc)){ GEMELD.push(vc); try{ localStorage.setItem(GEMELD_KEY,JSON.stringify(GEMELD.slice(-200))) }catch(e){} }
  MELD=null; const vak=$('#meldVak'); if(vak) vak.innerHTML=`<p class="zacht klein">Dank je! We kijken deze vraag na. Jij krijgt hem niet meer.</p>`;
}

// ===== Gespreide herhaling, zichtbaar voor de leerling =====
// Een beheerst leerdoel komt terug na 2 dagen, 1 week, 2 weken, 1 maand en 2 maanden (uitbreidende intervallen).
// Goed bij een herhaalmoment: de volgende herhaling schuift verder op. Fout: terug naar 2 dagen (en de foutenbank in).
// De leerling ziet in een planning wat er vandaag, morgen en later terugkomt, en waarom.
const HERHAAL_DAGEN = [2,7,14,30,60];
const DAG = 864e5;
function onderhoudBij(it,res,x){
  if(it.trede!==3||it.bron==='spiegel'||it.bron==='instap') return;
  const nu=Date.now();
  if(it.bron==='onderhoud'){ x.h=res.goed?Math.min((x.h||0)+1,HERHAAL_DAGEN.length-1):0; x.hd=nu+HERHAAL_DAGEN[x.h]*DAG; x.hk=(x.hk||0)+1; return }
  if(x.b>=DREMPEL&&!x.hd){ x.h=0; x.hd=nu+HERHAAL_DAGEN[0]*DAG }
}
const onderhoudDue = () => Object.entries(S.ld).filter(([k,x])=>LD[k]&&x.hd&&x.hd<=Date.now()&&!(S.fb[k]&&!S.fb[k].opgelost)).sort((a,b)=>a[1].hd-b[1].hd);
const herhaalNu = () => fbDue().length+onderhoudDue().length;
// alle geplande herhalingen: foutenbank + onderhoud
function herhaalPlanning(){
  const nu=Date.now(), p=[];
  fbOpen().forEach(([k,f])=>p.push({k,soort:'fout',t:f.dueT||nu,f}));
  Object.entries(S.ld).forEach(([k,x])=>{ if(LD[k]&&x.hd&&!(S.fb[k]&&!S.fb[k].opgelost)) p.push({k,soort:'onderhoud',t:x.hd,x}) });
  return p.sort((a,b)=>a.t-b.t);
}
const dagStart = t => { const d=new Date(t); d.setHours(0,0,0,0); return d.getTime() };
const dagenTot = t => Math.round((dagStart(t)-dagStart(Date.now()))/DAG);
function wanneerTekst(t){
  const d=dagenTot(t);
  if(d<=0) return 'vandaag'; if(d===1) return 'morgen';
  if(d<7) return 'op '+new Date(t).toLocaleDateString('nl-NL',{weekday:'long'});
  return 'over '+d+' dagen ('+new Date(t).toLocaleDateString('nl-NL',{day:'numeric',month:'short'})+')';
}
function intervalLadder(h){ return `<span class="hladder" title="Herhaalstap ${h+1} van ${HERHAAL_DAGEN.length}">${HERHAAL_DAGEN.map((d,i)=>`<i class="${i<h?'af':i===h?'nu':''}">${d<7?d+'d':d<30?(d/7)+'w':(d/30)+'m'}</i>`).join('')}</span>` }
// regel onder de feedback: wanneer komt dit terug?
function herhaalInfo(it,res){
  if(SES&&SES.soort!=='oefen') return '';
  if(it.bron==='onderhoud'){ const x=ldS(it.ld);
    return `<p class="hinfo">📅 ${res.goed?`Goed onthouden! Volgende herhaling ${wanneerTekst(x.hd)}.`:`Weggezakt. Dat is normaal. Hij staat in je foutenbank en komt ${wanneerTekst(x.hd)} weer als herhaalmoment.`} ${intervalLadder(x.h||0)}</p>` }
  const f=S.fb[it.ld]; if(!f) return '';
  if(it.bron==='herhaal'&&f.opgelost) return `<p class="hinfo">🎉 Opgelost uit je foutenbank. ${ldS(it.ld).hd?`Hij komt ${wanneerTekst(ldS(it.ld).hd)} nog terug als herhaalmoment.`:''}</p>`;
  if(!f.opgelost&&!res.goed&&f.geparkeerd&&it.bron==='spiegel') return '';   // de noodremtekst staat al in de feedback
  if(!f.opgelost&&!res.goed) return `<p class="hinfo">📅 Deze komt terug in je foutenbank: nog in deze of de volgende ronde, daarna na 1 en 3 dagen.</p>`;
  if(it.bron==='herhaal'&&res.goed) return `<p class="hinfo">📅 ${f.rij}/${f.nodig} keer goed. Volgende keer: ${wanneerTekst(f.dueT)}.</p>`;
  return '';
}
function planningKaart(){
  const p=herhaalPlanning(); const v=p.filter(x=>dagenTot(x.t)<=0).length, m=p.filter(x=>dagenTot(x.t)===1).length, w=p.filter(x=>dagenTot(x.t)>1&&dagenTot(x.t)<7).length;
  return `<div class="kaart"><h3 class="kaartkop">Herhaalplanning</h3>
    <div class="hteller"><div><b>${v}</b><small>vandaag</small></div><div><b>${m}</b><small>morgen</small></div><div><b>${w}</b><small>deze week</small></div></div>
    ${p.length?'':'<p class="klein zacht">Nog niets gepland. Beheers je een onderdeel (80%), dan komt het na 2 dagen terug.</p>'}
    <div class="voet" style="margin-top:8px">${v?`<button class="knop klein" onclick="startOefen({modus:'herhaal'})">Herhaal nu (${Math.min(10,v)})</button>`:''}<button class="knop zacht klein" onclick="go('planning')">Bekijk planning</button></div></div>`;
}
SCHERMEN.planning=()=>{
  const p=herhaalPlanning(); const v=p.filter(x=>dagenTot(x.t)<=0).length;
  const dagen=Array.from({length:14},(_,i)=>{ const t=dagStart(Date.now())+i*DAG; const n=p.filter(x=>Math.max(0,dagenTot(x.t))===i).length;
    return `<div class="hdag ${i===0?'nu':''}"><small>${i===0?'vandaag':new Date(t).toLocaleDateString('nl-NL',{weekday:'short'})}</small><b>${new Date(t).getDate()}</b><span style="height:${n?Math.min(48,10+n*7):0}px" title="${n} herhalingen">${n||''}</span></div>` }).join('');
  const groep=(titel,f)=>{ const l=p.filter(x=>f(dagenTot(x.t))); if(!l.length) return '';
    return `<h3 class="kaartkop" style="margin-top:18px">${titel} <span class="zacht">(${l.length})</span></h3>${l.map(x=>{ const ld=LD[x.k];
      const info=x.soort==='fout'?`<span class="hsoort fout">Foutenbank</span> nog ${x.f.nodig-(x.f.rij||0)}× goed nodig`:`<span class="hsoort">Onderhoud</span> ${intervalLadder(x.x.h||0)}`;
      return `<div class="rij"><span class="hbol" style="background:${DOM[ld.dom].k}"></span><div style="flex:1"><b>${esc(ld.naam)}</b><br><small class="zacht">Niveau ${ld.niv} · ${esc(DOM[ld.dom].naam)} · ${wanneerTekst(x.t)}</small><div class="klein">${info}</div></div></div>` }).join('')}` };
  return `<section class="foto paginakop" style="${foto('fouten')};border-radius:0;min-height:210px"><div class="wrap" style="width:100%;padding-bottom:0"><span class="eyebrow" style="color:var(--acc)">Herhaalplanning</span><h1>Op tijd herhalen = langer onthouden</h1></div></section>
   <div class="wrap smal"><div class="kaart">
   <p>Wat je net geleerd hebt, zak je na een paar dagen weer weg. Daarom komt elk onderdeel dat je beheerst <b>op vaste momenten terug</b>. Heb je het goed, dan duurt het steeds langer tot de volgende keer:</p>
   <p class="mid">${intervalLadder(-1).replace('hladder','hladder groot')}</p>
   <p class="klein zacht">2 dagen → 1 week → 2 weken → 1 maand → 2 maanden. Is het weggezakt, dan begin je weer bij 2 dagen. Fouten uit je foutenbank komen sneller terug: dezelfde of volgende ronde, dan na 1 en 3 dagen.</p>
   <div class="hstrip">${dagen}</div>
   ${v?`<div class="voet" style="justify-content:flex-start"><button class="knop" onclick="startOefen({modus:'herhaal'})">Herhaal nu (${Math.min(10,v)})</button></div>`:''}
   ${groep('Vandaag',d=>d<=0)}${groep('Morgen',d=>d===1)}${groep('Deze week',d=>d>1&&d<7)}${groep('Later',d=>d>=7)}
   ${p.length?'':'<p class="zacht">Er staat nog niets gepland. Oefen een onderdeel tot je het beheerst: dan verschijnt het hier.</p>'}
   </div></div>${VOET()}`;
};

// ===== Motivatie: weekdoel, oefenreeks over dagen en "dit kun je nu" na een ronde =====
// Rustig en volwassen: geen vlammetjes of puntenregen, wel zichtbaar maken dat regelmatig oefenen werkt.
const WEEKDOELEN = [30,45,60,90];          // minuten per week
const OEFENDAG_SEC = 300;                  // een dag telt als oefendag vanaf 5 minuten oefenen
const weekdoel = () => WEEKDOELEN.includes(+S.weekdoel)?+S.weekdoel:45;
const weekMin = (w=weekId()) => Math.round(((S.week||{})[w]||0)/60);
const dagSleutel = d => d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const oefendag = d => ((S.dag||{})[dagSleutel(d)]||0)>=OEFENDAG_SEC;
// Oefendagen op rij. Zaterdag en zondag breken de reeks niet (tellen wel mee als je dan oefent).
// Vandaag nog niet geoefend? Dan loopt de reeks van gisteren nog door.
function oefenReeks(){
  const d=new Date(); if(!oefendag(d)) d.setDate(d.getDate()-1); let n=0;
  for(let i=0;i<400;i++){ if(oefendag(d)) n++; else if(d.getDay()!==0&&d.getDay()!==6) break; d.setDate(d.getDate()-1) }
  return n;
}
// weken op rij met het weekdoel gehaald (deze week telt mee zodra het doel gehaald is)
function weekReeks(){
  const d=new Date(); let n=0; if(weekMin(weekId(d))>=weekdoel()) n++;
  for(let i=0;i<104;i++){ d.setDate(d.getDate()-7); if(weekMin(weekId(d))>=weekdoel()) n++; else break }
  return n;
}
function zetWeekdoel(v){ S.weekdoel=+v; bewaar(); melding(`Je weekdoel is nu ${v} minuten.`); if(scherm==='home') go('home') }
function weekKaart(){
  const m=weekMin(), doel=weekdoel(), r=oefenReeks(), w=weekReeks();
  const ma=new Date(); ma.setDate(ma.getDate()-((ma.getDay()+6)%7));
  const dagen=['ma','di','wo','do','vr','za','zo'].map((t,i)=>{ const d=new Date(ma); d.setDate(ma.getDate()+i); const vandaagIs=dagSleutel(d)===dagSleutel(new Date());
    return `<span class="wdag ${oefendag(d)?'ja':''} ${vandaagIs?'nu':''}" title="${oefendag(d)?'Geoefend':'Nog niet (of minder dan 5 minuten)'}">${t}</span>` }).join('');
  return `<div class="kaart weekkaart"><h3 class="kaartkop">Deze week</h3>
    <div class="minirij"><span>Weekdoel</span>${balk(100*m/doel,m>=doel?'var(--goed)':'')}<b>${m}</b><small>van ${doel} min</small></div>
    <div class="wdagen">${dagen}</div>
    <p class="klein" style="margin:10px 0 0">${m>=doel?'<b>Weekdoel gehaald.</b> ':''}${r?`${r} oefendag${r===1?'':'en'} op rij`:'Oefen vandaag 5 minuten om een reeks te starten'}${w>1?` · ${w} weken op rij je weekdoel gehaald`:''}.</p>
    <label class="klein zacht" style="display:flex;gap:8px;align-items:center;margin-top:10px">Mijn weekdoel <select onchange="zetWeekdoel(this.value)" style="max-width:150px">${WEEKDOELEN.map(x=>`<option value="${x}" ${x===doel?'selected':''}>${x} minuten</option>`).join('')}</select></label></div>`;
}
// Na een ronde: welke leerdoelen kun je nu (net boven de 80%), en welke gingen flink vooruit.
function onthoudBegin(it){ if(SES&&SES.start&&SES.start.ld&&it&&it.ld&&!(it.ld in SES.start.ld)) SES.start.ld[it.ld]=Math.round(ldS(it.ld).b||0) }
function ditKunJeNuHtml(){
  if(!SES||!SES.start||!SES.start.ld) return '';
  const l=Object.entries(SES.start.ld).map(([k,v])=>({k,v,w:Math.round(ldS(k).b||0)})).filter(x=>LD[x.k]);
  const nu=l.filter(x=>x.v<DREMPEL&&x.w>=DREMPEL), beter=l.filter(x=>x.w<DREMPEL&&x.w-x.v>=10);
  const m=weekMin(), doel=weekdoel();
  const regels=[];
  if(nu.length) regels.push(`<div class="ditkan"><span class="eyebrow">Dit kun je nu</span><ul>${nu.map(x=>`<li><b>${esc(LD[x.k].naam)}</b> <span class="zacht">${x.w}%</span></li>`).join('')}</ul></div>`);
  if(beter.length) regels.push(`<div class="ditkan"><span class="eyebrow">Flink vooruit</span><ul>${beter.slice(0,3).map(x=>`<li>${esc(LD[x.k].naam)} <span class="zacht">${x.v}% → ${x.w}%</span></li>`).join('')}</ul></div>`);
  regels.push(`<p class="klein zacht" style="margin:12px 0 0">Deze week ${m} van ${doel} minuten${m>=doel?' · weekdoel gehaald':''}${oefenReeks()>1?` · ${oefenReeks()} oefendagen op rij`:''}.</p>`);
  return `<div style="text-align:left;margin:16px 0">${regels.join('')}</div>`;
}

// ===== Instaptoets (plaatsing) en formatieve taaltoets per niveau =====
const VAST = it => { const l=LD[it.ld]; if(!l.antw) return 'mc'; return !l.opties||Math.random()<.65?'open':'mc' };
// Vaste regel: nooit meer dan twee meerkeuzevragen achter elkaar, ook niet in een toets.
const TOETS_VORMEN = ['open','mc','tik','volgorde','koppel','sab','tabel'];
function nietMcVormen(ld){ const v=[]; if(ld.tik) v.push('tik'); if(ld.volg) v.push('volgorde'); if(ld.koppel) v.push('koppel'); if(ld.antw) v.push('open'); return v }
function maakNietMc(ld,bron){ for(const vorm of shuffle(nietMcVormen(ld))){ try{ const it=maakItem(ld.id,{trede:3,vorm,bron}); if(it.vorm!=='mc') return it }catch(e){} } return null }
// in een lijst: na twee meerkeuzevragen wordt de derde een andere vorm (zelfde leerdoel, of een ander leerdoel uit hetzelfde domein)
function geenDrieMc(items,bron){
  for(let i=2;i<items.length;i++){ if(!(items[i].vorm==='mc'&&items[i-1].vorm==='mc'&&items[i-2].vorm==='mc')) continue;
    let n=maakNietMc(LD[items[i].ld],bron);
    if(!n){ for(const ld of shuffle(LDS.filter(l=>l.dom===items[i].dom&&l.niv===items[i].niv&&!l.oefen))){ n=maakNietMc(ld,bron); if(n) break } }
    if(!n&&!items.some((x,k)=>k>i&&x.vorm!=='mc')){ for(const ld of shuffle(LDS.filter(l=>l.niv===items[i].niv&&!l.oefen))){ n=maakNietMc(ld,bron); if(n) break } }
    if(n) items[i]=n; else { const j=items.findIndex((x,k)=>k>i&&x.vorm!=='mc'); if(j>0){ const t=items[i]; items[i]=items[j]; items[j]=t } } }
  return items;
}

const nivMax=()=>Math.max(...LDS.map(l=>l.niv));
const nivMin=()=>Math.min(...LDS.map(l=>l.niv));
// ---------- instaptoets: blokken van 6 (één per domein), trapsgewijs omhoog of omlaag ----------
function instapBlok(k){
  return DOMEINEN.map(d=>{ const l=toetsLds(k,d.id); const ld=l[Math.floor(Math.random()*l.length)]; const it=maakItem(ld.id,{trede:3,bron:'instap'}); if(!['open','mc'].includes(it.vorm)) return maakItem(ld.id,{trede:3,vorm:VAST(it),bron:'instap'}); return it });
}
// Per vraag adaptief (trap): start op het niveau van de klas. Fout → volgende vraag één niveau lager.
// Twee keer achter elkaar goed op hetzelfde niveau → één niveau hoger. Zo komt de leerling uit op het
// niveau waar hij ongeveer 70% goed heeft. Domeinen wisselen elke vraag (T, P, C, B, R, V), 20 vragen (3 à 4 per domein).
// Plaatsing is voorzichtig: een niveau telt pas met minstens 3 vragen op dat niveau en 60% goed; een goed
// antwoord met "Gok" telt half (de gokkans bij meerkeuze is 25%). Bij twijfel het lagere niveau: omhoog gaat vanzelf.
const INSTAP_N = 20;
// open vraag waar het kan (geen gokkans); jonge leerlingen (tikken) en leerdoelen zonder open vorm: meerkeuze
function instapVorm(ld){ if(!ld.antw) return 'mc'; if(ld.opties&&typeof invoerStap==='function'&&invoerStap(ld)==='tik') return 'mc'; return 'open' }
function instapVraag(){
  const d=DOMEINEN[SES.log.length%DOMEINEN.length].id; let l=toetsLds(SES.k,d).filter(x=>!SES.gebruikt.includes(x.id)); if(!l.length) l=toetsLds(SES.k,d);
  const ld=l[Math.floor(Math.random()*l.length)]; SES.gebruikt.push(ld.id);
  const vorm=instapVorm(ld); let it=maakItem(ld.id,{trede:3,bron:'instap',vorm:vorm||undefined}); if(!TOETS_VORMEN.includes(it.vorm)) it=maakItem(ld.id,{trede:3,vorm:VAST(it),bron:'instap'});
  // twee meerkeuzevragen gehad? dan nu typen, koppelen of ordenen
  const vormen=SES.vormen=SES.vormen||[];
  if(it.vorm==='mc'&&vormen.slice(-2).length===2&&vormen.slice(-2).every(v=>v==='mc')){
    let n=maakNietMc(ld,'instap'); if(!n) for(const x of shuffle(l)){ n=maakNietMc(x,'instap'); if(n){ SES.gebruikt.push(x.id); break } }
    if(!n){ const alle=shuffle([...new Set(DOMEINEN.flatMap(dd=>toetsLds(SES.k,dd.id)))]); for(const x of alle.filter(x=>!SES.gebruikt.includes(x.id)).concat(alle)){ n=maakNietMc(x,'instap'); if(n){ SES.gebruikt.push(x.id); break } } }
    if(n) it=n }
  // nooit twee keer dezelfde vraag in één instaptoets
  const sleutel=x=>[vraagTekstVan(x),x.tekst,x.antw,(x.opties||[]).filter(o=>o.goed).map(o=>o.t).join(),JSON.stringify([x.paren||x.koppel||null,x.stappen||null,x.tik?x.tik.woorden:null])].map(y=>String(y||'').replace(/<[^>]+>/g,'').trim()).join('|'), gehad=SES.vragen=SES.vragen||[];
  // eerst hetzelfde leerdoel, dan een ander leerdoel uit dit domein, dan uit een ander domein (op niveau 1-2 is er per onderdeel soms maar één volgordevraag)
  const overal=[...new Set(DOMEINEN.flatMap(dd=>toetsLds(SES.k,dd.id)))];
  for(let poging=0;gehad.includes(sleutel(it))&&poging<45;poging++){ const x=poging<15?LD[it.ld]:poging<25?l[Math.floor(Math.random()*l.length)]:overal[Math.floor(Math.random()*overal.length)]; try{ const n=maakItem(x.id,{trede:3,vorm:it.vorm,bron:'instap'}); if(n.vorm===it.vorm) it=n }catch(e){} }
  gehad.push(sleutel(it)); vormen.push(it.vorm);
  SES.blok=[it]; SES.bi=0;
}
function startInstap(){
  const k=Math.max(nivMin(),Math.min(STARTNIVEAU_KLAS[S.klas]||5,nivMax()));
  SES={soort:'instap',titel:'Instaptoets',k,startK:k,reeks:0,gebruikt:[],log:[],res:[],i:0,n:INSTAP_N,start:Date.now()};
  instapVraag(); volgendeItem();
}
const instapPunt = x => x.goed ? (x.zeker===false?.5:1) : 0;
function instapNiveau(log){
  const st={}; log.forEach(x=>{ st[x.niv]=st[x.niv]||[0,0]; st[x.niv][1]++; st[x.niv][0]+=instapPunt(x) });
  const ok=Object.keys(st).map(Number).filter(n=>st[n][1]>=3&&st[n][0]/st[n][1]>=.6);
  if(ok.length) return Math.max(...ok);
  // geen niveau met genoeg bewijs: het laagste niveau van de laatste 6 vragen (daar kwam de trap op uit)
  return Math.max(nivMin(),Math.min(...log.slice(-6).map(x=>x.niv)));
}
// Profiel per domein: op welk niveau zit de leerling in dit domein ongeveer? Hoogste niveau waarop dit domein
// een (zeker) goed antwoord had, maar nooit hoger dan het plaatsingsniveau; een fout op of onder het plaatsingsniveau
// zonder goed antwoord daarboven = één niveau lager. Met 3 à 4 vragen per domein is dit een indicatie, geen oordeel.
function instapProfiel(log,niv){
  const p={}; DOMEINEN.forEach(d=>{ const l=log.filter(x=>x.dom===d.id); if(!l.length){ p[d.id]=niv; return }
    const goedOp=l.filter(x=>x.goed&&x.zeker!==false).map(x=>x.niv); const foutOnder=l.filter(x=>!x.goed&&x.niv<=niv).map(x=>x.niv);
    let e=goedOp.length?Math.min(niv,Math.max(...goedOp)):niv-1;
    if(foutOnder.length&&!goedOp.some(g=>g>=Math.min(...foutOnder))) e=Math.min(e,Math.min(...foutOnder)-1);
    p[d.id]=Math.max(nivMin(),Math.min(niv,e)) });
  return p;
}
function instapAntwoord(res){
  const it=Q.it; SES.log.push({niv:it.niv,dom:it.dom,ld:it.ld,goed:res.goed,zeker:res.zeker,it,res}); SES.res.push(res.goed); SES.i++;
  if(res.goed){ SES.reeks++; if(SES.reeks>=2&&SES.k<nivMax()){ SES.k++; SES.reeks=0 } }
  else { SES.reeks=0; if(SES.k>nivMin()) SES.k--; }
  if(SES.log.length>=INSTAP_N) return instapKlaar(instapNiveau(SES.log));
  instapVraag(); volgendeItem();
}
// Leer van je fouten: na de instaptoets kun je elke foute vraag openklikken (zo werkt het in alle vakken van Op Niveau).
function vraagTekstVan(it){ return it.vorm==='sab'?it.sab.intro:it.vorm==='koppel'?it.kvraag:it.vorm==='tik'?it.tik.vraag:it.vorm==='volgorde'?it.vvraag:it.vraag }
function foutenLijstHtml(fout){
  if(!fout.length) return '';
  return `<div class="foutenlijst"><h3>Leer van je fouten</h3><p class="zacht klein">Tik op een vraag. Je ziet dan het goede antwoord en waarom het zo is.</p>${fout.map((a,n)=>{ const it=a.it, d=DOM[it.dom]; return `<details class="kaart fout-open" style="--k:${d.k}"><summary><span class="foutnr">${n+1}</span>${esc(d.naam)} · ${esc(LD[it.ld].naam)}</summary>
   ${it.tekst?`<details><summary>Bekijk de tekst</summary><div class="leestekst">${it.tekst}</div></details>`:''}<div class="vraag">${vraagTekstVan(it)}</div>${it.fig?`<div class="figuur">${it.fig}</div>`:''}
   <div class="fb fout"><p>Jouw antwoord: <b>${esc(a.res.gegeven||'')}</b></p>${a.res.juist?`<p>Goed antwoord: <b>${esc(a.res.juist)}</b></p>`:''}${a.res.fb?`<p>${a.res.fb}</p>`:''}</div>
   <div class="anders"><span class="eyebrow" style="color:var(--knop)">Zo zit het</span>${LD[it.ld].goedUitleg&&!['sab','koppel','volgorde'].includes(it.vorm)&&LD[it.ld].goedUitleg(it.v)?`<p>${LD[it.ld].goedUitleg(it.v)}</p>`:''}${uitwerkingHtml(it)||andersHtml(it)}</div></details>` }).join('')}</div>`;
}
function instapKlaar(niv){
  oefenActief=false;
  // goed beantwoorde leerdoelen hoeven niet met het uitgewerkte voorbeeld te beginnen
  SES.log.forEach(x=>{ const s=ldS(x.ld); if(x.goed&&s.tr===0) S.ld[x.ld]=Object.assign({},s,{b:Math.max(s.b,x.zeker===false?20:35),n:1,tr:x.zeker===false?2:3,l:Date.now(),u:Date.now()}) });
  const vorige=S.niv;
  S.niv=niv; S.max=Math.max(S.max||0,niv); S.rec=[]; S.recNiv=niv;
  S.plaatsing={niv,tijd:Date.now(),vragen:SES.log.length,goed:SES.log.filter(x=>x.goed).length,profiel:instapProfiel(SES.log,niv)};
  DOMEINEN.forEach(d=>werkDomBij(niv,d.id));
  const perNiv={}; SES.log.forEach(x=>{ perNiv[x.niv]=perNiv[x.niv]||[0,0]; perNiv[x.niv][1]++; if(x.goed) perNiv[x.niv][0]++ });
  const perDom={}; DOMEINEN.forEach(d=>{ const l=SES.log.filter(x=>x.dom===d.id); perDom[d.id]=l.length?Math.round(100*l.filter(x=>x.goed).length/l.length):'' });
  event({t:'toets',soort:'Instaptoets',niveau:niv,profiel:S.plaatsing.profiel,poging:1,totaal:Math.round(100*S.plaatsing.goed/S.plaatsing.vragen),perDomein:perDom,geslaagd:true,duurMin:Math.round((Date.now()-SES.start)/60000)});
  badgesBijwerken(); bewaar();
  const N=NIVEAUS[niv-1];
  go('uitslag',{html:`<div class="wrap smal"><div class="kaart mid"><span class="eyebrow" style="color:var(--knop)">Uitslag instaptoets</span><div class="nivbadge">${niv}</div>
   <h2 style="margin:6px 0">Je start op Niveau ${niv}</h2><p class="zacht">${esc(N.titel)} · ${esc(N.ref)}</p>
   <p>Je maakte ${S.plaatsing.vragen} opgaven en had er ${S.plaatsing.goed} goed. ${vorige&&vorige!==niv?`Je stond eerst op Niveau ${vorige}.`:''}</p>
   <div style="text-align:left;margin:16px auto;max-width:380px">${Object.keys(perNiv).sort().map(n=>`<div class="minirij"><span>Niveau ${n}</span>${balk(100*perNiv[n][0]/perNiv[n][1])}<b>${perNiv[n][0]}/${perNiv[n][1]}</b></div>`).join('')}</div>
   ${DOMEINEN.some(d=>S.plaatsing.profiel[d.id]<niv)?`<div class="kaart melden" style="text-align:left"><b>Extra aandacht:</b> in ${DOMEINEN.filter(d=>S.plaatsing.profiel[d.id]<niv).map(d=>`${d.naam} (rond Niveau ${S.plaatsing.profiel[d.id]})`).join(', ')} ging het nog wat lastiger. Daar krijg je in het begin vaker opgaven van een lager niveau om de basis stevig te maken.</div>`:''}
   ${foutenLijstHtml(SES.log.filter(x=>!x.goed&&x.it))}
   <p>Vanaf nu oefen je op jouw niveau. Elk onderdeel begint met een uitgelegd voorbeeld, daarna doe je het steeds meer zelf. Staan alle zes domeinen op 80%, dan maak je de niveautoets en ga je naar het volgende niveau.</p>
   <div class="voet" style="justify-content:center"><button class="knop groot" onclick="go('home')">Naar mijn dashboard</button></div></div></div>`});
}

// ---------- taaltoets ----------
function toetsHerkDoms(n){ // domeinen die na een niet-gehaalde toets nog moeten
  const laatste=[...S.toetsen].reverse().find(t=>t.niveau===n&&t.soort==='Niveautoets'); if(!laatste||laatste.geslaagd) return null;
  return laatste.terug&&laatste.terug.length?laatste.terug:null;
}
SCHERMEN.toetsIntro=function(p){
  const n=p.niv, herk=toetsHerkDoms(n); const doms=herk||DOMEINEN.map(d=>d.id); const per=herk?8:6;
  return `<section class="foto paginakop" style="${foto('toets')};border-radius:0;min-height:240px"><div class="wrap" style="width:100%;padding-bottom:0"><button class="terug" onclick="go('home')">← Dashboard</button><span class="eyebrow" style="color:var(--acc);display:block;margin-top:10px">Niveautoets</span><h1>${herk?'Herkansing ':''}Niveau ${n}</h1></div></section>
   <div class="wrap smal"><div class="kaart">
   <p>${herk?`Je maakt alleen opgaven uit de domeinen die de vorige keer onder 80% bleven: <b>${doms.map(d=>DOM[d].naam).join(', ')}</b>.`:'Een gemengde toets over alle zes domeinen: mens, dieren en planten, stoffen, krachten en energie, aarde en heelal, en techniek.'}</p>
   <ul class="lijst"><li>${doms.length*per} opgaven. Je krijgt pas na de toets te zien wat goed en fout was.</li><li>Gehaald als je per domein minstens 80% goed hebt. Zit je in een domein net onder die grens, dan krijg je daar 4 extra vragen. Met 70% van alle vragen in dat domein goed haal je het dan alsnog.${n<nivMax()?` Dan ga je door naar Niveau ${n+1}.`:''}</li><li>Lees rustig. Bij leesvragen mag je de tekst zo vaak teruglezen als je wilt.</li></ul>
   <div class="voet"><button class="knop groot" onclick="startToets(${n})">Start de toets</button></div></div></div>`;
};
function startToets(n){
  const herk=toetsHerkDoms(n); const doms=herk||DOMEINEN.map(d=>d.id); const per=herk?8:6; const items=[];
  doms.forEach(d=>{ const lds=shuffle(toetsLds(n,d)); for(let i=0;i<per;i++){ const ld=lds[i%lds.length]; let it=maakItem(ld.id,{trede:3,bron:'toets'}); if(it.vorm==='volgorde'||it.vorm==='v3') it=maakItem(ld.id,{trede:3,vorm:VAST(it),bron:'toets'}); items.push(it) } });
  // minstens 3 toetsopgaven in de stijl van de doorstroomtoets (als het niveau ze heeft)
  const ctxLds=shuffle(LDS.filter(l=>l.niv===n&&l.ctx&&doms.includes(l.dom)));
  for(const ld of ctxLds){ if(items.filter(x=>LD[x.ld].ctx).length>=3) break; if(items.some(x=>x.ld===ld.id)) continue; const j=items.findIndex(x=>x.dom===ld.dom&&!LD[x.ld].ctx); if(j>=0){ let it=maakItem(ld.id,{trede:3,bron:'toets'}); if(!['open','mc'].includes(it.vorm)) it=maakItem(ld.id,{trede:3,vorm:VAST(it),bron:'toets'}); items[j]=it } }
  if(!items.some(x=>x.vorm==='sab')){ const kan=items.map((x,i)=>i).filter(i=>LD[items[i].ld].sab); if(kan.length){ const i=kan[Math.floor(Math.random()*kan.length)]; items[i]=maakItem(items[i].ld,{trede:3,vorm:'sab',bron:'toets'}) } }
  SES={soort:'toets',titel:'Niveautoets Niveau '+n,niv:n,herk,items:geenDrieMc(shuffle(items),'toets'),antw:[],res:[],i:0,n:items.length,start:Date.now()};
  volgendeItem();
}
// Slaagregel met doortoetsen. Met 6 vragen per domein en 80% in álle domeinen zakte een leerling die 85% echt
// beheerst in ongeveer 2 van de 3 keer, puur door toeval. Nu: per domein 80% of meer = gehaald; tussen 60% en 80%
// (bij 6 vragen: 4 goed) = twijfel, dan 4 extra vragen in dat domein en gehaald bij 70% over alle vragen van dat domein.
// Kans om te slagen (alle 4 domeinen): echte beheersing 70% ≈ 16%, 85% ≈ 76%, 90% ≈ 92% (was 36% en 62%).
const TOETS_EXTRA = 4, TOETS_TWIJFEL = .6, TOETS_NA_EXTRA = .7;
function toetsDomeinUitslag(d){
  const l=SES.antw.filter(a=>a.it.dom===d); const g=l.filter(a=>a.res.goed).length; const p=g/Math.max(1,l.length);
  const verlengd=(SES.verlengd||[]).includes(d);
  return {n:l.length,g,p,verlengd,gehaald: verlengd ? p>=TOETS_NA_EXTRA-1e-9 : p>=DREMPEL/100-1e-9, twijfel:!verlengd&&p<DREMPEL/100-1e-9&&p>=TOETS_TWIJFEL-1e-9};
}
function toetsVerlengen(){
  const doms=SES.herk||DOMEINEN.map(d=>d.id); if(SES.verlengd) return false;
  const twijfel=doms.filter(d=>toetsDomeinUitslag(d).twijfel); SES.verlengd=twijfel; if(!twijfel.length) return false;
  const extra=[]; twijfel.forEach(d=>{ const gehad=SES.antw.filter(a=>a.it.dom===d).map(a=>a.it.ld); const lds=shuffle(toetsLds(SES.niv,d)).sort((a,b)=>gehad.filter(x=>x===a.id).length-gehad.filter(x=>x===b.id).length);
    for(let i=0;i<TOETS_EXTRA;i++){ const ld=lds[i%lds.length]; let it=maakItem(ld.id,{trede:3,bron:'toets'}); if(!['open','mc','sab','tabel'].includes(it.vorm)) it=maakItem(ld.id,{trede:3,vorm:VAST(it),bron:'toets'}); extra.push(it) } });
  SES.items=SES.items.slice(0,SES.i).concat(geenDrieMc(SES.items.slice(SES.i).concat(shuffle(extra)),'toets')); SES.n=SES.items.length;
  melding(`Bijna! In ${twijfel.map(d=>DOM[d].naam).join(' en ')} zit je net onder de grens. Je krijgt nog ${extra.length} vragen om het zeker te weten.`,6000);
  return true;
}
function eindeToets(){
  if(toetsVerlengen()) return _volgendeItem();
  oefenActief=false; const n=SES.niv; const per={}; const doms=SES.herk||DOMEINEN.map(d=>d.id);
  const uit={}; doms.forEach(d=>{ uit[d]=toetsDomeinUitslag(d); per[d]=Math.round(100*uit[d].p) });
  const totaal=Math.round(100*SES.antw.filter(a=>a.res.goed).length/SES.antw.length);
  const terug=doms.filter(d=>!uit[d].gehaald); const geslaagd=!terug.length;
  const poging=S.toetsen.filter(t=>t.niveau===n&&t.soort==='Niveautoets').length+1;
  const t={eid:eid(),tijd:Date.now(),soort:'Niveautoets',niveau:n,poging,totaal,perDomein:per,verlengd:SES.verlengd||[],geslaagd,terug:geslaagd?[]:(terug.length?terug:doms),duurMin:Math.round((Date.now()-SES.start)/60000)};
  S.toetsen=S.toetsen.concat([t]);
  // foute toetsvragen gaan de foutenbank in; ook de leerdoelen worden bijgewerkt
  SES.antw.forEach(a=>verwerkStil(a.it,a.res));
  if(geslaagd){
    S.diplomas[n]={tijd:Date.now(),score:totaal,poging};
    doms.forEach(d=>{ const k=domKey(n,d); S.dom[k]=Object.assign({},S.dom[k]||{},{herk:false,st:'beheerst',u:Date.now()}) });
    if(S.niv===n&&n<nivMax()){ S.niv=n+1; S.max=Math.max(S.max||0,n+1); S.rec=[]; S.recNiv=n+1 }
  } else {
    t.terug.forEach(d=>{ ldsVan(n,d).forEach(l=>{ const x=ldS(l.id); if(x.b>75) S.ld[l.id]=Object.assign({},x,{b:75,u:Date.now()}) }); const k=domKey(n,d); S.dom[k]=Object.assign({},S.dom[k]||{},{herk:true,u:Date.now()}); werkDomBij(n,d) });
  }
  event(Object.assign({t:'toets'},t));
  badgesBijwerken(); bewaar();
  SES.uitslag=t; toonToetsUitslag();
}
function verwerkStil(it,res){ // toetsvraag: beheersing en foutenbank bijwerken zonder feedbackscherm
  const x=Object.assign({},ldS(it.ld)); x.b=rondaf(x.b+(res.goed?.15:.25)*((res.goed?100:0)-x.b),1); x.n++; x.u=Date.now(); if(x.tr===0) x.tr=res.goed?3:1; S.ld[it.ld]=x;
  if(!res.goed){ foutenbank(it,res); event({t:'fout',niveau:it.niv,domein:it.dom,leerdoel:it.ld,opgave:it.key,type:'Toets: '+(TREDE_LABEL[it.vorm]||it.vorm),trede:3,gegeven:res.gegeven,juist:res.juist,zeker:res.zeker,misc:misTag(res.fb,res.mis)}) }
  S.aantal=(S.aantal||0)+1; if(res.goed) S.goed=(S.goed||0)+1;
}
function toonToetsUitslag(){
  const t=SES.uitslag, n=t.niveau; const fout=SES.antw.filter(a=>!a.res.goed).length;
  go('uitslag',{html:`<div class="wrap smal"><div class="kaart mid"><span class="eyebrow" style="color:var(--knop)">Niveautoets Niveau ${n}</span>
   <div class="cijfer ${t.geslaagd?'vold':''}">${t.totaal}%</div>
   <h2>${t.geslaagd?(n<nivMax()?`Gehaald! Je gaat door naar Niveau ${n+1}.`:'Gehaald! Je hebt het hoogste niveau van de app gehaald (4F-niveau).'):'Nog niet gehaald'}</h2>
   <div style="text-align:left;margin:16px auto;max-width:420px">${Object.keys(t.perDomein).map(d=>`<div class="minirij"><span>${DOM[d].kort}</span>${balk(t.perDomein[d],DOM[d].k)}<b>${t.perDomein[d]}%</b></div>`).join('')}</div>
   ${(t.verlengd||[]).length?`<p class="zacht klein">Extra vragen gehad in ${t.verlengd.map(d=>DOM[d].naam).join(', ')}. Daar telde 70% over alle vragen van dat domein.</p>`:''}
   ${t.geslaagd?'':`<p>Je gaat terug naar <b>${t.terug.map(d=>DOM[d].naam).join(', ')}</b>. Staat dat weer op 80%, dan maak je een herkansing met alleen die domeinen.</p>`}
   ${fout?`<p>Je had ${fout} vragen fout. Bekijk ze nu: per vraag zie je de uitwerking en kies je zelf wat er misging.</p>`:''}
   <div class="voet" style="justify-content:center">${fout?`<button class="knop" onclick="SES.ri=0;toonReview()">Bekijk je fouten</button>`:`<button class="knop" onclick="go('home')">Naar dashboard</button>`}</div></div></div>`});
}
// na de toets: per foute vraag de uitwerking, zelf het fouttype kiezen, daarna 2 spiegelopgaven uit het zwakste onderdeel
function toonReview(){
  const fout=SES.antw.filter(a=>!a.res.goed); const a=fout[SES.ri]; if(!a) return naReview();
  const it=a.it; const d=DOM[it.dom];
  go('uitslag',{html:`<div class="wrap" id="qz"><div class="top"><h1>Fout ${SES.ri+1} van ${fout.length}</h1></div><div class="kaart" style="--k:${d.k}">
   <span class="eyebrow" style="color:${d.k}">${esc(d.naam)} · ${esc(LD[it.ld].naam)}</span>
   ${it.tekst?`<details><summary>Bekijk de tekst</summary><div class="leestekst">${it.tekst}</div></details>`:''}<div class="vraag">${it.vorm==='sab'?it.sab.intro:it.vorm==='koppel'?it.kvraag:it.vorm==='tik'?it.tik.vraag:it.vorm==='volgorde'?it.vvraag:it.vraag}</div>${it.fig?`<div class="figuur">${it.fig}</div>`:''}
   <div class="fb fout"><p>Jouw antwoord: <b>${esc(a.res.gegeven)}</b>${a.res.zeker===true?' (zeker)':a.res.zeker===false?' (gok)':''}</p>${a.res.juist?`<p>Goed antwoord: <b>${esc(a.res.juist)}</b></p>`:''}${a.res.fb?`<p>${a.res.fb}</p>`:''}</div>
   <div class="anders"><span class="eyebrow" style="color:var(--knop)">Uitwerking (kijkwijzer)</span>${uitwerkingHtml(it)||andersHtml(it)}</div>
   <label class="label">Wat ging er mis? Kies zelf.</label><div class="segment breed">${['Niet geweten','Begrippen door elkaar','Niet goed gelezen','Te snel gewerkt'].map(f=>`<button onclick="kiesFouttype('${f}')">${f}</button>`).join('')}</div></div></div>`});
}
function kiesFouttype(f){
  const fout=SES.antw.filter(a=>!a.res.goed); const a=fout[SES.ri]; a.fouttype=f;
  event({t:'fout',eid:a.it.key+'-ft',niveau:a.it.niv,domein:a.it.dom,leerdoel:a.it.ld,opgave:a.it.key,type:'Fouttypering na toets',trede:3,gegeven:a.res.gegeven,juist:a.res.juist,zeker:a.res.zeker,fouttype:f});
  SES.ri++; toonReview();
}
function naReview(){
  // zwakste onderdeel: domein met laagste toetsscore, daarbinnen leerdoel met laagste beheersing
  const t=SES.uitslag; const d=Object.keys(t.perDomein).sort((a,b)=>t.perDomein[a]-t.perDomein[b])[0];
  const ld=ldsVan(t.niveau,d).sort((a,b)=>ldS(a.id).b-ldS(b.id).b)[0];
  const ctx={modus:'ld',ld:ld.id,niv:t.niveau};
  SES={soort:'oefen',ctx,titel:'Gericht oefenen: '+ld.naam,n:2,i:0,res:[],recent:[],start:{b:DOMEINEN.map(x=>domB(t.niveau,x.id))}};
  melding('Nu 2 gerichte opgaven uit je zwakste onderdeel.');
  toonItem(maakItem(ld.id,{trede:3,vorm:LD[ld.id].antw?'open':'mc',bron:'oefen'}));
}
// toets: na de laatste vraag naar de uitslag
const _volgendeItem=volgendeItem;
volgendeItem=function(){ if(SES&&SES.soort==='toets'&&SES.i>=SES.n) return eindeToets(); return _volgendeItem() };

// ===== Natuurflits: ronde van 2 minuten met korte vragen uit alle domeinen (snel en foutloos) =====
// Wie de basisbegrippen vlot kent, heeft een stevig kader om nieuwe kennis aan op te hangen.
// De flits gebruikt korte leerdoelen (vlag flits:true) van het eigen niveau en de twee niveaus eronder.
const FIT_TIJD = 120;
let FIT=null;
function flitsLeerdoelen(niv){ const l=LDS.filter(x=>x.flits&&x.opties&&x.niv<=niv&&x.niv>=niv-2); return l.length?l:LDS.filter(x=>x.flits&&x.opties&&x.niv<=Math.max(niv,3)) }
function startFit(){
  const niv=Math.max(1,S.niv||1);
  FIT={lds:flitsLeerdoelen(niv),start:Date.now(),goed:0,fout:[],n:0,it:null}; oefenActief=true;
  go('fit'); fitVolgende(); FIT.tik=setInterval(fitTik,250);
}
function fitVolgende(){
  const ld=FIT.lds[Math.floor(Math.random()*FIT.lds.length)]; let it; try{ it=maakItem(ld.id,{trede:3,vorm:'mc',bron:'flits'}) }catch(e){ return fitVolgende() }
  FIT.it=it; $('#fitSom').innerHTML=it.vraag;
  $('#fitOpties').innerHTML=it.opties.map((o,i)=>`<button class="optie" onclick="fitAntw(${i})"><span class="l">${'ABCD'[i]}</span><span>${o.t}</span></button>`).join('');
}
function fitTik(){ const over=Math.max(0,FIT_TIJD-(Date.now()-FIT.start)/1000); const b=$('#fitBalk'); if(!b){ clearInterval(FIT.tik); return } b.style.width=(100*over/FIT_TIJD)+'%'; $('#fitTijd').textContent=Math.ceil(over)+' s'; if(over<=0) fitKlaar() }
function fitAntw(i){
  const it=FIT.it; if(!it) return; FIT.n++; laatsteTik=Date.now(); const o=it.opties[i]; const ok=o.goed; const juist=it.opties.find(x=>x.goed).t;
  if(ok) FIT.goed++; else FIT.fout.push({vraag:zonderHtml(it.vraag),juist:zonderHtml(juist),type:LD[it.ld].naam});
  const f=$('#fitFb'); f.className='fitfb '+(ok?'g':'f'); f.innerHTML=ok?'Goed!':`Net niet: <b>${juist}</b>`;
  $('#fitScore').textContent=FIT.goed; fitVolgende();
}
function fitKlaar(){
  clearInterval(FIT.tik); oefenActief=false;
  const f=S.fit||{best:0,keer:0,hist:[]}; const nieuwRecord=FIT.goed>f.best;
  S.fit={best:Math.max(f.best,FIT.goed),keer:(f.keer||0)+1,hist:(f.hist||[]).concat([{t:Date.now(),g:FIT.goed,n:FIT.n}]).slice(-30),u:Date.now()};
  bewaar();
  const pct=FIT.n?Math.round(100*FIT.goed/FIT.n):0; const types={}; FIT.fout.forEach(x=>types[x.type]=(types[x.type]||0)+1);
  $('#app').innerHTML=`<div class="wrap smal"><div class="kaart mid"><span class="eyebrow" style="color:var(--knop)">Natuurflits</span>
    <div class="nivbadge">${FIT.goed}</div><h2 style="margin:6px 0">${nieuwRecord?'Nieuw record!':'goed in 2 minuten'}</h2>
    <p class="zacht">${FIT.n} geprobeerd · ${pct}% goed · jouw record: ${S.fit.best}</p>
    ${FIT.fout.length?`<div style="text-align:left;max-width:460px;margin:14px auto"><b>Kijk hier nog even naar:</b><ul class="lijst">${FIT.fout.slice(0,8).map(x=>`<li>${esc(x.vraag)} <b>${esc(x.juist)}</b></li>`).join('')}</ul>${Object.keys(types).length?`<p class="klein zacht">Meeste fouten bij: ${esc(Object.entries(types).sort((a,b)=>b[1]-a[1])[0][0])}</p>`:''}</div>`:'<p>Geen enkele fout. Knap!</p>'}
    <p class="klein">Tip: doe de Natuurflits aan het begin van de les. Wie de begrippen vlot kent, snapt nieuwe stof sneller.</p>
    <div class="voet" style="justify-content:center"><button class="knop zacht" onclick="go('home')">Naar dashboard</button><button class="knop" onclick="startFit()">Nog een ronde</button></div></div></div>`;
}
SCHERMEN.fit=()=>`<div class="wrap smal" id="fitScherm"><div class="top"><button class="terug" onclick="clearInterval(FIT&&FIT.tik);go('home')">← Stoppen</button><h1>Natuurflits</h1><span class="chip">Goed: <b id="fitScore">0</b></span><span class="chip" id="fitTijd">120 s</span></div>
  <div class="fitbalk"><i id="fitBalk"></i></div>
  <div class="kaart mid fitkaart"><div class="fitsom fitvraag" id="fitSom"></div>
  <div class="opties" id="fitOpties"></div>
  <div id="fitFb" class="fitfb"></div></div>
  <p class="klein zacht mid">Kies zo snel mogelijk het goede antwoord. Een fout kost geen punten, maar je ziet hem wel terug aan het eind.</p></div>`;

// ===== Denkfouten: elke fout krijgt een categorie (over leerdoelen heen) =====
// Een leerdoel kan de categorie zelf meegeven (derde element van een fout of optie: 'dt', 'kofschip', ...).
// Anders wordt de feedbacktekst herkend (bij Natuur & Techniek: alleen de vaste denkfouten). De docent ziet per klas welke denkfouten het vaakst voorkomen, met een tip
// voor een korte instructie aan de instructietafel.
// Natuur & Techniek: de categorieën komen uit de denkfoutenlijn (src/inhoud/n8zz-denkfouten.js). De functies hieronder
// zijn gelijk aan die in de andere vakken; alleen deze lijst is per vak.
const MISCONCEPTIES = Object.values(DENKFOUTEN).map(d=>({id:d.id,naam:d.naam,re:/(?!)/,tip:d.tip}));
function misTag(fb,tag){
  if(tag){ const m=MISCONCEPTIES.find(x=>x.id===tag); if(m) return m.naam }
  const t=String(fb||'').replace(/<[^>]+>/g,' ').toLowerCase(); if(!t.trim()) return '';
  const m=MISCONCEPTIES.find(x=>x.re.test(t)); return m?m.naam:'Overige denkfout';
}
const misTip = naam => (MISCONCEPTIES.find(m=>m.naam===naam||ontsmet(m.naam)===naam)||{}).tip||'';

// Op Niveau · voorleesstem Aoede (Google Chirp 3 HD). Zelfde bestand in alle vakken: bij een wijziging overal bijwerken.
// De app stuurt alleen de tekst van een zin en de taal naar de server van Op Niveau (functie "stem"), nooit iets over het kind.
// De server neemt elke zin één keer op en geeft een vast geluidsbestand terug. Lukt dat niet (geen internet, dagrem vol, oude browser),
// dan leest de app die zin voor met de stem van het apparaat, zoals vroeger.
const AOEDE = { url: 'https://pgdnappzbdlukhtjpkhk.supabase.co/functions/v1/stem', uit: false, vol: false, urls: new Map(), el: null, beurt: 0, klaar: null, bezig: false };
function aoedeOntgrendel() {   // iPhone/iPad: geluid mag pas na een tik; tijdens de tik het audio-element even stil laten spelen
  try { if (AOEDE.el || typeof Audio === 'undefined') return; const a = new Audio(); AOEDE.el = a;
    a.src = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQQAAACAgICA'; const p = a.play(); if (p && p.catch) p.catch(() => {}); } catch (e) { }
}
function aoedeUrl(t, taal) {
  t = String(t).replace(/\s+/g, ' ').trim(); const k = taal + '|' + t;
  if (AOEDE.urls.has(k)) return AOEDE.urls.get(k);
  if (AOEDE.uit || AOEDE.vol || !t || t.length > 300 || !/[A-Za-zÀ-ÿ0-9]/.test(t) || typeof fetch !== 'function') return Promise.resolve(null);
  const p = new Promise(ok => {
    const stop = typeof AbortController === 'function' ? new AbortController() : null; const tijd = setTimeout(() => { try { stop && stop.abort(); } catch (e) { } AOEDE.urls.delete(k); ok(null); }, 12000);
    fetch(AOEDE.url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ t, taal }), signal: stop ? stop.signal : undefined })
      .then(r => r.json()).then(j => { clearTimeout(tijd); if (j && j.ok && j.url) return ok(j.url); if (j && j.fout === 'vol') AOEDE.vol = true; AOEDE.urls.delete(k); ok(null); })
      .catch(() => { clearTimeout(tijd); AOEDE.urls.delete(k); ok(null); });
  });
  AOEDE.urls.set(k, p); return p;
}
function aoedeSpeel(url, tempo) {
  return new Promise(klaar => {
    let af = false; const k = x => { if (af) return; af = true; AOEDE.klaar = null; klaar(x); }; AOEDE.klaar = k;
    try { const a = AOEDE.el || (AOEDE.el = new Audio()); a.onended = () => k(true); a.onerror = () => k(false); a.src = url;
      try { a.preservesPitch = true; a.defaultPlaybackRate = tempo; a.playbackRate = tempo; } catch (e) { }
      const p = a.play(); if (p && p.catch) p.catch(() => k(false)); } catch (e) { k(false); }
  });
}
function aoedeApparaat(z, taal, tempo, stem) {   // één zin met de stem van het apparaat, wacht tot hij klaar is
  return new Promise(klaar => {
    if (typeof speechSynthesis === 'undefined') return klaar(false);
    let af = false; const k = x => { if (af) return; af = true; clearTimeout(t); AOEDE.klaar = null; klaar(x); }; AOEDE.klaar = k;
    const t = setTimeout(() => k(true), 4000 + z.length * 150);
    try { const u = new SpeechSynthesisUtterance(z); u.lang = stem ? stem.lang : (taal === 'en' ? 'en-GB' : 'nl-NL'); if (stem) u.voice = stem; u.rate = tempo; u.pitch = 1;
      u.onend = () => k(true); u.onerror = () => k(false); speechSynthesis.speak(u); } catch (e) { k(false); }
  });
}
// ----- meeloopbalk: loopt mee met de stem, zodat je ziet hoe ver het voorlezen is (Sander 10-12, zoals bij Engels) -----
// Staat er een .luisterbalk op het scherm, dan loopt die mee; anders verschijnt bovenaan het scherm een dun balkje.
// Voortgang = voorgelezen tekens / alle tekens; binnen een zin met de opname (currentTime/duration) of een schatting.
const ABALK = { aan: false, tot: 1, klaar: 0, zin: 0, frac: 0, start: 0, duur: 1, audio: false, raf: 0 };
function aoedeBalkEls() {
  if (typeof document === 'undefined' || !document.body) return [];
  let els = Array.from(document.querySelectorAll('.luisterbalk'));
  if (!els.length) { const b = document.createElement('div'); b.className = 'luisterbalk vast'; b.setAttribute('role', 'progressbar'); b.setAttribute('aria-label', 'Voorlezen');
    b.setAttribute('aria-valuemin', '0'); b.setAttribute('aria-valuemax', '100'); b.appendChild(document.createElement('span')); document.body.appendChild(b); els = [b]; }
  return els;
}
function aoedeBalkZet(p) { const w = Math.max(0, Math.min(1, p)); aoedeBalkEls().forEach(b => { b.classList.toggle('aan', ABALK.aan); const s = b.firstElementChild; if (s) s.style.width = (w * 100).toFixed(1) + '%'; b.setAttribute('aria-valuenow', String(Math.round(w * 100))); }); }
function aoedeBalkTik() {
  try { cancelAnimationFrame(ABALK.raf); } catch (e) { } if (!ABALK.aan) return;
  let f = ABALK.frac; const a = AOEDE.el;
  if (ABALK.audio && a && a.duration > 0 && isFinite(a.duration)) f = Math.min(1, a.currentTime / a.duration);
  else if (!ABALK.audio && ABALK.start) f = Math.min(.97, (Date.now() - ABALK.start) / ABALK.duur);
  ABALK.frac = f; aoedeBalkZet((ABALK.klaar + ABALK.zin * f) / ABALK.tot);
  try { ABALK.raf = requestAnimationFrame(aoedeBalkTik); } catch (e) { }
}
function aoedeBalkStart(tot) { Object.assign(ABALK, { aan: true, tot: Math.max(1, tot), klaar: 0, zin: 0, frac: 0, start: 0, audio: false }); aoedeBalkZet(0); aoedeBalkTik(); }
function aoedeBalkZin(len, audio, tempo) { Object.assign(ABALK, { zin: len, frac: 0, audio: !!audio, start: audio ? 0 : Date.now(), duur: Math.max(600, len * 75 / (tempo || 1)) }); }
function aoedeBalkZinKlaar() { ABALK.klaar += ABALK.zin; Object.assign(ABALK, { zin: 0, frac: 0, start: 0 }); }
function aoedeBalkStop(af) { try { cancelAnimationFrame(ABALK.raf); } catch (e) { } if (!ABALK.aan) return; if (af) aoedeBalkZet(1); ABALK.aan = false; setTimeout(() => { if (!ABALK.aan) aoedeBalkZet(af ? 1 : 0); }, af ? 600 : 0); }
const aoedeZinnen = t => String(t).replace(/([.!?])\s+/g, '$1\n').split('\n').map(z => z.trim()).filter(Boolean);
function aoedeStop() { AOEDE.beurt++; AOEDE.bezig = false; aoedeBalkStop(false); try { if (AOEDE.el) AOEDE.el.pause(); } catch (e) { } try { if (AOEDE.klaar) AOEDE.klaar(false); } catch (e) { } try { speechSynthesis.cancel(); } catch (e) { } }
// stukken: [{taal:'nl'|'en', t:'tekst'}]. o.tempo: tempo voor de apparaatstem; o.aoedeTempo: afspeeltempo van de opname; o.stem(taal): stem van het apparaat
async function aoedeLees(stukken, o = {}) {
  aoedeStop(); aoedeOntgrendel(); const beurt = AOEDE.beurt; AOEDE.bezig = true;
  const rij = []; stukken.forEach(x => aoedeZinnen(x.t).forEach(z => rij.push({ z, taal: x.taal || 'nl' })));
  rij.slice(0, 3).forEach(x => aoedeUrl(x.z, x.taal));   // alvast ophalen
  aoedeBalkStart(rij.reduce((n, x) => n + x.z.length, 0));
  for (let i = 0; i < rij.length; i++) {
    if (beurt !== AOEDE.beurt) return;
    if (rij[i + 3]) aoedeUrl(rij[i + 3].z, rij[i + 3].taal);
    const { z, taal } = rij[i]; let url = await aoedeUrl(z, taal);
    if (!url && !AOEDE.vol && beurt === AOEDE.beurt) url = await aoedeUrl(z, taal);   // een nieuwe zin opnemen duurt soms even: nog één keer proberen
    if (beurt !== AOEDE.beurt) return;
    aoedeBalkZin(z.length, !!url);
    if (url && await aoedeSpeel(url, o.aoedeTempo || 1)) { aoedeBalkZinKlaar(); continue; }
    if (url && beurt === AOEDE.beurt && await aoedeSpeel(url, o.aoedeTempo || 1)) { aoedeBalkZinKlaar(); continue; }   // afspelen geweigerd (bijv. nog geen tik gehad): nog één keer
    if (beurt !== AOEDE.beurt) return;
    aoedeBalkZin(z.length, false, o.tempo || 1);
    await aoedeApparaat(z, taal, o.tempo || 1, o.stem ? o.stem(taal) : null);
    aoedeBalkZinKlaar();
  }
  if (beurt === AOEDE.beurt) { AOEDE.bezig = false; aoedeBalkStop(true); }
}
// iPhone/iPad: geluid mag pas na een tik. Ontgrendel het audio-element bij de eerste tik op de pagina,
// zodat ook het vanzelf voorlezen bij de volgende vraag met Aoede gaat (en niet met de stem van het apparaat).
try { if (typeof document !== 'undefined') ['pointerdown', 'touchend', 'keydown'].forEach(e => document.addEventListener(e, aoedeOntgrendel, { capture: true, passive: true })); } catch (e) { }

// ===== Taalsteun: voorlezen, dictee en een woordenlijst met taalbegrippen =====
// Voorlezen (stem Aoede via de server van Op Niveau, of de Nederlandse stem van het apparaat) helpt leerlingen met dyslexie en NT2-leerlingen.
// Bij leesopgaven op niveau 1-2 leest de app de leestekst niet voor: daar is het zelf lezen de oefening.
// Taalbegrippen (persoonsvorm, signaalwoord, ...) zijn aan te tikken voor een korte uitleg (begrippenlijst referentiekader).
const WOORDEN = {
  'persoonsvorm':'Het werkwoord dat verandert als je de zin in een andere tijd zet. In een vraagzin staat hij vooraan.',
  'onderwerp':'Wie of wat iets doet (of is) in de zin. Vraag: wie of wat + persoonsvorm?',
  'lijdend voorwerp':'Wie of wat ondergaat de handeling. Vraag: wie of wat + gezegde + onderwerp?',
  'meewerkend voorwerp':'Aan wie of voor wie iets gedaan wordt. Vaak kun je er "aan" of "voor" voor zetten.',
  'gezegde':'Alle werkwoorden in de zin samen (werkwoordelijk gezegde). Bij een koppelwerkwoord (zijn, worden, blijven, lijken) het naamwoordelijk gezegde.',
  'bijwoordelijke bepaling':'Een zinsdeel dat zegt waar, wanneer, hoe of waarom iets gebeurt.',
  'zelfstandig naamwoord':'Een woord voor een mens, dier, ding of begrip. Je kunt er de, het of een voor zetten.',
  'bijvoeglijk naamwoord':'Een woord dat iets zegt over een zelfstandig naamwoord: de grote hond.',
  'stam':'Het hele werkwoord min -en: lopen → loop, fietsen → fiets, verhuizen → verhuis.',
  'voltooid deelwoord':'De vorm van het werkwoord na hebben of zijn: ik heb gefietst, het is gebeurd.',
  'hoofdzin':'Een zin die alleen kan staan.',
  'bijzin':'Een zin die niet alleen kan staan. Begint vaak met een voegwoord (omdat, als, dat) en de persoonsvorm staat achteraan.',
  'voegwoord':'Een woord dat zinnen of zinsdelen verbindt: en, maar, want, omdat, als, dat.',
  'verwijswoord':'Een woord dat verwijst naar iets wat al eerder genoemd is: hij, die, dat, dit, daar, deze.',
  'signaalwoord':'Een woord dat het verband tussen zinnen aangeeft: maar (tegenstelling), want (reden), daardoor (gevolg), dus (conclusie).',
  'hoofdgedachte':'Het belangrijkste dat de schrijver in de tekst wil zeggen, in één zin.',
  'kernzin':'De zin in een alinea met de belangrijkste informatie. Vaak de eerste zin.',
  'alinea':'Een stukje tekst over één deelonderwerp. Tussen alinea\'s staat een witregel of een inspringing.',
  'standpunt':'De mening die de schrijver verdedigt.',
  'tegenargument':'Een argument tegen het standpunt van de schrijver.',
  'drogreden':'Een argument dat overtuigend lijkt, maar niet deugt.',
  'synoniem':'Een woord met (bijna) dezelfde betekenis: blij en vrolijk.',
  'figuurlijk':'Niet echt bedoeld, maar als beeld: "Hij heeft een hart van goud."',
  'tekstdoel':'Waarom iemand de tekst schreef: informeren, overtuigen, amuseren of instrueren.',
  'tekstsoort':'Het soort tekst: verhaal, nieuwsbericht, betoog, uitleg, instructie, brief.',
  'verkleinwoord':'Een woord voor iets kleins: huisje, boompje, bloemetje.',
  'samenstelling':'Een woord dat uit twee (of meer) woorden bestaat: voetbal + veld = voetbalveld.',
  'voorvoegsel':'Een stukje voor een woord dat de betekenis verandert: on- (oneerlijk), ver- (verkopen).',
  'achtervoegsel':'Een stukje achter een woord: -heid (vrijheid), -baar (leesbaar), -lijk (eerlijk).',
  'klankgroep':'Een stukje van een woord dat je in één keer zegt: ba-naan, bak-ker.',
};
const WOORD_RE = new RegExp('\\b('+Object.keys(WOORDEN).sort((a,b)=>b.length-a.length).map(w=>w.replace(/ /g,'\\s')).join('|')+')\\b','i');
function woordenMarkeren(root){
  if(!root) return; const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement&&!n.parentElement.closest('button,abbr,.term,svg,input,select,textarea,script')?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT});
  const nodes=[]; while(w.nextNode()) nodes.push(w.currentNode);
  const gehad=new Set();
  nodes.forEach(n=>{ const m=n.nodeValue.match(WOORD_RE); if(!m) return; const k=m[1].toLowerCase().replace(/\s+/g,' '); if(gehad.has(k)||!WOORDEN[k]) return; gehad.add(k);
    const r=document.createRange(); r.setStart(n,m.index); r.setEnd(n,m.index+m[1].length);
    const s=document.createElement('button'); s.type='button'; s.className='term'; s.textContent=m[1]; s.title=WOORDEN[k]; s.onclick=e=>{ e.preventDefault(); toonWoord(k) }; r.deleteContents(); r.insertNode(s) });
}
function toonWoord(k){ melding(`<b>${esc(k)}</b>: ${esc(WOORDEN[k])}`) }
// voorlezen: met de stem Aoede (Google, via de stemserver van Op Niveau, zie aoede.js), anders met de Nederlandse stem van het apparaat.
// Alleen de opgavetekst gaat naar de server, nooit gegevens van de leerling. Elke zin wordt op het apparaat bewaard, zodat hij maar één keer tekens kost.
let STEM={uit:false,audio:null,bezig:false,actief:(()=>{ try{ return localStorage.getItem('nton-stem-actief')==='1' }catch(e){ return false } })()};
function voorleesTekst(){
  const el=document.querySelector('#qbody'); if(!el) return '';
  const kloon=el.cloneNode(true); kloon.querySelectorAll('svg,input,select,.dicteeknop,#padTerug,.l').forEach(x=>x.remove());
  if(Q&&Q.it&&Q.it.dom==='L'&&Q.it.niv<=2) kloon.querySelectorAll('.leestekst').forEach(x=>x.remove());   // zelf lezen is hier de oefening
  kloon.querySelectorAll('.optie,.sabstap,li').forEach(o=>{ o.textContent=' '+o.textContent.trim().replace(/[.?!]?$/,'. ') }); kloon.querySelectorAll('p,div,h2,h3').forEach(e=>e.append(' '));
  return kloon.textContent.replace(/…+|_{2,}/g,' puntje puntje puntje ').replace(/\s+/g,' ').trim();
}
function stopVoorlezen(){ try{ aoedeStop() }catch(e){} try{ if(STEM.audio){ STEM.audio.pause(); STEM.audio=null } }catch(e){} try{ speechSynthesis.cancel() }catch(e){} STEM.bezig=false }
const bezigMetVoorlezen=()=>STEM.bezig||AOEDE.bezig||!!(window.speechSynthesis&&speechSynthesis.speaking);
// dictee: één woord of zin uitspreken (rustig tempo)
// stem Aoede (aoede.js), anders de stem van het apparaat; met een meeloopbalk
function spreek(t){ stopVoorlezen(); const r=Math.min(t.length>120?.9:.8,leesTempo()); aoedeLees([{taal:'nl',t}],{tempo:r,aoedeTempo:Math.max(.75,Math.min(1,r+.05)),stem:()=>_stem||besteStem()}) }
function voorlezen(){
  if(bezigMetVoorlezen()){ stopVoorlezen(); return }
  const t=voorleesTekst(); if(!t) return;
  // stem Aoede (aoede.js), met een meeloopbalk; zinnen die niet lukken leest het apparaat voor
  aoedeLees([{taal:'nl',t}],{tempo:leesTempo(),aoedeTempo:roosTempo(),stem:()=>_stem||besteStem()});
}
const STEM_SLEUTEL='nton-stem';
// ----- stem van het apparaat: altijd een Nederlandse (nl-NL) stem, rustig tempo -----
// Veel apparaten hebben ook een Vlaamse stem (nl-BE, bv. "Ellen" op iPad/Mac, "Arnaud"/"Dena" in Edge). Die kwam vaak als eerste
// uit de lijst. We geven daarom elke stem punten en kiezen de beste uit Nederland. Chrome laadt de stemmen pas na een moment in.
const STEM_VL=/belg|vlaams|flemish|ellen|arnaud|dena\b/i;
const STEM_GEK=/\b(albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|pipe organ|superstar|trinoids|whisper|wobble|zarvox|deranged|hysterical|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley)\b/i;
function stemScore(v){
  const lang=String(v.lang||'').replace('_','-').toLowerCase(), naam=String(v.name||'');
  if(!/^nl/.test(lang)&&!/dutch|nederlands/i.test(naam)) return -1;
  if(STEM_GEK.test(naam)) return -1;   // zing- en grapstemmen van de Mac: nooit kiezen
  let p=10;
  if(lang==='nl-nl') p+=100; else if(lang!=='nl-be') p+=40;
  if(lang==='nl-be'||STEM_VL.test(naam)) p-=8;     // Vlaams: alleen als er niets anders is
  if(/natural|online|neural|premium|enhanced|verbeterd/i.test(naam)) p+=25;     // Edge/Safari: de mooiere stemmen
  if(/google/i.test(naam)) p+=20;                                               // Chrome en Chromebook: "Google Nederlands"
  if(/xander|claire|fenna|colette|maarten|laura|frank|hanna|ruben/i.test(naam)) p+=8;
  return p;
}
let _stem=null, _stemGezocht=false;
function besteStem(){
  if(!('speechSynthesis' in window)) return null;
  const lijst=speechSynthesis.getVoices()||[]; if(!lijst.length) return null;
  let beste=null, top=-1; lijst.forEach(v=>{ const p=stemScore(v); if(p>top){ top=p; beste=v } });
  _stemGezocht=true; _stem=top>=0?beste:null; return _stem;
}
function stemmenKlaar(){
  return new Promise(ok=>{
    if(!('speechSynthesis' in window)) return ok(null);
    if(speechSynthesis.getVoices().length) return ok(besteStem());
    let klaar=false; const af=()=>{ if(klaar) return; klaar=true; ok(besteStem()) };
    try{ speechSynthesis.addEventListener('voiceschanged',af,{once:true}) }catch(e){}
    setTimeout(af,1200);
  });
}
try{ if('speechSynthesis' in window){ speechSynthesis.getVoices(); speechSynthesis.addEventListener('voiceschanged',()=>{ _stem=null; besteStem() }) } }catch(e){}
// tempo: groep 3–4 (niveau 1–2) het rustigst, daarna iets sneller. Met de knop 🐢 kan het nog langzamer.
const leesLangzaam=()=>{ try{ if(typeof S!=='undefined'&&S&&S.leesLangzaam!==undefined) return !!S.leesLangzaam; return localStorage.getItem(STEM_SLEUTEL+'-langzaam')==='1' }catch(e){ return false } };
function zetLeesLangzaam(aan){
  try{ if(typeof S!=='undefined'&&S){ S.leesLangzaam=aan; bewaar(false) } }catch(e){}
  try{ localStorage.setItem(STEM_SLEUTEL+'-langzaam',aan?'1':'0') }catch(e){}
  const b=document.getElementById('tempoKnop'); if(b){ b.textContent=aan?'🐢 Langzaam':'🐇 Gewoon tempo'; b.classList.toggle('aan',aan) }
  if(bezigMetVoorlezen()){ stopVoorlezen(); setTimeout(()=>{ try{ voorlezen() }catch(e){} },150) }
}
function leesNiveau(){ try{ if(typeof Q!=='undefined'&&Q&&Q.it&&Q.it.niv) return Q.it.niv; if(typeof S!=='undefined'&&S&&S.niv) return S.niv }catch(e){} return 6 }
function leesTempo(){ const n=leesNiveau(); const t=n<=2?.75:n<=4?.85:.95; return leesLangzaam()?Math.round(t*.8*100)/100:t }
// ElevenLabs-stem: dezelfde verhouding, maar die stem praat van zichzelf al rustiger
const roosTempo=()=>Math.max(.7,Math.min(1,leesTempo()+.1));
function zinnen(t){ return String(t).replace(/([.!?])\s+/g,'$1\n').split('\n').map(z=>z.trim()).filter(Boolean) }   // alleen bij punt + spatie: 1.000 blijft heel
function apparaatStem(t,tempo){
  if(!('speechSynthesis' in window)){ melding('Voorlezen werkt niet in deze browser.'); return }
  const s=window.speechSynthesis; s.cancel();
  const r=tempo||leesTempo();
  STEM.bezig=true;
  stemmenKlaar().then(stem=>{
    if(!STEM.bezig) return;   // intussen gestopt
    STEM.bezig=false;
    // zin voor zin: geeft een korte rustpauze en voorkomt dat Chrome lange teksten halverwege afbreekt
    zinnen(t).forEach(z=>{ const u=new SpeechSynthesisUtterance(z); u.lang=stem?stem.lang:'nl-NL'; if(stem) try{ u.voice=stem }catch(e){} u.rate=r; u.pitch=1; s.speak(u) });
  });
}
async function stemSleutel(t){ const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('roos|'+t)); return [...new Uint8Array(b)].slice(0,16).map(x=>x.toString(16).padStart(2,'0')).join('') }
async function stemRoos(t){
  if(STEM.uit||!serverModus()||t.length>400||!window.crypto||!crypto.subtle) return false;
  try{
    const k=await stemSleutel(t), url='https://stem.natuurentechniekopniveau.local/'+k; let blob=null, cache=null;
    try{ cache=await caches.open('nton-stem'); const hit=await cache.match(url); if(hit) blob=await hit.blob() }catch(e){}
    if(!blob){
      const j=await fetch(DATA_ENDPOINT_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({actie:'tts',tekst:t})}).then(r=>r.json());
      if(!j.ok||!j.audio){ if(j.uit||j.op||/Onbekende actie/i.test(j.fout||'')){ STEM.uit=true; if(j.uit){ STEM.actief=false; try{ localStorage.removeItem('nton-stem-actief') }catch(e){} } } return false }
      const bin=atob(j.audio), u8=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) u8[i]=bin.charCodeAt(i);
      blob=new Blob([u8],{type:j.mime||'audio/mpeg'});
      try{ if(cache) await cache.put(url,new Response(blob.slice(0),{headers:{'Content-Type':blob.type}})) }catch(e){}
    }
    if(!STEM.bezig) return true;   // intussen gestopt
    const a=new Audio(URL.createObjectURL(blob)); STEM.audio=a; try{ a.preservesPitch=true; a.playbackRate=roosTempo() }catch(e){} a.onended=()=>{ STEM.bezig=false; STEM.audio=null };
    await a.play(); if(!STEM.actief){ STEM.actief=true; try{ localStorage.setItem('nton-stem-actief','1') }catch(e){} } return true;
  }catch(e){ return false }
}
// ----- docent: voorleesstem aan/uit en verbruik -----
async function docStem(aan){
  if(DOC.data&&DOC.data.lokaal){ melding('Dit werkt alleen met de server.'); return }
  try{ DOC.stem=await api('steminstelling',Object.assign({docentcode:DOC.code},aan===undefined?{}:{aan})); if(aan!==undefined){ STEM.uit=!aan } go('docentStem') }
  catch(e){ melding(/Onbekende actie/i.test(e.message)?'Implementeer eerst de nieuwe versie van Code.gs.':esc(e.message)) }
}
SCHERMEN.docentStem=function(){
  const s=DOC.stem||{}; const pct=s.max?Math.round(100*s.gebruikt/s.max):0;
  return `<div class="wrap smal"><div class="top"><h1>Voorleesstem</h1><button class="knop zacht klein" onclick="go('docent')">← Terug</button></div><div class="kaart">
   <p style="margin-top:0">Status: <b>${!s.ingesteld?'nog niet ingesteld':s.aan?'aan (stem van ElevenLabs)':'uit (stem van het apparaat)'}</b></p>
   ${s.ingesteld?`<p>Verbruik deze maand: <b>${s.gebruikt} van ${s.max}</b> tekens (${pct}%).</p>${balk(pct,'var(--knop)')}<p class="zacht klein">Is het maximum bereikt, dan leest de app voor met de stem van het apparaat. Een zin die al eens is voorgelezen, kost op hetzelfde apparaat geen tekens meer.</p>`:
   `<p class="zacht">Vul in Apps Script bij Projectinstellingen › Scripteigenschappen <b>ELEVENLABS_KEY</b> en <b>ELEVENLABS_VOICE</b> in en implementeer opnieuw.</p>`}
   ${s.fout?`<p class="zacht klein">Laatste melding van ElevenLabs: ${esc(s.fout)}</p>`:''}
   <div class="voet" style="justify-content:flex-start">${s.ingesteld?(s.aan?`<button class="knop zacht" onclick="docStem(false)">Stem uitzetten</button>`:`<button class="knop" onclick="docStem(true)">Stem aanzetten</button>`):''}<button class="knop zacht" onclick="docStem()">Vernieuwen</button></div></div></div>`;
};

// ===== Docentendashboard: klassenoverzicht, leerlingdetail, hardnekkige fouten, klasinstellingen en export =====
let DOC={code:'',data:null,klas:''};
function metStaat(st,f){ const oud=S; S=Object.assign(nieuweStaat(),st); try{ return f() } finally { S=oud } }

SCHERMEN.docentLogin=function(){
  if(gsMaster()&&serverModus()&&!DOC.data&&!DOC.masterBezig){ DOC.masterBezig=true; setTimeout(()=>masterIn(gsMasterCode(),true),0) }
  return `<div class="wrap" style="max-width:520px"><div class="kaart"><span class="eyebrow" style="color:var(--knop)">Docent</span><h2 style="margin:6px 0 10px">Docentendashboard</h2>
   ${serverModus()?`<label class="label">Docentcode</label><input type="password" id="dCode" autocomplete="off" autocapitalize="off" onkeydown="if(event.key==='Enter')docentIn()"><div class="voet"><button class="knop vol" onclick="docentIn()">Inloggen</button></div>`:
   `<p class="zacht">Testmodus: er is nog geen server ingesteld. Je ziet alleen de leerling op dit apparaat.</p><div class="voet"><button class="knop vol" onclick="docentLokaal()">Bekijk leerling op dit apparaat</button></div>
   <label class="label">Ontwikkelaarscode</label><input type="password" id="dCode" autocomplete="off" autocapitalize="off" onkeydown="if(event.key==='Enter')docentIn()"><div class="voet"><button class="knop zacht" onclick="docentIn()">Ontgrendel</button></div>`}
   <div class="voet" style="justify-content:flex-start"><button class="terug" onclick="go(S&&S.naam?'home':'inloggen')">← Terug</button></div></div></div>`;
};
async function docentIn(){
  const code=$('#dCode')?$('#dCode').value.trim():''; if(!code) return;
  if(/^demo$/i.test(code)) return docentDemo();
  if(await gsMasterIn(code)) return masterIn(gsMasterCode(),false);
  try{ const j=await api('overzicht',{docentcode:code}); DOC.code=code; DOC.data=j; go('docent') }catch(e){ melding(esc(e.message)) }
}
// master-ontwikkelaarscode (master.js): ontwikkelaarsmodus aan en, als de server de code kent, het docentendashboard
// auto = vanzelf ingelogd met de opgeslagen code: dan de ontwikkelaarsmodus niet opnieuw aanzetten
async function masterIn(code,auto){
  if(!DEV&&!auto){ if(!devZetAan()){ melding('Opslaan lukt niet op dit apparaat.'); return } location.hash=serverModus()?'#docent':''; location.reload(); return }
  if(!serverModus()) return go(DEV?'dev':'docentLogin');
  try{ const j=await api('overzicht',{docentcode:code}); DOC.code=code; DOC.data=j; go('docent') }
  catch(e){ go(DEV?'dev':'docentLogin'); melding((DEV?'Ontwikkelaarsmodus staat aan. ':'')+'Docentendashboard: '+esc(e.message)+' (zet MASTER_CODE in de scripteigenschappen van de server).') }
}
// demo voor een presentatie: verzonnen leerlingen (alleen nummers), niets naar een server
function docentDemo(){
  let z=17; const rnd=()=>(z=(z*9301+49297)%233280)/233280; const kl=['groep 6','groep 7']; const L=[];
  kl.forEach(k=>{ const g=+k.split(' ')[1]; for(let i=1;i<=26;i++){ const nr=String(i).padStart(2,'0'), niv=Math.max(1,Math.min(8,g-2+Math.round((rnd()-.45)*3))), pc=()=>Math.round(25+rnd()*72);
    const r={'Leerling-ID':`G${g}-${nr}`,'Naam':`Groep ${g} nr ${nr}`,'Klas':k,'Herstelcode':'demo','Laatst gezien':Date.now()-Math.floor(rnd()*6)*864e5,'Huidig niveau':niv,'Hoogst ontgrendeld':niv,
      'Oefentijd totaal (min)':Math.round(60+rnd()*400),'Oefentijd deze week (min)':Math.round(rnd()*75),'Opgaven gemaakt':Math.round(40+rnd()*600),'Open fouten':Math.round(rnd()*12),'Zeker én fout (open)':Math.round(rnd()*4),'Toetsen geslaagd':Math.round(rnd()*2),Signalen:[]};
    KOLOM.forEach(c=>r[c]=pc()); L.push(r) } });
  DOC.code='DEMO'; DOC.klas=''; DOC.data={klassen:kl,leerlingen:L,topfouten:[],klasinst:{},lokaal:true,demo:true}; go('docent');
}
function docentLokaal(){
  if(!S||!S.naam){ melding('Er staat geen leerling op dit apparaat.'); return }
  const r={'Leerling-ID':S.id,'Naam':S.naam,'Klas':S.klas,'Herstelcode':S.code,'Laatst gezien':S.upd,'Huidig niveau':S.niv,'Hoogst ontgrendeld':S.max,'Oefentijd totaal (min)':Math.round(S.tijd/60),'Oefentijd deze week (min)':Math.round((S.week[weekId()]||0)/60),'Opgaven gemaakt':S.aantal,
    ...Object.fromEntries(DOMEINEN.map(d=>[d.naam+' %',domB(S.niv,d.id)])),'Open fouten':fbOpen().length,'Zeker én fout (open)':fbOpen().filter(([k,f])=>f.zf).length,'Toetsen geslaagd':Object.keys(S.diplomas).length};
  DOC.data={klassen:KLASSEN,leerlingen:[r],topfouten:[],klasinst:{},lokaal:true}; go('docent');
}
async function docentVernieuw(){ if(DOC.data&&DOC.data.lokaal) return docentLokaal(); try{ DOC.data=await api('overzicht',{docentcode:DOC.code}); go('docent') }catch(e){ melding(esc(e.message)) } }

const KOLOM=['Lezen %','Woordenschat %','Spelling %','Grammatica en schrijven %'];
SCHERMEN.docent=function(){
  if(!DOC.data) return SCHERMEN.docentLogin();
  const d=DOC.data; const ll=d.leerlingen.filter(l=>!DOC.klas||l.Klas===DOC.klas).sort((a,b)=>String(a.Klas).localeCompare(String(b.Klas))||String(a.Naam).localeCompare(String(b.Naam)));
  const pc=v=>v===''||v==null?'<td class="zacht">–</td>':`<td><span class="pctcel ${v>=80?'hoog':v<50?'laag':''}">${v}%</span></td>`;
  const perNiv={}; ll.forEach(l=>{ const n=l['Huidig niveau']||0; perNiv[n]=(perNiv[n]||0)+1 });
  const inst=DOC.klas&&d.klasinst?d.klasinst[DOC.klas]:null;
  return `<div class="wrap"><div class="top"><h1>Docentendashboard</h1><button class="knop zacht klein" onclick="docentVernieuw()">↻ Vernieuwen</button><button class="knop zacht klein" onclick="docAnalyse()">Analyse van de vragen</button><button class="knop zacht klein" onclick="docEffect()">Effectmeting</button><button class="knop zacht klein" onclick="docStem()">Voorleesstem</button><button class="knop zacht klein" onclick="exportCsv()">CSV</button><button class="knop zacht klein" onclick="exportJson()">JSON</button>${d.lokaal?'':(DEV?'<button class="knop zacht klein" onclick="go(\'dev\')">🛠 Ontwikkelaar</button>':'<button class="knop zacht klein" onclick="devAan()">🛠 Ontwikkelaarsmodus</button>')}</div>
   <div class="nivkeuze klassen"><button class="${!DOC.klas?'aan':''}" onclick="DOC.klas='';go('docent')">Alle klassen</button>${d.klassen.map(k=>`<button class="${DOC.klas===k?'aan':''}" onclick="DOC.klas='${esc(k)}';go('docent')">${esc(k)}</button>`).join('')}</div>
   <div class="statstrook" style="margin:16px 0 22px"><div><small>Leerlingen</small><span class="getal">${ll.length}</span></div><div><small>Gemiddeld niveau</small><span class="getal">${ll.length?nl(ll.reduce((s,l)=>s+(+l['Huidig niveau']||0),0)/ll.length,1):'–'}</span></div><div><small>Opgaven deze selectie</small><span class="getal">${ll.reduce((s,l)=>s+(+l['Opgaven gemaakt']||0),0)}</span></div><div><small>Verdeling niveaus</small><span class="klein">${Object.keys(perNiv).sort().map(n=>`N${n}: ${perNiv[n]}`).join(' · ')||'–'}</span></div></div>
   ${inst?`<div class="kaart" style="margin-bottom:18px"><b>Instellingen ${esc(DOC.klas)}</b> <label style="margin-left:16px"><input type="checkbox" ${inst.toetsVrij?'checked':''} onchange="klasInst('${esc(DOC.klas)}',this.checked)"> Niveautoets mag automatisch open</label>${opdrachtDocentHtml(DOC.klas,inst)}</div>`:''}
   ${serverMeldingHtml()}
   ${terugblikHtml(d)}
   ${signaalSamenvatting(ll)}
   <div class="kaart tabelwrap"><table><thead><tr><th>Naam</th><th>Klas</th><th>Niveau</th>${KOLOM.map(k=>`<th>${k.replace(' %','').replace('Grammatica en schrijven','Zinnen')}</th>`).join('')}<th>Open fouten</th><th>Zeker&nbsp;én&nbsp;fout</th><th>Toetsen</th><th>Min. week</th><th>Laatst</th><th>Signalen</th><th>ID / code</th></tr></thead><tbody>
   ${ll.map(l=>`<tr class="klik" onclick="docentLeerling('${esc(l['Leerling-ID'])}')"><td><b>${esc(l.Naam)}</b></td><td>${esc(l.Klas)}</td><td><b>${l['Huidig niveau']||'–'}</b></td>${KOLOM.map(k=>pc(l[k])).join('')}<td>${l['Open fouten']||0}</td><td>${l['Zeker én fout (open)']?`<b style="color:var(--fout)">${l['Zeker én fout (open)']}</b>`:0}</td><td>${l['Toetsen geslaagd']||0}</td><td>${l['Oefentijd deze week (min)']||0}</td><td>${datumKort(l['Laatst gezien'])}</td><td class="klein">${signalenHtml(l)}</td><td class="zacht klein">${esc(l['Leerling-ID'])}<br>${esc(l.Herstelcode||'')}</td></tr>`).join('')||'<tr><td colspan="13" class="zacht">Nog geen leerlingen.</td></tr>'}
   </tbody></table></div>
   ${d.topmisc&&d.topmisc.length?`<h2 class="sectie">Denkfouten${DOC.klas?' in '+esc(DOC.klas):''}</h2><p class="zacht klein">Fouten gegroepeerd per misconceptie, over alle leerdoelen heen. Begin bij de bovenste: die komt bij de meeste leerlingen voor.</p><div class="kaart tabelwrap"><table><thead><tr><th>Denkfout</th><th>Leerlingen</th><th>Keer</th><th>Waarvan zeker</th><th>Komt voor bij</th><th>Tip voor een mini-instructie</th></tr></thead><tbody>${d.topmisc.map(t=>`<tr><td><b>${esc(t.naam)}</b></td><td>${t.leerlingen}</td><td>${t.keer}</td><td>${t.zeker}</td><td class="klein">${t.leerdoelen.map(x=>esc(LD[x]?LD[x].naam:x)).join('<br>')}</td><td class="klein">${esc(misTip(t.naam))}</td></tr>`).join('')}</tbody></table></div>`:''}
   ${instructieGroepjesHtml(d)}
   ${d.topfouten&&d.topfouten.length?`<h2 class="sectie">Hardnekkigste fouten${DOC.klas?' in '+esc(DOC.klas):''}</h2><div class="kaart tabelwrap"><table><thead><tr><th>Leerdoel</th><th>Niveau</th><th>Domein</th><th>Keer fout</th><th>Waarvan zeker</th><th>Leerlingen</th></tr></thead><tbody>${d.topfouten.map(t=>`<tr><td>${esc(LD[t.leerdoel]?LD[t.leerdoel].naam:t.leerdoel)}</td><td>${t.niveau}</td><td>${esc(t.domein)}</td><td>${t.keer}</td><td>${t.zeker}</td><td>${t.leerlingen}</td></tr>`).join('')}</tbody></table></div>`:''}
   </div>`;
};
// ---------- signalen: wie oefent niet, wie zit vast, wie klikt zonder te lezen ----------
function signalenVan(l){ const s=[]; const laatst=+l['Laatst gezien']||0;
  if(laatst&&Date.now()-laatst>7*DAG) s.push({k:'stil',t:`${Math.floor((Date.now()-laatst)/DAG)} dagen niet geoefend`});
  (l.Signalen||[]).forEach(x=>{ const t=String(x.tekst||''); s.push({k:/^vastgelopen/.test(t)?'vast':/^snel/.test(t)?'snel':'overig',t:(/^vastgelopen/.test(t)?'Vastgelopen':/^snel/.test(t)?'Klikt snel zonder te lezen':t.split(' · ')[0])+' ('+datumKort(x.tijd)+')'}) });
  return s }
function signalenHtml(l){ const s=signalenVan(l); return s.length?s.map(x=>`<span class="chip ${x.k==='stil'?'zacht':'rood'}" title="${esc(x.t)}">${esc(x.t)}</span>`).join(' '):'' }
function signaalSamenvatting(ll){ const tel=k=>ll.filter(l=>signalenVan(l).some(x=>x.k===k)).length; const a=tel('stil'),b=tel('vast'),c=tel('snel'); if(!a&&!b&&!c) return '';
  return `<div class="kaart melden" style="margin-bottom:18px"><b>Signalen:</b> ${[b?`${b} leerling(en) vastgelopen (minder dan 40% goed in de laatste 10 opgaven)`:'',c?`${c} leerling(en) klikken snel zonder te lezen`:'',a?`${a} leerling(en) al een week niet geoefend`:''].filter(x=>x).join(' · ')}. Zie de kolom Signalen.</div>` }

// ---------- opdracht klaarzetten voor een klas ----------
function opdrachtDocentHtml(klas,inst){ const o=inst.opdracht; const nivs=NIVEAUS.map(x=>`<option value="${x.n}">Niveau ${x.n} · ${esc(x.ref)}</option>`).join('');
  return `<div style="margin-top:12px"><b>Opdracht voor de klas</b> ${o?`<span class="chip">${esc(o.titel)}${o.tot?' · tot '+esc(o.tot):''}</span> <button class="knop zacht klein" onclick="opdrachtOpslaan('${esc(klas)}',null)">Opdracht weghalen</button>`:'<span class="zacht klein">geen</span>'}
   <div class="opdrachtform" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><select id="oNiv" onchange="opdrachtLeerdoelen()" aria-label="Niveau">${nivs}</select><select id="oDom" onchange="opdrachtLeerdoelen()" aria-label="Domein"><option value="">Alle domeinen</option>${DOMEINEN.map(d=>`<option value="${d.id}">${d.naam}</option>`).join('')}</select><select id="oLd" aria-label="Leerdoel"><option value="">Alle leerdoelen</option></select><input type="number" id="oN" value="10" min="5" max="40" style="width:80px" aria-label="Aantal opgaven"><input type="date" id="oTot" aria-label="Tot en met"><button class="knop klein" onclick="opdrachtOpslaan('${esc(klas)}')">Klaarzetten</button></div>
   <p class="zacht klein">Leerlingen zien de opdracht bovenaan hun dashboard tot en met de datum. Tip: zet een opdracht klaar bij het blok dat de klas nu in de methode heeft.</p></div>` }
function opdrachtLeerdoelen(){ const n=+$('#oNiv').value, d=$('#oDom').value; $('#oLd').innerHTML='<option value="">Alle leerdoelen</option>'+LDS.filter(l=>l.niv===n&&(!d||l.dom===d)).map(l=>`<option value="${l.id}">${esc(l.naam)}</option>`).join('') }
async function opdrachtOpslaan(klas,leeg){
  let opdracht=null;
  if(leeg!==null){ const niv=+$('#oNiv').value, dom=$('#oDom').value, ld=$('#oLd').value; const titel=ld?LD[ld].naam:dom?`${DOM[dom].naam} · Niveau ${niv}`:`Niveau ${niv} gemengd`;
    opdracht={titel,niv,dom:ld?LD[ld].dom:dom||undefined,ld:ld||undefined,n:+$('#oN').value||10,tot:$('#oTot').value||undefined} }
  try{ const j=await api('klasinstelling',{docentcode:DOC.code,klas,opdracht}); DOC.data.klasinst[klas]=j.klasinst; melding(opdracht?'Opdracht klaargezet.':'Opdracht weggehaald.'); go('docent') }catch(e){ melding(esc(e.message)) }
}
async function klasInst(klas,vrij){ try{ const j=await api('klasinstelling',{docentcode:DOC.code,klas,toetsVrij:vrij}); DOC.data.klasinst[klas]=j.klasinst; melding('Opgeslagen') }catch(e){ melding(esc(e.message)) } }
async function docentLeerling(id){
  let j;
  if(DOC.data.demo&&(!S||!S.naam)){ melding('In de demo zijn de leerlingen verzonnen. Kies op de startpagina "Bekijk de demo" om als leerling rond te kijken.',7000); return }
  if(DOC.data.lokaal) j={leerling:{id:S.id,naam:S.naam,klas:S.klas,code:S.code},staat:S,fouten:[],toetsen:S.toetsen.map(t=>({'Datum/tijd':t.tijd,'Niveau':t.niveau,'Poging':t.poging,'Totaal %':t.totaal,'Geslaagd':t.geslaagd?'ja':'nee','Terug naar domeinen':(t.terug||[]).map(d=>DOM[d].naam).join(', ')}))};
  else try{ j=await api('leerling',{docentcode:DOC.code,id}) }catch(e){ melding(esc(e.message)); return }
  DOC.detail=j; go('docentLeerling');
}
SCHERMEN.docentLeerling=function(){
  const j=DOC.detail; const st=j.staat||{};
  return metStaat(st,()=>{
    const n=S.niv||1; const open=fbOpen().sort((a,b)=>(b[1].zf-a[1].zf)||(b[1].keer-a[1].keer));
    return `<div class="wrap"><div class="top"><button class="terug" onclick="go('docent')">← Klassenoverzicht</button><h1>${esc(j.leerling.naam)}</h1><span class="chip">${esc(j.leerling.klas)}</span><span class="chip">Niveau ${S.niv||'–'}</span><button class="knop zacht klein" onclick="exportLeerling()">JSON</button></div>
    <p class="zacht">ID ${esc(j.leerling.id)} · herstelcode ${esc(j.leerling.code)} · ${S.aantal||0} opgaven · ${Math.round((S.tijd||0)/60)} minuten · instaptoets: ${S.plaatsing?`Niveau ${S.plaatsing.niv} (${datumKort(S.plaatsing.tijd)})${S.plaatsing.profiel?' · per domein: '+DOMEINEN.map(d=>d.kort+' '+S.plaatsing.profiel[d.id]).join(', '):''}`:'nog niet gemaakt'}</p>
    ${docentExtraHtml()}
    <div class="gotdash docent"><aside class="kaart totaal"><h3 class="kaartkop">Niveau ${n}</h3>${ringenSvg(DOMEINEN.map(d=>({b:domB(n,d.id),k:d.k})),nivB(n)+'%')}
      <div class="legenda">${DOMEINEN.map(d=>`<span><i style="background:${d.k}"></i>${d.kort} ${domB(n,d.id)}%</span>`).join('')}</div></aside>
     <div class="kaart"><h3 class="kaartkop">Voortgang per niveau</h3><div class="tabelwrap"><table><thead><tr><th>Niveau</th>${DOMEINEN.map(d=>`<th>${d.kort}</th>`).join('')}<th>Toets</th></tr></thead><tbody>${NIVEAUS.filter(x=>x.n<=Math.max(n,S.max||0)).map(x=>`<tr><td><b>${x.n}</b> <small class="zacht">${x.ref}</small></td>${DOMEINEN.map(d=>`<td>${domB(x.n,d.id)}%</td>`).join('')}<td>${S.diplomas[x.n]?'🎓 '+S.diplomas[x.n].score+'%':''}</td></tr>`).join('')}</tbody></table></div>
      <h3 class="kaartkop" style="margin-top:18px">Onderdelen op Niveau ${n}</h3>${DOMEINEN.map(d=>`<p class="klein" style="margin:4px 0"><b style="color:${d.k}">${d.kort}:</b> ${SUBDOMEINEN[d.id].map(s=>{const b=subB(n,d.id,s.id);return b===null?'':`${esc(s.naam)} ${b}%`}).filter(x=>x).join(' · ')}</p>`).join('')}</div></div>
    <h2 class="sectie">Foutenbank (open)</h2><div class="kaart tabelwrap"><table><thead><tr><th></th><th>Leerdoel</th><th>Niveau</th><th>Domein</th><th>Keer fout</th><th>Laatste antwoord</th><th>Goed</th><th>Herhaald goed</th></tr></thead><tbody>${open.map(([k,f])=>`<tr><td>${f.zf?'<b style="color:var(--fout)" title="Zeker én fout">!</b>':''}</td><td>${esc(LD[k].naam)}</td><td>${LD[k].niv}</td><td>${DOM[LD[k].dom].kort}</td><td>${f.keer||1}</td><td>${esc(f.gegeven||'')}</td><td>${esc(f.juist||'')}</td><td>${f.rij||0}/${f.nodig}</td></tr>`).join('')||'<tr><td colspan="8" class="zacht">Geen open fouten.</td></tr>'}</tbody></table></div>
    <h2 class="sectie">Toetsen</h2><div class="kaart tabelwrap"><table><thead><tr><th>Datum</th><th>Soort</th><th>Niveau</th><th>Poging</th><th>Totaal</th><th>Geslaagd</th><th>Terug naar</th></tr></thead><tbody>${(j.toetsen||[]).slice().reverse().map(t=>`<tr><td>${datumKort(t['Datum/tijd'])}</td><td>${esc(t.Soort||'Niveautoets')}</td><td>${t.Niveau}</td><td>${t.Poging||''}</td><td>${t['Totaal %']}%</td><td>${t.Geslaagd}</td><td>${esc(t['Terug naar domeinen']||'')}</td></tr>`).join('')||'<tr><td colspan="7" class="zacht">Nog geen toetsen.</td></tr>'}</tbody></table></div>
    ${(j.fouten||[]).length?`<h2 class="sectie">Laatste fouten</h2><div class="kaart tabelwrap"><table><thead><tr><th>Datum</th><th>Niveau</th><th>Leerdoel</th><th>Vraagtype</th><th>Antwoord</th><th>Goed</th><th>Zeker/gok</th><th>Fouttype</th></tr></thead><tbody>${j.fouten.slice(-40).reverse().map(f=>`<tr><td>${datumKort(f['Datum/tijd'])}</td><td>${f.Niveau}</td><td>${esc(LD[f.Leerdoel]?LD[f.Leerdoel].naam:f.Leerdoel)}</td><td>${esc(f.Vraagtype)}</td><td>${esc(f['Gegeven antwoord'])}</td><td>${esc(f['Juiste antwoord'])}</td><td>${esc(f['Zeker/gok'])}</td><td>${esc(f.Fouttype)}</td></tr>`).join('')}</tbody></table></div>`:''}
    </div>`;
  });
};
function download(naam,tekst,type){ const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([tekst],{type})); a.download=naam; document.body.appendChild(a); a.click(); setTimeout(()=>a.remove(),100) }
function exportCsv(){
  const ll=DOC.data.leerlingen.filter(l=>!DOC.klas||l.Klas===DOC.klas); if(!ll.length) return;
  const kop=Object.keys(ll[0]); const q=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"';
  download('ntniveau-'+(DOC.klas||'alle')+'-'+vandaag()+'.csv','﻿'+[kop.map(q).join(';')].concat(ll.map(l=>kop.map(k=>q(l[k])).join(';'))).join('\n'),'text/csv');
}
function exportJson(){ download('ntniveau-'+vandaag()+'.json',JSON.stringify(DOC.data,null,1),'application/json') }
function exportLeerling(){ download('ntniveau-'+DOC.detail.leerling.id+'.json',JSON.stringify(DOC.detail,null,1),'application/json') }

// ---------- itemanalyse: welke leerdoelen zijn te makkelijk of te moeilijk? ----------
async function docAnalyse(){
  let items;
  if(DOC.data.lokaal){ items=Object.keys(S.ld).filter(k=>S.ld[k].p3).map(k=>({ld:k,pogingen:S.ld[k].p3,goed:S.ld[k].g3||0,zekerFout:S.ld[k].zf3||0,leerlingen:1})) }
  else try{ items=(await api('analyse',{docentcode:DOC.code,klas:DOC.klas})).items }catch(e){ melding(esc(e.message)); return }
  DOC.sj=null; if(!DOC.data.lokaal) try{ const j=await api('itemanalyse',{docentcode:DOC.code}); DOC.sj=j.sjablonen||[]; DOC.sjMin=j.min||30 }catch(e){ DOC.sj=null }
  DOC.analyse=items.filter(x=>LD[x.ld]).map(x=>Object.assign(x,{p:Math.round(100*x.goed/x.pogingen),zf:Math.round(100*x.zekerFout/x.pogingen)})); go('docentAnalyse');
}
const signaal = x => x.pogingen<10?['te weinig data','zacht']:x.p>=90?['erg makkelijk: eerder overslaan of naar een lager niveau','groen']:x.p<40?['erg moeilijk: extra instructie of later aanbieden','rood']:x.zf>=25?['veel zeker-fout: hardnekkige misconceptie','rood']:['passend','groen'];
SCHERMEN.docentAnalyse=function(){
  const a=(DOC.analyse||[]).slice().sort((x,y)=>LD[x.ld].niv-LD[y.ld].niv||x.p-y.p);
  return `<div class="wrap"><div class="top"><button class="terug" onclick="go('docent')">← Dashboard</button><h1>Analyse van de vragen${DOC.klas?' · '+esc(DOC.klas):''}</h1><button class="knop zacht klein" onclick="analyseCsv()">CSV</button></div>
   <p class="zacht">Per leerdoel: het percentage goed bij de <b>eerste zelfstandige poging</b> (p-waarde). Tussen 40% en 90% is een opgave goed op niveau. Gebruik dit om instructie te plannen en om de indeling van leerdoelen over niveaus bij te stellen.</p>
   ${a.length?`<div class="kaart tabelwrap"><table><thead><tr><th>Leerdoel</th><th>Niveau</th><th>Pogingen</th><th>Leerlingen</th><th>% goed</th><th>% zeker-fout</th><th>Signaal</th></tr></thead><tbody>${a.map(x=>{ const [t,k]=signaal(x); return `<tr><td>${esc(LD[x.ld].naam)}</td><td>${LD[x.ld].niv}</td><td>${x.pogingen}</td><td>${x.leerlingen}</td><td>${balk(x.p)} ${x.p}%</td><td>${x.zf}%</td><td><span class="chip ${k}">${t}</span></td></tr>` }).join('')}</tbody></table></div>`:'<div class="kaart"><p>Nog geen gegevens. Zodra leerlingen oefenen, verschijnt hier per leerdoel hoe moeilijk het is.</p></div>'}${sjabloonHtml()}</div>${VOET()}`;
};
function analyseCsv(){ download('itemanalyse-'+vandaag()+'.csv',['leerdoel;niveau;domein;pogingen;leerlingen;% goed;% zeker-fout'].concat((DOC.analyse||[]).map(x=>[x.ld,LD[x.ld].niv,LD[x.ld].dom,x.pogingen,x.leerlingen,x.p,x.zf].join(';'))).join('\n'),'text/csv') }

// ---------- automatische kwaliteitscontrole per opgavesjabloon (leerdoel + vraagvorm) ----------
const VORMNAAM={open:'Zelf schrijven',mc:'Meerkeuze',sab:'Saboteur',tik:'Woorden aantikken',volgorde:'Volgorde',koppel:'Koppel',v3:'Drie antwoorden',faded1:'Voorbeeld (fase 1)',faded2:'Invuloefening (fase 2)'};
function sjabloonHtml(){
  if(DOC.data&&DOC.data.lokaal) return '<div class="kaart"><p class="zacht">De automatische kwaliteitscontrole werkt met de gegevens van alle leerlingen in de Sheet. In de lokale test is die niet beschikbaar.</p></div>';
  if(!DOC.sj) return '<div class="kaart"><p class="zacht">De kwaliteitscontrole kon niet worden geladen. Staat de nieuwste Code.gs in Apps Script (Implementeren › Nieuwe versie)?</p></div>';
  const rang={Verdacht:0,Geblokkeerd:1,'Werkt goed':3,Actief:2,'Te weinig gegevens':4};
  const l=DOC.sj.filter(x=>x.Sjabloon).sort((a,b)=>(rang[a.Status]??4)-(rang[b.Status]??4)||(b.Pogingen||0)-(a.Pogingen||0));
  const tel=st=>l.filter(x=>x.Status===st).length;
  const knop=x=>{ const sj=esc(x.Sjabloon); return x.Docent?`<button class="knop zacht klein" onclick="zetSjabloon('${sj}','')">Automatisch</button>`:x.Status==='Geblokkeerd'?`<button class="knop klein" onclick="zetSjabloon('${sj}','vrijgegeven')">Herstel</button>`:`<button class="knop zacht klein" onclick="zetSjabloon('${sj}','geblokkeerd')">Blokkeer</button>` };
  const chip={Verdacht:'rood',Geblokkeerd:'rood','Werkt goed':'groen',Actief:'groen','Te weinig gegevens':'zacht'};
  return `<h2 style="margin-top:28px">Automatische kwaliteitscontrole</h2>
   <p class="zacht">Per opgavesjabloon (leerdoel + vraagvorm) houdt het systeem bij hoe vaak hij goed gaat, hoe lang het duurt, hoe vaak leerlingen afhaken, en of <b>sterke leerlingen</b> hem vaker goed hebben dan zwakke (discriminatie). Vanaf ${DOC.sjMin} pogingen krijgt een sjabloon dat slecht lijkt te werken de status <b>verdacht</b>. Hij wordt dan nog wel aangeboden: bekijk hem zelf (of laat een vakgenoot kijken) en kies <b>Blokkeer</b> als hij echt niet deugt. Automatisch blokkeren staat uit, omdat de aantallen in een pilot klein zijn. Sjablonen die goed onderscheiden krijgen vaker een beurt. Met <b>Herstel</b> zet je een sjabloon terug.</p>
   <div class="hteller" style="max-width:520px"><div><b>${tel('Verdacht')}</b><small>verdacht</small></div><div><b>${tel('Geblokkeerd')}</b><small>geblokkeerd</small></div><div><b>${tel('Werkt goed')}</b><small>werkt goed</small></div><div><b>${tel('Te weinig gegevens')}</b><small>te weinig gegevens</small></div></div>
   ${l.length?`<div class="kaart tabelwrap"><table><thead><tr><th>Leerdoel</th><th>Vorm</th><th>Pogingen</th><th>% goed</th><th>Discr.</th><th>Afgehaakt</th><th>Tijd</th><th>Status</th><th></th></tr></thead><tbody>${l.map(x=>{ const ld=LD[x.Leerdoel]; const n=+x.Pogingen||0, sk=+x.Overgeslagen||0;
     return `<tr><td>${esc(ld?ld.naam:x.Leerdoel)}<br><small class="zacht">Niveau ${ld?ld.niv:x.Niveau} · ${esc(x.Leerdoel)}</small></td><td>${esc(VORMNAAM[x.Vorm]||x.Vorm)}</td><td>${n}</td><td>${n?Math.round(100*(+x.Goed||0)/n)+'%':'–'}</td><td>${x.Discriminatie===''||x.Discriminatie==null?'–':nl(+x.Discriminatie,2)}</td><td>${n+sk?Math.round(100*sk/(n+sk))+'%':'–'}</td><td>${x['Gem. tijd (s)']?x['Gem. tijd (s)']+' s':'–'}</td><td><span class="chip ${chip[x.Status]||'zacht'}">${esc(x.Status||'')}</span>${x.Reden?`<br><small class="zacht">${esc(x.Reden)}</small>`:''}</td><td>${knop(x)}</td></tr>` }).join('')}</tbody></table></div>`:'<div class="kaart"><p class="zacht">Nog geen gegevens. Na elke gemaakte opgave komt er een regel bij in het tabblad Sjablonen van de Sheet.</p></div>'}`;
}
async function zetSjabloon(sj,status){
  try{ await api('sjabloonstatus',{docentcode:DOC.code,sj,status}); const j=await api('itemanalyse',{docentcode:DOC.code}); DOC.sj=j.sjablonen||[]; SJ.t=0; melding(status==='vrijgegeven'?'Sjabloon hersteld: hij wordt weer aangeboden.':status==='geblokkeerd'?'Sjabloon geblokkeerd.':'Sjabloon staat weer op automatisch.'); go('docentAnalyse') }catch(e){ melding(esc(e.message)) }
}

// Instructiegroepjes: leerlingen met dezelfde denkfout samen, plus per leerling de eigen denkfouten.
function instructieGroepjesHtml(d){
  const m=(d.topmisc||[]).filter(t=>t.wie&&t.wie.length);
  if(!m.length) return d.topmisc&&d.topmisc.length?'<p class="zacht klein">Instructiegroepjes verschijnen zodra Code.gs is bijgewerkt (nieuwe versie implementeren).</p>':'';
  const groepen=m.filter(t=>t.wie.length>=2).slice(0,6);
  const perLl={}; m.forEach(t=>t.wie.forEach(w=>{ (perLl[w.id]=perLl[w.id]||{naam:w.naam,mis:[]}).mis.push({naam:t.naam,keer:w.keer}) }));
  const ll=Object.values(perLl).sort((a,b)=>String(a.naam).localeCompare(String(b.naam)));
  return `<h2 class="sectie">Voorstel instructiegroepjes${DOC.klas?' in '+esc(DOC.klas):''}</h2><p class="zacht klein">Leerlingen met dezelfde denkfout bij elkaar. Een groepje van 3 tot 6 leerlingen, tien minuten aan de instructietafel, werkt het best. Leerlingen kunnen in meer groepjes staan: begin bij de bovenste.</p>
   <div class="groepjes">${groepen.length?groepen.map((t,i)=>`<div class="kaart"><span class="eyebrow" style="color:var(--knop)">Groepje ${i+1} · ${t.wie.length} leerlingen</span><h3 style="margin:6px 0">${esc(t.naam)}</h3><p class="klein">${t.wie.slice(0,8).map(w=>esc(w.naam)+` <span class="zacht">(${w.keer}×)</span>`).join(', ')}${t.wie.length>8?` en nog ${t.wie.length-8}`:''}</p><p class="zacht klein">${esc(misTip(t.naam))}</p></div>`).join(''):'<p class="zacht">Nog geen denkfout die bij twee of meer leerlingen voorkomt.</p>'}</div>
   <details style="margin-top:10px"><summary><b>Denkfouten per leerling</b></summary><div class="kaart tabelwrap"><table><thead><tr><th>Leerling</th><th>Denkfouten (meest voorkomend eerst)</th></tr></thead><tbody>${ll.map(l=>`<tr><td>${esc(l.naam)}</td><td class="klein">${l.mis.sort((a,b)=>b.keer-a.keer).slice(0,4).map(x=>esc(x.naam)+` (${x.keer}×)`).join(' · ')}</td></tr>`).join('')}</tbody></table></div></details>`;
}

// ---------- terugblik van vandaag: de drie meest gemaakte denkfouten, met een uitlegopgave voor op het bord ----------
function serverMeldingHtml(){
  if(!serverModus()||!serverVersie||serverVersie>=SERVER_MIN) return '';
  return `<div class="kaart servermelding"><b>De server is ouder dan de app.</b> Plak de nieuwe <code>server/Code.gs</code> in Apps Script en kies Implementeren › Implementaties beheren › bewerken › Nieuwe versie. Zet daarna bij Projectinstellingen › Scripteigenschappen je docentcode als <code>DOCENT_CODE</code>, dan blijft die bij volgende updates staan. <span class="zacht">(server ${serverVersie}, app vraagt ${SERVER_MIN})</span></div>`;
}
function terugblikHtml(d){
  if(!d.topmiscVandaag) return '';   // oude server
  const t=d.topmiscVandaag.slice(0,3); const waar=DOC.klas?' in '+esc(DOC.klas):'';
  if(!t.length) return `<div class="kaart" style="margin-bottom:18px"><h3 class="kaartkop">Terugblik van vandaag</h3><p class="klein zacht" style="margin:0">Vandaag nog geen denkfouten${waar}. Vernieuw aan het eind van de les.</p></div>`;
  DOC.terug=t;
  return `<div class="kaart" style="margin-bottom:18px"><h3 class="kaartkop">Terugblik van vandaag${waar}</h3>
    <p class="klein zacht" style="margin:0 0 8px">De denkfouten die vandaag het vaakst voorkwamen. Bespreek de bovenste klassikaal: zet een uitlegopgave op het bord, laat leerlingen eerst zelf antwoorden en toon dan de uitleg met de denkfout ernaast.</p>
    ${t.map((x,i)=>{ const ld=(x.leerdoelen||[]).find(k=>LD[k]);
      return `<div class="rij" style="align-items:flex-start;gap:12px"><div style="flex:1"><b>${i+1}. ${esc(x.naam)}</b> <span class="zacht klein">· ${x.leerlingen} leerling${x.leerlingen===1?'':'en'}, ${x.keer} keer${x.zeker?`, ${x.zeker} keer zeker`:''}${ld?` · vooral bij ${esc(LD[ld].naam)}`:''}</span><div class="klein">${esc(misTip(x.naam))}</div></div>${ld?`<button class="knop klein" onclick="bordOpgave('${ld}',${i})">Op het bord</button>`:''}</div>` }).join('')}</div>`;
}
function bordOpgave(ldId,i){
  const ld=LD[ldId]; if(!ld) return;
  const it=maakItem(ldId,{trede:3,vorm:ld.opties?'mc':'open',bron:'bord'});
  const juist=it.vorm==='mc'?((it.opties||[]).find(o=>o.goed)||{}).t:(ld.antw?antwTekst(ld,it.v):'');
  const naam=DOC.terug&&DOC.terug[i]?DOC.terug[i].naam:'';
  const oud=$('#bord'); if(oud) oud.remove();
  const el=document.createElement('div'); el.id='bord'; el.className='bord';
  el.innerHTML=`<div class="wrap"><span class="eyebrow">${esc(naam||'Uitlegopgave')} · Niveau ${ld.niv} · ${esc(ld.naam)}</span>
    ${it.tekst?`<div class="leestekst">${it.tekst}</div>`:''}<div class="vraag" style="margin-top:12px">${it.vraag}${it.dictee?` <span class="zacht">(dictee: ${esc(it.dictee)})</span>`:''}</div>${it.fig?`<div class="figuur">${it.fig}</div>`:''}
    ${it.vorm==='mc'?`<ol type="A" class="vraag" style="font-size:clamp(18px,2vw,26px)">${it.opties.map(o=>`<li>${o.t}</li>`).join('')}</ol>`:''}
    <div id="bordUit" hidden style="margin-top:18px"><div class="fb goed"><b>Antwoord: ${juist||'zie de uitwerking'}</b></div>${uitwerkingHtml(it)||`<p>${ld.uitleg}</p>`}${contrastHtml(it)}</div>
    <div class="bordvoet"><button class="knop" onclick="const u=$('#bordUit');u.hidden=!u.hidden;this.textContent=u.hidden?'Toon de uitwerking':'Verberg de uitwerking'">Toon de uitwerking</button><button class="knop zacht" onclick="bordOpgave('${ldId}',${i})">Andere opgave</button><button class="knop zacht" onclick="$('#bord').remove()">Sluiten</button></div></div>`;
  document.body.appendChild(el); try{ toegankelijk(el) }catch(e){}
}

// ===== Ouderoverzicht: wekelijks rapportje (sterk, moeite, tip voor thuis), te printen of te delen =====
// Gebruikt alleen wat al op het apparaat staat; er worden geen nieuwe persoonsgegevens verzameld.
// Tips: samen lezen en praten over wat je leest is thuis het krachtigst (veel en gevarieerd lezen, woorden in context).
const THUISTIP = {
  woordlezen:['Lees elke dag tien minuten samen hardop: om de beurt een zin of een bladzijde. Wijs mee met je vinger.','Laat korte teksten in huis lezen: boodschappenlijst, verpakkingen, borden op straat.'],
  letterlijk:['Stel na het voorlezen een paar vragen: wie, wat, waar, wanneer? Zoek het antwoord samen terug in de tekst.','Lees samen een nieuwsbericht (bijvoorbeeld het Jeugdjournaal of NOS) en laat vertellen wat er precies gebeurde.'],
  afleiden:['Vraag tijdens het lezen: hoe voelt deze persoon zich? Hoe weet je dat? Het staat er niet letterlijk, maar je kunt het afleiden.','Laat voorspellen: wat gebeurt er hierna, en waarom denk je dat?'],
  hoofdzaak:['Laat na het lezen in één zin vertellen waar de tekst over ging. Kort samenvatten is lastig en heel leerzaam.','Kijk samen naar de titel en de tussenkopjes vóór het lezen: waar gaat dit over, wat weet je er al van?'],
  verbanden:['Let samen op woorden als omdat, daardoor, maar en toch. Vraag: wat is hier de oorzaak en wat het gevolg?','Vraag bij woorden als "hij", "dit" of "daar": naar wie of wat verwijst dat?'],
  kritisch:['Bespreek reclames of filmpjes: wat wil de maker dat je doet of denkt? Is dit een feit of een mening?','Voer samen een kleine discussie aan tafel: wat vind je, en welk argument heb je daarvoor?'],
  fictie:['Lees samen een boek en praat erover: wie vind je het leukste personage, en waarom? Wat had jij gedaan?','Laat je kind een boek kiezen dat het zelf leuk vindt; plezier in lezen is de beste voorspeller van leesvaardigheid.'],
  betekenis:['Leg onbekende woorden uit tijdens het voorlezen of het journaal, met een voorbeeld erbij. Gebruik het woord later die week nog eens.','Speel woordraden: één omschrijft een woord, de ander raadt het.'],
  context:['Vraag bij een onbekend woord in een boek: wat zou het kunnen betekenen, als je naar de rest van de zin kijkt?','Lees gevarieerd: informatieve boeken, strips, tijdschriften. Elke soort tekst heeft eigen woorden.'],
  relaties:['Zoek samen andere woorden voor "leuk", "zeggen" of "lopen". Wie bedenkt er de meeste?','Speel het tegenovergestelde-spel: jij zegt "zwaar", je kind zegt "licht".'],
  vorming:['Hak lange woorden samen in stukjes: voetbal + veld, on + eerlijk. Wat betekent elk stukje?','Maak samen woordfamilies: lezen, lezer, leesboek, voorlezen.'],
  figuurlijk:['Gebruik af en toe een uitdrukking ("de kogel is door de kerk") en vraag wat die betekent.','Zoek uitdrukkingen in strips of liedjes en praat over waar ze vandaan komen.'],
  schooltaal:['Vraag na het huiswerk: wat betekent "vergelijk", "verklaar" of "beschrijf" precies in deze opdracht?','Laat je kind uitleggen wat het leerde, met de woorden uit het schoolboek.'],
  klanken:['Speel "ik zie, ik zie wat jij niet ziet" met klanken: iets dat begint met de /b/.','Hak woorden in klanken: m-aa-n. Laat je kind de klanken weer aan elkaar plakken.'],
  regels:['Laat bij twijfel het woord langer maken: hond → honden (dus met d). Of klappen: bak-ken.','Schrijf samen een boodschappenlijstje en controleer samen de lastige woorden.'],
  werkwoorden:['Gebruik bij dt-twijfel een ander werkwoord dat je wel hoort, zoals "lopen": hij loopt, dus hij wordt.','Laat korte appjes of berichtjes eerst nalezen op werkwoorden.'],
  leestekens:['Lees samen een tekst met dialogen voor: hoe hoor je een vraag of een uitroep?','Laat een kaart of brief schrijven en controleer samen: hoofdletters en punten.'],
  leenwoorden:['Zoek samen woorden uit het Engels of Frans in een krant of op een verpakking en kijk hoe je ze spelt.','Laat lastige woorden opzoeken in het Groene Boekje of op woordenlijst.org.'],
  zinsbouw:['Maak van twee korte zinnen samen één lange met "omdat" of "maar".','Laat een zin hardop zeggen en daarna in een andere volgorde: blijft de betekenis hetzelfde?'],
  woordsoorten:['Speel een woordsoortenspel: noem drie dingen (zelfstandige naamwoorden), drie dingen die je doet (werkwoorden).','Zoek samen in een zin het werkwoord: wat doet iemand?'],
  zinsdelen:['Vraag in een zin: wie of wat doet iets? Dat is het onderwerp.','Maak een zin in de vraagvorm: welk woord springt dan naar voren? Dat is de persoonsvorm.'],
  formuleren:['Lees samen een eigen tekst hardop. Wat klinkt raar of dubbel? Hoe kan het korter?','Laat een appje herschrijven voor een opa of oma: welke woorden kies je dan?'],
  schrijven:['Laat een kort verslag van een uitje schrijven: begin, midden en eind.','Help een tekst plannen: voor wie schrijf je, wat wil je zeggen, in welke volgorde?'],
};
// Wat ouders beter niet doen: één zin per onderdeel, in de taal die scholen ook gebruiken.
const NIET_DOEN = {
  woordlezen:'Neem het lezen niet over als het traag gaat. Geef tijd, en lees de zin daarna samen nog eens.',
  letterlijk:'Overhoor niet alleen met moeilijke vragen; begin met wat er letterlijk staat.',
  afleiden:'Geef niet meteen het antwoord. Vraag: waar in de tekst zie je dat?',
  hoofdzaak:'Laat niet de hele tekst navertellen; vraag naar het belangrijkste.',
  verbanden:'Sla de kleine woorden (omdat, toch, dus) niet over; daar zit de betekenis.',
  kritisch:'Zeg niet wat de goede mening is; vraag naar argumenten.',
  fictie:'Overhoor niet na elk hoofdstuk; praat over het verhaal zoals je met een volwassene over een film praat.',
  betekenis:'Laat geen woordenlijstjes stampen zonder voorbeeldzinnen. Woorden onthoud je beter als ze vaak in een zin terugkomen.',
  context:'Pak niet meteen het woordenboek; eerst raden met de zin erbij, dan controleren.',
  relaties:'Verbeter niet elk woord; prijs het als je kind een nieuw woord probeert.',
  vorming:'Leer geen losse regels zonder voorbeelden; werk vanuit woorden die je kind kent.',
  figuurlijk:'Neem uitdrukkingen niet voor lief; vraag of je kind ze echt begrijpt.',
  schooltaal:'Vertaal opdrachten niet meteen naar gewone taal; laat eerst zelf proberen wat er gevraagd wordt.',
  klanken:'Noem letters niet bij hun naam ("bee") maar bij hun klank (/b/), zoals op school.',
  regels:'Zeg niet "schrijf het zoals je het hoort": juist bij d/t, ei/ij en au/ou werkt dat niet.',
  werkwoorden:'Laat niet op gevoel kiezen tussen d, t en dt; gebruik altijd de vaste stappen.',
  leestekens:'Corrigeer niet alles tegelijk; kies één ding, bijvoorbeeld hoofdletters.',
  leenwoorden:'Raad niet; zoek het samen op.',
  zinsbouw:'Maak zinnen niet langer dan nodig; korte, duidelijke zinnen zijn ook goed.',
  woordsoorten:'Leer geen definities uit het hoofd zonder voorbeelden.',
  zinsdelen:'Laat niet gokken; gebruik de vaste vragen (wie of wat?).',
  formuleren:'Herschrijf de tekst niet zelf; wijs één zin aan en vraag hoe het beter kan.',
  schrijven:'Begin niet met spelfouten verbeteren; eerst de inhoud en de opbouw.',
};
// In woorden in plaats van percentages: ouders zien inzet en groei, geen cijfer dat zorgen geeft.
const stand = b => b>=80?'stevig':b>=50?'op weg':b>0?'in opbouw':'nog niet geoefend';
function weekBegin(d=new Date()){ const t=new Date(d.getFullYear(),d.getMonth(),d.getDate()); const dn=t.getDay()||7; t.setDate(t.getDate()-dn+1); return t.getTime() }
function ouderData(){
  const wb=weekBegin(); const n=S.niv;
  const geoefend=Object.entries(S.ld).filter(([id,x])=>LD[id]&&(x.u||x.l||0)>=wb).map(([id,x])=>({ld:LD[id],x}));
  const subs={}; geoefend.forEach(({ld,x})=>{ const k=ld.dom+'|'+ld.sub; (subs[k]=subs[k]||{dom:ld.dom,sub:ld.sub,b:[],n:0}).b.push(x.b); subs[k].n+=x.n||0 });
  const lijst=Object.values(subs).map(s=>Object.assign(s,{gem:Math.round(s.b.reduce((a,b)=>a+b,0)/s.b.length)}));
  const sterk=lijst.filter(s=>s.gem>=70).sort((a,b)=>b.gem-a.gem).slice(0,3);
  let moeite=lijst.filter(s=>s.gem<55).sort((a,b)=>a.gem-b.gem).slice(0,3);
  const fbNieuw=fbOpen().filter(([k,f])=>(f.t||0)>=wb);
  if(!moeite.length){ const m={}; fbOpen().forEach(([k])=>{ const l=LD[k]; const key=l.dom+'|'+l.sub; m[key]=m[key]||{dom:l.dom,sub:l.sub,gem:ldS(k).b,b:[],n:0} }); moeite=Object.values(m).slice(0,2) }
  const min=Math.round((S.week&&S.week[weekId()]||0)/60);
  return {n,min,geoefend:geoefend.length,sterk,moeite,fbNieuw:fbNieuw.length,dom:DOMEINEN.map(d=>({d,b:domB(n,d.id)}))};
}
function ouderTekst(o){
  const naam=S.naam.split(' ')[0];
  const r=[`Natuur & Techniek op Niveau · weekoverzicht van ${naam} (${S.klas}), week van ${new Date(weekBegin()).toLocaleDateString('nl-NL',{day:'numeric',month:'long'})}`,'',
    `Niveau ${o.n}${NIVEAUS[o.n-1]&&NIVEAUS[o.n-1].ref?' ('+NIVEAUS[o.n-1].ref+')':''}. Deze week ${o.min} minuten geoefend aan ${o.geoefend} onderwerpen.`,
    'Per domein: '+o.dom.map(x=>`${x.d.naam}: ${stand(x.b)}`).join(', ')+'.',''];
  r.push('Gaat goed: '+(o.sterk.length?o.sterk.map(s=>subVan(s.dom,s.sub).naam).join(', '):'nog niets duidelijk sterk deze week; meer oefenen helpt.'));
  r.push('Kost nog moeite: '+(o.moeite.length?o.moeite.map(s=>subVan(s.dom,s.sub).naam).join(', '):'niets opvallends.'));
  const tip=o.moeite[0]?THUISTIP[o.moeite[0].sub]:null; if(tip) r.push('','Tip voor thuis: '+tip[S.niv<=6?0:1]);
  const niet=o.moeite[0]?NIET_DOEN[o.moeite[0].sub]:null; if(niet) r.push('Doe liever niet: '+niet);
  return r.join('\n');
}
SCHERMEN.ouders=function(){
  const o=ouderData(), naam=esc(S.naam.split(' ')[0]);
  const tip=o.moeite[0]?THUISTIP[o.moeite[0].sub]:null;
  const chip=s=>`<li><b style="color:${DOM[s.dom].k}">${esc(subVan(s.dom,s.sub).naam)}</b> <span class="zacht">${esc(DOM[s.dom].naam)}</span></li>`;
  const niet=o.moeite[0]?NIET_DOEN[o.moeite[0].sub]:null;
  return `<div class="wrap smal ouders"><div class="top"><h1>Voor ouders</h1><span class="chip">Week van ${new Date(weekBegin()).toLocaleDateString('nl-NL',{day:'numeric',month:'long'})}</span></div>
   <div class="kaart"><p style="margin-top:0">Dit is het weekoverzicht van <b>${naam}</b> (${esc(S.klas)}), nu op <b>niveau ${o.n}</b>${NIVEAUS[o.n-1]&&NIVEAUS[o.n-1].ref?' · '+esc(NIVEAUS[o.n-1].ref):''}.</p>
    <div class="statstrook"><div><b>${o.min}</b><span>minuten deze week</span></div><div><b>${o.geoefend}</b><span>onderwerpen geoefend</span></div><div><b>${o.fbNieuw}</b><span>nieuwe fouten om te herhalen</span></div></div>
    <div style="margin-top:14px">${o.dom.map(x=>`<div class="minirij"><span>${esc(x.d.kort||x.d.naam)}</span>${balk(x.b,x.d.k)}<b>${stand(x.b)}</b></div>`).join('')}</div></div>
   <div class="kaart" style="margin-top:14px"><span class="eyebrow" style="color:var(--goed)">Gaat goed</span>${o.sterk.length?`<ul class="ouderlijst">${o.sterk.map(chip).join('')}</ul>`:`<p class="zacht">Deze week nog niets duidelijk sterk. Een paar korte oefenmomenten helpen al.</p>`}
    <span class="eyebrow" style="color:var(--fout);display:block;margin-top:14px">Kost nog moeite</span>${o.moeite.length?`<ul class="ouderlijst">${o.moeite.map(chip).join('')}</ul>`:`<p class="zacht">Niets opvallends.</p>`}</div>
   ${tip?`<div class="kaart" style="margin-top:14px"><span class="eyebrow" style="color:var(--knop)">Tip voor thuis</span><p>${esc(tip[S.niv<=6?0:1])}</p>${niet?`<p><b>Doe liever niet:</b> ${esc(niet)}</p>`:''}<p class="zacht klein">Kort en vaak werkt beter dan lang: tien minuten per dag is genoeg. Samen lezen en erover praten helpt het meest. Vraag vooral: "Hoe weet je dat?" Leert uw kind een regel anders dan u gewend bent? Laat het uitleggen; de school gebruikt vaste stappen.</p></div>`:''}
   <div class="kaart" style="margin-top:14px"><span class="eyebrow" style="color:#2E7D32">Samen naar buiten</span><p>Kies een natuurgebied bij u in de buurt en de leeftijd van uw kind. U krijgt opdrachten, een zoekkaart voor dit seizoen en een natuurdagboek om te printen.</p><button class="knop klein" onclick="go('buiten')">🌳 Natuur buiten</button></div>
   <p class="zacht klein" style="margin-top:14px">Wat de woorden betekenen: <b>stevig</b> = gaat meestal goed, <b>op weg</b> = gaat steeds beter, <b>in opbouw</b> = net begonnen of nog lastig. Het niveau in de app is een indicatie, geen schooloordeel. Wie ziet wat: de docent ziet de voortgang en fouten van de klas; ouders zien alleen dit overzicht op het apparaat van hun kind.</p>
   <div class="voet" style="justify-content:flex-start"><button class="knop" onclick="window.print()">Printen of als pdf bewaren</button><button class="knop zacht" onclick="ouderKopieer()">Tekst kopiëren</button><button class="knop zacht" onclick="go('home')">Terug</button></div></div>`;
};
function ouderKopieer(){ const t=ouderTekst(ouderData()); (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>melding('Gekopieerd. Plak het in een mail of app.')).catch(()=>{ prompt('Kopieer deze tekst:',t) }) }

// ===== Oefentoetsen onder toetsomstandigheden: eindtoets basisschool en toetsen per leerjaar in de onderbouw =====
// Vaste tijd met klok, geen uitleg of hulp tijdens de toets. De
// zes domeinen wegen ongeveer even zwaar.
// Een oefentoets verandert het niveau niet en levert geen diploma op; fouten gaan wel naar de foutenbank.
const EXAMENS=[
  {id:'po',naam:'Eindtoets basisschool · natuur en techniek',ref:'groep 8',niveaus:[6,7,8],n:30,min:40,voor:'Voor groep 7 en 8',info:'Alle zes domeinen door elkaar: je lichaam, dieren en planten, stoffen, krachten en energie, aarde en heelal, en techniek. Zo zie je of je klaar bent voor de brugklas.',
    verdeling:{M:.17,D:.17,S:.16,K:.17,A:.17,T:.16}},
  {id:'k1',naam:'Toets klas 1 · biologie, natuurkunde en techniek',ref:'klas 1',niveaus:[9],n:30,min:45,voor:'Voor klas 1',info:'Cellen en organen, fotosynthese, het deeltjesmodel, krachten en een eerlijk onderzoek.',verdeling:{M:.2,D:.2,S:.15,K:.15,A:.15,T:.15}},
  {id:'k2',naam:'Toets klas 2 · energie en evenwicht',ref:'klas 2',niveaus:[10],n:30,min:45,voor:'Voor klas 2',info:'Voeding en vertering, ecosystemen, reacties, licht en geluid, energie.',verdeling:{M:.17,D:.17,S:.17,K:.17,A:.16,T:.16}},
  {id:'k3',naam:'Toets klas 3 · alles samen',ref:'klas 3',niveaus:[11,12],n:30,min:50,voor:'Voor klas 3',info:'Alle domeinen door elkaar, met rekenen aan dichtheid, snelheid en energie: een goede voorbereiding op de bovenbouw.',verdeling:{M:.15,D:.15,S:.2,K:.2,A:.15,T:.15}},
];
SCHERMEN.oefentoets=function(){
  const laatste=id=>(S.toetsen||[]).filter(t=>t.soort==='Oefentoets'&&t.examen===id).slice(-1)[0];
  return `<div class="wrap smal"><div class="top"><h1>Oefentoets</h1></div><p class="zacht">Oefen onder toetsomstandigheden: met een vaste tijd en zonder uitleg tussendoor. De klok is verborgen tot je hem zelf aanzet; in de laatste 5 minuten zie je hem altijd. Na afloop zie je je score per domein en bekijk je je fouten.</p>
   ${EXAMENS.map(e=>{ const l=laatste(e.id); return `<div class="kaart" style="margin-top:14px"><span class="eyebrow" style="color:var(--knop)">${esc(e.voor)} · ${e.ref}</span><h2 style="margin:6px 0">${esc(e.naam)}</h2><p>${esc(e.info)}</p><p class="zacht klein">${e.n} opgaven · ${Math.round(e.min*(S.rustig?1.5:1))} minuten${S.rustig?' (met extra tijd)':''}${l?` · vorige keer ${l.totaal}% (${datumKort(l.tijd)})`:''}</p><div class="voet" style="justify-content:flex-start"><button class="knop" onclick="startOefentoets('${e.id}')">Start oefentoets</button></div></div>` }).join('')}</div>`;
};
// toets volgens de verdeling over de domeinen, met de niveaus door elkaar; liefst toetsopgaven (ld.ctx) en elk leerdoel hooguit één keer
function maakToetsVolgensWijzer(e,bron){
  const per={}; let rest=e.n; DOMEINEN.forEach(d=>{ per[d.id]=Math.round(e.n*e.verdeling[d.id]); rest-=per[d.id] }); per[DOMEINEN[0].id]+=rest;
  const slots=[]; DOMEINEN.forEach(d=>{ for(let i=0;i<per[d.id];i++) slots.push({dom:d.id,niv:e.niveaus[i%e.niveaus.length]}) });
  const items=[];
  const maak=id=>{ let it=maakItem(id,{trede:3,bron}); if(!['open','mc','tik','sab'].includes(it.vorm)) it=maakItem(id,{trede:3,vorm:VAST(it),bron}); return it };
  slots.forEach(x=>{ const lds=shuffle(LDS.filter(l=>l.niv===x.niv&&l.dom===x.dom&&!l.oefen)).sort((a,b)=>(b.ctx?1:0)-(a.ctx?1:0)); let gekozen=null;
    const vrij=lds.filter(l=>!items.some(y=>y.ld===l.id)); for(const ld of (vrij.length?vrij:lds)){ try{ gekozen=maak(ld.id); break }catch(err){} }
    if(gekozen) items.push(gekozen) });
  return geenDrieMc(shuffle(items),bron);
}
const maakToetsItems=(niveaus,n,bron)=>maakToetsVolgensWijzer({n,niveaus,verdeling:{L:.4,W:.2,S:.2,Z:.2}},bron);
function startOefentoets(id){
  const e=EXAMENS.find(x=>x.id===id); const items=maakToetsVolgensWijzer(e,'toets');
  SES={soort:'toets',oefentoets:e,titel:'Oefentoets '+e.naam,niv:Math.max(...e.niveaus),herk:null,items,antw:[],res:[],i:0,n:items.length,start:Date.now(),eind:Date.now()+e.min*60000*(S.rustig?1.5:1)};
  toetsKlokStart(); volgendeItem();
}
const REF_GRENS=70;   // eigen indicatiegrens per referentieniveau (geen officiële cesuur)
let toetsKlokTimer=null;
function toetsKlokStart(){ clearInterval(toetsKlokTimer); toetsKlokTimer=setInterval(toetsKlokTik,1000) }
function toetsKlokTik(){
  if(!SES||!SES.eind){ clearInterval(toetsKlokTimer); return }
  const rest=Math.max(0,SES.eind-Date.now()); const el=$('#toetsKlok');
  // De klok staat standaard verborgen (tijdsdruk kan toetsangst versterken); de leerling kan hem zelf tonen.
  // In de laatste 5 minuten is hij altijd zichtbaar.
  if(el){ const m=Math.floor(rest/60000), s=Math.floor(rest/1000)%60; const zien=S.klokZien||rest<5*60000; el.textContent=zien?`⏱ ${m}:${String(s).padStart(2,'0')}`:'⏱ Toon tijd'; el.title=zien?'Tik om de klok te verbergen':'Tik om de resterende tijd te zien'; el.classList.toggle('bijna',rest<5*60000) }
  if(rest<=0&&SES.soort==='toets'){ clearInterval(toetsKlokTimer); melding('De tijd is om.');
    // niet-gemaakte opgaven tellen als fout
    for(let i=SES.antw.length;i<SES.items.length;i++){ SES.antw.push({it:SES.items[i],res:{goed:false,gegeven:'(niet gemaakt)',juist:'',zeker:null}}); SES.res.push(false) }
    SES.i=SES.n; eindeToets() }
}
const _naRenderToets=naRender;
naRender=function(){ _naRenderToets(); try{ if(SES&&SES.eind&&SES.soort==='toets'){ const top=$('#qz .top'); if(top&&!$('#toetsKlok')) top.insertAdjacentHTML('beforeend','<button type="button" class="chip toetsklok" id="toetsKlok" onclick="S.klokZien=!S.klokZien;bewaar(false);toetsKlokTik()"></button>'); toetsKlokTik() } }catch(e){} };
const _eindeToetsGewoon=eindeToets;
eindeToets=function(){
  if(!SES||!SES.oefentoets&&!SES.meting) return _eindeToetsGewoon();
  clearInterval(toetsKlokTimer); oefenActief=false;
  const e=SES.oefentoets||SES.meting, per={};
  DOMEINEN.forEach(d=>{ const l=SES.antw.filter(a=>a.it.dom===d.id); if(l.length) per[d.id]=Math.round(100*l.filter(a=>a.res.goed).length/l.length) });
  const totaal=Math.round(100*SES.antw.filter(a=>a.res.goed).length/Math.max(1,SES.antw.length));
  const perRef={}; if(e.refNiv) Object.entries(e.refNiv).forEach(([n,ref])=>{ const l=SES.antw.filter(a=>a.it.niv===+n); if(l.length) perRef[ref]=Math.round(100*l.filter(a=>a.res.goed).length/l.length) });
  const soort=SES.meting?SES.meting.soort:'Oefentoets';
  const t={eid:eid(),tijd:Date.now(),soort,examen:e.id,niveau:SES.niv,totaal,perDomein:per,geslaagd:totaal>=DREMPEL,duurMin:Math.round((Date.now()-SES.start)/60000),terug:[]}; if(Object.keys(perRef).length) t.perRef=perRef;
  S.toetsen=S.toetsen.concat([t]); SES.antw.forEach(a=>{ if(a.it&&a.res.gegeven!=='(niet gemaakt)') verwerkStil(a.it,a.res) });
  event(Object.assign({t:'toets'},t)); bewaar();
  SES.uitslag=Object.assign({},t,{perDomein:per});
  const fout=SES.antw.filter(a=>!a.res.goed).length;
  if(SES.meting) return metingKlaar(t);
  go('uitslag',{html:`<div class="wrap smal"><div class="kaart mid"><span class="eyebrow" style="color:var(--knop)">Oefentoets ${esc(e.naam)}</span>
   <div class="cijfer ${totaal>=DREMPEL?'vold':''}">${totaal}%</div>
   <h2>${totaal>=80?'Sterk! Op dit niveau ben je klaar voor de echte toets.':totaal>=60?'Bijna. Oefen nog gericht op je zwakste domein.':'Hier valt nog veel te winnen. Begin bij je zwakste domein.'}</h2>
   <div style="text-align:left;margin:16px auto;max-width:420px">${Object.keys(per).map(d=>`<div class="minirij"><span>${DOM[d].kort}</span>${balk(per[d],DOM[d].k)}<b>${per[d]}%</b></div>`).join('')}</div>
   ${Object.keys(perRef).length?`<div style="text-align:left;margin:16px auto;max-width:420px"><span class="eyebrow">Per niveau</span>${Object.entries(perRef).map(([r,x])=>`<div class="minirij"><span>${r}</span>${balk(x,'var(--knop)')}<b>${x}%</b></div>`).join('')}<p class="zacht klein">${perRef['2F']>=REF_GRENS?'Je beheerst 1F en zit op 2F-niveau.':perRef['1F']>=REF_GRENS?'Je beheerst 1F. Voor 2F valt nog wat te winnen.':'Oefen eerst verder op 1F-niveau.'} Dit is een indicatie: de echte doorstroomtoets maakt geen grens bekend, wij rekenen met ${REF_GRENS}% goed.</p></div>`:''}
   <p class="zacht">${SES.antw.length} opgaven in ${t.duurMin} minuten.</p>
   <div class="voet" style="justify-content:center">${fout?`<button class="knop" onclick="SES.ri=0;toonReview()">Bekijk je fouten</button>`:''}<button class="knop zacht" onclick="go('oefentoets')">Naar oefentoetsen</button></div></div></div>`});
};

// ===== Effectmeting: voormeting en nameting (zelfde opgavesoorten, andere opgaven) met rapportage =====
// De voormeting legt vast welke leerdoelen en welk niveau gemeten zijn; de nameting gebruikt precies dezelfde leerdoelen,
// met nieuwe opgaven. Zo zijn de twee metingen vergelijkbaar. Geen feedback tijdens de meting, wel een tijdslimiet.
const METING = {n:20, min:30, minDagen:28};
const metingStaat = () => S.meting||{};
function startMeting(soort){
  const m=metingStaat(); let niv, lds;
  if(soort==='Voormeting'){ niv=S.niv; lds=[]; DOMEINEN.forEach(d=>{ const l=shuffle(LDS.filter(x=>x.niv===niv&&x.dom===d.id&&!x.oefen&&(x.antw||x.opties))); for(let i=0;i<METING.n/4&&l.length;i++) lds.push(l[i%l.length].id) }) }
  else { if(!m.voor){ melding('Maak eerst de voormeting.'); return } niv=m.voor.niv; lds=m.voor.lds }
  const items=lds.map(id=>{ let it=maakItem(id,{trede:3,bron:'toets'}); if(!['open','mc'].includes(it.vorm)) it=maakItem(id,{trede:3,vorm:VAST(it),bron:'toets'}); return it });
  SES={soort:'toets',meting:{id:soort.toLowerCase(),naam:soort,soort,lds},titel:soort+' · niveau '+niv,niv,herk:null,items:geenDrieMc(shuffle(items),'toets'),antw:[],res:[],i:0,n:items.length,start:Date.now(),eind:Date.now()+METING.min*60000*(S.rustig?1.5:1)};
  toetsKlokStart(); volgendeItem();
}
function metingKlaar(t){
  const m=Object.assign({},metingStaat()); const reg={tijd:t.tijd,niv:t.niveau,totaal:t.totaal,per:t.perDomein,lds:SES.meting.lds};
  if(t.soort==='Voormeting') m.voor=reg; else m.na=reg; S.meting=m; bewaar();
  go('meting');
}
SCHERMEN.meting=function(){
  const m=metingStaat(), dagen=m.voor?Math.floor((Date.now()-m.voor.tijd)/864e5):0;
  const rij=(x,l)=>x?`<div class="minirij"><span>${l}</span>${balk(x.totaal,'var(--knop)')}<b>${x.totaal}%</b></div>`:'';
  return `<div class="wrap smal"><div class="top"><h1>Voor- en nameting</h1></div>
   <div class="kaart"><p style="margin-top:0">Met een voormeting en later een nameting zie je hoeveel je vooruit bent gegaan. Beide metingen hebben ${METING.n} opgaven van dezelfde soort (met andere opgaven) en duren maximaal ${Math.round(METING.min*(S.rustig?1.5:1))} minuten. Tijdens de meting krijg je geen uitleg.</p>
    ${rij(m.voor,'Voormeting')}${rij(m.na,'Nameting')}
    ${m.voor&&m.na?`<p><b>${m.na.totaal-m.voor.totaal>=0?'+':''}${m.na.totaal-m.voor.totaal} procentpunt</b> ${m.na.totaal>m.voor.totaal?'vooruit. Goed gedaan!':m.na.totaal===m.voor.totaal?'gelijk gebleven.':'achteruit. Bespreek dit met je docent.'}</p>`:''}
    <div class="voet" style="justify-content:flex-start">
     ${!m.voor?`<button class="knop" onclick="startMeting('Voormeting')">Start voormeting (niveau ${S.niv})</button>`:
       `<button class="knop ${dagen<METING.minDagen?'zacht':''}" onclick="${dagen<METING.minDagen?`if(confirm('De voormeting is pas ${dagen} dagen geleden. Een nameting zegt meer na minstens ${METING.minDagen} dagen. Toch starten?'))`:''}startMeting('Nameting')">Start nameting (niveau ${m.voor.niv})</button>`}
     <button class="knop zacht" onclick="go('oefentoets')">Terug</button></div>
    ${m.voor?`<p class="zacht klein">Voormeting gemaakt op ${datumKort(m.voor.tijd)} (${dagen} dagen geleden).</p>`:''}</div></div>`;
};
// link vanaf het oefentoetsscherm
const _oefentoetsScherm=SCHERMEN.oefentoets;
SCHERMEN.oefentoets=function(){ return _oefentoetsScherm().replace(/<\/div>$/,`<div class="kaart" style="margin-top:14px"><span class="eyebrow" style="color:var(--knop)">Effectmeting</span><h2 style="margin:6px 0">Voor- en nameting</h2><p>Meet waar je nu staat, en kijk na een paar weken oefenen hoeveel je vooruit bent gegaan.</p><div class="voet" style="justify-content:flex-start"><button class="knop zacht" onclick="go('meting')">Naar de voor- en nameting</button></div></div></div>`) };

// ----- docent: rapportage -----
async function docEffect(){
  if(DOC.data&&DOC.data.lokaal){ melding('De rapportage werkt alleen met de server.'); return }
  try{ DOC.effect=await api('effect',{docentcode:DOC.code,klas:DOC.klas}); go('docentEffect') }catch(e){ melding(/Onbekende actie/i.test(e.message)?'Implementeer eerst de nieuwe versie van Code.gs.':esc(e.message)) }
}
SCHERMEN.docentEffect=function(){
  const e=DOC.effect||{leerlingen:[]}, s=e.stat; const f=x=>x==null?"–":nl(Math.round(x*10)/10);
  const oordeel=d=>d==null?'':d>=.8?'groot effect':d>=.5?'middelgroot effect':d>=.2?'klein effect':'geen aantoonbaar effect';
  return `<div class="wrap"><div class="top"><h1>Effectmeting${DOC.klas?' · '+esc(DOC.klas):''}</h1><button class="knop zacht klein" onclick="go('docent')">← Terug</button><button class="knop zacht klein" onclick="exportEffect()">CSV</button></div>
   <div class="kaart">${s?`<div class="statstrook"><div><span>Leerlingen met voor- én nameting</span><b>${s.n}</b></div><div><span>Gemiddeld bij voormeting</span><b>${f(s.voor)}%</b></div><div><span>Gemiddelde winst</span><b>${s.winst>=0?'+':''}${f(s.winst)} pp</b></div><div><span>Effectgrootte (d)</span><b>${s.d==null?'–':nl(Math.round(s.d*100)/100)}</b></div></div>
    <p>${s.beter} van de ${s.n} leerlingen gingen vooruit. ${s.d!=null?`Effectgrootte d = ${nl(Math.round(s.d*100)/100)}: <b>${oordeel(s.d)}</b> (gemiddelde winst gedeeld door de spreiding van de voormeting; vanaf 0,2 klein, 0,5 middelgroot, 0,8 groot). Ter vergelijking: een jaar gewoon onderwijs levert vaak al een effect van rond de 0,4 op, dus een groei is pas bijzonder als hij daar duidelijk boven ligt.`:''}</p>
    <p class="zacht klein">Let op: zonder vergelijkingsgroep laat dit de groei zien, niet alleen het effect van de app. Ook het opnieuw maken van dezelfde soort opgaven geeft al wat winst. Voor een pilot: laat een andere klas dezelfde metingen maken zonder de app, of vergelijk met de groei van vorig jaar.</p>`:'<p class="zacht">Nog geen leerlingen met zowel een voor- als een nameting.</p>'}</div>
   <div class="kaart tabelwrap" style="margin-top:14px"><table><thead><tr><th>Naam</th><th>Klas</th><th>Niveau</th><th>Voormeting</th><th>Nameting</th><th>Verschil</th></tr></thead><tbody>${e.leerlingen.map(l=>`<tr><td>${esc(l.naam)}</td><td>${esc(l.klas)}</td><td>${l.voor?l.voor.niveau:'–'}</td><td>${l.voor?l.voor.totaal+'% <span class="zacht klein">'+datumKort(l.voor.tijd)+'</span>':'–'}</td><td>${l.na?l.na.totaal+'% <span class="zacht klein">'+datumKort(l.na.tijd)+'</span>':'–'}</td><td>${l.voor&&l.na?`<b>${l.na.totaal-l.voor.totaal>=0?'+':''}${l.na.totaal-l.voor.totaal}</b>`:'–'}</td></tr>`).join('')||'<tr><td colspan="6" class="zacht">Nog geen metingen.</td></tr>'}</tbody></table></div></div>`;
};
function exportEffect(){
  const e=DOC.effect||{leerlingen:[]}; const r=[['Naam','Klas','Niveau','Voormeting %','Datum voor','Nameting %','Datum na','Verschil']].concat(e.leerlingen.map(l=>[l.naam,l.klas,l.voor?l.voor.niveau:'',l.voor?l.voor.totaal:'',l.voor?new Date(l.voor.tijd).toLocaleDateString('nl-NL'):'',l.na?l.na.totaal:'',l.na?new Date(l.na.tijd).toLocaleDateString('nl-NL'):'',l.voor&&l.na?l.na.totaal-l.voor.totaal:'']));
  const csv=r.map(x=>x.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(';')).join('\n'); const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob(['﻿'+csv],{type:'text/csv'})); a.download='effectmeting.csv'; a.click();
}

// ===== Ontwikkelaarsmodus: alle niveaus open, elke opgave en elk vraagtype direct bekijken =====
// Ontgrendelen: Docent › inloggen met de docentcode (de server controleert die) › Ontwikkelaarsmodus,
// of met de master-ontwikkelaarscode (master.js): dan staat deze modus op dit apparaat meteen aan.
// Het ontwikkelaarsprofiel staat apart opgeslagen; het gewone leerlingaccount op dit apparaat blijft onaangeroerd.
// In deze modus gaat er niets naar de server: geen synchronisatie, geen foutenlog, niet in de vraagcontrole.
function devStaat(niv){ return Object.assign(nieuweStaat(),{naam:'Ontwikkelaar',klas:'klas 6 vwo',niv:niv||12,max:NIVEAUS.length,plaatsing:{niv:niv||12},ver:VER,dev:true}) }
function devAan(){
  if(!gsMaster()&&(!DOC.data||DOC.data.lokaal||!DOC.code)){ melding('Log eerst in met de docentcode.'); return }
  if(!devZetAan()){ melding('Opslaan lukt niet op dit apparaat.'); return }
  location.hash=''; location.reload();
}
function devZetAan(){ try{ localStorage.setItem(DEV_VLAG,'1'); if(!localStorage.getItem(DEV_VLAG+'-staat')) localStorage.setItem(DEV_VLAG+'-staat',JSON.stringify(devStaat(12))); return true }catch(e){ return false } }
// '0' = bewust uit; met de master-inlog gaat de modus dan niet vanzelf weer aan
function devUit(){ try{ localStorage.setItem(DEV_VLAG,'0') }catch(e){} location.hash=''; location.reload() }
function devVergrendel(){ if(!confirm('Master-inlog op dit apparaat uitzetten? Dat geldt voor al je apps op dit apparaat.')) return; gsMasterUit(); try{ localStorage.removeItem(DEV_VLAG) }catch(e){} location.hash=''; location.reload() }
// via de master-inlog aan, maar nog geen ontwikkelaarsprofiel: maak het aan
if(DEV){ try{ if(!localStorage.getItem(DEV_VLAG+'-staat')) devZetAan() }catch(e){} }
function devReset(){ if(!confirm('Voortgang van het ontwikkelaarsprofiel wissen?')) return; S=devStaat(S.niv||12); bewaar(false); melding('Voortgang gewist.'); go('dev') }
function devNiveau(n){ S.niv=n; S.max=NIVEAUS.length; bewaar(false); go('dev') }
function devKlas(k){ S.klas=k; bewaar(false); go('dev') }
const devVormen=ld=>[...new Set(vormen(ld).concat(ld.stappen?['faded1','faded2']:[]))];
function devItem(id,vorm){
  const ld=LD[id];
  SES={soort:'oefen',ctx:{modus:'ld',ld:id,niv:ld.niv},titel:'Ontwikkelaar · '+ld.naam,n:1,i:0,res:[],recent:[],start:{b:DOMEINEN.map(d=>domB(ld.niv,d.id))}};
  try{ toonItem(maakItem(id,{vorm,trede:vorm==='faded1'?1:vorm==='faded2'?2:3,bron:'oefen'})) }catch(e){ melding('Fout bij maken van '+id+'|'+vorm+': '+esc(e.message)) }
}
function devToets(){ startToets(S.niv) }
function devInstap(){ go('instapIntro'); startInstap() }
SCHERMEN.dev=function(){
  if(!DEV) return SCHERMEN.home();
  const n=S.niv, N=NIVEAUS[n-1];
  const lds=d=>LDS.filter(l=>l.niv===n&&l.dom===d.id);
  return `<div class="wrap"><div class="top"><h1>🛠 Ontwikkelaar</h1><span class="chip">Niets gaat naar de server</span></div>
   <div class="kaart"><span class="eyebrow" style="color:var(--knop)">Niveau kiezen</span>
    <div class="devniv">${NIVEAUS.map((x,i)=>`<button class="${i+1===n?'aan':''}" onclick="devNiveau(${i+1})">${i+1}</button>`).join('')}</div>
    <p class="zacht" style="margin:8px 0 0">Niveau ${n}${N&&N.ref?' · '+esc(N.ref):''}${N&&N.titel?' · '+esc(N.titel):''}</p>
    <div class="voet" style="justify-content:flex-start;flex-wrap:wrap">
     <button class="knop" onclick="go('home')">Dashboard van niveau ${n}</button>
     <button class="knop zacht" onclick="devToets()">Niveautoets niveau ${n} starten</button>
     <button class="knop zacht" onclick="devInstap()">Instaptoets starten</button>
     <button class="knop zacht" onclick="startFit()">Natuurflits</button>
    </div>
    <label class="label">Groep of klas (bepaalt waar de instaptoets begint)</label>${klasSelect('devKlasSel',S.klas)}
    <div class="voet" style="justify-content:flex-start"><button class="knop zacht klein" onclick="devKlas($('#devKlasSel').value)">Klas opslaan</button><button class="knop zacht klein" onclick="devReset()">Voortgang wissen</button><button class="knop zacht klein" onclick="devUit()">Ontwikkelaarsmodus verlaten</button>${gsMaster()?'<button class="knop zacht klein" onclick="devVergrendel()">Master-inlog uitzetten op dit apparaat</button>':''}</div></div>
   ${DOMEINEN.map(d=>`<div class="kaart" style="--k:${d.k};margin-top:14px"><span class="eyebrow" style="color:${d.k}">${esc(d.naam)} · niveau ${n} · ${lds(d).length} leerdoelen</span>
    <table class="devtab">${lds(d).map(l=>`<tr><td><b>${esc(l.naam)}</b><br><small class="zacht">${esc(l.id)} · ${esc(subVan(l.dom,l.sub).naam)}</small></td><td>${devVormen(l).map(v=>`<button class="knop zacht klein" onclick="devItem('${l.id}','${v}')">${esc(TREDE_LABEL[v]||v)}</button>`).join(' ')}</td></tr>`).join('')}</table></div>`).join('')}
  </div>`;
};
// zichtbaar label en waarschuwing bij het vangnet
if(DEV){
  document.body.classList.add('devmodus');
  const _profiel=profiel; profiel=function(){ _profiel(); const p=$('#profiel'); if(p&&!p.querySelector('.devlabel')) p.insertAdjacentHTML('afterbegin','<button class="devlabel" onclick="go(\'dev\')">🛠 Ontwikkelaar</button>') };
  const _over=opgaveOverslaan; opgaveOverslaan=function(){ try{ melding('Vangnet: '+Q.it.ld+'|'+Q.it.vorm+' rendert niet goed en is overgeslagen.') }catch(e){} return _over() };
}

// Natuur & Techniek op Niveau © 2026 Op Niveau. Contactformulier en demofilmpje.
// Contact: het bericht gaat naar de eigen server (Code.gs, actie 'contact', tabblad Contact). Geen server of een oude
// server: dan opent het mailprogramma met het bericht al ingevuld (CONTACT_MAIL).
// Demofilm: een kort filmpje (demo/demo.mp4) in een venster boven de pagina, met ondertiteling (demo/ondertitels.vtt).
const CONTACT_APP = 'taal';
const CONTACT_MAIL = 'info@rekenenopniveau.nl';
const DEMOFILM = null;   // nog geen demofilmpje voor Natuur & Techniek op Niveau: zet hier {src,poster,vtt,duur} zoals in Rekenen op Niveau
let contactStart = 0;

SCHERMEN.contact = function(){
  contactStart = Date.now();
  const rol = (S&&S.naam)?'leerling':'';
  const opt = (w,t)=>`<option value="${w}" ${w===rol?'selected':''}>${t}</option>`;
  return `<section class="foto held klein"><div class="in"><div><span class="eyebrow">Contact</span><h1>Stel je vraag</h1>
     <p>Een vraag over de app, een idee, of wilt u met uw school meedoen? Laat een bericht achter. U krijgt binnen een paar werkdagen antwoord per e-mail.</p></div></div></section>
   <div class="wrap" style="max-width:680px"><div class="kaart" id="contactKaart">
    <form id="contactForm" onsubmit="contactVerstuur(event)" novalidate>
     <label class="label" for="cRol">Ik ben</label>
     <select id="cRol">${opt('','Kies…')}${opt('ouder','Ouder of verzorger')}${opt('leerkracht','Leerkracht of docent')}${opt('schoolleiding','Schoolleiding of bestuur')}${opt('leerling','Leerling')}${opt('anders','Iets anders')}</select>
     <label class="label" for="cNaam">Naam</label><input type="text" id="cNaam" autocomplete="name" maxlength="60" value="${S&&S.naam?esc(S.naam):''}">
     <label class="label" for="cMail">E-mailadres <span class="zacht">(om u te antwoorden)</span></label><input type="email" id="cMail" autocomplete="email" maxlength="120" inputmode="email">
     <label class="label" for="cOnderwerp">Onderwerp</label><input type="text" id="cOnderwerp" maxlength="120">
     <label class="label" for="cBericht">Bericht</label><textarea id="cBericht" rows="6" maxlength="3000"></textarea>
     <div aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden"><label>Laat dit leeg <input type="text" id="cWebsite" tabindex="-1" autocomplete="off"></label></div>
     <p class="zacht klein" style="margin:12px 0 0">We gebruiken uw naam en e-mailadres alleen om dit bericht te beantwoorden. Na afhandeling worden ze binnen twaalf maanden gewist. Leerlingen: vraag het eerst aan je ouder of leerkracht.</p>
     <div class="voet"><button class="knop vol" id="cKnop" type="submit">Verstuur bericht</button></div>
    </form></div>
    <p class="mid zacht klein" style="margin-top:16px">Liever mailen? <a href="mailto:${CONTACT_MAIL}">${CONTACT_MAIL}</a></p>
    <p class="mid"><a href="#" onclick="go(S&&S.niv?'home':'welkom');return false">← Terug</a></p></div>${VOET()}`;
};

function contactMailto(v){
  const tekst = `${v.bericht}\n\n${v.naam}${v.rol?' ('+v.rol+')':''}`;
  return `mailto:${CONTACT_MAIL}?subject=${encodeURIComponent(v.onderwerp||'Vraag over Natuur & Techniek op Niveau')}&body=${encodeURIComponent(tekst)}`;
}
async function contactVerstuur(e){
  if(e) e.preventDefault();
  const v = { rol:$('#cRol').value, naam:$('#cNaam').value.trim(), email:$('#cMail').value.trim(), onderwerp:$('#cOnderwerp').value.trim(), bericht:$('#cBericht').value.trim() };
  if(!v.rol){ melding('Kies wie u bent.'); return }
  if(v.naam.length<2){ melding('Vul uw naam in.'); return }
  if(!/^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/i.test(v.email)){ melding('Vul een geldig e-mailadres in, dan kunnen we u antwoorden.'); return }
  if(v.bericht.length<5){ melding('Vul uw bericht in.'); return }
  const knop=$('#cKnop'); knop.disabled=true; knop.textContent='Bezig met versturen…';
  try{
    if(!DATA_ENDPOINT_URL) throw new Error('geen server');
    await api('contact', Object.assign({app:CONTACT_APP, website:$('#cWebsite').value, ms:Date.now()-contactStart}, v), DATA_ENDPOINT_URL);
    $('#contactKaart').innerHTML=`<div class="mid"><div class="groot">✉️</div><h2 style="margin-top:0">Bedankt voor uw bericht</h2>
      <p>We hebben het goed ontvangen en antwoorden zo snel mogelijk op <b>${esc(v.email)}</b>.</p>
      <div class="voet" style="justify-content:center"><button class="knop" onclick="go(S&&S.niv?'home':'welkom')">Terug naar de app</button></div></div>`;
  }catch(err){
    knop.disabled=false; knop.textContent='Verstuur bericht';
    if(/te veel/i.test(err.message||'')){ melding(esc(err.message),6000); return }
    if(/naam|e-mail|bericht/i.test(err.message||'')&&!/server|verbinding/i.test(err.message)){ melding(esc(err.message)); return }
    // geen verbinding of de server kent het contactformulier nog niet: via het mailprogramma
    $('#contactKaart').insertAdjacentHTML('beforeend',`<div class="fb hint" style="margin-top:16px"><b>Versturen lukte nu niet.</b><p>Stuur uw bericht dan per e-mail. Uw tekst staat er al in: <a href="${esc(contactMailto(v))}">open uw mailprogramma</a>, of mail naar ${CONTACT_MAIL}.</p></div>`);
  }
}

// ---------- demofilmpje ----------
function demoFilm(){
  if(!DEMOFILM||document.getElementById('filmVenster')) return;
  const d=document.createElement('div'); d.id='filmVenster'; d.className='filmvenster'; d.setAttribute('role','dialog'); d.setAttribute('aria-modal','true'); d.setAttribute('aria-label','Demofilmpje: zo werkt het');
  d.innerHTML=`<div class="filmkader"><button class="filmsluit" onclick="demoFilmSluit()" aria-label="Sluiten">✕</button>
    <video id="demoVideo" controls playsinline preload="metadata" poster="${DEMOFILM.poster}"><source src="${DEMOFILM.src}" type="video/mp4"><track kind="captions" srclang="nl" label="Nederlands" src="${DEMOFILM.vtt}" default></video>
    <p class="filmonder">Noor uit groep 6 laat zien hoe ze oefent. Ondertiteling staat aan; zet hem uit met de knop in de speler.</p></div>`;
  d.addEventListener('click',e=>{ if(e.target===d) demoFilmSluit() });
  document.body.appendChild(d); document.addEventListener('keydown',demoFilmToets);
  const v=$('#demoVideo'); try{ v.play().catch(()=>{}) }catch(e){} v.focus();
}
function demoFilmToets(e){ if(e.key==='Escape') demoFilmSluit() }
function demoFilmSluit(){ const d=document.getElementById('filmVenster'); if(!d) return; try{ $('#demoVideo').pause() }catch(e){} d.remove(); document.removeEventListener('keydown',demoFilmToets) }
const demoFilmKnop=(licht)=>!DEMOFILM?'':`<button class="knop groot ${licht?'':'filmknop'}" onclick="demoFilm()" type="button">▶ Bekijk hoe het werkt <span style="opacity:.75;font-weight:600">(${DEMOFILM.duur})</span></button>`;

// ===== Jouw natuurkaart (dashboard) en Proefjes voor thuis en in de klas =====
// Zes balken, één per domein, die vollopen met wat de leerling op het eigen niveau beheerst, met per domein een
// bolletje voor elk onderdeel. Vol = beheerst (80% of meer), half = mee bezig, leeg = nog niet geoefend.
const ondStand = (d,s,n=S.niv) => { const b=subB(n,d,s); return b==null?'nog':b>=DREMPEL?'af':b>0?'bezig':'nog' };
function natuurKaart(){
  const n=S.niv||1; const af=DOMEINEN.filter(d=>domB(n,d.id)>=DREMPEL).length;
  const ond=DOMEINEN.reduce((a,d)=>a+SUBDOMEINEN[d.id].filter(s=>ondStand(d.id,s.id,n)==='af').length,0);
  const rij=d=>{ const b=domB(n,d.id);
    return `<button class="tlrij${b>=DREMPEL?' af':''}" onclick="go('domein',{dom:'${d.id}'})" title="${esc(d.naam)}">
      <span class="tlnr">${d.ic}</span><span class="tlnaam"><b>${esc(d.naam)}</b><small>${SUBDOMEINEN[d.id].map(s=>esc(s.naam)).join(' · ')}</small></span>
      <span class="tlbalk"><i style="width:${b}%;background:${d.k}"></i></span><span class="tlpct">${b>=DREMPEL?'✓':b+'%'}</span>
      <span class="tlvensters">${SUBDOMEINEN[d.id].map(s=>`<i class="${ondStand(d.id,s.id,n)}" title="${esc(s.naam)}"></i>`).join('')}</span></button>` };
  return `<div class="kaart tijdlijn"><div class="tlkop"><h3 class="kaartkop">Jouw natuurkaart</h3><span class="zacht klein">Niveau ${n}: ${af} van 6 domeinen beheerst · ${ond} van 18 onderdelen</span></div>
    <div class="tlrijen">${DOMEINEN.map(rij).join('')}</div>
    <p class="tllegenda zacht klein"><span><i class="af"></i>onderdeel beheerst</span><span><i class="bezig"></i>mee bezig</span><span><i class="nog"></i>nog niet geoefend</span>
    <button class="knop zacht klein" style="margin-left:auto" onclick="go('proefjes')">🔬 Proefjes</button><button class="knop zacht klein" onclick="go('buiten')">🌳 Natuur buiten</button><button class="knop zacht klein" onclick="go('begrippen')">📖 Begrippen</button></p></div>`;
}
// ---------- proefjes: veilig, met spullen die je thuis of in de klas hebt ----------
// b = vanaf welke band (1 = groep 3–4, 2 = groep 5–6, 3 = groep 7–8, 4 = klas 1–3); dom = het domein waar het bij hoort.
const PROEFJES = [
 {id:'drijf',meet:{rij:'Ding',rijen:['kurk','sleutel','appel','knikker','plastic dopje','lepel'],kies:['Drijft','Zinkt']},ovraag:'Welke spullen drijven en welke zinken?',verwacht:['Zware dingen zinken, lichte drijven','Grote dingen drijven, kleine zinken','Het hangt van iets anders af'],denk:'drijven',b:1,dom:'S',titel:'Drijft het of zinkt het?',nodig:'Een bak water, een kurk, een sleutel, een appel, een knikker, een plastic dopje, een lepel',
  stappen:['Leg alle spullen op tafel.','Raad eerst bij elk ding: drijft het of zinkt het? Leg ze in twee groepjes.','Leg ze een voor een in het water.','Klopte je verwachting?'],
  waarom:'Of iets drijft, hangt niet af van hoe groot of zwaar het is, maar van hoe zwaar het is voor zijn grootte (de dichtheid). Een appel is groot maar licht voor zijn grootte en drijft.',
  vraag:'Kun je een bolletje klei laten drijven? Probeer er eens een bootje van te maken.'},
 {id:'kiem',meet:{rij:'Dag',rijen:['Dag 1','Dag 2','Dag 3','Dag 4','Dag 5','Dag 6','Dag 7'],kol:['Lengte worteltje (mm)'],graf:'lijn',xn:'dag',yn:'mm'},ovraag:'Wat komt er het eerst uit een boon: een worteltje of een blaadje?',verwacht:['Eerst een worteltje','Eerst een blaadje','Allebei tegelijk'],b:1,dom:'D',titel:'Een boon laten kiemen',nodig:'Een glazen pot, keukenpapier, water, een paar bruine bonen',
  stappen:['Maak het keukenpapier nat en leg het tegen de binnenkant van de pot.','Stop de bonen tussen het papier en het glas.','Houd het papier steeds een beetje nat.','Kijk elke dag en teken wat je ziet.','Meet elke dag hoe lang het worteltje is en schrijf het op je meetkaart.'],
  waarom:'In een boon zit een klein plantje met voedsel. Met water en warmte gaat het groeien: eerst komt het worteltje, daarna het stengeltje met de eerste blaadjes.',
  vraag:'Wat gebeurt er als je een pot in de koelkast zet?'},
 {id:'schaduw',meet:{rij:'Moment',rijen:['Ochtend','12 uur','Middag'],kol:['Lengte schaduw (voeten)'],graf:'staaf',yn:'voeten'},ovraag:'Hoe verandert je schaduw tijdens de dag?',verwacht:['Hij blijft even lang','Hij is midden op de dag het kortst','Hij is midden op de dag het langst'],denk:'dagnacht',b:1,dom:'K',titel:'Schaduwen meten',nodig:'Stoep- of schoolplein, krijt, een zonnige dag',
  stappen:['Ga \'s ochtends op een vaste plek staan en laat iemand je schaduw omtrekken met krijt.','Doe dat rond 12 uur nog een keer op dezelfde plek.','En nog een keer aan het eind van de middag.','Vergelijk de drie schaduwen.'],
  waarom:'Als de zon laag staat, zijn schaduwen lang. Midden op de dag staat de zon het hoogst en is je schaduw het kortst. De schaduw draait mee met de zon.',
  vraag:'Aan welke kant valt je schaduw \'s ochtends?'},
 {id:'smelt',meet:{rij:'IJsblokje',rijen:['Met zout','In de warmte','Gewoon'],kol:['Gesmolten na (minuten)'],graf:'staaf',yn:'minuten'},ovraag:'Wat laat ijs sneller smelten: zout, warmte of niets?',verwacht:['Zout','Warmte','Ze smelten allemaal even snel'],b:1,dom:'S',titel:'Welk ijsblokje smelt het eerst?',nodig:'Drie ijsblokjes, drie schoteltjes, een beetje zout',
  stappen:['Leg op elk schoteltje een ijsblokje.','Strooi zout op het eerste, zet het tweede in de zon of bij de verwarming, laat het derde gewoon staan.','Kijk om de vijf minuten.','Welk blokje is het eerst gesmolten?'],
  waarom:'Warmte laat ijs smelten. Zout verlaagt het smeltpunt van ijs: daarom strooien ze in de winter zout op de weg.',
  vraag:'Waarom moet je de blokjes even groot nemen?'},
 {id:'kleur',meet:{rij:'Deel van de bloem',rijen:['Stengel','Blaadjes','Bloem'],kies:['Gekleurd','Niet gekleurd'],lees:'Kijk naar je meetkaart: tot waar is het gekleurde water gekomen? Welke weg heeft het genomen?'},ovraag:'Gaat het gekleurde water omhoog tot in de bloem?',verwacht:['Ja, tot in de blaadjes','Nee, alleen in de stengel','Nee, de bloem drinkt geen water'],b:2,dom:'D',titel:'Een witte bloem kleuren',nodig:'Een witte bloem (bijvoorbeeld een anjer), een glas water, kleurstof voor taart',
  stappen:['Doe een flinke scheut kleurstof in het water.','Snijd het steeltje schuin af en zet de bloem erin.','Wacht een dag.','Kijk naar de blaadjes en snijd de stengel door.'],
  waarom:'Een plant zuigt water op door kleine buisjes in de stengel (vaatbundels). Het gekleurde water gaat helemaal naar de bloemblaadjes.',
  vraag:'Lukt het ook met een stengel die je in tweeën splijt en in twee kleuren zet?'},
 {id:'kring',vars:[['Wat verander je in deze proef?','Het voorwerp in de kring','De batterij','Het lampje'],['Waar kijk je naar?','Of het lampje brandt','Hoe zwaar het voorwerp is','Hoe groot het voorwerp is'],['Wat houd je gelijk?','De batterij, het lampje en de snoertjes','Het voorwerp in de kring','Niets, dat maakt niet uit']],meet:{rij:'Voorwerp',rijen:['paperclip','gum','sleutel'],kies:['Lampje brandt','Brandt niet']},ovraag:'Welke voorwerpen laten stroom door?',verwacht:['Alleen metalen dingen','Alle harde dingen','Niets, alleen het snoer'],denk:'stroomop',b:2,dom:'K',titel:'Een stroomkring maken',nodig:'Een platte batterij van 4,5 volt, een lampje van 3,5 volt in een fitting, twee snoertjes, paperclip, gum, sleutel, potlood',
  stappen:['Maak een kring: batterij, snoertje, lampje, snoertje, terug naar de batterij.','Brandt het lampje? Dan is de kring gesloten.','Maak de kring open en zet er een voorwerp tussen.','Welke voorwerpen laten de stroom door?'],
  waarom:'Stroom loopt alleen door een gesloten kring. Metalen geleiden stroom, plastic, hout en rubber niet (isolatoren). Het grafiet van een potlood geleidt een beetje.',
  vraag:'Werk nooit met het stopcontact: dat is levensgevaarlijk. Waarom zit er plastic om snoeren?'},
 {id:'eerlijk',vars:[['Wat verander je in deze proef?','De soort bal','De hoogte waarvan je de bal laat vallen','De vloer waar de bal op stuitert'],['Wat meet je?','Hoe hoog de bal terugkomt','Hoe zwaar de bal is','Hoe groot de bal is'],['Wat houd je gelijk?','De valhoogte en de vloer','De soort bal','Niets, dat maakt niet uit']],meet:{rij:'Bal',rijen:['Bal 1','Bal 2','Bal 3'],kol:['Keer 1 (cm)','Keer 2 (cm)','Keer 3 (cm)'],gem:true,graf:'staaf',yn:'cm (gemiddeld)'},ovraag:'Welke bal stuitert het hoogst?',verwacht:['De zwaarste bal','De lichtste bal','De bal met de meeste lucht en het zachtste rubber'],denk:'eerlijkeproef',b:2,dom:'T',titel:'Eerlijke proef: welke bal stuitert het hoogst?',nodig:'Drie verschillende ballen, een meetlint, een maatje',
  stappen:['Laat elke bal van precies dezelfde hoogte vallen (bijvoorbeeld 1 meter).','Laat je maatje kijken hoe hoog de bal terugkomt.','Doe dat drie keer per bal en schrijf alles op in een tabel.','Neem per bal het gemiddelde.'],
  waarom:'In een eerlijke proef verander je maar één ding (de bal) en houd je de rest gelijk (hoogte, vloer). Door vaker te meten, weet je het zekerder.',
  vraag:'Wat gebeurt er als je de valhoogte verandert, maar dezelfde bal gebruikt?'},
 {id:'brug',vars:[['Wat verander je in deze proef?','De vorm van het papier','De afstand tussen de stapels boeken','De soort muntjes'],['Wat meet je?','Hoeveel muntjes de brug houdt','Hoe lang het papier is','Hoe hoog de stapels zijn'],['Wat houd je gelijk?','Het soort papier en de afstand tussen de boeken','De vorm van het papier','Niets, dat maakt niet uit']],meet:{rij:'Vorm',rijen:['Plat','Harmonica','Koker'],kol:['Aantal muntjes'],graf:'staaf',yn:'muntjes'},ovraag:'Welke vorm papier houdt de meeste muntjes?',verwacht:['Een plat vel','Een harmonica','Een koker'],b:2,dom:'T',titel:'De sterkste papieren brug',nodig:'Een paar A4-papiertjes, twee stapels boeken, muntjes',
  stappen:['Leg de stapels 15 cm uit elkaar.','Leg een plat vel papier erover en zet er muntjes op. Hoeveel houdt hij?','Vouw het papier als een harmonica, of rol het tot een koker, en test opnieuw.','Welke vorm is het sterkst?'],
  waarom:'De vorm bepaalt hoe sterk iets is. Geplooid of opgerold papier buigt veel minder door. Daarom hebben golfkarton en bruggen zulke vormen.',
  vraag:'Hoe zou je je brug nog sterker maken met dezelfde hoeveelheid papier?'},
 {id:'vulkaan',meet:{rij:'Wat zag je?',rijen:['Belletjes','Schuim','Het flesje werd koud'],kies:['Ja','Nee'],lees:'Kijk naar je meetkaart: welke tekens van een reactie zag je? Belletjes betekenen dat er een gas ontstond.'},ovraag:'Wat gebeurt er als je azijn bij baksoda giet?',verwacht:['Er gebeurt niets','Het gaat bruisen en schuimen','Het wordt heet en gaat branden'],b:2,dom:'S',titel:'Een bruisende vulkaan',nodig:'Een flesje of bekertje, een bord, 2 eetlepels baksoda (zuiveringszout), azijn, een druppel afwasmiddel',
  stappen:['Zet het flesje op het bord en doe de baksoda erin.','Doe er een druppel afwasmiddel bij.','Giet er een scheut azijn bij en ga een stapje achteruit.','Kijk wat er gebeurt en voel daarna aan het flesje.'],
  waarom:'Azijn en baksoda reageren met elkaar. Er ontstaat een nieuwe stof: het gas koolstofdioxide. De belletjes maken schuim. Dit is een chemische reactie.',
  vraag:'Komt de baksoda terug als je het schuim laat staan?'},
 {id:'kaars',meet:{rij:'Glas',rijen:['Groot glas','Klein glas'],kol:['Seconden tot het uitgaat'],graf:'staaf',yn:'seconden'},ovraag:'Blijft een kaarsje onder een glas branden?',verwacht:['Ja, het blijft branden','Nee, het gaat na een tijdje uit','Het gaat feller branden'],b:3,dom:'S',titel:'Een kaars onder een glas',nodig:'Een waxinelichtje, een groot glas, lucifers (met een volwassene)',
  stappen:['Laat een volwassene het lichtje aansteken.','Zet het glas er voorzichtig omgekeerd overheen.','Tel hoeveel seconden het vlammetje blijft branden.','Probeer het met een kleiner glas.'],
  waarom:'Vuur heeft zuurstof nodig. Onder het glas raakt de zuurstof op en gaat de vlam uit. Onder een groter glas zit meer lucht, dus brandt het langer.',
  vraag:'Hoort deze proef bij de branddriehoek? Welke hoek haal je weg?'},
 {id:'kringloop',meet:{rij:'Moment',rijen:['Na een paar uur','De volgende dag'],kies:['Druppels bovenin','Geen druppels'],lees:'Kijk naar je meetkaart: waar komen de druppels bovenin de zak vandaan?'},ovraag:'Wat gebeurt er met water in een dichte zak in de zon?',verwacht:['Er gebeurt niets','Er komen druppels bovenin de zak','Het water verdwijnt uit de zak'],denk:'condens',b:3,dom:'A',titel:'Een waterkringloop in een zak',nodig:'Een plastic zakje met rits, water, blauwe kleurstof, plakband, een stift, een zonnig raam',
  stappen:['Teken op de zak een zon, wolken en golven.','Doe een laagje gekleurd water in de zak en sluit hem goed.','Plak de zak tegen een zonnig raam.','Kijk na een paar uur en de volgende dag.'],
  waarom:'De zon verwarmt het water: het verdampt. Tegen het koelere plastic bovenin condenseert de waterdamp tot druppels, die naar beneden glijden: regen. Zo werkt de waterkringloop.',
  vraag:'Waarom wordt het water in de zak niet minder?'},
 {id:'hart',meet:{rij:'Moment',rijen:['Rust','Na springen','1 min later','2 min later','3 min later'],kol:['Slagen per minuut'],graf:'lijn',xn:'moment',yn:'slagen per minuut'},ovraag:'Wat doet je hartslag als je een minuut springt?',verwacht:['Hij gaat omhoog','Hij gaat omlaag','Hij blijft gelijk'],b:3,dom:'M',titel:'Je hartslag meten',nodig:'Een klok met secondewijzer of een stopwatch',
  stappen:['Leg twee vingers in je hals naast je luchtpijp, of aan de binnenkant van je pols.','Tel 15 seconden je hartslag en doe dat keer 4.','Spring één minuut op en neer en meet opnieuw.','Meet elke minuut tot je weer rustig bent.'],
  waarom:'Als je beweegt, hebben je spieren meer zuurstof en energie nodig. Je hart pompt dan sneller. Hoe fitter je bent, hoe sneller je hartslag weer rustig wordt.',
  vraag:'Maak een lijngrafiek van je metingen. Wat zie je?'},
 {id:'zout',meet:{rij:'Plek',rijen:['In het filter','Op het schoteltje'],kies:['Zand','Zout','Niets'],lees:'Kijk naar je meetkaart: welke stof bleef waar achter? Waarom ging de ene stof wel door het filter en de andere niet?'},ovraag:'Kun je zout en zand weer uit water halen?',verwacht:['Alleen het zand','Alleen het zout','Allebei, op een andere manier'],denk:'oplossen',b:4,dom:'S',titel:'Zout terugwinnen uit zout water',nodig:'Water, zout, zand, een koffiefilter, een trechter of zeef, een schoteltje',
  stappen:['Maak een mengsel van water, een lepel zout en een lepel zand. Roer goed.','Giet het door het koffiefilter. Wat blijft achter in het filter?','Giet het heldere water (filtraat) op een schoteltje.','Laat het een paar dagen staan op een warme plek.'],
  waarom:'Zand lost niet op en blijft in het filter (filtreren). Zout is opgelost en gaat door het filter. Als het water verdampt (indampen), blijven zoutkristallen achter.',
  vraag:'Welke stofeigenschap gebruik je bij filtreren, en welke bij indampen?'},
 {id:'chroma',meet:{rij:'Stift',rijen:['Zwart','Bruin','Groen'],kol:['Aantal kleuren'],graf:'staaf',yn:'kleuren'},ovraag:'Uit hoeveel kleuren bestaat zwarte inkt?',verwacht:['Uit één kleur: zwart','Uit meer kleuren','Dat verschilt per stift'],b:4,dom:'S',titel:'Kleuren scheiden (chromatografie)',nodig:'Koffiefilter, zwarte en bruine viltstiften (niet watervast), een glas met een laagje water',
  stappen:['Knip een strook van het koffiefilter.','Zet 2 cm van de onderkant een dikke stip met een stift.','Hang de strook in het glas: de stip boven het water.','Kijk hoe het water omhoog kruipt.','Doe het ook met een bruine en een groene stift en tel hoeveel kleuren je ziet.'],
  waarom:'Zwarte inkt is een mengsel van kleurstoffen. Elke kleurstof wordt anders meegenomen door het water en komt op een andere hoogte terecht.',
  vraag:'Hebben stiften van verschillende merken dezelfde kleurstoffen?'},
 {id:'slinger',vars:[['Wat verander je eerst in deze proef?','De lengte van het touw','Het gewichtje en de lengte tegelijk','Hoe hard je duwt'],['Wat meet je?','De tijd van tien keer heen en weer','Hoe zwaar het gewichtje is','Hoe lang het touw is'],['Wat houd je gelijk als je de lengte verandert?','Het gewichtje en hoe ver je het loslaat','De lengte van het touw','Niets, dat maakt niet uit']],meet:{rij:'Lengte touw',rijen:['25 cm','50 cm','75 cm','100 cm'],kol:['Tijd voor 10 keer (s)'],graf:'lijn',xn:'lengte touw',yn:'seconden'},ovraag:'Waar hangt de slingertijd van af?',verwacht:['Van het gewicht','Van de lengte van het touw','Van allebei'],denk:'zwaarvalt',b:4,dom:'K',titel:'Een slinger onderzoeken',nodig:'Touw, een gewichtje (bijvoorbeeld een sleutelbos), een stopwatch, een meetlint',
  stappen:['Hang het gewichtje aan een touw van 50 cm.','Laat het slingeren en meet de tijd van 10 heen-en-weer-bewegingen. Deel door 10.','Herhaal met 25 cm, 75 cm en 100 cm touw.','Herhaal met een zwaarder gewicht en dezelfde lengte.'],
  waarom:'De slingertijd hangt af van de lengte van het touw, niet van het gewicht. Door 10 slingeringen te meten en te delen, meet je nauwkeuriger.',
  vraag:'Wat is hier de onafhankelijke en wat de afhankelijke variabele?'},
 {id:'luchtglas',meet:{rij:'Papiertje',rijen:['Na de proef'],kies:['Droog','Nat'],lees:'Kijk naar je meetkaart: wat hield het water tegen, terwijl het glas leeg leek?'},b:1,dom:'S',ovraag:'Kun je een papiertje droog onder water houden?',verwacht:['Nee, het wordt nat','Ja, als er lucht omheen zit','Alleen als het papier dik is'],denk:'luchtniets',titel:'Een droog papiertje onder water',nodig:'Een bak water, een glas, een propje keukenpapier',
  stappen:['Prop het papiertje en duw het onderin het glas, zodat het blijft zitten.','Draai het glas om.','Duw het glas recht naar beneden in de bak water, helemaal onder.','Haal het glas er recht weer uit en voel aan het papier.'],
  waarom:'In het glas zit lucht. Lucht neemt ruimte in, dus het water kan het glas niet in. Daarom blijft het papiertje droog.',
  vraag:'Wat gebeurt er als je het glas scheef houdt onder water? Kijk naar de bubbels.'},
 {id:'isoleer',vars:[['Wat verander je in deze proef?','Wat er om het potje zit','Hoeveel water er in elk potje zit','De temperatuur van het water aan het begin'],['Wat meet je?','De temperatuur van het water','Hoe zwaar het potje is','Hoe dik de sok is'],['Wat houd je gelijk?','De hoeveelheid water en de begintemperatuur','Wat er om het potje zit','Niets, dat maakt niet uit']],meet:{rij:'Potje',rijen:['Sok','Folie','Bloot'],kol:['Begin (°C)','10 min (°C)','20 min (°C)','30 min (°C)'],graf:'staaf',yn:'°C na 30 minuten'},b:3,dom:'S',ovraag:'Welke jas houdt warm water het langst warm?',verwacht:['De dikste jas, want die maakt warmte','Een wollen sjaal, want die houdt warmte vast','Geen jas, dan blijft het warmer'],denk:'jaswarm',titel:'Welk jasje houdt het warmst?',nodig:'Drie gelijke flesjes of potjes met warm kraanwater (niet kokend), een wollen sok, aluminiumfolie, een thermometer',
  stappen:['Vul de drie potjes met evenveel water van dezelfde temperatuur. Meet de temperatuur.','Doe om het eerste potje de sok, om het tweede folie, het derde blijft bloot.','Meet na 10, 20 en 30 minuten de temperatuur van elk potje.','Zet je metingen in een tabel en vergelijk.'],
  waarom:'Een jasje maakt zelf geen warmte. Het houdt de warmte van het water vast, zodat die minder snel naar de lucht weglekt. Stilstaande lucht tussen de wolvezels isoleert goed.',
  vraag:'Wat zou er gebeuren als je ijsklontjes in een sok stopt? Smelten ze sneller of langzamer?'},
 {id:'touwtel',meet:{rij:'Touw',rijen:['Strak','Slap'],kies:['Goed te horen','Slecht te horen'],lees:'Kijk naar je meetkaart: wanneer ging het geluid het best door het touw?'},vars:[['Wat verander je in deze proef?','Of het touw strak of slap is','Hoe hard je praat','De soort bekers'],['Wat meet je?','Hoe goed je de ander kunt horen','Hoe lang het touw is','Hoe zwaar de bekers zijn'],['Wat houd je gelijk?','Hoe hard je praat en de bekers','Of het touw strak of slap is','Niets, dat maakt niet uit']],b:3,dom:'K',ovraag:'Kan geluid door een touw gaan?',verwacht:['Nee, geluid gaat alleen door lucht','Ja, als het touw strak staat','Ja, ook als het touw slap hangt'],titel:'Een touwtelefoon',nodig:'Twee papieren bekers, een lang touw (5 meter), een prikpen (met een volwassene), twee paperclips',
  stappen:['Prik een klein gaatje in de bodem van elke beker.','Haal het touw door de gaatjes en maak aan de binnenkant een paperclip vast.','Ga zo ver uit elkaar staan dat het touw strak staat. Praat zachtjes in de ene beker en luister bij de andere.','Probeer het daarna met een slap touw.'],
  waarom:'Geluid is trillen. Je stem laat de bodem van de beker trillen, het strakke touw geeft de trilling door, en de andere beker trilt mee. Een slap touw geeft de trilling niet goed door.',
  vraag:'Werkt het ook met een metalen draad of een dun visdraadje? Onderzoek het eerlijk.'},
 {id:'condensglas',meet:{rij:'Druppels',rijen:['Kleur van de druppels'],kies:['Blauw','Kleurloos'],lees:'Kijk naar je meetkaart: kwam het water van binnen uit het glas, of uit de lucht?'},b:4,dom:'S',ovraag:'Waar komen de druppels op een koud glas vandaan?',verwacht:['Uit het water in het glas','Uit de lucht om het glas','Uit het glas zelf'],denk:'condens',titel:'Druppels op een koud glas',nodig:'Een droog glas, ijsblokjes, water, blauwe kleurstof, een theedoek',
  stappen:['Droog de buitenkant van het glas goed af.','Doe ijsblokjes, water en een paar druppels blauwe kleurstof in het glas.','Wacht tien minuten.','Veeg met een witte theedoek over de buitenkant. Welke kleur hebben de druppels?'],
  waarom:'De druppels zijn kleurloos, dus ze komen niet uit het glas. Waterdamp uit de lucht koelt af tegen het koude glas en condenseert tot water. Hoe vochtiger de lucht, hoe meer druppels.',
  vraag:'Komen er ook druppels als je het glas met ijswater in de koelkast zet? Leg uit waarom wel of niet.'}
 ,{id:'voelzak',b:1,dom:'M',ovraag:'Kun je dingen herkennen zonder te kijken?',verwacht:['Nee, dan weet je niets','Ja, met je handen voel je de vorm','Alleen als je ze hoort'],titel:'De voelzak',nodig:'Een kussensloop of stoffen tas, zes kleine spullen (een lepel, een gum, een dennenappel, een knikker, een sok, een sleutel)',
  meet:{rij:'Ding',rijen:['lepel','gum','dennenappel','knikker','sok','sleutel'],kies:['Geraden','Niet geraden']},
  stappen:['Laat een volwassene of maatje de spullen in de zak doen, zonder dat jij kijkt.','Steek je hand in de zak en pak één ding.','Voel goed: is het hard of zacht, glad of ruw, koud of warm? Wat is het?','Haal het eruit en kijk of je het goed had.'],
  waarom:'In je huid zitten heel veel zenuwen. Die voelen of iets hard, zacht, glad, ruw, warm of koud is. Je hersenen zetten dat samen en herkennen zo het ding, ook zonder te kijken.',
  vraag:'Lukt het net zo goed met een handschoen aan? Probeer het.'}
 ,{id:'regen',b:1,dom:'A',ovraag:'Valt er elke dag evenveel regen?',verwacht:['Ja, elke dag evenveel','Nee, elke dag anders','Het regent bijna nooit'],titel:'Een regenmeter maken',nodig:'Een lege plastic fles (laat een volwassene de bovenkant eraf knippen), een liniaal, plakband, een paar steentjes',
  meet:{rij:'Dag',rijen:['Dag 1','Dag 2','Dag 3','Dag 4','Dag 5','Dag 6','Dag 7'],kol:['Regen (mm)'],graf:'staaf',yn:'mm regen'},
  stappen:['Leg de steentjes onderin de fles en zet de bovenkant er omgekeerd in, als een trechter.','Giet er water in tot de steentjes net onder water staan. Plak de liniaal op de fles met de 0 bij het water.','Zet de fles buiten op een open plek, niet onder een boom.','Kijk elke dag op dezelfde tijd hoeveel millimeter erbij is gekomen. Giet daarna terug tot de 0.'],
  waarom:'Het weer verandert elke dag. Een regenmeter vangt de regen op. Weerkundigen meten regen in millimeters: 1 millimeter regen betekent dat er op elke vierkante meter 1 liter water is gevallen.',
  vraag:'Komt er minder regen in je regenmeter als je hem onder een boom zet? Waarom?'}
 ,{id:'toren',b:1,dom:'T',ovraag:'Welke toren valt het minst snel om?',verwacht:['Een smalle toren','Een toren die onderaan breed is','Dat maakt niet uit'],titel:'Een stevige toren bouwen',nodig:'Twintig blokken of lege doosjes',
  meet:{rij:'Toren',rijen:['Smal','Onderaan breed'],kies:['Blijft staan','Valt om']},
  stappen:['Bouw een toren van tien blokken, allemaal recht op elkaar.','Bouw nog een toren van tien blokken, met onderaan vier blokken naast elkaar en bovenaan één.','Blaas tegen allebei de torens even hard, of duw er zachtjes tegen met één vinger.','Welke toren blijft staan?'],
  waarom:'Een toren met een brede onderkant staat steviger. Het zware deel zit laag, en hij kan verder scheef staan voordat hij omvalt. Daarom zijn piramides en hoge torens onderaan breder dan bovenaan.',
  vraag:'Kun je een smalle toren steviger maken door er onderin iets zwaars te leggen?'}
 ,{id:'reactie',b:2,dom:'M',ovraag:'Word je sneller als je oefent met vangen?',verwacht:['Ja, je wordt steeds sneller','Nee, je blijft even snel','Je wordt juist langzamer'],titel:'Je reactietijd meten',nodig:'Een liniaal van 30 cm, een maatje',
  meet:{rij:'Poging',rijen:['Keer 1','Keer 2','Keer 3','Keer 4','Keer 5'],kol:['Gevangen bij (cm)'],graf:'lijn',xn:'poging',yn:'cm'},
  stappen:['Je maatje houdt de liniaal bovenaan vast, met de 0 onderaan.','Houd je duim en wijsvinger open rond de 0, zonder de liniaal aan te raken.','Je maatje laat de liniaal los zonder te waarschuwen. Vang hem zo snel als je kunt.','Lees af bij welke centimeter je hem vangt. Doe het vijf keer.'],
  waarom:'Je ogen zien dat de liniaal valt. Via zenuwen gaat er een bericht naar je hersenen en daarna naar de spieren van je vingers. Dat kost even tijd: je reactietijd. Hoe minder centimeter, hoe sneller je was. Door te oefenen word je vaak iets sneller.',
  vraag:'Ben je net zo snel met je andere hand?'}
 ,{id:'zonwijzer',meet:{rij:'Tijd',rijen:['9 uur','12 uur','15 uur'],kol:['Lengte schaduw (cm)'],graf:'lijn',xn:'tijd',yn:'cm'},b:2,dom:'A',ovraag:'Kun je met de zon zien hoe laat het is?',verwacht:['Nee, dat kan alleen met een klok','Ja, de schaduw verschuift met de tijd','Alleen in de zomer'],denk:'dagnacht',titel:'Een zonnewijzer maken',nodig:'Een stuk karton, een potlood of stokje, een bolletje klei, een pen, een klok, een zonnige dag',
  stappen:['Zet het potlood rechtop in de klei, midden op het karton.','Leg het karton buiten op een vlakke plek waar het de hele dag kan blijven liggen.','Teken elk heel uur een streep langs de schaduw en schrijf de tijd erbij.','Meet om 9, 12 en 15 uur hoe lang de schaduw is.','Lees op een andere zonnige dag de tijd af van je zonnewijzer. Klopt hij?'],
  waarom:'De aarde draait in 24 uur één keer om haar as. Daardoor lijkt de zon langs de hemel te bewegen en draait de schaduw mee. Vroeger lazen mensen zo de tijd af.',
  vraag:'Klopt je zonnewijzer over een maand nog precies? Probeer het.'}
 ,{id:'kiemlicht',b:3,dom:'D',ovraag:'Heeft een zaadje licht nodig om te kiemen?',verwacht:['Ja, zonder licht kiemt het niet','Nee, water en warmte zijn genoeg','Het heeft alleen aarde nodig'],denk:'plantvoedsel',titel:'Wat heeft een zaadje nodig?',nodig:'Tuinkerszaadjes, drie schoteltjes, watten of keukenpapier, water, een donkere kast',
  meet:{rij:'Schoteltje',rijen:['1 Nat, licht','2 Nat, donker','3 Droog, licht'],kol:['Gekiemd na 5 dagen'],graf:'staaf',yn:'zaadjes'},
  vars:[['Wat vergelijk je bij schoteltje 1 en 2?','Of er licht is','Of er water is','Hoeveel zaadjes erop liggen'],['Wat meet je?','Hoeveel zaadjes kiemen','Hoe zwaar de zaadjes zijn','Hoe groot het schoteltje is'],['Wat houd je bij schoteltje 1 en 2 gelijk?','Het water, de warmte en het soort zaadjes','Of er licht is','Niets, dat maakt niet uit']],
  stappen:['Leg op elk schoteltje een laagje watten met tien zaadjes.','Maak schoteltje 1 en 2 nat. Schoteltje 3 blijft droog.','Zet schoteltje 1 en 3 in de vensterbank en schoteltje 2 in een donkere kast.','Houd 1 en 2 vochtig en tel na 5 dagen hoeveel zaadjes gekiemd zijn.'],
  waarom:'Om te kiemen heeft een zaadje water en warmte nodig. Het groeit eerst op het voedsel dat in het zaadje zelf zit. Licht is pas nodig als er blaadjes zijn, want daarmee maakt de plant nieuw voedsel. In het donker worden de plantjes lang, dun en geel.',
  vraag:'Wat gebeurt er met de plantjes uit de kast als je ze daarna in het licht zet?'}
 ,{id:'wip',b:3,dom:'T',ovraag:'Waar moet je duwen om iets zwaars het makkelijkst op te tillen?',verwacht:['Dicht bij het steunpunt','Ver van het steunpunt','Dat maakt niet uit'],titel:'Een hefboom van een liniaal',nodig:'Een liniaal van 30 cm, een rond potlood, een stapeltje van 5 muntjes, nog 15 losse muntjes van dezelfde soort',
  meet:{rij:'Muntjes rechts op',rijen:['14 cm','20 cm','28 cm'],kol:['Muntjes nodig'],graf:'staaf',yn:'muntjes'},
  vars:[['Wat verander je in deze proef?','Waar je de losse muntjes neerlegt','Hoe groot de stapel links is','Waar het steunpunt zit'],['Wat meet je?','Hoeveel muntjes nodig zijn om de stapel op te tillen','Hoe lang de liniaal is','Hoe zwaar één muntje is'],['Wat houd je gelijk?','De stapel links en het steunpunt','Waar je de losse muntjes neerlegt','Niets, dat maakt niet uit']],
  stappen:['Leg de liniaal als een wip over het potlood, met het potlood onder de 10 cm.','Leg de stapel van 5 muntjes op de 2 cm.','Leg aan de andere kant op de 28 cm één voor één losse muntjes tot de stapel omhoog gaat. Tel ze.','Haal ze weg en doe hetzelfde op de 20 cm en de 14 cm.'],
  waarom:'Hoe verder van het steunpunt je duwt, hoe minder kracht je nodig hebt. Dat is de hefboomwet: kracht keer afstand tot het steunpunt is aan beide kanten gelijk. Daarom zit de klink van een deur ver van de scharnieren.',
  vraag:'Wat gebeurt er als je het potlood dichter bij de stapel legt?'}
 ,{id:'tweeogen',b:4,dom:'M',ovraag:'Waarom heb je twee ogen?',verwacht:['Als reserve, voor als er één stuk is','Om goed afstand te kunnen schatten','Daar is geen reden voor'],titel:'Zien met twee ogen',nodig:'Een pen met een dop',
  meet:{rij:'Kijken met',rijen:['Twee ogen','Eén oog'],kol:['Gelukt (van de 5)'],graf:'staaf',yn:'keer gelukt'},
  vars:[['Wat verander je in deze proef?','Of je met één of twee ogen kijkt','Hoe ver je armen gestrekt zijn','De pen'],['Wat meet je?','Hoe vaak het lukt om de dop op de pen te zetten','Hoe lang de pen is','Hoe snel je knippert'],['Wat houd je gelijk?','De pen en hoe ver je armen gestrekt zijn','Of je met één of twee ogen kijkt','Niets, dat maakt niet uit']],
  stappen:['Houd de dop in de ene hand en de pen in de andere, met gestrekte armen opzij.','Breng je handen snel naar elkaar toe en probeer de dop in één keer op de pen te zetten. Doe het vijf keer met twee ogen open.','Doe nu één oog dicht en probeer het weer vijf keer.','Vergelijk: hoe vaak lukte het?'],
  waarom:'Je ogen zitten een stukje uit elkaar en zien allebei een iets ander beeld. Je hersenen vergelijken die twee beelden en schatten daarmee hoe ver iets weg is. Dat heet diepte zien. Met één oog moet je meer raden.',
  vraag:'Hoe zou een dier met ogen opzij van zijn kop, zoals een konijn, afstand schatten?'}
 ,{id:'gist',b:4,dom:'D',ovraag:'Bij welke temperatuur maakt gist het meeste gas?',verwacht:['In koud water','In lauw water','In heet water'],titel:'Gist blaast een ballon op',nodig:'Drie kleine lege flesjes, drie ballonnen, een zakje gedroogde gist, suiker, een meetlint, koud, lauw en heet kraanwater (niet kokend, met een volwassene)',
  meet:{rij:'Water',rijen:['Koud','Lauw','Heet'],kol:['Omtrek ballon (cm)'],graf:'staaf',yn:'cm na 30 minuten'},
  vars:[['Wat verander je in deze proef?','De temperatuur van het water','De hoeveelheid gist','De soort ballon'],['Wat meet je?','Hoe groot de ballon wordt','Hoe zwaar het flesje is','Hoe warm de ballon is'],['Wat houd je gelijk?','De hoeveelheid gist, suiker en water','De temperatuur van het water','Niets, dat maakt niet uit']],
  stappen:['Doe in elk flesje een theelepel gist en twee theelepels suiker.','Giet in het eerste flesje koud water, in het tweede lauw water en in het derde heet water. Overal evenveel.','Trek over elk flesje snel een ballon.','Meet na 30 minuten met het meetlint de omtrek van elke ballon.'],
  waarom:'Gist bestaat uit heel kleine levende schimmels. Ze eten suiker en maken daarbij koolstofdioxide. Dat gas blaast de ballon op. In lauw water werken ze het best: kou maakt ze traag en heet water doodt ze. Zo rijst ook brooddeeg.',
  vraag:'Wat gebeurt er als je de suiker weglaat?'}
 ,{id:'krater',b:4,dom:'A',ovraag:'Wordt een krater groter als een steen van hoger valt?',verwacht:['Nee, hij blijft even groot','Ja, hoe hoger, hoe groter','Hij wordt juist kleiner'],titel:'Inslagkraters maken',nodig:'Een bak met een laag bloem van 5 cm, een beetje cacaopoeder, een knikker, een liniaal of meetlint',
  meet:{rij:'Valhoogte',rijen:['20 cm','40 cm','60 cm','80 cm'],kol:['Krater breed (cm)'],graf:'lijn',xn:'valhoogte',yn:'cm'},
  vars:[['Wat verander je in deze proef?','De hoogte waarvan de knikker valt','De soort knikker','De dikte van de laag bloem'],['Wat meet je?','Hoe breed de krater is','Hoe zwaar de knikker is','Hoeveel bloem er in de bak zit'],['Wat houd je gelijk?','Dezelfde knikker en een gladde laag bloem','De valhoogte','Niets, dat maakt niet uit']],
  stappen:['Strijk de bloem glad en strooi er een dun laagje cacao over.','Laat de knikker vallen van 20 cm hoog.','Meet hoe breed de krater is. Haal de knikker eruit en strijk alles weer glad.','Doe hetzelfde van 40, 60 en 80 cm hoog.'],
  waarom:'Hoe hoger de knikker valt, hoe harder hij gaat en hoe meer energie hij heeft. Daardoor wordt de krater groter. De kraters op de maan zijn zo ontstaan door inslagen van rotsblokken. Op de maan is geen wind of regen, dus blijven ze miljoenen jaren zichtbaar.',
  vraag:'Zie je ook de strepen van bloem die om de krater heen liggen? Die heeft de maan ook.'}
 ,{id:'elektromagneet',b:4,dom:'T',ovraag:'Wordt een elektromagneet sterker met meer windingen?',verwacht:['Nee, het maakt niet uit','Ja, meer windingen maakt hem sterker','Hij wordt juist zwakker'],titel:'Een elektromagneet maken',nodig:'Een platte batterij van 4,5 volt, een grote ijzeren spijker, een meter koperdraad met een plastic laagje, paperclips',
  meet:{rij:'Windingen',rijen:['10','20','30','40'],kol:['Paperclips opgetild'],graf:'lijn',xn:'windingen',yn:'paperclips'},
  vars:[['Wat verander je in deze proef?','Het aantal windingen','De batterij','De spijker'],['Wat meet je?','Hoeveel paperclips de spijker optilt','Hoe lang de draad is','Hoe warm de batterij wordt'],['Wat houd je gelijk?','De batterij, de spijker en de draad','Het aantal windingen','Niets, dat maakt niet uit']],
  stappen:['Wikkel de draad tien keer om de spijker. Laat de uiteinden vrij.','Houd de uiteinden tegen de polen van de batterij, nooit langer dan 10 seconden: de draad wordt warm.','Tel hoeveel paperclips de spijker optilt.','Doe hetzelfde met 20, 30 en 40 windingen.'],
  waarom:'Stroom door een draad maakt een magnetisch veld. Met meer windingen tellen die velden bij elkaar op, en de ijzeren spijker maakt het veld nog sterker. Haal je de stroom weg, dan is de magneet uit. Elektromagneten zitten in deurbellen, luidsprekers en kranen op de schroothoop.',
  vraag:'Werkt het ook met een houten stokje in plaats van een spijker?'}
];
// Onderzoekscyclus bij elk proefje (voorspellen, waarnemen, verklaren): eerst de onderzoeksvraag en je verwachting,
// dan de proef, en pas daarna de uitleg. Je keuze blijft alleen op dit scherm (niets bewaard).
const PJ={keuze:{},gedaan:{},meet:{},start:{}};
// Een gedaan proefje telt mee als oefentijd: de echte tijd sinds je het proefje opende (hoogstens 15 minuten),
// één keer per proefje per dag. In S.pj staat alleen per proefje hoe vaak je het deed (geen namen of antwoorden).
const PJ_MAX_SEC = 900;
// Meetkaart: de leerling schrijft eigen metingen op en maakt er een eigen grafiek van.
// Alles staat alleen in het geheugen van dit scherm; er wordt niets bewaard of verstuurd.
const pjGetal = t => { const v=parseFloat(String(t==null?'':t).replace(',','.')); return isFinite(v)?v:null };
function pjWaarde(x,r){ const m=x.meet, st=PJ.meet[x.id]||{};
  if(m.gem){ const v=m.kol.map((c,i)=>pjGetal(st[r+'_'+i])).filter(v=>v!=null); return v.length?Math.round(v.reduce((a,b)=>a+b,0)/v.length*10)/10:null }
  return pjGetal(st[r+'_'+(m.kol.length-1)]) }
function pjMeet(id,r,c,t){ const st=PJ.meet[id]||(PJ.meet[id]={}); st[r+'_'+c]=t; const x=PROEFJES.find(p=>p.id===id);
  if(x.meet.gem){ const el=document.getElementById(`pjg-${id}-${r}`), v=pjWaarde(x,r); if(el) el.textContent=v==null?'':String(v).replace('.',',') } }
function pjMeetKies(id,r,i){ const st=PJ.meet[id]||(PJ.meet[id]={}); st[r+'_k']=i; pjHer(id) }
function pjGraf(id){ const st=PJ.meet[id]||(PJ.meet[id]={}); st.g=true; pjHer(id) }
function pjSchaal(max){ const raw=Math.max(max*1.1,1); for(const s of [1,2,5,10,20,25,50,100,200,500]) if(Math.ceil(raw/s)<=6) return [Math.ceil(raw/s)*s,s]; return [Math.ceil(raw/1000)*1000,1000] }
function pjGrafiek(x){ const m=x.meet, pts=m.rijen.map((n,r)=>[n,pjWaarde(x,r)]).filter(([,v])=>v!=null);
  if(pts.length<2) return '<p class="zacht klein">Vul minstens twee metingen in, dan teken ik je grafiek.</p>';
  const [ymax,stap]=pjSchaal(Math.max(...pts.map(([,v])=>v))), label=`Jouw grafiek: ${m.yn} per ${m.rij.toLowerCase()}`;
  if(pts.some(([,v])=>v<0)) return '<p class="zacht klein">Een grafiek met getallen onder nul teken ik niet. Kijk goed naar je tabel.</p>';
  return `<div class="figuur">${m.graf==='lijn'?lijnGrafiek(label,m.xn,m.yn,pts,ymax,stap):staafGrafiek(label,m.yn,pts,ymax,stap)}</div>`;
}
function meetKaart(x){ const m=x.meet, st=PJ.meet[x.id]||{};
  const kop=m.kies?['Wat zag je?']:m.kol.concat(m.gem?['Gemiddeld']:[]);
  const rij=(n,r)=>m.kies
    ?`<td><div class="pjkeus">${m.kies.map((k,i)=>`<button class="knop klein${st[r+'_k']===i?'':' zacht'}" onclick="pjMeetKies('${x.id}',${r},${i})">${esc(k)}</button>`).join('')}</div></td>`
    :m.kol.map((c,i)=>`<td><input class="meetin" type="text" inputmode="decimal" maxlength="6" aria-label="${esc(n+', '+c)}" value="${esc(st[r+'_'+i]||'')}" oninput="pjMeet('${x.id}',${r},${i},this.value)"></td>`).join('')
     +(m.gem?`<td id="pjg-${x.id}-${r}">${(v=>v==null?'':String(v).replace('.',','))(pjWaarde(x,r))}</td>`:'');
  return `<div class="meetkaart"><table class="meettabel"><caption>Mijn meetkaart</caption><thead><tr><th>${esc(m.rij)}</th>${kop.map(k=>`<th>${esc(k)}</th>`).join('')}</tr></thead>
    <tbody>${m.rijen.map((n,r)=>`<tr><td>${esc(n)}</td>${rij(n,r)}</tr>`).join('')}</tbody></table>
    ${m.graf?(st.g?pjGrafiek(x):''):''}
    ${m.graf?`<button class="knop zacht klein" onclick="pjGraf('${x.id}')">${st.g?'Teken opnieuw':'Maak mijn grafiek'}</button>`:''}
    <p class="zacht klein">Je meetkaart wordt niet bewaard. Schrijf je metingen ook op papier als je ze wilt houden.</p></div>`;
}
// Eerlijke proef: vóór de proef benoemt de leerling wat hij verandert, wat hij meet en wat hij gelijk houdt.
// Antwoorden blijven alleen op dit scherm.
PJ.vars={};
function pjVar(id,q,i){ (PJ.vars[id]||(PJ.vars[id]={}))[q]=i; pjHer(id) }
function pjEerlijk(x){ if(!x.vars) return ''; const st=PJ.vars[x.id]||{};
  return `<div class="pjeerlijk"><p><b>Maak het een eerlijke proef.</b> Beantwoord eerst deze vragen.</p>${x.vars.map(([vr,goed,...fout],q)=>{
    const opties=[goed,...fout].slice().sort((a,b)=>a.localeCompare(b,'nl')), k=st[q];
    const fb=k==null?'':opties[k]===goed?'<p class="pjfb goed">Goed zo.</p>':'<p class="pjfb fout">Nog niet. Bij een eerlijke proef verander je maar één ding en houd je de rest gelijk. Probeer het nog eens.</p>';
    return `<p class="pjvr">${esc(vr)}</p><div class="pjkeus">${opties.map((o,i)=>`<button class="knop klein${k===i?'':' zacht'}" onclick="pjVar('${x.id}',${q},${i})">${esc(o)}</button>`).join('')}</div>${fb}`}).join('')}</div>` }
function pjLees(x){ const m=x.meet; if(!m) return '';
  if(m.lees) return `<p><b>${esc(m.lees.split(':')[0])}:</b>${esc(m.lees.slice(m.lees.indexOf(':')+1))}</p>`;
  if(m.kies) return '<p><b>Kijk naar je meetkaart:</b> wat hebben de dingen in dezelfde groep met elkaar gemeen?</p>';
  return m.graf==='lijn'?'<p><b>Kijk naar je grafiek:</b> gaat de lijn omhoog, omlaag of blijft hij gelijk? Wat betekent dat?</p>'
    :'<p><b>Kijk naar je grafiek:</b> welke staaf is het hoogst? Past dat bij wat je verwachtte?</p>' }
const pjHer = id => { const y=window.scrollY; go('proefjes',{id}); window.scrollTo(0,y) };   // zelfde plek houden na een tik
function pjKies(id,i){ PJ.keuze[id]=i; pjHer(id) }
function pjGedaan(id){ PJ.gedaan[id]=true;
  if(S&&S.id){ const d=vandaag(), sl=id+'@'+d; S.pjDag=S.pjDag||{};
    if(!S.pjDag[sl]){ const sec=Math.min(PJ_MAX_SEC,Math.max(0,Math.round((Date.now()-(PJ.start[id]||Date.now()))/1000)));
      S.pjDag={[sl]:1,...Object.fromEntries(Object.entries(S.pjDag).filter(([k])=>k.endsWith('@'+d)))};
      S.pj=S.pj||{}; S.pj[id]=(S.pj[id]||0)+1;
      if(sec){ S.tijd=(S.tijd||0)+sec; const w=weekId(); S.week[w]=(S.week[w]||0)+sec; S.dag[d]=(S.dag[d]||0)+sec }
      bewaar(); if(sec>=60) melding(`Goed gedaan! Je proefje telt mee: ${Math.round(sec/60)} minuten oefentijd.`,4000) } }
  pjHer(id) }
function proefCyclus(x){
  const k=PJ.keuze[x.id], klaar=PJ.gedaan[x.id], df=x.denk&&typeof DENKFOUTEN!=='undefined'&&DENKFOUTEN[x.denk];
  const stap=(n,t,inh,uit)=>`<div class="pjstap${uit?' uit':''}"><span class="pjnr">${n}</span><div><h3>${t}</h3>${inh}</div></div>`;
  return `<div class="pjcyclus">
    ${stap(1,'Onderzoeksvraag',`<p>${esc(x.ovraag)}</p>`)}
    ${stap(2,'Wat denk je?',`<div class="pjkeus">${x.verwacht.map((v,i)=>`<button class="knop klein${k===i?'':' zacht'}" onclick="pjKies('${x.id}',${i})">${esc(v)}</button>`).join('')}</div>${k==null?'<p class="zacht klein">Kies eerst wat jij verwacht. Er is nog geen goed of fout.</p>':''}`)}
    ${stap(3,'Doe de proef',k==null?'<p class="zacht klein">Eerst je verwachting kiezen.</p>':`${pjEerlijk(x)}<p><b>Dit heb je nodig:</b> ${esc(x.nodig)}</p><ol class="tlkenmerk">${x.stappen.map(t=>`<li>${esc(t)}</li>`).join('')}</ol>${x.meet?meetKaart(x):''}${klaar?'':`<button class="knop klein" onclick="pjGedaan('${x.id}')">Ik heb de proef gedaan</button>`}`,k==null)}
    ${stap(4,'Hoe komt dat?',klaar?`<p>Jij verwachtte: <b>${esc(x.verwacht[k])}</b>. Klopte dat met wat je zag?</p>${pjLees(x)}<p>${esc(x.waarom)}</p>${df?`<p class="pjdenk">${esc(df.weerleg)}</p>`:''}`:'<p class="zacht klein">Dit zie je als je de proef hebt gedaan.</p>',!klaar)}
    ${stap(5,'Onderzoek verder',klaar?`<p>${esc(x.vraag)}</p>`:'',!klaar)}
  </div>
  <div class="voet" style="justify-content:flex-start"><button class="knop zacht klein" onclick="go('proefjes')">Sluiten</button>${klaar
    ?`<button class="knop klein" onclick="startOefen({modus:'domein',dom:'${x.dom}',n:5})">Check wat je weet: 5 vragen over ${esc(DOM[x.dom].kort.toLowerCase())}</button>`
    :`<button class="knop klein" onclick="startOefen({modus:'domein',dom:'${x.dom}'})">Oefen ${esc(DOM[x.dom].kort.toLowerCase())}</button>`}</div>`;
}
SCHERMEN.proefjes=function(p){
  const b=band(S.niv||1), open=p&&p.id; if(open&&!PJ.start[open]) PJ.start[open]=Date.now();
  const pjN=S.pj||{}, gedaan=PROEFJES.filter(x=>pjN[x.id]).length;
  const kaart=x=>`<div class="kaart" id="pj-${x.id}" style="margin-top:12px"><span class="eyebrow" style="color:${DOM[x.dom].k}">${DOM[x.dom].ic} ${esc(DOM[x.dom].naam)} · vanaf ${esc(BANDNAAM[x.b])}</span>
    <h2 style="margin:6px 0">${esc(x.titel)}</h2>
    ${open===x.id?proefCyclus(x)
     :`<p class="zacht klein" style="margin:0 0 10px">${pjN[x.id]?'<b>✓ Gedaan</b> · ':''}${esc(x.nodig)}</p><button class="knop klein" onclick="go('proefjes',{id:'${x.id}'})">Bekijk het proefje</button>`}</div>`;
  const nu=PROEFJES.filter(x=>x.b<=b), later=PROEFJES.filter(x=>x.b>b);
  return `<div class="wrap smal"><div class="top"><button class="terug" onclick="go('home')">← Dashboard</button><h1>Proefjes</h1></div>
    <p class="zacht">Proefjes die je thuis of in de klas kunt doen, met gewone spullen. Doe ze met een volwassene in de buurt. Bedenk eerst wat je verwacht, doe dan de proef en kijk of je verwachting klopte. Een proefje dat je hebt gedaan, telt mee als oefentijd.</p>
    ${gedaan?`<p class="klein"><b>Jij deed al ${gedaan} van de ${PROEFJES.length} proefjes.</b></p>`:''}
    ${nu.map(kaart).join('')}
    ${later.length?`<h2 class="sectie">Voor later</h2>${later.map(kaart).join('')}`:''}</div>${VOET()}`;
};

// ===== Natuur buiten: praktijkopdrachten per natuurgebied, voor ouders en scholen =====
// Kies een natuurgebied en een leeftijd; de opdrachten, de zoekkaart en het natuurdagboek passen zich daaraan aan.
// Anoniem door ontwerp: er wordt alleen een leeftijdsgroep gekozen (geen naam, geen geboortedatum), de app vraagt
// nooit om de locatie, en het natuurdagboek blijft op papier (er wordt niets geüpload). Alleen het gekozen gebied en
// de leeftijdsgroep worden op dit apparaat onthouden, zodat je de volgende keer verder kunt.
// Alle teksten zijn eigen teksten. Bij elk gebied staan links naar de beheerder en naar Waarneming.nl; we nemen
// geen tekst of beelden van die sites over.
// Nieuwe regio's en gebieden toevoegen: zet het gebied in GEBIEDEN en het id in de lijst van zijn regio in REGIOS.

const BUITEN_KEY = 'ntniveau-buiten';
let BUITEN = (()=>{ try{ return JSON.parse(localStorage.getItem(BUITEN_KEY)||'null')||{} }catch(e){ return {} } })();
const buitenBewaar = () => { try{ localStorage.setItem(BUITEN_KEY,JSON.stringify({g:BUITEN.g||'',b:BUITEN.b||0})) }catch(e){} };

// Leeftijdsgroepen: dezelfde vier banden als de vragenbank (zie n0-basis.js).
const LEEFTIJDEN = [
  {b:1, naam:'groep 3 en 4', jaar:'6 tot 8 jaar'},
  {b:2, naam:'groep 5 en 6', jaar:'8 tot 10 jaar'},
  {b:3, naam:'groep 7 en 8', jaar:'10 tot 12 jaar'},
  {b:4, naam:'klas 1 tot en met 3', jaar:'12 tot 15 jaar'}
];
// Seizoen uit de datum van het apparaat (geen locatie nodig).
const SEIZOENEN = [{id:'l',naam:'lente',mnd:[3,4,5]},{id:'z',naam:'zomer',mnd:[6,7,8]},{id:'h',naam:'herfst',mnd:[9,10,11]},{id:'w',naam:'winter',mnd:[12,1,2]}];
const seizoenNu = (d=new Date()) => SEIZOENEN.find(s=>s.mnd.includes(d.getMonth()+1));

// Bronnen: alleen links, geen overgenomen tekst of beelden.
const BRON = {
  sbb:   ['Staatsbosbeheer','https://www.staatsbosbeheer.nl/'],
  pwn:   ['PWN (beheerder van het Noordhollands Duinreservaat)','https://www.pwn.nl/'],
  nm:    ['Natuurmonumenten','https://www.natuurmonumenten.nl/'],
  lnh:   ['Landschap Noord-Holland','https://www.landschapnoordholland.nl/'],
  wrn:   ['Waarneming.nl (zelf soorten op naam brengen en tellen)','https://waarneming.nl/'],
  ivn:   ['IVN Natuureducatie (natuuractiviteiten bij jou in de buurt)','https://www.ivn.nl/'],
  teek:  ['Tekenradar (wat te doen bij een tekenbeet)','https://www.tekenradar.nl/']
};

// Natuurregio's. Gebieden zonder uitwerking staan er nog niet in; die komen er stap voor stap bij.
const REGIOS = [
  {id:'nh', naam:'Noord-Holland', gebieden:['schoorl','nhd','schermer']},
  {id:'zh', naam:'Zuid-Holland', gebieden:[]},
  {id:'ut', naam:'Utrecht', gebieden:[]},
  {id:'fl', naam:'Flevoland', gebieden:[]},
  {id:'gl', naam:'Gelderland', gebieden:[]},
  {id:'ov', naam:'Overijssel', gebieden:[]},
  {id:'dr', naam:'Drenthe', gebieden:[]},
  {id:'gr', naam:'Groningen', gebieden:[]},
  {id:'fr', naam:'Friesland', gebieden:[]},
  {id:'ze', naam:'Zeeland', gebieden:[]},
  {id:'nb', naam:'Noord-Brabant', gebieden:[]},
  {id:'li', naam:'Limburg', gebieden:[]}
];

// Zoekkaart: [icoon, wat zoek je, seizoenen (l z h w)]. Algemene dingen die je bijna overal vindt staan in ZOEK_ALGEMEEN.
const ZOEK_ALGEMEEN = [
  ['🪶','een veer','lzhw'],['🐾','een pootafdruk','lzhw'],['🕸️','een spinnenweb','lzh'],['🐦','een vogel die zingt','lzhw'],
  ['🟢','mos op een stam of steen','lzhw'],['🍂','een dood blad','hw'],['🌸','een bloeiende bloem','lz'],['🐞','een kever of lieveheersbeestje','lz'],
  ['🦋','een vlinder','lz'],['🍄','een paddenstoel','h'],['🐌','een slak of slakkenhuisje','lzh'],['☁️','een wolk met een vorm','lzhw'],
  ['🗑️','afval dat je opruimt (met handschoen)','lzhw'],['❄️','rijp of ijs','w'],['🪵','een dode boomstam of tak','lzhw']
];

// Landschap: dezelfde ids en namen als de set "Landschappen van Nederland" in Topo op Niveau
// (RVO Fysisch Geografische Regio's). Een gebied kan in twee landschappen liggen.
const LANDSCHAPPEN = {duinen:'Duinen',zeeklei:'Zeekleigebied',laagveen:'Laagveengebied',rivieren:'Rivierengebied',zand:'Hogere zandgronden',heuvelland:'Heuvelland'};
const landschapTekst = g => (g.landschap||[]).map(l=>LANDSCHAPPEN[l]).filter(Boolean).join(' en ');
const GEBIEDEN = {
  schoorl: {
    naam:'Schoorlse Duinen', landschap:['duinen'], soort:'duinen en bos', plaats:'bij Schoorl en Groet, ten noorden van Alkmaar', beheer:'Staatsbosbeheer', water:false,
    kort:'Het breedste duingebied van Nederland, met de hoogste duinen. Er is kaal stuifzand, heide en veel naaldbos. Het Klimduin bij Schoorl mag je beklimmen.',
    jong:'Hier liggen hele hoge zandheuvels: duinen. Er groeien veel dennenbomen en je mag op het Klimduin klimmen.',
    zoek:[['🌾','helm (stug duingras)','lzhw'],['🌰','een dennenappel','lzhw'],['🌲','een naaldboom','lzhw'],['🟣','bloeiende heide','zh'],
      ['🕳️','een konijnenhol','lzhw'],['🐜','een mierenhoop','lz'],['⛰️','kaal stuifzand','lzhw'],['〰️','ribbels in het zand door de wind','lzhw'],['🦌','sporen van een ree','lzhw']],
    eigen:[
      {id:'zand', ic:'⛰️', titel:'Zand onder je voeten', stappen:{
        1:['Voel met je hand het zand bovenop het Klimduin. Is het warm of koud? Los of vast?','Voel daarna de grond in het bos.','Wat is het verschil? Vertel het aan elkaar.'],
        2:['Neem een klein beetje zand van het kale duin op een wit papiertje. Leg het daarna terug.','Doe hetzelfde met grond uit het bos.','Vergelijk de kleur, de korrels en hoe nat het is.','Waarom is de bosgrond donkerder? Bedenk samen een antwoord.'],
        3:['Vergelijk kaal duinzand met bosgrond: kleur, korrels, geur en vocht.','De bosgrond is donkerder door humus: half vergane naalden en blaadjes.','Zoek een plek waar je de grond van opzij ziet, bijvoorbeeld langs een pad. Zie je lagen?'],
        4:['Zoek langs een pad een plek waar je de grond van opzij ziet. Graaf niet zelf.','Teken de lagen die je ziet en geef ze een naam: humus, lichter zand, donkerder zand.','Leg uit waarom er bovenop het stuifduin bijna geen humus is.']},
       waarom:'Op kaal stuifzand groeit bijna niets: de wind blaast het steeds weg. In het bos vallen elk jaar naalden en blaadjes op de grond. Kleine dieren, schimmels en bacteriën breken die af tot humus. Daardoor wordt de grond donker en kunnen er meer planten groeien.'},
      {id:'wind', ic:'🌬️', titel:'De wind als bouwer', stappen:{
        1:['Kijk naar het zand. Zie je golfjes of ribbels?','Gooi een klein beetje zand omhoog. Waar waait het naartoe?','Zoek het stugge duingras: helm. Voel aan de sprieten.'],
        2:['Zoek ribbels in het zand en kijk welke kant ze op lopen.','Bepaal met een handje zand waar de wind vandaan komt.','Kijk naar een pol helm: ligt er rondom meer zand opgehoopt?'],
        3:['Zoek ribbels in het zand en bepaal de windrichting.','Kijk hoe helm het zand vasthoudt: het groeit gewoon door als het onder het zand raakt.','Waarom hebben mensen hier vroeger helm en dennenbos geplant? Bedenk het samen.'],
        4:['Bepaal de windrichting met de ribbels en met een kompas of de zon.','Vroeger werd hier helm en naaldbos aangeplant om de dorpen te beschermen tegen opstuivend zand. Tegenwoordig laat de beheerder op sommige plekken het zand juist weer stuiven. Bedenk waarom.','Bespreek: wat is beter voor de natuur, een vastgelegd of een stuivend duin?']},
       waarom:'De wind blaast zand op en legt het ergens anders weer neer: zo groeien en verschuiven duinen. Helm houdt het zand vast. Stuivend zand geeft ruimte aan planten en dieren die van kaal zand houden, zoals bepaalde insecten en zandhagedissen.'}
    ],
    bron:['sbb','wrn','ivn','teek']
  },
  nhd: {
    naam:'Noordhollands Duinreservaat', landschap:['duinen'], soort:'duinen, struweel en duinvalleien', plaats:'tussen Bergen en Wijk aan Zee, bij Egmond en Castricum', beheer:'PWN', water:false,
    kort:'Een groot duingebied langs de kust. Grote grazers zoals Schotse hooglanders houden het open. Er groeien veel doornige struiken, zoals duindoorn, en je vindt er veel soorten vlinders.',
    jong:'Een groot duingebied langs de zee. Er lopen grote koeien met lange haren: Schotse hooglanders. Er groeien struiken met prikkels en oranje bessen.',
    zoek:[['🌾','helm (stug duingras)','lzhw'],['🟠','duindoorn met oranje bessen','hw'],['🐂','een grote grazer (van ver!)','lzhw'],['🐇','een konijn of konijnenkeutels','lzhw'],
      ['🦎','een hagedis op een zonnig plekje','lz'],['🫐','een braamstruik','zh'],['🐚','een schelpje in het duinzand','lzhw'],['🦊','sporen van een vos','lzhw'],['🌳','een boom die scheef staat door de wind','lzhw']],
    eigen:[
      {id:'grazers', ic:'🐂', titel:'Wie maait hier het gras?', stappen:{
        1:['Zoek de grote dieren met lange haren. Blijf ver weg en blijf op het pad.','Wat doen ze? Eten, liggen, lopen?','Wat eten ze? Kijk goed.'],
        2:['Zoek de grazers. Blijf op het pad en op ruime afstand: minstens 25 meter.','Kijk vijf minuten: wat eten ze, en wat laten ze staan?','Vergelijk een stuk waar ze grazen met een stuk waar ze niet komen.'],
        3:['Kijk van ruime afstand naar de grazers en schrijf op wat ze eten.','Vergelijk een begraasd stuk met een stuk waar struiken dicht groeien: waar zie je meer bloemen?','Waarom laat de beheerder hier koeien en paarden lopen? Bedenk een antwoord.'],
        4:['Maak twee proefvlakjes van ongeveer één bij één meter (alleen kijken, niet betreden buiten het pad): een begraasd stuk en een dichtgegroeid stuk.','Tel in elk vlak hoeveel verschillende planten je ziet.','Leg uit hoe begrazing de biodiversiteit beïnvloedt.']},
       waarom:'Zonder grazers groeien de duinen dicht met gras en struiken. Dan verdwijnen kleine bloemen en de vlinders die daarvan leven. Grote grazers eten het gras en een deel van de struiken. Zo blijft het duin open en is er plek voor veel verschillende soorten.'},
      {id:'struweel', ic:'🟠', titel:'Een doornig hotel', stappen:{
        1:['Zoek een struik met prikkels: de duindoorn. Raak hem niet aan.','Zie je oranje bessen? Die zijn voor de vogels. Pluk ze niet.','Hoor je vogels in de struik?'],
        2:['Zoek een duindoornstruik en kijk er rustig naar van dichtbij, zonder aan te raken.','Welke dieren zie je in of bij de struik? Vogels, insecten, spinnen?','Waarom zijn de doorns handig voor een vogel die er een nest maakt?'],
        3:['Kijk tien minuten naar een duindoornstruik en noteer elk dier dat je ziet.','Bedenk een voedselketen met de duindoorn erin.','Waarom eten vogels de bessen vooral in de winter?'],
        4:['Kijk tien minuten naar een duindoornstruik en noteer elk dier dat je ziet of hoort.','Teken een voedselweb met de duindoorn, de bessen, insecten, vogels en een roofdier.','Bespreek: wat gebeurt er als het hele duin dichtgroeit met struiken?']},
       waarom:'Struiken met doorns zijn een veilige plek voor vogels om te broeden: katten en andere rovers kunnen er moeilijk bij. De bessen zijn in de winter belangrijk voedsel voor vogels, zoals lijsters.'}
    ],
    bron:['pwn','wrn','ivn','teek']
  },
  schermer: {
    naam:'Polders rond Alkmaar: de Schermer en de Eilandspolder', landschap:['zeeklei','laagveen'], soort:'polder, sloten en veenweide', plaats:'tussen Alkmaar, Schermerhorn, Grootschermer en Graft', beheer:'boeren en natuurbeheerders samen', water:true,
    kort:'De Schermer was een groot meer. Tussen 1633 en 1635 werd het drooggemalen met tientallen windmolens. Midden in de Schermer ligt de Eilandspolder: een waterrijk veenweidegebied met brede sloten, riet en weidevogels zoals de grutto en de kievit.',
    jong:'Hier was vroeger een groot meer. Met molens hebben mensen het water weggepompt. Nu zijn er weilanden, sloten, koeien en vogels.',
    zoek:[['🌀','een molen','lzhw'],['💧','een sloot','lzhw'],['🌿','riet langs het water','lzhw'],['🦆','een eend of meerkoet','lzhw'],
      ['🦢','een zwaan','lzhw'],['🐦','een kievit (vogel met een kuifje)','lz'],['🪶','een grutto (lange snavel, lange poten)','l'],['🐄','een koe of schaap in de wei','lzh'],
      ['🐸','kikkerdril of een kikker','l'],['🪿','ganzen in een grote groep','hw'],['🧱','een dijk','lzhw'],['🌼','een paardenbloem of boterbloem','l'],['🧊','ijs op de sloot (niet op lopen!)','w']],
    eigen:[
      {id:'polder', ic:'🌀', titel:'Lees de polder', stappen:{
        1:['Ga op de dijk staan. Ligt het land lager of hoger dan het water?','Zoek een molen. Waar was die vroeger voor?','Tel hoeveel sloten je ziet.'],
        2:['Ga op de dijk staan en vergelijk de hoogte van het water met het land.','Zoek een molen of een gemaal. Wat doen die met het water?','Teken de polder van bovenaf: dijk, sloten, weilanden, molen.'],
        3:['Ga op de dijk staan: aan de ene kant de ringvaart, aan de andere kant de polder. Hoeveel lager ligt de polder, denk je?','Volg een sloot met je ogen: waar gaat het water naartoe?','Hoe werd de Schermer tussen 1633 en 1635 droog gemaakt? Zoek het samen op.'],
        4:['Maak een doorsnede-tekening: ringvaart, dijk, polder, sloot, molen of gemaal.','Waarom moet er in een polder altijd water worden weggepompt?','Veengrond klinkt in als hij droog wordt: de bodem zakt. Bespreek wat dat betekent voor de toekomst van de polder.']},
       waarom:'Een polder is land dat lager ligt dan het water eromheen. Regen en kwel stromen via de sloten naar een molen of gemaal, en die pompen het water omhoog naar de ringvaart. Zonder pompen loopt de polder weer vol.'},
      {id:'weidevogels', ic:'🐦', titel:'Weidevogels tellen', alleen:'l', stappen:{
        1:['Blijf op de weg of het fietspad. Ga nooit het weiland in.','Zoek een vogel met een kuifje op zijn kop: de kievit.','Hoor je hem roepen? Probeer het na te doen.'],
        2:['Blijf op de weg: in het voorjaar broeden de vogels in het gras.','Tel hoeveel kieviten en grutto\'s je ziet.','Zie je een vogel die luid roept en naar je toe vliegt? Dan ben je dicht bij een nest. Loop rustig verder.'],
        3:['Kies een vaste plek langs de weg en tel tien minuten alle weidevogels.','Schrijf per soort op hoeveel je er ziet.','Waarom hebben weidevogels nat, laat gemaaid grasland nodig?'],
        4:['Tel tien minuten weidevogels vanaf een vaste plek langs de weg.','Zet je telling op Waarneming.nl als je ouders dat goed vinden (met een account van een volwassene).','Bespreek waarom het aantal grutto\'s in Nederland is afgenomen en wat boeren en natuurbeheerders eraan doen.']},
       waarom:'Weidevogels zoals de grutto en de kievit leggen hun eieren op de grond in het weiland. Ze hebben nat grasland nodig met veel insecten en wormen voor de kuikens, en grasland dat pas laat gemaaid wordt.'}
    ],
    bron:['sbb','lnh','wrn','ivn','teek']
  }
};

// ---------- opdrachten die bij elk gebied passen (de creatieve basis) ----------
// stappen per leeftijdsgroep; ontbreekt een groep, dan geldt de groep eronder.
const BUITEN_OPDRACHTEN = [
  {id:'kaart', ic:'🔎', titel:'Seizoenszoekkaart', stappen:{
    1:['Print de zoekkaart of neem hem mee op de telefoon.','Zet een kruisje bij alles wat je vindt.','Heb je een hele rij? Roep dan: bingo!'],
    2:['Print de zoekkaart.','Zet een kruisje bij alles wat je vindt, en schrijf erbij waar je het zag.','Wie heeft als eerste een rij, en wie de hele kaart?'],
    3:['Print de zoekkaart.','Zet een kruisje bij alles wat je vindt en schrijf de echte naam erbij als je die weet.','Zoek namen die je niet weet thuis op, bijvoorbeeld op Waarneming.nl.']},
   waarom:'Door gericht te zoeken, zie je veel meer. Elk seizoen staat er iets anders op de kaart, dus elke keer is het een nieuwe tocht.'},
  {id:'sporen', ic:'🐾', titel:'Sporendetective', stappen:{
    1:['Zoek pootafdrukken in het zand of de modder.','Hoeveel tenen zie je? Is het een vogel, een hond of iets anders?','Teken het spoor na op papier.'],
    2:['Zoek sporen: pootafdrukken, uitwerpselen, haren, veren of aangevreten dennenappels.','Teken elk spoor en meet het met een liniaal.','Raad welk dier het was en waarom je dat denkt.'],
    3:['Zoek minstens drie soorten sporen en teken ze met de maat erbij.','Volg een spoor een stukje (op het pad): liep het dier rustig of rende het?','Zoek thuis op welk dier het was en hoe zeker je bent.'],
    4:['Zoek sporen en maak van elk spoor een tekening met maten en een beschrijving.','Bedenk per spoor wat het dier deed: eten, lopen, rennen, rusten.','Vergelijk met een sporengids of Waarneming.nl en noteer hoe zeker je determinatie is.']},
   waarom:'Veel dieren zijn schuw en laten zich overdag niet zien. Hun sporen vertellen wie er was en wat ze deden. Een pootafdruk is het duidelijkst in nat zand, modder of sneeuw.'},
  {id:'geluid', ic:'👂', titel:'Luisteren in de natuur', stappen:{
    1:['Ga stil staan en doe je ogen dicht.','Steek een vinger op voor elk geluid dat je hoort.','Welke geluiden komen van dieren, welke van de wind en welke van mensen?'],
    2:['Ga op een rustige plek staan en luister twee minuten heel stil.','Teken een geluidenkaart: jij in het midden, en elk geluid op de plek waar het vandaan kwam.','Welk geluid was het hardst en welk het zachtst?'],
    3:['Luister op twee plekken drie minuten, bijvoorbeeld in het bos en op een open stuk.','Maak van elke plek een geluidenkaart.','Op welke plek hoor je meer natuurgeluiden? Hoe komt dat?'],
    4:['Luister op twee plekken drie minuten en turf natuurgeluiden en geluiden van mensen.','Vergelijk de twee plekken.','Bespreek wat lawaai kan betekenen voor vogels die met zang hun gebied laten horen.']},
   waarom:'Je oren zijn een goed natuurinstrument. Vogels zingen vooral in het voorjaar en vroeg in de ochtend, om een partner te lokken en hun gebied te laten horen.'},
  {id:'water', ic:'💧', titel:'Water onderzoeken', water:true, stappen:{
    1:['Ga altijd met een volwassene naar het water en blijf op de kant.','Schep met een bakje een beetje water en kijk erin. Zie je beestjes bewegen?','Giet het water en de beestjes daarna voorzichtig terug.'],
    2:['Neem een witte bak, een zeef of schepnetje en een loep mee. Ga met een volwassene en blijf op de kant.','Schep langs de rand, tussen de planten, en doe alles in de bak met wat slootwater.','Tel hoeveel verschillende beestjes je ziet en teken er twee.','Doe alles daarna voorzichtig terug.'],
    3:['Maak thuis een helderheidsmeter: een wit deksel aan een touw met elke 10 centimeter een knoop.','Laat het deksel vanaf een brug of steiger langzaam zakken (met een volwassene) en tel bij welke knoop je het niet meer ziet.','Schep waterbeestjes en tel hoeveel soorten je vindt.','Doe alles daarna voorzichtig terug.'],
    4:['Meet de helderheid met een zelfgemaakte meter: een wit deksel aan een touw met knopen om de 10 centimeter.','Schep waterbeestjes en zoek ze op met een zoekkaart of Waarneming.nl.','Herhaal dit in een ander seizoen of bij een andere sloot en vergelijk.','Bespreek: wat zeggen de helderheid en het aantal soorten over de waterkwaliteit?']},
   waarom:'Hoe meer verschillende waterbeestjes je vindt, hoe gezonder het water meestal is. Troebel water kan komen door veel algen of door modder die opgewoeld is.'},
  {id:'dagboek', ic:'📓', titel:'Natuurdagboek', stappen:{
    1:['Neem een schrift en potloden mee.','Teken één ding dat je mooi vond.','Schrijf de datum erbij (je ouder mag helpen).'],
    2:['Schrijf de datum, het weer en waar je was.','Teken twee dingen die je zag, zo precies mogelijk.','Schrijf erbij wat je hoorde, rook of voelde.'],
    3:['Gebruik het dagboekblad of een schrift.','Schrijf datum, weer en temperatuur op.','Maak een nauwkeurige tekening van een plant of dier, met pijltjes en namen van de delen.','Schrijf een vraag op die je nog hebt.'],
    4:['Gebruik het dagboekblad of een schrift.','Noteer datum, weer, temperatuur en windrichting.','Maak een wetenschappelijke tekening met schaal en benoemde delen.','Formuleer een onderzoeksvraag voor je volgende bezoek.']},
   waarom:'Door te tekenen kijk je veel beter dan door een foto te maken. Het dagboek blijft van jou: op papier, niet online.'},
  {id:'terug', ic:'🔁', titel:'Wat is er veranderd?', stappen:{
    1:['Kies een vaste boom of struik die je makkelijk terugvindt.','Teken hem nu.','Kom over een paar weken terug en teken hem opnieuw. Wat is anders?'],
    2:['Kies een vaste plek: een boom, een struik of een stukje oever.','Teken of beschrijf wat je ziet. Let op bladeren, bloemen, vruchten en dieren.','Kom in een ander seizoen terug en vergelijk.'],
    3:['Kies een vaste plek die je makkelijk terugvindt.','Noteer elke keer: datum, weer, bladeren, bloemen of vruchten, dieren.','Kom minstens drie keer terug in verschillende seizoenen en maak een overzicht.'],
    4:['Kies een vaste plek en houd daar een jaar lang een logboek bij.','Noteer telkens dezelfde dingen, zodat je eerlijk kunt vergelijken.','Maak aan het eind een tijdlijn en verklaar de veranderingen met wat je weet over seizoenen.']},
   waarom:'De natuur verandert de hele tijd. Wie steeds op dezelfde plek kijkt, ziet hoe een boom uitloopt, bloeit, vruchten maakt en zijn blad verliest. Natuuronderzoekers doen precies hetzelfde.'}
];

// Regels: de natuur en jezelf beschermen. Bij elke regel staat waarom.
const BUITEN_REGELS = [
  ['🥾','Blijf op de paden.','Zo vertrap je geen planten en stoor je geen dieren die in het gras of de struiken wonen of broeden.'],
  ['🌷','Pluk niets en neem niets mee, behalve afval.','Bloemen, bessen en zaden zijn voedsel voor dieren en zorgen voor nieuwe planten.'],
  ['🐕','Houd de hond aan de lijn.','Een loslopende hond jaagt vogels van hun nest en schrikt dieren op.'],
  ['🍞','Geef dieren geen eten.','Brood en ander mensenvoedsel is slecht voor dieren.'],
  ['🐂','Houd afstand van grote grazers en raak wilde dieren niet aan.','Ook rustige dieren kunnen schrikken. Zeker bij jonge dieren in de buurt.'],
  ['🕷️','Controleer jezelf na afloop op teken.','Draag een lange broek en dichte schoenen. Kijk na de wandeling je hele lichaam na, ook achter je oren en in je knieholtes.'],
  ['💧','Ga nooit alleen naar het water.','Kinderen gaan altijd met een volwassene naar een sloot, plas of meer, en lopen nooit op ijs als dat niet is toegestaan.'],
  ['🔥','Kijk vooraf bij de beheerder of het gebied open is.','In het broedseizoen of bij brandgevaar zijn soms paden of delen gesloten.']
];

// ---------- hulpfuncties ----------
const buitenBand = () => BUITEN.b || (S&&S.niv?band(S.niv):1);
const stapVoor = (o,b) => { for(let x=b;x>=1;x--) if(o.stappen[x]) return o.stappen[x]; return [] };
function zoekLijst(g,sz){ return GEBIEDEN[g].zoek.concat(ZOEK_ALGEMEEN).filter(x=>x[2].includes(sz.id)) }
function kaartMaat(b){ return b===1?3:4 }   // 3×3 voor de jongsten, anders 4×4 (bij te weinig items kleiner)
function zoekKaart(g,b,sz){
  const l=zoekLijst(g,sz); let m=kaartMaat(b); while(m>2&&l.length<m*m) m--;
  const r=l.slice().sort(()=>Math.random()-.5).slice(0,m*m);
  return `<div class="zoekkaart" style="grid-template-columns:repeat(${m},minmax(0,1fr))">${r.map(([ic,t])=>`<div class="zkvak"><span class="zkic" aria-hidden="true">${ic}</span><span>${esc(t)}</span></div>`).join('')}</div>`;
}
function buitenKies(g,b){ if(g!=null) BUITEN.g=g; if(b!=null) BUITEN.b=+b; buitenBewaar(); go('buiten',{}) }

// ---------- scherm: Natuur buiten ----------
SCHERMEN.buiten=function(p={}){
  const b=buitenBand(), sz=seizoenNu(), lft=LEEFTIJDEN.find(x=>x.b===b);
  const terug=S&&S.niv?`<button class="terug geenprint" onclick="go('home')">← Dashboard</button>`:`<button class="terug geenprint" onclick="go('welkom')">← Terug</button>`;
  const leeftijdKnoppen=`<div class="buitenkeuze geenprint" role="group" aria-label="Leeftijd">${LEEFTIJDEN.map(x=>`<button class="knop klein${x.b===b?'':' zacht'}" aria-pressed="${x.b===b}" onclick="buitenKies(null,${x.b})">${esc(x.naam)}<small>${esc(x.jaar)}</small></button>`).join('')}</div>`;
  const g=GEBIEDEN[BUITEN.g]?BUITEN.g:'';
  if(!g){
    return `<div class="wrap smal"><div class="top">${terug}<h1>Natuur buiten</h1></div>
      <p class="zacht">Ga met je kind of je klas de natuur in. Kies een natuurgebied en de leeftijd. Je krijgt opdrachten, een zoekkaart voor dit seizoen en een natuurdagboek dat past bij de leeftijd.</p>
      <h2 class="sectie">Leeftijd</h2>${leeftijdKnoppen}
      <h2 class="sectie">Kies een natuurgebied</h2>
      ${REGIOS.map(r=>`<div class="kaart" style="margin-top:12px"><h3 style="margin:0 0 8px">${esc(r.naam)}</h3>${r.gebieden.length?r.gebieden.map(id=>`<button class="tlrij" onclick="buitenKies('${id}')"><span class="tlnaam"><b>${esc(GEBIEDEN[id].naam)}</b><small>${esc(GEBIEDEN[id].soort)} · ${esc(GEBIEDEN[id].plaats)}</small></span></button>`).join(''):`<p class="zacht klein" style="margin:0">Hier komen binnenkort gebieden bij.</p>`}</div>`).join('')}
      <p class="zacht klein" style="margin-top:16px">We vragen alleen een leeftijdsgroep. De app vraagt niet waar je bent en slaat geen namen op. Het natuurdagboek is op papier.</p></div>${VOET()}`;
  }
  const G=GEBIEDEN[g];
  if(p.print==='kaart') return `<div class="wrap smal printvel"><div class="top geenprint"><button class="terug" onclick="go('buiten')">← Terug</button></div>
    <h1 style="margin:0">Zoekkaart ${esc(sz.naam)}</h1><p class="zacht">${esc(G.naam)} · ${esc(lft.naam)}. Zet een kruisje bij alles wat je vindt. Pluk niets en blijf op de paden.</p>
    ${zoekKaart(g,b,sz)}<div class="voet geenprint" style="justify-content:flex-start"><button class="knop" onclick="window.print()">Printen of als pdf bewaren</button><button class="knop zacht" onclick="go('buiten',{print:'kaart'})">Andere kaart</button></div></div>`;
  if(p.print==='dagboek') return `<div class="wrap smal printvel"><div class="top geenprint"><button class="terug" onclick="go('buiten')">← Terug</button></div>
    <h1 style="margin:0">Mijn natuurdagboek</h1><p class="zacht">${esc(G.naam)}</p>
    <div class="dagboek"><p>Datum: ____________________ &nbsp; Weer: ____________________${b>=3?' &nbsp; Temperatuur: ________':''}</p>
    <div class="tekenvak">Teken hier wat je zag${b>=3?' (met namen van de delen)':''}</div>
    <p>Wat ik hoorde, rook of voelde:</p><div class="lijnen"></div>
    ${b>=2?'<p>Wat is er anders dan de vorige keer?</p><div class="lijnen"></div>':''}
    ${b>=3?'<p>Mijn vraag voor de volgende keer:</p><div class="lijnen kort"></div>':''}</div>
    <div class="voet geenprint" style="justify-content:flex-start"><button class="knop" onclick="window.print()">Printen of als pdf bewaren</button></div></div>`;
  const opdrachten=G.eigen.concat(BUITEN_OPDRACHTEN.filter(o=>!o.water||G.water));
  const open=p.id;
  const kaart=o=>{ const st=stapVoor(o,b); const isOpen=open===o.id;
    return `<div class="kaart" id="bo-${o.id}" style="margin-top:12px"><h3 style="margin:0 0 6px">${o.ic} ${esc(o.titel)}${o.alleen&&!o.alleen.includes(sz.id)?` <small class="zacht">(vooral in de lente)</small>`:''}</h3>
      ${isOpen?`<ol class="tlkenmerk">${st.map(s=>`<li>${esc(s)}</li>`).join('')}</ol><p><b>Hoe zit dat?</b> ${esc(o.waarom)}</p>
        ${o.id==='kaart'?`<button class="knop klein" onclick="go('buiten',{print:'kaart'})">Zoekkaart maken</button> `:''}${o.id==='dagboek'?`<button class="knop klein" onclick="go('buiten',{print:'dagboek'})">Dagboekblad printen</button> `:''}
        <button class="knop zacht klein geenprint" onclick="go('buiten')">Sluiten</button>`
       :`<button class="knop klein geenprint" onclick="go('buiten',{id:'${o.id}'})">Bekijk de opdracht</button>`}</div>` };
  return `<div class="wrap smal"><div class="top"><button class="terug geenprint" onclick="buitenKies('')">← Gebieden</button><h1>${esc(G.naam)}</h1></div>
    <p class="eyebrow" style="color:#2E7D32">${esc(G.soort)} · ${esc(G.plaats)}</p>${G.landschap?`<p class="zacht klein" style="margin:2px 0 0">Landschap: ${esc(landschapTekst(G))}</p>`:''}
    <p>${esc(b===1?G.jong:G.kort)}</p>
    <p class="zacht klein">Beheer: ${esc(G.beheer)}. Nu is het ${esc(sz.naam)}: de zoekkaart past zich daaraan aan.</p>
    <h2 class="sectie">Leeftijd</h2>${leeftijdKnoppen}
    <h2 class="sectie">Opdrachten voor ${esc(lft.naam)}</h2>
    ${opdrachten.map(kaart).join('')}
    <h2 class="sectie">Natuurregels</h2>
    <div class="kaart"><ul class="buitenregels">${BUITEN_REGELS.map(([ic,r,w])=>`<li><span aria-hidden="true">${ic}</span> <b>${esc(r)}</b> ${esc(w)}</li>`).join('')}</ul></div>
    <h2 class="sectie">Meer weten</h2>
    <div class="kaart"><p class="zacht klein" style="margin-top:0">Kijk voor openingstijden, routes en actuele regels altijd op de site van de beheerder.</p><ul>${G.bron.map(k=>`<li><a href="${BRON[k][1]}" target="_blank" rel="noopener">${esc(BRON[k][0])}</a></li>`).join('')}</ul></div>
    <div class="voet geenprint" style="justify-content:flex-start;flex-wrap:wrap"><button class="knop" onclick="startOefen({modus:'domein',dom:'D'})">Oefen dieren en planten</button>
      <span id="buitenMeld"><button class="knop zacht klein" onclick="buitenMeldOpen()">Klopt hier iets niet?</button></span></div></div>${VOET()}`;
};

// ---------- "Klopt hier iets niet?" voor een gebied (zelfde route als bij vragen, zie kwaliteit.js) ----------
const BUITEN_MELD=[['feit','Een feit klopt niet'],['veilig','Een opdracht is niet veilig'],['dicht','Een pad of gebied is gesloten'],['taal','Er staat een taalfout in']];
function buitenMeldOpen(){
  const v=$('#buitenMeld'); if(!v) return;
  v.innerHTML=`<div class="kaart" style="padding:14px"><b>Wat klopt er niet?</b>${BUITEN_MELD.map(([k,t],i)=>`<label style="display:block;margin-top:8px"><input type="radio" name="bmReden" value="${k}"${i?'':' checked'}> ${t}</label>`).join('')}
    <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap"><button class="knop klein" onclick="buitenMeldStuur()">Versturen</button><button class="knop zacht klein" onclick="go('buiten')">Annuleren</button></div></div>`;
}
function buitenMeldStuur(){
  const r=document.querySelector('input[name="bmReden"]:checked'), g=BUITEN.g||'';
  if(S&&S.id) event({t:'melding',vc:'gb:'+g,sj:'buiten|'+g,ld:'buiten',vorm:'gebied',niv:S.niv||0,reden:r?r.value:'feit',vraag:(GEBIEDEN[g]||{}).naam||g,opties:'',juist:'',gegeven:'',goed:false});
  const v=$('#buitenMeld'); if(v) v.innerHTML=S&&S.id?`<p class="zacht klein">Dank je! We kijken het na.</p>`:`<p class="zacht klein">Dank je! Meld het via Contact onderaan de pagina, dan kijken we het na.</p>`;
}

// Natuur & Techniek op Niveau © 2026 Op Niveau. Begrippenlijst: vakbegrippen met een korte uitleg in kindertaal.
// De lijst staat in begrippen/begrippen.json (vakoverstijgende vorm, zie thread Onderwijskwaliteit); build.py zet hem hieronder neer.
// In de uitleg na een antwoord worden begrippen aantikbaar; een tik toont de uitleg, die je kunt laten voorlezen (Aoede).
// Niets wordt bewaard of verstuurd.
const BEGRIPPEN = {"aardas":{"uitleg":"Een denkbeeldige lijn door de noord- en zuidpool waar de aarde om draait.","niv":6,"dom":"A","ook":[]},"ademhaling":{"uitleg":"Lucht in- en uitademen. In je longen gaat zuurstof je bloed in en koolstofdioxide eruit.","niv":4,"dom":"M","ook":[]},"ader":{"uitleg":"Een bloedvat dat bloed naar je hart toe voert.","niv":6,"dom":"M","ook":[]},"algoritme":{"uitleg":"Een precies stappenplan dat een computer of robot uitvoert.","niv":7,"dom":"T","ook":[]},"alleseter":{"uitleg":"Een dier dat zowel planten als vlees eet.","niv":3,"dom":"D","ook":[]},"amfibie":{"uitleg":"Een dier dat in het water begint en later ook op het land leeft, zoals een kikker.","niv":3,"dom":"D","ook":[]},"antistof":{"uitleg":"Een stof die je afweer maakt om een ziekteverwekker onschadelijk te maken.","niv":11,"dom":"M","ook":[]},"as":{"uitleg":"De lijn langs de onderkant of de zijkant van een grafiek, met een schaal erlangs.","niv":5,"dom":"T","ook":["rekenen"]},"atoom":{"uitleg":"Het kleinste bouwsteentje van een element, zoals zuurstof of ijzer.","niv":9,"dom":"S","ook":[]},"baan":{"uitleg":"De weg die een planeet, maan of satelliet aflegt rond iets anders.","niv":6,"dom":"A","ook":[]},"bacterie":{"uitleg":"Een heel klein levend wezen van één cel. Sommige maken je ziek, de meeste niet.","niv":5,"dom":"M","ook":[]},"batterij":{"uitleg":"Een voorwerp met opgeslagen energie dat stroom kan geven.","niv":2,"dom":"K","ook":[]},"bestuiving":{"uitleg":"Stuifmeel komt van een meeldraad op de stamper van een bloem.","niv":4,"dom":"D","ook":[]},"biodiversiteit":{"uitleg":"Hoeveel verschillende soorten planten en dieren er in een gebied leven.","niv":8,"dom":"D","ook":[]},"bladgroen":{"uitleg":"De groene stof in bladeren die zonlicht opvangt voor fotosynthese.","niv":6,"dom":"D","ook":[]},"bloedsomloop":{"uitleg":"De weg die je bloed door je lichaam aflegt: van je hart door je lichaam en weer terug.","niv":6,"dom":"M","ook":[]},"breking":{"uitleg":"Licht verandert van richting als het van lucht in water of glas gaat.","niv":7,"dom":"K","ook":[]},"broeikaseffect":{"uitleg":"Gassen in de lucht houden warmte van de aarde vast, net als een deken.","niv":8,"dom":"A","ook":[]},"camouflage":{"uitleg":"Een kleur of vorm waardoor een dier niet opvalt in zijn omgeving.","niv":4,"dom":"D","ook":[]},"cel":{"uitleg":"Het kleinste levende bouwsteentje. Alle planten, dieren en mensen bestaan uit cellen.","niv":6,"dom":"M","ook":[]},"celkern":{"uitleg":"Het deel van een cel waarin het DNA zit. De kern stuurt de cel aan.","niv":9,"dom":"M","ook":[]},"chemische reactie":{"uitleg":"Stoffen veranderen in nieuwe stoffen, zoals hout dat verbrandt tot as en gassen.","niv":8,"dom":"S","ook":[]},"conclusie":{"uitleg":"Het antwoord op je onderzoeksvraag, gebaseerd op wat je hebt gemeten.","niv":5,"dom":"T","ook":[]},"condenseren":{"uitleg":"Een gas wordt weer vloeibaar, zoals waterdamp die druppels vormt op een koude spiegel.","niv":6,"dom":"S","ook":[]},"consument":{"uitleg":"Een dier dat andere planten of dieren eet om aan voedsel te komen.","niv":6,"dom":"D","ook":[]},"deeltje":{"uitleg":"Een heel klein bouwsteentje van een stof, veel te klein om te zien.","niv":6,"dom":"S","ook":[]},"delta":{"uitleg":"Een gebied waar een rivier zich in meerdere armen splitst en uitkomt in zee.","niv":7,"dom":"A","ook":["topo"]},"dichtheid":{"uitleg":"Hoe zwaar een stof is voor zijn grootte: de massa van één kubieke centimeter.","niv":6,"dom":"S","ook":[]},"DNA":{"uitleg":"Het erfelijk materiaal in je cellen. Het bevat de informatie voor hoe je eruitziet en werkt.","niv":9,"dom":"D","ook":[]},"doorzichtig":{"uitleg":"Je kunt erdoorheen kijken, zoals bij glas.","niv":2,"dom":"S","ook":[]},"draaipunt":{"uitleg":"Het punt waar een hefboom om draait.","niv":6,"dom":"K","ook":[]},"drijven":{"uitleg":"Blijven liggen op het water, zonder naar de bodem te zakken.","niv":1,"dom":"S","ook":[]},"druk":{"uitleg":"Hoeveel kracht er op een oppervlak drukt. Hoe kleiner het oppervlak, hoe groter de druk.","niv":9,"dom":"K","ook":[]},"duinen":{"uitleg":"Heuvels van zand langs de kust. Ze beschermen het land tegen de zee.","niv":2,"dom":"A","ook":["topo"]},"duurzaam":{"uitleg":"Zo leven en maken dat de aarde ook later nog goed is voor mensen, planten en dieren.","niv":6,"dom":"A","ook":["burgerschap"]},"duurzame energie":{"uitleg":"Energie die niet opraakt, zoals zonne-energie en windenergie.","niv":8,"dom":"K","ook":[]},"echo":{"uitleg":"Geluid dat terugkaatst tegen een muur of berg, zodat je het nog een keer hoort.","niv":4,"dom":"K","ook":[]},"ecosysteem":{"uitleg":"Alle planten en dieren in een gebied samen met de bodem, het water en de lucht.","niv":9,"dom":"D","ook":[]},"eenheid":{"uitleg":"Waarin je iets meet, zoals meter, gram of seconde. Zonder eenheid zegt een getal niets.","niv":4,"dom":"T","ook":["rekenen"]},"eerlijke proef":{"uitleg":"Een proef waarin je maar één ding verandert en de rest gelijk houdt.","niv":5,"dom":"T","ook":[]},"eigenschap":{"uitleg":"Iets wat bij een stof of materiaal hoort, zoals hard, doorzichtig of buigzaam.","niv":3,"dom":"S","ook":[]},"element":{"uitleg":"Een stof die uit maar één soort atoom bestaat, zoals goud of zuurstof.","niv":10,"dom":"S","ook":[]},"energie":{"uitleg":"Wat nodig is om iets te laten bewegen, warm te maken of licht te geven.","niv":6,"dom":"K","ook":[]},"erosie":{"uitleg":"Het wegvoeren van zand en steen door water, wind of ijs.","niv":9,"dom":"A","ook":[]},"evenwicht":{"uitleg":"De krachten heffen elkaar op, dus er verandert niets aan de beweging.","niv":6,"dom":"K","ook":[]},"evolutie":{"uitleg":"Het langzaam veranderen van soorten over heel veel generaties.","niv":8,"dom":"D","ook":[]},"exoot":{"uitleg":"Een soort die door de mens in een nieuw gebied terecht is gekomen.","niv":9,"dom":"D","ook":[]},"filtreren":{"uitleg":"Een vaste stof uit een vloeistof halen met een filter, zoals zand uit water.","niv":6,"dom":"S","ook":[]},"fossiele brandstof":{"uitleg":"Aardgas, aardolie of steenkool. Ze zijn heel lang geleden ontstaan en raken op.","niv":8,"dom":"K","ook":[]},"fotosynthese":{"uitleg":"Een plant maakt met zonlicht, water en koolstofdioxide zijn eigen voedsel. Er komt zuurstof bij vrij.","niv":6,"dom":"D","ook":[]},"frequentie":{"uitleg":"Hoeveel trillingen er per seconde zijn. Een hoge frequentie geeft een hoge toon.","niv":10,"dom":"K","ook":[]},"gas":{"uitleg":"Een stof zonder eigen vorm die de hele ruimte vult, zoals lucht of waterdamp.","niv":3,"dom":"S","ook":[]},"gedaanteverwisseling":{"uitleg":"Een dier verandert helemaal van vorm, zoals een rups die een vlinder wordt.","niv":3,"dom":"D","ook":[]},"geleider":{"uitleg":"Een stof waar warmte of stroom goed doorheen gaat, zoals metaal.","niv":4,"dom":"S","ook":[]},"gemiddelde":{"uitleg":"Alle metingen bij elkaar opgeteld en gedeeld door het aantal metingen.","niv":6,"dom":"T","ook":["rekenen"]},"gen":{"uitleg":"Een stukje DNA met de informatie voor één eigenschap, zoals de kleur van je ogen.","niv":11,"dom":"D","ook":[]},"gewerveld":{"uitleg":"Een dier met een ruggengraat heet gewerveld.","niv":3,"dom":"D","ook":[]},"gewricht":{"uitleg":"De plek waar twee botten beweeglijk aan elkaar zitten, zoals je knie of elleboog.","niv":3,"dom":"M","ook":[]},"grafiek":{"uitleg":"Een tekening die laat zien hoe getallen bij elkaar horen, zoals een lijngrafiek of staafgrafiek.","niv":5,"dom":"T","ook":["rekenen"]},"grondwater":{"uitleg":"Water dat in de bodem zit, tussen zand en steentjes.","niv":7,"dom":"A","ook":[]},"haarvat":{"uitleg":"Een heel dun bloedvat. Daar gaan stoffen tussen je bloed en je cellen heen en weer.","niv":9,"dom":"M","ook":[]},"hefboom":{"uitleg":"Een stok of plank die om een draaipunt draait. Zo kun je met weinig kracht iets zwaars tillen.","niv":6,"dom":"K","ook":[]},"hormoon":{"uitleg":"Een stof in je bloed die een boodschap brengt naar een ander deel van je lichaam.","niv":8,"dom":"M","ook":[]},"huidmondje":{"uitleg":"Een klein gaatje in een blad waardoor gassen naar binnen en naar buiten gaan.","niv":9,"dom":"D","ook":[]},"hypothese":{"uitleg":"Wat je verwacht dat er gebeurt, en waarom. Met een proef controleer je of het klopt.","niv":7,"dom":"T","ook":[]},"insect":{"uitleg":"Een klein dier met zes poten en een lijf in drie delen: kop, borststuk en achterlijf.","niv":2,"dom":"D","ook":[]},"isolator":{"uitleg":"Een stof waar warmte of stroom slecht doorheen gaat, zoals plastic, hout of lucht.","niv":4,"dom":"S","ook":[]},"katrol":{"uitleg":"Een wiel met een touw erover om iets makkelijker op te hijsen.","niv":6,"dom":"K","ook":[]},"kiemen":{"uitleg":"Een zaadje begint te groeien tot een jong plantje.","niv":2,"dom":"D","ook":[]},"klimaat":{"uitleg":"Het gemiddelde weer in een gebied over vele jaren.","niv":6,"dom":"A","ook":[]},"kookpunt":{"uitleg":"De temperatuur waarbij een vloeistof gaat koken. Bij water is dat 100 °C.","niv":6,"dom":"S","ook":[]},"koolstofdioxide":{"uitleg":"Een gas dat je uitademt en dat vrijkomt bij verbranding. Planten nemen het op.","niv":6,"dom":"S","ook":[]},"kracht":{"uitleg":"Een duw of trek. Een kracht kan iets laten bewegen, afremmen of van vorm veranderen.","niv":3,"dom":"K","ook":[]},"lens":{"uitleg":"Een gebogen stuk glas of plastic dat licht afbuigt, zoals in een bril of vergrootglas.","niv":7,"dom":"K","ook":[]},"levenscyclus":{"uitleg":"Alle stappen in het leven van een plant of dier, van ei of zaadje tot volwassen.","niv":3,"dom":"D","ook":[]},"lichtjaar":{"uitleg":"De afstand die licht in één jaar aflegt. Dat is ongeveer 9,5 biljoen kilometer.","niv":9,"dom":"A","ook":[]},"luchtdruk":{"uitleg":"Hoe hard de lucht op de aarde drukt. Je meet luchtdruk met een barometer.","niv":7,"dom":"A","ook":[]},"luchtweerstand":{"uitleg":"Wrijving van de lucht die iets afremt dat beweegt, zoals een parachute.","niv":6,"dom":"K","ook":[]},"maanfase":{"uitleg":"De vorm waarin je de maan ziet, zoals volle maan of halve maan.","niv":4,"dom":"A","ook":[]},"magneet":{"uitleg":"Een voorwerp dat ijzer aantrekt. Elke magneet heeft een noordpool en een zuidpool.","niv":2,"dom":"K","ook":[]},"massa":{"uitleg":"Hoeveel stof er in iets zit. Je meet massa in gram of kilogram.","niv":6,"dom":"S","ook":[]},"materiaal":{"uitleg":"Waar iets van gemaakt is, zoals hout, glas, metaal of plastic.","niv":1,"dom":"S","ook":[]},"mengsel":{"uitleg":"Twee of meer stoffen door elkaar, die elk hetzelfde blijven.","niv":6,"dom":"S","ook":[]},"meting":{"uitleg":"Iets nauwkeurig bepalen met een meetinstrument, zoals een liniaal of thermometer.","niv":4,"dom":"T","ook":[]},"molecuul":{"uitleg":"Een deeltje dat bestaat uit twee of meer atomen die aan elkaar vastzitten.","niv":9,"dom":"S","ook":[]},"natuurlijke selectie":{"uitleg":"Wie het best bij de omgeving past, overleeft vaker en krijgt meer jongen.","niv":8,"dom":"D","ook":[]},"neerslag":{"uitleg":"Water dat uit de lucht valt, zoals regen, hagel en sneeuw.","niv":4,"dom":"A","ook":[]},"netvlies":{"uitleg":"De laag achter in je oog die licht opvangt en signalen naar je hersenen stuurt.","niv":7,"dom":"M","ook":[]},"newton":{"uitleg":"De eenheid waarin je kracht meet.","niv":9,"dom":"K","ook":[]},"onderzoeksvraag":{"uitleg":"De vraag die je met een proef wilt beantwoorden.","niv":4,"dom":"T","ook":[]},"ontwerpen":{"uitleg":"Bedenken en tekenen hoe je iets gaat maken dat een probleem oplost.","niv":3,"dom":"T","ook":[]},"oplossen":{"uitleg":"Een stof verdeelt zich zo fijn in een vloeistof dat je hem niet meer ziet, zoals suiker in thee.","niv":3,"dom":"S","ook":[]},"orgaan":{"uitleg":"Een deel van je lichaam met een eigen taak, zoals je hart, longen of maag.","niv":4,"dom":"M","ook":[]},"orgaanstelsel":{"uitleg":"Een groep organen die samen één taak doen, zoals het verteringsstelsel.","niv":9,"dom":"M","ook":[]},"parallelschakeling":{"uitleg":"Elke lamp heeft een eigen weg voor de stroom. Gaat er één kapot, dan branden de andere nog.","niv":8,"dom":"K","ook":[]},"parasiet":{"uitleg":"Een organisme dat op of in een ander leeft en daar schade aan doet.","niv":9,"dom":"D","ook":[]},"pees":{"uitleg":"Een stevig touwtje dat een spier aan een bot vastmaakt.","niv":6,"dom":"M","ook":[]},"planeet":{"uitleg":"Een groot hemellichaam dat om een ster draait, zoals de aarde om de zon.","niv":3,"dom":"A","ook":[]},"planteneter":{"uitleg":"Een dier dat alleen planten eet.","niv":2,"dom":"D","ook":[]},"polder":{"uitleg":"Een stuk land met dijken eromheen, waarvan het waterpeil geregeld wordt.","niv":3,"dom":"A","ook":["topo"]},"prikkel":{"uitleg":"Een verandering waarop een zintuig reageert, zoals licht, geluid of warmte.","niv":7,"dom":"M","ook":[]},"producent":{"uitleg":"Een plant die met zonlicht zijn eigen voedsel maakt. Een voedselketen begint altijd met een producent.","niv":6,"dom":"D","ook":[]},"programma van eisen":{"uitleg":"Een lijstje met waar je ontwerp aan moet voldoen.","niv":7,"dom":"T","ook":[]},"prototype":{"uitleg":"Een eerste proefversie van een ontwerp om te testen.","niv":7,"dom":"T","ook":[]},"puberteit":{"uitleg":"De tijd waarin je lichaam verandert van kind naar volwassene.","niv":8,"dom":"M","ook":[]},"pupil":{"uitleg":"Het zwarte gaatje in je oog waardoor licht naar binnen gaat.","niv":4,"dom":"M","ook":[]},"recyclen":{"uitleg":"Van oud materiaal nieuwe spullen maken.","niv":4,"dom":"S","ook":[]},"reducent":{"uitleg":"Een bacterie of schimmel die dode resten afbreekt tot stoffen in de bodem.","niv":7,"dom":"D","ook":[]},"reflex":{"uitleg":"Een snelle beweging die vanzelf gaat, zonder dat je erover nadenkt.","niv":7,"dom":"M","ook":[]},"reptiel":{"uitleg":"Een dier met een droge huid met schubben, zoals een slang of hagedis.","niv":3,"dom":"D","ook":[]},"rivierengebied":{"uitleg":"Het gebied langs de grote rivieren, met dijken, uiterwaarden en klei.","niv":7,"dom":"A","ook":["topo"]},"roesten":{"uitleg":"IJzer wordt bruin en brokkelig doordat het met water en zuurstof reageert.","niv":4,"dom":"S","ook":[]},"roofdier":{"uitleg":"Een dier dat andere dieren vangt en opeet.","niv":2,"dom":"D","ook":[]},"satelliet":{"uitleg":"Een voorwerp dat in een baan om een planeet draait, zoals de maan of een weersatelliet.","niv":7,"dom":"A","ook":[]},"schaal":{"uitleg":"De verdeling van de getallen langs een as, bijvoorbeeld in stappen van 5.","niv":5,"dom":"T","ook":["rekenen"]},"schaduw":{"uitleg":"Een donkere plek achter iets wat het licht tegenhoudt.","niv":1,"dom":"K","ook":[]},"schakelaar":{"uitleg":"Een onderdeel waarmee je een stroomkring open of dicht maakt.","niv":4,"dom":"K","ook":[]},"seizoen":{"uitleg":"Een deel van het jaar: lente, zomer, herfst en winter.","niv":2,"dom":"A","ook":[]},"sensor":{"uitleg":"Een onderdeel dat iets uit de omgeving meet, zoals licht, warmte of beweging.","niv":7,"dom":"T","ook":[]},"serieschakeling":{"uitleg":"Lampjes achter elkaar in één kring. Gaat er één kapot, dan gaan ze allemaal uit.","niv":8,"dom":"K","ook":[]},"skelet":{"uitleg":"Alle botten van je lichaam samen. Je skelet geeft steun en beschermt je organen.","niv":3,"dom":"M","ook":[]},"slagader":{"uitleg":"Een bloedvat dat bloed van je hart af voert.","niv":6,"dom":"M","ook":[]},"smelten":{"uitleg":"Een vaste stof wordt vloeibaar, zoals ijs dat water wordt.","niv":2,"dom":"S","ook":[]},"smeltpunt":{"uitleg":"De temperatuur waarbij een vaste stof gaat smelten. Bij ijs is dat 0 °C.","niv":6,"dom":"S","ook":[]},"snelheid":{"uitleg":"Hoeveel afstand iets in een bepaalde tijd aflegt, bijvoorbeeld kilometer per uur.","niv":6,"dom":"K","ook":[]},"soort":{"uitleg":"Een groep dieren of planten die samen jongen kunnen krijgen die zelf ook weer jongen kunnen krijgen.","niv":6,"dom":"D","ook":[]},"spanning":{"uitleg":"De duw die de stroom door een kring geeft. Je meet spanning in volt.","niv":10,"dom":"K","ook":[]},"spier":{"uitleg":"Een deel van je lichaam dat kan samentrekken en zo aan je botten trekt, zodat je beweegt.","niv":1,"dom":"M","ook":[]},"ster":{"uitleg":"Een grote bal heet gas die zelf licht geeft, zoals de zon.","niv":3,"dom":"A","ook":[]},"stollen":{"uitleg":"Een vloeistof wordt vast, zoals water dat ijs wordt. Bij water heet het ook bevriezen.","niv":3,"dom":"S","ook":[]},"stroomkring":{"uitleg":"Een gesloten rondje van draden en onderdelen waardoor stroom kan lopen.","niv":4,"dom":"K","ook":[]},"stroomsterkte":{"uitleg":"Hoeveel stroom er door een draad gaat. Je meet stroomsterkte in ampère.","niv":10,"dom":"K","ook":[]},"stuifmeel":{"uitleg":"Geel poeder uit een bloem. Het is nodig om zaadjes te maken.","niv":4,"dom":"D","ook":[]},"tabel":{"uitleg":"Een overzicht met rijen en kolommen waarin je je metingen netjes opschrijft.","niv":4,"dom":"T","ook":["rekenen"]},"tandwiel":{"uitleg":"Een wiel met tanden dat een draaiende beweging doorgeeft aan een ander wiel.","niv":6,"dom":"T","ook":[]},"temperatuur":{"uitleg":"Hoe warm of koud iets is. Je meet temperatuur met een thermometer.","niv":2,"dom":"A","ook":[]},"thermostaat":{"uitleg":"Een apparaat dat de temperatuur meet en de verwarming aan of uit zet.","niv":7,"dom":"T","ook":[]},"trilling":{"uitleg":"Snel heen en weer bewegen. Geluid ontstaat door trillingen.","niv":4,"dom":"K","ook":[]},"trommelvlies":{"uitleg":"Een dun vliesje in je oor dat gaat trillen als er geluid binnenkomt.","niv":7,"dom":"M","ook":[]},"vaccin":{"uitleg":"Een prik waardoor je lichaam leert een ziekteverwekker te herkennen, zonder dat je echt ziek wordt.","niv":8,"dom":"M","ook":[]},"variabele":{"uitleg":"Iets wat kan veranderen in een proef, zoals de temperatuur of de hoeveelheid water.","niv":9,"dom":"T","ook":[]},"vast":{"uitleg":"Een stof met een eigen vorm, zoals ijs of hout.","niv":2,"dom":"S","ook":[]},"verbranding":{"uitleg":"Een stof reageert met zuurstof. Er komt warmte en vaak licht bij vrij.","niv":8,"dom":"S","ook":[]},"verdampen":{"uitleg":"Een vloeistof wordt een gas, zoals water dat waterdamp wordt.","niv":3,"dom":"S","ook":[]},"vertering":{"uitleg":"Het fijnmaken van je eten tot stofjes die je lichaam kan opnemen.","niv":4,"dom":"M","ook":[]},"virus":{"uitleg":"Een heel kleine ziekteverwekker die alleen in een cel van een ander kan groeien.","niv":5,"dom":"M","ook":[]},"vitamine":{"uitleg":"Een stof uit je eten die je lichaam in kleine beetjes nodig heeft om gezond te blijven.","niv":5,"dom":"M","ook":[]},"vloeibaar":{"uitleg":"Een stof die je kunt schenken en die de vorm aanneemt van wat hem vasthoudt.","niv":2,"dom":"S","ook":[]},"voedingsstof":{"uitleg":"Een stof in je eten die je lichaam gebruikt, zoals eiwitten, koolhydraten, vetten en vitamines.","niv":5,"dom":"M","ook":[]},"voedselketen":{"uitleg":"Een rij die laat zien wie wie opeet, bijvoorbeeld gras, konijn, vos.","niv":4,"dom":"D","ook":[]},"voedselweb":{"uitleg":"Allemaal voedselketens die met elkaar verbonden zijn.","niv":6,"dom":"D","ook":[]},"vogel":{"uitleg":"Een dier met veren en een snavel dat eieren legt.","niv":1,"dom":"D","ook":[]},"volume":{"uitleg":"Hoeveel ruimte iets inneemt. Je meet volume in liter of kubieke centimeter.","niv":6,"dom":"S","ook":[]},"vulkaan":{"uitleg":"Een berg waaruit gesmolten gesteente, gas en as uit de aarde naar buiten kunnen komen.","niv":4,"dom":"A","ook":[]},"waterkringloop":{"uitleg":"Water verdampt, vormt wolken, valt als regen en stroomt terug naar zee.","niv":7,"dom":"A","ook":[]},"weefsel":{"uitleg":"Een groep cellen van dezelfde soort die samen één taak doen.","niv":9,"dom":"M","ook":[]},"weer":{"uitleg":"Hoe het buiten nu is: warm of koud, droog of nat, met of zonder wind.","niv":1,"dom":"A","ook":[]},"weerkaatsen":{"uitleg":"Licht of geluid kaatst terug, zoals licht op een spiegel of geluid als echo.","niv":4,"dom":"K","ook":[]},"winterslaap":{"uitleg":"Een lange, diepe slaap waarmee sommige dieren de koude winter doorkomen, zoals de egel.","niv":2,"dom":"D","ook":[]},"wrijving":{"uitleg":"Een kracht die beweging afremt als twee oppervlakken langs elkaar schuren.","niv":4,"dom":"K","ook":[]},"zenuw":{"uitleg":"Een draad in je lichaam die signalen doorgeeft tussen je hersenen en de rest van je lichaam.","niv":7,"dom":"M","ook":[]},"zinken":{"uitleg":"Naar de bodem zakken in het water.","niv":1,"dom":"S","ook":[]},"zintuig":{"uitleg":"Een deel van je lichaam waarmee je iets merkt, zoals je ogen, oren, neus, tong en huid.","niv":1,"dom":"M","ook":[]},"zonnestelsel":{"uitleg":"De zon met de planeten en manen die eromheen draaien.","niv":7,"dom":"A","ook":[]},"zoogdier":{"uitleg":"Een dier met haar of een vacht. De jongen drinken melk bij de moeder.","niv":2,"dom":"D","ook":[]},"zuurstof":{"uitleg":"Een gas in de lucht dat je inademt en dat nodig is om iets te laten branden.","niv":4,"dom":"S","ook":[]},"zwaartekracht":{"uitleg":"De kracht waarmee de aarde alles naar beneden trekt.","niv":3,"dom":"K","ook":[]}};
// Woorden die ook iets anders betekenen ("weer" = opnieuw, "vast" = zeker): niet vanzelf aantikbaar maken, wel in de lijst.
const BEGRIP_NIET_MARKEREN = new Set(['weer','as','vast','druk','soort','baan','schaal','eigenschap','materiaal','meting','ster','lens','spier']);
// vormen van een begrip: enkelvoud, meervoud (cel → cellen, orgaan → organen, deeltje → deeltjes)
function begripVormen(w){
  const v=new Set([w,w+'s',w+'n',w+'en']);
  const m=w.match(/^(.*[^aeiou])([aeiou])\2([^aeiou])$/); if(m) v.add(m[1]+m[2]+m[3]+'en');   // orgaan → organen
  if(/[^aeiou][aeiou][bdfgklmnprst]$/.test(w)) v.add(w+w.slice(-1)+'en');                        // cel → cellen
  return [...v];
}
let _begripRegex=null, _begripVan=null;
function begripRegex(){
  if(_begripRegex) return _begripRegex;
  _begripVan={}; const vormen=[];
  for(const w of Object.keys(BEGRIPPEN)){ if(BEGRIP_NIET_MARKEREN.has(w)) continue;
    for(const f of begripVormen(w)){ const k=f.toLowerCase(); if(!_begripVan[k]){ _begripVan[k]=w; vormen.push(f) } } }
  vormen.sort((a,b)=>b.length-a.length);   // langste eerst: "duurzame energie" vóór "energie"
  const rx=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  _begripRegex=new RegExp('(?<![\\p{L}\\p{N}])('+vormen.map(rx).join('|')+')(?![\\p{L}\\p{N}])','giu');
  return _begripRegex;
}
// maak in een stuk tekst op het scherm de begrippen aantikbaar (elk begrip één keer, hoogstens 3 per keer)
function markeerBegrippen(el,max=3){
  if(!el||!Object.keys(BEGRIPPEN).length) return 0;
  const re=begripRegex(), gehad=new Set(); let n=0;
  const loop=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,{acceptNode:t=>t.parentElement.closest('button,a,input,select,textarea,.begrip,.uitwerking,b')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
  const teksten=[]; while(loop.nextNode()) teksten.push(loop.currentNode);
  for(const t of teksten){ if(n>=max) break;
    const s=t.nodeValue; re.lastIndex=0; let m, laatst=0; const frag=document.createDocumentFragment(); let iets=false;
    while((m=re.exec(s))&&n<max){ const w=_begripVan[m[1].toLowerCase()]; if(!w||gehad.has(w)) continue;
      gehad.add(w); n++; iets=true;
      frag.appendChild(document.createTextNode(s.slice(laatst,m.index)));
      const k=document.createElement('button'); k.type='button'; k.className='begrip'; k.textContent=m[1]; k.dataset.b=w; k.title='Wat betekent '+w+'?';
      k.addEventListener('click',e=>{ e.stopPropagation(); toonBegrip(w) }); frag.appendChild(k); laatst=m.index+m[1].length }
    if(iets){ frag.appendChild(document.createTextNode(s.slice(laatst))); t.parentNode.replaceChild(frag,t) } }
  return n;
}
function toonBegrip(w){
  const b=BEGRIPPEN[w]; if(!b) return; sluitBegrip();
  const d=DOMEINEN.find(x=>x.id===b.dom);
  const k=document.createElement('div'); k.className='begripkaart'; k.setAttribute('role','dialog'); k.setAttribute('aria-label','Begrip: '+w);
  k.innerHTML=`<span class="eyebrow"${d?` style="color:${d.k}"`:''}>${d?d.ic+' ':''}Begrip</span><h3>${esc(w)}</h3><p>${esc(b.uitleg)}</p>
    <div class="luisterbalk" role="progressbar" aria-label="Voorlezen" aria-valuemin="0" aria-valuemax="100"><span></span></div>
    <div class="voet" style="justify-content:flex-start;margin-top:4px"><button class="knop klein" onclick="leesBegrip('${w.replace(/'/g,"\\'")}')">🔊 Lees voor</button><button class="knop zacht klein" onclick="sluitBegrip()">Sluiten</button></div>`;
  document.body.appendChild(k);
}
function leesBegrip(w){ const b=BEGRIPPEN[w]; if(!b) return; aoedeLees([{taal:'nl',t:w+'. '+b.uitleg}],{tempo:typeof leesTempo==='function'?leesTempo():1,aoedeTempo:typeof roosTempo==='function'?roosTempo():1}) }
function sluitBegrip(){ document.querySelectorAll('.begripkaart').forEach(x=>x.remove()); try{ aoedeStop() }catch(e){} }
document.addEventListener('keydown',e=>{ if(e.key==='Escape') sluitBegrip() });
// na elk antwoord: begrippen in de uitleg aantikbaar maken (zonder de gedeelde motor aan te passen)
const _toonFeedbackZonderBegrippen = toonFeedback;
toonFeedback = function(it,res){ _toonFeedbackZonderBegrippen(it,res); try{ markeerBegrippen(document.querySelector('#qfb')) }catch(e){} };
// scherm met de hele lijst, per domein; begrippen boven je niveau staan onder "Voor later"
SCHERMEN.begrippen=function(p){
  const n=S.niv||1, dom=p&&p.dom||'', zoek=(p&&p.zoek||'').toLowerCase();
  const alle=Object.entries(BEGRIPPEN).filter(([w,b])=>(!dom||b.dom===dom)&&(!zoek||w.toLowerCase().includes(zoek)||b.uitleg.toLowerCase().includes(zoek)));
  const rij=([w,b])=>`<button class="begriprij" onclick="toonBegrip('${w.replace(/'/g,"\\'")}')"><b>${esc(w)}</b><span class="zacht klein">${esc(b.uitleg)}</span></button>`;
  const nu=alle.filter(([,b])=>b.niv<=n), later=alle.filter(([,b])=>b.niv>n);
  return `<div class="wrap smal"><div class="top"><button class="terug" onclick="go('home')">← Dashboard</button><h1>Begrippen</h1></div>
    <p class="zacht">Woorden die je bij natuur en techniek tegenkomt, met een korte uitleg. Tik op een woord om het te laten voorlezen. Ook in de uitleg na een vraag kun je op zulke woorden tikken.</p>
    <div class="pjkeus" style="margin:10px 0"><button class="knop klein${dom?' zacht':''}" onclick="go('begrippen')">Alles</button>${DOMEINEN.map(d=>`<button class="knop klein${dom===d.id?'':' zacht'}" onclick="go('begrippen',{dom:'${d.id}'})">${d.ic} ${esc(d.kort)}</button>`).join('')}</div>
    <input type="search" placeholder="Zoek een woord" value="${esc(zoek)}" aria-label="Zoek een begrip" onchange="go('begrippen',{dom:'${dom}',zoek:this.value})" style="max-width:320px;width:100%;padding:10px 12px;font:inherit;border:1px solid var(--lijn);border-radius:10px">
    <div class="begriplijst">${nu.map(rij).join('')||'<p class="zacht">Geen begrippen gevonden.</p>'}</div>
    ${later.length?`<details style="margin-top:14px"><summary>Voor later (${later.length})</summary><div class="begriplijst">${later.map(rij).join('')}</div></details>`:''}</div>${VOET()}`;
};

// Natuur & Techniek op Niveau © 2026 Op Niveau. "Jouw denkfouten": welke bekende denkfouten (n8zz-denkfouten.js) jij nog
// maakt, en welke je al hebt overwonnen, met een proefje dat erbij past. Dit staat ALLEEN op dit apparaat: in een eigen
// sleutel in localStorage, los van je voortgang, dus het gaat nooit mee naar de server.
// Per denkfout: n = hoe vaak je dat foute antwoord koos, g = hoe vaak je daarna een vraag met die valkuil goed had, t = laatste keer.
const DF_SLEUTEL = 'ntniveau-denkfouten';
const DF_OVERWONNEN = 2;   // twee keer goed na de laatste fout = overwonnen
function dfLees(){ try{ const a=JSON.parse(localStorage.getItem(DF_SLEUTEL)||'{}'); return (S&&a[S.id])||{} }catch(e){ return {} } }
function dfSchrijf(d){ try{ const a=JSON.parse(localStorage.getItem(DF_SLEUTEL)||'{}'); a[S.id]=d; localStorage.setItem(DF_SLEUTEL,JSON.stringify(a)) }catch(e){} }
function dfNoteer(it,res){
  if(!S||!S.id||!it) return; const d=dfLees(), nu=Date.now();
  if(!res.goed){ const id=res.mis; if(id&&DENKFOUTEN[id]){ const x=d[id]||{n:0,g:0}; d[id]={n:x.n+1,g:0,t:nu}; dfSchrijf(d) } return }
  const ids=[...new Set((it.opties||[]).map(o=>o.tag).filter(t=>t&&DENKFOUTEN[t]&&d[t]))];
  if(ids.length){ ids.forEach(id=>{ d[id].g=(d[id].g||0)+1 }); dfSchrijf(d) }
}
const _toonFeedbackZonderDenkfouten = toonFeedback;
toonFeedback = function(it,res){ _toonFeedbackZonderDenkfouten(it,res); try{ dfNoteer(it,res) }catch(e){} };
function denkfoutenKaart(){
  const d=dfLees(), rij=Object.entries(d).filter(([id])=>DENKFOUTEN[id]);
  if(!rij.length) return '';
  const lastig=rij.filter(([,x])=>(x.g||0)<DF_OVERWONNEN).sort((a,b)=>b[1].n-a[1].n||b[1].t-a[1].t), weg=rij.filter(([,x])=>(x.g||0)>=DF_OVERWONNEN);
  const pj=id=>(typeof PROEFJES!=='undefined'?PROEFJES:[]).find(p=>p.denk===id);
  const item=([id,x],ok)=>{ const df=DENKFOUTEN[id], p=pj(id);
    return `<div class="rij"><span class="fbicoon${ok?' ok':''}">${ok?'✓':'?'}</span><div style="flex:1"><b>${esc(df.naam)}</b>
      <br><small class="zacht">${ok?`Overwonnen: daarna ${x.g} keer goed.`:`${x.n} keer gekozen${x.g?`, daarna ${x.g} keer goed`:''}. Nog ${DF_OVERWONNEN-(x.g||0)} keer goed om hem te overwinnen.`}</small>
      ${ok?'':`<p class="klein" style="margin:6px 0 0">${esc(df.weerleg)}</p>`}
      ${!ok&&p?`<button class="knop zacht klein" style="margin-top:6px" onclick="go('proefjes',{id:'${p.id}'})">🔬 Probeer het zelf: ${esc(p.titel)}</button>`:''}</div></div>` };
  return `<div class="kaart" id="denkfoutenkaart"><h3 class="kaartkop">Jouw denkfouten</h3>
    <p class="klein zacht" style="margin:0 0 10px">Een denkfout is een idee dat logisch lijkt, maar niet klopt. Veel mensen hebben ze. Dit overzicht staat alleen op dit apparaat.</p>
    ${lastig.map(x=>item(x,false)).join('')}${weg.length?`<details style="margin-top:8px"><summary>Overwonnen (${weg.length})</summary>${weg.map(x=>item(x,true)).join('')}</details>`:''}</div>`;
}
// op de foutenbank-pagina, boven de voettekst
const _foutenScherm = SCHERMEN.fouten;
SCHERMEN.fouten = function(p){ const h=_foutenScherm.call(this,p), k=denkfoutenKaart(), v=VOET(); const i=h.lastIndexOf(v);
  return k&&i>0?h.slice(0,i)+`<div class="wrap smal">${k}</div>`+h.slice(i):h };

// ===== Voorpagina en inlogpagina =====
// Natuur & Techniek op Niveau opent met een gewone voorpagina: wat is het, voor wie, hoe ziet het eruit.
// Rechtsboven staat de knop Inloggen. Die opent de inlogpagina (#inloggen) met alle manieren om in te loggen.
// Leerlingen die al ingelogd zijn gaan meteen naar hun dashboard.
const VP = {
  app: 'Natuur & Techniek op Niveau', ander: 'Taal op Niveau', anderUrl: 'https://taal-op-niveau.nl/',
  anderTekst: 'Lezen, woordenschat, spelling en grammatica. Dezelfde aanpak: op het eigen niveau, met uitleg bij elke fout.',
  basis: 'https://taalenrekenenopniveau.nl/',
  kop: 'Ontdekken hoe de wereld werkt',
  intro: 'Natuur & Techniek op Niveau is een online oefenprogramma voor groep 3 tot en met klas 3. Leerlingen leren over hun lichaam, dieren en planten, stoffen, krachten en energie, de aarde en het heelal, en techniek, precies op hun eigen niveau en met uitleg bij elke fout. Met proefjes voor thuis en in de klas.',
  usp: ['Op jouw niveau', 'Van groep 3 tot klas 3', 'Proefjes voor thuis'],
  domeinen: 'Mens · Dieren en planten · Stoffen · Krachten en energie · Aarde en heelal · Techniek',
  niveaus: 'Twaalf niveaus: in groep 3 tot en met 8 elk jaar alle zes domeinen een stap verder, in klas 1 tot en met 3 nog eens, dieper en met modellen.',
  kenmerken: [
    ['🎯', 'Op het eigen niveau', 'Een korte instaptoets bepaalt waar je begint. Gaat het goed, dan worden de vragen moeilijker. Gaat het mis, dan makkelijker. Zo oefen je niet te makkelijk en niet te moeilijk.'],
    ['🗺️', 'Een natuurkaart die volloopt', 'Elk domein kleurt in zodra je het beheerst, en elk onderdeel licht op als je het kent.'],
    ['💡', 'Uitleg bij elke fout', 'Bij een fout lees je hoe het zit. De vraag komt later terug, tot je het echt weet.'],
    ['🔬', 'Proefjes', 'Dertig veilige proefjes met gewone spullen: verwachting, proef, eigen metingen en hoe het komt. Een proefje telt mee als oefentijd.'],
    ['🌳', 'Natuur buiten', 'Opdrachten per natuurgebied voor ouders en scholen: een zoekkaart per seizoen, sporen zoeken, luisteren naar de natuur en een natuurdagboek, passend bij de leeftijd.']
  ],
  schermen: [
    ['dashboard', 'Je eigen natuurkaart', 'Zes domeinen die inkleuren en achttien onderdelen die oplichten.'],
    ['vraag', 'Vragen één voor één', 'Met uitleg en aanwijzingen. In groep 3 en 4 wordt elke vraag voorgelezen.'],
    ['uitleg', 'Uitleg bij een fout', 'Je ziet waarom het fout was. De fout komt later terug.'],
    ['domein', 'Elk domein apart', 'Per onderdeel zie je hoe ver je bent, en je oefent gericht.']
  ],
  scholenKop: 'Natuur & Techniek op Niveau in de klas',
  startKop: 'Al een account?',
  scholen: 'Scholen kunnen Natuur & Techniek op Niveau naast hun methode gebruiken. De leerkracht ziet in een dashboard hoe de groep ervoor staat en welke onderdelen nog wankel zijn. Een proefperiode is gratis. Neem contact op voor de mogelijkheden.'
};

const vpSchool = () => typeof SCHOOL !== 'undefined' && !!SCHOOL;
const vpNaarInloggen = () => { try { if (location.hash !== '#inloggen') history.pushState(null, '', '#inloggen') } catch (e) {} go('inloggen') };
const vpNaarVoorpagina = () => { try { if (location.hash) history.replaceState(null, '', location.pathname + location.search) } catch (e) {} go('welkom') };
// terugknop van de browser: van de inlogpagina terug naar de voorpagina (en weer vooruit)
window.addEventListener('popstate', () => {
  if (S && S.naam) return;
  if (location.hash === '#inloggen' && scherm !== 'inloggen') go('inloggen');
  else if (location.hash !== '#inloggen' && scherm === 'inloggen') go('welkom');
});

SCHERMEN.welkom = function () {
  if (vpSchool() && !(S && S.naam)) return SCHERMEN.pilotWelkom();
  const ladder = NIVEAUS.map(x => `<li><b>${x.n}</b><span>${esc(x.ref)}</span></li>`).join('');
  return `<section class="foto held vpheld" style="${foto('start', 1800)}"><div class="in"><div>
    <span class="eyebrow">${esc(VP.app)} · groep 3 tot en met klas 3</span>
    <h1>${esc(VP.kop)}</h1>
    <p>${esc(VP.intro)}</p>
    <div class="heldknoppen"><button class="knop groot" onclick="vpNaarInloggen()">Inloggen</button>${typeof DEMOFILM !== 'undefined' && DEMOFILM ? demoFilmKnop() : typeof demoStart === 'function' ? '<button class="knop groot filmknop" type="button" onclick="demoStart()">Probeer de demo</button>' : ''}</div>
    <ul class="usp">${VP.usp.map(u => `<li>${esc(u)}</li>`).join('')}</ul></div></div></section>
   <main class="vp">
   <section class="vpblok"><div class="vpin">
    <span class="eyebrow vpey">Wat is ${esc(VP.app)}?</span>
    <h2>Eén leerlijn zonder klasgrenzen</h2>
    <p class="vplead">Niet het niveau van de klas telt, maar dat van de leerling. Wie verder is, gaat door. Wie iets nog lastig vindt, krijgt extra oefening en uitleg. Het werkt in de browser op Chromebook, iPad, laptop en telefoon.</p>
    <div class="vpkenmerken">${VP.kenmerken.map(([i, t, x]) => `<div class="kaart vpkenmerk"><span class="vpicoon" aria-hidden="true">${i}</span><h3>${esc(t)}</h3><p>${esc(x)}</p></div>`).join('')}</div>
   </div></section>
   <section class="vpblok vpgrijs"><div class="vpin">
    <span class="eyebrow vpey">Voor wie?</span>
    <h2>Van groep 3 tot en met klas 3</h2>
    <p class="vplead">${esc(VP.niveaus)} Iedere leerling begint op het niveau dat bij hem of haar past. Onderdelen: ${esc(VP.domeinen)}.</p>
    <ol class="vpladder" aria-label="De twaalf niveaus">${ladder}</ol>
   </div></section>
   <section class="vpblok" id="zo-ziet-het-eruit"><div class="vpin">
    <span class="eyebrow vpey">Zo ziet het eruit</span>
    <h2>Een kijkje in de app</h2>
    <div class="vpschermen">${VP.schermen.map(([f, t, x]) => `<figure class="kaart"><img src="voorpagina/${f}.jpg" alt="${esc(t)}" loading="lazy" width="960" height="640"><figcaption><b>${esc(t)}</b>${esc(x)}</figcaption></figure>`).join('')}</div>
    ${typeof DEMOFILM !== 'undefined' && DEMOFILM ? `<div class="kaart vpfilm"><div><h3>Liever een filmpje?</h3><p class="zacht">${esc(VP.film||'')}</p></div><button class="knop" onclick="demoFilm()" type="button">▶ Speel het filmpje af</button></div>` : ''}
   </div></section>
   <section class="vpblok vpgrijs"><div class="vpin"><div class="vptwee">
    <div class="kaart vpdoel"><span class="eyebrow vpey">Voor ouders</span><h3>Thuis oefenen</h3>
     <p>Met een ouderaccount oefent uw kind thuis op het eigen niveau. U ziet wat goed gaat en wat nog aandacht nodig heeft. Uw kind heeft geen e-mailadres of wachtwoord nodig: u koppelt het apparaat met een code.</p>
     <div class="vprij"><a class="knop" href="${VP.basis}account.html?aanmelden=1">Aanmelden</a><a class="knop zacht" href="${VP.basis}prijzen.html">Prijzen</a><a class="vplink" href="${VP.basis}">Meer voor ouders →</a></div></div>
    <div class="kaart vpdoel"><span class="eyebrow vpey">Voor scholen</span><h3>${esc(VP.scholenKop)}</h3>
     <p>${esc(VP.scholen)}</p>
     <div class="vprij"><button class="knop zacht" onclick="go('contact')">Neem contact op</button></div></div>
   </div></div></section>
   <section class="vpblok"><div class="vpin">
    <div class="kaart vpprivacy"><h3>Veilig en zonder reclame</h3><ul>
     <li>Geen reclame, geen tracking-cookies en geen verkoop van gegevens.</li>
     <li>Van een leerling bewaren we zo weinig mogelijk: geen foto's, geen adres, geen geboortedatum.</li>
     ${VP.privacy ? `<li>${esc(VP.privacy)}</li>` : ''}</ul></div>
    <div class="kaart vpstart"><div><h3>${esc(VP.startKop)}</h3><p class="zacht">Log in en ga verder waar je gebleven was.</p></div><button class="knop" onclick="vpNaarInloggen()">Inloggen</button></div>
    <div class="kaart zusje vpzus"><div style="flex:1;min-width:220px"><span class="eyebrow vpey">Ook op niveau oefenen</span><h3 style="margin:6px 0 4px">${esc(VP.ander)}</h3><p class="zacht" style="margin:0">${esc(VP.anderTekst)}</p></div><a class="knop zacht" href="${VP.anderUrl}" rel="noopener">Naar ${esc(VP.ander)} →</a></div>
    ${installLink()}
   </div></section></main>${VOET()}`;
};

// Inlogpagina: alle manieren om binnen te komen op één plek.
SCHERMEN.inloggen = function () {
  if (vpSchool() && !(S && S.naam)) return SCHERMEN.pilotWelkom();
  const tegel = (ey, t, x, knop, actie) => `<div class="kaart vptegel"><span class="eyebrow vpey">${ey}</span><h3>${t}</h3><p class="zacht">${x}</p><button class="knop vol" onclick="${actie}">${knop}</button></div>`;
  const tegels = [
    typeof PILOTS !== 'undefined' ? tegel('School', 'Ik heb een kaartje van school', 'Log in met de code op je kaartje.', 'Inloggen met kaartje', "go('pilotWelkom')") : '',
    typeof GEZIN !== 'undefined' && GEZIN.url ? tegel('Thuis', 'Thuis met een ouderaccount', 'Je ouder maakt een koppelcode in het ouderportaal.', 'Koppel dit apparaat', "go('gezinKoppel')") : '',
    typeof demoStart === 'function' ? tegel('Demo', 'Eerst rondkijken', 'Probeer de app zonder account. Er wordt niets bewaard.', 'Bekijk de demo', 'demoStart()') : ''
  ].filter(Boolean);
  return `<div class="wrap vpinlog" style="max-width:1000px">
   <p class="vpterug"><a href="#" onclick="vpNaarVoorpagina();return false">← Terug naar de voorpagina</a></p>
   <h1>Inloggen</h1><p class="zacht vplead">Kies hoe je wilt inloggen.</p>
   ${tegels.length ? `<div class="vptegels">${tegels.join('')}</div>` : ''}
   <div class="welkom-grid" id="aanmelden" style="margin-top:22px">
   ${serverModus() ? `<div class="kaart"><span class="eyebrow" style="color:var(--knop)">Terugkomen</span><h3 style="margin:6px 0 0">Ik heb al een account</h3>
    <p class="zacht" style="margin:6px 0 0;font-size:15px">Nieuw apparaat, of de app opnieuw geopend? Vul je leerling-ID en herstelcode in. Je voortgang komt terug.</p>
    <label class="label" for="hId">Leerling-ID</label><input type="text" id="hId" autocapitalize="characters" placeholder="bijv. K1-K7QM">
    <label class="label" for="hCode">Herstelcode (6 cijfers)</label><input type="text" id="hCode" inputmode="numeric" maxlength="6" onkeydown="if(event.key==='Enter')herstelAccount()">
    <div class="voet"><button class="knop vol" onclick="herstelAccount()">Herstel mijn voortgang</button></div></div>` :
    `<div class="kaart"><h3 style="margin-top:0">Testmodus</h3><p class="zacht" style="margin:0">Er is nog geen server ingesteld. De voortgang staat alleen op dit apparaat.</p></div>`}
   <div class="kaart"><span class="eyebrow" style="color:var(--knop)">Eerste keer</span><h3 style="margin:6px 0 0">Ik ben nieuw</h3>
    <label class="label" for="wNaam">Je voor- en achternaam</label><input type="text" id="wNaam" autocomplete="name">
    <label class="label" for="wKlas">Je groep of klas</label>${klasSelect('wKlas')}
    ${serverModus() ? `<label class="label" for="wCode">Inschrijfcode</label><input type="text" id="wCode" autocomplete="off" autocapitalize="characters">
    <p class="zacht" style="margin:6px 0 0;font-size:14px">Een nieuw account maken kan alleen met een inschrijfcode. Die krijg je van je leerkracht. Thuis oefenen? Dan maakt je ouder een <a href="${VP.basis}">ouderaccount</a>.</p>` : ''}
    <div class="voet"><button class="knop zacht vol" id="wMaak" onclick="nieuwAccount()">Account maken</button></div></div></div>
   <p class="mid zacht" style="margin-top:22px">Ben je leerkracht? <a href="#" onclick="go('docentLogin');return false">Log hier in als docent</a>.</p>
   ${installLink()}</div>${VOET()}`;
};
