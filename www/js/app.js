import { SURAHS } from './surahs.js';
import { search, ranges, loadIndex, foldText } from './search.js';

// ── Hulpjes ──
const $ = (sel, root = document) => root.querySelector(sel);
const app = $('#app'), nav = $('#nav'), sheet = $('#sheet'), scrim = $('#scrim');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pad = q => String(q).padStart(3, '0');
const byQ = q => SURAHS[q - 1];
// Vertaaltekst tonen zoals hij is; voetnootverwijzingen als [1] worden klein en hoog gezet.
const nlHtml = t => esc(t).replace(/\[(\d+)\]/g, '<sup class="fnm">[$1]</sup>');
const fnHtml = a => (a.fn ? `<div class="fn">${esc(a.fn)}</div>` : '');
// Correcties van Tibyaan op de bronvertaling. De vertaling zelf blijft ongewijzigd; de correctie staat er los onder.
let corrections = {};
const corrHtml = (q, n, inBook) => { const c = corrections[`${q}:${n}`]; return c ? `<div class="corr"><span>Opmerking van Tibyaan bij ${inBook ? 'vers ' + n : 'deze vertaling'}</span>${esc(c.probleem)}<em>Volgens het Arabisch: ${esc(c.correctie)}</em></div>` : ''; };
const typeLabel = s => (s.also ? 'Mekkaans of Medinaans' : s.type === 'mekka' ? 'Mekkaans' : 'Medinaans');

const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};

const icon = {
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6.5C10.5 5 8 4.5 4 4.5v14c4 0 6.5.5 8 2 1.5-1.5 4-2 8-2v-14c-4 0-6.5.5-8 2z"/><path d="M12 6.5v14"/></svg>',
  mark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 4h11v16.5L12 16.5l-5.5 4z"/></svg>',
  markOn: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M6.5 4h11v16.5L12 16.5l-5.5 4z"/></svg>',
  more: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"/></svg>',
  grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="4" y="4" width="7" height="7" rx="1.500"/><rect x="13" y="4" width="7" height="7" rx="1.500"/><rect x="4" y="13" width="7" height="7" rx="1.500"/><rect x="13" y="13" width="7" height="7" rx="1.500"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
  heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.500 15.4 12 20 12 20z"/></svg>',
  heartOn: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.500 15.4 12 20 12 20z"/></svg>',
  text: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3.500 18.500L8.500 5.500l5 13M5.300 14h6.400M15.500 18.500l3-8 3 8M16.400 16h4.200"/></svg>',
  copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="8.500" y="8.500" width="11" height="11" rx="2"/><path d="M15.500 5.500v-1a1 1 0 0 0-1-1h-9a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h1"/></svg>',
};

// ── Staat ──
const state = {
  favs: new Set(store.get('qfavs', [])),
  marks: store.get('marks', []),          // [{q, n, t}]
  last: store.get('last', null),          // {q, n}
  theme: (() => { try { return localStorage.getItem('theme') || 'auto'; } catch { return 'auto'; } })(),
  sizeNl: store.get('sizeNl', 1.06),
  sizeAr: store.get('sizeAr', 1.75),
  arabic: store.get('showArabic', true),
  mode: store.get('mode', 'boek'),        // boek | vers | uitleg
  level: store.get('level', 'orig'),      // orig | 15 | 9
  order: store.get('order', 'quran'),     // quran | chrono
  filter: 'all',
  query: '',
  homeScroll: 0,
  searchQ: '',
  searchScroll: 0,
};
const SIZE = { nl: { min: 0.9, max: 1.54, step: 0.08, def: 1.06 }, ar: { min: 1.3, max: 2.65, step: 0.15, def: 1.75 } };
const cache = {};

// ── Leesniveaus ──
// Origineel is de vertaling zelf. De andere niveaus zijn hertellingen en staan per soera in data/niveaus/NNN.json;
// data/niveaus/index.json zegt voor welke soera's een niveau beschikbaar is.
// Roman is geen hertelling: de verzen blijven de originele vertaling, met verbindende tekst van Tibyaan ertussen
// ({ intro, bruggen: { versnummer: tekst } }).
const LEVELS = [{ id: 'orig', label: 'Origineel' }, { id: 'roman', label: 'Roman' }, { id: '15', label: '15 jaar' }, { id: '9', label: '9 jaar' }];
let levelIndex = {};
const levelCache = {};
const hasLevel = (q, lvl = state.level) => lvl !== 'orig' && (levelIndex[lvl] || []).includes(q);
const levelLabel = (lvl = state.level) => LEVELS.find(l => l.id === lvl)?.label || '';
async function loadLevels(q) {
  if (!LEVELS.some(l => hasLevel(q, l.id))) return null;
  if (!levelCache[q]) levelCache[q] = fetch(`data/niveaus/${pad(q)}.json`).then(r => (r.ok ? r.json() : null)).catch(() => null);
  return levelCache[q];
}

function applyDisplay() {
  const r = document.documentElement;
  if (state.theme === 'auto') delete r.dataset.theme; else r.dataset.theme = state.theme;
  r.style.setProperty('--fs-nl', state.sizeNl + 'rem');
  r.style.setProperty('--fs-ar', state.sizeAr + 'rem');
  document.body.classList.toggle('no-arabic', !state.arabic);
}

async function loadSurah(q) {
  if (!cache[q]) cache[q] = fetch(`data/${pad(q)}.json`).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
  return cache[q];
}

