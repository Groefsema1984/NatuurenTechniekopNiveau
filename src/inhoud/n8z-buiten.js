// ===== Natuur buiten: vragen over duin en polder (hoort bij src/natuurbuiten.js) =====
// Algemene kennis die bij de praktijkopdrachten in de natuurgebieden past: duinen, grazers, weidevogels, polders.
// In verschillende vormen (meerkeuze, koppelen, volgorde, invullen), zodat het niet alleen meerkeuze is.
vragen('D',[
 '1|samen|Wat doe je als je in de natuur wandelt?|Je blijft op het pad|Je plukt bloemen voor thuis|Je rent dieren achterna|Je breekt takken van bomen|Op het pad vertrap je geen planten en stoor je geen dieren.',
 '1|plant|Welk stug gras groeit op de duinen?|Helm|Riet|Mos|Klaver|Helm houdt het zand van de duinen vast.',
 '1|dier|Welke vogel heeft een kuifje op zijn kop en woont in de wei?|De kievit|De merel|De meeuw|De duif|Een kievit heeft een kuifje. Hij roept zijn eigen naam: kie-wiet.',
 '2|samen|Waarom laten natuurbeheerders koeien en paarden grazen in de duinen?|Zodat het duin niet dichtgroeit met gras en struiken|Om melk te maken voor de mensen in het dorp|Omdat de dieren geen stal hebben in de winter|Om de fietspaden in de duinen kort te maaien|Grazers houden het duin open. Dan is er plek voor bloemen en vlinders.',
 '2|plant|Wat doet helm in de duinen?|Het houdt het zand vast met zijn wortels|Het maakt het zand nat en zwaar|Het jaagt de konijnen uit de duinen|Het maakt het zand zout, zodat niets groeit|Helm groeit door als het onder het zand raakt en houdt zo het duin bij elkaar.',
 '2|dier|Waar leggen weidevogels zoals de grutto hun eieren?|Op de grond in het weiland|Hoog in een boom bij de boerderij|In een nestkast aan een paal|Op een drijvend vlot in het water|Daarom blijf je in het voorjaar op de weg en ga je niet het weiland in.',
 '3|samen|Waarom is de grond in het bos donker en het zand op een kaal duin licht?|In het bos vergaan naalden en bladeren tot humus|Het zand in het bos komt uit een fabriek|Op het duin regent het nooit|In het bos schijnt de zon nooit|Humus ontstaat uit vergane plantenresten en maakt de grond donker en vruchtbaar.',
 '3|samen|Wat betekent het als je veel verschillende waterbeestjes in een sloot vindt?|Het water is waarschijnlijk vrij schoon|Het water is waarschijnlijk erg vervuild|Het water is waarschijnlijk zout|Er zwemmen waarschijnlijk geen vissen|Veel soorten waterbeestjes kunnen alleen in schoon water leven.',
 '3|dier|Waarom is een struik met doorns, zoals de duindoorn, een goede plek voor een vogelnest?|Rovers zoals katten kunnen er moeilijk bij|De doorns houden het nest \'s nachts warm|De vogels eten de doorns als ze honger hebben|Er valt nooit regen tussen de doorns|De bessen van de duindoorn zijn in de winter ook voedsel voor vogels.',
 '4|samen|Waarom laten beheerders op sommige plekken in de duinen het zand weer stuiven?|Kaal zand geeft ruimte aan soorten die van open zand houden|Om de dorpen achter de duinen te bedekken met zand|Omdat helm in de duinen verboden is en weg moet|Omdat de grazers in de duinen zand nodig hebben om te eten|Zo neemt de biodiversiteit toe: soorten van kaal zand krijgen weer een kans.',
 '4|samen|Wat doet begrazing door grote grazers meestal met de biodiversiteit in de duinen?|Die neemt toe, omdat het duin open blijft|Die neemt altijd af, omdat de dieren planten opeten|Die blijft precies gelijk, wat er ook gebeurt|Die verdwijnt helemaal, omdat alles kaal wordt|Grazers houden snelgroeiende planten kort, waardoor ook kleine soorten licht krijgen.'
]);
vragen('A',[
 '1|aarde|Wat is een polder?|Laag land met een dijk eromheen|Een hoge berg met bos erop|Een groot bos met veel paden|Een brede rivier met schepen|Uit een polder wordt het water weggepompt, anders loopt hij vol.',
 '2|aarde|Waarvoor dienden de molens in de polder?|Om het water uit de polder te pompen|Om stroom te maken voor huizen|Om de wind tegen te houden|Om de koeien te voeren|Nu doen gemalen dat meestal. Sommige molens malen nog steeds.',
 '3|aarde|De Schermer in Noord-Holland was vroeger een meer. Hoe werd het land?|Het water werd met molens weggemalen|Het meer droogde vanzelf op door de zon|Er werd zand in gestort|Het water bevroor en smolt nooit meer|Tussen 1633 en 1635 werd de Schermer drooggemalen. Zo ontstond een droogmakerij.',
 '4|aarde|Wat is een droogmakerij?|Een polder die vroeger een meer was en is drooggemalen|Een fabriek waar kleren worden gewassen en gedroogd|Een duin waar door de droogte geen planten groeien|Een rivier die is opgedroogd door de hitte|Voorbeelden zijn de Schermer en de Beemster.'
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
 '2|D|samen|Hoe heet het stugge gras dat het zand van de duinen vasthoudt?|helm|helmgras|riet;mos;klaver|Helm groeit door als het onder het zand raakt.',
 '3|A|aarde|Hoe heet laag land waar het water uit wordt gepompt?|polder|een polder;de polder|duin;dijk;delta|Nederland heeft heel veel polders.'
].map(x=>{ const d=x.split('|'); if(d.length!==8) throw new Error('INVUL: '+x);
  return {b:+d[0],dom:d[1],sub:d[2],vraag:d[3],antw:d[4],alt:d[5]?d[5].split(';'):[],fout:d[6].split(';'),uitleg:d[7]} }));
