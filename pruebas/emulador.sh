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
# Espera a que suene algo, hasta 90 segundos
suene(){ for n in $(seq 45); do adb logcat -d -s SCD:I | grep Estado | tail -1 | grep -q '"suena":true' && return; sleep 2; [ $((n % 6)) = 0 ] && toca 200 262; done; }
# Toca lo que tenga ese texto, esté donde esté
pulsa(){ adb shell uiautomator dump /sdcard/v.xml >/dev/null; local d=$(adb shell cat /sdcard/v.xml | grep -oP "text=\"$1\"[^>]*bounds=\"\K[^\"]+" | head -1 | tr -c '0-9\n' ' '); set -- $d; echo "PULSA $d"; [ -n "$4" ] && toca $((($1+$3)/2)) $((($2+$4)/2)) 0; }
adb logcat -G 8M
adb shell settings put global hide_error_dialogs 1; adb shell wm size 540x1200; adb shell wm density 210 # el emulador va muy justo y se queja
timeout 180 "$ADB" install -r "$(ls app/build/outputs/apk/release/*x86_64*.apk)"
adb shell pm grant $P android.permission.POST_NOTIFICATIONS
adb shell am start -W -n $P/.MainActivity >/dev/null
sleep 30; foto bienvenida; toca 270 822 1; foto estreno_cargando; sleep 25; foto estreno_continuar; pulsa "Continue"; sleep 1; foto inicio
toca 475 1100 3; adb shell input swipe 270 900 270 300 300; sleep 2; foto opciones; atras 2; foto tras_opciones
abrir "https://soundcloud.com/search/sounds?q=nino%20bravo"; sleep 14; foto buscar
toca 200 262 4; suene; sleep 6; estado "suena la primera"; toca 150 1005 5; foto grande
adb shell input motionevent DOWN 270 400; sleep 1; foto pulsada; adb shell input motionevent UP 270 400; sleep 3; estado "en pausa"; foto pausa
toca 270 400 4; estado "otra vez sonando"
mando(){ adb shell cmd statusbar expand-notifications; sleep 3; adb shell uiautomator dump /sdcard/v.xml >/dev/null; local d=$(adb shell cat /sdcard/v.xml | grep -oP "content-desc=\"$1\"[^>]*bounds=\"\K[^\"]+" | head -1 | tr -c '0-9\n' ' '); set -- $d; echo "MANDO $d"; [ -n "$4" ] && toca $((($1+$3)/2)) $((($2+$4)/2)) 2; [ -n "$FOTO" ] && foto $FOTO; adb shell cmd statusbar collapse; sleep 1; echo "LUEGO $(adb logcat -d -s SCD:I | grep Estado | tail -1 | grep -oE '"(aleatorio|repetir|suena)":[^,}]*' | tr '\n' ' ') $(adb shell dumpsys media_session | grep -A25 SCDebloated | grep -m1 -oE 'custom actions=.*')"; }
mando Shuffle; mando Repeat; FOTO=mandos; mando Repeat; FOTO=; mando Repeat; mando Shuffle
toca 312 1077 5; foto comentarios
toca 85 392 5; foto siguiendo; toca 85 392 2
toca 215 392 60; foto traducidos
toca 200 1080 4; foto escribiendo; adb shell input text "prueba"; sleep 2; foto escrito
atras 2; foto sin_teclado; toca 490 1080 2; foto sin_sesion
atras 2; foto cerrados
adb logcat -d | grep -E 'SCD|AndroidRuntime|GeckoConsole|FATAL' | grep -vE 'Estado|AndroidRuntime: |Carga about' | cut -c1-300 | tail -40
exit 0
