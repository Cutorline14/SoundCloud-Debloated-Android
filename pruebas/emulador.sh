#!/bin/bash
# Abre la app en un emulador, sin cuenta, y comprueba lo que se puede sin iniciar sesión. Nunca hace fallar la compilación.
ADB=$(which adb)
P=io.github.cutorline14.scdebloated
adb(){ timeout 40 "$ADB" "$@"; } # que ninguna orden atasque la prueba
foto(){ adb exec-out screencap -p > "$1.png"; convert "$1.png" -resize 360x -quality 55 "$1.jpg"; echo "FOTO $1"; base64 -w0 "$1.jpg"; echo; echo "FIN $1"; }
abrir(){ adb shell am start -W -a android.intent.action.VIEW -d "'$1'" $P/.MainActivity >/dev/null; }
estado(){ echo "ESTADO $1: $(adb logcat -d -s SCD:I | grep Estado | tail -1 | cut -c1-700)"; }
delante(){ echo "DELANTE $1: $(adb shell dumpsys activity activities | grep -m1 -i 'ResumedActivity' | tr -d '\r')"; }
toca(){ adb shell input tap $1 $2; sleep ${3:-2}; }
atras(){ adb shell input keyevent 4; sleep ${1:-3}; }
adb logcat -G 8M
adb shell settings put global hide_error_dialogs 1; adb shell wm size 540x1200; adb shell wm density 210 # el emulador va muy justo y se queja
timeout 180 "$ADB" install -r "$(ls app/build/outputs/apk/release/*x86_64*.apk)"
adb shell pm grant $P android.permission.POST_NOTIFICATIONS
adb shell am start -W -n $P/.MainActivity >/dev/null
sleep 30; foto bienvenida; toca 270 822 6; foto inicio
abrir "https://soundcloud.com/search/sounds?q=nino%20bravo"; sleep 14; foto buscar
toca 200 304 10; estado "tras tocar el título"; foto suena
abrir "https://soundcloud.com/search/sets?q=grandes%20exitos%20rock"; sleep 9; toca 200 425 10; foto playlist
adb shell input swipe 270 900 270 400 400; sleep 3; foto filas; toca 200 600 10; estado "tras tocar en la playlist"; foto fila
atras 5; estado "atrás desde la playlist"
abrir "https://soundcloud.com/nino-bravo-official/un-beso-y-una-flor-1"; sleep 9; foto cancion
toca 472 1080 2; toca 150 665 16; foto idioma; estado "tras cambiar de idioma"; atras 3; foto trasidioma; atras 5; estado "atrás"; atras 5; estado "atrás otra vez"; atras 3; delante "al final"
adb logcat -d | grep -E 'SCD|AndroidRuntime|GeckoConsole|FATAL' | grep -vE 'Estado|AndroidRuntime: |Carga about' | cut -c1-300 | tail -40
exit 0
