// Maakt de webversie (GitHub Pages) uit www/: kopieert de app naar een map en schrijft daar
// sw.js, een service worker die alle bestanden bewaart zodat de app ook zonder internet werkt.
// sw.js staat bewust niet in www/: de Android- en iOS-app hebben hem niet nodig.
// Gebruik: node scripts/build-web.mjs <doelmap> <versie>
import { cpSync, rmSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const [out = '_site', version = 'dev'] = process.argv.slice(2);
rmSync(out, { recursive: true, force: true });
cpSync('www', out, { recursive: true });
writeFileSync(join(out, 'version.js'), `window.APP_VERSION='${version}';\n`);

const files = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p); else files.push(relative(out, p).split('\\').join('/'));
  }
})(out);
for (const need of ['index.html', 'js/app.js', 'data/001.json', 'data/nl.json', 'data/themas.json']) {
  if (!files.includes(need)) { console.error(`FOUT: ${need} ontbreekt in de webversie`); process.exit(1); }
}

writeFileSync(join(out, 'sw.js'), `// Gegenereerd door scripts/build-web.mjs
const CACHE = 'tibyaan-${version}';
const FILES = ${JSON.stringify(['./', ...files.filter(f => f !== 'index.html')])};
self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
`);
console.log(`Webversie ${version}: ${files.length} bestanden in ${out}/`);
