# Tibyaan NL

Een Koran-app in het Nederlands die volledig offline werkt. Je leest de vertaling als een doorlopend boek, zoekt in
alle verzen, bladert op thema en kiest zelf het leesniveau. Voor Android; iOS volgt later.

Gemaakt door Tahir & Sofiyaan Malik — info@tibyaan.nl

> **Testversie.** De app is in ontwikkeling. De uitleg, de hertellingen, de thema-indeling en de opmerkingen bij de
> vertaling zijn met AI gemaakt en niet door een geleerde gecontroleerd. Zie [Verantwoording](#verantwoording).

## Wat de app kan

- **Alle 114 soera's, 6.236 verzen**, met de Arabische tekst en een Nederlandse vertaling.
- **Leesboek:** de vertaling als doorlopende tekst zonder Arabisch. Tik op een vers voor het Arabische origineel, een
  bladwijzer of om het te kopiëren.
- **Vers voor vers:** Arabisch en Nederlands onder elkaar, met voetnoten.
- **Weetjes:** elke dag een weetje op het startscherm, zoals hoe vaak een naam voorkomt. Alle getallen zijn geteld in
  de tekst zelf en worden bij elke build nageteld.
- **Uitleg per soera:** context, situatie, boodschap en een les voor vandaag. Bij leesniveau 15 jaar en 9 jaar is de
  uitleg eenvoudiger geschreven.
- **Leesniveaus:** Origineel (standaard), Roman, 15 jaar en 9 jaar. Roman is de originele vertaling met korte,
  schuingedrukte verbindende tekst van Tibyaan ertussen, zodat een soera als doorlopend verhaal leest. 15 jaar en
  9 jaar zijn hertellingen in eenvoudiger Nederlands en staan in de app als "Hertelling"; het originele vers is
  altijd één tik weg.
- **Zoeken** in alle verzen, ook op gangbare naamvarianten: "Mozes" vindt Moesa, "Abraham" vindt Ibraahiem.
- **Thema's:** 75 onderwerpen in zes groepen (profeten en personen, geloof, aanbidding, regels, mensen en plichten,
  karakter), met alle verzen die er uitdrukkelijk over gaan.
- **Twee volgordes:** de volgorde van de Koran en de volgorde van openbaring, met filters voor Mekkaans en Medinaans.
- **Verder lezen, bladwijzers en favorieten**, een licht, sepia en donker thema, en instelbare lettergrootte.
- **Geen internet nodig**, geen account, geen advertenties, geen tracking. Alles staat op je toestel.

## Installeren op Android

