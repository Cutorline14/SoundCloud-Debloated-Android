plugins { id("com.android.application") }

// La clave de firma llega de los Secrets de GitHub. Sin ella se firma con una de pruebas, que no sirve para actualizar.
val firma = System.getenv("FIRMA_ARCHIVO")?.takeIf { it.isNotBlank() }

android {
    namespace = "io.github.cutorline14.scdebloated"
    compileSdk { version = release(37) { minorApiLevel = 2 } }

    defaultConfig {
        applicationId = "io.github.cutorline14.scdebloated"
        minSdk = 29
        targetSdk = 36
        versionName = providers.gradleProperty("app.version").get()
        versionCode = providers.gradleProperty("app.codigo").get().toInt()
    }

    signingConfigs {
        if (firma != null) create("propia") {
            storeFile = file(firma)
            storePassword = System.getenv("FIRMA_CLAVE")
            keyAlias = "scdebloated"
            keyPassword = System.getenv("FIRMA_CLAVE")
        }
    }
    buildTypes {
        release { signingConfig = signingConfigs.getByName(if (firma != null) "propia" else "debug") }
    }

    // Una APK por tipo de procesador: el motor pesa mucho. La x86_64 solo es para el emulador.
    splits {
        abi {
            isEnable = true
            reset()
            include(*providers.gradleProperty("app.abis").getOrElse("arm64-v8a,armeabi-v7a").split(",").toTypedArray())
            isUniversalApk = false
        }
    }
    packaging { jniLibs { useLegacyPackaging = true } } // APK más pequeña de descargar
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    lint { checkReleaseBuilds = false }
}

dependencies {
    implementation("androidx.core:core:1.19.1")
    implementation("androidx.recyclerview:recyclerview:1.4.0") // arrastrar las canciones de «A continuación»
    implementation("com.google.mlkit:translate:17.0.3") // traducir comentarios, dentro del móvil
    implementation("com.google.mlkit:language-id:17.0.6")
    implementation("org.mozilla.geckoview:geckoview:162.0.20261218144139")
}
