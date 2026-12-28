#!/bin/bash
# Abre la app en un emulador, sin cuenta, y comprueba lo que se puede sin iniciar sesión. Nunca hace fallar la compilación.
ADB=$(which adb)
P=io.github.cutorline14.scdebloated
adb(){ timeout 40 "$ADB" "$@"; } # que ninguna orden atasque la prueba
foto(){ adb exec-out screencap -p > "$1.png"; convert "$1.png" -resize 360x -quality 55 "$1.jpg"; echo "FOTO $1"; base64 -w0 "$1.jpg"; echo; echo "FIN $1"; }
abrir(){ adb shell am start -W -a android.intent.action.VIEW -d "'$1'" $P/.MainActivity >/dev/null; }
estado(){ echo "ESTADO $1: $(adb logcat -d -s SCD:I | grep Estado | tail -1 | cut -c1-600)"; }
adb logcat -G 8M
adb shell settings put global hide_error_dialogs 1; adb shell wm size 540x1200; adb shell wm density 210 # el emulador va muy justo y se queja
timeout 180 "$ADB" install -r "$(ls app/build/outputs/apk/release/*x86_64*.apk)"
PLAY="adb shell input tap 370 1002"; OPCIONES="adb shell input tap 451 1086"   # los botones de la app
abrir "https://soundcloud.com/discover"
sleep 30; adb shell input tap 500 170; sleep 3   # cierra «Create an account», que sale solo sin sesión
abrir "https://soundcloud.com/search/sounds?q=eminem%20mockingbird"
sleep 14; adb shell input tap 198 602; sleep 9; foto sonando; estado "go 9 s"; sleep 10; foto go; estado "go 19 s"; sleep 6; estado "go 25 s"
adb shell input keyevent HOME; sleep 7; estado "go fuera de la app"
adb shell am start -n $P/.MainActivity >/dev/null; sleep 4; foto vuelta; estado vuelta
abrir "https://soundcloud.com/boywithuke/toxic"
sleep 12; adb shell input tap 64 460; sleep 10; foto suena; estado suena; sleep 5; estado "suena 5 s después"
$PLAY; sleep 3; estado "pulsado el botón de la app"
$OPCIONES; sleep 3; estado "panel abierto"; adb shell input keyevent BACK; sleep 1; estado "panel cerrado con atrás"
adb logcat -d | grep -E 'SCD|AndroidRuntime|GeckoConsole|FATAL|Widevine|MediaDrm' | grep -vE 'Estado|AndroidRuntime: |Carga about' | cut -c1-300 | tail -40
exit 0