// ── Navigatie ──
const TABS = [
  { id: '', label: 'Lezen', icon: icon.book },
  { id: 'zoek', label: 'Zoeken', icon: icon.search },
  { id: 'themas', label: "Thema's", icon: icon.grid },
  { id: 'bewaard', label: 'Bewaard', icon: icon.mark },
  { id: 'meer', label: 'Instellingen', icon: icon.more },
];
function renderNav(active) {
  nav.innerHTML = TABS.map(t => `<button class="${t.id === active ? 'on' : ''}" data-go="#/${t.id}">${t.icon}<span>${t.label}</span></button>`).join('');
}
function go(hash) { if (location.hash === hash) route(); else location.hash = hash; }

let cleanup = null;
function route() {
  if (cleanup) { cleanup(); cleanup = null; }
  closeSheet();
  const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  const [a, b, c] = parts;
  document.body.classList.toggle('reading', a === 's' || a === 'over' || a === 'bronnen' || a === 'thema' || a === 'weetjes');
  if (a === 's' && byQ(+b)) return viewSurah(+b, c ? +c : null);
  if (a === 'zoek') return viewSearch();
  if (a === 'themas') return viewThemes();
  if (a === 'thema') return viewTheme(b);
  if (a === 'bewaard') return viewSaved();
  if (a === 'meer') return viewSettings();
  if (a === 'over') return viewAbout();
  if (a === 'bronnen') return viewSources();
  if (a === 'weetjes') return viewFacts();
  viewHome();
}

// ── Weetjes ──
// data/weetjes.json: [{ kop, tekst, knop, go | zoek | volgorde }]. Alleen feiten die in de tekst zelf te tellen zijn;
// scripts/check-data.mjs telt de getallen na.
let facts = [];
function factCard(i, home) {
  const f = facts[i];
  return `<div class="fact ${home ? 'home' : ''}" data-act="fact" data-i="${i}" role="button" tabindex="0">
    <div class="k">${home ? 'Wist je dat' : esc(f.kop)}</div><div class="t">${esc(f.tekst)}</div>
    <div class="go"><span>${esc(f.knop)}</span>${home ? '<button class="lnk" data-go="#/weetjes">Alle weetjes</button>' : icon.next}</div></div>`;
}
function viewFacts() {
  renderNav(null);
  app.innerHTML = `<div class="topbar"><button class="icon-btn" data-act="back" aria-label="Terug">${icon.back}</button>
      <div class="t"><b>Weetjes</b><span>Geteld in de tekst van de Koran zelf</span></div></div>
    <div class="facts">${facts.map((f, i) => factCard(i)).join('')}</div>
    <p class="hint">De getallen zijn geteld in de Arabische tekst in deze app. Er staan geen overleveringen of uitleg in.</p>`;
  window.scrollTo(0, 0);
}

// ── Start: lijst met soera's ──
// De gekozen volgorde (Koran of openbaring); ook 'vorige' en 'volgende' in een soera volgen die.
const inOrder = items => (state.order === 'chrono' ? [...items].sort((x, y) => x.c - y.c) : items);
function listItems() {
  const q = state.query.trim().toLowerCase();
  let items = SURAHS.filter(s => state.filter === 'all' || s.type === state.filter || s.also === state.filter);
  if (q) items = items.filter(s => s.name.toLowerCase().replace(/[^a-z0-9 ]/g, '').includes(q.replace(/[^a-z0-9 ]/g, '')) && q.replace(/[^a-z0-9 ]/g, '') !== ''
    || s.meaning.toLowerCase().includes(q) || s.ar.includes(state.query.trim()) || String(s.q) === q);
  return inOrder(items);
}
function surahRow(s, n) {
  const fav = state.favs.has(s.q);
  return `<div class="item" data-go="#/s/${s.q}" role="button" tabindex="0">
    <span class="num">${n}</span>
    <span class="grow"><span class="name">${esc(s.name)}</span>
      <span class="meta"><span class="cut"><i class="dot ${s.type}"></i>${s.also ? `<i class="dot ${s.also}"></i>` : ''}${esc(s.meaning)}</span><span class="keep">&nbsp;· ${s.ayahs} verzen</span></span></span>
    <span class="ar" lang="ar">${s.ar}</span>
    <button class="icon-btn ${fav ? 'on' : ''}" data-act="fav" data-q="${s.q}" aria-label="Favoriet">${fav ? icon.heartOn : icon.heart}</button>
  </div>`;
}
function renderList() {
  const items = listItems(), host = $('#list');
  if (!host) return;
  if (!items.length) { host.innerHTML = `<div class="empty"><b>Geen soera gevonden</b>Zoek op naam, betekenis of nummer.</div>`; return; }
  let html = '', group = null;
  const flush = () => { if (html.endsWith('>') && group !== null) html += '</div>'; };
  for (const s of items) {
    const g = state.order === 'chrono' ? s.period : null;
    if (g !== group || !html) {
      if (html) html += '</div>';
      if (g) html += `<div class="group">${esc(g)}</div>`;
      html += '<div class="list">';
      group = g;
    }
    html += surahRow(s, state.order === 'chrono' ? s.c : s.q);
  }
  host.innerHTML = html + '</div>';
}
function viewHome() {
  renderNav('');
  const l = state.last && byQ(state.last.q);
  const chip = (on, act, val, label) => `<button class="chip ${on ? 'on' : ''}" data-act="${act}" data-val="${val}">${label}</button>`;
  app.innerHTML = `
    <header class="page-head"><div class="brand"><img src="logo.svg" alt="">
      <div><h1>Tibyaan</h1><p class="sub">De Koran in het Nederlands</p></div></div></header>
    ${l ? `<button class="continue" data-go="#/s/${l.q}/${state.last.n}">
        <span class="grow"><span class="lbl">Verder lezen</span><div class="ttl">${esc(l.name)}</div>
        <div class="meta">Vers ${state.last.n} van ${l.ayahs}</div>
        <div class="bar"><i style="width:${Math.round(state.last.n / l.ayahs * 100)}%"></i></div></span>${icon.next}</button>` : ''}
    ${facts.length ? factCard(Math.floor(Date.now() / 864e5) % facts.length, true) : ''}
    <div class="tools">
      <label class="search">${icon.search}<input id="q" type="search" inputmode="search" autocomplete="off" placeholder="Zoek een soera" value="${esc(state.query)}" aria-label="Zoek een soera"></label>
      <div class="row">
        ${chip(state.order === 'quran', 'order', 'quran', 'Koranvolgorde')}${chip(state.order === 'chrono', 'order', 'chrono', 'Openbaringsvolgorde')}
        <span class="sep"></span>
        ${chip(state.filter === 'all', 'filter', 'all', 'Alle')}${chip(state.filter === 'mekka', 'filter', 'mekka', 'Mekkaans')}${chip(state.filter === 'medina', 'filter', 'medina', 'Medinaans')}
      </div>
    </div>
    <div id="list"></div>`;
  renderList();
  $('#q').addEventListener('input', e => { state.query = e.target.value; renderList(); });
  window.scrollTo(0, state.homeScroll);
  cleanup = () => { state.homeScroll = window.scrollY; };
}

