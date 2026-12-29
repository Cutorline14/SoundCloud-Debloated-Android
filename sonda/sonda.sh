#!/bin/bash
ADB=$(which adb); adb(){ timeout 40 "$ADB" "$@"; }
foto(){ adb exec-out screencap -p > $1.png; convert $1.png -resize 270x -quality 50 $1.jpg; echo "FOTO $1"; base64 -w0 $1.jpg; echo; echo "FIN $1"; }
sonda(){ adb shell "CLASSPATH=/data/local/tmp/classes.dex app_process / Sonda $1 $2 '$3'" 2>&1 | grep -vE "^WARNING|^$" | cut -c1-300 | sed '/SONDA/!s/^/SONDA! /' | head -8; adb shell dumpsys media_session | grep -E "package=com.google|state=Playback|description=" | head -6 | sed 's/^ */SONDA dump /' | cut -c1-260; }
di(){ echo "PASO $*"; }
adb push classes.dex /data/local/tmp/ >/dev/null
Y=com.google.android.youtube; M=com.google.android.apps.youtube.music
di paquetes; for p in $Y $M; do echo "SONDA $p $(adb shell dumpsys package $p | grep -m1 versionName)"; adb shell pm grant $p android.permission.POST_NOTIFICATIONS; done
adb shell cmd package query-services -a android.media.browse.MediaBrowserService 2>/dev/null | grep -E "name=.*youtube" | sort -u | sed 's/^/SONDA servicio /' | head
di abrir YouTube; adb shell am start -a android.intent.action.VIEW -d "https://www.youtube.com/watch?v=aqz-KE-bpKQ" -p $Y >/dev/null; sleep 25; foto yt1; sonda
sleep 12; foto yt2; sonda
di uri; sonda $Y uri "https://www.youtube.com/watch?v=M7lc1UVf-VE"; sleep 8; sonda; di busca; sonda $Y busca "Big Buck Bunny"; sleep 6; sonda; foto yt3
di apagada; adb shell input keyevent 223; sleep 6; sonda; sonda $Y play; sleep 5; sonda
di intent con la pantalla apagada; adb shell am start -a android.intent.action.VIEW -d "https://www.youtube.com/watch?v=M7lc1UVf-VE" -p $Y >/dev/null; sleep 12; sonda; adb shell input keyevent 224; adb shell wm dismiss-keyguard; sleep 3; foto yt4; sonda
adb shell am force-stop $Y
di Music; adb shell "am start -a android.media.action.MEDIA_PLAY_FROM_SEARCH --es query 'nino bravo libre' -p $M" >/dev/null; sleep 25; foto ym1; sonda; adb shell am start -a android.intent.action.VIEW -d "https://music.youtube.com/watch?v=aqz-KE-bpKQ" -p $M >/dev/null; sleep 15; foto ym2; sonda
exit 0
