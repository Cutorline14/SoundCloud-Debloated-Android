# SoundCloud Debloated para Android

App no oficial que abre SoundCloud con el script [SoundCloud Debloated](https://github.com/Cutorline14/SoundCloud-Debloated) dentro y la web adaptada al móvil. Funciona con GeckoView, el motor de Firefox.

## Instalar

Descarga la APK de [Releases](../../releases/latest) y ábrela en el móvil (Android 10 o posterior). Las versiones nuevas se instalan encima, sin perder la sesión.

## Cómo está hecho

- `app/src/main/java`: la pantalla de la app (`MainActivity`) y el navegador de dentro (`Motor`).
- `app/src/main/assets/extension`: lo que carga el script. `entorno.js` hace de Violentmonkey, `movil.css` adapta el aspecto y `guion.user.js` es la copia del script que viaja con la app.
- Al abrirse, busca en su repositorio si hay un script más nuevo y lo usa la vez siguiente. Si no arrancara, vuelve a la copia de la app.
- GitHub Actions compila la APK, la prueba en un emulador y la publica al subir `app.version` en `gradle.properties`.

Autor: Cutor
