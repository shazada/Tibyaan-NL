# Tibyaan NL — Koran App

## Project omschrijving
Volledig offline Nederlandse Koran-app gebouwd met Apache Cordova. Bevat alle 114 soera's met Nederlandse vertaling, historische uitleg en chronologische volgorde. Uniek in de Play Store: enige Nederlandse Koran-app met diepgaande tafsir in het Nederlands.

---

## Tech stack
- **Capacitor 7** — verpakt de web-app in `www/` als Android-app (later ook iOS)
- **Vanilla JavaScript** — geen frameworks
- **Offline-first** — geen internet of API vereist
- **Target:** Android eerst, daarna iOS
- **App ID:** `nl.malik.tibyaan`

## Bouwen (geen lokale Gradle nodig)
- Elke push naar `main` of een `claude/**`-branch start `.github/workflows/android.yml`.
- Die genereert `android/` met `scripts/prepare-android.sh`, bouwt een debug-APK en publiceert die als pre-release `v0.9.<buildnummer>` onder GitHub Releases.
- `android/` staat niet in git; native aanpassingen horen in `scripts/prepare-android.sh`.
- `ci/debug.keystore` is een vaste test-sleutel (wachtwoord `android`), zodat updates over elkaar heen installeren. Niet gebruiken voor de Play Store.
- Lokaal in de browser testen: `npm run serve`.

---

## Projectstructuur
```
QuranApp/
├── CLAUDE.md
├── config.xml              # Cordova configuratie
└── www/
    ├── index.html          # Volledige app shell (UI + logica)
    └── data/
        ├── 001.json        # Al-Fatiha
        ├── 002.json        # Al-Baqara
        ├── 003.json        # Al-'Imran
        ├── ...
        └── 114.json        # An-Nas
```

---

## JSON formaat (per soera)
```json
{
  "q": 1,
  "name": "Al-Fatiha",
  "desc": "Korte beschrijving van de soera",
  "ayahs": [
    {
      "n": 1,
      "ar": "Arabische tekst met harakat",
      "nl": "Nederlandse vertaling"
    }
  ],
  "uitleg": {
    "context": "Wanneer en waarom geopenbaard (3-4 zinnen)",
    "situatie": "Toestand van de Profeet en sahaba (3-5 zinnen)",
    "boodschap": "Kernboodschap van Allah (3-4 zinnen)",
    "moderne_les": "Relevantie voor vandaag (2-3 zinnen)"
  }
}
```

---

## App features (geïmplementeerd)
- **Twee sorteervolgordes:** Koranvolgorde (1-114) en chronologische openbaringsvolgorde
- **Filters:** Alle / Mekkaans / Medinaans
- **Zoekfunctie:** op naam, betekenis, Arabisch of nummer
- **Favorieten:** opgeslagen in localStorage, zichtbaar als chips bovenaan
- **Per soera:** twee tabs — Vertaling (alle ayat) + Uitleg (context/situatie/boodschap/moderne les)
- **Lazy loading:** JSON wordt pas geladen als gebruiker soera opent
- **Groepering:** bij Koranvolgorde per blok van 19, bij chronologisch per periode (Vroeg Mekkaans etc.)
- **Responsive:** werkt op mobiel en tablet

---

## Soera metadata (SURAHS array in index.html)
Elke soera heeft:
```javascript
{q, c, name, ar, meaning, type, ayahs, period}
// q = Koran nummer, c = chronologisch nummer
// type = "mekka" | "medina"
// period = bijv. "Vroeg Mekkaans", "Medinaans"
```

---

## Content Security Policy (in index.html <head>)
```html
<meta http-equiv="Content-Security-Policy"
  content="default-src 'self' 'unsafe-inline' 'unsafe-eval' data: gap:;
           style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
           font-src 'self' https://fonts.gstatic.com;
           img-src 'self' data:">
```

---

## Design systeem (CSS variabelen)
```css
--gold: #c8972a
--gold-light: #e8c46a
--gold-pale: #f5e4a8
--ink: #1a1208
--parchment: #fdf6e3
--mekka: #8b3a1e      /* roodbruin — Mekkaanse soera's */
--medina: #1e4a6b     /* donkerblauw — Medinaanse soera's */
--text: #2d1f0a
```
Lettertypen: `Cormorant Garamond` (UI), `Scheherazade New` (Arabisch)

---

## Bestaande apps ter vergelijking
- **Islam: The Noble Quran** (`com.chaks.quran`) — Engels, audio, grote app, bevat ads
- **Al-Tibyaan** — Arabisch, studiecirkels platform
- **تبيان - القرآن الكريم Tibyan** — Arabisch, andere doelgroep

**Onze unieke positie:** Enige app met volledige Nederlandse vertaling + tafsir-uitleg + chronologische volgorde. Doelgroep: Nederlandstalige moslims (NL + BE).

---

## Play Store info
- **App naam:** Tibyaan NL
- **Tagline:** De Edele Koran in het Nederlands
- **Categorie:** Books & Reference
- **Doelgroep:** Nederlandstalige moslims, 12+
- **Package ID:** `com.tibyaan.nl`

---

## Openstaande verbeterpunten / TODO
- [ ] App icoon ontwerpen (512x512 PNG)
- [ ] Splash screen toevoegen
- [ ] Zoekfunctie uitbreiden naar ayat-tekst
- [ ] Bladwijzers per ayat (niet alleen per soera)
- [ ] Nachtmodus / dark theme
- [ ] Arabisch lettergrootte aanpasbaar maken
- [ ] Offline fonts inbedden (nu via Google Fonts)
- [ ] Play Store screenshots maken
- [ ] Signed APK bouwen voor Play Store release
- [ ] config.xml volledig configureren (versie, icoon, splash)

---

## Ontwikkelomgeving
- VSCode met Claude Code extensie
- Node.js + npm vereist voor Cordova
- Android SDK / Android Studio vereist voor build
- Java JDK 11+ vereist

---

## Notities
- Alle 114 JSON-bestanden zijn volledig gegenereerd met Claude Sonnet
- Vertaalstijl: klassiek formeel Nederlands (Salafi-stijl), vergelijkbaar met "De Edele Koran" vertaling
- Uitleg gebaseerd op klassieke tafsir-wetenschap, toegankelijk geschreven
- Bij soera's met veel ayat (bijv. Al-Baqara 286 verzen) zijn representatieve verzen opgenomen, niet alle 286
