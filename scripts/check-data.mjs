// Controleert dat alle 114 soera's compleet zijn: juiste aantal verzen, doorlopend genummerd,
// en bij elk vers zowel Arabische als Nederlandse tekst. Draait in de build vóór de APK wordt gemaakt.
import { readFileSync } from 'node:fs';

const VERZEN = [7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6];

const fouten = [];
let totaal = 0;
VERZEN.forEach((verwacht, i) => {
  const q = i + 1;
  const pad = `www/data/${String(q).padStart(3, '0')}.json`;
  let d;
  try { d = JSON.parse(readFileSync(pad, 'utf8')); } catch (e) { fouten.push(`${pad}: ${e.message}`); return; }
  const ayahs = d.ayahs || [];
  totaal += ayahs.length;
  if (ayahs.length !== verwacht) fouten.push(`${pad}: ${ayahs.length} verzen, verwacht ${verwacht}`);
  ayahs.forEach((a, j) => {
    if (a.n !== j + 1) fouten.push(`${pad}: vers ${j + 1} heeft nummer ${a.n}`);
    if (!a.ar || !a.ar.trim()) fouten.push(`${q}:${a.n} mist Arabische tekst`);
    if (!a.nl || !a.nl.trim()) fouten.push(`${q}:${a.n} mist Nederlandse tekst`);
  });
  if (!d.name || !d.uitleg) fouten.push(`${pad}: naam of uitleg ontbreekt`);
});

// Hertellingen per leesniveau: elk niveau moet voor elke opgegeven soera precies evenveel verzen hebben.
let index = {};
try { index = JSON.parse(readFileSync('www/data/niveaus/index.json', 'utf8')); } catch {}
// Weetjes: de getallen natellen in de Arabische tekst, zodat een weetje nooit iets anders zegt dan de tekst.
try {
  const kaal = t => t.normalize('NFD').replace(/\p{M}/gu, '');
  const AR = [];
  for (let q = 1; q <= 114; q++) for (const a of JSON.parse(readFileSync(`www/data/${String(q).padStart(3, '0')}.json`, 'utf8')).ayahs) AR.push([q, a.n, kaal(a.ar)]);
  const woorden = t => t.split(/\s+/).filter(Boolean).length;
  for (const w of JSON.parse(readFileSync('www/data/weetjes.json', 'utf8'))) {
    const t = w.tel, mis = m => fouten.push(`www/data/weetjes.json: "${w.tekst.slice(0, 40)}…" klopt niet (${m})`);
    if (!w.tekst?.trim() || !w.knop?.trim() || !(w.go || w.zoek || w.volgorde)) fouten.push('www/data/weetjes.json: weetje mist tekst, knop of doel');
    if (!t) continue;
    if (t.naam) {
      const raak = AR.map(([q, , x]) => [q, x.split(t.naam).length - 1]).filter(([, n]) => n);
      const n = raak.reduce((s, [, k]) => s + k, 0), so = new Set(raak.map(([q]) => q)).size;
      if (n !== t.n) mis(`geteld ${n}, verwacht ${t.n}`);
      if (t.soeras && so !== t.soeras) mis(`${so} soera's, verwacht ${t.soeras}`);
      if (t.inSoera && raak.filter(([q]) => q === t.inSoera[0]).reduce((s, [, k]) => s + k, 0) !== t.inSoera[1]) mis(`aantal in soera ${t.inSoera[0]}`);
    }
    if (t.woordenInSoera && AR.filter(([q]) => q === t.woordenInSoera).reduce((s, [, , x]) => s + woorden(x), 0) !== t.n) mis('woorden in soera');
    if (t.verzenInSoera && VERZEN[t.verzenInSoera - 1] !== t.n) mis('verzen in soera');
    if (t.soerasMetVerzen && JSON.stringify(VERZEN.map((v, k) => (v === t.soerasMetVerzen ? k + 1 : 0)).filter(Boolean)) !== JSON.stringify(t.soeras)) mis("soera's met dat aantal verzen");
    if (t.langsteVers) { const top = AR.map(([q, n, x]) => [woorden(x), `${q}:${n}`]).sort((a, b) => b[0] - a[0])[0]; if (top[1] !== t.langsteVers || top[0] !== t.n) mis(`langste vers is ${top[1]} met ${top[0]} woorden`); }
  }
} catch (e) { fouten.push(`www/data/weetjes.json: ${e.message}`); }

// Eenvoudiger uitleg per leesniveau (optioneel): niveaus/NNN.json -> uitleg: { "15": {...}, "9": {...} }
for (let q = 1; q <= 114; q++) {
  const pad = `www/data/niveaus/${String(q).padStart(3, '0')}.json`;
  let u; try { u = JSON.parse(readFileSync(pad, 'utf8')).uitleg; } catch { continue; }
  if (!u) continue;
  for (const [niveau, velden] of Object.entries(u))
    for (const k of ['context', 'situatie', 'boodschap', 'moderne_les'])
      if (!String(velden?.[k] ?? '').trim()) fouten.push(`${pad}: uitleg ${niveau} mist ${k}`);
}
for (const [niveau, soeras] of Object.entries(index)) {
  for (const q of soeras) {
    const pad = `www/data/niveaus/${String(q).padStart(3, '0')}.json`;
    try {
      const teksten = JSON.parse(readFileSync(pad, 'utf8'))[niveau];
      if (niveau === 'roman') {   // geen hertelling maar verbindende tekst: { intro, bruggen: { versnummer: tekst } }
        if (!teksten?.intro?.trim() || typeof teksten.bruggen !== 'object') fouten.push(`${pad}: roman mist intro of bruggen`);
        else for (const [n, t] of Object.entries(teksten.bruggen)) if (!(+n >= 2 && +n <= VERZEN[q - 1]) || !String(t).trim()) fouten.push(`${pad}: roman, overgang bij vers ${n} is ongeldig`);
        continue;
      }
      if (!Array.isArray(teksten) || teksten.length !== VERZEN[q - 1]) fouten.push(`${pad}: niveau ${niveau} heeft ${teksten?.length ?? 0} verzen, verwacht ${VERZEN[q - 1]}`);
      else teksten.forEach((t, i) => { if (!t || !t.trim()) fouten.push(`${pad}: niveau ${niveau}, vers ${i + 1} is leeg`); });
    } catch (e) { fouten.push(`${pad}: ${e.message}`); }
  }
}

if (fouten.length) {
  console.error(`${fouten.length} fout(en) in de Koran-data:`);
  fouten.slice(0, 50).forEach(f => console.error(' - ' + f));
  process.exit(1);
}
console.log(`Koran-data compleet: 114 soera's, ${totaal} verzen.`);
