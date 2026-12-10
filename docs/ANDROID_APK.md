# Building the Android APK

CUBIQ ships as a normal Android app (an `.apk` file you sideload). The release
build contains the whole JS bundle and every asset, including the cubing.js
scramble engine (inlined into `src/services/scramble-engine/engine-html.generated.ts`),
so it runs fully offline. No Expo Go or dev server is involved.

## How a build is made

1. **GitHub Actions** (`.github/workflows/android-apk.yml`) runs
   `expo prebuild` and `gradlew assembleRelease` for `arm64-v8a`
   (every 64-bit Android phone). Start it from the Actions tab with
   **Run workflow**. It produces an **unsigned** APK, uploaded as the run's
   artifact and attached to a draft release.
2. **Sign it** with the CUBIQ release key (never committed to this repo):

   ```bash
   apksigner sign --ks cubiq-release.p12 --ks-key-alias cubiq --v1-signing-enabled false \
     --out cubiq.apk cubiq-0.1.0-unsigned.apk
   ```

Every update must be signed with the **same key**, otherwise Android refuses
to install it over the existing app (and uninstalling would delete your solves).
Before each new release, bump `expo.version` and `expo.android.versionCode`
in `app.json`.

## Signing locally instead

`plugins/with-release-signing.js` makes release builds sign with your key when
these Gradle properties are set (for example in `~/.gradle/gradle.properties`):

```properties
CUBIQ_RELEASE_STORE_FILE=/absolute/path/to/cubiq-release.p12
CUBIQ_RELEASE_STORE_PASSWORD=...
CUBIQ_RELEASE_KEY_ALIAS=cubiq
CUBIQ_RELEASE_KEY_PASSWORD=...
```

Then, with Android Studio's SDK installed:

```bash
npx expo prebuild --platform android
cd android && ./gradlew assembleRelease
# -> android/app/build/outputs/apk/release/app-release.apk
```

## Alternative: EAS Build

`eas.json` has a `preview` profile that outputs an APK:
`npx eas-cli@latest build -p android --profile preview` (needs a free Expo
account; EAS manages its own signing key, which differs from the one above).

## Installing on the phone

1. Open the `.apk` on the phone (from Downloads, Drive, etc.).
2. Android asks to allow installs from that app (Chrome, Files, Drive):
   turn on **Allow from this source**, go back, tap **Install**.
3. If Play Protect warns about an unknown developer, tap **More details →
   Install anyway**. That is expected for apps not from the Play Store.
