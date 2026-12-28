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
adb shell settings put global hide_error_dialogs 1 # el emulador va muy justo y se queja
timeout 180 "$ADB" install -r "$(ls app/build/outputs/apk/release/*x86_64*.apk)"
adb shell am start -W -n $P/.MainActivity >/dev/null
sleep 30; adb shell input tap 885 190; sleep 12; foto entrar
adb shell input tap 540 873; sleep 20; foto google; adb shell input keyevent BACK; sleep 2
adb logcat -d -s SCD:I | grep DIAG | tail -2 | cut -c1-2500
adb shell pm clear $P; sleep 2   # empieza de cero
abrir "https://soundcloud.com/boywithuke/toxic"
sleep 24; adb shell input tap 129 978   # el play grande de la web
sleep 8; foto suena; estado suena; sleep 6; estado "suena 6 s después"
adb shell input tap 1000 405; sleep 2   # cierra «Create an account», si ha salido
pulsar "Pause"; sleep 4; estado pausa; pulsar "Play"; sleep 6; estado "otra vez"
adb shell input keyevent HOME; sleep 15; estado "15 s fuera de la app"
adb shell am start -n $P/.MainActivity >/dev/null; sleep 6; foto sonando
pulsar "Options"; sleep 4; estado "panel abierto"; adb shell input keyevent BACK; sleep 3; estado "panel cerrado con atrás"
abrir "https://soundcloud.com/search/sounds?q=eminem%20mockingbird"
sleep 20; adb shell input tap 396 1266   # la segunda: Go+ con YouTube
sleep 20; foto go; estado go; sleep 6; estado "go 6 s después"
adb shell input keyevent HOME; sleep 6; estado "go fuera de la app"; sleep 5; estado "11 s fuera"
adb shell am start -n $P/.MainActivity >/dev/null; sleep 5; foto vuelta; estado vuelta
adb logcat -d | grep -E 'SCD|AndroidRuntime|GeckoConsole|FATAL|Widevine|MediaDrm' | grep -vE 'Estado|DIAG|AndroidRuntime: |Carga about' | cut -c1-300 | tail -40
exit 0
