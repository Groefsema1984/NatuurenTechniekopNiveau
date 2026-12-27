// Zelfcheck-kernwoorden (keuring 16, 27-12): korte woorden, woorddeel achteraan, klinkerwissel, gescheiden werkwoord
const fs=require('fs'), path=require('path'), vm=require('vm');
const pad=process.argv[2]||path.join(__dirname,'..','src','zelfcheck.js');
const ctx={console,fetch:()=>Promise.resolve({ok:false}),document:{getElementById:()=>null,addEventListener(){}}}; vm.createContext(ctx); vm.runInContext(fs.readFileSync(pad,'utf8'),ctx);
let fout=0; const t=(tekst,kern,v)=>{ const r=vm.runInContext(`zcBevat(zcWoorden(${JSON.stringify(tekst)}),${JSON.stringify(kern)})`,ctx); if(r!==v) fout++; console.log((r===v?'✓ ':'✗ ')+JSON.stringify(tekst)+' / '+kern+' -> '+r) };
t('er rijden bussen','pendelbus|bus',true); t('kleine busjes','bus',true); t('de bus komt','bus',true); t('veel vragen','vraag',true); t('de huisdieren worden bang','dieren',true);
t('anders gooien ze het weg','weggegooid|weggooien',true); t('ze gooit het eten weg','weggooien',true); t('ze gooien het','weggooien',false); t('weg met het eten','weggooien',false);
t('planten maken voedsel','plant',true); t('het verdampt','verdampen',true); t('de staten','staat',true); t('brieven','brief',true); t('de huizen','huis',true);
t('een boom','bom',false); t('buis','bus',false); t('ik vraag me af','vraag',true); t('de mol','molen',false); t('licht en water','zonlicht|licht',true);
// punt 5 r2 (keuring 16): geen woorddeel achteraan bij korte kernwoorden, voegwoorden of een voorvoegsel; alleen echte vervoegingen
t('ze dansen samen','dan',false); t('in Soedan','dan',false); t('de exodus','dus',false); t('ze zijn verwant','want',false); t('in Alkmaar','maar',false);
t('het meisje','eis',false); t('ze reizen','eis',false); t('Marcel belt','cel',false); t('de bladeren','ader',false); t('hij is verkracht','kracht',false);
t('ze is het vergeten','eten',false); t('wat gaat er gebeuren','uren',false); t('het servet','vet',false); t('Columbus voer','bus',false);
t('een gasje','gas',true); t('een gastje','gas',false); t('de telefooncel','telefooncel|cel',true); t('veel boerderijdieren','dieren',true); t('de krachten','kracht',true);
t('ze eet het op','opeten',true); t('ze ruimt het op','opruimen',true); t('ze ruimde alles op','opruimen',true); t('op de ruimte','opruimen',false); t('gooi het weg','weggooien',true); t('weg met die goochelaar','weggooien',false);
t('eerst dan','dan',true); t('balletjes','bal',true); t('een stoeltje','stoel',true);
if(fout){ console.log(fout+' fout(en)'); process.exit(1) } console.log('Zelfcheck herkent kernwoorden');
