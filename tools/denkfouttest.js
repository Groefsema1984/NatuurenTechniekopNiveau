// Denkfoutenlijn (src/inhoud/n8zz-denkfouten.js): controle van de denkfouten en de vragen die ze uitlokken.
// - elke denkfout heeft een naam, een tip voor de docent en een weerlegging ("Veel mensen denken …. Maar …", zinnen van max 15 woorden)
// - elke denkfout komt in minstens vier vragen voor, en elke gekoppelde vraag noemt een bestaande denkfout
// - in een gemaakte meerkeuzevraag krijgt het foute antwoord de weerlegging als feedback en de denkfout als categorie
// - schema's (n8zx-schemas.js): elke '{id}'-vraag verwijst naar een bestaande tekening en die tekening komt mee in de opgave
// - de docent ziet de N&T-denkfouten (misconcepties.js), niet die van een ander vak
// Gebruik: node tools/denkfouttest.js
const fs=require('fs'),path=require('path'),vm=require('vm');
const src=path.join(__dirname,'..','src');
const ctx={console,Math,Date,JSON,Number,String,Object,Array,Set,Map,RegExp,isFinite,isNaN,parseFloat,parseInt,setTimeout:()=>{},setInterval:()=>{},clearTimeout:()=>{},
  window:{addEventListener(){}},document:{addEventListener(){},visibilityState:'visible'},localStorage:{getItem(){return null},setItem(){},removeItem(){}},melding(){},navigator:{},ontsmet:s=>s};
vm.createContext(ctx);
const files=['core.js','vraag.js','adaptief.js'].map(f=>path.join(src,f)).concat(fs.readdirSync(path.join(src,'inhoud')).filter(f=>/\.js$/.test(f)).sort().map(f=>path.join(src,'inhoud',f))).concat([path.join(src,'misconcepties.js')]);
vm.runInContext(files.map(f=>fs.readFileSync(f,'utf8')).join('\n')+'\n;globalThis.X={LDS,maakItem,VRAGEN,DENKFOUTEN,MISCONCEPTIES,misTag,SCHEMA,INVUL,LD};',ctx);
const {LDS,maakItem,VRAGEN,DENKFOUTEN,MISCONCEPTIES,misTag,SCHEMA,INVUL,LD}=ctx.X;
let fout=0; const ok=(c,t)=>{ if(!c){ fout++; if(fout<60) console.log('✗ '+t) } };
const telling={}; for(const id in DENKFOUTEN) telling[id]=0;
for(const dom in VRAGEN) for(const q of VRAGEN[dom]) for(const [f,id] of Object.entries(q.denk||{})){
  ok(DENKFOUTEN[id],`onbekende denkfout ${id} bij: ${q.vraag}`); ok(q.fout.includes(f),`denkfout-antwoord staat niet bij de foute antwoorden: ${q.vraag}`);
  if(DENKFOUTEN[id]) telling[id]++ }
for(const [id,d] of Object.entries(DENKFOUTEN)){
  ok(d.naam&&d.naam.length>=8,id+': naam'); ok(d.tip&&d.tip.length>=40,id+': tip voor de docent');
  ok(/^Veel mensen denken /.test(d.weerleg)&&/(, maar |\. Maar )/.test(d.weerleg),id+': weerlegging in de vorm "Veel mensen denken …. Maar …"');
  d.weerleg.split(/(?<=[.!?])\s+/).forEach(z=>ok(z.split(/\s+/).length<=15,id+': zin in weerlegging langer dan 15 woorden: '+z));
  ok(telling[id]>=4,`${id}: ${telling[id]} vragen (minstens 4)`);
  ok(MISCONCEPTIES.some(m=>m.id===id&&m.naam===d.naam),id+': staat in het docentoverzicht');
}
ok(!MISCONCEPTIES.some(m=>['dt','kofschip','klankgroep','zinsdeel'].includes(m.id)),'geen denkfouten van een ander vak in het docentoverzicht');
ok(misTag('',undefined)==='','fout zonder denkfout krijgt geen categorie');
// in echte opgaven: zoek per denkfout een meerkeuzevraag en controleer feedback en categorie
const gezien=new Set();
for(const ld of LDS){ if(!ld.opties||ld.open) continue;
  for(let s=1;s<=400;s++){ let it; try{ it=maakItem(ld.id,{seed:s*7919+13,vorm:'mc',trede:3}) }catch(e){ break }
    for(const o of it.opties||[]) if(o.tag&&DENKFOUTEN[o.tag]){ gezien.add(o.tag);
      ok(!o.goed,ld.id+': een denkfout is als goed antwoord gemarkeerd'); ok(o.fb===DENKFOUTEN[o.tag].weerleg||o.fb===DENKFOUTEN[o.tag].kort||(o.fb||'').length>10,ld.id+': feedback is de weerlegging (lang, kort voor groep 3-6, of eigen uitleg)');
      ok(misTag(o.fb,o.tag)===DENKFOUTEN[o.tag].naam,ld.id+': categorie voor de docent') } } }
