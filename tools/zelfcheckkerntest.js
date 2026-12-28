// Zelfcheck-kernwoorden (keuring 16, 27-12): korte woorden, samenstellingen alleen uit de kernlijst, klinkerwissel, gescheiden werkwoord
const fs=require('fs'), path=require('path'), vm=require('vm');
const pad=process.argv[2]||path.join(__dirname,'..','src','zelfcheck.js');
const ctx={console,fetch:()=>Promise.resolve({ok:false}),document:{getElementById:()=>null,addEventListener(){}}}; vm.createContext(ctx); vm.runInContext(fs.readFileSync(pad,'utf8'),ctx);
let fout=0; const t=(tekst,kern,v)=>{ const r=vm.runInContext(`zcBevat(zcWoorden(${JSON.stringify(tekst)}),${JSON.stringify(kern)})`,ctx); if(r!==v) fout++; console.log((r===v?'✓ ':'✗ ')+JSON.stringify(tekst)+' / '+kern+' -> '+r) };
t('er rijden bussen','pendelbus|bus',true); t('kleine busjes','bus',true); t('de bus komt','bus',true); t('veel vragen','vraag',true); t('de huisdieren worden bang','dieren|huisdieren',true); t('de huisdieren worden bang','dieren',false);
t('anders gooien ze het weg','weggegooid|weggooien',true); t('ze gooit het eten weg','weggooien',true); t('ze gooien het','weggooien',false); t('weg met het eten','weggooien',false);
t('planten maken voedsel','plant',true); t('het verdampt','verdampen',true); t('de staten','staat',true); t('brieven','brief',true); t('de huizen','huis',true);
t('een boom','bom',false); t('buis','bus',false); t('ik vraag me af','vraag',true); t('de mol','molen',false); t('licht en water','zonlicht|licht',true);
// punt 5 r2 (keuring 16): geen woorddeel achteraan bij korte kernwoorden, voegwoorden of een voorvoegsel; alleen echte vervoegingen
t('ze dansen samen','dan',false); t('in Soedan','dan',false); t('de exodus','dus',false); t('ze zijn verwant','want',false); t('in Alkmaar','maar',false);
t('het meisje','eis',false); t('ze reizen','eis',false); t('Marcel belt','cel',false); t('de bladeren','ader',false); t('hij is verkracht','kracht',false);
t('ze is het vergeten','eten',false); t('wat gaat er gebeuren','uren',false); t('het servet','vet',false); t('Columbus voer','bus',false);
t('een gasje','gas',true); t('een gastje','gas',false); t('de telefooncel','telefooncel|cel',true); t('veel boerderijdieren','dieren|boerderijdieren',true); t('de krachten','kracht',true);
t('ze eet het op','opeten',true); t('ze ruimt het op','opruimen',true); t('ze ruimde alles op','opruimen',true); t('op de ruimte','opruimen',false); t('gooi het weg','weggooien',true); t('weg met die goochelaar','weggooien',false);
t('eerst dan','dan',true); t('balletjes','bal',true); t('een stoeltje','stoel',true);
// punt 5 r3 (keuring 16): geen vrije woorddelen achteraan, gescheiden werkwoord alleen bij werkwoorden en in gewone volgorde
t('de scheidsrechter floot','maar|echter|toch|hoewel',false); t('het is echt waar','maar|echter|toch|hoewel',false); t('het is echter waar','maar|echter|toch|hoewel',true);
t('je moet de kassa controleren','geld|ervaring|leren',false); t('ze installeren de app','leren',false); t('je kunt veel leren','geld|ervaring|leren',true);
t('Af en toe word je weer ziek','afweer',false); t('Na het eten delen ze de taart','nadelen',false); t('de brievenbus','bus',false); t('de stembus','bus',false);
t('voorbeelden geven','media|beelden',false); t('denkbeelden','beelden',false); t('het algoritme','ritme',false); t('een voordeeltje','deeltje',false);
t('hoezee','zee',false); t('de schoolreis','eis',false); t('ze begroeten elkaar','groet',false); t('mijn grootvader','ader',false); t('ze genieten','eten',false);
t('het vermogen','ogen',false); t('de branden','rand',false); t('ze heeft het verzameld','meld',false); t('Zonder auto ga je niet uit','uitzondering',false);
t('af en toe sta je stil, de standen','afstand',false); t('aan de melding','aanmelding',false); t('uit en eindelijk','uiteindelijk',false); t('in een sec','insect',false);
t('de kalk is opgelost','oplossen',true); t('het is weggegooid','weggooien',true); t('alles is opgeruimd','opruimen',true); t('het zout lost op','oplossen',true);
t('in een eicel','cel|cellen|eicel|zaadcel',true); t('mijn zakgeld','geld|zakgeld|spaargeld',true); t('de slagader','ader|slagader',true); t('mijn zakgeld','geld',false);
if(fout){ console.log(fout+' fout(en)'); process.exit(1) } console.log('Zelfcheck herkent kernwoorden');
