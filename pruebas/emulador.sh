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
toca 200 262 14; estado "suena la primera"; toca 150 1005 4; foto grande
(adb shell input swipe 460 420 120 420 2600 &) ; sleep 1.6; foto media; sleep 0.8; foto media2; sleep 0.3; for n in 1 2 3; do foto tras$n; done; sleep 5; foto nueva; estado "deslizada"
adb shell input swipe 120 420 460 420 250; sleep 7; foto atras1; estado "deslizada hacia atrás"
adb shell input swipe 400 800 150 800 120; sleep 3; estado "onda con impulso"; adb shell input swipe 400 800 150 800 2000; sleep 3; estado "onda despacio"
adb shell input swipe 270 300 270 900 250; sleep 2; adb shell input swipe 300 1005 60 1005 200; sleep 5; foto tarjeta; estado "tarjeta deslizada"
which ffmpeg >/dev/null || sudo apt-get install -y -qq ffmpeg >/dev/null 2>&1
convert -size 600x600 gradient:blue-black c.jpg
ffmpeg -v error -y -f lavfi -i "sine=400:d=60" -i c.jpg -map 0 -map 1 -c:a libmp3lame -c:v mjpeg -id3v2_version 3 -metadata title="Corta" -disposition:v attached_pic corta.mp3
ffmpeg -v error -y -f lavfi -i "sine=300:d=5400" -af "volume='0.1+0.85*abs(sin(t/500))':eval=frame" -c:a libmp3lame -b:a 96k -metadata title="Larga" larga.mp3
adb push corta.mp3 /sdcard/Music/ >/dev/null; adb push larga.mp3 /sdcard/Music/ >/dev/null
toca 472 1080 3; adb shell input swipe 270 900 270 480 2500; sleep 2; toca 270 385 5; toca 270 1090 3; toca 438 664 5; atras 3; toca 380 1080 4; foto local
toca 200 355 5; toca 150 1005 3; foto larga1; sleep 6; foto larga2; sleep 15; foto larga3; estado "larga"
adb shell input swipe 120 420 460 420 250; sleep 4; foto corta; estado "corta"; adb shell input swipe 460 420 120 420 250; sleep 1.5; foto larga4; atras 3; toca 270 1080 4; foto biblioteca
adb logcat -d | grep -E 'SCD|AndroidRuntime|GeckoConsole|FATAL' | grep -vE 'Estado|AndroidRuntime: |Carga about' | cut -c1-300 | tail -40
exit 0
