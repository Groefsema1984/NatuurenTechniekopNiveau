// Natuur & Techniek op Niveau © 2026 Op Niveau. Dubbelcheck: zoekt bijna-dubbele vragen in dezelfde vorm (meerkeuze met
// meerkeuze, invul met invul) binnen hetzelfde onderdeel en in aangrenzende banden. Een leerdoel oefent zijn eigen band én de
// band eronder, dus zo'n paar kan in één ronde vlak na elkaar komen: dan overhoort de tweede vraag niets nieuws.
// Zelfde vorm: verdacht als de vragen veel dezelfde woorden hebben (Jaccard ≥ 0,75), of als het antwoord gelijk is en de
// vragen half overlappen (≥ 0,4). Meerkeuze tegen invul: verdacht als het antwoord gelijk is en de woorden voor de helft
// overlappen (≥ 0,5); vraag dan hetzelfde feit vanuit een andere kant (ander voorbeeld, andere aanwijzing). Bewuste tegenstellingen (slagader/ader, wel/niet) staan in tools/dubbel-akkoord.txt.
// Koppelen: elk links en rechts uniek binnen een onderdeel (alle banden); rechts niet bijna gelijk in aangrenzende banden.
// Volgorde: geen twee opdrachten met voor de helft of meer dezelfde stappen in aangrenzende banden.
// Start eerst een webserver in de map van de repo (python3 -m http.server 8765), draai dan: node tools/dubbelcheck.js
// Met --akkoord zet je de huidige meldingen op de lijst (alleen doen na nakijken!).
const {chromium}=require('playwright'), fs=require('fs'), path=require('path');
const URL='http://127.0.0.1:8765/index.html', LIJST=path.join(__dirname,'dubbel-akkoord.txt');
const sleutel=(a,b)=>[a,b].sort().join(' ⇔ ');
(async()=>{
  const b=await chromium.launch(), p=await b.newPage(); await p.goto(URL); await p.waitForTimeout(700);
  const paren=await p.evaluate(()=>{
    const STOP=new Set('welke welk wat hoe heet heten waarom waar wanneer zijn het een de van in op met door voor naar als bij dat die dit deze is wordt worden je jij jouw ze zij hij er ook niet maar wel en of om uit aan tot dan nog meer veel kan kun moet zo'.split(' '));
    const woorden=t=>new Set(t.toLowerCase().replace(/\{[^}]*\}/g,' ').replace(/[^a-zà-ÿ0-9 ]/g,' ').split(/\s+/).filter(x=>x.length>=3&&!STOP.has(x)));
    const norm=t=>String(t).toLowerCase().replace(/^(de|het|een) /,'').trim();
    const alle=[]; for(const d in VRAGEN) for(const q of VRAGEN[d]) alle.push({v:'mc',b:q.b,dom:d,sub:q.sub,vraag:q.vraag,antw:q.goed,foto:q.foto});
    for(const q of INVUL) alle.push({v:'in',b:q.b,dom:q.dom,sub:q.sub,vraag:q.vraag,antw:q.antw});
    alle.forEach(x=>{ x.w=woorden(x.vraag); x.a=norm(x.antw) });
    const uit=[];
    for(let i=0;i<alle.length;i++) for(let j=i+1;j<alle.length;j++){
      const a=alle[i], c=alle[j]; if(a.dom!==c.dom||a.sub!==c.sub||Math.abs(a.b-c.b)>1) continue;
      if(a.foto&&c.foto&&a.foto!==c.foto) continue; // fotovragen: elke foto is een andere vraag
      let s=0; for(const x of a.w) if(c.w.has(x)) s++;
      const jac=s/Math.max(1,a.w.size+c.w.size-s);
      const zelf=a.a===c.a||(a.a.includes(c.a)&&c.a.length>3)||(c.a.includes(a.a)&&a.a.length>3);
      const kruis=a.v!==c.v; // een invulvraag verschijnt op lage niveaus ook als meerkeuze
      if(kruis?(zelf&&jac>=.5):((zelf&&jac>=.4)||jac>=.75)) uit.push({a:a.vraag,c:c.vraag,t:`${a.v}${kruis?'/'+c.v:''} band ${a.b}/${c.b} ${a.dom}-${a.sub} (${jac.toFixed(2)}): "${a.vraag}" → ${a.antw}  |  "${c.vraag}" → ${c.antw}`});
    }
    // Koppelen: binnen een onderdeel is elk links en elk rechts uniek over alle banden (anders staan er in één ronde twee
    // dezelfde kaartjes), en een rechts mag niet bijna gelijk zijn aan een ander rechts in de band ernaast (dan passen twee).
    const kw=t=>woorden(t);
    for(let i=0;i<KOPPEL.length;i++) for(let j=i+1;j<KOPPEL.length;j++){
      const a=KOPPEL[i], c=KOPPEL[j]; if(a.dom!==c.dom||a.sub!==c.sub) continue;
      const t=`koppel band ${a.b}/${c.b} ${a.dom}-${a.sub}: "${a.l} – ${a.r}"  |  "${c.l} – ${c.r}"`;
      if(norm(a.l)===norm(c.l)) uit.push({a:'K:'+a.l+'|'+a.r,c:'K:'+c.l+'|'+c.r,t:t+' (zelfde links)'});
      else if(norm(a.r)===norm(c.r)) uit.push({a:'K:'+a.l+'|'+a.r,c:'K:'+c.l+'|'+c.r,t:t+' (zelfde rechts)'});
      else if(Math.abs(a.b-c.b)<=1){ const x=kw(a.r), y=kw(c.r); let s=0; for(const w of x) if(y.has(w)) s++;
        if(x.size&&y.size&&s/Math.max(1,x.size+y.size-s)>=.75) uit.push({a:'K:'+a.l+'|'+a.r,c:'K:'+c.l+'|'+c.r,t:t+' (rechts bijna gelijk)'}) }
    }
    // Volgorde: twee opdrachten in aangrenzende banden met (bijna) dezelfde stappen overhoren hetzelfde.
    for(let i=0;i<VOLGORDE.length;i++) for(let j=i+1;j<VOLGORDE.length;j++){
      const a=VOLGORDE[i], c=VOLGORDE[j]; if(a.dom!==c.dom||a.sub!==c.sub||Math.abs(a.b-c.b)>1) continue;
      if(a.foto&&c.foto&&a.foto!==c.foto) continue; // fotovragen: elke foto is een andere vraag
      const x=new Set(a.delen.map(norm)), y=new Set(c.delen.map(norm)); let s=0; for(const w of x) if(y.has(w)) s++;
      const jac=s/Math.max(1,x.size+y.size-s);
      if(jac>=.5) uit.push({a:'V:'+a.vraag+'|'+a.delen.join('>'),c:'V:'+c.vraag+'|'+c.delen.join('>'),t:`volgorde band ${a.b}/${c.b} ${a.dom}-${a.sub} (${jac.toFixed(2)}): "${a.delen.join(' > ')}"  |  "${c.delen.join(' > ')}"`});
    }
    return uit;
  });
  await b.close();
  const akkoord=new Set(fs.existsSync(LIJST)?fs.readFileSync(LIJST,'utf8').split('\n').filter(r=>r&&!r.startsWith('#')):[]);
  if(process.argv.includes('--akkoord')){
    const kop='# Bewust gelijkende vraagparen (tegenstelling of andere vraag). Nagekeken; zie tools/dubbelcheck.js.\n';
    fs.writeFileSync(LIJST,kop+[...new Set([...akkoord,...paren.map(x=>sleutel(x.a,x.c))])].sort().join('\n')+'\n');
    console.log(`${paren.length} paren op de akkoordlijst gezet`); return;
  }
  const nieuw=paren.filter(x=>!akkoord.has(sleutel(x.a,x.c)));
  console.log(`dubbelcheck: ${paren.length} gelijkende paren, ${paren.length-nieuw.length} nagekeken, ${nieuw.length} nieuw`);
  nieuw.forEach(x=>console.log('  ✗ '+x.t));
  if(nieuw.length){ console.log('✗ bijna-dubbele vragen: vervang er één, of zet een bewuste tegenstelling met --akkoord op de lijst'); process.exit(1) }
  console.log('✓ geen bijna-dubbele vragen, koppelkaartjes of volgordes in aangrenzende banden');
})();