// ── Lezer ──
function paragraphs(ayahs, text = a => a.nl) {
  // Verzen aaneenrijgen tot alinea's: een nieuwe alinea na een zinseinde, zodra er genoeg tekst staat.
  const out = []; let cur = [], len = 0;
  for (const a of ayahs) {
    const t = text(a);
    cur.push(a); len += t.length;
    if (len > 420 && /[.!?…]['’”"]?$/.test(t.trim())) { out.push(cur); cur = []; len = 0; }
  }
  if (cur.length) out.push(cur);
  return out;
}
const UITLEG = [['context', 'Context'], ['situatie', 'Situatie'], ['boodschap', 'Boodschap'], ['moderne_les', 'Les voor vandaag']];

function surahBody(d, s, lv) {
  const marked = new Set(state.marks.filter(m => m.q === s.q).map(m => m.n));
  const retold = state.level !== 'orig' && lv && Array.isArray(lv[state.level]) ? lv[state.level] : null;
  const roman = state.level === 'roman' && lv && lv.roman ? lv.roman : null;
  const bridge = n => (roman && roman.bruggen[n] ? `<div class="bridge">${esc(roman.bruggen[n])}</div>` : '');
  const intro = roman ? `<div class="bridge">${esc(roman.intro)}</div>` : '';
  const note = state.level === 'orig' ? '' : roman
    ? `<div class="lvl-note"><b>Roman</b>De originele vertaling, met verbindende tekst ertussen. De schuingedrukte stukken zijn toegevoegd door Tibyaan en horen niet bij de Koran.</div>`
    : state.level === 'roman' ? `<div class="lvl-note"><b>Nog geen verbindende tekst</b>Voor deze soera lees je de originele vertaling.</div>`
    : retold
    ? `<div class="lvl-note"><b>Hertelling · ${levelLabel()}</b>Eenvoudiger naverteld, geen vertaling. ${state.mode === 'vers' ? 'De hertelling staat onder elk vers.' : 'Tik op een vers voor de originele vertaling en het Arabisch.'}</div>`
    : `<div class="lvl-note"><b>Nog geen hertelling voor ${levelLabel()}</b>Voor deze soera lees je de originele vertaling.</div>`;
  if (state.mode === 'uitleg') {
    // Bij 15 jaar en 9 jaar een eenvoudiger geschreven uitleg, als die er voor deze soera is (niveaus/NNN.json: uitleg).
    const simple = lv?.uitleg?.[state.level];
    const u = simple || d.uitleg || {};
    return `<div class="uitleg">${simple ? `<div class="lvl-note"><b>Uitleg · ${levelLabel()}</b>Dezelfde uitleg, eenvoudiger geschreven.</div>` : ''}${UITLEG.filter(([k]) => u[k]).map(([k, t]) => `<div class="card"><h3>${t}</h3><p>${esc(u[k])}</p></div>`).join('')
      || '<div class="empty">Bij deze soera is nog geen uitleg beschikbaar.</div>'}</div>`;
  }
  if (state.mode === 'vers') {
    return `${note}<div class="verses">${intro}${d.ayahs.map(a => `${bridge(a.n)}<article class="verse" id="v${a.n}" data-n="${a.n}">
      <div class="vh"><span class="vn">${s.q}:${a.n}</span>
        <button class="icon-btn ${marked.has(a.n) ? 'on' : ''}" data-act="mark" data-n="${a.n}" aria-label="Vers bewaren">${marked.has(a.n) ? icon.heartOn : icon.heart}</button></div>
      <div class="a" lang="ar">${a.ar}</div><div class="n">${nlHtml(a.nl)}</div>${fnHtml(a)}${corrHtml(s.q, a.n)}
      ${retold ? `<div class="retell"><span>Hertelling · ${levelLabel()}</span>${esc(retold[a.n - 1])}</div>` : ''}</article>`).join('')}</div>`;
  }
  const text = a => (retold ? retold[a.n - 1] : a.nl);
  // In de roman begint bij elke overgang een nieuw stuk; daarbinnen lopen de verzen door in alinea's.
  const parts = [[]];
  for (const a of d.ayahs) { if (roman && roman.bruggen[a.n] && parts[parts.length - 1].length) parts.push([]); parts[parts.length - 1].push(a); }
  const span = a => `<span class="v${marked.has(a.n) ? ' liked' : ''}" id="v${a.n}" data-n="${a.n}" data-act="verse"><sup>${a.n}</sup>${retold ? esc(text(a)) : nlHtml(a.nl) + (corrections[`${s.q}:${a.n}`] ? '<sup class="fnm">※</sup>' : '')}</span>`;
  // Een opmerking van Tibyaan staat direct onder het vers waar ze bij hoort; de alinea loopt daarna verder.
  const para = list => paragraphs(list, text).map(p => {
    let out = '', run = [];
    const flush = () => { if (run.length) out += `<p>${run.join(' ')}</p>`; run = []; };
    for (const a of p) { run.push(span(a)); const c = retold ? '' : corrHtml(s.q, a.n, true); if (c) { flush(); out += c; } }
    flush(); return out;
  }).join('');
  return `${note}<div class="book">${intro}${parts.map(list => bridge(list[0].n) + para(list)).join('')}</div>`;
}

async function viewSurah(q, verse) {
  const s = byQ(q);
  renderNav(null);
  const seq = inOrder(SURAHS), at = seq.indexOf(s), prev = seq[at - 1], next = seq[at + 1];
  const seg = (m, label) => `<button class="${state.mode === m ? 'on' : ''}" data-act="mode" data-val="${m}">${label}</button>`;
  app.innerHTML = `
    <div class="topbar">
      <button class="icon-btn" data-act="back" aria-label="Terug">${icon.back}</button>
      <div class="t"><b>${esc(s.name)}</b><span>${esc(s.meaning)}</span></div>
      <button class="icon-btn" data-act="display" aria-label="Weergave">${icon.text}</button>
      <button class="icon-btn ${state.favs.has(q) ? 'on' : ''}" data-act="fav" data-q="${q}" aria-label="Favoriet">${state.favs.has(q) ? icon.heartOn : icon.heart}</button>
    </div>
    <div class="progress"><i id="prog"></i></div>
    <div class="seg">${seg('boek', 'Leesboek')}${seg('vers', 'Vers voor vers')}${seg('uitleg', 'Uitleg')}</div>
    <header class="s-head">
      <div class="ar" lang="ar">${s.ar}</div><h1>${esc(s.name)}</h1><div class="mean">${esc(s.meaning)}</div>
      <div class="meta">Soera ${s.q} · ${typeLabel(s)} · ${s.ayahs} verzen</div>
      <p class="desc" id="desc"></p><div class="orn"></div>
    </header>
    <div id="body"><div class="empty">Laden…</div></div>
    <div class="pager">
      ${prev ? `<button data-go="#/s/${prev.q}"><small>Vorige</small><b>${esc(prev.name)}</b></button>` : '<span></span>'}
      ${next ? `<button data-go="#/s/${next.q}"><small>Volgende</small><b>${esc(next.name)}</b></button>` : '<span></span>'}
    </div>`;
  window.scrollTo(0, 0);

  let d;
  try { d = await loadSurah(q); } catch { $('#body').innerHTML = '<div class="empty"><b>Kon de soera niet laden</b>Probeer het opnieuw.</div>'; return; }
  if (!location.hash.startsWith(`#/s/${q}`)) return;   // intussen weggenavigeerd
  const lv = await loadLevels(q);
  if (!location.hash.startsWith(`#/s/${q}`)) return;
  $('#desc').textContent = d.desc || '';
  current = { q, s, d, lv };
  drawBody(verse);

  let ticking = false;
  const onScroll = () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const max = document.documentElement.scrollHeight - innerHeight;
      $('#prog').style.width = (max > 0 ? Math.min(100, scrollY / max * 100) : 0) + '%';
      if (state.mode === 'uitleg') return;
      const els = app.querySelectorAll('[data-n]');
      let n = 1;
      for (const el of els) { if (el.getBoundingClientRect().bottom > 70) { n = +el.dataset.n; break; } }
      if (!state.last || state.last.q !== q || state.last.n !== n) { state.last = { q, n }; store.set('last', state.last); }
    });
  };
  addEventListener('scroll', onScroll, { passive: true });
  cleanup = () => { removeEventListener('scroll', onScroll); current = null; };
  onScroll();
}
let current = null;
function drawBody(verse) {
  if (!current) return;
  $('#body').innerHTML = surahBody(current.d, current.s, current.lv);
  app.querySelectorAll('.seg button').forEach(b => b.classList.toggle('on', b.dataset.val === state.mode));
  if (verse && verse > 1) {
    const el = $('#v' + verse);
    if (el) requestAnimationFrame(() => window.scrollTo(0, el.getBoundingClientRect().top + scrollY - 76));
  }
}
function topVerse() {
  for (const el of app.querySelectorAll('[data-n]')) if (el.getBoundingClientRect().bottom > 70) return +el.dataset.n;
  return null;
}

