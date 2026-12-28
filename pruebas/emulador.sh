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
abrir "https://soundcloud.com/boywithuke/toxic"
sleep 32; adb shell input tap 500 170; sleep 3   # cierra «Create an account», que sale solo sin sesión
adb shell input tap 64 460; sleep 8; estado suena; foto suena
adb shell dumpsys notification --noredact | grep -A25 "pkg=$P" | grep -E 'android.title|android.text=|category|flags=' | head -6
adb shell dumpsys media_session | grep -A14 "SCDebloated" | grep -E 'state=|description=|active=' | head -5
adb shell input tap 150 1002; sleep 3; foto grande; adb shell input tap 330 760; sleep 1; estado "tras tocar la barra de tiempo"
adb shell input keyevent HOME; sleep 20; estado "20 s fuera"; adb shell cmd statusbar expand-notifications; sleep 3; foto notificacion; adb shell cmd statusbar collapse
adb shell input keyevent KEYCODE_MEDIA_PAUSE; sleep 3; estado "pausa de auriculares"; adb shell input keyevent KEYCODE_MEDIA_PLAY; sleep 4; estado "play de auriculares"
adb shell input keyevent KEYCODE_POWER; sleep 25; estado "25 s con la pantalla apagada"; adb shell input keyevent KEYCODE_WAKEUP; adb shell input keyevent 82; sleep 1
adb shell am start -n $P/.MainActivity >/dev/null; sleep 3; adb shell input keyevent BACK; sleep 2
adb shell input tap 411 1086; sleep 3; foto ajustes; adb shell input tap 448 245; sleep 5; foto purpura
adb shell input tap 200 765; sleep 9; foto ublock; adb shell input keyevent BACK; sleep 2; foto opciones
adb logcat -d | grep -E 'SCD|AndroidRuntime|GeckoConsole|FATAL|Widevine|MediaDrm' | grep -vE 'Estado|AndroidRuntime: |Carga about' | cut -c1-300 | tail -40
exit 0
