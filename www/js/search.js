// Zoeken in alle verzen, volledig offline.
// Namen in hun Nederlandse of Bijbelse vorm worden ook gevonden onder de Arabische naam die de vertaling gebruikt.
const ALIASES = [
  ['isa', 'jezus', 'messias'], ['moesa', 'musa', 'mozes', 'moses'], ['ibraahiem', 'ibrahiem', 'ibrahim', 'abraham'],
  ['noeh', 'nuh', 'noach', 'noah'], ['yoesoef', 'yusuf', 'jozef', 'josef'], ['maryam', 'maria'],
  ['dawoed', 'dawud', 'david'], ['soeleiman', 'soelaymaan', 'sulayman', 'salomo', 'solomon'],
  ['haaroen', 'harun', 'aaron', 'aäron'], ['yacoeb', 'yaqub', 'jakob', 'jacob'], ['isaac', 'ishaq', 'izaak', 'isaak'],
  ['ismaël', 'ismael', 'ismaiel', 'ismail'], ['yoenoes', 'yunus', 'jona', 'jonas'], ['ayyoeb', 'ayyub', 'job'],
  ['zakariyyaa', 'zakariyya', 'zacharias'], ['yahya', 'johannes'], ['loet', 'lut', 'lot'], ['farao', 'firawn'],
  ['shaytaan', 'iblies', 'iblis', 'satan', 'duivel'], ['jibriël', 'jibriel', 'djibriel', 'djibril', 'jibril', 'gabriel', 'gabriël'],
  ['allah', 'god'], ['mohammed', 'mohamed', 'muhammad', 'mohammad'], ['thora', 'tora', 'tawrat'],
  ['indjiel', 'evangelie', 'indjil', 'injil'], ['koran', 'quran', "qur'an"], ['zakat', 'zakaat', 'armenbelasting'],
  ['paradijs', 'djanna', 'jannah'], ['hel', 'hellevuur', 'djahannam'], ['djinn', 'jinn'], ['ramadan', 'ramadan'],
];

// Per teken naar kleine letter zonder accent, zodat posities gelijk blijven voor het markeren.
const fold = s => [...s].map(ch => { if (ch.length > 1) return '  '; const b = ch.normalize('NFD')[0].toLowerCase(); return b.length === 1 ? b : ch; }).join('');
const STOP = new Set(['de', 'het', 'een', 'van', 'en', 'in', 'op', 'over', 'om', 'te', 'met', 'voor', 'aan', 'bij', 'uit', 'die', 'dat', 'is', 'zijn', 'alle', 'waar', 'wat', 'wie', 'hoe', 'gaat', 'staat', 'zegt']);
const SOFT = new Set(['profeet', 'profeten', 'boodschapper', 'soera', "soera's", 'vers', 'verzen', 'verhaal', 'stukken']);
export const foldText = s => fold(s);
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

let verses = null;
export async function loadIndex() {
  if (!verses) verses = fetch('data/nl.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(all => all.map(s => s.map(t => ({ t, f: fold(t) }))));
  return verses;
}

// "exacte zin" tussen aanhalingstekens; losse woorden moeten allemaal voorkomen.
export function parseQuery(q) {
  const terms = [];
  const rest = q.replace(/"([^"]+)"/g, (_, p) => { terms.push({ words: [fold(p.trim())], exact: true }); return ' '; });
  // Lidwoorden en voorzetsels tellen niet mee; aanduidingen als "profeet" vallen weg zodra er een ander zoekwoord is
  // ("profeet Isa" zoekt dus op Isa, want de vertaling noemt hem meestal zonder die aanduiding).
  let words = fold(rest).split(/[^a-z0-9']+/).filter(x => x.length > 1 && !STOP.has(x));
  if (words.some(x => !SOFT.has(x)) || terms.length) words = words.filter(x => !SOFT.has(x));
  for (const w of words) {
    const group = ALIASES.find(g => g.some(a => fold(a) === w));
    terms.push({ words: group ? group.map(fold) : [w], exact: false, whole: !!group || w.length <= 3 });
  }
  // Korte woorden en namen alleen als heel woord (anders vindt "hel" ook "helpen"); langere woorden ook als begin van een woord.
  return terms.map(t => ({ ...t, re: new RegExp('(?<![a-z0-9])(?:' + t.words.map(reEsc).join('|') + ')' + (t.whole ? "(?:'?s)?(?![a-z0-9])" : ''), 'g') }));
}

export async function search(q) {
  const terms = parseQuery(q);
  if (!terms.length) return { terms, hits: [] };
  const all = await loadIndex(), hits = [];
  all.forEach((s, i) => s.forEach((v, j) => {
    for (const t of terms) { t.re.lastIndex = 0; if (!t.re.test(v.f)) return; }
    hits.push({ q: i + 1, n: j + 1, v });
  }));
  return { terms, hits };
}

// Geeft [start, eind]-paren van alle treffers in een vers.
export function ranges(v, terms) {
  const r = [];
  for (const t of terms) { t.re.lastIndex = 0; let m; while ((m = t.re.exec(v.f))) { let e = m.index + m[0].length; while (e < v.f.length && /[a-z0-9]/.test(v.f[e])) e++; r.push([m.index, e]); } }
  r.sort((a, b) => a[0] - b[0]);
  const out = [];
  for (const x of r) { const l = out[out.length - 1]; if (l && x[0] <= l[1]) l[1] = Math.max(l[1], x[1]); else out.push([...x]); }
  return out;
}
