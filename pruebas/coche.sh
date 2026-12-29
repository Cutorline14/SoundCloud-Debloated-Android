#!/bin/bash
ADB=$(which adb); P=io.github.cutorline14.scdebloated
adb(){ timeout 40 "$ADB" "$@"; }
foto(){ adb exec-out screencap -p > "$1.png"; convert "$1.png" -resize 640x -quality 60 "$1.jpg"; echo "FOTO $1"; base64 -w0 "$1.jpg"; echo; echo "FIN $1"; }
estado(){ echo "ESTADO $1: $(adb logcat -d -s SCD:I | grep Estado | tail -1 | cut -c1-600)"; adb shell dumpsys media_session | grep -A25 "SCDebloated" | grep -E "state=|metadata|description|custom" | head -6; }
pulsa(){ adb shell uiautomator dump /sdcard/v.xml >/dev/null; adb pull /sdcard/v.xml v.xml >/dev/null 2>&1
  read x y < <(python3 - "$1" <<'P'
import re,sys
t=open('v.xml',encoding='utf8').read()
for n in re.findall(r'<node[^>]*>',t):
    if re.search(r'(text|content-desc)="(%s)"'%sys.argv[1],n,re.I):
        a,b,c,d=map(int,re.search(r'bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]',n).groups()); print((a+c)//2,(b+d)//2); break
P
  ); echo "PULSA $1 -> $x $y"; [ -n "$x" ] && adb shell input tap $x $y; x=; y=; }
coche(){ adb shell am start -a android.car.intent.action.MEDIA_TEMPLATE -e android.car.intent.extra.MEDIA_COMPONENT $P/$P.Servicio; }
suene(){ for n in $(seq 40); do adb logcat -d -s SCD:I | grep Estado | tail -1 | grep -q '"suena":true' && return; sleep 2; done; }
adb logcat -G 8M; adb shell settings put global hide_error_dialogs 1
timeout 240 "$ADB" install -r "$(ls app/build/outputs/apk/release/*x86_64*.apk)"
adb shell am start -W -n $P/.MainActivity; sleep 35; foto app_bienvenida
pulsa "Continue without an account|Seguir sin cuenta|.*without.*account.*"; sleep 8; foto app_ajustes
adb shell input keyevent 4; sleep 8; foto app_inicio
adb shell input keyevent 3; sleep 6
registro(){ adb logcat -d | grep -E ' SCD |AndroidRuntime: |FATAL' | grep -vE 'Estado|Carga about|uiautomator|using default|AndroidRuntime: (VM|Shut|Call|Leav)' | cut -c1-520 | tail -60; }
# Sin cuenta, el primer toque abre la ventana de entrar: se insiste, como en la prueba del móvil
insiste(){ for n in 1 2 3 4 5; do coche >/dev/null; sleep 4; pulsa "Likes|Me gusta"; for k in 1 2 3 4 5 6; do sleep 2; adb logcat -d -s SCD:I | grep Estado | tail -1 | grep -q '"suena":true' && { echo "SONO AL TOQUE $n"; return; }; done; done; echo "NO SONO"; }
coche; sleep 8; foto coche_inicio
insiste; sleep 5; estado "desde el coche"; pulsa "Likes|Me gusta"; coche; sleep 3; pulsa "Likes|Me gusta"; sleep 4; estado "tocado otra vez: tiene que seguir sonando"
adb shell input keyevent 127; sleep 4; estado "pausa"; adb shell input keyevent 126; sleep 5; estado "sigue"; adb shell input keyevent 87; sleep 14; estado "siguiente"
registro
echo "=== EN FRIO"; adb shell am force-stop $P; adb logcat -c; sleep 3; insiste; sleep 5; estado "en frio"
registro
exit 0
