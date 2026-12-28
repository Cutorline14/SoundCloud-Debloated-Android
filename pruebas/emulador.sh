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
adb shell am start -W -n $P/.MainActivity >/dev/null; sleep 4; foto cargando
sleep 26; foto bienvenida; adb shell input tap 270 860; sleep 14; foto entrar; adb shell input keyevent BACK; sleep 1
adb shell am force-stop $P; sleep 2; adb shell am start -W -n $P/.MainActivity >/dev/null; sleep 28; adb shell input tap 270 935; sleep 3; foto inicio
abrir "https://soundcloud.com/boywithuke/sets/serotonin-dreams"; sleep 14; foto playlist
adb shell input tap 300 760; sleep 9; estado "canción de la playlist"; foto suena
adb shell input swipe 300 1030 60 1030 200; sleep 5; estado "tras deslizar la tarjeta"
adb shell input tap 200 1030; sleep 3; adb shell input tap 90 1120; sleep 2; foto grande; estado "aleatorio pulsado"
adb shell input swipe 430 450 80 450 200; sleep 5; estado "tras deslizar la portada"; adb shell input keyevent BACK; sleep 1
adb shell input tap 200 1150; sleep 5; foto buscador; adb shell input text eminem%smockingbird; adb shell input keyevent 66; sleep 12; foto resultados
adb shell input keyevent HOME; sleep 6; estado "fuera de la app"
adb logcat -d | grep -E 'SCD|AndroidRuntime|GeckoConsole|FATAL|Widevine|MediaDrm' | grep -vE 'Estado|AndroidRuntime: |Carga about' | cut -c1-300 | tail -40
exit 0