for(const id in DENKFOUTEN){ ok(DENKFOUTEN[id].kort&&DENKFOUTEN[id].kort!==DENKFOUTEN[id].weerleg,id+': korte weerlegging voor groep 3-6'); ok((DENKFOUTEN[id].kort||'').split(/(?<=[.!?])\s+/).every(z=>z.split(/\s+/).length<=8),id+': korte weerlegging heeft zinnen van max 8 woorden') }
for(const id in DENKFOUTEN) ok(gezien.has(id),id+': komt voor in een gemaakte meerkeuzevraag');
// uitleg per fout antwoord ('tekst § uitleg'): de leerling ziet de tekst zonder §, en krijgt bij die keuze de eigen uitleg
let ofbGezien=0; for(const dom in VRAGEN) for(const q of VRAGEN[dom]){ ok(![q.goed,...q.fout].some(t=>t.includes('§')),'§ staat nog in een antwoord: '+q.vraag);
  for(const [f,u] of Object.entries(q.ofb||{})){ ok(q.fout.includes(f),'uitleg hoort niet bij een fout antwoord: '+q.vraag); ok(u.length>=20,'uitleg te kort: '+q.vraag) } }
for(const ld of LDS){ if(!ld.opties||ld.open) continue;
  for(let s=1;s<=40;s++){ let it; try{ it=maakItem(ld.id,{seed:s*6151+3,vorm:'mc',trede:3}) }catch(e){ break }
    for(const o of it.opties||[]){ ok(!String(o.t).includes('§'),ld.id+': § zichtbaar in antwoord'); if(!o.goed&&o.fb&&!DENKFOUTEN[o.tag]) ofbGezien++ } } }
// invulvragen: 'fout § uitleg' geeft die uitleg als de leerling precies dat foute antwoord typt
for(const q of INVUL){ ok(!q.fout.some(t=>t.includes('§')),'§ staat nog in een invulantwoord: '+q.vraag); for(const u of Object.values(q.ofb||{})) ok(u.length>=20,'invuluitleg te kort: '+q.vraag) }
{ const gezien=new Set(); for(const q of INVUL){ ok(!gezien.has(q.vraag),'dubbele invulvraag: '+q.vraag); gezien.add(q.vraag) } }
let invulFb=0; for(const ld of LDS){ if(!ld.open||!ld.fouten) continue; for(let s=1;s<=20;s++){ let it; try{ it=maakItem(ld.id,{seed:s*389+1}) }catch(e){ break }
  const q=INVUL.find(x=>x.vraag===it.v.vraag); if(q&&q.ofb) for(const [f,fb] of ld.fouten(it.v)) if(q.ofb[f]){ ok(fb===q.ofb[f],ld.id+': invuluitleg komt niet door'); invulFb++ } } }
ok(invulFb>50,'eigen uitleg bij foute invulantwoorden komt voor in gemaakte opgaven ('+invulFb+')'); if(process.env.TOON) console.log('invul',invulFb,'mc',ofbGezien);
ok(ofbGezien>100,'eigen uitleg bij foute keuzes komt voor in gemaakte opgaven ('+ofbGezien+')');
// schema's
const schemaVragen=[]; for(const dom in VRAGEN) for(const q of VRAGEN[dom]) if(q.schema){ schemaVragen.push(q); ok(SCHEMA[q.schema]&&(/^<svg[\s\S]*<\/svg>$/.test(SCHEMA[q.schema])||/^<table class="meettabel"><caption>[^<]{5,}<\/caption>[\s\S]*<\/table>$/.test(SCHEMA[q.schema])),'onbekende of kapotte tekening '+q.schema+' bij: '+q.vraag) }
for(const id in SCHEMA) ok(schemaVragen.some(q=>q.schema===id),'tekening '+id+' wordt door geen vraag gebruikt');
// plaatjes (p_*) tonen het onderwerp, nooit het antwoord: geen woord (≥ 4 letters) uit het goede antwoord in de beschrijving, tenzij het ook in de vraag staat
{ const w=t=>String(t).toLowerCase().replace(/[^a-zà-ÿ ]/g,' ').split(/\s+/).filter(x=>x.length>=4);
  for(const q of schemaVragen.filter(q=>q.schema.startsWith('p_'))){ const lab=(SCHEMA[q.schema].match(/aria-label="([^"]*)"/)||[,''])[1].toLowerCase();
    const vr=q.vraag.toLowerCase(), bot=w(q.goed).filter(x=>lab.includes(x)&&!vr.includes(x)); ok(!bot.length,'plaatje '+q.schema+' verraadt het antwoord ('+bot.join(', ')+'): '+q.vraag) } }
ok(Object.values(SCHEMA).every(x=>/aria-label="[^"]{10,}"/.test(x)||/^<table[^>]*><caption>/.test(x)),'elke tekening heeft een beschrijving (aria-label) voor schermlezers');
let metFig=0; for(const ld of LDS){ if(!ld.opties||ld.open) continue; for(let s=1;s<=60;s++){ let it; try{ it=maakItem(ld.id,{seed:s*104729+7,vorm:'mc',trede:3}) }catch(e){ break } if(it.fig&&/<svg|<table/.test(it.fig)) metFig++ } }
ok(metFig>0,'een opgave met schema krijgt de tekening mee');
const n=Object.keys(DENKFOUTEN).length, v=Object.values(telling).reduce((a,b)=>a+b,0);
console.log(fout?`\n${fout} fout(en) in de denkfoutenlijn`:`✓ denkfoutenlijn: ${n} denkfouten, ${v} vragen; ${Object.keys(SCHEMA).length} schema's bij ${schemaVragen.length} vragen`); process.exit(fout?1:0);
