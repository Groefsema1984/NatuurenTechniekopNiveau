// Zelfcheck-kernwoorden (keuring 16, 27-12): korte woorden, woorddeel achteraan, klinkerwissel, gescheiden werkwoord
const fs=require('fs'), path=require('path'), vm=require('vm');
const pad=process.argv[2]||path.join(__dirname,'..','src','zelfcheck.js');
const ctx={console,fetch:()=>Promise.resolve({ok:false}),document:{getElementById:()=>null,addEventListener(){}}}; vm.createContext(ctx); vm.runInContext(fs.readFileSync(pad,'utf8'),ctx);
let fout=0; const t=(tekst,kern,v)=>{ const r=vm.runInContext(`zcBevat(zcWoorden(${JSON.stringify(tekst)}),${JSON.stringify(kern)})`,ctx); if(r!==v) fout++; console.log((r===v?'✓ ':'✗ ')+JSON.stringify(tekst)+' / '+kern+' -> '+r) };
t('er rijden bussen','pendelbus|bus',true); t('kleine busjes','bus',true); t('de bus komt','bus',true); t('veel vragen','vraag',true); t('de huisdieren worden bang','dieren',true);
t('anders gooien ze het weg','weggegooid|weggooien',true); t('ze gooit het eten weg','weggooien',true); t('ze gooien het','weggooien',false); t('weg met het eten','weggooien',false);
t('planten maken voedsel','plant',true); t('het verdampt','verdampen',true); t('de staten','staat',true); t('brieven','brief',true); t('de huizen','huis',true);
t('een boom','bom',false); t('buis','bus',false); t('ik vraag me af','vraag',true); t('de mol','molen',false); t('licht en water','zonlicht|licht',true);
if(fout){ console.log(fout+' fout(en)'); process.exit(1) } console.log('Zelfcheck herkent kernwoorden');
