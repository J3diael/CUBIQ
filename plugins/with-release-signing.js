// Expo config plugin: signs Android release builds with your own upload key
// instead of the template's shared debug key.
//
// The key is read from Gradle properties, so no secret lives in the repo.
// Put these in ~/.gradle/gradle.properties (or pass them with -P):
//   CUBIQ_RELEASE_STORE_FILE=/absolute/path/to/cubiq-release.jks
//   CUBIQ_RELEASE_STORE_PASSWORD=...
//   CUBIQ_RELEASE_KEY_ALIAS=cubiq
//   CUBIQ_RELEASE_KEY_PASSWORD=...
// Without them, `assembleRelease` produces an unsigned APK
// (app-release-unsigned.apk) that you can sign afterwards with apksigner.
const { withAppBuildGradle } = require('expo/config-plugins');

const SIGNING_CONFIG = `
        release {
            if (project.hasProperty('CUBIQ_RELEASE_STORE_FILE')) {
                storeFile file(CUBIQ_RELEASE_STORE_FILE)
                storePassword CUBIQ_RELEASE_STORE_PASSWORD
                keyAlias CUBIQ_RELEASE_KEY_ALIAS
                keyPassword CUBIQ_RELEASE_KEY_PASSWORD
            }
        }`;

const RELEASE_SIGNING =
  "signingConfig project.hasProperty('CUBIQ_RELEASE_STORE_FILE') ? signingConfigs.release : null";

function withReleaseSigning(config) {
  return withAppBuildGradle(config, (mod) => {
    let gradle = mod.modResults.contents;
    if (gradle.includes('CUBIQ_RELEASE_STORE_FILE')) return mod;

    // Add a `release` signing config next to the template's `debug` one.
    gradle = gradle.replace(/signingConfigs\s*\{/, (match) => `${match}${SIGNING_CONFIG}`);

    // Point the release build type at it (the template uses the debug key).
    gradle = gradle.replace(
      /(buildTypes\s*\{[\s\S]*?release\s*\{[\s\S]*?)signingConfig signingConfigs\.debug/,
      `$1${RELEASE_SIGNING}`,
    );

    if (!gradle.includes(RELEASE_SIGNING)) {
      throw new Error(
        'with-release-signing: could not find the release signingConfig in app/build.gradle',
      );
    }
    mod.modResults.contents = gradle;
    return mod;
  });
}

module.exports = withReleaseSigning;
