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
adb shell am start -W -n $P/.MainActivity >/dev/null
sleep 26; foto bienvenida; adb shell input tap 270 743; sleep 14; foto entrar; adb shell input tap 501 248; sleep 1; adb shell input tap 501 149; sleep 3; foto cargando
adb shell input tap 270 822; sleep 3; foto inicio
sleep 4
abrir "https://soundcloud.com/search/sounds?q=eminem%20mockingbird"; sleep 16; adb shell input tap 215 960; sleep 15; foto resultados; estado "suena a la primera"
sleep 12; estado "12 s después"
adb shell input tap 150 1005; sleep 3; foto grande
adb shell input tap 85 1090; sleep 2; adb shell input tap 200 1090; sleep 2; foto suena; estado "aleatorio y repetir pulsados"
adb shell input tap 85 1090; sleep 1; adb shell input tap 200 1090; sleep 1; adb shell input tap 200 1090; sleep 1; estado "los dos apagados"
adb shell input swipe 430 450 80 450 200; sleep 12; estado "tras deslizar la portada"
adb shell input swipe 270 300 270 900 250; sleep 2; foto playlist   # hacia abajo: se cierra
adb logcat -d | grep -E 'DIAG|debug configuration|DebugConfig' | cut -c1-260 | head -90
adb logcat -d | grep -E 'SCD|AndroidRuntime|GeckoConsole|FATAL|Widevine|MediaDrm' | grep -vE 'Estado|AndroidRuntime: |Carga about' | cut -c1-300 | tail -40
exit 0
