#!/usr/bin/env bash
# Genereert het iOS-project (map ios/) vanuit www/ met Capacitor.
# De map ios/ staat bewust niet in git: hij wordt bij elke build opnieuw gemaakt.
# Gebruik: scripts/prepare-ios.sh [buildnummer] [versienaam]
#
# Het script gebruikt alleen node en npx (geen sed/PlistBuddy), zodat het op macOS
# (GitHub-runner) en op Linux hetzelfde doet. Bouwen zelf kan alleen op macOS (xcodebuild).
set -euo pipefail
cd "$(dirname "$0")/.."

fout() { echo "FOUT (prepare-ios): $*" >&2; exit 1; }

BUILD_NUMBER="${1:-1}"
VERSION_NAME="${2:-$(node -p "require('./package.json').version")}"

[[ "$BUILD_NUMBER" =~ ^[0-9]+$ ]] || fout "buildnummer moet een geheel getal zijn, kreeg '${BUILD_NUMBER}'"
# Apple staat in de versie alleen cijfers en punten toe (maximaal drie delen).
[[ "$VERSION_NAME" =~ ^[0-9]+(\.[0-9]+){0,2}$ ]] || fout "versienaam moet eruitzien als 1.2.3, kreeg '${VERSION_NAME}'"

ICON_SRC="res/ios/icon-1024.png"
[ -f "$ICON_SRC" ] || fout "$ICON_SRC ontbreekt (app-icoon 1024x1024, zonder transparantie)"
[ -d node_modules/@capacitor/ios ] || fout "@capacitor/ios is niet geinstalleerd; draai eerst 'npm ci'"
[ -d node_modules/plist ] || fout "node-module 'plist' ontbreekt (komt mee met @capacitor/cli); draai eerst 'npm ci'"

rm -rf ios

# Versienummer zichtbaar maken in de app (Instellingen)
echo "window.APP_VERSION='${VERSION_NAME}';" > www/version.js

# Swift Package Manager i.p.v. CocoaPods: geen 'pod install' nodig, Xcode haalt de
# Capacitor-pakketten zelf op tijdens het bouwen.
# Let op: in Capacitor CLI 7.6 eindigt 'cap add ios --packagemanager SPM' met een fout
# (het zoekt na het aanmaken toch nog een Podfile). Het project is dan wel aangemaakt;
# 'cap sync ios' hieronder maakt het af. Daarom mag 'add' hier mislukken, en controleren
# we daarna zelf of alles er staat.
npx cap add ios --packagemanager SPM \
  || echo "Let op: 'cap add ios' gaf een foutcode (bekend bij SPM in Capacitor 7); we gaan verder met 'cap sync ios'."

PROJ=ios/App/App.xcodeproj/project.pbxproj
PLIST=ios/App/App/Info.plist
SPM=ios/App/CapApp-SPM/Package.swift
ICONSET=ios/App/App/Assets.xcassets/AppIcon.appiconset

[ -f "$PROJ" ]  || fout "'cap add ios' heeft geen Xcode-project gemaakt ($PROJ ontbreekt)"
[ -f "$PLIST" ] || fout "$PLIST ontbreekt"
[ -f "$SPM" ]   || fout "$SPM ontbreekt: het project is niet met Swift Package Manager aangemaakt"
[ -d "$ICONSET" ] || fout "$ICONSET ontbreekt"

# Webbestanden kopieren en de plugins (o.a. @capacitor/app) in Package.swift zetten.
npx cap sync ios

grep -q 'CapacitorApp' "$SPM" || fout "de plugin @capacitor/app staat niet in $SPM"
[ -f ios/App/App/public/index.html ] || fout "de webbestanden zijn niet naar ios/App/App/public gekopieerd"

