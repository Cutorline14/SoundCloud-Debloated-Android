#!/bin/bash
ADB=$(which adb); adb(){ timeout 40 "$ADB" "$@"; }
foto(){ adb exec-out screencap -p > $1.png; convert $1.png -resize 270x -quality 50 $1.jpg; echo "FOTO $1"; base64 -w0 $1.jpg; echo; echo "FIN $1"; }
A=io.github.cutorline14.pruebayoutube
echo "PASO instalar"; adb install -r Prueba-YouTube.apk; adb shell am start -n $A/.Pantalla >/dev/null; sleep 5; foto b1
adb shell cmd notification allow_listener $A/$A.Escucha; sleep 4; foto b2
adb shell am force-stop $A; sleep 2; adb shell cmd notification disallow_listener $A/$A.Escucha; adb shell cmd notification allow_listener $A/$A.Escucha; sleep 3
adb shell am start -n $A/.Pantalla --ez ya true >/dev/null; sleep 3; adb shell am start -n $A/.Pantalla --ez ya true >/dev/null; sleep 22
adb shell am start -n $A/.Pantalla >/dev/null; sleep 4; foto b3
adb shell pm disable-user com.google.android.youtube; adb shell am force-stop $A; sleep 3; adb shell am start -n $A/.Pantalla >/dev/null; sleep 4; adb shell am start -n $A/.Pantalla --ez ya true >/dev/null; sleep 4; adb shell input tap 540 470; sleep 4; foto b4
adb logcat -d | grep -E "PRUEBA|FATAL|AndroidRuntime: (Caused|java)" | sed 's/^/SONDA /' | cut -c1-260
exit 0
