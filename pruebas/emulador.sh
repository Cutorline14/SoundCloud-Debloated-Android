#!/bin/bash
# Abre la app en un emulador, sin cuenta, y comprueba lo que se puede sin iniciar sesión. Nunca hace fallar la compilación.
P=io.github.cutorline14.scdebloated
foto(){ adb exec-out screencap -p > "$1.png"; convert "$1.png" -resize 360x -quality 55 "$1.jpg"; echo "FOTO $1"; base64 -w0 "$1.jpg"; echo; echo "FIN $1"; }
abrir(){ adb shell am start -W -a android.intent.action.VIEW -d "'$1'" $P/.MainActivity >/dev/null; }
pulsar(){ # pulsa un botón de la app por su nombre
  adb shell uiautomator dump /sdcard/v.xml >/dev/null 2>&1
  local z; z=$(adb shell cat /sdcard/v.xml | grep -oP "content-desc=\"$1\"[^>]*bounds=\"\[\K[0-9,\]\[]+" | head -1 | tr '][,' '   ')
  set -- $z; [ -n "$4" ] && adb shell input tap $((($1+$3)/2)) $((($2+$4)/2)) || echo "No encuentro el botón"
}
estado(){ echo "ESTADO $1: $(adb logcat -d -s SCD:I | grep Estado | tail -1 | cut -c1-600)"; }
adb logcat -G 8M
adb install -r "$(ls app/build/outputs/apk/release/*x86_64*.apk)"
adb shell am start -W -n $P/.MainActivity
sleep 45; foto inicio; estado inicio
abrir "https://soundcloud.com/search/sounds?q=eminem%20mockingbird"
sleep 15; foto buscar; estado buscar
abrir "https://soundcloud.com/boywithuke/toxic"
sleep 15; foto cancion; estado cancion
adb logcat -d | grep -E 'SCD|AndroidRuntime|GeckoConsole|FATAL' | grep -v Estado | tail -60
exit 0
