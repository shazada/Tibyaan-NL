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
www/fonts/            Inter, Literata, Scheherazade New (offline)
```
Soera-bestand: `{ q, name, desc, ayahs: [{ n, ar, nl }], uitleg: { context, situatie, boodschap, moderne_les } }`.
Opslag op het toestel (localStorage): `qfavs`, `marks`, `last`, `theme`, `sizeNl`, `sizeAr`, `showArabic`, `mode`, `order`.

## Inhoud: bronnen
- **Arabisch:** Uthmani-tekst uit het quran-json-project (quranenc.com, CC BY-SA 4.0). Nooit zelf Arabische tekst
  genereren of aanpassen; altijd uit deze bron overnemen.
- **Nederlands:** eigen vertaling vanuit het Arabisch, gemaakt met AI. Geen overname van bestaande gepubliceerde
  vertalingen. De app vermeldt dit onder "Over" en "Bronnen"; houd die vermelding eerlijk.

## Inhoud: huisstijl van de vertaling
- Klassiek, waardig maar leesbaar Nederlands. Getrouw en volledig: niets weglaten, niets toevoegen.
- Aanspreekvorm altijd **u/uw**, ook meervoud; kleine letter voor mensen, hoofdletter voor Allah (U, Uw, Hij, Wij).
  Gebiedende wijs zonder -t ("vrees Allah", "O u die gelooft").
- **Allah** (niet "God" als eigennaam; "god" als soortnaam blijft). Arabische namen: Musa, Isa, Ibrahim, Nuh, Yusuf,
  Maryam, Sulayman, Dawud, Harun, Yaqub, Ishaq, Ismail, Lut, Hud, Salih, Shuayb, Yunus, Ayyub, Zakariyya, Yahya,
  Jibril, Iblis, Firawn. Termen: Thora, Evangelie, Koran, zakat, djinn, Kinderen van Israël, Mensen van het Boek,
  Vergevingsgezind.
- Directe rede tussen rechte enkele aanhalingstekens. Elk vers opent en sluit zijn eigen aanhalingstekens, ook als een
  citaat over meerdere verzen doorloopt. Citaat binnen citaat: na een dubbele punt, zonder eigen tekens. Geen dubbele
  aanhalingstekens.
- Geen voetnoten. Nog op te ruimen: uitleg tussen haakjes in oudere verzen (o.a. soera 2, 4, 26, 37, 56).

## Inhoud: principes voor wat nog komt
- **Leesniveaus** (Origineel, 15 jaar, 9 jaar, Roman): Origineel is de standaard. De andere standen zijn herschrijvingen
  en heten in de app "Hertelling". In de roman-versie is toegevoegde verbindingstekst visueel te onderscheiden. Vanuit
  elke hertelling is het originele vers en het Arabisch altijd één tik weg. De teksten worden vooraf gemaakt en
  meegeleverd; de app roept geen AI aan. De keuze staat in Instellingen en onder de Aa-knop in het leesboek, en wordt
  pas zichtbaar als er inhoud achter zit.
- **Categorieën** (profeten, geboden, haram/halal, plichten van man/vrouw/kind, ramadan, ...): alleen labelen wat de
  tekst van de Koran zelf expliciet zegt. Geen eigen oordelen of afleidingen toevoegen.
- **Zoeken op betekenis:** bouwt voort op de categorieën en een vooraf gemaakte index, zodat het offline blijft.

## Stand van zaken
Klaar: Capacitor-build in GitHub Actions; alle verzen compleet; vertaling gelijkgetrokken en één controleronde op
de oudere verzen; nieuw ontwerp met leesboek, vers voor vers, uitleg, bladwijzers, verder lezen, thema's; zoeken in
alle verzen.

Volgorde hierna:
1. Categorieën per vers, met bladerpagina's en koppeling aan zoeken.
2. Leesniveaus: eerst 9 jaar voor enkele soera's ter beoordeling, daarna de rest.
3. Opruimen: haakjes met uitleg in oudere verzen; controleronde op de nieuw vertaalde verzen.
4. iOS-build (macOS-runner, vraagt een Apple Developer-account) en Play Store-release met een eigen sleutel in
   GitHub Secrets.
