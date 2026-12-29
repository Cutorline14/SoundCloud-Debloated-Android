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
pulsa "Continue without an account|Seguir sin cuenta|.*without.*account.*"; sleep 28; pulsa "Continue"; sleep 5; foto app_inicio
adb shell input keyevent 3; sleep 4
registro(){ adb logcat -d | grep -E ' SCD |AndroidRuntime: |FATAL' | grep -vE 'Estado|Carga about|uiautomator|using default|AndroidRuntime: (VM|Shut|Call|Leav|>>>)|Aviso (onda|comentarios)|skipSegments' | cut -c1-420 | tail -40; }
# Lo que se lee en la pantalla, y tocar lo que haya en una fila
textos(){ adb shell uiautomator dump /sdcard/v.xml >/dev/null; echo "TEXTOS $1: $(adb shell cat /sdcard/v.xml | grep -oP 'text="\K[^"]+' | head -24 | tr '\n' '|')"; }
fila(){ adb shell uiautomator dump /sdcard/v.xml >/dev/null; adb pull /sdcard/v.xml v.xml >/dev/null 2>&1
  read x y t < <(python3 - "$1" <<'P'
import re,sys
t=open('v.xml',encoding='utf8').read(); v=[]
for n in re.findall(r'<node[^>]*>',t):
    m=re.search(r'text="([^"]+)"',n); b=list(map(int,re.search(r'bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]',n).groups()))
    if m and re.search(r'resource-id="[^"]*:id/title"',n) and b[1]>170 and b[3]<690: v.append((b,m[1]))
if len(v)>int(sys.argv[1]): b,m=v[int(sys.argv[1])]; print((b[0]+b[2])//2,(b[1]+b[3])//2,m)
P
  ); echo "FILA $1 -> $x $y $t"; [ -n "$x" ] && adb shell input tap $x $y; x=; y=; t=; }
sono(){ suene; sleep 5; estado "$1"; }
coche; sleep 8; foto coche_inicio; textos inicio
pulsa "Likes|Me gusta"; sleep 9; foto coche_likes; textos "me gusta"
fila 2; sono "tercera fila de me gusta"
coche; sleep 4; adb shell input keyevent 4; sleep 3; coche; sleep 4; textos "de vuelta"; pulsa "Playlists"; sleep 9; foto coche_playlists; textos playlists
fila 1; sleep 9; foto coche_dentro; textos "dentro de la primera playlist"
pulsa "Play|Reproducir"; sleep 10; sono "la playlist desde el principio"
coche; sleep 5; fila 5; sleep 12; sono "otra canción de la playlist"
# Aleatorio en la app: se enciende desde el reproductor y se pasan las canciones de la playlist
cual(){ adb logcat -d -s SCD:I | grep Estado | tail -1 | grep -oE '"(aleatorio|suena|titulo|ruta)":("[^"]*"|[^,}]*)' | tr '\n' ' '; }
adb shell am start -n $P/.MainActivity >/dev/null; sleep 6; adb shell uiautomator dump /sdcard/v.xml >/dev/null; foto app_antes; adb shell input tap 300 560; sleep 5; foto app_grande
pulsa "Shuffle|Aleatorio"; sleep 5; echo "ALEATORIO $(cual)"
for n in $(seq 14); do adb shell input keyevent 87; sleep 5; echo "PASO $n $(cual)"; done
adb logcat -d | grep -a "Aviso baraja" | tail -3 | cut -c1-200
exit 0
