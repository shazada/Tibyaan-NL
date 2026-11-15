// Haalt de Nederlandse vertaling van QuranEnc.com op en zet die ONGEWIJZIGD in www/data/NNN.json
// (veld `nl`, met voetnoten in `fn`). De voorwaarden van QuranEnc eisen: geen wijzigingen, bron- en
// versievermelding, en bijwerken naar de nieuwste versie. Draai dit script om bij te werken:
//   node scripts/update-quranenc.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const KEY = 'dutch_center';
const API = 'https://quranenc.com/api/v1';
const get = async url => {
  for (let i = 0; ; i++) {
    try { const r = await fetch(url); if (!r.ok) throw new Error(`${r.status} ${url}`); return await r.json(); }
    catch (e) { if (i >= 3) throw e; await new Promise(ok => setTimeout(ok, 1500 * (i + 1))); }
  }
};

const list = await get(`${API}/translations/list/nl`);
const meta = (list.translations || list).find(t => t.key === KEY);
if (!meta) throw new Error(`Vertaling ${KEY} niet gevonden bij QuranEnc`);

let totaal = 0, voetnoten = 0;
for (let q = 1; q <= 114; q++) {
  const pad = `www/data/${String(q).padStart(3, '0')}.json`;
  const d = JSON.parse(readFileSync(pad, 'utf8'));
  const { result } = await get(`${API}/translation/sura/${KEY}/${q}`);
  if (result.length !== d.ayahs.length) throw new Error(`Soera ${q}: ${result.length} verzen, verwacht ${d.ayahs.length}`);
  d.ayahs = d.ayahs.map((a, i) => {
    const r = result[i];
    if (+r.aya !== a.n || !r.translation.trim()) throw new Error(`Soera ${q} vers ${a.n}: onverwachte of lege tekst`);
    const v = { n: a.n, ar: a.ar, nl: r.translation.trim() };
    if (r.footnotes && r.footnotes.trim()) { v.fn = r.footnotes.trim(); voetnoten++; }
    totaal++;
    return v;
  });
  writeFileSync(pad, JSON.stringify(d, null, 1) + '\n');
}

writeFileSync('www/data/vertaling.json', JSON.stringify({
  key: KEY, title: meta.title, description: meta.description, version: meta.version,
  updated: new Date(meta.last_update * 1000).toISOString().slice(0, 10), source: 'QuranEnc.com',
}, null, 1) + '\n');
console.log(`Vertaling ${meta.title} ${meta.version}: ${totaal} verzen, ${voetnoten} met voetnoot.`);
