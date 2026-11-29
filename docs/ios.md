# Tibyaan NL op de iPhone

Voor de eigenaar. Alles hieronder kan in een browser op je telefoon; je hebt geen Mac of laptop nodig.

## Wat nu al werkt, zonder Apple-account

- GitHub bouwt de app voor iOS (workflow **iOS** onder het tabblad Actions). Daarmee weten we dat de app
  voor iPhone compileert.
- Het resultaat is een app voor de **iOS-simulator** (een iPhone-nabootsing op een Mac). Die staat als
  zip bij de workflow-run.

## Wat zonder Apple-account niet kan

- **De app op een echte iPhone zetten.** Bij Android download je een APK; bij Apple bestaat dat niet.
  Een iPhone start alleen apps die Apple heeft ondertekend, en daarvoor is een betaald
  Apple Developer-account nodig. De simulator-zip kun je niet op een iPhone installeren.
- TestFlight en de App Store.

## Wat je zelf moet doen (eenmalig)

### 1. Lid worden van het Apple Developer-programma
- Ga naar <https://developer.apple.com/programs/enroll/> en meld je aan als **individu** (particulier).
  Je hebt een Apple Account met tweestapsverificatie nodig en je moet meerderjarig zijn.
- Kosten: **99 Amerikaanse dollar per jaar**; Apple toont bij het afrekenen het bedrag in euro's.
  *(Het precieze eurobedrag kon ik niet nagaan.)*
- Gebruik je echte, volledige naam; die komt als verkoper bij de app te staan. Goedkeuring duurt
  meestal een tot twee dagen. *(Niet nagegaan: of Apple bij aanmelden via de browser nog een
  identiteitscontrole via de Apple Developer-app op een iPhone of iPad vraagt.)*

### 2. De bundle-ID registreren
- Ga naar <https://developer.apple.com/account/resources/identifiers/list> en kies **+** → **App IDs** → **App**.
- Description: `Tibyaan NL`. Bundle ID: **Explicit**, en vul precies in: `nl.malik.tibyaan`.
- Vink geen extra mogelijkheden (capabilities) aan. Bewaar.

*(Mogelijk registreert de build dit ook vanzelf, maar dat kon ik niet nagaan. Je hebt de bundle-ID
in stap 3 toch nodig, dus doe het met de hand.)*

### 3. De app aanmaken in App Store Connect
- Ga naar <https://appstoreconnect.apple.com> → **Apps** → **+** → **New App**.
- Platform: iOS. Naam: `Tibyaan NL` (moet uniek zijn in de App Store; anders bv. `Tibyaan NL – Koran`).
  Taal: Nederlands. Bundle ID: kies `nl.malik.tibyaan`. SKU: `tibyaan-nl`.
- Dit kan alleen met de hand; GitHub kan het niet voor je doen.

### 4. Een API-sleutel maken
Met deze sleutel mag GitHub namens jou ondertekenen en uploaden.
- App Store Connect → **Users and Access** → **Integrations** → **App Store Connect API** → **Team Keys**.
  De eerste keer moet je eerst op **Request Access** tikken.
- Maak een sleutel met naam `GitHub` en rol **Admin**. (Met een lagere rol mag de sleutel Apple niet
  laten ondertekenen; dat melden meerdere ontwikkelaars, Apple zegt het niet officieel.)
- Noteer de **Key ID** (bij de sleutel) en de **Issuer ID** (boven de lijst).
- Download het bestand `AuthKey_XXXXXXXXXX.p8`. **Dat kan maar één keer.** Bewaar het veilig en deel het
  met niemand: wie de sleutel heeft, kan alles in je Apple-ontwikkelaarsaccount.
- Je **Team ID** (10 tekens) staat op <https://developer.apple.com/account> onder **Membership details**.

### 5. Vier geheimen in GitHub zetten
GitHub → de repository → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**.

| Naam | Waarde |
|---|---|
| `APPSTORE_ISSUER_ID` | de Issuer ID |
| `APPSTORE_KEY_ID` | de Key ID |
| `APPSTORE_PRIVATE_KEY` | de volledige inhoud van het `.p8`-bestand, met de regels `-----BEGIN PRIVATE KEY-----` en `-----END PRIVATE KEY-----` en met de regeleinden |
| `APPLE_TEAM_ID` | je Team ID |

Open het `.p8`-bestand op je telefoon als tekst, kopieer alles en plak het in het geheim.

### 6. De build starten
- GitHub → **Actions** → **iOS** → **Run workflow**. Na ongeveer een kwartier staat in de samenvatting
  of de app naar TestFlight is gestuurd. Apple verwerkt hem daarna nog 5 tot 30 minuten.
- Let op: anders dan bij Android bouwt de iOS-versie **niet** bij elke wijziging (Mac-rekentijd is duur).
  Wil je een nieuwe versie op de iPhone, start dan deze workflow met de hand.

### 7. Testers uitnodigen in TestFlight
- App Store Connect → jouw app → **TestFlight**.
- **Interne testers** (maximaal 100): mensen die je eerst onder **Users and Access** hebt toegevoegd.
  Zij kunnen een build direct gebruiken, zonder beoordeling door Apple.
- **Externe testers** (maximaal 10.000, via e-mail of een openbare link): de eerste build moet Apple
  eerst kort beoordelen. Hiervoor vraagt Apple testinformatie en een e-mailadres voor feedback.
- Testers installeren de app **TestFlight** uit de App Store en openen daarin de uitnodiging.
- Een TestFlight-build werkt 90 dagen; daarna is een nieuwe build nodig.

## Goed om te weten

- De eerste echte test van het uploaden is de eerste run mét geheimen. Het kan zijn dat daar nog iets
  moet worden bijgesteld; de samenvatting van de run zegt dan wat er misging.
- Als Apple een nieuwe overeenkomst klaarzet (gebeurt een paar keer per jaar), moet je die eerst
  accepteren op developer.apple.com, anders mislukt de upload.
- De App Store zelf (voor iedereen vindbaar) is een latere stap: dat vraagt schermafbeeldingen, een
  privacyverklaring en een beoordeling door Apple.
- Het opstartscherm op iOS toont voorlopig nog het standaardbeeld van Capacitor.
- Android verandert hierdoor niet.
