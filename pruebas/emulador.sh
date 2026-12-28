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
which ffmpeg >/dev/null || sudo apt-get install -y -qq ffmpeg >/dev/null 2>&1
for n in 1 2 3; do
  convert -size 600x600 gradient:"hsl($((n*110)),80%,45%)"-black c.jpg
  ffmpeg -v error -y -f lavfi -i "sine=$((200*n)):d=60" -i c.jpg -map 0 -map 1 -af "volume='0.15+0.8*abs(sin(t/6))':eval=frame" -c:a libmp3lame -c:v mjpeg -id3v2_version 3 -metadata title="Prueba $n" -metadata artist="Artista $n" -disposition:v attached_pic "p$n.mp3"
  adb push "p$n.mp3" "/sdcard/Music/" >/dev/null
done
ffmpeg -v error -y -f lavfi -i "sine=300:d=20" suelta.wav; adb push suelta.wav "/sdcard/Music/Grupo - Sin datos.wav" >/dev/null
toca 200 304 12; estado "suena la web"
toca 472 1080 3; adb shell input swipe 270 900 270 480 500; sleep 2; foto opciones; toca 270 465 5; foto carpeta1; toca 270 1090 3; foto carpeta2; toca 438 664 5; foto carpeta3
atras 3; toca 380 1080 4; foto local
toca 200 260 6; estado "canción del móvil"; foto sonando; toca 150 1005 5; foto grande
adb shell input swipe 400 800 200 800 800; sleep 1; foto arrastrada; sleep 2; estado "arrastrada"
toca 430 975 4; estado "botón siguiente"
adb shell input keyevent 223; sleep 8; estado "apagada: sigue"; adb shell cmd media_session dispatch next; sleep 5; estado "siguiente apagada"; adb shell input keyevent 87; sleep 6; estado "siguiente con tecla"
adb shell input keyevent 224; adb shell wm dismiss-keyguard; sleep 3; foto vuelta
toca 270 400 3; foto pausa; estado "pausada"; atras 3; foto lista2
abrir "https://soundcloud.com/search/sounds?q=nino%20bravo"; sleep 9; foto web1; toca 200 262 10; estado "otra vez la web"; foto web
abrir "https://soundcloud.com/search/people?q=estopa"; sleep 9; foto gente
adb logcat -d | grep -E 'SCD|AndroidRuntime|GeckoConsole|FATAL' | grep -vE 'Estado|AndroidRuntime: |Carga about' | cut -c1-300 | tail -40
exit 0
