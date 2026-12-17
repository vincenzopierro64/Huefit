#!/usr/bin/env bash
# AAB per Google Play: aapt2 (formato proto) + javac + dx + bundletool + jarsigner
set -euo pipefail
APK=/home/claude/apk
SDK_JAR=/usr/lib/android-sdk/platforms/android-23/android.jar
W=/home/claude/aab/work
rm -rf $W && mkdir -p $W/flat $W/gen $W/classes $W/base/manifest $W/base/dex
aapt2 compile --dir $APK/res -o $W/flat/res.zip
aapt2 link --proto-format -o $W/proto.apk -I $SDK_JAR --manifest $APK/AndroidManifest.xml -A $APK/assets \
  --java $W/gen --auto-add-overlay $W/flat/res.zip
javac -nowarn -Xlint:-options -source 8 -target 8 -bootclasspath $SDK_JAR -classpath $SDK_JAR \
  -d $W/classes $(find $APK/src $W/gen -name '*.java')
dalvik-exchange --dex --min-sdk-version=21 --output=$W/base/dex/classes.dex $W/classes
(cd $W && mkdir u && cd u && unzip -q ../proto.apk)
mv $W/u/AndroidManifest.xml $W/base/manifest/
mv $W/u/resources.pb $W/base/
[ -d $W/u/res ] && mv $W/u/res $W/base/
[ -d $W/u/assets ] && mv $W/u/assets $W/base/
(cd $W/base && zip -qr ../base.zip .)
java -jar /home/claude/tools/bundletool.jar build-bundle --modules=$W/base.zip --output=$W/HueFit-unsigned.aab
cp $W/HueFit-unsigned.aab $W/HueFit.aab
jarsigner -sigalg SHA256withRSA -digestalg SHA-256 -keystore "$KEYSTORE" -storepass "$KEYSTORE_PASS" -keypass "$KEYSTORE_PASS" $W/HueFit.aab stileperfetto > /dev/null
jarsigner -verify $W/HueFit.aab | tail -1
java -jar /home/claude/tools/bundletool.jar validate --bundle=$W/HueFit.aab | head -5
ls -la $W/HueFit.aab
