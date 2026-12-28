buildscript {
    // GeckoView está hecho con este Kotlin: el que trae Android por defecto es más viejo
    dependencies { classpath("org.jetbrains.kotlin:kotlin-gradle-plugin:2.4.21") }
}
plugins {
    id("com.android.application") version "9.5.3" apply false
}
