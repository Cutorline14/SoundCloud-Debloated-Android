#!/bin/bash
ADB=$(which adb); adb(){ timeout 40 "$ADB" "$@"; }
foto(){ adb exec-out screencap -p > $1.png; convert $1.png -resize 270x -quality 50 $1.jpg; echo "FOTO $1"; base64 -w0 $1.jpg; echo; echo "FIN $1"; }
mira(){ echo "SONDA delante $(adb shell dumpsys activity activities | grep -m1 ResumedActivity | sed 's/.*u0 //' | cut -c1-90)"; adb shell dumpsys media_session | grep -A14 -E "youtube.*(userId|\(user)" | grep -E "youtube|state=Playback|description=|active=" | head -6 | sed 's/^ */SONDA dump /' | cut -c1-260; }
di(){ echo "PASO $*"; }
Y=com.google.android.youtube
adb shell pm grant $Y android.permission.POST_NOTIFICATIONS; adb shell pm disable-user com.android.chrome >/dev/null
di quien abre; adb shell cmd package resolve-activity --brief -a android.intent.action.VIEW -d "vnd.youtube:aqz-KE-bpKQ" | sed 's/^/SONDA /'
di lanzador; adb shell monkey -p $Y -c android.intent.category.LAUNCHER 1 >/dev/null 2>&1; sleep 14; foto a1; mira
di video; adb shell am start -W -a android.intent.action.VIEW -d "vnd.youtube:aqz-KE-bpKQ" -p $Y 2>&1 | grep -E "Status|Activity|Error" | sed 's/^/SONDA /'; sleep 5; foto a2; mira; sleep 15; foto a3; mira
di apagada; adb shell input keyevent 223; sleep 6; mira; adb shell input keyevent 126; sleep 5; mira
di otro video apagada; adb shell am start -a android.intent.action.VIEW -d "vnd.youtube:M7lc1UVf-VE" -p $Y >/dev/null; sleep 10; mira
adb shell input keyevent 224; adb shell wm dismiss-keyguard; sleep 4; foto a4; mira
adb logcat -d | grep -iE "background activity|BAL|force.?upgrade|MediaSession.*youtube" | tail -8 | cut -c1-240 | sed 's/^/SONDA log /'
exit 0