// ── Zoeken in alle verzen ──
const SUGGEST = ['Isa', 'Moesa en Farao', 'Maryam', 'Mohammed', 'geduld', 'ouders', 'vasten', 'wezen', '"rechte pad"'];
function mark(v, terms) {
  let out = '', pos = 0;
  for (const [a, b] of ranges(v, terms)) { out += esc(v.t.slice(pos, a)) + '<mark>' + esc(v.t.slice(a, b)) + '</mark>'; pos = b; }
  return out + esc(v.t.slice(pos));
}
let searchRun = 0;
async function runSearch(limit = 60) {
  const host = $('#results'); if (!host) return;
  const q = state.searchQ.trim(), run = ++searchRun;
  if (q.length < 2) {
    host.innerHTML = `<div class="group">Probeer bijvoorbeeld</div><div class="row" style="padding:0 20px;flex-wrap:wrap">${SUGGEST.map(x => `<button class="chip" data-act="suggest" data-val="${esc(x)}">${esc(x)}</button>`).join('')}</div>
      <p class="hint">Zoek op een of meer woorden; alle woorden moeten in het vers staan. Zet een exacte zin tussen dubbele aanhalingstekens. Namen als Jezus, Mozes of Abraham vinden ook Isa, Moesa en Ibraahiem.</p>`;
    return;
  }
  let res;
  try { res = await search(q); } catch { host.innerHTML = '<div class="empty"><b>Zoeken lukt nu niet</b>De zoekindex kon niet worden geladen.</div>'; return; }
  if (run !== searchRun) return;
  const { hits, terms } = res;
  if (!hits.length) { host.innerHTML = themeChips(terms) + `<div class="empty"><b>Niets gevonden</b>Geen vers bevat ${terms.length > 1 ? 'al deze woorden' : 'dit woord'}. Probeer een ander woord of minder woorden.</div>`; return; }
  const surahs = new Set(hits.map(h => h.q)).size;
  host.innerHTML = themeChips(terms) + `<div class="group">${hits.length} ${hits.length === 1 ? 'vers' : 'verzen'} in ${surahs} ${surahs === 1 ? 'soera' : "soera's"}</div>
    <div class="list">${hits.slice(0, limit).map(h => `<div class="item hit" data-go="#/s/${h.q}/${h.n}" role="button" tabindex="0"><span class="grow">
      <span class="ref">${esc(byQ(h.q).name)} ${h.q}:${h.n}</span><span class="snip">${mark(h.v, terms)}</span></span></div>`).join('')}</div>
    ${hits.length > limit ? `<button class="btn more" data-act="more" data-val="${limit + 200}">Toon meer (${hits.length - limit})</button>` : ''}`;
}
function viewSearch() {
  renderNav('zoek');
  app.innerHTML = `<header class="page-head"><h1>Zoeken</h1><p>In alle 6.236 verzen</p></header>
    <div class="tools"><label class="search">${icon.search}<input id="sq" type="search" inputmode="search" autocomplete="off" placeholder="Zoek in de vertaling" value="${esc(state.searchQ)}" aria-label="Zoek in de vertaling"></label></div>
    <div id="results"></div>`;
  let timer;
  $('#sq').addEventListener('input', e => { state.searchQ = e.target.value; state.searchScroll = 0; clearTimeout(timer); timer = setTimeout(() => runSearch(), 180); });
  runSearch().then(() => window.scrollTo(0, state.searchScroll));
  cleanup = () => { state.searchScroll = window.scrollY; };
}

