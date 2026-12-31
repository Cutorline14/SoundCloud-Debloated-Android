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
sleep 30; foto bienvenida; adb shell am start -W -n $P/.MainActivity --ez sin_cuenta true >/dev/null; sleep 1; foto estreno_cargando; sleep 25; foto estreno_continuar; pulsa "Continue"; sleep 1; foto inicio
# Con el tema Mono, el circulito de cargar sigue en naranja: al abrir la app y al cambiar de sección
tema(){ toca 475 1100 3; hasta "$1"; pulsa "$1"; sleep 4; }
hasta(){ for n in $(seq 8); do adb shell uiautomator dump /sdcard/v.xml >/dev/null; adb shell cat /sdcard/v.xml | grep -q "text=\"$1\"" && return; adb shell input swipe 270 850 270 550 400; sleep 1; done; } # baja hasta que se vea
tema "Mono"; foto m_opciones; adb shell am force-stop $P; sleep 1; adb shell am start -W -n $P/.MainActivity --ez sin_cuenta true >/dev/null; for n in 1 2 3; do foto m_abriendo$n; done; sleep 20
adb shell am start -W -n $P/.MainActivity --ez sin_cuenta true >/dev/null; sleep 4; toca 162 1100 6; adb shell input tap 60 1100; for n in 1 2 3; do foto m_seccion$n; done; sleep 4; tema "SoundCloud"; toca 60 1100 3
toca 475 1100 3; adb shell input swipe 270 900 270 300 300; sleep 2; foto opciones; atras 2; foto tras_opciones
adb shell am start -W -n $P/.MainActivity --ez salir true >/dev/null; sleep 1; foto saliendo; sleep 22; foto fuera; adb shell am start -W -n $P/.MainActivity --ez sin_cuenta true >/dev/null; sleep 3
# Actualizar la app: hay una nueva, se descarga y Android pregunta. En el emulador no puede acabar de instalarse, que es de otro procesador
adb shell appops set io.github.cutorline14.scdebloated REQUEST_INSTALL_PACKAGES allow
toca 475 1100 3; foto u_opciones; pulsa "Update to[^\"]*"; sleep 4; foto u_bajando; for n in $(seq 25); do adb logcat -d | grep -aq "Instalación:\|No se ha podido instalar" && break; adb shell dumpsys window | grep -q "mCurrentFocus.*nstaller" && { sleep 1; foto u_pregunta; pulsa "Update"; }; sleep 3; done; sleep 2; foto u_final; adb logcat -d | grep -a "Instalación:\|No se ha podido instalar\|Versión nueva" | tail -4 | cut -c1-260; atras 3; atras 3; adb shell am start -W -n $P/.MainActivity --ez sin_cuenta true >/dev/null; sleep 2; toca 65 1100 5; foto u_cerrado
# Actualizar: si cierras la ventana de Android, el botón vuelve a servir
toca 475 1100 3; foto n_cerrada; adb logcat -d | grep -a "No se ha podido instalar\|Instalación:" | tail -3; atras 3; atras 3; adb shell am start -W -n $P/.MainActivity --ez sin_cuenta true >/dev/null; sleep 2
# El panel de la extensión y el de uBlock Origin, en el idioma elegido
idioma(){ toca 475 1100 3; hasta "$1"; pulsa "$1"; sleep 2; hasta "$2"; pulsa "$2"; sleep 16; foto i_$3; hasta "uBlock Origin"; pulsa "SoundCloud Debloated"; sleep 3; foto i_$3_panel; atras 2; foto i_$3_vuelta; hasta "uBlock Origin"; pulsa "uBlock Origin"; sleep 7; foto i_$3_ublock; atras 2; foto i_$3_vuelta2; atras 2; adb shell am start -W -n $P/.MainActivity --ez sin_cuenta true >/dev/null; sleep 2; }
idioma "English" "Deutsch" de; idioma "Deutsch" "Español" es; idioma "Español" "English" en
# Con el panel abierto desde Buscar, a otra sección: no vuelve a Opciones. Y ninguna página lleva el pie
toca 162 1100 6; toca 475 1100 3; hasta "uBlock Origin"; pulsa "SoundCloud Debloated"; sleep 3; foto o_desde_buscar; toca 60 1100 6; foto o_a_inicio
for n in 1 2 3 4 5 6; do adb shell input swipe 270 900 270 200 150; sleep 1; done; foto o_pie
# Lo que se toca se abre directamente, sin enseñar la página de antes
abrir "https://soundcloud.com/marshmellomusic/alone"; sleep 14; for n in 1 2 3 4; do adb logcat -d -s SCD:I | grep Estado | tail -1 | grep -q '"suena":true' && break; toca 72 $((260+n*40)) 6; done
toca 162 1100 7; toca 150 1005 4; foto d_reproductor; adb shell input tap 60 125; for n in 1 2 3 4 5 6; do foto d_perfil$n; done; sleep 5; foto d_perfil_fin
# Volver a deslizar mientras aparecen las letras: no se quedan transparentes
toca 150 1005 4; for n in 1 2 3; do adb shell input swipe 420 400 80 400 120; sleep 0.9; adb shell input swipe 300 500 330 500 60; done; sleep 4; foto d_letras; atras 2
# Buscar: los estilos, lo que propone al escribir, los resultados, sus apartados y lo reciente
toca 162 1100 7; foto b_estilos; toca 250 95 2; adb shell input text "nino%sbrav"; sleep 4; foto b_escribiendo; adb shell input keyevent 66; sleep 11; foto b_resultados; estado "buscado"
toca 200 262 5; for n in 1 2 3 4 5 6; do adb logcat -d -s SCD:I | grep Estado | tail -1 | grep -q '"suena":true' && break; toca 200 262 6; done; foto b_sonando; pulsa "Go\\+"; toca 190 158 8; foto b_go; toca 200 250 2; foto b_go_suena; estado "Go+"; toca 150 1005 1; toca 312 1077 2; foto y_comentarios; atras 2; atras 2; toca 250 95 2; toca 490 95 2; foto b_reciente; atras 2; foto b_tras_atras; atras 3; foto b_inicio_buscar; toca 140 260 14; foto b_estilo
adb shell input swipe 270 900 270 300 200; sleep 1; adb shell input swipe 270 900 270 300 200; sleep 3; foto v_antes; abrir "https://soundcloud.com/marshmellomusic/alone"; sleep 9; atras 0; T=$(date +%s%N); for n in 1 2 3 4 5 6; do foto v_vuelta$n; echo "VUELTA $n $(( ($(date +%s%N)-T)/1000000 )) ms"; done; atras 3; foto v_buscar
ordenes(){ adb logcat -d -s SCD:I | grep -a "Orden siguiente\|Orden anterior" | awk '{print $NF}' | sort | uniq -c | tr '\n' ' '; echo " ORDENES"; }
# Deslizar rapidísimo, en orden: de la primera, 6 seguidas tienen que llevar a la séptima; y 4 atrás, a la tercera
cual(){ adb logcat -d -s SCD:I | grep Estado | tail -1 | grep -oE '"(aleatorio|suena|titulo)":("[^"]*"|[^,}]*)' | tr '\n' ' '; }
abrir "https://soundcloud.com/monstercat/sets/sullivan-king-thrones-of-blood-1"; sleep 14; foto lista_arriba
for n in 1 2 3; do cual | grep -q "Sullivan" && break; toca 72 513 8; done
echo "RAPIDO inicio $(cual)"; toca 150 1005 4
adb shell "for i in 1 2 3 4 5 6; do input swipe 420 400 120 400 70; done"; sleep 1; foto rapido_1; sleep 6; echo "RAPIDO +6 $(cual)"; ordenes; foto rapido_2
adb shell "for i in 1 2 3 4; do input swipe 120 400 420 400 70; done"; sleep 7; echo "RAPIDO -4 $(cual)"; ordenes; foto rapido_3
adb shell "for i in 1 2 3; do input swipe 420 400 120 400 70; input swipe 120 400 420 400 70; done"; sleep 7; echo "RAPIDO vaiven $(cual)"; ordenes
ordenes
adb shell input keyevent 127; sleep 1; atras 2
abrir "https://soundcloud.com/search/sounds?q=nino%20bravo"; sleep 14; foto buscar
toca 200 262 4; suene; sleep 6; estado "suena la primera"; toca 150 1005 5; foto grande
adb shell input motionevent DOWN 270 400; sleep 1; foto pulsada; adb shell input motionevent UP 270 400; sleep 3; estado "en pausa"; foto pausa
toca 270 400 4; estado "otra vez sonando"
# Una canción suelta: detrás tienen que venir recomendadas, y al pasar el reloj no puede ir hacia atrás
suelta(){ echo "SUELTA $1 $(adb logcat -d -s SCD:I | grep Estado | tail -1 | grep -oE '"(suena|titulo|tiempo|duracion|youtube|portadaSiguiente)":("[^"]*"|[^,}]*)' | tr '\n' ' ')"; }
atras 2; abrir "https://soundcloud.com/marshmellomusic/alone"; sleep 14; toca 60 300 4; for n in 1 2 3; do suelta puesta | grep -qi alone && break; toca 72 $((260+n*40)) 6; done
suelta puesta; toca 150 1005 4; toca 475 1077 9; foto suelta_cola; atras 2
for n in 1 2 3 4; do adb shell input swipe 420 400 80 400 200; sleep 1; foto "suelta_$n"; sleep 6; suelta $n; done
atras 2; abrir "https://soundcloud.com/search/sounds?q=nino%20bravo"; sleep 12; toca 200 262 4; suene; toca 150 1005 5
toca 312 1077 5; foto comentarios
toca 85 392 5; foto siguiendo; toca 85 392 2
toca 215 392 60; foto traducidos
toca 200 1080 4; foto escribiendo; adb shell input text "prueba"; sleep 2; foto escrito
atras 2; foto sin_teclado; toca 490 1080 2; foto sin_sesion
atras 2; foto cerrados
adb shell input keyevent 127; sleep 2
# Los comentarios en español con la app en inglés: el reproductor, con respuestas, y la página de la canción
atras 2; atras 2; toca 475 1100 3; adb shell input swipe 270 900 270 600 300; sleep 1; pulsa "Translate into"; sleep 2; foto idiomas
for n in $(seq 16); do pulsa "Spanish" | grep -q "[0-9]" && break; adb shell input swipe 270 800 270 400 400; sleep 1; done; sleep 2; foto idioma_puesto; atras 2
abrir "https://soundcloud.com/marshmellomusic/alone"; sleep 14; for n in 1 2 3; do toca 72 300 5; adb logcat -d -s SCD:I | grep Estado | tail -1 | grep -qi '"cancion":"[^"]*alone' && break; done
toca 150 1005 4; toca 312 1077 50; foto respuestas; adb shell input swipe 270 800 270 500 600; sleep 2; foto respuestas2; adb shell input swipe 270 800 270 400 600; sleep 2; foto respuestas3
atras 2; atras 2; for n in 1 2 3; do adb shell input swipe 270 900 270 300 400; sleep 2; done; foto pagina_traducida; adb shell input swipe 270 900 270 400 400; sleep 2; foto pagina_traducida2
for n in 1 2 3; do adb shell input swipe 270 300 270 900 200; done
# Aleatorio dentro de una playlist de 13: tienen que sonar todas, sin repetir, y luego otras
cual(){ adb logcat -d -s SCD:I | grep Estado | tail -1 | grep -oE '"(aleatorio|suena|titulo)":("[^"]*"|[^,}]*)' | tr '\n' ' '; }
atras 2; abrir "https://soundcloud.com/monstercat/sets/sullivan-king-thrones-of-blood-1"; sleep 13; foto lista
for n in 1 2 3; do cual | grep -q "Sullivan" && break; toca 72 513 8; done
# «A continuación»: sin aleatorio; mover la primera, quitar una, poner otra y seguir. El orden que cuenta la web tiene que ir cambiando igual
encola(){ echo "COLA $1 $(adb logcat -d -s SCD:I | grep 'Aviso cola:' | tail -1 | grep -oP '"titulo":"\K[^"]*' | cut -c1-34 | head -13 | tr '\n' '|') SUENA $(cual)"; }
toca 150 1005 4; toca 475 1077 6; foto cola; encola abierta
adb shell input swipe 504 268 504 450 1500; sleep 3; foto cola_movida; encola movida
adb shell input swipe 400 268 20 268 900; sleep 3; foto cola_quitada; encola quitada; adb shell input swipe 400 268 20 268 900; sleep 3; encola "quitada otra"
toca 200 454 8; foto cola_puesta; encola puesta; adb shell input keyevent 87; sleep 6; encola siguiente
atras 2; foto sin_cola; atras 2; for n in 1 2; do adb shell input swipe 270 900 270 450 500; sleep 2; done; foto lista_sonando; adb shell input keyevent 127; sleep 3; foto lista_pausa; adb shell input keyevent 126; sleep 2; for n in 1 2 3; do adb shell input swipe 270 300 270 900 200; done
toca 150 1005 4; toca 63 1077 5; foto barajada; echo "ALEATORIO $(cual)"
for n in $(seq 5); do adb shell input keyevent 87; sleep 4; echo "PASO $n $(cual)"; done
adb logcat -d | grep -a "Aviso baraja" | tail -4 | cut -c1-200
# De un comentario al perfil de quien lo escribe, y del reproductor a la playlist
donde(){ echo "DONDE $1 $(adb logcat -d -s SCD:I | grep Estado | tail -1 | grep -oE '"(ruta|lista)":("[^"]*"|\{[^}]*\}|null)' | tr '\n' ' ')"; }
donde antes; toca 312 1077 6; foto comentarios_lista; toca 42 471 10; foto perfil; donde perfil
toca 150 1005 4; foto con_playlist; toca 120 172 9; donde playlist
adb logcat -d -s SCD:I | grep Estado | tail -1 | grep -qE '"ruta":"[^"]*sets' || { toca 150 1005 4; toca 120 203 9; donde playlist2; }; foto en_playlist
# La IA con una clave que no vale: tiene que decirlo y traducir como antes
atras 2; adb shell input keyevent 127; sleep 2; toca 475 1100 3; for n in 1 2 3 4; do pulsa "Translate with AI" | grep -q "[0-9]" && break; adb shell input swipe 270 900 270 600 300; sleep 1; done
sleep 1; pulsa "Translate with AI"; sleep 2; foto ia; pulsa "Paste your key here"; adb shell input text "AIzaNoVale"; sleep 1; pulsa "SAVE"; pulsa "Save"; sleep 5; foto ia_mal; atras 2
adb logcat -d | grep -a "Gemini" | tail -3 | cut -c1-300
adb logcat -d -s SCD:I | grep -a "Orden cola\|Orden trad" | cut -c1-90 | sort | uniq -c | tail -20
echo "TODAS $(adb logcat -d -s SCD:I | grep Estado | grep '"aleatorio":true' | grep -oP '"titulo":"\K[^"]*' | uniq | tr '\n' '|')"
adb logcat -d | grep -E 'SCD|AndroidRuntime|GeckoConsole|FATAL' | grep -vE 'Aviso cola|Estado|AndroidRuntime: |Carga about' | cut -c1-300 | tail -60
exit 0
