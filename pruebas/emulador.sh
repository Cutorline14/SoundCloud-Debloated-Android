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
toca 200 304 9; estado "normal sonando"
adb shell input keyevent 223; sleep 6; estado "normal, pantalla apagada"
adb shell input keyevent 127; sleep 2; adb shell input keyevent 126; sleep 3; estado "normal, pausa y play apagada"
adb shell input keyevent 224; sleep 2; foto bloqueo; adb shell wm dismiss-keyguard; sleep 2
toca 200 420 1.5; adb shell input keyevent 223; sleep 3; estado "YouTube, pantalla apagada"
adb shell input keyevent 126; sleep 5; estado "YouTube, play apagada"
adb shell dumpsys media_session | grep -m3 -E "description=|state=Playback" | cut -c1-200 | sed 's/^/SESION /'
adb shell input keyevent 224; sleep 1.5; foto encendida; estado "YouTube, pantalla encendida"; delante "encendida"
adb shell dumpsys window | grep -m2 -E "isKeyguardShowing|KeyguardShowing|showing=" | sed 's/^/SESION /'
adb logcat -d | grep -E 'SCD|AndroidRuntime|GeckoConsole|FATAL' | grep -vE 'Estado|AndroidRuntime: |Carga about' | cut -c1-300 | tail -40
exit 0