// ── Thema's ──
// data/themas.json: { groepen: [{ naam, themas: [{ id, naam, n }] }], verzen: { id: ["2:255", ...] } }
let themes = { groepen: [], verzen: {} };
const themeById = id => themes.groepen.flatMap(g => g.themas).find(t => t.id === id);
// Thema's waarvan de naam een zoekwoord bevat (of een naamvariant ervan, zoals Mozes voor Moesa).
function themeChips(terms) {
  const words = new Set(terms.filter(t => !t.exact).flatMap(t => t.words));
  if (!words.size) return '';
  const found = themes.groepen.flatMap(g => g.themas).filter(t => foldText(t.naam + ' ' + t.id).split(/[^a-z0-9]+/).some(w => w.length > 2 && words.has(w)));
  if (!found.length) return '';
  return `<div class="group">Thema's</div><div class="row" style="padding:0 20px;flex-wrap:wrap">${found.slice(0, 6).map(t =>
    `<button class="chip theme" data-go="#/thema/${t.id}">${esc(t.naam)} · ${t.n}</button>`).join('')}</div>`;
}
function viewThemes() {
  renderNav('themas');
  const row = t => `<div class="item" data-go="#/thema/${t.id}" role="button" tabindex="0"><span class="grow"><span class="name">${esc(t.naam)}</span></span>
        <span class="count">${t.n}</span>${icon.next}</div>`;
  const list = () => {
    const words = foldText(state.themeQ || '').split(/[^a-z0-9]+/).filter(Boolean);
    const hit = t => { const name = foldText(t.naam); return words.every(w => name.includes(w)); };
    const groups = themes.groepen.map(g => ({ naam: g.naam, themas: g.themas.filter(hit) })).filter(g => g.themas.length);
    return groups.length ? groups.map(g => `<div class="group">${esc(g.naam)}</div><div class="list">${g.themas.map(row).join('')}</div>`).join('')
      : `<div class="empty"><b>Geen thema gevonden</b>Probeer een ander woord, of zoek in alle verzen onder Zoeken.</div>`;
  };
  app.innerHTML = `<header class="page-head"><h1>Thema's</h1><p>Verzen per onderwerp</p></header>
    ${themes.groepen.length ? `<div class="tools"><label class="search">${icon.search}<input id="tq" type="search" inputmode="search" autocomplete="off" placeholder="Zoek een thema" value="${esc(state.themeQ || '')}" aria-label="Zoek een thema"></label></div>
    <div id="tlist">${list()}</div>`
      : '<div class="empty"><b>Nog geen thema\'s</b>De thema-indeling kon niet worden geladen.</div>'}
    <p class="hint">Een vers staat bij een thema als de tekst van het vers er zelf uitdrukkelijk over gaat. De indeling is met AI gemaakt en niet door een geleerde gecontroleerd.</p>`;
  $('#tq')?.addEventListener('input', e => { state.themeQ = e.target.value; state.themeScroll = 0; $('#tlist').innerHTML = list(); });
  window.scrollTo(0, state.themeScroll || 0);
  cleanup = () => { state.themeScroll = window.scrollY; };
}
async function viewTheme(id, limit = 80) {
  const t = themeById(id);
  renderNav(null);
  if (!t) return go('#/themas');
  const keys = themes.verzen[id] || [];
  app.innerHTML = `<div class="topbar"><button class="icon-btn" data-act="back" aria-label="Terug">${icon.back}</button>
      <div class="t"><b>${esc(t.naam)}</b><span>${keys.length} verzen in ${new Set(keys.map(k => k.split(':')[0])).size} soera's</span></div></div>
    <div id="results"><div class="empty">Laden…</div></div>`;
  window.scrollTo(0, 0);
  let all;
  try { all = await loadIndex(); } catch { $('#results').innerHTML = '<div class="empty"><b>Kon de verzen niet laden</b></div>'; return; }
  if (!location.hash.startsWith(`#/thema/${id}`)) return;
  const draw = n => {
    let html = '', cur = 0;
    for (const k of keys.slice(0, n)) {
      const [q, v] = k.split(':').map(Number);
      if (q !== cur) { if (cur) html += '</div>'; html += `<div class="group">${esc(byQ(q).name)}</div><div class="list">`; cur = q; }
      html += `<div class="item hit" data-go="#/s/${q}/${v}" role="button" tabindex="0"><span class="grow"><span class="ref">${q}:${v}</span><span class="snip">${nlHtml(all[q - 1][v - 1].t)}</span></span></div>`;
    }
    $('#results').innerHTML = html + '</div>' + (keys.length > n ? `<button class="btn more" id="more">Toon meer (${keys.length - n})</button>` : '');
    $('#more')?.addEventListener('click', () => draw(n + 200));
  };
  draw(limit);
}

