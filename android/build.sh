#!/usr/bin/env bash
# La password della chiave di firma non sta nel codice: impostala prima con  export KEYSTORE_PASS=...
: "${KEYSTORE_PASS:?Imposta KEYSTORE_PASS con la password della chiave di firma}"
# Costruisce l'APK firmato senza Gradle: aapt + javac + dx + zipalign + apksigner.
set -euo pipefail
cd "$(dirname "$0")"
SDK_JAR=/usr/lib/android-sdk/platforms/android-23/android.jar
OUT=build
NAME=${1:-StilePerfetto}
rm -rf "$OUT" && mkdir -p "$OUT/gen" "$OUT/classes"

# 1. Risorse -> R.java
aapt package -f -m -J "$OUT/gen" -M AndroidManifest.xml -S res -I "$SDK_JAR"

# 2. Compilazione Java (bytecode 8, compatibile con dx)
javac -nowarn -Xlint:-options -source 8 -target 8 -bootclasspath "$SDK_JAR" -classpath "$SDK_JAR" \
  -d "$OUT/classes" $(find src "$OUT/gen" -name '*.java')

# 3. Bytecode -> classes.dex
dalvik-exchange --dex --min-sdk-version=21 --output="$OUT/classes.dex" "$OUT/classes"

# 4. Pacchetto con risorse e assets
aapt package -f -M AndroidManifest.xml -S res -A assets -I "$SDK_JAR" -F "$OUT/unsigned.apk"
(cd "$OUT" && aapt add unsigned.apk classes.dex > /dev/null)

# 5. Allineamento e firma
zipalign -f -p 4 "$OUT/unsigned.apk" "$OUT/aligned.apk"
if [ ! -f keystore.jks ]; then
  keytool -genkeypair -keystore keystore.jks -alias stileperfetto -keyalg RSA -keysize 2048 \
    -validity 10000 -storepass "$KEYSTORE_PASS" -keypass "$KEYSTORE_PASS" \
    -dname "CN=StilePerfetto, O=StilePerfetto, C=IT" > /dev/null 2>&1
fi
apksigner sign --ks keystore.jks --ks-key-alias stileperfetto --ks-pass env:KEYSTORE_PASS \
  --key-pass env:KEYSTORE_PASS --min-sdk-version 21 --out "$OUT/$NAME.apk" "$OUT/aligned.apk"
apksigner verify --print-certs "$OUT/$NAME.apk" | head -3
ls -la "$OUT/$NAME.apk"