# App-icoon: eigen logo i.p.v. het standaard Capacitor-icoon. Eén bestand van 1024x1024
# volstaat; Xcode maakt daar alle formaten van. Het bronbestand is gemaakt uit www/logo.svg
# (vierkant, zonder afgeronde hoeken en zonder transparantie: iOS rondt zelf af).
rm -f "$ICONSET"/*.png
cp "$ICON_SRC" "$ICONSET/AppIcon-1024.png"
cat > "$ICONSET/Contents.json" <<'JSON'
{
  "images" : [
    {
      "filename" : "AppIcon-1024.png",
      "idiom" : "universal",
      "platform" : "ios",
      "size" : "1024x1024"
    }
  ],
  "info" : {
    "author" : "xcode",
    "version" : 1
  }
}
JSON

# Versie, buildnummer, bundle-ID, naam, schermstand en een gedeeld schema.
BUILD_NUMBER="$BUILD_NUMBER" VERSION_NAME="$VERSION_NAME" node - <<'JS'
const fs = require('fs');
const path = require('path');
const plist = require('plist');

const fout = (m) => { console.error('FOUT (prepare-ios): ' + m); process.exit(1); };
const cfg = JSON.parse(fs.readFileSync('capacitor.config.json', 'utf8'));
const { BUILD_NUMBER, VERSION_NAME } = process.env;
if (!cfg.appId || !cfg.appName) fout('appId of appName ontbreekt in capacitor.config.json');

// --- Xcode-project -------------------------------------------------------------------
const projPath = 'ios/App/App.xcodeproj/project.pbxproj';
let proj = fs.readFileSync(projPath, 'utf8');

// Vervangt een bouwinstelling in alle configuraties (Debug en Release) en controleert
// dat hij ook echt gevonden is, zodat een gewijzigd Capacitor-sjabloon de build stopt
// in plaats van stilletjes een verkeerde versie op te leveren.
function zet(sleutel, waarde) {
  const re = new RegExp('(\\b' + sleutel + ' = )[^;]*;', 'g');
  let n = 0;
  proj = proj.replace(re, (_, voor) => { n++; return voor + waarde + ';'; });
  if (n < 2) fout(`${sleutel} staat ${n}x in ${projPath}; verwacht in Debug en Release`);
}
zet('MARKETING_VERSION', VERSION_NAME);
zet('CURRENT_PROJECT_VERSION', BUILD_NUMBER);
zet('PRODUCT_BUNDLE_IDENTIFIER', cfg.appId);
fs.writeFileSync(projPath, proj);

// --- Info.plist ----------------------------------------------------------------------
const plistPath = 'ios/App/App/Info.plist';
const info = plist.parse(fs.readFileSync(plistPath, 'utf8'));
if (info.CFBundleShortVersionString !== '$(MARKETING_VERSION)' || info.CFBundleVersion !== '$(CURRENT_PROJECT_VERSION)') {
  // Sjabloon gebruikt de bouwinstellingen niet (meer): dan de waarden rechtstreeks zetten.
  info.CFBundleShortVersionString = VERSION_NAME;
  info.CFBundleVersion = BUILD_NUMBER;
}
info.CFBundleDisplayName = cfg.appName;            // naam onder het icoon, zoals op Android
info.CFBundleDevelopmentRegion = 'nl';
// Alleen staand op iPhone. Op iPad blijven alle standen toegestaan: Apple weigert
// iPad-apps die niet alle standen ondersteunen, tenzij ze schermvullend verplicht zijn.
info.UISupportedInterfaceOrientations = ['UIInterfaceOrientationPortrait'];
// De app gebruikt geen eigen versleuteling; zo vraagt TestFlight daar niet bij elke build naar.
info.ITSAppUsesNonExemptEncryption = false;
fs.writeFileSync(plistPath, plist.build(info) + '\n');

// --- Gedeeld schema ------------------------------------------------------------------
// xcodebuild -scheme App heeft een schema nodig. Xcode maakt er normaal zelf een aan,
// maar op een bouwserver is een vastgelegd schema betrouwbaarder.
const schemeDir = 'ios/App/App.xcodeproj/xcshareddata/xcschemes';
const schemePath = path.join(schemeDir, 'App.xcscheme');
if (!fs.existsSync(schemePath)) {
  const m = proj.match(/^\s*([0-9A-F]{24}) \/\* App \*\/ = \{\s*isa = PBXNativeTarget;/m);
  if (!m) fout('doel "App" niet gevonden in ' + projPath);
  const ref = `<BuildableReference
               BuildableIdentifier = "primary"
               BlueprintIdentifier = "${m[1]}"
               BuildableName = "App.app"
               BlueprintName = "App"
               ReferencedContainer = "container:App.xcodeproj">
            </BuildableReference>`;
  const scheme = `<?xml version="1.0" encoding="UTF-8"?>
<Scheme
   LastUpgradeVersion = "1600"
   version = "1.7">
   <BuildAction
      parallelizeBuildables = "YES"
      buildImplicitDependencies = "YES">
      <BuildActionEntries>
         <BuildActionEntry
            buildForTesting = "YES"
            buildForRunning = "YES"
            buildForProfiling = "YES"
            buildForArchiving = "YES"
            buildForAnalyzing = "YES">
            ${ref}
         </BuildActionEntry>
      </BuildActionEntries>
   </BuildAction>
   <TestAction
      buildConfiguration = "Debug"
      selectedDebuggerIdentifier = "Xcode.DebuggerFoundation.Debugger.LLDB"
      selectedLauncherIdentifier = "Xcode.DebuggerFoundation.Launcher.LLDB"
      shouldUseLaunchSchemeArgsEnv = "YES">
   </TestAction>
   <LaunchAction
      buildConfiguration = "Debug"
      selectedDebuggerIdentifier = "Xcode.DebuggerFoundation.Debugger.LLDB"
      selectedLauncherIdentifier = "Xcode.DebuggerFoundation.Launcher.LLDB"
      launchStyle = "0"
      useCustomWorkingDirectory = "NO"
      ignoresPersistentStateOnLaunch = "NO"
      debugDocumentVersioning = "YES"
      debugServiceExtension = "internal"
      allowLocationSimulation = "YES">
      <BuildableProductRunnable
         runnableDebuggingMode = "0">
         ${ref}
      </BuildableProductRunnable>
   </LaunchAction>
   <ProfileAction
      buildConfiguration = "Release"
      shouldUseLaunchSchemeArgsEnv = "YES"
      savedToolIdentifier = ""
      useCustomWorkingDirectory = "NO"
      debugDocumentVersioning = "YES">
      <BuildableProductRunnable
         runnableDebuggingMode = "0">
         ${ref}
      </BuildableProductRunnable>
   </ProfileAction>
   <AnalyzeAction
      buildConfiguration = "Debug">
   </AnalyzeAction>
   <ArchiveAction
      buildConfiguration = "Release"
      revealArchiveInOrganizer = "YES">
   </ArchiveAction>
</Scheme>
`;
  fs.mkdirSync(schemeDir, { recursive: true });
  fs.writeFileSync(schemePath, scheme);
}
JS

# Nacontrole: stop hier als een van de aanpassingen niet is aangekomen.
grep -q "MARKETING_VERSION = ${VERSION_NAME};" "$PROJ"        || fout "versie ${VERSION_NAME} staat niet in het Xcode-project"
grep -q "CURRENT_PROJECT_VERSION = ${BUILD_NUMBER};" "$PROJ"  || fout "buildnummer ${BUILD_NUMBER} staat niet in het Xcode-project"
grep -q "PRODUCT_BUNDLE_IDENTIFIER = nl.malik.tibyaan;" "$PROJ" || fout "bundle-ID is niet nl.malik.tibyaan"
[ -f ios/App/App.xcodeproj/xcshareddata/xcschemes/App.xcscheme ] || fout "het schema 'App' ontbreekt"
[ -f "$ICONSET/AppIcon-1024.png" ] || fout "het app-icoon is niet geplaatst"

echo "iOS-project klaar: versie ${VERSION_NAME} (${BUILD_NUMBER})"
