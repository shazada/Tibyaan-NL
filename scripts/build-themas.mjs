// Maakt www/data/themas.json uit content/themas/: de thema-indeling (taxonomie.json) en de labels per vers
// (labels.json: { "2:255": ["allah"], ... }). Wordt bij elke build opnieuw gegenereerd; staat niet in git.
import { readFileSync, writeFileSync } from 'node:fs';

const tax = JSON.parse(readFileSync('content/themas/taxonomie.json', 'utf8'));
const labels = JSON.parse(readFileSync('content/themas/labels.json', 'utf8'));
const geldig = new Set(tax.groepen.flatMap(g => g.themas.map(t => t.id)));
const verzen = {};
const volgorde = k => { const [s, n] = k.split(':').map(Number); return s * 1000 + n; };
for (const [k, ids] of Object.entries(labels)) {
  for (const id of ids) {
    if (!geldig.has(id)) throw new Error(`Onbekend thema "${id}" bij ${k}`);
    (verzen[id] ||= []).push(k);
  }
}
for (const id of Object.keys(verzen)) verzen[id].sort((a, b) => volgorde(a) - volgorde(b));
const groepen = tax.groepen.map(g => ({ naam: g.naam, themas: g.themas.filter(t => verzen[t.id]?.length).map(t => ({ ...t, n: verzen[t.id].length })) }))
  .filter(g => g.themas.length);
writeFileSync('www/data/themas.json', JSON.stringify({ groepen, verzen }));
console.log(`Thema's geschreven: ${groepen.reduce((n, g) => n + g.themas.length, 0)} thema's, ${Object.keys(labels).length} gelabelde verzen.`);
