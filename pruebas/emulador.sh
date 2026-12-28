#!/bin/bash
# Abre la app en un emulador, sin cuenta, y comprueba lo que se puede sin iniciar sesión. Nunca hace fallar la compilación.
ADB=$(which adb)
P=io.github.cutorline14.scdebloated
adb(){ timeout 40 "$ADB" "$@"; } # que ninguna orden atasque la prueba
foto(){ adb exec-out screencap -p > "$1.png"; convert "$1.png" -resize 360x -quality 55 "$1.jpg"; echo "FOTO $1"; base64 -w0 "$1.jpg"; echo; echo "FIN $1"; }
abrir(){ adb shell am start -W -a android.intent.action.VIEW -d "'$1'" $P/.MainActivity >/dev/null; }
pulsar(){ # pulsa un botón de la app por su nombre
  adb shell uiautomator dump /sdcard/v.xml >/dev/null 2>&1
  local z; z=$(adb shell cat /sdcard/v.xml | grep -oP "content-desc=\"$1\"[^>]*bounds=\"\[\K[0-9,\]\[]+" | head -1 | tr '][,' '   ')
  set -- $z; [ -n "$4" ] && adb shell input tap $((($1+$3)/2)) $((($2+$4)/2)) || echo "No encuentro el botón"
}
estado(){ echo "ESTADO $1: $(adb logcat -d -s SCD:I | grep Estado | tail -1 | cut -c1-600)"; }
adb logcat -G 8M
adb shell settings put global hide_error_dialogs 1; adb shell wm size 540x1200; adb shell wm density 210 # el emulador va muy justo y se queja
timeout 180 "$ADB" install -r "$(ls app/build/outputs/apk/release/*x86_64*.apk)"
abrir "https://soundcloud.com/boywithuke/toxic"
sleep 28; adb shell input tap 500 170; sleep 3   # cierra «Create an account», que sale solo sin sesión
foto cancion; adb shell input tap 64 460; sleep 9   # el play grande de la web
foto suena; estado suena; sleep 6; estado "suena 6 s después"
pulsar "Pause"; sleep 3; estado pausa; pulsar "Play"; sleep 5; estado "otra vez"
adb shell input keyevent HOME; sleep 15; estado "15 s fuera de la app"
adb shell am start -n $P/.MainActivity >/dev/null; sleep 4
abrir "https://soundcloud.com/search/sounds?q=eminem%20mockingbird"
sleep 14; foto sonando; adb shell input tap 198 602   # la segunda: Go+ con YouTube
sleep 18; foto go; estado go; sleep 6; estado "go 6 s después"
adb shell input keyevent HOME; sleep 6; estado "go fuera de la app"; sleep 5; estado "11 s fuera"
adb shell am start -n $P/.MainActivity >/dev/null; sleep 4; estado vuelta
pulsar "Options"; sleep 3; foto vuelta; estado "panel abierto"; adb shell input keyevent BACK; sleep 2; estado "panel cerrado con atrás"
abrir "https://soundcloud.com/discover"; sleep 8
adb shell input tap 442 65; sleep 12; foto entrar
adb shell input tap 270 446; sleep 15; foto google
adb logcat -d | grep -E 'SCD|AndroidRuntime|GeckoConsole|FATAL|Widevine|MediaDrm' | grep -vE 'Estado|AndroidRuntime: |Carga about' | cut -c1-300 | tail -40
exit 0