// ── Bladwijzers en favorieten ──
function toggleFav(q) {
  state.favs.has(q) ? state.favs.delete(q) : state.favs.add(q);
  store.set('qfavs', [...state.favs]);
}
function isMarked(q, n) { return state.marks.some(m => m.q === q && m.n === n); }
function toggleMark(q, n, text) {
  if (isMarked(q, n)) state.marks = state.marks.filter(m => !(m.q === q && m.n === n));
  else state.marks.unshift({ q, n, t: text.length > 110 ? text.slice(0, 108).trimEnd() + '…' : text });
  store.set('marks', state.marks);
}

function viewSaved() {
  renderNav('bewaard');
  const favs = [...state.favs].sort((a, b) => a - b).map(byQ).filter(Boolean);
  app.innerHTML = `<header class="page-head"><h1>Bewaard</h1><p>Je bewaarde verzen en favoriete soera's</p></header>
    ${!favs.length && !state.marks.length ? `<div class="empty"><b>Nog niets bewaard</b>Tik op het hartje bij een soera, of tik in het leesboek op een vers en kies Bewaar vers.</div>` : ''}
    ${state.marks.length ? `<div class="group">Bewaarde verzen</div><div class="list">${state.marks.map(m => `
      <div class="item" data-go="#/s/${m.q}/${m.n}" role="button" tabindex="0"><span class="grow">
        <span class="name">${esc(byQ(m.q).name)} ${m.q}:${m.n}</span><span class="meta"><span class="cut">${esc(m.t)}</span></span></span>
        <button class="icon-btn on" data-act="unmark" data-q="${m.q}" data-n="${m.n}" aria-label="Niet meer bewaren">${icon.heartOn}</button></div>`).join('')}</div>` : ''}
    ${favs.length ? `<div class="group">Favoriete soera's</div><div class="list">${favs.map(s => surahRow(s, s.q)).join('')}</div>` : ''}`;
  window.scrollTo(0, 0);
}

