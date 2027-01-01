# Tibyaan NL — Koran-app

Nederlandse Koran-app die volledig offline werkt: alle 114 soera's (6.236 verzen) met Arabische tekst, Nederlandse
vertaling en uitleg per soera. Android eerst, later iOS. Doelgroep: Nederlandstalige moslims (NL + BE), 12+.
Makers: Tahir & Sofiyaan Malik. App-ID: `nl.malik.tibyaan`.

## Werkwijze (afspraken met de eigenaar)
- **Alles gebeurt in GitHub; er is geen lokale ontwikkelmachine.** De eigenaar test op een Samsung S24 Ultra via de
  APK uit GitHub Releases. Leg dus nooit stappen bij de eigenaar neer die Gradle, Android Studio of een laptop vragen.
- **Elke push bouwt een test-APK** en publiceert die als pre-release `v0.9.<buildnummer>`. De release-notities worden
  gemaakt uit de commitberichten sinds de vorige release. Schrijf commitberichten daarom in het Nederlands, in gewone
  taal, vanuit wat de gebruiker merkt: eerste regel is de samenvatting, daaronder een korte toelichting.
- **Updates moeten over de vorige versie heen installeren.** Verander de test-sleutel (`ci/debug.keystore`) en de
  app-ID nooit; de build controleert de vingerafdruk van de handtekening.
- **Groot inhoudelijk werk (vertalen, harmoniseren, controleren, labelen) gaat via sub-agents** in delen per soera of
  versreeks. De hoofdsessie controleert de uitvoer mechanisch (sleutels, lege waarden, omvang van wijzigingen) vóór het
  wordt samengevoegd.
- Communicatie met de eigenaar is in het Nederlands.

## Bouwen en testen
- `www/` is de app (HTML/CSS/JS zonder framework en zonder bundelstap). Capacitor 7 verpakt hem.
- `.github/workflows/android.yml`: controleert de data, maakt de zoekindex, genereert `android/`, bouwt de debug-APK,
  controleert de handtekening en maakt de release.
- `scripts/prepare-android.sh`: genereert `android/` (staat niet in git). Native aanpassingen horen in dit script.
- `.github/workflows/ios.yml` + `scripts/prepare-ios.sh`: iOS-build op een macOS-runner (alleen bij wijzigingen aan de
  iOS-build of handmatig). Zonder Apple-geheimen alleen een simulator-build; met geheimen vanaf main naar TestFlight.
  Stappen voor de eigenaar: `docs/ios.md`.
