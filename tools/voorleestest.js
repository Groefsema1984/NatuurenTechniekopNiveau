// Natuur & Techniek op Niveau © 2026 Op Niveau. Voorleescontrole (kopie van de gezamenlijke check uit onderwijskwaliteit/ronde/voorlees.js,
// standaard: VOORLEZEN-STANDAARD.md). Faalt bij plaatjes, aan elkaar geplakte woorden, verborgen tekst of een verklapt antwoord in
// voorleesTekst(), en controleert het voorlezen van Lees en ontdek en Leg het uit. Woord dubbel ("Wc-papier. Papier.") is alleen een melding.
// Start eerst een webserver (python3 -m http.server 8765), draai dan: node tools/voorleestest.js
const {chromium}=require('playwright');(async()=>{const N=+(process.argv[2]||4);const b=await chromium.launch();const p=await b.newPage();
await p.route(/supabase|google|unsplash|texttospeech/,r=>r.abort());await p.addInitScript(()=>{ window.TON_ENDPOINT=''; if(!localStorage.getItem('ntniveau-v1')) localStorage.setItem('ntniveau-v1',JSON.stringify({id:'T1',code:'X',naam:'Test',klas:'klas 3',niv:12,max:12,ver:2,ld:{},dom:{},fb:{},toetsen:[],diplomas:{},badges:[],dag:{},week:{},tijd:0,upd:Date.now()})) });await p.goto('http://127.0.0.1:8765/index.html');await p.waitForTimeout(1500);
const r=await p.evaluate((N)=>{const uit={n:0,emoji:[],dubbel:[],verklapt:[],geplakt:[],verborgen:[],fout:0};const VERV=new Set('puntje euro procent keer gedeeld door min op kwadraat kubiek ongeveer plus is gelijk aan komma graden en tot kilometer meter per uur seconde seconden gram kubieke vierkante centimeter decimeter millimeter milliliter liter milligram kilogram newton pascal watt kilowatt kilowattuur volt ampère ohm joule hertz decibel celsius minuten pijl naar twee drie niet geen nooit wel of'.split(' '));const vormen=[null,'mc','open','koppel','volgorde','schema'];
 const norm=s=>String(s??'').replace(/[₀-₉]/g,c=>String(c.charCodeAt(0)-8320)).toLowerCase().replace(/<[^>]+>/g,' ').replace(/[^\p{L}\p{N} ]+/gu,' ').replace(/\s+/g,' ').trim();
 for(const ld of LDS){for(let i=0;i<N;i++){let it;try{it=maakItem(ld.id,{seed:31+i*7919,trede:3,vorm:vormen[i%vormen.length]})}catch(e){continue}
  if(!it)continue;let t='',zicht='';try{let d=document.getElementById('qbody');if(d)d.remove();
   document.body.insertAdjacentHTML('beforeend','<div id="qbody">'+itemHtml(it)+'</div>');window.Q=Object.assign(window.Q||{},{it});
   zicht=document.getElementById('qbody').innerText;t=voorleesTekst();document.getElementById('qbody').remove()}catch(e){uit.fout++;continue}
  uit.n++;const kort=x=>x.length>110?x.slice(0,110)+'…':x;
  if(/\p{Extended_Pictographic}/u.test(t))uit.emoji.push(ld.id+': '+kort(t));
  const m=t.match(/\b(\p{L}{2,})\b[\s.,!?:;]+\1\b/iu);if(m&&!/^(ja|nee|heel|ha|hoi|tik|klop|rij|bye|puntje|je|het|de|van|you|hij|zij|ze|we|wij|een|in|is|en|the|a|to|water|lekker)$/i.test(m[1]))uit.dubbel.push(ld.id+' ['+m[1]+']: '+kort(t));
  const V=new Set(norm(zicht).split(' ')),T=norm(t.replace(/\p{Extended_Pictographic}/gu,' ')).split(' ').filter(Boolean);const ex=T.filter(w=>!V.has(w)&&!VERV.has(w)&&!/^\d+$/.test(w));
  const gp=ex.filter(w=>{for(let k=2;k<w.length-1;k++)if(V.has(w.slice(0,k))&&V.has(w.slice(k)))return true;return false});
  if(gp.length)uit.geplakt.push(ld.id+' ['+gp.slice(0,3).join(',')+']: '+kort(t));
  const rest=ex.filter(w=>!gp.includes(w));if(rest.length>=4)uit.verborgen.push(ld.id+' ['+rest.slice(0,5).join(',')+']: '+kort(t));
  const a=norm(Array.isArray(it.antw)?it.antw[0]:it.antw);if(a.length>=2&&!it.opties&&norm(t).includes(a)&&!norm(zicht).includes(a))uit.verklapt.push(ld.id+' [antw '+a+']: '+kort(t));
 }}return uit},N);
const u=(a)=>[...new Set(a.map(x=>x.split(':')[0]))];
console.log(`voorleescheck: ${r.n} vragen | plaatje voorgelezen: ${r.emoji.length} (${u(r.emoji).length} LD) | woord dubbel: ${r.dubbel.length} (${u(r.dubbel).length} LD) | antwoord verklapt: ${r.verklapt.length} (${u(r.verklapt).length} LD) | woorden aan elkaar geplakt: ${r.geplakt.length} (${u(r.geplakt).length} LD) | verborgen tekst voorgelezen: ${r.verborgen.length} (${u(r.verborgen).length} LD) | fout bij tekenen: ${r.fout}`);
for(const [k,a] of [['PLAATJE',r.emoji],['DUBBEL',r.dubbel],['VERKLAPT',r.verklapt],['GEPLAKT',r.geplakt],['VERBORGEN',r.verborgen]]){const gez=new Set();for(const x of a){const id=x.split(' ')[0].replace(':','');if(gez.has(id))continue;gez.add(id);if(gez.size>6)break;console.log('  '+k+' '+x)}}
const ex=await p.evaluate(()=>{ const z=[]; const echt=aoedeLees; aoedeLees=st=>z.push(st.map(x=>x.t).join(' '));
  try{ for(const t of LO_TEKSTEN){ loStart(t.id); loLeesTekst(); loLeesVraag() } for(const x of LEGUIT) lgLees(x.vraag) }catch(e){ z.push('FOUT '+e.message) }
  aoedeLees=echt; return z });
const exFout=ex.filter(t=>/^FOUT|\p{Extended_Pictographic}/u.test(t)||/\p{Ll}\p{Lu}/u.test(t.replace(/\b(?:[A-Z]{2,}|[a-z]+[A-Z][a-z]+)\b/g,'')));
// uitspraak van eenheden en tekens (checkronde 17-12): spreekbaar() moet deze zinnen zo voorlezen
const UIT=[['Op een veerunster staat de letter N. Waar staat die N voor?','Op een veerunster staat de letter N. Waar staat die N voor?'],['met N en cm² krijg je N/cm².','met newton en vierkante centimeter krijg je newton per vierkante centimeter.'],['De kracht is 10 N.','De kracht is 10 newton.'],['Een schaalmodel van 1 : 100.','Een schaalmodel van 1 op 100.'],['met de eenheid g/cm³','met de eenheid gram per kubieke centimeter'],['met de eenheid km/h','met de eenheid kilometer per uur'],['met de eenheid N/cm²','met de eenheid newton per vierkante centimeter'],['met de eenheid cm³','met de eenheid kubieke centimeter'],['met de eenheid km','met de eenheid kilometer'],['met de eenheid kWh','met de eenheid kilowattuur'],['met de eenheid W','met de eenheid watt'],['Uitrekenen: 8 : 2 =.','Uitrekenen: 8 gedeeld door 2 is puntje puntje puntje.'],['500 Wh','500 wattuur'],['worm → merel','worm pijl naar merel']];
const uitFout=(await p.evaluate(U=>U.map(([a,b])=>[a,spreekbaar(a),b]),UIT)).filter(([a,g,b])=>g!==b);
uitFout.forEach(([a,g,b])=>console.log(`  UITSPRAAK "${a}" klinkt als "${g}", moet "${b}"`));
const n=r.emoji.length+r.geplakt.length+r.verborgen.length+r.verklapt.length+r.fout+exFout.length+uitFout.length;
exFout.slice(0,5).forEach(x=>console.log('  LEES/LEG '+x.slice(0,120)));
console.log(n?`✗ voorlezen: ${n} problemen`:`✓ voorlezen: ${r.n} vragen en ${ex.length} stukken Lees en ontdek / Leg het uit zonder plaatjes, plakwoorden of verborgen tekst`);
await b.close(); process.exit(n?1:0)})();