// ── Instellingen ──
const pct = (v, k) => Math.round(v / SIZE[k].def * 100) + '%';
function displayControls() {
  const th = (id, label) => `<button class="t-${id} ${state.theme === id ? 'on' : ''}" data-act="theme" data-val="${id}">${label}</button>`;
  const step = (k, label, sub) => { const v = k === 'nl' ? state.sizeNl : state.sizeAr, c = SIZE[k];
    return `<div class="set"><span class="grow">${label}<small>${sub}</small></span><span class="stepper">
      <button data-act="size" data-k="${k}" data-d="-1" ${v <= c.min + 0.001 ? 'disabled' : ''} aria-label="Kleiner">−</button><span>${pct(v, k)}</span>
      <button data-act="size" data-k="${k}" data-d="1" ${v >= c.max - 0.001 ? 'disabled' : ''} aria-label="Groter">+</button></span></div>`; };
  const avail = SURAHS.filter(x => LEVELS.some(l => hasLevel(x.q, l.id)));
  const lvl = !avail.length ? '' : `<div class="set"><span class="grow">Leesniveau<small>Origineel is de vertaling. Roman voegt verbindende tekst toe. 15 jaar en 9 jaar zijn hertellingen in eenvoudiger Nederlands.</small></span></div>
    <div class="themes levels">${LEVELS.filter(l => l.id === 'orig' || (levelIndex[l.id] || []).length).map(l => `<button class="${state.level === l.id ? 'on' : ''}" data-act="level" data-val="${l.id}">${l.label}</button>`).join('')}</div>
    ${LEVELS.filter(l => l.id !== 'orig').map(l => { const have = SURAHS.filter(x => hasLevel(x.q, l.id));
      return have.length && have.length < 114 ? `<p class="lvl-avail">${l.label}: nu voor ${have.length <= 6 ? have.map(x => `<a data-go="#/s/${x.q}">${esc(x.name)}</a>`).join(', ') : have.length + " van de 114 soera's"}.</p>` : ''; }).join('')}`;
  return `${lvl}<div class="set"><span class="grow">Thema</span></div>
    <div class="themes">${th('auto', 'Auto')}${th('light', 'Licht')}${th('sepia', 'Sepia')}${th('dark', 'Donker')}</div>
    ${step('nl', 'Nederlandse tekst', 'Lettergrootte')}${step('ar', 'Arabische tekst', 'Lettergrootte')}
    <button class="set" data-act="arabic"><span class="grow">Arabisch tonen<small>In de weergave vers voor vers</small></span><span class="switch ${state.arabic ? 'on' : ''}"></span></button>`;
}
function viewSettings() {
  renderNav('meer');
  app.innerHTML = `<header class="page-head"><h1>Instellingen</h1></header>
    <div class="group">Weergave</div>
    <div class="set-group" id="display">${displayControls()}</div>
    <div class="set-group"><div class="preview" style="margin-top:16px">
      <div class="a" lang="ar" ${state.arabic ? '' : 'hidden'}>بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ</div>
      <div class="n">In de naam van Allah, de Barmhartige, de Genadevolle.</div></div></div>
    <div class="group">Over de app</div>
    <div class="set-group">
      <button class="set" data-go="#/over"><span class="grow">Over Tibyaan NL</span>${icon.next}</button>
      <button class="set" data-go="#/bronnen"><span class="grow">Bronnen en verantwoording</span>${icon.next}</button>
    </div>
    <p class="empty" style="padding:8px">Versie ${esc(window.APP_VERSION || 'dev')}</p>`;
  window.scrollTo(0, 0);
}
function refreshDisplay() {
  applyDisplay();
  if ($('#display')) viewSettings();
  if (sheet.dataset.kind === 'display') sheet.querySelector('#sheet-display').innerHTML = displayControls();
  if (current) drawBody(topVerse());
}
function subPage(title, html) {
  renderNav(null);
  app.innerHTML = `<div class="topbar"><button class="icon-btn" data-act="back" aria-label="Terug">${icon.back}</button><div class="t"><b>${title}</b></div></div><div class="prose">${html}</div>`;
  window.scrollTo(0, 0);
}
function viewAbout() {
  subPage('Over Tibyaan NL', `
    <h3>De app</h3><p>Tibyaan NL is een Koran-app in het Nederlands die volledig offline werkt: alle 114 soera's met de Arabische tekst, een Nederlandse vertaling en uitleg per soera. In het leesboek lees je de vertaling als doorlopende tekst, zoals een boek.</p>
    <h3>Makers</h3><p>Tahir &amp; Sofiyaan Malik<br><a href="mailto:info@tibyaan.nl">info@tibyaan.nl</a></p>
    <h3>Over de vertaling</h3><p>De Nederlandse vertaling is die van het Dutch Islamic Center, ontwikkeld onder toezicht van het Rowwad Translation Center en gepubliceerd op QuranEnc.com. De tekst is ongewijzigd overgenomen, inclusief voetnoten.</p>
    <h3>Over de uitleg</h3><p>De korte beschrijving en de uitleg per soera zijn geschreven met behulp van AI (Claude, van Anthropic) op basis van klassieke bronnen. Ze zijn niet door een geleerde gecontroleerd.</p>
    <p class="note">Zie je een fout? Laat het ons weten, dan verbeteren we het of geven we het door aan de bron.</p>
    <h3>Versie</h3><p>${esc(window.APP_VERSION || 'dev')}</p>`);
}
async function viewSources() {
  let v = {};
  try { v = await (await fetch('data/vertaling.json')).json(); } catch {}
  if (!location.hash.startsWith('#/bronnen')) return;
  subPage('Bronnen en verantwoording', `
    <h3>Nederlandse vertaling</h3><ul><li>${esc(v.title || 'Dutch Translation - Rowwad Translation Center')}${v.version ? `, versie ${esc(v.version)}` : ''}${v.updated ? ` (${esc(v.updated)})` : ''}</li>
      <li>Uitgegeven door het Dutch Islamic Center, ontwikkeld onder toezicht van het Rowwad Translation Center</li>
      <li>Bron: QuranEnc.com. De tekst en de voetnoten zijn ongewijzigd overgenomen.</li></ul>
    <h3>Arabische tekst</h3><ul><li>Uthmani-tekst van de Noble Qur'an Encyclopedia (QuranEnc.com), via het quran-json-project (CC BY-SA 4.0)</li></ul>
    <h3>Uitleg per soera</h3><ul><li>Geschreven met behulp van AI (Claude, Anthropic), op basis van: Ibn Kathir — <i>Tafsir al-Qur'an al-Azim</i>; Al-Tabari — <i>Jami' al-Bayan</i>; Al-Qurtubi — <i>Al-Jami' li-Ahkam al-Qur'an</i></li></ul>
    <h3>Chronologische volgorde</h3><ul><li>Nöldeke &amp; Schwally — <i>Geschichte des Qorans</i></li><li>Klassieke geleerdentraditie</li></ul>
    <h3>Lettertypen</h3><ul><li>Scheherazade New (SIL), Literata en Inter — SIL Open Font License</li></ul>`);
}

