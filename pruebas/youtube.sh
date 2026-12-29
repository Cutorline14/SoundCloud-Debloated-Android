foto(){ timeout 40 adb exec-out screencap -p > $1.png; convert $1.png -resize 360x -quality 50 $1.jpg; echo "FOTO $1"; base64 -w0 $1.jpg; echo; echo "FIN $1"; }
ses(){ echo "== $1"; timeout 40 adb shell dumpsys media_session | grep -E "package=|active=|state=PlaybackState|description=|Media button session|queueTitle" | cut -c1-260; }
echo LANG
adb shell pm list packages | grep -iE "youtube|music"
for p in com.google.android.youtube com.google.android.apps.youtube.music; do echo "PAQUETE $p"; adb shell dumpsys package $p | grep -E "versionName|MediaBrowserService|MediaSessionService|MEDIA_PLAY_FROM_SEARCH|MediaLibraryService" -A2 | head -30; done
adb shell am start -a android.intent.action.VIEW -d "https://www.youtube.com/watch?v=dQw4w9WgXcQ" com.google.android.youtube; sleep 45; foto yt1; ses "YouTube tras abrir"
adb shell input keyevent 4; sleep 5; foto yt2
adb shell am start -a android.intent.action.VIEW -d "https://www.youtube.com/watch?v=dQw4w9WgXcQ" com.google.android.youtube; sleep 25; foto yt3; ses "YouTube 2"
adb shell input keyevent 223; sleep 6; ses "YouTube, pantalla apagada"
adb shell am start -a android.intent.action.VIEW -d "https://www.youtube.com/watch?v=9bZkp7q19f0" com.google.android.youtube; sleep 15; ses "otro video con la pantalla apagada"
adb shell input keyevent 224; adb shell wm dismiss-keyguard; sleep 5; foto yt4; ses "encendida"
adb shell am force-stop com.google.android.youtube
adb shell am start -a android.intent.action.VIEW -d "https://music.youtube.com/watch?v=dQw4w9WgXcQ" com.google.android.apps.youtube.music; sleep 30; foto ytm; ses "YouTube Music"
exit 0
