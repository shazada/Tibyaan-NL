#!/usr/bin/env bash
# Genereert het Android-project (map android/) vanuit www/ met Capacitor.
# De map android/ staat bewust niet in git: hij wordt bij elke build opnieuw gemaakt.
# Gebruik: scripts/prepare-android.sh [versionCode] [versionName]
set -euo pipefail
cd "$(dirname "$0")/.."

VERSION_CODE="${1:-1}"
VERSION_NAME="${2:-$(node -p "require('./package.json').version")}"

rm -rf android

# Versienummer zichtbaar maken in de app (Instellingen)
echo "window.APP_VERSION='${VERSION_NAME}';" > www/version.js

npx cap add android

# Versienummer
sed -i "s/versionCode 1\$/versionCode ${VERSION_CODE}/; s/versionName \"1.0\"/versionName \"${VERSION_NAME}\"/" android/app/build.gradle

# Vaste test-sleutel: elke build krijgt dezelfde handtekening, zodat een nieuwe APK
# over de vorige heen geinstalleerd kan worden.
cat >> android/app/build.gradle <<'GRADLE'

android {
    signingConfigs {
        debug {
            storeFile rootProject.file('../ci/debug.keystore')
            storePassword 'android'
            keyAlias 'androiddebugkey'
            keyPassword 'android'
        }
    }
}
GRADLE

# App-icoon: eigen logo i.p.v. het standaard Capacitor-icoon
RES=android/app/src/main/res
rm -rf "$RES/mipmap-anydpi-v26"
for d in mdpi hdpi xhdpi xxhdpi xxxhdpi; do
  rm -f "$RES/mipmap-$d"/ic_launcher*.png
  cp "res/android/$d.png" "$RES/mipmap-$d/ic_launcher.png"
  cp "res/android/$d.png" "$RES/mipmap-$d/ic_launcher_round.png"
done

# Alleen staand, zoals in de oude Cordova-config
sed -i 's/android:name=".MainActivity"/android:name=".MainActivity" android:screenOrientation="portrait"/' android/app/src/main/AndroidManifest.xml

echo "Android-project klaar: versie ${VERSION_NAME} (${VERSION_CODE})"