// ── Paneel ──
function openSheet(kind, html) { sheet.dataset.kind = kind; sheet.innerHTML = `<div class="grip"></div>${html}`; sheet.classList.add('open'); scrim.classList.add('open'); }
function closeSheet() {
  sheet.classList.remove('open'); scrim.classList.remove('open'); delete sheet.dataset.kind;
  app.querySelectorAll('.sel').forEach(e => e.classList.remove('sel'));
}
function verseSheet(n) {
  if (!current) return;
  const a = current.d.ayahs[n - 1], q = current.q, on = isMarked(q, n);
  app.querySelectorAll('.sel').forEach(e => e.classList.remove('sel'));
  $('#v' + n)?.classList.add('sel');
  openSheet('verse', `<div class="ref">${esc(current.s.name)} ${q}:${n}</div>
    <div class="a" lang="ar">${a.ar}</div>
    ${hasLevel(q) && current.lv ? '<div class="lbl">Originele vertaling</div>' : ''}<div class="n">${nlHtml(a.nl)}</div>${fnHtml(a)}${corrHtml(q, n)}
    <div class="actions">
      <button class="btn ${on ? '' : 'primary'}" data-act="mark" data-n="${n}">${on ? icon.heartOn : icon.heart}${on ? 'Bewaard' : 'Bewaar vers'}</button>
      <button class="btn" data-act="copy" data-n="${n}">${icon.copy}Kopieer</button></div>`);
}

// ── Klikken ──
document.addEventListener('click', e => {
  const act = e.target.closest('[data-act]');
  if (act) {
    const a = act.dataset.act, d = act.dataset;
    if (a === 'fav') { e.stopPropagation(); toggleFav(+d.q); act.classList.toggle('on'); act.innerHTML = state.favs.has(+d.q) ? icon.heartOn : icon.heart; return; }
    if (a === 'order') { state.order = d.val; store.set('order', d.val); state.homeScroll = 0; return viewHome(); }
    if (a === 'filter') { state.filter = d.val; state.homeScroll = 0; return viewHome(); }
    if (a === 'fact') {
      if (e.target.closest('[data-go]')) return go(e.target.closest('[data-go]').dataset.go);
      const f = facts[+d.i];
      if (f.zoek) { state.searchQ = f.zoek; return go('#/zoek'); }
      if (f.volgorde) { state.order = f.volgorde; store.set('order', f.volgorde); state.homeScroll = 0; return location.hash.replace(/^#\/?/, '') ? go('#/') : viewHome(); }
      return go(f.go);
    }
    if (a === 'suggest') { state.searchQ = d.val; return viewSearch(); }
    if (a === 'more') return runSearch(+d.val);
    if (a === 'back') { return history.length > 1 ? history.back() : go('#/'); }
    if (a === 'mode') { const n = topVerse() || (state.last && state.last.q === current?.q ? state.last.n : null); state.mode = d.val; store.set('mode', d.val); return drawBody(n); }
    if (a === 'verse') return verseSheet(+d.n);
    if (a === 'mark' && current) {
      const n = +d.n; toggleMark(current.q, n, current.d.ayahs[n - 1].nl);
      if (sheet.classList.contains('open')) closeSheet();
      if (state.mode === 'vers') { const b = $(`#v${n} [data-act=mark]`); if (b) { b.classList.toggle('on', isMarked(current.q, n)); b.innerHTML = isMarked(current.q, n) ? icon.heartOn : icon.heart; } }
      else $('#v' + n)?.classList.toggle('liked', isMarked(current.q, n));
      return;
    }
    if (a === 'unmark') { e.stopPropagation(); state.marks = state.marks.filter(m => !(m.q === +d.q && m.n === +d.n)); store.set('marks', state.marks); return viewSaved(); }
    if (a === 'copy' && current) {
      const v = current.d.ayahs[+d.n - 1];
      navigator.clipboard?.writeText(`${v.nl}\n(${current.s.name} ${current.q}:${v.n})`).catch(() => {});
      return closeSheet();
    }
    if (a === 'display') return openSheet('display', `<h2>Weergave</h2><div id="sheet-display" style="margin:0 -16px">${displayControls()}</div>`);
    if (a === 'theme') { state.theme = d.val; try { localStorage.setItem('theme', d.val); } catch {} return refreshDisplay(); }
    if (a === 'size') {
      const k = d.k, c = SIZE[k], key = k === 'nl' ? 'sizeNl' : 'sizeAr';
      state[key] = Math.round(Math.max(c.min, Math.min(c.max, state[key] + c.step * +d.d)) * 100) / 100;
      store.set(key, state[key]); return refreshDisplay();
    }
    if (a === 'level') { state.level = d.val; store.set('level', d.val); return refreshDisplay(); }
    if (a === 'arabic') { state.arabic = !state.arabic; store.set('showArabic', state.arabic); return refreshDisplay(); }
  }
  const link = e.target.closest('[data-go]');
  if (link) return go(link.dataset.go);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeSheet();
  if (e.key === 'Enter' && e.target.matches?.('.item[data-go]')) go(e.target.dataset.go);
});
scrim.addEventListener('click', closeSheet);

// Terugknop van Android: eerst het paneel sluiten, dan een scherm terug, dan naar het startscherm,
// en pas op het startscherm de app verlaten. In de browser bestaat Capacitor niet en gebeurt er niets.
const nativeApp = window.Capacitor?.Plugins?.App;
nativeApp?.addListener('backButton', ({ canGoBack }) => {
  if (sheet.classList.contains('open')) return closeSheet();
  if (canGoBack) return history.back();
  if (location.hash.replace(/^#\/?/, '')) return go('#/');
  nativeApp.exitApp();
});
addEventListener('hashchange', route);

applyDisplay();
const getJson = (url, leeg) => fetch(url).then(r => (r.ok ? r.json() : leeg)).catch(() => leeg);
Promise.all([getJson('data/niveaus/index.json', {}), getJson('data/themas.json', null), getJson('data/correcties.json', {}), getJson('data/weetjes.json', [])]).then(([ix, th, co, fa]) => {
  facts = Array.isArray(fa) ? fa : [];
  levelIndex = ix || {}; if (th) themes = th; corrections = co || {}; route();
});