1. Ga naar [Releases](https://github.com/shazada/Tibyaan-NL/releases) en open de nieuwste versie.
2. Download het bestand `tibyaan-nl-<versie>.apk` op je telefoon.
3. Open het bestand en sta installeren uit deze bron toe als Android daarom vraagt.

Een nieuwe versie installeer je gewoon over de vorige heen; je bladwijzers en instellingen blijven bewaard. Het
versienummer staat onderaan Instellingen.

### Automatisch bijwerken met Obtainium
[Obtainium](https://github.com/ImranR98/Obtainium) is een gratis app die Tibyaan rechtstreeks vanaf deze pagina
installeert en je een seintje geeft als er een nieuwe versie is. Je hoeft dan niet meer zelf een APK te downloaden.

1. Installeer Obtainium.
2. Tik op je telefoon op [Tibyaan toevoegen aan Obtainium](https://apps.obtainium.imranr.dev/redirect?r=obtainium://app/%7B%22id%22%3A%22nl.malik.tibyaan%22%2C%22url%22%3A%22https%3A%2F%2Fgithub.com%2Fshazada%2FTibyaan-NL%22%2C%22author%22%3A%22shazada%22%2C%22name%22%3A%22Tibyaan%20NL%22%7D), of kies in Obtainium "App toevoegen" en plak
   `https://github.com/shazada/Tibyaan-NL`.
3. Zet de optie **Pre-releases meenemen** aan. Alle versies van Tibyaan zijn op dit moment testversies; zonder die
   optie vindt Obtainium niets.
4. Tik op "Toevoegen" en daarna op "Installeren".

Heb je Tibyaan al geïnstalleerd vanaf deze pagina, dan werkt Obtainium de bestaande app bij; je bladwijzers blijven
staan.

## Op een iPhone (webversie)

Zolang de app niet in de App Store of TestFlight staat, is er een webversie:

1. Open <https://shazada.github.io/Tibyaan-NL/> in Safari.
2. Tik op Deel en kies "Zet op beginscherm".
3. Open de app één keer met internet; daarna werkt hij ook zonder.

Bladwijzers en instellingen staan op het toestel. De webversie werkt ook in andere browsers.

## Verantwoording

| Onderdeel | Herkomst |
|---|---|
| Arabische tekst | Uthmani-tekst van de Noble Qur'an Encyclopedia ([QuranEnc.com](https://quranenc.com)), via het [quran-json](https://github.com/risan/quran-json)-project (CC BY-SA 4.0). Ongewijzigd. |
| Nederlandse vertaling | "Dutch Translation - Rowwad Translation Center", uitgegeven door het Dutch Islamic Center, bron QuranEnc.com. Ongewijzigd overgenomen, inclusief voetnoten; het versienummer staat in de app onder Bronnen. |
| Opmerkingen bij de vertaling | Waar de vertaling een fout lijkt te bevatten, staat er een aparte, als van Tibyaan gemarkeerde opmerking onder het vers. De vertaling zelf blijft staan. Met AI gemaakt en tegen het Arabisch nagekeken. De volledige lijst staat in [`content/quranenc-meldingen.md`](content/quranenc-meldingen.md). |
| Hertellingen (15 jaar, 9 jaar) | Met AI geschreven op basis van de vertaling en het Arabisch. Geen vertaling. |
| Verbindende tekst (Roman) | Met AI geschreven. Kondigt alleen aan wat de volgende verzen doen; geen uitleg. In de app schuingedrukt en gemarkeerd als toegevoegd. |
| Uitleg per soera | Met AI geschreven op basis van klassieke tafsir (Ibn Kathir, Al-Tabari, Al-Qurtubi) en daarna met AI nagelopen. |
| Thema-indeling | Met AI gelabeld; een vers krijgt een thema als de tekst van het vers er zelf uitdrukkelijk over gaat. |
| Openbaringsvolgorde | De gangbare Egyptische standaardvolgorde. Soera's waarover de geleerden verschillen staan onder beide filters. |
| Lettertypen | Scheherazade New (SIL), Literata en Inter — SIL Open Font License. |

Geen van de met AI gemaakte onderdelen is door een geleerde gecontroleerd. Zie je een fout? Mail naar info@tibyaan.nl.

De vertaling van QuranEnc wordt gebruikt onder de voorwaarden van QuranEnc: geen wijzigingen, bron- en versievermelding,
bijwerken naar nieuwe versies en geen ongepaste advertenties.

## Licentie

De **programmacode** van Tibyaan (de app in `www/js`, `www/css`, `www/index.html`, de scripts en de workflows) valt
onder de [MIT-licentie](LICENSE). De inhoud valt daar niet onder en heeft eigen voorwaarden:

| Onderdeel | Voorwaarden |
|---|---|
| Arabische tekst | CC BY-SA 4.0 (QuranEnc.com, via quran-json) |
| Nederlandse vertaling en voetnoten | Voorwaarden van [QuranEnc.com](https://quranenc.com): ongewijzigd overnemen, met vermelding van bron, uitgever en versie. Dit is geen vrije licentie; de tekst mag niet worden aangepast. |
| Lettertypen (Inter, Literata, Scheherazade New) | SIL Open Font License 1.1 |
| Eigen teksten (uitleg, hertellingen, verbindende tekst, thema's, weetjes, opmerkingen) | © Tahir & Sofiyaan Malik. Hiervoor is nog geen licentie gekozen. |

## Voor ontwikkelaars

De app is gewone HTML, CSS en JavaScript in `www/`, zonder framework en zonder bundelstap. [Capacitor](https://capacitorjs.com)
verpakt hem als Android-app. Er is geen lokale Android-omgeving nodig: GitHub Actions bouwt de app.

```
www/                  de app
  js/app.js           schermen, navigatie, instellingen
  js/search.js        zoeken
  js/surahs.js        metadata van de soera's
  data/NNN.json       één bestand per soera: Arabisch, vertaling, voetnoten, uitleg
  data/niveaus/       hertellingen per soera
  data/correcties.json  opmerkingen bij de vertaling
content/              bronmateriaal dat niet rechtstreeks in de app zit (thema's, meldingen, eerdere AI-vertaling)
scripts/              controle van de data, zoekindex, thema's, Android-project, bijwerken van de vertaling
.github/workflows/    de build
```

**Bouwen.** Elke push naar `main` of een `claude/**`-branch controleert de data, bouwt een debug-APK en publiceert die
als pre-release `v0.9.<buildnummer>`, met de wijzigingen sinds de vorige versie in de release-notities.

**Lokaal bekijken** in de browser:

```bash
npm install
```

```bash
npm run serve
```

**Data controleren** (aantal verzen per soera, lege teksten, volledigheid van de leesniveaus):

```bash
npm run check
```

**Vertaling bijwerken** naar de nieuwste versie van QuranEnc:

```bash
node scripts/update-quranenc.mjs
```

De afspraken over werkwijze, bronnen en schrijfstijl staan in [`CLAUDE.md`](CLAUDE.md).

## Planning

- iOS-versie
- Publicatie in de Play Store
