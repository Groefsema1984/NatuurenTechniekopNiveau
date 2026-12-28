// Zelfcheck: alleen losse kernwoorden, of "niet" vlak voor een kernwoord, krijgt geen "Sterk!" maar "Schrijf het in een hele zin." (vraag BL/16, ronde 28-12)
const fs=require('fs'), path=require('path'), vm=require('vm');
const pad=process.argv[2]||(fs.existsSync(path.join(__dirname,'..','src','zelfcheck.js'))?path.join(__dirname,'..','src','zelfcheck.js'):path.join(__dirname,'..','begrijpend-lezen','zelfcheck.js'));
const ctx={console,fetch:()=>Promise.resolve({ok:false}),document:{getElementById:()=>null,addEventListener(){}}}; vm.createContext(ctx); vm.runInContext(fs.readFileSync(pad,'utf8'),ctx);
let fout=0; const ok=(c,m)=>{ console.log((c?'✓ ':'✗ ')+m); if(!c) fout++ };
const o={kern:['winterslaap','eten','nest'],min:6};
const adv=t=>vm.runInContext(`zcAdvies(zcBeoordeel(${JSON.stringify(t)},${JSON.stringify(o)}),${JSON.stringify(o)},[])`,ctx).join(' ');
const sterk=t=>/^Sterk!/.test(adv(t)), zin=t=>/Schrijf het in een hele zin\./.test(adv(t));
ok(!sterk('niet winterslaap niet eten niet nest')&&zin('niet winterslaap niet eten niet nest'),'"niet winterslaap niet eten niet nest": geen Sterk');
ok(!sterk('winterslaap eten nest winterslaap eten nest')&&zin('winterslaap eten nest winterslaap eten nest'),'alleen kernwoorden: geen Sterk');
ok(sterk('De egel houdt een winterslaap in een nest, omdat er in de winter weinig eten is.'),'gewone zin met de kernwoorden: Sterk');
ok(sterk('In de winter is er geen eten, dus de egel gaat in zijn nest in winterslaap.'),'"geen eten" in een gewone zin: Sterk');
ok(sterk('De egel slaapt in een nest. Hij houdt winterslaap, want hij kan geen eten vinden.'),'twee zinnen: Sterk');
const sp={kern:['eten'],spreken:true}; ok(!/hele zin/.test(vm.runInContext(`zcAdvies(zcBeoordeel("eten eten eten eten",${JSON.stringify(sp)}),${JSON.stringify(sp)},[])`,ctx).join(' ')),'hardop zeggen: geen zinnenadvies');
console.log(fout?fout+' fout(en)':'Alles goed'); process.exit(fout?1:0);