- `.github/workflows/pages.yml` + `scripts/build-web.mjs`: webversie op GitHub Pages bij elke push naar main
  (https://shazada.github.io/Tibyaan-NL/), met een gegenereerde service worker (`sw.js`, niet in `www/`) zodat hij
  offline werkt; bedoeld voor iPhone zolang er geen Apple Developer-account is. Paden in `www/` moeten relatief blijven.
- `scripts/check-data.mjs`: stopt de build als een soera niet het juiste aantal verzen heeft of tekst mist.
- `scripts/build-index.mjs`: maakt `www/data/nl.json` (zoekindex, staat niet in git).
- Lokaal bekijken: `npm run serve`. Controleer wijzigingen aan de interface in een browser op telefoonformaat
  (412 px breed) vóór je pusht.

## Structuur
```
www/index.html        schil
www/css/app.css       ontwerp (kleuren en maten als CSS-variabelen, thema's licht/sepia/donker)
www/js/app.js         schermen, navigatie (hash-routes), instellingen, bladwijzers
www/js/search.js      zoeken in alle verzen, incl. naamvarianten (Jezus -> Isa)
www/js/surahs.js      metadata van de 114 soera's
www/data/NNN.json     één bestand per soera
www/data/vertaling.json  naam en versie van de Nederlandse vertaling
www/data/niveaus/     hertellingen per soera: NNN.json = { q, "15": [tekst per vers], "9": [...],
                      roman: { intro, bruggen: { "<versnr>": overgang vóór dat vers } } };
                      optioneel uitleg: { "15": {context, situatie, boodschap, moderne_les}, "9": {...} } = de uitleg
                      eenvoudiger herschreven (zelfde inhoud, niets toegevoegd), voor alle 114 soera's; pas je de
                      uitleg in NNN.json aan, werk dan ook deze twee versies bij;
                      index.json zegt welke soera's per niveau beschikbaar zijn
www/data/weetjes.json  weetjes op het startscherm: [{ kop, tekst, knop, go | zoek | volgorde, tel? }]; alleen feiten die in de
                      tekst zelf te tellen zijn (geen overlevering of uitleg); `tel` laat check-data.mjs het getal natellen
www/data/correcties.json  opmerkingen van Tibyaan bij fouten in de bronvertaling: { "29:5": { soort, probleem, correctie } }
content/themas/       taxonomie.json (thema-indeling) en labels.json (thema's per vers); scripts/build-themas.mjs
                      maakt hieruit www/data/themas.json (niet in git)
content/quranenc-meldingen.md  lijst van fouten in de bronvertaling, om naar QuranEnc te sturen
content/ai-vertaling/ eerdere AI-vertaling (niet in de app)
www/fonts/            Inter, Literata, Scheherazade New (offline)
```
Soera-bestand: `{ q, name, desc, ayahs: [{ n, ar, nl, fn? }], uitleg: { context, situatie, boodschap, moderne_les } }`.
Opslag op het toestel (localStorage): `qfavs`, `marks`, `last`, `theme`, `sizeNl`, `sizeAr`, `showArabic`, `mode`, `order`, `level`.

## Inhoud: bronnen
- **Arabisch:** Uthmani-tekst uit het quran-json-project (quranenc.com, CC BY-SA 4.0). Nooit zelf Arabische tekst
  genereren of aanpassen; altijd uit deze bron overnemen.
- **Nederlands ("Origineel" in de app):** de vertaling van het Dutch Islamic Center / Rowwad Translation Center van
  QuranEnc.com (`dutch_center`). Staat in `nl`, voetnoten in `fn`. Voorwaarden van QuranEnc, die altijd gelden:
  1. **Nooit iets aan deze tekst wijzigen, toevoegen of weglaten**, ook geen tikfouten, haakjes, namen of
     aanhalingstekens. Fouten meld je bij de bron; je herstelt ze niet zelf. Wel toegestaan en in gebruik: een
     aparte, als "Opmerking van Tibyaan" gemarkeerde correctie onder het vers (`www/data/correcties.json`).
  2. Bron (QuranEnc.com), uitgever en versienummer vermelden; dat staat in de app onder "Bronnen" en komt uit
     `www/data/vertaling.json`.
  3. Voetnoten horen bij de tekst en blijven zichtbaar.
  4. Bijwerken naar de nieuwste versie met `node scripts/update-quranenc.mjs` (in een cloudsessie met
     `NODE_USE_ENV_PROXY=1`; het netwerk moet quranenc.com toestaan).
  5. Geen ongepaste advertenties bij de vertaling.
- **Uitleg en korte beschrijving per soera:** met AI geschreven op basis van klassieke tafsir; niet door een geleerde
  gecontroleerd. De app vermeldt dit onder "Over" en "Bronnen"; houd die vermelding eerlijk.
- **`content/ai-vertaling/`:** de eerdere eigen AI-vertaling. Zit niet in de app; is werkmateriaal voor de hertellingen.

## Inhoud: huisstijl voor eigen teksten (hertellingen, uitleg, AI-vertaling)
Geldt niet voor de QuranEnc-tekst, die blijft zoals hij is.
- Leesbaar, waardig Nederlands. Getrouw aan de betekenis van het vers.
- Aanspreekvorm in de hertellingen: **jij/je/jouw en jullie**, zoals de QuranEnc-vertaling. Hoofdletter voor Allah
  (U, Uw, Hij, Wij). (De AI-vertaling in `content/` gebruikt u/uw.)
- **Allah** (niet "God" als eigennaam). Namen en termen volgen de spelling van de QuranEnc-vertaling, zodat zoeken en
  lezen op elkaar aansluiten: Moesa, Isa, Ibraahiem, Noeh, Yoesoef, Maryam, Soeleiman, Dawoed, Haaroen, Yacoeb, Isaac,
  Ismaël, Loet, Yoenoes, Ayyoeb, Zakariyya, Yahya, Jibriël, Iblies, Shaytaan, Farao, Mohammed, Thora, Indjiel, Koran,
  zakat, djinn. (De AI-vertaling in `content/` gebruikt nog de oudere spelling: Musa, Ibrahim, Firawn, ...)
- Directe rede tussen rechte enkele aanhalingstekens; elk vers opent en sluit zijn eigen aanhalingstekens.

## Inhoud: principes voor wat nog komt
- **Leesniveaus** (Origineel, 15 jaar, 9 jaar, Roman): Origineel is de standaard. De andere standen zijn herschrijvingen
  en heten in de app "Hertelling". In de roman-versie is toegevoegde verbindingstekst visueel te onderscheiden. Vanuit
  elke hertelling is het originele vers en het Arabisch altijd één tik weg. De teksten worden vooraf gemaakt en
  meegeleverd; de app roept geen AI aan. De keuze staat in Instellingen en onder de Aa-knop in het leesboek, en wordt
  pas zichtbaar als er inhoud achter zit.
  Regels voor het schrijven: één vers in = één vers uit (zodat tikken op een vers het origineel toont); trouw aan de
  betekenis, niets weglaten (ook geen strenge inhoud) en geen eigen lessen of uitleg toevoegen; geen haakjes of
  voetnoten; elk vers bestaat uit hele zinnen. Roman: de verzen blijven het origineel; de verbindende tekst kondigt
  alleen aan en verbindt (geen uitleg, overlevering, les of navertelling; niets wat niet uit de verzen zelf blijkt),
  spaarzaam en kort. 9 jaar: zinnen van 6-12 woorden, concrete woorden, rustig en niet
  kinderachtig. 15 jaar: helder hedendaags Nederlands, islamitische begrippen mogen blijven staan.
- **Categorieën** (profeten, geboden, haram/halal, plichten van man/vrouw/kind, ramadan, ...): alleen labelen wat de
  tekst van de Koran zelf expliciet zegt. Geen eigen oordelen of afleidingen toevoegen.
- **Zoeken op betekenis:** bouwt voort op de categorieën en een vooraf gemaakte index, zodat het offline blijft.

## Stand van zaken
Klaar: Capacitor-build in GitHub Actions; alle verzen compleet met de QuranEnc-vertaling als Origineel (incl.
voetnoten); nieuw ontwerp met leesboek, vers voor vers, uitleg, bladwijzers, verder lezen, thema's; zoeken in
alle verzen; hertellingen voor 9 en 15 jaar; leesniveau Roman (originele vertaling met verbindende tekst) voor
alle 114 soera's; uitleg ook eenvoudiger geschreven voor 15 en 9 jaar; zoeken in thema's; verzen bewaren
met een hartje; weetjes op het startscherm (nageteld bij elke build); terugknop van Android; tabblad Thema's (75 thema's, labels per
vers); correcties van Tibyaan onder verzen waar de bronvertaling een fout bevat.

Volgorde hierna:
(De eigenaar heeft besloten strenge verzen op niveau 9 jaar te laten staan zoals ze zijn.)
1. De eigenaar stuurt `content/quranenc-meldingen.md` naar QuranEnc. Na een nieuwe versie van de bron:
   `scripts/update-quranenc.mjs` draaien en correcties die de bron heeft overgenomen uit `www/data/correcties.json` halen.
2. Uitleg per soera laten nalezen of opnieuw opbouwen uit een betrouwbare bron.
3. iOS-build (macOS-runner, vraagt een Apple Developer-account) en Play Store-release met een eigen sleutel in
   GitHub Secrets.
