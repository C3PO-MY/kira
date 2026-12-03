plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

val run = System.getenv("GITHUB_RUN_NUMBER")?.toIntOrNull() ?: 1

android {
    namespace = "io.github.mirwanmax.kirasteps"
    compileSdk = 36

    defaultConfig {
        applicationId = "io.github.mirwanmax.kirasteps"
        minSdk = 26
        targetSdk = 35
        versionCode = run
        versionName = "1.0.$run"
    }

    // One fixed key so new versions install over old ones. It lives in this public repo,
    // so only ever install Kira Steps from this repo's Releases page.
    signingConfigs {
        create("kira") {
            storeFile = file("../keystore/kira-steps.jks")
            storePassword = "kirasteps"
            keyAlias = "kira"
            keyPassword = "kirasteps"
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            signingConfig = signingConfigs.getByName("kira")
        }
        debug { signingConfig = signingConfigs.getByName("kira") }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
        freeCompilerArgs += listOf("-opt-in=androidx.health.connect.client.feature.ExperimentalFeatureAvailabilityApi")
    }
}

dependencies {
    implementation("androidx.health.connect:connect-client:1.1.0")
    implementation("androidx.activity:activity-ktx:1.10.1")
    implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.8.7")
    implementation("androidx.work:work-runtime-ktx:2.10.0")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.9.0")
}
