#!/bin/bash
# Compila la app de prueba sin Gradle: son dos archivos y no tiene recursos
set -e
P=$(ls -d $ANDROID_HOME/platforms/android-3[5-6] | tail -1)/android.jar; B=$(ls -d $ANDROID_HOME/build-tools/3[4-6]* | tail -1); S=$(mktemp -d)
mkdir $S/clases
$B/aapt2 link --manifest prueba/AndroidManifest.xml -I $P -o $S/base.apk
javac -source 11 -target 11 -cp $P -d $S/clases $(find prueba/src -name '*.java')
$B/d8 --release --min-api 29 --lib $P --output $S $(find $S/clases -name '*.class')
(cd $S && zip -q base.apk classes.dex)
$B/zipalign -f 4 $S/base.apk $S/alineada.apk
K=${CLAVE:-$S/k.jks}
[ -f $K ] || keytool -genkeypair -keystore $K -storepass prueba -keypass prueba -alias p -keyalg RSA -validity 3650 -dname CN=Prueba 2>/dev/null
$B/apksigner sign --ks $K --ks-pass pass:prueba --out Prueba-YouTube.apk $S/alineada.apk
ls -la Prueba-YouTube.apk
