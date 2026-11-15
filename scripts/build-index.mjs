// Maakt www/data/nl.json: alle Nederlandse verzen in één compact bestand, voor zoeken in de app.
// Wordt bij elke build opnieuw gegenereerd uit de soera-bestanden en staat daarom niet in git.
import { readFileSync, writeFileSync } from 'node:fs';

const out = [];
for (let q = 1; q <= 114; q++) {
  const d = JSON.parse(readFileSync(`www/data/${String(q).padStart(3, '0')}.json`, 'utf8'));
  out.push(d.ayahs.map(a => a.nl));
}
writeFileSync('www/data/nl.json', JSON.stringify(out));
console.log(`Zoekindex geschreven: ${out.flat().length} verzen.`);
